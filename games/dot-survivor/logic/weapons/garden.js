/**
 * 도트 서바이벌 - 공격: 반짝이 꽃밭 → 장미 미궁 (순수 계산 전용)
 *
 * 주인공 둘레의 바닥에 꽃밭이 피어 그 자리에 남고, 밟은 적이 계속 피해를 받는다. 꽃밭이 겹쳐도 같은 적이 피해를 받는
 * 간격은 하나로 센다. 공격 속도는 그 간격을 나눈다. 꽃이 피는 간격은 언제나 같다.
 * 가만히 서 있으면 같은 자리에 겹쳐 피우지 않고, 이미 핀 꽃밭이 다시 싱싱해진다.
 * 장미 미궁은 훨씬 넓고, 안에 든 적이 느려진다.
 */

import { TAU, STONE, isBoss } from '../constants.js';
import { GARDEN, THORN } from '../ids.js';
import { LANE_AROUND, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, buildLevels, percent } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const GARDEN_RADII = [22, 26, 29, 42]; // 꽃밭 하나의 반지름. 1레벨, 3레벨, 8레벨, 진화
export const ROSE = GARDEN_RADII.length - 1;  // 크기 번호가 이것이면 장미 미궁이다
export const MAX_GARDENS = 12;
export const GARDEN_OPEN_TIME = 0.2;          // 피어나는 시간. 다 핀 뒤부터 피해를 준다
const DAMAGE = 6.5;
const TICK_INTERVAL = 0.6;        // 같은 적이 피해를 받는 간격
const BLOOM_INTERVAL = 2;         // 꽃밭이 피는 간격
const LIFE = 3.4;
const LONG_LIFE = 5;              // 7레벨
const RING = 0.85;                // 여럿이 필 때 주인공에게서 떨어지는 거리. 꽃밭의 반지름이 1이다
const SAME_SPOT = 0.4;            // 꽃밭의 반지름에 견주어 이보다 가까우면 같은 자리로 본다
const ROSE_SLOW = 0.35;           // 보스는 이 절반만 느려진다
const SLOW_TIME = 0.1;            // 장미 미궁을 벗어난 뒤 느려진 것이 풀리는 시간

class GardenUnit {
  constructor(world) {
    this.world = world;
    this.gardens = new Pool(MAX_GARDENS, {
      x: Float32Array,
      y: Float32Array,
      age: Float32Array,
      life: Float32Array,
      shape: Uint8Array
    });
    this.hitTime = world.enemyMemory(Float32Array, -1);   // 적마다 마지막으로 피해를 받은 시각
    this.slowUntil = world.enemyMemory(Float32Array, -1); // 적마다 느려진 것이 풀리는 시각
  }

  reset() {
    this.gardens.clear();
    this.timer = 0;
  }

  step(dt, stats, speed) {
    const { gardens } = this;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer += BLOOM_INTERVAL;
      this._bloomAll(stats);
    }
    const interval = stats.interval / speed;
    for (let g = gardens.count - 1; g >= 0; g--) {
      gardens.age[g] += dt;
      if (gardens.age[g] >= gardens.life[g]) gardens.remove(g);
      else if (gardens.age[g] >= GARDEN_OPEN_TIME) this._sting(g, stats.damage, interval);
    }
  }

  /** 하나면 발밑에, 여럿이면 주인공을 둘러싸고 핀다 */
  _bloomAll({ amount, shape, life }) {
    const { world } = this;
    const radius = GARDEN_RADII[shape];
    const away = amount > 1 ? radius * RING : 0;
    for (let n = 0; n < amount; n++) {
      const angle = TAU / 4 + (n / amount) * TAU;
      this._bloom(world.x + Math.cos(angle) * away, world.y + Math.sin(angle) * away, shape, life);
    }
  }

  _bloom(x, y, shape, life) {
    const { gardens } = this;
    const near = (GARDEN_RADII[shape] * SAME_SPOT) ** 2;
    for (let g = 0; g < gardens.count; g++) {
      if (gardens.shape[g] !== shape || (gardens.x[g] - x) ** 2 + (gardens.y[g] - y) ** 2 >= near) continue;
      gardens.age[g] = Math.min(gardens.age[g], GARDEN_OPEN_TIME);
      gardens.life[g] = life;
      return;
    }
    if (gardens.isFull) return;
    const g = gardens.add();
    gardens.x[g] = x;
    gardens.y[g] = y;
    gardens.age[g] = 0;
    gardens.life[g] = life;
    gardens.shape[g] = shape;
  }

  _sting(g, damage, interval) {
    const { world, gardens } = this;
    const count = world.collect(gardens.x[g], gardens.y[g], GARDEN_RADII[gardens.shape[g]]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (gardens.shape[g] === ROSE) this.slowUntil[i] = world.time + SLOW_TIME;
      if (world.time - this.hitTime[i] < interval) continue;
      this.hitTime[i] = world.time;
      // 꽃밭은 밀어내지 않는다. 다른 무기에 맞아 밀려나던 것은 그대로 두고, 거의 밀리지 않는 무거운 적은 멈춘다
      const isHeavy = isBoss(world.eKind[i]) || world.eKind[i] === STONE;
      world.strike(i, damage, isHeavy ? 0 : world.evx[i], isHeavy ? 0 : world.evy[i], 1, GARDEN);
    }
  }

  /** i번 적이 장미 미궁에서 느려지는 비율. world.slowOf()가 부른다 */
  slowOf(i) {
    return this.slowUntil[i] > this.world.time ? ROSE_SLOW : 0;
  }
}

export const garden = {
  id: GARDEN,
  name: '반짝이 꽃밭',
  lane: LANE_AROUND,
  bossTaken: 4,
  Unit: GardenUnit,
  levels: buildLevels(
    {
      damage: DAMAGE, interval: TICK_INTERVAL, amount: 1, shape: 0, life: LIFE,
      text: '지나간 자리에 꽃밭이 피어, 밟은 적이 계속 피해를 받음'
    },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '꽃밭이 넓어짐' },
    { interval: TICK_INTERVAL * (1 - INTERVAL_CUT), text: `피해를 주는 간격 -${percent(INTERVAL_CUT)}` },
    { amount: 2, text: '꽃밭이 둘씩 핌' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { life: LONG_LIFE, text: '꽃밭이 더 오래 남음' },
    { amount: 3, shape: 2, text: '꽃밭이 셋씩 피고 더 넓어짐' }
  ),
  evolution: {
    name: '장미 미궁',
    partner: THORN,
    texts: ['가시 돋친 장미밭이 훨씬 넓게 둘러쌈', `안에 든 적의 속도 -${percent(ROSE_SLOW)}`],
    stats: { damage: 12, interval: 0.48, amount: 3, shape: ROSE, life: LONG_LIFE, bossFactor: 1.2 }
  }
};
