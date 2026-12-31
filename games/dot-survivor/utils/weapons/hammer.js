/**
 * 도트 서바이벌 - 대지의 망치와 대지의 분노 그림
 *
 * 충격파의 밝은 앞머리가 판정 범위(logic/weapons/hammer.js)와 같다. 보스의 붉은 예고와 헷갈리지 않게 흙빛으로 칠하고,
 * 앞머리와 그 뒤의 좁은 고리만 보이게 해 화면을 덮지 않는다.
 */

import { C, SHARD_COLORS, VoxelModel, hash3 } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { HAMMER } from '../../logic/ids.js';
import { WAVE_RADII, WAVE_SPEED, WAVE_FADE, DROP_TIME, REST_TIME } from '../../logic/weapons/hammer.js';
import { TILT, dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter } from './painter.js';

const DIRS = 16;
const RAGE = WAVE_RADII.length - 1; // 크기 번호가 이것이면 대지의 분노다
const BAND = 15;                  // 앞머리 뒤로 갈라진 땅이 보이는 폭(도트)
const RIM = 3;                    // 앞머리의 폭
const WEAK_ALPHA = 0.6;           // 위력이 약한, 이어지는 충격파의 진하기
const FADE_TIME = 0.1;            // 망치가 사라지는 시간
const EARTH_LIGHT = [255, 238, 190];
const EARTH_COLORS = [[222, 184, 120], [168, 126, 84]];
const RAGE_LIGHT = [255, 248, 178];
const RAGE_COLORS = [[255, 206, 92], [142, 104, 74]];

// 망치를 휘두르는 장면: 세운 것에서 앞으로 기운 각도, 손잡이 끝의 높이
const POSES = [{ lean: -0.5, hand: 9 }, { lean: 0.35, hand: 10 }, { lean: 1, hand: 9 }, { lean: TAU / 4, hand: 6 }];
const POSE_ENDS = [0.5, 0.75, 1]; // 앞의 세 장면이 끝나는 때. 내리칠 때까지의 비율
const SIZES = [1, 1.3, 1.6];      // 망치의 크기. 5레벨까지, 7레벨부터, 진화

// 대지의 분노: 충격파가 지나가며 솟구치는 바위 [가운데에서의 거리, 개수]
const SPIKE_RINGS = [[30, 6], [58, 10]];
const SPIKES = SPIKE_RINGS.flatMap(([far, count], ring) => Array.from({ length: count }, (_, n) => {
  const angle = ((n + hash3(n, ring, 3) * 0.5) / count) * TAU;
  return { far, x: Math.cos(angle) * far, y: Math.sin(angle) * far, variant: n % 2 };
}));
const SPIKE_HEIGHTS = [6, 15, 9]; // 솟는 장면마다의 높이
const SPIKE_FRAMES = SPIKE_HEIGHTS.length;
const SPIKE_TIMES = [0.05, 0.24, 0.34]; // 장면이 끝나는 때

/** 망치. 돌로 된 머리에 금빛 테를 두르고, 앞으로 기울인 장면마다 따로 만든다 */
function buildHammer(scale, pose, isRage) {
  const { lean, hand } = POSES[pose];
  const grip = 15 * scale;        // 자루의 길이
  const deep = 4.5 * scale;       // 머리의 절반 두께, 길이, 폭
  const long = 7 * scale;
  const wide = 4.5 * scale;
  const half = Math.ceil(grip + deep * 2 + 3);
  const m = new VoxelModel(half, Math.ceil(hand + grip + deep * 2 + 3));
  const cos = Math.cos(lean);
  const sin = Math.sin(lean);
  const start = 5;                // 손이 몸보다 앞에 있다
  m.fill(-Math.ceil(wide), Math.ceil(wide), -half, half, 0, m.height - 1, (x, y, z) => {
    const along = (y - start) * sin + (z - hand) * cos;      // 자루를 따라간 거리
    const across = (y - start) * cos - (z - hand) * sin;     // 때리는 쪽으로 나온 거리
    const side = Math.abs(x);
    if (along >= -2 && along < grip && side <= 1 && Math.abs(across) <= 1.2) {
      return Math.floor(along / 3) % 3 === 0 ? C.gold : C.grip;
    }
    const at = along - grip - deep;
    const face = Math.abs(across);
    if (Math.abs(at) > deep || face > long || side > wide) return 0;
    if (Math.abs(at) + side > deep + wide - 1.5) return 0;   // 모서리를 깎는다
    if (isRage) {
      // 바윗덩이에 두 줄의 금테를 두르고, 갈라진 틈으로 빛이 샌다
      if (Math.abs(face - long * 0.55) < 1) return C.gold;
      if (Math.abs(at * 0.8 + Math.sin(across * 1.3) * 1.6 + x * 0.35) < 0.9) return C.hammerRune;
    } else {
      if (face > long - 2) return C.gold;
      if (face < 1.5) return C.hammerDark;
    }
    return hash3(x >> 1, y >> 1, z >> 1) > 0.7 ? C.hammerDark : C.hammerStone;
  });
  return m;
}

/** 땅에서 솟은 바위. 안쪽에서 빛이 샌다 */
function buildSpike(index) {
  const height = SPIKE_HEIGHTS[index % SPIKE_FRAMES];
  const isTall = index >= SPIKE_FRAMES;
  const m = new VoxelModel(6, Math.max(...SPIKE_HEIGHTS) + 3);
  const top = height + (isTall ? 2 : 0);
  m.fill(-6, 6, -6, 6, 0, top, (x, y, z) => {
    const t = z / top;
    const lean = t * (isTall ? 2 : -2);
    const d = Math.abs(x - lean) + Math.abs(y) * 0.8;
    const radius = 5 * (1 - t) + 0.5;
    if (d > radius) return 0;
    if (z < 2) return C.hammerRune;
    return x - lean > 0.5 ? C.hammerDark : C.hammerStone;
  });
  return m;
}

/** 갈라진 땅(0번)과 밝은 앞머리(1번). 그릴 때 충격파가 있는 고리만 오려 쓴다 */
function drawWave(atlas, group, layer, radius, isRage) {
  const light = isRage ? RAGE_LIGHT : EARTH_LIGHT;
  const colors = isRage ? RAGE_COLORS : EARTH_COLORS;
  paintDisc(atlas, group, layer, radius, (d, angle, x, y) => {
    if (layer) return [light, 230];
    // 금은 바깥으로 갈수록 갈라지고, 조각마다 밝기가 다르다
    const parts = d < radius * 0.5 ? 14 : 28;
    const turn = ((angle + Math.PI) / TAU) * parts + Math.sin(d * 0.35) * 0.25;
    const part = Math.floor(turn);
    const isCrack = Math.abs(turn - part - 0.5) > 0.5 - (isRage ? 3.4 : 2.2) / Math.max(6, d);
    if (isCrack) return isRage ? [light, 215] : [colors[1], 200];
    const shade = hash3(part, Math.floor(d / 8), 5);
    return shade > 0.42 ? [colors[shade > 0.72 ? 1 : 0], 118 + ((x + y) % 2) * 26] : null;
  });
}

const bakeWave = (page, radius, isRage) => page.painted(groundBox(radius), 2, (atlas, group, layer) => {
  drawWave(atlas, group, layer, radius, isRage);
});

const bakeHammer = (page, size) => page.turning(
  POSES.length, (pose) => buildHammer(SIZES[size], pose, size === SIZES.length - 1), DIRS
);

class HammerPainter extends WeaponPainter {
  drawGround(world, { waves }) {
    const { renderer } = this;
    const { ctx, sheet } = renderer;
    for (let w = 0; w < waves.count; w++) {
      const ring = waves.shape[w] === RAGE ? sheet.get('rage').wave : sheet.get('hammer').wave;
      const strength = (1 - waves.age[w] / WAVE_FADE) * (waves.power[w] < 1 ? WEAK_ALPHA : 1);
      const x = renderer.screenX(waves.x[w]);
      const y = renderer.screenY(waves.y[w]);
      ctx.globalAlpha = Math.max(0, strength);
      this._putRing(ring, 0, x, y, waves.radius[w] - BAND, waves.radius[w] - RIM);
      this._putRing(ring, 1, x, y, waves.radius[w] - RIM, waves.radius[w]);
    }
    ctx.globalAlpha = 1;
  }

  /** (x, y)를 가운데로 한 그림에서 inner부터 outer까지의 고리만 그린다 */
  _putRing(group, index, x, y, inner, outer) {
    if (outer <= 0) return;
    const { renderer } = this;
    const { ctx, k } = renderer;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, outer * k, outer * TILT * k, 0, 0, TAU);
    if (inner > 0) ctx.ellipse(x, y, inner * k, inner * TILT * k, 0, 0, TAU);
    ctx.clip('evenodd');
    renderer.put(group, index, x, y);
    ctx.restore();
  }

  queueItems(world, unit, { shape }) {
    if (unit.age >= 0) {
      // 내리친 뒤에는 그 자리에 남는다
      const { heroX, heroY } = this.renderer;
      const isDown = unit.age >= DROP_TIME;
      this.x = isDown ? unit.x : heroX;
      this.place(0, this.x, (isDown ? unit.y : heroY) + Math.sin(world.angle) * 4);
    }
    if (shape !== RAGE) return;
    this.wave = this._firstWave(unit.waves);
    if (this.wave < 0) return;
    SPIKES.forEach((spike, n) => {
      if (this._spikeFrame(unit.waves, spike) < 0) return;
      this.place(n + 1, unit.waves.x[this.wave] + spike.x, unit.waves.y[this.wave] + spike.y);
    });
  }

  /** 바위는 가장 센 첫 충격파에서만 솟는다. 없으면 -1 */
  _firstWave(waves) {
    for (let w = waves.count - 1; w >= 0; w--) {
      if (waves.power[w] >= 1) return w;
    }
    return -1;
  }

  /** 앞머리가 지나간 뒤 흐른 시간에 맞는 장면. 솟지 않았거나 다시 들어갔으면 -1 */
  _spikeFrame(waves, { far }) {
    const past = (waves.radius[this.wave] - far) / WAVE_SPEED + waves.age[this.wave];
    return past < 0 ? -1 : SPIKE_TIMES.findIndex((end) => past < end);
  }

  drawItem(world, unit, { shape }, item, y) {
    const { renderer } = this;
    const { ctx, sheet } = renderer;
    if (item) {
      const spike = SPIKES[item - 1];
      renderer.put(
        sheet.get('rage').spike, spike.variant * SPIKE_FRAMES + this._spikeFrame(unit.waves, spike),
        renderer.screenX(unit.waves.x[this.wave] + spike.x), y
      );
      return;
    }
    const t = unit.age / DROP_TIME;
    const pose = t >= 1 ? POSES.length - 1 : POSE_ENDS.findIndex((end) => t < end);
    const tool = shape === RAGE ? sheet.get('rage').tool : sheet.get('hammer').tools[shape > 1 ? 1 : 0];
    ctx.globalAlpha = Math.max(0, Math.min(1, (DROP_TIME + REST_TIME - unit.age) / FADE_TIME));
    renderer.put(tool, pose * DIRS + dirIndex(world.angle, DIRS), renderer.screenX(this.x), y);
    ctx.globalAlpha = 1;
  }
}

export const hammerArt = {
  id: HAMMER,
  icon: [
    '....ccbb....',
    '...caabbc...',
    '..caaabbbc..',
    '..caaaabbcc.',
    '...caaaabcc.',
    '....caaacc..',
    '....dcacc...',
    '...dd.cc....',
    '..dd........',
    '.dd.........',
    'cd..........',
    'cc..........'
  ],
  palette: { a: '#d8bc90', b: '#94765e', c: '#ffcc48', d: '#9c6a44' },
  evolutionIcon: [
    '.....aa.....',
    '..b.aeea.b..',
    '..bbaeeabb..',
    '.bcbaeeabcb.',
    '.bccbaabccb.',
    'bbccbaabccbb',
    'bcccbbbbcccb',
    '.aa.aaaa.aa.',
    'a..aa..aa..a',
    '.aa......aa.',
    '...aa..aa...',
    '.....aa.....'
  ],
  evolutionPalette: { a: '#ffd860', b: '#8a6650', c: '#cfae80', e: '#fff8c8' },
  evolveShards: [SHARD_COLORS.indexOf(C.hammerStone), 3],
  effect: { amount: 10, power: 95, color: SHARD_COLORS.indexOf(C.hammerStone), colors: 2, lift: 0.7 }, // 내리칠 때 튀는 흙
  pages: {
    hammer: (page) => ({
      tools: [0, 1].map((size) => bakeHammer(page, size)),
      wave: bakeWave(page, Math.max(...WAVE_RADII.slice(0, RAGE)), false)
    })
  },
  evolvedPages: {
    rage: (page) => ({
      tool: bakeHammer(page, SIZES.length - 1),
      wave: bakeWave(page, WAVE_RADII[RAGE], true),
      spike: page.turning(SPIKE_FRAMES * 2, buildSpike, 1)
    })
  },
  maxItems: 1 + SPIKES.length,
  Painter: HammerPainter
};
