/**
 * 🎨 rail-link/utils/art.js
 *
 * 선로·역·터널·풍경·기차를 그리는 SVG 조각 모음. 칸 하나는 100×100이다.
 * 모든 선로는 변의 한가운데(50)에서 같은 간격으로 만나므로 이웃 칸과 이음매가 맞는다.
 */

import { DIR, PIECES } from '../logic/track.js';

export const TILE = 100;

const RAIL_GAP = 11;                 // 가운데에서 레일까지의 거리
const BED_WIDTH = 48;                // 자갈
const SLEEPER_WIDTH = 38;            // 침목 길이
const SLEEPER_THICK = 7;
const STRAIGHT_SLEEPERS = 6;
const CURVE_SLEEPERS = 5;
const CURVE_LENGTH = Math.PI * 25;   // 반지름 50인 사분원

/** 장마다 다른 색감 */
export const THEMES = {
  meadow: {
    ground: ['#a9d67c', '#9fce72'], slot: '#d9bd8a', slotEdge: '#8f6f3d', bed: '#b9ab95', bedEdge: '#9b8c74',
    leaf: ['#4f9d46', '#6dbb58', '#8fd274'], trunk: '#8a5a33', rock: ['#94a27b', '#7b8a66', '#eef3df'],
    water: ['#5db7df', '#8fd6f0'], hill: ['#7fae5a', '#97c46f']
  },
  mountain: {
    ground: ['#e3c58b', '#dbbb7e'], slot: '#f0ddb4', slotEdge: '#9a6c34', bed: '#a99a88', bedEdge: '#8a7a68',
    leaf: ['#c4622d', '#dd8237', '#f0a850'], trunk: '#754526', rock: ['#9b7f6d', '#7d6355', '#f8efe2'],
    water: ['#4ba3b5', '#80c9d2'], hill: ['#a9805c', '#c39a72']
  },
  snow: {
    ground: ['#e4eef8', '#d8e6f3'], slot: '#b9cbe0', slotEdge: '#54729a', bed: '#a7b0bf', bedEdge: '#8791a3',
    leaf: ['#3f7f7c', '#5a9a95', '#f7fbff'], trunk: '#6a4b3c', rock: ['#8898b4', '#6d7d9b', '#ffffff'],
    water: ['#9cd3ec', '#d4f0fb'], hill: ['#8797b5', '#a9b8d2']
  },
  desert: {
    ground: ['#f2b283', '#eba573'], slot: '#fde9c4', slotEdge: '#a34a1c', bed: '#b8a08c', bedEdge: '#8d705c',
    leaf: ['#33805a', '#4fa673', '#f27fa5'], trunk: '#8a5a33', rock: ['#cc6440', '#9f452a', '#ec9d6c'],
    water: ['#2ba5a4', '#a5e3cf'], hill: ['#b4603a', '#d18655']
  },
  city: {
    ground: ['#2c3766', '#26305b'], slot: '#7787c4', slotEdge: '#ffe28a', bed: '#aab0ca', bedEdge: '#6c759f',
    leaf: ['#2e7d6b', '#46a088', '#ffe08a'], trunk: '#c3cbe6', rock: ['#5a6bb0', '#43528f', '#ffd75e'],
    water: ['#3b82cc', '#9ad0f5'], hill: ['#5f6da6', '#8693c8']
  }
};

/** 터널 짝의 색. 색을 구별하기 어려운 사람도 번호로 알 수 있다 */
export const TUNNEL_COLORS = { 1: '#e2557b', 2: '#7a5bd6', 3: '#e39a1c' };

/* ──────────────────────────────────────────
   선로
   ────────────────────────────────────────── */

const line = (d, color, width, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;

/** 두 변을 잇는 길. offset만큼 옆으로 옮긴 레일도 같은 함수로 그린다 */
function linkPath([a, b], offset = 0) {
  if ((a + b) % 2 === 0) {
    return a === DIR.N ? `M${50 + offset} 0V100` : `M0 ${50 + offset}H100`;
  }
  const cx = a === DIR.E || b === DIR.E ? 100 : 0;
  const cy = a === DIR.S || b === DIR.S ? 100 : 0;
  const radius = 50 + offset;
  const startY = cy === 0 ? radius : 100 - radius;
  const endX = cx === 0 ? radius : 100 - radius;
  const sweep = (cx === 0) === (cy === 0) ? 0 : 1;
  return `M${cx} ${startY}A${radius} ${radius} 0 0 ${sweep} ${endX} ${cy}`;
}

function sleepers(link, color) {
  const isCurve = (link[0] + link[1]) % 2 === 1;
  const pitch = isCurve ? CURVE_LENGTH / CURVE_SLEEPERS : TILE / STRAIGHT_SLEEPERS;
  // 점선의 첫 간격을 반으로 잘라 칸 경계에서도 침목 간격이 이어지게 한다
  const gap = pitch - SLEEPER_THICK;
  return line(linkPath(link), color, SLEEPER_WIDTH,
    `stroke-dasharray="${SLEEPER_THICK} ${gap.toFixed(3)}" stroke-dashoffset="${(-gap / 2).toFixed(3)}"`);
}

function rails(link) {
  return [-RAIL_GAP, RAIL_GAP].map((offset) => {
    const d = linkPath(link, offset);
    return line(d, '#4b4f5c', 6) + line(d, '#c9d0dc', 2.6);
  }).join('');
}

function gravel(link, theme) {
  const d = linkPath(link);
  return line(d, theme.bedEdge, BED_WIDTH + 4) + line(d, theme.bed, BED_WIDTH)
    + line(d, '#ffffff', BED_WIDTH - 5, 'stroke-dasharray="1.6 7.4" stroke-dashoffset="3" opacity="0.28"');
}

/** 선로 한 칸. isFixed면 처음부터 깔린 낡은 선로, 아니면 새 나무 침목 */
export function railSvg(type, theme, isFixed = false) {
  const { links } = PIECES[type];
  const wood = isFixed ? '#6b4a34' : '#b5713a';
  return links.map((link) => gravel(link, theme)).join('')
    + links.map((link) => sleepers(link, wood)).join('')
    + links.map(rails).join('')
    + (links.length > 1 ? '<circle cx="50" cy="50" r="5" fill="#f4c542" stroke="#4b4f5c" stroke-width="2.5"/>' : '');
}

/** 역이나 터널 안쪽에서 dir 쪽 변까지의 반 칸짜리 선로 */
function halfRail(dir, theme) {
  const link = dir % 2 === 0 ? [DIR.N, DIR.S] : [DIR.W, DIR.E];
  const box = [[0, 0, 100, 50], [50, 0, 50, 100], [0, 50, 100, 50], [0, 0, 50, 100]][dir];
  const clip = `rl-half-${dir}`;
  return `<clipPath id="${clip}"><rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"/></clipPath>
    <g clip-path="url(#${clip})">${gravel(link, theme)}${sleepers(link, '#6b4a34')}${rails(link)}</g>`;
}

/* ──────────────────────────────────────────
   풍경
   ────────────────────────────────────────── */

/** 칸마다 늘 같은 값이 나오는 간단한 난수 (0~1) */
export function cellNoise(r, c, salt = 0) {
  const value = Math.sin(r * 127.1 + c * 311.7 + salt * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

function groundSvg(cell, themeName, theme) {
  const { r, c } = cell;
  // 바닥 무늬: 풀포기, 모래 물결, 도시의 보도블록
  const pattern = { desert: 'q5 -4 10 0t10 0', city: 'h7m4 0h7' }[themeName] || 'q2 -7 4 0q2 -5 4 0';
  let svg = `<rect width="100.5" height="100.5" fill="${theme.ground[(r + c) % 2]}"/>`;
  for (let i = 0; i < 3; i++) {
    const x = 12 + cellNoise(r, c, i) * 74;
    const y = 14 + cellNoise(r, c, i + 5) * 74;
    svg += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}${pattern}" fill="none"
      stroke="${theme.hill[0]}" stroke-width="2" stroke-linecap="round" opacity="0.45"/>`;
  }
  return svg;
}

function slotSvg(theme) {
  return `<rect x="6" y="6" width="88" height="88" rx="13" fill="${theme.slot}"/>
    <rect class="rl-slot-line" x="6" y="6" width="88" height="88" rx="13" fill="none" stroke="${theme.slotEdge}"
      stroke-width="3.5" stroke-dasharray="9 7" stroke-linecap="round" opacity="0.8"/>`;
}

function treeSvg(cell, theme, themeName) {
  const noise = cellNoise(cell.r, cell.c, 9);
  const [dark, middle, light] = theme.leaf;
  const one = (x, y, scale) => {
    const shape = themeName === 'meadow' || (themeName === 'mountain' && noise < 0.6)
      ? `<circle cx="0" cy="-26" r="21" fill="${dark}"/><circle cx="-3" cy="-30" r="16" fill="${middle}"/>
         <circle cx="-7" cy="-35" r="7" fill="${light}"/>`
      : `<path d="M0 -60L20 -28H11L25 -6H-25L-11 -28H-20Z" fill="${dark}"
           stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>
         <path d="M0 -60L12 -40Q5 -45 0 -39Q-6 -45 -12 -40Z
             M-14 -24Q-6 -30 0 -23Q7 -30 14 -24L20 -14Q10 -20 0 -13Q-10 -20 -20 -14Z"
           fill="${themeName === 'snow' ? light : middle}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse cx="2" cy="4" rx="21" ry="6" fill="#000" opacity="0.14"/>
      <rect x="-4" y="-10" width="8" height="14" rx="2" fill="${theme.trunk}"/>${shape}</g>`;
  };
  return noise < 0.45
    ? one(50, 84, 1.12)
    : one(33, 62, 0.78) + one(68, 88, 0.92);
}

function mountainSvg(cell, theme) {
  const [light, dark, snow] = theme.rock;
  const flip = cellNoise(cell.r, cell.c, 3) < 0.5;
  return `<g ${flip ? 'transform="translate(100 0) scale(-1 1)"' : ''}>
    <ellipse cx="50" cy="87" rx="44" ry="7" fill="#000" opacity="0.13"/>
    <path d="M50 88L74 40L95 88Z" fill="${dark}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M6 88L41 14L78 88Z" fill="${light}" stroke="${light}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M41 14L78 88H50L44 58L52 44Z" fill="${dark}" opacity="0.75"/>
    <path d="M41 13L55 41L47 37L41 45L35 36L28 41Z" fill="${snow}"
      stroke="${snow}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M74 40L82 58L76 54L71 59L66 56Z" fill="${snow}"/></g>`;
}

/** 사막: 꽃 핀 선인장. 칸에 따라 큰 것 하나나 작은 것 둘 */
function cactusSvg(cell, theme) {
  const [dark, light, flower] = theme.leaf;
  const one = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="4" cy="1" rx="24" ry="6" fill="#000" opacity="0.14"/>
    <path d="M0 0V-58M0 -20H-17V-38M0 -28H17V-46" fill="none" stroke="${dark}" stroke-width="17"
      stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 -2V-58M0 -20H-17V-38M0 -28H17V-46" fill="none" stroke="${light}" stroke-width="10"
      stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-2 -8V-54M3 -10V-50" stroke="${dark}" stroke-width="1.8" stroke-dasharray="4 5"/>
    <circle cx="0" cy="-66" r="6" fill="${flower}"/><circle cx="0" cy="-66" r="2.4" fill="#fff3c4"/></g>`;
  return cellNoise(cell.r, cell.c, 9) < 0.55 ? one(48, 86, 1.02) : one(31, 58, 0.62) + one(66, 89, 0.78);
}

/** 사막: 층이 진 붉은 바위산 */
function mesaSvg(cell, theme) {
  const [light, dark, top] = theme.rock;
  const flip = cellNoise(cell.r, cell.c, 3) < 0.5;
  return `<g ${flip ? 'transform="translate(100 0) scale(-1 1)"' : ''}>
    <ellipse cx="50" cy="88" rx="45" ry="7" fill="#000" opacity="0.13"/>
    <path d="M62 88L66 50H86L95 88Z" fill="${dark}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M65 52H87" stroke="${top}" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 88L16 52L18 24H56L60 52L72 88Z" fill="${light}"
      stroke="${light}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56 24L60 52L72 88H50L46 54L44 24Z" fill="${dark}" opacity="0.6"/>
    <path d="M15 53L60 51M11 70L66 69" stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
    <path d="M18 23H56" stroke="${top}" stroke-width="7" stroke-linecap="round"/></g>`;
}

/** 도시: 불빛이 둥글게 번지는 가로등과 작은 나무 */
function lampSvg(cell, theme) {
  const [dark, light, glow] = theme.leaf;
  const isLeft = cellNoise(cell.r, cell.c, 9) < 0.5;
  return `<g ${isLeft ? '' : 'transform="translate(100 0) scale(-1 1)"'}>
    <ellipse cx="50" cy="88" rx="36" ry="6" fill="#000" opacity="0.22"/>
    <circle cx="35" cy="24" r="22" fill="${glow}" opacity="0.2"/>
    <circle cx="35" cy="24" r="14" fill="${glow}" opacity="0.3"/>
    <path d="M35 88V30M26 88H44" stroke="${theme.trunk}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="35" cy="24" r="8.5" fill="#fff6cf" stroke="${theme.trunk}" stroke-width="3"/>
    <rect x="66" y="66" width="7" height="21" rx="2" fill="#8a6a55"/>
    <circle cx="69" cy="55" r="18" fill="${dark}"/><circle cx="66" cy="51" r="13" fill="${light}"/></g>`;
}

/** 도시: 창마다 불이 켜지거나 꺼진 건물 두 채 */
function buildingSvg(cell, theme) {
  const [light, dark, lamp] = theme.rock;
  const { r, c } = cell;
  const tower = (x, top, width, color, salt) => {
    let windows = '';
    for (let y = top + 9; y < 78; y += 14) {
      for (let i = 0; i < 2; i++) {
        const isLit = cellNoise(r + y, c + i, salt) < 0.62;
        windows += `<rect x="${x + 6 + i * (width - 21)}" y="${y}" width="9" height="8" rx="1.5"
          fill="${isLit ? lamp : '#2a3460'}"/>`;
      }
    }
    return `<rect x="${x}" y="${top}" width="${width}" height="${88 - top}" rx="3" fill="${color}"
      stroke="#1d2550" stroke-width="2.5"/>${windows}`;
  };
  const isTall = cellNoise(r, c, 3) < 0.5;
  const antenna = isTall ? 28 : 72;
  return `<ellipse cx="50" cy="89" rx="44" ry="5" fill="#000" opacity="0.22"/>
    <path d="M${antenna} 14V5" stroke="${light}" stroke-width="3"/><circle cx="${antenna}" cy="5" r="3" fill="#ff7b7b"/>
    ${tower(9, isTall ? 14 : 38, 38, isTall ? light : dark, 1)}${tower(53, isTall ? 38 : 14, 38, isTall ? dark : light, 2)}`;
}

/** 이웃한 호수 칸과 물길이 이어진다. */
function lakeSvg(cell, board, themeName, theme) {
  const [deep, shallow] = theme.water;
  const isLake = (r, c) => {
    const other = board.cellAt(r, c);
    return Boolean(other) && other.kind === 'lake';
  };
  const { r, c } = cell;
  // over만큼 이웃 칸 쪽으로 넘쳐 그려 칸 경계에 실금이 보이지 않게 한다
  const shape = (inset, radius, over) => {
    const size = 100 - inset * 2;
    const half = 50 + over;
    let svg = `<rect x="${inset}" y="${inset}" width="${size}" height="${size}" rx="${radius}"/>`;
    if (isLake(r, c + 1)) svg += `<rect x="50" y="${inset}" width="${half}" height="${size}"/>`;
    if (isLake(r, c - 1)) svg += `<rect x="${-over}" y="${inset}" width="${half}" height="${size}"/>`;
    if (isLake(r + 1, c)) svg += `<rect x="${inset}" y="50" width="${size}" height="${half}"/>`;
    if (isLake(r - 1, c)) svg += `<rect x="${inset}" y="${-over}" width="${size}" height="${half}"/>`;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => {
      if (isLake(r + dr, c) && isLake(r, c + dc) && isLake(r + dr, c + dc)) {
        svg += `<rect x="${dc > 0 ? 50 : -over}" y="${dr > 0 ? 50 : -over}" width="${half}" height="${half}"/>`;
      }
    });
    return svg;
  };
  const x = 26 + cellNoise(r, c, 2) * 20;
  const y = 34 + cellNoise(r, c, 4) * 24;
  const water = `<g fill="${shallow}">${shape(5, 30, 0.5)}</g><g fill="${deep}">${shape(11, 25, 1.5)}</g>`;
  // 물가의 왼쪽 위 칸에는 장마다 다른 장식(야자수, 분수)을 하나씩 세운다
  const isCorner = !isLake(r - 1, c) && !isLake(r, c - 1);
  if (isCorner && themeName === 'desert') return water + PALM;
  if (isCorner && themeName === 'city') return water + FOUNTAIN;
  return `${water}
    <path d="M${x.toFixed(1)} ${y.toFixed(1)}q6 -5 12 0t12 0M${(x + 12).toFixed(1)} ${(y + 20).toFixed(1)}q5 -4 10 0t10 0"
      fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`;
}

const PALM = `<ellipse cx="34" cy="76" rx="20" ry="8" fill="#f7d9a0"/>
    <path d="M34 77Q30 55 42 36" fill="none" stroke="#8a5a33" stroke-width="7" stroke-linecap="round"/>
    <path d="M42 36Q22 24 14 42M42 36Q32 12 18 16M42 36Q48 10 64 14M42 36Q64 22 74 40M42 36Q58 36 60 54"
      fill="none" stroke="#2f7d4f" stroke-width="8" stroke-linecap="round"/>
    <circle cx="41" cy="40" r="4" fill="#7a4526"/><circle cx="48" cy="40" r="4" fill="#7a4526"/>`;
const FOUNTAIN = `<ellipse cx="50" cy="66" rx="25" ry="12" fill="#c9d3ee"/>
    <ellipse cx="50" cy="64" rx="19" ry="8" fill="#5fa9e6"/>
    <rect x="46" y="42" width="8" height="22" rx="3" fill="#c9d3ee"/>
    <path d="M50 40V24M50 32Q38 18 33 40M50 32Q62 18 67 40M50 28Q42 14 40 26M50 28Q58 14 60 26" fill="none"
      stroke="#e6f5ff" stroke-width="3.5" stroke-linecap="round"/>`;

/** 중간역: 선로 옆 승강장과 기다리는 손님. 손님은 태우면 사라진다 */
function stopSvg(cell) {
  const person = (x, color) => `<g transform="translate(${x} 0)">
    <path d="M-5.5 19V12Q-5.5 7 0 7Q5.5 7 5.5 12V19Z" fill="${color}"/>
    <circle cx="0" cy="3.5" r="4.6" fill="#ffd9b8"/></g>`;
  const isFlat = cell.piece === 'h';
  const people = isFlat
    ? person(28, '#e2557b') + person(41, '#3f7fd1')
    : `<g transform="translate(-4 24)">${person(16, '#e2557b')}</g>
       <g transform="translate(-4 46)">${person(16, '#3f7fd1')}</g>`;
  const [width, height] = isFlat ? [84, 21] : [21, 84];
  const sign = isFlat ? 'translate(74 12)' : 'translate(13.5 82)';
  return `<rect x="${isFlat ? 8 : 3}" y="${isFlat ? 3 : 8}" width="${width}" height="${height}" rx="4"
      fill="#f7d774" stroke="#a8752b" stroke-width="2.5"/>
    <path d="${isFlat ? 'M11 21H89' : 'M21 11V89'}" stroke="#fff" stroke-width="3"/>
    <g class="rl-people">${people}</g>
    <g class="rl-stop-sign" transform="${sign}"><circle r="8" fill="#fff" stroke="#a8752b" stroke-width="2.5"/>
      <path class="rl-stop-check" d="M-4 0L-1 3.5L4.5 -3.5" fill="none"
        stroke="#1f9d55" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle class="rl-stop-dot" r="3" fill="#e2557b"/></g>`;
}

// 나무와 산 자리에 다른 그림을 쓰는 장. 없으면 기본 나무와 산을 그린다
const TREES = { desert: cactusSvg, city: lampSvg };
const MOUNTAINS = { desert: mesaSvg, city: buildingSvg };

/** 기차보다 아래에 놓이는 칸 그림 */
export function cellSvg(cell, board, themeName) {
  const theme = THEMES[themeName];
  const ground = groundSvg(cell, themeName, theme);
  switch (cell.kind) {
    case 'blank': return ground + slotSvg(theme);
    case 'rail': return ground + railSvg(cell.piece, theme, true);
    case 'stop': return ground + railSvg(cell.piece, theme, true) + stopSvg(cell);
    case 'tree': return ground + (TREES[themeName] || treeSvg)(cell, theme, themeName);
    case 'mountain': return ground + (MOUNTAINS[themeName] || mountainSvg)(cell, theme);
    case 'lake': return ground + lakeSvg(cell, board, themeName, theme);
    default: return ground + halfRail(cell.dir, theme); // 출발역·도착역·터널
  }
}

const CLOCK = `<circle cx="50" cy="28" r="9" fill="#fff" stroke="#8a5a33" stroke-width="2.5"/>
    <path d="M50 23V28L54 30" fill="none" stroke="#333" stroke-width="2.2" stroke-linecap="round"/>`;
const FLAG = `<path d="M50 34V3" stroke="#8a5a33" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M51 4H74L68 11L74 18H51Z" fill="#ffd23f" stroke="#b37a12" stroke-width="2" stroke-linejoin="round"/>`;

/** 기차를 덮는 그림: 역 건물과 터널. 기차는 이 안에서 나오고 들어간다 */
export function coverSvg(cell, themeName) {
  if (cell.kind === 'tunnel') return tunnelSvg(cell, THEMES[themeName]);
  const isStart = cell.kind === 'start';
  const roof = isStart ? ['#d9483b', '#a9342b'] : ['#2f7fc4', '#225f96'];
  return `<ellipse cx="50" cy="86" rx="36" ry="5" fill="#000" opacity="0.16"/>
    <rect x="20" y="42" width="60" height="43" rx="4" fill="#fff3d9" stroke="#8a5a33" stroke-width="2.5"/>
    <path d="M11 46L25 19H75L89 46Z" fill="${roof[0]}" stroke="${roof[1]}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 37H80M25 28H75" stroke="${roof[1]}" stroke-width="2" opacity="0.6"/>
    ${isStart ? CLOCK : FLAG}
    <rect x="23" y="51" width="54" height="28" rx="5" fill="#5b3a23"/>
    <text class="rl-sign" x="50" y="73" text-anchor="middle">${isStart ? '출발' : '도착'}</text>`;
}

function tunnelSvg(cell, theme) {
  const color = TUNNEL_COLORS[cell.pair];
  // 오른쪽으로 열린 모습을 기준으로 그리고 방향만큼 돌린다
  const turn = (cell.dir - DIR.E) * 90;
  return `<g transform="rotate(${turn} 50 50)">
      <path d="M72 6Q30 0 13 20Q0 38 5 60Q10 90 40 95Q58 98 72 94Z" fill="${theme.hill[0]}"/>
      <path d="M66 14Q34 8 21 26Q10 42 15 58Q20 80 42 85Q56 88 66 85Z" fill="${theme.hill[1]}"/>
      <rect x="74" y="25" width="9" height="50" fill="#1f1a24"/>
      <rect x="64" y="13" width="15" height="74" rx="7" fill="${color}" stroke="#00000055" stroke-width="2.5"/>
      <path d="M65 32H78M65 50H78M65 68H78" stroke="#fff" stroke-width="2" opacity="0.5"/>
    </g>
    <circle cx="${50 - [0, 1, 0, -1][cell.dir] * 11}" cy="${50 + [1, 0, -1, 0][cell.dir] * 11}" r="17"
      fill="${color}" stroke="#fff" stroke-width="4"/>
    <text class="rl-tunnel-number" x="${50 - [0, 1, 0, -1][cell.dir] * 11}" y="${58 + [1, 0, -1, 0][cell.dir] * 11}"
      text-anchor="middle">${cell.pair}</text>`;
}

/* ──────────────────────────────────────────
   기차: 위에서 본 모습, 오른쪽을 향한다. 가운데가 (0, 0)
   ────────────────────────────────────────── */

const carBody = (color, dark, roof) => `
  <rect x="-23" y="-13" width="50" height="32" rx="7" fill="#000" opacity="0.18"/>
  <rect x="-31" y="-3" width="62" height="6" rx="3" fill="#3b3f4a"/>
  <rect x="-23" y="-16" width="46" height="32" rx="7" fill="${color}" stroke="${dark}" stroke-width="2.5"/>
  ${roof}`;

const carriage = (color, dark) => carBody(color, dark, `
  <rect x="-17" y="-10" width="34" height="20" rx="5" fill="#fff" opacity="0.32"/>
  <path d="M-8 -10V10M0 -10V10M8 -10V10" stroke="${dark}" stroke-width="2" opacity="0.55"/>`);

const LOCOMOTIVE = `
  <rect x="-20" y="-12" width="50" height="31" rx="7" fill="#000" opacity="0.18"/>
  <rect x="-31" y="-3" width="20" height="6" rx="3" fill="#3b3f4a"/>
  <path d="M16 -14L31 -8V8L16 14Z" fill="#f4c542" stroke="#a9761a" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="-10" y="-13" width="34" height="26" rx="11" fill="#e2483d" stroke="#8f241d" stroke-width="2.5"/>
  <path d="M0 -13V13M8 -13V13" stroke="#f4c542" stroke-width="2.6"/>
  <rect x="-24" y="-17" width="22" height="34" rx="6" fill="#b8322a" stroke="#7c1d17" stroke-width="2.5"/>
  <rect x="-20" y="-12" width="14" height="24" rx="4" fill="#ffd9a8" opacity="0.55"/>
  <circle cx="16" cy="0" r="6.5" fill="#33363f" stroke="#f4c542" stroke-width="2.6"/>
  <circle cx="16" cy="0" r="2.8" fill="#111"/>`;

/** 기관차가 맨 앞(0번)이다 */
export const TRAIN_CARS = [LOCOMOTIVE, carriage('#3f8fd6', '#235a8c'), carriage('#f2b632', '#a37212')];

/* ──────────────────────────────────────────
   버튼 그림
   ────────────────────────────────────────── */

// 24×24 칸에 선으로 그린다
const SPEAKER = 'M4 9.5V14.5H7.5L12 18.5V5.5L7.5 9.5Z';
const ICONS = {
  down: '<path d="M5 9L12 16L19 9"/>',
  back: '<path d="M15 5L8 12L15 19"/>',
  soundOn: `<path d="${SPEAKER}M15.5 9Q17.5 12 15.5 15M18 6.5Q21.5 12 18 17.5"/>`,
  soundOff: `<path d="${SPEAKER}M16 9.5L21 14.5M21 9.5L16 14.5"/>`,
  reset: '<path d="M5 12A7 7 0 1 0 7.5 6.6M5 4.5V9H9.5"/>',
  hint: '<path d="M9 18H15M10 21H14M12 3A6 6 0 0 0 8.4 13.8Q9.2 14.5 9.2 15.5H14.8Q14.8 14.5 15.6 13.8A6 6 0 0 0 12 3Z"/>',
  play: '<path d="M8 5.5L18.5 12L8 18.5Z" fill="currentColor"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/>',
  fast: '<path d="M4 6L11.5 12L4 18ZM12.5 6L20 12L12.5 18Z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9V13L14.8 14.8M9.5 2.8H14.5"/>',
  person: '<circle cx="12" cy="7.5" r="3.6" fill="currentColor"/>'
    + '<path d="M5.5 20Q5.5 13.5 12 13.5Q18.5 13.5 18.5 20Z" fill="currentColor"/>',
  lock: '<rect x="5.5" y="11" width="13" height="9" rx="2" fill="currentColor"/>'
    + '<path d="M8.5 11V8A3.5 3.5 0 0 1 15.5 8V11"/>'
};

export const iconSvg = (name) => `<svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

export const starSvg = (isOn) => `<svg class="rl-star ${isOn ? 'rl-star-on' : ''}" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 2.6L14.9 8.7L21.5 9.6L16.7 14.2L17.9 20.9L12 17.6L6.1 20.9L7.3 14.2L2.5 9.6L9.1 8.7Z"/></svg>`;
