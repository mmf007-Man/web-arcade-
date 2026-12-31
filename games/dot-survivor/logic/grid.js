/**
 * 도트 서바이벌 - 공간 격자 (순수 계산 전용)
 *
 * 적을 칸에 나눠 담아, 가까이 있는 것끼리만 살핀다. 칸마다 첫 적, 적마다 같은 칸의 다음 적을 적어 둔다.
 * 보스는 칸보다 크므로 담지 않고 bosses.js가 따로 살핀다.
 */

import { MAX_ENEMY_RADIUS, BAT, STONE, isBoss } from './constants.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트)
   ────────────────────────────────────────── */
export const LEAVE_MARGIN = 90;   // 화면 밖으로 이보다 멀어진 적은 반대편으로 옮기거나 치운다
const CELL = MAX_ENEMY_RADIUS * 2;
const PUSH_SHARE = 0.4;           // 겹친 깊이 중 한 번에 양쪽이 각각 물러나는 비율
const HEAVY_SHARE = 0.04;         // 바위 골렘이 가벼운 적과 겹쳤을 때 물러나는 비율. 나머지는 상대가 물러난다

const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

export class Grid {
  constructor(world, maxEnemies) {
    this.world = world;
    this.cols = 0;
    this.rows = 0;
    this.left = 0;
    this.top = 0;
    this.head = new Int16Array(0);
    this.next = new Int16Array(maxEnemies);
    this.near = new Int16Array(maxEnemies); // collect()가 찾은 적의 번호
  }

  _cellX(x) {
    return clamp(0, Math.floor((x - this.left) / CELL), this.cols - 1);
  }

  _cellY(y) {
    return clamp(0, Math.floor((y - this.top) / CELL), this.rows - 1);
  }

  build() {
    const { world } = this;
    const halfW = world.halfW + LEAVE_MARGIN + CELL;
    const halfH = world.halfH + LEAVE_MARGIN + CELL;
    this.cols = Math.ceil((halfW * 2) / CELL);
    this.rows = Math.ceil((halfH * 2) / CELL);
    this.left = world.x - halfW;
    this.top = world.y - halfH;
    const cells = this.cols * this.rows;
    if (this.head.length < cells) this.head = new Int16Array(cells);
    this.head.fill(-1);
    for (let i = 0; i < world.enemyCount; i++) {
      if (isBoss(world.eKind[i])) continue; // 칸보다 크므로 bosses.js가 따로 살핀다
      const cell = this._cellY(world.ey[i]) * this.cols + this._cellX(world.ex[i]);
      this.next[i] = this.head[cell];
      this.head[cell] = i;
    }
  }

  /** 같은 칸과 이웃한 네 칸만 살펴 짝마다 한 번씩 민다. 나머지 네 칸은 이웃 쪽에서 살핀다. 박쥐는 밀지 않는다 */
  separate() {
    const { world, cols, rows, head, next } = this;
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const cell = cy * cols + cx;
        for (let i = head[cell]; i >= 0; i = next[i]) {
          if (world.eKind[i] === BAT) continue;
          this._pushAgainst(i, next[i]);
          if (cx + 1 < cols) this._pushAgainst(i, head[cell + 1]);
          if (cy + 1 >= rows) continue;
          if (cx > 0) this._pushAgainst(i, head[cell + cols - 1]);
          this._pushAgainst(i, head[cell + cols]);
          if (cx + 1 < cols) this._pushAgainst(i, head[cell + cols + 1]);
        }
      }
    }
  }

  _pushAgainst(i, first) {
    const { ex, ey, eRadius, eKind } = this.world;
    const { next } = this;
    for (let j = first; j >= 0; j = next[j]) {
      const dx = ex[j] - ex[i];
      const dy = ey[j] - ey[i];
      const d2 = dx * dx + dy * dy;
      const min = eRadius[i] + eRadius[j];
      if (d2 >= min * min || eKind[j] === BAT) continue;
      const d = Math.sqrt(d2);
      let mine = PUSH_SHARE;
      let yours = PUSH_SHARE;
      if ((eKind[i] === STONE) !== (eKind[j] === STONE)) {
        mine = eKind[i] === STONE ? HEAVY_SHARE : PUSH_SHARE * 2 - HEAVY_SHARE;
        yours = PUSH_SHARE * 2 - mine;
      }
      // 완전히 겹쳤으면 번호로 정한 방향으로 가른다
      const nx = d > 0.001 ? dx / d : Math.cos(i * 2.4);
      const ny = d > 0.001 ? dy / d : Math.sin(i * 2.4);
      ex[i] -= nx * (min - d) * mine;
      ey[i] -= ny * (min - d) * mine;
      ex[j] += nx * (min - d) * yours;
      ey[j] += ny * (min - d) * yours;
    }
  }

  /** 나무·바위 둘레의 칸만 살펴 적을 밀어낸다. 박쥐는 위로 날아 지나간다 */
  blockByDecor() {
    const { world } = this;
    const { decor } = world;
    for (let k = 0; k < decor.count; k++) {
      const r = decor.radius[k];
      if (!r) continue;
      const reach = r + MAX_ENEMY_RADIUS;
      const x = decor.x[k];
      const y = decor.y[k];
      const x1 = this._cellX(x + reach);
      const y1 = this._cellY(y + reach);
      for (let cy = this._cellY(y - reach); cy <= y1; cy++) {
        for (let cx = this._cellX(x - reach); cx <= x1; cx++) {
          for (let i = this.head[cy * this.cols + cx]; i >= 0; i = this.next[i]) {
            const dx = world.ex[i] - x;
            const dy = world.ey[i] - y;
            const d2 = dx * dx + dy * dy;
            const min = r + world.eRadius[i];
            if (d2 >= min * min || world.eKind[i] === BAT) continue;
            const d = Math.sqrt(d2);
            const nx = d ? dx / d : 1;
            const ny = d ? dy / d : 0;
            // 정면으로 부딪쳐 멈춰 서지 않도록 옆으로도 조금 흘린다
            const slide = (world.eId[i] % 2 ? 1 : -1) * 0.25;
            world.ex[i] = x + nx * min - ny * slide;
            world.ey[i] = y + ny * min + nx * slide;
          }
        }
      }
    }
  }

  /** (x, y)에서 radius 안의 칸에 있는 적 가운데 test(번호)가 참인 것이 있는지. near를 건드리지 않는다 */
  someAround(x, y, radius, test) {
    const x1 = this._cellX(x + radius);
    const y1 = this._cellY(y + radius);
    for (let cy = this._cellY(y - radius); cy <= y1; cy++) {
      for (let cx = this._cellX(x - radius); cx <= x1; cx++) {
        for (let i = this.head[cy * this.cols + cx]; i >= 0; i = this.next[i]) {
          if (test(i)) return true;
        }
      }
    }
    return false;
  }

  /** (x, y)에서 radius 안에 몸통이 걸친 적을 near에 담고 그 수를 돌려준다 */
  collect(x, y, radius) {
    const { world } = this;
    const reach = radius + MAX_ENEMY_RADIUS;
    const x1 = this._cellX(x + reach);
    const y1 = this._cellY(y + reach);
    let count = 0;
    for (let cy = this._cellY(y - reach); cy <= y1; cy++) {
      for (let cx = this._cellX(x - reach); cx <= x1; cx++) {
        for (let i = this.head[cy * this.cols + cx]; i >= 0; i = this.next[i]) {
          if (world.eHp[i] <= 0) continue;
          const dx = world.ex[i] - x;
          const dy = world.ey[i] - y;
          const touch = radius + world.eRadius[i];
          if (dx * dx + dy * dy < touch * touch) this.near[count++] = i;
        }
      }
    }
    return world.bosses.collect(x, y, radius, count);
  }
}
