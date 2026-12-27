// 파스텔 브리즈 - 밝고 경쾌한 파스텔 캐주얼 오리지널 곡 및 4키 채보

const BPM = 118;
const DURATION_SEC = 52;
const KEY_INSTRUMENT = 'bell';

// 코드 진행별 구성음 정의 (C 메이저 / F 메이저 계열)
const CHORDS = {
  Fmaj7: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  G6: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'E4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  G7: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'F4'], arp: ['G4', 'B4', 'D5', 'F5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Dm7: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'] },
};

// 마디별 코드 진행 (총 25마디 = 100박, 약 50.8초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'G6', section: 'intro' },
  // A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Em7', section: 'verseA' },
  { bar: 5, chord: 'Am7', section: 'verseA' },
  // A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Dm7', section: 'verseB' },
  { bar: 7, chord: 'G7', section: 'verseB' },
  { bar: 8, chord: 'Cmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cmaj7', section: 'verseB' },
  // 프리코러스 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Fmaj7', section: 'pre' },
  { bar: 11, chord: 'G6', section: 'pre' },
  { bar: 12, chord: 'Em7', section: 'pre' },
  { bar: 13, chord: 'Am7', section: 'pre' },
  // 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Em7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  // 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Dm7', section: 'chorus' },
  { bar: 19, chord: 'G7', section: 'chorus' },
  { bar: 20, chord: 'Cmaj7', section: 'chorus' },
  { bar: 21, chord: 'Am7', section: 'chorus' },
  // 아웃트로 (마디 22~24, 88~100박)
  { bar: 22, chord: 'Fmaj7', section: 'outro' },
  { bar: 23, chord: 'G6', section: 'outro' },
  { bar: 24, chord: 'Cmaj7', section: 'ending' },
];

// 오르골/일렉피아노 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 오르골 아르페지오 (0~8박)
  { beat: 0, duration: 0.5, note: 'C5', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.2 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 1.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.2 },
  { beat: 2, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 4, duration: 0.5, note: 'D5', instrument: 'bell', gain: 0.2 },
  { beat: 4.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.22 },
  { beat: 5.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.2 },
  { beat: 6, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.24 },

  // A 파트 (8~24박)
  { beat: 8, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 9, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 10, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 10.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 11, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 12, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 16, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 18.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 20, duration: 1.0, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 21, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.28 },

  // A' 파트 (24~40박)
  { beat: 24, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 26, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 27, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 28, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 29, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 32, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 33.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 34, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.3 },
  { beat: 36, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 36.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 37, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.22 },
  { beat: 37.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.24 },

  // 프리코러스 (40~56박)
  { beat: 40, duration: 1.0, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 41, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 41.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 42, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 44, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 45, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 45.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 46, duration: 1.5, note: 'D5', instrument: 'bell', gain: 0.26 },
  { beat: 48, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 51, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.28 },

  // 코러스 1 (56~72박) - 메인 후크
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 56, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.24 },
  { beat: 57, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 57.5, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 58, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 60, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 61, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 61.5, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 64, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 64, duration: 0.75, note: 'B4', instrument: 'epiano', gain: 0.22 },
  { beat: 65, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 66, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 67, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 68, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 69, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 69.5, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 70, duration: 1.5, note: 'C5', instrument: 'bell', gain: 0.28 },

  // 코러스 2 (72~88박) - 클라이맥스
  { beat: 72, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.28 },
  { beat: 72, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.22 },
  { beat: 73, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 73.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 74, duration: 0.75, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 75, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 77, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 77.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.3 },
  { beat: 80, duration: 1.0, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 80, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.24 },
  { beat: 81, duration: 0.5, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 81.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 82, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 84, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 85, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.28 },

  // 아웃트로 (88~100박)
  { beat: 88, duration: 1.0, note: 'F5', instrument: 'bell', gain: 0.24 },
  { beat: 89, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 90, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 92, duration: 1.0, note: 'D5', instrument: 'bell', gain: 0.24 },
  { beat: 93, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 94, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.24 },
  { beat: 96, duration: 3.5, note: 'C6', instrument: 'bell', gain: 0.26 },
  { beat: 96.5, duration: 3.0, note: 'G5', instrument: 'bell', gain: 0.2 },
  { beat: 97, duration: 2.5, note: 'E5', instrument: 'bell', gain: 0.2 },
];

// 반주(코드 패드, 베이스, 드럼) 및 미매핑 장식 멜로디 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isEnding = item.section === 'ending';
    const isIntro = item.section === 'intro';
    const isChorus = item.section === 'chorus';
    const isOutro = item.section === 'outro';

    // 일렉피아노 코드 패드
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 2.0,
        note: padNote,
        instrument: 'epiano',
        gain: isChorus ? 0.13 : 0.1,
      });
      if (!isEnding && !isIntro) {
        events.push({
          beat: startBeat + 2.5,
          duration: 1.3,
          note: padNote,
          instrument: 'epiano',
          gain: isChorus ? 0.1 : 0.08,
        });
      }
    }

    // 따뜻한 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.5,
        note: chord.bass,
        instrument: 'bass',
        gain: isChorus ? 0.34 : 0.28,
      });
      if (!isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.5,
          note: chord.bass,
          instrument: 'bass',
          gain: isChorus ? 0.3 : 0.24,
        });
      }
    }

    // 로파이 드럼 패턴
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.45 });
      continue;
    }

    // 하이햇 (8분음표 기준, 인트로는 4분음표)
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.09 : 0.14,
      });
    }

    if (!isIntro) {
      // 킥
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.44 });
      if (isChorus) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
      }
      // 스네어 (2박, 4박)
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 97개 노트, 롱노트 및 동시타 포함, 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 17, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19, lane: 3 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 0 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0, length: 1.5 },
  { beat: 36, lane: 2 },
  { beat: 36.5, lane: 3 },
  { beat: 37, lane: 2 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 3, length: 1.5 },

  // 프리코러스 (40~56박)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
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
  { beat: 68, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 0, length: 1.5 },

  // 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 3 },
  { beat: 78, lane: 3, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },

  // 아웃트로 (88~99박)
  { beat: 88, lane: 0 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 2, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 94, lane: 3, length: 1.5 },
  { beat: 96, lane: 0, length: 2.5 },
  { beat: 96, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'E5';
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

export const pastelBreeze = {
  id: 'pastel-breeze',
  title: '파스텔 브리즈',
  subtitle: 'Pastel Breeze',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#ff9ebb',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
