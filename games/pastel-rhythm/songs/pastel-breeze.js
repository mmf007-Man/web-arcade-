// 파스텔 브리즈 - 통통 튀는 스타카토와 재지한 7th/9th 보이싱의 시부야케이 파스텔 팝 및 4키 보통 채보

const BPM = 118;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'vibraphone';
const PREVIEW_START_BEAT = 52;

// 시부야케이 파스텔 팝 전용 오디오 프로파일 (산뜻한 고역과 경쾌한 슬랩 베이스)
const AUDIO_PROFILE = {
  reverbReturn: 0.26,
  lowShelfGainDb: 3.0,
  highShelfGainDb: 2.4,
  compThreshold: -8,
};

// 코드 진행별 구성음 정의 (C 메이저 7th/9th + 파이널 클라이막스 D 메이저 전조)
const CHORDS = {
  // C 메이저 시부야케이 코드군
  Fmaj7: { bass: 'F2', bassHigh: 'F3', pad: ['F3', 'A3', 'C4', 'E4', 'G4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  G6: { bass: 'G2', bassHigh: 'G3', pad: ['G3', 'B3', 'D4', 'E4', 'A4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  G7: { bass: 'G2', bassHigh: 'G3', pad: ['F3', 'A3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'F5'] },
  Em7: { bass: 'E2', bassHigh: 'E3', pad: ['E3', 'G3', 'B3', 'D4', 'F#4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Am7: { bass: 'A2', bassHigh: 'A3', pad: ['G3', 'A3', 'C4', 'E4', 'B4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Dm7: { bass: 'D2', bassHigh: 'D3', pad: ['D3', 'F3', 'A3', 'C4', 'E4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Cmaj7: { bass: 'C2', bassHigh: 'C3', pad: ['C3', 'E3', 'G3', 'B3', 'D4'], arp: ['C4', 'E4', 'G4', 'B4'] },
  // D 메이저(+2반음 전조) 코드군
  A7: { bass: 'A2', bassHigh: 'A3', pad: ['G3', 'B3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'G5'] },
  Gmaj7: { bass: 'G2', bassHigh: 'G3', pad: ['G3', 'B3', 'D4', 'F#4', 'A4'], arp: ['G4', 'B4', 'D5', 'F#5'] },
  A6: { bass: 'A2', bassHigh: 'A3', pad: ['A3', 'C#4', 'E4', 'F#4', 'B4'], arp: ['A4', 'C#5', 'E5', 'F#5'] },
  'F#m7': { bass: 'F#2', bassHigh: 'F#3', pad: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#4', 'A4', 'C#5', 'E5'] },
  Bm7: { bass: 'B2', bassHigh: 'B3', pad: ['A3', 'B3', 'D4', 'F#4', 'C#5'], arp: ['B4', 'D5', 'F#5', 'A5'] },
  Em7D: { bass: 'E2', bassHigh: 'E3', pad: ['E3', 'G3', 'B3', 'D4', 'F#4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Dmaj7: { bass: 'D2', bassHigh: 'D3', pad: ['D3', 'F#3', 'A3', 'C#4', 'E4'], arp: ['D4', 'F#4', 'A4', 'C#5'] },
};

// 마디별 코드 진행 (총 51마디 = 204박, 118 BPM 기준 약 103.7초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 오르골 + 피치카토 미니멀 도입
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'G6', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 로즈EP + 슬랩베이스 + 피치카토
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Em7', section: 'verseA' },
  { bar: 5, chord: 'Am7', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Dm7', section: 'verseB' },
  { bar: 7, chord: 'G7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cmaj7', section: 'verseB' },
  // 1절 프리코러스 & 빌드업 (마디 10~13, 40~56박): 55.5~56박 무음 브레이크!
  { bar: 10, chord: 'Fmaj7', section: 'pre' },
  { bar: 11, chord: 'G6', section: 'pre' },
  { bar: 12, chord: 'Em7', section: 'pre' },
  { bar: 13, chord: 'G7', section: 'preBuild' },
  // 1코러스 (마디 14~21, 56~88박): 비브라폰 + 브라스 스탭 + 슬랩베이스
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  { bar: 18, chord: 'Dm7', section: 'chorus' },
  { bar: 19, chord: 'G7', section: 'chorus' },
  { bar: 20, chord: 'Cmaj7', section: 'chorus' },
  { bar: 21, chord: 'Am7', section: 'chorus' },
  // 브릿지: 오르골(bell) + 피치카토 투명한 정적 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Fmaj7', section: 'bridge' },
  { bar: 23, chord: 'G6', section: 'bridge' },
  { bar: 24, chord: 'Em7', section: 'bridge' },
  { bar: 25, chord: 'Am7', section: 'bridge' },
  // 2절 경쾌한 8분 스타카토 변주 (마디 26~33, 104~136박)
  { bar: 26, chord: 'Fmaj7', section: 'verse2' },
  { bar: 27, chord: 'G7', section: 'verse2' },
  { bar: 28, chord: 'Em7', section: 'verse2' },
  { bar: 29, chord: 'Am7', section: 'verse2' },
  { bar: 30, chord: 'Dm7', section: 'verse2' },
  { bar: 31, chord: 'G7', section: 'verse2' },
  { bar: 32, chord: 'Cmaj7', section: 'verse2' },
  { bar: 33, chord: 'Cmaj7', section: 'verse2' },
  // 파이널 빌드업: D 메이저 전조 피벗 A7 + 클랩 가속 롤 (마디 34~37, 136~152박)
  { bar: 34, chord: 'Fmaj7', section: 'pre2' },
  { bar: 35, chord: 'G6', section: 'pre2' },
  { bar: 36, chord: 'Em7', section: 'pre2' },
  { bar: 37, chord: 'A7', section: 'pre2Build' },
  // 파이널 클라이막스: C -> D(+2반음) 전조! 비브라폰 + 브라스 + 슬랩베이스 (마디 38~45, 152~184박)
  { bar: 38, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'A7', section: 'finalChorus' },
  { bar: 40, chord: 'F#m7', section: 'finalChorus' },
  { bar: 41, chord: 'Bm7', section: 'finalChorus' },
  { bar: 42, chord: 'Em7D', section: 'finalChorus' },
  { bar: 43, chord: 'A7', section: 'finalChorus' },
  { bar: 44, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 45, chord: 'Bm7', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~50, 184~204박): D 메이저 파스텔 여운
  { bar: 46, chord: 'Gmaj7', section: 'outro' },
  { bar: 47, chord: 'A6', section: 'outro' },
  { bar: 48, chord: 'Em7D', section: 'outroSoft' },
  { bar: 49, chord: 'A6', section: 'outroSoft' },
  { bar: 50, chord: 'Dmaj7', section: 'ending' },
];

// 섹션별 키음 멜로디 이벤트 (bell -> rhodes -> vibraphone -> bell 브릿지 -> 전조 vibraphone+brass)
const MELODY_EVENTS = [
  // 인트로 오르골 워밍업 (4~8박)
  { beat: 4, duration: 0.45, note: 'D5', instrument: 'bell', gain: 0.25 },
  { beat: 4.5, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 5.5, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.27 },
  { beat: 6.5, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.27 },

  // 1절 A 파트 (8~24박, 로즈EP 스타카토 당김음)
  { beat: 8, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 8.5, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 9.5, duration: 0.5, note: 'A5', instrument: 'rhodes', gain: 0.3 },
  { beat: 10.5, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.28 },
  { beat: 11, duration: 0.5, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 12, duration: 0.5, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: 13, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 13.5, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 14.5, duration: 1.0, note: 'A5', instrument: 'rhodes', gain: 0.31 },
  { beat: 16, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 16.5, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 17.5, duration: 0.5, note: 'D5', instrument: 'rhodes', gain: 0.28 },
  { beat: 18.5, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 19, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 20, duration: 0.75, note: 'A5', instrument: 'rhodes', gain: 0.31 },
  { beat: 21.5, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 22.5, duration: 1.0, note: 'E5', instrument: 'rhodes', gain: 0.3 },

  // 1절 B 파트 (24~40박, 로즈EP -> 오르골 장식)
  { beat: 24, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 25, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 25.5, duration: 0.45, note: 'D5', instrument: 'rhodes', gain: 0.28 },
  { beat: 26.5, duration: 0.5, note: 'C5', instrument: 'rhodes', gain: 0.28 },
  { beat: 27, duration: 0.5, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: 28, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 29.5, duration: 0.5, note: 'A5', instrument: 'rhodes', gain: 0.31 },
  { beat: 30.5, duration: 1.0, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 32, duration: 0.75, note: 'E5', instrument: 'rhodes', gain: 0.3 },
  { beat: 33, duration: 0.45, note: 'D5', instrument: 'rhodes', gain: 0.28 },
  { beat: 33.5, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.29 },
  { beat: 34.5, duration: 1.0, note: 'C5', instrument: 'rhodes', gain: 0.3 },
  { beat: 36, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 36.5, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.27 },
  { beat: 37, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 37.5, duration: 0.45, note: 'E5', instrument: 'bell', gain: 0.27 },
  { beat: 38.5, duration: 1.0, note: 'G5', instrument: 'bell', gain: 0.29 },

  // 1절 프리코러스 & 빌드업 (40~56박, 비브라폰 + 55.5~56박 무음 브레이크!)
  { beat: 40, duration: 0.75, note: 'A5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 41, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 41.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 42.5, duration: 1.0, note: 'C6', instrument: 'vibraphone', gain: 0.32 },
  { beat: 44, duration: 0.75, note: 'B5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 45, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 45.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 46.5, duration: 1.0, note: 'D5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 48, duration: 0.5, note: 'E5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 49, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 50, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 51, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 52, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 53, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 54, duration: 1.0, note: 'B5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 54, duration: 1.0, note: 'G5', instrument: 'brass', gain: 0.28 },

  // 1코러스 (56~88박, 비브라폰 + 브라스 스탭 시부야케이 훅!)
  { beat: 56, duration: 0.5, note: 'C6', instrument: 'vibraphone', gain: 0.34 },
  { beat: 56, duration: 0.5, note: 'A5', instrument: 'brass', gain: 0.27 },
  { beat: 56.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 57.5, duration: 0.45, note: 'C6', instrument: 'vibraphone', gain: 0.33 },
  { beat: 58, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 59, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 60, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 60.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 61.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 62.5, duration: 1.0, note: 'G5', instrument: 'vibraphone', gain: 0.33 },

  { beat: 64, duration: 0.5, note: 'E5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 64, duration: 0.5, note: 'B4', instrument: 'brass', gain: 0.26 },
  { beat: 64.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 65.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 66, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 67, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 68, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 68.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 69.5, duration: 0.45, note: 'E5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 70.5, duration: 1.0, note: 'C5', instrument: 'vibraphone', gain: 0.32 },

  { beat: 72, duration: 0.5, note: 'F5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 72, duration: 0.5, note: 'D5', instrument: 'brass', gain: 0.26 },
  { beat: 72.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 73.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 74, duration: 0.5, note: 'C6', instrument: 'vibraphone', gain: 0.34 },
  { beat: 75, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 76, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 76.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 77.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 78.5, duration: 1.0, note: 'D6', instrument: 'vibraphone', gain: 0.35 },

  { beat: 80, duration: 0.75, note: 'C6', instrument: 'vibraphone', gain: 0.35 },
  { beat: 80, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.28 },
  { beat: 81, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 81.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 82.5, duration: 1.0, note: 'E5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 84, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 85.5, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 86.5, duration: 1.0, note: 'E5', instrument: 'vibraphone', gain: 0.32 },

  // 브릿지: 오르골(bell) + 피치카토 투명한 정적 (88~104박)
  { beat: 88, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 89.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 90.5, duration: 1.25, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 92, duration: 1.0, note: 'D5', instrument: 'bell', gain: 0.28 },
  { beat: 93.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.27 },
  { beat: 94.5, duration: 1.25, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 96, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.29 },
  { beat: 97.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 98.5, duration: 1.25, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 100, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 101.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 102.5, duration: 1.25, note: 'E5', instrument: 'bell', gain: 0.29 },

  // 2절 경쾌한 8분 스타카토 변주 (104~136박, 로즈EP -> 비브라폰)
  { beat: 104, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.3 },
  { beat: 104.5, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 105, duration: 0.5, note: 'A5', instrument: 'rhodes', gain: 0.31 },
  { beat: 106, duration: 0.45, note: 'C6', instrument: 'rhodes', gain: 0.32 },
  { beat: 106.5, duration: 0.45, note: 'A5', instrument: 'rhodes', gain: 0.3 },
  { beat: 107, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 108, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 109, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 110, duration: 1.25, note: 'B5', instrument: 'rhodes', gain: 0.32 },
  { beat: 112, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 112.5, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.3 },
  { beat: 113, duration: 0.5, note: 'D5', instrument: 'rhodes', gain: 0.3 },
  { beat: 114, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.3 },
  { beat: 114.5, duration: 0.45, note: 'G5', instrument: 'rhodes', gain: 0.31 },
  { beat: 115, duration: 0.5, note: 'B5', instrument: 'rhodes', gain: 0.32 },
  { beat: 116, duration: 0.5, note: 'A5', instrument: 'rhodes', gain: 0.32 },
  { beat: 117, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 118, duration: 1.25, note: 'E5', instrument: 'rhodes', gain: 0.31 },

  { beat: 120, duration: 0.45, note: 'F5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 120.5, duration: 0.45, note: 'E5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 121, duration: 0.5, note: 'D5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 122, duration: 0.5, note: 'F5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 123, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 124, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 125, duration: 0.5, note: 'F5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 126, duration: 1.25, note: 'D5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 128, duration: 0.5, note: 'E5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 129, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 129.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 130.5, duration: 1.0, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 132, duration: 0.45, note: 'E5', instrument: 'bell', gain: 0.29 },
  { beat: 132.5, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 133, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 133.5, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 134.5, duration: 1.0, note: 'C6', instrument: 'bell', gain: 0.32 },

  // 파이널 빌드업 (136~152박, A7 전조 피벗 + 151.5~152박 무음 브레이크!)
  { beat: 136, duration: 0.75, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 137, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 137.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 138.5, duration: 1.0, note: 'C6', instrument: 'vibraphone', gain: 0.33 },
  { beat: 140, duration: 0.75, note: 'B5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 141, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 141.5, duration: 0.45, note: 'G5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 142.5, duration: 1.0, note: 'D5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 144, duration: 0.5, note: 'E5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 145, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 146, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 147, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 148, duration: 0.5, note: 'A5', instrument: 'brass', gain: 0.34 },
  { beat: 149, duration: 0.5, note: 'B5', instrument: 'brass', gain: 0.35 },
  { beat: 150, duration: 1.0, note: 'C#6', instrument: 'brass', gain: 0.37 },
  { beat: 150, duration: 1.0, note: 'A5', instrument: 'vibraphone', gain: 0.3 },

  // 파이널 클라이막스 1 (152~168박, C -> D(+2반음) 전조! 비브라폰 + 브라스 폭발!)
  { beat: 152, duration: 0.5, note: 'D6', instrument: 'vibraphone', gain: 0.36 },
  { beat: 152, duration: 0.5, note: 'B5', instrument: 'brass', gain: 0.31 },
  { beat: 152.5, duration: 0.45, note: 'C#6', instrument: 'vibraphone', gain: 0.34 },
  { beat: 153.5, duration: 0.45, note: 'D6', instrument: 'vibraphone', gain: 0.36 },
  { beat: 154, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 155, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 156, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 156, duration: 0.5, note: 'E5', instrument: 'brass', gain: 0.29 },
  { beat: 156.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 157.5, duration: 0.45, note: 'C#6', instrument: 'vibraphone', gain: 0.35 },
  { beat: 158.5, duration: 1.0, note: 'A5', instrument: 'vibraphone', gain: 0.35 },

  { beat: 160, duration: 0.5, note: 'F#5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 160, duration: 0.5, note: 'C#5', instrument: 'brass', gain: 0.29 },
  { beat: 160.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 161.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 162, duration: 0.5, note: 'C#6', instrument: 'vibraphone', gain: 0.36 },
  { beat: 163, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 164, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.36 },
  { beat: 164.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 165.5, duration: 0.45, note: 'F#5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 166.5, duration: 1.0, note: 'D5', instrument: 'vibraphone', gain: 0.34 },

  // 파이널 클라이막스 2 (168~184박, D 메이저 상쾌한 그랜드 피날레)
  { beat: 168, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.36 },
  { beat: 168, duration: 0.5, note: 'E5', instrument: 'brass', gain: 0.3 },
  { beat: 168.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 169.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 170, duration: 0.5, note: 'D6', instrument: 'vibraphone', gain: 0.37 },
  { beat: 171, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 172, duration: 0.5, note: 'C#6', instrument: 'vibraphone', gain: 0.37 },
  { beat: 172, duration: 0.5, note: 'G5', instrument: 'brass', gain: 0.3 },
  { beat: 172.5, duration: 0.45, note: 'B5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 173.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 174.5, duration: 1.0, note: 'E6', instrument: 'vibraphone', gain: 0.38 },

  { beat: 176, duration: 0.75, note: 'D6', instrument: 'vibraphone', gain: 0.38 },
  { beat: 176, duration: 0.75, note: 'F#5', instrument: 'brass', gain: 0.31 },
  { beat: 177, duration: 0.45, note: 'C#6', instrument: 'vibraphone', gain: 0.35 },
  { beat: 177.5, duration: 0.45, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 178.5, duration: 1.0, note: 'F#5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 180, duration: 0.75, note: 'B5', instrument: 'vibraphone', gain: 0.36 },
  { beat: 180, duration: 0.75, note: 'F#5', instrument: 'brass', gain: 0.3 },
  { beat: 181.5, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 182.5, duration: 1.0, note: 'F#5', instrument: 'vibraphone', gain: 0.35 },

  // 아웃트로 & 엔딩 (184~204박, D 메이저 오르골 + 비브라폰 여운)
  { beat: 184, duration: 0.75, note: 'G5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 185.5, duration: 0.5, note: 'B5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 186.5, duration: 1.0, note: 'A5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 188, duration: 0.75, note: 'E5', instrument: 'vibraphone', gain: 0.27 },
  { beat: 189.5, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.27 },
  { beat: 190.5, duration: 1.0, note: 'C#6', instrument: 'vibraphone', gain: 0.28 },
  { beat: 192, duration: 1.25, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 194, duration: 1.25, note: 'F#5', instrument: 'bell', gain: 0.26 },
  { beat: 196, duration: 1.25, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 198, duration: 1.25, note: 'C#6', instrument: 'bell', gain: 0.27 },
  { beat: 200, duration: 3.0, note: 'D6', instrument: 'bell', gain: 0.3 },
  { beat: 200, duration: 3.0, note: 'F#5', instrument: 'vibraphone', gain: 0.26 },
];

// 반주(로즈EP 9th 코드, 피치카토, 브라스 스탭, 슬랩베이스, 클랩, 셰이커, 오픈햇, 라이저, 크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 인트로 오프닝 오르골 반짝임 (0~4박)
  events.push({ beat: 0, duration: 0.5, note: 'C5', instrument: 'bell', gain: 0.2 });
  events.push({ beat: 0.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.2 });
  events.push({ beat: 1, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 });
  events.push({ beat: 1.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.2 });
  events.push({ beat: 2, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.22 });

  // 엔딩 여운 아르페지오 (Dmaj7)
  events.push({ beat: 200.5, duration: 2.8, note: 'A5', instrument: 'bell', gain: 0.18 });
  events.push({ beat: 201, duration: 2.5, note: 'C#6', instrument: 'bell', gain: 0.18 });
  events.push({ beat: 201.5, duration: 2.2, note: 'F#5', instrument: 'pizzicato', gain: 0.14 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isPreBuild = sec === 'preBuild';
    const isPre2Build = sec === 'pre2Build';
    const isBuild = isPreBuild || isPre2Build;
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = sec === 'bridge';
    const isOutro = sec === 'outro' || sec === 'outroSoft';
    const isOutroSoft = sec === 'outroSoft';
    const isEnding = sec === 'ending';

    // 코러스·파이널 클라이막스 크래시 심벌
    if (item.bar === 14 || item.bar === 38) {
      events.push({
        beat: startBeat,
        duration: 2.4,
        note: null,
        instrument: 'crash',
        gain: item.bar === 38 ? 0.36 : 0.3,
      });
    } else if (item.bar === 18 || item.bar === 42) {
      events.push({ beat: startBeat, duration: 2.0, note: null, instrument: 'crash', gain: 0.26 });
    }

    // 빌드업 라이저 (무음 브레이크 직전 3.5박 상승!)
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.24 });
    } else if (isPre2Build) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.3 });
    }

    // 로즈EP 재지 7th/9th 코드 컴핑 (브릿지는 오르골+피치카토 정적을 위해 생략!)
    if (!isBridge) {
      for (const padNote of chord.pad) {
        if (isBuild) {
          events.push({ beat: startBeat, duration: 1.4, note: padNote, instrument: 'rhodes', gain: 0.1 });
          events.push({ beat: startBeat + 1.5, duration: 1.5, note: padNote, instrument: 'rhodes', gain: 0.11 });
        } else {
          events.push({
            beat: startBeat,
            duration: isEnding ? 3.8 : 1.6,
            note: padNote,
            instrument: 'rhodes',
            gain: isFinalChorus ? 0.12 : isChorus ? 0.11 : 0.09,
          });
          if (!isEnding && !isIntro && !isOutroSoft) {
            events.push({
              beat: startBeat + 2.5,
              duration: 1.2,
              note: padNote,
              instrument: 'rhodes',
              gain: isFinalChorus ? 0.1 : isChorus ? 0.09 : 0.075,
            });
          }
        }
      }
    }

    // 피치카토 통통 튀는 스타카토 아르페지오 (인트로, 벌스, 브릿지, 코러스, 파이널!)
    if (!isBuild && !isEnding) {
      const pOffsets = isBridge
        ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
        : isAnyChorus
          ? [0, 0.5, 1.5, 2, 2.5, 3.5]
          : [0, 1, 2, 3];
      const pGain = isBridge ? 0.15 : isFinalChorus ? 0.145 : isChorus ? 0.13 : 0.115;
      pOffsets.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.28,
          note: chord.arp[idx % 4],
          instrument: 'pizzicato',
          gain: idx % 2 === 0 ? pGain : pGain * 0.85,
        });
      });
    }

    // 시부야케이 브라스 펀치 스탭 (코러스 & 파이널 클라이막스!)
    if (isAnyChorus) {
      const brGain = isFinalChorus ? 0.155 : 0.125;
      events.push({ beat: startBeat, duration: 0.4, note: chord.arp[2], instrument: 'brass', gain: brGain });
      events.push({ beat: startBeat + 1.5, duration: 0.35, note: chord.arp[3], instrument: 'brass', gain: brGain * 0.9 });
      if (isFinalChorus) {
        events.push({ beat: startBeat + 2.5, duration: 0.4, note: chord.arp[2], instrument: 'brass', gain: brGain });
        events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord.arp[3], instrument: 'brass', gain: brGain * 0.92 });
      }
    }

    // 슬랩 베이스 그루브 (인트로·브릿지 정적 제외, 빌드업 3.5~4박 무음 브레이크 준수!)
    if (!isIntro && !isBridge) {
      if (isEnding) {
        events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'slapBass', gain: 0.32 });
      } else if (isBuild) {
        events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'slapBass', gain: 0.3 });
        events.push({ beat: startBeat + 1, duration: 0.8, note: chord.bassHigh, instrument: 'slapBass', gain: 0.26 });
        events.push({ beat: startBeat + 2, duration: 0.8, note: chord.bass, instrument: 'slapBass', gain: 0.32 });
      } else {
        const sbGain = isFinalChorus ? 0.35 : isChorus ? 0.33 : 0.28;
        events.push({ beat: startBeat, duration: 0.85, note: chord.bass, instrument: 'slapBass', gain: sbGain });
        if (!isOutroSoft) {
          events.push({ beat: startBeat + 1.5, duration: 0.35, note: chord.bassHigh, instrument: 'slapBass', gain: sbGain * 0.78 });
          events.push({ beat: startBeat + 2, duration: 0.85, note: chord.bass, instrument: 'slapBass', gain: sbGain * 0.92 });
          events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord.bassHigh, instrument: 'slapBass', gain: sbGain * 0.8 });
        }
      }
    }

    // 엔딩은 부드러운 킥 한 방으로 마무리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.42 });
      continue;
    }

    // 브릿지: 오르골+피치카토 투명한 정적을 위해 타악기 완전 휴지!
    if (isBridge) {
      continue;
    }

    // 빌드업 마디: 클랩 가속 롤 + 0.5박 무음 브레이크!
    if (isBuild) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      const stepSize = isPre2Build ? 0.25 : 0.5;
      const steps = Math.floor(3.5 / stepSize);
      for (let i = 0; i < steps; i += 1) {
        events.push({
          beat: startBeat + i * stepSize,
          duration: 0.12,
          note: null,
          instrument: 'clap',
          gain: 0.2 + (i / steps) * 0.18,
        });
      }
      // startBeat + 3.5 ~ startBeat + 4 는 무음 브레이크!
      continue;
    }

    // 셰이커 8분 그루브 + 오프비트 오픈햇
    const shakerStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += shakerStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'shaker',
        gain: isOffbeat ? 0.09 : isFinalChorus ? 0.15 : 0.13,
      });
    }
    if (isAnyChorus) {
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'openHat', gain: isFinalChorus ? 0.16 : 0.13 });
      events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'openHat', gain: isFinalChorus ? 0.17 : 0.14 });
    }

    // 경쾌한 킥 + 2·4박 핸드클랩
    if (!isIntro) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.54 : 0.48 });
      if (!isOutroSoft) {
        events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.48 : 0.44 });
        if (isAnyChorus) {
          events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
        }
        const clapGain = isFinalChorus ? 0.34 : isChorus ? 0.3 : 0.26;
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'clap', gain: clapGain });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'clap', gain: clapGain * 1.05 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 222개 노트, 보통 Lv.3, 통통 튀는 시부야케이 스타카토 패턴, 교차 홀드 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 4.5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3, length: 1.0 },

  // 1절 A 파트 (8~24박, 로즈EP)
  { beat: 8, lane: 1 },
  { beat: 8.5, lane: 2 },
  { beat: 9.5, lane: 3 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 13.5, lane: 2 },
  { beat: 14.5, lane: 3, length: 1.0 },
  { beat: 16, lane: 3 },
  { beat: 16.5, lane: 2 },
  { beat: 17.5, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 3 },
  { beat: 21.5, lane: 2 },
  { beat: 22.5, lane: 1, length: 1.0 },

  // 1절 B 파트 (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 0 },
  { beat: 26.5, lane: 1 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 2 },
  { beat: 29.5, lane: 3 },
  { beat: 30.5, lane: 2, length: 1.0 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 0 },
  { beat: 33.5, lane: 1 },
  { beat: 34.5, lane: 0, length: 1.0 },
  { beat: 36, lane: 1 },
  { beat: 36.5, lane: 2 },
  { beat: 37, lane: 3 },
  { beat: 37.5, lane: 2 },
  { beat: 38.5, lane: 3, length: 1.0 },

  // 1절 프리코러스 & 빌드업 (40~56박, 55.5~56박 무음 브레이크!)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42.5, lane: 3, length: 1.0 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 0 },
  { beat: 46.5, lane: 0, length: 1.0 },
  { beat: 48, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.0 },
  { beat: 54, lane: 2, length: 1.0 },

  // 1코러스 (56~88박, 비브라폰 + 브라스 스탭)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 56.5, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 0 },
  { beat: 60.5, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62.5, lane: 3, length: 1.0 },

  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 64.5, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 68.5, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70.5, lane: 0, length: 1.0 },

  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 72.5, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 1 },
  { beat: 76.5, lane: 2 },
  { beat: 77.5, lane: 3 },
  { beat: 78.5, lane: 3, length: 1.0 },

  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82.5, lane: 0, length: 1.0 },
  { beat: 84, lane: 2 },
  { beat: 85.5, lane: 1 },
  { beat: 86.5, lane: 2, length: 1.0 },

  // 브릿지: 오르골 + 피치카토 투명한 정적 (88~104박)
  { beat: 88, lane: 1 },
  { beat: 89.5, lane: 2 },
  { beat: 90.5, lane: 3, length: 1.25 },
  { beat: 92, lane: 2 },
  { beat: 93.5, lane: 1 },
  { beat: 94.5, lane: 0, length: 1.25 },
  { beat: 96, lane: 1 },
  { beat: 97.5, lane: 2 },
  { beat: 98.5, lane: 3, length: 1.25 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 1 },
  { beat: 102.5, lane: 0, length: 1.25 },

  // 2절 경쾌한 8분 스타카토 변주 (104~136박)
  { beat: 104, lane: 0 },
  { beat: 104.5, lane: 1 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 3 },
  { beat: 106.5, lane: 2 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 0 },
  { beat: 109, lane: 1 },
  { beat: 110, lane: 2, length: 1.25 },
  { beat: 112, lane: 3 },
  { beat: 112.5, lane: 2 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 2 },
  { beat: 114.5, lane: 3 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 1, length: 1.25 },

  { beat: 120, lane: 2 },
  { beat: 120.5, lane: 1 },
  { beat: 121, lane: 0 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 3 },
  { beat: 125, lane: 2 },
  { beat: 126, lane: 1, length: 1.25 },
  { beat: 128, lane: 0 },
  { beat: 129, lane: 1 },
  { beat: 129.5, lane: 2 },
  { beat: 130.5, lane: 3, length: 1.0 },
  { beat: 132, lane: 1 },
  { beat: 132.5, lane: 2 },
  { beat: 133, lane: 3 },
  { beat: 133.5, lane: 2 },
  { beat: 134.5, lane: 3, length: 1.0 },

  // 파이널 빌드업 (136~152박, 151.5~152박 무음 브레이크!)
  { beat: 136, lane: 0 },
  { beat: 137, lane: 1 },
  { beat: 137.5, lane: 2 },
  { beat: 138.5, lane: 3, length: 1.0 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 1 },
  { beat: 141.5, lane: 0 },
  { beat: 142.5, lane: 1, length: 1.0 },
  { beat: 144, lane: 0 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 0, length: 1.0 },
  { beat: 150, lane: 3, length: 1.0 },

  // 파이널 클라이막스 1 (152~168박, D 메이저 전조! 동시타 강화)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 152.5, lane: 2 },
  { beat: 153.5, lane: 3 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 0 },
  { beat: 156, lane: 2 },
  { beat: 156.5, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158.5, lane: 3, length: 1.0 },

  { beat: 160, lane: 1 },
  { beat: 160, lane: 3 },
  { beat: 160.5, lane: 0 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 3 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 1 },
  { beat: 164.5, lane: 2 },
  { beat: 165.5, lane: 1 },
  { beat: 166.5, lane: 0, length: 1.0 },

  // 파이널 클라이막스 2 (168~184박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 2 },
  { beat: 168.5, lane: 1 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 3 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 1 },
  { beat: 172, lane: 3 },
  { beat: 172.5, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174.5, lane: 2, length: 1.0 },

  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178.5, lane: 0, length: 1.0 },
  { beat: 180, lane: 1 },
  { beat: 180, lane: 3 },
  { beat: 181.5, lane: 2 },
  { beat: 182.5, lane: 1, length: 1.0 },

  // 아웃트로 & 엔딩 (184~203박)
  { beat: 184, lane: 0 },
  { beat: 185.5, lane: 1 },
  { beat: 186.5, lane: 2, length: 1.0 },
  { beat: 188, lane: 3 },
  { beat: 189.5, lane: 2 },
  { beat: 190.5, lane: 1, length: 1.0 },
  { beat: 192, lane: 0, length: 1.25 },
  { beat: 194, lane: 2, length: 1.25 },
  { beat: 196, lane: 1, length: 1.25 },
  { beat: 198, lane: 3, length: 1.25 },
  { beat: 200, lane: 0, length: 3.0 },
  { beat: 200, lane: 3, length: 3.0 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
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
  return chord.arp[1] || 'E5';
}

// 섹션별 키음 악기를 유지하며 멜로디 이벤트를 채보 노트에 매핑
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
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
