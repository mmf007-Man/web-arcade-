/**
 * 도트 서바이벌 - 바위 골렘과 심술 버섯을 캔버스에 그리기
 *
 * 화면 위치 계산과 찍기는 renderer.js의 것을 쓴다. 굽는 차례는 sprites.js가 정한다.
 * 심술 버섯이 터질 자리는 보스의 공격 예고와 같은 색이다. 여럿이 겹쳐도 하나하나 알아보도록, 무리 위에는 테두리만 덮는다.
 */

import { dirIndex, TILT } from './sprite-bake.js';
import {
  ATTACK_ZONE, ATTACK_FULL, ATTACK_COVER, SHADOW_STONE, attackSpot, groundBox, paintDisc, drawSlam
} from './ground-sprites.js';
import { STONE_FRAMES, STONE_STAND, STONE_LEFT, STONE_RIGHT, buildStone } from '../logic/stone-model.js';
import {
  SHROOM_FRAMES, SHROOM_NORMAL, SHROOM_FLAT, SHROOM_TALL, SWELL_FRAMES, buildShroom, buildSwell
} from '../logic/shroom-model.js';
import { STONE_GROUND, stepOf } from '../logic/stones.js';
import { BURST_RADIUS, BURST_TIME } from '../logic/shrooms.js';
import { HOP_GROUND } from '../logic/crowd.js';
import { TAU } from '../logic/constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (높이는 도트)
   ────────────────────────────────────────── */
const DIRS = 16;
const STONE_LIFT = 2.5;           // 골렘이 발을 옮길 때 몸이 오르는 높이. 슬라임처럼 뛰지 않고 쿵쿵 걷는다
const SHROOM_LIFT = 5;
const BLINK_SLOW = 5;             // 부푼 버섯이 1초에 하얗게 깜빡이는 횟수. 터질 때가 되면 빨라진다
const BLINK_FAST = 12;
const HURRY_FROM = 0.6;           // 이만큼 지나면 빨라진다(비율)
const BURST_FRAMES = 3;
const COVER_WIDTH = 4;            // 무리 위에 덮는 테두리의 폭

const SMOKE_LIGHT = [255, 214, 150];
const SMOKE_HOT = [255, 118, 78];
const SMOKE_DARK = [176, 52, 118];

const lerp = (a, b, t) => a + (b - a) * t;
const arc = (t) => 4 * t * (1 - t); // 0에서 1까지 가는 동안 솟았다 내려온다

/** 터진 자리. 뭉게뭉게한 포자 구름이 피해 범위 끝까지 밀려 나가며 옅어진다 */
function drawBurst(atlas, group, frame) {
  const front = [0.62, 0.88, 1][frame];
  const hollow = [0, 0.38, 0.7][frame]; // 가운데부터 비어 간다
  paintDisc(atlas, group, frame, BURST_RADIUS, (d, angle, x, y) => {
    const t = d / BURST_RADIUS;
    const puff = 0.1 * Math.abs(Math.sin(angle * 4.5 + frame));
    if (t > front - 0.1 + puff || t < hollow - puff) {
      return (x + y) % 2 && t < front ? [SMOKE_DARK, 60 - frame * 16] : null;
    }
    if (t > front - 0.2 + puff) return [SMOKE_LIGHT, 235 - frame * 55];
    if (t < 0.34 && !frame) return [SMOKE_LIGHT, 245];
    return [(x + y) % 2 || t < front - 0.34 ? SMOKE_HOT : SMOKE_DARK, 205 - frame * 55];
  });
}

/** 터질 자리의 겹. 바닥과 차오르는 쪽은 대왕의 내려찍기와 같고, 덮는 겹은 안쪽을 비운다 */
function drawWarning(atlas, group, layer) {
  if (layer !== ATTACK_COVER) {
    drawSlam(atlas, group, layer, BURST_RADIUS);
    return;
  }
  paintDisc(atlas, group, layer, BURST_RADIUS, (d) => (
    BURST_RADIUS - d < COVER_WIDTH ? attackSpot(ATTACK_COVER, BURST_RADIUS - d, false, 0) : null
  ));
}

/** 괴물마다 굽는 그림. 모형의 그림 번호는 (번쩍임 × 장면 수 + 장면) × 방향 수 + 방향 */
export const MONSTER_PAGES = {
  stone: (page) => page.turning(STONE_FRAMES, buildStone, DIRS, true),
  shroom: (page) => ({
    walk: page.turning(SHROOM_FRAMES, buildShroom, DIRS, true),
    swell: page.turning(SWELL_FRAMES, buildSwell, DIRS, true),
    warning: page.painted(groundBox(BURST_RADIUS), 3, drawWarning),
    burst: page.painted(groundBox(BURST_RADIUS), BURST_FRAMES, drawBurst)
  })
};

function stonePose(hop) {
  const step = stepOf(hop);
  if (step < STONE_GROUND) return { frame: STONE_STAND, lift: 0 };
  const lift = arc((step - STONE_GROUND) / (1 - STONE_GROUND)) * STONE_LIFT;
  return { frame: hop < 0.5 ? STONE_LEFT : STONE_RIGHT, lift };
}

function shroomPose(hop) {
  if (hop < HOP_GROUND) return { frame: SHROOM_FLAT, lift: 0 };
  const air = (hop - HOP_GROUND) / (1 - HOP_GROUND);
  return { frame: air < 0.4 ? SHROOM_TALL : SHROOM_NORMAL, lift: arc(air) * SHROOM_LIFT };
}

export class MonsterPainter {
  /** first는 부푼 버섯을 줄에 걸 때 쓰는 첫 번호 */
  constructor(renderer, first) {
    this.renderer = renderer;
    this.first = first;
  }

  drawStone(world, i, y, alpha) {
    const { frame, lift } = stonePose(world.eHop[i]);
    return this._drawWalker(this.renderer.sheet.get('stone'), STONE_FRAMES, frame, lift, world, i, y, alpha);
  }

  drawShroom(world, i, y, alpha) {
    const { frame, lift } = shroomPose(world.eHop[i]);
    return this._drawWalker(this.renderer.sheet.get('shroom').walk, SHROOM_FRAMES, frame, lift, world, i, y, alpha);
  }

  /** y는 발밑의 화면 높이. 그렸으면 true */
  _drawWalker(group, frames, frame, lift, world, i, y, alpha) {
    const { renderer } = this;
    const row = (world.eFlash[i] > 0 ? frames : 0) + frame;
    const x = renderer.screenX(lerp(world.epx[i], world.ex[i], alpha));
    const top = y - Math.round(lift * renderer.k);
    if (!renderer.put(group, row * DIRS + dirIndex(world.eAngle[i], DIRS), x, top)) return false;
    renderer.gearView.defense.drawFrozen(world, i, x, top);
    return true;
  }

  /** 바닥의 붉은 원과 터진 자리. 물체보다 먼저 그린다. 가운데부터 차올라 가득 차는 순간 터진다 */
  drawGround({ shrooms }) {
    const { swells, bursts } = shrooms;
    if (!swells.count && !bursts.count) return;
    const { renderer } = this;
    const { ctx, k } = renderer;
    const { warning, burst } = renderer.sheet.get('shroom');
    for (let b = 0; b < bursts.count; b++) {
      const frame = Math.min(BURST_FRAMES - 1, Math.floor((1 - bursts.left[b] / BURST_TIME) * BURST_FRAMES));
      renderer.put(burst, frame, renderer.screenX(bursts.x[b]), renderer.screenY(bursts.y[b]));
    }
    for (let s = 0; s < swells.count; s++) {
      const x = renderer.screenX(swells.x[s]);
      const y = renderer.screenY(swells.y[s]);
      const reach = BURST_RADIUS * shrooms.ratio(s) * k;
      renderer.put(warning, ATTACK_ZONE, x, y);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, reach, reach * TILT, 0, 0, TAU);
      ctx.clip();
      renderer.put(warning, ATTACK_FULL, x, y);
      ctx.restore();
    }
  }

  /** 부푼 버섯의 그림자를 그리고 앞뒤 순서에 끼워 넣는다 */
  queueSwells({ shrooms: { swells } }) {
    const { renderer } = this;
    for (let s = 0; s < swells.count; s++) {
      const y = renderer.screenY(swells.y[s]);
      renderer.put(renderer.sheet.core.shadow, SHADOW_STONE, renderer.screenX(swells.x[s]), y);
      renderer.queue(this.first + s, y);
    }
  }

  drawSwell({ shrooms }, s, y) {
    const { renderer } = this;
    const { swells } = shrooms;
    const ratio = shrooms.ratio(s);
    const gone = swells.total[s] - swells.left[s];
    const isWhite = (gone * (ratio < HURRY_FROM ? BLINK_SLOW : BLINK_FAST)) % 1 > 0.6;
    const frame = Math.min(SWELL_FRAMES - 1, Math.floor(ratio * SWELL_FRAMES));
    const row = (isWhite ? SWELL_FRAMES : 0) + frame;
    renderer.put(
      renderer.sheet.get('shroom').swell, row * DIRS + dirIndex(swells.angle[s], DIRS), renderer.screenX(swells.x[s]), y
    );
  }

  /** 붉은 원의 테두리가 무리에 가려지지 않도록 물체를 모두 그린 뒤에 덮는다 */
  drawCovers({ shrooms: { swells } }) {
    const { renderer } = this;
    for (let s = 0; s < swells.count; s++) {
      renderer.put(
        renderer.sheet.get('shroom').warning, ATTACK_COVER, renderer.screenX(swells.x[s]), renderer.screenY(swells.y[s])
      );
    }
  }
}
