// 파스텔 오버드라이브 - 퓨처 베이스 & 하이퍼 EDM 풀버전 오리지널 곡 및 4키 어려움 채보

const BPM = 148;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'lead';

// 코드 진행별 구성음 정의 (E 메이저 / C# 마이너 계열)
const CHORDS = {
  Amaj7: {
    bass: 'A1',
    bassHigh: 'A2',
    pad: ['A3', 'C#4', 'E4', 'G#4'],
    arp: ['A4', 'C#5', 'E5', 'G#5'],
  },
  B6: {
    bass: 'B1',
    bassHigh: 'B2',
    pad: ['B3', 'D#4', 'F#4', 'G#4'],
    arp: ['B4', 'D#5', 'F#5', 'G#5'],
  },
  B7: {
    bass: 'B1',
    bassHigh: 'B2',
    pad: ['B3', 'D#4', 'F#4', 'A4'],
    arp: ['B4', 'D#5', 'F#5', 'A5'],
  },
  'C#m7': {
    bass: 'C#2',
    bassHigh: 'C#3',
    pad: ['C#3', 'E3', 'G#3', 'B3'],
    arp: ['C#5', 'E5', 'G#5', 'B5'],
  },
  'G#m7': {
    bass: 'G#1',
    bassHigh: 'G#2',
    pad: ['G#3', 'B3', 'D#4', 'F#4'],
    arp: ['G#4', 'B4', 'D#5', 'F#5'],
  },
  'F#m7': {
    bass: 'F#1',
    bassHigh: 'F#2',
    pad: ['F#3', 'A3', 'C#4', 'E4'],
    arp: ['F#4', 'A4', 'C#5', 'E5'],
  },
  Emaj7: {
    bass: 'E2',
    bassHigh: 'E3',
    pad: ['E3', 'G#3', 'B3', 'D#4'],
    arp: ['E4', 'G#4', 'B4', 'D#5'],
  },
};

// 마디별 코드 진행 (총 63마디 = 252박, 약 102.2초 + 여운 = 104초)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Amaj7', section: 'intro' },
  { bar: 1, chord: 'B6', section: 'intro' },
  { bar: 2, chord: 'C#m7', section: 'intro' },
  { bar: 3, chord: 'G#m7', section: 'intro' },

  // 벌스 1 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Amaj7', section: 'verse' },
  { bar: 5, chord: 'B6', section: 'verse' },
  { bar: 6, chord: 'G#m7', section: 'verse' },
  { bar: 7, chord: 'C#m7', section: 'verse' },

  // 벌스 2 (마디 8~11, 32~48박)
  { bar: 8, chord: 'F#m7', section: 'verse' },
  { bar: 9, chord: 'B7', section: 'verse' },
  { bar: 10, chord: 'Emaj7', section: 'verse' },
  { bar: 11, chord: 'C#m7', section: 'verse' },

  // 1차 빌드업 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Amaj7', section: 'buildup' },
  { bar: 13, chord: 'B6', section: 'buildup' },
  { bar: 14, chord: 'C#m7', section: 'buildup' },
  { bar: 15, chord: 'B7', section: 'buildup' },

  // 드롭 1 (마디 16~23, 64~96박)
  { bar: 16, chord: 'Amaj7', section: 'drop1' },
  { bar: 17, chord: 'B6', section: 'drop1' },
  { bar: 18, chord: 'G#m7', section: 'drop1' },
  { bar: 19, chord: 'C#m7', section: 'drop1' },
  { bar: 20, chord: 'F#m7', section: 'drop1' },
  { bar: 21, chord: 'B7', section: 'drop1' },
  { bar: 22, chord: 'Emaj7', section: 'drop1' },
  { bar: 23, chord: 'B6', section: 'drop1' },

  // 드롭 2 하이퍼 클라이맥스 (마디 24~29, 96~120박)
  { bar: 24, chord: 'Amaj7', section: 'drop2' },
  { bar: 25, chord: 'B6', section: 'drop2' },
  { bar: 26, chord: 'G#m7', section: 'drop2' },
  { bar: 27, chord: 'C#m7', section: 'drop2' },
  { bar: 28, chord: 'F#m7', section: 'drop2' },
  { bar: 29, chord: 'B7', section: 'drop2' },

  // 몽환적인 퓨처 베이스 브레이크다운 간주 (마디 30~37, 120~152박)
  { bar: 30, chord: 'Amaj7', section: 'breakdown' },
  { bar: 31, chord: 'B6', section: 'breakdown' },
  { bar: 32, chord: 'G#m7', section: 'breakdown' },
  { bar: 33, chord: 'C#m7', section: 'breakdown' },
  { bar: 34, chord: 'F#m7', section: 'breakdown' },
  { bar: 35, chord: 'B7', section: 'breakdown' },
  { bar: 36, chord: 'Emaj7', section: 'breakdown' },
  { bar: 37, chord: 'B6', section: 'breakdown' },

  // 2절 에너지 변주 (마디 38~43, 152~176박)
  { bar: 38, chord: 'Amaj7', section: 'verse2' },
  { bar: 39, chord: 'B6', section: 'verse2' },
  { bar: 40, chord: 'C#m7', section: 'verse2' },
  { bar: 41, chord: 'G#m7', section: 'verse2' },
  { bar: 42, chord: 'F#m7', section: 'verse2' },
  { bar: 43, chord: 'B7', section: 'verse2' },

  // 2차 빌드업 - 16분 스네어 폭풍 (마디 44~47, 176~192박)
  { bar: 44, chord: 'Amaj7', section: 'buildup2' },
  { bar: 45, chord: 'B6', section: 'buildup2' },
  { bar: 46, chord: 'C#m7', section: 'buildup2' },
  { bar: 47, chord: 'B7', section: 'buildup2' },

  // 파이널 오버드라이브 드롭 1 (마디 48~53, 192~216박)
  { bar: 48, chord: 'Amaj7', section: 'finalDrop1' },
  { bar: 49, chord: 'B6', section: 'finalDrop1' },
  { bar: 50, chord: 'G#m7', section: 'finalDrop1' },
  { bar: 51, chord: 'C#m7', section: 'finalDrop1' },
  { bar: 52, chord: 'F#m7', section: 'finalDrop1' },
  { bar: 53, chord: 'B7', section: 'finalDrop1' },

  // 파이널 오버드라이브 드롭 2 (마디 54~59, 216~240박)
  { bar: 54, chord: 'Amaj7', section: 'finalDrop2' },
  { bar: 55, chord: 'B6', section: 'finalDrop2' },
  { bar: 56, chord: 'G#m7', section: 'finalDrop2' },
  { bar: 57, chord: 'C#m7', section: 'finalDrop2' },
  { bar: 58, chord: 'F#m7', section: 'finalDrop2' },
  { bar: 59, chord: 'B7', section: 'finalDrop2' },

  // 화려한 피날레 및 엔딩 (마디 60~62, 240~252박)
  { bar: 60, chord: 'Amaj7', section: 'finale' },
  { bar: 61, chord: 'B6', section: 'finale' },
  { bar: 62, chord: 'Emaj7', section: 'ending' },
];

// 메인 신스 리드 / 하이 아르페지오 / 플럭 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 도입 아르페지오 (0~4박, 반주용)
  { beat: 0, duration: 0.45, note: 'A4', instrument: 'bell', gain: 0.2 },
  { beat: 0.5, duration: 0.45, note: 'C#5', instrument: 'bell', gain: 0.2 },
  { beat: 1, duration: 0.45, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 1.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.22 },
  { beat: 2, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.24 },
  { beat: 2.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.22 },
  { beat: 3, duration: 0.45, note: 'E5', instrument: 'bell', gain: 0.22 },
  { beat: 3.5, duration: 0.45, note: 'C#5', instrument: 'bell', gain: 0.2 },

  // 인트로 키음 워밍업 (4~16박)
  { beat: 4, duration: 0.45, note: 'B4', instrument: 'bell', gain: 0.24 },
  { beat: 4.5, duration: 0.45, note: 'D#5', instrument: 'bell', gain: 0.24 },
  { beat: 5, duration: 0.45, note: 'F#5', instrument: 'bell', gain: 0.26 },
  { beat: 5.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 8, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.26 },
  { beat: 8.5, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.26 },
  { beat: 9, duration: 0.45, note: 'C#5', instrument: 'pluck', gain: 0.26 },
  { beat: 9.5, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.26 },
  { beat: 10, duration: 0.9, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 11, duration: 0.9, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 12, duration: 0.45, note: 'F#5', instrument: 'bell', gain: 0.26 },
  { beat: 12.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.26 },
  { beat: 13, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 13.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.26 },
  { beat: 14, duration: 1.5, note: 'D#5', instrument: 'bell', gain: 0.28 },

  // 벌스 1 (16~32박) - 질주하는 플럭 & 리드 라인
  { beat: 16, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 16.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 17, duration: 0.45, note: 'A5', instrument: 'pluck', gain: 0.3 },
  { beat: 17.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 18, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 18.5, duration: 0.45, note: 'C#5', instrument: 'pluck', gain: 0.28 },
  { beat: 19, duration: 0.9, note: 'E5', instrument: 'pluck', gain: 0.3 },
  { beat: 20, duration: 0.45, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 20.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 21, duration: 0.45, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 21.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.3 },
  { beat: 24, duration: 0.45, note: 'D#5', instrument: 'pluck', gain: 0.28 },
  { beat: 24.5, duration: 0.45, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 25, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.3 },
  { beat: 25.5, duration: 0.45, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 26, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 26.5, duration: 0.45, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 27, duration: 0.9, note: 'D#5', instrument: 'pluck', gain: 0.28 },
  { beat: 28, duration: 1.5, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 29, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.26 },
  { beat: 29.5, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 30, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 30.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 31, duration: 0.9, note: 'G#5', instrument: 'lead', gain: 0.3 },

  // 벌스 2 (32~48박) - 상승감과 리듬 변주
  { beat: 32, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 32.5, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.28 },
  { beat: 33, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 33.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 34, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.3 },
  { beat: 34.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 35, duration: 0.9, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 36, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 36.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 37, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.28 },
  { beat: 37.5, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 38, duration: 1.5, note: 'D#5', instrument: 'lead', gain: 0.3 },
  { beat: 40, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 40.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 41, duration: 0.45, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 41.5, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.3 },
  { beat: 42, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 43, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.26 },
  { beat: 44, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 44.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 45, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.28 },
  { beat: 45.5, duration: 0.45, note: 'E5', instrument: 'lead', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'G#5', instrument: 'lead', gain: 0.3 },

  // 1차 빌드업 (48~64박) - 점진적 가속 + 16분음표 포인트 계단
  { beat: 48, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 48.5, duration: 0.45, note: 'E5', instrument: 'bell', gain: 0.26 },
  { beat: 49, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 49.5, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.3 },
  { beat: 50, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 50.5, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 51, duration: 0.9, note: 'G#5', instrument: 'bell', gain: 0.3 },
  { beat: 52, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 52.5, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 53, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 53.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 54, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 54.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 55, duration: 0.9, note: 'G#5', instrument: 'lead', gain: 0.3 },
  { beat: 56, duration: 0.24, note: 'C#5', instrument: 'lead', gain: 0.3 },
  { beat: 56.25, duration: 0.24, note: 'E5', instrument: 'lead', gain: 0.3 },
  { beat: 56.5, duration: 0.24, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 56.75, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 57, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 57.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 58, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 58.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 59, duration: 0.9, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 60, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 60.25, duration: 0.24, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 60.5, duration: 0.24, note: 'D#6', instrument: 'bell', gain: 0.34 },
  { beat: 60.75, duration: 0.24, note: 'E6', instrument: 'bell', gain: 0.34 },
  { beat: 61, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 61.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 62, duration: 1.0, note: 'B5', instrument: 'lead', gain: 0.36 },
  { beat: 62, duration: 1.0, note: 'F#5', instrument: 'bell', gain: 0.3 },

  // 드롭 1 (64~96박) - 폭발적인 퓨처 베이스 슈퍼 리드 후크
  { beat: 64, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 64, duration: 0.65, note: 'A5', instrument: 'pluck', gain: 0.3 },
  { beat: 64.75, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 65, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 65.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 66, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 66.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 67, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 67.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 68, duration: 0.65, note: 'D#6', instrument: 'lead', gain: 0.36 },
  { beat: 68, duration: 0.65, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 69, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 69.25, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 69.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 70, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 71, duration: 0.45, note: 'F#5', instrument: 'bell', gain: 0.28 },
  { beat: 71.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.28 },

  { beat: 72, duration: 0.65, note: 'B5', instrument: 'lead', gain: 0.36 },
  { beat: 72, duration: 0.65, note: 'G#5', instrument: 'pluck', gain: 0.3 },
  { beat: 72.75, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 73, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 73.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 74, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 74.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 75, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 75.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 76, duration: 0.65, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 76, duration: 0.65, note: 'G#5', instrument: 'pluck', gain: 0.3 },
  { beat: 77, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 77.5, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 78, duration: 0.24, note: 'E5', instrument: 'bell', gain: 0.32 },
  { beat: 78.25, duration: 0.24, note: 'G#5', instrument: 'bell', gain: 0.32 },
  { beat: 78.5, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 78.75, duration: 0.24, note: 'C#6', instrument: 'bell', gain: 0.34 },
  { beat: 79, duration: 0.9, note: 'E6', instrument: 'lead', gain: 0.34 },

  { beat: 80, duration: 0.65, note: 'A5', instrument: 'lead', gain: 0.36 },
  { beat: 80, duration: 0.65, note: 'F#5', instrument: 'pluck', gain: 0.3 },
  { beat: 81, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 81.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 82, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 82.5, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 83, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.32 },
  { beat: 83.5, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 84, duration: 0.65, note: 'B5', instrument: 'lead', gain: 0.36 },
  { beat: 84, duration: 0.65, note: 'D#5', instrument: 'pluck', gain: 0.3 },
  { beat: 85, duration: 0.24, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 85.25, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 85.5, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 85.75, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 86, duration: 1.5, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 87, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.3 },
  { beat: 88, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 88, duration: 0.65, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 89, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 89.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 90, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 90.5, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 91, duration: 0.9, note: 'E5', instrument: 'lead', gain: 0.32 },
  { beat: 92, duration: 0.45, note: 'F#5', instrument: 'lead', gain: 0.32 },
  { beat: 92.5, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 93, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 93.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 94, duration: 1.2, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 94, duration: 1.2, note: 'B5', instrument: 'bell', gain: 0.3 },

  // 드롭 2 하이퍼 클라이맥스 (96~120박) - 고음역 에너지 폭발 & 16분 트릴/계단
  { beat: 96, duration: 0.65, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 96, duration: 0.65, note: 'E6', instrument: 'bell', gain: 0.3 },
  { beat: 97, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 97.25, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 97.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 98, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 98.5, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 99, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 99.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 100, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 100, duration: 0.65, note: 'D#6', instrument: 'bell', gain: 0.3 },
  { beat: 101, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 101.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 102, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 102.25, duration: 0.24, note: 'D#6', instrument: 'bell', gain: 0.34 },
  { beat: 102.5, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.34 },
  { beat: 102.75, duration: 0.24, note: 'G#6', instrument: 'bell', gain: 0.36 },
  { beat: 103, duration: 0.9, note: 'F#6', instrument: 'lead', gain: 0.36 },

  { beat: 104, duration: 0.65, note: 'D#6', instrument: 'lead', gain: 0.36 },
  { beat: 104, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 105, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 105.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 106, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 106.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 107, duration: 0.45, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 107.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 108, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 109, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.3 },
  { beat: 109.5, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 110, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 110.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 111, duration: 0.9, note: 'G#6', instrument: 'lead', gain: 0.36 },

  { beat: 112, duration: 0.65, note: 'A6', instrument: 'lead', gain: 0.36 },
  { beat: 112, duration: 0.65, note: 'C#6', instrument: 'bell', gain: 0.3 },
  { beat: 113, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.34 },
  { beat: 113.25, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 113.5, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 113.75, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 114, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 114.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 115, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 115.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 116, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 116, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 117, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 117.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 118, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.34 },
  { beat: 118.25, duration: 0.24, note: 'E6', instrument: 'bell', gain: 0.34 },
  { beat: 118.5, duration: 0.24, note: 'D#6', instrument: 'bell', gain: 0.34 },
  { beat: 118.75, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 119, duration: 0.9, note: 'D#6', instrument: 'lead', gain: 0.36 },

  // 몽환적인 퓨처 베이스 브레이크다운 간주 (120~152박) - 영롱한 벨 & 일렉 피아노 서정적 멜로디
  { beat: 120, duration: 1.5, note: 'E6', instrument: 'bell', gain: 0.3 },
  { beat: 120.5, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.2 },
  { beat: 121.5, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.22 },
  { beat: 122, duration: 0.9, note: 'G#5', instrument: 'bell', gain: 0.28 },
  { beat: 123, duration: 0.9, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 124, duration: 1.5, note: 'F#5', instrument: 'bell', gain: 0.3 },
  { beat: 124.5, duration: 0.45, note: 'B4', instrument: 'bell', gain: 0.2 },
  { beat: 125.5, duration: 0.45, note: 'D#5', instrument: 'bell', gain: 0.22 },
  { beat: 126, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.28 },
  { beat: 126.5, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 127, duration: 0.9, note: 'D#6', instrument: 'bell', gain: 0.3 },

  { beat: 128, duration: 1.5, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 128.5, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.2 },
  { beat: 129.5, duration: 0.45, note: 'D#5', instrument: 'bell', gain: 0.22 },
  { beat: 130, duration: 0.9, note: 'G#5', instrument: 'bell', gain: 0.28 },
  { beat: 131, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.28 },
  { beat: 132, duration: 1.5, note: 'E5', instrument: 'bell', gain: 0.3 },
  { beat: 133, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.22 },
  { beat: 134, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.28 },
  { beat: 134.5, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.28 },
  { beat: 135, duration: 0.9, note: 'E6', instrument: 'bell', gain: 0.3 },

  // 브레이크다운 후반 (136~152박) - 리듬이 서서히 깨어나는 몽환적 상승
  { beat: 136, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 136.5, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.28 },
  { beat: 137, duration: 0.9, note: 'E6', instrument: 'bell', gain: 0.3 },
  { beat: 138, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.28 },
  { beat: 138.5, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 139, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.28 },
  { beat: 140, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 140.5, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.28 },
  { beat: 141, duration: 0.9, note: 'F#5', instrument: 'bell', gain: 0.28 },
  { beat: 142, duration: 1.5, note: 'D#5', instrument: 'bell', gain: 0.3 },
  { beat: 144, duration: 0.45, note: 'E5', instrument: 'pluck', gain: 0.28 },
  { beat: 144.5, duration: 0.45, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 145, duration: 0.45, note: 'B5', instrument: 'pluck', gain: 0.3 },
  { beat: 145.5, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.3 },
  { beat: 146, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 148, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.3 },
  { beat: 148.5, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.3 },
  { beat: 149, duration: 0.45, note: 'G#5', instrument: 'bell', gain: 0.3 },
  { beat: 149.5, duration: 0.45, note: 'F#5', instrument: 'bell', gain: 0.3 },
  { beat: 150, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.32 },

  // 2절 에너지 변주 (152~176박) - 날카로운 리드 변주 + 16분 포인트
  { beat: 152, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 152, duration: 0.65, note: 'A5', instrument: 'pluck', gain: 0.28 },
  { beat: 153, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 153.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 154, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.34 },
  { beat: 154.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 155, duration: 0.9, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 156, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 156.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 157, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 157.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 158, duration: 1.5, note: 'G#5', instrument: 'lead', gain: 0.32 },

  { beat: 160, duration: 0.65, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 160, duration: 0.65, note: 'G#5', instrument: 'pluck', gain: 0.28 },
  { beat: 161, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 161.25, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 161.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 162, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 162.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 163, duration: 0.9, note: 'G#5', instrument: 'lead', gain: 0.32 },
  { beat: 164, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 164.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 165, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 165.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 166, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 166.25, duration: 0.24, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 166.5, duration: 0.24, note: 'D#6', instrument: 'bell', gain: 0.34 },
  { beat: 166.75, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.34 },
  { beat: 167, duration: 0.9, note: 'D#6', instrument: 'lead', gain: 0.34 },

  { beat: 168, duration: 0.65, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 168, duration: 0.65, note: 'F#5', instrument: 'pluck', gain: 0.28 },
  { beat: 169, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 169.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 170, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 170.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 171, duration: 0.9, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 172, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 172.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 173, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 173.5, duration: 0.45, note: 'A6', instrument: 'bell', gain: 0.34 },
  { beat: 174, duration: 1.5, note: 'F#6', instrument: 'lead', gain: 0.36 },

  // 2차 빌드업 - 16분 스네어 폭풍 (176~192박)
  { beat: 176, duration: 0.45, note: 'A5', instrument: 'bell', gain: 0.3 },
  { beat: 176.5, duration: 0.45, note: 'C#6', instrument: 'bell', gain: 0.3 },
  { beat: 177, duration: 0.45, note: 'E6', instrument: 'bell', gain: 0.32 },
  { beat: 177.5, duration: 0.45, note: 'G#6', instrument: 'bell', gain: 0.32 },
  { beat: 178, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 178.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 179, duration: 0.9, note: 'E6', instrument: 'lead', gain: 0.34 },

  { beat: 180, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.32 },
  { beat: 180.25, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.32 },
  { beat: 180.5, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 180.75, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.34 },
  { beat: 181, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 182, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 182.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 183, duration: 0.9, note: 'G#6', instrument: 'lead', gain: 0.36 },

  { beat: 184, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 184.25, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 184.5, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 184.75, duration: 0.24, note: 'B6', instrument: 'lead', gain: 0.36 },
  { beat: 185, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.34 },
  { beat: 186, duration: 0.24, note: 'E6', instrument: 'bell', gain: 0.34 },
  { beat: 186.25, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.34 },
  { beat: 186.5, duration: 0.24, note: 'G#6', instrument: 'bell', gain: 0.36 },
  { beat: 186.75, duration: 0.24, note: 'A6', instrument: 'bell', gain: 0.36 },
  { beat: 187, duration: 0.9, note: 'G#6', instrument: 'lead', gain: 0.36 },

  { beat: 188, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 188.25, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 188.5, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 188.75, duration: 0.24, note: 'A6', instrument: 'lead', gain: 0.36 },
  { beat: 189, duration: 0.45, note: 'B6', instrument: 'lead', gain: 0.38 },
  { beat: 189.5, duration: 0.45, note: 'A6', instrument: 'lead', gain: 0.36 },
  { beat: 190, duration: 1.0, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 190, duration: 1.0, note: 'B5', instrument: 'bell', gain: 0.32 },

  // 파이널 오버드라이브 드롭 1 (192~216박) - 초대형 슈퍼소우 후크 + 고속 스트림
  { beat: 192, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.38 },
  { beat: 192, duration: 0.65, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 192.75, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 193, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 193.5, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 194, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 194.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 195, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 195.5, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 196, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 196, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 197, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 197.25, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 197.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 198, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 198.5, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 199, duration: 0.9, note: 'D#6', instrument: 'lead', gain: 0.36 },

  { beat: 200, duration: 0.65, note: 'D#6', instrument: 'lead', gain: 0.38 },
  { beat: 200, duration: 0.65, note: 'G#5', instrument: 'bell', gain: 0.32 },
  { beat: 200.75, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 201, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 201.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 202, duration: 0.45, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 202.5, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 203, duration: 0.9, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 204, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.38 },
  { beat: 204, duration: 0.65, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 205, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 205.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 206, duration: 0.24, note: 'C#6', instrument: 'bell', gain: 0.34 },
  { beat: 206.25, duration: 0.24, note: 'E6', instrument: 'bell', gain: 0.34 },
  { beat: 206.5, duration: 0.24, note: 'G#6', instrument: 'bell', gain: 0.36 },
  { beat: 206.75, duration: 0.24, note: 'B6', instrument: 'bell', gain: 0.36 },
  { beat: 207, duration: 0.9, note: 'G#6', instrument: 'lead', gain: 0.36 },

  { beat: 208, duration: 0.65, note: 'A6', instrument: 'lead', gain: 0.38 },
  { beat: 208, duration: 0.65, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 209, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 209.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 210, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 210.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 211, duration: 0.9, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 212, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 212, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 213, duration: 0.24, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 213.25, duration: 0.24, note: 'B5', instrument: 'lead', gain: 0.34 },
  { beat: 213.5, duration: 0.24, note: 'D#6', instrument: 'lead', gain: 0.36 },
  { beat: 213.75, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 214, duration: 1.2, note: 'A6', instrument: 'lead', gain: 0.38 },
  { beat: 214, duration: 1.2, note: 'D#6', instrument: 'bell', gain: 0.32 },

  // 파이널 오버드라이브 드롭 2 (216~240박) - 최고조 오버드라이브 클라이맥스
  { beat: 216, duration: 0.65, note: 'G#6', instrument: 'lead', gain: 0.38 },
  { beat: 216, duration: 0.65, note: 'E6', instrument: 'bell', gain: 0.32 },
  { beat: 217, duration: 0.24, note: 'A6', instrument: 'lead', gain: 0.36 },
  { beat: 217.25, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 217.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 218, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 218.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 219, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 219.5, duration: 0.45, note: 'A6', instrument: 'lead', gain: 0.38 },
  { beat: 220, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 220, duration: 0.65, note: 'D#6', instrument: 'bell', gain: 0.32 },
  { beat: 221, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.34 },
  { beat: 221.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 222, duration: 0.24, note: 'B5', instrument: 'bell', gain: 0.34 },
  { beat: 222.25, duration: 0.24, note: 'D#6', instrument: 'bell', gain: 0.36 },
  { beat: 222.5, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.36 },
  { beat: 222.75, duration: 0.24, note: 'G#6', instrument: 'bell', gain: 0.38 },
  { beat: 223, duration: 0.9, note: 'F#6', instrument: 'lead', gain: 0.38 },

  { beat: 224, duration: 0.65, note: 'D#6', instrument: 'lead', gain: 0.38 },
  { beat: 224, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 225, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 225.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 226, duration: 0.45, note: 'G#6', instrument: 'lead', gain: 0.38 },
  { beat: 226.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 227, duration: 0.9, note: 'D#6', instrument: 'lead', gain: 0.36 },
  { beat: 228, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.38 },
  { beat: 228, duration: 0.65, note: 'G#5', instrument: 'bell', gain: 0.32 },
  { beat: 229, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 229.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 230, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 230.25, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 230.5, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 230.75, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 231, duration: 0.9, note: 'G#6', instrument: 'lead', gain: 0.38 },

  { beat: 232, duration: 0.65, note: 'A6', instrument: 'lead', gain: 0.38 },
  { beat: 232, duration: 0.65, note: 'C#6', instrument: 'bell', gain: 0.32 },
  { beat: 233, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.36 },
  { beat: 233.25, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 233.5, duration: 0.24, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 233.75, duration: 0.24, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 234, duration: 0.45, note: 'A5', instrument: 'lead', gain: 0.34 },
  { beat: 234.5, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 235, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 235.5, duration: 0.45, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 236, duration: 0.65, note: 'F#6', instrument: 'lead', gain: 0.38 },
  { beat: 236, duration: 0.65, note: 'B5', instrument: 'bell', gain: 0.32 },
  { beat: 237, duration: 0.45, note: 'D#6', instrument: 'lead', gain: 0.36 },
  { beat: 237.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 238, duration: 0.24, note: 'F#6', instrument: 'bell', gain: 0.36 },
  { beat: 238.25, duration: 0.24, note: 'G#6', instrument: 'bell', gain: 0.36 },
  { beat: 238.5, duration: 0.24, note: 'A6', instrument: 'bell', gain: 0.38 },
  { beat: 238.75, duration: 0.24, note: 'B6', instrument: 'bell', gain: 0.38 },
  { beat: 239, duration: 0.9, note: 'A6', instrument: 'lead', gain: 0.38 },

  // 화려한 피날레 및 엔딩 (240~251박)
  { beat: 240, duration: 0.65, note: 'E6', instrument: 'lead', gain: 0.38 },
  { beat: 240, duration: 0.65, note: 'A5', instrument: 'bell', gain: 0.32 },
  { beat: 241, duration: 0.45, note: 'C#6', instrument: 'lead', gain: 0.36 },
  { beat: 241.5, duration: 0.45, note: 'E6', instrument: 'lead', gain: 0.36 },
  { beat: 242, duration: 1.5, note: 'G#6', instrument: 'lead', gain: 0.38 },
  { beat: 244, duration: 0.45, note: 'F#6', instrument: 'bell', gain: 0.36 },
  { beat: 244.5, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.36 },
  { beat: 245, duration: 0.45, note: 'B5', instrument: 'bell', gain: 0.36 },
  { beat: 245.5, duration: 0.45, note: 'D#6', instrument: 'bell', gain: 0.36 },
  { beat: 246, duration: 0.24, note: 'F#6', instrument: 'lead', gain: 0.36 },
  { beat: 246.25, duration: 0.24, note: 'G#6', instrument: 'lead', gain: 0.38 },
  { beat: 246.5, duration: 0.45, note: 'B6', instrument: 'lead', gain: 0.38 },
  { beat: 247, duration: 0.9, note: 'G#6', instrument: 'bell', gain: 0.38 },
  { beat: 248, duration: 3.5, note: 'E6', instrument: 'lead', gain: 0.4 },
  { beat: 248, duration: 3.5, note: 'G#5', instrument: 'bell', gain: 0.34 },
  // 엔딩 여운 장식음 (반주용)
  { beat: 249, duration: 2.5, note: 'B5', instrument: 'bell', gain: 0.22 },
  { beat: 249.5, duration: 2.0, note: 'E5', instrument: 'bell', gain: 0.2 },
  { beat: 250.5, duration: 1.5, note: 'G#6', instrument: 'bell', gain: 0.18 },
];

// 반주(포온더플로어 킥, EDM 서브/옥타브 베이스, 슈퍼소우 코드, 스네어 롤, 하이햇, 임팩트) 자동 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const section = item.section;
    const isIntro = section === 'intro';
    const isVerse = section === 'verse' || section === 'verse2';
    const isVerse2 = section === 'verse2';
    const isBuildup1 = section === 'buildup';
    const isBuildup2 = section === 'buildup2';
    const isBuildup = isBuildup1 || isBuildup2;
    const isBreakdown = section === 'breakdown';
    const isDrop1 = section === 'drop1' || section === 'finalDrop1';
    const isDrop2 = section === 'drop2' || section === 'finalDrop2';
    const isFinalDrop = section === 'finalDrop1' || section === 'finalDrop2';
    const isDrop = isDrop1 || isDrop2;
    const isFinale = section === 'finale';
    const isEnding = section === 'ending';

    // 엔딩 마디: 웅장한 코드 여운 + 임팩트
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.5, note: null, instrument: 'drum', gain: 0.56 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.56 });
      events.push({ beat: startBeat, duration: 3.8, note: chord.bass, instrument: 'bass', gain: 0.38 });
      for (const padNote of chord.pad) {
        events.push({ beat: startBeat, duration: 3.8, note: padNote, instrument: 'strings', gain: 0.15 });
        events.push({ beat: startBeat, duration: 3.5, note: padNote, instrument: 'epiano', gain: 0.11 });
      }
      continue;
    }

    // 브레이크다운 간주 (마디 30~37): 몽환적인 일렉 피아노 + 따뜻한 스트링 + 부드러운 서브 베이스
    if (isBreakdown) {
      if (item.bar === 30) {
        events.push({ beat: startBeat, duration: 0.5, note: null, instrument: 'drum', gain: 0.44 });
      }
      // 일렉 피아노 몽환 패드 & 스트링 스웰
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: 3.8,
          note: padNote,
          instrument: 'epiano',
          gain: 0.11,
        });
        events.push({
          beat: startBeat,
          duration: 3.8,
          note: padNote,
          instrument: 'strings',
          gain: item.bar >= 34 ? 0.11 : 0.08,
        });
      }
      // 부드러운 롱 서브 베이스
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: chord.bass,
        instrument: 'bass',
        gain: item.bar >= 34 ? 0.28 : 0.22,
      });
      // 후반부(마디 34~37)는 서서히 리듬이 살아나는 소프트 킥 & 여린 하이햇
      if (item.bar >= 34) {
        for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
          events.push({
            beat: startBeat + beatOffset,
            duration: 0.18,
            note: null,
            instrument: 'kick',
            gain: 0.36 + (item.bar - 34) * 0.03,
          });
        }
        for (let offset = 0.5; offset < 4; offset += 1) {
          events.push({
            beat: startBeat + offset,
            duration: 0.06,
            note: null,
            instrument: 'hat',
            gain: 0.1,
          });
        }
      }
      continue;
    }

    // 1. 코드 패드 (인트로/벌스는 epiano, 2절은 epiano+strings 레이어, 드롭/빌드업/피날레는 strings 슈퍼소우 펌핑)
    if (isIntro || isVerse) {
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isIntro ? 3.6 : 1.8,
          note: padNote,
          instrument: 'epiano',
          gain: isIntro ? 0.1 : 0.11,
        });
        if (isVerse) {
          events.push({
            beat: startBeat + 2,
            duration: 1.8,
            note: padNote,
            instrument: 'epiano',
            gain: 0.1,
          });
        }
        if (isVerse2) {
          events.push({
            beat: startBeat + 0.5,
            duration: 1.4,
            note: padNote,
            instrument: 'strings',
            gain: 0.09,
          });
          events.push({
            beat: startBeat + 2.5,
            duration: 1.4,
            note: padNote,
            instrument: 'strings',
            gain: 0.09,
          });
        }
      }
    } else if (isBuildup) {
      // 빌드업: 점점 커지는 스트링 코드
      const buildupLevel = isBuildup2 ? (item.bar - 44) : (item.bar - 12);
      const isLastBuildupBar = item.bar === 15 || item.bar === 47;
      const padGain = (isBuildup2 ? 0.11 : 0.09) + buildupLevel * 0.022;
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isLastBuildupBar ? 2.5 : 3.8,
          note: padNote,
          instrument: 'strings',
          gain: padGain,
        });
      }
    } else if (isDrop || isFinale) {
      // 드롭 & 피날레: 퓨처 베이스 사이드체인 감각의 펌핑 슈퍼소우 코드
      const stabOffsets = isDrop2 ? [0.5, 1.5, 2.5, 3.5] : [0.5, 2.0, 3.0];
      const baseGain = isDrop2 ? (isFinalDrop ? 0.15 : 0.14) : (isFinalDrop ? 0.13 : 0.12);
      for (const offset of stabOffsets) {
        for (const padNote of chord.pad) {
          events.push({
            beat: startBeat + offset,
            duration: isDrop2 ? 0.85 : 1.1,
            note: padNote,
            instrument: 'strings',
            gain: baseGain,
          });
        }
      }
    }

    // 2. 서브 / 옥타브 EDM 베이스
    if (isIntro && item.bar >= 2) {
      events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'bass', gain: 0.26 });
    } else if (isVerse) {
      // 질주하는 8분 옥타브 베이스
      for (let step = 0; step < 8; step += 1) {
        const isHigh = step % 2 === 1;
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.4,
          note: isHigh ? chord.bassHigh : chord.bass,
          instrument: 'bass',
          gain: isHigh ? (isVerse2 ? 0.27 : 0.24) : (isVerse2 ? 0.35 : 0.32),
        });
      }
    } else if (isBuildup) {
      const limit = (item.bar === 15 || item.bar === 47) ? 2.5 : 4;
      for (let offset = 0; offset < limit; offset += 0.5) {
        events.push({
          beat: startBeat + offset,
          duration: 0.35,
          note: chord.bass,
          instrument: 'bass',
          gain: isBuildup2 ? 0.33 : 0.3,
        });
      }
    } else if (isDrop || isFinale) {
      // 묵직한 펌핑 서브 + 옥타브 베이스
      for (let step = 0; step < 8; step += 1) {
        const isOffbeat = step % 2 === 1;
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.42,
          note: isOffbeat ? chord.bassHigh : chord.bass,
          instrument: 'bass',
          gain: isOffbeat ? (isFinalDrop ? 0.32 : 0.3) : (isFinalDrop ? 0.4 : 0.38),
        });
      }
    }

    // 3. 드럼 & 퍼커션
    // 드롭/2절/피날레 진입 임팩트
    if (
      item.bar === 16 || item.bar === 24 || item.bar === 38
      || item.bar === 48 || item.bar === 54 || item.bar === 60
    ) {
      events.push({ beat: startBeat, duration: 0.45, note: null, instrument: 'drum', gain: 0.54 });
    }

    if (isIntro) {
      if (item.bar >= 2) {
        // 인트로 후반 4비트 워밍업 킥 + 8분 햇
        for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
          events.push({ beat: startBeat + beatOffset, duration: 0.18, note: null, instrument: 'kick', gain: 0.44 });
        }
        for (let offset = 0; offset < 4; offset += 0.5) {
          events.push({
            beat: startBeat + offset,
            duration: 0.06,
            note: null,
            instrument: 'hat',
            gain: offset % 1 === 0 ? 0.1 : 0.14,
          });
        }
      }
      continue;
    }

    if (isBuildup1) {
      // 1차 빌드업: 심장 뛰는 EDM 스네어 빌드업 롤
      if (item.bar === 12) {
        for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
          events.push({ beat: startBeat + beatOffset, duration: 0.18, note: null, instrument: 'kick', gain: 0.48 });
          events.push({ beat: startBeat + beatOffset, duration: 0.15, note: null, instrument: 'snare', gain: 0.22 });
        }
      } else if (item.bar === 13) {
        for (let offset = 0; offset < 4; offset += 0.5) {
          events.push({
            beat: startBeat + offset,
            duration: 0.14,
            note: null,
            instrument: 'snare',
            gain: 0.24 + offset * 0.02,
          });
        }
      } else if (item.bar === 14) {
        for (let offset = 0; offset < 4; offset += 0.25) {
          events.push({
            beat: startBeat + offset,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: 0.22 + offset * 0.03,
          });
        }
      } else if (item.bar === 15) {
        // 15마디 전반 16분 롤 + 62박 브레이크 임팩트
        for (let offset = 0; offset < 2; offset += 0.25) {
          events.push({
            beat: startBeat + offset,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: 0.3 + offset * 0.04,
          });
        }
        events.push({ beat: startBeat + 2, duration: 0.4, note: null, instrument: 'drum', gain: 0.48 });
      }
      continue;
    }

    if (isBuildup2) {
      // 2차 빌드업: 16분 스네어 폭풍!
      if (item.bar === 44) {
        for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
          events.push({ beat: startBeat + beatOffset, duration: 0.18, note: null, instrument: 'kick', gain: 0.52 });
        }
        for (let offset = 0; offset < 4; offset += 0.5) {
          events.push({
            beat: startBeat + offset,
            duration: 0.14,
            note: null,
            instrument: 'snare',
            gain: 0.24 + offset * 0.02,
          });
        }
      } else if (item.bar === 45) {
        for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
          events.push({ beat: startBeat + beatOffset, duration: 0.18, note: null, instrument: 'kick', gain: 0.54 });
        }
        for (let offset = 0; offset < 4; offset += 0.25) {
          events.push({
            beat: startBeat + offset,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: 0.22 + offset * 0.025,
          });
        }
      } else if (item.bar === 46) {
        for (let offset = 0; offset < 4; offset += 0.25) {
          events.push({
            beat: startBeat + offset,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: 0.28 + offset * 0.03,
          });
        }
      } else if (item.bar === 47) {
        // 47마디 전반 16분 스네어 폭풍 + 190박 강렬한 브레이크 임팩트
        for (let offset = 0; offset < 2; offset += 0.25) {
          events.push({
            beat: startBeat + offset,
            duration: 0.1,
            note: null,
            instrument: 'snare',
            gain: 0.34 + offset * 0.04,
          });
        }
        events.push({ beat: startBeat + 2, duration: 0.45, note: null, instrument: 'drum', gain: 0.54 });
      }
      continue;
    }

    // 벌스 / 드롭 / 피날레 공통 포온더플로어 4비트 킥
    for (let beatOffset = 0; beatOffset < 4; beatOffset += 1) {
      events.push({
        beat: startBeat + beatOffset,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalDrop ? 0.6 : (isDrop ? 0.58 : (isVerse2 ? 0.54 : 0.5)),
      });
    }

    // 펀치 스네어 (2박, 4박)
    events.push({
      beat: startBeat + 1,
      duration: 0.18,
      note: null,
      instrument: 'snare',
      gain: isDrop ? 0.38 : (isVerse2 ? 0.32 : 0.28),
    });
    events.push({
      beat: startBeat + 3,
      duration: 0.18,
      note: null,
      instrument: 'snare',
      gain: isDrop ? 0.4 : (isVerse2 ? 0.34 : 0.3),
    });

    // 드롭/2절 마디 끝 필인 스네어
    if (
      item.bar === 19 || item.bar === 23 || item.bar === 27 || item.bar === 29
      || item.bar === 43 || item.bar === 51 || item.bar === 53 || item.bar === 57 || item.bar === 59
    ) {
      events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'snare', gain: 0.34 });
      events.push({ beat: startBeat + 3.75, duration: 0.12, note: null, instrument: 'snare', gain: 0.36 });
    }

    // 빠른 하이햇 (드롭2·파이널드롭2는 16분음표, 그 외는 8분음표)
    const hatStep = isDrop2 ? 0.25 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = Math.abs((offset % 1) - 0.5) < 0.01;
      events.push({
        beat: startBeat + offset,
        duration: 0.06,
        note: null,
        instrument: 'hat',
        gain: isOffbeat ? (isDrop ? 0.16 : 0.13) : (isDrop ? 0.1 : 0.08),
      });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 어려움 Lv.6 풀버전 채보 (고속 8분 스트림, 16분 포인트 트릴/계단, 시원한 동시타 드롭, 브레이크다운 롱노트)
const NOTES = [
  // 인트로 워밍업 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },
  { beat: 8, lane: 2 },
  { beat: 9, lane: 1 },
  { beat: 10, lane: 3 },
  { beat: 11, lane: 2 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 14, lane: 2, length: 1.5 },

  // 벌스 1 (16~32박) - 경쾌한 8분 스트림
  { beat: 16, lane: 1 },
  { beat: 16.5, lane: 2 },
  { beat: 17, lane: 3 },
  { beat: 18, lane: 1 },
  { beat: 18.5, lane: 0 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 1 },
  { beat: 20.5, lane: 2 },
  { beat: 21, lane: 3 },
  { beat: 22, lane: 2, length: 1.5 },
  { beat: 24, lane: 0 },
  { beat: 24.5, lane: 1 },
  { beat: 25, lane: 2 },
  { beat: 25.5, lane: 3 },
  { beat: 26, lane: 1 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 0 },
  { beat: 29, lane: 2 },
  { beat: 29.5, lane: 3 },
  { beat: 30, lane: 2 },
  { beat: 31, lane: 1 },

  // 벌스 2 (32~48박)
  { beat: 32, lane: 3 },
  { beat: 32.5, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 1 },
  { beat: 35, lane: 3 },
  { beat: 36, lane: 2 },
  { beat: 36.5, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 0, length: 1.5 },
  { beat: 40, lane: 0 },
  { beat: 40.5, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 3 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 2 },
  { beat: 44.5, lane: 1 },
  { beat: 45, lane: 0 },
  { beat: 46, lane: 2, length: 1.5 },

  // 1차 빌드업 (48~64박) - 4분·8분 교차 → 16분 상승 계단 → 브레이크 동시타
  { beat: 48, lane: 1 },
  { beat: 49, lane: 2 },
  { beat: 49.5, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 2 },
  { beat: 53, lane: 3 },
  { beat: 53.5, lane: 2 },
  { beat: 54, lane: 1 },
  { beat: 55, lane: 3 },
  { beat: 56, lane: 0 },
  { beat: 56.25, lane: 1 },
  { beat: 56.5, lane: 2 },
  { beat: 56.75, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 1 },
  { beat: 58.5, lane: 2 },
  { beat: 59, lane: 3 },
  { beat: 60, lane: 0 },
  { beat: 60.25, lane: 1 },
  { beat: 60.5, lane: 2 },
  { beat: 60.75, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 0, length: 1.0 },
  { beat: 62, lane: 3, length: 1.0 },

  // 드롭 1 (64~96박) - 동시타 드롭 + 고속 8분 스트림 + 16분 포인트 트릴
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 64.75, lane: 2 },
  { beat: 65, lane: 3 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 0 },
  { beat: 66.5, lane: 1 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 68, lane: 2 },
  { beat: 69, lane: 0 },
  { beat: 69.25, lane: 1 },
  { beat: 69.5, lane: 2 },
  { beat: 70, lane: 3 },
  { beat: 71, lane: 0 },

  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 72.75, lane: 1 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 0 },
  { beat: 75, lane: 2 },
  { beat: 75.5, lane: 3 },
  { beat: 76, lane: 1 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 0 },
  { beat: 78.25, lane: 1 },
  { beat: 78.5, lane: 2 },
  { beat: 78.75, lane: 3 },
  { beat: 79, lane: 2 },

  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 3 },
  { beat: 83, lane: 1 },
  { beat: 83.5, lane: 0 },
  { beat: 84, lane: 1 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 0 },
  { beat: 85.25, lane: 1 },
  { beat: 85.5, lane: 2 },
  { beat: 85.75, lane: 3 },
  { beat: 86, lane: 2 },
  { beat: 87, lane: 0 },
  { beat: 88, lane: 1 },
  { beat: 88, lane: 3 },
  { beat: 89, lane: 2 },
  { beat: 89.5, lane: 3 },
  { beat: 90, lane: 1 },
  { beat: 91, lane: 0 },
  { beat: 92, lane: 1 },
  { beat: 92.5, lane: 2 },
  { beat: 93, lane: 3 },
  { beat: 94, lane: 0, length: 1.2 },
  { beat: 94, lane: 3, length: 1.2 },

  // 드롭 2 하이퍼 클라이맥스 (96~120박) - 16분 계단/트릴 + 시원한 동시타
  { beat: 96, lane: 0 },
  { beat: 96, lane: 3 },
  { beat: 97, lane: 2 },
  { beat: 97.25, lane: 1 },
  { beat: 97.5, lane: 0 },
  { beat: 98, lane: 1 },
  { beat: 98.5, lane: 3 },
  { beat: 99, lane: 2 },
  { beat: 100, lane: 0 },
  { beat: 100, lane: 2 },
  { beat: 101, lane: 3 },
  { beat: 102, lane: 0 },
  { beat: 102.25, lane: 1 },
  { beat: 102.5, lane: 2 },
  { beat: 102.75, lane: 3 },
  { beat: 103, lane: 2 },

  { beat: 104, lane: 1 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 105.5, lane: 3 },
  { beat: 106, lane: 1 },
  { beat: 107, lane: 0 },
  { beat: 107.5, lane: 2 },
  { beat: 108, lane: 3 },
  { beat: 109, lane: 1 },
  { beat: 109.5, lane: 0 },
  { beat: 110, lane: 1 },
  { beat: 111, lane: 2 },

  { beat: 112, lane: 0 },
  { beat: 112, lane: 3 },
  { beat: 113, lane: 3 },
  { beat: 113.25, lane: 2 },
  { beat: 113.5, lane: 1 },
  { beat: 113.75, lane: 0 },
  { beat: 114, lane: 1 },
  { beat: 115, lane: 2 },
  { beat: 115.5, lane: 3 },
  { beat: 116, lane: 0 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 1 },
  { beat: 118, lane: 3 },
  { beat: 118.25, lane: 2 },
  { beat: 118.5, lane: 1 },
  { beat: 118.75, lane: 0 },
  { beat: 119, lane: 2 },

  // 몽환적인 퓨처 베이스 브레이크다운 간주 (120~152박) - 서정적 롱노트 + 영롱한 아르페지오
  { beat: 120, lane: 3, length: 1.5 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 0, length: 1.5 },
  { beat: 126, lane: 1 },
  { beat: 126.5, lane: 2 },
  { beat: 127, lane: 3 },

  { beat: 128, lane: 2, length: 1.5 },
  { beat: 130, lane: 1 },
  { beat: 131, lane: 0 },
  { beat: 132, lane: 1, length: 1.5 },
  { beat: 134, lane: 2 },
  { beat: 134.5, lane: 3 },
  { beat: 135, lane: 2 },

  { beat: 136, lane: 0 },
  { beat: 137, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 0 },
  { beat: 142, lane: 1, length: 1.5 },
  { beat: 144, lane: 0 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 3, length: 1.5 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 0 },
  { beat: 150, lane: 1, length: 1.5 },
  { beat: 150, lane: 2, length: 1.5 },

  // 2절 에너지 변주 (152~176박) - 날카로운 리드 스트림 + 16분 포인트
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 1 },
  { beat: 154, lane: 3 },
  { beat: 155, lane: 1 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 158, lane: 2, length: 1.5 },

  { beat: 160, lane: 1 },
  { beat: 160, lane: 3 },
  { beat: 161, lane: 0 },
  { beat: 161.25, lane: 1 },
  { beat: 161.5, lane: 2 },
  { beat: 162, lane: 3 },
  { beat: 162.5, lane: 2 },
  { beat: 163, lane: 0 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 3 },
  { beat: 166, lane: 0 },
  { beat: 166.25, lane: 1 },
  { beat: 166.5, lane: 2 },
  { beat: 166.75, lane: 3 },
  { beat: 167, lane: 2 },

  { beat: 168, lane: 0 },
  { beat: 168, lane: 2 },
  { beat: 169, lane: 1 },
  { beat: 169.5, lane: 3 },
  { beat: 170, lane: 2 },
  { beat: 170.5, lane: 1 },
  { beat: 171, lane: 0 },
  { beat: 172, lane: 1 },
  { beat: 172.5, lane: 2 },
  { beat: 173, lane: 3 },
  { beat: 174, lane: 0, length: 1.5 },
  { beat: 174, lane: 3, length: 1.5 },

  // 2차 빌드업 - 16분 스네어 폭풍 (176~192박)
  { beat: 176, lane: 1 },
  { beat: 177, lane: 3 },
  { beat: 178, lane: 2 },
  { beat: 179, lane: 0 },

  { beat: 180, lane: 0 },
  { beat: 180.25, lane: 1 },
  { beat: 180.5, lane: 2 },
  { beat: 180.75, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 1 },
  { beat: 183, lane: 3 },

  { beat: 184, lane: 0 },
  { beat: 184.25, lane: 1 },
  { beat: 184.5, lane: 2 },
  { beat: 184.75, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 186, lane: 3 },
  { beat: 186.25, lane: 2 },
  { beat: 186.5, lane: 1 },
  { beat: 186.75, lane: 0 },
  { beat: 187, lane: 1 },

  { beat: 188, lane: 0 },
  { beat: 188.25, lane: 1 },
  { beat: 188.5, lane: 2 },
  { beat: 188.75, lane: 3 },
  { beat: 189, lane: 2 },
  { beat: 190, lane: 0, length: 1.0 },
  { beat: 190, lane: 3, length: 1.0 },

  // 파이널 오버드라이브 드롭 1 (192~216박) - 초대형 동시타 드롭 + 고속 8분 스트림 + 16분 포인트
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 192.75, lane: 2 },
  { beat: 193, lane: 3 },
  { beat: 193.5, lane: 2 },
  { beat: 194, lane: 1 },
  { beat: 195, lane: 2 },
  { beat: 196, lane: 1 },
  { beat: 196, lane: 3 },
  { beat: 197, lane: 0 },
  { beat: 197.25, lane: 1 },
  { beat: 197.5, lane: 2 },
  { beat: 198, lane: 3 },
  { beat: 199, lane: 1 },

  { beat: 200, lane: 0 },
  { beat: 200, lane: 2 },
  { beat: 200.75, lane: 1 },
  { beat: 201, lane: 3 },
  { beat: 201.5, lane: 2 },
  { beat: 202, lane: 0 },
  { beat: 203, lane: 3 },
  { beat: 204, lane: 1 },
  { beat: 204, lane: 3 },
  { beat: 205, lane: 2 },
  { beat: 206, lane: 0 },
  { beat: 206.25, lane: 1 },
  { beat: 206.5, lane: 2 },
  { beat: 206.75, lane: 3 },
  { beat: 207, lane: 2 },

  { beat: 208, lane: 0 },
  { beat: 208, lane: 3 },
  { beat: 209, lane: 2 },
  { beat: 209.5, lane: 1 },
  { beat: 210, lane: 0 },
  { beat: 211, lane: 3 },
  { beat: 212, lane: 1 },
  { beat: 212, lane: 2 },
  { beat: 213, lane: 0 },
  { beat: 213.25, lane: 1 },
  { beat: 213.5, lane: 2 },
  { beat: 213.75, lane: 3 },
  { beat: 214, lane: 0, length: 1.2 },
  { beat: 214, lane: 3, length: 1.2 },

  // 파이널 오버드라이브 드롭 2 (216~240박) - 최고조 오버드라이브 16분 계단/트릴 + 동시타 폭발
  { beat: 216, lane: 0 },
  { beat: 216, lane: 3 },
  { beat: 217, lane: 2 },
  { beat: 217.25, lane: 1 },
  { beat: 217.5, lane: 0 },
  { beat: 218, lane: 1 },
  { beat: 218.5, lane: 2 },
  { beat: 219, lane: 3 },
  { beat: 220, lane: 0 },
  { beat: 220, lane: 2 },
  { beat: 221, lane: 3 },
  { beat: 222, lane: 0 },
  { beat: 222.25, lane: 1 },
  { beat: 222.5, lane: 2 },
  { beat: 222.75, lane: 3 },
  { beat: 223, lane: 2 },

  { beat: 224, lane: 1 },
  { beat: 224, lane: 3 },
  { beat: 225, lane: 2 },
  { beat: 225.5, lane: 3 },
  { beat: 226, lane: 1 },
  { beat: 227, lane: 2 },
  { beat: 228, lane: 0 },
  { beat: 228, lane: 3 },
  { beat: 229, lane: 1 },
  { beat: 229.5, lane: 2 },
  { beat: 230, lane: 3 },
  { beat: 230.25, lane: 2 },
  { beat: 230.5, lane: 1 },
  { beat: 230.75, lane: 0 },
  { beat: 231, lane: 2 },

  { beat: 232, lane: 0 },
  { beat: 232, lane: 3 },
  { beat: 233, lane: 3 },
  { beat: 233.25, lane: 2 },
  { beat: 233.5, lane: 1 },
  { beat: 233.75, lane: 0 },
  { beat: 234, lane: 1 },
  { beat: 235, lane: 2 },
  { beat: 235.5, lane: 3 },
  { beat: 236, lane: 0 },
  { beat: 236, lane: 2 },
  { beat: 237, lane: 1 },
  { beat: 238, lane: 0 },
  { beat: 238.25, lane: 1 },
  { beat: 238.5, lane: 2 },
  { beat: 238.75, lane: 3 },
  { beat: 239, lane: 2 },

  // 화려한 피날레 및 엔딩 (240~250.5박)
  { beat: 240, lane: 0 },
  { beat: 240, lane: 3 },
  { beat: 241, lane: 1 },
  { beat: 241.5, lane: 2 },
  { beat: 242, lane: 3, length: 1.5 },
  { beat: 244, lane: 2 },
  { beat: 244.5, lane: 1 },
  { beat: 245, lane: 0 },
  { beat: 246, lane: 1 },
  { beat: 246.25, lane: 2 },
  { beat: 246.5, lane: 3 },
  { beat: 247, lane: 2 },
  { beat: 248, lane: 0, length: 2.5 },
  { beat: 248, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'G#5';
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
        gain: Math.min(0.42, (ev.gain || 0.3) * 1.2),
      };
    } else if (candidates.length > 0) {
      // 동시타 노트가 멜로디 이벤트보다 많으면 해당 마디 코드 화음 배정
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.3) * 1.15),
      };
    } else {
      sound = {
        note: getHarmonyNote(note.beat, null),
        instrument: KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : 0.5,
        gain: 0.32,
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

export const pastelOverdrive = {
  id: 'pastel-overdrive',
  title: '파스텔 오버드라이브',
  subtitle: 'Pastel Overdrive',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '어려움',
  level: 6,
  durationSec: DURATION_SEC,
  accentColor: '#5eead4',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
