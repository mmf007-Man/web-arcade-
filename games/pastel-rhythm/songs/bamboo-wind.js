// 대나무 숲의 피리 - 바람 부는 대나무 숲을 가로지르는 동양 판타지 퓨전 오리지널 곡 및 4키 보통 채보

const BPM = 110;
const DURATION_SEC = 105;
// 모든 채보 노트 키음의 대표 주 멜로디 악기 (대금 피리)
const KEY_INSTRUMENT = 'flute';

// 코드 진행별 구성음 정의 (D 단조 / F 장조 5음계 계열: D, F, G, A, C)
const CHORDS = {
  Dm9: { bass: 'D2', pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Bbmaj7: { bass: 'Bb2', pad: ['Bb3', 'D4', 'F4', 'A4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Cadd9: { bass: 'C2', pad: ['C3', 'E3', 'G3', 'D4'], arp: ['C4', 'D4', 'G4', 'A4'] },
  Fmaj7: { bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'G4', 'A4', 'C5'] },
  Gm7: { bass: 'G2', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'A4', 'C5', 'D5'] },
  Am7: { bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A4', 'C5', 'D5', 'G5'] },
};

// 마디별 코드 진행 (총 48마디 = 192박, 110 BPM 기준 약 104.7초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~1, 0~8박): 바람이 불어오는 고요한 대나무 숲
  { bar: 0, chord: 'Dm9', section: 'intro' },
  { bar: 1, chord: 'Cadd9', section: 'intro' },
  // 1절 A 파트 (마디 2~5, 8~24박): 맑은 대금 주선율과 가야금 아르페지오
  { bar: 2, chord: 'Dm9', section: 'verseA' },
  { bar: 3, chord: 'Bbmaj7', section: 'verseA' },
  { bar: 4, chord: 'Cadd9', section: 'verseA' },
  { bar: 5, chord: 'Am7', section: 'verseA' },
  // 1절 A' 파트 (마디 6~9, 24~40박): 춤추는 대나무 잎, 유려한 8분음표 전개
  { bar: 6, chord: 'Gm7', section: 'verseB' },
  { bar: 7, chord: 'Am7', section: 'verseB' },
  { bar: 8, chord: 'Bbmaj7', section: 'verseB' },
  { bar: 9, chord: 'Cadd9', section: 'verseB' },
  // 1절 프리코러스 (마디 10~13, 40~56박): 대북과 스트링이 합류하는 점층적 고조
  { bar: 10, chord: 'Bbmaj7', section: 'pre' },
  { bar: 11, chord: 'Cadd9', section: 'pre' },
  { bar: 12, chord: 'Dm9', section: 'pre' },
  { bar: 13, chord: 'Cadd9', section: 'pre' },
  // 1절 코러스 1 (마디 14~17, 56~72박): 대숲을 가로지르는 웅장한 대금 메인 테마
  { bar: 14, chord: 'Dm9', section: 'chorus' },
  { bar: 15, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 16, chord: 'Fmaj7', section: 'chorus' },
  { bar: 17, chord: 'Cadd9', section: 'chorus' },
  // 1절 코러스 2 (마디 18~21, 72~88박): 고음역으로 비상하는 클라이맥스
  { bar: 18, chord: 'Gm7', section: 'chorus' },
  { bar: 19, chord: 'Bbmaj7', section: 'chorus' },
  { bar: 20, chord: 'Cadd9', section: 'chorus' },
  { bar: 21, chord: 'Dm9', section: 'chorus' },
  // 동양풍 간주 (마디 22~25, 88~104박): 가야금·대북·편경이 울리는 고요하고 웅장한 간주
  { bar: 22, chord: 'Bbmaj7', section: 'interlude' },
  { bar: 23, chord: 'Cadd9', section: 'interlude' },
  { bar: 24, chord: 'Dm9', section: 'interlude' },
  { bar: 25, chord: 'Am7', section: 'interlude' },
  // 2절 A 파트 (마디 26~29, 104~120박): 유려한 5음계 8분음표 변주
  { bar: 26, chord: 'Dm9', section: 'verse2A' },
  { bar: 27, chord: 'Bbmaj7', section: 'verse2A' },
  { bar: 28, chord: 'Fmaj7', section: 'verse2A' },
  { bar: 29, chord: 'Cadd9', section: 'verse2A' },
  // 2절 A' 파트 (마디 30~33, 120~136박): 5음계 8분음표 변주 전개
  { bar: 30, chord: 'Gm7', section: 'verse2B' },
  { bar: 31, chord: 'Am7', section: 'verse2B' },
  { bar: 32, chord: 'Bbmaj7', section: 'verse2B' },
  { bar: 33, chord: 'Cadd9', section: 'verse2B' },
  // 2절 빌드업 (마디 34~37, 136~152박): 대북과 스트링이 몰아치는 최종 도약
  { bar: 34, chord: 'Bbmaj7', section: 'pre2' },
  { bar: 35, chord: 'Cadd9', section: 'pre2' },
  { bar: 36, chord: 'Dm9', section: 'pre2' },
  { bar: 37, chord: 'Cadd9', section: 'pre2' },
  // 파이널 코러스 1 (마디 38~41, 152~168박): 장엄한 풀 스트링·대북 메인 테마
  { bar: 38, chord: 'Dm9', section: 'finalChorus' },
  { bar: 39, chord: 'Bbmaj7', section: 'finalChorus' },
  { bar: 40, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 41, chord: 'Cadd9', section: 'finalChorus' },
  // 파이널 코러스 2 (마디 42~45, 168~184박): 최고조 클라이맥스
  { bar: 42, chord: 'Gm7', section: 'finalChorus' },
  { bar: 43, chord: 'Bbmaj7', section: 'finalChorus' },
  { bar: 44, chord: 'Cadd9', section: 'finalChorus' },
  { bar: 45, chord: 'Dm9', section: 'finalChorus' },
  // 아웃트로 및 엔딩 (마디 46~47, 184~192박): 대나무 바람이 잦아드는 여운
  { bar: 46, chord: 'Cadd9', section: 'outro' },
  { bar: 47, chord: 'Dm9', section: 'ending' },
];

// 대금 피리(flute) 5음계 메인 멜로디 이벤트
const MELODY_EVENTS = [
  // 인트로 대금 독주 (0~8박)
  { beat: 0, duration: 1.0, note: 'A4', instrument: 'flute', gain: 0.24 },
  { beat: 1, duration: 0.5, note: 'C5', instrument: 'flute', gain: 0.24 },
  { beat: 1.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.26 },
  { beat: 2, duration: 1.5, note: 'F5', instrument: 'flute', gain: 0.26 },
  { beat: 4, duration: 1.0, note: 'G5', instrument: 'flute', gain: 0.26 },
  { beat: 5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.26 },
  { beat: 5.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.26 },
  { beat: 6, duration: 1.5, note: 'C5', instrument: 'flute', gain: 0.28 },

  // A 파트 (8~24박)
  { beat: 8, duration: 0.85, note: 'D5', instrument: 'flute', gain: 0.28 },
  { beat: 9, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 9.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 10, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 11, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 12, duration: 0.85, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 13, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 13.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 14, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 16, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 17, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 18, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 19, duration: 0.85, note: 'D5', instrument: 'flute', gain: 0.28 },
  { beat: 20, duration: 0.85, note: 'C5', instrument: 'flute', gain: 0.28 },
  { beat: 21, duration: 0.85, note: 'D5', instrument: 'flute', gain: 0.28 },
  { beat: 22, duration: 1.5, note: 'A4', instrument: 'flute', gain: 0.28 },

  // A' 파트 (24~40박)
  { beat: 24, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 25, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 25.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 26, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 27, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 28, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 29, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 29.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 30, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 32, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 32.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 33, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 34, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 36, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 36.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 37, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 37.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 38, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.3 },

  // 프리코러스 (40~56박)
  { beat: 40, duration: 0.85, note: 'F5', instrument: 'flute', gain: 0.3 },
  { beat: 41, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 41.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 42, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 44, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 45, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 45.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 46, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 48, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 48.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 49, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 50, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 50.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 51, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 52, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 53, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 54, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.34 },

  // 코러스 1 (56~72박) - 대금 메인 후크
  { beat: 56, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 57, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 57.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 58, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 59, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 60, duration: 0.85, note: 'F5', instrument: 'flute', gain: 0.3 },
  { beat: 61, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 61.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 62, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 64, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 65, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 65.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 66, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 67, duration: 0.85, note: 'F5', instrument: 'flute', gain: 0.3 },
  { beat: 68, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 68.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 69, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 69.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 70, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.32 },

  // 코러스 2 (72~88박) - 클라이맥스
  { beat: 72, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 73, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 73.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 74, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.35 },
  { beat: 75, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 76, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 76.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 77, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.35 },
  { beat: 77.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 78, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.35 },
  { beat: 80, duration: 0.9, note: 'D6', instrument: 'flute', gain: 0.35 },
  { beat: 81, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 81.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 82, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 84, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 85, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 85.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 86, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.34 },

  // 동양풍 간주 (88~104박) - 고요하고 웅장한 대금 독주와 여백
  { beat: 88, duration: 1.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 90, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 92, duration: 1.0, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 93, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 93.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.28 },
  { beat: 94, duration: 1.5, note: 'C5', instrument: 'flute', gain: 0.28 },
  { beat: 96, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.3 },
  { beat: 98, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 100, duration: 1.0, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 101, duration: 1.0, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 102, duration: 1.5, note: 'G5', instrument: 'flute', gain: 0.3 },

  // 2절 A 파트 (104~120박) - 유려한 5음계 8분음표 변주
  { beat: 104, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.28 },
  { beat: 104.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 105, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 106, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 106.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 107, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 108, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 109, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 109.5, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 110, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.3 },
  { beat: 112, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 112.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 113, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 114, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 116, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 116.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 117, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 118, duration: 1.5, note: 'D5', instrument: 'flute', gain: 0.3 },

  // 2절 A' 파트 (120~136박) - 5음계 8분음표 변주 전개
  { beat: 120, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 120.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 121, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 122, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 123, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 124, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 124.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 125, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 126, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 128, duration: 0.5, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 128.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 129, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 129.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 130, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 132, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 132.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.3 },
  { beat: 133, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 134, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.32 },

  // 2절 빌드업 (136~152박) - 파이널 코러스로 향하는 점층적 고조
  { beat: 136, duration: 0.85, note: 'F5', instrument: 'flute', gain: 0.3 },
  { beat: 137, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 137.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 138, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 140, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 141, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 141.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 142, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 144, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 144.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 145, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 146, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.32 },
  { beat: 146.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 147, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.3 },
  { beat: 148, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 148.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 149, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 150, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.36 },

  // 파이널 코러스 1 (152~168박) - 장엄한 대금 메인 테마
  { beat: 152, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 153, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 153.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 154, duration: 0.85, note: 'F6', instrument: 'flute', gain: 0.36 },
  { beat: 155, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.34 },
  { beat: 156, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 157, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 157.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 158, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 160, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 161, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.32 },
  { beat: 161.5, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 162, duration: 0.85, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 163, duration: 0.85, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 164, duration: 0.5, note: 'G5', instrument: 'flute', gain: 0.32 },
  { beat: 164.5, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 165, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 165.5, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 166, duration: 1.5, note: 'C6', instrument: 'flute', gain: 0.35 },

  // 파이널 코러스 2 (168~184박) - 최고조 클라이맥스
  { beat: 168, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.34 },
  { beat: 169, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 169.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 170, duration: 0.85, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 171, duration: 0.85, note: 'F6', instrument: 'flute', gain: 0.36 },
  { beat: 172, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.35 },
  { beat: 172.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 173, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.36 },
  { beat: 173.5, duration: 0.5, note: 'F6', instrument: 'flute', gain: 0.36 },
  { beat: 174, duration: 1.5, note: 'G6', instrument: 'flute', gain: 0.38 },
  { beat: 176, duration: 0.9, note: 'F6', instrument: 'flute', gain: 0.36 },
  { beat: 177, duration: 0.5, note: 'D6', instrument: 'flute', gain: 0.35 },
  { beat: 177.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.34 },
  { beat: 178, duration: 1.5, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 180, duration: 0.85, note: 'G5', instrument: 'flute', gain: 0.34 },
  { beat: 181, duration: 0.5, note: 'A5', instrument: 'flute', gain: 0.34 },
  { beat: 181.5, duration: 0.5, note: 'C6', instrument: 'flute', gain: 0.35 },
  { beat: 182, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.36 },

  // 아웃트로 및 엔딩 (184~192박) - 대나무 바람이 잦아드는 여운
  { beat: 184, duration: 0.9, note: 'G5', instrument: 'flute', gain: 0.28 },
  { beat: 185, duration: 0.9, note: 'F5', instrument: 'flute', gain: 0.28 },
  { beat: 186, duration: 1.5, note: 'C5', instrument: 'flute', gain: 0.28 },
  { beat: 188, duration: 2.5, note: 'D5', instrument: 'flute', gain: 0.3 },
];

// 반주(가야금 아르페지오, 오케스트라 스트링, 대북, 베이스, 편경, 드럼) 및 미매핑 멜로디 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerseA = item.section === 'verseA';
    const isVerseB = item.section === 'verseB';
    const isPre = item.section === 'pre' || item.section === 'pre2';
    const isPre2 = item.section === 'pre2';
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isInterlude = item.section === 'interlude';
    const isVerse2 = item.section === 'verse2A' || item.section === 'verse2B';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';

    // 웅장한 동양 오케스트라 스트링 패드
    if (!isIntro) {
      const stringGain = isFinalChorus
        ? 0.19
        : isChorus
          ? 0.16
          : isPre
            ? 0.13
            : isInterlude
              ? 0.11
              : isVerseB || isVerse2 || isEnding
                ? 0.1
                : 0.08;
      for (const padNote of chord.pad) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.8 : 3.6,
          note: padNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
      // 파이널 코러스에서는 상위 화음 스트링 레이어를 보강 (중복 음 방지)
      if (isFinalChorus && !chord.pad.includes(chord.arp[3])) {
        events.push({
          beat: startBeat,
          duration: 3.6,
          note: chord.arp[3],
          instrument: 'strings',
          gain: 0.12,
        });
      }
    }

    // 가야금/고쟁 8분음표 아르페지오
    if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.5,
          duration: 1.4,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.13 - idx * 0.015,
        });
      });
    } else {
      const arpOffsets = isIntro || isOutro
        ? [0, 0.5, 1, 2, 2.5, 3]
        : [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
      const arpOrder = isInterlude ? [0, 1, 2, 3, 2, 3, 1, 2] : [0, 1, 2, 3, 2, 1, 3, 2];
      arpOffsets.forEach((offset, idx) => {
        const arpNote = chord.arp[arpOrder[idx % arpOrder.length]];
        events.push({
          beat: startBeat + offset,
          duration: isInterlude ? 0.85 : 0.55,
          note: arpNote,
          instrument: 'pluck',
          gain: isFinalChorus
            ? 0.15
            : isChorus || isInterlude
              ? 0.14
              : isPre || isVerse2
                ? 0.12
                : 0.1,
        });
      });
    }

    // 편경(bell) 맑은 동양 포인트
    if (item.bar === 0) {
      events.push({ beat: startBeat, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.16 });
    } else if (isInterlude) {
      events.push({ beat: startBeat, duration: 1.8, note: chord.arp[3], instrument: 'bell', gain: 0.2 });
      if (item.bar % 2 === 0) {
        events.push({ beat: startBeat + 2, duration: 1.5, note: chord.arp[2], instrument: 'bell', gain: 0.16 });
      }
    } else if (isVerse2 && (item.bar === 26 || item.bar === 30)) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.arp[3], instrument: 'bell', gain: 0.16 });
    } else if (isPre && item.bar % 2 === 0) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.arp[3], instrument: 'bell', gain: 0.18 });
    } else if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.arp[3], instrument: 'bell', gain: 0.22 });
      if (item.bar % 2 === 0) {
        events.push({ beat: startBeat + 2, duration: 1.2, note: chord.arp[2], instrument: 'bell', gain: 0.17 });
      }
    } else if (isChorus && item.bar % 2 === 0) {
      events.push({ beat: startBeat, duration: 1.4, note: chord.arp[3], instrument: 'bell', gain: 0.2 });
      events.push({ beat: startBeat + 2, duration: 1.2, note: chord.arp[2], instrument: 'bell', gain: 0.15 });
    } else if (isOutro) {
      events.push({ beat: startBeat, duration: 1.8, note: 'A5', instrument: 'bell', gain: 0.16 });
    } else if (isEnding) {
      events.push({ beat: startBeat, duration: 3.4, note: 'D6', instrument: 'bell', gain: 0.22 });
    }

    // 깊은 베이스 라인
    if (!isIntro) {
      events.push({
        beat: startBeat,
        duration: isEnding || isOutro || isInterlude ? 3.5 : 1.6,
        note: chord.bass,
        instrument: 'bass',
        gain: isFinalChorus ? 0.36 : isChorus ? 0.34 : isInterlude ? 0.28 : 0.26,
      });
      if (!isOutro && !isEnding && !isInterlude) {
        events.push({
          beat: startBeat + 2,
          duration: 1.6,
          note: chord.bass,
          instrument: 'bass',
          gain: isFinalChorus ? 0.32 : isChorus ? 0.3 : 0.22,
        });
      }
    }

    // 장엄한 대북(drum)
    if (isInterlude) {
      events.push({ beat: startBeat, duration: 0.85, note: chord.bass, instrument: 'drum', gain: 0.46 });
      events.push({ beat: startBeat + 2.5, duration: 0.65, note: chord.bass, instrument: 'drum', gain: 0.34 });
    } else if (isPre) {
      events.push({ beat: startBeat, duration: 0.65, note: chord.bass, instrument: 'drum', gain: 0.42 });
      if (isPre2 && item.bar >= 36) {
        events.push({ beat: startBeat + 2, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.36 });
      }
      events.push({ beat: startBeat + 3, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.34 });
    } else if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 0.75, note: chord.bass, instrument: 'drum', gain: 0.54 });
      events.push({ beat: startBeat + 1.5, duration: 0.55, note: chord.bass, instrument: 'drum', gain: 0.4 });
      events.push({ beat: startBeat + 2.5, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.38 });
      events.push({ beat: startBeat + 3, duration: 0.65, note: chord.bass, instrument: 'drum', gain: 0.48 });
    } else if (isChorus) {
      events.push({ beat: startBeat, duration: 0.7, note: chord.bass, instrument: 'drum', gain: 0.5 });
      events.push({ beat: startBeat + 1.5, duration: 0.5, note: chord.bass, instrument: 'drum', gain: 0.35 });
      events.push({ beat: startBeat + 3, duration: 0.6, note: chord.bass, instrument: 'drum', gain: 0.44 });
    } else if (isOutro || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 1.4 : 0.7,
        note: chord.bass,
        instrument: 'drum',
        gain: isEnding ? 0.4 : 0.3,
      });
    }

    // 퓨전 리듬 드럼 (킥, 스네어, 하이햇) - 간주에서는 쉬어 전통 동양풍 질감 강조
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.42 });
      continue;
    }

    if (!isIntro && !isInterlude) {
      const hatStep = isVerseA || isOutro ? 1 : 0.5;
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
    }

    if (!isIntro && !isOutro && !isInterlude) {
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      if (isAnyChorus) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      if (item.bar === 13 || item.bar === 37) {
        events.push({ beat: startBeat + 3.5, duration: 0.16, note: null, instrument: 'snare', gain: 0.26 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (풀버전 210개 노트, 롱노트 및 동시타 포함, 교차 홀드 및 동일 레인 겹침 없음)
const NOTES = [
  // 인트로 워밍업 (4~8박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6, lane: 3, length: 1.5 },

  // A 파트 (8~24박)
  { beat: 8, lane: 1 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 3 },
  { beat: 10, lane: 2 },
  { beat: 11, lane: 1 },
  { beat: 12, lane: 0 },
  { beat: 13, lane: 1 },
  { beat: 13.5, lane: 2 },
  { beat: 14, lane: 3, length: 1.5 },
  { beat: 16, lane: 2 },
  { beat: 17, lane: 3 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 1 },
  { beat: 21, lane: 2 },
  { beat: 22, lane: 1, length: 1.5 },

  // A' 파트 (24~40박)
  { beat: 24, lane: 0 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 3 },
  { beat: 27, lane: 2 },
  { beat: 28, lane: 1 },
  { beat: 29, lane: 2 },
  { beat: 29.5, lane: 3 },
  { beat: 30, lane: 2, length: 1.5 },
  { beat: 32, lane: 0 },
  { beat: 32.5, lane: 1 },
  { beat: 33, lane: 2 },
  { beat: 34, lane: 3, length: 1.5 },
  { beat: 36, lane: 2 },
  { beat: 36.5, lane: 1 },
  { beat: 37, lane: 2 },
  { beat: 37.5, lane: 3 },
  { beat: 38, lane: 2, length: 1.5 },

  // 프리코러스 (40~56박)
  { beat: 40, lane: 1 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 2, length: 1.5 },
  { beat: 44, lane: 0 },
  { beat: 45, lane: 1 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 3, length: 1.5 },
  { beat: 48, lane: 1 },
  { beat: 48.5, lane: 2 },
  { beat: 49, lane: 3 },
  { beat: 50, lane: 2 },
  { beat: 50.5, lane: 1 },
  { beat: 51, lane: 0 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 2 },
  { beat: 54, lane: 1, length: 1.5 },
  { beat: 54, lane: 2, length: 1.5 },

  // 코러스 1 (56~72박)
  { beat: 56, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 57.5, lane: 3 },
  { beat: 58, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 60, lane: 0 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 2 },
  { beat: 62, lane: 3, length: 1.5 },
  { beat: 64, lane: 1 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 0 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 67, lane: 2 },
  { beat: 68, lane: 1 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 3 },
  { beat: 69.5, lane: 2 },
  { beat: 70, lane: 1, length: 1.5 },

  // 코러스 2 (72~88박)
  { beat: 72, lane: 0 },
  { beat: 72, lane: 2 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 75, lane: 2 },
  { beat: 76, lane: 1 },
  { beat: 76.5, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 3, length: 1.5 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81, lane: 2 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0, length: 1.5 },
  { beat: 84, lane: 1 },
  { beat: 85, lane: 2 },
  { beat: 85.5, lane: 3 },
  { beat: 86, lane: 2, length: 1.5 },

  // 동양풍 간주 (88~104박) - 고요한 여백과 롱노트
  { beat: 88, lane: 1, length: 1.5 },
  { beat: 90, lane: 2, length: 1.5 },
  { beat: 92, lane: 3 },
  { beat: 93, lane: 2 },
  { beat: 93.5, lane: 1 },
  { beat: 94, lane: 0, length: 1.5 },
  { beat: 96, lane: 1, length: 1.5 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 3 },
  { beat: 101, lane: 2 },
  { beat: 102, lane: 1, length: 1.5 },

  // 2절 A 파트 (104~120박) - 유려한 5음계 8분음표 변주
  { beat: 104, lane: 0 },
  { beat: 104.5, lane: 1 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 1 },
  { beat: 106.5, lane: 2 },
  { beat: 107, lane: 3 },
  { beat: 108, lane: 2 },
  { beat: 109, lane: 1 },
  { beat: 109.5, lane: 0 },
  { beat: 110, lane: 1, length: 1.5 },
  { beat: 112, lane: 0 },
  { beat: 112.5, lane: 1 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 3, length: 1.5 },
  { beat: 116, lane: 2 },
  { beat: 116.5, lane: 3 },
  { beat: 117, lane: 2 },
  { beat: 118, lane: 1, length: 1.5 },

  // 2절 A' 파트 (120~136박) - 5음계 8분음표 변주 전개
  { beat: 120, lane: 0 },
  { beat: 120.5, lane: 1 },
  { beat: 121, lane: 2 },
  { beat: 122, lane: 1 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 1 },
  { beat: 124.5, lane: 2 },
  { beat: 125, lane: 3 },
  { beat: 126, lane: 2, length: 1.5 },
  { beat: 128, lane: 0 },
  { beat: 128.5, lane: 1 },
  { beat: 129, lane: 2 },
  { beat: 129.5, lane: 3 },
  { beat: 130, lane: 2, length: 1.5 },
  { beat: 132, lane: 3 },
  { beat: 132.5, lane: 2 },
  { beat: 133, lane: 1 },
  { beat: 134, lane: 2, length: 1.5 },

  // 2절 빌드업 (136~152박)
  { beat: 136, lane: 1 },
  { beat: 137, lane: 2 },
  { beat: 137.5, lane: 3 },
  { beat: 138, lane: 2, length: 1.5 },
  { beat: 140, lane: 0 },
  { beat: 141, lane: 1 },
  { beat: 141.5, lane: 2 },
  { beat: 142, lane: 3, length: 1.5 },
  { beat: 144, lane: 1 },
  { beat: 144.5, lane: 2 },
  { beat: 145, lane: 3 },
  { beat: 146, lane: 2 },
  { beat: 146.5, lane: 1 },
  { beat: 147, lane: 0 },
  { beat: 148, lane: 1 },
  { beat: 148.5, lane: 2 },
  { beat: 149, lane: 3 },
  { beat: 150, lane: 1, length: 1.5 },
  { beat: 150, lane: 2, length: 1.5 },

  // 파이널 코러스 1 (152~168박)
  { beat: 152, lane: 0 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 2 },
  { beat: 153.5, lane: 3 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 0 },
  { beat: 157, lane: 1 },
  { beat: 157.5, lane: 2 },
  { beat: 158, lane: 3, length: 1.5 },
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 0 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 3 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 0 },
  { beat: 164.5, lane: 1 },
  { beat: 165, lane: 2 },
  { beat: 165.5, lane: 3 },
  { beat: 166, lane: 2, length: 1.5 },

  // 파이널 코러스 2 (168~184박)
  { beat: 168, lane: 0 },
  { beat: 168, lane: 2 },
  { beat: 169, lane: 1 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 3 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 1 },
  { beat: 172.5, lane: 2 },
  { beat: 173, lane: 3 },
  { beat: 173.5, lane: 2 },
  { beat: 174, lane: 3, length: 1.5 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0, length: 1.5 },
  { beat: 180, lane: 1 },
  { beat: 181, lane: 2 },
  { beat: 181.5, lane: 3 },
  { beat: 182, lane: 2, length: 1.5 },

  // 아웃트로 및 엔딩 (184~192박)
  { beat: 184, lane: 1 },
  { beat: 185, lane: 2 },
  { beat: 186, lane: 3, length: 1.5 },
  { beat: 188, lane: 0, length: 2.5 },
  { beat: 188, lane: 3, length: 2.5 },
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

export const bambooWind = {
  id: 'bamboo-wind',
  title: '대나무 숲의 피리',
  subtitle: 'Bamboo Wind',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#6ee7b7',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
