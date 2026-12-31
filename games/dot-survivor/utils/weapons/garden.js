/**
 * 도트 서바이벌 - 반짝이 꽃밭과 장미 미궁 그림
 *
 * 바닥에는 옅은 꽃잎 무늬만 깔고, 그 위에 작은 꽃을 세워 적과 앞뒤로 어우러지게 한다. 바닥 무늬의 끝이 판정 범위
 * (logic/weapons/garden.js)와 같다. 장미 미궁의 붉은색은 꽃에만 써서, 바닥이 붉게 차는 보스의 예고와 헷갈리지 않는다.
 */

import { C, SHARD_COLORS, VoxelModel, hash3 } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { GARDEN } from '../../logic/ids.js';
import { GARDEN_RADII, ROSE, MAX_GARDENS, GARDEN_OPEN_TIME } from '../../logic/weapons/garden.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter } from './painter.js';

const FLOWER_COUNTS = [6, 8, 10, 8]; // 꽃밭의 크기마다 서 있는 꽃의 수. 마지막이 장미
const MAX_FLOWERS = Math.max(...FLOWER_COUNTS);
const FLOWER_COLORS = [C.gardenPink, C.gardenYellow, C.gardenSky];
const FLOWER_KINDS = FLOWER_COLORS.length * 2;
const ROSE_TURNS = 4;             // 같은 덤불도 돌려 놓아 달라 보이게 한다
const ROSE_KINDS = ROSE_TURNS * 2;
const FADE_TIME = 0.6;            // 지기 전에 옅어지는 시간
const WALLS = [0.93, 0.6, 0.27];  // 미궁의 덤불이 선 자리. 장미밭의 반지름이 1이다
const WALL_GAPS = [0.6, 2.6, 4.7]; // 덤불이 끊긴 길목의 방향(라디안)

const PETALS = [[255, 176, 218], [255, 236, 150], [186, 220, 255]];
const LEAF = [150, 222, 132];
const VINE = [70, 132, 72];
const VINE_LIGHT = [122, 178, 88];
const THORN = [250, 236, 196];
const ROSE_PETAL = [255, 128, 156];

/** 앞을 보고 선 꽃 한 송이. 색마다 키가 작은 것과 큰 것이 있다. 돌리지 않고 구우므로 모형의 x가 화면의 앞쪽이다 */
function buildFlower(variant) {
  const color = FLOWER_COLORS[variant % FLOWER_COLORS.length];
  const cz = variant < FLOWER_COLORS.length ? 5 : 8;
  const m = new VoxelModel(4, cz + 4, true);
  m.fill(0, 0, 0, 0, 0, cz, C.gardenLeaf);
  m.fill(0, 0, 1, 2, 1, 1, C.gardenLeaf);
  m.fill(0, 0, -2, -1, 2, 2, C.gardenLeaf);
  m.fill(0, 1, -3, 3, cz - 3, cz + 3, (x, y, z) => {
    const d = Math.hypot(y, z - cz);
    if (d < 1.1) return color === C.gardenYellow ? C.gardenPink : C.gardenYellow;
    // 꽃잎 네 장이 엇갈려 벌어진다
    return d < 3.3 && (Math.abs(y) !== Math.abs(z - cz) || d < 1.5) ? color : 0;
  });
  return m;
}

/** 가시 돋친 장미 덤불. 얽힌 줄기 위에 장미가 핀다. variant가 1이면 꽃이 둘이다 */
function buildRose(variant) {
  const m = new VoxelModel(6, 13);
  m.blob(0, 0, 2, 5, 4.4, 3.6, (x, y, z) => {
    const n = hash3(x + 9, y + variant * 7, z);
    if (n < 0.24) return 0;
    return n > 0.68 ? C.vineLight : C.roseVine;
  });
  [[5, 1, 3], [-5, 0, 2], [2, 4, 2], [-3, -4, 4], [3, -3, 5], [-2, 4, 4]].forEach(([x, y, z]) => {
    m.set(x, y, z, C.thornTip);
  });
  const heads = variant ? [[-3, 1, 6, 2.2], [3, -1, 8, 2.6]] : [[0, 0, 8, 3]];
  heads.forEach(([cx, cy, cz, r]) => {
    m.fill(cx, cx, cy, cy, 2, cz, C.roseVine);
    m.blob(cx, cy, cz, r, r, r * 0.9, (x, y, z) => (
      (Math.round(Math.atan2(y - cy, x - cx) * 1.4) + z) % 2 || z > cz + r * 0.6 ? C.roseLight : C.roseRed
    ));
  });
  return m;
}

/** 꽃밭의 바닥. 흩어진 꽃잎과, 끝을 두른 작은 꽃잎 띠뿐이라 아래가 비쳐 보인다 */
function drawGarden(atlas, group, index, radius) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const inset = radius - d;
    const turn = ((angle + Math.PI) / TAU) * Math.round(radius * 0.9);
    if (inset < 2) return turn % 1 < 0.6 ? [PETALS[Math.floor(turn) % PETALS.length], 205] : [LEAF, 90];
    const petal = hash3(x >> 1, y, index + 3);
    if (petal > 0.93) return [PETALS[Math.floor(petal * 1000) % PETALS.length], 150];
    return (x + y) % 2 ? [LEAF, 62 - Math.round((inset / radius) * 26)] : [LEAF, 18];
  });
}

/** 장미 미궁의 바닥. 세 겹의 가시덩굴이 길목마다 끊겨 있다 */
function drawMaze(atlas, group, index, radius) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    if (radius - d < 1.3) return [THORN, 120];
    for (let n = 0; n < WALLS.length; n++) {
      const at = WALLS[n] * radius;
      const gap = Math.abs(((angle - WALL_GAPS[n]) % TAU + TAU * 1.5) % TAU - Math.PI);
      if (gap * at < 6) continue;
      const wave = Math.sin(angle * Math.round(at * 0.55)) * 1.3; // 두 줄기가 꼬인다
      if (Math.abs(d - at - wave) < 0.9) return [VINE_LIGHT, 200];
      if (Math.abs(d - at + wave) < 0.9) return [VINE, 210];
      if (Math.abs(d - at) < 3.2 && hash3(x, y, 5) > 0.88) return [THORN, 190];
    }
    const petal = hash3(x >> 1, y, 11);
    if (petal > 0.955) return [ROSE_PETAL, 140];
    return (x + y) % 2 ? [VINE, 52] : null;
  });
}

/** n번 꽃이 선 자리 [옆으로, 앞으로]. 꽃밭은 고르게 흩어지고, 장미는 덤불을 따라 선다 */
function flowerSpot(shape, n) {
  const radius = GARDEN_RADII[shape];
  if (shape !== ROSE) {
    const angle = n * 2.4 + shape;
    const away = radius * 0.88 * Math.sqrt((n + 0.6) / FLOWER_COUNTS[shape]);
    return [Math.cos(angle) * away, Math.sin(angle) * away];
  }
  const isOuter = n < 6;
  const angle = isOuter ? WALL_GAPS[0] + ((n + 1) / 7) * TAU : WALL_GAPS[1] + ((n - 5) / 3) * TAU;
  const away = radius * (isOuter ? WALLS[0] - 0.05 : WALLS[1]);
  return [Math.cos(angle) * away, Math.sin(angle) * away];
}

const SPOTS = GARDEN_RADII.map((radius, shape) => (
  Array.from({ length: FLOWER_COUNTS[shape] }, (_, n) => flowerSpot(shape, n))
));

class GardenPainter extends WeaponPainter {
  /** 피어날 때 서서히 나타나고 지기 전에 옅어진다 */
  _alpha({ age, life }, g) {
    return Math.max(0, Math.min(1, age[g] / GARDEN_OPEN_TIME, (life[g] - age[g]) / FADE_TIME));
  }

  drawGround(world, { gardens }) {
    const { renderer } = this;
    const { sheet, ctx } = renderer;
    for (let g = 0; g < gardens.count; g++) {
      const shape = gardens.shape[g];
      const isRose = shape === ROSE;
      ctx.globalAlpha = this._alpha(gardens, g);
      renderer.put(
        isRose ? sheet.get('rose-maze').ground : sheet.get('garden').ground, isRose ? 0 : shape,
        renderer.screenX(gardens.x[g]), renderer.screenY(gardens.y[g])
      );
    }
    ctx.globalAlpha = 1;
  }

  queueItems(world, { gardens }) {
    for (let g = 0; g < gardens.count; g++) {
      const spots = SPOTS[gardens.shape[g]];
      for (let n = 0; n < spots.length; n++) this.place(g * MAX_FLOWERS + n, 0, gardens.y[g] + spots[n][1]);
    }
  }

  drawItem(world, { gardens }, stats, item, y) {
    const { renderer } = this;
    const { sheet, ctx } = renderer;
    const g = Math.floor(item / MAX_FLOWERS);
    const n = item % MAX_FLOWERS;
    const shape = gardens.shape[g];
    const isRose = shape === ROSE;
    const group = isRose ? sheet.get('rose-maze').flower : sheet.get('garden').flower;
    ctx.globalAlpha = this._alpha(gardens, g);
    renderer.put(
      group, (n * 5) % (isRose ? ROSE_KINDS : FLOWER_KINDS), renderer.screenX(gardens.x[g] + SPOTS[shape][n][0]), y
    );
    ctx.globalAlpha = 1;
  }
}

export const gardenArt = {
  id: GARDEN,
  icon: [
    '...aa.......',
    '..abba......',
    '..abba..cc..',
    '...aa..cbbc.',
    '....g..cbbc.',
    '.dd.g...cc..',
    'dbbdg..g....',
    'dbbd.g.g.aa.',
    '.dd..ggggbba',
    '..g.ggg.abba',
    '..gggg.g.aa.',
    'gggggggggggg'
  ],
  palette: { a: '#ffa0d2', b: '#fffaf0', c: '#ffe474', d: '#aad4ff', g: '#70cc6c' },
  evolutionIcon: [
    '...aaaaa....',
    '..abbabba.v.',
    'v.abaaaba.vt',
    '.vaababaav..',
    'tv.abbba..v.',
    '.v..aaa..tv.',
    '..v..v..v...',
    't.vv.v.v..t.',
    '..t.vvvv.v..',
    '.vv..v..v.t.',
    'v..vvvvv....',
    '.t...v...v..'
  ],
  evolutionPalette: { a: '#e22854', b: '#ff748e', v: '#5a9a52', t: '#faecc4' },
  evolveShards: [SHARD_COLORS.indexOf(C.roseRed), 3],
  pages: {
    garden: (page) => ({
      ground: page.painted(groundBox(Math.max(...GARDEN_RADII.slice(0, ROSE))), ROSE, (atlas, group, i) => {
        drawGarden(atlas, group, i, GARDEN_RADII[i]);
      }),
      flower: page.turning(FLOWER_KINDS, buildFlower, 1)
    })
  },
  evolvedPages: {
    'rose-maze': (page) => ({
      ground: page.painted(groundBox(GARDEN_RADII[ROSE]), 1, (atlas, group) => {
        drawMaze(atlas, group, 0, GARDEN_RADII[ROSE]);
      }),
      flower: page.turning(ROSE_KINDS / ROSE_TURNS, buildRose, ROSE_TURNS)
    })
  },
  maxItems: MAX_GARDENS * MAX_FLOWERS,
  Painter: GardenPainter
};
