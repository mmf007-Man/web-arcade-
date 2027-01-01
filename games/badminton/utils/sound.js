// 배드민턴 효과음 생성 상수
const MIN_GAIN = 0.0001;
const NOISE_BUFFER_DURATION = 0.15;
const NOISE_FILTER_FREQ = 2400;

const HIT_PRESETS = {
  smash: {
    startFreq: 680,
    endFreq: 135,
    duration: 0.11,
    gain: 0.34,
    noiseGain: 0.24,
    type: 'triangle',
  },
  jumpSmash: {
    startFreq: 760,
    endFreq: 150,
    duration: 0.12,
    gain: 0.38,
    noiseGain: 0.28,
    type: 'sawtooth',
  },
  drop: {
    startFreq: 520,
    endFreq: 260,
    duration: 0.055,
    gain: 0.16,
    noiseGain: 0.06,
    type: 'sine',
  },
  hairpin: {
    startFreq: 560,
    endFreq: 290,
    duration: 0.05,
    gain: 0.15,
    noiseGain: 0.05,
    type: 'sine',
  },
  shortServe: {
    startFreq: 480,
    endFreq: 240,
    duration: 0.06,
    gain: 0.17,
    noiseGain: 0.07,
    type: 'sine',
  },
  missHit: {
    startFreq: 230,
    endFreq: 95,
    duration: 0.09,
    gain: 0.2,
    noiseGain: 0.12,
    type: 'triangle',
  },
  backhand: {
    startFreq: 310,
    endFreq: 130,
    duration: 0.085,
    gain: 0.21,
    noiseGain: 0.1,
    type: 'triangle',
  },
  highClear: {
    startFreq: 580,
    endFreq: 210,
    duration: 0.085,
    gain: 0.25,
    noiseGain: 0.13,
    type: 'triangle',
  },
  longServe: {
    startFreq: 540,
    endFreq: 200,
    duration: 0.09,
    gain: 0.24,
    noiseGain: 0.12,
    type: 'triangle',
  },
};

const DEFAULT_HIT_PRESET = HIT_PRESETS.highClear;

const NET_HIT_CONFIG = {
  baseStartFreq: 165,
  baseEndFreq: 72,
  overtoneStartFreq: 280,
  overtoneEndFreq: 130,
  duration: 0.16,
  baseGain: 0.24,
  overtoneGain: 0.1,
};

const SCORE_TONE_CONFIG = {
  winNotes: [523.25, 659.25, 783.99],
  loseNotes: [392.0, 293.66],
  noteStep: 0.075,
  noteDuration: 0.11,
  gain: 0.18,
};

/**
 * Web Audio API를 이용해 배드민턴 타격 및 판정 효과음을 합성하는 관리자 클래스.
 */
export class BadmintonSoundManager {
  constructor() {
    this._ctx = null;
    this._noiseBuffer = null;
    this._muted = false;
  }

  /**
   * 오디오 컨텍스트를 지연 초기화하고 일시 중단 상태면 재개를 시도합니다.
   * @returns {AudioContext|null} 사용 가능한 오디오 컨텍스트 또는 null
   */
  _ensureContext() {
    if (this._muted) {
      return null;
    }

    try {
      if (!this._ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        this._ctx = new AudioCtx();
      }

      if (this._ctx.state === 'suspended') {
        this._ctx.resume().catch(() => {});
      }

      return this._ctx;
    } catch {
      return null;
    }
  }

  /**
   * 짧은 백색 잡음 버퍼를 생성해 재사용합니다.
   * @param {AudioContext} ctx 오디오 컨텍스트
   * @returns {AudioBuffer|null} 생성된 노이즈 버퍼
   */
  _getNoiseBuffer(ctx) {
    if (this._noiseBuffer) {
      return this._noiseBuffer;
    }

    try {
      const sampleCount = Math.floor(ctx.sampleRate * NOISE_BUFFER_DURATION);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const channel = buffer.getChannelData(0);

      for (let i = 0; i < sampleCount; i += 1) {
        channel[i] = Math.random() * 2 - 1;
      }

      this._noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  /**
   * 지정한 파형과 주파수 감쇠로 짧은 톤을 재생합니다.
   * @param {AudioContext} ctx 오디오 컨텍스트
   * @param {object} options 재생 옵션
   */
  _playTone(ctx, options) {
    const {
      startTime,
      duration,
      startFreq,
      endFreq,
      gainValue,
      type,
    } = options;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), startTime + duration);

    gainNode.gain.setValueAtTime(Math.max(gainValue, MIN_GAIN), startTime);
    gainNode.gain.exponentialRampToValueAtTime(MIN_GAIN, startTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  /**
   * 라켓 스트링 타격 질감을 보태기 위한 짧은 노이즈 버스트를 재생합니다.
   * @param {AudioContext} ctx 오디오 컨텍스트
   * @param {number} startTime 시작 시각
   * @param {number} duration 지속 시간
   * @param {number} gainValue 음량
   */
  _playNoiseBurst(ctx, startTime, duration, gainValue) {
    const buffer = this._getNoiseBuffer(ctx);
    if (!buffer || gainValue <= 0) {
      return;
    }

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(NOISE_FILTER_FREQ, startTime);
    filter.Q.setValueAtTime(1.4, startTime);

    gainNode.gain.setValueAtTime(Math.max(gainValue, MIN_GAIN), startTime);
    gainNode.gain.exponentialRampToValueAtTime(MIN_GAIN, startTime + duration);

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    source.start(startTime);
    source.stop(startTime + Math.min(duration, NOISE_BUFFER_DURATION));
  }

  /**
   * 샷 종류에 맞는 라켓 타격음을 재생합니다.
   * @param {string} shotType 샷 종류
   */
  playHit(shotType) {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    try {
      const preset = HIT_PRESETS[shotType] || DEFAULT_HIT_PRESET;
      const now = ctx.currentTime;

      this._playTone(ctx, {
        startTime: now,
        duration: preset.duration,
        startFreq: preset.startFreq,
        endFreq: preset.endFreq,
        gainValue: preset.gain,
        type: preset.type,
      });

      this._playNoiseBurst(ctx, now, preset.duration * 0.75, preset.noiseGain);
    } catch {
      // 오디오 재생 실패 시 게임 진행에 영향을 주지 않음
    }
  }

  /**
   * 셔틀콕이 네트 줄에 걸렸을 때의 묵직한 튕김음을 재생합니다.
   */
  playNetHit() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    try {
      const now = ctx.currentTime;

      this._playTone(ctx, {
        startTime: now,
        duration: NET_HIT_CONFIG.duration,
        startFreq: NET_HIT_CONFIG.baseStartFreq,
        endFreq: NET_HIT_CONFIG.baseEndFreq,
        gainValue: NET_HIT_CONFIG.baseGain,
        type: 'triangle',
      });

      this._playTone(ctx, {
        startTime: now,
        duration: NET_HIT_CONFIG.duration * 0.85,
        startFreq: NET_HIT_CONFIG.overtoneStartFreq,
        endFreq: NET_HIT_CONFIG.overtoneEndFreq,
        gainValue: NET_HIT_CONFIG.overtoneGain,
        type: 'sine',
      });
    } catch {
      // 오디오 재생 실패 시 게임 진행에 영향을 주지 않음
    }
  }

  /**
   * 득점 또는 실점 여부에 따라 짧은 상승/하강 톤을 재생합니다.
   * @param {boolean} isPlayerWin 플레이어 득점 여부
   */
  playScore(isPlayerWin) {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const notes = isPlayerWin ? SCORE_TONE_CONFIG.winNotes : SCORE_TONE_CONFIG.loseNotes;
      const toneType = isPlayerWin ? 'triangle' : 'sine';

      notes.forEach((freq, index) => {
        const startTime = now + index * SCORE_TONE_CONFIG.noteStep;
        this._playTone(ctx, {
          startTime,
          duration: SCORE_TONE_CONFIG.noteDuration,
          startFreq: freq,
          endFreq: freq * 0.98,
          gainValue: SCORE_TONE_CONFIG.gain,
          type: toneType,
        });
      });
    } catch {
      // 오디오 재생 실패 시 게임 진행에 영향을 주지 않음
    }
  }

  /**
   * 열린 AudioContext를 종료하고 참조를 해제합니다.
   */
  dispose() {
    this._noiseBuffer = null;

    if (!this._ctx) {
      return;
    }

    try {
      if (this._ctx.state !== 'closed') {
        this._ctx.close().catch(() => {});
      }
    } catch {
      // 종료 중 발생하는 예외 무시
    } finally {
      this._ctx = null;
    }
  }
}
