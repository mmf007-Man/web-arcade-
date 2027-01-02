// 파스텔 브리즈 - 124 BPM 2:1 트리플렛 스윙 그리드 기반 재즈 팝 및 4키 보통 채보

const BPM = 124;
const BAR_BEATS = 4;
const DURATION_SEC = 98;
const KEY_INSTRUMENT = 'vibraphone';
const PREVIEW_START_BEAT = 56;

// 어쿠스틱 스윙 재즈 전용 오디오 프로파일 (산뜻한 브러시/벨 키음)
const AUDIO_PROFILE = {
  reverbReturn: 0.24,
  lowShelfGainDb: 2.8,
  highShelfGainDb: 2.2,
  compThreshold: -8,
  drumKit: 'acoustic',
  hitSoundStyle: 'bell',
};

// 스윙 오프비트(셋잇단 3번째 음, +0.667박) 정렬 유틸리티
function sw(bar, beatInBar = 0, isOffbeat = false) {
  const raw = bar * BAR_BEATS + beatInBar + (isOffbeat ? 0.667 : 0);
  return Math.round(raw * 1000) / 1000;
}

// 코드 진행별 구성음 및 워킹 베이스 라인 정의 (C 메이저 7th/9th -> D 메이저 +2반음 전조)
const CHORDS = {
  // C 메이저 스윙 재즈 코드군
  Fmaj7: { walk: ['F2', 'G2', 'A2', 'F#2'], pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F3', 'A3', 'C4', 'E4'] },
  G7: { walk: ['G2', 'A2', 'B2', 'F2'], pad: ['F3', 'A3', 'B3', 'D4'], arp: ['G3', 'B3', 'D4', 'F4'] },
  Em7: { walk: ['E2', 'G2', 'B2', 'Bb2'], pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E3', 'G3', 'B3', 'D4'] },
  Am7: { walk: ['A2', 'C3', 'E3', 'Eb3'], pad: ['G3', 'A3', 'C4', 'E4'], arp: ['A3', 'C4', 'E4', 'G4'] },
  Dm7: { walk: ['D2', 'F2', 'A2', 'Ab2'], pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D3', 'F3', 'A3', 'C4'] },
  Cmaj7: { walk: ['C2', 'E2', 'G2', 'F#2'], pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'] },
  G6: { walk: ['G2', 'B2', 'D3', 'F#2'], pad: ['G3', 'B3', 'D4', 'E4'], arp: ['G3', 'B3', 'D4', 'E4'] },
  // D 메이저(+2반음 전조) 코드군
  A7: { walk: ['A2', 'C#3', 'E3', 'Ab2'], pad: ['G3', 'B3', 'C#4', 'E4'], arp: ['A3', 'C#4', 'E4', 'G4'] },
  Gmaj7: { walk: ['G2', 'A2', 'B2', 'Ab2'], pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G3', 'B3', 'D4', 'F#4'] },
  Fsm7: { walk: ['F#2', 'A2', 'C#3', 'C3'], pad: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#3', 'A3', 'C#4', 'E4'] },
  Bm7: { walk: ['B2', 'D3', 'F#3', 'F3'], pad: ['A3', 'B3', 'D4', 'F#4'], arp: ['B3', 'D4', 'F#4', 'A4'] },
  Em7D: { walk: ['E2', 'G2', 'B2', 'Bb2'], pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E3', 'G3', 'B3', 'D4'] },
  Dmaj7: { walk: ['D2', 'F#2', 'A2', 'G#2'], pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['D4', 'F#4', 'A4', 'C#5'] },
  A6: { walk: ['A2', 'C#3', 'E3', 'G#2'], pad: ['A3', 'C#4', 'E4', 'F#4'], arp: ['A3', 'C#4', 'E4', 'F#4'] },
};

// 마디별 코드 진행 (총 50마디 = 200박, 124 BPM 기준 약 96.8초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박): 로즈EP 콤핑과 워킹 베이스 도입
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'G6', section: 'intro' },
  { bar: 2, chord: 'Em7', section: 'intro' },
  { bar: 3, chord: 'Am7', section: 'intro' },
  // 1절 (마디 4~11, 16~48박): 비브라폰 스윙 리드 + 림샷
  { bar: 4, chord: 'Fmaj7', section: 'verse' },
  { bar: 5, chord: 'G7', section: 'verse' },
  { bar: 6, chord: 'Em7', section: 'verse' },
  { bar: 7, chord: 'Am7', section: 'verse' },
  { bar: 8, chord: 'Dm7', section: 'verse' },
  { bar: 9, chord: 'G7', section: 'verse' },
  { bar: 10, chord: 'Cmaj7', section: 'verse' },
  { bar: 11, chord: 'G7', section: 'verse' },
  // 프리코러스 (마디 12~13, 48~56박): 브라스 스탭 + 라이저 + 마지막 1박 정적
  { bar: 12, chord: 'Fmaj7', section: 'pre' },
  { bar: 13, chord: 'G7', section: 'preBreak' },
  // 1코러스 (마디 14~21, 56~88박): 스윙 빅밴드 팝 훅
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  { bar: 18, chord: 'Dm7', section: 'chorus' },
  { bar: 19, chord: 'G7', section: 'chorus' },
  { bar: 20, chord: 'Cmaj7', section: 'chorus' },
  { bar: 21, chord: 'Am7', section: 'chorus' },
  // 재즈 브릿지 (마디 22~25, 88~104박): 로즈EP 솔로와 워킹 베이스 여백
  { bar: 22, chord: 'Dm7', section: 'bridge' },
  { bar: 23, chord: 'G7', section: 'bridge' },
  { bar: 24, chord: 'Em7', section: 'bridge' },
  { bar: 25, chord: 'Am7', section: 'bridge' },
  // 2절 콜앤리스폰스 (마디 26~31, 104~128박)
  { bar: 26, chord: 'Fmaj7', section: 'verse2' },
  { bar: 27, chord: 'G7', section: 'verse2' },
  { bar: 28, chord: 'Em7', section: 'verse2' },
  { bar: 29, chord: 'Am7', section: 'verse2' },
  { bar: 30, chord: 'Dm7', section: 'verse2' },
  { bar: 31, chord: 'G7', section: 'verse2' },
  // 파이널 빌드업 (마디 32~33, 128~136박): D메이저 피벗 A7 + 1박 정적
  { bar: 32, chord: 'Em7', section: 'finalBuild' },
  { bar: 33, chord: 'A7', section: 'finalBreak' },
  // 파이널 클라이막스 (마디 34~45, 136~184박): C -> D (+2반음 전조!) 스윙 피날레
  { bar: 34, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 35, chord: 'A7', section: 'finalChorus' },
  { bar: 36, chord: 'Fsm7', section: 'finalChorus' },
  { bar: 37, chord: 'Bm7', section: 'finalChorus' },
  { bar: 38, chord: 'Em7D', section: 'finalChorus' },
  { bar: 39, chord: 'A7', section: 'finalChorus' },
  { bar: 40, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 41, chord: 'Bm7', section: 'finalChorus' },
  { bar: 42, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'A7', section: 'finalChorus' },
  { bar: 44, chord: 'Fsm7', section: 'finalChorus' },
  { bar: 45, chord: 'Bm7', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 46~49, 184~200박): D 메이저 재지 여운
  { bar: 46, chord: 'Em7D', section: 'outro' },
  { bar: 47, chord: 'A6', section: 'outro' },
  { bar: 48, chord: 'Gmaj7', section: 'outro' },
  { bar: 49, chord: 'Dmaj7', section: 'ending' },
];

// 스윙 주선율 이벤트 (모든 8분 오프비트는 +0.667, 중음역 C4~E5 중심!)
const MELODY_EVENTS = [
  // 인트로 (마디 0~3): 로즈EP 워밍업과 여백
  { beat: sw(0, 0), duration: 1.5, note: 'A4', instrument: 'rhodes', gain: 0.25 },
  { beat: sw(0, 1, true), duration: 0.8, note: 'C5', instrument: 'rhodes', gain: 0.24 },
  { beat: sw(1, 0), duration: 1.5, note: 'D5', instrument: 'rhodes', gain: 0.26 },
  { beat: sw(2, 0), duration: 1.2, note: 'B4', instrument: 'vibraphone', gain: 0.26 },
  { beat: sw(2, 2, true), duration: 0.9, note: 'G4', instrument: 'vibraphone', gain: 0.25 },
  { beat: sw(3, 0), duration: 1.8, note: 'C5', instrument: 'vibraphone', gain: 0.27 },

  // 1절 (마디 4~11): 통통 튀는 비브라폰 스윙 선율
  { beat: sw(4, 0), duration: 0.65, note: 'E4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(4, 0, true), duration: 0.35, note: 'G4', instrument: 'vibraphone', gain: 0.28 },
  { beat: sw(4, 1), duration: 0.65, note: 'A4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(4, 2, true), duration: 0.5, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(4, 3), duration: 0.7, note: 'A4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(5, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(5, 1, true), duration: 0.4, note: 'D5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(5, 2), duration: 1.2, note: 'G4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(6, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(6, 0, true), duration: 0.35, note: 'G4', instrument: 'vibraphone', gain: 0.28 },
  { beat: sw(6, 1), duration: 0.65, note: 'E4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(6, 2, true), duration: 0.5, note: 'G4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(6, 3), duration: 0.7, note: 'B4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(7, 0), duration: 0.9, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(7, 1, true), duration: 0.45, note: 'A4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(7, 2), duration: 1.2, note: 'E4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(8, 0), duration: 0.65, note: 'F4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(8, 0, true), duration: 0.35, note: 'A4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(8, 1), duration: 0.65, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(8, 2, true), duration: 0.5, note: 'D5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(8, 3), duration: 0.7, note: 'C5', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(9, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(9, 1, true), duration: 0.4, note: 'A4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(9, 2), duration: 1.2, note: 'G4', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(10, 0), duration: 0.65, note: 'G4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(10, 1, true), duration: 0.4, note: 'B4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(10, 2), duration: 1.2, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(11, 0), duration: 0.65, note: 'D5', instrument: 'brass', gain: 0.30 },
  { beat: sw(11, 1, true), duration: 0.4, note: 'B4', instrument: 'brass', gain: 0.29 },
  { beat: sw(11, 2), duration: 1.2, note: 'D5', instrument: 'vibraphone', gain: 0.31 },

  // 프리코러스 (마디 12~13, 55~56박 무음 브레이크!)
  { beat: sw(12, 0), duration: 0.65, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(12, 1), duration: 0.65, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(12, 1, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(12, 2), duration: 0.7, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(12, 3), duration: 0.7, note: 'E5', instrument: 'brass', gain: 0.31 },
  { beat: sw(13, 0), duration: 0.65, note: 'D5', instrument: 'brass', gain: 0.32 },
  { beat: sw(13, 1), duration: 0.65, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: sw(13, 2), duration: 0.8, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(13, 2), duration: 0.8, note: 'F4', instrument: 'brass', gain: 0.29 },

  // 1코러스 (마디 14~21): 빅밴드 스윙 팝 훅 (비브라폰 + 브라스 스탭!)
  { beat: sw(14, 0), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(14, 0), duration: 0.55, note: 'C5', instrument: 'brass', gain: 0.28 },
  { beat: sw(14, 1, true), duration: 0.4, note: 'D5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(14, 2), duration: 0.65, note: 'C5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(14, 3, true), duration: 0.4, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(15, 0), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(15, 1), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(15, 2, true), duration: 0.5, note: 'G4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(15, 3), duration: 0.7, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: sw(16, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(16, 0), duration: 0.55, note: 'G4', instrument: 'brass', gain: 0.28 },
  { beat: sw(16, 1, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(16, 2), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(16, 3, true), duration: 0.4, note: 'B4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(17, 0), duration: 0.65, note: 'C5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(17, 1), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(17, 2, true), duration: 0.5, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(17, 3), duration: 0.7, note: 'A4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(18, 0), duration: 0.65, note: 'F5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(18, 0), duration: 0.55, note: 'A4', instrument: 'brass', gain: 0.28 },
  { beat: sw(18, 1, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(18, 2), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(18, 3, true), duration: 0.4, note: 'C5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(19, 0), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(19, 1), duration: 0.65, note: 'F5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(19, 2), duration: 1.2, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: sw(20, 0), duration: 0.85, note: 'E5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(20, 0), duration: 0.85, note: 'G4', instrument: 'brass', gain: 0.29 },
  { beat: sw(20, 1, true), duration: 0.45, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(20, 2), duration: 1.2, note: 'G4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(21, 0), duration: 0.85, note: 'C5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(21, 2), duration: 1.4, note: 'E5', instrument: 'vibraphone', gain: 0.34 },

  // 재즈 브릿지 (마디 22~25): 로즈EP 솔로와 호흡 여백
  { beat: sw(22, 0), duration: 1.6, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: sw(22, 2, true), duration: 0.9, note: 'A4', instrument: 'rhodes', gain: 0.28 },
  { beat: sw(23, 0), duration: 1.6, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: sw(24, 0), duration: 1.6, note: 'B4', instrument: 'rhodes', gain: 0.28 },
  { beat: sw(24, 2, true), duration: 0.9, note: 'G4', instrument: 'rhodes', gain: 0.27 },
  { beat: sw(25, 0), duration: 1.8, note: 'E4', instrument: 'rhodes', gain: 0.28 },
  { beat: sw(25, 3), duration: 0.8, note: 'A4', instrument: 'vibraphone', gain: 0.29 },

  // 2절 콜앤리스폰스 (마디 26~31): 비브라폰 질문 -> 브라스 응답
  { beat: sw(26, 0), duration: 0.65, note: 'A4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(26, 0, true), duration: 0.35, note: 'C5', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(26, 1), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(26, 2, true), duration: 0.5, note: 'C5', instrument: 'brass', gain: 0.29 },
  { beat: sw(26, 3), duration: 0.65, note: 'A4', instrument: 'brass', gain: 0.29 },
  { beat: sw(27, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(27, 1, true), duration: 0.4, note: 'D5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(27, 2), duration: 0.7, note: 'F5', instrument: 'brass', gain: 0.30 },
  { beat: sw(27, 3, true), duration: 0.4, note: 'D5', instrument: 'brass', gain: 0.29 },
  { beat: sw(28, 0), duration: 0.65, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(28, 1), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(28, 2, true), duration: 0.5, note: 'D5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(28, 3), duration: 0.7, note: 'B4', instrument: 'brass', gain: 0.30 },
  { beat: sw(29, 0), duration: 0.65, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(29, 0, true), duration: 0.35, note: 'A4', instrument: 'vibraphone', gain: 0.30 },
  { beat: sw(29, 1), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(29, 2), duration: 1.2, note: 'C5', instrument: 'rhodes', gain: 0.30 },
  { beat: sw(30, 0), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.32 },
  { beat: sw(30, 1, true), duration: 0.4, note: 'F5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(30, 2), duration: 0.65, note: 'A4', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(30, 3, true), duration: 0.4, note: 'C5', instrument: 'brass', gain: 0.30 },
  { beat: sw(31, 0), duration: 0.65, note: 'D5', instrument: 'brass', gain: 0.32 },
  { beat: sw(31, 1), duration: 0.65, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: sw(31, 2), duration: 1.2, note: 'G4', instrument: 'vibraphone', gain: 0.31 },

  // 파이널 빌드업 (마디 32~33, A7 피벗, 135~136박 정적!)
  { beat: sw(32, 0), duration: 0.65, note: 'B4', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(32, 1), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(32, 1, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(32, 2), duration: 0.7, note: 'G5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(32, 3), duration: 0.7, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: sw(33, 0), duration: 0.65, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: sw(33, 1), duration: 0.65, note: 'C#5', instrument: 'brass', gain: 0.35 },
  { beat: sw(33, 2), duration: 0.8, note: 'E5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(33, 2), duration: 0.8, note: 'G4', instrument: 'brass', gain: 0.32 },

  // 파이널 클라이막스 (마디 34~45): C -> D (+2반음 전조!) 스윙 빅밴드 피날레
  { beat: sw(34, 0), duration: 0.65, note: 'F#5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(34, 0), duration: 0.55, note: 'D5', instrument: 'brass', gain: 0.31 },
  { beat: sw(34, 1, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(34, 2), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(34, 3, true), duration: 0.4, note: 'B4', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(35, 0), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(35, 1), duration: 0.65, note: 'C#5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(35, 2, true), duration: 0.5, note: 'A4', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(35, 3), duration: 0.7, note: 'C#5', instrument: 'brass', gain: 0.33 },
  { beat: sw(36, 0), duration: 0.65, note: 'C#5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(36, 0), duration: 0.55, note: 'A4', instrument: 'brass', gain: 0.30 },
  { beat: sw(36, 1, true), duration: 0.4, note: 'F#5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(36, 2), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(36, 3, true), duration: 0.4, note: 'C#5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(37, 0), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(37, 1), duration: 0.65, note: 'F#5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(37, 2, true), duration: 0.5, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(37, 3), duration: 0.7, note: 'B4', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(38, 0), duration: 0.65, note: 'G5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(38, 0), duration: 0.55, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: sw(38, 1, true), duration: 0.4, note: 'F#5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(38, 2), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(38, 3, true), duration: 0.4, note: 'D5', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(39, 0), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(39, 1), duration: 0.65, note: 'G5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(39, 2), duration: 1.2, note: 'C#5', instrument: 'brass', gain: 0.34 },
  { beat: sw(40, 0), duration: 0.85, note: 'F#5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(40, 0), duration: 0.85, note: 'A4', instrument: 'brass', gain: 0.31 },
  { beat: sw(40, 1, true), duration: 0.45, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(40, 2), duration: 1.2, note: 'A4', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(41, 0), duration: 0.85, note: 'D5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(41, 2), duration: 1.2, note: 'F#5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(42, 0), duration: 0.65, note: 'G5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(42, 0), duration: 0.55, note: 'D5', instrument: 'brass', gain: 0.31 },
  { beat: sw(42, 1, true), duration: 0.4, note: 'F#5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(42, 2), duration: 0.65, note: 'D5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(42, 3, true), duration: 0.4, note: 'B4', instrument: 'vibraphone', gain: 0.33 },
  { beat: sw(43, 0), duration: 0.65, note: 'E5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(43, 1), duration: 0.65, note: 'G5', instrument: 'vibraphone', gain: 0.36 },
  { beat: sw(43, 2, true), duration: 0.5, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: sw(43, 3), duration: 0.7, note: 'C#5', instrument: 'brass', gain: 0.32 },
  { beat: sw(44, 0), duration: 0.65, note: 'F#5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(44, 1, true), duration: 0.4, note: 'C#5', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(44, 2), duration: 0.65, note: 'A4', instrument: 'vibraphone', gain: 0.34 },
  { beat: sw(44, 3, true), duration: 0.4, note: 'E5', instrument: 'vibraphone', gain: 0.35 },
  { beat: sw(45, 0), duration: 1.4, note: 'D5', instrument: 'vibraphone', gain: 0.37 },
  { beat: sw(45, 0), duration: 1.4, note: 'F#4', instrument: 'brass', gain: 0.32 },
  { beat: sw(45, 2), duration: 1.4, note: 'A4', instrument: 'vibraphone', gain: 0.34 },

  // 아웃트로 & 엔딩 (마디 46~49): D 메이저 재지 여운
  { beat: sw(46, 0), duration: 1.4, note: 'G5', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(46, 2, true), duration: 0.8, note: 'E5', instrument: 'rhodes', gain: 0.28 },
  { beat: sw(47, 0), duration: 1.4, note: 'F#5', instrument: 'vibraphone', gain: 0.29 },
  { beat: sw(47, 2, true), duration: 0.8, note: 'C#5', instrument: 'rhodes', gain: 0.27 },
  { beat: sw(48, 0), duration: 1.6, note: 'D5', instrument: 'vibraphone', gain: 0.28 },
  { beat: sw(49, 0), duration: 3.2, note: 'F#5', instrument: 'vibraphone', gain: 0.31 },
  { beat: sw(49, 0), duration: 3.2, note: 'D5', instrument: 'rhodes', gain: 0.28 },
];

// 반주(SF 4종: rhodes, vibraphone, acousticBass, brass + 내장 스윙 드럼·라이저·크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 크래시 및 빌드업 라이저
  events.push({ beat: sw(12, 0), duration: 6.5, note: null, instrument: 'riser', gain: 0.24 });
  events.push({ beat: sw(14, 0), duration: 2.5, note: null, instrument: 'crash', gain: 0.32 });
  events.push({ beat: sw(32, 0), duration: 6.5, note: null, instrument: 'riser', gain: 0.30 });
  events.push({ beat: sw(34, 0), duration: 2.8, note: null, instrument: 'crash', gain: 0.38 });
  events.push({ beat: sw(42, 0), duration: 2.4, note: null, instrument: 'crash', gain: 0.30 });

  for (const item of PROGRESSION) {
    const startBeat = sw(item.bar, 0);
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isPreBreak = sec === 'preBreak';
    const isFinalBreak = sec === 'finalBreak';
    const isBreakBar = isPreBreak || isFinalBreak;
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = sec === 'bridge';
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';

    // 1. 로즈EP 스윙 콤핑 (찰스턴 + 셋잇단 오프비트 .667)
    if (isEnding) {
      for (const padNote of chord.pad) {
        events.push({ beat: startBeat, duration: 3.6, note: padNote, instrument: 'rhodes', gain: 0.12 });
      }
    } else if (isBreakBar) {
      for (const padNote of chord.pad) {
        events.push({ beat: startBeat, duration: 1.4, note: padNote, instrument: 'rhodes', gain: 0.11 });
        events.push({ beat: sw(item.bar, 1, true), duration: 1.0, note: padNote, instrument: 'rhodes', gain: 0.115 });
      }
    } else {
      const compGain = isFinalChorus ? 0.115 : isChorus ? 0.105 : isBridge ? 0.10 : 0.09;
      const compPattern = isIntro || isOutro
        ? [sw(item.bar, 0)]
        : [sw(item.bar, 0), sw(item.bar, 1, true), sw(item.bar, 2, true)];
      compPattern.forEach((beat, idx) => {
        for (const padNote of chord.pad) {
          events.push({
            beat,
            duration: idx === 0 ? 1.1 : 0.45,
            note: padNote,
            instrument: 'rhodes',
            gain: idx === 0 ? compGain : compGain * 0.85,
          });
        }
      });
    }

    // 2. 워킹 콘트라베이스 (매 4분음표 0, 1, 2, 3 순차 진행!)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.5, note: chord.walk[0], instrument: 'acousticBass', gain: 0.34 });
    } else if (isBreakBar) {
      for (let i = 0; i < 3; i += 1) {
        events.push({
          beat: sw(item.bar, i),
          duration: 0.85,
          note: chord.walk[i],
          instrument: 'acousticBass',
          gain: 0.32,
        });
      }
    } else {
      const bGain = isFinalChorus ? 0.34 : isChorus ? 0.31 : isBridge ? 0.25 : 0.27;
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: sw(item.bar, i),
          duration: 0.88,
          note: chord.walk[i],
          instrument: 'acousticBass',
          gain: i === 0 || i === 2 ? bGain : bGain * 0.90,
        });
      }
    }

    // 3. 빅밴드 브라스 스윙 스탭 (코러스 & 파이널)
    if (isAnyChorus) {
      const brGain = isFinalChorus ? 0.145 : 0.12;
      events.push({ beat: sw(item.bar, 0), duration: 0.36, note: chord.arp[2], instrument: 'brass', gain: brGain });
      events.push({
        beat: sw(item.bar, 2, true),
        duration: 0.32,
        note: chord.arp[3],
        instrument: 'brass',
        gain: brGain * 0.9,
      });
    }

    // 4. 스윙 재즈 드럼 (라이드/햇: 0, 1, 1.667, 2, 3, 3.667!)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.36 });
      events.push({ beat: startBeat, duration: 0.6, note: null, instrument: 'openHat', gain: 0.15 });
      continue;
    }

    if (isBreakBar) {
      events.push({ beat: sw(item.bar, 0), duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      const rollBeats = [
        sw(item.bar, 0),
        sw(item.bar, 0, true),
        sw(item.bar, 1),
        sw(item.bar, 1, true),
        sw(item.bar, 2),
        sw(item.bar, 2, true),
      ];
      rollBeats.forEach((b, idx) => {
        events.push({
          beat: b,
          duration: 0.12,
          note: null,
          instrument: 'snare',
          gain: 0.20 + idx * 0.032,
        });
      });
      continue;
    }

    // 진짜 스윙 라이드/브러시 패턴: 0, 1, 1.667, 2, 3, 3.667
    const hatGain = isFinalChorus ? 0.14 : isChorus ? 0.125 : isBridge ? 0.08 : 0.105;
    const swingHatPattern = [
      { beat: 0, off: false, scale: 1.0 },
      { beat: 1, off: false, scale: 1.05 },
      { beat: 1, off: true, scale: 0.72 },
      { beat: 2, off: false, scale: 0.95 },
      { beat: 3, off: false, scale: 1.05 },
      { beat: 3, off: true, scale: 0.72 },
    ];
    swingHatPattern.forEach((p) => {
      events.push({
        beat: sw(item.bar, p.beat, p.off),
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: hatGain * p.scale,
      });
    });

    if (isAnyChorus) {
      events.push({
        beat: sw(item.bar, 1, true),
        duration: 0.18,
        note: null,
        instrument: 'openHat',
        gain: isFinalChorus ? 0.14 : 0.11,
      });
      events.push({
        beat: sw(item.bar, 3, true),
        duration: 0.18,
        note: null,
        instrument: 'openHat',
        gain: isFinalChorus ? 0.15 : 0.12,
      });
    }

    // 페더링 킥 & 2·4박 림샷/스네어 전환
    if (!isIntro) {
      events.push({
        beat: sw(item.bar, 0),
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isAnyChorus ? 0.48 : 0.40,
      });
      if (isAnyChorus) {
        events.push({ beat: sw(item.bar, 2, true), duration: 0.16, note: null, instrument: 'kick', gain: 0.34 });
        const snGain = isFinalChorus ? 0.28 : 0.24;
        events.push({ beat: sw(item.bar, 1), duration: 0.14, note: null, instrument: 'snare', gain: snGain });
        events.push({ beat: sw(item.bar, 3), duration: 0.14, note: null, instrument: 'snare', gain: snGain * 1.05 });
      } else if (!isOutro) {
        events.push({
          beat: sw(item.bar, 1),
          duration: 0.1,
          note: null,
          instrument: 'rimshot',
          gain: isBridge ? 0.16 : 0.22,
        });
        events.push({
          beat: sw(item.bar, 3),
          duration: 0.1,
          note: null,
          instrument: 'rimshot',
          gain: isBridge ? 0.18 : 0.24,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 보통(Lv.3) 스윙 채보 (모든 오프비트 +0.667, 도약·연타·호흡 여백 반영, 총 199개 노트)
const NOTES = [
  // 인트로 (마디 0~3, 호흡 여백!)
  { beat: sw(0, 0), lane: 0, length: 1.0 },
  { beat: sw(0, 1, true), lane: 2 },
  { beat: sw(1, 0), lane: 3, length: 1.2 },
  { beat: sw(2, 0), lane: 1 },
  { beat: sw(2, 2, true), lane: 3 },
  { beat: sw(3, 0), lane: 0, length: 1.5 },

  // 1절 (마디 4~11): 2:1 스윙 바운스 리듬
  { beat: sw(4, 0), lane: 1 },
  { beat: sw(4, 0, true), lane: 2 },
  { beat: sw(4, 1), lane: 3 },
  { beat: sw(4, 2, true), lane: 1 },
  { beat: sw(4, 3), lane: 2 },
  { beat: sw(5, 0), lane: 2 },
  { beat: sw(5, 1, true), lane: 0 },
  { beat: sw(5, 2), lane: 3, length: 1.0 },
  { beat: sw(6, 0), lane: 3 },
  { beat: sw(6, 0, true), lane: 2 },
  { beat: sw(6, 1), lane: 0 },
  { beat: sw(6, 2, true), lane: 1 },
  { beat: sw(6, 3), lane: 0 },
  { beat: sw(6, 3, true), lane: 2 },
  { beat: sw(7, 0), lane: 1 },
  { beat: sw(7, 1, true), lane: 3 },
  { beat: sw(7, 2), lane: 2, length: 1.0 },
  { beat: sw(8, 0), lane: 0 },
  { beat: sw(8, 0, true), lane: 1 },
  { beat: sw(8, 1), lane: 3 },
  { beat: sw(8, 2, true), lane: 2 },
  { beat: sw(8, 3), lane: 3 },
  { beat: sw(9, 0), lane: 1 },
  { beat: sw(9, 1, true), lane: 1 },
  { beat: sw(9, 2), lane: 3 },
  { beat: sw(9, 3, true), lane: 2 },
  { beat: sw(10, 0), lane: 0 },
  { beat: sw(10, 1, true), lane: 2 },
  { beat: sw(10, 2), lane: 1 },
  { beat: sw(10, 3, true), lane: 3 },
  { beat: sw(11, 0), lane: 3 },
  { beat: sw(11, 1, true), lane: 2 },
  { beat: sw(11, 2), lane: 0, length: 1.0 },

  // 프리코러스 (마디 12~13, 55~56박 무음 브레이크)
  { beat: sw(12, 0), lane: 0 },
  { beat: sw(12, 1), lane: 2 },
  { beat: sw(12, 1, true), lane: 3 },
  { beat: sw(12, 2), lane: 1 },
  { beat: sw(12, 3), lane: 2 },
  { beat: sw(12, 3, true), lane: 0 },
  { beat: sw(13, 0), lane: 0 },
  { beat: sw(13, 1), lane: 2 },
  { beat: sw(13, 2), lane: 1 },
  { beat: sw(13, 2), lane: 3 },

  // 1코러스 (마디 14~21): 빅밴드 스윙 훅 (동시타 + 점프 + 잭 + .667 바운스!)
  { beat: sw(14, 0), lane: 0 },
  { beat: sw(14, 0), lane: 3 },
  { beat: sw(14, 0, true), lane: 2 },
  { beat: sw(14, 1, true), lane: 1 },
  { beat: sw(14, 2), lane: 3 },
  { beat: sw(14, 3, true), lane: 2 },
  { beat: sw(15, 0), lane: 2 },
  { beat: sw(15, 1), lane: 2 },
  { beat: sw(15, 1, true), lane: 1 },
  { beat: sw(15, 2, true), lane: 0 },
  { beat: sw(15, 3), lane: 3 },
  { beat: sw(16, 0), lane: 1 },
  { beat: sw(16, 0), lane: 3 },
  { beat: sw(16, 0, true), lane: 2 },
  { beat: sw(16, 1, true), lane: 0 },
  { beat: sw(16, 2), lane: 2 },
  { beat: sw(16, 3, true), lane: 3 },
  { beat: sw(17, 0), lane: 1 },
  { beat: sw(17, 1), lane: 2 },
  { beat: sw(17, 1, true), lane: 3 },
  { beat: sw(17, 2, true), lane: 0 },
  { beat: sw(17, 3), lane: 2 },
  { beat: sw(18, 0), lane: 0 },
  { beat: sw(18, 0), lane: 2 },
  { beat: sw(18, 0, true), lane: 1 },
  { beat: sw(18, 1, true), lane: 3 },
  { beat: sw(18, 2), lane: 2 },
  { beat: sw(18, 3, true), lane: 0 },
  { beat: sw(19, 0), lane: 2 },
  { beat: sw(19, 1), lane: 1 },
  { beat: sw(19, 1, true), lane: 0 },
  { beat: sw(19, 2), lane: 3, length: 1.0 },
  { beat: sw(20, 0), lane: 0 },
  { beat: sw(20, 0), lane: 3 },
  { beat: sw(20, 1, true), lane: 2 },
  { beat: sw(20, 2), lane: 1 },
  { beat: sw(20, 3, true), lane: 3 },
  { beat: sw(21, 0), lane: 1 },
  { beat: sw(21, 1, true), lane: 2 },
  { beat: sw(21, 2), lane: 3, length: 1.0 },

  // 재즈 브릿지 (마디 22~25, 2박 이상 호흡 여백!)
  { beat: sw(22, 0), lane: 2, length: 1.2 },
  { beat: sw(22, 2, true), lane: 0 },
  { beat: sw(23, 0), lane: 3, length: 1.2 },
  { beat: sw(24, 0), lane: 1, length: 1.2 },
  { beat: sw(24, 2, true), lane: 2 },
  { beat: sw(25, 0), lane: 0, length: 1.4 },
  { beat: sw(25, 3), lane: 2 },

  // 2절 콜앤리스폰스 (마디 26~31)
  { beat: sw(26, 0), lane: 0 },
  { beat: sw(26, 0, true), lane: 2 },
  { beat: sw(26, 1), lane: 3 },
  { beat: sw(26, 2, true), lane: 2 },
  { beat: sw(26, 3), lane: 1 },
  { beat: sw(27, 0), lane: 1 },
  { beat: sw(27, 1, true), lane: 3 },
  { beat: sw(27, 2), lane: 0 },
  { beat: sw(27, 3, true), lane: 2 },
  { beat: sw(28, 0), lane: 2 },
  { beat: sw(28, 1), lane: 1 },
  { beat: sw(28, 2, true), lane: 3 },
  { beat: sw(28, 3), lane: 2 },
  { beat: sw(28, 3, true), lane: 1 },
  { beat: sw(29, 0), lane: 3 },
  { beat: sw(29, 0, true), lane: 3 },
  { beat: sw(29, 1), lane: 1 },
  { beat: sw(29, 2), lane: 2, length: 1.0 },
  { beat: sw(30, 0), lane: 0 },
  { beat: sw(30, 1, true), lane: 2 },
  { beat: sw(30, 2), lane: 1 },
  { beat: sw(30, 3, true), lane: 3 },
  { beat: sw(31, 0), lane: 1 },
  { beat: sw(31, 1), lane: 2 },
  { beat: sw(31, 1, true), lane: 3 },
  { beat: sw(31, 2), lane: 0, length: 1.0 },

  // 파이널 빌드업 (마디 32~33, 135~136박 정적)
  { beat: sw(32, 0), lane: 0 },
  { beat: sw(32, 1), lane: 2 },
  { beat: sw(32, 1, true), lane: 3 },
  { beat: sw(32, 2), lane: 1 },
  { beat: sw(32, 3), lane: 2 },
  { beat: sw(32, 3, true), lane: 0 },
  { beat: sw(33, 0), lane: 0 },
  { beat: sw(33, 1), lane: 2 },
  { beat: sw(33, 2), lane: 0 },
  { beat: sw(33, 2), lane: 3 },

  // 파이널 클라이막스 (마디 34~45): C -> D 전조 빅밴드 피날레!
  { beat: sw(34, 0), lane: 0 },
  { beat: sw(34, 0), lane: 3 },
  { beat: sw(34, 0, true), lane: 2 },
  { beat: sw(34, 1, true), lane: 1 },
  { beat: sw(34, 2), lane: 3 },
  { beat: sw(34, 3, true), lane: 2 },
  { beat: sw(35, 0), lane: 2 },
  { beat: sw(35, 1), lane: 1 },
  { beat: sw(35, 1, true), lane: 0 },
  { beat: sw(35, 2, true), lane: 3 },
  { beat: sw(35, 3), lane: 2 },
  { beat: sw(36, 0), lane: 1 },
  { beat: sw(36, 0), lane: 3 },
  { beat: sw(36, 0, true), lane: 2 },
  { beat: sw(36, 1, true), lane: 0 },
  { beat: sw(36, 2), lane: 2 },
  { beat: sw(36, 3, true), lane: 3 },
  { beat: sw(37, 0), lane: 1 },
  { beat: sw(37, 1), lane: 2 },
  { beat: sw(37, 1, true), lane: 3 },
  { beat: sw(37, 2, true), lane: 0 },
  { beat: sw(37, 3), lane: 2 },
  { beat: sw(38, 0), lane: 0 },
  { beat: sw(38, 0), lane: 2 },
  { beat: sw(38, 0, true), lane: 1 },
  { beat: sw(38, 1, true), lane: 3 },
  { beat: sw(38, 2), lane: 2 },
  { beat: sw(38, 3, true), lane: 0 },
  { beat: sw(39, 0), lane: 2 },
  { beat: sw(39, 1), lane: 2 },
  { beat: sw(39, 1, true), lane: 1 },
  { beat: sw(39, 2), lane: 0 },
  { beat: sw(39, 3, true), lane: 2 },
  { beat: sw(40, 0), lane: 1 },
  { beat: sw(40, 0), lane: 3 },
  { beat: sw(40, 0, true), lane: 2 },
  { beat: sw(40, 1, true), lane: 0 },
  { beat: sw(40, 2), lane: 2, length: 1.0 },
  { beat: sw(41, 0), lane: 3 },
  { beat: sw(41, 1, true), lane: 2 },
  { beat: sw(41, 2), lane: 1, length: 1.0 },
  { beat: sw(42, 0), lane: 0 },
  { beat: sw(42, 0), lane: 3 },
  { beat: sw(42, 0, true), lane: 1 },
  { beat: sw(42, 1, true), lane: 2 },
  { beat: sw(42, 2), lane: 0 },
  { beat: sw(42, 3, true), lane: 3 },
  { beat: sw(43, 0), lane: 1 },
  { beat: sw(43, 1), lane: 3 },
  { beat: sw(43, 1, true), lane: 2 },
  { beat: sw(43, 2, true), lane: 0 },
  { beat: sw(43, 3), lane: 2 },
  { beat: sw(44, 0), lane: 3 },
  { beat: sw(44, 0, true), lane: 2 },
  { beat: sw(44, 1, true), lane: 1 },
  { beat: sw(44, 2), lane: 0 },
  { beat: sw(44, 3, true), lane: 2 },
  { beat: sw(45, 0), lane: 0, length: 1.0 },
  { beat: sw(45, 0), lane: 3, length: 1.0 },
  { beat: sw(45, 2), lane: 1, length: 1.0 },

  // 아웃트로 & 엔딩 (마디 46~49)
  { beat: sw(46, 0), lane: 2, length: 1.0 },
  { beat: sw(46, 2, true), lane: 0 },
  { beat: sw(47, 0), lane: 3, length: 1.0 },
  { beat: sw(47, 2, true), lane: 1 },
  { beat: sw(48, 0), lane: 2, length: 1.5 },
  { beat: sw(49, 0), lane: 0, length: 2.8 },
  { beat: sw(49, 0), lane: 3, length: 2.8 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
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

export const pastelBreeze = {
  id: 'pastel-breeze',
  title: '파스텔 브리즈',
  subtitle: 'Pastel Breeze',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '스윙 재즈 팝',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#ff9ebb',
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
