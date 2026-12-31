/**
 * 도트 서바이벌 - 통통 버섯공과 버섯 대행진 그림
 *
 * 버섯 갓의 반지름이 판정 원(logic/weapons/puffball.js)과 같다. 통통 뛰는 것은 그림뿐이고, 판정은 그림자가 있는 자리다.
 */

import { C, SHARD_COLORS, VoxelModel } from '../../logic/models.js';
import { PUFFBALL } from '../../logic/ids.js';
import { PUFF_RADII, SPORE_RADIUS, MAX_PUFFS, MAX_SPORES, SPORE_TINTS } from '../../logic/weapons/puffball.js';
import { TILT, dirIndex } from '../sprite-bake.js';
import { shadowGroup } from '../ground-sprites.js';
import { WeaponPainter, SHOT_DIRS, lerp } from './painter.js';

const HOP_RATE = 9;               // 통통 뛰는 빠르기(라디안/초). 반 바퀴가 한 번이다
const HOP_HEIGHT = 11;
const SQUASH_AT = 0.3;            // 바닥에 이만큼 가까우면 눌린 모습이다
const FRAMES = 2;                 // 보통, 눌림
const SHADOW_SCALE = 0.8;
const KING = PUFF_RADII.length - 1; // 크기 번호가 이것이면 버섯 대행진이다
const SPORE_CAPS = [C.sporeMint, C.sporeGold, C.sporePink];

/** 얼굴이 있는 동글동글한 버섯. 갓이 둥글고 넓어 공처럼 보인다. isSquashed면 납작하게 눌린다 */
function buildPuff(radius, cap, spot, isSquashed, hasCrown = false) {
  const tall = isSquashed ? 0.72 : 1;
  const stem = Math.max(2, Math.round(radius * 0.74 * tall));
  const dome = Math.max(3, Math.round(radius * 0.88 * tall));
  const m = new VoxelModel(radius, stem + dome + 4);
  const stemR = radius * (isSquashed ? 0.72 : 0.62);
  m.fill(-radius, radius, -radius, radius, 0, stem, (x, y, z) => (
    x * x + y * y <= (stemR - (z === 0 ? 0.7 : 0)) ** 2 ? C.puffStem : 0
  ));
  for (let z = 0; z <= dome; z++) {
    const edge = radius * Math.sqrt(1 - (z / (dome + 0.6)) ** 2);
    m.fill(-radius, radius, -radius, radius, stem + z, stem + z, (x, y) => (x * x + y * y <= edge * edge ? cap : 0));
  }
  // 갓의 둘레에 다섯, 꼭대기에 하나 찍힌 점
  const size = Math.max(1.2, radius * 0.24);
  const dot = (cx, cy, cz) => m.blob(cx, cy, cz, size + 0.4, size + 0.4, size + 0.4, (x, y, z) => (
    m.get(x, y, z) === cap ? spot : 0
  ));
  for (let n = 0; n < 5; n++) {
    const a = (n / 5) * Math.PI * 2 + 0.6;
    dot(Math.cos(a) * radius * 0.82, Math.sin(a) * radius * 0.82, stem + dome * 0.42);
  }
  if (hasCrown) {
    const r = radius * 0.4;
    const base = stem + dome - 1;
    m.fill(-r, r, -r, r, base, base + 3, (x, y, z) => {
      const d = Math.hypot(x, y);
      if (d > r + 0.3 || d < r - 1.3) return 0;
      return z > base + 1 && (x + y) % 2 ? 0 : C.gold;
    });
  } else {
    dot(0, 0, stem + dome);
  }
  // 얼굴
  const eye = Math.max(1, Math.round(radius * 0.28));
  const high = Math.max(1, stem - (radius > 7 ? 2 : 1));
  [-eye, eye].forEach((x) => {
    for (let z = high - (radius > 7 ? 2 : 1); z <= high; z++) m.paintFront(x, z, C.eye);
    if (radius > 7) m.paintFront(x + Math.sign(x) * 2, high - 2, C.blush);
  });
  return m;
}

const puffGroup = (page, radius, cap, spot, hasCrown) => page.turning(
  FRAMES, (frame) => buildPuff(radius, cap, spot, frame === 1, hasCrown), SHOT_DIRS
);

const shadowOf = (page, radii) => shadowGroup(
  page, radii.map((radius) => [radius * SHADOW_SCALE, radius * SHADOW_SCALE * TILT])
);

class PuffballPainter extends WeaponPainter {
  queueItems(world, { balls, spores }, { shape }, alpha) {
    const { sheet } = this.renderer;
    if (shape === KING) {
      const { shadow } = sheet.get('puff-parade');
      this._placeAll(balls, 0, shadow, 0, alpha);
      this._placeAll(spores, MAX_PUFFS, shadow, 1, alpha);
    } else {
      this._placeAll(balls, 0, sheet.get('puffball').shadow, shape, alpha);
    }
  }

  _placeAll(pool, first, shadow, index, alpha) {
    for (let i = 0; i < pool.count; i++) {
      this.place(first + i, lerp(pool.px[i], pool.x[i], alpha), lerp(pool.py[i], pool.y[i], alpha), shadow, index);
    }
  }

  drawItem(world, { balls, spores }, { shape }, item, y, alpha) {
    const { renderer } = this;
    const { sheet } = renderer;
    const isSpore = item >= MAX_PUFFS;
    const pool = isSpore ? spores : balls;
    const i = isSpore ? item - MAX_PUFFS : item;
    let group;
    if (isSpore) group = sheet.get('puff-parade').spores[pool.tint[i]];
    else group = shape === KING ? sheet.get('puff-parade').king : sheet.get('puffball').balls[shape];
    const high = Math.abs(Math.sin(pool.age[i] * HOP_RATE + 0.6));
    const frame = high < SQUASH_AT ? 1 : 0;
    renderer.put(
      group, frame * SHOT_DIRS + dirIndex(pool.angle[i], SHOT_DIRS),
      renderer.screenX(lerp(pool.px[i], pool.x[i], alpha)), y - Math.round(high * HOP_HEIGHT * renderer.k)
    );
  }
}

export const puffballArt = {
  id: PUFFBALL,
  icon: [
    '....aaaa....',
    '..aabbaaaa..',
    '.aaabbaabba.',
    '.aaaaaaabba.',
    'abbaaaaaaaaa',
    'abbaabbaaaba',
    'aaaaabbaaaaa',
    '.aaaaaaaaaa.',
    '...cccccc...',
    '...cdccdc...',
    '...cccccc...',
    '....cccc....'
  ],
  palette: { a: '#f05850', b: '#fffaec', c: '#ffe8cc', d: '#2c1c42' },
  evolutionIcon: [
    '...e.ee.e...',
    '...eeeeee...',
    '..aaaaaaaa..',
    '.aabbaabbaa.',
    '.aabbaabbaa.',
    'aaaaaaaaaaaa',
    '.aaaaaaaaaa.',
    '...cdccdc...',
    '.f.cccccc.g.',
    'fff.cccc.ggg',
    '.c........c.',
    '.c........c.'
  ],
  evolutionPalette: {
    a: '#9660e2', b: '#ffd860', c: '#ffe8cc', d: '#2c1c42', e: '#ffcc48', f: '#68deb2', g: '#ff8eba'
  },
  evolveShards: [SHARD_COLORS.indexOf(C.sporeMint), 3],
  effect: { amount: 14, power: 110, color: SHARD_COLORS.indexOf(C.sporeMint), colors: 3, lift: 1 }, // 피했을 때
  pages: {
    puffball: (page) => ({
      balls: PUFF_RADII.slice(0, KING).map((radius) => puffGroup(page, radius, C.puffCap, C.puffSpot)),
      shadow: shadowOf(page, PUFF_RADII.slice(0, KING))
    })
  },
  evolvedPages: {
    'puff-parade': (page) => ({
      king: puffGroup(page, PUFF_RADII[KING], C.puffKing, C.puffKingSpot, true),
      spores: SPORE_CAPS.slice(0, SPORE_TINTS).map((cap) => puffGroup(page, SPORE_RADIUS, cap, C.puffSpot)),
      shadow: shadowOf(page, [PUFF_RADII[KING], SPORE_RADIUS])
    })
  },
  maxItems: MAX_PUFFS + MAX_SPORES,
  Painter: PuffballPainter
};
