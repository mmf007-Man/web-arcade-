// Web Audio API 기반 내장 신스 및 키음 리듬 오디오 엔진

const SCHEDULER_INTERVAL_MS = 25;
const LOOKAHEAD_SEC = 0.15;
const DEFAULT_LEAD_IN_SEC = 1.8;

const DEFAULT_MASTER_GAIN = 0.95;
const DEFAULT_MUSIC_GAIN = 0.95;
const DEFAULT_SFX_GAIN = 0.95;
const TAP_SFX_GAIN = 0.07;
const TAP_SFX_DURATION_SEC = 0.04;

const SEMITONE_OFFSETS = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

// 4개 레인별 미세 음정 (C6, D6, E6, G6)
const LANE_HIT_FREQS = [1046.5, 1174.66, 1318.51, 1567.98];
// 노트가 없는 타이밍의 부드러운 키 터치음 (C5, D5, E5, G5)
const LANE_TAP_FREQS = [523.25, 587.33, 659.25, 783.99];

function noteNameToFreq(noteName) {
  if (!noteName || typeof noteName !== 'string') {
    return null;
  }

  const match = /^([A-G])([#b]?)(-?\d)$/.exec(noteName.trim());
  if (!match) {
    return null;
  }

  const [, letter, accidental, octaveText] = match;
  const octave = Number(octaveText);
  let semitone = SEMITONE_OFFSETS[letter];
  if (accidental === '#') {
    semitone += 1;
  } else if (accidental === 'b') {
    semitone -= 1;
  }

  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class RhythmAudio {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.muted = false;
    this.schedulerTimer = null;

    this.currentSong = null;
    this.songStartCtxTime = 0;
    this.paused = false;
    this.pausedSongTime = 0;
    this.isPlaying = false;

    this._scheduledEvents = [];
    this._nextEventIndex = 0;
  }

  // 사용자 제스처 안에서 동기적으로 호출해 Safari/WebView 오디오 잠금을 해제한다
  unlock() {
    this._ensureContext();
    if (!this.ctx) {
      return;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start(0);
    } catch (_) {
      // 무음 버퍼 재생 실패 시 무시
    }
  }

  async prepare() {
    this._ensureContext();

    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {
        // 자동 재생 정책으로 보류될 수 있음
      }
    }
  }

  start(song, leadInSec = DEFAULT_LEAD_IN_SEC) {
    this.stop();
    this._ensureContext();

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.currentSong = song;
    this.paused = false;
    this.isPlaying = true;
    this.songStartCtxTime = this.ctx ? this.ctx.currentTime + leadInSec : 0;

    // 신스 반주 이벤트 사전 계산 및 스케줄러 시작
    const bpm = song && song.bpm ? song.bpm : 120;
    const secPerBeat = 60 / bpm;
    const rawEvents = song && song.synthData && Array.isArray(song.synthData.events)
      ? song.synthData.events
      : [];

    this._scheduledEvents = rawEvents
      .map((event) => ({
        timeSec: event.beat * secPerBeat,
        durationSec: Math.max(0.05, (event.duration || 0.5) * secPerBeat),
        note: event.note || null,
        instrument: event.instrument,
        gain: typeof event.gain === 'number' ? event.gain : 0.25,
      }))
      .sort((a, b) => a.timeSec - b.timeSec);

    this._nextEventIndex = 0;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );
  }

  getSongTime() {
    if (!this.isPlaying || this.paused) {
      return this.pausedSongTime;
    }

    if (!this.ctx) {
      return 0;
    }

    return this.ctx.currentTime - this.songStartCtxTime;
  }

  pause() {
    if (!this.isPlaying || this.paused) {
      return;
    }

    this.pausedSongTime = this.getSongTime();
    this.paused = true;
    this._clearTimers();

    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (!this.isPlaying || !this.paused) {
      return;
    }

    this.paused = false;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.ctx) {
      this.songStartCtxTime = this.ctx.currentTime - this.pausedSongTime;
    }

    // 현재 시점 이후의 신스 이벤트부터 다시 스케줄링
    let index = 0;
    while (
      index < this._scheduledEvents.length &&
      this._scheduledEvents[index].timeSec < this.pausedSongTime - 0.02
    ) {
      index += 1;
    }
    this._nextEventIndex = index;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );
  }

  stop() {
    this._clearTimers();
    this.isPlaying = false;
    this.paused = false;
    this.pausedSongTime = 0;
    this._scheduledEvents = [];
    this._nextEventIndex = 0;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : DEFAULT_MASTER_GAIN,
        this.ctx.currentTime,
        0.01
      );
    }
  }

  isMuted() {
    return this.muted;
  }

  playHit(judgementType, lane = 0, keySound = null) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const baseFreq = LANE_HIT_FREQS[lane % LANE_HIT_FREQS.length] || LANE_HIT_FREQS[0];

    if (judgementType === 'MISS') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    // 노트 키음이 있으면 해당 노트의 메인 멜로디 음정과 음색으로 직접 연주한다
    const keyFreq = keySound && keySound.note ? noteNameToFreq(keySound.note) : null;
    if (keyFreq) {
      const judgeScale = judgementType === 'PERFECT'
        ? 1.0
        : judgementType === 'GREAT'
          ? 0.88
          : 0.72;
      const bpm = this.currentSong && this.currentSong.bpm ? this.currentSong.bpm : 118;
      const durationSec = Math.max(
        0.28,
        keySound.durationSec || (keySound.durationBeat ? keySound.durationBeat * (60 / bpm) : 0.45)
      );
      const level = (typeof keySound.gain === 'number' ? keySound.gain : 0.34) * judgeScale;

      if (keySound.instrument === 'bell') {
        this._playBell(keyFreq, now, durationSec, level, this.sfxGain);
      } else {
        this._playEpiano(keyFreq, now, durationSec, level, this.sfxGain);
      }

      // 퍼펙트 판정 시 멜로디 음정을 방해하지 않는 은은한 반짝임 어택 추가
      if (judgementType === 'PERFECT') {
        const sparkle = this.ctx.createOscillator();
        const sparkleGain = this.ctx.createGain();
        sparkle.type = 'sine';
        sparkle.frequency.setValueAtTime(keyFreq * 2, now);

        sparkleGain.gain.setValueAtTime(0.001, now);
        sparkleGain.gain.linearRampToValueAtTime(0.05, now + 0.003);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        sparkle.connect(sparkleGain);
        sparkleGain.connect(this.sfxGain);
        sparkle.start(now);
        sparkle.stop(now + 0.05);
      }
      return;
    }

    const level = judgementType === 'PERFECT'
      ? 0.22
      : judgementType === 'GREAT'
        ? 0.17
        : 0.12;
    const pitchScale = judgementType === 'GOOD' ? 0.85 : 1;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = judgementType === 'PERFECT' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(baseFreq * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * pitchScale * 1.12, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);

    // 퍼펙트 판정 시 맑은 배음 추가
    if (judgementType === 'PERFECT') {
      const overtone = this.ctx.createOscillator();
      const overtoneGain = this.ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(baseFreq * 1.5, now);

      overtoneGain.gain.setValueAtTime(0.09, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      overtone.connect(overtoneGain);
      overtoneGain.connect(this.sfxGain);
      overtone.start(now);
      overtone.stop(now + 0.09);
    }
  }

  // 노트가 없는 타이밍에 레인을 눌렀을 때 부드러운 파스텔 톤 키 터치음을 재생한다
  playTap(lane = 0) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const freq = LANE_TAP_FREQS[lane % LANE_TAP_FREQS.length] || LANE_TAP_FREQS[0];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(TAP_SFX_GAIN, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + TAP_SFX_DURATION_SEC);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + TAP_SFX_DURATION_SEC + 0.01);
  }

  playHoldTick(lane = 0) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const freq = (LANE_HIT_FREQS[lane % LANE_HIT_FREQS.length] || 1046.5) * 1.25;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playClear(grade = 'A') {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const notes = grade === 'S' || grade === 'A'
      ? ['C5', 'E5', 'G5', 'C6']
      : ['C5', 'E5', 'G5'];
    const now = this.ctx.currentTime;

    notes.forEach((noteName, index) => {
      const freq = noteNameToFreq(noteName);
      if (!freq) {
        return;
      }
      const start = now + index * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }

  dispose() {
    this.stop();

    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_) {
        // 이미 닫힌 컨텍스트 예외 무시
      }
      this.ctx = null;
    }

    this.compressor = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.currentSong = null;
  }

  _ensureContext() {
    if (this.ctx) {
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : DEFAULT_MASTER_GAIN;
    this.masterGain.connect(this.ctx.destination);

    // 마스터 게인 앞단에 컴프레서를 연결해 클리핑 없이 체감 음량을 확보한다
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(16, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);
    this.compressor.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = DEFAULT_MUSIC_GAIN;
    this.musicGain.connect(this.compressor);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = DEFAULT_SFX_GAIN;
    this.sfxGain.connect(this.compressor);

    this._createNoiseBuffer();
  }

  _createNoiseBuffer() {
    if (!this.ctx) {
      return;
    }
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleRate; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  _scheduleSynthEvents() {
    if (!this.ctx || !this.isPlaying || this.paused) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const horizonSongTime = now - this.songStartCtxTime + LOOKAHEAD_SEC;

    while (
      this._nextEventIndex < this._scheduledEvents.length &&
      this._scheduledEvents[this._nextEventIndex].timeSec <= horizonSongTime
    ) {
      const event = this._scheduledEvents[this._nextEventIndex];
      this._nextEventIndex += 1;

      const triggerCtxTime = this.songStartCtxTime + event.timeSec;
      if (triggerCtxTime >= now - 0.04) {
        this._triggerInstrument(event, Math.max(now, triggerCtxTime));
      }
    }
  }

  _triggerInstrument(event, startTime) {
    if (!this.ctx || !this.musicGain) {
      return;
    }

    const { instrument, note, durationSec, gain } = event;
    const freq = noteNameToFreq(note);

    if (instrument === 'epiano' && freq) {
      this._playEpiano(freq, startTime, durationSec, gain);
    } else if (instrument === 'bell' && freq) {
      this._playBell(freq, startTime, durationSec, gain);
    } else if (instrument === 'bass' && freq) {
      this._playBass(freq, startTime, durationSec, gain);
    } else if (instrument === 'kick') {
      this._playKick(startTime, gain);
    } else if (instrument === 'snare') {
      this._playSnare(startTime, gain);
    } else if (instrument === 'hat') {
      this._playHat(startTime, gain);
    }
  }

  _playEpiano(freq, startTime, durationSec, level, targetGain = this.musicGain) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, startTime);

    const releaseEnd = startTime + durationSec + 0.16;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(level * 0.45, startTime + Math.min(0.25, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    env.connect(targetGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(releaseEnd + 0.02);
    osc2.stop(releaseEnd + 0.02);
  }

  _playBell(freq, startTime, durationSec, level, targetGain = this.musicGain) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 3, startTime);
    overtoneGain.gain.setValueAtTime(0.14, startTime);

    const endTime = startTime + Math.max(0.35, durationSec + 0.25);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc1.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(targetGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(endTime + 0.02);
    osc2.stop(endTime + 0.02);
  }

  _playBass(freq, startTime, durationSec, level) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, startTime);

    const endTime = startTime + durationSec + 0.08;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(level * 0.65, startTime + durationSec * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(endTime + 0.02);
  }

  _playKick(startTime, level) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, startTime);
    osc.frequency.exponentialRampToValueAtTime(46, startTime + 0.11);

    env.gain.setValueAtTime(level, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

    osc.connect(env);
    env.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + 0.18);
  }

  _playSnare(startTime, level) {
    // 노이즈 성분
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      noise.buffer = this.noiseBuffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, startTime);

      env.gain.setValueAtTime(level * 0.7, startTime);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);

      noise.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      noise.start(startTime);
      noise.stop(startTime + 0.13);
    }

    // 스네어 바디
    const osc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, startTime);
    osc.frequency.exponentialRampToValueAtTime(120, startTime + 0.07);

    bodyEnv.gain.setValueAtTime(level * 0.45, startTime);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.08);

    osc.connect(bodyEnv);
    bodyEnv.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + 0.09);
  }

  _playHat(startTime, level) {
    if (!this.noiseBuffer) {
      return;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, startTime);

    env.gain.setValueAtTime(level, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    noise.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    noise.start(startTime);
    noise.stop(startTime + 0.05);
  }

  _clearTimers() {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }
}
