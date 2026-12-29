// 핑크 스포트라이트 - 청량한 K-POP 걸그룹 신스팝/시티팝 스타일 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 116;
const DURATION_SEC = 104;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (Eb 메이저 / C 마이너 시티팝 계열)
const CHORDS = {
  Abmaj7: {
    bass: 'Ab2',
    bassHigh: 'Ab3',
    pad: ['Ab3', 'C4', 'Eb4', 'G4'],
    arp: ['Ab4', 'C5', 'Eb5', 'G5'],
    strings: ['Ab4', 'C5', 'G5'],
  },
  Bb9: {
    bass: 'Bb2',
    bassHigh: 'Bb3',
    pad: ['Ab3', 'C4', 'D4', 'F4'],
    arp: ['Bb4', 'D5', 'F5', 'C6'],
    strings: ['Bb4', 'D5', 'F5'],
  },
  Bb13: {
    bass: 'Bb2',
    bassHigh: 'Bb3',
    pad: ['Ab3', 'C4', 'D4', 'G4'],
    arp: ['Bb4', 'D5', 'G5', 'Ab5'],
    strings: ['Ab4', 'D5', 'G5'],
  },
  Gm7: {
    bass: 'G2',
    bassHigh: 'G3',
    pad: ['G3', 'Bb3', 'D4', 'F4'],
    arp: ['G4', 'Bb4', 'D5', 'F5'],
    strings: ['G4', 'Bb4', 'F5'],
  },
  Cm7: {
    bass: 'C2',
    bassHigh: 'C3',
    pad: ['G3', 'Bb3', 'C4', 'Eb4'],
    arp: ['C5', 'Eb5', 'G5', 'Bb5'],
    strings: ['G4', 'C5', 'Eb5'],
  },
  Fm9: {
    bass: 'F2',
    bassHigh: 'F3',
    pad: ['F3', 'Ab3', 'C4', 'G4'],
    arp: ['F4', 'Ab4', 'C5', 'G5'],
    strings: ['Ab4', 'C5', 'G5'],
  },
  Ebmaj7: {
    bass: 'Eb2',
    bassHigh: 'Eb3',
    pad: ['Eb3', 'G3', 'Bb3', 'D4'],
    arp: ['Eb4', 'G4', 'Bb4', 'D5'],
    strings: ['G4', 'Bb4', 'D5'],
  },
};

// 마디별 코드 진행 (총 50마디 = 200박, 약 103.4초)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Abmaj7', section: 'intro' },
  { bar: 1, chord: 'Bb9', section: 'intro' },
  // 1절 벌스 A (마디 2~5, 8~24박)
  { bar: 2, chord: 'Abmaj7', section: 'verseA' },
  { bar: 3, chord: 'Bb9', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'Cm7', section: 'verseA' },
  // 1절 벌스 B (마디 6~9, 24~40박)
  { bar: 6, chord: 'Fm9', section: 'verseB' },
  { bar: 7, chord: 'Bb9', section: 'verseB' },
  { bar: 8, chord: 'Ebmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cm7', section: 'verseB' },
  // 프리코러스 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Abmaj7', section: 'pre' },
  { bar: 11, chord: 'Bb9', section: 'pre' },
  { bar: 12, chord: 'Gm7', section: 'pre' },
  { bar: 13, chord: 'Bb13', section: 'preBuild' },
  // 1절 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Abmaj7', section: 'chorus' },
  { bar: 15, chord: 'Bb9', section: 'chorus' },
  { bar: 16, chord: 'Gm7', section: 'chorus' },
  { bar: 17, chord: 'Cm7', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Fm9', section: 'chorus' },
  { bar: 19, chord: 'Bb9', section: 'chorus' },
  { bar: 20, chord: 'Ebmaj7', section: 'chorus' },
  { bar: 21, chord: 'Cm7', section: 'chorus' },
  // K-POP 댄스 브레이크 간주 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Cm7', section: 'danceBreak' },
  { bar: 23, chord: 'Fm9', section: 'danceBreak' },
  { bar: 24, chord: 'Abmaj7', section: 'danceBreak' },
  { bar: 25, chord: 'Bb13', section: 'danceBreakFill' },
  // 2절 벌스 A 변주 (마디 26~29, 104~120박)
  { bar: 26, chord: 'Abmaj7', section: 'verse2A' },
  { bar: 27, chord: 'Bb9', section: 'verse2A' },
  { bar: 28, chord: 'Gm7', section: 'verse2A' },
  { bar: 29, chord: 'Cm7', section: 'verse2A' },
  // 2절 벌스 B 변주 (마디 30~33, 120~136박)
  { bar: 30, chord: 'Fm9', section: 'verse2B' },
  { bar: 31, chord: 'Bb9', section: 'verse2B' },
  { bar: 32, chord: 'Ebmaj7', section: 'verse2B' },
  { bar: 33, chord: 'Cm7', section: 'verse2B' },
  // 감정선 고조되는 브릿지 (마디 34~37, 136~152박)
  { bar: 34, chord: 'Fm9', section: 'bridge' },
  { bar: 35, chord: 'Gm7', section: 'bridge' },
  { bar: 36, chord: 'Abmaj7', section: 'bridge' },
  { bar: 37, chord: 'Bb13', section: 'bridgeBuild' },
  // 파이널 코러스 1 (마디 38~41, 152~168박)
  { bar: 38, chord: 'Abmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'Bb9', section: 'finalChorus' },
  { bar: 40, chord: 'Gm7', section: 'finalChorus' },
  { bar: 41, chord: 'Cm7', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 42~45, 168~184박)
  { bar: 42, chord: 'Fm9', section: 'finalChorus' },
  { bar: 43, chord: 'Bb9', section: 'finalChorus' },
  { bar: 44, chord: 'Ebmaj7', section: 'finalChorus' },
  { bar: 45, chord: 'Cm7', section: 'finalChorus' },
  // 스포트라이트 아웃트로 및 엔딩 (마디 46~49, 184~200박)
  { bar: 46, chord: 'Abmaj7', section: 'outro' },
  { bar: 47, chord: 'Bb9', section: 'outro' },
  { bar: 48, chord: 'Gm7', section: 'outro' },
  { bar: 49, chord: 'Ebmaj7', section: 'ending' },
];

// 메인 멜로디 이벤트 (채보 노트에 매핑된 이벤트는 반주에서 제외됨)
const MELODY_EVENTS = [
  // 인트로 캐치한 신스 리프 (0~8박)
  { beat: 0, duration: 0.5, note: 'Eb5', instrument: 'lead', gain: 0.22 },
  { beat: 0.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.24 },
  { beat: 1.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.22 },
  { beat: 2, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.24 },
  { beat: 4, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.24 },
  { beat: 5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.24 },
  { beat: 6, duration: 1.5, note: 'Bb5', instrument: 'lead', gain: 0.26 },

  // 1절 벌스 A (8~24박) - 그루비한 바운스 멜로디
  { beat: 8, duration: 1.0, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 9.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 10, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 11, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 12, duration: 1.0, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 13.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 16, duration: 1.0, note: 'Bb5', instrument: 'epiano', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 20, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 21, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'Eb5', instrument: 'epiano', gain: 0.3 },

  // 1절 벌스 B (24~40박) - 산뜻한 시티팝 흐름
  { beat: 24, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 26, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 28, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 29.5, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 32, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 33, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 34, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 36, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 37, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 38, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.26 },

  // 프리코러스 (40~56박) - 고조되는 빌드업
  { beat: 40, duration: 0.75, note: 'C5', instrument: 'bell', gain: 0.26 },
  { beat: 41, duration: 0.75, note: 'Eb5', instrument: 'bell', gain: 0.26 },
  { beat: 42, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 44, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 45, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 48, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 51, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 52, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 54, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.3 },

  // 1절 코러스 1 (56~72박) - 중독성 있는 메인 신스 보컬 훅
  { beat: 56, duration: 1.0, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 56, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.24 },
  { beat: 57.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 58, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 60, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 61, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 64, duration: 1.0, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 65.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 66, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 67, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 68, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 69, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 70, duration: 1.5, note: 'Eb5', instrument: 'lead', gain: 0.3 },

  // 1절 코러스 2 (72~88박) - 화려한 클라이맥스 훅
  { beat: 72, duration: 1.0, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 72, duration: 1.0, note: 'Ab5', instrument: 'epiano', gain: 0.24 },
  { beat: 73.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 74, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.28 },
  { beat: 75, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 77, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 1.0, note: 'Eb6', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 1.0, note: 'Bb5', instrument: 'epiano', gain: 0.24 },
  { beat: 81.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 82, duration: 1.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 84, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 85, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },

  // K-POP 댄스 브레이크 간주 (88~104박) - 시크하고 리드미컬한 신스 훅
  { beat: 88, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 88, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.24 },
  { beat: 89.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 90, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 91, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.28 },
  { beat: 92, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 93.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.28 },
  { beat: 94, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 96, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.28 },
  { beat: 97, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 98, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 99, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 100, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 101, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 102, duration: 1.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },

  // 2절 벌스 A 변주 (104~120박) - 경쾌한 리듬 변주
  { beat: 104, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 105, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 106, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 107, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 108, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 109.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 112, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 113, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 114, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 115, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 116, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 117.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 118, duration: 1.5, note: 'Eb5', instrument: 'epiano', gain: 0.3 },

  // 2절 벌스 B 변주 (120~136박) - 브릿지로 이어지는 세련된 선율
  { beat: 120, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.28 },
  { beat: 121, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 122, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 123, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 124, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 125.5, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.3 },
  { beat: 126, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 128, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 129, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 130, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.28 },
  { beat: 132, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 133, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 134, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.28 },

  // 브릿지 (136~152박) - 점진적으로 상승하는 감정선과 빌드업
  { beat: 136, duration: 1.5, note: 'Ab5', instrument: 'bell', gain: 0.28 },
  { beat: 138, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 139, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 140, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 142, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 143, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 144, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 146, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 147, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 148, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 149, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 150, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },

  // 파이널 코러스 1 (152~168박) - 폭발적인 메인 훅 재등장
  { beat: 152, duration: 1.0, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 152, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 153.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 154, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 155, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 156, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 157, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 158, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 160, duration: 1.0, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 160, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 161.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 162, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 163, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 164, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 165, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 166, duration: 1.5, note: 'Eb5', instrument: 'lead', gain: 0.32 },

  // 파이널 코러스 2 (168~184박) - 화려한 피날레 클라이맥스
  { beat: 168, duration: 1.0, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 168, duration: 1.0, note: 'Ab5', instrument: 'epiano', gain: 0.26 },
  { beat: 169.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 170, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 171, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 172, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 173, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 176, duration: 1.0, note: 'Eb6', instrument: 'lead', gain: 0.34 },
  { beat: 176, duration: 1.0, note: 'Bb5', instrument: 'epiano', gain: 0.26 },
  { beat: 177.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 178, duration: 1.5, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 180, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 181, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 182, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.32 },

  // 스포트라이트 아웃트로 및 엔딩 (184~200박) - 세련된 여운
  { beat: 184, duration: 1.0, note: 'Ab5', instrument: 'bell', gain: 0.26 },
  { beat: 185.5, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 186, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 188, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 189, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 190, duration: 1.5, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 192, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 193, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 194, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 196, duration: 2.5, note: 'Eb6', instrument: 'bell', gain: 0.28 },
  { beat: 196, duration: 2.5, note: 'G5', instrument: 'epiano', gain: 0.24 },
];

// 반주(일렉피아노 코드, 스트링, 펑키 베이스, 포온더플로어 드럼, 플럭) 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre' || item.section === 'preBuild';
    const isPreBuild = item.section === 'preBuild';
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isDanceBreak = item.section === 'danceBreak' || item.section === 'danceBreakFill';
    const isDanceBreakFill = item.section === 'danceBreakFill';
    const isVerse2B = item.section === 'verse2B';
    const isBridge = item.section === 'bridge';
    const isBridgeBuild = item.section === 'bridgeBuild';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 세련된 메이저7/나인스 일렉피아노 코드 컴핑
    for (const padNote of chord.pad) {
      if (isBridge) {
        // 브릿지에서는 공간감 있는 서스테인 패드
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: padNote,
          instrument: 'epiano',
          gain: 0.11,
        });
      } else if (isDanceBreak) {
        // 댄스 브레이크는 리듬감 있는 짧은 코드 스탭
        events.push({
          beat: startBeat,
          duration: 0.65,
          note: padNote,
          instrument: 'epiano',
          gain: 0.11,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 0.65,
          note: padNote,
          instrument: 'epiano',
          gain: 0.1,
        });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 1.4,
          note: padNote,
          instrument: 'epiano',
          gain: isFinalChorus ? 0.14 : isChorus ? 0.13 : 0.1,
        });
        if (!isEnding && !isIntro) {
          events.push({
            beat: startBeat + 1.5,
            duration: 0.8,
            note: padNote,
            instrument: 'epiano',
            gain: isAnyChorus ? 0.1 : 0.08,
          });
          events.push({
            beat: startBeat + 2.5,
            duration: 1.2,
            note: padNote,
            instrument: 'epiano',
            gain: isAnyChorus ? 0.11 : 0.09,
          });
        }
      }
    }

    // 프리코러스, 브릿지, 코러스, 파이널 코러스, 엔딩의 화려한 신스 스트링
    if (isAnyChorus || isPre || isBridge || isBridgeBuild || isEnding) {
      const stringGain = isFinalChorus
        ? 0.15
        : isChorus
          ? 0.12
          : isBridge || isBridgeBuild
            ? 0.11
            : 0.08;
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.6,
          note: strNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
      // 파이널 코러스에서는 상성부 아르페지오 최고음 스트링 레이어 추가
      if (isFinalChorus && !chord.strings.includes(chord.arp[3])) {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: chord.arp[3],
          instrument: 'strings',
          gain: 0.11,
        });
      }
    }

    // 세련된 펑키 기타/플럭 포인트
    if (!isEnding && !isBridge) {
      let pluckNotes;
      if (isDanceBreak) {
        // 댄스 브레이크 전용 그루비 싱코페이션 플럭
        pluckNotes = [
          { offset: 0, note: chord.arp[0], gain: 0.17 },
          { offset: 0.5, note: chord.arp[1], gain: 0.16 },
          { offset: 1.5, note: chord.arp[2], gain: 0.19 },
          { offset: 2.5, note: chord.arp[3], gain: 0.18 },
          { offset: 3, note: chord.arp[2], gain: 0.16 },
          { offset: 3.5, note: chord.arp[1], gain: 0.17 },
        ];
      } else if (isAnyChorus) {
        pluckNotes = [
          { offset: 0.5, note: chord.arp[1], gain: isFinalChorus ? 0.18 : 0.16 },
          { offset: 1.5, note: chord.arp[2], gain: isFinalChorus ? 0.2 : 0.18 },
          { offset: 2.5, note: chord.arp[3], gain: isFinalChorus ? 0.19 : 0.17 },
          { offset: 3.5, note: chord.arp[2], gain: isFinalChorus ? 0.17 : 0.15 },
        ];
      } else if (isVerse2B || isBridgeBuild) {
        pluckNotes = [
          { offset: 0.5, note: chord.arp[1], gain: 0.14 },
          { offset: 1.5, note: chord.arp[2], gain: 0.15 },
          { offset: 2.5, note: chord.arp[3], gain: 0.15 },
        ];
      } else {
        pluckNotes = [
          { offset: 0.5, note: chord.arp[1], gain: 0.13 },
          { offset: 2.5, note: chord.arp[2], gain: 0.14 },
        ];
      }
      for (const p of pluckNotes) {
        events.push({
          beat: startBeat + p.offset,
          duration: 0.3,
          note: p.note,
          instrument: 'pluck',
          gain: p.gain,
        });
      }
    }

    // 그루비한 펑키 옥타브 베이스 라인
    if (!isIntro) {
      if (isBridge) {
        // 브릿지에서는 묵직하게 깔리는 2박 단위 베이스
        events.push({
          beat: startBeat,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: 0.28,
        });
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: 0.26,
        });
      } else if (isDanceBreak) {
        // 댄스 브레이크 전용 펑키 싱코페이션 슬랩 베이스
        events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'bass', gain: 0.36 });
        events.push({ beat: startBeat + 0.75, duration: 0.4, note: chord.bassHigh, instrument: 'bass', gain: 0.28 });
        events.push({ beat: startBeat + 1.5, duration: 0.45, note: chord.bassHigh, instrument: 'bass', gain: 0.3 });
        events.push({ beat: startBeat + 2, duration: 0.65, note: chord.bass, instrument: 'bass', gain: 0.34 });
        events.push({ beat: startBeat + 2.75, duration: 0.4, note: chord.bassHigh, instrument: 'bass', gain: 0.28 });
        events.push({ beat: startBeat + 3.5, duration: 0.45, note: chord.bassHigh, instrument: 'bass', gain: 0.3 });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.5 : 0.9,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.36 : isChorus ? 0.34 : 0.28,
        });
        if (!isEnding) {
          events.push({
            beat: startBeat + 1.5,
            duration: 0.45,
            note: chord.bassHigh,
            instrument: 'bass',
            gain: isFinalChorus ? 0.3 : isChorus ? 0.28 : 0.22,
          });
          events.push({
            beat: startBeat + 2,
            duration: 0.9,
            note: chord.bass,
            instrument: 'bass',
            gain: isFinalChorus ? 0.34 : isChorus ? 0.32 : 0.26,
          });
          events.push({
            beat: startBeat + 3.5,
            duration: 0.45,
            note: chord.bassHigh,
            instrument: 'bass',
            gain: isFinalChorus ? 0.28 : isChorus ? 0.26 : 0.2,
          });
        }
      }
    }

    // 엔딩 마디는 킥 한 방으로 깔끔하게 마무리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.46 });
      continue;
    }

    // 트렌디한 8분/16분 하이햇
    const hatStep = isAnyChorus || isPreBuild || isBridgeBuild || isDanceBreak ? 0.25 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isQuarter = offset % 1 === 0;
      const isEighth = offset % 0.5 === 0;
      const baseHatGain = isQuarter ? 0.14 : isEighth ? 0.1 : 0.06;
      const hatGain = isOutro || isBridge ? baseHatGain * 0.7 : isFinalChorus ? baseHatGain * 1.1 : baseHatGain;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: hatGain,
      });
    }

    // 펀치감 있는 포온더플로어 킥 및 그루비 드럼 패턴
    if (isIntro || isBridge) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.4 });
    } else if (isAnyChorus || isPreBuild || isBridgeBuild) {
      const kickGain = isFinalChorus ? 0.56 : 0.52;
      for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
        events.push({
          beat: startBeat + beatOffset,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: kickGain,
        });
      }
    } else if (isDanceBreak) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 0.75, duration: 0.16, note: null, instrument: 'kick', gain: 0.36 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2.75, duration: 0.16, note: null, instrument: 'kick', gain: 0.38 });
    } else {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
      if (!isOutro) {
        events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'kick', gain: 0.42 });
      }
    }

    // 스네어 및 빌드업/필인 패턴
    if (!isIntro) {
      if (isPreBuild || isBridgeBuild) {
        // 코러스 직전 8분음표 스네어 빌드업
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.3 });
        events.push({ beat: startBeat + 2, duration: 0.16, note: null, instrument: 'snare', gain: 0.26 });
        events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: 0.32 });
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.36 });
      } else if (isDanceBreakFill) {
        // 댄스 브레이크 마무리 스네어 필인
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.34 });
        events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: 0.34 });
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.36 });
      } else if (isBridge) {
        // 브릿지에서는 여백을 살린 절제된 스네어
        events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'snare', gain: 0.24 });
      } else {
        const snareGain1 = isFinalChorus ? 0.36 : isChorus || isDanceBreak ? 0.34 : 0.28;
        const snareGain2 = isFinalChorus ? 0.38 : isChorus || isDanceBreak ? 0.36 : 0.3;
        events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: snareGain1 });
        events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: snareGain2 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 169개 노트, 쉬움 Lv.2, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 1 },
  { beat: 5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // 1절 벌스 A (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 1 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 13.5, lane: 2 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // 1절 벌스 B (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29.5, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 34, lane: 3, length: 1.5 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 0, length: 1.5 },

  // 프리코러스 (40~56박)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 3 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 2, length: 1.5 },

  // 1절 코러스 1 (56~72박) - 동시타 #1
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 64, lane: 2 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 0 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 69, lane: 1 },
  { beat: 70, lane: 0, length: 1.5 },

  // 1절 코러스 2 (72~88박) - 동시타 #2, #3
  { beat: 72, lane: 1 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 1 },
  { beat: 78, lane: 2, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 1, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 0, length: 1.5 },

  // K-POP 댄스 브레이크 간주 (88~104박) - 동시타 #4
  { beat: 88, lane: 0 },
  { beat: 88, lane: 3 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 1 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 1 },
  { beat: 93.5, lane: 2 },
  { beat: 94, lane: 3, length: 1.5 },
  { beat: 96, lane: 2 },
  { beat: 97, lane: 3 },
  { beat: 98, lane: 2 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 0 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 2, length: 1.5 },

  // 2절 벌스 A 변주 (104~120박)
  { beat: 104, lane: 2 },
  { beat: 105, lane: 1 },
  { beat: 106, lane: 0 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 2 },
  { beat: 109.5, lane: 3 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 0 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 2 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 2 },
  { beat: 117.5, lane: 1 },
  { beat: 118, lane: 0, length: 1.5 },

  // 2절 벌스 B 변주 (120~136박)
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 2 },
  { beat: 126, lane: 3, length: 1.5 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 2 },
  { beat: 130, lane: 1, length: 1.5 },
  { beat: 132, lane: 2 },
  { beat: 133, lane: 3 },
  { beat: 134, lane: 1, length: 1.5 },

  // 브릿지 (136~152박)
  { beat: 136, lane: 1, length: 1.5 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 2, length: 1.5 },
  { beat: 142, lane: 1 },
  { beat: 143, lane: 2 },
  { beat: 144, lane: 3, length: 1.5 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 3, length: 1.5 },

  // 파이널 코러스 1 (152~168박) - 동시타 #5, #6
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 3 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 1, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 3 },
  { beat: 161.5, lane: 2 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 2 },
  { beat: 165, lane: 1 },
  { beat: 166, lane: 0, length: 1.5 },

  // 파이널 코러스 2 (168~184박) - 동시타 #7, #8
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 2 },
  { beat: 173, lane: 1 },
  { beat: 174, lane: 3, length: 1.5 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177.5, lane: 2 },
  { beat: 178, lane: 1, length: 1.5 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 1 },
  { beat: 182, lane: 0, length: 1.5 },

  // 스포트라이트 아웃트로 및 엔딩 (184~200박) - 동시타 롱노트 #9
  { beat: 184, lane: 1 },
  { beat: 185.5, lane: 2 },
  { beat: 186, lane: 3, length: 1.5 },
  { beat: 188, lane: 2 },
  { beat: 189, lane: 1 },
  { beat: 190, lane: 0, length: 1.5 },
  { beat: 192, lane: 1 },
  { beat: 193, lane: 2 },
  { beat: 194, lane: 1, length: 1.5 },
  { beat: 196, lane: 0, length: 2.5 },
  { beat: 196, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'G5';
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

export const pinkSpotlight = {
  id: 'pink-spotlight',
  title: '핑크 스포트라이트',
  subtitle: 'Pink Spotlight',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#ff8fd8',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
