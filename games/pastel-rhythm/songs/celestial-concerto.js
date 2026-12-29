// 천상의 협주곡 - 웅장한 바이올린 & 플루트 클래식 협주곡(보스 악장) 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 140;
const DURATION_SEC = 104;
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

// 마디별 코드 진행 (총 60마디 = 240박, 약 102.9초 + 여운)
const PROGRESSION = [
  // [1악장] 인트로 - 천상의 서곡 (마디 0~3, 0~16박)
  { bar: 0, chord: 'Dm', section: 'intro' },
  { bar: 1, chord: 'Bb', section: 'intro' },
  { bar: 2, chord: 'Gm7', section: 'intro' },
  { bar: 3, chord: 'A7', section: 'intro' },
  // [1악장] 제1주제 - 폭풍의 서막 (마디 4~7, 16~32박)
  { bar: 4, chord: 'Dm', section: 'themeA' },
  { bar: 5, chord: 'C', section: 'themeA' },
  { bar: 6, chord: 'Bb', section: 'themeA' },
  { bar: 7, chord: 'A7', section: 'themeA' },
  // [1악장] 제2주제 - 천사의 대화 (마디 8~11, 32~48박)
  { bar: 8, chord: 'F', section: 'themeB' },
  { bar: 9, chord: 'C', section: 'themeB' },
  { bar: 10, chord: 'Dm', section: 'themeB' },
  { bar: 11, chord: 'A7', section: 'themeB' },
  // [1악장] 발전부 - 바로크 카덴차 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Gm7', section: 'dev' },
  { bar: 13, chord: 'Dm', section: 'dev' },
  { bar: 14, chord: 'Bb', section: 'dev' },
  { bar: 15, chord: 'A7', section: 'devBuild' },
  // [1악장] 클라이맥스 1 - 천상의 협주 (마디 16~19, 64~80박)
  { bar: 16, chord: 'Dm', section: 'chorus1' },
  { bar: 17, chord: 'Bb', section: 'chorus1' },
  { bar: 18, chord: 'F', section: 'chorus1' },
  { bar: 19, chord: 'C', section: 'chorus1' },
  // [1악장] 클라이맥스 2 - 1차 파가니니 폭풍 (마디 20~23, 80~96박)
  { bar: 20, chord: 'Gm7', section: 'chorus2' },
  { bar: 21, chord: 'Dm', section: 'chorus2' },
  { bar: 22, chord: 'Bb', section: 'chorus2' },
  { bar: 23, chord: 'A7', section: 'chorus2' },

  // [2악장] 서정적 간주 1 - 천상의 아다지오 (마디 24~27, 96~112박)
  { bar: 24, chord: 'Dm', section: 'interlude1' },
  { bar: 25, chord: 'Bb', section: 'interlude1' },
  { bar: 26, chord: 'F', section: 'interlude1' },
  { bar: 27, chord: 'C', section: 'interlude1' },
  // [2악장] 서정적 간주 2 - 플루트와 하프, 종소리의 대화 (마디 28~31, 112~128박)
  { bar: 28, chord: 'Gm7', section: 'interlude2' },
  { bar: 29, chord: 'Dm', section: 'interlude2' },
  { bar: 30, chord: 'Bb', section: 'interlude2' },
  { bar: 31, chord: 'A7', section: 'interlude2' },
  // [2악장] 브릿지 - 새벽의 전조 (마디 32~35, 128~144박)
  { bar: 32, chord: 'F', section: 'interludeBridge' },
  { bar: 33, chord: 'C', section: 'interludeBridge' },
  { bar: 34, chord: 'Bb', section: 'interludeBridge' },
  { bar: 35, chord: 'A7', section: 'interludeBuild' },

  // [3악장] 바이올린 카덴차 1 - 비상하는 활시위 (마디 36~39, 144~160박)
  { bar: 36, chord: 'Dm', section: 'cadenza1' },
  { bar: 37, chord: 'Gm7', section: 'cadenza1' },
  { bar: 38, chord: 'C', section: 'cadenza1' },
  { bar: 39, chord: 'F', section: 'cadenza1' },
  // [3악장] 바이올린 카덴차 2 - 극한의 비르투오소 (마디 40~43, 160~176박)
  { bar: 40, chord: 'Bb', section: 'cadenza2' },
  { bar: 41, chord: 'Gm7', section: 'cadenza2' },
  { bar: 42, chord: 'Dm', section: 'cadenza2' },
  { bar: 43, chord: 'A7', section: 'cadenzaBuild' },

  // [파이널 폭풍 1] 풀 오케스트라·팀파니 대격돌 (마디 44~47, 176~192박)
  { bar: 44, chord: 'Dm', section: 'finalStorm1' },
  { bar: 45, chord: 'Bb', section: 'finalStorm1' },
  { bar: 46, chord: 'F', section: 'finalStorm1' },
  { bar: 47, chord: 'C', section: 'finalStorm1' },
  // [파이널 폭풍 2] 파가니니 대폭주 (마디 48~51, 192~208박)
  { bar: 48, chord: 'Gm7', section: 'finalStorm2' },
  { bar: 49, chord: 'Dm', section: 'finalStorm2' },
  { bar: 50, chord: 'Bb', section: 'finalStorm2' },
  { bar: 51, chord: 'A7', section: 'finalStorm2' },

  // [코다] 성스러운 승천 (마디 52~55, 208~224박)
  { bar: 52, chord: 'Dm', section: 'coda' },
  { bar: 53, chord: 'Bb', section: 'coda' },
  { bar: 54, chord: 'C', section: 'coda' },
  { bar: 55, chord: 'Dm', section: 'coda' },
  // [피날레] 찬란한 피카르디 D장조 대단원 (마디 56~59, 224~240박)
  { bar: 56, chord: 'Bb', section: 'finale' },
  { bar: 57, chord: 'Gm7', section: 'finale' },
  { bar: 58, chord: 'A7', section: 'finaleBuild' },
  { bar: 59, chord: 'D', section: 'ending' },
];

// 솔로 바이올린 메인 멜로디 이벤트 (채보 노트 키음으로 1:1 매핑)
const MELODY_EVENTS = [
  // [1악장] 인트로 솔로 등장 (4~16박)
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

  // [1악장] 제1주제 - 폭풍의 서막 (16~32박)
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

  // [1악장] 제2주제 - 천사의 대화 (32~48박, F장조)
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

  // [1악장] 발전부 - 바로크 카덴차 (48~64박)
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

  // [1악장] 클라이맥스 1 - 천상의 협주 (64~80박)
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

  // [1악장] 클라이맥스 2 - 1차 파가니니 폭풍 (80~96박)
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

  // [2악장] 서정적 간주 1 - 천상의 아다지오 (96~112박)
  { beat: 96, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 96, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.26 },
  { beat: 97, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 98, duration: 1.4, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 100, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 101, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 102, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 103, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.28 },
  { beat: 104, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 105, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 106, duration: 1.4, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 108, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 109, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.3 },
  { beat: 110, duration: 1.4, note: 'G5', instrument: 'violin', gain: 0.3 },

  // [2악장] 서정적 간주 2 - 플루트와 하프, 종소리의 대화 (112~128박)
  { beat: 112, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 112, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.26 },
  { beat: 113, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.28 },
  { beat: 113.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 114, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 115, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 116, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 117, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 118, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 119, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 120, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 120, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.26 },
  { beat: 121, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.32 },
  { beat: 122, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 123, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.28 },
  { beat: 124, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.3 },
  { beat: 124.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 125, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.32 },
  { beat: 125.5, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 126, duration: 1.4, note: 'C#6', instrument: 'violin', gain: 0.32 },

  // [2악장] 브릿지 - 새벽의 전조 (128~144박)
  { beat: 128, duration: 0.45, note: 'F6', instrument: 'violin', gain: 0.34 },
  { beat: 128, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.28 },
  { beat: 129, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 130, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 131, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.34 },
  { beat: 132, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 133, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 134, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 134.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 135, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 136, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 136, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.28 },
  { beat: 137, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 138, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 139, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 140, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 140, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 141, duration: 0.9, note: 'E5', instrument: 'violin', gain: 0.32 },
  { beat: 142, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 142.25, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 142.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.34 },
  { beat: 142.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 143, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },

  // [3악장] 바이올린 카덴차 1 - 비상하는 활시위 (144~160박)
  { beat: 144, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 144, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 144.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 145, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 145.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 146, duration: 0.22, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 146.25, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 146.5, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 146.75, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 147, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 148, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 148, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.3 },
  { beat: 149, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 149.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 150, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 150.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 151, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 152, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 153, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 154, duration: 0.22, note: 'G6', instrument: 'violin', gain: 0.36 },
  { beat: 154.25, duration: 0.22, note: 'F6', instrument: 'violin', gain: 0.34 },
  { beat: 154.5, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 154.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 155, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 156, duration: 0.45, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 156, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 157, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 158, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 159, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },

  // [3악장] 바이올린 카덴차 2 - 극한의 비르투오소 (160~176박)
  { beat: 160, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 160, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 160.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 161, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 161.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 162, duration: 0.22, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 162.25, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.34 },
  { beat: 162.5, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 162.75, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 163, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 164, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 165, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 166, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 167, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 168, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 168, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 168.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 169, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 169.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 170, duration: 0.22, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 170.25, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 170.5, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 170.75, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 171, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 172, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 172, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 172.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.32 },
  { beat: 173, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 173.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 174, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 174.25, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.36 },
  { beat: 174.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 174.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 175, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.38 },
  { beat: 175.5, duration: 0.45, note: 'G6', instrument: 'violin', gain: 0.38 },

  // [파이널 폭풍 1] 풀 오케스트라·팀파니 대격돌 (176~192박)
  { beat: 176, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 176, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 177, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 177.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 178, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 178.5, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 179, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.38 },
  { beat: 180, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 180, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 180.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 181, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 181.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 182, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 182.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 182.5, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 182.75, duration: 0.22, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 183, duration: 0.9, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 184, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.38 },
  { beat: 184, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 185, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 186, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.36 },
  { beat: 186.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 187, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.38 },
  { beat: 188, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.38 },
  { beat: 188, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.32 },
  { beat: 189, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 190, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.36 },
  { beat: 191, duration: 0.9, note: 'G6', instrument: 'violin', gain: 0.38 },

  // [파이널 폭풍 2] 파가니니 대폭주 (192~208박)
  { beat: 192, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.38 },
  { beat: 192, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 192.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 193, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.34 },
  { beat: 193.5, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 194, duration: 0.22, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 194.25, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 194.5, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 194.75, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 195, duration: 0.9, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 196, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 196, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 196.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 197, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 198, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 198.25, duration: 0.22, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 198.5, duration: 0.22, note: 'C6', instrument: 'violin', gain: 0.36 },
  { beat: 198.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 199, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.38 },
  { beat: 200, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.38 },
  { beat: 200, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.32 },
  { beat: 201, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 202, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 202.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.36 },
  { beat: 203, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 204, duration: 0.45, note: 'E6', instrument: 'violin', gain: 0.38 },
  { beat: 204, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 204.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 205, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 205.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 206, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.36 },
  { beat: 206.5, duration: 0.45, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 207, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.38 },

  // [코다] 성스러운 승천 (208~224박)
  { beat: 208, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 208, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.3 },
  { beat: 209, duration: 0.9, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 210, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 211, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 212, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 213, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 214, duration: 0.9, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 215, duration: 0.9, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 216, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 216, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.28 },
  { beat: 217, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 218, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.32 },
  { beat: 218.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.32 },
  { beat: 219, duration: 0.9, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 220, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 220.5, duration: 0.45, note: 'C6', instrument: 'violin', gain: 0.34 },
  { beat: 221, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 221.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.32 },
  { beat: 222, duration: 1.4, note: 'D6', instrument: 'violin', gain: 0.36 },

  // [피날레] 찬란한 피카르디 D장조 대단원 (224~239박)
  { beat: 224, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.36 },
  { beat: 224, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.3 },
  { beat: 224.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 225, duration: 0.45, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 225.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 226, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.34 },
  { beat: 226.5, duration: 0.45, note: 'D6', instrument: 'violin', gain: 0.34 },
  { beat: 227, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 228, duration: 0.45, note: 'G6', instrument: 'violin', gain: 0.38 },
  { beat: 228, duration: 0.45, note: 'Bb5', instrument: 'violin', gain: 0.3 },
  { beat: 229, duration: 0.9, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 230, duration: 0.9, note: 'F6', instrument: 'violin', gain: 0.36 },
  { beat: 231, duration: 0.9, note: 'G6', instrument: 'violin', gain: 0.38 },
  { beat: 232, duration: 0.22, note: 'E6', instrument: 'violin', gain: 0.36 },
  { beat: 232.25, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 232.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 232.75, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.34 },
  { beat: 233, duration: 0.22, note: 'A5', instrument: 'violin', gain: 0.34 },
  { beat: 233.25, duration: 0.22, note: 'B5', instrument: 'violin', gain: 0.36 },
  { beat: 233.5, duration: 0.22, note: 'C#6', instrument: 'violin', gain: 0.36 },
  { beat: 233.75, duration: 0.22, note: 'D6', instrument: 'violin', gain: 0.36 },
  { beat: 234, duration: 0.9, note: 'C#6', instrument: 'violin', gain: 0.38 },
  { beat: 235, duration: 0.9, note: 'E6', instrument: 'violin', gain: 0.38 },
  { beat: 236, duration: 3.0, note: 'D6', instrument: 'violin', gain: 0.4 },
  { beat: 236, duration: 3.0, note: 'F#5', instrument: 'violin', gain: 0.34 },
];

// 화려한 플루트 대선율 및 오케스트라 응답 이벤트
const FLUTE_COUNTER_EVENTS = [
  // [1악장] 서곡 플루트 인트로 (0~4박)
  { beat: 0, duration: 1.4, note: 'A5', instrument: 'flute', gain: 0.2 },
  { beat: 1.5, duration: 0.45, note: 'Bb5', instrument: 'flute', gain: 0.18 },
  { beat: 2, duration: 0.9, note: 'A5', instrument: 'flute', gain: 0.2 },
  { beat: 3, duration: 0.9, note: 'F5', instrument: 'flute', gain: 0.18 },

  // [1악장] 제1주제 응답 (19~31박)
  { beat: 19, duration: 0.9, note: 'Bb5', instrument: 'flute', gain: 0.18 },
  { beat: 27, duration: 0.9, note: 'G5', instrument: 'flute', gain: 0.18 },
  { beat: 30, duration: 0.9, note: 'C#6', instrument: 'flute', gain: 0.2 },
  { beat: 31, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.2 },

  // [1악장] 제2주제 - 천사의 대화 (32~48박, 바이올린과 교차 화답)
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

  // [1악장] 클라이맥스 1 고음 플루트 대선율 (64~80박)
  { beat: 64, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 66, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 68, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 70, duration: 1.8, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 72, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 74, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 76, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 78, duration: 1.8, note: 'E6', instrument: 'flute', gain: 0.19 },

  // [1악장] 클라이맥스 2 화려한 응답 (80~96박)
  { beat: 80, duration: 1.5, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 82, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 84, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 86, duration: 1.5, note: 'A6', instrument: 'flute', gain: 0.2 },
  { beat: 88, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 90, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.19 },
  { beat: 92, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 94, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.22 },

  // [2악장] 서정적 간주 - 천상의 플루트 독주 및 교차 화답 (96~144박)
  { beat: 97.5, duration: 0.45, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 98, duration: 1.6, note: 'F6', instrument: 'flute', gain: 0.22 },
  { beat: 100.5, duration: 0.9, note: 'D6', instrument: 'flute', gain: 0.2 },
  { beat: 102, duration: 1.6, note: 'F6', instrument: 'flute', gain: 0.22 },
  { beat: 105.5, duration: 0.45, note: 'G6', instrument: 'flute', gain: 0.22 },
  { beat: 106, duration: 1.6, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 108.5, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 110, duration: 1.6, note: 'G6', instrument: 'flute', gain: 0.22 },
  { beat: 113, duration: 0.9, note: 'G6', instrument: 'flute', gain: 0.21 },
  { beat: 114.5, duration: 1.2, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 117, duration: 0.9, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 118.5, duration: 1.2, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 121.5, duration: 0.9, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 123, duration: 0.9, note: 'D6', instrument: 'flute', gain: 0.2 },
  { beat: 126, duration: 1.6, note: 'E6', instrument: 'flute', gain: 0.22 },
  { beat: 129, duration: 1.4, note: 'A6', instrument: 'flute', gain: 0.21 },
  { beat: 133, duration: 1.4, note: 'G6', instrument: 'flute', gain: 0.21 },
  { beat: 137, duration: 1.4, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 141, duration: 1.4, note: 'E6', instrument: 'flute', gain: 0.22 },
  { beat: 143, duration: 0.9, note: 'A6', instrument: 'flute', gain: 0.22 },

  // [3악장] 카덴차 화려한 플루트 에코 (144~176박)
  { beat: 147, duration: 0.9, note: 'F6', instrument: 'flute', gain: 0.19 },
  { beat: 151, duration: 0.9, note: 'G6', instrument: 'flute', gain: 0.19 },
  { beat: 155, duration: 0.9, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 159, duration: 0.9, note: 'A6', instrument: 'flute', gain: 0.21 },
  { beat: 163, duration: 0.9, note: 'F6', instrument: 'flute', gain: 0.2 },
  { beat: 167, duration: 0.9, note: 'G6', instrument: 'flute', gain: 0.2 },
  { beat: 171, duration: 0.9, note: 'A6', instrument: 'flute', gain: 0.21 },
  { beat: 174, duration: 1.6, note: 'A6', instrument: 'flute', gain: 0.22 },

  // [파이널 폭풍] 압도적 고음 플루트 대선율 (176~208박)
  { beat: 176, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 178, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 180, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 182, duration: 1.8, note: 'D6', instrument: 'flute', gain: 0.2 },
  { beat: 184, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 186, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 188, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.21 },
  { beat: 190, duration: 1.8, note: 'E6', instrument: 'flute', gain: 0.2 },
  { beat: 192, duration: 1.5, note: 'G6', instrument: 'flute', gain: 0.21 },
  { beat: 194, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.2 },
  { beat: 196, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 198, duration: 1.5, note: 'A6', instrument: 'flute', gain: 0.22 },
  { beat: 200, duration: 1.5, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 202, duration: 1.5, note: 'D6', instrument: 'flute', gain: 0.2 },
  { beat: 204, duration: 1.5, note: 'E6', instrument: 'flute', gain: 0.21 },
  { beat: 206, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.23 },

  // [코다 & 피날레] 승천 플루트 & 피카르디 D장조 대단원 (208~239박)
  { beat: 208, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 210, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.21 },
  { beat: 212, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 216, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.21 },
  { beat: 220, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.21 },
  { beat: 224, duration: 1.8, note: 'F6', instrument: 'flute', gain: 0.22 },
  { beat: 228, duration: 1.8, note: 'G6', instrument: 'flute', gain: 0.22 },
  { beat: 232, duration: 1.8, note: 'E6', instrument: 'flute', gain: 0.22 },
  { beat: 234, duration: 1.8, note: 'A6', instrument: 'flute', gain: 0.23 },
  { beat: 236, duration: 3.4, note: 'A6', instrument: 'flute', gain: 0.24 },
  { beat: 236.5, duration: 2.8, note: 'F#6', instrument: 'flute', gain: 0.2 },
];

// 천상의 종소리를 울릴 주요 전환 마디 목록
const BELL_BARS = new Set([0, 8, 16, 20, 24, 26, 28, 30, 32, 36, 40, 44, 48, 52, 56]);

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
    const isInterlude1 = item.section === 'interlude1';
    const isInterlude2 = item.section === 'interlude2';
    const isInterludeBridge = item.section === 'interludeBridge' || item.section === 'interludeBuild';
    const isCadenza = item.section === 'cadenza1' || item.section === 'cadenza2' || item.section === 'cadenzaBuild';
    const isFinalStorm = item.section === 'finalStorm1' || item.section === 'finalStorm2';
    const isCoda = item.section === 'coda';
    const isFinale = item.section === 'finale' || item.section === 'finaleBuild';
    const isEnding = item.section === 'ending';
    const isBuild = item.section === 'devBuild'
      || item.section === 'interludeBuild'
      || item.section === 'cadenzaBuild'
      || item.section === 'finaleBuild';
    const isPeak = isChorus || isFinalStorm || isFinale;

    // 웅장한 풀 오케스트라 스트링 패드
    const stringGain = isFinalStorm || isFinale || isEnding
      ? 0.15
      : isChorus || isCadenza
        ? 0.14
        : isDev || isCoda || isInterludeBridge
          ? 0.12
          : 0.1;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: padNote,
        instrument: 'strings',
        gain: stringGain,
      });
    }

    // 바로크 하프/쳄발로 아르페지오 (2악장 간주에서는 맑은 하프 분산 화음)
    if (!isEnding) {
      const arpPattern = isInterlude1 || isInterlude2
        ? [0, 1, 2, 3, 1, 2, 3, 2]
        : [0, 1, 2, 3, 2, 1, 2, 3];
      const arpGain = isPeak || isCadenza
        ? 0.13
        : isInterlude1 || isInterlude2
          ? 0.14
          : isIntro
            ? 0.1
            : 0.11;
      for (let step = 0; step < 8; step += 1) {
        const arpNote = chord.arp[arpPattern[step]];
        events.push({
          beat: startBeat + step * 0.5,
          duration: isInterlude1 || isInterlude2 ? 0.55 : 0.35,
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
          duration: 2.4,
          note: arpNote,
          instrument: 'pluck',
          gain: 0.16,
        });
      });
    }

    // 묵직한 저음 베이스
    if (isEnding) {
      events.push({
        beat: startBeat,
        duration: 3.8,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.38,
      });
    } else if (isIntro || isInterlude1) {
      events.push({
        beat: startBeat,
        duration: 3.5,
        note: chord.bass,
        instrument: 'bass',
        gain: 0.25,
      });
    } else {
      const bassStep = isPeak || isCadenza ? 1 : 2;
      const bassGain = isFinalStorm || isFinale ? 0.35 : isChorus || isCadenza ? 0.33 : 0.28;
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

    // 천상의 종소리 (주요 마디 전환점, 2악장 간주 및 피날레)
    if (BELL_BARS.has(item.bar)) {
      events.push({
        beat: startBeat,
        duration: 2.4,
        note: chord.arp[3],
        instrument: 'bell',
        gain: isPeak ? 0.2 : isInterlude1 || isInterlude2 ? 0.19 : 0.16,
      });
    }
    if (isInterlude1 || isInterlude2) {
      events.push({
        beat: startBeat + 2,
        duration: 1.8,
        note: chord.arp[2],
        instrument: 'bell',
        gain: 0.13,
      });
    }
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.8, note: 'D6', instrument: 'bell', gain: 0.25 });
      events.push({ beat: startBeat + 0.5, duration: 3.2, note: 'A5', instrument: 'bell', gain: 0.2 });
      events.push({ beat: startBeat + 1.0, duration: 2.6, note: 'F#5', instrument: 'bell', gain: 0.2 });
    }

    // 강렬한 팀파니 (임팩트 & 빌드업 크레센도 롤)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.6, note: chord.timpani, instrument: 'drum', gain: 0.5 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.52 });
      continue;
    }

    if (isBuild) {
      // 클라이맥스/카덴차/피날레 직전 8분음표 팀파니 크레센도 롤
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.4,
          note: chord.timpani,
          instrument: 'drum',
          gain: 0.2 + step * 0.034,
        });
      }
    } else if (isIntro || isInterlude1) {
      if (item.bar === 0 || item.bar === 2 || item.bar === 24) {
        events.push({ beat: startBeat, duration: 1.1, note: chord.timpani, instrument: 'drum', gain: 0.3 });
      }
    } else if (!isInterlude2) {
      events.push({
        beat: startBeat,
        duration: 0.9,
        note: chord.timpani,
        instrument: 'drum',
        gain: isFinalStorm || isFinale ? 0.45 : isChorus || isCadenza ? 0.4 : 0.32,
      });
      if (isPeak || isCadenza || isCoda) {
        events.push({
          beat: startBeat + 2.5,
          duration: 0.65,
          note: chord.timpani,
          instrument: 'drum',
          gain: isFinalStorm ? 0.34 : 0.3,
        });
      }
    }

    // 오케스트라 행진 퍼커션 (서곡 초반 및 서정적 2악장 아다지오에서는 휴식)
    if ((isIntro && item.bar < 2) || isInterlude1) {
      continue;
    }

    // 하이햇 (8분음표 추진력)
    const hatStep = isIntro || isInterlude2 ? 1 : 0.5;
    for (let offset = 0; offset < 4; offset += hatStep) {
      const isOffbeat = offset % 1 !== 0;
      events.push({
        beat: startBeat + offset,
        duration: 0.08,
        note: null,
        instrument: 'hat',
        gain: isInterlude2 ? 0.08 : isOffbeat ? 0.08 : 0.13,
      });
    }

    if (!isIntro && !isInterlude2) {
      // 킥
      events.push({
        beat: startBeat,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalStorm || isFinale ? 0.48 : 0.46,
      });
      events.push({
        beat: startBeat + 2,
        duration: 0.2,
        note: null,
        instrument: 'kick',
        gain: isFinalStorm || isFinale ? 0.44 : 0.42,
      });
      if (isPeak || isCadenza) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.35 });
        events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.35 });
      }

      // 행진 스네어 리듬
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.26 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      if (isThemeA || isThemeB || isDev || isInterludeBridge || isCadenza || isPeak || isCoda) {
        events.push({ beat: startBeat + 3.5, duration: 0.14, note: null, instrument: 'snare', gain: 0.2 });
      }
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 394개 노트, 양손 동시타, 8분 스트림 & 16분 패시지, 교차 홀드 0건, 동일 레인 겹침 0건)
const NOTES = [
  // [1악장] 인트로 솔로 등장 (4~16박)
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

  // [1악장] 제1주제 - 폭풍의 서막 (16~32박)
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

  // [1악장] 제2주제 - 천사의 대화 (32~48박)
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

  // [1악장] 발전부 - 바로크 카덴차 (48~64박)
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

  // [1악장] 클라이맥스 1 - 천상의 협주 (64~80박)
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

  // [1악장] 클라이맥스 2 - 1차 파가니니 폭풍 (80~96박)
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

  // [2악장] 서정적 간주 1 - 천상의 아다지오 (96~112박)
  { beat: 96, lane: 0 },
  { beat: 96, lane: 3 },
  { beat: 97, lane: 1 },
  { beat: 98, lane: 2, length: 1.5 },
  { beat: 100, lane: 3 },
  { beat: 101, lane: 1 },
  { beat: 102, lane: 2 },
  { beat: 103, lane: 0 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 0, length: 1.5 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 3 },
  { beat: 110, lane: 1, length: 1.5 },

  // [2악장] 서정적 간주 2 - 플루트와 하프, 종소리의 대화 (112~128박)
  { beat: 112, lane: 0 },
  { beat: 112, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 113.5, lane: 1 },
  { beat: 114, lane: 2 },
  { beat: 115, lane: 3 },
  { beat: 116, lane: 2 },
  { beat: 117, lane: 0 },
  { beat: 118, lane: 3 },
  { beat: 119, lane: 1 },
  { beat: 120, lane: 1 },
  { beat: 120, lane: 3 },
  { beat: 121, lane: 3 },
  { beat: 122, lane: 2 },
  { beat: 123, lane: 0 },
  { beat: 124, lane: 0 },
  { beat: 124.5, lane: 1 },
  { beat: 125, lane: 2 },
  { beat: 125.5, lane: 3 },
  { beat: 126, lane: 2, length: 1.5 },

  // [2악장] 브릿지 - 새벽의 전조 (128~144박)
  { beat: 128, lane: 1 },
  { beat: 128, lane: 3 },
  { beat: 129, lane: 0 },
  { beat: 130, lane: 2 },
  { beat: 131, lane: 3 },
  { beat: 132, lane: 3 },
  { beat: 133, lane: 1 },
  { beat: 134, lane: 0 },
  { beat: 134.5, lane: 1 },
  { beat: 135, lane: 2 },
  { beat: 136, lane: 0 },
  { beat: 136, lane: 3 },
  { beat: 137, lane: 1 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 3 },
  { beat: 140, lane: 0 },
  { beat: 140, lane: 2 },
  { beat: 141, lane: 0 },
  { beat: 142, lane: 1 },
  { beat: 142.25, lane: 2 },
  { beat: 142.5, lane: 3 },
  { beat: 142.75, lane: 2 },
  { beat: 143, lane: 3 },

  // [3악장] 바이올린 카덴차 1 - 비상하는 활시위 (144~160박)
  { beat: 144, lane: 0 },
  { beat: 144, lane: 3 },
  { beat: 144.5, lane: 2 },
  { beat: 145, lane: 1 },
  { beat: 145.5, lane: 2 },
  { beat: 146, lane: 3 },
  { beat: 146.25, lane: 2 },
  { beat: 146.5, lane: 1 },
  { beat: 146.75, lane: 0 },
  { beat: 147, lane: 1 },
  { beat: 148, lane: 1 },
  { beat: 148, lane: 3 },
  { beat: 149, lane: 0 },
  { beat: 149.5, lane: 1 },
  { beat: 150, lane: 2 },
  { beat: 150.5, lane: 3 },
  { beat: 151, lane: 1 },
  { beat: 152, lane: 0 },
  { beat: 153, lane: 2 },
  { beat: 154, lane: 3 },
  { beat: 154.25, lane: 2 },
  { beat: 154.5, lane: 1 },
  { beat: 154.75, lane: 0 },
  { beat: 155, lane: 1 },
  { beat: 156, lane: 0 },
  { beat: 156, lane: 3 },
  { beat: 157, lane: 1 },
  { beat: 158, lane: 2 },
  { beat: 159, lane: 3 },

  // [3악장] 바이올린 카덴차 2 - 극한의 비르투오소 (160~176박)
  { beat: 160, lane: 0 },
  { beat: 160, lane: 2 },
  { beat: 160.5, lane: 1 },
  { beat: 161, lane: 2 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 3 },
  { beat: 162.25, lane: 2 },
  { beat: 162.5, lane: 1 },
  { beat: 162.75, lane: 0 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 0 },
  { beat: 165, lane: 2 },
  { beat: 166, lane: 3 },
  { beat: 167, lane: 1 },
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 168.5, lane: 0 },
  { beat: 169, lane: 1 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 3 },
  { beat: 170.25, lane: 2 },
  { beat: 170.5, lane: 1 },
  { beat: 170.75, lane: 0 },
  { beat: 171, lane: 2 },
  { beat: 172, lane: 0 },
  { beat: 172, lane: 2 },
  { beat: 172.5, lane: 1 },
  { beat: 173, lane: 0 },
  { beat: 173.5, lane: 1 },
  { beat: 174, lane: 0 },
  { beat: 174.25, lane: 1 },
  { beat: 174.5, lane: 2 },
  { beat: 174.75, lane: 3 },
  { beat: 175, lane: 2 },
  { beat: 175.5, lane: 3 },

  // [파이널 폭풍 1] 풀 오케스트라·팀파니 대격돌 (176~192박)
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 1 },
  { beat: 177.5, lane: 2 },
  { beat: 178, lane: 1 },
  { beat: 178.5, lane: 2 },
  { beat: 179, lane: 3 },
  { beat: 180, lane: 0 },
  { beat: 180, lane: 3 },
  { beat: 180.5, lane: 2 },
  { beat: 181, lane: 1 },
  { beat: 181.5, lane: 0 },
  { beat: 182, lane: 3 },
  { beat: 182.25, lane: 2 },
  { beat: 182.5, lane: 1 },
  { beat: 182.75, lane: 0 },
  { beat: 183, lane: 1 },
  { beat: 184, lane: 1 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 0 },
  { beat: 186, lane: 2 },
  { beat: 186.5, lane: 3 },
  { beat: 187, lane: 2 },
  { beat: 188, lane: 0 },
  { beat: 188, lane: 3 },
  { beat: 189, lane: 1 },
  { beat: 190, lane: 2 },
  { beat: 191, lane: 3 },

  // [파이널 폭풍 2] 파가니니 대폭주 (192~208박)
  { beat: 192, lane: 0 },
  { beat: 192, lane: 3 },
  { beat: 192.5, lane: 2 },
  { beat: 193, lane: 1 },
  { beat: 193.5, lane: 2 },
  { beat: 194, lane: 0 },
  { beat: 194.25, lane: 1 },
  { beat: 194.5, lane: 2 },
  { beat: 194.75, lane: 1 },
  { beat: 195, lane: 0 },
  { beat: 196, lane: 1 },
  { beat: 196, lane: 3 },
  { beat: 196.5, lane: 0 },
  { beat: 197, lane: 2 },
  { beat: 198, lane: 0 },
  { beat: 198.25, lane: 1 },
  { beat: 198.5, lane: 2 },
  { beat: 198.75, lane: 3 },
  { beat: 199, lane: 2 },
  { beat: 200, lane: 0 },
  { beat: 200, lane: 3 },
  { beat: 201, lane: 1 },
  { beat: 202, lane: 3 },
  { beat: 202.5, lane: 2 },
  { beat: 203, lane: 1 },
  { beat: 204, lane: 0 },
  { beat: 204, lane: 3 },
  { beat: 204.5, lane: 2 },
  { beat: 205, lane: 1 },
  { beat: 205.5, lane: 0 },
  { beat: 206, lane: 1 },
  { beat: 206.5, lane: 2 },
  { beat: 207, lane: 3 },

  // [코다] 성스러운 승천 (208~224박)
  { beat: 208, lane: 0 },
  { beat: 208, lane: 3 },
  { beat: 209, lane: 1 },
  { beat: 210, lane: 3 },
  { beat: 211, lane: 2 },
  { beat: 212, lane: 0 },
  { beat: 213, lane: 3 },
  { beat: 214, lane: 1 },
  { beat: 215, lane: 0 },
  { beat: 216, lane: 1 },
  { beat: 216, lane: 3 },
  { beat: 217, lane: 2 },
  { beat: 218, lane: 0 },
  { beat: 218.5, lane: 1 },
  { beat: 219, lane: 2 },
  { beat: 220, lane: 3 },
  { beat: 220.5, lane: 2 },
  { beat: 221, lane: 1 },
  { beat: 221.5, lane: 0 },
  { beat: 222, lane: 3, length: 1.5 },

  // [피날레] 찬란한 피카르디 D장조 대단원 (224~239박)
  { beat: 224, lane: 0 },
  { beat: 224, lane: 2 },
  { beat: 224.5, lane: 1 },
  { beat: 225, lane: 3 },
  { beat: 225.5, lane: 2 },
  { beat: 226, lane: 0 },
  { beat: 226.5, lane: 1 },
  { beat: 227, lane: 3 },
  { beat: 228, lane: 0 },
  { beat: 228, lane: 3 },
  { beat: 229, lane: 1 },
  { beat: 230, lane: 2 },
  { beat: 231, lane: 3 },
  { beat: 232, lane: 3 },
  { beat: 232.25, lane: 2 },
  { beat: 232.5, lane: 1 },
  { beat: 232.75, lane: 0 },
  { beat: 233, lane: 1 },
  { beat: 233.25, lane: 2 },
  { beat: 233.5, lane: 3 },
  { beat: 233.75, lane: 2 },
  { beat: 234, lane: 1 },
  { beat: 235, lane: 3 },
  { beat: 236, lane: 0, length: 3.0 },
  { beat: 236, lane: 3, length: 3.0 },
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
