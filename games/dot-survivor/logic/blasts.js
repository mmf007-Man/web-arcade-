/**
 * 도트 서바이벌 - 둥글게 터지는 것 (순수 계산 전용)
 *
 * 별똥별과 씨앗 폭탄이 함께 쓴다. 피해는 터지는 순간 한 번만 주고, 터진 자리는 그림에 쓰려고 잠깐 남겨 둔다.
 */

import { Pool } from './pool.js';

export class Blasts {
  /** weapon은 때리는 무기의 번호, time은 터진 그림이 남아 있는 시간 */
  constructor(world, weapon, max, time) {
    this.world = world;
    this.weapon = weapon;
    this.time = time;
    this.marks = new Pool(max, { x: Float32Array, y: Float32Array, left: Float32Array, shape: Uint8Array });
  }

  clear() {
    this.marks.clear();
  }

  step(dt) {
    const { marks } = this;
    for (let i = marks.count - 1; i >= 0; i--) {
      marks.left[i] -= dt;
      if (marks.left[i] <= 0) marks.remove(i);
    }
  }

  /** (x, y)에서 터뜨린다. shape는 그림의 크기 번호이고, onHit이 있으면 맞은 적의 번호로 부른다 */
  burst(x, y, radius, shape, damage, push, onHit = null) {
    const { world, marks } = this;
    const count = world.collect(x, y, radius);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const dx = world.ex[i] - x;
      const dy = world.ey[i] - y;
      const d = Math.hypot(dx, dy) || 1;
      world.strike(i, damage, dx / d, dy / d, push, this.weapon);
      if (onHit) onHit(i);
    }
    if (marks.isFull) return;     // 그림만 빠지고 피해는 그대로 준다
    const m = marks.add();
    marks.x[m] = x;
    marks.y[m] = y;
    marks.left[m] = this.time;
    marks.shape[m] = shape;
  }
}
