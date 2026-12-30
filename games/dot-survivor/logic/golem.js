/**
 * 도트 서바이벌 - 보스: 고대 탑의 거인 (순수 계산 전용)
 *
 * 짝수 번째 밤의 보스. 걷기와 맞기처럼 보스가 함께 쓰는 규칙은 logic/bosses.js에 있다.
 *   걷기 → 팔 들기(바닥에 예고) → 내리치기 → 숨 고르기 → 이어서 치거나 다시 걷기
 *   - 뛰지 않으므로 늘 무기로 맞힐 수 있다. 대신 제자리에서 멀리까지 친다.
 *   - 띠: 주인공이 있는 쪽으로 곧게 뻗는다. 옆으로 비켜야 산다. 네 번째 밤부터 여러 갈래가 된다.
 *   - 고리: 주인공이 선 거리를 둥글게 친다. 안으로 붙거나 밖으로 멀어져야 산다.
 *   - 예고는 팔을 들 때 정해지고 바뀌지 않는다. 늘 주인공이 선 자리를 덮으므로, 가만히 있으면 맞고 화면 밖에만
 *     나타나는 일이 없다.
 */

import { GOLEM, TAU, EVENT_DUST, EVENT_SLAM, PHASE_WALK, PHASE_AIM, PHASE_LAND } from './constants.js';
import { SWORD, AXE, FIRE, DAGGER } from './gear.js';
import { ZONE_BAND, ZONE_RING } from './zones.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HP = 1600;                  // 웨이브의 배율을 곱하기 전
const DAMAGE = 14;                // 몸에 닿았을 때
const SLAM_DAMAGE = 24;           // 띠와 고리에 맞았을 때
// 무기마다 받는 피해의 비율. 까닭은 슬라임 대왕과 같다
const TAKEN = { [SWORD]: 1.5, [AXE]: 2.5, [FIRE]: 1.7, [DAGGER]: 0.6 };

// 걷기
const WALK_SPEED = 26;
export const GOLEM_STRIDE = { rate: 1.3, ground: 0.35 }; // 1초에 걷는 걸음 수, 한 걸음에서 멈춰 있는 비율
const FIRST_REST = 1.4;           // 나타나서 처음 칠 때까지

// 내리치기
const AIM_TIME = 1.15;
const CHAIN_AIM_TIME = 1.1;         // 이어서 칠 때
export const SMASH_TIME = 0.55;   // 내리친 뒤 멈춰 있는 시간
const RANGE = 145;                // 주인공이 이보다 멀면 더 걸어온다

const BAND_LENGTH = 170;
const BAND_HALF = 17;             // 띠의 절반 폭. 한가운데 서 있었으면 이만큼 비켜야 한다
const CROWDED = 42;               // 이보다 바짝 붙어 있으면 갈래 사이에 설 틈이 없으므로 갈래를 줄인다
const CROWDED_ARMS = 3;
const RING_HALF = 20;             // 고리의 절반 두께
const RING_RADII = [66, 118];     // 고리 한가운데 반지름의 끝값. 안쪽에 몸에 닿지 않고 설 자리를 남긴다
const RING_SLACK = 14;            // 주인공이 끝값에서 이만큼까지 벗어나 있어도 고리로 친다. 더 벗어나면 띠로 바꾼다

const RING = 0;                   // 공격의 종류. 0이 아니면 띠의 갈래 수다
// 밤마다의 행동: 차례로 돌려 쓰는 공격 묶음, 다시 칠 때까지 걷는 시간. 칸은 거인이 온 순서이고, 넘으면 마지막 칸을 쓴다
const TEMPERS = [
  { combos: [[1], [RING]], rest: 2.6 },
  { combos: [[1, RING], [3], [RING, 1]], rest: 2.4 },
  { combos: [[5, RING], [1, 1, RING], [RING, 5]], rest: 2 }
];

const DUST_GAP = 34;              // 내리친 자리를 따라 먼지가 이는 간격

export class Golem {
  constructor(bosses) {
    this.bosses = bosses;
    this.world = bosses.world;
    this.hp = HP;
    this.damage = DAMAGE;
    this.taken = TAKEN;
    this.speed = WALK_SPEED;
    this.splitCount = 0;
  }

  _temper({ night }) {
    return TEMPERS[Math.min(Math.ceil(night / 2), TEMPERS.length) - 1];
  }

  _combo(slot) {
    const { combos } = this._temper(slot);
    return combos[slot.turn % combos.length];
  }

  start(slot) {
    slot.turn = 0;
    this._walk(slot, FIRST_REST);
  }

  move(slot, dt, slow) {
    const { world } = this;
    const i = slot.index;
    if (slot.phase === PHASE_WALK && this.bosses.stride(slot, dt, GOLEM_STRIDE, slow)) {
      slot.isLeft = !slot.isLeft;
      world.emit(EVENT_DUST, world.ex[i], world.ey[i]); // 발을 디딜 때마다 먼지가 인다
    }
    this.bosses.drift(slot, dt);
    if (slot.left > 0) return;
    if (slot.phase === PHASE_AIM) {
      this._smash(slot);
    } else if (slot.phase === PHASE_LAND) {
      this._rest(slot);
    } else if (world.eHop[i] < GOLEM_STRIDE.ground && this._distance(i) < RANGE) {
      slot.step = 0;
      this._aim(slot, AIM_TIME);
    }
  }

  _distance(i) {
    const { world } = this;
    return Math.hypot(world.x - world.ex[i], world.y - world.ey[i]);
  }

  _walk(slot, rest) {
    slot.phase = PHASE_WALK;
    slot.left = rest;
  }

  /** 팔을 들고 이번 차례의 공격 자리를 보여 준다 */
  _aim(slot, time) {
    const { world } = this;
    const i = slot.index;
    const x = world.ex[i];
    const y = world.ey[i];
    const d = this._distance(i);
    const arms = this._combo(slot)[slot.step];
    slot.phase = PHASE_AIM;
    slot.left = time;
    slot.aimTime = time;
    world.eHop[i] = 0;
    if (d > 1) world.eAngle[i] = Math.atan2(world.y - y, world.x - x);
    const [near, far] = RING_RADII;
    if (arms === RING && d > near - RING_SLACK && d < far + RING_SLACK) {
      const middle = Math.max(near, Math.min(far, d));
      slot.zone.open(ZONE_RING, x, y, time, { inner: middle - RING_HALF, outer: middle + RING_HALF });
    } else {
      // 이어 치는 사이에 멀리 달아났어도 띠 끝이 닿는 데까지는 친다
      slot.zone.open(ZONE_BAND, x, y, time, {
        outer: BAND_LENGTH,
        half: BAND_HALF,
        arms: d < CROWDED ? Math.min(arms || 1, CROWDED_ARMS) : arms || 1,
        angle: world.eAngle[i]
      });
    }
  }

  _smash(slot) {
    slot.phase = PHASE_LAND;
    slot.left = SMASH_TIME;
    slot.step++;
    this.bosses.strikeZone(slot, SLAM_DAMAGE);
    this._shatter(slot.zone);
  }

  _rest(slot) {
    if (slot.step < this._combo(slot).length) {
      this._aim(slot, CHAIN_AIM_TIME);
      return;
    }
    slot.turn++;
    this._walk(slot, this._temper(slot).rest);
  }

  /** 내리친 자리를 따라 먼지를 일으키고 나무와 바위를 부순다 */
  _shatter({ shape, x, y, inner, outer, half, arms, angle }) {
    if (shape === ZONE_RING) {
      const middle = (inner + outer) / 2;
      const count = Math.round((middle * TAU) / DUST_GAP);
      for (let n = 0; n < count; n++) this._crack(x, y, (n / count) * TAU, middle, (outer - inner) / 2);
      return;
    }
    for (let a = 0; a < arms; a++) {
      for (let d = half; d < outer; d += DUST_GAP) this._crack(x, y, angle + (a / arms) * TAU, d, half);
    }
  }

  _crack(x, y, angle, distance, radius) {
    const { world } = this;
    const atX = x + Math.cos(angle) * distance;
    const atY = y + Math.sin(angle) * distance;
    world.decor.clearSolids(atX, atY, radius);
    world.emit(EVENT_SLAM, atX, atY, GOLEM);
  }

  /** 돌조각은 화면이 그린다. 갈라져 나오는 적은 없다 */
  burst() {}
}
