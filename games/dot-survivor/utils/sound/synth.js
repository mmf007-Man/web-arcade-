/**
 * 도트 서바이벌 - 파형 도구 (순수 계산 전용)
 *
 * 화면과 AudioContext 없이 Float32Array를 만든다. node에서도 그대로 시험할 수 있다.
 * 난수는 씨앗을 주므로 같은 소리는 언제 만들어도 같다.
 */

export const RATE = 22050;        // 굽는 표본 수(1초). 휴대폰에서 메모리와 굽는 시간을 아낀다
const PEAK_LIMIT = 0.9;
const WINDOW = 0.05;              // 체감 크기를 재는 구간(초)
const FADE_IN = 0.003;
const FADE_OUT = 0.012;
const TAU = Math.PI * 2;

export const midiHz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export const blank = (seconds) => new Float32Array(Math.ceil(seconds * RATE));

// 배음의 [배수, 크기]. 각진 파형도 배음 몇 개로만 만들어 거친 소리가 나지 않게 한다
const SHAPES = {
  sine: [[1, 1]],
  tri: [[1, 1], [3, -0.11], [5, 0.04]],
  square: [[1, 1], [3, 0.33], [5, 0.2], [7, 0.12]],
  saw: [[1, 1], [2, 0.5], [3, 0.33], [4, 0.22], [5, 0.15], [6, 0.1]]
};

/**
 * out에 음 하나를 더한다. from에서 to(Hz)까지 미끄러지고, attack초 동안 커진 뒤 tau초마다 1/e로 줄어든다.
 * vibrato는 [빠르기(Hz), 깊이(비율)]
 */
export function tone(out, {
  from, to = from, start = 0, dur, amp = 1, shape = 'sine', attack = 0.004, tau = dur / 3, release = 0.01, vibrato
}) {
  const first = Math.floor(start * RATE);
  const count = Math.min(out.length - first, Math.floor(dur * RATE));
  const partials = SHAPES[shape];
  const decay = Math.exp(-1 / (tau * RATE));
  let phase = 0;
  let fade = 1;
  let hz = from;
  for (let i = 0; i < count; i++) {
    const t = i / RATE;
    // 높이는 16표본마다만 고쳐 굽는 시간을 줄인다
    if (!(i & 15)) {
      hz = from * (to / from) ** (t / dur);
      if (vibrato) hz *= 1 + vibrato[1] * Math.sin(TAU * vibrato[0] * t);
    }
    phase += (TAU * hz) / RATE;
    const env = Math.min(1, t / attack) * fade * Math.min(1, (dur - t) / release);
    fade *= decay;
    let v = 0;
    for (let p = 0; p < partials.length; p++) {
      if (partials[p][0] * hz < RATE * 0.45) v += partials[p][1] * Math.sin(phase * partials[p][0]);
    }
    out[first + i] += v * env * amp;
  }
  return out;
}

function randomOf(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
}

/** out에 잡음을 더한다. lp~lpEnd(Hz) 아래와 hp(Hz) 위만 남긴다 */
export function noise(out, {
  start = 0, dur, amp = 1, lp = 8000, lpEnd = lp, hp = 0, attack = 0.002, tau = dur / 3, release = 0.01, seed = 1
}) {
  const first = Math.floor(start * RATE);
  const count = Math.min(out.length - first, Math.floor(dur * RATE));
  const random = randomOf(seed);
  const high = hp ? 1 - Math.exp((-TAU * hp) / RATE) : 0;
  let low = 0;
  let floor = 0;
  let k = 0;
  for (let i = 0; i < count; i++) {
    const t = i / RATE;
    if (!(i & 31)) k = 1 - Math.exp((-TAU * lp * (lpEnd / lp) ** (t / dur)) / RATE);
    low += k * (random() - low);
    floor += high * (low - floor);
    const env = Math.min(1, t / attack) * Math.exp(-t / tau) * Math.min(1, (dur - t) / release);
    out[first + i] += (low - floor) * env * amp;
  }
  return out;
}

/** 가장 큰 50ms 구간의 RMS. 짧은 소리의 체감 크기로 쓴다 */
export function loudness(data) {
  const size = Math.min(data.length, Math.floor(WINDOW * RATE));
  let sum = 0;
  let best = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i];
    if (i >= size) sum -= data[i - size] * data[i - size];
    if (sum > best) best = sum;
  }
  return Math.sqrt(best / size);
}

/** 치우침을 빼고, 체감 크기를 level에 맞추고(최대값은 넘지 않게), 양 끝을 0으로 여며 '딱' 소리를 없앤다 */
export function finish(data, level) {
  let mean = 0;
  for (let i = 0; i < data.length; i++) mean += data[i];
  mean /= data.length;
  const head = Math.floor(FADE_IN * RATE);
  const tail = Math.floor(FADE_OUT * RATE);
  for (let i = 0; i < data.length; i++) {
    const fade = Math.min(1, i / head, (data.length - 1 - i) / tail);
    data[i] = (data[i] - mean) * fade;
  }
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  const now = loudness(data);
  if (!now) return data;
  const scale = Math.min(level / now, PEAK_LIMIT / peak);
  for (let i = 0; i < data.length; i++) data[i] *= scale;
  return data;
}
