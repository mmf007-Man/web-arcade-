/**
 * 도트 서바이벌 - 펫: 꼬마 요정 (순수 계산 전용)
 *
 * 적 사이를 날아다니며 하나씩 때린다. 때린 기세로 지나쳤다가 잠깐 숨을 고르고 다음 적에게 날아든다.
 * 방금 때린 적은 뒤로 미뤄, 두 마리 사이만 오가지 않고 두루 옮겨 다닌다.
 * 하나씩 세게 때리므로 단단한 적(바위 골렘과 보스)을 먼저 노린다. 무리를 태우는 아기 용과 쓰임이 갈린다.
 * 노리는 적은 용사 둘레에서만 고르고, 없으면 용사 곁으로 돌아온다.
 */

import { STONE, EVENT_PET_ACT, isBoss } from '../constants.js';
import { FAIRY, NO_WEAPON } from '../ids.js';
import { BODY_RADII, PetUnit } from './unit.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const DAMAGES = [20, 32, 68, 140, 600];        // 1~5단계
const INTERVALS = [0.6, 0.5, 0.4, 0.3, 0.2]; // 때린 뒤 다음 적에게 날아들 때까지
const REACH = 64;                 // 용사에서 이 안의 적만 노린다. 휴대폰 화면의 절반 폭(84)보다 짧다
const GIVE_UP = 8;                // 노리던 적이 이만큼 더 멀어지면 그만둔다
const SPEED = 220;
const STEER = 14;                 // 날아가는 방향을 바꾸는 빠르기(1/초)
const HOME_PULL = 5;              // 곁으로 돌아오는 빠르기(1/초)
const LOOK_GAP = 0.1;             // 적이 없을 때 다시 살피는 간격
const PUSH = 10;
const HIT_SLOW = 0.5;             // 때린 뒤 남는 빠르기의 비율. 기세가 너무 남으면 화면 밖까지 지나친다
const TOUGH_LEAD = 60;            // 단단한 적은 이만큼 더 가까운 것으로 친다
const REVISIT_TIME = 2.5;         // 때린 지 이보다 짧은 적은
const REVISIT_COST = 100;         // 이만큼 더 먼 것으로 친다. 그것뿐이면 이어서 때린다
const STILL_GAP = 1;              // 자리에 이만큼 가깝고 이보다 느리면 멈춘다
const STILL_SPEED = 6;

export class Fairy extends PetUnit {
  constructor(world) {
    super(world, 1);
    this.struckTime = world.enemyMemory(Float32Array, -REVISIT_TIME); // 적마다 요정에게 마지막으로 맞은 시각
    this.isDarting = false;       // 적에게 날아드는 중인지
  }

  join(stage) {
    super.join(stage);
    this.vx = 0;
    this.vy = 0;
    this.wait = 0;
    this.targetId = 0;            // 노리는 적의 고유 번호. 없으면 0
    this.isDarting = false;
  }

  step(dt, stage) {
    const { world } = this;
    this.begin(dt);
    this.wait -= dt;
    let target = this.targetId ? world.findById(this.targetId) : -1;
    if (target >= 0 && this._isFar(target)) target = -1;
    if (target < 0 && this.wait <= 0) {
      target = this._pick();
      if (target < 0) this.wait = LOOK_GAP;
    }
    this.targetId = target < 0 ? 0 : world.eId[target];
    this.isDarting = target >= 0;
    if (target >= 0) this._dart(target, dt);
    else this._goHome(dt, stage);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.end(dt, stage);
    if (target >= 0) this._touch(target, stage);
    if (this.isDarting) this.face(Math.atan2(this.vy, this.vx), dt);
    else this.faceAhead(dt);
  }

  _isFar(i) {
    const { world } = this;
    const reach = REACH + GIVE_UP + world.eRadius[i];
    return (world.ex[i] - world.x) ** 2 + (world.ey[i] - world.y) ** 2 > reach * reach;
  }

  /** 용사 둘레의 적 가운데 요정에게 가장 가까운 것. 방금 때린 적은 다른 적이 없을 때 고른다 */
  _pick() {
    const { world } = this;
    const count = world.collect(world.x, world.y, REACH);
    let best = -1;
    let bestCost = Infinity;
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const isRecent = world.time - this.struckTime[i] < REVISIT_TIME;
      const isTough = world.eKind[i] === STONE || isBoss(world.eKind[i]);
      const cost = Math.hypot(world.ex[i] - this.x, world.ey[i] - this.y) + (isRecent ? REVISIT_COST : 0) -
        (isTough ? TOUGH_LEAD : 0);
      if (cost >= bestCost) continue;
      bestCost = cost;
      best = i;
    }
    return best;
  }

  _steer(vx, vy, dt) {
    const k = 1 - Math.exp(-STEER * dt);
    this.vx += (vx - this.vx) * k;
    this.vy += (vy - this.vy) * k;
  }

  _dart(i, dt) {
    const { world } = this;
    const dx = world.ex[i] - this.x;
    const dy = world.ey[i] - this.y;
    const d = Math.hypot(dx, dy) || 1;
    this._steer((dx / d) * SPEED, (dy / d) * SPEED, dt);
  }

  /** 용사의 빠르기에 맞춰 곁의 자리로 간다. 용사가 달려도 뒤처지지 않는다 */
  _goHome(dt, stage) {
    const { world } = this;
    const reach = this._slotReach(stage);
    const dx = world.x + Math.cos(this.slotAngle) * reach - this.x;
    const dy = world.y + Math.sin(this.slotAngle) * reach - this.y;
    this._steer(world.vx + dx * HOME_PULL, world.vy + dy * HOME_PULL, dt);
    if (!world.vx && !world.vy && Math.hypot(dx, dy) < STILL_GAP && Math.hypot(this.vx, this.vy) < STILL_SPEED) {
      this.vx = 0;
      this.vy = 0;
    }
  }

  /** 몸이 닿았으면 때린다 */
  _touch(i, stage) {
    const { world } = this;
    const dx = world.ex[i] - this.x;
    const dy = world.ey[i] - this.y;
    const reach = BODY_RADII[stage - 1] + world.eRadius[i];
    const d = Math.hypot(dx, dy);
    if (d >= reach) return;
    world.strike(i, DAMAGES[stage - 1], d ? dx / d : 1, d ? dy / d : 0, PUSH, NO_WEAPON);
    world.emit(EVENT_PET_ACT, this.x, this.y, FAIRY);
    this.struckTime[i] = world.time;
    this.vx *= HIT_SLOW;
    this.vy *= HIT_SLOW;
    this.targetId = 0;
    this.wait = INTERVALS[stage - 1];
  }
}

export const fairy = { id: FAIRY, name: '꼬마 요정', isAttack: true, text: '적 사이를 날아다니며 하나씩 공격', Unit: Fairy };
