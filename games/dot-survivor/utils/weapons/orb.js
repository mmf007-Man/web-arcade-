/**
 * 도트 서바이벌 - 별빛 구슬과 은하수 그림
 *
 * 구슬과 별의 둥근 몸이 판정 원(logic/weapons/orb.js)과 같고, 꼬리와 빛무리는 판정이 없는 장식이다.
 * 떨어진 별 조각과 헷갈리지 않게 보랏빛으로 하고 꼬리를 단다.
 */

import { C, SHARD_COLORS, VoxelModel } from '../../logic/models.js';
import { ORB } from '../../logic/ids.js';
import { ORB_RADII, MAX_ORBS } from '../../logic/weapons/orb.js';
import { dirIndex } from '../sprite-bake.js';
import { drawEllipse } from '../ground-sprites.js';
import { WeaponPainter, SHOT_DIRS, lerp } from './painter.js';

const HALO_BOX = { w: 20, h: 20, ax: 10, ay: 10 };
const HALO_COLOR = [168, 140, 255];
const TAIL = 5;                   // 구슬 뒤로 늘어지는 꼬리(도트)
const GALAXY_TAIL = 13;

/** 별빛 구슬. 하얀 알맹이를 보랏빛이 감싼다 */
function buildOrb(radius) {
  const m = new VoxelModel(radius + TAIL, radius * 2 + 1, true);
  m.fill(0, 0, -radius - TAIL, -radius, radius, radius, C.orbShell);
  m.fill(-1, 1, -radius - 2, -radius + 1, radius - 1, radius + 1, C.orbShell);
  m.blob(0, 0, radius, radius + 0.2, radius + 0.2, radius + 0.2, (x, y, z, d) => (d < 0.42 ? C.orbCore : C.orbShell));
  return m;
}

/** 은하수의 별. 네 갈래로 빛나는 별 뒤로 분홍과 남보랏빛이 엇갈리는 긴 꼬리가 물결친다 */
function buildGalaxyStar(radius) {
  const m = new VoxelModel(radius + GALAXY_TAIL, radius * 2 + 1, true);
  const mid = radius;
  for (let n = 0; n < GALAXY_TAIL + 3; n++) {
    const y = -radius + 2 - n;
    const wave = Math.sin(n * 0.7) * 1.6;
    const thick = n < 6 ? 1 : 0;
    [[wave, C.galaxyPink], [-wave, C.galaxyTail]].forEach(([x, color]) => {
      if (n > GALAXY_TAIL - 3 && n % 2) return; // 끝은 점점이 흩어진다
      m.fill(Math.round(x), Math.round(x) + thick, y, y, mid, mid + thick, color);
    });
  }
  m.fill(-radius, radius, -radius, radius, 0, radius * 2, (x, y, z) => {
    const flat = Math.hypot(x, y);
    const high = Math.abs(z - mid);
    if (flat > radius + 0.2) return 0;
    const isRay = Math.min(Math.abs(x), Math.abs(y)) < 1 && high <= 1;
    if (!isRay && flat + high > radius * 0.8) return 0;
    if (flat < 2.2) return C.orbCore;
    return isRay ? C.crystalLight : C.galaxyPink;
  });
  m.fill(0, 0, 0, 0, 0, radius * 2, C.crystalLight);
  return m;
}

class OrbPainter extends WeaponPainter {
  queueItems(world, { orbs }, stats, alpha) {
    this.placePool(orbs, alpha);
  }

  drawItem(world, { orbs }, { isGalaxy }, i, y, alpha) {
    const { renderer } = this;
    const { sheet, k } = renderer;
    const radius = ORB_RADII[isGalaxy ? 1 : 0];
    const x = renderer.screenX(lerp(orbs.px[i], orbs.x[i], alpha));
    const row = y - this.shotLift(orbs.age[i]);
    renderer.put(sheet.get('orb').halo, isGalaxy ? 1 : 0, x, row - radius * k);
    renderer.put(isGalaxy ? sheet.get('galaxy').star : sheet.get('orb').ball, dirIndex(orbs.angle[i], SHOT_DIRS), x, row);
  }
}

export const orbArt = {
  id: ORB,
  icon: [
    '........aa..',
    '.......abba.',
    '......cabba.',
    '..aa.cc.aa..',
    '.abba.......',
    'cabba.......',
    'c.aa....aa..',
    '.......abba.',
    '...aa.cabba.',
    '..abbac.aa..',
    '.cabba......',
    'cc.aa.......'
  ],
  palette: { a: '#b49cff', b: '#ffffff', c: '#7466d8' },
  evolutionIcon: [
    '...cccc...a.',
    '..cddddcc...',
    '.cd....ddc..',
    'cd..aaa..dc.',
    'cd.abbba.dc.',
    'c..abebaa.dc',
    'cd.aabeba..c',
    '.cd.abbba.dc',
    '.cd..aaa..dc',
    '..cdd....dc.',
    'a..ccddddc..',
    '.....cccc...'
  ],
  evolutionPalette: { a: '#ff9eec', b: '#ffe4fb', c: '#6a5cf0', d: '#a996ff', e: '#ffffff' },
  evolveShards: [SHARD_COLORS.indexOf(C.orbShell), 3],
  pages: {
    orb: (page) => ({
      ball: page.turning(1, () => buildOrb(ORB_RADII[0]), SHOT_DIRS),
      halo: page.painted(HALO_BOX, 2, (atlas, group, i) => {
        const radius = i ? 7.5 : 6.5; // 별은 여럿이 겹치므로 더 옅다
        drawEllipse(atlas, group, i, radius, radius, HALO_COLOR, i ? 24 : 40);
        drawEllipse(atlas, group, i, radius - 2, radius - 2, HALO_COLOR, i ? 48 : 76);
      })
    })
  },
  evolvedPages: {
    galaxy: (page) => ({ star: page.turning(1, () => buildGalaxyStar(ORB_RADII[1]), SHOT_DIRS) })
  },
  maxItems: MAX_ORBS,
  Painter: OrbPainter
};
