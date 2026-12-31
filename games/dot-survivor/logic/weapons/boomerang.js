/**
 * 도트 서바이벌 - 공격: 초승달 부메랑 → 눈보라 초승달 (순수 계산 전용)
 *
 * 진행 방향으로 날아갔다가 용사에게 돌아온다. 지나는 길의 적을 모두 꿰뚫고, 갈 때와 올 때 각각 한 번씩 맞힌다.
 * 돌아올 때는 움직인 용사를 따라오므로, 어디로 움직이느냐에 따라 쓸고 지나가는 길이 달라진다.
 * 공격 속도는 던지는 간격을 나눈다. 눈보라 초승달은 맞힌 적을 얼린다. 얼리는 규칙은 logic/wards.js의 것이다.
 */

import { BOOMERANG, FROST } from '../ids.js';
import { LANE_STRAIGHT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const BOOMERANG_RADII = [11, 13, 15, 18]; // 1레벨, 5레벨, 8레벨, 진화
const REACHES = [88, 100];        // 날아가는 거리. 1레벨, 5레벨
export const MAX_BOOMERANGS = 24; // hitTrips의 자리 수이므로 32를 넘지 않는다
const DAMAGE = 26;
const INTERVAL = 1.2;
const OUT_TIME = 0.5;             // 끝까지 날아가는 시간. 점점 느려진다
const BACK_SPEED = 260;           // 돌아오는 가장 빠른 속도
const BACK_ACCEL = 700;
const BACK_TIME_MAX = 3;
const CATCH_RADIUS = 9;           // 용사에게 이만큼 다가오면 잡는다
const SPREAD = 0.42;              // 여러 개를 던질 때 벌어지는 각도
const SEEK_MARGIN = 20;           // 날아가는 거리보다 이만큼 먼 곳까지 적이 있으면 던진다
const PUSH = 90;
// 눈보라 초승달
const FREEZE = 1.1;               // 얼리는 시간. 보스는 얼지 않고 이 동안 느려진다
const THAW = 2;                   // 녹은 뒤 이만큼 지나야 다시 얼릴 수 있다. 영원히 얼려 두지 못한다

class BoomerangUnit {
  constructor(world) {
    this.world = world;
    this.blades = new Pool(MAX_BOOMERANGS, {
      x: Float32Array,
      y: Float32Array,
      px: Float32Array,           // 직전 위치
      py: Float32Array,
      fromX: Float32Array,        // 던진 자리
      fromY: Float32Array,
      angle: Float32Array,
      reach: Float32Array,
      age: Float32Array,
      speed: Float32Array,        // 돌아오는 속도
      isBack: Uint8Array,
      bit: Int32Array             // hitTrips에서 이 부메랑이 쓰는 자리
    });
    this.hitTrips = world.enemyMemory(Int32Array, 0); // 적마다 이미 맞은 부메랑. 자리마다 1이면 이번 길에 맞은 것이다
  }

  reset() {
    this.blades.clear();
    this.timer = 0;
    this.usedBits = 0;
  }

  step(dt, stats, speed) {
    const { world, blades } = this;
    this.timer -= dt;
    if (this.timer <= 0 && world.findNearest(world.x, world.y, stats.reach + SEEK_MARGIN) >= 0) {
      this.timer = stats.interval / speed;
      for (let n = 0; n < stats.amount; n++) {
        this._throw(world.angle + (n - (stats.amount - 1) / 2) * SPREAD, stats.reach);
      }
    }
    for (let b = blades.count - 1; b >= 0; b--) {
      if (this._fly(b, dt)) {
        this.usedBits &= ~blades.bit[b];
        blades.remove(b);
      } else {
        this._cut(b, stats);
      }
    }
  }

  _throw(angle, reach) {
    const { world, blades } = this;
    if (blades.isFull) return;
    let bit = 1;
    while (this.usedBits & bit) bit <<= 1;
    this.usedBits |= bit;
    this._forget(bit);
    const b = blades.add();
    blades.x[b] = world.x;
    blades.y[b] = world.y;
    blades.px[b] = world.x;
    blades.py[b] = world.y;
    blades.fromX[b] = world.x;
    blades.fromY[b] = world.y;
    blades.angle[b] = angle;
    blades.reach[b] = reach;
    blades.age[b] = 0;
    blades.speed[b] = 0;
    blades.isBack[b] = 0;
    blades.bit[b] = bit;
  }

  /** 새로 던지거나 되돌아올 때, 이미 맞은 적도 다시 맞을 수 있게 한다 */
  _forget(bit) {
    for (let i = 0; i < this.world.enemyCount; i++) this.hitTrips[i] &= ~bit;
  }

  /** 용사가 잡았으면 true */
  _fly(b, dt) {
    const { world, blades } = this;
    blades.px[b] = blades.x[b];
    blades.py[b] = blades.y[b];
    blades.age[b] += dt;
    if (!blades.isBack[b]) {
      const t = Math.min(1, blades.age[b] / OUT_TIME);
      const far = blades.reach[b] * Math.sin((t * Math.PI) / 2);
      blades.x[b] = blades.fromX[b] + Math.cos(blades.angle[b]) * far;
      blades.y[b] = blades.fromY[b] + Math.sin(blades.angle[b]) * far;
      if (t >= 1) {
        blades.isBack[b] = 1;
        this._forget(blades.bit[b]);
      }
      return false;
    }
    blades.speed[b] = Math.min(BACK_SPEED, blades.speed[b] + BACK_ACCEL * dt);
    const dx = world.x - blades.x[b];
    const dy = world.y - blades.y[b];
    const d = Math.hypot(dx, dy);
    const move = blades.speed[b] * dt;
    if (d <= CATCH_RADIUS + move || blades.age[b] > OUT_TIME + BACK_TIME_MAX) return true;
    blades.x[b] += (dx / d) * move;
    blades.y[b] += (dy / d) * move;
    return false;
  }

  _cut(b, stats) {
    const { world, blades, hitTrips } = this;
    const bit = blades.bit[b];
    const count = world.collect(blades.x[b], blades.y[b], BOOMERANG_RADII[stats.shape]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (hitTrips[i] & bit) continue;
      hitTrips[i] |= bit;
      // 돌아오는 길에도 용사 쪽으로 끌려오지 않게, 늘 용사에게서 먼 쪽으로 민다
      const ex = world.ex[i] - world.x;
      const ey = world.ey[i] - world.y;
      const d = Math.hypot(ex, ey) || 1;
      world.strike(i, stats.damage, ex / d, ey / d, PUSH, BOOMERANG);
      if (stats.freeze) this._freeze(i, stats);
    }
  }

  /** 얼음 꽃에 언 것까지 쳐서, 녹은 지 얼마 되지 않은 적은 다시 얼지 않는다 */
  _freeze(i, { freeze, thaw }) {
    const { time, wards } = this.world;
    if (time >= wards.frozenUntil[i] + thaw) wards.frozenUntil[i] = time + freeze;
  }
}

export const boomerang = {
  id: BOOMERANG,
  name: '초승달 부메랑',
  lane: LANE_STRAIGHT,
  bossTaken: 1.3,
  Unit: BoomerangUnit,
  levels: buildLevels(
    {
      damage: DAMAGE, interval: INTERVAL, amount: 1, shape: 0, reach: REACHES[0],
      text: '바라보는 쪽으로 날아갔다 돌아오며 두 번 벰'
    },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: 2, text: '부메랑 2개' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { shape: 1, reach: REACHES[1], text: '더 커지고 멀리 날아감' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 3, text: '부메랑 3개' },
    { amount: 4, shape: 2, text: '부메랑 4개, 부메랑이 더 커짐' }
  ),
  evolution: {
    name: '눈보라 초승달',
    partner: FROST,
    texts: ['커다란 얼음 초승달 네 개가 날아감', `지나간 자리의 적을 ${FREEZE}초 동안 얼림`],
    stats: { damage: 45, interval: 0.96, amount: 4, shape: 3, reach: 104, freeze: FREEZE, thaw: THAW, bossFactor: 0.9 }
  }
};
