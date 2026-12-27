// 별빛 교향곡 - 웅장한 에픽 오케스트라 / 판타지 보스전 오리지널 곡 및 4키 채보 (어려움 Lv.5)

const BPM = 138;
const DURATION_SEC = 54;
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (D 마이너 / F 메이저 에픽 오케스트라 진행)
const CHORDS = {
  Dm: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'D4'],
    arp: ['D3', 'F3', 'A3', 'D4'],
  },
  Bb: {
    bass: 'Bb1',
    timpani: 'Bb2',
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    arp: ['Bb2', 'D3', 'F3', 'Bb3'],
  },
  F: {
    bass: 'F2',
    timpani: 'F2',
    pad: ['F3', 'A3', 'C4', 'F4'],
    arp: ['F3', 'A3', 'C4', 'F4'],
  },
  C: {
    bass: 'C2',
    timpani: 'C2',
    pad: ['C3', 'E3', 'G3', 'C4'],
    arp: ['C3', 'E3', 'G3', 'C4'],
  },
  Gm: {
    bass: 'G2',
    timpani: 'G2',
    pad: ['G3', 'Bb3', 'D4', 'G4'],
    arp: ['G3', 'Bb3', 'D4', 'G4'],
  },
  A7: {
    bass: 'A1',
    timpani: 'A2',
    pad: ['A2', 'C#3', 'E3', 'G3'],
    arp: ['A2', 'C#3', 'E3', 'G3'],
  },
  DmAdd9: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'E4'],
    arp: ['D3', 'F3', 'A3', 'E4'],
  },
};

// 마디별 코드 진행 (총 31마디 = 124박, 약 53.9초)
const PROGRESSION = [
  // 인트로: 비장한 스트링 + 팀파니 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'intro' },
  { bar: 1, chord: 'Bb', section: 'intro' },
  { bar: 2, chord: 'Gm', section: 'intro' },
  { bar: 3, chord: 'A7', section: 'intro' },
  // A 파트 1: 질주하는 바로크 하프 + 스트링 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Dm', section: 'verseA' },
  { bar: 5, chord: 'Bb', section: 'verseA' },
  { bar: 6, chord: 'F', section: 'verseA' },
  { bar: 7, chord: 'C', section: 'verseA' },
  // A 파트 2: 고조되는 전장 리듬 (마디 8~11, 32~48박)
  { bar: 8, chord: 'Gm', section: 'verseA' },
  { bar: 9, chord: 'Dm', section: 'verseA' },
  { bar: 10, chord: 'Bb', section: 'verseA' },
  { bar: 11, chord: 'A7', section: 'verseA' },
  // 브릿지: 감동적인 F 메이저 전환 (마디 12~17, 48~72박)
  { bar: 12, chord: 'F', section: 'bridge' },
  { bar: 13, chord: 'C', section: 'bridge' },
  { bar: 14, chord: 'Dm', section: 'bridge' },
  { bar: 15, chord: 'Bb', section: 'bridge' },
  { bar: 16, chord: 'Gm', section: 'bridge' },
  { bar: 17, chord: 'A7', section: 'bridge' },
  // 클라이맥스 1: 폭발적인 풀 오케스트라 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Dm', section: 'climax' },
  { bar: 19, chord: 'F', section: 'climax' },
  { bar: 20, chord: 'Bb', section: 'climax' },
  { bar: 21, chord: 'A7', section: 'climax' },
  // 클라이맥스 2: 최후의 결전 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Dm', section: 'climax' },
  { bar: 23, chord: 'Bb', section: 'climax' },
  { bar: 24, chord: 'Gm', section: 'climax' },
  { bar: 25, chord: 'A7', section: 'climax' },
  // 피날레 및 엔딩: 장엄한 대단원 (마디 26~30, 104~124박)
  { bar: 26, chord: 'Dm', section: 'finale' },
  { bar: 27, chord: 'Bb', section: 'finale' },
  { bar: 28, chord: 'C', section: 'finale' },
  { bar: 29, chord: 'A7', section: 'finale' },
  { bar: 30, chord: 'DmAdd9', section: 'ending' },
];

// 오케스트라 메인 멜로디 이벤트 (채보와 매핑된 이벤트는 키음으로 재생되고 반주에서 제외됨)
const MELODY_EVENTS = [
  // 인트로 오프닝 (0~4박, 반주 전용 서막)
  { beat: 0, duration: 2.0, note: 'D5', instrument: 'strings', gain: 0.24 },
  { beat: 2, duration: 1.0, note: 'F5', instrument: 'strings', gain: 0.24 },
  { beat: 3, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.24 },

  // 인트로 워밍업 (4~16박)
  { beat: 4, duration: 1.5, note: 'Bb5', instrument: 'strings', gain: 0.26 },
  { beat: 6, duration: 1.0, note: 'A5', instrument: 'strings', gain: 0.26 },
  { beat: 7, duration: 0.75, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 8, duration: 1.5, note: 'G5', instrument: 'strings', gain: 0.26 },
  { beat: 10, duration: 0.75, note: 'Bb5', instrument: 'pluck', gain: 0.26 },
  { beat: 11, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 12, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 12, duration: 0.75, note: 'E5', instrument: 'strings', gain: 0.22 },
  { beat: 13.5, duration: 0.5, note: 'C#5', instrument: 'pluck', gain: 0.26 },
  { beat: 14, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.26 },
  { beat: 14.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 15, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },

  // A 파트 1 (16~32박)
  { beat: 16, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 16, duration: 0.75, note: 'A4', instrument: 'strings', gain: 0.24 },
  { beat: 17, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 17.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.26 },
  { beat: 18, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.28 },
  { beat: 18.5, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 20, duration: 1.0, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 21, duration: 0.75, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 22, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 22.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 23, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 23.5, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 24, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 24, duration: 0.75, note: 'F5', instrument: 'strings', gain: 0.24 },
  { beat: 25, duration: 0.5, note: 'C5', instrument: 'pluck', gain: 0.26 },
  { beat: 25.5, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 26, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 26.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 28, duration: 1.0, note: 'G5', instrument: 'strings', gain: 0.28 },
  { beat: 30, duration: 0.75, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 31, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },

  // A 파트 2 (32~48박)
  { beat: 32, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 32, duration: 0.75, note: 'D5', instrument: 'strings', gain: 0.24 },
  { beat: 33, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 34, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 34.5, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 36, duration: 1.0, note: 'A5', instrument: 'strings', gain: 0.28 },
  { beat: 37.5, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 38, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 38.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 39, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 40, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 40, duration: 0.75, note: 'F5', instrument: 'strings', gain: 0.24 },
  { beat: 41, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 41.5, duration: 0.5, note: 'Bb5', instrument: 'pluck', gain: 0.28 },
  { beat: 42, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 42.5, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 44, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 44.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 45, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 45.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 46, duration: 1.5, note: 'E6', instrument: 'bell', gain: 0.3 },
  { beat: 46.5, duration: 0.5, note: 'A5', instrument: 'strings', gain: 0.24 },
  { beat: 47, duration: 0.5, note: 'C#6', instrument: 'strings', gain: 0.24 },

  // 브릿지: 감동적인 F 메이저 전환 (48~72박)
  { beat: 48, duration: 2.0, note: 'F5', instrument: 'strings', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 50, duration: 1.25, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 52, duration: 2.0, note: 'G5', instrument: 'strings', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 54, duration: 1.25, note: 'C5', instrument: 'bell', gain: 0.28 },
  { beat: 56, duration: 2.0, note: 'D5', instrument: 'strings', gain: 0.28 },
  { beat: 57, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 57.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 58.5, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'D6', instrument: 'bell', gain: 0.3 },
  { beat: 60, duration: 2.0, note: 'Bb5', instrument: 'strings', gain: 0.28 },
  { beat: 61, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 61.5, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 62.5, duration: 0.75, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 63, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 64, duration: 1.5, note: 'G5', instrument: 'strings', gain: 0.28 },
  { beat: 64, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 66, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 66.5, duration: 0.5, note: 'Bb5', instrument: 'pluck', gain: 0.28 },
  { beat: 67, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 68, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 68.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.28 },
  { beat: 69, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 69.5, duration: 0.5, note: 'G6', instrument: 'bell', gain: 0.3 },
  { beat: 70, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 70.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 71, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 71.5, duration: 0.5, note: 'G6', instrument: 'bell', gain: 0.32 },

  // 클라이맥스 1: 폭발적인 풀 오케스트라 (72~88박)
  { beat: 72, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 72, duration: 0.75, note: 'A5', instrument: 'strings', gain: 0.26 },
  { beat: 73, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 73.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 74, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 74.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 75, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 75.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 76, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 76, duration: 0.75, note: 'C6', instrument: 'strings', gain: 0.26 },
  { beat: 77, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 78, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 78.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 79, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 79.5, duration: 0.5, note: 'F6', instrument: 'bell', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'Bb5', instrument: 'strings', gain: 0.26 },
  { beat: 81, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 81.5, duration: 0.5, note: 'Bb5', instrument: 'pluck', gain: 0.28 },
  { beat: 82, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 82.5, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 84, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 84.5, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.26 },
  { beat: 85, duration: 0.5, note: 'C#6', instrument: 'pluck', gain: 0.28 },
  { beat: 86, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 86.5, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 87.5, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.32 },

  // 클라이맥스 2: 최후의 결전 (88~104박)
  { beat: 88, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 88, duration: 0.75, note: 'D6', instrument: 'strings', gain: 0.26 },
  { beat: 89, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 89.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 90, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 90.5, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 92, duration: 1.5, note: 'D6', instrument: 'strings', gain: 0.3 },
  { beat: 92.5, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.26 },
  { beat: 93, duration: 0.5, note: 'Bb5', instrument: 'pluck', gain: 0.28 },
  { beat: 94, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 94.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 95, duration: 0.75, note: 'F6', instrument: 'bell', gain: 0.32 },
  { beat: 96, duration: 0.75, note: 'G6', instrument: 'bell', gain: 0.32 },
  { beat: 97, duration: 0.5, note: 'F6', instrument: 'lead', gain: 0.3 },
  { beat: 97.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 98, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 98.5, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 100, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 100, duration: 0.75, note: 'C#6', instrument: 'strings', gain: 0.26 },
  { beat: 101, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.26 },
  { beat: 101.5, duration: 0.5, note: 'C#6', instrument: 'pluck', gain: 0.28 },
  { beat: 102, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 102.5, duration: 0.5, note: 'A6', instrument: 'bell', gain: 0.32 },
  { beat: 103, duration: 0.5, note: 'G6', instrument: 'bell', gain: 0.3 },
  { beat: 103.5, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },

  // 피날레 & 엔딩: 장엄한 대단원 (104~124박)
  { beat: 104, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 104, duration: 0.75, note: 'A5', instrument: 'strings', gain: 0.26 },
  { beat: 105.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 106, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 106.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 107, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 108, duration: 1.5, note: 'Bb5', instrument: 'strings', gain: 0.3 },
  { beat: 110, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 111, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.28 },
  { beat: 112, duration: 0.75, note: 'G5', instrument: 'strings', gain: 0.28 },
  { beat: 113, duration: 0.75, note: 'A5', instrument: 'strings', gain: 0.28 },
  { beat: 114, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 116, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 116.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 117, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 117.5, duration: 0.5, note: 'G6', instrument: 'bell', gain: 0.32 },
  { beat: 118, duration: 1.5, note: 'A6', instrument: 'bell', gain: 0.32 },
  { beat: 120, duration: 3.5, note: 'D6', instrument: 'strings', gain: 0.32 },
  { beat: 120, duration: 3.5, note: 'A5', instrument: 'bell', gain: 0.28 },
];

// 반주(오케스트라 스트링, 팀파니, 바로크 하프, 베이스, 행진 드럼) 및 미매핑 멜로디 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isBridge = item.section === 'bridge';
    const isClimax = item.section === 'climax';
    const isFinale = item.section === 'finale';
    const isEnding = item.section === 'ending';
    const isRollBar = item.bar === 3 || item.bar === 11 || item.bar === 17
      || item.bar === 21 || item.bar === 25 || item.bar === 29;

    // 1. 웅장한 풀 오케스트라 스트링 패드
    const stringGain = isClimax || isFinale ? 0.14 : isBridge ? 0.13 : 0.11;
    for (const padNote of chord.pad) {
      if (isClimax) {
        events.push({
          beat: startBeat,
          duration: 1.9,
          note: padNote,
          instrument: 'strings',
          gain: stringGain,
        });
        events.push({
          beat: startBeat + 2,
          duration: 1.9,
          note: padNote,
          instrument: 'strings',
          gain: stringGain * 0.92,
        });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.9 : 3.7,
          note: padNote,
          instrument: 'strings',
          gain: isEnding ? 0.16 : stringGain,
        });
      }
    }

    // 2. 묵직한 콘트라베이스/저음
    if (isClimax) {
      events.push({ beat: startBeat, duration: 1.2, note: chord.bass, instrument: 'bass', gain: 0.36 });
      events.push({ beat: startBeat + 1.5, duration: 0.5, note: chord.bass, instrument: 'bass', gain: 0.28 });
      events.push({ beat: startBeat + 2, duration: 1.0, note: chord.bass, instrument: 'bass', gain: 0.34 });
      events.push({ beat: startBeat + 3, duration: 0.8, note: chord.bass, instrument: 'bass', gain: 0.3 });
    } else if (isVerseA || isFinale) {
      events.push({ beat: startBeat, duration: 1.8, note: chord.bass, instrument: 'bass', gain: 0.32 });
      events.push({ beat: startBeat + 2, duration: 1.8, note: chord.bass, instrument: 'bass', gain: 0.28 });
    } else {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: isEnding ? 0.36 : 0.28,
      });
    }

    // 3. 질주하는 바로크 하프 아르페지오 (pluck)
    if (isVerseA || isClimax || isFinale) {
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: chord.arp[arpPattern[step]],
          instrument: 'pluck',
          gain: isClimax ? 0.12 : 0.1,
        });
      }
    } else if (isIntro || isBridge) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.85,
          note: chord.arp[step % chord.arp.length],
          instrument: 'pluck',
          gain: 0.09,
        });
      }
    }

    // 4. 강렬한 팀파니 타격 및 크레센도 롤 (drum)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.8, note: chord.timpani, instrument: 'drum', gain: 0.56 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.5 });
      continue;
    }

    events.push({
      beat: startBeat,
      duration: 0.45,
      note: chord.timpani,
      instrument: 'drum',
      gain: isClimax || isFinale ? 0.46 : 0.36,
    });
    if (isClimax || isFinale) {
      events.push({
        beat: startBeat + 2.5,
        duration: 0.4,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.38,
      });
    }
    if (isRollBar) {
      // 전환 직전 팀파니 8분음표 크레센도 롤
      const rollGains = [0.24, 0.3, 0.38, 0.46];
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: startBeat + 2 + i * 0.5,
          duration: 0.3,
          note: chord.timpani,
          instrument: 'drum',
          gain: rollGains[i],
        });
      }
    }

    // 5. 행진 스네어, 킥, 하이햇
    if (isIntro) {
      if (item.bar >= 2) {
        events.push({ beat: startBeat + 1, duration: 0.16, note: null, instrument: 'snare', gain: 0.18 });
        events.push({ beat: startBeat + 3, duration: 0.16, note: null, instrument: 'snare', gain: 0.22 });
      }
      continue;
    }

    const hatStep = isBridge && !isRollBar ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.07,
        note: null,
        instrument: 'hat',
        gain: isClimax ? (isOffbeat ? 0.1 : 0.15) : (isOffbeat ? 0.07 : 0.11),
      });
    }

    if (!isBridge || isRollBar) {
      // 킥
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isClimax ? 0.54 : 0.46 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: isClimax ? 0.48 : 0.4 });
      if (isClimax) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.4 });
      }
      // 행진 스네어 (2박, 4박 + 클라이맥스/롤 마디 필인)
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isClimax ? 0.34 : 0.26 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isClimax ? 0.36 : 0.28 });
      if (isClimax || isRollBar || item.bar % 2 === 1) {
        events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'snare', gain: 0.24 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (어려움 Lv.5: 8분음표 계단, 교대 연타, 양손 동시타 13회, 롱노트+반대손 단타 조합)
const NOTES = [
  // 인트로 워밍업 (4~16박, 12노트, 동시타 1회)
  { beat: 4, lane: 0, length: 1.5 },
  { beat: 6, lane: 1 },
  { beat: 7, lane: 2 },
  { beat: 8, lane: 3, length: 1.5 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 12, lane: 3 },
  { beat: 13.5, lane: 1 },
  { beat: 14, lane: 2 },
  { beat: 14.5, lane: 3 },
  { beat: 15, lane: 2 },

  // A 파트 1 (16~32박, 22노트, 동시타 2회, 상행/하행 8분음표 계단 & 교대 연타)
  { beat: 16, lane: 0 },
  { beat: 16, lane: 3 },
  { beat: 17, lane: 0 },
  { beat: 17.5, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 3 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 0 },
  { beat: 22, lane: 3 },
  { beat: 22.5, lane: 2 },
  { beat: 23, lane: 1 },
  { beat: 23.5, lane: 0 },
  { beat: 24, lane: 1 },
  { beat: 24, lane: 2 },
  { beat: 25, lane: 0 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 1 },
  { beat: 26.5, lane: 3 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 0, length: 1.5 },
  { beat: 30, lane: 1 },
  { beat: 31, lane: 3 },

  // A 파트 2 (32~48박, 24노트, 동시타 2회, 하행 계단)
  { beat: 32, lane: 0 },
  { beat: 32, lane: 2 },
  { beat: 33, lane: 3 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 1 },
  { beat: 34.5, lane: 0 },
  { beat: 36, lane: 3, length: 1.0 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 2 },
  { beat: 38.5, lane: 3 },
  { beat: 39, lane: 2 },
  { beat: 40, lane: 1 },
  { beat: 40, lane: 3 },
  { beat: 41, lane: 0 },
  { beat: 41.5, lane: 2 },
  { beat: 42, lane: 3 },
  { beat: 42.5, lane: 1 },
  { beat: 44, lane: 1 },
  { beat: 44.5, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 3 },
  { beat: 46.5, lane: 0 },
  { beat: 47, lane: 1 },

  // 브릿지: 감동적인 F 메이저 전환 (48~72박, 29노트, 동시타 1회, 8분음표 계단 빌드업)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 52, lane: 3 },
  { beat: 53, lane: 1 },
  { beat: 54, lane: 0 },
  { beat: 56, lane: 0 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58.5, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 0 },
  { beat: 62.5, lane: 2 },
  { beat: 63, lane: 1 },
  { beat: 64, lane: 0, length: 1.5 },
  { beat: 64, lane: 3, length: 1.5 },
  { beat: 66, lane: 1 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 3 },
  { beat: 68, lane: 0 },
  { beat: 68.5, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 3 },
  { beat: 70, lane: 0 },
  { beat: 70.5, lane: 1 },
  { beat: 71, lane: 2 },
  { beat: 71.5, lane: 3 },

  // 클라이맥스 1: 폭발적인 풀 오케스트라 (72~88박, 28노트, 동시타 3회, 왕복 계단)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 0 },
  { beat: 74.5, lane: 1 },
  { beat: 75, lane: 2 },
  { beat: 75.5, lane: 3 },
  { beat: 76, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 1 },
  { beat: 78.5, lane: 0 },
  { beat: 79, lane: 2 },
  { beat: 79.5, lane: 3 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 3 },
  { beat: 82, lane: 2 },
  { beat: 82.5, lane: 3 },
  { beat: 84, lane: 3 },
  { beat: 84.5, lane: 0 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2 },
  { beat: 86.5, lane: 1 },
  { beat: 87.5, lane: 3 },

  // 클라이맥스 2: 최후의 결전 (88~104박, 25노트, 동시타 2회, 교대 연타)
  { beat: 88, lane: 0 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 89.5, lane: 1 },
  { beat: 90, lane: 2 },
  { beat: 90.5, lane: 0 },
  { beat: 92, lane: 0 },
  { beat: 92.5, lane: 2 },
  { beat: 93, lane: 3 },
  { beat: 94, lane: 1 },
  { beat: 94.5, lane: 2 },
  { beat: 95, lane: 3 },
  { beat: 96, lane: 2 },
  { beat: 97, lane: 3 },
  { beat: 97.5, lane: 2 },
  { beat: 98, lane: 1 },
  { beat: 98.5, lane: 0 },
  { beat: 100, lane: 0 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 1 },
  { beat: 101.5, lane: 2 },
  { beat: 102, lane: 3 },
  { beat: 102.5, lane: 1 },
  { beat: 103, lane: 2 },
  { beat: 103.5, lane: 3 },

  // 피날레 & 엔딩 (104~122.5박, 19노트, 동시타 2회)
  { beat: 104, lane: 0 },
  { beat: 104, lane: 3 },
  { beat: 105.5, lane: 2 },
  { beat: 106, lane: 1 },
  { beat: 106.5, lane: 0 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 2, length: 1.5 },
  { beat: 110, lane: 1 },
  { beat: 111, lane: 0 },
  { beat: 112, lane: 1 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 3, length: 1.5 },
  { beat: 116, lane: 0 },
  { beat: 116.5, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 117.5, lane: 3 },
  { beat: 118, lane: 2, length: 1.5 },
  { beat: 120, lane: 0, length: 2.5 },
  { beat: 120, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  // 5음 -> 3음 -> 옥타브 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F4';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑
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
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : ev.duration,
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.35),
      };
    } else if (candidates.length > 0) {
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 마디 코드 화음 배정
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: KEY_INSTRUMENT,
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

export const starlightSymphony = {
  id: 'starlight-symphony',
  title: '별빛 교향곡',
  subtitle: 'Starlight Symphony',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '어려움',
  level: 5,
  durationSec: DURATION_SEC,
  accentColor: '#c084fc',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
