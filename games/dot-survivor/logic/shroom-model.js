/**
 * 도트 서바이벌 - 심술 버섯의 층별 도트 모형 (순수 계산 전용)
 *
 * 끝이 휜 고깔 갓을 눌러쓴 버섯. 갓의 바깥 끝이 판정과 같은 SHROOM_RADIUS다.
 * 무기인 통통 버섯공은 점박이 둥근 갓이고, 이쪽은 뾰족한 갓에 띠를 둘러 멀리서도 다르게 보인다.
 */

import { VoxelModel, C } from './models.js';
import { SHROOM_RADIUS } from './constants.js';

// 장면: 보통, 눌림, 늘어남
export const SHROOM_NORMAL = 0;
export const SHROOM_FLAT = 1;
export const SHROOM_TALL = 2;
export const SHROOM_FRAMES = 3;
// 장면마다의 자루 높이, 갓 높이
const SHAPES = [{ stem: 8, cap: 8 }, { stem: 7, cap: 6 }, { stem: 9, cap: 9 }];

// 부푸는 장면. 갈수록 둥글게 커진다. 더는 부딪히지 않으므로 판정보다 커도 된다
const SWELL_RADII = [8, 10, 12];
export const SWELL_FRAMES = SWELL_RADII.length;
const SWELL_STEM = 8;

/** 화난 눈썹과 치뜬 눈. 눈썹은 가운데로 갈수록 내려온다 */
function addFace(m, z) {
  [-1, 1].forEach((side) => {
    for (let x = 2; x <= 4; x++) {
      for (let k = 0; k <= x - 1; k++) m.paintFront(side * x, z + k, C.shroomEye);
    }
    m.paintFront(side * 2, z, C.shroomBrow);
    m.paintFront(side * 2, z + 1, C.shroomBrow);
    m.paintFront(side * 3, z, C.shroomBrow);
    for (let x = 1; x <= 4; x++) {
      m.paintFront(side * x, z + x, C.shroomBrow);
      m.paintFront(side * x, z + x + 1, C.shroomBrow);
    }
  });
  [-1, 0, 1].forEach((x) => m.paintFront(x, z - 2, C.shroomBrow));
}

export function buildShroom(frame) {
  const { stem, cap } = SHAPES[frame];
  const r = SHROOM_RADIUS;
  const m = new VoxelModel(r + 1, 25);

  // 통통한 자루
  m.fill(-r, r, -r, r, 0, stem, (x, y, z) => {
    const wide = z === 0 ? 4.6 : 5.3;
    return x * x + y * y <= wide * wide ? C.shroomStem : 0;
  });

  // 고깔 갓. 위로 갈수록 좁아지며 뒤로 휜다
  for (let z = 0; z <= cap; z++) {
    const t = z / cap;
    const edge = r * (1 - t) ** 0.62 + 1.3 * t + 0.3;
    const lean = Math.round(t * t * 5);
    m.fill(-r - 1, r + 1, -r - 1, r + 1, stem + z, stem + z, (x, y) => {
      if (x * x + (y + lean) ** 2 > edge * edge) return 0;
      if (z === 0) return C.shroomCapDark;
      return z === 3 || z === 4 ? C.shroomBand : C.shroomCap;
    });
  }
  addFace(m, stem - 5);
  return m;
}

/** 터지기 전에 부푸는 버섯. 갓이 공처럼 부풀고 속이 달아올라 비친다 */
export function buildSwell(frame) {
  const r = SWELL_RADII[frame];
  // 장면마다 그림 크기가 같도록 가장 큰 것에 맞춘 상자를 쓴다
  const most = SWELL_RADII[SWELL_FRAMES - 1];
  const m = new VoxelModel(most + 1, SWELL_STEM + Math.ceil(most * 1.6) + 2);
  const stem = SWELL_STEM;
  m.fill(-r, r, -r, r, 0, stem, (x, y) => (x * x + y * y <= (r * 0.74) ** 2 ? C.shroomStem : 0));
  m.blob(0, 0, stem + r * 0.75, r + 0.3, r + 0.3, r * 0.85, (x, y, z) => {
    if (z < stem) return 0;
    const angle = Math.atan2(y, x);
    const isCrack = Math.abs(Math.sin(angle * 3 + z * 0.35)) < 0.16 + frame * 0.07;
    if (isCrack) return C.shroomHot;
    return z < stem + 2 ? C.shroomCapDark : C.shroomCap;
  });
  // 꼭 감고 버티는 눈과 달아오른 볼
  [-1, 1].forEach((side) => {
    for (let k = -2; k <= 2; k++) {
      m.paintFront(side * (2 + Math.abs(k)), 4 + k, C.shroomBrow);
      m.paintFront(side * (3 + Math.abs(k)), 4 + k, C.shroomBrow);
    }
    m.paintFront(side * 6, 2, C.shroomHot);
    m.paintFront(side * 7, 2, C.shroomHot);
  });
  m.paintFront(0, 1, C.shroomBrow);
  return m;
}
