// 천상의 협주곡 - 웅장한 바이올린 & 플루트 클래식 협주곡(보스 악장) 오리지널 곡 및 4키 채보

const BPM = 140;
const DURATION_SEC = 55;
const KEY_INSTRUMENT = 'violin';

// 코드 진행별 구성음 정의 (D단조 ~ F장조 ~ 피카르디 D장조 피날레)
const CHORDS = {
  Dm: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F3', 'A3', 'D4'],
    arp: ['D4', 'F4', 'A4', 'D5'],
  },
  Bb: {
    bass: 'Bb2',
    timpani: 'Bb2',
    pad: ['Bb2', 'D3', 'F3', 'Bb3'],
    arp: ['Bb3', 'D4', 'F4', 'Bb4'],
  },
  Gm7: {
    bass: 'G2',
    timpani: 'G2',
    pad: ['G3', 'Bb3', 'D4', 'F4'],
    arp: ['G4', 'Bb4', 'D5', 'F5'],
  },
  A7: {
    bass: 'A2',
    timpani: 'A2',
    pad: ['A3', 'C#4', 'E4', 'G4'],
    arp: ['A4', 'C#5', 'E5', 'G5'],
  },
  C: {
    bass: 'C2',
    timpani: 'C2',
    pad: ['C3', 'E3', 'G3', 'C4'],
    arp: ['C4', 'E4', 'G4', 'C5'],
  },
  F: {
    bass: 'F2',
    timpani: 'F2',
    pad: ['F3', 'A3', 'C4', 'F4'],
    arp: ['F4', 'A4', 'C5', 'F5'],
  },
  D: {
    bass: 'D2',
    timpani: 'D2',
    pad: ['D3', 'F#3', 'A3', 'D4'],
    arp: ['D4', 'F#4', 'A4', 'D5'],
  },
};

// 마디별 코드 진행 (총 31마디 = 124박, 약 53.1초 + 여운)
const PROGRESSION = [
  // 인트로 - 천상의 서곡 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'intro' },
  { bar: 1, chord: 'Bb', section: 'intro' },
  { bar: 2, chord: 'Gm7', section: 'intro' },
  { bar: 3, chord: 'A7', section: 'intro' },
  // 제1주제 - 폭풍의 서막 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Dm', section: 'themeA' },
  { bar: 5, chord: 'C', section: 'themeA' },
  { bar: 6, chord: 'Bb', section: 'themeA' },
  { bar: 7, chord: 'A7', section: 'themeA' },
  // 제2주제 - 천사의 대화 (마디 8~11, 32~48박)
  { bar: 8, chord: 'F', section: 'themeB' },
  { bar: 9, chord: 'C', section: 'themeB' },
  { bar: 10, chord: 'Dm', section: 'themeB' },
  { bar: 11, chord: 'A7', section: 'themeB' },
  // 발전부 - 바로크 카덴차 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Gm7', section: 'dev' },
  { bar: 13, chord: 'Dm', section: 'dev' },
  { bar: 14, chord: 'Bb', section: 'dev' },
  { bar: 15, chord: 'A7', section: 'devBuild' },
  // 클라이맥스 1 - 천상의 협주 (마디 16~19, 64~80박)
  { bar: 16, chord: 'Dm', section: 'chorus1' },
  { bar: 17, chord: 'Bb', section: 'chorus1' },
  { bar: 18, chord: 'F', section: 'chorus1' },
  { bar: 19, chord: 'C', section: 'chorus1' },
  // 클라이맥스 2 - 파가니니 폭풍 (마디 20~23, 80~96박)
  { bar: 20, chord: 'Gm7', section: 'chorus2' },
  { bar: 21, chord: 'Dm', section: 'chorus2' },
  { bar: 22, chord: 'Bb', section: 'chorus2' },
  { bar: 23, chord: 'A7', section: 'chorus2' },
  // 코다 - 성스러운 승천 (마디 24~27, 96~112박)
  { bar: 24, chord: 'Dm', section: 'coda' },
  { bar: 25, chord: 'Bb', section: 'coda' },
  { bar: 26, chord: 'C', section: 'coda' },
  { bar: 27, chord: 'Dm', section: 'coda' },
  // 피날레 - 빛의 대단원 (마디 28~30, 112~124박)
  { bar: 28, chord: 'Bb', section: 'finale' },
  { bar: 29, chord: 'A7', section: 'finaleBuild' },
  { bar: 30, chord: 'D', section: 'ending' },
];

// 솔로 바이올린 메인 멜로디 이벤트 (채보 노트 키음으로 1:1 매핑)
const MELODY_EVENTS = [
  // 인트로 솔로 등장 (4~16박)
  { beat: 4, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 5, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 6, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 7, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 8, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 9, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 10, duration: 1.4, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 12, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 12, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.26 },
  { beat: 13, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 13.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 14, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 14.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.3 },
  { beat: 15, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 15.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },

  // 제1주제 - 폭풍의 서막 (16~32박)
  { beat: 16, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 16, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 16.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 17, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 17.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 18, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 18.25, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 18.5, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 18.75, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 19, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 20, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 21, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 22, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 22.5, duration: 0.45, note: 'B5', instrument: 'violin', gain: 0.28 },
  { beat: 23, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 23.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 24, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 24, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 24.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 25, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 25.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 26, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 26.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 26.5, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 26.75, duration: 0.22, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 27, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 28, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 29, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 30, duration: 1.4, note: 'A5', instrument: 'violin', gain: 0.32 },

  // 제2주제 - 천사의 대화 (32~48박, F장조)
  { beat: 32, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 32, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.26 },
  { beat: 32.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 33, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 34, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 35, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 36, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 37, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 38, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 39, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 40, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 40, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.26 },
  { beat: 41, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 41.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 42, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 43, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 44, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 44.25, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.3 },
  { beat: 44.5, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 44.75, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 45, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.28 },
  { beat: 46, duration: 1.4, note: 'A5', instrument: 'violin', gain: 0.32 },

  // 발전부 - 바로크 카덴차 (48~64박)
  { beat: 48, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 48, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 49, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 49.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 50, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 50.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 50.5, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 50.75, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 51, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 52, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 53, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 54, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 54.25, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 54.5, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 54.75, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 55, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 56, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 57, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 58, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.3 },
  { beat: 58.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 59, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 59.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 60, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.34 },
  { beat: 60, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 61, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 61.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 62, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 62.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 62.5, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 62.75, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.34 },
  { beat: 63, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },

  // 클라이맥스 1 - 천상의 협주 (64~80박)
  { beat: 64, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 64, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 64.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 65, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 65.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 66, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 66.5, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 67, duration: 0.45, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 67.5, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 68, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 68, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 68.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 69, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 69.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 70, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 70.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 70.5, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 70.75, duration: 0.22, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 71, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 72, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.36 },
  { beat: 72, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 73, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 74, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 74.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 75, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 76, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 76.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 77, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 77.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 78, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 79, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.34 },

  // 클라이맥스 2 - 파가니니 폭풍 (80~96박)
  { beat: 80, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 80, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 80.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 81, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 81.5, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 82, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 82.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 82.5, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 82.75, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 83, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 83.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 84, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 84, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.3 },
  { beat: 84.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 85, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 85.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 86, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 86.25, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 86.5, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 86.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 87, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 88, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 88, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 88.5, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 89, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 89.5, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 90, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 90.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 91, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 91.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 92, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 92.25, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 92.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 92.75, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 93, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 93.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 94, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 94.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 95, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },

  // 코다 - 성스러운 승천 (96~112박)
  { beat: 96, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 96, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 97, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 98, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 99, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 100, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 101, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 102, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 103, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 104, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 104, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.28 },
  { beat: 105, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 106, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 106.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 107, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 108, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 108.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 109, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 109.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 110, duration: 1.4, note: 'D6', instrument: 'violin', gain: 0.36 },

  // 피날레 - 빛의 대단원 (112~123박)
  { beat: 112, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 112, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 112.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 113, duration: 0.45, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 113.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 114, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 114.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 115, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 116, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 116.25, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 116.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 116.75, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 117, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 117.25, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 117.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 117.75, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 118, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 118.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 119, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.38 },
  { beat: 120, duration: 3.0, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 120, duration: 3.0, note: 'F#5', instrument: 'violin', gain: 0.32 },
];

// 화려한 플루트 대선율 및 오케스트라 응답 이벤트
const FLUTE_COUNTER_EVENTS = [
  // 서곡 플루트 인트로 (0~4박)
  { beat: 0, duration: 1.4, note: 'A5', instrument: 'flute', gain: 0.2 },
  { beat: 1.5, duration: 0.45, note: 'Bb5', instrument: 'flute', gain: 0.18 },
  { beat: 2, duration: 0.9, note: 'A5', instrument: 'flute', gain: 0.2 },
  { beat: 3, duration: 0.9, note: 'F5', instrument: 'flute', gain: 0.18 },

  // 제1주제 응답 (19~31박)
  { beat: 19, duration: 0.9, note: 'Bb5', instrument: 'flute', gain: 0.18 },
  { beat: 27, duration: 0.9, note: 'G5', instrument: 'flute', gain: 0.18 },
  { beat: 30, duration: 0.9, note: 'C#6', instrument: 'flute', gain: 0.2 },
  { beat: 31, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.2 },

  // 제2주제 - 천사의 대화 (32~48박, 바이올린과 교차 화답)
  { beat: 34, duration: 0.45, note: 'F6', instrument: 'flute', gain: 0.22 },
  { beat: 34.5, duration: 0.45, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 35, duration: 0.9, note: 'C6', instrument: 'flute', gain: 0.22 },
  { beat: 38, duration: 0.45, note: 'G5', instrument: 'flute', gain: 0.2 },
  { beat: 38.5, duration: 0.45, note: 'C6', instrument: 'flute', gain: 0.22 },
  { beat: 39, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.22 },
  { beat: 42, duration: 0.45, note: 'A5', instrument: 'flute', gain: 0.2 },
  { beat: 42.5, duration: 0.45, note: 'D6', instrument: 'flute', gain: 0.22 },
  { beat: 43, duration: 0.9, note: 'F6', instrument: 'flute', gain: 0.22 },
  { beat: 46, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.22 },
  { beat: 47, duration: 0.9, note: 'C#6', instrument: 'flute', gain: 0.2 },

  // 클라이맥스 1 고음 플루트 대선율 (64~80박)
  { beat: 64, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 66, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 68, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 70, duration: 1.8, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 72, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 74, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 76, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 78, duration: 1.8, note: 'E6', instrument: 'flute', gain: 0.19 },

  // 클라이맥스 2 화려한 응답 (80~96박)
  { beat: 80, duration: 1.5, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 82, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 84, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 86, duration: 1.5, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 88, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 90, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 92, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 94, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.22 },

  // 코다 & 피날레 승천 플루트 (96~123박)
  { beat: 96, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 98, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 100, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 104, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 108, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 112, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 116, duration: 1.8, note: 'E6', instrument: 'flute', gain: 0.21 },
  { beat: 118, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 120, duration: 3.4, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 120.5, duration: 2.8, note: 'F#6', instrument: 'flute', gain: 0.18 },
];

// 반주(오케스트라 스트링, 플루트 대선율, 하프 아르페지오, 팀파니, 베이스, 종소리, 퍼커션) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = [
    ...MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index)),
    ...FLUTE_COUNTER_EVENTS,
  ];

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isThemeA = item.section === 'themeA';
    const isThemeB = item.section === 'themeB';
    const isDev = item.section === 'dev' || item.section === 'devBuild';
    const isChorus = item.section === 'chorus1' || item.section === 'chorus2';
    const isCoda = item.section === 'coda';
    const isFinale = item.section === 'finale' || item.section === 'finaleBuild';
    const isEnding = item.section === 'ending';
    const isBuild = item.section === 'devBuild' || item.section === 'finaleBuild';

    // 웅장한 풀 오케스트라 스트링 패드
    const stringGain = isChorus || isFinale || isEnding ? 0.14 : isDev || isCoda ? 0.12 : 0.1;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: padNote,
        instrument: 'strings',
        gain: stringGain,
      });
    }

    // 바로크 하프/쳄발로 고속 아르페지오 (8분음표 패턴)
    if (!isEnding) {
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];
      const arpGain = isChorus || isFinale ? 0.13 : isIntro ? 0.1 : 0.11;
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[arpPattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.35,
          note: arpNote,
          instrument: 'pluck',
          gain: arpGain,
        });
      }
    } else {
      // 피날레 D장조 하프 웅장한 상승 아르페지오
      const finaleArp = ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'];
      finaleArp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.25,
          duration: 2.2,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.15,
        });
      });
    }

    // 묵직한 저음 베이스
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.6,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.36,
      });
    } else if (isIntro) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.26,
      });
    } else {
      const bassStep = isChorus || isFinale ? 1 : 2;
      const bassGain = isChorus || isFinale ? 0.33 : 0.28;
      for (let offset = 0; offset < 4; offset += bassStep) {
        events.push({
          beat: startBeat + offset,
          duration: bassStep === 1 ? 0.85 : 1.7,
          note: chord.bass,
          instrument: 'bass',
          gain: offset === 0 ? bassGain : bassGain * 0.85,
        });
      }
    }

    // 천상의 종소리 (주요 마디 전환점 및 피날레)
    if (item.bar === 0 || item.bar === 8 || item.bar === 16 || item.bar === 20 || item.bar === 24 || item.bar === 28) {
      events.push({
        beat: startBeat,
        duration: 2.4,
        note: chord.arp[3],
        instrument: 'bell',
        gain: isChorus || isFinale ? 0.2 : 0.16,
      });
    }
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.6, note: 'D6', instrument: 'bell', gain: 0.24 });
      events.push({ beat: startBeat + 0.5, duration: 3.0, note: 'A5', instrument: 'bell', gain: 0.18 });
      events.push({ beat: startBeat + 1.0, duration: 2.5, note: 'F#5', instrument: 'bell', gain: 0.18 });
    }

    // 강렬한 팀파니 (임팩트 & 빌드업 크레센도 롤)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.timpani, instrument: 'drum', gain: 0.48 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.5 });
      continue;
    }

    if (isBuild) {
      // 클라이맥스/피날레 직전 8분음표 팀파니 크레센도 롤
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.4,
          note: chord.timpani,
          instrument: 'drum',
          gain: 0.2 + step * 0.032,
        });
      }
    } else if (isIntro) {
      if (item.bar === 0 || item.bar === 2) {
        events.push({ beat: startBeat, duration: 1.1, note: chord.timpani, instrument: 'drum', gain: 0.34 });
      }
    } else {
      events.push({
        beat: startBeat,
        duration: 0.9,
        note: chord.timpani,
        instrument: 'drum',
        gain: isChorus || isFinale ? 0.42 : 0.32,
      });
      if (isChorus || isFinale || isCoda) {
        events.push({
          beat: startBeat + 2.5,
          duration: 0.65,
          note: chord.timpani,
          instrument: 'drum',
          gain: 0.3,
        });
      }
    }

    // 오케스트라 행진 퍼커션 (킥, 스네어, 하이햇)
    if (isIntro && item.bar < 2) {
      continue;
    }

    // 하이햇 (8분음표 추진력)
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

    if (!isIntro) {
      // 킥
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.46 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      if (isChorus || isFinale) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
        events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.34 });
      }

      // 행진 스네어 리듬
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      if (isThemeA || isThemeB || isDev || isChorus || isCoda || isFinale) {
        events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'snare', gain: 0.2 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 208개 노트, 양손 동시타 17회, 교차 홀드 0건, 동일 레인 겹침 0건)
const NOTES = [
  // 인트로 솔로 등장 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 6, lane: 3 },
  { beat: 7, lane: 2 },
  { beat: 8, lane: 0 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 1, length: 1.5 },
  { beat: 12, lane: 0 },
  { beat: 12, lane: 3 },
  { beat: 13, lane: 2 },
  { beat: 13.5, lane: 1 },
  { beat: 14, lane: 0 },
  { beat: 14.5, lane: 1 },
  { beat: 15, lane: 2 },
  { beat: 15.5, lane: 3 },

  // 제1주제 - 폭풍의 서막 (16~32박)
  { beat: 16, lane: 0 },
  { beat: 16, lane: 3 },
  { beat: 16.5, lane: 2 },
  { beat: 17, lane: 1 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 3 },
  { beat: 18.25, lane: 2 },
  { beat: 18.5, lane: 1 },
  { beat: 18.75, lane: 0 },
  { beat: 19, lane: 1 },
  { beat: 20, lane: 3 },
  { beat: 21, lane: 1 },
  { beat: 22, lane: 3 },
  { beat: 22.5, lane: 2 },
  { beat: 23, lane: 1 },
  { beat: 23.5, lane: 0 },
  { beat: 24, lane: 1 },
  { beat: 24, lane: 3 },
  { beat: 24.5, lane: 2 },
  { beat: 25, lane: 0 },
  { beat: 25.5, lane: 1 },
  { beat: 26, lane: 3 },
  { beat: 26.25, lane: 2 },
  { beat: 26.5, lane: 1 },
  { beat: 26.75, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 3 },
  { beat: 29, lane: 0 },
  { beat: 30, lane: 2, length: 1.5 },

  // 제2주제 - 천사의 대화 (32~48박)
  { beat: 32, lane: 0 },
  { beat: 32, lane: 2 },
  { beat: 32.5, lane: 1 },
  { beat: 33, lane: 0 },
  { beat: 34, lane: 2 },
  { beat: 35, lane: 3 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 1 },
  { beat: 38, lane: 0 },
  { beat: 39, lane: 2 },
  { beat: 40, lane: 1 },
  { beat: 40, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 0 },
  { beat: 43, lane: 3 },
  { beat: 44, lane: 3 },
  { beat: 44.25, lane: 2 },
  { beat: 44.5, lane: 1 },
  { beat: 44.75, lane: 0 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 1, length: 1.5 },

  // 발전부 - 바로크 카덴차 (48~64박)
  { beat: 48, lane: 0 },
  { beat: 48, lane: 3 },
  { beat: 49, lane: 2 },
  { beat: 49.5, lane: 1 },
  { beat: 50, lane: 0 },
  { beat: 50.25, lane: 1 },
  { beat: 50.5, lane: 2 },
  { beat: 50.75, lane: 3 },
  { beat: 51, lane: 2 },
  { beat: 52, lane: 3 },
  { beat: 53, lane: 0 },
  { beat: 54, lane: 2 },
  { beat: 54.25, lane: 3 },
  { beat: 54.5, lane: 2 },
  { beat: 54.75, lane: 1 },
  { beat: 55, lane: 0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 1 },
  { beat: 58, lane: 0 },
  { beat: 58.5, lane: 1 },
  { beat: 59, lane: 2 },
  { beat: 59.5, lane: 3 },
  { beat: 60, lane: 1 },
  { beat: 60, lane: 2 },
  { beat: 61, lane: 0 },
  { beat: 61.5, lane: 1 },
  { beat: 62, lane: 0 },
  { beat: 62.25, lane: 1 },
  { beat: 62.5, lane: 2 },
  { beat: 62.75, lane: 3 },
  { beat: 63, lane: 2 },

  // 클라이맥스 1 - 천상의 협주 (64~80박)
  { beat: 64, lane: 0 },
  { beat: 64, lane: 3 },
  { beat: 64.5, lane: 2 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 1 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 3 },
  { beat: 67.5, lane: 2 },
  { beat: 68, lane: 0 },
  { beat: 68, lane: 2 },
  { beat: 68.5, lane: 3 },
  { beat: 69, lane: 2 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 3 },
  { beat: 70.25, lane: 2 },
  { beat: 70.5, lane: 1 },
  { beat: 70.75, lane: 0 },
  { beat: 71, lane: 1 },
  { beat: 72, lane: 1 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 0 },
  { beat: 74, lane: 2 },
  { beat: 74.5, lane: 3 },
  { beat: 75, lane: 1 },
  { beat: 76, lane: 0 },
  { beat: 76.5, lane: 2 },
  { beat: 77, lane: 3 },
  { beat: 77.5, lane: 2 },
  { beat: 78, lane: 1 },
  { beat: 79, lane: 0 },

  // 클라이맥스 2 - 파가니니 폭풍 (80~96박)
  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 80.5, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 0 },
  { beat: 82.25, lane: 1 },
  { beat: 82.5, lane: 2 },
  { beat: 82.75, lane: 1 },
  { beat: 83, lane: 2 },
  { beat: 83.5, lane: 0 },
  { beat: 84, lane: 1 },
  { beat: 84, lane: 3 },
  { beat: 84.5, lane: 2 },
  { beat: 85, lane: 1 },
  { beat: 85.5, lane: 0 },
  { beat: 86, lane: 0 },
  { beat: 86.25, lane: 1 },
  { beat: 86.5, lane: 2 },
  { beat: 86.75, lane: 3 },
  { beat: 87, lane: 2 },
  { beat: 88, lane: 0 },
  { beat: 88, lane: 2 },
  { beat: 88.5, lane: 3 },
  { beat: 89, lane: 1 },
  { beat: 89.5, lane: 2 },
  { beat: 90, lane: 3 },
  { beat: 90.5, lane: 2 },
  { beat: 91, lane: 1 },
  { beat: 91.5, lane: 0 },
  { beat: 92, lane: 2 },
  { beat: 92.25, lane: 3 },
  { beat: 92.5, lane: 2 },
  { beat: 92.75, lane: 1 },
  { beat: 93, lane: 0 },
  { beat: 93.5, lane: 1 },
  { beat: 94, lane: 2 },
  { beat: 94.5, lane: 3 },
  { beat: 95, lane: 1 },

  // 코다 - 성스러운 승천 (96~112박)
  { beat: 96, lane: 0 },
  { beat: 96, lane: 3 },
  { beat: 97, lane: 1 },
  { beat: 98, lane: 3 },
  { beat: 99, lane: 2 },
  { beat: 100, lane: 0 },
  { beat: 101, lane: 3 },
  { beat: 102, lane: 1 },
  { beat: 103, lane: 0 },
  { beat: 104, lane: 1 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 0 },
  { beat: 106.5, lane: 1 },
  { beat: 107, lane: 2 },
  { beat: 108, lane: 3 },
  { beat: 108.5, lane: 2 },
  { beat: 109, lane: 1 },
  { beat: 109.5, lane: 0 },
  { beat: 110, lane: 3, length: 1.5 },

  // 피날레 - 빛의 대단원 (112~123박)
  { beat: 112, lane: 0 },
  { beat: 112, lane: 2 },
  { beat: 112.5, lane: 1 },
  { beat: 113, lane: 3 },
  { beat: 113.5, lane: 2 },
  { beat: 114, lane: 0 },
  { beat: 114.5, lane: 1 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 3 },
  { beat: 116.25, lane: 2 },
  { beat: 116.5, lane: 1 },
  { beat: 116.75, lane: 0 },
  { beat: 117, lane: 0 },
  { beat: 117.25, lane: 1 },
  { beat: 117.5, lane: 2 },
  { beat: 117.75, lane: 3 },
  { beat: 118, lane: 1 },
  { beat: 118.5, lane: 2 },
  { beat: 119, lane: 3 },
  { beat: 120, lane: 0, length: 3.0 },
  { beat: 120, lane: 3, length: 3.0 },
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
  return chord.arp[1] || 'F5';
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
        gain: Math.min(0.42, (ev.gain || 0.3) * 1.25),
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

export const celestialConcerto = {
  id: 'celestial-concerto',
  title: '천상의 협주곡',
  subtitle: 'Celestial Concerto',
  artist: 'Antigravity Synth',
  bpm: BPM,
  difficulty: '어려움',
  level: 6,
  durationSec: DURATION_SEC,
  accentColor: '#d8b4fe',
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
