// 파스텔 오버드라이브 - 148 BPM 퓨처 베이스 & 하이퍼 EDM 보스 곡 및 4키 채보 (어려움 Lv.6)

const BPM = 148;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'supersaw';
const PREVIEW_START_BEAT = 184;

const AUDIO_PROFILE = {
  reverbReturn: 0.22,
  lowShelfGainDb: 5.8,
  highShelfGainDb: 3.0,
  compThreshold: -8,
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

// 기본 코드 구성음 (E 메이저 / C# 마이너 계열 퓨처 베이스 진행)
const BASE_CHORDS = {
  Amaj7: {
    bass: 'A1',
    bassHigh: 'A2',
    pad: ['A3', 'C#4', 'E4', 'G#4'],
    arp: ['A4', 'C#5', 'E5', 'G#5'],
  },
  B6: {
    bass: 'B1',
    bassHigh: 'B2',
    pad: ['B3', 'D#4', 'F#4', 'G#4'],
    arp: ['B4', 'D#5', 'F#5', 'G#5'],
  },
  B7: {
    bass: 'B1',
    bassHigh: 'B2',
    pad: ['B3', 'D#4', 'F#4', 'A4'],
    arp: ['B4', 'D#5', 'F#5', 'A5'],
  },
  'C#m7': {
    bass: 'C#2',
    bassHigh: 'C#3',
    pad: ['C#3', 'E3', 'G#3', 'B3'],
    arp: ['C#5', 'E5', 'G#5', 'B5'],
  },
  'G#m7': {
    bass: 'G#1',
    bassHigh: 'G#2',
    pad: ['G#3', 'B3', 'D#4', 'F#4'],
    arp: ['G#4', 'B4', 'D#5', 'F#5'],
  },
  'F#m7': {
    bass: 'F#1',
    bassHigh: 'F#2',
    pad: ['F#3', 'A3', 'C#4', 'E4'],
    arp: ['F#4', 'A4', 'C#5', 'E5'],
  },
  Emaj7: {
    bass: 'E2',
    bassHigh: 'E3',
    pad: ['E3', 'G#3', 'B3', 'D#4'],
    arp: ['E4', 'G#4', 'B4', 'D#5'],
  },
};

function getChord(name, transpose = 0) {
  const base = BASE_CHORDS[name] || BASE_CHORDS.Amaj7;
  if (transpose === 0) return base;
  return {
    bass: transposeNote(base.bass, transpose),
    bassHigh: transposeNote(base.bassHigh, transpose),
    pad: base.pad.map((n) => transposeNote(n, transpose)),
    arp: base.arp.map((n) => transposeNote(n, transpose)),
  };
}

// 마디별 코드 진행 (총 63마디 = 252박, 약 102.2초 + 여운 = 104초)
// 마디 48부터 E -> F# (+2 반음 전조!)
const PROGRESSION = [
  // 인트로: 첼레스타 영롱한 아르페지오 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Amaj7', section: 'intro', transpose: 0 },
  { bar: 1, chord: 'B6', section: 'intro', transpose: 0 },
  { bar: 2, chord: 'C#m7', section: 'intro', transpose: 0 },
  { bar: 3, chord: 'G#m7', section: 'intro', transpose: 0 },
  // 1절 벌스: 칩튠 & 첼레스타 경쾌한 전개 (마디 4~11, 16~48박)
  { bar: 4, chord: 'Amaj7', section: 'verse', crash: true, transpose: 0 },
  { bar: 5, chord: 'B6', section: 'verse', transpose: 0 },
  { bar: 6, chord: 'G#m7', section: 'verse', transpose: 0 },
  { bar: 7, chord: 'C#m7', section: 'verse', transpose: 0 },
  { bar: 8, chord: 'F#m7', section: 'verse', transpose: 0 },
  { bar: 9, chord: 'B7', section: 'verse', transpose: 0 },
  { bar: 10, chord: 'Emaj7', section: 'verse', transpose: 0 },
  { bar: 11, chord: 'C#m7', section: 'verse', transpose: 0 },
  // 1차 4마디 빌드업 (마디 12~15, 48~64박, 마지막 1박 완전 무음!)
  { bar: 12, chord: 'Amaj7', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 13, chord: 'B6', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 14, chord: 'C#m7', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 15, chord: 'B7', section: 'buildup1', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 1차 퓨처 베이스 드롭 (마디 16~29, 64~120박)
  { bar: 16, chord: 'Amaj7', section: 'drop1', dropImpact: true, transpose: 0 },
  { bar: 17, chord: 'B6', section: 'drop1', transpose: 0 },
  { bar: 18, chord: 'G#m7', section: 'drop1', transpose: 0 },
  { bar: 19, chord: 'C#m7', section: 'drop1', transpose: 0 },
  { bar: 20, chord: 'F#m7', section: 'drop1', crash: true, transpose: 0 },
  { bar: 21, chord: 'B7', section: 'drop1', transpose: 0 },
  { bar: 22, chord: 'Emaj7', section: 'drop1', transpose: 0 },
  { bar: 23, chord: 'B6', section: 'drop1', transpose: 0 },
  { bar: 24, chord: 'Amaj7', section: 'drop1High', crash: true, transpose: 0 },
  { bar: 25, chord: 'B6', section: 'drop1High', transpose: 0 },
  { bar: 26, chord: 'G#m7', section: 'drop1High', transpose: 0 },
  { bar: 27, chord: 'C#m7', section: 'drop1High', transpose: 0 },
  { bar: 28, chord: 'F#m7', section: 'drop1High', transpose: 0 },
  { bar: 29, chord: 'B7', section: 'drop1High', transpose: 0 },
  // 하프타임 첼레스타 + 칩튠 브레이크다운 (마디 30~37, 120~152박)
  { bar: 30, chord: 'Amaj7', section: 'breakdown', transpose: 0 },
  { bar: 31, chord: 'B6', section: 'breakdown', transpose: 0 },
  { bar: 32, chord: 'G#m7', section: 'breakdown', transpose: 0 },
  { bar: 33, chord: 'C#m7', section: 'breakdown', transpose: 0 },
  { bar: 34, chord: 'F#m7', section: 'breakdown', transpose: 0 },
  { bar: 35, chord: 'B7', section: 'breakdown', transpose: 0 },
  { bar: 36, chord: 'Emaj7', section: 'breakdown', transpose: 0 },
  { bar: 37, chord: 'B6', section: 'breakdown', fill: true, transpose: 0 },
  // 2절 에너지 변주 (마디 38~43, 152~176박)
  { bar: 38, chord: 'Amaj7', section: 'verse2', crash: true, transpose: 0 },
  { bar: 39, chord: 'B6', section: 'verse2', transpose: 0 },
  { bar: 40, chord: 'C#m7', section: 'verse2', transpose: 0 },
  { bar: 41, chord: 'G#m7', section: 'verse2', transpose: 0 },
  { bar: 42, chord: 'F#m7', section: 'verse2', transpose: 0 },
  { bar: 43, chord: 'B7', section: 'verse2', transpose: 0 },
  // 파이널 4마디 초강력 빌드업 (마디 44~47, 176~192박, 마지막 1박 완전 무음!)
  { bar: 44, chord: 'Amaj7', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 45, chord: 'B6', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 46, chord: 'C#m7', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 47, chord: 'B7', section: 'buildup2', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 파이널 보스 하이퍼 드롭 - E -> F# (+2 반음 전조 대폭발! 마디 48~59, 192~240박)
  { bar: 48, chord: 'Amaj7', section: 'finalDrop', dropImpact: true, transpose: 2 },
  { bar: 49, chord: 'B6', section: 'finalDrop', transpose: 2 },
  { bar: 50, chord: 'G#m7', section: 'finalDrop', transpose: 2 },
  { bar: 51, chord: 'C#m7', section: 'finalDrop', transpose: 2 },
  { bar: 52, chord: 'F#m7', section: 'finalDrop', crash: true, transpose: 2 },
  { bar: 53, chord: 'B7', section: 'finalDrop', transpose: 2 },
  { bar: 54, chord: 'Amaj7', section: 'finalDropHigh', dropImpact: true, transpose: 2 },
  { bar: 55, chord: 'B6', section: 'finalDropHigh', transpose: 2 },
  { bar: 56, chord: 'G#m7', section: 'finalDropHigh', transpose: 2 },
  { bar: 57, chord: 'C#m7', section: 'finalDropHigh', transpose: 2 },
  { bar: 58, chord: 'F#m7', section: 'finalDropHigh', crash: true, transpose: 2 },
  { bar: 59, chord: 'B7', section: 'finalDropHigh', transpose: 2 },
  // 화려한 피날레 & 엔딩 (마디 60~62, 240~252박, F# 전조 유지)
  { bar: 60, chord: 'Amaj7', section: 'finale', crash: true, transpose: 2 },
  { bar: 61, chord: 'B6', section: 'finale', transpose: 2 },
  { bar: 62, chord: 'Emaj7', section: 'ending', dropImpact: true, transpose: 2 },
];

function getSectionInstrument(section) {
  if (section === 'intro' || section === 'breakdown') return 'bell';
  if (section === 'verse' || section === 'verse2') return 'chiptuneLead';
  return 'supersaw';
}

// 메인 멜로디 이벤트 생성
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat, duration, note, instrument, gain });
  };

  // 인트로 (0~16박): 영롱한 첼레스타 아르페지오
  const introArp = ['A4', 'C#5', 'E5', 'G#5', 'A5', 'G#5', 'E5', 'C#5'];
  introArp.forEach((n, i) => push(i * 0.5, 0.45, n, 'bell', 0.24));
  push(4, 0.45, 'B4', 'bell', 0.26);
  push(4.5, 0.45, 'D#5', 'bell', 0.26);
  push(5, 0.45, 'F#5', 'bell', 0.28);
  push(5.5, 0.45, 'G#5', 'bell', 0.28);
  push(6, 1.2, 'B5', 'bell', 0.3);
  push(8, 0.45, 'G#5', 'chiptuneLead', 0.28);
  push(8.5, 0.45, 'E5', 'chiptuneLead', 0.28);
  push(9, 0.45, 'C#5', 'chiptuneLead', 0.28);
  push(9.5, 0.45, 'E5', 'chiptuneLead', 0.28);
  push(10, 0.9, 'G#5', 'chiptuneLead', 0.3);
  push(11, 0.9, 'B5', 'bell', 0.3);
  push(12, 0.45, 'F#5', 'bell', 0.28);
  push(12.5, 0.45, 'G#5', 'bell', 0.28);
  push(13, 0.45, 'B5', 'bell', 0.3);
  push(13.5, 0.45, 'G#5', 'bell', 0.28);
  push(14, 1.2, 'D#5', 'bell', 0.3);

  // 1절 벌스 (16~48박): 칩튠 리드 & 첼레스타 아르페지오
  push(16, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(16.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(17, 0.45, 'A5', 'chiptuneLead', 0.32);
  push(17.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(18, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(18.5, 0.45, 'C#5', 'chiptuneLead', 0.3);
  push(19, 0.9, 'E5', 'chiptuneLead', 0.32);
  push(20, 0.45, 'F#5', 'chiptuneLead', 0.3);
  push(20.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(21, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(21.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(22, 1.2, 'F#5', 'synthBrass', 0.32);
  push(24, 0.45, 'D#5', 'chiptuneLead', 0.3);
  push(24.5, 0.45, 'F#5', 'chiptuneLead', 0.3);
  push(25, 0.45, 'G#5', 'chiptuneLead', 0.32);
  push(25.5, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(26, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(26.5, 0.45, 'F#5', 'chiptuneLead', 0.3);
  push(27, 0.9, 'D#5', 'chiptuneLead', 0.3);
  push(28, 0.9, 'E5', 'synthBrass', 0.32);
  push(29, 0.45, 'G#5', 'bell', 0.3);
  push(29.5, 0.45, 'B5', 'bell', 0.3);
  push(30, 0.45, 'C#6', 'chiptuneLead', 0.32);
  push(30.5, 0.45, 'B5', 'chiptuneLead', 0.3);
  push(31, 0.9, 'G#5', 'chiptuneLead', 0.32);

  push(32, 0.45, 'A5', 'chiptuneLead', 0.32);
  push(32.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(33, 0.45, 'F#5', 'chiptuneLead', 0.3);
  push(33.5, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(34, 0.45, 'F#5', 'chiptuneLead', 0.32);
  push(34.5, 0.45, 'A5', 'chiptuneLead', 0.32);
  push(35, 0.9, 'C#6', 'chiptuneLead', 0.34);
  push(36, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(36.5, 0.45, 'A5', 'chiptuneLead', 0.3);
  push(37, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(37.5, 0.45, 'F#5', 'chiptuneLead', 0.3);
  push(38, 1.2, 'D#5', 'synthBrass', 0.32);
  push(40, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(40.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(41, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(41.5, 0.45, 'D#6', 'bell', 0.32);
  push(42, 0.9, 'E6', 'synthBrass', 0.34);
  push(43, 0.45, 'B5', 'bell', 0.3);
  push(44, 0.45, 'C#6', 'chiptuneLead', 0.32);
  push(44.5, 0.45, 'B5', 'chiptuneLead', 0.3);
  push(45, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(45.5, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(46, 1.2, 'G#5', 'synthBrass', 0.32);

  // 빌드업 빌더 (16박 = 4마디, 마지막 1박 완전 무음!)
  const addBuildup = (baseBeat, isFinal) => {
    const g = isFinal ? 0.38 : 0.34;
    push(baseBeat + 0, 0.45, 'A5', 'bell', g - 0.02);
    push(baseBeat + 0.5, 0.45, 'C#6', 'bell', g - 0.02);
    push(baseBeat + 1, 0.45, 'E6', 'bell', g);
    push(baseBeat + 1.5, 0.45, 'G#6', 'bell', g);
    push(baseBeat + 2, 0.45, 'E6', 'chiptuneLead', g);
    push(baseBeat + 2.5, 0.45, 'C#6', 'chiptuneLead', g);
    push(baseBeat + 3, 0.9, 'E6', 'chiptuneLead', g + 0.02);

    push(baseBeat + 4, 0.24, 'B5', 'chiptuneLead', g);
    push(baseBeat + 4.25, 0.24, 'D#6', 'chiptuneLead', g);
    push(baseBeat + 4.5, 0.24, 'F#6', 'chiptuneLead', g + 0.02);
    push(baseBeat + 4.75, 0.24, 'G#6', 'chiptuneLead', g + 0.02);
    push(baseBeat + 5, 0.45, 'F#6', 'supersaw', g + 0.02);
    push(baseBeat + 6, 0.45, 'D#6', 'supersaw', g + 0.02);
    push(baseBeat + 6.5, 0.45, 'F#6', 'supersaw', g + 0.02);
    push(baseBeat + 7, 0.9, 'G#6', 'supersaw', g + 0.04);

    push(baseBeat + 8, 0.24, 'C#6', 'supersaw', g + 0.02);
    push(baseBeat + 8.25, 0.24, 'E6', 'supersaw', g + 0.02);
    push(baseBeat + 8.5, 0.24, 'G#6', 'supersaw', g + 0.04);
    push(baseBeat + 8.75, 0.24, 'B6', 'supersaw', g + 0.04);
    push(baseBeat + 9, 0.45, 'G#6', 'supersaw', g + 0.02);
    push(baseBeat + 10, 0.24, 'E6', 'chiptuneLead', g + 0.02);
    push(baseBeat + 10.25, 0.24, 'F#6', 'chiptuneLead', g + 0.02);
    push(baseBeat + 10.5, 0.24, 'G#6', 'chiptuneLead', g + 0.04);
    push(baseBeat + 10.75, 0.24, 'A6', 'chiptuneLead', g + 0.04);
    push(baseBeat + 11, 0.9, 'G#6', 'supersaw', g + 0.04);

    // 12~14.75박 초가속 16분 계단 -> 15~16박 완전 무음 브레이크!
    push(baseBeat + 12, 0.24, 'B5', 'supersaw', g + 0.02);
    push(baseBeat + 12.25, 0.24, 'D#6', 'supersaw', g + 0.02);
    push(baseBeat + 12.5, 0.24, 'F#6', 'supersaw', g + 0.04);
    push(baseBeat + 12.75, 0.24, 'A6', 'supersaw', g + 0.04);
    push(baseBeat + 13, 0.24, 'B6', 'supersaw', g + 0.06);
    push(baseBeat + 13.25, 0.24, 'A6', 'supersaw', g + 0.04);
    push(baseBeat + 13.5, 0.24, 'G#6', 'supersaw', g + 0.04);
    push(baseBeat + 13.75, 0.24, 'F#6', 'supersaw', g + 0.04);
    push(baseBeat + 14, 0.45, 'G#6', 'supersaw', g + 0.06);
    push(baseBeat + 14.5, 0.4, 'B6', 'supersaw', g + 0.06);
  };

  addBuildup(48, false);

  // 퓨처베이스 하이퍼 드롭 프레이즈 빌더 (6마디 = 24박 단위 x 2 = 48박, 파이널은 +2 반음 F# 전조!)
  const addDropBlock = (baseBeat, transpose, isFinal, isHighPart) => {
    const t = (n) => transposeNote(n, transpose);
    const g = isFinal ? 0.38 : 0.35;

    const addHit = (off, dur, note, inst = 'supersaw', scale = 1, doubleOct = false) => {
      push(baseBeat + off, dur, t(note), inst, Math.min(0.42, g * scale));
      if (doubleOct) {
        push(
          baseBeat + off,
          dur,
          t(transposeNote(note, -12)),
          isFinal ? 'synthBrass' : 'chiptuneLead',
          Math.min(0.34, g * 0.8),
        );
      }
    };

    if (!isHighPart) {
      // 전반 6마디 (24박)
      addHit(0, 0.65, 'E6', 'supersaw', 1.1, true);
      addHit(0.75, 0.24, 'D#6', 'supersaw', 0.98);
      addHit(1, 0.45, 'E6', 'supersaw', 1.02);
      addHit(1.5, 0.45, 'G#6', 'supersaw', 1.04);
      addHit(2, 0.45, 'E6', 'supersaw', 1.0);
      addHit(2.5, 0.45, 'C#6', 'supersaw', 1.0);
      addHit(3, 0.24, 'E6', 'chiptuneLead', 1.0);
      addHit(3.25, 0.24, 'F#6', 'chiptuneLead', 1.02);
      addHit(3.5, 0.45, 'G#6', 'supersaw', 1.06);

      addHit(4, 0.65, 'F#6', 'supersaw', 1.1, true);
      addHit(5, 0.24, 'D#6', 'supersaw', 0.98);
      addHit(5.25, 0.24, 'E6', 'supersaw', 1.0);
      addHit(5.5, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(6, 0.45, 'D#6', 'supersaw', 1.0);
      addHit(6.5, 0.45, 'B5', 'supersaw', 0.98);
      addHit(7, 0.9, 'D#6', 'supersaw', 1.04);

      addHit(8, 0.65, 'D#6', 'supersaw', 1.1, true);
      addHit(8.75, 0.24, 'E6', 'supersaw', 1.0);
      addHit(9, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(9.5, 0.45, 'D#6', 'supersaw', 1.0);
      addHit(10, 0.45, 'B5', 'supersaw', 0.98);
      addHit(10.5, 0.45, 'D#6', 'supersaw', 1.02);
      addHit(11, 0.9, 'F#6', 'supersaw', 1.06);

      addHit(12, 0.65, 'E6', 'supersaw', 1.1, true);
      addHit(13, 0.45, 'G#6', 'supersaw', 1.04);
      addHit(13.5, 0.45, 'E6', 'supersaw', 1.0);
      addHit(14, 0.24, 'C#6', 'bell', 1.02);
      addHit(14.25, 0.24, 'E6', 'bell', 1.02);
      addHit(14.5, 0.24, 'G#6', 'bell', 1.04);
      addHit(14.75, 0.24, 'B6', 'bell', 1.06);
      addHit(15, 0.9, 'G#6', 'supersaw', 1.08);

      addHit(16, 0.65, 'A6', 'supersaw', 1.1, true);
      addHit(17, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(17.5, 0.45, 'E6', 'supersaw', 1.02);
      addHit(18, 0.45, 'C#6', 'supersaw', 1.0);
      addHit(18.5, 0.45, 'E6', 'supersaw', 1.02);
      addHit(19, 0.9, 'F#6', 'supersaw', 1.06);

      addHit(20, 0.65, 'F#6', 'supersaw', 1.1, true);
      addHit(21, 0.24, 'A5', 'chiptuneLead', 1.0);
      addHit(21.25, 0.24, 'B5', 'chiptuneLead', 1.02);
      addHit(21.5, 0.24, 'D#6', 'chiptuneLead', 1.04);
      addHit(21.75, 0.24, 'F#6', 'chiptuneLead', 1.06);
      addHit(22, 1.2, 'A6', 'supersaw', 1.1, true);
    } else {
      // 후반 하이퍼 클라이맥스 6마디 (24박)
      addHit(0, 0.65, 'G#6', 'supersaw', 1.1, true);
      addHit(1, 0.24, 'A6', 'supersaw', 1.04);
      addHit(1.25, 0.24, 'G#6', 'supersaw', 1.04);
      addHit(1.5, 0.45, 'E6', 'supersaw', 1.04);
      addHit(2, 0.45, 'C#6', 'supersaw', 1.02);
      addHit(2.5, 0.45, 'E6', 'supersaw', 1.04);
      addHit(3, 0.45, 'G#6', 'supersaw', 1.06);
      addHit(3.5, 0.45, 'A6', 'supersaw', 1.08);

      addHit(4, 0.65, 'F#6', 'supersaw', 1.1, true);
      addHit(5, 0.45, 'D#6', 'supersaw', 1.02);
      addHit(5.5, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(6, 0.24, 'B5', 'bell', 1.02);
      addHit(6.25, 0.24, 'D#6', 'bell', 1.04);
      addHit(6.5, 0.24, 'F#6', 'bell', 1.06);
      addHit(6.75, 0.24, 'G#6', 'bell', 1.08);
      addHit(7, 0.9, 'F#6', 'supersaw', 1.08);

      addHit(8, 0.65, 'D#6', 'supersaw', 1.1, true);
      addHit(9, 0.45, 'E6', 'supersaw', 1.04);
      addHit(9.5, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(10, 0.45, 'G#6', 'supersaw', 1.08);
      addHit(10.5, 0.45, 'F#6', 'supersaw', 1.04);
      addHit(11, 0.9, 'D#6', 'supersaw', 1.04);

      addHit(12, 0.65, 'E6', 'supersaw', 1.1, true);
      addHit(13, 0.45, 'C#6', 'supersaw', 1.02);
      addHit(13.5, 0.45, 'E6', 'supersaw', 1.04);
      addHit(14, 0.24, 'G#6', 'chiptuneLead', 1.04);
      addHit(14.25, 0.24, 'F#6', 'chiptuneLead', 1.04);
      addHit(14.5, 0.24, 'E6', 'chiptuneLead', 1.04);
      addHit(14.75, 0.24, 'C#6', 'chiptuneLead', 1.04);
      addHit(15, 0.9, 'G#6', 'supersaw', 1.08);

      addHit(16, 0.65, 'A6', 'supersaw', 1.1, true);
      addHit(17, 0.24, 'G#6', 'supersaw', 1.04);
      addHit(17.25, 0.24, 'F#6', 'supersaw', 1.04);
      addHit(17.5, 0.24, 'E6', 'supersaw', 1.04);
      addHit(17.75, 0.24, 'C#6', 'supersaw', 1.04);
      addHit(18, 0.45, 'A5', 'supersaw', 1.02);
      addHit(18.5, 0.45, 'C#6', 'supersaw', 1.04);
      addHit(19, 0.45, 'E6', 'supersaw', 1.06);
      addHit(19.5, 0.45, 'F#6', 'supersaw', 1.08);

      addHit(20, 0.65, 'F#6', 'supersaw', 1.1, true);
      addHit(21, 0.45, 'D#6', 'supersaw', 1.04);
      addHit(21.5, 0.45, 'E6', 'supersaw', 1.04);
      addHit(22, 0.24, 'F#6', 'bell', 1.04);
      addHit(22.25, 0.24, 'G#6', 'bell', 1.06);
      addHit(22.5, 0.24, 'A6', 'bell', 1.08);
      addHit(22.75, 0.24, 'B6', 'bell', 1.1);
      addHit(23, 0.9, 'A6', 'supersaw', 1.1, true);
    }
  };

  // 1차 드롭 전반 (64~88박) + 연결 2마디 (88~96박) + 1차 드롭 후반 (96~120박)
  addDropBlock(64, 0, false, false);
  push(88, 0.65, 'E6', 'supersaw', 0.36);
  push(89, 0.45, 'D#6', 'supersaw', 0.34);
  push(89.5, 0.45, 'E6', 'supersaw', 0.34);
  push(90, 0.45, 'B5', 'supersaw', 0.32);
  push(90.5, 0.45, 'G#5', 'supersaw', 0.32);
  push(91, 0.9, 'E5', 'supersaw', 0.32);
  push(92, 0.45, 'F#5', 'chiptuneLead', 0.34);
  push(92.5, 0.45, 'G#5', 'chiptuneLead', 0.34);
  push(93, 0.45, 'B5', 'chiptuneLead', 0.36);
  push(93.5, 0.45, 'D#6', 'chiptuneLead', 0.36);
  push(94, 1.2, 'F#6', 'supersaw', 0.38);
  addDropBlock(96, 0, false, true);

  // 하프타임 첼레스타 + 칩튠 브레이크다운 (120~152박)
  push(120, 1.8, 'E6', 'bell', 0.3);
  push(122, 0.9, 'G#5', 'bell', 0.28);
  push(123, 0.9, 'A5', 'bell', 0.28);
  push(124, 1.8, 'F#5', 'bell', 0.3);
  push(126, 0.45, 'G#5', 'chiptuneLead', 0.28);
  push(126.5, 0.45, 'B5', 'chiptuneLead', 0.28);
  push(127, 0.9, 'D#6', 'bell', 0.3);
  push(128, 1.8, 'B5', 'bell', 0.3);
  push(130, 0.9, 'G#5', 'bell', 0.28);
  push(131, 0.9, 'F#5', 'bell', 0.28);
  push(132, 1.8, 'E5', 'bell', 0.3);
  push(134, 0.45, 'B5', 'chiptuneLead', 0.28);
  push(134.5, 0.45, 'C#6', 'chiptuneLead', 0.28);
  push(135, 0.9, 'E6', 'bell', 0.3);

  push(136, 0.45, 'A5', 'bell', 0.3);
  push(136.5, 0.45, 'C#6', 'bell', 0.3);
  push(137, 0.9, 'E6', 'bell', 0.32);
  push(138, 0.45, 'C#6', 'chiptuneLead', 0.3);
  push(138.5, 0.45, 'A5', 'chiptuneLead', 0.3);
  push(139, 0.9, 'F#5', 'bell', 0.3);
  push(140, 0.45, 'B5', 'bell', 0.3);
  push(140.5, 0.45, 'A5', 'bell', 0.3);
  push(141, 0.9, 'F#5', 'bell', 0.3);
  push(142, 1.5, 'D#5', 'bell', 0.32);
  push(144, 0.45, 'E5', 'chiptuneLead', 0.3);
  push(144.5, 0.45, 'G#5', 'chiptuneLead', 0.3);
  push(145, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(145.5, 0.45, 'D#6', 'bell', 0.32);
  push(146, 1.5, 'E6', 'bell', 0.34);
  push(148, 0.45, 'D#6', 'chiptuneLead', 0.32);
  push(148.5, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(149, 0.45, 'G#5', 'chiptuneLead', 0.32);
  push(149.5, 0.45, 'F#5', 'chiptuneLead', 0.32);
  push(150, 1.5, 'B5', 'synthBrass', 0.34);

  // 2절 에너지 변주 (152~176박): 칩튠 + 신스브라스 질주
  push(152, 0.65, 'E6', 'chiptuneLead', 0.34);
  push(153, 0.45, 'C#6', 'chiptuneLead', 0.32);
  push(153.5, 0.45, 'E6', 'chiptuneLead', 0.34);
  push(154, 0.45, 'G#6', 'chiptuneLead', 0.34);
  push(154.5, 0.45, 'E6', 'chiptuneLead', 0.32);
  push(155, 0.9, 'C#6', 'chiptuneLead', 0.34);
  push(156, 0.45, 'D#6', 'synthBrass', 0.34);
  push(156.5, 0.45, 'F#6', 'synthBrass', 0.36);
  push(157, 0.45, 'D#6', 'synthBrass', 0.34);
  push(157.5, 0.45, 'B5', 'synthBrass', 0.32);
  push(158, 1.2, 'G#5', 'synthBrass', 0.34);

  push(160, 0.65, 'C#6', 'chiptuneLead', 0.34);
  push(161, 0.24, 'B5', 'chiptuneLead', 0.32);
  push(161.25, 0.24, 'C#6', 'chiptuneLead', 0.32);
  push(161.5, 0.45, 'E6', 'chiptuneLead', 0.34);
  push(162, 0.45, 'C#6', 'chiptuneLead', 0.32);
  push(162.5, 0.45, 'B5', 'chiptuneLead', 0.32);
  push(163, 0.9, 'G#5', 'chiptuneLead', 0.32);
  push(164, 0.45, 'B5', 'synthBrass', 0.34);
  push(164.5, 0.45, 'D#6', 'synthBrass', 0.34);
  push(165, 0.45, 'F#6', 'synthBrass', 0.36);
  push(165.5, 0.45, 'D#6', 'synthBrass', 0.34);
  push(166, 0.24, 'B5', 'bell', 0.34);
  push(166.25, 0.24, 'C#6', 'bell', 0.34);
  push(166.5, 0.24, 'D#6', 'bell', 0.36);
  push(166.75, 0.24, 'F#6', 'bell', 0.36);
  push(167, 0.9, 'D#6', 'synthBrass', 0.36);

  push(168, 0.65, 'A5', 'chiptuneLead', 0.34);
  push(169, 0.45, 'C#6', 'chiptuneLead', 0.34);
  push(169.5, 0.45, 'E6', 'chiptuneLead', 0.34);
  push(170, 0.45, 'F#6', 'chiptuneLead', 0.36);
  push(170.5, 0.45, 'E6', 'chiptuneLead', 0.34);
  push(171, 0.9, 'C#6', 'chiptuneLead', 0.34);
  push(172, 0.45, 'B5', 'synthBrass', 0.36);
  push(172.5, 0.45, 'D#6', 'synthBrass', 0.36);
  push(173, 0.45, 'F#6', 'synthBrass', 0.38);
  push(173.5, 0.45, 'A6', 'bell', 0.36);
  push(174, 1.2, 'F#6', 'synthBrass', 0.38);

  // 파이널 4마디 초강력 빌드업 (176~192박, 191~192박 완전 무음!)
  addBuildup(176, true);

  // 파이널 보스 하이퍼 드롭 (192~240박, E -> F# +2 반음 전조 대폭발!)
  addDropBlock(192, 2, true, false);
  addDropBlock(216, 2, true, true);

  // 화려한 피날레 & 엔딩 (240~252박, F# 전조 유지)
  const tf = (n) => transposeNote(n, 2);
  push(240, 0.65, tf('E6'), 'supersaw', 0.4);
  push(240, 0.65, tf('E5'), 'synthBrass', 0.34);
  push(241, 0.45, tf('C#6'), 'supersaw', 0.36);
  push(241.5, 0.45, tf('E6'), 'supersaw', 0.38);
  push(242, 1.2, tf('G#6'), 'supersaw', 0.4);
  push(244, 0.45, tf('F#6'), 'bell', 0.36);
  push(244.5, 0.45, tf('D#6'), 'bell', 0.36);
  push(245, 0.45, tf('B5'), 'bell', 0.36);
  push(245.5, 0.45, tf('D#6'), 'bell', 0.36);
  push(246, 0.24, tf('F#6'), 'supersaw', 0.38);
  push(246.25, 0.24, tf('G#6'), 'supersaw', 0.38);
  push(246.5, 0.45, tf('B6'), 'supersaw', 0.4);
  push(247, 0.9, tf('G#6'), 'bell', 0.38);
  push(248, 3.6, tf('E6'), 'supersaw', 0.42);
  push(248, 3.6, tf('E5'), 'synthBrass', 0.36);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 반주 생성 (슈퍼소우 점프 코드, 펌핑 신스베이스, 첼레스타/칩튠 아르페지오, 하프타임 브레이크다운, 초강력 라이저+서브드롭+크래시)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = getChord(item.chord, item.transpose);
    const { section } = item;
    const isIntro = section === 'intro';
    const isVerse = section === 'verse' || section === 'verse2';
    const isBuildup1 = section === 'buildup1';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isDrop1 = section === 'drop1' || section === 'drop1High';
    const isFinal = section === 'finalDrop' || section === 'finalDropHigh';
    const isDrop = isDrop1 || isFinal;
    const isBreakdown = section === 'breakdown';
    const isFinale = section === 'finale';
    const isEnding = section === 'ending';

    // 드롭 대폭발 임팩트 (subDrop + crash)
    if (item.dropImpact) {
      events.push({
        beat: startBeat,
        duration: 2.8,
        note: null,
        instrument: 'subDrop',
        gain: isFinal || isEnding ? 0.58 : 0.48,
      });
      events.push({
        beat: startBeat,
        duration: 2.8,
        note: null,
        instrument: 'crash',
        gain: isFinal || isEnding ? 0.48 : 0.38,
      });
    } else if (item.crash) {
      events.push({
        beat: startBeat,
        duration: 2.2,
        note: null,
        instrument: 'crash',
        gain: isFinal ? 0.42 : 0.34,
      });
    }

    // 4마디 빌드업 시작 시 상승 라이저 (1박 완전 무음 직전까지 15박 상승!)
    if (isBuildup && item.buildupIdx === 0) {
      events.push({
        beat: startBeat,
        duration: 15.0,
        note: null,
        instrument: 'riser',
        gain: isBuildup2 ? 0.46 : 0.36,
      });
    }

    // 엔딩 마디
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'supersaw', gain: 0.16 });
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'bell', gain: 0.13 });
      }
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.4 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.6 });
      continue;
    }

    // 하프타임 첼레스타 + 칩튠 브레이크다운 (마디 30~37)
    if (isBreakdown) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'strings', gain: 0.11 });
      }
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.24 });
      // 하프타임 킥 (0박) + 클랩 (2박)
      events.push({ beat: startBeat, duration: 0.22, note: null, instrument: 'kick', gain: 0.44 });
      events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'clap', gain: 0.3 });
      // 영롱한 첼레스타 분산 아르페지오
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: startBeat + i + 0.5,
          duration: 0.4,
          note: chord.arp[i % chord.arp.length],
          instrument: 'bell',
          gain: 0.12,
        });
      }
      if (item.fill) {
        for (let off = 2; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.28 + (off - 2) * 0.06 });
        }
      }
      continue;
    }

    const activeBeats = item.silenceLastBeat ? 3 : 4;

    // 1. 퓨처 베이스 슈퍼소우 점프 코드 (드롭에서 트레이드마크 싱코페이션 점프!)
    if (isDrop || isFinale) {
      const jumpOffsets = [0, 0.75, 1.5, 2.25, 3, 3.5];
      for (const off of jumpOffsets) {
        for (const note of chord.pad) {
          events.push({
            beat: startBeat + off,
            duration: 0.42,
            note,
            instrument: 'supersaw',
            gain: isFinal ? 0.14 : 0.12,
          });
        }
      }
      if (isFinal) {
        for (const note of chord.pad) {
          events.push({ beat: startBeat, duration: 0.7, note, instrument: 'synthBrass', gain: 0.12 });
          events.push({ beat: startBeat + 2, duration: 0.7, note, instrument: 'synthBrass', gain: 0.12 });
        }
      }
    } else if (isBuildup) {
      const step = item.buildupIdx >= 2 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += step) {
        for (const note of chord.pad) {
          events.push({
            beat: startBeat + off,
            duration: step * 0.65,
            note,
            instrument: 'supersaw',
            gain: 0.09 + item.buildupIdx * 0.018,
          });
        }
      }
    } else {
      for (const note of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isIntro ? 3.7 : 1.8,
          note,
          instrument: isIntro ? 'epiano' : 'strings',
          gain: 0.1,
        });
      }
      if (isVerse) {
        // 8분 칩튠 배경 아르페지오
        for (let i = 0; i < 8; i += 1) {
          events.push({
            beat: startBeat + i * 0.5,
            duration: 0.25,
            note: chord.arp[i % chord.arp.length],
            instrument: 'chiptuneLead',
            gain: 0.08,
          });
        }
      }
    }

    // 2. 강력한 EDM 신스베이스 (synthBass)
    if (!isIntro) {
      if (isDrop || isFinale) {
        const bassHits = [
          { off: 0, hi: false, dur: 0.6 },
          { off: 0.75, hi: true, dur: 0.45 },
          { off: 1.5, hi: false, dur: 0.55 },
          { off: 2.25, hi: true, dur: 0.45 },
          { off: 3, hi: false, dur: 0.4 },
          { off: 3.5, hi: true, dur: 0.4 },
        ];
        for (const b of bassHits) {
          events.push({
            beat: startBeat + b.off,
            duration: b.dur,
            note: b.hi ? chord.bassHigh : chord.bass,
            instrument: 'synthBass',
            gain: isFinal ? 0.38 : 0.34,
          });
        }
      } else {
        for (let step = 0; step < activeBeats; step += 1) {
          events.push({ beat: startBeat + step, duration: 0.45, note: chord.bass, instrument: 'synthBass', gain: 0.3 });
          events.push({ beat: startBeat + step + 0.5, duration: 0.38, note: chord.bassHigh, instrument: 'synthBass', gain: 0.24 });
        }
      }
    }

    // 3. 킥
    if (!isIntro) {
      if (isBuildup && item.buildupIdx === 3) {
        for (let off = 0; off < 3; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.16, note: null, instrument: 'kick', gain: 0.54 });
        }
      } else {
        for (let off = 0; off < activeBeats; off += 1) {
          events.push({
            beat: startBeat + off,
            duration: 0.18,
            note: null,
            instrument: 'kick',
            gain: isFinal ? 0.62 : isDrop ? 0.58 : 0.5,
          });
        }
      }
    }

    // 4. 스네어 & 클랩 (빌드업 4->8->16분 폭풍 롤 + 1박 완전 무음!)
    if (isBuildup) {
      if (item.buildupIdx === 0) {
        for (let off = 0; off < 4; off += 1) {
          events.push({ beat: startBeat + off, duration: 0.15, note: null, instrument: 'snare', gain: 0.26 + off * 0.02 });
        }
      } else if (item.buildupIdx === 1) {
        for (let off = 0; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.13, note: null, instrument: 'snare', gain: 0.24 + off * 0.035 });
        }
      } else if (item.buildupIdx === 2) {
        for (let off = 0; off < 4; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: Math.min(0.44, 0.22 + off * 0.055),
          });
        }
      } else {
        // 0~2.75박 16분 초가속 스네어+클랩 폭풍 -> 3~4박 완전 무음!
        for (let off = 0; off < 3; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: Math.min(0.5, 0.28 + off * 0.07),
          });
          if (off % 0.5 === 0) {
            events.push({ beat: startBeat + off, duration: 0.1, note: null, instrument: 'clap', gain: 0.34 });
          }
        }
      }
    } else if (!isIntro) {
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.38 : 0.32 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.4 : 0.34 });
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'clap', gain: isFinal ? 0.36 : 0.3 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'clap', gain: isFinal ? 0.38 : 0.32 });
    }

    // 5. 오프비트 오픈햇 & 16분 하이햇
    if (!isIntro && !isBuildup) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step + 0.5,
          duration: 0.16,
          note: null,
          instrument: 'openHat',
          gain: isFinal ? 0.24 : isDrop ? 0.2 : 0.15,
        });
      }
      if (isDrop || isFinale) {
        for (let off = 0; off < 4; off += 0.25) {
          if (off % 1 === 0.5) continue;
          events.push({ beat: startBeat + off, duration: 0.05, note: null, instrument: 'hat', gain: 0.09 });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (Lv.6 보스, 16분 폭타 계단·트릴·동시타 연타·하프타임 브레이크다운 대비)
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

  // 인트로 워밍업 (4~16박)
  add(4, 0);
  add(5, 2);
  add(6, 3, 1.0);
  add(8, 3);
  add(9, 1);
  add(10, 2);
  add(12, 0);
  add(13, 2);
  add(14, 1, 1.0);

  // 1절 벌스 (16~48박)
  add(16, 0);
  add(17, 2);
  add(18, 0);
  add(19, 3);
  add(20, 1);
  add(21, 3);
  chord(22, 0, 2, 1.0);
  add(24, 0);
  add(25, 2);
  add(26, 1);
  add(27, 0);
  chord(28, 1, 3);
  add(29.5, 3);
  add(30.5, 1);
  add(31, 0);

  add(32, 3);
  add(33, 1);
  add(34, 2);
  chord(35, 1, 3);
  add(36, 3);
  add(37, 1);
  chord(38, 0, 2, 1.0);
  add(40, 0);
  add(41, 2);
  chord(42, 1, 3);
  add(44, 3);
  add(45, 1);
  chord(46, 0, 3, 1.0);

  // 빌드업 채보 빌더 (16분 폭타 가속 + 1박 완전 무음!)
  const addBuildupChart = (baseBeat, isFinal) => {
    add(baseBeat + 0, 0);
    add(baseBeat + 1, 2);
    add(baseBeat + 2, 1);
    add(baseBeat + 3, 3);

    add(baseBeat + 4, 0);
    add(baseBeat + 4.5, 2);
    add(baseBeat + 5, 1);
    add(baseBeat + 6, 2);
    chord(baseBeat + 7, 1, 3);

    add(baseBeat + 8, 0);
    add(baseBeat + 8.5, 1);
    add(baseBeat + 9, 2);
    add(baseBeat + 9.5, 3);
    add(baseBeat + 10, 2);
    add(baseBeat + 10.5, 1);
    chord(baseBeat + 11, 0, 2);

    // 12~14.5박 초가속 16분 계단 + 양손 컷팅 -> 15~16박 무음!
    add(baseBeat + 12, 0);
    add(baseBeat + 12.25, 1);
    add(baseBeat + 12.5, 2);
    add(baseBeat + 12.75, 3);
    add(baseBeat + 13, 3);
    add(baseBeat + 13.25, 2);
    add(baseBeat + 13.5, 1);
    add(baseBeat + 13.75, 0);
    if (isFinal) {
      chord(baseBeat + 14, 0, 3);
      chord(baseBeat + 14.5, 1, 2);
    } else {
      chord(baseBeat + 14, 0, 2);
      chord(baseBeat + 14.5, 1, 3);
    }
  };

  addBuildupChart(48, false);

  // Lv.6 드롭 채보 빌더 (24박 단위)
  const addDropChart = (baseBeat, isFinal, isHighPart) => {
    if (!isHighPart) {
      chord(baseBeat + 0, 0, 3);
      add(baseBeat + 0.75, 2);
      add(baseBeat + 1, 1);
      add(baseBeat + 1.5, 3);
      add(baseBeat + 2, 2);
      add(baseBeat + 2.5, 1);
      add(baseBeat + 3, 0);
      add(baseBeat + 3.25, 1);
      add(baseBeat + 3.5, 2);

      chord(baseBeat + 4, 1, 3);
      add(baseBeat + 5, 0);
      add(baseBeat + 5.25, 1);
      add(baseBeat + 5.5, 2);
      add(baseBeat + 6, 1);
      if (isFinal) chord(baseBeat + 7, 1, 3);
      else add(baseBeat + 7, 2);

      chord(baseBeat + 8, 0, 2);
      add(baseBeat + 8.75, 1);
      add(baseBeat + 9, 3);
      add(baseBeat + 10, 0);
      add(baseBeat + 10.5, 1);
      chord(baseBeat + 11, 2, 3);

      chord(baseBeat + 12, 0, 3);
      add(baseBeat + 13, 2);
      add(baseBeat + 14, 0);
      add(baseBeat + 14.25, 1);
      add(baseBeat + 14.5, 2);
      add(baseBeat + 14.75, 3);
      chord(baseBeat + 15, 1, 3);

      chord(baseBeat + 16, 0, 3);
      add(baseBeat + 17, 2);
      add(baseBeat + 18, 0);
      add(baseBeat + 18.5, 1);
      chord(baseBeat + 19, 2, 3);

      chord(baseBeat + 20, 1, 2);
      add(baseBeat + 21, 0);
      add(baseBeat + 21.25, 1);
      add(baseBeat + 21.5, 2);
      add(baseBeat + 21.75, 3);
      chord(baseBeat + 22, 0, 3, 1.0);
    } else {
      // 하이퍼 클라이맥스 6마디 (24박): 16분 폭타 계단 + 동시타 연타!
      chord(baseBeat + 0, 0, 3);
      add(baseBeat + 1, 3);
      add(baseBeat + 1.25, 2);
      add(baseBeat + 1.5, 1);
      add(baseBeat + 2, 0);
      add(baseBeat + 2.5, 1);
      add(baseBeat + 3, 2);
      add(baseBeat + 3.5, 3);

      chord(baseBeat + 4, 1, 3);
      add(baseBeat + 5, 2);
      add(baseBeat + 6, 0);
      add(baseBeat + 6.25, 1);
      add(baseBeat + 6.5, 2);
      add(baseBeat + 6.75, 3);
      chord(baseBeat + 7, 0, 2);

      chord(baseBeat + 8, 1, 3);
      add(baseBeat + 9, 2);
      chord(baseBeat + 10, 0, 2);
      add(baseBeat + 11, 2);

      chord(baseBeat + 12, 0, 3);
      add(baseBeat + 13, 1);
      add(baseBeat + 14, 3);
      add(baseBeat + 14.25, 2);
      add(baseBeat + 14.5, 1);
      add(baseBeat + 14.75, 0);
      chord(baseBeat + 15, 0, 3);

      chord(baseBeat + 16, 1, 3);
      add(baseBeat + 17, 3);
      add(baseBeat + 17.25, 2);
      add(baseBeat + 17.5, 1);
      add(baseBeat + 17.75, 0);
      add(baseBeat + 18.5, 1);
      add(baseBeat + 19, 2);
      add(baseBeat + 19.5, 3);

      chord(baseBeat + 20, 0, 2);
      add(baseBeat + 21, 1);
      add(baseBeat + 22, 0);
      add(baseBeat + 22.25, 1);
      add(baseBeat + 22.5, 2);
      add(baseBeat + 22.75, 3);
      if (isFinal) {
        chord(baseBeat + 23, 0, 3);
        chord(baseBeat + 23.5, 1, 2);
      } else {
        chord(baseBeat + 23, 0, 3);
      }
    }
  };

  // 1차 드롭 (64~120박)
  addDropChart(64, false, false);
  chord(88, 0, 3);
  add(89.5, 2);
  add(90.5, 0);
  add(92, 0);
  add(92.5, 1);
  add(93, 2);
  add(93.5, 3);
  chord(94, 0, 3, 1.0);
  addDropChart(96, false, true);

  // 하프타임 브레이크다운 (120~152박): 여유로운 롱노트 대비
  add(120, 3, 1.5);
  add(122, 1, 1.5);
  add(124, 0, 1.5);
  add(126, 2, 1.5);
  add(128, 2, 1.5);
  add(130, 0, 1.5);
  add(132, 1, 1.5);
  add(134, 3, 1.5);

  add(136, 0);
  add(137, 2);
  add(138, 3);
  add(139, 1);
  add(140, 2);
  add(142, 1, 1.25);
  add(144, 0);
  add(145, 2);
  add(146, 3, 1.25);
  add(148, 3);
  add(148.5, 2);
  add(149, 1);
  add(149.5, 0);
  chord(150, 0, 3, 1.25);

  // 2절 에너지 변주 (152~176박)
  chord(152, 0, 3);
  add(153.5, 2);
  add(154.5, 1);
  add(156, 2);
  add(157, 3);
  add(158, 0, 1.0);

  chord(160, 1, 3);
  add(161, 0);
  add(161.25, 1);
  add(161.5, 2);
  add(163, 1);
  add(164, 2);
  add(166, 0);
  add(166.25, 1);
  add(166.5, 2);
  add(166.75, 3);
  chord(167, 1, 3);

  chord(168, 0, 2);
  add(169.5, 2);
  add(170.5, 1);
  add(172, 0);
  add(173, 2);
  chord(174, 0, 3, 1.0);

  // 파이널 4마디 빌드업 (176~192박)
  addBuildupChart(176, true);

  // 파이널 보스 하이퍼 드롭 (192~240박, +2 반음 전조 최고 밀도!)
  addDropChart(192, true, false);
  addDropChart(216, true, true);

  // 피날레 & 엔딩 (240~252박)
  chord(240, 0, 3);
  add(241, 1);
  add(241.5, 2);
  chord(242, 1, 3, 1.0);
  add(244, 3);
  add(244.5, 2);
  add(245, 1);
  add(245.5, 2);
  add(246, 0);
  add(246.25, 1);
  add(246.5, 2);
  chord(247, 1, 3);
  chord(248, 0, 3, 3.0);

  return notes;
}

const NOTES = buildNotes();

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
  return chord.arp[1] || 'G#5';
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

export const pastelOverdrive = {
  id: 'pastel-overdrive',
  title: '파스텔 오버드라이브',
  subtitle: 'Pastel Overdrive',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '어려움',
  level: 6,
  durationSec: DURATION_SEC,
  accentColor: '#5eead4',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
