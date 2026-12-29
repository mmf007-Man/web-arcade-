// 하이퍼 유로비트 - 초고속 156 BPM 유로비트/하이퍼 댄스 오리지널 풀버전 곡 및 4키 채보

const BPM = 156;
const DURATION_SEC = 103;
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (D 마이너 유로비트 진행)
const CHORDS = {
  Dm: {
    bassLow: 'D2',
    bassHigh: 'D3',
    pad: ['D3', 'F3', 'A3', 'D4'],
    arp: ['D4', 'F4', 'A4', 'D5'],
  },
  Bb: {
    bassLow: 'Bb1',
    bassHigh: 'Bb2',
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    arp: ['Bb3', 'D4', 'F4', 'Bb4'],
  },
  C: {
    bassLow: 'C2',
    bassHigh: 'C3',
    pad: ['C3', 'E3', 'G3', 'C4'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
  Am: {
    bassLow: 'A1',
    bassHigh: 'A2',
    pad: ['A2', 'C3', 'E3', 'A3'],
    arp: ['A3', 'C4', 'E4', 'A4'],
  },
  A7: {
    bassLow: 'A1',
    bassHigh: 'A2',
    pad: ['A2', 'C#3', 'E3', 'G3'],
    arp: ['A3', 'C#4', 'E4', 'G4'],
  },
  F: {
    bassLow: 'F2',
    bassHigh: 'F3',
    pad: ['F3', 'A3', 'C4', 'F4'],
    arp: ['F4', 'A4', 'C5', 'F5'],
  },
  Gm: {
    bassLow: 'G1',
    bassHigh: 'G2',
    pad: ['G2', 'Bb2', 'D3', 'G3'],
    arp: ['G3', 'Bb3', 'D4', 'G4'],
  },
};

// 마디별 코드 진행 (총 66마디 = 264박, 약 101.5초 + 엔딩 여운)
const PROGRESSION = [
  // 인트로 오프닝 (마디 0~1, 0~8박)
  { bar: 0, chord: 'Dm', section: 'introOpen' },
  { bar: 1, chord: 'C', section: 'introOpen' },
  // 인트로 신스 리프 (마디 2~3, 8~16박)
  { bar: 2, chord: 'Bb', section: 'introRiff' },
  { bar: 3, chord: 'A7', section: 'introRiff' },
  // 1절 A 파트 1 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Dm', section: 'verseA' },
  { bar: 5, chord: 'Bb', section: 'verseA' },
  { bar: 6, chord: 'C', section: 'verseA' },
  { bar: 7, chord: 'Am', section: 'verseA' },
  // 1절 A 파트 2 (마디 8~11, 32~48박)
  { bar: 8, chord: 'Dm', section: 'verseB' },
  { bar: 9, chord: 'Bb', section: 'verseB' },
  { bar: 10, chord: 'C', section: 'verseB' },
  { bar: 11, chord: 'A7', section: 'verseB' },
  // 1차 프리코러스 빌드업 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Bb', section: 'pre' },
  { bar: 13, chord: 'C', section: 'pre' },
  { bar: 14, chord: 'Dm', section: 'pre' },
  { bar: 15, chord: 'A7', section: 'preBuild' },
  // 1차 코러스 1 (마디 16~23, 64~96박)
  { bar: 16, chord: 'Dm', section: 'chorus1' },
  { bar: 17, chord: 'Bb', section: 'chorus1' },
  { bar: 18, chord: 'C', section: 'chorus1' },
  { bar: 19, chord: 'F', section: 'chorus1' },
  { bar: 20, chord: 'Gm', section: 'chorus1' },
  { bar: 21, chord: 'Dm', section: 'chorus1' },
  { bar: 22, chord: 'Bb', section: 'chorus1' },
  { bar: 23, chord: 'A7', section: 'chorus1' },
  // 1차 코러스 2 클라이맥스 (마디 24~27, 96~112박)
  { bar: 24, chord: 'Bb', section: 'chorus2' },
  { bar: 25, chord: 'C', section: 'chorus2' },
  { bar: 26, chord: 'Am', section: 'chorus2' },
  { bar: 27, chord: 'Dm', section: 'chorus2' },
  // 유로비트 신스·베이스 브레이크 솔로 (마디 28~35, 112~144박)
  { bar: 28, chord: 'Gm', section: 'breakBass' },
  { bar: 29, chord: 'A7', section: 'breakBass' },
  { bar: 30, chord: 'Dm', section: 'breakSynth' },
  { bar: 31, chord: 'Bb', section: 'breakSynth' },
  { bar: 32, chord: 'Gm', section: 'breakDrop' },
  { bar: 33, chord: 'Dm', section: 'breakDrop' },
  { bar: 34, chord: 'Bb', section: 'breakDrop' },
  { bar: 35, chord: 'A7', section: 'breakFill' },
  // 2절 고속 질주 변주 1 (마디 36~39, 144~160박)
  { bar: 36, chord: 'Dm', section: 'verse2A' },
  { bar: 37, chord: 'Bb', section: 'verse2A' },
  { bar: 38, chord: 'C', section: 'verse2A' },
  { bar: 39, chord: 'Am', section: 'verse2A' },
  // 2절 고속 질주 변주 2 (마디 40~43, 160~176박)
  { bar: 40, chord: 'Dm', section: 'verse2B' },
  { bar: 41, chord: 'Bb', section: 'verse2B' },
  { bar: 42, chord: 'C', section: 'verse2B' },
  { bar: 43, chord: 'A7', section: 'verse2B' },
  // 2차 빌드업 (마디 44~47, 176~192박)
  { bar: 44, chord: 'Bb', section: 'pre2' },
  { bar: 45, chord: 'C', section: 'pre2' },
  { bar: 46, chord: 'Dm', section: 'pre2' },
  { bar: 47, chord: 'A7', section: 'preBuild2' },
  // 최고속 파이널 유로비트 코러스 1 (마디 48~55, 192~224박)
  { bar: 48, chord: 'Dm', section: 'finalChorus1' },
  { bar: 49, chord: 'Bb', section: 'finalChorus1' },
  { bar: 50, chord: 'C', section: 'finalChorus1' },
  { bar: 51, chord: 'F', section: 'finalChorus1' },
  { bar: 52, chord: 'Gm', section: 'finalChorus1' },
  { bar: 53, chord: 'Dm', section: 'finalChorus1' },
  { bar: 54, chord: 'Bb', section: 'finalChorus1' },
  { bar: 55, chord: 'A7', section: 'finalChorus1' },
  // 최고속 파이널 유로비트 코러스 2 클라이맥스 (마디 56~59, 224~240박)
  { bar: 56, chord: 'Bb', section: 'finalChorus2' },
  { bar: 57, chord: 'C', section: 'finalChorus2' },
  { bar: 58, chord: 'Am', section: 'finalChorus2' },
  { bar: 59, chord: 'Dm', section: 'finalChorus2' },
  // 파이널 하이퍼 드롭 리프 (마디 60~61, 240~248박)
  { bar: 60, chord: 'Gm', section: 'drop' },
  { bar: 61, chord: 'A7', section: 'drop' },
  // 파이널 아웃트로 & 짜릿한 피니시 (마디 62~65, 248~264박)
  { bar: 62, chord: 'Bb', section: 'outro' },
  { bar: 63, chord: 'C', section: 'outro' },
  { bar: 64, chord: 'Dm', section: 'outro' },
  { bar: 65, chord: 'Dm', section: 'ending' },
];

// 드롭 및 섹션 전환 임팩트 드럼 마디
const IMPACT_BARS = new Set([0, 2, 4, 12, 16, 24, 28, 30, 32, 36, 44, 48, 56, 60, 65]);

// 유로비트 신스 브라스/리드 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 오프닝 신스 브라스 스탭 (0~8박)
  { beat: 0, duration: 0.5, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 0.5, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 2, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 4, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.3 },
  { beat: 5, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 6, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.32 },
  { beat: 6, duration: 1.5, note: 'C5', instrument: 'lead', gain: 0.26 },

  // 인트로 신스 리프 (8~16박)
  { beat: 8, duration: 0.5, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 8, duration: 0.5, note: 'D5', instrument: 'lead', gain: 0.26 },
  { beat: 8.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 9, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 9.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 10, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 10.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 11, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 11.5, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.28 },
  { beat: 12, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 12.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 13, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 13.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 14, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.32 },

  // 1절 A 파트 1 (16~32박)
  { beat: 16, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 17, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 17.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 18, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 19, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 19.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 20, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 21, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 21.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 22, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 24, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 25, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 25.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 26, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 27, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 27.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 28, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 29, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.32 },

  // 1절 A 파트 2 (32~48박)
  { beat: 32, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 32, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.26 },
  { beat: 33, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 33.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 34, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 34.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 35, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 36, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 37, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 37.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 40, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 40.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 41, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 41.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 42, duration: 0.8, note: 'C5', instrument: 'lead', gain: 0.3 },
  { beat: 43, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 43.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 44, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 45, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 46, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.34 },
  { beat: 46, duration: 1.5, note: 'C#5', instrument: 'lead', gain: 0.28 },

  // 1차 프리코러스 빌드업 (48~64박)
  { beat: 48, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 49, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 50, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 50.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 51, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 52, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 53, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 56, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 56, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 57, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 57.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 58, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 58.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 59, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 60, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.32 },
  { beat: 60.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 61, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 61.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 62, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 62, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.3 },

  // 1차 코러스 1 - 초고속 메인 후크 (64~96박)
  { beat: 64, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.36 },
  { beat: 64, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 65, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 65.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 66, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 66.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 67, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 67.5, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 68, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 68.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 69, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 70, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.34 },

  { beat: 72, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 72, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 73, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 73.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 74, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 74.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 75, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 75.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 76, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 77, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 78, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.36 },

  { beat: 80, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 80, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 81, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 81.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 82, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 82.5, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 83, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 83.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 84, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 84.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 85, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 86, duration: 1.5, note: 'D5', instrument: 'lead', gain: 0.34 },

  { beat: 88, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 88.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 89, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 89.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 90, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 91, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 92, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.34 },
  { beat: 93, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 94, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 94, duration: 1.5, note: 'C#6', instrument: 'lead', gain: 0.32 },

  // 1차 코러스 2 - 클라이맥스 질주 (96~112박)
  { beat: 96, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 96, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.32 },
  { beat: 97, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 97.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 98, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 98.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 99, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 99.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.36 },
  { beat: 100, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 100.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 101, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 102, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.34 },

  { beat: 104, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 104.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 105, duration: 0.8, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 106, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 106.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 107, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 108, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 108, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.3 },
  { beat: 109, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 110, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.38 },

  // 유로비트 베이스 브레이크 스탭 (112~120박)
  { beat: 112, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 112, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 113, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 114, duration: 1.5, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 116, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 117, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 118, duration: 1.5, note: 'C#5', instrument: 'lead', gain: 0.34 },

  // 아드레날린 폭발 신스 솔로 (120~128박)
  { beat: 120, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.34 },
  { beat: 120.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 121, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 121.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 122, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 122.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 123, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 124, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 124.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 125, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 125.5, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 126, duration: 1.5, note: 'D5', instrument: 'lead', gain: 0.34 },

  // 브레이크 드롭 리프 (128~144박)
  { beat: 128, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 128, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 129, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 130, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 131, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 132, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 133, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 133.5, duration: 0.45, note: 'D5', instrument: 'lead', gain: 0.32 },
  { beat: 134, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 136, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 137, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 138, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.32 },
  { beat: 139, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 140, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 141, duration: 0.8, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 142, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 142, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.3 },

  // 2절 고속 질주 변주 1 (144~160박)
  { beat: 144, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.32 },
  { beat: 145, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 146, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 147, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.3 },
  { beat: 148, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 149, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 149.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 150, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 152, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 153, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 154, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 155, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 156, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 157, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 158, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.34 },

  // 2절 고속 질주 변주 2 (160~176박)
  { beat: 160, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 160, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.28 },
  { beat: 161, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 162, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 162.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 163, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 164, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.32 },
  { beat: 165, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 168, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 169, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 169.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 170, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.32 },
  { beat: 171, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 172, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 173, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 174, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.36 },
  { beat: 174, duration: 1.5, note: 'C#5', instrument: 'lead', gain: 0.3 },

  // 2차 빌드업 (176~192박)
  { beat: 176, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 177, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 178, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 179, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 180, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 181, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 182, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 184, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.36 },
  { beat: 184, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 185, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 186, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 187, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 188, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.34 },
  { beat: 188.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 189, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 189.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 190, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.38 },
  { beat: 190, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.32 },

  // 최고속 파이널 유로비트 코러스 1 (192~224박)
  { beat: 192, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 192, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 193, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.34 },
  { beat: 193.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.36 },
  { beat: 194, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 195, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 196, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 196.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 197, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 198, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.36 },

  { beat: 200, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.38 },
  { beat: 200, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 201, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 201.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 202, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 203, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.32 },
  { beat: 204, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 205, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 206, duration: 1.5, note: 'C6', instrument: 'lead', gain: 0.38 },

  { beat: 208, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.38 },
  { beat: 208, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.32 },
  { beat: 209, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 209.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 210, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 211, duration: 0.8, note: 'D5', instrument: 'lead', gain: 0.32 },
  { beat: 212, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 212.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 213, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 214, duration: 1.5, note: 'D5', instrument: 'lead', gain: 0.36 },

  { beat: 216, duration: 0.45, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 216.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 217, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 218, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 219, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 220, duration: 0.8, note: 'E5', instrument: 'lead', gain: 0.36 },
  { beat: 221, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.36 },
  { beat: 222, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.38 },
  { beat: 222, duration: 1.5, note: 'C#6', instrument: 'lead', gain: 0.34 },

  // 최고속 파이널 유로비트 코러스 2 - 클라이맥스 질주 (224~240박)
  { beat: 224, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.4 },
  { beat: 224, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 225, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 225.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 226, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 226.5, duration: 0.45, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 227, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 227.5, duration: 0.45, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 228, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 228.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 229, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.36 },
  { beat: 230, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.36 },

  { beat: 232, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 232.5, duration: 0.45, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 233, duration: 0.8, note: 'B5', instrument: 'lead', gain: 0.36 },
  { beat: 234, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 234.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 235, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 236, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.4 },
  { beat: 236, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.32 },
  { beat: 237, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 238, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.4 },

  // 파이널 하이퍼 드롭 리프 (240~248박)
  { beat: 240, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.36 },
  { beat: 241, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 241.5, duration: 0.45, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 242, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 243, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 244, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 245, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 246, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.36 },

  // 파이널 아웃트로 & 짜릿한 피니시 (248~264박)
  { beat: 248, duration: 0.8, note: 'F5', instrument: 'lead', gain: 0.34 },
  { beat: 249, duration: 0.8, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 250, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 252, duration: 0.8, note: 'G5', instrument: 'lead', gain: 0.34 },
  { beat: 253, duration: 0.8, note: 'C6', instrument: 'lead', gain: 0.36 },
  { beat: 254, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.38 },
  { beat: 256, duration: 0.8, note: 'D6', instrument: 'lead', gain: 0.38 },
  { beat: 257, duration: 0.8, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 258, duration: 1.5, note: 'F5', instrument: 'lead', gain: 0.36 },
  { beat: 260, duration: 2.5, note: 'D6', instrument: 'lead', gain: 0.4 },
  { beat: 260, duration: 2.5, note: 'D5', instrument: 'lead', gain: 0.34 },
];

// 반주(스트링 패드, 옥타브 베이스, 아르페지오 플럭, 유로비트 드럼) 및 미매핑 장식 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntroOpen = item.section === 'introOpen';
    const isIntroRiff = item.section === 'introRiff';
    const isBreakBass = item.section === 'breakBass';
    const isBreakSynth = item.section === 'breakSynth';
    const isBreakFill = item.section === 'breakFill';
    const isPreBuild = item.section === 'preBuild' || item.section === 'preBuild2';
    const isChorus = item.section === 'chorus1'
      || item.section === 'chorus2'
      || item.section === 'finalChorus1'
      || item.section === 'finalChorus2';
    const isDrop = item.section === 'drop' || item.section === 'breakDrop' || isBreakFill;
    const isEnding = item.section === 'ending';

    // 화려한 유로비트 신스 스트링 패드
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.9,
        note: padNote,
        instrument: 'strings',
        gain: isChorus || isDrop ? 0.13 : (isBreakBass ? 0.07 : 0.09),
      });
    }

    // 유로비트 특유의 8분음표 옥타브 질주 베이스
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bassLow,
        instrument: 'bass',
        gain: 0.36,
      });
    } else if (isIntroOpen) {
      events.push({
        beat: startBeat,
        duration: 1.6,
        note: chord.bassLow,
        instrument: 'bass',
        gain: 0.3,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.6,
        note: chord.bassHigh,
        instrument: 'bass',
        gain: 0.28,
      });
    } else {
      for (let step = 0; step < 8; step += 1) {
        const isHigh = step % 2 === 1;
        const bassGain = isBreakBass
          ? (isHigh ? 0.32 : 0.38)
          : (isChorus || isDrop || isBreakSynth ? (isHigh ? 0.3 : 0.36) : (isHigh ? 0.25 : 0.3));
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.42,
          note: isHigh ? chord.bassHigh : chord.bassLow,
          instrument: 'bass',
          gain: bassGain,
        });
      }
    }

    // 고속 신스 아르페지오 (pluck)
    if (!isEnding) {
      const fullArp = isIntroRiff
        || isBreakSynth
        || isChorus
        || isDrop
        || item.section === 'verse2B'
        || item.section === 'outro';
      if (fullArp) {
        for (let step = 0; step < 8; step += 1) {
          events.push({
            beat: startBeat + step * 0.5,
            duration: 0.35,
            note: chord.arp[step % chord.arp.length],
            instrument: 'pluck',
            gain: isChorus || isDrop || isBreakSynth ? 0.17 : 0.13,
          });
        }
      } else {
        // 인트로 오프닝·벌스·베이스 브레이크에서는 경쾌한 오프비트 아르페지오
        for (let step = 0; step < 4; step += 1) {
          events.push({
            beat: startBeat + step + 0.5,
            duration: 0.35,
            note: chord.arp[step % chord.arp.length],
            instrument: 'pluck',
            gain: 0.12,
          });
        }
      }
    }

    // 섹션 전환 및 드롭 임팩트 드럼
    if (IMPACT_BARS.has(item.bar)) {
      events.push({
        beat: startBeat,
        duration: 0.45,
        note: null,
        instrument: 'drum',
        gain: isChorus || isDrop || isEnding ? 0.48 : 0.36,
      });
    }

    // 엔딩은 킥 1타로 깔끔하게 마무리
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.54 });
      continue;
    }

    // 초고속 4비트 펀치 킥 (마디 0과 베이스 브레이크는 2박 간격, 그 외 전 구간 4비트)
    if (item.bar === 0 || isBreakBass) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
    } else {
      for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
        events.push({
          beat: startBeat + beatOffset,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isChorus || isDrop || isBreakSynth ? 0.58 : 0.5,
        });
      }
    }

    // 스네어 (프리코러스 빌드업은 8분음표 롤, 브레이크 필은 후반 4스텝 필, 그 외 2·4박 강타)
    if (isPreBuild) {
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.16,
          note: null,
          instrument: 'snare',
          gain: 0.22 + step * 0.025,
        });
      }
    } else if (isBreakFill) {
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.34 });
      for (let step = 4; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.16,
          note: null,
          instrument: 'snare',
          gain: 0.26 + (step - 4) * 0.03,
        });
      }
    } else if (!isIntroOpen && !isBreakBass) {
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.34 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.36 });
    }

    // 유로비트 오프비트 하이햇 (코러스·드롭·신스 솔로는 8분음표 질주)
    if (isChorus || isDrop || isBreakSynth) {
      for (let step = 0; step < 8; step += 1) {
        const isOffbeat = step % 2 === 1;
        events.push({
          beat: startBeat + step * 0.5,
          duration: isOffbeat ? 0.1 : 0.06,
          note: null,
          instrument: 'hat',
          gain: isOffbeat ? 0.18 : 0.09,
        });
      }
    } else {
      for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
        events.push({
          beat: startBeat + beatOffset + 0.5,
          duration: 0.1,
          note: null,
          instrument: 'hat',
          gain: isIntroOpen || isBreakBass ? 0.12 : 0.16,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 313개 노트, 동시타 26회, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 오프닝 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 3 },
  { beat: 6, lane: 0, length: 1.5 },
  { beat: 6, lane: 3, length: 1.5 },

  // 인트로 신스 리프 질주 (8~16박)
  { beat: 8, lane: 1 },
  { beat: 8, lane: 2 },
  { beat: 8.5, lane: 0 },
  { beat: 9, lane: 1 },
  { beat: 9.5, lane: 2 },
  { beat: 10, lane: 3 },
  { beat: 10.5, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 11.5, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 12.5, lane: 2 },
  { beat: 13, lane: 3 },
  { beat: 13.5, lane: 2 },
  { beat: 14, lane: 0, length: 1.5 },

  // 1절 A 파트 1 (16~32박)
  { beat: 16, lane: 0 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 3 },
  { beat: 19, lane: 2 },
  { beat: 19.5, lane: 1 },
  { beat: 20, lane: 0 },
  { beat: 21, lane: 1 },
  { beat: 21.5, lane: 2 },
  { beat: 22, lane: 3, length: 1.5 },
  { beat: 24, lane: 3 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 1 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 27.5, lane: 2 },
  { beat: 28, lane: 3 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 1, length: 1.5 },

  // 1절 A 파트 2 (32~48박)
  { beat: 32, lane: 0 },
  { beat: 32, lane: 3 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 1 },
  { beat: 34, lane: 0 },
  { beat: 34.5, lane: 1 },
  { beat: 35, lane: 2 },
  { beat: 36, lane: 3 },
  { beat: 37, lane: 2 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 0, length: 1.5 },
  { beat: 40, lane: 2 },
  { beat: 40.5, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 0 },
  { beat: 43, lane: 1 },
  { beat: 43.5, lane: 2 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 1, length: 1.5 },
  { beat: 46, lane: 2, length: 1.5 },

  // 1차 프리코러스 빌드업 (48~64박)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 3 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 3, length: 1.5 },
  { beat: 56, lane: 0 },
  { beat: 56, lane: 2 },
  { beat: 57, lane: 1 },
  { beat: 57.5, lane: 2 },
  { beat: 58, lane: 3 },
  { beat: 58.5, lane: 2 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 60.5, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 0, length: 1.5 },
  { beat: 62, lane: 3, length: 1.5 },

  // 1차 코러스 1 - 메인 후크 (64~96박)
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 1 },
  { beat: 67.5, lane: 0 },
  { beat: 68, lane: 1 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 3 },
  { beat: 70, lane: 2, length: 1.5 },

  { beat: 72, lane: 1 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 0 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 2 },
  { beat: 74.5, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 75.5, lane: 1 },
  { beat: 76, lane: 0 },
  { beat: 77, lane: 1 },
  { beat: 78, lane: 3, length: 1.5 },

  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81, lane: 3 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 1 },
  { beat: 82.5, lane: 0 },
  { beat: 83, lane: 1 },
  { beat: 83.5, lane: 2 },
  { beat: 84, lane: 3 },
  { beat: 84.5, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 86, lane: 0, length: 1.5 },

  { beat: 88, lane: 1 },
  { beat: 88.5, lane: 2 },
  { beat: 89, lane: 3 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 1 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 2 },
  { beat: 93, lane: 1 },
  { beat: 94, lane: 1, length: 1.5 },
  { beat: 94, lane: 3, length: 1.5 },

  // 1차 코러스 2 - 클라이맥스 질주 (96~112박)
  { beat: 96, lane: 0 },
  { beat: 96, lane: 3 },
  { beat: 97, lane: 2 },
  { beat: 97.5, lane: 1 },
  { beat: 98, lane: 0 },
  { beat: 98.5, lane: 1 },
  { beat: 99, lane: 2 },
  { beat: 99.5, lane: 3 },
  { beat: 100, lane: 2 },
  { beat: 100.5, lane: 1 },
  { beat: 101, lane: 0 },
  { beat: 102, lane: 1, length: 1.5 },

  { beat: 104, lane: 2 },
  { beat: 104.5, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 1 },
  { beat: 106.5, lane: 0 },
  { beat: 107, lane: 1 },
  { beat: 108, lane: 1 },
  { beat: 108, lane: 2 },
  { beat: 109, lane: 0 },
  { beat: 110, lane: 3, length: 1.5 },

  // 유로비트 베이스 브레이크 스탭 (112~120박)
  { beat: 112, lane: 0 },
  { beat: 112, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 1, length: 1.5 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 3, length: 1.5 },

  // 아드레날린 폭발 신스 솔로 (120~128박)
  { beat: 120, lane: 0 },
  { beat: 120.5, lane: 1 },
  { beat: 121, lane: 2 },
  { beat: 121.5, lane: 3 },
  { beat: 122, lane: 2 },
  { beat: 122.5, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 3 },
  { beat: 124.5, lane: 2 },
  { beat: 125, lane: 1 },
  { beat: 125.5, lane: 0 },
  { beat: 126, lane: 1, length: 1.5 },

  // 브레이크 드롭 리프 (128~144박)
  { beat: 128, lane: 0 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 2 },
  { beat: 130, lane: 1 },
  { beat: 131, lane: 0 },
  { beat: 132, lane: 2 },
  { beat: 133, lane: 1 },
  { beat: 133.5, lane: 0 },
  { beat: 134, lane: 2, length: 1.5 },
  { beat: 136, lane: 3 },
  { beat: 137, lane: 2 },
  { beat: 138, lane: 1 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 3 },
  { beat: 142, lane: 0, length: 1.5 },
  { beat: 142, lane: 3, length: 1.5 },

  // 2절 고속 질주 변주 1 (144~160박)
  { beat: 144, lane: 0 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 3 },
  { beat: 147, lane: 1 },
  { beat: 148, lane: 0 },
  { beat: 149, lane: 1 },
  { beat: 149.5, lane: 2 },
  { beat: 150, lane: 3, length: 1.5 },
  { beat: 152, lane: 2 },
  { beat: 153, lane: 3 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 0 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 158, lane: 0, length: 1.5 },

  // 2절 고속 질주 변주 2 (160~176박)
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 0 },
  { beat: 162, lane: 2 },
  { beat: 162.5, lane: 3 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 0 },
  { beat: 166, lane: 3, length: 1.5 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 1 },
  { beat: 169.5, lane: 0 },
  { beat: 170, lane: 1 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 3 },
  { beat: 173, lane: 2 },
  { beat: 174, lane: 0, length: 1.5 },
  { beat: 174, lane: 3, length: 1.5 },

  // 2차 빌드업 (176~192박)
  { beat: 176, lane: 0 },
  { beat: 177, lane: 1 },
  { beat: 178, lane: 3 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 1 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 3, length: 1.5 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 186, lane: 0 },
  { beat: 187, lane: 1 },
  { beat: 188, lane: 0 },
  { beat: 188.5, lane: 1 },
  { beat: 189, lane: 2 },
  { beat: 189.5, lane: 3 },
  { beat: 190, lane: 1, length: 1.5 },
  { beat: 190, lane: 2, length: 1.5 },

  // 최고속 파이널 유로비트 코러스 1 (192~224박)
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 193, lane: 2 },
  { beat: 193.5, lane: 3 },
  { beat: 194, lane: 2 },
  { beat: 195, lane: 0 },
  { beat: 196, lane: 1 },
  { beat: 196.5, lane: 2 },
  { beat: 197, lane: 3 },
  { beat: 198, lane: 2, length: 1.5 },

  { beat: 200, lane: 1 },
  { beat: 200, lane: 2 },
  { beat: 201, lane: 0 },
  { beat: 201.5, lane: 1 },
  { beat: 202, lane: 2 },
  { beat: 203, lane: 3 },
  { beat: 204, lane: 1 },
  { beat: 205, lane: 2 },
  { beat: 206, lane: 3, length: 1.5 },

  { beat: 208, lane: 0 },
  { beat: 208, lane: 2 },
  { beat: 209, lane: 3 },
  { beat: 209.5, lane: 2 },
  { beat: 210, lane: 1 },
  { beat: 211, lane: 0 },
  { beat: 212, lane: 2 },
  { beat: 212.5, lane: 3 },
  { beat: 213, lane: 2 },
  { beat: 214, lane: 0, length: 1.5 },

  { beat: 216, lane: 1 },
  { beat: 216.5, lane: 2 },
  { beat: 217, lane: 3 },
  { beat: 218, lane: 1 },
  { beat: 219, lane: 0 },
  { beat: 220, lane: 1 },
  { beat: 221, lane: 2 },
  { beat: 222, lane: 0, length: 1.5 },
  { beat: 222, lane: 3, length: 1.5 },

  // 최고속 파이널 유로비트 코러스 2 - 클라이맥스 질주 (224~240박)
  { beat: 224, lane: 0 },
  { beat: 224, lane: 3 },
  { beat: 225, lane: 2 },
  { beat: 225.5, lane: 1 },
  { beat: 226, lane: 0 },
  { beat: 226.5, lane: 1 },
  { beat: 227, lane: 2 },
  { beat: 227.5, lane: 3 },
  { beat: 228, lane: 2 },
  { beat: 228.5, lane: 1 },
  { beat: 229, lane: 0 },
  { beat: 230, lane: 1, length: 1.5 },

  { beat: 232, lane: 2 },
  { beat: 232.5, lane: 3 },
  { beat: 233, lane: 2 },
  { beat: 234, lane: 1 },
  { beat: 234.5, lane: 0 },
  { beat: 235, lane: 1 },
  { beat: 236, lane: 1 },
  { beat: 236, lane: 2 },
  { beat: 237, lane: 0 },
  { beat: 238, lane: 3, length: 1.5 },

  // 파이널 하이퍼 드롭 리프 (240~248박)
  { beat: 240, lane: 0 },
  { beat: 241, lane: 1 },
  { beat: 241.5, lane: 2 },
  { beat: 242, lane: 3 },
  { beat: 243, lane: 2 },
  { beat: 244, lane: 1 },
  { beat: 245, lane: 0 },
  { beat: 246, lane: 2, length: 1.5 },

  // 파이널 아웃트로 & 짜릿한 피니시 (248~264박)
  { beat: 248, lane: 3 },
  { beat: 249, lane: 2 },
  { beat: 250, lane: 1, length: 1.5 },
  { beat: 252, lane: 0 },
  { beat: 253, lane: 1 },
  { beat: 254, lane: 2, length: 1.5 },
  { beat: 256, lane: 3 },
  { beat: 257, lane: 2 },
  { beat: 258, lane: 1, length: 1.5 },
  { beat: 260, lane: 0, length: 2.5 },
  { beat: 260, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chord = CHORDS[progressionItem.chord];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  // 5음 -> 3음 -> 옥타브 -> 근음 순으로 메인 음과 겹치지 않는 코드톤 선택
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
        gain: Math.min(0.42, (ev.gain || 0.32) * 1.25),
      };
    } else if (candidates.length > 0) {
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 마디 코드 화음 배정
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.32) * 1.15),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : 0.5,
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

export const hyperEurobeat = {
  id: 'hyper-eurobeat',
  title: '하이퍼 유로비트',
  subtitle: 'Hyper Eurobeat',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '어려움',
  level: 5,
  durationSec: DURATION_SEC,
  accentColor: '#fcd34d',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
