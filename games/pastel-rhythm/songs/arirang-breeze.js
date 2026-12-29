// 달빛 아리랑 - 한국 전통 5음계 기반 현대 퓨전 국악 오리지널 곡 및 4키 쉬움 채보

const BPM = 96;
const DURATION_SEC = 105;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'pluck';

// 코드 진행별 구성음 정의 (G 장조 / E 단조 5음계 계열: G, A, B, D, E)
const CHORDS = {
  Gadd9: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'A4'], arp: ['G4', 'A4', 'B4', 'D5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'D5'] },
  D6sus4: { bass: 'D2', pad: ['D3', 'G3', 'A3', 'B3'], arp: ['D4', 'G4', 'A4', 'B4'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'G4', 'A4'], arp: ['B4', 'D5', 'E5', 'G5'] },
  Am7: { bass: 'A2', pad: ['A3', 'D4', 'E4', 'G4'], arp: ['A4', 'B4', 'D5', 'E5'] },
};

// 마디별 코드 진행 (총 42마디 = 168박, 96 BPM 기준 105초 풀버전)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 고요한 달빛 가야금 독주
  { bar: 0, chord: 'Gadd9', section: 'intro' },
  { bar: 1, chord: 'D6sus4', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 서정적 아리랑 주선율
  { bar: 2, chord: 'Gadd9', section: 'verseA' },
  { bar: 3, chord: 'Em7', section: 'verseA' },
  { bar: 4, chord: 'Cmaj7', section: 'verseA' },
  { bar: 5, chord: 'D6sus4', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박): 깊어지는 서정성과 반주 확장
  { bar: 6, chord: 'Em7', section: 'verseB' },
  { bar: 7, chord: 'Bm7', section: 'verseB' },
  { bar: 8, chord: 'Am7', section: 'verseB' },
  { bar: 9, chord: 'D6sus4', section: 'verseB' },
  // 1절 B 파트 (마디 10~13, 40~56박): 점층적 고조와 편경 포인트
  { bar: 10, chord: 'Cmaj7', section: 'build' },
  { bar: 11, chord: 'D6sus4', section: 'build' },
  { bar: 12, chord: 'Em7', section: 'build' },
  { bar: 13, chord: 'D6sus4', section: 'build' },
  // 1절 클라이맥스 (마디 14~19, 56~80박): 웅장한 스트링과 대북의 대서사
  { bar: 14, chord: 'Gadd9', section: 'climax' },
  { bar: 15, chord: 'D6sus4', section: 'climax' },
  { bar: 16, chord: 'Em7', section: 'climax' },
  { bar: 17, chord: 'Bm7', section: 'climax' },
  { bar: 18, chord: 'Cmaj7', section: 'climax' },
  { bar: 19, chord: 'D6sus4', section: 'climax' },
  // 간주 / 브릿지 (마디 20~23, 80~96박): 고요한 가야금·대북 간주
  { bar: 20, chord: 'Cmaj7', section: 'bridge' },
  { bar: 21, chord: 'Bm7', section: 'bridge' },
  { bar: 22, chord: 'Am7', section: 'bridge' },
  { bar: 23, chord: 'D6sus4', section: 'bridge' },
  // 2절 A 파트 (마디 24~27, 96~112박): 서정 변주와 풍성한 반주
  { bar: 24, chord: 'Gadd9', section: 'verse2A' },
  { bar: 25, chord: 'Em7', section: 'verse2A' },
  { bar: 26, chord: 'Cmaj7', section: 'verse2A' },
  { bar: 27, chord: 'D6sus4', section: 'verse2A' },
  // 2절 B 파트 (마디 28~31, 112~128박): 파이널을 향한 확장 고조
  { bar: 28, chord: 'Em7', section: 'build2' },
  { bar: 29, chord: 'Bm7', section: 'build2' },
  { bar: 30, chord: 'Cmaj7', section: 'build2' },
  { bar: 31, chord: 'D6sus4', section: 'build2' },
  // 파이널 클라이맥스 (마디 32~39, 128~160박): 스트링+대북+편경 대단원 정점
  { bar: 32, chord: 'Gadd9', section: 'finalClimax' },
  { bar: 33, chord: 'D6sus4', section: 'finalClimax' },
  { bar: 34, chord: 'Em7', section: 'finalClimax' },
  { bar: 35, chord: 'Bm7', section: 'finalClimax' },
  { bar: 36, chord: 'Cmaj7', section: 'finalClimax' },
  { bar: 37, chord: 'Gadd9', section: 'finalClimax' },
  { bar: 38, chord: 'Am7', section: 'finalClimax' },
  { bar: 39, chord: 'D6sus4', section: 'finalClimax' },
  // 대단원 엔딩 (마디 40~41, 160~168박): 달빛 여운이 남는 장엄한 마무리
  { bar: 40, chord: 'Cmaj7', section: 'outro' },
  { bar: 41, chord: 'Gadd9', section: 'ending' },
];

// 가야금(pluck) 및 편경(bell) 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 가야금 독주 (0~8박)
  { beat: 0, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.24 },
  { beat: 1, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.24 },
  { beat: 2, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 3, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 4, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 5, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 6, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.28 },

  // A 파트 (8~24박)
  { beat: 8, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 9, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 10, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 12, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 13, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 14, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 16, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 17, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.28 },
  { beat: 18, duration: 0.5, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 18.5, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 19, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 20, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 21, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 22, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },

  // A' 파트 (24~40박)
  { beat: 24, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 25, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 26, duration: 1.8, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 28, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 29, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 30, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 32, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 33.5, duration: 0.5, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 34, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },
  { beat: 36, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 37, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 38, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },

  // B 파트 - 점층적 고조 (40~56박)
  { beat: 40, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 41, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 42, duration: 1.8, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 44, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 45, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 46, duration: 1.8, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 48, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 49, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 50, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 50.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 51, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 52, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 53, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 54, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },

  // 클라이맥스 (56~80박) - 웅장한 5음계 테마와 편경 포인트
  { beat: 56, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 56, duration: 1.2, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 57, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 58, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 59, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 60, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 61, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 62, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 64, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 65, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 66, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 67, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 68, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 69, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 70, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.3 },
  { beat: 72, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 72, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.32 },
  { beat: 73, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 74, duration: 1.8, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 76, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 77, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 78, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },

  // 간주 / 브릿지 (80~96박) - 고요한 가야금 독주와 여백
  { beat: 80, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.26 },
  { beat: 81, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.25 },
  { beat: 82, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 84, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 85, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.25 },
  { beat: 86, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.26 },
  { beat: 88, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.25 },
  { beat: 89, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.24 },
  { beat: 90, duration: 1.8, note: 'G4', instrument: 'pluck', gain: 0.26 },
  { beat: 92, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.26 },
  { beat: 93, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.27 },
  { beat: 94, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 94, duration: 2.0, note: 'A5', instrument: 'bell', gain: 0.24 },

  // 2절 A 파트 - 서정 변주 (96~112박)
  { beat: 96, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 97, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 98, duration: 1.8, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 100, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 101, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 102, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 104, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 105, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.29 },
  { beat: 106, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.29 },
  { beat: 106.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 107, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 108, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 109, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 110, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },

  // 2절 B 파트 - 확장 고조 (112~128박)
  { beat: 112, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 113, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.31 },
  { beat: 114, duration: 1.8, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 116, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 117, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.31 },
  { beat: 118, duration: 1.8, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 118, duration: 1.8, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 120, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.31 },
  { beat: 121, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 122, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 122.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 123, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 124, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 125, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.31 },
  { beat: 126, duration: 1.8, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 126, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },

  // 파이널 클라이맥스 (128~160박) - 스트링+대북+편경 대단원 정점
  { beat: 128, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 128, duration: 1.4, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 129, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 130, duration: 1.0, note: 'B5', instrument: 'pluck', gain: 0.34 },
  { beat: 131, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 132, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 133, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 134, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.32 },
  { beat: 134, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 136, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 137, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 137.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 138, duration: 1.0, note: 'B5', instrument: 'pluck', gain: 0.34 },
  { beat: 139, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 140, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 141, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 142, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.32 },
  { beat: 144, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 144, duration: 1.4, note: 'G5', instrument: 'bell', gain: 0.34 },
  { beat: 145, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 146, duration: 1.8, note: 'A5', instrument: 'pluck', gain: 0.34 },
  { beat: 146, duration: 1.8, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 148, duration: 1.0, note: 'B5', instrument: 'pluck', gain: 0.34 },
  { beat: 149, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 149.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 150, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 151, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 152, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 152, duration: 1.4, note: 'A5', instrument: 'bell', gain: 0.34 },
  { beat: 153, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 154, duration: 1.8, note: 'A5', instrument: 'pluck', gain: 0.34 },
  { beat: 156, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 157, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 157.5, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 158, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.32 },
  { beat: 158, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.34 },

  // 대단원 엔딩 (160~168박) - 달빛 여운이 남는 장엄한 마무리
  { beat: 160, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 161, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.27 },
  { beat: 162, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 163, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.26 },
  { beat: 164, duration: 3.4, note: 'G4', instrument: 'pluck', gain: 0.29 },
  { beat: 164, duration: 3.8, note: 'G5', instrument: 'bell', gain: 0.32 },
];

// 반주(스트링, 가야금 아르페지오, 일렉피아노, 베이스, 대북/드럼) 및 미매핑 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const usedMelodyBeats = new Set();
  usedMelodyIndices.forEach((index) => {
    if (MELODY_EVENTS[index]) {
      usedMelodyBeats.add(MELODY_EVENTS[index].beat);
    }
  });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isVerseB = item.section === 'verseB';
    const isBuild = item.section === 'build';
    const isClimax = item.section === 'climax';
    const isBridge = item.section === 'bridge';
    const isVerse2A = item.section === 'verse2A';
    const isBuild2 = item.section === 'build2';
    const isFinalClimax = item.section === 'finalClimax';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 웅장한 스트링 패드 (인트로부터 대단원 엔딩까지 섹션별 다이내믹 조절)
    const stringGain = isFinalClimax
      ? 0.18
      : isClimax
        ? 0.16
        : isBuild2
          ? 0.145
          : isBuild
            ? 0.13
            : isVerseB || isEnding
              ? 0.1
              : isVerse2A || isBridge
                ? 0.09
                : 0.08;
    if (!isVerseA) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 4.0 : 3.8,
          note: padNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
    }

    // 따뜻한 일렉피아노 코드 화음
    const isSlowPadSection = isIntro || isBridge || isOutro || isEnding;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isSlowPadSection ? 3.6 : 2.0,
        note: padNote,
        instrument: 'epiano',
        gain: isFinalClimax ? 0.12 : isClimax ? 0.11 : isBridge ? 0.075 : 0.085,
      });
      if (!isSlowPadSection) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: padNote,
          instrument: 'epiano',
          gain: isFinalClimax ? 0.105 : isClimax ? 0.095 : 0.075,
        });
      }
    }

    // 가야금 엇박 아르페지오 반주 (메인 멜로디와 겹치지 않도록 0.5박 오프셋 배치)
    if (isVerseA || isVerseB || isBuild || isClimax || isBridge || isVerse2A || isBuild2 || isFinalClimax) {
      const arpOffsets = isVerseA
        ? [0.5, 2.5]
        : isBridge
          ? [1.5, 3.5]
          : [0.5, 1.5, 2.5, 3.5];
      arpOffsets.forEach((offset, idx) => {
        const arpBeat = startBeat + offset;
        if (usedMelodyBeats.has(arpBeat)) {
          return;
        }
        const arpNote = chord.arp[idx % chord.arp.length];
        events.push({
          beat: arpBeat,
          duration: 0.65,
          note: arpNote,
          instrument: 'pluck',
          gain: isFinalClimax ? 0.14 : isClimax ? 0.13 : isBridge ? 0.09 : 0.1,
        });
      });
    }

    // 깊은 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding || isOutro || isBridge ? 3.6 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalClimax ? 0.36 : isClimax ? 0.34 : isBridge ? 0.22 : 0.26,
      });
      if (!isOutro && !isEnding && !isVerseA && !isBridge) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalClimax ? 0.32 : isClimax ? 0.3 : 0.22,
        });
      }
    }

    // 웅장한 대북/팀파니 (빌드업, 클라이맥스, 간주, 대단원 엔딩)
    if (isBuild) {
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'drum', gain: 0.4 });
      events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.3 });
    } else if (isBuild2) {
      events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'drum', gain: 0.44 });
      events.push({ beat: startBeat + 2, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.32 });
      events.push({ beat: startBeat + 3, duration: 0.55, note: chord.bass, instrument: 'drum', gain: 0.36 });
    } else if (isClimax || isFinalClimax) {
      const peakBoost = isFinalClimax ? 0.04 : 0;
      events.push({
        beat: startBeat,
        duration: 0.75,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.5 + peakBoost,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 0.5,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.34 + peakBoost,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.65,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.42 + peakBoost,
      });
    } else if (isBridge) {
      events.push({ beat: startBeat, duration: 0.9, note: chord.bass, instrument: 'drum', gain: 0.34 });
      if (item.bar === 23) {
        events.push({ beat: startBeat + 3, duration: 0.55, note: chord.bass, instrument: 'drum', gain: 0.28 });
      }
    } else if (isOutro || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 1.4 : 0.75,
        note: chord.bass,
        instrument: 'drum',
        gain: isEnding ? 0.42 : 0.32,
      });
    }

    // 현대 퓨전 리듬 섹션 (킥, 스네어, 하이햇)
    if (isIntro || isBridge || isOutro || isEnding) {
      continue;
    }

    const isHighEnergy = isBuild || isBuild2 || isClimax || isFinalClimax;
    const hatStep = isHighEnergy ? 0.5 : 1;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isVerseA ? 0.06 : isVerse2A ? 0.08 : isOffbeat ? 0.08 : 0.12,
      });
    }

    if (isVerseB || isVerse2A || isHighEnergy) {
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalClimax ? 0.48 : isClimax ? 0.46 : isVerse2A ? 0.3 : 0.36,
      });
      if (!isVerse2A) {
        events.push({
          beat: startBeat + 2.5,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: isFinalClimax ? 0.42 : isClimax ? 0.4 : 0.3,
        });
      }
      if (isHighEnergy) {
        events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.24 });
        events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
      } else {
        events.push({
          beat: startBeat + 2,
          duration: 0.18,
          note: null,
          instrument: 'snare',
          gain: isVerse2A ? 0.15 : 0.18,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움(Lv.1) 풀버전 채보 (총 148개 노트, 4분음표·롱노트 위주, 교차 홀드 및 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 2 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 1, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 0 },
  { beat: 9, lane: 1 },
  { beat: 10, lane: 2, length: 1.5 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 0 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 26, lane: 3, length: 1.5 },
  { beat: 28, lane: 3 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 1, length: 1.5 },
  { beat: 32, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 0, length: 1.5 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 1, length: 1.5 },

  // B 파트 - 점층적 고조 (40~56박)
  { beat: 40, lane: 2 },
  { beat: 41, lane: 3 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3, length: 1.5 },

  // 클라이맥스 (56~80박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 0 },
  { beat: 60, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 70, lane: 1, length: 1.5 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 3, length: 1.5 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 0 },
  { beat: 78, lane: 1, length: 1.5 },

  // 간주 / 브릿지 (80~96박)
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 0, length: 1.5 },
  { beat: 88, lane: 2 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 0, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 94, lane: 3, length: 1.5 },

  // 2절 A 파트 - 서정 변주 (96~112박)
  { beat: 96, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 98, lane: 3, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 0, length: 1.5 },
  { beat: 104, lane: 0 },
  { beat: 105, lane: 1 },
  { beat: 106, lane: 2 },
  { beat: 106.5, lane: 3 },
  { beat: 107, lane: 2 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 0 },
  { beat: 110, lane: 0, length: 1.5 },

  // 2절 B 파트 - 확장 고조 (112~128박)
  { beat: 112, lane: 1 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 3, length: 1.5 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 0, length: 1.5 },
  { beat: 120, lane: 1 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 3 },
  { beat: 122.5, lane: 2 },
  { beat: 123, lane: 1 },
  { beat: 124, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 2, length: 1.5 },

  // 파이널 클라이맥스 (128~160박)
  { beat: 128, lane: 0 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 2 },
  { beat: 130, lane: 3 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 0 },
  { beat: 134, lane: 1, length: 1.5 },
  { beat: 136, lane: 2 },
  { beat: 137, lane: 1 },
  { beat: 137.5, lane: 2 },
  { beat: 138, lane: 3 },
  { beat: 139, lane: 2 },
  { beat: 140, lane: 1 },
  { beat: 141, lane: 0 },
  { beat: 142, lane: 1, length: 1.5 },
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 2, length: 1.5 },
  { beat: 148, lane: 3 },
  { beat: 149, lane: 2 },
  { beat: 149.5, lane: 1 },
  { beat: 150, lane: 0 },
  { beat: 151, lane: 1 },
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 154, lane: 3, length: 1.5 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 0, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },

  // 대단원 엔딩 (160~167박)
  { beat: 160, lane: 2 },
  { beat: 161, lane: 1 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 0, length: 2.5 },
  { beat: 164, lane: 3, length: 2.5 },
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
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
