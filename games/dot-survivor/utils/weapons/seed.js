/**
 * 도트 서바이벌 - 씨앗 폭탄과 서리 씨앗 그림
 *
 * 씨앗의 반지름은 밟는 범위와, 터진 자리의 바깥 끝은 터지는 범위(logic/weapons/seed.js)와 같다.
 */

import { C, SHARD_COLORS, VoxelModel } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { SEED } from '../../logic/ids.js';
import {
  SEED_RADIUS, SEED_BLAST_RADII, FROST_SEED, MAX_SEEDS, SEED_BLAST_TIME, SEED_ARM_TIME, SEED_LIFE
} from '../../logic/weapons/seed.js';
import { TILT } from '../sprite-bake.js';
import { groundBox, paintDisc, shadowGroup } from '../ground-sprites.js';
import { WeaponPainter, frameOf } from './painter.js';

const DIRS = 8;
const DROP_HEIGHT = 9;            // 주인공의 손에서 떨어지는 높이(도트)
const WOBBLE = 3;                 // 까딱이는 빠르기(1초에 넘기는 장면 수)
const BLINK_TIME = 1.2;           // 시들기 전에 깜빡이는 시간
const BLAST_FRAMES = 3;

const SPROUT = [206, 248, 128];
const LEAF = [120, 206, 92];
const POLLEN = [255, 238, 150];
const ICE_LIGHT = [240, 253, 255];
const ICE_BLUES = [[178, 228, 255], [116, 188, 250]];

/** 도토리처럼 생긴 씨앗. 갓 위로 빛나는 떡잎 두 장이 나와 있다 */
function buildSeed(radius) {
  const m = new VoxelModel(radius, 13);
  m.blob(0, 0, 3, radius, radius, 4, C.seedShell);
  m.fill(-radius, radius, -radius, radius, 5, 7, (x, y, z) => {
    const r = radius - (z - 5) * 1.2;
    if (x * x + y * y > r * r) return 0;
    return (x + y + z) % 3 ? C.seedCap : C.seedShell;
  });
  m.fill(0, 0, 0, 0, 8, 10, C.seedSprout);
  [-1, 1].forEach((side) => {
    m.fill(side, side * 3, 0, 1, 10, 10, C.seedSprout);
    m.fill(side * 2, side * 3, 0, 1, 11, 11, C.seedSprout);
  });
  return m;
}

/** 서리 씨앗. 여섯 모로 깎인 얼음 봉오리가 벌어져 속이 빛난다 */
function buildFrostSeed(radius) {
  const m = new VoxelModel(radius, 12);
  m.fill(-radius, radius, -radius, radius, 0, 10, (x, y, z) => {
    const angle = Math.atan2(y, x);
    const petal = 0.8 + 0.2 * Math.cos(angle * 6);
    const wide = z < 5 ? 0.6 + z * 0.1 : 1.05 - (z - 5) * 0.11;
    const edge = radius * petal * Math.min(1, wide) + 0.3;
    const d = Math.hypot(x, y);
    if (d > edge) return 0;
    if (z > 6 && d < edge - 1.6) return z < 9 ? C.frostSeedCore : 0;
    return petal > 0.93 ? C.iceEdge : C.frostSeed;
  });
  return m;
}

/** 씨앗이 터진 자리. 떡잎 여덟 장이 밖으로 밀려 나간다. 바깥 테두리는 늘 판정 반지름과 같다 */
function drawBurst(atlas, group, index, radius, frame) {
  const front = [0.6, 0.86, 1][frame];
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 1.8) return [frame ? SPROUT : POLLEN, 215 - frame * 50];
    const side = Math.abs(((((angle + Math.PI) / TAU) * 8) % 1) - 0.5) * 2; // 잎 한가운데가 0
    const along = (t - front + 0.55) / 0.55;
    if (along > 0 && along < 1 && side < Math.sin(along * Math.PI) * 0.85) {
      return side < 0.12 ? [POLLEN, 225 - frame * 50] : [along > 0.5 ? SPROUT : LEAF, 195 - frame * 45];
    }
    if (!frame && t < 0.3) return [POLLEN, 220];
    return (x + y) % 2 ? [LEAF, 72 - frame * 18] : null;
  });
}

/** 서리 씨앗이 터진 자리. 여섯 갈래 눈꽃이 끝까지 뻗는다 */
function drawFrostBurst(atlas, group, index, radius, frame) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 2) return [ICE_LIGHT, 230 - frame * 50];
    const part = TAU / 6;
    const from = angle - Math.round(angle / part) * part;
    const side = Math.abs(d * Math.sin(from));
    const along = d * Math.cos(from);
    const isBranch = [0.36, 0.6, 0.82].some((at) => {
      const out = along - at * radius;
      return out > 0 && out < radius * 0.2 && Math.abs(side - out) < 1.2;
    });
    if (t < [0.7, 0.92, 0.98][frame] && (side < 1.5 || isBranch)) return [ICE_LIGHT, 235 - frame * 45];
    if (t < 0.24 && !frame) return [ICE_LIGHT, 215];
    return (x + y) % 2 ? [ICE_BLUES[t < 0.6 ? 0 : 1], 92 - frame * 22] : null;
  });
}

const shadowOf = (page) => shadowGroup(page, [[SEED_RADIUS, SEED_RADIUS * TILT]]);

class SeedPainter extends WeaponPainter {
  _page(isFrost) {
    return this.renderer.sheet.get(isFrost ? 'frost-seed' : 'seed');
  }

  drawGround(world, { blasts: { marks } }) {
    const { renderer } = this;
    for (let i = 0; i < marks.count; i++) {
      const isFrost = marks.shape[i] === FROST_SEED;
      renderer.put(
        this._page(isFrost).blast,
        (isFrost ? 0 : marks.shape[i] * BLAST_FRAMES) + frameOf(marks.left[i], SEED_BLAST_TIME, BLAST_FRAMES),
        renderer.screenX(marks.x[i]), renderer.screenY(marks.y[i])
      );
    }
  }

  queueItems(world, { seeds }, { shape }) {
    const { shadow } = this._page(shape === FROST_SEED);
    for (let i = 0; i < seeds.count; i++) this.place(i, seeds.x[i], seeds.y[i], shadow);
  }

  drawItem(world, { seeds }, { shape }, i, y) {
    const { renderer } = this;
    const age = seeds.age[i];
    if (age > SEED_LIFE - BLINK_TIME && Math.floor(age * 10) % 2) return;
    const lift = Math.max(0, 1 - age / SEED_ARM_TIME) * DROP_HEIGHT;
    renderer.put(
      this._page(shape === FROST_SEED).seed, Math.floor(renderer.clock * WOBBLE + i) % DIRS,
      renderer.screenX(seeds.x[i]), y - Math.round(lift * renderer.k)
    );
  }
}

export const seedArt = {
  id: SEED,
  icon: [
    '.aa......aa.',
    'aaaa.aa.aaaa',
    '.aaaaaaaaaa.',
    '....aaaa....',
    '.....aa.....',
    '..cccccccc..',
    '.cdccdccdcc.',
    '.cccccccccc.',
    '.bbebbbbbbb.',
    '..bebbbbbb..',
    '..bbbbbbbb..',
    '....bbbb....'
  ],
  palette: { a: '#9eea5c', b: '#c4864c', c: '#7a5036', d: '#a87048', e: '#f0c088' },
  evolutionIcon: [
    '.....aa.....',
    '.b...aa...b.',
    '..b.abba.b..',
    '...abccba...',
    '..abceecba..',
    'aabceeeecbaa',
    'aabceeeecbaa',
    '..abceecba..',
    '...abccba...',
    '..b.abba.b..',
    '.b...aa...b.',
    '.....aa.....'
  ],
  evolutionPalette: { a: '#eafbff', b: '#96d6ff', c: '#5a9cec', e: '#ffffff' },
  evolveShards: [SHARD_COLORS.indexOf(C.frostSeed), 2],
  effect: { amount: 6, power: 85, color: SHARD_COLORS.indexOf(C.seedSprout), colors: 2, lift: 0.9 }, // 터질 때
  pages: {
    seed: (page) => ({
      seed: page.turning(1, () => buildSeed(SEED_RADIUS), DIRS),
      shadow: shadowOf(page),
      blast: page.painted(
        groundBox(Math.max(...SEED_BLAST_RADII.slice(0, FROST_SEED))), FROST_SEED * BLAST_FRAMES,
        (atlas, group, i) => {
          drawBurst(atlas, group, i, SEED_BLAST_RADII[Math.floor(i / BLAST_FRAMES)], i % BLAST_FRAMES);
        }
      )
    })
  },
  evolvedPages: {
    'frost-seed': (page) => ({
      seed: page.turning(1, () => buildFrostSeed(SEED_RADIUS), DIRS),
      shadow: shadowOf(page),
      blast: page.painted(groundBox(SEED_BLAST_RADII[FROST_SEED]), BLAST_FRAMES, (atlas, group, i) => {
        drawFrostBurst(atlas, group, i, SEED_BLAST_RADII[FROST_SEED], i);
      })
    })
  },
  maxItems: MAX_SEEDS,
  Painter: SeedPainter
};
