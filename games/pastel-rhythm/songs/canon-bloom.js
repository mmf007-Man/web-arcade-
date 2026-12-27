// 캐논 인 파스텔 - 파헬벨의 캐논 진행을 오케스트라로 편곡한 클래식 곡 및 4키 채보

const BPM = 98;
const DURATION_SEC = 58;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'epiano';

// D 메이저 캐논 코드 구성음 정의 (첼로 베이스, 스트링 패드, 하프 아르페지오)
const CHORDS = {
  D: {
    bass: 'D3',
    strings: ['D3', 'F#3', 'A3', 'D4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
  D_low: {
    bass: 'D2',
    strings: ['D3', 'F#3', 'A3', 'D4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
  A: {
    bass: 'A2',
    strings: ['A2', 'C#3', 'E3', 'A3'],
    arp: ['A3', 'C#4', 'E4', 'A4'],
  },
  Bm: {
    bass: 'B2',
    strings: ['B2', 'D3', 'F#3', 'B3'],
    arp: ['B3', 'D4', 'F#4', 'B4'],
  },
  Fsm: {
    bass: 'F#2',
    strings: ['F#3', 'A3', 'C#4', 'F#4'],
    arp: ['F#4', 'A4', 'C#5', 'F#5'],
  },
  G: {
    bass: 'G2',
    strings: ['G3', 'B3', 'D4', 'G4'],
    arp: ['G4', 'B4', 'D5', 'G5'],
  },
};

// 파헬벨의 캐논 8박 기본 화성 순환 (D - A - Bm - F#m - G - D - G - A)
const CANON_CYCLE = ['D', 'A', 'Bm', 'Fsm', 'G', 'D_low', 'G', 'A'];

// 8박 사이클별 섹션 구성 (총 11사이클 88박 + 피날레 4박 = 92박, 약 56.3초 + 여운)
const CYCLES = [
  { index: 0, section: 'intro' }, // 0~8박: 베이스 & 하프 인트로
  { index: 1, section: 'var1' }, // 8~16박: 우아한 주선율 1변주 (전반)
  { index: 2, section: 'var1' }, // 16~24박: 우아한 주선율 1변주 (후반)
  { index: 3, section: 'var2' }, // 24~32박: 맑은 아르페지오 2변주 (전반)
  { index: 4, section: 'var2' }, // 32~40박: 맑은 아르페지오 2변주 (후반)
  { index: 5, section: 'build' }, // 40~48박: 서정적 빌드업 (전반)
  { index: 6, section: 'build' }, // 48~56박: 서정적 빌드업 (후반)
  { index: 7, section: 'climax1' }, // 56~64박: 풀 스트링+팀파니 클라이맥스 1 (전반)
  { index: 8, section: 'climax1' }, // 64~72박: 풀 스트링+팀파니 클라이맥스 1 (후반)
  { index: 9, section: 'climax2' }, // 72~80박: 오케스트라 절정 클라이맥스 2
  { index: 10, section: 'resolve' }, // 80~88박: 장엄한 수렴 및 피날레 예고
];

const ENDING_BEAT = 88;

// 메인 멜로디 이벤트 (채보 노트에 매핑된 이벤트는 키음으로 연주되고 반주에서 제외됨)
const MELODY_EVENTS = [
  // 인트로 워밍업 하프 선율 (4~8박)
  { beat: 4, duration: 0.9, note: 'G4', instrument: 'pluck', gain: 0.25 },
  { beat: 5, duration: 0.9, note: 'A4', instrument: 'pluck', gain: 0.26 },
  { beat: 6, duration: 0.9, note: 'B4', instrument: 'pluck', gain: 0.27 },
  { beat: 7, duration: 0.9, note: 'C#5', instrument: 'pluck', gain: 0.28 },

  // 1변주 전반 - 캐논 대표 주선율 (8~16박)
  { beat: 8, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.29 },
  { beat: 9, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 10, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 11, duration: 0.9, note: 'C#5', instrument: 'epiano', gain: 0.27 },
  { beat: 12, duration: 0.9, note: 'B4', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.9, note: 'A4', instrument: 'epiano', gain: 0.27 },
  { beat: 14, duration: 0.9, note: 'B4', instrument: 'epiano', gain: 0.28 },
  { beat: 15, duration: 0.9, note: 'C#5', instrument: 'epiano', gain: 0.29 },

  // 1변주 후반 - 서정적 응답 선율 (16~24박)
  { beat: 16, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.29 },
  { beat: 17, duration: 0.9, note: 'C#5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 0.9, note: 'B4', instrument: 'epiano', gain: 0.28 },
  { beat: 19, duration: 0.9, note: 'A4', instrument: 'epiano', gain: 0.27 },
  { beat: 20, duration: 0.9, note: 'G4', instrument: 'epiano', gain: 0.28 },
  { beat: 21, duration: 0.9, note: 'F#4', instrument: 'epiano', gain: 0.27 },
  { beat: 22, duration: 1.5, note: 'G4', instrument: 'epiano', gain: 0.29 },

  // 2변주 전반 - 맑은 하프 아르페지오 (24~32박)
  { beat: 24, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.27 },
  { beat: 24.5, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.27 },
  { beat: 25, duration: 0.5, note: 'A5', instrument: 'pluck', gain: 0.29 },
  { beat: 25.5, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 26, duration: 1.5, note: 'F#5', instrument: 'pluck', gain: 0.29 },
  { beat: 28, duration: 0.9, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 29, duration: 0.9, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'E5', instrument: 'pluck', gain: 0.29 },

  // 2변주 후반 - 하행 계단 아르페지오 (32~40박)
  { beat: 32, duration: 0.5, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 32.5, duration: 0.5, note: 'E5', instrument: 'pluck', gain: 0.27 },
  { beat: 33, duration: 0.5, note: 'D5', instrument: 'pluck', gain: 0.28 },
  { beat: 33.5, duration: 0.5, note: 'C#5', instrument: 'pluck', gain: 0.27 },
  { beat: 34, duration: 1.5, note: 'B4', instrument: 'pluck', gain: 0.29 },
  { beat: 36, duration: 0.9, note: 'B4', instrument: 'pluck', gain: 0.28 },
  { beat: 37, duration: 0.9, note: 'D5', instrument: 'pluck', gain: 0.29 },
  { beat: 38, duration: 1.5, note: 'E5', instrument: 'pluck', gain: 0.3 },

  // 빌드업 전반 - 상행 피아노 선율 (40~48박)
  { beat: 40, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.29 },
  { beat: 41, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 42, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 43, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.31 },
  { beat: 44, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 45, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 46, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.31 },

  // 빌드업 후반 - 클라이맥스 예고 (48~56박)
  { beat: 48, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 49, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.29 },
  { beat: 50, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.3 },
  { beat: 51, duration: 0.9, note: 'F#5', instrument: 'epiano', gain: 0.3 },
  { beat: 52, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.3 },
  { beat: 52.5, duration: 0.5, note: 'A5', instrument: 'epiano', gain: 0.31 },
  { beat: 53, duration: 0.9, note: 'B5', instrument: 'epiano', gain: 0.31 },
  { beat: 54, duration: 1.5, note: 'A5', instrument: 'bell', gain: 0.3 },

  // 클라이맥스 1 전반 - 풀 스트링 & 벨 (56~64박)
  { beat: 56, duration: 0.9, note: 'D5', instrument: 'strings', gain: 0.31 },
  { beat: 56, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.31 },
  { beat: 57, duration: 0.5, note: 'E5', instrument: 'bell', gain: 0.28 },
  { beat: 57.5, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 58, duration: 0.9, note: 'F#5', instrument: 'strings', gain: 0.31 },
  { beat: 59, duration: 0.9, note: 'C#5', instrument: 'strings', gain: 0.3 },
  { beat: 60, duration: 0.9, note: 'D5', instrument: 'bell', gain: 0.3 },
  { beat: 61, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.31 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'strings', gain: 0.32 },

  // 클라이맥스 1 후반 - 오케스트라 도약 (64~72박)
  { beat: 64, duration: 0.9, note: 'F#5', instrument: 'strings', gain: 0.31 },
  { beat: 64, duration: 0.9, note: 'D5', instrument: 'bell', gain: 0.3 },
  { beat: 65, duration: 0.9, note: 'E5', instrument: 'bell', gain: 0.3 },
  { beat: 66, duration: 0.9, note: 'D5', instrument: 'strings', gain: 0.31 },
  { beat: 67, duration: 0.9, note: 'A4', instrument: 'strings', gain: 0.29 },
  { beat: 68, duration: 0.5, note: 'B4', instrument: 'bell', gain: 0.29 },
  { beat: 68.5, duration: 0.5, note: 'D5', instrument: 'bell', gain: 0.3 },
  { beat: 69, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.31 },
  { beat: 70, duration: 1.5, note: 'A5', instrument: 'strings', gain: 0.32 },

  // 클라이맥스 2 - 최고음 절정 (72~80박)
  { beat: 72, duration: 0.9, note: 'F#5', instrument: 'strings', gain: 0.32 },
  { beat: 72, duration: 0.9, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 73, duration: 0.9, note: 'C#6', instrument: 'bell', gain: 0.31 },
  { beat: 74, duration: 0.9, note: 'B5', instrument: 'strings', gain: 0.31 },
  { beat: 75, duration: 0.9, note: 'A5', instrument: 'strings', gain: 0.31 },
  { beat: 76, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.3 },
  { beat: 77, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'E5', instrument: 'strings', gain: 0.31 },

  // 피날레 수렴 (80~88박)
  { beat: 80, duration: 0.9, note: 'F#5', instrument: 'strings', gain: 0.3 },
  { beat: 81, duration: 0.9, note: 'E5', instrument: 'strings', gain: 0.29 },
  { beat: 82, duration: 0.9, note: 'D5', instrument: 'strings', gain: 0.29 },
  { beat: 83, duration: 0.9, note: 'C#5', instrument: 'strings', gain: 0.28 },
  { beat: 84, duration: 0.9, note: 'B4', instrument: 'epiano', gain: 0.28 },
  { beat: 85, duration: 0.9, note: 'D5', instrument: 'epiano', gain: 0.29 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.3 },

  // 장엄한 D장조 피날레 (88~92박)
  { beat: 88, duration: 3.0, note: 'D5', instrument: 'strings', gain: 0.32 },
  { beat: 88, duration: 3.0, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 88.5, duration: 2.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 89, duration: 2.2, note: 'F#5', instrument: 'bell', gain: 0.2 },
];

// 특정 박에 해당하는 캐논 코드 객체 반환
function getChordAtBeat(beat) {
  if (beat >= ENDING_BEAT) {
    return CHORDS.D_low;
  }
  const cycleStep = Math.floor(Math.max(0, beat)) % CANON_CYCLE.length;
  return CHORDS[CANON_CYCLE[cycleStep]];
}

// 오케스트라 반주(스트링, 하프, 일렉피아노, 첼로 베이스, 팀파니, 미세 하이햇) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const cycle of CYCLES) {
    const cycleStart = cycle.index * 8;
    const { section } = cycle;
    const isIntro = section === 'intro';
    const isVar1 = section === 'var1';
    const isVar2 = section === 'var2';
    const isBuild = section === 'build';
    const isClimax = section === 'climax1' || section === 'climax2';
    const isResolve = section === 'resolve';

    for (let step = 0; step < CANON_CYCLE.length; step += 1) {
      const beat = cycleStart + step;
      const chord = CHORDS[CANON_CYCLE[step]];

      // 첼로/콘트라베이스 오스티나토 라인 (모든 사이클)
      events.push({
        beat,
        duration: 0.92,
        note: chord.bass,
        instrument: 'bass',
        gain: isClimax ? 0.34 : isIntro ? 0.24 : 0.29,
      });

      // 바로크 하프/쳄발로 분산 화음
      if (isIntro) {
        if (step < 4) {
          events.push({
            beat,
            duration: 0.45,
            note: chord.arp[0],
            instrument: 'pluck',
            gain: 0.16,
          });
        }
        events.push({
          beat: beat + 0.5,
          duration: 0.45,
          note: chord.strings[2],
          instrument: 'pluck',
          gain: 0.14,
        });
      } else if (isVar1 || isBuild) {
        events.push({
          beat: beat + 0.5,
          duration: 0.45,
          note: chord.strings[2],
          instrument: 'pluck',
          gain: isBuild ? 0.13 : 0.11,
        });
      } else if (isClimax || isResolve) {
        events.push({
          beat: beat + 0.5,
          duration: 0.45,
          note: chord.strings[3],
          instrument: 'pluck',
          gain: isClimax ? 0.14 : 0.11,
        });
      }

      // 웅장한 오케스트라 스트링 패드 (1변주부터 점층적으로 확장)
      if (!isIntro) {
        const voiceCount = isVar1 ? 2 : isVar2 || isBuild ? 3 : 4;
        const stringGain = isClimax
          ? 0.15
          : isResolve
            ? 0.13
            : isBuild
              ? 0.12
              : isVar2
                ? 0.1
                : 0.08;

        for (let i = 0; i < voiceCount; i += 1) {
          events.push({
            beat,
            duration: 0.95,
            note: chord.strings[i],
            instrument: 'strings',
            gain: stringGain,
          });
        }
      }

      // 2변주 및 클라이맥스 중음역 피아노 화음 보강
      if (isVar2) {
        events.push({
          beat,
          duration: 0.85,
          note: chord.strings[0],
          instrument: 'epiano',
          gain: 0.09,
        });
        events.push({
          beat,
          duration: 0.85,
          note: chord.strings[2],
          instrument: 'epiano',
          gain: 0.09,
        });
      } else if (isClimax) {
        events.push({
          beat,
          duration: 0.85,
          note: chord.strings[1],
          instrument: 'epiano',
          gain: 0.08,
        });
      }

      // 미세 리듬 하이햇 (2변주~클라이맥스, 과하지 않은 실내악적 펄스)
      if (isVar2 || isBuild || isClimax) {
        events.push({
          beat,
          duration: 0.06,
          note: null,
          instrument: 'hat',
          gain: isClimax ? 0.08 : 0.06,
        });
        if (isClimax) {
          events.push({
            beat: beat + 0.5,
            duration: 0.06,
            note: null,
            instrument: 'hat',
            gain: 0.05,
          });
        }
      }

      // 웅장한 팀파니 포인트 및 롤 (빌드업 후반~수렴)
      if (isBuild && (step === 0 || step === 4)) {
        events.push({
          beat,
          duration: 0.35,
          note: chord.bass,
          instrument: 'drum',
          gain: 0.28,
        });
      }
      if (cycle.index === 6 && step === 7) {
        // 클라이맥스 진입 직전 팀파니 롤
        events.push({ beat, duration: 0.25, note: 'A2', instrument: 'drum', gain: 0.32 });
        events.push({ beat: beat + 0.5, duration: 0.25, note: 'A2', instrument: 'drum', gain: 0.38 });
      }
      if (isClimax && step % 2 === 0) {
        events.push({
          beat,
          duration: 0.4,
          note: chord.bass,
          instrument: 'drum',
          gain: step === 0 ? 0.46 : 0.38,
        });
      }
      if (isClimax && step === 7) {
        events.push({ beat: beat + 0.5, duration: 0.25, note: 'A2', instrument: 'drum', gain: 0.36 });
      }
      if (isResolve && (step === 0 || step === 4)) {
        events.push({
          beat,
          duration: 0.4,
          note: chord.bass,
          instrument: 'drum',
          gain: 0.36,
        });
      }
      if (isResolve && step === 7) {
        // 피날레 직전 장엄한 팀파니 롤
        events.push({ beat, duration: 0.25, note: 'A2', instrument: 'drum', gain: 0.34 });
        events.push({ beat: beat + 0.5, duration: 0.25, note: 'A2', instrument: 'drum', gain: 0.42 });
      }
    }
  }

  // 장엄한 D장조 피날레 (88~92박)
  const finalChord = CHORDS.D_low;
  events.push({
    beat: ENDING_BEAT,
    duration: 3.8,
    note: finalChord.bass,
    instrument: 'bass',
    gain: 0.36,
  });
  for (const padNote of finalChord.strings) {
    events.push({
      beat: ENDING_BEAT,
      duration: 3.8,
      note: padNote,
      instrument: 'strings',
      gain: 0.16,
    });
  }
  events.push({
    beat: ENDING_BEAT,
    duration: 3.6,
    note: 'F#4',
    instrument: 'strings',
    gain: 0.14,
  });
  events.push({
    beat: ENDING_BEAT,
    duration: 0.6,
    note: 'D2',
    instrument: 'drum',
    gain: 0.52,
  });

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 85개 노트, 쉬운 난이도 Lv.2, 우아한 계단·롱노트 및 클라이맥스/엔딩 동시타 4회)
const NOTES = [
  // 인트로 워밍업 (4~8박, 4개)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2 },
  { beat: 7, lane: 3 },

  // 1변주 전반 - 우아한 하행·상행 계단 (8~16박, 8개)
  { beat: 8, lane: 3 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 1 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2 },
  { beat: 15, lane: 3 },

  // 1변주 후반 - 서정적 응답과 롱노트 (16~24박, 7개)
  { beat: 16, lane: 3 },
  { beat: 17, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // 2변주 전반 - 맑은 8분음표 상행 계단 아르페지오 (24~32박, 8개)
  { beat: 24, lane: 0 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26, lane: 2, length: 1.5 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 1 },
  { beat: 30, lane: 2, length: 1.5 },

  // 2변주 후반 - 맑은 8분음표 하행 계단 아르페지오 (32~40박, 8개)
  { beat: 32, lane: 3 },
  { beat: 32.5, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 1, length: 1.5 },
  { beat: 36, lane: 0 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 2, length: 1.5 },

  // 빌드업 전반 - 상행 계단 고조 (40~48박, 7개)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 2 },
  { beat: 43, lane: 3 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 46, lane: 0, length: 1.5 },

  // 빌드업 후반 - 클라이맥스 진입 (48~56박, 8개)
  { beat: 48, lane: 3 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 1 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 0 },
  { beat: 52.5, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3, length: 1.5 },

  // 클라이맥스 1 전반 - 동시타 #1 + 풀 오케스트라 (56~64박, 9개)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 62, lane: 2, length: 1.5 },

  // 클라이맥스 1 후반 - 동시타 #2 + 8분음표 상행 (64~72박, 9개)
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 3 },
  { beat: 66, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 0 },
  { beat: 68.5, lane: 1 },
  { beat: 69, lane: 2 },
  { beat: 70, lane: 3, length: 1.5 },

  // 클라이맥스 2 - 동시타 #3 + 장엄한 하행 선율 (72~80박, 8개)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 0 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 3, length: 1.5 },

  // 피날레 수렴 (80~88박, 7개)
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 2, length: 1.5 },

  // 장엄한 D장조 피날레 - 동시타 #4 롱노트 (88~91박, 2개)
  { beat: 88, lane: 0, length: 3.0 },
  { beat: 88, lane: 3, length: 3.0 },
];

// 동시타 보조 화음 음정을 해당 박 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const chord = getChordAtBeat(beat);
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  // 5음 -> 3음 -> 옥타브 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F#4';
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
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 박 코드 화음 배정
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
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
