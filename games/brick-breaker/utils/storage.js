// 벽돌깨기 게임의 최고 점수, 최고 스테이지, 음소거 설정을 localStorage에 안전하게 저장·조회하는 유틸리티

export const STORAGE_BEST_SCORE_KEY = 'arcade_brick_breaker_best_score';
export const STORAGE_BEST_STAGE_KEY = 'arcade_brick_breaker_best_stage';
export const STORAGE_MUTE_KEY = 'arcade_brick_breaker_muted';
export const STORAGE_DIFFICULTY_KEY = 'arcade_brick_breaker_difficulty';

const DEFAULT_BEST_SCORE = 0;
const DEFAULT_BEST_STAGE = 1;
const DEFAULT_MUTED = false;
const DEFAULT_DIFFICULTY = 'normal';
const VALID_DIFFICULTIES = ['easy', 'normal', 'hard'];

/**
 * localStorage에서 문자열 값을 안전하게 읽습니다.
 * 저장소 접근이 차단된 환경에서는 null을 반환합니다.
 * @param {string} key
 * @returns {string | null}
 */
function readStorageItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

/**
 * localStorage에 문자열 값을 안전하게 기록합니다.
 * @param {string} key
 * @param {string} value
 */
function writeStorageItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (_) {
    // 비공개 모드나 저장소 차단 환경에서는 저장 실패를 무시합니다.
  }
}

/**
 * 저장된 최고 점수를 불러옵니다.
 * @returns {number} 0 이상의 정수 (기본값 0)
 */
export function loadBestScore() {
  const raw = readStorageItem(STORAGE_BEST_SCORE_KEY);
  if (raw === null) {
    return DEFAULT_BEST_SCORE;
  }

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < DEFAULT_BEST_SCORE) {
    return DEFAULT_BEST_SCORE;
  }

  return parsed;
}

/**
 * 새 점수가 기존 최고 점수보다 크면 저장하고 갱신 여부를 반환합니다.
 * @param {number} score
 * @returns {boolean} 최고 점수 갱신 여부
 */
export function saveBestScore(score) {
  const normalized = Math.max(DEFAULT_BEST_SCORE, Math.floor(Number(score) || 0));
  const currentBest = loadBestScore();

  if (normalized <= currentBest) {
    return false;
  }

  writeStorageItem(STORAGE_BEST_SCORE_KEY, String(normalized));
  return true;
}

/**
 * 저장된 최고 도달 스테이지를 불러옵니다.
 * @returns {number} 1 이상의 정수 (기본값 1)
 */
export function loadBestStage() {
  const raw = readStorageItem(STORAGE_BEST_STAGE_KEY);
  if (raw === null) {
    return DEFAULT_BEST_STAGE;
  }

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < DEFAULT_BEST_STAGE) {
    return DEFAULT_BEST_STAGE;
  }

  return parsed;
}

/**
 * 새 스테이지가 기존 최고 스테이지보다 크면 저장하고 갱신 여부를 반환합니다.
 * @param {number} stage
 * @returns {boolean} 최고 스테이지 갱신 여부
 */
export function saveBestStage(stage) {
  const normalized = Math.max(DEFAULT_BEST_STAGE, Math.floor(Number(stage) || DEFAULT_BEST_STAGE));
  const currentBest = loadBestStage();

  if (normalized <= currentBest) {
    return false;
  }

  writeStorageItem(STORAGE_BEST_STAGE_KEY, String(normalized));
  return true;
}

/**
 * 저장된 음소거 설정을 불러옵니다.
 * @returns {boolean} 음소거 여부 (기본값 false)
 */
export function loadMuted() {
  const raw = readStorageItem(STORAGE_MUTE_KEY);
  if (raw === null) {
    return DEFAULT_MUTED;
  }

  return raw === 'true';
}

/**
 * 음소거 설정을 저장합니다.
 * @param {boolean} muted
 */
export function saveMuted(muted) {
  writeStorageItem(STORAGE_MUTE_KEY, Boolean(muted) ? 'true' : 'false');
}

/**
 * 저장된 난이도 설정을 불러옵니다.
 * 유효한 난이도 값이 없으면 기본값('normal')을 반환합니다.
 * @returns {'easy' | 'normal' | 'hard'} 선택된 난이도
 */
export function loadDifficulty() {
  const raw = readStorageItem(STORAGE_DIFFICULTY_KEY);
  if (raw !== null && VALID_DIFFICULTIES.includes(raw)) {
    return raw;
  }

  return DEFAULT_DIFFICULTY;
}

/**
 * 선택한 난이도 설정을 저장합니다.
 * 유효한 난이도 값일 때만 저장합니다.
 * @param {string} difficulty
 */
export function saveDifficulty(difficulty) {
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return;
  }

  writeStorageItem(STORAGE_DIFFICULTY_KEY, difficulty);
}
