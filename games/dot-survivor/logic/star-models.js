/**
 * 도트 서바이벌 - 별 조각과 큰 별의 층별 도트 모형 (순수 계산 전용)
 *
 * 좌표는 logic/models.js와 같다. 무기의 모형은 utils/weapons/의 무기마다의 파일에 있다.
 */

import { C, VoxelModel } from './models.js';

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
