// 별빛 교향곡 - 138 BPM 에픽 오케스트라 보스전 오리지널 곡 및 4키 채보 (어려움 Lv.5)

const BPM = 138;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'brass';
const PREVIEW_START_BEAT = 176;

const AUDIO_PROFILE = {
  reverbReturn: 0.44,
  lowShelfGainDb: 4.8,
  highShelfGainDb: 2.2,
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

// 기본 코드 구성음 (Dm / F 메이저 에픽 오케스트라 진행)
const BASE_CHORDS = {
  Dm: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'D4'],
    choir: ['D4', 'F4', 'A4'],
    ostinato: ['D3', 'A3', 'F3', 'A3'],
    arp: ['D4', 'F4', 'A4', 'D5'],
  },
  Bb: {
    bass: 'Bb1',
    timpani: 'Bb2',
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    choir: ['Bb3', 'D4', 'F4'],
    ostinato: ['Bb2', 'F3', 'D3', 'F3'],
    arp: ['Bb3', 'D4', 'F4', 'Bb4'],
  },
  F: {
    bass: 'F2',
    timpani: 'F2',
    pad: ['F3', 'A3', 'C4', 'F4'],
    choir: ['F4', 'A4', 'C5'],
    ostinato: ['F3', 'C4', 'A3', 'C4'],
    arp: ['F4', 'A4', 'C5', 'F5'],
  },
  C: {
    bass: 'C2',
    timpani: 'C2',
    pad: ['C3', 'E3', 'G3', 'C4'],
    choir: ['C4', 'E4', 'G4'],
    ostinato: ['C3', 'G3', 'E3', 'G3'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
  Gm: {
    bass: 'G2',
    timpani: 'G2',
    pad: ['G3', 'Bb3', 'D4', 'G4'],
    choir: ['G4', 'Bb4', 'D5'],
    ostinato: ['G3', 'D4', 'Bb3', 'D4'],
    arp: ['G4', 'Bb4', 'D5', 'G5'],
  },
  A7: {
    bass: 'A1',
    timpani: 'A2',
    pad: ['A2', 'C#3', 'E3', 'G3'],
    choir: ['A3', 'C#4', 'E4'],
    ostinato: ['A2', 'E3', 'C#3', 'E3'],
    arp: ['A3', 'C#4', 'E4', 'G4'],
  },
  DmAdd9: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'E4'],
    choir: ['D4', 'F4', 'A4'],
    ostinato: ['D3', 'A3', 'F3', 'E4'],
    arp: ['D4', 'F4', 'A4', 'E5'],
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
    ostinato: base.ostinato.map((n) => transposeNote(n, transpose)),
    arp: base.arp.map((n) => transposeNote(n, transpose)),
  };
}

// 마디별 코드 진행 (총 59마디 = 236박, 약 102.6초 / 여운 포함 104초)
// 마디 46부터 Dm -> Em (+2 반음 전조!)
const PROGRESSION = [
  // 1악장 인트로: 호른 + 합창단 장엄한 개막 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'intro', impact: true, transpose: 0 },
  { bar: 1, chord: 'Bb', section: 'intro', transpose: 0 },
  { bar: 2, chord: 'Gm', section: 'intro', transpose: 0 },
  { bar: 3, chord: 'A7', section: 'intro', roll: true, transpose: 0 },
  // A 파트: 질주하는 스트링 오스티나토 + 바이올린 (마디 4~11, 16~48박)
  { bar: 4, chord: 'Dm', section: 'verseA', crash: true, transpose: 0 },
  { bar: 5, chord: 'Bb', section: 'verseA', transpose: 0 },
  { bar: 6, chord: 'F', section: 'verseA', transpose: 0 },
  { bar: 7, chord: 'C', section: 'verseA', transpose: 0 },
  { bar: 8, chord: 'Gm', section: 'verseA', transpose: 0 },
  { bar: 9, chord: 'Dm', section: 'verseA', transpose: 0 },
  { bar: 10, chord: 'Bb', section: 'verseA', transpose: 0 },
  { bar: 11, chord: 'A7', section: 'verseA', roll: true, transpose: 0 },
  // 1차 빌드업: 호른 & 브라스 상승 + 팀파니 가속 롤 + 0.5박 무음 (마디 12~17, 48~72박)
  { bar: 12, chord: 'F', section: 'pre1', transpose: 0 },
  { bar: 13, chord: 'C', section: 'pre1', transpose: 0 },
  { bar: 14, chord: 'Dm', section: 'buildup1', buildupIdx: 0, transpose: 0 },
  { bar: 15, chord: 'Bb', section: 'buildup1', buildupIdx: 1, transpose: 0 },
  { bar: 16, chord: 'Gm', section: 'buildup1', buildupIdx: 2, transpose: 0 },
  { bar: 17, chord: 'A7', section: 'buildup1', buildupIdx: 3, silenceHalfBeat: true, transpose: 0 },
  // 1차 클라이맥스: 풀 교향악 + 브라스 + 대북 대결전 (마디 18~25, 72~104박)
  { bar: 18, chord: 'Dm', section: 'climax1', impact: true, crash: true, transpose: 0 },
  { bar: 19, chord: 'F', section: 'climax1', transpose: 0 },
  { bar: 20, chord: 'Bb', section: 'climax1', transpose: 0 },
  { bar: 21, chord: 'A7', section: 'climax1', roll: true, transpose: 0 },
  { bar: 22, chord: 'Dm', section: 'climax1', crash: true, transpose: 0 },
  { bar: 23, chord: 'Bb', section: 'climax1', transpose: 0 },
  { bar: 24, chord: 'Gm', section: 'climax1', transpose: 0 },
  { bar: 25, chord: 'A7', section: 'climax1', transpose: 0 },
  // 2악장 브릿지: 합창단(choir) + 파이프오르간(organ) 비장한 정적 대비 (마디 26~33, 104~136박)
  { bar: 26, chord: 'Dm', section: 'bridge', transpose: 0 },
  { bar: 27, chord: 'Bb', section: 'bridge', transpose: 0 },
  { bar: 28, chord: 'F', section: 'bridge', transpose: 0 },
  { bar: 29, chord: 'C', section: 'bridge', transpose: 0 },
  { bar: 30, chord: 'Gm', section: 'bridge', transpose: 0 },
  { bar: 31, chord: 'Dm', section: 'bridge', transpose: 0 },
  { bar: 32, chord: 'Bb', section: 'bridge', transpose: 0 },
  { bar: 33, chord: 'A7', section: 'bridge', roll: true, transpose: 0 },
  // 3악장 전개부: 격렬한 16분 오스티나토 보스전 (마디 34~41, 136~168박)
  { bar: 34, chord: 'Dm', section: 'dev', crash: true, transpose: 0 },
  { bar: 35, chord: 'Bb', section: 'dev', transpose: 0 },
  { bar: 36, chord: 'Gm', section: 'dev', transpose: 0 },
  { bar: 37, chord: 'A7', section: 'dev', roll: true, transpose: 0 },
  { bar: 38, chord: 'F', section: 'dev', crash: true, transpose: 0 },
  { bar: 39, chord: 'C', section: 'dev', transpose: 0 },
  { bar: 40, chord: 'Bb', section: 'dev', transpose: 0 },
  { bar: 41, chord: 'A7', section: 'dev', transpose: 0 },
  // 파이널 4마디 빌드업: riser + 팀파니 16분 롤 + 0.5박 완전 정적! (마디 42~45, 168~184박)
  { bar: 42, chord: 'Gm', section: 'buildup2', buildupIdx: 0, transpose: 0 },
  { bar: 43, chord: 'Bb', section: 'buildup2', buildupIdx: 1, transpose: 0 },
  { bar: 44, chord: 'C', section: 'buildup2', buildupIdx: 2, transpose: 0 },
  { bar: 45, chord: 'A7', section: 'buildup2', buildupIdx: 3, silenceHalfBeat: true, transpose: 0 },
  // 파이널 보스 클라이맥스: Dm -> Em (+2 반음 전조!) 풀 교향악+합창+브라스+오르간 대결전 (마디 46~53, 184~216박)
  { bar: 46, chord: 'Dm', section: 'finalClimax', impact: true, crash: true, transpose: 2 },
  { bar: 47, chord: 'F', section: 'finalClimax', transpose: 2 },
  { bar: 48, chord: 'Bb', section: 'finalClimax', transpose: 2 },
  { bar: 49, chord: 'A7', section: 'finalClimax', roll: true, transpose: 2 },
  { bar: 50, chord: 'Dm', section: 'finalClimax', impact: true, crash: true, transpose: 2 },
  { bar: 51, chord: 'Bb', section: 'finalClimax', transpose: 2 },
  { bar: 52, chord: 'Gm', section: 'finalClimax', transpose: 2 },
  { bar: 53, chord: 'A7', section: 'finalClimax', roll: true, transpose: 2 },
  // 장엄한 피날레 및 대단원 (마디 54~58, 216~236박, Em 전조 유지)
  { bar: 54, chord: 'Dm', section: 'finale', crash: true, transpose: 2 },
  { bar: 55, chord: 'Bb', section: 'finale', transpose: 2 },
  { bar: 56, chord: 'C', section: 'finale', transpose: 2 },
  { bar: 57, chord: 'A7', section: 'finale', roll: true, transpose: 2 },
  { bar: 58, chord: 'DmAdd9', section: 'ending', impact: true, crash: true, transpose: 2 },
];

function getSectionInstrument(section) {
  if (section === 'intro' || section === 'pre1') return 'brass';
  if (section === 'verseA' || section === 'dev') return 'violin';
  if (section === 'bridge') return 'choir';
  return 'brass';
}

// 메인 오케스트라 멜로디 이벤트 생성
function buildMelodyEvents() {
  const events = [];
  const push = (beat, duration, note, instrument, gain) => {
    events.push({ beat, duration, note, instrument, gain });
  };

  // 1악장 인트로 (0~16박): 호른 + 합창단 장엄한 개막
  push(0, 2.0, 'D4', 'brass', 0.3);
  push(2, 1.0, 'F4', 'brass', 0.3);
  push(3, 1.0, 'A4', 'choir', 0.28);
  push(4, 1.5, 'Bb4', 'brass', 0.32);
  push(6, 1.0, 'A4', 'brass', 0.3);
  push(7, 0.9, 'F4', 'brass', 0.3);
  push(8, 1.5, 'G4', 'brass', 0.32);
  push(10, 0.9, 'Bb4', 'brass', 0.32);
  push(11, 0.9, 'G4', 'brass', 0.3);
  push(12, 0.9, 'A4', 'brass', 0.34);
  push(12, 0.9, 'E4', 'brass', 0.28);
  push(13.5, 0.45, 'C#4', 'brass', 0.3);
  push(14, 0.45, 'E4', 'brass', 0.32);
  push(14.5, 0.45, 'G4', 'brass', 0.32);
  push(15, 0.9, 'A4', 'brass', 0.34);

  // A 파트 (16~48박): 질주하는 바이올린 보스전 주제
  push(16, 0.7, 'D4', 'violin', 0.32);
  push(16, 0.7, 'A3', 'brass', 0.26);
  push(17, 0.45, 'D4', 'violin', 0.3);
  push(17.5, 0.45, 'E4', 'violin', 0.3);
  push(18, 0.45, 'F4', 'violin', 0.32);
  push(18.5, 0.7, 'A4', 'violin', 0.32);
  push(20, 0.9, 'F4', 'violin', 0.32);
  push(21, 0.7, 'D4', 'violin', 0.3);
  push(22, 0.45, 'Bb4', 'violin', 0.32);
  push(22.5, 0.45, 'A4', 'violin', 0.3);
  push(23, 0.45, 'G4', 'violin', 0.3);
  push(23.5, 0.45, 'F4', 'violin', 0.3);
  push(24, 0.7, 'A4', 'violin', 0.32);
  push(24, 0.7, 'F4', 'brass', 0.26);
  push(25, 0.45, 'C4', 'violin', 0.3);
  push(25.5, 0.45, 'F4', 'violin', 0.3);
  push(26, 0.45, 'A4', 'violin', 0.32);
  push(26.5, 0.45, 'C5', 'violin', 0.34);
  push(27, 0.7, 'Bb4', 'violin', 0.32);
  push(28, 0.9, 'G4', 'violin', 0.32);
  push(30, 0.7, 'G4', 'violin', 0.3);
  push(31, 0.7, 'C5', 'violin', 0.34);

  push(32, 0.7, 'G4', 'violin', 0.32);
  push(32, 0.7, 'D4', 'brass', 0.26);
  push(33, 0.45, 'Bb4', 'violin', 0.32);
  push(33.5, 0.45, 'A4', 'violin', 0.3);
  push(34, 0.45, 'G4', 'violin', 0.3);
  push(34.5, 0.7, 'F4', 'violin', 0.3);
  push(36, 0.9, 'A4', 'violin', 0.32);
  push(37.5, 0.45, 'F4', 'violin', 0.3);
  push(38, 0.45, 'A4', 'violin', 0.32);
  push(38.5, 0.45, 'D5', 'violin', 0.34);
  push(39, 0.7, 'C5', 'violin', 0.32);
  push(40, 0.7, 'Bb4', 'violin', 0.32);
  push(40, 0.7, 'F4', 'brass', 0.26);
  push(41, 0.45, 'F4', 'violin', 0.3);
  push(41.5, 0.45, 'Bb4', 'violin', 0.32);
  push(42, 0.45, 'D5', 'violin', 0.34);
  push(42.5, 0.7, 'C5', 'violin', 0.32);
  push(44, 0.45, 'A4', 'brass', 0.34);
  push(44.5, 0.45, 'G4', 'brass', 0.32);
  push(45, 0.45, 'A4', 'brass', 0.34);
  push(45.5, 0.45, 'C#5', 'brass', 0.34);
  push(46, 1.5, 'E5', 'brass', 0.36);

  // 1차 프리코러스 & 빌드업 (48~72박, 71.5~72박 0.5박 완전 정적!)
  push(48, 1.5, 'F4', 'brass', 0.32);
  push(50, 0.9, 'A4', 'brass', 0.32);
  push(51, 0.9, 'C5', 'brass', 0.34);
  push(52, 1.5, 'G4', 'brass', 0.32);
  push(54, 0.9, 'E4', 'brass', 0.3);
  push(55, 0.9, 'C4', 'brass', 0.32);
  // 빌드업 4마디 (56~72박)
  push(56, 0.9, 'D4', 'brass', 0.32);
  push(57, 0.45, 'F4', 'brass', 0.32);
  push(57.5, 0.45, 'A4', 'brass', 0.34);
  push(58.5, 0.7, 'A4', 'brass', 0.34);
  push(59, 0.7, 'D5', 'brass', 0.36);
  push(60, 0.9, 'Bb4', 'brass', 0.34);
  push(61, 0.45, 'F4', 'brass', 0.32);
  push(61.5, 0.45, 'D4', 'brass', 0.32);
  push(62.5, 0.7, 'Bb4', 'brass', 0.34);
  push(63, 0.7, 'A4', 'brass', 0.34);
  push(64, 0.7, 'G4', 'brass', 0.34);
  push(65, 0.45, 'Bb4', 'brass', 0.34);
  push(65.5, 0.45, 'D5', 'brass', 0.36);
  push(66, 0.45, 'C5', 'brass', 0.36);
  push(66.5, 0.45, 'Bb4', 'brass', 0.34);
  push(67, 0.7, 'D5', 'brass', 0.36);
  // 68~71.25: 16분음표 계단 상승 후 71.5~72박 완전 정적!
  push(68, 0.45, 'A4', 'brass', 0.36);
  push(68.5, 0.45, 'C#5', 'brass', 0.36);
  push(69, 0.45, 'E5', 'brass', 0.38);
  push(69.5, 0.45, 'G5', 'brass', 0.38);
  push(70, 0.24, 'A4', 'brass', 0.36);
  push(70.25, 0.24, 'C#5', 'brass', 0.38);
  push(70.5, 0.24, 'E5', 'brass', 0.38);
  push(70.75, 0.24, 'G5', 'brass', 0.4);
  push(71, 0.4, 'A5', 'brass', 0.42);
  // 71.5~72박 완전 정적 브레이크!

  // 클라이맥스 프레이즈 빌더 (1차 Dm vs 파이널 Em +2반음 전조 & 옥타브 더블링!)
  const addClimaxPhrase = (baseBeat, transpose, isFinal) => {
    const t = (n) => transposeNote(n, transpose);
    const g = isFinal ? 0.38 : 0.34;

    const addHit = (off, dur, note, inst = 'brass', scale = 1, doubleOct = false) => {
      push(baseBeat + off, dur, t(note), inst, Math.min(0.42, g * scale));
      if (doubleOct) {
        push(baseBeat + off, dur, t(transposeNote(note, -12)), isFinal ? 'choir' : 'brass', Math.min(0.34, g * 0.8));
      }
    };

    // 마디 0 (Dm / Em)
    addHit(0, 0.7, 'D5', 'brass', 1.08, true);
    addHit(1, 0.45, 'C5', 'brass', 0.98);
    addHit(1.5, 0.45, 'Bb4', 'brass', 0.96);
    addHit(2, 0.24, 'A4', 'violin', 0.98);
    addHit(2.25, 0.24, 'Bb4', 'violin', 0.98);
    addHit(2.5, 0.24, 'C5', 'violin', 1.0);
    addHit(2.75, 0.24, 'D5', 'violin', 1.02);
    addHit(3, 0.45, 'E5', 'brass', 1.04);
    addHit(3.5, 0.45, 'F5', 'brass', 1.06);

    // 마디 1 (F / G)
    addHit(4, 0.7, 'F5', 'brass', 1.08, true);
    addHit(5, 0.45, 'E5', 'brass', 1.0);
    addHit(5.5, 0.45, 'D5', 'brass', 0.98);
    addHit(6, 0.45, 'C5', 'violin', 0.98);
    addHit(6.5, 0.45, 'A4', 'violin', 0.96);
    addHit(7, 0.45, 'C5', 'brass', 1.02);
    addHit(7.5, 0.45, 'F5', 'brass', 1.06);

    // 마디 2 (Bb / C)
    addHit(8, 0.7, 'D5', 'brass', 1.08, true);
    addHit(9, 0.45, 'F4', 'violin', 0.94);
    addHit(9.5, 0.45, 'Bb4', 'violin', 0.98);
    addHit(10, 0.45, 'D5', 'brass', 1.02);
    addHit(10.5, 0.7, 'F5', 'brass', 1.06);
    addHit(11.5, 0.45, 'D5', 'brass', 1.0);

    // 마디 3 (A7 / B7)
    addHit(12, 0.7, 'E5', 'brass', 1.06, isFinal);
    addHit(13, 0.24, 'A4', 'violin', 0.96);
    addHit(13.25, 0.24, 'C#5', 'violin', 0.98);
    addHit(13.5, 0.24, 'E5', 'violin', 1.02);
    addHit(13.75, 0.24, 'G5', 'violin', 1.04);
    addHit(14, 0.7, 'E5', 'brass', 1.04);
    addHit(15, 0.45, 'D5', 'brass', 1.0);
    addHit(15.5, 0.45, 'E5', 'brass', 1.04);

    // 마디 4 (Dm / Em)
    addHit(16, 0.7, 'F5', 'brass', 1.1, true);
    addHit(17, 0.45, 'E5', 'brass', 1.02);
    addHit(17.5, 0.45, 'D5', 'brass', 1.0);
    addHit(18, 0.45, 'C5', 'violin', 0.98);
    addHit(18.5, 0.7, 'A4', 'violin', 0.98);
    addHit(19.5, 0.45, 'D5', 'brass', 1.02);

    // 마디 5 (Bb / C)
    addHit(20, 0.7, 'D5', 'brass', 1.08, isFinal);
    addHit(21, 0.45, 'F4', 'violin', 0.96);
    addHit(21.5, 0.45, 'Bb4', 'violin', 0.98);
    addHit(22, 0.24, 'C5', 'violin', 1.0);
    addHit(22.25, 0.24, 'D5', 'violin', 1.02);
    addHit(22.5, 0.24, 'E5', 'violin', 1.04);
    addHit(22.75, 0.24, 'F5', 'violin', 1.06);
    addHit(23, 0.7, 'G5', 'brass', 1.08);

    // 마디 6 (Gm / Am)
    addHit(24, 0.7, 'G5', 'brass', 1.1, true);
    addHit(25, 0.45, 'F5', 'brass', 1.02);
    addHit(25.5, 0.45, 'D5', 'brass', 1.0);
    addHit(26, 0.45, 'Bb4', 'violin', 0.98);
    addHit(26.5, 0.7, 'D5', 'brass', 1.04);
    addHit(27.5, 0.45, 'G5', 'brass', 1.06);

    // 마디 7 (A7 / B7)
    addHit(28, 0.7, 'E5', 'brass', 1.08, true);
    addHit(29, 0.45, 'A4', 'violin', 0.98);
    addHit(29.5, 0.45, 'C#5', 'violin', 1.0);
    addHit(30, 0.45, 'E5', 'brass', 1.04);
    addHit(30.5, 0.45, 'A5', 'brass', 1.1);
    addHit(31, 0.45, 'G5', 'brass', 1.06);
    addHit(31.5, 0.45, 'E5', 'brass', 1.04);
  };

  // 1차 클라이맥스 (72~104박, Dm)
  addClimaxPhrase(72, 0, false);

  // 2악장 브릿지 (104~136박): 합창단(choir) + 파이프오르간(organ) 비장한 정적!
  push(104, 1.8, 'D4', 'choir', 0.3);
  push(106, 1.0, 'F4', 'choir', 0.3);
  push(107, 1.0, 'E4', 'choir', 0.28);
  push(108, 1.8, 'D4', 'organ', 0.3);
  push(110, 1.0, 'F4', 'organ', 0.3);
  push(111, 1.0, 'Bb4', 'organ', 0.32);
  push(112, 1.8, 'A4', 'choir', 0.32);
  push(114, 1.0, 'C5', 'choir', 0.32);
  push(115, 1.0, 'A4', 'choir', 0.3);
  push(116, 1.8, 'G4', 'organ', 0.3);
  push(118, 1.0, 'E4', 'organ', 0.28);
  push(119, 1.0, 'G4', 'organ', 0.3);
  push(120, 1.8, 'Bb4', 'choir', 0.32);
  push(122, 1.0, 'A4', 'choir', 0.3);
  push(123, 1.0, 'G4', 'choir', 0.3);
  push(124, 1.8, 'F4', 'organ', 0.3);
  push(126, 1.0, 'A4', 'organ', 0.32);
  push(127, 1.0, 'D5', 'organ', 0.34);
  push(128, 1.8, 'Bb4', 'choir', 0.32);
  push(130, 1.0, 'A4', 'choir', 0.3);
  push(131, 1.0, 'G4', 'choir', 0.3);
  push(132, 0.9, 'A4', 'brass', 0.34);
  push(133.5, 0.7, 'C#5', 'brass', 0.34);
  push(134.5, 0.45, 'E5', 'brass', 0.36);
  push(135, 0.7, 'G5', 'brass', 0.38);

  // 3악장 전개부 (136~168박): 바이올린 비르투오소 전개 + 16분 보스전
  push(136, 0.7, 'D4', 'violin', 0.34);
  push(136, 0.7, 'A4', 'brass', 0.28);
  push(137, 0.45, 'E4', 'violin', 0.32);
  push(137.5, 0.45, 'F4', 'violin', 0.32);
  push(138, 0.7, 'A4', 'violin', 0.34);
  push(139, 0.7, 'F4', 'violin', 0.32);
  push(140, 0.7, 'Bb4', 'violin', 0.34);
  push(141, 0.7, 'F4', 'violin', 0.32);
  push(142, 0.24, 'D5', 'violin', 0.34);
  push(142.25, 0.24, 'C5', 'violin', 0.32);
  push(142.5, 0.24, 'Bb4', 'violin', 0.32);
  push(142.75, 0.24, 'A4', 'violin', 0.32);
  push(143, 0.7, 'G4', 'violin', 0.32);
  push(144, 0.7, 'G4', 'violin', 0.34);
  push(144, 0.7, 'D4', 'brass', 0.28);
  push(145, 0.45, 'Bb4', 'violin', 0.32);
  push(145.5, 0.45, 'A4', 'violin', 0.32);
  push(146, 0.45, 'G4', 'violin', 0.32);
  push(146.5, 0.45, 'D5', 'violin', 0.34);
  push(147, 0.7, 'Bb4', 'violin', 0.32);
  push(148, 0.9, 'A4', 'brass', 0.34);
  push(149.5, 0.45, 'C#5', 'brass', 0.34);
  push(150, 0.45, 'E5', 'brass', 0.36);
  push(150.5, 0.45, 'G5', 'brass', 0.36);
  push(151, 0.7, 'E5', 'brass', 0.36);

  push(152, 0.7, 'F5', 'violin', 0.34);
  push(152, 0.7, 'C5', 'brass', 0.28);
  push(153, 0.45, 'E5', 'violin', 0.32);
  push(153.5, 0.45, 'D5', 'violin', 0.32);
  push(154, 0.45, 'C5', 'violin', 0.32);
  push(154.5, 0.7, 'A4', 'violin', 0.32);
  push(156, 0.9, 'G4', 'violin', 0.34);
  push(157.5, 0.45, 'C5', 'violin', 0.32);
  push(158, 0.45, 'E5', 'violin', 0.34);
  push(158.5, 0.45, 'G5', 'violin', 0.36);
  push(159, 0.7, 'C5', 'violin', 0.32);
  push(160, 0.7, 'D5', 'violin', 0.34);
  push(160, 0.7, 'Bb4', 'brass', 0.28);
  push(161, 0.45, 'C5', 'violin', 0.32);
  push(161.5, 0.45, 'D5', 'violin', 0.34);
  push(162, 0.45, 'F5', 'violin', 0.34);
  push(162.5, 0.7, 'D5', 'violin', 0.34);
  push(164, 0.45, 'C#5', 'brass', 0.34);
  push(164.5, 0.45, 'E5', 'brass', 0.36);
  push(165, 0.45, 'A4', 'brass', 0.34);
  push(165.5, 0.45, 'C#5', 'brass', 0.36);
  push(166, 0.7, 'E5', 'brass', 0.36);
  push(167, 0.7, 'G5', 'brass', 0.38);

  // 파이널 4마디 빌드업 (168~184박, 183.5~184박 0.5박 완전 정적!)
  push(168, 0.9, 'G4', 'brass', 0.34);
  push(169, 0.9, 'A4', 'brass', 0.34);
  push(170, 0.7, 'Bb4', 'brass', 0.36);
  push(171, 0.7, 'D5', 'brass', 0.36);
  push(172, 0.7, 'F5', 'brass', 0.36);
  push(173, 0.7, 'D5', 'brass', 0.36);
  push(174, 0.7, 'Bb4', 'brass', 0.36);
  push(175, 0.7, 'D5', 'brass', 0.38);
  push(176, 0.45, 'C5', 'brass', 0.36);
  push(176.5, 0.45, 'E5', 'brass', 0.38);
  push(177, 0.45, 'G5', 'brass', 0.38);
  push(177.5, 0.45, 'C5', 'brass', 0.36);
  push(178, 0.45, 'E5', 'brass', 0.38);
  push(178.5, 0.45, 'G5', 'brass', 0.4);
  push(179, 0.45, 'F5', 'brass', 0.38);
  push(179.5, 0.45, 'E5', 'brass', 0.38);
  // 180~183.25: 16분음표 초가속 상승 후 183.5~184박 완전 정적!
  push(180, 0.24, 'A4', 'brass', 0.36);
  push(180.25, 0.24, 'C#5', 'brass', 0.38);
  push(180.5, 0.24, 'E5', 'brass', 0.38);
  push(180.75, 0.24, 'G5', 'brass', 0.4);
  push(181, 0.24, 'C#5', 'brass', 0.38);
  push(181.25, 0.24, 'E5', 'brass', 0.4);
  push(181.5, 0.24, 'G5', 'brass', 0.4);
  push(181.75, 0.24, 'A5', 'brass', 0.42);
  push(182, 0.45, 'E5', 'brass', 0.4);
  push(182.5, 0.45, 'G5', 'brass', 0.42);
  push(183, 0.4, 'A5', 'brass', 0.42);
  // 183.5~184박 완전 정적 브레이크!

  // 파이널 보스 클라이맥스 (184~216박, Dm -> Em +2 반음 전조 대결전!)
  addClimaxPhrase(184, 2, true);

  // 피날레 & 대단원 (216~236박, Em 전조 유지)
  const tf = (n) => transposeNote(n, 2);
  push(216, 0.7, tf('D5'), 'brass', 0.4);
  push(216, 0.7, tf('D4'), 'choir', 0.32);
  push(217.5, 0.45, tf('C5'), 'brass', 0.36);
  push(218, 0.45, tf('Bb4'), 'brass', 0.36);
  push(218.5, 0.45, tf('A4'), 'brass', 0.36);
  push(219, 0.7, tf('F4'), 'brass', 0.36);
  push(220, 1.5, tf('Bb4'), 'brass', 0.38);
  push(222, 0.7, tf('A4'), 'brass', 0.36);
  push(223, 0.7, tf('F4'), 'brass', 0.36);
  push(224, 0.7, tf('G4'), 'brass', 0.36);
  push(225, 0.7, tf('A4'), 'brass', 0.36);
  push(226, 1.5, tf('C5'), 'brass', 0.38);
  push(228, 0.45, tf('A4'), 'brass', 0.38);
  push(228.5, 0.45, tf('C#5'), 'brass', 0.38);
  push(229, 0.45, tf('E5'), 'brass', 0.4);
  push(229.5, 0.45, tf('G5'), 'brass', 0.4);
  push(230, 1.5, tf('A5'), 'brass', 0.42);
  push(232, 3.6, tf('D5'), 'brass', 0.42);
  push(232, 3.6, tf('D4'), 'choir', 0.36);

  return events;
}

const MELODY_EVENTS = buildMelodyEvents();

// 오케스트라 반주 생성 (스트링 오스티나토, 호른, 브라스, 합창단, 오르간, 팀파니, 대북, 임팩트, 크래시, 라이저)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = getChord(item.chord, item.transpose);
    const { section } = item;
    const isIntro = section === 'intro';
    const isVerse = section === 'verseA';
    const isPre1 = section === 'pre1';
    const isBuildup1 = section === 'buildup1';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isClimax1 = section === 'climax1';
    const isBridge = section === 'bridge';
    const isDev = section === 'dev';
    const isFinal = section === 'finalClimax';
    const isFinale = section === 'finale';
    const isEnding = section === 'ending';
    const isHigh = isClimax1 || isFinal;

    // 시네마틱 임팩트 & 크래시 심벌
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
        gain: isBuildup2 ? 0.42 : 0.34,
      });
    }

    // 대단원 엔딩 마디
    if (isEnding) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'strings', gain: 0.17 });
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'organ', gain: 0.14 });
      }
      for (const note of chord.choir) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'choir', gain: 0.16 });
      }
      events.push({ beat: startBeat, duration: 3.8, note: chord.bass, instrument: 'organ', gain: 0.42 });
      events.push({ beat: startBeat, duration: 0.9, note: chord.timpani, instrument: 'drum', gain: 0.58 });
      events.push({ beat: startBeat, duration: 0.8, note: chord.timpani, instrument: 'drum', gain: 0.54 });
      continue;
    }

    // 2악장 브릿지: 합창단 + 파이프오르간 비장한 정적 대비 (타악기 제거, 마디 33만 팀파니 롤)
    if (isBridge) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.9, note, instrument: 'organ', gain: 0.12 });
      }
      for (const note of chord.choir) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'choir', gain: 0.15 });
      }
      events.push({ beat: startBeat, duration: 3.8, note: chord.bass, instrument: 'organ', gain: 0.28 });
      if (item.roll) {
        for (let i = 0; i < 8; i += 1) {
          events.push({
            beat: startBeat + 2 + i * 0.25,
            duration: 0.2,
            note: chord.timpani,
            instrument: 'drum',
            gain: 0.18 + i * 0.04,
          });
        }
      }
      continue;
    }

    // 마지막 0.5박 완전 무음 정적 처리
    const activeBeats = item.silenceHalfBeat ? 3.5 : 4;

    // 1. 스트링 패드 + 8/16분음표 오스티나토
    for (const note of chord.pad) {
      events.push({
        beat: startBeat,
        duration: activeBeats - 0.1,
        note,
        instrument: 'strings',
        gain: isFinal ? 0.16 : isClimax1 || isFinale ? 0.14 : 0.11,
      });
    }
    if (isVerse || isDev || isHigh || isFinale) {
      const step = isFinal || isDev ? 0.25 : 0.5;
      const steps = Math.floor(activeBeats / step);
      for (let i = 0; i < steps; i += 1) {
        events.push({
          beat: startBeat + i * step,
          duration: step * 0.85,
          note: chord.ostinato[i % chord.ostinato.length],
          instrument: 'strings',
          gain: isFinal ? 0.11 : 0.09,
        });
      }
    }

    // 2. 장엄한 합창단 & 파이프오르간 & 호른 레이어
    if (isIntro || isHigh || isFinale || isBuildup2) {
      for (const note of chord.choir) {
        events.push({
          beat: startBeat,
          duration: activeBeats - 0.15,
          note,
          instrument: 'choir',
          gain: isFinal ? 0.16 : isClimax1 ? 0.13 : 0.12,
        });
      }
    }
    if (isFinal) {
      for (const note of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note, instrument: 'organ', gain: 0.12 });
      }
    }
    if (isPre1 || isHigh || isFinale) {
      events.push({
        beat: startBeat,
        duration: 1.8,
        note: chord.choir[0],
        instrument: 'brass',
        gain: isFinal ? 0.18 : 0.14,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.6,
        note: chord.choir[2],
        instrument: 'brass',
        gain: isFinal ? 0.17 : 0.13,
      });
    }

    // 3. 묵직한 오케스트라 베이스
    if (isHigh || isDev) {
      events.push({ beat: startBeat, duration: 1.2, note: chord.bass, instrument: 'strings', gain: 0.4 });
      events.push({ beat: startBeat + 1.5, duration: 0.45, note: chord.bass, instrument: 'strings', gain: 0.32 });
      events.push({ beat: startBeat + 2, duration: 1.0, note: chord.bass, instrument: 'strings', gain: 0.38 });
      if (activeBeats >= 4) {
        events.push({ beat: startBeat + 3, duration: 0.8, note: chord.bass, instrument: 'strings', gain: 0.34 });
      }
    } else {
      events.push({ beat: startBeat, duration: activeBeats - 0.2, note: chord.bass, instrument: 'strings', gain: 0.34 });
    }

    // 4. 팀파니(drum) & 전쟁 대북(taiko)
    if (isBuildup) {
      if (item.buildupIdx === 0) {
        for (let off = 0; off < 4; off += 1) {
          events.push({ beat: startBeat + off, duration: 0.35, note: chord.timpani, instrument: 'drum', gain: 0.28 + off * 0.03 });
        }
      } else if (item.buildupIdx === 1) {
        for (let off = 0; off < 4; off += 0.5) {
          events.push({ beat: startBeat + off, duration: 0.28, note: chord.timpani, instrument: 'drum', gain: 0.26 + off * 0.04 });
        }
      } else if (item.buildupIdx === 2) {
        for (let off = 0; off < 4; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.2,
            note: chord.timpani,
            instrument: 'drum',
            gain: Math.min(0.5, 0.24 + off * 0.06),
          });
        }
      } else {
        // 마지막 마디: 0~3.25박 팀파니+대북 16분음표 초가속 롤 -> 3.5~4박 완전 무음 정적!
        for (let off = 0; off < 3.5; off += 0.25) {
          events.push({
            beat: startBeat + off,
            duration: 0.18,
            note: chord.timpani,
            instrument: 'drum',
            gain: Math.min(0.56, 0.28 + off * 0.08),
          });
          if (off % 0.5 === 0) {
            events.push({
              beat: startBeat + off,
              duration: 0.25,
              note: chord.timpani,
              instrument: 'drum',
              gain: Math.min(0.52, 0.28 + off * 0.07),
            });
          }
        }
      }
      continue;
    }

    // 전쟁 대북 + 팀파니 리듬
    events.push({
      beat: startBeat,
      duration: 0.5,
      note: chord.timpani,
      instrument: 'drum',
      gain: isFinal ? 0.5 : isClimax1 ? 0.45 : 0.36,
    });
    if (isVerse || isDev || isHigh || isFinale) {
      events.push({
        beat: startBeat,
        duration: 0.45,
        note: chord.timpani,
        instrument: 'drum',
        gain: isFinal ? 0.48 : isClimax1 ? 0.42 : 0.32,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 0.35,
        note: chord.timpani,
        instrument: 'drum',
        gain: isFinal ? 0.38 : 0.3,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.4,
        note: chord.timpani,
        instrument: 'drum',
        gain: isFinal ? 0.44 : 0.34,
      });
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

    // 5. 행진 스네어 & 심벌 보조
    if (!isIntro && !isPre1) {
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.36 : 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: isFinal ? 0.38 : 0.3 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (Lv.5, 에픽 오케스트라 보스전 계단·동시타·트릴·브릿지 정적 롱노트 대비)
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
  add(4, 0, 1.5);
  add(6, 2);
  add(7, 1);
  add(8, 3, 1.5);
  add(10, 2);
  add(11, 1);
  chord(12, 0, 3);
  add(13.5, 0);
  add(14, 1);
  add(14.5, 2);
  add(15, 3);

  // A 파트 (16~48박)
  chord(16, 0, 2);
  add(17, 1);
  add(17.5, 2);
  add(18, 3);
  add(18.5, 2);
  add(20, 1);
  add(21, 0);
  add(22, 3);
  add(22.5, 2);
  add(23, 1);
  add(23.5, 0);
  chord(24, 1, 3);
  add(25, 0);
  add(25.5, 1);
  add(26, 2);
  add(26.5, 3);
  add(27, 2);
  add(28, 1, 1.5);
  add(30, 2);
  add(31, 3);

  chord(32, 0, 3);
  add(33, 3);
  add(33.5, 2);
  add(34, 1);
  add(34.5, 0);
  add(36, 2, 1.0);
  add(37.5, 1);
  add(38, 2);
  add(38.5, 3);
  add(39, 2);
  chord(40, 0, 2);
  add(41, 1);
  add(41.5, 2);
  add(42, 3);
  add(42.5, 2);
  add(44, 0);
  add(44.5, 1);
  add(45, 2);
  add(45.5, 3);
  chord(46, 0, 3, 1.25);

  // 1차 프리코러스 & 빌드업 (48~72박, 71.5~72박 무음!)
  add(48, 1, 1.5);
  add(50, 2);
  add(51, 3);
  add(52, 2, 1.5);
  add(54, 1);
  add(55, 0);
  add(56, 0);
  add(57, 1);
  add(57.5, 2);
  add(58.5, 2);
  add(59, 3);
  add(60, 3);
  add(61, 2);
  add(61.5, 1);
  add(62.5, 2);
  add(63, 1);
  add(64, 0);
  add(65, 1);
  add(65.5, 2);
  add(66, 3);
  add(66.5, 2);
  add(67, 3);
  // 16분 가속 계단 (68~71)
  add(68, 0);
  add(68.5, 1);
  add(69, 2);
  add(69.5, 3);
  add(70, 0);
  add(70.25, 1);
  add(70.5, 2);
  add(70.75, 3);
  chord(71, 0, 3);

  // 클라이맥스 채보 빌더 (보스전 계단·동시타·트릴)
  const addClimaxChart = (baseBeat, isFinal) => {
    // 마디 0: 폭발 동시타 + 16분 계단
    chord(baseBeat + 0, 0, 3);
    add(baseBeat + 1, 2);
    add(baseBeat + 1.5, 1);
    add(baseBeat + 2, 0);
    add(baseBeat + 2.25, 1);
    add(baseBeat + 2.5, 2);
    add(baseBeat + 2.75, 3);
    add(baseBeat + 3, 2);
    add(baseBeat + 3.5, 3);

    // 마디 1
    chord(baseBeat + 4, 1, 3);
    add(baseBeat + 5, 2);
    add(baseBeat + 5.5, 1);
    add(baseBeat + 6, 0);
    add(baseBeat + 6.5, 1);
    add(baseBeat + 7, 2);
    if (isFinal) chord(baseBeat + 7.5, 1, 3);
    else add(baseBeat + 7.5, 3);

    // 마디 2
    chord(baseBeat + 8, 0, 2);
    add(baseBeat + 9, 1);
    add(baseBeat + 9.5, 2);
    add(baseBeat + 10, 3);
    add(baseBeat + 10.5, 2);
    add(baseBeat + 11.5, 1);

    // 마디 3: 16분 계단 상승 + 동시타
    chord(baseBeat + 12, 0, 3);
    add(baseBeat + 13, 0);
    add(baseBeat + 13.25, 1);
    add(baseBeat + 13.5, 2);
    add(baseBeat + 13.75, 3);
    chord(baseBeat + 14, 1, 2);
    add(baseBeat + 15, 2);
    add(baseBeat + 15.5, 3);

    // 마디 4
    chord(baseBeat + 16, 0, 3);
    add(baseBeat + 17, 2);
    add(baseBeat + 17.5, 1);
    add(baseBeat + 18, 0);
    add(baseBeat + 18.5, 1);
    if (isFinal) chord(baseBeat + 19.5, 0, 2);
    else add(baseBeat + 19.5, 2);

    // 마디 5: 16분 계단 하강/상승
    chord(baseBeat + 20, 1, 3);
    add(baseBeat + 21, 0);
    add(baseBeat + 21.5, 1);
    add(baseBeat + 22, 0);
    add(baseBeat + 22.25, 1);
    add(baseBeat + 22.5, 2);
    add(baseBeat + 22.75, 3);
    chord(baseBeat + 23, 1, 3);

    // 마디 6
    chord(baseBeat + 24, 0, 3);
    add(baseBeat + 25, 2);
    add(baseBeat + 25.5, 1);
    add(baseBeat + 26, 0);
    add(baseBeat + 26.5, 2);
    if (isFinal) chord(baseBeat + 27.5, 1, 3);
    else add(baseBeat + 27.5, 3);

    // 마디 7: 연타 + 트릴 피니시
    chord(baseBeat + 28, 0, 2);
    add(baseBeat + 29, 1);
    add(baseBeat + 29.5, 2);
    if (isFinal) {
      chord(baseBeat + 30, 0, 3);
      chord(baseBeat + 30.5, 1, 2);
      chord(baseBeat + 31, 0, 3);
      add(baseBeat + 31.5, 2);
    } else {
      add(baseBeat + 30, 3);
      add(baseBeat + 30.5, 2);
      add(baseBeat + 31, 1);
      add(baseBeat + 31.5, 2);
    }
  };

  // 1차 클라이맥스 (72~104박)
  addClimaxChart(72, false);

  // 2악장 브릿지 (104~136박): 합창+오르간 정적 롱노트 대비
  add(104, 0, 1.5);
  add(106, 2, 1.5);
  add(108, 0, 1.5);
  add(110, 3, 1.5);
  add(112, 2, 1.5);
  add(114, 3, 1.5);
  add(116, 1, 1.5);
  add(118, 0, 1.5);
  add(120, 3, 1.5);
  add(122, 1, 1.5);
  add(124, 0, 1.5);
  add(126, 2, 1.5);
  add(128, 2, 1.5);
  add(130, 0, 1.5);
  chord(132, 0, 2);
  add(134.5, 2);
  chord(135, 1, 3);

  // 3악장 전개부 (136~168박)
  chord(136, 0, 3);
  add(137, 1);
  add(138, 3);
  add(140, 1);
  add(142, 3);
  add(142.25, 2);
  add(142.5, 1);
  add(142.75, 0);
  add(143, 1);
  chord(144, 0, 2);
  add(145, 3);
  add(146, 1);
  add(147, 2);
  add(148, 1);
  add(150, 1);
  add(150.5, 2);
  add(151, 3);

  chord(152, 1, 3);
  add(153, 2);
  add(154, 0);
  add(156, 2);
  add(158, 1);
  add(159, 2);
  chord(160, 0, 3);
  add(161.5, 2);
  add(162, 3);
  add(164, 0);
  add(164.5, 1);
  add(165, 2);
  add(165.5, 3);
  chord(166, 0, 2);
  chord(167, 1, 3);

  // 파이널 4마디 빌드업 (168~184박): 4분 -> 8분 -> 16분 초가속 + 183.5박 무음!
  add(168, 0);
  add(169, 1);
  add(170, 2);
  add(171, 3);
  chord(172, 1, 3);
  add(173, 2);
  add(174, 1);
  add(175, 3);
  add(176, 0);
  add(176.5, 1);
  add(177, 2);
  add(177.5, 0);
  add(178, 1);
  add(178.5, 3);
  add(179, 2);
  add(179.5, 1);
  // 16분 초가속 폭타 (180~183)
  add(180, 0);
  add(180.25, 1);
  add(180.5, 2);
  add(180.75, 3);
  add(181, 0);
  add(181.25, 1);
  add(181.5, 2);
  add(181.75, 3);
  chord(182, 0, 2);
  chord(182.5, 1, 3);
  chord(183, 0, 3);

  // 파이널 보스 클라이맥스 (184~216박, +2반음 전조 최고 밀도!)
  addClimaxChart(184, true);

  // 피날레 & 대단원 (216~236박)
  chord(216, 0, 3);
  add(217.5, 2);
  add(218, 1);
  add(218.5, 0);
  add(219, 1);
  chord(220, 1, 3, 1.25);
  add(222, 2);
  add(223, 0);
  add(224, 1);
  add(225, 2);
  chord(226, 0, 3, 1.25);
  add(228, 0);
  add(228.5, 1);
  add(229, 2);
  add(229.5, 3);
  chord(230, 1, 2, 1.25);
  chord(232, 0, 3, 3.0);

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
        durationBeat: isHold ? note.length : 0.6,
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

export const starlightSymphony = {
  id: 'starlight-symphony',
  title: '별빛 교향곡',
  subtitle: 'Starlight Symphony',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '교향곡 보스',
  bpm: BPM,
  difficulty: '어려움',
  level: 5,
  durationSec: DURATION_SEC,
  accentColor: '#c084fc',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
