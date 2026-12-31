/**
 * 도트 서바이벌 - 불꽃 지팡이와 불사조의 날개 그림
 *
 * 폭발의 바깥 끝과 불사조가 펼친 날개가 판정 범위(logic/weapons/fire.js)와 같다.
 */

import { C, VoxelModel } from '../../logic/models.js';
import { FIRE } from '../../logic/ids.js';
import { BLAST_RADII, FIREBALL_RADII, MAX_FIREBALLS, MAX_BLASTS, BLAST_TIME } from '../../logic/weapons/fire.js';
import { TAU } from '../../logic/constants.js';
import { dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter, SHOT_DIRS, frameOf, lerp } from './painter.js';

const FLAP = 12;                  // 불사조가 1초에 넘기는 날갯짓 장면 수
const BLAST_FRAMES = 3;
const PHOENIX = BLAST_RADII.length - 1; // 크기 번호가 이것이면 불사조의 폭발이다
const BLAST_CORE = [255, 246, 200];
const BLAST_HOT = [255, 196, 72];
const BLAST_COOL = [255, 116, 52];
const PHOENIX_COLOR = [255, 92, 110];

/** 불덩이. 뒤로 꼬리가 늘어진다 */
function buildFireball(radius) {
  const m = new VoxelModel(radius + 5, radius * 2 + 1, true);
  m.blob(0, -4, radius, radius * 0.6, 4, radius * 0.6, C.ember);
  m.blob(0, -2, radius, radius * 0.8, 4, radius * 0.8, C.flame);
  m.blob(0, 0, radius, radius, radius, radius, (x, y, z, d) => {
    if (d < 0.35 || z > radius + 1) return C.flameCore;
    return d < 0.75 ? C.flame : C.ember;
  });
  return m;
}

// 날갯짓 장면마다 날개 끝이 오르내리는 층 수
const PHOENIX_LIFTS = [5, 1, -3];
const PHOENIX_FRAMES = PHOENIX_LIFTS.length;

/** 불사조. 펼친 날개 끝에서 끝까지가 판정 원의 지름과 같다 */
function buildPhoenix(radius, frame) {
  const m = new VoxelModel(radius + 2, 16);
  const mid = 6;
  const lift = PHOENIX_LIFTS[frame];
  for (let d = 1; d <= radius; d++) {
    const t = d / radius;
    const z = Math.round(mid + lift * t);
    const front = Math.round(3 - t * 2);
    const back = Math.round(-2 - t * 4 + (d % 3 === 0 ? 2 : 0)); // 깃털 끝이 갈라진다
    for (let y = back; y <= front; y++) {
      let color = C.phoenixWing;
      if (y >= front - 1) color = C.phoenixRed;
      else if (y <= back + 1) color = C.flame;
      [-d, d].forEach((x) => m.fill(x, x, y, y, z, z + 1, color));
    }
  }
  // 세 갈래 꼬리, 몸통, 머리와 볏
  [-2, 0, 2].forEach((x) => {
    m.fill(x, x, -radius, -3, mid - 1, mid, (tx, y) => (y < -radius + 3 ? C.flameCore : C.phoenixRed));
  });
  m.blob(0, 0, mid, 2.6, 4.4, 2.8, (x, y, z) => (z > mid ? C.phoenixRed : C.flame));
  m.blob(0, 5, mid + 2, 2.2, 2.2, 2.2, C.phoenixRed);
  m.fill(0, 0, 7, radius, mid + 1, mid + 2, C.flameCore);
  m.fill(0, 0, 3, 5, mid + 5, mid + 6, C.flame);
  [-1, 1].forEach((x) => m.paint(x * 2, 6, mid + 2, C.eye));
  return m;
}

/** 불덩이 폭발. 장면이 바뀌어도 바깥 끝은 늘 판정 반지름과 같다. 불사조는 깃털이 사방으로 펼쳐진다 */
function drawBlast(atlas, group, index, radius, frame, isPhoenix) {
  const hollow = [0, 0.45, 0.78][frame]; // 가운데부터 비어 간다
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 1.8) return [frame === 0 ? BLAST_CORE : BLAST_HOT, 235 - frame * 40];
    if (t < hollow) return (x + y) % 2 ? [BLAST_COOL, 40] : null;
    const heat = (t - hollow) / (1 - hollow);
    if (isPhoenix) {
      // 바깥으로 갈수록 가늘어지는 깃털 열두 장
      const feather = Math.abs((((angle + Math.PI) / TAU) * 12) % 1 - 0.5) * 2;
      if (feather < 0.75 - heat * 0.55) return [frame === 0 ? BLAST_CORE : BLAST_HOT, 220 - frame * 50];
      return [heat < 0.6 ? BLAST_COOL : PHOENIX_COLOR, 130 - frame * 35 + ((x + y) % 2) * 20];
    }
    if (frame === 0 && heat < 0.45) return [BLAST_CORE, 210];
    return [heat < 0.7 ? BLAST_HOT : BLAST_COOL, 190 - frame * 45];
  });
}


/** 폭발의 크기 번호 shapes를 장면마다 굽는다. 그림 번호는 순서 × BLAST_FRAMES + 장면 */
function bakeBlasts(page, shapes) {
  const box = groundBox(Math.max(...shapes.map((shape) => BLAST_RADII[shape])));
  return page.painted(box, shapes.length * BLAST_FRAMES, (atlas, group, i) => {
    const shape = shapes[Math.floor(i / BLAST_FRAMES)];
    drawBlast(atlas, group, i, BLAST_RADII[shape], i % BLAST_FRAMES, shape === PHOENIX);
  });
}

class FirePainter extends WeaponPainter {
  drawGround(world, unit) {
    const { renderer } = this;
    for (let i = 0; i < MAX_BLASTS; i++) {
      if (unit.blastLeft[i] <= 0) continue;
      const shape = unit.blastShape[i];
      const isPhoenix = shape === PHOENIX;
      renderer.put(
        renderer.sheet.get(isPhoenix ? 'phoenix' : 'fire').blast,
        (isPhoenix ? 0 : shape * BLAST_FRAMES) + frameOf(unit.blastLeft[i], BLAST_TIME, BLAST_FRAMES),
        renderer.screenX(unit.blastX[i]), renderer.screenY(unit.blastY[i])
      );
    }
  }

  queueItems(world, { balls }, stats, alpha) {
    this.placePool(balls, alpha);
  }

  drawItem(world, { balls }, { isPhoenix }, i, y, alpha) {
    const { renderer } = this;
    const { sheet, k } = renderer;
    const x = renderer.screenX(lerp(balls.px[i], balls.x[i], alpha));
    const lift = this.shotLift(balls.age[i]);
    renderer.put(sheet.core.glow, 0, x, y - lift - 3 * k);
    const dir = dirIndex(balls.angle[i], SHOT_DIRS);
    if (isPhoenix) {
      const frame = Math.floor(renderer.clock * FLAP + i) % PHOENIX_FRAMES;
      renderer.put(sheet.get('phoenix').bird, frame * SHOT_DIRS + dir, x, y - lift);
    } else {
      renderer.put(sheet.get('fire').ball, dir, x, y - lift);
    }
  }
}

export const fireArt = {
  id: FIRE,
  icon: [
    '.......b....',
    '......bb.b..',
    '.....bab.b..',
    '....baaabb..',
    '....baaaab..',
    '....bbaabb..',
    '.....bbbb...',
    '.....cdc....',
    '....dd......',
    '...dd.......',
    '..dd........',
    '.dd.........'
  ],
  palette: { a: '#fff6c8', b: '#ff8a3c', c: '#ffcc48', d: '#9c6a44' },
  evolutionIcon: [
    'b....aa....b',
    'bb..aeaa..bb',
    'bab..aa..bab',
    'baab.aa.baab',
    'baaabaabaaab',
    '.baaaaaaaab.',
    '.bcaaaaaacb.',
    '..bcaaaacb..',
    '...bcaacb...',
    '....caac....',
    '...cc..cc...',
    '..c..cc..c..'
  ],
  evolutionPalette: { a: '#ff5d46', b: '#ff9a38', c: '#ffd868', e: '#ffffff' },
  evolveShards: [23, 3],
  effect: { amount: 7, power: 80, color: 9, colors: 2, lift: 1 }, // 터질 때 튀는 파편
  pages: {
    fire: (page) => ({
      ball: page.turning(1, () => buildFireball(FIREBALL_RADII[0]), SHOT_DIRS),
      blast: bakeBlasts(page, [0, 1, 2])
    })
  },
  evolvedPages: {
    phoenix: (page) => ({
      bird: page.turning(PHOENIX_FRAMES, (frame) => buildPhoenix(FIREBALL_RADII[1], frame), SHOT_DIRS),
      blast: bakeBlasts(page, [PHOENIX])
    })
  },
  maxItems: MAX_FIREBALLS,
  Painter: FirePainter
};
