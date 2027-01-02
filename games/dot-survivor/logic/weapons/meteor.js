/**
 * 도트 서바이벌 - 공격: 별똥별 → 유성우 (순수 계산 전용)
 *
 * 겨누지 않아도 화면 안의 적 머리 위로 떨어진다. 떨어지는 동안 노린 적을 따라가므로 빗나가지 않는다.
 * 공격 속도는 떨어뜨리는 간격을 나눈다. 8레벨부터는 떨어진 별이 튀어 올라 가까운 다른 적에게 한 번 더 떨어진다.
 * 유성우는 떨어진 자리에 별빛을 남긴다. 밟으면 체력을 회복하며, 1초에 회복하는 양에 끝이 있다.
 */

import { EVENT_HEAL, EVENT_WEAPON, HERO_RADIUS } from '../constants.js';
import { METEOR, MOON } from '../ids.js';
import { LANE_HOMING, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';
import { Blasts } from '../blasts.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const METEOR_RADII = [20, 25, 29];     // 터지는 범위. 1레벨, 5레벨, 진화
export const MAX_METEORS = 48;
export const MAX_METEOR_BLASTS = 24;
export const METEOR_BLAST_TIME = 0.3;         // 터진 그림이 남아 있는 시간
export const METEOR_FALL_TIME = 0.5;          // 하늘에서 떨어지는 시간
export const METEOR_HOP_TIME = 0.42;          // 튀어 올라 다시 떨어지는 시간
export const LIGHT_RADIUS = 9;    // 별빛 하나의 크기. 주인공의 몸이 닿으면 밟은 것이다
export const LIGHT_TIME = 3.5;
export const MAX_LIGHTS = 10;     // 넘치면 가장 오래된 것부터 사라진다
const DAMAGE = 18;
const INTERVAL = 1.3;
const PICKS = 12;                 // 무작위로 이만큼 뽑아 가장 가까운 적을 노린다. 클수록 곁의 적에게 몰린다
const STAGGER = 0.09;             // 여러 개가 잇달아 떨어지는 간격
const HOP_RANGE = 80;             // 튀어 오른 별이 다음 적을 찾는 거리
const PUSH = 120;
const LIGHT_HEAL = 2;
const LIGHT_HEAL_LIMIT = 4;       // 1초에 회복하는 양

class MeteorUnit {
  constructor(world) {
    this.world = world;
    this.stars = new Pool(MAX_METEORS, {
      x: Float32Array,            // 떨어질 자리. 노린 적을 따라 움직인다
      y: Float32Array,
      fromX: Float32Array,        // 튀어 오른 자리
      fromY: Float32Array,
      age: Float32Array,          // 0보다 작으면 아직 떨어지기 전이다
      target: Int32Array,         // 노리는 적의 고유 번호
      hops: Uint8Array,           // 앞으로 더 튀어 오를 횟수
      isHop: Uint8Array           // 튀어 오른 별인지
    });
    this.lights = new Pool(MAX_LIGHTS, { x: Float32Array, y: Float32Array, age: Float32Array });
    this.blasts = new Blasts(world, METEOR, MAX_METEOR_BLASTS, METEOR_BLAST_TIME);
    this.seen = [];               // 화면 안의 적의 번호. 떨어뜨릴 때마다 다시 채운다
  }

  reset() {
    this.stars.clear();
    this.lights.clear();
    this.blasts.clear();
    this.timer = 0;
    this.healBudget = 0;          // 별빛이 지금 회복해 줄 수 있는 양
  }

  step(dt, stats, speed) {
    this.timer -= dt;
    if (this.timer <= 0 && this._cast(stats)) this.timer = stats.interval / speed;
    this.blasts.step(dt);
    for (let i = this.stars.count - 1; i >= 0; i--) this._fall(i, dt, stats);
    this._stepLights(dt, stats);
  }

  _findSeen() {
    const { world, seen } = this;
    seen.length = 0;
    for (let i = 0; i < world.enemyCount; i++) {
      const dy = world.ey[i] - world.y;
      if (world.eHp[i] <= 0 || world.bosses.isAirborne(i)) continue;
      if (Math.abs(world.ex[i] - world.x) > world.halfW || dy < -world.halfH || dy > world.halfDown) continue;
      seen.push(i);
    }
  }

  /** 화면 안에서 몇을 뽑아 주인공에게 가장 가까운 것을 노린다. 다 노렸으면 처음부터 다시 고른다 */
  _pickTarget() {
    const { world, seen } = this;
    if (!seen.length) this._findSeen();
    if (!seen.length) return -1;
    let at = 0;
    let best = Infinity;
    for (let n = 0; n < PICKS; n++) {
      const other = Math.floor(world.random() * seen.length);
      const d = Math.hypot(world.ex[seen[other]] - world.x, world.ey[seen[other]] - world.y);
      if (d >= best) continue;
      best = d;
      at = other;
    }
    const target = seen[at];
    seen[at] = seen[seen.length - 1];
    seen.pop();
    return target;
  }

  /** 화면 안에 적이 없으면 false */
  _cast(stats) {
    const { world, stars } = this;
    this.seen.length = 0;
    for (let n = 0; n < stats.amount; n++) {
      const target = this._pickTarget();
      if (target < 0) return false;
      if (stars.isFull) break;
      const i = stars.add();
      stars.x[i] = world.ex[target];
      stars.y[i] = world.ey[target];
      stars.age[i] = -n * STAGGER;
      stars.target[i] = world.eId[target];
      stars.hops[i] = stats.hops;
      stars.isHop[i] = 0;
    }
    return true;
  }

  _fall(i, dt, stats) {
    const { world, stars } = this;
    stars.age[i] += dt;
    const target = world.findById(stars.target[i]);
    if (target >= 0) {
      stars.x[i] = world.ex[target];
      stars.y[i] = world.ey[target];
    }
    if (stars.age[i] < (stars.isHop[i] ? METEOR_HOP_TIME : METEOR_FALL_TIME)) return;
    const x = stars.x[i];
    const y = stars.y[i];
    this.blasts.burst(x, y, METEOR_RADII[stats.shape], stats.shape, stats.damage, PUSH);
    world.emit(EVENT_WEAPON, x, y, METEOR);
    if (stats.heal && !stars.isHop[i]) this._leaveLight(x, y);
    if (!stars.hops[i] || !this._hop(i)) stars.remove(i);
  }

  /** 떨어진 별이 튀어 올라 가까운 다른 적을 노린다. 다른 적이 없으면 같은 적에게 다시 떨어진다 */
  _hop(i) {
    const { world, stars } = this;
    const x = stars.x[i];
    const y = stars.y[i];
    const other = world.findNearest(x, y, HOP_RANGE, [stars.target[i]]);
    const target = other < 0 ? world.findById(stars.target[i]) : other;
    if (target < 0) return false;
    stars.fromX[i] = x;
    stars.fromY[i] = y;
    stars.x[i] = world.ex[target];
    stars.y[i] = world.ey[target];
    stars.target[i] = world.eId[target];
    stars.age[i] = 0;
    stars.hops[i]--;
    stars.isHop[i] = 1;
    return true;
  }

  /* ────────────── 유성우의 별빛 ────────────── */

  _leaveLight(x, y) {
    const { lights } = this;
    let i = 0;
    if (lights.isFull) {
      for (let n = 1; n < lights.count; n++) if (lights.age[n] > lights.age[i]) i = n;
    } else {
      i = lights.add();
    }
    lights.x[i] = x;
    lights.y[i] = y;
    lights.age[i] = 0;
  }

  _stepLights(dt, { heal, healLimit }) {
    const { world, lights } = this;
    if (heal) this.healBudget = Math.min(healLimit, this.healBudget + healLimit * dt);
    const reach = LIGHT_RADIUS + HERO_RADIUS;
    for (let i = lights.count - 1; i >= 0; i--) {
      lights.age[i] += dt;
      if (lights.age[i] >= LIGHT_TIME) {
        lights.remove(i);
        continue;
      }
      // 회복할 것이 없거나 이번 1초의 몫을 다 썼으면 밟아도 사라지지 않고 남는다
      if (this.healBudget < heal || world.defense.hp >= world.defense.maxHp) continue;
      if ((lights.x[i] - world.x) ** 2 + (lights.y[i] - world.y) ** 2 >= reach * reach) continue;
      this.healBudget -= heal;
      world.defense.heal(heal);
      world.emit(EVENT_HEAL, lights.x[i], lights.y[i]);
      lights.remove(i);
    }
  }
}

export const meteor = {
  id: METEOR,
  name: '별똥별',
  lane: LANE_HOMING,
  bossTaken: 2.1,
  Unit: MeteorUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, amount: 1, shape: 0, hops: 0, text: '화면 안의 적 머리 위로 별이 떨어짐' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: 2, text: '별 2개' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { shape: 1, text: '별이 더 크게 터짐' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 3, text: '별 3개' },
    { hops: 1, text: '떨어진 별이 튀어 올라 한 번 더 떨어짐' }
  ),
  evolution: {
    name: '유성우',
    partner: MOON,
    texts: [
      '별 다섯 개가 쏟아지고 한 번 더 튀어 떨어짐',
      `남은 별빛을 밟으면 체력 ${LIGHT_HEAL} 회복 (1초에 ${LIGHT_HEAL_LIMIT}까지)`
    ],
    stats: {
      damage: 22, interval: 0.9, amount: 5, shape: 2, hops: 1, heal: LIGHT_HEAL, healLimit: LIGHT_HEAL_LIMIT,
      bossFactor: 0.9
    }
  }
};
