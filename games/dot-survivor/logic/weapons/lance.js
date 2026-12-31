/**
 * 도트 서바이벌 - 공격: 은빛 창 → 성기사의 돌격창 (순수 계산 전용)
 *
 * 진행 방향을 좁고 길게 찔러, 한 줄로 선 적을 모두 맞힌다. 찌를 적이 앞에 들어올 때까지 기다린다.
 * 여러 갈래로 찔러도 한 번 찌를 때 같은 적은 한 번만 맞는다. 공격 속도는 간격을 나누고 찌르는 속도에 곱한다.
 * 성기사의 돌격창은 앞쪽 세 방향을 쉬지 않고 번갈아 찌르고, 앞에서 부딪힌 적에게 받는 피해를 줄인다.
 */

import { TAU, angleGap } from '../constants.js';
import { LANCE, ROCK } from '../ids.js';
import { LANE_FRONT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels, percent } from '../levels.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const LANCE_SHAPES = [                 // 창끝까지의 거리와 폭의 절반. 1레벨, 3레벨, 7레벨부터, 진화
  { reach: 60, half: 5 }, { reach: 72, half: 5 }, { reach: 84, half: 7 }, { reach: 90, half: 11 }
];
export const LANCE_DIRS = 32;     // 그림의 방향 수. 판정도 같은 방향에 맞춘다
const PRONG_GAP = 2;              // 갈래와 갈래 사이의 방향 수
const DAMAGE = 52;
const INTERVAL = 0.7;
const THRUST_TIME = 0.1;          // 창끝까지 뻗는 시간
const BACK_TIME = 0.08;           // 거두는 시간. 이때는 맞지 않는다
const PUSH = 130;
// 성기사의 돌격창
const FLURRY = [0, -PRONG_GAP, PRONG_GAP]; // 번갈아 찌르는 방향. 찌를 적이 없는 쪽은 건너뛴다
export const GUARD_HALF = 1.2;    // 피해를 줄이는 앞쪽의 절반 각도
const GUARD_CUT = 0.4;

class LanceUnit {
  constructor(world) {
    this.world = world;
    this.hitThrust = world.enemyMemory(Int32Array, 0); // 적마다 마지막으로 맞은 찌르기의 번호
  }

  reset() {
    this.timer = 0;
    this.age = -1;                // 0보다 작으면 찌르지 않는 중
    this.dir = 0;
    this.prongs = 1;
    this.serial = 0;
    this.turn = 0;                // 돌격창이 다음에 찌를 방향의 차례
  }

  /** n번째 갈래의 방향 번호. 갈래는 가운데에서 양옆으로 고르게 벌어진다 */
  prongDir(n) {
    return (this.dir + (n - (this.prongs - 1) / 2) * PRONG_GAP + LANCE_DIRS) % LANCE_DIRS;
  }

  /** 다 뻗고 거두는 중인지 */
  get isBack() {
    return this.age >= THRUST_TIME;
  }

  /** 창끝이 나가 있는 비율(0~1) */
  get ratio() {
    if (!this.isBack) return Math.max(0, this.age / THRUST_TIME);
    return Math.max(0, 1 - (this.age - THRUST_TIME) / BACK_TIME);
  }

  step(dt, stats, speed) {
    this.timer -= dt;
    if (this.age < 0) {
      if (this.timer > 0 || !this._aim(stats)) return;
      // 쉬지 않고 찌를 때 틱의 자투리만큼 느려지지 않게, 넘친 시간을 다음 간격에서 뺀다
      this.timer = Math.max(this.timer, -dt) + stats.interval / speed;
      this.age = 0;
      this.serial++;
    }
    const isOut = !this.isBack;
    this.age += dt * speed;
    if (isOut) this._stab(stats, Math.min(1, this.age / THRUST_TIME));
    if (this.age >= THRUST_TIME + BACK_TIME) this.age = -1;
  }

  /** 찌를 방향을 정한다. 그쪽에 맞을 적이 없으면 false */
  _aim(stats) {
    const facing = Math.round((this.world.angle / TAU) * LANCE_DIRS);
    this.prongs = stats.prongs;
    for (let n = 0; n < (stats.isFlurry ? FLURRY.length : 1); n++) {
      const turn = stats.isFlurry ? (this.turn + n) % FLURRY.length : 0;
      this.dir = (((facing + FLURRY[turn]) % LANCE_DIRS) + LANCE_DIRS) % LANCE_DIRS;
      if (!this._stab(stats, 1, true)) continue;
      this.turn = turn + 1;
      return true;
    }
    return false;
  }

  /** 갈래마다 ratio만큼 뻗은 곳까지 몸통이 걸친 적을 찌른다. isProbe면 찌르지 않고 찌를 적이 있는지만 알려 준다 */
  _stab(stats, ratio, isProbe = false) {
    const { world } = this;
    const { reach, half } = LANCE_SHAPES[stats.shape];
    const tip = reach * ratio;
    const count = world.collect(world.x, world.y, tip + half);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (!isProbe && this.hitThrust[i] === this.serial) continue;
      const angle = this._touching(world.ex[i] - world.x, world.ey[i] - world.y, world.eRadius[i], tip, half);
      if (angle === null) continue;
      if (isProbe) return true;
      this.hitThrust[i] = this.serial;
      world.strike(i, stats.damage, Math.cos(angle), Math.sin(angle), PUSH, LANCE);
    }
    return false;
  }

  /** (x, y)에 있는 반지름 radius의 몸통에 닿은 갈래의 각도. 없으면 null */
  _touching(x, y, radius, tip, half) {
    for (let p = 0; p < this.prongs; p++) {
      const angle = (this.prongDir(p) / LANCE_DIRS) * TAU;
      const along = x * Math.cos(angle) + y * Math.sin(angle);
      const side = Math.abs(y * Math.cos(angle) - x * Math.sin(angle));
      const over = Math.max(-along, along - tip, 0);
      if (over ** 2 + Math.max(0, side - half) ** 2 < radius ** 2) return angle;
    }
    return null;
  }

  /** (nx, ny) 쪽에서 부딪힌 적에게 받는 피해에 곱하는 비율 */
  guard({ guard = 0 }, nx, ny) {
    return guard && Math.abs(angleGap(this.world.angle, Math.atan2(ny, nx))) <= GUARD_HALF ? 1 - guard : 1;
  }
}

export const lance = {
  id: LANCE,
  name: '은빛 창',
  lane: LANE_FRONT,
  bossTaken: 2,
  Unit: LanceUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, shape: 0, prongs: 1, text: '바라보는 앞쪽을 길게 찔러 꿰뚫음' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { shape: 1, text: '창이 길어짐' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { prongs: 3, text: '세 갈래로 찌름' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { shape: 2, text: '창이 더 길고 굵어짐' },
    { prongs: 5, text: '다섯 갈래로 찌름' }
  ),
  evolution: {
    name: '성기사의 돌격창',
    partner: ROCK,
    texts: ['커다란 창으로 앞쪽을 쉬지 않고 찌름', `앞에서 부딪힌 적에게 받는 피해 -${percent(GUARD_CUT)}`],
    stats: { damage: 120, interval: 0.2, shape: 3, prongs: 1, isFlurry: true, guard: GUARD_CUT, bossFactor: 0.5 }
  }
};
