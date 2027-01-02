// 파스텔 오버드라이브 - 172 BPM 드럼앤베이스 브레이크비트 <-> 하프타임 퓨처베이스 보스 곡 (어려움 Lv.6)

const BPM = 172;
const BAR_BEATS = 4;
const DURATION_SEC = 96;
const KEY_INSTRUMENT = 'supersaw';
const PREVIEW_START_BEAT = 192;

// 172 BPM EDM/DnB 전용 오디오 프로파일 (사운드폰트 3종: synthBass, bell, synthBrass)
const AUDIO_PROFILE = {
  reverbReturn: 0.20,
  lowShelfGainDb: 5.8,
  highShelfGainDb: 3.0,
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
  if (!note || semitones === 0) {
    return note;
  }
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note);
  if (!match) {
    return note;
  }
  const pitch = FLAT_TO_SHARP[match[1]] || match[1];
  const octave = Number(match[2]);
  const midi = (octave + 1) * 12 + NOTE_NAMES.indexOf(pitch) + semitones;
  const nextOctave = Math.floor(midi / 12) - 1;
  const nextPitch = NOTE_NAMES[((midi % 12) + 12) % 12];
  return `${nextPitch}${nextOctave}`;
}

// 기본 코드 구성음 (E 메이저 / C# 마이너 계열, 중음역 E4~E5 중심)
const BASE_CHORDS = {
  Amaj7: { bass: 'A1', bassHigh: 'A2', pad: ['A3', 'C#4', 'E4', 'G#4'], arp: ['A3', 'C#4', 'E4', 'G#4'] },
  B6: { bass: 'B1', bassHigh: 'B2', pad: ['B3', 'D#4', 'F#4', 'G#4'], arp: ['B3', 'D#4', 'F#4', 'G#4'] },
  B7: { bass: 'B1', bassHigh: 'B2', pad: ['B3', 'D#4', 'F#4', 'A4'], arp: ['B3', 'D#4', 'F#4', 'A4'] },
  'C#m7': { bass: 'C#2', bassHigh: 'C#3', pad: ['C#3', 'E3', 'G#3', 'B3'], arp: ['C#4', 'E4', 'G#4', 'B4'] },
  'G#m7': { bass: 'G#1', bassHigh: 'G#2', pad: ['G#3', 'B3', 'D#4', 'F#4'], arp: ['G#3', 'B3', 'D#4', 'F#4'] },
  'F#m7': { bass: 'F#1', bassHigh: 'F#2', pad: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#3', 'A3', 'C#4', 'E4'] },
  Emaj7: { bass: 'E2', bassHigh: 'E3', pad: ['E3', 'G#3', 'B3', 'D#4'], arp: ['E4', 'G#4', 'B4', 'D#5'] },
};

function getChord(name, transpose = 0) {
  const base = BASE_CHORDS[name] || BASE_CHORDS.Amaj7;
  if (transpose === 0) {
    return base;
  }
  return {
    bass: transposeNote(base.bass, transpose),
    bassHigh: transposeNote(base.bassHigh, transpose),
    pad: base.pad.map((note) => transposeNote(note, transpose)),
    arp: base.arp.map((note) => transposeNote(note, transpose)),
  };
}

// 마디별 코드 진행 (총 68마디 = 272박, 172 BPM 기준 약 94.9초 + 여운!)
// 마디 48부터 E -> F# (+2반음 전조 대폭발!)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박): bell 아르페지오 & 호흡 여백
  { bar: 0, chord: 'Amaj7', section: 'intro', transpose: 0 },
  { bar: 1, chord: 'B6', section: 'intro', transpose: 0 },
  { bar: 2, chord: 'C#m7', section: 'intro', transpose: 0 },
  { bar: 3, chord: 'G#m7', section: 'intro', transpose: 0 },
  // 1절 DnB 브레이크비트 (마디 4~11, 16~48박): 킥 0, 2.5 / 스네어 1, 3
  { bar: 4, chord: 'Amaj7', section: 'verse', crash: true, transpose: 0 },
  { bar: 5, chord: 'B6', section: 'verse', transpose: 0 },
  { bar: 6, chord: 'G#m7', section: 'verse', transpose: 0 },
  { bar: 7, chord: 'C#m7', section: 'verse', transpose: 0 },
  { bar: 8, chord: 'F#m7', section: 'verse', transpose: 0 },
  { bar: 9, chord: 'B7', section: 'verse', transpose: 0 },
  { bar: 10, chord: 'Emaj7', section: 'verse', transpose: 0 },
  { bar: 11, chord: 'C#m7', section: 'verse', transpose: 0 },
  // 1차 빌드업 (마디 12~15, 48~64박): 63~64박 1박 완전 무음!
  { bar: 12, chord: 'Amaj7', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 13, chord: 'B6', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 14, chord: 'C#m7', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 15, chord: 'B7', section: 'buildup1', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 1차 DnB 투스텝 드롭 (마디 16~23, 64~96박): 172 BPM 폭주!
  { bar: 16, chord: 'Amaj7', section: 'dnbDrop', dropImpact: true, transpose: 0 },
  { bar: 17, chord: 'B6', section: 'dnbDrop', transpose: 0 },
  { bar: 18, chord: 'G#m7', section: 'dnbDrop', transpose: 0 },
  { bar: 19, chord: 'C#m7', section: 'dnbDrop', transpose: 0 },
  { bar: 20, chord: 'F#m7', section: 'dnbDrop', crash: true, transpose: 0 },
  { bar: 21, chord: 'B7', section: 'dnbDrop', transpose: 0 },
  { bar: 22, chord: 'Emaj7', section: 'dnbDrop', transpose: 0 },
  { bar: 23, chord: 'B6', section: 'dnbDrop', transpose: 0 },
  // 하프타임 퓨처베이스 드롭 (마디 24~29, 96~120박): 극적 대비! 킥 0 / 클랩 2
  { bar: 24, chord: 'Amaj7', section: 'halfDrop', dropImpact: true, transpose: 0 },
  { bar: 25, chord: 'B6', section: 'halfDrop', transpose: 0 },
  { bar: 26, chord: 'G#m7', section: 'halfDrop', transpose: 0 },
  { bar: 27, chord: 'C#m7', section: 'halfDrop', transpose: 0 },
  { bar: 28, chord: 'F#m7', section: 'halfDrop', transpose: 0 },
  { bar: 29, chord: 'B7', section: 'halfDrop', transpose: 0 },
  // 감성 브레이크다운 (마디 30~35, 120~144박): bell 하프타임 여백
  { bar: 30, chord: 'Amaj7', section: 'breakdown', transpose: 0 },
  { bar: 31, chord: 'B6', section: 'breakdown', transpose: 0 },
  { bar: 32, chord: 'G#m7', section: 'breakdown', transpose: 0 },
  { bar: 33, chord: 'C#m7', section: 'breakdown', transpose: 0 },
  { bar: 34, chord: 'F#m7', section: 'breakdown', transpose: 0 },
  { bar: 35, chord: 'B7', section: 'breakdown', fill: true, transpose: 0 },
  // 2절 하이퍼 DnB (마디 36~43, 144~176박): 투스텝 0, 2.75 변주!
  { bar: 36, chord: 'Amaj7', section: 'verse2', crash: true, transpose: 0 },
  { bar: 37, chord: 'B6', section: 'verse2', transpose: 0 },
  { bar: 38, chord: 'C#m7', section: 'verse2', transpose: 0 },
  { bar: 39, chord: 'G#m7', section: 'verse2', transpose: 0 },
  { bar: 40, chord: 'F#m7', section: 'verse2', transpose: 0 },
  { bar: 41, chord: 'B7', section: 'verse2', transpose: 0 },
  { bar: 42, chord: 'Emaj7', section: 'verse2', transpose: 0 },
  { bar: 43, chord: 'B6', section: 'verse2', transpose: 0 },
  // 파이널 빌드업 (마디 44~47, 176~192박): 191~192박 완전 무음!
  { bar: 44, chord: 'Amaj7', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 45, chord: 'B6', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 46, chord: 'C#m7', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 47, chord: 'B7', section: 'buildup2', buildupIdx: 3, silenceLastBeat: true, transpose: 0 },
  // 파이널 DnB 오버드라이브 (마디 48~55, 192~224박): E -> F# (+2반음 전조!)
  { bar: 48, chord: 'Amaj7', section: 'finalDnb', dropImpact: true, transpose: 2 },
  { bar: 49, chord: 'B6', section: 'finalDnb', transpose: 2 },
  { bar: 50, chord: 'G#m7', section: 'finalDnb', transpose: 2 },
  { bar: 51, chord: 'C#m7', section: 'finalDnb', transpose: 2 },
  { bar: 52, chord: 'F#m7', section: 'finalDnb', crash: true, transpose: 2 },
  { bar: 53, chord: 'B7', section: 'finalDnb', transpose: 2 },
  { bar: 54, chord: 'Emaj7', section: 'finalDnb', transpose: 2 },
  { bar: 55, chord: 'B6', section: 'finalDnb', transpose: 2 },
  // 파이널 하프타임(56~59) -> 풀 DnB 클라이막스(60~63)
  { bar: 56, chord: 'Amaj7', section: 'finalHalf', dropImpact: true, transpose: 2 },
  { bar: 57, chord: 'B6', section: 'finalHalf', transpose: 2 },
  { bar: 58, chord: 'G#m7', section: 'finalHalf', transpose: 2 },
  { bar: 59, chord: 'C#m7', section: 'finalHalf', transpose: 2 },
  { bar: 60, chord: 'F#m7', section: 'finalDnb', crash: true, transpose: 2 },
  { bar: 61, chord: 'B7', section: 'finalDnb', transpose: 2 },
  { bar: 62, chord: 'Amaj7', section: 'finalDnb', transpose: 2 },
  { bar: 63, chord: 'B7', section: 'finalDnb', transpose: 2 },
  // 화려한 피날레 & 엔딩 (마디 64~67, 256~272박, F# 전조 유지)
  { bar: 64, chord: 'Amaj7', section: 'finale', crash: true, transpose: 2 },
  { bar: 65, chord: 'B6', section: 'finale', transpose: 2 },
  { bar: 66, chord: 'C#m7', section: 'finale', transpose: 2 },
  { bar: 67, chord: 'Emaj7', section: 'ending', dropImpact: true, transpose: 2 },
];

function at(bar, beatInBar = 0) {
  return Math.round((bar * BAR_BEATS + beatInBar) * 1000) / 1000;
}

function getSectionInstrument(section) {
  if (section === 'intro' || section === 'breakdown') {
    return 'bell';
  }
  if (section === 'verse' || section === 'verse2') {
    return 'chiptuneLead';
  }
  return 'supersaw';
}

// 메인 멜로디 이벤트 (E4~F#5 중음역 중심 — G#5 이상 비율 최소화!)
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat: Math.round(beat * 1000) / 1000, duration, note, instrument, gain });
  };

  // 인트로 (마디 0~3): 영롱한 bell 여백
  push(at(0, 0), 1.0, 'E4', 'bell', 0.25);
  push(at(0, 1.5), 0.7, 'G#4', 'bell', 0.25);
  push(at(0, 2.5), 0.9, 'A4', 'bell', 0.27);
  push(at(1, 0), 1.2, 'B4', 'bell', 0.27);
  push(at(1, 2), 1.0, 'F#4', 'bell', 0.26);
  push(at(2, 0), 0.9, 'G#4', 'chiptuneLead', 0.28);
  push(at(2, 1.5), 0.7, 'E4', 'chiptuneLead', 0.27);
  push(at(3, 0), 1.4, 'B4', 'bell', 0.29);

  // 1절 DnB 브레이크 (마디 4~11): 칩튠 & 신스브라스 교차
  const v1 = [
    [4, 0, 'E4'], [4, 0.5, 'G#4'], [4, 1, 'A4'], [4, 1.5, 'C#5'], [4, 2, 'B4'], [4, 2.5, 'A4'], [4, 3, 'G#4'],
    [5, 0, 'F#4'], [5, 1, 'B4'], [5, 2, 'D#5'], [5, 3, 'B4'],
    [6, 0, 'D#4'], [6, 0.5, 'F#4'], [6, 1, 'G#4'], [6, 2, 'B4'], [6, 3, 'G#4'],
    [7, 0, 'C#5'], [7, 1, 'B4'], [7, 2, 'G#4'], [7, 3, 'E4'],
    [8, 0, 'A4'], [8, 0.5, 'G#4'], [8, 1, 'F#4'], [8, 2, 'E4'], [8, 3, 'A4'],
    [9, 0, 'B4'], [9, 1, 'D#5'], [9, 2, 'F#5'], [9, 3, 'D#5'],
    [10, 0, 'E5'], [10, 1, 'B4'], [10, 2, 'G#4'], [10, 3, 'E4'],
    [11, 0, 'G#4'], [11, 1, 'C#5'], [11, 2, 'E5'],
  ];
  v1.forEach(([bar, off, note]) => {
    push(at(bar, off), 0.45, note, bar === 9 || bar === 11 ? 'synthBrass' : 'chiptuneLead', 0.31);
  });

  // 빌드업 멜로디 빌더 (4마디, 마지막 1박 완전 무음)
  const addBuildupMelody = (startBar, isFinal) => {
    const g = isFinal ? 0.36 : 0.33;
    [
      [0, 0, 'E4', 'bell'], [0, 1, 'A4', 'bell'], [0, 2, 'C#5', 'bell'], [0, 3, 'E5', 'bell'],
      [1, 0, 'F#4', 'chiptuneLead'], [1, 0.5, 'B4', 'chiptuneLead'], [1, 1, 'D#5', 'supersaw'],
      [1, 2, 'B4', 'supersaw'], [1, 2.5, 'D#5', 'supersaw'], [1, 3, 'F#5', 'supersaw'],
      [2, 0, 'C#5', 'supersaw'], [2, 0.5, 'E5', 'supersaw'], [2, 1, 'F#5', 'supersaw'],
      [2, 2, 'E5', 'chiptuneLead'], [2, 2.5, 'C#5', 'chiptuneLead'], [2, 3, 'E5', 'supersaw'],
      [3, 0, 'B4', 'supersaw'], [3, 0.25, 'C#5', 'supersaw'], [3, 0.5, 'D#5', 'supersaw'],
      [3, 0.75, 'E5', 'supersaw'], [3, 1, 'F#5', 'supersaw'], [3, 1.5, 'D#5', 'supersaw'],
      [3, 2, 'E5', 'supersaw'], [3, 2.5, 'F#5', 'supersaw'],
    ].forEach(([b, off, note, inst]) => {
      push(at(startBar + b, off), 0.35, note, inst, g);
    });
  };
  addBuildupMelody(12, false);

  // DnB 투스텝 드롭 멜로디 빌더 (8마디, transpose 지원)
  const addDnbDropMelody = (startBar, transpose, isFinal) => {
    const t = (note) => transposeNote(note, transpose);
    const g = isFinal ? 0.37 : 0.34;
    const phrases = [
      [0, 0, 'E5', true], [0, 0.5, 'C#5'], [0, 1, 'E5'], [0, 1.5, 'A4'], [0, 2, 'C#5'], [0, 2.5, 'E5'],
      [0, 3, 'D#5'], [0, 3.25, 'E5'], [0, 3.5, 'C#5'],
      [1, 0, 'D#5', true], [1, 1, 'B4'], [1, 1.5, 'D#5'], [1, 2, 'F#4'], [1, 2.5, 'B4'], [1, 3, 'D#5'],
      [2, 0, 'B4', true], [2, 0.5, 'G#4'], [2, 1, 'D#5'], [2, 2, 'B4'], [2, 2.5, 'G#4'], [2, 3, 'D#5'],
      [3, 0, 'C#5', true], [3, 1, 'E5'], [3, 1.5, 'C#5'], [3, 2, 'G#4'], [3, 2.5, 'C#5'],
      [3, 3, 'E5'], [3, 3.25, 'D#5'], [3, 3.5, 'C#5'],
      [4, 0, 'A4', true], [4, 0.5, 'C#5'], [4, 1, 'E5'], [4, 2, 'C#5'], [4, 2.5, 'A4'], [4, 3, 'E5'],
      [5, 0, 'D#5', true], [5, 1, 'B4'], [5, 1.5, 'D#5'], [5, 2, 'B4'], [5, 2.5, 'F#4'],
      [5, 3, 'B4'], [5, 3.25, 'D#5'], [5, 3.5, 'E5'],
      [6, 0, 'E5', true], [6, 0.5, 'B4'], [6, 1, 'G#4'], [6, 2, 'E5'], [6, 2.5, 'D#5'], [6, 3, 'B4'],
      [7, 0, 'D#5', true], [7, 1, 'B4'], [7, 2, 'F#4'], [7, 3, 'B4'],
    ];
    phrases.forEach(([b, off, note, isLead]) => {
      const pitch = t(note);
      push(at(startBar + b, off), isLead ? 0.55 : 0.35, pitch, 'supersaw', g);
      if (isLead) {
        push(
          at(startBar + b, off),
          0.55,
          transposeNote(pitch, -12),
          isFinal ? 'synthBrass' : 'chiptuneLead',
          g * 0.78,
        );
      }
    });
  };
  addDnbDropMelody(16, 0, false);

  // 하프타임 퓨처베이스 드롭 멜로디 빌더 (6마디 또는 4마디)
  const addHalfDropMelody = (startBar, barCount, transpose, isFinal) => {
    const t = (note) => transposeNote(note, transpose);
    const g = isFinal ? 0.37 : 0.34;
    const rows = [
      [0, 0, 'E5'], [0, 0.75, 'C#5'], [0, 1.5, 'E5'], [0, 2.25, 'D#5'], [0, 3, 'C#5'],
      [1, 0, 'D#5'], [1, 0.75, 'B4'], [1, 1.5, 'F#5'], [1, 2.5, 'D#5'],
      [2, 0, 'B4'], [2, 0.75, 'D#5'], [2, 1.5, 'F#5'], [2, 2.25, 'D#5'], [2, 3, 'B4'],
      [3, 0, 'C#5'], [3, 0.75, 'E5'], [3, 1.5, 'C#5'], [3, 2.5, 'G#4'],
      [4, 0, 'F#5'], [4, 0.75, 'C#5'], [4, 1.5, 'A4'], [4, 2.5, 'E5'],
      [5, 0, 'D#5'], [5, 0.75, 'B4'], [5, 1.5, 'F#5'], [5, 2.5, 'D#5'],
    ];
    rows.forEach(([b, off, note]) => {
      if (b >= barCount) {
        return;
      }
      push(at(startBar + b, off), 0.55, t(note), 'supersaw', g);
      if (off === 0) {
        push(at(startBar + b, off), 0.55, t(transposeNote(note, -12)), 'synthBrass', g * 0.78);
      }
    });
  };
  addHalfDropMelody(24, 6, 0, false);

  // 브레이크다운 (마디 30~35): bell 하프타임 감성 여백
  push(at(30, 0), 1.8, 'E5', 'bell', 0.29); push(at(30, 2), 1.2, 'C#5', 'bell', 0.27);
  push(at(31, 0), 1.8, 'D#5', 'bell', 0.29);
  push(at(32, 0), 1.8, 'B4', 'bell', 0.28); push(at(32, 2), 1.2, 'G#4', 'bell', 0.27);
  push(at(33, 0), 1.8, 'E4', 'bell', 0.28);
  push(at(34, 0), 1.2, 'A4', 'bell', 0.28); push(at(34, 2), 1.2, 'C#5', 'bell', 0.29);
  push(at(35, 0), 1.2, 'B4', 'bell', 0.29); push(at(35, 2), 1.0, 'D#5', 'synthBrass', 0.32);

  // 2절 하이퍼 DnB (마디 36~43)
  const v2 = [
    [36, 0, 'E5'], [36, 0.5, 'C#5'], [36, 1, 'A4'], [36, 2, 'C#5'], [36, 2.5, 'E5'], [36, 3, 'C#5'],
    [37, 0, 'D#5'], [37, 1, 'B4'], [37, 2, 'F#4'], [37, 2.5, 'B4'], [37, 3, 'D#5'],
    [38, 0, 'C#5'], [38, 0.5, 'G#4'], [38, 1, 'E4'], [38, 2, 'C#5'], [38, 3, 'E5'],
    [39, 0, 'D#5'], [39, 1, 'B4'], [39, 2, 'G#4'], [39, 3, 'D#5'],
    [40, 0, 'A4'], [40, 0.5, 'C#5'], [40, 1, 'E5'], [40, 2, 'A4'], [40, 3, 'C#5'],
    [41, 0, 'B4'], [41, 0.5, 'D#5'], [41, 1, 'F#5'], [41, 2, 'B4'], [41, 3, 'D#5'],
    [42, 0, 'E5'], [42, 1, 'G#4'], [42, 2, 'B4'], [42, 3, 'E5'],
    [43, 0, 'D#5'], [43, 1, 'B4'], [43, 2, 'F#4'], [43, 3, 'D#5'],
  ];
  v2.forEach(([bar, off, note]) => {
    push(at(bar, off), 0.4, note, bar % 2 === 1 ? 'synthBrass' : 'chiptuneLead', 0.33);
  });

  // 파이널 빌드업 (마디 44~47)
  addBuildupMelody(44, true);

  // 파이널 DnB 오버드라이브 (마디 48~55, E -> F# +2반음 전조!)
  addDnbDropMelody(48, 2, true);

  // 파이널 하프타임 (마디 56~59) -> 풀 DnB 클라이막스 (마디 60~63)
  addHalfDropMelody(56, 4, 2, true);
  [
    [60, 0, 'F#4'], [60, 0.5, 'A4'], [60, 1, 'C#5'], [60, 2, 'E5'], [60, 2.5, 'C#5'], [60, 3, 'A4'],
    [61, 0, 'B4'], [61, 1, 'D#5'], [61, 1.5, 'F#5'], [61, 2, 'D#5'], [61, 3, 'B4'],
    [62, 0, 'E5'], [62, 0.25, 'D#5'], [62, 0.5, 'C#5'], [62, 0.75, 'B4'],
    [62, 1, 'C#5'], [62, 2, 'E5'], [62, 3, 'C#5'],
    [63, 0, 'F#5'], [63, 1, 'D#5'], [63, 2, 'B4'], [63, 3, 'D#5'],
  ].forEach(([bar, off, note]) => {
    push(at(bar, off), 0.4, transposeNote(note, 2), 'supersaw', 0.38);
  });

  // 화려한 피날레 & 엔딩 (마디 64~67, F# 전조 유지)
  const tf = (note) => transposeNote(note, 2);
  push(at(64, 0), 0.7, tf('E5'), 'supersaw', 0.38);
  push(at(64, 0), 0.7, tf('E4'), 'synthBrass', 0.33);
  push(at(64, 1.5), 0.5, tf('C#5'), 'supersaw', 0.35);
  push(at(64, 2), 0.9, tf('E5'), 'supersaw', 0.37);
  push(at(65, 0), 0.5, tf('D#5'), 'bell', 0.35);
  push(at(65, 1), 0.5, tf('B4'), 'bell', 0.34);
  push(at(65, 2), 0.9, tf('F#5'), 'supersaw', 0.38);
  push(at(66, 0), 0.5, tf('C#5'), 'supersaw', 0.36);
  push(at(66, 1), 0.5, tf('E5'), 'supersaw', 0.37);
  push(at(66, 2), 0.9, tf('G#4'), 'bell', 0.35);
  push(at(67, 0), 3.4, tf('E5'), 'supersaw', 0.40);
  push(at(67, 0), 3.4, tf('E4'), 'synthBrass', 0.35);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 반주(SF 3종: synthBass, bell, synthBrass + 내장 합성 supersaw, chiptuneLead, 드럼·FX) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = at(item.bar, 0);
    const chord = getChord(item.chord, item.transpose);
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isVerse = sec === 'verse' || sec === 'verse2';
    const isBuildup1 = sec === 'buildup1';
    const isBuildup2 = sec === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isDnbDrop = sec === 'dnbDrop' || sec === 'finalDnb';
    const isHalfDrop = sec === 'halfDrop' || sec === 'finalHalf';
    const isFinal = sec === 'finalDnb' || sec === 'finalHalf';
    const isBreakdown = sec === 'breakdown';
    const isFinale = sec === 'finale';
    const isEnding = sec === 'ending';

    // 드롭 대폭발 임팩트
    if (item.dropImpact) {
      events.push({
        beat: startBeat,
        duration: 2.6,
        note: null,
        instrument: 'subDrop',
        gain: isFinal || isEnding ? 0.56 : 0.48,
      });
      events.push({
        beat: startBeat,
        duration: 2.6,
        note: null,
        instrument: 'crash',
        gain: isFinal || isEnding ? 0.46 : 0.38,
      });
    } else if (item.crash) {
      events.push({ beat: startBeat, duration: 2.0, note: null, instrument: 'crash', gain: isFinal ? 0.40 : 0.32 });
    }

    // 4마디 빌드업 라이저 (1박 완전 무음 직전 15박 상승!)
    if (isBuildup && item.buildupIdx === 0) {
      events.push({
        beat: startBeat,
        duration: 15.0,
        note: null,
        instrument: 'riser',
        gain: isBuildup2 ? 0.44 : 0.36,
      });
    }

    // 엔딩 마디
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.6, note, instrument: 'supersaw', gain: 0.16 });
        events.push({ beat: startBeat, duration: 3.6, note, instrument: 'bell', gain: 0.13 });
      }
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.38 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.58 });
      continue;
    }

    // 감성 브레이크다운 (하프타임 킥/클랩 + bell 아르페지오)
    if (isBreakdown) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.6, note, instrument: 'bell', gain: 0.085 });
      }
      events.push({ beat: startBeat, duration: 3.4, note: chord.bass, instrument: 'synthBass', gain: 0.24 });
      events.push({ beat: startBeat, duration: 0.22, note: null, instrument: 'kick', gain: 0.44 });
      events.push({ beat: at(item.bar, 2), duration: 0.18, note: null, instrument: 'clap', gain: 0.30 });
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: at(item.bar, i + 0.5),
          duration: 0.4,
          note: chord.arp[i % chord.arp.length],
          instrument: 'bell',
          gain: 0.11,
        });
      }
      if (item.fill) {
        [2, 2.5, 3, 3.5].forEach((off, idx) => {
          events.push({
            beat: at(item.bar, off),
            duration: 0.13,
            note: null,
            instrument: 'snare',
            gain: 0.24 + idx * 0.04,
          });
        });
      }
      continue;
    }

    const activeBeats = item.silenceLastBeat ? 3 : 4;

    // 1. 코드 레이어 (퓨처베이스 하프타임은 트레이드마크 슈퍼소우 점프 코드!)
    if (isHalfDrop) {
      [0, 0.75, 1.5, 2.25, 3, 3.5].forEach((off) => {
        for (const note of chord.pad) {
          events.push({
            beat: at(item.bar, off),
            duration: 0.4,
            note,
            instrument: 'supersaw',
            gain: isFinal ? 0.145 : 0.125,
          });
        }
      });
    } else if (isDnbDrop || isFinale) {
      [0, 1.5, 2.5].forEach((off) => {
        for (const note of chord.pad) {
          events.push({
            beat: at(item.bar, off),
            duration: 0.5,
            note,
            instrument: 'supersaw',
            gain: isFinal ? 0.12 : 0.105,
          });
        }
      });
      if (isFinal) {
        events.push({ beat: startBeat, duration: 0.55, note: chord.pad[2], instrument: 'synthBrass', gain: 0.13 });
        events.push({
          beat: at(item.bar, 2.5),
          duration: 0.55,
          note: chord.pad[3],
          instrument: 'synthBrass',
          gain: 0.13,
        });
      }
    } else if (isBuildup) {
      const step = item.buildupIdx >= 2 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += step) {
        for (const note of chord.pad) {
          events.push({
            beat: at(item.bar, off),
            duration: step * 0.65,
            note,
            instrument: 'supersaw',
            gain: 0.085 + item.buildupIdx * 0.016,
          });
        }
      }
    } else if (isIntro) {
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: at(item.bar, i),
          duration: 0.6,
          note: chord.arp[i % 4],
          instrument: 'bell',
          gain: 0.11,
        });
      }
    } else if (isVerse) {
      for (let i = 0; i < 8; i += 1) {
        events.push({
          beat: at(item.bar, i * 0.5),
          duration: 0.24,
          note: chord.arp[i % 4],
          instrument: 'chiptuneLead',
          gain: 0.085,
        });
      }
    }

    // 2. 롤링 DnB 리스 신스베이스 & 하프타임 서브 베이스
    if (!isIntro) {
      if (isHalfDrop) {
        events.push({ beat: startBeat, duration: 1.4, note: chord.bass, instrument: 'synthBass', gain: 0.37 });
        events.push({
          beat: at(item.bar, 1.5),
          duration: 0.7,
          note: chord.bassHigh,
          instrument: 'synthBass',
          gain: 0.32,
        });
        events.push({ beat: at(item.bar, 2.25), duration: 1.3, note: chord.bass, instrument: 'synthBass', gain: 0.35 });
      } else if (isDnbDrop || isVerse || isFinale) {
        const k2 = sec === 'verse2' ? 2.75 : 2.5;
        const bGain = isFinal ? 0.37 : isDnbDrop ? 0.34 : 0.29;
        events.push({ beat: startBeat, duration: 0.9, note: chord.bass, instrument: 'synthBass', gain: bGain });
        events.push({
          beat: at(item.bar, 1),
          duration: 0.45,
          note: chord.bassHigh,
          instrument: 'synthBass',
          gain: bGain * 0.8,
        });
        events.push({
          beat: at(item.bar, 1.5),
          duration: 0.45,
          note: chord.bass,
          instrument: 'synthBass',
          gain: bGain * 0.85,
        });
        events.push({
          beat: at(item.bar, k2),
          duration: 0.8,
          note: chord.bass,
          instrument: 'synthBass',
          gain: bGain * 0.95,
        });
        events.push({
          beat: at(item.bar, 3.5),
          duration: 0.4,
          note: chord.bassHigh,
          instrument: 'synthBass',
          gain: bGain * 0.8,
        });
      } else {
        for (let off = 0; off < activeBeats; off += 1) {
          events.push({
            beat: at(item.bar, off),
            duration: 0.45,
            note: chord.bass,
            instrument: 'synthBass',
            gain: 0.30,
          });
        }
      }
    }

    // 3. 진짜 172 BPM DnB 투스텝 브레이크비트 <-> 하프타임 퓨처베이스 드럼!
    if (isIntro) {
      continue;
    }

    if (isBuildup) {
      const kStep = item.buildupIdx === 3 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += kStep) {
        events.push({ beat: at(item.bar, off), duration: 0.16, note: null, instrument: 'kick', gain: 0.52 });
      }
      const sStep = item.buildupIdx >= 2 ? 0.25 : item.buildupIdx === 1 ? 0.5 : 1;
      for (let off = 0; off < activeBeats; off += sStep) {
        events.push({
          beat: at(item.bar, off),
          duration: 0.1,
          note: null,
          instrument: 'snare',
          gain: Math.min(0.46, 0.24 + item.buildupIdx * 0.04 + off * 0.025),
        });
        if (item.buildupIdx === 3 && off % 0.5 === 0) {
          events.push({ beat: at(item.bar, off), duration: 0.1, note: null, instrument: 'clap', gain: 0.32 });
        }
      }
      continue;
    }

    if (isHalfDrop) {
      // 하프타임 퓨처베이스: 묵직한 킥(0박) + 클랩/스네어(2박)
      events.push({ beat: startBeat, duration: 0.26, note: null, instrument: 'kick', gain: isFinal ? 0.62 : 0.58 });
      events.push({
        beat: at(item.bar, 2),
        duration: 0.2,
        note: null,
        instrument: 'clap',
        gain: isFinal ? 0.40 : 0.36,
      });
      events.push({
        beat: at(item.bar, 2),
        duration: 0.18,
        note: null,
        instrument: 'snare',
        gain: isFinal ? 0.36 : 0.32,
      });
      events.push({ beat: at(item.bar, 3.5), duration: 0.18, note: null, instrument: 'kick', gain: 0.40 });
      [0.5, 1.5, 2.5, 3.5].forEach((off) => {
        events.push({ beat: at(item.bar, off), duration: 0.16, note: null, instrument: 'openHat', gain: 0.16 });
      });
    } else {
      // 진짜 DnB 투스텝 브레이크비트: 킥 0, 2.5(2절은 2.75) / 스네어 1, 3 강타 + 16분 셔플 햇!
      const kick2 = sec === 'verse2' ? 2.75 : 2.5;
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: isFinal ? 0.62 : 0.56 });
      events.push({
        beat: at(item.bar, kick2),
        duration: 0.17,
        note: null,
        instrument: 'kick',
        gain: isFinal ? 0.58 : 0.52,
      });

      events.push({
        beat: at(item.bar, 1),
        duration: 0.16,
        note: null,
        instrument: 'snare',
        gain: isFinal ? 0.42 : 0.36,
      });
      events.push({
        beat: at(item.bar, 3),
        duration: 0.16,
        note: null,
        instrument: 'snare',
        gain: isFinal ? 0.44 : 0.38,
      });
      if (isDnbDrop || isFinale) {
        events.push({ beat: at(item.bar, 1), duration: 0.14, note: null, instrument: 'clap', gain: 0.28 });
        events.push({ beat: at(item.bar, 3), duration: 0.14, note: null, instrument: 'clap', gain: 0.30 });
        // 아멘 브레이크 감성의 고스트 스네어
        events.push({ beat: at(item.bar, 1.75), duration: 0.08, note: null, instrument: 'snare', gain: 0.16 });
        events.push({ beat: at(item.bar, 2.25), duration: 0.08, note: null, instrument: 'snare', gain: 0.15 });
      }

      // 16분음표 빠른 셔플 하이햇 & 오프비트 리프트
      for (let off = 0; off < 4; off += 0.25) {
        const isOnBeat = off % 0.5 === 0;
        events.push({
          beat: at(item.bar, off),
          duration: 0.045,
          note: null,
          instrument: 'hat',
          gain: isOnBeat ? (isFinal ? 0.13 : 0.11) : (isFinal ? 0.095 : 0.075),
        });
      }
      events.push({ beat: at(item.bar, 1.5), duration: 0.14, note: null, instrument: 'openHat', gain: 0.15 });
      events.push({ beat: at(item.bar, 3.5), duration: 0.14, note: null, instrument: 'openHat', gain: 0.16 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 어려움(Lv.6) 172 BPM DnB 보스 채보 (16분 폭타·트릴·점프·연타·동시타, 총 402개 노트)
function buildNotes() {
  const notes = [];
  const add = (beat, lane, length) => {
    const obj = { beat: Math.round(beat * 1000) / 1000, lane };
    if (length) {
      obj.length = length;
    }
    notes.push(obj);
  };
  const chord = (beat, l1, l2, length) => {
    add(beat, l1, length);
    add(beat, l2, length);
  };

  // 인트로 (마디 0~3, 호흡 여백 2박+!)
  add(at(0, 0), 1, 1.0);
  add(at(0, 1.5), 3);
  add(at(0, 2.5), 0);
  add(at(1, 0), 2, 1.0);
  add(at(1, 2), 0, 1.0);
  add(at(2, 0), 3);
  add(at(2, 1.5), 1);
  add(at(3, 0), 0, 1.2);
  add(at(3, 2), 3, 1.2);

  // 1절 DnB 브레이크 (마디 4~11): 투스텝 도약 + 잭 + 8분 러시
  const v1 = [
    [4, 0, 0], [4, 0.5, 2], [4, 1, 3], [4, 1.5, 1], [4, 2, 0], [4, 2.5, 2], [4, 3, 3],
    [5, 0, 1], [5, 1, 3], [5, 2, 0], [5, 3, 2],
    [6, 0, 3], [6, 0.5, 1], [6, 1, 0], [6, 2, 2], [6, 3, 0],
    [7, 0, 2], [7, 1, 0], [7, 2, 3], [7, 3, 1],
    [8, 0, 0], [8, 0.5, 0], [8, 1, 2], [8, 2, 3], [8, 3, 1],
    [9, 0, 3], [9, 1, 1], [9, 2, 0], [9, 3, 2],
    [10, 0, 1], [10, 1, 3], [10, 2, 0], [10, 3, 2],
    [11, 0, 3], [11, 0.5, 2], [11, 1, 0], [11, 2, 2], [11, 2.5, 1],
  ];
  v1.forEach(([bar, off, lane]) => add(at(bar, off), lane));

  // 빌드업 채보 빌더 (16분 폭타 가속 -> 1박 완전 무음!)
  const addBuildupChart = (startBar, isFinal) => {
    add(at(startBar + 0, 0), 0); add(at(startBar + 0, 1), 2);
    add(at(startBar + 0, 2), 3); add(at(startBar + 0, 3), 1);

    add(at(startBar + 1, 0), 0); add(at(startBar + 1, 0.5), 3);
    add(at(startBar + 1, 1), 1); add(at(startBar + 1, 2), 3);
    add(at(startBar + 1, 2.5), 0); chord(at(startBar + 1, 3), 1, 3);

    add(at(startBar + 2, 0), 0); add(at(startBar + 2, 0.5), 2);
    add(at(startBar + 2, 1), 1); add(at(startBar + 2, 1.5), 3);
    add(at(startBar + 2, 2), 2); add(at(startBar + 2, 2.5), 0);
    chord(at(startBar + 2, 3), 0, 3);

    // 마지막 마디 16분 계단/트릴 가속 -> 3~4박 완전 무음!
    add(at(startBar + 3, 0), 0); add(at(startBar + 3, 0.25), 2);
    add(at(startBar + 3, 0.5), 1); add(at(startBar + 3, 0.75), 3);
    add(at(startBar + 3, 1), 3); add(at(startBar + 3, 1.25), 1);
    add(at(startBar + 3, 1.5), 2); add(at(startBar + 3, 1.75), 0);
    if (isFinal) {
      chord(at(startBar + 3, 2), 0, 3);
      chord(at(startBar + 3, 2.5), 1, 2);
    } else {
      chord(at(startBar + 3, 2), 0, 2);
      chord(at(startBar + 3, 2.5), 1, 3);
    }
  };
  addBuildupChart(12, false);

  // Lv.6 DnB 투스텝 드롭 채보 빌더 (8마디, 동시타·도약·16분 버스트·트릴!)
  const addDnbDropChart = (startBar, isFinal) => {
    chord(at(startBar + 0, 0), 0, 3);
    add(at(startBar + 0, 0.5), 2);
    add(at(startBar + 0, 1), 0);
    add(at(startBar + 0, 1.5), 3);
    add(at(startBar + 0, 2), 1);
    add(at(startBar + 0, 2.5), 2);
    add(at(startBar + 0, 3), 0);
    add(at(startBar + 0, 3.25), 2);
    add(at(startBar + 0, 3.5), 3);

    chord(at(startBar + 1, 0), 1, 3);
    add(at(startBar + 1, 0.5), 2);
    add(at(startBar + 1, 1), 0);
    add(at(startBar + 1, 1.5), 2);
    add(at(startBar + 1, 2), 2);
    add(at(startBar + 1, 2.5), 0);
    if (isFinal) {
      chord(at(startBar + 1, 3), 1, 3);
    } else {
      add(at(startBar + 1, 3), 3);
    }

    chord(at(startBar + 2, 0), 0, 2);
    add(at(startBar + 2, 0.5), 3);
    add(at(startBar + 2, 1), 1);
    add(at(startBar + 2, 1.5), 2);
    add(at(startBar + 2, 2), 3);
    add(at(startBar + 2, 2.5), 0);
    chord(at(startBar + 2, 3), 1, 2);

    chord(at(startBar + 3, 0), 0, 3);
    add(at(startBar + 3, 1), 2);
    add(at(startBar + 3, 1.5), 0);
    add(at(startBar + 3, 2), 1);
    add(at(startBar + 3, 2.5), 3);
    add(at(startBar + 3, 3), 3);
    add(at(startBar + 3, 3.25), 1);
    add(at(startBar + 3, 3.5), 2);

    chord(at(startBar + 4, 0), 0, 3);
    add(at(startBar + 4, 0.5), 1);
    add(at(startBar + 4, 1), 3);
    add(at(startBar + 4, 1.5), 2);
    add(at(startBar + 4, 2), 0);
    add(at(startBar + 4, 2.5), 2);
    chord(at(startBar + 4, 3), 0, 2);

    chord(at(startBar + 5, 0), 1, 3);
    add(at(startBar + 5, 0.5), 2);
    add(at(startBar + 5, 1), 0);
    add(at(startBar + 5, 1.5), 2);
    add(at(startBar + 5, 2), 3);
    add(at(startBar + 5, 2.5), 1);
    add(at(startBar + 5, 3), 0);
    add(at(startBar + 5, 3.25), 1);
    add(at(startBar + 5, 3.5), 2);

    chord(at(startBar + 6, 0), 0, 3);
    add(at(startBar + 6, 0.5), 2);
    add(at(startBar + 6, 1), 0);
    add(at(startBar + 6, 1.5), 1);
    add(at(startBar + 6, 2), 3);
    add(at(startBar + 6, 2.5), 1);
    chord(at(startBar + 6, 3), 0, 3);

    chord(at(startBar + 7, 0), 1, 3);
    add(at(startBar + 7, 1), 2);
    add(at(startBar + 7, 1.5), 1);
    add(at(startBar + 7, 2), 0);
    if (isFinal) {
      chord(at(startBar + 7, 3), 0, 3);
    } else {
      add(at(startBar + 7, 3), 3);
    }
  };
  addDnbDropChart(16, false);

  // 하프타임 퓨처베이스 채보 빌더 (동시타·점프 싱코페이션 대비!)
  const addHalfDropChart = (startBar, barCount) => {
    const patterns = [
      () => {
        chord(at(startBar + 0, 0), 0, 3);
        add(at(startBar + 0, 0.75), 1);
        add(at(startBar + 0, 1.5), 3);
        add(at(startBar + 0, 2.25), 0);
        add(at(startBar + 0, 3), 2);
      },
      () => {
        chord(at(startBar + 1, 0), 1, 3);
        add(at(startBar + 1, 0.75), 0);
        add(at(startBar + 1, 1.5), 2);
        chord(at(startBar + 1, 2.5), 0, 3);
      },
      () => {
        chord(at(startBar + 2, 0), 0, 2);
        add(at(startBar + 2, 0.75), 3);
        add(at(startBar + 2, 1.5), 1);
        add(at(startBar + 2, 2.25), 3);
        add(at(startBar + 2, 3), 0);
      },
      () => {
        chord(at(startBar + 3, 0), 1, 3);
        add(at(startBar + 3, 0.75), 2);
        add(at(startBar + 3, 1.5), 0);
        chord(at(startBar + 3, 2.5), 1, 2);
      },
      () => {
        chord(at(startBar + 4, 0), 0, 3);
        add(at(startBar + 4, 0.75), 2);
        add(at(startBar + 4, 1.5), 0);
        add(at(startBar + 4, 2.5), 3);
      },
      () => {
        chord(at(startBar + 5, 0), 0, 2);
        add(at(startBar + 5, 0.75), 3);
        add(at(startBar + 5, 1.5), 1);
        chord(at(startBar + 5, 2.5), 0, 3);
      },
    ];
    for (let i = 0; i < barCount; i += 1) {
      patterns[i]();
    }
  };
  addHalfDropChart(24, 6);

  // 감성 브레이크다운 (마디 30~35, 2~4박 호흡 여백!)
  add(at(30, 0), 2, 1.5); add(at(30, 2), 0, 1.0);
  add(at(31, 0), 3, 1.5);
  add(at(32, 0), 1, 1.5); add(at(32, 2), 3, 1.0);
  add(at(33, 0), 0, 1.5);
  add(at(34, 0), 2, 1.0); add(at(34, 2), 0, 1.0);
  add(at(35, 0), 3, 1.0); chord(at(35, 2), 0, 3);

  // 2절 하이퍼 DnB (마디 36~43)
  const v2 = [
    [36, 0, 0], [36, 0.5, 3], [36, 1, 1], [36, 2, 3], [36, 2.5, 0], [36, 3, 2],
    [37, 0, 3], [37, 1, 1], [37, 2, 0], [37, 2.5, 2], [37, 3, 0],
    [38, 0, 1], [38, 0.5, 3], [38, 1, 0], [38, 2, 2], [38, 3, 3],
    [39, 0, 0], [39, 1, 2], [39, 2, 3], [39, 3, 1],
    [40, 0, 0], [40, 0.5, 0], [40, 1, 2], [40, 2, 3], [40, 3, 1],
    [41, 0, 2], [41, 0.5, 0], [41, 1, 3], [41, 2, 1], [41, 3, 3],
    [42, 0, 0], [42, 0.5, 1], [42, 1, 2], [42, 2, 0], [42, 3, 3],
    [43, 0, 1], [43, 0.5, 2], [43, 1, 3], [43, 2, 0], [43, 3, 2],
  ];
  v2.forEach(([bar, off, lane]) => add(at(bar, off), lane));

  // 파이널 빌드업 (마디 44~47)
  addBuildupChart(44, true);

  // 파이널 DnB 오버드라이브 (마디 48~55, E -> F# 전조 최고 밀도!)
  addDnbDropChart(48, true);

  // 파이널 하프타임 (마디 56~59) -> 풀 DnB 클라이막스 (마디 60~63)
  addHalfDropChart(56, 4);

  chord(at(60, 0), 0, 3); add(at(60, 0.5), 2); add(at(60, 1), 0);
  add(at(60, 2), 3); add(at(60, 2.5), 1); add(at(60, 3), 2);
  chord(at(61, 0), 1, 3); add(at(61, 1), 0); add(at(61, 1.5), 2);
  add(at(61, 2), 3); add(at(61, 3), 1);
  chord(at(62, 0), 0, 2); add(at(62, 0.25), 3); add(at(62, 0.5), 1); add(at(62, 0.75), 3);
  add(at(62, 1), 0); add(at(62, 2), 2); add(at(62, 3), 0);
  chord(at(63, 0), 1, 3); add(at(63, 1), 0); add(at(63, 2), 2); chord(at(63, 3), 0, 3);

  // 피날레 & 엔딩 (마디 64~67)
  chord(at(64, 0), 0, 3); add(at(64, 1.5), 1); chord(at(64, 2), 1, 3);
  add(at(65, 0), 0); add(at(65, 1), 2); chord(at(65, 2), 0, 3);
  add(at(66, 0), 1); add(at(66, 1), 3); add(at(66, 2), 0);
  chord(at(67, 0), 0, 3, 2.8);

  return notes;
}

const NOTES = buildNotes();

function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / BAR_BEATS);
  const item = PROGRESSION[Math.min(bar, PROGRESSION.length - 1)] || PROGRESSION[0];
  const chord = getChord(item.chord, item.transpose);
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'G#4';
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
    const bar = Math.floor(note.beat / BAR_BEATS);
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
  category: 'original',
  tag: '172 BPM DnB',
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
