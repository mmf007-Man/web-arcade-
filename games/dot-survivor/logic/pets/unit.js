/**
 * 도트 서바이벌 - 펫 네 마리가 함께 쓰는 크기와 움직임 (순수 계산 전용)
 *
 * 곁을 따라다니는 펫은 용사의 뒤쪽 옆에 정해진 자리를 가진다. 공격용은 왼쪽 뒤, 방어용은 오른쪽 뒤다.
 * 용사가 급히 돌아서면 자리는 용사를 가로지르지 않고 둘레를 돌아 옮겨진다. 나무와 바위는 넘어 다닌다.
 */

import { HERO_RADIUS, angleGap } from '../constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const PET_STAGES = 5;
// 1~5단계의 몸통 반지름. 판정이자 그림의 크기다
export const BODY_RADII = [4, 4.4, 4.8, 5.2, 5.6]; // 요정, 용, 토끼. 다 자라도 용사(5)를 가리지 않을 만큼만 크다
export const PET_RADII = [4, 5, 6, 7, 8]; // 이끼 거북만 쓴다. 클수록 많이 막으므로 더 크게 자란다
const SLOT_SIDE = 1;              // 등 바로 뒤에서 옆으로 비껴 선 각도. 위로 걸을 때 앞을 가리지 않는다
const SLOT_GAP = 9;               // 용사의 몸과 펫의 몸 사이
const SLOT_TURN = 6;              // 용사가 돌아설 때 자리가 둘레를 따라 옮겨지는 빠르기(1/초)
const FOLLOW = 8;                 // 자리로 다가가는 빠르기(1/초)
const KEEP_GAP = 1;               // 어떤 때에도 용사와 이만큼은 떨어진다
const SETTLE = 0.4;               // 자리에 이만큼 가까워지면 멈추고
const UNSETTLE = 2;               // 이보다 멀어져야 다시 움직인다. 두 값이 달라 제자리에서 떨지 않는다
const FACE_TURN = 10;             // 몸을 돌리는 빠르기(1/초)
const MOVING_SPEED = 6;           // 이보다 빨리 나아가야 움직이는 것이다

export class PetUnit {
  /** side는 용사의 뒤에서 설 자리. 1이면 왼쪽, -1이면 오른쪽 */
  constructor(world, side) {
    this.world = world;
    this.side = side;
    this.x = 0;
    this.y = 0;
    this.px = 0;                  // 직전 위치
    this.py = 0;
    this.angle = 0;               // 바라보는 방향
    this.moving = false;          // 이번 틱에 움직였는지
    this.slotAngle = 0;           // 용사에서 자리로 향하는 방향
    this.isSettled = false;
  }

  /** 함께 다니기 시작한다. 바로 제자리에 선다 */
  join(stage) {
    const { world } = this;
    const reach = this._slotReach(stage);
    this.slotAngle = this._slotWant();
    this.x = world.x + Math.cos(this.slotAngle) * reach;
    this.y = world.y + Math.sin(this.slotAngle) * reach;
    this.px = this.x;
    this.py = this.y;
    this.angle = world.angle;
    this.moving = false;
    this.isSettled = true;
  }

  _slotWant() {
    return this.world.angle + Math.PI + this.side * SLOT_SIDE;
  }

  _slotReach(stage) {
    return HERO_RADIUS + BODY_RADII[stage - 1] + SLOT_GAP;
  }

  /** 틱을 시작한다. 직전 위치를 적고, 자리를 용사의 방향에 맞춰 돌린다 */
  begin(dt) {
    this.px = this.x;
    this.py = this.y;
    this.slotAngle += angleGap(this.slotAngle, this._slotWant()) * (1 - Math.exp(-SLOT_TURN * dt));
  }

  /** 틱을 마친다. 용사와 겹쳤으면 비키고, 움직였는지 적는다 */
  end(dt, stage) {
    const { world } = this;
    const keep = HERO_RADIUS + BODY_RADII[stage - 1] + KEEP_GAP;
    const dx = this.x - world.x;
    const dy = this.y - world.y;
    const d = Math.hypot(dx, dy);
    if (d < keep) {
      this.x = world.x + (d ? dx / d : 1) * keep;
      this.y = world.y + (d ? dy / d : 0) * keep;
    }
    this.moving = Math.hypot(this.x - this.px, this.y - this.py) > MOVING_SPEED * dt;
  }

  /** 자리로 다가간다. pace는 이번 틱의 빠르기에 곱하는 값 */
  follow(dt, stage, pace = 1) {
    const { world } = this;
    const reach = this._slotReach(stage);
    const dx = world.x + Math.cos(this.slotAngle) * reach - this.x;
    const dy = world.y + Math.sin(this.slotAngle) * reach - this.y;
    const d = Math.hypot(dx, dy);
    this.isSettled = d < (this.isSettled ? UNSETTLE : SETTLE);
    if (this.isSettled) return;
    const k = 1 - Math.exp(-FOLLOW * pace * dt);
    this.x += dx * k;
    this.y += dy * k;
  }

  /** want 쪽으로 몸을 돌린다 */
  face(want, dt) {
    this.angle += angleGap(this.angle, want) * (1 - Math.exp(-FACE_TURN * dt));
  }

  /** 움직이면 나아가는 쪽을, 멈췄으면 용사가 보는 쪽을 본다 */
  faceAhead(dt) {
    this.face(this.moving ? Math.atan2(this.y - this.py, this.x - this.px) : this.world.angle, dt);
  }
}
