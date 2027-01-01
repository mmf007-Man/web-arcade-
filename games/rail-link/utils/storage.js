/**
 * 💾 rail-link/utils/storage.js
 *
 * 별점·최단 시간·해금·음소거 저장. 저장소가 막혔거나 값이 깨져도 게임은 그대로 돌아간다.
 */

const STORAGE_KEY = 'arcade_rail_link_progress';
const MAX_STARS = 3;

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** 믿을 수 없는 저장 값에서 올바른 부분만 골라낸다 */
function sanitize(raw, stageCount) {
  const progress = { unlocked: 1, stages: {}, muted: false };
  if (!isRecord(raw)) return progress;
  progress.muted = raw.muted === true;
  if (isRecord(raw.stages)) {
    for (let number = 1; number <= stageCount; number++) {
      const entry = raw.stages[number];
      if (!isRecord(entry)) continue;
      const stars = Math.floor(Number(entry.stars));
      if (!(stars >= 1 && stars <= MAX_STARS)) continue;
      const best = Number(entry.best);
      progress.stages[number] = { stars, best: Number.isFinite(best) && best > 0 ? best : null };
    }
  }
  const unlocked = Math.floor(Number(raw.unlocked));
  if (unlocked >= 1) progress.unlocked = Math.max(progress.unlocked, unlocked);
  progress.unlocked = Math.min(progress.unlocked, stageCount);
  return progress;
}

export class ProgressStore {
  constructor(stageCount, stagesPerChapter = 10) {
    this.stageCount = stageCount;
    this.stagesPerChapter = stagesPerChapter;
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      raw = null; // 저장소가 막혔거나 내용이 깨졌으면 처음부터 시작한다
    }
    this.data = sanitize(raw, stageCount);
  }

  get muted() {
    return this.data.muted;
  }

  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this._save();
  }

  isUnlocked(number) {
    if (number < 1 || number > this.stageCount) return false;
    // 각 장의 첫 스테이지(1-1, 2-1, 3-1, ...)는 저장 없이도 바로 도전할 수 있다
    if ((number - 1) % this.stagesPerChapter === 0) return true;
    return number <= this.data.unlocked || Boolean(this.data.stages[number - 1]);
  }

  get unlocked() {
    return this.data.unlocked;
  }

  starsOf(number) {
    return this.data.stages[number] ? this.data.stages[number].stars : 0;
  }

  bestOf(number) {
    return this.data.stages[number] ? this.data.stages[number].best : null;
  }

  get totalStars() {
    return Object.values(this.data.stages).reduce((sum, entry) => sum + entry.stars, 0);
  }

  /** 완주 기록을 남기고 최단 시간을 새로 세웠는지 돌려준다 */
  recordClear(number, stars, seconds) {
    const before = this.bestOf(number);
    const isBest = before === null || seconds < before;
    this.data.stages[number] = {
      stars: Math.max(this.starsOf(number), stars),
      best: isBest ? Math.max(0.1, Math.round(seconds * 10) / 10) : before
    };
    if (number === this.data.unlocked) {
      this.data.unlocked = Math.min(this.stageCount, number + 1);
    }
    this._save();
    return isBest && before !== null;
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) { /* 저장하지 못해도 이번 판은 계속할 수 있다 */ }
  }
}
