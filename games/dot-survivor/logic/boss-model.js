/**
 * 도트 서바이벌 - 슬라임 대왕과 보물 상자의 층별 도트 모형 (순수 계산 전용)
 *
 * 보통 장면의 몸통 반지름이 판정과 같은 BOSS_RADIUS다. 장면마다 눌리고 늘어나 무게감을 준다.
 */

import { VoxelModel, C } from './models.js';
import { BOSS_RADIUS } from './constants.js';
import { CHEST_RADIUS } from './chests.js';

// 장면: 보통, 살짝 눌림, 납작, 늘어남
export const KING_NORMAL = 0;
export const KING_SOFT = 1;
export const KING_FLAT = 2;
export const KING_TALL = 3;
const KING_SHAPES = [
  { r: BOSS_RADIUS, h: 24 },
  { r: BOSS_RADIUS + 1, h: 20 },
  { r: BOSS_RADIUS + 3, h: 15 },
  { r: BOSS_RADIUS - 2, h: 29 }
];
export const KING_FRAMES = KING_SHAPES.length;

const CROWN_RADIUS = 9;
const CROWN_SINK = 4;             // 왕관이 머리에 묻히는 깊이
const CROWN_BAND = 3;             // 띠의 높이
const CROWN_TIP = 5;              // 띠 위로 솟은 뾰족한 끝의 높이
const CROWN_POINTS = 6;

function addCrown(m, base) {
  for (let y = -CROWN_RADIUS; y <= CROWN_RADIUS; y++) {
    for (let x = -CROWN_RADIUS; x <= CROWN_RADIUS; x++) {
      const d = Math.hypot(x, y);
      if (d > CROWN_RADIUS + 0.4 || d < CROWN_RADIUS - 2) continue;
      // 뾰족한 끝 하나가 앞(+y)을 향하게 둔다
      const step = (Math.PI * 2) / CROWN_POINTS;
      const angle = Math.atan2(x, y);
      const off = Math.abs(angle - Math.round(angle / step) * step) / (step / 2);
      const top = base + CROWN_BAND + Math.round(CROWN_TIP * (1 - off));
      for (let z = base; z <= top; z++) {
        const isGem = off < 0.28 && z > base && z <= base + 2;
        const isTip = off < 0.3 && z === top;
        let color = z === base ? C.crownDark : C.gold;
        if (isGem) color = C.crownGem;
        else if (isTip) color = C.starGoldTip;
        m.set(x, y, z, color);
      }
    }
  }
}

export function buildKing(frame) {
  const m = new VoxelModel(BOSS_RADIUS + 4, 42);
  const { r, h } = KING_SHAPES[frame];
  for (let z = 0; z <= h; z++) {
    const t = z / h;
    // 바닥은 살짝 오므리고 위는 둥글게
    const edge = r * Math.sqrt(Math.max(0, 1 - t ** 2.6)) * (z === 0 ? 0.95 : 1);
    m.fill(-m.half, m.half, -m.half, m.half, z, z, (x, y) => {
      if (x * x + y * y > edge * edge) return 0;
      if (t < 0.2) return C.kingLow;
      return t > 0.72 ? C.kingTop : C.king;
    });
  }
  addCrown(m, Math.round(h) - CROWN_SINK);

  // 얼굴: 커다란 눈, 치켜뜬 눈썹, 웃는 입
  const eyeZ = Math.max(4, Math.round(h * 0.34));
  const eyeHeight = frame === KING_FLAT ? 2 : 6;
  [-1, 1].forEach((side) => {
    for (let k = 0; k <= eyeHeight; k++) {
      for (let x = 5; x <= 8; x++) {
        const isCorner = (k === 0 || k === eyeHeight) && (x === 5 || x === 8);
        if (!isCorner || frame === KING_FLAT) m.paintFront(side * x, eyeZ + k, C.slimeEye);
      }
    }
    if (eyeHeight > 2) {
      m.paintFront(side * 7, eyeZ + eyeHeight - 1, C.slimeGloss);
      m.paintFront(side * 7, eyeZ + eyeHeight - 2, C.slimeGloss);
      m.paintFront(side * 6, eyeZ + eyeHeight - 1, C.slimeGloss);
      for (let x = 4; x <= 9; x++) {
        m.paintFront(side * x, eyeZ + eyeHeight + 1 + (x > 6 ? 1 : 0), C.kingLow);
      }
    }
    for (let x = 10; x <= 12; x++) m.paintFront(side * x, eyeZ, C.slimeBlush);
  });
  for (let x = -3; x <= 3; x++) {
    m.paintFront(x, eyeZ - (Math.abs(x) === 3 ? 0 : 1), C.slimeMouth);
    if (Math.abs(x) < 2) m.paintFront(x, eyeZ - 2, C.slimeMouth);
  }
  return m;
}

/** 보물 상자. 둥근 뚜껑과 금테, 앞에는 빛나는 자물쇠 */
export function buildChest() {
  const m = new VoxelModel(CHEST_RADIUS + 1, 14);
  const wide = CHEST_RADIUS - 1;
  const deep = 5;
  const isTrim = (x) => Math.abs(x) >= wide - 1 || Math.abs(x) === 3;
  m.fill(-wide, wide, -deep, deep, 0, 5, (x, y, z) => (isTrim(x) || z === 0 ? C.gold : C.wood));
  m.fill(-wide, wide, -deep, deep, 6, 6, C.crownDark);
  m.fill(-wide, wide, -deep, deep, 7, 11, (x, y, z) => {
    if ((y / (deep + 0.4)) ** 2 + ((z - 6) / 5.4) ** 2 > 1) return 0;
    return isTrim(x) ? C.gold : C.chestLid;
  });
  m.fill(-1, 1, deep, deep + 1, 4, 8, C.capeTrim);
  m.fill(0, 0, deep + 1, deep + 1, 5, 7, C.orb);
  return m;
}
