/**
 * 도트 서바이벌 - 바위 골렘의 층별 도트 모형 (순수 계산 전용)
 *
 * 이끼를 머리카락처럼 얹은 동글동글한 바윗덩이. 몸통과 주먹의 바깥 끝이 판정과 같은 STONE_RADIUS다.
 * 보스인 거인(golem-model.js)은 벽돌로 쌓은 키 큰 탑이고, 이쪽은 목 없이 몸이 곧 얼굴인 낮은 돌이다.
 */

import { VoxelModel, C, hash3 } from './models.js';
import { STONE_RADIUS } from './constants.js';

// 장면: 두 발로 선 모습, 왼발, 오른발
export const STONE_STAND = 0;
export const STONE_LEFT = 1;
export const STONE_RIGHT = 2;
export const STONE_FRAMES = 3;

const HALF = STONE_RADIUS + 1;
const HEIGHT = 25;
const BODY_Z = 11;                // 몸통 한가운데의 층
const BODY_TOP = 9;               // 가운데에서 위쪽 끝까지
const FACE_Z = 9;

/** 돌의 색. 큼직한 얼룩으로 나눠 깨진 면처럼 보인다 */
function rock(x, y, z) {
  const n = hash3(Math.floor((x + z) / 4), Math.floor(y / 4), Math.floor(z / 4));
  if (n < 0.2) return C.boulderDark;
  return n > 0.76 ? C.boulderLight : C.boulder;
}

/** 모서리를 비스듬히 깎은 돌덩이 */
function addRock(m, cx, cy, cz, rx, ry, rz) {
  m.blob(cx, cy, cz, rx + 0.3, ry + 0.3, rz + 0.3, (x, y, z) => {
    const edge = Math.abs(x - cx) / rx + Math.abs(y - cy) / ry + Math.abs(z - cz) / rz;
    return edge > 1.55 ? 0 : rock(x, y, z);
  });
}

export function buildStone(frame) {
  const m = new VoxelModel(HALF, HEIGHT);

  // 짧은 발. 든 발은 앞으로 나온다
  [[-1, STONE_LEFT], [1, STONE_RIGHT]].forEach(([side, step]) => {
    const isUp = frame === step;
    const isBack = frame !== STONE_STAND && !isUp;
    addRock(m, side * 5, isUp ? 4 : (isBack ? -2 : 1), isUp ? 3.5 : 2, 3.6, 4.4, 2.6);
  });

  // 몸통
  addRock(m, 0, 0, BODY_Z, STONE_RADIUS, STONE_RADIUS - 0.5, BODY_TOP);

  // 옆구리에 붙은 주먹. 발과 엇갈려 흔든다
  [-1, 1].forEach((side) => {
    let swing = 0;
    if (frame === STONE_LEFT) swing = side * 3;
    else if (frame === STONE_RIGHT) swing = -side * 3;
    addRock(m, side * (STONE_RADIUS - 2.5), swing + 1, 7, 2.6, 3.4, 3.2);
  });

  // 머리에 얹힌 이끼. 가장자리에서 들쭉날쭉 흘러내린다
  m.fill(-HALF, HALF, -HALF, HALF, BODY_Z + 1, BODY_Z + BODY_TOP, (x, y, z) => {
    if (!m.get(x, y, z)) return 0;
    const drip = 3.6 + hash3(Math.floor(Math.atan2(y, x) * 3.2), 3, 9) * 3.4 - (y > 3 ? 1.4 : 0);
    if (z < BODY_Z + BODY_TOP - drip) return 0;
    return hash3(x >> 1, y >> 1, z >> 1) > 0.42 ? C.boulderMoss : C.boulderMossDark;
  });

  // 이끼 위에 핀 꽃 한 송이
  const top = BODY_Z + BODY_TOP;
  m.fill(3, 3, -1, -1, top - 2, top + 1, C.boulderMossDark);
  m.fill(1, 5, -3, 1, top + 2, top + 3, (x, y) => (Math.abs(x - 3) + Math.abs(y + 1) < 3 ? C.boulderFlower : 0));
  m.fill(2, 4, -2, 0, top + 4, top + 4, (x, y) => (x === 3 || y === -1 ? C.gold : 0));

  // 움푹한 그늘 속의 둥근 눈과 꾹 다문 입
  [-1, 1].forEach((side) => {
    for (let x = 2; x <= 6; x++) {
      for (let k = -1; k <= 4; k++) m.paintFront(side * x, FACE_Z + k, C.boulderPupil);
    }
    for (let x = 3; x <= 5; x++) {
      for (let k = 0; k <= 3; k++) m.paintFront(side * x, FACE_Z + k, C.boulderEye);
    }
    m.paintFront(side * 3, FACE_Z + 1, C.boulderPupil);
  });
  for (let x = -2; x <= 2; x++) m.paintFront(x, FACE_Z - 4, C.boulderPupil);
  return m;
}
