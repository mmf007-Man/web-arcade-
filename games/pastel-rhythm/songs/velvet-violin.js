// 벨벳 세레나데 - 바로크 쳄발로와 오버드라이브 기타가 교차하는 드라마틱 고딕 팝 클래식 및 4키 채보

const BPM = 120;
const DURATION_SEC = 104;
const KEY_INSTRUMENT = 'violin';
const PREVIEW_START_BEAT = 60;

// 오디오 마스터 프로필 (고딕 현악의 깊은 공간감과 강렬한 록 펀치)
const AUDIO_PROFILE = {
  reverbReturn: 0.38,
  lowShelfGainDb: 3.8,
  highShelfGainDb: 2.2,
  compThreshold: -7,
  drumKit: 'rock',
  hitSoundStyle: 'crisp',
};

// 코드 진행별 구성음 정의 (A 마이너 -> B 마이너 +2반음 전조)
const CHORDS = {
  // 원키 (Am 계열)
  Am: { bass: 'A2', power: ['A2', 'E3', 'A3'], pad: ['A3', 'C4', 'E4'], arp: ['A4', 'C5', 'E5', 'A5'] },
  Fmaj7: { bass: 'F2', power: ['F2', 'C3', 'F3'], pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
  Dm7: { bass: 'D2', power: ['D2', 'A2', 'D3'], pad: ['D3', 'F3', 'A3', 'C4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  E7: { bass: 'E2', power: ['E2', 'B2', 'E3'], pad: ['E3', 'G#3', 'B3', 'D4'], arp: ['E4', 'G#4', 'B4', 'D5'] },
  G6: { bass: 'G2', power: ['G2', 'D3', 'G3'], pad: ['G3', 'B3', 'D4', 'E4'], arp: ['G4', 'B4', 'D5', 'E5'] },
  Cmaj7: { bass: 'C2', power: ['C2', 'G2', 'C3'], pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'B4'] },
  // 전조용 도미넌트 및 +2반음 전조 (Bm 계열)
  'F#7': { bass: 'F#2', power: ['F#2', 'C#3', 'F#3'], pad: ['F#3', 'A#3', 'C#4', 'E4'], arp: ['F#4', 'A#4', 'C#5', 'E5'] },
  Bm: { bass: 'B2', power: ['B2', 'F#3', 'B3'], pad: ['B3', 'D4', 'F#4'], arp: ['B4', 'D5', 'F#5', 'B5'] },
  Gmaj7: { bass: 'G2', power: ['G2', 'D3', 'G3'], pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'B4', 'D5', 'F#5'] },
  Dmaj7: { bass: 'D2', power: ['D2', 'A2', 'D3'], pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['D4', 'F#4', 'A4', 'C#5'] },
  A6: { bass: 'A2', power: ['A2', 'E3', 'A3'], pad: ['A3', 'C#4', 'E4', 'F#4'], arp: ['A4', 'C#5', 'E5', 'F#5'] },
  Em7: { bass: 'E2', power: ['E2', 'B2', 'E3'], pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] },
};

// 마디별 코드 진행 (총 52마디 = 208박, 104초)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박) - 고딕 쳄발로 & 바이올린 미니멀 서주
  { bar: 0, chord: 'Am', section: 'intro' },
  { bar: 1, chord: 'Fmaj7', section: 'intro' },
  { bar: 2, chord: 'Dm7', section: 'intro' },
  { bar: 3, chord: 'E7', section: 'intro' },
  // 1절 벌스 A (마디 4~7, 16~32박) - 바로크 쳄발로 아르페지오 + 록 리듬 진입
  { bar: 4, chord: 'Am', section: 'verseA' },
  { bar: 5, chord: 'Fmaj7', section: 'verseA' },
  { bar: 6, chord: 'Dm7', section: 'verseA' },
  { bar: 7, chord: 'E7', section: 'verseA' },
  // 1절 벌스 B (마디 8~11, 32~48박) - 바이올린 8분음표 질주
  { bar: 8, chord: 'Am', section: 'verseB' },
  { bar: 9, chord: 'G6', section: 'verseB' },
  { bar: 10, chord: 'Fmaj7', section: 'verseB' },
  { bar: 11, chord: 'E7', section: 'verseB' },
  // 1절 프리코러스 빌드업 (마디 12~15, 48~64박) - 팀파니·스네어 롤 + 라이저 + 0.5박 무음 브레이크
  { bar: 12, chord: 'Dm7', section: 'pre' },
  { bar: 13, chord: 'Am', section: 'pre' },
  { bar: 14, chord: 'Fmaj7', section: 'pre' },
  { bar: 15, chord: 'E7', section: 'pre' },
  // 1절 코러스 (마디 16~23, 64~96박) - 고딕 록 & 바이올린 격정 협주
  { bar: 16, chord: 'Am', section: 'chorus' },
  { bar: 17, chord: 'Fmaj7', section: 'chorus' },
  { bar: 18, chord: 'Cmaj7', section: 'chorus' },
  { bar: 19, chord: 'G6', section: 'chorus' },
  { bar: 20, chord: 'Dm7', section: 'chorus' },
  { bar: 21, chord: 'Am', section: 'chorus' },
  { bar: 22, chord: 'Fmaj7', section: 'chorus' },
  { bar: 23, chord: 'E7', section: 'chorus' },
  // 브릿지: 바이올린 단독 고딕 카덴차 (마디 24~29, 96~120박) - 악기를 확 뺀 정적과 솔로
  { bar: 24, chord: 'Am', section: 'bridge' },
  { bar: 25, chord: 'Fmaj7', section: 'bridge' },
  { bar: 26, chord: 'Dm7', section: 'bridge' },
  { bar: 27, chord: 'E7', section: 'bridge' },
  { bar: 28, chord: 'Fmaj7', section: 'bridge2' },
  { bar: 29, chord: 'E7', section: 'bridge2' },
  // 2절 변주 (마디 30~35, 120~144박) - 쳄발로와 록 기타의 재점화
  { bar: 30, chord: 'Am', section: 'verse2' },
  { bar: 31, chord: 'G6', section: 'verse2' },
  { bar: 32, chord: 'Fmaj7', section: 'verse2' },
  { bar: 33, chord: 'E7', section: 'verse2' },
  { bar: 34, chord: 'Dm7', section: 'verse2' },
  { bar: 35, chord: 'E7', section: 'verse2' },
  // 파이널 빌드업 (마디 36~39, 144~160박) - F#7 전조 준비 + 가속 롤 + 0.5박 무음 브레이크
  { bar: 36, chord: 'Dm7', section: 'finalBuild' },
  { bar: 37, chord: 'Am', section: 'finalBuild' },
  { bar: 38, chord: 'Fmaj7', section: 'finalBuild' },
  { bar: 39, chord: 'F#7', section: 'finalBuild' },
  // 파이널 클라이막스 (마디 40~47, 160~192박) - Bm(+2반음) 전조! 바이올린 + 록기타 + 풀스트링 폭발
  { bar: 40, chord: 'Bm', section: 'finalChorus' },
  { bar: 41, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 42, chord: 'Dmaj7', section: 'finalChorus' },
  { bar: 43, chord: 'A6', section: 'finalChorus' },
  { bar: 44, chord: 'Em7', section: 'finalChorus' },
  { bar: 45, chord: 'Bm', section: 'finalChorus' },
  { bar: 46, chord: 'Gmaj7', section: 'finalChorus' },
  { bar: 47, chord: 'F#7', section: 'finalChorus' },
  // 벨벳 커튼콜 아웃트로 & 엔딩 (마디 48~51, 192~208박) - Bm 여운
  { bar: 48, chord: 'Gmaj7', section: 'outro' },
  { bar: 49, chord: 'A6', section: 'outro' },
  { bar: 50, chord: 'F#7', section: 'outro' },
  { bar: 51, chord: 'Bm', section: 'ending' },
];

// 섹션별 메인 멜로디 이벤트 (악기 전환을 통해 플레이어 키음 색채 변화)
const MELODY_EVENTS = [
  // 인트로 서주 (0~16박) - 0~4박은 반주 전용, 4~16박은 고딕 서주 멜로디
  { beat: 0, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.22 },
  { beat: 2, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.24 },
  { beat: 4, duration: 0.8, note: 'C5', instrument: 'violin', gain: 0.25 },
  { beat: 5, duration: 0.5, note: 'B4', instrument: 'violin', gain: 0.24 },
  { beat: 5.5, duration: 0.5, note: 'A4', instrument: 'violin', gain: 0.24 },
  { beat: 6, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.26 },
  { beat: 8, duration: 0.8, note: 'F4', instrument: 'violin', gain: 0.25 },
  { beat: 9, duration: 0.5, note: 'A4', instrument: 'violin', gain: 0.26 },
  { beat: 9.5, duration: 0.5, note: 'D5', instrument: 'violin', gain: 0.27 },
  { beat: 10, duration: 1.2, note: 'C5', instrument: 'violin', gain: 0.26 },
  { beat: 12, duration: 0.5, note: 'B4', instrument: 'harpsichord', gain: 0.26 },
  { beat: 12.5, duration: 0.5, note: 'G#4', instrument: 'harpsichord', gain: 0.25 },
  { beat: 13, duration: 0.5, note: 'E4', instrument: 'harpsichord', gain: 0.26 },
  { beat: 13.5, duration: 0.5, note: 'G#4', instrument: 'harpsichord', gain: 0.26 },
  { beat: 14, duration: 1.2, note: 'B4', instrument: 'harpsichord', gain: 0.28 },

  // 1절 벌스 A (16~32박) - 쳄발로 중심 바로크 8분음표 아티큘레이션
  { beat: 16, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 16.5, duration: 0.45, note: 'E4', instrument: 'harpsichord', gain: 0.26 },
  { beat: 17, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 17.5, duration: 0.45, note: 'B4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 18, duration: 0.75, note: 'A4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 19, duration: 0.45, note: 'E4', instrument: 'harpsichord', gain: 0.27 },
  { beat: 19.5, duration: 0.45, note: 'G4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 20, duration: 0.45, note: 'F4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 20.5, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 21, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 22, duration: 0.75, note: 'E5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 23, duration: 0.75, note: 'C5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 24, duration: 0.45, note: 'D5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 24.5, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.28 },
  { beat: 25, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 25.5, duration: 0.45, note: 'F4', instrument: 'harpsichord', gain: 0.27 },
  { beat: 26, duration: 0.75, note: 'A4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 27, duration: 0.75, note: 'C5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 28, duration: 0.45, note: 'B4', instrument: 'harpsichord', gain: 0.3 },
  { beat: 28.5, duration: 0.45, note: 'G#4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 29, duration: 0.45, note: 'E4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 29.5, duration: 0.45, note: 'G#4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 30, duration: 1.0, note: 'B4', instrument: 'harpsichord', gain: 0.31 },

  // 1절 벌스 B (32~48박) - 바이올린 8분음표 질주로 감정 고조
  { beat: 32, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 33, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.29 },
  { beat: 33.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 34, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.32 },
  { beat: 34.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.3 },
  { beat: 35, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.3 },
  { beat: 36, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.3 },
  { beat: 36.5, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.28 },
  { beat: 37, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.3 },
  { beat: 37.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 38, duration: 1.0, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: 39.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.29 },
  { beat: 40, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 40.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.29 },
  { beat: 41, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.28 },
  { beat: 41.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 42, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.31 },
  { beat: 43, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.29 },
  { beat: 44, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.3 },
  { beat: 44.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: 45, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.32 },
  { beat: 45.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 46, duration: 1.25, note: 'B4', instrument: 'violin', gain: 0.32 },

  // 1절 프리코러스 빌드업 (48~63.5박, 63.5~64박 완전 무음 브레이크!)
  { beat: 48, duration: 0.45, note: 'D4', instrument: 'violin', gain: 0.29 },
  { beat: 48.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.3 },
  { beat: 49, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 49.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 50, duration: 1.2, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 52, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 52.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: 53, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 53.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.29 },
  { beat: 54, duration: 1.2, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 56, duration: 0.75, note: 'F4', instrument: 'violin', gain: 0.31 },
  { beat: 57, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 58, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 59, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 60, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 60.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 61, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 61.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 62, duration: 1.0, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 62, duration: 1.0, note: 'G#4', instrument: 'harpsichord', gain: 0.3 },

  // 1절 코러스 (64~96박) - 고딕 록 + 바이올린 메인 테마
  { beat: 64, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 64, duration: 0.75, note: 'A4', instrument: 'rockGuitar', gain: 0.28 },
  { beat: 65, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 65.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 66, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 66.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 67, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 68, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 68.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 69, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 69.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 70, duration: 1.0, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 71.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: 72, duration: 0.75, note: 'G4', instrument: 'violin', gain: 0.33 },
  { beat: 72, duration: 0.75, note: 'C5', instrument: 'rockGuitar', gain: 0.26 },
  { beat: 73, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 73.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 74, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 74.5, duration: 0.45, note: 'G5', instrument: 'violin', gain: 0.36 },
  { beat: 75, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 76, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 76.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.31 },
  { beat: 77, duration: 0.45, note: 'G4', instrument: 'violin', gain: 0.3 },
  { beat: 77.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 78, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.34 },
  { beat: 80, duration: 0.75, note: 'F5', instrument: 'violin', gain: 0.36 },
  { beat: 80, duration: 0.75, note: 'A4', instrument: 'rockGuitar', gain: 0.27 },
  { beat: 81, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: 81.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 82, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 82.5, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 83, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 84, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.35 },
  { beat: 84, duration: 0.75, note: 'C5', instrument: 'rockGuitar', gain: 0.27 },
  { beat: 85, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 85.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 86, duration: 1.0, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 88, duration: 0.75, note: 'F5', instrument: 'violin', gain: 0.35 },
  { beat: 88, duration: 0.75, note: 'C5', instrument: 'rockGuitar', gain: 0.27 },
  { beat: 89, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.33 },
  { beat: 89.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 90, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 90.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 91, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 92, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 92.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 93, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.32 },
  { beat: 93.5, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.31 },
  { beat: 94, duration: 1.5, note: 'E5', instrument: 'violin', gain: 0.35 },

  // 브릿지: 정적 속 바이올린 단독 카덴차 (96~120박)
  { beat: 96, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.28 },
  { beat: 98, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 100, duration: 1.0, note: 'C5', instrument: 'violin', gain: 0.3 },
  { beat: 101.5, duration: 0.5, note: 'B4', instrument: 'violin', gain: 0.28 },
  { beat: 102, duration: 1.5, note: 'A4', instrument: 'violin', gain: 0.3 },
  { beat: 104, duration: 0.75, note: 'F4', instrument: 'violin', gain: 0.28 },
  { beat: 105, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.29 },
  { beat: 106, duration: 1.5, note: 'D5', instrument: 'violin', gain: 0.31 },
  { beat: 108, duration: 0.75, note: 'B4', instrument: 'violin', gain: 0.3 },
  { beat: 109, duration: 0.75, note: 'G#4', instrument: 'violin', gain: 0.29 },
  { beat: 110, duration: 1.5, note: 'E4', instrument: 'violin', gain: 0.3 },
  { beat: 112, duration: 0.5, note: 'F4', instrument: 'harpsichord', gain: 0.28 },
  { beat: 113, duration: 0.5, note: 'A4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 114, duration: 1.25, note: 'C5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 116, duration: 0.5, note: 'B4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 116.5, duration: 0.5, note: 'G#4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 117, duration: 0.5, note: 'B4', instrument: 'harpsichord', gain: 0.3 },
  { beat: 117.5, duration: 0.5, note: 'D5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 118, duration: 1.25, note: 'E5', instrument: 'violin', gain: 0.32 },

  // 2절 변주 (120~144박) - 쳄발로 + 바이올린 바로크 록 질주
  { beat: 120, duration: 0.45, note: 'A4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 120.5, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.31 },
  { beat: 121, duration: 0.45, note: 'E5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 121.5, duration: 0.45, note: 'C5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 122, duration: 0.75, note: 'A4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 123, duration: 0.75, note: 'E4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 124, duration: 0.45, note: 'B4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 124.5, duration: 0.45, note: 'D5', instrument: 'harpsichord', gain: 0.32 },
  { beat: 125, duration: 0.75, note: 'B4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 126, duration: 1.0, note: 'G4', instrument: 'harpsichord', gain: 0.31 },
  { beat: 128, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 128.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 129, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 129.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 130, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.33 },
  { beat: 131, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 132, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.32 },
  { beat: 132.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 133, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.34 },
  { beat: 134, duration: 1.0, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 136, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 136.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.32 },
  { beat: 137, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.31 },
  { beat: 137.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.3 },
  { beat: 138, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 139, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.33 },
  { beat: 140, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 140.5, duration: 0.45, note: 'G#4', instrument: 'violin', gain: 0.32 },
  { beat: 141, duration: 0.75, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 142, duration: 1.25, note: 'E5', instrument: 'violin', gain: 0.34 },

  // 파이널 빌드업 (144~159.5박, F#7 전조 직전 0.5박 무음 브레이크!)
  { beat: 144, duration: 0.45, note: 'D4', instrument: 'violin', gain: 0.31 },
  { beat: 144.5, duration: 0.45, note: 'F4', instrument: 'violin', gain: 0.32 },
  { beat: 145, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.33 },
  { beat: 145.5, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 146, duration: 1.25, note: 'D5', instrument: 'violin', gain: 0.35 },
  { beat: 148, duration: 0.45, note: 'C5', instrument: 'violin', gain: 0.34 },
  { beat: 148.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.33 },
  { beat: 149, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.32 },
  { beat: 149.5, duration: 0.45, note: 'E4', instrument: 'violin', gain: 0.31 },
  { beat: 150, duration: 1.25, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 152, duration: 0.75, note: 'F4', instrument: 'violin', gain: 0.33 },
  { beat: 153, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 154, duration: 0.75, note: 'C5', instrument: 'violin', gain: 0.35 },
  { beat: 155, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 156, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.36 },
  { beat: 156.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 157, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 157.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 158, duration: 1.0, note: 'F#5', instrument: 'violin', gain: 0.4 },
  { beat: 158, duration: 1.0, note: 'A#4', instrument: 'rockGuitar', gain: 0.34 },

  // 파이널 클라이막스 (160~192박) - Bm (+2반음 전조!) 바이올린 + 록기타 격정 폭발
  { beat: 160, duration: 0.75, note: 'F#5', instrument: 'violin', gain: 0.4 },
  { beat: 160, duration: 0.75, note: 'B4', instrument: 'rockGuitar', gain: 0.34 },
  { beat: 161, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 161.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 162, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 162.5, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 163, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 164, duration: 0.75, note: 'B4', instrument: 'violin', gain: 0.36 },
  { beat: 164, duration: 0.75, note: 'G4', instrument: 'rockGuitar', gain: 0.32 },
  { beat: 165, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.36 },
  { beat: 165.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.37 },
  { beat: 166, duration: 0.75, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 167, duration: 0.75, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 168, duration: 0.75, note: 'A4', instrument: 'violin', gain: 0.37 },
  { beat: 168, duration: 0.75, note: 'D5', instrument: 'rockGuitar', gain: 0.33 },
  { beat: 169, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 169.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.37 },
  { beat: 170, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 170.5, duration: 0.45, note: 'A5', instrument: 'violin', gain: 0.4 },
  { beat: 171, duration: 0.75, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 172, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 172.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.35 },
  { beat: 173, duration: 0.45, note: 'A4', instrument: 'violin', gain: 0.34 },
  { beat: 173.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.36 },
  { beat: 174, duration: 1.25, note: 'E5', instrument: 'violin', gain: 0.38 },
  { beat: 176, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.4 },
  { beat: 176, duration: 0.75, note: 'B4', instrument: 'rockGuitar', gain: 0.34 },
  { beat: 177, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.37 },
  { beat: 177.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 178, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 178.5, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.35 },
  { beat: 179, duration: 0.75, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 180, duration: 0.75, note: 'F#5', instrument: 'violin', gain: 0.4 },
  { beat: 180, duration: 0.75, note: 'D5', instrument: 'rockGuitar', gain: 0.34 },
  { beat: 181, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 181.5, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.36 },
  { beat: 182, duration: 1.0, note: 'B4', instrument: 'violin', gain: 0.38 },
  { beat: 184, duration: 0.75, note: 'G5', instrument: 'violin', gain: 0.4 },
  { beat: 184, duration: 0.75, note: 'D5', instrument: 'rockGuitar', gain: 0.34 },
  { beat: 185, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.37 },
  { beat: 185.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 186, duration: 0.45, note: 'B4', instrument: 'violin', gain: 0.35 },
  { beat: 186.5, duration: 0.45, note: 'D5', instrument: 'violin', gain: 0.36 },
  { beat: 187, duration: 0.75, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 188, duration: 0.45, note: 'F#5', instrument: 'violin', gain: 0.38 },
  { beat: 188.5, duration: 0.45, note: 'E5', instrument: 'violin', gain: 0.36 },
  { beat: 189, duration: 0.45, note: 'C#5', instrument: 'violin', gain: 0.36 },
  { beat: 189.5, duration: 0.45, note: 'A#4', instrument: 'violin', gain: 0.35 },
  { beat: 190, duration: 1.5, note: 'F#5', instrument: 'violin', gain: 0.4 },
  { beat: 190, duration: 1.5, note: 'C#5', instrument: 'rockGuitar', gain: 0.34 },

  // 벨벳 커튼콜 아웃트로 & 엔딩 (192~208박) - Bm 여운
  { beat: 192, duration: 1.2, note: 'D5', instrument: 'violin', gain: 0.32 },
  { beat: 194, duration: 1.2, note: 'B4', instrument: 'violin', gain: 0.3 },
  { beat: 196, duration: 1.2, note: 'C#5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 198, duration: 1.2, note: 'E5', instrument: 'harpsichord', gain: 0.3 },
  { beat: 200, duration: 1.2, note: 'C#5', instrument: 'harpsichord', gain: 0.29 },
  { beat: 202, duration: 1.2, note: 'A#4', instrument: 'harpsichord', gain: 0.29 },
  { beat: 204, duration: 2.5, note: 'B4', instrument: 'violin', gain: 0.34 },
  { beat: 204, duration: 2.5, note: 'F#4', instrument: 'harpsichord', gain: 0.28 },
];

// 반주(쳄발로 아르페지오, 오버드라이브 기타, 현악, 피아노, 베이스, 팀파니, 록 드럼, 라이저/임팩트) 생성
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
    const isEnding = item.section === 'ending';
    const isBreakBar = item.bar === 15 || item.bar === 39;

    // 전환 이펙트 (코러스/파이널 폭발 임팩트 & 크래시, 빌드업 라이저)
    if (item.bar === 16 || item.bar === 40) {
      events.push({ beat: startBeat, duration: 1.8, note: null, instrument: 'impact', gain: item.bar === 40 ? 0.54 : 0.44 });
      events.push({ beat: startBeat, duration: 3.0, note: null, instrument: 'crash', gain: item.bar === 40 ? 0.42 : 0.36 });
    } else if (item.bar === 20 || item.bar === 44 || item.bar === 48) {
      events.push({ beat: startBeat, duration: 2.5, note: null, instrument: 'crash', gain: 0.3 });
    }

    if (isBreakBar) {
      events.push({ beat: startBeat + 0.5, duration: 3.0, note: null, instrument: 'riser', gain: item.bar === 39 ? 0.42 : 0.34 });
    }

    // 오케스트라 현악 패드 (브레이크 마디 마지막 0.5박은 완전 무음!)
    const padDur = isEnding ? 3.8 : isBreakBar ? 3.2 : 3.6;
    const padGain = isFinalChorus
      ? 0.17
      : isChorus
        ? 0.14
        : isBuild
          ? 0.12
          : isBridge || isBridge2
            ? 0.08
            : isIntro
              ? 0.07
              : 0.095;
    for (const padNote of chord.pad) {
      events.push({
        beat: startBeat,
        duration: padDur,
        note: padNote,
        instrument: 'strings',
        gain: padGain,
      });
    }

    // 파이널 클라이막스 고음부 풀 스트링 옥타브 더블링
    if (isFinalChorus || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.6,
        note: chord.arp[0],
        instrument: 'strings',
        gain: isEnding ? 0.11 : 0.13,
      });
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.6,
        note: chord.arp[3],
        instrument: 'strings',
        gain: isEnding ? 0.1 : 0.12,
      });
    }

    // 바로크 쳄발로 아르페지오 (인트로, 벌스, 브릿지2, 코러스, 파이널 클라이막스)
    if (!isBridge && !isEnding) {
      const arpPattern = [0, 1, 2, 3, 2, 1, 3, 2];
      const step = isIntro || isOutro ? 1.0 : 0.5;
      const limit = isBreakBar ? 3.5 : 4.0;
      const hcGain = isFinalChorus ? 0.15 : isChorus ? 0.13 : isIntro ? 0.14 : isOutro ? 0.11 : 0.12;
      let idx = 0;
      for (let off = 0; off < limit; off += step) {
        events.push({
          beat: startBeat + off,
          duration: step * 0.9,
          note: chord.arp[arpPattern[idx % arpPattern.length]],
          instrument: 'harpsichord',
          gain: idx % 2 === 0 ? hcGain : hcGain * 0.85,
        });
        idx += 1;
      }
    } else if (isEnding) {
      chord.arp.forEach((arpNote, idx) => {
        events.push({
          beat: startBeat + idx * 0.35,
          duration: 3.4 - idx * 0.35,
          note: arpNote,
          instrument: 'harpsichord',
          gain: 0.14,
        });
      });
    }

    // 그랜드 피아노 보강 (브릿지 정적 반주, 아웃트로, 엔딩)
    if (isBridge || isBridge2 || isOutro || isEnding) {
      events.push({
        beat: startBeat,
        duration: isEnding ? 3.8 : 3.4,
        note: chord.bass,
        instrument: 'harpsichord',
        gain: isBridge ? 0.16 : 0.14,
      });
      events.push({
        beat: startBeat + 1,
        duration: 2.2,
        note: chord.pad[1],
        instrument: 'harpsichord',
        gain: 0.11,
      });
    }

    // 오버드라이브 록 기타 파워코드 (코러스, 2절, 파이널 클라이막스!)
    if (isAnyChorus || item.section === 'verse2' || isFinalBuild) {
      const gtrGain = isFinalChorus ? 0.16 : isChorus ? 0.13 : 0.1;
      const gtrBeats = isBreakBar ? [0, 1, 2, 2.5, 3] : isFinalChorus ? [0, 0.5, 1.5, 2, 2.5, 3.5] : [0, 1.5, 2, 3.5];
      for (const off of gtrBeats) {
        for (const pNote of chord.power) {
          events.push({
            beat: startBeat + off,
            duration: 0.42,
            note: pNote,
            instrument: 'rockGuitar',
            gain: gtrGain,
          });
        }
      }
    }

    // 베이스 라인 (인트로·브릿지 제외)
    if (!isIntro && !isBridge) {
      if (isEnding) {
        events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'bass', gain: 0.36 });
      } else {
        const bassStep = isAnyChorus ? 0.5 : 1.0;
        const limit = isBreakBar ? 3.5 : 4.0;
        const baseGain = isFinalChorus ? 0.36 : isChorus ? 0.33 : isBridge2 ? 0.2 : 0.27;
        for (let off = 0; off < limit; off += bassStep) {
          events.push({
            beat: startBeat + off,
            duration: bassStep * 0.85,
            note: chord.bass,
            instrument: 'bass',
            gain: off % 1 === 0 ? baseGain : baseGain * 0.82,
          });
        }
      }
    }

    // 오케스트라 팀파니 (강박 임팩트 및 빌드업 크레센도)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 1.5, note: chord.bass, instrument: 'drum', gain: 0.46 });
      events.push({ beat: startBeat, duration: 0.25, note: null, instrument: 'kick', gain: 0.46 });
      continue;
    }

    if (isBuild) {
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'drum', gain: 0.36 });
      events.push({ beat: startBeat + 2, duration: 0.8, note: chord.bass, instrument: 'drum', gain: 0.38 });
      if (isBreakBar) {
        events.push({ beat: startBeat + 2.5, duration: 0.4, note: chord.bass, instrument: 'drum', gain: 0.4 });
        events.push({ beat: startBeat + 3, duration: 0.4, note: chord.bass, instrument: 'drum', gain: 0.44 });
      }
    } else if (isAnyChorus) {
      events.push({ beat: startBeat, duration: 0.9, note: chord.bass, instrument: 'drum', gain: isFinalChorus ? 0.45 : 0.38 });
      if (item.bar % 2 === 1) {
        events.push({ beat: startBeat + 3, duration: 0.7, note: chord.bass, instrument: 'drum', gain: isFinalChorus ? 0.4 : 0.34 });
      }
    }

    // 드럼 섹션 (인트로·브릿지는 완전 정적, 아웃트로는 미니멀)
    if (isIntro || isBridge || isBridge2) {
      continue;
    }

    if (isBreakBar) {
      // 빌드업 마지막 마디: 가속 스네어 롤 후 3.5~4.0박 완전 무음 브레이크!
      const roll = item.bar === 39 ? [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25] : [0, 1, 2, 2.5, 3, 3.25];
      roll.forEach((off, idx) => {
        events.push({
          beat: startBeat + off,
          duration: 0.14,
          note: null,
          instrument: 'snare',
          gain: 0.24 + idx * 0.022,
        });
      });
      events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: 0.48 });
      events.push({ beat: startBeat + 2, duration: 0.2, note: null, instrument: 'kick', gain: 0.5 });
      continue;
    }

    // 하이햇 / 오픈햇 (코러스와 파이널 클라이막스에서는 오픈햇으로 시원하게 개방)
    if (!isOutro) {
      for (let off = 0; off < 4; off += 0.5) {
        const isOff = off % 1 !== 0;
        const useOpen = isAnyChorus && isOff && (off === 1.5 || off === 3.5);
        events.push({
          beat: startBeat + off,
          duration: useOpen ? 0.22 : 0.08,
          note: null,
          instrument: useOpen ? 'openHat' : 'hat',
          gain: useOpen ? (isFinalChorus ? 0.2 : 0.16) : (isOff ? 0.09 : 0.14),
        });
      }
    }

    // 록 킥 & 스네어
    events.push({ beat: startBeat, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.54 : 0.48 });
    if (!isOutro) {
      events.push({ beat: startBeat + 1.5, duration: 0.18, note: null, instrument: 'kick', gain: isAnyChorus ? 0.4 : 0.32 });
      events.push({ beat: startBeat + 2.5, duration: 0.2, note: null, instrument: 'kick', gain: isFinalChorus ? 0.48 : 0.42 });
      if (isFinalChorus) {
        events.push({ beat: startBeat + 3.5, duration: 0.18, note: null, instrument: 'kick', gain: 0.38 });
      }
      events.push({ beat: startBeat + 1, duration: 0.18, note: null, instrument: 'snare', gain: isFinalChorus ? 0.36 : 0.3 });
      events.push({ beat: startBeat + 3, duration: 0.18, note: null, instrument: 'snare', gain: isFinalChorus ? 0.38 : 0.32 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 채보 (총 239개 노트, 보통 Lv.3, 교차 홀드 및 레인 겹침 0건)
const NOTES = [
  // 인트로 서주 워밍업 (4~16박)
  { beat: 4, lane: 2 },
  { beat: 5, lane: 1 },
  { beat: 5.5, lane: 0 },
  { beat: 6, lane: 2, length: 1.25 },
  { beat: 8, lane: 3 },
  { beat: 9, lane: 2 },
  { beat: 9.5, lane: 0 },
  { beat: 10, lane: 1, length: 1.0 },
  { beat: 12, lane: 3 },
  { beat: 13, lane: 0 },
  { beat: 14, lane: 3 },

  // 1절 벌스 A (16~32박) - 쳄발로 바로크 아르페지오 패턴
  { beat: 16, lane: 2 },
  { beat: 17, lane: 0 },
  { beat: 17.5, lane: 1 },
  { beat: 18, lane: 3 },
  { beat: 19, lane: 1 },
  { beat: 20, lane: 2 },
  { beat: 21, lane: 0 },
  { beat: 22, lane: 2 },
  { beat: 23, lane: 1 },
  { beat: 24, lane: 3 },
  { beat: 24.5, lane: 2 },
  { beat: 25, lane: 1 },
  { beat: 26, lane: 1 },
  { beat: 27, lane: 3 },
  { beat: 28, lane: 2 },
  { beat: 29, lane: 0 },
  { beat: 29.5, lane: 1 },
  { beat: 30, lane: 2, length: 1.0 },

  // 1절 벌스 B (32~48박) - 바이올린 8분음표 질주
  { beat: 32, lane: 0 },
  { beat: 33, lane: 1 },
  { beat: 33.5, lane: 2 },
  { beat: 34, lane: 0 },
  { beat: 35, lane: 1 },
  { beat: 36, lane: 3 },
  { beat: 37, lane: 3 },
  { beat: 37.5, lane: 1 },
  { beat: 38, lane: 0 },
  { beat: 39.5, lane: 1 },
  { beat: 40, lane: 3 },
  { beat: 41, lane: 0 },
  { beat: 41.5, lane: 1 },
  { beat: 42, lane: 3 },
  { beat: 43, lane: 2 },
  { beat: 44, lane: 1 },
  { beat: 45, lane: 3 },
  { beat: 45.5, lane: 2 },
  { beat: 46, lane: 1, length: 1.25 },

  // 1절 프리코러스 빌드업 (48~63박, 63.5~64박 무음 브레이크!)
  { beat: 48, lane: 3 },
  { beat: 48.5, lane: 2 },
  { beat: 49, lane: 0 },
  { beat: 49.5, lane: 2 },
  { beat: 50, lane: 3, length: 1.0 },
  { beat: 52, lane: 1 },
  { beat: 52.5, lane: 0 },
  { beat: 53, lane: 1 },
  { beat: 53.5, lane: 3 },
  { beat: 54, lane: 1, length: 1.0 },
  { beat: 56, lane: 3 },
  { beat: 57, lane: 2 },
  { beat: 58, lane: 0 },
  { beat: 59, lane: 1 },
  { beat: 60, lane: 3 },
  { beat: 60.5, lane: 2 },
  { beat: 61, lane: 1 },
  { beat: 61.5, lane: 0 },
  { beat: 62, lane: 0, length: 1.0 },
  { beat: 62, lane: 2, length: 1.0 },

  // 1절 코러스 (64~96박) - 고딕 록 & 바이올린 폭발
  { beat: 64, lane: 1 },
  { beat: 64, lane: 3 },
  { beat: 65, lane: 2 },
  { beat: 65.5, lane: 1 },
  { beat: 66, lane: 3 },
  { beat: 66.5, lane: 2 },
  { beat: 67, lane: 0 },
  { beat: 68, lane: 1 },
  { beat: 68.5, lane: 2 },
  { beat: 69, lane: 3 },
  { beat: 69.5, lane: 1 },
  { beat: 70, lane: 0 },
  { beat: 71.5, lane: 1 },
  { beat: 72, lane: 0 },
  { beat: 72, lane: 3 },
  { beat: 73, lane: 1 },
  { beat: 73.5, lane: 2 },
  { beat: 74, lane: 3 },
  { beat: 74.5, lane: 2 },
  { beat: 75, lane: 0 },
  { beat: 76, lane: 1 },
  { beat: 76.5, lane: 0 },
  { beat: 77, lane: 1 },
  { beat: 77.5, lane: 3 },
  { beat: 78, lane: 2, length: 1.25 },
  { beat: 80, lane: 0 },
  { beat: 80, lane: 2 },
  { beat: 81, lane: 1 },
  { beat: 81.5, lane: 3 },
  { beat: 82, lane: 2 },
  { beat: 82.5, lane: 1 },
  { beat: 83, lane: 3 },
  { beat: 84, lane: 1 },
  { beat: 84, lane: 3 },
  { beat: 85, lane: 0 },
  { beat: 85.5, lane: 1 },
  { beat: 86, lane: 3 },
  { beat: 88, lane: 0 },
  { beat: 88, lane: 1 },
  { beat: 89, lane: 1 },
  { beat: 89.5, lane: 3 },
  { beat: 90, lane: 2 },
  { beat: 90.5, lane: 3 },
  { beat: 91, lane: 2 },
  { beat: 92, lane: 2 },
  { beat: 92.5, lane: 1 },
  { beat: 93, lane: 3 },
  { beat: 93.5, lane: 2 },
  { beat: 94, lane: 0, length: 1.5 },

  // 브릿지: 바이올린 단독 카덴차 (96~120박) - 여백과 서정적 롱노트
  { beat: 96, lane: 3, length: 1.5 },
  { beat: 98, lane: 1, length: 1.5 },
  { beat: 100, lane: 2 },
  { beat: 101.5, lane: 0 },
  { beat: 102, lane: 1, length: 1.5 },
  { beat: 104, lane: 3 },
  { beat: 105, lane: 2 },
  { beat: 106, lane: 0, length: 1.5 },
  { beat: 108, lane: 1 },
  { beat: 109, lane: 3 },
  { beat: 110, lane: 2, length: 1.5 },
  { beat: 112, lane: 0 },
  { beat: 113, lane: 1 },
  { beat: 114, lane: 2, length: 1.25 },
  { beat: 116, lane: 0 },
  { beat: 116.5, lane: 2 },
  { beat: 117, lane: 3 },
  { beat: 117.5, lane: 2 },
  { beat: 118, lane: 0, length: 1.25 },

  // 2절 변주 (120~144박) - 쳄발로와 바이올린 질주
  { beat: 120, lane: 3 },
  { beat: 120.5, lane: 2 },
  { beat: 121, lane: 0 },
  { beat: 121.5, lane: 1 },
  { beat: 122, lane: 0 },
  { beat: 123, lane: 2 },
  { beat: 124, lane: 0 },
  { beat: 124.5, lane: 1 },
  { beat: 125, lane: 3 },
  { beat: 126, lane: 2 },
  { beat: 128, lane: 0 },
  { beat: 128.5, lane: 2 },
  { beat: 129, lane: 0 },
  { beat: 129.5, lane: 1 },
  { beat: 130, lane: 3 },
  { beat: 131, lane: 2 },
  { beat: 132, lane: 1 },
  { beat: 132.5, lane: 3 },
  { beat: 133, lane: 1 },
  { beat: 134, lane: 3 },
  { beat: 136, lane: 1 },
  { beat: 136.5, lane: 0 },
  { beat: 137, lane: 1 },
  { beat: 137.5, lane: 0 },
  { beat: 138, lane: 2 },
  { beat: 139, lane: 0 },
  { beat: 140, lane: 2 },
  { beat: 140.5, lane: 1 },
  { beat: 141, lane: 2 },
  { beat: 142, lane: 0, length: 1.25 },

  // 파이널 빌드업 (144~159박, 159.5~160박 무음 브레이크!)
  { beat: 144, lane: 3 },
  { beat: 144.5, lane: 2 },
  { beat: 145, lane: 0 },
  { beat: 145.5, lane: 1 },
  { beat: 146, lane: 2, length: 1.25 },
  { beat: 148, lane: 0 },
  { beat: 148.5, lane: 1 },
  { beat: 149, lane: 3 },
  { beat: 149.5, lane: 1 },
  { beat: 150, lane: 3, length: 1.25 },
  { beat: 152, lane: 1 },
  { beat: 153, lane: 2 },
  { beat: 154, lane: 3 },
  { beat: 155, lane: 2 },
  { beat: 156, lane: 0 },
  { beat: 156.5, lane: 1 },
  { beat: 157, lane: 2 },
  { beat: 157.5, lane: 0 },
  { beat: 158, lane: 2, length: 1.0 },
  { beat: 158, lane: 3, length: 1.0 },

  // 파이널 클라이막스 (160~192박) - Bm (+2반음 전조!) 동시타 & 밀도 상승
  { beat: 160, lane: 1 },
  { beat: 160, lane: 2 },
  { beat: 161, lane: 1 },
  { beat: 161.5, lane: 0 },
  { beat: 162, lane: 2 },
  { beat: 162.5, lane: 3 },
  { beat: 163, lane: 1 },
  { beat: 164, lane: 0 },
  { beat: 164, lane: 2 },
  { beat: 165, lane: 3 },
  { beat: 165.5, lane: 2 },
  { beat: 166, lane: 0 },
  { beat: 167, lane: 1 },
  { beat: 168, lane: 1 },
  { beat: 168, lane: 3 },
  { beat: 169, lane: 3 },
  { beat: 169.5, lane: 2 },
  { beat: 170, lane: 0 },
  { beat: 170.5, lane: 1 },
  { beat: 171, lane: 3 },
  { beat: 172, lane: 2 },
  { beat: 172.5, lane: 1 },
  { beat: 173, lane: 3 },
  { beat: 173.5, lane: 2 },
  { beat: 174, lane: 3, length: 1.25 },
  { beat: 176, lane: 0 },
  { beat: 176, lane: 3 },
  { beat: 177, lane: 2 },
  { beat: 177.5, lane: 1 },
  { beat: 178, lane: 0 },
  { beat: 178.5, lane: 1 },
  { beat: 179, lane: 3 },
  { beat: 180, lane: 0 },
  { beat: 180, lane: 2 },
  { beat: 181, lane: 0 },
  { beat: 181.5, lane: 1 },
  { beat: 182, lane: 3 },
  { beat: 184, lane: 1 },
  { beat: 184, lane: 3 },
  { beat: 185, lane: 2 },
  { beat: 185.5, lane: 1 },
  { beat: 186, lane: 0 },
  { beat: 186.5, lane: 1 },
  { beat: 187, lane: 3 },
  { beat: 188, lane: 3 },
  { beat: 188.5, lane: 2 },
  { beat: 189, lane: 0 },
  { beat: 189.5, lane: 1 },
  { beat: 190, lane: 0, length: 1.5 },
  { beat: 190, lane: 1, length: 1.5 },

  // 벨벳 커튼콜 아웃트로 & 엔딩 (192~206.5박)
  { beat: 192, lane: 3 },
  { beat: 194, lane: 2 },
  { beat: 196, lane: 0 },
  { beat: 198, lane: 2 },
  { beat: 200, lane: 1 },
  { beat: 202, lane: 0 },
  { beat: 204, lane: 2, length: 2.5 },
  { beat: 204, lane: 3, length: 2.5 },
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
  return chord.arp[1] || 'D5';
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

export const velvetViolin = {
  id: 'velvet-violin',
  title: '벨벳 세레나데',
  subtitle: 'Velvet Serenade',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '고딕 록 클래식',
  bpm: BPM,
  difficulty: '보통',
  level: 3,
  durationSec: DURATION_SEC,
  accentColor: '#f9a8d4',
  audioProfile: AUDIO_PROFILE,
  previewStartBeat: PREVIEW_START_BEAT,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
