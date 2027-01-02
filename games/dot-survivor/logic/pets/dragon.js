/**
 * 도트 서바이벌 - 펫: 아기 용 (순수 계산 전용)
 *
 * 용사 곁을 따라오다가, 가까이에 적이 오면 가장 많이 몰린 쪽으로 부채꼴 불을 뿜는다.
 * 뿜는 동안에는 방향을 바꾸지 않고, 안에 머무는 적은 여러 번 덴다.
 */

import { TAU, EVENT_PET_ACT, angleGap, isBoss } from '../constants.js';
import { DRAGON, NO_WEAPON } from '../ids.js';
import { BODY_RADII, PetUnit } from './unit.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const BREATH_TIME = 0.8;   // 불 한 번을 뿜는 시간
const DAMAGES = [15, 20, 29, 54, 170];         // 1~5단계. 한 번 델 때마다
const INTERVALS = [2.2, 2.05, 1.9, 1.75, 1.6]; // 다 뿜은 뒤 다시 뿜을 때까지
const RANGES = [40, 44, 48, 52, 56]; // 용의 자리(용사에서 최대 20)를 더해도 휴대폰 화면의 절반 폭(84) 안이다
const SPREAD = 0.5;               // 가운데에서 한쪽까지의 각도(라디안)
const REBURN = 0.3;               // 같은 적이 다시 데기까지. 한 번 뿜는 동안 세 번까지 덴다
const FIRST_WAIT = 0.5;
const PUSH = 10;
const AIMS = 24;                  // 뿜을 방향을 이만큼 나누어 견준다
const CENTER_SHARE = 0.3;         // 불의 가장자리에 걸친 적은 이만큼 덜 친다
const BOSS_WEIGHT = 4;            // 보스 하나는 무리 넷만큼 노린다
const FACE_FIRE = 3;              // 불을 뿜는 쪽으로는 더 빨리 돌아본다

export class Dragon extends PetUnit {
  constructor(world) {
    super(world, 1);
    this.burnTime = world.enemyMemory(Float32Array, -1); // 적마다 마지막으로 덴 시각
    this.crowds = new Float32Array(AIMS); // 방향마다 몰린 정도
    this.breathLeft = 0;          // 불을 뿜는 동안 남은 시간
    this.breathAngle = 0;
    this.breathRange = RANGES[0];
    this.breathSpread = SPREAD;
  }

  join(stage) {
    super.join(stage);
    this.wait = FIRST_WAIT;
    this.breathLeft = 0;
    this.breathAngle = this.angle;
    this.breathRange = RANGES[stage - 1];
  }

  step(dt, stage) {
    this.begin(dt);
    this.follow(dt, stage);
    this.end(dt, stage);
    if (this.breathLeft > 0) {
      this.breathLeft = Math.max(0, this.breathLeft - dt);
      if (!this.breathLeft) this.wait = INTERVALS[stage - 1];
    } else {
      this.wait -= dt;
      this.breathRange = RANGES[stage - 1]; // 뿜는 도중에 자라도 그 불의 크기는 그대로다
      if (this.wait <= 0 && this._aim()) this._start();
    }
    if (this.breathLeft > 0) {
      this._burn(stage);
      this.face(this.breathAngle, dt * FACE_FIRE);
    } else {
      this.faceAhead(dt);
    }
  }

  /** 가장 많이 몰린 방향을 고른다. 닿는 적이 없으면 false */
  _aim() {
    const { world, crowds } = this;
    const count = world.collect(this.x, this.y, this.breathRange);
    if (!count) return false;
    crowds.fill(0);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const dx = world.ex[i] - this.x;
      const dy = world.ey[i] - this.y;
      const at = Math.atan2(dy, dx);
      const half = this._halfOf(i, Math.hypot(dx, dy));
      const weight = isBoss(world.eKind[i]) ? BOSS_WEIGHT : 1;
      for (let a = 0; a < AIMS; a++) {
        const gap = Math.abs(angleGap((a / AIMS) * TAU, at));
        // 가운데에 가까울수록 조금 더 쳐서, 하나뿐이면 똑바로 겨눈다
        if (gap < half) crowds[a] += weight * (1 - (gap / half) * CENTER_SHARE);
      }
    }
    let best = 0;
    for (let a = 1; a < AIMS; a++) if (crowds[a] > crowds[best]) best = a;
    this.breathAngle = (best / AIMS) * TAU;
    return true;
  }

  /** 거리 d에 있는 i번 적의 몸이 불에 걸치는, 가운데에서 한쪽까지의 각도 */
  _halfOf(i, d) {
    return SPREAD + Math.asin(Math.min(1, this.world.eRadius[i] / (d || 1)));
  }

  _start() {
    this.breathLeft = BREATH_TIME;
    this.world.emit(EVENT_PET_ACT, this.x, this.y, DRAGON);
  }

  /** 불에 몸이 걸친 적을 태운다 */
  _burn(stage) {
    const { world } = this;
    const count = world.collect(this.x, this.y, this.breathRange);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (world.time - this.burnTime[i] < REBURN) continue;
      const dx = world.ex[i] - this.x;
      const dy = world.ey[i] - this.y;
      const d = Math.hypot(dx, dy) || 1;
      const isTouching = d < world.eRadius[i] + BODY_RADII[stage - 1]; // 몸에 닿아 있으면 어느 쪽이든 덴다
      const gap = Math.abs(angleGap(this.breathAngle, Math.atan2(dy, dx)));
      if (!isTouching && gap >= this._halfOf(i, d)) continue;
      this.burnTime[i] = world.time;
      world.strike(i, DAMAGES[stage - 1], dx / d, dy / d, PUSH, NO_WEAPON);
    }
  }
}

export const dragon = { id: DRAGON, name: '아기 용', isAttack: true, text: '곁을 따라오며 적이 몰린 쪽으로 불을 뿜음', Unit: Dragon };
