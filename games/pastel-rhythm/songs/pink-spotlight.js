// 핑크 스포트라이트 - 청량한 K-POP 신스팝/시티팝 댄스 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 116;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'synthBrass';
const PREVIEW_START_BEAT = 52;

// K-POP 신스팝 전용 오디오 프로파일 (단단한 저역 펀치, 선명한 고역, 깔끔한 공간감)
const AUDIO_PROFILE = {
  reverbReturn: 0.22,
  lowShelfGainDb: 4.2,
  highShelfGainDb: 2.6,
  compThreshold: -8,
};

// 코드 진행별 구성음 정의 (Eb 메이저 + 파이널 클라이막스 F 메이저 전조)
const CHORDS = {
  // Eb 메이저 코드군
  Abmaj7: { bass: 'Ab2', bassHigh: 'Ab3', pad: ['Ab3', 'C4', 'Eb4', 'G4'], arp: ['Ab4', 'C5', 'Eb5', 'G5'] },
  Bb9: { bass: 'Bb2', bassHigh: 'Bb3', pad: ['Ab3', 'C4', 'D4', 'F4'], arp: ['Bb4', 'D5', 'F5', 'C6'] },
  Bb13: { bass: 'Bb2', bassHigh: 'Bb3', pad: ['Ab3', 'C4', 'D4', 'G4'], arp: ['Bb4', 'D5', 'G5', 'Ab5'] },
  Gm7: { bass: 'G2', bassHigh: 'G3', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] },
  Cm7: { bass: 'C2', bassHigh: 'C3', pad: ['G3', 'Bb3', 'C4', 'Eb4'], arp: ['C5', 'Eb5', 'G5', 'Bb5'] },
  Fm9: { bass: 'F2', bassHigh: 'F3', pad: ['F3', 'Ab3', 'C4', 'G4'], arp: ['F4', 'Ab4', 'C5', 'G5'] },
  Ebmaj7: { bass: 'Eb2', bassHigh: 'Eb3', pad: ['Eb3', 'G3', 'Bb3', 'D4'], arp: ['Eb4', 'G4', 'Bb4', 'D5'] },
  // F 메이저(+2반음 전조) 코드군
  Bbmaj7: { bass: 'Bb2', bassHigh: 'Bb3', pad: ['Bb3', 'D4', 'F4', 'A4'], arp: ['Bb4', 'D5', 'F5', 'A5'] },
  C9: { bass: 'C2', bassHigh: 'C3', pad: ['Bb3', 'D4', 'E4', 'G4'], arp: ['C5', 'E5', 'G5', 'D6'] },
  C13: { bass: 'C2', bassHigh: 'C3', pad: ['Bb3', 'D4', 'E4', 'A4'], arp: ['C5', 'E5', 'A5', 'Bb5'] },
  Am7: { bass: 'A2', bassHigh: 'A3', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Dm7: { bass: 'D2', bassHigh: 'D3', pad: ['A3', 'C4', 'D4', 'F4'], arp: ['D5', 'F5', 'A5', 'C6'] },
  Gm9: { bass: 'G2', bassHigh: 'G3', pad: ['G3', 'Bb3', 'D4', 'A4'], arp: ['G4', 'Bb4', 'D5', 'A5'] },
  Fmaj7: { bass: 'F2', bassHigh: 'F3', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
};

// 마디별 코드 진행 (총 50마디 = 200박, 116 BPM 기준 약 103.4초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 신스브라스 리프 + 미니멀 비트
  { bar: 0, chord: 'Abmaj7', section: 'intro' },
  { bar: 1, chord: 'Bb9', section: 'intro' },
  // 1절 벌스 A (마디 2~5, 8~24박): 로즈EP + 펑키 기타 컷팅
  { bar: 2, chord: 'Abmaj7', section: 'verseA' },
  { bar: 3, chord: 'Bb9', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'Cm7', section: 'verseA' },
  // 1절 벌스 B (마디 6~9, 24~40박)
  { bar: 6, chord: 'Fm9', section: 'verseB' },
  { bar: 7, chord: 'Bb9', section: 'verseB' },
  { bar: 8, chord: 'Ebmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cm7', section: 'verseB' },
  // 프리코러스 & 브레이크다운 (마디 10~13, 40~56박): 55~56박 1박 완전 무음 브레이크!
  { bar: 10, chord: 'Abmaj7', section: 'pre' },
  { bar: 11, chord: 'Bb9', section: 'pre' },
  { bar: 12, chord: 'Gm7', section: 'pre' },
  { bar: 13, chord: 'Bb13', section: 'preBuild' },
  // 1코러스 (마디 14~21, 56~88박): 신스브라스 훅 폭발 + 포온더플로어 + 클랩
  { bar: 14, chord: 'Abmaj7', section: 'chorus' },
  { bar: 15, chord: 'Bb9', section: 'chorus' },
  { bar: 16, chord: 'Gm7', section: 'chorus' },
  { bar: 17, chord: 'Cm7', section: 'chorus' },
  { bar: 18, chord: 'Fm9', section: 'chorus' },
  { bar: 19, chord: 'Bb9', section: 'chorus' },
  { bar: 20, chord: 'Ebmaj7', section: 'chorus' },
  { bar: 21, chord: 'Cm7', section: 'chorus' },
  // K-POP 댄스 브레이크 (마디 22~25, 88~104박): 펑키 기타 & 신스 리드 훅
  { bar: 22, chord: 'Cm7', section: 'danceBreak' },
  { bar: 23, chord: 'Fm9', section: 'danceBreak' },
  { bar: 24, chord: 'Abmaj7', section: 'danceBreak' },
  { bar: 25, chord: 'Bb13', section: 'danceBreakFill' },
  // 2절 벌스 변주 (마디 26~33, 104~136박): 톡톡 튀는 댄스 싱코페이션
  { bar: 26, chord: 'Abmaj7', section: 'verse2' },
  { bar: 27, chord: 'Bb9', section: 'verse2' },
  { bar: 28, chord: 'Gm7', section: 'verse2' },
  { bar: 29, chord: 'Cm7', section: 'verse2' },
  { bar: 30, chord: 'Fm9', section: 'verse2' },
  { bar: 31, chord: 'Bb9', section: 'verse2' },
  { bar: 32, chord: 'Ebmaj7', section: 'verse2' },
  { bar: 33, chord: 'Cm7', section: 'verse2' },
  // 브릿지 로즈EP 감성 구간 + 파이널 빌드업 (마디 34~37, 136~152박): C13 전조 피벗 + 151~152박 무음 브레이크!
  { bar: 34, chord: 'Fm9', section: 'bridge' },
  { bar: 35, chord: 'Gm7', section: 'bridge' },
  { bar: 36, chord: 'Abmaj7', section: 'bridge' },
  { bar: 37, chord: 'C13', section: 'bridgeBuild' },
  // 파이널 클라이막스 (마디 38~45, 152~184박): Eb -> F(+2반음) 전조! 신스브라스 + 리드 댄스 훅
  { bar: 38, chord: 'Bbmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'C9', section: 'finalChorus' },
  { bar: 40, chord: 'Am7', section: 'finalChorus' },
  { bar: 41, chord: 'Dm7', section: 'finalChorus' },
  { bar: 42, chord: 'Gm9', section: 'finalChorus' },
  { bar: 43, chord: 'C9', section: 'finalChorus' },
  { bar: 44, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 45, chord: 'Dm7', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~49, 184~200박): F 메이저 스포트라이트 여운
  { bar: 46, chord: 'Bbmaj7', section: 'outro' },
  { bar: 47, chord: 'C9', section: 'outro' },
  { bar: 48, chord: 'Am7', section: 'outro' },
  { bar: 49, chord: 'Fmaj7', section: 'ending' },
];

// 섹션별 키음 멜로디 이벤트 (synthBrass -> rhodes -> lead -> synthBrass -> rhodes 브릿지 -> 전조 synthBrass+lead)
const MELODY_EVENTS = [
  // 인트로 워밍업 (4~8박, 신스브라스)
  { beat: 4, duration: 0.75, note: 'F5', instrument: 'synthBrass', gain: 0.27 },
  { beat: 5.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.27 },
  { beat: 6.5, duration: 1.0, note: 'Bb5', instrument: 'synthBrass', gain: 0.29 },

  // 1절 벌스 A (8~24박, 로즈EP 톡톡 튀는 싱코페이션)
  { beat: 8, duration: 0.75, note: 'Eb5', instrument: 'rhodes', gain: 0.29 },
  { beat: 9.5, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 10.5, duration: 0.5, note: 'Eb5', instrument: 'rhodes', gain: 0.28 },
  { beat: 11, duration: 0.75, note: 'C5', instrument: 'rhodes', gain: 0.27 },
  { beat: 12, duration: 0.75, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: 13.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 14.5, duration: 1.0, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 16, duration: 0.75, note: 'Bb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 18.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 19, duration: 0.75, note: 'D5', instrument: 'rhodes', gain: 0.27 },
  { beat: 20, duration: 0.75, note: 'Eb5', instrument: 'rhodes', gain: 0.29 },
  { beat: 21.5, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 22.5, duration: 1.0, note: 'Eb5', instrument: 'rhodes', gain: 0.3 },

  // 1절 벌스 B (24~40박, 로즈EP)
  { beat: 24, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 25.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 26, duration: 0.75, note: 'Eb5', instrument: 'rhodes', gain: 0.29 },
  { beat: 27, duration: 0.75, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 28, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 29.5, duration: 0.5, note: 'Bb5', instrument: 'rhodes', gain: 0.31 },
  { beat: 30.5, duration: 1.0, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 32, duration: 0.75, note: 'Eb5', instrument: 'rhodes', gain: 0.29 },
  { beat: 33.5, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 34.5, duration: 1.0, note: 'Bb5', instrument: 'rhodes', gain: 0.31 },
  { beat: 36, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 37.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.29 },
  { beat: 38.5, duration: 1.0, note: 'Eb5', instrument: 'rhodes', gain: 0.3 },

  // 프리코러스 & 브레이크다운 (40~56박, 리드 + 55~56박 1박 완전 무음 브레이크!)
  { beat: 40, duration: 0.75, note: 'C5', instrument: 'lead', gain: 0.29 },
  { beat: 41.5, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.29 },
  { beat: 42.5, duration: 1.0, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 44, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 45.5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 46.5, duration: 1.0, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 48, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 49, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 50, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 51, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 52, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 53, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.33 },
  { beat: 54, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.35 },
  { beat: 54, duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.28 },

  // 1코러스 (56~88박, 신스브라스 메인 훅 폭발!)
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 56, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.27 },
  { beat: 57.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 58, duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 59.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 60, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.33 },
  { beat: 61.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 62.5, duration: 1.0, note: 'G5', instrument: 'synthBrass', gain: 0.32 },
  { beat: 64, duration: 0.75, note: 'Bb5', instrument: 'synthBrass', gain: 0.33 },
  { beat: 65.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 66, duration: 0.75, note: 'F5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 67.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 68, duration: 0.75, note: 'Bb5', instrument: 'synthBrass', gain: 0.33 },
  { beat: 69.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 70.5, duration: 1.0, note: 'Eb5', instrument: 'synthBrass', gain: 0.32 },

  { beat: 72, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 72, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.27 },
  { beat: 73.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 74, duration: 0.75, note: 'Ab5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 75.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 76, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.33 },
  { beat: 77.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 78.5, duration: 1.0, note: 'D6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 80, duration: 0.75, note: 'Eb6', instrument: 'synthBrass', gain: 0.35 },
  { beat: 80, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.27 },
  { beat: 81.5, duration: 0.5, note: 'D6', instrument: 'synthBrass', gain: 0.32 },
  { beat: 82.5, duration: 1.0, note: 'Bb5', instrument: 'synthBrass', gain: 0.32 },
  { beat: 84, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.33 },
  { beat: 85.5, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.31 },
  { beat: 86.5, duration: 1.0, note: 'G5', instrument: 'synthBrass', gain: 0.32 },

  // K-POP 댄스 브레이크 (88~104박, 리드 + 펑키 싱코페이션)
  { beat: 88, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.33 },
  { beat: 88, duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.26 },
  { beat: 89.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 90.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 91, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.3 },
  { beat: 92, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.31 },
  { beat: 93.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.31 },
  { beat: 94.5, duration: 1.0, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 96, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.31 },
  { beat: 97.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.33 },
  { beat: 98.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 99, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 100, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.31 },
  { beat: 101.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 102.5, duration: 1.0, note: 'Bb5', instrument: 'lead', gain: 0.32 },

  // 2절 벌스 변주 (104~136박, 로즈EP & 리드)
  { beat: 104, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 105.5, duration: 0.5, note: 'Eb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 106.5, duration: 0.5, note: 'C5', instrument: 'rhodes', gain: 0.28 },
  { beat: 107, duration: 0.75, note: 'Eb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 108, duration: 0.75, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 109.5, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.31 },
  { beat: 110.5, duration: 1.0, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 112, duration: 0.75, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: 113.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 114.5, duration: 0.5, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 115, duration: 0.75, note: 'Bb5', instrument: 'rhodes', gain: 0.31 },
  { beat: 116, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.3 },
  { beat: 117.5, duration: 0.5, note: 'F5', instrument: 'rhodes', gain: 0.3 },
  { beat: 118.5, duration: 1.0, note: 'Eb5', instrument: 'rhodes', gain: 0.31 },

  { beat: 120, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.31 },
  { beat: 121.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 122, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 123, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.3 },
  { beat: 124, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 125.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.32 },
  { beat: 126.5, duration: 1.0, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 128, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 129.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 130.5, duration: 1.0, note: 'Eb5', instrument: 'lead', gain: 0.31 },
  { beat: 132, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 133.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 134.5, duration: 1.0, note: 'Eb5', instrument: 'lead', gain: 0.31 },

  // 브릿지 로즈EP 감성 구간 + C13 파이널 빌드업 (136~152박, 151~152박 1박 완전 무음 브레이크!)
  { beat: 136, duration: 1.5, note: 'Ab5', instrument: 'rhodes', gain: 0.3 },
  { beat: 138, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 139, duration: 0.75, note: 'F5', instrument: 'rhodes', gain: 0.28 },
  { beat: 140, duration: 1.5, note: 'Bb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 142, duration: 0.75, note: 'G5', instrument: 'rhodes', gain: 0.29 },
  { beat: 143, duration: 0.75, note: 'Bb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 144, duration: 1.5, note: 'C6', instrument: 'rhodes', gain: 0.31 },
  { beat: 146, duration: 0.75, note: 'Bb5', instrument: 'rhodes', gain: 0.3 },
  { beat: 147, duration: 0.75, note: 'C6', instrument: 'rhodes', gain: 0.32 },
  { beat: 148, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.33 },
  { beat: 149, duration: 0.75, note: 'E6', instrument: 'synthBrass', gain: 0.35 },
  { beat: 150, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 150, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },

  // 파이널 클라이막스 1 (152~168박, Eb -> F(+2반음) 전조! 신스브라스 + 리드 폭발!)
  { beat: 152, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.37 },
  { beat: 152, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.31 },
  { beat: 153.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 154, duration: 0.75, note: 'A5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 155.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 156, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 156, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 157.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 158.5, duration: 1.0, note: 'A5', instrument: 'synthBrass', gain: 0.35 },
  { beat: 160, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 160, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 161.5, duration: 0.5, note: 'A5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 162, duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 163.5, duration: 0.5, note: 'A5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 164, duration: 0.75, note: 'C6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 165.5, duration: 0.5, note: 'A5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 166.5, duration: 1.0, note: 'F5', instrument: 'synthBrass', gain: 0.35 },

  // 파이널 클라이막스 2 (168~184박, F 메이저 화려한 피날레 훅)
  { beat: 168, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.37 },
  { beat: 168, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 169.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 170, duration: 0.75, note: 'Bb5', instrument: 'synthBrass', gain: 0.34 },
  { beat: 171.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 172, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 172, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 173.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 174.5, duration: 1.0, note: 'E6', instrument: 'synthBrass', gain: 0.37 },
  { beat: 176, duration: 0.75, note: 'F6', instrument: 'synthBrass', gain: 0.38 },
  { beat: 176, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 177.5, duration: 0.5, note: 'E6', instrument: 'synthBrass', gain: 0.35 },
  { beat: 178.5, duration: 1.0, note: 'C6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 180, duration: 0.75, note: 'D6', instrument: 'synthBrass', gain: 0.36 },
  { beat: 181.5, duration: 0.5, note: 'C6', instrument: 'synthBrass', gain: 0.34 },
  { beat: 182.5, duration: 1.0, note: 'A5', instrument: 'synthBrass', gain: 0.35 },

  // 아웃트로 & 엔딩 (184~200박, F 메이저 여운)
  { beat: 184, duration: 0.75, note: 'Bb5', instrument: 'rhodes', gain: 0.29 },
  { beat: 185.5, duration: 0.5, note: 'C6', instrument: 'rhodes', gain: 0.29 },
  { beat: 186.5, duration: 1.0, note: 'D6', instrument: 'rhodes', gain: 0.3 },
  { beat: 188, duration: 0.75, note: 'C6', instrument: 'rhodes', gain: 0.29 },
  { beat: 189.5, duration: 0.5, note: 'A5', instrument: 'rhodes', gain: 0.28 },
  { beat: 190.5, duration: 1.0, note: 'G5', instrument: 'rhodes', gain: 0.28 },
  { beat: 192, duration: 0.75, note: 'A5', instrument: 'rhodes', gain: 0.29 },
  { beat: 193.5, duration: 0.5, note: 'C6', instrument: 'rhodes', gain: 0.29 },
  { beat: 194.5, duration: 1.0, note: 'A5', instrument: 'rhodes', gain: 0.29 },
  { beat: 196, duration: 2.5, note: 'F6', instrument: 'synthBrass', gain: 0.31 },
  { beat: 196, duration: 2.5, note: 'A5', instrument: 'rhodes', gain: 0.26 },
];

// 반주(로즈EP 코드, 펑키 기타 컷팅, 신스 베이스, 포온더플로어 킥, 클랩, 오픈햇, 라이저, 크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 인트로 캐치한 신스브라스 오프닝 리프 (0~4박)
  events.push({ beat: 0, duration: 0.5, note: 'Eb5', instrument: 'synthBrass', gain: 0.22 });
  events.push({ beat: 0.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.22 });
  events.push({ beat: 1, duration: 0.5, note: 'Bb5', instrument: 'synthBrass', gain: 0.24 });
  events.push({ beat: 1.5, duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.22 });
  events.push({ beat: 2, duration: 1.5, note: 'C6', instrument: 'synthBrass', gain: 0.25 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isPreBuild = sec === 'preBuild';
    const isBridge = sec === 'bridge';
    const isBridgeBuild = sec === 'bridgeBuild';
    const isBuild = isPreBuild || isBridgeBuild;
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isDanceBreak = sec === 'danceBreak' || sec === 'danceBreakFill';
    const isOutro = sec === 'outro';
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

    // 빌드업 라이저 (1박 완전 무음 브레이크 직전 3박 동안 상승!)
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'riser', gain: 0.26 });
    } else if (isBridgeBuild) {
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'riser', gain: 0.32 });
    }

    // 로즈EP 시티팝 9th/13th 코드 컴핑 (빌드업 3~4박 무음 브레이크 준수)
    for (const padNote of chord.pad) {
      if (isBridge) {
        // 브릿지: 감성적인 로즈EP 서스테인 패드
        events.push({ beat: startBeat, duration: 3.7, note: padNote, instrument: 'rhodes', gain: 0.125 });
      } else if (isBuild) {
        events.push({ beat: startBeat, duration: 1.4, note: padNote, instrument: 'rhodes', gain: 0.11 });
        events.push({ beat: startBeat + 1.5, duration: 1.2, note: padNote, instrument: 'rhodes', gain: 0.12 });
      } else if (isDanceBreak) {
        events.push({ beat: startBeat, duration: 0.55, note: padNote, instrument: 'rhodes', gain: 0.11 });
        events.push({ beat: startBeat + 2.5, duration: 0.55, note: padNote, instrument: 'rhodes', gain: 0.1 });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 1.3,
          note: padNote,
          instrument: 'rhodes',
          gain: isFinalChorus ? 0.135 : isChorus ? 0.12 : 0.1,
        });
        if (!isEnding && !isIntro) {
          events.push({
            beat: startBeat + 1.5,
            duration: 0.75,
            note: padNote,
            instrument: 'rhodes',
            gain: isAnyChorus ? 0.1 : 0.085,
          });
          events.push({
            beat: startBeat + 2.5,
            duration: 1.1,
            note: padNote,
            instrument: 'rhodes',
            gain: isAnyChorus ? 0.11 : 0.09,
          });
        }
      }
    }

    // 브릿지 감성 아르페지오 장식
    if (isBridge) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({ beat: startBeat + idx * 0.75, duration: 0.9, note: arpNote, instrument: 'rhodes', gain: 0.11 });
      });
    }

    // 펑키 기타 컷팅 (브릿지·빌드업·엔딩 제외하고 찰진 16분/8분 싱코페이션!)
    if (!isBridge && !isBuild && !isEnding && !isIntro) {
      const cutOffsets = isAnyChorus || isDanceBreak
        ? [0.5, 1.25, 1.5, 2.5, 3.25, 3.5]
        : [0.5, 1.5, 2.5, 3.5];
      const cutGain = isFinalChorus ? 0.165 : isChorus || isDanceBreak ? 0.15 : 0.125;
      cutOffsets.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.22,
          note: chord.arp[idx % 4],
          instrument: 'funkGuitar',
          gain: cutGain,
        });
      });
    }

    // 파이널 클라이막스: 신스브라스 펀치 스탭 보강
    if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 0.45, note: chord.arp[2], instrument: 'synthBrass', gain: 0.15 });
      events.push({ beat: startBeat + 2.5, duration: 0.45, note: chord.arp[3], instrument: 'synthBrass', gain: 0.14 });
    }

    // 신스 베이스 (브릿지 감성 구간은 얇게, 빌드업 3~4박은 무음 브레이크!)
    if (!isIntro) {
      if (isBridge) {
        events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.22 });
      } else if (isBuild) {
        events.push({ beat: startBeat, duration: 0.85, note: chord.bass, instrument: 'synthBass', gain: 0.3 });
        events.push({ beat: startBeat + 1, duration: 0.85, note: chord.bassHigh, instrument: 'synthBass', gain: 0.28 });
        events.push({ beat: startBeat + 2, duration: 0.8, note: chord.bass, instrument: 'synthBass', gain: 0.32 });
      } else if (isEnding) {
        events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'synthBass', gain: 0.32 });
      } else if (isDanceBreak) {
        events.push({ beat: startBeat, duration: 0.6, note: chord.bass, instrument: 'synthBass', gain: 0.36 });
        events.push({ beat: startBeat + 0.75, duration: 0.35, note: chord.bassHigh, instrument: 'synthBass', gain: 0.28 });
        events.push({ beat: startBeat + 1.5, duration: 0.45, note: chord.bassHigh, instrument: 'synthBass', gain: 0.3 });
        events.push({ beat: startBeat + 2, duration: 0.6, note: chord.bass, instrument: 'synthBass', gain: 0.34 });
        events.push({ beat: startBeat + 2.75, duration: 0.35, note: chord.bassHigh, instrument: 'synthBass', gain: 0.28 });
        events.push({ beat: startBeat + 3.5, duration: 0.45, note: chord.bassHigh, instrument: 'synthBass', gain: 0.3 });
      } else {
        const bGain = isFinalChorus ? 0.36 : isChorus ? 0.34 : 0.29;
        events.push({ beat: startBeat, duration: 0.85, note: chord.bass, instrument: 'synthBass', gain: bGain });
        events.push({ beat: startBeat + 1.5, duration: 0.4, note: chord.bassHigh, instrument: 'synthBass', gain: bGain * 0.82 });
        events.push({ beat: startBeat + 2, duration: 0.85, note: chord.bass, instrument: 'synthBass', gain: bGain * 0.94 });
        events.push({ beat: startBeat + 3.5, duration: 0.4, note: chord.bassHigh, instrument: 'synthBass', gain: bGain * 0.78 });
      }
    }

    // 엔딩은 킥 한 방으로 깔끔하게 마무리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.46 });
      continue;
    }

    // 브릿지 감성 구간은 드럼을 완전히 빼서 정적 대비!
    if (isBridge) {
      continue;
    }

    // 빌드업 마디: 스네어·클랩 가속 롤 + 3~4박 1박 완전 무음 브레이크!
    if (isBuild) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 1, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      const rollStep = isBridgeBuild ? 0.25 : 0.5;
      const rollCount = Math.floor(3 / rollStep);
      for (let i = 0; i < rollCount; i += 1) {
        events.push({
          beat: startBeat + i * rollStep,
          duration: 0.12,
          note: null,
          instrument: i % 2 === 0 ? 'snare' : 'clap',
          gain: 0.24 + (i / rollCount) * 0.16,
        });
      }
      // startBeat + 3 ~ startBeat + 4 는 완전 무음 브레이크!
      continue;
    }

    // 오프비트 오픈햇 + 8분 클로즈드 하이햇
    for (let beatIdx = 0; beatIdx < 4; beatIdx += 1) {
      events.push({
        beat: startBeat + beatIdx,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: isOutro ? 0.09 : 0.13,
      });
      if (!isOutro) {
        events.push({
          beat: startBeat + beatIdx + 0.5,
          duration: 0.18,
          note: null,
          instrument: 'openHat',
          gain: isFinalChorus ? 0.18 : isChorus || isDanceBreak ? 0.15 : 0.11,
        });
      }
    }

    // 포온더플로어 킥 패턴
    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.4 });
    } else if (isAnyChorus) {
      const kGain = isFinalChorus ? 0.56 : 0.52;
      for (let b = 0; b < 4; b += 1) {
        events.push({ beat: startBeat + b, duration: 0.2, note: null, instrument: 'kick', gain: kGain });
      }
    } else if (isDanceBreak) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 0.75, duration: 0.16, note: null, instrument: 'kick', gain: 0.38 });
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

    // 2·4박 두툼한 핸드클랩 + 스네어 레이어
    if (!isIntro) {
      const clapGain = isFinalChorus ? 0.36 : isChorus || isDanceBreak ? 0.32 : 0.26;
      const snareGain = isFinalChorus ? 0.32 : isChorus || isDanceBreak ? 0.28 : 0.22;
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'clap', gain: clapGain });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'clap', gain: clapGain * 1.05 });
      events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: snareGain });
      events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: snareGain * 1.05 });
      if (sec === 'danceBreakFill') {
        events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'clap', gain: 0.32 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 186개 노트, 쉬움 Lv.2, K-POP 댄스 싱코페이션 패턴, 교차 홀드 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3, length: 1.0 },

  // 1절 벌스 A (8~24박, 로즈EP)
  { beat: 8, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10.5, lane: 1 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 13.5, lane: 2 },
  { beat: 14.5, lane: 3, length: 1.0 },
  { beat: 16, lane: 3 },
  { beat: 17.5, lane: 2 },
  { beat: 18.5, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21.5, lane: 2 },
  { beat: 22.5, lane: 1, length: 1.0 },

  // 1절 벌스 B (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25.5, lane: 1 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29.5, lane: 3 },
  { beat: 30.5, lane: 2, length: 1.0 },
  { beat: 32, lane: 1 },
  { beat: 33.5, lane: 2 },
  { beat: 34.5, lane: 3, length: 1.0 },
  { beat: 36, lane: 2 },
  { beat: 37.5, lane: 1 },
  { beat: 38.5, lane: 0, length: 1.0 },

  // 프리코러스 & 브레이크다운 (40~56박, 55~56박 무음 브레이크!)
  { beat: 40, lane: 1 },
  { beat: 41.5, lane: 2 },
  { beat: 42.5, lane: 3, length: 1.0 },
  { beat: 44, lane: 2 },
  { beat: 45.5, lane: 3 },
  { beat: 46.5, lane: 2, length: 1.0 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 0, length: 0.75 },
  { beat: 54, lane: 3, length: 0.75 },

  // 1코러스 (56~88박, 신스브라스 훅 폭발!)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59.5, lane: 2 },
  { beat: 60, lane: 3 },
  { beat: 61.5, lane: 2 },
  { beat: 62.5, lane: 1, length: 1.0 },
  { beat: 64, lane: 2 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 0 },
  { beat: 67.5, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70.5, lane: 0, length: 1.0 },

  { beat: 72, lane: 1 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75.5, lane: 2 },
  { beat: 76, lane: 2 },
  { beat: 77.5, lane: 1 },
  { beat: 78.5, lane: 3, length: 1.0 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81.5, lane: 2 },
  { beat: 82.5, lane: 1, length: 1.0 },
  { beat: 84, lane: 2 },
  { beat: 85.5, lane: 1 },
  { beat: 86.5, lane: 0, length: 1.0 },

  // K-POP 댄스 브레이크 (88~104박)
  { beat: 88, lane: 0 },
  { beat: 88, lane: 3 },
  { beat: 89.5, lane: 2 },
  { beat: 90.5, lane: 1 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 1 },
  { beat: 93.5, lane: 2 },
  { beat: 94.5, lane: 3, length: 1.0 },
  { beat: 96, lane: 2 },
  { beat: 97.5, lane: 3 },
  { beat: 98.5, lane: 2 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 0 },
  { beat: 101.5, lane: 1 },
  { beat: 102.5, lane: 2, length: 1.0 },

  // 2절 벌스 변주 (104~136박)
  { beat: 104, lane: 2 },
  { beat: 105.5, lane: 1 },
  { beat: 106.5, lane: 0 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 2 },
  { beat: 109.5, lane: 3 },
  { beat: 110.5, lane: 2, length: 1.0 },
  { beat: 112, lane: 0 },
  { beat: 113.5, lane: 1 },
  { beat: 114.5, lane: 2 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 2 },
  { beat: 117.5, lane: 1 },
  { beat: 118.5, lane: 0, length: 1.0 },

  { beat: 120, lane: 3 },
  { beat: 121.5, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 2 },
  { beat: 126.5, lane: 3, length: 1.0 },
  { beat: 128, lane: 3 },
  { beat: 129.5, lane: 2 },
  { beat: 130.5, lane: 1, length: 1.0 },
  { beat: 132, lane: 2 },
  { beat: 133.5, lane: 3 },
  { beat: 134.5, lane: 1, length: 1.0 },

  // 브릿지 로즈EP 감성 구간 + 빌드업 (136~152박, 151~152박 무음 브레이크!)
  { beat: 136, lane: 1, length: 1.5 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 2, length: 1.5 },
  { beat: 142, lane: 1 },
  { beat: 143, lane: 2 },
  { beat: 144, lane: 3, length: 1.5 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 1 },
  { beat: 149, lane: 2 },
  { beat: 150, lane: 0, length: 0.75 },
  { beat: 150, lane: 3, length: 0.75 },

  // 파이널 클라이막스 1 (152~168박, F 메이저 전조! 동시타 강화)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 1 },
  { beat: 155.5, lane: 2 },
  { beat: 156, lane: 1 },
  { beat: 156, lane: 3 },
  { beat: 157.5, lane: 2 },
  { beat: 158.5, lane: 1, length: 1.0 },
  { beat: 160, lane: 0 },
  { beat: 160, lane: 2 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 0 },
  { beat: 163.5, lane: 1 },
  { beat: 164, lane: 2 },
  { beat: 165.5, lane: 1 },
  { beat: 166.5, lane: 0, length: 1.0 },

  // 파이널 클라이막스 2 (168~184박)
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 1 },
  { beat: 171.5, lane: 2 },
  { beat: 172, lane: 0 },
  { beat: 172, lane: 2 },
  { beat: 173.5, lane: 1 },
  { beat: 174.5, lane: 3, length: 1.0 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177.5, lane: 2 },
  { beat: 178.5, lane: 1, length: 1.0 },
  { beat: 180, lane: 2 },
  { beat: 181.5, lane: 1 },
  { beat: 182.5, lane: 0, length: 1.0 },

  // 아웃트로 & 엔딩 (184~199박)
  { beat: 184, lane: 1 },
  { beat: 185.5, lane: 2 },
  { beat: 186.5, lane: 3, length: 1.0 },
  { beat: 188, lane: 2 },
  { beat: 189.5, lane: 1 },
  { beat: 190.5, lane: 0, length: 1.0 },
  { beat: 192, lane: 1 },
  { beat: 193.5, lane: 2 },
  { beat: 194.5, lane: 1, length: 1.0 },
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

  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'G5';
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
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
