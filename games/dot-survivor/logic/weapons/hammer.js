/**
 * 도트 서바이벌 - 공격: 대지의 망치 → 대지의 분노 (순수 계산 전용)
 *
 * 땅을 내리쳐 둥근 충격파를 퍼뜨린다. 적이 충격파가 닿을 곳에 들어올 때까지 기다린다.
 * 충격파는 내리친 자리에서 퍼져 나가며, 앞머리가 지나간 적을 한 번씩만 맞힌다. 여러 번 퍼지면 그만큼 거듭 맞는다.
 * 공격 속도는 간격을 나누고, 내리치는 동작과 충격파 사이의 틈도 줄인다.
 * 대지의 분노는 용사의 최대 체력이 높을수록 강해진다.
 */

import { EVENT_WEAPON } from '../constants.js';
import { HAMMER, HEART } from '../ids.js';
import { LANE_AROUND, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels, percent } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const WAVE_RADII = [42, 52, 62, 74];   // 충격파가 퍼지는 끝. 1레벨, 3레벨, 7레벨부터, 진화
export const WAVE_SPEED = 190;                // 1초에 퍼지는 거리
export const WAVE_FADE = 0.18;                // 다 퍼진 뒤 그림이 남아 있는 시간
const MAX_WAVES = 8;
export const DROP_TIME = 0.16;                // 망치를 들어 내리칠 때까지
export const REST_TIME = 0.26;                // 내리친 망치가 땅에 남아 있는 시간
const DAMAGE = 24;
const INTERVAL = 2.2;
const WAVE_GAP = 0.24;            // 이어서 퍼질 때까지의 틈
const NEXT_POWER = 0.5;         // 두 번째 충격파부터의 위력
const START_RATIO = 0.75;         // 범위의 이만큼 안까지 적이 들어와야 내리친다
const PUSH = 150;
// 대지의 분노: 처음 체력 100을 넘는 만큼 세진다
const BASE_HP = 100;
const HP_POWER = 0.2;            // 최대 체력 100마다

class HammerUnit {
  constructor(world) {
    this.world = world;
    this.waves = new Pool(MAX_WAVES, {
      x: Float32Array,
      y: Float32Array,
      radius: Float32Array,       // 앞머리까지의 거리
      age: Float32Array,          // 다 퍼진 뒤 지난 시간
      power: Float32Array,        // 곱하는 위력
      shape: Uint8Array,
      bit: Uint8Array             // hitWaves에서 이 충격파가 쓰는 자리
    });
    this.hitWaves = world.enemyMemory(Uint8Array, 0); // 적마다 이미 맞은 충격파. 자리마다 1이면 맞은 것이다
  }

  reset() {
    this.waves.clear();
    this.timer = 0;
    this.age = -1;                // 망치를 든 뒤 지난 시간. 0보다 작으면 쉬는 중
    this.left = 0;                // 이어서 더 퍼뜨릴 충격파 수
    this.gap = 0;                 // 다음 충격파까지 남은 시간
    this.x = 0;                   // 내리친 자리
    this.y = 0;
    this.nextBit = 0;
  }

  /** 지금 최대 체력에서 곱해지는 공격력 */
  power({ hpPower = 0 }) {
    return 1 + (hpPower * Math.max(0, this.world.defense.maxHp - BASE_HP)) / 100;
  }

  step(dt, stats, speed) {
    const { world, waves } = this;
    this.timer -= dt;
    if (this.timer <= 0 && this.age < 0 && world.collect(world.x, world.y, WAVE_RADII[stats.shape] * START_RATIO)) {
      this.timer = stats.interval / speed;
      this.age = 0;
    }
    if (this.age >= 0) {
      const before = this.age;
      this.age += dt * speed;
      if (before < DROP_TIME && this.age >= DROP_TIME) this._slam(stats);
      if (this.age >= DROP_TIME + REST_TIME) this.age = -1;
    }
    if (this.left > 0) {
      this.gap -= dt * speed;
      if (this.gap <= 0) this._spread(stats);
    }
    for (let w = waves.count - 1; w >= 0; w--) {
      if (!this._grow(w, dt, stats)) waves.remove(w);
    }
  }

  _slam(stats) {
    const { world } = this;
    this.x = world.x;
    this.y = world.y;
    this.left = stats.waves;
    this._spread(stats);
    world.emit(EVENT_WEAPON, this.x, this.y, HAMMER);
  }

  /** 내리친 자리에서 충격파 하나를 퍼뜨린다 */
  _spread(stats) {
    const { world, waves } = this;
    const isFirst = this.left === stats.waves;
    this.left--;
    this.gap = WAVE_GAP;
    if (waves.isFull) return;
    const w = waves.add();
    const bit = 1 << this.nextBit;
    this.nextBit = (this.nextBit + 1) % MAX_WAVES;
    waves.x[w] = this.x;
    waves.y[w] = this.y;
    waves.radius[w] = 0;
    waves.age[w] = 0;
    waves.power[w] = isFirst ? 1 : NEXT_POWER;
    waves.shape[w] = stats.shape;
    waves.bit[w] = bit;
    for (let i = 0; i < world.enemyCount; i++) this.hitWaves[i] &= ~bit;
  }

  /** 앞머리를 넓혀 새로 닿은 적을 때린다. 다 퍼지고 그림까지 사라졌으면 false */
  _grow(w, dt, stats) {
    const { world, waves, hitWaves } = this;
    const end = WAVE_RADII[waves.shape[w]];
    if (waves.radius[w] >= end) {
      waves.age[w] += dt;
      return waves.age[w] < WAVE_FADE;
    }
    waves.radius[w] = Math.min(end, waves.radius[w] + WAVE_SPEED * dt);
    const damage = stats.damage * waves.power[w] * this.power(stats);
    const bit = waves.bit[w];
    const count = world.collect(waves.x[w], waves.y[w], waves.radius[w]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (hitWaves[i] & bit) continue;
      hitWaves[i] |= bit;
      const ex = world.ex[i] - waves.x[w];
      const ey = world.ey[i] - waves.y[w];
      const d = Math.hypot(ex, ey) || 1;
      world.strike(i, damage, ex / d, ey / d, PUSH, HAMMER);
    }
    return true;
  }
}

export const hammer = {
  id: HAMMER,
  name: '대지의 망치',
  lane: LANE_AROUND,
  bossTaken: 2.2,
  Unit: HammerUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, shape: 0, waves: 1, text: '땅을 내리쳐 둥근 충격파를 퍼뜨림' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '충격파가 넓어짐' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { waves: 2, text: `충격파가 한 번 더 퍼짐 (위력 ${percent(NEXT_POWER)})` },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { shape: 2, text: '충격파가 더 넓어짐' },
    { waves: 3, text: `충격파가 세 번 퍼짐 (이어지는 위력 ${percent(NEXT_POWER)})` }
  ),
  evolution: {
    name: '대지의 분노',
    partner: HEART,
    texts: ['땅에서 바위가 솟구치며 더 넓게 퍼짐', `최대 체력이 100 늘 때마다 공격력 +${percent(HP_POWER)}`],
    stats: { damage: 36, interval: 1.76, shape: 3, waves: 3, hpPower: HP_POWER, bossFactor: 1.25 }
  }
};
