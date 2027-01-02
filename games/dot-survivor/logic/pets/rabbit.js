/**
 * 도트 서바이벌 - 펫: 달토끼 (순수 계산 전용)
 *
 * 용사 곁을 깡충깡충 따라다니다가, 일정 시간마다 체력을 조금 회복해 준다.
 * 체력이 가득하면 기다렸다가 다친 뒤에 준다. 간격은 시간의 모래로 줄지 않는다(그것은 방어 스킬에만 듣는다).
 */

import { EVENT_PET_ACT } from '../constants.js';
import { RABBIT } from '../ids.js';
import { PetUnit } from './unit.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HEALS = [4, 5, 6, 8, 12];                // 1~5단계
const INTERVALS = [12, 11, 10, 9, 7];
const HAPPY_TIME = 0.8;           // 회복해 준 뒤 기뻐하는 시간
// 깡충 뛰기. 한 번이 hop 0~1이고, 앞쪽은 떠서 나아가고 나머지는 땅에서 쉰다
const HOP_RATE = 2.6;             // 1초에 뛰는 횟수
export const HOP_AIR = 0.7;       // 떠 있는 비율
const REST_HOP_GAP = 1.6;         // 가만히 서 있을 때 제자리에서 한 번씩 뛰는 간격

export class Rabbit extends PetUnit {
  constructor(world) {
    super(world, -1);
    this.healLeft = 0;            // 회복해 준 뒤 기뻐하는 시간이 남은 것
    this.hop = 0;                 // 뛰기의 진행도 0~1. 서 있으면 0
  }

  join(stage) {
    super.join(stage);
    this.healLeft = 0;
    this.hop = 0;
    this.rest = 0;                // 서 있은 시간
    this.wait = INTERVALS[stage - 1];
  }

  step(dt, stage) {
    this.begin(dt);
    const isAir = this._hop(dt);
    // 땅에 닿아 쉬는 만큼 떠 있을 때 더 나아가, 모두 합치면 같은 빠르기로 따라간다
    if (isAir || this.isSettled) this.follow(dt, stage, 1 / HOP_AIR);
    this.end(dt, stage);
    this.faceAhead(dt);
    this._heal(dt, stage);
  }

  /** 뛰기를 진행하고, 떠 있으면 true. 서 있을 때는 가끔 제자리에서 뛴다 */
  _hop(dt) {
    if (this.isSettled && !this.hop) {
      this.rest += dt;
      if (this.rest < REST_HOP_GAP) return false;
    }
    this.rest = 0;
    this.hop += HOP_RATE * dt;
    if (this.hop >= 1) this.hop = this.isSettled ? 0 : this.hop - 1;
    return this.hop > 0 && this.hop < HOP_AIR;
  }

  _heal(dt, stage) {
    const { world } = this;
    this.healLeft = Math.max(0, this.healLeft - dt);
    this.wait -= dt;
    if (this.wait > 0 || world.defense.heal(HEALS[stage - 1]) <= 0) return;
    this.wait = INTERVALS[stage - 1];
    this.healLeft = HAPPY_TIME;
    world.emit(EVENT_PET_ACT, world.x, world.y, RABBIT);
  }
}

const last = HEALS.length - 1;
export const rabbit = {
  id: RABBIT,
  name: '달토끼',
  isAttack: false,
  text: `${INTERVALS[0]}초마다 체력 ${HEALS[0]} 회복 (다 자라면 ${INTERVALS[last]}초마다 ${HEALS[last]})`,
  Unit: Rabbit
};
