/**
 * 도트 서바이벌 - 효과음 표 (순수 계산 전용)
 *
 * 효과음마다 파형을 만드는 법과 재생 규칙을 둔다. 파형은 모두 같은 체감 크기로 맞춰 굽고, 섞는 크기는 gain으로 정한다.
 *   dur     길이(초)
 *   gain    섞는 크기. 잦은 소리일수록 작게
 *   gap     같은 소리를 다시 내기까지의 최소 간격(초). 같은 프레임의 같은 사건은 이것으로 하나가 된다
 *   voices  같은 소리가 한꺼번에 날 수 있는 수
 *   rank    자리가 찼을 때의 차례. 2는 반드시 난다(다침, 보스, 레벨업처럼 중요한 것)
 *   jitter  재생 속도를 흔드는 비율. 잦은 소리가 기계적으로 들리지 않게 한다
 */

import { blank, tone, noise, finish, midiHz } from './synth.js';

const LEVEL = 0.22;               // 모든 효과음 파형의 체감 크기(RMS)

/** 맑은 종소리를 차례로 울린다. notes는 MIDI 번호, step은 음과 음 사이(초) */
function chime(out, notes, step, { start = 0, ring = 0.35, amp = 1, shape = 'sine' } = {}) {
  notes.forEach((midi, i) => {
    const at = start + i * step;
    const hz = midiHz(midi);
    tone(out, { from: hz, start: at, dur: ring, amp, shape, tau: ring / 3.5 });
    tone(out, { from: hz * 3, start: at, dur: ring * 0.5, amp: amp * 0.12, tau: ring / 9 });
  });
  return out;
}

const fx = (dur, gain, make, { gap = 0.08, voices = 2, rank = 1, jitter = 0 } = {}) => (
  { dur, gain, make, gap, voices, rank, jitter }
);
const often = (gap, voices = 2, jitter = 0.06) => ({ gap, voices, rank: 0, jitter });
const key = { gap: 0.1, voices: 2, rank: 2 };

export const EFFECTS = {
  /* ── 맞음과 처치 ── */
  hit: fx(0.07, 0.1, (o) => {
    noise(o, { dur: 0.05, lp: 2600, hp: 500, tau: 0.012 });
    tone(o, { from: 300, to: 180, dur: 0.06, amp: 0.5 });
  }, often(0.18, 2, 0.1)),
  pop: fx(0.12, 0.24, (o) => { // 슬라임: 통통 터진다
    tone(o, { from: 240, to: 720, dur: 0.09, tau: 0.05 });
    noise(o, { start: 0.075, dur: 0.035, lp: 3000, hp: 900, amp: 0.5, tau: 0.01 });
  }, often(0.09, 4, 0.12)),
  squeak: fx(0.13, 0.17, (o) => {
    tone(o, { from: 1500, to: 900, dur: 0.11, shape: 'tri', vibrato: [40, 0.06], tau: 0.05 });
  }, often(0.1, 3, 0.1)),
  crumble: fx(0.3, 0.4, (o) => {
    noise(o, { dur: 0.28, lp: 1400, lpEnd: 300, tau: 0.08, seed: 3 });
    tone(o, { from: 150, to: 60, dur: 0.22, amp: 0.8 });
  }, often(0.12, 2, 0.1)),
  puff: fx(0.16, 0.22, (o) => {
    noise(o, { dur: 0.15, lp: 1100, hp: 200, attack: 0.02, tau: 0.05, seed: 4 });
    tone(o, { from: 420, to: 220, dur: 0.1, amp: 0.5 });
  }, often(0.09, 2, 0.08)),
  burst: fx(0.32, 0.45, (o) => {
    noise(o, { dur: 0.3, lp: 2200, lpEnd: 250, tau: 0.09, seed: 5 });
    tone(o, { from: 200, to: 50, dur: 0.25, amp: 0.9 });
  }, { gap: 0.09, voices: 3, jitter: 0.08 }),
  dust: fx(0.16, 0.12, (o) => {
    noise(o, { dur: 0.15, lp: 700, lpEnd: 200, tau: 0.04, seed: 6 });
    tone(o, { from: 110, to: 70, dur: 0.12, amp: 0.6 });
  }, often(0.28, 1, 0.1)),

  /* ── 무기 ── 갈래마다 결을 달리한다: 앞(휘두름·찌름), 둘레(바람·꽃), 직선(던짐), 쫓기(반짝임·폭발) */
  sword: fx(0.18, 0.22, (o) => {
    noise(o, { dur: 0.17, lp: 900, lpEnd: 4200, hp: 350, attack: 0.05, tau: 0.09, seed: 7 });
  }, often(0.25, 2, 0.08)),
  lance: fx(0.11, 0.17, (o) => {
    noise(o, { dur: 0.09, lp: 5000, hp: 1500, attack: 0.015, tau: 0.03, seed: 8 });
    tone(o, { from: 900, to: 1500, dur: 0.06, amp: 0.25, shape: 'tri' });
  }, often(0.16, 2, 0.08)),
  hammer: fx(0.35, 0.42, (o) => {
    tone(o, { from: 180, to: 55, dur: 0.3, tau: 0.09 });
    noise(o, { dur: 0.16, lp: 1600, lpEnd: 300, amp: 0.7, tau: 0.04, seed: 9 });
    tone(o, { from: 620, dur: 0.12, amp: 0.2, shape: 'tri' });
  }, { gap: 0.12, voices: 2, jitter: 0.06 }),
  axe: fx(0.24, 0.1, (o) => {
    noise(o, { dur: 0.23, lp: 500, lpEnd: 1800, hp: 200, attack: 0.1, tau: 0.16, release: 0.08, seed: 10 });
  }, often(0.5, 1, 0.1)),
  garden: fx(0.35, 0.14, (o) => chime(o, [79, 83, 86], 0.06, { ring: 0.2, shape: 'tri' }), often(0.8, 1, 0.04)),
  dagger: fx(0.06, 0.09, (o) => {
    noise(o, { dur: 0.05, lp: 6000, hp: 2200, attack: 0.008, tau: 0.018, seed: 11 });
  }, often(0.45, 1, 0.12)),
  storm: fx(0.5, 0.5, (o) => {
    chime(o, [96, 91, 87, 84, 79], 0.035, { ring: 0.25, amp: 0.6 });
    noise(o, { dur: 0.35, lp: 6000, hp: 1200, amp: 0.6, tau: 0.1, seed: 12 });
  }, { gap: 0.2, voices: 1 }),
  boomerang: fx(0.3, 0.16, (o) => {
    tone(o, { from: 330, to: 520, dur: 0.28, shape: 'tri', vibrato: [14, 0.12], attack: 0.05, tau: 0.2, release: 0.1 });
    noise(o, { dur: 0.28, lp: 1500, hp: 500, amp: 0.4, attack: 0.08, tau: 0.15, release: 0.08, seed: 13 });
  }, often(0.7, 1, 0.08)),
  orb: fx(0.18, 0.1, (o) => chime(o, [88, 95], 0.04, { ring: 0.13 }), often(0.3, 1, 0.05)),
  boom: fx(0.28, 0.28, (o) => { // 불꽃
    noise(o, { dur: 0.27, lp: 1800, lpEnd: 350, attack: 0.008, tau: 0.08, seed: 14 });
    tone(o, { from: 130, to: 60, dur: 0.18, amp: 0.6 });
  }, often(0.25, 2, 0.1)),
  meteor: fx(0.3, 0.26, (o) => {
    tone(o, { from: 1300, to: 300, dur: 0.09, amp: 0.4, shape: 'tri', tau: 0.08 });
    noise(o, { start: 0.07, dur: 0.2, lp: 1500, lpEnd: 300, tau: 0.06, seed: 15 });
    tone(o, { from: 170, to: 65, start: 0.07, dur: 0.18 });
  }, often(0.12, 2, 0.1)),
  puffball: fx(0.25, 0.22, (o) => {
    noise(o, { dur: 0.24, lp: 900, lpEnd: 2400, hp: 300, attack: 0.04, tau: 0.08, seed: 16 });
    tone(o, { from: 260, to: 430, dur: 0.14, amp: 0.4 });
  }, often(0.2, 2, 0.08)),
  sprout: fx(0.16, 0.18, (o) => {
    tone(o, { from: 380, to: 950, dur: 0.07, shape: 'tri' });
    tone(o, { from: 560, to: 1250, start: 0.06, dur: 0.08, shape: 'tri', amp: 0.6 });
  }, often(0.35, 2, 0.1)),

  /* ── 줍기, 몸, 방어 ── */
  star: fx(0.16, 0.2, (o) => { // 이어 주우면 재생 속도를 올려 음이 올라간다
    tone(o, { from: midiHz(84), dur: 0.14, tau: 0.04 });
    tone(o, { from: midiHz(96), dur: 0.09, amp: 0.25, tau: 0.025 });
  }, { gap: 0.1, voices: 3, rank: 0 }),
  hurt: fx(0.28, 0.75, (o) => {
    tone(o, { from: 420, to: 140, dur: 0.24, shape: 'square', tau: 0.09 });
    noise(o, { dur: 0.1, lp: 1800, amp: 0.8, tau: 0.03, seed: 17 });
  }, key),
  lowHp: fx(0.45, 0.4, (o) => { // 두근, 두근
    tone(o, { from: 200, to: 130, dur: 0.14, shape: 'tri', tau: 0.05 });
    tone(o, { from: 180, to: 120, start: 0.2, dur: 0.18, shape: 'tri', amp: 0.75, tau: 0.06 });
  }, { gap: 1, voices: 1, rank: 2 }),
  shieldHit: fx(0.18, 0.42, (o) => {
    tone(o, { from: 1250, dur: 0.16, tau: 0.05 });
    tone(o, { from: 1870, dur: 0.12, amp: 0.5, tau: 0.035 });
  }, { gap: 0.1, voices: 2, jitter: 0.05 }),
  shieldBreak: fx(0.42, 0.6, (o) => {
    noise(o, { dur: 0.3, lp: 7000, hp: 2000, tau: 0.08, seed: 18 });
    chime(o, [91, 86, 82, 77], 0.05, { ring: 0.22, amp: 0.7 });
  }, key),
  dodge: fx(0.22, 0.4, (o) => {
    noise(o, { dur: 0.2, lp: 1200, lpEnd: 6000, hp: 700, attack: 0.05, tau: 0.08, seed: 19 });
    chime(o, [93], 0, { start: 0.05, ring: 0.16, amp: 0.4 });
  }),
  heal: fx(0.4, 0.22, (o) => chime(o, [76, 81, 88], 0.08, { ring: 0.22 }), { gap: 0.5, voices: 1, rank: 0 }),
  freeze: fx(0.35, 0.28, (o) => {
    chime(o, [100, 95, 98], 0.05, { ring: 0.22, amp: 0.7 });
    noise(o, { dur: 0.25, lp: 8000, hp: 3500, amp: 0.4, tau: 0.08, seed: 20 });
  }, { gap: 0.25, voices: 2, jitter: 0.06 }),
  thorn: fx(0.05, 0.08, (o) => tone(o, { from: 1100, to: 600, dur: 0.045, shape: 'tri', tau: 0.014 }), often(0.2, 1, 0.1)),
  smite: fx(0.16, 0.16, (o) => chime(o, [91], 0, { ring: 0.15 }), often(0.1, 2, 0.08)),
  graze: fx(0.2, 0.28, (o) => {
    noise(o, { dur: 0.18, lp: 4500, lpEnd: 1200, hp: 800, attack: 0.04, tau: 0.06, seed: 21 });
    tone(o, { from: 700, to: 1400, dur: 0.15, amp: 0.4 });
  }, { gap: 0.4, voices: 1 }),
  frenzy: fx(0.34, 0.4, (o) => chime(o, [69, 74, 78, 81], 0.05, { ring: 0.18, shape: 'square', amp: 0.6 }),
    { gap: 0.6, voices: 1 }),
  lastStand: fx(0.6, 0.55, (o) => {
    chime(o, [57, 64, 69], 0.09, { ring: 0.4, shape: 'saw', amp: 0.5 });
  }, key),

  /* ── 알림과 성장 ── */
  levelUp: fx(0.6, 0.55, (o) => chime(o, [72, 76, 79, 84], 0.08, { ring: 0.34, shape: 'tri' }), key),
  wave: fx(0.55, 0.38, (o) => chime(o, [69, 76], 0.14, { ring: 0.4 }), { gap: 0.5, voices: 1 }),
  night: fx(1.3, 0.55, (o) => chime(o, [72, 79, 76, 84, 88], 0.16, { ring: 0.6 }), key),
  record: fx(0.9, 0.55, (o) => chime(o, [79, 84, 88, 91, 88, 91], 0.09, { ring: 0.35, shape: 'tri' }), key),
  batsCome: fx(0.6, 0.45, (o) => {
    for (let i = 0; i < 5; i++) {
      tone(o, { from: 1700 - i * 90, to: 1100, start: i * 0.1, dur: 0.09, shape: 'tri', vibrato: [45, 0.08] });
    }
  }, key),
  golemCome: fx(0.8, 0.55, (o) => {
    tone(o, { from: 95, to: 70, dur: 0.35, shape: 'saw', tau: 0.2 });
    tone(o, { from: 140, to: 100, start: 0.35, dur: 0.42, shape: 'saw', tau: 0.2 });
    noise(o, { dur: 0.75, lp: 500, amp: 0.5, tau: 0.3, seed: 22 });
  }, key),
  shroomCome: fx(0.55, 0.45, (o) => {
    chime(o, [67, 73, 67], 0.13, { ring: 0.22, shape: 'square', amp: 0.6 });
  }, key),
  bossCome: fx(1.4, 0.75, (o) => {
    [[45, 0], [45, 0.3], [51, 0.6]].forEach(([midi, at]) => {
      const dur = at ? 0.5 : 0.28;
      tone(o, { from: midiHz(midi), start: at, dur, shape: 'saw', tau: 0.3, release: 0.06 });
      tone(o, { from: midiHz(midi + 12), start: at, dur, shape: 'square', amp: 0.4, tau: 0.2 });
    });
    noise(o, { start: 0.6, dur: 0.75, lp: 900, lpEnd: 200, amp: 0.5, tau: 0.3, seed: 23 });
  }, key),
  slam: fx(0.45, 0.65, (o) => { // 대왕: 철퍽
    tone(o, { from: 190, to: 45, dur: 0.4, tau: 0.12 });
    noise(o, { dur: 0.25, lp: 1300, lpEnd: 250, amp: 0.8, tau: 0.07, seed: 24 });
  }, { gap: 0.12, voices: 2, rank: 2 }),
  quake: fx(0.45, 0.6, (o) => { // 거인: 쿠궁
    noise(o, { dur: 0.42, lp: 900, lpEnd: 150, tau: 0.13, seed: 25 });
    tone(o, { from: 120, to: 48, dur: 0.35, shape: 'tri' });
  }, { gap: 0.12, voices: 2, rank: 2 }),
  bossDown: fx(1.5, 0.75, (o) => {
    noise(o, { dur: 0.6, lp: 2500, lpEnd: 200, tau: 0.18, seed: 26 });
    tone(o, { from: 220, to: 50, dur: 0.5 });
    chime(o, [72, 76, 79, 84], 0.12, { start: 0.4, ring: 0.7, shape: 'tri', amp: 0.6 });
  }, key),
  chest: fx(0.75, 0.55, (o) => {
    noise(o, { dur: 0.09, lp: 2000, hp: 300, amp: 0.7, tau: 0.03, seed: 27 });
    chime(o, [76, 83, 88, 92], 0.09, { start: 0.08, ring: 0.36, shape: 'tri' });
  }, key),
  evolve: fx(1.4, 0.65, (o) => {
    tone(o, { from: 220, to: 880, dur: 0.55, shape: 'saw', amp: 0.35, attack: 0.2, tau: 0.6, release: 0.08 });
    chime(o, [72, 76, 79, 84, 88], 0.07, { start: 0.5, ring: 0.6, shape: 'tri' });
    noise(o, { start: 0.45, dur: 0.6, lp: 8000, hp: 3000, amp: 0.25, tau: 0.2, seed: 28 });
  }, key),

  /* ── 시련 ── */
  trialAppear: fx(0.7, 0.4, (o) => chime(o, [81, 88, 86], 0.13, { ring: 0.4 }), { gap: 0.5, voices: 1 }),
  trialStart: fx(0.6, 0.5, (o) => chime(o, [64, 71, 76], 0.1, { ring: 0.34, shape: 'square', amp: 0.6 }), key),
  trialClear: fx(0.9, 0.6, (o) => chime(o, [76, 80, 83, 88], 0.1, { ring: 0.5, shape: 'tri' }), key),
  trialFail: fx(0.7, 0.5, (o) => chime(o, [67, 63, 60], 0.15, { ring: 0.36, shape: 'tri' }), key),
  trialExpire: fx(0.4, 0.22, (o) => chime(o, [76, 71], 0.12, { ring: 0.24 }), { gap: 0.5, voices: 1 }),

  /* ── 상인, 나무, 화면 ── */
  merchant: fx(0.7, 0.38, (o) => chime(o, [88, 84, 91], 0.12, { ring: 0.4 }), { gap: 1, voices: 1 }),
  shopOpen: fx(0.8, 0.45, (o) => chime(o, [79, 83, 86, 91, 86], 0.09, { ring: 0.4 }), key),
  shopClose: fx(0.4, 0.3, (o) => chime(o, [86, 79], 0.11, { ring: 0.24 }), { gap: 0.2, voices: 1, rank: 2 }),
  buy: fx(0.45, 0.5, (o) => chime(o, [91, 96], 0.07, { ring: 0.34, shape: 'tri' }), key),
  tree: fx(0.55, 0.5, (o) => { // 도장을 찍듯 톡, 그리고 싹이 돋는 소리
    noise(o, { dur: 0.06, lp: 900, amp: 0.9, tau: 0.02, seed: 29 });
    tone(o, { from: 160, to: 90, dur: 0.1 });
    chime(o, [74, 81, 86], 0.07, { start: 0.08, ring: 0.28 });
  }, key),
  card: fx(0.24, 0.42, (o) => chime(o, [79, 86], 0.06, { ring: 0.16, shape: 'tri' }), key),
  reroll: fx(0.22, 0.32, (o) => {
    for (let i = 0; i < 4; i++) {
      noise(o, { start: i * 0.045, dur: 0.03, lp: 4000, hp: 1200, tau: 0.01, seed: 30 + i });
    }
  }, { gap: 0.15, voices: 1, rank: 2 }),
  button: fx(0.08, 0.3, (o) => tone(o, { from: 660, to: 880, dur: 0.07, shape: 'tri', tau: 0.03 }), key),
  denied: fx(0.16, 0.28, (o) => {
    tone(o, { from: 220, dur: 0.06, shape: 'square', tau: 0.04 });
    tone(o, { from: 196, start: 0.08, dur: 0.07, shape: 'square', tau: 0.04 });
  }, { gap: 0.3, voices: 1 }),
  gameOver: fx(1.6, 0.65, (o) => {
    chime(o, [76, 72, 69, 64], 0.24, { ring: 0.8, shape: 'tri' });
    tone(o, { from: midiHz(45), start: 0.7, dur: 0.88, amp: 0.6, attack: 0.1, tau: 0.5, release: 0.2 });
  }, key),

  /* ── 필살기와 펫 ── */
  roar: fx(1.1, 0.85, (o) => { // 용의 포효: 낮게 그르렁
    tone(o, { from: 180, to: 70, dur: 1.05, shape: 'saw', vibrato: [27, 0.12], attack: 0.07, tau: 0.6, release: 0.15 });
    noise(o, { dur: 1, lp: 1600, lpEnd: 400, amp: 0.8, attack: 0.08, tau: 0.4, release: 0.15, seed: 34 });
  }, key),
  song: fx(1.3, 0.6, (o) => { // 바람의 노래: 바람결 위의 가락
    noise(o, { dur: 1.25, lp: 700, lpEnd: 3000, hp: 400, amp: 0.35, attack: 0.4, tau: 1, release: 0.3, seed: 35 });
    [76, 81, 83, 88].forEach((midi, i) => {
      tone(o, { from: midiHz(midi), start: i * 0.2, dur: 0.55, vibrato: [6, 0.012], attack: 0.06, tau: 0.3,
        release: 0.1 });
    });
  }, key),
  blessing: fx(1.4, 0.65, (o) => { // 별의 축복: 환한 화음
    [69, 73, 76, 81].forEach((midi, i) => {
      tone(o, { from: midiHz(midi), start: i * 0.05, dur: 1.2, attack: 0.1, tau: 0.55, release: 0.2, shape: 'tri' });
    });
    chime(o, [93, 97, 100], 0.15, { start: 0.25, ring: 0.6, amp: 0.4 });
  }, key),
  petJoin: fx(0.9, 0.55, (o) => chime(o, [79, 76, 79, 84, 88], 0.1, { ring: 0.36, shape: 'tri' }), key),
  petGrow: fx(0.8, 0.5, (o) => {
    tone(o, { from: 330, to: 990, dur: 0.3, shape: 'tri', amp: 0.6, tau: 0.3 });
    chime(o, [84, 91], 0.1, { start: 0.28, ring: 0.4 });
  }, key),
  fairy: fx(0.12, 0.06, (o) => chime(o, [103], 0, { ring: 0.11 }), often(1.4, 1, 0.08)),
  dragon: fx(0.35, 0.18, (o) => {
    noise(o, { dur: 0.34, lp: 2600, lpEnd: 700, hp: 200, attack: 0.06, tau: 0.14, release: 0.08, seed: 36 });
  }, often(0.4, 1, 0.1)),
  turtle: fx(0.14, 0.2, (o) => {
    tone(o, { from: 330, to: 190, dur: 0.12, shape: 'tri', tau: 0.04 });
    noise(o, { dur: 0.03, lp: 1500, amp: 0.4, tau: 0.01, seed: 37 });
  }, often(0.7, 1, 0.1)),
  rabbit: fx(0.32, 0.26, (o) => {
    tone(o, { from: 300, to: 750, dur: 0.14, tau: 0.08 });
    chime(o, [88], 0, { start: 0.12, ring: 0.18, amp: 0.7 });
  }, often(0.5, 1, 0.05))
};

/** 효과음 하나의 파형을 만든다 */
export function makeEffect(name) {
  const { dur, make } = EFFECTS[name];
  const out = blank(dur);
  make(out);
  return finish(out, LEVEL);
}
