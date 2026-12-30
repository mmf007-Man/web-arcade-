/**
 * 도트 서바이벌 - 숲의 장식: 나무, 바위, 풀 (순수 계산 전용)
 *
 * 땅을 칸으로 나누어 칸마다 늘 같은 장식이 나온다. 주인공이 다른 칸으로 옮겨 갈 때만 둘레의 것을 다시 고른다.
 * 나무와 바위는 길을 막는다. 시련의 원과 보스가 치운 자리는 이 판 동안 비어 있다.
 */

import { hash3 } from './models.js';
import { EVENT_DUST } from './constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트)
   ────────────────────────────────────────── */
const CELL = 58;
const MARGIN = 40;
const MARGIN_BOTTOM = 110;        // 화면 아래 밖에 선 나무도 윗부분은 보인다
const START_CLEAR = 46;           // 시작 자리에는 장식을 두지 않는다
export const MAX_DECOR = 700;
export const DECOR_TREE = 0;
export const DECOR_ROCK = 1;
export const DECOR_GRASS = 2;
const TREE_RATE = 0.15;
const ROCK_RATE = 0.11;
const TREE_RADIUS = 4;
const ROCK_RADIUS = 8;

export class Decor {
  constructor(world) {
    this.world = world;
    this.count = 0;
    this.x = new Float32Array(MAX_DECOR);
    this.y = new Float32Array(MAX_DECOR);
    this.type = new Uint8Array(MAX_DECOR);
    this.variant = new Uint8Array(MAX_DECOR);
    this.radius = new Float32Array(MAX_DECOR); // 0이면 지나갈 수 있다
    this.clearedCells = new Set();
    this.cellX = NaN;             // 지금 장식을 골라 둔 칸
    this.cellY = NaN;
  }

  reset() {
    this.clearedCells.clear();
    this.rebuild();
  }

  /** 화면 크기나 치운 자리가 바뀌었을 때 다시 고른다 */
  rebuild() {
    this.cellX = NaN;
    this.refresh();
  }

  /** (x, y)에서 radius 안에 몸통이 걸치는 나무·바위의 수 */
  countSolids(x, y, radius) {
    let count = 0;
    for (let i = 0; i < this.count; i++) {
      if (!this.radius[i]) continue;
      const reach = radius + this.radius[i];
      const dx = this.x[i] - x;
      const dy = this.y[i] - y;
      if (dx * dx + dy * dy < reach * reach) count++;
    }
    return count;
  }

  /** 걸치는 나무·바위를 없앤다. 다시 와도 그대로 비어 있도록 이 판 동안 기억한다 */
  clearSolids(x, y, radius) {
    if (!this.countSolids(x, y, radius)) return;
    for (let i = 0; i < this.count; i++) {
      if (!this.radius[i]) continue;
      if (Math.hypot(this.x[i] - x, this.y[i] - y) >= radius + this.radius[i]) continue;
      this.clearedCells.add(`${Math.floor(this.x[i] / CELL)},${Math.floor(this.y[i] / CELL)}`);
      this.world.emit(EVENT_DUST, this.x[i], this.y[i]);
    }
    this.rebuild();
  }

  _add(x, y, type, variant, radius) {
    if (this.count >= MAX_DECOR) return;
    if (Math.hypot(x, y) < START_CLEAR && radius) return;
    const i = this.count++;
    this.x[i] = x;
    this.y[i] = y;
    this.type[i] = type;
    this.variant[i] = variant;
    this.radius[i] = radius;
  }

  /** 주인공이 다른 칸으로 옮겨 갔을 때만 둘레의 장식을 다시 고른다 */
  refresh() {
    const { x: heroX, y: heroY, halfW, halfH } = this.world;
    const cellX = Math.floor(heroX / CELL);
    const cellY = Math.floor(heroY / CELL);
    if (cellX === this.cellX && cellY === this.cellY) return;
    this.cellX = cellX;
    this.cellY = cellY;
    this.count = 0;

    const spanX = Math.ceil((halfW + MARGIN) / CELL);
    const up = Math.ceil((halfH + MARGIN) / CELL);
    const down = Math.ceil((halfH + MARGIN_BOTTOM) / CELL);
    for (let cy = cellY - up; cy <= cellY + down; cy++) {
      for (let cx = cellX - spanX; cx <= cellX + spanX; cx++) {
        const pick = hash3(cx, cy, 11);
        // 칸 가장자리는 비워 두어 이웃한 나무·바위 사이로 지나갈 수 있게 한다
        const x = (cx + 0.28 + hash3(cx, cy, 12) * 0.44) * CELL;
        const y = (cy + 0.28 + hash3(cx, cy, 13) * 0.44) * CELL;
        const variant = Math.floor(hash3(cx, cy, 14) * 8);
        const isCleared = this.clearedCells.size > 0 && this.clearedCells.has(`${cx},${cy}`);
        if (pick < TREE_RATE && !isCleared) this._add(x, y, DECOR_TREE, variant, TREE_RADIUS);
        else if (pick < TREE_RATE + ROCK_RATE && !isCleared) this._add(x, y, DECOR_ROCK, variant, ROCK_RADIUS);

        const tufts = Math.floor(hash3(cx, cy, 15) * 3.4);
        for (let i = 0; i < tufts; i++) {
          this._add(
            (cx + hash3(cx, cy, 20 + i)) * CELL, (cy + hash3(cx, cy, 30 + i)) * CELL,
            DECOR_GRASS, Math.floor(hash3(cx, cy, 40 + i) * 16), 0
          );
        }
      }
    }
  }
}
