// 파스텔 리듬 최고 기록 저장 및 조회 유틸리티

const STORAGE_KEY = 'arcade_pastel_rhythm_scores';
const GRADE_PRIORITY = { S: 5, A: 4, B: 3, C: 2, D: 1 };

export function loadAllScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

export function getSongRecord(songId) {
  const scores = loadAllScores();
  return scores[songId] || null;
}

export function saveSongRecord(songId, summary) {
  const scores = loadAllScores();
  const prev = scores[songId] || null;
  const isNewBest = !prev || summary.score > prev.score;

  const prevGradeRank = prev ? (GRADE_PRIORITY[prev.grade] || 0) : 0;
  const nextGradeRank = GRADE_PRIORITY[summary.grade] || 0;
  const bestGrade = nextGradeRank >= prevGradeRank ? summary.grade : prev.grade;

  const nextRecord = {
    score: prev ? Math.max(prev.score, summary.score) : summary.score,
    maxCombo: prev ? Math.max(prev.maxCombo, summary.maxCombo) : summary.maxCombo,
    accuracy: prev ? Math.max(prev.accuracy, summary.accuracy) : summary.accuracy,
    grade: bestGrade,
    isFullCombo: Boolean((prev && prev.isFullCombo) || summary.isFullCombo),
    playCount: (prev && prev.playCount ? prev.playCount : 0) + 1,
    updatedAt: Date.now(),
  };

  scores[songId] = nextRecord;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (_) {
    // 저장소가 차단된 환경에서도 게임 진행을 유지
  }

  return { ...nextRecord, isNewBest };
}
