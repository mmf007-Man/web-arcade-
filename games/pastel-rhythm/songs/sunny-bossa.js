// 햇살 보사노바 - 오후 카페 라운지의 산뜻한 정통 보사노바 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 114;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'nylonGuitar';
const PREVIEW_START_BEAT = 52;

// 보사노바 전용 오디오 프로파일 (따뜻한 어쿠스틱 룸 울림과 선명한 기타·색소폰)
const AUDIO_PROFILE = {
  reverbReturn: 0.24,
  lowShelfGainDb: 2.0,
  highShelfGainDb: 1.4,
  compThreshold: -7,
  drumKit: 'acoustic',
  hitSoundStyle: 'wood',
};

// 코드 진행별 구성음 정의 (F 메이저 + 파이널 클라이막스 G 메이저 전조)
const CHORDS = {
  // F 메이저 코드군
  Fmaj7: { bass: 'F2', bassFifth: 'C3', comp: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  F6: { bass: 'F2', bassFifth: 'C3', comp: ['F3', 'A3', 'C4', 'D4'], arp: ['F4', 'A4', 'C5', 'D5'] },
  G7: { bass: 'G2', bassFifth: 'D3', comp: ['F3', 'G3', 'B3', 'D4'], arp: ['G4', 'B4', 'D5', 'F5'] },
  Gm7: { bass: 'G2', bassFifth: 'D3', comp: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] },
  C7: { bass: 'C2', bassFifth: 'G2', comp: ['E3', 'G3', 'Bb3', 'D4'], arp: ['E4', 'G4', 'Bb4', 'D5'] },
  Am7: { bass: 'A2', bassFifth: 'E3', comp: ['G3', 'A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  D7: { bass: 'D2', bassFifth: 'A2', comp: ['F#3', 'A3', 'C4', 'E4'], arp: ['F#4', 'A4', 'C5', 'E5'] },
  Bbmaj7: { bass: 'Bb2', bassFifth: 'F2', comp: ['F3', 'A3', 'Bb3', 'D4'], arp: ['Bb4', 'D5', 'F5', 'A5'] },
  Dm7: { bass: 'D2', bassFifth: 'A2', comp: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  // G 메이저(+2반음 전조) 코드군
  Gmaj7: { bass: 'G2', bassFifth: 'D3', comp: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'B4', 'D5', 'F#5'] },
  G6: { bass: 'G2', bassFifth: 'D3', comp: ['G3', 'B3', 'D4', 'E4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  A7: { bass: 'A2', bassFifth: 'E3', comp: ['G3', 'A3', 'C#4', 'E4'], arp: ['A4', 'C#5', 'E5', 'G5'] },
  Am7G: { bass: 'A2', bassFifth: 'E3', comp: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Bm7: { bass: 'B2', bassFifth: 'F#3', comp: ['A3', 'B3', 'D4', 'F#4'], arp: ['B4', 'D5', 'F#5', 'A5'] },
  Cmaj7: { bass: 'C2', bassFifth: 'G2', comp: ['G3', 'B3', 'C4', 'E4'], arp: ['C5', 'E5', 'G5', 'B5'] },
  Em7: { bass: 'E2', bassFifth: 'B2', comp: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
};

// 마디별 코드 진행 (총 49마디 = 196박, 114 BPM 기준 약 103.2초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 나일론기타 3-2 클라베 미니멀 도입
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'C7', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 나일론기타 주선율 + 3-2 클라베
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'C7', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 로즈EP 선율 전환
  { bar: 6, chord: 'Am7', section: 'verseB' },
  { bar: 7, chord: 'D7', section: 'verseB' },
  { bar: 8, chord: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'C7', section: 'verseB' },
  // 프리코러스 & 빌드업 (마디 10~13, 40~56박): 비브라폰 + 55~56박 무음 브레이크
  { bar: 10, chord: 'Bbmaj7', section: 'pre' },
  { bar: 11, chord: 'Am7', section: 'pre' },
  { bar: 12, chord: 'Gm7', section: 'pre' },
  { bar: 13, chord: 'C7', section: 'preBuild' },
  // 1코러스 (마디 14~21, 56~88박): 알토 색소폰 메인 훅 + 풀 보사노바 그루브
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Gm7', section: 'chorus' },
  { bar: 17, chord: 'C7', section: 'chorus' },
  { bar: 18, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 19, chord: 'Am7', section: 'chorus' },
  { bar: 20, chord: 'Dm7', section: 'chorus' },
  { bar: 21, chord: 'C7', section: 'chorus' },
  // 브릿지 솔로 (마디 22~27, 88~112박): 콘트라베이스 + 로즈 위 알토 색소폰 솔로
  { bar: 22, chord: 'Fmaj7', section: 'bridge' },
  { bar: 23, chord: 'D7', section: 'bridge' },
  { bar: 24, chord: 'Gm7', section: 'bridge' },
  { bar: 25, chord: 'C7', section: 'bridge' },
  { bar: 26, chord: 'Am7', section: 'bridge' },
  { bar: 27, chord: 'D7', section: 'bridge' },
  // 2절 리듬 변주 (마디 28~33, 112~136박): 로즈EP & 나일론기타 싱코페이션
  { bar: 28, chord: 'Gm7', section: 'verse2' },
  { bar: 29, chord: 'C7', section: 'verse2' },
  { bar: 30, chord: 'Fmaj7', section: 'verse2' },
  { bar: 31, chord: 'G7', section: 'verse2' },
  { bar: 32, chord: 'Gm7', section: 'verse2' },
  { bar: 33, chord: 'C7', section: 'verse2' },
  // 파이널 빌드업 (마디 34~37, 136~152박): G 메이저 전조를 향한 D7 피벗 + 무음 브레이크
  { bar: 34, chord: 'Bbmaj7', section: 'pre2' },
  { bar: 35, chord: 'Am7', section: 'pre2' },
  { bar: 36, chord: 'Gm7', section: 'pre2' },
  { bar: 37, chord: 'D7', section: 'pre2Build' },
  // 파이널 클라이막스 (마디 38~45, 152~184박): F -> G(+2반음) 전조! 색소폰+비브라폰+나일론기타
  { bar: 38, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'A7', section: 'finalChorus' },
  { bar: 40, chord: 'Am7G', section: 'finalChorus' },
  { bar: 41, chord: 'D7', section: 'finalChorus' },
  { bar: 42, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'Bm7', section: 'finalChorus' },
  { bar: 44, chord: 'Em7', section: 'finalChorus' },
  { bar: 45, chord: 'D7', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~48, 184~196박): G 메이저 카페 여운
  { bar: 46, chord: 'Am7G', section: 'outro' },
  { bar: 47, chord: 'D7', section: 'outro' },
  { bar: 48, chord: 'G6', section: 'ending' },
];

// 섹션별 키음 멜로디 이벤트 (nylonGuitar -> rhodes -> vibraphone -> sax -> 전조 sax+vibraphone)
const MELODY_EVENTS = [
  // 인트로 워밍업 (4~8박, 나일론기타 3-2 클라베 도입)
  { beat: 4, duration: 0.75, note: 'C4', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: 5.5, duration: 0.75, note: 'D4', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: 7, duration: 0.75, note: 'E4', instrument: 'nylonGuitar', gain: 0.28 },

  // 1절 A 파트 (8~24박, 나일론기타 보사노바 싱코페이션)
  { beat: 8, duration: 0.75, note: 'A4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 9.5, duration: 0.5, note: 'G4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 10, duration: 0.75, note: 'F4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 11, duration: 0.75, note: 'E4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 12.5, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 13.5, duration: 0.5, note: 'A4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 14, duration: 1.0, note: 'B4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 15.5, duration: 0.5, note: 'G4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 16, duration: 0.75, note: 'F4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 17.5, duration: 0.75, note: 'D4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'F4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 20.5, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 21.5, duration: 0.5, note: 'E4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 22.5, duration: 1.0, note: 'C4', instrument: 'nylonGuitar', gain: 0.29 },

  // 1절 B 파트 (24~40박, 따뜻한 로즈EP)
  { beat: 24, duration: 0.75, note: 'E4', instrument: 'rhodes', gain: 0.3 },
  { beat: 25.5, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 26.5, duration: 0.5, note: 'A4', instrument: 'rhodes', gain: 0.31 },
  { beat: 27, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: 28, duration: 0.75, note: 'F#4', instrument: 'rhodes', gain: 0.3 },
  { beat: 29.5, duration: 0.75, note: 'A4', instrument: 'rhodes', gain: 0.31 },
  { beat: 31, duration: 0.75, note: 'C5', instrument: 'rhodes', gain: 0.31 },
  { beat: 32, duration: 0.75, note: 'Bb4', instrument: 'rhodes', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'A4', instrument: 'rhodes', gain: 0.29 },
  { beat: 34, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: 35, duration: 0.75, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: 36, duration: 0.75, note: 'E4', instrument: 'rhodes', gain: 0.3 },
  { beat: 37.5, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 38.5, duration: 1.0, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },

  // 프리코러스 & 빌드업 (40~56박, 비브라폰 + 55~56박 무음 브레이크)
  { beat: 40, duration: 0.75, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 41.5, duration: 0.75, note: 'F4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 42.5, duration: 1.0, note: 'D4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 44, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 45.5, duration: 0.75, note: 'E4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 46.5, duration: 1.0, note: 'C4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 48, duration: 0.75, note: 'D4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 49, duration: 0.75, note: 'F4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 50, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 51, duration: 0.75, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 52, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 53, duration: 0.75, note: 'Bb4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 54, duration: 0.85, note: 'C5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 54, duration: 0.85, note: 'G4', instrument: 'vibraphone', gain: 0.27 },

  // 1코러스 (56~88박, 알토 색소폰 메인 훅!)
  { beat: 56, duration: 0.85, note: 'C5', instrument: 'sax', gain: 0.33 },
  { beat: 56, duration: 0.85, note: 'A4', instrument: 'vibraphone', gain: 0.25 },
  { beat: 57.5, duration: 0.5, note: 'A4', instrument: 'sax', gain: 0.3 },
  { beat: 58, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 59, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 60, duration: 0.85, note: 'B4', instrument: 'sax', gain: 0.32 },
  { beat: 61.5, duration: 0.5, note: 'A4', instrument: 'sax', gain: 0.3 },
  { beat: 62, duration: 1.25, note: 'G4', instrument: 'sax', gain: 0.31 },
  { beat: 64, duration: 0.85, note: 'F4', instrument: 'sax', gain: 0.31 },
  { beat: 65.5, duration: 0.5, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 66, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.32 },
  { beat: 67, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 68, duration: 0.75, note: 'E4', instrument: 'sax', gain: 0.31 },
  { beat: 69.5, duration: 0.5, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 70, duration: 1.25, note: 'Bb4', instrument: 'sax', gain: 0.32 },

  { beat: 72, duration: 0.85, note: 'A4', instrument: 'sax', gain: 0.33 },
  { beat: 72, duration: 0.85, note: 'F4', instrument: 'vibraphone', gain: 0.25 },
  { beat: 73.5, duration: 0.5, note: 'C5', instrument: 'sax', gain: 0.32 },
  { beat: 74, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 75, duration: 0.75, note: 'F4', instrument: 'sax', gain: 0.3 },
  { beat: 76, duration: 0.85, note: 'G4', instrument: 'sax', gain: 0.31 },
  { beat: 77.5, duration: 0.5, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 78, duration: 1.25, note: 'E4', instrument: 'sax', gain: 0.31 },
  { beat: 80, duration: 0.75, note: 'D4', instrument: 'sax', gain: 0.3 },
  { beat: 81.5, duration: 0.5, note: 'F4', instrument: 'sax', gain: 0.3 },
  { beat: 82, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.32 },
  { beat: 83, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 84, duration: 0.75, note: 'E4', instrument: 'sax', gain: 0.31 },
  { beat: 85.5, duration: 0.75, note: 'D4', instrument: 'sax', gain: 0.3 },
  { beat: 86.5, duration: 1.0, note: 'E4', instrument: 'sax', gain: 0.31 },

  // 브릿지 솔로 (88~112박, 콘트라베이스 + 로즈 위 감미로운 알토 색소폰 솔로)
  { beat: 88, duration: 1.25, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 89.5, duration: 0.5, note: 'G4', instrument: 'sax', gain: 0.29 },
  { beat: 90, duration: 1.5, note: 'E4', instrument: 'sax', gain: 0.3 },
  { beat: 92, duration: 0.75, note: 'F#4', instrument: 'sax', gain: 0.3 },
  { beat: 93.5, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 94.5, duration: 1.25, note: 'C5', instrument: 'sax', gain: 0.32 },
  { beat: 96, duration: 1.25, note: 'Bb4', instrument: 'sax', gain: 0.31 },
  { beat: 97.5, duration: 0.5, note: 'A4', instrument: 'sax', gain: 0.29 },
  { beat: 98, duration: 1.5, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 100, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.3 },
  { beat: 101.5, duration: 0.75, note: 'E4', instrument: 'sax', gain: 0.29 },
  { beat: 102.5, duration: 1.25, note: 'D4', instrument: 'sax', gain: 0.3 },
  { beat: 104, duration: 1.25, note: 'E4', instrument: 'sax', gain: 0.3 },
  { beat: 105.5, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.31 },
  { beat: 106.5, duration: 1.25, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 108, duration: 0.75, note: 'F#4', instrument: 'sax', gain: 0.3 },
  { beat: 109.5, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.31 },
  { beat: 110.5, duration: 1.25, note: 'C5', instrument: 'sax', gain: 0.32 },

  // 2절 리듬 변주 (112~136박, 로즈EP & 나일론기타 경쾌한 싱코페이션)
  { beat: 112, duration: 0.75, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 113.5, duration: 0.5, note: 'A4', instrument: 'rhodes', gain: 0.29 },
  { beat: 114, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 115, duration: 0.75, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: 116, duration: 0.75, note: 'E4', instrument: 'rhodes', gain: 0.3 },
  { beat: 117.5, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.31 },
  { beat: 118.5, duration: 1.0, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 120, duration: 0.75, note: 'A4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 121.5, duration: 0.5, note: 'C5', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 122.5, duration: 0.5, note: 'A4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 123, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 124, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 125.5, duration: 0.5, note: 'B4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 126.5, duration: 1.0, note: 'A4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 128, duration: 0.75, note: 'F4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 129.5, duration: 0.5, note: 'G4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 130.5, duration: 0.5, note: 'A4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 131, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 132, duration: 0.75, note: 'E4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 133.5, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 134.5, duration: 1.0, note: 'Bb4', instrument: 'nylonGuitar', gain: 0.31 },

  // 파이널 빌드업 (136~152박, 비브라폰 + D7 전조 피벗 + 151.5~152박 무음 브레이크)
  { beat: 136, duration: 0.75, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 137.5, duration: 0.5, note: 'F4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 138.5, duration: 1.0, note: 'D4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 140, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 141.5, duration: 0.5, note: 'E4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 142.5, duration: 1.0, note: 'C4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 144, duration: 0.75, note: 'D4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 145, duration: 0.75, note: 'F4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 146, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 147, duration: 0.75, note: 'Bb4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 148, duration: 0.75, note: 'A4', instrument: 'vibraphone', gain: 0.33 },
  { beat: 149, duration: 0.75, note: 'C5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 150, duration: 1.0, note: 'D5', instrument: 'vibraphone', gain: 0.35 },
  { beat: 150, duration: 1.0, note: 'A4', instrument: 'vibraphone', gain: 0.28 },

  // 파이널 클라이막스 1 (152~168박, F -> G(+2반음) 전조! 색소폰+비브라폰 폭발)
  { beat: 152, duration: 0.85, note: 'D5', instrument: 'sax', gain: 0.35 },
  { beat: 152, duration: 0.85, note: 'B4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 153.5, duration: 0.5, note: 'B4', instrument: 'sax', gain: 0.32 },
  { beat: 154, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.32 },
  { beat: 155, duration: 0.75, note: 'B4', instrument: 'sax', gain: 0.33 },
  { beat: 156, duration: 0.85, note: 'C#5', instrument: 'sax', gain: 0.34 },
  { beat: 156, duration: 0.85, note: 'A4', instrument: 'vibraphone', gain: 0.27 },
  { beat: 157.5, duration: 0.5, note: 'B4', instrument: 'sax', gain: 0.32 },
  { beat: 158, duration: 1.25, note: 'A4', instrument: 'sax', gain: 0.33 },
  { beat: 160, duration: 0.85, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 160, duration: 0.85, note: 'E4', instrument: 'vibraphone', gain: 0.26 },
  { beat: 161.5, duration: 0.5, note: 'A4', instrument: 'sax', gain: 0.32 },
  { beat: 162, duration: 0.75, note: 'B4', instrument: 'sax', gain: 0.33 },
  { beat: 163, duration: 0.75, note: 'C5', instrument: 'sax', gain: 0.33 },
  { beat: 164, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.33 },
  { beat: 165.5, duration: 0.5, note: 'F#4', instrument: 'sax', gain: 0.32 },
  { beat: 166, duration: 1.25, note: 'C5', instrument: 'sax', gain: 0.34 },

  // 파이널 클라이막스 2 (168~184박, G 메이저 화사한 대단원)
  { beat: 168, duration: 0.85, note: 'E5', instrument: 'sax', gain: 0.36 },
  { beat: 168, duration: 0.85, note: 'B4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 169.5, duration: 0.5, note: 'D5', instrument: 'sax', gain: 0.34 },
  { beat: 170, duration: 0.75, note: 'B4', instrument: 'sax', gain: 0.33 },
  { beat: 171, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.32 },
  { beat: 172, duration: 0.85, note: 'D5', instrument: 'sax', gain: 0.35 },
  { beat: 172, duration: 0.85, note: 'A4', instrument: 'vibraphone', gain: 0.27 },
  { beat: 173.5, duration: 0.5, note: 'B4', instrument: 'sax', gain: 0.33 },
  { beat: 174, duration: 1.25, note: 'F#4', instrument: 'sax', gain: 0.33 },
  { beat: 176, duration: 0.85, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 176, duration: 0.85, note: 'D4', instrument: 'vibraphone', gain: 0.26 },
  { beat: 177.5, duration: 0.5, note: 'B4', instrument: 'sax', gain: 0.33 },
  { beat: 178.5, duration: 0.75, note: 'D5', instrument: 'sax', gain: 0.35 },
  { beat: 180, duration: 0.75, note: 'C5', instrument: 'sax', gain: 0.34 },
  { beat: 181, duration: 0.75, note: 'A4', instrument: 'sax', gain: 0.33 },
  { beat: 182, duration: 1.5, note: 'A4', instrument: 'sax', gain: 0.34 },
  { beat: 182, duration: 1.5, note: 'F#4', instrument: 'vibraphone', gain: 0.27 },

  // 아웃트로 & 엔딩 (184~196박, G 메이저 나일론기타 + 비브라폰 여운)
  { beat: 184, duration: 0.75, note: 'G4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 185.5, duration: 0.75, note: 'A4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 186.5, duration: 1.0, note: 'G4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 188, duration: 0.75, note: 'F#4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 189.5, duration: 0.75, note: 'E4', instrument: 'vibraphone', gain: 0.27 },
  { beat: 190.5, duration: 1.0, note: 'A4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 192, duration: 2.5, note: 'B4', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 192, duration: 2.5, note: 'G4', instrument: 'vibraphone', gain: 0.26 },
];

// 반주(나일론기타 3-2 클라베 컴핑, 로즈 패드, 콘트라베이스, 림샷, 셰이커, 라이저, 크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 인트로 오프닝 나일론기타 아르페지오 장식 (0~4박)
  events.push({ beat: 0, duration: 1.0, note: 'A5', instrument: 'vibraphone', gain: 0.16 });
  events.push({ beat: 1.5, duration: 0.75, note: 'G5', instrument: 'vibraphone', gain: 0.15 });
  events.push({ beat: 2.5, duration: 1.25, note: 'F5', instrument: 'vibraphone', gain: 0.16 });

  // 엔딩 여운 장식음 (G6 아르페지오)
  events.push({ beat: 192.5, duration: 2.0, note: 'B4', instrument: 'nylonGuitar', gain: 0.14 });
  events.push({ beat: 193, duration: 2.2, note: 'D6', instrument: 'vibraphone', gain: 0.15 });
  events.push({ beat: 193.5, duration: 1.8, note: 'E5', instrument: 'nylonGuitar', gain: 0.13 });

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
    const isBridge = sec === 'bridge';
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';
    const isEvenBar = item.bar % 2 === 0;

    // 1코러스 & 파이널 클라이막스 진입 크래시 심벌
    if (item.bar === 14 || item.bar === 38) {
      events.push({
        beat: startBeat,
        duration: 2.4,
        note: null,
        instrument: 'crash',
        gain: item.bar === 38 ? 0.34 : 0.28,
      });
    }
    if (item.bar === 42) {
      events.push({ beat: startBeat, duration: 2.0, note: null, instrument: 'crash', gain: 0.26 });
    }

    // 빌드업 라이저 (무음 브레이크 직전까지 상승)
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'riser', gain: 0.22 });
    } else if (isPre2Build) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.28 });
    }

    // 정통 보사노바 3-2 클라베 나일론기타 컴핑 (브릿지 솔로에서는 쉬어 정적 대비!)
    if (!isBridge) {
      const compOffsets = isEnding
        ? [0]
        : isBuild
          ? [0, 1.5]
          : isEvenBar
            ? [0, 1.5, 3]
            : [0.5, 2, 3.5];
      const compGain = isFinalChorus
        ? 0.14
        : isChorus
          ? 0.125
          : isIntro || isOutro
            ? 0.1
            : 0.11;

      for (const offset of compOffsets) {
        const compDuration = isEnding ? 3.6 : 0.65;
        for (const compNote of chord.comp) {
          events.push({
            beat: startBeat + offset,
            duration: compDuration,
            note: compNote,
            instrument: 'nylonGuitar',
            gain: compGain,
          });
        }
      }
    }

    // 따뜻한 로즈EP 패드 (브릿지·코러스·파이널 클라이막스)
    if (isBridge) {
      // 브릿지: 콘트라베이스와 함께 공간감을 만드는 서스테인 로즈 코드
      for (const compNote of chord.comp) {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: compNote,
          instrument: 'rhodes',
          gain: 0.095,
        });
      }
    } else if (isChorus || isFinalChorus || isEnding) {
      const rhodesGain = isFinalChorus ? 0.12 : isChorus ? 0.1 : 0.09;
      for (const compNote of chord.comp) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 1.75,
          note: compNote,
          instrument: 'rhodes',
          gain: rhodesGain,
        });
        if (!isEnding) {
          events.push({
            beat: startBeat + 2,
            duration: 1.75,
            note: compNote,
            instrument: 'rhodes',
            gain: rhodesGain * 0.85,
          });
        }
      }
    }

    // 파이널 클라이막스: 비브라폰 화사한 상성부 옥타브/아르페지오 응답
    if (isFinalChorus) {
      events.push({
        beat: startBeat + 1.5,
        duration: 0.8,
        note: chord.arp[2],
        instrument: 'vibraphone',
        gain: 0.14,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.8,
        note: chord.arp[3],
        instrument: 'vibraphone',
        gain: 0.15,
      });
    } else if (isChorus && isEvenBar) {
      events.push({
        beat: startBeat + 3,
        duration: 0.8,
        note: chord.arp[3],
        instrument: 'vibraphone',
        gain: 0.12,
      });
    }

    // 어쿠스틱 콘트라베이스 (2비트 보사노바 워킹, 빌드업 무음 브레이크 준수)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'acousticBass', gain: 0.3 });
    } else if (isBuild) {
      events.push({ beat: startBeat, duration: 1.4, note: chord.bass, instrument: 'acousticBass', gain: 0.28 });
      events.push({ beat: startBeat + 1.5, duration: 1.2, note: chord.bassFifth, instrument: 'acousticBass', gain: 0.25 });
    } else if (isIntro || isBridge) {
      events.push({ beat: startBeat, duration: 1.75, note: chord.bass, instrument: 'acousticBass', gain: 0.25 });
      events.push({ beat: startBeat + 2, duration: 1.75, note: chord.bassFifth, instrument: 'acousticBass', gain: 0.23 });
    } else {
      const bassGain = isFinalChorus ? 0.34 : isChorus ? 0.31 : 0.27;
      events.push({ beat: startBeat, duration: 1.35, note: chord.bass, instrument: 'acousticBass', gain: bassGain });
      events.push({ beat: startBeat + 1.5, duration: 0.45, note: chord.bassFifth, instrument: 'acousticBass', gain: bassGain * 0.78 });
      events.push({ beat: startBeat + 2, duration: 1.35, note: chord.bassFifth, instrument: 'acousticBass', gain: bassGain * 0.92 });
      events.push({ beat: startBeat + 3.5, duration: 0.45, note: chord.bass, instrument: 'acousticBass', gain: bassGain * 0.75 });
    }

    // 엔딩은 부드러운 킥 한 번으로 정리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.22, note: null, instrument: 'kick', gain: 0.34 });
      continue;
    }

    // 브릿지 솔로는 타악기(킥·림샷·셰이커)를 훅 빼고 콘트라베이스+로즈+색소폰 정적 연출
    if (isBridge) {
      if (item.bar === 27) {
        // 브릿지 끝에서 2절로 넘어가는 가벼운 림샷 필인
        events.push({ beat: startBeat + 3, duration: 0.08, note: null, instrument: 'rimshot', gain: 0.18 });
        events.push({ beat: startBeat + 3.5, duration: 0.08, note: null, instrument: 'rimshot', gain: 0.22 });
      }
      continue;
    }

    // 빌드업 마디: 림샷 롤 + 마지막 0.5~1박 완전 무음 브레이크!
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: 0.4 });
      for (let step = 0; step < 6; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.08,
          note: null,
          instrument: 'rimshot',
          gain: 0.18 + step * 0.025,
        });
      }
      // 55~56박은 완전 무음 브레이크!
      continue;
    }

    if (isPre2Build) {
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: 0.44 });
      events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.44 });
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.08,
          note: null,
          instrument: 'rimshot',
          gain: 0.2 + step * 0.02,
        });
      }
      // 150~151.5박 16분음표 가속 림샷 롤 후 151.5~152박 무음 브레이크!
      for (let step = 0; step < 6; step += 1) {
        events.push({
          beat: startBeat + 2 + step * 0.25,
          duration: 0.06,
          note: null,
          instrument: 'rimshot',
          gain: 0.22 + step * 0.025,
        });
      }
      continue;
    }

    // 보사노바 셰이커 (8분음표 그루브)
    const shakerStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += shakerStep) {
      const isOffbeat = offset % 1 !== 0;
      const baseShakerGain = isFinalChorus ? 0.15 : isChorus ? 0.13 : 0.11;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'shaker',
        gain: isOffbeat ? baseShakerGain * 0.65 : baseShakerGain,
      });
    }

    // 보사노바 킥 패턴 (0, 1.5, 2, 3.5박)
    events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: isFinalChorus ? 0.44 : 0.38 });
    events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: isFinalChorus ? 0.4 : 0.34 });
    if (!isIntro && !isOutro) {
      events.push({ beat: startBeat + 1.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.28 });
      events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.26 });
    }

    // 정통 보사노바 3-2 클라베 림샷 (0, 1.5, 3 / 4.5, 6박)
    const rimOffsets = isEvenBar ? [0, 1.5, 3] : [0.5, 2];
    const rimGain = isFinalChorus ? 0.24 : isChorus ? 0.21 : isIntro ? 0.15 : 0.18;
    for (const offset of rimOffsets) {
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'rimshot',
        gain: rimGain,
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 182개 노트, 쉬움 Lv.2, 보사노바 3-2 싱코페이션 패턴, 교차 홀드 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5.5, lane: 1 },
  { beat: 7, lane: 2 },

  // 1절 A 파트 (8~24박, 나일론기타)
  { beat: 8, lane: 0 },
  { beat: 9.5, lane: 1 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 2 },
  { beat: 12.5, lane: 3 },
  { beat: 13.5, lane: 2 },
  { beat: 14, lane: 0, length: 1.0 },
  { beat: 15.5, lane: 2 },
  { beat: 16, lane: 1 },
  { beat: 17.5, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 20.5, lane: 0 },
  { beat: 21.5, lane: 2 },
  { beat: 22.5, lane: 0, length: 1.0 },

  // 1절 B 파트 (24~40박, 로즈EP)
  { beat: 24, lane: 1 },
  { beat: 25.5, lane: 3 },
  { beat: 26.5, lane: 2 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 0 },
  { beat: 29.5, lane: 1 },
  { beat: 31, lane: 2 },
  { beat: 32, lane: 0 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 3 },
  { beat: 35, lane: 2 },
  { beat: 36, lane: 1 },
  { beat: 37.5, lane: 2 },
  { beat: 38.5, lane: 0, length: 1.0 },

  // 프리코러스 & 빌드업 (40~56박, 비브라폰 + 55~56박 브레이크)
  { beat: 40, lane: 1 },
  { beat: 41.5, lane: 3 },
  { beat: 42.5, lane: 1, length: 1.0 },
  { beat: 44, lane: 3 },
  { beat: 45.5, lane: 2 },
  { beat: 46.5, lane: 0, length: 1.0 },
  { beat: 48, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 0 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 0, length: 0.75 },
  { beat: 54, lane: 2, length: 0.75 },

  // 1코러스 (56~88박, 알토 색소폰 메인 훅)
  { beat: 56, lane: 1 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 0 },
  { beat: 60, lane: 1 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 2, length: 1.25 },
  { beat: 64, lane: 1 },
  { beat: 65.5, lane: 3 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 0 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 3, length: 1.25 },

  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 0 },
  { beat: 77.5, lane: 1 },
  { beat: 78, lane: 3, length: 1.25 },
  { beat: 80, lane: 2 },
  { beat: 81.5, lane: 0 },
  { beat: 82, lane: 1 },
  { beat: 83, lane: 3 },
  { beat: 84, lane: 1 },
  { beat: 85.5, lane: 0 },
  { beat: 86.5, lane: 2, length: 1.0 },

  // 브릿지 솔로 (88~112박, 여유로운 색소폰 솔로)
  { beat: 88, lane: 0, length: 1.25 },
  { beat: 89.5, lane: 1 },
  { beat: 90, lane: 0, length: 1.5 },
  { beat: 92, lane: 2 },
  { beat: 93.5, lane: 3 },
  { beat: 94.5, lane: 2, length: 1.25 },
  { beat: 96, lane: 1, length: 1.25 },
  { beat: 97.5, lane: 3 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 1 },
  { beat: 102.5, lane: 0, length: 1.25 },
  { beat: 104, lane: 2, length: 1.25 },
  { beat: 105.5, lane: 3 },
  { beat: 106.5, lane: 2, length: 1.25 },
  { beat: 108, lane: 0 },
  { beat: 109.5, lane: 1 },
  { beat: 110.5, lane: 2, length: 1.25 },

  // 2절 리듬 변주 (112~136박, 로즈EP & 나일론기타)
  { beat: 112, lane: 0 },
  { beat: 113.5, lane: 1 },
  { beat: 114, lane: 3 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 1 },
  { beat: 117.5, lane: 2 },
  { beat: 118.5, lane: 0, length: 1.0 },
  { beat: 120, lane: 1 },
  { beat: 121.5, lane: 2 },
  { beat: 122.5, lane: 0 },
  { beat: 123, lane: 1 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 3 },
  { beat: 126.5, lane: 2, length: 1.0 },
  { beat: 128, lane: 0 },
  { beat: 129.5, lane: 1 },
  { beat: 130.5, lane: 2 },
  { beat: 131, lane: 0 },
  { beat: 132, lane: 2 },
  { beat: 133.5, lane: 3 },
  { beat: 134.5, lane: 2, length: 1.0 },

  // 파이널 빌드업 (136~152박, 비브라폰 + 151.5~152박 브레이크)
  { beat: 136, lane: 1 },
  { beat: 137.5, lane: 3 },
  { beat: 138.5, lane: 2, length: 1.0 },
  { beat: 140, lane: 0 },
  { beat: 141.5, lane: 1 },
  { beat: 142.5, lane: 3, length: 1.0 },
  { beat: 144, lane: 2 },
  { beat: 145, lane: 3 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 1 },
  { beat: 149, lane: 2 },
  { beat: 150, lane: 0, length: 1.0 },
  { beat: 150, lane: 2, length: 1.0 },

  // 파이널 클라이막스 1 (152~168박, G 메이저 전조! 동시타 강화)
  { beat: 152, lane: 1 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 0 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 0 },
  { beat: 156, lane: 1 },
  { beat: 157.5, lane: 1 },
  { beat: 158, lane: 3, length: 1.25 },
  { beat: 160, lane: 2 },
  { beat: 160, lane: 3 },
  { beat: 161.5, lane: 2 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 3 },
  { beat: 165.5, lane: 2 },
  { beat: 166, lane: 0, length: 1.25 },

  // 파이널 클라이막스 2 (168~184박, G 메이저 대단원)
  { beat: 168, lane: 1 },
  { beat: 168, lane: 2 },
  { beat: 169.5, lane: 0 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 0 },
  { beat: 172, lane: 0 },
  { beat: 172, lane: 2 },
  { beat: 173.5, lane: 1 },
  { beat: 174, lane: 3, length: 1.25 },
  { beat: 176, lane: 1 },
  { beat: 176, lane: 3 },
  { beat: 177.5, lane: 1 },
  { beat: 178.5, lane: 3 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 1 },
  { beat: 182, lane: 0, length: 1.5 },
  { beat: 182, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (184~195박)
  { beat: 184, lane: 1 },
  { beat: 185.5, lane: 2 },
  { beat: 186.5, lane: 0, length: 1.0 },
  { beat: 188, lane: 1 },
  { beat: 189.5, lane: 3 },
  { beat: 190.5, lane: 1, length: 1.0 },
  { beat: 192, lane: 0, length: 2.5 },
  { beat: 192, lane: 2, length: 2.5 },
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
  return chord.arp[1] || 'A4';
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
        gain: 0.32,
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

export const sunnyBossa = {
  id: 'sunny-bossa',
  title: '햇살 보사노바',
  subtitle: 'Sunny Bossa',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '카페 보사노바',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#fde047',
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
