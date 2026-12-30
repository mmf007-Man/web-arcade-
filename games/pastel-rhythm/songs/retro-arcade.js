// 픽셀 드림 - 100% 8비트 칩튠 사운드와 16분음표 고속 아르페지오가 질주하는 레트로 아케이드 곡 및 4키 채보

const BPM = 128;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'chiptuneLead';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (드라이하고 쨍한 8비트 패미컴/NES 칩튠 질감)
const AUDIO_PROFILE = {
  reverbReturn: 0.05,
  lowShelfGainDb: 1.2,
  highShelfGainDb: 3.2,
  compThreshold: -9,
};

// 코드 진행별 구성음 정의 (C 메이저 -> Am 보스 브릿지 -> D 메이저 +2반음 전조)
const CHORDS = {
  // 원키 (C 메이저 / Am 계열)
  C: { bass: 'C2', bassOct: 'C3', arp: ['C4', 'E4', 'G4', 'C5'] },
  G: { bass: 'G2', bassOct: 'G3', arp: ['G4', 'B4', 'D5', 'G5'] },
  Am: { bass: 'A2', bassOct: 'A3', arp: ['A4', 'C5', 'E5', 'A5'] },
  Em: { bass: 'E2', bassOct: 'E3', arp: ['E4', 'G4', 'B4', 'E5'] },
  F: { bass: 'F2', bassOct: 'F3', arp: ['F4', 'A4', 'C5', 'F5'] },
  Dm: { bass: 'D2', bassOct: 'D3', arp: ['D4', 'F4', 'A4', 'D5'] },
  G7: { bass: 'G2', bassOct: 'G3', arp: ['G4', 'B4', 'D5', 'F5'] },
  E7: { bass: 'E2', bassOct: 'E3', arp: ['E4', 'G#4', 'B4', 'D5'] },
  // 전조용 도미넌트 및 +2반음 전조 (D 메이저 계열)
  A7: { bass: 'A2', bassOct: 'A3', arp: ['A4', 'C#5', 'E5', 'G5'] },
  D: { bass: 'D2', bassOct: 'D3', arp: ['D4', 'F#4', 'A4', 'D5'] },
  A: { bass: 'A2', bassOct: 'A3', arp: ['A4', 'C#5', 'E5', 'A5'] },
  Bm: { bass: 'B2', bassOct: 'B3', arp: ['B4', 'D5', 'F#5', 'B5'] },
  'F#m': { bass: 'F#2', bassOct: 'F#3', arp: ['F#4', 'A4', 'C#5', 'F#5'] },
};

// 마디별 코드 진행 (총 55마디 = 220박, 약 103.1초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 코인 투입 징글 & 스타트 미니멀 인트로
  { bar: 0, chord: 'C', section: 'intro' },
  { bar: 1, chord: 'G', section: 'intro' },
  { bar: 2, chord: 'Am', section: 'intro' },
  { bar: 3, chord: 'G7', section: 'intro' },
  // 스테이지 1 A 파트 (마디 4~7, 16~32박) - 통통 튀는 8비트 메인 테마
  { bar: 4, chord: 'C', section: 'verseA' },
  { bar: 5, chord: 'G', section: 'verseA' },
  { bar: 6, chord: 'Am', section: 'verseA' },
  { bar: 7, chord: 'Em', section: 'verseA' },
  // 스테이지 1 B 파트 (마디 8~11, 32~48박) - 16분음표 칩튠 아르페지오 질주
  { bar: 8, chord: 'F', section: 'verseB' },
  { bar: 9, chord: 'C', section: 'verseB' },
  { bar: 10, chord: 'Dm', section: 'verseB' },
  { bar: 11, chord: 'G7', section: 'verseB' },
  // 1절 프리코러스 (마디 12~15, 48~64박) - 점프대 빌드업 + 8비트 라이저 + 0.5박 정적
  { bar: 12, chord: 'F', section: 'pre' },
  { bar: 13, chord: 'G', section: 'pre' },
  { bar: 14, chord: 'Em', section: 'pre' },
  { bar: 15, chord: 'G7', section: 'pre' },
  // 1절 코러스 (마디 16~23, 64~96박) - 아케이드 메인 후크 폭발
  { bar: 16, chord: 'F', section: 'chorus' },
  { bar: 17, chord: 'G', section: 'chorus' },
  { bar: 18, chord: 'Em', section: 'chorus' },
  { bar: 19, chord: 'Am', section: 'chorus' },
  { bar: 20, chord: 'Dm', section: 'chorus' },
  { bar: 21, chord: 'G7', section: 'chorus' },
  { bar: 22, chord: 'C', section: 'chorus' },
  { bar: 23, chord: 'G', section: 'chorus' },
  // 브릿지: 보스 조우 마이너 테마 (마디 24~29, 96~120박) - 드럼을 뺀 긴장감 있는 단조 파트
  { bar: 24, chord: 'Am', section: 'bridge' },
  { bar: 25, chord: 'F', section: 'bridge' },
  { bar: 26, chord: 'Dm', section: 'bridge' },
  { bar: 27, chord: 'E7', section: 'bridge' },
  { bar: 28, chord: 'Am', section: 'bridge2' },
  { bar: 29, chord: 'E7', section: 'bridge2' },
  // 스테이지 2 변주 (마디 30~37, 120~152박) - 경쾌한 스타카토 스피드런
  { bar: 30, chord: 'C', section: 'verse2' },
  { bar: 31, chord: 'G', section: 'verse2' },
  { bar: 32, chord: 'Am', section: 'verse2' },
  { bar: 33, chord: 'Em', section: 'verse2' },
  { bar: 34, chord: 'F', section: 'verse2' },
  { bar: 35, chord: 'C', section: 'verse2' },
  { bar: 36, chord: 'Dm', section: 'verse2' },
  { bar: 37, chord: 'G7', section: 'verse2' },
  // 파이널 빌드업 (마디 38~41, 152~168박) - A7 전조 준비 + 8비트 라이저 + 0.5박 정적
  { bar: 38, chord: 'F', section: 'finalBuild' },
  { bar: 39, chord: 'G', section: 'finalBuild' },
  { bar: 40, chord: 'Am', section: 'finalBuild' },
  { bar: 41, chord: 'A7', section: 'finalBuild' },
  // 파이널 스테이지 클라이막스 (마디 42~49, 168~200박) - D 메이저(+2반음) 전조! 초고속 칩튠 폭발
  { bar: 42, chord: 'G', section: 'finalChorus' },
  { bar: 43, chord: 'A', section: 'finalChorus' },
  { bar: 44, chord: 'F#m', section: 'finalChorus' },
  { bar: 45, chord: 'Bm', section: 'finalChorus' },
  { bar: 46, chord: 'Em', section: 'finalChorus' },
  { bar: 47, chord: 'A7', section: 'finalChorus' },
  { bar: 48, chord: 'D', section: 'finalChorus' },
  { bar: 49, chord: 'A', section: 'finalChorus' },
  // 스테이지 클리어 팡파르 & 엔딩 (마디 50~54, 200~220박) - D 메이저
  { bar: 50, chord: 'G', section: 'fanfare' },
  { bar: 51, chord: 'A', section: 'fanfare' },
  { bar: 52, chord: 'Bm', section: 'fanfare' },
  { bar: 53, chord: 'A7', section: 'fanfare' },
  { bar: 54, chord: 'D', section: 'ending' },
];

// 8비트 칩튠 리드 & 코인 벨 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 코인 스타트 징글 (0~16박)
  { beat: 0, duration: 0.25, note: 'C5', instrument: 'chiptuneLead', gain: 0.24 },
  { beat: 0.5, duration: 0.25, note: 'E5', instrument: 'chiptuneLead', gain: 0.24 },
  { beat: 1, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.26 },
  { beat: 1.5, duration: 0.35, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 4, duration: 0.35, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 5, duration: 0.25, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 5.5, duration: 0.25, note: 'B5', instrument: 'bell', gain: 0.29 },
  { beat: 6.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 8, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.28 },
  { beat: 9, duration: 0.3, note: 'C6', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 10, duration: 0.3, note: 'E6', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 11, duration: 0.3, note: 'C6', instrument: 'chiptuneLead', gain: 0.28 },
  { beat: 12, duration: 0.3, note: 'B5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 13, duration: 0.3, note: 'G5', instrument: 'chiptuneLead', gain: 0.28 },
  { beat: 14, duration: 0.8, note: 'D6', instrument: 'chiptuneLead', gain: 0.3 },

  // 스테이지 1 A 파트 (16~32박) - 통통 튀는 스타카토 리드
  { beat: 16, duration: 0.25, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 16.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 17, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 18, duration: 0.3, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 19, duration: 0.3, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 20, duration: 0.25, note: 'D5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 20.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 21, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 22, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 23, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 24, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 24.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 25, duration: 0.4, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 26, duration: 0.25, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 26.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 27, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 28, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 29, duration: 0.4, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 30, duration: 0.9, note: 'B4', instrument: 'chiptuneLead', gain: 0.3 },

  // 스테이지 1 B 파트 (32~48박)
  { beat: 32, duration: 0.25, note: 'F5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 32.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 33, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 34, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 34.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 35, duration: 0.4, note: 'F5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 36, duration: 0.4, note: 'E5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 37, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 38, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 39, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 40, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 40.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 41, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 41.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 42, duration: 0.4, note: 'F5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 43, duration: 0.4, note: 'D5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 44, duration: 0.5, note: 'G5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 44, duration: 0.5, note: 'D5', instrument: 'bell', gain: 0.26 },
  { beat: 45.5, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 46, duration: 1.0, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },

  // 1절 프리코러스 (48~63.5박, 63.5~64박 0.5박 정적 브레이크!)
  { beat: 48, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 49, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 49.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 50, duration: 0.9, note: 'C6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 52, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 53, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 53.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.29 },
  { beat: 54, duration: 0.9, note: 'D5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 56, duration: 0.25, note: 'E5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 56.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 57, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 58, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 58.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 59, duration: 0.4, note: 'E5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 60, duration: 0.3, note: 'G5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 60.5, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 61, duration: 0.3, note: 'B5', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 61.5, duration: 0.3, note: 'C6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 62, duration: 1.0, note: 'D6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 62, duration: 1.0, note: 'G5', instrument: 'bell', gain: 0.3 },

  // 1절 코러스 (64~96박) - 아케이드 메인 후크 폭발
  { beat: 64, duration: 0.45, note: 'C6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 64, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 65, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 65.5, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 66, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 66.5, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 67, duration: 0.4, note: 'F5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 68, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 69, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 69.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 70, duration: 0.9, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 72, duration: 0.45, note: 'E6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 72, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 73, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 73.5, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 74, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 74.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 75, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 76, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 77, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 78, duration: 0.9, note: 'E5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 80, duration: 0.45, note: 'F5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 80, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 81, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 81.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 82, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 82.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 83, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 84, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 85, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 85.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 86, duration: 0.9, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 88, duration: 0.45, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 88, duration: 0.45, note: 'C6', instrument: 'bell', gain: 0.29 },
  { beat: 89, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 89.5, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 90, duration: 0.9, note: 'G5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 92, duration: 0.25, note: 'G5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 92.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 93, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 94, duration: 1.0, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },

  // 브릿지: 보스 조우 마이너 테마 (96~120박) - 긴장감 있는 Am 단조
  { beat: 96, duration: 0.4, note: 'A3', instrument: 'chiptuneBass', gain: 0.34 },
  { beat: 97, duration: 0.4, note: 'C4', instrument: 'chiptuneBass', gain: 0.33 },
  { beat: 98, duration: 0.4, note: 'E4', instrument: 'chiptuneBass', gain: 0.34 },
  { beat: 99, duration: 0.4, note: 'D#4', instrument: 'chiptuneBass', gain: 0.33 },
  { beat: 100, duration: 0.4, note: 'F3', instrument: 'chiptuneBass', gain: 0.34 },
  { beat: 101, duration: 0.4, note: 'A3', instrument: 'chiptuneBass', gain: 0.33 },
  { beat: 102, duration: 0.9, note: 'C4', instrument: 'chiptuneBass', gain: 0.34 },
  { beat: 104, duration: 0.3, note: 'D5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 104.5, duration: 0.3, note: 'F5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 105, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 106, duration: 0.9, note: 'F5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 108, duration: 0.3, note: 'E5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 108.5, duration: 0.3, note: 'G#5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 109, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 110, duration: 0.9, note: 'E6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 112, duration: 0.3, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 112.5, duration: 0.3, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 113, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 113.5, duration: 0.3, note: 'E5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 114, duration: 0.9, note: 'A5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 116, duration: 0.3, note: 'G#5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 116.5, duration: 0.3, note: 'B5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 117, duration: 0.4, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 118, duration: 1.0, note: 'E6', instrument: 'chiptuneLead', gain: 0.34 },

  // 스테이지 2 변주 (120~152박) - 통통 튀는 스피드런
  { beat: 120, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 120, duration: 0.4, note: 'E5', instrument: 'bell', gain: 0.27 },
  { beat: 121, duration: 0.3, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 122, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 123, duration: 0.3, note: 'E5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 124, duration: 0.3, note: 'D5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 125, duration: 0.3, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 126, duration: 0.9, note: 'D6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 128, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 128.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 129, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 130, duration: 0.4, note: 'E5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 131, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 132, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 133, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 134, duration: 0.9, note: 'E5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 136, duration: 0.25, note: 'F5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 136.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 137, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 138, duration: 0.4, note: 'D6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 139, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 140, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 141, duration: 0.4, note: 'C6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 142, duration: 0.9, note: 'E6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 144, duration: 0.4, note: 'D6', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 145, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 146, duration: 0.4, note: 'F5', instrument: 'chiptuneLead', gain: 0.3 },
  { beat: 147, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 148, duration: 0.5, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 148, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 149.5, duration: 0.3, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 150, duration: 1.0, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },

  // 파이널 빌드업 (152~167.5박, A7 전조 직전 0.5박 정적 브레이크!)
  { beat: 152, duration: 0.9, note: 'A5', instrument: 'chiptuneLead', gain: 0.31 },
  { beat: 154, duration: 0.9, note: 'C6', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 156, duration: 0.9, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 158, duration: 0.9, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 160, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 160.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 161, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.32 },
  { beat: 161.5, duration: 0.25, note: 'C6', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 162, duration: 1.0, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 164, duration: 0.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 164.5, duration: 0.25, note: 'F#6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 165, duration: 0.25, note: 'G6', instrument: 'chiptuneLead', gain: 0.37 },
  { beat: 165.5, duration: 0.25, note: 'A6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 166, duration: 1.0, note: 'A6', instrument: 'chiptuneLead', gain: 0.4 },
  { beat: 166, duration: 1.0, note: 'C#6', instrument: 'bell', gain: 0.34 },

  // 파이널 스테이지 클라이막스 (168~200박) - D 메이저 (+2반음 전조!) 초고속 칩튠 폭발
  { beat: 168, duration: 0.45, note: 'D6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 168, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 169, duration: 0.25, note: 'C#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 169.5, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 170, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 170.5, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 171, duration: 0.4, note: 'G5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 172, duration: 0.45, note: 'A5', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 172, duration: 0.45, note: 'E6', instrument: 'bell', gain: 0.3 },
  { beat: 173, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 173.5, duration: 0.25, note: 'C#6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 174, duration: 0.9, note: 'E6', instrument: 'chiptuneLead', gain: 0.37 },
  { beat: 176, duration: 0.45, note: 'F#6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 176, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 177, duration: 0.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 177.5, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 178, duration: 0.25, note: 'C#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 178.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 179, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 180, duration: 0.45, note: 'B5', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 180, duration: 0.45, note: 'F#6', instrument: 'bell', gain: 0.31 },
  { beat: 181, duration: 0.4, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 182, duration: 0.9, note: 'F#6', instrument: 'chiptuneLead', gain: 0.37 },
  { beat: 184, duration: 0.45, note: 'G6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 184, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 185, duration: 0.25, note: 'F#6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 185.5, duration: 0.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 186, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 186.5, duration: 0.25, note: 'C#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 187, duration: 0.4, note: 'B5', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 188, duration: 0.45, note: 'C#6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 188, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 189, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 189.5, duration: 0.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 190, duration: 0.9, note: 'A6', instrument: 'chiptuneLead', gain: 0.39 },
  { beat: 192, duration: 0.45, note: 'F#6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 192, duration: 0.45, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 193, duration: 0.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 193.5, duration: 0.25, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 194, duration: 0.9, note: 'A5', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 196, duration: 0.25, note: 'A5', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 196.5, duration: 0.25, note: 'B5', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 197, duration: 0.4, note: 'C#6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 198, duration: 1.25, note: 'E6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 198, duration: 1.25, note: 'A5', instrument: 'bell', gain: 0.32 },

  // 스테이지 클리어 팡파르 & 엔딩 (200~220박) - D 메이저
  { beat: 200, duration: 0.4, note: 'D6', instrument: 'bell', gain: 0.34 },
  { beat: 201, duration: 0.4, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 202, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.32 },
  { beat: 204, duration: 0.4, note: 'A5', instrument: 'chiptuneLead', gain: 0.33 },
  { beat: 205, duration: 0.4, note: 'C#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 206, duration: 0.9, note: 'E6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 208, duration: 0.4, note: 'D6', instrument: 'chiptuneLead', gain: 0.35 },
  { beat: 209, duration: 0.4, note: 'F#6', instrument: 'chiptuneLead', gain: 0.36 },
  { beat: 210, duration: 0.9, note: 'A6', instrument: 'bell', gain: 0.37 },
  { beat: 212, duration: 0.4, note: 'G6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 213, duration: 0.4, note: 'F#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 214, duration: 0.4, note: 'E6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 215, duration: 0.4, note: 'C#6', instrument: 'chiptuneLead', gain: 0.34 },
  { beat: 216, duration: 2.5, note: 'D6', instrument: 'chiptuneLead', gain: 0.38 },
  { beat: 216, duration: 2.5, note: 'F#5', instrument: 'bell', gain: 0.34 },
];

// 반주(100% 칩튠 전용: 16분음표 고속 아르페지오, 칩튠 베이스, 8비트 킥/스네어/햇, 코인 벨, 라이저) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const fastArpPattern = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2];
  const bossArpPattern = [0, 2, 3, 2, 1, 2, 3, 1];

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre';
    const isFinalBuild = item.section === 'finalBuild';
    const isBuild = isPre || isFinalBuild;
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = item.section === 'bridge';
    const isBridge2 = item.section === 'bridge2';
    const isFanfare = item.section === 'fanfare';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 15 || item.bar === 41;

    // 8비트 빌드업 라이저 (마지막 0.5박은 정적!)
    if (isBreakBar) {
      events.push({ beat: startBeat + 0.5, duration: 3.0, note: null, instrument: 'riser', gain: item.bar === 41 ? 0.38 : 0.3 });
    }

    // NES/패미컴 특유의 초고속 16분음표 코드 아르페지오 (0.25박 간격!)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 0.4,
          note: arpNote,
          instrument: 'chiptuneLead',
          gain: 0.16,
        });
      });
    } else {
      const step = isIntro || isBridge ? 0.5 : 0.25;
      const limit = isBreakBar ? 3.5 : 4.0;
      const pattern = isBridge || isBridge2 ? bossArpPattern : fastArpPattern;
      const arpGain = isFinalChorus
        ? 0.14
        : isChorus || isFanfare
          ? 0.125
          : isBridge
            ? 0.1
            : 0.105;
      let idx = 0;
      for (let off = 0; off < limit; off += step) {
        events.push({
          beat: startBeat + off,
          duration: step * 0.8,
          note: chord.arp[pattern[idx % pattern.length]],
          instrument: 'chiptuneLead',
          gain: idx % 4 === 0 ? arpGain : arpGain * 0.82,
        });
        idx += 1;
      }
    }

    // 파이널 스테이지 클라이막스: 고음 옥타브 더블링 펄스 화음
    if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.arp[3], instrument: 'chiptuneLead', gain: 0.11 });
      events.push({ beat: startBeat + 2, duration: 1.5, note: chord.arp[2], instrument: 'chiptuneLead', gain: 0.1 });
    }

    // 8비트 펌핑 칩튠 베이스 (chiptuneBass)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.0, note: chord.bass, instrument: 'chiptuneBass', gain: 0.36 });
    } else if (!isIntro || item.bar >= 2) {
      const step = isBridge ? 1.0 : 0.5;
      const limit = isBreakBar ? 3.5 : 4.0;
      const lowGain = isFinalChorus ? 0.34 : isAnyChorus || isFanfare ? 0.32 : 0.28;
      let idx = 0;
      for (let off = 0; off < limit; off += step) {
        events.push({
          beat: startBeat + off,
          duration: step * 0.78,
          note: idx % 2 === 0 ? chord.bass : chord.bassOct,
          instrument: 'chiptuneBass',
          gain: idx % 2 === 0 ? lowGain : lowGain * 0.82,
        });
        idx += 1;
      }
    }

    // 아케이드 코인 / 파워업 / 클리어 포인트 벨 (bell)
    if (item.bar === 0) {
      events.push({ beat: 0, duration: 0.2, note: 'B5', instrument: 'bell', gain: 0.2 });
      events.push({ beat: 0.25, duration: 0.5, note: 'E6', instrument: 'bell', gain: 0.24 });
    } else if (item.bar === 16 || item.bar === 42) {
      // 코러스/파이널 진입 파워업 사운드!
      events.push({ beat: startBeat, duration: 0.22, note: chord.arp[1], instrument: 'bell', gain: 0.2 });
      events.push({ beat: startBeat + 0.25, duration: 0.22, note: chord.arp[2], instrument: 'bell', gain: 0.22 });
      events.push({ beat: startBeat + 0.5, duration: 0.45, note: chord.arp[3], instrument: 'bell', gain: 0.24 });
    } else if (isEnding) {
      events.push({ beat: startBeat, duration: 0.35, note: 'A5', instrument: 'bell', gain: 0.2 });
      events.push({ beat: startBeat + 0.5, duration: 0.35, note: 'D6', instrument: 'bell', gain: 0.22 });
      events.push({ beat: startBeat + 1.0, duration: 0.45, note: 'F#6', instrument: 'bell', gain: 0.24 });
      events.push({ beat: startBeat + 1.5, duration: 1.8, note: 'A6', instrument: 'bell', gain: 0.25 });
    }

    // 엔딩 8비트 피니시 드럼
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'chiptuneKick', gain: 0.54 });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'chiptuneSnare', gain: 0.3 });
      continue;
    }

    // 보스 조우 브릿지 1은 드럼 완전 제거로 긴장감 극대화!
    if (isBridge) {
      continue;
    }

    // 빌드업 마지막 마디: 8비트 초고속 스네어 롤 후 3.5~4.0박 0.5박 정적 브레이크!
    if (isBreakBar) {
      const roll = item.bar === 41 ? [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25] : [0, 1, 2, 2.5, 3, 3.25];
      roll.forEach((off, idx) => {
        events.push({ beat: startBeat + off, duration: 0.12, note: null, instrument: 'chiptuneSnare', gain: 0.24 + idx * 0.022 });
      });
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'chiptuneKick', gain: 0.5 });
      events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'chiptuneKick', gain: 0.52 });
      continue;
    }

    // 8비트 칩튠 하이햇 (chiptuneHat)
    if (!isIntro || item.bar >= 2) {
      for (let off = 0; off < 4; off += 0.5) {
        const isOff = off % 1 !== 0;
        events.push({
          beat: startBeat + off,
          duration: 0.06,
          note: null,
          instrument: 'chiptuneHat',
          gain: isFinalChorus ? (isOff ? 0.12 : 0.17) : (isOff ? 0.09 : 0.14),
        });
      }
    }

    // 인트로 드럼 필인
    if (isIntro) {
      if (item.bar === 3) {
        events.push({ beat: startBeat + 2, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: 0.26 });
        events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: 0.28 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: 0.32 });
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: 0.36 });
      }
      continue;
    }

    // 8비트 킥 & 스네어 패턴 (chiptuneKick / chiptuneSnare)
    events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'chiptuneKick', gain: isFinalChorus ? 0.56 : 0.5 });
    events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'chiptuneKick', gain: isFinalChorus ? 0.52 : 0.46 });
    if (isAnyChorus || isFanfare || isBuild) {
      events.push({ beat: startBeat + 1.5, duration: 0.16, note: null, instrument: 'chiptuneKick', gain: 0.4 });
      events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'chiptuneKick', gain: 0.38 });
    } else if (!isBridge2) {
      events.push({ beat: startBeat + 2.5, duration: 0.16, note: null, instrument: 'chiptuneKick', gain: 0.36 });
    }

    events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: isFinalChorus ? 0.34 : 0.3 });
    events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'chiptuneSnare', gain: isFinalChorus ? 0.36 : 0.32 });

    // 4마디 경계 8비트 스네어 필인
    if (item.bar === 29 || item.bar === 37 || item.bar === 53) {
      events.push({ beat: startBeat + 2.5, duration: 0.14, note: null, instrument: 'chiptuneSnare', gain: 0.28 });
      events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'chiptuneSnare', gain: 0.36 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 234개 노트, 보통 Lv.3, 통통 튀는 8비트 스타카토 위주, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3 },
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 0 },
  { beat: 14, lane: 2, length: 0.75 },

  // 스테이지 1 A 파트 (16~32박) - 경쾌한 스타카토 단타
  { beat: 16, lane: 1 },
  { beat: 16.5, lane: 2 },
  { beat: 17, lane: 3 },
  { beat: 18, lane: 2 },
  { beat: 19, lane: 1 },
  { beat: 20, lane: 0 },
  { beat: 20.5, lane: 1 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 3 },
  { beat: 23, lane: 2 },
  { beat: 24, lane: 2 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 0 },
  { beat: 26, lane: 1 },
  { beat: 26.5, lane: 2 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 1 },
  { beat: 30, lane: 0, length: 0.75 },

  // 스테이지 1 B 파트 (32~48박)
  { beat: 32, lane: 1 },
  { beat: 32.5, lane: 2 },
  { beat: 33, lane: 3 },
  { beat: 34, lane: 2 },
  { beat: 34.5, lane: 1 },
  { beat: 35, lane: 0 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 3 },
  { beat: 39, lane: 2 },
  { beat: 40, lane: 2 },
  { beat: 40.5, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 0 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 0 },
  { beat: 44, lane: 3 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 1, length: 1.0 },

  // 1절 프리코러스 (48~63박, 63.5~64박 0.5박 정적 브레이크!)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 49.5, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 52, lane: 3 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 1 },
  { beat: 54, lane: 0 },
  { beat: 56, lane: 1 },
  { beat: 56.5, lane: 2 },
  { beat: 57, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 58.5, lane: 1 },
  { beat: 59, lane: 0 },
  { beat: 60, lane: 0 },
  { beat: 60.5, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 1, length: 1.0 },
  { beat: 62, lane: 2, length: 1.0 },

  // 1절 코러스 (64~96박) - 아케이드 메인 후크
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 3 },
  { beat: 66, lane: 1 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 0 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 3 },
  { beat: 70, lane: 2 },
  { beat: 72, lane: 1 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 0 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 3 },
  { beat: 74.5, lane: 2 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 1 },
  { beat: 78, lane: 0 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 3 },
  { beat: 82.5, lane: 2 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 0 },
  { beat: 85, lane: 1 },
  { beat: 85.5, lane: 2 },
  { beat: 86, lane: 3 },
  { beat: 88, lane: 0 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 89.5, lane: 1 },
  { beat: 90, lane: 0 },
  { beat: 92, lane: 1 },
  { beat: 92.5, lane: 2 },
  { beat: 93, lane: 3 },
  { beat: 94, lane: 2, length: 1.0 },

  // 브릿지: 보스 조우 마이너 테마 (96~120박)
  { beat: 96, lane: 0 },
  { beat: 97, lane: 1 },
  { beat: 98, lane: 2 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 0 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 3, length: 0.75 },
  { beat: 104, lane: 1 },
  { beat: 104.5, lane: 2 },
  { beat: 105, lane: 3 },
  { beat: 106, lane: 2 },
  { beat: 108, lane: 0 },
  { beat: 108.5, lane: 1 },
  { beat: 109, lane: 2 },
  { beat: 110, lane: 3, length: 0.75 },
  { beat: 112, lane: 3 },
  { beat: 112.5, lane: 2 },
  { beat: 113, lane: 1 },
  { beat: 113.5, lane: 0 },
  { beat: 114, lane: 1 },
  { beat: 116, lane: 0 },
  { beat: 116.5, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 3, length: 1.0 },

  // 스테이지 2 변주 (120~152박)
  { beat: 120, lane: 0 },
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 3 },
  { beat: 128, lane: 3 },
  { beat: 128.5, lane: 2 },
  { beat: 129, lane: 1 },
  { beat: 130, lane: 0 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 3 },
  { beat: 133, lane: 2 },
  { beat: 134, lane: 1 },
  { beat: 136, lane: 0 },
  { beat: 136.5, lane: 1 },
  { beat: 137, lane: 2 },
  { beat: 138, lane: 3 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 0 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 3 },
  { beat: 144, lane: 2 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 0 },
  { beat: 147, lane: 2 },
  { beat: 148, lane: 0 },
  { beat: 148, lane: 3 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 1, length: 1.0 },

  // 파이널 빌드업 (152~167박, 167.5~168박 0.5박 정적 브레이크!)
  { beat: 152, lane: 0, length: 1.0 },
  { beat: 154, lane: 2, length: 1.0 },
  { beat: 156, lane: 1, length: 1.0 },
  { beat: 158, lane: 3, length: 1.0 },
  { beat: 160, lane: 0 },
  { beat: 160.5, lane: 1 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 3 },
  { beat: 162, lane: 2, length: 1.0 },
  { beat: 164, lane: 0 },
  { beat: 164.5, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 165.5, lane: 3 },
  { beat: 166, lane: 0, length: 1.0 },
  { beat: 166, lane: 3, length: 1.0 },

  // 파이널 스테이지 클라이막스 (168~200박) - D 메이저(+2반음 전조!) 동시타 & 고속 계단
  { beat: 168, lane: 0 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 3 },
  { beat: 170, lane: 1 },
  { beat: 170.5, lane: 2 },
  { beat: 171, lane: 0 },
  { beat: 172, lane: 1 },
  { beat: 172, lane: 3 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174, lane: 2 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 2 },
  { beat: 177, lane: 3 },
  { beat: 177.5, lane: 2 },
  { beat: 178, lane: 1 },
  { beat: 178.5, lane: 0 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 1 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 0 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 185.5, lane: 1 },
  { beat: 186, lane: 0 },
  { beat: 186.5, lane: 1 },
  { beat: 187, lane: 2 },
  { beat: 188, lane: 1 },
  { beat: 188, lane: 3 },
  { beat: 189, lane: 2 },
  { beat: 189.5, lane: 3 },
  { beat: 190, lane: 2 },
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 193, lane: 2 },
  { beat: 193.5, lane: 1 },
  { beat: 194, lane: 0 },
  { beat: 196, lane: 1 },
  { beat: 196.5, lane: 2 },
  { beat: 197, lane: 3 },
  { beat: 198, lane: 1, length: 1.25 },
  { beat: 198, lane: 2, length: 1.25 },

  // 스테이지 클리어 팡파르 & 엔딩 (200~218.5박)
  { beat: 200, lane: 0 },
  { beat: 201, lane: 1 },
  { beat: 202, lane: 3 },
  { beat: 204, lane: 2 },
  { beat: 205, lane: 1 },
  { beat: 206, lane: 0 },
  { beat: 208, lane: 0 },
  { beat: 209, lane: 2 },
  { beat: 210, lane: 3 },
  { beat: 212, lane: 3 },
  { beat: 213, lane: 2 },
  { beat: 214, lane: 1 },
  { beat: 215, lane: 0 },
  { beat: 216, lane: 0, length: 2.5 },
  { beat: 216, lane: 3, length: 2.5 },
];

// 현재 박자의 코드에서 메인 음과 어울리는 화음 음정 선택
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
  return chord.arp[1] || 'F#5';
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
        durationBeat: isHold ? note.length : 0.45,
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
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
