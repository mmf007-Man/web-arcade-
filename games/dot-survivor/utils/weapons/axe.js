/**
 * 도트 서바이벌 - 춤추는 도끼와 서리 톱날 그림
 *
 * 도끼 하나의 반지름이 판정 원(logic/weapons/axe.js)과 같다.
 */

import { C, VoxelModel } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { AXE } from '../../logic/ids.js';
import { AXE_RADII, AXE_AMOUNT_MAX } from '../../logic/weapons/axe.js';
import { TILT, dirIndex } from '../sprite-bake.js';
import { shadowGroup } from '../ground-sprites.js';
import { WeaponPainter, lerp } from './painter.js';

const DIRS = 24;
const LIFT = 5;                   // 떠 있는 높이(도트)
const AXE_SLOPE = 0.5;            // 모형을 기울이는 정도. 돌 때 옆면이 드러난다. 가운데가 이만큼 높이 있다
const SAW_SLOPE = 0.3;
const TWIRL = 11;                 // 제자리에서 도는 빠르기(라디안/초)
const SHADOW_SCALE = 0.77;
const SAW = AXE_RADII.length - 1; // 크기 번호가 이것이면 서리 톱날이다

/**
 * 춤추는 도끼. 자루 쪽은 낮고 날 쪽은 높게 기울여, 돌 때마다 옆면과 윗면이 번갈아 드러난다.
 * 모두 반지름 안에 들어가므로 도는 자리가 판정 원과 같다.
 */
function buildAxe(radius) {
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * AXE_SLOPE) + 5);
  const head = radius * 0.42;     // 날이 붙은 자리
  m.fill(-radius, radius, -radius, radius, 0, 3, (x, y, z) => {
    if (x * x + y * y > radius * radius) return 0;
    const wide = Math.abs(x);
    const base = Math.round((y + radius) * AXE_SLOPE);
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

/** 서리 톱날. 얼음 이빨이 둘린 둥근 톱. 이빨 끝이 판정 반지름과 같다 */
function buildSaw(radius) {
  const teeth = 9;
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * SAW_SLOPE) + 5);
  m.fill(-radius, radius, -radius, radius, 0, 3, (x, y, z) => {
    const d = Math.hypot(x, y);
    const turn = (((Math.atan2(y, x) / TAU) * teeth) % 1 + 1) % 1;
    // 이빨은 한쪽으로 누워 있다
    const edge = radius * (0.72 + 0.28 * turn) + 0.3;
    if (d > edge) return 0;
    const base = Math.round((y + radius) * SAW_SLOPE);
    let color = C.ice;
    if (d > radius * 0.74 || d > edge - 1.6) color = z === 1 || z === 2 ? C.iceEdge : 0;
    else if (d > radius * 0.6) color = C.iceDark;
    else if (d < radius * 0.2) color = C.iceCore;
    else if (d < radius * 0.32) color = C.iceEdge;
    else if (Math.abs(((turn * 3) % 1) - 0.5) < 0.16) color = C.iceEdge;
    if (color) m.set(x, y, base + z, color);
    return 0;
  });
  return m;
}

const shadowOf = (page, shapes) => shadowGroup(
  page, shapes.map((shape) => [AXE_RADII[shape] * SHADOW_SCALE, AXE_RADII[shape] * SHADOW_SCALE * TILT])
);

class AxePainter extends WeaponPainter {
  constructor(renderer, base) {
    super(renderer, base);
    this.x = new Float32Array(AXE_AMOUNT_MAX);
  }

  _groups(shape) {
    const { sheet } = this.renderer;
    if (shape === SAW) return sheet.get('saw');
    const { blades, shadow } = sheet.get('axe');
    return { blade: blades[shape], shadow };
  }

  queueItems(world, unit, stats, alpha) {
    const { heroX, heroY } = this.renderer;
    const { shadow } = this._groups(stats.shape);
    const phase = lerp(unit.prevPhase, unit.phase, alpha);
    const orbit = lerp(unit.prevOrbit, unit.orbit, alpha);
    for (let a = 0; a < stats.amount; a++) {
      const angle = phase + (a / stats.amount) * TAU;
      this.x[a] = heroX + Math.cos(angle) * orbit;
      this.place(a, this.x[a], heroY + Math.sin(angle) * orbit, shadow, stats.shape === SAW ? 0 : stats.shape);
    }
  }

  drawItem(world, unit, { shape }, a, y) {
    const { renderer } = this;
    const slope = shape === SAW ? SAW_SLOPE : AXE_SLOPE;
    renderer.put(
      this._groups(shape).blade, dirIndex((renderer.clock * TWIRL) % TAU, DIRS),
      renderer.screenX(this.x[a]), y - Math.round((LIFT - AXE_RADII[shape] * slope) * renderer.k)
    );
  }
}

export const axeArt = {
  id: AXE,
  icon: [
    '..aa....aa..',
    '.abba..abba.',
    'abbbbccbbbba',
    'abbbbccbbbba',
    'abbbbccbbbba',
    '.abba.dabba.',
    '..aa.dd.aa..',
    '.....dd.....',
    '.....dd.....',
    '.....dd.....',
    '.....dd.....',
    '.....cc.....'
  ],
  palette: { a: '#f0f8ff', b: '#a9bce0', c: '#ffcc48', d: '#9c6a44' },
  evolutionIcon: [
    '....a..a....',
    '.a.aabbaa...',
    '..abbbbbba.a',
    '.abbccccbba.',
    'aabcaaaacba.',
    '.bbcaeeacbba',
    'abbcaeeacbb.',
    '.abcaaaacbaa',
    '.abbccccbba.',
    'a.abbbbbba..',
    '...aabbaa.a.',
    '....a..a....'
  ],
  evolutionPalette: { a: '#eafbff', b: '#7cc4ff', c: '#4a86dc', e: '#5cecff' },
  evolveShards: [11, 1],
  pages: {
    axe: (page) => ({
      blades: AXE_RADII.slice(0, SAW).map((radius) => page.turning(1, () => buildAxe(radius), DIRS)),
      shadow: shadowOf(page, [0, 1, 2])
    })
  },
  evolvedPages: {
    saw: (page) => ({
      blade: page.turning(1, () => buildSaw(AXE_RADII[SAW]), DIRS),
      shadow: shadowOf(page, [SAW])
    })
  },
  maxItems: AXE_AMOUNT_MAX,
  Painter: AxePainter
};
