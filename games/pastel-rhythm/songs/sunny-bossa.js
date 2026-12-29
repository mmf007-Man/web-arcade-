// 햇살 보사노바 - 오후 카페 라운지 분위기의 산뜻한 보사노바 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 114;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'epiano';

// 코드 진행별 구성음 정의 (F 메이저 보사노바 보이싱)
const CHORDS = {
  Fmaj7: {
    bass: 'F2',
    bassFifth: 'C3',
    comp: ['F3', 'A3', 'C4', 'E4'],
    arp: ['F4', 'A4', 'C5', 'E5'],
  },
  F6: {
    bass: 'F2',
    bassFifth: 'C3',
    comp: ['F3', 'A3', 'C4', 'D4'],
    arp: ['F4', 'A4', 'C5', 'D5'],
  },
  G7: {
    bass: 'G2',
    bassFifth: 'D3',
    comp: ['F3', 'G3', 'B3', 'D4'],
    arp: ['G4', 'B4', 'D5', 'F5'],
  },
  Gm7: {
    bass: 'G2',
    bassFifth: 'D3',
    comp: ['G3', 'Bb3', 'D4', 'F4'],
    arp: ['G4', 'Bb4', 'D5', 'F5'],
  },
  C7: {
    bass: 'C2',
    bassFifth: 'G2',
    comp: ['E3', 'G3', 'Bb3', 'D4'],
    arp: ['E4', 'G4', 'Bb4', 'D5'],
  },
  Am7: {
    bass: 'A2',
    bassFifth: 'E3',
    comp: ['G3', 'A3', 'C4', 'E4'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  D7: {
    bass: 'D2',
    bassFifth: 'A2',
    comp: ['F#3', 'A3', 'C4', 'E4'],
    arp: ['F#4', 'A4', 'C5', 'E5'],
  },
  Bbmaj7: {
    bass: 'Bb2',
    bassFifth: 'F2',
    comp: ['F3', 'A3', 'Bb3', 'D4'],
    arp: ['Bb4', 'D5', 'F5', 'A5'],
  },
  Dm7: {
    bass: 'D2',
    bassFifth: 'A2',
    comp: ['D3', 'F3', 'A3', 'C4'],
    arp: ['D4', 'F4', 'A4', 'C5'],
  },
};

// 마디별 코드 진행 (총 49마디 = 196박, 약 103.2초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'C7', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'C7', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Am7', section: 'verseB' },
  { bar: 7, chord: 'D7', section: 'verseB' },
  { bar: 8, chord: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'C7', section: 'verseB' },
  // 브릿지 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Bbmaj7', section: 'bridge' },
  { bar: 11, chord: 'Am7', section: 'bridge' },
  { bar: 12, chord: 'Gm7', section: 'bridge' },
  { bar: 13, chord: 'C7', section: 'bridge' },
  // 1절 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Gm7', section: 'chorus' },
  { bar: 17, chord: 'C7', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 19, chord: 'Am7', section: 'chorus' },
  { bar: 20, chord: 'Dm7', section: 'chorus' },
  { bar: 21, chord: 'C7', section: 'chorus' },
  // 재즈 간주 (마디 22~29, 88~120박) - 카페 플루트·보사노바 기타 솔로
  { bar: 22, chord: 'Fmaj7', section: 'interlude' },
  { bar: 23, chord: 'D7', section: 'interlude' },
  { bar: 24, chord: 'Gm7', section: 'interlude' },
  { bar: 25, chord: 'C7', section: 'interlude' },
  { bar: 26, chord: 'Am7', section: 'interlude' },
  { bar: 27, chord: 'D7', section: 'interlude' },
  { bar: 28, chord: 'Gm7', section: 'interlude' },
  { bar: 29, chord: 'C7', section: 'interlude' },
  // 2절 산뜻한 리듬 변주 A (마디 30~33, 120~136박)
  { bar: 30, chord: 'Fmaj7', section: 'verse2A' },
  { bar: 31, chord: 'G7', section: 'verse2A' },
  { bar: 32, chord: 'Gm7', section: 'verse2A' },
  { bar: 33, chord: 'C7', section: 'verse2A' },
  // 2절 산뜻한 리듬 변주 B (마디 34~37, 136~152박)
  { bar: 34, chord: 'Bbmaj7', section: 'verse2B' },
  { bar: 35, chord: 'Am7', section: 'verse2B' },
  { bar: 36, chord: 'Gm7', section: 'verse2B' },
  { bar: 37, chord: 'C7', section: 'verse2B' },
  // 파이널 코러스 1 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'G7', section: 'finalChorus' },
  { bar: 40, chord: 'Gm7', section: 'finalChorus' },
  { bar: 41, chord: 'C7', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 42~45, 168~184박)
  { bar: 42, chord: 'Bbmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'Am7', section: 'finalChorus' },
  { bar: 44, chord: 'Dm7', section: 'finalChorus' },
  { bar: 45, chord: 'C7', section: 'finalChorus' },
  // 여유로운 카페 아웃트로 및 엔딩 (마디 46~48, 184~196박)
  { bar: 46, chord: 'Gm7', section: 'outro' },
  { bar: 47, chord: 'C7', section: 'outro' },
  { bar: 48, chord: 'F6', section: 'ending' },
];

// 일렉피아노 메인 멜로디, 카페 플루트 응답, 보사노바 기타 솔로 이벤트
const MELODY_EVENTS = [
  // 인트로 플루트 도입 (0~4박, 반주 장식)
  { beat: 0, duration: 1.0, note: 'A5', instrument: 'flute', gain: 0.17 },
  { beat: 1.5, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 2.5, duration: 1.25, note: 'F5', instrument: 'flute', gain: 0.17 },
  // 인트로 워밍업 멜로디 (4~8박)
  { beat: 4, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.25 },
  { beat: 5.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.25 },
  { beat: 6.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.27 },

  // 1절 A 파트 (8~24박)
  { beat: 8, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 9.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 10.5, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 11.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 12, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 15, duration: 0.75, note: 'B5', instrument: 'flute', gain: 0.15 },
  { beat: 16, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 17.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 18.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 19.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 20, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 21, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.28 },
  { beat: 23, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.15 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 25.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 26.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 27.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 28, duration: 0.75, note: 'F#5', instrument: 'epiano', gain: 0.28 },
  { beat: 29, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 30, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 31, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.15 },
  { beat: 32, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 33, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 33.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 34.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 35.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 36, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 37, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 39, duration: 0.75, note: 'Bb5', instrument: 'flute', gain: 0.16 },

  // 브릿지 (40~56박)
  { beat: 40, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 41, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 41.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 42.5, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 43, duration: 0.75, note: 'A5', instrument: 'flute', gain: 0.16 },
  { beat: 44, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 45, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 45.5, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 46.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 47, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 48, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 51, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 54, duration: 1.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.24 },

  // 1절 코러스 1 (56~72박) - 메인 후크와 카페 플루트 응답
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 56, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.24 },
  { beat: 57, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 57.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 58.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 59.5, duration: 0.5, note: 'E5', instrument: 'flute', gain: 0.17 },
  { beat: 60, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 61.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 62.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 63.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.16 },
  { beat: 64, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 65, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 65.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 66.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 67.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.16 },
  { beat: 68, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 69, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 69.5, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 70.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 71.5, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.17 },

  // 1절 코러스 2 (72~88박) - 따뜻한 변주
  { beat: 72, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.31 },
  { beat: 72, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.24 },
  { beat: 73, duration: 0.5, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 73.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 74.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 75.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.16 },
  { beat: 76, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 77, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 77.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 78.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 79.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.16 },
  { beat: 80, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 81, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 81.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 82.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 83.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.16 },
  { beat: 84, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 85, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 87, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.17 },

  // 재즈 간주 전반 (88~104박) - 카페 플루트 솔로 & 일렉피아노 여유로운 코드 응답
  { beat: 88, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.27 },
  { beat: 88.5, duration: 1.0, note: 'C6', instrument: 'flute', gain: 0.19 },
  { beat: 89.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 90, duration: 0.75, note: 'A5', instrument: 'flute', gain: 0.18 },
  { beat: 90.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 91, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.17 },
  { beat: 92, duration: 0.75, note: 'F#5', instrument: 'epiano', gain: 0.27 },
  { beat: 92.5, duration: 1.0, note: 'A5', instrument: 'flute', gain: 0.19 },
  { beat: 93.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.27 },
  { beat: 94, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.18 },
  { beat: 94.5, duration: 1.0, note: 'C6', instrument: 'epiano', gain: 0.28 },
  { beat: 95, duration: 0.75, note: 'B5', instrument: 'flute', gain: 0.17 },
  { beat: 96, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.27 },
  { beat: 96.5, duration: 1.25, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 98, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 98.5, duration: 0.75, note: 'Bb5', instrument: 'flute', gain: 0.18 },
  { beat: 99.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.17 },
  { beat: 100, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 100.5, duration: 1.0, note: 'G5', instrument: 'flute', gain: 0.18 },
  { beat: 101.5, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 102, duration: 0.75, note: 'F5', instrument: 'flute', gain: 0.17 },
  { beat: 102.5, duration: 1.0, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 103, duration: 0.75, note: 'E5', instrument: 'flute', gain: 0.17 },

  // 재즈 간주 후반 (104~120박) - 보사노바 기타(pluck) 상음부 솔로 & 플루트 화답
  { beat: 104, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 104.5, duration: 0.6, note: 'C5', instrument: 'pluck', gain: 0.17 },
  { beat: 105, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.17 },
  { beat: 105.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 106, duration: 0.6, note: 'G5', instrument: 'pluck', gain: 0.18 },
  { beat: 106.5, duration: 1.0, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 107, duration: 0.75, note: 'E5', instrument: 'pluck', gain: 0.16 },
  { beat: 108, duration: 0.75, note: 'F#5', instrument: 'epiano', gain: 0.27 },
  { beat: 108.5, duration: 0.6, note: 'A4', instrument: 'pluck', gain: 0.17 },
  { beat: 109, duration: 0.5, note: 'C5', instrument: 'pluck', gain: 0.17 },
  { beat: 109.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 110, duration: 0.6, note: 'E5', instrument: 'pluck', gain: 0.18 },
  { beat: 110.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 111, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.17 },
  { beat: 112, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 112.5, duration: 0.6, note: 'Bb4', instrument: 'pluck', gain: 0.17 },
  { beat: 113, duration: 0.6, note: 'D5', instrument: 'pluck', gain: 0.18 },
  { beat: 114, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 114.5, duration: 0.75, note: 'F5', instrument: 'pluck', gain: 0.17 },
  { beat: 115, duration: 0.75, note: 'A5', instrument: 'flute', gain: 0.17 },
  { beat: 116, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 117, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 117.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.17 },
  { beat: 118, duration: 1.5, note: 'Bb5', instrument: 'epiano', gain: 0.29 },
  { beat: 118.5, duration: 1.0, note: 'G5', instrument: 'flute', gain: 0.18 },

  // 2절 산뜻한 리듬 변주 A (120~136박)
  { beat: 120, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 121.5, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.29 },
  { beat: 122.5, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.27 },
  { beat: 123, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 124, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 125.5, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.29 },
  { beat: 126.5, duration: 1.0, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 127.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.16 },
  { beat: 128, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 129.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 130.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 131, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 132, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 133.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 134.5, duration: 1.0, note: 'C5', instrument: 'epiano', gain: 0.28 },
  { beat: 135.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.16 },

  // 2절 산뜻한 리듬 변주 B (136~152박)
  { beat: 136, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 137, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 137.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 138.5, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 139.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.16 },
  { beat: 140, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 141, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 141.5, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.27 },
  { beat: 142.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 143.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 144, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 145.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 146.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 148, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 149, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 150, duration: 1.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 150, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.25 },
  { beat: 151, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.17 },

  // 파이널 코러스 1 (152~168박) - 더욱 화사한 메인 후크와 플루트 응답
  { beat: 152, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.32 },
  { beat: 152, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.25 },
  { beat: 153, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 153.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 154.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 155.5, duration: 0.5, note: 'E6', instrument: 'flute', gain: 0.17 },
  { beat: 156, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.31 },
  { beat: 157, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 157.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 158.5, duration: 1.0, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 159.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.17 },
  { beat: 160, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.3 },
  { beat: 161, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 161.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 162.5, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 163.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.17 },
  { beat: 164, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 165, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 165.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 166.5, duration: 1.0, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 167.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.18 },

  // 파이널 코러스 2 (168~184박) - 화사한 클라이맥스와 따뜻한 정리
  { beat: 168, duration: 0.75, note: 'D6', instrument: 'epiano', gain: 0.32 },
  { beat: 168, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.25 },
  { beat: 169, duration: 0.5, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 169.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 170.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 171.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.17 },
  { beat: 172, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 173, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 173.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 174.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 175.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.17 },
  { beat: 176, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 177.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 178.5, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 179.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.17 },
  { beat: 180, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 181, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 182, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 182, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.24 },
  { beat: 183, duration: 0.75, note: 'Bb5', instrument: 'flute', gain: 0.17 },

  // 여유로운 카페 아웃트로 및 엔딩 (184~196박)
  { beat: 184, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 185.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 186.5, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 187.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.15 },
  { beat: 188, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 189.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.25 },
  { beat: 190.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 191.5, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.15 },
  { beat: 192, duration: 2.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 192, duration: 2.5, note: 'F5', instrument: 'epiano', gain: 0.23 },
  { beat: 192.5, duration: 2.0, note: 'A4', instrument: 'pluck', gain: 0.14 },
  { beat: 193, duration: 2.5, note: 'C6', instrument: 'flute', gain: 0.16 },
  { beat: 193.5, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.13 },
  { beat: 194, duration: 1.8, note: 'A5', instrument: 'flute', gain: 0.14 },
];

// 반주(보사노바 기타 콤핑, 2비트 베이스, 셰이커·림샷·킥) 및 미매핑 플루트·기타 솔로 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isInterlude = item.section === 'interlude';
    const isVerse2 = item.section === 'verse2A' || item.section === 'verse2B';
    const isBridge = item.section === 'bridge';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isEvenBar = item.bar % 2 === 0;

    // 보사노바 기타 콤핑 (pluck, 3-2 클라베 리듬)
    const compOffsets = isEnding
      ? [0]
      : isIntro
        ? [0, 1.5, 3]
        : isEvenBar
          ? [0, 1.5, 3]
          : [0.5, 2, 3.5];
    const compGain = isFinalChorus
      ? 0.13
      : isChorus
        ? 0.12
        : isBridge
          ? 0.11
          : isVerse2
            ? 0.105
            : isInterlude
              ? 0.09
              : 0.095;

    for (const offset of compOffsets) {
      const compDuration = isEnding ? 3.5 : 0.65;
      for (const compNote of chord.comp) {
        events.push({
          beat: startBeat + offset,
          duration: compDuration,
          note: compNote,
          instrument: 'pluck',
          gain: compGain,
        });
      }
    }

    // 파이널 코러스 화사한 상음부 보사노바 기타 아르페지오 장식
    if (isFinalChorus) {
      events.push({
        beat: startBeat + 2.5,
        duration: 0.75,
        note: chord.arp[3],
        instrument: 'pluck',
        gain: 0.12,
      });
    }

    // 보사노바 2비트 베이스 (근음-5음 교차 및 픽업)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.28,
      });
    } else if (isIntro) {
      events.push({
        beat: startBeat,
        duration: 1.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.24,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.5,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: 0.22,
      });
    } else {
      const bassGain = isFinalChorus
        ? 0.32
        : isChorus
          ? 0.31
          : isVerse2
            ? 0.28
            : isInterlude
              ? 0.25
              : 0.26;
      events.push({
        beat: startBeat,
        duration: 1.35,
        note: chord.bass,
        instrument: 'bass',
        gain: bassGain,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 0.45,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: bassGain * 0.78,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.35,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: bassGain * 0.92,
      });
      events.push({
        beat: startBeat + 3.5,
        duration: 0.45,
        note: chord.bass,
        instrument: 'bass',
        gain: bassGain * 0.75,
      });
    }

    // 엔딩은 부드러운 킥 한 번으로 마무리
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 0.22,
        note: null,
        instrument: 'kick',
        gain: 0.38,
      });
      continue;
    }

    // 셰이커 느낌의 경쾌한 8분 하이햇
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      const baseHatGain = isInterlude ? 0.095 : isFinalChorus ? 0.12 : 0.11;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? baseHatGain * 0.65 : baseHatGain,
      });
    }

    // 보사노바 킥 패턴 (0, 1.5, 2, 3.5박)
    events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: 0.42 });
    events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
    if (!isIntro) {
      events.push({ beat: startBeat + 1.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.3 });
      events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.28 });
    }

    // 보사노바 크로스스틱 림샷 느낌의 스네어
    if (!isIntro) {
      const rimOffsets = isEvenBar ? [0, 1.5, 3] : [0.5, 2, 3.5];
      const rimGain = isFinalChorus ? 0.21 : isChorus ? 0.2 : isInterlude ? 0.16 : 0.17;
      for (const offset of rimOffsets) {
        events.push({
          beat: startBeat + offset,
          duration: 0.08,
          note: null,
          instrument: 'snare',
          gain: rimGain,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 176개 노트, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5.5, lane: 1 },
  { beat: 6.5, lane: 2, length: 1.0 },

  // 1절 A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 1 },
  { beat: 10.5, lane: 0 },
  { beat: 11.5, lane: 1 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 3 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 1 },
  { beat: 17, lane: 0 },
  { beat: 17.5, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19.5, lane: 1 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26.5, lane: 2 },
  { beat: 27.5, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34.5, lane: 0 },
  { beat: 35.5, lane: 1 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 2, length: 1.5 },

  // 브릿지 (40~56박)
  { beat: 40, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42.5, lane: 2, length: 1.0 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 1 },
  { beat: 46.5, lane: 2, length: 1.0 },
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
  { beat: 57.5, lane: 1 },
  { beat: 58.5, lane: 2 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 1 },
  { beat: 62.5, lane: 2, length: 1.0 },
  { beat: 64, lane: 1 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 69.5, lane: 1 },
  { beat: 70.5, lane: 2, length: 1.0 },

  // 1절 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74.5, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78.5, lane: 1, length: 1.0 },
  { beat: 80, lane: 0 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82.5, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },

  // 재즈 간주 (88~120박) - 여유로운 리듬감
  { beat: 88, lane: 1 },
  { beat: 89.5, lane: 2 },
  { beat: 90.5, lane: 1, length: 1.0 },
  { beat: 92, lane: 0 },
  { beat: 93.5, lane: 1 },
  { beat: 94.5, lane: 2, length: 1.0 },
  { beat: 96, lane: 3 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 1 },
  { beat: 102.5, lane: 0, length: 1.0 },
  { beat: 104, lane: 1 },
  { beat: 105.5, lane: 2 },
  { beat: 106.5, lane: 3, length: 1.0 },
  { beat: 108, lane: 2 },
  { beat: 109.5, lane: 3 },
  { beat: 110.5, lane: 2, length: 1.0 },
  { beat: 112, lane: 1 },
  { beat: 114, lane: 2, length: 1.5 },
  { beat: 116, lane: 0 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 2, length: 1.5 },

  // 2절 산뜻한 리듬 변주 A (120~136박)
  { beat: 120, lane: 1 },
  { beat: 121.5, lane: 2 },
  { beat: 122.5, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 2 },
  { beat: 126.5, lane: 3, length: 1.0 },
  { beat: 128, lane: 2 },
  { beat: 129.5, lane: 1 },
  { beat: 130.5, lane: 2 },
  { beat: 131, lane: 3 },
  { beat: 132, lane: 2 },
  { beat: 133.5, lane: 1 },
  { beat: 134.5, lane: 0, length: 1.0 },

  // 2절 산뜻한 리듬 변주 B (136~152박)
  { beat: 136, lane: 3 },
  { beat: 137, lane: 2 },
  { beat: 137.5, lane: 1 },
  { beat: 138.5, lane: 2, length: 1.0 },
  { beat: 140, lane: 3 },
  { beat: 141, lane: 2 },
  { beat: 141.5, lane: 1 },
  { beat: 142.5, lane: 2, length: 1.0 },
  { beat: 144, lane: 1 },
  { beat: 145.5, lane: 2 },
  { beat: 146.5, lane: 3, length: 1.0 },
  { beat: 148, lane: 1 },
  { beat: 149, lane: 2 },
  { beat: 150, lane: 1, length: 1.5 },
  { beat: 150, lane: 2, length: 1.5 },

  // 파이널 코러스 1 (152~168박)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 1 },
  { beat: 154.5, lane: 2 },
  { beat: 156, lane: 3 },
  { beat: 157, lane: 2 },
  { beat: 157.5, lane: 1 },
  { beat: 158.5, lane: 2, length: 1.0 },
  { beat: 160, lane: 1 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 3 },
  { beat: 162.5, lane: 2 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 0 },
  { beat: 165.5, lane: 1 },
  { beat: 166.5, lane: 2, length: 1.0 },

  // 파이널 코러스 2 (168~184박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 1 },
  { beat: 170.5, lane: 2 },
  { beat: 172, lane: 3 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 1 },
  { beat: 174.5, lane: 2, length: 1.0 },
  { beat: 176, lane: 0 },
  { beat: 177.5, lane: 1 },
  { beat: 178.5, lane: 2 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 1, length: 1.5 },
  { beat: 182, lane: 2, length: 1.5 },

  // 여유로운 카페 아웃트로 및 엔딩 (184~195박)
  { beat: 184, lane: 1 },
  { beat: 185.5, lane: 2 },
  { beat: 186.5, lane: 1, length: 1.0 },
  { beat: 188, lane: 0 },
  { beat: 189.5, lane: 1 },
  { beat: 190.5, lane: 2, length: 1.0 },
  { beat: 192, lane: 0, length: 2.5 },
  { beat: 192, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'A4';
}

// 일렉피아노 멜로디 이벤트를 채보 노트의 키음으로 매핑 (플루트·기타 솔로는 반주로 유지)
function attachKeySounds(rawNotes, melodyEvents) {
  const melodyByBeat = new Map();
  melodyEvents.forEach((ev, index) => {
    if (ev.instrument !== KEY_INSTRUMENT) {
      return;
    }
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

export const sunnyBossa = {
  id: 'sunny-bossa',
  title: '햇살 보사노바',
  subtitle: 'Sunny Bossa',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#fde047',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
