// 달빛 아리랑 - 3/4박자 세마치 장단 기반 퓨전 국악 오리지널 곡 및 4키 쉬움 채보

const BPM = 108;
const BAR_BEATS = 3;
const TOTAL_BARS = 58;
const DURATION_SEC = 98;
const KEY_INSTRUMENT = 'koto';

// 로비 미리듣기 시작 박자 (빌드업 후반부 -> 1코러스 세마치 합주 하이라이트)
const PREVIEW_START_BEAT = 66;

// 퓨전 국악 공간감과 오케스트라 타악·목재 키음 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.40,
  lowShelfGainDb: 4.0,
  highShelfGainDb: 1.5,
  compThreshold: -7,
  drumKit: 'orchestra',
  hitSoundStyle: 'wood',
};

// 코드 진행별 구성음 정의 (G 장조 5음계 + 파이널 +2반음 전조 A 장조 5음계, 중음역 중심)
const CHORDS = {
  // G 장조 5음계 계열 (G, A, B, D, E)
  Gadd9: { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G3', 'A3', 'B3', 'D4'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3'], arp: ['E3', 'G3', 'A3', 'B3'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3'], arp: ['E3', 'G3', 'A3', 'D4'] },
  D6sus4: { bass: 'D2', pad: ['D3', 'G3', 'A3'], arp: ['D3', 'G3', 'A3', 'B3'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'E4'], arp: ['A3', 'B3', 'D4', 'E4'] },
  Am7: { bass: 'A2', pad: ['A3', 'D4', 'E4'], arp: ['G3', 'A3', 'B3', 'D4'] },
  // A 장조 5음계 계열 (A, B, C#, E, F# — 파이널 +2반음 전조)
  Aadd9: { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A3', 'B3', 'C#4', 'E4'] },
  Fsm7: { bass: 'F#2', pad: ['F#3', 'A3', 'C#4'], arp: ['F#3', 'A3', 'B3', 'C#4'] },
  Dmaj7: { bass: 'D2', pad: ['D3', 'F#3', 'A3'], arp: ['F#3', 'A3', 'B3', 'E4'] },
  E6sus4: { bass: 'E2', pad: ['E3', 'A3', 'B3'], arp: ['E3', 'A3', 'B3', 'C#4'] },
  Csm7: { bass: 'C#2', pad: ['C#3', 'E3', 'A3'], arp: ['B3', 'C#4', 'E4', 'F#4'] },
  Bm7A: { bass: 'B2', pad: ['B3', 'E4', 'F#4'], arp: ['A3', 'B3', 'C#4', 'E4'] },
};

// 마디별 코드 진행 (3/4박자 총 58마디 = 174박, 108 BPM 기준 약 96.7초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~12박): 고요한 가야금 독주와 달빛 징 여백
  { bar: 0, chord: 'Gadd9', section: 'intro' },
  { bar: 1, chord: 'Em7', section: 'intro' },
  { bar: 2, chord: 'Cmaj7', section: 'intro' },
  { bar: 3, chord: 'D6sus4', section: 'intro' },
  // 1절 A (마디 4~11, 12~36박): 가야금 세마치 본선율
  { bar: 4, chord: 'Gadd9', section: 'verseA' },
  { bar: 5, chord: 'Em7', section: 'verseA' },
  { bar: 6, chord: 'Cmaj7', section: 'verseA' },
  { bar: 7, chord: 'D6sus4', section: 'verseA' },
  { bar: 8, chord: 'Gadd9', section: 'verseA' },
  { bar: 9, chord: 'Bm7', section: 'verseA' },
  { bar: 10, chord: 'Am7', section: 'verseA' },
  { bar: 11, chord: 'D6sus4', section: 'verseA' },
  // 1절 B (마디 12~19, 36~60박): 대금 서정 선율과 세마치 장단
  { bar: 12, chord: 'Em7', section: 'verseB' },
  { bar: 13, chord: 'Bm7', section: 'verseB' },
  { bar: 14, chord: 'Cmaj7', section: 'verseB' },
  { bar: 15, chord: 'Gadd9', section: 'verseB' },
  { bar: 16, chord: 'Am7', section: 'verseB' },
  { bar: 17, chord: 'Em7', section: 'verseB' },
  { bar: 18, chord: 'Cmaj7', section: 'verseB' },
  { bar: 19, chord: 'D6sus4', section: 'verseB' },
  // 프리코러스 빌드업 (마디 20~23, 60~72박): 세마치 가속 + 마지막 1박 정적
  { bar: 20, chord: 'Cmaj7', section: 'pre' },
  { bar: 21, chord: 'D6sus4', section: 'pre' },
  { bar: 22, chord: 'Em7', section: 'pre' },
  { bar: 23, chord: 'D6sus4', section: 'preBreak' },
  // 1코러스 (마디 24~31, 72~96박): 징+임팩트 폭발, 가야금·대금·스트링·대북 합주
  { bar: 24, chord: 'Gadd9', section: 'chorus' },
  { bar: 25, chord: 'D6sus4', section: 'chorus' },
  { bar: 26, chord: 'Em7', section: 'chorus' },
  { bar: 27, chord: 'Bm7', section: 'chorus' },
  { bar: 28, chord: 'Cmaj7', section: 'chorus' },
  { bar: 29, chord: 'Gadd9', section: 'chorus' },
  { bar: 30, chord: 'Am7', section: 'chorus' },
  { bar: 31, chord: 'D6sus4', section: 'chorus' },
  // 달빛 브릿지 (마디 32~35, 96~108박): 대금 독주와 긴 여백
  { bar: 32, chord: 'Em7', section: 'bridge' },
  { bar: 33, chord: 'Cmaj7', section: 'bridge' },
  { bar: 34, chord: 'Am7', section: 'bridge' },
  { bar: 35, chord: 'D6sus4', section: 'bridge' },
  // 파이널 빌드업 (마디 36~39, 108~120박): G -> A 전조 피벗 E6sus4 + 마지막 1박 정적
  { bar: 36, chord: 'Cmaj7', section: 'finalBuild' },
  { bar: 37, chord: 'D6sus4', section: 'finalBuild' },
  { bar: 38, chord: 'Bm7', section: 'finalBuild' },
  { bar: 39, chord: 'E6sus4', section: 'finalBreak' },
  // 파이널 클라이막스 (마디 40~51, 120~156박): G -> A (+2반음 전조) 흥겨운 세마치 대단원
  { bar: 40, chord: 'Aadd9', section: 'finalClimax' },
  { bar: 41, chord: 'E6sus4', section: 'finalClimax' },
  { bar: 42, chord: 'Fsm7', section: 'finalClimax' },
  { bar: 43, chord: 'Csm7', section: 'finalClimax' },
  { bar: 44, chord: 'Dmaj7', section: 'finalClimax' },
  { bar: 45, chord: 'Aadd9', section: 'finalClimax' },
  { bar: 46, chord: 'Bm7A', section: 'finalClimax' },
  { bar: 47, chord: 'E6sus4', section: 'finalClimax' },
  { bar: 48, chord: 'Fsm7', section: 'finalClimax' },
  { bar: 49, chord: 'Dmaj7', section: 'finalClimax' },
  { bar: 50, chord: 'Bm7A', section: 'finalClimax' },
  { bar: 51, chord: 'E6sus4', section: 'finalClimax' },
  // 아웃트로 & 엔딩 (마디 52~57, 156~174박): A장조 달빛 여운 마무리
  { bar: 52, chord: 'Dmaj7', section: 'outro' },
  { bar: 53, chord: 'Aadd9', section: 'outro' },
  { bar: 54, chord: 'Fsm7', section: 'outro' },
  { bar: 55, chord: 'E6sus4', section: 'outro' },
  { bar: 56, chord: 'Dmaj7', section: 'outro' },
  { bar: 57, chord: 'Aadd9', section: 'ending' },
];

// 마디 번호와 마디 내 박자로 전체 박자 계산
function at(bar, beatInBar = 0) {
  return Math.round((bar * BAR_BEATS + beatInBar) * 1000) / 1000;
}

// 주선율 이벤트 (가야금 G3~D5, 대금 D4~E5 중음역 중심 — G#5 이상 0%!)
const MELODY_EVENTS = [
  // 인트로 (마디 0~3, 0~12박): 여백이 살아있는 가야금 독주
  { beat: at(0, 0), duration: 2.2, note: 'G4', instrument: 'koto', gain: 0.24 },
  { beat: at(1, 0), duration: 1.4, note: 'B4', instrument: 'koto', gain: 0.24 },
  { beat: at(1, 1.5), duration: 1.2, note: 'A4', instrument: 'koto', gain: 0.22 },
  { beat: at(2, 0), duration: 1.4, note: 'G4', instrument: 'koto', gain: 0.24 },
  { beat: at(2, 2), duration: 0.9, note: 'E4', instrument: 'koto', gain: 0.23 },
  { beat: at(3, 0), duration: 2.4, note: 'A4', instrument: 'koto', gain: 0.26 },

  // 1절 A (마디 4~11, 12~36박): 가야금 세마치 선율 (3박째 여백!)
  { beat: at(4, 0), duration: 1.3, note: 'D4', instrument: 'koto', gain: 0.29 },
  { beat: at(4, 1.5), duration: 0.7, note: 'G4', instrument: 'koto', gain: 0.28 },
  { beat: at(4, 2), duration: 0.9, note: 'A4', instrument: 'koto', gain: 0.29 },
  { beat: at(5, 0), duration: 1.4, note: 'B4', instrument: 'koto', gain: 0.30 },
  { beat: at(5, 1.5), duration: 1.1, note: 'A4', instrument: 'koto', gain: 0.28 },
  { beat: at(6, 0), duration: 1.3, note: 'G4', instrument: 'koto', gain: 0.29 },
  { beat: at(6, 1.5), duration: 0.7, note: 'E4', instrument: 'koto', gain: 0.28 },
  { beat: at(6, 2), duration: 0.9, note: 'G4', instrument: 'koto', gain: 0.28 },
  { beat: at(7, 0), duration: 2.0, note: 'A4', instrument: 'koto', gain: 0.30 },
  { beat: at(8, 0), duration: 1.3, note: 'B4', instrument: 'koto', gain: 0.30 },
  { beat: at(8, 1.5), duration: 0.7, note: 'D5', instrument: 'koto', gain: 0.31 },
  { beat: at(8, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: at(9, 0), duration: 1.3, note: 'A4', instrument: 'koto', gain: 0.29 },
  { beat: at(9, 1.5), duration: 1.1, note: 'G4', instrument: 'koto', gain: 0.28 },
  { beat: at(10, 0), duration: 1.3, note: 'E4', instrument: 'koto', gain: 0.29 },
  { beat: at(10, 1.5), duration: 0.7, note: 'G4', instrument: 'koto', gain: 0.28 },
  { beat: at(10, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: at(11, 0), duration: 2.0, note: 'A4', instrument: 'koto', gain: 0.30 },

  // 1절 B (마디 12~19, 36~60박): 대금 서정 선율 (D4~E5)
  { beat: at(12, 0), duration: 1.4, note: 'B4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(12, 1.5), duration: 1.2, note: 'D5', instrument: 'shakuhachi', gain: 0.31 },
  { beat: at(13, 0), duration: 1.3, note: 'E5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: at(13, 2), duration: 0.9, note: 'D5', instrument: 'shakuhachi', gain: 0.29 },
  { beat: at(14, 0), duration: 1.4, note: 'B4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(14, 1.5), duration: 0.7, note: 'A4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: at(14, 2), duration: 0.9, note: 'G4', instrument: 'shakuhachi', gain: 0.28 },
  { beat: at(15, 0), duration: 2.1, note: 'B4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: at(16, 0), duration: 1.3, note: 'A4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: at(16, 1.5), duration: 1.2, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: at(17, 0), duration: 1.3, note: 'B4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(17, 2), duration: 0.9, note: 'E4', instrument: 'shakuhachi', gain: 0.28 },
  { beat: at(18, 0), duration: 1.4, note: 'G4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(18, 1.5), duration: 1.1, note: 'A4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(19, 0), duration: 2.1, note: 'D5', instrument: 'shakuhachi', gain: 0.31 },

  // 프리코러스 빌드업 (마디 20~23, 60~72박): 상승 에너지, 71~72박 무음 브레이크!
  { beat: at(20, 0), duration: 1.0, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: at(20, 1), duration: 0.8, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: at(20, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(21, 0), duration: 1.3, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(21, 1.5), duration: 1.1, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(22, 0), duration: 1.0, note: 'B4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: at(22, 1), duration: 0.9, note: 'D5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: at(22, 2), duration: 0.9, note: 'E5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: at(23, 0), duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: at(23, 1), duration: 0.5, note: 'B4', instrument: 'koto', gain: 0.33 },
  { beat: at(23, 1.5), duration: 0.45, note: 'D5', instrument: 'koto', gain: 0.35 },

  // 1코러스 (마디 24~31, 72~96박): 가야금+대금 세마치 흥겨운 합주
  { beat: at(24, 0), duration: 1.3, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: at(24, 0), duration: 1.4, note: 'G4', instrument: 'shakuhachi', gain: 0.30 },
  { beat: at(24, 1.5), duration: 0.7, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(24, 2), duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(25, 0), duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.35 },
  { beat: at(25, 1.5), duration: 1.1, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(26, 0), duration: 1.3, note: 'B4', instrument: 'koto', gain: 0.34 },
  { beat: at(26, 0), duration: 1.3, note: 'E4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: at(26, 1.5), duration: 0.7, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: at(26, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(27, 0), duration: 1.3, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: at(27, 1.5), duration: 1.1, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: at(28, 0), duration: 1.3, note: 'E5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: at(28, 0), duration: 1.3, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: at(28, 1.5), duration: 0.7, note: 'D5', instrument: 'koto', gain: 0.32 },
  { beat: at(28, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(29, 0), duration: 1.3, note: 'G4', instrument: 'koto', gain: 0.33 },
  { beat: at(29, 1.5), duration: 1.1, note: 'B4', instrument: 'koto', gain: 0.33 },
  { beat: at(30, 0), duration: 1.0, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: at(30, 1.5), duration: 0.7, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(30, 2), duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(31, 0), duration: 2.0, note: 'D5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: at(31, 0), duration: 2.0, note: 'A4', instrument: 'koto', gain: 0.31 },

  // 달빛 브릿지 (마디 32~35, 96~108박): 대금 독주와 2~3박 긴 호흡 여백
  { beat: at(32, 0), duration: 2.3, note: 'E5', instrument: 'shakuhachi', gain: 0.27 },
  { beat: at(33, 0), duration: 2.2, note: 'D5', instrument: 'shakuhachi', gain: 0.26 },
  { beat: at(34, 0), duration: 1.4, note: 'B4', instrument: 'shakuhachi', gain: 0.26 },
  { beat: at(34, 2), duration: 0.9, note: 'A4', instrument: 'koto', gain: 0.25 },
  { beat: at(35, 0), duration: 2.3, note: 'G4', instrument: 'shakuhachi', gain: 0.27 },

  // 파이널 빌드업 (마디 36~39, 108~120박): G -> A 전조 피벗, 119~120박 정적!
  { beat: at(36, 0), duration: 1.0, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: at(36, 1), duration: 0.8, note: 'B4', instrument: 'koto', gain: 0.32 },
  { beat: at(36, 2), duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(37, 0), duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.34 },
  { beat: at(37, 1.5), duration: 1.1, note: 'D5', instrument: 'koto', gain: 0.33 },
  { beat: at(38, 0), duration: 1.0, note: 'B4', instrument: 'shakuhachi', gain: 0.34 },
  { beat: at(38, 1), duration: 0.8, note: 'D5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: at(38, 2), duration: 0.9, note: 'E5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: at(39, 0), duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.36 },
  { beat: at(39, 1), duration: 0.45, note: 'C#5', instrument: 'koto', gain: 0.34 },
  { beat: at(39, 1.5), duration: 0.45, note: 'E5', instrument: 'koto', gain: 0.36 },

  // 파이널 클라이막스 (마디 40~51, 120~156박): G -> A (+2반음 전조!) 흥겨운 세마치 대단원
  { beat: at(40, 0), duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.36 },
  { beat: at(40, 0), duration: 1.4, note: 'A4', instrument: 'shakuhachi', gain: 0.32 },
  { beat: at(40, 1.5), duration: 0.7, note: 'C#5', instrument: 'koto', gain: 0.33 },
  { beat: at(40, 2), duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.34 },
  { beat: at(41, 0), duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.36 },
  { beat: at(41, 1.5), duration: 1.1, note: 'E5', instrument: 'koto', gain: 0.34 },
  { beat: at(42, 0), duration: 1.3, note: 'C#5', instrument: 'koto', gain: 0.35 },
  { beat: at(42, 0), duration: 1.3, note: 'F#4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: at(42, 1.5), duration: 0.7, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: at(42, 2), duration: 0.9, note: 'C#5', instrument: 'koto', gain: 0.34 },
  { beat: at(43, 0), duration: 1.3, note: 'B4', instrument: 'koto', gain: 0.34 },
  { beat: at(43, 1.5), duration: 1.1, note: 'E5', instrument: 'koto', gain: 0.35 },
  { beat: at(44, 0), duration: 1.3, note: 'F#5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: at(44, 0), duration: 1.3, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: at(44, 1.5), duration: 0.7, note: 'E5', instrument: 'koto', gain: 0.34 },
  { beat: at(44, 2), duration: 0.9, note: 'C#5', instrument: 'koto', gain: 0.33 },
  { beat: at(45, 0), duration: 1.3, note: 'A4', instrument: 'koto', gain: 0.35 },
  { beat: at(45, 1.5), duration: 1.1, note: 'C#5', instrument: 'koto', gain: 0.34 },
  { beat: at(46, 0), duration: 1.0, note: 'B4', instrument: 'koto', gain: 0.34 },
  { beat: at(46, 1.5), duration: 0.7, note: 'C#5', instrument: 'koto', gain: 0.34 },
  { beat: at(46, 2), duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.35 },
  { beat: at(47, 0), duration: 2.0, note: 'E5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: at(47, 0), duration: 2.0, note: 'B4', instrument: 'koto', gain: 0.33 },
  { beat: at(48, 0), duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.36 },
  { beat: at(48, 0), duration: 1.3, note: 'C#5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: at(48, 1.5), duration: 0.7, note: 'E5', instrument: 'koto', gain: 0.34 },
  { beat: at(48, 2), duration: 0.9, note: 'F#5', instrument: 'koto', gain: 0.35 },
  { beat: at(49, 0), duration: 1.3, note: 'A5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: at(49, 1.5), duration: 1.1, note: 'F#5', instrument: 'koto', gain: 0.34 },
  { beat: at(50, 0), duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.35 },
  { beat: at(50, 1.5), duration: 0.7, note: 'C#5', instrument: 'koto', gain: 0.34 },
  { beat: at(50, 2), duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.34 },
  { beat: at(51, 0), duration: 2.1, note: 'E5', instrument: 'shakuhachi', gain: 0.37 },
  { beat: at(51, 0), duration: 2.1, note: 'B4', instrument: 'koto', gain: 0.34 },

  // 아웃트로 & 엔딩 (마디 52~57, 156~174박): A장조 달빛 여운
  { beat: at(52, 0), duration: 1.4, note: 'F#5', instrument: 'koto', gain: 0.29 },
  { beat: at(52, 1.5), duration: 1.1, note: 'E5', instrument: 'koto', gain: 0.28 },
  { beat: at(53, 0), duration: 2.0, note: 'C#5', instrument: 'shakuhachi', gain: 0.27 },
  { beat: at(54, 0), duration: 1.4, note: 'B4', instrument: 'koto', gain: 0.27 },
  { beat: at(54, 1.5), duration: 1.1, note: 'A4', instrument: 'koto', gain: 0.26 },
  { beat: at(55, 0), duration: 2.0, note: 'B4', instrument: 'shakuhachi', gain: 0.26 },
  { beat: at(56, 0), duration: 2.1, note: 'F#4', instrument: 'koto', gain: 0.25 },
  { beat: at(57, 0), duration: 3.0, note: 'A4', instrument: 'koto', gain: 0.30 },
  { beat: at(57, 0), duration: 3.0, note: 'E4', instrument: 'shakuhachi', gain: 0.26 },
];

// 반주(SF 4종: koto, shakuhachi, strings, taiko + 내장 합성 타악·효과음) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const usedMelodyBeats = new Set();
  usedMelodyIndices.forEach((index) => {
    if (MELODY_EVENTS[index]) {
      usedMelodyBeats.add(MELODY_EVENTS[index].beat);
    }
  });

  // 인트로 시작 달빛 징 여운
  events.push({ beat: at(0, 0), duration: 3.6, note: null, instrument: 'gong', gain: 0.28 });

  // 1절 프리코러스 끝 라이저 (마지막 1박 정적 직전 상승)
  events.push({ beat: at(21, 0), duration: 8.0, note: null, instrument: 'riser', gain: 0.26 });

  // 1코러스 폭발: 징 + 임팩트
  events.push({ beat: at(24, 0), duration: 3.6, note: null, instrument: 'gong', gain: 0.44 });
  events.push({ beat: at(24, 0), duration: 2.0, note: null, instrument: 'impact', gain: 0.42 });

  // 파이널 빌드업 라이저 (119~120박 정적 직전 상승)
  events.push({ beat: at(37, 0), duration: 8.0, note: null, instrument: 'riser', gain: 0.32 });

  // 파이널 전조 대폭발: 징 + 임팩트
  events.push({ beat: at(40, 0), duration: 4.0, note: null, instrument: 'gong', gain: 0.50 });
  events.push({ beat: at(40, 0), duration: 2.4, note: null, instrument: 'impact', gain: 0.48 });
  events.push({ beat: at(48, 0), duration: 3.2, note: null, instrument: 'gong', gain: 0.38 });

  // 엔딩 달빛 징 여운
  events.push({ beat: at(57, 0), duration: 3.8, note: null, instrument: 'gong', gain: 0.36 });

  for (const item of PROGRESSION) {
    const startBeat = at(item.bar, 0);
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isVerseA = sec === 'verseA';
    const isVerseB = sec === 'verseB';
    const isPre = sec === 'pre';
    const isPreBreak = sec === 'preBreak';
    const isChorus = sec === 'chorus';
    const isBridge = sec === 'bridge';
    const isFinalBuild = sec === 'finalBuild';
    const isFinalBreak = sec === 'finalBreak';
    const isFinalClimax = sec === 'finalClimax';
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';
    const isBreakBar = isPreBreak || isFinalBreak;

    // 1. 스트링 패드 (인트로·1절A·브릿지 배제로 여백과 대비 극대화)
    if (!isIntro && !isVerseA && !isBridge) {
      const stringGain = isFinalClimax
        ? 0.18
        : isChorus
          ? 0.145
          : isFinalBuild || isFinalBreak
            ? 0.13
            : isPre || isPreBreak
              ? 0.11
              : isEnding
                ? 0.105
                : 0.09;
      const padDur = isBreakBar ? 2.0 : isEnding ? 3.2 : 2.8;
      for (const padNote of chord.pad) {
        events.push({ beat: startBeat, duration: padDur, note: padNote, instrument: 'strings', gain: stringGain });
      }
    }

    // 2. 가야금 저음 근음(SF 절감을 위해 bass 대신 koto 저음역 활용)
    if (!isIntro && !isBridge) {
      events.push({
        beat: startBeat,
        duration: isBreakBar ? 1.8 : isEnding ? 3.0 : 2.2,
        note: chord.bass,
        instrument: 'koto',
        gain: isFinalClimax ? 0.30 : isChorus ? 0.27 : 0.22,
      });
    }

    // 3. 가야금 세마치 아르페지오 반주 (3박째는 여백을 두거나 가볍게 응답)
    if (!isIntro && !isOutro && !isEnding) {
      const arpOffsets = isBridge ? [1.5] : isVerseA ? [0.75, 2.0] : [0.5, 1.5, 2.5];
      arpOffsets.forEach((off, idx) => {
        if (isBreakBar && off >= 2.0) {
          return;
        }
        const arpBeat = at(item.bar, off);
        if (usedMelodyBeats.has(arpBeat)) {
          return;
        }
        events.push({
          beat: arpBeat,
          duration: 0.65,
          note: chord.arp[idx % chord.arp.length],
          instrument: 'koto',
          gain: isFinalClimax ? 0.15 : isChorus ? 0.13 : isBridge ? 0.09 : 0.105,
        });
      });
    }

    // 4. 파이널 클라이막스 대금 2마디 단위 받침 화음
    if (isFinalClimax && item.bar % 2 === 0) {
      events.push({
        beat: at(item.bar, 1.5),
        duration: 1.4,
        note: chord.arp[2],
        instrument: 'shakuhachi',
        gain: 0.14,
      });
    }

    // 5. 진짜 3/4 세마치 장단 (taiko 덩/쿵 0박 강, rimshot 덕/채편 1.5·2박, 3박째 여백!)
    if (isIntro || isBridge) {
      if (isBridge && (item.bar === 32 || item.bar === 34)) {
        events.push({ beat: startBeat, duration: 1.0, note: chord.bass, instrument: 'taiko', gain: 0.24 });
      }
      continue;
    }

    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.6, note: chord.bass, instrument: 'taiko', gain: 0.44 });
      continue;
    }

    if (isBreakBar) {
      // 0~1.75박 세마치 가속 롤 -> 2.0~3.0박 완전 정적 브레이크!
      const rollOffsets = [0, 0.5, 1.0, 1.25, 1.5, 1.75];
      rollOffsets.forEach((off, idx) => {
        events.push({
          beat: at(item.bar, off),
          duration: 0.26,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.26 + idx * 0.036,
        });
        if (idx % 2 === 1) {
          events.push({ beat: at(item.bar, off), duration: 0.11, note: null, instrument: 'rimshot', gain: 0.26 });
        }
      });
      continue;
    }

    if (isVerseA || isOutro) {
      events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'taiko', gain: 0.28 });
      events.push({ beat: at(item.bar, 1.5), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.19 });
      events.push({ beat: at(item.bar, 2.0), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.21 });
    } else if (isVerseB) {
      events.push({ beat: startBeat, duration: 0.75, note: chord.bass, instrument: 'taiko', gain: 0.34 });
      events.push({ beat: at(item.bar, 1.5), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.22 });
      events.push({ beat: at(item.bar, 2.0), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.24 });
    } else if (isPre || isFinalBuild) {
      const boost = isFinalBuild ? 0.05 : 0;
      events.push({ beat: startBeat, duration: 0.75, note: chord.bass, instrument: 'taiko', gain: 0.38 + boost });
      events.push({
        beat: at(item.bar, 1.0),
        duration: 0.45,
        note: chord.bass,
        instrument: 'taiko',
        gain: 0.30 + boost,
      });
      events.push({ beat: at(item.bar, 1.5), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.25 + boost });
      events.push({ beat: at(item.bar, 2.0), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.27 + boost });
    } else if (isChorus || isFinalClimax) {
      const boost = isFinalClimax ? 0.05 : 0;
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'taiko', gain: 0.46 + boost });
      events.push({ beat: at(item.bar, 1.5), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.25 + boost });
      events.push({ beat: at(item.bar, 2.0), duration: 0.12, note: null, instrument: 'rimshot', gain: 0.27 + boost });
      // 세마치 결에 맞춘 은은한 셰이커 (3박 여백은 약하게!)
      events.push({ beat: at(item.bar, 0), duration: 0.06, note: null, instrument: 'shaker', gain: 0.10 });
      events.push({ beat: at(item.bar, 1.0), duration: 0.06, note: null, instrument: 'shaker', gain: 0.07 });
      events.push({ beat: at(item.bar, 1.5), duration: 0.06, note: null, instrument: 'shaker', gain: 0.08 });
      events.push({ beat: at(item.bar, 2.0), duration: 0.06, note: null, instrument: 'shaker', gain: 0.08 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움(Lv.1) 세마치 채보 (도약·같은 음 타건·호흡 여백 반영, 총 147개 노트)
const NOTES = [
  // 인트로 (마디 0~3, 호흡 여백!)
  { beat: at(0, 0), lane: 1, length: 1.5 },
  { beat: at(1, 0), lane: 2 },
  { beat: at(1, 1.5), lane: 1 },
  { beat: at(2, 0), lane: 0 },
  { beat: at(2, 2), lane: 2 },
  { beat: at(3, 0), lane: 1, length: 1.5 },

  // 1절 A (마디 4~11): 가야금 세마치 (0, 1.5, 2)
  { beat: at(4, 0), lane: 0 },
  { beat: at(4, 1.5), lane: 1 },
  { beat: at(4, 2), lane: 2 },
  { beat: at(5, 0), lane: 3 },
  { beat: at(5, 1.5), lane: 1 },
  { beat: at(6, 0), lane: 0 },
  { beat: at(6, 1.5), lane: 0 },
  { beat: at(6, 2), lane: 2 },
  { beat: at(7, 0), lane: 1, length: 1.5 },
  { beat: at(8, 0), lane: 2 },
  { beat: at(8, 1.5), lane: 3 },
  { beat: at(8, 2), lane: 2 },
  { beat: at(9, 0), lane: 1 },
  { beat: at(9, 1.5), lane: 0 },
  { beat: at(10, 0), lane: 0 },
  { beat: at(10, 1.5), lane: 2 },
  { beat: at(10, 2), lane: 3 },
  { beat: at(11, 0), lane: 2, length: 1.5 },

  // 1절 B (마디 12~19): 대금 서정 선율
  { beat: at(12, 0), lane: 1 },
  { beat: at(12, 1.5), lane: 2 },
  { beat: at(13, 0), lane: 3 },
  { beat: at(13, 2), lane: 1 },
  { beat: at(14, 0), lane: 2 },
  { beat: at(14, 1.5), lane: 1 },
  { beat: at(14, 2), lane: 0 },
  { beat: at(15, 0), lane: 2, length: 1.5 },
  { beat: at(16, 0), lane: 3 },
  { beat: at(16, 1.5), lane: 1 },
  { beat: at(17, 0), lane: 0 },
  { beat: at(17, 2), lane: 2 },
  { beat: at(18, 0), lane: 1 },
  { beat: at(18, 1.5), lane: 1 },
  { beat: at(19, 0), lane: 3, length: 1.5 },

  // 프리코러스 빌드업 (마디 20~23, 71~72박 정적 브레이크)
  { beat: at(20, 0), lane: 0 },
  { beat: at(20, 1), lane: 1 },
  { beat: at(20, 2), lane: 2 },
  { beat: at(21, 0), lane: 3 },
  { beat: at(21, 1.5), lane: 2 },
  { beat: at(21, 2), lane: 1 },
  { beat: at(22, 0), lane: 0 },
  { beat: at(22, 1), lane: 2 },
  { beat: at(22, 2), lane: 3 },
  { beat: at(23, 0), lane: 1 },
  { beat: at(23, 1), lane: 2 },
  { beat: at(23, 1.5), lane: 3 },

  // 1코러스 (마디 24~31): 덩 동시타 + 흥겨운 세마치 도약
  { beat: at(24, 0), lane: 0 },
  { beat: at(24, 0), lane: 3 },
  { beat: at(24, 1.5), lane: 2 },
  { beat: at(24, 2), lane: 3 },
  { beat: at(25, 0), lane: 3 },
  { beat: at(25, 0), lane: 1 },
  { beat: at(25, 1.5), lane: 0 },
  { beat: at(25, 2), lane: 2 },
  { beat: at(26, 0), lane: 1 },
  { beat: at(26, 0), lane: 2 },
  { beat: at(26, 1.5), lane: 0 },
  { beat: at(26, 2), lane: 1 },
  { beat: at(27, 0), lane: 2 },
  { beat: at(27, 1.5), lane: 3 },
  { beat: at(27, 2), lane: 1 },
  { beat: at(28, 0), lane: 0 },
  { beat: at(28, 0), lane: 2 },
  { beat: at(28, 1.5), lane: 3 },
  { beat: at(28, 2), lane: 2 },
  { beat: at(29, 0), lane: 1 },
  { beat: at(29, 0), lane: 3 },
  { beat: at(29, 1.5), lane: 2 },
  { beat: at(29, 2), lane: 0 },
  { beat: at(30, 0), lane: 0 },
  { beat: at(30, 1.5), lane: 2 },
  { beat: at(30, 2), lane: 1 },
  { beat: at(31, 0), lane: 0, length: 1.5 },
  { beat: at(31, 0), lane: 3, length: 1.5 },

  // 달빛 브릿지 (마디 32~35): 긴 호흡 쉼표 (여백 3박 x 2!)
  { beat: at(32, 0), lane: 2, length: 1.5 },
  { beat: at(33, 0), lane: 0, length: 1.5 },
  { beat: at(34, 0), lane: 2 },
  { beat: at(34, 2), lane: 1 },
  { beat: at(35, 0), lane: 2, length: 1.5 },

  // 파이널 빌드업 (마디 36~39, 119~120박 정적 브레이크)
  { beat: at(36, 0), lane: 0 },
  { beat: at(36, 1), lane: 2 },
  { beat: at(36, 2), lane: 1 },
  { beat: at(37, 0), lane: 3 },
  { beat: at(37, 1.5), lane: 2 },
  { beat: at(37, 2), lane: 0 },
  { beat: at(38, 0), lane: 2 },
  { beat: at(38, 1), lane: 1 },
  { beat: at(38, 2), lane: 3 },
  { beat: at(39, 0), lane: 0 },
  { beat: at(39, 1), lane: 2 },
  { beat: at(39, 1.5), lane: 3 },

  // 파이널 클라이막스 (마디 40~51): G -> A 전조 대단원
  { beat: at(40, 0), lane: 0 },
  { beat: at(40, 0), lane: 3 },
  { beat: at(40, 1.5), lane: 2 },
  { beat: at(40, 2), lane: 1 },
  { beat: at(41, 0), lane: 3 },
  { beat: at(41, 0), lane: 1 },
  { beat: at(41, 1.5), lane: 2 },
  { beat: at(41, 2), lane: 0 },
  { beat: at(42, 0), lane: 1 },
  { beat: at(42, 0), lane: 3 },
  { beat: at(42, 1.5), lane: 0 },
  { beat: at(42, 2), lane: 2 },
  { beat: at(43, 0), lane: 2 },
  { beat: at(43, 0), lane: 0 },
  { beat: at(43, 1.5), lane: 1 },
  { beat: at(43, 2), lane: 3 },
  { beat: at(44, 0), lane: 0 },
  { beat: at(44, 0), lane: 2 },
  { beat: at(44, 1.5), lane: 3 },
  { beat: at(44, 2), lane: 1 },
  { beat: at(45, 0), lane: 1 },
  { beat: at(45, 0), lane: 3 },
  { beat: at(45, 1.5), lane: 2 },
  { beat: at(45, 2), lane: 0 },
  { beat: at(46, 0), lane: 2 },
  { beat: at(46, 1.5), lane: 0 },
  { beat: at(46, 2), lane: 1 },
  { beat: at(47, 0), lane: 1, length: 1.5 },
  { beat: at(47, 0), lane: 3, length: 1.5 },
  { beat: at(48, 0), lane: 0 },
  { beat: at(48, 0), lane: 2 },
  { beat: at(48, 1.5), lane: 3 },
  { beat: at(48, 2), lane: 2 },
  { beat: at(49, 0), lane: 0 },
  { beat: at(49, 0), lane: 3 },
  { beat: at(49, 1.5), lane: 2 },
  { beat: at(49, 2), lane: 1 },
  { beat: at(50, 0), lane: 3 },
  { beat: at(50, 1.5), lane: 2 },
  { beat: at(50, 2), lane: 0 },
  { beat: at(51, 0), lane: 0, length: 1.5 },
  { beat: at(51, 0), lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (마디 52~57, 고요한 마무리 여백)
  { beat: at(52, 0), lane: 2 },
  { beat: at(52, 1.5), lane: 1 },
  { beat: at(53, 0), lane: 3, length: 1.5 },
  { beat: at(54, 0), lane: 1 },
  { beat: at(54, 1.5), lane: 2 },
  { beat: at(55, 0), lane: 0, length: 1.5 },
  { beat: at(56, 0), lane: 2, length: 1.5 },
  { beat: at(57, 0), lane: 0, length: 2.2 },
  { beat: at(57, 0), lane: 3, length: 2.2 },
];

// 동시타 보조 화음 음정을 해당 3/4 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / BAR_BEATS);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'B3';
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
    let sound;

    if (usedCount < candidates.length) {
      const { ev, index } = candidates[usedCount];
      usedMelodyIndices.add(index);
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: ev.note,
        instrument: ev.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : ev.duration,
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.32),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.28) * 1.18),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : 0.7,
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

export const arirangBreeze = {
  id: 'arirang-breeze',
  title: '달빛 아리랑',
  subtitle: 'Moonlight Arirang',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '3/4 세마치 국악',
  bpm: BPM,
  difficulty: '쉬움',
  level: 1,
  durationSec: DURATION_SEC,
  accentColor: '#ffb88c',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
