/**
 * 도트 서바이벌 - 무기와 별 조각의 층별 도트 모형 (순수 계산 전용)
 *
 * 좌표는 logic/models.js와 같다. +y가 날아가거나 뻗는 앞쪽이다.
 * 크기는 판정과 어긋나지 않도록 logic/gear.js의 값을 받아 만든다.
 */

import { C, VoxelModel } from './models.js';

const SWORD_START = 9;            // 주인공 몸통을 가리지 않게 칼자루가 시작하는 거리

/** 용사의 대검. 주인공을 가운데 두고 앞으로 뻗으며, 칼끝이 판정 반지름과 같다 */
export function buildSword(radius) {
  const m = new VoxelModel(radius, 6);
  const guard = SWORD_START + 7;
  const tip = radius - 7;         // 여기부터 뾰족해진다
  m.fill(-1, 1, SWORD_START, guard, 1, 3, (x, y) => (y % 3 === 0 ? C.gold : C.grip));
  m.fill(-1, 1, SWORD_START - 1, SWORD_START, 1, 3, C.gold);
  m.fill(-6, 6, guard, guard + 2, 1, 4, (x) => (Math.abs(x) > 4 ? C.capeTrim : C.gold));
  m.fill(-1, 1, guard, guard + 2, 5, 5, C.orb);
  m.fill(-4, 4, guard + 3, radius, 1, 4, (x, y, z) => {
    const half = y > tip ? 4 * ((radius - y) / (radius - tip)) : 4;
    const wide = Math.abs(x);
    if (wide > half) return 0;
    // 가운데가 두툼하고 날은 얇다
    if (wide >= half - 1) return z === 2 || z === 3 ? C.steelEdge : 0;
    if (z === 4) return wide < 1 ? C.steelDark : 0;
    return C.steel;
  });
  return m;
}

/**
 * 춤추는 도끼. 자루 쪽은 낮고 날 쪽은 높게 기울여, 돌 때마다 옆면과 윗면이 번갈아 드러난다.
 * 모두 반지름 안에 들어가므로 도는 자리가 판정 원과 같다.
 */
export function buildAxe(radius) {
  const slope = 0.5;
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * slope) + 5);
  const head = radius * 0.42;     // 날이 붙은 자리
  m.fill(-radius, radius, -radius, radius, 0, 3, (x, y, z) => {
    if (x * x + y * y > radius * radius) return 0;
    const wide = Math.abs(x);
    const base = Math.round((y + radius) * slope);
    let color = 0;
    if (wide <= 1 && z < 3) color = y < -radius + 3 ? C.gold : C.grip;
    // 양쪽으로 벌어지는 초승달 날
    const spread = radius * (0.24 + 0.5 * (wide / radius));
    if (wide > 1 && Math.abs(y - head) <= spread) {
      const isEdge = (wide + 1) ** 2 + y * y > radius * radius || wide >= radius * 0.82;
      if (isEdge) color = z === 1 || z === 2 ? C.steelEdge : 0;
      else color = wide < radius * 0.4 ? C.steelDark : C.steel;
    }
    if (wide <= 2 && Math.abs(y - head) <= 2) color = C.gold;
    if (color) m.set(x, y, base + z, color);
    return 0;
  });
  return m;
}

/** 바람 단검. 앞뒤 길이의 절반이 판정 반지름과 비슷하다 */
export function buildDagger(radius) {
  const m = new VoxelModel(radius + 2, 5);
  m.fill(-1, 0, -radius - 2, -2, 1, 2, C.grip);
  m.fill(-2, 2, -1, -1, 1, 2, C.gold);
  m.fill(-1, 1, 0, radius + 2, 1, 3, (x, y, z) => {
    if (y > radius && x) return 0;
    if (z === 3) return x ? 0 : C.steelEdge;
    return x ? C.wind : C.steelEdge;
  });
  return m;
}

/** 불덩이. 뒤로 꼬리가 늘어진다 */
export function buildFireball(radius) {
  const m = new VoxelModel(radius + 5, radius * 2 + 1, true);
  m.blob(0, -4, radius, radius * 0.6, 4, radius * 0.6, C.ember);
  m.blob(0, -2, radius, radius * 0.8, 4, radius * 0.8, C.flame);
  m.blob(0, 0, radius, radius, radius, radius, (x, y, z, d) => {
    if (d < 0.35 || z > radius + 1) return C.flameCore;
    return d < 0.75 ? C.flame : C.ember;
  });
  return m;
}

const STAR_SHAPES = [
  { radius: 5, body: C.starGold, tip: C.starGoldTip },
  { radius: 6, body: C.starMint, tip: C.starMintTip },
  { radius: 7, body: C.starRose, tip: C.starRoseTip }
];
export const STAR_SIZES = STAR_SHAPES.length;
const BIG_STAR_RADIUS = 13;

/** 세워 놓은 다섯 모 별이라 돌면 얇아졌다 넓어진다. thick은 가운데에서 앞뒤로 두꺼워지는 칸 수 */
function starModel(radius, thick, body, tip) {
  const half = Math.max(7, radius);
  const height = Math.max(16, radius * 2 + 2);
  const m = new VoxelModel(half, height);
  const cz = radius + 1;
  m.fill(-half, half, -thick, thick, 0, height - 1, (x, y, z) => {
    const angle = Math.atan2(x, z - cz);
    const d = Math.hypot(x, z - cz);
    // 꼭짓점 다섯 개 사이를 곧게 이은 둘레
    const step = (Math.PI * 2) / 5;
    const turn = Math.abs(angle - Math.round(angle / step) * step) / (step / 2);
    const edge = radius * (1 - turn * 0.5) + 0.3;
    if (d > edge) return 0;
    if (y && d > edge - 1.4 * Math.abs(y)) return 0;
    return d < radius * 0.35 ? tip : body;
  });
  return m;
}

/** 별 조각 */
export function buildStar(size) {
  const { radius, body, tip } = STAR_SHAPES[size];
  return starModel(radius, 1, body, tip);
}

/** 웨이브를 버티면 내려오는 큰 별 */
export function buildBigStar() {
  return starModel(BIG_STAR_RADIUS, 2, C.starGold, C.starGoldTip);
}
