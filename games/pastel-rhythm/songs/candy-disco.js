// 캔디 디스코 - 반짝이는 미러볼 아래 리듬을 타는 펑키 디스코 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 126;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'pluck';

// 코드 진행별 구성음 정의 (G 메이저 펑키 디스코 계열)
const CHORDS = {
  Cmaj7: {
    bass: 'C2',
    bassOct: 'C3',
    pad: ['C3', 'E3', 'G3', 'B3'],
    strings: ['E4', 'G4', 'B4'],
    arp: ['C5', 'E5', 'G5', 'B5'],
  },
  D7: {
    bass: 'D2',
    bassOct: 'D3',
    pad: ['D3', 'F#3', 'A3', 'C4'],
    strings: ['F#4', 'A4', 'C5'],
    arp: ['D5', 'F#5', 'A5', 'C6'],
  },
  D6: {
    bass: 'D2',
    bassOct: 'D3',
    pad: ['D3', 'F#3', 'A3', 'B3'],
    strings: ['F#4', 'A4', 'B4'],
    arp: ['D5', 'F#5', 'A5', 'B5'],
  },
  Bm7: {
    bass: 'B1',
    bassOct: 'B2',
    pad: ['B2', 'D3', 'F#3', 'A3'],
    strings: ['D4', 'F#4', 'A4'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
  },
  Em7: {
    bass: 'E2',
    bassOct: 'E3',
    pad: ['E3', 'G3', 'B3', 'D4'],
    strings: ['G4', 'B4', 'D5'],
    arp: ['E5', 'G5', 'B5', 'D6'],
  },
  Am7: {
    bass: 'A1',
    bassOct: 'A2',
    pad: ['A2', 'C3', 'E3', 'G3'],
    strings: ['C4', 'E4', 'G4'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  Gmaj7: {
    bass: 'G1',
    bassOct: 'G2',
    pad: ['G2', 'B2', 'D3', 'F#3'],
    strings: ['B4', 'D5', 'F#5'],
    arp: ['G4', 'B4', 'D5', 'F#5'],
  },
};

// 마디별 코드 진행 (총 54마디 = 216박, 약 102.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Cmaj7', section: 'intro' },
  { bar: 1, chord: 'D7', section: 'intro' },
  // 1절 벌스 A (마디 2~5, 8~24박)
  { bar: 2, chord: 'Gmaj7', section: 'verseA' },
  { bar: 3, chord: 'Em7', section: 'verseA' },
  { bar: 4, chord: 'Cmaj7', section: 'verseA' },
  { bar: 5, chord: 'D7', section: 'verseA' },
  // 1절 벌스 B (마디 6~9, 24~40박)
  { bar: 6, chord: 'Bm7', section: 'verseB' },
  { bar: 7, chord: 'Em7', section: 'verseB' },
  { bar: 8, chord: 'Am7', section: 'verseB' },
  { bar: 9, chord: 'D7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Cmaj7', section: 'pre' },
  { bar: 11, chord: 'D6', section: 'pre' },
  { bar: 12, chord: 'Bm7', section: 'pre' },
  { bar: 13, chord: 'Em7', section: 'pre' },
  // 1절 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Cmaj7', section: 'chorus' },
  { bar: 15, chord: 'D7', section: 'chorus' },
  { bar: 16, chord: 'Bm7', section: 'chorus' },
  { bar: 17, chord: 'Em7', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Am7', section: 'chorus' },
  { bar: 19, chord: 'D7', section: 'chorus' },
  { bar: 20, chord: 'Gmaj7', section: 'chorus' },
  { bar: 21, chord: 'Em7', section: 'chorus' },
  // 간주: 펑키 디스코 베이스·스트링·벨 댄스 브레이크 1부 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Cmaj7', section: 'danceBreak' },
  { bar: 23, chord: 'D7', section: 'danceBreak' },
  { bar: 24, chord: 'Bm7', section: 'danceBreak' },
  { bar: 25, chord: 'Em7', section: 'danceBreak' },
  // 간주: 펑키 디스코 베이스·스트링·벨 댄스 브레이크 2부 (마디 26~29, 104~120박)
  { bar: 26, chord: 'Am7', section: 'danceBreak2' },
  { bar: 27, chord: 'D7', section: 'danceBreak2' },
  { bar: 28, chord: 'Gmaj7', section: 'danceBreak2' },
  { bar: 29, chord: 'D7', section: 'danceBreak2' },
  // 2절 펑키 변주 A (마디 30~33, 120~136박)
  { bar: 30, chord: 'Gmaj7', section: 'verse2A' },
  { bar: 31, chord: 'Em7', section: 'verse2A' },
  { bar: 32, chord: 'Cmaj7', section: 'verse2A' },
  { bar: 33, chord: 'D7', section: 'verse2A' },
  // 2절 펑키 변주 B (마디 34~37, 136~152박)
  { bar: 34, chord: 'Bm7', section: 'verse2B' },
  { bar: 35, chord: 'Em7', section: 'verse2B' },
  { bar: 36, chord: 'Am7', section: 'verse2B' },
  { bar: 37, chord: 'D7', section: 'verse2B' },
  // 빌드업 프리코러스 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Cmaj7', section: 'buildupPre' },
  { bar: 39, chord: 'D6', section: 'buildupPre' },
  { bar: 40, chord: 'Bm7', section: 'buildupPre' },
  { bar: 41, chord: 'Em7', section: 'buildupPre' },
  // 화려한 미러볼 파이널 디스코 코러스 1 (마디 42~45, 168~184박)
  { bar: 42, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'D7', section: 'finalChorus' },
  { bar: 44, chord: 'Bm7', section: 'finalChorus' },
  { bar: 45, chord: 'Em7', section: 'finalChorus' },
  // 화려한 미러볼 파이널 디스코 코러스 2 (마디 46~49, 184~200박)
  { bar: 46, chord: 'Am7', section: 'finalChorus' },
  { bar: 47, chord: 'D7', section: 'finalChorus' },
  { bar: 48, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 49, chord: 'Em7', section: 'finalChorus' },
  // 신나는 펑키 피날레 아웃트로 및 엔딩 (마디 50~53, 200~216박)
  { bar: 50, chord: 'Cmaj7', section: 'outro' },
  { bar: 51, chord: 'D7', section: 'outro' },
  { bar: 52, chord: 'Am7', section: 'outro' },
  { bar: 53, chord: 'Gmaj7', section: 'ending' },
];

// 펑키 신스 플럭 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 미러볼 리프 (0~8박)
  { beat: 0, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.22 },
  { beat: 0.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.24 },
  { beat: 2, duration: 1.0, note: 'B5', instrument: 'pluck', gain: 0.24 },
  { beat: 4, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.25 },
  { beat: 5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.25 },
  { beat: 5.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.28 },

  // 1절 벌스 A (8~24박)
  { beat: 8, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.27 },
  { beat: 9.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.27 },
  { beat: 10, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 11, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.28 },
  { beat: 12, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 13, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.27 },
  { beat: 13.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.27 },
  { beat: 14, duration: 1.5, note: 'E5', instrument: 'pluck', gain: 0.29 },
  { beat: 16, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.27 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 18, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 19, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.27 },
  { beat: 20, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 21, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.27 },
  { beat: 21.5, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'D5', instrument: 'pluck', gain: 0.29 },

  // 1절 벌스 B (24~40박)
  { beat: 24, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 24.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 25, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 26, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'F#5', instrument: 'pluck', gain: 0.27 },
  { beat: 28, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 29, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 29.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 30, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 32, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 32.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 33, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 34, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 36, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 36.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 37, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 37.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.3 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 41, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 41.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 42, duration: 1.5, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 44, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 45, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 45.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'F#5', instrument: 'pluck', gain: 0.29 },
  { beat: 48, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 49, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 50, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.3 },
  { beat: 51, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 52, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 52.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 53, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 54, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.31 },
  { beat: 54, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.26 },

  // 1절 코러스 1 (56~72박) - 메인 디스코 후크
  { beat: 56, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 56, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.26 },
  { beat: 57, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 57.5, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 58, duration: 0.75, note: 'G6', instrument: 'pluck', gain: 0.31 },
  { beat: 59, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.29 },
  { beat: 60, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.28 },
  { beat: 61.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 62, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.3 },
  { beat: 64, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 64, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.25 },
  { beat: 65, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 65.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 66, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 67, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 68, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 69, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.28 },
  { beat: 69.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 70, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.3 },

  // 1절 코러스 2 (72~88박) - 클라이맥스
  { beat: 72, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.31 },
  { beat: 72, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.25 },
  { beat: 73, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 73.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 74, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 75, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 76, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 77, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 80, duration: 0.75, note: 'G6', instrument: 'pluck', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.26 },
  { beat: 81, duration: 0.5, note: 'F#6', instrument: 'pluck', gain: 0.3 },
  { beat: 81.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 82, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 84, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 85, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 85.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.3 },

  // 간주: 펑키 디스코 댄스 브레이크 1부 (88~104박)
  { beat: 88, duration: 0.75, note: 'E5', instrument: 'pluck', gain: 0.29 },
  { beat: 89.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 90, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 92, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 93.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 94, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 96, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 96, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.25 },
  { beat: 97.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 98, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 100, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 101.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 102, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.3 },

  // 간주: 펑키 디스코 댄스 브레이크 2부 (104~120박) - 베이스·스트링·벨 콜앤리스폰스
  { beat: 104, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.31 },
  { beat: 104, duration: 0.75, note: 'E5', instrument: 'pluck', gain: 0.25 },
  { beat: 105.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 106, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.3 },
  { beat: 108, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.29 },
  { beat: 109, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 109.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 112, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 113.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 114, duration: 1.5, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 116, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 117.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 118, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.3 },

  // 2절 펑키 변주 A (120~136박) - 싱코페이션 리듬
  { beat: 120, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 121, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 121.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 122, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.29 },
  { beat: 124, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 125, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 125.5, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 126, duration: 1.5, note: 'E5', instrument: 'pluck', gain: 0.29 },
  { beat: 128, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.29 },
  { beat: 129, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 129.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 130, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 131, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 132, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 133.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 134, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.3 },

  // 2절 펑키 변주 B (136~152박) - 경쾌한 업비트 변주
  { beat: 136, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 136.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 137, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.3 },
  { beat: 138, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.29 },
  { beat: 139, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 140, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.29 },
  { beat: 141, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 141.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 142, duration: 1.5, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 144, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 145, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 145.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 146, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 148, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 149.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 150, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.31 },

  // 빌드업 프리코러스 (152~168박)
  { beat: 152, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.29 },
  { beat: 153, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 153.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 154, duration: 1.5, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 156, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 157, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 157.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 158, duration: 1.5, note: 'F#5', instrument: 'pluck', gain: 0.3 },
  { beat: 160, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 161, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 162, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 163, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 164, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 164.5, duration: 0.5, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 165, duration: 0.75, note: 'G6', instrument: 'pluck', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.27 },

  // 화려한 미러볼 파이널 디스코 코러스 1 (168~184박)
  { beat: 168, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.33 },
  { beat: 168, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.27 },
  { beat: 169, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 169.5, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 170, duration: 0.75, note: 'G6', instrument: 'pluck', gain: 0.32 },
  { beat: 171, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.3 },
  { beat: 172, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 173, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 173.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.31 },
  { beat: 176, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.32 },
  { beat: 176, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.26 },
  { beat: 177, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 177.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 178, duration: 0.75, note: 'F#6', instrument: 'pluck', gain: 0.32 },
  { beat: 179, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 180, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 181.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 182, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.31 },

  // 화려한 미러볼 파이널 디스코 코러스 2 (184~200박) - 최고조 클라이맥스
  { beat: 184, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.32 },
  { beat: 184, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 185, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 185.5, duration: 0.5, note: 'C6', instrument: 'pluck', gain: 0.31 },
  { beat: 186, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 187, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 188, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 189, duration: 0.5, note: 'E6', instrument: 'pluck', gain: 0.31 },
  { beat: 189.5, duration: 0.5, note: 'F#6', instrument: 'pluck', gain: 0.32 },
  { beat: 190, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.32 },
  { beat: 192, duration: 0.75, note: 'G6', instrument: 'pluck', gain: 0.33 },
  { beat: 192, duration: 0.75, note: 'B5', instrument: 'pluck', gain: 0.27 },
  { beat: 193, duration: 0.5, note: 'F#6', instrument: 'pluck', gain: 0.31 },
  { beat: 193.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 194, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.31 },
  { beat: 196, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 197, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 197.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.29 },
  { beat: 198, duration: 1.5, note: 'G5', instrument: 'pluck', gain: 0.31 },

  // 신나는 펑키 피날레 아웃트로 및 엔딩 (200~216박)
  { beat: 200, duration: 0.75, note: 'E6', instrument: 'pluck', gain: 0.32 },
  { beat: 200, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 201.5, duration: 0.5, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 202, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.31 },
  { beat: 204, duration: 0.75, note: 'D6', instrument: 'pluck', gain: 0.3 },
  { beat: 205, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.29 },
  { beat: 206, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.3 },
  { beat: 208, duration: 0.75, note: 'C6', instrument: 'pluck', gain: 0.3 },
  { beat: 209, duration: 0.75, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 210, duration: 1.5, note: 'D6', instrument: 'pluck', gain: 0.31 },
  { beat: 212, duration: 2.5, note: 'G6', instrument: 'pluck', gain: 0.33 },
  { beat: 212, duration: 2.5, note: 'B5', instrument: 'pluck', gain: 0.27 },
];

// 반주(포온더플로어 킥, 옥타브 디스코 베이스, 스트링 스웰, 펑키 이피아노, 드럼, 미러볼 벨) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre' || item.section === 'buildupPre';
    const isBuildupPre = item.section === 'buildupPre';
    const isChorus = item.section === 'chorus' || item.section === 'finalChorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isDanceBreak = item.section === 'danceBreak' || item.section === 'danceBreak2';
    const isDanceBreak2 = item.section === 'danceBreak2';
    const isVerse2 = item.section === 'verse2A' || item.section === 'verse2B';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 펑키 일렉피아노 코드 컴핑
    for (const padNote of chord.pad) {
      if (isEnding) {
        events.push({
          beat: startBeat,
          duration: 3.8,
          note: padNote,
          instrument: 'epiano',
          gain: 0.13,
        });
      } else if (isIntro) {
        events.push({
          beat: startBeat,
          duration: 1.4,
          note: padNote,
          instrument: 'epiano',
          gain: 0.09,
        });
      } else {
        const epGain = isFinalChorus ? 0.12 : isChorus || isDanceBreak ? 0.11 : 0.09;
        events.push({
          beat: startBeat + 0.5,
          duration: 0.45,
          note: padNote,
          instrument: 'epiano',
          gain: epGain,
        });
        events.push({
          beat: startBeat + 2.0,
          duration: 0.45,
          note: padNote,
          instrument: 'epiano',
          gain: epGain - 0.01,
        });
        events.push({
          beat: startBeat + 3.5,
          duration: 0.4,
          note: padNote,
          instrument: 'epiano',
          gain: epGain - 0.01,
        });
      }
    }

    // 화려한 디스코 스트링 스웰 (프리코러스, 코러스, 댄스 브레이크, 아웃트로, 엔딩)
    if (isPre || isChorus || isDanceBreak || isOutro || isEnding) {
      const strGain = isFinalChorus ? 0.12 : isChorus || isDanceBreak2 ? 0.11 : 0.085;
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.6,
          note: strNote,
          instrument: 'strings',
          gain: strGain,
        });
      }
    }

    // 미러볼 반짝임 벨 아르페지오 장식
    if (isEnding) {
      events.push({
        beat: startBeat + 0.5,
        duration: 0.5,
        note: chord.arp[1],
        instrument: 'bell',
        gain: 0.12,
      });
      events.push({
        beat: startBeat + 1.0,
        duration: 0.5,
        note: chord.arp[2],
        instrument: 'bell',
        gain: 0.13,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 1.2,
        note: chord.arp[3],
        instrument: 'bell',
        gain: 0.14,
      });
    } else if (isFinalChorus || isDanceBreak2) {
      // 파이널 코러스 및 댄스 브레이크 2부: 화려한 4박 미러볼 벨 아르페지오
      const bellGain = isFinalChorus ? 0.13 : 0.12;
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step + 0.5,
          duration: 0.42,
          note: chord.arp[step % chord.arp.length],
          instrument: 'bell',
          gain: bellGain,
        });
      }
    } else if (isIntro || isChorus || isDanceBreak || isOutro || isBuildupPre) {
      const bellGain = isChorus ? 0.12 : 0.1;
      events.push({
        beat: startBeat + 0.5,
        duration: 0.45,
        note: chord.arp[2],
        instrument: 'bell',
        gain: bellGain,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.45,
        note: chord.arp[3],
        instrument: 'bell',
        gain: bellGain,
      });
    } else if (item.section === 'verse2B') {
      // 2절 후반 가벼운 미러볼 벨 포인트
      events.push({
        beat: startBeat + 2.5,
        duration: 0.4,
        note: chord.arp[2],
        instrument: 'bell',
        gain: 0.09,
      });
    }

    // 펑키 옥타브 디스코 베이스
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: chord.bassOct,
        instrument: 'bass',
        gain: 0.35,
      });
    } else if (!isIntro) {
      const bassGain = isFinalChorus || isDanceBreak2 ? 0.36 : isChorus || isDanceBreak ? 0.34 : isVerse2 ? 0.3 : 0.28;
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.4,
          note: chord.bass,
          instrument: 'bass',
          gain: bassGain,
        });
        events.push({
          beat: startBeat + step + 0.5,
          duration: 0.38,
          note: chord.bassOct,
          instrument: 'bass',
          gain: bassGain * 0.9,
        });
      }
      // 댄스 브레이크 2부에서 펑키 16분 고스트 베이스 추가
      if (isDanceBreak2) {
        events.push({
          beat: startBeat + 1.75,
          duration: 0.2,
          note: chord.bass,
          instrument: 'bass',
          gain: bassGain * 0.78,
        });
        events.push({
          beat: startBeat + 3.75,
          duration: 0.2,
          note: chord.bassOct,
          instrument: 'bass',
          gain: bassGain * 0.82,
        });
      }
    } else if (item.bar === 1) {
      // 인트로 두 번째 마디에서 베이스 워밍업 진입
      events.push({
        beat: startBeat,
        duration: 0.4,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.24,
      });
      events.push({
        beat: startBeat + 2,
        duration: 0.4,
        note: chord.bassOct,
        instrument: 'bass',
        gain: 0.24,
      });
    }

    // 엔딩 마디 드럼 정리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.54 });
      continue;
    }

    // 신나는 포온더플로어 4비트 킥 (매 정박 0, 1, 2, 3)
    const kickGain = isIntro ? 0.42 : isFinalChorus ? 0.58 : isChorus || isDanceBreak ? 0.55 : 0.5;
    for (let step = 0; step < 4; step += 1) {
      events.push({
        beat: startBeat + step,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: kickGain,
      });
    }

    // 디스코 스네어 (빌드업 피크 마디 41은 스네어 롤, 그 외 2·4박 기본 스네어)
    if (item.bar === 41) {
      const rollBeats = [0, 1, 2, 2.5, 3, 3.5];
      for (let i = 0; i < rollBeats.length; i += 1) {
        events.push({
          beat: startBeat + rollBeats[i],
          duration: 0.16,
          note: null,
          instrument: 'snare',
          gain: 0.26 + i * 0.02,
        });
      }
    } else if (!(isIntro && item.bar === 0)) {
      const snareGain = isFinalChorus ? 0.36 : isChorus || isDanceBreak ? 0.33 : 0.28;
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: snareGain });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: snareGain + 0.02 });
      // 아웃트로 마지막 마디(마디 52)에서 엔딩 연결 스네어 필인
      if (item.bar === 52) {
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.34 });
      }
    }

    // 오픈/클로즈 느낌 8분·16분 디스코 하이햇
    for (let step = 0; step < 4; step += 1) {
      // 정박 클로즈 하이햇
      events.push({
        beat: startBeat + step,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: 0.1,
      });
      // 오프비트 오픈 느낌 하이햇
      events.push({
        beat: startBeat + step + 0.5,
        duration: 0.16,
        note: null,
        instrument: 'hat',
        gain: isFinalChorus ? 0.19 : isChorus || isDanceBreak ? 0.17 : 0.14,
      });
      // 코러스, 댄스 브레이크, 빌드업 후반에서 16분음표 그루브 하이햇 추가
      if ((isChorus || isDanceBreak || isBuildupPre) && (step === 1 || step === 3)) {
        events.push({
          beat: startBeat + step + 0.75,
          duration: 0.05,
          note: null,
          instrument: 'hat',
          gain: 0.09,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 222개 노트, 보통 Lv.3 밀도 유지, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // 1절 벌스 A (8~24박)
  { beat: 8, lane: 0 },
  { beat: 9, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 2 },
  { beat: 13.5, lane: 3 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 21.5, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // 1절 벌스 B (24~40박)
  { beat: 24, lane: 1 },
  { beat: 24.5, lane: 2 },
  { beat: 25, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 1 },
  { beat: 29.5, lane: 2 },
  { beat: 30, lane: 3, length: 1.5 },
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 1 },
  { beat: 33, lane: 0 },
  { beat: 34, lane: 1 },
  { beat: 36, lane: 3 },
  { beat: 36.5, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 37.5, lane: 2 },
  { beat: 38, lane: 3, length: 1.5 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 41.5, lane: 2 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 1, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 2 },
  { beat: 52.5, lane: 3 },
  { beat: 53, lane: 1 },
  { beat: 54, lane: 0, length: 1.5 },
  { beat: 54, lane: 3, length: 1.5 },

  // 1절 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 1 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 2, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 3 },
  { beat: 68, lane: 2 },
  { beat: 69, lane: 1 },
  { beat: 69.5, lane: 2 },
  { beat: 70, lane: 3, length: 1.5 },

  // 1절 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 1, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 3 },
  { beat: 85.5, lane: 2 },
  { beat: 86, lane: 1, length: 1.5 },

  // 간주: 펑키 디스코 댄스 브레이크 1부 (88~104박)
  { beat: 88, lane: 0 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 3, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93.5, lane: 2 },
  { beat: 94, lane: 0, length: 1.5 },
  { beat: 96, lane: 0 },
  { beat: 96, lane: 3 },
  { beat: 97.5, lane: 2 },
  { beat: 98, lane: 1, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 1 },
  { beat: 102, lane: 3, length: 1.5 },

  // 간주: 펑키 디스코 댄스 브레이크 2부 (104~120박)
  { beat: 104, lane: 1 },
  { beat: 104, lane: 2 },
  { beat: 105.5, lane: 0 },
  { beat: 106, lane: 3, length: 1.5 },
  { beat: 108, lane: 0 },
  { beat: 109, lane: 1 },
  { beat: 109.5, lane: 2 },
  { beat: 110, lane: 3, length: 1.5 },
  { beat: 112, lane: 2 },
  { beat: 113.5, lane: 1 },
  { beat: 114, lane: 0, length: 1.5 },
  { beat: 116, lane: 1 },
  { beat: 117.5, lane: 3 },
  { beat: 118, lane: 2, length: 1.5 },

  // 2절 펑키 변주 A (120~136박)
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 121.5, lane: 1 },
  { beat: 122, lane: 0, length: 1.5 },
  { beat: 124, lane: 2 },
  { beat: 125, lane: 1 },
  { beat: 125.5, lane: 0 },
  { beat: 126, lane: 1, length: 1.5 },
  { beat: 128, lane: 0 },
  { beat: 129, lane: 2 },
  { beat: 129.5, lane: 3 },
  { beat: 130, lane: 2 },
  { beat: 131, lane: 1 },
  { beat: 132, lane: 0 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 3, length: 1.5 },

  // 2절 펑키 변주 B (136~152박)
  { beat: 136, lane: 1 },
  { beat: 136.5, lane: 2 },
  { beat: 137, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 1 },
  { beat: 141, lane: 2 },
  { beat: 141.5, lane: 3 },
  { beat: 142, lane: 2, length: 1.5 },
  { beat: 144, lane: 3 },
  { beat: 145, lane: 2 },
  { beat: 145.5, lane: 1 },
  { beat: 146, lane: 0, length: 1.5 },
  { beat: 148, lane: 1 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 3, length: 1.5 },

  // 빌드업 프리코러스 (152~168박)
  { beat: 152, lane: 0 },
  { beat: 153, lane: 1 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 3, length: 1.5 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 0 },
  { beat: 158, lane: 1, length: 1.5 },
  { beat: 160, lane: 0 },
  { beat: 161, lane: 1 },
  { beat: 162, lane: 2 },
  { beat: 163, lane: 3 },
  { beat: 164, lane: 1 },
  { beat: 164.5, lane: 2 },
  { beat: 165, lane: 3 },
  { beat: 166, lane: 0, length: 1.5 },
  { beat: 166, lane: 3, length: 1.5 },

  // 화려한 미러볼 파이널 디스코 코러스 1 (168~184박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 1 },
  { beat: 170, lane: 2 },
  { beat: 171, lane: 3 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174, lane: 2, length: 1.5 },
  { beat: 176, lane: 1 },
  { beat: 176, lane: 2 },
  { beat: 177, lane: 0 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 2 },
  { beat: 179, lane: 3 },
  { beat: 180, lane: 2 },
  { beat: 181.5, lane: 1 },
  { beat: 182, lane: 3, length: 1.5 },

  // 화려한 미러볼 파이널 디스코 코러스 2 (184~200박)
  { beat: 184, lane: 0 },
  { beat: 184, lane: 2 },
  { beat: 185, lane: 1 },
  { beat: 185.5, lane: 2 },
  { beat: 186, lane: 3 },
  { beat: 187, lane: 1 },
  { beat: 188, lane: 2 },
  { beat: 189, lane: 3 },
  { beat: 189.5, lane: 2 },
  { beat: 190, lane: 1, length: 1.5 },
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 193, lane: 2 },
  { beat: 193.5, lane: 1 },
  { beat: 194, lane: 0, length: 1.5 },
  { beat: 196, lane: 2 },
  { beat: 197, lane: 3 },
  { beat: 197.5, lane: 2 },
  { beat: 198, lane: 1, length: 1.5 },

  // 신나는 펑키 피날레 아웃트로 및 엔딩 (200~215박)
  { beat: 200, lane: 0 },
  { beat: 200, lane: 3 },
  { beat: 201.5, lane: 2 },
  { beat: 202, lane: 1, length: 1.5 },
  { beat: 204, lane: 0 },
  { beat: 205, lane: 1 },
  { beat: 206, lane: 2, length: 1.5 },
  { beat: 208, lane: 1 },
  { beat: 209, lane: 2 },
  { beat: 210, lane: 3, length: 1.5 },
  { beat: 212, lane: 0, length: 2.5 },
  { beat: 212, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'B5';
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

export const candyDisco = {
  id: 'candy-disco',
  title: '캔디 디스코',
  subtitle: 'Candy Disco',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#f472b6',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
