// 네온 미드나잇 - 재즈·미드나잇 시티팝 오리지널 곡 및 4키 채보 (보통 Lv.4, 풀버전)

const BPM = 126;
const DURATION_SEC = 104;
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

// 마디별 코드 진행 (총 54마디 = 216박, 약 102.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 미드나잇 피아노 인트로
  { bar: 0, chord: 'Dbmaj7', section: 'intro' },
  { bar: 1, chord: 'Eb9', section: 'intro' },
  { bar: 2, chord: 'Cm7', section: 'intro' },
  { bar: 3, chord: 'Fm9', section: 'intro' },
  // 1절 벌스 1 (마디 4~7, 16~32박) - 그루비한 시티팝 벌스
  { bar: 4, chord: 'Dbmaj7', section: 'verseA' },
  { bar: 5, chord: 'Eb9', section: 'verseA' },
  { bar: 6, chord: 'Cm7', section: 'verseA' },
  { bar: 7, chord: 'Fm9', section: 'verseA' },
  // 1절 벌스 2 (마디 8~11, 32~48박) - 세련된 투-파이브 전개
  { bar: 8, chord: 'Bbm9', section: 'verseB' },
  { bar: 9, chord: 'Eb9', section: 'verseB' },
  { bar: 10, chord: 'Abmaj9', section: 'verseB' },
  { bar: 11, chord: 'Fm9', section: 'verseB' },
  // 1절 재즈 브릿지 (마디 12~15, 48~64박) - 텐션감 있는 재즈 진행
  { bar: 12, chord: 'Bbm9', section: 'bridge' },
  { bar: 13, chord: 'Gm7b5', section: 'bridge' },
  { bar: 14, chord: 'C7', section: 'bridge' },
  { bar: 15, chord: 'Fm9', section: 'bridge' },
  // 1절 코러스 1 (마디 16~19, 64~80박) - 화려한 신스+피아노 코러스
  { bar: 16, chord: 'Dbmaj7', section: 'chorus' },
  { bar: 17, chord: 'Eb9', section: 'chorus' },
  { bar: 18, chord: 'Cm7', section: 'chorus' },
  { bar: 19, chord: 'Fm9', section: 'chorus' },
  // 1절 코러스 2 (마디 20~23, 80~96박) - 1절 클라이맥스
  { bar: 20, chord: 'Bbm9', section: 'chorus' },
  { bar: 21, chord: 'Eb9', section: 'chorus' },
  { bar: 22, chord: 'Abmaj9', section: 'chorus' },
  { bar: 23, chord: 'C7', section: 'chorus' },
  // 간주 A (마디 24~27, 96~112박) - 도심 야경 속 재즈 플루트·베이스 솔로
  { bar: 24, chord: 'Dbmaj7', section: 'interludeA' },
  { bar: 25, chord: 'Eb9', section: 'interludeA' },
  { bar: 26, chord: 'Cm7', section: 'interludeA' },
  { bar: 27, chord: 'Fm9', section: 'interludeA' },
  // 간주 B (마디 28~31, 112~128박) - 펑키 플럭·플루트 콜앤리스폰스
  { bar: 28, chord: 'Bbm9', section: 'interludeB' },
  { bar: 29, chord: 'Eb9', section: 'interludeB' },
  { bar: 30, chord: 'Abmaj9', section: 'interludeB' },
  { bar: 31, chord: 'C7', section: 'interludeB' },
  // 2절 시티팝 벌스 변주 (마디 32~35, 128~144박) - 세련된 리듬·선율 변주
  { bar: 32, chord: 'Dbmaj7', section: 'verse2' },
  { bar: 33, chord: 'Eb9', section: 'verse2' },
  { bar: 34, chord: 'Cm7', section: 'verse2' },
  { bar: 35, chord: 'Fm9', section: 'verse2' },
  // 텐션감 넘치는 재즈 브릿지 2 (마디 36~39, 144~160박) - 파이널 코러스 빌드업
  { bar: 36, chord: 'Bbm9', section: 'bridge2' },
  { bar: 37, chord: 'Gm7b5', section: 'bridge2' },
  { bar: 38, chord: 'Fm9', section: 'bridge2' },
  { bar: 39, chord: 'C7', section: 'bridge2' },
  // 파이널 코러스 1 (마디 40~43, 160~176박) - 밤하늘 스트링·신스 풀 사운드
  { bar: 40, chord: 'Dbmaj7', section: 'finalChorus' },
  { bar: 41, chord: 'Eb9', section: 'finalChorus' },
  { bar: 42, chord: 'Cm7', section: 'finalChorus' },
  { bar: 43, chord: 'Fm9', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 44~47, 176~192박) - 최고조 클라이맥스
  { bar: 44, chord: 'Bbm9', section: 'finalChorus' },
  { bar: 45, chord: 'Eb9', section: 'finalChorus' },
  { bar: 46, chord: 'Abmaj9', section: 'finalChorus' },
  { bar: 47, chord: 'C7', section: 'finalChorus' },
  // 미드나잇 아웃트로 (마디 48~51, 192~208박) - 밤공기 속 세련된 페이드
  { bar: 48, chord: 'Dbmaj7', section: 'outro' },
  { bar: 49, chord: 'Eb9', section: 'outro' },
  { bar: 50, chord: 'Cm7', section: 'outro' },
  { bar: 51, chord: 'Fm9', section: 'outro' },
  // 미드나잇 엔딩 (마디 52~53, 208~216박) - 여운 있는 피날레
  { bar: 52, chord: 'Cm7', section: 'endingPre' },
  { bar: 53, chord: 'Fm9', section: 'ending' },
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

  // 1절 벌스 1 (16~32박) - 싱코페이션과 그루브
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

  // 1절 벌스 2 (32~48박) - 투-파이브-원 그루브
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

  // 1절 재즈 브릿지 (48~64박) - 텐션감 있는 보이싱과 빌드업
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

  // 1절 코러스 1 (64~80박) - 화려한 신스 리드 메인 후크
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

  // 1절 코러스 2 (80~96박) - 1절 클라이맥스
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

  // 간주 A (96~112박) - 도심 야경 속 재즈 플루트·베이스 솔로
  { beat: 96, duration: 0.75, note: 'Ab5', instrument: 'flute', gain: 0.28 },
  { beat: 97, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.28 },
  { beat: 97.5, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.29 },
  { beat: 98.5, duration: 1.0, note: 'Ab5', instrument: 'flute', gain: 0.28 },
  // 99.5박 반주 전용 재즈 플루트 장식 응답
  { beat: 99.5, duration: 0.45, note: 'F5', instrument: 'flute', gain: 0.22 },
  { beat: 100, duration: 0.75, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 101, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.27 },
  { beat: 101.5, duration: 0.5, note: 'Eb5', instrument: 'flute', gain: 0.27 },
  { beat: 102, duration: 1.5, note: 'F5', instrument: 'flute', gain: 0.29 },
  // 103.5박 반주 전용 재즈 플루트 연결음
  { beat: 103.5, duration: 0.45, note: 'Bb5', instrument: 'flute', gain: 0.22 },
  { beat: 104, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 104.5, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.29 },
  { beat: 105, duration: 0.75, note: 'D6', instrument: 'flute', gain: 0.3 },
  { beat: 106, duration: 1.5, note: 'Bb5', instrument: 'flute', gain: 0.29 },
  { beat: 108, duration: 0.75, note: 'Ab5', instrument: 'flute', gain: 0.28 },
  { beat: 109, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.27 },
  { beat: 109.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.27 },
  { beat: 110, duration: 1.5, note: 'Eb5', instrument: 'flute', gain: 0.28 },

  // 간주 B (112~128박) - 펑키 플럭·플루트 콜앤리스폰스
  { beat: 112, duration: 0.5, note: 'Db5', instrument: 'pluck', gain: 0.28 },
  { beat: 112.5, duration: 0.5, note: 'F5', instrument: 'pluck', gain: 0.28 },
  { beat: 113, duration: 0.75, note: 'Ab5', instrument: 'pluck', gain: 0.29 },
  { beat: 114, duration: 0.75, note: 'C6', instrument: 'flute', gain: 0.3 },
  { beat: 115, duration: 0.75, note: 'Bb5', instrument: 'flute', gain: 0.29 },
  { beat: 116, duration: 0.5, note: 'G5', instrument: 'pluck', gain: 0.28 },
  { beat: 116.5, duration: 0.5, note: 'Bb5', instrument: 'pluck', gain: 0.29 },
  { beat: 117, duration: 0.75, note: 'Db6', instrument: 'flute', gain: 0.3 },
  { beat: 118, duration: 1.5, note: 'Bb5', instrument: 'flute', gain: 0.29 },
  { beat: 120, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.3 },
  { beat: 120.5, duration: 0.5, note: 'Bb5', instrument: 'flute', gain: 0.29 },
  { beat: 121, duration: 0.5, note: 'Ab5', instrument: 'flute', gain: 0.28 },
  { beat: 121.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 122, duration: 1.5, note: 'Eb5', instrument: 'epiano', gain: 0.29 },
  { beat: 124, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.28 },
  { beat: 125, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 125.5, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 126, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.3 },
  // 127.5박 반주 전용 턴어라운드 리드인
  { beat: 127.5, duration: 0.45, note: 'C6', instrument: 'flute', gain: 0.23 },

  // 2절 세련된 시티팝 변주 (128~144박)
  { beat: 128, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 128.5, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.3 },
  { beat: 129, duration: 0.75, note: 'C6', instrument: 'epiano', gain: 0.31 },
  { beat: 130, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.29 },
  { beat: 130.5, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 131.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 132, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 133, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 133.5, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 134, duration: 1.5, note: 'F5', instrument: 'epiano', gain: 0.3 },
  { beat: 136, duration: 0.5, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 136.5, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 137, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 137.5, duration: 0.75, note: 'D6', instrument: 'epiano', gain: 0.31 },
  { beat: 138.5, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.29 },
  { beat: 139, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 140, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 141, duration: 0.5, note: 'G5', instrument: 'epiano', gain: 0.28 },
  { beat: 141.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 142, duration: 1.5, note: 'Eb5', instrument: 'epiano', gain: 0.3 },

  // 텐션감 넘치는 재즈 브릿지 2 (144~160박) - 빌드업과 동시타
  { beat: 144, duration: 0.8, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 144, duration: 0.8, note: 'C6', instrument: 'bell', gain: 0.29 },
  { beat: 145, duration: 0.5, note: 'Bb5', instrument: 'epiano', gain: 0.28 },
  { beat: 145.5, duration: 0.5, note: 'Ab5', instrument: 'epiano', gain: 0.28 },
  { beat: 146, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 147, duration: 0.75, note: 'Db5', instrument: 'epiano', gain: 0.28 },
  { beat: 148, duration: 0.5, note: 'Db5', instrument: 'epiano', gain: 0.29 },
  { beat: 148.5, duration: 0.5, note: 'F5', instrument: 'epiano', gain: 0.29 },
  { beat: 149, duration: 0.75, note: 'Bb5', instrument: 'epiano', gain: 0.3 },
  { beat: 150, duration: 0.75, note: 'Ab5', instrument: 'epiano', gain: 0.29 },
  { beat: 151, duration: 0.75, note: 'G5', instrument: 'epiano', gain: 0.29 },
  { beat: 152, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 152.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 153, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.31 },
  { beat: 153.5, duration: 0.75, note: 'Eb6', instrument: 'lead', gain: 0.31 },
  { beat: 154.5, duration: 0.5, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 155, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.29 },
  { beat: 156, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 156.5, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 157, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 158, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 158, duration: 1.5, note: 'C6', instrument: 'bell', gain: 0.3 },

  // 파이널 코러스 1 (160~176박) - 화려한 밤하늘 스트링·신스 풀 사운드
  { beat: 160, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 160, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 161, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 161.5, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 162.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 163, duration: 0.75, note: 'F5', instrument: 'lead', gain: 0.29 },
  { beat: 164, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 164.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 165, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 165.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.29 },
  { beat: 166, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.31 },
  { beat: 167.5, duration: 0.45, note: 'Bb5', instrument: 'bell', gain: 0.28 },
  { beat: 168, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 168, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 169, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 169.5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 170.5, duration: 0.5, note: 'Eb5', instrument: 'lead', gain: 0.29 },
  { beat: 171, duration: 0.75, note: 'D5', instrument: 'lead', gain: 0.29 },
  { beat: 172, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.31 },
  { beat: 173, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 173.5, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 174, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.32 },

  // 파이널 코러스 2 (176~192박) - 최고조 클라이맥스
  { beat: 176, duration: 0.75, note: 'F5', instrument: 'epiano', gain: 0.28 },
  { beat: 176, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 177, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 177.5, duration: 0.75, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 178.5, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.29 },
  { beat: 179, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 180, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.29 },
  { beat: 180.5, duration: 0.5, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 181, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.31 },
  { beat: 181.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 182, duration: 1.5, note: 'Db6', instrument: 'lead', gain: 0.32 },
  { beat: 184, duration: 0.75, note: 'Eb5', instrument: 'epiano', gain: 0.28 },
  { beat: 184, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 185, duration: 0.5, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 185.5, duration: 0.5, note: 'Ab5', instrument: 'lead', gain: 0.3 },
  { beat: 186, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 187, duration: 0.75, note: 'Eb5', instrument: 'lead', gain: 0.29 },
  { beat: 188, duration: 0.75, note: 'E5', instrument: 'epiano', gain: 0.3 },
  { beat: 189, duration: 0.5, note: 'G5', instrument: 'bell', gain: 0.28 },
  { beat: 189.5, duration: 0.5, note: 'Bb5', instrument: 'bell', gain: 0.29 },
  { beat: 190, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 190, duration: 1.5, note: 'G5', instrument: 'epiano', gain: 0.3 },

  // 미드나잇 아웃트로 (192~208박) - 밤공기 속 페이드 여운
  { beat: 192, duration: 0.85, note: 'Ab5', instrument: 'bell', gain: 0.26 },
  { beat: 193, duration: 0.85, note: 'F5', instrument: 'bell', gain: 0.25 },
  { beat: 194, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.25 },
  { beat: 196, duration: 0.85, note: 'F5', instrument: 'bell', gain: 0.25 },
  { beat: 197, duration: 0.85, note: 'G5', instrument: 'bell', gain: 0.25 },
  { beat: 198, duration: 1.5, note: 'Bb5', instrument: 'bell', gain: 0.26 },
  { beat: 200, duration: 0.85, note: 'G5', instrument: 'epiano', gain: 0.25 },
  { beat: 201, duration: 0.85, note: 'Eb5', instrument: 'epiano', gain: 0.24 },
  { beat: 202, duration: 1.5, note: 'D5', instrument: 'epiano', gain: 0.24 },
  { beat: 204, duration: 0.85, note: 'F5', instrument: 'epiano', gain: 0.25 },
  { beat: 205, duration: 0.85, note: 'Eb5', instrument: 'epiano', gain: 0.24 },
  { beat: 206, duration: 1.5, note: 'C5', instrument: 'epiano', gain: 0.25 },

  // 미드나잇 엔딩 (208~216박) - 여운 있는 피날레
  { beat: 208, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.24 },
  { beat: 210, duration: 1.5, note: 'Eb5', instrument: 'bell', gain: 0.24 },
  { beat: 212, duration: 2.5, note: 'C5', instrument: 'epiano', gain: 0.27 },
  { beat: 212, duration: 2.5, note: 'G5', instrument: 'bell', gain: 0.27 },
];

// 반주(재즈 일렉피아노, 밤하늘 스트링, 펑키 플럭, 재즈 플루트, 그루비 베이스, 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerse = item.section === 'verseA' || item.section === 'verseB' || item.section === 'verse2';
    const isBridge = item.section === 'bridge' || item.section === 'bridge2';
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isInterludeA = item.section === 'interludeA';
    const isInterludeB = item.section === 'interludeB';
    const isInterlude = isInterludeA || isInterludeB;
    const isOutro = item.section === 'outro';
    const isEndingPre = item.section === 'endingPre';
    const isEnding = item.section === 'ending';

    // 세련된 m9/maj7 재즈 일렉피아노 컴핑
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : isIntro || isOutro || isEndingPre ? 2.4 : 1.35,
        note: padNote,
        instrument: 'epiano',
        gain: isFinalChorus ? 0.115 : isChorus ? 0.11 : isBridge ? 0.1 : isInterlude ? 0.08 : 0.085,
      });

      if (isVerse || isBridge || isAnyChorus || isInterlude) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.9,
          note: padNote,
          instrument: 'epiano',
          gain: isAnyChorus ? 0.09 : 0.075,
        });
        events.push({
          beat: startBeat + 3,
          duration: 0.85,
          note: padNote,
          instrument: 'epiano',
          gain: isAnyChorus ? 0.085 : 0.07,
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

    // 밤하늘 스트링 패드 (브릿지, 코러스, 파이널 코러스, 아웃트로, 엔딩)
    if (isBridge || isAnyChorus || isOutro || isEndingPre || isEnding) {
      for (const strNote of chord.strings) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.7,
          note: strNote,
          instrument: 'strings',
          gain: isFinalChorus ? 0.095 : isChorus ? 0.085 : isEnding || isEndingPre ? 0.075 : isOutro ? 0.065 : 0.07,
        });
      }
    }

    // 파이널 코러스 밤하늘 벨 스파클 아르페지오
    if (isFinalChorus) {
      const arpOffsets = [0, 1, 2, 3];
      arpOffsets.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: 0.65,
          note: chord.arp[idx % chord.arp.length],
          instrument: 'bell',
          gain: 0.075,
        });
      });
    }

    // 펑키 시티팝 플럭 카팅 (벌스, 간주 B, 코러스, 파이널 코러스 — 4옥타브 이하 코드톤)
    if (isVerse || isInterludeB || isAnyChorus) {
      const pluckSteps = isInterludeB ? [0.25, 0.75, 1.5, 2.25, 2.75, 3.5] : [0.5, 1.5, 2.5, 3.5];
      pluckSteps.forEach((offset, idx) => {
        events.push({
          beat: startBeat + offset,
          duration: isInterludeB ? 0.25 : 0.3,
          note: chord.pluck[idx % chord.pluck.length],
          instrument: 'pluck',
          gain: isInterludeB ? 0.12 : isFinalChorus ? 0.115 : isChorus ? 0.11 : 0.085,
        });
      });
    }

    // 재즈 플루트 여운 카운터 (간주 A, 아웃트로 — 멜로디와 겹치지 않는 3박에 부드럽게)
    if (isInterludeA || isOutro) {
      events.push({
        beat: startBeat + 2.5,
        duration: 1.2,
        note: chord.arp[0],
        instrument: 'flute',
        gain: isInterludeA ? 0.12 : 0.085,
      });
    }

    // 그루비한 워킹/옥타브 베이스 라인
    if ((!isIntro || item.bar >= 2) && !isEndingPre) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : 1.1,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.35 : isChorus ? 0.34 : isInterlude ? 0.32 : isOutro ? 0.22 : 0.28,
      });

      if (!isEnding) {
        if (isInterlude) {
          // 간주 구간 워킹 베이스 그루브 강화
          events.push({
            beat: startBeat + 1,
            duration: 0.45,
            note: chord.walk,
            instrument: 'bass',
            gain: 0.26,
          });
        }
        events.push({
          beat: startBeat + 1.5,
          duration: 0.7,
          note: chord.walk,
          instrument: 'bass',
          gain: isAnyChorus ? 0.28 : isInterlude ? 0.29 : isOutro ? 0.18 : 0.24,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 0.75,
          note: chord.bass,
          instrument: 'bass',
          gain: isAnyChorus ? 0.31 : isInterlude ? 0.3 : isOutro ? 0.2 : 0.26,
        });
        if (isVerse || isAnyChorus || isBridge || isInterlude) {
          events.push({
            beat: startBeat + 3.5,
            duration: 0.45,
            note: chord.walk,
            instrument: 'bass',
            gain: isAnyChorus ? 0.26 : isInterlude ? 0.27 : 0.21,
          });
        }
      }
    } else if (isEndingPre) {
      // 엔딩 직전 마디는 여운용 베이스 1타만 유지
      events.push({
        beat: startBeat,
        duration: 3.2,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.2,
      });
    }

    // 엔딩 직전 마디는 드럼 없이 잔잔하게
    if (isEndingPre) {
      continue;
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
        gain: isSixteenth ? 0.07 : isOffbeat ? 0.1 : isFinalChorus ? 0.15 : 0.14,
      });
    }

    // 킥 & 스네어 & 섹션 전환 드럼 필
    if (!isIntro || item.bar >= 2) {
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isOutro ? 0.36 : isFinalChorus ? 0.52 : 0.5,
      });
      if (!isOutro) {
        events.push({
          beat: startBeat + 2.5,
          duration: 0.2,
          note: null,
          instrument: 'kick',
          gain: isFinalChorus ? 0.46 : 0.44,
        });
      }
      if (isAnyChorus || isVerse || isInterlude) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isInterlude ? 0.32 : 0.34,
        });
      }

      // 2박, 4박 스네어
      events.push({
        beat: startBeat + 1,
        duration: 0.18,
        note: null,
        instrument: 'snare',
        gain: isOutro ? 0.2 : isFinalChorus ? 0.31 : 0.29,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.18,
        note: null,
        instrument: 'snare',
        gain: isOutro ? 0.22 : isFinalChorus ? 0.33 : 0.31,
      });

      // 4마디 경계마다 세련된 드럼 필인
      const isSectionEnd = item.bar === 3 || item.bar === 7 || item.bar === 11
        || item.bar === 15 || item.bar === 19 || item.bar === 23
        || item.bar === 27 || item.bar === 31 || item.bar === 35
        || item.bar === 39 || item.bar === 43 || item.bar === 47;
      if (isSectionEnd) {
        events.push({ beat: startBeat + 3.5, duration: 0.22, note: null, instrument: 'drum', gain: 0.32 });
        if (item.bar === 15 || item.bar === 23 || item.bar === 31 || item.bar === 39 || item.bar === 47) {
          events.push({ beat: startBeat + 3.75, duration: 0.2, note: null, instrument: 'drum', gain: 0.36 });
        }
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 256개 노트, 교차 홀드 0건, 동일 레인 겹침 0건)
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

  // 1절 벌스 1 (16~32박) - 싱코페이션 + 8분음표 연속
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

  // 1절 벌스 2 (32~48박) - 8분음표 그루브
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

  // 1절 재즈 브릿지 (48~64박) - 동시타 #1, #2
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

  // 1절 코러스 1 (64~80박) - 동시타 #3, #4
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

  // 1절 코러스 2 (80~96박) - 동시타 #5, #6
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

  // 간주 A (96~112박) - 재즈 플루트·베이스 솔로
  { beat: 96, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 97.5, lane: 3 },
  { beat: 98.5, lane: 2, length: 1.0 },
  { beat: 100, lane: 1 },
  { beat: 101, lane: 0 },
  { beat: 101.5, lane: 1 },
  { beat: 102, lane: 2, length: 1.5 },
  { beat: 104, lane: 1 },
  { beat: 104.5, lane: 2 },
  { beat: 105, lane: 3 },
  { beat: 106, lane: 2, length: 1.5 },
  { beat: 108, lane: 3 },
  { beat: 109, lane: 2 },
  { beat: 109.5, lane: 1 },
  { beat: 110, lane: 0, length: 1.5 },

  // 간주 B (112~128박) - 펑키 플럭·플루트 콜앤리스폰스
  { beat: 112, lane: 0 },
  { beat: 112.5, lane: 1 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 3 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 1 },
  { beat: 116.5, lane: 2 },
  { beat: 117, lane: 3 },
  { beat: 118, lane: 1, length: 1.5 },
  { beat: 120, lane: 3 },
  { beat: 120.5, lane: 2 },
  { beat: 121, lane: 1 },
  { beat: 121.5, lane: 0 },
  { beat: 122, lane: 1, length: 1.5 },
  { beat: 124, lane: 0 },
  { beat: 125, lane: 1 },
  { beat: 125.5, lane: 2 },
  { beat: 126, lane: 3, length: 1.5 },

  // 2절 세련된 시티팝 변주 (128~144박)
  { beat: 128, lane: 1 },
  { beat: 128.5, lane: 2 },
  { beat: 129, lane: 3 },
  { beat: 130, lane: 2 },
  { beat: 130.5, lane: 1 },
  { beat: 131.5, lane: 0 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 3 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 0, length: 1.5 },
  { beat: 136, lane: 0 },
  { beat: 136.5, lane: 1 },
  { beat: 137, lane: 2 },
  { beat: 137.5, lane: 3 },
  { beat: 138.5, lane: 2 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 1 },
  { beat: 141.5, lane: 0 },
  { beat: 142, lane: 1, length: 1.5 },

  // 텐션감 넘치는 재즈 브릿지 2 (144~160박) - 동시타 #7, #8
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 145, lane: 2 },
  { beat: 145.5, lane: 1 },
  { beat: 146, lane: 2 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 0 },
  { beat: 148.5, lane: 1 },
  { beat: 149, lane: 3 },
  { beat: 150, lane: 2 },
  { beat: 151, lane: 1 },
  { beat: 152, lane: 0 },
  { beat: 152.5, lane: 1 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 3 },
  { beat: 154.5, lane: 2 },
  { beat: 155, lane: 1 },
  { beat: 156, lane: 0 },
  { beat: 156.5, lane: 1 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 1, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },

  // 파이널 코러스 1 (160~176박) - 동시타 #9, #10
  { beat: 160, lane: 0 },
  { beat: 160, lane: 3 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 3 },
  { beat: 162.5, lane: 2 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 2 },
  { beat: 164.5, lane: 3 },
  { beat: 165, lane: 2 },
  { beat: 165.5, lane: 1 },
  { beat: 166, lane: 0, length: 1.5 },
  { beat: 167.5, lane: 3 },
  { beat: 168, lane: 1 },
  { beat: 168, lane: 2 },
  { beat: 169, lane: 3 },
  { beat: 169.5, lane: 2 },
  { beat: 170.5, lane: 1 },
  { beat: 171, lane: 0 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 3 },
  { beat: 174, lane: 2, length: 1.5 },

  // 파이널 코러스 2 (176~192박) - 동시타 #11, #12, #13
  { beat: 176, lane: 1 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178.5, lane: 0 },
  { beat: 179, lane: 1 },
  { beat: 180, lane: 0 },
  { beat: 180.5, lane: 1 },
  { beat: 181, lane: 2 },
  { beat: 181.5, lane: 1 },
  { beat: 182, lane: 3, length: 1.5 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 2 },
  { beat: 185, lane: 3 },
  { beat: 185.5, lane: 2 },
  { beat: 186, lane: 1 },
  { beat: 187, lane: 0 },
  { beat: 188, lane: 1 },
  { beat: 189, lane: 2 },
  { beat: 189.5, lane: 3 },
  { beat: 190, lane: 0, length: 1.5 },
  { beat: 190, lane: 3, length: 1.5 },

  // 미드나잇 아웃트로 & 엔딩 (192~215박) - 동시타 #14 피날레
  { beat: 192, lane: 2 },
  { beat: 193, lane: 1 },
  { beat: 194, lane: 0, length: 1.5 },
  { beat: 196, lane: 1 },
  { beat: 197, lane: 2 },
  { beat: 198, lane: 3, length: 1.5 },
  { beat: 200, lane: 3 },
  { beat: 201, lane: 2 },
  { beat: 202, lane: 1, length: 1.5 },
  { beat: 204, lane: 2 },
  { beat: 205, lane: 1 },
  { beat: 206, lane: 0, length: 1.5 },
  { beat: 208, lane: 2, length: 1.5 },
  { beat: 210, lane: 1, length: 1.5 },
  { beat: 212, lane: 0, length: 2.5 },
  { beat: 212, lane: 3, length: 2.5 },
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
