/**
 * 도트 서바이벌 - 보스: 슬라임 대왕 (순수 계산 전용)
 *
 * 홀수 번째 밤의 보스. 걷기와 맞기처럼 보스가 함께 쓰는 규칙은 logic/bosses.js에 있다.
 *   걷기 → 겨누기(바닥에 예고 원) → 뛰어오르기 → 내려찍기 → 숨 고르기 → 다시 걷기
 *   - 내려찍을 자리는 겨누기 시작할 때 주인공이 있던 곳이며 바뀌지 않는다. 움직이면 피하고, 가만히 있으면 맞는다.
 *   - 공중에 있는 동안에는 닿아도 아프지 않고, 무기로 맞힐 수도 없다.
 *   - 밤이 갈수록 이어서 여러 번 뛴다.
 */

import {
  SLIME, KING, TAU, EVENT_SLAM, PHASE_WALK, PHASE_AIM, PHASE_AIR, PHASE_LAND
} from './constants.js';
import { SWORD, AXE, FIRE, DAGGER } from './gear.js';
import { ZONE_CIRCLE } from './zones.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HP = 900;                   // 웨이브의 배율을 곱하기 전
const DAMAGE = 12;                // 몸에 닿았을 때
const SLAM_DAMAGE = 22;           // 내려찍기에 맞았을 때
export const SLAM_RADIUS = 36;    // 예고 원의 반지름이자 피해 범위
// 무기마다 받는 피해의 비율. 큰 몸에는 한꺼번에 던진 단검이 다 맞고 도끼는 여럿이라도 한 번만 맞아 차이가 커진다
const TAKEN = { [SWORD]: 1.5, [AXE]: 2.5, [FIRE]: 1.7, [DAGGER]: 0.6 };

// 걷기
const WALK_SPEED = 24;
export const KING_STRIDE = { rate: 1.1, ground: 0.4 }; // 1초에 뛰는 걸음 수, 한 걸음에서 바닥에 붙어 있는 비율
const FIRST_REST = 1.2;           // 나타나서 처음 겨눌 때까지

// 내려찍기
const AIM_TIME = 1;
const CHAIN_AIM_TIME = 0.85;      // 이어서 뛸 때
const AIR_TIMES = [0.6, 0.85];    // 바로 옆, LEAP_RANGE만큼 멀리 뛸 때
const LEAP_RANGE = 240;
export const LAND_TIME = 0.4;
const SLAM_PUSH = 240;            // 둘레의 슬라임이 튕겨 나가는 세기
// 밤마다의 행동: 이어서 뛰는 횟수, 다시 뛸 때까지 걷는 시간. 칸은 밤의 순서이고, 넘으면 마지막 칸을 쓴다
const TEMPERS = [{ leaps: 1, rest: 3.2 }, { leaps: 2, rest: 3 }, { leaps: 3, rest: 2.8 }, { leaps: 3, rest: 2.2 }];

// 쓰러지기
export const SPLIT_COUNT = 8;     // 갈라져 나오는 슬라임 수
const SPLIT_RADIUS = 11;
const SPLIT_PUSH = 170;

export class King {
  constructor(bosses) {
    this.bosses = bosses;
    this.world = bosses.world;
    this.hp = HP;
    this.damage = DAMAGE;
    this.taken = TAKEN;
    this.speed = WALK_SPEED;
    this.splitCount = SPLIT_COUNT;
  }

  _temper({ night }) {
    return TEMPERS[Math.min(night, TEMPERS.length) - 1];
  }

  start(slot) {
    this._walk(slot, FIRST_REST);
  }

  move(slot, dt, slow) {
    const { world } = this;
    if (slot.phase === PHASE_WALK) this.bosses.stride(slot, dt, KING_STRIDE, slow);
    else if (slot.phase === PHASE_AIR) this._stepAir(slot);
    if (slot.phase !== PHASE_AIR) this.bosses.drift(slot, dt);
    if (slot.left > 0) return;
    if (slot.phase === PHASE_AIM) this._jump(slot);
    else if (slot.phase === PHASE_AIR) this._land(slot);
    else if (slot.phase === PHASE_LAND) this._rest(slot);
    else if (world.eHop[slot.index] < KING_STRIDE.ground) this._aim(slot, AIM_TIME);
  }

  _walk(slot, rest) {
    slot.phase = PHASE_WALK;
    slot.left = rest;
    slot.leaps = this._temper(slot).leaps;
  }

  /** 지금 주인공이 있는 자리를 겨눈다. 너무 멀면 그쪽으로 뛸 수 있는 만큼만 뛴다 */
  _aim(slot, time) {
    const { world } = this;
    const i = slot.index;
    const dx = world.x - world.ex[i];
    const dy = world.y - world.ey[i];
    const d = Math.hypot(dx, dy);
    const k = Math.min(1, LEAP_RANGE / Math.max(1, d));
    slot.phase = PHASE_AIM;
    slot.left = time;
    slot.aimTime = time;
    slot.airTime = AIR_TIMES[0] + (AIR_TIMES[1] - AIR_TIMES[0]) * Math.min(1, d / LEAP_RANGE);
    slot.zone.open(ZONE_CIRCLE, world.ex[i] + dx * k, world.ey[i] + dy * k, time + slot.airTime, { outer: SLAM_RADIUS });
    if (d > 1) world.eAngle[i] = Math.atan2(dy, dx);
    world.eHop[i] = 0;
  }

  _jump(slot) {
    const { world } = this;
    slot.phase = PHASE_AIR;
    slot.left = slot.airTime;
    slot.fromX = world.ex[slot.index];
    slot.fromY = world.ey[slot.index];
  }

  _stepAir(slot) {
    const { world } = this;
    const { zone, fromX, fromY } = slot;
    const t = Math.min(1, 1 - slot.left / slot.airTime);
    world.ex[slot.index] = fromX + (zone.x - fromX) * t;
    world.ey[slot.index] = fromY + (zone.y - fromY) * t;
  }

  _land(slot) {
    const { world } = this;
    const { x, y } = slot.zone;
    slot.phase = PHASE_LAND;
    slot.left = LAND_TIME;
    slot.leaps--;
    world.evx[slot.index] = 0;
    world.evy[slot.index] = 0;
    world.decor.clearSolids(x, y, SLAM_RADIUS); // 밟은 나무와 바위는 부서진다
    world.emit(EVENT_SLAM, x, y, KING);
    this.bosses.strikeZone(slot, SLAM_DAMAGE);
    for (let j = 0; j < world.enemyCount; j++) {
      if (world.eKind[j] !== SLIME) continue;
      const dx = world.ex[j] - x;
      const dy = world.ey[j] - y;
      const d = Math.hypot(dx, dy);
      if (d > SLAM_RADIUS || d < 0.01) continue;
      world.evx[j] = (dx / d) * SLAM_PUSH;
      world.evy[j] = (dy / d) * SLAM_PUSH;
    }
  }

  _rest(slot) {
    if (slot.leaps > 0) this._aim(slot, CHAIN_AIM_TIME);
    else this._walk(slot, this._temper(slot).rest);
  }

  /** 쓰러진 자리에서 작은 슬라임으로 갈라진다 */
  burst(x, y) {
    const { world } = this;
    const count = Math.min(SPLIT_COUNT, world.room());
    const turn = world.random() * TAU;
    for (let n = 0; n < count; n++) {
      const angle = turn + (n / count) * TAU;
      const i = world.addEnemy();
      world.putEnemy(i, x + Math.cos(angle) * SPLIT_RADIUS, y + Math.sin(angle) * SPLIT_RADIUS);
      world.evx[i] = Math.cos(angle) * SPLIT_PUSH;
      world.evy[i] = Math.sin(angle) * SPLIT_PUSH;
    }
  }
}
