/**
 * 도트 서바이벌 - 공격: 용사의 대검 → 거인의 대검 (순수 계산 전용)
 *
 * 진행 방향의 부채꼴을 벤다. 벨 적이 앞에 들어올 때까지 칼을 겨눈 채 기다린다.
 * 공격 속도는 간격을 나누고 휘두르는 속도에 곱한다. 거인의 대검은 크고 무거운 두 번 베기로 멀리 밀쳐낸다.
 */

import { TAU, angleGap } from '../constants.js';
import { SWORD, ROCK } from '../ids.js';
import { LANE_FRONT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const SWORD_RADII = [42, 52, 70];      // 칼의 길이. 1레벨, 7레벨부터, 진화
export const SWORD_SHAPES = [                 // 부채꼴의 절반 각도와 칼 길이의 번호. 1레벨, 3레벨, 7레벨부터, 진화
  { half: 0.9, size: 0 }, { half: 1.35, size: 0 }, { half: 1.35, size: 1 }, { half: 1.6, size: 2 }
];
export const SWORD_DIRS = 32;     // 부채꼴 그림의 방향 수. 판정도 같은 방향에 맞춘다
const DAMAGE = 30;
const INTERVAL = 1.2;
const SWING_TIME = 0.17;          // 한 번 휘두르는 시간. 거인의 대검은 따로 있다
const SWING_GAP = 0.07;           // 되돌려 베기까지의 틈
const PUSH = 120;

class SwordUnit {
  constructor(world) {
    this.world = world;
    this.hitSwing = world.enemyMemory(Int32Array, 0); // 적마다 마지막으로 맞은 휘두르기의 번호
  }

  reset() {
    this.timer = 0;
    this.age = -1;                // 0보다 작으면 휘두르지 않는 중
    this.left = 0;                // 이어서 더 휘두를 횟수
    this.dir = 0;
    this.side = 1;                // 휘두르는 방향. 1이면 시계 방향
    this.serial = 0;
    this.time = SWING_TIME;
  }

  get angle() {
    return (this.dir / SWORD_DIRS) * TAU;
  }

  /** 지금까지 벤 비율(0~1) */
  get ratio() {
    return Math.min(1, this.age / this.time);
  }

  step(dt, stats, speed) {
    this.timer -= dt;
    if (this.age < 0) {
      if (this.timer > 0) return;
      this._aim();
      if (!this._sweep(stats, 1, true)) return;
      this.timer = stats.interval / speed;
      this.left = stats.swings;
      this.time = stats.swingTime ?? SWING_TIME;
      this._startSwing();
    }
    // 세 번 휘두르는 시간이 줄어든 공격 간격보다 길어지지 않게 휘두르기도 빨라진다
    this.age += dt * speed;
    this._sweep(stats, this.ratio);
    if (this.age < this.time + SWING_GAP) return;
    this.left--;
    if (this.left > 0) {
      this.side *= -1;
      this._startSwing();
    } else {
      this.age = -1;
      this.side = 1;
    }
  }

  _aim() {
    const dir = Math.round((this.world.angle / TAU) * SWORD_DIRS) % SWORD_DIRS;
    this.dir = dir < 0 ? dir + SWORD_DIRS : dir;
  }

  _startSwing() {
    this.age = 0;
    this.serial++;
  }

  /**
   * 부채꼴에서 ratio만큼 벤 부분에 몸통이 걸친 적을 벤다. 한 번 휘두를 때 같은 적은 한 번만 맞는다.
   * isProbe면 베지 않고 벨 적이 있는지만 알려 준다.
   */
  _sweep(stats, ratio, isProbe = false) {
    const { world } = this;
    const { half, size } = SWORD_SHAPES[stats.shape];
    const push = stats.push ?? PUSH;
    const facing = this.angle;
    const reached = -half + half * 2 * ratio;
    const count = world.collect(world.x, world.y, SWORD_RADII[size]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (!isProbe && this.hitSwing[i] === this.serial) continue;
      const ex = world.ex[i] - world.x;
      const ey = world.ey[i] - world.y;
      const d = Math.hypot(ex, ey) || 1;
      const at = angleGap(facing, Math.atan2(ey, ex)) * this.side;
      const body = Math.asin(Math.min(1, world.eRadius[i] / d)); // 몸통이 차지하는 각도
      if (at + body < -half || at - body > reached) continue;
      if (isProbe) return true;
      this.hitSwing[i] = this.serial;
      world.strike(i, stats.damage, ex / d, ey / d, push, SWORD);
    }
    return false;
  }
}

export const sword = {
  id: SWORD,
  name: '용사의 대검',
  lane: LANE_FRONT,
  bossTaken: 1.5,
  Unit: SwordUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, shape: 0, swings: 1, text: '바라보는 앞쪽을 부채꼴로 크게 벰' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '부채꼴이 넓어짐' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { swings: 2, text: '되돌려 베기로 두 번 공격' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { shape: 2, text: '칼이 길어져 더 멀리 벰' },
    { swings: 3, text: '되돌려 베기로 세 번 공격' }
  ),
  evolution: {
    name: '거인의 대검',
    partner: ROCK,
    texts: ['앞쪽 절반을 훨씬 크게 벰', '맞은 적을 멀리 밀쳐냄'],
    stats: { damage: 66, interval: 1, shape: 3, swings: 2, push: 270, swingTime: 0.22, bossFactor: 1.4 }
  }
};
