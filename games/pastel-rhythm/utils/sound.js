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
const SOUNDFONT_PREPARE_TIMEOUT_MS = 5000;
const DRUM_DEFAULT_NOTE = 'G2';
const SOUNDFONT_ENTRY_REGEX = /["']([A-G]b?\d)["']\s*:\s*["']data:audio\/[^;]+;base64,([^"']+)["']/g;

// 게임 악기명 -> FluidR3_GM 사운드폰트 매핑 (kick/snare/hat은 0ms 펀치감을 위해 Web Audio 합성 유지)
const SOUNDFONT_MAP = {
  epiano: 'acoustic_grand_piano',
  bell: 'celesta',
  strings: 'string_ensemble_1',
  violin: 'violin',
  flute: 'flute',
  pluck: 'orchestral_harp',
  lead: 'lead_2_sawtooth',
  bass: 'electric_bass_finger',
  drum: 'timpani',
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
};

// 키음 연주 시 반주 위로 멜로디가 또렷하게 들리도록 추가 보정
const SAMPLE_KEY_GAIN_BOOST = 1.25;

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
};

const DEFAULT_MASTER_GAIN = 0.95;
const DEFAULT_MUSIC_GAIN = 0.95;
const DEFAULT_SFX_GAIN = 0.95;
const TAP_SFX_GAIN = 0.07;
const TAP_SFX_DURATION_SEC = 0.04;

// 마스터 EQ 및 프로시저럴 스테레오 리버브 상수
const MASTER_LOW_SHELF_FREQ = 110;
const MASTER_LOW_SHELF_GAIN_DB = 3.5;
const MASTER_HIGH_SHELF_FREQ = 4800;
const MASTER_HIGH_SHELF_GAIN_DB = 1.8;
const REVERB_DURATION_SEC = 1.7;
const REVERB_DECAY_POWER = 2.6;
const REVERB_RETURN_GAIN = 0.34;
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
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.reverbBuffer = null;

    this.muted = false;
    this.schedulerTimer = null;
    this.previewEndTimer = null;

    this.currentSong = null;
    this.songStartCtxTime = 0;
    this.paused = false;
    this.pausedSongTime = 0;
    this.isPlaying = false;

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

    const collectNote = (instrument, noteName) => {
      const sfName = SOUNDFONT_MAP[instrument];
      if (!sfName) {
        return;
      }
      const resolvedNote = noteName || (instrument === 'drum' ? DRUM_DEFAULT_NOTE : null);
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
        }
      }
    }

    // 채보 노트 키음에서 실제 사용하는 (악기, 음정) 쌍 수집
    if (Array.isArray(song.notes)) {
      for (const note of song.notes) {
        if (note && note.sound && note.sound.note) {
          const keyInstrument = SOUNDFONT_MAP[note.sound.instrument]
            ? note.sound.instrument
            : 'epiano';
          collectNote(keyInstrument, note.sound.note);
        }
      }
    }

    if (neededBySf.size === 0) {
      return;
    }

    const decodedMap = this._getDecodedMap(ctx);
    const sfEntries = Array.from(neededBySf.entries());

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

    // 네트워크가 느려도 게임 진입이 막히지 않도록 최대 5초 타임아웃 보호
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

  start(song, leadInSec = DEFAULT_LEAD_IN_SEC) {
    this.stop();
    this._ensureContext();

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.currentSong = song;
    this.paused = false;
    this.isPlaying = true;
    this.songStartCtxTime = this.ctx ? this.ctx.currentTime + leadInSec : 0;

    // 신스 반주 이벤트 사전 계산 및 스케줄러 시작
    const bpm = song && song.bpm ? song.bpm : 120;
    const secPerBeat = 60 / bpm;
    const rawEvents = song && song.synthData && Array.isArray(song.synthData.events)
      ? song.synthData.events
      : [];

    this._scheduledEvents = rawEvents
      .map((event) => ({
        timeSec: event.beat * secPerBeat,
        durationSec: Math.max(0.05, (event.duration || 0.5) * secPerBeat),
        note: event.note || null,
        instrument: event.instrument,
        gain: typeof event.gain === 'number' ? event.gain : 0.25,
      }))
      .sort((a, b) => a.timeSec - b.timeSec);

    this._nextEventIndex = 0;
    this._scheduleSynthEvents();
    this.schedulerTimer = setInterval(
      () => this._scheduleSynthEvents(),
      SCHEDULER_INTERVAL_MS
    );
  }

  // 로비 곡 미리 듣기: 반주와 메인 멜로디 키음을 합쳐 완성곡 형태로 일정 시간 재생한다
  startPreview(song, { durationSec = DEFAULT_PREVIEW_DURATION_SEC, onEnded = null } = {}) {
    this.stop();
    this._ensureContext();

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
    const mergedEvents = [];

    // 1. 배경 반주 이벤트 수집
    const rawSynthEvents = song.synthData && Array.isArray(song.synthData.events)
      ? song.synthData.events
      : [];
    for (const event of rawSynthEvents) {
      if (!event || typeof event.beat !== 'number') {
        continue;
      }
      const timeSec = event.beat * secPerBeat;
      if (timeSec < 0 || timeSec >= maxDurationSec) {
        continue;
      }
      mergedEvents.push({
        beat: event.beat,
        timeSec,
        durationSec: Math.max(0.05, (event.duration || 0.5) * secPerBeat),
        note: event.note || null,
        instrument: event.instrument,
        gain: typeof event.gain === 'number' ? event.gain : 0.25,
        isKeySound: false,
      });
    }

    // 2. 채보 노트의 메인 멜로디 키음 이벤트 수집
    const rawNotes = Array.isArray(song.notes) ? song.notes : [];
    for (const note of rawNotes) {
      if (!note || typeof note.beat !== 'number' || !note.sound || !note.sound.note) {
        continue;
      }
      const timeSec = note.beat * secPerBeat;
      if (timeSec < 0 || timeSec >= maxDurationSec) {
        continue;
      }
      const keyDurationSec = Math.max(
        0.28,
        note.sound.durationSec || (note.sound.durationBeat ? note.sound.durationBeat * secPerBeat : 0.45)
      );
      mergedEvents.push({
        beat: note.beat,
        timeSec,
        durationSec: keyDurationSec,
        note: note.sound.note,
        instrument: note.sound.instrument || 'epiano',
        gain: typeof note.sound.gain === 'number' ? note.sound.gain : 0.34,
        isKeySound: true,
      });
    }

    // beat 순으로 정렬하여 하나의 완성곡 타임라인 구성
    this._scheduledEvents = mergedEvents.sort((a, b) => a.beat - b.beat);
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
    const baseFreq = LANE_HIT_FREQS[laneIndex] || LANE_HIT_FREQS[0];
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

    // 노트 키음이 있으면 해당 노트의 메인 멜로디 음정과 음색으로 직접 연주한다
    const keyFreq = keySound && keySound.note ? noteNameToFreq(keySound.note) : null;
    if (keyFreq) {
      const judgeScale = judgementType === 'PERFECT'
        ? 1.0
        : judgementType === 'GREAT'
          ? 0.88
          : 0.72;
      const bpm = this.currentSong && this.currentSong.bpm ? this.currentSong.bpm : 118;
      const durationSec = Math.max(
        0.28,
        keySound.durationSec || (keySound.durationBeat ? keySound.durationBeat * (60 / bpm) : 0.45)
      );
      const level = (typeof keySound.gain === 'number' ? keySound.gain : 0.34) * judgeScale;
      const keyInstrument = SOUNDFONT_MAP[keySound.instrument] ? keySound.instrument : 'epiano';

      // FluidR3_GM 실제 악기 샘플 우선 재생, 미준비·실패 시 내장 신스로 자동 폴백
      const playedSample = this._playSample(
        keyInstrument,
        keySound.note,
        now,
        durationSec,
        level,
        this.sfxGain,
        lanePan,
        true
      );

      if (!playedSample) {
        if (keySound.instrument === 'bell') {
          this._playBell(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else if (keySound.instrument === 'pluck') {
          this._playPluck(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else if (keySound.instrument === 'lead') {
          this._playLead(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else if (keySound.instrument === 'strings') {
          this._playStrings(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else if (keySound.instrument === 'violin') {
          this._playViolin(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else if (keySound.instrument === 'flute') {
          this._playFlute(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        } else {
          this._playEpiano(keyFreq, now, durationSec, level, this.sfxGain, lanePan);
        }
      }

      // 퍼펙트 판정 시 멜로디 음정을 방해하지 않는 은은한 반짝임 어택 추가
      if (judgementType === 'PERFECT') {
        const sparkle = this.ctx.createOscillator();
        const sparkleGain = this.ctx.createGain();
        sparkle.type = 'sine';
        sparkle.frequency.setValueAtTime(keyFreq * 2, now);

        sparkleGain.gain.setValueAtTime(0.001, now);
        sparkleGain.gain.linearRampToValueAtTime(0.05, now + 0.003);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        sparkle.connect(sparkleGain);
        this._connectOutput(sparkleGain, this.sfxGain, 0.18, lanePan);
        sparkle.start(now);
        sparkle.stop(now + 0.05);
      }
      return;
    }

    const level = judgementType === 'PERFECT'
      ? 0.22
      : judgementType === 'GREAT'
        ? 0.17
        : 0.12;
    const pitchScale = judgementType === 'GOOD' ? 0.85 : 1;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = judgementType === 'PERFECT' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(baseFreq * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * pitchScale * 1.12, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    this._connectOutput(gain, this.sfxGain, 0.12, lanePan);
    osc.start(now);
    osc.stop(now + 0.1);

    // 퍼펙트 판정 시 맑은 배음 추가
    if (judgementType === 'PERFECT') {
      const overtone = this.ctx.createOscillator();
      const overtoneGain = this.ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(baseFreq * 1.5, now);

      overtoneGain.gain.setValueAtTime(0.09, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      overtone.connect(overtoneGain);
      this._connectOutput(overtoneGain, this.sfxGain, 0.16, lanePan);
      overtone.start(now);
      overtone.stop(now + 0.09);
    }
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
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.reverbBuffer = null;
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

    // 마스터 게인 앞단에 컴프레서를 연결해 클리핑 없이 묵직한 음압을 확보한다
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-12, now);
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

    this.reverbReturn = this.ctx.createGain();
    this.reverbReturn.gain.value = REVERB_RETURN_GAIN;
    this.reverbReturn.connect(this.lowShelf);

    if (typeof this.ctx.createConvolver === 'function' && this.reverbBuffer) {
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.reverbBuffer;
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbReturn);
    } else {
      this.reverbNode = null;
    }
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

    const resolvedNote = noteName || (instrument === 'drum' ? DRUM_DEFAULT_NOTE : null);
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
    const releaseSec = SAMPLE_RELEASE_SEC[instrument] || 0.3;
    const sustainEnd = startTime + Math.max(0.05, durationSec);
    const releaseEnd = sustainEnd + releaseSec;

    env.gain.setValueAtTime(peakGain, startTime);
    env.gain.setValueAtTime(peakGain, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    let resolvedPan = 0;
    if (typeof pan === 'number') {
      resolvedPan = pan;
    } else if (instrument === 'epiano') {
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

    // FluidR3_GM 실제 악기 샘플 우선 재생 (미준비·오프라인 시 아래 Web Audio 신스로 자동 폴백)
    if (SOUNDFONT_MAP[instrument] && (freq || instrument === 'drum')) {
      const samplePan = instrument === 'epiano' ? null : 0;
      if (
        this._playSample(
          instrument,
          note,
          startTime,
          durationSec,
          gain,
          targetGain,
          samplePan,
          Boolean(isKeySound)
        )
      ) {
        return;
      }
    }

    if (instrument === 'epiano' && freq) {
      this._playEpiano(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'bell' && freq) {
      this._playBell(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'bass' && freq) {
      this._playBass(freq, startTime, durationSec, synthGain);
    } else if (instrument === 'strings' && freq) {
      this._playStrings(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'pluck' && freq) {
      this._playPluck(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'lead' && freq) {
      this._playLead(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'violin' && freq) {
      this._playViolin(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'flute' && freq) {
      this._playFlute(freq, startTime, durationSec, synthGain, targetGain);
    } else if (instrument === 'drum') {
      this._playDrum(freq, startTime, durationSec, synthGain);
    } else if (instrument === 'kick') {
      this._playKick(startTime, synthGain);
    } else if (instrument === 'snare') {
      this._playSnare(startTime, synthGain);
    } else if (instrument === 'hat') {
      this._playHat(startTime, synthGain);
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
  _playBass(freq, startTime, durationSec, level) {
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

    this._connectOutput(env, this.musicGain, REVERB_SEND_BASS, 0);

    bodyOsc.start(startTime);
    subOsc.start(startTime);
    bodyOsc.stop(endTime + 0.02);
    subOsc.stop(endTime + 0.02);
  }

  // 펀치감 있는 킥 드럼 (강한 저음 피치 드롭 + 짧은 클릭 어택, 중앙 드라이)
  _playKick(startTime, level) {
    const bodyOsc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(KICK_START_FREQ, startTime);
    bodyOsc.frequency.exponentialRampToValueAtTime(KICK_END_FREQ, startTime + KICK_PITCH_DECAY_SEC);

    bodyEnv.gain.setValueAtTime(0.0001, startTime);
    bodyEnv.gain.linearRampToValueAtTime(level * 1.12, startTime + 0.003);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.17);

    bodyOsc.connect(bodyEnv);
    bodyEnv.connect(this.musicGain);

    bodyOsc.start(startTime);
    bodyOsc.stop(startTime + 0.19);

    // 펀치감을 살리는 짧은 트라이앵글 클릭 어택
    const clickOsc = this.ctx.createOscillator();
    const clickEnv = this.ctx.createGain();

    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(340, startTime);
    clickOsc.frequency.exponentialRampToValueAtTime(90, startTime + KICK_CLICK_DURATION_SEC);

    clickEnv.gain.setValueAtTime(level * 0.42, startTime);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + KICK_CLICK_DURATION_SEC);

    clickOsc.connect(clickEnv);
    clickEnv.connect(this.musicGain);

    clickOsc.start(startTime);
    clickOsc.stop(startTime + KICK_CLICK_DURATION_SEC + 0.01);
  }

  // 스내피한 밴드패스 노이즈 + 단단한 바디 + 은은한 리버브 스네어
  _playSnare(startTime, level) {
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, startTime);

    // 스내피한 노이즈 성분
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      noise.buffer = this.noiseBuffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2100, startTime);
      filter.Q.setValueAtTime(0.9, startTime);

      env.gain.setValueAtTime(level * 0.78, startTime);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.13);

      noise.connect(filter);
      filter.connect(env);
      env.connect(bus);

      noise.start(startTime);
      noise.stop(startTime + 0.14);
    }

    // 단단한 스네어 바디
    const osc = this.ctx.createOscillator();
    const bodyEnv = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, startTime);
    osc.frequency.exponentialRampToValueAtTime(115, startTime + 0.065);

    bodyEnv.gain.setValueAtTime(level * 0.52, startTime);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);

    osc.connect(bodyEnv);
    bodyEnv.connect(bus);

    this._connectOutput(bus, this.musicGain, REVERB_SEND_SNARE, 0);

    osc.start(startTime);
    osc.stop(startTime + 0.095);
  }

  // 살짝 우측 패닝의 선명한 하이패스 심벌
  _playHat(startTime, level) {
    if (!this.noiseBuffer) {
      return;
    }

    const noise = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    noise.buffer = this.noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7600, startTime);

    env.gain.setValueAtTime(level, startTime);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.048);

    noise.connect(filter);
    filter.connect(env);
    this._connectOutput(env, this.musicGain, 0.05, HAT_PAN_POSITION);

    noise.start(startTime);
    noise.stop(startTime + 0.055);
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
  _playDrum(freq, startTime, durationSec, level) {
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

    this._connectOutput(bus, this.musicGain, REVERB_SEND_DRUM, 0);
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
