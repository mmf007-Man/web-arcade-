// 햇살 보사노바 - 오후 카페 라운지 분위기의 산뜻한 보사노바 오리지널 곡 및 4키 채보

const BPM = 114;
const DURATION_SEC = 54;
const KEY_INSTRUMENT = 'epiano';

// 코드 진행별 구성음 정의 (F 메이저 보사노바 보이싱)
const CHORDS = {
  Fmaj7: {
    bass: 'F2',
    bassFifth: 'C3',
    comp: ['F3', 'A3', 'C4', 'E4'],
    arp: ['F4', 'A4', 'C5', 'E5'],
  },
  F6: {
    bass: 'F2',
    bassFifth: 'C3',
    comp: ['F3', 'A3', 'C4', 'D4'],
    arp: ['F4', 'A4', 'C5', 'D5'],
  },
  G7: {
    bass: 'G2',
    bassFifth: 'D3',
    comp: ['F3', 'G3', 'B3', 'D4'],
    arp: ['G4', 'B4', 'D5', 'F5'],
  },
  Gm7: {
    bass: 'G2',
    bassFifth: 'D3',
    comp: ['G3', 'Bb3', 'D4', 'F4'],
    arp: ['G4', 'Bb4', 'D5', 'F5'],
  },
  C7: {
    bass: 'C2',
    bassFifth: 'G2',
    comp: ['E3', 'G3', 'Bb3', 'D4'],
    arp: ['E4', 'G4', 'Bb4', 'D5'],
  },
  Am7: {
    bass: 'A2',
    bassFifth: 'E3',
    comp: ['G3', 'A3', 'C4', 'E4'],
    arp: ['A4', 'C5', 'E5', 'G5'],
  },
  D7: {
    bass: 'D2',
    bassFifth: 'A2',
    comp: ['F#3', 'A3', 'C4', 'E4'],
    arp: ['F#4', 'A4', 'C5', 'E5'],
  },
  Bbmaj7: {
    bass: 'Bb2',
    bassFifth: 'F2',
    comp: ['F3', 'A3', 'Bb3', 'D4'],
    arp: ['Bb4', 'D5', 'F5', 'A5'],
  },
  Dm7: {
    bass: 'D2',
    bassFifth: 'A2',
    comp: ['D3', 'F3', 'A3', 'C4'],
    arp: ['D4', 'F4', 'A4', 'C5'],
  },
};

// 마디별 코드 진행 (총 25마디 = 100박, 약 52.6초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Fmaj7', section: 'intro' },
  { bar: 1, chord: 'C7', section: 'intro' },
  // A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Fmaj7', section: 'verseA' },
  { bar: 3, chord: 'G7', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'C7', section: 'verseA' },
  // A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Am7', section: 'verseB' },
  { bar: 7, chord: 'D7', section: 'verseB' },
  { bar: 8, chord: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'C7', section: 'verseB' },
  // 브릿지 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Bbmaj7', section: 'bridge' },
  { bar: 11, chord: 'Am7', section: 'bridge' },
  { bar: 12, chord: 'Gm7', section: 'bridge' },
  { bar: 13, chord: 'C7', section: 'bridge' },
  // 코러스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Fmaj7', section: 'chorus' },
  { bar: 15, chord: 'G7', section: 'chorus' },
  { bar: 16, chord: 'Gm7', section: 'chorus' },
  { bar: 17, chord: 'C7', section: 'chorus' },
  // 코러스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 19, chord: 'Am7', section: 'chorus' },
  { bar: 20, chord: 'Dm7', section: 'chorus' },
  { bar: 21, chord: 'C7', section: 'chorus' },
  // 아웃트로 및 엔딩 (마디 22~24, 88~100박)
  { bar: 22, chord: 'Gm7', section: 'outro' },
  { bar: 23, chord: 'C7', section: 'outro' },
  { bar: 24, chord: 'F6', section: 'ending' },
];

// 일렉피아노 메인 멜로디 및 은은한 카페 플루트 장식 이벤트
const MELODY_EVENTS = [
  // 인트로 플루트 도입 (0~4박, 반주 장식)
  { beat: 0, duration: 1.0, note: 'A5', instrument: 'flute', gain: 0.17 },
  { beat: 1.5, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 2.5, duration: 1.25, note: 'F5', instrument: 'flute', gain: 0.17 },
  // 인트로 워밍업 멜로디 (4~8박)
  { beat: 4, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.25 },
  { beat: 5.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.25 },
  { beat: 6.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.27 },

  // A 파트 (8~24박)
  { beat: 8, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 9.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 10.5, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 11.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 12, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 15, duration: 0.75, note: 'B5', instrument: 'flute', gain: 0.15 },
  { beat: 16, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 17.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 18.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 19.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 20, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 21, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.28 },
  { beat: 23, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.15 },

  // A' 파트 (24~40박)
  { beat: 24, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 25.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 26.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 27.5, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 28, duration: 0.75, note: 'F#5', instrument: 'epiano', gain: 0.28 },
  { beat: 29, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 30, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 31, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.15 },
  { beat: 32, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 33, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.27 },
  { beat: 33.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 34.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.26 },
  { beat: 35.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 36, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 37, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 39, duration: 0.75, note: 'Bb5', instrument: 'flute', gain: 0.16 },

  // 브릿지 (40~56박)
  { beat: 40, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 41, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.27 },
  { beat: 41.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 42.5, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 43, duration: 0.75, note: 'A5', instrument: 'flute', gain: 0.16 },
  { beat: 44, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 45, duration: 0.5, note: 'E5', instrument: 'epiano', gain: 0.27 },
  { beat: 45.5, duration: 0.75, note: 'C5', instrument: 'epiano', gain: 0.26 },
  { beat: 46.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 47, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.16 },
  { beat: 48, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 51, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 53, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 54, duration: 1.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.24 },

  // 코러스 1 (56~72박) - 메인 후크와 카페 플루트 응답
  { beat: 56, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 56, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.24 },
  { beat: 57, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 57.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 58.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 59.5, duration: 0.5, note: 'E5', instrument: 'flute', gain: 0.17 },
  { beat: 60, duration: 0.75, note: 'B5', instrument: 'epiano', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 61.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 62.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 63.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.16 },
  { beat: 64, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 65, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 65.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 66.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 67.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.16 },
  { beat: 68, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 69, duration: 0.5, note: 'D5', instrument: 'epiano', gain: 0.27 },
  { beat: 69.5, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 70.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 71.5, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.17 },

  // 코러스 2 (72~88박) - 따뜻한 변주
  { beat: 72, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.31 },
  { beat: 72, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.24 },
  { beat: 73, duration: 0.5, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 73.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 74.5, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 75.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.16 },
  { beat: 76, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 77, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.29 },
  { beat: 77.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 78.5, duration: 1.0, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 79.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.16 },
  { beat: 80, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 81, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 81.5, duration: 0.75, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 82.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 83.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.16 },
  { beat: 84, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 85, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 87, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.17 },

  // 아웃트로 및 엔딩 (88~100박)
  { beat: 88, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 89.5, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 90.5, duration: 1.0, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 92, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 93.5, duration: 0.75, note: 'D5', instrument: 'epiano', gain: 0.25 },
  { beat: 94.5, duration: 1.0, note: 'G5', instrument: 'epiano', gain: 0.26 },
  { beat: 96, duration: 2.5, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 96, duration: 2.5, note: 'F5', instrument: 'epiano', gain: 0.23 },
  { beat: 97, duration: 2.5, note: 'C6', instrument: 'flute', gain: 0.16 },
  { beat: 98, duration: 1.8, note: 'A5', instrument: 'flute', gain: 0.14 },
];

// 반주(보사노바 기타 콤핑, 2비트 베이스, 셰이커·림샷·킥) 및 미매핑 플루트 장식 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isChorus = item.section === 'chorus';
    const isBridge = item.section === 'bridge';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isEvenBar = item.bar % 2 === 0;

    // 보사노바 기타 콤핑 (pluck, 3-2 클라베 리듬)
    const compOffsets = isEnding
      ? [0]
      : isIntro
        ? [0, 1.5, 3]
        : isEvenBar
          ? [0, 1.5, 3]
          : [0.5, 2, 3.5];
    const compGain = isChorus ? 0.12 : isBridge ? 0.11 : 0.095;

    for (const offset of compOffsets) {
      const compDuration = isEnding ? 3.5 : 0.65;
      for (const compNote of chord.comp) {
        events.push({
          beat: startBeat + offset,
          duration: compDuration,
          note: compNote,
          instrument: 'pluck',
          gain: compGain,
        });
      }
    }

    // 보사노바 2비트 베이스 (근음-5음 교차 및 픽업)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.28,
      });
    } else if (isIntro) {
      events.push({
        beat: startBeat,
        duration: 1.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.24,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.5,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: 0.22,
      });
    } else {
      const bassGain = isChorus ? 0.31 : 0.26;
      events.push({
        beat: startBeat,
        duration: 1.35,
        note: chord.bass,
        instrument: 'bass',
        gain: bassGain,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 0.45,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: bassGain * 0.78,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.35,
        note: chord.bassFifth,
        instrument: 'bass',
        gain: bassGain * 0.92,
      });
      events.push({
        beat: startBeat + 3.5,
        duration: 0.45,
        note: chord.bass,
        instrument: 'bass',
        gain: bassGain * 0.75,
      });
    }

    // 엔딩은 부드러운 킥 한 번으로 마무리
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 0.22,
        note: null,
        instrument: 'kick',
        gain: 0.38,
      });
      continue;
    }

    // 셰이커 느낌의 경쾌한 8분 하이햇
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.07 : 0.11,
      });
    }

    // 보사노바 킥 패턴 (0, 1.5, 2, 3.5박)
    events.push({ beat: startBeat, duration: 0.18, note: null, instrument: 'kick', gain: 0.42 });
    events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
    if (!isIntro) {
      events.push({ beat: startBeat + 1.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.3 });
      events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'kick', gain: 0.28 });
    }

    // 보사노바 크로스스틱 림샷 느낌의 스네어
    if (!isIntro) {
      const rimOffsets = isEvenBar ? [0, 1.5, 3] : [0.5, 2, 3.5];
      const rimGain = isChorus ? 0.2 : 0.17;
      for (const offset of rimOffsets) {
        events.push({
          beat: startBeat + offset,
          duration: 0.08,
          note: null,
          instrument: 'snare',
          gain: rimGain,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 92개 노트, 동시타 4회, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5.5, lane: 1 },
  { beat: 6.5, lane: 2, length: 1.0 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 1 },
  { beat: 10.5, lane: 0 },
  { beat: 11.5, lane: 1 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 3 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 1 },
  { beat: 17, lane: 0 },
  { beat: 17.5, lane: 1 },
  { beat: 18.5, lane: 2 },
  { beat: 19.5, lane: 1 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26.5, lane: 2 },
  { beat: 27.5, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34.5, lane: 0 },
  { beat: 35.5, lane: 1 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 2, length: 1.5 },

  // 브릿지 (40~56박)
  { beat: 40, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42.5, lane: 2, length: 1.0 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 1 },
  { beat: 46.5, lane: 2, length: 1.0 },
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
  { beat: 57.5, lane: 1 },
  { beat: 58.5, lane: 2 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 1 },
  { beat: 62.5, lane: 2, length: 1.0 },
  { beat: 64, lane: 1 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 69.5, lane: 1 },
  { beat: 70.5, lane: 2, length: 1.0 },

  // 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74.5, lane: 1 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78.5, lane: 1, length: 1.0 },
  { beat: 80, lane: 0 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82.5, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },

  // 아웃트로 및 엔딩 (88~99박)
  { beat: 88, lane: 1 },
  { beat: 89.5, lane: 2 },
  { beat: 90.5, lane: 1, length: 1.0 },
  { beat: 92, lane: 0 },
  { beat: 93.5, lane: 1 },
  { beat: 94.5, lane: 2, length: 1.0 },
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
  return chord.arp[1] || 'A4';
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

export const sunnyBossa = {
  id: 'sunny-bossa',
  title: '햇살 보사노바',
  subtitle: 'Sunny Bossa',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#fde047',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
