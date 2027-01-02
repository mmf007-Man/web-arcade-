// 대나무 숲의 피리 - 정적과 질풍이 교차하는 동양 판타지 퓨전 오리지널 곡 및 4키 보통 채보 (풀버전)

const BPM = 110;
const DURATION_SEC = 105;
const KEY_INSTRUMENT = 'shakuhachi';
const PREVIEW_START_BEAT = 52;

// 동양 판타지 퓨전 전용 오디오 프로파일 (깊은 산사 리버브와 웅장한 대북 저역)
const AUDIO_PROFILE = {
  reverbReturn: 0.42,
  lowShelfGainDb: 4.5,
  highShelfGainDb: 1.8,
  compThreshold: -7,
  drumKit: 'orchestra',
  hitSoundStyle: 'wood',
};

// 코드 진행별 구성음 정의 (Dm 5음계 D-F-G-A-C + 파이널 클라이막스 Em 5음계 E-G-A-B-D 전조)
const CHORDS = {
  // D 마이너 5음계 코드군
  Dm9: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Bbmaj7: { bass: 'Bb2', pad: ['Bb3', 'D4', 'F4', 'A4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Cadd9: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'D4'], arp: ['C4', 'D4', 'G4', 'A4'] },
  Fmaj7: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'G4', 'A4', 'C5'] },
  Gm7: { bass: 'G2', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'A4', 'C5', 'D5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'D5', 'G5'] },
  // E 마이너(+2반음 전조) 5음계 코드군
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'F#4', 'A4'], arp: ['B4', 'D5', 'E5', 'A5'] },
  Em9: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Dadd9: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'E4'], arp: ['D4', 'E4', 'A4', 'B4'] },
  Gmaj7: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'A4', 'B4', 'D5'] },
  Am7E: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'B4', 'D5', 'E5'] },
};

// 마디별 코드 진행 (총 48마디 = 192박, 110 BPM 기준 약 104.7초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 대금 + 징 여백의 미
  { bar: 0, chord: 'Dm9', section: 'intro' },
  { bar: 1, chord: 'Cadd9', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 대금 주선율 + 가야금 아르페지오
  { bar: 2, chord: 'Dm9', section: 'verseA' },
  { bar: 3, chord: 'Bbmaj7', section: 'verseA' },
  { bar: 4, chord: 'Cadd9', section: 'verseA' },
  { bar: 5, chord: 'Am7', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 가야금 속주 + 대북 질주
  { bar: 6, chord: 'Gm7', section: 'verseB' },
  { bar: 7, chord: 'Am7', section: 'verseB' },
  { bar: 8, chord: 'Bbmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cadd9', section: 'verseB' },
  // 1절 프리코러스 & 빌드업 (마디 10~13, 40~56박): 대북 몰아치기 + 55.5~56박 0.5박 정적!
  { bar: 10, chord: 'Bbmaj7', section: 'pre' },
  { bar: 11, chord: 'Cadd9', section: 'pre' },
  { bar: 12, chord: 'Dm9', section: 'pre' },
  { bar: 13, chord: 'Cadd9', section: 'preBuild' },
  // 1코러스 (마디 14~21, 56~88박): 징+임팩트 폭발! 대금 메인 테마 + 대북 총공세
  { bar: 14, chord: 'Dm9', section: 'chorus' },
  { bar: 15, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 16, chord: 'Fmaj7', section: 'chorus' },
  { bar: 17, chord: 'Cadd9', section: 'chorus' },
  { bar: 18, chord: 'Gm7', section: 'chorus' },
  { bar: 19, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 20, chord: 'Cadd9', section: 'chorus' },
  { bar: 21, chord: 'Dm9', section: 'chorus' },
  // 브릿지: 대금 독주 고요함 (마디 22~25, 88~104박): 대숲의 여백과 정적
  { bar: 22, chord: 'Bbmaj7', section: 'bridge' },
  { bar: 23, chord: 'Cadd9', section: 'bridge' },
  { bar: 24, chord: 'Dm9', section: 'bridge' },
  { bar: 25, chord: 'Am7', section: 'bridge' },
  // 2절 질풍 가야금 속주 변주 (마디 26~33, 104~136박)
  { bar: 26, chord: 'Dm9', section: 'verse2' },
  { bar: 27, chord: 'Bbmaj7', section: 'verse2' },
  { bar: 28, chord: 'Fmaj7', section: 'verse2' },
  { bar: 29, chord: 'Cadd9', section: 'verse2' },
  { bar: 30, chord: 'Gm7', section: 'verse2' },
  { bar: 31, chord: 'Am7', section: 'verse2' },
  { bar: 32, chord: 'Bbmaj7', section: 'verse2' },
  { bar: 33, chord: 'Cadd9', section: 'verse2' },
  // 파이널 빌드업: Em 전조 피벗 Bm7 + 대북 8분->16분 몰아치기 + 0.5박 정적 (마디 34~37, 136~152박)
  { bar: 34, chord: 'Bbmaj7', section: 'pre2' },
  { bar: 35, chord: 'Cadd9', section: 'pre2' },
  { bar: 36, chord: 'Dm9', section: 'pre2' },
  { bar: 37, chord: 'Bm7', section: 'pre2Build' },
  // 파이널 클라이막스: Dm -> Em(+2반음) 전조! 대금·바이올린·가야금·대북 총공세 (마디 38~45, 152~184박)
  { bar: 38, chord: 'Em9', section: 'finalChorus' },
  { bar: 39, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 40, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 41, chord: 'Dadd9', section: 'finalChorus' },
  { bar: 42, chord: 'Am7E', section: 'finalChorus' },
  { bar: 43, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 44, chord: 'Dadd9', section: 'finalChorus' },
  { bar: 45, chord: 'Em9', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~47, 184~192박): Em 대나무 바람의 여운
  { bar: 46, chord: 'Dadd9', section: 'outro' },
  { bar: 47, chord: 'Em9', section: 'ending' },
];

// 섹션별 키음 멜로디 이벤트 (shakuhachi -> koto 속주 -> shakuhachi 코러스 -> 독주 -> koto -> 전조 shakuhachi+violin)
const MELODY_EVENTS = [
  // 인트로 여백 대금 워밍업 (4~8박)
  { beat: 4, duration: 1.0, note: 'G4', instrument: 'shakuhachi', gain: 0.28 },
  { beat: 5.5, duration: 0.5, note: 'F4', instrument: 'shakuhachi', gain: 0.27 },
  { beat: 6, duration: 1.5, note: 'C5', instrument: 'shakuhachi', gain: 0.29 },

  // 1절 A 파트 (8~24박, 대금 서정 선율)
  { beat: 8, duration: 1.0, note: 'D4', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 9.5, duration: 0.5, note: 'F4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 10, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 11, duration: 0.75, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 12, duration: 0.75, note: 'F4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 13, duration: 0.5, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 13.5, duration: 0.5, note: 'A4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 14, duration: 1.75, note: 'C5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 16, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 17, duration: 0.5, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 17.5, duration: 0.5, note: 'F4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 18, duration: 0.75, note: 'G4', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 19, duration: 0.75, note: 'D4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 20, duration: 0.75, note: 'C5', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 21, duration: 0.75, note: 'D4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 22, duration: 1.75, note: 'A4', instrument: 'shakuhachi', gain: 0.29 },

  // 1절 B 파트 (24~40박, 가야금 8분음표 질풍 속주!)
  { beat: 24, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 24.5, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.3 },
  { beat: 25, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 25.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 26, duration: 0.75, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 27, duration: 0.75, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: 28, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: 28.5, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.3 },
  { beat: 29, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: 29.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 30, duration: 1.25, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 32, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.3 },
  { beat: 32.5, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 33, duration: 0.75, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 34, duration: 1.25, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 36, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: 36.5, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.3 },
  { beat: 37, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.31 },
  { beat: 37.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 38, duration: 1.25, note: 'G4', instrument: 'koto', gain: 0.32 },

  // 1절 프리코러스 & 빌드업 (40~56박, 가야금 -> 대금 고조 + 55.5~56박 0.5박 정적!)
  { beat: 40, duration: 0.75, note: 'F4', instrument: 'koto', gain: 0.31 },
  { beat: 41, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 41.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 42, duration: 1.25, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 44, duration: 0.75, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 45, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 45.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 46, duration: 1.25, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: 48, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 48.5, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 49, duration: 0.75, note: 'D5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 50, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 50.5, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 51, duration: 0.75, note: 'G4', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 52, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 53, duration: 0.75, note: 'C5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 54, duration: 1.0, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 54, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.29 },

  // 1코러스 (56~88박, 대금 메인 테마 + 바이올린 화음!)
  { beat: 56, duration: 0.85, note: 'D5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 56, duration: 0.85, note: 'A4', instrument: 'violin', gain: 0.28 },
  { beat: 57, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 57.5, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 58, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 59, duration: 0.75, note: 'G4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 60, duration: 0.75, note: 'F4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 61, duration: 0.45, note: 'G4', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 61.5, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 62, duration: 1.25, note: 'C5', instrument: 'shakuhachi', gain: 0.35 },

  { beat: 64, duration: 0.85, note: 'C5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 64, duration: 0.85, note: 'F4', instrument: 'violin', gain: 0.28 },
  { beat: 65, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 65.5, duration: 0.45, note: 'G4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 66, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 67, duration: 0.75, note: 'F4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 68, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 68.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 69, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.34 },
  { beat: 69.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 70, duration: 1.25, note: 'G4', instrument: 'shakuhachi', gain: 0.34 },

  { beat: 72, duration: 0.85, note: 'G4', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 72, duration: 0.85, note: 'D4', instrument: 'violin', gain: 0.27 },
  { beat: 73, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 73.5, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 74, duration: 0.75, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 75, duration: 0.75, note: 'C5', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 76, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 76.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.34 },
  { beat: 77, duration: 0.45, note: 'D5', instrument: 'koto', gain: 0.35 },
  { beat: 77.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.34 },
  { beat: 78, duration: 1.25, note: 'F5', instrument: 'shakuhachi', gain: 0.36 },

  { beat: 80, duration: 0.85, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 80, duration: 0.85, note: 'A4', instrument: 'violin', gain: 0.28 },
  { beat: 81, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 81.5, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 82, duration: 1.5, note: 'G4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 84, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 85, duration: 0.45, note: 'C5', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 85.5, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.33 },
  { beat: 86, duration: 1.5, note: 'D4', instrument: 'shakuhachi', gain: 0.34 },

  // 브릿지: 대금 독주 고요함 (88~104박, 긴 여백 롱노트!)
  { beat: 88, duration: 2.0, note: 'F4', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 90.5, duration: 1.25, note: 'A4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 92, duration: 1.0, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 93.5, duration: 0.5, note: 'F4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 94, duration: 1.75, note: 'C5', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 96, duration: 2.0, note: 'D4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 98.5, duration: 1.25, note: 'A4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 100, duration: 1.0, note: 'C5', instrument: 'shakuhachi', gain: 0.32 },
  { beat: 101.5, duration: 0.5, note: 'A4', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 102, duration: 1.75, note: 'G4', instrument: 'shakuhachi', gain: 0.31 },

  // 2절 질풍 가야금 속주 변주 (104~136박, 가야금 8분음표 속주!)
  { beat: 104, duration: 0.45, note: 'D4', instrument: 'koto', gain: 0.31 },
  { beat: 104.5, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.31 },
  { beat: 105, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 105.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 106, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 106.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 107, duration: 0.75, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 108, duration: 0.75, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 109, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 109.5, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.31 },
  { beat: 110, duration: 1.25, note: 'D4', instrument: 'koto', gain: 0.32 },

  { beat: 112, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.31 },
  { beat: 112.5, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 113, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 113.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.34 },
  { beat: 114, duration: 1.25, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: 116, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 116.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 117, duration: 0.75, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 118, duration: 1.25, note: 'D4', instrument: 'koto', gain: 0.32 },

  { beat: 120, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 120.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 121, duration: 0.75, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 122, duration: 0.75, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 123, duration: 0.75, note: 'G4', instrument: 'koto', gain: 0.31 },
  { beat: 124, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 124.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 125, duration: 0.75, note: 'D5', instrument: 'koto', gain: 0.34 },
  { beat: 126, duration: 1.25, note: 'C5', instrument: 'koto', gain: 0.33 },

  { beat: 128, duration: 0.45, note: 'F4', instrument: 'koto', gain: 0.31 },
  { beat: 128.5, duration: 0.45, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 129, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.33 },
  { beat: 129.5, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.34 },
  { beat: 130, duration: 1.25, note: 'D5', instrument: 'koto', gain: 0.35 },
  { beat: 132, duration: 0.45, note: 'C5', instrument: 'koto', gain: 0.33 },
  { beat: 132.5, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.32 },
  { beat: 133, duration: 0.75, note: 'G4', instrument: 'koto', gain: 0.32 },
  { beat: 134, duration: 1.25, note: 'A4', instrument: 'koto', gain: 0.33 },

  // 파이널 빌드업 (136~152박, 바이올린 + Bm7 전조 피벗 + 151.5~152박 0.5박 정적!)
  { beat: 136, duration: 0.75, note: 'F4', instrument: 'violin', gain: 0.32 },
  { beat: 137, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 137.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 138, duration: 1.25, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 140, duration: 0.75, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 141, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 141.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 142, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 144, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 144.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 145, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 146, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 146.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 147, duration: 0.75, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 148, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.35 },
  { beat: 148.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 149, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 150, duration: 1.0, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 150, duration: 1.0, note: 'B4', instrument: 'shakuhachi', gain: 0.32 },

  // 파이널 클라이막스 1 (152~168박, Dm -> Em(+2반음) 전조! 대금·바이올린·가야금·대북 총공세!)
  { beat: 152, duration: 0.85, note: 'E5', instrument: 'shakuhachi', gain: 0.38 },
  { beat: 152, duration: 0.85, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 153, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 153.5, duration: 0.45, note: 'E5', instrument: 'shakuhachi', gain: 0.37 },
  { beat: 154, duration: 0.75, note: 'G5', instrument: 'shakuhachi', gain: 0.38 },
  { beat: 155, duration: 0.75, note: 'E5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 156, duration: 0.75, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 156, duration: 0.75, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 157, duration: 0.45, note: 'B4', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 157.5, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 158, duration: 1.25, note: 'E5', instrument: 'shakuhachi', gain: 0.37 },

  { beat: 160, duration: 0.85, note: 'D5', instrument: 'shakuhachi', gain: 0.37 },
  { beat: 160, duration: 0.85, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 161, duration: 0.45, note: 'B4', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 161.5, duration: 0.45, note: 'A4', instrument: 'shakuhachi', gain: 0.34 },
  { beat: 162, duration: 0.75, note: 'B4', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 163, duration: 0.75, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 164, duration: 0.45, note: 'A4', instrument: 'koto', gain: 0.35 },
  { beat: 164.5, duration: 0.45, note: 'B4', instrument: 'koto', gain: 0.36 },
  { beat: 165, duration: 0.45, note: 'D5', instrument: 'koto', gain: 0.37 },
  { beat: 165.5, duration: 0.45, note: 'E5', instrument: 'koto', gain: 0.38 },
  { beat: 166, duration: 1.25, note: 'D5', instrument: 'shakuhachi', gain: 0.37 },

  // 파이널 클라이막스 2 (168~184박, Em 최고조 질풍 클라이막스!)
  { beat: 168, duration: 0.85, note: 'A4', instrument: 'shakuhachi', gain: 0.37 },
  { beat: 168, duration: 0.85, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 169, duration: 0.45, note: 'B4', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 169.5, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 170, duration: 0.75, note: 'E5', instrument: 'shakuhachi', gain: 0.38 },
  { beat: 171, duration: 0.75, note: 'G5', instrument: 'shakuhachi', gain: 0.38 },
  { beat: 172, duration: 0.45, note: 'E5', instrument: 'koto', gain: 0.37 },
  { beat: 172.5, duration: 0.45, note: 'D5', instrument: 'koto', gain: 0.36 },
  { beat: 173, duration: 0.45, note: 'E5', instrument: 'koto', gain: 0.37 },
  { beat: 173.5, duration: 0.45, note: 'G5', instrument: 'koto', gain: 0.38 },
  { beat: 174, duration: 1.25, note: 'A5', instrument: 'shakuhachi', gain: 0.39 },

  { beat: 176, duration: 0.85, note: 'G5', instrument: 'shakuhachi', gain: 0.38 },
  { beat: 176, duration: 0.85, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 177, duration: 0.45, note: 'E5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 177.5, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 178, duration: 1.5, note: 'B4', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 180, duration: 0.75, note: 'A4', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 180, duration: 0.75, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 181, duration: 0.45, note: 'B4', instrument: 'shakuhachi', gain: 0.35 },
  { beat: 181.5, duration: 0.45, note: 'D5', instrument: 'shakuhachi', gain: 0.36 },
  { beat: 182, duration: 1.5, note: 'E5', instrument: 'shakuhachi', gain: 0.38 },

  // 아웃트로 & 엔딩 (184~192박, Em 대나무 바람의 여운)
  { beat: 184, duration: 0.85, note: 'A4', instrument: 'shakuhachi', gain: 0.3 },
  { beat: 185, duration: 0.85, note: 'G4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 186, duration: 1.5, note: 'D4', instrument: 'shakuhachi', gain: 0.29 },
  { beat: 188, duration: 2.5, note: 'E4', instrument: 'shakuhachi', gain: 0.31 },
  { beat: 188, duration: 2.5, note: 'B3', instrument: 'koto', gain: 0.25 },
];

// 반주(가야금 8/16분 속주, 오케스트라 스트링, 바이올린, 대북, 징, 림샷, 임팩트, 라이저) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 인트로 오프닝 대금 + 동양 징(gong) 여백 도입 (0~4박)
  events.push({ beat: 0, duration: 3.8, note: null, instrument: 'gong', gain: 0.34 });
  events.push({ beat: 0.5, duration: 1.2, note: 'A4', instrument: 'shakuhachi', gain: 0.24 });
  events.push({ beat: 2, duration: 1.5, note: 'F5', instrument: 'shakuhachi', gain: 0.25 });

  // 엔딩 여운 징(gong) 한 타
  events.push({ beat: 188, duration: 3.8, note: null, instrument: 'gong', gain: 0.32 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isVerseA = sec === 'verseA';
    const isPre = sec === 'pre' || sec === 'pre2';
    const isPreBuild = sec === 'preBuild';
    const isPre2Build = sec === 'pre2Build';
    const isBuild = isPreBuild || isPre2Build;
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = sec === 'bridge';
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';

    // 코러스·파이널 클라이막스 동양 징(gong) + 시네마틱 임팩트!
    if (item.bar === 14 || item.bar === 38) {
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: null,
        instrument: 'gong',
        gain: item.bar === 38 ? 0.42 : 0.35,
      });
      events.push({
        beat: startBeat,
        duration: 2.2,
        note: null,
        instrument: 'impact',
        gain: item.bar === 38 ? 0.44 : 0.36,
      });
    } else if (item.bar === 22) {
      // 브릿지 대금 독주 진입: 고요한 징 한 타
      events.push({ beat: startBeat, duration: 3.8, note: null, instrument: 'gong', gain: 0.28 });
    } else if (item.bar === 42) {
      events.push({ beat: startBeat, duration: 3.2, note: null, instrument: 'gong', gain: 0.32 });
    }

    // 빌드업 라이저 (0.5박 정적 직전 3.5박 상승!)
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.25 });
    } else if (isPre2Build) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.32 });
    }

    // 웅장한 오케스트라 스트링 패드 (인트로·브릿지 대금 독주에서는 완전히 비워 정적 대비!)
    if (!isIntro && !isBridge) {
      const stringGain = isFinalChorus
        ? 0.19
        : isChorus
          ? 0.155
          : isPre || isBuild
            ? 0.13
            : 0.095;
      const padDur = isBuild ? 3.2 : isEnding ? 3.8 : 3.6;
      for (const padNote of chord.pad) {
        events.push({ beat: startBeat, duration: padDur, note: padNote, instrument: 'strings', gain: stringGain });
      }
      if (isFinalChorus) {
        // 파이널 클라이막스: 바이올린 옥타브 대선율 합류!
        events.push({ beat: startBeat, duration: 1.8, note: chord.arp[3], instrument: 'violin', gain: 0.16 });
        events.push({ beat: startBeat + 2, duration: 1.8, note: chord.arp[2], instrument: 'violin', gain: 0.15 });
      }
    }

    // 가야금(koto) 아르페지오 & 파이널 16분음표 질풍 속주!
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({ beat: startBeat + idx * 0.5, duration: 1.5, note: arpNote, instrument: 'koto', gain: 0.14 - idx * 0.015 });
      });
    } else if (isBridge) {
      // 브릿지: 대금 독주 사이사이 여백을 채우는 드문드문한 가야금 단음
      events.push({ beat: startBeat, duration: 1.4, note: chord.arp[0], instrument: 'koto', gain: 0.12 });
      events.push({ beat: startBeat + 2, duration: 1.4, note: chord.arp[2], instrument: 'koto', gain: 0.11 });
    } else if (isBuild) {
      // 빌드업: 3.5박까지만 가야금 8분 상승 후 0.5박 정적!
      for (let step = 0; step < 7; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: chord.arp[step % 4],
          instrument: 'koto',
          gain: 0.12 + step * 0.01,
        });
      }
    } else if (isFinalChorus) {
      // 파이널 클라이막스: 16분음표 질풍 가야금 속주 패턴!
      const fastOffsets = [0, 0.25, 0.5, 1, 1.5, 2, 2.25, 2.5, 3, 3.5];
      fastOffsets.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.35,
          note: chord.arp[idx % 4],
          instrument: 'koto',
          gain: offset % 1 === 0 ? 0.16 : 0.13,
        });
      });
    } else {
      const kotoOffsets = isIntro || isOutro
        ? [0, 1, 2, 3]
        : [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
      const kotoOrder = [0, 1, 2, 3, 2, 1, 3, 2];
      const kotoGain = isChorus ? 0.145 : isPre ? 0.13 : 0.11;
      kotoOffsets.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.5,
          note: chord.arp[kotoOrder[idx % kotoOrder.length]],
          instrument: 'koto',
          gain: kotoGain,
        });
      });
    }

    // 깊은 베이스 (인트로·브릿지 제외, 빌드업 0.5박 정적 준수)
    if (!isIntro && !isBridge) {
      if (isBuild) {
        events.push({ beat: startBeat, duration: 1.5, note: chord.bass, instrument: 'bass', gain: 0.3 });
        events.push({ beat: startBeat + 2, duration: 1.2, note: chord.bass, instrument: 'bass', gain: 0.32 });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding || isOutro ? 3.5 : 1.6,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.36 : isChorus ? 0.33 : 0.27,
        });
        if (!isOutro && !isEnding) {
          events.push({
            beat: startBeat + 2,
            duration: 1.6,
            note: chord.bass,
            instrument: 'bass',
            gain: isFinalChorus ? 0.32 : isChorus ? 0.3 : 0.23,
          });
        }
      }
    }

    // 엔딩 대북 여운 한 타
    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.bass, instrument: 'taiko', gain: 0.44 });
      continue;
    }

    // 인트로·브릿지 대금 독주: 타악기 완전 휴지!
    if (isIntro || isBridge) {
      continue;
    }

    // 빌드업 마디: 대북 8분 -> 16분음표 몰아치기 + 마지막 0.5박 완전 정적!
    if (isPreBuild) {
      for (let step = 0; step < 7; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.35,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.32 + step * 0.032,
        });
      }
      // 55.5~56박 0.5박 정적!
      continue;
    }

    if (isPre2Build) {
      // 전반 2박 8분음표 대북
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.32,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.36 + step * 0.025,
        });
      }
      // 150~151.5박 16분음표 대북 폭풍 몰아치기 후 151.5~152박 0.5박 정적!
      for (let step = 0; step < 6; step += 1) {
        events.push({
          beat: startBeat + 2 + step * 0.25,
          duration: 0.22,
          note: chord.bass,
          instrument: 'taiko',
          gain: 0.4 + step * 0.025,
        });
      }
      continue;
    }

    // 대북(taiko) & 대나무 림샷(rimshot) 동양 타악기 앙상블!
    if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 0.75, note: chord.bass, instrument: 'taiko', gain: 0.54 });
      events.push({ beat: startBeat + 1, duration: 0.45, note: chord.bass, instrument: 'taiko', gain: 0.38 });
      events.push({ beat: startBeat + 1.5, duration: 0.5, note: chord.bass, instrument: 'taiko', gain: 0.44 });
      events.push({ beat: startBeat + 2.5, duration: 0.45, note: chord.bass, instrument: 'taiko', gain: 0.42 });
      events.push({ beat: startBeat + 3, duration: 0.65, note: chord.bass, instrument: 'taiko', gain: 0.5 });
      events.push({ beat: startBeat + 3.5, duration: 0.4, note: chord.bass, instrument: 'taiko', gain: 0.4 });
    } else if (isChorus) {
      events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'taiko', gain: 0.5 });
      events.push({ beat: startBeat + 1.5, duration: 0.5, note: chord.bass, instrument: 'taiko', gain: 0.38 });
      events.push({ beat: startBeat + 3, duration: 0.6, note: chord.bass, instrument: 'taiko', gain: 0.46 });
    } else if (isPre) {
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'taiko', gain: 0.44 });
      events.push({ beat: startBeat + 2, duration: 0.55, note: chord.bass, instrument: 'taiko', gain: 0.38 });
      events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'taiko', gain: 0.36 });
    } else if (isOutro) {
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'taiko', gain: 0.32 });
    } else {
      events.push({ beat: startBeat, duration: 0.6, note: chord.bass, instrument: 'taiko', gain: 0.38 });
      if (!isVerseA) {
        events.push({ beat: startBeat + 2.5, duration: 0.5, note: chord.bass, instrument: 'taiko', gain: 0.32 });
      }
    }

    // 대나무 림샷(rimshot) 목탁 질감 리듬 + 퓨전 킥
    if (!isOutro) {
      const rimGain = isFinalChorus ? 0.26 : isChorus ? 0.23 : 0.19;
      events.push({ beat: startBeat + 1, duration: 0.08, note: null, instrument: 'rimshot', gain: rimGain });
      events.push({ beat: startBeat + 3, duration: 0.08, note: null, instrument: 'rimshot', gain: rimGain * 1.05 });
      if (isAnyChorus) {
        events.push({ beat: startBeat + 2, duration: 0.08, note: null, instrument: 'rimshot', gain: rimGain * 0.8 });
      }
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.48 : 0.42 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.36 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 222개 노트, 보통 Lv.3, 대금 여백 롱노트 + 가야금 8분 속주 대비, 교차 홀드 없음)
const NOTES = [
  // 인트로 여백 워밍업 (4~8박)
  { beat: 4, lane: 1 },
  { beat: 5.5, lane: 0 },
  { beat: 6, lane: 3, length: 1.5 },

  // 1절 A 파트 (8~24박, 대금 서정 선율)
  { beat: 8, lane: 0 },
  { beat: 9.5, lane: 1 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 2 },
  { beat: 13.5, lane: 3 },
  { beat: 14, lane: 2, length: 1.75 },
  { beat: 16, lane: 1 },
  { beat: 17, lane: 3 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 0 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 3 },
  { beat: 22, lane: 0, length: 1.75 },

  // 1절 B 파트 (24~40박, 가야금 8분 질풍 속주!)
  { beat: 24, lane: 1 },
  { beat: 24.5, lane: 3 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 0 },
  { beat: 26, lane: 1 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 3 },
  { beat: 28.5, lane: 2 },
  { beat: 29, lane: 0 },
  { beat: 29.5, lane: 1 },
  { beat: 30, lane: 3, length: 1.25 },
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 0 },
  { beat: 33, lane: 1 },
  { beat: 34, lane: 3, length: 1.25 },
  { beat: 36, lane: 2 },
  { beat: 36.5, lane: 1 },
  { beat: 37, lane: 3 },
  { beat: 37.5, lane: 2 },
  { beat: 38, lane: 0, length: 1.25 },

  // 1절 프리코러스 & 빌드업 (40~56박, 55.5~56박 0.5박 정적!)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 1, length: 1.25 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 1, length: 1.25 },
  { beat: 48, lane: 3 },
  { beat: 48.5, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 0 },
  { beat: 50.5, lane: 2 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 3 },
  { beat: 53, lane: 1 },
  { beat: 54, lane: 0, length: 1.0 },
  { beat: 54, lane: 2, length: 1.0 },

  // 1코러스 (56~88박, 대금 메인 테마 + 가야금 속주 응답)
  { beat: 56, lane: 1 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 0 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 0 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 0 },
  { beat: 62, lane: 1, length: 1.25 },

  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 0 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 3 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 0 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 3, length: 1.25 },

  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 0 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 0 },
  { beat: 76.5, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 1 },
  { beat: 78, lane: 3, length: 1.25 },

  { beat: 80, lane: 1 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 0 },
  { beat: 82, lane: 1, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 0 },
  { beat: 85.5, lane: 1 },
  { beat: 86, lane: 3, length: 1.5 },

  // 브릿지: 대금 독주 고요함 (88~104박, 긴 2.0박 여백 롱노트!)
  { beat: 88, lane: 1, length: 2.0 },
  { beat: 90.5, lane: 3, length: 1.25 },
  { beat: 92, lane: 2 },
  { beat: 93.5, lane: 1 },
  { beat: 94, lane: 3, length: 1.75 },
  { beat: 96, lane: 0, length: 2.0 },
  { beat: 98.5, lane: 3, length: 1.25 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 1 },
  { beat: 102, lane: 0, length: 1.75 },

  // 2절 질풍 가야금 속주 변주 (104~136박)
  { beat: 104, lane: 2 },
  { beat: 104.5, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 105.5, lane: 0 },
  { beat: 106, lane: 1 },
  { beat: 106.5, lane: 2 },
  { beat: 107, lane: 3 },
  { beat: 108, lane: 2 },
  { beat: 109, lane: 0 },
  { beat: 109.5, lane: 1 },
  { beat: 110, lane: 0, length: 1.25 },

  { beat: 112, lane: 2 },
  { beat: 112.5, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 113.5, lane: 0 },
  { beat: 114, lane: 1, length: 1.25 },
  { beat: 116, lane: 3 },
  { beat: 116.5, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 3, length: 1.25 },

  { beat: 120, lane: 1 },
  { beat: 120.5, lane: 2 },
  { beat: 121, lane: 3 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 2 },
  { beat: 124.5, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 3, length: 1.25 },

  { beat: 128, lane: 0 },
  { beat: 128.5, lane: 1 },
  { beat: 129, lane: 2 },
  { beat: 129.5, lane: 0 },
  { beat: 130, lane: 1, length: 1.25 },
  { beat: 132, lane: 3 },
  { beat: 132.5, lane: 1 },
  { beat: 133, lane: 0 },
  { beat: 134, lane: 2, length: 1.25 },

  // 파이널 빌드업 (136~152박, 151.5~152박 0.5박 정적!)
  { beat: 136, lane: 1 },
  { beat: 137, lane: 3 },
  { beat: 137.5, lane: 2 },
  { beat: 138, lane: 0, length: 1.25 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 3 },
  { beat: 141.5, lane: 1 },
  { beat: 142, lane: 2, length: 1.25 },
  { beat: 144, lane: 0 },
  { beat: 144.5, lane: 2 },
  { beat: 145, lane: 3 },
  { beat: 146, lane: 1 },
  { beat: 146.5, lane: 3 },
  { beat: 147, lane: 2 },
  { beat: 148, lane: 3 },
  { beat: 148.5, lane: 1 },
  { beat: 149, lane: 2 },
  { beat: 150, lane: 0, length: 1.0 },
  { beat: 150, lane: 1, length: 1.0 },

  // 파이널 클라이막스 1 (152~168박, Dm -> Em(+2반음) 전조! 총공세 동시타 강화)
  { beat: 152, lane: 2 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 0 },
  { beat: 154, lane: 2 },
  { beat: 155, lane: 1 },
  { beat: 156, lane: 1 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 3 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 0, length: 1.25 },

  { beat: 160, lane: 0 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 1 },
  { beat: 161.5, lane: 3 },
  { beat: 162, lane: 2 },
  { beat: 163, lane: 3 },
  { beat: 164, lane: 1 },
  { beat: 164.5, lane: 2 },
  { beat: 165, lane: 3 },
  { beat: 165.5, lane: 2 },
  { beat: 166, lane: 0, length: 1.25 },

  // 파이널 클라이막스 2 (168~184박)
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 0 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 0 },
  { beat: 172.5, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 0 },
  { beat: 174, lane: 1, length: 1.25 },

  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0, length: 1.5 },
  { beat: 180, lane: 0 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 1 },
  { beat: 181.5, lane: 2 },
  { beat: 182, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (184~191박)
  { beat: 184, lane: 0 },
  { beat: 185, lane: 1 },
  { beat: 186, lane: 3, length: 1.5 },
  { beat: 188, lane: 1, length: 2.5 },
  { beat: 188, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'F4';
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

export const bambooWind = {
  id: 'bamboo-wind',
  title: '대나무 숲의 피리',
  subtitle: 'Bamboo Wind',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '동양 대금 퓨전',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#6ee7b7',
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
