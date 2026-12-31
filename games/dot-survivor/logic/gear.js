/**
 * 도트 서바이벌 - 공격, 방어, 보조를 번호로 찾는 표
 *
 * 내용은 저마다의 파일에 있다: 공격은 logic/weapons/, 방어는 logic/defenses.js, 보조와 추가 카드는 logic/supports.js.
 * 번호는 logic/ids.js에서 정한다.
 */

import { GEAR_COUNT } from './ids.js';
import { LANES } from './levels.js';
import { WEAPONS } from './weapons/index.js';
import { DEFENSES } from './defenses.js';
import { SUPPORTS, EXTRAS } from './supports.js';

export const MAX_ATTACKS = 3;
export const MAX_DEFENSES = 3;
export const MAX_SUPPORTS = 3;

/** 번호로 찾는다. 공격의 분류는 갈래에서 만든다 */
export const GEAR = {};
WEAPONS.forEach((weapon) => { GEAR[weapon.id] = { ...weapon, branch: LANES[weapon.lane].text }; });
[...DEFENSES, ...SUPPORTS, ...EXTRAS].forEach((item) => { GEAR[item.id] = item; });

const idsOf = (list) => list.map(({ id }) => id);
export const ATTACK_IDS = idsOf(WEAPONS);
export const DEFENSE_IDS = idsOf(DEFENSES);
export const SUPPORT_IDS = idsOf(SUPPORTS);
export const EXTRA_IDS = idsOf(EXTRAS);

export const isAttack = (id) => ATTACK_IDS.includes(id);
export const isDefense = (id) => DEFENSE_IDS.includes(id);
export const isSupport = (id) => SUPPORT_IDS.includes(id);
export const hasLevels = (id) => id < GEAR_COUNT;
/** 근거리 무기인지. 무기가 아니면 거짓이다 */
export const isMelee = (id) => isAttack(id) && LANES[GEAR[id].lane].isMelee;
