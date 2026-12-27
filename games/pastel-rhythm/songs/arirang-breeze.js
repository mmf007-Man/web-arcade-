// 달빛 아리랑 - 한국 전통 5음계 기반 현대 퓨전 국악 오리지널 곡 및 4키 쉬움 채보

const BPM = 96;
const DURATION_SEC = 56;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'pluck';

// 코드 진행별 구성음 정의 (G 장조 / E 단조 5음계 계열: G, A, B, D, E)
const CHORDS = {
  Gadd9: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'A4'], arp: ['G4', 'A4', 'B4', 'D5'] },
  Em7: { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['E4', 'G4', 'B4', 'D5'] },
  D6sus4: { bass: 'D2', pad: ['D3', 'G3', 'A3', 'B3'], arp: ['D4', 'G4', 'A4', 'B4'] },
  Bm7: { bass: 'B2', pad: ['B3', 'D4', 'G4', 'A4'], arp: ['B4', 'D5', 'E5', 'G5'] },
  Am7: { bass: 'A2', pad: ['A3', 'D4', 'E4', 'G4'], arp: ['A4', 'B4', 'D5', 'E5'] },
};

// 마디별 코드 진행 (총 22마디 = 88박, 96 BPM 기준 약 55초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 고요한 달빛 가야금 독주
  { bar: 0, chord: 'Gadd9', section: 'intro' },
  { bar: 1, chord: 'D6sus4', section: 'intro' },
  // A 파트 (마디 2~5, 8~24박): 서정적 아리랑 주선율
  { bar: 2, chord: 'Gadd9', section: 'verseA' },
  { bar: 3, chord: 'Em7', section: 'verseA' },
  { bar: 4, chord: 'Cmaj7', section: 'verseA' },
  { bar: 5, chord: 'D6sus4', section: 'verseA' },
  // A' 파트 (마디 6~9, 24~40박): 깊어지는 서정성과 반주 확장
  { bar: 6, chord: 'Em7', section: 'verseB' },
  { bar: 7, chord: 'Bm7', section: 'verseB' },
  { bar: 8, chord: 'Am7', section: 'verseB' },
  { bar: 9, chord: 'D6sus4', section: 'verseB' },
  // B 파트 (마디 10~13, 40~56박): 점층적 고조와 편경 포인트
  { bar: 10, chord: 'Cmaj7', section: 'build' },
  { bar: 11, chord: 'D6sus4', section: 'build' },
  { bar: 12, chord: 'Em7', section: 'build' },
  { bar: 13, chord: 'D6sus4', section: 'build' },
  // 클라이맥스 (마디 14~19, 56~80박): 웅장한 스트링과 대북의 대서사
  { bar: 14, chord: 'Gadd9', section: 'climax' },
  { bar: 15, chord: 'D6sus4', section: 'climax' },
  { bar: 16, chord: 'Em7', section: 'climax' },
  { bar: 17, chord: 'Bm7', section: 'climax' },
  { bar: 18, chord: 'Cmaj7', section: 'climax' },
  { bar: 19, chord: 'D6sus4', section: 'climax' },
  // 엔딩 (마디 20~21, 80~88박): 달빛 여운이 남는 잔잔한 마무리
  { bar: 20, chord: 'Cmaj7', section: 'outro' },
  { bar: 21, chord: 'Gadd9', section: 'ending' },
];

// 가야금(pluck) 및 편경(bell) 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 가야금 독주 (0~8박)
  { beat: 0, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.24 },
  { beat: 1, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.24 },
  { beat: 2, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 3, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 4, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 5, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 6, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.28 },

  // A 파트 (8~24박)
  { beat: 8, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 9, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 10, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 12, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 13, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 14, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 16, duration: 1.0, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 17, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.28 },
  { beat: 18, duration: 0.5, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 18.5, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 19, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 20, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 21, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 22, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },

  // A' 파트 (24~40박)
  { beat: 24, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 25, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 26, duration: 1.8, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 28, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 29, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 30, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 32, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 33.5, duration: 0.5, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 34, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },
  { beat: 36, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 37, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 38, duration: 1.8, note: 'A4', instrument: 'pluck', gain: 0.28 },

  // B 파트 - 점층적 고조 (40~56박)
  { beat: 40, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 41, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 42, duration: 1.8, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 44, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 45, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 46, duration: 1.8, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 48, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 49, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 50, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 50.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 51, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 52, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 53, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 54, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },

  // 클라이맥스 (56~80박) - 웅장한 5음계 테마와 편경 포인트
  { beat: 56, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 56, duration: 1.2, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 57, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 58, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 59, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 60, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.3 },
  { beat: 61, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.32 },
  { beat: 62, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 64, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.32 },
  { beat: 65, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 66, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 67, duration: 1.0, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 68, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 69, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 70, duration: 1.8, note: 'B4', instrument: 'pluck', gain: 0.3 },
  { beat: 72, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 72, duration: 1.2, note: 'G5', instrument: 'bell', gain: 0.32 },
  { beat: 73, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 74, duration: 1.8, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 76, duration: 1.0, note: 'A5', instrument: 'pluck', gain: 0.32 },
  { beat: 77, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 78, duration: 1.8, note: 'D5', instrument: 'pluck', gain: 0.3 },

  // 엔딩 (80~88박) - 여운 있는 마무리
  { beat: 80, duration: 1.0, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 81, duration: 1.0, note: 'D5', instrument: 'pluck', gain: 0.26 },
  { beat: 82, duration: 1.0, note: 'B4', instrument: 'pluck', gain: 0.26 },
  { beat: 83, duration: 1.0, note: 'A4', instrument: 'pluck', gain: 0.26 },
  { beat: 84, duration: 3.2, note: 'G4', instrument: 'pluck', gain: 0.28 },
  { beat: 84, duration: 3.5, note: 'G5', instrument: 'bell', gain: 0.3 },
];

// 반주(스트링, 가야금 아르페지오, 일렉피아노, 베이스, 대북/드럼) 및 미매핑 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));
  const usedMelodyBeats = new Set();
  usedMelodyIndices.forEach((index) => {
    if (MELODY_EVENTS[index]) {
      usedMelodyBeats.add(MELODY_EVENTS[index].beat);
    }
  });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isVerseB = item.section === 'verseB';
    const isBuild = item.section === 'build';
    const isClimax = item.section === 'climax';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 웅장한 스트링 패드 (인트로부터 엔딩까지 섹션별 다이내믹 조절)
    const stringGain = isClimax
      ? 0.16
      : isBuild
        ? 0.13
        : isVerseB || isEnding
          ? 0.1
          : 0.08;
    if (!isVerseA) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 4.0 : 3.8,
          note: padNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
    }

    // 따뜻한 일렉피아노 코드 화음
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding || isOutro || isIntro ? 3.6 : 2.0,
        note: padNote,
        instrument: 'epiano',
        gain: isClimax ? 0.11 : 0.085,
      });
      if (!isIntro && !isOutro && !isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: padNote,
          instrument: 'epiano',
          gain: isClimax ? 0.095 : 0.075,
        });
      }
    }

    // 가야금 엇박 아르페지오 반주 (메인 멜로디와 겹치지 않도록 0.5박 오프셋 배치)
    if (isVerseA || isVerseB || isBuild || isClimax) {
      const arpOffsets = isVerseA ? [0.5, 2.5] : [0.5, 1.5, 2.5, 3.5];
      arpOffsets.forEach((offset, idx) => {
        const arpBeat = startBeat + offset;
        if (usedMelodyBeats.has(arpBeat)) {
          return;
        }
        const arpNote = chord.arp[idx % chord.arp.length];
        events.push({
          beat: arpBeat,
          duration: 0.65,
          note: arpNote,
          instrument: 'pluck',
          gain: isClimax ? 0.13 : 0.1,
        });
      });
    }

    // 깊은 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding || isOutro ? 3.6 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isClimax ? 0.34 : 0.26,
      });
      if (!isOutro && !isEnding && !isVerseA) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: isClimax ? 0.3 : 0.22,
        });
      }
    }

    // 웅장한 대북/팀파니 (빌드업부터 엔딩까지)
    if (isBuild) {
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'drum', gain: 0.4 });
      events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.3 });
    } else if (isClimax) {
      events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'drum', gain: 0.5 });
      events.push({ beat: startBeat + 1.5, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 3, duration: 0.6, note: chord.bass, instrument: 'drum', gain: 0.42 });
    } else if (isOutro || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 1.2 : 0.7,
        note: chord.bass,
        instrument: 'drum',
        gain: isEnding ? 0.38 : 0.3,
      });
    }

    // 현대 퓨전 리듬 섹션 (킥, 스네어, 하이햇)
    if (isIntro || isOutro || isEnding) {
      continue;
    }

    const hatStep = isBuild || isClimax ? 0.5 : 1;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isVerseA ? 0.06 : isOffbeat ? 0.08 : 0.12,
      });
    }

    if (isVerseB || isBuild || isClimax) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isClimax ? 0.46 : 0.36 });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isClimax ? 0.4 : 0.3,
      });
      if (isBuild || isClimax) {
        events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.24 });
        events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
      } else {
        events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'snare', gain: 0.18 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움(Lv.1) 채보 (총 74개 노트, 롱노트 위주, 동시타 3회, 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 2 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 1, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 0 },
  { beat: 9, lane: 1 },
  { beat: 10, lane: 2, length: 1.5 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 0 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 26, lane: 3, length: 1.5 },
  { beat: 28, lane: 3 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 1, length: 1.5 },
  { beat: 32, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 0, length: 1.5 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 1, length: 1.5 },

  // B 파트 - 점층적 고조 (40~56박)
  { beat: 40, lane: 2 },
  { beat: 41, lane: 3 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3, length: 1.5 },

  // 클라이맥스 (56~80박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 0 },
  { beat: 60, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 70, lane: 1, length: 1.5 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 3, length: 1.5 },
  { beat: 76, lane: 2 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 0 },
  { beat: 78, lane: 1, length: 1.5 },

  // 엔딩 (80~87박)
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 0, length: 2.0 },
  { beat: 84, lane: 3, length: 2.0 },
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
  return chord.arp[1] || 'B4';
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
        durationBeat: isHold ? note.length : 0.7,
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

export const arirangBreeze = {
  id: 'arirang-breeze',
  title: '달빛 아리랑',
  subtitle: 'Moonlight Arirang',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 1,
  durationSec: DURATION_SEC,
  accentColor: '#ffb88c',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
