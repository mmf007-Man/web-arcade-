/**
 * 도트 서바이벌 - 별 상인 (순수 계산 전용)
 *
 * 밤 하나를 넘길 때마다(6, 11, 16…웨이브가 시작될 때) 큰 별과 함께 온다.
 *   - 오면 바로 용기를 준다. 이어서 열리는 용기의 나무에서 쓸 수 있다.
 *   - 진화와 카드를 모두 고른 뒤, 살 수 있는 필살기가 하나라도 있으면 상점을 연다. 없으면 열지 않고 떠난다.
 *   - 떠날 때 EVENT_MERCHANT로 알린다. 상점을 열었는지와 상관없이 밤마다 한 번이다.
 */

import { EVENT_MERCHANT } from './constants.js';
import { STAR_FALL_TIME } from './waves.js';

export const GIFT_COURAGE = 1;    // 올 때마다 주는 용기

export class Merchant {
  constructor(world) {
    this.world = world;
    this.reset();
  }

  reset() {
    this.isHere = false;          // 밤을 넘겨 와 있는지
    this.wait = 0;                // 큰 별이 다 내려올 때까지 남은 시간
    this.isTrading = false;       // 이번에 하나라도 팔았는지. 다 팔아도 화면이 닫을 때까지 열려 있다
  }

  /** 밤을 넘겼다 */
  plan() {
    if (this.isHere) this.leave(); // 카드를 고르지 않은 채 다음 밤이 왔다
    this.isHere = true;
    this.wait = STAR_FALL_TIME;
  }

  /** 지금 상점을 열어야 하는지 */
  get isReady() {
    return this.isHere && this.wait <= 0 && !this.world.growth.pending &&
      (this.isTrading || this.world.ultimates.hasBuy);
  }

  /** 용기의 나무보다 먼저 부른다 */
  step(dt) {
    if (!this.isHere) return;
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.world.trials.courage += GIFT_COURAGE;
    }
    if (this.wait <= 0 && !this.world.growth.pending && !this.isReady) this.leave();
  }

  sell(id) {
    if (!this.world.ultimates.buy(id)) return false;
    this.isTrading = true;
    return true;
  }

  leave() {
    const { world } = this;
    this.isHere = false;
    this.isTrading = false;
    world.emit(EVENT_MERCHANT, world.x, world.y);
  }
}
