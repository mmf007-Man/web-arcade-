// 네온 미드나잇 - 알토 색소폰과 로즈EP·슬랩 베이스가 수놓는 재즈 미드나잇 시티팝 및 4키 채보 (보통 Lv.4)

const BPM = 126;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'rhodes';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (도회적 야경의 공간감과 쫀득한 슬랩 베이스 그루브)
const AUDIO_PROFILE = {
  reverbReturn: 0.28,
  lowShelfGainDb: 3.8,
  highShelfGainDb: 2.2,
  compThreshold: -8,
  drumKit: 'acoustic',
  hitSoundStyle: 'wood',
};

// 코드 진행별 구성음 정의 (F 마이너 m9/13th 재즈 보이싱 -> G 마이너 +2반음 전조)
const CHORDS = {
  // 원키 (Fm 계열)
  Dbmaj7: {
    bass: 'Db2',
    walk: 'Ab2',
    pad: ['Db3', 'F3', 'Ab3', 'C4', 'Eb4'],
    pluck: ['Db4', 'F4', 'Ab4', 'C5'],
    arp: ['F5', 'Ab5', 'C6', 'Eb5'],
  },
  Eb9: {
    bass: 'Eb2',
    walk: 'Bb2',
    pad: ['Eb3', 'G3', 'Db4', 'F4', 'C5'],
    pluck: ['Eb4', 'G4', 'Bb4', 'F4'],
    arp: ['G5', 'Bb5', 'Db6', 'F5'],
  },
  Cm7: {
    bass: 'C2',
    walk: 'G2',
    pad: ['C3', 'Eb3', 'G3', 'Bb3', 'D4'],
    pluck: ['C4', 'Eb4', 'G4', 'Bb4'],
    arp: ['Eb5', 'G5', 'Bb5', 'D5'],
  },
  Fm9: {
    bass: 'F2',
    walk: 'C3',
    pad: ['F3', 'Ab3', 'C4', 'Eb4', 'G4'],
    pluck: ['F4', 'Ab4', 'C5', 'G4'],
    arp: ['Ab5', 'C6', 'Eb5', 'G5'],
  },
  Bbm9: {
    bass: 'Bb1',
    walk: 'F2',
    pad: ['Bb2', 'Db3', 'F3', 'Ab3', 'C4'],
    pluck: ['Bb3', 'Db4', 'F4', 'C4'],
    arp: ['Db5', 'F5', 'Ab5', 'C6'],
  },
  Abmaj9: {
    bass: 'Ab1',
    walk: 'Eb2',
    pad: ['Ab2', 'C3', 'Eb3', 'G3', 'Bb3'],
    pluck: ['Ab3', 'C4', 'Eb4', 'Bb4'],
    arp: ['C5', 'Eb5', 'G5', 'Bb5'],
  },
  Gm7b5: {
    bass: 'G2',
    walk: 'Db3',
    pad: ['G3', 'Bb3', 'Db4', 'F4'],
    pluck: ['G4', 'Bb4', 'Db4', 'F4'],
    arp: ['Bb5', 'Db5', 'F5', 'G5'],
  },
  C7: {
    bass: 'C2',
    walk: 'G2',
    pad: ['C3', 'E3', 'Bb3', 'D4', 'Ab4'],
    pluck: ['C4', 'E4', 'G4', 'Bb4'],
    arp: ['E5', 'G5', 'Bb5', 'D5'],
  },
  // 전조용 도미넌트 및 +2반음 전조 (Gm 계열)
  D7: {
    bass: 'D2',
    walk: 'A2',
    pad: ['D3', 'F#3', 'C4', 'E4', 'Bb4'],
    pluck: ['D4', 'F#4', 'A4', 'C5'],
    arp: ['F#5', 'A5', 'C6', 'E5'],
  },
  Ebmaj7: {
    bass: 'Eb2',
    walk: 'Bb2',
    pad: ['Eb3', 'G3', 'Bb3', 'D4', 'F4'],
    pluck: ['Eb4', 'G4', 'Bb4', 'D5'],
    arp: ['G5', 'Bb5', 'D6', 'F5'],
  },
  F9: {
    bass: 'F2',
    walk: 'C3',
    pad: ['F3', 'A3', 'Eb4', 'G4', 'D5'],
    pluck: ['F4', 'A4', 'C5', 'G4'],
    arp: ['A5', 'C6', 'Eb6', 'G5'],
  },
  Dm7: {
    bass: 'D2',
    walk: 'A2',
    pad: ['D3', 'F3', 'A3', 'C4', 'E4'],
    pluck: ['D4', 'F4', 'A4', 'C5'],
    arp: ['F5', 'A5', 'C6', 'E5'],
  },
  Gm9: {
    bass: 'G2',
    walk: 'D3',
    pad: ['G3', 'Bb3', 'D4', 'F4', 'A4'],
    pluck: ['G4', 'Bb4', 'D5', 'A4'],
    arp: ['Bb5', 'D6', 'F5', 'A5'],
  },
  Cm9: {
    bass: 'C2',
    walk: 'G2',
    pad: ['C3', 'Eb3', 'G3', 'Bb3', 'D4'],
    pluck: ['C4', 'Eb4', 'G4', 'D4'],
    arp: ['Eb5', 'G5', 'Bb5', 'D6'],
  },
  Bbmaj9: {
    bass: 'Bb1',
    walk: 'F2',
    pad: ['Bb2', 'D3', 'F3', 'A3', 'C4'],
    pluck: ['Bb3', 'D4', 'F4', 'C4'],
    arp: ['D5', 'F5', 'A5', 'C6'],
  },
};

// 마디별 코드 진행 (총 54마디 = 216박, 약 102.9초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 로즈EP + 비브라폰 야경 미니멀 서주
  { bar: 0, chord: 'Dbmaj7', section: 'intro' },
  { bar: 1, chord: 'Eb9', section: 'intro' },
  { bar: 2, chord: 'Cm7', section: 'intro' },
  { bar: 3, chord: 'Fm9', section: 'intro' },
  // 1절 벌스 A (마디 4~7, 16~32박) - 16비트 싱코페이션 로즈EP + 슬랩 베이스
  { bar: 4, chord: 'Dbmaj7', section: 'verseA' },
  { bar: 5, chord: 'Eb9', section: 'verseA' },
  { bar: 6, chord: 'Cm7', section: 'verseA' },
  { bar: 7, chord: 'Fm9', section: 'verseA' },
  // 1절 벌스 B (마디 8~11, 32~48박) - 비브라폰 & 펑키 기타 교차 그루브
  { bar: 8, chord: 'Bbm9', section: 'verseB' },
  { bar: 9, chord: 'Eb9', section: 'verseB' },
  { bar: 10, chord: 'Abmaj9', section: 'verseB' },
  { bar: 11, chord: 'Fm9', section: 'verseB' },
  // 1절 프리코러스 (마디 12~15, 48~64박) - 재즈 텐션 빌드업 + 라이저 + 1박 무음 브레이크
  { bar: 12, chord: 'Bbm9', section: 'pre' },
  { bar: 13, chord: 'Gm7b5', section: 'pre' },
  { bar: 14, chord: 'Fm9', section: 'pre' },
  { bar: 15, chord: 'C7', section: 'pre' },
  // 1절 코러스 (마디 16~23, 64~96박) - 알토 색소폰 + 브라스 + 슬랩 베이스 폭발
  { bar: 16, chord: 'Dbmaj7', section: 'chorus' },
  { bar: 17, chord: 'Eb9', section: 'chorus' },
  { bar: 18, chord: 'Cm7', section: 'chorus' },
  { bar: 19, chord: 'Fm9', section: 'chorus' },
  { bar: 20, chord: 'Bbm9', section: 'chorus' },
  { bar: 21, chord: 'Eb9', section: 'chorus' },
  { bar: 22, chord: 'Abmaj9', section: 'chorus' },
  { bar: 23, chord: 'C7', section: 'chorus' },
  // 브릿지: 알토 색소폰 감성 재즈 솔로 (마디 24~29, 96~120박) - 드럼/브라스를 확 뺀 야경 솔로
  { bar: 24, chord: 'Dbmaj7', section: 'bridge' },
  { bar: 25, chord: 'Eb9', section: 'bridge' },
  { bar: 26, chord: 'Cm7', section: 'bridge' },
  { bar: 27, chord: 'Fm9', section: 'bridge' },
  { bar: 28, chord: 'Bbm9', section: 'bridge2' },
  { bar: 29, chord: 'C7', section: 'bridge2' },
  // 2절 시티팝 변주 (마디 30~35, 120~144박) - 도회적 펑키 리듬 변주
  { bar: 30, chord: 'Dbmaj7', section: 'verse2' },
  { bar: 31, chord: 'Eb9', section: 'verse2' },
  { bar: 32, chord: 'Cm7', section: 'verse2' },
  { bar: 33, chord: 'Fm9', section: 'verse2' },
  { bar: 34, chord: 'Bbm9', section: 'verse2' },
  { bar: 35, chord: 'Eb9', section: 'verse2' },
  // 파이널 빌드업 (마디 36~39, 144~160박) - D7 전조 준비 + 라이저 + 1박 무음 브레이크
  { bar: 36, chord: 'Bbm9', section: 'finalBuild' },
  { bar: 37, chord: 'Gm7b5', section: 'finalBuild' },
  { bar: 38, chord: 'Fm9', section: 'finalBuild' },
  { bar: 39, chord: 'D7', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 40~47, 160~192박) - Gm(+2반음) 전조! 색소폰+브라스+16분음표 네온 폭발
  { bar: 40, chord: 'Ebmaj7', section: 'finalChorus' },
  { bar: 41, chord: 'F9', section: 'finalChorus' },
  { bar: 42, chord: 'Dm7', section: 'finalChorus' },
  { bar: 43, chord: 'Gm9', section: 'finalChorus' },
  { bar: 44, chord: 'Cm9', section: 'finalChorus' },
  { bar: 45, chord: 'F9', section: 'finalChorus' },
  { bar: 46, chord: 'Bbmaj9', section: 'finalChorus' },
  { bar: 47, chord: 'D7', section: 'finalChorus' },
  // 미드나잇 아웃트로 & 엔딩 (마디 48~53, 192~216박) - Gm 밤공기 여운
  { bar: 48, chord: 'Ebmaj7', section: 'outro' },
  { bar: 49, chord: 'F9', section: 'outro' },
  { bar: 50, chord: 'Dm7', section: 'outro' },
  { bar: 51, chord: 'Gm9', section: 'outro' },
  { bar: 52, chord: 'Dm7', section: 'endingPre' },
  { bar: 53, chord: 'Gm9', section: 'ending' },
];

// 섹션별 메인 멜로디 이벤트 (비브라폰 / 로즈EP / 펑키기타 / 알토 색소폰 / 브라스 키음 전환)
const MELODY_EVENTS = [
  // 인트로 야경 (0~16박) - 0~4박 반주, 4~16박 비브라폰 & 로즈EP 워밍업
  { beat: 0, duration: 0.5, note: 'F4', instrument: 'vibraphone', gain: 0.22 },
  { beat: 1, duration: 0.5, note: 'Ab4', instrument: 'vibraphone', gain: 0.22 },
  { beat: 2, duration: 1.2, note: 'C5', instrument: 'vibraphone', gain: 0.24 },
  { beat: 4, duration: 0.6, note: 'Bb3', instrument: 'vibraphone', gain: 0.26 },
  { beat: 5, duration: 0.45, note: 'Db4', instrument: 'vibraphone', gain: 0.26 },
  { beat: 5.5, duration: 0.45, note: 'Eb4', instrument: 'vibraphone', gain: 0.27 },
  { beat: 6.5, duration: 0.9, note: 'F4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 8, duration: 0.6, note: 'Eb4', instrument: 'rhodes', gain: 0.28 },
  { beat: 9, duration: 0.45, note: 'D4', instrument: 'rhodes', gain: 0.27 },
  { beat: 9.5, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.28 },
  { beat: 10.5, duration: 0.9, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: 12, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.28 },
  { beat: 13, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.27 },
  { beat: 13.5, duration: 0.45, note: 'C4', instrument: 'rhodes', gain: 0.26 },
  { beat: 14.5, duration: 0.9, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },

  // 1절 벌스 A (16~32박) - 도회적 16비트 싱코페이션 로즈EP
  { beat: 16, duration: 0.6, note: 'C4', instrument: 'rhodes', gain: 0.29 },
  { beat: 17, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 17.5, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 18.5, duration: 0.6, note: 'Ab4', instrument: 'rhodes', gain: 0.31 },
  { beat: 19.5, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: 20, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.31 },
  { beat: 21, duration: 0.4, note: 'Eb4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 21.5, duration: 0.4, note: 'Db4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 22.5, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 23.5, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 24, duration: 0.45, note: 'D4', instrument: 'rhodes', gain: 0.29 },
  { beat: 24.5, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 25, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 25.5, duration: 0.6, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 26.5, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: 27, duration: 0.75, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 28, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 29, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.3 },
  { beat: 29.5, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 30.5, duration: 0.9, note: 'C4', instrument: 'rhodes', gain: 0.3 },

  // 1절 벌스 B (32~48박) - 비브라폰 & 펑키 기타 교차
  { beat: 32, duration: 0.45, note: 'Db4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 32.5, duration: 0.6, note: 'F4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 33.5, duration: 0.6, note: 'Ab4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 34.5, duration: 0.45, note: 'G4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 35, duration: 0.6, note: 'F4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 36, duration: 0.75, note: 'Eb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 37, duration: 0.4, note: 'G4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 37.5, duration: 0.4, note: 'Bb4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 38.5, duration: 0.45, note: 'Ab4', instrument: 'rhodes', gain: 0.3 },
  { beat: 39, duration: 0.6, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: 40, duration: 0.45, note: 'Ab4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 40.5, duration: 0.45, note: 'Bb4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 41, duration: 0.45, note: 'G4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 41.5, duration: 0.45, note: 'Eb4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 42, duration: 1.0, note: 'G4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 43.5, duration: 0.4, note: 'C4', instrument: 'funkGuitar', gain: 0.28 },
  { beat: 44, duration: 0.6, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: 45, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 45.5, duration: 0.6, note: 'G4', instrument: 'rhodes', gain: 0.31 },
  { beat: 46.5, duration: 0.45, note: 'Ab4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 47, duration: 0.6, note: 'G4', instrument: 'vibraphone', gain: 0.29 },

  // 1절 프리코러스 (48~63박, 63~64박 1박 완전 무음 브레이크!)
  { beat: 48, duration: 0.7, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: 48, duration: 0.7, note: 'C5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 49, duration: 0.45, note: 'Bb4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 49.5, duration: 0.45, note: 'Ab4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 50, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 51, duration: 0.6, note: 'Db4', instrument: 'rhodes', gain: 0.29 },
  { beat: 52, duration: 0.75, note: 'Db4', instrument: 'rhodes', gain: 0.31 },
  { beat: 53, duration: 0.4, note: 'F4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 53.5, duration: 0.4, note: 'G4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 54.5, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 55, duration: 0.6, note: 'Db4', instrument: 'rhodes', gain: 0.29 },
  { beat: 56, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.31 },
  { beat: 56.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.32 },
  { beat: 57, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.33 },
  { beat: 57.5, duration: 0.6, note: 'Eb5', instrument: 'sax', gain: 0.34 },
  { beat: 58.5, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.32 },
  { beat: 59, duration: 0.6, note: 'Bb4', instrument: 'sax', gain: 0.31 },
  { beat: 60, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.32 },
  { beat: 60.5, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.33 },
  { beat: 61, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 62, duration: 0.9, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 62, duration: 0.9, note: 'G4', instrument: 'brass', gain: 0.32 },

  // 1절 코러스 (64~96박) - 알토 색소폰 & 브라스 네온 메인 후크
  { beat: 64, duration: 0.6, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 64, duration: 0.6, note: 'F4', instrument: 'brass', gain: 0.3 },
  { beat: 65, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.32 },
  { beat: 65.5, duration: 0.6, note: 'C5', instrument: 'sax', gain: 0.34 },
  { beat: 66.5, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.32 },
  { beat: 67, duration: 0.6, note: 'F4', instrument: 'sax', gain: 0.31 },
  { beat: 68, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 68.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 69, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.32 },
  { beat: 69.5, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.32 },
  { beat: 70, duration: 1.0, note: 'F4', instrument: 'sax', gain: 0.34 },
  { beat: 71.5, duration: 0.4, note: 'Bb4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 72, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.35 },
  { beat: 72, duration: 0.6, note: 'Eb4', instrument: 'brass', gain: 0.29 },
  { beat: 73, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 73.5, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.32 },
  { beat: 74.5, duration: 0.45, note: 'Eb4', instrument: 'sax', gain: 0.31 },
  { beat: 75, duration: 0.6, note: 'D4', instrument: 'sax', gain: 0.31 },
  { beat: 76, duration: 0.75, note: 'G4', instrument: 'sax', gain: 0.34 },
  { beat: 77, duration: 0.4, note: 'Eb4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 77.5, duration: 0.4, note: 'C4', instrument: 'funkGuitar', gain: 0.29 },
  { beat: 78.5, duration: 0.45, note: 'Eb4', instrument: 'sax', gain: 0.32 },
  { beat: 79, duration: 0.6, note: 'F4', instrument: 'sax', gain: 0.33 },
  { beat: 80, duration: 0.6, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 80, duration: 0.6, note: 'F4', instrument: 'brass', gain: 0.3 },
  { beat: 81, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 81.5, duration: 0.6, note: 'Ab4', instrument: 'sax', gain: 0.33 },
  { beat: 82.5, duration: 0.45, note: 'F4', instrument: 'sax', gain: 0.32 },
  { beat: 83, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 84, duration: 0.45, note: 'F4', instrument: 'sax', gain: 0.32 },
  { beat: 84.5, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 85, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 85.5, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.33 },
  { beat: 86, duration: 1.25, note: 'Db5', instrument: 'sax', gain: 0.35 },
  { beat: 88, duration: 0.6, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 88, duration: 0.6, note: 'Eb4', instrument: 'brass', gain: 0.3 },
  { beat: 89, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 89.5, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.33 },
  { beat: 90, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 91, duration: 0.6, note: 'Eb4', instrument: 'sax', gain: 0.32 },
  { beat: 92, duration: 0.75, note: 'E4', instrument: 'rhodes', gain: 0.33 },
  { beat: 93, duration: 0.45, note: 'G4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 93.5, duration: 0.45, note: 'Bb4', instrument: 'vibraphone', gain: 0.31 },
  { beat: 94.5, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.32 },
  { beat: 95, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.32 },

  // 브릿지: 알토 색소폰 감성 재즈 솔로 (96~120박) - 정적 속 재즈 스윙감
  { beat: 96, duration: 0.9, note: 'Ab4', instrument: 'sax', gain: 0.33 },
  { beat: 97.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.32 },
  { beat: 98, duration: 1.0, note: 'C5', instrument: 'sax', gain: 0.34 },
  { beat: 99.5, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.31 },
  { beat: 100, duration: 0.9, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 101.5, duration: 0.45, note: 'F4', instrument: 'sax', gain: 0.31 },
  { beat: 102, duration: 1.25, note: 'Eb4', instrument: 'sax', gain: 0.33 },
  { beat: 104, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.32 },
  { beat: 104.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 105, duration: 0.75, note: 'D5', instrument: 'sax', gain: 0.34 },
  { beat: 106.5, duration: 1.0, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 108, duration: 0.75, note: 'Ab4', instrument: 'sax', gain: 0.32 },
  { beat: 109, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.31 },
  { beat: 109.5, duration: 0.45, note: 'F4', instrument: 'sax', gain: 0.31 },
  { beat: 110, duration: 1.25, note: 'Eb4', instrument: 'sax', gain: 0.33 },
  { beat: 112, duration: 0.45, note: 'Db4', instrument: 'sax', gain: 0.32 },
  { beat: 112.5, duration: 0.45, note: 'F4', instrument: 'sax', gain: 0.32 },
  { beat: 113, duration: 0.6, note: 'Ab4', instrument: 'sax', gain: 0.33 },
  { beat: 114, duration: 0.6, note: 'C5', instrument: 'sax', gain: 0.34 },
  { beat: 115, duration: 0.6, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 116, duration: 0.6, note: 'E4', instrument: 'sax', gain: 0.32 },
  { beat: 117, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.33 },
  { beat: 117.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 118, duration: 1.25, note: 'D5', instrument: 'sax', gain: 0.35 },

  // 2절 시티팝 변주 (120~144박) - 로즈EP & 펑키 기타 16비트 변주
  { beat: 120, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.31 },
  { beat: 120.5, duration: 0.45, note: 'Ab4', instrument: 'rhodes', gain: 0.32 },
  { beat: 121, duration: 0.6, note: 'C5', instrument: 'rhodes', gain: 0.33 },
  { beat: 122, duration: 0.45, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 122.5, duration: 0.6, note: 'Ab4', instrument: 'rhodes', gain: 0.31 },
  { beat: 123.5, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.3 },
  { beat: 124, duration: 0.6, note: 'G4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 125, duration: 0.45, note: 'Bb4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 125.5, duration: 0.45, note: 'Ab4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 126.5, duration: 0.9, note: 'F4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 128, duration: 0.45, note: 'Eb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 128.5, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.32 },
  { beat: 129, duration: 0.45, note: 'Bb4', instrument: 'rhodes', gain: 0.32 },
  { beat: 129.5, duration: 0.6, note: 'D5', instrument: 'rhodes', gain: 0.33 },
  { beat: 130.5, duration: 0.45, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 131, duration: 0.6, note: 'G4', instrument: 'rhodes', gain: 0.31 },
  { beat: 132, duration: 0.6, note: 'Ab4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 133, duration: 0.45, note: 'G4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 133.5, duration: 0.45, note: 'F4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: 134.5, duration: 0.9, note: 'Eb4', instrument: 'funkGuitar', gain: 0.32 },
  { beat: 136, duration: 0.45, note: 'Db4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 136.5, duration: 0.45, note: 'F4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 137, duration: 0.6, note: 'Ab4', instrument: 'vibraphone', gain: 0.33 },
  { beat: 138, duration: 0.6, note: 'C5', instrument: 'vibraphone', gain: 0.34 },
  { beat: 139, duration: 0.6, note: 'Bb4', instrument: 'vibraphone', gain: 0.32 },
  { beat: 140, duration: 0.45, note: 'G4', instrument: 'rhodes', gain: 0.32 },
  { beat: 140.5, duration: 0.45, note: 'Bb4', instrument: 'rhodes', gain: 0.33 },
  { beat: 141, duration: 0.6, note: 'Db5', instrument: 'rhodes', gain: 0.34 },
  { beat: 142, duration: 1.0, note: 'Bb4', instrument: 'rhodes', gain: 0.33 },

  // 파이널 빌드업 (144~159박, D7 전조 직전 159~160박 1박 완전 무음 브레이크!)
  { beat: 144, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.31 },
  { beat: 144, duration: 0.6, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 145, duration: 0.45, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: 145.5, duration: 0.45, note: 'Ab4', instrument: 'rhodes', gain: 0.31 },
  { beat: 146, duration: 0.6, note: 'F4', instrument: 'rhodes', gain: 0.32 },
  { beat: 147, duration: 0.6, note: 'Db4', instrument: 'rhodes', gain: 0.31 },
  { beat: 148, duration: 0.45, note: 'Db4', instrument: 'rhodes', gain: 0.32 },
  { beat: 148.5, duration: 0.45, note: 'F4', instrument: 'rhodes', gain: 0.32 },
  { beat: 149, duration: 0.6, note: 'Bb4', instrument: 'rhodes', gain: 0.33 },
  { beat: 150, duration: 0.6, note: 'Ab4', instrument: 'rhodes', gain: 0.32 },
  { beat: 151, duration: 0.6, note: 'G4', instrument: 'rhodes', gain: 0.32 },
  { beat: 152, duration: 0.45, note: 'Ab4', instrument: 'sax', gain: 0.34 },
  { beat: 152.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.34 },
  { beat: 153, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.35 },
  { beat: 153.5, duration: 0.6, note: 'Eb5', instrument: 'sax', gain: 0.36 },
  { beat: 154.5, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.34 },
  { beat: 155, duration: 0.6, note: 'Bb4', instrument: 'sax', gain: 0.33 },
  { beat: 156, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 156.5, duration: 0.45, note: 'B4', instrument: 'sax', gain: 0.37 },
  { beat: 157, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.38 },
  { beat: 158, duration: 0.9, note: 'D5', instrument: 'sax', gain: 0.4 },
  { beat: 158, duration: 0.9, note: 'F#4', instrument: 'brass', gain: 0.35 },

  // 파이널 클라이막스 (160~192박) - Gm (+2반음 전조!) 색소폰+브라스+16분음표 장식음 폭발!
  { beat: 160, duration: 0.6, note: 'D5', instrument: 'sax', gain: 0.4 },
  { beat: 160, duration: 0.6, note: 'G4', instrument: 'brass', gain: 0.34 },
  { beat: 161, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 161.5, duration: 0.6, note: 'D5', instrument: 'sax', gain: 0.38 },
  { beat: 162.5, duration: 0.25, note: 'C5', instrument: 'sax', gain: 0.35 },
  { beat: 162.75, duration: 0.25, note: 'Bb4', instrument: 'sax', gain: 0.35 },
  { beat: 163, duration: 0.6, note: 'G4', instrument: 'sax', gain: 0.35 },
  { beat: 164, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 164.5, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.37 },
  { beat: 165, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.36 },
  { beat: 165.5, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.35 },
  { beat: 166, duration: 1.0, note: 'G4', instrument: 'sax', gain: 0.37 },
  { beat: 167.5, duration: 0.4, note: 'C5', instrument: 'vibraphone', gain: 0.32 },
  { beat: 168, duration: 0.6, note: 'A4', instrument: 'sax', gain: 0.39 },
  { beat: 168, duration: 0.6, note: 'F4', instrument: 'brass', gain: 0.33 },
  { beat: 169, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.37 },
  { beat: 169.5, duration: 0.6, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 170.5, duration: 0.25, note: 'G4', instrument: 'sax', gain: 0.35 },
  { beat: 170.75, duration: 0.25, note: 'F4', instrument: 'sax', gain: 0.35 },
  { beat: 171, duration: 0.6, note: 'E4', instrument: 'sax', gain: 0.35 },
  { beat: 172, duration: 0.6, note: 'A4', instrument: 'sax', gain: 0.38 },
  { beat: 172, duration: 0.6, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 173, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.36 },
  { beat: 173.5, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.37 },
  { beat: 174, duration: 1.0, note: 'D5', instrument: 'sax', gain: 0.39 },
  { beat: 176, duration: 0.6, note: 'D5', instrument: 'sax', gain: 0.4 },
  { beat: 176, duration: 0.6, note: 'G4', instrument: 'brass', gain: 0.34 },
  { beat: 177, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.36 },
  { beat: 177.5, duration: 0.6, note: 'Bb4', instrument: 'sax', gain: 0.36 },
  { beat: 178.5, duration: 0.25, note: 'A4', instrument: 'sax', gain: 0.35 },
  { beat: 178.75, duration: 0.25, note: 'G4', instrument: 'sax', gain: 0.35 },
  { beat: 179, duration: 0.6, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 180, duration: 0.45, note: 'G4', instrument: 'sax', gain: 0.36 },
  { beat: 180.5, duration: 0.45, note: 'A4', instrument: 'sax', gain: 0.37 },
  { beat: 181, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.38 },
  { beat: 181.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.37 },
  { beat: 182, duration: 1.25, note: 'Eb5', instrument: 'sax', gain: 0.39 },
  { beat: 184, duration: 0.6, note: 'D5', instrument: 'sax', gain: 0.4 },
  { beat: 184, duration: 0.6, note: 'F4', instrument: 'brass', gain: 0.34 },
  { beat: 185, duration: 0.45, note: 'C5', instrument: 'sax', gain: 0.37 },
  { beat: 185.5, duration: 0.45, note: 'Bb4', instrument: 'sax', gain: 0.36 },
  { beat: 186, duration: 0.6, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 187, duration: 0.6, note: 'F4', instrument: 'sax', gain: 0.35 },
  { beat: 188, duration: 0.45, note: 'F#4', instrument: 'sax', gain: 0.37 },
  { beat: 188.5, duration: 0.25, note: 'A4', instrument: 'sax', gain: 0.36 },
  { beat: 188.75, duration: 0.25, note: 'C5', instrument: 'sax', gain: 0.37 },
  { beat: 189, duration: 0.45, note: 'D5', instrument: 'sax', gain: 0.39 },
  { beat: 190, duration: 1.5, note: 'D5', instrument: 'sax', gain: 0.4 },
  { beat: 190, duration: 1.5, note: 'A4', instrument: 'brass', gain: 0.35 },

  // 미드나잇 아웃트로 & 엔딩 (192~216박) - Gm 밤공기 여운
  { beat: 192, duration: 0.75, note: 'Bb4', instrument: 'vibraphone', gain: 0.3 },
  { beat: 193, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 194, duration: 1.25, note: 'F4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 196, duration: 0.75, note: 'G4', instrument: 'vibraphone', gain: 0.28 },
  { beat: 197, duration: 0.75, note: 'A4', instrument: 'vibraphone', gain: 0.29 },
  { beat: 198, duration: 1.25, note: 'C5', instrument: 'vibraphone', gain: 0.3 },
  { beat: 200, duration: 0.75, note: 'A4', instrument: 'rhodes', gain: 0.28 },
  { beat: 201, duration: 0.75, note: 'F4', instrument: 'rhodes', gain: 0.27 },
  { beat: 202, duration: 1.25, note: 'E4', instrument: 'rhodes', gain: 0.27 },
  { beat: 204, duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.28 },
  { beat: 205, duration: 0.75, note: 'F4', instrument: 'rhodes', gain: 0.27 },
  { beat: 206, duration: 1.25, note: 'D4', instrument: 'rhodes', gain: 0.28 },
  { beat: 208, duration: 1.5, note: 'A4', instrument: 'sax', gain: 0.28 },
  { beat: 210, duration: 1.5, note: 'F4', instrument: 'vibraphone', gain: 0.27 },
  { beat: 212, duration: 2.5, note: 'D4', instrument: 'rhodes', gain: 0.3 },
  { beat: 212, duration: 2.5, note: 'A4', instrument: 'vibraphone', gain: 0.3 },
];

// 반주(로즈EP m9/13th 컴핑, 비브라폰, 펑키기타 컷팅, 브라스, 슬랩베이스, 16비트 시티팝 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerse = item.section === 'verseA' || item.section === 'verseB' || item.section === 'verse2';
    const isPre = item.section === 'pre';
    const isFinalBuild = item.section === 'finalBuild';
    const isBuild = isPre || isFinalBuild;
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = item.section === 'bridge';
    const isBridge2 = item.section === 'bridge2';
    const isOutro = item.section === 'outro';
    const isEndingPre = item.section === 'endingPre';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 15 || item.bar === 39;

    // 전환 이펙트 (코러스/파이널 크래시 & 빌드업 라이저)
    if (item.bar === 16 || item.bar === 40) {
      events.push({ beat: startBeat, duration: 2.8, note: null, instrument: 'crash', gain: item.bar === 40 ? 0.42 : 0.34 });
    } else if (item.bar === 20 || item.bar === 44 || item.bar === 48) {
      events.push({ beat: startBeat, duration: 2.2, note: null, instrument: 'crash', gain: 0.28 });
    }

    if (isBreakBar) {
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'riser', gain: item.bar === 39 ? 0.42 : 0.34 });
    }

    // 로즈 일렉피아노 재즈 텐션(m9/13th) 컴핑
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : isIntro || isBridge || isOutro || isEndingPre ? 2.6 : 1.35,
        note: padNote,
        instrument: 'rhodes',
        gain: isFinalChorus ? 0.11 : isChorus ? 0.1 : isBridge ? 0.095 : 0.085,
      });

      if (!isEnding && !isEndingPre && !isIntro && !isBridge && !isOutro) {
        const compOffsets = isBreakBar ? [1.5] : [1.5, 3.0];
        for (const off of compOffsets) {
          events.push({
            beat: startBeat + off,
            duration: 0.85,
            note: padNote,
            instrument: 'rhodes',
            gain: isAnyChorus ? 0.09 : 0.075,
          });
        }
      }
    }

    // 비브라폰 야경 스파클 아르페지오 (인트로, 브릿지, 파이널 클라이막스, 아웃트로)
    if (isIntro || isBridge || isFinalChorus || isOutro) {
      const vibOffsets = isFinalChorus ? [0, 1, 2, 3] : [0.5, 2.5];
      vibOffsets.forEach((off, idx) => {
        events.push({
          beat: startBeat + off,
          duration: 0.8,
          note: chord.arp[idx % chord.arp.length],
          instrument: 'vibraphone',
          gain: isFinalChorus ? 0.09 : 0.08,
        });
      });
    }

    // 펑키 기타 16비트 시티팝 컷팅 (벌스, 코러스, 파이널 클라이막스)
    if (isVerse || isAnyChorus || isBridge2) {
      const cutSteps = isAnyChorus ? [0.25, 0.75, 1.5, 2.25, 2.75, 3.5] : [0.5, 1.5, 2.5, 3.5];
      cutSteps.forEach((off, idx) => {
        events.push({
          beat: startBeat + off,
          duration: 0.2,
          note: chord.pluck[idx % chord.pluck.length],
          instrument: 'funkGuitar',
          gain: isFinalChorus ? 0.12 : isChorus ? 0.105 : 0.085,
        });
      });
    }

    // 브라스 섹션 네온 시티팝 펀치 (코러스, 파이널 클라이막스)
    if (isAnyChorus) {
      const brassOffs = isFinalChorus ? [0, 1.5, 2.5, 3.5] : [0, 2.5];
      const bGain = isFinalChorus ? 0.14 : 0.11;
      for (const off of brassOffs) {
        events.push({ beat: startBeat + off, duration: 0.35, note: chord.arp[0], instrument: 'brass', gain: bGain });
        events.push({ beat: startBeat + off, duration: 0.35, note: chord.arp[2], instrument: 'brass', gain: bGain * 0.88 });
      }
    }

    // 슬랩 베이스 펑키 싱코페이션 그루브 (인트로 0~1마디, 브릿지1 제외!)
    if ((!isIntro || item.bar >= 2) && !isBridge && !isEndingPre) {
      if (isEnding) {
        events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'slapBass', gain: 0.34 });
      } else {
        const bGain = isFinalChorus ? 0.37 : isChorus ? 0.35 : isOutro ? 0.22 : 0.3;
        events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'slapBass', gain: bGain });
        events.push({ beat: startBeat + 1.5, duration: 0.55, note: chord.walk, instrument: 'slapBass', gain: bGain * 0.88 });
        events.push({ beat: startBeat + 2.5, duration: 0.55, note: chord.bass, instrument: 'slapBass', gain: bGain * 0.92 });
        if (!isBreakBar && !isOutro) {
          events.push({ beat: startBeat + 3.5, duration: 0.4, note: chord.walk, instrument: 'slapBass', gain: bGain * 0.86 });
          if (isAnyChorus) {
            events.push({ beat: startBeat + 3.75, duration: 0.2, note: chord.bass, instrument: 'slapBass', gain: bGain * 0.8 });
          }
        }
      }
    } else if (isEndingPre || isBridge) {
      events.push({ beat: startBeat, duration: 3.2, note: chord.bass, instrument: 'slapBass', gain: 0.2 });
    }

    // 엔딩 직전·브릿지1은 드럼 제거로 극적인 야경 정적!
    if (isEndingPre || isBridge) {
      continue;
    }

    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.42 });
      continue;
    }

    // 빌드업 마지막 마디: 0~2.75박 가속 롤 후 3.0~4.0박 1박 완전 무음 브레이크!
    if (isBreakBar) {
      const roll = [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75];
      roll.forEach((off, idx) => {
        events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.24 + idx * 0.025 });
        events.push({ beat: startBeat + off, duration: 0.12, note: null, instrument: 'clap', gain: 0.2 + idx * 0.02 });
      });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      continue;
    }

    // 16비트 시티팝 하이햇 & 오픈햇
    const hatOffsets = isIntro || isOutro
      ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
      : [0, 0.5, 1, 1.5, 1.75, 2, 2.5, 3, 3.5, 3.75];
    for (const off of hatOffsets) {
      const isSixteenth = off % 0.5 !== 0;
      const useOpen = isAnyChorus && (off === 1.5 || off === 3.5);
      events.push({
        beat: startBeat + off,
        duration: useOpen ? 0.2 : 0.07,
        note: null,
        instrument: useOpen ? 'openHat' : 'hat',
        gain: useOpen ? (isFinalChorus ? 0.19 : 0.16) : (isSixteenth ? 0.075 : 0.13),
      });
    }

    // 킥, 스네어, 클랩
    if (!isIntro || item.bar >= 2) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isOutro ? 0.36 : isFinalChorus ? 0.54 : 0.5 });
      if (!isOutro) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
        events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.48 : 0.44 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isOutro ? 0.2 : isFinalChorus ? 0.34 : 0.3 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isOutro ? 0.22 : isFinalChorus ? 0.36 : 0.32 });
      if (isAnyChorus || isBuild || isBridge2) {
        events.push({ beat: startBeat + 1, duration: 0.14, note: null, instrument: 'clap', gain: 0.26 });
        events.push({ beat: startBeat + 3, duration: 0.14, note: null, instrument: 'clap', gain: 0.28 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 268개 노트, 보통 Lv.4, 16비트 싱코페이션 + 클라이막스 16분음표 포인트, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 워밍업 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3 },
  { beat: 8, lane: 1 },
  { beat: 9, lane: 0 },
  { beat: 9.5, lane: 2 },
  { beat: 10.5, lane: 3 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 0 },
  { beat: 13.5, lane: 1 },
  { beat: 14.5, lane: 2, length: 0.75 },

  // 1절 벌스 A (16~32박) - 싱코페이션 + 8분음표 그루브
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18.5, lane: 0 },
  { beat: 19.5, lane: 1 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 0 },
  { beat: 21.5, lane: 1 },
  { beat: 22.5, lane: 3 },
  { beat: 23.5, lane: 2 },
  { beat: 24, lane: 1 },
  { beat: 24.5, lane: 3 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 26.5, lane: 1 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 29.5, lane: 1 },
  { beat: 30.5, lane: 0, length: 0.75 },

  // 1절 벌스 B (32~48박)
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 3 },
  { beat: 33.5, lane: 2 },
  { beat: 34.5, lane: 1 },
  { beat: 35, lane: 3 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 0 },
  { beat: 37.5, lane: 2 },
  { beat: 38.5, lane: 1 },
  { beat: 39, lane: 0 },
  { beat: 40, lane: 2 },
  { beat: 40.5, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 3, length: 1.0 },
  { beat: 43.5, lane: 0 },
  { beat: 44, lane: 2 },
  { beat: 45, lane: 3 },
  { beat: 45.5, lane: 2 },
  { beat: 46.5, lane: 0 },
  { beat: 47, lane: 1 },

  // 1절 프리코러스 빌드업 (48~63박, 63~64박 1박 무음 브레이크!)
  { beat: 48, lane: 0 },
  { beat: 48, lane: 2 },
  { beat: 49, lane: 0 },
  { beat: 49.5, lane: 1 },
  { beat: 50, lane: 0 },
  { beat: 51, lane: 1 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 3 },
  { beat: 54.5, lane: 1 },
  { beat: 55, lane: 3 },
  { beat: 56, lane: 0 },
  { beat: 56.5, lane: 1 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 0 },
  { beat: 58.5, lane: 1 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 1 },
  { beat: 60.5, lane: 2 },
  { beat: 61, lane: 3 },
  { beat: 62, lane: 1, length: 0.75 },
  { beat: 62, lane: 3, length: 0.75 },

  // 1절 코러스 (64~96박) - 알토 색소폰 & 브라스
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 0 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 68, lane: 3 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 1 },
  { beat: 69.5, lane: 0 },
  { beat: 70, lane: 2, length: 1.0 },
  { beat: 71.5, lane: 0 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 0 },
  { beat: 74.5, lane: 1 },
  { beat: 75, lane: 3 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78.5, lane: 3 },
  { beat: 79, lane: 2 },
  { beat: 80, lane: 1 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 0 },
  { beat: 81.5, lane: 1 },
  { beat: 82.5, lane: 0 },
  { beat: 83, lane: 2 },
  { beat: 84, lane: 1 },
  { beat: 84.5, lane: 3 },
  { beat: 85, lane: 2 },
  { beat: 85.5, lane: 1 },
  { beat: 86, lane: 3, length: 1.25 },
  { beat: 88, lane: 0 },
  { beat: 88, lane: 1 },
  { beat: 89, lane: 1 },
  { beat: 89.5, lane: 3 },
  { beat: 90, lane: 2 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 1 },
  { beat: 93, lane: 2 },
  { beat: 93.5, lane: 0 },
  { beat: 94.5, lane: 1 },
  { beat: 95, lane: 3 },

  // 브릿지: 알토 색소폰 감성 재즈 솔로 (96~120박)
  { beat: 96, lane: 2, length: 1.0 },
  { beat: 97.5, lane: 0 },
  { beat: 98, lane: 1, length: 1.0 },
  { beat: 99.5, lane: 0 },
  { beat: 100, lane: 1, length: 1.0 },
  { beat: 101.5, lane: 3 },
  { beat: 102, lane: 2, length: 1.25 },
  { beat: 104, lane: 3 },
  { beat: 104.5, lane: 2 },
  { beat: 105, lane: 3 },
  { beat: 106.5, lane: 1, length: 1.0 },
  { beat: 108, lane: 0 },
  { beat: 109, lane: 1 },
  { beat: 109.5, lane: 3 },
  { beat: 110, lane: 2, length: 1.25 },
  { beat: 112, lane: 1 },
  { beat: 112.5, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 0 },
  { beat: 115, lane: 1 },
  { beat: 116, lane: 3 },
  { beat: 117, lane: 1 },
  { beat: 117.5, lane: 2 },
  { beat: 118, lane: 3, length: 1.25 },

  // 2절 시티팝 변주 (120~144박)
  { beat: 120, lane: 0 },
  { beat: 120.5, lane: 1 },
  { beat: 121, lane: 3 },
  { beat: 122, lane: 2 },
  { beat: 122.5, lane: 1 },
  { beat: 123.5, lane: 0 },
  { beat: 124, lane: 2 },
  { beat: 125, lane: 3 },
  { beat: 125.5, lane: 1 },
  { beat: 126.5, lane: 3 },
  { beat: 128, lane: 2 },
  { beat: 128.5, lane: 3 },
  { beat: 129, lane: 1 },
  { beat: 129.5, lane: 2 },
  { beat: 130.5, lane: 0 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 3 },
  { beat: 133, lane: 1 },
  { beat: 133.5, lane: 0 },
  { beat: 134.5, lane: 1 },
  { beat: 136, lane: 3 },
  { beat: 136.5, lane: 2 },
  { beat: 137, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 1 },
  { beat: 140.5, lane: 2 },
  { beat: 141, lane: 0 },
  { beat: 142, lane: 1, length: 1.0 },

  // 파이널 빌드업 (144~159박, 159~160박 1박 무음 브레이크!)
  { beat: 144, lane: 2 },
  { beat: 144, lane: 3 },
  { beat: 145, lane: 1 },
  { beat: 145.5, lane: 0 },
  { beat: 146, lane: 1 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 0 },
  { beat: 148.5, lane: 1 },
  { beat: 149, lane: 3 },
  { beat: 150, lane: 2 },
  { beat: 151, lane: 1 },
  { beat: 152, lane: 3 },
  { beat: 152.5, lane: 2 },
  { beat: 153, lane: 0 },
  { beat: 153.5, lane: 2 },
  { beat: 154.5, lane: 1 },
  { beat: 155, lane: 0 },
  { beat: 156, lane: 1 },
  { beat: 156.5, lane: 3 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 1, length: 0.75 },
  { beat: 158, lane: 2, length: 0.75 },

  // 파이널 클라이막스 (160~192박) - Gm (+2반음 전조!) 16분음표 포인트 + 동시타 폭발!
  { beat: 160, lane: 0 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 1 },
  { beat: 161.5, lane: 3 },
  { beat: 162.5, lane: 2 },
  { beat: 162.75, lane: 1 },
  { beat: 163, lane: 3 },
  { beat: 164, lane: 2 },
  { beat: 164.5, lane: 3 },
  { beat: 165, lane: 1 },
  { beat: 165.5, lane: 0 },
  { beat: 166, lane: 1, length: 1.0 },
  { beat: 167.5, lane: 3 },
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 0 },
  { beat: 170.5, lane: 1 },
  { beat: 170.75, lane: 3 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 0 },
  { beat: 172, lane: 3 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 0 },
  { beat: 174, lane: 1, length: 1.0 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 2 },
  { beat: 177, lane: 1 },
  { beat: 177.5, lane: 0 },
  { beat: 178.5, lane: 1 },
  { beat: 178.75, lane: 3 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 1 },
  { beat: 180.5, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 181.5, lane: 1 },
  { beat: 182, lane: 3, length: 1.25 },
  { beat: 184, lane: 1 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 0 },
  { beat: 185.5, lane: 1 },
  { beat: 186, lane: 3 },
  { beat: 187, lane: 1 },
  { beat: 188, lane: 2 },
  { beat: 188.5, lane: 3 },
  { beat: 188.75, lane: 2 },
  { beat: 189, lane: 0 },
  { beat: 190, lane: 0, length: 1.5 },
  { beat: 190, lane: 1, length: 1.5 },

  // 미드나잇 아웃트로 & 엔딩 (192~214.5박)
  { beat: 192, lane: 3 },
  { beat: 193, lane: 1 },
  { beat: 194, lane: 0, length: 1.25 },
  { beat: 196, lane: 2 },
  { beat: 197, lane: 3 },
  { beat: 198, lane: 2, length: 1.25 },
  { beat: 200, lane: 1 },
  { beat: 201, lane: 0 },
  { beat: 202, lane: 2, length: 1.25 },
  { beat: 204, lane: 3 },
  { beat: 205, lane: 1 },
  { beat: 206, lane: 0, length: 1.25 },
  { beat: 208, lane: 3, length: 1.5 },
  { beat: 210, lane: 2, length: 1.5 },
  { beat: 212, lane: 2, length: 2.5 },
  { beat: 212, lane: 3, length: 2.5 },
];

// 현재 박자의 코드에서 메인 음과 어울리는 화음 음정 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F5';
}

// 멜로디 이벤트를 채보 노트의 키음으로 매핑 (섹션별 악기 전환 반영)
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
        instrument: ev.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : ev.duration,
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.35),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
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
  category: 'original',
  tag: '미드나잇 시티팝',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#a5b4fc',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
