// 숲속의 피리 - 플루트·켈틱 피들·하프·나일론기타·보드란 북이 어우러진 켈틱 판타지 및 4키 채보 (전면 리뉴얼)

const BPM = 104;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'flute';

// 로비 미리듣기 시작 박자 (1절 프리코러스 끝 빌드업 ~ 1후렴 축제 하이라이트)
const PREVIEW_START_BEAT = 52;

// 맑은 숲속 잔향과 경쾌한 보드란 북 어택을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.36,
  lowShelfGainDb: 2.5,
  highShelfGainDb: 2.0,
  compThreshold: -7,
};

// 코드 진행별 구성음 정의 (G 메이저 켈틱 모달 + 파이널 +2반음 전조 A 메이저)
const CHORDS = {
  // G 메이저 계열
  Gmaj7: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'B4', 'D5', 'F#5'], fiddle: ['D5', 'B4'] },
  Dadd9: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'E4'], arp: ['D4', 'F#4', 'A4', 'E5'], fiddle: ['A4', 'F#5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'], fiddle: ['B4', 'G5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'], fiddle: ['G4', 'E5'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'F#4', 'A4'], arp: ['B4', 'D5', 'F#5', 'A5'], fiddle: ['F#5', 'D5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'], fiddle: ['E5', 'C5'] },
  // A 메이저 계열 (파이널 +2반음 전조!)
  Amaj7: { bass: 'A2', pad: ['A3', 'C#4', 'E4', 'G#4'], arp: ['A4', 'C#5', 'E5', 'G#5'], fiddle: ['E5', 'C#5'] },
  Eadd9: { bass: 'E2', pad: ['E3', 'G#3', 'B3', 'F#4'], arp: ['E4', 'G#4', 'B4', 'F#5'], fiddle: ['B4', 'G#5'] },
  Fsm7: { bass: 'F#2', pad: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#4', 'A4', 'C#5', 'E5'], fiddle: ['C#5', 'A5'] },
  Dmaj7: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['D4', 'F#4', 'A4', 'C#5'], fiddle: ['A4', 'F#5'] },
  Csm7: { bass: 'C#2', pad: ['C#3', 'E3', 'G#3', 'B3'], arp: ['C#5', 'E5', 'G#5', 'B5'], fiddle: ['G#5', 'E5'] },
  Bm7_A: { bass: 'B2', pad: ['B3', 'D4', 'F#4', 'A4'], arp: ['B4', 'D5', 'F#5', 'A5'], fiddle: ['F#5', 'D5'] },
};

// 마디별 코드 진행 (총 45마디 = 180박, 약 103.8초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 나일론기타 + 켈틱 하프 미니멀 서주
  { bar: 0, chord: 'Gmaj7', section: 'intro' },
  { bar: 1, chord: 'Dadd9', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 켈틱 지그/릴 3+3+2 플루트 & 보드란 북
  { bar: 2, chord: 'Gmaj7', section: 'verseA' },
  { bar: 3, chord: 'Dadd9', section: 'verseA' },
  { bar: 4, chord: 'Em7', section: 'verseA' },
  { bar: 5, chord: 'Cmaj7', chord2: 'Dadd9', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 켈틱 피들(violin) 응답 + 피치카토
  { bar: 6, chord: 'Gmaj7', section: 'verseB' },
  { bar: 7, chord: 'Bm7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', section: 'verseB' },
  { bar: 9, chord: 'Dadd9', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박): 상승 빌드업 + 라이저 + 55~56박 무음 브레이크
  { bar: 10, chord: 'Em7', section: 'pre' },
  { bar: 11, chord: 'Cmaj7', section: 'pre' },
  { bar: 12, chord: 'Gmaj7', section: 'pre' },
  { bar: 13, chord: 'Dadd9', section: 'pre' },
  // 1후렴 (마디 14~19, 56~80박): 크래시 폭발, 플루트+피들+하프+보드란 북 숲의 축제
  { bar: 14, chord: 'Gmaj7', section: 'chorus' },
  { bar: 15, chord: 'Dadd9', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Cmaj7', section: 'chorus' },
  { bar: 18, chord: 'Am7', section: 'chorus' },
  { bar: 19, chord: 'Dadd9', section: 'chorus' },
  // 브릿지 (마디 20~25, 80~104박): 드럼·베이스 제거, 켈틱 하프(pluck)+나일론기타 정적!
  { bar: 20, chord: 'Em7', section: 'bridge' },
  { bar: 21, chord: 'Cmaj7', section: 'bridge' },
  { bar: 22, chord: 'Gmaj7', section: 'bridge' },
  { bar: 23, chord: 'Dadd9', section: 'bridge' },
  { bar: 24, chord: 'Am7', section: 'bridge' },
  { bar: 25, chord: 'Dadd9', section: 'bridge' },
  // 2절 (마디 26~29, 104~120박): 피들(violin) 리드 켈틱 릴 변주
  { bar: 26, chord: 'Gmaj7', section: 'verse2' },
  { bar: 27, chord: 'Dadd9', section: 'verse2' },
  { bar: 28, chord: 'Em7', section: 'verse2' },
  { bar: 29, chord: 'Cmaj7', section: 'verse2' },
  // 파이널 빌드업 (마디 30~33, 120~136박): 라이저 + 보드란 북 가속 롤 + 135~136박 무음 브레이크
  { bar: 30, chord: 'Bm7', section: 'finalBuild' },
  { bar: 31, chord: 'Em7', section: 'finalBuild' },
  { bar: 32, chord: 'Cmaj7', section: 'finalBuild' },
  { bar: 33, chord: 'Dadd9', chord2: 'Eadd9', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 34~41, 136~168박): G -> A (+2반음 전조!) 플루트+피들 축제 클라이막스
  { bar: 34, chord: 'Amaj7', section: 'finalChorus' },
  { bar: 35, chord: 'Eadd9', section: 'finalChorus' },
  { bar: 36, chord: 'Fsm7', section: 'finalChorus' },
  { bar: 37, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 38, chord: 'Amaj7', section: 'finalChorus' },
  { bar: 39, chord: 'Csm7', section: 'finalChorus' },
  { bar: 40, chord: 'Bm7_A', section: 'finalChorus' },
  { bar: 41, chord: 'Eadd9', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 42~44, 168~180박): A장조 숲속 여운 마무리
  { bar: 42, chord: 'Fsm7', section: 'outro' },
  { bar: 43, chord: 'Eadd9', section: 'outro' },
  { bar: 44, chord: 'Amaj7', section: 'ending' },
];

// 섹션별 메인 멜로디 (flute, violin, pluck, nylonGuitar 전환 + 3+3+2 켈틱 지그 리듬)
const MELODY_EVENTS = [
  // 인트로 (0~8박): 나일론기타 + 플루트 도입
  { beat: 0, duration: 1.0, note: 'D5', instrument: 'nylonGuitar', gain: 0.23 },
  { beat: 1.5, duration: 0.8, note: 'G5', instrument: 'nylonGuitar', gain: 0.24 },
  { beat: 2.5, duration: 1.2, note: 'A5', instrument: 'pluck', gain: 0.24 },
  { beat: 4, duration: 1.0, note: 'D5', instrument: 'flute', gain: 0.26 },
  { beat: 5.5, duration: 0.8, note: 'F#5', instrument: 'flute', gain: 0.26 },
  { beat: 6.5, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.28 },

  // 1절 A 파트 (8~24박): 3+3+2 켈틱 지그 플루트
  { beat: 8, duration: 1.2, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 9.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 10, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 10.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 11, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 12, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 13.5, duration: 0.5, note: 'F#5', instrument: 'flute', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.29 },
  { beat: 16, duration: 1.2, note: 'E5', instrument: 'flute', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 18, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 18.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 19, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 20, duration: 1.2, note: 'E5', instrument: 'flute', gain: 0.28 },
  { beat: 21.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 22, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.3 },

  // 1절 B 파트 (24~40박): 켈틱 피들(violin) 활기찬 응답
  { beat: 24, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.29 },
  { beat: 25.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 26, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.29 },
  { beat: 26.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 27, duration: 0.85, note: 'G5', instrument: 'violin', gain: 0.29 },
  { beat: 28, duration: 1.2, note: 'F#5', instrument: 'violin', gain: 0.28 },
  { beat: 29.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.29 },
  { beat: 30, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 32, duration: 1.2, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.29 },
  { beat: 34, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 34.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.29 },
  { beat: 35, duration: 0.85, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 36, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.29 },
  { beat: 37.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'F#5', instrument: 'flute', gain: 0.29 },

  // 1절 프리코러스 (40~55박): 상승 빌드업 + 55~56박 무음 브레이크!
  { beat: 40, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.29 },
  { beat: 41, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 42, duration: 0.85, note: 'E6', instrument: 'flute', gain: 0.31 },
  { beat: 43, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.3 },
  { beat: 44, duration: 1.2, note: 'C6', instrument: 'flute', gain: 0.3 },
  { beat: 45.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 46, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 48, duration: 0.85, note: 'D5', instrument: 'flute', gain: 0.29 },
  { beat: 49, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 50, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 50.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 51, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 52, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.31 },
  { beat: 53, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 54, duration: 0.45, note: 'C6', instrument: 'flute', gain: 0.33 },
  { beat: 54.5, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.34 },

  // 1후렴 (56~80박): 플루트+피들 3+3+2 켈틱 축제
  { beat: 56, duration: 1.2, note: 'D6', instrument: 'flute', gain: 0.33 },
  { beat: 56, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 57.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 58, duration: 0.45, note: 'C6', instrument: 'flute', gain: 0.31 },
  { beat: 58.5, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.32 },
  { beat: 59, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 60, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 61.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 62, duration: 1.5, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 64, duration: 1.2, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 64, duration: 1.2, note: 'E5', instrument: 'violin', gain: 0.29 },
  { beat: 65.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 66, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 66.5, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 67, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.29 },
  { beat: 68, duration: 1.2, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 69.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.31 },
  { beat: 70, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 72, duration: 1.2, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 73.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 74, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 74.5, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 75, duration: 0.85, note: 'E5', instrument: 'flute', gain: 0.29 },
  { beat: 76, duration: 1.2, note: 'F#5', instrument: 'flute', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.31 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.32 },

  // 브릿지 (80~104박): 켈틱 하프(pluck)+나일론기타 신비로운 정적!
  { beat: 80, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.27 },
  { beat: 82, duration: 1.5, note: 'E5', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 84, duration: 1.2, note: 'G5', instrument: 'pluck', gain: 0.27 },
  { beat: 86, duration: 1.5, note: 'B5', instrument: 'pluck', gain: 0.28 },
  { beat: 88, duration: 1.2, note: 'D6', instrument: 'pluck', gain: 0.28 },
  { beat: 89.5, duration: 0.5, note: 'B5', instrument: 'pluck', gain: 0.27 },
  { beat: 90, duration: 1.5, note: 'A5', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: 92, duration: 1.2, note: 'F#5', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 94, duration: 1.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 96, duration: 1.2, note: 'C6', instrument: 'flute', gain: 0.28 },
  { beat: 97.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 98, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 100, duration: 0.9, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 101, duration: 0.9, note: 'B5', instrument: 'flute', gain: 0.29 },
  { beat: 102, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.3 },

  // 2절 (104~120박): 피들(violin) 켈틱 릴 경쾌한 변주
  { beat: 104, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 105.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.31 },
  { beat: 106, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 106.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.29 },
  { beat: 107, duration: 0.85, note: 'G5', instrument: 'violin', gain: 0.29 },
  { beat: 108, duration: 1.2, note: 'A5', instrument: 'violin', gain: 0.29 },
  { beat: 109.5, duration: 0.5, note: 'F#5', instrument: 'violin', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 112, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 113.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 114, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 114.5, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.29 },
  { beat: 115, duration: 0.85, note: 'G5', instrument: 'violin', gain: 0.29 },
  { beat: 116, duration: 1.2, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 117.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 118, duration: 1.5, note: 'B5', instrument: 'flute', gain: 0.31 },

  // 파이널 빌드업 (120~135박): 보드란 북 가속 + 135~136박 정적 브레이크!
  { beat: 120, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.31 },
  { beat: 121, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.3 },
  { beat: 122, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 123, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.29 },
  { beat: 124, duration: 1.2, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 125.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.31 },
  { beat: 126, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 128, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.31 },
  { beat: 129, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 130, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 131, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.31 },
  { beat: 132, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 133, duration: 0.85, note: 'C#6', instrument: 'flute', gain: 0.33 },
  { beat: 134, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 134.5, duration: 0.45, note: 'E6', instrument: 'flute', gain: 0.35 },

  // 파이널 클라이막스 (136~168박): G -> A (+2반음 전조!) 플루트+피들 축제 대폭발
  { beat: 136, duration: 1.2, note: 'E6', instrument: 'flute', gain: 0.35 },
  { beat: 136, duration: 1.2, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 137.5, duration: 0.5, note: 'C#6', instrument: 'flute', gain: 0.32 },
  { beat: 138, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.33 },
  { beat: 138.5, duration: 0.45, note: 'E6', instrument: 'flute', gain: 0.34 },
  { beat: 139, duration: 0.85, note: 'C#6', instrument: 'flute', gain: 0.32 },
  { beat: 140, duration: 1.2, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 141.5, duration: 0.5, note: 'C#6', instrument: 'flute', gain: 0.32 },
  { beat: 142, duration: 1.5, note: 'G#5', instrument: 'violin', gain: 0.33 },
  { beat: 144, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 144, duration: 1.2, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 145.5, duration: 0.5, note: 'C#6', instrument: 'flute', gain: 0.33 },
  { beat: 146, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 146.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 147, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.31 },
  { beat: 148, duration: 1.2, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 149.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.33 },
  { beat: 150, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 152, duration: 1.2, note: 'E6', instrument: 'flute', gain: 0.35 },
  { beat: 152, duration: 1.2, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 153.5, duration: 0.5, note: 'F#6', instrument: 'flute', gain: 0.35 },
  { beat: 154, duration: 0.85, note: 'E6', instrument: 'flute', gain: 0.34 },
  { beat: 155, duration: 0.85, note: 'C#6', instrument: 'flute', gain: 0.32 },
  { beat: 156, duration: 1.2, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 157.5, duration: 0.5, note: 'C#6', instrument: 'flute', gain: 0.33 },
  { beat: 158, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.35 },
  { beat: 160, duration: 1.2, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 160, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.31 },
  { beat: 161.5, duration: 0.5, note: 'C#6', instrument: 'flute', gain: 0.33 },
  { beat: 162, duration: 0.45, note: 'B5', instrument: 'flute', gain: 0.32 },
  { beat: 162.5, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 163, duration: 0.85, note: 'F#5', instrument: 'flute', gain: 0.31 },
  { beat: 164, duration: 0.85, note: 'G#5', instrument: 'flute', gain: 0.32 },
  { beat: 165, duration: 0.85, note: 'B5', instrument: 'flute', gain: 0.33 },
  { beat: 166, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.35 },
  { beat: 166, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.32 },

  // 아웃트로 & 엔딩 (168~180박): A장조 여운 마무리
  { beat: 168, duration: 1.2, note: 'C#6', instrument: 'flute', gain: 0.28 },
  { beat: 169.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 170, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.28 },
  { beat: 172, duration: 1.2, note: 'G#5', instrument: 'flute', gain: 0.27 },
  { beat: 173.5, duration: 0.5, note: 'B5', instrument: 'flute', gain: 0.27 },
  { beat: 174, duration: 1.5, note: 'C#6', instrument: 'flute', gain: 0.28 },
  { beat: 176, duration: 2.8, note: 'E6', instrument: 'flute', gain: 0.3 },
  { beat: 176, duration: 2.8, note: 'A5', instrument: 'pluck', gain: 0.27 },
];

// 반주(나일론기타, 켈틱 하프, 피들, 피치카토, 스트링, 보드란 북, 셰이커) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
  const bridgeArpPattern = [0, 2, 1, 3, 2, 3, 1, 2];

  // 1절 프리코러스 라이저 (52~55박, 55~56박 무음 브레이크!)
  events.push({ beat: 52, duration: 3.0, note: null, instrument: 'riser', gain: 0.26 });
  events.push({ beat: 56, duration: 2.6, note: null, instrument: 'crash', gain: 0.36 });

  // 파이널 빌드업 라이저 (132~135박, 135~136박 정적 브레이크!)
  events.push({ beat: 132, duration: 3.0, note: null, instrument: 'riser', gain: 0.34 });
  // 파이널 A장조 전조 대폭발!
  events.push({ beat: 136, duration: 3.2, note: null, instrument: 'crash', gain: 0.44 });
  events.push({ beat: 136, duration: 2.0, note: null, instrument: 'impact', gain: 0.46 });
  events.push({ beat: 152, duration: 2.8, note: null, instrument: 'crash', gain: 0.36 });
  events.push({ beat: 176, duration: 2.8, note: null, instrument: 'crash', gain: 0.26 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const chord2 = item.chord2 ? CHORDS[item.chord2] : null;
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isVerseB = item.section === 'verseB';
    const isPre = item.section === 'pre';
    const isChorus = item.section === 'chorus';
    const isBridge = item.section === 'bridge';
    const isVerse2 = item.section === 'verse2';
    const isFinalBuild = item.section === 'finalBuild';
    const isFinalChorus = item.section === 'finalChorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 13 || item.bar === 33;

    // 1. 스트링 패드 (인트로·1절A·브릿지 제외하여 청량한 다이나믹 대비)
    if (!isIntro && !isVerseA && !isBridge) {
      const padGain = isFinalChorus
        ? 0.15
        : isChorus
          ? 0.12
          : isPre || isFinalBuild
            ? 0.105
            : 0.085;
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isBreakBar ? 2.9 : isEnding ? 3.8 : 3.7,
          note: padNote,
          instrument: 'strings',
          gain: padGain,
        });
      }
      if (isFinalChorus) {
        events.push({ beat: startBeat, duration: 3.7, note: chord.arp[3], instrument: 'strings', gain: 0.11 });
      }
    }

    // 2. 나일론기타(nylonGuitar) 3+3+2 켈틱 스트럼 반주
    if (!isEnding) {
      const strumBeats = isIntro || isBridge || isOutro ? [0, 2] : [0, 1.5, 3];
      strumBeats.forEach((off) => {
        if (isBreakBar && off >= 3) {
          return;
        }
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + off,
          duration: 0.9,
          note: activeChord.pad[0],
          instrument: 'nylonGuitar',
          gain: isBridge ? 0.15 : isFinalChorus ? 0.17 : 0.14,
        });
        events.push({
          beat: startBeat + off,
          duration: 0.9,
          note: activeChord.pad[2],
          instrument: 'nylonGuitar',
          gain: isBridge ? 0.14 : isFinalChorus ? 0.16 : 0.13,
        });
      });
    }

    // 3. 켈틱 하프(pluck) 영롱한 아르페지오
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 2.8 - idx * 0.2,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.2,
        });
      });
    } else if (isIntro || isOutro) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 1.0,
          note: chord.arp[step % chord.arp.length],
          instrument: 'pluck',
          gain: 0.16,
        });
      }
    } else {
      const pattern = isBridge ? bridgeArpPattern : arpPattern;
      const arpGain = isFinalChorus ? 0.2 : isBridge ? 0.19 : isChorus ? 0.18 : 0.15;
      for (let step = 0; step < 8; step += 1) {
        const off = step * 0.5;
        if (isBreakBar && off >= 3.0) {
          continue;
        }
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + off,
          duration: 0.65,
          note: activeChord.arp[pattern[step]],
          instrument: 'pluck',
          gain: arpGain,
        });
      }
    }

    // 4. 켈틱 피들(violin) 대선율 (코러스·파이널 클라이막스 옥타브 보강)
    if (isChorus || isFinalChorus) {
      events.push({
        beat: startBeat,
        duration: 1.85,
        note: chord.fiddle[0],
        instrument: 'violin',
        gain: isFinalChorus ? 0.18 : 0.14,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.fiddle[1],
        instrument: 'violin',
        gain: isFinalChorus ? 0.17 : 0.13,
      });
    }

    // 5. 피치카토(pizzicato) 통통 튀는 저음·중음 리듬 (1절B, 2절, 코러스, 파이널)
    if (isVerseB || isVerse2 || isChorus || isFinalChorus) {
      [0, 1.5, 2.5].forEach((off) => {
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + off,
          duration: 0.35,
          note: activeChord.bass,
          instrument: 'pizzicato',
          gain: isFinalChorus ? 0.28 : 0.24,
        });
      });
    }

    // 6. 깊은 베이스 (인트로·브릿지 제외)
    if (!isIntro && !isBridge) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.34 : isChorus ? 0.3 : 0.23,
      });
      if (!isEnding && !isBreakBar) {
        const secondChord = chord2 || chord;
        events.push({
          beat: startBeat + 2,
          duration: 1.7,
          note: secondChord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.3 : isChorus ? 0.26 : 0.2,
        });
      }
    }

    // 7. 보드란 북(taiko + rimshot) & 셰이커(shaker) — 인트로·브릿지 완전 휴식!
    if (isIntro || isBridge) {
      continue;
    }

    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'taiko', gain: 0.36 });
      continue;
    }

    if (isBreakBar) {
      // 보드란 북 가속 롤 (0~2.75박) -> 3.0~4.0박 무음 브레이크!
      const rollOffsets = [0, 0.5, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75];
      rollOffsets.forEach((off, i) => {
        events.push({
          beat: startBeat + off,
          duration: 0.28,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.24 + i * 0.032,
        });
        if (i % 2 === 1) {
          events.push({ beat: startBeat + off, duration: 0.1, note: null, instrument: 'rimshot', gain: 0.24 });
        }
      });
      continue;
    }

    // 통통 튀는 3+3+2 보드란 북 그루브
    const taikoGain = isFinalChorus ? 0.44 : isChorus ? 0.39 : isPre || isFinalBuild ? 0.35 : 0.3;
    events.push({ beat: startBeat, duration: 0.45, note: chord.bass, instrument: 'taiko', gain: taikoGain });
    events.push({ beat: startBeat + 1.5, duration: 0.35, note: chord.bass, instrument: 'taiko', gain: taikoGain * 0.78 });
    events.push({ beat: startBeat + 2.5, duration: 0.38, note: chord.bass, instrument: 'taiko', gain: taikoGain * 0.84 });
    events.push({ beat: startBeat + 1, duration: 0.1, note: null, instrument: 'rimshot', gain: isFinalChorus ? 0.25 : 0.19 });
    events.push({ beat: startBeat + 3, duration: 0.1, note: null, instrument: 'rimshot', gain: isFinalChorus ? 0.27 : 0.21 });
    if (isChorus || isFinalChorus) {
      events.push({ beat: startBeat + 3.5, duration: 0.1, note: null, instrument: 'rimshot', gain: 0.2 });
    }

    // 경쾌한 켈틱 셰이커
    const shakerStep = isOutro ? 1 : 0.5;
    for (let off = 0; off < 4; off += shakerStep) {
      events.push({
        beat: startBeat + off,
        duration: 0.06,
        note: null,
        instrument: 'shaker',
        gain: off % 1 === 0 ? (isFinalChorus ? 0.13 : 0.1) : 0.06,
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 188개 노트, Lv.2, 켈틱 3+3+2 당김음·지그 리듬, G->A 전조 동시타, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5.5, lane: 1 },
  { beat: 6.5, lane: 2, length: 1.0 },

  // 1절 A 파트 (8~24박): 켈틱 3+3+2 당김음
  { beat: 8, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 1 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 3 },
  { beat: 12, lane: 2 },
  { beat: 13.5, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },
  { beat: 16, lane: 0 },
  { beat: 17.5, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21.5, lane: 2 },
  { beat: 22, lane: 3, length: 1.5 },

  // 1절 B 파트 (24~40박): 피들 활기찬 응답
  { beat: 24, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 26.5, lane: 1 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 1 },
  { beat: 29.5, lane: 2 },
  { beat: 30, lane: 3, length: 1.5 },
  { beat: 32, lane: 3 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 1 },
  { beat: 34.5, lane: 2 },
  { beat: 35, lane: 3 },
  { beat: 36, lane: 2 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 0, length: 1.5 },

  // 1절 프리코러스 (40~55박): 상승 빌드업 + 55~56박 무음 브레이크
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 42, lane: 3 },
  { beat: 43, lane: 2 },
  { beat: 44, lane: 1 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 1, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3 },
  { beat: 54.5, lane: 2 },

  // 1후렴 (56~80박): 플루트+피들 3+3+2 켈틱 축제
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 58.5, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 2 },
  { beat: 61.5, lane: 1 },
  { beat: 62, lane: 0, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65.5, lane: 3 },
  { beat: 66, lane: 2 },
  { beat: 66.5, lane: 1 },
  { beat: 67, lane: 0 },
  { beat: 68, lane: 1 },
  { beat: 69.5, lane: 2 },
  { beat: 70, lane: 3, length: 1.5 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 74.5, lane: 0 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77.5, lane: 3 },
  { beat: 78, lane: 2, length: 1.5 },

  // 브릿지 (80~104박): 켈틱 하프+나일론기타 신비로운 정적
  { beat: 80, lane: 2, length: 1.5 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },
  { beat: 88, lane: 3 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 1, length: 1.5 },
  { beat: 92, lane: 0 },
  { beat: 94, lane: 2, length: 1.5 },
  { beat: 96, lane: 3 },
  { beat: 97.5, lane: 2 },
  { beat: 98, lane: 1, length: 1.5 },
  { beat: 100, lane: 1 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 3, length: 1.5 },

  // 2절 (104~120박): 피들 켈틱 릴 경쾌한 변주
  { beat: 104, lane: 2 },
  { beat: 105.5, lane: 3 },
  { beat: 106, lane: 2 },
  { beat: 106.5, lane: 1 },
  { beat: 107, lane: 0 },
  { beat: 108, lane: 1 },
  { beat: 109.5, lane: 0 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 2 },
  { beat: 113.5, lane: 3 },
  { beat: 114, lane: 2 },
  { beat: 114.5, lane: 1 },
  { beat: 115, lane: 0 },
  { beat: 116, lane: 1 },
  { beat: 117.5, lane: 2 },
  { beat: 118, lane: 3, length: 1.5 },

  // 파이널 빌드업 (120~135박): 가속 + 135~136박 정적 브레이크
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 2 },
  { beat: 126, lane: 3, length: 1.5 },
  { beat: 128, lane: 2 },
  { beat: 129, lane: 1 },
  { beat: 130, lane: 0 },
  { beat: 131, lane: 1 },
  { beat: 132, lane: 2 },
  { beat: 133, lane: 1 },
  { beat: 134, lane: 2 },
  { beat: 134.5, lane: 3 },

  // 파이널 클라이막스 (136~168박): G->A 전조 플루트+피들 축제 대폭발, 동시타·밀도 상승
  { beat: 136, lane: 0 },
  { beat: 136, lane: 3 },
  { beat: 137.5, lane: 2 },
  { beat: 138, lane: 1 },
  { beat: 138.5, lane: 2 },
  { beat: 139, lane: 3 },
  { beat: 140, lane: 2 },
  { beat: 141.5, lane: 1 },
  { beat: 142, lane: 0, length: 1.5 },
  { beat: 144, lane: 1 },
  { beat: 144, lane: 2 },
  { beat: 145.5, lane: 3 },
  { beat: 146, lane: 2 },
  { beat: 146.5, lane: 1 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 1 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 3, length: 1.5 },
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 0 },
  { beat: 156, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161.5, lane: 3 },
  { beat: 162, lane: 2 },
  { beat: 162.5, lane: 1 },
  { beat: 163, lane: 0 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 166, lane: 0, length: 1.5 },
  { beat: 166, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (168~179박)
  { beat: 168, lane: 2 },
  { beat: 169.5, lane: 1 },
  { beat: 170, lane: 0, length: 1.5 },
  { beat: 172, lane: 1 },
  { beat: 173.5, lane: 2 },
  { beat: 174, lane: 3, length: 1.5 },
  { beat: 176, lane: 0, length: 2.5 },
  { beat: 176, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 박자 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const beatInBar = beat - bar * 4;
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chordKey = progressionItem.chord2 && beatInBar >= 2
    ? progressionItem.chord2
    : progressionItem.chord;
  const chord = CHORDS[chordKey];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'B4';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑 (섹션별 악기 전환 반영)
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
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.35),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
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
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
