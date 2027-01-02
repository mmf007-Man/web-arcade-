/**
 * 도트 서바이벌 - 배경 음악: 직접 지은 두 곡, 악기의 음, 마디마다의 편곡, 앞서 예약하기
 *
 * 곡은 마디 단위로 만든다. barNotes()가 만든 음 목록을 MusicScheduler가 AudioContext 시각에 맞춰 조금씩 예약한다.
 * 화면 없이도 같은 목록과 파형으로 곡을 합성해 볼 수 있다.
 */

import { blank, tone, noise, finish, midiHz } from './synth.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const LOOK_AHEAD = 0.35;          // 이만큼 앞의 음까지 미리 예약한다(초)
const LATE_LIMIT = 0.08;          // 이보다 늦은 음은 버린다. 탭이 숨었다 돌아와도 한꺼번에 쏟아지지 않는다
const START_DELAY = 0.06;
const STEPS = 8;                  // 한 마디의 8분음표 수
const LOOP_BARS = 16;

/* ──────────────────────────────────────────
   악기: bases는 굽는 음(MIDI). 다른 음은 가장 가까운 것의 재생 속도를 바꿔 낸다
   ────────────────────────────────────────── */
export const INSTRUMENTS = {
  box: { // 뮤직박스/첼레스타
    bases: [69, 76, 83], dur: 1.5, gain: 0.34, attack: 0.002, release: 0.4,
    make(o, hz) {
      tone(o, { from: hz, dur: 1.5, tau: 0.42 });
      tone(o, { from: hz * 2, dur: 0.7, amp: 0.22, tau: 0.16 });
      tone(o, { from: hz * 4, dur: 0.25, amp: 0.08, tau: 0.05 });
    }
  },
  pad: {
    bases: [55, 60], dur: 3.4, gain: 0.12, attack: 0.25, release: 0.5,
    make(o, hz) {
      const held = { dur: 3.4, attack: 0.3, tau: 8, release: 0.5 };
      tone(o, { ...held, from: hz * 0.998 });
      tone(o, { ...held, from: hz * 1.003, amp: 0.8 });
      tone(o, { ...held, from: hz * 2, amp: 0.16 });
    }
  },
  bass: {
    bases: [38, 45], dur: 1.6, gain: 0.3, attack: 0.008, release: 0.12,
    make(o, hz) {
      tone(o, { from: hz, dur: 1.6, shape: 'tri', tau: 0.7, release: 0.1 });
      tone(o, { from: hz * 2, dur: 1.2, amp: 0.35, tau: 0.35 }); // 작은 스피커에서도 들리게
    }
  },
  pluck: {
    bases: [64, 71], dur: 0.6, gain: 0.14, attack: 0.002, release: 0.15,
    make(o, hz) {
      tone(o, { from: hz, dur: 0.6, shape: 'tri', tau: 0.14 });
      tone(o, { from: hz * 2, dur: 0.2, amp: 0.2, tau: 0.05 });
    }
  },
  lead: { // 보스 곡의 가락
    bases: [71, 79], dur: 1.4, gain: 0.17, attack: 0.012, release: 0.1,
    make(o, hz) {
      tone(o, { from: hz, dur: 1.4, shape: 'square', attack: 0.015, tau: 0.8, vibrato: [5.5, 0.006], release: 0.1 });
      tone(o, { from: hz * 0.5, dur: 1.4, shape: 'tri', amp: 0.5, tau: 0.6, release: 0.1 });
    }
  },
  kick: {
    bases: [0], dur: 0.22, gain: 0.26, attack: 0.001, release: 0.05,
    make(o) { tone(o, { from: 150, to: 50, dur: 0.22, tau: 0.07 }); }
  },
  snare: {
    bases: [0], dur: 0.18, gain: 0.16, attack: 0.001, release: 0.04,
    make(o) {
      noise(o, { dur: 0.17, lp: 5000, hp: 900, tau: 0.045, seed: 41 });
      tone(o, { from: 220, to: 160, dur: 0.09, amp: 0.4 });
    }
  },
  shaker: {
    bases: [0], dur: 0.09, gain: 0.05, attack: 0.001, release: 0.02,
    make(o) { noise(o, { dur: 0.085, lp: 9000, hp: 4000, attack: 0.012, tau: 0.025, seed: 42 }); }
  },
  wood: {
    bases: [0], dur: 0.08, gain: 0.07, attack: 0.001, release: 0.02,
    make(o) { tone(o, { from: 980, to: 820, dur: 0.075, shape: 'tri', tau: 0.018 }); }
  }
};

export const instrumentKeys = () => Object.entries(INSTRUMENTS)
  .flatMap(([name, { bases }]) => bases.map((base) => `${name}:${base}`));

/** 'box:76'처럼 적은 악기 음의 파형 */
export function makeInstrument(key) {
  const [name, base] = key.split(':');
  const { dur, make } = INSTRUMENTS[name];
  const out = blank(dur);
  make(out, midiHz(Number(base)));
  return finish(out, 0.25);
}

/* ──────────────────────────────────────────
   화음: [베이스의 으뜸음, 패드의 세 음]
   ────────────────────────────────────────── */
const CHORDS = {
  Dm7: [38, [53, 57, 60]],
  G: [43, [55, 59, 62]],
  Cmaj7: [36, [55, 60, 64]],        // 가락의 도와 부딪히지 않게 시는 뺀다
  Am7: [45, [55, 60, 64]],
  Fmaj7: [41, [57, 60, 67]],        // 가락의 파와 부딪히지 않게 미 대신 솔을 넣는다
  Em7: [40, [55, 59, 62]],
  Asus: [45, [57, 62, 64]],
  Am: [45, [57, 60, 64]],
  F: [41, [57, 60, 65]],
  E: [40, [56, 59, 64]],
  Dm: [38, [57, 62, 65]]
};

// 가락: 마디마다 [시작(8분음표), MIDI, 길이(8분음표)]
const FOREST = {
  bpm: 94,
  chords: [
    'Dm7', 'G', 'Cmaj7', 'Am7', 'Fmaj7', 'G', 'Am7', 'Am7',       // A
    'Fmaj7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'G', 'Asus', 'Am'    // B
  ],
  melody: [
    [[0, 74, 2], [2, 77, 2], [4, 81, 3], [7, 79, 1]],
    [[0, 79, 2], [2, 74, 2], [4, 71, 2], [6, 74, 2]],
    [[0, 76, 3], [3, 79, 1], [4, 76, 2], [6, 72, 2]],
    [[0, 69, 4], [5, 72, 1], [6, 74, 2]],
    [[0, 81, 2], [2, 84, 2], [4, 81, 2], [6, 77, 2]],
    [[0, 79, 3], [3, 83, 1], [4, 79, 2], [6, 74, 2]],
    [[0, 76, 2], [2, 72, 2], [4, 76, 2], [6, 79, 2]],
    [[0, 81, 5]],
    [[0, 84, 2], [2, 81, 1], [3, 77, 1], [4, 81, 4]],
    [[0, 83, 2], [2, 79, 1], [3, 76, 1], [4, 79, 4]],
    [[0, 81, 2], [2, 77, 1], [3, 74, 1], [4, 77, 2], [6, 81, 2]],
    [[0, 79, 6], [6, 76, 2]],
    [[0, 77, 2], [2, 81, 2], [4, 84, 3], [7, 81, 1]],
    [[0, 83, 2], [2, 86, 2], [4, 83, 2], [6, 79, 2]],
    [[0, 81, 3], [3, 76, 1], [4, 74, 2], [6, 76, 2]],
    [[0, 69, 4], [4, 76, 2], [6, 72, 2]]
  ]
};

const BOSS = {
  bpm: 140,
  chords: [
    'Am', 'Am', 'F', 'E', 'Am', 'G', 'F', 'E',
    'Dm', 'Dm', 'Am', 'Am', 'F', 'G', 'E', 'E'
  ],
  melody: [
    [[0, 76, 3], [3, 72, 1], [4, 69, 2], [6, 72, 2]],
    [[0, 76, 2], [2, 77, 1], [3, 76, 1], [4, 81, 4]],
    [[0, 77, 3], [3, 81, 1], [4, 84, 2], [6, 81, 2]],
    [[0, 80, 3], [3, 76, 1], [4, 83, 4]],
    [[0, 81, 2], [2, 76, 2], [4, 72, 2], [6, 76, 2]],
    [[0, 79, 3], [3, 74, 1], [4, 71, 2], [6, 74, 2]],
    [[0, 77, 2], [2, 72, 2], [4, 69, 2], [6, 72, 2]],
    [[0, 71, 3], [3, 76, 1], [4, 80, 4]],
    [[0, 74, 1], [1, 77, 1], [2, 81, 2], [4, 77, 2], [6, 81, 2]],
    [[0, 86, 4], [4, 81, 4]],
    [[0, 76, 1], [1, 81, 1], [2, 84, 2], [4, 81, 2], [6, 76, 2]],
    [[0, 81, 6]],
    [[0, 84, 2], [2, 81, 2], [4, 77, 2], [6, 81, 2]],
    [[0, 83, 2], [2, 79, 2], [4, 74, 2], [6, 79, 2]],
    [[0, 80, 2], [2, 83, 2], [4, 76, 4]],
    [[0, 88, 3], [3, 83, 1], [4, 80, 2], [6, 76, 2]]
  ]
};

export const SONGS = { forest: FOREST, boss: BOSS };

export const barSeconds = (song) => (60 / SONGS[song].bpm) * 4;

/** 화음의 음을 가락보다 낮은 자리에서 위아래로 흩는 차례 */
const ARP_ORDER = [0, 1, 2, 1, 0, 2, 1, 2];

/**
 * bar번째 마디의 음 [{ at(마디 안의 초), inst, midi, dur, vel }].
 * 숲의 곡은 16마디를 네 번 도는 동안 겹을 더하고 빼며, 밤이 깊어질수록 타악과 아르페지오가 더해진다.
 */
export function barNotes(song, bar, night = 1) {
  const { chords, melody } = SONGS[song];
  const index = bar % LOOP_BARS;
  const round = Math.floor(bar / LOOP_BARS) % 4;
  const step = barSeconds(song) / STEPS;
  const [root, pad] = CHORDS[chords[index]];
  const isB = index >= LOOP_BARS / 2;
  const notes = [];
  const add = (inst, at, midi, len, vel = 1) => notes.push({ at: at * step, inst, midi, dur: len * step, vel });
  pad.forEach((midi) => add('pad', 0, midi, STEPS));

  if (song === 'boss') {
    for (let s = 0; s < STEPS; s++) add('bass', s, root + (s === 3 || s === 7 ? 12 : 0), 0.85, s % 2 ? 0.7 : 1);
    melody[index].forEach(([at, midi, len]) => add('lead', at, midi, len));
    [0, 3, 4].forEach((s) => add('kick', s, 0, 1, s === 3 ? 0.6 : 1));
    [2, 6].forEach((s) => add('snare', s, 0, 1));
    for (let s = 0; s < STEPS; s++) add('shaker', s, 0, 1, s % 2 ? 1 : 0.6);
    if (isB) ARP_ORDER.forEach((tone3, s) => add('pluck', s, pad[tone3] + 12, 1, 0.6));
    return notes;
  }

  add('bass', 0, root, 3.6);
  add('bass', 4, root, 1.8, 0.7);
  add('bass', 6, root + 7, 1.8, 0.55);
  if (round !== 2 || isB) melody[index].forEach(([at, midi, len]) => add('box', at, midi, len, round === 2 ? 0.85 : 1));
  if (night >= 3 || round === 2 || round === 3 || (round === 1 && isB)) {
    ARP_ORDER.forEach((tone3, s) => add('pluck', s, pad[tone3] + 12, 1, round === 2 && !isB ? 0.85 : 0.5));
  }
  // 마지막 바퀴는 두 마디마다 높은 반짝임을 얹는다
  if (round === 3 && index % 2 === 0) add('box', 1, pad[2] + 24, 2, 0.3);
  if (night >= 2 || round === 1 || round === 3) [1, 3, 5, 7].forEach((s) => add('shaker', s, 0, 1, s === 7 ? 1 : 0.7));
  if (night >= 4 || round === 3) add('kick', 0, 0, 1, 0.6);
  if (night >= 4) {
    add('kick', 4, 0, 1, 0.45);
    add('wood', 2, 0, 1);
    add('wood', 6, 0, 1, 0.8);
    add('shaker', 6, 0, 1, 0.5);
  }
  return notes;
}

/** 음 하나를 어떻게 낼지: 쓸 파형, 재생 속도, 크기, 커지고 줄어드는 시간 */
export function noteVoice({ inst, midi, dur, vel }) {
  const { bases, gain, attack, release, dur: length } = INSTRUMENTS[inst];
  let base = bases[0];
  bases.forEach((other) => { if (Math.abs(other - midi) < Math.abs(base - midi)) base = other; });
  const rate = base ? 2 ** ((midi - base) / 12) : 1;
  // 뮤직박스와 현을 튕기는 소리는 음길이보다 오래 울린다
  const ring = inst === 'box' || inst === 'pluck' ? dur + 0.3 : dur;
  const total = Math.min(length / rate, ring + release);
  return { key: `${inst}:${base}`, rate, gain: gain * vel, attack, total, release: Math.min(release, total / 2) };
}

/**
 * 마디를 이어 붙여 AudioContext 시각에 예약한다. emit(note, 시각)이 실제로 소리를 낸다.
 * 곡을 바꾸라고 해도 지금 마디는 끝까지 치고 넘어간다.
 */
export class MusicScheduler {
  constructor(emit) {
    this.emit = emit;
    this.reset();
  }

  reset() {
    this.song = 'forest';
    this.wanted = 'forest';
    this.night = 1;
    this.bar = 0;
    this.forestBar = 0;           // 보스 곡에서 돌아오면 숲의 곡을 이어서 친다
    this.stop();
  }

  /** 예약을 멈춘다. 다시 tick()을 부르면 지금 마디의 처음부터 친다 */
  stop() {
    this.barTime = -1;
    this.queue = null;
    this.next = 0;
  }

  want(song, night) {
    this.wanted = song;
    this.night = night;
  }

  tick(now) {
    if (this.barTime < 0) this._open(now + START_DELAY);
    // 오래 쉬었다 돌아오면 밀린 마디를 건너뛰지 않고 지금부터 다시 친다
    if (this.barTime + barSeconds(this.song) < now) {
      this.barTime = now + START_DELAY;
      this.next = 0;
    }
    for (let guard = 0; guard < 4; guard++) {
      const { queue } = this;
      while (this.next < queue.length && this.barTime + queue[this.next].at < now + LOOK_AHEAD) {
        const note = queue[this.next++];
        const time = this.barTime + note.at;
        if (time >= now - LATE_LIMIT) this.emit(note, Math.max(time, now));
      }
      const end = this.barTime + barSeconds(this.song);
      if (this.next < queue.length || end >= now + LOOK_AHEAD) return;
      this._advance();
      this._open(end);
    }
  }

  _advance() {
    if (this.wanted === this.song) {
      this.bar++;
      return;
    }
    if (this.song === 'forest') this.forestBar = this.bar + 1;
    this.song = this.wanted;
    this.bar = this.song === 'forest' ? this.forestBar : 0;
  }

  _open(time) {
    if (this.barTime < 0 && this.wanted !== this.song) this._advance();
    this.barTime = time;
    this.queue = barNotes(this.song, this.bar, this.night).sort((a, b) => a.at - b.at);
    this.next = 0;
  }
}
