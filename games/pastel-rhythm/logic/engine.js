// 리듬게임 판정, 콤보, 점수 및 롱노트 진행 엔진

export const LANE_COUNT = 4;
export const LEAD_IN_SEC = 1.8;
export const JUDGEMENT_WINDOWS = {
  PERFECT: 0.055,
  GREAT: 0.11,
  GOOD: 0.165,
  MISS: 0.21,
};

const BASE_SCORES = {
  PERFECT: 300,
  GREAT: 200,
  GOOD: 100,
  MISS: 0,
};

const HOLD_TICK_INTERVAL_SEC = 0.12;
const HOLD_TICK_SCORE = 25;
const COMBO_BONUS_STEP = 10;
const COMBO_BONUS_RATE = 0.05;
const COMBO_BONUS_MAX = 0.5;
const FINISH_MARGIN_SEC = 1.0;
const LAST_NOTE_FINISH_MARGIN_SEC = 1.5;

export class RhythmEngine {
  constructor(song) {
    this.song = song;
    const secPerBeat = 60 / song.bpm;

    const rawNotes = Array.isArray(song.notes) ? song.notes : [];
    const normalized = rawNotes.map((note, index) => {
      const timeSec = typeof note.timeSec === 'number'
        ? note.timeSec
        : note.beat * secPerBeat;
      const isHold = (typeof note.lengthSec === 'number' && note.lengthSec > 0) ||
        (typeof note.length === 'number' && note.length > 0);
      const holdDurSec = typeof note.lengthSec === 'number'
        ? note.lengthSec
        : (note.length || 0) * secPerBeat;
      const endTimeSec = isHold ? timeSec + holdDurSec : timeSec;
      const soundDurationSec = note.sound
        ? (typeof note.sound.durationSec === 'number'
          ? note.sound.durationSec
          : (note.sound.durationBeat || 0.5) * secPerBeat)
        : 0;
      const sound = note.sound
        ? { ...note.sound, durationSec: soundDurationSec }
        : null;

      return {
        id: index,
        lane: note.lane,
        timeSec,
        endTimeSec,
        isHold,
        sound,
        soundDurationSec,
        status: 'pending',
        holdProgress: 0,
        _lastTickTime: timeSec,
      };
    });

    normalized.sort((a, b) => (a.timeSec - b.timeSec) || (a.lane - b.lane));
    this.notes = normalized;

    this.lastNoteEndTimeSec = this.notes.reduce(
      (maxTime, note) => Math.max(maxTime, note.endTimeSec),
      0
    );

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.counts = { perfect: 0, great: 0, good: 0, miss: 0 };
    this.lanePressed = Array(LANE_COUNT).fill(false);
    this.activeHolds = Array(LANE_COUNT).fill(null);
    this.finished = false;
    this.lastJudgement = null;
  }

  pressLane(lane, songTime) {
    if (lane < 0 || lane >= LANE_COUNT) {
      return null;
    }

    this.lanePressed[lane] = true;

    const target = this._findHittableNote(lane, songTime);
    if (!target) {
      return null;
    }

    const diff = Math.abs(target.timeSec - songTime);
    const type = this._evaluateTiming(diff);
    const scoreDelta = this._applyJudgement(type);

    if (type === 'MISS') {
      target.status = 'missed';
      return {
        type,
        lane,
        note: target,
        isHoldStart: false,
        combo: this.combo,
        scoreDelta,
      };
    }

    if (target.isHold) {
      target.status = 'holding';
      target.holdProgress = 0;
      target._lastTickTime = Math.max(songTime, target.timeSec);
      this.activeHolds[lane] = target;
    } else {
      target.status = 'hit';
    }

    return {
      type,
      lane,
      note: target,
      isHoldStart: target.isHold,
      combo: this.combo,
      scoreDelta,
    };
  }

  releaseLane(lane, songTime) {
    if (lane < 0 || lane >= LANE_COUNT) {
      return null;
    }

    this.lanePressed[lane] = false;

    const holdNote = this.activeHolds[lane];
    if (!holdNote) {
      return null;
    }

    this.activeHolds[lane] = null;
    const remaining = holdNote.endTimeSec - songTime;

    if (remaining <= JUDGEMENT_WINDOWS.GOOD) {
      const type = remaining <= JUDGEMENT_WINDOWS.PERFECT ? 'PERFECT' : 'GREAT';
      holdNote.status = 'hit';
      holdNote.holdProgress = 1;
      this._applyJudgement(type);
      return {
        type,
        lane,
        note: holdNote,
        isHoldEnd: true,
        combo: this.combo,
      };
    }

    holdNote.status = 'missed';
    this._applyJudgement('MISS');
    return {
      type: 'MISS',
      lane,
      note: holdNote,
      isHoldEnd: true,
      combo: this.combo,
    };
  }

  update(songTime) {
    const events = [];

    // 판정 범위를 지나친 미입력 노트 미스 처리
    for (const note of this.notes) {
      if (note.status === 'pending' && songTime - note.timeSec > JUDGEMENT_WINDOWS.MISS) {
        note.status = 'missed';
        this._applyJudgement('MISS');
        events.push({ type: 'MISS', lane: note.lane, note });
      }
    }

    // 유지 중인 롱노트 진행도 및 틱 점수 갱신
    for (let lane = 0; lane < LANE_COUNT; lane += 1) {
      const holdNote = this.activeHolds[lane];
      if (!holdNote) {
        continue;
      }

      const duration = Math.max(0.001, holdNote.endTimeSec - holdNote.timeSec);
      holdNote.holdProgress = Math.max(
        0,
        Math.min(1, (songTime - holdNote.timeSec) / duration)
      );

      while (
        songTime - holdNote._lastTickTime >= HOLD_TICK_INTERVAL_SEC &&
        holdNote._lastTickTime + HOLD_TICK_INTERVAL_SEC < holdNote.endTimeSec
      ) {
        holdNote._lastTickTime += HOLD_TICK_INTERVAL_SEC;
        this.score += HOLD_TICK_SCORE;
        events.push({ type: 'HOLD_TICK', lane });
      }

      if (songTime >= holdNote.endTimeSec) {
        holdNote.status = 'hit';
        holdNote.holdProgress = 1;
        this.activeHolds[lane] = null;
        this._applyJudgement('PERFECT');
        events.push({
          type: 'PERFECT',
          lane,
          note: holdNote,
          isHoldEnd: true,
          combo: this.combo,
        });
      }
    }

    // 곡 종료 조건 검사
    if (!this.finished) {
      const allResolved = this.notes.every(
        (note) => note.status === 'hit' || note.status === 'missed'
      );
      const songDuration = typeof this.song.durationSec === 'number' ? this.song.durationSec : 0;
      const reachedEnd =
        songTime >= songDuration + FINISH_MARGIN_SEC ||
        songTime >= this.lastNoteEndTimeSec + LAST_NOTE_FINISH_MARGIN_SEC;

      if (allResolved && reachedEnd) {
        this.finished = true;
      }
    }

    return events;
  }

  getAccuracy() {
    const { perfect, great, good, miss } = this.counts;
    const total = perfect + great + good + miss;
    if (total === 0) {
      return 100;
    }

    const weighted = perfect * 1.0 + great * 0.75 + good * 0.4;
    return Math.round((weighted / total) * 1000) / 10;
  }

  getGrade() {
    const accuracy = this.getAccuracy();
    if (accuracy >= 95) {
      return 'S';
    }
    if (accuracy >= 88) {
      return 'A';
    }
    if (accuracy >= 78) {
      return 'B';
    }
    if (accuracy >= 65) {
      return 'C';
    }
    return 'D';
  }

  getSummary() {
    const hitCount = this.counts.perfect + this.counts.great + this.counts.good;
    return {
      score: this.score,
      maxCombo: this.maxCombo,
      accuracy: this.getAccuracy(),
      grade: this.getGrade(),
      counts: { ...this.counts },
      totalNotes: this.notes.length,
      isFullCombo: this.counts.miss === 0 && hitCount > 0,
    };
  }

  _findHittableNote(lane, songTime) {
    for (const note of this.notes) {
      if (note.lane !== lane || note.status !== 'pending') {
        continue;
      }
      const diff = Math.abs(note.timeSec - songTime);
      if (diff <= JUDGEMENT_WINDOWS.MISS) {
        return note;
      }
      if (note.timeSec - songTime > JUDGEMENT_WINDOWS.MISS) {
        break;
      }
    }
    return null;
  }

  _evaluateTiming(diff) {
    if (diff <= JUDGEMENT_WINDOWS.PERFECT) {
      return 'PERFECT';
    }
    if (diff <= JUDGEMENT_WINDOWS.GREAT) {
      return 'GREAT';
    }
    if (diff <= JUDGEMENT_WINDOWS.GOOD) {
      return 'GOOD';
    }
    return 'MISS';
  }

  _applyJudgement(type) {
    this.lastJudgement = type;

    if (type === 'MISS') {
      this.counts.miss += 1;
      this.combo = 0;
      return 0;
    }

    const countKey = type.toLowerCase();
    this.counts[countKey] += 1;
    this.combo += 1;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }

    const bonusRate = Math.min(
      Math.floor(this.combo / COMBO_BONUS_STEP) * COMBO_BONUS_RATE,
      COMBO_BONUS_MAX
    );
    const scoreDelta = Math.round(BASE_SCORES[type] * (1 + bonusRate));
    this.score += scoreDelta;
    return scoreDelta;
  }
}
