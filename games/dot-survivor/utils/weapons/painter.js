/**
 * 도트 서바이벌 - 무기를 그리는 틀
 *
 * 무기마다의 그림 파일이 물려받아 쓴다. 바닥 효과는 drawGround()에서 물체보다 먼저 그리고, 서 있는 것은
 * queueItems()에서 place()로 앞뒤 순서에 끼워 넣은 뒤 drawItem()에서 그린다. unit은 규칙(logic/weapons/), stats는 지금 수치다.
 */

import { TILT } from '../sprite-bake.js';
import { SHADOW_SMALL } from '../ground-sprites.js';

const SHOT_LIFT = 7;              // 날아가는 것의 높이(도트)
const SHOT_START_LIFT = 16;       // 손 높이에서 나와 내려온다
const SHOT_DROP_TIME = 0.12;
export const SHOT_DIRS = 16;      // 날아가는 것의 방향 수

export const lerp = (a, b, t) => a + (b - a) * t;

export class WeaponPainter {
  /** base는 줄에 걸 때 쓰는 이 무기의 첫 번호 */
  constructor(renderer, base) {
    this.renderer = renderer;
    this.base = base;
  }

  drawGround() {}

  queueItems() {}

  drawItem() {}

  /** (x, y)에 선 것을 앞뒤 순서에 끼워 넣는다. shadow가 있으면 그림자를 먼저 그린다 */
  place(item, x, y, shadow = null, index = 0) {
    const { renderer } = this;
    const row = renderer.screenY(y);
    if (shadow) renderer.put(shadow, index, renderer.screenX(x), row);
    renderer.queue(this.base + item, row);
  }

  /** 날아가는 것 묶음(logic/pool.js)을 모두 끼워 넣는다 */
  placePool(pool, alpha) {
    const { shadow } = this.renderer.sheet.core;
    for (let i = 0; i < pool.count; i++) {
      this.place(i, lerp(pool.px[i], pool.x[i], alpha), lerp(pool.py[i], pool.y[i], alpha), shadow, SHADOW_SMALL);
    }
  }

  /** 던진 뒤 age초가 지난 것의 높이(캔버스 픽셀) */
  shotLift(age) {
    return Math.round(lerp(SHOT_START_LIFT, SHOT_LIFT, Math.min(1, age / SHOT_DROP_TIME)) * this.renderer.k);
  }

  /** 주인공 둘레에서 from부터 to까지의 부채꼴 안쪽만 그리게 한다. draw를 부른 뒤 되돌린다 */
  clipFan(radius, from, to, isCounter, draw) {
    const { ctx, centerX: x, centerY: y, k } = this.renderer;
    const reach = radius * 1.2 * k;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.ellipse(x, y, reach, reach * TILT, 0, from, to, isCounter);
    ctx.closePath();
    ctx.clip();
    draw();
    ctx.restore();
  }
}

/** 남은 시간에 맞는 장면. left가 total에서 0으로 줄어드는 동안 frames장을 차례로 보여 준다 */
export function frameOf(left, total, frames) {
  return Math.max(0, Math.min(frames - 1, Math.floor((1 - left / total) * frames)));
}
