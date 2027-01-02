// 네온 댄스플로어 - 142 BPM 일렉트로 클럽 댄스 오리지널 곡 및 4키 채보 (보통 Lv.4)

const BPM = 142;
const DURATION_SEC = 103;
const KEY_INSTRUMENT = 'supersaw';
const PREVIEW_START_BEAT = 176;

const AUDIO_PROFILE = {
  reverbReturn: 0.20,
  lowShelfGainDb: 5.5,
  highShelfGainDb: 2.8,
  compThreshold: -8,
  drumKit: 'edm909',
  hitSoundStyle: 'edm',
};

// 반음 전조 및 옥타브 이동 유틸리티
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

// 기본 코드 진행 구성음 (Em / G 메이저 계열 클럽 댄스 진행)
const BASE_CHORDS = {
  Em7: {
    bass: 'E2',
    bassHigh: 'E3',
    pad: ['E3', 'G3', 'B3', 'D4'],
    brass: ['E4', 'G4', 'B4'],
    arp: ['E4', 'G4', 'B4', 'D5'],
  },
  Cmaj7: {
    bass: 'C2',
    bassHigh: 'C3',
    pad: ['C3', 'E3', 'G3', 'B3'],
    brass: ['C4', 'E4', 'G4'],
    arp: ['C4', 'E4', 'G4', 'B4'],
  },
  Gmaj7: {
    bass: 'G2',
    bassHigh: 'G3',
    pad: ['G3', 'B3', 'D4', 'F#4'],
    brass: ['G4', 'B4', 'D5'],
    arp: ['G4', 'B4', 'D5', 'F#5'],
  },
  D6: {
    bass: 'D2',
    bassHigh: 'D3',
    pad: ['D3', 'F#3', 'A3', 'B3'],
    brass: ['D4', 'F#4', 'A4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
  Am7: {
    bass: 'A2',
    bassHigh: 'A3',
    pad: ['A3', 'C4', 'E4', 'G4'],
    brass: ['A4', 'C5', 'E5'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  Bm7: {
    bass: 'B2',
    bassHigh: 'B3',
    pad: ['B3', 'D4', 'F#4', 'A4'],
    brass: ['B4', 'D5', 'F#5'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
  },
  D7: {
    bass: 'D2',
    bassHigh: 'D3',
    pad: ['D3', 'F#3', 'A3', 'C4'],
    brass: ['D4', 'F#4', 'A4'],
    arp: ['D4', 'F#4', 'A4', 'C5'],
  },
};

function getChord(name, transpose = 0) {
  const base = BASE_CHORDS[name] || BASE_CHORDS.Em7;
  if (transpose === 0) return base;
  return {
    bass: transposeNote(base.bass, transpose),
    bassHigh: transposeNote(base.bassHigh, transpose),
    pad: base.pad.map((n) => transposeNote(n, transpose)),
    brass: base.brass.map((n) => transposeNote(n, transpose)),
    arp: base.arp.map((n) => transposeNote(n, transpose)),
  };
}

// 마디별 코드 진행 (총 60마디 = 240박, 약 101.4초 + 여운 = 103초)
// 마디 46부터 Em -> F#m (+2 반음 전조)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Em7', section: 'intro', transpose: 0 },
  { bar: 1, chord: 'Cmaj7', section: 'intro', transpose: 0 },
  // 1절 벌스 A (마디 2~5, 8~24박)
  { bar: 2, chord: 'Em7', section: 'verseA', transpose: 0 },
  { bar: 3, chord: 'Cmaj7', section: 'verseA', transpose: 0 },
  { bar: 4, chord: 'Gmaj7', section: 'verseA', transpose: 0 },
  { bar: 5, chord: 'D6', section: 'verseA', transpose: 0 },
  // 1절 벌스 B (마디 6~9, 24~40박)
  { bar: 6, chord: 'Em7', section: 'verseB', transpose: 0 },
  { bar: 7, chord: 'Cmaj7', section: 'verseB', transpose: 0 },
  { bar: 8, chord: 'Am7', section: 'verseB', transpose: 0 },
  { bar: 9, chord: 'D7', section: 'verseB', transpose: 0 },
  // 1차 프리코러스 & 빌드업 (마디 10~13, 40~56박, 마지막 1박 완전 무음 브레이크)
  { bar: 10, chord: 'Cmaj7', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 11, chord: 'D6', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 12, chord: 'Em7', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 13, chord: 'D7', section: 'buildup1', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 1차 클럽 드롭 A (마디 14~17, 56~72박)
  { bar: 14, chord: 'Em7', section: 'drop1', dropImpact: true, transpose: 0 },
  { bar: 15, chord: 'Cmaj7', section: 'drop1', transpose: 0 },
  { bar: 16, chord: 'Gmaj7', section: 'drop1', transpose: 0 },
  { bar: 17, chord: 'D6', section: 'drop1', transpose: 0 },
  // 1차 클럽 드롭 B (마디 18~21, 72~88박)
  { bar: 18, chord: 'Em7', section: 'drop1', crash: true, transpose: 0 },
  { bar: 19, chord: 'Cmaj7', section: 'drop1', transpose: 0 },
  { bar: 20, chord: 'Am7', section: 'drop1', transpose: 0 },
  { bar: 21, chord: 'D7', section: 'drop1', transpose: 0 },
  // 클럽 브레이크다운 (마디 22~29, 88~120박, 로즈 EP + 패드만 남겨 극적 대비)
  { bar: 22, chord: 'Cmaj7', section: 'breakdownA', transpose: 0 },
  { bar: 23, chord: 'D6', section: 'breakdownA', transpose: 0 },
  { bar: 24, chord: 'Em7', section: 'breakdownA', transpose: 0 },
  { bar: 25, chord: 'Bm7', section: 'breakdownA', transpose: 0 },
  { bar: 26, chord: 'Cmaj7', section: 'breakdownB', transpose: 0 },
  { bar: 27, chord: 'Am7', section: 'breakdownB', transpose: 0 },
  { bar: 28, chord: 'Bm7', section: 'breakdownB', transpose: 0 },
  { bar: 29, chord: 'D7', section: 'breakdownB', fill: true, transpose: 0 },
  // 2절 업템포 신스브라스 변주 A (마디 30~33, 120~136박)
  { bar: 30, chord: 'Em7', section: 'verse2A', crash: true, transpose: 0 },
  { bar: 31, chord: 'Cmaj7', section: 'verse2A', transpose: 0 },
  { bar: 32, chord: 'Gmaj7', section: 'verse2A', transpose: 0 },
  { bar: 33, chord: 'D6', section: 'verse2A', transpose: 0 },
  // 2절 업템포 신스브라스 변주 B (마디 34~37, 136~152박)
  { bar: 34, chord: 'Em7', section: 'verse2B', transpose: 0 },
  { bar: 35, chord: 'Cmaj7', section: 'verse2B', transpose: 0 },
  { bar: 36, chord: 'Am7', section: 'verse2B', transpose: 0 },
  { bar: 37, chord: 'D7', section: 'verse2B', transpose: 0 },
  // 2절 프리코러스 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Cmaj7', section: 'pre2', transpose: 0 },
  { bar: 39, chord: 'D6', section: 'pre2', transpose: 0 },
  { bar: 40, chord: 'Em7', section: 'pre2', transpose: 0 },
  { bar: 41, chord: 'Bm7', section: 'pre2', transpose: 0 },
  // 파이널 4마디 빌드업 (마디 42~45, 168~184박, 마지막 1박 완전 무음 브레이크!)
  { bar: 42, chord: 'Cmaj7', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 43, chord: 'D6', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 44, chord: 'Em7', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 45, chord: 'D7', section: 'buildup2', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 파이널 클럽 드롭 A - Em -> F#m (+2 반음 전조 대폭발! 마디 46~49, 184~200박)
  { bar: 46, chord: 'Em7', section: 'finalDrop', dropImpact: true, transpose: 2 },
  { bar: 47, chord: 'Cmaj7', section: 'finalDrop', transpose: 2 },
  { bar: 48, chord: 'Gmaj7', section: 'finalDrop', transpose: 2 },
  { bar: 49, chord: 'D6', section: 'finalDrop', transpose: 2 },
  // 파이널 클럽 드롭 B (마디 50~53, 200~216박)
  { bar: 50, chord: 'Em7', section: 'finalDrop', crash: true, transpose: 2 },
  { bar: 51, chord: 'Cmaj7', section: 'finalDrop', transpose: 2 },
  { bar: 52, chord: 'Am7', section: 'finalDrop', transpose: 2 },
  { bar: 53, chord: 'D7', section: 'finalDrop', transpose: 2 },
  // 화려한 피날레 아웃트로 (마디 54~57, 216~232박)
  { bar: 54, chord: 'Em7', section: 'outro', crash: true, transpose: 2 },
  { bar: 55, chord: 'Cmaj7', section: 'outro', transpose: 2 },
  { bar: 56, chord: 'Gmaj7', section: 'outro', transpose: 2 },
  { bar: 57, chord: 'D6', section: 'outro', transpose: 2 },
  // 피날레 상승 & 엔딩 (마디 58~59, 232~240박)
  { bar: 58, chord: 'D7', section: 'endingPre', transpose: 2 },
  { bar: 59, chord: 'Em7', section: 'ending', dropImpact: true, transpose: 2 },
];

// 섹션별 키음 악기 전환 규칙
function getSectionInstrument(section) {
  if (section === 'intro' || section === 'breakdownA' || section === 'breakdownB') return 'rhodes';
  if (section === 'verseA' || section === 'verseB') return 'rhodes';
  if (section === 'verse2A' || section === 'verse2B' || section === 'pre2') return 'synthBrass';
  return 'supersaw';
}

// 메인 멜로디 이벤트 생성 (섹션별 악기 전환 + 파이널 +2반음 전조 및 옥타브 더블링)
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat, duration, note, instrument, gain });
  };

  // 인트로 (0~8박): 반짝이는 로즈 EP + 신스브라스 신호탄
  push(0, 0.5, 'E4', 'rhodes', 0.24);
  push(0.5, 0.5, 'G4', 'rhodes', 0.24);
  push(1, 0.5, 'B4', 'rhodes', 0.26);
  push(1.5, 0.5, 'A4', 'rhodes', 0.24);
  push(2, 1.0, 'G4', 'rhodes', 0.26);
  push(3, 0.75, 'F#4', 'rhodes', 0.24);
  push(4, 0.75, 'E4', 'synthBrass', 0.28);
  push(5, 0.75, 'G4', 'synthBrass', 0.28);
  push(6, 1.0, 'B4', 'synthBrass', 0.3);
  push(7, 0.75, 'D5', 'synthBrass', 0.3);

  // 1절 벌스 A (8~24박): 펑키 싱코페이션 로즈 EP
  push(8, 0.75, 'B4', 'rhodes', 0.28);
  push(9, 0.45, 'A4', 'rhodes', 0.26);
  push(9.5, 0.45, 'G4', 'rhodes', 0.28);
  push(10.5, 0.75, 'E4', 'rhodes', 0.28);
  push(11.5, 0.45, 'G4', 'rhodes', 0.28);
  push(12, 0.75, 'G4', 'rhodes', 0.28);
  push(13, 0.45, 'A4', 'rhodes', 0.28);
  push(13.5, 0.45, 'B4', 'rhodes', 0.3);
  push(14.5, 1.0, 'E4', 'rhodes', 0.28);
  push(16, 0.75, 'D4', 'rhodes', 0.28);
  push(17, 0.45, 'G4', 'rhodes', 0.28);
  push(17.5, 0.45, 'A4', 'rhodes', 0.3);
  push(18.5, 0.75, 'B4', 'rhodes', 0.3);
  push(19.5, 0.45, 'A4', 'rhodes', 0.28);
  push(20, 0.75, 'A4', 'rhodes', 0.28);
  push(21, 0.45, 'G4', 'rhodes', 0.28);
  push(21.5, 0.45, 'F#4', 'rhodes', 0.28);
  push(22, 1.2, 'D4', 'rhodes', 0.28);

  // 1절 벌스 B (24~40박): 로즈 EP -> 신스브라스 포인트 합류
  push(24, 0.45, 'E4', 'rhodes', 0.28);
  push(24.5, 0.45, 'G4', 'rhodes', 0.28);
  push(25, 0.75, 'B4', 'rhodes', 0.3);
  push(26, 0.75, 'D5', 'synthBrass', 0.32);
  push(27, 0.75, 'B4', 'synthBrass', 0.3);
  push(28, 0.45, 'C5', 'rhodes', 0.3);
  push(28.5, 0.45, 'B4', 'rhodes', 0.28);
  push(29.5, 0.75, 'A4', 'rhodes', 0.28);
  push(30.5, 1.0, 'G4', 'rhodes', 0.3);
  push(32, 0.75, 'A4', 'synthBrass', 0.3);
  push(33, 0.45, 'B4', 'synthBrass', 0.3);
  push(33.5, 0.45, 'C5', 'synthBrass', 0.32);
  push(34.5, 0.75, 'B4', 'synthBrass', 0.3);
  push(35.5, 0.45, 'A4', 'synthBrass', 0.28);
  push(36, 0.45, 'F#4', 'synthBrass', 0.3);
  push(36.5, 0.45, 'A4', 'synthBrass', 0.3);
  push(37, 0.75, 'C5', 'synthBrass', 0.32);
  push(38, 1.2, 'D5', 'synthBrass', 0.34);

  // 1차 빌드업 (40~56박, 55~56박 완전 무음 브레이크!)
  push(40, 0.75, 'E4', 'synthBrass', 0.3);
  push(41, 0.75, 'G4', 'synthBrass', 0.3);
  push(42, 0.45, 'B4', 'synthBrass', 0.32);
  push(42.5, 0.45, 'C5', 'synthBrass', 0.32);
  push(43, 0.75, 'B4', 'synthBrass', 0.32);
  push(44, 0.75, 'A4', 'synthBrass', 0.3);
  push(45, 0.75, 'B4', 'synthBrass', 0.32);
  push(46, 0.75, 'D5', 'synthBrass', 0.34);
  push(47, 0.75, 'E5', 'supersaw', 0.34);
  // 가속 8분 -> 16분 상승 후 54.5에서 컷!
  push(48, 0.45, 'E5', 'supersaw', 0.32);
  push(48.5, 0.45, 'D5', 'supersaw', 0.32);
  push(49, 0.45, 'B4', 'supersaw', 0.32);
  push(49.5, 0.45, 'D5', 'supersaw', 0.34);
  push(50, 0.45, 'E5', 'supersaw', 0.34);
  push(50.5, 0.45, 'F#5', 'supersaw', 0.34);
  push(51, 0.45, 'E5', 'supersaw', 0.34);
  push(51.5, 0.45, 'D5', 'supersaw', 0.34);
  push(52, 0.24, 'A4', 'supersaw', 0.34);
  push(52.25, 0.24, 'B4', 'supersaw', 0.34);
  push(52.5, 0.24, 'C5', 'supersaw', 0.36);
  push(52.75, 0.24, 'D5', 'supersaw', 0.36);
  push(53, 0.24, 'E5', 'supersaw', 0.36);
  push(53.25, 0.24, 'F#5', 'supersaw', 0.38);
  push(53.5, 0.24, 'G5', 'supersaw', 0.38);
  push(53.75, 0.24, 'F#5', 'supersaw', 0.38);
  push(54, 0.5, 'E5', 'supersaw', 0.4);
  push(54.5, 0.4, 'F#5', 'supersaw', 0.4);
  // 55~56박 완전 정적 브레이크!

  // 1차 클럽 드롭 (56~88박): 폭발적인 슈퍼소우 리드 + 16분음표 포인트
  const addDropPhrase = (baseBeat, transpose, isFinal) => {
    const t = (n) => transposeNote(n, transpose);
    const g = isFinal ? 0.38 : 0.34;
    const leadInst = 'supersaw';
    const subInst = 'synthBrass';

    const addHit = (off, dur, note, gainScale = 1, doubleOct = false) => {
      push(baseBeat + off, dur, t(note), leadInst, Math.min(0.42, g * gainScale));
      if (doubleOct) {
        push(baseBeat + off, dur, t(transposeNote(note, -12)), subInst, Math.min(0.34, g * 0.78));
      }
    };

    // 마디 0 (Em7 / F#m7)
    addHit(0, 0.7, 'E5', 1.08, isFinal);
    addHit(0.75, 0.24, 'D5', 0.94);
    addHit(1, 0.45, 'E5', 1.0);
    addHit(1.5, 0.45, 'B4', 0.96);
    addHit(2, 0.45, 'G4', 0.96);
    addHit(2.5, 0.45, 'B4', 0.98);
    addHit(3, 0.24, 'D5', 0.98);
    addHit(3.25, 0.24, 'E5', 1.0);
    addHit(3.5, 0.45, 'G5', 1.04);

    // 마디 1 (Cmaj7 / Dmaj7)
    addHit(4, 0.7, 'E5', 1.05, isFinal);
    addHit(5, 0.45, 'C5', 0.96);
    addHit(5.5, 0.45, 'B4', 0.96);
    addHit(6, 0.7, 'G4', 1.0);
    addHit(7, 0.45, 'B4', 0.98);
    addHit(7.5, 0.45, 'C5', 1.0);

    // 마디 2 (Gmaj7 / Amaj7)
    addHit(8, 0.7, 'D5', 1.08, isFinal);
    addHit(8.75, 0.24, 'B4', 0.94);
    addHit(9, 0.45, 'D5', 1.0);
    addHit(9.5, 0.45, 'G4', 0.96);
    addHit(10, 0.45, 'A4', 0.96);
    addHit(10.5, 0.45, 'B4', 0.98);
    addHit(11, 0.45, 'D5', 1.0);
    addHit(11.5, 0.45, 'F#5', 1.04);

    // 마디 3 (D6 / E6)
    addHit(12, 0.7, 'A4', 1.02, isFinal);
    addHit(13, 0.24, 'B4', 0.96);
    addHit(13.25, 0.24, 'D5', 0.98);
    addHit(13.5, 0.45, 'E5', 1.02);
    addHit(14, 1.2, 'F#5', 1.08, isFinal);

    // 마디 4 (Em7 / F#m7)
    addHit(16, 0.7, 'G5', 1.1, isFinal);
    addHit(16.75, 0.24, 'F#5', 0.98);
    addHit(17, 0.45, 'E5', 1.02);
    addHit(17.5, 0.45, 'D5', 0.98);
    addHit(18, 0.45, 'B4', 0.98);
    addHit(18.5, 0.45, 'D5', 1.0);
    addHit(19, 0.45, 'E5', 1.02);
    addHit(19.5, 0.45, 'G5', 1.06);

    // 마디 5 (Cmaj7 / Dmaj7)
    addHit(20, 0.7, 'E5', 1.05, isFinal);
    addHit(21, 0.45, 'D5', 0.98);
    addHit(21.5, 0.45, 'C5', 0.98);
    addHit(22, 1.2, 'B4', 1.02);

    // 마디 6 (Am7 / Bm7)
    addHit(24, 0.7, 'C5', 1.08, isFinal);
    addHit(25, 0.45, 'B4', 0.98);
    addHit(25.5, 0.45, 'A4', 0.96);
    addHit(26, 0.45, 'G4', 0.96);
    addHit(26.5, 0.45, 'A4', 0.98);
    addHit(27, 0.45, 'B4', 1.0);
    addHit(27.5, 0.45, 'C5', 1.02);

    // 마디 7 (D7 / E7)
    addHit(28, 0.45, 'D5', 1.04, isFinal);
    addHit(28.5, 0.45, 'E5', 1.04);
    addHit(29, 0.45, 'F#5', 1.06);
    addHit(29.5, 0.45, 'D5', 1.02);
    addHit(30, 1.5, 'A4', 1.06, isFinal);
  };

  addDropPhrase(56, 0, false);

  // 클럽 브레이크다운 (88~120박): 로즈 EP 서정적 솔로 & 여백 대비
  push(88, 1.8, 'G4', 'rhodes', 0.28);
  push(90, 1.8, 'E4', 'rhodes', 0.26);
  push(92, 1.8, 'F#4', 'rhodes', 0.28);
  push(94, 1.8, 'D5', 'rhodes', 0.3);
  push(96, 1.5, 'B4', 'rhodes', 0.28);
  push(98, 0.9, 'G4', 'rhodes', 0.26);
  push(99, 0.9, 'E4', 'rhodes', 0.26);
  push(100, 1.8, 'F#4', 'rhodes', 0.28);
  push(102, 1.8, 'B4', 'rhodes', 0.3);
  // 브레이크다운 후반 (104~120박): 서서히 깨어나는 리듬
  push(104, 0.9, 'G4', 'rhodes', 0.28);
  push(105, 0.9, 'B4', 'rhodes', 0.28);
  push(106, 0.9, 'C5', 'rhodes', 0.3);
  push(107, 0.9, 'G4', 'rhodes', 0.28);
  push(108, 0.9, 'A4', 'rhodes', 0.28);
  push(109, 0.9, 'C5', 'rhodes', 0.3);
  push(110, 1.5, 'E5', 'rhodes', 0.32);
  push(112, 0.75, 'D5', 'rhodes', 0.3);
  push(113, 0.75, 'B4', 'rhodes', 0.28);
  push(114, 0.75, 'A4', 'rhodes', 0.28);
  push(115, 0.75, 'B4', 'rhodes', 0.3);
  push(116, 0.45, 'C5', 'synthBrass', 0.3);
  push(116.5, 0.45, 'D5', 'synthBrass', 0.32);
  push(117, 0.45, 'E5', 'synthBrass', 0.32);
  push(117.5, 0.45, 'F#5', 'synthBrass', 0.34);
  push(118, 1.5, 'D5', 'synthBrass', 0.34);

  // 2절 업템포 변주 (120~152박): 강렬한 신스브라스 컷팅 리프
  push(120, 0.75, 'B4', 'synthBrass', 0.32);
  push(121, 0.45, 'A4', 'synthBrass', 0.3);
  push(121.5, 0.45, 'G4', 'synthBrass', 0.3);
  push(122, 0.75, 'B4', 'synthBrass', 0.32);
  push(123, 0.75, 'D5', 'synthBrass', 0.34);
  push(124, 0.75, 'C5', 'synthBrass', 0.32);
  push(125, 0.45, 'B4', 'synthBrass', 0.3);
  push(125.5, 0.45, 'G4', 'synthBrass', 0.3);
  push(126.5, 1.0, 'E4', 'synthBrass', 0.32);
  push(128, 0.75, 'G4', 'synthBrass', 0.32);
  push(129, 0.45, 'B4', 'synthBrass', 0.32);
  push(129.5, 0.45, 'D5', 'synthBrass', 0.34);
  push(130.5, 0.75, 'B4', 'synthBrass', 0.32);
  push(131.5, 0.45, 'A4', 'synthBrass', 0.3);
  push(132, 0.75, 'A4', 'synthBrass', 0.32);
  push(133, 0.45, 'B4', 'synthBrass', 0.32);
  push(133.5, 0.45, 'A4', 'synthBrass', 0.3);
  push(134, 1.2, 'F#4', 'synthBrass', 0.32);

  push(136, 0.45, 'E4', 'synthBrass', 0.32);
  push(136.5, 0.45, 'G4', 'synthBrass', 0.32);
  push(137, 0.75, 'B4', 'synthBrass', 0.34);
  push(138, 0.75, 'E5', 'synthBrass', 0.34);
  push(139, 0.75, 'D5', 'synthBrass', 0.32);
  push(140, 0.45, 'C5', 'synthBrass', 0.32);
  push(140.5, 0.45, 'B4', 'synthBrass', 0.32);
  push(141, 0.75, 'G4', 'synthBrass', 0.32);
  push(142, 1.2, 'E4', 'synthBrass', 0.32);
  push(144, 0.75, 'A4', 'synthBrass', 0.32);
  push(145, 0.45, 'C5', 'synthBrass', 0.34);
  push(145.5, 0.45, 'E5', 'synthBrass', 0.34);
  push(146, 0.75, 'D5', 'synthBrass', 0.34);
  push(147, 0.75, 'C5', 'synthBrass', 0.32);
  push(148, 0.45, 'A4', 'synthBrass', 0.32);
  push(148.5, 0.45, 'B4', 'synthBrass', 0.32);
  push(149, 0.75, 'C5', 'synthBrass', 0.34);
  push(150, 1.2, 'D5', 'synthBrass', 0.34);

  // 2절 프리코러스 (152~168박)
  push(152, 0.75, 'G4', 'synthBrass', 0.32);
  push(153, 0.75, 'B4', 'synthBrass', 0.32);
  push(154, 0.75, 'C5', 'synthBrass', 0.34);
  push(155, 0.75, 'B4', 'synthBrass', 0.32);
  push(156, 0.75, 'A4', 'synthBrass', 0.32);
  push(157, 0.75, 'B4', 'synthBrass', 0.32);
  push(158, 1.5, 'D5', 'synthBrass', 0.34);
  push(160, 0.75, 'E5', 'supersaw', 0.34);
  push(161, 0.75, 'D5', 'supersaw', 0.32);
  push(162, 0.45, 'B4', 'supersaw', 0.32);
  push(162.5, 0.45, 'A4', 'supersaw', 0.32);
  push(163, 0.75, 'G4', 'supersaw', 0.32);
  push(164, 0.75, 'F#4', 'supersaw', 0.32);
  push(165, 0.75, 'B4', 'supersaw', 0.34);
  push(166, 1.5, 'D5', 'supersaw', 0.34);

  // 파이널 4마디 빌드업 (168~184박, 183~184박 완전 무음 브레이크!)
  push(168, 0.75, 'G4', 'supersaw', 0.32);
  push(169, 0.75, 'B4', 'supersaw', 0.34);
  push(170, 0.75, 'C5', 'supersaw', 0.34);
  push(171, 0.75, 'E5', 'supersaw', 0.36);
  push(172, 0.45, 'A4', 'supersaw', 0.34);
  push(172.5, 0.45, 'B4', 'supersaw', 0.34);
  push(173, 0.45, 'D5', 'supersaw', 0.36);
  push(173.5, 0.45, 'F#5', 'supersaw', 0.36);
  push(174, 0.75, 'D5', 'supersaw', 0.36);
  push(175, 0.75, 'F#5', 'supersaw', 0.38);
  push(176, 0.45, 'E5', 'supersaw', 0.36);
  push(176.5, 0.45, 'D5', 'supersaw', 0.36);
  push(177, 0.45, 'B4', 'supersaw', 0.36);
  push(177.5, 0.45, 'E5', 'supersaw', 0.38);
  push(178, 0.45, 'F#5', 'supersaw', 0.38);
  push(178.5, 0.45, 'G5', 'supersaw', 0.38);
  push(179, 0.45, 'F#5', 'supersaw', 0.38);
  push(179.5, 0.45, 'E5', 'supersaw', 0.38);
  // 180~182.75: 16분음표 초가속 상승 후 183박 완전 무음!
  push(180, 0.24, 'C5', 'supersaw', 0.36);
  push(180.25, 0.24, 'D5', 'supersaw', 0.36);
  push(180.5, 0.24, 'E5', 'supersaw', 0.38);
  push(180.75, 0.24, 'F#5', 'supersaw', 0.38);
  push(181, 0.24, 'G5', 'supersaw', 0.38);
  push(181.25, 0.24, 'F#5', 'supersaw', 0.38);
  push(181.5, 0.24, 'G5', 'supersaw', 0.4);
  push(181.75, 0.24, 'A5', 'supersaw', 0.4);
  push(182, 0.5, 'G5', 'supersaw', 0.42);
  push(182.5, 0.4, 'F#5', 'supersaw', 0.42);
  // 183~184박 완전 무음 브레이크!

  // 파이널 클럽 드롭 (184~216박): Em -> F#m (+2 반음 전조 + 옥타브 더블링!)
  addDropPhrase(184, 2, true);

  // 피날레 아웃트로 & 엔딩 (216~240박, F#m 전조 유지)
  const tf = (n) => transposeNote(n, 2);
  push(216, 0.75, tf('E5'), 'supersaw', 0.38);
  push(216, 0.75, tf('E4'), 'synthBrass', 0.3);
  push(217.5, 0.45, tf('D5'), 'supersaw', 0.34);
  push(218, 0.75, tf('B4'), 'supersaw', 0.34);
  push(219, 0.75, tf('G4'), 'supersaw', 0.34);
  push(220, 0.75, tf('C5'), 'supersaw', 0.36);
  push(221.5, 0.45, tf('B4'), 'supersaw', 0.34);
  push(222, 1.2, tf('G4'), 'supersaw', 0.36);
  push(224, 0.75, tf('D5'), 'supersaw', 0.38);
  push(224, 0.75, tf('D4'), 'synthBrass', 0.3);
  push(225, 0.75, tf('B4'), 'supersaw', 0.34);
  push(226, 0.75, tf('G4'), 'supersaw', 0.34);
  push(227, 0.75, tf('B4'), 'supersaw', 0.36);
  push(228, 0.75, tf('A4'), 'supersaw', 0.36);
  push(229, 0.45, tf('B4'), 'supersaw', 0.36);
  push(229.5, 0.45, tf('C5'), 'supersaw', 0.36);
  push(230, 1.2, tf('D5'), 'supersaw', 0.38);
  push(232, 0.45, tf('C5'), 'supersaw', 0.36);
  push(232.5, 0.45, tf('D5'), 'supersaw', 0.36);
  push(233, 0.45, tf('E5'), 'supersaw', 0.38);
  push(233.5, 0.45, tf('F#5'), 'supersaw', 0.38);
  push(234, 0.75, tf('G5'), 'supersaw', 0.4);
  push(235, 0.75, tf('F#5'), 'supersaw', 0.4);
  push(236, 3.0, tf('E5'), 'supersaw', 0.42);
  push(236, 3.0, tf('E4'), 'synthBrass', 0.34);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 반주(포온더플로어 킥, 16분 신스베이스, 오프비트 오픈햇, 클랩/스네어, 로즈EP, 슈퍼소우, 라이저/서브드롭/크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = getChord(item.chord, item.transpose);
    const { section } = item;
    const isIntro = section === 'intro';
    const isVerse = section === 'verseA' || section === 'verseB';
    const isVerse2 = section === 'verse2A' || section === 'verse2B';
    const isPre2 = section === 'pre2';
    const isBuildup1 = section === 'buildup1';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isDrop1 = section === 'drop1';
    const isFinal = section === 'finalDrop';
    const isDrop = isDrop1 || isFinal;
    const isBreakdownA = section === 'breakdownA';
    const isBreakdownB = section === 'breakdownB';
    const isOutro = section === 'outro';
    const isEndingPre = section === 'endingPre';
    const isEnding = section === 'ending';

    // 드롭 대폭발 임팩트 (subDrop + crash)
    if (item.dropImpact) {
      events.push({
        beat: startBeat,
        duration: 2.5,
        note: null,
        instrument: 'subDrop',
        gain: isFinal || isEnding ? 0.54 : 0.46,
      });
      events.push({
        beat: startBeat,
        duration: 2.8,
        note: null,
        instrument: 'crash',
        gain: isFinal || isEnding ? 0.46 : 0.38,
      });
    } else if (item.crash) {
      events.push({
        beat: startBeat,
        duration: 2.2,
        note: null,
        instrument: 'crash',
        gain: isFinal ? 0.4 : 0.32,
      });
    }

    // 4마디 빌드업 시작 시 상승 라이저(riser) (마지막 1박 무음 브레이크 직전까지 15박 상승!)
    if (isBuildup && item.buildupIdx === 0) {
      events.push({
        beat: startBeat,
        duration: 15.0,
        note: null,
        instrument: 'riser',
        gain: isBuildup2 ? 0.42 : 0.34,
      });
    }

    // 엔딩 마디
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.6, note, instrument: 'rhodes', gain: 0.14 });
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'supersaw', gain: 0.14 });
      }
      events.push({ beat: startBeat, duration: 3.4, note: chord.bass, instrument: 'synthBass', gain: 0.38 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.6 });
      continue;
    }

    // 브레이크다운 A: 로즈 EP + 따뜻한 스트링 패드만 남겨 극적 정적 대비
    if (isBreakdownA) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'rhodes', gain: 0.13 });
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'strings', gain: 0.1 });
      }
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.22 });
      continue;
    }

    // 마지막 1박 완전 무음 브레이크 마디 처리
    const activeBeats = item.silenceLastBeat ? 3 : 4;

    // 1. 코드 패드 & 펌핑 신스 코드
    if (isDrop || isOutro) {
      // 클럽 펌핑 슈퍼소우 + 신스브라스 스탭 (오프비트 펌핑감)
      for (const offset of [0, 1.5, 2.5, 3.5]) {
        for (const note of chord.pad) {
          events.push({
            beat: startBeat + offset,
            duration: 0.45,
            note,
            instrument: 'supersaw',
            gain: isFinal ? 0.13 : 0.11,
          });
        }
      }
      if (isFinal) {
        for (const note of chord.brass) {
          events.push({ beat: startBeat, duration: 0.8, note, instrument: 'synthBrass', gain: 0.14 });
          events.push({ beat: startBeat + 2, duration: 0.8, note, instrument: 'synthBrass', gain: 0.13 });
        }
      }
    } else if (isBuildup) {
      const step = item.buildupIdx >= 2 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += step) {
        for (const note of chord.pad) {
          events.push({
            beat: startBeat + off,
            duration: step * 0.7,
            note,
            instrument: item.buildupIdx >= 2 ? 'supersaw' : 'rhodes',
            gain: 0.09 + item.buildupIdx * 0.015,
          });
        }
      }
    } else {
      const stabOffsets = isIntro || isBreakdownB || isEndingPre ? [0, 2] : [0, 1.5, 3];
      for (const offset of stabOffsets) {
        for (const note of chord.pad) {
          events.push({
            beat: startBeat + offset,
            duration: isIntro || isBreakdownB ? 1.6 : 0.65,
            note,
            instrument: isVerse2 || isPre2 ? 'synthBrass' : 'rhodes',
            gain: isVerse2 ? 0.11 : 0.1,
          });
        }
      }
    }

    // 2. 16분음표 클럽 신스베이스 펌핑 (synthBass)
    if (!isIntro) {
      if (isDrop || isVerse2 || isOutro) {
        // 16분음표 펌핑 베이스: 킥(정박) 직후 엇박 16분음표가 강하게 밀어줌
        const pattern = [
          { off: 0, hi: false, g: 0.34 },
          { off: 0.5, hi: true, g: 0.3 },
          { off: 0.75, hi: false, g: 0.24 },
          { off: 1, hi: false, g: 0.32 },
          { off: 1.5, hi: true, g: 0.3 },
          { off: 1.75, hi: false, g: 0.24 },
          { off: 2, hi: false, g: 0.34 },
          { off: 2.5, hi: true, g: 0.3 },
          { off: 2.75, hi: false, g: 0.24 },
          { off: 3, hi: false, g: 0.32 },
          { off: 3.5, hi: true, g: 0.32 },
          { off: 3.75, hi: true, g: 0.26 },
        ];
        const boost = isFinal ? 1.12 : 1.0;
        for (const p of pattern) {
          events.push({
            beat: startBeat + p.off,
            duration: 0.22,
            note: p.hi ? chord.bassHigh : chord.bass,
            instrument: 'synthBass',
            gain: p.g * boost,
          });
        }
      } else {
        for (let step = 0; step < activeBeats; step += 1) {
          events.push({
            beat: startBeat + step,
            duration: 0.42,
            note: chord.bass,
            instrument: 'synthBass',
            gain: 0.3,
          });
          events.push({
            beat: startBeat + step + 0.5,
            duration: 0.4,
            note: chord.bassHigh,
            instrument: 'synthBass',
            gain: 0.26,
          });
        }
      }
    }

    // 3. 포온더플로어 4/4 클럽 킥
    if (isIntro || isEndingPre) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
    } else if (isBuildup && item.buildupIdx >= 2) {
      const kStep = item.buildupIdx === 3 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += kStep) {
        events.push({ beat: startBeat + off, duration: 0.18, note: null, instrument: 'kick', gain: 0.54 });
      }
    } else {
      for (let off = 0; off < activeBeats; off += 1) {
        events.push({
          beat: startBeat + off,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: isFinal ? 0.62 : isDrop ? 0.58 : 0.5,
        });
      }
    }

    // 4. 클랩 & 스네어 (빌드업 4분->8분->16분 가속 롤 + 마지막 1박 완전 무음!)
    if (isBuildup) {
      if (item.buildupIdx === 0) {
        // 4분음표 스네어
        for (let off = 0; off < 4; off += 1) {
          events.push({ beat: startBeat + off, duration: 0.16, note: null, instrument: 'snare', gain: 0.24 + off * 0.02 });
        }
      } else if (item.buildupIdx === 1) {
        // 8분음표 가속 스네어
        for (let off = 0; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.24 + off * 0.03 });
        }
      } else if (item.buildupIdx === 2) {
        // 16분음표 스네어 롤
        for (let off = 0; off < 4; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.11,
            note: null,
            instrument: 'snare',
            gain: Math.min(0.42, 0.22 + off * 0.045),
          });
        }
      } else {
        // 마지막 마디: 0~2.75박 초가속 16분 스네어+클랩 롤 -> 3~4박 완전 무음!
        for (let off = 0; off < 3; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: Math.min(0.48, 0.28 + off * 0.065),
          });
          if (off % 0.5 === 0) {
            events.push({ beat: startBeat + off, duration: 0.1, note: null, instrument: 'clap', gain: 0.28 + off * 0.04 });
          }
        }
      }
    } else if (item.fill || isEndingPre) {
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'clap', gain: 0.34 });
      for (let off = 2; off < 4; off += 0.5) {
        events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.28 + (off - 2) * 0.06 });
      }
    } else if (!isIntro) {
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'clap', gain: isFinal ? 0.42 : 0.36 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'clap', gain: isFinal ? 0.44 : 0.38 });
      if (isDrop || isOutro) {
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.26 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
      }
    }

    // 5. 오프비트 오픈햇(openHat) + 16분 클럽 하이햇
    if (!isBuildup && !isEndingPre) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step + 0.5,
          duration: 0.18,
          note: null,
          instrument: 'openHat',
          gain: isFinal ? 0.24 : isDrop ? 0.21 : isIntro ? 0.12 : 0.16,
        });
      }
      if (isDrop || isVerse2 || isOutro) {
        for (let off = 0; off < 4; off += 0.25) {
          if (off % 1 === 0.5) continue;
          events.push({
            beat: startBeat + off,
            duration: 0.06,
            note: null,
            instrument: 'hat',
            gain: off % 1 === 0 ? 0.12 : 0.08,
          });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (Lv.4, 싱코페이션·16분 포인트·동시타·빌드업 가속·브레이크다운 롱노트 대비)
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

  // 인트로 워밍업 (4~8박)
  add(4, 0);
  add(5, 1);
  add(6, 2);
  add(7, 3);

  // 1절 벌스 A (8~24박): 펑키 싱코페이션 리듬
  add(8, 1);
  add(9, 2);
  add(10.5, 3);
  add(12, 0);
  add(13, 1);
  add(14.5, 2, 1.0);
  add(16, 2);
  add(17, 1);
  add(18.5, 0);
  add(20, 3);
  add(21, 2);
  add(22, 1, 1.0);

  // 1절 벌스 B (24~40박)
  add(24, 0);
  add(25, 2);
  chord(26, 1, 3);
  add(28, 1);
  add(29.5, 3);
  add(30.5, 2, 1.0);
  chord(32, 0, 2);
  add(33.5, 1);
  add(34.5, 3);
  add(36, 0);
  add(37, 2);
  chord(38, 1, 3, 1.0);

  // 1차 빌드업 (40~56박): 4분 -> 8분 -> 16분 계단 가속 + 55~56박 무음 브레이크!
  add(40, 0);
  add(41, 1);
  add(42, 2);
  add(43, 3);
  add(44, 1);
  add(45, 2);
  add(46, 3);
  add(47, 0);
  add(48, 0);
  add(48.5, 1);
  add(49, 2);
  add(49.5, 3);
  add(50, 2);
  add(50.5, 1);
  add(51, 2);
  add(51.5, 3);
  // 16분음표 계단 가속 (52~54.5)
  add(52, 0);
  add(52.25, 1);
  add(52.5, 2);
  add(52.75, 3);
  add(53, 2);
  add(53.25, 1);
  add(53.5, 0);
  add(53.75, 1);
  chord(54, 0, 3);
  chord(54.5, 1, 2);

  // 드롭 패턴 빌더 (1차 드롭과 파이널 드롭에서 밀도 차등)
  const addDropChart = (baseBeat, isFinal) => {
    // 마디 0: 폭발 동시타 + 16분 포인트
    chord(baseBeat + 0, 0, 3);
    add(baseBeat + 0.75, 2);
    add(baseBeat + 1, 1);
    add(baseBeat + 1.5, 0);
    add(baseBeat + 2, 1);
    add(baseBeat + 2.5, 2);
    add(baseBeat + 3, 1);
    add(baseBeat + 3.25, 2);
    add(baseBeat + 3.5, 3);

    // 마디 1
    if (isFinal) {
      chord(baseBeat + 4, 1, 3);
      add(baseBeat + 5, 2);
      add(baseBeat + 6, 0);
      add(baseBeat + 7, 1);
      add(baseBeat + 7.5, 3);
    } else {
      add(baseBeat + 4, 2);
      add(baseBeat + 5.5, 0);
      add(baseBeat + 6, 2);
      add(baseBeat + 7.5, 3);
    }

    // 마디 2
    chord(baseBeat + 8, 0, 3);
    add(baseBeat + 8.75, 1);
    add(baseBeat + 9, 2);
    add(baseBeat + 10, 3);
    add(baseBeat + 10.5, 1);
    add(baseBeat + 11, 2);
    add(baseBeat + 11.5, 3);

    // 마디 3: 16분 계단 + 강타
    add(baseBeat + 12, 0);
    add(baseBeat + 13, 1);
    add(baseBeat + 13.25, 2);
    add(baseBeat + 13.5, 3);
    chord(baseBeat + 14, 0, 3, 1.0);

    // 마디 4: 트릴 + 동시타
    chord(baseBeat + 16, 1, 2);
    add(baseBeat + 16.75, 3);
    add(baseBeat + 17, 2);
    add(baseBeat + 18, 0);
    add(baseBeat + 18.5, 1);
    add(baseBeat + 19, 2);
    add(baseBeat + 19.5, 3);

    // 마디 5
    if (isFinal) {
      chord(baseBeat + 20, 0, 2);
      add(baseBeat + 21, 3);
      chord(baseBeat + 22, 1, 3, 1.0);
    } else {
      add(baseBeat + 20, 2);
      add(baseBeat + 21, 0);
      add(baseBeat + 22, 1, 1.0);
    }

    // 마디 6
    chord(baseBeat + 24, 0, 3);
    add(baseBeat + 25, 2);
    add(baseBeat + 26, 0);
    add(baseBeat + 26.5, 1);
    add(baseBeat + 27, 2);
    add(baseBeat + 27.5, 3);

    // 마디 7: 연타 피니시
    if (isFinal) {
      chord(baseBeat + 28, 0, 2);
      chord(baseBeat + 28.5, 1, 3);
      chord(baseBeat + 29, 0, 3);
      chord(baseBeat + 30, 1, 2, 1.25);
    } else {
      add(baseBeat + 28, 2);
      add(baseBeat + 29, 1);
      chord(baseBeat + 30, 0, 3, 1.25);
    }
  };

  // 1차 드롭 (56~88박)
  addDropChart(56, false);

  // 클럽 브레이크다운 (88~120박): 정적 롱노트 대비 -> 리듬 회복
  add(88, 0, 2.0);
  add(92, 3, 2.0);
  add(96, 1, 2.0);
  add(100, 2, 2.0);
  add(104, 0);
  add(106, 2);
  add(108, 1);
  add(110, 3, 1.5);
  add(112, 2);
  add(114, 0);
  add(116, 0);
  add(116.5, 1);
  add(117, 2);
  add(117.5, 3);
  chord(118, 0, 3, 1.25);

  // 2절 업템포 신스브라스 변주 (120~152박)
  chord(120, 0, 2);
  add(121, 1);
  add(122, 2);
  add(123, 3);
  add(124, 2);
  add(125, 0);
  add(126.5, 1, 1.0);
  chord(128, 1, 3);
  add(129.5, 3);
  add(130.5, 1);
  add(132, 2);
  add(133, 3);
  add(134, 1, 1.0);

  add(136, 0);
  add(137, 2);
  chord(138, 1, 3);
  add(140, 3);
  add(141, 1);
  add(142, 0, 1.0);
  chord(144, 0, 2);
  add(145.5, 3);
  add(146, 2);
  add(148, 0);
  add(149, 2);
  chord(150, 1, 3, 1.0);

  // 2절 프리코러스 (152~168박)
  add(152, 0);
  add(154, 2);
  add(156, 1);
  add(158, 3, 1.25);
  chord(160, 0, 3);
  add(162, 1);
  add(164, 2);
  chord(166, 1, 2, 1.25);

  // 파이널 4마디 빌드업 (168~184박): 4분 -> 8분 -> 16분 초가속 + 183박 무음!
  add(168, 0);
  add(169, 1);
  add(170, 2);
  add(171, 3);
  add(172, 0);
  add(172.5, 1);
  add(173, 2);
  add(173.5, 3);
  add(174, 2);
  add(175, 3);
  add(176, 3);
  add(176.5, 2);
  add(177, 1);
  add(177.5, 2);
  add(178, 3);
  add(178.5, 2);
  add(179, 1);
  add(179.5, 0);
  // 16분음표 초가속 계단 (180~182.5)
  add(180, 0);
  add(180.25, 1);
  add(180.5, 2);
  add(180.75, 3);
  add(181, 2);
  add(181.25, 1);
  add(181.5, 2);
  add(181.75, 3);
  chord(182, 0, 3);
  chord(182.5, 1, 2);

  // 파이널 클럽 드롭 (184~216박, +2 반음 전조 최고 밀도!)
  addDropChart(184, true);

  // 화려한 피날레 아웃트로 & 엔딩 (216~240박)
  chord(216, 0, 3);
  add(218, 1);
  add(219, 0);
  chord(220, 1, 3);
  add(222, 1, 1.0);
  chord(224, 0, 2);
  add(226, 2);
  add(228, 0);
  chord(230, 1, 3, 1.0);
  add(232, 0);
  add(232.5, 1);
  add(233, 2);
  add(233.5, 3);
  chord(234, 0, 2);
  chord(235, 1, 3);
  chord(236, 0, 3, 2.5);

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

        const maxRepeat = 4 <= 2 && beatGap < 0.75 ? 2 : 3;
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

// 동시타 보조 화음 계산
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
  return chord.arp[1] || 'G5';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑 (섹션별 악기 전환 유지)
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
        gain: Math.min(0.42, (ev.gain || 0.3) * 1.25),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.3) * 1.12),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: fallbackInst,
        durationBeat: isHold ? note.length : 0.5,
        gain: 0.32,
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

export const neonDancefloor = {
  id: 'neon-dancefloor',
  title: '네온 댄스플로어',
  subtitle: 'Neon Dancefloor',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '클럽 일렉트로',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#67e8f9',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
