/**
 * 도트 서바이벌 - 고대 탑의 거인의 층별 도트 모형 (순수 계산 전용)
 *
 * 무너진 탑의 돌로 된 몸이다. 머리 위에는 탑의 성벽이 남아 있고 어깨와 머리에 이끼가 꼈다.
 * 서 있을 때의 몸통과 주먹이 판정과 같은 BOSS_RADIUS 안팎에 든다.
 */

import { VoxelModel, C, hash3 } from './models.js';

// 장면: 서 있음, 왼발, 오른발, 팔 들기, 내리치기
export const GOLEM_STAND = 0;
export const GOLEM_LEFT = 1;
export const GOLEM_RIGHT = 2;
export const GOLEM_RAISE = 3;
export const GOLEM_SMASH = 4;
export const GOLEM_FRAMES = 5;

const HALF = 25;
const HEIGHT = 58;
export const GOLEM_SIZE = { half: HALF, height: HEIGHT }; // 만들기 전에 그림 크기를 정할 때 쓴다

/** 돌 벽돌의 색. 줄눈이 층마다 어긋난다 */
function brick(x, y, z) {
  const row = Math.floor(z / 6);
  const shift = row % 2 ? 4 : 0;
  if (z % 6 === 0 || (((x + shift) % 9) + 9) % 9 === 0) return C.ruinSeam;
  const n = hash3(Math.floor((x + shift) / 9), row, y > 0 ? 1 : 2);
  if (n < 0.24) return C.ruinDark;
  return n > 0.74 ? C.ruinLight : C.ruin;
}

/** 모서리를 둥글린 돌덩이 */
function addStone(m, cx, cy, cz, rx, ry, rz, color = brick) {
  m.fill(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (x, y, z) => {
    const dx = ((x - cx) / (rx + 0.3)) ** 2;
    const dy = ((y - cy) / (ry + 0.3)) ** 2;
    const dz = ((z - cz) / (rz + 0.3)) ** 2;
    if (dx * dx + dy * dy + dz * dz > 1.15) return 0;
    return typeof color === 'function' ? color(x, y, z) : color;
  });
}

/** 옆(side 쪽)에서 봤을 때 가장 먼저 닿는 칸과 바로 뒤 칸을 칠한다 */
function paintSide(m, side, y, z, color) {
  let x = HALF;
  while (x > 0 && !m.get(side * x, y, z)) x--;
  m.paint(side * x, y, z, color);
  m.paint(side * (x - 1), y, z, color);
}

/** 다리. ahead는 앞으로 내딛는 칸 수, lift는 발을 든 높이 */
function addLeg(m, side, ahead, lift) {
  addStone(m, side * 8, ahead * 0.5, 10, 5, 8, 4);
  addStone(m, side * 8, ahead, 4 + lift, 6, 10, 4);
}

function addArm(m, side, frame) {
  if (frame === GOLEM_RAISE) {
    addStone(m, side * 17, 0, 34, 4, 6, 5);
    addStone(m, side * 16, 1, 42, 4, 5, 5);
    addStone(m, side * 14, 3, 50, 7, 8, 6);
    return;
  }
  if (frame === GOLEM_SMASH) {
    addStone(m, side * 16, 6, 21, 4, 7, 4);
    addStone(m, side * 14, 13, 13, 4, 5, 5);
    addStone(m, side * 11, 17, 5, 7, 7, 5);
    return;
  }
  // 걸을 때는 다리와 엇갈려 흔든다
  let swing = 0;
  if (frame === GOLEM_LEFT) swing = side * 4;
  else if (frame === GOLEM_RIGHT) swing = -side * 4;
  addStone(m, side * 18, swing * 0.3, 25, 4, 7, 5);
  addStone(m, side * 18, swing * 0.7, 17, 3, 5, 5);
  addStone(m, side * 18, swing + 1, 9, 5, 8, 5);
}

/** 거인은 커서 만드는 데 오래 걸리므로, 부위마다 한 번 쉰다. 다 만들면 모형을 돌려준다 */
export function* buildGolem(frame) {
  const m = new VoxelModel(HALF, HEIGHT);
  const isLeft = frame === GOLEM_LEFT;
  const isRight = frame === GOLEM_RIGHT;
  const isSmash = frame === GOLEM_SMASH;
  const low = isSmash ? 5 : 0;    // 내리칠 때는 몸을 숙인다
  const lean = isSmash ? 4 : 0;

  addLeg(m, -1, isLeft ? 5 : (isRight ? -4 : 0), isLeft ? 2 : 0);
  yield;
  addLeg(m, 1, isRight ? 5 : (isLeft ? -4 : 0), isRight ? 2 : 0);

  yield;

  // 몸통: 어깨로 갈수록 넓어진다
  addStone(m, 0, lean * 0.4, 15 - low * 0.5, 13, 13, 5);
  yield;
  addStone(m, 0, lean * 0.5, 25 - low, 16, 15, 7);
  yield;
  addArm(m, -1, frame);
  yield;
  addArm(m, 1, frame);
  yield;

  // 머리와, 그 위에 남은 탑의 성벽
  const headY = 5 + lean;
  const headZ = 36 - low;
  addStone(m, 0, headY, headZ, 9, 9, 6);
  const top = headZ + 6;
  m.fill(-10, 10, headY - 10, headY + 10, top, top + 1, C.ruinDark);
  m.fill(-10, 10, headY - 10, headY + 10, top + 2, top + 5, (x, y) => {
    const isRim = Math.abs(x) >= 8 || Math.abs(y - headY) >= 8;
    // 네 모서리와 네 변의 가운데에 성가퀴가 하나씩 선다
    const isGap = [x, y - headY].some((at) => Math.abs(at) > 2 && Math.abs(at) < 6);
    return isRim && !isGap ? C.ruinLight : 0;
  });

  yield;

  // 위를 향한 돌에 낀 이끼. 어깨와 머리 가장자리에서 흘러내린다
  m.fill(-HALF, HALF, -HALF, HALF, 14, HEIGHT - 1, (x, y, z) => {
    if (!m.get(x, y, z) || m.get(x, y, z + 1)) return 0;
    const n = hash3(x >> 2, y >> 2, 5);
    if (n < 0.42) return 0;
    const color = hash3(x, y, 6) > 0.6 ? C.ruinMossLight : C.ruinMoss;
    for (let k = 1; k <= Math.floor(n * 4); k++) m.paint(x, y, z - k, C.ruinMoss);
    return color;
  });

  yield;

  // 얼굴: 움푹한 그늘 속에서 빛나는 동그란 눈, 가슴에는 옥빛 룬
  for (let x = -6; x <= 6; x++) {
    for (let k = -2; k <= 3; k++) m.paintFront(x, headZ + k, C.ruinSeam);
  }
  [-1, 1].forEach((side) => {
    for (let x = 2; x <= 5; x++) {
      for (let k = -1; k <= 2; k++) {
        const isCorner = (x === 2 || x === 5) && (k === -1 || k === 2);
        if (!isCorner) m.paintFront(side * x, headZ + k, C.ruinRune);
      }
    }
    // 옆에서 걸어올 때도 눈이 보이도록 옆면에도 새긴다
    for (let y = headY + 3; y <= headY + 7; y++) {
      const color = y > headY + 3 && y < headY + 7 ? C.ruinRune : C.ruinSeam;
      for (let k = -1; k <= 2; k++) paintSide(m, side, y, headZ + k, color);
    }
    m.paintFront(side * 3, headZ + 1, C.eyeLight);
    m.paintFront(side * 4, headZ + 1, C.eyeLight);
  });
  if (isSmash) return m;          // 숙이면 가슴이 가려진다
  const chest = 25 - low;
  for (let k = -4; k <= 4; k++) {
    const wide = 4 - Math.abs(k);
    m.paintFront(wide, chest + k, C.ruinRune);
    m.paintFront(-wide, chest + k, C.ruinRune);
    if (Math.abs(k) < 2) m.paintFront(0, chest + k, C.ruinRune);
  }
  return m;
}
