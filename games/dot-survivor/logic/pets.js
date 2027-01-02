/**
 * 도트 서바이벌 - 펫: 숲의 친구들 (순수 계산 전용)
 *
 * 공격용 하나와 방어용 하나까지 함께 다닌다. 다치지 않고, 적이 노리지도 않으며, 무엇에도 막히지 않는다.
 *   - 첫 친구는 용사가 5레벨이 되면 네 마리 가운데 고른다.
 *   - 둘째 친구는 첫 친구와 함께 보물 상자를 처음 열 때 나온 알에서, 아직 없는 갈래의 둘 가운데 고른다.
 *   - 알은 고를 때까지 그대로 남아, 진화나 카드와 겹쳐도 차례를 기다린다. (차례는 world.js의 isPetReady)
 *   - 카드로 키우지 않고, 용사의 레벨에 따라 저절로 자란다. 늦게 만난 친구도 그때의 단계로 온다.
 * 펫의 피해는 무기가 아닌 것(NO_WEAPON)으로 친다. 바람 칼날과 가시처럼 별의 힘 카드, 시련, 용기의 나무의 공격력은
 * 받고, '모든 무기'라고 적힌 숫돌과 공격 속도는 받지 않는다. 카드에 적힌 말과 같게 하고, 무기가 중심이 되게 한다.
 * 저마다 하는 일과 수치는 logic/pets/에 있다.
 */

import { EVENT_PET, EVENT_PET_GROW } from './constants.js';
import { DRAGON, TURTLE } from './ids.js';
import { PET_STAGES } from './pets/unit.js';
import { fairy } from './pets/fairy.js';
import { dragon } from './pets/dragon.js';
import { turtle } from './pets/turtle.js';
import { rabbit } from './pets/rabbit.js';

export { PET_STAGES, BODY_RADII, PET_RADII } from './pets/unit.js';
export { BREATH_TIME } from './pets/dragon.js';
export { HOP_AIR } from './pets/rabbit.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
export const EGG_LEVEL = 5;       // 첫 친구를 만나는 용사의 레벨
export const GROW_LEVELS = [1, 8, 16, 24, 32]; // 1~5단계가 되는 용사의 레벨

/** 고르는 화면이 보여 주는 차례 */
export const PETS = [fairy, dragon, turtle, rabbit];
export const PET_OF = Object.fromEntries(PETS.map((pet) => [pet.id, pet]));

const idsOf = (list) => list.map(({ id }) => id);
const NOTHING = [];
const ALL = idsOf(PETS);
const ATTACKERS = idsOf(PETS.filter(({ isAttack }) => isAttack));
const GUARDS = idsOf(PETS.filter(({ isAttack }) => !isAttack));

export class Pets {
  constructor(world) {
    this.world = world;
    this.units = Object.fromEntries(PETS.map(({ id, Unit }) => [id, new Unit(world)]));
    this.reset();
  }

  /** growth를 먼저 초기화한 뒤에 부른다. 부하 시험에서는 다 자란 아기 용과 이끼 거북을 갖춘다 */
  reset() {
    this.attackId = -1;           // 함께 다니는 펫의 번호. 없으면 -1
    this.guardId = -1;
    this.stage = 1;               // 두 마리가 함께 자란다
    this.hasEgg = false;          // 보물 상자에서 나온 알이 고르기를 기다리는지
    if (!this.world.loadTarget) return;
    this.stage = PET_STAGES;
    this._join(DRAGON);
    this._join(TURTLE);
  }

  unitOf(id) {
    return this.units[id];
  }

  /** 지금 고를 번호. 고를 것이 없으면 비어 있다 */
  get choices() {
    if (this.attackId < 0 && this.guardId < 0) return this.world.growth.level >= EGG_LEVEL ? ALL : NOTHING;
    if (!this.hasEgg) return NOTHING;
    return this.attackId < 0 ? ATTACKERS : GUARDS;
  }

  /** 보물 상자를 열었다. 첫 친구만 있을 때 알이 하나 나온다 */
  layEgg() {
    if ((this.attackId < 0) !== (this.guardId < 0)) this.hasEgg = true;
  }

  /** choices의 index번과 친구가 된다. 고를 수 없으면 false */
  take(index) {
    const id = this.choices[index];
    if (id === undefined) return false;
    this._grow();                 // 방금 오른 레벨까지 셈하여, 새 친구가 오자마자 자라지 않게 한다
    this._join(id);
    this.hasEgg = false;
    const { x, y } = this.units[id];
    this.world.emit(EVENT_PET, x, y, id);
    return true;
  }

  _join(id) {
    if (PET_OF[id].isAttack) this.attackId = id;
    else this.guardId = id;
    this.units[id].join(this.stage);
  }

  /** 적이 움직이고 공간 격자를 만든 뒤, 쓰러진 적을 치우기 전에 부른다 */
  step(dt) {
    this._grow();
    if (this.attackId >= 0) this.units[this.attackId].step(dt, this.stage);
    if (this.guardId >= 0) this.units[this.guardId].step(dt, this.stage);
  }

  _grow() {
    while (this.stage < PET_STAGES && this.world.growth.level >= GROW_LEVELS[this.stage]) {
      this.stage++;
      this._tellGrowth(this.attackId);
      this._tellGrowth(this.guardId);
    }
  }

  _tellGrowth(id) {
    if (id >= 0) this.world.emit(EVENT_PET_GROW, this.units[id].x, this.units[id].y, id);
  }
}
