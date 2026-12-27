/**
 * 🔊 rail-link/utils/sound.js
 *
 * Web Audio로 합성하는 효과음. 소리 파일을 쓰지 않는다.
 */

const MASTER_VOLUME = 0.55;
const NOISE_SECONDS = 0.5;

export class RailSound {
  constructor(muted = false) {
    this.muted = muted;
    this.ctx = null;           // 첫 조작 때 만든다 (브라우저 자동 재생 제한)
    this.master = null;
    this.noise = null;
    this.failed = false;
    this.disposed = false;
    this.chugCount = 0;
  }

  /** 버튼을 누르는 순간에 불러야 iOS에서도 소리가 켜진다 */
  unlock() {
    this._ready();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : MASTER_VOLUME, this.ctx.currentTime, 0.02);
    return this.muted;
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
  }

  resume() {
    if (this.ctx && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {});
  }

  dispose() {
    this.disposed = true;
    if (this.ctx && this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
    this.ctx = null;
    this.master = null;
    this.noise = null;
  }

  /* ────────────── 효과음 ────────────── */

  select() {
    this._tone({ freq: 660, to: 760, length: 0.06, volume: 0.16, type: 'triangle' });
  }

  /** 나무 조각이 '딸깍' 맞물리는 소리 */
  place() {
    this._tone({ freq: 210, to: 120, length: 0.09, volume: 0.5, type: 'triangle' });
    this._hiss({ freq: 2600, length: 0.035, volume: 0.3 });
    this._tone({ freq: 900, to: 880, length: 0.05, volume: 0.12, type: 'square', delay: 0.045 });
  }

  remove() {
    this._tone({ freq: 300, to: 520, length: 0.1, volume: 0.28, type: 'triangle' });
    this._hiss({ freq: 1800, length: 0.03, volume: 0.15 });
  }

  denied() {
    this._tone({ freq: 170, to: 140, length: 0.12, volume: 0.25, type: 'square' });
  }

  hint() {
    [784, 988, 1319].forEach((freq, i) => this._tone({ freq, length: 0.18, volume: 0.16, delay: i * 0.07 }));
  }

  /** 기적: 화음 두 번, 짧게 그리고 길게 */
  whistle() {
    [[0, 0.16], [0.24, 0.5]].forEach(([delay, length]) => {
      [554, 698, 831].forEach((freq) => {
        this._tone({ freq: freq * 0.97, to: freq, length, volume: 0.11, type: 'sawtooth', delay, attack: 0.03 });
      });
      this._hiss({ freq: 3000, length, volume: 0.07, delay });
    });
  }

  /** 칙칙폭폭: 네 박자 가운데 첫 박자를 세게 */
  chug() {
    const isStrong = this.chugCount % 4 === 0;
    this.chugCount++;
    this._hiss({ freq: isStrong ? 700 : 1300, length: isStrong ? 0.13 : 0.08, volume: isStrong ? 0.42 : 0.24 });
    if (isStrong) this._tone({ freq: 90, to: 60, length: 0.1, volume: 0.35 });
  }

  bell() {
    [1047, 1568].forEach((freq, i) => {
      this._tone({ freq, length: 0.5, volume: 0.2, delay: i * 0.1 });
      this._tone({ freq: freq * 2.76, length: 0.2, volume: 0.05, delay: i * 0.1 });
    });
  }

  tunnel() {
    this._hiss({ freq: 320, length: 0.45, volume: 0.35 });
  }

  success() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((freq, i) => {
      this._tone({ freq, length: i === 6 ? 0.7 : 0.2, volume: 0.24, type: 'triangle', delay: i * 0.11 });
      if (i % 2 === 0) this._tone({ freq: freq / 2, length: 0.24, volume: 0.14, delay: i * 0.11 });
    });
  }

  star(index) {
    this._tone({ freq: [784, 988, 1319][index] || 784, length: 0.35, volume: 0.22, type: 'triangle' });
  }

  /** 끼익 멈추고 시무룩하게 내려가는 소리 */
  fail() {
    this._hiss({ freq: 4200, length: 0.22, volume: 0.16 });
    this._tone({ freq: 392, to: 370, length: 0.2, volume: 0.24, type: 'triangle', delay: 0.2 });
    this._tone({ freq: 294, to: 233, length: 0.42, volume: 0.24, type: 'triangle', delay: 0.42 });
  }

  /* ────────────── 합성 도구 ────────────── */

  _ready() {
    if (this.disposed || this.failed) return false;
    if (!this.ctx) {
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Context();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : MASTER_VOLUME;
        this.master.connect(this.ctx.destination);
        this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * NOISE_SECONDS, this.ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      } catch (e) {
        this.failed = true; // 소리를 낼 수 없는 환경이면 조용히 진행한다
        this.ctx = null;
        return false;
      }
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
    return true;
  }

  _envelope(volume, start, length, attack) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(length, attack + 0.01));
    gain.connect(this.master);
    return gain;
  }

  _tone({ freq, to = freq, length, volume, type = 'sine', delay = 0, attack = 0.005 }) {
    if (this.muted || !this._ready()) return;
    const start = this.ctx.currentTime + delay;
    const oscillator = this.ctx.createOscillator();
    const gain = this._envelope(volume, start, length, attack);
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    oscillator.connect(gain);
    oscillator.onended = () => gain.disconnect();
    oscillator.start(start);
    oscillator.stop(start + length + 0.03);
  }

  _hiss({ freq, length, volume, delay = 0 }) {
    if (this.muted || !this._ready()) return;
    const start = this.ctx.currentTime + delay;
    const source = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this._envelope(volume, start, length, 0.004);
    source.buffer = this.noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    source.connect(filter);
    filter.connect(gain);
    source.onended = () => gain.disconnect();
    source.start(start, Math.random() * 0.2);
    source.stop(start + length + 0.03);
  }
}
