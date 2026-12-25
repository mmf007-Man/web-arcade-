// ========================================================
// 💎 매치3 사운드 (Web Audio 합성: 효과음 + 8비트 배경음악)
// ========================================================
// 연결 구조: 음 → 묶음 버스 → (효과음 게인 | 저역 필터 → 배경음악 게인) → 마스터 게인 → 출력
// 즉시 정지할 때는 묶음 버스를 통째로 버리고 다음 소리에서 새로 만든다.

const MASTER_VOLUME = 0.8;
const SFX_VOLUME = 0.9;
const BGM_VOLUME = 0.35;       // 배경음악은 효과음보다 확실히 작게

const BASE_BPM = 112;
const TICK_MS = 25;            // 예약 확인 주기
const LOOKAHEAD = 0.15;        // 앞서 예약해 두는 시간(초)
const START_DELAY = 0.05;
const FADE = 0.025;            // 즉시 정지할 때의 짧은 페이드(초)
const STALE_MS = 250;          // 오디오가 깨어나기를 기다리다 이보다 늦으면 효과음은 버린다

const SEMITONES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

// 음이름(예: 'F#5')을 주파수(Hz)로 바꾼다
function hz(name) {
  const octave = Number(name.slice(-1));
  const midi = (octave + 1) * 12 + SEMITONES[name.slice(0, -1)];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ── 배경음악 악보: 8분음표 8칸 = 1마디, A 8마디 + B 8마디 = 16마디 ──
// '-'는 앞 음 늘이기, '.'은 쉼표
const MELODY = [
  // A
  'F#5 . A5 . D5 E5 F#5 -',
  'D5 - B4 . D5 . F#5 .',
  'G5 . F#5 E5 D5 - B4 .',
  'C#5 . E5 - . . A4 B4',
  'D5 . F#5 . A5 B5 A5 -',
  'F#5 - C#5 . E5 . F#5 .',
  'B5 . A5 G5 . E5 G5 .',
  'E5 - - . C#5 D5 E5 .',
  // B
  'B4 D5 . G5 - - F#5 E5',
  'E5 . C#5 . A5 - - .',
  'A5 G5 F#5 . C#5 - . .',
  'D5 . . F#5 B5 - A5 .',
  'G5 - E5 . B4 . E5 G5',
  'F#5 . E5 . C#5 - A4 .',
  'D5 E5 F#5 A5 D6 - . .',
  'A5 . G5 . E5 - C#5 .'
];

// 마디별 베이스의 [근음, 5도]
const BASS_ROOTS = [
  ['D3', 'A3'], ['B2', 'F#3'], ['G2', 'D3'], ['A2', 'E3'],
  ['D3', 'A3'], ['F#2', 'C#3'], ['G2', 'D3'], ['A2', 'E3'],
  ['G2', 'D3'], ['A2', 'E3'], ['F#2', 'C#3'], ['B2', 'F#3'],
  ['E3', 'B3'], ['A2', 'E3'], ['D3', 'A3'], ['A2', 'G3']
];

// 악보를 8분음표 칸 배열로 펼친다
function buildSong() {
  const steps = [];
  MELODY.forEach((line, bar) => {
    const tokens = line.split(' ');
    const [root, fifth] = BASS_ROOTS[bar];
    // B 부분은 베이스 리듬을 바꿔 변화를 준다
    const bass = bar < 8
      ? [root, null, fifth, null, root, null, fifth, null]
      : [root, null, root, fifth, null, root, fifth, null];
    tokens.forEach((token, i) => {
      let melody = null;
      if (token !== '.' && token !== '-') {
        let length = 1;
        while (tokens[i + length] === '-') length++;
        melody = { freq: hz(token), length };
      }
      steps.push({
        melody,
        bass: bass[i] ? hz(bass[i]) : null,
        kick: i === 0 || i === 4,
        hat: i % 2 === 1 || (bar % 8 === 7 && i >= 4)   // 8마디 끝에는 가벼운 필인
      });
    });
  });
  return steps;
}

const SONG = buildSong();

// 콤보가 오를수록 따라 올라가는 음계 (상한 있음)
const COMBO_SCALE = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6', 'B6'].map(hz);

export class Match3Sound {
  constructor() {
    this.isMuted = false;
    this.ctx = null;              // 첫 재생 때 만든다
    this._disposed = false;
    this._failed = false;         // 오디오를 만들 수 없는 환경
    this._suspended = false;      // suspend() 호출 상태
    this._sfxGain = null;
    this._bgmInput = null;
    this._noise = null;
    this._sfxBus = null;
    this._bgmBus = null;
    this._bgmOn = false;
    this._timer = null;
    this._step = 0;
    this._nextTime = 0;
    this._tempo = 1;
  }

  // ── 공개 API ──

  toggleMute() {
    if (this._disposed) return this.isMuted;
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopBGM();
      this._killBus('_sfxBus');
    }
    return this.isMuted;
  }

  playSwap() {
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'triangle', freq: 420, endFreq: 640, dur: 0.09, peak: 0.16 });
    });
  }

  playInvalid() {
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'square', freq: 196, endFreq: 165, dur: 0.09, peak: 0.08 });
      this._tone(bus, t + 0.1, { type: 'square', freq: 147, endFreq: 117, dur: 0.13, peak: 0.08 });
    });
  }

  playMatch(combo) {
    const level = Math.max(1, Math.floor(Number(combo)) || 1);
    const freq = COMBO_SCALE[Math.min(level, COMBO_SCALE.length) - 1];
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'square', freq, dur: 0.09, peak: 0.08 });
      this._tone(bus, t + 0.055, { type: 'triangle', freq: freq * 1.5, dur: 0.16, peak: 0.14 });
    });
  }

  playSpecial(type) {
    this._sfx((t, bus) => {
      if (type === 'bomb') {
        // 폭탄: 낮게 떨어지는 쿵 + 먹먹한 폭발 잡음
        this._tone(bus, t, { type: 'sine', freq: 190, endFreq: 45, dur: 0.35, peak: 0.32 });
        this._hiss(bus, t, { filter: 'lowpass', freq: 1400, endFreq: 180, dur: 0.38, peak: 0.24 });
      } else if (type === 'rainbow') {
        // 무지개: 빠르게 올라가는 반짝임
        ['D5', 'F#5', 'A5', 'C#6', 'E6', 'F#6', 'A6', 'D7'].forEach((name, i) => {
          this._tone(bus, t + i * 0.045, { type: 'triangle', freq: hz(name), dur: 0.2, peak: 0.12 });
          this._tone(bus, t + i * 0.045 + 0.02, { type: 'sine', freq: hz(name) * 1.01, dur: 0.14, peak: 0.06 });
        });
      } else {
        // 줄 폭탄: 쭉 훑고 지나가는 레이저 (세로줄은 조금 더 높게)
        const pitch = type === 'col' ? 1.25 : 1;
        this._tone(bus, t, { type: 'sawtooth', freq: 1500 * pitch, endFreq: 220 * pitch, dur: 0.24, peak: 0.1 });
        this._hiss(bus, t, { filter: 'bandpass', freq: 700 * pitch, endFreq: 5000 * pitch, dur: 0.22, peak: 0.14 });
      }
    });
  }

  playItem() {
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'square', freq: hz('A5'), dur: 0.07, peak: 0.08 });
      this._tone(bus, t + 0.07, { type: 'square', freq: hz('E6'), dur: 0.16, peak: 0.08 });
    });
  }

  playLevelUp() {
    this._sfx((t, bus) => {
      ['D5', 'F#5', 'A5', 'D6'].forEach((name, i) => {
        const dur = i === 3 ? 0.3 : 0.1;
        this._tone(bus, t + i * 0.08, { type: 'square', freq: hz(name), dur, peak: 0.09 });
      });
    });
  }

  playWarning() {
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'square', freq: 880, dur: 0.08, peak: 0.09 });
      this._tone(bus, t + 0.13, { type: 'square', freq: 880, dur: 0.08, peak: 0.09 });
    });
  }

  playGameOver() {
    this._sfx((t, bus) => {
      ['A4', 'F4', 'D4', 'A3'].forEach((name, i) => {
        const dur = i === 3 ? 0.6 : 0.18;
        this._tone(bus, t + i * 0.19, { type: 'triangle', freq: hz(name), dur, peak: 0.2 });
      });
    });
  }

  startBGM() {
    if (this._disposed || this.isMuted || this._bgmOn) return;
    if (!this._ensure()) return;
    this._bgmOn = true;
    this._step = 0;
    if (!this._suspended) {
      this._wake();
      this._startScheduler();
    }
  }

  stopBGM() {
    if (this._disposed) return;
    this._bgmOn = false;
    this._stopScheduler();
    this._killBus('_bgmBus');
  }

  setTempo(rate) {
    if (this._disposed || !Number.isFinite(rate)) return;
    // 아직 예약하지 않은 칸부터 새 빠르기가 적용된다
    this._tempo = Math.min(1.5, Math.max(1, rate));
  }

  suspend() {
    if (this._disposed || this._suspended) return;
    this._suspended = true;
    this._stopScheduler();
    this._killBus('_bgmBus');
    this._killBus('_sfxBus');
    this._call('suspend');
  }

  resume() {
    if (this._disposed || !this._suspended) return;
    this._suspended = false;
    if (!this.ctx) return;
    this._call('resume');
    if (this._bgmOn) this._startScheduler();
  }

  dispose() {
    if (this._disposed) return;
    this._stopScheduler();
    this._bgmOn = false;
    this._killBus('_bgmBus');
    this._killBus('_sfxBus');
    this._disposed = true;
    this._call('close');
    this.ctx = null;
    this._sfxGain = null;
    this._bgmInput = null;
    this._noise = null;
  }

  // ── 내부 구현 ──

  _ensure() {
    if (this._disposed || this._failed) return false;
    if (this.ctx) return true;
    try {
      const host = typeof window !== 'undefined' ? window : globalThis;
      const AudioCtx = host.AudioContext || host.webkitAudioContext;
      if (!AudioCtx) {
        this._failed = true;
        return false;
      }
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = MASTER_VOLUME;
      master.connect(ctx.destination);

      const sfxGain = ctx.createGain();
      sfxGain.gain.value = SFX_VOLUME;
      sfxGain.connect(master);

      const bgmGain = ctx.createGain();
      bgmGain.gain.value = BGM_VOLUME;
      bgmGain.connect(master);

      // 사각파의 날카로움을 덜어 오래 들어도 덜 피곤하게 한다
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2600;
      lowpass.connect(bgmGain);

      // 타악기와 폭발음에 함께 쓰는 1초짜리 잡음
      const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      this.ctx = ctx;
      this._sfxGain = sfxGain;
      this._bgmInput = lowpass;
      this._noise = noise;
      return true;
    } catch {
      this._failed = true;
      return false;
    }
  }

  // suspend / resume / close 호출. 지원하지 않거나 거부돼도 무시한다
  _call(method) {
    try {
      const result = this.ctx && this.ctx[method] && this.ctx[method]();
      if (result && result.catch) result.catch(() => {});
      return result;
    } catch {
      return undefined;
    }
  }

  // iOS 등에서 잠든 오디오를 깨운다
  _wake() {
    if (this.ctx.state === 'running') return undefined;
    return this._call('resume');
  }

  // 효과음 공통 처리: 음소거·정지 상태면 버리고, 오디오가 잠들어 있으면 곧바로 깨어난 경우에만 낸다
  _sfx(play) {
    if (this._disposed || this.isMuted || this._suspended || !this._ensure()) return;
    const run = () => {
      try {
        if (!this._sfxBus) this._sfxBus = this._createBus(this._sfxGain);
        play(this.ctx.currentTime + 0.005, this._sfxBus);
      } catch {
        // 소리를 못 내도 게임은 계속되어야 한다
      }
    };
    if (this.ctx.state === 'running') {
      run();
      return;
    }
    const asked = Date.now();
    const woke = this._wake();
    if (!woke || !woke.then) return;
    woke.then(() => {
      const late = Date.now() - asked > STALE_MS;
      if (late || this._disposed || this.isMuted || this._suspended) return;
      if (this.ctx.state === 'running') run();
    }, () => {});
  }

  _createBus(target) {
    const node = this.ctx.createGain();
    node.connect(target);
    return { node, voices: new Set(), dead: false };
  }

  // 버스에 걸린 소리(예약분 포함)를 모두 끈다
  _killBus(key) {
    const bus = this[key];
    this[key] = null;
    if (!bus || !this.ctx) return;
    bus.dead = true;
    try {
      const now = this.ctx.currentTime;
      // 시간이 멈춘 상태라면 페이드 없이 바로 끊는다 (어차피 들리지 않는다)
      const running = this.ctx.state === 'running' && !this._suspended;
      if (running) {
        bus.node.gain.setValueAtTime(1, now);
        bus.node.gain.linearRampToValueAtTime(0, now + FADE);
      }
      for (const voice of [...bus.voices]) {
        try {
          voice.source.stop(running ? now + FADE + 0.005 : now);
        } catch {
          // 이미 멈춘 음
        }
        if (!running) voice.release();
      }
      if (bus.voices.size === 0) bus.node.disconnect();
    } catch {
      // 연결 해제 실패는 무시
    }
  }

  // 음원을 버스에 연결해 재생하고, 끝나면 모든 노드의 연결을 해제한다
  _play(bus, source, nodes, at, end) {
    const chain = [source, ...nodes];
    for (let i = 0; i < chain.length - 1; i++) chain[i].connect(chain[i + 1]);
    chain[chain.length - 1].connect(bus.node);

    const voice = { source };
    voice.release = () => {
      if (!bus.voices.delete(voice)) return;
      chain.forEach((node) => node.disconnect());
      if (bus.dead && bus.voices.size === 0) bus.node.disconnect();
    };
    bus.voices.add(voice);
    source.onended = voice.release;
    source.start(at);
    source.stop(end);
  }

  // 짧은 페이드 인 → 감쇠 → 0 (클릭 잡음 방지)
  _envelope(at, dur, peak) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.006);
    gain.gain.setValueAtTime(peak, at + Math.max(0.006, dur * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
    gain.gain.linearRampToValueAtTime(0, at + dur + 0.01);
    return gain;
  }

  _tone(bus, at, { type, freq, endFreq, dur, peak }) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
    this._play(bus, osc, [this._envelope(at, dur, peak)], at, at + dur + 0.02);
  }

  _hiss(bus, at, { filter, freq, endFreq, dur, peak }) {
    const source = this.ctx.createBufferSource();
    source.buffer = this._noise;
    const biquad = this.ctx.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.setValueAtTime(freq, at);
    if (endFreq) biquad.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
    this._play(bus, source, [biquad, this._envelope(at, dur, peak)], at, at + dur + 0.02);
  }

  _startScheduler() {
    this._stopScheduler();
    this._nextTime = 0;
    this._timer = setInterval(() => this._schedule(), TICK_MS);
    this._schedule();
  }

  _stopScheduler() {
    if (this._timer !== null) clearInterval(this._timer);
    this._timer = null;
  }

  // AudioContext 시계를 기준으로 LOOKAHEAD만큼 앞의 음을 예약한다
  _schedule() {
    if (!this._bgmOn || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      // 타이머가 밀렸으면 지난 음은 건너뛰고 지금부터 이어 간다
      if (this._nextTime < now) this._nextTime = now + START_DELAY;
      if (!this._bgmBus) this._bgmBus = this._createBus(this._bgmInput);
      while (this._nextTime < now + LOOKAHEAD) {
        const stepDur = 60 / (BASE_BPM * this._tempo) / 2;
        this._playStep(SONG[this._step], this._nextTime, stepDur);
        this._nextTime += stepDur;
        this._step = (this._step + 1) % SONG.length;
      }
    } catch {
      this._stopScheduler();
    }
  }

  _playStep({ melody, bass, kick, hat }, at, stepDur) {
    const bus = this._bgmBus;
    if (melody) {
      this._tone(bus, at, { type: 'square', freq: melody.freq, dur: stepDur * melody.length * 0.9, peak: 0.07 });
    }
    if (bass) this._tone(bus, at, { type: 'triangle', freq: bass, dur: stepDur * 0.85, peak: 0.2 });
    if (kick) this._tone(bus, at, { type: 'sine', freq: 130, endFreq: 50, dur: 0.1, peak: 0.18 });
    if (hat) this._hiss(bus, at, { filter: 'highpass', freq: 6000, dur: 0.04, peak: 0.05 });
  }
}
