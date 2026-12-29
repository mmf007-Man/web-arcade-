// 워터 소트 퍼즐 로컬 스토리지 저장 유틸리티

const STORAGE_KEY = 'arcade_water_sort_v1';

const DEFAULT_LEVEL = 1;
const DEFAULT_SOLVED = 0;

function createDefaultData() {
  return {
    currentLevel: DEFAULT_LEVEL,
    maxUnlockedLevel: DEFAULT_LEVEL,
    totalSolved: DEFAULT_SOLVED,
    bestMoves: {},
    muted: false,
    colorBlindMode: false,
  };
}

function toPositiveInt(value, fallback) {
  const num = Math.floor(Number(value));
  return Number.isFinite(num) && num >= 1 ? num : fallback;
}

function toNonNegativeInt(value, fallback) {
  const num = Math.floor(Number(value));
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export class WaterSortStorage {
  constructor() {
    this.data = this._load();
  }

  // 저장된 JSON을 읽어 기본 구조와 안전하게 병합
  _load() {
    const defaults = createDefaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaults;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return defaults;
      }

      const bestMoves = {};
      if (parsed.bestMoves && typeof parsed.bestMoves === 'object' && !Array.isArray(parsed.bestMoves)) {
        Object.entries(parsed.bestMoves).forEach(([key, value]) => {
          const num = Math.floor(Number(value));
          if (Number.isFinite(num) && num > 0) {
            bestMoves[String(key)] = num;
          }
        });
      }

      return {
        currentLevel: toPositiveInt(parsed.currentLevel, defaults.currentLevel),
        maxUnlockedLevel: toPositiveInt(parsed.maxUnlockedLevel, defaults.maxUnlockedLevel),
        totalSolved: toNonNegativeInt(parsed.totalSolved, defaults.totalSolved),
        bestMoves,
        muted: Boolean(parsed.muted),
        colorBlindMode: Boolean(parsed.colorBlindMode),
      };
    } catch {
      return defaults;
    }
  }

  get currentLevel() {
    return this.data.currentLevel;
  }

  get maxUnlockedLevel() {
    return this.data.maxUnlockedLevel;
  }

  get totalSolved() {
    return this.data.totalSolved;
  }

  get muted() {
    return this.data.muted;
  }

  get colorBlindMode() {
    return this.data.colorBlindMode;
  }

  // 해당 레벨의 최소 이동 수 반환 (기록 없으면 null)
  getBestMoves(level) {
    const value = this.data.bestMoves[String(level)];
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  // 현재 플레이 중인 레벨 갱신 및 저장
  setCurrentLevel(level) {
    this.data.currentLevel = toPositiveInt(level, DEFAULT_LEVEL);
    this._save();
  }

  // 스테이지 클리어 기록 갱신 및 저장
  recordClear(level, moves) {
    const safeLevel = toPositiveInt(level, DEFAULT_LEVEL);
    const safeMoves = toNonNegativeInt(moves, 0);
    const key = String(safeLevel);
    const prev = this.getBestMoves(safeLevel);

    let isNewBest = false;
    if (prev === null || safeMoves < prev) {
      this.data.bestMoves[key] = safeMoves;
      isNewBest = true;
    }

    this.data.maxUnlockedLevel = Math.max(this.data.maxUnlockedLevel, safeLevel + 1);
    this.data.totalSolved += 1;
    this._save();

    return {
      isNewBest,
      bestMoves: this.data.bestMoves[key],
    };
  }

  // 음소거 상태 갱신 및 저장
  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this._save();
  }

  // 색약 보조 기호 표시 여부 갱신 및 저장
  setColorBlindMode(enabled) {
    this.data.colorBlindMode = Boolean(enabled);
    this._save();
  }

  // 현재 데이터를 localStorage에 안전하게 저장
  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // 스토리지가 차단되거나 용량이 부족한 환경에서는 오류를 무시
    }
  }
}
