// 네온 댄스플로어 - 빠른 템포의 일렉트로 / K-POP 댄스 오리지널 곡 및 4키 채보

const BPM = 142;
const DURATION_SEC = 53;
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (E 마이너 / G 메이저 계열 업템포 댄스 진행)
const CHORDS = {
  Em7: {
    bass: 'E2',
    bassHigh: 'E3',
    pad: ['E3', 'G3', 'B3', 'D4'],
    strings: ['E4', 'B4'],
    arp: ['E4', 'G4', 'B4', 'D5'],
  },
  Cmaj7: {
    bass: 'C2',
    bassHigh: 'C3',
    pad: ['C3', 'E3', 'G3', 'B3'],
    strings: ['C4', 'G4'],
    arp: ['C4', 'E4', 'G4', 'B4'],
  },
  Gmaj7: {
    bass: 'G2',
    bassHigh: 'G3',
    pad: ['G3', 'B3', 'D4', 'F#4'],
    strings: ['G4', 'D5'],
    arp: ['G4', 'B4', 'D5', 'F#5'],
  },
  D6: {
    bass: 'D2',
    bassHigh: 'D3',
    pad: ['D3', 'F#3', 'A3', 'B3'],
    strings: ['D4', 'A4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
  Am7: {
    bass: 'A2',
    bassHigh: 'A3',
    pad: ['A3', 'C4', 'E4', 'G4'],
    strings: ['A4', 'E5'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  Bm7: {
    bass: 'B2',
    bassHigh: 'B3',
    pad: ['B3', 'D4', 'F#4', 'A4'],
    strings: ['B4', 'F#5'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
  },
  D7: {
    bass: 'D2',
    bassHigh: 'D3',
    pad: ['D3', 'F#3', 'A3', 'C4'],
    strings: ['D4', 'A4'],
    arp: ['D4', 'F#4', 'A4', 'C5'],
  },
};

// 마디별 코드 진행 (총 31마디 = 124박, 약 52.4초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Em7', section: 'intro' },
  { bar: 1, chord: 'Cmaj7', section: 'intro' },
  // 벌스 A (마디 2~5, 8~24박)
  { bar: 2, chord: 'Em7', section: 'verseA' },
  { bar: 3, chord: 'Cmaj7', section: 'verseA' },
  { bar: 4, chord: 'Gmaj7', section: 'verseA' },
  { bar: 5, chord: 'D6', section: 'verseA' },
  // 벌스 B (마디 6~9, 24~40박)
  { bar: 6, chord: 'Em7', section: 'verseB' },
  { bar: 7, chord: 'Cmaj7', section: 'verseB' },
  { bar: 8, chord: 'Am7', section: 'verseB' },
  { bar: 9, chord: 'D7', section: 'verseB' },
  // 프리코러스 & 빌드업 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Cmaj7', section: 'pre' },
  { bar: 11, chord: 'D6', section: 'pre' },
  { bar: 12, chord: 'Em7', section: 'buildupA' },
  { bar: 13, chord: 'D7', section: 'buildupB' },
  // 드롭 / 코러스 1A (마디 14~17, 56~72박)
  { bar: 14, chord: 'Em7', section: 'chorus', impact: true },
  { bar: 15, chord: 'Cmaj7', section: 'chorus' },
  { bar: 16, chord: 'Gmaj7', section: 'chorus' },
  { bar: 17, chord: 'D6', section: 'chorus' },
  // 드롭 / 코러스 1B (마디 18~21, 72~88박)
  { bar: 18, chord: 'Em7', section: 'chorus', impact: true },
  { bar: 19, chord: 'Cmaj7', section: 'chorus' },
  { bar: 20, chord: 'Am7', section: 'chorus' },
  { bar: 21, chord: 'D7', section: 'chorus' },
  // 댄스 브레이크 (마디 22~25, 88~104박)
  { bar: 22, chord: 'Cmaj7', section: 'break' },
  { bar: 23, chord: 'D6', section: 'break' },
  { bar: 24, chord: 'Em7', section: 'break' },
  { bar: 25, chord: 'Bm7', section: 'break' },
  // 파이널 드롭 / 코러스 2 (마디 26~29, 104~120박)
  { bar: 26, chord: 'Em7', section: 'final', impact: true },
  { bar: 27, chord: 'Cmaj7', section: 'final' },
  { bar: 28, chord: 'Gmaj7', section: 'final' },
  { bar: 29, chord: 'D7', section: 'final' },
  // 엔딩 (마디 30, 120~124박)
  { bar: 30, chord: 'Em7', section: 'ending', impact: true },
];

// 신스 리드 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 신스 훅 (0~8박)
  { beat: 0, duration: 0.5, note: 'E5', instrument: 'lead', gain: 0.22 },
  { beat: 0.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.24 },
  { beat: 1.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.22 },
  { beat: 2, duration: 1.0, note: 'G5', instrument: 'lead', gain: 0.24 },
  { beat: 3, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.22 },
  { beat: 4, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.25 },
  { beat: 5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.28 },

  // 벌스 A (8~24박)
  { beat: 8, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.26 },
  { beat: 9, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 9.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 10, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 11, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 12, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 13, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 13.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 16, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.26 },
  { beat: 17, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 17.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 18, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 20, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 21, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 21.5, duration: 0.5, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 22, duration: 1.5, note: 'D5', instrument: 'lead', gain: 0.28 },

  // 벌스 B (24~40박)
  { beat: 24, duration: 0.5, note: 'E5', instrument: 'lead', gain: 0.26 },
  { beat: 24.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 25, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 26, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 27, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.26 },
  { beat: 28, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 28.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.26 },
  { beat: 29, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 32, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 33, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 33.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 34, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 35, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 36, duration: 0.5, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 36.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 37, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },

  // 프리코러스 & 빌드업 (40~56박)
  { beat: 40, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.26 },
  { beat: 41, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 42, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 42.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 43, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 44, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 45, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 48, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 49, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 50, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 50.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 51, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 52, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 52.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 53, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 53.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 54, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 55, duration: 0.75, note: 'F#6', instrument: 'lead', gain: 0.32 },

  // 드롭 / 코러스 1A (56~72박)
  { beat: 56, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 57, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 57.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 58, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 59, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 59.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 60, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 61.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 64, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 65, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 66, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 67, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 67.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 68, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 69, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 69.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 70, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.3 },

  // 드롭 / 코러스 1B (72~88박)
  { beat: 72, duration: 0.75, note: 'G6', instrument: 'lead', gain: 0.32 },
  { beat: 73, duration: 0.5, note: 'F#6', instrument: 'lead', gain: 0.3 },
  { beat: 73.5, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 74, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 75, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 75.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 77, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 77.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 80, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 81, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 81.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 82, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 83, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 83.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 84, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 85, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.3 },

  // 댄스 브레이크 (88~104박)
  { beat: 88, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 89, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 90, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 90.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 91, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 92, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 93, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 94, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 96, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 97, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 98, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 98.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 99, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 100, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 101, duration: 0.75, note: 'F#6', instrument: 'lead', gain: 0.3 },
  { beat: 102, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },

  // 파이널 드롭 / 코러스 2 (104~120박)
  { beat: 104, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 105, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 105.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 106, duration: 0.75, note: 'G6', instrument: 'lead', gain: 0.32 },
  { beat: 107, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 108, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 109, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 109.5, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 112, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 113, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 113.5, duration: 0.5, note: 'F#6', instrument: 'lead', gain: 0.32 },
  { beat: 114, duration: 0.75, note: 'G6', instrument: 'lead', gain: 0.32 },
  { beat: 115, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 116, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 117, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 118, duration: 1.5, note: 'F#6', instrument: 'lead', gain: 0.32 },

  // 엔딩 피날레 (120~124박)
  { beat: 120, duration: 2.5, note: 'E6', instrument: 'lead', gain: 0.34 },
];

// 반주(킥, 베이스, 일렉피아노, 스트링, 플럭, 스네어, 하이햇, 드롭 임팩트) 및 미매핑 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre';
    const isBuildupA = item.section === 'buildupA';
    const isBuildupB = item.section === 'buildupB';
    const isChorus = item.section === 'chorus';
    const isBreak = item.section === 'break';
    const isFinal = item.section === 'final';
    const isEnding = item.section === 'ending';
    const isDrop = isChorus || isFinal;

    // 드롭 및 엔딩 임팩트 드럼
    if (item.impact) {
      events.push({
        beat: startBeat,
        duration: 0.6,
        note: chord.bass,
        instrument: 'drum',
        gain: isFinal || isEnding ? 0.52 : 0.46,
      });
    }

    // 엔딩 마디: 여운 있는 코드 패드 + 스트링 + 킥으로 마무리
    if (isEnding) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: 3.4,
          note: padNote,
          instrument: 'epiano',
          gain: 0.14,
        });
      }
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: strNote,
          instrument: 'strings',
          gain: 0.16,
        });
      }
      events.push({
        beat: startBeat,
        duration: 3.2,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.34,
      });
      events.push({
        beat: startBeat,
        duration: 0.25,
        note: null,
        instrument: 'kick',
        gain: 0.56,
      });
      continue;
    }

    // 밝은 신스 코드 (epiano) - 리드미컬한 댄스 스탭
    const stabBeats = isIntro ? [0, 2] : [0, 1.5, 3];
    for (const offset of stabBeats) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat + offset,
          duration: isIntro ? 1.5 : 0.75,
          note: padNote,
          instrument: 'epiano',
          gain: isDrop ? 0.12 : 0.09,
        });
      }
    }

    // 드롭 및 프리코러스 스트링 패드
    if (isDrop || isPre || isBuildupA || isBuildupB) {
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: 3.8,
          note: strNote,
          instrument: 'strings',
          gain: isFinal ? 0.16 : isChorus ? 0.14 : 0.11,
        });
      }
    }

    // 반짝이는 댄스 아르페지오 (pluck)
    if (isIntro || isDrop || isBreak) {
      for (let i = 0; i < 8; i += 1) {
        const arpNote = chord.arp[i % chord.arp.length];
        events.push({
          beat: startBeat + i * 0.5,
          duration: 0.35,
          note: arpNote,
          instrument: 'pluck',
          gain: isDrop ? 0.16 : 0.13,
        });
      }
    }

    // 펌핑 옥타브 댄스 베이스 (정박 저음 + 엇박 옥타브 고음)
    if (!isIntro) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.42,
          note: chord.bass,
          instrument: 'bass',
          gain: isDrop ? 0.36 : 0.3,
        });
        if (!isBuildupB) {
          events.push({
            beat: startBeat + step + 0.5,
            duration: 0.42,
            note: chord.bassHigh,
            instrument: 'bass',
            gain: isDrop ? 0.3 : 0.24,
          });
        }
      }
    }

    // 강력한 142 BPM 포온더플로어 킥
    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
    } else if (!isBuildupB) {
      for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
        events.push({
          beat: startBeat + beatOffset,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: isDrop ? 0.58 : 0.5,
        });
      }
    } else {
      // 빌드업 직전 2박 킥
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.54 });
    }

    // 클랩/스네어 백비트 및 빌드업 롤
    if (isBuildupA) {
      // 8분음표 빌드업 스네어
      for (let offset = 0; offset < 4; offset += 0.5) {
        events.push({
          beat: startBeat + offset,
          duration: 0.14,
          note: null,
          instrument: 'snare',
          gain: 0.22 + offset * 0.03,
        });
      }
    } else if (isBuildupB) {
      // 16분음표 가속 빌드업 스네어 (마지막 반박은 드롭 직전 브레이크)
      for (let offset = 0; offset < 3.5; offset += 0.25) {
        events.push({
          beat: startBeat + offset,
          duration: 0.12,
          note: null,
          instrument: 'snare',
          gain: Math.min(0.42, 0.22 + offset * 0.055),
        });
      }
    } else if (!isIntro) {
      events.push({
        beat: startBeat + 1,
        duration: 0.18,
        note: null,
        instrument: 'snare',
        gain: isDrop ? 0.36 : 0.3,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.18,
        note: null,
        instrument: 'snare',
        gain: isDrop ? 0.38 : 0.32,
      });
    }

    // 16분/8분 댄스 하이햇
    if (!isBuildupB) {
      const hatStep = isDrop || isBreak ? 0.25 : 0.5;
      for (let offset = 0; offset < 4; offset += hatStep) {
        const isOnBeat = offset % 1 === 0;
        const isOffEighth = offset % 1 === 0.5;
        events.push({
          beat: startBeat + offset,
          duration: 0.07,
          note: null,
          instrument: 'hat',
          gain: isOffEighth ? 0.16 : isOnBeat ? 0.12 : 0.08,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 140개 노트, 동시타 9회, 롱노트 포함, 교차 홀드 및 겹침 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // 벌스 A (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 3 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 13.5, lane: 2 },
  { beat: 14, lane: 3, length: 1.5 },
  { beat: 16, lane: 2 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 0 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 21.5, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // 벌스 B (24~40박)
  { beat: 24, lane: 0 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 1 },
  { beat: 28.5, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 0 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 1 },
  { beat: 35, lane: 0 },
  { beat: 36, lane: 1 },
  { beat: 36.5, lane: 2 },
  { beat: 37, lane: 3 },
  { beat: 38, lane: 1, length: 1.5 },
  { beat: 38, lane: 2, length: 1.5 },

  // 프리코러스 & 빌드업 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 2 },
  { beat: 42.5, lane: 3 },
  { beat: 43, lane: 2 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 0 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 0 },
  { beat: 52.5, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 3 },
  { beat: 54, lane: 0 },
  { beat: 54, lane: 3 },
  { beat: 55, lane: 2 },

  // 드롭 / 코러스 1A (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 1 },
  { beat: 58, lane: 3 },
  { beat: 59, lane: 2 },
  { beat: 59.5, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 67.5, lane: 1 },
  { beat: 68, lane: 0 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 3 },
  { beat: 70, lane: 1, length: 1.5 },

  // 드롭 / 코러스 1B (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 0 },
  { beat: 75.5, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 1, length: 1.5 },
  { beat: 80, lane: 1 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 83, lane: 1 },
  { beat: 83.5, lane: 2 },
  { beat: 84, lane: 3 },
  { beat: 85, lane: 2 },
  { beat: 86, lane: 0, length: 1.5 },

  // 댄스 브레이크 (88~104박)
  { beat: 88, lane: 0 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 2 },
  { beat: 90.5, lane: 3 },
  { beat: 91, lane: 2 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 0 },
  { beat: 94, lane: 1, length: 1.5 },
  { beat: 96, lane: 2 },
  { beat: 97, lane: 3 },
  { beat: 98, lane: 1 },
  { beat: 98.5, lane: 0 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 3 },
  { beat: 102, lane: 1, length: 1.5 },

  // 파이널 드롭 / 코러스 2 (104~120박)
  { beat: 104, lane: 0 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 105.5, lane: 1 },
  { beat: 106, lane: 3 },
  { beat: 107, lane: 2 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 0 },
  { beat: 109.5, lane: 1 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 1 },
  { beat: 112, lane: 2 },
  { beat: 113, lane: 3 },
  { beat: 113.5, lane: 2 },
  { beat: 114, lane: 0 },
  { beat: 115, lane: 1 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 3 },
  { beat: 118, lane: 1, length: 1.5 },

  // 엔딩 피날레 (120~123박)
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

  // 5음 -> 3음 -> 7음 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'G5';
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

export const neonDancefloor = {
  id: 'neon-dancefloor',
  title: '네온 댄스플로어',
  subtitle: 'Neon Dancefloor',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#67e8f9',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
