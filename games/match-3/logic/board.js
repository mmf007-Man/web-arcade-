/**
 * 매치 3 - 판 로직 (순수 계산 전용)
 *
 * DOM·타이머·저장소를 쓰지 않는다. 공개 메서드는 호출 즉시 grid를 최종 상태로 만들고,
 * 그 사이에 일어난 일을 steps로 돌려준다. 화면은 steps를 순서대로 재생하기만 하면 된다.
 *
 * steps의 좌표는 모두 "두 보석을 맞바꾼 뒤"의 판을 기준으로 한다.
 * 즉 trySwap을 재생할 때는 a와 b의 보석을 먼저 맞바꾼 다음 steps를 적용한다.
 */

export const COLS = 7;
export const ROWS = 8;
export const COLORS = 6;

const RAINBOW_COLOR = -1;

// 점수
const SCORE_CLEARED = 10;
const SCORE_CREATED = 50;
const SCORE_ACTIVATED = 30;

// 연쇄가 이보다 길어지면 새 보석을 맞춰지지 않는 색으로만 떨어뜨려 연쇄를 끝낸다
const LONG_CASCADE = 30;

// 조건에 맞는 판을 찾을 때의 시도 횟수 상한
const RESET_ATTEMPTS = 2000;
const SHUFFLE_ATTEMPTS = 40;
const SHUFFLE_ROUNDS = 30;
const REPAIR_LIMIT = 120;

/** 주입된 난수가 한쪽으로 치우쳤을 때(예: 항상 0) 대신 쓰는 난수 */
function createBackupRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng, n) {
  return Math.min(n - 1, Math.floor(rng() * n));
}

export class Board {
  constructor({ cols = COLS, rows = ROWS, colors = COLORS, rng = Math.random } = {}) {
    if (cols < 3 || rows < 3 || colors < 4) {
      throw new RangeError('판은 3×3 이상, 색은 4가지 이상이어야 합니다.');
    }
    this.cols = cols;
    this.rows = rows;
    this.colors = colors;
    this.rng = rng;
    this.grid = [];
    this._nextId = 1;
    this.reset();
  }

  // ==========================================
  // 공개 메서드
  // ==========================================

  /** 맞춰진 줄이 없고 가능한 수가 있는 새 판을 만든다. id는 이전 판과 겹치지 않게 이어서 매긴다. */
  reset() {
    const backup = createBackupRng(this._nextId);
    for (let attempt = 0; attempt < RESET_ATTEMPTS; attempt++) {
      const rng = attempt < RESET_ATTEMPTS / 2 ? this.rng : backup;
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          this.grid[r][c] = this._newCell(this._pickSafeColor(r, c, rng));
        }
      }
      if (this.hasMoves()) return;
    }
  }

  /** 인접한 두 칸을 바꾼다. 맞춰지지 않으면 판을 그대로 두고 valid=false를 준다. */
  trySwap(a, b) {
    if (!this._canSwap(a, b)) return { valid: false, steps: [] };

    const isCombo = this._isSpecialCombo(a, b);
    this._swapCells(a, b);
    const first = isCombo ? this._blastCombo(a, b) : this._blastMatches([b, a]);
    return { valid: true, steps: this._resolve(first) };
  }

  /** 한 칸을 없앤다. 특수 보석이면 발동한다. */
  hammer(pos) {
    if (!this._inside(pos)) return { valid: false, steps: [] };

    const blast = this._createBlast();
    this._hit(blast, pos.r, pos.c);
    this._runBlast(blast);
    return { valid: true, steps: this._resolve(blast) };
  }

  /**
   * 보석을 뒤섞는다. 특수 보석은 그대로 유지하고, 실제로 자리가 바뀐 보석만 moves에 담는다.
   * 한 색이 너무 많아 자리만 바꿔서는 불가능한 판이면 많은 색의 일부를 적은 색으로 바꾼다.
   */
  shuffle() {
    const origin = new Map();
    this._forEach((cell, r, c) => origin.set(cell.id, { r, c }));

    const backup = createBackupRng(this._nextId);
    for (let round = 0; round < SHUFFLE_ROUNDS; round++) {
      if (round > 0) this._balanceColors();
      if (this._arrange(round === 0 ? this.rng : backup, backup)) break;
    }

    const moves = [];
    this._forEach((cell, r, c) => {
      const from = origin.get(cell.id);
      if (from.r !== r || from.c !== c) moves.push({ id: cell.id, from, to: { r, c } });
    });
    return { moves };
  }

  hasMoves() {
    return this.findHint() !== null;
  }

  /** 가능한 수를 하나 찾는다. 특수 보석끼리의 교환과 무지개 교환도 가능한 수로 본다. */
  findHint() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const a = { r, c };
        for (const b of [{ r, c: c + 1 }, { r: r + 1, c }]) {
          if (this._canSwap(a, b)) return { a, b };
        }
      }
    }
    return null;
  }

  // ==========================================
  // 교환 판정
  // ==========================================

  _inside(pos) {
    return !!pos && Number.isInteger(pos.r) && Number.isInteger(pos.c)
      && pos.r >= 0 && pos.r < this.rows && pos.c >= 0 && pos.c < this.cols;
  }

  _canSwap(a, b) {
    if (!this._inside(a) || !this._inside(b)) return false;
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return false;
    if (this._isSpecialCombo(a, b)) return true;

    this._swapCells(a, b);
    const matched = this._isMatchedAt(a.r, a.c) || this._isMatchedAt(b.r, b.c);
    this._swapCells(a, b);
    return matched;
  }

  /** 줄이 맞지 않아도 되는 교환인지: 무지개가 끼었거나 둘 다 특수 보석 */
  _isSpecialCombo(a, b) {
    const x = this.grid[a.r][a.c].special;
    const y = this.grid[b.r][b.c].special;
    return x === 'rainbow' || y === 'rainbow' || (x !== null && y !== null);
  }

  _swapCells(a, b) {
    const temp = this.grid[a.r][a.c];
    this.grid[a.r][a.c] = this.grid[b.r][b.c];
    this.grid[b.r][b.c] = temp;
  }

  // ==========================================
  // 맞춤 찾기
  // ==========================================

  /** (r, c)에서 한 방향으로 같은 색이 몇 칸 이어지는지 (자기 자신 제외) */
  _countSame(r, c, dr, dc, color) {
    let count = 0;
    let y = r + dr;
    let x = c + dc;
    while (y >= 0 && y < this.rows && x >= 0 && x < this.cols && this.grid[y][x]?.color === color) {
      count++;
      y += dr;
      x += dc;
    }
    return count;
  }

  /** (r, c)에 color를 두면 3개 이상 이어지는지 */
  _wouldMatch(r, c, color) {
    if (color === RAINBOW_COLOR) return false;
    return this._countSame(r, c, 0, -1, color) + this._countSame(r, c, 0, 1, color) >= 2
      || this._countSame(r, c, -1, 0, color) + this._countSame(r, c, 1, 0, color) >= 2;
  }

  _isMatchedAt(r, c) {
    return this._wouldMatch(r, c, this.grid[r][c].color);
  }

  /** 가로·세로로 3개 이상 이어진 줄을 모두 찾는다. */
  _findRuns() {
    const runs = [];
    const scan = (dir, outer, inner, toPos) => {
      for (let i = 0; i < outer; i++) {
        let start = 0;
        for (let j = 1; j <= inner; j++) {
          const head = toPos(i, start);
          const color = this.grid[head.r][head.c].color;
          if (j < inner) {
            const pos = toPos(i, j);
            if (this.grid[pos.r][pos.c].color === color) continue;
          }
          if (color !== RAINBOW_COLOR && j - start >= 3) {
            const cells = [];
            for (let k = start; k < j; k++) cells.push(toPos(i, k));
            runs.push({ dir, cells });
          }
          start = j;
        }
      }
    };
    scan('row', this.rows, this.cols, (r, c) => ({ r, c }));
    scan('col', this.cols, this.rows, (c, r) => ({ r, c }));
    return runs;
  }

  /** 서로 교차하는 줄을 한 묶음으로 합친다. */
  _findGroups() {
    const groups = [];
    for (const run of this._findRuns()) {
      const keys = new Set(run.cells.map((p) => this._key(p.r, p.c)));
      const merged = { runs: [run], keys, cross: null };
      for (let i = groups.length - 1; i >= 0; i--) {
        const shared = [...groups[i].keys].find((key) => keys.has(key));
        if (shared === undefined) continue;
        const [group] = groups.splice(i, 1);
        merged.runs.push(...group.runs);
        merged.cross = group.cross ?? this._pos(shared);
        merged.keys = new Set([...merged.keys, ...group.keys]);
      }
      groups.push(merged);
    }
    return groups;
  }

  /** 묶음이 만드는 특수 보석의 종류와 위치. 없으면 null */
  _specialFor(group, preferred) {
    const longest = group.runs.reduce((best, run) => (run.cells.length > best.cells.length ? run : best));
    const length = longest.cells.length;

    let special = null;
    if (length >= 5) special = 'rainbow';
    else if (group.cross) special = 'bomb';
    else if (length === 4) special = longest.dir;
    if (!special) return null;

    const middle = special === 'bomb' ? group.cross : longest.cells[Math.floor(length / 2)];
    const pos = preferred.find((p) => group.keys.has(this._key(p.r, p.c))) ?? middle;
    const color = special === 'rainbow' ? RAINBOW_COLOR : this.grid[pos.r][pos.c].color;
    return { r: pos.r, c: pos.c, color, special };
  }

  // ==========================================
  // 폭발 계산 (판은 바꾸지 않고 없앨 칸만 모은다)
  // ==========================================

  _createBlast() {
    return {
      cleared: new Map(),   // key → { r, c, cell }
      activated: [],
      queue: [],            // 발동을 기다리는 특수 보석
      forced: new Map(),    // key → 이번에만 발동할 특수 종류 (무지개+특수 조합)
      spent: new Set(),     // 조합에 쓰여 자기 효과를 따로 내지 않는 칸
      creations: [],
    };
  }

  /** 한 칸을 없앨 목록에 넣는다. 이미 들어간 칸은 무시하므로 연쇄 발동은 반드시 끝난다. */
  _hit(blast, r, c) {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
    const key = this._key(r, c);
    if (blast.cleared.has(key)) return;

    const cell = this.grid[r][c];
    blast.cleared.set(key, { r, c, cell });
    const special = cell.special ?? blast.forced.get(key) ?? null;
    if (special && !blast.spent.has(key)) blast.queue.push({ r, c, cell, special });
  }

  _hitRow(blast, r) {
    for (let c = 0; c < this.cols; c++) this._hit(blast, r, c);
  }

  _hitCol(blast, c) {
    for (let r = 0; r < this.rows; r++) this._hit(blast, r, c);
  }

  _hitSquare(blast, r, c, radius) {
    for (let y = r - radius; y <= r + radius; y++) {
      for (let x = c - radius; x <= c + radius; x++) this._hit(blast, y, x);
    }
  }

  _hitColor(blast, color) {
    this._forEach((cell, r, c) => {
      if (cell.color === color) this._hit(blast, r, c);
    });
  }

  /** 대기 중인 특수 보석을 더 이상 없을 때까지 발동한다. */
  _runBlast(blast) {
    for (let i = 0; i < blast.queue.length; i++) {
      const { r, c, cell, special } = blast.queue[i];
      blast.activated.push(this._describe(r, c, cell, special));
      if (special === 'row') this._hitRow(blast, r);
      else if (special === 'col') this._hitCol(blast, c);
      else if (special === 'bomb') this._hitSquare(blast, r, c, 1);
      else {
        const color = this._pickRemainingColor(blast);
        if (color !== null) this._hitColor(blast, color);
      }
    }
  }

  /** 폭발에 휘말린 무지개가 없앨 색: 아직 남아 있는 색 중 무작위 */
  _pickRemainingColor(blast) {
    const remaining = new Set();
    this._forEach((cell, r, c) => {
      if (cell.color !== RAINBOW_COLOR && !blast.cleared.has(this._key(r, c))) remaining.add(cell.color);
    });
    if (remaining.size === 0) return null;
    return [...remaining].sort((x, y) => x - y)[randomInt(this.rng, remaining.size)];
  }

  /** 맞춰진 줄을 모두 없앤다. 맞춤이 없으면 null. preferred는 특수 보석을 만들 우선 위치 */
  _blastMatches(preferred = []) {
    const groups = this._findGroups();
    if (groups.length === 0) return null;

    const blast = this._createBlast();
    for (const group of groups) {
      const creation = this._specialFor(group, preferred);
      if (creation) blast.creations.push(creation);
      for (const key of group.keys) {
        const { r, c } = this._pos(key);
        this._hit(blast, r, c);
      }
    }
    this._runBlast(blast);
    return blast;
  }

  /** 특수 보석 조합. 이미 맞바꾼 상태에서 부르며, 폭발의 중심은 옮겨 간 칸 b다. */
  _blastCombo(a, b) {
    const blast = this._createBlast();
    const parts = [b, a].map(({ r, c }) => ({ r, c, cell: this.grid[r][c] }));
    const kinds = parts.map((part) => part.cell.special);
    const spend = ({ r, c, cell }) => {
      blast.spent.add(this._key(r, c));
      blast.activated.push(this._describe(r, c, cell, cell.special));
    };

    const rainbows = parts.filter((part) => part.cell.special === 'rainbow');
    if (rainbows.length === 2) {
      parts.forEach(spend);
      for (let r = 0; r < this.rows; r++) this._hitRow(blast, r);
    } else if (rainbows.length === 1) {
      const rainbow = rainbows[0];
      const partner = parts.find((part) => part !== rainbow);
      spend(rainbow);
      if (partner.cell.special) {
        // 같은 색의 일반 보석도 상대와 같은 특수로 발동한다 (이미 특수인 보석은 자기 효과로 발동)
        this._forEach((cell, r, c) => {
          if (cell.color === partner.cell.color && !cell.special) {
            blast.forced.set(this._key(r, c), partner.cell.special);
          }
        });
      }
      this._hit(blast, rainbow.r, rainbow.c);
      this._hitColor(blast, partner.cell.color);
    } else {
      parts.forEach(spend);
      const bombs = kinds.filter((kind) => kind === 'bomb').length;
      if (bombs === 2) {
        this._hitSquare(blast, b.r, b.c, 2);
      } else {
        const reach = bombs === 1 ? 1 : 0;
        for (let d = -reach; d <= reach; d++) {
          this._hitRow(blast, b.r + d);
          this._hitCol(blast, b.c + d);
        }
      }
    }

    this._runBlast(blast);
    return blast;
  }

  // ==========================================
  // 연쇄 진행
  // ==========================================

  /** 첫 폭발부터 더 맞는 줄이 없을 때까지 판에 적용하고 단계별 기록을 돌려준다. */
  _resolve(firstBlast) {
    const steps = [];
    for (let blast = firstBlast; blast; blast = this._blastMatches()) {
      steps.push(this._applyBlast(blast, steps.length + 1));
    }
    return steps;
  }

  _applyBlast(blast, combo) {
    const cleared = [];
    for (const { r, c, cell } of blast.cleared.values()) {
      cleared.push(this._describe(r, c, cell, cell.special));
      this.grid[r][c] = null;
    }

    const created = blast.creations.map(({ r, c, color, special }) => {
      const cell = this._newCell(color, special);
      this.grid[r][c] = cell;
      return { r, c, cell: { ...cell } };
    });

    const { moves, spawned } = this._dropCells(combo >= LONG_CASCADE);
    const score = (cleared.length * SCORE_CLEARED
      + created.length * SCORE_CREATED
      + blast.activated.length * SCORE_ACTIVATED) * combo;

    return { combo, cleared, activated: blast.activated, created, moves, spawned, score };
  }

  /** 빈칸을 아래로 채우고 위에서 새 보석을 떨어뜨린다. */
  _dropCells(avoidMatches) {
    const moves = [];
    const empties = [];
    for (let c = 0; c < this.cols; c++) {
      let target = this.rows - 1;
      for (let r = this.rows - 1; r >= 0; r--) {
        const cell = this.grid[r][c];
        if (!cell) continue;
        if (r !== target) {
          this.grid[target][c] = cell;
          this.grid[r][c] = null;
          moves.push({ id: cell.id, from: { r, c }, to: { r: target, c } });
        }
        target--;
      }
      empties.push(target + 1);
    }

    // 모든 열이 내려앉은 뒤에 채워야 맞춰지지 않는 색을 정확히 고를 수 있다
    const spawned = [];
    empties.forEach((count, c) => {
      for (let r = count - 1; r >= 0; r--) {
        const color = avoidMatches ? this._pickSafeColor(r, c, this.rng) : randomInt(this.rng, this.colors);
        const cell = this._newCell(color);
        this.grid[r][c] = cell;
        spawned.push({ cell: { ...cell }, from: { r: r - count, c }, to: { r, c } });
      }
    });
    return { moves, spawned };
  }

  // ==========================================
  // 뒤섞기
  // ==========================================

  /** 현재 보석들의 자리만 바꿔 조건에 맞는 판을 찾는다. 찾으면 true */
  _arrange(rng, backup) {
    const cells = this.grid.flat();
    for (let attempt = 0; attempt < SHUFFLE_ATTEMPTS; attempt++) {
      const random = attempt < SHUFFLE_ATTEMPTS / 2 ? rng : backup;
      for (let i = cells.length - 1; i > 0; i--) {
        const j = randomInt(random, i + 1);
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      cells.forEach((cell, i) => {
        const { r, c } = this._pos(i);
        this.grid[r][c] = cell;
      });
      if (this._repairMatches(random) && this.hasMoves()) return true;
    }
    return false;
  }

  /** 우연히 맞춰진 보석을 다른 칸과 바꿔 맞춤을 없앤다. 모두 없애면 true */
  _repairMatches(rng) {
    const total = this.rows * this.cols;
    let matched = this._matchedPositions();
    for (let i = 0; i < REPAIR_LIMIT && matched.length > 0; i++) {
      const a = matched[randomInt(rng, matched.length)];
      const offset = randomInt(rng, total);
      let improved = null;
      for (let k = 0; k < total && !improved; k++) {
        const b = this._pos((offset + k) % total);
        if (this.grid[a.r][a.c].color === this.grid[b.r][b.c].color) continue;
        this._swapCells(a, b);
        const next = this._matchedPositions();
        if (next.length < matched.length) improved = next;
        else this._swapCells(a, b);
      }
      if (!improved) return false;
      matched = improved;
    }
    return matched.length === 0;
  }

  _matchedPositions() {
    const matched = [];
    this._forEach((cell, r, c) => {
      if (this._isMatchedAt(r, c)) matched.push({ r, c });
    });
    return matched;
  }

  /** 가장 많은 색의 보석 몇 개를 가장 적은 색으로 바꾼다. id와 특수 종류는 유지하고 일반 보석부터 바꾼다. */
  _balanceColors() {
    const counts = Array(this.colors).fill(0);
    this._forEach((cell) => {
      if (cell.color !== RAINBOW_COLOR) counts[cell.color]++;
    });
    for (let i = 0; i < this.cols; i++) {
      const most = counts.indexOf(Math.max(...counts));
      const least = counts.indexOf(Math.min(...counts));
      if (counts[most] - counts[least] < 2) return;

      let target = null;
      this._forEach((cell, r, c) => {
        if (cell.color === most && (!target || (this.grid[target.r][target.c].special && !cell.special))) {
          target = { r, c };
        }
      });
      this.grid[target.r][target.c] = { ...this.grid[target.r][target.c], color: least };
      counts[most]--;
      counts[least]++;
    }
  }

  // ==========================================
  // 공통 도우미
  // ==========================================

  _newCell(color, special = null) {
    return { id: this._nextId++, color, special };
  }

  /** 그 자리에 두어도 맞춰지지 않는 색을 무작위로 고른다. */
  _pickSafeColor(r, c, rng) {
    const safe = [];
    for (let color = 0; color < this.colors; color++) {
      if (!this._wouldMatch(r, c, color)) safe.push(color);
    }
    return safe.length > 0 ? safe[randomInt(rng, safe.length)] : randomInt(rng, this.colors);
  }

  _describe(r, c, cell, special) {
    return { r, c, id: cell.id, color: cell.color, special };
  }

  _key(r, c) {
    return r * this.cols + c;
  }

  _pos(key) {
    return { r: Math.floor(key / this.cols), c: key % this.cols };
  }

  _forEach(callback) {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) callback(this.grid[r][c], r, c);
    }
  }
}
