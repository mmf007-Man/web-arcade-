import { TUBE_CAPACITY } from './board.js';

const EMPTY_TUBE_COUNT = 2;
const MAX_GENERATION_ATTEMPTS = 60;
const DEFAULT_HINT_MAX_STATES = 12000;
const DEFAULT_SOLVE_MAX_STATES = 8000;
const PRNG_SEED_PRIME = 2654435761;
const DEPTH_WEIGHT = 0.25;

// 레벨 구간별 색상 수와 난이도 라벨 설정
const LEVEL_TIERS = [
  { maxLevel: 1, colorCount: 3, label: '입문' },
  { maxLevel: 3, colorCount: 4, label: '입문' },
  { maxLevel: 6, colorCount: 5, label: '초급' },
  { maxLevel: 10, colorCount: 6, label: '초급' },
  { maxLevel: 15, colorCount: 7, label: '중급' },
  { maxLevel: 22, colorCount: 8, label: '중급' },
  { maxLevel: 30, colorCount: 9, label: '고급' },
  { maxLevel: 45, colorCount: 10, label: '고급' },
  { maxLevel: 65, colorCount: 11, label: '마스터' },
  { maxLevel: Infinity, colorCount: 12, label: '마스터' },
];

/**
 * 결정론적 난수 생성기(mulberry32)를 반환합니다.
 */
function createMulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 우선순위 탐색을 위한 최소 힙 구현입니다.
 */
class MinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  push(item) {
    this.items.push(item);
    this._bubbleUp(this.items.length - 1);
  }

  pop() {
    if (this.items.length === 0) {
      return null;
    }
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(index) {
    let idx = index;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.items[parentIdx].priority <= this.items[idx].priority) {
        break;
      }
      const temp = this.items[parentIdx];
      this.items[parentIdx] = this.items[idx];
      this.items[idx] = temp;
      idx = parentIdx;
    }
  }

  _sinkDown(index) {
    let idx = index;
    const length = this.items.length;
    while (true) {
      const leftIdx = (idx << 1) + 1;
      const rightIdx = leftIdx + 1;
      let smallest = idx;

      if (leftIdx < length && this.items[leftIdx].priority < this.items[smallest].priority) {
        smallest = leftIdx;
      }
      if (rightIdx < length && this.items[rightIdx].priority < this.items[smallest].priority) {
        smallest = rightIdx;
      }
      if (smallest === idx) {
        break;
      }
      const temp = this.items[idx];
      this.items[idx] = this.items[smallest];
      this.items[smallest] = temp;
      idx = smallest;
    }
  }
}

function cloneTubes(tubes) {
  return tubes.map((tube) => [...tube]);
}

function isTubeMonochrome(tube) {
  if (tube.length === 0) {
    return false;
  }
  const firstColor = tube[0];
  for (let i = 1; i < tube.length; i += 1) {
    if (tube[i] !== firstColor) {
      return false;
    }
  }
  return true;
}

function isTubeComplete(tube) {
  return tube.length === TUBE_CAPACITY && isTubeMonochrome(tube);
}

function isSolvedState(tubes) {
  for (let i = 0; i < tubes.length; i += 1) {
    const tube = tubes[i];
    if (tube.length !== 0 && !isTubeComplete(tube)) {
      return false;
    }
  }
  return true;
}

function getTopRunLength(tube) {
  const len = tube.length;
  if (len === 0) {
    return 0;
  }
  const topColor = tube[len - 1];
  let run = 1;
  for (let i = len - 2; i >= 0; i -= 1) {
    if (tube[i] !== topColor) {
      break;
    }
    run += 1;
  }
  return run;
}

/**
 * 병 순서만 다른 대칭 상태를 동일 키로 묶어 중복 탐색을 방지합니다.
 */
function normalizeStateKey(tubes) {
  const encoded = new Array(tubes.length);
  for (let i = 0; i < tubes.length; i += 1) {
    encoded[i] = tubes[i].join(',');
  }
  encoded.sort();
  return encoded.join('|');
}

function applyPour(tubes, fromIdx, toIdx) {
  const next = cloneTubes(tubes);
  const source = next[fromIdx];
  const target = next[toIdx];
  const runLength = getTopRunLength(source);
  const amount = Math.min(runLength, TUBE_CAPACITY - target.length);

  for (let i = 0; i < amount; i += 1) {
    target.push(source.pop());
  }
  return next;
}

/**
 * 상태가 완성에 얼마나 가까운지 평가합니다. 점수가 낮을수록 완성에 가깝습니다.
 */
function evaluateState(tubes) {
  let transitions = 0;
  let bottomRunTotal = 0;
  let completedCount = 0;
  let emptyCount = 0;
  const colorSpread = new Map();

  for (let i = 0; i < tubes.length; i += 1) {
    const tube = tubes[i];
    const len = tube.length;
    if (len === 0) {
      emptyCount += 1;
      continue;
    }

    const baseColor = tube[0];
    let bottomRun = 1;
    let isBottomContinuous = true;
    const seenInTube = new Set([baseColor]);

    for (let j = 1; j < len; j += 1) {
      const color = tube[j];
      if (color !== tube[j - 1]) {
        transitions += 1;
        isBottomContinuous = false;
      } else if (isBottomContinuous) {
        bottomRun += 1;
      }
      seenInTube.add(color);
    }

    bottomRunTotal += bottomRun;
    if (len === TUBE_CAPACITY && isBottomContinuous) {
      completedCount += 1;
    }

    seenInTube.forEach((color) => {
      colorSpread.set(color, (colorSpread.get(color) || 0) + 1);
    });
  }

  let dispersion = 0;
  colorSpread.forEach((count) => {
    if (count > 1) {
      dispersion += count - 1;
    }
  });

  return transitions * 5 + dispersion * 4 - bottomRunTotal * 1.5 - completedCount * 8 - emptyCount;
}

/**
 * 현재 상태에서 가지치기를 적용한 유효 이동 목록을 생성합니다.
 */
function getPrunedMoves(tubes) {
  const moves = [];
  const count = tubes.length;
  let firstEmptyIdx = -1;

  for (let i = 0; i < count; i += 1) {
    if (tubes[i].length === 0) {
      firstEmptyIdx = i;
      break;
    }
  }

  for (let from = 0; from < count; from += 1) {
    const source = tubes[from];
    if (source.length === 0 || isTubeComplete(source)) {
      continue;
    }
    const sourceMono = isTubeMonochrome(source);
    const topColor = source[source.length - 1];

    for (let to = 0; to < count; to += 1) {
      if (from === to) {
        continue;
      }
      const target = tubes[to];
      if (target.length >= TUBE_CAPACITY) {
        continue;
      }

      if (target.length === 0) {
        // 단색 병을 빈 병으로 옮기는 무의미한 이동과 중복 빈 병 이동 제거
        if (sourceMono || to !== firstEmptyIdx) {
          continue;
        }
        moves.push({ from, to });
        continue;
      }

      if (target[target.length - 1] !== topColor) {
        continue;
      }

      // 두 병이 모두 같은 색 단색이면서 합쳐도 용량 이하일 때는 한 방향만 허용
      if (sourceMono && isTubeMonochrome(target) && source.length + target.length <= TUBE_CAPACITY) {
        if (source.length > target.length || (source.length === target.length && from > to)) {
          continue;
        }
      }

      moves.push({ from, to });
    }
  }

  return moves;
}

/**
 * 휴리스틱 우선순위 탐색으로 퍼즐 해를 찾습니다.
 */
function solvePuzzle(initialTubes, maxStates) {
  if (isSolvedState(initialTubes)) {
    return { solved: true, firstMove: null };
  }

  const visited = new Set();
  const heap = new MinHeap();
  const startTubes = cloneTubes(initialTubes);

  visited.add(normalizeStateKey(startTubes));
  heap.push({
    tubes: startTubes,
    depth: 0,
    priority: evaluateState(startTubes),
    firstMove: null,
  });

  let explored = 0;

  while (heap.size > 0 && explored < maxStates) {
    const current = heap.pop();
    explored += 1;

    const moves = getPrunedMoves(current.tubes);
    for (let i = 0; i < moves.length; i += 1) {
      const move = moves[i];
      const nextTubes = applyPour(current.tubes, move.from, move.to);
      const firstMove = current.firstMove || move;

      if (isSolvedState(nextTubes)) {
        return { solved: true, firstMove };
      }

      const key = normalizeStateKey(nextTubes);
      if (visited.has(key)) {
        continue;
      }
      visited.add(key);

      const nextDepth = current.depth + 1;
      const heuristic = evaluateState(nextTubes);
      heap.push({
        tubes: nextTubes,
        depth: nextDepth,
        priority: nextDepth * DEPTH_WEIGHT + heuristic,
        firstMove,
      });
    }
  }

  return { solved: false, firstMove: null };
}

function countTransitions(tubes) {
  let transitions = 0;
  for (let i = 0; i < tubes.length; i += 1) {
    const tube = tubes[i];
    for (let j = 1; j < tube.length; j += 1) {
      if (tube[j] !== tube[j - 1]) {
        transitions += 1;
      }
    }
  }
  return transitions;
}

function hasAnyCompletedTube(tubes) {
  for (let i = 0; i < tubes.length; i += 1) {
    if (isTubeComplete(tubes[i])) {
      return true;
    }
  }
  return false;
}

function shuffleArray(array, rng) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
}

function buildRandomTubes(colorCount, emptyTubes, rng) {
  const pool = [];
  for (let color = 0; color < colorCount; color += 1) {
    for (let k = 0; k < TUBE_CAPACITY; k += 1) {
      pool.push(color);
    }
  }
  shuffleArray(pool, rng);

  const tubes = [];
  for (let i = 0; i < colorCount; i += 1) {
    const start = i * TUBE_CAPACITY;
    tubes.push(pool.slice(start, start + TUBE_CAPACITY));
  }
  for (let i = 0; i < emptyTubes; i += 1) {
    tubes.push([]);
  }
  return tubes;
}

/**
 * 무작위 생성이 제한 횟수 내에 실패할 경우 사용하는 안전한 역방향 셔플 폴백입니다.
 */
function buildFallbackTubes(colorCount, emptyTubes, rng) {
  const tubes = [];
  for (let color = 0; color < colorCount; color += 1) {
    const tube = [];
    for (let k = 0; k < TUBE_CAPACITY; k += 1) {
      tube.push(color);
    }
    tubes.push(tube);
  }
  for (let i = 0; i < emptyTubes; i += 1) {
    tubes.push([]);
  }

  // 완성 상태에서 시작해 인접 병들과 순환 교환하여 풀이 가능성을 높게 유지
  const swapRounds = colorCount * 4;
  for (let step = 0; step < swapRounds; step += 1) {
    const a = Math.floor(rng() * colorCount);
    let b = Math.floor(rng() * (colorCount - 1));
    if (b >= a) {
      b += 1;
    }
    const posA = Math.floor(rng() * TUBE_CAPACITY);
    const posB = Math.floor(rng() * TUBE_CAPACITY);
    const temp = tubes[a][posA];
    tubes[a][posA] = tubes[b][posB];
    tubes[b][posB] = temp;
  }

  // 혹시 완성된 병이 남았다면 다른 병의 맨 위 칸과 교환
  for (let i = 0; i < colorCount; i += 1) {
    if (isTubeComplete(tubes[i])) {
      const other = (i + 1) % colorCount;
      const topIdx = TUBE_CAPACITY - 1;
      const temp = tubes[i][topIdx];
      tubes[i][topIdx] = tubes[other][topIdx];
      tubes[other][topIdx] = temp;
    }
  }

  return tubes;
}

/**
 * 레벨 번호에 따른 난이도 구성을 반환합니다.
 */
export function getLevelConfig(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  const tier = LEVEL_TIERS.find((item) => safeLevel <= item.maxLevel) || LEVEL_TIERS[LEVEL_TIERS.length - 1];

  return {
    level: safeLevel,
    colorCount: tier.colorCount,
    emptyTubes: EMPTY_TUBE_COUNT,
    label: tier.label,
  };
}

/**
 * 현재 보드 상태에서 풀이로 이어지는 최적의 다음 수 { from, to }를 반환합니다.
 * 탐색 한도 내에 해를 찾지 못하면 의미 있는 유효 이동 중 휴리스틱 점수가 가장 좋은 수를 반환합니다.
 */
export function findHint(tubes, maxStates = DEFAULT_HINT_MAX_STATES) {
  if (isSolvedState(tubes)) {
    return null;
  }

  const result = solvePuzzle(tubes, maxStates);
  if (result.solved && result.firstMove) {
    return result.firstMove;
  }

  // 폴백: 의미 있는 유효 이동 중 휴리스틱 점수가 가장 낮은 수 선택
  const candidates = getPrunedMoves(tubes);
  if (candidates.length === 0) {
    return null;
  }

  let bestMove = candidates[0];
  let bestScore = Infinity;

  for (let i = 0; i < candidates.length; i += 1) {
    const move = candidates[i];
    const nextTubes = applyPour(tubes, move.from, move.to);
    const score = evaluateState(nextTubes);
    if (score < bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

/**
 * 현재 보드 상태가 실제로 풀이 가능한지 여부를 반환합니다.
 */
export function isSolvable(tubes, maxStates = DEFAULT_SOLVE_MAX_STATES) {
  return solvePuzzle(tubes, maxStates).solved;
}

/**
 * 결정론적 난수 기반으로 지정된 레벨의 워터 소트 퍼즐을 생성합니다.
 */
export function generateLevel(level) {
  const config = getLevelConfig(level);
  const seed = (config.level * PRNG_SEED_PRIME) >>> 0;
  const rng = createMulberry32(seed);
  const minTransitions = Math.max(config.colorCount, Math.floor(config.colorCount * 1.5));

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const tubes = buildRandomTubes(config.colorCount, config.emptyTubes, rng);
    if (hasAnyCompletedTube(tubes)) {
      continue;
    }
    if (countTransitions(tubes) < minTransitions) {
      continue;
    }
    if (isSolvable(tubes)) {
      return {
        ...config,
        tubes,
      };
    }
  }

  const fallbackTubes = buildFallbackTubes(config.colorCount, config.emptyTubes, rng);
  return {
    ...config,
    tubes: fallbackTubes,
  };
}
