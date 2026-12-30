/**
 * 도트 서바이벌 - 공격, 방어, 보조의 이름, 레벨별 수치, 카드 문구
 *
 * 무기의 크기는 판정(logic/weapons.js)과 그림(utils/sprites.js)이 모두 이 표를 쓴다.
 * 크기 표의 마지막 칸은 진화한 무기의 것이며, 진화의 짝과 수치는 logic/evolutions.js에 있다.
 * 카드 문구도 같은 상수에서 만들어, 적힌 내용과 실제 수치가 어긋나지 않게 한다.
 */

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_LEVEL = 8;
export const MAX_ATTACKS = 3;
export const MAX_DEFENSES = 2;

const DAMAGE_UP = 0.3;            // 2레벨과 6레벨: 모든 무기 공통. 1레벨 기준으로 더한다
const INTERVAL_CUT = 0.2;         // 4레벨: 도끼를 뺀 무기
const SPIN_UP = 0.25;             // 4레벨: 도끼

// 용사의 대검: 진행 방향의 부채꼴
export const SWORD_RADII = [42, 52, 70];      // 칼의 길이. 1레벨, 7레벨부터, 진화
export const SWORD_SHAPES = [                 // 부채꼴의 절반 각도와 칼 길이의 번호. 1레벨, 3레벨, 7레벨부터, 진화
  { half: 0.9, size: 0 }, { half: 1.35, size: 0 }, { half: 1.35, size: 1 }, { half: 1.6, size: 2 }
];
const SWORD_DAMAGE = 30;
const SWORD_INTERVAL = 1.2;

// 춤추는 도끼: 둘레를 도는 원
export const AXE_RADII = [8, 11, 14, 18];     // 도끼 하나의 반지름. 1레벨, 5레벨, 8레벨, 진화
const AXE_ORBITS = [32, 42, 45];              // 도는 원의 반지름. 1레벨, 5레벨, 8레벨
export const AXE_AMOUNT_MAX = 5;
const AXE_DAMAGE = 16;
const AXE_SPIN = 3.8;                         // 1초에 도는 각도
export const AXE_REHIT = 0.5;                 // 같은 적을 다시 맞히기까지

// 불꽃 지팡이: 유도 후 폭발
export const BLAST_RADII = [24, 36, 50, 60];  // 1레벨, 3레벨, 8레벨, 진화
const FIRE_DAMAGE = 16;
const FIRE_INTERVAL = 1.2;

// 바람 단검: 시작 무기
const DAGGER_DAMAGE = 16;
const DAGGER_INTERVAL = 0.34;
const DAGGER_PIERCES = [2, 4, 6];             // 하나가 맞힐 수 있는 적 수. 1레벨, 5레벨, 8레벨
export const DAGGER_PIERCE_MAX = Math.max(...DAGGER_PIERCES);

// 방어: 1~8레벨
const HEART_HP = [30, 60, 90, 120, 150, 180, 210, 240];
const ROCK_CUT = [0.1, 0.2, 0.3, 0.4, 0.5, 0.54, 0.57, 0.6];
const SHIELD_AMOUNT = [15, 22, 30, 38, 45, 51, 57, 63];
const SHIELD_INTERVAL = [12, 11, 10, 9, 8, 7.5, 7, 6.5];
// 1레벨부터 1레벨 도끼가 닿는 끝(40)을 덮고, 8레벨이면 세로 휴대폰 화면의 폭을 거의 채운다. 넓은 대신 덜 늦춘다
export const FROST_RADII = [42, 48, 54, 60, 66, 72, 78, 84];
const FROST_SLOW = [0.2, 0.23, 0.26, 0.29, 0.32, 0.35, 0.38, 0.4];

// 보조: 1~8레벨. 공격과 방어의 칸을 차지하지 않는다
const HASTE_SPEED = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]; // 공격 속도에 더하는 비율
const SANDS_CUT = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];   // 방어 스킬의 간격에서 줄이는 비율

// 모두 최대로 키운 뒤에 나오는 카드
export const EXTRA_POWER = 0.05;
export const EXTRA_HEAL = 40;

/* ──────────────────────────────────────────
   번호
   ────────────────────────────────────────── */
export const SWORD = 0;
export const AXE = 1;
export const FIRE = 2;
export const DAGGER = 3;
export const HEART = 4;
export const ROCK = 5;
export const SHIELD = 6;
export const FROST = 7;
export const HASTE = 8;
export const SANDS = 9;
export const POWER = 10;
export const HEAL = 11;

export const ATTACK_IDS = [SWORD, AXE, FIRE, DAGGER];
export const DEFENSE_IDS = [HEART, ROCK, SHIELD, FROST];
export const SUPPORT_IDS = [HASTE, SANDS];
export const EXTRA_IDS = [POWER, HEAL];
export const GEAR_COUNT = 10;     // 레벨이 있는 것의 수. 번호가 이보다 작다

const percent = (ratio) => `${Math.round(ratio * 100)}%`;
const DAMAGE_TEXT = `공격력 +${percent(DAMAGE_UP)}`;
const INTERVAL_TEXT = `공격 간격 -${percent(INTERVAL_CUT)}`;

/** 이번에 바뀌는 양과, 2레벨부터는 지금까지 합친 양 */
function stepText(label, sign, total, before = 0) {
  return `${label} ${sign}${percent(total - before)}${before ? ` (모두 ${sign}${percent(total)})` : ''}`;
}

/** 앞 레벨의 수치에 바뀌는 것만 덮어 레벨 표를 만든다. 0번 칸은 비워 레벨을 그대로 번호로 쓴다 */
function buildLevels(base, ...changes) {
  const levels = [null, base];
  changes.forEach((change) => levels.push({ ...levels[levels.length - 1], ...change }));
  return levels;
}

/** 시간의 모래를 가졌으면 줄어든 시간으로 다시 적어야 하므로 카드 화면도 쓴다 */
export function shieldText(amount, interval) {
  return `${Number(interval.toFixed(1))}초마다 피해 ${amount}을 막는 보호막`;
}

export const GEAR = [
  {
    name: '용사의 대검',
    branch: '근거리 · 진행 방향',
    levels: buildLevels(
      {
        damage: SWORD_DAMAGE, interval: SWORD_INTERVAL, shape: 0, swings: 1,
        text: '바라보는 앞쪽을 부채꼴로 크게 벰'
      },
      { damage: SWORD_DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
      { shape: 1, text: '부채꼴이 넓어짐' },
      { interval: SWORD_INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
      { swings: 2, text: '되돌려 베기로 두 번 공격' },
      { damage: SWORD_DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
      { shape: 2, text: '칼이 길어져 더 멀리 벰' },
      { swings: 3, text: '되돌려 베기로 세 번 공격' }
    )
  },
  {
    name: '춤추는 도끼',
    branch: '근거리 · 사방',
    levels: buildLevels(
      { damage: AXE_DAMAGE, spin: AXE_SPIN, amount: 1, shape: 0, orbit: AXE_ORBITS[0], text: '둘레를 빙글빙글 돌며 벰' },
      { damage: AXE_DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
      { amount: 2, text: '도끼 2개' },
      { spin: AXE_SPIN * (1 + SPIN_UP), text: `도는 속도 +${percent(SPIN_UP)}` },
      { amount: 3, shape: 1, orbit: AXE_ORBITS[1], text: '도끼 3개, 더 크게 돎' },
      { damage: AXE_DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
      { amount: 4, text: '도끼 4개' },
      { amount: AXE_AMOUNT_MAX, shape: 2, orbit: AXE_ORBITS[2], text: `도끼 ${AXE_AMOUNT_MAX}개, 도끼가 커짐` }
    )
  },
  {
    name: '불꽃 지팡이',
    branch: '원거리 · 유도',
    levels: buildLevels(
      { damage: FIRE_DAMAGE, interval: FIRE_INTERVAL, amount: 1, shape: 0, text: '불덩이가 적을 따라가 폭발' },
      { damage: FIRE_DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
      { shape: 1, text: '폭발이 커짐' },
      { interval: FIRE_INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
      { amount: 2, text: '불덩이 2개' },
      { damage: FIRE_DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
      { amount: 3, text: '불덩이 3개' },
      { shape: 2, text: '폭발이 훨씬 커짐' }
    )
  },
  {
    name: '바람 단검',
    branch: '원거리 · 비유도',
    levels: buildLevels(
      {
        damage: DAGGER_DAMAGE, interval: DAGGER_INTERVAL, amount: 1, pierce: DAGGER_PIERCES[0],
        text: '가장 가까운 적에게 곧게 던짐'
      },
      { damage: DAGGER_DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
      { amount: 2, text: '단검 2개' },
      { interval: DAGGER_INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
      { amount: 3, pierce: DAGGER_PIERCES[1], text: `단검 3개, 적 ${DAGGER_PIERCES[1]}마리까지 관통` },
      { damage: DAGGER_DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
      { amount: 4, text: '단검 4개' },
      { amount: 5, pierce: DAGGER_PIERCES[2], text: `단검 5개, 적 ${DAGGER_PIERCES[2]}마리까지 관통` }
    )
  },
  {
    name: '용의 심장',
    branch: '신체 강화',
    levels: [null, ...HEART_HP.map((hp, i) => ({
      hp, text: i ? `최대 체력 +${hp - HEART_HP[i - 1]} (모두 +${hp})` : `최대 체력 +${hp}`
    }))]
  },
  {
    name: '바위 피부',
    branch: '신체 강화',
    levels: [null, ...ROCK_CUT.map((cut) => ({ cut, text: `받는 피해 -${percent(cut)}` }))]
  },
  {
    name: '수정 보호막',
    branch: '외부 보호',
    levels: [null, ...SHIELD_AMOUNT.map((amount, i) => ({
      amount, interval: SHIELD_INTERVAL[i], text: shieldText(amount, SHIELD_INTERVAL[i])
    }))]
  },
  {
    name: '서리 결계',
    branch: '외부 보호',
    levels: [null, ...FROST_RADII.map((radius, i) => ({
      radius,
      slow: FROST_SLOW[i],
      text: i
        ? `결계가 ${percent((radius - FROST_RADII[i - 1]) / FROST_RADII[0])} 더 넓어짐, 적 속도 -${percent(FROST_SLOW[i])}`
        : `둘레 넓은 곳의 적 속도 -${percent(FROST_SLOW[i])}`
    }))]
  },
  {
    name: '바람의 손길',
    branch: '보조 · 공격 속도',
    levels: [null, ...HASTE_SPEED.map((speed, i) => ({
      speed, text: stepText('모든 무기의 공격 속도', '+', speed, HASTE_SPEED[i - 1])
    }))]
  },
  {
    name: '시간의 모래',
    branch: '보조 · 쿨타임',
    levels: [null, ...SANDS_CUT.map((cut, i) => ({
      cut, text: stepText('수정 보호막이 다시 차는 시간', '-', cut, SANDS_CUT[i - 1])
    }))]
  },
  { name: '별의 힘', branch: '추가 강화', text: `모든 공격력 +${percent(EXTRA_POWER)}` },
  { name: '숲의 열매', branch: '회복', text: `체력 ${EXTRA_HEAL} 회복` }
];

export const isAttack = (id) => ATTACK_IDS.includes(id);
export const isSupport = (id) => SUPPORT_IDS.includes(id);
