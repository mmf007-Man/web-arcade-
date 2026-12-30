/**
 * 도트 서바이벌 - 웨이브와 밤 (순수 계산 전용)
 *
 * 웨이브 하나는 30초, 다섯 웨이브가 한 밤이다. 플레이한 시간만 세므로 카드를 고르는 동안에는 멈춘다.
 *   - 괴물은 웨이브가 바뀔 때 한 단계씩 강해지고, 웨이브 안에서는 그대로다. 이미 나온 적의 체력은 바뀌지 않는다.
 *   - 웨이브 하나를 버티면 큰 별을 얻는다. 큰 별이 내려오는 잠깐 동안에는 카드 화면을 열지 않는다.
 *   - 웨이브가 끝나기 직전과 큰 별 카드를 고른 직후에 오른 레벨은 카드를 미뤄, 화면이 연달아 끊기지 않게 한다.
 */

/* ──────────────────────────────────────────
   조절용 수치 (시간은 초)
   ────────────────────────────────────────── */
export const WAVE_TIME = 30;
export const WAVES_PER_NIGHT = 5;

// 괴물이 강해지는 정도. n = 웨이브 - CALM_WAVES
const CALM_WAVES = 5;             // 여기까지는 처음 그대로다
const STEADY_WAVES = 20;          // 여기까지는 고르게, 그 뒤로는 웨이브마다 곱으로 강해진다
const HP_STEP = 0.6;
const HP_CURVE = 0.06;
const DAMAGE_STEP = 0.2;
const HP_LATE = 1.2;
const DAMAGE_LATE = 1.15;

export const STAR_FALL_TIME = 0.7; // 큰 별이 내려오는 시간
const HOLD_BEFORE = 5;            // 웨이브가 끝나기 전 이만큼은 카드를 미룬다
const HOLD_AFTER = 6;             // 큰 별 카드를 고른 뒤 웨이브가 시작한 지 이만큼 될 때까지 미룬다

/** 그 시각의 웨이브. 1부터 시작한다 */
export function waveAt(time) {
  return Math.floor(time / WAVE_TIME) + 1;
}

export function hpFactor(wave) {
  const n = Math.max(0, Math.min(wave, STEADY_WAVES) - CALM_WAVES);
  return (1 + HP_STEP * n + HP_CURVE * n * n) * HP_LATE ** Math.max(0, wave - STEADY_WAVES);
}

export function damageFactor(wave) {
  const n = Math.max(0, Math.min(wave, STEADY_WAVES) - CALM_WAVES);
  return (1 + DAMAGE_STEP * n) * DAMAGE_LATE ** Math.max(0, wave - STEADY_WAVES);
}

export class Waves {
  constructor() {
    this.reset(true);
  }

  /** isEnabled가 거짓이면(부하 시험) 1웨이브에 머문다 */
  reset(isEnabled) {
    this.isEnabled = isEnabled;
    this.wave = 1;
    this.elapsed = 0;             // 이번 웨이브에서 흐른 시간
    this.starLeft = 0;            // 큰 별이 다 내려올 때까지 남은 시간
    this.isDealt = false;         // 이번 웨이브에서 카드를 골랐는지
  }

  /** 지금이 몇 번째 밤인지 */
  get night() {
    return Math.ceil(this.wave / WAVES_PER_NIGHT);
  }

  /** 밤의 마지막 웨이브인지 */
  get isNightEnd() {
    return this.wave % WAVES_PER_NIGHT === 0;
  }

  /** 카드를 미루는 중인지 */
  get isHolding() {
    if (!this.isEnabled) return false;
    if (this.starLeft > 0 || WAVE_TIME - this.elapsed <= HOLD_BEFORE) return true;
    return this.wave > 1 && this.isDealt && this.elapsed < HOLD_AFTER;
  }

  /** time은 판을 시작한 뒤 흐른 시간. 새 웨이브가 시작되면 true */
  step(dt, time) {
    if (!this.isEnabled) return false;
    if (this.starLeft > 0) this.starLeft -= dt;
    const wave = waveAt(time);
    this.elapsed = time - (wave - 1) * WAVE_TIME;
    if (wave === this.wave) return false;
    this.wave = wave;
    this.isDealt = false;
    return true;
  }
}
