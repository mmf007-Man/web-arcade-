/**
 * 도트 서바이벌 - 용사의 대검과 거인의 대검 그림
 *
 * 칼끝과 부채꼴의 바깥 끝이 판정 범위(logic/weapons/sword.js)와 같다.
 */

import { C, VoxelModel } from '../../logic/models.js';
import { TAU, angleGap } from '../../logic/constants.js';
import { SWORD } from '../../logic/ids.js';
import { SWORD_RADII, SWORD_SHAPES, SWORD_DIRS } from '../../logic/weapons/sword.js';
import { dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter } from './painter.js';

const LIFT = 7;                   // 칼을 든 높이(도트)
const GIANT = SWORD_RADII.length - 1; // 크기 번호가 이것이면 거인의 대검이다
const SWORD_START = 9;            // 주인공 몸통을 가리지 않게 칼자루가 시작하는 거리
const ARC_LIGHT = [255, 250, 226];
const ARC_COLOR = [150, 214, 255];
const GIANT_LIGHT = [255, 246, 196];
const GIANT_COLOR = [255, 176, 84];

/** 용사의 대검. 주인공을 가운데 두고 앞으로 뻗으며, 칼끝이 판정 반지름과 같다 */
function buildSword(radius) {
  const m = new VoxelModel(radius, 6);
  const guard = SWORD_START + 7;
  const tip = radius - 7;         // 여기부터 뾰족해진다
  m.fill(-1, 1, SWORD_START, guard, 1, 3, (x, y) => (y % 3 === 0 ? C.gold : C.grip));
  m.fill(-1, 1, SWORD_START - 1, SWORD_START, 1, 3, C.gold);
  m.fill(-6, 6, guard, guard + 2, 1, 4, (x) => (Math.abs(x) > 4 ? C.capeTrim : C.gold));
  m.fill(-1, 1, guard, guard + 2, 5, 5, C.orb);
  m.fill(-4, 4, guard + 3, radius, 1, 4, (x, y, z) => {
    const half = y > tip ? 4 * ((radius - y) / (radius - tip)) : 4;
    const wide = Math.abs(x);
    if (wide > half) return 0;
    // 가운데가 두툼하고 날은 얇다
    if (wide >= half - 1) return z === 2 || z === 3 ? C.steelEdge : 0;
    if (z === 4) return wide < 1 ? C.steelDark : 0;
    return C.steel;
  });
  return m;
}

/** 거인의 대검. 폭이 넓은 바위빛 칼날 한가운데에 룬이 빛난다. 칼끝이 판정 반지름과 같다 */
function buildGiantSword(radius) {
  const m = new VoxelModel(radius, 8);
  const guard = 18;
  const tip = radius - 13;        // 여기부터 뾰족해진다
  m.fill(-1, 1, 9, guard, 2, 4, (x, y) => (y % 3 === 0 ? C.gold : C.grip));
  m.fill(-2, 2, 7, 9, 1, 5, C.gold);
  m.fill(-11, 11, guard, guard + 3, 1, 5, (x, y) => {
    // 양 끝이 앞으로 휜 날밑
    if (Math.abs(x) > 7 && y === guard) return 0;
    return Math.abs(x) > 8 ? C.capeTrim : C.gold;
  });
  m.fill(-2, 2, guard, guard + 3, 6, 6, C.titanRune);
  m.fill(-9, 9, guard + 4, radius, 1, 6, (x, y, z) => {
    const half = y > tip ? 9 * ((radius - y) / (radius - tip)) : 9 - ((y - guard) % 12 === 0 ? 1 : 0);
    const wide = Math.abs(x);
    if (wide > half) return 0;
    if (wide >= half - 1) return z === 3 || z === 4 ? C.steelEdge : 0;
    if (wide >= half - 3) return z >= 2 && z <= 5 ? C.titanSteel : 0;
    if (z < 6) return C.titanSteel;
    // 윗면 한가운데의 홈에 룬이 새겨져 있다
    if (wide <= 1) return (y - guard) % 9 < 6 ? C.titanRune : C.titanDark;
    return wide <= 3 ? C.titanDark : 0;
  });
  return m;
}

/** 대검이 베는 부채꼴. 바깥 끝과 양옆이 판정 범위와 같다. 거인의 대검은 금빛이다 */
function drawArc(atlas, group, index, radius, half, facing, isGiant) {
  const light = isGiant ? GIANT_LIGHT : ARC_LIGHT;
  const color = isGiant ? GIANT_COLOR : ARC_COLOR;
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    if (Math.abs(angleGap(facing, angle)) > half) return null;
    const inset = radius - d;
    if (inset < 2) return [light, 235];
    if (inset < 5) return [color, 190];
    // 바깥으로 갈수록 진한 칼바람
    const wave = Math.floor(inset / 3) % 2 ? 26 : 0;
    return [color, Math.max(0, Math.round(130 * (d / radius) ** 2) - wave + ((x + y) % 2 ? 14 : 0))];
  });
}


/** 모양 하나의 부채꼴을 방향마다 굽는다 */
function bakeArc(page, { half, size }) {
  const radius = SWORD_RADII[size];
  return page.painted(groundBox(radius), SWORD_DIRS, (atlas, group, d) => {
    drawArc(atlas, group, d, radius, half, (d / SWORD_DIRS) * TAU, size === GIANT);
  });
}

class SwordPainter extends WeaponPainter {
  /** 지금 칼날이 가리키는 각도 */
  _bladeAngle(unit, { shape }) {
    return unit.angle + unit.side * SWORD_SHAPES[shape].half * (unit.ratio * 2 - 1);
  }

  /** 부채꼴은 칼날이 지나간 만큼만 드러난다. 그만큼이 맞는 범위다 */
  drawGround(world, unit, stats) {
    if (unit.age < 0) return;
    const { renderer } = this;
    const { sheet, centerX, centerY } = renderer;
    const { half, size } = SWORD_SHAPES[stats.shape];
    const arc = size === GIANT ? sheet.get('giant-sword').arc : sheet.get('sword').arcs[stats.shape];
    this.clipFan(SWORD_RADII[size], unit.angle - unit.side * half, this._bladeAngle(unit, stats), unit.side < 0, () => {
      renderer.put(arc, unit.dir, centerX, centerY);
    });
  }

  queueItems(world, unit, stats) {
    if (unit.age < 0) return;
    const { heroX, heroY } = this.renderer;
    const { size } = SWORD_SHAPES[stats.shape];
    this.place(0, heroX, heroY + Math.sin(this._bladeAngle(unit, stats)) * SWORD_RADII[size] * 0.5);
  }

  drawItem(world, unit, stats) {
    const { renderer } = this;
    const { size } = SWORD_SHAPES[stats.shape];
    const blade = size === GIANT ? renderer.sheet.get('giant-sword').blade : renderer.sheet.get('sword').blades[size];
    renderer.put(
      blade, dirIndex(this._bladeAngle(unit, stats), SWORD_DIRS), renderer.centerX, renderer.centerY - LIFT * renderer.k
    );
  }
}

export const swordArt = {
  id: SWORD,
  icon: [
    '.........aa.',
    '........aba.',
    '.......aba..',
    '......aba...',
    '.....aba....',
    '....aba.....',
    '.c.aba......',
    '.ccba.......',
    '..cc........',
    '.d.cc.......',
    'dd..........',
    'd...........'
  ],
  palette: { a: '#dce8ff', b: '#8fa8dc', c: '#ffcc48', d: '#9c6a44' },
  evolutionIcon: [
    '........aaaa',
    '.......aabba',
    '......aabeba',
    '.....aabebaa',
    '....aabebaa.',
    '...aabebaa..',
    'c.aabebaa...',
    'ccabebaa....',
    '.ccbbaa.....',
    '..ccca......',
    '.dd.cc......',
    'dd...cc.....'
  ],
  evolutionPalette: { a: '#f4efff', b: '#a893cc', c: '#ffcc48', d: '#9c6a44', e: '#ffb03c' },
  evolveShards: [7, 2],
  pages: {
    sword: (page) => ({
      blades: SWORD_RADII.slice(0, GIANT).map((radius) => page.turning(1, () => buildSword(radius), SWORD_DIRS)),
      arcs: SWORD_SHAPES.filter(({ size }) => size !== GIANT).map((shape) => bakeArc(page, shape))
    })
  },
  evolvedPages: {
    'giant-sword': (page) => ({
      blade: page.turning(1, () => buildGiantSword(SWORD_RADII[GIANT]), SWORD_DIRS),
      arc: bakeArc(page, SWORD_SHAPES.find(({ size }) => size === GIANT))
    })
  },
  maxItems: 1,
  Painter: SwordPainter
};
