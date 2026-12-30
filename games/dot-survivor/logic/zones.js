/**
 * 도트 서바이벌 - 보스의 바닥 공격 자리 (순수 계산 전용)
 *
 * 먼저 붉은 예고로 보여 주고, 시간이 다 되면 그 안에 발밑이 든 주인공이 맞는다. 한번 정한 자리는 움직이지 않는다.
 * 판정(contains)과 그림(utils/zone-view.js)이 같은 depth()를 쓰므로 보이는 모양이 곧 피해 범위다.
 *   원 : 가운데에서 outer까지          → 어느 쪽으로든 벗어나면 산다
 *   띠 : 보스에게서 곧게 뻗는 띠 여러 갈래 → 띠 옆으로 비켜야 산다
 *   고리: inner와 outer 사이            → 안으로 붙거나 밖으로 멀어져야 산다
 */

import { TAU } from './constants.js';

export const ZONE_CIRCLE = 0;
export const ZONE_BAND = 1;
export const ZONE_RING = 2;
export const ZONE_FLASH = 0.2;    // 내리친 뒤 자리가 사라지는 시간(초)

export class Zone {
  constructor() {
    this.serial = 0;              // 새로 열 때마다 늘어난다. 그림을 다시 만들지 판단하는 데 쓴다
    this.reset();
  }

  reset() {
    this.shape = ZONE_CIRCLE;
    this.x = 0;
    this.y = 0;
    this.outer = 0;               // 원과 고리의 바깥 반지름, 띠의 길이
    this.inner = 0;               // 고리의 안쪽 반지름
    this.half = 0;                // 띠의 절반 폭
    this.arms = 0;                // 띠의 갈래 수
    this.angle = 0;               // 첫 갈래의 방향
    this.total = 0;               // 예고를 보여 주는 시간
    this.left = 0;
    this.isWarning = false;
    this.flash = 0;
  }

  /** 예고를 시작한다. spec에는 모양에 필요한 것만 담는다 */
  open(shape, x, y, time, spec) {
    this.serial++;
    this.reset();
    Object.assign(this, { shape, x, y, total: time, left: time, isWarning: true }, spec);
  }

  step(dt) {
    if (this.isWarning) this.left -= dt;
    else if (this.flash > 0) this.flash -= dt;
  }

  /** 내리치는 순간. 예고를 끝내고 잠깐 번쩍인다 */
  strike() {
    this.isWarning = false;
    this.flash = ZONE_FLASH;
  }

  /** 예고가 시작된 뒤 내리칠 때까지의 진행도(0~1) */
  get ratio() {
    return Math.max(0, Math.min(1, 1 - this.left / this.total));
  }

  /** 지금까지 차오른 거리. 고리는 안쪽 테두리부터 차오른다 */
  get reach() {
    return this.inner + (this.outer - this.inner) * this.ratio;
  }

  /** (dx, dy)만큼 떨어진 자리가 테두리에서 얼마나 안쪽인지. 밖이면 0보다 작다 */
  depth(dx, dy) {
    const d = Math.sqrt(dx * dx + dy * dy);
    if (this.shape === ZONE_CIRCLE) return this.outer - d;
    if (this.shape === ZONE_RING) return Math.min(d - this.inner, this.outer - d);
    let best = -Infinity;
    for (let a = 0; a < this.arms; a++) {
      const angle = this.angle + (a / this.arms) * TAU;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const along = dx * c + dy * s;
      best = Math.max(best, Math.min(this.half - Math.abs(dy * c - dx * s), along, this.outer - along));
    }
    return best;
  }

  contains(x, y) {
    return this.depth(x - this.x, y - this.y) >= 0;
  }
}
