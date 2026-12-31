/**
 * 도트 서바이벌 - 공격: 씨앗 폭탄 → 서리 씨앗 (순수 계산 전용)
 *
 * 움직이는 동안 걸어온 자리에 씨앗을 떨어뜨리고, 적이 밟으면 터진다. 멈춰 있으면 떨어뜨리지 않는다.
 * 공격 속도는 떨어뜨리는 간격을 나눈다. 7레벨부터는 터진 자리에서 절반의 힘으로 한 번 더 터진다.
 * 서리 씨앗은 터지며 둘레의 적을 얼린다. 언 적에게 일어나는 일은 얼음 꽃(logic/wards.js)과 같다.
 */

import { EVENT_FREEZE, EVENT_WEAPON } from '../constants.js';
import { SEED, ICE } from '../ids.js';
import { LANE_FRONT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';
import { Blasts } from '../blasts.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const SEED_RADIUS = 5;     // 씨앗의 크기이자, 적이 밟는 범위
export const SEED_BLAST_RADII = [23, 28, 33, 42]; // 터지는 범위. 1레벨, 3레벨, 8레벨, 진화
export const FROST_SEED = SEED_BLAST_RADII.length - 1; // 크기 번호가 이것이면 서리 씨앗이다
export const MAX_SEEDS = 96;
export const MAX_SEED_BLASTS = 24;
export const SEED_BLAST_TIME = 0.32;
export const SEED_ARM_TIME = 0.25;            // 떨어진 뒤 밟을 수 있게 되기까지
export const SEED_LIFE = 6;
const DAMAGE = 20;
const INTERVAL = 0.9;
const SPREAD = 15;                // 여럿을 떨어뜨릴 때 옆으로 벌어지는 거리
const ECHO_DELAY = 0.3;           // 한 번 더 터지기까지
const ECHO_POWER = 0.5;           // 한 번 더 터질 때의 피해. 처음의 1이 기준
const PUSH = 120;
// 서리 씨앗: 얼었다 녹은 적은 얼마 동안 다시 얼지 않아, 영원히 얼려 둘 수 없다
const FREEZE_TIME = 1.2;
const FREEZE_REST = 2;

class SeedUnit {
  constructor(world) {
    this.world = world;
    this.seeds = new Pool(MAX_SEEDS, { x: Float32Array, y: Float32Array, age: Float32Array });
    this.echoes = new Pool(MAX_SEEDS, { x: Float32Array, y: Float32Array, left: Float32Array });
    this.blasts = new Blasts(world, SEED, MAX_SEED_BLASTS, SEED_BLAST_TIME);
    this.freeze = (i) => this._freeze(i);
  }

  reset() {
    this.seeds.clear();
    this.echoes.clear();
    this.blasts.clear();
    this.timer = 0;
  }

  step(dt, stats, speed) {
    const { world, seeds, echoes } = this;
    this.blasts.step(dt);
    if (world.powers.isMoving) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.timer = stats.interval / speed;
        this._dropAll(stats.amount);
      }
    }
    for (let i = echoes.count - 1; i >= 0; i--) {
      echoes.left[i] -= dt;
      if (echoes.left[i] > 0) continue;
      this._burst(echoes.x[i], echoes.y[i], stats, ECHO_POWER);
      echoes.remove(i);
    }
    for (let i = seeds.count - 1; i >= 0; i--) {
      seeds.age[i] += dt;
      if (seeds.age[i] < SEED_ARM_TIME) continue;
      if (world.collect(seeds.x[i], seeds.y[i], SEED_RADIUS)) this._step(i, stats);
      else if (seeds.age[i] >= SEED_LIFE) seeds.remove(i);
    }
  }

  /** 걷는 방향의 옆으로 나란히 떨어뜨린다 */
  _dropAll(amount) {
    const { world, seeds } = this;
    for (let n = 0; n < amount && !seeds.isFull; n++) {
      const side = (n - (amount - 1) / 2) * SPREAD;
      const i = seeds.add();
      seeds.x[i] = world.x - Math.sin(world.angle) * side;
      seeds.y[i] = world.y + Math.cos(world.angle) * side;
      seeds.age[i] = 0;
    }
  }

  /** 적이 i번 씨앗을 밟았다 */
  _step(i, stats) {
    const { seeds, echoes } = this;
    const x = seeds.x[i];
    const y = seeds.y[i];
    seeds.remove(i);
    this._burst(x, y, stats, 1);
    if (!stats.isDouble || echoes.isFull) return;
    const e = echoes.add();
    echoes.x[e] = x;
    echoes.y[e] = y;
    echoes.left[e] = ECHO_DELAY;
  }

  _burst(x, y, { shape, damage, freeze }, power) {
    const { world } = this;
    this.blasts.burst(x, y, SEED_BLAST_RADII[shape], shape, damage * power, PUSH, freeze ? this.freeze : null);
    if (freeze) world.emit(EVENT_FREEZE, x, y);
    else world.emit(EVENT_WEAPON, x, y, SEED);
  }

  _freeze(i) {
    const { world } = this;
    const { frozenUntil } = world.wards;
    if (world.time >= frozenUntil[i] + FREEZE_REST) frozenUntil[i] = world.time + FREEZE_TIME;
  }
}

export const seed = {
  id: SEED,
  name: '씨앗 폭탄',
  lane: LANE_FRONT,
  bossTaken: 2,
  Unit: SeedUnit,
  levels: buildLevels(
    {
      damage: DAMAGE, interval: INTERVAL, amount: 1, shape: 0, isDouble: false,
      text: '걸어온 자리에 떨어뜨리고, 적이 밟으면 터짐'
    },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '더 크게 터짐' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { amount: 2, text: '씨앗을 둘씩 떨어뜨림' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { isDouble: true, text: '터진 자리에서 절반의 힘으로 한 번 더 터짐' },
    { shape: 2, text: '훨씬 더 크게 터짐' }
  ),
  evolution: {
    name: '서리 씨앗',
    partner: ICE,
    texts: ['얼음 씨앗이 훨씬 크게 두 번 터짐', `둘레의 적을 ${FREEZE_TIME}초 동안 얼림 (보스는 느려짐)`],
    stats: {
      damage: 30, interval: 0.72, amount: 3, shape: FROST_SEED, isDouble: true, freeze: true, bossFactor: 1.2
    }
  }
};
