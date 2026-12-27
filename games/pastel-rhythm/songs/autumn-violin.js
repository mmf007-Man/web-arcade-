// 가을의 바이올린 - 낙엽 지는 창가에서 울리는 서정적 클래식 실내악 발라드 및 4키 채보

const BPM = 108;
const DURATION_SEC = 54;
const KEY_INSTRUMENT = 'violin';

// 코드 진행별 구성음 정의 (D 마이너 / F 메이저 실내악 화성)
const CHORDS = {
  Dm9: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'E4'], arp: ['D4', 'F4', 'A4', 'E5'], timpani: 'D2' },
  A7sus4: { bass: 'A2', pad: ['A2', 'D3', 'E3', 'G3'], arp: ['A3', 'D4', 'E4', 'G4'], timpani: 'A2' },
  Bbmaj7: { bass: 'Bb2', pad: ['Bb2', 'D3', 'F3', 'A3'], arp: ['Bb3', 'D4', 'F4', 'A4'], timpani: 'Bb2' },
  Gm7: { bass: 'G2', pad: ['G2', 'Bb2', 'D3', 'F3'], arp: ['G3', 'Bb3', 'D4', 'F4'], timpani: 'G2' },
  A7: { bass: 'A2', pad: ['A2', 'C#3', 'E3', 'G3'], arp: ['A3', 'C#4', 'E4', 'G4'], timpani: 'A2' },
  C6: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'A3'], arp: ['C4', 'E4', 'G4', 'A4'], timpani: 'C2' },
  C7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'Bb3'], arp: ['C4', 'E4', 'G4', 'Bb4'], timpani: 'C2' },
  Fmaj7: { bass: 'F2', pad: ['F2', 'A2', 'C3', 'E3'], arp: ['F3', 'A3', 'C4', 'E4'], timpani: 'F2' },
  Am7: { bass: 'A2', pad: ['A2', 'C3', 'E3', 'G3'], arp: ['A3', 'C4', 'E4', 'G4'], timpani: 'A2' },
};

// 마디별 코드 진행 (총 24마디 = 96박, 약 53.3초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Dm9', section: 'intro' },
  { bar: 1, chord: 'A7sus4', section: 'intro' },
  // A 파트 (마디 2~5, 8~24박)
  { bar: 2, chord: 'Dm9', section: 'verseA' },
  { bar: 3, chord: 'Bbmaj7', section: 'verseA' },
  { bar: 4, chord: 'Gm7', section: 'verseA' },
  { bar: 5, chord: 'A7', section: 'verseA' },
  // A' 파트 (마디 6~9, 24~40박)
  { bar: 6, chord: 'Dm9', section: 'verseB' },
  { bar: 7, chord: 'C6', section: 'verseB' },
  { bar: 8, chord: 'Bbmaj7', section: 'verseB' },
  { bar: 9, chord: 'A7', section: 'verseB' },
  // 브릿지 (마디 10~13, 40~56박)
  { bar: 10, chord: 'Gm7', section: 'bridge' },
  { bar: 11, chord: 'C7', section: 'bridge' },
  { bar: 12, chord: 'Fmaj7', section: 'bridge' },
  { bar: 13, chord: 'A7', section: 'bridge' },
  // 클라이맥스 1 (마디 14~17, 56~72박)
  { bar: 14, chord: 'Bbmaj7', section: 'climax' },
  { bar: 15, chord: 'C6', section: 'climax' },
  { bar: 16, chord: 'Am7', section: 'climax' },
  { bar: 17, chord: 'Dm9', section: 'climax' },
  // 클라이맥스 2 (마디 18~21, 72~88박)
  { bar: 18, chord: 'Gm7', section: 'climax' },
  { bar: 19, chord: 'A7', section: 'climax' },
  { bar: 20, chord: 'Bbmaj7', section: 'climax' },
  { bar: 21, chord: 'A7', section: 'climax' },
  // 아웃트로 & 엔딩 (마디 22~23, 88~96박)
  { bar: 22, chord: 'Gm7', section: 'outro' },
  { bar: 23, chord: 'Dm9', section: 'ending' },
];

// 바이올린 솔로 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 도입 선율 (0~8박)
  { beat: 0, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.22 },
  { beat: 1, duration: 1.0, note: 'F5', instrument: 'violin', gain: 0.24 },
  { beat: 2, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.24 },
  { beat: 4, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.26 },
  { beat: 5, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'D5', instrument: 'violin', gain: 0.28 },

  // A 파트 (8~24박) - 서정적 제1주제
  { beat: 8, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 9, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 10, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 11, duration: 0.9, note: 'A4', instrument: 'violin', gain: 0.26 },
  { beat: 12, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.28 },
  { beat: 13, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 16, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 17, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 19, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.26 },
  { beat: 20, duration: 0.9, note: 'C#5', instrument: 'violin', gain: 0.28 },
  { beat: 21, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.28 },

  // A' 파트 (24~40박) - 흐르는 8분음표 변주
  { beat: 24, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 25, duration: 0.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 25.5, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 26, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 27, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 28, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 29, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 32, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 33, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 33.5, duration: 0.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 34, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 35, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.26 },
  { beat: 36, duration: 0.9, note: 'C#5', instrument: 'violin', gain: 0.28 },
  { beat: 37, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },

  // 브릿지 (40~56박) - 따스한 햇살의 전환
  { beat: 40, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 41, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 42, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 43, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.26 },
  { beat: 44, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.28 },
  { beat: 45, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 48, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 49, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 49.5, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 50, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 51, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.26 },
  { beat: 52, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 53, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.26 },

  // 클라이맥스 1 (56~72박) - 고음역 도약과 팀파니 울림
  { beat: 56, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 56, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.26 },
  { beat: 57, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 57.5, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 58, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 59, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 60, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 61, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 62, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 64, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 65, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 66, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.28 },
  { beat: 67, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 68, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 69, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 70, duration: 1.5, note: 'D5', instrument: 'violin', gain: 0.3 },

  // 클라이맥스 2 (72~88박) - 절정의 서정미
  { beat: 72, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 72, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.26 },
  { beat: 73, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 74, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 75, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 76, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 77, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 80, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 81, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 82, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 83, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 84, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 85, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.3 },

  // 아웃트로 & 엔딩 (88~96박) - 낙엽처럼 잔잔한 마무리
  { beat: 88, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.26 },
  { beat: 89, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.26 },
  { beat: 90, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.26 },
  { beat: 92, duration: 3.0, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 92, duration: 3.0, note: 'A4', instrument: 'violin', gain: 0.24 },
];

// 반주(일렉피아노, 스트링 앙상블, 피치카토/하프, 첼로 베이스, 클라이맥스 팀파니) 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isBridge = item.section === 'bridge';
    const isClimax = item.section === 'climax';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 1. 서정적 피아노 코드 반주 (epiano)
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 2.0,
        note: padNote,
        instrument: 'epiano',
        gain: isClimax ? 0.12 : 0.09,
      });
      if (!isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: padNote,
          instrument: 'epiano',
          gain: isClimax ? 0.1 : 0.08,
        });
      }
    }

    // 2. 따뜻한 현악 앙상블 패드 (strings)
    if (!isIntro && !isVerseA) {
      const stringNotes = [chord.pad[1], chord.pad[2], chord.pad[3]];
      for (const strNote of stringNotes) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.9 : 3.8,
          note: strNote,
          instrument: 'strings',
          gain: isClimax ? 0.14 : isBridge ? 0.11 : 0.09,
        });
      }
    }

    // 3. 피치카토 / 하프 아르페지오 (pluck)
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.5,
          duration: 1.6,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.12,
        });
      });
    } else if (isIntro || isOutro) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.9,
          note: chord.arp[step % chord.arp.length],
          instrument: 'pluck',
          gain: 0.13,
        });
      }
    } else {
      for (let step = 0; step < 8; step += 1) {
        const arpIndex = step < 4 ? step : 7 - step;
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: chord.arp[arpIndex],
          instrument: 'pluck',
          gain: isClimax ? 0.12 : 0.1,
        });
      }
    }

    // 4. 첼로 저음 라인 (bass)
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 1.9,
        note: chord.bass,
        instrument: 'bass',
        gain: isClimax ? 0.32 : 0.25,
      });
      if (!isEnding) {
        events.push({
          beat: startBeat + 2,
          duration: 1.8,
          note: chord.bass,
          instrument: 'bass',
          gain: isClimax ? 0.28 : 0.22,
        });
      }
    }

    // 5. 클라이맥스 팀파니 (drum)
    if (isClimax) {
      events.push({
        beat: startBeat,
        duration: 0.9,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.34,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.65,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.24,
      });
    } else if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 1.4,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.26,
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 88개 노트, 동시타 4회, 긴 활 롱노트 포함, 교차 홀드 및 동일 레인 겹침 0건)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 1 },
  { beat: 5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 2 },
  { beat: 9, lane: 1 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 2 },
  { beat: 14, lane: 3, length: 1.5 },
  { beat: 16, lane: 2 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 0 },
  { beat: 19, lane: 1 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26, lane: 2 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 1 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 3 },
  { beat: 38, lane: 2, length: 1.5 },

  // 브릿지 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 2 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 3 },
  { beat: 46, lane: 2, length: 1.5 },
  { beat: 48, lane: 3 },
  { beat: 49, lane: 2 },
  { beat: 49.5, lane: 1 },
  { beat: 50, lane: 0 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 3 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 클라이맥스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 1 },
  { beat: 58, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 0 },
  { beat: 66, lane: 1 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 3 },
  { beat: 69, lane: 2 },
  { beat: 70, lane: 1, length: 1.5 },

  // 클라이맥스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 3 },
  { beat: 78, lane: 2, length: 1.5 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 82, lane: 1 },
  { beat: 83, lane: 0 },
  { beat: 84, lane: 1 },
  { beat: 85, lane: 2 },
  { beat: 86, lane: 3, length: 1.5 },

  // 아웃트로 & 엔딩 (88~95박)
  { beat: 88, lane: 2 },
  { beat: 89, lane: 1 },
  { beat: 90, lane: 0, length: 1.5 },
  { beat: 92, lane: 0, length: 3.0 },
  { beat: 92, lane: 3, length: 3.0 },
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
        durationBeat: isHold ? note.length : 0.8,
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

export const autumnViolin = {
  id: 'autumn-violin',
  title: '가을의 바이올린',
  subtitle: 'Autumn Violin',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#fdba74',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
