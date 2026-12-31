/**
 * 도트 서바이벌 - 보스와 보물 상자를 캔버스에 그리기
 *
 * 화면 위치 계산과 찍기는 renderer.js의 것을 쓴다. 바닥의 공격 예고는 zone-view.js, 체력 막대와 이름은 boss-view.js가 맡는다.
 */

import { dirIndex } from './sprite-bake.js';
import { BOSS_DIRS, CHEST_DIRS } from './sprites.js';
import { SHADOW_CHEST } from './ground-sprites.js';
import { KING_FRAMES, KING_NORMAL, KING_SOFT, KING_FLAT, KING_TALL } from '../logic/boss-model.js';
import {
  GOLEM_FRAMES, GOLEM_STAND, GOLEM_LEFT, GOLEM_RIGHT, GOLEM_RAISE, GOLEM_SMASH
} from '../logic/golem-model.js';
import { KING_STRIDE, LAND_TIME } from '../logic/king.js';
import { GOLEM_STRIDE, SMASH_TIME } from '../logic/golem.js';
import { KING, PHASE_AIM, PHASE_AIR, PHASE_LAND } from '../logic/constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (높이는 도트, 시간은 초)
   ────────────────────────────────────────── */
const STEP_HEIGHT = 6;            // 대왕이 걸을 때 뛰는 높이
const LEAP_HEIGHT = 70;           // 대왕이 내려찍으려고 뛰어오르는 높이
const LAND_FLAT = 0.6;            // 착지한 뒤 납작한 장면이 이어지는 비율
const GOLEM_BOB = 2;              // 거인이 걸을 때 몸이 오르내리는 높이
const RAISE_FROM = 0.2;           // 겨누기 시작하고 이만큼 지나면 팔을 다 든다(비율)
const SMASH_HOLD = 0.75;          // 내리친 자세가 이어지는 비율
const HIDE_ALPHA = 0.45;          // 주인공을 가릴 때의 진하기
const HIDE_X = 24;
const HIDE_Y = 62;
const HIDE_FRONT = 6;             // 바로 위에 내려앉았을 때도 비쳐 보이게 하는 여유
const CHEST_SPIN = 6;             // 상자가 1초에 넘기는 장면 수
const CHEST_BOB = 2;

const lerp = (a, b, t) => a + (b - a) * t;
const arc = (t) => 4 * t * (1 - t); // 0에서 1까지 가는 동안 솟았다 내려온다

/** 대왕의 지금 장면과 떠 있는 높이 */
function kingPose(slot, hop) {
  const { ground } = KING_STRIDE;
  if (slot.phase === PHASE_AIM) return { frame: slot.left < slot.aimTime * 0.6 ? KING_FLAT : KING_SOFT, lift: 0 };
  if (slot.phase === PHASE_LAND) {
    return { frame: slot.left > LAND_TIME * (1 - LAND_FLAT) ? KING_FLAT : KING_SOFT, lift: 0 };
  }
  if (slot.phase === PHASE_AIR) {
    const t = Math.min(1, 1 - slot.left / slot.airTime);
    return { frame: t < 0.4 || t > 0.8 ? KING_TALL : KING_NORMAL, lift: arc(t) * LEAP_HEIGHT };
  }
  if (hop < ground) return { frame: hop < ground * 0.5 ? KING_FLAT : KING_SOFT, lift: 0 };
  const air = (hop - ground) / (1 - ground);
  return { frame: air < 0.4 ? KING_TALL : KING_NORMAL, lift: arc(air) * STEP_HEIGHT };
}

/** 거인의 지금 장면과 몸이 오른 높이 */
function golemPose(slot, hop) {
  const { ground } = GOLEM_STRIDE;
  if (slot.phase === PHASE_AIM) {
    return { frame: slot.left > slot.aimTime * (1 - RAISE_FROM) ? GOLEM_STAND : GOLEM_RAISE, lift: 0 };
  }
  if (slot.phase === PHASE_LAND) {
    return { frame: slot.left > SMASH_TIME * (1 - SMASH_HOLD) ? GOLEM_SMASH : GOLEM_STAND, lift: 0 };
  }
  if (hop < ground) return { frame: GOLEM_STAND, lift: 0 };
  return { frame: slot.isLeft ? GOLEM_LEFT : GOLEM_RIGHT, lift: arc((hop - ground) / (1 - ground)) * GOLEM_BOB };
}

export class BossPainter {
  constructor(renderer) {
    this.renderer = renderer;
  }

  drawShadow(x, y) {
    this.renderer.put(this.renderer.sheet.get('bossGround').shadow, 0, x, y);
  }

  /** y는 발밑의 화면 높이. 그렸으면 true */
  drawBoss(world, i, y, alpha) {
    const { renderer } = this;
    const { sheet } = renderer;
    const slot = world.bosses.slotOf(i);
    const isKing = world.eKind[i] === KING;
    const { frame, lift } = (isKing ? kingPose : golemPose)(slot, world.eHop[i]);
    const row = (world.eFlash[i] > 0 ? (isKing ? KING_FRAMES : GOLEM_FRAMES) : 0) + frame;
    const x = lerp(world.epx[i], world.ex[i], alpha);
    const dir = dirIndex(world.eAngle[i], BOSS_DIRS);
    // 큰 몸 뒤에 주인공이 묻히면 비쳐 보이게 한다
    const behind = world.ey[i] - renderer.heroY;
    const isHiding = behind > -HIDE_FRONT && behind < HIDE_Y && Math.abs(x - renderer.heroX) < HIDE_X;
    renderer.ctx.globalAlpha = isHiding ? HIDE_ALPHA : 1;
    const isDrawn = renderer.put(
      sheet.get(isKing ? 'king' : 'golem'), row * BOSS_DIRS + dir, renderer.screenX(x), y - Math.round(lift * renderer.k)
    );
    renderer.ctx.globalAlpha = 1;
    return isDrawn;
  }

  /** 상자는 둥실거리며 빛난다. 보스가 쓰러진 자리는 늘 붐비므로 무리보다 위에 그린다 */
  drawChests({ chests }, alpha, clock) {
    if (!chests.count) return;
    const { renderer } = this;
    const { k, sheet } = renderer;
    const bob = Math.round((Math.sin(clock * 4) + 1) * CHEST_BOB * k);
    for (let i = 0; i < chests.count; i++) {
      const x = renderer.screenX(lerp(chests.px[i], chests.x[i], alpha));
      const y = renderer.screenY(lerp(chests.py[i], chests.y[i], alpha));
      renderer.put(sheet.core.shadow, SHADOW_CHEST, x, y);
      renderer.put(sheet.core.glow, 0, x, y - bob - 4 * k);
      renderer.put(sheet.get('bossGround').chest, Math.floor(clock * CHEST_SPIN) % CHEST_DIRS, x, y - bob);
    }
  }
}
