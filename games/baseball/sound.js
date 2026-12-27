// ============================================================================
// 🎵 KBO 올스타 야구 게임 - 상황별 동적 배경음악(BGM) 및 효과음(SFX) 엔진
// ============================================================================

export class BaseballSoundManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.bgmTimer = null;
    this.currentTheme = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBGM();
    } else if (this.currentTheme) {
      const theme = this.currentTheme;
      this.currentTheme = null;
      this.playBGM(theme);
    }
    return this.isMuted;
  }

  /**
   * 게임 상황에 맞는 테마곡 재생
   * - 'TITLE': 메인 타이틀 및 초기 설정 오프닝 브라스 테마
   * - 'NORMAL': 일반 이닝 KBO 응원단 오르간/브라스 테마
   * - 'CHANCE': 득점권(2·3루/만루) 공격 찬스 하이라이트 테마
   * - 'CRISIS': 수비 위기 및 8~9회 클러치 긴장감 테마
   */
  playBGM(theme = 'NORMAL') {
    if (this.currentTheme === theme && this.bgmTimer) return;
    this.currentTheme = theme;
    if (this.isMuted) return;

    this.init();
    if (!this.ctx) return;

    this.stopTimerOnly();
    this.step = 0;

    const themes = {
      // 1. 로비/초기 설정: 경쾌한 스포츠 중계 오프닝 곡
      TITLE: {
        tempoMs: 155,
        melody: [
          523.25, 659.25, 783.99, 1046.5, 0, 783.99, 1046.5, 0,
          587.33, 739.99, 880.0, 1174.66, 0, 880.0, 1174.66, 0,
          659.25, 783.99, 987.77, 1318.5, 1174.66, 1046.5, 987.77, 783.99,
          880.0, 783.99, 659.25, 783.99, 1046.5, 0, 1046.5, 0
        ],
        bass: [
          130.81, 130.81, 196.0, 196.0, 146.83, 146.83, 220.0, 220.0,
          164.81, 164.81, 246.94, 246.94, 130.81, 196.0, 130.81, 0
        ],
        leadWave: 'triangle',
        bassWave: 'sawtooth',
        vol: 0.032
      },
      // 2. 일반 이닝: 리드미컬한 야구장 브라스 응원가
      NORMAL: {
        tempoMs: 145,
        melody: [
          523.25, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
          587.33, 587.33, 698.46, 880.0, 783.99, 698.46, 659.25, 0,
          523.25, 523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99,
          880.0, 783.99, 659.25, 587.33, 523.25, 0, 523.25, 0
        ],
        bass: [
          130.81, 196.0, 130.81, 196.0, 146.83, 220.0, 196.0, 146.83,
          130.81, 196.0, 164.81, 220.0, 146.83, 196.0, 130.81, 130.81
        ],
        leadWave: 'square',
        bassWave: 'triangle',
        vol: 0.025
      },
      // 3. 득점권 찬스: 빠르고 뜨거운 공격 응원 테마
      CHANCE: {
        tempoMs: 115,
        melody: [
          659.25, 659.25, 783.99, 659.25, 880.0, 880.0, 987.77, 1046.5,
          1174.66, 1046.5, 987.77, 880.0, 783.99, 880.0, 987.77, 0,
          659.25, 783.99, 880.0, 1046.5, 1318.5, 1174.66, 1046.5, 987.77,
          880.0, 987.77, 1046.5, 1174.66, 1318.5, 0, 1318.5, 0
        ],
        bass: [
          164.81, 164.81, 220.0, 220.0, 196.0, 196.0, 246.94, 246.94,
          164.81, 220.0, 246.94, 196.0, 220.0, 246.94, 164.81, 164.81
        ],
        leadWave: 'sawtooth',
        bassWave: 'square',
        vol: 0.03
      },
      // 4. 위기/클러치: 심장 박동 느낌의 긴박한 마이너 테마
      CRISIS: {
        tempoMs: 130,
        melody: [
          440.0, 0, 440.0, 523.25, 493.88, 0, 440.0, 392.0,
          440.0, 0, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88,
          440.0, 0, 440.0, 523.25, 659.25, 0, 587.33, 523.25,
          493.88, 440.0, 392.0, 440.0, 329.63, 0, 329.63, 0
        ],
        bass: [
          110.0, 110.0, 110.0, 130.81, 123.47, 123.47, 110.0, 98.0,
          110.0, 110.0, 130.81, 146.83, 123.47, 110.0, 98.0, 110.0
        ],
        leadWave: 'triangle',
        bassWave: 'sawtooth',
        vol: 0.028
      }
    };

    const cfg = themes[theme] || themes.NORMAL;

    this.bgmTimer = setInterval(() => {
      if (this.isMuted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const mFreq = cfg.melody[this.step % cfg.melody.length];

      if (mFreq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = cfg.leadWave;
        osc.frequency.setValueAtTime(mFreq, now);
        gain.gain.setValueAtTime(cfg.vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (cfg.tempoMs / 1000) * 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + (cfg.tempoMs / 1000) * 0.9);
      }

      if (this.step % 2 === 0) {
        const bFreq = cfg.bass[Math.floor(this.step / 2) % cfg.bass.length];
        if (bFreq > 0) {
          const bOsc = this.ctx.createOscillator();
          const bGain = this.ctx.createGain();
          bOsc.type = cfg.bassWave;
          bOsc.frequency.setValueAtTime(bFreq, now);
          bGain.gain.setValueAtTime(cfg.vol * 1.25, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + (cfg.tempoMs / 1000) * 1.5);
          bOsc.connect(bGain);
          bGain.connect(this.ctx.destination);
          bOsc.start(now);
          bOsc.stop(now + (cfg.tempoMs / 1000) * 1.6);
        }
      }

      this.step++;
    }, cfg.tempoMs);
  }

  stopTimerOnly() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  stopBGM() {
    this.stopTimerOnly();
  }

  // 투구 릴리스 효과음
  playPitchRelease(speedKmh = 145) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 220 + (speedKmh - 120) * 4;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.09);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  // 포수 미트 포구음
  playMittCatch(speedKmh = 145) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const impact = speedKmh >= 150 ? 155 : 120;
    osc.frequency.setValueAtTime(impact, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);

    gain.gain.setValueAtTime(speedKmh >= 150 ? 0.28 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  // 배트 타격음 (quality: 'perfect' | 'normal' | 'weak' | 'bunt')
  playBatHit(quality = 'normal') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (quality === 'perfect') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.14);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    } else if (quality === 'bunt') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // 헛스윙 효과음
  playSwingMiss() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // 슬라이딩 효과음
  playSlide() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.18);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // 홈런 / 득점 팡파르
  playFanfare(type = 'HOMERUN') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes =
      type === 'HOMERUN'
        ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5]
        : type === 'SCORE'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [392.0, 349.23, 329.63, 261.63];

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.18, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.24);
    });
  }

  // 심판 판정 콜 사운드 ('STRIKE' | 'BALL' | 'OUT' | 'SAFE')
  playCall(callType) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (callType === 'OUT') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(330, now + 0.08);
    } else if (callType === 'SAFE') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
    } else if (callType === 'STRIKE') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(587.33, now);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392.0, now);
    }

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}
