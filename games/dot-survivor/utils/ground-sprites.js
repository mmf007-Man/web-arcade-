/**
 * 도트 서바이벌 - 바닥에 깔리는 무기 효과와 보호막 그림
 *
 * 판정과 같은 크기로 픽셀을 직접 찍는다. DOM을 쓰지 않는다.
 * 바닥 그림은 적과 주인공보다 먼저 그리고 옅게 칠해, 그 위에 선 캐릭터가 묻히지 않는다.
 */

import { TAU, angleGap } from '../logic/constants.js';

const OUTLINE = [30, 20, 52];
const ARC_LIGHT = [255, 250, 226];
const ARC_COLOR = [150, 214, 255];
const FROST_RIM = [214, 246, 255];
const FROST_FILL = [128, 206, 255];
const BLAST_CORE = [255, 246, 200];
const BLAST_HOT = [255, 196, 72];
const BLAST_COOL = [255, 116, 52];
// 적의 공격 예고는 모두 이 색으로 통일한다. style.css의 박쥐 예고도 같은 색이다
const ATTACK_RIM = [255, 244, 224];
const ATTACK_COLOR = [232, 28, 48];
export const ATTACK_ZONE = 0;     // 공격 예고의 겹: 바닥, 차오르는 쪽, 무리 위에 덮는 것
export const ATTACK_FULL = 1;
export const ATTACK_COVER = 2;
const GIANT_LIGHT = [255, 246, 196];
const GIANT_COLOR = [255, 176, 84];
const PHOENIX_COLOR = [255, 92, 110];
const STORM_LIGHT = [240, 255, 255];
const STORM_COLORS = [[116, 224, 255], [206, 160, 255]];
const SHELL_RIM = [206, 250, 255];
const SHELL_FILL = [104, 220, 255];

/** 바닥 원 하나를 담는 그림 크기. tilt는 세로가 줄어드는 비율 */
export function groundBox(radius, tilt) {
  const half = Math.ceil(radius * tilt) + 1;
  return { w: radius * 2 + 3, h: half * 2, ax: radius + 1, ay: half };
}

/** 반지름 안의 픽셀마다 paint(가운데까지 거리, 각도, x, y)를 불러 [색, 진하기]를 찍는다 */
function paintDisc(atlas, group, index, radius, tilt, paint) {
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = (y + 0.5 - group.ay) / tilt;
      const d = Math.hypot(dx, dy);
      if (d > radius) continue;
      const spot = paint(d, Math.atan2(dy, dx), x, y);
      if (!spot) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(spot[0], at);
      atlas.data[at + 3] = spot[1];
    }
  }
}

/** 대검이 베는 부채꼴. 바깥 끝과 양옆이 판정 범위와 같다. 거인의 대검은 금빛이다 */
export function drawArc(atlas, group, index, radius, half, facing, isGiant, tilt) {
  const light = isGiant ? GIANT_LIGHT : ARC_LIGHT;
  const color = isGiant ? GIANT_COLOR : ARC_COLOR;
  paintDisc(atlas, group, index, radius, tilt, (d, angle, x, y) => {
    if (Math.abs(angleGap(facing, angle)) > half) return null;
    const inset = radius - d;
    if (inset < 2) return [light, 235];
    if (inset < 5) return [color, 190];
    // 바깥으로 갈수록 진한 칼바람
    const wave = Math.floor(inset / 3) % 2 ? 26 : 0;
    return [color, Math.max(0, Math.round(130 * (d / radius) ** 2) - wave + ((x + y) % 2 ? 14 : 0))];
  });
}

/**
 * 서리 결계. 테두리가 감속 범위와 같다. 화면을 거의 덮을 만큼 넓어지므로 안쪽은 비워 두고, 서리는 테두리 곁에만
 * 옅게 깔아 그 위의 적과 시련의 원, 붉은 예고가 또렷하게 보이게 한다.
 */
export function drawFrost(atlas, group, index, radius, tilt) {
  const mist = 16;                // 테두리 안쪽으로 서리가 깔리는 폭
  paintDisc(atlas, group, index, radius, tilt, (d, angle, x, y) => {
    const inset = radius - d;
    const isGap = Math.floor(((angle + Math.PI) / TAU) * 72) % 4 === 0;
    if (inset < 1.7) return [FROST_RIM, isGap ? 60 : 165];
    if (inset < 3) return [OUTLINE, 34];
    // 테두리를 따라 열두 곳에 안쪽으로 자란 서리꽃 가지
    const part = TAU / 12;
    const side = Math.abs(d * Math.sin(angle - Math.round(angle / part) * part));
    const isBranch = [5, 9].some((from) => inset >= from && inset < from + 4 && Math.abs(side - (inset - from)) < 0.9);
    if (inset < mist && (side < 0.8 || isBranch)) return [FROST_RIM, 92];
    if (inset < mist) return [FROST_FILL, Math.round((1 - inset / mist) * ((x + y) % 2 ? 46 : 24)) + 6];
    return (x + y) % 2 ? [FROST_FILL, 9] : null;
  });
}

/** 불덩이 폭발. 장면이 바뀌어도 바깥 끝은 늘 판정 반지름과 같다. 불사조는 깃털이 사방으로 펼쳐진다 */
export function drawBlast(atlas, group, index, radius, frame, isPhoenix, tilt) {
  const hollow = [0, 0.45, 0.78][frame]; // 가운데부터 비어 간다
  paintDisc(atlas, group, index, radius, tilt, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 1.8) return [frame === 0 ? BLAST_CORE : BLAST_HOT, 235 - frame * 40];
    if (t < hollow) return (x + y) % 2 ? [BLAST_COOL, 40] : null;
    const heat = (t - hollow) / (1 - hollow);
    if (isPhoenix) {
      // 바깥으로 갈수록 가늘어지는 깃털 열두 장
      const feather = Math.abs((((angle + Math.PI) / TAU) * 12) % 1 - 0.5) * 2;
      if (feather < 0.75 - heat * 0.55) return [frame === 0 ? BLAST_CORE : BLAST_HOT, 220 - frame * 50];
      return [heat < 0.6 ? BLAST_COOL : PHOENIX_COLOR, 130 - frame * 35 + ((x + y) % 2) * 20];
    }
    if (frame === 0 && heat < 0.45) return [BLAST_CORE, 210];
    return [heat < 0.7 ? BLAST_HOT : BLAST_COOL, 190 - frame * 45];
  });
}

/** 수정 폭풍이 터진 자리. 뾰족한 수정이 가운데에서 밀려 나가고, 바깥 테두리는 늘 판정 반지름과 같다 */
export function drawStorm(atlas, group, index, radius, frame, tilt) {
  const front = [0.45, 0.75, 1][frame];
  paintDisc(atlas, group, index, radius, tilt, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 2) return [STORM_LIGHT, 235 - frame * 50];
    const turn = ((angle + Math.PI) / TAU) * 16;
    const side = Math.abs((turn % 1) - 0.5) * 2;
    const back = front - 0.42;
    // 수정마다 앞쪽 끝으로 갈수록 뾰족해진다
    const along = (t - back) / (front - back);
    if (along > 0 && along < 1 && side < 0.8 * (1 - along)) {
      return side < 0.22 ? [STORM_LIGHT, 240 - frame * 40] : [STORM_COLORS[Math.floor(turn) % 2], 215 - frame * 45];
    }
    return (x + y) % 2 && t < front ? [STORM_COLORS[0], 62 - frame * 16] : null;
  });
}

/**
 * 보스가 내리칠 자리의 한 점 [색, 진하기]. depth는 테두리에서 안쪽으로 들어온 거리, checker는 바둑무늬의 0과 1이다.
 * 시련의 원은 옅은 바닥에 그림이 있고 이쪽은 안이 붉게 차 있어, 색이 비슷한 시련과도 헷갈리지 않는다.
 * 덮는 겹은 옅지만, 무리에 가려도 테두리는 또렷하게 보인다.
 */
export function attackSpot(layer, depth, isStripe, checker) {
  if (layer === ATTACK_COVER) {
    if (depth < 2) return [ATTACK_RIM, 215];
    return [ATTACK_COLOR, depth < 4 ? 215 : 60];
  }
  if (depth < 2) return [ATTACK_RIM, 245];
  if (depth < 5) return [ATTACK_COLOR, 240];
  if (layer === ATTACK_FULL) return [ATTACK_COLOR, 165];
  return [ATTACK_COLOR, isStripe && depth < 12 ? 150 : 84 + checker * 16];
}

/** 슬라임 대왕이 내려찍을 원. 바깥 끝이 피해 범위와 같고, 빗금은 한가운데로 모인다 */
export function drawSlam(atlas, group, layer, radius, tilt) {
  paintDisc(atlas, group, layer, radius, tilt, (d, angle, x, y) => (
    attackSpot(layer, radius - d, Math.floor(((angle + Math.PI) / TAU) * 32) % 2 === 0, (x + y) % 2)
  ));
}

/** 몸을 감싸는 수정 보호막. 얼굴이 보이도록 테두리와 모서리 선만 뚜렷하게 둔다 */
export const SHELL_BOX = { w: 31, h: 39, ax: 15, ay: 34 };

export function drawShell(atlas, group, index) {
  const cx = 15;
  const cy = 19;
  const put = (x, y, rgb, alpha) => {
    const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
    atlas.data.set(rgb, at);
    atlas.data[at + 3] = alpha;
  };
  for (let y = 0; y < SHELL_BOX.h; y++) {
    for (let x = 0; x < SHELL_BOX.w; x++) {
      const dx = (x - cx) / 14.5;
      const dy = (y - cy) / 18.5;
      // 모서리를 깎은 네모꼴이라 수정처럼 각져 보인다
      const d = Math.max(Math.abs(dx) * 0.72 + Math.abs(dy) * 0.72, Math.abs(dx), Math.abs(dy));
      if (d > 1) continue;
      const isShine = Math.abs(dx + 0.52 - (dy + 0.5) * -0.35) < 0.07 && dy < -0.2 && dy > -0.62;
      if (d > 0.93) put(x, y, SHELL_RIM, 215);
      else if (isShine) put(x, y, SHELL_RIM, 200);
      else if (d > 0.82) put(x, y, SHELL_FILL, 95);
      else if ((x + y) % 2) put(x, y, SHELL_FILL, 26);
    }
  }
}
