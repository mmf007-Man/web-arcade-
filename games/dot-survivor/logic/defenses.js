/**
 * 도트 서바이벌 - 방어의 이름, 레벨별 수치, 카드 문구
 *
 * 체력과 피해를 다루는 규칙은 logic/defense.js, 적에게 작용하는 규칙은 logic/wards.js가 맡는다.
 * 쿨타임이 있는 것은 레벨 수치에 interval을 두고 describe()로 문구를 만든다. 시간의 모래로 줄어든 시간을 적기 위해서다.
 */

import { HEART, ROCK, SHIELD, FROST, MOON, WINGS, ICE, THORN } from './ids.js';
import { levelTable, percent } from './levels.js';

/* ──────────────────────────────────────────
   조절용 수치: 1~8레벨 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HEART_HP = [30, 60, 90, 120, 150, 180, 210, 240];
const ROCK_CUT = [0.1, 0.2, 0.3, 0.4, 0.5, 0.54, 0.57, 0.6];
const SHIELD_AMOUNT = [15, 22, 30, 38, 45, 51, 57, 63];
const SHIELD_INTERVAL = [12, 11, 10, 9, 8, 7.5, 7, 6.5];
// 1레벨부터 1레벨 도끼가 닿는 끝(40)을 덮고, 8레벨이면 세로 휴대폰 화면의 폭을 거의 채운다. 넓은 대신 덜 늦춘다
export const FROST_RADII = [42, 48, 54, 60, 66, 72, 78, 84];
const FROST_SLOW = [0.2, 0.23, 0.26, 0.29, 0.32, 0.35, 0.38, 0.4];
const MOON_HEAL = [14, 20, 26, 31, 36, 41, 46, 50];
const MOON_INTERVAL = [6.5, 6.2, 5.9, 5.7, 5.5, 5.3, 5.1, 5];
const WINGS_CHANCE = [0.22, 0.32, 0.41, 0.48, 0.53, 0.56, 0.58, 0.6];
export const ICE_RADII = [50, 56, 62, 68, 74, 80, 85, 90];
const ICE_FREEZE = [1.9, 2, 2.1, 2.2, 2.2, 2.3, 2.3, 2.4];
const ICE_INTERVAL = [6, 5.8, 5.6, 5.4, 5.2, 5.1, 4.9, 4.8];
const THORN_DAMAGE = [30, 55, 85, 120, 160, 205, 250, 300];

const BODY = '신체 강화';
const WARD = '외부 보호';

const seconds = (value) => `${Number(value.toFixed(1))}초`;

export const DEFENSES = [
  {
    id: HEART,
    name: '용의 심장',
    branch: BODY,
    levels: levelTable(HEART_HP, (hp, i) => ({
      hp, text: i ? `최대 체력 +${hp - HEART_HP[i - 1]} (모두 +${hp})` : `최대 체력 +${hp}`
    }))
  },
  {
    id: ROCK,
    name: '바위 피부',
    branch: BODY,
    levels: levelTable(ROCK_CUT, (cut) => ({ cut, text: `받는 피해 -${percent(cut)}` }))
  },
  {
    id: SHIELD,
    name: '수정 보호막',
    branch: WARD,
    levels: levelTable(SHIELD_AMOUNT, (amount, i) => ({ amount, interval: SHIELD_INTERVAL[i] })),
    describe: ({ amount }, interval) => `${seconds(interval)}마다 피해 ${amount}을 막는 보호막`
  },
  {
    id: FROST,
    name: '서리 결계',
    branch: WARD,
    levels: levelTable(FROST_RADII, (radius, i) => ({
      radius,
      slow: FROST_SLOW[i],
      text: i
        ? `결계가 ${percent((radius - FROST_RADII[i - 1]) / FROST_RADII[0])} 더 넓어짐, 적 속도 -${percent(FROST_SLOW[i])}`
        : `둘레 넓은 곳의 적 속도 -${percent(FROST_SLOW[i])}`
    }))
  },
  {
    id: MOON,
    name: '달빛 치유',
    branch: BODY,
    levels: levelTable(MOON_HEAL, (heal, i) => ({ heal, interval: MOON_INTERVAL[i] })),
    describe: ({ heal }, interval) => `${seconds(interval)}마다 체력 ${heal} 회복`
  },
  {
    id: WINGS,
    name: '요정의 날개',
    branch: BODY,
    levels: levelTable(WINGS_CHANCE, (chance) => ({ chance, text: `${percent(chance)}의 확률로 피해를 완전히 피함` }))
  },
  {
    id: ICE,
    name: '얼음 꽃',
    branch: WARD,
    levels: levelTable(ICE_RADII, (radius, i) => ({
      radius,
      freeze: ICE_FREEZE[i],
      interval: ICE_INTERVAL[i],
      grown: i ? percent((radius - ICE_RADII[i - 1]) / ICE_RADII[0]) : ''
    })),
    describe: ({ freeze, grown }, interval) => (
      `${seconds(interval)}마다 둘레의 적을 ${seconds(freeze)} 동안 얼림${grown && `, 범위 +${grown}`}`
    )
  },
  {
    id: THORN,
    name: '가시 덤불',
    branch: WARD,
    levels: levelTable(THORN_DAMAGE, (damage) => ({ damage, text: `몸에 닿은 적을 밀어내고 피해 ${damage}` }))
  }
];

/** 쿨타임이 있어 시간의 모래가 듣는 방어 */
export const COOLDOWN_IDS = DEFENSES.filter(({ describe }) => describe).map(({ id }) => id);
