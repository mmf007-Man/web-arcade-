// 픽셀 드림 - 160 BPM 초고속 2/4박자 100% 드라이 8비트 보스 러시 및 4키 보통 채보

const BPM = 160;
const BAR_BEATS = 2;
const DURATION_SEC = 79;
const KEY_INSTRUMENT = 'chiptuneLead';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (사운드폰트 0개! 완전 드라이 8비트 칩튠 질감)
const AUDIO_PROFILE = {
  reverbReturn: 0.03,
  lowShelfGainDb: 1.0,
  highShelfGainDb: 3.4,
  compThreshold: -9,
  drumKit: 'chiptune',
  hitSoundStyle: '8bit',
};

// 코드 진행별 구성음 정의 (C 메이저/A 마이너 -> D 메이저/B 마이너 +2반음 전조)
const CHORDS = {
  // 원키 (C 메이저 / Am 계열)
  C: { bass: 'C2', bassOct: 'C3', arp: ['C4', 'E4', 'G4', 'C5'] },
  G: { bass: 'G2', bassOct: 'G3', arp: ['G3', 'B3', 'D4', 'G4'] },
  Am: { bass: 'A2', bassOct: 'A3', arp: ['A3', 'C4', 'E4', 'A4'] },
  Em: { bass: 'E2', bassOct: 'E3', arp: ['E3', 'G3', 'B3', 'E4'] },
  F: { bass: 'F2', bassOct: 'F3', arp: ['F3', 'A3', 'C4', 'F4'] },
  Dm: { bass: 'D2', bassOct: 'D3', arp: ['D4', 'F4', 'A4', 'D5'] },
  G7: { bass: 'G2', bassOct: 'G3', arp: ['G3', 'B3', 'D4', 'F4'] },
  E7: { bass: 'E2', bassOct: 'E3', arp: ['E3', 'G#3', 'B3', 'D4'] },
  // 전조용 피벗 및 +2반음 전조 (D 메이저 / Bm 계열)
  A7: { bass: 'A2', bassOct: 'A3', arp: ['A3', 'C#4', 'E4', 'G4'] },
  D: { bass: 'D2', bassOct: 'D3', arp: ['D4', 'F#4', 'A4', 'D5'] },
  A: { bass: 'A2', bassOct: 'A3', arp: ['A3', 'C#4', 'E4', 'A4'] },
  Bm: { bass: 'B2', bassOct: 'B3', arp: ['B3', 'D4', 'F#4', 'B4'] },
  Fsm: { bass: 'F#2', bassOct: 'F#3', arp: ['F#3', 'A3', 'C#4', 'F#4'] },
};

// 마디별 코드 진행 (2/4박자 총 104마디 = 208박, 160 BPM 기준 정확히 78.0초!)
const PROGRESSION = [];
function pushBars(chords, section) {
  chords.forEach((chord) => {
    PROGRESSION.push({ bar: PROGRESSION.length, chord, section });
  });
}

// 인트로 (마디 0~7, 0~16박): 코인 스타트 & 2/4 행진 도입
pushBars(['C', 'C', 'G', 'G', 'Am', 'Am', 'G7', 'G7'], 'intro');
// 스테이지 1 보스 러시 A (마디 8~23, 16~48박)
pushBars(['C', 'C', 'G', 'G', 'Am', 'Am', 'Em', 'Em', 'F', 'F', 'C', 'C', 'Dm', 'Dm', 'G7', 'G7'], 'stage1');
// 빌드업 1 (마디 24~29, 48~60박): 마디 29 후반 1박 정적!
pushBars(['F', 'F', 'G', 'G', 'Em', 'G7'], 'pre');
// 보스 페이즈 1 메인 훅 (마디 30~45, 60~92박)
pushBars(['F', 'F', 'G', 'G', 'Em', 'Em', 'Am', 'Am', 'Dm', 'Dm', 'G7', 'G7', 'C', 'C', 'G', 'G'], 'hook');
// 브릿지: 단조 보스 조우 (마디 46~53, 92~108박): 드럼 제거 긴장 구간
pushBars(['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E7', 'E7'], 'bridge');
// 스테이지 2 스피드런 (마디 54~65, 108~132박)
pushBars(['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G7', 'Am', 'Em', 'F', 'G7'], 'stage2');
// 파이널 빌드업 (마디 66~71, 132~144박): A7 전조 피벗 + 마디 71 정적!
pushBars(['F', 'G', 'Am', 'Am', 'A7', 'A7'], 'finalBuild');
// 파이널 보스 클라이막스 (마디 72~95, 144~192박): C -> D (+2반음 전조!)
pushBars([
  'G', 'G', 'A', 'A', 'Fsm', 'Fsm', 'Bm', 'Bm',
  'Em', 'Em', 'A7', 'A7', 'D', 'D', 'A', 'A',
  'G', 'G', 'A', 'A', 'Bm', 'Bm', 'A7', 'A7',
], 'finalHook');
// 스테이지 클리어 팡파르 & 엔딩 (마디 96~103, 192~208박)
pushBars(['G', 'G', 'A', 'A', 'Bm', 'A7', 'D', 'D'], 'fanfare');

// 마디 번호와 마디 내 박자(0~2)로 전체 박자 계산
function at(bar, beatInBar = 0) {
  return Math.round((bar * BAR_BEATS + beatInBar) * 1000) / 1000;
}

// 8비트 주선율 이벤트 (chiptuneLead C4~G5 중음역 전용 — G#5 이상 0%!)
const MELODY_EVENTS = [];
function m(bar, beatInBar, duration, note, gain = 0.30, instrument = 'chiptuneLead') {
  MELODY_EVENTS.push({ beat: at(bar, beatInBar), duration, note, instrument, gain });
}

// 인트로 코인 징글 (마디 0~7)
m(0, 0, 0.25, 'C4', 0.25); m(0, 0.5, 0.25, 'E4', 0.26); m(0, 1, 0.25, 'G4', 0.27); m(0, 1.5, 0.4, 'C5', 0.29);
m(2, 0, 0.4, 'G4', 0.28); m(2, 1, 0.4, 'B4', 0.28);
m(3, 0, 0.6, 'D5', 0.29);
m(4, 0, 0.35, 'A4', 0.28); m(4, 1, 0.35, 'C5', 0.29);
m(5, 0, 0.35, 'E5', 0.30); m(5, 1, 0.35, 'C5', 0.28);
m(6, 0, 0.4, 'B4', 0.29); m(6, 1, 0.4, 'G4', 0.28);
m(7, 0, 0.9, 'D5', 0.30);

// 스테이지 1 보스 러시 A (마디 8~23)
m(8, 0, 0.3, 'E4', 0.30); m(8, 0.5, 0.3, 'G4', 0.30); m(8, 1, 0.45, 'C5', 0.31);
m(9, 0, 0.4, 'G4', 0.30); m(9, 1, 0.4, 'E4', 0.29);
m(10, 0, 0.3, 'D4', 0.30); m(10, 0.5, 0.3, 'G4', 0.30); m(10, 1, 0.45, 'B4', 0.31);
m(11, 0, 0.4, 'A4', 0.30); m(11, 1, 0.4, 'G4', 0.29);
m(12, 0, 0.3, 'A4', 0.31); m(12, 0.5, 0.3, 'A4', 0.31); m(12, 1, 0.45, 'E4', 0.30);
m(13, 0, 0.3, 'C5', 0.31); m(13, 1, 0.3, 'A4', 0.30); m(13, 1.5, 0.35, 'C5', 0.31);
m(14, 0, 0.4, 'B4', 0.31); m(14, 1, 0.4, 'G4', 0.30);
m(15, 0, 0.9, 'E4', 0.30);
m(16, 0, 0.3, 'F4', 0.30); m(16, 0.5, 0.3, 'A4', 0.31); m(16, 1, 0.45, 'C5', 0.32);
m(17, 0, 0.4, 'A4', 0.30); m(17, 1, 0.4, 'F4', 0.29);
m(18, 0, 0.3, 'E4', 0.30); m(18, 0.5, 0.3, 'G4', 0.30); m(18, 1, 0.45, 'C5', 0.31);
m(19, 0, 0.4, 'G4', 0.30); m(19, 1, 0.4, 'C5', 0.31);
m(20, 0, 0.25, 'D5', 0.32); m(20, 0.5, 0.25, 'C5', 0.31); m(20, 1, 0.25, 'A4', 0.30); m(20, 1.5, 0.25, 'F4', 0.30);
m(21, 0, 0.4, 'A4', 0.31); m(21, 1, 0.4, 'D5', 0.32);
m(22, 0, 0.4, 'B4', 0.32); m(22, 1, 0.4, 'G4', 0.31);
m(23, 0, 0.9, 'D5', 0.33);

// 빌드업 1 (마디 24~29, 59~60박 정적!)
m(24, 0, 0.4, 'A4', 0.31); m(24, 1, 0.4, 'C5', 0.32);
m(25, 0, 0.4, 'F5', 0.33); m(25, 1, 0.4, 'C5', 0.32);
m(26, 0, 0.4, 'B4', 0.32); m(26, 1, 0.4, 'D5', 0.33);
m(27, 0, 0.4, 'G5', 0.34); m(27, 1, 0.4, 'D5', 0.33);
m(28, 0, 0.25, 'E5', 0.34); m(28, 0.5, 0.25, 'D5', 0.33); m(28, 1, 0.25, 'B4', 0.33); m(28, 1.5, 0.25, 'E5', 0.34);
m(29, 0, 0.4, 'D5', 0.35); m(29, 0.5, 0.4, 'G5', 0.36);

// 보스 페이즈 1 메인 훅 (마디 30~45)
m(30, 0, 0.4, 'C5', 0.35); m(30, 0, 0.4, 'F4', 0.29); m(30, 1, 0.3, 'A4', 0.32); m(30, 1.5, 0.3, 'C5', 0.33);
m(31, 0, 0.3, 'F5', 0.34); m(31, 1, 0.3, 'C5', 0.32);
m(32, 0, 0.3, 'B4', 0.33); m(32, 0.5, 0.3, 'D5', 0.34); m(32, 1, 0.4, 'G5', 0.35);
m(33, 0, 0.4, 'D5', 0.33); m(33, 1, 0.4, 'B4', 0.32);
m(34, 0, 0.4, 'G5', 0.35); m(34, 0, 0.4, 'B4', 0.29); m(34, 1, 0.3, 'E5', 0.33); m(34, 1.5, 0.3, 'B4', 0.32);
m(35, 0, 0.4, 'G4', 0.32); m(35, 1, 0.4, 'E5', 0.34);
m(36, 0, 0.25, 'E5', 0.34); m(36, 0.5, 0.25, 'C5', 0.33); m(36, 1, 0.25, 'A4', 0.32); m(36, 1.5, 0.25, 'C5', 0.33);
m(37, 0, 0.45, 'E5', 0.34); m(37, 1, 0.45, 'A4', 0.32);
m(38, 0, 0.4, 'F5', 0.35); m(38, 0, 0.4, 'A4', 0.29); m(38, 1, 0.3, 'D5', 0.33); m(38, 1.5, 0.3, 'F5', 0.34);
m(39, 0, 0.4, 'A4', 0.32); m(39, 1, 0.4, 'D5', 0.33);
m(40, 0, 0.3, 'D5', 0.34); m(40, 0.5, 0.3, 'B4', 0.33); m(40, 1, 0.4, 'G4', 0.32);
m(41, 0, 0.4, 'B4', 0.33); m(41, 1, 0.4, 'F5', 0.34);
m(42, 0, 0.4, 'E5', 0.35); m(42, 0, 0.4, 'C5', 0.29); m(42, 1, 0.4, 'G4', 0.32);
m(43, 0, 0.4, 'C5', 0.33); m(43, 1, 0.4, 'E5', 0.34);
m(44, 0, 0.4, 'D5', 0.34); m(44, 1, 0.4, 'B4', 0.33);
m(45, 0, 0.9, 'G5', 0.35);

// 브릿지: 보스 조우 단조 테마 (마디 46~53, 드럼 휴지 + 호흡 여백!)
m(46, 0, 0.9, 'A3', 0.34, 'chiptuneBass');
m(47, 0, 0.45, 'C4', 0.33, 'chiptuneBass'); m(47, 1, 0.45, 'E4', 0.34, 'chiptuneBass');
m(48, 0, 0.9, 'F3', 0.34, 'chiptuneBass');
m(49, 0, 0.9, 'A3', 0.33, 'chiptuneBass');
m(50, 0, 0.4, 'D4', 0.32); m(50, 1, 0.4, 'F4', 0.33);
m(51, 0, 0.8, 'A4', 0.33);
m(52, 0, 0.4, 'E4', 0.33); m(52, 1, 0.4, 'G#4', 0.33);
m(53, 0, 0.9, 'B4', 0.34);

// 스테이지 2 스피드런 (마디 54~65)
m(54, 0, 0.3, 'C5', 0.33); m(54, 0.5, 0.3, 'G4', 0.31); m(54, 1, 0.3, 'E4', 0.31);
m(55, 0, 0.3, 'G4', 0.32); m(55, 0.5, 0.3, 'B4', 0.33); m(55, 1, 0.4, 'D5', 0.33);
m(56, 0, 0.25, 'C5', 0.33); m(56, 0.5, 0.25, 'A4', 0.32); m(56, 1, 0.25, 'C5', 0.33); m(56, 1.5, 0.25, 'E5', 0.34);
m(57, 0, 0.4, 'B4', 0.32); m(57, 1, 0.4, 'G4', 0.31);
m(58, 0, 0.3, 'F4', 0.32); m(58, 0.5, 0.3, 'A4', 0.32); m(58, 1, 0.4, 'C5', 0.33);
m(59, 0, 0.3, 'E4', 0.32); m(59, 1, 0.4, 'G4', 0.32);
m(60, 0, 0.3, 'D5', 0.33); m(60, 0.5, 0.3, 'A4', 0.32); m(60, 1, 0.4, 'F4', 0.31);
m(61, 0, 0.4, 'B4', 0.33); m(61, 1, 0.4, 'D5', 0.34);
m(62, 0, 0.25, 'E5', 0.34); m(62, 0.5, 0.25, 'C5', 0.33); m(62, 1, 0.4, 'A4', 0.32);
m(63, 0, 0.4, 'B4', 0.33); m(63, 1, 0.4, 'E5', 0.34);
m(64, 0, 0.3, 'F5', 0.34); m(64, 0.5, 0.3, 'C5', 0.33); m(64, 1, 0.4, 'A4', 0.32);
m(65, 0, 0.9, 'G5', 0.35);

// 파이널 빌드업 (마디 66~71, A7 전조 피벗, 143~144박 정적!)
m(66, 0, 0.4, 'A4', 0.33); m(66, 1, 0.4, 'C5', 0.34);
m(67, 0, 0.4, 'B4', 0.34); m(67, 1, 0.4, 'D5', 0.35);
m(68, 0, 0.25, 'C5', 0.35); m(68, 0.5, 0.25, 'D5', 0.35); m(68, 1, 0.25, 'E5', 0.36); m(68, 1.5, 0.25, 'C5', 0.35);
m(69, 0, 0.4, 'A4', 0.35); m(69, 1, 0.4, 'E5', 0.36);
m(70, 0, 0.25, 'A4', 0.36); m(70, 0.5, 0.25, 'C#5', 0.37); m(70, 1, 0.25, 'E5', 0.37); m(70, 1.5, 0.25, 'G5', 0.38);
m(71, 0, 0.4, 'E5', 0.38); m(71, 0.5, 0.4, 'A4', 0.36);

// 파이널 보스 클라이막스 (마디 72~95, C -> D +2반음 전조!)
m(72, 0, 0.4, 'D5', 0.37); m(72, 0, 0.4, 'G4', 0.31); m(72, 1, 0.3, 'B4', 0.34); m(72, 1.5, 0.3, 'D5', 0.35);
m(73, 0, 0.3, 'G5', 0.37); m(73, 1, 0.3, 'D5', 0.34);
m(74, 0, 0.3, 'C#5', 0.36); m(74, 0.5, 0.3, 'E5', 0.36); m(74, 1, 0.4, 'A4', 0.34);
m(75, 0, 0.4, 'E5', 0.36); m(75, 1, 0.4, 'C#5', 0.34);
m(76, 0, 0.4, 'F#5', 0.37); m(76, 0, 0.4, 'A4', 0.31); m(76, 1, 0.3, 'C#5', 0.34); m(76, 1.5, 0.3, 'F#5', 0.36);
m(77, 0, 0.4, 'A4', 0.33); m(77, 1, 0.4, 'C#5', 0.35);
m(78, 0, 0.25, 'F#5', 0.37); m(78, 0.5, 0.25, 'D5', 0.35); m(78, 1, 0.25, 'B4', 0.34); m(78, 1.5, 0.25, 'D5', 0.35);
m(79, 0, 0.45, 'F#5', 0.36); m(79, 1, 0.45, 'B4', 0.34);
m(80, 0, 0.4, 'G5', 0.37); m(80, 0, 0.4, 'B4', 0.31); m(80, 1, 0.3, 'E5', 0.35); m(80, 1.5, 0.3, 'G5', 0.36);
m(81, 0, 0.4, 'B4', 0.33); m(81, 1, 0.4, 'E5', 0.35);
m(82, 0, 0.3, 'E5', 0.36); m(82, 0.5, 0.3, 'C#5', 0.35); m(82, 1, 0.4, 'A4', 0.33);
m(83, 0, 0.4, 'C#5', 0.35); m(83, 1, 0.4, 'G5', 0.36);
m(84, 0, 0.4, 'F#5', 0.38); m(84, 0, 0.4, 'D5', 0.32); m(84, 1, 0.4, 'A4', 0.34);
m(85, 0, 0.4, 'D5', 0.35); m(85, 1, 0.4, 'F#5', 0.37);
m(86, 0, 0.4, 'E5', 0.36); m(86, 1, 0.4, 'C#5', 0.35);
m(87, 0, 0.9, 'A4', 0.35);
m(88, 0, 0.3, 'B4', 0.35); m(88, 0.5, 0.3, 'D5', 0.36); m(88, 1, 0.4, 'G5', 0.37);
m(89, 0, 0.4, 'D5', 0.35); m(89, 1, 0.4, 'B4', 0.34);
m(90, 0, 0.3, 'C#5', 0.36); m(90, 0.5, 0.3, 'E5', 0.37); m(90, 1, 0.4, 'A4', 0.34);
m(91, 0, 0.4, 'E5', 0.36); m(91, 1, 0.4, 'G5', 0.37);
m(92, 0, 0.25, 'F#5', 0.38); m(92, 0.5, 0.25, 'D5', 0.36); m(92, 1, 0.25, 'B4', 0.35); m(92, 1.5, 0.25, 'F#5', 0.37);
m(93, 0, 0.4, 'D5', 0.36); m(93, 1, 0.4, 'B4', 0.35);
m(94, 0, 0.4, 'E5', 0.38); m(94, 1, 0.4, 'C#5', 0.36);
m(95, 0, 0.9, 'A4', 0.36);

// 스테이지 클리어 팡파르 & 엔딩 (마디 96~103)
m(96, 0, 0.4, 'D5', 0.35); m(96, 1, 0.4, 'B4', 0.33);
m(97, 0, 0.7, 'G4', 0.33);
m(98, 0, 0.4, 'A4', 0.34); m(98, 1, 0.4, 'C#5', 0.35);
m(99, 0, 0.7, 'E5', 0.36);
m(100, 0, 0.4, 'F#5', 0.37); m(100, 1, 0.4, 'D5', 0.35);
m(101, 0, 0.35, 'G5', 0.36); m(101, 0.5, 0.35, 'E5', 0.35); m(101, 1, 0.4, 'C#5', 0.35);
m(102, 0, 1.8, 'D5', 0.38); m(102, 0, 1.8, 'F#4', 0.32);

// 반주 (100% 내장 8비트 합성 전용: 사운드폰트 0개!)
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const fastArp = [0, 1, 2, 3, 2, 1, 3, 2];
  const bossArp = [0, 2, 3, 1];

  // 라이저 (빌드업 정적 직전 상승)
  events.push({ beat: at(25, 0), duration: 9.0, note: null, instrument: 'riser', gain: 0.30 });
  events.push({ beat: at(67, 0), duration: 9.0, note: null, instrument: 'riser', gain: 0.38 });

  for (const item of PROGRESSION) {
    const startBeat = at(item.bar, 0);
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isPre = sec === 'pre';
    const isFinalBuild = sec === 'finalBuild';
    const isBuild = isPre || isFinalBuild;
    const isHook = sec === 'hook';
    const isFinalHook = sec === 'finalHook';
    const isAnyHook = isHook || isFinalHook;
    const isBridge = sec === 'bridge';
    const isFanfare = sec === 'fanfare';
    const isBreakBar = item.bar === 29 || item.bar === 71;
    const isEnding = item.bar >= 102;

    if (isEnding) {
      if (item.bar === 102) {
        chord.arp.forEach((n, idx) => {
          events.push({ beat: at(102, idx * 0.25), duration: 1.5, note: n, instrument: 'chiptuneLead', gain: 0.16 });
        });
        events.push({ beat: startBeat, duration: 3.4, note: chord.bass, instrument: 'chiptuneBass', gain: 0.36 });
        events.push({ beat: startBeat, duration: 0.22, note: null, instrument: 'chiptuneKick', gain: 0.56 });
        events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'chiptuneSnare', gain: 0.32 });
      }
      continue;
    }

    // 1. NES 2/4 고속 펄스 아르페지오 (0.25박 / 0.5박)
    const arpStep = isIntro || isBridge ? 0.5 : 0.25;
    const arpLimit = isBreakBar ? 1.0 : BAR_BEATS;
    const pattern = isBridge ? bossArp : fastArp;
    const arpGain = isFinalHook ? 0.125 : isHook || isFanfare ? 0.115 : isBridge ? 0.095 : 0.10;
    let idx = 0;
    for (let off = 0; off < arpLimit; off += arpStep) {
      events.push({
        beat: at(item.bar, off),
        duration: arpStep * 0.78,
        note: chord.arp[pattern[idx % pattern.length]],
        instrument: 'chiptuneLead',
        gain: idx % 4 === 0 ? arpGain : arpGain * 0.78,
      });
      idx += 1;
    }

    // 2. 펌핑 8비트 옥타브 베이스 (2/4 고속 행진!)
    if (!isIntro || item.bar >= 4) {
      const bLimit = isBreakBar ? 1.0 : BAR_BEATS;
      const bGain = isFinalHook ? 0.34 : isAnyHook || isFanfare ? 0.31 : isBridge ? 0.25 : 0.28;
      const bStep = isBridge ? 1.0 : 0.5;
      let bi = 0;
      for (let off = 0; off < bLimit; off += bStep) {
        events.push({
          beat: at(item.bar, off),
          duration: bStep * 0.76,
          note: bi % 2 === 0 ? chord.bass : chord.bassOct,
          instrument: 'chiptuneBass',
          gain: bi % 2 === 0 ? bGain : bGain * 0.80,
        });
        bi += 1;
      }
    }

    // 3. 브릿지는 드럼 완전 휴지
    if (isBridge) {
      continue;
    }

    // 4. 빌드업 정적 브레이크 마디: 0~0.75박 16분 스네어 가속 -> 1~2박 정적!
    if (isBreakBar) {
      events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'chiptuneKick', gain: 0.52 });
      [0, 0.25, 0.5, 0.75].forEach((off, si) => {
        events.push({
          beat: at(item.bar, off),
          duration: 0.1,
          note: null,
          instrument: 'chiptuneSnare',
          gain: 0.25 + si * 0.04,
        });
      });
      continue;
    }

    // 5. 8비트 하이햇 (2/4 8분음표)
    if (!isIntro || item.bar >= 4) {
      [0, 0.5, 1, 1.5].forEach((off) => {
        const isOff = off % 1 !== 0;
        events.push({
          beat: at(item.bar, off),
          duration: 0.055,
          note: null,
          instrument: 'chiptuneHat',
          gain: isFinalHook ? (isOff ? 0.12 : 0.16) : (isOff ? 0.09 : 0.13),
        });
      });
    }

    // 6. 인트로 마지막 필인
    if (isIntro) {
      if (item.bar === 7) {
        [0, 0.5, 1, 1.25, 1.5, 1.75].forEach((off, si) => {
          events.push({
            beat: at(item.bar, off),
            duration: 0.12,
            note: null,
            instrument: 'chiptuneSnare',
            gain: 0.22 + si * 0.025,
          });
        });
      }
      continue;
    }

    // 7. 고속 2/4 보스 러시 킥(0박 강) & 스네어(1박 강)
    events.push({
      beat: startBeat,
      duration: 0.16,
      note: null,
      instrument: 'chiptuneKick',
      gain: isFinalHook ? 0.56 : 0.50,
    });
    events.push({
      beat: at(item.bar, 1),
      duration: 0.15,
      note: null,
      instrument: 'chiptuneSnare',
      gain: isFinalHook ? 0.36 : 0.31,
    });
    if (isAnyHook || isFanfare || isBuild) {
      events.push({ beat: at(item.bar, 1.5), duration: 0.14, note: null, instrument: 'chiptuneKick', gain: 0.38 });
    }
    if (item.bar === 23 || item.bar === 45 || item.bar === 65 || item.bar === 95) {
      events.push({ beat: at(item.bar, 1.25), duration: 0.1, note: null, instrument: 'chiptuneSnare', gain: 0.30 });
      events.push({ beat: at(item.bar, 1.5), duration: 0.1, note: null, instrument: 'chiptuneSnare', gain: 0.33 });
      events.push({ beat: at(item.bar, 1.75), duration: 0.1, note: null, instrument: 'chiptuneSnare', gain: 0.36 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 보통(Lv.3) 2/4 고속 아케이드 보스 러시 채보 (점프·연타·빠른 8/16분 버스트, 2박+ 여백 4회)
const NOTES = [];
function n(bar, beatInBar, lane, length) {
  const item = { beat: at(bar, beatInBar), lane };
  if (length) {
    item.length = length;
  }
  NOTES.push(item);
}
function ch(bar, beatInBar, lane1, lane2, length) {
  n(bar, beatInBar, lane1, length);
  n(bar, beatInBar, lane2, length);
}

// 인트로 (마디 0~7, 2박+ 여백!)
n(0, 0, 0); n(0, 1, 2); n(0, 1.5, 3);
n(2, 0, 1); n(2, 1, 2);
n(3, 0, 0, 1.0);
n(4, 0, 2); n(4, 1, 1);
n(5, 0, 3); n(5, 1, 2);
n(6, 0, 0); n(6, 1, 2);
n(7, 0, 1, 1.0);

// 스테이지 1 보스 러시 A (마디 8~23)
n(8, 0, 0); n(8, 0.5, 1); n(8, 1, 3);
n(9, 0, 2); n(9, 1, 3);
n(10, 0, 0); n(10, 0.5, 0); n(10, 1, 2);
n(11, 0, 3); n(11, 1, 2);
n(12, 0, 2); n(12, 0.5, 2); n(12, 1, 0);
n(13, 0, 3); n(13, 1, 1); n(13, 1.5, 2);
n(14, 0, 0); n(14, 1, 2);
n(15, 0, 1, 1.0);
n(16, 0, 3); n(16, 0.5, 2); n(16, 1, 0);
n(17, 0, 2); n(17, 1, 1);
n(18, 0, 1); n(18, 0.5, 3); n(18, 1, 2);
n(19, 0, 0); n(19, 1, 3);
n(20, 0, 3); n(20, 0.5, 1); n(20, 1, 2); n(20, 1.5, 0);
n(21, 0, 2); n(21, 1, 1);
n(22, 0, 3); n(22, 1, 1);
n(23, 0, 0);

// 빌드업 1 (마디 24~29, 마디 23->24 2박 여백 & 59~60박 정적!)
n(24, 0, 0); n(24, 1, 2);
n(25, 0, 3); n(25, 1, 2);
n(26, 0, 0); n(26, 1, 3);
n(27, 0, 2); n(27, 1, 1);
n(28, 0, 3); n(28, 0.5, 1); n(28, 1, 2); n(28, 1.5, 0);
ch(29, 0, 0, 3); ch(29, 0.5, 1, 2);

// 보스 페이즈 1 메인 훅 (마디 30~45)
ch(30, 0, 0, 3); n(30, 1, 2); n(30, 1.5, 3);
n(31, 0, 2); n(31, 1, 0);
n(32, 0, 3); n(32, 0.5, 2); n(32, 1, 0);
n(33, 0, 2); n(33, 1, 2);
ch(34, 0, 1, 3); n(34, 1, 0); n(34, 1.5, 1);
n(35, 0, 3); n(35, 1, 2);
n(36, 0, 0); n(36, 0.5, 2); n(36, 1, 3); n(36, 1.5, 2);
n(37, 0, 0); n(37, 1, 2);
ch(38, 0, 0, 2); n(38, 1, 3); n(38, 1.5, 2);
n(39, 0, 0); n(39, 1, 2);
n(40, 0, 3); n(40, 0.5, 3); n(40, 1, 1);
n(41, 0, 0); n(41, 1, 2);
ch(42, 0, 0, 3); n(42, 1, 1);
n(43, 0, 3); n(43, 1, 0);
n(44, 0, 2); n(44, 1, 1);
n(45, 0, 3);

// 브릿지: 단조 보스 조우 (마디 46~53, 마디 45->46 & 48->49 2박 여백!)
n(46, 0, 0, 1.0);
n(47, 0, 2); n(47, 1, 1);
n(48, 0, 3);
n(49, 0, 1, 1.0);
n(50, 0, 0); n(50, 1, 2);
n(51, 0, 3, 1.0);
n(52, 0, 1); n(52, 1, 2);
n(53, 0, 0, 1.0);

// 스테이지 2 스피드런 (마디 54~65)
n(54, 0, 2); n(54, 0.5, 1); n(54, 1, 3);
n(55, 0, 1); n(55, 0.5, 2); n(55, 1, 0);
n(56, 0, 2); n(56, 0.5, 0); n(56, 1, 1); n(56, 1.5, 3);
n(57, 0, 2); n(57, 1, 0);
n(58, 0, 3); n(58, 0.5, 2); n(58, 1, 1);
n(59, 0, 0); n(59, 1, 3);
n(60, 0, 2); n(60, 0.5, 0); n(60, 1, 3);
n(61, 0, 1); n(61, 1, 2);
n(62, 0, 0); n(62, 0.5, 2); n(62, 1, 1);
n(63, 0, 3); n(63, 1, 0);
n(64, 0, 2); n(64, 0.5, 0); n(64, 1, 3);
n(65, 0, 1);

// 파이널 빌드업 (마디 66~71, 마디 65->66 2박 여백 & 143~144박 정적!)
n(66, 0, 0); n(66, 1, 2);
n(67, 0, 3); n(67, 1, 2);
n(68, 0, 0); n(68, 0.5, 2); n(68, 1, 3); n(68, 1.5, 1);
n(69, 0, 0); n(69, 1, 3);
n(70, 0, 1); n(70, 0.25, 2); n(70, 0.5, 0); n(70, 0.75, 2);
n(70, 1, 3); n(70, 1.5, 2);
ch(71, 0, 0, 3); ch(71, 0.5, 1, 2);

// 파이널 보스 클라이막스 (마디 72~95, C -> D 전조!)
ch(72, 0, 0, 3); n(72, 1, 1); n(72, 1.5, 2);
n(73, 0, 2); n(73, 1, 0);
n(74, 0, 3); n(74, 0.5, 2); n(74, 1, 0);
n(75, 0, 2); n(75, 1, 2);
ch(76, 0, 1, 3); n(76, 1, 0); n(76, 1.5, 1);
n(77, 0, 3); n(77, 1, 2);
n(78, 0, 0); n(78, 0.5, 2); n(78, 1, 3); n(78, 1.5, 2);
n(79, 0, 0); n(79, 1, 3);
ch(80, 0, 0, 2); n(80, 1, 3); n(80, 1.5, 2);
n(81, 0, 0); n(81, 1, 2);
n(82, 0, 3); n(82, 0.5, 3); n(82, 1, 1);
n(83, 0, 0); n(83, 1, 2);
ch(84, 0, 0, 3); n(84, 1, 1);
n(85, 0, 3); n(85, 1, 0);
n(86, 0, 2); n(86, 1, 1);
n(87, 0, 3, 1.0);
n(88, 0, 0); n(88, 0.5, 2); n(88, 1, 3);
n(89, 0, 1); n(89, 1, 2);
n(90, 0, 2); n(90, 0.5, 0); n(90, 1, 1);
n(91, 0, 3); n(91, 1, 0);
n(92, 0, 0); n(92, 0.25, 2); n(92, 0.5, 3); n(92, 0.75, 2);
n(92, 1, 0); n(92, 1.5, 3);
n(93, 0, 2); n(93, 1, 1);
n(94, 0, 3); n(94, 1, 1);
n(95, 0, 0);

// 스테이지 클리어 팡파르 & 엔딩 (마디 96~103, 마디 95->96 2박 여백!)
n(96, 0, 0); n(96, 1, 2);
n(97, 0, 3, 1.0);
n(98, 0, 1); n(98, 1, 2);
n(99, 0, 0, 1.0);
n(100, 0, 2); n(100, 1, 1);
n(101, 0, 3); n(101, 0.5, 2); n(101, 1, 1);
ch(102, 0, 0, 3, 2.0);

// 현재 2/4 마디 코드에서 메인 음과 어울리는 보조 화음 음정 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / BAR_BEATS);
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
  return chord.arp[1] || 'E4';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑 (100% 칩튠 악기 유지)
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
  category: 'original',
  tag: '8비트 보스 러시',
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
