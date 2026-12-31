/**
 * 도트 서바이벌 - 은빛 창과 성기사의 돌격창 그림
 *
 * 바닥의 빛줄기가 판정 범위(logic/weapons/lance.js)와 같고, 창날의 가장 넓은 곳이 빛줄기의 폭과 같다.
 * 창과 빛줄기는 주인공에서 뻗은 길이만큼 옮겨 놓고 그리므로, 그림의 가운데가 창의 가운데다.
 */

import { C, SHARD_COLORS, VoxelModel } from '../../logic/models.js';
import { TAU, angleGap } from '../../logic/constants.js';
import { LANCE } from '../../logic/ids.js';
import { LANCE_SHAPES, LANCE_DIRS, GUARD_HALF } from '../../logic/weapons/lance.js';
import { TILT, dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter } from './painter.js';

const LIFT = 7;                   // 창을 든 높이(도트)
const PALADIN = LANCE_SHAPES.length - 1; // 모양 번호가 이것이면 성기사의 돌격창이다
const LENGTHS = [46, 54, 60, 64]; // 창의 길이. 빛줄기보다 짧아, 찌를 때 앞으로 뻗어 나가 보인다
const MAX_PRONGS = 5;
const STREAK_LIGHT = [240, 250, 255];
const STREAK_COLOR = [150, 206, 255];
const PALADIN_LIGHT = [255, 250, 220];
const PALADIN_COLOR = [255, 214, 104];
const GUARD_RADIUS = 17;          // 앞을 막는 빛 방패까지의 거리

/** 은빛 창. 끝쪽의 잎 모양 창날이 가장 넓은 곳에서 half와 같다 */
function buildLance(length, half) {
  const end = length / 2;
  const blade = 11 + half * 2;    // 창날의 길이
  const neck = end - blade;
  const m = new VoxelModel(end, 6);
  m.fill(-1, 1, -end, neck, 1, 3, (x, y, z) => {
    if (x && z !== 2) return 0;   // 둥근 자루
    return (y + end) % 9 < 2 ? C.gold : C.lanceShaft;
  });
  m.fill(-3, 3, neck - 2, neck, 1, 4, (x) => (Math.abs(x) > 2 ? C.capeTrim : C.gold));
  m.set(0, neck - 1, 5, C.orb);
  m.fill(-half, half, neck + 1, end, 1, 4, (x, y, z) => {
    const t = (y - neck) / blade;
    const wide = Math.abs(x);
    const edge = t < 0.3 ? half * (0.45 + t * 1.84) : half * ((1 - t) / 0.7);
    if (wide > edge + 0.3) return 0;
    if (wide >= edge - 1) return z === 2 || z === 3 ? C.steelEdge : 0;
    if (z === 4) return wide < 1 ? C.lanceGlow : 0;
    return C.steel;
  });
  return m;
}

/** 성기사의 돌격창. 손잡이 앞의 둥근 가리개부터 끝으로 갈수록 가늘어지는 뿔이며, 금빛 띠가 감겨 올라간다 */
function buildPaladinLance(length, half) {
  const end = length / 2;
  const guard = -end + 12;
  const mid = 6;                  // 뿔의 한가운데 높이
  const m = new VoxelModel(end, 13);
  m.fill(-1, 1, -end, guard, mid - 1, mid + 1, (x, y) => ((y + end) % 4 < 1 ? C.gold : C.grip));
  m.fill(-half, half, guard, guard + 3, 0, 12, (x, y, z) => {
    const d = Math.hypot(x / half, (z - mid) / 6);
    const open = 1 - (guard + 3 - y) * 0.16;
    if (d > open) return 0;
    return d > open - 0.2 ? C.gold : C.capeTrim;
  });
  m.fill(-half, half, guard + 4, end, 0, 12, (x, y, z) => {
    const t = (y - guard - 4) / (end - guard - 4);
    const radius = (half - 3) * (1 - t) ** 0.8 + 0.6;
    const high = (z - mid) / Math.min(1, 5.4 / (half - 3));
    if (Math.hypot(x, high) > radius) return 0;
    if (t > 0.86) return C.lanceGlow;
    const turn = (((Math.atan2(z - mid, x) / TAU + y / 13) % 1) + 1) % 1;
    return turn < 0.24 ? C.paladinGold : C.paladin;
  });
  return m;
}

/** 찌른 자리. 가로 폭과 길이가 판정 네모와 같고, 양옆의 밝은 줄이 그 끝이다. 앞으로 갈수록 진하다 */
function drawStreak(atlas, group, index, { reach, half }, isPaladin) {
  const light = isPaladin ? PALADIN_LIGHT : STREAK_LIGHT;
  const color = isPaladin ? PALADIN_COLOR : STREAK_COLOR;
  const angle = (index / LANCE_DIRS) * TAU;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  paintDisc(atlas, group, index, group.ax - 1, (d, at, x, y) => {
    const along = d * Math.cos(at - angle) + reach / 2; // 주인공에서부터의 거리
    const side = Math.abs(d * Math.sin(at - angle));
    if (along < 0 || along > reach || side > half) return null;
    const t = along / reach;
    // 비스듬한 줄도 끊기지 않게, 눕혀져 촘촘한 쪽만큼 두껍게 칠한다
    const rim = 1 + Math.abs(cos) * (1 / TILT - 1);
    if (half - side < rim || reach - along < 1 + Math.abs(sin)) return [light, Math.round(70 + 165 * t)];
    if (side < 1) return [light, Math.round(150 * t)];
    return [color, Math.round(120 * t) + ((x + y) % 2 ? 16 : 0)];
  });
}

/** 돌격창의 앞을 막는 빛. 벌어진 정도가 피해를 줄이는 범위와 같다 */
function drawGuard(atlas, group, index) {
  const facing = (index / LANCE_DIRS) * TAU;
  paintDisc(atlas, group, index, GUARD_RADIUS, (d, angle, x, y) => {
    const inset = GUARD_RADIUS - d;
    if (inset > 5 || Math.abs(angleGap(facing, angle)) > GUARD_HALF) return null;
    if (inset < 1.8) return [PALADIN_LIGHT, 225];
    return (x + y) % 2 ? [PALADIN_COLOR, Math.round(150 - inset * 22)] : null;
  });
}

/** 모양 하나의 창과 빛줄기 */
function bakeShape(page, shape) {
  const { reach, half } = LANCE_SHAPES[shape];
  const isPaladin = shape === PALADIN;
  const build = isPaladin ? buildPaladinLance : buildLance;
  return {
    pole: page.turning(1, () => build(LENGTHS[shape], half), LANCE_DIRS),
    streak: page.painted(groundBox(Math.ceil(Math.hypot(reach / 2, half)) + 1), LANCE_DIRS, (atlas, group, d) => {
      drawStreak(atlas, group, d, LANCE_SHAPES[shape], isPaladin);
    })
  };
}

class LancePainter extends WeaponPainter {
  _art({ shape }) {
    const { sheet } = this.renderer;
    return shape === PALADIN ? sheet.get('paladin-lance') : sheet.get('lance').shapes[shape];
  }

  /** 빛줄기는 창끝이 나간 만큼만 드러난다. 그만큼이 맞는 범위다. 거둘 때는 제자리에서 옅어진다 */
  drawGround(world, unit, stats) {
    const { renderer } = this;
    const { ctx, centerX, centerY, heroX, heroY, k, sheet } = renderer;
    if (stats.guard) {
      renderer.put(sheet.get('paladin-lance').guard, dirIndex(world.angle, LANCE_DIRS), centerX, centerY);
    }
    if (unit.age < 0) return;
    const { reach } = LANCE_SHAPES[stats.shape];
    const { streak } = this._art(stats);
    const tip = unit.isBack ? reach * 1.2 : reach * unit.ratio;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, tip * k, tip * TILT * k, 0, 0, TAU);
    ctx.clip();
    if (unit.isBack) ctx.globalAlpha = unit.ratio;
    for (let p = 0; p < unit.prongs; p++) {
      const dir = unit.prongDir(p);
      const angle = (dir / LANCE_DIRS) * TAU;
      renderer.put(
        streak, dir,
        renderer.screenX(heroX + (Math.cos(angle) * reach) / 2), renderer.screenY(heroY + (Math.sin(angle) * reach) / 2)
      );
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** 창의 한가운데가 주인공에서 떨어진 거리. 다 뻗으면 창끝이 판정의 끝에 닿는다 */
  _middle(unit, { shape }) {
    const half = LENGTHS[shape] / 2;
    return half + (LANCE_SHAPES[shape].reach - half * 2) * unit.ratio;
  }

  queueItems(world, unit, stats) {
    if (unit.age < 0) return;
    const { heroX, heroY } = this.renderer;
    const middle = this._middle(unit, stats);
    for (let p = 0; p < unit.prongs; p++) {
      const angle = (unit.prongDir(p) / LANCE_DIRS) * TAU;
      this.place(p, heroX + Math.cos(angle) * middle, heroY + Math.sin(angle) * middle);
    }
  }

  drawItem(world, unit, stats, p, y) {
    const { renderer } = this;
    const dir = unit.prongDir(p);
    const x = renderer.heroX + Math.cos((dir / LANCE_DIRS) * TAU) * this._middle(unit, stats);
    renderer.put(this._art(stats).pole, dir, renderer.screenX(x), y - LIFT * renderer.k);
  }
}

export const lanceArt = {
  id: LANCE,
  icon: [
    '.........aaa',
    '........abba',
    '.......abba.',
    '......cbba..',
    '......ccc...',
    '.....dcc....',
    '....dd......',
    '...cd.......',
    '..dd........',
    '.dd.........',
    'cd..........',
    'c...........'
  ],
  palette: { a: '#f0f8ff', b: '#a9bce0', c: '#ffcc48', d: '#6a86e0' },
  evolutionIcon: [
    '..........aa',
    '........aaba',
    '.......abba.',
    '......acba..',
    '..c..abca...',
    '..cc.bba....',
    '..ccccb.....',
    '...cccc.....',
    '....cccc....',
    '..dd..ccc...',
    '.dd.........',
    'dd..........'
  ],
  evolutionPalette: { a: '#ffffff', b: '#f0dfb4', c: '#ffc23c', d: '#9c6a44' },
  evolveShards: [SHARD_COLORS.indexOf(C.lanceGlow), 2],
  pages: {
    lance: (page) => ({ shapes: LANCE_SHAPES.slice(0, PALADIN).map((_, shape) => bakeShape(page, shape)) })
  },
  evolvedPages: {
    'paladin-lance': (page) => ({
      ...bakeShape(page, PALADIN),
      guard: page.painted(groundBox(GUARD_RADIUS), LANCE_DIRS, drawGuard)
    })
  },
  maxItems: MAX_PRONGS,
  Painter: LancePainter
};
