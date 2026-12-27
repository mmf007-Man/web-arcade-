// 네온 미드나잇 - 재즈·미드나잇 시티팝 오리지널 곡 및 4키 채보 (보통 Lv.4)

const BPM = 126;
const DURATION_SEC = 54;
const KEY_INSTRUMENT = 'epiano';

// 코드 진행별 구성음 정의 (F 마이너 / Ab 메이저 시티팝·재즈 보이싱)
const CHORDS = {
  Dbmaj7: {
    bass: 'Db2',
    walk: 'Ab2',
    pad: ['Db3', 'F3', 'Ab3', 'C4'],
    strings: ['F3', 'C4', 'Eb4'],
    pluck: ['Db4', 'F4', 'Ab4', 'C4'],
    arp: ['F5', 'Ab5', 'C6', 'Eb5'],
  },
  Eb9: {
    bass: 'Eb2',
    walk: 'Bb2',
    pad: ['Eb3', 'G3', 'Db4', 'F4'],
    strings: ['G3', 'Db4', 'F4'],
    pluck: ['Eb4', 'G4', 'Bb4', 'F4'],
    arp: ['G5', 'Bb5', 'Db6', 'F5'],
  },
  Cm7: {
    bass: 'C2',
    walk: 'G2',
    pad: ['C3', 'Eb3', 'G3', 'Bb3'],
    strings: ['Eb3', 'Bb3', 'D4'],
    pluck: ['C4', 'Eb4', 'G4', 'Bb4'],
    arp: ['Eb5', 'G5', 'Bb5', 'D5'],
  },
  Fm9: {
    bass: 'F2',
    walk: 'C3',
    pad: ['F3', 'Ab3', 'Eb4', 'G4'],
    strings: ['Ab3', 'Eb4', 'G4'],
    pluck: ['F4', 'Ab4', 'C4', 'G4'],
    arp: ['Ab5', 'C6', 'Eb5', 'G5'],
  },
  Bbm9: {
    bass: 'Bb1',
    walk: 'F2',
    pad: ['Bb2', 'Db3', 'Ab3', 'C4'],
    strings: ['Db3', 'Ab3', 'C4'],
    pluck: ['Bb3', 'Db4', 'F4', 'C4'],
    arp: ['Db5', 'F5', 'Ab5', 'C6'],
  },
  Abmaj9: {
    bass: 'Ab1',
    walk: 'Eb2',
    pad: ['Ab2', 'C3', 'G3', 'Bb3'],
    strings: ['C3', 'G3', 'Bb3'],
    pluck: ['Ab3', 'C4', 'Eb4', 'Bb4'],
    arp: ['C5', 'Eb5', 'G5', 'Bb5'],
  },
  Gm7b5: {
    bass: 'G2',
    walk: 'Db3',
    pad: ['G3', 'Bb3', 'Db4', 'F4'],
    strings: ['Bb3', 'Db4', 'F4'],
    pluck: ['G4', 'Bb4', 'Db4', 'F4'],
    arp: ['Bb5', 'Db5', 'F5', 'G5'],
  },
  C7: {
    bass: 'C2',
    walk: 'G2',
    pad: ['C3', 'E3', 'Bb3', 'D4'],
    strings: ['E3', 'Bb3', 'D4'],
    pluck: ['C4', 'E4', 'G4', 'Bb4'],
    arp: ['E5', 'G5', 'Bb5', 'D5'],
  },
};

// 마디별 코드 진행 (총 28마디 = 112박, 약 53.3초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 미드나잇 피아노 인트로
  { bar: 0, chord: 'Dbmaj7', section: 'intro' },
  { bar: 1, chord: 'Eb9', section: 'intro' },
  { bar: 2, chord: 'Cm7', section: 'intro' },
  { bar: 3, chord: 'Fm9', section: 'intro' },
  // 벌스 1 (마디 4~7, 16~32박) - 그루비한 시티팝 벌스
  { bar: 4, chord: 'Dbmaj7', section: 'verseA' },
  { bar: 5, chord: 'Eb9', section: 'verseA' },
  { bar: 6, chord: 'Cm7', section: 'verseA' },
  { bar: 7, chord: 'Fm9', section: 'verseA' },
  // 벌스 2 (마디 8~11, 32~48박) - 세련된 투-파이브 전개
  { bar: 8, chord: 'Bbm9', section: 'verseB' },
  { bar: 9, chord: 'Eb9', section: 'verseB' },
  { bar: 10, chord: 'Abmaj9', section: 'verseB' },
  { bar: 11, chord: 'Fm9', section: 'verseB' },
  // 재즈 브릿지 (마디 12~15, 48~64박) - 텐션감 있는 재즈 진행
  { bar: 12, chord: 'Bbm9', section: 'bridge' },
  { bar: 13, chord: 'Gm7b5', section: 'bridge' },
  { bar: 14, chord: 'C7', section: 'bridge' },
  { bar: 15, chord: 'Fm9', section: 'bridge' },
  // 코러스 1 (마디 16~19, 64~80박) - 화려한 신스+피아노 코러스
  { bar: 16, chord: 'Dbmaj7', section: 'chorus' },
  { bar: 17, chord: 'Eb9', section: 'chorus' },
  { bar: 18, chord: 'Cm7', section: 'chorus' },
  { bar: 19, chord: 'Fm9', section: 'chorus' },
  // 코러스 2 (마디 20~23, 80~96박) - 클라이맥스
  { bar: 20, chord: 'Bbm9', section: 'chorus' },
  { bar: 21, chord: 'Eb9', section: 'chorus' },
  { bar: 22, chord: 'Abmaj9', section: 'chorus' },
  { bar: 23, chord: 'C7', section: 'chorus' },
  // 아웃트로 & 엔딩 (마디 24~27, 96~112박) - 세련된 페이드 엔딩
  { bar: 24, chord: 'Dbmaj7', section: 'outro' },
  { bar: 25, chord: 'Eb9', section: 'outro' },
  { bar: 26, chord: 'Cm7', section: 'outro' },
  { bar: 27, chord: 'Fm9', section: 'ending' },
];

// 메인 멜로디 및 키음 매핑용 이벤트
const MELODY_EVENTS = [
  // 인트로 도입 아르페지오 (0~4박, 반주 전용 장식음)
  { beat: 0, duration: 0.5, note: 'F5', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.5, note: 'Ab5', instrument: 'bell', gain: 0.2 },
  { beat: 1, duration: 0.5, note: 'C6', instrument: 'bell', gain: 0.22 },
  { beat: 1.5, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.2 },
  { beat: 2, duration: 1.5, note: 'Ab5', instrument: 'bell', gain: 0.22 },

  // 인트로 워밍업 (4~16박)
  { beat: 4, duration: 0.75, note: 'Bb4', instrument: 'bell', gain: 0.24 },
  { beat: 5, duration: 0.5, note: 'Db5', instrument: 'bell', gain: 0.24 },
  { beat: 5.5, duration: 0.5, note: 'Eb5', instrument: 'bell', gain: 0.25 },
  { beat: 6, duration: 1.5, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 8, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.26 },
  { beat: 9, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.25 },
  { beat: 9.5, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.26 },
  { beat: 10, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 12, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 13, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.26 },
  { beat: 13.5, duration: 0.5, note: 'C5', instrument: 'epiano', gain: 0.25 },
  { beat: 14, duration: 1.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },

  // 벌스 1 (16~32박) - 싱코페이션과 교차 홀드
  { beat: 16, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 17.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 18.5, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.3 },
  { beat: 19.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 20, duration: 2.0, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 21, duration: 0.45, note: 'Eb5', instrument: 'pluck', gain: 0.26 },
  { beat: 21.5, duration: 0.45, note: 'Db5', instrument: 'pluck', gain: 0.26 },
  { beat: 22.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 23.5, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 24, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 24.5, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 25.5, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 26.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 27, duration: 1.0, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 28, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 29, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 29.5, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.29 },

  // 벌스 2 (32~48박) - 투-파이브-원 그루브
  { beat: 32, duration: 0.5, note: 'Db5', instrument: 'epiano', gain: 0.28 },
  { beat: 32.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 33.5, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.3 },
  { beat: 34.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 35, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 36, duration: 2.0, note: 'Eb5', instrument: 'epiano', gain: 0.3 },
  { beat: 37, duration: 0.45, note: 'G5', instrument: 'pluck', gain: 0.26 },
  { beat: 37.5, duration: 0.45, note: 'Bb5', instrument: 'pluck', gain: 0.27 },
  { beat: 38.5, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 39, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 40, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 40.5, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 41, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 41.5, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 42, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 43.5, duration: 0.45, note: 'C5', instrument: 'pluck', gain: 0.26 },
  { beat: 44, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 45, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 45.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 46.5, duration: 0.5, note: 'Ab5', instrument: 'bell', gain: 0.26 },
  { beat: 47, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },

  // 재즈 브릿지 (48~64박) - 텐션감 있는 보이싱과 빌드업
  { beat: 48, duration: 0.8, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 48, duration: 0.8, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 49, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 49.5, duration: 0.5, note: 'Ab5', instrument: 'bell', gain: 0.26 },
  { beat: 50, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 51, duration: 0.75, note: 'Db5', instrument: 'epiano', gain: 0.28 },
  { beat: 52, duration: 2.0, note: 'Db5', instrument: 'epiano', gain: 0.3 },
  { beat: 53, duration: 0.45, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 53.5, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 54.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 55, duration: 0.75, note: 'Db5', instrument: 'epiano', gain: 0.28 },
  { beat: 56, duration: 0.5, note: 'C5', instrument: 'epiano', gain: 0.28 },
  { beat: 56.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 57, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 57.5, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 58.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.29 },
  { beat: 60, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.29 },
  { beat: 60.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 61, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 62, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.28 },

  // 코러스 1 (64~80박) - 화려한 신스 리드 메인 후크
  { beat: 64, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 64, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 65, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 65.5, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 66.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.28 },
  { beat: 67, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 68, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 68.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 69, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.28 },
  { beat: 69.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 70, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 71.5, duration: 0.45, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 72, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.26 },
  { beat: 72, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 73, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 73.5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 74.5, duration: 0.5, note: 'Eb5', instrument: 'lead', gain: 0.28 },
  { beat: 75, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 76, duration: 2.0, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 77, duration: 0.45, note: 'Eb5', instrument: 'pluck', gain: 0.26 },
  { beat: 77.5, duration: 0.45, note: 'C5', instrument: 'pluck', gain: 0.26 },
  { beat: 78.5, duration: 0.5, note: 'Eb5', instrument: 'lead', gain: 0.28 },
  { beat: 79, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.29 },

  // 코러스 2 (80~96박) - 클라이맥스
  { beat: 80, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 80, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.31 },
  { beat: 81, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.29 },
  { beat: 81.5, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.29 },
  { beat: 82.5, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 83, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 84, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 84.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 85, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 85.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.29 },
  { beat: 86, duration: 1.5, note: 'Db6', instrument: 'lead', gain: 0.31 },
  { beat: 88, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.26 },
  { beat: 88, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.31 },
  { beat: 89, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.29 },
  { beat: 89.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.29 },
  { beat: 90, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 91, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.28 },
  { beat: 92, duration: 2.0, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 93, duration: 0.45, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 93.5, duration: 0.45, note: 'Bb5', instrument: 'bell', gain: 0.27 },
  { beat: 94.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 95, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },

  // 아웃트로 & 엔딩 (96~112박) - 세련된 페이드 여운
  { beat: 96, duration: 0.85, note: 'Ab5', instrument: 'bell', gain: 0.25 },
  { beat: 97, duration: 0.85, note: 'F5', instrument: 'bell', gain: 0.24 },
  { beat: 98, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.24 },
  { beat: 100, duration: 0.85, note: 'F5', instrument: 'bell', gain: 0.24 },
  { beat: 101, duration: 0.85, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 102, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.25 },
  { beat: 104, duration: 0.85, note: 'G5', instrument: 'epiano', gain: 0.25 },
  { beat: 105, duration: 0.85, note: 'Eb5', instrument: 'epiano', gain: 0.24 },
  { beat: 106, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.24 },
  { beat: 108, duration: 2.5, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 108, duration: 2.5, note: 'G5', instrument: 'bell', gain: 0.26 },
];

// 반주(재즈 일렉피아노, 밤하늘 스트링, 펑키 플럭, 그루비 베이스, 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerse = item.section === 'verseA' || item.section === 'verseB';
    const isBridge = item.section === 'bridge';
    const isChorus = item.section === 'chorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 세련된 m9/maj7 재즈 일렉피아노 컴핑
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : isIntro || isOutro ? 2.4 : 1.35,
        note: padNote,
        instrument: 'epiano',
        gain: isChorus ? 0.11 : isBridge ? 0.1 : 0.085,
      });

      if (isVerse || isBridge || isChorus) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.9,
          note: padNote,
          instrument: 'epiano',
          gain: isChorus ? 0.09 : 0.075,
        });
        events.push({
          beat: startBeat + 3,
          duration: 0.85,
          note: padNote,
          instrument: 'epiano',
          gain: isChorus ? 0.085 : 0.07,
        });
      } else if (isIntro && item.bar >= 2) {
        events.push({
          beat: startBeat + 2.5,
          duration: 1.2,
          note: padNote,
          instrument: 'epiano',
          gain: 0.075,
        });
      }
    }

    // 밤하늘 스트링 패드 (브릿지, 코러스, 엔딩)
    if (isBridge || isChorus || isEnding) {
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.7,
          note: strNote,
          instrument: 'strings',
          gain: isChorus ? 0.085 : isEnding ? 0.075 : 0.07,
        });
      }
    }

    // 펑키 시티팝 플럭 카팅 (벌스, 코러스 — 4옥타브 이하 코드톤)
    if (isVerse || isChorus) {
      const pluckSteps = [0.5, 1.5, 2.5, 3.5];
      pluckSteps.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.3,
          note: chord.pluck[idx % chord.pluck.length],
          instrument: 'pluck',
          gain: isChorus ? 0.11 : 0.085,
        });
      });
    }

    // 그루비한 워킹/옥타브 베이스 라인
    if (!isIntro || item.bar >= 2) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.1,
        note: chord.bass,
        instrument: 'bass',
        gain: isChorus ? 0.34 : isOutro ? 0.22 : 0.28,
      });

      if (!isEnding) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.7,
          note: chord.walk,
          instrument: 'bass',
          gain: isChorus ? 0.28 : isOutro ? 0.18 : 0.24,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 0.75,
          note: chord.bass,
          instrument: 'bass',
          gain: isChorus ? 0.31 : isOutro ? 0.2 : 0.26,
        });
        if (isVerse || isChorus || isBridge) {
          events.push({
            beat: startBeat + 3.5,
            duration: 0.45,
            note: chord.walk,
            instrument: 'bass',
            gain: isChorus ? 0.26 : 0.21,
          });
        }
      }
    }

    // 엔딩 마디는 여운용 킥 1타만 남김
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.42 });
      continue;
    }

    // 세련된 16분/8분 그루브 하이햇
    const hatOffsets = isIntro || isOutro
      ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
      : [0, 0.5, 1, 1.5, 1.75, 2, 2.5, 3, 3.5, 3.75];

    for (const offset of hatOffsets) {
      const isSixteenth = offset % 0.5 !== 0;
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.07,
        note: null,
        instrument: 'hat',
        gain: isSixteenth ? 0.07 : isOffbeat ? 0.1 : 0.14,
      });
    }

    // 킥 & 스네어 & 섹션 전환 드럼 필
    if (!isIntro || item.bar >= 2) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isOutro ? 0.36 : 0.5 });
      if (!isOutro) {
        events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.44 });
      }
      if (isChorus || isVerse) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }

      // 2박, 4박 스네어
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isOutro ? 0.2 : 0.29 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isOutro ? 0.22 : 0.31 });

      // 4마디 경계마다 세련된 드럼 필인
      const isSectionEnd = item.bar === 3 || item.bar === 7 || item.bar === 11
        || item.bar === 15 || item.bar === 19 || item.bar === 23;
      if (isSectionEnd) {
        events.push({ beat: startBeat + 3.5, duration: 0.22, note: null, instrument: 'drum', gain: 0.32 });
        if (item.bar === 15 || item.bar === 23) {
          events.push({ beat: startBeat + 3.75, duration: 0.2, note: null, instrument: 'drum', gain: 0.36 });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 131개 노트, 동시타 7회, 교차 홀드 5회, 동일 레인 겹침 0건)
const NOTES = [
  // 인트로 워밍업 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },
  { beat: 8, lane: 2 },
  { beat: 9, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 3, length: 1.5 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 13.5, lane: 0 },
  { beat: 14, lane: 1, length: 1.5 },

  // 벌스 1 (16~32박) - 싱코페이션 + 8분음표 연속
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18.5, lane: 3 },
  { beat: 19.5, lane: 2 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 1 },
  { beat: 21.5, lane: 0 },
  { beat: 22.5, lane: 2 },
  { beat: 23.5, lane: 1 },
  { beat: 24, lane: 0 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26.5, lane: 2 },
  { beat: 27, lane: 1, length: 1.0 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 29.5, lane: 2 },
  { beat: 30, lane: 0, length: 1.5 },

  // 벌스 2 (32~48박) - 8분음표 그루브
  { beat: 32, lane: 1 },
  { beat: 32.5, lane: 2 },
  { beat: 33.5, lane: 3 },
  { beat: 34.5, lane: 2 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 0 },
  { beat: 37, lane: 2 },
  { beat: 37.5, lane: 3 },
  { beat: 38.5, lane: 2 },
  { beat: 39, lane: 1 },
  { beat: 40, lane: 2 },
  { beat: 40.5, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 43.5, lane: 0 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 3 },
  { beat: 46.5, lane: 2 },
  { beat: 47, lane: 1 },

  // 재즈 브릿지 (48~64박) - 동시타 #1, #2
  { beat: 48, lane: 0 },
  { beat: 48, lane: 3 },
  { beat: 49, lane: 2 },
  { beat: 49.5, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 0 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 3 },
  { beat: 54.5, lane: 2 },
  { beat: 55, lane: 1 },
  { beat: 56, lane: 0 },
  { beat: 56.5, lane: 1 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58.5, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 2 },
  { beat: 60.5, lane: 1 },
  { beat: 61, lane: 0 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 62, lane: 2, length: 1.5 },

  // 코러스 1 (64~80박) - 동시타 #3, #4
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 68.5, lane: 3 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 0, length: 1.5 },
  { beat: 71.5, lane: 3 },
  { beat: 72, lane: 1 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74.5, lane: 1 },
  { beat: 75, lane: 0 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 0 },
  { beat: 78.5, lane: 1 },
  { beat: 79, lane: 2 },

  // 코러스 2 (80~96박) - 동시타 #5, #6
  { beat: 80, lane: 1 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82.5, lane: 0 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 0 },
  { beat: 84.5, lane: 1 },
  { beat: 85, lane: 2 },
  { beat: 85.5, lane: 1 },
  { beat: 86, lane: 3, length: 1.5 },
  { beat: 88, lane: 0 },
  { beat: 88, lane: 2 },
  { beat: 89, lane: 3 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 1 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 0 },
  { beat: 93, lane: 2 },
  { beat: 93.5, lane: 3 },
  { beat: 94.5, lane: 2 },
  { beat: 95, lane: 1 },

  // 아웃트로 & 엔딩 (96~111박) - 동시타 #7 피날레
  { beat: 96, lane: 2 },
  { beat: 97, lane: 1 },
  { beat: 98, lane: 0, length: 1.5 },
  { beat: 100, lane: 1 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 3, length: 1.5 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 1, length: 1.5 },
  { beat: 108, lane: 0, length: 2.5 },
  { beat: 108, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'Eb5';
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

export const neonMidnight = {
  id: 'neon-midnight',
  title: '네온 미드나잇',
  subtitle: 'Neon Midnight',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#a5b4fc',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
