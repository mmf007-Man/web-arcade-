/**
 * 도트 서바이벌 - 초승달 부메랑과 눈보라 초승달 그림
 *
 * 초승달의 바깥 둘레가 판정 원(logic/weapons/boomerang.js)과 같다. 춤추는 도끼처럼 기울여 돌려 옆면이 드러난다.
 */

import { C, SHARD_COLORS, VoxelModel, hash3 } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { BOOMERANG, ICE } from '../../logic/ids.js';
import { BOOMERANG_RADII, MAX_BOOMERANGS } from '../../logic/weapons/boomerang.js';
import { TILT, dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc, shadowGroup } from '../ground-sprites.js';
import { DEFENSE_PAGES } from '../defense-art.js';
import { WeaponPainter, lerp } from './painter.js';

const DIRS = 24;
const LIFT = 5;                   // 떠 있는 높이(도트)
const SLOPE = 0.5;                // 모형을 기울이는 정도. 가운데가 이만큼 높이 있다
const TWIRL = 15;                 // 제자리에서 도는 빠르기(라디안/초)
const SHADOW_SCALE = 0.7;
const BLIZZARD = BOOMERANG_RADII.length - 1; // 크기 번호가 이것이면 눈보라 초승달이다
const SNOW_STEPS = [5, 9, 13];    // 눈가루가 흩날리는 자리. 몇 번 앞선 진행의 자리인지
const SNOW_RADIUS = 15;
const SNOW_LIGHT = [248, 254, 255];
const SNOW_COLOR = [176, 226, 255];

/** 초승달 안쪽 끝까지 남은 두께. 0보다 작으면 초승달 밖이다 */
function crescentDepth(x, y, radius, bite, shift) {
  return Math.min(radius - Math.hypot(x, y), Math.hypot(x, y - shift) - bite);
}

/** 초승달 부메랑. 배가 두툼하고 두 끝이 뾰족하며, 손잡이 자리에 금 장식이 있다 */
function buildCrescent(radius) {
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * SLOPE) + 6);
  m.fill(-radius, radius, -radius, radius, 0, 3, (x, y, z) => {
    const depth = crescentDepth(x, y, radius + 0.3, radius * 0.78, radius * 0.52);
    if (depth < 0) return 0;
    const isRim = depth < 1.3;
    if (isRim && (z === 0 || z === 3)) return 0;
    let color = C.crescent;
    if (isRim) color = C.starGoldTip;
    else if (depth > radius * 0.2) color = C.crescentDark;
    if (y < -radius * 0.3 && Math.abs(Math.abs(x) - radius * 0.2) < 1) color = C.gold;
    m.set(x, y, Math.round((y + radius) * SLOPE) + z, color);
    return 0;
  });
  return m;
}

/** 눈보라 초승달. 얼음으로 된 크고 두툼한 초승달이며, 바깥 날에 굵은 고드름이 돋고 배에 얼음 보석이 박혀 있다 */
function buildBlizzard(radius) {
  const m = new VoxelModel(radius, Math.ceil(radius * 2 * SLOPE) + 7);
  m.fill(-radius, radius, -radius, radius, 0, 4, (x, y, z) => {
    const turn = (((Math.atan2(y, x) / TAU) * 11) % 1 + 1) % 1;
    const tooth = Math.abs(turn - 0.5) * 2; // 고드름 끝이 0
    const depth = crescentDepth(x, y, radius + 0.3 - tooth * radius * 0.2, radius * 0.64, radius * 0.46);
    if (depth < 0) return 0;
    const isRim = depth < 1.6;
    if (isRim && (z === 0 || z === 4)) return 0;
    let color = C.blizzard;
    if (isRim) color = C.iceEdge;
    else if (depth > radius * 0.17) color = C.blizzardDeep;
    if (Math.abs(x) + Math.abs(y + radius * 0.42) < radius * 0.17) color = C.crystalLight;
    m.set(x, y, Math.round((y + radius) * SLOPE) + z, color);
    return 0;
  });
  return m;
}

/** 지나간 자리에 흩날리는 눈가루. 판정이 없는 장식이라 옅게 둔다 */
function drawSnow(atlas, group, index) {
  const radius = SNOW_RADIUS - index * 3;
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const chance = hash3(x, y, index + 9);
    if (chance > 0.62 - (d / radius) * 0.45) return null;
    return [chance < 0.12 ? SNOW_LIGHT : SNOW_COLOR, chance < 0.12 ? 220 : 120 - index * 30];
  });
}

const shadowOf = (page, shapes) => shadowGroup(
  page, shapes.map((shape) => [BOOMERANG_RADII[shape] * SHADOW_SCALE, BOOMERANG_RADII[shape] * SHADOW_SCALE * TILT])
);

class BoomerangPainter extends WeaponPainter {
  _group({ shape }) {
    const { sheet } = this.renderer;
    return shape === BLIZZARD ? sheet.get('blizzard') : sheet.get('boomerang');
  }

  /** 눈보라 초승달이 지나온 자리의 눈가루 */
  drawGround(world, { blades }, { shape }) {
    if (shape !== BLIZZARD) return;
    const { renderer } = this;
    const { snow } = renderer.sheet.get('blizzard');
    for (let b = 0; b < blades.count; b++) {
      const dx = blades.x[b] - blades.px[b];
      const dy = blades.y[b] - blades.py[b];
      SNOW_STEPS.forEach((back, n) => {
        renderer.put(snow, n, renderer.screenX(blades.x[b] - dx * back), renderer.screenY(blades.y[b] - dy * back));
      });
    }
  }

  queueItems(world, { blades }, stats, alpha) {
    const { shadow } = this._group(stats);
    const index = stats.shape === BLIZZARD ? 0 : stats.shape;
    for (let b = 0; b < blades.count; b++) {
      this.place(b, lerp(blades.px[b], blades.x[b], alpha), lerp(blades.py[b], blades.y[b], alpha), shadow, index);
    }
  }

  drawItem(world, { blades }, stats, b, y, alpha) {
    const { renderer } = this;
    const { shape } = stats;
    const blade = shape === BLIZZARD ? this._group(stats).blade : this._group(stats).blades[shape];
    const x = lerp(blades.px[b], blades.x[b], alpha);
    const row = y - Math.round((LIFT - BOOMERANG_RADII[shape] * SLOPE) * renderer.k);
    const turn = renderer.clock * TWIRL + b * 1.7;
    renderer.put(blade, dirIndex(turn % TAU, DIRS), renderer.screenX(x), row);
  }
}

export const boomerangArt = {
  id: BOOMERANG,
  icon: [
    '...aaaa.....',
    '....abbaa...',
    '......abba..',
    '.......abba.',
    '.......abcba',
    '........bcba',
    '........bcba',
    '.......abcba',
    '.......abba.',
    '......abba..',
    '....abbaa...',
    '...aaaa.....'
  ],
  palette: { a: '#fffbe0', b: '#ffe08c', c: '#dca45c' },
  evolutionIcon: [
    '..aaaaaa..a.',
    'a..aabbbaa..',
    '.....abcbba.',
    '.a....abcbaa',
    '....a..abcba',
    '..a.....bcba',
    '........bceb',
    '.a..a..abcba',
    '......abcbaa',
    'a....abcbba.',
    '...aabbbaa..',
    '..aaaaaa..a.'
  ],
  evolutionPalette: { a: '#eafbff', b: '#8ad8ff', c: '#5c7ae8', e: '#ffffff' },
  evolveShards: [SHARD_COLORS.indexOf(C.blizzard), 3],
  pages: {
    boomerang: (page) => ({
      blades: BOOMERANG_RADII.slice(0, BLIZZARD).map((radius) => page.turning(1, () => buildCrescent(radius), DIRS)),
      shadow: shadowOf(page, [0, 1, 2])
    })
  },
  evolvedPages: {
    blizzard: (page) => ({
      blade: page.turning(1, () => buildBlizzard(BOOMERANG_RADII[BLIZZARD]), DIRS),
      snow: page.painted(groundBox(SNOW_RADIUS), SNOW_STEPS.length, drawSnow),
      shadow: shadowOf(page, [BLIZZARD])
    }),
    ...DEFENSE_PAGES[ICE]         // 언 적을 감싸는 얼음덩이는 얼음 꽃과 함께 쓴다
  },
  maxItems: MAX_BOOMERANGS,
  Painter: BoomerangPainter
};
