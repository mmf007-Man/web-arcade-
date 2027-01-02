// 폭풍의 바이올린 - 집시 화성단음계 속주와 클래식 록 기타가 격돌하는 오리지널 곡 및 4키 채보 (보통 Lv.4)

const BPM = 134;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'violin';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (박진감 넘치는 록 기타·드럼 펀치와 선명한 바이올린 배음)
const AUDIO_PROFILE = {
  reverbReturn: 0.3,
  lowShelfGainDb: 4.2,
  highShelfGainDb: 2.6,
  compThreshold: -7,
  drumKit: 'rock',
  hitSoundStyle: 'crisp',
};

// 코드 진행별 구성음 정의 (G 하모닉 마이너 -> A 하모닉 마이너 +2반음 전조)
const CHORDS = {
  // 원키 (Gm 계열)
  Gm: { bass: 'G2', power: ['G2', 'D3', 'G3'], strings: ['G3', 'Bb3', 'D4'], arp: ['G4', 'Bb4', 'D5', 'G5'] },
  Eb: { bass: 'Eb2', power: ['Eb2', 'Bb2', 'Eb3'], strings: ['Eb3', 'G3', 'Bb3'], arp: ['Eb4', 'G4', 'Bb4', 'Eb5'] },
  Cm: { bass: 'C2', power: ['C2', 'G2', 'C3'], strings: ['C3', 'Eb3', 'G3'], arp: ['C4', 'Eb4', 'G4', 'C5'] },
  D7: { bass: 'D2', power: ['D2', 'A2', 'D3'], strings: ['D3', 'F#3', 'A3', 'C4'], arp: ['D4', 'F#4', 'A4', 'C5'] },
  F7: { bass: 'F2', power: ['F2', 'C3', 'F3'], strings: ['F3', 'A3', 'C4', 'Eb4'], arp: ['F4', 'A4', 'C5', 'Eb5'] },
  Bb: { bass: 'Bb2', power: ['Bb2', 'F3', 'Bb3'], strings: ['Bb3', 'D4', 'F4'], arp: ['Bb4', 'D5', 'F5', 'Bb5'] },
  // 전조용 도미넌트 및 +2반음 전조 (Am 계열)
  E7: { bass: 'E2', power: ['E2', 'B2', 'E3'], strings: ['E3', 'G#3', 'B3', 'D4'], arp: ['E4', 'G#4', 'B4', 'D5'] },
  Am: { bass: 'A2', power: ['A2', 'E3', 'A3'], strings: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
  F: { bass: 'F2', power: ['F2', 'C3', 'F3'], strings: ['F3', 'A3', 'C4'], arp: ['F4', 'A4', 'C5', 'F5'] },
  Dm: { bass: 'D2', power: ['D2', 'A2', 'D3'], strings: ['D3', 'F3', 'A3'], arp: ['D4', 'F4', 'A4', 'D5'] },
};

// 마디별 코드 진행 (총 57마디 = 228박, 약 102.1초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 나일론 기타 + 바이올린 집시 서주 (드럼 없음)
  { bar: 0, chord: 'Gm', section: 'intro' },
  { bar: 1, chord: 'Eb', section: 'intro' },
  { bar: 2, chord: 'Cm', section: 'intro' },
  { bar: 3, chord: 'D7', section: 'intro' },
  // 1절 A 파트 (마디 4~7, 16~32박) - 록 기타 + 드럼 폭풍 진입
  { bar: 4, chord: 'Gm', section: 'verseA' },
  { bar: 5, chord: 'Eb', section: 'verseA' },
  { bar: 6, chord: 'Cm', section: 'verseA' },
  { bar: 7, chord: 'D7', section: 'verseA' },
  // 1절 B 파트 (마디 8~11, 32~48박) - 집시 화성단음계(Eb-F#) 춤곡 질주
  { bar: 8, chord: 'Gm', section: 'verseB' },
  { bar: 9, chord: 'Cm', section: 'verseB' },
  { bar: 10, chord: 'D7', section: 'verseB' },
  { bar: 11, chord: 'Gm', section: 'verseB' },
  // 1절 프리코러스 빌드업 (마디 12~15, 48~64박) - 라이저 + 스네어 롤 + 0.5박 무음 브레이크
  { bar: 12, chord: 'Cm', section: 'pre' },
  { bar: 13, chord: 'F7', section: 'pre' },
  { bar: 14, chord: 'Bb', section: 'pre' },
  { bar: 15, chord: 'D7', section: 'pre' },
  // 1절 코러스 (마디 16~23, 64~96박) - Gm 폭풍의 바이올린 & 록 기타 메인 후크
  { bar: 16, chord: 'Gm', section: 'chorus' },
  { bar: 17, chord: 'Eb', section: 'chorus' },
  { bar: 18, chord: 'Cm', section: 'chorus' },
  { bar: 19, chord: 'D7', section: 'chorus' },
  { bar: 20, chord: 'Gm', section: 'chorus' },
  { bar: 21, chord: 'Cm', section: 'chorus' },
  { bar: 22, chord: 'Eb', section: 'chorus' },
  { bar: 23, chord: 'D7', section: 'chorus' },
  // 브릿지: 쳄발로 + 바이올린 긴장감 카덴차 (마디 24~29, 96~120박) - 드럼/록기타 제거
  { bar: 24, chord: 'Gm', section: 'bridge' },
  { bar: 25, chord: 'Cm', section: 'bridge' },
  { bar: 26, chord: 'D7', section: 'bridge' },
  { bar: 27, chord: 'Gm', section: 'bridge' },
  { bar: 28, chord: 'Eb', section: 'bridge2' },
  { bar: 29, chord: 'D7', section: 'bridge2' },
  // 2절 변주 (마디 30~41, 120~168박) - 나일론 기타 & 록 기타 교차 질주
  { bar: 30, chord: 'Gm', section: 'verse2' },
  { bar: 31, chord: 'Eb', section: 'verse2' },
  { bar: 32, chord: 'Cm', section: 'verse2' },
  { bar: 33, chord: 'D7', section: 'verse2' },
  { bar: 34, chord: 'Gm', section: 'verse2' },
  { bar: 35, chord: 'Cm', section: 'verse2' },
  { bar: 36, chord: 'D7', section: 'verse2' },
  { bar: 37, chord: 'Gm', section: 'verse2' },
  { bar: 38, chord: 'Gm', section: 'verse2b' },
  { bar: 39, chord: 'Cm', section: 'verse2b' },
  { bar: 40, chord: 'D7', section: 'verse2b' },
  { bar: 41, chord: 'Gm', section: 'verse2b' },
  // 파이널 빌드업 (마디 42~45, 168~184박) - E7 전조 준비 + 라이저 + 스네어 롤 + 0.5박 무음 브레이크
  { bar: 42, chord: 'Cm', section: 'finalBuild' },
  { bar: 43, chord: 'F7', section: 'finalBuild' },
  { bar: 44, chord: 'D7', section: 'finalBuild' },
  { bar: 45, chord: 'E7', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 46~53, 184~216박) - Am(+2반음) 전조! 폭풍 바이올린 16분 속주 + 록 기타 폭발
  { bar: 46, chord: 'Am', section: 'finalChorus' },
  { bar: 47, chord: 'F', section: 'finalChorus' },
  { bar: 48, chord: 'Dm', section: 'finalChorus' },
  { bar: 49, chord: 'E7', section: 'finalChorus' },
  { bar: 50, chord: 'Am', section: 'finalChorus' },
  { bar: 51, chord: 'F', section: 'finalChorus' },
  { bar: 52, chord: 'Dm', section: 'finalChorus' },
  { bar: 53, chord: 'E7', section: 'finalChorus' },
  // 아웃트로 & 피날레 (마디 54~56, 216~228박) - Am 대단원
  { bar: 54, chord: 'Dm', section: 'outro' },
  { bar: 55, chord: 'E7', section: 'outro' },
  { bar: 56, chord: 'Am', section: 'ending' },
];

// 섹션별 메인 멜로디 이벤트 (나일론기타 / 바이올린 / 쳄발로 / 록기타 키음 전환)
const MELODY_EVENTS = [
  // 인트로 집시 서주 (0~16박) - 0~4박 반주, 4~16박 나일론 기타 & 바이올린 집시 선율
  { beat: 0, duration: 0.5, note: 'G4', instrument: 'nylonGuitar', gain: 0.24 },
  { beat: 0.5, duration: 0.5, note: 'Bb4', instrument: 'nylonGuitar', gain: 0.24 },
  { beat: 1, duration: 0.5, note: 'D5', instrument: 'nylonGuitar', gain: 0.26 },
  { beat: 2, duration: 1.2, note: 'Eb5', instrument: 'violin', gain: 0.26 },
  { beat: 4, duration: 0.5, note: 'Eb4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 5, duration: 0.45, note: 'G4', instrument: 'nylonGuitar', gain: 0.28 },
  { beat: 5.5, duration: 0.45, note: 'Bb4', instrument: 'nylonGuitar', gain: 0.29 },
  { beat: 6.5, duration: 0.9, note: 'D5', instrument: 'nylonGuitar', gain: 0.3 },
  { beat: 8, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.29 },
  { beat: 9, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.28 },
  { beat: 9.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.28 },
  { beat: 10.5, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.29 },
  { beat: 12, duration: 0.45, note: 'F#4', instrument: 'violin', gain: 0.3 },
  { beat: 12.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 13, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.32 },
  { beat: 14, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.32 },

  // 1절 A 파트 (16~32박) - 비발디풍 단조 질주 + 록 기타 진입
  { beat: 16, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 16.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 17, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 17.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 18, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 19, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 20, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.32 },
  { beat: 20.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.3 },
  { beat: 21, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 22, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.31 },
  { beat: 24, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 24.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 25, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 25.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 26, duration: 0.6, note: 'Eb4', instrument: 'violin', gain: 0.3 },
  { beat: 27, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 28, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 28.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.33 },
  { beat: 29, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.34 },
  { beat: 30, duration: 1.0, note: 'D5', instrument: 'violin', gain: 0.32 },

  // 1절 B 파트 (32~48박) - 집시 증2도 스케일(Eb-F#, C#-D) 춤곡
  { beat: 32, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 32, duration: 0.6, note: 'D4', instrument: 'rockGuitar', gain: 0.27 },
  { beat: 33, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 33.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.3 },
  { beat: 34, duration: 0.6, note: 'C#5', instrument: 'violin', gain: 0.34 },
  { beat: 35, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 36, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 36.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.33 },
  { beat: 37, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 38, duration: 0.9, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 40, duration: 0.45, note: 'F#4', instrument: 'violin', gain: 0.31 },
  { beat: 40.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 41, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 41.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 42, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 42.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 43, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 44, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 44, duration: 0.6, note: 'Bb4', instrument: 'rockGuitar', gain: 0.27 },
  { beat: 45, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.31 },
  { beat: 45.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 46, duration: 1.0, note: 'G5', instrument: 'violin', gain: 0.34 },

  // 1절 프리코러스 빌드업 (48~63.5박, 63.5~64박 0.5박 무음 브레이크!)
  { beat: 48, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 49, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 49.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 50, duration: 1.0, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 52, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 53, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 53.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 54, duration: 1.0, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 56, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 56.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 57, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.31 },
  { beat: 58, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 58.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 59, duration: 0.6, note: 'F5', instrument: 'violin', gain: 0.34 },
  { beat: 60, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 60.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 61, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.36 },
  { beat: 61.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 62, duration: 1.0, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 62, duration: 1.0, note: 'A4', instrument: 'rockGuitar', gain: 0.32 },

  // 1절 코러스 (64~96박) - Gm 폭풍의 바이올린 & 록 기타 폭발
  { beat: 64, duration: 0.6, note: 'G5', instrument: 'violin', gain: 0.37 },
  { beat: 64, duration: 0.6, note: 'Bb4', instrument: 'rockGuitar', gain: 0.31 },
  { beat: 65, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.34 },
  { beat: 65.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 66, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 67, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 67.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 68, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 68.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 69, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 70, duration: 1.0, note: 'G4', instrument: 'violin', gain: 0.34 },
  { beat: 72, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.36 },
  { beat: 72, duration: 0.6, note: 'G4', instrument: 'rockGuitar', gain: 0.3 },
  { beat: 73, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 73.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 74, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 75, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 75.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 76, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 76.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.36 },
  { beat: 77, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 78, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 80, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.35 },
  { beat: 80, duration: 0.45, note: 'D5', instrument: 'rockGuitar', gain: 0.3 },
  { beat: 80.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 81, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.35 },
  { beat: 81.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 82, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.34 },
  { beat: 83, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 84, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 84.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 85, duration: 0.6, note: 'G5', instrument: 'violin', gain: 0.37 },
  { beat: 86, duration: 1.0, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 88, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.36 },
  { beat: 88, duration: 0.45, note: 'G4', instrument: 'rockGuitar', gain: 0.3 },
  { beat: 88.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 89, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 89.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 90, duration: 0.9, note: 'Bb4', instrument: 'violin', gain: 0.34 },
  { beat: 92, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 92.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 93, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.36 },
  { beat: 93.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.37 },
  { beat: 94, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.36 },

  // 브릿지: 쳄발로 + 바이올린 긴장감 카덴차 (96~120박) - 드럼·록기타 제거!
  { beat: 96, duration: 0.45, note: 'G4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 96.5, duration: 0.45, note: 'Bb4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 97, duration: 0.45, note: 'D5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 98, duration: 1.25, note: 'C#5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 100, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 100.5, duration: 0.45, note: 'Eb5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 101, duration: 0.6, note: 'G5', instrument: 'harpsichord', gain: 0.33 },
  { beat: 102, duration: 1.25, note: 'Eb5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 104, duration: 0.45, note: 'F#4', instrument: 'violin', gain: 0.32 },
  { beat: 104.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 105, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 105.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 106, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 108, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 109, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 110, duration: 1.25, note: 'G5', instrument: 'violin', gain: 0.35 },
  { beat: 112, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.33 },
  { beat: 112.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 113, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 114, duration: 1.0, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 116, duration: 0.45, note: 'F#4', instrument: 'harpsichord', gain: 0.32 },
  { beat: 116.5, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.33 },
  { beat: 117, duration: 0.45, note: 'D5', instrument: 'harpsichord', gain: 0.34 },
  { beat: 118, duration: 1.25, note: 'F#5', instrument: 'violin', gain: 0.35 },

  // 2절 변주 (120~168박) - 나일론 기타 & 바이올린 집시 댄스 가속
  { beat: 120, duration: 0.6, note: 'G4', instrument: 'nylonGuitar', gain: 0.32 },
  { beat: 121, duration: 0.45, note: 'Bb4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 121.5, duration: 0.45, note: 'D5', instrument: 'nylonGuitar', gain: 0.32 },
  { beat: 122, duration: 0.6, note: 'F#5', instrument: 'nylonGuitar', gain: 0.34 },
  { beat: 123, duration: 0.6, note: 'D5', instrument: 'nylonGuitar', gain: 0.32 },
  { beat: 124, duration: 0.45, note: 'Eb5', instrument: 'nylonGuitar', gain: 0.32 },
  { beat: 124.5, duration: 0.45, note: 'D5', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 125, duration: 0.6, note: 'Bb4', instrument: 'nylonGuitar', gain: 0.31 },
  { beat: 126, duration: 0.9, note: 'G4', instrument: 'nylonGuitar', gain: 0.32 },
  { beat: 128, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 128.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 129, duration: 0.6, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 130, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.32 },
  { beat: 131, duration: 0.6, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 132, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 133, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 133.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 134, duration: 1.0, note: 'F#4', instrument: 'violin', gain: 0.33 },
  { beat: 136, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 137, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 137.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.32 },
  { beat: 138, duration: 0.6, note: 'C#5', instrument: 'violin', gain: 0.35 },
  { beat: 139, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 140, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 140.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 141, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 142, duration: 0.9, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 144, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 144.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.34 },
  { beat: 145, duration: 0.6, note: 'F#5', instrument: 'violin', gain: 0.36 },
  { beat: 146, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 147, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 148, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 149, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 150, duration: 1.0, note: 'G4', instrument: 'violin', gain: 0.34 },
  { beat: 152, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.34 },
  { beat: 152, duration: 0.45, note: 'D4', instrument: 'rockGuitar', gain: 0.29 },
  { beat: 152.5, duration: 0.45, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 153, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 153.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 154, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 155, duration: 0.6, note: 'Bb4', instrument: 'violin', gain: 0.33 },
  { beat: 156, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 156.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 157, duration: 0.6, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 158, duration: 0.9, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 160, duration: 0.45, note: 'F#4', instrument: 'violin', gain: 0.34 },
  { beat: 160.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 161, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 161.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.36 },
  { beat: 162, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 163, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 164, duration: 0.6, note: 'G4', instrument: 'violin', gain: 0.35 },
  { beat: 164, duration: 0.6, note: 'Bb4', instrument: 'rockGuitar', gain: 0.3 },
  { beat: 165, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 166, duration: 1.0, note: 'G5', instrument: 'violin', gain: 0.36 },

  // 파이널 빌드업 (168~183.5박, E7 전조 직전 0.5박 완전 무음 브레이크!)
  { beat: 168, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 169, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.35 },
  { beat: 169.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 170, duration: 1.0, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 172, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 173, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 173.5, duration: 0.45, note: 'Eb5', instrument: 'violin', gain: 0.36 },
  { beat: 174, duration: 1.0, note: 'F5', instrument: 'violin', gain: 0.36 },
  { beat: 176, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.36 },
  { beat: 176.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.35 },
  { beat: 177, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 178, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 179, duration: 0.6, note: 'F#5', instrument: 'violin', gain: 0.37 },
  { beat: 180, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.37 },
  { beat: 180.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.37 },
  { beat: 181, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.38 },
  { beat: 181.5, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.39 },
  { beat: 182, duration: 1.0, note: 'G#5', instrument: 'violin', gain: 0.41 },
  { beat: 182, duration: 1.0, note: 'B4', instrument: 'rockGuitar', gain: 0.35 },

  // 파이널 클라이막스 (184~216박) - Am (+2반음 전조!) 폭풍 바이올린 16분음표 속주 + 록 기타 폭발!
  { beat: 184, duration: 0.6, note: 'A5', instrument: 'violin', gain: 0.4 },
  { beat: 184, duration: 0.6, note: 'C5', instrument: 'rockGuitar', gain: 0.35 },
  { beat: 185, duration: 0.45, note: 'G#5', instrument: 'violin', gain: 0.37 },
  { beat: 185.5, duration: 0.25, note: 'A5', instrument: 'violin', gain: 0.38 },
  { beat: 185.75, duration: 0.25, note: 'G#5', instrument: 'violin', gain: 0.37 },
  { beat: 186, duration: 0.6, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 187, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 188, duration: 0.45, note: 'F5', instrument: 'violin', gain: 0.37 },
  { beat: 188.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 189, duration: 0.6, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 190, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.37 },
  { beat: 192, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.38 },
  { beat: 192, duration: 0.45, note: 'A4', instrument: 'rockGuitar', gain: 0.33 },
  { beat: 192.5, duration: 0.25, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 192.75, duration: 0.25, note: 'F5', instrument: 'violin', gain: 0.38 },
  { beat: 193, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 194, duration: 0.6, note: 'A4', instrument: 'violin', gain: 0.35 },
  { beat: 195, duration: 0.6, note: 'F5', instrument: 'violin', gain: 0.37 },
  { beat: 196, duration: 0.6, note: 'G#5', instrument: 'violin', gain: 0.4 },
  { beat: 196, duration: 0.6, note: 'B4', instrument: 'rockGuitar', gain: 0.34 },
  { beat: 197, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 197.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.35 },
  { beat: 198, duration: 1.0, note: 'G#4', instrument: 'violin', gain: 0.37 },
  { beat: 200, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.38 },
  { beat: 200, duration: 0.45, note: 'E4', instrument: 'rockGuitar', gain: 0.33 },
  { beat: 200.5, duration: 0.25, note: 'B4', instrument: 'violin', gain: 0.36 },
  { beat: 200.75, duration: 0.25, note: 'C5', instrument: 'violin', gain: 0.37 },
  { beat: 201, duration: 0.45, note: 'D#5', instrument: 'violin', gain: 0.39 },
  { beat: 201.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.39 },
  { beat: 202, duration: 0.6, note: 'A5', instrument: 'violin', gain: 0.4 },
  { beat: 203, duration: 0.6, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 204, duration: 0.6, note: 'F5', instrument: 'violin', gain: 0.38 },
  { beat: 204, duration: 0.6, note: 'C5', instrument: 'rockGuitar', gain: 0.33 },
  { beat: 205, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 205.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.36 },
  { beat: 206, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.37 },
  { beat: 208, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.38 },
  { beat: 208, duration: 0.45, note: 'F4', instrument: 'rockGuitar', gain: 0.33 },
  { beat: 208.5, duration: 0.25, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 208.75, duration: 0.25, note: 'F5', instrument: 'violin', gain: 0.38 },
  { beat: 209, duration: 0.6, note: 'A5', instrument: 'violin', gain: 0.4 },
  { beat: 210, duration: 0.6, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 211, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 212, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.38 },
  { beat: 212.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.38 },
  { beat: 213, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.39 },
  { beat: 213.5, duration: 0.45, note: 'G#5', instrument: 'violin', gain: 0.4 },
  { beat: 214, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.41 },
  { beat: 214, duration: 1.5, note: 'G#4', instrument: 'rockGuitar', gain: 0.35 },

  // 아웃트로 & 피날레 (216~228박) - Am 대단원
  { beat: 216, duration: 0.6, note: 'F5', instrument: 'violin', gain: 0.36 },
  { beat: 217, duration: 0.6, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 218, duration: 1.25, note: 'A4', instrument: 'nylonGuitar', gain: 0.34 },
  { beat: 220, duration: 0.6, note: 'G#4', instrument: 'violin', gain: 0.36 },
  { beat: 221, duration: 0.6, note: 'B4', instrument: 'violin', gain: 0.36 },
  { beat: 222, duration: 1.25, note: 'E5', instrument: 'violin', gain: 0.38 },
  { beat: 224, duration: 3.0, note: 'A5', instrument: 'violin', gain: 0.4 },
  { beat: 224, duration: 3.0, note: 'E4', instrument: 'rockGuitar', gain: 0.35 },
];

// 반주(록기타 파워코드 리프, 나일론기타, 쳄발로, 현악 오스티나토, 베이스, 록 드럼, 라이저/임팩트) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  for (const item of PROGRESSION) {
    const startBeat = item.bar * 4;
    const chord = CHORDS[item.chord];
    const isIntro = item.section === 'intro';
    const isVerse = item.section === 'verseA' || item.section === 'verseB'
      || item.section === 'verse2' || item.section === 'verse2b';
    const isPre = item.section === 'pre';
    const isFinalBuild = item.section === 'finalBuild';
    const isBuild = isPre || isFinalBuild;
    const isChorus = item.section === 'chorus';
    const isFinalChorus = item.section === 'finalChorus';
    const isAnyChorus = isChorus || isFinalChorus;
    const isBridge = item.section === 'bridge';
    const isBridge2 = item.section === 'bridge2';
    const isOutro = item.section === 'outro';
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 15 || item.bar === 45;

    // 전환 이펙트 (코러스/파이널 폭발 임팩트 & 크래시, 빌드업 라이저)
    if (item.bar === 16 || item.bar === 46) {
      events.push({ beat: startBeat, duration: 1.8, note: null, instrument: 'impact', gain: item.bar === 46 ? 0.56 : 0.46 });
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'crash', gain: item.bar === 46 ? 0.44 : 0.36 });
    } else if (item.bar === 20 || item.bar === 50 || item.bar === 56) {
      events.push({ beat: startBeat, duration: 2.5, note: null, instrument: 'crash', gain: 0.32 });
    }

    if (isBreakBar) {
      events.push({ beat: startBeat + 0.5, duration: 3.0, note: null, instrument: 'riser', gain: item.bar === 45 ? 0.44 : 0.36 });
    }

    // 나일론 기타 집시 스트럼 (인트로, 2절 전반, 아웃트로, 엔딩)
    if (isIntro || item.section === 'verse2' || isOutro || isEnding) {
      if (isEnding) {
        chord.arp.forEach((arpNote, idx) => {
          events.push({ beat: startBeat + idx * 0.25, duration: 2.8 - idx * 0.25, note: arpNote, instrument: 'nylonGuitar', gain: 0.18 });
        });
      } else {
        const step = isIntro ? 1.0 : 0.5;
        let idx = 0;
        for (let off = 0; off < 4; off += step) {
          events.push({
            beat: startBeat + off,
            duration: step * 0.9,
            note: chord.arp[idx % chord.arp.length],
            instrument: 'nylonGuitar',
            gain: isIntro ? 0.16 : 0.14,
          });
          idx += 1;
        }
      }
    }

    // 쳄발로 바로크·집시 긴장감 아르페지오 (브릿지, 코러스, 파이널 클라이막스)
    if (isBridge || isBridge2 || isAnyChorus) {
      const pattern = [0, 1, 2, 3, 2, 1, 3, 2];
      const hcGain = isBridge || isBridge2 ? 0.16 : isFinalChorus ? 0.14 : 0.11;
      for (let i = 0; i < 8; i += 1) {
        events.push({
          beat: startBeat + i * 0.5,
          duration: 0.4,
          note: chord.arp[pattern[i]],
          instrument: 'harpsichord',
          gain: i % 2 === 0 ? hcGain : hcGain * 0.85,
        });
      }
    }

    // 강렬한 단조 현악 오스티나토 (브레이크 마디 마지막 0.5박 무음!)
    if (!isIntro) {
      const strGain = isFinalChorus ? 0.17 : isChorus ? 0.14 : isBridge ? 0.08 : 0.11;
      const strDur = isEnding ? 3.8 : isBreakBar ? 3.2 : 1.75;
      for (const strNote of chord.strings) {
        events.push({ beat: startBeat, duration: strDur, note: strNote, instrument: 'strings', gain: strGain });
        if (!isEnding && !isBreakBar && !isBridge) {
          events.push({ beat: startBeat + 2, duration: 1.75, note: strNote, instrument: 'strings', gain: strGain * 0.92 });
        }
      }
      // 파이널 클라이막스 고음 옥타브 풀 스트링 더블링
      if (isFinalChorus || isEnding) {
        events.push({ beat: startBeat, duration: isEnding ? 3.8 : 1.75, note: chord.arp[3], instrument: 'strings', gain: 0.14 });
        if (!isEnding) {
          events.push({ beat: startBeat + 2, duration: 1.75, note: chord.arp[3], instrument: 'strings', gain: 0.13 });
        }
      }
    }

    // 오버드라이브 록 기타 파워코드 리프 (인트로·브릿지 제외!)
    if (!isIntro && !isBridge && !isBridge2) {
      if (isEnding) {
        for (const pNote of chord.power) {
          events.push({ beat: startBeat, duration: 3.4, note: pNote, instrument: 'rockGuitar', gain: 0.18 });
        }
      } else {
        const gtrGain = isFinalChorus ? 0.18 : isChorus ? 0.15 : isBuild ? 0.13 : 0.11;
        const gtrBeats = isBreakBar
          ? [0, 0.5, 1, 1.5, 2, 2.5, 3]
          : isFinalChorus
            ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
            : isChorus || item.section === 'verse2b'
              ? [0, 0.5, 1.5, 2, 2.5, 3.5]
              : [0, 1.5, 2, 3.5];
        for (const off of gtrBeats) {
          for (const pNote of chord.power) {
            events.push({
              beat: startBeat + off,
              duration: 0.36,
              note: pNote,
              instrument: 'rockGuitar',
              gain: off % 1 === 0 ? gtrGain : gtrGain * 0.85,
            });
          }
        }
      }
    }

    // 질주하는 8분음표 단조 베이스 라인 (인트로·브릿지 제외!)
    if (!isIntro && !isBridge && !isBridge2) {
      if (isEnding) {
        events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'bass', gain: 0.38 });
      } else {
        const step = isAnyChorus || isBuild || item.section === 'verse2b' ? 0.5 : 1.0;
        const limit = isBreakBar ? 3.5 : 4.0;
        const bGain = isFinalChorus ? 0.37 : isChorus ? 0.34 : 0.29;
        for (let off = 0; off < limit; off += step) {
          events.push({
            beat: startBeat + off,
            duration: step * 0.85,
            note: chord.bass,
            instrument: 'bass',
            gain: off % 1 === 0 ? bGain : bGain * 0.82,
          });
        }
      }
    }

    // 엔딩 드럼 피니시
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.56 });
      continue;
    }

    // 인트로·브릿지는 드럼 완전 정적!
    if (isIntro || isBridge || isBridge2) {
      continue;
    }

    // 빌드업 마지막 마디: 가속 스네어 롤 후 3.5~4.0박 0.5박 완전 무음 브레이크!
    if (isBreakBar) {
      const roll = item.bar === 45 ? [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25] : [0, 1, 2, 2.5, 3, 3.25];
      roll.forEach((off, idx) => {
        events.push({ beat: startBeat + off, duration: 0.14, note: null, instrument: 'snare', gain: 0.26 + idx * 0.022 });
      });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.52 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.54 });
      continue;
    }

    // 클래식 록 하이햇 / 오픈햇
    const hatStep = isOutro ? 1.0 : 0.5;
    for (let off = 0; off < 4; off += hatStep) {
      const isOff = off % 1 !== 0;
      const useOpen = isAnyChorus && (off === 1.5 || off === 3.5);
      events.push({
        beat: startBeat + off,
        duration: useOpen ? 0.22 : 0.07,
        note: null,
        instrument: useOpen ? 'openHat' : 'hat',
        gain: useOpen ? (isFinalChorus ? 0.22 : 0.18) : (isOff ? 0.1 : 0.15),
      });
    }

    // 클래식 록 킥 & 스네어
    events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.56 : 0.52 });
    events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.52 : 0.46 });
    if (isAnyChorus || isBuild || item.section === 'verse2b') {
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.42 });
      events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.42 });
    }
    if (!isOutro) {
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isFinalChorus ? 0.36 : 0.32 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isFinalChorus ? 0.38 : 0.34 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 278개 노트, 보통 Lv.4, 집시 화성단음계 질주 + 클라이막스 16분음표 속주, 교차 홀드·중복 0건)
const NOTES = [
  // 인트로 집시 서주 (4~16박)
  { beat: 4, lane: 0 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 2 },
  { beat: 6.5, lane: 3 },
  { beat: 8, lane: 1 },
  { beat: 9, lane: 0 },
  { beat: 9.5, lane: 1 },
  { beat: 10.5, lane: 3 },
  { beat: 12, lane: 2 },
  { beat: 12.5, lane: 0 },
  { beat: 13, lane: 3 },
  { beat: 14, lane: 2, length: 1.25 },

  // 1절 A 파트 (16~32박) - 비발디풍 단조 계단
  { beat: 16, lane: 0 },
  { beat: 16.5, lane: 1 },
  { beat: 17, lane: 3 },
  { beat: 17.5, lane: 2 },
  { beat: 18, lane: 1 },
  { beat: 19, lane: 2 },
  { beat: 20, lane: 0 },
  { beat: 20.5, lane: 1 },
  { beat: 21, lane: 3 },
  { beat: 22, lane: 1 },
  { beat: 24, lane: 3 },
  { beat: 24.5, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 25.5, lane: 0 },
  { beat: 26, lane: 2 },
  { beat: 27, lane: 0 },
  { beat: 28, lane: 1 },
  { beat: 28.5, lane: 2 },
  { beat: 29, lane: 0 },
  { beat: 30, lane: 1, length: 1.0 },

  // 1절 B 파트 (32~48박) - 집시 춤곡 변주
  { beat: 32, lane: 0 },
  { beat: 32, lane: 2 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 3 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 0 },
  { beat: 36.5, lane: 1 },
  { beat: 37, lane: 3 },
  { beat: 38, lane: 0 },
  { beat: 40, lane: 1 },
  { beat: 40.5, lane: 3 },
  { beat: 41, lane: 2 },
  { beat: 41.5, lane: 3 },
  { beat: 42, lane: 1 },
  { beat: 42.5, lane: 0 },
  { beat: 43, lane: 1 },
  { beat: 44, lane: 1 },
  { beat: 44, lane: 3 },
  { beat: 45, lane: 2 },
  { beat: 45.5, lane: 0 },
  { beat: 46, lane: 2, length: 1.0 },

  // 1절 프리코러스 빌드업 (48~63박, 63.5~64박 0.5박 무음 브레이크!)
  { beat: 48, lane: 0 },
  { beat: 49, lane: 1 },
  { beat: 49.5, lane: 2 },
  { beat: 50, lane: 1, length: 1.0 },
  { beat: 52, lane: 0 },
  { beat: 53, lane: 2 },
  { beat: 53.5, lane: 3 },
  { beat: 54, lane: 2, length: 1.0 },
  { beat: 56, lane: 0 },
  { beat: 56.5, lane: 1 },
  { beat: 57, lane: 3 },
  { beat: 58, lane: 2 },
  { beat: 58.5, lane: 0 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 3 },
  { beat: 60.5, lane: 2 },
  { beat: 61, lane: 3 },
  { beat: 61.5, lane: 1 },
  { beat: 62, lane: 0, length: 1.0 },
  { beat: 62, lane: 3, length: 1.0 },

  // 1절 코러스 (64~96박) - Gm 폭풍의 바이올린
  { beat: 64, lane: 0 },
  { beat: 64, lane: 2 },
  { beat: 65, lane: 1 },
  { beat: 65.5, lane: 3 },
  { beat: 66, lane: 1 },
  { beat: 67, lane: 0 },
  { beat: 67.5, lane: 2 },
  { beat: 68, lane: 3 },
  { beat: 68.5, lane: 1 },
  { beat: 69, lane: 0 },
  { beat: 70, lane: 1 },
  { beat: 72, lane: 1 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 2 },
  { beat: 73.5, lane: 1 },
  { beat: 74, lane: 0 },
  { beat: 75, lane: 2 },
  { beat: 75.5, lane: 0 },
  { beat: 76, lane: 1 },
  { beat: 76.5, lane: 3 },
  { beat: 77, lane: 2 },
  { beat: 78, lane: 0 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 1 },
  { beat: 80.5, lane: 2 },
  { beat: 81, lane: 0 },
  { beat: 81.5, lane: 1 },
  { beat: 82, lane: 0 },
  { beat: 83, lane: 2 },
  { beat: 84, lane: 0 },
  { beat: 84.5, lane: 1 },
  { beat: 85, lane: 2 },
  { beat: 86, lane: 0 },
  { beat: 88, lane: 2 },
  { beat: 88, lane: 3 },
  { beat: 88.5, lane: 2 },
  { beat: 89, lane: 1 },
  { beat: 89.5, lane: 0 },
  { beat: 90, lane: 2 },
  { beat: 92, lane: 1 },
  { beat: 92.5, lane: 2 },
  { beat: 93, lane: 0 },
  { beat: 93.5, lane: 1 },
  { beat: 94, lane: 3, length: 1.25 },

  // 브릿지: 쳄발로 + 바이올린 긴장감 카덴차 (96~120박)
  { beat: 96, lane: 0 },
  { beat: 96.5, lane: 1 },
  { beat: 97, lane: 2 },
  { beat: 98, lane: 0, length: 1.25 },
  { beat: 100, lane: 1 },
  { beat: 100.5, lane: 2 },
  { beat: 101, lane: 3 },
  { beat: 102, lane: 1, length: 1.25 },
  { beat: 104, lane: 3 },
  { beat: 104.5, lane: 1 },
  { beat: 105, lane: 2 },
  { beat: 105.5, lane: 3 },
  { beat: 106, lane: 1, length: 1.25 },
  { beat: 108, lane: 3 },
  { beat: 109, lane: 2 },
  { beat: 110, lane: 0, length: 1.25 },
  { beat: 112, lane: 1 },
  { beat: 112.5, lane: 3 },
  { beat: 113, lane: 2 },
  { beat: 114, lane: 1, length: 1.0 },
  { beat: 116, lane: 0 },
  { beat: 116.5, lane: 2 },
  { beat: 117, lane: 0 },
  { beat: 118, lane: 2, length: 1.25 },

  // 2절 변주 (120~168박)
  { beat: 120, lane: 0 },
  { beat: 121, lane: 1 },
  { beat: 121.5, lane: 2 },
  { beat: 122, lane: 0 },
  { beat: 123, lane: 1 },
  { beat: 124, lane: 2 },
  { beat: 124.5, lane: 0 },
  { beat: 125, lane: 2 },
  { beat: 126, lane: 1 },
  { beat: 128, lane: 3 },
  { beat: 128.5, lane: 2 },
  { beat: 129, lane: 0 },
  { beat: 130, lane: 3 },
  { beat: 131, lane: 0 },
  { beat: 132, lane: 1 },
  { beat: 133, lane: 3 },
  { beat: 133.5, lane: 2 },
  { beat: 134, lane: 1 },
  { beat: 136, lane: 3 },
  { beat: 137, lane: 2 },
  { beat: 137.5, lane: 0 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 3 },
  { beat: 140, lane: 2 },
  { beat: 140.5, lane: 1 },
  { beat: 141, lane: 3 },
  { beat: 142, lane: 2 },
  { beat: 144, lane: 1 },
  { beat: 144.5, lane: 3 },
  { beat: 145, lane: 2 },
  { beat: 146, lane: 0 },
  { beat: 147, lane: 1 },
  { beat: 148, lane: 2 },
  { beat: 149, lane: 0 },
  { beat: 150, lane: 3 },
  { beat: 152, lane: 1 },
  { beat: 152, lane: 2 },
  { beat: 152.5, lane: 3 },
  { beat: 153, lane: 1 },
  { beat: 153.5, lane: 3 },
  { beat: 154, lane: 1 },
  { beat: 155, lane: 0 },
  { beat: 156, lane: 2 },
  { beat: 156.5, lane: 0 },
  { beat: 157, lane: 2 },
  { beat: 158, lane: 0 },
  { beat: 160, lane: 3 },
  { beat: 160.5, lane: 2 },
  { beat: 161, lane: 3 },
  { beat: 161.5, lane: 1 },
  { beat: 162, lane: 0 },
  { beat: 163, lane: 2 },
  { beat: 164, lane: 0 },
  { beat: 164, lane: 2 },
  { beat: 165, lane: 3 },
  { beat: 166, lane: 1, length: 1.0 },

  // 파이널 빌드업 (168~183박, 183.5~184박 0.5박 무음 브레이크!)
  { beat: 168, lane: 3 },
  { beat: 169, lane: 2 },
  { beat: 169.5, lane: 1 },
  { beat: 170, lane: 0, length: 1.0 },
  { beat: 172, lane: 1 },
  { beat: 173, lane: 2 },
  { beat: 173.5, lane: 0 },
  { beat: 174, lane: 1, length: 1.0 },
  { beat: 176, lane: 2 },
  { beat: 176.5, lane: 0 },
  { beat: 177, lane: 1 },
  { beat: 178, lane: 1 },
  { beat: 179, lane: 2 },
  { beat: 180, lane: 0 },
  { beat: 180.5, lane: 1 },
  { beat: 181, lane: 3 },
  { beat: 181.5, lane: 2 },
  { beat: 182, lane: 1, length: 1.0 },
  { beat: 182, lane: 3, length: 1.0 },

  // 파이널 클라이막스 (184~216박) - Am (+2반음 전조!) 16분음표 속주 + 동시타 폭풍!
  { beat: 184, lane: 0 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 185.5, lane: 0 },
  { beat: 185.75, lane: 1 },
  { beat: 186, lane: 0 },
  { beat: 187, lane: 2 },
  { beat: 188, lane: 0 },
  { beat: 188.5, lane: 1 },
  { beat: 189, lane: 0 },
  { beat: 190, lane: 2 },
  { beat: 192, lane: 0 },
  { beat: 192, lane: 2 },
  { beat: 192.5, lane: 3 },
  { beat: 192.75, lane: 2 },
  { beat: 193, lane: 1 },
  { beat: 194, lane: 3 },
  { beat: 195, lane: 0 },
  { beat: 196, lane: 1 },
  { beat: 196, lane: 3 },
  { beat: 197, lane: 1 },
  { beat: 197.5, lane: 3 },
  { beat: 198, lane: 2 },
  { beat: 200, lane: 0 },
  { beat: 200, lane: 1 },
  { beat: 200.5, lane: 2 },
  { beat: 200.75, lane: 3 },
  { beat: 201, lane: 2 },
  { beat: 201.5, lane: 0 },
  { beat: 202, lane: 2 },
  { beat: 203, lane: 0 },
  { beat: 204, lane: 2 },
  { beat: 204, lane: 3 },
  { beat: 205, lane: 1 },
  { beat: 205.5, lane: 3 },
  { beat: 206, lane: 1 },
  { beat: 208, lane: 1 },
  { beat: 208, lane: 2 },
  { beat: 208.5, lane: 2 },
  { beat: 208.75, lane: 3 },
  { beat: 209, lane: 2 },
  { beat: 210, lane: 0 },
  { beat: 211, lane: 1 },
  { beat: 212, lane: 3 },
  { beat: 212.5, lane: 2 },
  { beat: 213, lane: 0 },
  { beat: 213.5, lane: 1 },
  { beat: 214, lane: 0, length: 1.5 },
  { beat: 214, lane: 2, length: 1.5 },

  // 아웃트로 & 피날레 (216~227박)
  { beat: 216, lane: 1 },
  { beat: 217, lane: 0 },
  { beat: 218, lane: 2, length: 1.25 },
  { beat: 220, lane: 1 },
  { beat: 221, lane: 2 },
  { beat: 222, lane: 0, length: 1.25 },
  { beat: 224, lane: 1, length: 3.0 },
  { beat: 224, lane: 3, length: 3.0 },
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
  return chord.arp[1] || 'E5';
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

export const gypsyViolin = {
  id: 'gypsy-violin',
  title: '폭풍의 바이올린',
  subtitle: 'Storm Violin',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '집시 록',
  bpm: BPM,
  difficulty: '보통',
  level: 4,
  durationSec: DURATION_SEC,
  accentColor: '#fb7185',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
