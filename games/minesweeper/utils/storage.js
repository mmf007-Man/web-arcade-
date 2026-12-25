const STORAGE_KEY = 'minesweeper_best_scores';

export function getBestScores() {
  const empty = { EASY: null, MEDIUM: null, HARD: null };
  try {
    // 빠진 난이도 키는 null로 채움
    return { ...empty, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch (e) {
    // 저장소가 막혔거나 JSON이 깨진 경우는 기록 없음으로 처리
    return empty;
  }
}

export function saveBestScore(difficultyKey, seconds) {
  const scores = getBestScores();
  if (scores[difficultyKey] === null || seconds < scores[difficultyKey]) {
    scores[difficultyKey] = seconds;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch (e) {
      // 저장에 실패해도 게임은 계속 진행
    }
    return true;
  }
  return false;
}
