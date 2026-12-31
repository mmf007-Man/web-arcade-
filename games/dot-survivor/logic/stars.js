/**
 * 도트 서바이벌 - 별 조각 (순수 계산 전용)
 *
 * 가까이 가면 끌려와 주워진다. 자리가 모자라면 가장 멀리 두고 온 조각을 새 조각에 합쳐,
 * 수는 늘지 않으면서 경험치는 사라지지 않는다.
 */

import { HERO_RADIUS } from './constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_STARS = 80;
const PULL_RADIUS = 44;           // 이 안에 들어오면 끌려오기 시작한다
const PICK_RADIUS = HERO_RADIUS + 4;
const PULL_START = 70;            // 끌려오는 속도와 빨라지는 정도
const PULL_ACCEL = 420;

export class Stars {
  constructor() {
    this.count = 0;
    this.dropped = 0;
    this.x = new Float32Array(MAX_STARS);
    this.y = new Float32Array(MAX_STARS);
    this.px = new Float32Array(MAX_STARS); // 직전 위치
    this.py = new Float32Array(MAX_STARS);
    this.speed = new Float32Array(MAX_STARS); // 0이면 아직 바닥에 놓여 있다
    this.value = new Float32Array(MAX_STARS);
    this.seed = new Float32Array(MAX_STARS); // 조각마다 도는 때를 어긋나게 하는 값(0~1)
    this.fields = [this.x, this.y, this.px, this.py, this.speed, this.value, this.seed];
  }

  reset() {
    this.count = 0;
    this.dropped = 0;
  }

  /** 주인공이 (heroX, heroY)에 있을 때 (x, y)에 떨어뜨린다 */
  drop(x, y, value, heroX, heroY) {
    let total = value;
    if (this.count >= MAX_STARS) {
      let far = 0;
      let farD2 = -1;
      for (let i = 0; i < this.count; i++) {
        const d2 = (this.x[i] - heroX) ** 2 + (this.y[i] - heroY) ** 2;
        if (d2 <= farD2) continue;
        farD2 = d2;
        far = i;
      }
      total += this.value[far];
      this._remove(far);
    }
    const i = this.count++;
    this.x[i] = x;
    this.y[i] = y;
    this.px[i] = x;
    this.py[i] = y;
    this.speed[i] = 0;
    this.value[i] = total;
    this.seed[i] = (this.dropped++ * 0.618) % 1;
  }

  _remove(i) {
    const last = --this.count;
    if (i === last) return;
    for (let f = 0; f < this.fields.length; f++) this.fields[f][i] = this.fields[f][last];
  }

  /** 끌어당기고, 이번에 주운 경험치를 돌려준다. pullFactor는 끌어당기는 거리에 곱한다 */
  step(dt, heroX, heroY, pullFactor = 1) {
    const pull = PULL_RADIUS * pullFactor;
    let gained = 0;
    for (let i = this.count - 1; i >= 0; i--) {
      this.px[i] = this.x[i];
      this.py[i] = this.y[i];
      const dx = heroX - this.x[i];
      const dy = heroY - this.y[i];
      const d2 = dx * dx + dy * dy;
      if (!this.speed[i]) {
        if (d2 > pull * pull) continue;
        this.speed[i] = PULL_START;
      }
      this.speed[i] += PULL_ACCEL * dt;
      const d = Math.sqrt(d2);
      const move = this.speed[i] * dt;
      if (d <= PICK_RADIUS + move) {
        gained += this.value[i];
        this._remove(i);
        continue;
      }
      this.x[i] += (dx / d) * move;
      this.y[i] += (dy / d) * move;
    }
    return gained;
  }
}
