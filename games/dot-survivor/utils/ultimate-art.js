/**
 * 도트 서바이벌 - 필살기의 그림: 용의 포효, 바람의 노래, 별의 축복
 *
 * 바닥 그림은 적과 예고보다 먼저 그리고, 나머지는 주인공의 몸 앞뒤에만 얇게 둘러 적과 예고 원을 가리지 않는다.
 *   - 용의 포효: 바닥을 따라 퍼지는 불꽃 파도. 바깥 끝이 밀어내는 범위와 같다. 머리 위에는 잠깐 용이 나타난다.
 *   - 바람의 노래: 몸을 감아 도는 바람 줄기와 음표
 *   - 별의 축복: 몸을 감싼 금빛과 별. 끝나기 전에는 금빛만 깜빡이고 몸은 깜빡이지 않아, 맞았을 때와 구별된다.
 * 굽는 차례와 때는 sprites.js가 정한다.
 */

import { TAU } from '../logic/constants.js';
import { ROAR, SONG, BLESSING } from '../logic/ids.js';
import { ROAR_TIME, BLESSING_WARN } from '../logic/ultimates.js';
import { TILT, OUTLINE, dirIndex } from './sprite-bake.js';
import { groundBox, paintDisc } from './ground-sprites.js';

/* ──────────────────────────────────────────
   조절용 수치 (크기와 높이는 도트)
   ────────────────────────────────────────── */
// 용의 포효. 불꽃 조각을 둘레에 이어 붙이므로, 파도가 커져도 도트 크기가 그대로다
const FLAME_DIRS = 32;
const FLAME_SIZES = [[3, 9], [2.4, 5], [1.6, 2]]; // 퍼질수록 얇아지는 [고른 두께, 안쪽으로 뻗은 혀의 길이]
const FLAME_HALF = 4.6;           // 조각 하나의 폭의 절반
const FLAME_GAP = 8;              // 조각 사이의 간격
const FLAME_BOX = { w: 29, h: 20, ax: 14, ay: 10 };
const FLAME_COLORS = [[255, 252, 222], [255, 206, 84], [246, 138, 48]];
const DRAGON_LIFT = 38;           // 용이 나타나는 높이
const DRAGON_RISE = 8;            // 나타나며 떠오르는 거리
const DRAGON_FADE = 0.4;          // 마지막에 옅어지는 구간(전체 시간의 비율)

// 바람의 노래
const GUSTS = [{ radius: 18, lift: 4 }, { radius: 14, lift: 14 }]; // 몸을 감는 바람 줄기
const GUST_REACH = Math.max(...GUSTS.map(({ radius }) => radius));
const GUST_ARMS = 3;
const GUST_FRAMES = 8;            // 줄기 하나가 다음 줄기의 자리까지 가는 장면 수
const GUST_SPIN = 20;             // 1초에 넘기는 장면 수
const GUST_LIGHT = [240, 255, 250];
const GUST_COLOR = [126, 236, 206];
const NOTE_COUNT = 3;
const NOTE_RADIUS = 23;
const NOTE_SPEED = 2.6;           // 1초에 도는 각도(라디안)
const NOTE_LIFT = 13;
const NOTE_BOB = 3;

// 별의 축복
const DOME_BOX = { w: 41, h: 47, ax: 20, ay: 39 };
const DOME_RIM = [255, 248, 206];
const DOME_FILL = [255, 206, 84];
const HALO_RADIUS = 19;
const TWINKLE_COUNT = 4;
const TWINKLE_RADIUS = 20;
const TWINKLE_SPEED = 1.8;
const TWINKLE_FRAMES = 3;
const BLINK_RATE = 8;             // 끝나기 전에 금빛이 1초에 바뀌는 횟수
const BLINK_ALPHA = 0.2;

const PALETTE = {
  o: OUTLINE, w: [255, 255, 255], a: [84, 200, 120], b: [47, 154, 104], l: [150, 232, 150], y: [255, 208, 92],
  r: [214, 72, 52], f: [255, 150, 60], n: [244, 255, 248], m: [150, 240, 214]
};

// 정면을 보고 포효하는 용. 왼쪽 절반만 적고 뒤집어 붙인다
const DRAGON = [
  '..y.........',
  '..yy........',
  '..yyy.......',
  '...yyy.aaaaa',
  '...yyaaaaaaa',
  '.b..aaallaaa',
  '.bbaaaaaaaaa',
  '.baaooaaaaaa',
  '..aaowoaaaaa',
  '..aaooooaaaa',
  '..aaaoooaaaa',
  '.aaaaaaaaaob',
  '.abbaaaaaaaa',
  '.abwbbbbbbbb',
  '.abwrrrrwrrr',
  '..abrrffffff',
  '..abrfffyyyy',
  '...abrffyyyy',
  '...aabrrffff',
  '.....aaabbbb'
].map((half) => half + [...half].reverse().join(''));

const NOTES = [
  ['...nn.', '...nnn', '...n.n', '...n..', '.nnn..', 'nnnn..', '.nn...'],
  ['..mmmmm', '..mmmmm', '..m...m', '..m...m', 'mmm.mmm', 'mmm.mmm'],
  ['...ww.', '...www', '...w.w', '...w..', '.www..', 'wwww..', '.ww...']
];

const TWINKLES = [
  ['...w...', '...w...', '..yyy..', 'wwywyww', '..yyy..', '...w...', '...w...'],
  ['.......', '...w...', '..yyy..', '.wywyw.', '..yyy..', '...w...', '.......'],
  ['.......', '.......', '...y...', '..ywy..', '...y...', '.......', '.......']
];

/** 글자로 적은 그림을 묶음에 찍는다. hasOutline이면 둘레에 어두운 선을 둘러 풀밭에서 또렷하게 한다 */
function paintRows(atlas, group, index, rows, hasOutline) {
  const margin = hasOutline ? 1 : 0;
  const at = (x, y) => rows[y]?.[x] ?? '.';
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const col = x - margin;
      const row = y - margin;
      let letter = at(col, row);
      if (letter === '.') {
        const isEdge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => at(col + i, row + j) !== '.');
        if (!hasOutline || !isEdge) continue;
        letter = 'o';
      }
      const to = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(PALETTE[letter], to);
      atlas.data[to + 3] = 255;
    }
  }
}

/** 글자로 적은 그림들의 묶음. 발밑 자리는 그림의 한가운데다 */
function rowsGroup(page, pictures) {
  const w = Math.max(...pictures.map((rows) => rows[0].length)) + 2;
  const h = Math.max(...pictures.map((rows) => rows.length)) + 2;
  return page.painted({ w, h, ax: w >> 1, ay: h >> 1 }, pictures.length, (atlas, group, i) => {
    paintRows(atlas, group, i, pictures[i], true);
  });
}

/** 파도의 불꽃 조각. 기준점이 바깥 끝이고, 혀는 가운데 쪽으로 뻗는다. 번호는 두께 × FLAME_DIRS + 방향 */
function drawFlame(atlas, group, index) {
  const [body, tongue] = FLAME_SIZES[Math.floor(index / FLAME_DIRS)];
  const angle = ((index % FLAME_DIRS) / FLAME_DIRS) * TAU;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = (y + 0.5 - group.ay) / TILT;
      const depth = -(dx * cos + dy * sin);
      const side = Math.abs(dy * cos - dx * sin) / FLAME_HALF;
      if (depth < 0 || side > 1 || depth > body + tongue * (1 - side)) continue;
      const tone = depth < 1.7 ? 0 : (depth < body + tongue * 0.3 * (1 - side) ? 1 : 2);
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(FLAME_COLORS[tone], at);
      atlas.data[at + 3] = 255;
    }
  }
}

/** 몸을 감는 바람 줄기. 번호는 (줄기 × 장면 수 + 장면) × 2 + (몸 앞쪽이면 1) */
function drawGust(atlas, group, index) {
  const { radius } = GUSTS[Math.floor(index / 2 / GUST_FRAMES)];
  const frame = Math.floor(index / 2) % GUST_FRAMES;
  const isFront = index % 2 === 1;
  paintDisc(atlas, group, index, radius, (d, angle, x, y) => {
    if ((y >= group.ay) !== isFront) return null;
    const turn = (angle / TAU) * GUST_ARMS - frame / GUST_FRAMES;
    const along = turn - Math.floor(turn);       // 꼬리 0 → 머리 1
    if (along < 0.25 || radius - d > 0.8 + along * 2.6) return null;
    return along > 0.72 ? [GUST_LIGHT, 240] : [GUST_COLOR, Math.round(90 + along * 170)];
  });
}

/** 몸을 감싼 금빛. 속은 비워 두어 주인공과 뒤의 적이 그대로 보인다 */
function drawDome(atlas, group, index) {
  const cx = (group.w - 1) / 2;
  const cy = (group.h - 1) / 2;
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = (x - cx) / (group.w / 2);
      const dy = (y - cy) / (group.h / 2);
      const d = Math.hypot(dx, dy);
      if (d > 1) continue;
      let spot = null;
      if (d > 0.93) spot = [DOME_RIM, 235];
      else if (d > 0.84) spot = [DOME_FILL, 170];
      else if (d > 0.68 && (x + y) % 2) spot = [DOME_FILL, 90];
      else if (d > 0.5 && x % 2 && y % 2) spot = [DOME_FILL, 60];
      if (!spot) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(spot[0], at);
      atlas.data[at + 3] = spot[1];
    }
  }
}

/** 발밑의 금빛 원. 다섯 갈래 별이 옅게 비친다 */
function drawHalo(atlas, group, index) {
  paintDisc(atlas, group, index, HALO_RADIUS, (d, angle, x, y) => {
    if (HALO_RADIUS - d < 2) return [DOME_RIM, 210];
    const point = Math.abs((((angle / TAU) * 5 + 0.25) % 1 + 1) % 1 - 0.5) * 2; // 별 끝이 1
    const isStar = d < HALO_RADIUS * (0.38 + 0.52 * point * point);
    if (isStar) return [DOME_FILL, 170];
    return (x + y) % 2 ? [DOME_FILL, 80] : null;
  });
}

/** 필살기의 번호마다 굽는 그림 */
export const ULTIMATE_PAGES = {
  [ROAR]: {
    roar: (page) => ({
      flame: page.painted(FLAME_BOX, FLAME_SIZES.length * FLAME_DIRS, drawFlame),
      dragon: rowsGroup(page, [DRAGON])
    })
  },
  [SONG]: {
    song: (page) => ({
      gust: page.painted(groundBox(GUST_REACH), GUSTS.length * GUST_FRAMES * 2, drawGust),
      note: rowsGroup(page, NOTES)
    })
  },
  [BLESSING]: {
    blessing: (page) => ({
      halo: page.painted(groundBox(HALO_RADIUS), 1, drawHalo),
      dome: page.painted(DOME_BOX, 1, drawDome),
      twinkle: rowsGroup(page, TWINKLES)
    })
  }
};

export class UltimatePainter {
  constructor(renderer) {
    this.renderer = renderer;
  }

  /** 바닥에 깔리는 파도와 금빛 원 */
  drawGround({ ultimates }) {
    if (ultimates.roarLeft > 0) this._drawWave(ultimates);
    if (ultimates.blessingLeft <= 0) return;
    const { renderer } = this;
    renderer.ctx.globalAlpha = this._glow(ultimates.blessingLeft);
    renderer.put(renderer.sheet.get('blessing').halo, 0, renderer.centerX, renderer.centerY);
    renderer.ctx.globalAlpha = 1;
  }

  /** 주인공보다 먼저: 몸 뒤를 지나는 것 */
  drawBehind({ ultimates }) {
    if (ultimates.songLeft > 0) this._drawSong(false);
    if (ultimates.blessingLeft > 0) this._drawTwinkles(ultimates.blessingLeft, false);
  }

  /** 주인공 위에: 몸 앞을 지나는 것과 용 */
  drawFront({ ultimates }) {
    if (ultimates.songLeft > 0) this._drawSong(true);
    if (ultimates.blessingLeft > 0) {
      const { renderer } = this;
      renderer.ctx.globalAlpha = this._glow(ultimates.blessingLeft);
      renderer.put(renderer.sheet.get('blessing').dome, 0, renderer.centerX, renderer.centerY);
      renderer.ctx.globalAlpha = 1;
      this._drawTwinkles(ultimates.blessingLeft, true);
    }
    if (ultimates.roarLeft > 0) this._drawDragon(ultimates.roarLeft / ROAR_TIME);
  }

  /** 끝나기 전에 깜빡이는 금빛의 진하기 */
  _glow(left) {
    return left < BLESSING_WARN && Math.floor(left * BLINK_RATE) % 2 ? BLINK_ALPHA : 1;
  }

  _drawWave({ roarX, roarY, roarRadius, roarLeft }) {
    const { renderer } = this;
    const { flame } = renderer.sheet.get('roar');
    const size = Math.min(FLAME_SIZES.length - 1, Math.floor((1 - roarLeft / ROAR_TIME) * FLAME_SIZES.length));
    const count = Math.max(8, Math.ceil((TAU * roarRadius) / FLAME_GAP));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;
      renderer.put(
        flame, size * FLAME_DIRS + dirIndex(angle, FLAME_DIRS),
        renderer.screenX(roarX + Math.cos(angle) * roarRadius), renderer.screenY(roarY + Math.sin(angle) * roarRadius)
      );
    }
  }

  /** ratio는 남은 시간의 비율 1 → 0 */
  _drawDragon(ratio) {
    const { renderer } = this;
    const { ctx, k, centerX, centerY, sheet } = renderer;
    const rise = (1 - ratio * ratio) * DRAGON_RISE;
    ctx.globalAlpha = Math.min(1, ratio / DRAGON_FADE);
    renderer.put(sheet.get('roar').dragon, 0, centerX, centerY - Math.round((DRAGON_LIFT + rise) * k));
    ctx.globalAlpha = 1;
  }

  _drawSong(isFront) {
    const { renderer } = this;
    const { clock, k, centerX, centerY } = renderer;
    const { gust, note } = renderer.sheet.get('song');
    for (let i = 0; i < GUSTS.length; i++) {
      const frame = Math.floor(clock * GUST_SPIN + i * 3) % GUST_FRAMES;
      renderer.put(gust, (i * GUST_FRAMES + frame) * 2 + (isFront ? 1 : 0), centerX, centerY - GUSTS[i].lift * k);
    }
    for (let i = 0; i < NOTE_COUNT; i++) {
      const bob = Math.sin(clock * 5 + i * 2) * NOTE_BOB;
      this._orbit(note, i, clock * NOTE_SPEED + (i / NOTE_COUNT) * TAU, NOTE_RADIUS, NOTE_LIFT + bob, isFront);
    }
  }

  _drawTwinkles(left, isFront) {
    const { renderer } = this;
    const { clock } = renderer;
    const { twinkle } = renderer.sheet.get('blessing');
    renderer.ctx.globalAlpha = this._glow(left);
    for (let i = 0; i < TWINKLE_COUNT; i++) {
      const frame = Math.floor(clock * 6 + i * 1.7) % TWINKLE_FRAMES;
      const angle = clock * TWINKLE_SPEED + (i / TWINKLE_COUNT) * TAU;
      this._orbit(twinkle, frame, angle, TWINKLE_RADIUS, 8 + (i % 2) * 14, isFront);
    }
    renderer.ctx.globalAlpha = 1;
  }

  /** 주인공 둘레를 도는 것 하나. 몸 뒤를 지날 때와 앞을 지날 때를 나눠 그린다 */
  _orbit(group, index, angle, radius, lift, isFront) {
    const y = Math.sin(angle);
    if ((y >= 0) !== isFront) return;
    const { renderer } = this;
    const { k, centerX, centerY } = renderer;
    renderer.put(
      group, index, centerX + Math.round(Math.cos(angle) * radius * k),
      centerY + Math.round((y * radius * TILT - lift) * k)
    );
  }
}
