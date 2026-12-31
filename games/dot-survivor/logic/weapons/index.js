/**
 * 도트 서바이벌 - 공격 목록 (순수 계산 전용)
 *
 * 무기 하나는 파일 하나다. 더하는 법
 *   1. logic/ids.js에 번호를 적는다.
 *   2. logic/weapons/에 파일을 만들어 아래 모양의 것을 내보내고, 여기 WEAPONS에 더한다.
 *   3. utils/weapons/에 같은 이름으로 그림 파일을 만들고, 그쪽 index.js의 목록에 더한다.
 *
 * {
 *   id, name,
 *   lane,        갈래(logic/levels.js의 LANE_*). 카드에 적는 분류, 근거리인지, 처음에 보여 주는 순서를 정한다
 *   levels,      1~8레벨의 수치와 카드 문구 text. 0번 칸은 비운다
 *   bossTaken,   큰 몸인 보스에게 주는 피해의 비율
 *   isLoadTest,  부하 시험에서 갖출지. 무거운 것 세 개만 켠다
 *   evolution,   진화한 이름, 짝(partner), 문구, 수치. 없으면 진화하지 않는다
 *   Unit         규칙. new Unit(world), reset(), step(dt, 수치, 공격 속도), 그리고 있으면
 *                breakShield(수치), guard(수치, nx, ny), slowOf(적의 번호)
 * }
 *
 * 규칙에서 쓰는 도구: 적을 찾는 world.collect()·findNearest()·findById(), 때리는 world.strike(),
 * 적마다 기억할 값은 world.enemyMemory(), 날아가는 것은 logic/pool.js. 터지는 효과는 EVENT_WEAPON으로 알린다.
 */

import { sword } from './sword.js';
import { axe } from './axe.js';
import { fire } from './fire.js';
import { dagger } from './dagger.js';
import { lance } from './lance.js';
import { hammer } from './hammer.js';
import { orb } from './orb.js';
import { boomerang } from './boomerang.js';
import { meteor } from './meteor.js';
import { puffball } from './puffball.js';
import { garden } from './garden.js';
import { seed } from './seed.js';

export const WEAPONS = [
  sword, axe, fire, dagger, lance, hammer, orb, boomerang, meteor, puffball, garden, seed
];

/** 가진 무기를 목록 순서대로 진행한다 */
export class Weapons {
  constructor(world) {
    this.world = world;
    this.units = new Map(WEAPONS.map(({ id, Unit }) => [id, new Unit(world)]));
    this.slowers = [...this.units.values()].filter((unit) => unit.slowOf); // 적을 느리게 하는 무기
  }

  of(id) {
    return this.units.get(id);
  }

  reset() {
    this.units.forEach((unit) => unit.reset());
  }

  step(dt) {
    const { growth, attackSpeed } = this.world;
    this.units.forEach((unit, id) => {
      const stats = growth.stats(id);
      if (stats) unit.step(dt, stats, attackSpeed);
    });
  }

  /** i번 적이 무기 때문에 느려지는 비율. 여럿이면 가장 큰 것만 듣는다 */
  slowOf(i) {
    let slow = 0;
    for (let n = 0; n < this.slowers.length; n++) slow = Math.max(slow, this.slowers[n].slowOf(i));
    return slow;
  }

  /** 수정 보호막이 깨졌다. 맞은 때에는 적의 자리가 정리되지 않았을 수 있어, 할 일은 무기 차례로 미룬다 */
  breakShield() {
    const { growth } = this.world;
    this.units.forEach((unit, id) => {
      const stats = growth.stats(id);
      if (stats && unit.breakShield) unit.breakShield(stats);
    });
  }

  /** (nx, ny) 쪽에서 부딪힌 적에게 받는 피해에 곱하는 비율. 막아 주는 무기가 없으면 1 */
  guard(nx, ny) {
    const { growth } = this.world;
    let factor = 1;
    this.units.forEach((unit, id) => {
      const stats = growth.stats(id);
      if (stats && unit.guard) factor *= unit.guard(stats, nx, ny);
    });
    return factor;
  }
}
