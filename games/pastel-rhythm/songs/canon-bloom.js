// 캐논 인 파스텔 - 쳄발로·피치카토·바이올린·풀 오케스트라 바로크 클래식 변주 및 4키 채보 (전면 리뉴얼)

const BPM = 98;
const DURATION_SEC = 106;
const KEY_INSTRUMENT = 'violin';

// 로비 미리듣기 시작 박자 (1차 빌드업 끝 ~ 1차 클라이맥스 하이라이트)
const PREVIEW_START_BEAT = 52;

// 바로크 실내악의 명료함과 풀 오케스트라 울림을 살리는 오디오 프로파일
const AUDIO_PROFILE = {
  reverbReturn: 0.40,
  lowShelfGainDb: 3.0,
  highShelfGainDb: 2.2,
  compThreshold: -6,
};

// D 메이저 & E 메이저(+2반음 전조) 캐논 코드 구성음 정의
const CHORDS = {
  // D 메이저 캐논 순환
  D: { bass: 'D3', strings: ['D3', 'F#3', 'A3', 'D4'], arp: ['D4', 'F#4', 'A4', 'D5'] },
  D_low: { bass: 'D2', strings: ['D3', 'F#3', 'A3', 'D4'], arp: ['D4', 'F#4', 'A4', 'D5'] },
  A: { bass: 'A2', strings: ['A2', 'C#3', 'E3', 'A3'], arp: ['A3', 'C#4', 'E4', 'A4'] },
  Bm: { bass: 'B2', strings: ['B2', 'D3', 'F#3', 'B3'], arp: ['B3', 'D4', 'F#4', 'B4'] },
  Fsm: { bass: 'F#2', strings: ['F#3', 'A3', 'C#4', 'F#4'], arp: ['F#4', 'A4', 'C#5', 'F#5'] },
  G: { bass: 'G2', strings: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5'] },
  // E 메이저 캐논 순환 (파이널 +2반음 전조!)
  E: { bass: 'E3', strings: ['E3', 'G#3', 'B3', 'E4'], arp: ['E4', 'G#4', 'B4', 'E5'] },
  E_low: { bass: 'E2', strings: ['E3', 'G#3', 'B3', 'E4'], arp: ['E4', 'G#4', 'B4', 'E5'] },
  B: { bass: 'B2', strings: ['B2', 'D#3', 'F#3', 'B3'], arp: ['B3', 'D#4', 'F#4', 'B4'] },
  Csm: { bass: 'C#2', strings: ['C#3', 'E3', 'G#3', 'C#4'], arp: ['C#4', 'E4', 'G#4', 'C#5'] },
  Gsm: { bass: 'G#2', strings: ['G#3', 'B3', 'D#4', 'G#4'], arp: ['G#4', 'B4', 'D#5', 'G#5'] },
  A_E: { bass: 'A2', strings: ['A3', 'C#4', 'E4', 'A4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
};

// 파헬벨 캐논 8박 화성 순환 (D장조 / E장조)
const CANON_CYCLE_D = ['D', 'A', 'Bm', 'Fsm', 'G', 'D_low', 'G', 'A'];
const CANON_CYCLE_E = ['E', 'B', 'Csm', 'Gsm', 'A_E', 'E_low', 'A_E', 'B'];

// 8박 사이클별 섹션 구성 (총 21사이클 168박 + 피날레 4박 = 172박, 약 105.3초)
const CYCLES = [
  { index: 0, section: 'intro', key: 'D' }, // 0~8박: 쳄발로 + 피치카토 바로크 실내악 서주
  { index: 1, section: 'var1', key: 'D' }, // 8~16박: 4분음표 우아한 쳄발로 1변주
  { index: 2, section: 'var1', key: 'D' }, // 16~24박: 1변주 응답 (바이올린 등장)
  { index: 3, section: 'var2', key: 'D' }, // 24~32박: 8분음표 바이올린 카논 2변주
  { index: 4, section: 'var2', key: 'D' }, // 32~40박: 2변주 하행 카논
  { index: 5, section: 'build1', key: 'D' }, // 40~48박: 피아노+바이올린 점층 상승
  { index: 6, section: 'build1', key: 'D' }, // 48~56박: 라이저 + 팀파니 롤 + 55~56박 무음 브레이크
  { index: 7, section: 'climax1', key: 'D' }, // 56~64박: 임팩트+크래시 1차 클라이맥스
  { index: 8, section: 'climax1', key: 'D' }, // 64~72박: 16분음표 포인트 장식음 변주
  { index: 9, section: 'climax1_peak', key: 'D' }, // 72~80박: 1차 클라이맥스 절정
  { index: 10, section: 'bridge', key: 'D' }, // 80~88박: 피아노 + 피치카토 정적 실내악 브릿지
  { index: 11, section: 'bridge', key: 'D' }, // 88~96박: 브릿지 후반 서정적 호흡
  { index: 12, section: 'var4', key: 'D' }, // 96~104박: 쳄발로+바이올린 8분음표 계단 4변주
  { index: 13, section: 'var4', key: 'D' }, // 104~112박: 4변주 후반
  { index: 14, section: 'build2', key: 'D' }, // 112~120박: 파이널 빌드업 전반
  { index: 15, section: 'build2', key: 'D' }, // 120~128박: 라이저 + 팀파니 가속 롤 + 127~128박 무음 브레이크
  { index: 16, section: 'finalClimax', key: 'E' }, // 128~136박: D -> E (+2반음 전조!) 풀 오케스트라 대단원
  { index: 17, section: 'finalClimax', key: 'E' }, // 136~144박: E장조 바이올린 옥타브 5변주
  { index: 18, section: 'finalPeak', key: 'E' }, // 144~152박: E장조 최고음 E6 대절정
  { index: 19, section: 'finalPeak', key: 'E' }, // 152~160박: E장조 장엄한 하행 카논
  { index: 20, section: 'resolve', key: 'E' }, // 160~168박: E장조 대단원 수렴
];

const ENDING_BEAT = 168;

// 섹션별 메인 멜로디 이벤트 (harpsichord, violin, epiano 전환 + 16분음표 장식음)
const MELODY_EVENTS = [
  // 인트로 (4~8박): 쳄발로 바로크 서주
  { beat: 4, duration: 0.9, note: 'G4', instrument: 'harpsichord', gain: 0.25 },
  { beat: 5, duration: 0.9, note: 'A4', instrument: 'harpsichord', gain: 0.26 },
  { beat: 6, duration: 0.9, note: 'B4', instrument: 'harpsichord', gain: 0.27 },
  { beat: 7, duration: 0.9, note: 'C#5', instrument: 'harpsichord', gain: 0.28 },

  // 1변주 (8~24박): 4분음표 쳄발로 -> 바이올린 우아한 카논 주선율
  { beat: 8, duration: 0.95, note: 'F#5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 9, duration: 0.95, note: 'E5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 10, duration: 0.95, note: 'D5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 11, duration: 0.95, note: 'C#5', instrument: 'harpsichord', gain: 0.27 },
  { beat: 12, duration: 0.95, note: 'B4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 13, duration: 0.95, note: 'A4', instrument: 'harpsichord', gain: 0.27 },
  { beat: 14, duration: 0.95, note: 'B4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 15, duration: 0.95, note: 'C#5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 16, duration: 0.95, note: 'D5', instrument: 'violin', gain: 0.29 },
  { beat: 17, duration: 0.95, note: 'C#5', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.95, note: 'B4', instrument: 'violin', gain: 0.28 },
  { beat: 19, duration: 0.95, note: 'A4', instrument: 'violin', gain: 0.27 },
  { beat: 20, duration: 1.3, note: 'G4', instrument: 'violin', gain: 0.28 },
  { beat: 21.5, duration: 0.6, note: 'F#4', instrument: 'violin', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'G4', instrument: 'violin', gain: 0.29 },

  // 2변주 (24~40박): 8분음표 바이올린 카논 변주
  { beat: 24, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 24.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.28 },
  { beat: 25, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 25.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.29 },
  { beat: 26, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.3 },
  { beat: 27, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.29 },
  { beat: 28, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.29 },
  { beat: 28.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.28 },
  { beat: 29, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.29 },
  { beat: 30, duration: 0.9, note: 'B4', instrument: 'violin', gain: 0.28 },
  { beat: 31, duration: 0.9, note: 'C#5', instrument: 'violin', gain: 0.29 },
  { beat: 32, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.29 },
  { beat: 32.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 33, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.29 },
  { beat: 33.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.28 },
  { beat: 34, duration: 1.3, note: 'B4', instrument: 'violin', gain: 0.29 },
  { beat: 35.5, duration: 0.5, note: 'C#5', instrument: 'violin', gain: 0.28 },
  { beat: 36, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.29 },
  { beat: 37, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.3 },

  // 1차 빌드업 (40~55박): 피아노 + 바이올린 상승, 55~56박 무음 브레이크!
  { beat: 40, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.29 },
  { beat: 41, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 42, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 43, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.31 },
  { beat: 44, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 45, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 46, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.31 },
  { beat: 48, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 49, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 50, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 51, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 52, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.31 },
  { beat: 52.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 53, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 54, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 54.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.34 },

  // 1차 클라이맥스 (56~80박): 바이올린 + 16분음표 포인트 장식음(비매핑 장식) + 풀 스트링
  { beat: 56, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.33 },
  { beat: 56, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 57, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.31 },
  { beat: 57.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.31 },
  { beat: 58, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 59, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.31 },
  { beat: 60, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.31 },
  { beat: 61, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 62, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 63, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  // 16분음표 바로크 장식음 포인트 (64~64.75박, 반주 쳄발로 트릴)
  { beat: 64, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.33 },
  { beat: 64, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.3 },
  { beat: 64.25, duration: 0.25, note: 'G5', instrument: 'harpsichord', gain: 0.22 },
  { beat: 64.5, duration: 0.25, note: 'F#5', instrument: 'harpsichord', gain: 0.22 },
  { beat: 64.75, duration: 0.25, note: 'E5', instrument: 'harpsichord', gain: 0.22 },
  { beat: 65, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.31 },
  { beat: 66, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 67, duration: 0.9, note: 'C#5', instrument: 'violin', gain: 0.3 },
  { beat: 68, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.3 },
  { beat: 68.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 69, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.32 },
  { beat: 70, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 72, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 72, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 73, duration: 0.9, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 74, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 75, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.31 },
  { beat: 76, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.31 },
  { beat: 76.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.31 },
  { beat: 77, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.31 },
  { beat: 78, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.31 },

  // 브릿지 (80~96박): 피아노 + 피치카토 고요한 실내악 정적!
  { beat: 80, duration: 1.5, note: 'F#4', instrument: 'epiano', gain: 0.26 },
  { beat: 82, duration: 1.5, note: 'D4', instrument: 'epiano', gain: 0.25 },
  { beat: 84, duration: 1.0, note: 'G4', instrument: 'epiano', gain: 0.26 },
  { beat: 85.5, duration: 0.6, note: 'A4', instrument: 'epiano', gain: 0.26 },
  { beat: 86, duration: 1.5, note: 'B4', instrument: 'epiano', gain: 0.27 },
  { beat: 88, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 89, duration: 0.9, note: 'C#5', instrument: 'epiano', gain: 0.26 },
  { beat: 90, duration: 1.5, note: 'B4', instrument: 'epiano', gain: 0.27 },
  { beat: 92, duration: 0.9, note: 'G4', instrument: 'epiano', gain: 0.26 },
  { beat: 93, duration: 0.9, note: 'A4', instrument: 'epiano', gain: 0.27 },
  { beat: 94, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.28 },

  // 4변주 (96~112박): 쳄발로 화려한 8분음표 계단 아르페지오
  { beat: 96, duration: 0.45, note: 'F#4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 96.5, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 97, duration: 0.45, note: 'C#5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 97.5, duration: 0.45, note: 'E5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 98, duration: 0.9, note: 'D5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 99, duration: 0.9, note: 'C#5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 100, duration: 0.9, note: 'B4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 101, duration: 0.9, note: 'D5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 102, duration: 1.5, note: 'G5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 104, duration: 0.45, note: 'A5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 104.5, duration: 0.45, note: 'F#5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 105, duration: 0.45, note: 'E5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 105.5, duration: 0.45, note: 'C#5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 106, duration: 1.4, note: 'D5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 108, duration: 0.9, note: 'G4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 109, duration: 0.9, note: 'A4', instrument: 'harpsichord', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'B4', instrument: 'harpsichord', gain: 0.31 },

  // 파이널 빌드업 (112~127박): 바이올린 상승 + 127~128박 정적 브레이크!
  { beat: 112, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 113, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.31 },
  { beat: 114, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.32 },
  { beat: 115, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 116, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 117, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.32 },
  { beat: 118, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.33 },
  { beat: 119, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 120, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 121, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 122, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.32 },
  { beat: 123, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.33 },
  { beat: 124, duration: 0.45, note: 'G#5', instrument: 'violin', gain: 0.33 },
  { beat: 124.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 125, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 126, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.35 },
  { beat: 126.5, duration: 0.45, note: 'D#6', instrument: 'violin', gain: 0.36 },

  // 파이널 클라이막스 (128~160박): D -> E (+2반음 전조!) 풀 오케스트라 + 바이올린 옥타브 대단원
  { beat: 128, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 128, duration: 0.9, note: 'G#5', instrument: 'epiano', gain: 0.32 },
  { beat: 129, duration: 0.45, note: 'D#6', instrument: 'violin', gain: 0.34 },
  { beat: 129.5, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 130, duration: 0.9, note: 'C#6', instrument: 'violin', gain: 0.35 },
  { beat: 131, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 132, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 133, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.34 },
  { beat: 134, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.35 },
  { beat: 136, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.35 },
  { beat: 136, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.32 },
  { beat: 136.25, duration: 0.25, note: 'A5', instrument: 'harpsichord', gain: 0.24 },
  { beat: 136.5, duration: 0.25, note: 'G#5', instrument: 'harpsichord', gain: 0.24 },
  { beat: 136.75, duration: 0.25, note: 'F#5', instrument: 'harpsichord', gain: 0.24 },
  { beat: 137, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.33 },
  { beat: 138, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: 139, duration: 0.9, note: 'D#5', instrument: 'violin', gain: 0.32 },
  { beat: 140, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.32 },
  { beat: 140.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: 141, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.34 },
  { beat: 142, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.35 },

  // 파이널 절정 (144~160박): E6 고음역 비상
  { beat: 144, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 144, duration: 0.9, note: 'G#5', instrument: 'epiano', gain: 0.33 },
  { beat: 145, duration: 0.9, note: 'D#6', instrument: 'violin', gain: 0.35 },
  { beat: 146, duration: 0.9, note: 'C#6', instrument: 'violin', gain: 0.35 },
  { beat: 147, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 148, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 148.5, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 149, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.35 },
  { beat: 150, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.35 },
  { beat: 152, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 152, duration: 0.9, note: 'B5', instrument: 'epiano', gain: 0.33 },
  { beat: 153, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.33 },
  { beat: 153.5, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 154, duration: 0.9, note: 'C#6', instrument: 'violin', gain: 0.35 },
  { beat: 155, duration: 0.9, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 156, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 157, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.34 },
  { beat: 158, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.35 },
  { beat: 158, duration: 1.5, note: 'B5', instrument: 'epiano', gain: 0.32 },

  // 대단원 수렴 (160~168박): E장조 장엄한 하행
  { beat: 160, duration: 0.9, note: 'G#5', instrument: 'violin', gain: 0.31 },
  { beat: 161, duration: 0.9, note: 'F#5', instrument: 'violin', gain: 0.3 },
  { beat: 162, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 163, duration: 0.9, note: 'D#5', instrument: 'violin', gain: 0.29 },
  { beat: 164, duration: 0.9, note: 'C#5', instrument: 'epiano', gain: 0.29 },
  { beat: 165, duration: 0.9, note: 'B4', instrument: 'epiano', gain: 0.3 },
  { beat: 166, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.31 },

  // 피날레 (168~172박): E장조 대단원
  { beat: 168, duration: 3.2, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: 168, duration: 3.2, note: 'E6', instrument: 'epiano', gain: 0.33 },
  { beat: 168.5, duration: 2.6, note: 'B5', instrument: 'harpsichord', gain: 0.22 },
  { beat: 169, duration: 2.3, note: 'G#5', instrument: 'harpsichord', gain: 0.2 },
];

// 특정 박에 해당하는 캐논 코드 객체 반환
function getChordAtBeat(beat) {
  if (beat >= ENDING_BEAT) {
    return CHORDS.E_low;
  }
  const cycleIndex = Math.floor(Math.max(0, beat) / 8);
  const cycle = CYCLES[cycleIndex] || CYCLES[CYCLES.length - 1];
  const cycleArr = cycle.key === 'E' ? CANON_CYCLE_E : CANON_CYCLE_D;
  const cycleStep = Math.floor(Math.max(0, beat)) % cycleArr.length;
  return CHORDS[cycleArr[cycleStep]];
}

// 바로크 실내악 & 풀 오케스트라 반주 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 1차 빌드업 라이저 (52~55박, 55~56박 무음 브레이크!)
  events.push({ beat: 52, duration: 3.0, note: null, instrument: 'riser', gain: 0.26 });
  // 1차 클라이맥스 폭발
  events.push({ beat: 56, duration: 2.6, note: null, instrument: 'crash', gain: 0.34 });
  events.push({ beat: 56, duration: 1.8, note: null, instrument: 'impact', gain: 0.42 });

  // 파이널 빌드업 라이저 (124~127박, 127~128박 정적 브레이크!)
  events.push({ beat: 124, duration: 3.0, note: null, instrument: 'riser', gain: 0.34 });
  // 파이널 E장조 전조 대폭발!
  events.push({ beat: 128, duration: 3.2, note: null, instrument: 'crash', gain: 0.44 });
  events.push({ beat: 128, duration: 2.2, note: null, instrument: 'impact', gain: 0.5 });
  events.push({ beat: 144, duration: 2.8, note: null, instrument: 'crash', gain: 0.38 });
  events.push({ beat: 168, duration: 3.2, note: null, instrument: 'crash', gain: 0.32 });
  events.push({ beat: 168, duration: 2.0, note: null, instrument: 'impact', gain: 0.4 });

  for (const cycle of CYCLES) {
    const cycleStart = cycle.index * 8;
    const { section, key } = cycle;
    const cycleArr = key === 'E' ? CANON_CYCLE_E : CANON_CYCLE_D;
    const isIntro = section === 'intro';
    const isVar1 = section === 'var1';
    const isVar2 = section === 'var2';
    const isBuild1 = section === 'build1';
    const isClimax1 = section === 'climax1' || section === 'climax1_peak';
    const isBridge = section === 'bridge';
    const isVar4 = section === 'var4';
    const isBuild2 = section === 'build2';
    const isFinalClimax = section === 'finalClimax' || section === 'finalPeak';
    const isFinalPeak = section === 'finalPeak';
    const isResolve = section === 'resolve';
    const isBreakCycle = cycle.index === 6 || cycle.index === 15;

    for (let step = 0; step < cycleArr.length; step += 1) {
      const beat = cycleStart + step;
      const chord = CHORDS[cycleArr[step]];

      // 브레이크 사이클 마지막 1박(step 7)은 완전 무음 브레이크!
      if (isBreakCycle && step === 7) {
        continue;
      }

      // 1. 피치카토(pizzicato) 첼로/저음 캐논 오스티나토 (인트로·변주·브릿지 중심)
      if (isIntro || isVar1 || isVar2 || isBridge || isVar4) {
        events.push({
          beat,
          duration: 0.45,
          note: chord.bass,
          instrument: 'pizzicato',
          gain: isBridge ? 0.25 : isIntro ? 0.26 : 0.3,
        });
        if (isVar2 || isVar4) {
          events.push({
            beat: beat + 0.5,
            duration: 0.35,
            note: chord.strings[1],
            instrument: 'pizzicato',
            gain: 0.16,
          });
        }
      }

      // 2. 깊은 오케스트라 베이스 (빌드업·클라이맥스·수렴)
      if (isBuild1 || isBuild2 || isClimax1 || isFinalClimax || isResolve) {
        events.push({
          beat,
          duration: 0.92,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalClimax ? 0.37 : isClimax1 ? 0.34 : 0.28,
        });
      }

      // 3. 쳄발로(harpsichord) 바로크 분산화음 (브릿지 제외)
      if (!isBridge) {
        if (isIntro && step < 4) {
          events.push({ beat, duration: 0.45, note: chord.arp[0], instrument: 'harpsichord', gain: 0.18 });
        }
        events.push({
          beat: beat + 0.5,
          duration: 0.42,
          note: chord.arp[2],
          instrument: 'harpsichord',
          gain: isFinalClimax ? 0.15 : isClimax1 ? 0.13 : isIntro ? 0.15 : 0.12,
        });
        // 16분음표 포인트 장식음 (클라이맥스 짝수 스텝)
        if ((isClimax1 || isFinalClimax) && step % 2 === 0) {
          events.push({
            beat: beat + 0.75,
            duration: 0.22,
            note: chord.arp[3],
            instrument: 'harpsichord',
            gain: 0.11,
          });
        }
      }

      // 4. 풀 오케스트라 스트링 패드 (인트로·브릿지 완전 제외하여 극적 대비!)
      if (!isIntro && !isBridge) {
        const voiceCount = isVar1 ? 2 : isVar2 || isVar4 ? 3 : 4;
        const stringGain = isFinalPeak
          ? 0.18
          : isFinalClimax
            ? 0.165
            : isClimax1
              ? 0.145
              : isResolve
                ? 0.13
                : isBuild1 || isBuild2
                  ? 0.12
                  : 0.085;
        for (let i = 0; i < voiceCount; i += 1) {
          events.push({
            beat,
            duration: 0.94,
            note: chord.strings[i],
            instrument: 'strings',
            gain: stringGain,
          });
        }
        // 파이널 클라이막스 바이올린 옥타브 더블링 보강
        if (isFinalClimax && (step === 0 || step === 4)) {
          events.push({
            beat,
            duration: 1.85,
            note: chord.arp[3],
            instrument: 'violin',
            gain: isFinalPeak ? 0.19 : 0.17,
          });
        }
      }

      // 5. 그랜드피아노 코드 반주 (브릿지 정적 + 클라이맥스 보강)
      if (isBridge && step % 2 === 0) {
        events.push({ beat, duration: 1.8, note: chord.strings[0], instrument: 'epiano', gain: 0.1 });
        events.push({ beat, duration: 1.8, note: chord.strings[2], instrument: 'epiano', gain: 0.095 });
      } else if (isFinalClimax) {
        events.push({ beat, duration: 0.85, note: chord.strings[1], instrument: 'epiano', gain: 0.1 });
      }

      // 6. 팀파니(drum) 빌드업 가속 롤 및 클라이맥스 웅장한 타격
      if (isBreakCycle && step >= 4 && step <= 6) {
        // 4~6박 팀파니 8분음표 가속 롤 -> 7박 무음 브레이크!
        const rollGain = 0.28 + (step - 4) * 0.06;
        events.push({ beat, duration: 0.25, note: chord.bass, instrument: 'drum', gain: rollGain });
        events.push({ beat: beat + 0.5, duration: 0.25, note: chord.bass, instrument: 'drum', gain: rollGain + 0.04 });
      } else if ((isBuild1 || isBuild2) && (step === 0 || step === 4)) {
        events.push({ beat, duration: 0.4, note: chord.bass, instrument: 'drum', gain: isBuild2 ? 0.34 : 0.28 });
      } else if ((isClimax1 || isFinalClimax) && step % 2 === 0) {
        events.push({
          beat,
          duration: 0.45,
          note: chord.bass,
          instrument: 'drum',
          gain: step === 0 ? (isFinalPeak ? 0.52 : 0.46) : isFinalClimax ? 0.42 : 0.36,
        });
      } else if (isResolve && (step === 0 || step === 4)) {
        events.push({ beat, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.36 });
      }
    }
  }

  // 장엄한 E장조 대단원 피날레 (168~172박)
  const finalChord = CHORDS.E_low;
  events.push({ beat: ENDING_BEAT, duration: 3.8, note: finalChord.bass, instrument: 'bass', gain: 0.38 });
  for (const padNote of finalChord.strings) {
    events.push({ beat: ENDING_BEAT, duration: 3.8, note: padNote, instrument: 'strings', gain: 0.17 });
  }
  events.push({ beat: ENDING_BEAT, duration: 3.6, note: 'B4', instrument: 'violin', gain: 0.18 });
  events.push({ beat: ENDING_BEAT, duration: 0.7, note: 'E2', instrument: 'drum', gain: 0.54 });

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 183개 노트, Lv.2, 4분->8분 점층 변주 및 E장조 전조 대단원 동시타, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2 },
  { beat: 7, lane: 3 },

  // 1변주 (8~24박): 4분음표 우아한 계단
  { beat: 8, lane: 3 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 1 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2 },
  { beat: 15, lane: 3 },
  { beat: 16, lane: 3 },
  { beat: 17, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21.5, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // 2변주 (24~40박): 8분음표 바이올린 카논 변주
  { beat: 24, lane: 0 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 28.5, lane: 1 },
  { beat: 29, lane: 0 },
  { beat: 30, lane: 1 },
  { beat: 31, lane: 2 },
  { beat: 32, lane: 3 },
  { beat: 32.5, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 1 },
  { beat: 35.5, lane: 2 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 3, length: 1.5 },

  // 1차 빌드업 (40~55박): 상승 계단 + 55~56박 무음 브레이크
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 2 },
  { beat: 43, lane: 3 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 3 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 1 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 0 },
  { beat: 52.5, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3 },
  { beat: 54.5, lane: 2 },

  // 1차 클라이맥스 (56~80박): 동시타 + 8분음표 화려한 카논
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 62, lane: 2 },
  { beat: 63, lane: 3 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 3 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 0 },
  { beat: 68.5, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 70, lane: 3, length: 1.5 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 0 },
  { beat: 76, lane: 1 },
  { beat: 76.5, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 78, lane: 2, length: 1.5 },

  // 브릿지 (80~96박): 피아노+피치카토 정적 실내악
  { beat: 80, lane: 2, length: 1.5 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 1 },
  { beat: 85.5, lane: 2 },
  { beat: 86, lane: 3, length: 1.5 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 90, lane: 1, length: 1.5 },
  { beat: 92, lane: 0 },
  { beat: 93, lane: 1 },
  { beat: 94, lane: 2, length: 1.5 },

  // 4변주 (96~112박): 쳄발로 8분음표 계단 아르페지오
  { beat: 96, lane: 0 },
  { beat: 96.5, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 97.5, lane: 3 },
  { beat: 98, lane: 2 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 0 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 2, length: 1.5 },
  { beat: 104, lane: 3 },
  { beat: 104.5, lane: 2 },
  { beat: 105, lane: 1 },
  { beat: 105.5, lane: 0 },
  { beat: 106, lane: 1, length: 1.5 },
  { beat: 108, lane: 0 },
  { beat: 109, lane: 1 },
  { beat: 110, lane: 2, length: 1.5 },

  // 파이널 빌드업 (112~127박): 물결 계단 + 127~128박 무음 브레이크
  { beat: 112, lane: 0 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 2 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 2 },
  { beat: 119, lane: 3 },
  { beat: 120, lane: 3 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 0 },
  { beat: 124.5, lane: 1 },
  { beat: 125, lane: 2 },
  { beat: 126, lane: 3 },
  { beat: 126.5, lane: 2 },

  // 파이널 클라이막스 (128~160박): D->E 전조 풀 오케스트라 + 동시타 대단원
  { beat: 128, lane: 0 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 2 },
  { beat: 129.5, lane: 3 },
  { beat: 130, lane: 2 },
  { beat: 131, lane: 1 },
  { beat: 132, lane: 0 },
  { beat: 133, lane: 1 },
  { beat: 134, lane: 2, length: 1.5 },
  { beat: 136, lane: 1 },
  { beat: 136, lane: 2 },
  { beat: 137, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 0 },
  { beat: 140.5, lane: 1 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 3, length: 1.5 },
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 1 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 1 },
  { beat: 148.5, lane: 2 },
  { beat: 149, lane: 3 },
  { beat: 150, lane: 2, length: 1.5 },
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 1 },
  { beat: 153.5, lane: 2 },
  { beat: 154, lane: 3 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 1 },
  { beat: 157, lane: 0 },
  { beat: 158, lane: 0, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },

  // 대단원 수렴 & 피날레 (160~171박)
  { beat: 160, lane: 3 },
  { beat: 161, lane: 2 },
  { beat: 162, lane: 1 },
  { beat: 163, lane: 0 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 166, lane: 3, length: 1.5 },
  { beat: 168, lane: 0, length: 3.0 },
  { beat: 168, lane: 3, length: 3.0 },
];

// 동시타 보조 화음 음정을 해당 박자 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const chord = getChordAtBeat(beat);
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F#4';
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

export const canonBloom = {
  id: 'canon-bloom',
  title: '캐논 인 파스텔',
  subtitle: 'Canon in Pastel',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#b5a8ff',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
