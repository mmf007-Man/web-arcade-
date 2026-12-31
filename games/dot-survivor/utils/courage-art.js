/**
 * 도트 서바이벌 - 용기의 나무로 얻은 능력의 그림
 *
 * 바람 칼날은 서 있는 물체처럼 앞뒤 순서에 끼워 그리고, 나머지는 바닥에 깐다. 크기는 판정 범위(logic/courage-powers.js)와 같다.
 *   - 바람 칼날: 지나온 자리에서 도는 초승달. 사라지기 전에 옅어진다.
 *   - 스치기: 느려지는 범위만큼 퍼진 바람 고리. 남은 시간만큼 옅어진다.
 *   - 사냥의 기세: 발밑의 주황 고리. 남은 시간만큼 줄어든다.   마지막 힘: 발밑에서 두근거리는 붉은 고리
 */

import { C, VoxelModel } from '../logic/models.js';
import { TAU } from '../logic/constants.js';
import {
  BLADE_RADIUS, BLADE_LIFE, MAX_BLADES, GRAZE_RADIUS, GRAZE_TIME, FRENZY_TIME
} from '../logic/courage-powers.js';
import { groundBox, paintDisc } from './ground-sprites.js';
import { WeaponPainter } from './weapons/painter.js';

const BLADE_DIRS = 12;
const BLADE_SPIN = 26;            // 1초에 넘기는 장면 수
const BLADE_LIFT = 2;             // 바닥에서 떠 있는 높이(도트)
const BLADE_FADE = 0.6;           // 사라지기 전 옅어지는 시간(초)
const AURA_RADIUS = 19;
const AURA_FRENZY = 0;            // 발밑 고리의 그림 번호
const AURA_LAST = 1;
const AURA_COLORS = [[[255, 240, 168], [255, 150, 48]], [[255, 210, 214], [255, 52, 84]]];
const WIND_LIGHT = [226, 255, 244];
const WIND_COLOR = [134, 240, 204];

/** 초승달 모양의 바람 칼날. 바깥 둘레가 판정 반지름과 같다 */
function buildBlade() {
  const m = new VoxelModel(BLADE_RADIUS, 6);
  m.fill(-BLADE_RADIUS, BLADE_RADIUS, -BLADE_RADIUS, BLADE_RADIUS, 0, 2, (x, y, z) => {
    const d = Math.hypot(x, y);
    const inner = Math.hypot(x, y + 5);
    if (d > BLADE_RADIUS + 0.2 || inner < BLADE_RADIUS - 0.6) return 0;
    if (z !== 1 && (d > BLADE_RADIUS - 1.2 || inner < BLADE_RADIUS + 0.6)) return 0;
    return d > BLADE_RADIUS - 1.5 ? C.steelEdge : C.wind;
  });
  return m;
}

/** 스쳐서 느려지는 범위. 휘도는 바람 줄기 */
function drawGraze(atlas, group, index) {
  paintDisc(atlas, group, index, GRAZE_RADIUS, (d, angle, x, y) => {
    const inset = GRAZE_RADIUS - d;
    if (inset < 2) return [WIND_LIGHT, 230];
    const t = d / GRAZE_RADIUS;
    const swirl = (((angle / TAU) * 7 + t * 2.2) % 1 + 1) % 1;
    if (t > 0.3 && swirl < 0.16 * t) return [WIND_LIGHT, Math.round(190 * t)];
    if (t > 0.3 && swirl < 0.36 * t) return [WIND_COLOR, Math.round(130 * t)];
    return (x + y) % 2 ? [WIND_COLOR, 34] : null;
  });
}

/** 발밑 고리. 바깥으로 뾰족한 불꽃이 둘려 있다 */
function drawAura(atlas, group, index) {
  const [light, color] = AURA_COLORS[index];
  paintDisc(atlas, group, index, AURA_RADIUS, (d, angle) => {
    const spike = Math.abs((((angle / TAU) * 14) % 1 + 1) % 1 - 0.5) * 2;
    const edge = AURA_RADIUS - 6 + spike * 6;
    if (d > edge || d < AURA_RADIUS - 8) return null;
    return d < AURA_RADIUS - 6 ? [light, 245] : [color, 225];
  });
}

export const COURAGE_PAGES = {
  courage: (page) => ({
    blade: page.turning(1, buildBlade, BLADE_DIRS),
    aura: page.painted(groundBox(AURA_RADIUS), AURA_COLORS.length, drawAura),
    graze: page.painted(groundBox(GRAZE_RADIUS), 1, drawGraze)
  })
};

export const MAX_COURAGE_ITEMS = MAX_BLADES;

export class CouragePainter extends WeaponPainter {
  drawGround({ powers }) {
    const { renderer } = this;
    const { sheet, ctx, centerX, centerY } = renderer;
    const put = (group, index) => renderer.put(group, index, centerX, centerY);
    if (powers.grazeLeft > 0) {
      ctx.globalAlpha = Math.min(1, 0.25 + powers.grazeLeft / GRAZE_TIME);
      put(sheet.get('courage').graze, 0);
      ctx.globalAlpha = 1;
    }
    if (powers.isLast) {
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(renderer.clock * 10);
      put(sheet.get('courage').aura, AURA_LAST);
      ctx.globalAlpha = 1;
    }
    if (powers.frenzyLeft > 0) {
      const from = -TAU / 4;
      this.clipFan(AURA_RADIUS, from, from + TAU * Math.min(1, powers.frenzyLeft / FRENZY_TIME), false, () => {
        put(sheet.get('courage').aura, AURA_FRENZY);
      });
    }
  }

  queueItems({ powers: { blades } }) {
    for (let i = 0; i < blades.count; i++) this.place(i, blades.x[i], blades.y[i]);
  }

  drawItem({ powers: { blades } }, i, y) {
    const { renderer } = this;
    const { ctx, clock, k } = renderer;
    ctx.globalAlpha = Math.min(1, Math.max(0, BLADE_LIFE - blades.age[i]) / BLADE_FADE);
    const turn = Math.floor(clock * BLADE_SPIN + i * 5) % BLADE_DIRS;
    renderer.put(renderer.sheet.get('courage').blade, turn, renderer.screenX(blades.x[i]), y - BLADE_LIFT * k);
    ctx.globalAlpha = 1;
  }
}
