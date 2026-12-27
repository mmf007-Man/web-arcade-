/**
 * 🗺️ rail-link/logic/board.js
 *
 * 스테이지 글자 지도를 읽어 판을 만들고, 조각 놓기·회수·힌트를 처리한다.
 *
 * 지도 글자
 *   .            빈칸 (조각을 놓을 수 있는 곳)
 *   T M W        나무, 산, 호수
 *   ─ │ └ ┌ ┐ ┘ ┼  고정 선로
 *   ═ ║          중간역이 있는 고정 직선 선로
 *   S G          출발역, 도착역
 *   1 2 3        터널 (같은 숫자 두 개가 짝)
 */

import { DIR, PIECES, PIECE_TYPES, trace } from './track.js';

const OBSTACLES = { T: 'tree', M: 'mountain', W: 'lake' };
const STOPS = { '═': 'h', '║': 'v' };
const SYMBOL_TO_PIECE = Object.fromEntries(PIECE_TYPES.map((type) => [PIECES[type].symbol, type]));

export class Board {
  constructor(stage) {
    this.stage = stage;
    this.rows = stage.map.length;
    this.cols = stage.map[0].length;
    this.cells = [];
    this.start = null;
    this.goal = null;
    this.stops = [];
    this.tunnels = [];
    this.placed = new Map();     // 칸 번호 → 놓은 조각
    this.remaining = {};
    this._parse();
    this.reset();
    this.solution = this._parseSolution();
  }

  keyOf(r, c) {
    return r * this.cols + c;
  }

  cellAt(r, c) {
    if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return null;
    return this.cells[this.keyOf(r, c)];
  }

  /** 그 칸의 선로(고정이거나 놓은 것). 없으면 null */
  pieceAt(r, c) {
    const cell = this.cellAt(r, c);
    if (!cell) return null;
    return cell.piece || this.placed.get(this.keyOf(r, c)) || null;
  }

  placedAt(r, c) {
    return this.placed.get(this.keyOf(r, c)) || null;
  }

  isBlank(r, c) {
    const cell = this.cellAt(r, c);
    return Boolean(cell) && cell.kind === 'blank';
  }

  /** 보관함에 있는 조각 종류 (정해진 순서) */
  get trayTypes() {
    return PIECE_TYPES.filter((type) => this.stage.tray[type] > 0);
  }

  reset() {
    this.placed.clear();
    this.remaining = {};
    PIECE_TYPES.forEach((type) => {
      this.remaining[type] = this.stage.tray[type] || 0;
    });
  }

  /** 조각을 놓는다. 이미 있던 조각은 보관함으로 돌아간다. 놓지 못하면 false */
  place(r, c, type) {
    if (!this.isBlank(r, c)) return false;
    const old = this.placedAt(r, c);
    if (old === type || !(this.remaining[type] > 0)) return false;
    if (old) this.remove(r, c);
    this.placed.set(this.keyOf(r, c), type);
    this.remaining[type]--;
    return true;
  }

  /** 놓은 조각을 회수하고 그 종류를 돌려준다. 없으면 null */
  remove(r, c) {
    const type = this.placedAt(r, c);
    if (!type) return null;
    this.placed.delete(this.keyOf(r, c));
    this.remaining[type]++;
    return type;
  }

  /**
   * 정답 조각 하나를 놓는다. 자리나 보관함을 막는 잘못된 조각은 먼저 회수한다.
   * @returns {{r: number, c: number, type: string, removed: object[]}|null} 이미 정답대로면 null
   */
  applyHint() {
    const target = this.solution.find(({ r, c, type }) => this.placedAt(r, c) !== type);
    if (!target) return null;
    const removed = [];
    const takeBack = (r, c) => removed.push({ r, c, type: this.remove(r, c) });

    if (this.placedAt(target.r, target.c)) takeBack(target.r, target.c);
    if (this.remaining[target.type] <= 0) {
      const isRight = (key, type) => this.solution.some((item) => this.keyOf(item.r, item.c) === key
        && item.type === type);
      const wrong = [...this.placed].find(([key, type]) => type === target.type && !isRight(key, type));
      if (!wrong) return null; // 보관함이 정답보다 모자란 판은 없으므로 여기에 오지 않는다
      takeBack(Math.floor(wrong[0] / this.cols), wrong[0] % this.cols);
    }
    this.place(target.r, target.c, target.type);
    return { ...target, removed };
  }

  _parse() {
    const { map, start, goal, tunnels = {} } = this.stage;
    const mouths = {};
    map.forEach((line, r) => {
      [...line].forEach((symbol, c) => {
        const cell = { r, c, kind: 'blank', piece: null };
        if (OBSTACLES[symbol]) {
          cell.kind = OBSTACLES[symbol];
        } else if (STOPS[symbol]) {
          cell.kind = 'stop';
          cell.piece = STOPS[symbol];
          this.stops.push(cell);
        } else if (SYMBOL_TO_PIECE[symbol]) {
          cell.kind = 'rail';
          cell.piece = SYMBOL_TO_PIECE[symbol];
        } else if (symbol === 'S') {
          cell.kind = 'start';
          cell.dir = DIR[start];
          this.start = cell;
        } else if (symbol === 'G') {
          cell.kind = 'goal';
          cell.dir = DIR[goal];
          this.goal = cell;
        } else if (tunnels[symbol]) {
          mouths[symbol] = mouths[symbol] || [];
          cell.kind = 'tunnel';
          cell.pair = Number(symbol);
          cell.dir = DIR[tunnels[symbol][mouths[symbol].length]]; // 방향은 읽는 순서대로 적혀 있다
          mouths[symbol].push(cell);
          this.tunnels.push(cell);
        } else if (symbol !== '.') {
          throw new Error(`알 수 없는 지도 글자입니다: ${symbol}`);
        }
        this.cells.push(cell);
      });
    });
    Object.values(mouths).forEach(([a, b]) => {
      a.exit = b;
      b.exit = a;
    });
  }

  /** solution 지도에서 빈칸에 놓을 조각만 뽑아, 출발역에서 가까운 차례로 늘어놓는다 */
  _parseSolution() {
    const items = [];
    this.stage.solution.forEach((line, r) => {
      [...line].forEach((symbol, c) => {
        if (this.isBlank(r, c) && SYMBOL_TO_PIECE[symbol]) items.push({ r, c, type: SYMBOL_TO_PIECE[symbol] });
      });
    });
    items.forEach(({ r, c, type }) => this.placed.set(this.keyOf(r, c), type));
    const order = trace(this).path.map(({ r, c }) => this.keyOf(r, c));
    this.placed.clear();
    return items.sort((a, b) => order.indexOf(this.keyOf(a.r, a.c)) - order.indexOf(this.keyOf(b.r, b.c)));
  }
}
