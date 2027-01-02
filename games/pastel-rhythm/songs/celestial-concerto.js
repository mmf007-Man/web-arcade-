// 천상의 협주곡 - 140 BPM 클래식 협주곡 최종 보스 오리지널 곡 및 4키 채보 (어려움 Lv.6)

const BPM = 140;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'violin';
const PREVIEW_START_BEAT = 168;

const AUDIO_PROFILE = {
  reverbReturn: 0.44,
  lowShelfGainDb: 4.5,
  highShelfGainDb: 2.4,
  compThreshold: -6,
  drumKit: 'orchestra',
  hitSoundStyle: 'crisp',
};

// 반음 전조 유틸리티
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_TO_SHARP = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

function transposeNote(note, semitones) {
  if (!note || semitones === 0) return note;
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note);
  if (!match) return note;
  const pitch = FLAT_TO_SHARP[match[1]] || match[1];
  const octave = Number(match[2]);
  const midi = (octave + 1) * 12 + NOTE_NAMES.indexOf(pitch) + semitones;
  const nextOctave = Math.floor(midi / 12) - 1;
  const nextPitch = NOTE_NAMES[((midi % 12) + 12) % 12];
  return `${nextPitch}${nextOctave}`;
}

// 기본 코드 구성음 (Dm -> +2반음 전조 Em -> 마지막 마디 D+2 = E장조 피카르디 종지!)
const BASE_CHORDS = {
  Dm: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'D4'],
    choir: ['D4', 'F4', 'A4'],
    arp: ['D4', 'F4', 'A4', 'D5'],
  },
  Bb: {
    bass: 'Bb1',
    timpani: 'Bb2',
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    choir: ['Bb3', 'D4', 'F4'],
    arp: ['Bb3', 'D4', 'F4', 'Bb4'],
  },
  Gm7: {
    bass: 'G2',
    timpani: 'G2',
    pad: ['G3', 'Bb3', 'D4', 'F4'],
    choir: ['G4', 'Bb4', 'D5'],
    arp: ['G4', 'Bb4', 'D5', 'F5'],
  },
  A7: {
    bass: 'A1',
    timpani: 'A2',
    pad: ['A2', 'C#3', 'E3', 'G3'],
    choir: ['A3', 'C#4', 'E4'],
    arp: ['A4', 'C#5', 'E5', 'G5'],
  },
  C: {
    bass: 'C2',
    timpani: 'C2',
    pad: ['C3', 'E3', 'G3', 'C4'],
    choir: ['C4', 'E4', 'G4'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
  F: {
    bass: 'F2',
    timpani: 'F2',
    pad: ['F3', 'A3', 'C4', 'F4'],
    choir: ['F4', 'A4', 'C5'],
    arp: ['F4', 'A4', 'C5', 'F5'],
  },
  D: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F#3', 'A3', 'D4'],
    choir: ['D4', 'F#4', 'A4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
};

function getChord(name, transpose = 0) {
  const base = BASE_CHORDS[name] || BASE_CHORDS.Dm;
  if (transpose === 0) return base;
  return {
    bass: transposeNote(base.bass, transpose),
    timpani: transposeNote(base.timpani, transpose),
    pad: base.pad.map((n) => transposeNote(n, transpose)),
    choir: base.choir.map((n) => transposeNote(n, transpose)),
    arp: base.arp.map((n) => transposeNote(n, transpose)),
  };
}

// 마디별 코드 진행 (총 60마디 = 240박, 약 102.9초 + 여운 = 104초)
// 마디 44부터 Dm -> Em (+2 반음 전조!), 마디 59는 E장조 피카르디 종지!
const PROGRESSION = [
  // [1악장] 바로크 토카타 서주: 파이프오르간 + 쳄발로 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'intro', impact: true, transpose: 0 },
  { bar: 1, chord: 'Bb', section: 'intro', transpose: 0 },
  { bar: 2, chord: 'Gm7', section: 'intro', transpose: 0 },
  { bar: 3, chord: 'A7', section: 'intro', roll: true, transpose: 0 },
  // [1악장] 제1주제: 바이올린 16분 비르투오소 & 쳄발로 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Dm', section: 'themeA', crash: true, transpose: 0 },
  { bar: 5, chord: 'C', section: 'themeA', transpose: 0 },
  { bar: 6, chord: 'Bb', section: 'themeA', transpose: 0 },
  { bar: 7, chord: 'A7', section: 'themeA', transpose: 0 },
  // [1악장] 제2주제: 쳄발로 & 바이올린 대화 (마디 8~11, 32~48박)
  { bar: 8, chord: 'F', section: 'themeB', transpose: 0 },
  { bar: 9, chord: 'C', section: 'themeB', transpose: 0 },
  { bar: 10, chord: 'Dm', section: 'themeB', transpose: 0 },
  { bar: 11, chord: 'A7', section: 'themeB', transpose: 0 },
  // [1악장] 1차 빌드업 카덴차 (마디 12~15, 48~64박, 마지막 0.5박 완전 무음!)
  { bar: 12, chord: 'Gm7', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 13, chord: 'Dm', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 14, chord: 'Bb', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 15, chord: 'A7', section: 'buildup1', buildupIdx: 3, silenceHalfBeat: true, transpose: 0 },
  // [1악장] 1차 협주곡 클라이맥스: 파가니니 폭풍 (마디 16~23, 64~96박)
  { bar: 16, chord: 'Dm', section: 'storm1', impact: true, crash: true, transpose: 0 },
  { bar: 17, chord: 'Bb', section: 'storm1', transpose: 0 },
  { bar: 18, chord: 'F', section: 'storm1', transpose: 0 },
  { bar: 19, chord: 'C', section: 'storm1', transpose: 0 },
  { bar: 20, chord: 'Gm7', section: 'storm1', crash: true, transpose: 0 },
  { bar: 21, chord: 'Dm', section: 'storm1', transpose: 0 },
  { bar: 22, chord: 'Bb', section: 'storm1', transpose: 0 },
  { bar: 23, chord: 'A7', section: 'storm1', transpose: 0 },
  // [2악장] 브릿지: 파이프오르간(organ) + 합창단(choir) 천상의 정적 (마디 24~35, 96~144박)
  { bar: 24, chord: 'Dm', section: 'bridge', transpose: 0 },
  { bar: 25, chord: 'Bb', section: 'bridge', transpose: 0 },
  { bar: 26, chord: 'F', section: 'bridge', transpose: 0 },
  { bar: 27, chord: 'C', section: 'bridge', transpose: 0 },
  { bar: 28, chord: 'Gm7', section: 'bridge', transpose: 0 },
  { bar: 29, chord: 'Dm', section: 'bridge', transpose: 0 },
  { bar: 30, chord: 'Bb', section: 'bridge', transpose: 0 },
  { bar: 31, chord: 'A7', section: 'bridge', transpose: 0 },
  { bar: 32, chord: 'F', section: 'bridgeRise', transpose: 0 },
  { bar: 33, chord: 'C', section: 'bridgeRise', transpose: 0 },
  { bar: 34, chord: 'Bb', section: 'bridgeRise', transpose: 0 },
  { bar: 35, chord: 'A7', section: 'bridgeRise', roll: true, transpose: 0 },
  // [3악장] 바이올린 카덴차 (마디 36~39, 144~160박)
  { bar: 36, chord: 'Dm', section: 'cadenza', crash: true, transpose: 0 },
  { bar: 37, chord: 'Gm7', section: 'cadenza', transpose: 0 },
  { bar: 38, chord: 'C', section: 'cadenza', transpose: 0 },
  { bar: 39, chord: 'F', section: 'cadenza', transpose: 0 },
  // [3악장] 파이널 4마디 빌드업: riser + 팀파니 16분 롤 + 0.5박 무음! (마디 40~43, 160~176박)
  { bar: 40, chord: 'Bb', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 41, chord: 'Gm7', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 42, chord: 'Dm', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 43, chord: 'A7', section: 'buildup2', buildupIdx: 3, silenceHalfBeat: true, transpose: 0 },
  // [최종 악장] Dm -> Em (+2 반음 전조!) 바이올린 초절기교 + 합창 + 브라스 + 오르간! (마디 44~51, 176~208박)
  { bar: 44, chord: 'Dm', section: 'finalStorm', impact: true, crash: true, transpose: 2 },
  { bar: 45, chord: 'Bb', section: 'finalStorm', transpose: 2 },
  { bar: 46, chord: 'F', section: 'finalStorm', transpose: 2 },
  { bar: 47, chord: 'C', section: 'finalStorm', transpose: 2 },
  { bar: 48, chord: 'Gm7', section: 'finalStorm', impact: true, crash: true, transpose: 2 },
  { bar: 49, chord: 'Dm', section: 'finalStorm', transpose: 2 },
  { bar: 50, chord: 'Bb', section: 'finalStorm', transpose: 2 },
  { bar: 51, chord: 'A7', section: 'finalStorm', roll: true, transpose: 2 },
  // [코다 & 피날레] 성스러운 승천 + E장조 피카르디 종지! (마디 52~59, 208~240박, +2반음 전조)
  { bar: 52, chord: 'Dm', section: 'coda', crash: true, transpose: 2 },
  { bar: 53, chord: 'Bb', section: 'coda', transpose: 2 },
  { bar: 54, chord: 'C', section: 'coda', transpose: 2 },
  { bar: 55, chord: 'Dm', section: 'coda', transpose: 2 },
  { bar: 56, chord: 'Bb', section: 'finale', crash: true, transpose: 2 },
  { bar: 57, chord: 'Gm7', section: 'finale', transpose: 2 },
  { bar: 58, chord: 'A7', section: 'finale', roll: true, transpose: 2 },
  // D 코드 + 2반음 전조 = E장조 (E-G#-B-E) 찬란한 피카르디 종지!
  { bar: 59, chord: 'D', section: 'ending', impact: true, crash: true, transpose: 2 },
];

function getSectionInstrument(section) {
  if (section === 'intro') return 'harpsichord';
  if (section === 'bridge') return 'organ';
  if (section === 'bridgeRise') return 'choir';
  return 'violin';
}

// 메인 협주곡 멜로디 이벤트 생성
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat, duration, note, instrument, gain });
  };

  // [1악장] 바로크 토카타 서주 (0~16박): 파이프오르간 + 쳄발로
  push(0, 1.5, 'D4', 'organ', 0.32);
  push(1.5, 0.45, 'F4', 'organ', 0.3);
  push(2, 1.0, 'A4', 'organ', 0.32);
  push(3, 0.9, 'D5', 'organ', 0.34);
  push(4, 0.9, 'D4', 'harpsichord', 0.32);
  push(5, 0.9, 'F4', 'harpsichord', 0.32);
  push(6, 0.9, 'Bb4', 'harpsichord', 0.34);
  push(7, 0.9, 'A4', 'harpsichord', 0.32);
  push(8, 0.9, 'G4', 'harpsichord', 0.32);
  push(9, 0.9, 'Bb4', 'harpsichord', 0.34);
  push(10, 1.4, 'G4', 'harpsichord', 0.34);
  push(12, 0.45, 'A4', 'harpsichord', 0.34);
  push(13, 0.45, 'G4', 'harpsichord', 0.32);
  push(13.5, 0.45, 'F4', 'harpsichord', 0.32);
  push(14, 0.24, 'E4', 'harpsichord', 0.32);
  push(14.25, 0.24, 'C#4', 'harpsichord', 0.32);
  push(14.5, 0.24, 'E4', 'harpsichord', 0.34);
  push(14.75, 0.24, 'G4', 'harpsichord', 0.34);
  push(15, 0.9, 'A4', 'violin', 0.36);

  // [1악장] 제1주제 (16~32박): 바이올린 비르투오소 속주
  push(16, 0.45, 'D5', 'violin', 0.36);
  push(16.5, 0.45, 'A4', 'violin', 0.32);
  push(17, 0.45, 'F4', 'violin', 0.32);
  push(17.5, 0.45, 'A4', 'violin', 0.32);
  push(18, 0.24, 'D5', 'violin', 0.34);
  push(18.25, 0.24, 'C5', 'violin', 0.32);
  push(18.5, 0.24, 'Bb4', 'violin', 0.32);
  push(18.75, 0.24, 'A4', 'violin', 0.32);
  push(19, 0.9, 'G4', 'violin', 0.34);
  push(20, 0.9, 'C5', 'violin', 0.34);
  push(21, 0.9, 'G4', 'violin', 0.32);
  push(22, 0.45, 'C5', 'violin', 0.34);
  push(22.5, 0.45, 'B4', 'violin', 0.32);
  push(23, 0.45, 'A4', 'violin', 0.32);
  push(23.5, 0.45, 'G4', 'violin', 0.32);
  push(24, 0.45, 'Bb4', 'violin', 0.36);
  push(24.5, 0.45, 'F4', 'violin', 0.32);
  push(25, 0.45, 'D4', 'violin', 0.32);
  push(25.5, 0.45, 'F4', 'violin', 0.32);
  push(26, 0.24, 'Bb4', 'violin', 0.34);
  push(26.25, 0.24, 'A4', 'violin', 0.32);
  push(26.5, 0.24, 'G4', 'violin', 0.32);
  push(26.75, 0.24, 'F4', 'violin', 0.32);
  push(27, 0.9, 'E4', 'violin', 0.34);
  push(28, 0.9, 'A4', 'violin', 0.34);
  push(29, 0.9, 'E4', 'violin', 0.32);
  push(30, 1.4, 'A4', 'violin', 0.36);

  // [1악장] 제2주제 (32~48박): 쳄발로와 바이올린의 바로크 대화
  push(32, 0.45, 'C5', 'harpsichord', 0.34);
  push(32.5, 0.45, 'A4', 'harpsichord', 0.32);
  push(33, 0.9, 'F4', 'harpsichord', 0.32);
  push(34, 0.9, 'C5', 'violin', 0.34);
  push(35, 0.9, 'D5', 'violin', 0.34);
  push(36, 0.9, 'C5', 'harpsichord', 0.34);
  push(37, 0.9, 'A4', 'harpsichord', 0.32);
  push(38, 0.9, 'G4', 'violin', 0.32);
  push(39, 0.9, 'C5', 'violin', 0.34);
  push(40, 0.45, 'D5', 'violin', 0.36);
  push(41, 0.45, 'Bb4', 'violin', 0.32);
  push(41.5, 0.45, 'A4', 'violin', 0.32);
  push(42, 0.9, 'F4', 'violin', 0.32);
  push(43, 0.9, 'D5', 'violin', 0.34);
  push(44, 0.24, 'C#5', 'harpsichord', 0.34);
  push(44.25, 0.24, 'B4', 'harpsichord', 0.32);
  push(44.5, 0.24, 'A4', 'harpsichord', 0.32);
  push(44.75, 0.24, 'G4', 'harpsichord', 0.32);
  push(45, 0.9, 'E4', 'violin', 0.32);
  push(46, 1.4, 'A4', 'violin', 0.36);

  // [1악장] 1차 빌드업 카덴차 (48~64박, 63.5~64박 0.5박 완전 무음!)
  push(48, 0.45, 'Bb4', 'violin', 0.34);
  push(49, 0.45, 'A4', 'violin', 0.32);
  push(49.5, 0.45, 'G4', 'violin', 0.32);
  push(50, 0.24, 'G4', 'violin', 0.34);
  push(50.25, 0.24, 'A4', 'violin', 0.34);
  push(50.5, 0.24, 'Bb4', 'violin', 0.34);
  push(50.75, 0.24, 'C5', 'violin', 0.36);
  push(51, 0.9, 'D5', 'violin', 0.36);
  push(52, 0.9, 'A4', 'violin', 0.34);
  push(53, 0.9, 'F4', 'violin', 0.32);
  push(54, 0.24, 'A4', 'violin', 0.34);
  push(54.25, 0.24, 'Bb4', 'violin', 0.34);
  push(54.5, 0.24, 'A4', 'violin', 0.34);
  push(54.75, 0.24, 'G4', 'violin', 0.34);
  push(55, 0.9, 'F4', 'violin', 0.34);
  push(56, 0.9, 'Bb4', 'violin', 0.34);
  push(57, 0.9, 'G4', 'violin', 0.32);
  push(58, 0.45, 'D4', 'violin', 0.32);
  push(58.5, 0.45, 'F4', 'violin', 0.34);
  push(59, 0.45, 'Bb4', 'violin', 0.36);
  push(59.5, 0.45, 'D5', 'violin', 0.36);
  // 60~63.25: 초절기교 16분 상승 후 63.5~64박 완전 무음!
  push(60, 0.24, 'C#5', 'violin', 0.36);
  push(60.25, 0.24, 'B4', 'violin', 0.34);
  push(60.5, 0.24, 'A4', 'violin', 0.34);
  push(60.75, 0.24, 'G4', 'violin', 0.34);
  push(61, 0.24, 'A4', 'violin', 0.36);
  push(61.25, 0.24, 'B4', 'violin', 0.36);
  push(61.5, 0.24, 'C#5', 'violin', 0.38);
  push(61.75, 0.24, 'D5', 'violin', 0.38);
  push(62, 0.24, 'E5', 'violin', 0.38);
  push(62.25, 0.24, 'F5', 'violin', 0.38);
  push(62.5, 0.24, 'G5', 'violin', 0.4);
  push(62.75, 0.24, 'A5', 'violin', 0.4);
  push(63, 0.4, 'E5', 'organ', 0.42);
  // 63.5~64박 완전 무음 브레이크!

  // 파가니니 폭풍 클라이맥스 빌더 (8마디 = 32박, 파이널은 +2 반음 Em 전조 + 옥타브 더블링!)
  const addStormPhrase = (baseBeat, transpose, isFinal) => {
    const t = (n) => transposeNote(n, transpose);
    const g = isFinal ? 0.38 : 0.36;

    const addHit = (off, dur, note, inst = 'violin', scale = 1, doubleOct = false) => {
      push(baseBeat + off, dur, t(note), inst, Math.min(0.42, g * scale));
      if (doubleOct) {
        push(
          baseBeat + off,
          dur,
          t(transposeNote(note, -12)),
          isFinal ? 'organ' : 'harpsichord',
          Math.min(0.34, g * 0.8),
        );
      }
    };

    // 마디 0 (Dm / Em)
    addHit(0, 0.45, 'D5', 'violin', 1.08, true);
    addHit(0.5, 0.45, 'A4', 'violin', 0.98);
    addHit(1, 0.45, 'F4', 'violin', 0.98);
    addHit(1.5, 0.45, 'A4', 'violin', 0.98);
    addHit(2, 0.24, 'D5', 'violin', 1.02);
    addHit(2.25, 0.24, 'E5', 'violin', 1.04);
    addHit(2.5, 0.24, 'F5', 'violin', 1.06);
    addHit(2.75, 0.24, 'E5', 'violin', 1.04);
    addHit(3, 0.45, 'D5', 'violin', 1.04);
    addHit(3.5, 0.45, 'A4', 'violin', 1.0);

    // 마디 1 (Bb / C)
    addHit(4, 0.45, 'D5', 'violin', 1.08, true);
    addHit(4.5, 0.45, 'C5', 'violin', 1.0);
    addHit(5, 0.45, 'Bb4', 'violin', 1.0);
    addHit(5.5, 0.45, 'A4', 'violin', 0.98);
    addHit(6, 0.24, 'Bb4', 'violin', 1.02);
    addHit(6.25, 0.24, 'A4', 'violin', 1.0);
    addHit(6.5, 0.24, 'G4', 'violin', 1.0);
    addHit(6.75, 0.24, 'F4', 'violin', 1.0);
    addHit(7, 0.9, 'D4', 'violin', 1.02);

    // 마디 2 (F / G)
    addHit(8, 0.45, 'C5', 'violin', 1.08, true);
    addHit(9, 0.9, 'A4', 'violin', 1.0);
    addHit(10, 0.45, 'C5', 'violin', 1.02);
    addHit(10.5, 0.45, 'D5', 'violin', 1.04);
    addHit(11, 0.9, 'F5', 'violin', 1.06);

    // 마디 3 (C / D)
    addHit(12, 0.45, 'E5', 'violin', 1.08, isFinal);
    addHit(12.5, 0.45, 'C5', 'violin', 1.0);
    addHit(13, 0.45, 'G4', 'violin', 1.0);
    addHit(13.5, 0.45, 'C5', 'violin', 1.02);
    addHit(14, 0.45, 'E5', 'violin', 1.06);
    addHit(14.5, 0.45, 'D5', 'violin', 1.02);
    addHit(15, 0.9, 'G5', 'violin', 1.08);

    // 마디 4 (Gm7 / Am7): 16분 트릴!
    addHit(16, 0.45, 'Bb4', 'violin', 1.08, true);
    addHit(16.5, 0.45, 'D5', 'violin', 1.02);
    addHit(17, 0.45, 'G4', 'violin', 1.0);
    addHit(17.5, 0.45, 'Bb4', 'violin', 1.02);
    addHit(18, 0.24, 'G4', 'violin', 1.04);
    addHit(18.25, 0.24, 'A4', 'violin', 1.04);
    addHit(18.5, 0.24, 'Bb4', 'violin', 1.06);
    addHit(18.75, 0.24, 'A4', 'violin', 1.04);
    addHit(19, 0.45, 'G4', 'violin', 1.02);
    addHit(19.5, 0.45, 'F4', 'violin', 1.02);

    // 마디 5 (Dm / Em)
    addHit(20, 0.45, 'A4', 'violin', 1.08, true);
    addHit(20.5, 0.45, 'D5', 'violin', 1.04);
    addHit(21, 0.45, 'A4', 'violin', 1.0);
    addHit(21.5, 0.45, 'F4', 'violin', 1.0);
    addHit(22, 0.24, 'A4', 'violin', 1.04);
    addHit(22.25, 0.24, 'Bb4', 'violin', 1.04);
    addHit(22.5, 0.24, 'C5', 'violin', 1.06);
    addHit(22.75, 0.24, 'D5', 'violin', 1.08);
    addHit(23, 0.9, 'F5', 'violin', 1.08);

    // 마디 6 (Bb / C)
    addHit(24, 0.45, 'D5', 'violin', 1.08, true);
    addHit(24.5, 0.45, 'Bb4', 'violin', 1.02);
    addHit(25, 0.45, 'F4', 'violin', 1.0);
    addHit(25.5, 0.45, 'Bb4', 'violin', 1.02);
    addHit(26, 0.45, 'D5', 'violin', 1.04);
    addHit(26.5, 0.45, 'C5', 'violin', 1.04);
    addHit(27, 0.45, 'Bb4', 'violin', 1.04);
    addHit(27.5, 0.45, 'A4', 'violin', 1.02);

    // 마디 7 (A7 / B7): 파가니니 16분 대폭주!
    addHit(28, 0.24, 'C#5', 'violin', 1.08, true);
    addHit(28.25, 0.24, 'E5', 'violin', 1.06);
    addHit(28.5, 0.24, 'C#5', 'violin', 1.06);
    addHit(28.75, 0.24, 'A4', 'violin', 1.04);
    addHit(29, 0.45, 'G4', 'violin', 1.02);
    addHit(29.5, 0.45, 'E4', 'violin', 1.02);
    addHit(30, 0.24, 'A4', 'violin', 1.06);
    addHit(30.25, 0.24, 'C#5', 'violin', 1.06);
    addHit(30.5, 0.24, 'E5', 'violin', 1.08);
    addHit(30.75, 0.24, 'G5', 'violin', 1.1);
    addHit(31, 0.9, 'E5', 'organ', 1.1, isFinal);
  };

  // [1악장] 1차 파가니니 폭풍 (64~96박, Dm)
  addStormPhrase(64, 0, false);

  // [2악장] 브릿지 (96~144박): 파이프오르간(organ) + 합창단(choir) 천상의 정적!
  push(96, 1.8, 'D5', 'organ', 0.32);
  push(98, 1.5, 'A4', 'organ', 0.3);
  push(100, 1.8, 'Bb4', 'choir', 0.32);
  push(102, 0.9, 'G4', 'choir', 0.3);
  push(103, 0.9, 'D4', 'choir', 0.3);
  push(104, 1.8, 'C5', 'organ', 0.32);
  push(106, 1.5, 'F4', 'organ', 0.3);
  push(108, 0.9, 'G4', 'choir', 0.3);
  push(109, 0.9, 'C5', 'choir', 0.32);
  push(110, 1.5, 'G4', 'choir', 0.32);

  push(112, 0.9, 'Bb4', 'organ', 0.32);
  push(113, 0.45, 'A4', 'organ', 0.3);
  push(113.5, 0.45, 'G4', 'organ', 0.3);
  push(114, 0.9, 'Bb4', 'organ', 0.32);
  push(115, 0.9, 'D5', 'organ', 0.34);
  push(116, 0.9, 'A4', 'choir', 0.32);
  push(117, 0.9, 'F4', 'choir', 0.3);
  push(118, 0.9, 'D5', 'choir', 0.32);
  push(119, 0.9, 'A4', 'choir', 0.3);
  push(120, 0.9, 'Bb4', 'organ', 0.32);
  push(121, 0.9, 'D5', 'organ', 0.34);
  push(122, 0.9, 'Bb4', 'organ', 0.32);
  push(123, 0.9, 'F4', 'organ', 0.3);
  push(124, 0.45, 'E4', 'harpsichord', 0.32);
  push(124.5, 0.45, 'A4', 'harpsichord', 0.32);
  push(125, 0.45, 'C#5', 'harpsichord', 0.34);
  push(125.5, 0.45, 'E5', 'harpsichord', 0.36);
  push(126, 1.5, 'C#5', 'organ', 0.34);

  // [2악장] 새벽의 상승 (128~144박): 합창단 + 바이올린 복귀
  push(128, 0.9, 'F5', 'choir', 0.34);
  push(129, 0.9, 'A4', 'choir', 0.32);
  push(130, 0.9, 'C5', 'choir', 0.34);
  push(131, 0.9, 'F5', 'choir', 0.36);
  push(132, 0.9, 'E5', 'choir', 0.36);
  push(133, 0.9, 'C5', 'choir', 0.34);
  push(134, 0.45, 'G4', 'violin', 0.34);
  push(134.5, 0.45, 'C5', 'violin', 0.34);
  push(135, 0.9, 'E5', 'violin', 0.36);
  push(136, 0.9, 'D5', 'violin', 0.36);
  push(137, 0.9, 'Bb4', 'violin', 0.34);
  push(138, 0.9, 'C5', 'violin', 0.34);
  push(139, 0.9, 'D5', 'violin', 0.36);
  push(140, 0.9, 'C#5', 'organ', 0.38);
  push(141, 0.9, 'E4', 'violin', 0.34);
  push(142, 0.24, 'A4', 'violin', 0.36);
  push(142.25, 0.24, 'B4', 'violin', 0.36);
  push(142.5, 0.24, 'C#5', 'violin', 0.36);
  push(142.75, 0.24, 'D5', 'violin', 0.38);
  push(143, 0.9, 'E5', 'violin', 0.38);

  // [3악장] 바이올린 카덴차 (144~160박)
  push(144, 0.45, 'D5', 'violin', 0.38);
  push(144.5, 0.45, 'A4', 'violin', 0.34);
  push(145, 0.45, 'F4', 'violin', 0.34);
  push(145.5, 0.45, 'A4', 'violin', 0.34);
  push(146, 0.24, 'F5', 'violin', 0.38);
  push(146.25, 0.24, 'E5', 'violin', 0.36);
  push(146.5, 0.24, 'D5', 'violin', 0.36);
  push(146.75, 0.24, 'C5', 'violin', 0.36);
  push(147, 0.9, 'A4', 'violin', 0.36);
  push(148, 0.45, 'Bb4', 'violin', 0.38);
  push(149, 0.45, 'D4', 'violin', 0.34);
  push(149.5, 0.45, 'G4', 'violin', 0.34);
  push(150, 0.45, 'Bb4', 'violin', 0.36);
  push(150.5, 0.45, 'D5', 'violin', 0.38);
  push(151, 0.9, 'Bb4', 'violin', 0.36);
  push(152, 0.9, 'G4', 'violin', 0.36);
  push(153, 0.9, 'C5', 'violin', 0.36);
  push(154, 0.24, 'G5', 'violin', 0.38);
  push(154.25, 0.24, 'F5', 'violin', 0.36);
  push(154.5, 0.24, 'E5', 'violin', 0.36);
  push(154.75, 0.24, 'D5', 'violin', 0.36);
  push(155, 0.9, 'C5', 'violin', 0.36);
  push(156, 0.45, 'F5', 'violin', 0.38);
  push(157, 0.9, 'C5', 'violin', 0.36);
  push(158, 0.9, 'A4', 'violin', 0.36);
  push(159, 0.9, 'F5', 'violin', 0.38);

  // [3악장] 파이널 4마디 빌드업 (160~176박, 175.5~176박 0.5박 완전 무음!)
  push(160, 0.45, 'D5', 'violin', 0.38);
  push(160.5, 0.45, 'F4', 'violin', 0.34);
  push(161, 0.45, 'Bb4', 'violin', 0.36);
  push(161.5, 0.45, 'F4', 'violin', 0.34);
  push(162, 0.24, 'F5', 'violin', 0.38);
  push(162.25, 0.24, 'E5', 'violin', 0.36);
  push(162.5, 0.24, 'D5', 'violin', 0.36);
  push(162.75, 0.24, 'C5', 'violin', 0.36);
  push(163, 0.9, 'Bb4', 'violin', 0.36);
  push(164, 0.9, 'G4', 'violin', 0.36);
  push(165, 0.9, 'D5', 'violin', 0.38);
  push(166, 0.9, 'F5', 'violin', 0.38);
  push(167, 0.9, 'Bb4', 'violin', 0.36);
  push(168, 0.45, 'D5', 'violin', 0.38);
  push(168.5, 0.45, 'F4', 'violin', 0.34);
  push(169, 0.45, 'A4', 'violin', 0.36);
  push(169.5, 0.45, 'D5', 'violin', 0.38);
  push(170, 0.24, 'F5', 'violin', 0.38);
  push(170.25, 0.24, 'E5', 'violin', 0.38);
  push(170.5, 0.24, 'D5', 'violin', 0.36);
  push(170.75, 0.24, 'C5', 'violin', 0.36);
  push(171, 0.9, 'D5', 'violin', 0.38);
  // 172~175.25: 초절기교 16분 질주 -> 175.5~176박 완전 무음 브레이크!
  push(172, 0.24, 'C#5', 'violin', 0.38);
  push(172.25, 0.24, 'E5', 'violin', 0.38);
  push(172.5, 0.24, 'A4', 'violin', 0.36);
  push(172.75, 0.24, 'C#5', 'violin', 0.38);
  push(173, 0.24, 'E5', 'violin', 0.38);
  push(173.25, 0.24, 'G5', 'violin', 0.4);
  push(173.5, 0.24, 'E5', 'violin', 0.38);
  push(173.75, 0.24, 'C#5', 'violin', 0.38);
  push(174, 0.24, 'A4', 'violin', 0.38);
  push(174.25, 0.24, 'B4', 'violin', 0.38);
  push(174.5, 0.24, 'C#5', 'violin', 0.4);
  push(174.75, 0.24, 'D5', 'violin', 0.4);
  push(175, 0.4, 'E5', 'organ', 0.42);
  // 175.5~176박 완전 무음 브레이크!

  // [최종 악장] Dm -> Em (+2 반음 전조!) 바이올린 초절기교 + 합창 + 브라스 + 오르간! (176~208박)
  addStormPhrase(176, 2, true);

  // [코다 & 피날레] 성스러운 승천 + E장조 피카르디 종지! (208~240박, +2 반음 전조)
  const tf = (n) => transposeNote(n, 2);
  push(208, 0.45, tf('D5'), 'violin', 0.4);
  push(208, 0.45, tf('D4'), 'organ', 0.32);
  push(209, 0.9, tf('F4'), 'violin', 0.34);
  push(210, 0.9, tf('D5'), 'violin', 0.36);
  push(211, 0.9, tf('C5'), 'violin', 0.36);
  push(212, 0.9, tf('Bb4'), 'violin', 0.36);
  push(213, 0.9, tf('F5'), 'violin', 0.38);
  push(214, 0.9, tf('Bb4'), 'violin', 0.36);
  push(215, 0.9, tf('A4'), 'violin', 0.34);
  push(216, 0.45, tf('C5'), 'violin', 0.38);
  push(217, 0.9, tf('E5'), 'violin', 0.38);
  push(218, 0.45, tf('G4'), 'violin', 0.34);
  push(218.5, 0.45, tf('A4'), 'violin', 0.34);
  push(219, 0.9, tf('C5'), 'violin', 0.36);
  push(220, 0.45, tf('D5'), 'violin', 0.38);
  push(220.5, 0.45, tf('C5'), 'violin', 0.36);
  push(221, 0.45, tf('A4'), 'violin', 0.36);
  push(221.5, 0.45, tf('F4'), 'violin', 0.34);
  push(222, 1.4, tf('D5'), 'violin', 0.38);

  // 피날레 (224~236박)
  push(224, 0.45, tf('Bb4'), 'violin', 0.38);
  push(224.5, 0.45, tf('D5'), 'violin', 0.36);
  push(225, 0.45, tf('F5'), 'violin', 0.38);
  push(225.5, 0.45, tf('D5'), 'violin', 0.36);
  push(226, 0.45, tf('Bb4'), 'violin', 0.36);
  push(226.5, 0.45, tf('D5'), 'violin', 0.36);
  push(227, 0.9, tf('F5'), 'violin', 0.38);
  push(228, 0.45, tf('G5'), 'violin', 0.4);
  push(229, 0.9, tf('D5'), 'violin', 0.38);
  push(230, 0.9, tf('F5'), 'violin', 0.38);
  push(231, 0.9, tf('G5'), 'violin', 0.4);
  push(232, 0.24, tf('E5'), 'violin', 0.38);
  push(232.25, 0.24, tf('D5'), 'violin', 0.38);
  push(232.5, 0.24, tf('C#5'), 'violin', 0.38);
  push(232.75, 0.24, tf('B4'), 'violin', 0.36);
  push(233, 0.24, tf('A4'), 'violin', 0.36);
  push(233.25, 0.24, tf('B4'), 'violin', 0.38);
  push(233.5, 0.24, tf('C#5'), 'violin', 0.38);
  push(233.75, 0.24, tf('D5'), 'violin', 0.38);
  push(234, 0.9, tf('C#5'), 'organ', 0.4);
  push(235, 0.9, tf('E5'), 'organ', 0.42);
  // 마지막 마디 59 (236박): 찬란한 E장조 피카르디 종지! (D6+2=E6, F#5+2=G#5!)
  push(236, 3.6, tf('D5'), 'violin', 0.42);
  push(236, 3.6, tf('F#4'), 'organ', 0.36);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 협주곡 반주 생성 (바로크 쳄발로, 파이프오르간, 합창단, 스트링, 브라스, 팀파니, 임팩트, 크래시, 라이저)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = getChord(item.chord, item.transpose);
    const { section } = item;
    const isIntro = section === 'intro';
    const isTheme = section === 'themeA' || section === 'themeB';
    const isBuildup1 = section === 'buildup1';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isStorm1 = section === 'storm1';
    const isBridge = section === 'bridge';
    const isBridgeRise = section === 'bridgeRise';
    const isCadenza = section === 'cadenza';
    const isFinal = section === 'finalStorm';
    const isCoda = section === 'coda';
    const isFinale = section === 'finale';
    const isEnding = section === 'ending';
    const isHigh = isStorm1 || isFinal || isFinale;

    // 시네마틱 임팩트 & 크래시
    if (item.impact) {
      events.push({
        beat: startBeat,
        duration: 3.0,
        note: null,
        instrument: 'impact',
        gain: isFinal || isEnding ? 0.56 : 0.46,
      });
    }
    if (item.crash) {
      events.push({
        beat: startBeat,
        duration: 2.8,
        note: null,
        instrument: 'crash',
        gain: isFinal || isEnding ? 0.46 : 0.36,
      });
    }

    // 4마디 빌드업 시작 시 상승 라이저 (0.5박 무음 직전까지 15.5박 상승!)
    if (isBuildup && item.buildupIdx === 0) {
      events.push({
        beat: startBeat,
        duration: 15.5,
        note: null,
        instrument: 'riser',
        gain: isBuildup2 ? 0.44 : 0.34,
      });
    }

    // 마지막 마디 59: 찬란한 E장조 피카르디 종지!
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'organ', gain: 0.16 });
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'strings', gain: 0.16 });
      }
      for (const note of chord.choir) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'choir', gain: 0.18 });
      }
      events.push({ beat: startBeat, duration: 3.8, note: chord.bass, instrument: 'organ', gain: 0.42 });
      events.push({ beat: startBeat, duration: 0.9, note: chord.timpani, instrument: 'drum', gain: 0.58 });
      continue;
    }

    // 2악장 브릿지: 파이프오르간 + 합창단 천상의 정적!
    if (isBridge) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'organ', gain: 0.13 });
      }
      for (const note of chord.choir) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'choir', gain: 0.15 });
      }
      events.push({ beat: startBeat, duration: 3.8, note: chord.bass, instrument: 'organ', gain: 0.28 });
      continue;
    }

    const activeBeats = item.silenceHalfBeat ? 3.5 : 4;

    // 1. 스트링 패드 + 바로크 쳄발로 8분 아르페지오
    for (const note of chord.pad) {
      events.push({
        beat: startBeat,
        duration: activeBeats - 0.1,
        note,
        instrument: 'strings',
        gain: isFinal ? 0.16 : isHigh || isCoda ? 0.14 : 0.11,
      });
    }
    if (isIntro || isTheme || isCadenza || isHigh || isCoda) {
      const steps = Math.floor(activeBeats * 2);
      for (let i = 0; i < steps; i += 1) {
        events.push({
          beat: startBeat + i * 0.5,
          duration: 0.4,
          note: chord.arp[i % chord.arp.length],
          instrument: 'harpsichord',
          gain: isIntro ? 0.15 : isFinal ? 0.13 : 0.11,
        });
      }
    }

    // 2. 파이프오르간 + 합창단 + 브라스 웅장한 화성 보강
    if (isIntro || isFinal || isFinale) {
      for (const note of chord.pad) {
        events.push({
          beat: startBeat,
          duration: activeBeats - 0.1,
          note,
          instrument: 'organ',
          gain: isFinal || isFinale ? 0.13 : 0.12,
        });
      }
    }
    if (isBridgeRise || isHigh || isCoda || isBuildup2) {
      for (const note of chord.choir) {
        events.push({
          beat: startBeat,
          duration: activeBeats - 0.1,
          note,
          instrument: 'choir',
          gain: isFinal ? 0.17 : isStorm1 || isFinale ? 0.14 : 0.12,
        });
      }
    }
    if (isFinal || isFinale) {
      for (const note of chord.choir) {
        events.push({ beat: startBeat, duration: 1.4, note, instrument: 'strings', gain: 0.14 });
        events.push({ beat: startBeat + 2, duration: 1.4, note, instrument: 'strings', gain: 0.13 });
      }
    }

    // 3. 묵직한 첼로/콘트라베이스
    if (isHigh || isCadenza) {
      events.push({ beat: startBeat, duration: 1.4, note: chord.bass, instrument: 'organ', gain: 0.38 });
      events.push({ beat: startBeat + 2, duration: 1.4, note: chord.bass, instrument: 'organ', gain: 0.36 });
    } else {
      events.push({ beat: startBeat, duration: activeBeats - 0.2, note: chord.bass, instrument: 'organ', gain: 0.33 });
    }

    // 4. 팀파니 (빌드업 4->8->16분 가속 롤 + 0.5박 무음 브레이크!)
    if (isBuildup) {
      if (item.buildupIdx === 0) {
        for (let off = 0; off < 4; off += 1) {
          events.push({ beat: startBeat + off, duration: 0.35, note: chord.timpani, instrument: 'drum', gain: 0.26 + off * 0.03 });
        }
      } else if (item.buildupIdx === 1) {
        for (let off = 0; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.26, note: chord.timpani, instrument: 'drum', gain: 0.26 + off * 0.04 });
        }
      } else if (item.buildupIdx === 2) {
        for (let off = 0; off < 4; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.18,
            note: chord.timpani,
            instrument: 'drum',
            gain: Math.min(0.5, 0.24 + off * 0.06),
          });
        }
      } else {
        // 0~3.25박 16분 팀파니 폭풍 롤 -> 3.5~4박 완전 무음 정적!
        for (let off = 0; off < 3.5; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.16,
            note: chord.timpani,
            instrument: 'drum',
            gain: Math.min(0.56, 0.28 + off * 0.08),
          });
        }
      }
      continue;
    }

    events.push({
      beat: startBeat,
      duration: 0.5,
      note: chord.timpani,
      instrument: 'drum',
      gain: isFinal ? 0.52 : isHigh ? 0.46 : 0.36,
    });
    if (isHigh || isCoda) {
      events.push({ beat: startBeat + 2.5, duration: 0.4, note: chord.timpani, instrument: 'drum', gain: 0.4 });
    }
    if (item.roll) {
      for (let i = 0; i < 8; i += 1) {
        events.push({
          beat: startBeat + 2 + i * 0.25,
          duration: 0.18,
          note: chord.timpani,
          instrument: 'drum',
          gain: 0.24 + i * 0.04,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (Lv.6 최종 보스: 바이올린 16분 비르투오소 계단·트릴, 동시타 오케스트라 히트, 브릿지 정적 롱노트)
function buildNotes() {
  const notes = [];
  const add = (beat, lane, length) => {
    const obj = { beat, lane };
    if (length) obj.length = length;
    notes.push(obj);
  };
  const chord = (beat, l1, l2, length) => {
    add(beat, l1, length);
    add(beat, l2, length);
  };

  // [1악장] 토카타 서주 (4~16박)
  add(4, 0);
  add(5, 1);
  add(6, 2);
  add(7, 3);
  add(8, 2);
  add(9, 3);
  add(10, 1, 1.25);
  chord(12, 0, 3);
  add(13, 2);
  add(13.5, 1);
  add(14, 0);
  add(14.25, 1);
  add(14.5, 2);
  add(14.75, 3);
  chord(15, 1, 3);

  // [1악장] 제1주제 (16~32박)
  chord(16, 0, 3);
  add(16.5, 2);
  add(17, 1);
  add(17.5, 2);
  add(18, 3);
  add(18.25, 2);
  add(18.5, 1);
  add(18.75, 0);
  add(19, 1);
  add(20, 2);
  add(21, 1);
  add(22, 3);
  add(22.5, 2);
  add(23, 1);
  add(23.5, 0);
  chord(24, 0, 2);
  add(24.5, 1);
  add(25, 0);
  add(25.5, 1);
  add(26, 3);
  add(26.25, 2);
  add(26.5, 1);
  add(26.75, 0);
  add(27, 1);
  add(28, 2);
  add(29, 1);
  chord(30, 0, 3, 1.25);

  // [1악장] 제2주제 (32~48박)
  chord(32, 1, 3);
  add(33, 0);
  add(34, 2);
  add(35, 3);
  add(36, 2);
  add(38, 0);
  add(39, 2);
  chord(40, 0, 3);
  add(41, 2);
  add(42, 0);
  add(43, 3);
  add(44, 3);
  add(44.25, 2);
  add(44.5, 1);
  add(44.75, 0);
  chord(46, 1, 2, 1.25);

  // [1악장] 1차 빌드업 카덴차 (48~64박, 63.5~64박 무음!)
  chord(48, 0, 2);
  add(49, 2);
  add(49.5, 1);
  add(50, 0);
  add(50.25, 1);
  add(50.5, 2);
  add(50.75, 3);
  add(51, 2);
  add(52, 1);
  add(53, 0);
  add(54, 1);
  add(54.25, 2);
  add(54.5, 1);
  add(54.75, 0);
  add(55, 1);
  add(56, 2);
  add(57, 1);
  add(58, 0);
  add(58.5, 1);
  add(59, 2);
  add(59.5, 3);
  // 16분 초절기교 폭타 (60~63)
  add(60, 3);
  add(60.25, 2);
  add(60.5, 1);
  add(60.75, 0);
  add(61, 0);
  add(61.25, 1);
  add(61.5, 2);
  add(61.75, 3);
  add(62, 0);
  add(62.25, 1);
  add(62.5, 2);
  add(62.75, 3);
  chord(63, 0, 3);

  // 파가니니 폭풍 클라이맥스 채보 빌더 (32박 = 8마디, Lv.6 초절기교 계단·트릴·동시타!)
  const addStormChart = (baseBeat, isFinal) => {
    // 마디 0
    chord(baseBeat + 0, 0, 3);
    add(baseBeat + 0.5, 2);
    add(baseBeat + 1, 1);
    add(baseBeat + 1.5, 2);
    add(baseBeat + 2, 0);
    add(baseBeat + 2.25, 1);
    add(baseBeat + 2.5, 2);
    add(baseBeat + 2.75, 3);
    add(baseBeat + 3, 2);
    add(baseBeat + 3.5, 1);

    // 마디 1
    chord(baseBeat + 4, 1, 3);
    add(baseBeat + 4.5, 2);
    add(baseBeat + 5, 1);
    add(baseBeat + 5.5, 0);
    add(baseBeat + 6, 3);
    add(baseBeat + 6.25, 2);
    add(baseBeat + 6.5, 1);
    add(baseBeat + 6.75, 0);
    if (isFinal) chord(baseBeat + 7, 0, 2);
    else add(baseBeat + 7, 1);

    // 마디 2
    chord(baseBeat + 8, 0, 3);
    add(baseBeat + 9, 1);
    add(baseBeat + 10, 2);
    add(baseBeat + 10.5, 3);
    chord(baseBeat + 11, 1, 3);

    // 마디 3
    chord(baseBeat + 12, 0, 2);
    add(baseBeat + 12.5, 1);
    add(baseBeat + 13, 0);
    add(baseBeat + 13.5, 2);
    add(baseBeat + 14, 3);
    add(baseBeat + 14.5, 2);
    chord(baseBeat + 15, 1, 3);

    // 마디 4: 16분 트릴!
    chord(baseBeat + 16, 0, 3);
    add(baseBeat + 16.5, 2);
    add(baseBeat + 17, 1);
    add(baseBeat + 17.5, 2);
    add(baseBeat + 18, 1);
    add(baseBeat + 18.25, 2);
    add(baseBeat + 18.5, 1);
    add(baseBeat + 18.75, 2);
    add(baseBeat + 19, 0);
    add(baseBeat + 19.5, 1);

    // 마디 5: 16분 계단 상승!
    chord(baseBeat + 20, 0, 2);
    add(baseBeat + 20.5, 3);
    add(baseBeat + 21, 2);
    add(baseBeat + 21.5, 1);
    add(baseBeat + 22, 0);
    add(baseBeat + 22.25, 1);
    add(baseBeat + 22.5, 2);
    add(baseBeat + 22.75, 3);
    chord(baseBeat + 23, 1, 3);

    // 마디 6
    chord(baseBeat + 24, 0, 3);
    add(baseBeat + 24.5, 2);
    add(baseBeat + 25, 1);
    add(baseBeat + 25.5, 2);
    add(baseBeat + 26, 3);
    add(baseBeat + 26.5, 2);
    add(baseBeat + 27, 1);
    add(baseBeat + 27.5, 0);

    // 마디 7: 파가니니 대폭주 16분 트릴 + 계단 + 동시타!
    add(baseBeat + 28, 2);
    add(baseBeat + 28.25, 3);
    add(baseBeat + 28.5, 2);
    add(baseBeat + 28.75, 1);
    add(baseBeat + 29, 0);
    add(baseBeat + 29.5, 1);
    add(baseBeat + 30, 0);
    add(baseBeat + 30.25, 1);
    add(baseBeat + 30.5, 2);
    add(baseBeat + 30.75, 3);
    if (isFinal) {
      chord(baseBeat + 31, 0, 3);
      chord(baseBeat + 31.5, 1, 2);
    } else {
      chord(baseBeat + 31, 0, 3);
    }
  };

  // [1악장] 1차 파가니니 폭풍 (64~96박)
  addStormChart(64, false);

  // [2악장] 브릿지 (96~144박): 파이프오르간+합창단 정적 롱노트 대비
  add(96, 3, 1.5);
  add(98, 1, 1.5);
  add(100, 2, 1.5);
  add(102, 0, 1.5);
  add(104, 2, 1.5);
  add(106, 0, 1.5);
  add(108, 1, 1.5);
  add(110, 3, 1.5);

  add(112, 2, 1.5);
  add(114, 0, 1.5);
  add(116, 3, 1.5);
  add(118, 1, 1.5);
  add(120, 2, 1.5);
  add(122, 0, 1.5);
  add(124, 0);
  add(124.5, 1);
  add(125, 2);
  add(125.5, 3);
  chord(126, 1, 2, 1.25);

  // 새벽의 상승 (128~144박)
  chord(128, 1, 3);
  add(130, 2);
  add(132, 1);
  add(134, 0);
  add(135, 3);
  chord(136, 0, 2);
  add(138, 1);
  add(139, 3);
  chord(140, 1, 3);
  add(142, 0);
  add(142.25, 1);
  add(142.5, 2);
  add(142.75, 3);
  chord(143, 0, 3);

  // [3악장] 바이올린 카덴차 (144~160박)
  chord(144, 0, 3);
  add(144.5, 2);
  add(145, 1);
  add(145.5, 2);
  add(146, 3);
  add(146.25, 2);
  add(146.5, 1);
  add(146.75, 0);
  add(147, 1);
  chord(148, 0, 2);
  add(149, 0);
  add(149.5, 1);
  add(150, 2);
  add(150.5, 3);
  add(151, 2);
  add(152, 1);
  add(153, 2);
  add(154, 3);
  add(154.25, 2);
  add(154.5, 1);
  add(154.75, 0);
  add(155, 1);
  chord(156, 1, 3);
  add(157, 2);
  add(158, 1);
  chord(159, 0, 3);

  // [3악장] 파이널 4마디 빌드업 (160~176박, 175.5~176박 무음!)
  chord(160, 0, 2);
  add(160.5, 1);
  add(161, 2);
  add(161.5, 1);
  add(162, 3);
  add(162.25, 2);
  add(162.5, 1);
  add(162.75, 0);
  add(163, 1);
  add(164, 0);
  add(165, 2);
  add(166, 3);
  add(167, 1);
  chord(168, 1, 3);
  add(168.5, 0);
  add(169, 1);
  add(169.5, 2);
  add(170, 3);
  add(170.25, 2);
  add(170.5, 1);
  add(170.75, 0);
  add(171, 2);
  // 172~175박: 극한의 16분 비르투오소 폭타 -> 175.5박 완전 무음!
  add(172, 1);
  add(172.25, 2);
  add(172.5, 0);
  add(172.75, 1);
  add(173, 2);
  add(173.25, 3);
  add(173.5, 2);
  add(173.75, 1);
  add(174, 0);
  add(174.25, 1);
  add(174.5, 2);
  add(174.75, 3);
  chord(175, 0, 3);

  // [최종 악장] Dm -> Em (+2 반음 전조!) 최고 밀도 보스 폭타 (176~208박)
  addStormChart(176, true);

  // [코다 & 피날레] 성스러운 승천 + E장조 피카르디 종지 (208~240박)
  chord(208, 0, 3);
  add(209, 1);
  add(210, 2);
  add(211, 1);
  add(212, 0);
  add(213, 3);
  add(214, 2);
  add(215, 1);
  chord(216, 0, 2);
  add(217, 3);
  add(218, 1);
  add(218.5, 2);
  add(219, 3);
  add(220, 3);
  add(220.5, 2);
  add(221, 1);
  add(221.5, 0);
  chord(222, 0, 3, 1.25);

  chord(224, 1, 3);
  add(224.5, 2);
  add(225, 3);
  add(225.5, 2);
  add(226, 1);
  add(226.5, 2);
  add(227, 3);
  chord(228, 0, 3);
  add(229, 2);
  add(230, 1);
  add(231, 3);
  // 피날레 16분 대단원 계단!
  add(232, 3);
  add(232.25, 2);
  add(232.5, 1);
  add(232.75, 0);
  add(233, 0);
  add(233.25, 1);
  add(233.5, 2);
  add(233.75, 3);
  chord(234, 0, 2);
  chord(235, 1, 3);
  chord(236, 0, 3, 3.0);

  return notes;
}

// 멜로디 음정 도약과 롱노트 릴리즈 여유(0.25박)를 반영한 레인 다양화
function diversifyNoteLanes(rawNotes, melodyEvents) {
  const noteSemitones = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const toMidi = (noteName) => {
    if (!noteName || typeof noteName !== 'string') return null;
    const match = /^([A-G])([#b]?)(-?\d)$/.exec(noteName.trim());
    if (!match) return null;
    let semi = noteSemitones[match[1]];
    if (match[2] === '#') semi += 1;
    else if (match[2] === 'b') semi -= 1;
    return (Number(match[3]) + 1) * 12 + semi;
  };

  const releaseGap = 0.25;
  const eps = 1e-6;
  const melodyByBeat = new Map();
  for (const ev of melodyEvents) {
    if (!ev || typeof ev.beat !== 'number' || !ev.note) continue;
    const key = ev.beat.toFixed(4);
    if (!melodyByBeat.has(key)) {
      melodyByBeat.set(key, ev.note);
    }
  }

  const groups = [];
  const groupByBeat = new Map();
  rawNotes.forEach((note, idx) => {
    const key = note.beat.toFixed(4);
    let grp = groupByBeat.get(key);
    if (!grp) {
      grp = { beat: note.beat, key, items: [] };
      groupByBeat.set(key, grp);
      groups.push(grp);
    }
    grp.items.push({ note, idx });
  });
  groups.sort((a, b) => a.beat - b.beat);

  const chordPairs = [
    [0, 2],
    [1, 3],
    [0, 3],
    [0, 2],
    [1, 3],
    [0, 1],
    [2, 3],
    [1, 2],
  ];

  const holdEndByLane = [-Infinity, -Infinity, -Infinity, -Infinity];
  const result = rawNotes.map((note) => ({ ...note }));
  let prevLane = null;
  let prev2Lane = null;
  let prevMidi = null;
  let prevBeat = -Infinity;
  let repeatCount = 0;
  let consecutiveStep1 = 0;
  let chordPairIdx = 0;
  let lastChordKey = '';
  let lastDir = 1;

  for (let gi = 0; gi < groups.length; gi += 1) {
    const grp = groups[gi];
    const midi = toMidi(melodyByBeat.get(grp.key));
    const freeLanes = [];
    for (let l = 0; l < 4; l += 1) {
      if (grp.beat >= holdEndByLane[l] + releaseGap - eps) {
        freeLanes.push(l);
      }
    }

    if (grp.items.length === 1) {
      const { note, idx } = grp.items[0];
      const beatGap = grp.beat - prevBeat;
      let lane;

      if (freeLanes.length === 0) {
        let bestLane = 0;
        for (let l = 1; l < 4; l += 1) {
          if (holdEndByLane[l] < holdEndByLane[bestLane]) bestLane = l;
        }
        lane = bestLane;
      } else if (prevLane === null) {
        const initTarget = midi !== null ? Math.max(0, Math.min(3, Math.floor((midi - 60) / 5))) : 1;
        lane = freeLanes.includes(initTarget) ? initTarget : freeLanes[0];
      } else {
        const delta = midi !== null && prevMidi !== null ? midi - prevMidi : 0;
        const absDelta = Math.abs(delta);
        const dir = delta > 0 ? 1 : delta < 0 ? -1 : lastDir;
        if (delta !== 0) lastDir = dir;

        const maxRepeat = 6 <= 2 && beatGap < 0.75 ? 2 : 3;
        let preferredDist = 1;
        let desiredCandidates = [];
        const wouldPingPong = (cand) => (
          prev2Lane !== null
          && cand === prev2Lane
          && Math.abs(prevLane - prev2Lane) === 1
        );

        if (absDelta === 0 && midi !== null && prevMidi !== null) {
          if (repeatCount < maxRepeat && freeLanes.includes(prevLane)) {
            desiredCandidates = [prevLane];
          } else {
            preferredDist = 2;
            desiredCandidates = [
              prevLane + 2 * dir,
              prevLane - 2 * dir,
              prevLane + dir,
              prevLane - dir,
              3 - prevLane,
            ];
          }
        } else if (absDelta <= 2) {
          const targetStep1 = prevLane + dir;
          const breakMonotony = consecutiveStep1 >= 3 || wouldPingPong(targetStep1);
          if (breakMonotony) {
            preferredDist = 2;
            desiredCandidates = [
              prevLane + 2 * dir,
              prevLane - 2 * dir,
              prevLane + 3 * dir,
              prevLane - 3 * dir,
              prevLane + dir,
              prevLane - dir,
            ];
          } else {
            desiredCandidates = [
              targetStep1,
              prevLane - dir,
              prevLane + 2 * dir,
              prevLane - 2 * dir,
            ];
          }
        } else if (absDelta <= 5) {
          const preferTwo = absDelta >= 5 || (absDelta === 4 && gi % 2 === 0) || (absDelta === 3 && gi % 3 === 0);
          if (preferTwo) {
            preferredDist = 2;
            desiredCandidates = [
              prevLane + 2 * dir,
              prevLane - 2 * dir,
              prevLane + 3 * dir,
              prevLane - 3 * dir,
              prevLane + dir,
              prevLane - dir,
            ];
          } else {
            desiredCandidates = [
              prevLane + dir,
              prevLane + 2 * dir,
              prevLane - dir,
              prevLane - 2 * dir,
            ];
          }
        } else {
          const canJump3 = prevLane === 0 || prevLane === 3;
          const preferThree = canJump3 && absDelta >= 6;
          preferredDist = preferThree ? 3 : 2;
          if (preferThree) {
            desiredCandidates = [
              prevLane === 0 ? 3 : 0,
              prevLane + 2 * dir,
              prevLane - 2 * dir,
              prevLane + dir,
              prevLane - dir,
            ];
          } else {
            desiredCandidates = [
              prevLane + 2 * dir,
              prevLane - 2 * dir,
              prevLane === 0 ? 3 : prevLane === 3 ? 0 : prevLane + 2 * dir,
              prevLane + dir,
              prevLane - dir,
            ];
          }
        }

        lane = null;
        for (const cand of desiredCandidates) {
          if (cand >= 0 && cand <= 3 && freeLanes.includes(cand)) {
            lane = cand;
            break;
          }
        }
        if (lane === null) {
          lane = freeLanes.slice().sort((a, b) => {
            const da = Math.abs(Math.abs(a - prevLane) - preferredDist);
            const db = Math.abs(Math.abs(b - prevLane) - preferredDist);
            return da - db;
          })[0];
        }
      }

      if (prevLane !== null) {
        const moved = Math.abs(lane - prevLane);
        if (moved === 0) {
          repeatCount += 1;
          consecutiveStep1 = 0;
        } else {
          repeatCount = 1;
          consecutiveStep1 = moved === 1 ? consecutiveStep1 + 1 : 0;
        }
      } else {
        repeatCount = 1;
        consecutiveStep1 = 0;
      }

      result[idx].lane = lane;
      if (typeof note.length === 'number' && note.length > 0) {
        holdEndByLane[lane] = grp.beat + note.length;
      }
      prev2Lane = prevLane;
      prevLane = lane;
      if (midi !== null) prevMidi = midi;
      prevBeat = grp.beat;
    } else {
      const pairPool = [];
      for (let k = 0; k < chordPairs.length; k += 1) {
        const pair = chordPairs[(chordPairIdx + k) % chordPairs.length];
        if (freeLanes.includes(pair[0]) && freeLanes.includes(pair[1])) {
          pairPool.push(pair);
        }
      }
      let chosen = pairPool.find((pair) => `${pair[0]}-${pair[1]}` !== lastChordKey) || pairPool[0];
      if (!chosen) {
        if (freeLanes.length >= 2) {
          chosen = [freeLanes[0], freeLanes[freeLanes.length - 1]];
        } else {
          const sorted = [0, 1, 2, 3].sort((a, b) => holdEndByLane[a] - holdEndByLane[b]);
          chosen = [sorted[0], sorted[1]].sort((a, b) => a - b);
        }
      }
      chordPairIdx = (chordPairIdx + 1) % chordPairs.length;
      lastChordKey = `${chosen[0]}-${chosen[1]}`;

      grp.items.forEach(({ note, idx }, j) => {
        const lane = chosen[j % chosen.length];
        result[idx].lane = lane;
        if (typeof note.length === 'number' && note.length > 0) {
          holdEndByLane[lane] = grp.beat + note.length;
        }
      });
      prev2Lane = null;
      prevLane = gi % 2 === 0 ? chosen[0] : chosen[1];
      if (midi !== null) prevMidi = midi;
      prevBeat = grp.beat;
      repeatCount = 0;
      consecutiveStep1 = 0;
    }
  }

  return result;
}

const NOTES = diversifyNoteLanes(buildNotes(), MELODY_EVENTS);

function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const item = PROGRESSION[Math.min(bar, PROGRESSION.length - 1)] || PROGRESSION[0];
  const chord = getChord(item.chord, item.transpose);
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F5';
}

function attachKeySounds(rawNotes, melodyEvents) {
  const melodyByBeat = new Map();
  melodyEvents.forEach((ev, index) => {
    const list = melodyByBeat.get(ev.beat);
    if (list) {
      list.push({ ev, index });
    } else {
      melodyByBeat.set(ev.beat, [{ ev, index }]);
    }
  });

  const usedMelodyIndices = new Set();
  const consumedCountByBeat = new Map();

  const notesWithSound = rawNotes.map((note) => {
    const candidates = melodyByBeat.get(note.beat) || [];
    const usedCount = consumedCountByBeat.get(note.beat) || 0;
    const isHold = typeof note.length === 'number' && note.length > 0;
    const bar = Math.floor(note.beat / 4);
    const prog = PROGRESSION[Math.min(bar, PROGRESSION.length - 1)] || PROGRESSION[0];
    const fallbackInst = getSectionInstrument(prog.section);
    let sound;

    if (usedCount < candidates.length) {
      const { ev, index } = candidates[usedCount];
      usedMelodyIndices.add(index);
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: ev.note,
        instrument: ev.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : ev.duration,
        gain: Math.min(0.42, (ev.gain || 0.32) * 1.22),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.32) * 1.12),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: fallbackInst,
        durationBeat: isHold ? note.length : 0.5,
        gain: 0.34,
      };
    }

    return {
      ...note,
      sound,
    };
  });

  return { notesWithSound, usedMelodyIndices };
}

const {
  notesWithSound: NOTES_WITH_SOUND,
  usedMelodyIndices: USED_MELODY_INDICES,
} = attachKeySounds(NOTES, MELODY_EVENTS);

export const celestialConcerto = {
  id: 'celestial-concerto',
  title: '천상의 협주곡',
  subtitle: 'Celestial Concerto',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '협주곡 최종악장',
  bpm: BPM,
  difficulty: '어려움',
  level: 6,
  durationSec: DURATION_SEC,
  accentColor: '#d8b4fe',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
