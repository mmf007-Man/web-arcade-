// 파스텔 브리즈 - 밝고 경쾌한 파스텔 캐주얼 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 118;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'bell';

// 코드 진행별 구성음 정의 (C 메이저 / F 메이저 계열)
const CHORDS = {
  Fmaj7: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  G6: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'E4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  G7: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'F4'], arp: ['G4', 'B4', 'D5', 'F5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Dm7: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'] },
};

// 마디별 코드 진행 (총 51마디 = 204박, 약 103.7초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'G6', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Em7', section: 'verseA' },
  { bar: 5, chord: 'Am7', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Dm7', section: 'verseB' },
  { bar: 7, chord: 'G7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cmaj7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Fmaj7', section: 'pre' },
  { bar: 11, chord: 'G6', section: 'pre' },
  { bar: 12, chord: 'Em7', section: 'pre' },
  { bar: 13, chord: 'Am7', section: 'pre' },
  // 1절 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Dm7', section: 'chorus' },
  { bar: 19, chord: 'G7', section: 'chorus' },
  { bar: 20, chord: 'Cmaj7', section: 'chorus' },
  { bar: 21, chord: 'Am7', section: 'chorus' },
  // 파스텔 간주 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Fmaj7', section: 'interlude' },
  { bar: 23, chord: 'G6', section: 'interlude' },
  { bar: 24, chord: 'Em7', section: 'interlude' },
  { bar: 25, chord: 'Am7', section: 'interlude' },
  // 2절 A 파트 - 경쾌한 8분음표 변주 (마디 26~29, 104~120박)
  { bar: 26, chord: 'Fmaj7', section: 'verse2A' },
  { bar: 27, chord: 'G7', section: 'verse2A' },
  { bar: 28, chord: 'Em7', section: 'verse2A' },
  { bar: 29, chord: 'Am7', section: 'verse2A' },
  // 2절 A' 파트 (마디 30~33, 120~136박)
  { bar: 30, chord: 'Dm7', section: 'verse2B' },
  { bar: 31, chord: 'G7', section: 'verse2B' },
  { bar: 32, chord: 'Cmaj7', section: 'verse2B' },
  { bar: 33, chord: 'Cmaj7', section: 'verse2B' },
  // 2절 프리코러스 (마디 34~37, 136~152박)
  { bar: 34, chord: 'Fmaj7', section: 'pre2' },
  { bar: 35, chord: 'G6', section: 'pre2' },
  { bar: 36, chord: 'Em7', section: 'pre2' },
  { bar: 37, chord: 'Am7', section: 'pre2' },
  // 파이널 코러스 1 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'G7', section: 'finalChorus' },
  { bar: 40, chord: 'Em7', section: 'finalChorus' },
  { bar: 41, chord: 'Am7', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 42~45, 168~184박)
  { bar: 42, chord: 'Dm7', section: 'finalChorus' },
  { bar: 43, chord: 'G7', section: 'finalChorus' },
  { bar: 44, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 45, chord: 'Am7', section: 'finalChorus' },
  // 여운 있는 파스텔 엔딩 (마디 46~50, 184~204박)
  { bar: 46, chord: 'Fmaj7', section: 'outro' },
  { bar: 47, chord: 'G6', section: 'outro' },
  { bar: 48, chord: 'Dm7', section: 'outroSoft' },
  { bar: 49, chord: 'G6', section: 'outroSoft' },
  { bar: 50, chord: 'Cmaj7', section: 'ending' },
];

// 오르골/일렉피아노/플루트 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 오르골 아르페지오 (0~8박)
  { beat: 0, duration: 0.5, note: 'C5', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.2 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 1.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.2 },
  { beat: 2, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 4, duration: 0.5, note: 'D5', instrument: 'bell', gain: 0.2 },
  { beat: 4.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.22 },
  { beat: 5.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.2 },
  { beat: 6, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.24 },

  // 1절 A 파트 (8~24박)
  { beat: 8, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 9, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 10, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 10.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 11, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 12, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 16, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 18.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 20, duration: 1.0, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 21, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.28 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 26, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 28, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 29, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 32, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 33.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 34, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.3 },
  { beat: 36, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 36.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 37, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 37.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.24 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 41, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 41.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 42, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 44, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 45, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 45.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 46, duration: 1.5, note: 'D5', instrument: 'bell', gain: 0.26 },
  { beat: 48, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 51, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.28 },

  // 1절 코러스 1 (56~72박) - 메인 후크
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 56, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.24 },
  { beat: 57, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 57.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 58, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 60, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 61, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 61.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 64, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 64, duration: 0.75, note: 'B4', instrument: 'epiano', gain: 0.22 },
  { beat: 65, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 66, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 67, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 68, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 69, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 69.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 70, duration: 1.5, note: 'C5', instrument: 'bell', gain: 0.28 },

  // 1절 코러스 2 (72~88박) - 클라이맥스
  { beat: 72, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.28 },
  { beat: 72, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.22 },
  { beat: 73, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 73.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 74, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 75, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 77, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 77.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.3 },
  { beat: 80, duration: 1.0, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 80, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.24 },
  { beat: 81, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 81.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 82, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 84, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 85, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.28 },

  // 파스텔 간주 (88~104박) - 포근한 플루트·벨 교차 멜로디
  { beat: 88, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.25 },
  { beat: 89, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 90, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 91.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 92, duration: 1.0, note: 'D5', instrument: 'bell', gain: 0.25 },
  { beat: 93, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.24 },
  { beat: 94, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 95.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.16 },
  { beat: 96, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 97, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.25 },
  { beat: 98, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 99.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.16 },
  { beat: 100, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 101, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 102, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 103.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.16 },

  // 2절 A 파트 (104~120박) - 경쾌한 8분음표 변주
  { beat: 104, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 104.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 105, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 106, duration: 0.5, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 106.5, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 107, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 108, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 109, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 112, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 112.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 113, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 114, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 114.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 115, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 116, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 117, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 118, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.28 },

  // 2절 A' 파트 (120~136박)
  { beat: 120, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 120.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 121, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 122, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 123, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 124, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 125, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 126, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 128, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 129, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 129.5, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 130, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 132, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.24 },
  { beat: 132.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 133, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 133.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 134, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.28 },

  // 2절 프리코러스 (136~152박)
  { beat: 136, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 137, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 137.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 138, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 140, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 141, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 141.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 142, duration: 1.5, note: 'D5', instrument: 'bell', gain: 0.28 },
  { beat: 144, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 145, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 146, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.32 },
  { beat: 147, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 148, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 149, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.32 },
  { beat: 150, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.3 },

  // 파이널 코러스 1 (152~168박)
  { beat: 152, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 152, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.26 },
  { beat: 153, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 153.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 154, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 155, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 156, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 157, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 157.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 158, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 160, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.3 },
  { beat: 160, duration: 0.75, note: 'B4', instrument: 'epiano', gain: 0.24 },
  { beat: 161, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 161.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 162, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 163, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 164, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 165, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 165.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 166, duration: 1.5, note: 'C5', instrument: 'bell', gain: 0.3 },

  // 파이널 코러스 2 (168~184박) - 그랜드 피날레
  { beat: 168, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.3 },
  { beat: 168, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.24 },
  { beat: 169, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 169.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 170, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 171, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 172, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 173, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 173.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 176, duration: 1.0, note: 'C6', instrument: 'bell', gain: 0.34 },
  { beat: 176, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 177, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 177.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 178, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.3 },
  { beat: 180, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 180, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.24 },
  { beat: 181, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 182, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.3 },

  // 여운 있는 파스텔 엔딩 (184~204박)
  { beat: 184, duration: 1.0, note: 'F5', instrument: 'bell', gain: 0.25 },
  { beat: 185, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.25 },
  { beat: 186, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 188, duration: 1.0, note: 'D5', instrument: 'bell', gain: 0.24 },
  { beat: 189, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 190, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.24 },
  { beat: 192, duration: 1.5, note: 'A5', instrument: 'bell', gain: 0.23 },
  { beat: 194, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.23 },
  { beat: 196, duration: 1.5, note: 'D5', instrument: 'bell', gain: 0.23 },
  { beat: 198, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.24 },
  { beat: 200, duration: 3.5, note: 'C6', instrument: 'bell', gain: 0.26 },
  { beat: 200, duration: 3.5, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 200.5, duration: 3.0, note: 'G5', instrument: 'bell', gain: 0.18 },
  { beat: 201, duration: 2.5, note: 'C5', instrument: 'bell', gain: 0.18 },
  { beat: 201.5, duration: 2.2, note: 'E5', instrument: 'flute', gain: 0.14 },
];

// 반주(코드 패드, 스트링, 플루트, 베이스, 로파이 드럼) 및 미매핑 장식 멜로디 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isEnding = sec === 'ending';
    const isIntro = sec === 'intro';
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isInterlude = sec === 'interlude';
    const isVerse2 = sec === 'verse2A' || sec === 'verse2B';
    const isPre2 = sec === 'pre2';
    const isOutro = sec === 'outro' || sec === 'outroSoft';
    const isOutroSoft = sec === 'outroSoft';

    // 일렉피아노 코드 패드
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 2.0,
        note: padNote,
        instrument: 'epiano',
        gain: isFinalChorus ? 0.14 : (isChorus ? 0.13 : 0.1),
      });
      if (!isEnding && !isIntro && !isOutroSoft) {
        events.push({
          beat: startBeat + 2.5,
          duration: 1.3,
          note: padNote,
          instrument: 'epiano',
          gain: isFinalChorus ? 0.11 : (isChorus ? 0.1 : 0.08),
        });
      }
    }

    // 간주: 포근한 일렉피아노 아르페지오 + 부드러운 스트링 패드 + 플루트
    if (isInterlude) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + 0.5 + idx * 0.5,
          duration: 0.6,
          note: arpNote,
          instrument: 'epiano',
          gain: 0.09,
        });
      });
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[0],
        instrument: 'strings',
        gain: 0.09,
      });
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[2],
        instrument: 'strings',
        gain: 0.09,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.4,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.13,
      });
    }

    // 2절 A/A': 짝수 마디 끝부분 가벼운 플루트 응답음
    if (isVerse2 && item.bar % 2 === 1) {
      events.push({
        beat: startBeat + 2.5,
        duration: 1.2,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.12,
      });
    }

    // 2절 프리코러스: 스트링 스웰
    if (isPre2) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[0],
        instrument: 'strings',
        gain: 0.1,
      });
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[2],
        instrument: 'strings',
        gain: 0.1,
      });
    }

    // 파이널 코러스: 풍성한 풀 스트링 패드 + 플루트 상성부 대선율
    if (isFinalChorus) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: 3.8,
          note: padNote,
          instrument: 'strings',
          gain: 0.1,
        });
      }
      if (item.bar % 2 === 0) {
        events.push({
          beat: startBeat + 2,
          duration: 1.5,
          note: chord.arp[3],
          instrument: 'flute',
          gain: 0.14,
        });
      } else {
        events.push({
          beat: startBeat + 2.5,
          duration: 1.2,
          note: chord.arp[2],
          instrument: 'flute',
          gain: 0.13,
        });
      }
    }

    // 아웃트로 & 엔딩: 여운 있는 스트링 패드
    if (isOutro || isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[0],
        instrument: 'strings',
        gain: isEnding ? 0.1 : 0.08,
      });
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.pad[2],
        instrument: 'strings',
        gain: isEnding ? 0.1 : 0.08,
      });
    }

    // 따뜻한 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.5,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.36 : (isChorus ? 0.34 : 0.28),
      });
      if (!isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.5,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.32 : (isChorus ? 0.3 : 0.24),
        });
        if (isVerse2 || isFinalChorus) {
          events.push({
            beat: startBeat + 3.5,
            duration: 0.45,
            note: chord.bass,
            instrument: 'bass',
            gain: isFinalChorus ? 0.26 : 0.22,
          });
        }
      }
    }

    // 로파이 드럼 패턴
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.45 });
      continue;
    }

    // 하이햇 (8분음표 기준, 인트로·간주·아웃트로는 4분음표)
    const hatStep = (isIntro || isInterlude || isOutro) ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.09 : (isFinalChorus ? 0.16 : 0.14),
      });
    }

    if (!isIntro) {
      // 킥
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalChorus ? 0.54 : 0.5,
      });
      if (!isInterlude && !isOutroSoft) {
        events.push({
          beat: startBeat + 2.5,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: isFinalChorus ? 0.48 : 0.44,
        });
      }
      if (isChorus || isFinalChorus) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isFinalChorus ? 0.4 : 0.36,
        });
      }

      // 스네어 (간주·소프트 아웃트로 제외, 2박·4박)
      if (!isInterlude && !isOutroSoft) {
        events.push({
          beat: startBeat + 1,
          duration: 0.18,
          note: null,
          instrument: 'snare',
          gain: isFinalChorus ? 0.32 : 0.28,
        });
        events.push({
          beat: startBeat + 3,
          duration: 0.18,
          note: null,
          instrument: 'snare',
          gain: isFinalChorus ? 0.34 : 0.3,
        });
        // 2절 프리코러스 마지막 마디 빌드업 스네어
        if (isPre2 && item.bar === 37) {
          events.push({
            beat: startBeat + 3.5,
            duration: 0.16,
            note: null,
            instrument: 'snare',
            gain: 0.28,
          });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (보통 Lv.3 풀버전, 롱노트·동시타 포함, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // 1절 A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 17, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 0 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0, length: 1.5 },
  { beat: 36, lane: 2 },
  { beat: 36.5, lane: 3 },
  { beat: 37, lane: 2 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 3, length: 1.5 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 1절 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 0, length: 1.5 },

  // 1절 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 3 },
  { beat: 78, lane: 3, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },

  // 파스텔 간주 (88~104박) - 포근한 호흡 구간
  { beat: 88, lane: 1 },
  { beat: 89, lane: 2 },
  { beat: 90, lane: 3, length: 1.5 },
  { beat: 92, lane: 2 },
  { beat: 93, lane: 1 },
  { beat: 94, lane: 0, length: 1.5 },
  { beat: 96, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 98, lane: 3, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 0, length: 1.5 },

  // 2절 A 파트 (104~120박) - 경쾌한 8분음표 변주
  { beat: 104, lane: 0 },
  { beat: 104.5, lane: 1 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 3 },
  { beat: 106.5, lane: 2 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 0 },
  { beat: 109, lane: 1 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 3 },
  { beat: 112.5, lane: 2 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 2 },
  { beat: 114.5, lane: 3 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 1, length: 1.5 },

  // 2절 A' 파트 (120~136박)
  { beat: 120, lane: 2 },
  { beat: 120.5, lane: 1 },
  { beat: 121, lane: 0 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 3 },
  { beat: 125, lane: 2 },
  { beat: 126, lane: 1, length: 1.5 },
  { beat: 128, lane: 0 },
  { beat: 129, lane: 1 },
  { beat: 129.5, lane: 2 },
  { beat: 130, lane: 3, length: 1.5 },
  { beat: 132, lane: 1 },
  { beat: 132.5, lane: 2 },
  { beat: 133, lane: 3 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 3, length: 1.5 },

  // 2절 프리코러스 (136~152박)
  { beat: 136, lane: 0 },
  { beat: 137, lane: 1 },
  { beat: 137.5, lane: 2 },
  { beat: 138, lane: 3, length: 1.5 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 1 },
  { beat: 141.5, lane: 0 },
  { beat: 142, lane: 1, length: 1.5 },
  { beat: 144, lane: 0 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 0, length: 1.5 },
  { beat: 150, lane: 3, length: 1.5 },

  // 파이널 코러스 1 (152~168박)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 3 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 0 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 0 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 3 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 165.5, lane: 1 },
  { beat: 166, lane: 0, length: 1.5 },

  // 파이널 코러스 2 (168~184박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 2 },
  { beat: 169, lane: 1 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 3 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174, lane: 2, length: 1.5 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0, length: 1.5 },
  { beat: 180, lane: 1 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 1, length: 1.5 },

  // 여운 있는 파스텔 엔딩 (184~204박)
  { beat: 184, lane: 0 },
  { beat: 185, lane: 1 },
  { beat: 186, lane: 2, length: 1.5 },
  { beat: 188, lane: 1 },
  { beat: 189, lane: 2 },
  { beat: 190, lane: 3, length: 1.5 },
  { beat: 192, lane: 2 },
  { beat: 194, lane: 0, length: 1.5 },
  { beat: 196, lane: 1 },
  { beat: 198, lane: 3, length: 1.5 },
  { beat: 200, lane: 0, length: 2.5 },
  { beat: 200, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'E5';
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

export const pastelBreeze = {
  id: 'pastel-breeze',
  title: '파스텔 브리즈',
  subtitle: 'Pastel Breeze',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#ff9ebb',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
