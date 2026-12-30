/**
 * 도트 서바이벌 - 그림자 박쥐의 층별 도트 모형 (순수 계산 전용)
 *
 * 동그란 몸통의 반지름이 판정과 같은 BAT_RADIUS다. 날개와 귀는 맞는 범위에 들지 않는다.
 */

import { VoxelModel, C } from './models.js';
import { BAT_RADIUS } from './constants.js';

const BODY_Z = 6;                 // 몸통 한가운데의 층
const WING_ROOT = 3;              // 날개가 시작되는 자리(가운데에서 옆으로)
const WING_TIP = 12;
// 날갯짓 장면마다 날개 끝이 오르내리는 층 수. 위로 든 모습, 펼친 모습, 아래로 내린 모습
const WING_LIFTS = [6, 1, -4];
export const BAT_FRAMES = WING_LIFTS.length;

/** 날개 한 칸의 높이. 가운데 관절에서 한 번 꺾인다 */
function wingLift(t, lift) {
  return t < 0.5 ? lift * t * 1.5 : lift * (0.75 + (t - 0.5) * 0.5);
}

function addWing(m, side, lift) {
  for (let d = WING_ROOT; d <= WING_TIP; d++) {
    const t = (d - WING_ROOT) / (WING_TIP - WING_ROOT);
    const z = Math.round(BODY_Z + 1 + wingLift(t, lift));
    const front = Math.round(3 - t * 2.5);
    // 뒤쪽 가장자리는 물결처럼 파여 박쥐 날개로 보인다
    const back = Math.round(-5 + t * 3 + (d % 4 === 1 ? 2 : 0));
    for (let y = back; y <= front; y++) {
      const isBone = y >= front - 1 || d === WING_TIP;
      m.set(side * d, y, z, isBone ? C.batWingBone : C.batWing);
      m.set(side * d, y, z - 1, isBone ? C.batWingBone : C.batWing);
    }
  }
}

export function buildBat(frame) {
  const m = new VoxelModel(13, 18);
  const lift = WING_LIFTS[frame];
  addWing(m, -1, lift);
  addWing(m, 1, lift);

  // 몸통: 배 쪽은 밝은 털
  m.blob(0, 0, BODY_Z, BAT_RADIUS + 0.3, BAT_RADIUS + 0.3, BAT_RADIUS + 0.4, (x, y, z) => (
    y > 1 && z < BODY_Z - 1 && Math.abs(x) < 3.5 ? C.batBelly : C.batBody
  ));

  // 쫑긋한 귀. 안쪽은 분홍
  [-1, 1].forEach((side) => {
    m.fill(Math.min(side * 2, side * 4), Math.max(side * 2, side * 4), -1, 1, BODY_Z + 4, BODY_Z + 6, C.batBody);
    m.fill(Math.min(side * 3, side * 4), Math.max(side * 3, side * 4), -1, 0, BODY_Z + 7, BODY_Z + 8, C.batBody);
    m.fill(side * 3, side * 3, 1, 1, BODY_Z + 5, BODY_Z + 6, C.batEar);
  });

  // 얼굴: 노랗게 빛나는 큰 눈과 작은 송곳니
  [-1, 1].forEach((side) => {
    for (let k = 0; k <= 2; k++) {
      m.paintFront(side * 2, BODY_Z + k, C.batEye);
      m.paintFront(side * 3, BODY_Z + k, C.batEye);
      // 옆으로 날 때도 눈이 보이도록 옆면까지 잇는다
      m.paint(side * 4, 3, BODY_Z + k, C.batEye);
      m.paint(side * 4, 2, BODY_Z + k, C.batEye);
      m.paint(side * 5, 1, BODY_Z + k, C.batEye);
    }
    m.paintFront(side * 2, BODY_Z, C.batPupil);
    m.paintFront(side * 2, BODY_Z + 1, C.batPupil);
    m.paintFront(side, BODY_Z - 3, C.batFang);
  });
  m.paintFront(0, BODY_Z - 2, C.batPupil);
  m.paintFront(-1, BODY_Z - 2, C.batPupil);
  m.paintFront(1, BODY_Z - 2, C.batPupil);
  return m;
}
