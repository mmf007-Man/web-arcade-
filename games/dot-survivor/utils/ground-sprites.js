/**
 * 도트 서바이벌 - 바닥에 납작하게 깔리는 그림의 도구와 공격 예고
 *
 * 판정과 같은 크기로 픽셀을 직접 찍는다. DOM을 쓰지 않는다.
 * 바닥 그림은 적과 주인공보다 먼저 그리고 옅게 칠해, 그 위에 선 캐릭터가 묻히지 않는다.
 */

import { TAU } from '../logic/constants.js';
import { TILT } from './sprite-bake.js';

// 적의 공격 예고는 모두 이 색으로 통일한다. style.css의 박쥐 예고도 같은 색이다
const ATTACK_RIM = [255, 244, 224];
const ATTACK_COLOR = [232, 28, 48];
export const ATTACK_ZONE = 0;     // 공격 예고의 겹: 바닥, 차오르는 쪽, 무리 위에 덮는 것
export const ATTACK_FULL = 1;
export const ATTACK_COVER = 2;

// 그림자의 번호. 그림은 sprites.js의 가장 먼저 굽는 장에 있다
export const SHADOW_HERO = 0;
export const SHADOW_SLIME = 1;
export const SHADOW_TREE = 2;
export const SHADOW_ROCK = 3;
export const SHADOW_BAT = 4;
export const SHADOW_SMALL = 5;
export const SHADOW_CHEST = 6;
export const SHADOW_STONE = 7;
const SHADOW_BOX = { w: 30, h: 18, ax: 15, ay: 9 };
const SHADOW_COLOR = [14, 16, 44];
const SHADOW_ALPHA = 86;

/** 바닥 원 하나를 담는 그림 크기 */
export function groundBox(radius) {
  const half = Math.ceil(radius * TILT) + 1;
  return { w: radius * 2 + 3, h: half * 2, ax: radius + 1, ay: half };
}

/** 반지름 안의 픽셀마다 paint(가운데까지 거리, 각도, x, y)를 불러 [색, 진하기]를 찍는다 */
export function paintDisc(atlas, group, index, radius, paint) {
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = (y + 0.5 - group.ay) / TILT;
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

/** 납작한 타원 그림자 */
export function drawEllipse(atlas, group, index, rx, ry, rgb, alpha) {
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = (x + 0.5 - group.ax) / rx;
      const dy = (y + 0.5 - group.ay) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data[at] = rgb[0];
      atlas.data[at + 1] = rgb[1];
      atlas.data[at + 2] = rgb[2];
      atlas.data[at + 3] = alpha;
    }
  }
}

/** 그림자 묶음을 굽는다. sizes는 [가로 반지름, 세로 반지름]의 목록 */
export function shadowGroup(page, sizes, box = SHADOW_BOX) {
  return page.painted(box, sizes.length, (atlas, group, i) => {
    drawEllipse(atlas, group, i, sizes[i][0], sizes[i][1], SHADOW_COLOR, SHADOW_ALPHA);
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
export function drawSlam(atlas, group, layer, radius) {
  paintDisc(atlas, group, layer, radius, (d, angle, x, y) => (
    attackSpot(layer, radius - d, Math.floor(((angle + Math.PI) / TAU) * 32) % 2 === 0, (x + y) % 2)
  ));
}
