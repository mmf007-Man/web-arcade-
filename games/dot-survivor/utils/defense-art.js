/**
 * 도트 서바이벌 - 방어 그림: 서리 결계, 수정 보호막, 얼음 꽃, 가시 덤불
 *
 * 바닥 그림의 테두리는 판정 범위와 같다. 굽는 차례와 때는 sprites.js가 정한다.
 */

import { C, VoxelModel } from '../logic/models.js';
import { TAU, HERO_RADIUS, STONE, isBoss } from '../logic/constants.js';
import { SHIELD, FROST, ICE, THORN } from '../logic/ids.js';
import { FROST_RADII, ICE_RADII } from '../logic/defenses.js';
import { BLOOM_TIME } from '../logic/wards.js';
import { TILT, OUTLINE } from './sprite-bake.js';
import { groundBox, paintDisc } from './ground-sprites.js';

const FROST_RIM = [214, 246, 255];
const FROST_FILL = [128, 206, 255];
const SHELL_RIM = [206, 250, 255];
const SHELL_FILL = [104, 220, 255];
const BLOOM_RIM = [236, 252, 255];
const BLOOM_PETALS = [[178, 230, 255], [120, 196, 255]];
const BLOCK_BOX = { w: 21, h: 19, ax: 10, ay: 14 };
const BIG_BLOCK_BOX = { w: 29, h: 30, ax: 14, ay: 23 }; // 바위 골렘을 감싸는 것
const BLOCK_COLORS = [[232, 251, 255], [150, 214, 255], [96, 168, 240]];
const THORN_HEIGHT = 9;
const THORN_TIP = 2;              // 가시가 몸통 밖으로 나온 길이(도트)
const SHELL_MIN_ALPHA = 0.45;     // 보호막이 거의 깨졌을 때의 진하기
const SHELL_BOX = { w: 31, h: 39, ax: 15, ay: 34 };

/**
 * 서리 결계. 테두리가 감속 범위와 같다. 화면을 거의 덮을 만큼 넓어지므로 안쪽은 비워 두고, 서리는 테두리 곁에만
 * 옅게 깔아 그 위의 적과 시련의 원, 붉은 예고가 또렷하게 보이게 한다.
 */
function drawFrost(atlas, group, index, radius) {
  const mist = 16;                // 테두리 안쪽으로 서리가 깔리는 폭
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    const inset = radius - d;
    const isGap = Math.floor(((angle + Math.PI) / TAU) * 72) % 4 === 0;
    if (inset < 1.7) return [FROST_RIM, isGap ? 60 : 165];
    if (inset < 3) return [OUTLINE, 34];
    // 테두리를 따라 열두 곳에 안쪽으로 자란 서리꽃 가지
    const part = TAU / 12;
    const side = Math.abs(d * Math.sin(angle - Math.round(angle / part) * part));
    const isBranch = [5, 9].some((from) => inset >= from && inset < from + 4 && Math.abs(side - (inset - from)) < 0.9);
    if (inset < mist && (side < 0.8 || isBranch)) return [FROST_RIM, 92];
    if (inset < mist) return [FROST_FILL, Math.round((1 - inset / mist) * ((x + y) % 2 ? 46 : 24)) + 6];
    return (x + y) % 2 ? [FROST_FILL, 9] : null;
  });
}

/** 몸을 감싸는 수정 보호막. 얼굴이 보이도록 테두리와 모서리 선만 뚜렷하게 둔다 */
function drawShell(atlas, group, index) {
  const cx = 15;
  const cy = 19;
  const put = (x, y, rgb, alpha) => {
    const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
    atlas.data.set(rgb, at);
    atlas.data[at + 3] = alpha;
  };
  for (let y = 0; y < SHELL_BOX.h; y++) {
    for (let x = 0; x < SHELL_BOX.w; x++) {
      const dx = (x - cx) / 14.5;
      const dy = (y - cy) / 18.5;
      // 모서리를 깎은 네모꼴이라 수정처럼 각져 보인다
      const d = Math.max(Math.abs(dx) * 0.72 + Math.abs(dy) * 0.72, Math.abs(dx), Math.abs(dy));
      if (d > 1) continue;
      const isShine = Math.abs(dx + 0.52 - (dy + 0.5) * -0.35) < 0.07 && dy < -0.2 && dy > -0.62;
      if (d > 0.93) put(x, y, SHELL_RIM, 215);
      else if (isShine) put(x, y, SHELL_RIM, 200);
      else if (d > 0.82) put(x, y, SHELL_FILL, 95);
      else if ((x + y) % 2) put(x, y, SHELL_FILL, 26);
    }
  }
}

/** 얼음 꽃. 여섯 장의 꽃잎이 얼리는 범위 끝까지 뻗는다 */
function drawBloom(atlas, group, index, radius) {
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    if (radius - d < 2) return [BLOOM_RIM, 225];
    const turn = (((angle + Math.PI) / TAU) * 6) % 1;
    const side = Math.abs(turn - 0.5) * 2; // 꽃잎 한가운데가 0
    const t = d / radius;
    const wide = Math.sin(Math.min(1, t * 1.05) * Math.PI) * 0.95; // 가운데가 넓고 양 끝이 뾰족하다
    if (side < 0.07) return [BLOOM_RIM, 210];
    if (side < wide) {
      if (side > wide - 0.12) return [BLOOM_RIM, 170];
      return [BLOOM_PETALS[(x + y) % 2], 118 - Math.round(t * 34)];
    }
    return (x + y) % 2 ? [BLOOM_PETALS[1], 52] : null;
  });
}

/** 언 적을 감싸는 얼음덩이. 속이 비쳐 보인다 */
function drawBlock(atlas, group, index) {
  const { w, h } = group;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.abs(x - (w - 1) / 2) / (w / 2);
      const dy = (y - (h - 1) / 2) / (h / 2);
      const d = Math.max(Math.abs(dx) * 0.7 + Math.abs(dy) * 0.62, Math.abs(dx), Math.abs(dy));
      if (d > 1) continue;
      const isShine = Math.abs(x - 6 + (y - 5) * 0.8) < 0.9 && y > 2 && y < 9;
      const [rgb, alpha] = d > 0.86 || isShine ? [BLOCK_COLORS[0], 225] : [BLOCK_COLORS[dy > 0.2 ? 2 : 1], 118];
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(rgb, at);
      atlas.data[at + 3] = alpha;
    }
  }
}

/** 몸통을 두른 가시 덤불. 가시만 몸통보다 조금 나와, 닿은 적에게 박혀 보인다. isFront면 앞을 지나는 쪽만 만든다.
    돌리지 않고 구우므로 모형의 x가 화면의 앞쪽이다 */
function buildThorns(isFront) {
  const radius = HERO_RADIUS + THORN_TIP;
  const m = new VoxelModel(radius, THORN_HEIGHT, true);
  const count = 48;
  for (let n = 0; n < count; n++) {
    const angle = (n / count) * TAU;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    if (isFront && x < -0.05) continue;
    [0, 1].forEach((vine) => {    // 두 줄기가 엇갈려 감긴다
      const z = 3 + Math.round(Math.sin(angle * 3 + vine * Math.PI) * 2);
      const vx = Math.round(x * HERO_RADIUS);
      const vy = Math.round(y * HERO_RADIUS);
      m.fill(vx, vx, vy, vy, z, z + 1, vine ? C.vine : C.vineLight);
      if (n % 6 === vine * 3) m.set(Math.round(x * radius), Math.round(y * radius), z + 1, C.thornTip);
      if (n % 12 === 5 + vine * 6) m.fill(vx - 1, vx, vy, vy, z + 1, z + 2, C.rose);
    });
  }
  return m;
}

/** 방어의 번호마다 굽는 그림 */
export const DEFENSE_PAGES = {
  [SHIELD]: { shell: (page) => page.painted(SHELL_BOX, 1, drawShell) },
  [FROST]: {
    frost: (page) => page.painted(groundBox(Math.max(...FROST_RADII)), FROST_RADII.length, (atlas, group, i) => {
      drawFrost(atlas, group, i, FROST_RADII[i]);
    })
  },
  [ICE]: {
    ice: (page) => ({
      block: page.painted(BLOCK_BOX, 1, drawBlock),
      bigBlock: page.painted(BIG_BLOCK_BOX, 1, drawBlock),
      bloom: page.painted(groundBox(Math.max(...ICE_RADII)), ICE_RADII.length, (atlas, group, i) => {
        drawBloom(atlas, group, i, ICE_RADII[i]);
      })
    })
  },
  [THORN]: { thorn: (page) => page.turning(2, (i) => buildThorns(i === 1), 1) }
};

export class DefensePainter {
  constructor(renderer) {
    this.renderer = renderer;
  }

  /** 바닥에 깔리는 결계와 얼음 꽃 */
  drawGround({ growth, wards }) {
    const { renderer } = this;
    const { sheet, ctx, k } = renderer;
    const frost = growth.levels[FROST];
    if (frost) renderer.put(sheet.get('frost'), frost - 1, renderer.centerX, renderer.centerY);
    if (wards.bloomLeft <= 0) return;
    // 가운데에서 활짝 피어 끝까지 닿은 뒤 옅어진다
    const t = 1 - wards.bloomLeft / BLOOM_TIME;
    const level = growth.levels[ICE] - 1;
    const x = renderer.screenX(wards.bloomX);
    const y = renderer.screenY(wards.bloomY);
    const reach = ICE_RADII[level] * Math.min(1, 0.3 + t * 2) * 1.02 * k;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, reach, reach * TILT, 0, 0, TAU);
    ctx.clip();
    ctx.globalAlpha = Math.min(1, (1 - t) * 2);
    renderer.put(sheet.get('ice').bloom, level, x, y);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** 언 적 위에 덧그린다. y는 몸이 떠 있는 만큼 올린 발밑 */
  drawFrozen({ wards, eKind }, i, x, y) {
    if (!wards.isFrozen(i) || isBoss(eKind[i])) return;
    const { block, bigBlock } = this.renderer.sheet.get('ice');
    this.renderer.put(eKind[i] === STONE ? bigBlock : block, 0, x, y);
  }

  /** 주인공보다 먼저: 몸 뒤를 지나는 덤불 */
  drawBehind({ growth }) {
    const { renderer } = this;
    if (growth.levels[THORN]) renderer.put(renderer.sheet.get('thorn'), 0, renderer.centerX, renderer.centerY);
  }

  /** 주인공 위에: 몸 앞을 지나는 덤불과 보호막. 보호막은 남은 양이 적을수록 옅다 */
  drawFront({ growth, defense: { shield, shieldMax } }) {
    const { renderer } = this;
    const { sheet, ctx, centerX, centerY } = renderer;
    if (growth.levels[THORN]) renderer.put(sheet.get('thorn'), 1, centerX, centerY);
    if (shield <= 0) return;
    ctx.globalAlpha = SHELL_MIN_ALPHA + (1 - SHELL_MIN_ALPHA) * (shield / shieldMax);
    renderer.put(sheet.get('shell'), 0, centerX, centerY);
    ctx.globalAlpha = 1;
  }
}
