// 별빛 캐롤 - 맑은 종소리와 웅장한 스트링이 어우러진 크리스마스 캐롤 오리지널 곡 및 4키 채보

const BPM = 112;
const DURATION_SEC = 54;
// 모든 채보 노트 키음의 대표 주 멜로디 악기
const KEY_INSTRUMENT = 'bell';

// 코드 진행별 구성음 정의 (따뜻한 F 메이저 크리스마스 캐롤 계열)
const CHORDS = {
  F: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'F4'], arp: ['F4', 'A4', 'C5', 'F5'] },
  C: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'C4'], arp: ['C4', 'E4', 'G4', 'C5'] },
  C7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'Bb3'], arp: ['C4', 'E4', 'G4', 'Bb4'] },
  Dm7: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'E5', 'G5'] },
  Bb: { bass: 'Bb1', pad: ['Bb2', 'D3', 'F3', 'Bb3'], arp: ['Bb3', 'D4', 'F4', 'Bb4'] },
  Gm7: { bass: 'G2', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] },
};

// 마디별 코드 진행 (총 25마디 = 100박, 약 53.6초 + 여운)
const PROGRESSION = [
  // 인트로: 반짝이는 오르골과 하프 (마디 0~1, 0~8박)
  { bar: 0, chord: 'F', section: 'intro' },
  { bar: 1, chord: 'C7', section: 'intro' },
  // A 파트: 포근한 캐롤 테마 (마디 2~5, 8~24박)
  { bar: 2, chord: 'F', section: 'verseA' },
  { bar: 3, chord: 'Dm7', section: 'verseA' },
  { bar: 4, chord: 'Bb', section: 'verseA' },
  { bar: 5, chord: 'C7', section: 'verseA' },
  // A' 파트: 따뜻한 선율 변주 (마디 6~9, 24~40박)
  { bar: 6, chord: 'F', section: 'verseB' },
  { bar: 7, chord: 'Am7', section: 'verseB' },
  { bar: 8, chord: 'Gm7', section: 'verseB' },
  { bar: 9, chord: 'C7', section: 'verseB' },
  // 프리코러스: 설레는 기대감과 상승 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Bb', section: 'pre' },
  { bar: 11, chord: 'C', section: 'pre' },
  { bar: 12, chord: 'Am7', section: 'pre' },
  { bar: 13, chord: 'Dm7', section: 'pre' },
  // 코러스 1: 웅장한 스트링과 종소리 후크 (마디 14~17, 56~72박)
  { bar: 14, chord: 'F', section: 'chorus' },
  { bar: 15, chord: 'C', section: 'chorus' },
  { bar: 16, chord: 'Dm7', section: 'chorus' },
  { bar: 17, chord: 'Am7', section: 'chorus' },
  // 코러스 2: 별빛 클라이맥스 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Bb', section: 'chorus' },
  { bar: 19, chord: 'F', section: 'chorus' },
  { bar: 20, chord: 'Gm7', section: 'chorus' },
  { bar: 21, chord: 'C7', section: 'chorus' },
  // 피날레: 눈 내리는 듯한 포근한 마무리 (마디 22~24, 88~100박)
  { bar: 22, chord: 'Bb', section: 'outro' },
  { bar: 23, chord: 'C7', section: 'outro' },
  { bar: 24, chord: 'F', section: 'ending' },
];

// 종소리/일렉피아노 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 오르골 반짝임 (0~4박은 반주 장식, 4~8박은 워밍업 키음)
  { beat: 0, duration: 0.5, note: 'C5', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.5, note: 'F5', instrument: 'bell', gain: 0.2 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 1.5, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.2 },
  { beat: 2, duration: 1.5, note: 'F5', instrument: 'bell', gain: 0.22 },
  { beat: 4, duration: 0.9, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 5, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.24 },
  { beat: 6, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.26 },

  // A 파트 (8~24박) - 포근한 캐롤 선율
  { beat: 8, duration: 0.9, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 9, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 10, duration: 1.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 12, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 13, duration: 0.9, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.28 },
  { beat: 16, duration: 0.9, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 17, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 18, duration: 1.5, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 20, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 21, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.26 },
  { beat: 22, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.28 },

  // A' 파트 (24~40박) - 따뜻한 변주와 오르골 브릿지
  { beat: 24, duration: 0.9, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 25, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 26, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 27, duration: 0.9, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 28, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 29, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 30, duration: 1.5, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 32, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 33, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 34, duration: 0.9, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 35, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.28 },
  { beat: 36, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 37, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },

  // 프리코러스 (40~56박) - 설레는 상승감
  { beat: 40, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 41, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.27 },
  { beat: 42, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.29 },
  { beat: 44, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.28 },
  { beat: 45, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 46, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.27 },
  { beat: 48, duration: 0.9, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 49, duration: 0.9, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 50, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.3 },
  { beat: 51, duration: 0.9, note: 'C6', instrument: 'epiano', gain: 0.3 },
  { beat: 52, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 53, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.29 },
  { beat: 54, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.3 },

  // 코러스 1 (56~72박) - 메인 캐롤 종소리 후크
  { beat: 56, duration: 0.9, note: 'A5', instrument: 'epiano', gain: 0.26 },
  { beat: 56, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.32 },
  { beat: 57, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 58, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.28 },
  { beat: 59, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 60, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 61, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.29 },
  { beat: 64, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.28 },
  { beat: 65, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 66, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 67, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 68, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 69, duration: 0.9, note: 'F5', instrument: 'bell', gain: 0.27 },
  { beat: 70, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.28 },

  // 코러스 2 (72~88박) - 별빛 클라이맥스
  { beat: 72, duration: 0.9, note: 'F5', instrument: 'epiano', gain: 0.26 },
  { beat: 72, duration: 0.9, note: 'D6', instrument: 'bell', gain: 0.32 },
  { beat: 73, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 74, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.29 },
  { beat: 75, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 76, duration: 0.9, note: 'C6', instrument: 'bell', gain: 0.31 },
  { beat: 77, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 78, duration: 1.5, note: 'F5', instrument: 'bell', gain: 0.29 },
  { beat: 80, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 81, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 82, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.3 },
  { beat: 83, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 84, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.29 },
  { beat: 85, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.32 },

  // 피날레 (88~100박) - 눈 내리는 듯한 마무리와 여운
  { beat: 88, duration: 0.9, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 89, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.25 },
  { beat: 90, duration: 1.5, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 92, duration: 0.9, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 93, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 94, duration: 1.5, note: 'G5', instrument: 'bell', gain: 0.26 },
  { beat: 96, duration: 2.0, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 96, duration: 2.0, note: 'C6', instrument: 'bell', gain: 0.3 },
  { beat: 96.5, duration: 2.8, note: 'A5', instrument: 'bell', gain: 0.18 },
  { beat: 97, duration: 2.5, note: 'F6', instrument: 'bell', gain: 0.16 },
];

// 반주(스트링, 일렉피아노, 하프, 베이스, 슬레이벨/드럼, 팀파니) 및 미매핑 장식 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isPre = item.section === 'pre';
    const isChorus = item.section === 'chorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 포근하고 웅장한 스트링 합주
    if (!isIntro) {
      const stringGain = isChorus ? 0.12 : isPre ? 0.095 : 0.075;
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.85,
          note: padNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
    }

    // 따뜻한 크리스마스 일렉피아노 코드
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.6 : 1.9,
        note: padNote,
        instrument: 'epiano',
        gain: isChorus ? 0.11 : 0.085,
      });
      if (!isEnding && !isIntro) {
        events.push({
          beat: startBeat + 2,
          duration: 1.7,
          note: padNote,
          instrument: 'epiano',
          gain: isChorus ? 0.095 : 0.075,
        });
      }
    }

    // 하프 아르페지오 (인트로, 프리코러스, 코러스, 아웃트로 및 A' 끝마디)
    if (isIntro || isPre || isChorus || isOutro || item.bar === 9) {
      const arpStep = isChorus ? 0.5 : 1;
      const arpCount = isChorus ? 8 : 4;
      for (let step = 0; step < arpCount; step += 1) {
        const arpNote = chord.arp[step % chord.arp.length];
        events.push({
          beat: startBeat + step * arpStep,
          duration: isChorus ? 0.6 : 1.0,
          note: arpNote,
          instrument: 'pluck',
          gain: isChorus ? 0.14 : 0.12,
        });
      }
    }

    // 따뜻한 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isChorus ? 0.32 : 0.25,
      });
      if (!isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.7,
          note: chord.bass,
          instrument: 'bass',
          gain: isChorus ? 0.28 : 0.22,
        });
      }
    }

    // 웅장한 팀파니 포인트 (코러스 진입 예고, 코러스 첫 박, 엔딩)
    if (item.bar === 13) {
      events.push({ beat: startBeat + 3, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.3 });
      events.push({ beat: startBeat + 3.5, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.36 });
    }
    if (item.bar === 14 || item.bar === 18 || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 1.5 : 0.9,
        note: chord.bass,
        instrument: 'drum',
        gain: isEnding ? 0.38 : 0.4,
      });
    }

    // 엔딩 마디는 부드러운 킥 한 번으로 마무리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.42 });
      continue;
    }

    // 경쾌한 슬레이벨 느낌의 8분음표 하이햇 (인트로·아웃트로는 4분음표)
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isChorus ? (isOffbeat ? 0.1 : 0.16) : (isOffbeat ? 0.075 : 0.12),
      });
    }

    // 포근하고 경쾌한 캐롤 드럼 패턴
    if (!isIntro) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isChorus ? 0.48 : 0.42 });
      events.push({
        beat: startBeat + (isChorus ? 2.5 : 2),
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isChorus ? 0.42 : 0.36,
      });
      if (isChorus) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isChorus ? 0.26 : 0.2 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isChorus ? 0.28 : 0.22 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬운 난이도(Lv.1) 채보 (총 80개 노트, 4분음표·롱노트 위주, 동시타 3회, 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 3, length: 1.5 },
  { beat: 12, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 0, length: 1.5 },
  { beat: 16, lane: 1 },
  { beat: 17, lane: 2 },
  { beat: 18, lane: 3, length: 1.5 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 2, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 0 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 2 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 1 },
  { beat: 30, lane: 0, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 34, lane: 3 },
  { beat: 35, lane: 2 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 1, length: 1.5 },

  // 프리코러스 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 2 },
  { beat: 42, lane: 3, length: 1.5 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 46, lane: 0, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 3 },
  { beat: 54, lane: 2, length: 1.5 },

  // 코러스 1 (56~72박) - 하이라이트 동시타 1회
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 64, lane: 0 },
  { beat: 65, lane: 2 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 70, lane: 1, length: 1.5 },

  // 코러스 2 (72~88박) - 하이라이트 동시타 1회
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 0, length: 1.5 },
  { beat: 80, lane: 1 },
  { beat: 81, lane: 2 },
  { beat: 82, lane: 3 },
  { beat: 83, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 3, length: 1.5 },

  // 피날레 (88~98박) - 엔딩 동시타 롱노트 1회
  { beat: 88, lane: 2 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 0, length: 1.5 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 94, lane: 1, length: 1.5 },
  { beat: 96, lane: 0, length: 2.0 },
  { beat: 96, lane: 3, length: 2.0 },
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

export const snowyCarol = {
  id: 'snowy-carol',
  title: '별빛 캐롤',
  subtitle: 'Starlight Carol',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 1,
  durationSec: DURATION_SEC,
  accentColor: '#ff9ebb',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
