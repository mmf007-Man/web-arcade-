/**
 * 도트 서바이벌 - 무기 진화의 짝 (순수 계산 전용)
 *
 * 8레벨 공격과 짝이 되는 방어를 함께 가지고, 두 번째 밤의 보스가 나온 뒤에 보물 상자를 주우면 진화한다.
 * 방어의 레벨은 따지지 않는다. 진화한 무기는 8레벨로 치고, 수치는 8레벨 대신 무기 파일의 evolution에 있는 것을 쓴다.
 * 공격 속도 카드는 진화한 무기에도 그대로 적용된다.
 * 넓게 치는 쪽으로 강해지면 큰 몸 하나인 보스에게는 그만큼 세지지 않으므로, 보스에게 주는 피해는 bossFactor로 따로 맞춘다.
 */

import { WEAPONS } from './weapons/index.js';

export const EVOLVE_WAVE = 10;    // 이 웨이브부터 주운 상자에서 진화한다

/** 공격의 번호로 찾는다. 진화가 없는 공격은 들어 있지 않다 */
export const EVOLUTIONS = {};
WEAPONS.forEach(({ id, evolution }) => {
  if (evolution) EVOLUTIONS[id] = evolution;
});

/** 진화의 짝이 되는 것의 번호. 공격이면 방어를, 방어면 공격을 돌려준다. 방어 하나가 공격 여럿의 짝일 수 있다 */
export function partnersOf(id) {
  if (EVOLUTIONS[id]) return [EVOLUTIONS[id].partner];
  return WEAPONS.filter(({ evolution }) => evolution?.partner === id).map((weapon) => weapon.id);
}
