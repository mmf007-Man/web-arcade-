/**
 * 도트 서바이벌 - 소리를 내는 곳: AudioContext, 섞는 길, 동시 재생 제한, 켜고 끔
 *
 * 효과음 ─ effectBus ─────────────────┐
 * 음악 ─ musicBus ─ 저역 통과 필터 ───┴─ output ─ 컴프레서 ─ 스피커
 *
 * AudioContext가 없거나 만들 수 없으면 아무 일도 하지 않는다. 게임은 그대로 돌아간다.
 */

import { RATE } from './synth.js';
import { EFFECTS, makeEffect } from './effects.js';
import { MusicScheduler, instrumentKeys, makeInstrument, noteVoice } from './music.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
export const MAX_VOICES = 16;     // 한꺼번에 나는 효과음의 수
const OUTPUT_GAIN = 0.65;         // 컴프레서가 자동으로 키우는 만큼 미리 줄여 둔다
const EFFECT_GAIN = 1;
const MUSIC_GAIN = 0.7;           // 음악은 배경으로 낮게
const MUFFLED_GAIN = 0.4;         // 고르는 화면에서의 음악 크기와 저역 통과 주파수
const MUFFLED_HZ = 750;
const CLEAR_HZ = 10000;
const GLIDE = 0.12;               // 크기와 먹먹함이 바뀌는 빠르기(초)
const OVER_GLIDE = 0.5;           // 쓰러진 뒤 잦아드는 빠르기(초)
const OVER_STOP = 1.6;            // 이만큼 지나면 음악 예약을 멈춘다(초)
const STOP_FADE = 0.03;

export const MODE_PLAY = 'play';
export const MODE_CHOOSE = 'choose';
export const MODE_PAUSED = 'paused';
export const MODE_OVER = 'over';

const clock = () => performance.now();

export class SoundPlayer {
  /** settings는 { effects, music }. Context는 시험할 때 가짜를 넣는다 */
  constructor(settings, Context = globalThis.window?.AudioContext ?? globalThis.window?.webkitAudioContext) {
    this.Context = Context;
    this.isEffectsOn = settings.effects;
    this.isMusicOn = settings.music;
    this.isAway = false;          // 창을 벗어났는지
    this.isDisposed = false;
    this.mode = MODE_PLAY;
    this.ctx = null;
    this.samples = new Map();     // 구워 둔 파형
    this.buffers = new Map();     // 파형을 담은 AudioBuffer
    this.voices = [];             // 나고 있는 효과음
    this.musicVoices = [];
    this.lastPlayed = new Map();
    this.overAt = 0;
    this.music = new MusicScheduler((note, time) => this._playNote(note, time));
    this.unbaked = [...Object.keys(EFFECTS), ...instrumentKeys()];
  }

  get isSilent() {
    return !this.isEffectsOn && !this.isMusicOn;
  }

  /* ────────────── 켜고 깨우기 ────────────── */

  /** 사용자 조작 안에서 부른다. 처음이면 AudioContext를 만들고, 멈춰 있으면(iOS의 interrupted 포함) 깨운다 */
  wake() {
    if (this.isDisposed || this.isSilent || this.isAway || !this.Context) return;
    this._safe(() => {
      if (!this.ctx) this._build();
      if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume()?.catch?.(() => {});
    });
  }

  _build() {
    const ctx = new this.Context();
    this.ctx = ctx;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    limiter.connect(ctx.destination);
    const output = ctx.createGain();
    output.gain.value = OUTPUT_GAIN;
    output.connect(limiter);
    this.effectBus = ctx.createGain();
    this.effectBus.gain.value = EFFECT_GAIN;
    this.effectBus.connect(output);
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = this.mode === MODE_CHOOSE ? MUFFLED_HZ : CLEAR_HZ;
    this.filter.connect(output);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.mode === MODE_CHOOSE ? MUFFLED_GAIN : MUSIC_GAIN;
    this.musicBus.connect(this.filter);
  }

  _suspend() {
    // 깨우는 중(resume을 부르고 아직 멈춰 있는 때)에 꺼도 멈추게 상태를 가리지 않는다
    if (this.ctx && this.ctx.state !== 'closed') this._safe(() => this.ctx.suspend()?.catch?.(() => {}));
  }

  setEffects(isOn) {
    this.isEffectsOn = isOn;
    if (!isOn) this._stop(this.voices);
    this._applyPower();
  }

  setMusic(isOn) {
    this.isMusicOn = isOn;
    if (!isOn) this._stopMusic();
    this._applyPower();
  }

  /** 둘 다 꺼지면 멈춰 배터리를 아낀다 */
  _applyPower() {
    if (this.isSilent) this._suspend();
    else this.wake();
  }

  setAway(isAway) {
    if (this.isAway === isAway) return;
    this.isAway = isAway;
    if (!isAway) {
      this.wake();
      return;
    }
    this._stop(this.voices);
    this._stopMusic();
    this._suspend();
  }

  setMode(mode) {
    if (this.mode === mode || this.isDisposed) return;
    this.mode = mode;
    if (mode === MODE_PAUSED) {
      this._stop(this.voices);
      this._stopMusic();
    }
    if (mode === MODE_OVER) this.overAt = clock();
    if (!this.ctx) return;
    this._safe(() => {
      const now = this.ctx.currentTime;
      let gain = mode === MODE_CHOOSE ? MUFFLED_GAIN : MUSIC_GAIN;
      if (mode === MODE_OVER) gain = 0;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(gain, now, mode === MODE_OVER ? OVER_GLIDE : GLIDE);
      this.filter.frequency.cancelScheduledValues(now);
      this.filter.frequency.setTargetAtTime(mode === MODE_CHOOSE ? MUFFLED_HZ : CLEAR_HZ, now, GLIDE);
    });
  }

  /** 새 판: 나던 소리를 멈추고 곡을 처음부터 */
  restart() {
    this._stop(this.voices);
    this._stopMusic();
    this.music.reset();
    this.lastPlayed.clear();
    this.setMode(MODE_PLAY);
  }

  dispose() {
    if (this.isDisposed) return;
    this._stop(this.voices);
    this._stopMusic();
    this.isDisposed = true;
    const { ctx } = this;
    this.ctx = null;
    this.buffers.clear();
    this.samples.clear();
    if (ctx && ctx.state !== 'closed') this._safe(() => ctx.close()?.catch?.(() => {}));
  }

  /* ────────────── 굽기 ────────────── */

  /** 아직 굽지 않은 파형을 ms 밀리초쯤 굽는다. 적어도 하나는 굽는다 */
  bake(ms) {
    if (this.isSilent || this.isDisposed || !this.Context) return;
    const until = clock() + ms;
    while (this.unbaked.length) {
      this._sample(this.unbaked.pop());
      if (clock() >= until) return;
    }
  }

  _sample(name) {
    let data = this.samples.get(name);
    if (!data) {
      data = name.includes(':') ? makeInstrument(name) : makeEffect(name);
      this.samples.set(name, data);
    }
    return data;
  }

  _buffer(name) {
    let buffer = this.buffers.get(name);
    if (!buffer) {
      const data = this._sample(name);
      buffer = this.ctx.createBuffer(1, data.length, RATE);
      buffer.getChannelData(0).set(data);
      this.buffers.set(name, buffer);
    }
    return buffer;
  }

  /* ────────────── 효과음 ────────────── */

  /** rate는 재생 속도, pan은 -1(왼쪽)~1, delay는 초. 냈으면 true */
  play(name, { rate = 1, pan = 0, delay = 0 } = {}) {
    const { ctx } = this;
    if (!ctx || !this.isEffectsOn || this.isAway || ctx.state !== 'running') return false;
    const effect = EFFECTS[name];
    if (!effect) return false;
    return this._safe(() => {
      const time = ctx.currentTime + delay;
      if (time - (this.lastPlayed.get(name) ?? -Infinity) < effect.gap) return false;
      this._prune(this.voices);
      if (this.voices.filter((voice) => voice.name === name).length >= effect.voices) return false;
      if (this.voices.length >= MAX_VOICES && !this._makeRoom(effect.rank)) return false;
      const speed = rate * (1 + effect.jitter * (Math.random() * 2 - 1));
      const source = ctx.createBufferSource();
      source.buffer = this._buffer(name);
      source.playbackRate.value = speed;
      const gain = ctx.createGain();
      gain.gain.value = effect.gain;
      source.connect(gain);
      let last = gain;
      if (pan && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = pan;
        gain.connect(panner);
        last = panner;
      }
      last.connect(this.effectBus);
      source.onended = () => last.disconnect();
      source.start(time);
      this.lastPlayed.set(name, time);
      this.voices.push({ name, source, gain, rank: effect.rank, ends: time + effect.dur / speed });
      return true;
    }) === true;
  }

  /** 자리가 찼다. 덜 중요한 것 가운데 가장 먼저 난 것을 끊는다. 중요한 소리는 같은 차례라도 끊고 난다 */
  _makeRoom(rank) {
    let victim = -1;
    this.voices.forEach((voice, i) => {
      if (voice.rank > rank || (voice.rank === rank && rank < 2)) return;
      if (victim < 0 || voice.rank < this.voices[victim].rank) victim = i;
    });
    if (victim < 0) return false;
    this._stop(this.voices.splice(victim, 1));
    return true;
  }

  _prune(voices) {
    const now = this.ctx.currentTime;
    for (let i = voices.length - 1; i >= 0; i--) {
      if (voices[i].ends <= now) voices.splice(i, 1);
    }
  }

  /** 짧게 줄이며 멈추고 목록을 비운다 */
  _stop(voices) {
    const { ctx } = this;
    if (ctx) {
      voices.forEach(({ source, gain }) => this._safe(() => {
        const now = ctx.currentTime;
        // 울리던 크기에서 이어 줄여야 '딱' 소리가 없다
        if (gain.gain.cancelAndHoldAtTime) gain.gain.cancelAndHoldAtTime(now);
        else gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, STOP_FADE / 3);
        source.stop(now + STOP_FADE);
      }));
    }
    voices.length = 0;
  }

  /* ────────────── 음악 ────────────── */

  /** 매 프레임 부른다. song은 'forest'나 'boss' */
  tick(song, night) {
    const { ctx } = this;
    if (!ctx || !this.isMusicOn || this.isAway || ctx.state !== 'running' || this.mode === MODE_PAUSED) return;
    if (this.mode === MODE_OVER && clock() - this.overAt > OVER_STOP * 1000) {
      if (this.musicVoices.length) this._stopMusic();
      return;
    }
    this._safe(() => {
      this._prune(this.musicVoices);
      this.music.want(song, night);
      this.music.tick(ctx.currentTime);
    });
  }

  _playNote(note, time) {
    const { ctx } = this;
    const { key, rate, gain: level, attack, total, release } = noteVoice(note);
    const source = ctx.createBufferSource();
    source.buffer = this._buffer(key);
    source.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(level, time + attack);
    gain.gain.setValueAtTime(level, time + Math.max(attack, total - release));
    gain.gain.linearRampToValueAtTime(0, time + total);
    source.connect(gain);
    gain.connect(this.musicBus);
    source.onended = () => gain.disconnect();
    source.start(time);
    source.stop(time + total);
    this.musicVoices.push({ source, gain, ends: time + total });
  }

  _stopMusic() {
    this._stop(this.musicVoices);
    this.music.stop();
  }

  /** 소리에서 난 오류로 게임이 멈추지 않게 한다 */
  _safe(run) {
    try {
      return run();
    } catch (err) {
      return undefined;
    }
  }
}
