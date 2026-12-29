// 벨벳 세레나데 - 붉은 벨벳 커튼이 열리는 듯한 드라마틱 바이올린 팝 클래식 풀버전 및 4키 채보

const BPM = 120;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'violin';

// 코드 진행별 구성음 정의 (A 마이너 / C 메이저 계열 드라마틱 협주)
const CHORDS = {
  Am: { bass: 'A2', pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
  Fmaj7: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  Dm7: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  E7: { bass: 'E2', pad: ['E3', 'G#3', 'B3', 'D4'], arp: ['E4', 'G#4', 'B4', 'D5'] },
  G6: { bass: 'G2', pad: ['G3', 'B3', 'D4', 'E4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  Cmaj7: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'] },
};

// 마디별 코드 진행 (총 52마디 = 208박, 약 1분 44초)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박) - 벨벳 커튼 오픈
  { bar: 0, chord: 'Am', section: 'intro' },
  { bar: 1, chord: 'E7', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박) - 서정적 주제 1
  { bar: 2, chord: 'Am', section: 'verseA' },
  { bar: 3, chord: 'Fmaj7', section: 'verseA' },
  { bar: 4, chord: 'Dm7', section: 'verseA' },
  { bar: 5, chord: 'E7', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박) - 감정이 고조되는 주제 2
  { bar: 6, chord: 'Am', section: 'verseB' },
  { bar: 7, chord: 'G6', section: 'verseB' },
  { bar: 8, chord: 'Fmaj7', section: 'verseB' },
  { bar: 9, chord: 'E7', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박) - 팀파니와 함께 고조
  { bar: 10, chord: 'Dm7', section: 'pre' },
  { bar: 11, chord: 'Am', section: 'pre' },
  { bar: 12, chord: 'Fmaj7', section: 'pre' },
  { bar: 13, chord: 'E7', section: 'pre' },
  // 1절 코러스 1 (마디 14~17, 56~72박) - 화려한 현악 협주
  { bar: 14, chord: 'Am', section: 'chorus' },
  { bar: 15, chord: 'Fmaj7', section: 'chorus' },
  { bar: 16, chord: 'Cmaj7', section: 'chorus' },
  { bar: 17, chord: 'G6', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박) - 감동적인 1절 클라이맥스
  { bar: 18, chord: 'Dm7', section: 'chorus' },
  { bar: 19, chord: 'Am', section: 'chorus' },
  { bar: 20, chord: 'Fmaj7', section: 'chorus' },
  { bar: 21, chord: 'E7', section: 'chorus' },
  // 실내악 간주 (마디 22~27, 88~112박) - 우아한 피아노·하프·플루트 앙상블
  { bar: 22, chord: 'Am', section: 'interlude' },
  { bar: 23, chord: 'Fmaj7', section: 'interlude' },
  { bar: 24, chord: 'Dm7', section: 'interlude' },
  { bar: 25, chord: 'G6', section: 'interlude' },
  { bar: 26, chord: 'Cmaj7', section: 'interlude' },
  { bar: 27, chord: 'E7', section: 'interlude' },
  // 2절 A 변주 (마디 28~31, 112~128박) - 드라마틱 주제 변주 1
  { bar: 28, chord: 'Am', section: 'verse2A' },
  { bar: 29, chord: 'Fmaj7', section: 'verse2A' },
  { bar: 30, chord: 'Dm7', section: 'verse2A' },
  { bar: 31, chord: 'E7', section: 'verse2A' },
  // 2절 A' 변주 (마디 32~35, 128~144박) - 드라마틱 주제 변주 2
  { bar: 32, chord: 'Am', section: 'verse2B' },
  { bar: 33, chord: 'G6', section: 'verse2B' },
  { bar: 34, chord: 'Fmaj7', section: 'verse2B' },
  { bar: 35, chord: 'E7', section: 'verse2B' },
  // 2절 프리코러스 (마디 36~39, 144~160박) - 팀파니 빌드업
  { bar: 36, chord: 'Dm7', section: 'pre2' },
  { bar: 37, chord: 'Am', section: 'pre2' },
  { bar: 38, chord: 'Fmaj7', section: 'pre2' },
  { bar: 39, chord: 'E7', section: 'pre2' },
  // 파이널 코러스 1 (마디 40~43, 160~176박) - 압도적 풀 스트링 협주
  { bar: 40, chord: 'Am', section: 'finalChorus' },
  { bar: 41, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 42, chord: 'Cmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'G6', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 44~47, 176~192박) - 정점의 드라마틱 클라이맥스
  { bar: 44, chord: 'Dm7', section: 'finalChorus' },
  { bar: 45, chord: 'Am', section: 'finalChorus' },
  { bar: 46, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 47, chord: 'E7', section: 'finalChorus' },
  // 벨벳 커튼콜 피날레 (마디 48~51, 192~208박) - 장엄한 대단원
  { bar: 48, chord: 'Fmaj7', section: 'outro' },
  { bar: 49, chord: 'G6', section: 'outro' },
  { bar: 50, chord: 'E7', section: 'outro' },
  { bar: 51, chord: 'Am', section: 'ending' },
];

// 솔로 바이올린 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 서정적 바이올린 도입 (0~8박)
  { beat: 0, duration: 1.0, note: 'E5', instrument: 'violin', gain: 0.24 },
  { beat: 1, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.24 },
  { beat: 1.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.24 },
  { beat: 2, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.26 },
  { beat: 4, duration: 0.8, note: 'E5', instrument: 'violin', gain: 0.26 },
  { beat: 5, duration: 0.8, note: 'G#5', instrument: 'violin', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.28 },

  // 1절 A 파트 (8~24박)
  { beat: 8, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 9.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 10, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 10.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 11, duration: 0.8, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 12, duration: 0.8, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 13, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 14, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 16, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 16.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 17, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.8, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 19, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 20, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 21, duration: 0.8, note: 'G#5', instrument: 'violin', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.28 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 25, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 26, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 26.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 27, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 28, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 29, duration: 0.8, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 32, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 32.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 33, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 34, duration: 1.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 36, duration: 0.8, note: 'G#5', instrument: 'violin', gain: 0.28 },
  { beat: 37, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 38, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.3 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, duration: 0.5, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 40.5, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 41, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 41.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 42, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 44, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 44.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 45, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 45.5, duration: 0.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 46, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 48, duration: 0.8, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 49, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 50, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 51, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 52, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 52.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 53, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 53.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 54, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.26 },

  // 1절 코러스 1 (56~72박) - 메인 협주 테마
  { beat: 56, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 56, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.26 },
  { beat: 57, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 57.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 58, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 58.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 59, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 60, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 60.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 61.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 62, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 64, duration: 0.8, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 64, duration: 0.8, note: 'E5', instrument: 'violin', gain: 0.24 },
  { beat: 65, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 65.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 66, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 66.5, duration: 0.5, note: 'G6', instrument: 'violin', gain: 0.34 },
  { beat: 67, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 68, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 68.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 69, duration: 0.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 69.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 70, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.32 },

  // 1절 코러스 2 (72~88박) - 드라마틱 클라이맥스
  { beat: 72, duration: 0.8, note: 'F6', instrument: 'violin', gain: 0.34 },
  { beat: 72, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.26 },
  { beat: 73, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 73.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 74, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 74.5, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 75, duration: 0.8, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 76, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 76, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.26 },
  { beat: 77, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 77.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 78, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 80, duration: 0.8, note: 'F6', instrument: 'violin', gain: 0.34 },
  { beat: 80, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.26 },
  { beat: 81, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 81.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 82, duration: 0.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 82.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 83, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 84, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 84.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 85, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 85.5, duration: 0.5, note: 'G#5', instrument: 'violin', gain: 0.28 },
  { beat: 86, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.34 },

  // 실내악 간주 (88~112박) - 플루트와 대화하는 서정적 솔로 바이올린
  { beat: 88, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.26 },
  { beat: 90, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 92, duration: 1.2, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 94, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 96, duration: 1.2, note: 'F5', instrument: 'violin', gain: 0.26 },
  { beat: 98, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 100, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 102, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.26 },
  { beat: 104, duration: 1.2, note: 'E5', instrument: 'violin', gain: 0.26 },
  { beat: 106, duration: 1.5, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 108, duration: 1.2, note: 'G#5', instrument: 'violin', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.3 },

  // 2절 A 변주 (112~128박) - 드라마틱 옥타브 도약과 여운
  { beat: 112, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 113, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 113.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 114, duration: 1.2, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 116, duration: 0.8, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 117, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 118, duration: 1.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 120, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 120.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 121, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 122, duration: 1.2, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 124, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 125, duration: 0.8, note: 'G#5', instrument: 'violin', gain: 0.28 },
  { beat: 126, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.3 },

  // 2절 A' 변주 (128~144박) - 고조되는 현악 감정선
  { beat: 128, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 129, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 129.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 130, duration: 1.2, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 132, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 134, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 136, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 137, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 138, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.32 },
  { beat: 140, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 141, duration: 0.8, note: 'G#5', instrument: 'violin', gain: 0.3 },
  { beat: 142, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.32 },

  // 2절 프리코러스 (144~160박) - 팀파니 빌드업과 상승 멜로디
  { beat: 144, duration: 0.5, note: 'D5', instrument: 'violin', gain: 0.3 },
  { beat: 144.5, duration: 0.5, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 145, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 146, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 148, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 148.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 149, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 150, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 152, duration: 0.8, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 153, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 154, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 155, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 156, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 156.5, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 157, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 157.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 158, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 158, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.28 },

  // 파이널 코러스 1 (160~176박) - 압도적 풀 스트링 협주
  { beat: 160, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 160, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 161, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 161.5, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 162, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 163, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 164, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 165, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 166, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 168, duration: 0.8, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 168, duration: 0.8, note: 'E5', instrument: 'violin', gain: 0.26 },
  { beat: 169, duration: 0.5, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 169.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 170, duration: 0.8, note: 'G6', instrument: 'violin', gain: 0.36 },
  { beat: 171, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 172, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 172.5, duration: 0.5, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 173, duration: 0.8, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 174, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.34 },

  // 파이널 코러스 2 (176~192박) - 정점의 클라이맥스
  { beat: 176, duration: 0.8, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 176, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 177, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 177.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 178, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 179, duration: 0.8, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 180, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 180, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 181, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 182, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 184, duration: 0.8, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 184, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 185, duration: 0.8, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 186, duration: 0.8, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 187, duration: 0.8, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 188, duration: 0.5, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 188.5, duration: 0.5, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 189, duration: 0.8, note: 'B5', instrument: 'violin', gain: 0.32 },
  { beat: 190, duration: 1.5, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 190, duration: 1.5, note: 'B5', instrument: 'violin', gain: 0.28 },

  // 벨벳 커튼콜 피날레 (192~208박)
  { beat: 192, duration: 1.2, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 194, duration: 1.5, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 196, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 198, duration: 1.5, note: 'D6', instrument: 'violin', gain: 0.3 },
  { beat: 200, duration: 1.2, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 202, duration: 1.5, note: 'G#5', instrument: 'violin', gain: 0.3 },
  { beat: 204, duration: 2.5, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 204, duration: 2.5, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 205.5, duration: 2.0, note: 'C6', instrument: 'violin', gain: 0.22 },
];

// 반주(오케스트라 현악, 아르페지오 코드, 하프/피치카토, 플루트, 베이스, 팀파니, 드럼) 및 미매핑 장식 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isInterlude = item.section === 'interlude';
    const isPre = item.section === 'pre' || item.section === 'pre2';
    const isPre2 = item.section === 'pre2';
    const isChorus = item.section === 'chorus' || item.section === 'finalChorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 풍성한 오케스트라 현악 패드
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.6,
        note: padNote,
        instrument: 'strings',
        gain: isFinalChorus ? 0.15 : isChorus ? 0.13 : isPre ? 0.11 : isInterlude ? 0.08 : 0.09,
      });
    }

    // 파이널 코러스 및 대단원 풀 스트링 고음부 레이어
    if (isFinalChorus || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.6,
        note: chord.arp[0],
        instrument: 'strings',
        gain: isEnding ? 0.12 : 0.1,
      });
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.6,
        note: chord.arp[2],
        instrument: 'strings',
        gain: isEnding ? 0.1 : 0.08,
      });
    }

    // 일렉피아노 우아한 아르페지오 코드
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.5,
          duration: 3.5 - idx * 0.5,
          note: arpNote,
          instrument: 'epiano',
          gain: 0.13,
        });
      });
    } else {
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      const step = isIntro || isOutro ? 1 : 0.5;
      const count = isIntro || isOutro ? 4 : 8;
      for (let i = 0; i < count; i += 1) {
        events.push({
          beat: startBeat + i * step,
          duration: step * 1.4,
          note: chord.arp[arpPattern[i % arpPattern.length]],
          instrument: 'epiano',
          gain: isInterlude ? 0.12 : isFinalChorus ? 0.12 : isChorus ? 0.11 : 0.09,
        });
      }
    }

    // 하프/피치카토 장식 아르페지오
    if (isInterlude) {
      // 실내악 간주: 섬세한 하프 분산 화음
      const harpOffsets = [0, 0.5, 1, 1.5, 2, 3];
      const harpIndices = [0, 1, 2, 3, 2, 1];
      for (let i = 0; i < harpOffsets.length; i += 1) {
        events.push({
          beat: startBeat + harpOffsets[i],
          duration: 0.7,
          note: chord.arp[harpIndices[i]],
          instrument: 'pluck',
          gain: 0.15,
        });
      }
    } else if (isEnding) {
      // 커튼콜 피날레 하프 글리산도 여운
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + 0.25 + idx * 0.5,
          duration: 1.2,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.15,
        });
      });
    } else if (
      isIntro
      || isOutro
      || item.section === 'verseA'
      || item.section === 'verseB'
      || item.section === 'verse2A'
      || item.section === 'verse2B'
    ) {
      for (let i = 0; i < 4; i += 1) {
        events.push({
          beat: startBeat + i,
          duration: 0.6,
          note: chord.arp[i % chord.arp.length],
          instrument: 'pluck',
          gain: isIntro || isOutro ? 0.16 : 0.12,
        });
      }
    } else if (isChorus) {
      events.push({
        beat: startBeat + 0.5,
        duration: 0.45,
        note: chord.arp[2],
        instrument: 'pluck',
        gain: isFinalChorus ? 0.14 : 0.12,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.45,
        note: chord.arp[3],
        instrument: 'pluck',
        gain: isFinalChorus ? 0.14 : 0.12,
      });
    }

    // 실내악 플루트 선율 및 오케스트라 대선율
    if (isInterlude) {
      events.push({
        beat: startBeat + 1,
        duration: 0.9,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.17,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.6,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.16,
      });
      events.push({
        beat: startBeat + 3.25,
        duration: 0.7,
        note: chord.arp[1],
        instrument: 'flute',
        gain: 0.15,
      });
    } else if (item.section === 'verse2B') {
      events.push({
        beat: startBeat + 2,
        duration: 1.6,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.13,
      });
    } else if (isFinalChorus) {
      events.push({
        beat: startBeat,
        duration: 1.8,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.15,
      });
      events.push({
        beat: startBeat + 2,
        duration: 1.6,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.13,
      });
    } else if (isOutro) {
      events.push({
        beat: startBeat + 1.5,
        duration: 2.0,
        note: chord.arp[2],
        instrument: 'flute',
        gain: 0.13,
      });
    } else if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.arp[3],
        instrument: 'flute',
        gain: 0.15,
      });
    }

    // 묵직한 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.5 : isInterlude ? 3.2 : 1.8,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.36 : isChorus ? 0.34 : isInterlude ? 0.18 : 0.26,
      });
      if (!isEnding && !isInterlude) {
        events.push({
          beat: startBeat + 2,
          duration: 1.6,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.32 : isChorus ? 0.3 : 0.22,
        });
      }
    }

    // 웅장한 오케스트라 팀파니
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 1.5,
        note: chord.bass,
        instrument: 'drum',
        gain: 0.46,
      });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.44 });
      continue;
    }

    if (isInterlude) {
      // 실내악 간주 마지막 마디에서만 부드러운 팀파니로 2절 예고
      if (item.bar === 27) {
        events.push({ beat: startBeat + 2, duration: 0.8, note: chord.bass, instrument: 'drum', gain: 0.28 });
        events.push({ beat: startBeat + 3, duration: 0.6, note: chord.bass, instrument: 'drum', gain: 0.32 });
        events.push({ beat: startBeat + 3.5, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.36 });
      }
      continue;
    }

    if (isPre2) {
      // 2절 프리코러스 강렬한 팀파니 크레센도 빌드업
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'drum', gain: 0.36 });
      events.push({ beat: startBeat + 2, duration: 0.8, note: chord.bass, instrument: 'drum', gain: 0.38 });
      if (item.bar >= 37) {
        events.push({ beat: startBeat + 3, duration: 0.6, note: chord.bass, instrument: 'drum', gain: 0.4 });
      }
      if (item.bar >= 38) {
        events.push({ beat: startBeat + 1, duration: 0.6, note: chord.bass, instrument: 'drum', gain: 0.38 });
      }
      if (item.bar === 39) {
        events.push({ beat: startBeat + 2.5, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.42 });
        events.push({ beat: startBeat + 3.5, duration: 0.45, note: chord.bass, instrument: 'drum', gain: 0.46 });
      }
    } else if (isPre) {
      // 1절 프리코러스 점진적 팀파니 빌드업
      events.push({ beat: startBeat, duration: 0.9, note: chord.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 0.9, note: chord.bass, instrument: 'drum', gain: 0.36 });
      if (item.bar === 13) {
        events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.4 });
        events.push({ beat: startBeat + 3.5, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.44 });
      }
    } else if (isChorus) {
      // 코러스 강박 팀파니 타격
      events.push({
        beat: startBeat,
        duration: 1.0,
        note: chord.bass,
        instrument: 'drum',
        gain: isFinalChorus ? 0.44 : 0.4,
      });
      if (item.bar % 2 === 1) {
        events.push({
          beat: startBeat + 3,
          duration: 0.7,
          note: chord.bass,
          instrument: 'drum',
          gain: isFinalChorus ? 0.4 : 0.36,
        });
      }
    } else if (item.bar === 0 || item.bar === 28 || item.bar === 48) {
      events.push({ beat: startBeat, duration: 1.2, note: chord.bass, instrument: 'drum', gain: 0.32 });
    } else if (item.bar === 50) {
      events.push({ beat: startBeat, duration: 1.0, note: chord.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 1.0, note: chord.bass, instrument: 'drum', gain: 0.38 });
    }

    // 팝 클래식 리듬 섹션 (하이햇, 킥, 스네어)
    const hatStep = isIntro || isOutro ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isChorus ? (isOffbeat ? 0.11 : 0.16) : (isOffbeat ? 0.07 : 0.11),
      });
    }

    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalChorus ? 0.52 : isChorus ? 0.5 : 0.42,
      });
      events.push({
        beat: startBeat + 2.5,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalChorus ? 0.46 : isChorus ? 0.44 : 0.36,
      });
      if (isChorus) {
        events.push({
          beat: startBeat + 1.5,
          duration: 0.18,
          note: null,
          instrument: 'kick',
          gain: isFinalChorus ? 0.36 : 0.34,
        });
      }
      if (!isOutro) {
        events.push({
          beat: startBeat + 1,
          duration: 0.18,
          note: null,
          instrument: 'snare',
          gain: isFinalChorus ? 0.32 : isChorus ? 0.3 : 0.24,
        });
        events.push({
          beat: startBeat + 3,
          duration: 0.18,
          note: null,
          instrument: 'snare',
          gain: isFinalChorus ? 0.34 : isChorus ? 0.32 : 0.26,
        });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 208개 노트, 보통 Lv.3, 교차 홀드 및 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 2, length: 1.5 },

  // 1절 A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 3 },
  { beat: 10, lane: 2 },
  { beat: 10.5, lane: 1 },
  { beat: 11, lane: 0 },
  { beat: 12, lane: 1 },
  { beat: 13, lane: 2 },
  { beat: 14, lane: 3, length: 1.5 },
  { beat: 16, lane: 3 },
  { beat: 16.5, lane: 2 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 0 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // 1절 A' 파트 (24~40박)
  { beat: 24, lane: 0 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 2 },
  { beat: 26.5, lane: 3 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 1 },
  { beat: 29, lane: 2 },
  { beat: 30, lane: 3, length: 1.5 },
  { beat: 32, lane: 0 },
  { beat: 32.5, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 33.5, lane: 3 },
  { beat: 34, lane: 2, length: 1.5 },
  { beat: 36, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 38, lane: 0, length: 1.5 },

  // 1절 프리코러스 (40~56박)
  { beat: 40, lane: 0 },
  { beat: 40.5, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 44, lane: 3 },
  { beat: 44.5, lane: 2 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 1, length: 1.5 },
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 50, lane: 2 },
  { beat: 51, lane: 3 },
  { beat: 52, lane: 2 },
  { beat: 52.5, lane: 3 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 1 },
  { beat: 54, lane: 0, length: 1.5 },
  { beat: 54, lane: 3, length: 1.5 },

  // 1절 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 1 },
  { beat: 58, lane: 2 },
  { beat: 58.5, lane: 3 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 0 },
  { beat: 60.5, lane: 1 },
  { beat: 61, lane: 2 },
  { beat: 61.5, lane: 3 },
  { beat: 62, lane: 2, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 2 },
  { beat: 66.5, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 3 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 1 },
  { beat: 69.5, lane: 2 },
  { beat: 70, lane: 3, length: 1.5 },

  // 1절 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 3 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 1 },
  { beat: 74.5, lane: 0 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 1 },
  { beat: 76, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 77.5, lane: 1 },
  { beat: 78, lane: 0, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 82.5, lane: 1 },
  { beat: 83, lane: 2 },
  { beat: 84, lane: 3 },
  { beat: 84.5, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 85.5, lane: 0 },
  { beat: 86, lane: 3, length: 1.5 },

  // 실내악 간주 (88~112박) - 우아한 호흡과 서정적 롱노트
  { beat: 88, lane: 1, length: 1.5 },
  { beat: 90, lane: 2, length: 1.5 },
  { beat: 92, lane: 3 },
  { beat: 94, lane: 2, length: 1.5 },
  { beat: 96, lane: 1 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 3 },
  { beat: 102, lane: 1, length: 1.5 },
  { beat: 104, lane: 0 },
  { beat: 106, lane: 1, length: 1.5 },
  { beat: 108, lane: 2 },
  { beat: 110, lane: 3, length: 1.5 },

  // 2절 A 변주 (112~128박)
  { beat: 112, lane: 0 },
  { beat: 113, lane: 1 },
  { beat: 113.5, lane: 2 },
  { beat: 114, lane: 1 },
  { beat: 116, lane: 1 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 3, length: 1.5 },
  { beat: 120, lane: 3 },
  { beat: 120.5, lane: 2 },
  { beat: 121, lane: 1 },
  { beat: 122, lane: 0 },
  { beat: 124, lane: 2 },
  { beat: 125, lane: 1 },
  { beat: 126, lane: 0, length: 1.5 },

  // 2절 A' 변주 (128~144박)
  { beat: 128, lane: 1 },
  { beat: 129, lane: 3 },
  { beat: 129.5, lane: 2 },
  { beat: 130, lane: 1 },
  { beat: 132, lane: 2 },
  { beat: 134, lane: 3, length: 1.5 },
  { beat: 136, lane: 0 },
  { beat: 137, lane: 1 },
  { beat: 138, lane: 2, length: 1.5 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 1 },
  { beat: 142, lane: 0, length: 1.5 },

  // 2절 프리코러스 (144~160박) - 팀파니 빌드업
  { beat: 144, lane: 0 },
  { beat: 144.5, lane: 1 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 3, length: 1.5 },
  { beat: 148, lane: 3 },
  { beat: 148.5, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 0, length: 1.5 },
  { beat: 152, lane: 0 },
  { beat: 153, lane: 1 },
  { beat: 154, lane: 2 },
  { beat: 155, lane: 3 },
  { beat: 156, lane: 2 },
  { beat: 156.5, lane: 3 },
  { beat: 157, lane: 2 },
  { beat: 157.5, lane: 1 },
  { beat: 158, lane: 0, length: 1.5 },
  { beat: 158, lane: 3, length: 1.5 },

  // 파이널 코러스 1 (160~176박) - 압도적 풀 스트링 협주
  { beat: 160, lane: 0 },
  { beat: 160, lane: 3 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 3 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 0 },
  { beat: 165, lane: 1 },
  { beat: 166, lane: 2, length: 1.5 },
  { beat: 168, lane: 1 },
  { beat: 168, lane: 2 },
  { beat: 169, lane: 0 },
  { beat: 169.5, lane: 1 },
  { beat: 170, lane: 3 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 3 },
  { beat: 172.5, lane: 2 },
  { beat: 173, lane: 1 },
  { beat: 174, lane: 3, length: 1.5 },

  // 파이널 코러스 2 (176~192박) - 정점의 클라이맥스
  { beat: 176, lane: 0 },
  { beat: 176, lane: 2 },
  { beat: 177, lane: 3 },
  { beat: 177.5, lane: 2 },
  { beat: 178, lane: 1 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 1 },
  { beat: 180, lane: 3 },
  { beat: 181, lane: 2 },
  { beat: 182, lane: 0, length: 1.5 },
  { beat: 184, lane: 0 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 186, lane: 0 },
  { beat: 187, lane: 1 },
  { beat: 188, lane: 3 },
  { beat: 188.5, lane: 2 },
  { beat: 189, lane: 1 },
  { beat: 190, lane: 0, length: 1.5 },
  { beat: 190, lane: 3, length: 1.5 },

  // 벨벳 커튼콜 피날레 (192~206.5박)
  { beat: 192, lane: 2 },
  { beat: 194, lane: 1, length: 1.5 },
  { beat: 196, lane: 2 },
  { beat: 198, lane: 3, length: 1.5 },
  { beat: 200, lane: 2 },
  { beat: 202, lane: 1, length: 1.5 },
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
  return chord.arp[1] || 'C5';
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

export const velvetViolin = {
  id: 'velvet-violin',
  title: '벨벳 세레나데',
  subtitle: 'Velvet Serenade',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#f9a8d4',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
