// 하늘의 오디세이 - 웅장한 판타지 JRPG 모험 오케스트라 + 신스 오리지널 풀버전 곡 및 4키 채보

const BPM = 122;
const DURATION_SEC = 104;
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

// 마디별 코드 진행 (총 52마디 = 208박, 약 102.3초 + 여운)
const PROGRESSION = [
  // 영웅적 팡파르 인트로 (마디 0~3, 0~16박)
  { bar: 0, chord: 'D', section: 'intro' },
  { bar: 1, chord: 'G', section: 'intro' },
  { bar: 2, chord: 'A', section: 'intro' },
  { bar: 3, chord: 'D', section: 'intro' },
  // 1절 경쾌한 모험 필드 A파트 (마디 4~11, 16~48박)
  { bar: 4, chord: 'D', section: 'field' },
  { bar: 5, chord: 'A', section: 'field' },
  { bar: 6, chord: 'Bm7', section: 'field' },
  { bar: 7, chord: 'F#m7', section: 'field' },
  { bar: 8, chord: 'G', section: 'field' },
  { bar: 9, chord: 'D', section: 'field' },
  { bar: 10, chord: 'Em7', section: 'field' },
  { bar: 11, chord: 'A', section: 'field' },
  // 1절 긴장감 고조 브릿지 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Bm7', section: 'bridge' },
  { bar: 13, chord: 'G', section: 'bridge' },
  { bar: 14, chord: 'Bb', section: 'bridge' },
  { bar: 15, chord: 'Asus4', section: 'bridge' },
  // 1차 메인 테마 클라이맥스 (마디 16~23, 64~96박)
  { bar: 16, chord: 'D', section: 'climax' },
  { bar: 17, chord: 'A', section: 'climax' },
  { bar: 18, chord: 'Bm7', section: 'climax' },
  { bar: 19, chord: 'G', section: 'climax' },
  { bar: 20, chord: 'D', section: 'climax' },
  { bar: 21, chord: 'Em7', section: 'climax' },
  { bar: 22, chord: 'G', section: 'climax' },
  { bar: 23, chord: 'A', section: 'climax' },
  // 신비로운 하프·플루트·바이올린 하늘 여행 간주 (마디 24~27, 96~112박)
  { bar: 24, chord: 'Bm7', section: 'interlude' },
  { bar: 25, chord: 'G', section: 'interlude' },
  { bar: 26, chord: 'Em7', section: 'interlude' },
  { bar: 27, chord: 'Asus4', section: 'interlude' },
  // 2절 경쾌한 모험 변주 (마디 28~35, 112~144박)
  { bar: 28, chord: 'D', section: 'field2' },
  { bar: 29, chord: 'A', section: 'field2' },
  { bar: 30, chord: 'Bm7', section: 'field2' },
  { bar: 31, chord: 'F#m7', section: 'field2' },
  { bar: 32, chord: 'G', section: 'field2' },
  { bar: 33, chord: 'D', section: 'field2' },
  { bar: 34, chord: 'Em7', section: 'field2' },
  { bar: 35, chord: 'A', section: 'field2' },
  // 웅장한 팀파니 롤 브릿지 (마디 36~39, 144~160박)
  { bar: 36, chord: 'Bm7', section: 'bridge2' },
  { bar: 37, chord: 'G', section: 'bridge2' },
  { bar: 38, chord: 'Bb', section: 'bridge2' },
  { bar: 39, chord: 'Asus4', section: 'bridge2' },
  // 압도적 풀 오케스트라 파이널 테마 (마디 40~47, 160~192박)
  { bar: 40, chord: 'D', section: 'finalClimax' },
  { bar: 41, chord: 'A', section: 'finalClimax' },
  { bar: 42, chord: 'Bm7', section: 'finalClimax' },
  { bar: 43, chord: 'G', section: 'finalClimax' },
  { bar: 44, chord: 'D', section: 'finalClimax' },
  { bar: 45, chord: 'Em7', section: 'finalClimax' },
  { bar: 46, chord: 'G', section: 'finalClimax' },
  { bar: 47, chord: 'A', section: 'finalClimax' },
  // 승리의 대단원 피날레 (마디 48~51, 192~208박)
  { bar: 48, chord: 'Bb', section: 'finale' },
  { bar: 49, chord: 'C', section: 'finale' },
  { bar: 50, chord: 'D', section: 'finaleEnd' },
  { bar: 51, chord: 'D', section: 'ending' },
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

  // 1절 경쾌한 모험 필드 A파트 (16~48박)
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

  // 1절 긴장감 고조 브릿지 (48~64박)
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

  // 1차 메인 테마 클라이맥스 (64~96박)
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

  // 신비로운 하프·플루트·바이올린 하늘 여행 간주 (96~112박)
  { beat: 96, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.28 },
  { beat: 98, duration: 0.75, note: 'B5', instrument: 'flute', gain: 0.26 },
  { beat: 99, duration: 0.75, note: 'A5', instrument: 'flute', gain: 0.26 },
  { beat: 100, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.26 },
  { beat: 102, duration: 0.75, note: 'B5', instrument: 'flute', gain: 0.26 },
  { beat: 103, duration: 0.75, note: 'D6', instrument: 'flute', gain: 0.28 },
  { beat: 104, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 106, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.26 },
  { beat: 107, duration: 0.75, note: 'A5', instrument: 'violin', gain: 0.26 },
  { beat: 108, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'C#6', instrument: 'violin', gain: 0.28 },

  // 2절 경쾌한 모험 변주 (112~144박)
  { beat: 112, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 113, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 114, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 115, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 116, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 117, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 118, duration: 1.5, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 120, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 121, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 122, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 122.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.28 },
  { beat: 123, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 124, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 125, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.26 },
  { beat: 126, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 128, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 129, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 130, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.26 },
  { beat: 131, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 132, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.28 },
  { beat: 133, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 134, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 136, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 137, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 138, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 139, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 140, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 141, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 142, duration: 1.5, note: 'A5', instrument: 'lead', gain: 0.3 },

  // 웅장한 팀파니 롤 브릿지 (144~160박)
  { beat: 144, duration: 0.75, note: 'F#5', instrument: 'lead', gain: 0.28 },
  { beat: 145, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 146, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 148, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 149, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 150, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.28 },
  { beat: 151, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.28 },
  { beat: 152, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.3 },
  { beat: 153, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 154, duration: 0.75, note: 'F6', instrument: 'lead', gain: 0.32 },
  { beat: 155, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 156, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 157, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.3 },
  { beat: 158, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.34 },

  // 압도적 풀 오케스트라 파이널 테마 (160~192박)
  { beat: 160, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 160, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 161.5, duration: 0.5, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 162, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 164, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 165, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.3 },
  { beat: 166, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.3 },
  { beat: 167, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.32 },
  { beat: 168, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 169, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 170, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.3 },
  { beat: 172, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 173, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 176, duration: 0.75, note: 'F#6', instrument: 'lead', gain: 0.34 },
  { beat: 176, duration: 0.75, note: 'D6', instrument: 'bell', gain: 0.26 },
  { beat: 177.5, duration: 0.5, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 178, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 180, duration: 0.75, note: 'E6', instrument: 'lead', gain: 0.32 },
  { beat: 181, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 182, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 183, duration: 0.75, note: 'G5', instrument: 'lead', gain: 0.3 },
  { beat: 184, duration: 0.75, note: 'B5', instrument: 'lead', gain: 0.3 },
  { beat: 185, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 186, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 188, duration: 0.75, note: 'C#6', instrument: 'lead', gain: 0.34 },
  { beat: 188, duration: 0.75, note: 'A5', instrument: 'bell', gain: 0.26 },
  { beat: 189.5, duration: 0.5, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 190, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.34 },

  // 승리의 대단원 피날레 (192~208박)
  { beat: 192, duration: 0.75, note: 'Bb5', instrument: 'lead', gain: 0.34 },
  { beat: 192, duration: 0.75, note: 'F5', instrument: 'bell', gain: 0.26 },
  { beat: 194, duration: 1.5, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 196, duration: 0.75, note: 'C6', instrument: 'lead', gain: 0.32 },
  { beat: 197, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.32 },
  { beat: 198, duration: 1.5, note: 'E6', instrument: 'lead', gain: 0.34 },
  { beat: 200, duration: 0.75, note: 'D6', instrument: 'lead', gain: 0.34 },
  { beat: 201, duration: 0.75, note: 'A5', instrument: 'lead', gain: 0.32 },
  { beat: 202, duration: 1.5, note: 'F#5', instrument: 'lead', gain: 0.32 },
  { beat: 204, duration: 2.5, note: 'D6', instrument: 'lead', gain: 0.36 },
  { beat: 204, duration: 2.5, note: 'F#5', instrument: 'bell', gain: 0.28 },
  // 마지막 대단원 종지 벨 반짝임 (반주 장식)
  { beat: 206, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.22 },
  { beat: 206.5, duration: 1.5, note: 'D6', instrument: 'bell', gain: 0.24 },
];

// 반주(오케스트라 스트링, 플루트, 바이올린, 팀파니/북, 옥타브 베이스, 하프 아르페지오, 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isField = item.section === 'field';
    const isBridge = item.section === 'bridge';
    const isClimax = item.section === 'climax';
    const isInterlude = item.section === 'interlude';
    const isField2 = item.section === 'field2';
    const isBridge2 = item.section === 'bridge2';
    const isFinalClimax = item.section === 'finalClimax';
    const isFinale = item.section === 'finale';
    const isFinaleEnd = item.section === 'finaleEnd';
    const isEnding = item.section === 'ending';

    // 웅장한 영웅 오케스트라 스트링 패드
    const stringGain = isFinalClimax || isFinale || isFinaleEnd || isEnding
      ? 0.145
      : isClimax || isBridge2
        ? 0.13
        : isBridge || isIntro
          ? 0.11
          : isInterlude
            ? 0.095
            : 0.085;
    for (const stringNote of chord.strings) {
      if (isField || isField2) {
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
          duration: 1.6,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.14,
        });
      });
    } else if (isInterlude) {
      // 하늘 여행 간주의 꿈결 같은 하프 아르페지오
      const interludeArp = [0, 1, 2, 3, 2, 1, 0, 2];
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[interludeArp[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.65,
          note: arpNote,
          instrument: 'pluck',
          gain: step % 2 === 0 ? 0.135 : 0.105,
        });
      }
    } else {
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      const pluckGain = isFinalClimax || isFinale || isFinaleEnd
        ? 0.14
        : isClimax
          ? 0.13
          : 0.11;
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

    // 하늘 여행 간주 및 후반부 플루트·바이올린 오케스트라 대선율
    if (isInterlude) {
      if (item.bar <= 25) {
        // 전반 2마디: 맑은 플루트 화음 응답
        events.push({
          beat: startBeat + 1.5,
          duration: 0.9,
          note: chord.arp[2],
          instrument: 'flute',
          gain: 0.15,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 1.1,
          note: chord.arp[3],
          instrument: 'flute',
          gain: 0.14,
        });
      } else {
        // 후반 2마디: 우아한 바이올린 + 플루트 교차 화음
        events.push({
          beat: startBeat + 1.5,
          duration: 1.0,
          note: chord.arp[1],
          instrument: 'violin',
          gain: 0.16,
        });
        events.push({
          beat: startBeat + 2.5,
          duration: 1.2,
          note: chord.arp[3],
          instrument: 'flute',
          gain: 0.14,
        });
      }
    } else if (isField2) {
      if (item.bar % 2 === 0) {
        // 짝수 마디: 경쾌한 플루트 카운터 응답
        events.push({
          beat: startBeat + 1.5,
          duration: 0.45,
          note: chord.arp[2],
          instrument: 'flute',
          gain: 0.13,
        });
        events.push({
          beat: startBeat + 3.5,
          duration: 0.45,
          note: chord.arp[3],
          instrument: 'flute',
          gain: 0.13,
        });
      } else {
        // 홀수 마디: 활기찬 바이올린 오블리가토
        events.push({
          beat: startBeat + 2,
          duration: 0.9,
          note: chord.arp[2],
          instrument: 'violin',
          gain: 0.14,
        });
        events.push({
          beat: startBeat + 3.5,
          duration: 0.45,
          note: chord.arp[3],
          instrument: 'violin',
          gain: 0.14,
        });
      }
    } else if (isBridge2) {
      // 팀파니 롤 브릿지의 긴장감 넘치는 바이올린 상승 롱톤
      events.push({
        beat: startBeat,
        duration: 1.8,
        note: chord.arp[2],
        instrument: 'violin',
        gain: 0.16,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.arp[3],
        instrument: 'violin',
        gain: 0.18,
      });
    } else if (isFinalClimax || isFinale || isFinaleEnd) {
      // 풀 오케스트라 파이널 테마 및 피날레의 화려한 바이올린·플루트 총주
      events.push({
        beat: startBeat,
        duration: 1.8,
        note: chord.arp[3],
        instrument: 'violin',
        gain: 0.16,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.arp[2],
        instrument: 'violin',
        gain: 0.15,
      });
      events.push({
        beat: startBeat + 1,
        duration: 0.75,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.13,
      });
      events.push({
        beat: startBeat + 3,
        duration: 0.75,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.14,
      });
    } else if (isEnding) {
      // 대단원 종지 바이올린·플루트 여운 화음
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: chord.arp[3],
        instrument: 'violin',
        gain: 0.16,
      });
      events.push({
        beat: startBeat,
        duration: 3.4,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.14,
      });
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
    } else if (isInterlude) {
      // 간주의 부드러운 페달 베이스
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.22,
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
    } else if (isField || isField2) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step,
          duration: 0.85,
          note: step % 2 === 0 ? chord.bass : chord.highBass,
          instrument: 'bass',
          gain: step % 2 === 0 ? 0.3 : 0.24,
        });
      }
    } else if (isBridge || isBridge2 || isClimax || isFinalClimax || isFinale || isFinaleEnd) {
      const bassGain = isFinalClimax || isFinale || isFinaleEnd
        ? 0.34
        : isClimax
          ? 0.32
          : 0.28;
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
        gain: 0.44,
      });
      events.push({
        beat: startBeat,
        duration: 0.25,
        note: null,
        instrument: 'kick',
        gain: 0.48,
      });
      continue;
    }

    if (isInterlude) {
      // 간주는 타악기를 쉬어주다가 마지막 마디 끝에만 부드러운 팀파니 예비타
      if (item.bar === 27) {
        events.push({
          beat: startBeat + 3,
          duration: 0.4,
          note: chord.bass,
          instrument: 'drum',
          gain: 0.22,
        });
        events.push({
          beat: startBeat + 3.5,
          duration: 0.35,
          note: chord.bass,
          instrument: 'drum',
          gain: 0.28,
        });
      }
      continue;
    }

    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.28 });
      if (item.bar >= 2) {
        events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.3 });
      }
    } else if (isField || isField2) {
      events.push({ beat: startBeat, duration: 0.4, note: chord.bass, instrument: 'drum', gain: 0.28 });
      events.push({ beat: startBeat + 2.5, duration: 0.35, note: chord.bass, instrument: 'drum', gain: 0.24 });
    } else if (isBridge) {
      if (item.bar === 15) {
        // 1차 클라이맥스 직전 팀파니 빌드업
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
    } else if (isBridge2) {
      if (item.bar === 39) {
        // 파이널 테마 직전 16분음표 웅장한 팀파니 롤 빌드업
        for (let step = 0; step < 16; step += 1) {
          events.push({
            beat: startBeat + step * 0.25,
            duration: 0.22,
            note: chord.bass,
            instrument: 'drum',
            gain: 0.2 + step * 0.016,
          });
        }
      } else if (item.bar === 38) {
        // 8분음표 크레센도 팀파니 롤
        for (let step = 0; step < 8; step += 1) {
          events.push({
            beat: startBeat + step * 0.5,
            duration: 0.35,
            note: chord.bass,
            instrument: 'drum',
            gain: 0.24 + step * 0.024,
          });
        }
      } else {
        for (let step = 0; step < 4; step += 1) {
          events.push({
            beat: startBeat + step,
            duration: 0.4,
            note: chord.bass,
            instrument: 'drum',
            gain: step === 0 ? 0.36 : 0.28,
          });
        }
      }
    } else if (isClimax || isFinalClimax || isFinale || isFinaleEnd) {
      const timpaniBoost = isFinalClimax || isFinale || isFinaleEnd ? 0.03 : 0;
      events.push({
        beat: startBeat,
        duration: 0.45,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.38 + timpaniBoost,
      });
      events.push({
        beat: startBeat + 1.5,
        duration: 0.35,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.28 + timpaniBoost,
      });
      events.push({
        beat: startBeat + 2,
        duration: 0.4,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.32 + timpaniBoost,
      });
      events.push({
        beat: startBeat + 3.5,
        duration: 0.35,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.3 + timpaniBoost,
      });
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
      if (isClimax || isFinalClimax || isFinale || isFinaleEnd) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
      } else if (isField || isField2) {
        events.push({ beat: startBeat + 2, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
      if (item.bar === 15 || item.bar === 39) {
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.28 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 177개 노트, Lv.2 쉬움, 교차 홀드 및 동일 레인 겹침 없음)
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

  // 1절 경쾌한 모험 필드 A파트 (16~48박)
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

  // 1절 긴장감 고조 브릿지 (48~64박)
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

  // 1차 메인 테마 클라이맥스 (64~96박)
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

  // 신비로운 하프·플루트·바이올린 하늘 여행 간주 (96~112박)
  { beat: 96, lane: 3, length: 1.5 },
  { beat: 98, lane: 2 },
  { beat: 99, lane: 1 },
  { beat: 100, lane: 0, length: 1.5 },
  { beat: 102, lane: 2 },
  { beat: 103, lane: 3 },
  { beat: 104, lane: 2, length: 1.5 },
  { beat: 106, lane: 1 },
  { beat: 107, lane: 2 },
  { beat: 108, lane: 3, length: 1.5 },
  { beat: 110, lane: 2, length: 1.5 },

  // 2절 경쾌한 모험 변주 (112~144박)
  { beat: 112, lane: 1 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 3 },
  { beat: 115, lane: 2 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 3 },
  { beat: 118, lane: 2, length: 1.5 },
  { beat: 120, lane: 0 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 3 },
  { beat: 122.5, lane: 2 },
  { beat: 123, lane: 1 },
  { beat: 124, lane: 1 },
  { beat: 125, lane: 0 },
  { beat: 126, lane: 2, length: 1.5 },
  { beat: 128, lane: 2 },
  { beat: 129, lane: 3 },
  { beat: 130, lane: 0 },
  { beat: 131, lane: 1 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 3 },
  { beat: 134, lane: 0, length: 1.5 },
  { beat: 136, lane: 1 },
  { beat: 137, lane: 2 },
  { beat: 138, lane: 3 },
  { beat: 139, lane: 2 },
  { beat: 140, lane: 3 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 1, length: 1.5 },

  // 웅장한 팀파니 롤 브릿지 (144~160박)
  { beat: 144, lane: 0 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 3, length: 1.5 },
  { beat: 148, lane: 3 },
  { beat: 149, lane: 2 },
  { beat: 150, lane: 0 },
  { beat: 151, lane: 1 },
  { beat: 152, lane: 0 },
  { beat: 153, lane: 1 },
  { beat: 154, lane: 2 },
  { beat: 155, lane: 3 },
  { beat: 156, lane: 2 },
  { beat: 157, lane: 1 },
  { beat: 158, lane: 3, length: 1.5 },

  // 압도적 풀 오케스트라 파이널 테마 (160~192박)
  { beat: 160, lane: 0 },
  { beat: 160, lane: 3 },
  { beat: 161.5, lane: 2 },
  { beat: 162, lane: 3, length: 1.5 },
  { beat: 164, lane: 3 },
  { beat: 165, lane: 2 },
  { beat: 166, lane: 1 },
  { beat: 167, lane: 2 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 170, lane: 0, length: 1.5 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 174, lane: 3, length: 1.5 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177.5, lane: 2 },
  { beat: 178, lane: 1, length: 1.5 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 1 },
  { beat: 183, lane: 0 },
  { beat: 184, lane: 1 },
  { beat: 185, lane: 2 },
  { beat: 186, lane: 3, length: 1.5 },
  { beat: 188, lane: 0 },
  { beat: 188, lane: 2 },
  { beat: 189.5, lane: 2 },
  { beat: 190, lane: 3, length: 1.5 },

  // 승리의 대단원 피날레 (192~206.5박)
  { beat: 192, lane: 0 },
  { beat: 192, lane: 2 },
  { beat: 194, lane: 3, length: 1.5 },
  { beat: 196, lane: 0 },
  { beat: 197, lane: 1 },
  { beat: 198, lane: 2, length: 1.5 },
  { beat: 200, lane: 3 },
  { beat: 201, lane: 1 },
  { beat: 202, lane: 0, length: 1.5 },
  { beat: 204, lane: 0, length: 2.5 },
  { beat: 204, lane: 3, length: 2.5 },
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
