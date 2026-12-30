// 달빛 아리랑 - 한국 전통 5음계 기반 퓨전 국악 오리지널 곡 및 4키 쉬움 채보 (전면 리뉴얼)

const BPM = 96;
const DURATION_SEC = 105;
const KEY_INSTRUMENT = 'koto';

// 로비 미리듣기 시작 박자 (1절 프리코러스 끝 빌드업 ~ 1코러스 하이라이트)
const PREVIEW_START_BEAT = 52;

// 퓨전 국악 공간감과 저음 울림을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.42,
  lowShelfGainDb: 4.0,
  highShelfGainDb: 1.5,
  compThreshold: -7,
};

// 코드 진행별 구성음 정의 (G 장조 5음계 + 파이널 +2반음 전조 A 장조 5음계)
const CHORDS = {
  // G 장조 5음계 계열 (G, A, B, D, E)
  Gadd9: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'A4'], arp: ['G4', 'A4', 'B4', 'D5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'D5'] },
  D6sus4: { bass: 'D2', pad: ['D3', 'G3', 'A3', 'B3'], arp: ['D4', 'G4', 'A4', 'B4'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'G4', 'A4'], arp: ['B4', 'D5', 'E5', 'G5'] },
  Am7: { bass: 'A2', pad: ['A3', 'D4', 'E4', 'G4'], arp: ['A4', 'B4', 'D5', 'E5'] },
  // A 장조 5음계 계열 (A, B, C#, E, F# — 파이널 +2반음 전조)
  Aadd9: { bass: 'A2', pad: ['A3', 'C#4', 'E4', 'B4'], arp: ['A4', 'B4', 'C#5', 'E5'] },
  Fsm7: { bass: 'F#2', pad: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#4', 'A4', 'C#5', 'E5'] },
  Dmaj7: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['F#4', 'A4', 'C#5', 'E5'] },
  E6sus4: { bass: 'E2', pad: ['E3', 'A3', 'B3', 'C#4'], arp: ['E4', 'A4', 'B4', 'C#5'] },
  Csm7: { bass: 'C#2', pad: ['C#3', 'E3', 'A3', 'B3'], arp: ['C#5', 'E5', 'F#5', 'A5'] },
  Bm7_A: { bass: 'B2', pad: ['B3', 'E4', 'F#4', 'A4'], arp: ['B4', 'C#5', 'E5', 'F#5'] },
};

// 마디별 코드 진행 (총 42마디 = 168박, 96 BPM 기준 105초, chord2로 2박 분할 지원)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 미니멀 가야금과 달빛 징 여백
  { bar: 0, chord: 'Gadd9', section: 'intro' },
  { bar: 1, chord: 'D6sus4', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 굿거리·세마치 느낌의 가야금 주선율
  { bar: 2, chord: 'Gadd9', section: 'verseA' },
  { bar: 3, chord: 'Em7', section: 'verseA' },
  { bar: 4, chord: 'Cmaj7', chord2: 'Am7', section: 'verseA' },
  { bar: 5, chord: 'D6sus4', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 대금 선율 합류와 장구 채편 그루브
  { bar: 6, chord: 'Em7', section: 'verseB' },
  { bar: 7, chord: 'Bm7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', chord2: 'Am7', section: 'verseB' },
  { bar: 9, chord: 'D6sus4', section: 'verseB' },
  // 1절 프리코러스 빌드업 (마디 10~13, 40~56박): 라이저 + 대북 롤 + 마지막 1박 무음 브레이크
  { bar: 10, chord: 'Cmaj7', section: 'pre' },
  { bar: 11, chord: 'D6sus4', section: 'pre' },
  { bar: 12, chord: 'Em7', section: 'pre' },
  { bar: 13, chord: 'D6sus4', section: 'pre' },
  // 1코러스 (마디 14~19, 56~80박): 징+임팩트 폭발, 가야금·대금·스트링·대북 합주
  { bar: 14, chord: 'Gadd9', section: 'chorus' },
  { bar: 15, chord: 'D6sus4', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Bm7', section: 'chorus' },
  { bar: 18, chord: 'Cmaj7', chord2: 'Am7', section: 'chorus' },
  { bar: 19, chord: 'D6sus4', section: 'chorus' },
  // 브릿지 (마디 20~23, 80~96박): 악기를 훅 빼는 대금 독주와 가야금 여백
  { bar: 20, chord: 'Cmaj7', section: 'bridge' },
  { bar: 21, chord: 'Bm7', section: 'bridge' },
  { bar: 22, chord: 'Am7', section: 'bridge' },
  { bar: 23, chord: 'D6sus4', section: 'bridge' },
  // 2절 (마디 24~27, 96~112박): 경쾌한 세마치 당김음 변주
  { bar: 24, chord: 'Gadd9', section: 'verse2' },
  { bar: 25, chord: 'Em7', section: 'verse2' },
  { bar: 26, chord: 'Cmaj7', chord2: 'Am7', section: 'verse2' },
  { bar: 27, chord: 'D6sus4', section: 'verse2' },
  // 파이널 빌드업 (마디 28~31, 112~128박): 라이저 + 대북·장구 몰아치기 + 0.5박 정적
  { bar: 28, chord: 'Em7', section: 'finalBuild' },
  { bar: 29, chord: 'Bm7', section: 'finalBuild' },
  { bar: 30, chord: 'Cmaj7', section: 'finalBuild' },
  { bar: 31, chord: 'D6sus4', chord2: 'E6sus4', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 32~39, 128~160박): G -> A (+2반음 전조!) 대서사 정점
  { bar: 32, chord: 'Aadd9', section: 'finalClimax' },
  { bar: 33, chord: 'E6sus4', section: 'finalClimax' },
  { bar: 34, chord: 'Fsm7', section: 'finalClimax' },
  { bar: 35, chord: 'Csm7', section: 'finalClimax' },
  { bar: 36, chord: 'Dmaj7', section: 'finalClimax' },
  { bar: 37, chord: 'Aadd9', section: 'finalClimax' },
  { bar: 38, chord: 'Bm7_A', section: 'finalClimax' },
  { bar: 39, chord: 'E6sus4', section: 'finalClimax' },
  // 아웃트로 & 엔딩 (마디 40~41, 160~168박): A장조 달빛 여운 마무리
  { bar: 40, chord: 'Dmaj7', chord2: 'E6sus4', section: 'outro' },
  { bar: 41, chord: 'Aadd9', section: 'ending' },
];

// 섹션별 주선율 이벤트 (가야금 koto, 대금 shakuhachi, 편경 bell 전환)
const MELODY_EVENTS = [
  // 인트로 (0~8박): 고요한 가야금 독주와 편경 포인트
  { beat: 0, duration: 1.4, note: 'G4', instrument: 'koto', gain: 0.24 },
  { beat: 1.5, duration: 0.8, note: 'A4', instrument: 'koto', gain: 0.22 },
  { beat: 2.5, duration: 1.2, note: 'B4', instrument: 'koto', gain: 0.24 },
  { beat: 4, duration: 1.0, note: 'D5', instrument: 'koto', gain: 0.26 },
  { beat: 5.5, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.26 },
  { beat: 6.5, duration: 1.2, note: 'D5', instrument: 'bell', gain: 0.26 },

  // 1절 A 파트 (8~24박): 가야금 3+3+2 점음표 굿거리 선율
  { beat: 8, duration: 1.3, note: 'G4', instrument: 'koto', gain: 0.29 },
  { beat: 9.5, duration: 1.2, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: 11, duration: 0.8, note: 'D5', instrument: 'koto', gain: 0.3 },
  { beat: 12, duration: 1.0, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 13.5, duration: 0.8, note: 'D5', instrument: 'koto', gain: 0.28 },
  { beat: 14.5, duration: 1.2, note: 'B4', instrument: 'koto', gain: 0.28 },
  { beat: 16, duration: 0.9, note: 'G4', instrument: 'koto', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'A4', instrument: 'koto', gain: 0.27 },
  { beat: 17.5, duration: 1.2, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: 19, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 20, duration: 1.3, note: 'D5', instrument: 'koto', gain: 0.29 },
  { beat: 21.5, duration: 0.8, note: 'B4', instrument: 'koto', gain: 0.28 },
  { beat: 22.5, duration: 1.2, note: 'A4', instrument: 'koto', gain: 0.29 },

  // 1절 B 파트 (24~40박): 대금(shakuhachi) 서정 선율 전환
  { beat: 24, duration: 1.4, note: 'B4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 25.5, duration: 1.2, note: 'D5', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 27, duration: 0.8, note: 'E5', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 28, duration: 1.3, note: 'G5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 29.5, duration: 0.9, note: 'E5', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 30.5, duration: 1.2, note: 'D5', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 32, duration: 0.9, note: 'E5', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'shakuhachi', gain: 0.28 },
  { beat: 33.5, duration: 1.2, note: 'B4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 35, duration: 0.8, note: 'A4', instrument: 'shakuhachi', gain: 0.28 },
  { beat: 36, duration: 1.3, note: 'B4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 37.5, duration: 0.8, note: 'D5', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 38.5, duration: 1.2, note: 'A4', instrument: 'shakuhachi', gain: 0.29 },

  // 1절 프리코러스 (40~56박): 가야금 + 편경 상승, 55~56박 무음 브레이크!
  { beat: 40, duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 41.5, duration: 1.2, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 43, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 44, duration: 1.0, note: 'D5', instrument: 'koto', gain: 0.3 },
  { beat: 45, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 46, duration: 1.4, note: 'G5', instrument: 'bell', gain: 0.31 },
  { beat: 48, duration: 0.9, note: 'G5', instrument: 'koto', gain: 0.32 },
  { beat: 49, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.32 },
  { beat: 49.5, duration: 1.0, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 51, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 52, duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.31 },
  { beat: 53, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 54, duration: 0.8, note: 'G5', instrument: 'bell', gain: 0.33 },
  { beat: 54.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.34 },

  // 1코러스 (56~80박): 가야금 + 편경 + 대금 3+3+2 퓨전 국악 폭발
  { beat: 56, duration: 1.3, note: 'G5', instrument: 'koto', gain: 0.33 },
  { beat: 56, duration: 1.4, note: 'B5', instrument: 'bell', gain: 0.33 },
  { beat: 57.5, duration: 1.1, note: 'A5', instrument: 'koto', gain: 0.32 },
  { beat: 59, duration: 0.8, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 60, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 61, duration: 0.5, note: 'D5', instrument: 'koto', gain: 0.31 },
  { beat: 61.5, duration: 0.5, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 62, duration: 1.5, note: 'A5', instrument: 'bell', gain: 0.33 },
  { beat: 64, duration: 1.3, note: 'G5', instrument: 'koto', gain: 0.33 },
  { beat: 64, duration: 1.3, note: 'B5', instrument: 'bell', gain: 0.31 },
  { beat: 65.5, duration: 0.6, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 66, duration: 0.9, note: 'G5', instrument: 'koto', gain: 0.32 },
  { beat: 67, duration: 0.9, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 68, duration: 1.3, note: 'G5', instrument: 'koto', gain: 0.32 },
  { beat: 69.5, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 70.5, duration: 1.2, note: 'D5', instrument: 'koto', gain: 0.31 },
  { beat: 72, duration: 1.3, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 72, duration: 1.4, note: 'G5', instrument: 'bell', gain: 0.33 },
  { beat: 73.5, duration: 1.1, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 75, duration: 0.8, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 76, duration: 0.9, note: 'A5', instrument: 'koto', gain: 0.32 },
  { beat: 77, duration: 0.5, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 77.5, duration: 0.5, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'D5', instrument: 'koto', gain: 0.32 },

  // 브릿지 (80~96박): 대금(shakuhachi) 독주 + 가야금 여백 정적
  { beat: 80, duration: 1.8, note: 'E5', instrument: 'shakuhachi', gain: 0.27 },
  { beat: 82, duration: 1.6, note: 'D5', instrument: 'shakuhachi', gain: 0.26 },
  { beat: 84, duration: 1.3, note: 'B4', instrument: 'shakuhachi', gain: 0.26 },
  { beat: 85.5, duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.25 },
  { beat: 86.5, duration: 1.3, note: 'A4', instrument: 'shakuhachi', gain: 0.26 },
  { beat: 88, duration: 1.8, note: 'B4', instrument: 'shakuhachi', gain: 0.26 },
  { beat: 90, duration: 1.6, note: 'G4', instrument: 'shakuhachi', gain: 0.25 },
  { beat: 92, duration: 1.0, note: 'A4', instrument: 'koto', gain: 0.26 },
  { beat: 93, duration: 1.0, note: 'B4', instrument: 'koto', gain: 0.27 },
  { beat: 94, duration: 1.6, note: 'D5', instrument: 'shakuhachi', gain: 0.28 },
  { beat: 94, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.24 },

  // 2절 (96~112박): 경쾌한 가야금 세마치 당김음 변주
  { beat: 96, duration: 1.3, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: 97.5, duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.3 },
  { beat: 98.5, duration: 0.5, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 99, duration: 0.8, note: 'G5', instrument: 'koto', gain: 0.32 },
  { beat: 100, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.3 },
  { beat: 101, duration: 0.5, note: 'D5', instrument: 'koto', gain: 0.29 },
  { beat: 101.5, duration: 1.2, note: 'B4', instrument: 'koto', gain: 0.29 },
  { beat: 103, duration: 0.8, note: 'A4', instrument: 'koto', gain: 0.28 },
  { beat: 104, duration: 1.3, note: 'G4', instrument: 'koto', gain: 0.29 },
  { beat: 105.5, duration: 0.9, note: 'B4', instrument: 'koto', gain: 0.3 },
  { beat: 106.5, duration: 0.5, note: 'D5', instrument: 'koto', gain: 0.3 },
  { beat: 107, duration: 0.8, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 108, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.31 },
  { beat: 109, duration: 0.9, note: 'D5', instrument: 'koto', gain: 0.29 },
  { beat: 110, duration: 1.5, note: 'A4', instrument: 'koto', gain: 0.3 },

  // 파이널 빌드업 (112~128박): 대금+가야금 교차 상승, 127~128박 0.5~1박 정적!
  { beat: 112, duration: 1.3, note: 'D5', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 113.5, duration: 1.1, note: 'E5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 115, duration: 0.8, note: 'G5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 116, duration: 0.9, note: 'A5', instrument: 'koto', gain: 0.32 },
  { beat: 117, duration: 0.9, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 118, duration: 1.4, note: 'E5', instrument: 'bell', gain: 0.32 },
  { beat: 120, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 121, duration: 0.9, note: 'G5', instrument: 'koto', gain: 0.33 },
  { beat: 122, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 122.5, duration: 0.5, note: 'G5', instrument: 'koto', gain: 0.31 },
  { beat: 123, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 124, duration: 0.9, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 125, duration: 0.9, note: 'F#5', instrument: 'koto', gain: 0.33 },
  { beat: 126, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.34 },
  { beat: 126.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.35 },

  // 파이널 클라이막스 (128~160박): G -> A (+2반음 전조!) 가야금·대금·편경 대서사
  { beat: 128, duration: 1.3, note: 'A5', instrument: 'koto', gain: 0.35 },
  { beat: 128, duration: 1.5, note: 'C#6', instrument: 'bell', gain: 0.35 },
  { beat: 129.5, duration: 0.9, note: 'B5', instrument: 'koto', gain: 0.34 },
  { beat: 130.5, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.34 },
  { beat: 131, duration: 0.8, note: 'C#6', instrument: 'koto', gain: 0.35 },
  { beat: 132, duration: 0.9, note: 'B5', instrument: 'koto', gain: 0.34 },
  { beat: 133, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 133.5, duration: 0.5, note: 'F#5', instrument: 'koto', gain: 0.33 },
  { beat: 134, duration: 1.5, note: 'E5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 134, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.33 },
  { beat: 136, duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.34 },
  { beat: 136, duration: 1.3, note: 'A5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 137.5, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 138, duration: 0.9, note: 'B5', instrument: 'koto', gain: 0.34 },
  { beat: 139, duration: 0.9, note: 'C#6', instrument: 'koto', gain: 0.35 },
  { beat: 140, duration: 1.3, note: 'B5', instrument: 'koto', gain: 0.34 },
  { beat: 141.5, duration: 0.8, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 142.5, duration: 1.2, note: 'F#5', instrument: 'koto', gain: 0.33 },
  { beat: 144, duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.34 },
  { beat: 144, duration: 1.5, note: 'A5', instrument: 'bell', gain: 0.35 },
  { beat: 145.5, duration: 0.9, note: 'B5', instrument: 'koto', gain: 0.35 },
  { beat: 146.5, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.34 },
  { beat: 147, duration: 0.8, note: 'C#6', instrument: 'bell', gain: 0.36 },
  { beat: 148, duration: 0.9, note: 'C#6', instrument: 'koto', gain: 0.35 },
  { beat: 149, duration: 0.5, note: 'B5', instrument: 'koto', gain: 0.34 },
  { beat: 149.5, duration: 0.5, note: 'A5', instrument: 'koto', gain: 0.33 },
  { beat: 150, duration: 1.5, note: 'F#5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 152, duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.34 },
  { beat: 152, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.35 },
  { beat: 153.5, duration: 0.9, note: 'A5', instrument: 'koto', gain: 0.34 },
  { beat: 154.5, duration: 0.5, note: 'F#5', instrument: 'koto', gain: 0.34 },
  { beat: 155, duration: 0.8, note: 'B5', instrument: 'koto', gain: 0.35 },
  { beat: 156, duration: 0.9, note: 'A5', instrument: 'koto', gain: 0.34 },
  { beat: 157, duration: 0.5, note: 'F#5', instrument: 'koto', gain: 0.33 },
  { beat: 157.5, duration: 0.5, note: 'E5', instrument: 'koto', gain: 0.32 },
  { beat: 158, duration: 1.6, note: 'E5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 158, duration: 1.6, note: 'B5', instrument: 'bell', gain: 0.35 },

  // 아웃트로 & 엔딩 (160~168박): A장조 달빛 여운 마무리
  { beat: 160, duration: 1.3, note: 'F#5', instrument: 'koto', gain: 0.29 },
  { beat: 161.5, duration: 1.1, note: 'E5', instrument: 'koto', gain: 0.28 },
  { beat: 163, duration: 0.9, note: 'C#5', instrument: 'koto', gain: 0.27 },
  { beat: 164, duration: 3.4, note: 'A4', instrument: 'koto', gain: 0.3 },
  { beat: 164, duration: 3.8, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 164.5, duration: 3.0, note: 'E5', instrument: 'shakuhachi', gain: 0.24 },
];

// 반주(가야금 아르페지오, 대금 대선율, 스트링, 베이스, 대북, 장구 채편, 징, 라이저/임팩트) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const usedMelodyBeats = new Set();
  usedMelodyIndices.forEach((index) => {
    if (MELODY_EVENTS[index]) {
      usedMelodyBeats.add(MELODY_EVENTS[index].beat);
    }
  });

  // 인트로 시작 달빛 징 여운
  events.push({ beat: 0, duration: 3.6, note: null, instrument: 'gong', gain: 0.28 });

  // 1절 프리코러스 끝 라이저 (52~55박, 55~56박 무음 브레이크!)
  events.push({ beat: 52, duration: 3.0, note: null, instrument: 'riser', gain: 0.26 });

  // 1코러스 폭발: 징 + 시네마틱 임팩트
  events.push({ beat: 56, duration: 3.5, note: null, instrument: 'gong', gain: 0.42 });
  events.push({ beat: 56, duration: 2.0, note: null, instrument: 'impact', gain: 0.44 });

  // 파이널 빌드업 라이저 (124~127박, 127~128박 정적 브레이크!)
  events.push({ beat: 124, duration: 3.0, note: null, instrument: 'riser', gain: 0.32 });

  // 파이널 클라이막스 전조 대폭발: 징 + 임팩트 + 크래시
  events.push({ beat: 128, duration: 4.0, note: null, instrument: 'gong', gain: 0.5 });
  events.push({ beat: 128, duration: 2.4, note: null, instrument: 'impact', gain: 0.5 });
  events.push({ beat: 128, duration: 2.8, note: null, instrument: 'crash', gain: 0.34 });
  events.push({ beat: 144, duration: 3.0, note: null, instrument: 'gong', gain: 0.38 });

  // 대단원 엔딩 징 여운
  events.push({ beat: 164, duration: 4.0, note: null, instrument: 'gong', gain: 0.36 });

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
    const isFinalClimax = item.section === 'finalClimax';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 13 || item.bar === 31;

    // 1. 스트링 패드 (인트로·1절A·브릿지는 배제하여 다이나믹 대비 극대화)
    if (!isIntro && !isVerseA && !isBridge) {
      const stringGain = isFinalClimax
        ? 0.19
        : isChorus
          ? 0.15
          : isFinalBuild
            ? 0.135
            : isPre
              ? 0.115
              : isEnding
                ? 0.11
                : 0.09;
      if (chord2) {
        for (const padNote of chord.pad) {
          events.push({ beat: startBeat, duration: 1.9, note: padNote, instrument: 'strings', gain: stringGain });
        }
        for (const padNote of chord2.pad) {
          const dur = isBreakBar ? 1.0 : 1.9;
          events.push({ beat: startBeat + 2, duration: dur, note: padNote, instrument: 'strings', gain: stringGain });
        }
      } else {
        const dur = isBreakBar ? 2.9 : isEnding ? 3.9 : 3.7;
        for (const padNote of chord.pad) {
          events.push({ beat: startBeat, duration: dur, note: padNote, instrument: 'strings', gain: stringGain });
        }
      }
      // 파이널 클라이막스 고음역 스트링 옥타브 보강
      if (isFinalClimax) {
        events.push({ beat: startBeat, duration: 3.7, note: chord.arp[3], instrument: 'strings', gain: 0.12 });
      }
    }

    // 2. 가야금(koto) 엇박 아르페지오 반주 (브레이크 마디 마지막 박은 비움)
    if (!isIntro && !isOutro && !isEnding) {
      const arpOffsets = isBridge
        ? [1.5, 3.5]
        : isVerseA
          ? [0.5, 2.0, 3.5]
          : [0.5, 1.5, 2.5, 3.5];
      arpOffsets.forEach((offset, idx) => {
        if (isBreakBar && offset >= 3.0) {
          return;
        }
        const arpBeat = startBeat + offset;
        if (usedMelodyBeats.has(arpBeat)) {
          return;
        }
        const activeChord = chord2 && offset >= 2 ? chord2 : chord;
        const arpNote = activeChord.arp[idx % activeChord.arp.length];
        events.push({
          beat: arpBeat,
          duration: 0.65,
          note: arpNote,
          instrument: 'koto',
          gain: isFinalClimax ? 0.16 : isChorus ? 0.14 : isBridge ? 0.09 : 0.11,
        });
      });
    }

    // 3. 파이널 클라이막스 대금(shakuhachi) 웅장한 대선율 보강
    if (isFinalClimax && item.bar % 2 === 0) {
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.arp[2],
        instrument: 'shakuhachi',
        gain: 0.16,
      });
    }

    // 4. 깊은 저음 베이스 (인트로·브릿지 제외)
    if (!isIntro && !isBridge) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 1.85,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalClimax ? 0.37 : isChorus ? 0.33 : isOutro || isEnding ? 0.24 : 0.26,
      });
      if (!isEnding && !isBreakBar) {
        const secondChord = chord2 || chord;
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: secondChord.bass,
          instrument: 'bass',
          gain: isFinalClimax ? 0.33 : isChorus ? 0.29 : 0.22,
        });
      }
    }

    // 5. 대북(taiko) & 장구 채편(rimshot) 굿거리·3+3+2 국악 타악기
    if (isIntro || isBridge) {
      // 브릿지에는 20마디·22마디 1박에만 깊은 대북 한 번으로 여백 강조
      if (isBridge && (item.bar === 20 || item.bar === 22)) {
        events.push({ beat: startBeat, duration: 1.0, note: chord.bass, instrument: 'taiko', gain: 0.26 });
      }
      continue;
    }

    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.bass, instrument: 'taiko', gain: 0.44 });
      continue;
    }

    if (isBreakBar) {
      // 브레이크 마디: 0~2.5박까지 대북·장구 가속 롤, 3.0~4.0박(마지막 1박) 완전 무음 브레이크!
      const rollBeats = [0, 0.5, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75];
      rollBeats.forEach((off, i) => {
        events.push({
          beat: startBeat + off,
          duration: 0.3,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.26 + i * 0.035,
        });
        if (i % 2 === 1) {
          events.push({ beat: startBeat + off, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.26 });
        }
      });
      continue;
    }

    if (isVerseA || isOutro) {
      // 가벼운 장구 채편 3+3+2 포인트
      events.push({ beat: startBeat, duration: 0.6, note: chord.bass, instrument: 'taiko', gain: 0.26 });
      events.push({ beat: startBeat + 1.5, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.18 });
      events.push({ beat: startBeat + 3, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.2 });
    } else if (isVerseB || isVerse2) {
      // 대북 + 장구 채편 굿거리 리듬
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'taiko', gain: 0.34 });
      events.push({ beat: startBeat + 1.5, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.22 });
      events.push({ beat: startBeat + 2.5, duration: 0.45, note: chord.bass, instrument: 'taiko', gain: 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.24 });
    } else if (isPre || isFinalBuild) {
      // 빌드업 구간: 대북과 장구 채편 점층 가속
      const boost = isFinalBuild ? 0.05 : 0;
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'taiko', gain: 0.38 + boost });
      events.push({ beat: startBeat + 1.5, duration: 0.45, note: chord.bass, instrument: 'taiko', gain: 0.3 + boost });
      events.push({ beat: startBeat + 2, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.24 + boost });
      events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'taiko', gain: 0.34 + boost });
      events.push({ beat: startBeat + 3.5, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.26 + boost });
    } else if (isChorus || isFinalClimax) {
      // 코러스 & 파이널 클라이막스: 3+3+2 웅장한 대북 + 장구 채편 + 셰이커
      const boost = isFinalClimax ? 0.06 : 0;
      events.push({ beat: startBeat, duration: 0.75, note: chord.bass, instrument: 'taiko', gain: 0.48 + boost });
      events.push({ beat: startBeat + 1.5, duration: 0.55, note: chord.bass, instrument: 'taiko', gain: 0.36 + boost });
      events.push({ beat: startBeat + 3, duration: 0.65, note: chord.bass, instrument: 'taiko', gain: 0.42 + boost });
      events.push({ beat: startBeat + 1, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.24 + boost });
      events.push({ beat: startBeat + 2.5, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.22 + boost });
      events.push({ beat: startBeat + 3.5, duration: 0.12, note: null, instrument: 'rimshot', gain: 0.26 + boost });
      for (let off = 0; off < 4; off += 0.5) {
        events.push({
          beat: startBeat + off,
          duration: 0.06,
          note: null,
          instrument: 'shaker',
          gain: off % 1 === 0 ? 0.1 : 0.06,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움(Lv.1) 채보 (총 149개 노트, 3+3+2 당김음·점음표 리듬 반영, 교차 홀드 및 중복 0건)
const NOTES = [
  // 인트로 (4~8박)
  { beat: 4, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3, length: 1.0 },

  // 1절 A 파트 (8~24박): 3+3+2 굿거리 점음표 리듬
  { beat: 8, lane: 0 },
  { beat: 9.5, lane: 1 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 3 },
  { beat: 13.5, lane: 2 },
  { beat: 14.5, lane: 1, length: 1.0 },
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 2 },
  { beat: 21.5, lane: 1 },
  { beat: 22.5, lane: 0, length: 1.0 },

  // 1절 B 파트 (24~40박): 대금 서정 선율
  { beat: 24, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 3 },
  { beat: 29.5, lane: 2 },
  { beat: 30.5, lane: 1, length: 1.0 },
  { beat: 32, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 2 },
  { beat: 37.5, lane: 3 },
  { beat: 38.5, lane: 1, length: 1.0 },

  // 1절 프리코러스 (40~55박): 상승 빌드업 + 55~56박 무음 브레이크
  { beat: 40, lane: 1 },
  { beat: 41.5, lane: 2 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 0 },
  { beat: 45, lane: 1 },
  { beat: 46, lane: 2, length: 1.0 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 3 },
  { beat: 49.5, lane: 2 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 0 },
  { beat: 53, lane: 1 },
  { beat: 54, lane: 2 },
  { beat: 54.5, lane: 3 },

  // 1코러스 (56~80박): 징+임팩트 동시타 + 3+3+2 국악 그루브
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 2 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 3 },
  { beat: 68, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70.5, lane: 0, length: 1.0 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 75, lane: 3 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 0 },
  { beat: 78, lane: 1, length: 1.5 },

  // 브릿지 (80~96박): 대금 독주와 여백의 롱노트
  { beat: 80, lane: 2, length: 1.5 },
  { beat: 82, lane: 1, length: 1.5 },
  { beat: 84, lane: 0 },
  { beat: 85.5, lane: 1 },
  { beat: 86.5, lane: 2, length: 1.0 },
  { beat: 88, lane: 2, length: 1.5 },
  { beat: 90, lane: 0, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 94, lane: 3, length: 1.5 },

  // 2절 (96~112박): 경쾌한 세마치 당김음
  { beat: 96, lane: 1 },
  { beat: 97.5, lane: 2 },
  { beat: 98.5, lane: 1 },
  { beat: 99, lane: 3 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 101.5, lane: 0 },
  { beat: 103, lane: 1 },
  { beat: 104, lane: 0 },
  { beat: 105.5, lane: 1 },
  { beat: 106.5, lane: 2 },
  { beat: 107, lane: 3 },
  { beat: 108, lane: 2 },
  { beat: 109, lane: 1 },
  { beat: 110, lane: 0, length: 1.5 },

  // 파이널 빌드업 (112~127박): 가속 + 127~128박 정적 브레이크
  { beat: 112, lane: 1 },
  { beat: 113.5, lane: 2 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 0, length: 1.0 },
  { beat: 120, lane: 1 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 3 },
  { beat: 122.5, lane: 2 },
  { beat: 123, lane: 1 },
  { beat: 124, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 2 },
  { beat: 126.5, lane: 3 },

  // 파이널 클라이막스 (128~160박): +2반음 전조 대서사, 동시타·밀도 상승
  { beat: 128, lane: 0 },
  { beat: 128, lane: 3 },
  { beat: 129.5, lane: 2 },
  { beat: 130.5, lane: 1 },
  { beat: 131, lane: 3 },
  { beat: 132, lane: 2 },
  { beat: 133, lane: 1 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 0, length: 1.5 },
  { beat: 134, lane: 3, length: 1.5 },
  { beat: 136, lane: 1 },
  { beat: 136, lane: 2 },
  { beat: 137.5, lane: 1 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 3 },
  { beat: 140, lane: 2 },
  { beat: 141.5, lane: 1 },
  { beat: 142.5, lane: 0, length: 1.0 },
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 145.5, lane: 2 },
  { beat: 146.5, lane: 1 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 149.5, lane: 0 },
  { beat: 150, lane: 1, length: 1.5 },
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 2 },
  { beat: 154.5, lane: 1 },
  { beat: 155, lane: 3 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 0 },
  { beat: 158, lane: 0, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (160~167박)
  { beat: 160, lane: 2 },
  { beat: 161.5, lane: 1 },
  { beat: 163, lane: 0 },
  { beat: 164, lane: 0, length: 2.5 },
  { beat: 164, lane: 3, length: 2.5 },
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
