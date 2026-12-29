export const TUBE_CAPACITY = 4;
export const MAX_EXTRA_TUBES = 1;

// 색약 보조용 기호를 포함한 12가지 액체 색상 팔레트
export const COLORS = [
  { id: 0, name: '코랄 레드', main: '#ef4444', light: '#fca5a5', dark: '#b91c1c', symbol: '●' },
  { id: 1, name: '스카이 블루', main: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', symbol: '▲' },
  { id: 2, name: '레몬 옐로우', main: '#facc15', light: '#fef08a', dark: '#ca8a04', symbol: '■' },
  { id: 3, name: '에메랄드 그린', main: '#22c55e', light: '#86efac', dark: '#15803d', symbol: '◆' },
  { id: 4, name: '바이올렛 퍼플', main: '#a855f7', light: '#d8b4fe', dark: '#7e22ce', symbol: '★' },
  { id: 5, name: '탠저린 오렌지', main: '#f97316', light: '#fdba74', dark: '#c2410c', symbol: '✚' },
  { id: 6, name: '마젠타 핑크', main: '#ec4899', light: '#f9a8d4', dark: '#be185d', symbol: '♥' },
  { id: 7, name: '민트 시안', main: '#06b6d4', light: '#67e8f9', dark: '#0e7490', symbol: '⬟' },
  { id: 8, name: '인디고 블루', main: '#6366f1', light: '#a5b4fc', dark: '#4338ca', symbol: '✦' },
  { id: 9, name: '라임 그린', main: '#84cc16', light: '#bef264', dark: '#4d7c0f', symbol: '▼' },
  { id: 10, name: '코코아 브라운', main: '#a0522d', light: '#d4956a', dark: '#5c2d16', symbol: '◉' },
  { id: 11, name: '실버 그레이', main: '#94a3b8', light: '#cbd5e1', dark: '#475569', symbol: '✖' },
];

/**
 * 색상 ID에 해당하는 색상 정보를 반환합니다.
 * 일치하는 항목이 없으면 기본 색상(COLORS[0])을 반환합니다.
 */
export function getColorInfo(colorId) {
  const found = COLORS.find((color) => color.id === colorId);
  return found || COLORS[0];
}

/**
 * 워터 소트 퍼즐의 보드 상태와 이동 규칙을 관리하는 클래스입니다.
 */
export class WaterSortBoard {
  constructor(initialTubes) {
    this.initialTubes = initialTubes.map((tube) => [...tube]);
    this.tubes = initialTubes.map((tube) => [...tube]);
    this.history = [];
    this.moves = 0;
    this.extraTubesAdded = 0;
  }

  _isValidIndex(idx) {
    return Number.isInteger(idx) && idx >= 0 && idx < this.tubes.length;
  }

  _isTubeMonochrome(idx) {
    if (!this._isValidIndex(idx)) {
      return false;
    }
    const tube = this.tubes[idx];
    if (tube.length === 0) {
      return false;
    }
    const baseColor = tube[0];
    for (let i = 1; i < tube.length; i += 1) {
      if (tube[i] !== baseColor) {
        return false;
      }
    }
    return true;
  }

  getTubeCount() {
    return this.tubes.length;
  }

  getTopColor(idx) {
    if (!this._isValidIndex(idx)) {
      return null;
    }
    const tube = this.tubes[idx];
    if (tube.length === 0) {
      return null;
    }
    return tube[tube.length - 1];
  }

  getTopRunLength(idx) {
    if (!this._isValidIndex(idx)) {
      return 0;
    }
    const tube = this.tubes[idx];
    if (tube.length === 0) {
      return 0;
    }
    const topColor = tube[tube.length - 1];
    let count = 1;
    for (let i = tube.length - 2; i >= 0; i -= 1) {
      if (tube[i] !== topColor) {
        break;
      }
      count += 1;
    }
    return count;
  }

  isTubeEmpty(idx) {
    if (!this._isValidIndex(idx)) {
      return false;
    }
    return this.tubes[idx].length === 0;
  }

  isTubeFull(idx) {
    if (!this._isValidIndex(idx)) {
      return false;
    }
    return this.tubes[idx].length >= TUBE_CAPACITY;
  }

  isTubeComplete(idx) {
    if (!this._isValidIndex(idx)) {
      return false;
    }
    const tube = this.tubes[idx];
    if (tube.length !== TUBE_CAPACITY) {
      return false;
    }
    return this._isTubeMonochrome(idx);
  }

  canPour(fromIdx, toIdx) {
    if (!this._isValidIndex(fromIdx) || !this._isValidIndex(toIdx)) {
      return false;
    }
    if (fromIdx === toIdx) {
      return false;
    }
    if (this.isTubeEmpty(fromIdx) || this.isTubeFull(toIdx)) {
      return false;
    }
    if (this.isTubeEmpty(toIdx)) {
      return true;
    }
    return this.getTopColor(fromIdx) === this.getTopColor(toIdx);
  }

  getPourAmount(fromIdx, toIdx) {
    if (!this.canPour(fromIdx, toIdx)) {
      return 0;
    }
    const topRun = this.getTopRunLength(fromIdx);
    const availableSpace = TUBE_CAPACITY - this.tubes[toIdx].length;
    return Math.min(topRun, availableSpace);
  }

  pour(fromIdx, toIdx) {
    const count = this.getPourAmount(fromIdx, toIdx);
    if (count <= 0) {
      return null;
    }
    const color = this.getTopColor(fromIdx);
    const sourceTube = this.tubes[fromIdx];
    const targetTube = this.tubes[toIdx];

    for (let i = 0; i < count; i += 1) {
      targetTube.push(sourceTube.pop());
    }

    this.history.push({ from: fromIdx, to: toIdx, color, count });
    this.moves += 1;

    return {
      from: fromIdx,
      to: toIdx,
      color,
      count,
      completedTube: this.isTubeComplete(toIdx),
      solved: this.isSolved(),
    };
  }

  canUndo() {
    return this.history.length > 0;
  }

  undo() {
    if (!this.canUndo()) {
      return null;
    }
    const lastMove = this.history.pop();
    const sourceTube = this.tubes[lastMove.from];
    const targetTube = this.tubes[lastMove.to];

    for (let i = 0; i < lastMove.count; i += 1) {
      sourceTube.push(targetTube.pop());
    }

    this.moves = Math.max(0, this.moves - 1);

    return {
      from: lastMove.from,
      to: lastMove.to,
      color: lastMove.color,
      count: lastMove.count,
    };
  }

  canAddExtraTube() {
    return this.extraTubesAdded < MAX_EXTRA_TUBES;
  }

  addExtraTube() {
    if (!this.canAddExtraTube()) {
      return false;
    }
    this.tubes.push([]);
    this.extraTubesAdded += 1;
    return true;
  }

  reset() {
    this.tubes = this.initialTubes.map((tube) => [...tube]);
    this.history = [];
    this.moves = 0;
    this.extraTubesAdded = 0;
  }

  isSolved() {
    for (let i = 0; i < this.tubes.length; i += 1) {
      if (!this.isTubeEmpty(i) && !this.isTubeComplete(i)) {
        return false;
      }
    }
    return true;
  }

  hasAnyValidMove() {
    const count = this.tubes.length;
    for (let i = 0; i < count; i += 1) {
      for (let j = 0; j < count; j += 1) {
        if (this.canPour(i, j)) {
          return true;
        }
      }
    }
    return false;
  }

  isStuck() {
    if (this.isSolved()) {
      return false;
    }
    const count = this.tubes.length;
    for (let i = 0; i < count; i += 1) {
      if (this.isTubeEmpty(i)) {
        continue;
      }
      const isSourceMono = this._isTubeMonochrome(i);
      for (let j = 0; j < count; j += 1) {
        if (!this.canPour(i, j)) {
          continue;
        }
        // 단색 병에서 빈 병으로 옮기는 무의미한 이동은 제외
        if (isSourceMono && this.isTubeEmpty(j)) {
          continue;
        }
        return false;
      }
    }
    return true;
  }

  cloneTubes() {
    return this.tubes.map((tube) => [...tube]);
  }
}
