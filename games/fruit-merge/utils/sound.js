// ========================================================
// 🍉 과일 합치기 사운드 (Web Audio 합성: 효과음 + 네온 우주 배경음악)
// ========================================================
// 연결 구조: 음 → 묶음 버스 → (효과음 게인 | 저역 필터 → 배경음악 게인) → 마스터 게인 → 출력
// 즉시 정지할 때는 묶음 버스를 통째로 버리고 다음 소리에서 새로 만든다.

const MASTER_VOLUME = 0.8;
const SFX_VOLUME = 0.9;
const BGM_VOLUME = 0.22;       // 배경음악은 효과음보다 확실히 작게

const BPM = 84;
const STEP = 60 / BPM / 2;     // 8분음표 한 칸(초)
const TICK_MS = 25;            // 예약 확인 주기
const LOOKAHEAD = 0.15;        // 앞서 예약해 두는 시간(초)
const START_DELAY = 0.05;
const FADE = 0.025;            // 즉시 정지할 때의 짧은 페이드(초)
const STALE_MS = 250;          // 오디오가 깨어나기를 기다리다 이보다 늦으면 효과음은 버린다

const MAX_LEVEL = 9;
const HIT_GAP = 0.07;          // 충돌음 사이의 최소 간격(초)
const HIT_PER_SECOND = 8;      // 1초에 낼 수 있는 충돌음 수
const HIT_SOFT = 60;           // 이 속도 이하는 가장 작게
const HIT_HARD = 900;          // 이 속도 이상은 가장 크게
const MERGE_GAP = 0.05;        // 동시에 합쳐지면 살짝 엇갈려 낸다
const MERGE_MAX_DELAY = 0.25;  // 이보다 더 밀리는 합치기 소리는 버린다
const WARNING_GAP = 0.5;

const SEMITONES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

// 음이름(예: 'F#5')을 주파수(Hz)로 바꾼다
function hz(name) {
  const octave = Number(name.slice(-1));
  const midi = (octave + 1) * 12 + SEMITONES[name.slice(0, -1)];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ── 배경음악 악보: 8분음표 8칸 = 1마디, 8마디씩 4부분(A B C D) = 32마디(약 91초) ──
// '-'는 앞 음 늘이기, '.'은 쉼표. 여백을 많이 두어 오래 들어도 거슬리지 않게 한다
const MELODY = [
  // A: 드문드문 떠다니는 음
  '. . E5 - - - B4 -',
  'C5 - - - . . . .',
  '. . G5 - E5 - - -',
  'D5 - - - . . . .',
  '. . A4 - C5 - E5 -',
  'G5 - - - - - . .',
  '. . F5 - E5 - C5 -',
  'B4 - - - . . . .',
  // B: 조금 더 노래하듯
  'A5 - - G5 E5 - - .',
  '. . D5 - E5 - G5 -',
  'C5 - - - . . E5 -',
  'B4 - D5 - - - . .',
  'F5 - - E5 C5 - - .',
  '. . G4 - C5 - D5 -',
  'E5 - - - - - D5 -',
  'B4 - - - . . . .',
  // C: 높은 곳의 별빛
  '. . . . C6 - B5 -',
  'G5 - - - - - . .',
  '. . . . B5 - G5 -',
  'E5 - - - - - . .',
  '. . A5 - - - G5 -',
  'F5 - - - C5 - - -',
  '. . D5 - F5 - A5 -',
  'G5 - - - - - - -',
  // D: 가라앉으며 처음으로 돌아간다
  'E5 - - - . . C5 -',
  'B4 - - - . . . .',
  'C5 - - - . . A4 -',
  'G4 - - - . . . .',
  'A4 - - - C5 - - -',
  '. . E5 - - - . .',
  'D5 - - - B4 - - -',
  '. . . . . . . .'
];

// 화음: [베이스, 패드 3음]
const CHORDS = {
  Am9: ['A2', ['C4', 'E4', 'B4']],
  Fmaj7: ['F2', ['A3', 'C4', 'E4']],
  Cmaj7: ['C3', ['E4', 'G4', 'B4']],
  Gadd9: ['G2', ['B3', 'D4', 'A4']],
  Em7: ['E2', ['G3', 'B3', 'D4']],
  Dm9: ['D3', ['F4', 'A4', 'E4']],
  Esus: ['E2', ['A3', 'B3', 'E4']]
};

const PROGRESSION = [
  'Am9', 'Fmaj7', 'Cmaj7', 'Gadd9', 'Am9', 'Cmaj7', 'Fmaj7', 'Esus',
  'Fmaj7', 'Gadd9', 'Am9', 'Em7', 'Fmaj7', 'Cmaj7', 'Dm9', 'Esus',
  'Am9', 'Cmaj7', 'Em7', 'Cmaj7', 'Fmaj7', 'Dm9', 'Dm9', 'Gadd9',
  'Cmaj7', 'Em7', 'Fmaj7', 'Cmaj7', 'Dm9', 'Am9', 'Gadd9', 'Esus'
];

// 악보를 8분음표 칸 배열로 펼친다
function buildSong() {
  const steps = [];
  MELODY.forEach((line, bar) => {
    const tokens = line.split(' ');
    const [root, pad] = CHORDS[PROGRESSION[bar]];
    tokens.forEach((token, i) => {
      let melody = null;
      if (token !== '.' && token !== '-') {
        let length = 1;
        while (tokens[i + length] === '-') length++;
        melody = { freq: hz(token), length };
      }
      // B·C 부분에서만 화음을 펼친 잔잔한 반짝임을 더해 변화를 준다
      const twinkle = bar >= 8 && bar < 24 && i % 2 === 1 && bar % 2 === 1;
      steps.push({
        melody,
        pad: i === 0 ? pad.map(hz) : null,
        bass: i === 0 || (i === 5 && bar % 2 === 1) ? hz(root) : null,
        twinkle: twinkle ? hz(pad[(i >> 1) % pad.length]) * 2 : null
      });
    });
  });
  return steps;
}

const SONG = buildSong();

// 콤보가 오를수록 따라 올라가는 음계 (상한 있음)
const COMBO_SCALE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6'].map(hz);

// 과일 단계(0~9)를 안전한 정수로
function clampLevel(level) {
  return Math.min(MAX_LEVEL, Math.max(0, Math.floor(Number(level)) || 0));
}

export class FruitSound {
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
    this._hitTimes = [];          // 최근 1초 동안 낸 충돌음 시각
    this._lastMerge = -1;
    this._lastWarning = -1;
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

  // 과일을 떨어뜨릴 때의 가벼운 톡
  playDrop(level) {
    const size = clampLevel(level);
    const freq = 620 * Math.pow(0.92, size);
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'sine', freq, endFreq: freq * 0.6, dur: 0.08, peak: 0.17 });
      this._hiss(bus, t, { filter: 'bandpass', freq: 2200, dur: 0.02, peak: 0.05 });
    });
  }

  // 충돌: 빠를수록 크게, 큰 과일일수록 낮게
  playHit(speed, level) {
    const value = Number(speed);
    if (!(value > 0)) return;
    const force = Math.min(1, Math.max(0, (value - HIT_SOFT) / (HIT_HARD - HIT_SOFT)));
    const freq = 420 * Math.pow(110 / 420, clampLevel(level) / MAX_LEVEL);
    this._sfx((t, bus) => {
      const recent = this._hitTimes.filter((time) => t - time < 1);
      this._hitTimes = recent;
      if (recent.length >= HIT_PER_SECOND) return;
      if (recent.length && t - recent[recent.length - 1] < HIT_GAP) return;
      recent.push(t);
      this._tone(bus, t, {
        type: 'triangle', freq, endFreq: freq * 0.7, dur: 0.05, peak: 0.03 + 0.11 * force
      });
    });
  }

  // 말랑한 뽁: 단계가 클수록 낮고 풍성하게, 콤보가 오를수록 밝게
  playMerge(level, combo) {
    const size = clampLevel(level);
    const count = Math.max(1, Math.floor(Number(combo)) || 1);
    const note = COMBO_SCALE[Math.min(count, COMBO_SCALE.length) - 1];
    const base = 560 * Math.pow(150 / 560, size / MAX_LEVEL);
    this._sfx((now, bus) => {
      const t = Math.max(now, this._lastMerge + MERGE_GAP);
      if (t - now > MERGE_MAX_DELAY) return;
      this._lastMerge = t;
      const dur = 0.11 + size * 0.012;
      // 뽁: 음높이가 빠르게 솟는 사인파
      this._tone(bus, t, { type: 'sine', freq: base * 0.7, endFreq: base * 1.6, dur, peak: 0.24 });
      // 몸통: 큰 과일일수록 두껍게
      this._tone(bus, t, {
        type: 'triangle', freq: base * 0.5, endFreq: base * 0.45, dur: dur * 1.6, peak: 0.05 + size * 0.012
      });
      if (size >= 5) {
        this._tone(bus, t + 0.02, { type: 'sine', freq: base * 1.5, dur: dur * 2, peak: 0.07 });
      }
      // 콤보 종소리
      const bright = Math.min(count, 6) / 6;
      this._tone(bus, t + 0.05, { type: 'sine', freq: note, dur: 0.18, peak: 0.05 + 0.07 * bright });
      if (count >= 3) {
        this._tone(bus, t + 0.09, { type: 'sine', freq: note * 2, dur: 0.14, peak: 0.04 });
      }
    });
  }

  // 수박 두 개가 사라질 때의 화려한 폭죽
  playVanish() {
    this._sfx((t, bus) => {
      ['C5', 'E5', 'G5', 'B5', 'C6', 'E6', 'G6', 'B6', 'C7'].forEach((name, i) => {
        const at = t + i * 0.055;
        this._tone(bus, at, { type: 'triangle', freq: hz(name), dur: 0.32, peak: 0.11 });
        this._tone(bus, at + 0.025, { type: 'sine', freq: hz(name) * 1.008, dur: 0.22, peak: 0.05 });
      });
      ['C4', 'G4', 'E5'].forEach((name) => {
        this._tone(bus, t + 0.5, { type: 'sine', freq: hz(name), dur: 0.8, peak: 0.1 });
      });
      this._tone(bus, t, { type: 'sine', freq: 180, endFreq: 50, dur: 0.4, peak: 0.26 });
      this._hiss(bus, t, { filter: 'bandpass', freq: 800, endFreq: 7000, dur: 0.6, peak: 0.12 });
    });
  }

  // 흔들기: 좌우로 힘 있게 덜그럭거리는 약 0.75초
  playShake() {
    this._sfx((t, bus) => {
      // 시작할 때 묵직한 저음 울림으로 타격감을 더한다
      this._tone(bus, t, { type: 'sine', freq: 130, endFreq: 65, dur: 0.22, peak: 0.18 });
      for (let i = 0; i < 10; i++) {
        const at = t + i * 0.072 + (i % 3) * 0.006;
        const high = i % 2 === 0;
        this._hiss(bus, at, { filter: 'bandpass', freq: high ? 1600 : 980, dur: 0.055, peak: 0.23 });
        this._tone(bus, at, {
          type: 'triangle', freq: high ? 195 : 145, endFreq: high ? 115 : 85, dur: 0.07, peak: 0.2
        });
      }
    });
  }

  // 반중력 발동: 몽환적으로 솟아오르는 스윕과 상승 화음, 가벼운 상승 노이즈(약 0.5초)
  playAntiGravity() {
    this._sfx((t, bus) => {
      // 저음에서 고음으로 부드럽게 솟아오르는 사인·트라이앵글 스윕
      this._tone(bus, t, { type: 'sine', freq: 180, endFreq: 760, dur: 0.44, peak: 0.16, attack: 0.04 });
      this._tone(bus, t + 0.02, {
        type: 'triangle', freq: 270, endFreq: 1140, dur: 0.42, peak: 0.09, attack: 0.06, detune: 8
      });
      // 반짝이는 상승 화음
      ['C5', 'G5', 'C6'].forEach((name, i) => {
        this._tone(bus, t + 0.08 + i * 0.085, {
          type: 'sine', freq: hz(name), dur: 0.24, peak: 0.11, attack: 0.015
        });
      });
      // 시원하게 떠오르는 밴드패스 노이즈
      this._hiss(bus, t, { filter: 'bandpass', freq: 700, endFreq: 3800, dur: 0.42, peak: 0.08 });
    });
  }

  // 반중력 종료: 중력이 다시 아래로 돌아올 때의 짧은 하강 스윕(약 0.27초)
  playAntiGravityEnd() {
    this._sfx((t, bus) => {
      this._tone(bus, t, { type: 'sine', freq: 620, endFreq: 165, dur: 0.27, peak: 0.14, attack: 0.01 });
      this._tone(bus, t, { type: 'triangle', freq: 440, endFreq: 120, dur: 0.24, peak: 0.08, attack: 0.015 });
    });
  }

  playWarning() {
    this._sfx((t, bus) => {
      if (t - this._lastWarning < WARNING_GAP) return;
      this._lastWarning = t;
      this._tone(bus, t, { type: 'triangle', freq: hz('A5'), dur: 0.11, peak: 0.13 });
      this._tone(bus, t + 0.16, { type: 'triangle', freq: hz('A5'), dur: 0.11, peak: 0.13 });
    });
  }

  playGameOver() {
    this._sfx((t, bus) => {
      ['E5', 'C5', 'A4', 'E4'].forEach((name, i) => {
        const dur = i === 3 ? 0.9 : 0.24;
        this._tone(bus, t + i * 0.22, { type: 'triangle', freq: hz(name), dur, peak: 0.18 });
        this._tone(bus, t + i * 0.22, { type: 'sine', freq: hz(name) / 2, dur, peak: 0.1 });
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

      // 고음을 덜어 몽환적이고 부드럽게
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2200;
      lowpass.connect(bgmGain);

      // 타격음과 폭발음에 함께 쓰는 1초짜리 잡음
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

  // 페이드 인 → 유지 → 감쇠 → 0 (클릭 잡음 방지)
  _envelope(at, dur, peak, attack = 0.006) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.setValueAtTime(peak, at + Math.max(attack, dur * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
    gain.gain.linearRampToValueAtTime(0, at + dur + 0.01);
    return gain;
  }

  _tone(bus, at, { type, freq, endFreq, dur, peak, attack, detune }) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
    if (detune) osc.detune.setValueAtTime(detune, at);
    this._play(bus, osc, [this._envelope(at, dur, peak, attack)], at, at + dur + 0.02);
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
        this._playStep(SONG[this._step], this._nextTime);
        this._nextTime += STEP;
        this._step = (this._step + 1) % SONG.length;
      }
    } catch {
      this._stopScheduler();
    }
  }

  _playStep({ melody, pad, bass, twinkle }, at) {
    const bus = this._bgmBus;
    if (pad) {
      // 천천히 부풀었다 사라지는 화음. 첫 음에 살짝 어긋난 음을 겹쳐 일렁이게 한다
      const dur = STEP * 8;
      pad.forEach((freq) => this._tone(bus, at, { type: 'sine', freq, dur, peak: 0.07, attack: 0.7 }));
      this._tone(bus, at, { type: 'triangle', freq: pad[0], dur, peak: 0.035, attack: 0.9, detune: 9 });
    }
    if (bass) this._tone(bus, at, { type: 'sine', freq: bass, dur: STEP * 3, peak: 0.16, attack: 0.04 });
    if (melody) {
      const note = { type: 'triangle', freq: melody.freq, dur: STEP * (melody.length + 0.5), attack: 0.03 };
      this._tone(bus, at, { ...note, peak: 0.11 });
      // 우주 공간 같은 메아리 (점 4분음표 간격, 버스와 함께 꺼지도록 음으로 예약한다)
      this._tone(bus, at + STEP * 3, { ...note, type: 'sine', peak: 0.04 });
    }
    if (twinkle) this._tone(bus, at, { type: 'sine', freq: twinkle, dur: STEP * 0.9, peak: 0.028, attack: 0.02 });
  }
}
