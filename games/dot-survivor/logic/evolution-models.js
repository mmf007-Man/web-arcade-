/**
 * 도트 서바이벌 - 진화한 무기의 층별 도트 모형 (순수 계산 전용)
 *
 * 좌표는 logic/models.js와 같다. +y가 날아가거나 뻗는 앞쪽이다. 끝에서 끝까지가 판정 크기와 같다.
 */

import { C, VoxelModel } from './models.js';

const TAU = Math.PI * 2;

/** 거인의 대검. 폭이 넓은 바위빛 칼날 한가운데에 룬이 빛난다. 칼끝이 판정 반지름과 같다 */
export function buildGiantSword(radius) {
  const m = new VoxelModel(radius, 8);
  const guard = 18;
  const tip = radius - 13;        // 여기부터 뾰족해진다
  m.fill(-1, 1, 9, guard, 2, 4, (x, y) => (y % 3 === 0 ? C.gold : C.grip));
  m.fill(-2, 2, 7, 9, 1, 5, C.gold);
  m.fill(-11, 11, guard, guard + 3, 1, 5, (x, y) => {
    // 양 끝이 앞으로 휜 날밑
    if (Math.abs(x) > 7 && y === guard) return 0;
    return Math.abs(x) > 8 ? C.capeTrim : C.gold;
  });
  m.fill(-2, 2, guard, guard + 3, 6, 6, C.titanRune);
  m.fill(-9, 9, guard + 4, radius, 1, 6, (x, y, z) => {
    const half = y > tip ? 9 * ((radius - y) / (radius - tip)) : 9 - ((y - guard) % 12 === 0 ? 1 : 0);
    const wide = Math.abs(x);
    if (wide > half) return 0;
    if (wide >= half - 1) return z === 3 || z === 4 ? C.steelEdge : 0;
    if (wide >= half - 3) return z >= 2 && z <= 5 ? C.titanSteel : 0;
    if (z < 6) return C.titanSteel;
    // 윗면 한가운데의 홈에 룬이 새겨져 있다
    if (wide <= 1) return (y - guard) % 9 < 6 ? C.titanRune : C.titanDark;
    return wide <= 3 ? C.titanDark : 0;
  });
  return m;
}

export const SAW_SLOPE = 0.3;     // 톱날을 기울이는 정도. 돌 때 옆면이 드러난다

/** 서리 톱날. 얼음 이빨이 둘린 둥근 톱. 이빨 끝이 판정 반지름과 같다 */
export function buildSaw(radius) {
  const teeth = 9;
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * SAW_SLOPE) + 5);
  m.fill(-radius, radius, -radius, radius, 0, 3, (x, y, z) => {
    const d = Math.hypot(x, y);
    const turn = (((Math.atan2(y, x) / TAU) * teeth) % 1 + 1) % 1;
    // 이빨은 한쪽으로 누워 있다
    const edge = radius * (0.72 + 0.28 * turn) + 0.3;
    if (d > edge) return 0;
    const base = Math.round((y + radius) * SAW_SLOPE);
    let color = C.ice;
    if (d > radius * 0.74 || d > edge - 1.6) color = z === 1 || z === 2 ? C.iceEdge : 0;
    else if (d > radius * 0.6) color = C.iceDark;
    else if (d < radius * 0.2) color = C.iceCore;
    else if (d < radius * 0.32) color = C.iceEdge;
    else if (Math.abs(((turn * 3) % 1) - 0.5) < 0.16) color = C.iceEdge;
    if (color) m.set(x, y, base + z, color);
    return 0;
  });
  return m;
}

// 날갯짓 장면마다 날개 끝이 오르내리는 층 수
const PHOENIX_LIFTS = [5, 1, -3];
export const PHOENIX_FRAMES = PHOENIX_LIFTS.length;

/** 불사조. 펼친 날개 끝에서 끝까지가 판정 원의 지름과 같다 */
export function buildPhoenix(radius, frame) {
  const m = new VoxelModel(radius + 2, 16);
  const mid = 6;
  const lift = PHOENIX_LIFTS[frame];
  for (let d = 1; d <= radius; d++) {
    const t = d / radius;
    const z = Math.round(mid + lift * t);
    const front = Math.round(3 - t * 2);
    const back = Math.round(-2 - t * 4 + (d % 3 === 0 ? 2 : 0)); // 깃털 끝이 갈라진다
    for (let y = back; y <= front; y++) {
      let color = C.phoenixWing;
      if (y >= front - 1) color = C.phoenixRed;
      else if (y <= back + 1) color = C.flame;
      [-d, d].forEach((x) => m.fill(x, x, y, y, z, z + 1, color));
    }
  }
  // 세 갈래 꼬리, 몸통, 머리와 볏
  [-2, 0, 2].forEach((x) => {
    m.fill(x, x, -radius, -3, mid - 1, mid, (tx, y) => (y < -radius + 3 ? C.flameCore : C.phoenixRed));
  });
  m.blob(0, 0, mid, 2.6, 4.4, 2.8, (x, y, z) => (z > mid ? C.phoenixRed : C.flame));
  m.blob(0, 5, mid + 2, 2.2, 2.2, 2.2, C.phoenixRed);
  m.fill(0, 0, 7, radius, mid + 1, mid + 2, C.flameCore);
  m.fill(0, 0, 3, 5, mid + 5, mid + 6, C.flame);
  [-1, 1].forEach((x) => m.paint(x * 2, 6, mid + 2, C.eye));
  return m;
}

/** 수정 폭풍의 수정. 여섯 모로 깎인 길쭉한 조각이며 앞뒤 끝이 판정 반지름과 같다 */
export function buildCrystal(radius) {
  const m = new VoxelModel(radius + 1, 7);
  m.fill(-3, 3, -radius, radius, 0, 6, (x, y, z) => {
    const t = Math.abs(y) / radius;
    const half = t < 0.45 ? 3 : 3 * ((1 - t) / 0.55);
    const high = Math.abs(z - 3);
    if (Math.abs(x) + high * 0.7 > half + 0.4) return 0;
    if (z > 3 && Math.abs(x) <= 1) return C.crystalLight;
    return x < 0 ? C.crystal : C.crystalPink;
  });
  return m;
}
