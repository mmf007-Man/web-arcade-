/**
 * 도트 서바이벌 - 스프라이트 시트
 *
 * 층을 쌓는 일은 시작할 때 한 번만 한다. 방향과 장면마다 층을 돌려 쌓은 결과를 그림 한 장으로
 * 합쳐 두고, 게임 중에는 그 그림을 한 번만 옮겨 그린다. 모든 그림이 한 장의 시트에 들어 있어
 * 그리는 동안 이미지를 바꿔 끼울 필요도 없다.
 *
 * 캔버스의 회전 기능을 쓰면 도트 가장자리가 번지므로 픽셀을 직접 계산한다.
 * composeAtlas()까지는 DOM을 쓰지 않아 node에서도 그림을 뽑아 볼 수 있다.
 */

import {
  COLORS, SHARD_COLORS, HERO_FRAMES, SLIME_FRAMES,
  buildHero, buildSlime, buildTree, buildRock, buildGrass
} from '../logic/models.js';
import { BAT_FRAMES, buildBat } from '../logic/bat-model.js';
import { KING_FRAMES, buildKing, buildChest } from '../logic/boss-model.js';
import { GOLEM_FRAMES, buildGolem } from '../logic/golem-model.js';
import {
  STAR_SIZES, buildSword, buildAxe, buildDagger, buildFireball, buildStar, buildBigStar
} from '../logic/gear-models.js';
import {
  PHOENIX_FRAMES, buildGiantSword, buildSaw, buildPhoenix, buildCrystal
} from '../logic/evolution-models.js';
import { TAU, BAT_RADIUS, BOSS_RADIUS } from '../logic/constants.js';
import { SWORD_RADII, SWORD_SHAPES, AXE_RADII, BLAST_RADII, FROST_RADII } from '../logic/gear.js';
import { STORM_RADIUS } from '../logic/evolutions.js';
import { SWORD_DIRS, DAGGER_RADII, FIREBALL_RADII } from '../logic/weapons.js';
import { SLAM_RADIUS } from '../logic/king.js';
import { CHEST_RADIUS } from '../logic/chests.js';
import { TRIAL_RADIUS, TRIAL_KINDS } from '../logic/trials.js';
import { TRIAL_ICONS, TRIAL_COLORS } from './icons.js';
import { composeFloor } from './floor-sprites.js';
import {
  SHELL_BOX, groundBox, drawArc, drawFrost, drawBlast, drawStorm, drawSlam, drawShell
} from './ground-sprites.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
export const TILT = 0.6;          // 비스듬히 내려다보느라 세로가 줄어드는 비율
export const LAYER_RISE = 1;      // 한 층을 쌓을 때마다 위로 올리는 도트 수
export const HERO_DIRS = 32;
export const SLIME_DIRS = 16;
export const BAT_DIRS = 16;
export const BOSS_DIRS = 16;
export const CHEST_DIRS = 16;
export const DECOR_TURNS = 4;     // 같은 장식도 돌려 놓아 달라 보이게 한다
export const AXE_DIRS = 24;
export const SHOT_DIRS = 16;      // 단검과 불덩이
export const STAR_DIRS = 12;
export const BLAST_FRAMES = 3;
export const STORM_FRAMES = 3;

const ATLAS_WIDTH = 2048;

// 빛: 화면의 왼쪽 앞 위에서 비춘다. 방향을 돌리면 밝은 면이 바뀌어 입체감이 산다
const LIGHT = normalize([-0.62, 0.3, 0.72]);
const BASE_SHADE = 0.42;          // 빛을 비스듬히 받는 면의 밝기
const LIGHT_POWER = 0.42;
const THIN_SHADE = 0.6;           // 풀처럼 가는 모형은 면을 따지지 않고 고르게
const TOP_BONUS = 0.16;           // 윗면
const SIDE_CUT = 0.12;            // 옆면
const FOOT_SHADE = 0.12;          // 바닥 쪽 그늘
const FOOT_LAYERS = 6;            // 바닥에서 이 층까지 점점 옅어진다
const CREASE_DEPTH = 4;           // 이만큼 앞뒤로 떨어진 경계에는 그늘 선을 넣는다
const SHADE_STEPS = [0.16, 0.36, 0.56, 0.78]; // 밝기를 다섯 단계로 끊어 도트 그림답게 한다
const DARK_TINT = [38, 22, 84];
const LIGHT_TINT = [255, 246, 206];
const OUTLINE = [30, 20, 52];
const HIT_COLOR = [255, 255, 255];
const HIT_OUTLINE = [255, 176, 176];
const SHADOW_ALPHA = 86;

// 시련의 원
const RING_WIDTH = 3;
const RING_ICON_SCALE = 3.4;      // 바닥에 눕힌 그림의 도트 한 칸 크기
const RING_LIT = [255, 246, 200]; // 차오른 테두리

function normalize(v) {
  const d = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / d, v[1] / d, v[2] / d];
}

const mix = (a, b, t) => Math.round(a + (b - a) * t);

/** 색마다 다섯 단계 밝기. 어두운 쪽은 보랏빛, 밝은 쪽은 노란빛으로 기울인다 */
const RAMPS = COLORS.map(([r, g, b, isGlow]) => {
  const tone = (tint, t) => [mix(r, tint[0], t), mix(g, tint[1], t), mix(b, tint[2], t)];
  if (isGlow) return Array.from({ length: 5 }, () => [r, g, b]);
  return [tone(DARK_TINT, 0.56), tone(DARK_TINT, 0.33), tone(DARK_TINT, 0.12), [r, g, b], tone(LIGHT_TINT, 0.34)];
});

/** 칸마다 바깥을 향하는 방향. 주변이 비어 있는 쪽을 더해서 구한다 */
function computeNormals(model) {
  const { half, size, height, data } = model;
  const normals = new Float32Array(data.length * 3);
  // 둘레 칸까지의 번호 차이와 방향. 상자 가장자리에서 먼 칸은 이것으로 바로 찾아 훨씬 빠르다
  const around = [];
  for (let k = -2; k <= 2; k++) {
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i || j || k) around.push({ i, j, k, w: 1 / (i * i + j * j + k * k), step: (k * size + j) * size + i });
      }
    }
  }
  for (let z = 0; z < height; z++) {
    for (let y = -half; y <= half; y++) {
      for (let x = -half; x <= half; x++) {
        const at = model.index(x, y, z);
        if (!data[at]) continue;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        const isDeep = Math.abs(x) <= half - 2 && Math.abs(y) <= half - 2 && z >= 2 && z < height - 2;
        for (let n = 0; n < around.length; n++) {
          const { i, j, k, w, step } = around[n];
          if (isDeep ? data[at + step] : model.get(x + i, y + j, z + k)) continue;
          nx += i * w;
          ny += j * w;
          nz += k * w;
        }
        const d = Math.hypot(nx, ny, nz) || 1;
        normals[at * 3] = nx / d;
        normals[at * 3 + 1] = ny / d;
        normals[at * 3 + 2] = nz / d;
      }
    }
  }
  return normals;
}

/** 칠해진 칸이 가운데에서 가장 멀리 있는 거리. 이보다 먼 곳은 살피지 않아도 된다 */
function modelReach({ half, size, data }) {
  let far = 0;
  for (let at = 0; at < data.length; at++) {
    if (!data[at]) continue;
    const x = (at % size) - half;
    const y = (Math.floor(at / size) % size) - half;
    far = Math.max(far, x * x + y * y);
  }
  return Math.sqrt(far) + 1;
}

/** 모형을 담을 그림 크기와 발밑 위치 */
function measure(model) {
  const reach = Math.ceil(model.half * 1.2) + 1;
  const depth = Math.ceil(reach * TILT) + 1;
  const h = depth * 2 + Math.ceil(model.height * LAYER_RISE);
  return { w: reach * 2 + 1, h, ax: reach, ay: h - depth };
}

/**
 * 층을 angle만큼 돌려 쌓은 그림 한 장을 만든다.
 * 픽셀마다 위층부터 내려가며 처음 만나는 칸을 찾으므로, 아래층부터 덧그린 것과 결과가 같다.
 */
function stackLayers(model, normals, reach, angle, box, scratch) {
  const { half, size, height, data } = model;
  const { w, h, ax, ay } = box;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const { color, shade, depth } = scratch;
  color.fill(0, 0, w * h);

  for (let py = 0; py < h; py++) {
    // 이 줄에서 모형에 닿을 수 있는 층만 살핀다
    const base = py + 0.51 - ay;
    const top = Math.min(height - 1, Math.ceil((reach * TILT - base) / LAYER_RISE));
    const bottom = Math.max(0, Math.floor((-reach * TILT - base) / LAYER_RISE));
    for (let px = 0; px < w; px++) {
      const wx = px - ax; // 픽셀 한가운데가 칸 한가운데와 겹쳐야 정면에서 얼굴이 뭉개지지 않는다
      if (Math.abs(wx) > reach) continue;
      for (let z = top; z >= bottom; z--) {
        const wy = (py + 0.51 - ay + z * LAYER_RISE) / TILT;
        const mx = Math.floor(wy * cos - wx * sin + half + 0.5);
        const my = Math.floor(wx * cos + wy * sin + half + 0.5);
        if (mx < 0 || my < 0 || mx >= size || my >= size) continue;
        const at = (z * size + my) * size + mx;
        const value = data[at];
        if (!value) continue;

        const nx = normals[at * 3];
        const ny = normals[at * 3 + 1];
        const nz = normals[at * 3 + 2];
        const isTop = z === height - 1 || !data[at + size * size];
        const light = (ny * cos - nx * sin) * LIGHT[0] + (ny * sin + nx * cos) * LIGHT[1] + nz * LIGHT[2];
        const i = py * w + px;
        color[i] = value;
        depth[i] = wy;
        const face = isTop ? TOP_BONUS : -SIDE_CUT;
        const foot = FOOT_SHADE * (1 - Math.min(1, z / FOOT_LAYERS));
        shade[i] = model.isThin ? THIN_SHADE : BASE_SHADE + light * LIGHT_POWER + face - foot;
        break;
      }
    }
  }
}

function shadeLevel(value) {
  let level = 0;
  while (level < SHADE_STEPS.length && value > SHADE_STEPS[level]) level++;
  return level;
}

/** 계산한 그림을 시트에 찍는다. isHit이면 하얗게 번쩍이는 그림 */
function stamp(atlas, ox, oy, box, scratch, isHit, isThin) {
  const { w, h } = box;
  const { color, shade, depth } = scratch;
  const put = (x, y, rgb) => {
    const at = ((oy + y) * atlas.width + ox + x) * 4;
    atlas.data[at] = rgb[0];
    atlas.data[at + 1] = rgb[1];
    atlas.data[at + 2] = rgb[2];
    atlas.data[at + 3] = 255;
  };
  const isNear = (x, y, from) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const i = y * w + x;
    return color[i] !== 0 && depth[i] - from > CREASE_DEPTH;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (color[i]) {
        if (isHit) {
          put(x, y, HIT_COLOR);
          continue;
        }
        let level = shadeLevel(shade[i]);
        const d = depth[i];
        if (isThin) {
          put(x, y, RAMPS[color[i]][level]);
          continue;
        }
        if (isNear(x - 1, y, d) || isNear(x + 1, y, d) || isNear(x, y - 1, d) || isNear(x, y + 1, d)) {
          level = Math.max(0, level - 2);
        }
        put(x, y, RAMPS[color[i]][level]);
        continue;
      }
      // 바깥 윤곽선
      if (isThin) continue;
      const touches = (x > 0 && color[i - 1]) || (x < w - 1 && color[i + 1]) ||
        (y > 0 && color[i - w]) || (y < h - 1 && color[i + w]);
      if (touches) put(x, y, isHit ? HIT_OUTLINE : OUTLINE);
    }
  }
}

/** 시트 안의 빈자리를 왼쪽 위부터 차례로 내준다 */
class Shelf {
  constructor(width) {
    this.width = width;
    this.x = 0;
    this.y = 0;
    this.rowHeight = 0;
  }

  take(w, h) {
    if (this.x + w > this.width) {
      this.x = 0;
      this.y += this.rowHeight;
      this.rowHeight = 0;
    }
    const spot = { x: this.x, y: this.y };
    this.x += w;
    this.rowHeight = Math.max(this.rowHeight, h);
    return spot;
  }

  get height() {
    return this.y + this.rowHeight;
  }
}

/** 같은 크기의 그림 묶음. 그림 번호로 시트 안의 위치를 찾는다 */
function makeGroup(shelf, box, count) {
  const sx = new Int16Array(count);
  const sy = new Int16Array(count);
  for (let i = 0; i < count; i++) {
    const spot = shelf.take(box.w, box.h);
    sx[i] = spot.x;
    sy[i] = spot.y;
  }
  return { ...box, sx, sy };
}

/** 납작한 타원 그림자 */
function drawEllipse(atlas, group, index, rx, ry, rgb, alpha) {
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

/**
 * 시련의 원. 바깥 테두리의 끝이 판정 반지름과 같다.
 * 어려운 시련은 안쪽에 점선 테두리가 하나 더 있고, 바닥에는 시련의 그림이 눕혀져 있다.
 */
function drawRing(atlas, group, index, kind, isLit) {
  const rgb = TRIAL_COLORS[kind];
  const icon = TRIAL_ICONS[kind];
  const { isHard } = TRIAL_KINDS[kind];
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = (y + 0.5 - group.ay) / TILT;
      const d = Math.hypot(dx, dy);
      if (d > TRIAL_RADIUS) continue;
      const inset = TRIAL_RADIUS - d;
      let color = rgb;
      let alpha = 0;
      if (inset < RING_WIDTH) {
        color = isLit ? RING_LIT : rgb;
        alpha = isLit ? 255 : 170;
      } else if (inset < RING_WIDTH + 1.7) {
        color = OUTLINE;
        alpha = isLit ? 0 : 110;
      } else if (!isLit) {
        const isDash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / TAU) * 36) % 2 === 0;
        const col = Math.floor(dx / RING_ICON_SCALE + 6);
        const row = Math.floor(dy / RING_ICON_SCALE + 6);
        const isIcon = row >= 0 && row < icon.length && icon[row][col] === '#';
        if (isHard && isDash && inset > 7 && inset < 9.6) alpha = 190;
        else if (isIcon) alpha = 96;
        else alpha = (x + y) % 2 ? 54 : 30;
      }
      if (!alpha) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data[at] = color[0];
      atlas.data[at + 1] = color[1];
      atlas.data[at + 2] = color[2];
      atlas.data[at + 3] = alpha;
    }
  }
}

/**
 * 모든 그림을 한 장으로 합친 픽셀 데이터를 만든다.
 * 시련의 원은 종류 × 2 + (차오른 테두리면 1).
 * 그림 번호: 주인공·슬라임·박쥐·보스는 (번쩍임 × 장면 수 + 장면) × 방향 수 + 방향,
 * 장식·도끼·별 조각·불사조는 종류(장면) × 방향 수 + 방향, 부채꼴은 모양마다 따로 묶어 방향, 폭발은 모양 × BLAST_FRAMES + 장면
 */
export function composeAtlas() {
  const shelf = new Shelf(ATLAS_WIDTH);
  const jobs = [];

  const addTurning = (models, dirs) => {
    const box = measure(models[0]);
    const count = models.length * dirs;
    const group = makeGroup(shelf, box, count * 2);
    models.forEach((model, m) => jobs.push({ model, group, dirs, first: m * dirs, hitOffset: count }));
    return group;
  };
  const addPlain = (models, dirs) => {
    const group = makeGroup(shelf, measure(models[0]), models.length * dirs);
    models.forEach((model, m) => jobs.push({ model, group, dirs, first: m * dirs, hitOffset: 0 }));
    return group;
  };
  const addDecor = (models) => addPlain(models, DECOR_TURNS);

  const hero = addTurning(Array.from({ length: HERO_FRAMES }, (_, i) => buildHero(i)), HERO_DIRS);
  const slime = addTurning(Array.from({ length: SLIME_FRAMES }, (_, i) => buildSlime(i)), SLIME_DIRS);
  const bat = addTurning(Array.from({ length: BAT_FRAMES }, (_, i) => buildBat(i)), BAT_DIRS);
  const king = addTurning(Array.from({ length: KING_FRAMES }, (_, i) => buildKing(i)), BOSS_DIRS);
  const golem = addTurning(Array.from({ length: GOLEM_FRAMES }, (_, i) => buildGolem(i)), BOSS_DIRS);
  const chest = addPlain([buildChest()], CHEST_DIRS);
  const tree = addDecor([buildTree(false), buildTree(true)]);
  const rock = addDecor([buildRock(0), buildRock(1)]);
  const grass = addDecor([0, 1, 2, 3].map(buildGrass));
  // 크기 표의 마지막 칸은 진화한 무기다
  const swords = SWORD_RADII.map((radius, i) => (
    addPlain([i === SWORD_RADII.length - 1 ? buildGiantSword(radius) : buildSword(radius)], SWORD_DIRS)
  ));
  const axes = AXE_RADII.map((radius, i) => (
    addPlain([i === AXE_RADII.length - 1 ? buildSaw(radius) : buildAxe(radius)], AXE_DIRS)
  ));
  const dagger = addPlain([buildDagger(DAGGER_RADII[0])], SHOT_DIRS);
  const crystal = addPlain([buildCrystal(DAGGER_RADII[1])], SHOT_DIRS);
  const fireball = addPlain([buildFireball(FIREBALL_RADII[0])], SHOT_DIRS);
  const phoenix = addPlain(
    Array.from({ length: PHOENIX_FRAMES }, (_, i) => buildPhoenix(FIREBALL_RADII[1], i)), SHOT_DIRS
  );
  const star = addPlain(Array.from({ length: STAR_SIZES }, (_, i) => buildStar(i)), STAR_DIRS);
  const bigStar = addPlain([buildBigStar()], STAR_DIRS);

  // 주인공, 슬라임, 나무, 바위, 박쥐, 작은 것, 보물 상자, 도끼(크기마다)
  const shadowSizes = [
    [7, 4.4], [8, 5], [14, 8.5], [11, 7], [BAT_RADIUS, BAT_RADIUS * TILT], [3, 2], [CHEST_RADIUS, CHEST_RADIUS * TILT],
    ...AXE_RADII.map((radius) => [radius * 0.77, radius * 0.77 * TILT])
  ];
  const shadowBox = { w: 30, h: 18, ax: 15, ay: 9 };
  const shadow = makeGroup(shelf, shadowBox, shadowSizes.length);
  const bossShadow = makeGroup(shelf, groundBox(BOSS_RADIUS + 1, TILT), 1);
  const glow = makeGroup(shelf, { w: 20, h: 20, ax: 10, ay: 10 }, 1);
  const shard = makeGroup(shelf, { w: 2, h: 2, ax: 1, ay: 1 }, SHARD_COLORS.length);

  const ringHalf = Math.ceil(TRIAL_RADIUS * TILT) + 1;
  const ring = makeGroup(
    shelf,
    { w: TRIAL_RADIUS * 2 + 3, h: ringHalf * 2, ax: TRIAL_RADIUS + 1, ay: ringHalf },
    TRIAL_KINDS.length * 2
  );

  const arcs = SWORD_SHAPES.map(({ size }) => makeGroup(shelf, groundBox(SWORD_RADII[size], TILT), SWORD_DIRS));
  const frost = makeGroup(shelf, groundBox(Math.max(...FROST_RADII), TILT), FROST_RADII.length);
  const blast = makeGroup(shelf, groundBox(Math.max(...BLAST_RADII), TILT), BLAST_RADII.length * BLAST_FRAMES);
  const storm = makeGroup(shelf, groundBox(STORM_RADIUS, TILT), STORM_FRAMES);
  const slam = makeGroup(shelf, groundBox(SLAM_RADIUS, TILT), 3);
  const shell = makeGroup(shelf, SHELL_BOX, 1);

  const atlas = { width: ATLAS_WIDTH, height: shelf.height, data: null };
  atlas.data = new Uint8ClampedArray(atlas.width * atlas.height * 4);

  const area = Math.max(...jobs.map(({ group }) => group.w * group.h));
  const scratch = {
    color: new Uint8Array(area),
    shade: new Float32Array(area),
    depth: new Float32Array(area)
  };
  jobs.forEach(({ model, group, dirs, first, hitOffset }) => {
    const normals = computeNormals(model);
    const reach = modelReach(model);
    for (let d = 0; d < dirs; d++) {
      stackLayers(model, normals, reach, (d / dirs) * TAU, group, scratch);
      const i = first + d;
      stamp(atlas, group.sx[i], group.sy[i], group, scratch, false, model.isThin);
      if (hitOffset) stamp(atlas, group.sx[i + hitOffset], group.sy[i + hitOffset], group, scratch, true, model.isThin);
    }
  });

  shadowSizes.forEach(([rx, ry], i) => drawEllipse(atlas, shadow, i, rx, ry, [14, 16, 44], SHADOW_ALPHA));
  drawEllipse(atlas, bossShadow, 0, BOSS_RADIUS + 1, (BOSS_RADIUS + 1) * TILT, [14, 16, 44], SHADOW_ALPHA);
  [[9.5, 26], [7.5, 48], [5.5, 80]].forEach(([r, a]) => drawEllipse(atlas, glow, 0, r, r, [255, 214, 92], a));
  SHARD_COLORS.forEach((value, i) => drawEllipse(atlas, shard, i, 9, 9, COLORS[value], 255));

  TRIAL_KINDS.forEach((_, kind) => {
    drawRing(atlas, ring, kind * 2, kind, false);
    drawRing(atlas, ring, kind * 2 + 1, kind, true);
  });

  SWORD_SHAPES.forEach(({ size, half }, shape) => {
    for (let d = 0; d < SWORD_DIRS; d++) {
      const isGiant = size === SWORD_RADII.length - 1;
      drawArc(atlas, arcs[shape], d, SWORD_RADII[size], half, (d / SWORD_DIRS) * TAU, isGiant, TILT);
    }
  });
  FROST_RADII.forEach((radius, i) => drawFrost(atlas, frost, i, radius, TILT));
  BLAST_RADII.forEach((radius, shape) => {
    const isPhoenix = shape === BLAST_RADII.length - 1;
    for (let f = 0; f < BLAST_FRAMES; f++) {
      drawBlast(atlas, blast, shape * BLAST_FRAMES + f, radius, f, isPhoenix, TILT);
    }
  });
  for (let f = 0; f < STORM_FRAMES; f++) drawStorm(atlas, storm, f, STORM_RADIUS, f, TILT);
  for (let layer = 0; layer < 3; layer++) drawSlam(atlas, slam, layer, SLAM_RADIUS, TILT);
  drawShell(atlas, shell, 0);

  return {
    atlas,
    groups: {
      hero, slime, bat, king, golem, chest, tree, rock, grass, swords, axes, dagger, crystal, fireball, phoenix,
      star, bigStar, shadow, bossShadow, glow, shard, ring, arcs, frost, blast, storm, slam, shell
    }
  };
}

/* ──────────────────────────────────────────
   캔버스로 옮기기 (여기부터 DOM 사용)
   ────────────────────────────────────────── */
export function toCanvas({ width, height, data }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  return canvas;
}

export class SpriteSheet {
  constructor() {
    const { atlas, groups } = composeAtlas();
    this.image = toCanvas(atlas);
    this.floor = toCanvas(composeFloor());
    Object.assign(this, groups);
  }

  /** 캔버스가 쥐고 있던 메모리를 바로 돌려준다 */
  dispose() {
    [this.image, this.floor].forEach((canvas) => {
      canvas.width = 0;
      canvas.height = 0;
    });
  }
}
