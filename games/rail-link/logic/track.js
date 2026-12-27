/**
 * 🛤️ rail-link/logic/track.js
 *
 * 선로 조각의 모양, 기차가 지나갈 길 찾기(trace), 길의 좌표 계산(buildRoute, pointAt).
 * 화면을 전혀 모르는 순수 규칙이라 node에서도 그대로 검증할 수 있다.
 */

// 방향 번호: 위 0, 오른쪽 1, 아래 2, 왼쪽 3 (시계 방향)
export const DIR = { N: 0, E: 1, S: 2, W: 3 };
export const STEP = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const opposite = (dir) => (dir + 2) % 4;

/** 조각 종류. links는 서로 이어진 변의 짝이고, 십자는 직진 짝이 두 개다 */
export const PIECES = {
  h: { name: '가로 직선', symbol: '─', links: [[DIR.W, DIR.E]] },
  v: { name: '세로 직선', symbol: '│', links: [[DIR.N, DIR.S]] },
  ne: { name: '위-오른쪽 곡선', symbol: '└', links: [[DIR.N, DIR.E]] },
  es: { name: '오른쪽-아래 곡선', symbol: '┌', links: [[DIR.E, DIR.S]] },
  sw: { name: '아래-왼쪽 곡선', symbol: '┐', links: [[DIR.S, DIR.W]] },
  nw: { name: '위-왼쪽 곡선', symbol: '┘', links: [[DIR.N, DIR.W]] },
  x: { name: '십자', symbol: '┼', links: [[DIR.N, DIR.S], [DIR.W, DIR.E]] }
};

export const PIECE_TYPES = Object.keys(PIECES);

/** 멈춘 까닭 */
export const REASON = {
  ARRIVED: 'arrived',           // 도착
  MISSED_STOP: 'missedStop',    // 도착했지만 들르지 않은 중간역이 있음
  NO_RAIL: 'noRail',            // 다음 칸에 선로가 없음
  MISMATCH: 'mismatch',         // 다음 칸 선로가 이쪽으로 열려 있지 않음
  LOOP: 'loop'                  // 같은 길을 다시 지남
};

const CURVE_RADIUS = 0.5;
const STRAIGHT_LENGTH = 1;
const HALF_LENGTH = 0.5;
const CURVE_LENGTH = Math.PI * CURVE_RADIUS / 2;

/** from 쪽 변으로 들어온 기차가 나가는 변. 들어올 수 없으면 -1 */
export function exitOf(piece, from) {
  const link = PIECES[piece].links.find((pair) => pair.includes(from));
  if (!link) return -1;
  return link[0] === from ? link[1] : link[0];
}

/**
 * 출발역에서 기차를 보내 본다.
 * @param {import('./board.js').Board} board
 * @returns {{success: boolean, reason: string, path: object[], missed: object[], broken: object|null}}
 *   path의 from/to가 null이면 그 칸의 가운데(역·터널 안)에서 시작하거나 끝난다는 뜻이다.
 *   broken은 끊긴 자리로, r/c는 이어지지 못한 다음 칸(판 밖일 수 있음), x/y는 끊긴 변의 좌표다.
 */
export function trace(board) {
  const { start } = board;
  const path = [{ r: start.r, c: start.c, from: null, to: start.dir }];
  const visitedStops = new Set();
  const seen = new Set();
  let { r, c, dir } = start;

  const finish = (reason, broken = null) => {
    const missed = board.stops.filter((stop) => !visitedStops.has(board.keyOf(stop.r, stop.c)));
    return { success: reason === REASON.ARRIVED, reason, path, missed, broken };
  };
  const breakHere = (reason) => finish(reason, {
    r: r + STEP[dir][0],
    c: c + STEP[dir][1],
    x: c + 0.5 + STEP[dir][1] * 0.5,
    y: r + 0.5 + STEP[dir][0] * 0.5
  });

  for (;;) {
    const nextR = r + STEP[dir][0];
    const nextC = c + STEP[dir][1];
    const from = opposite(dir);
    const cell = board.cellAt(nextR, nextC);
    if (!cell) return breakHere(REASON.NO_RAIL);

    // 같은 칸에 같은 쪽으로 다시 들어가면 영원히 돌게 되므로 멈춘다
    const state = `${nextR},${nextC},${from}`;
    if (seen.has(state)) return breakHere(REASON.LOOP);
    seen.add(state);

    if (cell.kind === 'goal') {
      if (cell.dir !== from) return breakHere(REASON.MISMATCH);
      path.push({ r: nextR, c: nextC, from, to: null });
      return finish(visitedStops.size === board.stops.length ? REASON.ARRIVED : REASON.MISSED_STOP);
    }
    if (cell.kind === 'start') return breakHere(REASON.MISMATCH);

    if (cell.kind === 'tunnel') {
      if (cell.dir !== from) return breakHere(REASON.MISMATCH);
      const { exit } = cell;
      path.push({ r: nextR, c: nextC, from, to: null });
      path.push({ r: exit.r, c: exit.c, from: null, to: exit.dir });
      ({ r, c, dir } = exit);
      continue;
    }

    const piece = board.pieceAt(nextR, nextC);
    if (!piece) return breakHere(REASON.NO_RAIL);
    const to = exitOf(piece, from);
    if (to < 0) return breakHere(REASON.MISMATCH);

    path.push({ r: nextR, c: nextC, from, to });
    if (cell.kind === 'stop') visitedStops.add(board.keyOf(nextR, nextC));
    r = nextR;
    c = nextC;
    dir = to;
  }
}

/* ──────────────────────────────────────────
   길의 좌표 (칸 하나의 크기 = 1)
   ────────────────────────────────────────── */

const edgeX = (cell, dir) => cell.c + 0.5 + (dir === null ? 0 : STEP[dir][1] * 0.5);
const edgeY = (cell, dir) => cell.r + 0.5 + (dir === null ? 0 : STEP[dir][0] * 0.5);
const isCurve = (cell) => cell.from !== null && cell.to !== null && (cell.from + cell.to) % 2 === 1;

/** trace의 path를 이어진 선분과 호로 바꾼다 */
export function buildRoute(path) {
  const segments = [];
  let length = 0;
  path.forEach((cell) => {
    const segment = { r: cell.r, c: cell.c, begin: length };
    if (isCurve(cell)) {
      // 두 변이 만나는 모서리를 중심으로 반지름 0.5인 호를 그린다
      const cx = cell.c + 0.5 + (STEP[cell.from][1] + STEP[cell.to][1]) * 0.5;
      const cy = cell.r + 0.5 + (STEP[cell.from][0] + STEP[cell.to][0]) * 0.5;
      const begin = Math.atan2(edgeY(cell, cell.from) - cy, edgeX(cell, cell.from) - cx);
      const isClockwise = (cell.to - opposite(cell.from) + 4) % 4 === 1; // 화면에서 오른쪽으로 도는지
      Object.assign(segment, { curve: true, cx, cy, angle: begin, turn: isClockwise ? 1 : -1, length: CURVE_LENGTH });
    } else {
      Object.assign(segment, {
        curve: false,
        x1: edgeX(cell, cell.from),
        y1: edgeY(cell, cell.from),
        x2: edgeX(cell, cell.to),
        y2: edgeY(cell, cell.to),
        length: cell.from === null || cell.to === null ? HALF_LENGTH : STRAIGHT_LENGTH
      });
    }
    length += segment.length;
    segments.push(segment);
  });
  return { segments, length };
}

/** 길 위에서 distance만큼 간 곳의 좌표와 진행 방향(도). 범위를 넘으면 양 끝에 붙인다 */
export function pointAt(route, distance) {
  const { segments } = route;
  const d = Math.max(0, Math.min(route.length, distance));
  let low = 0;
  let high = segments.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (segments[middle].begin <= d) low = middle;
    else high = middle - 1;
  }
  const segment = segments[low];
  const t = (d - segment.begin) / segment.length;
  if (segment.curve) {
    const angle = segment.angle + segment.turn * t * Math.PI / 2;
    return {
      x: segment.cx + Math.cos(angle) * CURVE_RADIUS,
      y: segment.cy + Math.sin(angle) * CURVE_RADIUS,
      angle: (angle + segment.turn * Math.PI / 2) * 180 / Math.PI,
      index: low
    };
  }
  return {
    x: segment.x1 + (segment.x2 - segment.x1) * t,
    y: segment.y1 + (segment.y2 - segment.y1) * t,
    angle: Math.atan2(segment.y2 - segment.y1, segment.x2 - segment.x1) * 180 / Math.PI,
    index: low
  };
}
