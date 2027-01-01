// Web Audio API로 벽돌깨기 아케이드 효과음을 합성하는 사운드 유틸리티

const MASTER_VOLUME = 0.28;
const MIN_GAIN = 0.0001;
const NOISE_DURATION_SEC = 0.35;

// 동시 다발적인 충돌 시 귀가 피로하지 않도록 적용하는 최소 재생 간격(ms)
const COOLDOWN_WALL_HIT_MS = 35;
const COOLDOWN_PADDLE_HIT_MS = 45;
const COOLDOWN_BRICK_HIT_MS = 35;
const COOLDOWN_BRICK_BREAK_MS = 30;
const COOLDOWN_EXPLOSION_MS = 80;
const COOLDOWN_ITEM_COLLECT_MS = 50;

// 콤보 상승에 사용할 펜타토닉 음계 (C5 ~ G7, 상한 적용)
const COMBO_PENTATONIC_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
  1567.98, // G6
  1760.0, // A6
  2093.0, // C7
  2349.32, // D7
];

// 아이템 종류별 상승 아르페지오 음정
const ITEM_ARPEGGIO_MAP = {
  wide: [523.25, 659.25, 783.99, 1046.5],
  multi: [587.33, 739.99, 880.0, 1174.66],
  fire: [440.0, 554.37, 659.25, 880.0],
  laser: [659.25, 830.61, 987.77, 1318.51],
  life: [523.25, 659.25, 783.99, 1046.5, 1318.51],
  slow: [392.0, 493.88, 587.33, 783.99],
};
const DEFAULT_ITEM_ARPEGGIO = [523.25, 659.25, 783.99, 1046.5];

/**
 * Web Audio API 기반 벽돌깨기 효과음 합성기
 */
export class BrickBreakerSound {
  /**
   * @param {boolean} [initialMuted=false] 초기 음소거 여부
   */
  constructor(initialMuted = false) {
    this._muted = Boolean(initialMuted);
    this._ctx = null;
    this._noiseBuffer = null;
    this._lastPlayed = new Map();
  }

  /**
   * 음소거 상태를 설정합니다.
   * @param {boolean} muted
   */
  setMuted(muted) {
    this._muted = Boolean(muted);
  }

  /**
   * 현재 음소거 여부를 반환합니다.
   * @returns {boolean}
   */
  isMuted() {
    return this._muted;
  }

  /**
   * 사용자 제스처 시 AudioContext를 생성하거나 일시정지 상태를 해제합니다.
   */
  unlock() {
    try {
      const ctx = this._getOrCreateContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch (_) {
      // 브라우저 정책이나 미지원 환경의 오류는 무시합니다.
    }
  }

  /**
   * 벽에 부딪힐 때 짧고 맑은 톡 소리를 재생합니다.
   */
  playWallHit() {
    const ctx = this._preparePlayback('wallHit', COOLDOWN_WALL_HIT_MS);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: 560,
      endFreq: 380,
      startTime: now,
      duration: 0.045,
      volume: 0.38,
    });
  }

  /**
   * 패들에 부딪힐 때 탄력 있는 튕김 소리를 재생합니다.
   */
  playPaddleHit() {
    const ctx = this._preparePlayback('paddleHit', COOLDOWN_PADDLE_HIT_MS);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: 260,
      endFreq: 510,
      startTime: now,
      duration: 0.085,
      volume: 0.52,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 520,
      endFreq: 760,
      startTime: now + 0.01,
      duration: 0.06,
      volume: 0.22,
    });
  }

  /**
   * 단단한 벽돌에 맞았을 때 금속성 타격음을 재생합니다.
   */
  playBrickHit() {
    const ctx = this._preparePlayback('brickHit', COOLDOWN_BRICK_HIT_MS);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'square',
      startFreq: 960,
      endFreq: 680,
      startTime: now,
      duration: 0.055,
      volume: 0.26,
    });
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: 1420,
      endFreq: 1180,
      startTime: now,
      duration: 0.04,
      volume: 0.22,
    });
  }

  /**
   * 벽돌 파괴 시 콤보에 따라 펜타토닉 음정이 상승하는 경쾌한 소리를 재생합니다.
   * @param {number} [combo=1] 현재 연속 파괴 콤보 수
   */
  playBrickBreak(combo = 1) {
    const ctx = this._preparePlayback('brickBreak', COOLDOWN_BRICK_BREAK_MS);
    if (!ctx) {
      return;
    }

    const safeCombo = Math.max(1, Math.floor(Number(combo) || 1));
    const noteIndex = Math.min(safeCombo - 1, COMBO_PENTATONIC_HZ.length - 1);
    const baseFreq = COMBO_PENTATONIC_HZ[noteIndex];
    const now = ctx.currentTime;

    this._playTone(ctx, {
      type: 'triangle',
      startFreq: baseFreq,
      endFreq: baseFreq * 1.18,
      startTime: now,
      duration: 0.09,
      volume: 0.48,
    });
    this._playTone(ctx, {
      type: 'sine',
      startFreq: baseFreq * 1.5,
      endFreq: baseFreq * 1.65,
      startTime: now + 0.015,
      duration: 0.065,
      volume: 0.24,
    });
  }

  /**
   * 폭발 벽돌 등에 사용하는 노이즈 + 저음 펀치 폭발음을 재생합니다.
   */
  playExplosion() {
    const ctx = this._preparePlayback('explosion', COOLDOWN_EXPLOSION_MS);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;

    // 저음 펀치
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 150,
      endFreq: 34,
      startTime: now,
      duration: 0.26,
      volume: 0.72,
    });

    // 로우패스 필터링된 폭발 노이즈
    const noiseBuffer = this._getNoiseBuffer(ctx);
    if (!noiseBuffer) {
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.3);

    const gain = ctx.createGain();
    const peakGain = MASTER_VOLUME * 0.6;
    gain.gain.setValueAtTime(MIN_GAIN, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + 0.32);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + 0.33);
  }

  /**
   * 아이템 획득 시 상승 아르페지오 효과음을 재생합니다.
   * @param {string} [itemType] 아이템 종류
   */
  playItemCollect(itemType) {
    const ctx = this._preparePlayback('itemCollect', COOLDOWN_ITEM_COLLECT_MS);
    if (!ctx) {
      return;
    }

    const notes = ITEM_ARPEGGIO_MAP[itemType] || DEFAULT_ITEM_ARPEGGIO;
    const now = ctx.currentTime;
    const step = 0.052;

    notes.forEach((freq, index) => {
      const startTime = now + index * step;
      this._playTone(ctx, {
        type: 'triangle',
        startFreq: freq,
        endFreq: freq * 1.04,
        startTime,
        duration: 0.11,
        volume: 0.42,
      });
    });
  }

  /**
   * 공 발사 시 위로 뻗어 나가는 슈웅 소리를 재생합니다.
   */
  playLaunch() {
    const ctx = this._preparePlayback('launch', 0);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    this._playTone(ctx, {
      type: 'sine',
      startFreq: 240,
      endFreq: 820,
      startTime: now,
      duration: 0.16,
      volume: 0.46,
    });
    this._playTone(ctx, {
      type: 'triangle',
      startFreq: 360,
      endFreq: 1040,
      startTime: now + 0.02,
      duration: 0.12,
      volume: 0.2,
    });
  }

  /**
   * 목숨을 잃었을 때 하강 효과음을 재생합니다.
   */
  playLifeLost() {
    const ctx = this._preparePlayback('lifeLost', 0);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const notes = [392.0, 329.63, 246.94, 174.61];
    notes.forEach((freq, index) => {
      this._playTone(ctx, {
        type: 'sawtooth',
        startFreq: freq,
        endFreq: freq * 0.9,
        startTime: now + index * 0.085,
        duration: 0.12,
        volume: 0.3,
      });
    });
  }

  /**
   * 스테이지 클리어 팡파르를 재생합니다.
   */
  playStageClear() {
    const ctx = this._preparePlayback('stageClear', 0);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const melody = [
      { freq: 523.25, time: 0.0, duration: 0.12 },
      { freq: 659.25, time: 0.1, duration: 0.12 },
      { freq: 783.99, time: 0.2, duration: 0.12 },
      { freq: 1046.5, time: 0.32, duration: 0.36 },
      { freq: 783.99, time: 0.32, duration: 0.36 },
      { freq: 659.25, time: 0.32, duration: 0.36 },
    ];

    melody.forEach((note) => {
      this._playTone(ctx, {
        type: 'triangle',
        startFreq: note.freq,
        endFreq: note.freq,
        startTime: now + note.time,
        duration: note.duration,
        volume: 0.36,
      });
    });
  }

  /**
   * 게임 오버 하강 멜로디를 재생합니다.
   */
  playGameOver() {
    const ctx = this._preparePlayback('gameOver', 0);
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const melody = [
      { freq: 392.0, time: 0.0, duration: 0.16 },
      { freq: 349.23, time: 0.16, duration: 0.16 },
      { freq: 311.13, time: 0.32, duration: 0.18 },
      { freq: 261.63, time: 0.5, duration: 0.22 },
      { freq: 196.0, time: 0.72, duration: 0.42 },
    ];

    melody.forEach((note) => {
      this._playTone(ctx, {
        type: 'sawtooth',
        startFreq: note.freq,
        endFreq: note.freq * 0.96,
        startTime: now + note.time,
        duration: note.duration,
        volume: 0.28,
      });
    });
  }

  /**
   * AudioContext를 안전하게 닫고 내부 참조를 해제합니다.
   */
  dispose() {
    if (this._ctx) {
      try {
        if (this._ctx.state !== 'closed') {
          this._ctx.close().catch(() => {});
        }
      } catch (_) {
        // 이미 닫혔거나 종료 중 발생한 오류는 무시합니다.
      }
      this._ctx = null;
    }

    this._noiseBuffer = null;
    this._lastPlayed.clear();
  }

  /**
   * 음소거 여부와 쿨다운을 확인한 뒤 사용 가능한 AudioContext를 반환합니다.
   * @param {string} key 쿨다운 식별자
   * @param {number} cooldownMs 최소 재생 간격(ms)
   * @returns {AudioContext | null}
   */
  _preparePlayback(key, cooldownMs) {
    if (this._muted) {
      return null;
    }

    if (cooldownMs > 0 && !this._checkCooldown(key, cooldownMs)) {
      return null;
    }

    try {
      const ctx = this._getOrCreateContext();
      if (!ctx) {
        return null;
      }

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      return ctx;
    } catch (_) {
      return null;
    }
  }

  /**
   * AudioContext를 지연 생성해 반환합니다.
   * @returns {AudioContext | null}
   */
  _getOrCreateContext() {
    if (this._ctx && this._ctx.state !== 'closed') {
      return this._ctx;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    this._ctx = new AudioCtx();
    this._noiseBuffer = null;
    return this._ctx;
  }

  /**
   * 효과음별 쿨다운이 지났는지 확인하고 마지막 재생 시각을 기록합니다.
   * @param {string} key
   * @param {number} cooldownMs
   * @returns {boolean}
   */
  _checkCooldown(key, cooldownMs) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const lastMs = this._lastPlayed.get(key);

    if (lastMs !== undefined && nowMs - lastMs < cooldownMs) {
      return false;
    }

    this._lastPlayed.set(key, nowMs);
    return true;
  }

  /**
   * 단일 오실레이터 톤을 엔벨로프와 함께 재생합니다.
   * @param {AudioContext} ctx
   * @param {object} options
   * @param {OscillatorType} options.type
   * @param {number} options.startFreq
   * @param {number} options.endFreq
   * @param {number} options.startTime
   * @param {number} options.duration
   * @param {number} options.volume
   */
  _playTone(ctx, { type, startFreq, endFreq, startTime, duration, volume }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const peakGain = Math.max(MIN_GAIN, MASTER_VOLUME * volume);
    const attack = Math.min(0.008, duration * 0.2);

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(MIN_GAIN, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  /**
   * 폭발음에 사용할 화이트 노이즈 버퍼를 1회 생성해 캐싱합니다.
   * @param {AudioContext} ctx
   * @returns {AudioBuffer | null}
   */
  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer) {
      return this._noiseBuffer;
    }

    const frameCount = Math.floor(ctx.sampleRate * NOISE_DURATION_SEC);
    const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i += 1) {
      channelData[i] = Math.random() * 2 - 1;
    }

    this._noiseBuffer = buffer;
    return buffer;
  }
}
