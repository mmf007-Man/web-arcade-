/**
 * 도트 서바이벌 - 바람 단검과 수정 폭풍 그림
 *
 * 날아가는 것의 앞뒤 끝과 터진 자리의 테두리가 판정 범위(logic/weapons/dagger.js)와 같다.
 */

import { C, VoxelModel } from '../../logic/models.js';
import { TAU } from '../../logic/constants.js';
import { DAGGER } from '../../logic/ids.js';
import { DAGGER_RADII, MAX_DAGGERS, STORM_RADIUS, STORM_TIME } from '../../logic/weapons/dagger.js';
import { dirIndex } from '../sprite-bake.js';
import { groundBox, paintDisc } from '../ground-sprites.js';
import { WeaponPainter, SHOT_DIRS, frameOf, lerp } from './painter.js';

const STORM_FRAMES = 3;
const STORM_LIGHT = [240, 255, 255];
const STORM_COLORS = [[116, 224, 255], [206, 160, 255]];

/** 바람 단검. 앞뒤 길이의 절반이 판정 반지름과 비슷하다 */
function buildDagger(radius) {
  const m = new VoxelModel(radius + 2, 5);
  m.fill(-1, 0, -radius - 2, -2, 1, 2, C.grip);
  m.fill(-2, 2, -1, -1, 1, 2, C.gold);
  m.fill(-1, 1, 0, radius + 2, 1, 3, (x, y, z) => {
    if (y > radius && x) return 0;
    if (z === 3) return x ? 0 : C.steelEdge;
    return x ? C.wind : C.steelEdge;
  });
  return m;
}

/** 수정 폭풍의 수정. 여섯 모로 깎인 길쭉한 조각이며 앞뒤 끝이 판정 반지름과 같다 */
function buildCrystal(radius) {
  const m = new VoxelModel(radius + 1, 7);
  m.fill(-3, 3, -radius, radius, 0, 6, (x, y, z) => {
    const t = Math.abs(y) / radius;
    const half = t < 0.45 ? 3 : 3 * ((1 - t) / 0.55);
    const high = Math.abs(z - 3);
    if (Math.abs(x) + high * 0.7 > half + 0.4) return 0;
    if (z > 3 && Math.abs(x) <= 1) return C.crystalLight;
    return x < 0 ? C.crystal : C.crystalPink;
  });
  return m;
}

/** 수정 폭풍이 터진 자리. 뾰족한 수정이 가운데에서 밀려 나가고, 바깥 테두리는 늘 판정 반지름과 같다 */
function drawStorm(atlas, group, index, radius, frame) {
  const front = [0.45, 0.75, 1][frame];
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const t = d / radius;
    if (radius - d < 2) return [STORM_LIGHT, 235 - frame * 50];
    const turn = ((angle + Math.PI) / TAU) * 16;
    const side = Math.abs((turn % 1) - 0.5) * 2;
    const back = front - 0.42;
    // 수정마다 앞쪽 끝으로 갈수록 뾰족해진다
    const along = (t - back) / (front - back);
    if (along > 0 && along < 1 && side < 0.8 * (1 - along)) {
      return side < 0.22 ? [STORM_LIGHT, 240 - frame * 40] : [STORM_COLORS[Math.floor(turn) % 2], 215 - frame * 45];
    }
    return (x + y) % 2 && t < front ? [STORM_COLORS[0], 62 - frame * 16] : null;
  });
}


class DaggerPainter extends WeaponPainter {
  drawGround(world, unit) {
    if (unit.stormLeft <= 0) return;
    const { renderer } = this;
    renderer.put(
      renderer.sheet.get('storm').burst, frameOf(unit.stormLeft, STORM_TIME, STORM_FRAMES),
      renderer.screenX(unit.stormX), renderer.screenY(unit.stormY)
    );
  }

  queueItems(world, { shots }, stats, alpha) {
    this.placePool(shots, alpha);
  }

  drawItem(world, { shots }, { isCrystal }, i, y, alpha) {
    const { renderer } = this;
    const { sheet } = renderer;
    renderer.put(
      isCrystal ? sheet.get('storm').crystal : sheet.get('dagger').shot, dirIndex(shots.angle[i], SHOT_DIRS),
      renderer.screenX(lerp(shots.px[i], shots.x[i], alpha)), y - this.shotLift(shots.age[i])
    );
  }
}

export const daggerArt = {
  id: DAGGER,
  icon: [
    '...........a',
    '.........aba',
    '........aba.',
    '.bb....aba..',
    '...bb.aba...',
    '..c..aba....',
    '..ccaba.....',
    '...ccb..bb..',
    '...dcc....bb',
    '..dd.cc.....',
    '.dd.........',
    'dd..........'
  ],
  palette: { a: '#f0fffa', b: '#8af0d0', c: '#ffcc48', d: '#9c6a44' },
  evolutionIcon: [
    '.....aa.....',
    '.c..abba..c.',
    '.cc.abba.cc.',
    '..ccabbacc..',
    '.aa.caac.aa.',
    'abbbaeeabbba',
    'abbbaeeabbba',
    '.aa.caac.aa.',
    '..ccabbacc..',
    '.cc.abba.cc.',
    '.c..abba..c.',
    '.....aa.....'
  ],
  evolutionPalette: { a: '#74e0ff', b: '#e4fbff', c: '#cea0ff', e: '#ffffff' },
  evolveShards: [20, 3],
  effect: { amount: 34, power: 190, color: 20, colors: 3, lift: 0.8 }, // 터질 때 튀는 파편
  pages: {
    dagger: (page) => ({ shot: page.turning(1, () => buildDagger(DAGGER_RADII[0]), SHOT_DIRS) })
  },
  evolvedPages: {
    storm: (page) => ({
      crystal: page.turning(1, () => buildCrystal(DAGGER_RADII[1]), SHOT_DIRS),
      burst: page.painted(groundBox(STORM_RADIUS), STORM_FRAMES, (atlas, group, frame) => {
        drawStorm(atlas, group, frame, STORM_RADIUS, frame);
      })
    })
  },
  maxItems: MAX_DAGGERS,
  Painter: DaggerPainter
};
