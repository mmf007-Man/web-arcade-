/**
 * 도트 서바이벌 - 최고 기록과 소리 설정 저장
 *
 * 도달한 웨이브, 가장 오래 버틴 시간(초, 정수), 가장 많은 처치 수를 따로 갱신한다.
 * 웨이브를 적지 않던 때의 기록은 버틴 시간에서 웨이브를 구한다.
 * 저장이 막혀 있어도 이 창이 열려 있는 동안에는 기억한다. (게임을 닫았다 다시 열어도 남는다)
 */

import { waveAt } from '../logic/waves.js';

const BEST_KEY = 'arcade_dot_survivor_best';
// 이보다 큰 값은 깨진 것으로 보고 버린다. 그대로 믿으면 다시는 기록을 깰 수 없다
const LIMITS = { wave: waveAt(24 * 60 * 60), time: 24 * 60 * 60, kills: 10000000 };
const FIELDS = Object.keys(LIMITS);

const memory = { wave: 0, time: 0, kills: 0 };

/** 0 이상 max 이하의 정수로 맞춘다. 숫자가 아니거나 범위를 벗어나면 0 */
function clean(value, max) {
  if (typeof value !== 'number' || !(value >= 0 && value <= max)) return 0;
  return Math.floor(value);
}

function cleanAll(data) {
  const record = {};
  FIELDS.forEach((key) => { record[key] = clean(data[key], LIMITS[key]); });
  if (record.time) record.wave = Math.max(record.wave, waveAt(record.time));
  return record;
}

function readStored() {
  try {
    return cleanAll(JSON.parse(localStorage.getItem(BEST_KEY)) || {});
  } catch (err) {
    return cleanAll({});
  }
}

/** 두 기록에서 항목마다 큰 쪽을 고른다 */
function better(a, b) {
  const record = {};
  FIELDS.forEach((key) => { record[key] = Math.max(a[key], b[key]); });
  return record;
}

/** 지금까지의 최고 기록 { wave, time, kills }. 기록이 없으면 0 */
export function loadBest() {
  Object.assign(memory, better(memory, readStored()));
  return { ...memory };
}

/** 이번 판의 기록으로 최고를 갱신하고, 갱신한 최고 기록을 돌려준다. 여러 번 불러도 된다 */
export function saveBest(run) {
  const best = loadBest();      // 다른 창에서 세운 기록을 덮어쓰지 않도록 먼저 읽는다
  const next = better(best, cleanAll(run));
  if (FIELDS.every((key) => next[key] === best[key])) return best;
  Object.assign(memory, next);
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(next));
  } catch (err) {
    // 저장이 막힌 환경: memory에만 남긴다
  }
  return next;
}

/* ────────────── 소리 설정 ────────────── */

const SOUND_KEY = 'arcade_dot_survivor_sound';
const soundMemory = { effects: true, music: true };

/** { effects, music }. 저장한 것이 없거나 깨졌으면 둘 다 켬. 저장이 막혀 있으면 이 창에서 고른 것을 쓴다 */
export function loadSound() {
  try {
    const data = JSON.parse(localStorage.getItem(SOUND_KEY)) || {};
    Object.keys(soundMemory).forEach((key) => {
      if (typeof data[key] === 'boolean') soundMemory[key] = data[key];
    });
  } catch (err) {
    // 저장이 막힌 환경: soundMemory를 쓴다
  }
  return { ...soundMemory };
}

export function saveSound({ effects, music }) {
  Object.assign(soundMemory, { effects, music });
  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify(soundMemory));
  } catch (err) {
    // 저장이 막힌 환경: soundMemory에만 남긴다
  }
}
