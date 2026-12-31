/**
 * 도트 서바이벌 - 공격: 불꽃 지팡이 → 불사조의 날개 (순수 계산 전용)
 *
 * 불덩이마다 다른 적을 따라가 터진다. 공격 속도는 쏘는 간격을 나눈다.
 * 불사조의 날개는 폭발로 쓰러뜨릴 때마다 체력을 회복한다. 1초에 회복하는 양에 끝이 있다.
 */

import { EVENT_WEAPON, angleGap } from '../constants.js';
import { FIRE, HEART } from '../ids.js';
import { LANE_HOMING, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const BLAST_RADII = [24, 36, 50, 60];  // 1레벨, 3레벨, 8레벨, 진화
export const FIREBALL_RADII = [4, 10];        // 불덩이, 불사조. 불사조는 펼친 날개까지다
export const MAX_FIREBALLS = 20;
export const MAX_BLASTS = 12;
export const BLAST_TIME = 0.3;    // 폭발 그림이 남아 있는 시간
const DAMAGE = 16;
const INTERVAL = 1.2;
const RANGE = 170;
const SPEED = 125;
const SPREAD = [0, 0.7, -0.7];    // 여러 개를 쏠 때 벌어지는 각도
const TURN = 9;                   // 적을 향해 꺾는 빠르기(1/초)
const LIFE = 3;
const PUSH = 95;
// 불사조: 쓰러뜨릴 때마다 회복하되, 1초에 회복하는 양에 끝을 둔다
const PHOENIX_HEAL = 1;
const PHOENIX_HEAL_LIMIT = 4;

class FireUnit {
  constructor(world) {
    this.world = world;
    this.balls = new Pool(MAX_FIREBALLS, {
      x: Float32Array,
      y: Float32Array,
      px: Float32Array,           // 직전 위치
      py: Float32Array,
      angle: Float32Array,
      age: Float32Array,
      target: Int32Array          // 노리는 적의 고유 번호
    });
    // 폭발 자리. 피해는 터지는 순간 한 번만 주고, 여기에는 그림에 쓸 것만 남긴다
    this.blastX = new Float32Array(MAX_BLASTS);
    this.blastY = new Float32Array(MAX_BLASTS);
    this.blastShape = new Uint8Array(MAX_BLASTS);
    this.blastLeft = new Float32Array(MAX_BLASTS);
  }

  reset() {
    this.balls.clear();
    this.timer = 0;
    this.blastNext = 0;
    this.blastLeft.fill(0);
    this.healBudget = 0;          // 불사조가 지금 회복해 줄 수 있는 양
  }

  step(dt, stats, speed) {
    if (stats.heal) this.healBudget = Math.min(stats.healLimit, this.healBudget + stats.healLimit * dt);
    this.timer -= dt;
    if (this.timer <= 0 && this._cast(stats)) this.timer = stats.interval / speed;
    for (let i = this.balls.count - 1; i >= 0; i--) this._move(i, dt, stats);
    for (let i = 0; i < MAX_BLASTS; i++) {
      if (this.blastLeft[i] > 0) this.blastLeft[i] -= dt;
    }
  }

  /** 불덩이마다 다른 적을 노린다. 적이 모자라면 같은 적을 노린다 */
  _cast(stats) {
    const { world, balls } = this;
    const first = world.findNearest(world.x, world.y, RANGE);
    if (first < 0) return false;
    const taken = [];
    for (let n = 0; n < stats.amount && !balls.isFull; n++) {
      const other = n ? world.findNearest(world.x, world.y, RANGE, taken) : first;
      const target = other < 0 ? first : other;
      taken.push(world.eId[target]);
      const i = balls.add();
      balls.x[i] = world.x;
      balls.y[i] = world.y;
      balls.px[i] = world.x;
      balls.py[i] = world.y;
      balls.angle[i] = Math.atan2(world.ey[target] - world.y, world.ex[target] - world.x) + SPREAD[n];
      balls.age[i] = 0;
      balls.target[i] = world.eId[target];
    }
    return true;
  }

  _move(i, dt, stats) {
    const { world, balls } = this;
    let target = world.findById(balls.target[i]);
    if (target < 0) {
      target = world.findNearest(balls.x[i], balls.y[i], RANGE);
      balls.target[i] = target < 0 ? 0 : world.eId[target];
    }
    if (target >= 0) {
      const want = Math.atan2(world.ey[target] - balls.y[i], world.ex[target] - balls.x[i]);
      balls.angle[i] += angleGap(balls.angle[i], want) * (1 - Math.exp(-TURN * dt));
    }
    balls.px[i] = balls.x[i];
    balls.py[i] = balls.y[i];
    balls.x[i] += Math.cos(balls.angle[i]) * SPEED * dt;
    balls.y[i] += Math.sin(balls.angle[i]) * SPEED * dt;
    balls.age[i] += dt;
    const radius = FIREBALL_RADII[stats.isPhoenix ? 1 : 0];
    if (balls.age[i] < LIFE && !world.collect(balls.x[i], balls.y[i], radius)) return;
    this._explode(balls.x[i], balls.y[i], stats);
    balls.remove(i);
  }

  _explode(x, y, stats) {
    const { world } = this;
    let downs = 0;
    const count = world.collect(x, y, BLAST_RADII[stats.shape]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const ex = world.ex[i] - x;
      const ey = world.ey[i] - y;
      const d = Math.hypot(ex, ey) || 1;
      world.strike(i, stats.damage, ex / d, ey / d, PUSH, FIRE);
      if (world.eHp[i] <= 0) downs++;
    }
    if (stats.heal && downs) {
      const amount = Math.min(this.healBudget, downs * stats.heal);
      this.healBudget -= amount;
      world.defense.heal(amount);
    }
    const b = this.blastNext;
    this.blastNext = (b + 1) % MAX_BLASTS;
    this.blastX[b] = x;
    this.blastY[b] = y;
    this.blastShape[b] = stats.shape;
    this.blastLeft[b] = BLAST_TIME;
    world.emit(EVENT_WEAPON, x, y, FIRE);
  }
}

export const fire = {
  id: FIRE,
  name: '불꽃 지팡이',
  lane: LANE_HOMING,
  bossTaken: 1.7,
  isLoadTest: true,
  Unit: FireUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, amount: 1, shape: 0, text: '불덩이가 적을 따라가 폭발' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '폭발이 커짐' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { amount: 2, text: '불덩이 2개' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 3, text: '불덩이 3개' },
    { shape: 2, text: '폭발이 훨씬 커짐' }
  ),
  evolution: {
    name: '불사조의 날개',
    partner: HEART,
    texts: ['불사조 세 마리가 더 크게 폭발', `쓰러뜨리면 체력 ${PHOENIX_HEAL} 회복 (1초에 ${PHOENIX_HEAL_LIMIT}까지)`],
    stats: {
      damage: 28, interval: 0.96, amount: 3, shape: 3, isPhoenix: true, heal: PHOENIX_HEAL, healLimit: PHOENIX_HEAL_LIMIT,
      bossFactor: 1.4
    }
  }
};
