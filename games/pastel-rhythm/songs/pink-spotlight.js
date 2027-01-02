// 핑크 스포트라이트 - 128 BPM 808 트랩 하프타임 <-> K-POP 더블타임 전환 팝 및 4키 채보

const BPM = 128;
const BAR_BEATS = 4;
const DURATION_SEC = 99;
const KEY_INSTRUMENT = 'synthBrass';
const PREVIEW_START_BEAT = 60;

// 808 트랩 팝 전용 오디오 프로파일 (묵직한 808 서브와 선명한 크리스프 키음)
const AUDIO_PROFILE = {
  reverbReturn: 0.20,
  lowShelfGainDb: 5.0,
  highShelfGainDb: 2.8,
  compThreshold: -8,
  drumKit: 'trap808',
  hitSoundStyle: 'crisp',
};

// 코드 진행별 구성음 정의 (Eb 메이저 -> F 메이저 +2반음 전조, 중음역 중심)
const CHORDS = {
  // Eb 메이저 코드군
  Abmaj7: { bass: 'Ab1', bassHigh: 'Ab2', pad: ['Ab3', 'C4', 'Eb4', 'G4'], arp: ['Ab3', 'C4', 'Eb4', 'G4'] },
  Bb9: { bass: 'Bb1', bassHigh: 'Bb2', pad: ['Ab3', 'C4', 'D4', 'F4'], arp: ['Bb3', 'D4', 'F4', 'C5'] },
  Bb13: { bass: 'Bb1', bassHigh: 'Bb2', pad: ['Ab3', 'C4', 'D4', 'G4'], arp: ['Bb3', 'D4', 'G4', 'Ab4'] },
  Gm7: { bass: 'G1', bassHigh: 'G2', pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G3', 'Bb3', 'D4', 'F4'] },
  Cm7: { bass: 'C2', bassHigh: 'C3', pad: ['G3', 'Bb3', 'C4', 'Eb4'], arp: ['C4', 'Eb4', 'G4', 'Bb4'] },
  Fm9: { bass: 'F1', bassHigh: 'F2', pad: ['F3', 'Ab3', 'C4', 'G4'], arp: ['F3', 'Ab3', 'C4', 'G4'] },
  Ebmaj7: { bass: 'Eb1', bassHigh: 'Eb2', pad: ['Eb3', 'G3', 'Bb3', 'D4'], arp: ['Eb4', 'G4', 'Bb4', 'D5'] },
  // F 메이저(+2반음 전조) 코드군
  Bbmaj7: { bass: 'Bb1', bassHigh: 'Bb2', pad: ['Bb3', 'D4', 'F4', 'A4'], arp: ['Bb3', 'D4', 'F4', 'A4'] },
  C9: { bass: 'C2', bassHigh: 'C3', pad: ['Bb3', 'D4', 'E4', 'G4'], arp: ['C4', 'E4', 'G4', 'D5'] },
  C13: { bass: 'C2', bassHigh: 'C3', pad: ['Bb3', 'D4', 'E4', 'A4'], arp: ['C4', 'E4', 'A4', 'Bb4'] },
  Am7: { bass: 'A1', bassHigh: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A3', 'C4', 'E4', 'G4'] },
  Dm7: { bass: 'D2', bassHigh: 'D3', pad: ['A3', 'C4', 'D4', 'F4'], arp: ['D4', 'F4', 'A4', 'C5'] },
  Gm9: { bass: 'G1', bassHigh: 'G2', pad: ['G3', 'Bb3', 'D4', 'A4'], arp: ['G3', 'Bb3', 'D4', 'A4'] },
  Fmaj7: { bass: 'F1', bassHigh: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] },
};

// 마디별 코드 진행 (총 52마디 = 208박, 128 BPM 기준 약 97.5초 + 여운)
const PROGRESSION = [
  // 인트로 (마디 0~3, 0~16박): 808 서브와 로즈EP 몽환 도입
  { bar: 0, chord: 'Abmaj7', section: 'intro' },
  { bar: 1, chord: 'Bb9', section: 'intro' },
  { bar: 2, chord: 'Cm7', section: 'intro' },
  { bar: 3, chord: 'Gm7', section: 'intro' },
  // 1절 트랩 하프타임 벌스 (마디 4~11, 16~48박): beat 2 스네어 1회 + 16/32분 햇 롤
  { bar: 4, chord: 'Abmaj7', section: 'trapVerse' },
  { bar: 5, chord: 'Bb9', section: 'trapVerse' },
  { bar: 6, chord: 'Gm7', section: 'trapVerse' },
  { bar: 7, chord: 'Cm7', section: 'trapVerse' },
  { bar: 8, chord: 'Fm9', section: 'trapVerse' },
  { bar: 9, chord: 'Bb9', section: 'trapVerse' },
  { bar: 10, chord: 'Ebmaj7', section: 'trapVerse' },
  { bar: 11, chord: 'Cm7', section: 'trapVerse' },
  // 프리코러스 & 빌드업 (마디 12~15, 48~64박): 63~64박 1박 정적 브레이크
  { bar: 12, chord: 'Abmaj7', section: 'pre' },
  { bar: 13, chord: 'Bb9', section: 'pre' },
  { bar: 14, chord: 'Gm7', section: 'pre' },
  { bar: 15, chord: 'Bb13', section: 'preBreak' },
  // 1코러스 (마디 16~23, 64~96박): K-POP 더블타임 댄스 드롭 폭발!
  { bar: 16, chord: 'Abmaj7', section: 'chorus' },
  { bar: 17, chord: 'Bb9', section: 'chorus' },
  { bar: 18, chord: 'Gm7', section: 'chorus' },
  { bar: 19, chord: 'Cm7', section: 'chorus' },
  { bar: 20, chord: 'Fm9', section: 'chorus' },
  { bar: 21, chord: 'Bb9', section: 'chorus' },
  { bar: 22, chord: 'Ebmaj7', section: 'chorus' },
  { bar: 23, chord: 'Cm7', section: 'chorus' },
  // 트랩 댄스 브레이크 (마디 24~27, 96~112박): 하프타임 808 스웨그 복귀
  { bar: 24, chord: 'Cm7', section: 'trapBreak' },
  { bar: 25, chord: 'Fm9', section: 'trapBreak' },
  { bar: 26, chord: 'Abmaj7', section: 'trapBreak' },
  { bar: 27, chord: 'Bb13', section: 'trapBreak' },
  // 2절 벌스 (마디 28~33, 112~136박): 트랩 하프타임 -> 펑키기타 강화
  { bar: 28, chord: 'Abmaj7', section: 'verse2' },
  { bar: 29, chord: 'Bb9', section: 'verse2' },
  { bar: 30, chord: 'Gm7', section: 'verse2' },
  { bar: 31, chord: 'Cm7', section: 'verse2' },
  { bar: 32, chord: 'Fm9', section: 'verse2' },
  { bar: 33, chord: 'Bb9', section: 'verse2' },
  // 브릿지 & 파이널 빌드업 (마디 34~37, 136~152박): C13 전조 피벗 + 151~152박 정적
  { bar: 34, chord: 'Fm9', section: 'bridge' },
  { bar: 35, chord: 'Gm7', section: 'bridge' },
  { bar: 36, chord: 'Abmaj7', section: 'bridge' },
  { bar: 37, chord: 'C13', section: 'bridgeBreak' },
  // 파이널 클라이막스 (마디 38~47, 152~192박): Eb -> F (+2반음 전조!) 더블타임 폭발
  { bar: 38, chord: 'Bbmaj7', section: 'finalChorus' },
  { bar: 39, chord: 'C9', section: 'finalChorus' },
  { bar: 40, chord: 'Am7', section: 'finalChorus' },
  { bar: 41, chord: 'Dm7', section: 'finalChorus' },
  { bar: 42, chord: 'Gm9', section: 'finalChorus' },
  { bar: 43, chord: 'C9', section: 'finalChorus' },
  { bar: 44, chord: 'Fmaj7', section: 'finalChorus' },
  { bar: 45, chord: 'Dm7', section: 'finalChorus' },
  { bar: 46, chord: 'Gm9', section: 'finalChorus' },
  { bar: 47, chord: 'C9', section: 'finalChorus' },
  // 아웃트로 & 엔딩 (마디 48~51, 192~208박): F 메이저 하프타임 여운
  { bar: 48, chord: 'Bbmaj7', section: 'outro' },
  { bar: 49, chord: 'C9', section: 'outro' },
  { bar: 50, chord: 'Am7', section: 'outro' },
  { bar: 51, chord: 'Fmaj7', section: 'ending' },
];

// 마디 번호와 마디 내 박자로 전체 박자 계산
function at(bar, beatInBar = 0) {
  return Math.round((bar * BAR_BEATS + beatInBar) * 1000) / 1000;
}

// 주선율 이벤트 (Eb4~Eb5 중음역 중심 — G#5 이상 0%!)
const MELODY_EVENTS = [
  // 인트로 (마디 0~3): 여백 있는 808 로즈EP & 신스브라스 티저
  { beat: at(0, 0), duration: 2.0, note: 'Eb4', instrument: 'rhodes', gain: 0.26 },
  { beat: at(1, 0), duration: 1.5, note: 'G4', instrument: 'rhodes', gain: 0.26 },
  { beat: at(2, 0), duration: 1.0, note: 'C5', instrument: 'synthBrass', gain: 0.28 },
  { beat: at(2, 1.5), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.27 },
  { beat: at(3, 0), duration: 2.2, note: 'G4', instrument: 'synthBrass', gain: 0.28 },

  // 1절 트랩 하프타임 벌스 (마디 4~11): 묵직한 싱코페이션과 여백
  { beat: at(4, 0), duration: 1.2, note: 'Eb4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(4, 2), duration: 0.9, note: 'G4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(5, 0), duration: 1.0, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(5, 1.5), duration: 0.8, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(6, 0), duration: 1.2, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(6, 2), duration: 0.9, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(7, 0), duration: 1.2, note: 'C5', instrument: 'rhodes', gain: 0.31 },
  { beat: at(7, 2.5), duration: 0.8, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(8, 0), duration: 1.0, note: 'Ab4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(8, 1.5), duration: 0.8, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(8, 2.5), duration: 0.8, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(9, 0), duration: 1.2, note: 'Bb4', instrument: 'synthBrass', gain: 0.31 },
  { beat: at(9, 2), duration: 0.9, note: 'F4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(10, 0), duration: 1.4, note: 'G4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(10, 2), duration: 0.9, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(11, 0), duration: 1.5, note: 'Eb5', instrument: 'synthBrass', gain: 0.31 },

  // 프리코러스 & 빌드업 (마디 12~15, 63~64박 무음 브레이크)
  { beat: at(12, 0), duration: 1.0, note: 'C5', instrument: 'synthBrass', gain: 0.31 },
  { beat: at(12, 1.5), duration: 0.8, note: 'Eb5', instrument: 'synthBrass', gain: 0.32 },
  { beat: at(12, 2.5), duration: 0.9, note: 'C5', instrument: 'rhodes', gain: 0.30 },
  { beat: at(13, 0), duration: 1.0, note: 'Bb4', instrument: 'synthBrass', gain: 0.32 },
  { beat: at(13, 2), duration: 1.0, note: 'D5', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(14, 0), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(14, 1), duration: 0.8, note: 'C5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(14, 2), duration: 0.8, note: 'D5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(14, 3), duration: 0.8, note: 'Eb5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(15, 0), duration: 0.8, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(15, 1), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(15, 2), duration: 0.9, note: 'F5', instrument: 'synthBrass', gain: 0.37 },
  { beat: at(15, 2), duration: 0.9, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },

  // 1코러스 (마디 16~23): K-POP 더블타임 댄스 신스브라스 훅!
  { beat: at(16, 0), duration: 0.75, note: 'Eb5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(16, 0), duration: 0.75, note: 'C5', instrument: 'rhodes', gain: 0.30 },
  { beat: at(16, 1), duration: 0.65, note: 'C5', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(16, 1.5), duration: 0.5, note: 'Eb5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(16, 2), duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(16, 3), duration: 0.65, note: 'Eb5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(17, 0), duration: 0.75, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(17, 1.5), duration: 0.5, note: 'Bb4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(17, 2), duration: 0.75, note: 'F5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(17, 3), duration: 0.65, note: 'D5', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(18, 0), duration: 0.75, note: 'Bb4', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(18, 0), duration: 0.75, note: 'G4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(18, 1.5), duration: 0.5, note: 'D5', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(18, 2), duration: 0.75, note: 'Bb4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(18, 3), duration: 0.65, note: 'G4', instrument: 'synthBrass', gain: 0.32 },
  { beat: at(19, 0), duration: 0.75, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(19, 1.5), duration: 0.5, note: 'Eb5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(19, 2), duration: 1.2, note: 'G4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(20, 0), duration: 0.75, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(20, 0), duration: 0.75, note: 'Ab4', instrument: 'rhodes', gain: 0.29 },
  { beat: at(20, 1.5), duration: 0.5, note: 'Ab4', instrument: 'synthBrass', gain: 0.32 },
  { beat: at(20, 2), duration: 0.75, note: 'F4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(20, 3), duration: 0.65, note: 'C5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(21, 0), duration: 0.75, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(21, 1.5), duration: 0.5, note: 'F5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(21, 2), duration: 1.1, note: 'Bb4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(22, 0), duration: 0.9, note: 'Eb5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(22, 0), duration: 0.9, note: 'G4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(22, 2), duration: 1.1, note: 'Bb4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(23, 0), duration: 0.85, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(23, 2), duration: 1.3, note: 'G4', instrument: 'synthBrass', gain: 0.34 },

  // 트랩 댄스 브레이크 (마디 24~27): 하프타임 808 스웨그 + 펑키기타 응답
  { beat: at(24, 0), duration: 0.8, note: 'C5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(24, 1.75), duration: 0.6, note: 'Eb5', instrument: 'funkGuitar', gain: 0.31 },
  { beat: at(24, 2.5), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(25, 0), duration: 0.8, note: 'Ab4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(25, 2), duration: 0.9, note: 'C5', instrument: 'funkGuitar', gain: 0.32 },
  { beat: at(26, 0), duration: 0.8, note: 'Eb4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(26, 1.5), duration: 0.6, note: 'G4', instrument: 'funkGuitar', gain: 0.31 },
  { beat: at(26, 2.5), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(27, 0), duration: 1.2, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(27, 2), duration: 0.9, note: 'Bb4', instrument: 'funkGuitar', gain: 0.32 },

  // 2절 벌스 (마디 28~33): 하프타임 그루브 변주
  { beat: at(28, 0), duration: 1.0, note: 'G4', instrument: 'rhodes', gain: 0.31 },
  { beat: at(28, 2), duration: 0.8, note: 'Eb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(29, 0), duration: 1.0, note: 'F4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(29, 1.5), duration: 0.7, note: 'Bb4', instrument: 'funkGuitar', gain: 0.30 },
  { beat: at(29, 2.5), duration: 0.8, note: 'D5', instrument: 'rhodes', gain: 0.31 },
  { beat: at(30, 0), duration: 1.0, note: 'Bb4', instrument: 'rhodes', gain: 0.31 },
  { beat: at(30, 2), duration: 0.9, note: 'G4', instrument: 'funkGuitar', gain: 0.30 },
  { beat: at(31, 0), duration: 1.0, note: 'C5', instrument: 'rhodes', gain: 0.32 },
  { beat: at(31, 2), duration: 0.9, note: 'Eb5', instrument: 'rhodes', gain: 0.32 },
  { beat: at(32, 0), duration: 1.0, note: 'Ab4', instrument: 'rhodes', gain: 0.31 },
  { beat: at(32, 2), duration: 0.8, note: 'F4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(33, 0), duration: 1.2, note: 'Bb4', instrument: 'synthBrass', gain: 0.32 },
  { beat: at(33, 2), duration: 0.9, note: 'D5', instrument: 'synthBrass', gain: 0.33 },

  // 브릿지 & 파이널 빌드업 (마디 34~37, 151~152박 정적!)
  { beat: at(34, 0), duration: 2.0, note: 'Ab4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(35, 0), duration: 2.0, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(36, 0), duration: 1.4, note: 'C5', instrument: 'rhodes', gain: 0.31 },
  { beat: at(36, 2), duration: 1.2, note: 'Eb5', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(37, 0), duration: 0.8, note: 'E5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(37, 1), duration: 0.8, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(37, 2), duration: 0.9, note: 'G5', instrument: 'synthBrass', gain: 0.37 },
  { beat: at(37, 2), duration: 0.9, note: 'C5', instrument: 'rhodes', gain: 0.31 },

  // 파이널 클라이막스 (마디 38~47): Eb -> F (+2반음 전조!) 더블타임 폭발
  { beat: at(38, 0), duration: 0.75, note: 'F5', instrument: 'synthBrass', gain: 0.38 },
  { beat: at(38, 0), duration: 0.75, note: 'D5', instrument: 'rhodes', gain: 0.31 },
  { beat: at(38, 1), duration: 0.65, note: 'D5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(38, 1.5), duration: 0.5, note: 'F5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(38, 2), duration: 0.75, note: 'A5', instrument: 'synthBrass', gain: 0.37 },
  { beat: at(38, 3), duration: 0.65, note: 'F5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(39, 0), duration: 0.75, note: 'E5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(39, 1.5), duration: 0.5, note: 'C5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(39, 2), duration: 0.75, note: 'G5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(39, 3), duration: 0.65, note: 'E5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(40, 0), duration: 0.75, note: 'C5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(40, 0), duration: 0.75, note: 'A4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(40, 1.5), duration: 0.5, note: 'E5', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(40, 2), duration: 0.75, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(40, 3), duration: 0.65, note: 'A4', instrument: 'synthBrass', gain: 0.33 },
  { beat: at(41, 0), duration: 0.75, note: 'D5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(41, 1.5), duration: 0.5, note: 'F5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(41, 2), duration: 1.1, note: 'A4', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(42, 0), duration: 0.75, note: 'D5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(42, 0), duration: 0.75, note: 'Bb4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(42, 1.5), duration: 0.5, note: 'Bb4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(42, 2), duration: 0.75, note: 'G4', instrument: 'synthBrass', gain: 0.34 },
  { beat: at(42, 3), duration: 0.65, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(43, 0), duration: 0.75, note: 'E5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(43, 1.5), duration: 0.5, note: 'G5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(43, 2), duration: 1.1, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(44, 0), duration: 0.9, note: 'F5', instrument: 'synthBrass', gain: 0.38 },
  { beat: at(44, 0), duration: 0.9, note: 'A4', instrument: 'rhodes', gain: 0.31 },
  { beat: at(44, 2), duration: 1.1, note: 'C5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(45, 0), duration: 0.85, note: 'D5', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(45, 2), duration: 1.1, note: 'A4', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(46, 0), duration: 0.8, note: 'Bb4', instrument: 'synthBrass', gain: 0.36 },
  { beat: at(46, 1.5), duration: 0.5, note: 'D5', instrument: 'synthBrass', gain: 0.35 },
  { beat: at(46, 2.5), duration: 0.8, note: 'G5', instrument: 'synthBrass', gain: 0.37 },
  { beat: at(47, 0), duration: 1.3, note: 'E5', instrument: 'synthBrass', gain: 0.38 },
  { beat: at(47, 0), duration: 1.3, note: 'C5', instrument: 'rhodes', gain: 0.31 },
  { beat: at(47, 2), duration: 1.2, note: 'G5', instrument: 'synthBrass', gain: 0.37 },

  // 아웃트로 & 엔딩 (마디 48~51): F 메이저 하프타임 여운
  { beat: at(48, 0), duration: 1.5, note: 'D5', instrument: 'rhodes', gain: 0.29 },
  { beat: at(49, 0), duration: 1.5, note: 'C5', instrument: 'rhodes', gain: 0.28 },
  { beat: at(50, 0), duration: 1.5, note: 'A4', instrument: 'rhodes', gain: 0.27 },
  { beat: at(51, 0), duration: 3.0, note: 'F4', instrument: 'rhodes', gain: 0.30 },
  { beat: at(51, 0), duration: 3.0, note: 'C5', instrument: 'synthBrass', gain: 0.29 },
];

// 반주(SF 4종: rhodes, synthBrass, synthBass, funkGuitar + 808 트랩/더블타임 드럼) 생성
function buildSynthEvents(usedMelodyIndices) {
  const events = MELODY_EVENTS.filter((_, index) => !usedMelodyIndices.has(index));

  // 드롭 임팩트, 서브드롭, 라이저, 크래시
  events.push({ beat: at(0, 0), duration: 2.5, note: null, instrument: 'subDrop', gain: 0.42 });
  events.push({ beat: at(13, 0), duration: 11.0, note: null, instrument: 'riser', gain: 0.28 });
  events.push({ beat: at(16, 0), duration: 2.6, note: null, instrument: 'subDrop', gain: 0.50 });
  events.push({ beat: at(16, 0), duration: 2.6, note: null, instrument: 'crash', gain: 0.36 });
  events.push({ beat: at(24, 0), duration: 2.4, note: null, instrument: 'subDrop', gain: 0.48 });
  events.push({ beat: at(35, 0), duration: 11.0, note: null, instrument: 'riser', gain: 0.34 });
  events.push({ beat: at(38, 0), duration: 3.0, note: null, instrument: 'subDrop', gain: 0.54 });
  events.push({ beat: at(38, 0), duration: 3.0, note: null, instrument: 'crash', gain: 0.42 });
  events.push({ beat: at(46, 0), duration: 2.4, note: null, instrument: 'crash', gain: 0.34 });
  events.push({ beat: at(51, 0), duration: 3.2, note: null, instrument: 'subDrop', gain: 0.44 });

  for (const item of PROGRESSION) {
    const startBeat = at(item.bar, 0);
    const chord = CHORDS[item.chord];
    const sec = item.section;
    const isIntro = sec === 'intro';
    const isTrapVerse = sec === 'trapVerse';
    const isTrapBreak = sec === 'trapBreak';
    const isVerse2 = sec === 'verse2';
    const isHalftime = isTrapVerse || isTrapBreak || isVerse2;
    const isPre = sec === 'pre';
    const isPreBreak = sec === 'preBreak';
    const isBridge = sec === 'bridge';
    const isBridgeBreak = sec === 'bridgeBreak';
    const isBreakBar = isPreBreak || isBridgeBreak;
    const isChorus = sec === 'chorus';
    const isFinalChorus = sec === 'finalChorus';
    const isDoubletime = isChorus || isFinalChorus;
    const isOutro = sec === 'outro';
    const isEnding = sec === 'ending';

    // 1. 로즈EP 패드/컴핑
    for (const padNote of chord.pad) {
      if (isIntro || isBridge || isOutro) {
        events.push({ beat: startBeat, duration: 3.6, note: padNote, instrument: 'rhodes', gain: 0.11 });
      } else if (isEnding) {
        events.push({ beat: startBeat, duration: 3.8, note: padNote, instrument: 'rhodes', gain: 0.12 });
      } else if (isBreakBar) {
        events.push({ beat: startBeat, duration: 2.7, note: padNote, instrument: 'rhodes', gain: 0.115 });
      } else if (isHalftime) {
        events.push({ beat: startBeat, duration: 2.2, note: padNote, instrument: 'rhodes', gain: 0.10 });
      } else {
        events.push({ beat: startBeat, duration: 1.2, note: padNote, instrument: 'rhodes', gain: 0.11 });
        events.push({ beat: at(item.bar, 1.5), duration: 0.7, note: padNote, instrument: 'rhodes', gain: 0.095 });
        events.push({ beat: at(item.bar, 2.5), duration: 1.0, note: padNote, instrument: 'rhodes', gain: 0.105 });
      }
    }

    // 2. 펑키기타 16분 컷팅 (코러스 더블타임 & 트랩 브레이크 포인트)
    if (isDoubletime || isTrapBreak || isVerse2) {
      const cutOffsets = isDoubletime ? [0.5, 1.25, 1.5, 2.5, 3.25, 3.5] : [1.75, 3.5];
      const cutGain = isFinalChorus ? 0.155 : isChorus ? 0.14 : 0.125;
      cutOffsets.forEach((off, idx) => {
        events.push({
          beat: at(item.bar, off),
          duration: 0.2,
          note: chord.arp[idx % 4],
          instrument: 'funkGuitar',
          gain: cutGain,
        });
      });
    }

    // 3. 파이널 클라이막스 신스브라스 스탭 보강
    if (isFinalChorus) {
      events.push({ beat: startBeat, duration: 0.45, note: chord.arp[2], instrument: 'synthBrass', gain: 0.145 });
      events.push({
        beat: at(item.bar, 2.5),
        duration: 0.45,
        note: chord.arp[3],
        instrument: 'synthBrass',
        gain: 0.14,
      });
    }

    // 4. 808 롱 신스베이스 (하프타임: 길게 끄는 808 / 더블타임: 펌핑 싱코페이션)
    if (isEnding) {
      events.push({ beat: startBeat, duration: 3.6, note: chord.bass, instrument: 'synthBass', gain: 0.36 });
    } else if (isIntro || isBridge) {
      events.push({ beat: startBeat, duration: 3.5, note: chord.bass, instrument: 'synthBass', gain: 0.26 });
    } else if (isBreakBar) {
      events.push({ beat: startBeat, duration: 2.6, note: chord.bass, instrument: 'synthBass', gain: 0.34 });
    } else if (isHalftime) {
      events.push({ beat: startBeat, duration: 1.65, note: chord.bass, instrument: 'synthBass', gain: 0.36 });
      events.push({ beat: at(item.bar, 1.75), duration: 0.7, note: chord.bass, instrument: 'synthBass', gain: 0.32 });
      events.push({
        beat: at(item.bar, 2.5),
        duration: 1.25,
        note: chord.bassHigh,
        instrument: 'synthBass',
        gain: 0.30,
      });
    } else if (isDoubletime) {
      const bGain = isFinalChorus ? 0.36 : 0.34;
      events.push({ beat: startBeat, duration: 0.8, note: chord.bass, instrument: 'synthBass', gain: bGain });
      events.push({
        beat: at(item.bar, 1.5),
        duration: 0.4,
        note: chord.bassHigh,
        instrument: 'synthBass',
        gain: bGain * 0.8,
      });
      events.push({
        beat: at(item.bar, 2),
        duration: 0.8,
        note: chord.bass,
        instrument: 'synthBass',
        gain: bGain * 0.94,
      });
      events.push({
        beat: at(item.bar, 3.5),
        duration: 0.4,
        note: chord.bassHigh,
        instrument: 'synthBass',
        gain: bGain * 0.78,
      });
    } else {
      events.push({ beat: startBeat, duration: 2.0, note: chord.bass, instrument: 'synthBass', gain: 0.28 });
    }

    // 5. 드럼: 진짜 808 트랩 하프타임 <-> K-POP 더블타임 전환!
    if (isEnding) {
      events.push({ beat: startBeat, duration: 0.3, note: null, instrument: 'kick', gain: 0.50 });
      continue;
    }

    if (isBridge) {
      continue;
    }

    if (isIntro) {
      // 인트로 마지막 마디 32분 트랩 햇 롤 티저
      if (item.bar === 3) {
        [2.5, 2.75, 3.0, 3.125, 3.25, 3.375, 3.5, 3.625, 3.75, 3.875].forEach((off, idx) => {
          events.push({
            beat: at(item.bar, off),
            duration: 0.05,
            note: null,
            instrument: 'hat',
            gain: 0.07 + idx * 0.01,
          });
        });
      }
      continue;
    }

    if (isBreakBar) {
      // 0~2.75박 스네어/클랩 가속 롤 -> 3~4박 1박 무음 브레이크!
      events.push({ beat: startBeat, duration: 0.24, note: null, instrument: 'kick', gain: 0.54 });
      [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75].forEach((off, idx) => {
        events.push({
          beat: at(item.bar, off),
          duration: 0.11,
          note: null,
          instrument: idx % 2 === 0 ? 'snare' : 'clap',
          gain: 0.22 + idx * 0.03,
        });
      });
      continue;
    }

    if (isHalftime || isPre || isOutro) {
      // 진짜 808 트랩 하프타임: 스네어/클랩은 오직 3박째(beat 2)에 1회만!
      events.push({ beat: startBeat, duration: 0.3, note: null, instrument: 'kick', gain: 0.54 });
      if (!isOutro) {
        events.push({ beat: at(item.bar, 1.75), duration: 0.24, note: null, instrument: 'kick', gain: 0.44 });
        if (item.bar % 2 === 1) {
          events.push({ beat: at(item.bar, 3.5), duration: 0.2, note: null, instrument: 'kick', gain: 0.40 });
        }
        events.push({ beat: at(item.bar, 2), duration: 0.2, note: null, instrument: 'clap', gain: 0.36 });
        events.push({ beat: at(item.bar, 2), duration: 0.18, note: null, instrument: 'snare', gain: 0.30 });
      }
      // 16분/32분 트랩 하이햇 롤!
      for (let h = 0; h < 4; h += 0.5) {
        events.push({
          beat: at(item.bar, h),
          duration: 0.05,
          note: null,
          instrument: 'hat',
          gain: h % 1 === 0 ? 0.11 : 0.08,
        });
      }
      if (!isOutro) {
        // 16분 롤 (2.5~3.25)
        [2.75, 3.25].forEach((off) => {
          events.push({ beat: at(item.bar, off), duration: 0.04, note: null, instrument: 'hat', gain: 0.10 });
        });
        // 32분 트랩 하이햇 롤 (3.5~3.875, 0.125박 간격!)
        if (item.bar % 2 === 1 || isTrapBreak || isPre) {
          [3.625, 3.75, 3.875].forEach((off) => {
            events.push({ beat: at(item.bar, off), duration: 0.035, note: null, instrument: 'hat', gain: 0.12 });
          });
        }
        events.push({ beat: at(item.bar, 1.5), duration: 0.16, note: null, instrument: 'openHat', gain: 0.12 });
      }
    } else if (isDoubletime) {
      // K-POP 더블타임 폭발: 포온더플로어 킥 + 2·4박 클랩/스네어 + 오프비트 오픈햇!
      const kGain = isFinalChorus ? 0.56 : 0.52;
      for (let b = 0; b < 4; b += 1) {
        events.push({ beat: at(item.bar, b), duration: 0.2, note: null, instrument: 'kick', gain: kGain });
        events.push({ beat: at(item.bar, b), duration: 0.05, note: null, instrument: 'hat', gain: 0.12 });
        events.push({
          beat: at(item.bar, b + 0.5),
          duration: 0.17,
          note: null,
          instrument: 'openHat',
          gain: isFinalChorus ? 0.17 : 0.14,
        });
      }
      const cGain = isFinalChorus ? 0.36 : 0.32;
      events.push({ beat: at(item.bar, 1), duration: 0.15, note: null, instrument: 'clap', gain: cGain });
      events.push({ beat: at(item.bar, 3), duration: 0.15, note: null, instrument: 'clap', gain: cGain * 1.05 });
      events.push({ beat: at(item.bar, 1), duration: 0.15, note: null, instrument: 'snare', gain: cGain * 0.85 });
      events.push({ beat: at(item.bar, 3), duration: 0.15, note: null, instrument: 'snare', gain: cGain * 0.90 });
    }
  }

  events.sort((a, b) => a.beat - b.beat);
  return events;
}

// 4키 쉬움+(Lv.2) 808 트랩 하프타임 <-> K-POP 더블타임 채보 (총 174개 노트)
const NOTES = [
  // 인트로 (마디 0~3, 호흡 여백 3박 이상!)
  { beat: at(0, 0), lane: 1, length: 1.5 },
  { beat: at(1, 0), lane: 3, length: 1.2 },
  { beat: at(2, 0), lane: 0 },
  { beat: at(2, 1.5), lane: 2 },
  { beat: at(3, 0), lane: 0, length: 1.5 },

  // 1절 트랩 하프타임 벌스 (마디 4~11): 묵직한 808 싱코페이션과 호흡
  { beat: at(4, 0), lane: 0 },
  { beat: at(4, 1.5), lane: 2 },
  { beat: at(4, 2), lane: 3 },
  { beat: at(4, 3.5), lane: 1 },
  { beat: at(5, 0), lane: 1 },
  { beat: at(5, 1.5), lane: 3 },
  { beat: at(5, 2.5), lane: 2 },
  { beat: at(6, 0), lane: 2 },
  { beat: at(6, 1.5), lane: 0 },
  { beat: at(6, 2), lane: 1 },
  { beat: at(6, 3.5), lane: 3 },
  { beat: at(7, 0), lane: 3 },
  { beat: at(7, 1.5), lane: 1 },
  { beat: at(7, 2.5), lane: 0 },
  { beat: at(8, 0), lane: 0 },
  { beat: at(8, 1.5), lane: 2 },
  { beat: at(8, 2.5), lane: 2 },
  { beat: at(8, 3.5), lane: 0 },
  { beat: at(9, 0), lane: 3 },
  { beat: at(9, 2), lane: 1 },
  { beat: at(9, 3), lane: 0 },
  { beat: at(10, 0), lane: 1, length: 1.0 },
  { beat: at(10, 2), lane: 3 },
  { beat: at(10, 3.5), lane: 2 },
  { beat: at(11, 0), lane: 0, length: 1.2 },
  { beat: at(11, 2.5), lane: 2 },

  // 프리코러스 & 빌드업 (마디 12~15, 63~64박 무음 브레이크)
  { beat: at(12, 0), lane: 0 },
  { beat: at(12, 1.5), lane: 2 },
  { beat: at(12, 2.5), lane: 1 },
  { beat: at(13, 0), lane: 3 },
  { beat: at(13, 1.5), lane: 1 },
  { beat: at(13, 2), lane: 0 },
  { beat: at(14, 0), lane: 1 },
  { beat: at(14, 1), lane: 3 },
  { beat: at(14, 2), lane: 2 },
  { beat: at(14, 3), lane: 0 },
  { beat: at(15, 0), lane: 3 },
  { beat: at(15, 1), lane: 1 },
  { beat: at(15, 2), lane: 0 },
  { beat: at(15, 2), lane: 3 },

  // 1코러스 (마디 16~23): K-POP 더블타임 폭발!
  { beat: at(16, 0), lane: 0 },
  { beat: at(16, 0), lane: 3 },
  { beat: at(16, 1), lane: 2 },
  { beat: at(16, 1.5), lane: 3 },
  { beat: at(16, 2), lane: 1 },
  { beat: at(16, 2.5), lane: 2 },
  { beat: at(16, 3), lane: 0 },
  { beat: at(16, 3.5), lane: 1 },
  { beat: at(17, 0), lane: 3 },
  { beat: at(17, 1), lane: 1 },
  { beat: at(17, 1.5), lane: 2 },
  { beat: at(17, 2), lane: 2 },
  { beat: at(17, 3), lane: 0 },
  { beat: at(17, 3.5), lane: 3 },
  { beat: at(18, 0), lane: 1 },
  { beat: at(18, 0), lane: 3 },
  { beat: at(18, 1.5), lane: 0 },
  { beat: at(18, 2), lane: 2 },
  { beat: at(18, 2.5), lane: 1 },
  { beat: at(18, 3), lane: 0 },
  { beat: at(19, 0), lane: 3 },
  { beat: at(19, 1.5), lane: 1 },
  { beat: at(19, 2), lane: 2, length: 1.0 },
  { beat: at(20, 0), lane: 0 },
  { beat: at(20, 0), lane: 2 },
  { beat: at(20, 1), lane: 1 },
  { beat: at(20, 1.5), lane: 3 },
  { beat: at(20, 2), lane: 2 },
  { beat: at(20, 3), lane: 0 },
  { beat: at(20, 3.5), lane: 1 },
  { beat: at(21, 0), lane: 0 },
  { beat: at(21, 1.5), lane: 2 },
  { beat: at(21, 2), lane: 0, length: 1.0 },
  { beat: at(22, 0), lane: 0 },
  { beat: at(22, 0), lane: 3 },
  { beat: at(22, 1.5), lane: 2 },
  { beat: at(22, 2), lane: 1, length: 1.0 },
  { beat: at(23, 0), lane: 1 },
  { beat: at(23, 1.5), lane: 3 },
  { beat: at(23, 2), lane: 2, length: 1.0 },

  // 트랩 댄스 브레이크 (마디 24~27): 하프타임 808 스웨그
  { beat: at(24, 0), lane: 0 },
  { beat: at(24, 1.75), lane: 2 },
  { beat: at(24, 2.5), lane: 3 },
  { beat: at(24, 3.5), lane: 1 },
  { beat: at(25, 0), lane: 1 },
  { beat: at(25, 1.75), lane: 3 },
  { beat: at(25, 2), lane: 2 },
  { beat: at(26, 0), lane: 2 },
  { beat: at(26, 1.5), lane: 0 },
  { beat: at(26, 2.5), lane: 3 },
  { beat: at(26, 3.5), lane: 1 },
  { beat: at(27, 0), lane: 0, length: 1.0 },
  { beat: at(27, 2), lane: 2 },

  // 2절 벌스 (마디 28~33): 하프타임 그루브 변주
  { beat: at(28, 0), lane: 3 },
  { beat: at(28, 1.5), lane: 1 },
  { beat: at(28, 2), lane: 0 },
  { beat: at(28, 3.5), lane: 2 },
  { beat: at(29, 0), lane: 0 },
  { beat: at(29, 1.5), lane: 1 },
  { beat: at(29, 2.5), lane: 0 },
  { beat: at(30, 0), lane: 3 },
  { beat: at(30, 1.5), lane: 1 },
  { beat: at(30, 2), lane: 2 },
  { beat: at(31, 0), lane: 2 },
  { beat: at(31, 1.5), lane: 0 },
  { beat: at(31, 2), lane: 3 },
  { beat: at(32, 0), lane: 1 },
  { beat: at(32, 1.5), lane: 2 },
  { beat: at(32, 2), lane: 3 },
  { beat: at(33, 0), lane: 0 },
  { beat: at(33, 1.5), lane: 2 },
  { beat: at(33, 2), lane: 3 },

  // 브릿지 & 파이널 빌드업 (마디 34~37, 2박+ 여백 & 151~152박 정적)
  { beat: at(34, 0), lane: 1, length: 1.5 },
  { beat: at(35, 0), lane: 3, length: 1.5 },
  { beat: at(36, 0), lane: 0, length: 1.2 },
  { beat: at(36, 2), lane: 2, length: 1.0 },
  { beat: at(37, 0), lane: 3 },
  { beat: at(37, 1), lane: 1 },
  { beat: at(37, 2), lane: 0 },
  { beat: at(37, 2), lane: 3 },

  // 파이널 클라이막스 (마디 38~47): Eb -> F 전조 더블타임 대폭발!
  { beat: at(38, 0), lane: 0 },
  { beat: at(38, 0), lane: 3 },
  { beat: at(38, 1), lane: 2 },
  { beat: at(38, 1.5), lane: 1 },
  { beat: at(38, 2), lane: 3 },
  { beat: at(38, 2.5), lane: 2 },
  { beat: at(38, 3), lane: 1 },
  { beat: at(38, 3.5), lane: 0 },
  { beat: at(39, 0), lane: 0 },
  { beat: at(39, 1.5), lane: 2 },
  { beat: at(39, 2), lane: 2 },
  { beat: at(39, 3), lane: 0 },
  { beat: at(39, 3.5), lane: 3 },
  { beat: at(40, 0), lane: 1 },
  { beat: at(40, 0), lane: 3 },
  { beat: at(40, 1.5), lane: 0 },
  { beat: at(40, 2), lane: 2 },
  { beat: at(40, 2.5), lane: 1 },
  { beat: at(40, 3), lane: 3 },
  { beat: at(41, 0), lane: 0 },
  { beat: at(41, 1.5), lane: 2 },
  { beat: at(41, 2), lane: 1, length: 1.0 },
  { beat: at(42, 0), lane: 0 },
  { beat: at(42, 0), lane: 2 },
  { beat: at(42, 1.5), lane: 3 },
  { beat: at(42, 2), lane: 1 },
  { beat: at(42, 2.5), lane: 2 },
  { beat: at(42, 3), lane: 0 },
  { beat: at(43, 0), lane: 0 },
  { beat: at(43, 1.5), lane: 2 },
  { beat: at(43, 2), lane: 3, length: 1.0 },
  { beat: at(44, 0), lane: 1 },
  { beat: at(44, 0), lane: 3 },
  { beat: at(44, 1.5), lane: 0 },
  { beat: at(44, 2), lane: 2, length: 1.0 },
  { beat: at(45, 0), lane: 2 },
  { beat: at(45, 1.5), lane: 0 },
  { beat: at(45, 2), lane: 3, length: 1.0 },
  { beat: at(46, 0), lane: 3 },
  { beat: at(46, 1.5), lane: 1 },
  { beat: at(46, 2.5), lane: 3 },
  { beat: at(47, 0), lane: 0, length: 1.0 },
  { beat: at(47, 0), lane: 3, length: 1.0 },
  { beat: at(47, 2), lane: 2, length: 1.0 },

  // 아웃트로 & 엔딩 (마디 48~51, 여백 3박 이상!)
  { beat: at(48, 0), lane: 1, length: 1.2 },
  { beat: at(49, 0), lane: 3, length: 1.2 },
  { beat: at(50, 0), lane: 0, length: 1.2 },
  { beat: at(51, 0), lane: 0, length: 2.5 },
  { beat: at(51, 0), lane: 3, length: 2.5 },
];

// 동시타 보조 화음 음정을 해당 마디 코드에서 선택
function getHarmonyNote(beat, primaryNote) {
  const bar = Math.floor(beat / BAR_BEATS);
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
  return chord.arp[1] || 'G4';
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
        gain: Math.min(0.42, (ev.gain || 0.28) * 1.32),
      };
    } else if (candidates.length > 0) {
      const primaryEv = candidates[0].ev;
      consumedCountByBeat.set(note.beat, usedCount + 1);
      sound = {
        note: getHarmonyNote(note.beat, primaryEv.note),
        instrument: primaryEv.instrument || KEY_INSTRUMENT,
        durationBeat: isHold ? note.length : primaryEv.duration,
        gain: Math.min(0.42, (primaryEv.gain || 0.28) * 1.18),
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

export const pinkSpotlight = {
  id: 'pink-spotlight',
  title: '핑크 스포트라이트',
  subtitle: 'Pink Spotlight',
  artist: 'Antigravity Synth',
  category: 'original',
  tag: '808 트랩 팝',
  bpm: BPM,
  difficulty: '쉬움',
  level: 2,
  durationSec: DURATION_SEC,
  accentColor: '#ff8fd8',
  previewStartBeat: PREVIEW_START_BEAT,
  audioProfile: AUDIO_PROFILE,
  synthData: {
    events: buildSynthEvents(USED_MELODY_INDICES),
  },
  notes: NOTES_WITH_SOUND,
};
