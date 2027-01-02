// Web Audio API 기반 FluidR3_GM 실제 악기 샘플 + 내장 신스 폴백 리듬 오디오 엔진
// 실제 악기 샘플 출처: FluidR3_GM (Frank Wen, MIT License) / midi-js-soundfonts (Benjamin Gleitzman, MIT / CC-BY 3.0)

const SCHEDULER_INTERVAL_MS = 25;
const LOOKAHEAD_SEC = 0.15;
const DEFAULT_LEAD_IN_SEC = 1.8;
const DEFAULT_PREVIEW_DURATION_SEC = 18;
const PREVIEW_START_DELAY_SEC = 0.15;
const PREVIEW_TAIL_SEC = 0.8;

// FluidR3_GM 실제 악기 샘플 CDN 경로 및 타임아웃 상수
const SOUNDFONT_CDN_PRIMARY = 'https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@gh-pages/FluidR3_GM';
const SOUNDFONT_CDN_FALLBACK = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM';
const SOUNDFONT_PREPARE_TIMEOUT_MS = 8000;
const DRUM_DEFAULT_NOTE = 'G2';
const TAIKO_DEFAULT_NOTE = 'G2';
const SOUNDFONT_ENTRY_REGEX = /["']([A-G]b?\d)["']\s*:\s*["']data:audio\/[^;]+;base64,([^"']+)["']/g;

// 게임 악기명 -> FluidR3_GM 사운드폰트 매핑 (타악기·칩튠·슈퍼소우·이펙트는 0ms 펀치감을 위해 Web Audio 합성 전용 유지)
const SOUNDFONT_MAP = {
  // 기존 9종
  epiano: 'acoustic_grand_piano',
  bell: 'celesta',
  strings: 'string_ensemble_1',
  violin: 'violin',
  flute: 'flute',
  pluck: 'orchestral_harp',
  lead: 'lead_2_sawtooth',
  bass: 'electric_bass_finger',
  drum: 'timpani',
  // 신규 19종
  koto: 'koto',
  shakuhachi: 'shakuhachi',
  taiko: 'taiko_drum',
  rhodes: 'electric_piano_1',
  nylonGuitar: 'acoustic_guitar_nylon',
  funkGuitar: 'electric_guitar_clean',
  rockGuitar: 'overdriven_guitar',
  slapBass: 'slap_bass_1',
  acousticBass: 'acoustic_bass',
  synthBass: 'synth_bass_1',
  brass: 'brass_section',
  synthBrass: 'synth_brass_1',
  sax: 'alto_sax',
  choir: 'choir_aahs',
  harpsichord: 'harpsichord',
  vibraphone: 'vibraphone',
  organ: 'church_organ',
  horn: 'french_horn',
  pizzicato: 'pizzicato_strings',
};

// 실제 샘플 악기별 볼륨 보정 계수 (파형 대비 넓은 다이나믹 레인지 보정)
const SAMPLE_GAIN_SCALE = {
  epiano: 1.85,
  bell: 1.9,
  strings: 1.55,
  violin: 1.75,
  flute: 1.8,
  pluck: 1.85,
  lead: 1.45,
  bass: 1.75,
  drum: 2.1,
  koto: 1.85,
  shakuhachi: 1.85,
  taiko: 2.15,
  rhodes: 1.8,
  nylonGuitar: 1.85,
  funkGuitar: 1.7,
  rockGuitar: 1.55,
  slapBass: 1.8,
  acousticBass: 1.85,
  synthBass: 1.6,
  brass: 1.6,
  synthBrass: 1.55,
  sax: 1.75,
  choir: 1.6,
  harpsichord: 1.75,
  vibraphone: 1.85,
  organ: 1.5,
  horn: 1.75,
  pizzicato: 1.9,
};

// 키음 연주 시 반주 위로 멜로디가 또렷하게 들리도록 추가 보정
const SAMPLE_KEY_GAIN_BOOST = 1.08;

// 샘플 악기별 자연스러운 릴리즈 페이드아웃 시간(초)
const SAMPLE_RELEASE_SEC = {
  epiano: 0.34,
  bell: 0.45,
  strings: 0.42,
  violin: 0.28,
  flute: 0.26,
  pluck: 0.4,
  lead: 0.22,
  bass: 0.24,
  drum: 0.45,
  koto: 0.32,
  shakuhachi: 0.32,
  taiko: 0.48,
  rhodes: 0.36,
  nylonGuitar: 0.34,
  funkGuitar: 0.14,
  rockGuitar: 0.24,
  slapBass: 0.18,
  acousticBass: 0.26,
  synthBass: 0.18,
  brass: 0.24,
  synthBrass: 0.24,
  sax: 0.26,
  choir: 0.48,
  harpsichord: 0.16,
  vibraphone: 0.52,
  organ: 0.42,
  horn: 0.36,
  pizzicato: 0.16,
};

const DEFAULT_MASTER_GAIN = 0.95;
const DEFAULT_MUSIC_GAIN = 0.95;
const DEFAULT_SFX_GAIN = 0.95;
const TAP_SFX_GAIN = 0.07;
const TAP_SFX_DURATION_SEC = 0.04;

// 마스터 EQ, 컴프레서 및 프로시저럴 스테레오 리버브 기본 상수
const MASTER_LOW_SHELF_FREQ = 110;
const MASTER_LOW_SHELF_GAIN_DB = 3.5;
const MASTER_HIGH_SHELF_FREQ = 4800;
const MASTER_HIGH_SHELF_GAIN_DB = 1.8;
const MASTER_COMP_THRESHOLD_DB = -8;
const REVERB_DURATION_SEC = 1.7;
const REVERB_DECAY_POWER = 2.6;
const REVERB_RETURN_GAIN = 0.30;
const REVERB_HP_CUTOFF_HZ = 210;

// 4개 레인별 미세 스테레오 패닝 위치
const LANE_PAN_POSITIONS = [-0.22, -0.07, 0.07, 0.22];

// 악기별 리버브 센드 비율
const REVERB_SEND_STRINGS = 0.42;
const REVERB_SEND_EPIANO = 0.26;
const REVERB_SEND_BELL = 0.38;
const REVERB_SEND_PLUCK = 0.28;
const REVERB_SEND_LEAD = 0.24;
const REVERB_SEND_VIOLIN = 0.35;
const REVERB_SEND_FLUTE = 0.34;
const REVERB_SEND_BASS = 0.04;
const REVERB_SEND_DRUM = 0.36;
const REVERB_SEND_SNARE = 0.16;
const REVERB_SEND_CLEAR = 0.32;
const REVERB_SEND_CHIPTUNE = 0.04;
const REVERB_SEND_SUPERSAW = 0.28;
const REVERB_SEND_CRASH = 0.36;
const REVERB_SEND_CLAP = 0.22;
const REVERB_SEND_IMPACT = 0.45;
const REVERB_SEND_GONG = 0.48;

// 샘플 악기별 리버브 센드 비율 매핑
const SAMPLE_REVERB_SEND = {
  epiano: REVERB_SEND_EPIANO,
  bell: REVERB_SEND_BELL,
  strings: REVERB_SEND_STRINGS,
  violin: REVERB_SEND_VIOLIN,
  flute: REVERB_SEND_FLUTE,
  pluck: REVERB_SEND_PLUCK,
  lead: REVERB_SEND_LEAD,
  bass: REVERB_SEND_BASS,
  drum: REVERB_SEND_DRUM,
  koto: 0.28,
  shakuhachi: 0.42,
  taiko: 0.12,
  rhodes: 0.28,
  nylonGuitar: 0.26,
  funkGuitar: 0.14,
  rockGuitar: 0.18,
  slapBass: 0.04,
  acousticBass: 0.08,
  synthBass: 0.04,
  brass: 0.32,
  synthBrass: 0.26,
  sax: 0.32,
  choir: 0.48,
  harpsichord: 0.22,
  vibraphone: 0.38,
  organ: 0.46,
  horn: 0.44,
  pizzicato: 0.28,
};

// 악기별 음색 및 엔벨로프 조절 상수
const STRINGS_DETUNE_RATIO = 1.0035;
const STRINGS_PAN_SPREAD = 0.35;
const STRINGS_FILTER_FREQ = 1750;
const STRINGS_BGM_ATTACK_SEC = 0.14;
const STRINGS_KEY_MAX_ATTACK_SEC = 0.12;
const STRINGS_RELEASE_SEC = 0.32;

const EPIANO_TINE_DURATION_SEC = 0.06;
const EPIANO_TINE_GAIN = 0.16;

const PLUCK_FILTER_START_FREQ = 3600;
const PLUCK_FILTER_END_FREQ = 850;
const PLUCK_FILTER_DECAY_SEC = 0.18;
const PLUCK_TICK_DURATION_SEC = 0.016;

const LEAD_DETUNE_RATIO = 1.0032;
const LEAD_FILTER_START_FREQ = 3600;
const LEAD_FILTER_END_FREQ = 1900;
const LEAD_FILTER_DECAY_SEC = 0.14;
const LEAD_FILTER_Q = 1.8;
const LEAD_ATTACK_SEC = 0.012;
const LEAD_RELEASE_SEC = 0.14;

const VIOLIN_DETUNE_RATIO = 1.0025;
const VIOLIN_DETUNE_GAIN = 0.32;
const VIOLIN_BODY_PEAK_FREQ = 850;
const VIOLIN_BODY_PEAK_GAIN_DB = 3;
const VIOLIN_LP_FREQ = 2600;
const VIOLIN_LP_Q = 1.2;
const VIOLIN_VIBRATO_RATE_HZ = 5.5;
const VIOLIN_VIBRATO_DEPTH_RATIO = 0.006;
const VIOLIN_MAX_ATTACK_SEC = 0.065;
const VIOLIN_RELEASE_SEC = 0.18;

const FLUTE_HARM2_GAIN = 0.14;
const FLUTE_BREATH_Q = 4;
const FLUTE_BREATH_GAIN_RATIO = 0.09;
const FLUTE_VIBRATO_RATE_HZ = 5.0;
const FLUTE_VIBRATO_DEPTH_RATIO = 0.0045;
const FLUTE_MAX_ATTACK_SEC = 0.05;
const FLUTE_RELEASE_SEC = 0.15;

const BASS_SUB_RATIO = 0.45;
const BASS_FILTER_FREQ = 480;

const KICK_START_FREQ = 165;
const KICK_END_FREQ = 42;
const KICK_PITCH_DECAY_SEC = 0.1;
const KICK_CLICK_DURATION_SEC = 0.025;

const DRUM_DEFAULT_START_FREQ = 115;
const DRUM_DEFAULT_END_FREQ = 46;
const DRUM_NOISE_DURATION_SEC = 0.065;
const DRUM_DECAY_SEC = 0.48;

const HAT_PAN_POSITION = 0.18;

const SEMITONE_OFFSETS = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const FLAT_NOTE_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

// 모듈 전역 캐시 (게임 재실행·곡 전환 시 0ms 재사용)
// RAW_DATA_CACHE: sfName -> Map<noteKey, base64String>
const RAW_DATA_CACHE = new Map();
// RAW_FETCH_PROMISES: sfName -> Promise<Map<noteKey, base64String> | null>
const RAW_FETCH_PROMISES = new Map();
// DECODED_CACHE: AudioContext -> Map<`${sfName}:${noteKey}`, AudioBuffer> (컨텍스트 종료 시 자동 GC)
const DECODED_CACHE = new WeakMap();

// 4개 레인별 미세 음정 (C6, D6, E6, G6)
const LANE_HIT_FREQS = [1046.5, 1174.66, 1318.51, 1567.98];
// 노트가 없는 타이밍의 부드러운 키 터치음 (C5, D5, E5, G5)
const LANE_TAP_FREQS = [523.25, 587.33, 659.25, 783.99];

function noteNameToMidi(noteName) {
  if (!noteName || typeof noteName !== 'string') {
    return null;
  }

  const match = /^([A-G])([#b]?)(-?\d)$/.exec(noteName.trim());
  if (!match) {
    return null;
  }

  const [, letter, accidental, octaveText] = match;
  const octave = Number(octaveText);
  let semitone = SEMITONE_OFFSETS[letter];
  if (accidental === '#') {
    semitone += 1;
  } else if (accidental === 'b') {
    semitone -= 1;
  }

  return (octave + 1) * 12 + semitone;
}

function noteNameToFreq(noteName) {
  const midi = noteNameToMidi(noteName);
  if (midi === null) {
    return null;
  }
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// midi-js-soundfonts 키 형식(플랫 기준: C, Db, D, Eb, E, F, Gb, G, Ab, A, Bb, B)으로 변환
export function toSoundfontKey(noteName) {
  const midi = noteNameToMidi(noteName);
  if (midi === null) {
    return null;
  }
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${FLAT_NOTE_NAMES[pitchClass]}${octave}`;
}

function parseSoundfontText(scriptText) {
  const noteMap = new Map();
  SOUNDFONT_ENTRY_REGEX.lastIndex = 0;
  let match = SOUNDFONT_ENTRY_REGEX.exec(scriptText);
  while (match !== null) {
    noteMap.set(match[1], match[2]);
    match = SOUNDFONT_ENTRY_REGEX.exec(scriptText);
  }
  return noteMap;
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const length = binary.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function decodeAudioBuffer(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    const promise = ctx.decodeAudioData(
      arrayBuffer,
      (decoded) => resolve(decoded),
      (err) => reject(err)
    );
    if (promise && typeof promise.then === 'function') {
      promise.then(resolve, reject);
    }
  });
}

async function fetchSoundfontFromBase(baseUrl, sfName) {
  if (typeof fetch !== 'function') {
    return null;
  }
  const url = `${baseUrl}/${sfName}-mp3.js`;
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const text = await response.text();
  const parsed = parseSoundfontText(text);
  return parsed.size > 0 ? parsed : null;
}

function fetchSoundfontRaw(sfName) {
  if (RAW_DATA_CACHE.has(sfName)) {
    return Promise.resolve(RAW_DATA_CACHE.get(sfName));
  }
  if (RAW_FETCH_PROMISES.has(sfName)) {
    return RAW_FETCH_PROMISES.get(sfName);
  }

  const task = (async () => {
    try {
      const primary = await fetchSoundfontFromBase(SOUNDFONT_CDN_PRIMARY, sfName);
      if (primary) {
        RAW_DATA_CACHE.set(sfName, primary);
        return primary;
      }
    } catch (_) {
      // 기본 CDN 실패 시 폴백 CDN 시도
    }

    try {
      const fallback = await fetchSoundfontFromBase(SOUNDFONT_CDN_FALLBACK, sfName);
      if (fallback) {
        RAW_DATA_CACHE.set(sfName, fallback);
        return fallback;
      }
    } catch (_) {
      // 오프라인 또는 CDN 접근 불가 시 내장 신스로 자동 폴백
    }

    RAW_FETCH_PROMISES.delete(sfName);
    return null;
  })();

  RAW_FETCH_PROMISES.set(sfName, task);
  return task;
}

function findClosestNoteKey(noteKeys, targetMidi) {
  let closestKey = null;
  let minDistance = Infinity;

  for (const key of noteKeys) {
    const midi = noteNameToMidi(key);
    if (midi === null) {
      continue;
    }
    const distance = Math.abs(targetMidi - midi);
    if (distance < minDistance) {
      minDistance = distance;
      closestKey = key;
    }
  }

  return closestKey;
}

function clampPan(pan) {
  return Math.max(-1, Math.min(1, pan));
}

export class RhythmAudio {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.lowShelf = null;
    this.highShelf = null;
    this.reverbSend = null;
    this.reverbNode = null;
    this.reverbReturn = null;
    this.reverbReturnGain = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.reverbBuffer = null;
    this._distortionCurve = null;

    this.muted = false;
    this.schedulerTimer = null;
    this.previewEndTimer = null;

    this.currentSong = null;
    this.songStartCtxTime = 0;
    this.paused = false;
    this.pausedSongTime = 0;
    this.isPlaying = false;

    this.soundMode = 'full';
    this.currentDrumKit = 'edm909';
    this.currentHitStyle = 'crisp';

    this._scheduledEvents = [];
    this._nextEventIndex = 0;
  }

  // 사용자 제스처 안에서 동기적으로 호출해 Safari/WebView 오디오 잠금을 해제한다
  unlock() {
    this._ensureContext();
    if (!this.ctx) {
      return;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    try {
      const buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start(0);
    } catch (_) {
      // 무음 버퍼 재생 실패 시 무시
    }
  }

  async prepare(song = null) {
    this._ensureContext();

    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (_) {
        // 자동 재생 정책으로 보류될 수 있음
      }
    }

    if (!song || !this.ctx) {
      return;
    }

    const ctx = this.ctx;
    const neededBySf = new Map();
    const primarySfs = new Set();

    const collectNote = (instrument, noteName) => {
      const sfName = SOUNDFONT_MAP[instrument];
      if (!sfName) {
        return;
      }
      const defaultNote = instrument === 'drum'
        ? DRUM_DEFAULT_NOTE
        : instrument === 'taiko'
          ? TAIKO_DEFAULT_NOTE
          : null;
      const resolvedNote = noteName || defaultNote;
      const noteKey = toSoundfontKey(resolvedNote);
      if (!noteKey) {
        return;
      }
      if (!neededBySf.has(sfName)) {
        neededBySf.set(sfName, new Set());
      }
      neededBySf.get(sfName).add(noteKey);
    };

    // 반주 이벤트에서 실제 사용하는 (악기, 음정) 쌍 수집
    if (song.synthData && Array.isArray(song.synthData.events)) {
      for (const event of song.synthData.events) {
        if (event) {
          collectNote(event.instrument, event.note);
          if (event.isChartMelody && SOUNDFONT_MAP[event.instrument]) {
            primarySfs.add(SOUNDFONT_MAP[event.instrument]);
          }
        }
      }
    }

    // 채보 노트 키음에서 실제 사용하는 (악기, 음정) 쌍 수집 (순수 Web Audio 합성 악기는 제외)
    if (Array.isArray(song.notes)) {
      for (const note of song.notes) {
        if (note && note.sound && note.sound.note) {
          const keyInstrument = note.sound.instrument || 'epiano';
          if (SOUNDFONT_MAP[keyInstrument]) {
            collectNote(keyInstrument, note.sound.note);
            primarySfs.add(SOUNDFONT_MAP[keyInstrument]);
          }
        }
      }
    }

    if (neededBySf.size === 0) {
      return;
    }

    const decodedMap = this._getDecodedMap(ctx);
    const sfEntries = Array.from(neededBySf.entries()).sort(([sfA], [sfB]) => {
      const aPriority = primarySfs.has(sfA) ? 0 : 1;
      const bPriority = primarySfs.has(sfB) ? 0 : 1;
      return aPriority - bPriority;
    });

    // 필요한 사운드폰트를 병렬로 받아 곡에 쓰이는 음정만 선택적으로 디코딩
    const loadPromise = Promise.allSettled(
      sfEntries.map(async ([sfName, noteKeys]) => {
        const rawMap = await fetchSoundfontRaw(sfName);
        if (!rawMap || ctx.state === 'closed') {
          return;
        }

        const keysToDecode = new Set();
        for (const noteKey of noteKeys) {
          if (rawMap.has(noteKey)) {
            keysToDecode.add(noteKey);
          } else {
            const targetMidi = noteNameToMidi(noteKey);
            if (targetMidi !== null) {
              const closest = findClosestNoteKey(rawMap.keys(), targetMidi);
              if (closest) {
                keysToDecode.add(closest);
              }
            }
          }
        }

        await Promise.allSettled(
          Array.from(keysToDecode).map(async (noteKey) => {
            const cacheKey = `${sfName}:${noteKey}`;
            if (decodedMap.has(cacheKey) || ctx.state === 'closed') {
              return;
            }
            const base64 = rawMap.get(noteKey);
            if (!base64) {
              return;
            }
            try {
              const arrayBuffer = base64ToArrayBuffer(base64);
              const audioBuffer = await decodeAudioBuffer(ctx, arrayBuffer);
              if (audioBuffer && ctx.state !== 'closed') {
                decodedMap.set(cacheKey, audioBuffer);
              }
            } catch (_) {
              // 개별 음정 디코딩 실패 시 인접 음정 피치 시프트 또는 내장 신스로 폴백
            }
          })
        );
      })
    );

    // 네트워크가 느려도 게임 진입이 막히지 않도록 최대 8초 타임아웃 보호
    // 타임아웃 후에도 백그라운드에서 디코딩이 완료되면 즉시 샘플 재생으로 전환된다
    let timeoutId = null;
    const timeoutPromise = new Promise((resolve) => {
      timeoutId = setTimeout(resolve, SOUNDFONT_PREPARE_TIMEOUT_MS);
    });

    try {
      await Promise.race([loadPromise, timeoutPromise]);
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    }
  }

  start(song, leadInSec = DEFAULT_LEAD_IN_SEC, options = {}) {
    this.stop();
    this._ensureContext();
    this._applyAudioProfile(song);

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const mode = options && options.soundMode
      ? (options.soundMode === 'keysound' ? 'keysound' : 'full')
      : this.soundMode;
    this.soundMode = mode;

    this.currentSong = song;
    this.paused = false;
    this.isPlaying = true;
    this.songStartCtxTime = this.ctx ? this.ctx.currentTime + leadInSec : 0;

    // 신스 반주·완성곡 이벤트 사전 계산 및 스케줄러 시작
    const bpm = song && song.bpm ? song.bpm : 120;
    const secPerBeat = 60 / bpm;
    const rawEvents = song && song.synthData && Array.isArray(song.synthData.events)
      ? song.synthData.events
      : [];
    const isFullMixSynth = Boolean(song && song.isFullMixSynth === true);
    const mergedEvents = [];

    if (isFullMixSynth) {
      const targetEvents = mode === 'keysound'
        ? rawEvents.filter((ev) => ev && !ev.isChartMelody)
        : rawEvents;
      for (const event of targetEvents) {
        if (!event || (typeof event.timeSec !== 'number' && typeof event.beat !== 'number')) {
          continue;
        }
        mergedEvents.push(this._normalizeSynthEvent(event, secPerBeat));
      }
    } else {
      for (const event of rawEvents) {
        if (!event || (typeof event.timeSec !== 'number' && typeof event.beat !== 'number')) {
          continue;
        }
        mergedEvents.push(this._normalizeSynthEvent(event, secPerBeat));
      }

      if (mode === 'full') {
        const rawNotes = song && Array.isArray(song.notes) ? song.notes : [];
        for (const note of rawNotes) {
          if (!note || !note.sound || !note.sound.note) {
            continue;
          }
          const timeSec = typeof note.timeSec === 'number'
            ? note.timeSec
            : (typeof note.beat === 'number' ? note.beat * secPerBeat : null);
          if (timeSec === null) {
            continue;
          }
          const baseDuration = typeof note.sound.durationSec === 'number' && note.sound.durationSec > 0
            ? note.sound.durationSec
            : (note.sound.durationBeat ? note.sound.durationBeat * secPerBeat : 0.45);
          const rawGain = typeof note.sound.gain === 'number' ? note.sound.gain : 0.34;
          mergedEvents.push({
            timeSec,
            durationSec: Math.max(0.09, baseDuration),
            note: note.sound.note,
            instrument: note.sound.instrument || 'epiano',
            gain: rawGain * 0.92,
            isKeySound: true,
          });
        }
      }
    }

    this._scheduledEvents = mergedEvents.sort((a, b) => a.timeSec - b.timeSec);

    this._nextEventIndex = 0;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );
  }

  // 로비 곡 미리 듣기: 반주와 메인 멜로디 키음을 합쳐 완성곡 형태로 하이라이트 구간을 일정 시간 재생한다
  startPreview(song, { durationSec = DEFAULT_PREVIEW_DURATION_SEC, onEnded = null } = {}) {
    this.stop();
    this._ensureContext();
    this._applyAudioProfile(song);

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!song) {
      return;
    }

    this.currentSong = song;
    this.paused = false;
    this.isPlaying = true;
    this.songStartCtxTime = this.ctx ? this.ctx.currentTime + PREVIEW_START_DELAY_SEC : 0;

    const bpm = song.bpm ? song.bpm : 120;
    const secPerBeat = 60 / bpm;
    const maxDurationSec = Math.max(0.5, Number(durationSec) || DEFAULT_PREVIEW_DURATION_SEC);
    const previewOffsetSec = typeof song.previewStartSec === 'number' && song.previewStartSec > 0
      ? song.previewStartSec
      : (typeof song.previewStartBeat === 'number' && song.previewStartBeat > 0
        ? song.previewStartBeat * secPerBeat
        : 0);
    const isFullMixSynth = song.isFullMixSynth === true;
    const mergedEvents = [];

    // 1. 배경 반주(또는 실제 MIDI 전체) 이벤트 수집 (하이라이트 시작 시점 기준 시프트)
    const rawSynthEvents = song.synthData && Array.isArray(song.synthData.events)
      ? song.synthData.events
      : [];
    for (const event of rawSynthEvents) {
      if (!event || (typeof event.timeSec !== 'number' && typeof event.beat !== 'number')) {
        continue;
      }
      const normalized = this._normalizeSynthEvent(event, secPerBeat);
      const shiftedTimeSec = normalized.timeSec - previewOffsetSec;
      if (shiftedTimeSec < 0 || shiftedTimeSec >= maxDurationSec) {
        continue;
      }
      mergedEvents.push({
        ...normalized,
        timeSec: shiftedTimeSec,
      });
    }

    // 2. 오리지널 곡은 채보 노트의 메인 멜로디 키음 이벤트를 합산 (실제 MIDI 완성곡은 중복 방지)
    if (!isFullMixSynth) {
      const rawNotes = Array.isArray(song.notes) ? song.notes : [];
      for (const note of rawNotes) {
        if (!note || !note.sound || !note.sound.note) {
          continue;
        }
        const noteTimeSec = typeof note.timeSec === 'number'
          ? note.timeSec
          : (typeof note.beat === 'number' ? note.beat * secPerBeat : null);
        if (noteTimeSec === null) {
          continue;
        }
        const shiftedTimeSec = noteTimeSec - previewOffsetSec;
        if (shiftedTimeSec < 0 || shiftedTimeSec >= maxDurationSec) {
          continue;
        }
        const baseDuration = typeof note.sound.durationSec === 'number' && note.sound.durationSec > 0
          ? note.sound.durationSec
          : (note.sound.durationBeat ? note.sound.durationBeat * secPerBeat : 0.45);
        const keyDurationSec = Math.max(0.09, baseDuration);
        mergedEvents.push({
          timeSec: shiftedTimeSec,
          durationSec: keyDurationSec,
          note: note.sound.note,
          instrument: note.sound.instrument || 'epiano',
          gain: typeof note.sound.gain === 'number' ? note.sound.gain : 0.34,
          isKeySound: true,
        });
      }
    }

    // 시간 순으로 정렬하여 하나의 완성곡 타임라인 구성
    this._scheduledEvents = mergedEvents.sort((a, b) => a.timeSec - b.timeSec);
    this._nextEventIndex = 0;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );

    const stopDelayMs = Math.round((PREVIEW_START_DELAY_SEC + maxDurationSec + PREVIEW_TAIL_SEC) * 1000);
    this.previewEndTimer = setTimeout(() => {
      this.previewEndTimer = null;
      this.stop();
      if (typeof onEnded === 'function') {
        onEnded();
      }
    }, stopDelayMs);
  }

  getSongTime() {
    if (!this.isPlaying || this.paused) {
      return this.pausedSongTime;
    }

    if (!this.ctx) {
      return 0;
    }

    return this.ctx.currentTime - this.songStartCtxTime;
  }

  pause() {
    if (!this.isPlaying || this.paused) {
      return;
    }

    this.pausedSongTime = this.getSongTime();
    this.paused = true;
    this._clearTimers();

    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (!this.isPlaying || !this.paused) {
      return;
    }

    this.paused = false;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.ctx) {
      this.songStartCtxTime = this.ctx.currentTime - this.pausedSongTime;
    }

    // 현재 시점 이후의 신스 이벤트부터 다시 스케줄링
    let index = 0;
    while (
      index < this._scheduledEvents.length &&
      this._scheduledEvents[index].timeSec < this.pausedSongTime - 0.02
    ) {
      index += 1;
    }
    this._nextEventIndex = index;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );
  }

  stop() {
    this._clearTimers();
    this.isPlaying = false;
    this.paused = false;
    this.pausedSongTime = 0;
    this._scheduledEvents = [];
    this._nextEventIndex = 0;

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : DEFAULT_MASTER_GAIN,
        this.ctx.currentTime,
        0.01
      );
    }
  }

  isMuted() {
    return this.muted;
  }

  setSoundMode(mode) {
    this.soundMode = mode === 'keysound' ? 'keysound' : 'full';
  }

  playHit(judgementType, lane = 0, keySound = null) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const laneIndex = ((lane % LANE_HIT_FREQS.length) + LANE_HIT_FREQS.length) % LANE_HIT_FREQS.length;
    const lanePan = LANE_PAN_POSITIONS[laneIndex] || 0;

    if (judgementType === 'MISS') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      this._connectOutput(gain, this.sfxGain, 0, lanePan);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    // 완성곡(full) 모드에서는 멜로디 대신 장르별 타격음을 재생한다
    if (this.soundMode === 'full') {
      this._playGenreHitSound(this.currentHitStyle, judgementType, lanePan, now);
      return;
    }

    // 키음 모드에서 노트 키음이 있으면 해당 노트의 메인 멜로디 음정과 음색으로 직접 연주한다
    const keyFreq = keySound && keySound.note ? noteNameToFreq(keySound.note) : null;
    if (keyFreq) {
      const judgeScale = judgementType === 'PERFECT'
        ? 1.0
        : judgementType === 'GREAT'
          ? 0.88
          : 0.72;
      const bpm = this.currentSong && this.currentSong.bpm ? this.currentSong.bpm : 118;
      const baseDuration = typeof keySound.durationSec === 'number' && keySound.durationSec > 0
        ? keySound.durationSec
        : (keySound.durationBeat ? keySound.durationBeat * (60 / bpm) : 0.45);
      const durationSec = Math.max(0.09, baseDuration);
      const level = (typeof keySound.gain === 'number' ? keySound.gain : 0.34) * judgeScale;
      const keyInstrument = keySound.instrument || 'epiano';

      // FluidR3_GM 샘플이 있는 악기는 샘플 우선 재생, 없거나 미준비 시 내장 신스로 자동 폴백
      let playedSample = false;
      if (SOUNDFONT_MAP[keyInstrument]) {
        playedSample = this._playSample(
          keyInstrument,
          keySound.note,
          now,
          durationSec,
          level,
          this.sfxGain,
          lanePan,
          true
        );
      }

      if (!playedSample) {
        const playedFallback = this._playSynthFallback(
          keyInstrument,
          keyFreq,
          now,
          durationSec,
          level,
          this.sfxGain,
          lanePan
        );
        if (!playedFallback) {
          this._playEpiano(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        }
      }
      return;
    }

    // 키음이 없는 노트도 장르별 타격음으로 자연스럽게 응답한다
    this._playGenreHitSound(this.currentHitStyle, judgementType, lanePan, now);
  }

  // 노트가 없는 타이밍에 레인을 눌렀을 때 부드러운 파스텔 톤 키 터치음을 재생한다
  playTap(lane = 0) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const laneIndex = ((lane % LANE_TAP_FREQS.length) + LANE_TAP_FREQS.length) % LANE_TAP_FREQS.length;
    const freq = LANE_TAP_FREQS[laneIndex] || LANE_TAP_FREQS[0];
    const lanePan = LANE_PAN_POSITIONS[laneIndex] || 0;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(TAP_SFX_GAIN, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + TAP_SFX_DURATION_SEC);

    osc.connect(gain);
    this._connectOutput(gain, this.sfxGain, 0.08, lanePan);
    osc.start(now);
    osc.stop(now + TAP_SFX_DURATION_SEC + 0.01);
  }

  playHoldTick(lane = 0) {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const laneIndex = ((lane % LANE_HIT_FREQS.length) + LANE_HIT_FREQS.length) % LANE_HIT_FREQS.length;
    const freq = (LANE_HIT_FREQS[laneIndex] || 1046.5) * 1.25;
    const lanePan = LANE_PAN_POSITIONS[laneIndex] || 0;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    this._connectOutput(gain, this.sfxGain, 0.1, lanePan);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playClear(grade = 'A') {
    if (this.muted) {
      return;
    }
    this._ensureContext();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const notes = grade === 'S' || grade === 'A'
      ? ['C5', 'E5', 'G5', 'C6']
      : ['C5', 'E5', 'G5'];
    const now = this.ctx.currentTime;

    notes.forEach((noteName, index) => {
      const freq = noteNameToFreq(noteName);
      if (!freq) {
        return;
      }
      const start = now + index * 0.09;
      const pan = notes.length > 1 ? -0.18 + (index / (notes.length - 1)) * 0.36 : 0;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

      osc.connect(gain);
      this._connectOutput(gain, this.sfxGain, REVERB_SEND_CLEAR, pan);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }

  dispose() {
    this.stop();

    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_) {
        // 이미 닫힌 컨텍스트 예외 무시
      }
      this.ctx = null;
    }

    this.compressor = null;
    this.lowShelf = null;
    this.highShelf = null;
    this.reverbSend = null;
    this.reverbNode = null;
    this.reverbReturn = null;
    this.reverbReturnGain = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.reverbBuffer = null;
    this._distortionCurve = null;
    this.currentSong = null;
  }

  _ensureContext() {
    if (this.ctx) {
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    this.ctx = new AudioCtx();
    const now = this.ctx.currentTime;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : DEFAULT_MASTER_GAIN;
    this.masterGain.connect(this.ctx.destination);

    // 마스터 게인 앞단에 컴프레서를 연결해 클리핑 없이 묵직한 음압과 다이나믹 대비를 확보한다
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(MASTER_COMP_THRESHOLD_DB, now);
    this.compressor.knee.setValueAtTime(16, now);
    this.compressor.ratio.setValueAtTime(4, now);
    this.compressor.attack.setValueAtTime(0.003, now);
    this.compressor.release.setValueAtTime(0.18, now);
    this.compressor.connect(this.masterGain);

    // 따뜻한 마스터 EQ 체인 (저역 무게감 + 고역 광채)
    this.highShelf = this.ctx.createBiquadFilter();
    this.highShelf.type = 'highshelf';
    this.highShelf.frequency.setValueAtTime(MASTER_HIGH_SHELF_FREQ, now);
    this.highShelf.gain.setValueAtTime(MASTER_HIGH_SHELF_GAIN_DB, now);
    this.highShelf.connect(this.compressor);

    this.lowShelf = this.ctx.createBiquadFilter();
    this.lowShelf.type = 'lowshelf';
    this.lowShelf.frequency.setValueAtTime(MASTER_LOW_SHELF_FREQ, now);
    this.lowShelf.gain.setValueAtTime(MASTER_LOW_SHELF_GAIN_DB, now);
    this.lowShelf.connect(this.highShelf);

    // 드라이 버스 (BGM / SFX)
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = DEFAULT_MUSIC_GAIN;
    this.musicGain.connect(this.lowShelf);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = DEFAULT_SFX_GAIN;
    this.sfxGain.connect(this.lowShelf);

    // 프로시저럴 스테레오 콘서트홀 리버브 병렬 센드/리턴 체인
    this._createNoiseBuffer();
    this._createReverbBuffer();

    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 1.0;

    this.reverbReturnGain = this.ctx.createGain();
    this.reverbReturnGain.gain.value = REVERB_RETURN_GAIN;
    this.reverbReturnGain.connect(this.lowShelf);
    this.reverbReturn = this.reverbReturnGain;

    if (typeof this.ctx.createConvolver === 'function' && this.reverbBuffer) {
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.reverbBuffer;
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbReturnGain);
    } else {
      this.reverbNode = null;
    }
  }

  // 곡별 오디오 프로파일(리버브, 저역/고역 EQ, 컴프레서 임계값, 드럼 키트, 타격음)을 적용한다
  _applyAudioProfile(song) {
    const profile = song && song.audioProfile ? song.audioProfile : {};
    this.currentDrumKit = profile.drumKit || 'edm909';
    this.currentHitStyle = profile.hitSoundStyle || 'crisp';

    if (!this.ctx) {
      return;
    }

    const now = this.ctx.currentTime;

    const reverbReturn = typeof profile.reverbReturn === 'number'
      ? profile.reverbReturn
      : REVERB_RETURN_GAIN;
    const lowShelfGainDb = typeof profile.lowShelfGainDb === 'number'
      ? profile.lowShelfGainDb
      : MASTER_LOW_SHELF_GAIN_DB;
    const highShelfGainDb = typeof profile.highShelfGainDb === 'number'
      ? profile.highShelfGainDb
      : MASTER_HIGH_SHELF_GAIN_DB;
    const compThreshold = typeof profile.compThreshold === 'number'
      ? profile.compThreshold
      : MASTER_COMP_THRESHOLD_DB;

    if (this.reverbReturnGain) {
      this.reverbReturnGain.gain.setTargetAtTime(reverbReturn, now, 0.02);
    }
    if (this.lowShelf) {
      this.lowShelf.gain.setTargetAtTime(lowShelfGainDb, now, 0.02);
    }
    if (this.highShelf) {
      this.highShelf.gain.setTargetAtTime(highShelfGainDb, now, 0.02);
    }
    if (this.compressor) {
      this.compressor.threshold.setTargetAtTime(compThreshold, now, 0.02);
    }
  }

  // 박자(beat) 기반 및 초(timeSec) 정밀 MIDI 이벤트를 공통 형식으로 정규화한다
  _normalizeSynthEvent(event, secPerBeat) {
    const hasTimeSec = typeof event.timeSec === 'number';
    return {
      timeSec: hasTimeSec ? event.timeSec : event.beat * secPerBeat,
      durationSec: hasTimeSec
        ? Math.max(0.04, event.durationSec || 0.25)
        : Math.max(0.05, (event.duration || 0.5) * secPerBeat),
      note: event.note || null,
      instrument: event.instrument,
      gain: typeof event.gain === 'number' ? event.gain : 0.25,
      isKeySound: Boolean(event.isKeySound),
    };
  }

  // 장르별 6종 타격음(crisp, wood, soft, bell, 8bit, edm)을 재생한다
  _playGenreHitSound(style, judgementType, lanePan, now) {
    if (!this.ctx || !this.sfxGain) {
      return;
    }

    const judgeScale = judgementType === 'PERFECT'
      ? 1.0
      : judgementType === 'GREAT'
        ? 0.85
        : 0.68;
    const pitchScale = judgementType === 'PERFECT'
      ? 1.0
      : judgementType === 'GREAT'
        ? 0.97
        : 0.92;

    if (style === 'wood') {
      // 따뜻한 어쿠스틱/국악/재즈 우드블록·림클릭
      const bodyOsc = this.ctx.createOscillator();
      const bodyEnv = this.ctx.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(1120 * pitchScale, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(920 * pitchScale, now + 0.025);
      bodyEnv.gain.setValueAtTime(0.001, now);
      bodyEnv.gain.linearRampToValueAtTime(0.17 * judgeScale, now + 0.002);
      bodyEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      bodyOsc.connect(bodyEnv);
      this._connectOutput(bodyEnv, this.sfxGain, 0.08, lanePan);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.032);

      if (this.noiseBuffer) {
        const click = this.ctx.createBufferSource();
        const filter = this.ctx.createBiquadFilter();
        const clickEnv = this.ctx.createGain();
        click.buffer = this.noiseBuffer;
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150 * pitchScale, now);
        filter.Q.setValueAtTime(3.0, now);
        clickEnv.gain.setValueAtTime(0.12 * judgeScale, now);
        clickEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
        click.connect(filter);
        filter.connect(clickEnv);
        this._connectOutput(clickEnv, this.sfxGain, 0.06, lanePan);
        click.start(now);
        click.stop(now + 0.024);
      }
      return;
    }

    if (style === 'soft') {
      // 클래식 피아노/발라드용 절제된 펠트 탭
      const bodyOsc = this.ctx.createOscillator();
      const bodyEnv = this.ctx.createGain();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(400 * pitchScale, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(310 * pitchScale, now + 0.026);
      bodyEnv.gain.setValueAtTime(0.001, now);
      bodyEnv.gain.linearRampToValueAtTime(0.14 * judgeScale, now + 0.003);
      bodyEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      bodyOsc.connect(bodyEnv);
      this._connectOutput(bodyEnv, this.sfxGain, 0.06, lanePan);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.034);

      if (this.noiseBuffer) {
        const click = this.ctx.createBufferSource();
        const filter = this.ctx.createBiquadFilter();
        const clickEnv = this.ctx.createGain();
        click.buffer = this.noiseBuffer;
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1250 * pitchScale, now);
        filter.Q.setValueAtTime(1.4, now);
        clickEnv.gain.setValueAtTime(0.11 * judgeScale, now);
        clickEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
        click.connect(filter);
        filter.connect(clickEnv);
        this._connectOutput(clickEnv, this.sfxGain, 0.05, lanePan);
        click.start(now);
        click.stop(now + 0.024);
      }
      return;
    }

    if (style === 'bell') {
      // 오르골/호두까기/파스텔용 맑고 짧은 크리스탈 틱
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1800 * pitchScale, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.15 * judgeScale, now + 0.002);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      osc.connect(env);
      this._connectOutput(env, this.sfxGain, 0.12, lanePan);
      osc.start(now);
      osc.stop(now + 0.026);

      const overtone = this.ctx.createOscillator();
      const overtoneEnv = this.ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(3600 * pitchScale, now);
      overtoneEnv.gain.setValueAtTime(0.05 * judgeScale, now);
      overtoneEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
      overtone.connect(overtoneEnv);
      this._connectOutput(overtoneEnv, this.sfxGain, 0.12, lanePan);
      overtone.start(now);
      overtone.stop(now + 0.02);
      return;
    }

    if (style === '8bit') {
      // 레트로 아케이드용 8비트 초단기 스퀘어 펄스 틱
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(1320 * pitchScale, now + 0.018);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.12 * judgeScale, now + 0.001);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      osc.connect(filter);
      filter.connect(env);
      this._connectOutput(env, this.sfxGain, 0, lanePan);
      osc.start(now);
      osc.stop(now + 0.025);
      return;
    }

    if (style === 'edm') {
      // 클럽/보스곡용 타이트하고 펀치감 있는 하이햇-클릭 스냅
      if (this.noiseBuffer) {
        const snap = this.ctx.createBufferSource();
        const filter = this.ctx.createBiquadFilter();
        const snapEnv = this.ctx.createGain();
        snap.buffer = this.noiseBuffer;
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(6200 * pitchScale, now);
        snapEnv.gain.setValueAtTime(0.16 * judgeScale, now);
        snapEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
        snap.connect(filter);
        filter.connect(snapEnv);
        this._connectOutput(snapEnv, this.sfxGain, 0.05, lanePan);
        snap.start(now);
        snap.stop(now + 0.028);
      }

      const punchOsc = this.ctx.createOscillator();
      const punchEnv = this.ctx.createGain();
      punchOsc.type = 'triangle';
      punchOsc.frequency.setValueAtTime(720 * pitchScale, now);
      punchOsc.frequency.exponentialRampToValueAtTime(180 * pitchScale, now + 0.02);
      punchEnv.gain.setValueAtTime(0.001, now);
      punchEnv.gain.linearRampToValueAtTime(0.17 * judgeScale, now + 0.002);
      punchEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      punchOsc.connect(punchEnv);
      this._connectOutput(punchEnv, this.sfxGain, 0.04, lanePan);
      punchOsc.start(now);
      punchOsc.stop(now + 0.028);
      return;
    }

    // 기본값('crisp'): 현대 리듬게임 표준 깔끔한 톡/틱 어택
    if (this.noiseBuffer) {
      const click = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const clickEnv = this.ctx.createGain();
      click.buffer = this.noiseBuffer;
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(4800 * pitchScale, now);
      clickEnv.gain.setValueAtTime(0.15 * judgeScale, now);
      clickEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
      click.connect(filter);
      filter.connect(clickEnv);
      this._connectOutput(clickEnv, this.sfxGain, 0.04, lanePan);
      click.start(now);
      click.stop(now + 0.02);
    }

    const bodyOsc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(520 * pitchScale, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(240 * pitchScale, now + 0.028);
    bodyEnv.gain.setValueAtTime(0.001, now);
    bodyEnv.gain.linearRampToValueAtTime(0.17 * judgeScale, now + 0.002);
    bodyEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    bodyOsc.connect(bodyEnv);
    this._connectOutput(bodyEnv, this.sfxGain, 0.04, lanePan);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.036);
  }

  _createNoiseBuffer() {
    if (!this.ctx) {
      return;
    }
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleRate; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  // 외부 오디오 파일 없이 1.7초 길이의 2채널 콘서트홀 임펄스 응답 버퍼를 1회 생성한다
  _createReverbBuffer() {
    if (!this.ctx) {
      return;
    }

    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * REVERB_DURATION_SEC);
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    // 저역 탁함을 줄이기 위한 1차 하이패스 계수
    const dt = 1 / sampleRate;
    const rc = 1 / (2 * Math.PI * REVERB_HP_CUTOFF_HZ);
    const hpAlpha = rc / (rc + dt);

    // 콘서트홀 초기 반사 타이밍(초) 및 감쇠량
    const earlyReflections = [
      { delaySec: 0.014, gainL: 0.42, gainR: 0.24 },
      { delaySec: 0.023, gainL: 0.22, gainR: 0.38 },
      { delaySec: 0.037, gainL: -0.28, gainR: 0.19 },
      { delaySec: 0.052, gainL: 0.16, gainR: -0.25 },
      { delaySec: 0.071, gainL: -0.14, gainR: -0.16 },
    ];

    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let prevIn = 0;
      let prevOut = 0;

      for (let t = 0; t < length; t += 1) {
        const decay = Math.pow(1 - t / length, REVERB_DECAY_POWER);
        // 좌우 독립 화이트 노이즈 기반 확산 잔향
        const raw = (Math.random() * 2 - 1) * decay;
        // 1차 하이패스 필터로 저역 뭉침 방지
        const filtered = hpAlpha * (prevOut + raw - prevIn);
        prevIn = raw;
        prevOut = filtered;
        data[t] = filtered * 0.72;
      }

      // 초기 반사 스파이크를 더해 공간 윤곽을 선명하게 만든다
      for (let i = 0; i < earlyReflections.length; i += 1) {
        const ref = earlyReflections[i];
        const idx = Math.floor(ref.delaySec * sampleRate);
        if (idx > 0 && idx < length) {
          const refGain = channel === 0 ? ref.gainL : ref.gainR;
          data[idx] += refGain;
          if (idx + 1 < length) {
            data[idx + 1] += refGain * 0.35;
          }
        }
      }
    }

    this.reverbBuffer = buffer;
  }

  // 브라우저 호환 스테레오 패너 생성 헬퍼 (미지원 시 패스스루 게인 노드 반환)
  _createPanner(pan = 0) {
    if (!this.ctx) {
      return null;
    }
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(clampPan(pan), this.ctx.currentTime);
      return panner;
    }
    const passthrough = this.ctx.createGain();
    passthrough.gain.setValueAtTime(1, this.ctx.currentTime);
    return passthrough;
  }

  // 드라이 출력과 리버브 센드를 한 번에 연결하는 믹싱 헬퍼
  _connectOutput(sourceNode, targetGain, reverbAmount = 0, pan = 0) {
    let outNode = sourceNode;

    if (pan !== 0) {
      const panner = this._createPanner(pan);
      if (panner) {
        sourceNode.connect(panner);
        outNode = panner;
      }
    }

    outNode.connect(targetGain);

    if (reverbAmount > 0 && this.reverbSend && this.reverbNode) {
      const sendGain = this.ctx.createGain();
      sendGain.gain.setValueAtTime(reverbAmount, this.ctx.currentTime);
      outNode.connect(sendGain);
      sendGain.connect(this.reverbSend);
    }
  }

  _scheduleSynthEvents() {
    if (!this.ctx || !this.isPlaying || this.paused) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const horizonSongTime = now - this.songStartCtxTime + LOOKAHEAD_SEC;

    while (
      this._nextEventIndex < this._scheduledEvents.length &&
      this._scheduledEvents[this._nextEventIndex].timeSec <= horizonSongTime
    ) {
      const event = this._scheduledEvents[this._nextEventIndex];
      this._nextEventIndex += 1;

      const triggerCtxTime = this.songStartCtxTime + event.timeSec;
      if (triggerCtxTime >= now - 0.04) {
        this._triggerInstrument(event, Math.max(now, triggerCtxTime));
      }
    }
  }

  _getDecodedMap(ctx = this.ctx) {
    if (!ctx) {
      return null;
    }
    let decodedMap = DECODED_CACHE.get(ctx);
    if (!decodedMap) {
      decodedMap = new Map();
      DECODED_CACHE.set(ctx, decodedMap);
    }
    return decodedMap;
  }

  // FluidR3_GM 실제 악기 샘플 재생 (준비된 버퍼가 없으면 false를 반환해 내장 신스로 폴백)
  _playSample(
    instrument,
    noteName,
    startTime,
    durationSec,
    level,
    targetGain = this.musicGain,
    pan = 0,
    isKeySound = false
  ) {
    const sfName = SOUNDFONT_MAP[instrument];
    if (!sfName || !this.ctx || !targetGain) {
      return false;
    }

    const decodedMap = DECODED_CACHE.get(this.ctx);
    if (!decodedMap || decodedMap.size === 0) {
      return false;
    }

    const defaultNote = instrument === 'drum'
      ? DRUM_DEFAULT_NOTE
      : instrument === 'taiko'
        ? TAIKO_DEFAULT_NOTE
        : null;
    const resolvedNote = noteName || defaultNote;
    const noteKey = toSoundfontKey(resolvedNote);
    if (!noteKey) {
      return false;
    }

    let buffer = decodedMap.get(`${sfName}:${noteKey}`) || null;
    let playbackRate = 1;

    // 정확한 음정 버퍼가 없으면 같은 악기의 가장 가까운 반음 거리 버퍼로 피치 시프트
    if (!buffer) {
      const targetMidi = noteNameToMidi(noteKey);
      if (targetMidi === null) {
        return false;
      }

      const prefix = `${sfName}:`;
      let bestDistance = Infinity;
      let bestDiff = 0;

      for (const [cacheKey, candidateBuffer] of decodedMap.entries()) {
        if (!cacheKey.startsWith(prefix)) {
          continue;
        }
        const candMidi = noteNameToMidi(cacheKey.slice(prefix.length));
        if (candMidi === null) {
          continue;
        }
        const diff = targetMidi - candMidi;
        const distance = Math.abs(diff);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestDiff = diff;
          buffer = candidateBuffer;
        }
      }

      if (!buffer) {
        return false;
      }
      playbackRate = Math.pow(2, bestDiff / 12);
    }

    const source = this.ctx.createBufferSource();
    const env = this.ctx.createGain();

    source.buffer = buffer;
    if (playbackRate !== 1) {
      source.playbackRate.setValueAtTime(playbackRate, startTime);
    }

    const gainScale = SAMPLE_GAIN_SCALE[instrument] || 1.6;
    const keyBoost = isKeySound ? SAMPLE_KEY_GAIN_BOOST : 1.0;
    const peakGain = Math.max(0.0001, level * gainScale * keyBoost);
    const baseRelease = SAMPLE_RELEASE_SEC[instrument] || 0.3;
    const releaseSec = Math.min(baseRelease, Math.max(0.08, durationSec * 0.85));
    const sustainEnd = startTime + Math.max(0.05, durationSec);
    const releaseEnd = sustainEnd + releaseSec;

    env.gain.setValueAtTime(peakGain, startTime);
    env.gain.setValueAtTime(peakGain, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    let resolvedPan = 0;
    if (typeof pan === 'number') {
      resolvedPan = pan;
    } else if (instrument === 'epiano' || instrument === 'rhodes') {
      const midi = noteNameToMidi(noteKey);
      if (midi !== null) {
        resolvedPan = clampPan(((midi - 69) / 36) * 0.22);
      }
    }

    const reverbAmount = typeof SAMPLE_REVERB_SEND[instrument] === 'number'
      ? SAMPLE_REVERB_SEND[instrument]
      : 0.25;

    source.connect(env);
    this._connectOutput(env, targetGain, reverbAmount, resolvedPan);

    source.start(startTime);
    source.stop(releaseEnd + 0.02);
    return true;
  }

  _triggerInstrument(event, startTime) {
    if (!this.ctx || !this.musicGain) {
      return;
    }

    const { instrument, note, durationSec, gain, isKeySound = false } = event;
    const freq = noteNameToFreq(note);
    const targetGain = isKeySound && this.sfxGain ? this.sfxGain : this.musicGain;
    const synthGain = isKeySound ? gain * SAMPLE_KEY_GAIN_BOOST : gain;
    const defaultPan = instrument === 'epiano' || instrument === 'rhodes' ? null : 0;

    // FluidR3_GM 실제 악기 샘플 우선 재생 (미준비·오프라인 시 아래 Web Audio 신스로 자동 폴백)
    if (SOUNDFONT_MAP[instrument] && (freq || instrument === 'drum' || instrument === 'taiko')) {
      if (
        this._playSample(
          instrument,
          note,
          startTime,
          durationSec,
          gain,
          targetGain,
          defaultPan,
          Boolean(isKeySound)
        )
      ) {
        return;
      }
    }

    this._playSynthFallback(instrument, freq, startTime, durationSec, synthGain, targetGain, defaultPan);
  }

  // 모든 샘플 악기의 내장 Web Audio 폴백 신스 및 순수 합성 전용 악기/타악기/이펙트 공통 디스패처
  _playSynthFallback(instrument, freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    if (!this.ctx || !targetGain) {
      return false;
    }

    const safePan = typeof pan === 'number' ? pan : 0;

    switch (instrument) {
      // 기존 멜로디·반주 악기
      case 'epiano':
        if (!freq) return false;
        this._playEpiano(freq, startTime, durationSec, level, targetGain, pan);
        return true;
      case 'rhodes':
        if (!freq) return false;
        this._playRhodes(freq, startTime, durationSec, level, targetGain, pan);
        return true;
      case 'bell':
        if (!freq) return false;
        this._playBell(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'bass':
        if (!freq) return false;
        this._playBass(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'strings':
        if (!freq) return false;
        this._playStrings(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'pluck':
        if (!freq) return false;
        this._playPluck(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'lead':
        if (!freq) return false;
        this._playLead(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'violin':
        if (!freq) return false;
        this._playViolin(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'flute':
        if (!freq) return false;
        this._playFlute(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'drum':
        this._playDrum(freq, startTime, durationSec, level, targetGain);
        return true;

      // 신규 19종 샘플 악기 내장 폴백 신스
      case 'koto':
        if (!freq) return false;
        this._playKoto(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'shakuhachi':
        if (!freq) return false;
        this._playShakuhachi(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'taiko':
        this._playTaiko(freq, startTime, durationSec, level, targetGain);
        return true;
      case 'nylonGuitar':
        if (!freq) return false;
        this._playNylonGuitar(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'funkGuitar':
        if (!freq) return false;
        this._playFunkGuitar(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'rockGuitar':
        if (!freq) return false;
        this._playRockGuitar(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'slapBass':
        if (!freq) return false;
        this._playSlapBass(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'acousticBass':
        if (!freq) return false;
        this._playAcousticBass(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'synthBass':
        if (!freq) return false;
        this._playSynthBass(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'brass':
        if (!freq) return false;
        this._playBrass(freq, startTime, durationSec, level, targetGain, safePan, false);
        return true;
      case 'synthBrass':
        if (!freq) return false;
        this._playBrass(freq, startTime, durationSec, level, targetGain, safePan, true);
        return true;
      case 'sax':
        if (!freq) return false;
        this._playSax(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'choir':
        if (!freq) return false;
        this._playChoir(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'harpsichord':
        if (!freq) return false;
        this._playHarpsichord(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'vibraphone':
        if (!freq) return false;
        this._playVibraphone(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'organ':
        if (!freq) return false;
        this._playOrgan(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'horn':
        if (!freq) return false;
        this._playHorn(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'pizzicato':
        if (!freq) return false;
        this._playPizzicato(freq, startTime, durationSec, level, targetGain, safePan);
        return true;

      // 순수 Web Audio 합성 전용 멜로디·베이스 악기
      case 'chiptuneLead':
        if (!freq) return false;
        this._playChiptuneLead(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'chiptuneBass':
        if (!freq) return false;
        this._playChiptuneBass(freq, startTime, durationSec, level, targetGain, safePan);
        return true;
      case 'supersaw':
        if (!freq) return false;
        this._playSupersaw(freq, startTime, durationSec, level, targetGain, safePan);
        return true;

      // 기존 및 신규 타악기·전환 이펙트 (음정 불필요)
      case 'kick':
        this._playKick(startTime, level, targetGain);
        return true;
      case 'snare':
        this._playSnare(startTime, level, targetGain);
        return true;
      case 'hat':
        this._playHat(startTime, level, targetGain);
        return true;
      case 'chiptuneKick':
        this._playChiptuneKick(startTime, level, targetGain);
        return true;
      case 'chiptuneSnare':
        this._playChiptuneSnare(startTime, level, targetGain);
        return true;
      case 'chiptuneHat':
        this._playChiptuneHat(startTime, level, targetGain);
        return true;
      case 'crash':
        this._playCrash(startTime, durationSec, level, targetGain);
        return true;
      case 'openHat':
        this._playOpenHat(startTime, level, targetGain);
        return true;
      case 'clap':
        this._playClap(startTime, level, targetGain);
        return true;
      case 'rimshot':
        this._playRimshot(startTime, level, targetGain);
        return true;
      case 'shaker':
        this._playShaker(startTime, level, targetGain);
        return true;
      case 'subDrop':
        this._playSubDrop(startTime, durationSec, level, targetGain);
        return true;
      case 'riser':
        this._playRiser(startTime, durationSec, level, targetGain);
        return true;
      case 'impact':
        this._playImpact(startTime, durationSec, level, targetGain);
        return true;
      case 'gong':
        this._playGong(startTime, durationSec, level, targetGain);
        return true;
      default:
        return false;
    }
  }

  // 풍성한 로즈 일렉피아노 (기본음 + 2배음 + 짧은 3배음 타인 어택 + 은은한 패닝 + 리버브)
  _playEpiano(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = null) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const tineOsc = this.ctx.createOscillator();
    const osc2Gain = this.ctx.createGain();
    const tineEnv = this.ctx.createGain();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    osc2Gain.gain.setValueAtTime(0.2, startTime);

    // 로즈 건반 특유의 영롱한 3배음 타인(tine) 어택
    tineOsc.type = 'sine';
    tineOsc.frequency.setValueAtTime(freq * 3, startTime);
    tineEnv.gain.setValueAtTime(0.0001, startTime);
    tineEnv.gain.linearRampToValueAtTime(EPIANO_TINE_GAIN, startTime + 0.004);
    tineEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + EPIANO_TINE_DURATION_SEC);

    const releaseEnd = startTime + durationSec + 0.2;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(level * 0.48, startTime + Math.min(0.28, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    tineOsc.connect(tineEnv);
    tineEnv.connect(env);

    // 별도 패닝이 없으면 음정에 따라 은은한 건반 스테레오 배치 적용
    const resolvedPan = typeof pan === 'number'
      ? pan
      : clampPan(((Math.log2(freq / 440)) / 3) * 0.22);
    this._connectOutput(env, targetGain, REVERB_SEND_EPIANO, resolvedPan);

    osc1.start(startTime);
    osc2.start(startTime);
    tineOsc.start(startTime);
    osc1.stop(releaseEnd + 0.02);
    osc2.stop(releaseEnd + 0.02);
    tineOsc.stop(startTime + EPIANO_TINE_DURATION_SEC + 0.02);
  }

  // 영롱한 콘서트홀 오르골·벨 (기본음 + 2배음 + 3배음 하모닉스 + 맑은 리버브)
  _playBell(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const harm2Gain = this.ctx.createGain();
    const harm3Gain = this.ctx.createGain();
    const env = this.ctx.createGain();

    const endTime = startTime + Math.max(0.38, durationSec + 0.28);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    harm2Gain.gain.setValueAtTime(0.22, startTime);
    harm2Gain.gain.exponentialRampToValueAtTime(0.04, endTime);

    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, startTime);
    harm3Gain.gain.setValueAtTime(0.14, startTime);
    harm3Gain.gain.exponentialRampToValueAtTime(0.01, startTime + Math.min(0.25, durationSec + 0.12));

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc1.connect(env);
    osc2.connect(harm2Gain);
    harm2Gain.connect(env);
    osc3.connect(harm3Gain);
    harm3Gain.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_BELL, pan);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(endTime + 0.02);
    osc2.stop(endTime + 0.02);
    osc3.stop(endTime + 0.02);
  }

  // 중앙에서 단단히 받쳐주는 묵직한 베이스 (triangle 본체 + 1옥타브 아래 sine 서브)
  _playBass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const bodyOsc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    const subGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq, startTime);
    bodyGain.gain.setValueAtTime(0.75, startTime);

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq * 0.5, startTime);
    subGain.gain.setValueAtTime(BASS_SUB_RATIO, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(BASS_FILTER_FREQ, startTime);
    filter.Q.setValueAtTime(0.8, startTime);

    const endTime = startTime + durationSec + 0.09;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(level * 0.68, startTime + durationSec * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bodyOsc.connect(bodyGain);
    subOsc.connect(subGain);
    bodyGain.connect(filter);
    subGain.connect(filter);
    filter.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_BASS, pan);

    bodyOsc.start(startTime);
    subOsc.start(startTime);
    bodyOsc.stop(endTime + 0.02);
    subOsc.stop(endTime + 0.02);
  }

  // 곡별 6종 드럼 키트에 맞춘 킥 드럼 (chiptune, acoustic, trap808, rock, orchestra, edm909)
  _playKick(startTime, level, targetGain = this.musicGain) {
    const kit = this.currentDrumKit || 'edm909';
    if (kit === 'chiptune') {
      this._playChiptuneKick(startTime, level, targetGain);
      return;
    }

    let startFreq = 220;
    let endFreq = 45;
    let pitchDecaySec = 0.095;
    let bodyDurSec = 0.17;
    let bodyGainScale = 1.15;
    let clickStartFreq = 480;
    let clickEndFreq = 95;
    let clickDurSec = KICK_CLICK_DURATION_SEC;
    let clickGainScale = 0.5;
    let reverbSend = 0;

    if (kit === 'acoustic') {
      startFreq = 115;
      endFreq = 48;
      pitchDecaySec = 0.085;
      bodyDurSec = 0.16;
      bodyGainScale = 1.0;
      clickStartFreq = 240;
      clickEndFreq = 80;
      clickDurSec = 0.018;
      clickGainScale = 0.22;
      reverbSend = 0.04;
    } else if (kit === 'trap808') {
      startFreq = 135;
      endFreq = 36;
      pitchDecaySec = 0.12;
      bodyDurSec = 0.36;
      bodyGainScale = 1.18;
      clickStartFreq = 260;
      clickEndFreq = 70;
      clickDurSec = 0.02;
      clickGainScale = 0.28;
    } else if (kit === 'rock') {
      startFreq = 150;
      endFreq = 44;
      pitchDecaySec = 0.1;
      bodyDurSec = 0.2;
      bodyGainScale = 1.16;
      clickStartFreq = 380;
      clickEndFreq = 95;
      clickDurSec = 0.024;
      clickGainScale = 0.46;
      reverbSend = 0.06;
    } else if (kit === 'orchestra') {
      startFreq = 100;
      endFreq = 38;
      pitchDecaySec = 0.14;
      bodyDurSec = 0.32;
      bodyGainScale = 1.08;
      clickStartFreq = 190;
      clickEndFreq = 60;
      clickDurSec = 0.028;
      clickGainScale = 0.18;
      reverbSend = 0.24;
    }

    const bodyOsc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(startFreq, startTime);
    bodyOsc.frequency.exponentialRampToValueAtTime(endFreq, startTime + pitchDecaySec);

    bodyEnv.gain.setValueAtTime(0.0001, startTime);
    bodyEnv.gain.linearRampToValueAtTime(level * bodyGainScale, startTime + 0.003);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + bodyDurSec);

    bodyOsc.connect(bodyEnv);
    if (reverbSend > 0) {
      this._connectOutput(bodyEnv, targetGain, reverbSend, 0);
    } else {
      bodyEnv.connect(targetGain);
    }

    bodyOsc.start(startTime);
    bodyOsc.stop(startTime + bodyDurSec + 0.02);

    // 펀치감 또는 말렛 어택을 살리는 짧은 트라이앵글 클릭 성분
    const clickOsc = this.ctx.createOscillator();
    const clickEnv = this.ctx.createGain();

    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(clickStartFreq, startTime);
    clickOsc.frequency.exponentialRampToValueAtTime(clickEndFreq, startTime + clickDurSec);

    clickEnv.gain.setValueAtTime(level * clickGainScale, startTime);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + clickDurSec);

    clickOsc.connect(clickEnv);
    if (reverbSend > 0) {
      this._connectOutput(clickEnv, targetGain, reverbSend * 0.5, 0);
    } else {
      clickEnv.connect(targetGain);
    }

    clickOsc.start(startTime);
    clickOsc.stop(startTime + clickDurSec + 0.01);
  }

  // 곡별 6종 드럼 키트에 맞춘 스네어 드럼
  _playSnare(startTime, level, targetGain = this.musicGain) {
    const kit = this.currentDrumKit || 'edm909';
    if (kit === 'chiptune') {
      this._playChiptuneSnare(startTime, level, targetGain);
      return;
    }

    let noiseFreq = 2400;
    let noiseQ = 0.95;
    let noiseDurSec = 0.13;
    let noiseGainScale = 0.82;
    let bodyStartFreq = 220;
    let bodyEndFreq = 115;
    let bodyDecaySec = 0.065;
    let bodyDurSec = 0.085;
    let bodyGainScale = 0.54;
    let reverbSend = REVERB_SEND_SNARE;
    let hasTrapClapLayer = false;

    if (kit === 'acoustic') {
      noiseFreq = 3200;
      noiseQ = 0.8;
      noiseDurSec = 0.15;
      noiseGainScale = 0.62;
      bodyStartFreq = 185;
      bodyEndFreq = 120;
      bodyDecaySec = 0.06;
      bodyDurSec = 0.08;
      bodyGainScale = 0.44;
      reverbSend = 0.14;
    } else if (kit === 'trap808') {
      noiseFreq = 1850;
      noiseQ = 1.3;
      noiseDurSec = 0.105;
      noiseGainScale = 0.72;
      bodyStartFreq = 290;
      bodyEndFreq = 160;
      bodyDecaySec = 0.032;
      bodyDurSec = 0.048;
      bodyGainScale = 0.52;
      reverbSend = 0.16;
      hasTrapClapLayer = true;
    } else if (kit === 'rock') {
      noiseFreq = 1700;
      noiseQ = 0.7;
      noiseDurSec = 0.18;
      noiseGainScale = 0.88;
      bodyStartFreq = 190;
      bodyEndFreq = 105;
      bodyDecaySec = 0.075;
      bodyDurSec = 0.11;
      bodyGainScale = 0.66;
      reverbSend = 0.24;
    } else if (kit === 'orchestra') {
      noiseFreq = 2600;
      noiseQ = 1.1;
      noiseDurSec = 0.11;
      noiseGainScale = 0.72;
      bodyStartFreq = 240;
      bodyEndFreq = 145;
      bodyDecaySec = 0.045;
      bodyDurSec = 0.062;
      bodyGainScale = 0.56;
      reverbSend = 0.22;
    }

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    // 스네어 와이어 노이즈 성분
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      noise.buffer = this.noiseBuffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(noiseFreq, startTime);
      filter.Q.setValueAtTime(noiseQ, startTime);

      env.gain.setValueAtTime(level * noiseGainScale, startTime);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + noiseDurSec);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);

      noise.start(startTime);
      noise.stop(startTime + noiseDurSec + 0.01);

      // 트랩 808 키트용 타이트한 림+클랩 레이어
      if (hasTrapClapLayer) {
        const clapNoise = this.ctx.createBufferSource();
        const clapFilter = this.ctx.createBiquadFilter();
        const clapEnv = this.ctx.createGain();
        const clapStart = startTime + 0.01;

        clapNoise.buffer = this.noiseBuffer;
        clapFilter.type = 'bandpass';
        clapFilter.frequency.setValueAtTime(1500, clapStart);
        clapFilter.Q.setValueAtTime(1.5, clapStart);

        clapEnv.gain.setValueAtTime(level * 0.58, clapStart);
        clapEnv.gain.exponentialRampToValueAtTime(0.0001, clapStart + 0.075);

        clapNoise.connect(clapFilter);
        clapFilter.connect(clapEnv);
        clapEnv.connect(bus);

        clapNoise.start(clapStart);
        clapNoise.stop(clapStart + 0.085);
      }
    }

    // 스네어 바디 성분
    const osc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bodyStartFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(bodyEndFreq, startTime + bodyDecaySec);

    bodyEnv.gain.setValueAtTime(level * bodyGainScale, startTime);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + bodyDurSec);

    osc.connect(bodyEnv);
    bodyEnv.connect(bus);

    this._connectOutput(bus, targetGain, reverbSend, 0);

    osc.start(startTime);
    osc.stop(startTime + bodyDurSec + 0.012);
  }

  // 곡별 6종 드럼 키트에 맞춘 클로즈드 하이햇
  _playHat(startTime, level, targetGain = this.musicGain) {
    const kit = this.currentDrumKit || 'edm909';
    if (kit === 'chiptune') {
      this._playChiptuneHat(startTime, level, targetGain);
      return;
    }
    if (!this.noiseBuffer) {
      return;
    }

    let filterFreq = 8500;
    let durSec = 0.044;
    let gainScale = 1.0;
    let reverbSend = 0.05;

    if (kit === 'acoustic') {
      filterFreq = 5800;
      durSec = 0.062;
      gainScale = 0.82;
      reverbSend = 0.08;
    } else if (kit === 'trap808') {
      filterFreq = 9200;
      durSec = 0.028;
      gainScale = 0.9;
      reverbSend = 0.03;
    } else if (kit === 'rock') {
      filterFreq = 6200;
      durSec = 0.058;
      gainScale = 0.95;
      reverbSend = 0.07;
    } else if (kit === 'orchestra') {
      filterFreq = 6500;
      durSec = 0.068;
      gainScale = 0.72;
      reverbSend = 0.14;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    env.gain.setValueAtTime(level * gainScale, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, reverbSend, HAT_PAN_POSITION);

    noise.start(startTime);
    noise.stop(startTime + durSec + 0.008);
  }

  // 웅장한 스테레오 오케스트라 스트링 패드
  _playStrings(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawLeft = this.ctx.createOscillator();
    const sawRight = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();

    const sawLeftGain = this.ctx.createGain();
    const sawRightGain = this.ctx.createGain();
    const subGain = this.ctx.createGain();
    const panLeft = this._createPanner(clampPan(-STRINGS_PAN_SPREAD + pan * 0.5));
    const panRight = this._createPanner(clampPan(STRINGS_PAN_SPREAD + pan * 0.5));
    const panCenter = this._createPanner(clampPan(pan * 0.5));
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sawLeft.type = 'sawtooth';
    sawLeft.frequency.setValueAtTime(freq / Math.sqrt(STRINGS_DETUNE_RATIO), startTime);
    sawRight.type = 'sawtooth';
    sawRight.frequency.setValueAtTime(freq * Math.sqrt(STRINGS_DETUNE_RATIO), startTime);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 0.5, startTime);

    sawLeftGain.gain.setValueAtTime(0.28, startTime);
    sawRightGain.gain.setValueAtTime(0.28, startTime);
    subGain.gain.setValueAtTime(0.36, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(STRINGS_FILTER_FREQ, startTime);
    filter.Q.setValueAtTime(0.7, startTime);

    const isKeyOrShort = targetGain === this.sfxGain || durationSec < 0.45;
    const attackSec = isKeyOrShort
      ? Math.max(0.015, Math.min(STRINGS_KEY_MAX_ATTACK_SEC, durationSec * 0.3))
      : STRINGS_BGM_ATTACK_SEC;
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + STRINGS_RELEASE_SEC;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.86, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    sawLeft.connect(sawLeftGain);
    sawRight.connect(sawRightGain);
    sub.connect(subGain);

    if (panLeft && panRight && panCenter) {
      sawLeftGain.connect(panLeft);
      sawRightGain.connect(panRight);
      subGain.connect(panCenter);
      panLeft.connect(filter);
      panRight.connect(filter);
      panCenter.connect(filter);
    } else {
      sawLeftGain.connect(filter);
      sawRightGain.connect(filter);
      subGain.connect(filter);
    }

    filter.connect(env);
    this._connectOutput(env, targetGain, REVERB_SEND_STRINGS, 0);

    sawLeft.start(startTime);
    sawRight.start(startTime);
    sub.start(startTime);
    sawLeft.stop(releaseEnd + 0.02);
    sawRight.stop(releaseEnd + 0.02);
    sub.stop(releaseEnd + 0.02);
  }

  // 탄력 있고 풍성한 가야금·하프 플럭 (triangle + sawtooth + 2배음 + 노이즈 어택 + 필터 스윕)
  _playPluck(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const bodyOsc = this.ctx.createOscillator();
    const sawOsc = this.ctx.createOscillator();
    const overtoneOsc = this.ctx.createOscillator();
    const sawGain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq, startTime);

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq * 1.0015, startTime);
    sawGain.gain.setValueAtTime(0.2, startTime);

    overtoneOsc.type = 'sine';
    overtoneOsc.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.setValueAtTime(0.3, startTime);

    // 어택 순간 밝게 열렸다가 부드럽게 닫히는 필터 스윕
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(1.15, startTime);
    filter.frequency.setValueAtTime(PLUCK_FILTER_START_FREQ, startTime);
    filter.frequency.exponentialRampToValueAtTime(
      PLUCK_FILTER_END_FREQ,
      startTime + PLUCK_FILTER_DECAY_SEC
    );

    const endTime = startTime + Math.max(0.34, durationSec + 0.2);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.005);
    env.gain.exponentialRampToValueAtTime(level * 0.36, startTime + Math.min(0.16, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bodyOsc.connect(filter);
    sawOsc.connect(sawGain);
    sawGain.connect(filter);
    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_PLUCK, pan);

    bodyOsc.start(startTime);
    sawOsc.start(startTime);
    overtoneOsc.start(startTime);
    bodyOsc.stop(endTime + 0.02);
    sawOsc.stop(endTime + 0.02);
    overtoneOsc.stop(endTime + 0.02);

    // 현을 뜯는 순간의 짧은 노이즈 어택 틱
    if (this.noiseBuffer) {
      const tickNoise = this.ctx.createBufferSource();
      const tickFilter = this.ctx.createBiquadFilter();
      const tickEnv = this.ctx.createGain();

      tickNoise.buffer = this.noiseBuffer;
      tickFilter.type = 'bandpass';
      tickFilter.frequency.setValueAtTime(2600, startTime);
      tickFilter.Q.setValueAtTime(1.2, startTime);

      tickEnv.gain.setValueAtTime(level * 0.24, startTime);
      tickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + PLUCK_TICK_DURATION_SEC);

      tickNoise.connect(tickFilter);
      tickFilter.connect(tickEnv);
      this._connectOutput(tickEnv, targetGain, REVERB_SEND_PLUCK * 0.6, pan);

      tickNoise.start(startTime);
      tickNoise.stop(startTime + PLUCK_TICK_DURATION_SEC + 0.01);
    }
  }

  // 두툼하고 존재감 넘치는 메인 신스 리드 (디튠 sawtooth 2개 + 1옥타브 아래 square 서브 + 필터 엔벨로프)
  _playLead(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const saw1 = this.ctx.createOscillator();
    const saw2 = this.ctx.createOscillator();
    const subSquare = this.ctx.createOscillator();
    const saw1Gain = this.ctx.createGain();
    const saw2Gain = this.ctx.createGain();
    const subGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    saw1.type = 'sawtooth';
    saw1.frequency.setValueAtTime(freq / Math.sqrt(LEAD_DETUNE_RATIO), startTime);
    saw2.type = 'sawtooth';
    saw2.frequency.setValueAtTime(freq * Math.sqrt(LEAD_DETUNE_RATIO), startTime);
    subSquare.type = 'square';
    subSquare.frequency.setValueAtTime(freq * 0.5, startTime);

    saw1Gain.gain.setValueAtTime(0.42, startTime);
    saw2Gain.gain.setValueAtTime(0.42, startTime);
    subGain.gain.setValueAtTime(0.18, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(LEAD_FILTER_Q, startTime);
    filter.frequency.setValueAtTime(LEAD_FILTER_START_FREQ, startTime);
    filter.frequency.exponentialRampToValueAtTime(
      LEAD_FILTER_END_FREQ,
      startTime + Math.min(LEAD_FILTER_DECAY_SEC, durationSec)
    );

    const attackEnd = startTime + LEAD_ATTACK_SEC;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + LEAD_RELEASE_SEC;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.8, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    saw1.connect(saw1Gain);
    saw2.connect(saw2Gain);
    subSquare.connect(subGain);
    saw1Gain.connect(filter);
    saw2Gain.connect(filter);
    subGain.connect(filter);
    filter.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_LEAD, pan);

    saw1.start(startTime);
    saw2.start(startTime);
    subSquare.start(startTime);
    saw1.stop(releaseEnd + 0.02);
    saw2.stop(releaseEnd + 0.02);
    subSquare.stop(releaseEnd + 0.02);
  }

  // 선명하고 서정적인 솔로 바이올린 (디튠 sawtooth 2개 + 바디 공명·로우패스 필터 + 비브라토 LFO)
  _playViolin(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const mainOsc = this.ctx.createOscillator();
    const detuneOsc = this.ctx.createOscillator();
    const mainGain = this.ctx.createGain();
    const detuneGain = this.ctx.createGain();
    const bodyFilter = this.ctx.createBiquadFilter();
    const lpFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    // 활로 켜는 듯한 자연스러운 비브라토 LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    mainOsc.type = 'sawtooth';
    mainOsc.frequency.setValueAtTime(freq, startTime);
    mainGain.gain.setValueAtTime(0.62, startTime);

    detuneOsc.type = 'sawtooth';
    detuneOsc.frequency.setValueAtTime(freq * VIOLIN_DETUNE_RATIO, startTime);
    detuneGain.gain.setValueAtTime(VIOLIN_DETUNE_GAIN, startTime);

    const attackSec = Math.max(0.012, Math.min(VIOLIN_MAX_ATTACK_SEC, durationSec * 0.22));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + VIOLIN_RELEASE_SEC;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(VIOLIN_VIBRATO_RATE_HZ, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * VIOLIN_VIBRATO_DEPTH_RATIO, attackEnd);
    lfo.connect(lfoGain);
    lfoGain.connect(mainOsc.frequency);
    lfoGain.connect(detuneOsc.frequency);

    // 따뜻한 바디 공명 + 부드러운 고역 정리 필터
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.setValueAtTime(VIOLIN_BODY_PEAK_FREQ, startTime);
    bodyFilter.Q.setValueAtTime(1.0, startTime);
    bodyFilter.gain.setValueAtTime(VIOLIN_BODY_PEAK_GAIN_DB, startTime);

    lpFilter.type = 'lowpass';
    lpFilter.frequency.setValueAtTime(VIOLIN_LP_FREQ, startTime);
    lpFilter.Q.setValueAtTime(VIOLIN_LP_Q, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.88, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    mainOsc.connect(mainGain);
    detuneOsc.connect(detuneGain);
    mainGain.connect(bodyFilter);
    detuneGain.connect(bodyFilter);
    bodyFilter.connect(lpFilter);
    lpFilter.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_VIOLIN, pan);

    mainOsc.start(startTime);
    detuneOsc.start(startTime);
    lfo.start(startTime);
    mainOsc.stop(releaseEnd + 0.02);
    detuneOsc.stop(releaseEnd + 0.02);
    lfo.stop(releaseEnd + 0.02);
  }

  // 맑고 숨결이 느껴지는 플루트·피리 (sine 기본음 + triangle 2배음 + 숨결 노이즈 + 부드러운 비브라토)
  _playFlute(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const mainOsc = this.ctx.createOscillator();
    const harmOsc = this.ctx.createOscillator();
    const harmGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    mainOsc.type = 'sine';
    mainOsc.frequency.setValueAtTime(freq, startTime);

    harmOsc.type = 'triangle';
    harmOsc.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(FLUTE_HARM2_GAIN, startTime);

    const attackSec = Math.max(0.01, Math.min(FLUTE_MAX_ATTACK_SEC, durationSec * 0.2));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + FLUTE_RELEASE_SEC;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(FLUTE_VIBRATO_RATE_HZ, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * FLUTE_VIBRATO_DEPTH_RATIO, attackEnd);
    lfo.connect(lfoGain);
    lfoGain.connect(mainOsc.frequency);
    lfoGain.connect(harmOsc.frequency);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.85, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    mainOsc.connect(env);
    harmOsc.connect(harmGain);
    harmGain.connect(env);

    this._connectOutput(env, targetGain, REVERB_SEND_FLUTE, pan);

    mainOsc.start(startTime);
    harmOsc.start(startTime);
    lfo.start(startTime);
    mainOsc.stop(releaseEnd + 0.02);
    harmOsc.stop(releaseEnd + 0.02);
    lfo.stop(releaseEnd + 0.02);

    // 어택 구간에 은은하게 섞이는 플루트 숨결 노이즈
    if (this.noiseBuffer) {
      const breathNoise = this.ctx.createBufferSource();
      const breathFilter = this.ctx.createBiquadFilter();
      const breathEnv = this.ctx.createGain();

      breathNoise.buffer = this.noiseBuffer;
      breathFilter.type = 'bandpass';
      const breathFreq = Math.min(freq * 2.0, this.ctx.sampleRate * 0.45);
      breathFilter.frequency.setValueAtTime(breathFreq, startTime);
      breathFilter.Q.setValueAtTime(FLUTE_BREATH_Q, startTime);

      const breathPeakTime = startTime + attackSec * 0.8;
      const breathEndTime = Math.max(
        breathPeakTime + 0.03,
        startTime + Math.min(durationSec * 0.7, attackSec + 0.14)
      );
      breathEnv.gain.setValueAtTime(0.0001, startTime);
      breathEnv.gain.linearRampToValueAtTime(level * FLUTE_BREATH_GAIN_RATIO, breathPeakTime);
      breathEnv.gain.exponentialRampToValueAtTime(0.0001, breathEndTime);

      breathNoise.connect(breathFilter);
      breathFilter.connect(breathEnv);
      this._connectOutput(breathEnv, targetGain, REVERB_SEND_FLUTE * 0.6, pan);

      breathNoise.start(startTime);
      breathNoise.stop(breathEndTime + 0.01);
    }
  }

  // 가슴 울리는 웅장한 오케스트라 팀파니 및 대북 타격음
  _playDrum(freq, startTime, durationSec, level, targetGain = this.musicGain) {
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    const bodySine = this.ctx.createOscillator();
    const bodyTri = this.ctx.createOscillator();
    const sineGain = this.ctx.createGain();
    const triGain = this.ctx.createGain();
    const bodyEnv = this.ctx.createGain();

    bodySine.type = 'sine';
    bodyTri.type = 'triangle';

    if (freq) {
      // 음정이 주어진 경우 팀파니처럼 살짝 높은 어택에서 지정 음정으로 안정화
      bodySine.frequency.setValueAtTime(freq * 1.24, startTime);
      bodySine.frequency.exponentialRampToValueAtTime(freq, startTime + 0.05);
      bodyTri.frequency.setValueAtTime(freq * 1.24, startTime);
      bodyTri.frequency.exponentialRampToValueAtTime(freq, startTime + 0.05);
    } else {
      bodySine.frequency.setValueAtTime(DRUM_DEFAULT_START_FREQ, startTime);
      bodySine.frequency.exponentialRampToValueAtTime(DRUM_DEFAULT_END_FREQ, startTime + 0.14);
      bodyTri.frequency.setValueAtTime(DRUM_DEFAULT_START_FREQ, startTime);
      bodyTri.frequency.exponentialRampToValueAtTime(DRUM_DEFAULT_END_FREQ, startTime + 0.14);
    }

    sineGain.gain.setValueAtTime(0.78, startTime);
    triGain.gain.setValueAtTime(0.28, startTime);

    const endTime = startTime + Math.max(DRUM_DECAY_SEC, durationSec);
    bodyEnv.gain.setValueAtTime(0.0001, startTime);
    bodyEnv.gain.linearRampToValueAtTime(level * 1.08, startTime + 0.007);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bodySine.connect(sineGain);
    bodyTri.connect(triGain);
    sineGain.connect(bodyEnv);
    triGain.connect(bodyEnv);
    bodyEnv.connect(bus);

    bodySine.start(startTime);
    bodyTri.start(startTime);
    bodySine.stop(endTime + 0.02);
    bodyTri.stop(endTime + 0.02);

    // 북채 타격감용 저역 필터드 노이즈 어택
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const noiseEnv = this.ctx.createGain();

      noise.buffer = this.noiseBuffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, startTime);
      filter.frequency.exponentialRampToValueAtTime(300, startTime + DRUM_NOISE_DURATION_SEC);

      noiseEnv.gain.setValueAtTime(level * 0.5, startTime);
      noiseEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + DRUM_NOISE_DURATION_SEC);

      noise.connect(filter);
      filter.connect(noiseEnv);
      noiseEnv.connect(bus);

      noise.start(startTime);
      noise.stop(startTime + DRUM_NOISE_DURATION_SEC + 0.01);
    }

    this._connectOutput(bus, targetGain, REVERB_SEND_DRUM, 0);
  }

  // 소프트 클리핑 디스토션 커브를 1회 생성해 캐싱한다 (록 기타용)
  _getDistortionCurve() {
    if (this._distortionCurve) {
      return this._distortionCurve;
    }
    const samples = 512;
    const curve = new Float32Array(samples);
    const drive = 3.2;
    for (let i = 0; i < samples; i += 1) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive);
    }
    this._distortionCurve = curve;
    return curve;
  }

  // 동양 현악기 코토 (날카로운 고역 배음 + 빠른 감쇠 플럭)
  _playKoto(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const bodyOsc = this.ctx.createOscillator();
    const brightOsc = this.ctx.createOscillator();
    const harmOsc = this.ctx.createOscillator();
    const brightGain = this.ctx.createGain();
    const harmGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(freq, startTime);

    brightOsc.type = 'sawtooth';
    brightOsc.frequency.setValueAtTime(freq * 1.001, startTime);
    brightGain.gain.setValueAtTime(0.36, startTime);

    harmOsc.type = 'sine';
    harmOsc.frequency.setValueAtTime(freq * 3, startTime);
    harmGain.gain.setValueAtTime(0.24, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(2.0, startTime);
    filter.frequency.setValueAtTime(Math.min(5400, this.ctx.sampleRate * 0.45), startTime);
    filter.frequency.exponentialRampToValueAtTime(1100, startTime + 0.14);

    const endTime = startTime + Math.min(0.45, Math.max(0.22, durationSec + 0.12));
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.003);
    env.gain.exponentialRampToValueAtTime(level * 0.25, startTime + 0.1);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bodyOsc.connect(filter);
    brightOsc.connect(brightGain);
    brightGain.connect(filter);
    harmOsc.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);

    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.koto, pan);

    bodyOsc.start(startTime);
    brightOsc.start(startTime);
    harmOsc.start(startTime);
    bodyOsc.stop(endTime + 0.02);
    brightOsc.stop(endTime + 0.02);
    harmOsc.stop(endTime + 0.02);

    // 손톱(츠메)으로 현을 튕기는 날카로운 고역 틱
    if (this.noiseBuffer) {
      const tick = this.ctx.createBufferSource();
      const tickFilter = this.ctx.createBiquadFilter();
      const tickEnv = this.ctx.createGain();

      tick.buffer = this.noiseBuffer;
      tickFilter.type = 'bandpass';
      tickFilter.frequency.setValueAtTime(3800, startTime);
      tickFilter.Q.setValueAtTime(1.6, startTime);

      tickEnv.gain.setValueAtTime(level * 0.34, startTime);
      tickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.018);

      tick.connect(tickFilter);
      tickFilter.connect(tickEnv);
      this._connectOutput(tickEnv, targetGain, SAMPLE_REVERB_SEND.koto * 0.5, pan);

      tick.start(startTime);
      tick.stop(startTime + 0.025);
    }
  }

  // 샤쿠하치·대금 목관 (숨결 노이즈 비중을 높이고 약간 어두운 대나무 목관 음색)
  _playShakuhachi(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const mainOsc = this.ctx.createOscillator();
    const harmOsc = this.ctx.createOscillator();
    const harmGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    mainOsc.type = 'sine';
    mainOsc.frequency.setValueAtTime(freq * 0.985, startTime);
    mainOsc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.055);

    harmOsc.type = 'triangle';
    harmOsc.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(0.11, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1950, startTime);
    filter.Q.setValueAtTime(0.9, startTime);

    const attackSec = Math.max(0.02, Math.min(0.085, durationSec * 0.25));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.22;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.6, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.006, attackEnd);
    lfo.connect(lfoGain);
    lfoGain.connect(mainOsc.frequency);
    lfoGain.connect(harmOsc.frequency);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.92, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.8, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    mainOsc.connect(filter);
    harmOsc.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.shakuhachi, pan);

    mainOsc.start(startTime);
    harmOsc.start(startTime);
    lfo.start(startTime);
    mainOsc.stop(releaseEnd + 0.02);
    harmOsc.stop(releaseEnd + 0.02);
    lfo.stop(releaseEnd + 0.02);

    // 대나무 관을 스치는 짙은 숨결 노이즈
    if (this.noiseBuffer) {
      const breath = this.ctx.createBufferSource();
      const breathFilter = this.ctx.createBiquadFilter();
      const breathEnv = this.ctx.createGain();

      breath.buffer = this.noiseBuffer;
      breath.loop = true;
      breathFilter.type = 'bandpass';
      breathFilter.frequency.setValueAtTime(Math.min(freq * 1.6, this.ctx.sampleRate * 0.45), startTime);
      breathFilter.Q.setValueAtTime(2.6, startTime);

      breathEnv.gain.setValueAtTime(0.0001, startTime);
      breathEnv.gain.linearRampToValueAtTime(level * 0.24, attackEnd);
      breathEnv.gain.exponentialRampToValueAtTime(level * 0.08, sustainEnd);
      breathEnv.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

      breath.connect(breathFilter);
      breathFilter.connect(breathEnv);
      this._connectOutput(breathEnv, targetGain, SAMPLE_REVERB_SEND.shakuhachi * 0.8, pan);

      breath.start(startTime);
      breath.stop(releaseEnd + 0.02);
    }
  }

  // 타이코 대북 (저역 110Hz→52Hz 웅장한 북울림 + 가죽 어택 노이즈)
  _playTaiko(freq, startTime, durationSec, level, targetGain = this.musicGain) {
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    const startPitch = freq ? Math.max(80, freq * 1.35) : 110;
    const endPitch = freq ? Math.max(42, freq * 0.65) : 52;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startPitch, startTime);
    osc.frequency.exponentialRampToValueAtTime(endPitch, startTime + 0.16);

    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(startPitch * 0.75, startTime);
    subOsc.frequency.exponentialRampToValueAtTime(endPitch * 0.8, startTime + 0.14);
    subGain.gain.setValueAtTime(0.32, startTime);

    const endTime = startTime + Math.max(0.46, durationSec);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.15, startTime + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc.connect(env);
    subOsc.connect(subGain);
    subGain.connect(env);
    env.connect(bus);

    osc.start(startTime);
    subOsc.start(startTime);
    osc.stop(endTime + 0.02);
    subOsc.stop(endTime + 0.02);

    // 가죽 면을 강하게 두드리는 어택 노이즈
    if (this.noiseBuffer) {
      const skin = this.ctx.createBufferSource();
      const skinFilter = this.ctx.createBiquadFilter();
      const skinEnv = this.ctx.createGain();

      skin.buffer = this.noiseBuffer;
      skinFilter.type = 'bandpass';
      skinFilter.frequency.setValueAtTime(620, startTime);
      skinFilter.Q.setValueAtTime(0.9, startTime);

      skinEnv.gain.setValueAtTime(level * 0.62, startTime);
      skinEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.065);

      skin.connect(skinFilter);
      skinFilter.connect(skinEnv);
      skinEnv.connect(bus);

      skin.start(startTime);
      skin.stop(startTime + 0.075);
    }

    this._connectOutput(bus, targetGain, SAMPLE_REVERB_SEND.taiko, 0);
  }

  // 따뜻한 로즈 일렉피아노 (기존 일렉피아노 기반)
  _playRhodes(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = null) {
    this._playEpiano(freq, startTime, durationSec, level, targetGain, pan);
  }

  // 나일론 기타 (따뜻한 삼각+사인 핑거 플럭 + 로우패스 2200Hz→700Hz)
  _playNylonGuitar(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const triOsc = this.ctx.createOscillator();
    const sineOsc = this.ctx.createOscillator();
    const sineGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);

    sineOsc.type = 'sine';
    sineOsc.frequency.setValueAtTime(freq * 2, startTime);
    sineGain.gain.setValueAtTime(0.22, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(0.9, startTime);
    filter.frequency.setValueAtTime(2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(700, startTime + 0.22);

    const endTime = startTime + Math.max(0.32, durationSec + 0.18);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(level * 0.42, startTime + Math.min(0.18, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    triOsc.connect(filter);
    sineOsc.connect(sineGain);
    sineGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.nylonGuitar, pan);

    triOsc.start(startTime);
    sineOsc.start(startTime);
    triOsc.stop(endTime + 0.02);
    sineOsc.stop(endTime + 0.02);
  }

  // 펑크 클린 기타 (밝고 짧은 쏘우+트라이앵글 컷팅 플럭 + 밴드패스 1800Hz)
  _playFunkGuitar(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawOsc = this.ctx.createOscillator();
    const triOsc = this.ctx.createOscillator();
    const sawGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq, startTime);
    sawGain.gain.setValueAtTime(0.55, startTime);

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, startTime);
    filter.Q.setValueAtTime(1.1, startTime);

    const endTime = startTime + Math.min(0.24, Math.max(0.1, durationSec * 0.7));
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.1, startTime + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    sawOsc.connect(sawGain);
    sawGain.connect(filter);
    triOsc.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.funkGuitar, pan);

    sawOsc.start(startTime);
    triOsc.start(startTime);
    sawOsc.stop(endTime + 0.02);
    triOsc.stop(endTime + 0.02);
  }

  // 록 오버드라이브 기타 (WaveShaperNode 소프트 클리핑 디스토션 쏘우투스 + 캐비닛 로우패스 2800Hz)
  _playRockGuitar(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const saw1 = this.ctx.createOscillator();
    const saw2 = this.ctx.createOscillator();
    const saw2Gain = this.ctx.createGain();
    const shaper = this.ctx.createWaveShaper();
    const cabFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    saw1.type = 'sawtooth';
    saw1.frequency.setValueAtTime(freq, startTime);

    saw2.type = 'sawtooth';
    saw2.frequency.setValueAtTime(freq * 1.003, startTime);
    saw2Gain.gain.setValueAtTime(0.45, startTime);

    shaper.curve = this._getDistortionCurve();
    shaper.oversample = '2x';

    cabFilter.type = 'lowpass';
    cabFilter.frequency.setValueAtTime(2800, startTime);
    cabFilter.Q.setValueAtTime(1.1, startTime);

    const sustainEnd = Math.max(startTime + 0.04, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.16;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.78, startTime + 0.008);
    env.gain.linearRampToValueAtTime(level * 0.62, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    saw1.connect(shaper);
    saw2.connect(saw2Gain);
    saw2Gain.connect(shaper);
    shaper.connect(cabFilter);
    cabFilter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.rockGuitar, pan);

    saw1.start(startTime);
    saw2.start(startTime);
    saw1.stop(releaseEnd + 0.02);
    saw2.stop(releaseEnd + 0.02);
  }

  // 슬랩 베이스 (펀치감 있는 팝 어택 1800Hz 스윕 + 묵직한 베이스)
  _playSlapBass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const bodyOsc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    bodyOsc.type = 'sawtooth';
    bodyOsc.frequency.setValueAtTime(freq, startTime);

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq * 0.5, startTime);
    subGain.gain.setValueAtTime(0.55, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(2.6, startTime);
    filter.frequency.setValueAtTime(1800, startTime);
    filter.frequency.exponentialRampToValueAtTime(360, startTime + 0.09);

    const endTime = startTime + Math.max(0.18, durationSec + 0.06);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.05, startTime + 0.005);
    env.gain.exponentialRampToValueAtTime(level * 0.48, startTime + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    bodyOsc.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.slapBass, pan);

    bodyOsc.start(startTime);
    subOsc.start(startTime);
    bodyOsc.stop(endTime + 0.02);
    subOsc.stop(endTime + 0.02);
  }

  // 어쿠스틱 콘트라베이스 (짧은 나무 울림 사인+삼각파)
  _playAcousticBass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sineOsc = this.ctx.createOscillator();
    const triOsc = this.ctx.createOscillator();
    const triGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sineOsc.type = 'sine';
    sineOsc.frequency.setValueAtTime(freq, startTime);

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);
    triGain.gain.setValueAtTime(0.42, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);
    filter.Q.setValueAtTime(0.9, startTime);

    const endTime = startTime + Math.max(0.24, durationSec + 0.1);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.05, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(level * 0.38, startTime + Math.min(0.18, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    sineOsc.connect(filter);
    triOsc.connect(triGain);
    triGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.acousticBass, pan);

    sineOsc.start(startTime);
    triOsc.start(startTime);
    sineOsc.stop(endTime + 0.02);
    triOsc.stop(endTime + 0.02);
  }

  // 신스 베이스 (쏘우+서브 스퀘어 -> 레조넌트 로우패스 스윕 1800Hz→260Hz, Q=4)
  _playSynthBass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawOsc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq, startTime);

    subOsc.type = 'square';
    subOsc.frequency.setValueAtTime(freq * 0.5, startTime);
    subGain.gain.setValueAtTime(0.35, startTime);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.0, startTime);
    filter.frequency.setValueAtTime(1800, startTime);
    filter.frequency.exponentialRampToValueAtTime(260, startTime + Math.min(0.18, durationSec));

    const endTime = startTime + durationSec + 0.08;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.92, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(level * 0.6, startTime + durationSec * 0.75);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    sawOsc.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.synthBass, pan);

    sawOsc.start(startTime);
    subOsc.start(startTime);
    sawOsc.stop(endTime + 0.02);
    subOsc.stop(endTime + 0.02);
  }

  // 브라스 섹션 / 신스 브라스 (디튠 쏘우투스 3보이스 + 브라스 특유 필터 어택 스웰 600Hz→3400Hz)
  _playBrass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0, isSynth = false) {
    const detunes = isSynth ? [0.994, 1.0, 1.006] : [0.996, 1.0, 1.004];
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    const attackSec = isSynth ? 0.032 : 0.045;
    const attackEnd = startTime + Math.min(attackSec, durationSec * 0.35);
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.16;

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(isSynth ? 1.8 : 1.1, startTime);
    filter.frequency.setValueAtTime(600, startTime);
    filter.frequency.exponentialRampToValueAtTime(3400, attackEnd);
    filter.frequency.exponentialRampToValueAtTime(isSynth ? 2400 : 1900, sustainEnd);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.85, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.72, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    const oscs = detunes.map((ratio) => {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * ratio, startTime);
      oscGain.gain.setValueAtTime(0.32, startTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      return osc;
    });

    filter.connect(env);
    const reverbSend = isSynth ? SAMPLE_REVERB_SEND.synthBrass : SAMPLE_REVERB_SEND.brass;
    this._connectOutput(env, targetGain, reverbSend, pan);

    for (const osc of oscs) {
      osc.start(startTime);
      osc.stop(releaseEnd + 0.02);
    }
  }

  // 알토 색소폰 (쏘우+트라이앵글 + 5.2Hz 비브라토 + 포먼트 피킹 1100Hz)
  _playSax(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawOsc = this.ctx.createOscillator();
    const triOsc = this.ctx.createOscillator();
    const triGain = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const lp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq, startTime);

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);
    triGain.gain.setValueAtTime(0.45, startTime);

    const attackSec = Math.max(0.015, Math.min(0.05, durationSec * 0.2));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.16;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.2, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.007, attackEnd + 0.04);
    lfo.connect(lfoGain);
    lfoGain.connect(sawOsc.frequency);
    lfoGain.connect(triOsc.frequency);

    formant.type = 'peaking';
    formant.frequency.setValueAtTime(1100, startTime);
    formant.Q.setValueAtTime(1.8, startTime);
    formant.gain.setValueAtTime(5.5, startTime);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.85, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.75, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    sawOsc.connect(formant);
    triOsc.connect(triGain);
    triGain.connect(formant);
    formant.connect(lp);
    lp.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.sax, pan);

    sawOsc.start(startTime);
    triOsc.start(startTime);
    lfo.start(startTime);
    sawOsc.stop(releaseEnd + 0.02);
    triOsc.stop(releaseEnd + 0.02);
    lfo.stop(releaseEnd + 0.02);
  }

  // 합창 콰이어 (디튠 쏘우/트라이앵글 + 모음 포먼트 700Hz/1200Hz + 부드러운 어택 0.18초)
  _playChoir(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const saw1 = this.ctx.createOscillator();
    const saw2 = this.ctx.createOscillator();
    const tri = this.ctx.createOscillator();
    const mix = this.ctx.createGain();
    const formant1 = this.ctx.createBiquadFilter();
    const formant2 = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    saw1.type = 'sawtooth';
    saw1.frequency.setValueAtTime(freq * 0.996, startTime);
    saw2.type = 'sawtooth';
    saw2.frequency.setValueAtTime(freq * 1.004, startTime);
    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq, startTime);
    mix.gain.setValueAtTime(0.32, startTime);

    // 모음 '아(Ah)' 포먼트 대역 강조
    formant1.type = 'bandpass';
    formant1.frequency.setValueAtTime(700, startTime);
    formant1.Q.setValueAtTime(2.4, startTime);

    formant2.type = 'peaking';
    formant2.frequency.setValueAtTime(1200, startTime);
    formant2.Q.setValueAtTime(2.0, startTime);
    formant2.gain.setValueAtTime(6.0, startTime);

    const attackSec = Math.min(0.18, Math.max(0.03, durationSec * 0.35));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.36;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.15, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.95, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    saw1.connect(mix);
    saw2.connect(mix);
    tri.connect(mix);
    mix.connect(formant1);
    formant1.connect(formant2);
    formant2.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.choir, pan);

    saw1.start(startTime);
    saw2.start(startTime);
    tri.start(startTime);
    saw1.stop(releaseEnd + 0.02);
    saw2.stop(releaseEnd + 0.02);
    tri.stop(releaseEnd + 0.02);
  }

  // 하프시코드 (날카로운 쏘우+스퀘어 플럭 + 매우 짧은 어택과 찰랑이는 고역)
  _playHarpsichord(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawOsc = this.ctx.createOscillator();
    const sqOsc = this.ctx.createOscillator();
    const sqGain = this.ctx.createGain();
    const hp = this.ctx.createBiquadFilter();
    const lp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq, startTime);

    sqOsc.type = 'square';
    sqOsc.frequency.setValueAtTime(freq * 2, startTime);
    sqGain.gain.setValueAtTime(0.28, startTime);

    hp.type = 'highpass';
    hp.frequency.setValueAtTime(280, startTime);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(6200, this.ctx.sampleRate * 0.45), startTime);
    lp.frequency.exponentialRampToValueAtTime(2200, startTime + Math.max(0.12, durationSec));

    const endTime = startTime + Math.max(0.18, durationSec + 0.12);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.78, startTime + 0.002);
    env.gain.exponentialRampToValueAtTime(level * 0.34, startTime + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    sawOsc.connect(hp);
    sqOsc.connect(sqGain);
    sqGain.connect(hp);
    hp.connect(lp);
    lp.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.harpsichord, pan);

    sawOsc.start(startTime);
    sqOsc.start(startTime);
    sawOsc.stop(endTime + 0.02);
    sqOsc.stop(endTime + 0.02);
  }

  // 비브라폰 (사인+4배음 금속 공명 + 5.8Hz 트레몰로 진폭 변조)
  _playVibraphone(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const mainOsc = this.ctx.createOscillator();
    const metalOsc = this.ctx.createOscillator();
    const metalGain = this.ctx.createGain();
    const tremoloGain = this.ctx.createGain();
    const tremoloLfo = this.ctx.createOscillator();
    const tremoloDepth = this.ctx.createGain();
    const env = this.ctx.createGain();

    mainOsc.type = 'sine';
    mainOsc.frequency.setValueAtTime(freq, startTime);

    metalOsc.type = 'sine';
    metalOsc.frequency.setValueAtTime(freq * 4, startTime);
    metalGain.gain.setValueAtTime(0.18, startTime);
    metalGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.16);

    const endTime = startTime + Math.max(0.55, durationSec + 0.42);
    tremoloGain.gain.setValueAtTime(0.84, startTime);
    tremoloLfo.type = 'sine';
    tremoloLfo.frequency.setValueAtTime(5.8, startTime);
    tremoloDepth.gain.setValueAtTime(0.16, startTime);
    tremoloLfo.connect(tremoloDepth);
    tremoloDepth.connect(tremoloGain.gain);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    mainOsc.connect(tremoloGain);
    metalOsc.connect(metalGain);
    metalGain.connect(tremoloGain);
    tremoloGain.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.vibraphone, pan);

    mainOsc.start(startTime);
    metalOsc.start(startTime);
    tremoloLfo.start(startTime);
    mainOsc.stop(endTime + 0.02);
    metalOsc.stop(startTime + 0.18);
    tremoloLfo.stop(endTime + 0.02);
  }

  // 파이프 오르간 (1/2/3/4배음 드로바 가산 합성 + 플랫 서스테인)
  _playOrgan(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const harmonics = [
      { ratio: 1, gain: 0.46 },
      { ratio: 2, gain: 0.28 },
      { ratio: 3, gain: 0.16 },
      { ratio: 4, gain: 0.1 },
    ];
    const env = this.ctx.createGain();
    const attackEnd = startTime + 0.015;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.24;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.9, attackEnd);
    env.gain.setValueAtTime(level * 0.9, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    const oscs = harmonics.map(({ ratio, gain: hGain }) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, startTime);
      g.gain.setValueAtTime(hGain, startTime);
      osc.connect(g);
      g.connect(env);
      return osc;
    });

    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.organ, pan);

    for (const osc of oscs) {
      osc.start(startTime);
      osc.stop(releaseEnd + 0.02);
    }
  }

  // 프렌치 호른 (따뜻한 쏘우+트라이앵글 로우패스 1200Hz + 0.08초 부드러운 어택)
  _playHorn(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const sawOsc = this.ctx.createOscillator();
    const triOsc = this.ctx.createOscillator();
    const sawGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    sawOsc.type = 'sawtooth';
    sawOsc.frequency.setValueAtTime(freq, startTime);
    sawGain.gain.setValueAtTime(0.55, startTime);

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, startTime);
    filter.Q.setValueAtTime(0.9, startTime);

    const attackSec = Math.min(0.08, Math.max(0.02, durationSec * 0.3));
    const attackEnd = startTime + attackSec;
    const sustainEnd = Math.max(attackEnd + 0.02, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.24;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.95, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.82, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    sawOsc.connect(sawGain);
    sawGain.connect(filter);
    triOsc.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.horn, pan);

    sawOsc.start(startTime);
    triOsc.start(startTime);
    sawOsc.stop(releaseEnd + 0.02);
    triOsc.stop(releaseEnd + 0.02);
  }

  // 피치카토 현악 (매우 짧은 플럭, 감쇠 0.16초)
  _playPizzicato(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const triOsc = this.ctx.createOscillator();
    const sineOsc = this.ctx.createOscillator();
    const sineGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    triOsc.type = 'triangle';
    triOsc.frequency.setValueAtTime(freq, startTime);

    sineOsc.type = 'sine';
    sineOsc.frequency.setValueAtTime(freq * 2, startTime);
    sineGain.gain.setValueAtTime(0.25, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);
    filter.frequency.exponentialRampToValueAtTime(650, startTime + 0.12);

    const endTime = startTime + 0.16;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.05, startTime + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    triOsc.connect(filter);
    sineOsc.connect(sineGain);
    sineGain.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, SAMPLE_REVERB_SEND.pizzicato, pan);

    triOsc.start(startTime);
    sineOsc.start(startTime);
    triOsc.stop(endTime + 0.02);
    sineOsc.stop(endTime + 0.02);
  }

  // 8비트 레트로 스퀘어파 리드 (빠른 미세 피치 어택 + 비브라토, 리버브 거의 없음)
  _playChiptuneLead(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    osc.type = 'square';
    // 8비트 특유의 빠른 미세 피치 어택
    osc.frequency.setValueAtTime(freq * 1.03, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.015);

    const sustainEnd = Math.max(startTime + 0.04, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.045;

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(6.8, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.006, startTime + Math.min(0.08, durationSec * 0.4));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.62, startTime + 0.004);
    env.gain.setValueAtTime(level * 0.56, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    osc.connect(env);
    this._connectOutput(env, targetGain, REVERB_SEND_CHIPTUNE, pan);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(releaseEnd + 0.02);
    lfo.stop(releaseEnd + 0.02);
  }

  // NES 스타일 8비트 삼각파 베이스 (드라이)
  _playChiptuneBass(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const sustainEnd = Math.max(startTime + 0.04, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.03;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.95, startTime + 0.004);
    env.gain.setValueAtTime(level * 0.9, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    osc.connect(env);
    this._connectOutput(env, targetGain, 0, pan);

    osc.start(startTime);
    osc.stop(releaseEnd + 0.02);
  }

  // EDM/유로비트 드롭용 5보이스 디튠 슈퍼소우 (스테레오 스프레드 + 로우패스 스윕 5200Hz→2200Hz + 서브 옥타브)
  _playSupersaw(freq, startTime, durationSec, level, targetGain = this.musicGain, pan = 0) {
    const voices = [
      { detune: -24, panOffset: -0.45, gain: 0.24 },
      { detune: -11, panOffset: -0.22, gain: 0.28 },
      { detune: 0, panOffset: 0, gain: 0.34 },
      { detune: 11, panOffset: 0.22, gain: 0.28 },
      { detune: 24, panOffset: 0.45, gain: 0.24 },
    ];
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    const attackEnd = startTime + 0.01;
    const sustainEnd = Math.max(attackEnd + 0.03, startTime + durationSec);
    const releaseEnd = sustainEnd + 0.2;

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(1.4, startTime);
    filter.frequency.setValueAtTime(Math.min(5200, this.ctx.sampleRate * 0.45), startTime);
    filter.frequency.exponentialRampToValueAtTime(2200, Math.min(sustainEnd, startTime + 0.26));

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.85, attackEnd);
    env.gain.linearRampToValueAtTime(level * 0.72, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    const oscs = [];
    for (const voice of voices) {
      const osc = this.ctx.createOscillator();
      const vGain = this.ctx.createGain();
      const vPan = this._createPanner(clampPan(voice.panOffset + pan * 0.5));
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(voice.detune, startTime);
      vGain.gain.setValueAtTime(voice.gain, startTime);
      osc.connect(vGain);
      if (vPan) {
        vGain.connect(vPan);
        vPan.connect(filter);
      } else {
        vGain.connect(filter);
      }
      oscs.push(osc);
    }

    // 1옥타브 아래 서브 보강
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(freq * 0.5, startTime);
    subGain.gain.setValueAtTime(0.28, startTime);
    subOsc.connect(subGain);
    subGain.connect(filter);
    oscs.push(subOsc);

    filter.connect(env);
    this._connectOutput(env, targetGain, REVERB_SEND_SUPERSAW, 0);

    for (const osc of oscs) {
      osc.start(startTime);
      osc.stop(releaseEnd + 0.02);
    }
  }

  // 8비트 피치 드롭 사인/삼각파 킥
  _playChiptuneKick(startTime, level, targetGain = this.musicGain) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, startTime);
    osc.frequency.exponentialRampToValueAtTime(48, startTime + 0.075);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.05, startTime + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

    osc.connect(env);
    env.connect(targetGain);

    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  // 8비트 짧은 크런치 노이즈 스네어
  _playChiptuneSnare(startTime, level, targetGain = this.musicGain) {
    if (!this.noiseBuffer) {
      return;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.Q.setValueAtTime(0.7, startTime);

    env.gain.setValueAtTime(level * 0.85, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, REVERB_SEND_CHIPTUNE, 0);

    noise.start(startTime);
    noise.stop(startTime + 0.095);
  }

  // 8비트 초단기 하이패스 노이즈 햇 (decaySec 확장 시 오픈 햇으로 활용)
  _playChiptuneHat(startTime, level, targetGain = this.musicGain, decaySec = 0.028) {
    if (!this.noiseBuffer) {
      return;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(8400, startTime);

    env.gain.setValueAtTime(level * 0.72, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, 0, HAT_PAN_POSITION);

    noise.start(startTime);
    noise.stop(startTime + decaySec + 0.007);
  }

  // 화려한 크래시 심벌 (멀티 밴드 노이즈 + 메탈릭 링, 최소 1.4초 감쇠 + 리버브)
  _playCrash(startTime, durationSec, level, targetGain = this.musicGain) {
    const decaySec = Math.max(1.4, durationSec || 1.4);
    const endTime = startTime + decaySec;
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    if (this.noiseBuffer) {
      // 고역 쉬머 노이즈 레이어
      const hpNoise = this.ctx.createBufferSource();
      const hpFilter = this.ctx.createBiquadFilter();
      const hpEnv = this.ctx.createGain();
      hpNoise.buffer = this.noiseBuffer;
      hpNoise.loop = true;
      hpFilter.type = 'highpass';
      hpFilter.frequency.setValueAtTime(5200, startTime);

      hpEnv.gain.setValueAtTime(0.0001, startTime);
      hpEnv.gain.linearRampToValueAtTime(level * 0.72, startTime + 0.008);
      hpEnv.gain.exponentialRampToValueAtTime(0.0001, endTime);

      hpNoise.connect(hpFilter);
      hpFilter.connect(hpEnv);
      hpEnv.connect(bus);
      hpNoise.start(startTime);
      hpNoise.stop(endTime + 0.02);

      // 중역 밴드패스 심벌 바디 레이어
      const bpNoise = this.ctx.createBufferSource();
      const bpFilter = this.ctx.createBiquadFilter();
      const bpEnv = this.ctx.createGain();
      bpNoise.buffer = this.noiseBuffer;
      bpNoise.loop = true;
      bpFilter.type = 'bandpass';
      bpFilter.frequency.setValueAtTime(3200, startTime);
      bpFilter.Q.setValueAtTime(0.8, startTime);

      bpEnv.gain.setValueAtTime(level * 0.42, startTime);
      bpEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec * 0.7);

      bpNoise.connect(bpFilter);
      bpFilter.connect(bpEnv);
      bpEnv.connect(bus);
      bpNoise.start(startTime);
      bpNoise.stop(startTime + decaySec * 0.7 + 0.02);
    }

    // 비정수 배음 메탈릭 링 성분
    const metalFreqs = [3420, 4680, 6190];
    for (const mf of metalFreqs) {
      const osc = this.ctx.createOscillator();
      const mEnv = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(mf, startTime);
      mEnv.gain.setValueAtTime(level * 0.05, startTime);
      mEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec * 0.45);
      osc.connect(mEnv);
      mEnv.connect(bus);
      osc.start(startTime);
      osc.stop(startTime + decaySec * 0.45 + 0.02);
    }

    this._connectOutput(bus, targetGain, REVERB_SEND_CRASH, -0.18);
  }

  // 곡별 6종 드럼 키트에 맞춘 오픈 하이햇
  _playOpenHat(startTime, level, targetGain = this.musicGain) {
    const kit = this.currentDrumKit || 'edm909';
    if (kit === 'chiptune') {
      this._playChiptuneHat(startTime, level * 0.92, targetGain, 0.16);
      return;
    }
    if (!this.noiseBuffer) {
      return;
    }

    let filterFreq = 7600;
    let decaySec = 0.23;
    let gainScale = 0.92;
    let reverbSend = 0.12;

    if (kit === 'acoustic') {
      filterFreq = 5400;
      decaySec = 0.3;
      gainScale = 0.76;
      reverbSend = 0.14;
    } else if (kit === 'trap808') {
      filterFreq = 8800;
      decaySec = 0.19;
      gainScale = 0.82;
      reverbSend = 0.08;
    } else if (kit === 'rock') {
      filterFreq = 5800;
      decaySec = 0.28;
      gainScale = 0.92;
      reverbSend = 0.16;
    } else if (kit === 'orchestra') {
      filterFreq = 6200;
      decaySec = 0.36;
      gainScale = 0.7;
      reverbSend = 0.22;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * gainScale, startTime + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, reverbSend, HAT_PAN_POSITION);

    noise.start(startTime);
    noise.stop(startTime + decaySec + 0.02);
  }

  // 두툼한 3연타 마이크로 딜레이 핸드클랩 (밴드패스 1400Hz 노이즈 3겹 + 테일 + 리버브)
  _playClap(startTime, level, targetGain = this.musicGain) {
    if (!this.noiseBuffer) {
      return;
    }

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    const offsets = [0, 0.011, 0.022];
    offsets.forEach((offset, idx) => {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      const hitStart = startTime + offset;
      const isLast = idx === offsets.length - 1;
      const hitEnd = hitStart + (isLast ? 0.16 : 0.028);

      noise.buffer = this.noiseBuffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, hitStart);
      filter.Q.setValueAtTime(1.1, hitStart);

      env.gain.setValueAtTime(level * (isLast ? 0.85 : 0.65), hitStart);
      env.gain.exponentialRampToValueAtTime(0.0001, hitEnd);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);

      noise.start(hitStart);
      noise.stop(hitEnd + 0.01);
    });

    this._connectOutput(bus, targetGain, REVERB_SEND_CLAP, 0);
  }

  // 경쾌한 우드 림샷/사이드스틱 (밴드패스 1800Hz 짧은 클릭 + 420Hz 바디 35ms)
  _playRimshot(startTime, level, targetGain = this.musicGain) {
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    if (this.noiseBuffer) {
      const click = this.ctx.createBufferSource();
      const clickFilter = this.ctx.createBiquadFilter();
      const clickEnv = this.ctx.createGain();

      click.buffer = this.noiseBuffer;
      clickFilter.type = 'bandpass';
      clickFilter.frequency.setValueAtTime(1800, startTime);
      clickFilter.Q.setValueAtTime(2.2, startTime);

      clickEnv.gain.setValueAtTime(level * 0.8, startTime);
      clickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.022);

      click.connect(clickFilter);
      clickFilter.connect(clickEnv);
      clickEnv.connect(bus);

      click.start(startTime);
      click.stop(startTime + 0.03);
    }

    const bodyOsc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(420, startTime);
    bodyOsc.frequency.exponentialRampToValueAtTime(320, startTime + 0.035);

    bodyEnv.gain.setValueAtTime(level * 0.65, startTime);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.035);

    bodyOsc.connect(bodyEnv);
    bodyEnv.connect(bus);
    this._connectOutput(bus, targetGain, 0.12, -0.1);

    bodyOsc.start(startTime);
    bodyOsc.stop(startTime + 0.045);
  }

  // 부드러운 셰이커 (하이패스 5500Hz 짧은 스웰-감쇠 노이즈 65ms)
  _playShaker(startTime, level, targetGain = this.musicGain) {
    if (!this.noiseBuffer) {
      return;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5500, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 0.58, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.065);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, targetGain, 0.08, -0.16);

    noise.start(startTime);
    noise.stop(startTime + 0.075);
  }

  // 묵직한 808 서브 베이스 드롭 (130Hz→36Hz 지수 피치 드롭)
  _playSubDrop(startTime, durationSec, level, targetGain = this.musicGain) {
    const dropSec = Math.max(0.85, durationSec || 0.85);
    const endTime = startTime + dropSec;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, startTime);
    osc.frequency.exponentialRampToValueAtTime(36, endTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level * 1.15, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc.connect(env);
    this._connectOutput(env, targetGain, 0.04, 0);

    osc.start(startTime);
    osc.stop(endTime + 0.02);
  }

  // 클라이막스 빌드업 라이저 (화이트 노이즈 밴드패스 260Hz→6400Hz + 상승 쏘우투스 180Hz→1100Hz, 끝에서 딱 끊김)
  _playRiser(startTime, durationSec, level, targetGain = this.musicGain) {
    const riseSec = Math.max(0.25, durationSec || 1.5);
    const endTime = startTime + riseSec;
    const cutoffEnd = Math.min(6400, this.ctx.sampleRate * 0.45);
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    // 상승 밴드패스 노이즈 스윕
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      noise.buffer = this.noiseBuffer;
      noise.loop = true;

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.2, startTime);
      filter.frequency.setValueAtTime(260, startTime);
      filter.frequency.exponentialRampToValueAtTime(cutoffEnd, endTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(Math.max(0.001, level * 0.78), endTime - 0.012);
      env.gain.linearRampToValueAtTime(0.0001, endTime);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);

      noise.start(startTime);
      noise.stop(endTime + 0.01);
    }

    // 상승 쏘우투스 신스 스윕
    const saw = this.ctx.createOscillator();
    const sawFilter = this.ctx.createBiquadFilter();
    const sawEnv = this.ctx.createGain();

    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(180, startTime);
    saw.frequency.exponentialRampToValueAtTime(1100, endTime);

    sawFilter.type = 'lowpass';
    sawFilter.frequency.setValueAtTime(520, startTime);
    sawFilter.frequency.exponentialRampToValueAtTime(cutoffEnd, endTime);

    sawEnv.gain.setValueAtTime(0.0001, startTime);
    sawEnv.gain.exponentialRampToValueAtTime(Math.max(0.001, level * 0.45), endTime - 0.012);
    sawEnv.gain.linearRampToValueAtTime(0.0001, endTime);

    saw.connect(sawFilter);
    sawFilter.connect(sawEnv);
    sawEnv.connect(bus);

    this._connectOutput(bus, targetGain, 0.24, 0);

    saw.start(startTime);
    saw.stop(endTime + 0.01);
  }

  // 시네마틱 임팩트 붐 (초저역 95Hz→32Hz 펀치 + 로우패스 노이즈 폭발 + 리버브 0.45)
  _playImpact(startTime, durationSec, level, targetGain = this.musicGain) {
    const tailSec = Math.max(0.95, durationSec || 0.95);
    const endTime = startTime + tailSec;
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    const boomOsc = this.ctx.createOscillator();
    const boomEnv = this.ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(95, startTime);
    boomOsc.frequency.exponentialRampToValueAtTime(32, startTime + 0.32);

    boomEnv.gain.setValueAtTime(0.0001, startTime);
    boomEnv.gain.linearRampToValueAtTime(level * 1.2, startTime + 0.006);
    boomEnv.gain.exponentialRampToValueAtTime(0.0001, endTime);

    boomOsc.connect(boomEnv);
    boomEnv.connect(bus);
    boomOsc.start(startTime);
    boomOsc.stop(endTime + 0.02);

    if (this.noiseBuffer) {
      const blast = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const blastEnv = this.ctx.createGain();

      blast.buffer = this.noiseBuffer;
      blast.loop = true;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, startTime);
      filter.frequency.exponentialRampToValueAtTime(140, endTime);

      blastEnv.gain.setValueAtTime(level * 0.85, startTime);
      blastEnv.gain.exponentialRampToValueAtTime(0.0001, endTime);

      blast.connect(filter);
      filter.connect(blastEnv);
      blastEnv.connect(bus);

      blast.start(startTime);
      blast.stop(endTime + 0.02);
    }

    this._connectOutput(bus, targetGain, REVERB_SEND_IMPACT, 0);
  }

  // 동양 징/꽹과리 공명 (비정수 배음 사인/삼각파 클러스터 + 밴드패스 노이즈 쉬머, 2.2초 긴 감쇠 + 리버브 0.48)
  _playGong(startTime, durationSec, level, targetGain = this.musicGain) {
    const decaySec = Math.max(2.2, durationSec || 2.2);
    const endTime = startTime + decaySec;
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    const partials = [
      { freq: 112, type: 'sine', gain: 0.55 },
      { freq: 171, type: 'triangle', gain: 0.34 },
      { freq: 247, type: 'sine', gain: 0.26 },
      { freq: 369, type: 'triangle', gain: 0.18 },
      { freq: 523, type: 'sine', gain: 0.12 },
    ];

    for (const partial of partials) {
      const osc = this.ctx.createOscillator();
      const pEnv = this.ctx.createGain();
      osc.type = partial.type;
      osc.frequency.setValueAtTime(partial.freq, startTime);
      osc.frequency.exponentialRampToValueAtTime(partial.freq * 0.985, endTime);

      pEnv.gain.setValueAtTime(0.0001, startTime);
      pEnv.gain.linearRampToValueAtTime(level * partial.gain, startTime + 0.014);
      pEnv.gain.exponentialRampToValueAtTime(0.0001, endTime);

      osc.connect(pEnv);
      pEnv.connect(bus);
      osc.start(startTime);
      osc.stop(endTime + 0.02);
    }

    if (this.noiseBuffer) {
      const shimmer = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const sEnv = this.ctx.createGain();

      shimmer.buffer = this.noiseBuffer;
      shimmer.loop = true;

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, startTime);
      filter.Q.setValueAtTime(1.4, startTime);

      sEnv.gain.setValueAtTime(0.0001, startTime);
      sEnv.gain.linearRampToValueAtTime(level * 0.32, startTime + 0.025);
      sEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec * 0.8);

      shimmer.connect(filter);
      filter.connect(sEnv);
      sEnv.connect(bus);

      shimmer.start(startTime);
      shimmer.stop(startTime + decaySec * 0.8 + 0.02);
    }

    this._connectOutput(bus, targetGain, REVERB_SEND_GONG, 0);
  }

  _clearTimers() {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.previewEndTimer !== null) {
      clearTimeout(this.previewEndTimer);
      this.previewEndTimer = null;
    }
  }
}
