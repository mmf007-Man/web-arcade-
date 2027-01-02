// 가을의 바이올린 - 바이올린·그랜드피아노·나일론기타·콘트라베이스 실내악 발라드 및 4키 채보 (전면 리뉴얼)

const BPM = 108;
const DURATION_SEC = 105;
const KEY_INSTRUMENT = 'violin';

// 로비 미리듣기 시작 박자 (1절 프리코러스 끝 빌드업 ~ 1차 클라이맥스 하이라이트)
const PREVIEW_START_BEAT = 52;

// 실내악 발라드의 따뜻한 현악 잔향과 깊은 콘트라베이스 울림을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.42,
  lowShelfGainDb: 3.2,
  highShelfGainDb: 1.6,
  compThreshold: -6,
  drumKit: 'orchestra',
  hitSoundStyle: 'soft',
};

// 코드 진행별 구성음 정의 (D 마이너 + 파이널 +2반음 전조 E 마이너 실내악 화성)
const CHORDS = {
  // D 마이너 계열
  Dm9: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'E4'], arp: ['D4', 'F4', 'A4', 'E5'], timpani: 'D2' },
  A7sus4: { bass: 'A2', pad: ['A2', 'D3', 'E3', 'G3'], arp: ['A3', 'D4', 'E4', 'G4'], timpani: 'A2' },
  Bbmaj7: { bass: 'Bb2', pad: ['Bb2', 'D3', 'F3', 'A3'], arp: ['Bb3', 'D4', 'F4', 'A4'], timpani: 'Bb2' },
  Gm7: { bass: 'G2', pad: ['G2', 'Bb2', 'D3', 'F3'], arp: ['G3', 'Bb3', 'D4', 'F4'], timpani: 'G2' },
  A7: { bass: 'A2', pad: ['A2', 'C#3', 'E3', 'G3'], arp: ['A3', 'C#4', 'E4', 'G4'], timpani: 'A2' },
  C6: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'A3'], arp: ['C4', 'E4', 'G4', 'A4'], timpani: 'C2' },
  C7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'Bb3'], arp: ['C4', 'E4', 'G4', 'Bb4'], timpani: 'C2' },
  Fmaj7: { bass: 'F2', pad: ['F2', 'A2', 'C3', 'E3'], arp: ['F3', 'A3', 'C4', 'E4'], timpani: 'F2' },
  Am7: { bass: 'A2', pad: ['A2', 'C3', 'E3', 'G3'], arp: ['A3', 'C4', 'E4', 'G4'], timpani: 'A2' },
  // E 마이너 계열 (파이널 +2반음 전조!)
  Em9: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'F#4'], arp: ['E4', 'G4', 'B4', 'F#5'], timpani: 'E2' },
  B7sus4: { bass: 'B2', pad: ['B2', 'E3', 'F#3', 'A3'], arp: ['B3', 'E4', 'F#4', 'A4'], timpani: 'B2' },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'], timpani: 'C2' },
  Am7_E: { bass: 'A2', pad: ['A2', 'C3', 'E3', 'G3'], arp: ['A3', 'C4', 'E4', 'G4'], timpani: 'A2' },
  B7: { bass: 'B2', pad: ['B2', 'D#3', 'F#3', 'A3'], arp: ['B3', 'D#4', 'F#4', 'A4'], timpani: 'B2' },
  D6: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'B3'], arp: ['D4', 'F#4', 'A4', 'B4'], timpani: 'D2' },
  Bm7: { bass: 'B2', pad: ['B2', 'D3', 'F#3', 'A3'], arp: ['B3', 'D4', 'F#4', 'A4'], timpani: 'B2' },
};

// 마디별 코드 진행 (총 46마디 = 184박, 약 102.2초 + 여운, 마디 내 2박 코드 분할 포함)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 피아노 + 나일론기타 잔잔한 가을 서주
  { bar: 0, chord: 'Dm9', section: 'intro' },
  { bar: 1, chord: 'A7sus4', chord2: 'A7', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 바이올린 애절한 1절 + 2박 코드 분할
  { bar: 2, chord: 'Dm9', section: 'verseA' },
  { bar: 3, chord: 'Bbmaj7', chord2: 'Gm7', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'A7sus4', chord2: 'A7', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 스트링 앙상블 합류와 서정적 호흡
  { bar: 6, chord: 'Dm9', section: 'verseB' },
  { bar: 7, chord: 'C6', section: 'verseB' },
  { bar: 8, chord: 'Bbmaj7', chord2: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'A7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박): 상승 빌드업 + 라이저 + 팀파니 크레셴도 + 55~56박 무음 브레이크
  { bar: 10, chord: 'Gm7', section: 'pre' },
  { bar: 11, chord: 'C7', section: 'pre' },
  { bar: 12, chord: 'Fmaj7', chord2: 'Bbmaj7', section: 'pre' },
  { bar: 13, chord: 'A7', section: 'pre' },
  // 1차 클라이맥스 (마디 14~21, 56~88박): 임팩트+크래시 폭발, 바이올린 고음역 & 팀파니
  { bar: 14, chord: 'Bbmaj7', section: 'climax' },
  { bar: 15, chord: 'C6', section: 'climax' },
  { bar: 16, chord: 'Am7', section: 'climax' },
  { bar: 17, chord: 'Dm9', section: 'climax' },
  { bar: 18, chord: 'Gm7', section: 'climax' },
  { bar: 19, chord: 'A7', section: 'climax' },
  { bar: 20, chord: 'Bbmaj7', chord2: 'Gm7', section: 'climax' },
  { bar: 21, chord: 'A7', section: 'climax' },
  // 브릿지 (마디 22~27, 88~112박): 나일론기타 + 피아노 텅 빈 가을 정적! (스트링·팀파니 제거)
  { bar: 22, chord: 'Dm9', section: 'bridge' },
  { bar: 23, chord: 'C6', section: 'bridge' },
  { bar: 24, chord: 'Bbmaj7', section: 'bridge' },
  { bar: 25, chord: 'Fmaj7', section: 'bridge' },
  { bar: 26, chord: 'Gm7', section: 'bridge' },
  { bar: 27, chord: 'A7sus4', chord2: 'A7', section: 'bridge' },
  // 2절 (마디 28~31, 112~128박): 감성 변주 A
  { bar: 28, chord: 'Dm9', section: 'verse2' },
  { bar: 29, chord: 'Bbmaj7', section: 'verse2' },
  { bar: 30, chord: 'Gm7', section: 'verse2' },
  { bar: 31, chord: 'A7', section: 'verse2' },
  // 파이널 빌드업 (마디 32~35, 128~144박): 라이저 + 팀파니 크레셴도 롤 + 143~144박 정적 브레이크
  { bar: 32, chord: 'Gm7', section: 'finalBuild' },
  { bar: 33, chord: 'C7', section: 'finalBuild' },
  { bar: 34, chord: 'Fmaj7', chord2: 'Bm7', section: 'finalBuild' },
  { bar: 35, chord: 'B7sus4', chord2: 'B7', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 36~43, 144~176박): Dm -> Em (+2반음 전조!) 감정 폭발 대단원
  { bar: 36, chord: 'Cmaj7', section: 'finalClimax' },
  { bar: 37, chord: 'D6', section: 'finalClimax' },
  { bar: 38, chord: 'Bm7', section: 'finalClimax' },
  { bar: 39, chord: 'Em9', section: 'finalClimax' },
  { bar: 40, chord: 'Am7_E', section: 'finalClimax' },
  { bar: 41, chord: 'B7', section: 'finalClimax' },
  { bar: 42, chord: 'Cmaj7', chord2: 'Am7_E', section: 'finalClimax' },
  { bar: 43, chord: 'B7', section: 'finalClimax' },
  // 아웃트로 & 엔딩 (마디 44~45, 176~184박): E단조 낙엽이 잦아드는 여운 마무리
  { bar: 44, chord: 'Am7_E', chord2: 'B7', section: 'outro' },
  { bar: 45, chord: 'Em9', section: 'ending' },
];

// 섹션별 메인 멜로디 (nylonGuitar, epiano, violin 전환 + 스타카토/레가토 대비)
const MELODY_EVENTS = [
  // 인트로 (0~8박): 나일론기타 + 피아노 잔잔한 서주
  { beat: 0, duration: 1.2, note: 'A3', instrument: 'nylonGuitar', gain: 0.23 },
  { beat: 1.5, duration: 0.8, note: 'F4', instrument: 'nylonGuitar', gain: 0.24 },
  { beat: 2.5, duration: 1.3, note: 'E4', instrument: 'epiano', gain: 0.24 },
  { beat: 4, duration: 0.9, note: 'A3', instrument: 'epiano', gain: 0.25 },
  { beat: 5, duration: 0.9, note: 'C#4', instrument: 'epiano', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'D4', instrument: 'violin', gain: 0.28 },

  // 1절 A 파트 (8~24박): 바이올린 애절한 서정 선율 (스타카토 0.4박 + 레가토 1.4박 대비)
  { beat: 8, duration: 1.4, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 9.5, duration: 0.4, note: 'E4', instrument: 'violin', gain: 0.27 },
  { beat: 10, duration: 0.8, note: 'D4', instrument: 'violin', gain: 0.28 },
  { beat: 11, duration: 0.8, note: 'A3', instrument: 'violin', gain: 0.27 },
  { beat: 12, duration: 1.3, note: 'Bb3', instrument: 'violin', gain: 0.28 },
  { beat: 13.5, duration: 0.4, note: 'D4', instrument: 'violin', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'F4', instrument: 'violin', gain: 0.3 },
  { beat: 16, duration: 1.0, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 17, duration: 0.4, note: 'F4', instrument: 'violin', gain: 0.28 },
  { beat: 17.5, duration: 0.4, note: 'E4', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.28 },
  { beat: 19, duration: 0.9, note: 'Bb3', instrument: 'violin', gain: 0.27 },
  { beat: 20, duration: 1.3, note: 'C#4', instrument: 'violin', gain: 0.28 },
  { beat: 21.5, duration: 0.4, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 22, duration: 1.5, note: 'A3', instrument: 'violin', gain: 0.29 },

  // 1절 B 파트 (24~40박): 흐르는 8분음표와 도약
  { beat: 24, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 25, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.28 },
  { beat: 25.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 26, duration: 1.2, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 27.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.28 },
  { beat: 28, duration: 1.0, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 29, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 32, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 33, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 33.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.28 },
  { beat: 34, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.28 },
  { beat: 35, duration: 0.9, note: 'Bb3', instrument: 'violin', gain: 0.27 },
  { beat: 36, duration: 1.2, note: 'C#4', instrument: 'violin', gain: 0.29 },
  { beat: 37.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.31 },

  // 1절 프리코러스 (40~55박): 상승 + 55~56박 무음 브레이크!
  { beat: 40, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 41, duration: 0.9, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 42, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 43, duration: 0.9, note: 'Bb3', instrument: 'violin', gain: 0.28 },
  { beat: 44, duration: 1.2, note: 'C4', instrument: 'violin', gain: 0.29 },
  { beat: 45.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 46, duration: 1.5, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 48, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 49, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 49.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 50, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 51, duration: 0.9, note: 'C4', instrument: 'violin', gain: 0.28 },
  { beat: 52, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 53, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 54, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 54.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.34 },

  // 1차 클라이맥스 (56~88박): 바이올린 고음역 & 팀파니 울림
  { beat: 56, duration: 1.2, note: 'Bb4', instrument: 'violin', gain: 0.34 },
  { beat: 56, duration: 1.2, note: 'F4', instrument: 'epiano', gain: 0.29 },
  { beat: 57.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 58, duration: 0.9, note: 'F4', instrument: 'violin', gain: 0.31 },
  { beat: 59, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 60, duration: 1.2, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 61.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 62, duration: 1.5, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 64, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 65, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 65.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 66, duration: 0.9, note: 'C4', instrument: 'violin', gain: 0.29 },
  { beat: 67, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 68, duration: 1.2, note: 'F4', instrument: 'violin', gain: 0.31 },
  { beat: 69.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 70, duration: 1.5, note: 'D4', instrument: 'violin', gain: 0.31 },
  { beat: 72, duration: 1.2, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 72, duration: 1.2, note: 'D4', instrument: 'epiano', gain: 0.29 },
  { beat: 73.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 74, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 75, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 76, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 77, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 77.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 78, duration: 1.5, note: 'C#5', instrument: 'violin', gain: 0.34 },
  { beat: 80, duration: 1.2, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 81.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.31 },
  { beat: 82, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 83, duration: 0.9, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 84, duration: 1.2, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 85.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 86, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.31 },

  // 브릿지 (88~112박): 나일론기타 + 피아노 텅 빈 가을 정적!
  { beat: 88, duration: 1.6, note: 'D4', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 90, duration: 1.0, note: 'F4', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 91, duration: 0.9, note: 'E4', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 92, duration: 1.6, note: 'E4', instrument: 'epiano', gain: 0.27 },
  { beat: 94, duration: 1.6, note: 'G4', instrument: 'epiano', gain: 0.28 },
  { beat: 96, duration: 1.2, note: 'F4', instrument: 'nylonGuitar', gain: 0.27 },
  { beat: 97.5, duration: 0.5, note: 'D4', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 98, duration: 1.6, note: 'A3', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 100, duration: 0.9, note: 'C4', instrument: 'epiano', gain: 0.27 },
  { beat: 101, duration: 0.9, note: 'E4', instrument: 'epiano', gain: 0.28 },
  { beat: 102, duration: 1.6, note: 'F4', instrument: 'epiano', gain: 0.28 },
  { beat: 104, duration: 1.2, note: 'G4', instrument: 'violin', gain: 0.28 },
  { beat: 105.5, duration: 0.5, note: 'F4', instrument: 'violin', gain: 0.27 },
  { beat: 106, duration: 1.6, note: 'D4', instrument: 'violin', gain: 0.27 },
  { beat: 108, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.28 },
  { beat: 109, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.28 },
  { beat: 110, duration: 1.6, note: 'E4', instrument: 'violin', gain: 0.29 },

  // 2절 (112~128박): 감성 변주 A
  { beat: 112, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 113, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: 113.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 114, duration: 0.9, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 115, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 116, duration: 1.2, note: 'F4', instrument: 'violin', gain: 0.3 },
  { beat: 117.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 118, duration: 1.5, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 120, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 121, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 121.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 122, duration: 0.9, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 123, duration: 0.9, note: 'Bb3', instrument: 'violin', gain: 0.28 },
  { beat: 124, duration: 1.2, note: 'C#4', instrument: 'violin', gain: 0.3 },
  { beat: 125.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 126, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.32 },

  // 파이널 빌드업 (128~143박): 팀파니 크레셴도 + 143~144박 정적 브레이크!
  { beat: 128, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 129, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 130, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 131, duration: 0.9, note: 'F4', instrument: 'violin', gain: 0.29 },
  { beat: 132, duration: 1.2, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 133.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 134, duration: 1.5, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 136, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 137, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 137.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 138, duration: 0.9, note: 'F#4', instrument: 'violin', gain: 0.31 },
  { beat: 139, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 140, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 141, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 142, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.34 },
  { beat: 142.5, duration: 0.45, note: 'D#5', instrument: 'violin', gain: 0.35 },

  // 파이널 클라이막스 (144~176박): Dm -> Em (+2반음 전조!) 바이올린 고음역+스트링+그랜드피아노 감정 폭발
  { beat: 144, duration: 1.2, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 144, duration: 1.2, note: 'B4', instrument: 'epiano', gain: 0.32 },
  { beat: 145.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 146, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 147, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 148, duration: 1.2, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 149.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.34 },
  { beat: 150, duration: 1.5, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 152, duration: 1.2, note: 'F#5', instrument: 'violin', gain: 0.36 },
  { beat: 152, duration: 1.2, note: 'B4', instrument: 'epiano', gain: 0.32 },
  { beat: 153.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 154, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 155, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 156, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 157, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.34 },
  { beat: 158, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 160, duration: 1.2, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 160, duration: 1.2, note: 'A4', instrument: 'epiano', gain: 0.32 },
  { beat: 161.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 162, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 163, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 164, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.34 },
  { beat: 165, duration: 0.45, note: 'D#5', instrument: 'violin', gain: 0.34 },
  { beat: 165.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.35 },
  { beat: 166, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.37 },
  { beat: 168, duration: 1.2, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 168, duration: 1.2, note: 'B4', instrument: 'epiano', gain: 0.32 },
  { beat: 169.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 170, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 171, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 172, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 173, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 174, duration: 1.5, note: 'F#4', instrument: 'violin', gain: 0.33 },
  { beat: 174, duration: 1.5, note: 'B4', instrument: 'epiano', gain: 0.31 },

  // 아웃트로 & 엔딩 (176~184박): E단조 낙엽이 잦아드는 여운 마무리
  { beat: 176, duration: 1.2, note: 'E4', instrument: 'violin', gain: 0.27 },
  { beat: 177.5, duration: 0.5, note: 'C4', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 178, duration: 1.5, note: 'B3', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 180, duration: 3.2, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 180, duration: 3.2, note: 'B3', instrument: 'epiano', gain: 0.25 },
];

// 반주(그랜드피아노, 나일론기타, 스트링 앙상블, 콘트라베이스, 팀파니, 라이저/임팩트/크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 1절 프리코러스 라이저 (52~55박, 55~56박 무음 브레이크!)
  events.push({ beat: 52, duration: 3.0, note: null, instrument: 'riser', gain: 0.27 });
  // 1차 클라이맥스 폭발
  events.push({ beat: 56, duration: 2.6, note: null, instrument: 'crash', gain: 0.34 });
  events.push({ beat: 56, duration: 1.8, note: null, instrument: 'impact', gain: 0.44 });

  // 파이널 빌드업 라이저 (140~143박, 143~144박 정적 브레이크!)
  events.push({ beat: 140, duration: 3.0, note: null, instrument: 'riser', gain: 0.34 });
  // 파이널 E단조 전조 감정 대폭발!
  events.push({ beat: 144, duration: 3.2, note: null, instrument: 'crash', gain: 0.44 });
  events.push({ beat: 144, duration: 2.2, note: null, instrument: 'impact', gain: 0.52 });
  events.push({ beat: 160, duration: 2.8, note: null, instrument: 'crash', gain: 0.38 });
  events.push({ beat: 180, duration: 2.8, note: null, instrument: 'crash', gain: 0.26 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const chord2 = item.chord2 ? CHORDS[item.chord2] : null;
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isPre = item.section === 'pre';
    const isClimax = item.section === 'climax';
    const isBridge = item.section === 'bridge';
    const isFinalBuild = item.section === 'finalBuild';
    const isFinalClimax = item.section === 'finalClimax';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 13 || item.bar === 35;

    // 1. 그랜드피아노 코드 반주 (마디 내 2박 코드 분할 지원)
    const epGain = isFinalClimax ? 0.135 : isClimax ? 0.12 : isBridge ? 0.1 : 0.09;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 1.95,
        note: padNote,
        instrument: 'epiano',
        gain: epGain,
      });
    }
    if (!isEnding && !isBreakBar) {
      const secondChord = chord2 || chord;
      for (const padNote of secondChord.pad) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: padNote,
          instrument: 'epiano',
          gain: epGain * 0.88,
        });
      }
    }

    // 2. 나일론기타(nylonGuitar) 서정적 아르페지오 (인트로·브릿지·벌스에서 따뜻한 질감)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.5,
          duration: 2.2,
          note: arpNote,
          instrument: 'nylonGuitar',
          gain: 0.14,
        });
      });
    } else if (isIntro || isOutro) {
      for (let step = 0; step < 4; step += 1) {
        const activeChord = chord2 && step >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + step,
          duration: 0.95,
          note: activeChord.arp[step % activeChord.arp.length],
          instrument: 'nylonGuitar',
          gain: 0.14,
        });
      }
    } else {
      for (let step = 0; step < 8; step += 1) {
        const off = step * 0.5;
        if (isBreakBar && off >= 3.0) {
          continue;
        }
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        const arpIndex = step < 4 ? step : 7 - step;
        events.push({
          beat: startBeat + off,
          duration: 0.55,
          note: activeChord.arp[arpIndex],
          instrument: 'nylonGuitar',
          gain: isBridge ? 0.15 : isFinalClimax ? 0.13 : 0.115,
        });
      }
    }

    // 3. 현악 앙상블 패드(strings) — 인트로·1절A·브릿지 제외하여 극적 대비!
    if (!isIntro && !isVerseA && !isBridge) {
      const stringGain = isFinalClimax ? 0.17 : isClimax ? 0.145 : isPre || isFinalBuild ? 0.115 : 0.095;
      const emitStrings = (c, b, dur) => {
        const noteSet = new Set([c.pad[1], c.pad[2], c.pad[3]]);
        if (isFinalClimax) {
          noteSet.add(c.arp[2]);
          noteSet.add(c.arp[3]);
        }
        for (const strNote of noteSet) {
          events.push({ beat: b, duration: dur, note: strNote, instrument: 'strings', gain: stringGain });
        }
      };
      if (chord2) {
        emitStrings(chord, startBeat, 1.9);
        emitStrings(chord2, startBeat + 2, isBreakBar ? 1.0 : 1.9);
      } else {
        emitStrings(chord, startBeat, isBreakBar ? 2.9 : isEnding ? 3.8 : 3.75);
      }
      // 파이널 클라이막스 바이올린 저옥타브/고옥타브 화음 보강
      if (isFinalClimax && item.bar % 2 === 0) {
        events.push({ beat: startBeat, duration: 1.9, note: chord.arp[3], instrument: 'violin', gain: 0.16 });
      }
    }

    // 4. 콘트라베이스(acousticBass) 깊은 실내악 저음 (인트로·브릿지 제외)
    if (!isIntro && !isBridge) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 1.9,
        note: chord.bass,
        instrument: 'acousticBass',
        gain: isFinalClimax ? 0.36 : isClimax ? 0.33 : 0.25,
      });
      if (!isEnding && !isBreakBar) {
        const secondChord = chord2 || chord;
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: secondChord.bass,
          instrument: 'acousticBass',
          gain: isFinalClimax ? 0.32 : isClimax ? 0.29 : 0.22,
        });
      }
    }

    // 5. 팀파니(drum): 빌드업 크레셴도 롤 -> 무음 브레이크, 클라이맥스 웅장한 울림
    if (isBreakBar) {
      const rollOffsets = [0, 0.5, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75];
      rollOffsets.forEach((off, i) => {
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + off,
          duration: 0.35,
          note: activeChord.timpani,
          instrument: 'drum',
          gain: 0.22 + i * 0.036,
        });
      });
      continue;
    }

    if (isFinalClimax) {
      events.push({ beat: startBeat, duration: 0.95, note: chord.timpani, instrument: 'drum', gain: 0.44 });
      events.push({ beat: startBeat + 2, duration: 0.7, note: (chord2 || chord).timpani, instrument: 'drum', gain: 0.3 });
      events.push({ beat: startBeat + 3.5, duration: 0.5, note: (chord2 || chord).timpani, instrument: 'drum', gain: 0.24 });
    } else if (isClimax) {
      events.push({ beat: startBeat, duration: 0.9, note: chord.timpani, instrument: 'drum', gain: 0.38 });
      events.push({ beat: startBeat + 2.5, duration: 0.65, note: (chord2 || chord).timpani, instrument: 'drum', gain: 0.26 });
    } else if (isEnding) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.timpani, instrument: 'drum', gain: 0.32 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 182개 노트, Lv.2, 서정적 스타카토/레가토 대비, Dm->Em 전조 감정 폭발 동시타, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // 1절 A 파트 (8~24박): 스타카토/레가토 대비
  { beat: 8, lane: 0, length: 1.0 },
  { beat: 9.5, lane: 1 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 2 },
  { beat: 13.5, lane: 0 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 0 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 1 },
  { beat: 21.5, lane: 2 },
  { beat: 22, lane: 0, length: 1.5 },

  // 1절 B 파트 (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 3 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 27.5, lane: 1 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 1, length: 1.5 },
  { beat: 32, lane: 0 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0 },
  { beat: 35, lane: 2 },
  { beat: 36, lane: 3 },
  { beat: 37.5, lane: 2 },
  { beat: 38, lane: 0, length: 1.5 },

  // 1절 프리코러스 (40~55박): 상승 + 55~56박 무음 브레이크
  { beat: 40, lane: 1 },
  { beat: 41, lane: 3 },
  { beat: 42, lane: 1 },
  { beat: 43, lane: 0 },
  { beat: 44, lane: 2 },
  { beat: 45.5, lane: 3 },
  { beat: 46, lane: 2, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 49.5, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 3 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 0 },
  { beat: 54.5, lane: 1 },

  // 1차 클라이맥스 (56~88박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 2 },
  { beat: 57.5, lane: 1 },
  { beat: 58, lane: 3 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 0 },
  { beat: 61.5, lane: 1 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 0 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 3, length: 1.5 },
  { beat: 72, lane: 1 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 0 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 0 },
  { beat: 78, lane: 2, length: 1.5 },
  { beat: 80, lane: 3 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 83, lane: 2 },
  { beat: 84, lane: 3 },
  { beat: 85.5, lane: 1 },
  { beat: 86, lane: 0, length: 1.5 },

  // 브릿지 (88~112박): 나일론기타+피아노 텅 빈 정적
  { beat: 88, lane: 1, length: 1.5 },
  { beat: 90, lane: 3 },
  { beat: 91, lane: 2 },
  { beat: 92, lane: 2, length: 1.5 },
  { beat: 94, lane: 0, length: 1.5 },
  { beat: 96, lane: 1 },
  { beat: 97.5, lane: 0 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 3 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 0, length: 1.5 },
  { beat: 104, lane: 1 },
  { beat: 105.5, lane: 3 },
  { beat: 106, lane: 1, length: 1.5 },
  { beat: 108, lane: 2 },
  { beat: 109, lane: 0 },
  { beat: 110, lane: 1, length: 1.5 },

  // 2절 (112~128박): 감성 변주
  { beat: 112, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 113.5, lane: 1 },
  { beat: 114, lane: 0 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 0 },
  { beat: 117.5, lane: 1 },
  { beat: 118, lane: 2, length: 1.5 },
  { beat: 120, lane: 0 },
  { beat: 121, lane: 1 },
  { beat: 121.5, lane: 3 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 3 },
  { beat: 126, lane: 1, length: 1.5 },

  // 파이널 빌드업 (128~143박): 팀파니 크레셴도 + 143~144박 정적 브레이크
  { beat: 128, lane: 2 },
  { beat: 129, lane: 0 },
  { beat: 130, lane: 1 },
  { beat: 131, lane: 3 },
  { beat: 132, lane: 2 },
  { beat: 133.5, lane: 3 },
  { beat: 134, lane: 2, length: 1.5 },
  { beat: 136, lane: 0 },
  { beat: 137, lane: 1 },
  { beat: 137.5, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 1 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 3 },
  { beat: 142.5, lane: 1 },

  // 파이널 클라이막스 (144~176박): Dm->Em 전조 감정 폭발, 동시타·고음역 밀도 상승
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 145.5, lane: 2 },
  { beat: 146, lane: 1 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149.5, lane: 0 },
  { beat: 150, lane: 2, length: 1.5 },
  { beat: 152, lane: 0 },
  { beat: 152, lane: 2 },
  { beat: 153.5, lane: 1 },
  { beat: 154, lane: 3 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 1 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 0, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 3 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 3 },
  { beat: 165, lane: 1 },
  { beat: 165.5, lane: 2 },
  { beat: 166, lane: 3, length: 1.5 },
  { beat: 168, lane: 0 },
  { beat: 168, lane: 1 },
  { beat: 169.5, lane: 0 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 3 },
  { beat: 172, lane: 2 },
  { beat: 173, lane: 1 },
  { beat: 174, lane: 2, length: 1.5 },
  { beat: 174, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (176~183박)
  { beat: 176, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0, length: 1.5 },
  { beat: 180, lane: 1, length: 3.0 },
  { beat: 180, lane: 2, length: 3.0 },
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
  return chord.arp[1] || 'F4';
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
        durationBeat: isHold ? note.length : 0.8,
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

export const autumnViolin = {
  id: 'autumn-violin',
  title: '가을의 바이올린',
  subtitle: 'Autumn Violin',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '실내악 발라드',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#fdba74',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
