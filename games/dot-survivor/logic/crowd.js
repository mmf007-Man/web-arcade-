/**
 * 도트 서바이벌 - 말랑 슬라임 무리 (순수 계산 전용)
 *
 * 화면에 있어야 할 수만큼 화면 밖에서 나오게 하고, 주인공 쪽으로 뛰게 한다. 배열과 자리 옮기기는 world.js의 것을 쓴다.
 * 바위 골렘(stones.js)과 심술 버섯(shrooms.js)도 이 수에 들어, 나올 때가 되면 슬라임 대신 하나씩 나온다.
 */

import { SLIME, SLIME_RADIUS, TAU, angleGap } from './constants.js';
import { hpFactor } from './waves.js';
import { MAX_BATS } from './bats.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HP = 20;
const SPEED_MIN = 22;
const SPEED_MAX = 32;
const SPEED_GROWTH = 0.03;        // 1초마다 빨라지는 양
const SPEED_LATE_TIME = 600;      // 주인공이 다 크는 이때부터는 더 빠르게 오른다
const SPEED_LATE = 0.03;
const SPEED_TOP = 56;             // 아무리 오래 버텨도 주인공(66)보다 뚜렷이 느려, 잘 피하면 계속 따돌릴 수 있다
const TURN = 6;
const HOP_RATE = 1.5;             // 1초에 뛰는 횟수
export const HOP_GROUND = 0.32;   // 뛰기 한 번에서 바닥에 붙어 있는 비율. 이때는 나아가지 않는다

// 늘어나는 속도
const START = 8;
const FULL = 200;                 // 박쥐와 보스까지 합친 상한
const SLIMES = 120;               // 동시에 나와 있는 슬라임. 이보다 많으면 늘 둘러싸여 피할 틈이 없다
const FULL_TIME = 240;            // 이 시각에 다 늘어난다
const CURVE = 1.35;               // 1보다 크면 처음에 천천히 늘어난다
const SPAWN_RATE_START = 5;       // 1초에 나올 수 있는 최대 수
const SPAWN_RATE_FULL = 30;
const LOAD_CLEAR_RADIUS = 34;     // 부하 시험을 시작할 때 비워 두는 주인공 둘레

export class Crowd {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.budget = 0;              // 지금 더 나올 수 있는 수
  }

  /** 지금 나오는 슬라임의 체력. 다른 괴물의 체력과 버섯이 터지는 힘도 이것을 기준으로 정한다 */
  hp() {
    return HP * hpFactor(this.world.waves.wave);
  }

  /** 지금 있어야 할 무리의 수. 박쥐까지 합쳐 정한 수를 넘지 않게 박쥐의 자리를 남겨 둔다 */
  target() {
    const { world } = this;
    if (world.loadTarget) return world.loadTarget - world.bats.loadCount;
    const t = Math.min(1, world.time / FULL_TIME);
    const crowd = Math.round(START + (SLIMES - START) * t ** CURVE);
    // 보스가 있으면 갈라져 나올 슬라임의 자리도 남겨 둔다
    return Math.min(crowd, FULL - MAX_BATS - world.bosses.splitRoom);
  }

  /** 박쥐의 자리를 빼고 더 나올 수 있는 적의 수 */
  room() {
    const { world } = this;
    return Math.max(0, FULL - MAX_BATS - (world.enemyCount - world.bats.count));
  }

  /** 보스가 나올 자리가 없을 때 가장 먼 슬라임 하나를 치운다. 처치로 세지 않는다 */
  dropFarthest() {
    const { world } = this;
    let far = -1;
    let farD2 = -1;
    for (let i = 0; i < world.enemyCount; i++) {
      const d2 = (world.ex[i] - world.x) ** 2 + (world.ey[i] - world.y) ** 2;
      if (world.eKind[i] !== SLIME || d2 <= farD2) continue;
      farD2 = d2;
      far = i;
    }
    if (far >= 0) world.removeEnemy(far);
  }

  /** 모자란 만큼 화면 밖에서 나오게 한다 */
  step(dt) {
    const { world } = this;
    const target = this.target() + world.bats.count;
    const t = world.loadTarget ? 1 : Math.min(1, world.time / FULL_TIME);
    const rate = SPAWN_RATE_START + (SPAWN_RATE_FULL - SPAWN_RATE_START) * t;
    this.budget = Math.min(this.budget + rate * dt, 4);
    while (world.enemyCount < target && (this.budget >= 1 || world.loadTarget)) {
      this.budget = Math.max(0, this.budget - 1);
      const i = this._addNext();
      world.placeOnEdge(i, world.random() * TAU);
    }
  }

  /** 이번에 나올 차례인 괴물 하나를 더한다 */
  _addNext() {
    const { stones, shrooms } = this.world;
    if (stones.isDue) return stones.add();
    if (shrooms.isDue) return shrooms.add();
    return this.add();
  }

  /** 슬라임 하나를 더한다 */
  add() {
    return this.world.initEnemy(SLIME, SLIME_RADIUS, this.hp(), this.speed());
  }

  /** 지금 나오는 슬라임의 빠르기. 하나씩 조금 다르다 */
  speed() {
    const { world } = this;
    const speed = SPEED_MIN + world.random() * (SPEED_MAX - SPEED_MIN) +
      world.time * SPEED_GROWTH + Math.max(0, world.time - SPEED_LATE_TIME) * SPEED_LATE;
    return Math.min(speed, SPEED_TOP);
  }

  /** 부하 시험: 화면 안에 고르게 흩어 바로 채운다 */
  fill() {
    const { world } = this;
    world.bats.scatter();
    while (world.enemyCount < world.loadTarget) {
      const i = this._addNext();
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 20 && Math.hypot(x, y) < LOAD_CLEAR_RADIUS; tries++) {
        x = (world.random() * 2 - 1) * world.halfW;
        y = (world.random() * 2 - 1) * world.halfH;
      }
      world.putEnemy(i, world.x + x, world.y + y);
    }
  }

  /** 슬라임이나 버섯 하나를 want 쪽으로 한 걸음 뛰게 한다 */
  hop(i, want, slow, dt) {
    const { world } = this;
    world.eAngle[i] += angleGap(world.eAngle[i], want) * (1 - Math.exp(-TURN * dt));
    let hop = world.eHop[i] + HOP_RATE * dt;
    if (hop >= 1) hop -= 1;
    world.eHop[i] = hop;
    const speed = hop < HOP_GROUND ? 0 : (world.eSpeed[i] / (1 - HOP_GROUND)) * (1 - slow);
    world.ex[i] += (Math.cos(want) * speed + world.evx[i]) * dt;
    world.ey[i] += (Math.sin(want) * speed + world.evy[i]) * dt;
  }
}
