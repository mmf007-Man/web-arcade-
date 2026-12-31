/**
 * 도트 서바이벌 - 레벨 표와 카드 문구를 만드는 도구
 *
 * 무기(logic/weapons/), 방어(logic/defenses.js), 보조(logic/supports.js)가 함께 쓴다.
 * 카드 문구도 수치와 같은 상수에서 만들어, 적힌 내용과 실제 수치가 어긋나지 않게 한다.
 */

export const MAX_LEVEL = 8;
export const DAMAGE_UP = 0.3;            // 2레벨과 6레벨: 모든 무기 공통. 1레벨 기준으로 더한다
export const INTERVAL_CUT = 0.2;         // 4레벨: 도끼를 뺀 무기

// 공격의 갈래. isMelee는 근거리인지
export const LANE_FRONT = 0;
export const LANE_AROUND = 1;
export const LANE_HOMING = 2;
export const LANE_STRAIGHT = 3;
export const LANES = [
  { text: '근거리 · 진행 방향', isMelee: true },
  { text: '근거리 · 사방', isMelee: true },
  { text: '원거리 · 유도', isMelee: false },
  { text: '원거리 · 비유도', isMelee: false }
];

export const percent = (ratio) => `${Math.round(ratio * 100)}%`;
export const DAMAGE_TEXT = `공격력 +${percent(DAMAGE_UP)}`;
export const INTERVAL_TEXT = `공격 간격 -${percent(INTERVAL_CUT)}`;

/** 이번에 바뀌는 양과, 2레벨부터는 지금까지 합친 양 */
export function stepText(label, sign, total, before = 0) {
  return `${label} ${sign}${percent(total - before)}${before ? ` (모두 ${sign}${percent(total)})` : ''}`;
}

/** 앞 레벨의 수치에 바뀌는 것만 덮어 레벨 표를 만든다. 0번 칸은 비워 레벨을 그대로 번호로 쓴다 */
export function buildLevels(base, ...changes) {
  const levels = [null, base];
  changes.forEach((change) => levels.push({ ...levels[levels.length - 1], ...change }));
  return levels;
}

/** 레벨마다의 값에서 표를 만든다. values는 1레벨부터이고, make는 (값, 순서)로 그 레벨의 수치와 text를 만든다 */
export function levelTable(values, make) {
  return [null, ...values.map(make)];
}
