// 캔디 디스코 - 슬랩 베이스와 브라스·펑키 기타가 폭발하는 펑키 디스코 오리지널 곡 및 4키 채보

const BPM = 126;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'funkGuitar';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (타이트한 디스코 킥·슬랩 베이스와 반짝이는 하이엔드)
const AUDIO_PROFILE = {
  reverbReturn: 0.18,
  lowShelfGainDb: 4.5,
  highShelfGainDb: 2.5,
  compThreshold: -8,
  drumKit: 'edm909',
  hitSoundStyle: 'crisp',
};

// 코드 진행별 구성음 정의 (G 메이저 -> A 메이저 +2반음 전조)
const CHORDS = {
  // 원키 (G 메이저 계열)
  Gmaj7: {
    bass: 'G1',
    bassOct: 'G2',
    pad: ['G3', 'B3', 'D4', 'F#4'],
    strings: ['B4', 'D5', 'F#5'],
    arp: ['G4', 'B4', 'D5', 'F#5'],
  },
  Em7: {
    bass: 'E2',
    bassOct: 'E3',
    pad: ['E3', 'G3', 'B3', 'D4'],
    strings: ['G4', 'B4', 'D5'],
    arp: ['E5', 'G5', 'B5', 'D6'],
  },
  Cmaj7: {
    bass: 'C2',
    bassOct: 'C3',
    pad: ['C3', 'E3', 'G3', 'B3'],
    strings: ['E4', 'G4', 'B4'],
    arp: ['C5', 'E5', 'G5', 'B5'],
  },
  D7: {
    bass: 'D2',
    bassOct: 'D3',
    pad: ['D3', 'F#3', 'A3', 'C4'],
    strings: ['F#4', 'A4', 'C5'],
    arp: ['D5', 'F#5', 'A5', 'C6'],
  },
  Bm7: {
    bass: 'B1',
    bassOct: 'B2',
    pad: ['B2', 'D3', 'F#3', 'A3'],
    strings: ['D4', 'F#4', 'A4'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
  },
  Am7: {
    bass: 'A1',
    bassOct: 'A2',
    pad: ['A2', 'C3', 'E3', 'G3'],
    strings: ['C4', 'E4', 'G4'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  // 전조용 도미넌트 및 +2반음 전조 (A 메이저 계열)
  E7: {
    bass: 'E2',
    bassOct: 'E3',
    pad: ['E3', 'G#3', 'B3', 'D4'],
    strings: ['G#4', 'B4', 'D5'],
    arp: ['E5', 'G#5', 'B5', 'D6'],
  },
  Amaj7: {
    bass: 'A1',
    bassOct: 'A2',
    pad: ['A3', 'C#4', 'E4', 'G#4'],
    strings: ['C#5', 'E5', 'G#5'],
    arp: ['A4', 'C#5', 'E5', 'G#5'],
  },
  'F#m7': {
    bass: 'F#2',
    bassOct: 'F#3',
    pad: ['F#3', 'A3', 'C#4', 'E4'],
    strings: ['A4', 'C#5', 'E5'],
    arp: ['F#5', 'A5', 'C#6', 'E6'],
  },
  Dmaj7: {
    bass: 'D2',
    bassOct: 'D3',
    pad: ['D3', 'F#3', 'A3', 'C#4'],
    strings: ['F#4', 'A4', 'C#5'],
    arp: ['D5', 'F#5', 'A5', 'C#6'],
  },
  'C#m7': {
    bass: 'C#2',
    bassOct: 'C#3',
    pad: ['C#3', 'E3', 'G#3', 'B3'],
    strings: ['E4', 'G#4', 'B4'],
    arp: ['C#5', 'E5', 'G#5', 'B5'],
  },
};

// 마디별 코드 진행 (총 54마디 = 216박, 약 102.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 미니멀 로즈EP + 펑키 기타 워밍업
  { bar: 0, chord: 'Cmaj7', section: 'intro' },
  { bar: 1, chord: 'D7', section: 'intro' },
  { bar: 2, chord: 'Bm7', section: 'intro' },
  { bar: 3, chord: 'Em7', section: 'intro' },
  // 1절 벌스 A (마디 4~7, 16~32박) - 16비트 펑키 기타 컷팅 + 슬랩 베이스
  { bar: 4, chord: 'Gmaj7', section: 'verseA' },
  { bar: 5, chord: 'Em7', section: 'verseA' },
  { bar: 6, chord: 'Cmaj7', section: 'verseA' },
  { bar: 7, chord: 'D7', section: 'verseA' },
  // 1절 벌스 B (마디 8~11, 32~48박) - 로즈EP 싱코페이션 그루브
  { bar: 8, chord: 'Bm7', section: 'verseB' },
  { bar: 9, chord: 'Em7', section: 'verseB' },
  { bar: 10, chord: 'Am7', section: 'verseB' },
  { bar: 11, chord: 'D7', section: 'verseB' },
  // 1절 프리코러스 빌드업 (마디 12~15, 48~64박) - 라이저 + 롤 + 1박 무음 브레이크
  { bar: 12, chord: 'Cmaj7', section: 'pre' },
  { bar: 13, chord: 'D7', section: 'pre' },
  { bar: 14, chord: 'Bm7', section: 'pre' },
  { bar: 15, chord: 'D7', section: 'pre' },
  // 1절 코러스 (마디 16~23, 64~96박) - 브라스 + 디스코 스트링 + 펑키 기타 폭발
  { bar: 16, chord: 'Cmaj7', section: 'chorus' },
  { bar: 17, chord: 'D7', section: 'chorus' },
  { bar: 18, chord: 'Bm7', section: 'chorus' },
  { bar: 19, chord: 'Em7', section: 'chorus' },
  { bar: 20, chord: 'Am7', section: 'chorus' },
  { bar: 21, chord: 'D7', section: 'chorus' },
  { bar: 22, chord: 'Gmaj7', section: 'chorus' },
  { bar: 23, chord: 'Em7', section: 'chorus' },
  // 브릿지: 슬랩 베이스 + 클랩 펑크 브레이크다운 (마디 24~29, 96~120박)
  { bar: 24, chord: 'Em7', section: 'bridge' },
  { bar: 25, chord: 'Am7', section: 'bridge' },
  { bar: 26, chord: 'Cmaj7', section: 'bridge' },
  { bar: 27, chord: 'D7', section: 'bridge' },
  { bar: 28, chord: 'Bm7', section: 'bridge2' },
  { bar: 29, chord: 'Em7', section: 'bridge2' },
  // 2절 펑키 변주 (마디 30~37, 120~152박) - 콜앤리스폰스 그루브
  { bar: 30, chord: 'Gmaj7', section: 'verse2' },
  { bar: 31, chord: 'Em7', section: 'verse2' },
  { bar: 32, chord: 'Cmaj7', section: 'verse2' },
  { bar: 33, chord: 'D7', section: 'verse2' },
  { bar: 34, chord: 'Bm7', section: 'verse2' },
  { bar: 35, chord: 'Em7', section: 'verse2' },
  { bar: 36, chord: 'Am7', section: 'verse2' },
  { bar: 37, chord: 'D7', section: 'verse2' },
  // 파이널 빌드업 (마디 38~41, 152~168박) - E7 전조 준비 + 라이저 + 1박 무음 브레이크
  { bar: 38, chord: 'Cmaj7', section: 'finalBuild' },
  { bar: 39, chord: 'D7', section: 'finalBuild' },
  { bar: 40, chord: 'Bm7', section: 'finalBuild' },
  { bar: 41, chord: 'E7', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 42~49, 168~200박) - A 메이저(+2반음) 전조! 브라스·스트링 디스코 피버 폭발
  { bar: 42, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'E7', section: 'finalChorus' },
  { bar: 44, chord: 'C#m7', section: 'finalChorus' },
  { bar: 45, chord: 'F#m7', section: 'finalChorus' },
  { bar: 46, chord: 'Bm7', section: 'finalChorus' },
  { bar: 47, chord: 'E7', section: 'finalChorus' },
  { bar: 48, chord: 'Amaj7', section: 'finalChorus' },
  { bar: 49, chord: 'F#m7', section: 'finalChorus' },
  // 펑키 피날레 아웃트로 & 엔딩 (마디 50~53, 200~216박) - A 메이저 여운
  { bar: 50, chord: 'Dmaj7', section: 'outro' },
  { bar: 51, chord: 'E7', section: 'outro' },
  { bar: 52, chord: 'Bm7', section: 'outro' },
  { bar: 53, chord: 'Amaj7', section: 'ending' },
];

// 섹션별 메인 멜로디 이벤트 (로즈EP / 펑키기타 / 브라스 / 슬랩베이스 키음 전환)
const MELODY_EVENTS = [
  // 인트로 (0~16박) - 0~4박 반주, 4~16박 로즈EP & 펑키 기타 워밍업
  { beat: 0, duration: 0.5, note: 'G4', instrument: 'rhodes', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'B4', instrument: 'rhodes', gain: 0.22 },
  { beat: 2, duration: 1.0, note: 'D5', instrument: 'rhodes', gain: 0.24 },
  { beat: 4, duration: 0.45, note: 'A4', instrument: 'rhodes', gain: 0.26 },
  { beat: 5, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.26 },
  { beat: 5.5, duration: 0.45, note: 'C5', instrument: 'rhodes', gain: 0.27 },
  { beat: 6.5, duration: 0.75, note: 'D5', instrument: 'rhodes', gain: 0.28 },
  { beat: 8, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 9.5, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 10.5, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.27 },
  { beat: 11, duration: 0.75, note: 'A4', instrument: 'funkGuitar', gain: 0.27 },
  { beat: 12, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 13.5, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 14.5, duration: 0.9, note: 'E4', instrument: 'funkGuitar', gain: 0.29 },

  // 1절 벌스 A (16~32박) - 펑키 기타 싱코페이션 커팅 멜로디
  { beat: 16, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 16.5, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 17.5, duration: 0.45, note: 'A4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 18, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 19, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 20, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 21, duration: 0.45, note: 'A4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 21.5, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 22.5, duration: 0.75, note: 'E4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 24, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 24.5, duration: 0.45, note: 'E4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 25.5, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 26, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 27, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 28, duration: 0.45, note: 'A4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 29, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 29.5, duration: 0.45, note: 'F#4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 30.5, duration: 0.75, note: 'D4', instrument: 'funkGuitar', gain: 0.3 },

  // 1절 벌스 B (32~48박) - 로즈EP 달콤한 디스코 선율
  { beat: 32, duration: 0.45, note: 'F#4', instrument: 'rhodes', gain: 0.3 },
  { beat: 32.5, duration: 0.45, note: 'A4', instrument: 'rhodes', gain: 0.3 },
  { beat: 33.5, duration: 0.6, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 34.5, duration: 0.45, note: 'A4', instrument: 'rhodes', gain: 0.29 },
  { beat: 35, duration: 0.6, note: 'F#4', instrument: 'rhodes', gain: 0.29 },
  { beat: 36, duration: 0.45, note: 'E4', instrument: 'rhodes', gain: 0.3 },
  { beat: 37, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 37.5, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 38.5, duration: 1.0, note: 'D5', instrument: 'rhodes', gain: 0.32 },
  { beat: 40, duration: 0.45, note: 'C5', instrument: 'rhodes', gain: 0.31 },
  { beat: 40.5, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.3 },
  { beat: 41.5, duration: 0.6, note: 'A4', instrument: 'rhodes', gain: 0.3 },
  { beat: 42.5, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 44, duration: 0.45, note: 'A4', instrument: 'rhodes', gain: 0.3 },
  { beat: 44.5, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 45, duration: 0.45, note: 'C5', instrument: 'rhodes', gain: 0.32 },
  { beat: 45.5, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 46, duration: 1.25, note: 'A4', instrument: 'rhodes', gain: 0.32 },

  // 1절 프리코러스 빌드업 (48~63박, 63~64박 1박 완전 무음 브레이크!)
  { beat: 48, duration: 0.6, note: 'G4', instrument: 'brass', gain: 0.31 },
  { beat: 49, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 49.5, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.32 },
  { beat: 50, duration: 1.0, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: 52, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.32 },
  { beat: 53, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 53.5, duration: 0.45, note: 'A4', instrument: 'brass', gain: 0.31 },
  { beat: 54, duration: 1.0, note: 'F#4', instrument: 'brass', gain: 0.32 },
  { beat: 56, duration: 0.6, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: 57, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 58, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.34 },
  { beat: 59, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 60, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 60.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 61, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 61.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 62, duration: 0.9, note: 'A4', instrument: 'brass', gain: 0.36 },
  { beat: 62, duration: 0.9, note: 'F#4', instrument: 'funkGuitar', gain: 0.3 },

  // 1절 코러스 (64~96박) - 브라스 & 펑키 기타 디스코 메인 후크
  { beat: 64, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 64, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 65, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 65.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 66.5, duration: 0.6, note: 'G5', instrument: 'brass', gain: 0.35 },
  { beat: 67.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: 68, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 69, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.32 },
  { beat: 69.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 70.5, duration: 0.9, note: 'A4', instrument: 'brass', gain: 0.34 },
  { beat: 72, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.35 },
  { beat: 72, duration: 0.6, note: 'A4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 73, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 73.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 74.5, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.35 },
  { beat: 75.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 76, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: 77, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.32 },
  { beat: 77.5, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: 78.5, duration: 1.0, note: 'G4', instrument: 'brass', gain: 0.34 },
  { beat: 80, duration: 0.6, note: 'C5', instrument: 'brass', gain: 0.35 },
  { beat: 80, duration: 0.6, note: 'G4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 81, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 81.5, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.34 },
  { beat: 82.5, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: 83.5, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.33 },
  { beat: 84, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 85, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 85.5, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.35 },
  { beat: 86.5, duration: 0.9, note: 'D5', instrument: 'brass', gain: 0.35 },
  { beat: 88, duration: 0.6, note: 'G5', instrument: 'brass', gain: 0.36 },
  { beat: 88, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.3 },
  { beat: 89, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.34 },
  { beat: 89.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 90.5, duration: 0.9, note: 'B4', instrument: 'brass', gain: 0.34 },
  { beat: 92, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 93, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 93.5, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: 94, duration: 1.25, note: 'G4', instrument: 'brass', gain: 0.34 },

  // 브릿지: 슬랩 베이스 + 클랩 펑크 브레이크다운 (96~120박)
  { beat: 96, duration: 0.45, note: 'E3', instrument: 'slapBass', gain: 0.36 },
  { beat: 97.5, duration: 0.45, note: 'G3', instrument: 'slapBass', gain: 0.34 },
  { beat: 98, duration: 0.45, note: 'B3', instrument: 'slapBass', gain: 0.36 },
  { beat: 99, duration: 0.45, note: 'D4', instrument: 'slapBass', gain: 0.35 },
  { beat: 100, duration: 0.45, note: 'A3', instrument: 'slapBass', gain: 0.36 },
  { beat: 101.5, duration: 0.45, note: 'C4', instrument: 'slapBass', gain: 0.35 },
  { beat: 102, duration: 0.45, note: 'E4', instrument: 'slapBass', gain: 0.36 },
  { beat: 103, duration: 0.45, note: 'G3', instrument: 'slapBass', gain: 0.34 },
  { beat: 104, duration: 0.45, note: 'C4', instrument: 'slapBass', gain: 0.36 },
  { beat: 105, duration: 0.45, note: 'E4', instrument: 'slapBass', gain: 0.35 },
  { beat: 105.5, duration: 0.45, note: 'G4', instrument: 'slapBass', gain: 0.36 },
  { beat: 106.5, duration: 0.75, note: 'E4', instrument: 'slapBass', gain: 0.35 },
  { beat: 108, duration: 0.45, note: 'D4', instrument: 'slapBass', gain: 0.36 },
  { beat: 109.5, duration: 0.45, note: 'F#4', instrument: 'slapBass', gain: 0.35 },
  { beat: 110, duration: 0.9, note: 'A4', instrument: 'slapBass', gain: 0.36 },
  { beat: 112, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 113, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 113.5, duration: 0.45, note: 'F#5', instrument: 'funkGuitar', gain: 0.34 },
  { beat: 114.5, duration: 0.75, note: 'D5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 116, duration: 0.45, note: 'E5', instrument: 'funkGuitar', gain: 0.34 },
  { beat: 117, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 117.5, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 118, duration: 1.25, note: 'G4', instrument: 'funkGuitar', gain: 0.34 },

  // 2절 펑키 변주 (120~152박) - 펑키 기타 & 로즈EP 콜앤리스폰스
  { beat: 120, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 121, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 121.5, duration: 0.45, note: 'A4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 122.5, duration: 0.75, note: 'G4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 124, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 125, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 125.5, duration: 0.45, note: 'F#4', instrument: 'rhodes', gain: 0.3 },
  { beat: 126.5, duration: 0.75, note: 'E4', instrument: 'rhodes', gain: 0.31 },
  { beat: 128, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 129, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 129.5, duration: 0.45, note: 'C5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 130.5, duration: 0.6, note: 'E5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 131.5, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 132, duration: 0.6, note: 'A4', instrument: 'rhodes', gain: 0.32 },
  { beat: 133.5, duration: 0.45, note: 'C5', instrument: 'rhodes', gain: 0.32 },
  { beat: 134, duration: 1.0, note: 'D5', instrument: 'rhodes', gain: 0.33 },
  { beat: 136, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 136.5, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 137.5, duration: 0.6, note: 'F#5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 138.5, duration: 0.45, note: 'D5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 139, duration: 0.6, note: 'A4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 140, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.32 },
  { beat: 141, duration: 0.45, note: 'B4', instrument: 'rhodes', gain: 0.32 },
  { beat: 141.5, duration: 0.45, note: 'D5', instrument: 'rhodes', gain: 0.33 },
  { beat: 142.5, duration: 0.9, note: 'E5', instrument: 'rhodes', gain: 0.33 },
  { beat: 144, duration: 0.45, note: 'C5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 145, duration: 0.45, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 145.5, duration: 0.45, note: 'A4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 146.5, duration: 0.9, note: 'G4', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 148, duration: 0.6, note: 'A4', instrument: 'brass', gain: 0.33 },
  { beat: 149.5, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.33 },
  { beat: 150, duration: 1.25, note: 'D5', instrument: 'brass', gain: 0.34 },

  // 파이널 빌드업 (152~167박, E7 전조 직전 167~168박 1박 완전 무음 브레이크!)
  { beat: 152, duration: 0.6, note: 'G4', instrument: 'brass', gain: 0.33 },
  { beat: 153, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 153.5, duration: 0.45, note: 'C5', instrument: 'brass', gain: 0.34 },
  { beat: 154, duration: 1.0, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: 156, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 157, duration: 0.45, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 157.5, duration: 0.45, note: 'A4', instrument: 'brass', gain: 0.33 },
  { beat: 158, duration: 1.0, note: 'F#4', instrument: 'brass', gain: 0.34 },
  { beat: 160, duration: 0.6, note: 'B4', instrument: 'brass', gain: 0.34 },
  { beat: 161, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.35 },
  { beat: 162, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.36 },
  { beat: 163, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.35 },
  { beat: 164, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 164.5, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 165, duration: 0.45, note: 'G#5', instrument: 'brass', gain: 0.38 },
  { beat: 165.5, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 166, duration: 0.9, note: 'E5', instrument: 'brass', gain: 0.4 },
  { beat: 166, duration: 0.9, note: 'G#4', instrument: 'funkGuitar', gain: 0.34 },

  // 파이널 클라이막스 (168~200박) - A 메이저 (+2반음 전조!) 브라스+스트링+펑키기타 폭발
  { beat: 168, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.4 },
  { beat: 168, duration: 0.6, note: 'C#5', instrument: 'funkGuitar', gain: 0.34 },
  { beat: 169, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 169.5, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 170.5, duration: 0.6, note: 'A5', instrument: 'brass', gain: 0.39 },
  { beat: 171.5, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.36 },
  { beat: 172, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.38 },
  { beat: 172, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 173, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.35 },
  { beat: 173.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 174.5, duration: 0.9, note: 'B4', instrument: 'brass', gain: 0.37 },
  { beat: 176, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.39 },
  { beat: 176, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 177, duration: 0.45, note: 'C#5', instrument: 'brass', gain: 0.36 },
  { beat: 177.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 178.5, duration: 0.6, note: 'G#5', instrument: 'brass', gain: 0.39 },
  { beat: 179.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 180, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.39 },
  { beat: 180, duration: 0.6, note: 'C#5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 181, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 181.5, duration: 0.45, note: 'C#5', instrument: 'brass', gain: 0.36 },
  { beat: 182.5, duration: 0.9, note: 'A4', instrument: 'brass', gain: 0.37 },
  { beat: 184, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.39 },
  { beat: 184, duration: 0.6, note: 'A4', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 185, duration: 0.45, note: 'C#5', instrument: 'brass', gain: 0.36 },
  { beat: 185.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.37 },
  { beat: 186.5, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.39 },
  { beat: 187.5, duration: 0.45, note: 'D5', instrument: 'brass', gain: 0.36 },
  { beat: 188, duration: 0.6, note: 'E5', instrument: 'brass', gain: 0.39 },
  { beat: 188, duration: 0.6, note: 'B4', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 189, duration: 0.45, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 189.5, duration: 0.45, note: 'G#5', instrument: 'brass', gain: 0.39 },
  { beat: 190.5, duration: 0.9, note: 'E5', instrument: 'brass', gain: 0.38 },
  { beat: 192, duration: 0.6, note: 'A5', instrument: 'brass', gain: 0.4 },
  { beat: 192, duration: 0.6, note: 'C#5', instrument: 'funkGuitar', gain: 0.34 },
  { beat: 193, duration: 0.45, note: 'G#5', instrument: 'brass', gain: 0.38 },
  { beat: 193.5, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 194.5, duration: 0.9, note: 'C#5', instrument: 'brass', gain: 0.38 },
  { beat: 196, duration: 0.6, note: 'F#5', instrument: 'brass', gain: 0.38 },
  { beat: 197, duration: 0.45, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 197.5, duration: 0.45, note: 'C#5', instrument: 'brass', gain: 0.36 },
  { beat: 198, duration: 1.5, note: 'A4', instrument: 'brass', gain: 0.39 },
  { beat: 198, duration: 1.5, note: 'E5', instrument: 'funkGuitar', gain: 0.33 },

  // 펑키 피날레 아웃트로 & 엔딩 (200~216박)
  { beat: 200, duration: 0.6, note: 'F#5', instrument: 'rhodes', gain: 0.34 },
  { beat: 201.5, duration: 0.45, note: 'E5', instrument: 'rhodes', gain: 0.32 },
  { beat: 202.5, duration: 0.9, note: 'C#5', instrument: 'rhodes', gain: 0.33 },
  { beat: 204, duration: 0.6, note: 'E5', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 205, duration: 0.6, note: 'D5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 206, duration: 1.0, note: 'B4', instrument: 'funkGuitar', gain: 0.33 },
  { beat: 208, duration: 0.6, note: 'D5', instrument: 'rhodes', gain: 0.32 },
  { beat: 209, duration: 0.6, note: 'B4', instrument: 'rhodes', gain: 0.31 },
  { beat: 210, duration: 1.0, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 212, duration: 2.5, note: 'A5', instrument: 'brass', gain: 0.38 },
  { beat: 212, duration: 2.5, note: 'C#5', instrument: 'rhodes', gain: 0.32 },
];

// 반주(포온더플로어 킥, 오프비트 오픈햇, 2·4박 클랩, 슬랩베이스, 16비트 펑키기타 컷팅, 브라스, 디스코 스트링) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerse = item.section === 'verseA' || item.section === 'verseB' || item.section === 'verse2';
    const isPre = item.section === 'pre';
    const isFinalBuild = item.section === 'finalBuild';
    const isBuild = isPre || isFinalBuild;
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = item.section === 'bridge';
    const isBridge2 = item.section === 'bridge2';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 15 || item.bar === 41;

    // 전환 이펙트 (코러스/파이널 크래시 & 빌드업 라이저)
    if (item.bar === 16 || item.bar === 42) {
      events.push({ beat: startBeat, duration: 2.8, note: null, instrument: 'crash', gain: item.bar === 42 ? 0.44 : 0.36 });
    } else if (item.bar === 20 || item.bar === 46 || item.bar === 50) {
      events.push({ beat: startBeat, duration: 2.2, note: null, instrument: 'crash', gain: 0.28 });
    }

    if (isBreakBar) {
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'riser', gain: item.bar === 41 ? 0.42 : 0.34 });
    }

    // 로즈 일렉피아노 싱코페이션 컴핑 (브릿지1 제외로 극적 정적 연출)
    if (!isBridge) {
      for (const padNote of chord.pad) {
        if (isEnding) {
          events.push({ beat: startBeat, duration: 3.8, note: padNote, instrument: 'rhodes', gain: 0.14 });
        } else if (isIntro) {
          events.push({ beat: startBeat, duration: 1.4, note: padNote, instrument: 'rhodes', gain: 0.1 });
        } else {
          const rGain = isFinalChorus ? 0.12 : isChorus ? 0.11 : 0.095;
          const offsets = isBreakBar ? [0.5, 2.0] : [0.5, 2.0, 3.5];
          for (const off of offsets) {
            events.push({ beat: startBeat + off, duration: 0.42, note: padNote, instrument: 'rhodes', gain: rGain });
          }
        }
      }
    }

    // 16비트 펑키 기타 컷팅 (벌스, 코러스, 브릿지2, 파이널)
    if (isVerse || isAnyChorus || isBridge2 || isOutro) {
      const cutOffsets = isAnyChorus ? [0.25, 0.75, 1.5, 2.25, 2.75, 3.5] : [0.5, 1.25, 2.5, 3.25];
      const cutGain = isFinalChorus ? 0.13 : isChorus ? 0.11 : 0.095;
      cutOffsets.forEach((off, idx) => {
        events.push({
          beat: startBeat + off,
          duration: 0.18,
          note: chord.arp[idx % chord.arp.length],
          instrument: 'funkGuitar',
          gain: cutGain,
        });
      });
    }

    // 화려한 디스코 스트링 스웰 (프리코러스, 코러스, 파이널 클라이막스, 아웃트로, 엔딩)
    if (isBuild || isAnyChorus || isOutro || isEnding) {
      const strGain = isFinalChorus ? 0.15 : isChorus ? 0.12 : 0.095;
      const strDur = isEnding ? 3.8 : isBreakBar ? 2.8 : 3.6;
      for (const strNote of chord.strings) {
        events.push({ beat: startBeat, duration: strDur, note: strNote, instrument: 'strings', gain: strGain });
      }
      // 파이널 클라이막스 고음 옥타브 스트링 더블링
      if (isFinalChorus) {
        events.push({ beat: startBeat, duration: 3.6, note: chord.arp[3], instrument: 'strings', gain: 0.11 });
      }
    }

    // 브라스 섹션 펑키 펀치 스탭 (코러스, 파이널 클라이막스)
    if (isAnyChorus) {
      const brassOffsets = isFinalChorus ? [0, 1.5, 2.5, 3.5] : [0, 2.5];
      const bGain = isFinalChorus ? 0.15 : 0.12;
      for (const off of brassOffsets) {
        events.push({ beat: startBeat + off, duration: 0.32, note: chord.strings[0], instrument: 'brass', gain: bGain });
        events.push({ beat: startBeat + off, duration: 0.32, note: chord.strings[2], instrument: 'brass', gain: bGain * 0.9 });
      }
    }

    // 슬랩 베이스 옥타브 펑크 (인트로 0~1마디 제외, 브레이크 마디 마지막 1박 완전 무음!)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.6, note: chord.bassOct, instrument: 'slapBass', gain: 0.38 });
    } else if (!isIntro || item.bar >= 2) {
      const bassGain = isFinalChorus ? 0.38 : isChorus || isBridge ? 0.35 : 0.3;
      const stepLimit = isBreakBar ? 3 : 4;
      for (let step = 0; step < stepLimit; step += 1) {
        events.push({ beat: startBeat + step, duration: 0.36, note: chord.bass, instrument: 'slapBass', gain: bassGain });
        events.push({ beat: startBeat + step + 0.5, duration: 0.32, note: chord.bassOct, instrument: 'slapBass', gain: bassGain * 0.9 });
      }
      if (!isBreakBar && (isAnyChorus || isBridge || isBridge2)) {
        events.push({ beat: startBeat + 1.75, duration: 0.18, note: chord.bass, instrument: 'slapBass', gain: bassGain * 0.8 });
        events.push({ beat: startBeat + 3.75, duration: 0.18, note: chord.bassOct, instrument: 'slapBass', gain: bassGain * 0.85 });
      }
    }

    // 엔딩 마디 드럼 정리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.54 });
      events.push({ beat: startBeat, duration: 2.8, note: null, instrument: 'crash', gain: 0.34 });
      continue;
    }

    // 빌드업 마지막 마디: 0~2.75박 가속 스네어+클랩 롤 후 3.0~4.0박 1박 완전 무음 브레이크!
    if (isBreakBar) {
      const roll = [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75];
      roll.forEach((off, idx) => {
        events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.24 + idx * 0.025 });
        events.push({ beat: startBeat + off, duration: 0.12, note: null, instrument: 'clap', gain: 0.2 + idx * 0.02 });
      });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 1, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.54 });
      continue;
    }

    // 브릿지 1: 킥 없이 슬랩 베이스 + 2·4박 클랩 + 16비트 하이햇 브레이크다운!
    if (isBridge) {
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'clap', gain: 0.36 });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'clap', gain: 0.38 });
      for (let step = 0; step < 4; step += 1) {
        events.push({ beat: startBeat + step, duration: 0.06, note: null, instrument: 'hat', gain: 0.1 });
        events.push({ beat: startBeat + step + 0.5, duration: 0.14, note: null, instrument: 'openHat', gain: 0.14 });
      }
      continue;
    }

    // 포온더플로어 4비트 킥 (매 정박 0, 1, 2, 3)
    const kickGain = isIntro ? 0.42 : isFinalChorus ? 0.58 : isChorus ? 0.55 : 0.5;
    for (let step = 0; step < 4; step += 1) {
      events.push({ beat: startBeat + step, duration: 0.2, note: null, instrument: 'kick', gain: kickGain });
    }

    // 2·4박 스네어 + 클랩 레이어
    if (!(isIntro && item.bar === 0)) {
      const snareGain = isFinalChorus ? 0.36 : isChorus ? 0.33 : 0.28;
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: snareGain });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: snareGain + 0.02 });
      events.push({ beat: startBeat + 1, duration: 0.15, note: null, instrument: 'clap', gain: snareGain * 0.9 });
      events.push({ beat: startBeat + 3, duration: 0.15, note: null, instrument: 'clap', gain: (snareGain + 0.02) * 0.9 });
    }

    // 디스코 시그니처: 정박 클로즈 햇 + 오프비트 오픈햇 (매 0.5박!)
    for (let step = 0; step < 4; step += 1) {
      events.push({ beat: startBeat + step, duration: 0.06, note: null, instrument: 'hat', gain: 0.11 });
      events.push({
        beat: startBeat + step + 0.5,
        duration: 0.2,
        note: null,
        instrument: 'openHat',
        gain: isFinalChorus ? 0.22 : isChorus ? 0.19 : 0.15,
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 228개 노트, 보통 Lv.3, 디스코 싱코페이션 리듬, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~16박)
  { beat: 4, lane: 1 },
  { beat: 5, lane: 2 },
  { beat: 5.5, lane: 3 },
  { beat: 6.5, lane: 2 },
  { beat: 8, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10.5, lane: 0 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 3 },
  { beat: 13.5, lane: 2 },
  { beat: 14.5, lane: 0, length: 0.75 },

  // 1절 벌스 A (16~32박) - 펑키 기타 싱코페이션 그루브
  { beat: 16, lane: 3 },
  { beat: 16.5, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 3 },
  { beat: 19, lane: 1 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 1 },
  { beat: 21.5, lane: 3 },
  { beat: 22.5, lane: 2 },
  { beat: 24, lane: 3 },
  { beat: 24.5, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 0 },
  { beat: 29.5, lane: 1 },
  { beat: 30.5, lane: 3 },

  // 1절 벌스 B (32~48박) - 로즈EP 오프비트 그루브
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 0 },
  { beat: 33.5, lane: 1 },
  { beat: 34.5, lane: 3 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 0 },
  { beat: 37, lane: 1 },
  { beat: 37.5, lane: 3 },
  { beat: 38.5, lane: 2, length: 1.0 },
  { beat: 40, lane: 1 },
  { beat: 40.5, lane: 0 },
  { beat: 41.5, lane: 2 },
  { beat: 42.5, lane: 1 },
  { beat: 44, lane: 3 },
  { beat: 44.5, lane: 2 },
  { beat: 45, lane: 0 },
  { beat: 45.5, lane: 1 },
  { beat: 46, lane: 3, length: 1.25 },

  // 1절 프리코러스 빌드업 (48~63박, 63~64박 1박 무음 브레이크!)
  { beat: 48, lane: 2 },
  { beat: 49, lane: 0 },
  { beat: 49.5, lane: 1 },
  { beat: 50, lane: 3, length: 1.0 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 1 },
  { beat: 53.5, lane: 0 },
  { beat: 54, lane: 2, length: 1.0 },
  { beat: 56, lane: 0 },
  { beat: 57, lane: 1 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 0 },
  { beat: 60, lane: 1 },
  { beat: 60.5, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 0, length: 0.75 },
  { beat: 62, lane: 2, length: 0.75 },

  // 1절 코러스 (64~96박) - 브라스 & 디스코 피버
  { beat: 64, lane: 1 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 2 },
  { beat: 66.5, lane: 3 },
  { beat: 67.5, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 3 },
  { beat: 69.5, lane: 2 },
  { beat: 70.5, lane: 0 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 73.5, lane: 0 },
  { beat: 74.5, lane: 2 },
  { beat: 75.5, lane: 1 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 1 },
  { beat: 78.5, lane: 0, length: 1.0 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82.5, lane: 3 },
  { beat: 83.5, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 3 },
  { beat: 85.5, lane: 2 },
  { beat: 86.5, lane: 0 },
  { beat: 88, lane: 1 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 89.5, lane: 1 },
  { beat: 90.5, lane: 0 },
  { beat: 92, lane: 2 },
  { beat: 93, lane: 1 },
  { beat: 93.5, lane: 0 },
  { beat: 94, lane: 2, length: 1.25 },

  // 브릿지: 슬랩 베이스 + 클랩 펑크 브레이크다운 (96~120박)
  { beat: 96, lane: 0 },
  { beat: 97.5, lane: 1 },
  { beat: 98, lane: 2 },
  { beat: 99, lane: 0 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 3 },
  { beat: 102, lane: 2 },
  { beat: 103, lane: 0 },
  { beat: 104, lane: 2 },
  { beat: 105, lane: 0 },
  { beat: 105.5, lane: 1 },
  { beat: 106.5, lane: 0 },
  { beat: 108, lane: 1 },
  { beat: 109.5, lane: 3 },
  { beat: 110, lane: 2, length: 1.0 },
  { beat: 112, lane: 0 },
  { beat: 113, lane: 1 },
  { beat: 113.5, lane: 3 },
  { beat: 114.5, lane: 2 },
  { beat: 116, lane: 0 },
  { beat: 117, lane: 1 },
  { beat: 117.5, lane: 3 },
  { beat: 118, lane: 2, length: 1.25 },

  // 2절 펑키 변주 (120~152박)
  { beat: 120, lane: 0 },
  { beat: 121, lane: 2 },
  { beat: 121.5, lane: 1 },
  { beat: 122.5, lane: 0 },
  { beat: 124, lane: 2 },
  { beat: 125, lane: 1 },
  { beat: 125.5, lane: 0 },
  { beat: 126.5, lane: 1 },
  { beat: 128, lane: 2 },
  { beat: 129, lane: 3 },
  { beat: 129.5, lane: 1 },
  { beat: 130.5, lane: 2 },
  { beat: 131.5, lane: 0 },
  { beat: 132, lane: 1 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 3, length: 1.0 },
  { beat: 136, lane: 1 },
  { beat: 136.5, lane: 2 },
  { beat: 137.5, lane: 0 },
  { beat: 138.5, lane: 1 },
  { beat: 139, lane: 3 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 0 },
  { beat: 141.5, lane: 1 },
  { beat: 142.5, lane: 2 },
  { beat: 144, lane: 1 },
  { beat: 145, lane: 3 },
  { beat: 145.5, lane: 2 },
  { beat: 146.5, lane: 1 },
  { beat: 148, lane: 3 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 0, length: 1.25 },

  // 파이널 빌드업 (152~167박, 167~168박 1박 무음 브레이크!)
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 0 },
  { beat: 154, lane: 1, length: 1.0 },
  { beat: 156, lane: 3 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 0 },
  { beat: 158, lane: 1, length: 1.0 },
  { beat: 160, lane: 3 },
  { beat: 161, lane: 2 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 2 },
  { beat: 164.5, lane: 3 },
  { beat: 165, lane: 1 },
  { beat: 165.5, lane: 0 },
  { beat: 166, lane: 0, length: 0.75 },
  { beat: 166, lane: 1, length: 0.75 },

  // 파이널 클라이막스 (168~200박) - A 메이저(+2반음 전조!) 동시타 & 그루브 폭발
  { beat: 168, lane: 2 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 0 },
  { beat: 170.5, lane: 2 },
  { beat: 171.5, lane: 1 },
  { beat: 172, lane: 1 },
  { beat: 172, lane: 2 },
  { beat: 173, lane: 0 },
  { beat: 173.5, lane: 2 },
  { beat: 174.5, lane: 0 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 2 },
  { beat: 177, lane: 1 },
  { beat: 177.5, lane: 2 },
  { beat: 178.5, lane: 3 },
  { beat: 179.5, lane: 1 },
  { beat: 180, lane: 1 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 181.5, lane: 1 },
  { beat: 182.5, lane: 3 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 185.5, lane: 0 },
  { beat: 186.5, lane: 2 },
  { beat: 187.5, lane: 1 },
  { beat: 188, lane: 0 },
  { beat: 188, lane: 2 },
  { beat: 189, lane: 1 },
  { beat: 189.5, lane: 2 },
  { beat: 190.5, lane: 1 },
  { beat: 192, lane: 1 },
  { beat: 192, lane: 3 },
  { beat: 193, lane: 0 },
  { beat: 193.5, lane: 2 },
  { beat: 194.5, lane: 0 },
  { beat: 196, lane: 2 },
  { beat: 197, lane: 1 },
  { beat: 197.5, lane: 3 },
  { beat: 198, lane: 0, length: 1.5 },
  { beat: 198, lane: 1, length: 1.5 },

  // 펑키 피날레 아웃트로 & 엔딩 (200~214.5박)
  { beat: 200, lane: 3 },
  { beat: 201.5, lane: 2 },
  { beat: 202.5, lane: 1 },
  { beat: 204, lane: 2 },
  { beat: 205, lane: 0 },
  { beat: 206, lane: 1 },
  { beat: 208, lane: 2 },
  { beat: 209, lane: 0 },
  { beat: 210, lane: 2 },
  { beat: 212, lane: 2, length: 2.5 },
  { beat: 212, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'B5';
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

export const candyDisco = {
  id: 'candy-disco',
  title: '캔디 디스코',
  subtitle: 'Candy Disco',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '펑크 디스코',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#f472b6',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
