// 하이퍼 유로비트 - 156 BPM 초고속 유로비트 오리지널 곡 및 4키 채보 (어려움 Lv.5)

const BPM = 156;
const DURATION_SEC = 103;
const KEY_INSTRUMENT = 'synthBrass';
const PREVIEW_START_BEAT = 184;

const AUDIO_PROFILE = {
  reverbReturn: 0.16,
  lowShelfGainDb: 5.0,
  highShelfGainDb: 3.2,
  compThreshold: -8,
  drumKit: 'edm909',
  hitSoundStyle: 'edm',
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

// 기본 코드 구성음 (Dm 유로비트 진행)
const BASE_CHORDS = {
  Dm: {
    bassLow: 'D2',
    bassHigh: 'D3',
    power: ['D3', 'A3', 'D4'],
    pad: ['D3', 'F3', 'A3', 'D4'],
    arp: ['D4', 'F4', 'A4', 'D5'],
  },
  Bb: {
    bassLow: 'Bb1',
    bassHigh: 'Bb2',
    power: ['Bb2', 'F3', 'Bb3'],
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    arp: ['Bb3', 'D4', 'F4', 'Bb4'],
  },
  C: {
    bassLow: 'C2',
    bassHigh: 'C3',
    power: ['C3', 'G3', 'C4'],
    pad: ['C3', 'E3', 'G3', 'C4'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
  Am: {
    bassLow: 'A1',
    bassHigh: 'A2',
    power: ['A2', 'E3', 'A3'],
    pad: ['A2', 'C3', 'E3', 'A3'],
    arp: ['A3', 'C4', 'E4', 'A4'],
  },
  A7: {
    bassLow: 'A1',
    bassHigh: 'A2',
    power: ['A2', 'E3', 'G3'],
    pad: ['A2', 'C#3', 'E3', 'G3'],
    arp: ['A3', 'C#4', 'E4', 'G4'],
  },
  F: {
    bassLow: 'F2',
    bassHigh: 'F3',
    power: ['F3', 'C4', 'F4'],
    pad: ['F3', 'A3', 'C4', 'F4'],
    arp: ['F4', 'A4', 'C5', 'F5'],
  },
  Gm: {
    bassLow: 'G1',
    bassHigh: 'G2',
    power: ['G2', 'D3', 'G3'],
    pad: ['G2', 'Bb2', 'D3', 'G3'],
    arp: ['G3', 'Bb3', 'D4', 'G4'],
  },
};

function getChord(name, transpose = 0) {
  const base = BASE_CHORDS[name] || BASE_CHORDS.Dm;
  if (transpose === 0) return base;
  return {
    bassLow: transposeNote(base.bassLow, transpose),
    bassHigh: transposeNote(base.bassHigh, transpose),
    power: base.power.map((n) => transposeNote(n, transpose)),
    pad: base.pad.map((n) => transposeNote(n, transpose)),
    arp: base.arp.map((n) => transposeNote(n, transpose)),
  };
}

// 마디별 코드 진행 (총 66마디 = 264박, 약 101.5초 + 엔딩 여운 = 103초)
// 마디 48부터 Dm -> Em (+2 반음 전조!)
const PROGRESSION = [
  // 인트로 신스브라스 리프 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'introOpen', crash: true, transpose: 0 },
  { bar: 1, chord: 'C', section: 'introOpen', transpose: 0 },
  { bar: 2, chord: 'Bb', section: 'introRiff', crash: true, transpose: 0 },
  { bar: 3, chord: 'A7', section: 'introRiff', transpose: 0 },
  // 1절 A 파트 (마디 4~11, 16~48박)
  { bar: 4, chord: 'Dm', section: 'verseA', crash: true, transpose: 0 },
  { bar: 5, chord: 'Bb', section: 'verseA', transpose: 0 },
  { bar: 6, chord: 'C', section: 'verseA', transpose: 0 },
  { bar: 7, chord: 'Am', section: 'verseA', transpose: 0 },
  { bar: 8, chord: 'Dm', section: 'verseB', transpose: 0 },
  { bar: 9, chord: 'Bb', section: 'verseB', transpose: 0 },
  { bar: 10, chord: 'C', section: 'verseB', transpose: 0 },
  { bar: 11, chord: 'A7', section: 'verseB', transpose: 0 },
  // 1차 프리코러스 빌드업 (마디 12~15, 48~64박, 마지막 1박 완전 무음!)
  { bar: 12, chord: 'Bb', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 13, chord: 'C', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 14, chord: 'Dm', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 15, chord: 'A7', section: 'buildup1', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 1차 유로비트 사비 (마디 16~27, 64~112박)
  { bar: 16, chord: 'Dm', section: 'sabi1', crash: true, transpose: 0 },
  { bar: 17, chord: 'Bb', section: 'sabi1', transpose: 0 },
  { bar: 18, chord: 'C', section: 'sabi1', transpose: 0 },
  { bar: 19, chord: 'F', section: 'sabi1', transpose: 0 },
  { bar: 20, chord: 'Gm', section: 'sabi1', crash: true, transpose: 0 },
  { bar: 21, chord: 'Dm', section: 'sabi1', transpose: 0 },
  { bar: 22, chord: 'Bb', section: 'sabi1', transpose: 0 },
  { bar: 23, chord: 'A7', section: 'sabi1', transpose: 0 },
  { bar: 24, chord: 'Bb', section: 'sabi1', crash: true, transpose: 0 },
  { bar: 25, chord: 'C', section: 'sabi1', transpose: 0 },
  { bar: 26, chord: 'Am', section: 'sabi1', transpose: 0 },
  { bar: 27, chord: 'Dm', section: 'sabi1', transpose: 0 },
  // 브릿지: 오버드라이브 일렉기타(rockGuitar) 솔로 (마디 28~35, 112~144박)
  { bar: 28, chord: 'Gm', section: 'guitarSoloA', crash: true, transpose: 0 },
  { bar: 29, chord: 'A7', section: 'guitarSoloA', transpose: 0 },
  { bar: 30, chord: 'Dm', section: 'guitarSoloA', transpose: 0 },
  { bar: 31, chord: 'Bb', section: 'guitarSoloA', transpose: 0 },
  { bar: 32, chord: 'Gm', section: 'guitarSoloB', crash: true, transpose: 0 },
  { bar: 33, chord: 'Dm', section: 'guitarSoloB', transpose: 0 },
  { bar: 34, chord: 'Bb', section: 'guitarSoloB', transpose: 0 },
  { bar: 35, chord: 'A7', section: 'guitarSoloB', fill: true, transpose: 0 },
  // 2절 고속 질주 변주 (마디 36~43, 144~176박)
  { bar: 36, chord: 'Dm', section: 'verse2A', crash: true, transpose: 0 },
  { bar: 37, chord: 'Bb', section: 'verse2A', transpose: 0 },
  { bar: 38, chord: 'C', section: 'verse2A', transpose: 0 },
  { bar: 39, chord: 'Am', section: 'verse2A', transpose: 0 },
  { bar: 40, chord: 'Dm', section: 'verse2B', transpose: 0 },
  { bar: 41, chord: 'Bb', section: 'verse2B', transpose: 0 },
  { bar: 42, chord: 'C', section: 'verse2B', transpose: 0 },
  { bar: 43, chord: 'A7', section: 'verse2B', transpose: 0 },
  // 파이널 4마디 빌드업 (마디 44~47, 176~192박, 신스브라스 컷팅 + 1박 무음!)
  { bar: 44, chord: 'Bb', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 45, chord: 'C', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 46, chord: 'Dm', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 47, chord: 'A7', section: 'buildup2', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 파이널 유로비트 사비 - Dm -> Em (+2 반음 전조 대폭주! 마디 48~59, 192~240박)
  { bar: 48, chord: 'Dm', section: 'finalSabi', crash: true, transpose: 2 },
  { bar: 49, chord: 'Bb', section: 'finalSabi', transpose: 2 },
  { bar: 50, chord: 'C', section: 'finalSabi', transpose: 2 },
  { bar: 51, chord: 'F', section: 'finalSabi', transpose: 2 },
  { bar: 52, chord: 'Gm', section: 'finalSabi', crash: true, transpose: 2 },
  { bar: 53, chord: 'Dm', section: 'finalSabi', transpose: 2 },
  { bar: 54, chord: 'Bb', section: 'finalSabi', transpose: 2 },
  { bar: 55, chord: 'A7', section: 'finalSabi', transpose: 2 },
  { bar: 56, chord: 'Bb', section: 'finalSabi', crash: true, transpose: 2 },
  { bar: 57, chord: 'C', section: 'finalSabi', transpose: 2 },
  { bar: 58, chord: 'Am', section: 'finalSabi', transpose: 2 },
  { bar: 59, chord: 'Dm', section: 'finalSabi', transpose: 2 },
  // 파이널 하이퍼 드롭 & 피니시 (마디 60~65, 240~264박, Em 전조 유지)
  { bar: 60, chord: 'Gm', section: 'outro', crash: true, transpose: 2 },
  { bar: 61, chord: 'A7', section: 'outro', transpose: 2 },
  { bar: 62, chord: 'Bb', section: 'outro', transpose: 2 },
  { bar: 63, chord: 'C', section: 'outro', transpose: 2 },
  { bar: 64, chord: 'Dm', section: 'outro', fill: true, transpose: 2 },
  { bar: 65, chord: 'Dm', section: 'ending', crash: true, transpose: 2 },
];

function getSectionInstrument(section) {
  if (section === 'guitarSoloA' || section === 'guitarSoloB') return 'rockGuitar';
  if (section === 'verseA' || section === 'verseB' || section === 'verse2A' || section === 'verse2B') {
    return 'supersaw';
  }
  return 'synthBrass';
}

// 유로비트 메인 멜로디 이벤트 생성
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat, duration, note, instrument, gain });
  };

  // 인트로 신스브라스 리프 (0~16박)
  push(0, 0.45, 'D4', 'synthBrass', 0.32);
  push(0.5, 0.45, 'F4', 'synthBrass', 0.32);
  push(1, 0.45, 'A4', 'synthBrass', 0.34);
  push(2, 1.4, 'D5', 'synthBrass', 0.36);
  push(4, 0.7, 'C5', 'synthBrass', 0.34);
  push(5, 0.7, 'G4', 'synthBrass', 0.34);
  push(6, 1.4, 'E4', 'synthBrass', 0.36);

  push(8, 0.45, 'F4', 'synthBrass', 0.34);
  push(8.5, 0.45, 'G4', 'synthBrass', 0.34);
  push(9, 0.45, 'A4', 'synthBrass', 0.36);
  push(9.5, 0.45, 'Bb4', 'synthBrass', 0.36);
  push(10, 0.45, 'A4', 'synthBrass', 0.34);
  push(10.5, 0.45, 'G4', 'synthBrass', 0.34);
  push(11, 0.45, 'F4', 'synthBrass', 0.34);
  push(11.5, 0.45, 'D4', 'synthBrass', 0.32);
  push(12, 0.45, 'E4', 'synthBrass', 0.34);
  push(12.5, 0.45, 'G4', 'synthBrass', 0.34);
  push(13, 0.45, 'A4', 'synthBrass', 0.36);
  push(13.5, 0.45, 'C#5', 'synthBrass', 0.36);
  push(14, 1.5, 'E5', 'synthBrass', 0.38);

  // 1절 A 파트 (16~48박): 시원한 슈퍼소우 보컬 멜로디
  push(16, 0.75, 'D4', 'supersaw', 0.32);
  push(17, 0.45, 'F4', 'supersaw', 0.32);
  push(17.5, 0.45, 'A4', 'supersaw', 0.34);
  push(18, 0.75, 'G4', 'supersaw', 0.32);
  push(19, 0.45, 'F4', 'supersaw', 0.32);
  push(19.5, 0.45, 'E4', 'supersaw', 0.3);
  push(20, 0.75, 'D4', 'supersaw', 0.32);
  push(21, 0.45, 'F4', 'supersaw', 0.32);
  push(21.5, 0.45, 'G4', 'supersaw', 0.32);
  push(22, 1.2, 'F4', 'supersaw', 0.34);
  push(24, 0.75, 'E4', 'supersaw', 0.32);
  push(25, 0.45, 'G4', 'supersaw', 0.32);
  push(25.5, 0.45, 'C5', 'supersaw', 0.34);
  push(26, 0.75, 'G4', 'supersaw', 0.32);
  push(27, 0.45, 'A4', 'supersaw', 0.34);
  push(27.5, 0.45, 'G4', 'supersaw', 0.32);
  push(28, 0.75, 'A4', 'supersaw', 0.34);
  push(29, 0.75, 'G4', 'supersaw', 0.32);
  push(30, 1.2, 'E4', 'supersaw', 0.34);

  push(32, 0.75, 'A4', 'supersaw', 0.34);
  push(33, 0.45, 'G4', 'supersaw', 0.32);
  push(33.5, 0.45, 'F4', 'supersaw', 0.32);
  push(34, 0.45, 'D4', 'supersaw', 0.32);
  push(34.5, 0.45, 'F4', 'supersaw', 0.32);
  push(35, 0.75, 'A4', 'supersaw', 0.34);
  push(36, 0.75, 'Bb4', 'supersaw', 0.34);
  push(37, 0.45, 'A4', 'supersaw', 0.32);
  push(37.5, 0.45, 'G4', 'supersaw', 0.32);
  push(38, 1.2, 'F4', 'supersaw', 0.34);
  push(40, 0.45, 'G4', 'supersaw', 0.32);
  push(40.5, 0.45, 'A4', 'supersaw', 0.34);
  push(41, 0.45, 'G4', 'supersaw', 0.32);
  push(41.5, 0.45, 'E4', 'supersaw', 0.32);
  push(42, 0.75, 'C4', 'supersaw', 0.32);
  push(43, 0.45, 'E4', 'supersaw', 0.32);
  push(43.5, 0.45, 'G4', 'supersaw', 0.34);
  push(44, 0.75, 'A4', 'synthBrass', 0.36);
  push(45, 0.75, 'G4', 'synthBrass', 0.34);
  push(46, 1.2, 'E4', 'synthBrass', 0.36);

  // 1차 빌드업 (48~64박, 63~64박 완전 무음!)
  const addBuildup = (baseBeat, isFinal) => {
    const g = isFinal ? 0.38 : 0.34;
    push(baseBeat + 0, 0.75, 'F4', 'supersaw', g);
    push(baseBeat + 1, 0.75, 'G4', 'supersaw', g);
    push(baseBeat + 2, 0.45, 'A4', 'supersaw', g);
    push(baseBeat + 2.5, 0.45, 'Bb4', 'supersaw', g);
    push(baseBeat + 3, 0.75, 'A4', 'supersaw', g);
    push(baseBeat + 4, 0.75, 'G4', 'supersaw', g);
    push(baseBeat + 5, 0.75, 'A4', 'supersaw', g);
    push(baseBeat + 6, 0.75, 'C5', 'synthBrass', g + 0.02);
    push(baseBeat + 7, 0.75, 'D5', 'synthBrass', g + 0.02);
    // 8~11.5: 8분음표 신스브라스 컷팅 가속
    push(baseBeat + 8, 0.45, 'D5', 'synthBrass', g + 0.02);
    push(baseBeat + 8.5, 0.45, 'C5', 'synthBrass', g);
    push(baseBeat + 9, 0.45, 'A4', 'synthBrass', g);
    push(baseBeat + 9.5, 0.45, 'C5', 'synthBrass', g + 0.02);
    push(baseBeat + 10, 0.45, 'D5', 'synthBrass', g + 0.02);
    push(baseBeat + 10.5, 0.45, 'E5', 'synthBrass', g + 0.04);
    push(baseBeat + 11, 0.45, 'D5', 'synthBrass', g + 0.02);
    push(baseBeat + 11.5, 0.45, 'C5', 'synthBrass', g + 0.02);
    // 12~14.75: 신스브라스 컷팅 -> 15~16박 완전 무음!
    push(baseBeat + 12, 0.24, 'E4', 'synthBrass', g + 0.02);
    push(baseBeat + 12.25, 0.24, 'G4', 'synthBrass', g + 0.02);
    push(baseBeat + 12.5, 0.24, 'A4', 'synthBrass', g + 0.04);
    push(baseBeat + 12.75, 0.24, 'C#5', 'synthBrass', g + 0.04);
    push(baseBeat + 13, 0.45, 'E5', 'synthBrass', g + 0.04);
    push(baseBeat + 13.5, 0.45, 'C#5', 'synthBrass', g + 0.04);
    push(baseBeat + 14, 0.45, 'E5', 'synthBrass', g + 0.06);
    push(baseBeat + 14.5, 0.4, 'G5', 'synthBrass', g + 0.06);
  };

  addBuildup(48, false);

  // 유로비트 사비 프레이즈 빌더 (12마디 = 48박, 파이널은 +2 반음 전조 + 옥타브 더블링!)
  const addSabiPhrase = (baseBeat, transpose, isFinal) => {
    const t = (n) => transposeNote(n, transpose);
    const g = isFinal ? 0.38 : 0.35;

    const addHit = (off, dur, note, inst = 'synthBrass', scale = 1, doubleOct = false) => {
      push(baseBeat + off, dur, t(note), inst, Math.min(0.42, g * scale));
      if (doubleOct) {
        push(baseBeat + off, dur, t(transposeNote(note, -12)), 'supersaw', Math.min(0.34, g * 0.8));
      }
    };

    // 마디 0 (Dm / Em)
    addHit(0, 0.7, 'D5', 'synthBrass', 1.08, true);
    addHit(1, 0.45, 'C5', 'synthBrass', 1.0);
    addHit(1.5, 0.45, 'D5', 'synthBrass', 1.04);
    addHit(2, 0.45, 'A4', 'synthBrass', 1.0);
    addHit(2.5, 0.45, 'G4', 'synthBrass', 0.98);
    addHit(3, 0.45, 'F4', 'synthBrass', 0.98);
    addHit(3.5, 0.45, 'D4', 'synthBrass', 0.96);

    // 마디 1 (Bb / C)
    addHit(4, 0.45, 'F4', 'synthBrass', 1.0);
    addHit(4.5, 0.45, 'G4', 'synthBrass', 1.0);
    addHit(5, 0.7, 'Bb4', 'synthBrass', 1.04);
    addHit(6, 0.7, 'A4', 'synthBrass', 1.04);
    addHit(7, 0.45, 'G4', 'synthBrass', 1.0);
    addHit(7.5, 0.45, 'A4', 'synthBrass', 1.02);

    // 마디 2 (C / D)
    addHit(8, 0.7, 'C5', 'synthBrass', 1.08, true);
    addHit(9, 0.45, 'Bb4', 'synthBrass', 1.0);
    addHit(9.5, 0.45, 'C5', 'synthBrass', 1.04);
    addHit(10, 0.45, 'G4', 'synthBrass', 1.0);
    addHit(10.5, 0.45, 'A4', 'synthBrass', 1.0);
    addHit(11, 0.45, 'G4', 'synthBrass', 0.98);
    addHit(11.5, 0.45, 'E4', 'synthBrass', 0.96);

    // 마디 3 (F / G)
    addHit(12, 0.7, 'F4', 'synthBrass', 1.02);
    addHit(13, 0.45, 'A4', 'synthBrass', 1.04);
    addHit(13.5, 0.45, 'C5', 'synthBrass', 1.06);
    addHit(14, 1.2, 'D5', 'synthBrass', 1.08, isFinal);

    // 마디 4 (Gm / Am)
    addHit(16, 0.7, 'Bb4', 'synthBrass', 1.08, true);
    addHit(17, 0.45, 'A4', 'synthBrass', 1.0);
    addHit(17.5, 0.45, 'G4', 'synthBrass', 1.0);
    addHit(18, 0.45, 'F4', 'synthBrass', 0.98);
    addHit(18.5, 0.45, 'D4', 'synthBrass', 0.96);
    addHit(19, 0.45, 'F4', 'synthBrass', 1.0);
    addHit(19.5, 0.45, 'G4', 'synthBrass', 1.02);

    // 마디 5 (Dm / Em)
    addHit(20, 0.45, 'A4', 'synthBrass', 1.04, isFinal);
    addHit(20.5, 0.45, 'G4', 'synthBrass', 1.0);
    addHit(21, 0.7, 'F4', 'synthBrass', 1.02);
    addHit(22, 1.2, 'D4', 'synthBrass', 1.04);

    // 마디 6 (Bb / C)
    addHit(24, 0.45, 'F4', 'synthBrass', 1.02);
    addHit(24.5, 0.45, 'G4', 'synthBrass', 1.02);
    addHit(25, 0.45, 'Bb4', 'synthBrass', 1.04);
    addHit(25.5, 0.45, 'A4', 'synthBrass', 1.02);
    addHit(26, 0.7, 'G4', 'synthBrass', 1.02);
    addHit(27, 0.7, 'F4', 'synthBrass', 1.0);

    // 마디 7 (A7 / B7)
    addHit(28, 0.7, 'E4', 'synthBrass', 1.04);
    addHit(29, 0.7, 'G4', 'synthBrass', 1.04);
    addHit(30, 0.7, 'A4', 'synthBrass', 1.08, true);
    addHit(31, 0.45, 'C#5', 'synthBrass', 1.08);
    addHit(31.5, 0.45, 'E5', 'synthBrass', 1.1);

    // 마디 8 (Bb / C) - 사비 2차 절정!
    addHit(32, 0.7, 'D5', 'supersaw', 1.1, true);
    addHit(33, 0.45, 'C5', 'supersaw', 1.04);
    addHit(33.5, 0.45, 'Bb4', 'supersaw', 1.04);
    addHit(34, 0.45, 'A4', 'supersaw', 1.02);
    addHit(34.5, 0.45, 'Bb4', 'supersaw', 1.02);
    addHit(35, 0.45, 'C5', 'supersaw', 1.04);
    addHit(35.5, 0.45, 'D5', 'supersaw', 1.08);

    // 마디 9 (C / D)
    addHit(36, 0.45, 'C5', 'supersaw', 1.06, isFinal);
    addHit(36.5, 0.45, 'A4', 'supersaw', 1.02);
    addHit(37, 0.7, 'G4', 'supersaw', 1.02);
    addHit(38, 1.2, 'E4', 'supersaw', 1.04);

    // 마디 10 (Am / Bm)
    addHit(40, 0.45, 'A4', 'supersaw', 1.04);
    addHit(40.5, 0.45, 'C5', 'supersaw', 1.06);
    addHit(41, 0.7, 'B4', 'supersaw', 1.04);
    addHit(42, 0.45, 'A4', 'supersaw', 1.02);
    addHit(42.5, 0.45, 'G4', 'supersaw', 1.0);
    addHit(43, 0.7, 'A4', 'supersaw', 1.04);

    // 마디 11 (Dm / Em)
    addHit(44, 0.7, 'D5', 'synthBrass', 1.1, true);
    addHit(45, 0.45, 'A4', 'synthBrass', 1.04);
    addHit(45.5, 0.45, 'C5', 'synthBrass', 1.06);
    addHit(46, 1.2, 'D5', 'synthBrass', 1.1, true);
  };

  // 1차 사비 (64~112박, Dm)
  addSabiPhrase(64, 0, false);

  // 브릿지: 오버드라이브 기타(rockGuitar) 솔로 (112~144박)
  push(112, 1.5, 'Bb4', 'rockGuitar', 0.34);
  push(114, 0.9, 'A4', 'rockGuitar', 0.32);
  push(115, 0.9, 'G4', 'rockGuitar', 0.32);
  push(116, 1.5, 'A4', 'rockGuitar', 0.34);
  push(118, 1.5, 'C#4', 'rockGuitar', 0.34);
  // 기타 속주 시작 (120~128박)
  push(120, 0.45, 'D4', 'rockGuitar', 0.34);
  push(120.5, 0.45, 'F4', 'rockGuitar', 0.34);
  push(121, 0.45, 'A4', 'rockGuitar', 0.36);
  push(121.5, 0.45, 'D5', 'rockGuitar', 0.38);
  push(122, 0.45, 'C5', 'rockGuitar', 0.36);
  push(122.5, 0.45, 'A4', 'rockGuitar', 0.34);
  push(123, 0.75, 'F4', 'rockGuitar', 0.34);
  push(124, 0.45, 'Bb4', 'rockGuitar', 0.36);
  push(124.5, 0.45, 'A4', 'rockGuitar', 0.34);
  push(125, 0.45, 'G4', 'rockGuitar', 0.34);
  push(125.5, 0.45, 'F4', 'rockGuitar', 0.34);
  push(126, 1.2, 'D4', 'rockGuitar', 0.36);
  // 기타 솔로 절정 (128~144박)
  push(128, 0.75, 'Bb4', 'rockGuitar', 0.36);
  push(129, 0.45, 'A4', 'rockGuitar', 0.34);
  push(129.5, 0.45, 'G4', 'rockGuitar', 0.34);
  push(130, 0.75, 'G4', 'rockGuitar', 0.34);
  push(131, 0.75, 'F4', 'rockGuitar', 0.34);
  push(132, 0.75, 'A4', 'rockGuitar', 0.36);
  push(133, 0.45, 'F4', 'rockGuitar', 0.34);
  push(133.5, 0.45, 'D4', 'rockGuitar', 0.34);
  push(134, 1.2, 'F4', 'rockGuitar', 0.36);
  push(136, 0.75, 'G4', 'rockGuitar', 0.36);
  push(137, 0.75, 'F4', 'rockGuitar', 0.34);
  push(138, 0.75, 'D4', 'rockGuitar', 0.34);
  push(139, 0.75, 'G4', 'rockGuitar', 0.36);
  push(140, 0.45, 'A4', 'rockGuitar', 0.36);
  push(140.5, 0.45, 'C#5', 'rockGuitar', 0.38);
  push(141, 0.45, 'E5', 'rockGuitar', 0.38);
  push(141.5, 0.45, 'G5', 'rockGuitar', 0.4);
  push(142, 1.5, 'A5', 'rockGuitar', 0.4);

  // 2절 고속 질주 변주 (144~176박)
  push(144, 0.75, 'D4', 'supersaw', 0.34);
  push(145, 0.75, 'A4', 'supersaw', 0.34);
  push(146, 0.75, 'G4', 'supersaw', 0.34);
  push(147, 0.75, 'D4', 'supersaw', 0.32);
  push(148, 0.75, 'F4', 'supersaw', 0.34);
  push(149, 0.45, 'G4', 'supersaw', 0.34);
  push(149.5, 0.45, 'Bb4', 'supersaw', 0.36);
  push(150, 1.2, 'A4', 'supersaw', 0.36);
  push(152, 0.75, 'G4', 'supersaw', 0.34);
  push(153, 0.75, 'C5', 'supersaw', 0.36);
  push(154, 0.75, 'G4', 'supersaw', 0.34);
  push(155, 0.75, 'E4', 'supersaw', 0.32);
  push(156, 0.75, 'A4', 'supersaw', 0.36);
  push(157, 0.75, 'G4', 'supersaw', 0.34);
  push(158, 1.2, 'E4', 'supersaw', 0.36);

  push(160, 0.75, 'A4', 'supersaw', 0.36);
  push(161, 0.75, 'G4', 'supersaw', 0.34);
  push(162, 0.45, 'Bb4', 'supersaw', 0.36);
  push(162.5, 0.45, 'A4', 'supersaw', 0.34);
  push(163, 0.75, 'F4', 'supersaw', 0.34);
  push(164, 0.75, 'D4', 'supersaw', 0.34);
  push(165, 0.75, 'F4', 'supersaw', 0.34);
  push(166, 1.2, 'Bb4', 'supersaw', 0.36);
  push(168, 0.75, 'C5', 'supersaw', 0.36);
  push(169, 0.45, 'A4', 'supersaw', 0.34);
  push(169.5, 0.45, 'G4', 'supersaw', 0.34);
  push(170, 0.75, 'E4', 'supersaw', 0.34);
  push(171, 0.75, 'G4', 'supersaw', 0.34);
  push(172, 0.75, 'A4', 'synthBrass', 0.36);
  push(173, 0.75, 'G4', 'synthBrass', 0.36);
  push(174, 1.2, 'E4', 'synthBrass', 0.38);

  // 파이널 4마디 빌드업 (176~192박, 191~192박 완전 무음!)
  addBuildup(176, true);

  // 파이널 유로비트 사비 (192~240박, Dm -> Em +2 반음 전조 대폭주!)
  addSabiPhrase(192, 2, true);

  // 아웃트로 & 엔딩 (240~264박, Em 전조 유지)
  const tf = (n) => transposeNote(n, 2);
  push(240, 0.75, tf('Bb4'), 'synthBrass', 0.38);
  push(241, 0.45, tf('A4'), 'synthBrass', 0.36);
  push(241.5, 0.45, tf('G4'), 'synthBrass', 0.36);
  push(242, 0.75, tf('F4'), 'synthBrass', 0.36);
  push(243, 0.75, tf('G4'), 'synthBrass', 0.36);
  push(244, 0.75, tf('A4'), 'synthBrass', 0.38);
  push(245, 0.75, tf('G4'), 'synthBrass', 0.36);
  push(246, 1.2, tf('E4'), 'synthBrass', 0.38);
  push(248, 0.75, tf('F4'), 'synthBrass', 0.36);
  push(249, 0.75, tf('Bb4'), 'synthBrass', 0.38);
  push(250, 1.2, tf('A4'), 'synthBrass', 0.38);
  push(252, 0.75, tf('G4'), 'synthBrass', 0.38);
  push(253, 0.75, tf('C5'), 'synthBrass', 0.38);
  push(254, 1.2, tf('E5'), 'synthBrass', 0.4);
  push(256, 0.45, tf('D5'), 'synthBrass', 0.4);
  push(256.5, 0.45, tf('C5'), 'synthBrass', 0.38);
  push(257, 0.45, tf('A4'), 'synthBrass', 0.38);
  push(257.5, 0.45, tf('G4'), 'synthBrass', 0.38);
  push(258, 0.75, tf('F4'), 'synthBrass', 0.38);
  push(259, 0.75, tf('A4'), 'synthBrass', 0.4);
  push(260, 2.8, tf('D5'), 'synthBrass', 0.42);
  push(260, 2.8, tf('D4'), 'supersaw', 0.36);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 유로비트 반주 생성 (8/16분 옥타브 점핑 신스베이스, 4비트 킥, 클랩+스네어, 오프비트 오픈햇, 기타 파워코드, 라이저, 크래시)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = getChord(item.chord, item.transpose);
    const { section } = item;
    const isIntroOpen = section === 'introOpen';
    const isIntroRiff = section === 'introRiff';
    const isBuildup1 = section === 'buildup1';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isSabi1 = section === 'sabi1';
    const isFinal = section === 'finalSabi';
    const isSabi = isSabi1 || isFinal;
    const isGuitarA = section === 'guitarSoloA';
    const isGuitarB = section === 'guitarSoloB';
    const isOutro = section === 'outro';
    const isEnding = section === 'ending';

    // 크래시 심벌
    if (item.crash) {
      events.push({
        beat: startBeat,
        duration: 2.6,
        note: null,
        instrument: 'crash',
        gain: isFinal || isEnding ? 0.46 : 0.36,
      });
    }

    // 4마디 빌드업 시작 시 상승 라이저 (1박 무음 브레이크 직전까지 15박 상승!)
    if (isBuildup && item.buildupIdx === 0) {
      events.push({
        beat: startBeat,
        duration: 15.0,
        note: null,
        instrument: 'riser',
        gain: isBuildup2 ? 0.44 : 0.34,
      });
    }

    // 엔딩 마디
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.6, note, instrument: 'supersaw', gain: 0.15 });
      }
      for (const note of chord.power) {
        events.push({ beat: startBeat, duration: 3.2, note, instrument: 'rockGuitar', gain: 0.14 });
      }
      events.push({ beat: startBeat, duration: 3.4, note: chord.bassLow, instrument: 'synthBass', gain: 0.4 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.6 });
      continue;
    }

    const activeBeats = item.silenceLastBeat ? 3 : 4;

    // 1. 유로비트 신스 스트링 / 슈퍼소우 / 파이널 락기타 파워코드 패드
    if (isGuitarA) {
      // 기타 솔로 전반: 패드 최소화하여 솔로 부각
      events.push({ beat: startBeat, duration: 3.6, note: chord.pad[0], instrument: 'strings', gain: 0.08 });
    } else if (isFinal || isOutro) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'supersaw', gain: 0.12 });
      }
      for (const note of chord.power) {
        events.push({ beat: startBeat, duration: 1.8, note, instrument: 'rockGuitar', gain: 0.12 });
        events.push({ beat: startBeat + 2, duration: 1.8, note, instrument: 'rockGuitar', gain: 0.12 });
      }
    } else {
      for (const note of chord.pad) {
        events.push({
          beat: startBeat,
          duration: activeBeats - 0.1,
          note,
          instrument: isSabi ? 'supersaw' : 'strings',
          gain: isSabi ? 0.11 : 0.09,
        });
      }
    }

    // 2. 유로비트 핵심 정체성: 8분/16분음표 옥타브 점핑 신스베이스 (synthBass)
    if (isIntroOpen) {
      events.push({ beat: startBeat, duration: 1.6, note: chord.bassLow, instrument: 'synthBass', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 1.6, note: chord.bassHigh, instrument: 'synthBass', gain: 0.32 });
    } else {
      const steps = activeBeats * 2;
      for (let s = 0; s < steps; s += 1) {
        const isHigh = s % 2 === 1;
        const gBase = isFinal ? 0.38 : isSabi || isGuitarB ? 0.35 : 0.3;
        events.push({
          beat: startBeat + s * 0.5,
          duration: 0.4,
          note: isHigh ? chord.bassHigh : chord.bassLow,
          instrument: 'synthBass',
          gain: isHigh ? gBase * 0.88 : gBase,
        });
        // 파이널 사비와 사비 후반은 16분음표 점핑 포인트 추가!
        if ((isFinal || isSabi1) && s % 4 === 3) {
          events.push({
            beat: startBeat + s * 0.5 + 0.25,
            duration: 0.2,
            note: chord.bassHigh,
            instrument: 'synthBass',
            gain: gBase * 0.72,
          });
        }
      }
    }

    // 3. 빌드업 신스브라스 컷팅 스탭 (마디 46~47, 14~15)
    if (isBuildup && item.buildupIdx >= 2) {
      const step = item.buildupIdx === 3 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += step) {
        for (const note of chord.power) {
          events.push({
            beat: startBeat + off,
            duration: step * 0.5,
            note,
            instrument: 'synthBrass',
            gain: 0.12 + item.buildupIdx * 0.02,
          });
        }
      }
    }

    // 4. 156 BPM 4비트 펀치 킥
    if (isIntroOpen || isGuitarA) {
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.5 });
    } else {
      for (let off = 0; off < activeBeats; off += 1) {
        events.push({
          beat: startBeat + off,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isFinal ? 0.62 : isSabi || isOutro ? 0.58 : 0.52,
        });
      }
    }

    // 5. 스네어 & 클랩 (빌드업 4->8->16분 가속 롤 + 마지막 1박 완전 무음!)
    if (isBuildup) {
      if (item.buildupIdx === 0) {
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.3 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: 0.32 });
      } else if (item.buildupIdx === 1) {
        for (let off = 0; off < 4; off += 1) {
          events.push({ beat: startBeat + off, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 + off * 0.02 });
        }
      } else if (item.buildupIdx === 2) {
        for (let off = 0; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.26 + off * 0.04 });
        }
      } else {
        // 0~2.75박 16분음표 초가속 스네어+클랩 -> 3~4박 완전 무음!
        for (let off = 0; off < 3; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: Math.min(0.48, 0.26 + off * 0.07),
          });
          if (off % 0.5 === 0) {
            events.push({ beat: startBeat + off, duration: 0.1, note: null, instrument: 'clap', gain: 0.32 });
          }
        }
      }
    } else if (item.fill) {
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.34 });
      for (let off = 2; off < 4; off += 0.5) {
        events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.3 + (off - 2) * 0.05 });
      }
    } else if (!isIntroOpen && !isGuitarA) {
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.38 : 0.34 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.4 : 0.36 });
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'clap', gain: isFinal ? 0.34 : 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'clap', gain: isFinal ? 0.36 : 0.3 });
    }

    // 6. 유로비트 오프비트 오픈햇 + 8분 질주 하이햇
    if (!isBuildup) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step + 0.5,
          duration: 0.16,
          note: null,
          instrument: 'openHat',
          gain: isFinal ? 0.24 : isSabi || isIntroRiff ? 0.2 : 0.15,
        });
        if (isSabi || isOutro || isGuitarB) {
          events.push({
            beat: startBeat + step,
            duration: 0.06,
            note: null,
            instrument: 'hat',
            gain: 0.11,
          });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (Lv.5, 156 BPM 유로비트 8분 질주·동시타 연타·기타솔로 계단·1박 무음 브레이크)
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

  // 인트로 오프닝 (4~8박)
  add(4, 0);
  add(5, 3);
  chord(6, 0, 3, 1.25);

  // 인트로 신스브라스 리프 (8~16박)
  chord(8, 1, 2);
  add(8.5, 0);
  add(9, 1);
  add(9.5, 2);
  add(10, 3);
  add(10.5, 2);
  add(11, 1);
  add(11.5, 0);
  add(12, 1);
  add(12.5, 2);
  add(13, 3);
  add(13.5, 2);
  chord(14, 0, 3, 1.25);

  // 1절 A 파트 (16~48박)
  add(16, 0);
  add(17, 1);
  add(18, 3);
  add(19, 2);
  add(20, 0);
  add(21, 1);
  add(22, 3, 1.0);
  add(24, 3);
  add(25, 2);
  add(26, 0);
  add(27, 1);
  add(28, 3);
  add(29, 2);
  add(30, 1, 1.0);

  chord(32, 0, 3);
  add(33, 2);
  add(34, 0);
  add(35, 2);
  add(36, 3);
  add(37, 2);
  add(38, 0, 1.0);
  add(40, 2);
  add(41, 3);
  add(42, 0);
  add(43, 1);
  add(44, 3);
  add(45, 2);
  chord(46, 1, 2, 1.0);

  // 빌드업 채보 빌더 (마지막 1박 완전 무음!)
  const addBuildupChart = (baseBeat, isFinal) => {
    add(baseBeat + 0, 0);
    add(baseBeat + 1, 1);
    add(baseBeat + 2, 2);
    add(baseBeat + 3, 3);
    add(baseBeat + 4, 1);
    add(baseBeat + 5, 2);
    add(baseBeat + 6, 3);
    add(baseBeat + 7, 0);
    add(baseBeat + 8, 0);
    add(baseBeat + 8.5, 1);
    add(baseBeat + 9, 2);
    add(baseBeat + 9.5, 3);
    add(baseBeat + 10, 2);
    add(baseBeat + 10.5, 1);
    add(baseBeat + 11, 2);
    add(baseBeat + 11.5, 3);
    // 16분 계단 + 동시타 컷팅 후 15~16박 무음!
    add(baseBeat + 12, 0);
    add(baseBeat + 12.25, 1);
    add(baseBeat + 12.5, 2);
    add(baseBeat + 12.75, 3);
    if (isFinal) {
      chord(baseBeat + 13, 0, 2);
      chord(baseBeat + 13.5, 1, 3);
      chord(baseBeat + 14, 0, 3);
      chord(baseBeat + 14.5, 1, 2);
    } else {
      add(baseBeat + 13, 2);
      add(baseBeat + 13.5, 1);
      chord(baseBeat + 14, 0, 3);
      chord(baseBeat + 14.5, 1, 2);
    }
  };

  // 1차 빌드업 (48~64박)
  addBuildupChart(48, false);

  // 유로비트 사비 채보 빌더 (48박 = 12마디)
  const addSabiChart = (baseBeat, isFinal) => {
    // 마디 0: 초고속 8분 질주
    chord(baseBeat + 0, 0, 3);
    add(baseBeat + 1, 1);
    add(baseBeat + 1.5, 2);
    add(baseBeat + 2, 3);
    add(baseBeat + 2.5, 2);
    add(baseBeat + 3, 1);
    add(baseBeat + 3.5, 0);

    // 마디 1
    add(baseBeat + 4, 1);
    add(baseBeat + 4.5, 2);
    chord(baseBeat + 5, 1, 3);
    add(baseBeat + 6, 2);
    add(baseBeat + 7, 1);
    add(baseBeat + 7.5, 2);

    // 마디 2
    chord(baseBeat + 8, 0, 3);
    add(baseBeat + 9, 2);
    add(baseBeat + 9.5, 3);
    add(baseBeat + 10, 1);
    add(baseBeat + 10.5, 2);
    add(baseBeat + 11, 1);
    add(baseBeat + 11.5, 0);

    // 마디 3
    add(baseBeat + 12, 1);
    add(baseBeat + 13, 2);
    add(baseBeat + 13.5, 3);
    chord(baseBeat + 14, 0, 2, 1.0);

    // 마디 4
    chord(baseBeat + 16, 1, 3);
    add(baseBeat + 17, 2);
    add(baseBeat + 17.5, 1);
    add(baseBeat + 18, 0);
    add(baseBeat + 18.5, 1);
    add(baseBeat + 19, 2);
    add(baseBeat + 19.5, 3);

    // 마디 5
    add(baseBeat + 20, 2);
    add(baseBeat + 20.5, 1);
    add(baseBeat + 21, 0);
    if (isFinal) chord(baseBeat + 22, 0, 3, 1.0);
    else add(baseBeat + 22, 1, 1.0);

    // 마디 6
    add(baseBeat + 24, 0);
    add(baseBeat + 24.5, 1);
    add(baseBeat + 25, 2);
    add(baseBeat + 25.5, 1);
    add(baseBeat + 26, 3);
    add(baseBeat + 27, 2);

    // 마디 7
    add(baseBeat + 28, 0);
    add(baseBeat + 29, 1);
    chord(baseBeat + 30, 0, 3);
    add(baseBeat + 31, 2);
    add(baseBeat + 31.5, 3);

    // 마디 8: 사비 2차 질주!
    chord(baseBeat + 32, 0, 3);
    add(baseBeat + 33, 2);
    add(baseBeat + 33.5, 1);
    add(baseBeat + 34, 0);
    add(baseBeat + 34.5, 1);
    add(baseBeat + 35, 2);
    add(baseBeat + 35.5, 3);

    // 마디 9
    if (isFinal) {
      chord(baseBeat + 36, 1, 3);
      add(baseBeat + 36.5, 2);
      chord(baseBeat + 37, 0, 2);
      chord(baseBeat + 38, 1, 3, 1.0);
    } else {
      add(baseBeat + 36, 2);
      add(baseBeat + 36.5, 1);
      add(baseBeat + 37, 0);
      add(baseBeat + 38, 2, 1.0);
    }

    // 마디 10
    add(baseBeat + 40, 0);
    add(baseBeat + 40.5, 2);
    add(baseBeat + 41, 3);
    add(baseBeat + 42, 2);
    add(baseBeat + 42.5, 1);
    add(baseBeat + 43, 2);

    // 마디 11: 파이널 연타!
    chord(baseBeat + 44, 0, 3);
    add(baseBeat + 45, 1);
    add(baseBeat + 45.5, 2);
    chord(baseBeat + 46, 0, 3, 1.0);
  };

  // 1차 사비 (64~112박)
  addSabiChart(64, false);

  // 브릿지 기타 솔로 (112~144박): 롱노트 대비 -> 8분 기타 속주!
  add(112, 3, 1.5);
  add(114, 1, 1.5);
  add(116, 0, 1.5);
  add(118, 2, 1.5);
  // 기타 속주 계단 (120~128박)
  add(120, 0);
  add(120.5, 1);
  add(121, 2);
  add(121.5, 3);
  add(122, 2);
  add(123, 0);
  add(124, 3);
  add(124.5, 2);
  add(125, 1);
  add(126, 0, 1.0);
  // 기타 솔로 절정 (128~144박)
  chord(128, 0, 2);
  add(129, 3);
  add(130, 1);
  add(132, 2);
  add(133, 0);
  add(134, 2, 1.0);
  add(136, 3);
  add(138, 1);
  add(140, 0);
  add(140.5, 1);
  add(141, 2);
  add(141.5, 3);
  chord(142, 0, 3, 1.25);

  // 2절 고속 질주 변주 (144~176박)
  add(144, 0);
  add(146, 2);
  add(148, 1);
  add(149, 2);
  add(150, 3, 1.0);
  add(152, 1);
  add(154, 3);
  add(156, 2);
  add(158, 0, 1.0);

  chord(160, 0, 2);
  add(162, 3);
  add(163, 1);
  add(164, 0);
  add(166, 3, 1.0);
  add(168, 2);
  add(170, 1);
  chord(172, 1, 3);
  chord(174, 0, 2, 1.0);

  // 파이널 4마디 빌드업 (176~192박)
  addBuildupChart(176, true);

  // 파이널 유로비트 사비 (192~240박, +2반음 전조!)
  addSabiChart(192, true);

  // 파이널 아웃트로 & 엔딩 (240~264박)
  chord(240, 1, 3);
  add(241, 2);
  add(241.5, 1);
  add(242, 0);
  add(243, 1);
  chord(244, 0, 2);
  add(245, 1);
  add(246, 3, 1.0);
  add(248, 0);
  add(249, 2);
  add(250, 1, 1.0);
  add(252, 2);
  add(253, 3);
  chord(254, 1, 3, 1.0);
  add(256, 3);
  add(256.5, 2);
  add(257, 1);
  add(257.5, 0);
  chord(258, 0, 2);
  chord(259, 1, 3);
  chord(260, 0, 3, 2.5);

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

        const maxRepeat = 5 <= 2 && beatGap < 0.75 ? 2 : 3;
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
  return chord.arp[1] || 'F4';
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
        gain: Math.min(0.42, (ev.gain || 0.32) * 1.2),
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

export const hyperEurobeat = {
  id: 'hyper-eurobeat',
  title: '하이퍼 유로비트',
  subtitle: 'Hyper Eurobeat',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '156 BPM 유로비트',
  bpm: BPM,
  difficulty: '어려움',
  level: 5,
  durationSec: DURATION_SEC,
  accentColor: '#fcd34d',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
