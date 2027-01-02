// 숲속의 피리 - 186 BPM 6/8박자 켈틱 지그 춤곡 및 4키 채보

const BPM = 186;
const BAR_BEATS = 6;
const TOTAL_BARS = 50;
const DURATION_SEC = 98;
const KEY_INSTRUMENT = 'flute';

// 로비 미리듣기 시작 박자 (빌드업 후반부 -> 1후렴 켈틱 지그 축제)
const PREVIEW_START_BEAT = 114;

// 맑은 숲속 잔향과 보드란 북 목재 어택을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.34,
  lowShelfGainDb: 2.5,
  highShelfGainDb: 2.0,
  compThreshold: -7,
  drumKit: 'orchestra',
  hitSoundStyle: 'wood',
};

// 코드 진행별 구성음 정의 (G 메이저 켈틱 모달 + 파이널 +2반음 전조 A 메이저, 중음역 중심)
const CHORDS = {
  // G 메이저 계열
  Gmaj7: { bass: 'G2', pad: ['G3', 'B3', 'D4'], arp: ['G3', 'B3', 'D4', 'F#4'], fiddle: ['D4', 'B4'] },
  Dadd9: { bass: 'D3', pad: ['D3', 'F#3', 'A3'], arp: ['D3', 'F#3', 'A3', 'E4'], fiddle: ['A4', 'F#4'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3'], arp: ['E3', 'G3', 'B3', 'D4'], fiddle: ['B4', 'G4'] },
  Cmaj7: { bass: 'C3', pad: ['C3', 'E3', 'G3'], arp: ['C3', 'E3', 'G3', 'B3'], fiddle: ['G4', 'E4'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'F#4'], arp: ['B3', 'D4', 'F#4', 'A4'], fiddle: ['D4', 'F#4'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4'], arp: ['A3', 'C4', 'E4', 'G4'], fiddle: ['E4', 'C4'] },
  // A 메이저 계열 (파이널 +2반음 전조)
  Amaj7: { bass: 'A2', pad: ['A3', 'C#4', 'E4'], arp: ['A3', 'C#4', 'E4', 'G#4'], fiddle: ['E4', 'C#5'] },
  Eadd9: { bass: 'E2', pad: ['E3', 'G#3', 'B3'], arp: ['E3', 'G#3', 'B3', 'F#4'], fiddle: ['B4', 'G#4'] },
  Fsm7: { bass: 'F#2', pad: ['F#3', 'A3', 'C#4'], arp: ['F#3', 'A3', 'C#4', 'E4'], fiddle: ['C#5', 'A4'] },
  Dmaj7: { bass: 'D3', pad: ['D3', 'F#3', 'A3'], arp: ['D3', 'F#3', 'A3', 'C#4'], fiddle: ['A4', 'F#4'] },
  Csm7: { bass: 'C#3', pad: ['C#3', 'E3', 'G#3'], arp: ['C#4', 'E4', 'G#4', 'B4'], fiddle: ['E4', 'G#4'] },
  Bm7A: { bass: 'B2', pad: ['B3', 'D4', 'F#4'], arp: ['B3', 'D4', 'F#4', 'A4'], fiddle: ['F#4', 'D4'] },
};

// 마디별 코드 진행 (6/8박자 느낌 총 50마디 = 300박, 186 BPM 기준 약 96.8초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~24박): 켈틱 하프와 나일론기타 여백 도입
  { bar: 0, chord: 'Gmaj7', section: 'intro' },
  { bar: 1, chord: 'Dadd9', section: 'intro' },
  { bar: 2, chord: 'Em7', section: 'intro' },
  { bar: 3, chord: 'Dadd9', section: 'intro' },
  // 1절 A (마디 4~11, 24~72박): 플루트 6/8 지그 테마
  { bar: 4, chord: 'Gmaj7', section: 'verseA' },
  { bar: 5, chord: 'Dadd9', section: 'verseA' },
  { bar: 6, chord: 'Em7', section: 'verseA' },
  { bar: 7, chord: 'Cmaj7', section: 'verseA' },
  { bar: 8, chord: 'Gmaj7', section: 'verseA' },
  { bar: 9, chord: 'Bm7', section: 'verseA' },
  { bar: 10, chord: 'Am7', section: 'verseA' },
  { bar: 11, chord: 'Dadd9', section: 'verseA' },
  // 1절 B (마디 12~15, 72~96박): 켈틱 피들 응답 춤곡
  { bar: 12, chord: 'Em7', section: 'verseB' },
  { bar: 13, chord: 'Cmaj7', section: 'verseB' },
  { bar: 14, chord: 'Gmaj7', section: 'verseB' },
  { bar: 15, chord: 'Dadd9', section: 'verseB' },
  // 프리코러스 빌드업 (마디 16~19, 96~120박): 라이저 + 보드란 가속 + 118~120박 정적
  { bar: 16, chord: 'Cmaj7', section: 'pre' },
  { bar: 17, chord: 'Am7', section: 'pre' },
  { bar: 18, chord: 'Bm7', section: 'pre' },
  { bar: 19, chord: 'Dadd9', section: 'preBreak' },
  // 1후렴 (마디 20~27, 120~168박): 크래시 폭발, 숲속 지그 축제
  { bar: 20, chord: 'Gmaj7', section: 'chorus' },
  { bar: 21, chord: 'Dadd9', section: 'chorus' },
  { bar: 22, chord: 'Em7', section: 'chorus' },
  { bar: 23, chord: 'Cmaj7', section: 'chorus' },
  { bar: 24, chord: 'Gmaj7', section: 'chorus' },
  { bar: 25, chord: 'Bm7', section: 'chorus' },
  { bar: 26, chord: 'Am7', section: 'chorus' },
  { bar: 27, chord: 'Dadd9', section: 'chorus' },
  // 브릿지 (마디 28~31, 168~192박): 보드란 휴지, 하프+기타 숲의 정적
  { bar: 28, chord: 'Em7', section: 'bridge' },
  { bar: 29, chord: 'Cmaj7', section: 'bridge' },
  { bar: 30, chord: 'Am7', section: 'bridge' },
  { bar: 31, chord: 'Dadd9', section: 'bridge' },
  // 파이널 빌드업 (마디 32~33, 192~204박): A전조 피벗 Eadd9 + 202~204박 정적
  { bar: 32, chord: 'Dadd9', section: 'finalBuild' },
  { bar: 33, chord: 'Eadd9', section: 'finalBreak' },
  // 파이널 클라이막스 (마디 34~45, 204~276박): G -> A (+2반음 전조!) 대축제
  { bar: 34, chord: 'Amaj7', section: 'finalChorus' },
  { bar: 35, chord: 'Eadd9', section: 'finalChorus' },
  { bar: 36, chord: 'Fsm7', section: 'finalChorus' },
  { bar: 37, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 38, chord: 'Amaj7', section: 'finalChorus' },
  { bar: 39, chord: 'Csm7', section: 'finalChorus' },
  { bar: 40, chord: 'Bm7A', section: 'finalChorus' },
  { bar: 41, chord: 'Eadd9', section: 'finalChorus' },
  { bar: 42, chord: 'Fsm7', section: 'finalChorus' },
  { bar: 43, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 44, chord: 'Bm7A', section: 'finalChorus' },
  { bar: 45, chord: 'Eadd9', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~49, 276~300박): A장조 여운 마무리
  { bar: 46, chord: 'Fsm7', section: 'outro' },
  { bar: 47, chord: 'Dmaj7', section: 'outro' },
  { bar: 48, chord: 'Eadd9', section: 'outro' },
  { bar: 49, chord: 'Amaj7', section: 'ending' },
];

// 마디 번호와 마디 내 박자(0~5)로 전체 박자 계산
function at(bar, beatInBar = 0) {
  return Math.round((bar * BAR_BEATS + beatInBar) * 1000) / 1000;
}

// 주선율 이벤트 (flute G4~E5, violin D4~E5 중음역 중심 — G#5 이상 0%!)
const MELODY_EVENTS = [
  // 인트로 (마디 0~3): 켈틱 하프와 플루트 도입
  { beat: at(0, 0), duration: 2.5, note: 'G4', instrument: 'pluck', gain: 0.25 },
  { beat: at(0, 3), duration: 2.2, note: 'B4', instrument: 'pluck', gain: 0.25 },
  { beat: at(1, 0), duration: 2.5, note: 'A4', instrument: 'nylonGuitar', gain: 0.25 },
  { beat: at(2, 0), duration: 2.0, note: 'G4', instrument: 'flute', gain: 0.27 },
  { beat: at(2, 3), duration: 2.0, note: 'B4', instrument: 'flute', gain: 0.28 },
  { beat: at(3, 0), duration: 3.5, note: 'D5', instrument: 'flute', gain: 0.29 },

  // 1절 A (마디 4~11): 1-2-3 / 4-5-6 3박 아코디언 스킵 플루트 지그!
  { beat: at(4, 0), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.30 },
  { beat: at(4, 2), duration: 0.9, note: 'G4', instrument: 'flute', gain: 0.28 },
  { beat: at(4, 3), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: at(4, 5), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.29 },
  { beat: at(5, 0), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.30 },
  { beat: at(5, 2), duration: 0.9, note: 'F#4', instrument: 'flute', gain: 0.28 },
  { beat: at(5, 3), duration: 2.2, note: 'D4', instrument: 'flute', gain: 0.29 },
  { beat: at(6, 0), duration: 1.6, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: at(6, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.29 },
  { beat: at(6, 3), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.31 },
  { beat: at(6, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.29 },
  { beat: at(7, 0), duration: 1.6, note: 'C5', instrument: 'flute', gain: 0.30 },
  { beat: at(7, 2), duration: 0.9, note: 'G4', instrument: 'flute', gain: 0.28 },
  { beat: at(7, 3), duration: 2.2, note: 'E4', instrument: 'flute', gain: 0.29 },
  { beat: at(8, 0), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.30 },
  { beat: at(8, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: at(8, 3), duration: 1.6, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: at(8, 5), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.30 },
  { beat: at(9, 0), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: at(9, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.29 },
  { beat: at(9, 3), duration: 2.2, note: 'F#4', instrument: 'flute', gain: 0.29 },
  { beat: at(10, 0), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.29 },
  { beat: at(10, 2), duration: 0.9, note: 'C5', instrument: 'flute', gain: 0.30 },
  { beat: at(10, 3), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.31 },
  { beat: at(10, 5), duration: 0.9, note: 'C5', instrument: 'flute', gain: 0.29 },
  { beat: at(11, 0), duration: 2.2, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: at(11, 3), duration: 2.2, note: 'A4', instrument: 'flute', gain: 0.29 },

  // 1절 B (마디 12~15): 켈틱 피들 활기찬 응답
  { beat: at(12, 0), duration: 1.6, note: 'E4', instrument: 'violin', gain: 0.30 },
  { beat: at(12, 2), duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: at(12, 3), duration: 1.6, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: at(12, 5), duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: at(13, 0), duration: 1.6, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: at(13, 2), duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: at(13, 3), duration: 1.6, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: at(13, 5), duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: at(14, 0), duration: 1.6, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: at(14, 2), duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: at(14, 3), duration: 1.6, note: 'G4', instrument: 'violin', gain: 0.30 },
  { beat: at(14, 5), duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.30 },
  { beat: at(15, 0), duration: 2.2, note: 'A4', instrument: 'flute', gain: 0.30 },
  { beat: at(15, 3), duration: 2.2, note: 'D5', instrument: 'flute', gain: 0.31 },

  // 프리코러스 빌드업 (마디 16~19, 118~120박 정적!)
  { beat: at(16, 0), duration: 1.6, note: 'C5', instrument: 'flute', gain: 0.31 },
  { beat: at(16, 2), duration: 0.9, note: 'G4', instrument: 'flute', gain: 0.30 },
  { beat: at(16, 3), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.32 },
  { beat: at(16, 5), duration: 0.9, note: 'C5', instrument: 'flute', gain: 0.30 },
  { beat: at(17, 0), duration: 1.6, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: at(17, 2), duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: at(17, 3), duration: 1.6, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: at(17, 5), duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: at(18, 0), duration: 1.0, note: 'D5', instrument: 'flute', gain: 0.33 },
  { beat: at(18, 1), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.32 },
  { beat: at(18, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.33 },
  { beat: at(18, 3), duration: 1.0, note: 'F#5', instrument: 'flute', gain: 0.34 },
  { beat: at(18, 4), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.33 },
  { beat: at(18, 5), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.34 },
  { beat: at(19, 0), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.35 },
  { beat: at(19, 1), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.34 },
  { beat: at(19, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(19, 3), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.36 },

  // 1후렴 (마디 20~27): 플루트+피들 6/8 지그 대축제
  { beat: at(20, 0), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(20, 0), duration: 1.6, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: at(20, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.32 },
  { beat: at(20, 3), duration: 1.6, note: 'G5', instrument: 'flute', gain: 0.35 },
  { beat: at(20, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.33 },
  { beat: at(21, 0), duration: 1.6, note: 'F#5', instrument: 'flute', gain: 0.34 },
  { beat: at(21, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: at(21, 3), duration: 1.6, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: at(21, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: at(22, 0), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.34 },
  { beat: at(22, 0), duration: 1.6, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: at(22, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.31 },
  { beat: at(22, 3), duration: 1.6, note: 'G4', instrument: 'flute', gain: 0.32 },
  { beat: at(22, 5), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.33 },
  { beat: at(23, 0), duration: 1.6, note: 'C5', instrument: 'flute', gain: 0.34 },
  { beat: at(23, 2), duration: 0.9, note: 'G4', instrument: 'flute', gain: 0.31 },
  { beat: at(23, 3), duration: 2.2, note: 'E5', instrument: 'flute', gain: 0.34 },
  { beat: at(24, 0), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(24, 0), duration: 1.6, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: at(24, 2), duration: 0.9, note: 'G4', instrument: 'flute', gain: 0.32 },
  { beat: at(24, 3), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.33 },
  { beat: at(24, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.33 },
  { beat: at(25, 0), duration: 1.6, note: 'F#5', instrument: 'violin', gain: 0.34 },
  { beat: at(25, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: at(25, 3), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.32 },
  { beat: at(25, 5), duration: 0.9, note: 'F#4', instrument: 'violin', gain: 0.31 },
  { beat: at(26, 0), duration: 1.0, note: 'A4', instrument: 'flute', gain: 0.33 },
  { beat: at(26, 2), duration: 0.9, note: 'C5', instrument: 'flute', gain: 0.33 },
  { beat: at(26, 3), duration: 1.0, note: 'E5', instrument: 'flute', gain: 0.34 },
  { beat: at(26, 5), duration: 0.9, note: 'C5', instrument: 'flute', gain: 0.32 },
  { beat: at(27, 0), duration: 3.0, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(27, 0), duration: 3.0, note: 'A4', instrument: 'violin', gain: 0.31 },

  // 브릿지 (마디 28~31): 켈틱 하프와 나일론기타 신비로운 정적 여백
  { beat: at(28, 0), duration: 2.8, note: 'E4', instrument: 'pluck', gain: 0.27 },
  { beat: at(28, 3), duration: 2.5, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: at(29, 0), duration: 2.8, note: 'G4', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: at(30, 0), duration: 2.5, note: 'C5', instrument: 'pluck', gain: 0.28 },
  { beat: at(30, 3), duration: 2.2, note: 'A4', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: at(31, 0), duration: 3.5, note: 'D5', instrument: 'pluck', gain: 0.29 },

  // 파이널 빌드업 (마디 32~33, 202~204박 정적!)
  { beat: at(32, 0), duration: 1.0, note: 'A4', instrument: 'flute', gain: 0.33 },
  { beat: at(32, 1), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.34 },
  { beat: at(32, 2), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.35 },
  { beat: at(32, 3), duration: 1.0, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: at(32, 4), duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: at(32, 5), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(33, 0), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.36 },
  { beat: at(33, 1), duration: 0.9, note: 'G#4', instrument: 'violin', gain: 0.33 },
  { beat: at(33, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.35 },
  { beat: at(33, 3), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.37 },

  // 파이널 클라이막스 (마디 34~45): G -> A (+2반음 전조!) 플루트+피들 대축제
  { beat: at(34, 0), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.37 },
  { beat: at(34, 0), duration: 1.6, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: at(34, 2), duration: 0.9, note: 'C#5', instrument: 'flute', gain: 0.34 },
  { beat: at(34, 3), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.34 },
  { beat: at(34, 5), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.35 },
  { beat: at(35, 0), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.35 },
  { beat: at(35, 2), duration: 0.9, note: 'G#4', instrument: 'violin', gain: 0.32 },
  { beat: at(35, 3), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.36 },
  { beat: at(35, 5), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.33 },
  { beat: at(36, 0), duration: 1.6, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(36, 0), duration: 1.6, note: 'C#5', instrument: 'violin', gain: 0.33 },
  { beat: at(36, 2), duration: 0.9, note: 'C#5', instrument: 'flute', gain: 0.33 },
  { beat: at(36, 3), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.34 },
  { beat: at(36, 5), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.35 },
  { beat: at(37, 0), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(37, 2), duration: 0.9, note: 'A4', instrument: 'flute', gain: 0.32 },
  { beat: at(37, 3), duration: 2.2, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(38, 0), duration: 1.6, note: 'E5', instrument: 'flute', gain: 0.36 },
  { beat: at(38, 0), duration: 1.6, note: 'C#5', instrument: 'violin', gain: 0.32 },
  { beat: at(38, 2), duration: 0.9, note: 'A4', instrument: 'flute', gain: 0.33 },
  { beat: at(38, 3), duration: 1.6, note: 'C#5', instrument: 'flute', gain: 0.34 },
  { beat: at(38, 5), duration: 0.9, note: 'E5', instrument: 'flute', gain: 0.35 },
  { beat: at(39, 0), duration: 1.6, note: 'E5', instrument: 'violin', gain: 0.35 },
  { beat: at(39, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.33 },
  { beat: at(39, 3), duration: 1.6, note: 'G#4', instrument: 'flute', gain: 0.33 },
  { beat: at(39, 5), duration: 0.9, note: 'C#5', instrument: 'violin', gain: 0.34 },
  { beat: at(40, 0), duration: 1.6, note: 'B4', instrument: 'flute', gain: 0.35 },
  { beat: at(40, 2), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.34 },
  { beat: at(40, 3), duration: 1.6, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(40, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.34 },
  { beat: at(41, 0), duration: 2.2, note: 'E5', instrument: 'flute', gain: 0.37 },
  { beat: at(41, 0), duration: 2.2, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: at(41, 3), duration: 1.6, note: 'G#4', instrument: 'flute', gain: 0.34 },
  { beat: at(41, 5), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.34 },
  { beat: at(42, 0), duration: 1.6, note: 'C#5', instrument: 'flute', gain: 0.36 },
  { beat: at(42, 0), duration: 1.6, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: at(42, 2), duration: 0.9, note: 'F#4', instrument: 'flute', gain: 0.33 },
  { beat: at(42, 3), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.34 },
  { beat: at(42, 5), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(43, 0), duration: 1.6, note: 'D5', instrument: 'flute', gain: 0.36 },
  { beat: at(43, 2), duration: 0.9, note: 'F#5', instrument: 'flute', gain: 0.35 },
  { beat: at(43, 3), duration: 1.6, note: 'A4', instrument: 'flute', gain: 0.34 },
  { beat: at(43, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.35 },
  { beat: at(44, 0), duration: 1.6, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: at(44, 2), duration: 0.9, note: 'B4', instrument: 'flute', gain: 0.34 },
  { beat: at(44, 3), duration: 1.6, note: 'F#5', instrument: 'flute', gain: 0.36 },
  { beat: at(44, 5), duration: 0.9, note: 'D5', instrument: 'flute', gain: 0.34 },
  { beat: at(45, 0), duration: 3.0, note: 'E5', instrument: 'flute', gain: 0.38 },
  { beat: at(45, 0), duration: 3.0, note: 'B4', instrument: 'violin', gain: 0.34 },

  // 아웃트로 & 엔딩 (마디 46~49): A장조 여운 마무리
  { beat: at(46, 0), duration: 2.2, note: 'C#5', instrument: 'flute', gain: 0.29 },
  { beat: at(46, 3), duration: 2.2, note: 'A4', instrument: 'pluck', gain: 0.28 },
  { beat: at(47, 0), duration: 2.4, note: 'D5', instrument: 'flute', gain: 0.29 },
  { beat: at(48, 0), duration: 2.4, note: 'B4', instrument: 'flute', gain: 0.28 },
  { beat: at(48, 3), duration: 2.2, note: 'G#4', instrument: 'pluck', gain: 0.27 },
  { beat: at(49, 0), duration: 4.5, note: 'A4', instrument: 'flute', gain: 0.31 },
  { beat: at(49, 0), duration: 4.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
];

// 반주(SF 5종: flute, violin, pluck, nylonGuitar, taiko + 내장 합성 rimshot, shaker, crash, riser)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const jigArp = [0, 2, 1, 3, 2, 1];

  // 프리코러스 라이저 및 후렴 크래시
  events.push({ beat: at(17, 0), duration: 15.0, note: null, instrument: 'riser', gain: 0.27 });
  events.push({ beat: at(20, 0), duration: 3.5, note: null, instrument: 'crash', gain: 0.36 });

  // 파이널 빌드업 라이저 및 전조 크래시
  events.push({ beat: at(32, 0), duration: 10.0, note: null, instrument: 'riser', gain: 0.34 });
  events.push({ beat: at(34, 0), duration: 4.0, note: null, instrument: 'crash', gain: 0.44 });
  events.push({ beat: at(42, 0), duration: 3.5, note: null, instrument: 'crash', gain: 0.36 });
  events.push({ beat: at(49, 0), duration: 3.8, note: null, instrument: 'crash', gain: 0.26 });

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
    const isFinalChorus = sec === 'finalChorus';
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';
    const isBreakBar = isPreBreak || isFinalBreak;

    // 1. 나일론기타 저음 근음 + 6/8 춤곡 스트럼 (1·4박 강세)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 4.8, note: chord.bass, instrument: 'nylonGuitar', gain: 0.24 });
      events.push({ beat: startBeat, duration: 4.6, note: chord.pad[1], instrument: 'nylonGuitar', gain: 0.16 });
    } else {
      const strumOffsets = isIntro || isBridge || isOutro ? [0, 3] : [0, 2, 3, 5];
      strumOffsets.forEach((off) => {
        if (isBreakBar && off >= 4) {
          return;
        }
        const accent = off === 0 || off === 3 ? 1.0 : 0.72;
        events.push({
          beat: at(item.bar, off),
          duration: off === 0 || off === 3 ? 1.6 : 0.9,
          note: off === 0 || off === 3 ? chord.bass : chord.pad[0],
          instrument: 'nylonGuitar',
          gain: (isFinalChorus ? 0.19 : isChorus ? 0.17 : 0.145) * accent,
        });
        events.push({
          beat: at(item.bar, off),
          duration: 1.0,
          note: chord.pad[2],
          instrument: 'nylonGuitar',
          gain: (isFinalChorus ? 0.15 : 0.125) * accent,
        });
      });
    }

    // 2. 켈틱 하프 6/8 롤링 아르페지오
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: at(item.bar, idx * 0.5),
          duration: 3.5,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.20,
        });
      });
    } else if (isIntro || isBridge || isOutro) {
      [0, 1, 2, 3, 4, 5].forEach((step) => {
        events.push({
          beat: at(item.bar, step),
          duration: 1.1,
          note: chord.arp[jigArp[step]],
          instrument: 'pluck',
          gain: isBridge ? 0.17 : 0.14,
        });
      });
    } else {
      const limit = isBreakBar ? 4 : 6;
      const harpGain = isFinalChorus ? 0.18 : isChorus ? 0.16 : 0.135;
      for (let step = 0; step < limit; step += 1) {
        events.push({
          beat: at(item.bar, step),
          duration: 0.85,
          note: chord.arp[jigArp[step]],
          instrument: 'pluck',
          gain: step === 0 || step === 3 ? harpGain : harpGain * 0.78,
        });
      }
    }

    // 3. 켈틱 피들 화음 더블링 (코러스·파이널)
    if (isChorus || isFinalChorus) {
      events.push({
        beat: startBeat,
        duration: 2.6,
        note: chord.fiddle[0],
        instrument: 'violin',
        gain: isFinalChorus ? 0.165 : 0.13,
      });
      events.push({
        beat: at(item.bar, 3),
        duration: 2.6,
        note: chord.fiddle[1],
        instrument: 'violin',
        gain: isFinalChorus ? 0.16 : 0.125,
      });
    }

    // 4. 보드란 북(taiko + rimshot) 진짜 6/8 지그 패턴: 0(강), 2, 3(강), 5!
    if (isIntro || isBridge) {
      continue;
    }

    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.4, note: chord.bass, instrument: 'taiko', gain: 0.40 });
      continue;
    }

    if (isBreakBar) {
      // 0~3.5박 보드란 북 가속 롤 -> 4~6박(마지막 2박) 무음 브레이크!
      [0, 1, 2, 2.5, 3, 3.5].forEach((off, idx) => {
        events.push({
          beat: at(item.bar, off),
          duration: 0.32,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.25 + idx * 0.036,
        });
        if (idx % 2 === 1) {
          events.push({ beat: at(item.bar, off), duration: 0.1, note: null, instrument: 'rimshot', gain: 0.25 });
        }
      });
      continue;
    }

    const drumGain = isFinalChorus
      ? 0.44
      : isChorus
        ? 0.39
        : isPre || isFinalBuild
          ? 0.35
          : isVerseA || isVerseB
            ? 0.31
            : 0.24;

    events.push({ beat: at(item.bar, 0), duration: 0.55, note: chord.bass, instrument: 'taiko', gain: drumGain });
    events.push({
      beat: at(item.bar, 2),
      duration: 0.42,
      note: chord.bass,
      instrument: 'taiko',
      gain: drumGain * 0.72,
    });
    events.push({
      beat: at(item.bar, 3),
      duration: 0.55,
      note: chord.bass,
      instrument: 'taiko',
      gain: drumGain * 0.94,
    });
    events.push({
      beat: at(item.bar, 5),
      duration: 0.42,
      note: chord.bass,
      instrument: 'taiko',
      gain: drumGain * 0.70,
    });

    const rimGain = isFinalChorus ? 0.25 : isChorus ? 0.22 : 0.17;
    events.push({ beat: at(item.bar, 2), duration: 0.1, note: null, instrument: 'rimshot', gain: rimGain });
    events.push({ beat: at(item.bar, 5), duration: 0.1, note: null, instrument: 'rimshot', gain: rimGain * 1.05 });

    // 경쾌한 3연음 바운스 셰이커 (0, 2, 3, 5 + 코러스 풀 6박)
    const shakerSteps = isChorus || isFinalChorus ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 5];
    shakerSteps.forEach((step) => {
      events.push({
        beat: at(item.bar, step),
        duration: 0.06,
        note: null,
        instrument: 'shaker',
        gain: step === 0 || step === 3 ? (isFinalChorus ? 0.13 : 0.105) : 0.065,
      });
    });
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움+(Lv.2) 6/8 켈틱 지그 채보 (3박 스킵 리듬·도약·연타·여백 반영, 총 187개 노트)
const NOTES = [
  // 인트로 (마디 0~3, 호흡 여백 3박 이상!)
  { beat: at(0, 0), lane: 1, length: 2.0 },
  { beat: at(0, 3), lane: 2, length: 2.0 },
  { beat: at(1, 0), lane: 0, length: 2.0 },
  { beat: at(2, 0), lane: 2 },
  { beat: at(2, 3), lane: 1 },
  { beat: at(3, 0), lane: 3, length: 2.5 },

  // 1절 A (마디 4~11): 6/8 아코디언 스킵 지그 (0, 2, 3, 5)
  { beat: at(4, 0), lane: 1 },
  { beat: at(4, 2), lane: 2 },
  { beat: at(4, 3), lane: 3 },
  { beat: at(4, 5), lane: 1 },
  { beat: at(5, 0), lane: 0 },
  { beat: at(5, 2), lane: 2 },
  { beat: at(5, 3), lane: 1, length: 1.5 },
  { beat: at(6, 0), lane: 1 },
  { beat: at(6, 2), lane: 3 },
  { beat: at(6, 3), lane: 2 },
  { beat: at(6, 5), lane: 0 },
  { beat: at(7, 0), lane: 2 },
  { beat: at(7, 2), lane: 1 },
  { beat: at(7, 3), lane: 2, length: 1.5 },
  { beat: at(8, 0), lane: 0 },
  { beat: at(8, 2), lane: 1 },
  { beat: at(8, 3), lane: 1 },
  { beat: at(8, 5), lane: 3 },
  { beat: at(9, 0), lane: 3 },
  { beat: at(9, 2), lane: 1 },
  { beat: at(9, 3), lane: 0, length: 1.5 },
  { beat: at(10, 0), lane: 1 },
  { beat: at(10, 2), lane: 2 },
  { beat: at(10, 3), lane: 0 },
  { beat: at(10, 5), lane: 2 },
  { beat: at(11, 0), lane: 3, length: 1.5 },
  { beat: at(11, 3), lane: 2, length: 1.5 },

  // 1절 B (마디 12~15): 피들 응답 춤곡
  { beat: at(12, 0), lane: 0 },
  { beat: at(12, 2), lane: 2 },
  { beat: at(12, 3), lane: 3 },
  { beat: at(12, 5), lane: 2 },
  { beat: at(13, 0), lane: 3 },
  { beat: at(13, 2), lane: 1 },
  { beat: at(13, 3), lane: 0 },
  { beat: at(13, 5), lane: 2 },
  { beat: at(14, 0), lane: 1 },
  { beat: at(14, 2), lane: 3 },
  { beat: at(14, 3), lane: 1 },
  { beat: at(14, 5), lane: 1 },
  { beat: at(15, 0), lane: 0, length: 1.5 },
  { beat: at(15, 3), lane: 2, length: 1.5 },

  // 프리코러스 빌드업 (마디 16~19, 118~120박 정적 브레이크)
  { beat: at(16, 0), lane: 2 },
  { beat: at(16, 2), lane: 0 },
  { beat: at(16, 3), lane: 2 },
  { beat: at(16, 5), lane: 1 },
  { beat: at(17, 0), lane: 0 },
  { beat: at(17, 2), lane: 2 },
  { beat: at(17, 3), lane: 3 },
  { beat: at(17, 5), lane: 2 },
  { beat: at(18, 0), lane: 1 },
  { beat: at(18, 1), lane: 2 },
  { beat: at(18, 2), lane: 0 },
  { beat: at(18, 3), lane: 2 },
  { beat: at(18, 4), lane: 1 },
  { beat: at(18, 5), lane: 3 },
  { beat: at(19, 0), lane: 3 },
  { beat: at(19, 1), lane: 1 },
  { beat: at(19, 2), lane: 0 },
  { beat: at(19, 3), lane: 2 },

  // 1후렴 (마디 20~27): 플루트+피들 지그 축제 (동시타 + 도약 + 3연음 스킵!)
  { beat: at(20, 0), lane: 0 },
  { beat: at(20, 0), lane: 3 },
  { beat: at(20, 1), lane: 2 },
  { beat: at(20, 2), lane: 1 },
  { beat: at(20, 3), lane: 3 },
  { beat: at(20, 5), lane: 1 },
  { beat: at(21, 0), lane: 2 },
  { beat: at(21, 2), lane: 0 },
  { beat: at(21, 3), lane: 0 },
  { beat: at(21, 4), lane: 1 },
  { beat: at(21, 5), lane: 2 },
  { beat: at(22, 0), lane: 1 },
  { beat: at(22, 0), lane: 3 },
  { beat: at(22, 2), lane: 0 },
  { beat: at(22, 3), lane: 2 },
  { beat: at(22, 4), lane: 1 },
  { beat: at(22, 5), lane: 3 },
  { beat: at(23, 0), lane: 1 },
  { beat: at(23, 2), lane: 0 },
  { beat: at(23, 3), lane: 2, length: 1.5 },
  { beat: at(24, 0), lane: 0 },
  { beat: at(24, 0), lane: 2 },
  { beat: at(24, 1), lane: 1 },
  { beat: at(24, 2), lane: 3 },
  { beat: at(24, 3), lane: 1 },
  { beat: at(24, 5), lane: 2 },
  { beat: at(25, 0), lane: 2 },
  { beat: at(25, 2), lane: 0 },
  { beat: at(25, 3), lane: 1 },
  { beat: at(25, 4), lane: 2 },
  { beat: at(25, 5), lane: 3 },
  { beat: at(26, 0), lane: 1 },
  { beat: at(26, 2), lane: 3 },
  { beat: at(26, 3), lane: 2 },
  { beat: at(26, 4), lane: 1 },
  { beat: at(26, 5), lane: 0 },
  { beat: at(27, 0), lane: 0, length: 2.0 },
  { beat: at(27, 0), lane: 3, length: 2.0 },

  // 숲의 정적 브릿지 (마디 28~31, 3~4박 여유로운 쉼표)
  { beat: at(28, 0), lane: 1, length: 2.0 },
  { beat: at(28, 3), lane: 3, length: 1.5 },
  { beat: at(29, 0), lane: 0, length: 2.0 },
  { beat: at(30, 0), lane: 2, length: 1.5 },
  { beat: at(30, 3), lane: 1, length: 1.5 },
  { beat: at(31, 0), lane: 3, length: 2.5 },

  // 파이널 빌드업 (마디 32~33, 202~204박 정적!)
  { beat: at(32, 0), lane: 0 },
  { beat: at(32, 1), lane: 2 },
  { beat: at(32, 2), lane: 3 },
  { beat: at(32, 3), lane: 1 },
  { beat: at(32, 4), lane: 2 },
  { beat: at(32, 5), lane: 0 },
  { beat: at(33, 0), lane: 2 },
  { beat: at(33, 1), lane: 0 },
  { beat: at(33, 2), lane: 2 },
  { beat: at(33, 3), lane: 1 },

  // 파이널 클라이막스 (마디 34~45): G -> A 전조 대축제!
  { beat: at(34, 0), lane: 0 },
  { beat: at(34, 0), lane: 3 },
  { beat: at(34, 1), lane: 1 },
  { beat: at(34, 2), lane: 2 },
  { beat: at(34, 3), lane: 0 },
  { beat: at(34, 4), lane: 1 },
  { beat: at(34, 5), lane: 3 },
  { beat: at(35, 0), lane: 1 },
  { beat: at(35, 2), lane: 3 },
  { beat: at(35, 3), lane: 2 },
  { beat: at(35, 4), lane: 1 },
  { beat: at(35, 5), lane: 0 },
  { beat: at(36, 0), lane: 1 },
  { beat: at(36, 0), lane: 3 },
  { beat: at(36, 1), lane: 2 },
  { beat: at(36, 2), lane: 0 },
  { beat: at(36, 3), lane: 2 },
  { beat: at(36, 5), lane: 3 },
  { beat: at(37, 0), lane: 1 },
  { beat: at(37, 2), lane: 0 },
  { beat: at(37, 3), lane: 3, length: 1.5 },
  { beat: at(38, 0), lane: 0 },
  { beat: at(38, 0), lane: 2 },
  { beat: at(38, 1), lane: 3 },
  { beat: at(38, 2), lane: 2 },
  { beat: at(38, 3), lane: 1 },
  { beat: at(38, 5), lane: 2 },
  { beat: at(39, 0), lane: 3 },
  { beat: at(39, 2), lane: 1 },
  { beat: at(39, 3), lane: 0 },
  { beat: at(39, 4), lane: 1 },
  { beat: at(39, 5), lane: 2 },
  { beat: at(40, 0), lane: 0 },
  { beat: at(40, 2), lane: 2 },
  { beat: at(40, 3), lane: 3 },
  { beat: at(40, 4), lane: 2 },
  { beat: at(40, 5), lane: 1 },
  { beat: at(41, 0), lane: 0 },
  { beat: at(41, 0), lane: 3 },
  { beat: at(41, 3), lane: 1 },
  { beat: at(41, 4), lane: 2 },
  { beat: at(41, 5), lane: 3 },
  { beat: at(42, 0), lane: 1 },
  { beat: at(42, 0), lane: 2 },
  { beat: at(42, 1), lane: 3 },
  { beat: at(42, 2), lane: 0 },
  { beat: at(42, 3), lane: 3 },
  { beat: at(42, 4), lane: 2 },
  { beat: at(42, 5), lane: 1 },
  { beat: at(43, 0), lane: 0 },
  { beat: at(43, 2), lane: 2 },
  { beat: at(43, 3), lane: 3 },
  { beat: at(43, 4), lane: 1 },
  { beat: at(43, 5), lane: 0 },
  { beat: at(44, 0), lane: 2 },
  { beat: at(44, 2), lane: 0 },
  { beat: at(44, 3), lane: 3 },
  { beat: at(44, 4), lane: 2 },
  { beat: at(44, 5), lane: 1 },
  { beat: at(45, 0), lane: 0, length: 2.0 },
  { beat: at(45, 0), lane: 3, length: 2.0 },

  // 아웃트로 & 엔딩 (마디 46~49)
  { beat: at(46, 0), lane: 2, length: 1.5 },
  { beat: at(46, 3), lane: 1, length: 1.5 },
  { beat: at(47, 0), lane: 3, length: 2.0 },
  { beat: at(48, 0), lane: 1, length: 1.5 },
  { beat: at(48, 3), lane: 2, length: 1.5 },
  { beat: at(49, 0), lane: 0, length: 3.5 },
  { beat: at(49, 0), lane: 3, length: 3.5 },
];

// 동시타 보조 화음 음정을 해당 6/8 마디 코드에서 선택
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
        durationBeat: isHold ? note.length : 0.9,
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
  category: 'original',
  tag: '6/8 켈틱 지그',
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
