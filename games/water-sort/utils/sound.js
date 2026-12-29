// 워터 소트 퍼즐 Web Audio API 사운드 유틸리티

const NOTES = Object.freeze({
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
});

const MASTER_GAIN = 0.28;
const MIN_GAIN = 0.0001;
const NOISE_BUFFER_SECONDS = 0.7;

const SELECT_DURATION = 0.12;
const DESELECT_DURATION = 0.1;

const POUR_MIN_COUNT = 1;
const POUR_MAX_COUNT = 4;
const POUR_BASE_DURATION = 0.25;
const POUR_STEP_DURATION = 0.1;

const COMPLETE_STEP_INTERVAL = 0.075;
const COMPLETE_NOTE_DURATION = 0.22;

export class WaterSortSound {
  constructor(muted = false) {
    this.muted = Boolean(muted);
    this.ctx = null;
    this.disposed = false;
    this._noiseBuffer = null;
  }

  // 오디오 컨텍스트를 지연 생성하고 일시정지 상태면 재개
  _ensureContext() {
    if (this.muted || this.disposed) {
      return null;
    }
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  // 물줄기 효과음에 쓸 백색 노이즈 버퍼를 지연 생성
  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
      return this._noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * NOISE_BUFFER_SECONDS);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }
    this._noiseBuffer = buffer;
    return buffer;
  }

  // 클릭음 없이 부드러운 엔벨로프로 단일 음 재생
  _playTone(ctx, options) {
    const {
      type = 'sine',
      startFreq,
      endFreq = startFreq,
      startTime,
      duration,
      peakGain = 0.2,
      attack = 0.006,
    } = options;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scaledPeak = Math.max(MIN_GAIN, peakGain * MASTER_GAIN);
    const attackEnd = startTime + Math.min(attack, duration * 0.35);
    const endTime = startTime + duration;

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), endTime);
    }

    gain.gain.setValueAtTime(MIN_GAIN, startTime);
    gain.gain.linearRampToValueAtTime(scaledPeak, attackEnd);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, endTime);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(endTime + 0.01);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  // 유리병을 집어 올릴 때 맑은 크리스탈/유리 톡 소리
  playSelect() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 880,
      endFreq: 1120,
      startTime: now,
      duration: SELECT_DURATION,
      peakGain: 0.42,
      attack: 0.004,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 2640,
      endFreq: 2480,
      startTime: now,
      duration: 0.055,
      peakGain: 0.16,
      attack: 0.003,
    });
  }

  // 유리병을 내려놓을 때 부드럽고 약간 낮은 톡 소리
  playDeselect() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 620,
      endFreq: 440,
      startTime: now,
      duration: DESELECT_DURATION,
      peakGain: 0.36,
      attack: 0.004,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 1320,
      endFreq: 1080,
      startTime: now,
      duration: 0.045,
      peakGain: 0.1,
      attack: 0.003,
    });
  }

  // 액체를 붓는 맑은 물소리 (count: 1~4에 따라 지속 시간과 물방울 수 조절)
  playPour(count = 1) {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const clamped = Math.max(
      POUR_MIN_COUNT,
      Math.min(POUR_MAX_COUNT, Math.round(Number(count) || POUR_MIN_COUNT))
    );
    const duration = POUR_BASE_DURATION + (clamped - 1) * POUR_STEP_DURATION;
    const now = ctx.currentTime;

    // 1) bandpass 필터링된 부드러운 물줄기 노이즈
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this._getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(860, now);
    filter.frequency.exponentialRampToValueAtTime(1680, now + duration);

    const noiseGain = ctx.createGain();
    const peakNoise = 0.24 * MASTER_GAIN;
    noiseGain.gain.setValueAtTime(MIN_GAIN, now);
    noiseGain.gain.linearRampToValueAtTime(peakNoise, now + 0.04);
    noiseGain.gain.setValueAtTime(peakNoise * 0.85, now + Math.max(0.05, duration - 0.07));
    noiseGain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + duration);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + duration + 0.02);

    // 2) 액체가 차오르며 피치가 서서히 올라가는 물방울 버블(3~6개)
    const bubbleCount = clamped + 2;
    const usableSpan = Math.max(0.12, duration - 0.06);
    for (let i = 0; i < bubbleCount; i += 1) {
      const ratio = bubbleCount === 1 ? 0 : i / (bubbleCount - 1);
      const jitter = (Math.random() - 0.5) * 0.014;
      const startTime = Math.max(now, now + 0.02 + ratio * usableSpan * 0.85 + jitter);
      const baseFreq = 420 + ratio * 460 + (Math.random() - 0.5) * 40;
      const bubbleDuration = 0.055 + (1 - ratio) * 0.018;

      this._playTone(ctx, {
        type: 'sine',
        startFreq: baseFreq,
        endFreq: baseFreq * 1.38,
        startTime,
        duration: bubbleDuration,
        peakGain: 0.28 + ratio * 0.1,
        attack: 0.005,
      });
    }
  }

  // 병 하나가 한 색으로 완성되었을 때 반짝이는 상승 3화음 아르페지오 (C5 → E5 → G5 → C6)
  playTubeComplete() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    const arpeggio = [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6];

    arpeggio.forEach((freq, index) => {
      const startTime = now + index * COMPLETE_STEP_INTERVAL;
      const isLast = index === arpeggio.length - 1;
      this._playTone(ctx, {
        type: 'sine',
        startFreq: freq,
        startTime,
        duration: isLast ? COMPLETE_NOTE_DURATION * 1.45 : COMPLETE_NOTE_DURATION,
        peakGain: isLast ? 0.42 : 0.34,
        attack: 0.006,
      });
      this._playTone(ctx, {
        type: 'triangle',
        startFreq: freq * 2,
        startTime,
        duration: isLast ? 0.18 : 0.1,
        peakGain: 0.1,
        attack: 0.005,
      });
    });
  }

  // 스테이지 클리어 시 청량하고 경쾌한 팡파레 멜로디
  playStageClear() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    const melody = [
      { freq: NOTES.C5, offset: 0.0, duration: 0.16, gain: 0.34 },
      { freq: NOTES.E5, offset: 0.1, duration: 0.16, gain: 0.34 },
      { freq: NOTES.G5, offset: 0.2, duration: 0.16, gain: 0.36 },
      { freq: NOTES.C6, offset: 0.3, duration: 0.26, gain: 0.42 },
      { freq: NOTES.G5, offset: 0.46, duration: 0.14, gain: 0.32 },
      { freq: NOTES.C6, offset: 0.58, duration: 0.45, gain: 0.46 },
    ];

    melody.forEach((note) => {
      const startTime = now + note.offset;
      this._playTone(ctx, {
        type: 'sine',
        startFreq: note.freq,
        startTime,
        duration: note.duration,
        peakGain: note.gain,
        attack: 0.008,
      });
      this._playTone(ctx, {
        type: 'triangle',
        startFreq: note.freq * 2,
        startTime,
        duration: note.duration * 0.65,
        peakGain: note.gain * 0.25,
        attack: 0.006,
      });
    });

    // 마지막 화음에 E6, G6 반짝임 추가
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.E6,
      startTime: now + 0.6,
      duration: 0.42,
      peakGain: 0.24,
      attack: 0.01,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.G6,
      startTime: now + 0.63,
      duration: 0.4,
      peakGain: 0.16,
      attack: 0.01,
    });
  }

  // 부을 수 없는 병을 눌렀을 때 짧고 부드러운 둔탁한 소리
  playInvalid() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: 195,
      endFreq: 130,
      startTime: now,
      duration: 0.11,
      peakGain: 0.42,
      attack: 0.005,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 155,
      endFreq: 112,
      startTime: now + 0.065,
      duration: 0.1,
      peakGain: 0.3,
      attack: 0.005,
    });
  }

  // 되돌리기 시 부드러운 하강 2음
  playUndo() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.E5,
      endFreq: NOTES.D5,
      startTime: now,
      duration: 0.09,
      peakGain: 0.32,
      attack: 0.005,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.D5,
      endFreq: NOTES.C5,
      startTime: now + 0.065,
      duration: 0.11,
      peakGain: 0.3,
      attack: 0.005,
    });
  }

  // 힌트 표시 시 맑은 반짝임 효과음
  playHint() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.A5,
      startTime: now,
      duration: 0.14,
      peakGain: 0.3,
      attack: 0.005,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: NOTES.E6,
      startTime: now + 0.065,
      duration: 0.24,
      peakGain: 0.34,
      attack: 0.005,
    });
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: NOTES.G6,
      startTime: now + 0.11,
      duration: 0.18,
      peakGain: 0.14,
      attack: 0.005,
    });
  }

  // 오디오 리소스 정리
  dispose() {
    this.disposed = true;
    this._noiseBuffer = null;
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // 컨텍스트 종료 중 발생한 오류는 안전하게 무시
      }
      this.ctx = null;
    }
  }
}
