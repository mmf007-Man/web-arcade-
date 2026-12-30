// 별빛 캐롤 - 첼레스타·비브라폰·성가대·파이프오르간이 어우러진 크리스마스 캐롤 및 4키 쉬움 채보 (전면 리뉴얼)

const BPM = 112;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'bell';

// 로비 미리듣기 시작 박자 (1절 프리코러스 빌드업 끝 ~ 1코러스 하이라이트)
const PREVIEW_START_BEAT = 52;

// 성탄 종소리와 성가대·오르간 울림을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.44,
  lowShelfGainDb: 3.0,
  highShelfGainDb: 2.5,
  compThreshold: -6,
};

// 코드 진행별 구성음 정의 (F 메이저 + 파이널 +2반음 전조 G 메이저)
const CHORDS = {
  // F 메이저 계열
  F: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'F4'], arp: ['F4', 'A4', 'C5', 'F5'] },
  C: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'C4'], arp: ['C4', 'E4', 'G4', 'C5'] },
  C7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'Bb3'], arp: ['C4', 'E4', 'G4', 'Bb4'] },
  Dm7: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Bb: { bass: 'Bb1', pad: ['Bb2', 'D3', 'F3', 'Bb3'], arp: ['Bb3', 'D4', 'F4', 'Bb4'] },
  Gm7: { bass: 'G2', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] },
  // G 메이저 계열 (파이널 +2반음 전조)
  G: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5'] },
  D: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'D4'], arp: ['D4', 'F#4', 'A4', 'D5'] },
  D7: { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'C4'], arp: ['D4', 'F#4', 'A4', 'C5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'F#4', 'A4'], arp: ['B4', 'D5', 'F#5', 'A5'] },
  C_G: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'C4'], arp: ['C4', 'E4', 'G4', 'C5'] },
  Am7_G: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
};

// 마디별 코드 진행 (총 48마디 = 192박, 약 102.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 미니멀 오르골 첼레스타 독주
  { bar: 0, chord: 'F', section: 'intro' },
  { bar: 1, chord: 'C7', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 경쾌한 점음표 캐롤 바운스 (피아노 + 징글벨 셰이커)
  { bar: 2, chord: 'F', section: 'verseA' },
  { bar: 3, chord: 'Dm7', section: 'verseA' },
  { bar: 4, chord: 'Bb', chord2: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'C7', section: 'verseA' },
  // 1절 B 파트 (마디 6~9, 24~40박): 비브라폰 합류와 따뜻한 스킵 그루브
  { bar: 6, chord: 'F', section: 'verseB' },
  { bar: 7, chord: 'Am7', section: 'verseB' },
  { bar: 8, chord: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'C7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박): 설레는 상승 + 라이저 + 팀파니 롤 + 55~56박 무음 브레이크
  { bar: 10, chord: 'Bb', section: 'pre' },
  { bar: 11, chord: 'C', section: 'pre' },
  { bar: 12, chord: 'Am7', section: 'pre' },
  { bar: 13, chord: 'Dm7', chord2: 'C7', section: 'pre' },
  // 1코러스 (마디 14~21, 56~88박): 크래시 폭발, 첼레스타+성가대+스트링 축제
  { bar: 14, chord: 'F', section: 'chorus' },
  { bar: 15, chord: 'C', section: 'chorus' },
  { bar: 16, chord: 'Dm7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  { bar: 18, chord: 'Bb', section: 'chorus' },
  { bar: 19, chord: 'F', section: 'chorus' },
  { bar: 20, chord: 'Gm7', section: 'chorus' },
  { bar: 21, chord: 'C7', section: 'chorus' },
  // 브릿지 (마디 22~25, 88~104박): 드럼·베이스 제거, 성가대(choir)+피아노 경건한 정적
  { bar: 22, chord: 'F', section: 'bridge' },
  { bar: 23, chord: 'Dm7', section: 'bridge' },
  { bar: 24, chord: 'Bb', section: 'bridge' },
  { bar: 25, chord: 'C7', section: 'bridge' },
  // 2절 (마디 26~33, 104~136박): 비브라폰·피아노 경쾌한 왈츠·스킵 변주
  { bar: 26, chord: 'F', section: 'verse2A' },
  { bar: 27, chord: 'C', section: 'verse2A' },
  { bar: 28, chord: 'Dm7', section: 'verse2A' },
  { bar: 29, chord: 'Bb', section: 'verse2A' },
  { bar: 30, chord: 'F', section: 'verse2B' },
  { bar: 31, chord: 'Am7', section: 'verse2B' },
  { bar: 32, chord: 'Gm7', section: 'verse2B' },
  { bar: 33, chord: 'C7', section: 'verse2B' },
  // 파이널 빌드업 (마디 34~37, 136~152박): 라이저 + 팀파니 가속 롤 + 151~152박 정적 브레이크
  { bar: 34, chord: 'Bb', section: 'pre2' },
  { bar: 35, chord: 'C', section: 'pre2' },
  { bar: 36, chord: 'Dm7', section: 'pre2' },
  { bar: 37, chord: 'C7', chord2: 'D7', section: 'pre2' },
  // 파이널 클라이막스 (마디 38~45, 152~184박): F -> G (+2반음 전조!) 파이프오르간+성가대+비브라폰 대합창
  { bar: 38, chord: 'G', section: 'finalChorus' },
  { bar: 39, chord: 'D', section: 'finalChorus' },
  { bar: 40, chord: 'Em7', section: 'finalChorus' },
  { bar: 41, chord: 'Bm7', section: 'finalChorus' },
  { bar: 42, chord: 'C_G', section: 'finalChorus' },
  { bar: 43, chord: 'G', section: 'finalChorus' },
  { bar: 44, chord: 'Am7_G', section: 'finalChorus' },
  { bar: 45, chord: 'D7', section: 'finalChorus' },
  // 피날레 엔딩 (마디 46~47, 184~192박): G장조 포근한 눈빛 오르골 마무리
  { bar: 46, chord: 'C_G', chord2: 'D7', section: 'outro' },
  { bar: 47, chord: 'G', section: 'ending' },
];

// 섹션별 메인 멜로디 (bell, epiano, vibraphone, choir 전환)
const MELODY_EVENTS = [
  // 인트로 (0~8박): 미니멀 오르골 첼레스타
  { beat: 0, duration: 0.6, note: 'C5', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.5, note: 'F5', instrument: 'bell', gain: 0.21 },
  { beat: 1.5, duration: 0.8, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 2.5, duration: 1.2, note: 'F5', instrument: 'bell', gain: 0.22 },
  { beat: 4, duration: 1.2, note: 'E5', instrument: 'bell', gain: 0.24 },
  { beat: 5.5, duration: 0.8, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 6.5, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.27 },

  // 1절 A 파트 (8~24박): 경쾌한 피아노 점음표 바운스
  { beat: 8, duration: 1.2, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 9.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 10, duration: 1.0, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 11, duration: 0.8, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 12, duration: 1.2, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 13.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 14, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.29 },
  { beat: 16, duration: 1.2, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 19, duration: 0.9, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 20, duration: 1.2, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 21.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },

  // 1절 B 파트 (24~40박): 따뜻한 비브라폰 스킵 리듬
  { beat: 24, duration: 0.9, note: 'F5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 25, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 25.5, duration: 1.2, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 27, duration: 0.8, note: 'C6', instrument: 'vibraphone', gain: 0.31 },
  { beat: 28, duration: 1.2, note: 'A5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 29.5, duration: 0.5, note: 'G5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'E5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 32, duration: 0.9, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 33.5, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 34, duration: 0.9, note: 'Bb5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 35, duration: 0.8, note: 'A5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 36, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 37.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.29 },

  // 1절 프리코러스 (40~55박): 상승 + 55~56박 무음 브레이크!
  { beat: 40, duration: 1.2, note: 'F5', instrument: 'bell', gain: 0.29 },
  { beat: 41.5, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.29 },
  { beat: 42, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.31 },
  { beat: 44, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 45.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 46, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 48, duration: 0.9, note: 'E5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 49, duration: 0.9, note: 'G5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 50, duration: 0.9, note: 'A5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 51, duration: 0.9, note: 'C6', instrument: 'vibraphone', gain: 0.31 },
  { beat: 52, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 53, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.32 },
  { beat: 54, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 54.5, duration: 0.5, note: 'D6', instrument: 'bell', gain: 0.34 },

  // 1코러스 (56~88박): 첼레스타 + 비브라폰 + 성가대 크리스마스 후크
  { beat: 56, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 56, duration: 1.2, note: 'A5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 57.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 58, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.3 },
  { beat: 59, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 60, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 61.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 64, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.3 },
  { beat: 65, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 66, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 67, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 68, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 69.5, duration: 0.5, note: 'F5', instrument: 'bell', gain: 0.29 },
  { beat: 70, duration: 1.5, note: 'E5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 72, duration: 1.2, note: 'D6', instrument: 'bell', gain: 0.33 },
  { beat: 72, duration: 1.2, note: 'F5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 73.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 74, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.3 },
  { beat: 75, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 76, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 77.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'F5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 80, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 81.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 82, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.31 },
  { beat: 83, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 84, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 85, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 86, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.33 },

  // 브릿지 (88~104박): 성가대(choir) + 피아노(epiano) 경건한 크리스마스 밤의 정적
  { beat: 88, duration: 1.8, note: 'A5', instrument: 'choir', gain: 0.27 },
  { beat: 90, duration: 1.6, note: 'F5', instrument: 'choir', gain: 0.26 },
  { beat: 92, duration: 1.2, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 93.5, duration: 0.8, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 94.5, duration: 1.2, note: 'A5', instrument: 'choir', gain: 0.27 },
  { beat: 96, duration: 1.8, note: 'Bb5', instrument: 'choir', gain: 0.28 },
  { beat: 98, duration: 1.6, note: 'D6', instrument: 'choir', gain: 0.28 },
  { beat: 100, duration: 1.0, note: 'C6', instrument: 'epiano', gain: 0.27 },
  { beat: 101, duration: 0.9, note: 'Bb5', instrument: 'epiano', gain: 0.26 },
  { beat: 102, duration: 1.6, note: 'G5', instrument: 'bell', gain: 0.28 },

  // 2절 (104~136박): 비브라폰 + 피아노 경쾌한 스킵 변주
  { beat: 104, duration: 1.2, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 105.5, duration: 0.5, note: 'C6', instrument: 'vibraphone', gain: 0.31 },
  { beat: 106, duration: 1.5, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 108, duration: 0.9, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 109.5, duration: 0.5, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 110, duration: 0.9, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 111, duration: 0.9, note: 'E5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 112, duration: 1.2, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 113.5, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 114, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 116, duration: 1.2, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 117.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 118, duration: 1.5, note: 'Bb5', instrument: 'vibraphone', gain: 0.31 },
  { beat: 120, duration: 0.9, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 121.5, duration: 0.5, note: 'Bb5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 122, duration: 0.9, note: 'C6', instrument: 'vibraphone', gain: 0.32 },
  { beat: 123, duration: 0.9, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 124, duration: 1.2, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 125.5, duration: 0.5, note: 'E5', instrument: 'vibraphone', gain: 0.28 },
  { beat: 126, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 128, duration: 0.9, note: 'Bb5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 129, duration: 0.9, note: 'A5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 130, duration: 0.9, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 131, duration: 0.9, note: 'F5', instrument: 'vibraphone', gain: 0.29 },
  { beat: 132, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 133.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 134, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.32 },

  // 파이널 빌드업 (136~151박): 팀파니 가속 + 151~152박 정적 브레이크!
  { beat: 136, duration: 1.2, note: 'Bb5', instrument: 'bell', gain: 0.3 },
  { beat: 137.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 138, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 140, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 141.5, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.3 },
  { beat: 142, duration: 1.5, note: 'G5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 144, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 145, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.32 },
  { beat: 146, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 147, duration: 0.9, note: 'D6', instrument: 'bell', gain: 0.34 },
  { beat: 148, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 149, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 150, duration: 0.5, note: 'D6', instrument: 'bell', gain: 0.34 },
  { beat: 150.5, duration: 0.5, note: 'E6', instrument: 'bell', gain: 0.35 },

  // 파이널 클라이막스 (152~184박): F -> G (+2반음 전조!) 파이프오르간+성가대+비브라폰+첼레스타 대합창
  { beat: 152, duration: 1.2, note: 'D6', instrument: 'bell', gain: 0.35 },
  { beat: 152, duration: 1.2, note: 'B5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 153.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 154, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.31 },
  { beat: 155, duration: 0.9, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 156, duration: 1.2, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 157.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 158, duration: 1.5, note: 'D6', instrument: 'vibraphone', gain: 0.34 },
  { beat: 160, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.32 },
  { beat: 160, duration: 0.9, note: 'B5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 161, duration: 0.9, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 162, duration: 0.9, note: 'D6', instrument: 'bell', gain: 0.35 },
  { beat: 163, duration: 0.9, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 164, duration: 1.2, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 165.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'F#5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 168, duration: 1.2, note: 'E6', instrument: 'bell', gain: 0.36 },
  { beat: 168, duration: 1.2, note: 'G5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 169.5, duration: 0.5, note: 'D6', instrument: 'bell', gain: 0.34 },
  { beat: 170, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 171, duration: 0.9, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 172, duration: 1.2, note: 'D6', instrument: 'bell', gain: 0.35 },
  { beat: 173.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 174, duration: 1.5, note: 'G5', instrument: 'vibraphone', gain: 0.33 },
  { beat: 176, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 176, duration: 0.9, note: 'C6', instrument: 'vibraphone', gain: 0.31 },
  { beat: 177.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.33 },
  { beat: 178, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.34 },
  { beat: 179, duration: 0.9, note: 'E6', instrument: 'bell', gain: 0.35 },
  { beat: 180, duration: 0.9, note: 'D6', instrument: 'bell', gain: 0.34 },
  { beat: 181, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.33 },
  { beat: 182, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.36 },
  { beat: 182, duration: 1.5, note: 'A5', instrument: 'vibraphone', gain: 0.31 },

  // 피날레 엔딩 (184~192박): G장조 포근한 눈빛 여운
  { beat: 184, duration: 1.2, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 185.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.27 },
  { beat: 186, duration: 1.5, note: 'A5', instrument: 'vibraphone', gain: 0.27 },
  { beat: 188, duration: 2.4, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 188, duration: 2.6, note: 'D6', instrument: 'bell', gain: 0.33 },
  { beat: 188.5, duration: 2.8, note: 'B5', instrument: 'bell', gain: 0.19 },
  { beat: 189, duration: 2.6, note: 'G6', instrument: 'bell', gain: 0.17 },
  { beat: 190, duration: 2.0, note: 'D6', instrument: 'bell', gain: 0.14 },
];

// 반주(파이프오르간, 성가대, 스트링, 피아노, 비브라폰, 징글벨 셰이커, 팀파니, 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 1절 프리코러스 끝 라이저 (52~55박, 55~56박 무음 브레이크!)
  events.push({ beat: 52, duration: 3.0, note: null, instrument: 'riser', gain: 0.25 });
  // 1코러스 폭발 크래시
  events.push({ beat: 56, duration: 2.6, note: null, instrument: 'crash', gain: 0.34 });
  events.push({ beat: 72, duration: 2.2, note: null, instrument: 'crash', gain: 0.28 });

  // 파이널 빌드업 라이저 (148~151박, 151~152박 정적 브레이크!)
  events.push({ beat: 148, duration: 3.0, note: null, instrument: 'riser', gain: 0.32 });
  // 파이널 +2반음 전조 대폭발 크래시 + 임팩트
  events.push({ beat: 152, duration: 3.2, note: null, instrument: 'crash', gain: 0.42 });
  events.push({ beat: 152, duration: 2.0, note: null, instrument: 'impact', gain: 0.44 });
  events.push({ beat: 168, duration: 2.8, note: null, instrument: 'crash', gain: 0.36 });
  events.push({ beat: 188, duration: 2.8, note: null, instrument: 'crash', gain: 0.26 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const chord2 = item.chord2 ? CHORDS[item.chord2] : null;
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isBridge = item.section === 'bridge';
    const isVerse2 = item.section === 'verse2A' || item.section === 'verse2B';
    const isPre = item.section === 'pre' || item.section === 'pre2';
    const isPre2 = item.section === 'pre2';
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 13 || item.bar === 37;

    // 1. 스트링 합주 (인트로·1절A·브릿지 제외하여 다이나믹 대비)
    if (!isIntro && !isVerseA && !isBridge) {
      const stringGain = isFinalChorus
        ? 0.145
        : isChorus
          ? 0.12
          : isPre2
            ? 0.11
            : isPre
              ? 0.095
              : isVerse2
                ? 0.085
                : 0.075;
      if (chord2) {
        for (const padNote of chord.pad) {
          events.push({ beat: startBeat, duration: 1.9, note: padNote, instrument: 'strings', gain: stringGain });
        }
        for (const padNote of chord2.pad) {
          const dur = isBreakBar ? 1.0 : 1.9;
          events.push({ beat: startBeat + 2, duration: dur, note: padNote, instrument: 'strings', gain: stringGain });
        }
      } else {
        for (const padNote of chord.pad) {
          events.push({
            beat: startBeat,
            duration: isEnding ? 3.8 : 3.75,
            note: padNote,
            instrument: 'strings',
            gain: stringGain,
          });
        }
      }
    }

    // 2. 성가대 합창(choir): 1코러스, 브릿지(경건한 정적), 파이널 대합창, 엔딩
    if (isChorus || isBridge || isFinalChorus || isEnding) {
      const choirGain = isFinalChorus ? 0.15 : isBridge ? 0.13 : isChorus ? 0.11 : 0.1;
      for (const voice of [chord.pad[1], chord.pad[2], chord.pad[3]]) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.7,
          note: voice,
          instrument: 'choir',
          gain: choirGain,
        });
      }
    }

    // 3. 파이프오르간(organ): 파이널 클라이막스 전용 웅장한 대성당 화음!
    if (isFinalChorus) {
      for (const orgNote of [chord.bass, chord.pad[0], chord.pad[2], chord.pad[3]]) {
        events.push({
          beat: startBeat,
          duration: 3.75,
          note: orgNote,
          instrument: 'organ',
          gain: 0.13,
        });
      }
    }

    // 4. 그랜드피아노 코드 반주 (인트로 제외)
    if (!isIntro) {
      const epGain = isFinalChorus ? 0.12 : isChorus ? 0.11 : isBridge ? 0.095 : 0.085;
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isEnding || isBridge ? 3.5 : 1.9,
          note: padNote,
          instrument: 'epiano',
          gain: epGain,
        });
      }
      if (!isEnding && !isBridge && !isBreakBar) {
        const secondChord = chord2 || chord;
        for (const padNote of secondChord.pad) {
          events.push({
            beat: startBeat + 2,
            duration: 1.7,
            note: padNote,
            instrument: 'epiano',
            gain: epGain * 0.9,
          });
        }
      }
    }

    // 5. 비브라폰 & 첼레스타 반짝임 아르페지오
    if (isIntro || isChorus || isFinalChorus || isVerse2 || isEnding) {
      const stepBeats = isIntro || isEnding ? [0, 1, 2, 3] : [0.5, 1.5, 2.5, 3.5];
      stepBeats.forEach((off, idx) => {
        const activeChord = chord2 && off >= 2 ? chord2 : chord;
        events.push({
          beat: startBeat + off,
          duration: 0.75,
          note: activeChord.arp[idx % activeChord.arp.length],
          instrument: isFinalChorus || isVerse2 ? 'vibraphone' : 'bell',
          gain: isFinalChorus ? 0.14 : isChorus ? 0.12 : 0.1,
        });
      });
    }

    // 6. 베이스 라인 (인트로·브릿지 제외)
    if (!isIntro && !isBridge) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.35 : isChorus ? 0.31 : 0.24,
      });
      if (!isEnding && !isBreakBar) {
        const secondChord = chord2 || chord;
        events.push({
          beat: startBeat + 2,
          duration: 1.7,
          note: secondChord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.31 : isChorus ? 0.27 : 0.21,
        });
      }
    }

    // 7. 브레이크 마디 팀파니(drum) 가속 롤 + 3~4박 무음 브레이크!
    if (isBreakBar) {
      const rollOffsets = [0, 0.5, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75];
      rollOffsets.forEach((off, i) => {
        events.push({
          beat: startBeat + off,
          duration: 0.35,
          note: chord.bass,
          instrument: 'drum',
          gain: 0.24 + i * 0.032,
        });
      });
      continue;
    }

    // 코러스·파이널 첫 박 및 엔딩 팀파니 포인트
    if (item.bar === 14 || item.bar === 18 || item.bar === 38 || item.bar === 42 || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 1.5 : 0.9,
        note: chord.bass,
        instrument: 'drum',
        gain: isFinalChorus ? 0.46 : isEnding ? 0.38 : 0.4,
      });
    }

    if (isIntro || isBridge || isEnding) {
      if (isEnding) {
        events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.4 });
      }
      continue;
    }

    // 8. 징글벨 느낌의 경쾌한 셰이커(shaker) — 점음표 스킵 강조
    const shakerOffsets = isOutro ? [0, 1, 2, 3] : [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
    shakerOffsets.forEach((off) => {
      const isAccent = off === 0 || off === 1.5 || off === 2 || off === 3.5;
      events.push({
        beat: startBeat + off,
        duration: 0.07,
        note: null,
        instrument: 'shaker',
        gain: isFinalChorus
          ? (isAccent ? 0.16 : 0.09)
          : isChorus
            ? (isAccent ? 0.14 : 0.08)
            : (isAccent ? 0.1 : 0.06),
      });
    });

    // 9. 캐롤 드럼 패턴 (1절A는 셰이커 중심, 1절B부터 경쾌한 바운스 킥/스네어)
    if (!isVerseA && !isOutro) {
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalChorus ? 0.5 : isChorus ? 0.46 : 0.4,
      });
      events.push({
        beat: startBeat + (isChorus || isFinalChorus ? 2.5 : 2),
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalChorus ? 0.44 : isChorus ? 0.4 : 0.34,
      });
      if (isChorus || isFinalChorus) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isFinalChorus ? 0.36 : 0.32,
        });
      }
      events.push({
        beat: startBeat + 1,
        duration: 0.16,
        note: null,
        instrument: 'snare',
        gain: isFinalChorus ? 0.28 : isChorus ? 0.25 : 0.19,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.16,
        note: null,
        instrument: 'snare',
        gain: isFinalChorus ? 0.3 : isChorus ? 0.26 : 0.21,
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움(Lv.1) 채보 (총 166개 노트, 캐롤 점음표 스킵·바운스 리듬, 교차 홀드 및 중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5.5, lane: 1 },
  { beat: 6.5, lane: 2, length: 1.0 },

  // 1절 A 파트 (8~24박): 경쾌한 캐롤 점음표 바운스
  { beat: 8, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 1 },
  { beat: 13.5, lane: 0 },
  { beat: 14, lane: 1, length: 1.5 },
  { beat: 16, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 1 },
  { beat: 21.5, lane: 0 },
  { beat: 22, lane: 2, length: 1.5 },

  // 1절 B 파트 (24~40박): 비브라폰 스킵 그루브
  { beat: 24, lane: 0 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 2 },
  { beat: 29.5, lane: 1 },
  { beat: 30, lane: 0, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 3 },
  { beat: 35, lane: 2 },
  { beat: 36, lane: 1 },
  { beat: 37.5, lane: 2 },
  { beat: 38, lane: 1, length: 1.5 },

  // 1절 프리코러스 (40~55박): 상승 빌드업 + 55~56박 무음 브레이크
  { beat: 40, lane: 0 },
  { beat: 41.5, lane: 2 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45.5, lane: 1 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3 },
  { beat: 54.5, lane: 2 },

  // 1코러스 (56~88박): 크래시 동시타 + 점음표 캐롤 후크
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 64, lane: 0 },
  { beat: 65, lane: 2 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69.5, lane: 0 },
  { beat: 70, lane: 1, length: 1.5 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 0, length: 1.5 },
  { beat: 80, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 3 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 3, length: 1.5 },

  // 브릿지 (88~104박): 성가대+피아노 경건한 정적
  { beat: 88, lane: 2, length: 1.5 },
  { beat: 90, lane: 1, length: 1.5 },
  { beat: 92, lane: 0 },
  { beat: 93.5, lane: 1 },
  { beat: 94.5, lane: 2, length: 1.0 },
  { beat: 96, lane: 1, length: 1.5 },
  { beat: 98, lane: 3, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 0, length: 1.5 },

  // 2절 (104~136박): 비브라폰 경쾌한 스킵 변주
  { beat: 104, lane: 1 },
  { beat: 105.5, lane: 3 },
  { beat: 106, lane: 2, length: 1.5 },
  { beat: 108, lane: 1 },
  { beat: 109.5, lane: 2 },
  { beat: 110, lane: 1 },
  { beat: 111, lane: 0 },
  { beat: 112, lane: 1 },
  { beat: 113.5, lane: 2 },
  { beat: 114, lane: 1, length: 1.5 },
  { beat: 116, lane: 0 },
  { beat: 117.5, lane: 2 },
  { beat: 118, lane: 3, length: 1.5 },
  { beat: 120, lane: 1 },
  { beat: 121.5, lane: 2 },
  { beat: 122, lane: 3 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 1 },
  { beat: 125.5, lane: 0 },
  { beat: 126, lane: 2, length: 1.5 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 2 },
  { beat: 130, lane: 1 },
  { beat: 131, lane: 0 },
  { beat: 132, lane: 1 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 3, length: 1.5 },

  // 파이널 빌드업 (136~151박): 팀파니 가속 + 151~152박 정적 브레이크
  { beat: 136, lane: 1 },
  { beat: 137.5, lane: 2 },
  { beat: 138, lane: 3, length: 1.5 },
  { beat: 140, lane: 2 },
  { beat: 141.5, lane: 1 },
  { beat: 142, lane: 0, length: 1.5 },
  { beat: 144, lane: 0 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 3 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 2 },
  { beat: 150.5, lane: 3 },

  // 파이널 클라이막스 (152~184박): F->G 전조 파이프오르간+성가대 대합창, 동시타 확대
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 3 },
  { beat: 162, lane: 2 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 0 },
  { beat: 165.5, lane: 2 },
  { beat: 166, lane: 1, length: 1.5 },
  { beat: 168, lane: 0 },
  { beat: 168, lane: 3 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 3 },
  { beat: 173.5, lane: 2 },
  { beat: 174, lane: 0, length: 1.5 },
  { beat: 176, lane: 1 },
  { beat: 176, lane: 2 },
  { beat: 177.5, lane: 3 },
  { beat: 178, lane: 2 },
  { beat: 179, lane: 3 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 1 },
  { beat: 182, lane: 0, length: 1.5 },
  { beat: 182, lane: 3, length: 1.5 },

  // 피날레 엔딩 (184~190박)
  { beat: 184, lane: 2 },
  { beat: 185.5, lane: 1 },
  { beat: 186, lane: 0, length: 1.5 },
  { beat: 188, lane: 0, length: 2.0 },
  { beat: 188, lane: 3, length: 2.0 },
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
  return chord.arp[1] || 'A4';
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

export const snowyCarol = {
  id: 'snowy-carol',
  title: '별빛 캐롤',
  subtitle: 'Starlight Carol',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 1,
  durationSec: DURATION_SEC,
  accentColor: '#ff9ebb',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
