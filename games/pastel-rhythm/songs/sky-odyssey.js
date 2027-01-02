// 하늘의 오디세이 - 영웅적 호른 팡파레와 오케스트라 모험을 담은 JRPG 오리지널 곡 및 4키 채보 (풀버전)

const BPM = 122;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'horn';
const PREVIEW_START_BEAT = 60;

// 오케스트라 모험 전용 오디오 프로파일 (넓은 콘서트홀 리버브와 웅장한 저역·호른)
const AUDIO_PROFILE = {
  reverbReturn: 0.42,
  lowShelfGainDb: 4.0,
  highShelfGainDb: 2.0,
  compThreshold: -6,
  drumKit: 'orchestra',
  hitSoundStyle: 'soft',
};

// 코드 진행별 구성음 정의 (D 메이저 + 파이널 클라이막스 E 메이저 전조 + 영웅 ♭VI·♭VII)
const CHORDS = {
  // D 메이저 코드군
  D: { bass: 'D2', highBass: 'D3', strings: ['D3', 'F#3', 'A3', 'D4'], arp: ['D4', 'F#4', 'A4', 'D5'] },
  A: { bass: 'A2', highBass: 'A3', strings: ['A3', 'C#4', 'E4', 'A4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
  Bm7: { bass: 'B2', highBass: 'B3', strings: ['B3', 'D4', 'F#4', 'A4'], arp: ['B4', 'D5', 'F#5', 'A5'] },
  'F#m7': { bass: 'F#2', highBass: 'F#3', strings: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#4', 'A4', 'C#5', 'E5'] },
  G: { bass: 'G2', highBass: 'G3', strings: ['G3', 'B3', 'D4', 'G4'], arp: ['G4', 'B4', 'D5', 'G5'] },
  Em7: { bass: 'E2', highBass: 'E3', strings: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
  Asus4: { bass: 'A2', highBass: 'A3', strings: ['A3', 'D4', 'E4', 'A4'], arp: ['A4', 'D5', 'E5', 'A5'] },
  Bb: { bass: 'Bb2', highBass: 'Bb3', strings: ['Bb3', 'D4', 'F4', 'Bb4'], arp: ['Bb4', 'D5', 'F5', 'Bb5'] },
  C: { bass: 'C2', highBass: 'C3', strings: ['C3', 'E3', 'G3', 'C4'], arp: ['C4', 'E4', 'G4', 'C5'] },
  // E 메이저(+2반음 전조) 코드군
  E: { bass: 'E2', highBass: 'E3', strings: ['E3', 'G#3', 'B3', 'E4'], arp: ['E4', 'G#4', 'B4', 'E5'] },
  B: { bass: 'B2', highBass: 'B3', strings: ['B3', 'D#4', 'F#4', 'B4'], arp: ['B4', 'D#5', 'F#5', 'B5'] },
  Bsus4: { bass: 'B2', highBass: 'B3', strings: ['B3', 'E4', 'F#4', 'B4'], arp: ['B4', 'E5', 'F#5', 'B5'] },
  'C#m7': { bass: 'C#2', highBass: 'C#3', strings: ['C#3', 'E3', 'G#3', 'B3'], arp: ['C#4', 'E4', 'G#4', 'B4'] },
  'G#m7': { bass: 'G#2', highBass: 'G#3', strings: ['G#3', 'B3', 'D#4', 'F#4'], arp: ['G#4', 'B4', 'D#5', 'F#5'] },
  AE: { bass: 'A2', highBass: 'A3', strings: ['A3', 'C#4', 'E4', 'A4'], arp: ['A4', 'C#5', 'E5', 'A5'] },
  'F#m7E': { bass: 'F#2', highBass: 'F#3', strings: ['F#3', 'A3', 'C#4', 'E4'], arp: ['F#4', 'A4', 'C#5', 'E5'] },
};

// 마디별 코드 진행 (총 52마디 = 208박, 122 BPM 기준 약 102.3초 + 여운, 2박 코드 체인지 포함)
const PROGRESSION = [
  // 호른 + 하프 팡파레 인트로 (마디 0~3, 0~16박)
  { bar: 0, chord: 'D', section: 'intro' },
  { bar: 1, chord: 'G', section: 'intro' },
  { bar: 2, chord: 'A', section: 'intro' },
  { bar: 3, chord: 'D', section: 'intro' },
  // 1절 경쾌한 모험 행진 (마디 4~11, 16~48박, 2박 코드 체인지 활용)
  { bar: 4, chord: 'D', halfChord: 'A', section: 'field' },
  { bar: 5, chord: 'Bm7', halfChord: 'F#m7', section: 'field' },
  { bar: 6, chord: 'G', halfChord: 'D', section: 'field' },
  { bar: 7, chord: 'Em7', halfChord: 'A', section: 'field' },
  { bar: 8, chord: 'D', halfChord: 'A', section: 'field' },
  { bar: 9, chord: 'Bm7', halfChord: 'G', section: 'field' },
  { bar: 10, chord: 'Em7', section: 'field' },
  { bar: 11, chord: 'A', section: 'field' },
  // 1절 프리코러스 빌드업 (마디 12~15, 48~64박)
  { bar: 12, chord: 'Bm7', section: 'pre' },
  { bar: 13, chord: 'G', section: 'pre' },
  { bar: 14, chord: 'Bb', halfChord: 'C', section: 'pre' },
  { bar: 15, chord: 'Asus4', section: 'preBuild' },
  // 1코러스 영웅적 메인 테마 (마디 16~23, 64~96박)
  { bar: 16, chord: 'D', section: 'chorus' },
  { bar: 17, chord: 'A', section: 'chorus' },
  { bar: 18, chord: 'Bm7', section: 'chorus' },
  { bar: 19, chord: 'G', halfChord: 'A', section: 'chorus' },
  { bar: 20, chord: 'D', section: 'chorus' },
  { bar: 21, chord: 'Em7', section: 'chorus' },
  { bar: 22, chord: 'G', section: 'chorus' },
  { bar: 23, chord: 'A', section: 'chorus' },
  // 브릿지: 플루트 + 하프 하늘 회상 정적 (마디 24~27, 96~112박)
  { bar: 24, chord: 'Bm7', section: 'bridge' },
  { bar: 25, chord: 'G', section: 'bridge' },
  { bar: 26, chord: 'Em7', section: 'bridge' },
  { bar: 27, chord: 'Asus4', section: 'bridge' },
  // 2절 모험 질주 변주 (마디 28~35, 112~144박)
  { bar: 28, chord: 'D', halfChord: 'A', section: 'field2' },
  { bar: 29, chord: 'Bm7', halfChord: 'F#m7', section: 'field2' },
  { bar: 30, chord: 'G', halfChord: 'D', section: 'field2' },
  { bar: 31, chord: 'Em7', halfChord: 'A', section: 'field2' },
  { bar: 32, chord: 'G', section: 'field2' },
  { bar: 33, chord: 'D', section: 'field2' },
  { bar: 34, chord: 'Em7', section: 'field2' },
  { bar: 35, chord: 'A', section: 'field2' },
  // 파이널 빌드업: E 메이저 전조 피벗 + 팀파니 가속 롤 (마디 36~39, 144~160박)
  { bar: 36, chord: 'Bm7', section: 'pre2' },
  { bar: 37, chord: 'G', section: 'pre2' },
  { bar: 38, chord: 'C', halfChord: 'D', section: 'pre2' },
  { bar: 39, chord: 'Bsus4', section: 'pre2Build' },
  // 파이널 클라이막스: D -> E(+2반음) 전조! 영웅적 풀 오케스트라 (마디 40~47, 160~192박)
  { bar: 40, chord: 'E', section: 'finalClimax' },
  { bar: 41, chord: 'B', section: 'finalClimax' },
  { bar: 42, chord: 'C#m7', section: 'finalClimax' },
  { bar: 43, chord: 'AE', halfChord: 'B', section: 'finalClimax' },
  { bar: 44, chord: 'E', section: 'finalClimax' },
  { bar: 45, chord: 'F#m7E', section: 'finalClimax' },
  { bar: 46, chord: 'AE', section: 'finalClimax' },
  { bar: 47, chord: 'B', section: 'finalClimax' },
  // 승리의 대단원 피날레 (마디 48~51, 192~208박, C -> D -> E 영웅 종지!)
  { bar: 48, chord: 'C', section: 'finale' },
  { bar: 49, chord: 'D', section: 'finale' },
  { bar: 50, chord: 'E', section: 'finaleEnd' },
  { bar: 51, chord: 'E', section: 'ending' },
];

// 섹션별 키음 멜로디 이벤트 (horn -> flute -> horn -> brass -> flute 회상 -> 전조 brass+horn)
const MELODY_EVENTS = [
  // 인트로 영웅 팡파레 (4~16박, 호른)
  { beat: 4, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.28 },
  { beat: 5, duration: 0.5, note: 'A4', instrument: 'horn', gain: 0.27 },
  { beat: 5.5, duration: 0.5, note: 'B4', instrument: 'horn', gain: 0.28 },
  { beat: 6, duration: 1.5, note: 'D5', instrument: 'horn', gain: 0.3 },
  { beat: 8, duration: 0.75, note: 'A4', instrument: 'horn', gain: 0.29 },
  { beat: 9, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.3 },
  { beat: 10, duration: 1.5, note: 'C#5', instrument: 'horn', gain: 0.31 },
  { beat: 12, duration: 1.0, note: 'D5', instrument: 'horn', gain: 0.32 },
  { beat: 13.5, duration: 0.5, note: 'A4', instrument: 'horn', gain: 0.29 },
  { beat: 14, duration: 1.25, note: 'F#4', instrument: 'horn', gain: 0.3 },

  // 1절 경쾌한 모험 행진 (16~48박, 플루트 부점 행진 리듬)
  { beat: 16, duration: 0.75, note: 'D4', instrument: 'flute', gain: 0.29 },
  { beat: 16.75, duration: 0.5, note: 'F#4', instrument: 'flute', gain: 0.28 },
  { beat: 17.5, duration: 0.5, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 18, duration: 0.75, note: 'E4', instrument: 'flute', gain: 0.29 },
  { beat: 19, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 20, duration: 0.75, note: 'F#4', instrument: 'flute', gain: 0.29 },
  { beat: 21, duration: 0.5, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 21.5, duration: 0.5, note: 'A4', instrument: 'flute', gain: 0.29 },
  { beat: 22, duration: 1.25, note: 'F#4', instrument: 'flute', gain: 0.3 },
  { beat: 24, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.3 },
  { beat: 24.75, duration: 0.5, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 25.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: 26, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 27, duration: 0.75, note: 'F#4', instrument: 'flute', gain: 0.29 },
  { beat: 28, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: 29, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 30, duration: 1.25, note: 'A4', instrument: 'flute', gain: 0.31 },

  { beat: 32, duration: 0.75, note: 'F#4', instrument: 'flute', gain: 0.29 },
  { beat: 32.75, duration: 0.5, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 33.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: 34, duration: 0.75, note: 'C#5', instrument: 'flute', gain: 0.31 },
  { beat: 35, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 36, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 37, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.31 },
  { beat: 37.5, duration: 0.5, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 38, duration: 1.25, note: 'G4', instrument: 'flute', gain: 0.3 },
  { beat: 40, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 41, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: 42, duration: 0.75, note: 'E4', instrument: 'flute', gain: 0.29 },
  { beat: 43, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: 44, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 45, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.31 },
  { beat: 46, duration: 1.25, note: 'A4', instrument: 'flute', gain: 0.31 },

  // 1절 프리코러스 빌드업 (48~64박, 호른 + 63.5~64박 무음 브레이크)
  { beat: 48, duration: 0.75, note: 'F#4', instrument: 'horn', gain: 0.3 },
  { beat: 49, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.31 },
  { beat: 50, duration: 1.25, note: 'D5', instrument: 'horn', gain: 0.32 },
  { beat: 52, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.31 },
  { beat: 53, duration: 0.75, note: 'A4', instrument: 'horn', gain: 0.3 },
  { beat: 54, duration: 0.75, note: 'G4', instrument: 'horn', gain: 0.3 },
  { beat: 55, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.31 },
  { beat: 56, duration: 0.75, note: 'Bb4', instrument: 'horn', gain: 0.32 },
  { beat: 57, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.33 },
  { beat: 58, duration: 0.75, note: 'C5', instrument: 'horn', gain: 0.32 },
  { beat: 59, duration: 0.75, note: 'E5', instrument: 'horn', gain: 0.33 },
  { beat: 60, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.33 },
  { beat: 61, duration: 0.75, note: 'E5', instrument: 'horn', gain: 0.34 },
  { beat: 62, duration: 1.0, note: 'C#5', instrument: 'horn', gain: 0.35 },
  { beat: 62, duration: 1.0, note: 'A4', instrument: 'horn', gain: 0.28 },

  // 1코러스 영웅적 메인 테마 (64~96박, 브라스 + 호른)
  { beat: 64, duration: 1.0, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 64, duration: 1.0, note: 'A4', instrument: 'horn', gain: 0.28 },
  { beat: 65.5, duration: 0.5, note: 'C#5', instrument: 'brass', gain: 0.31 },
  { beat: 66, duration: 1.25, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 68, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: 69, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.31 },
  { beat: 70, duration: 0.5, note: 'A4', instrument: 'brass', gain: 0.31 },
  { beat: 70.5, duration: 0.5, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 71, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.32 },
  { beat: 72, duration: 0.75, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 73, duration: 0.75, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 74, duration: 1.25, note: 'F#4', instrument: 'brass', gain: 0.31 },
  { beat: 76, duration: 0.75, note: 'G4', instrument: 'brass', gain: 0.31 },
  { beat: 77, duration: 0.75, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: 78, duration: 1.25, note: 'A4', instrument: 'brass', gain: 0.33 },

  { beat: 80, duration: 1.0, note: 'A4', instrument: 'brass', gain: 0.34 },
  { beat: 80, duration: 1.0, note: 'F#4', instrument: 'horn', gain: 0.28 },
  { beat: 81.5, duration: 0.5, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 82, duration: 1.25, note: 'D5', instrument: 'brass', gain: 0.34 },
  { beat: 84, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.33 },
  { beat: 85, duration: 0.75, note: 'D5', instrument: 'brass', gain: 0.32 },
  { beat: 86, duration: 0.75, note: 'B4', instrument: 'brass', gain: 0.31 },
  { beat: 87, duration: 0.75, note: 'G4', instrument: 'brass', gain: 0.31 },
  { beat: 88, duration: 0.75, note: 'B4', instrument: 'brass', gain: 0.32 },
  { beat: 89, duration: 0.75, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 90, duration: 1.25, note: 'E5', instrument: 'brass', gain: 0.34 },
  { beat: 92, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.32 },
  { beat: 93, duration: 0.75, note: 'D5', instrument: 'brass', gain: 0.33 },
  { beat: 94, duration: 1.25, note: 'E5', instrument: 'brass', gain: 0.34 },

  // 브릿지: 플루트 + 하프 하늘 회상 정적 (96~112박, 플루트 독주)
  { beat: 96, duration: 1.75, note: 'D5', instrument: 'flute', gain: 0.3 },
  { beat: 98, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.28 },
  { beat: 99, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.28 },
  { beat: 100, duration: 1.75, note: 'G4', instrument: 'flute', gain: 0.29 },
  { beat: 102, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.29 },
  { beat: 103, duration: 0.75, note: 'D5', instrument: 'flute', gain: 0.3 },
  { beat: 104, duration: 1.75, note: 'B4', instrument: 'flute', gain: 0.3 },
  { beat: 106, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.28 },
  { beat: 107, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.29 },
  { beat: 108, duration: 1.75, note: 'D5', instrument: 'flute', gain: 0.3 },
  { beat: 110, duration: 1.5, note: 'C#5', instrument: 'flute', gain: 0.3 },

  // 2절 모험 질주 변주 (112~144박, 플루트 -> 호른 교차)
  { beat: 112, duration: 0.75, note: 'F#4', instrument: 'flute', gain: 0.31 },
  { beat: 112.75, duration: 0.5, note: 'A4', instrument: 'flute', gain: 0.31 },
  { beat: 113.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: 114, duration: 0.75, note: 'C#5', instrument: 'flute', gain: 0.31 },
  { beat: 115, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.3 },
  { beat: 116, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.31 },
  { beat: 117, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: 117.5, duration: 0.5, note: 'C#5', instrument: 'flute', gain: 0.31 },
  { beat: 118, duration: 1.25, note: 'A4', instrument: 'flute', gain: 0.31 },
  { beat: 120, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.31 },
  { beat: 120.75, duration: 0.5, note: 'B4', instrument: 'flute', gain: 0.31 },
  { beat: 121.5, duration: 0.5, note: 'D5', instrument: 'flute', gain: 0.32 },
  { beat: 122, duration: 0.75, note: 'F#4', instrument: 'flute', gain: 0.3 },
  { beat: 123, duration: 0.75, note: 'A4', instrument: 'flute', gain: 0.31 },
  { beat: 124, duration: 0.75, note: 'G4', instrument: 'flute', gain: 0.3 },
  { beat: 125, duration: 0.75, note: 'B4', instrument: 'flute', gain: 0.31 },
  { beat: 126, duration: 1.25, note: 'A4', instrument: 'flute', gain: 0.32 },

  { beat: 128, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.32 },
  { beat: 129, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.33 },
  { beat: 130, duration: 0.75, note: 'G4', instrument: 'horn', gain: 0.31 },
  { beat: 131, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.32 },
  { beat: 132, duration: 0.75, note: 'A4', instrument: 'horn', gain: 0.32 },
  { beat: 133, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.33 },
  { beat: 134, duration: 1.25, note: 'F#4', instrument: 'horn', gain: 0.32 },
  { beat: 136, duration: 0.75, note: 'G4', instrument: 'horn', gain: 0.32 },
  { beat: 137, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.33 },
  { beat: 138, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.34 },
  { beat: 139, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.32 },
  { beat: 140, duration: 0.75, note: 'C#5', instrument: 'horn', gain: 0.33 },
  { beat: 141, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.32 },
  { beat: 142, duration: 1.25, note: 'A4', instrument: 'horn', gain: 0.33 },

  // 파이널 빌드업 (144~160박, 호른 + Bsus4 전조 피벗 + 159.5~160박 무음 브레이크)
  { beat: 144, duration: 0.75, note: 'F#4', instrument: 'horn', gain: 0.32 },
  { beat: 145, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.33 },
  { beat: 146, duration: 1.25, note: 'D5', instrument: 'horn', gain: 0.34 },
  { beat: 148, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.34 },
  { beat: 149, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.33 },
  { beat: 150, duration: 0.75, note: 'G4', instrument: 'horn', gain: 0.32 },
  { beat: 151, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.33 },
  { beat: 152, duration: 0.75, note: 'C5', instrument: 'horn', gain: 0.34 },
  { beat: 153, duration: 0.75, note: 'E5', instrument: 'horn', gain: 0.35 },
  { beat: 154, duration: 0.75, note: 'D5', instrument: 'horn', gain: 0.35 },
  { beat: 155, duration: 0.75, note: 'F#5', instrument: 'horn', gain: 0.36 },
  { beat: 156, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 157, duration: 0.75, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 158, duration: 1.0, note: 'D#5', instrument: 'brass', gain: 0.38 },
  { beat: 158, duration: 1.0, note: 'B4', instrument: 'horn', gain: 0.32 },

  // 파이널 클라이막스 1 (160~176박, D -> E(+2반음) 전조! 영웅적 브라스+호른)
  { beat: 160, duration: 1.0, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 160, duration: 1.0, note: 'B4', instrument: 'horn', gain: 0.31 },
  { beat: 161.5, duration: 0.5, note: 'D#5', instrument: 'brass', gain: 0.34 },
  { beat: 162, duration: 1.25, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 164, duration: 0.75, note: 'F#5', instrument: 'brass', gain: 0.36 },
  { beat: 164, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.3 },
  { beat: 165, duration: 0.75, note: 'D#5', instrument: 'brass', gain: 0.34 },
  { beat: 166, duration: 0.5, note: 'B4', instrument: 'brass', gain: 0.33 },
  { beat: 166.5, duration: 0.5, note: 'C#5', instrument: 'brass', gain: 0.34 },
  { beat: 167, duration: 0.75, note: 'D#5', instrument: 'brass', gain: 0.35 },
  { beat: 168, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 168, duration: 0.75, note: 'G#4', instrument: 'horn', gain: 0.3 },
  { beat: 169, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.34 },
  { beat: 170, duration: 1.25, note: 'G#4', instrument: 'brass', gain: 0.34 },
  { beat: 172, duration: 0.75, note: 'A4', instrument: 'brass', gain: 0.34 },
  { beat: 173, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.35 },
  { beat: 174, duration: 1.25, note: 'B4', instrument: 'brass', gain: 0.36 },

  // 파이널 클라이막스 2 (176~192박, E 메이저 대모험 절정)
  { beat: 176, duration: 1.0, note: 'G#5', instrument: 'brass', gain: 0.38 },
  { beat: 176, duration: 1.0, note: 'E5', instrument: 'horn', gain: 0.32 },
  { beat: 177.5, duration: 0.5, note: 'F#5', instrument: 'brass', gain: 0.35 },
  { beat: 178, duration: 1.25, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 180, duration: 0.75, note: 'F#5', instrument: 'brass', gain: 0.36 },
  { beat: 181, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: 182, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.34 },
  { beat: 183, duration: 0.75, note: 'A4', instrument: 'brass', gain: 0.34 },
  { beat: 184, duration: 0.75, note: 'C#5', instrument: 'brass', gain: 0.35 },
  { beat: 185, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 186, duration: 1.25, note: 'F#5', instrument: 'brass', gain: 0.37 },
  { beat: 188, duration: 0.75, note: 'D#5', instrument: 'brass', gain: 0.36 },
  { beat: 188, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.3 },
  { beat: 189.5, duration: 0.5, note: 'E5', instrument: 'brass', gain: 0.35 },
  { beat: 190, duration: 1.25, note: 'F#5', instrument: 'brass', gain: 0.37 },

  // 승리의 대단원 피날레 (192~208박, C -> D -> E 영웅 종지!)
  { beat: 192, duration: 1.0, note: 'C5', instrument: 'brass', gain: 0.37 },
  { beat: 192, duration: 1.0, note: 'G4', instrument: 'horn', gain: 0.31 },
  { beat: 194, duration: 1.25, note: 'E5', instrument: 'brass', gain: 0.37 },
  { beat: 196, duration: 0.75, note: 'D5', instrument: 'brass', gain: 0.36 },
  { beat: 197, duration: 0.75, note: 'E5', instrument: 'brass', gain: 0.36 },
  { beat: 198, duration: 1.25, note: 'F#5', instrument: 'brass', gain: 0.38 },
  { beat: 200, duration: 0.75, note: 'E5', instrument: 'horn', gain: 0.36 },
  { beat: 201, duration: 0.75, note: 'B4', instrument: 'horn', gain: 0.34 },
  { beat: 202, duration: 1.25, note: 'G#4', instrument: 'horn', gain: 0.34 },
  { beat: 204, duration: 2.5, note: 'E5', instrument: 'brass', gain: 0.38 },
  { beat: 204, duration: 2.5, note: 'G#4', instrument: 'horn', gain: 0.32 },
];

// 반주(호른·브라스 패드, 오케스트라 스트링, 피치카토, 하프, 팀파니, 라이저, 임팩트, 크래시) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 인트로 오프닝 하프 + 호른 팡파레 (0~4박)
  events.push({ beat: 0, duration: 0.5, note: 'D5', instrument: 'horn', gain: 0.24 });
  events.push({ beat: 0.5, duration: 0.5, note: 'F#5', instrument: 'horn', gain: 0.24 });
  events.push({ beat: 1, duration: 0.5, note: 'A5', instrument: 'horn', gain: 0.26 });
  events.push({ beat: 2, duration: 1.6, note: 'D6', instrument: 'horn', gain: 0.28 });

  // 엔딩 여운 하프·플루트 반짝임 (205.5~208박)
  events.push({ beat: 206, duration: 1.8, note: 'B5', instrument: 'flute', gain: 0.16 });
  events.push({ beat: 206.5, duration: 1.5, note: 'E6', instrument: 'pluck', gain: 0.18 });

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord1 = CHORDS[item.chord];
    const chord2 = item.halfChord ? CHORDS[item.halfChord] : chord1;
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isField = sec === 'field' || sec === 'field2';
    const isPre = sec === 'pre' || sec === 'pre2';
    const isPreBuild = sec === 'preBuild';
    const isPre2Build = sec === 'pre2Build';
    const isBuild = isPreBuild || isPre2Build;
    const isChorus = sec === 'chorus';
    const isBridge = sec === 'bridge';
    const isFinalClimax = sec === 'finalClimax';
    const isFinale = sec === 'finale' || sec === 'finaleEnd';
    const isEnding = sec === 'ending';

    // 코러스·파이널 클라이막스·피날레 임팩트 + 크래시 심벌
    if (item.bar === 16 || item.bar === 40 || item.bar === 50) {
      events.push({
        beat: startBeat,
        duration: 2.2,
        note: null,
        instrument: 'impact',
        gain: item.bar === 40 ? 0.42 : 0.36,
      });
      events.push({
        beat: startBeat,
        duration: 2.6,
        note: null,
        instrument: 'crash',
        gain: item.bar === 40 ? 0.36 : 0.3,
      });
    } else if (item.bar === 20 || item.bar === 44 || item.bar === 48) {
      events.push({ beat: startBeat, duration: 2.2, note: null, instrument: 'crash', gain: 0.28 });
    }

    // 빌드업 라이저 (무음 브레이크 직전까지 3.5박 상승)
    if (isPreBuild) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.24 });
    } else if (isPre2Build) {
      events.push({ beat: startBeat, duration: 3.5, note: null, instrument: 'riser', gain: 0.3 });
    }

    // 오케스트라 스트링 패드 (브릿지 하늘 회상에서는 얇게, 파이널에서는 웅장하게!)
    const stringGain = isFinalClimax || isFinale || isEnding
      ? 0.165
      : isChorus || isPre || isBuild
        ? 0.13
        : isIntro
          ? 0.105
          : isBridge
            ? 0.075
            : 0.095;
    if (isBuild) {
      // 빌드업 마디: 마지막 0.5박 무음 브레이크를 위해 3.2박까지만 유지
      for (const sNote of chord1.strings) {
        events.push({ beat: startBeat, duration: 3.2, note: sNote, instrument: 'strings', gain: stringGain });
      }
    } else if (item.halfChord) {
      for (const sNote of chord1.strings) {
        events.push({ beat: startBeat, duration: 1.9, note: sNote, instrument: 'strings', gain: stringGain });
      }
      for (const sNote of chord2.strings) {
        events.push({ beat: startBeat + 2, duration: 1.9, note: sNote, instrument: 'strings', gain: stringGain });
      }
    } else {
      for (const sNote of chord1.strings) {
        events.push({
          beat: startBeat,
          duration: isEnding ? 3.9 : 3.75,
          note: sNote,
          instrument: 'strings',
          gain: stringGain,
        });
      }
    }

    // 1절·2절 모험 필드: 피치카토 2박/8분 경쾌한 행진 반주!
    if (isField) {
      const pOffsets = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
      pOffsets.forEach((offset, idx) => {
        const curChord = offset < 2 ? chord1 : chord2;
        const pNote = curChord.arp[idx % 4];
        events.push({
          beat: startBeat + offset,
          duration: 0.3,
          note: pNote,
          instrument: 'pluck',
          gain: idx % 2 === 0 ? 0.16 : 0.12,
        });
      });
    }

    // 하프 아르페지오 (인트로, 브릿지 하늘 회상, 코러스, 파이널)
    if (isEnding) {
      chord1.arp.forEach((arpNote, idx) => {
        events.push({ beat: startBeat + idx * 0.5, duration: 1.8, note: arpNote, instrument: 'pluck', gain: 0.15 });
      });
    } else if (isBridge) {
      // 브릿지: 꿈결 같은 하프 아르페지오
      const bridgeOrder = [0, 1, 2, 3, 2, 1, 0, 2];
      for (let step = 0; step < 8; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.75,
          note: chord1.arp[bridgeOrder[step]],
          instrument: 'pluck',
          gain: step % 2 === 0 ? 0.15 : 0.12,
        });
      }
    } else if (isIntro || isChorus || isFinalClimax || isFinale) {
      const arpOrder = [0, 1, 2, 3, 2, 1, 2, 3];
      const arpGain = isFinalClimax || isFinale ? 0.14 : 0.12;
      for (let step = 0; step < 8; step += 1) {
        const curChord = step < 4 ? chord1 : chord2;
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.48,
          note: curChord.arp[arpOrder[step]],
          instrument: 'pluck',
          gain: step % 2 === 0 ? arpGain : arpGain * 0.8,
        });
      }
    }

    // 파이널 클라이막스 & 피날레: 호른·플루트 오케스트라 대선율 & 옥타브 화음 보강
    if (isFinalClimax || isFinale) {
      events.push({ beat: startBeat, duration: 1.8, note: chord1.arp[2], instrument: 'horn', gain: 0.16 });
      events.push({ beat: startBeat + 2, duration: 1.8, note: chord2.arp[3], instrument: 'horn', gain: 0.16 });
      events.push({ beat: startBeat + 1, duration: 0.75, note: chord1.arp[3], instrument: 'flute', gain: 0.13 });
      events.push({ beat: startBeat + 3, duration: 0.75, note: chord2.arp[2], instrument: 'flute', gain: 0.14 });
    } else if (isChorus) {
      events.push({ beat: startBeat, duration: 1.8, note: chord1.arp[1], instrument: 'horn', gain: 0.14 });
      events.push({ beat: startBeat + 2, duration: 1.8, note: chord2.arp[2], instrument: 'horn', gain: 0.14 });
    }

    // 베이스 라인 (2박 코드 체인지 반영, 빌드업 무음 브레이크 준수)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.6, note: chord1.bass, instrument: 'strings', gain: 0.38 });
    } else if (isBridge) {
      events.push({ beat: startBeat, duration: 3.5, note: chord1.bass, instrument: 'strings', gain: 0.24 });
    } else if (isBuild) {
      for (let step = 0; step < 6; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.4,
          note: step % 2 === 0 ? chord1.bass : chord1.highBass,
          instrument: 'strings',
          gain: 0.29 + step * 0.012,
        });
      }
    } else if (isIntro) {
      if (item.bar >= 2) {
        events.push({ beat: startBeat, duration: 1.8, note: chord1.bass, instrument: 'strings', gain: 0.246 });
        events.push({ beat: startBeat + 2, duration: 1.8, note: chord1.highBass, instrument: 'strings', gain: 0.28 });
      }
    } else if (isField) {
      for (let step = 0; step < 4; step += 1) {
        const curChord = step < 2 ? chord1 : chord2;
        events.push({
          beat: startBeat + step,
          duration: 0.85,
          note: step % 2 === 0 ? curChord.bass : curChord.highBass,
          instrument: 'strings',
          gain: step % 2 === 0 ? 0.34 : 0.28,
        });
      }
    } else {
      const bassGain = isFinalClimax || isFinale ? 0.35 : 0.31;
      for (let step = 0; step < 8; step += 1) {
        const curChord = step < 4 ? chord1 : chord2;
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.45,
          note: step % 2 === 0 ? curChord.bass : curChord.highBass,
          instrument: 'strings',
          gain: step % 2 === 0 ? bassGain + 0.03 : (bassGain + 0.03) * 0.78,
        });
      }
    }

    // 엔딩 타악기 종지
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.9, note: chord1.bass, instrument: 'drum', gain: 0.46 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.48 });
      continue;
    }

    // 브릿지 하늘 회상: 타악기를 완전히 비워 정적 연출 (마지막 마디 끝 예비타만)
    if (isBridge) {
      if (item.bar === 27) {
        events.push({ beat: startBeat + 3, duration: 0.4, note: chord1.bass, instrument: 'drum', gain: 0.24 });
        events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord1.bass, instrument: 'drum', gain: 0.3 });
      }
      continue;
    }

    // 빌드업 마디: 팀파니 가속 롤 + 0.5박 완전 무음 브레이크!
    if (isPreBuild) {
      for (let step = 0; step < 7; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.35,
          note: chord1.bass,
          instrument: 'drum',
          gain: 0.24 + step * 0.03,
        });
      }
      // 63.5~64박 무음 브레이크!
      continue;
    }

    if (isPre2Build) {
      for (let step = 0; step < 4; step += 1) {
        events.push({
          beat: startBeat + step * 0.5,
          duration: 0.32,
          note: chord1.bass,
          instrument: 'drum',
          gain: 0.26 + step * 0.025,
        });
      }
      // 158~159.5박 16분음표 팀파니 가속 롤 후 159.5~160박 무음 브레이크!
      for (let step = 0; step < 6; step += 1) {
        events.push({
          beat: startBeat + 2 + step * 0.25,
          duration: 0.22,
          note: chord1.bass,
          instrument: 'drum',
          gain: 0.3 + step * 0.028,
        });
      }
      continue;
    }

    // 팀파니(drum) 및 행진 리듬 섹션
    if (isIntro) {
      events.push({ beat: startBeat, duration: 0.45, note: chord1.bass, instrument: 'drum', gain: 0.34 });
      events.push({ beat: startBeat + 2, duration: 0.45, note: chord1.bass, instrument: 'drum', gain: 0.28 });
    } else if (isField) {
      events.push({ beat: startBeat, duration: 0.4, note: chord1.bass, instrument: 'drum', gain: 0.28 });
      events.push({ beat: startBeat + 2, duration: 0.4, note: chord2.bass, instrument: 'drum', gain: 0.26 });
    } else if (isPre) {
      for (let step = 0; step < 4; step += 1) {
        const curChord = step < 2 ? chord1 : chord2;
        events.push({
          beat: startBeat + step,
          duration: 0.38,
          note: curChord.bass,
          instrument: 'drum',
          gain: step === 0 ? 0.36 : 0.28,
        });
      }
    } else {
      const boost = isFinalClimax || isFinale ? 0.04 : 0;
      events.push({ beat: startBeat, duration: 0.45, note: chord1.bass, instrument: 'drum', gain: 0.4 + boost });
      events.push({ beat: startBeat + 1.5, duration: 0.35, note: chord1.bass, instrument: 'drum', gain: 0.3 + boost });
      events.push({ beat: startBeat + 2, duration: 0.4, note: chord2.bass, instrument: 'drum', gain: 0.34 + boost });
      events.push({ beat: startBeat + 3.5, duration: 0.35, note: chord2.bass, instrument: 'drum', gain: 0.32 + boost });
    }

    // 킥 / 스네어 / 하이햇
    if (!isIntro) {
      const hatStep = 0.5;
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
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: 0.42 });
      if (isChorus || isFinalClimax || isFinale) {
        events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.36 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: 0.28 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: 0.3 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 192개 노트, 쉬움 Lv.2, 행진 부점·팡파레 패턴, 교차 홀드 없음)
const NOTES = [
  // 인트로 영웅 팡파레 (4~16박)
  { beat: 4, lane: 2 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 3 },
  { beat: 6, lane: 1, length: 1.5 },
  { beat: 8, lane: 3 },
  { beat: 9, lane: 2 },
  { beat: 10, lane: 0, length: 1.5 },
  { beat: 12, lane: 1, length: 1.0 },
  { beat: 13.5, lane: 3 },
  { beat: 14, lane: 1, length: 1.25 },

  // 1절 경쾌한 모험 행진 (16~48박)
  { beat: 16, lane: 3 },
  { beat: 16.75, lane: 2 },
  { beat: 17.5, lane: 0 },
  { beat: 18, lane: 2 },
  { beat: 19, lane: 0 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 0 },
  { beat: 21.5, lane: 1 },
  { beat: 22, lane: 3, length: 1.25 },
  { beat: 24, lane: 2 },
  { beat: 24.75, lane: 0 },
  { beat: 25.5, lane: 2 },
  { beat: 26, lane: 0 },
  { beat: 27, lane: 1 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 3 },
  { beat: 30, lane: 1, length: 1.25 },

  { beat: 32, lane: 3 },
  { beat: 32.75, lane: 2 },
  { beat: 33.5, lane: 0 },
  { beat: 34, lane: 1 },
  { beat: 35, lane: 0 },
  { beat: 36, lane: 2 },
  { beat: 37, lane: 0 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 0, length: 1.25 },
  { beat: 40, lane: 2 },
  { beat: 41, lane: 1 },
  { beat: 42, lane: 0 },
  { beat: 43, lane: 2 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 46, lane: 1, length: 1.25 },

  // 1절 프리코러스 빌드업 (48~64박)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 2 },
  { beat: 50, lane: 0, length: 1.25 },
  { beat: 52, lane: 1 },
  { beat: 53, lane: 3 },
  { beat: 54, lane: 2 },
  { beat: 55, lane: 3 },
  { beat: 56, lane: 1 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 0 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 3 },
  { beat: 61, lane: 2 },
  { beat: 62, lane: 0, length: 1.0 },
  { beat: 62, lane: 2, length: 1.0 },

  // 1코러스 영웅적 메인 테마 (64~96박)
  { beat: 64, lane: 1 },
  { beat: 64, lane: 3 },
  { beat: 65.5, lane: 2 },
  { beat: 66, lane: 0, length: 1.25 },
  { beat: 68, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 70, lane: 2 },
  { beat: 70.5, lane: 3 },
  { beat: 71, lane: 2 },
  { beat: 72, lane: 0 },
  { beat: 73, lane: 2 },
  { beat: 74, lane: 0, length: 1.25 },
  { beat: 76, lane: 1 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 0, length: 1.25 },

  { beat: 80, lane: 0 },
  { beat: 80, lane: 3 },
  { beat: 81.5, lane: 2 },
  { beat: 82, lane: 3, length: 1.25 },
  { beat: 84, lane: 2 },
  { beat: 85, lane: 0 },
  { beat: 86, lane: 1 },
  { beat: 87, lane: 0 },
  { beat: 88, lane: 2 },
  { beat: 89, lane: 3 },
  { beat: 90, lane: 2, length: 1.25 },
  { beat: 92, lane: 0 },
  { beat: 93, lane: 1 },
  { beat: 94, lane: 2, length: 1.25 },

  // 브릿지: 플루트 + 하프 하늘 회상 정적 (96~112박)
  { beat: 96, lane: 0, length: 1.75 },
  { beat: 98, lane: 1 },
  { beat: 99, lane: 3 },
  { beat: 100, lane: 2, length: 1.75 },
  { beat: 102, lane: 0 },
  { beat: 103, lane: 1 },
  { beat: 104, lane: 3, length: 1.75 },
  { beat: 106, lane: 2 },
  { beat: 107, lane: 0 },
  { beat: 108, lane: 2, length: 1.75 },
  { beat: 110, lane: 1, length: 1.5 },

  // 2절 모험 질주 변주 (112~144박)
  { beat: 112, lane: 3 },
  { beat: 112.75, lane: 1 },
  { beat: 113.5, lane: 3 },
  { beat: 114, lane: 2 },
  { beat: 115, lane: 1 },
  { beat: 116, lane: 3 },
  { beat: 117, lane: 2 },
  { beat: 117.5, lane: 1 },
  { beat: 118, lane: 0, length: 1.25 },
  { beat: 120, lane: 2 },
  { beat: 120.75, lane: 3 },
  { beat: 121.5, lane: 2 },
  { beat: 122, lane: 0 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 1 },
  { beat: 125, lane: 3 },
  { beat: 126, lane: 2, length: 1.25 },

  { beat: 128, lane: 0 },
  { beat: 129, lane: 1 },
  { beat: 130, lane: 3 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 3 },
  { beat: 134, lane: 0, length: 1.25 },
  { beat: 136, lane: 1 },
  { beat: 137, lane: 3 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 1 },
  { beat: 140, lane: 3 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 1, length: 1.25 },

  // 파이널 빌드업 (144~160박)
  { beat: 144, lane: 3 },
  { beat: 145, lane: 1 },
  { beat: 146, lane: 2, length: 1.25 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 1 },
  { beat: 150, lane: 0 },
  { beat: 151, lane: 2 },
  { beat: 152, lane: 3 },
  { beat: 153, lane: 1 },
  { beat: 154, lane: 0 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 1 },
  { beat: 157, lane: 3 },
  { beat: 158, lane: 0, length: 1.0 },
  { beat: 158, lane: 2, length: 1.0 },

  // 파이널 클라이막스 1 (160~176박, E 메이저 전조! 동시타 강화)
  { beat: 160, lane: 1 },
  { beat: 160, lane: 3 },
  { beat: 161.5, lane: 0 },
  { beat: 162, lane: 2, length: 1.25 },
  { beat: 164, lane: 0 },
  { beat: 164, lane: 1 },
  { beat: 165, lane: 3 },
  { beat: 166, lane: 2 },
  { beat: 166.5, lane: 0 },
  { beat: 167, lane: 1 },
  { beat: 168, lane: 2 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 1 },
  { beat: 170, lane: 3, length: 1.25 },
  { beat: 172, lane: 2 },
  { beat: 173, lane: 0 },
  { beat: 174, lane: 1, length: 1.25 },

  // 파이널 클라이막스 2 (176~192박)
  { beat: 176, lane: 1 },
  { beat: 176, lane: 2 },
  { beat: 177.5, lane: 0 },
  { beat: 178, lane: 1, length: 1.25 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 0 },
  { beat: 182, lane: 2 },
  { beat: 183, lane: 0 },
  { beat: 184, lane: 1 },
  { beat: 185, lane: 3 },
  { beat: 186, lane: 2, length: 1.25 },
  { beat: 188, lane: 0 },
  { beat: 188, lane: 2 },
  { beat: 189.5, lane: 1 },
  { beat: 190, lane: 2, length: 1.25 },

  // 승리의 대단원 피날레 (192~207박)
  { beat: 192, lane: 1 },
  { beat: 192, lane: 3 },
  { beat: 194, lane: 1, length: 1.25 },
  { beat: 196, lane: 0 },
  { beat: 197, lane: 2 },
  { beat: 198, lane: 3, length: 1.25 },
  { beat: 200, lane: 1 },
  { beat: 201, lane: 3 },
  { beat: 202, lane: 1, length: 1.25 },
  { beat: 204, lane: 0, length: 2.5 },
  { beat: 204, lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / 4);
  const offsetInBar = beat % 4;
  const progressionItem = PROGRESSION.find((item) => item.bar === bar)
    || PROGRESSION[PROGRESSION.length - 1];
  const chordKey = offsetInBar >= 2 && progressionItem.halfChord
    ? progressionItem.halfChord
    : progressionItem.chord;
  const chord = CHORDS[chordKey];
  const primaryPitchClass = primaryNote ? primaryNote.replace(/-?\d$/, '') : '';

  const preferredOrder = [chord.arp[2], chord.arp[1], chord.arp[3], chord.arp[0]];
  for (const candidate of preferredOrder) {
    if (candidate && candidate.replace(/-?\d$/, '') !== primaryPitchClass) {
      return candidate;
    }
  }
  return chord.arp[1] || 'F#5';
}

// 섹션별 키음 악기를 유지하며 멜로디 이벤트를 채보 노트에 매핑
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
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.3),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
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
  category: 'original',
  tag: 'JRPG 오케스트라',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#82c2ff',
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
