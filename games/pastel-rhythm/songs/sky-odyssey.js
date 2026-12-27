// 하늘의 오디세이 - 웅장한 판타지 JRPG 모험 오케스트라 + 신스 오리지널 곡 및 4키 채보

const BPM = 122;
const DURATION_SEC = 54;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (D 메이저 + ♭VI·♭VII 영웅 모달 인터체인지)
const CHORDS = {
  D: {
    bass: 'D2',
    highBass: 'D3',
    strings: ['D3', 'F#3', 'A3', 'D4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
  A: {
    bass: 'A2',
    highBass: 'A3',
    strings: ['A3', 'C#4', 'E4', 'A4'],
    arp: ['A4', 'C#5', 'E5', 'A5'],
  },
  Bm7: {
    bass: 'B2',
    highBass: 'B3',
    strings: ['B3', 'D4', 'F#4', 'A4'],
    arp: ['B4', 'D5', 'F#5', 'A5'],
  },
  'F#m7': {
    bass: 'F#2',
    highBass: 'F#3',
    strings: ['F#3', 'A3', 'C#4', 'E4'],
    arp: ['F#4', 'A4', 'C#5', 'E5'],
  },
  G: {
    bass: 'G2',
    highBass: 'G3',
    strings: ['G3', 'B3', 'D4', 'G4'],
    arp: ['G4', 'B4', 'D5', 'G5'],
  },
  Em7: {
    bass: 'E2',
    highBass: 'E3',
    strings: ['E3', 'G3', 'B3', 'D4'],
    arp: ['E4', 'G4', 'B4', 'D5'],
  },
  Asus4: {
    bass: 'A2',
    highBass: 'A3',
    strings: ['A3', 'D4', 'E4', 'A4'],
    arp: ['A4', 'D5', 'E5', 'A5'],
  },
  Bb: {
    bass: 'Bb2',
    highBass: 'Bb3',
    strings: ['Bb3', 'D4', 'F4', 'Bb4'],
    arp: ['Bb4', 'D5', 'F5', 'Bb5'],
  },
  C: {
    bass: 'C2',
    highBass: 'C3',
    strings: ['C3', 'E3', 'G3', 'C4'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
};

// 마디별 코드 진행 (총 27마디 = 108박, 약 53.1초 + 여운)
const PROGRESSION = [
  // 영웅적 팡파르 인트로 (마디 0~3, 0~16박)
  { bar: 0, chord: 'D', section: 'intro' },
  { bar: 1, chord: 'G', section: 'intro' },
  { bar: 2, chord: 'A', section: 'intro' },
  { bar: 3, chord: 'D', section: 'intro' },
  // 경쾌한 모험 필드 A파트 (마디 4~11, 16~48박)
  { bar: 4, chord: 'D', section: 'field' },
  { bar: 5, chord: 'A', section: 'field' },
  { bar: 6, chord: 'Bm7', section: 'field' },
  { bar: 7, chord: 'F#m7', section: 'field' },
  { bar: 8, chord: 'G', section: 'field' },
  { bar: 9, chord: 'D', section: 'field' },
  { bar: 10, chord: 'Em7', section: 'field' },
  { bar: 11, chord: 'A', section: 'field' },
  // 긴장감 고조 브릿지 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Bm7', section: 'bridge' },
  { bar: 13, chord: 'G', section: 'bridge' },
  { bar: 14, chord: 'Bb', section: 'bridge' },
  { bar: 15, chord: 'Asus4', section: 'bridge' },
  // 웅장한 메인 테마 클라이맥스 (마디 16~23, 64~96박)
  { bar: 16, chord: 'D', section: 'climax' },
  { bar: 17, chord: 'A', section: 'climax' },
  { bar: 18, chord: 'Bm7', section: 'climax' },
  { bar: 19, chord: 'G', section: 'climax' },
  { bar: 20, chord: 'D', section: 'climax' },
  { bar: 21, chord: 'Em7', section: 'climax' },
  { bar: 22, chord: 'G', section: 'climax' },
  { bar: 23, chord: 'A', section: 'climax' },
  // 승리의 피날레 (마디 24~26, 96~108박)
  { bar: 24, chord: 'Bb', section: 'finale' },
  { bar: 25, chord: 'C', section: 'finale' },
  { bar: 26, chord: 'D', section: 'ending' },
];

// 메인 리드 및 신비로운 벨 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 도입 벨 팡파르 (0~4박, 반주 장식)
  { beat: 0, duration: 0.5, note: 'D5', instrument: 'bell', gain: 0.22 },
  { beat: 0.5, duration: 0.5, note: 'F#5', instrument: 'bell', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 2, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.26 },

  // 인트로 워밍업 및 영웅 팡파르 (4~16박)
  { beat: 4, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.24 },
  { beat: 5, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 6, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 8, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 9, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 10, duration: 1.5, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 12, duration: 0.9, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 13, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.28 },

  // 경쾌한 모험 필드 A파트 (16~48박)
  { beat: 16, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.26 },
  { beat: 17, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 18, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 18.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 20, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.26 },
  { beat: 21, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 24, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 25, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 26, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 26.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.26 },
  { beat: 27, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 28, duration: 0.75, note: 'E5', instrument: 'lead', gain: 0.26 },
  { beat: 29, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 30, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 32, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 33, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 34, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 34.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 35, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 36, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 37, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 40, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 41, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 42, duration: 0.75, note: 'E5', instrument: 'bell', gain: 0.25 },
  { beat: 43, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 44, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 45, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },

  // 긴장감 고조 브릿지 (48~64박)
  { beat: 48, duration: 0.75, note: 'F#5', instrument: 'bell', gain: 0.26 },
  { beat: 49, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 50, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.28 },
  { beat: 52, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 53, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 54, duration: 0.75, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 55, duration: 0.75, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 56, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.28 },
  { beat: 57, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 58, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.28 },
  { beat: 59, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 60, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 61, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'C#6', instrument: 'lead', gain: 0.3 },

  // 웅장한 메인 테마 클라이맥스 (64~96박)
  { beat: 64, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 64, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 65.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.28 },
  { beat: 66, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 68, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 69, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.28 },
  { beat: 70, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 70.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 71, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 72, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 73, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 74, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 76, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 77, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 80, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 80, duration: 0.75, note: 'F#5', instrument: 'bell', gain: 0.24 },
  { beat: 81.5, duration: 0.5, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 82, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 84, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.3 },
  { beat: 85, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 86, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 87, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 88, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 89, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 90, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 92, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.28 },
  { beat: 93, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 94, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },

  // 승리의 피날레 (96~108박)
  { beat: 96, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 96, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 98, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 100, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 101, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 102, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 104, duration: 2.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 104, duration: 2.5, note: 'F#5', instrument: 'bell', gain: 0.28 },
];

// 반주(오케스트라 스트링, 팀파니/북, 옥타브 베이스, 하프 아르페지오, 드럼) 및 미매핑 장식 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isField = item.section === 'field';
    const isBridge = item.section === 'bridge';
    const isClimax = item.section === 'climax';
    const isFinale = item.section === 'finale';
    const isEnding = item.section === 'ending';

    // 웅장한 영웅 오케스트라 스트링 패드
    const stringGain = isClimax || isFinale || isEnding
      ? 0.13
      : isBridge || isIntro
        ? 0.11
        : 0.085;
    for (const stringNote of chord.strings) {
      if (isField) {
        events.push({
          beat: startBeat,
          duration: 1.9,
          note: stringNote,
          instrument: 'strings',
          gain: stringGain,
        });
        events.push({
          beat: startBeat + 2,
          duration: 1.9,
          note: stringNote,
          instrument: 'strings',
          gain: stringGain * 0.9,
        });
      } else {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.9 : 3.75,
          note: stringNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
    }

    // 경쾌한 하프/아르페지오 (pluck)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.5,
          duration: 1.5,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.13,
        });
      });
    } else {
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      const pluckGain = isClimax || isFinale ? 0.13 : 0.11;
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[arpPattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: arpNote,
          instrument: 'pluck',
          gain: step % 2 === 0 ? pluckGain : pluckGain * 0.82,
        });
      }
    }

    // 역동적인 옥타브 베이스
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.34,
      });
    } else if (isIntro && item.bar >= 2) {
      events.push({
        beat: startBeat,
        duration: 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.26,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.highBass,
        instrument: 'bass',
        gain: 0.24,
      });
    } else if (isField) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.85,
          note: step % 2 === 0 ? chord.bass : chord.highBass,
          instrument: 'bass',
          gain: step % 2 === 0 ? 0.3 : 0.24,
        });
      }
    } else if (isBridge || isClimax || isFinale) {
      const bassGain = isClimax || isFinale ? 0.32 : 0.28;
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: step % 2 === 0 ? chord.bass : chord.highBass,
          instrument: 'bass',
          gain: step % 2 === 0 ? bassGain : bassGain * 0.78,
        });
      }
    }

    // 웅장한 모험 북/팀파니 (drum)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 0.8,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.42,
      });
      events.push({
        beat: startBeat,
        duration: 0.25,
        note: null,
        instrument: 'kick',
        gain: 0.46,
      });
      continue;
    }

    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.28 });
      if (item.bar >= 2) {
        events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.3 });
      }
    } else if (isField) {
      events.push({ beat: startBeat, duration: 0.4, note: chord.bass, instrument: 'drum', gain: 0.28 });
      events.push({ beat: startBeat + 2.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.24 });
    } else if (isBridge) {
      if (item.bar === 15) {
        // 클라이맥스 직전 팀파니 빌드업
        for (let step = 0; step < 8; step += 1) {
          events.push({
            beat: startBeat + step * 0.5,
            duration: 0.35,
            note: chord.bass,
            instrument: 'drum',
            gain: 0.24 + step * 0.025,
          });
        }
      } else {
        for (let step = 0; step < 4; step += 1) {
          events.push({
            beat: startBeat + step,
            duration: 0.4,
            note: chord.bass,
            instrument: 'drum',
            gain: step === 0 ? 0.34 : 0.26,
          });
        }
      }
    } else if (isClimax || isFinale) {
      events.push({ beat: startBeat, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.38 });
      events.push({ beat: startBeat + 1.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.28 });
      events.push({ beat: startBeat + 2, duration: 0.4, note: chord.bass, instrument: 'drum', gain: 0.32 });
      events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.3 });
    }

    // 킥 / 스네어 / 하이햇 리듬 섹션
    const hatStep = isIntro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.08 : 0.13,
      });
    }

    if (isIntro) {
      if (item.bar >= 2) {
        events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      }
    } else {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      if (isClimax || isFinale) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
      } else if (isField) {
        events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
      if (item.bar === 15) {
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.26 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 91개 노트, Lv.2 쉬움, 동시타 4회, 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 및 영웅 팡파르 (4~16박)
  { beat: 4, lane: 2 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 0, length: 1.5 },
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 3, length: 1.5 },
  { beat: 12, lane: 3 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },

  // 경쾌한 모험 필드 A파트 (16~48박)
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 18, lane: 2 },
  { beat: 18.5, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 26.5, lane: 2 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 1 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 34, lane: 3 },
  { beat: 34.5, lane: 2 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 0 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 3, length: 1.5 },
  { beat: 40, lane: 2 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 0 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 3 },
  { beat: 46, lane: 2, length: 1.5 },

  // 긴장감 고조 브릿지 (48~64박)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 3, length: 1.5 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 1 },
  { beat: 54, lane: 0 },
  { beat: 55, lane: 2 },
  { beat: 56, lane: 1 },
  { beat: 57, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 1, length: 1.5 },

  // 웅장한 메인 테마 클라이맥스 (64~96박)
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 3, length: 1.5 },
  { beat: 68, lane: 3 },
  { beat: 69, lane: 2 },
  { beat: 70, lane: 1 },
  { beat: 70.5, lane: 2 },
  { beat: 71, lane: 3 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 74, lane: 0, length: 1.5 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 3, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 3, length: 1.5 },
  { beat: 84, lane: 3 },
  { beat: 85, lane: 2 },
  { beat: 86, lane: 1 },
  { beat: 87, lane: 0 },
  { beat: 88, lane: 1 },
  { beat: 89, lane: 2 },
  { beat: 90, lane: 3, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 94, lane: 3, length: 1.5 },

  // 승리의 피날레 (96~107박)
  { beat: 96, lane: 0 },
  { beat: 96, lane: 2 },
  { beat: 98, lane: 3, length: 1.5 },
  { beat: 100, lane: 0 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 2, length: 1.5 },
  { beat: 104, lane: 0, length: 2.5 },
  { beat: 104, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'F#5';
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
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.3),
      };
    } else if (candidates.length > 0) {
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 마디 코드 화음 배정
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.28) * 1.15),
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

export const skyOdyssey = {
  id: 'sky-odyssey',
  title: '하늘의 오디세이',
  subtitle: 'Sky Odyssey',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#82c2ff',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
