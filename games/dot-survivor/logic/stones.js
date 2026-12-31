/**
 * 도트 서바이벌 - 바위 골렘 (순수 계산 전용)
 *
 * 느리지만 단단한 일반 괴물. 보스인 고대 탑의 거인(golem.js)과는 다르다.
 *   - 무기에 맞아도 거의 밀리지 않고, 겹친 슬라임을 밀어내며 걷는다. (grid.js)
 *   - 주인공이 부딪혀도 천천히만 비킨다. 주인공을 막지는 않는다. (world.js의 touchHero)
 *   - 슬라임이 나올 자리를 하나씩 대신 차지한다. (crowd.js)
 */

import { STONE, STONE_RADIUS, HERO_RADIUS, EVENT_STONE_COME, angleGap } from './constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HP_FACTOR = 5;              // 같은 웨이브의 슬라임이 1
export const STONE_DAMAGE = 12;   // 닿았을 때. 슬라임은 9
export const STONE_EXP = 5;       // 쓰러지며 남기는 별 조각의 값. 슬라임은 1
export const STONE_PUSH = 0.15;   // 밀려나는 정도. 슬라임이 1
export const STONE_YIELD = 10;    // 주인공과 겹쳤을 때 비키는 속도

// 걷기: 두 걸음이 한 번의 진행(eHop 0~1)이다. 발을 디디면 잠깐 멈춰 쿵쿵 걷는다
const SPEED_MIN = 18;
const SPEED_MAX = 20;
const TURN = 4;
const STRIDE_RATE = 0.6;          // 1초에 두 걸음을 걷는 횟수
export const STONE_GROUND = 0.4;  // 한 걸음에서 멈춰 있는 비율
const NEAR_STOP = 0.85;           // 주인공과 이만큼 겹치면 더 다가가지 않는다. 몸이 맞닿는 거리가 1이다

// 나오는 수
const FIRST_WAVE = 6;
const FULL_WAVE = 15;             // 이 웨이브에 다 늘어난다
const COUNTS = [3, 8];
const COME_GAP = 5;               // 하나가 나온 뒤 다음 것이 나올 때까지
const LOAD_SHARE = 0.04;          // 부하 시험에서 차지하는 비율

/** 한 걸음 안에서의 진행도(0~1) */
export const stepOf = (hop) => (hop * 2) % 1;

export class Stones {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.count = 0;
    this.nextTime = 0;            // 다음 것이 나올 수 있는 시각
    this.isSeen = false;          // 이 판에서 화면에 들어온 적이 있는지
  }

  /** 지금 있어야 할 수 */
  target() {
    const { loadTarget, waves: { wave } } = this.world;
    if (loadTarget) return Math.round(loadTarget * LOAD_SHARE);
    if (wave < FIRST_WAVE) return 0;
    const t = Math.min(1, (wave - FIRST_WAVE) / (FULL_WAVE - FIRST_WAVE));
    return Math.round(COUNTS[0] + (COUNTS[1] - COUNTS[0]) * t);
  }

  /** 지금 하나 나올 차례인지 */
  get isDue() {
    const { world } = this;
    return this.count < this.target() && (world.loadTarget > 0 || world.time >= this.nextTime);
  }

  /** 하나를 더하고 번호를 돌려준다. 위치는 부른 쪽이 정한다 */
  add() {
    const { world } = this;
    this.count++;
    this.nextTime = world.time + COME_GAP;
    const speed = SPEED_MIN + world.random() * (SPEED_MAX - SPEED_MIN);
    return world.initEnemy(STONE, STONE_RADIUS, world.crowd.hp() * HP_FACTOR, speed);
  }

  /** 하나를 주인공 쪽으로 걷게 한다 */
  walk(i, dt, slow) {
    const { world } = this;
    const dx = world.x - world.ex[i];
    const dy = world.y - world.ey[i];
    const want = world.headingOf(i);
    world.eAngle[i] += angleGap(world.eAngle[i], want) * (1 - Math.exp(-TURN * dt));
    const hop = (world.eHop[i] + STRIDE_RATE * dt) % 1;
    world.eHop[i] = hop;
    const stop = (HERO_RADIUS + STONE_RADIUS) * NEAR_STOP;
    const isStill = stepOf(hop) < STONE_GROUND || dx * dx + dy * dy < stop * stop;
    const speed = isStill ? 0 : (world.eSpeed[i] / (1 - STONE_GROUND)) * (1 - slow);
    world.ex[i] += (Math.cos(want) * speed + world.evx[i]) * dt;
    world.ey[i] += (Math.sin(want) * speed + world.evy[i]) * dt;
    if (this.isSeen || world.loadTarget || !world.isInView(i)) return;
    this.isSeen = true;
    world.emit(EVENT_STONE_COME, world.ex[i], world.ey[i]);
  }
}
