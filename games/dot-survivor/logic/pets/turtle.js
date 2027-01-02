/**
 * 도트 서바이벌 - 펫: 이끼 거북 (순수 계산 전용)
 *
 * 용사 둘레를 돌며 부딪힌 적을 바깥으로 밀어낸다. 다치게 하는 것은 아주 조금이다.
 * 바위 골렘은 무기에 맞을 때처럼 거의 밀리지 않고, 보스는 밀지도 다치게 하지도 않는다.
 */

import { TAU, EVENT_PET_ACT, isBoss } from '../constants.js';
import { TURTLE, NO_WEAPON } from '../ids.js';
import { PET_RADII, PetUnit } from './unit.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const DAMAGES = [3, 6, 12, 20, 30];            // 1~5단계
const PUSHES = [150, 170, 190, 220, 270]; // 밀려나는 첫 속도. 9로 나눈 만큼 밀려난다(world.js의 KNOCKBACK_DECAY)
const ORBITS = [19, 20, 21, 22, 23]; // 도는 원의 반지름
const SPIN = 4.2;                 // 1초에 도는 각도
const BUMP_GAP = 0.4;             // 같은 적을 다시 밀어내기까지
const ORBIT_GROW = 3;             // 자랐을 때 도는 원이 커지는 빠르기(1/초)

export class Turtle extends PetUnit {
  constructor(world) {
    super(world, -1);
    this.bumpTime = world.enemyMemory(Float32Array, -1); // 적마다 마지막으로 부딪힌 시각
  }

  join(stage) {
    super.join(stage);
    this.phase = this.slotAngle;
    this.orbit = ORBITS[stage - 1];
    this._place();
    this.px = this.x;
    this.py = this.y;
  }

  _place() {
    const { world } = this;
    this.x = world.x + Math.cos(this.phase) * this.orbit;
    this.y = world.y + Math.sin(this.phase) * this.orbit;
    this.angle = this.phase + TAU / 4;
  }

  step(dt, stage) {
    this.px = this.x;
    this.py = this.y;
    this.phase = (this.phase + SPIN * dt) % TAU;
    this.orbit += (ORBITS[stage - 1] - this.orbit) * (1 - Math.exp(-ORBIT_GROW * dt));
    this._place();
    this.moving = true;
    this._bump(stage);
  }

  _bump(stage) {
    const { world } = this;
    const count = world.collect(this.x, this.y, PET_RADII[stage - 1]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (isBoss(world.eKind[i]) || world.time - this.bumpTime[i] < BUMP_GAP) continue;
      this.bumpTime[i] = world.time;
      const dx = world.ex[i] - world.x;
      const dy = world.ey[i] - world.y;
      const d = Math.hypot(dx, dy) || 1;
      world.strike(i, DAMAGES[stage - 1], dx / d, dy / d, PUSHES[stage - 1], NO_WEAPON);
      world.emit(EVENT_PET_ACT, (this.x + world.ex[i]) / 2, (this.y + world.ey[i]) / 2, TURTLE);
    }
  }
}

export const turtle = { id: TURTLE, name: '이끼 거북', isAttack: false, text: '둘레를 돌며 부딪힌 적을 밀어냄', Unit: Turtle };
