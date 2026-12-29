// 픽셀 드림 - 신나는 레트로 8비트 아케이드 오리지널 곡 및 4키 채보

const BPM = 128;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (C 메이저 밝은 아케이드 진행)
const CHORDS = {
  C: { bass: 'C2', bassOct: 'C3', pad: ['C4', 'E4', 'G4'], arp: ['C4', 'E4', 'G4', 'C5'] },
  G: { bass: 'G2', bassOct: 'G3', pad: ['G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'G5'] },
  Am: { bass: 'A2', bassOct: 'A3', pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
  Em: { bass: 'E2', bassOct: 'E3', pad: ['E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'E5'] },
  F: { bass: 'F2', bassOct: 'F3', pad: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5'] },
  Dm: { bass: 'D2', bassOct: 'D3', pad: ['D3', 'F3', 'A3'], arp: ['D4', 'F4', 'A4', 'D5'] },
  G7: { bass: 'G2', bassOct: 'G3', pad: ['G3', 'B3', 'D4', 'F4'], arp: ['G4', 'B4', 'D5', 'F5'] },
  Fmaj7: { bass: 'F2', bassOct: 'F3', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
};

// 마디별 코드 진행 (총 55마디 = 220박, 약 103.1초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'C', section: 'intro' },
  { bar: 1, chord: 'G', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'C', section: 'verseA' },
  { bar: 3, chord: 'G', section: 'verseA' },
  { bar: 4, chord: 'Am', section: 'verseA' },
  { bar: 5, chord: 'Em', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'F', section: 'verseB' },
  { bar: 7, chord: 'C', section: 'verseB' },
  { bar: 8, chord: 'Dm', section: 'verseB' },
  { bar: 9, chord: 'G7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Fmaj7', section: 'pre' },
  { bar: 11, chord: 'G', section: 'pre' },
  { bar: 12, chord: 'Em', section: 'pre' },
  { bar: 13, chord: 'Am', section: 'pre' },
  // 1절 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'F', section: 'chorus' },
  { bar: 15, chord: 'G', section: 'chorus' },
  { bar: 16, chord: 'Em', section: 'chorus' },
  { bar: 17, chord: 'Am', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Dm', section: 'chorus' },
  { bar: 19, chord: 'G7', section: 'chorus' },
  { bar: 20, chord: 'C', section: 'chorus' },
  { bar: 21, chord: 'G', section: 'chorus' },
  // 보너스 스테이지 간주 (마디 22~29, 88~120박)
  { bar: 22, chord: 'C', section: 'bonus' },
  { bar: 23, chord: 'G', section: 'bonus' },
  { bar: 24, chord: 'Am', section: 'bonus' },
  { bar: 25, chord: 'F', section: 'bonus' },
  { bar: 26, chord: 'Dm', section: 'bonus' },
  { bar: 27, chord: 'G7', section: 'bonus' },
  { bar: 28, chord: 'Em', section: 'bonus' },
  { bar: 29, chord: 'G', section: 'bonus' },
  // 2절 아케이드 스테이지 변주 A (마디 30~33, 120~136박)
  { bar: 30, chord: 'C', section: 'verse2A' },
  { bar: 31, chord: 'G', section: 'verse2A' },
  { bar: 32, chord: 'Am', section: 'verse2A' },
  { bar: 33, chord: 'Em', section: 'verse2A' },
  // 2절 아케이드 스테이지 변주 B (마디 34~37, 136~152박)
  { bar: 34, chord: 'F', section: 'verse2B' },
  { bar: 35, chord: 'C', section: 'verse2B' },
  { bar: 36, chord: 'Dm', section: 'verse2B' },
  { bar: 37, chord: 'G7', section: 'verse2B' },
  // 보스 직전 빌드업 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Fmaj7', section: 'buildup' },
  { bar: 39, chord: 'G', section: 'buildup' },
  { bar: 40, chord: 'Am', section: 'buildup' },
  { bar: 41, chord: 'G7', section: 'buildup' },
  // 파이널 코러스 1 (마디 42~45, 168~184박)
  { bar: 42, chord: 'F', section: 'finalChorus' },
  { bar: 43, chord: 'G', section: 'finalChorus' },
  { bar: 44, chord: 'Em', section: 'finalChorus' },
  { bar: 45, chord: 'Am', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 46~49, 184~200박)
  { bar: 46, chord: 'Dm', section: 'finalChorus' },
  { bar: 47, chord: 'G7', section: 'finalChorus' },
  { bar: 48, chord: 'C', section: 'finalChorus' },
  { bar: 49, chord: 'G', section: 'finalChorus' },
  // 클리어 팡파르 & 엔딩 (마디 50~54, 200~220박)
  { bar: 50, chord: 'F', section: 'fanfare' },
  { bar: 51, chord: 'G', section: 'fanfare' },
  { bar: 52, chord: 'Am', section: 'fanfare' },
  { bar: 53, chord: 'G7', section: 'fanfare' },
  { bar: 54, chord: 'C', section: 'ending' },
];

// 8비트 칩튠 리드 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 스타트 징글 (0~8박)
  { beat: 0, duration: 0.45, note: 'C5', instrument: 'lead', gain: 0.24 },
  { beat: 0.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.24 },
  { beat: 1, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 1.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 2, duration: 1.2, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 4, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 5.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 6, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.28 },

  // A 파트 - 메인 스테이지 테마 1 (8~24박)
  { beat: 8, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 8.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 9, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 10, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 11, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 12, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 12.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 14, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 16, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 16.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 17, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 18, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 18.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 20, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 21, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'B4', instrument: 'lead', gain: 0.28 },

  // A' 파트 - 메인 스테이지 테마 2 (24~40박)
  { beat: 24, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 24.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 25, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 26, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 26.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 28, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 29, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 32, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 32.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 33, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 33.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 34, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 35, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 36, duration: 0.9, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 36, duration: 0.9, note: 'D5', instrument: 'lead', gain: 0.24 },
  { beat: 37.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },

  // 프리코러스 - 점프대 빌드업 (40~56박)
  { beat: 40, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 41, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 41.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 42, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 44, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 45, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 45.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 48, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 48.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 50, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 50.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 51, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 53, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.25 },

  // 코러스 1 - 아케이드 메인 후크 (56~72박)
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 56, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.25 },
  { beat: 57, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 57.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 58, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 58.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 60, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 61, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 61.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 62, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 64, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 64, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.25 },
  { beat: 65, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 65.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 66, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 66.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 67, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 68, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 69, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 70, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.3 },

  // 코러스 2 - 클라이맥스 변주 (72~88박)
  { beat: 72, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 72, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.25 },
  { beat: 73, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 73.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 74, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 74.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 75, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 77, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 77.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.26 },
  { beat: 81, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 81.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 82, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 84, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 84.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 85, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 86, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },

  // 보너스 스테이지 간주 - 칩튠 아르페지오 & 벨 브레이크 (88~120박)
  { beat: 88, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 89, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 90, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 92, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 93, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 94, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 96, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 97, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 98, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 100, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 101, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.26 },
  { beat: 102, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 104, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 105, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 105.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.26 },
  { beat: 106, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 108, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 109, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 112, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 113, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 114, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 116, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 117, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 118, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },

  // 2절 아케이드 스테이지 변주 (120~152박)
  { beat: 120, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 120, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.25 },
  { beat: 121, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 122, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 123, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 124, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 125, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 126, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 128, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 128.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 129, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 130, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 131, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 132, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 133, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 134, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 136, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 136.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 137, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 138, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 139, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 140, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 141, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 142, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 144, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 145, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 146, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 147, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 148, duration: 0.9, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 148, duration: 0.9, note: 'G5', instrument: 'lead', gain: 0.24 },
  { beat: 149.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 150, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },

  // 보스 직전 빌드업 - 텐션 고조 구간 (152~168박)
  { beat: 152, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 154, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 156, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 158, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 160, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 160.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 161, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 161.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 162, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 164, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 164.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 165, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 165.5, duration: 0.45, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'G6', instrument: 'lead', gain: 0.34 },
  { beat: 166, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.26 },

  // 신나는 파이널 코러스 (168~200박)
  { beat: 168, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 168, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 169, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 169.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 170, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 171, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 172, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 173, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 173.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 176, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 176, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.26 },
  { beat: 177, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 177.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 178, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 179, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 180, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 181, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 182, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 184, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 184, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 185, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 185.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 186, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 186.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 187, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 188, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 189, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 189.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 190, duration: 1.5, note: 'G6', instrument: 'lead', gain: 0.34 },
  { beat: 192, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 192, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.26 },
  { beat: 193, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 193.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 194, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 196, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 196.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 197, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 198, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },

  // 클리어 팡파르 & 엔딩 (200~220박)
  { beat: 200, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 201, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 202, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 204, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 205, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 206, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 208, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 209, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 210, duration: 1.5, note: 'G6', instrument: 'lead', gain: 0.34 },
  { beat: 212, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.3 },
  { beat: 213, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 214, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 215, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 216, duration: 2.5, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 216, duration: 2.5, note: 'E5', instrument: 'lead', gain: 0.28 },
];

// 반주(칩튠 아르페지오, 옥타브 베이스, 일렉피아노, 아케이드 드럼, 코인 벨) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
  const bonusArpPattern = [0, 2, 1, 3, 2, 3, 1, 2];
  const buildupArpPattern = [0, 1, 2, 3, 0, 1, 2, 3];

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre';
    const isChorus = item.section === 'chorus';
    const isBonus = item.section === 'bonus';
    const isVerse2 = item.section === 'verse2A' || item.section === 'verse2B';
    const isBuildup = item.section === 'buildup';
    const isFinalChorus = item.section === 'finalChorus';
    const isFanfare = item.section === 'fanfare';
    const isEnding = item.section === 'ending';
    const isHighEnergy = isChorus || isFinalChorus || isFanfare;

    // 빠른 칩튠 아르페지오 (pluck)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 0.45,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.17,
        });
      });
    } else {
      const pattern = isBonus ? bonusArpPattern : isBuildup ? buildupArpPattern : arpPattern;
      const pluckGain = isFinalChorus || isFanfare
        ? 0.16
        : isChorus || isBonus
          ? 0.15
          : isBuildup
            ? 0.13 + (item.bar - 38) * 0.01
            : isIntro
              ? 0.13
              : 0.12;
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[pattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.28,
          note: arpNote,
          instrument: 'pluck',
          gain: step % 2 === 0 ? pluckGain : pluckGain * 0.85,
        });
      }
    }

    // 경쾌한 옥타브 펌핑 베이스 (bass)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.2,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.34,
      });
    } else if (isIntro || (isBonus && item.bar < 26)) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.55,
          note: step % 2 === 0 ? chord.bass : chord.bassOct,
          instrument: 'bass',
          gain: step % 2 === 0 ? 0.26 : 0.2,
        });
      }
    } else {
      const lowGain = isHighEnergy || isBuildup ? 0.32 : 0.28;
      const highGain = isHighEnergy || isBuildup ? 0.24 : 0.2;
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.36,
          note: step % 2 === 0 ? chord.bass : chord.bassOct,
          instrument: 'bass',
          gain: step % 2 === 0 ? lowGain : highGain,
        });
      }
    }

    // 일렉피아노 파스텔 코드 컴핑 (epiano)
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.8,
        note: padNote,
        instrument: 'epiano',
        gain: isHighEnergy ? 0.11 : 0.09,
      });
      if (!isEnding && !isIntro && !isBonus) {
        events.push({
          beat: startBeat + 2.5,
          duration: 1.2,
          note: padNote,
          instrument: 'epiano',
          gain: isHighEnergy ? 0.09 : 0.075,
        });
      }
    }

    // 아케이드 코인 / 보너스 / 팡파르 반짝임 포인트 (bell)
    if (item.bar === 0) {
      events.push({ beat: 0, duration: 0.2, note: 'B5', instrument: 'bell', gain: 0.18 });
      events.push({ beat: 0.25, duration: 0.55, note: 'E6', instrument: 'bell', gain: 0.22 });
    } else if (isBonus) {
      if (item.bar % 2 === 0) {
        events.push({ beat: startBeat, duration: 0.35, note: chord.arp[3], instrument: 'bell', gain: 0.18 });
        events.push({ beat: startBeat + 1.5, duration: 0.4, note: chord.arp[2], instrument: 'bell', gain: 0.15 });
      } else {
        events.push({ beat: startBeat + 2, duration: 0.35, note: chord.arp[3], instrument: 'bell', gain: 0.17 });
        events.push({ beat: startBeat + 3, duration: 0.4, note: chord.arp[1], instrument: 'bell', gain: 0.15 });
      }
    } else if (
      item.bar === 6 || item.bar === 10 || item.bar === 14 || item.bar === 18
      || item.bar === 30 || item.bar === 34 || item.bar === 38
      || item.bar === 42 || item.bar === 46 || item.bar === 50 || item.bar === 52
    ) {
      events.push({ beat: startBeat, duration: 0.4, note: chord.arp[3], instrument: 'bell', gain: 0.16 });
      events.push({ beat: startBeat + 0.5, duration: 0.45, note: chord.arp[2], instrument: 'bell', gain: 0.14 });
    } else if (isEnding) {
      events.push({ beat: startBeat, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.18 });
      events.push({ beat: startBeat + 0.5, duration: 0.45, note: 'C6', instrument: 'bell', gain: 0.2 });
      events.push({ beat: startBeat + 1.0, duration: 0.55, note: 'E6', instrument: 'bell', gain: 0.22 });
      events.push({ beat: startBeat + 1.5, duration: 1.8, note: 'G6', instrument: 'bell', gain: 0.22 });
    }

    // 엔딩 드럼 피니시
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.54 });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'snare', gain: 0.28 });
      continue;
    }

    // 8분음표 아케이드 하이햇 (hat)
    for (let offset = 0; offset < 4; offset += 0.5) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.07,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.09 : 0.14,
      });
    }

    // 인트로 드럼 필인
    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
      if (item.bar === 1) {
        events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'snare', gain: 0.24 });
        events.push({ beat: startBeat + 2.5, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
        events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
        events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'snare', gain: 0.34 });
      }
      continue;
    }

    // 보스 직전 빌드업 드럼 패턴 (마디 38~41)
    if (isBuildup) {
      for (let step = 0; step < 4; step += 1) {
        events.push({ beat: startBeat + step, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.32 });
      if (item.bar === 40) {
        events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.32 });
      } else if (item.bar === 41) {
        events.push({ beat: startBeat + 0.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.24 });
        events.push({ beat: startBeat + 1.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
        events.push({ beat: startBeat + 2, duration: 0.16, note: null, instrument: 'snare', gain: 0.3 });
        events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.32 });
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.36 });
      }
      continue;
    }

    // 아케이드 킥 & 스네어 패턴
    events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
    events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
    if (isHighEnergy) {
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
      events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
    } else if (isVerse2) {
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
    } else if (!isBonus || item.bar >= 26) {
      events.push({ beat: startBeat + 2.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
    }

    events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
    events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.32 });

    // 구간 전환 스네어 필인 (마디 13, 29, 53)
    if ((isPre && item.bar === 13) || (isBonus && item.bar === 29) || (isFanfare && item.bar === 53)) {
      events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.26 });
      events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.34 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 226개 노트, 롱노트 및 동시타 포함, 교차 홀드 및 겹침 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 8.5, lane: 2 },
  { beat: 9, lane: 3 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 12.5, lane: 1 },
  { beat: 13, lane: 2 },
  { beat: 14, lane: 3, length: 1.5 },
  { beat: 16, lane: 2 },
  { beat: 16.5, lane: 1 },
  { beat: 17, lane: 0 },
  { beat: 18, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 24.5, lane: 2 },
  { beat: 25, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 26.5, lane: 1 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 1 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 3, length: 1.5 },
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 3 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 0 },
  { beat: 36, lane: 3 },
  { beat: 37.5, lane: 2 },
  { beat: 38, lane: 1, length: 1.5 },

  // 프리코러스 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 41.5, lane: 2 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 1 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 1 },
  { beat: 48.5, lane: 2 },
  { beat: 49, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 58.5, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 2 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 69, lane: 1 },
  { beat: 70, lane: 0, length: 1.5 },

  // 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 74.5, lane: 2 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 0 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 3, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 1 },
  { beat: 84.5, lane: 2 },
  { beat: 85, lane: 3 },
  { beat: 86, lane: 2, length: 1.5 },

  // 보너스 스테이지 간주 (88~120박)
  { beat: 88, lane: 0 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 3, length: 1.5 },
  { beat: 92, lane: 2 },
  { beat: 93, lane: 3 },
  { beat: 94, lane: 1, length: 1.5 },
  { beat: 96, lane: 0 },
  { beat: 97, lane: 2 },
  { beat: 98, lane: 3, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 0, length: 1.5 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 105.5, lane: 1 },
  { beat: 106, lane: 0, length: 1.5 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 0 },
  { beat: 110, lane: 3, length: 1.5 },
  { beat: 112, lane: 2 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 0, length: 1.5 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 3, length: 1.5 },

  // 2절 아케이드 스테이지 변주 (120~152박)
  { beat: 120, lane: 0 },
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 3, length: 1.5 },
  { beat: 128, lane: 3 },
  { beat: 128.5, lane: 2 },
  { beat: 129, lane: 1 },
  { beat: 130, lane: 0 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 3 },
  { beat: 133, lane: 2 },
  { beat: 134, lane: 1, length: 1.5 },
  { beat: 136, lane: 0 },
  { beat: 136.5, lane: 1 },
  { beat: 137, lane: 2 },
  { beat: 138, lane: 3 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 0 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 3, length: 1.5 },
  { beat: 144, lane: 2 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 0 },
  { beat: 147, lane: 2 },
  { beat: 148, lane: 0 },
  { beat: 148, lane: 3 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 1, length: 1.5 },

  // 보스 직전 빌드업 (152~168박)
  { beat: 152, lane: 0, length: 1.5 },
  { beat: 154, lane: 2, length: 1.5 },
  { beat: 156, lane: 1, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 0 },
  { beat: 160.5, lane: 1 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 3 },
  { beat: 162, lane: 2, length: 1.5 },
  { beat: 164, lane: 0 },
  { beat: 164.5, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 165.5, lane: 3 },
  { beat: 166, lane: 1, length: 1.5 },
  { beat: 166, lane: 2, length: 1.5 },

  // 신나는 파이널 코러스 (168~200박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 3 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 0 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174, lane: 2, length: 1.5 },
  { beat: 176, lane: 1 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 0, length: 1.5 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 2 },
  { beat: 185, lane: 3 },
  { beat: 185.5, lane: 2 },
  { beat: 186, lane: 1 },
  { beat: 186.5, lane: 2 },
  { beat: 187, lane: 0 },
  { beat: 188, lane: 1 },
  { beat: 189, lane: 2 },
  { beat: 189.5, lane: 3 },
  { beat: 190, lane: 2, length: 1.5 },
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 193, lane: 2 },
  { beat: 193.5, lane: 1 },
  { beat: 194, lane: 0, length: 1.5 },
  { beat: 196, lane: 1 },
  { beat: 196.5, lane: 2 },
  { beat: 197, lane: 3 },
  { beat: 198, lane: 2, length: 1.5 },

  // 클리어 팡파르 & 엔딩 (200~218.5박)
  { beat: 200, lane: 0 },
  { beat: 201, lane: 1 },
  { beat: 202, lane: 3, length: 1.5 },
  { beat: 204, lane: 2 },
  { beat: 205, lane: 1 },
  { beat: 206, lane: 0, length: 1.5 },
  { beat: 208, lane: 0 },
  { beat: 209, lane: 2 },
  { beat: 210, lane: 3, length: 1.5 },
  { beat: 212, lane: 0 },
  { beat: 213, lane: 1 },
  { beat: 214, lane: 2 },
  { beat: 215, lane: 3 },
  { beat: 216, lane: 0, length: 2.5 },
  { beat: 216, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  // 5음 -> 3음 -> 옥타브 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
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

export const retroArcade = {
  id: 'retro-arcade',
  title: '픽셀 드림',
  subtitle: 'Pixel Dream',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#93c5fd',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
