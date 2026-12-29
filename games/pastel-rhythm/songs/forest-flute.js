// 숲속의 피리 - 초록빛 요정의 숲을 거니는 켈틱 힐링 판타지 오리지널 곡 및 4키 채보

const BPM = 104;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'flute';

// 코드 진행별 구성음 정의 (G 메이저 켈틱 모달 계열)
const CHORDS = {
  Gmaj7: {
    bass: 'G2',
    pad: ['G3', 'B3', 'D4', 'F#4'],
    arp: ['G4', 'B4', 'D5', 'F#5'],
    violin: ['D5', 'B4'],
  },
  Dadd9: {
    bass: 'D2',
    pad: ['D3', 'F#3', 'A3', 'E4'],
    arp: ['D4', 'F#4', 'A4', 'E5'],
    violin: ['A4', 'F#5'],
  },
  Em7: {
    bass: 'E2',
    pad: ['E3', 'G3', 'B3', 'D4'],
    arp: ['E4', 'G4', 'B4', 'D5'],
    violin: ['B4', 'G5'],
  },
  Cmaj7: {
    bass: 'C2',
    pad: ['C3', 'E3', 'G3', 'B3'],
    arp: ['C4', 'E4', 'G4', 'B4'],
    violin: ['G4', 'E5'],
  },
  Bm7: {
    bass: 'B2',
    pad: ['B3', 'D4', 'F#4', 'A4'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
    violin: ['F#5', 'D5'],
  },
  Am7: {
    bass: 'A2',
    pad: ['A3', 'C4', 'E4', 'G4'],
    arp: ['A4', 'C5', 'E5', 'G5'],
    violin: ['E5', 'C5'],
  },
};

// 마디별 코드 진행 (총 45마디 = 180박, 약 103.8초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Gmaj7', section: 'intro' },
  { bar: 1, chord: 'Dadd9', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Gmaj7', section: 'verseA' },
  { bar: 3, chord: 'Dadd9', section: 'verseA' },
  { bar: 4, chord: 'Em7', section: 'verseA' },
  { bar: 5, chord: 'Cmaj7', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Gmaj7', section: 'verseB' },
  { bar: 7, chord: 'Bm7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', section: 'verseB' },
  { bar: 9, chord: 'Dadd9', section: 'verseB' },
  // 1절 B 파트 / 브릿지 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Em7', section: 'bridge' },
  { bar: 11, chord: 'Cmaj7', section: 'bridge' },
  { bar: 12, chord: 'Gmaj7', section: 'bridge' },
  { bar: 13, chord: 'Dadd9', section: 'bridge' },
  // 1절 후렴 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Gmaj7', section: 'chorus' },
  { bar: 15, chord: 'Dadd9', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Cmaj7', section: 'chorus' },
  // 1절 후렴 2 (마디 18~19, 72~80박)
  { bar: 18, chord: 'Am7', section: 'chorus' },
  { bar: 19, chord: 'Dadd9', section: 'chorus' },
  // 신비로운 숲속 간주 - 켈틱 하프·바이올린 대화 (마디 20~25, 80~104박)
  { bar: 20, chord: 'Em7', section: 'interlude' },
  { bar: 21, chord: 'Cmaj7', section: 'interlude' },
  { bar: 22, chord: 'Gmaj7', section: 'interlude' },
  { bar: 23, chord: 'Dadd9', section: 'interlude' },
  { bar: 24, chord: 'Am7', section: 'interlude' },
  { bar: 25, chord: 'Dadd9', section: 'interlude' },
  // 2절 A - 경쾌한 켈틱 변주 (마디 26~29, 104~120박)
  { bar: 26, chord: 'Gmaj7', section: 'verse2' },
  { bar: 27, chord: 'Dadd9', section: 'verse2' },
  { bar: 28, chord: 'Em7', section: 'verse2' },
  { bar: 29, chord: 'Cmaj7', section: 'verse2' },
  // 2절 B - 경쾌한 도약과 상승 (마디 30~33, 120~136박)
  { bar: 30, chord: 'Bm7', section: 'verse2B' },
  { bar: 31, chord: 'Em7', section: 'verse2B' },
  { bar: 32, chord: 'Cmaj7', section: 'verse2B' },
  { bar: 33, chord: 'Dadd9', section: 'verse2B' },
  // 파이널 후렴 1 - 웅장한 스트링·보란 북 (마디 34~37, 136~152박)
  { bar: 34, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 35, chord: 'Dadd9', section: 'finalChorus' },
  { bar: 36, chord: 'Em7', section: 'finalChorus' },
  { bar: 37, chord: 'Cmaj7', section: 'finalChorus' },
  // 파이널 후렴 2 - 클라이맥스와 찬란한 회귀 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'Bm7', section: 'finalChorus' },
  { bar: 40, chord: 'Am7', section: 'finalChorus' },
  { bar: 41, chord: 'Dadd9', section: 'finalChorus' },
  // 여운 있는 숲속 엔딩 (마디 42~44, 168~180박)
  { bar: 42, chord: 'Em7', section: 'outro' },
  { bar: 43, chord: 'Dadd9', section: 'outro' },
  { bar: 44, chord: 'Gmaj7', section: 'ending' },
];

// 맑은 숲속 피리(flute) 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 도입 피리 선율 (0~8박)
  { beat: 0, duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.22 },
  { beat: 1, duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.23 },
  { beat: 2, duration: 0.9, note: 'G5', instrument: 'flute', gain: 0.24 },
  { beat: 3, duration: 0.9, note: 'A5', instrument: 'flute', gain: 0.24 },
  { beat: 4, duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.26 },
  { beat: 5, duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.28 },

  // A 파트 - 초록 숲길 테마 (8~24박)
  { beat: 8, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 9, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 10, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.27 },
  { beat: 10.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 11, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 12, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 13, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.27 },
  { beat: 14, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.29 },
  { beat: 16, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.27 },
  { beat: 17, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 18, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 18.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 19, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 20, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.27 },
  { beat: 21, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.29 },

  // A' 파트 - 요정의 샘물 테마 (24~40박)
  { beat: 24, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 25, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.3 },
  { beat: 26, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 26.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 27, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 28, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.27 },
  { beat: 29, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 32, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.3 },
  { beat: 33, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 34, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.27 },
  { beat: 34.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 35, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 36, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 37, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.27 },
  { beat: 38, duration: 1.5, note: 'F#5', instrument: 'flute', gain: 0.28 },

  // B 파트 / 브릿지 - 숲속의 속삭임 (40~56박)
  { beat: 40, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 41, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 42, duration: 0.85, note: 'E6', instrument: 'flute', gain: 0.3 },
  { beat: 43, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.29 },
  { beat: 44, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.29 },
  { beat: 45, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 48, duration: 0.85, note: 'D5', instrument: 'flute', gain: 0.27 },
  { beat: 49, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 50, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 50.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 51, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 52, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 53, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'F#5', instrument: 'flute', gain: 0.26 },

  // 후렴 1 - 햇살 비치는 숲의 춤 (56~72박)
  { beat: 56, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.32 },
  { beat: 56, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 57, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 57.5, duration: 0.45, note: 'C6', instrument: 'flute', gain: 0.29 },
  { beat: 58, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.31 },
  { beat: 59, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 60, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 61, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 61.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'F#5', instrument: 'flute', gain: 0.3 },
  { beat: 64, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.31 },
  { beat: 64, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.26 },
  { beat: 65, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 65.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 66, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 67, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.28 },
  { beat: 68, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 69, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 69.5, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 70, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.31 },

  // 후렴 2 - 정점과 회귀 (72~80박)
  { beat: 72, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.31 },
  { beat: 73, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 73.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 74, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 75, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.28 },
  { beat: 76, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.29 },
  { beat: 77, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 77.5, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.31 },

  // 신비로운 숲속 간주 - 하프·바이올린과 주고받는 피리 여백 (80~104박)
  { beat: 80, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.26 },
  { beat: 81, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.25 },
  { beat: 82, duration: 1.5, note: 'E5', instrument: 'flute', gain: 0.26 },
  { beat: 84, duration: 0.9, note: 'G5', instrument: 'flute', gain: 0.26 },
  { beat: 86, duration: 1.5, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 88, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.28 },
  { beat: 89, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 90, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 92, duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.26 },
  { beat: 94, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 96, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.28 },
  { beat: 97, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 98, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 100, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 101, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 102, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.3 },

  // 2절 A - 경쾌한 켈틱 변주 (104~120박)
  { beat: 104, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 105, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.3 },
  { beat: 106, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 106.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.27 },
  { beat: 107, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 108, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 109, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.27 },
  { beat: 110, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 112, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 113, duration: 0.85, note: 'E6', instrument: 'flute', gain: 0.31 },
  { beat: 114, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.29 },
  { beat: 114.5, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 115, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 116, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 117, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 118, duration: 1.5, note: 'B5', instrument: 'flute', gain: 0.3 },

  // 2절 B - 경쾌한 도약과 상승 (120~136박)
  { beat: 120, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.3 },
  { beat: 121, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 122, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 123, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.28 },
  { beat: 124, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 125, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 126, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.31 },
  { beat: 128, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.3 },
  { beat: 129, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 130, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 131, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 132, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 133, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 134, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.31 },
  { beat: 134, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.27 },

  // 파이널 후렴 1 - 웅장한 숲의 축제 (136~152박)
  { beat: 136, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.33 },
  { beat: 136, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.28 },
  { beat: 137, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 138, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.32 },
  { beat: 139, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 140, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 141, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 141.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 142, duration: 1.5, note: 'F#5', instrument: 'flute', gain: 0.31 },
  { beat: 144, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 144, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.27 },
  { beat: 145, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 146, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 147, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.29 },
  { beat: 148, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 149, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 149.5, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 150, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },

  // 파이널 후렴 2 - 클라이맥스와 찬란한 회귀 (152~168박)
  { beat: 152, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.33 },
  { beat: 152, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 153, duration: 0.85, note: 'E6', instrument: 'flute', gain: 0.33 },
  { beat: 154, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.32 },
  { beat: 155, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 156, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 157, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 158, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.32 },
  { beat: 160, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.31 },
  { beat: 161, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 162, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 163, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.29 },
  { beat: 164, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.3 },
  { beat: 165, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.31 },
  { beat: 166, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.33 },
  { beat: 166, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.28 },

  // 여운 있는 숲속 엔딩 (168~180박)
  { beat: 168, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 169, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.26 },
  { beat: 170, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.27 },
  { beat: 172, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.26 },
  { beat: 173, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.26 },
  { beat: 174, duration: 1.5, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 176, duration: 2.5, note: 'D6', instrument: 'flute', gain: 0.28 },
  { beat: 176, duration: 2.5, note: 'G5', instrument: 'flute', gain: 0.25 },
];

// 반주(켈틱 하프 아르페지오, 숲 스트링 패드, 서정적 바이올린, 베이스, 보란 북, 하이햇) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
  const interludeArpPattern = [0, 2, 1, 3, 2, 3, 1, 2];
  const verse2ArpPattern = [0, 2, 1, 3, 0, 2, 3, 1];

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isBridge = item.section === 'bridge';
    const isChorus = item.section === 'chorus';
    const isInterlude = item.section === 'interlude';
    const isVerse2 = item.section === 'verse2';
    const isVerse2B = item.section === 'verse2B';
    const isFinalChorus = item.section === 'finalChorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 포근한 숲 스트링 패드 (파이널 후렴은 고음 스트링 레이어 추가)
    const padGain = isFinalChorus
      ? 0.14
      : isChorus
        ? 0.11
        : isBridge || isVerse2B
          ? 0.1
          : 0.08;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding || isFinalChorus ? 3.8 : 3.7,
        note: padNote,
        instrument: 'strings',
        gain: padGain,
      });
    }
    if (isFinalChorus) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.arp[3],
        instrument: 'strings',
        gain: 0.09,
      });
    }

    // 켈틱 하프 아르페지오 (pluck)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 2.8 - idx * 0.2,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.18,
        });
      });
    } else if (isIntro || isOutro) {
      // 인트로와 아웃트로는 4분음표 간격의 잔잔한 하프 분산화음
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 1.1,
          note: chord.arp[step % chord.arp.length],
          instrument: 'pluck',
          gain: 0.17,
        });
      }
    } else if (isInterlude) {
      // 간주는 켈틱 하프가 영롱하게 반짝이며 바이올린과 대화
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[interludeArpPattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.8,
          note: arpNote,
          instrument: 'pluck',
          gain: step >= 4 ? 0.21 : 0.18,
        });
      }
    } else {
      // 본편·2절·파이널 후렴은 8분음표 켈틱 하프 아르페지오
      const currentPattern = isVerse2 || isVerse2B ? verse2ArpPattern : arpPattern;
      const arpGain = isFinalChorus ? 0.21 : isChorus ? 0.2 : isVerse2 || isVerse2B ? 0.19 : 0.17;
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[currentPattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.65,
          note: arpNote,
          instrument: 'pluck',
          gain: arpGain,
        });
      }
    }

    // 서정적 바이올린 대선율 (간주는 하프·피리와 교차 대화, 파이널 후렴은 웅장하게)
    if (isInterlude) {
      if (item.bar % 2 === 0) {
        events.push({
          beat: startBeat + 2,
          duration: 1.1,
          note: chord.violin[0],
          instrument: 'violin',
          gain: 0.16,
        });
        events.push({
          beat: startBeat + 3,
          duration: 0.95,
          note: chord.violin[1],
          instrument: 'violin',
          gain: 0.15,
        });
      } else {
        events.push({
          beat: startBeat + 0.5,
          duration: 0.95,
          note: chord.violin[0],
          instrument: 'violin',
          gain: 0.15,
        });
        events.push({
          beat: startBeat + 1.5,
          duration: 0.95,
          note: chord.arp[2],
          instrument: 'violin',
          gain: 0.16,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 1.35,
          note: chord.violin[1],
          instrument: 'violin',
          gain: 0.16,
        });
      }
    } else if (isBridge || isChorus || isVerse2B || isFinalChorus || isOutro) {
      events.push({
        beat: startBeat,
        duration: 1.9,
        note: chord.violin[0],
        instrument: 'violin',
        gain: isFinalChorus ? 0.18 : isChorus ? 0.15 : isVerse2B ? 0.13 : 0.12,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.violin[1],
        instrument: 'violin',
        gain: isFinalChorus ? 0.16 : isChorus ? 0.14 : isVerse2B ? 0.12 : 0.11,
      });
    }

    // 따뜻한 저음 베이스
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : isInterlude ? 3.2 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.33 : isChorus ? 0.3 : isInterlude ? 0.2 : 0.24,
      });
      if (!isEnding && !isInterlude) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.29 : isChorus ? 0.26 : 0.21,
        });
      }
    }

    // 부드러운 켈틱 보란 북(drum) & 은은한 하이햇(hat)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 0.45,
        note: null,
        instrument: 'drum',
        gain: 0.34,
      });
      continue;
    }

    if (!isIntro) {
      if (isInterlude) {
        // 간주는 1박에만 깊은 보란 북 여운 + 4분음표 하이햇
        events.push({
          beat: startBeat,
          duration: 0.38,
          note: null,
          instrument: 'drum',
          gain: 0.24,
        });
      } else {
        // 보란 북: 1박 깊은 울림 + 2.5박 부드러운 당김음 (2절/파이널은 경쾌·웅장한 리듬 확장)
        events.push({
          beat: startBeat,
          duration: 0.35,
          note: null,
          instrument: 'drum',
          gain: isFinalChorus ? 0.44 : isChorus ? 0.4 : isVerse2 || isVerse2B ? 0.35 : 0.32,
        });
        if (isVerse2 || isVerse2B || isFinalChorus) {
          events.push({
            beat: startBeat + 1.5,
            duration: 0.24,
            note: null,
            instrument: 'drum',
            gain: isFinalChorus ? 0.26 : 0.22,
          });
        }
        events.push({
          beat: startBeat + 2.5,
          duration: 0.28,
          note: null,
          instrument: 'drum',
          gain: isFinalChorus ? 0.33 : isChorus ? 0.3 : isVerse2 || isVerse2B ? 0.27 : 0.24,
        });
        if (isChorus || isFinalChorus) {
          events.push({
            beat: startBeat + 3.5,
            duration: 0.22,
            note: null,
            instrument: 'drum',
            gain: isFinalChorus ? 0.25 : 0.22,
          });
        }
      }

      // 은은한 하이햇 (간주·아웃트로는 4분음표, 본편·2절·후렴은 8분음표)
      const hatStep = isOutro || isInterlude ? 1 : 0.5;
      for (let offset = 0; offset < 4; offset += hatStep) {
        const isOffbeat = offset % 1 !== 0;
        const baseHatGain = isFinalChorus ? 0.09 : isInterlude ? 0.05 : 0.08;
        events.push({
          beat: startBeat + offset,
          duration: 0.06,
          note: null,
          instrument: 'hat',
          gain: isOffbeat ? Math.max(0.04, baseHatGain - 0.03) : baseHatGain,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 169개 노트, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 1 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 3 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 3, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 26.5, lane: 1 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 1 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 3, length: 1.5 },
  { beat: 32, lane: 3 },
  { beat: 33, lane: 2 },
  { beat: 34, lane: 1 },
  { beat: 34.5, lane: 2 },
  { beat: 35, lane: 3 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 0, length: 1.5 },

  // B 파트 / 브릿지 (40~56박)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 42, lane: 3 },
  { beat: 43, lane: 2 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 1, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 후렴 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 3 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 1 },
  { beat: 67, lane: 0 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 3 },
  { beat: 70, lane: 2, length: 1.5 },

  // 후렴 2 (72~80박)
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 0 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 3, length: 1.5 },

  // 신비로운 숲속 간주 (80~104박)
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 90, lane: 1, length: 1.5 },
  { beat: 92, lane: 0 },
  { beat: 94, lane: 2, length: 1.5 },
  { beat: 96, lane: 3 },
  { beat: 97, lane: 2 },
  { beat: 98, lane: 1, length: 1.5 },
  { beat: 100, lane: 1 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 3, length: 1.5 },

  // 2절 A - 경쾌한 켈틱 변주 (104~120박)
  { beat: 104, lane: 2 },
  { beat: 105, lane: 3 },
  { beat: 106, lane: 2 },
  { beat: 106.5, lane: 1 },
  { beat: 107, lane: 0 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 0 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 2 },
  { beat: 113, lane: 3 },
  { beat: 114, lane: 2 },
  { beat: 114.5, lane: 1 },
  { beat: 115, lane: 0 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 3, length: 1.5 },

  // 2절 B - 경쾌한 도약과 상승 (120~136박)
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125, lane: 2 },
  { beat: 126, lane: 3, length: 1.5 },
  { beat: 128, lane: 2 },
  { beat: 129, lane: 1 },
  { beat: 130, lane: 0 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 2 },
  { beat: 134, lane: 1, length: 1.5 },
  { beat: 134, lane: 2, length: 1.5 },

  // 파이널 후렴 1 (136~152박)
  { beat: 136, lane: 0 },
  { beat: 136, lane: 3 },
  { beat: 137, lane: 2 },
  { beat: 138, lane: 3 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 0 },
  { beat: 141, lane: 1 },
  { beat: 141.5, lane: 2 },
  { beat: 142, lane: 1, length: 1.5 },
  { beat: 144, lane: 1 },
  { beat: 144, lane: 2 },
  { beat: 145, lane: 3 },
  { beat: 146, lane: 1 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 1 },
  { beat: 149, lane: 2 },
  { beat: 149.5, lane: 3 },
  { beat: 150, lane: 2, length: 1.5 },

  // 파이널 후렴 2 (152~168박)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 0 },
  { beat: 156, lane: 1 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 1 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 166, lane: 1, length: 1.5 },
  { beat: 166, lane: 3, length: 1.5 },

  // 여운 있는 숲속 엔딩 (168~180박)
  { beat: 168, lane: 2 },
  { beat: 169, lane: 1 },
  { beat: 170, lane: 0, length: 1.5 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 174, lane: 3, length: 1.5 },
  { beat: 176, lane: 0, length: 2.5 },
  { beat: 176, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  // 5음 -> 3음 -> 7음 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'B4';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑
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
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : ev.duration,
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.35),
      };
    } else if (candidates.length > 0) {
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 마디 코드 화음 배정
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.28) * 1.2),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : 0.6,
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

export const forestFlute = {
  id: 'forest-flute',
  title: '숲속의 피리',
  subtitle: 'Forest Flute',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#86efac',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
