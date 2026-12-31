/**
 * 도트 서바이벌 - 별똥별과 유성우 그림
 *
 * 터진 자리의 바깥 끝과 바닥에 남은 별빛이 판정 범위(logic/weapons/meteor.js)와 같다.
 */

import { C, SHARD_COLORS, VoxelModel } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { METEOR } from '../../logic/ids.js';
import {
  METEOR_RADII, MAX_METEORS, METEOR_BLAST_TIME, METEOR_FALL_TIME, METEOR_HOP_TIME, LIGHT_RADIUS, LIGHT_TIME
} from '../../logic/weapons/meteor.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter, frameOf, lerp } from './painter.js';

const SPIN_FRAMES = 5;            // 별의 모서리 하나만큼 도는 장면 수
const SPIN_RATE = 22;             // 1초에 넘기는 장면 수
const FALL_HEIGHT = 120;          // 떨어지기 시작하는 높이(도트)
const FALL_SLANT = 0.45;          // 높이 1마다 옆으로 비껴 있는 거리
const HOP_HEIGHT = 30;
const STAR_SIZES = [6, 8];        // 별의 반지름. 별똥별, 유성우
const TAIL_LENGTHS = [38, 52];
const BLAST_FRAMES = 3;
const SHOWER = METEOR_RADII.length - 1; // 크기 번호가 이것이면 유성우다
const LIGHT_FRAMES = 2;
const LIGHT_FADE = 0.8;           // 별빛이 사라지기 전에 옅어지는 시간

const GLOW = [250, 244, 255];
const BODY = [188, 164, 255];
const TAIL = [128, 112, 246];
const MOON = [255, 240, 190];

/** 떨어지는 별. 통통한 다섯 모 별이 앞을 보고 제자리에서 돈다. 돌리지 않고 구우므로 모형의 x가 화면의 앞쪽이다 */
function buildMeteor(radius, body, frame) {
  const m = new VoxelModel(radius + 1, radius * 2 + 3);
  const cz = radius + 1;
  const step = TAU / 5;
  m.fill(-3, 3, -radius - 1, radius + 1, 0, radius * 2 + 2, (x, y, z) => {
    const d = Math.hypot(y, z - cz);
    const angle = Math.atan2(y, z - cz) + (frame / SPIN_FRAMES) * step;
    const turn = Math.abs(angle - Math.round(angle / step) * step) / (step / 2);
    const edge = radius * (1 - turn * 0.42) + 0.5;
    // 가운데가 두껍고 끝으로 갈수록 얇다
    if (d > edge || Math.abs(x) > (1 - d / edge) * 3 + 0.6) return 0;
    return d < radius * 0.4 || turn < 0.16 ? C.meteorTip : body;
  });
  return m;
}

/** 별 뒤로 늘어진 빛줄기. 별이 온 쪽으로 갈수록 가늘고 옅다 */
function drawTail(atlas, group, index, length, near) {
  const unit = Math.hypot(FALL_SLANT, 1);
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = group.ay - y;
      const along = (dx * FALL_SLANT + dy) / unit;
      const side = Math.abs(dx - dy * FALL_SLANT) / unit;
      const t = along / length;
      if (t < 0 || t > 1) continue;
      const wide = 4.6 * (1 - t);
      if (side > wide || (t > 0.45 && (x + y) % 2)) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(side < wide * 0.35 ? GLOW : t < 0.35 ? near : TAIL, at);
      atlas.data[at + 3] = Math.round((side < wide * 0.35 ? 210 : 150) * (1 - t * 0.75));
    }
  }
}

function tailGroup(page, length, near) {
  const w = Math.ceil(length * FALL_SLANT) + 12;
  return page.painted({ w, h: length + 4, ax: 6, ay: length }, 1, (atlas, group) => {
    drawTail(atlas, group, 0, length, near);
  });
}

/** 별이 터진 자리. 다섯 모 별빛이 번졌다가 테두리만 남는다. 바깥 끝은 늘 판정 반지름과 같다 */
function drawBlast(atlas, group, index, radius, frame, near) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 1.6) return [frame ? BODY : GLOW, 200 - frame * 50];
    const step = TAU / 5;
    const from = angle + TAU / 4;
    const turn = Math.abs(from - Math.round(from / step) * step) / (step / 2);
    const edge = (1 - turn * 0.62) * [0.7, 0.92, 0.98][frame];
    if (t < edge && t > [0, 0.35, 0.7][frame]) {
      return [t < edge * 0.55 ? GLOW : near, 215 - frame * 55];
    }
    return (x + y) % 2 ? [TAIL, 70 - frame * 18] : null;
  });
}

const blastGroup = (page, shapes, near) => page.painted(
  groundBox(Math.max(...shapes.map((shape) => METEOR_RADII[shape]))), shapes.length * BLAST_FRAMES,
  (atlas, group, i) => {
    drawBlast(atlas, group, i, METEOR_RADII[shapes[Math.floor(i / BLAST_FRAMES)]], i % BLAST_FRAMES, near);
  }
);

/** 떨어질 자리의 빛. 별이 가까워질수록 커진다 */
const AIM_SIZES = [4, 7, 10];
const aimGroup = (page) => page.painted(groundBox(Math.max(...AIM_SIZES)), AIM_SIZES.length, (atlas, group, i) => {
  paintDisc(atlas, group, i, AIM_SIZES[i], (d) => (
    AIM_SIZES[i] - d < 1.3 ? [GLOW, 90 + i * 40] : [BODY, 46 + i * 18]
  ));
});

/** 밟으면 회복하는 별빛. 네 갈래로 반짝인다 */
function drawLight(atlas, group, index, radius) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    if (radius - d < 1.3) return [MOON, 190];
    const turn = Math.abs(angle / (TAU / 4) - Math.round(angle / (TAU / 4))) * 2; // 갈래 한가운데가 0
    const reach = radius * [0.95, 0.72][index];
    if (d < 2 || d * turn * 1.6 < 1.3 * (1 - d / reach)) return [d < reach * 0.6 ? GLOW : MOON, 235];
    return (x + y) % 2 ? [MOON, 96] : [MOON, 44];
  });
}

class MeteorPainter extends WeaponPainter {
  _page(isShower) {
    return this.renderer.sheet.get(isShower ? 'meteor-shower' : 'meteor');
  }

  drawGround(world, { blasts: { marks }, stars, lights }, { shape }) {
    const { renderer } = this;
    const { ctx } = renderer;
    for (let i = 0; i < lights.count; i++) {
      ctx.globalAlpha = Math.min(1, (LIGHT_TIME - lights.age[i]) / LIGHT_FADE);
      renderer.put(
        this._page(true).light, Math.floor(renderer.clock * 4 + i) % LIGHT_FRAMES,
        renderer.screenX(lights.x[i]), renderer.screenY(lights.y[i])
      );
    }
    ctx.globalAlpha = 1;
    const { aim } = this._page(shape === SHOWER);
    for (let i = 0; i < stars.count; i++) {
      if (stars.age[i] < 0) continue;
      const t = stars.age[i] / (stars.isHop[i] ? METEOR_HOP_TIME : METEOR_FALL_TIME);
      renderer.put(
        aim, Math.min(AIM_SIZES.length - 1, Math.floor(t * AIM_SIZES.length)),
        renderer.screenX(stars.x[i]), renderer.screenY(stars.y[i])
      );
    }
    for (let i = 0; i < marks.count; i++) {
      const isShower = marks.shape[i] === SHOWER;
      renderer.put(
        this._page(isShower).blast,
        (isShower ? 0 : marks.shape[i] * BLAST_FRAMES) + frameOf(marks.left[i], METEOR_BLAST_TIME, BLAST_FRAMES),
        renderer.screenX(marks.x[i]), renderer.screenY(marks.y[i])
      );
    }
  }

  queueItems(world, { stars }) {
    for (let i = 0; i < stars.count; i++) {
      if (stars.age[i] >= 0) this.place(i, stars.x[i], stars.y[i]);
    }
  }

  drawItem(world, { stars }, { shape }, i, y) {
    const { renderer } = this;
    const { k } = renderer;
    const page = this._page(shape === SHOWER);
    const spin = Math.floor(renderer.clock * SPIN_RATE + i) % SPIN_FRAMES;
    if (stars.isHop[i]) {
      const t = Math.min(1, stars.age[i] / METEOR_HOP_TIME);
      const row = renderer.screenY(lerp(stars.fromY[i], stars.y[i], t));
      const lift = Math.round(4 * t * (1 - t) * HOP_HEIGHT * k);
      renderer.put(page.star, spin, renderer.screenX(lerp(stars.fromX[i], stars.x[i], t)), row - lift);
      return;
    }
    const height = FALL_HEIGHT * (1 - Math.min(1, stars.age[i] / METEOR_FALL_TIME));
    const x = renderer.screenX(stars.x[i]) + Math.round(height * FALL_SLANT * k);
    const lift = Math.round(height * k);
    renderer.put(page.tail, 0, x, y - lift - 4 * k);
    renderer.put(page.star, spin, x, y - lift);
  }
}

export const meteorArt = {
  id: METEOR,
  icon: [
    '..........cc',
    '.......c.cc.',
    '........cc..',
    '......cbc...',
    '..c..cbc....',
    '...a.bb.....',
    '...aabb.....',
    '.aaaeaaaa...',
    '..aaeeaa....',
    '...aeea.....',
    '..aaaaaa....',
    '..a....a....'
  ],
  palette: { a: '#bca4ff', b: '#d8ccff', c: '#8070f6', e: '#ffffff' },
  evolutionIcon: [
    '....c.....cc',
    '...c..a..cc.',
    '..b..aa.cb..',
    '.a...a.cb...',
    'aeab..aa....',
    '.a...aaa..c.',
    '...aaaeaaac.',
    '....aeeea...',
    '..d..aea....',
    '.ddd.a.a..d.',
    '..d......ddd',
    '..........d.'
  ],
  evolutionPalette: { a: '#fff0be', b: '#bca4ff', c: '#8070f6', d: '#8ff0b0', e: '#ffffff' },
  evolveShards: [SHARD_COLORS.indexOf(C.meteorBody), 3],
  effect: { amount: 3, power: 60, color: SHARD_COLORS.indexOf(C.meteorBody), colors: 2, lift: 0.9 },
  pages: {
    meteor: (page) => ({
      star: page.turning(SPIN_FRAMES, (frame) => buildMeteor(STAR_SIZES[0], C.meteorBody, frame), 1),
      tail: tailGroup(page, TAIL_LENGTHS[0], BODY),
      aim: aimGroup(page),
      blast: blastGroup(page, [0, 1], BODY)
    })
  },
  evolvedPages: {
    'meteor-shower': (page) => ({
      star: page.turning(SPIN_FRAMES, (frame) => buildMeteor(STAR_SIZES[1], C.meteorMoon, frame), 1),
      tail: tailGroup(page, TAIL_LENGTHS[1], MOON),
      aim: aimGroup(page),
      blast: blastGroup(page, [SHOWER], MOON),
      light: page.painted(groundBox(LIGHT_RADIUS), LIGHT_FRAMES, (atlas, group, i) => {
        drawLight(atlas, group, i, LIGHT_RADIUS);
      })
    })
  },
  maxItems: MAX_METEORS,
  Painter: MeteorPainter
};
