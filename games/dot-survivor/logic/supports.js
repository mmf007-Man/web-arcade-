/**
 * 도트 서바이벌 - 보조와 추가 카드의 이름, 레벨별 수치, 카드 문구
 */

import { HASTE, SANDS, WHET, MAGNET, POWER, HEAL, DUST } from './ids.js';
import { levelTable, percent, stepText } from './levels.js';

/* ──────────────────────────────────────────
   조절용 수치: 1~8레벨
   ────────────────────────────────────────── */
const HASTE_SPEED = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]; // 공격 속도에 더하는 비율
const SANDS_CUT = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];   // 방어 스킬의 간격에서 줄이는 비율
const WHET_POWER = [0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32]; // 모든 무기의 공격력에 더하는 비율
const MAGNET_PULL = [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.35, 1.5]; // 별 조각을 끌어당기는 거리에 더하는 비율

// 모두 최대로 키운 뒤에 나오는 카드
export const EXTRA_POWER = 0.05;
export const EXTRA_HEAL = 40;
export const EXTRA_DUST = 300;

export const SUPPORTS = [
  {
    id: HASTE,
    name: '바람의 손길',
    branch: '보조 · 공격 속도',
    levels: levelTable(HASTE_SPEED, (speed, i) => ({
      speed, text: stepText('모든 무기의 공격 속도', '+', speed, HASTE_SPEED[i - 1])
    }))
  },
  {
    id: SANDS,
    name: '시간의 모래',
    branch: '보조 · 쿨타임',
    levels: levelTable(SANDS_CUT, (cut, i) => ({ cut, before: SANDS_CUT[i - 1] })),
    /** names는 지금 가진, 쿨타임이 있는 방어의 이름 */
    describeFor: ({ cut, before }, names) => stepText(`${names.join(', ')}의 간격`, '-', cut, before)
  },
  {
    id: WHET,
    name: '날카로운 숫돌',
    branch: '보조 · 공격력',
    levels: levelTable(WHET_POWER, (power, i) => ({
      power, text: stepText('모든 무기의 공격력', '+', power, WHET_POWER[i - 1])
    }))
  },
  {
    id: MAGNET,
    name: '별 자석',
    branch: '보조 · 별 조각',
    levels: levelTable(MAGNET_PULL, (pull, i) => ({
      pull, text: stepText('별 조각을 끌어당기는 거리', '+', pull, MAGNET_PULL[i - 1])
    }))
  }
];

export const EXTRAS = [
  { id: POWER, name: '별의 힘', branch: '추가 강화', text: `모든 공격력 +${percent(EXTRA_POWER)}` },
  { id: HEAL, name: '숲의 열매', branch: '회복', text: `체력 ${EXTRA_HEAL} 회복` },
  { id: DUST, name: '별가루 주머니', branch: '별가루', text: `별가루 +${EXTRA_DUST}` }
];
