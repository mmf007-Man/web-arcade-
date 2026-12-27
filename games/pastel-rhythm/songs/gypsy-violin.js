// 폭풍의 바이올린 - 정열적 집시 바이올린 및 비발디풍 클래식 록 오리지널 곡 및 4키 채보

const BPM = 134;
const DURATION_SEC = 54;
const KEY_INSTRUMENT = 'violin';

// 코드 진행별 구성음 정의 (G 마이너 -> A 마이너 전조, 집시·하모닉 마이너 계열)
const CHORDS = {
  Gm: { bass: 'G2', timpani: 'G2', strings: ['G3', 'Bb3', 'D4'], arp: ['G4', 'Bb4', 'D5', 'G5'] },
  Eb: { bass: 'Eb2', timpani: 'G2', strings: ['Eb3', 'G3', 'Bb3'], arp: ['Eb4', 'G4', 'Bb4', 'Eb5'] },
  Cm: { bass: 'C2', timpani: 'C2', strings: ['C3', 'Eb3', 'G3'], arp: ['C4', 'Eb4', 'G4', 'C5'] },
  D7: { bass: 'D2', timpani: 'D2', strings: ['D3', 'F#3', 'A3', 'C4'], arp: ['D4', 'F#4', 'A4', 'C5'] },
  F7: { bass: 'F2', timpani: 'F2', strings: ['F3', 'A3', 'C4', 'Eb4'], arp: ['F4', 'A4', 'C5', 'Eb5'] },
  Bb: { bass: 'Bb2', timpani: 'Bb2', strings: ['Bb3', 'D4', 'F4'], arp: ['Bb4', 'D5', 'F5', 'Bb5'] },
  E7: { bass: 'E2', timpani: 'E2', strings: ['E3', 'G#3', 'B3', 'D4'], arp: ['E4', 'G#4', 'B4', 'D5'] },
  Am: { bass: 'A2', timpani: 'A2', strings: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
  F: { bass: 'F2', timpani: 'F2', strings: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5'] },
  Dm: { bass: 'D2', timpani: 'D2', strings: ['D3', 'F3', 'A3'], arp: ['D4', 'F4', 'A4', 'D5'] },
};

// 마디별 코드 진행 (총 29마디 = 116박, 약 51.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박) - G 마이너 폭풍의 서막
  { bar: 0, chord: 'Gm', section: 'intro' },
  { bar: 1, chord: 'D7', section: 'intro' },
  // A 파트 (마디 2~5, 8~24박) - 비발디풍 단조 질주 테마
  { bar: 2, chord: 'Gm', section: 'verseA' },
  { bar: 3, chord: 'Eb', section: 'verseA' },
  { bar: 4, chord: 'Cm', section: 'verseA' },
  { bar: 5, chord: 'D7', section: 'verseA' },
  // A' 파트 (마디 6~9, 24~40박) - 집시 댄스 변주
  { bar: 6, chord: 'Gm', section: 'verseB' },
  { bar: 7, chord: 'Cm', section: 'verseB' },
  { bar: 8, chord: 'D7', section: 'verseB' },
  { bar: 9, chord: 'Gm', section: 'verseB' },
  // 프리코러스 (마디 10~13, 40~56박) - 고조되는 폭풍
  { bar: 10, chord: 'Cm', section: 'pre' },
  { bar: 11, chord: 'F7', section: 'pre' },
  { bar: 12, chord: 'Bb', section: 'pre' },
  { bar: 13, chord: 'D7', section: 'pre' },
  // 코러스 1 (마디 14~19, 56~80박) - G 마이너 메인 후크 및 전조 브릿지
  { bar: 14, chord: 'Gm', section: 'chorus1' },
  { bar: 15, chord: 'Eb', section: 'chorus1' },
  { bar: 16, chord: 'Cm', section: 'chorus1' },
  { bar: 17, chord: 'D7', section: 'chorus1' },
  { bar: 18, chord: 'Gm', section: 'chorus1' },
  { bar: 19, chord: 'E7', section: 'bridge' },
  // 코러스 2 (마디 20~25, 80~104박) - A 마이너 전조 클라이맥스
  { bar: 20, chord: 'Am', section: 'chorus2' },
  { bar: 21, chord: 'F', section: 'chorus2' },
  { bar: 22, chord: 'Dm', section: 'chorus2' },
  { bar: 23, chord: 'E7', section: 'chorus2' },
  { bar: 24, chord: 'Am', section: 'chorus2' },
  { bar: 25, chord: 'E7', section: 'chorus2' },
  // 아웃트로 (마디 26~28, 104~116박) - 정열적 피날레
  { bar: 26, chord: 'Dm', section: 'outro' },
  { bar: 27, chord: 'E7', section: 'outro' },
  { bar: 28, chord: 'Am', section: 'ending' },
];

// 솔로 바이올린 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 바이올린 서주 (0~8박)
  { beat: 0, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.24 },
  { beat: 0.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.24 },
  { beat: 1, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.26 },
  { beat: 1.5, duration: 0.5, note: 'C#6', instrument: 'violin', gain: 0.25 },
  { beat: 2, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.28 },
  { beat: 4, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.26 },
  { beat: 5, duration: 0.5, note: 'F#5', instrument: 'violin', gain: 0.26 },
  { beat: 5.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 6, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.3 },

  // A 파트 (8~24박) - 비발디풍 G 마이너 계단
  { beat: 8, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 8.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 9.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 10, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 11, duration: 0.75, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 12, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.3 },
  { beat: 12.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.28 },
  { beat: 13, duration: 0.75, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 16, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 16.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.75, note: 'Eb5', instrument: 'violin', gain: 0.28 },
  { beat: 19, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 20, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 21, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 21.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'F#5', instrument: 'violin', gain: 0.3 },

  // A' 파트 (24~40박) - 집시 스케일(C#, F#) 화려한 춤곡
  { beat: 24, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 25, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 25.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 26, duration: 0.75, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 27, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 28, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 28.5, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.3 },
  { beat: 29, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 32, duration: 0.5, note: 'F#5', instrument: 'violin', gain: 0.28 },
  { beat: 32.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 33, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.32 },
  { beat: 34, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 34.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 35, duration: 0.75, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 36, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 37, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 37.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.3 },

  // 프리코러스 (40~56박) - 고조되는 하모닉 텐션
  { beat: 40, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 41, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 41.5, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.32 },
  { beat: 42, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 44, duration: 0.75, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 45, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 45.5, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.32 },
  { beat: 46, duration: 1.5, note: 'F6', instrument: 'violin', gain: 0.32 },
  { beat: 48, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 48.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 49, duration: 0.75, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 50, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 50.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 51, duration: 0.75, note: 'F6', instrument: 'violin', gain: 0.32 },
  { beat: 52, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 53, duration: 0.75, note: 'F#6', instrument: 'violin', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.32 },

  // 코러스 1 (56~80박) - G 마이너 폭풍 솔로
  { beat: 56, duration: 0.75, note: 'G6', instrument: 'violin', gain: 0.32 },
  { beat: 57, duration: 0.5, note: 'F#6', instrument: 'violin', gain: 0.3 },
  { beat: 57.5, duration: 0.5, note: 'G6', instrument: 'violin', gain: 0.32 },
  { beat: 58, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 59, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 59.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 60, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.32 },
  { beat: 60.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 61, duration: 0.75, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 62, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 64, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 65, duration: 0.5, note: 'Eb6', instrument: 'violin', gain: 0.32 },
  { beat: 65.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 66, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 67, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 67.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 68, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 68.5, duration: 0.5, note: 'F#6', instrument: 'violin', gain: 0.32 },
  { beat: 69, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 70, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 72, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 72.5, duration: 0.5, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 73, duration: 0.5, note: 'C#6', instrument: 'violin', gain: 0.3 },
  { beat: 73.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 74, duration: 0.75, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 75, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.28 },
  // 전조 브릿지 (76~80박, E7)
  { beat: 76, duration: 0.75, note: 'G#5', instrument: 'violin', gain: 0.32 },
  { beat: 77, duration: 0.75, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 78, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.34 },

  // 코러스 2 (80~104박) - A 마이너 전조 클라이맥스 (집시 스케일 D#, G#)
  { beat: 80, duration: 0.75, note: 'A6', instrument: 'violin', gain: 0.34 },
  { beat: 81, duration: 0.5, note: 'G#6', instrument: 'violin', gain: 0.32 },
  { beat: 81.5, duration: 0.5, note: 'A6', instrument: 'violin', gain: 0.34 },
  { beat: 82, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.3 },
  { beat: 82.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 83, duration: 0.75, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 84, duration: 0.5, note: 'F6', instrument: 'violin', gain: 0.32 },
  { beat: 84.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.3 },
  { beat: 85, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 86, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 88, duration: 0.5, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 88.5, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 89, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 89.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 90, duration: 0.75, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 91, duration: 0.75, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 92, duration: 0.75, note: 'G#5', instrument: 'violin', gain: 0.32 },
  { beat: 93, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 93.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 94, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.32 },
  { beat: 96, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 96.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 97, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 97.5, duration: 0.5, note: 'D#6', instrument: 'violin', gain: 0.34 },
  { beat: 98, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 98.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 99, duration: 0.75, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 100, duration: 0.5, note: 'G#5', instrument: 'violin', gain: 0.3 },
  { beat: 100.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 101, duration: 0.75, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 102, duration: 1.5, note: 'G#6', instrument: 'violin', gain: 0.34 },

  // 아웃트로 & 피날레 (104~116박)
  { beat: 104, duration: 0.75, note: 'F6', instrument: 'violin', gain: 0.3 },
  { beat: 105, duration: 0.75, note: 'D6', instrument: 'violin', gain: 0.28 },
  { beat: 106, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 108, duration: 0.75, note: 'G#5', instrument: 'violin', gain: 0.3 },
  { beat: 109, duration: 0.75, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 112, duration: 3.0, note: 'A6', instrument: 'violin', gain: 0.34 },
];

// 반주(현악 오스티나토, 집시 기타/하프 스트럼, 팀파니, 베이스, 록 드럼) 및 미매핑 장식 멜로디 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isEnding = item.section === 'ending';
    const isChorus = item.section === 'chorus1' || item.section === 'chorus2';
    const isPre = item.section === 'pre';
    const isBridge = item.section === 'bridge';
    const isOutro = item.section === 'outro';

    // 강렬한 단조 현악 오스티나토
    for (const strNote of chord.strings) {
      if (isEnding) {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: strNote,
          instrument: 'strings',
          gain: 0.16,
        });
      } else if (isChorus || isBridge) {
        // 코러스에서는 2박 단위로 박진감 있는 현악 아티큘레이션
        events.push({
          beat: startBeat,
          duration: 1.75,
          note: strNote,
          instrument: 'strings',
          gain: 0.14,
        });
        events.push({
          beat: startBeat + 2,
          duration: 1.75,
          note: strNote,
          instrument: 'strings',
          gain: 0.13,
        });
      } else {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: strNote,
          instrument: 'strings',
          gain: isIntro ? 0.1 : 0.11,
        });
      }
    }

    // 빠른 집시 기타/하프 스트럼 (8분음표 아르페지오)
    if (!isEnding) {
      const pluckStep = isIntro || isOutro ? 1 : 0.5;
      let arpIndex = 0;
      for (let offset = 0; offset < 4; offset += pluckStep) {
        const arpNote = chord.arp[arpIndex % chord.arp.length];
        arpIndex += 1;
        events.push({
          beat: startBeat + offset,
          duration: 0.4,
          note: arpNote,
          instrument: 'pluck',
          gain: isChorus ? 0.16 : 0.12,
        });
      }
    } else {
      // 엔딩 마무리 아르페지오 스트럼
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 2.8 - idx * 0.25,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.15,
        });
      });
    }

    // 웅장한 팀파니 (강박 및 클라이맥스 빌드업)
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 1.2,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.42,
      });
    } else if (isChorus || isBridge || isPre) {
      events.push({
        beat: startBeat,
        duration: 0.75,
        note: chord.timpani,
        instrument: 'drum',
        gain: isChorus ? 0.36 : 0.3,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.5,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.28,
      });
      if (isBridge) {
        events.push({
          beat: startBeat + 3.5,
          duration: 0.45,
          note: chord.timpani,
          instrument: 'drum',
          gain: 0.34,
        });
      }
    } else if (isIntro || item.bar % 2 === 0) {
      events.push({
        beat: startBeat,
        duration: 0.8,
        note: chord.timpani,
        instrument: 'drum',
        gain: 0.28,
      });
    }

    // 질주하는 단조 베이스 라인
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.34,
      });
    } else if (!isIntro) {
      const bassStep = isChorus ? 0.5 : 1;
      for (let offset = 0; offset < 4; offset += bassStep) {
        const isDownbeat = offset % 2 === 0;
        events.push({
          beat: startBeat + offset,
          duration: bassStep * 0.85,
          note: chord.bass,
          instrument: 'bass',
          gain: isChorus ? (isDownbeat ? 0.32 : 0.24) : (isDownbeat ? 0.28 : 0.22),
        });
      }
    }

    // 클래식 록 드럼 패턴
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.52 });
      continue;
    }

    // 하이햇 (인트로·아웃트로는 4분음표, 본편은 8분음표)
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? 0.1 : 0.15,
      });
    }

    if (!isIntro) {
      // 킥
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
      if (isChorus || isBridge) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
        events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.4 });
      }
      // 스네어 (2박, 4박)
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.34 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 137개 노트, 동시타 9회, 롱노트 포함, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // A 파트 (8~24박) - 비발디풍 8분음표 계단
  { beat: 8, lane: 0 },
  { beat: 8.5, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 1 },
  { beat: 10, lane: 0 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 3 },
  { beat: 12.5, lane: 2 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 16.5, lane: 2 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 0 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 21.5, lane: 1 },
  { beat: 22, lane: 0, length: 1.5 },

  // A' 파트 (24~40박) - 집시 댄스 변주
  { beat: 24, lane: 0 },
  { beat: 24, lane: 3 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 1 },
  { beat: 28.5, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 1, length: 1.5 },
  { beat: 32, lane: 0 },
  { beat: 32.5, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 3 },
  { beat: 34, lane: 2 },
  { beat: 34.5, lane: 1 },
  { beat: 35, lane: 0 },
  { beat: 36, lane: 0 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 37.5, lane: 3 },
  { beat: 38, lane: 2, length: 1.5 },

  // 프리코러스 (40~56박) - 고조되는 폭풍
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 44, lane: 0 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 2 },
  { beat: 48.5, lane: 1 },
  { beat: 49, lane: 0 },
  { beat: 50, lane: 1 },
  { beat: 50.5, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 3 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 코러스 1 (56~80박) - G 마이너 폭풍 솔로
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 59.5, lane: 3 },
  { beat: 60, lane: 2 },
  { beat: 60.5, lane: 1 },
  { beat: 61, lane: 0 },
  { beat: 62, lane: 1, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 3 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 1 },
  { beat: 67, lane: 0 },
  { beat: 67.5, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 68.5, lane: 3 },
  { beat: 69, lane: 2 },
  { beat: 70, lane: 0, length: 1.5 },
  { beat: 72, lane: 0 },
  { beat: 72.5, lane: 1 },
  { beat: 73, lane: 2 },
  { beat: 73.5, lane: 3 },
  { beat: 74, lane: 2 },
  { beat: 75, lane: 1 },
  // 전조 브릿지 (76~80박)
  { beat: 76, lane: 0 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 1 },
  { beat: 78, lane: 2, length: 1.5 },

  // 코러스 2 (80~104박) - A 마이너 전조 클라이맥스
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 3 },
  { beat: 82, lane: 1 },
  { beat: 82.5, lane: 0 },
  { beat: 83, lane: 2 },
  { beat: 84, lane: 3 },
  { beat: 84.5, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 0, length: 1.5 },
  { beat: 88, lane: 0 },
  { beat: 88.5, lane: 1 },
  { beat: 89, lane: 2 },
  { beat: 89.5, lane: 3 },
  { beat: 90, lane: 2 },
  { beat: 91, lane: 1 },
  { beat: 92, lane: 1 },
  { beat: 92, lane: 3 },
  { beat: 93, lane: 2 },
  { beat: 93.5, lane: 1 },
  { beat: 94, lane: 0, length: 1.5 },
  { beat: 96, lane: 0 },
  { beat: 96.5, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 97.5, lane: 3 },
  { beat: 98, lane: 2 },
  { beat: 98.5, lane: 1 },
  { beat: 99, lane: 0 },
  { beat: 100, lane: 1 },
  { beat: 100.5, lane: 2 },
  { beat: 101, lane: 3 },
  { beat: 102, lane: 2, length: 1.5 },

  // 아웃트로 & 피날레 (104~115박)
  { beat: 104, lane: 2 },
  { beat: 105, lane: 1 },
  { beat: 106, lane: 0, length: 1.5 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 2 },
  { beat: 110, lane: 3, length: 1.5 },
  { beat: 112, lane: 0, length: 2.5 },
  { beat: 112, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'D5';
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

export const gypsyViolin = {
  id: 'gypsy-violin',
  title: '폭풍의 바이올린',
  subtitle: 'Storm Violin',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#fb7185',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
