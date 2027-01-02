/**
 * 도트 서바이벌 - 펫 네 마리의 층별 도트 모형 (순수 계산 전용)
 *
 * 꼬마 요정, 아기 용, 달토끼는 용사를 가리지 않게 BODY_RADII에 맞춰 작게 그린다. 날개·귀·꼬리는 몸통 밖으로 나온다.
 * 그림의 메모리를 아끼려고 몸집은 세 가지(1~2단계, 3~4단계, 5단계)로만 만든다. 이끼 거북만은 등딱지가 곧 부딪히는
 * 범위라서 PET_RADII로 단계마다 따로 만든다. 다 자란 5단계는 왕관, 큰 뿔, 꽃처럼 꾸밈이 하나 더 붙는다.
 */

import { VoxelModel, C, hash3 } from './models.js';
import { FAIRY, DRAGON, TURTLE, RABBIT } from './ids.js';
import { PET_RADII, BODY_RADII, PET_STAGES } from './pets.js';

// 장면. 펫마다 뜻이 다르다
export const FAIRY_UP = 0;        // 날개를 편 모습, 조금 접은 모습, 뒤로 젖힌 모습
export const FAIRY_MID = 1;
export const FAIRY_BACK = 2;
export const DRAGON_STAND = 0;
export const DRAGON_LEFT = 1;
export const DRAGON_RIGHT = 2;
export const DRAGON_BREATH = 3;
export const TURTLE_LEFT = 0;
export const TURTLE_RIGHT = 1;
export const RABBIT_SIT = 0;
export const RABBIT_CROUCH = 1;
export const RABBIT_LEAP = 2;
export const RABBIT_CHEER = 3;

const SHARED_SIZES = [0, 0, 1, 1, 2];                 // 단계마다 쓰는 몸집
const SHARED_RADII = [(BODY_RADII[0] + BODY_RADII[1]) / 2, (BODY_RADII[2] + BODY_RADII[3]) / 2, BODY_RADII[4]];
const BIG_FACE = 4.6;             // 몸통이 이보다 크면 눈과 무늬를 크게 새긴다
const WING_FOLDS = [0.25, 0.55, 0.85];                // 요정의 날개가 뒤로 접힌 각도(라디안)

/** 앞에서 봤을 때 보이는 겉면을 칠한다. 둥근 작은 얼굴에서는 비스듬히 봤을 때 안쪽 칸까지 드러나므로 네 칸을 칠한다 */
function paintFace(m, x, z, color) {
  let y = m.half;
  while (y > 0 && !m.get(x, y, z)) y--;
  for (let k = 0; k < 4; k++) m.paint(x, y - k, z, color);
}

/** 두 칸 폭의 반짝이는 눈. gap은 가운데에서 눈의 바깥쪽 칸까지, tall은 눈의 높이 */
function addBigEyes(m, gap, z, tall, light = C.eyeLight) {
  [-1, 1].forEach((side) => {
    for (let k = 0; k < tall; k++) {
      paintFace(m, side * gap, z + k, C.petEye);
      paintFace(m, side * (gap - 1), z + k, C.petEye);
    }
    m.paintFront(side * gap, z + tall - 1, light);
  });
}

/** 얼굴 앞쪽에 눈 두 개를 찍는다. 몸집이 작으면 까만 점만 찍는다 */
function addEyes(m, r, z, light) {
  if (r > BIG_FACE) {
    addBigEyes(m, 3, z, 3, light);
    return;
  }
  [-2, 2].forEach((x) => {
    m.paintFront(x, z, C.petEye);
    m.paintFront(x, z + 1, C.petEye);
  });
}

/** 옆에서 봤을 때 가장 먼저 닿는 칸을 칠한다. side는 1이면 오른쪽 */
function paintSide(m, side, y, z, color) {
  let x = side * m.half;
  while (x && !m.get(x, y, z)) x -= side;
  m.paint(x, y, z, color);
}

/** 눈 아래 바깥쪽의 발그레한 볼 */
function addCheeks(m, r, z) {
  const gap = Math.round(r * 0.72);
  [-gap, gap].forEach((x) => m.paintFront(x, z, C.blush));
}

/** 머리에 쓴 작은 금관 */
function addCrown(m, y, z, radius) {
  const r = Math.max(1.6, radius);
  m.fill(-4, 4, y - 4, y + 4, z, z + 2, (x, py, pz) => {
    const d = Math.hypot(x, py - y);
    if (d > r + 0.4 || d < r - 1) return 0;
    if (pz === z) return C.gold;
    return (x + py - y) % 2 === 0 ? C.starGoldTip : 0;
  });
}

/* ──────────────────────────────────────────
   꼬마 요정: 분홍 머리, 풀잎 옷, 빛나는 나비 날개
   ────────────────────────────────────────── */
function buildFairy(r, frame, isGrown) {
  const span = r * (isGrown ? 1.65 : 1.45);
  const m = new VoxelModel(Math.ceil(span) + 2, Math.ceil(r * 3.2) + 3);
  const head = r * 1.85;
  const fold = WING_FOLDS[frame];

  // 날개: 위쪽 큰 잎과 아래쪽 작은 잎. 접히면 등 뒤로 모인다
  const lobes = [[span * 0.52, r * 1.05, span * 0.5, r * 0.95], [span * 0.38, -r * 0.35, span * 0.36, r * 0.62]];
  [-1, 1].forEach((side) => {
    lobes.forEach(([cd, ch, rd, rh]) => {
      for (let d = 0.6; d <= span; d += 0.5) {
        for (let h = -r; h <= r * 2; h += 0.5) {
          const edge = ((d - cd) / rd) ** 2 + ((h - ch) / rh) ** 2;
          if (edge > 1) continue;
          const x = Math.round(side * (0.6 + d * Math.cos(fold)));
          const y = Math.round(-r * 0.55 - d * Math.sin(fold));
          const z = Math.round(r * 1.25 + h);
          const color = edge > 0.55 ? C.fairyWingTip : C.fairyWing;
          m.fill(x, x, y - 1, y + 1, z, z, color); // 비스듬히 봐도 틈이 나지 않게 두껍게 한다
        }
      }
    });
  });

  // 풀잎 옷과 발
  const waist = Math.round(r * 1.2);
  m.fill(-r, r, -r, r, 1, waist, (x, y, z) => {
    const wide = r * (0.84 - 0.4 * ((z - 1) / waist));
    const isLeaf = z > 2 || Math.floor((Math.atan2(y, x) + Math.PI) * 1.3) % 2 === 0;
    return Math.hypot(x, y) <= wide && isLeaf ? C.fairyDress : 0;
  });
  [-1, 1].forEach((side) => m.set(side, 0, 0, C.skin));

  // 큰 머리. 앞은 얼굴이고 뒤와 위는 머리카락
  m.blob(0, 0, head, r * 1.08, r, r * 0.98, (x, y, z) => {
    const isFace = y > r * 0.15 && z < head + r * 0.5 - (Math.abs(x + 1) % 4 < 2 ? 0 : 1) && Math.abs(x) < r * 0.9;
    return isFace ? C.skin : C.fairyHair;
  });
  // 양쪽으로 묶은 머리
  [-1, 1].forEach((side) => m.blob(side * r * 0.95, -0.6, head + r * 0.45, r * 0.42, r * 0.42, r * 0.48, C.fairyHair));
  addEyes(m, r, Math.round(head - r * 0.35));
  addCheeks(m, r, Math.round(head - r * 0.35) - 1);
  if (isGrown) addCrown(m, 0, Math.round(head + r * 0.9), r * 0.5);
  return m;
}

/* ──────────────────────────────────────────
   아기 용: 목 없이 큰 머리, 짧은 주둥이, 박쥐 같은 날개, 등에서 꼬리까지 이어지는 지느러미
   ────────────────────────────────────────── */
// 날개 한쪽. 왼쪽 칸이 등에 붙는 쪽이다. b는 뼈대, m은 막. 바깥 위쪽이 뾰족하고 아래는 물결처럼 파인다
const DRAGON_WINGS = [
  ['.....b', '...bbb', 'bbbmmb', 'mmmmm.', 'mm.m..'],
  ['......b', '....bbb', '..bbmmb', 'bbmmmmb', 'mmmmmm.', 'mmmmm..', 'mm.m...']
];

function addDragonWings(m, r, rows, isUp) {
  const top = Math.round(r * 1.75) + (isUp ? 1 : 0);
  rows.forEach((row, k) => {
    [...row].forEach((dot, d) => {
      if (dot === '.') return;
      const y = -Math.round(r * 0.6 + d * 0.3);
      const color = dot === 'b' ? C.dragonSpike : C.dragonWing;
      const drop = isUp ? k : k + (d > 3 ? 1 : 0); // 내릴 때는 바깥쪽이 처진다
      [-1, 1].forEach((side) => {
        const x = side * (Math.round(r * 0.55) + d);
        m.fill(x, x, y - 1, y, top - drop, top - drop, color);
      });
    });
  });
}

/** 머리에서 꼬리까지 이어지는 뾰족한 지느러미. 등 쪽 겉면과 머리·꼬리의 윗면을 따라 세운다 */
function addDragonFin(m, front) {
  const { half, height } = m;
  const body = m.data.slice();    // 세운 지느러미 위에 또 세우지 않도록 처음 모습을 본다
  const isBody = (y, z) => y >= -half && z >= 0 && z < height && body[m.index(0, y, z)] !== 0;
  for (let y = -half; y <= front; y++) {
    let top = height - 1;
    while (top >= 0 && !isBody(y, top)) top--;
    if (top < 0) continue;
    const tall = [3, 2, 1, 0][(y + half) % 4];
    if (tall) m.fill(0, 0, y, y, top + 1, top + tall, C.dragonSpike);
  }
  for (let z = 3; z < height; z++) {
    let y = -half;
    while (y < 0 && !isBody(y, z)) y++;
    const long = [3, 2, 1, 0][z % 4];
    if (y < 0 && long) m.fill(0, 0, y - long, y - 1, z, z, C.dragonSpike);
  }
}

function buildDragon(r, frame, isGrown) {
  const m = new VoxelModel(Math.ceil(r * 1.9) + 2, Math.ceil(r * 3.4) + 4);
  const isBreath = frame === DRAGON_BREATH;
  const step = { [DRAGON_LEFT]: -1, [DRAGON_RIGHT]: 1 }[frame] ?? 0;

  // 통통한 꼬리는 끝이 살짝 들린다
  for (let t = 0; t <= 1; t += 0.12) {
    const wide = r * 0.5 * (1 - t) + 0.8;
    m.blob(step * t, -r * (0.6 + t), 1.8 + t * t * r * 0.6, wide, wide, wide, C.dragonBody);
  }
  // 동그란 몸과 짧은 발. 앞은 크림색 배
  m.blob(0, 0, r * 0.8, r * 0.98, r * 0.95, r * 0.85, (x, y) => (
    y > r * 0.25 && Math.abs(x) < r * 0.62 ? C.dragonBelly : C.dragonBody
  ));
  [-1, 1].forEach((side) => {
    const isUp = side === step;
    m.blob(side * r * 0.55, r * 0.35 + (isUp ? 1.6 : 0), isUp ? 1.8 : 0.8, 1.6, 2, 1.4, C.dragonBody);
  });

  // 목 없이 얹힌 큰 머리와 짧고 둥근 주둥이. 불을 뿜을 때는 앞으로 내민다
  const hy = r * (isBreath ? 0.45 : 0.2);
  const hz = r * (isBreath ? 1.85 : 1.95);
  m.blob(0, hy, hz, r * 1.1, r, r * 0.96, C.dragonBody);
  const noseY = hy + r * 0.92;
  const noseZ = hz - r * 0.42;
  m.blob(0, noseY, noseZ, r * 0.62, r * 0.5, r * 0.36, C.dragonSnout);
  if (isBreath) m.blob(0, noseY + r * 0.25, noseZ - r * 0.1, r * 0.4, r * 0.4, r * 0.34, C.flame);
  addDragonFin(m, Math.round(hy - r * 0.1));
  addDragonWings(m, r, DRAGON_WINGS[isGrown ? 1 : 0], step !== 0 || isBreath);

  // 크고 반짝이는 눈과 콧구멍 두 점
    addBigEyes(m, 3, Math.round(hz), isGrown ? 4 : 3); // 주둥이에 가리지 않는 높이
  if (!isBreath) [-1, 1].forEach((side) => m.paintFront(side, Math.round(noseZ + r * 0.14), C.dragonNose));

  // 뒤로 휜 짧은 뿔. 다 자라면 굵고 길어진다
  const horn = isGrown ? 3 : 2;
  for (let k = 0; k <= horn; k += 0.5) {
    const wide = (isGrown ? 1.6 : 1.2) * (1 - (k / horn) * 0.5);
    [-1, 1].forEach((side) => {
      m.blob(side * (r * 0.62 + k * 0.45), hy - r * 0.2 - k, hz + r * 0.8 + k * 0.5, wide, wide, wide, C.dragonHorn);
    });
  }
  return m;
}

/* ──────────────────────────────────────────
   이끼 거북: 청록 등딱지에 크림색 테두리, 이끼와 작은 꽃. 등딱지의 바깥 끝이 판정과 같다
   ────────────────────────────────────────── */
function buildTurtle(r, frame, isGrown) {
  const m = new VoxelModel(Math.ceil(r) + 6, Math.ceil(r * 1.5) + (isGrown ? 8 : 4));
  const side0 = frame === TURTLE_LEFT ? 1 : -1;

  // 네 발. 대각선끼리 함께 나간다
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const swing = sx * sy === side0 ? 1.2 : -0.6;
    m.blob(sx * r * 0.72, sy * r * 0.66 + swing, 0.9, 1.6, 1.8, 1.5, C.turtleSkin);
  });
  m.fill(0, 0, -r - 2, -r, 1, 2, C.turtleSkin);

  // 등딱지: 바닥 둘레는 크림색 테두리, 위는 둥근 지붕
  const top = Math.round(r * 1.35);
  for (let k = 0; k <= top; k++) {
    const t = k / top;
    const wide = k < 2 ? r + 0.3 : (r - 0.4) * Math.sqrt(1 - t ** 2.2) + 0.5;
    m.fill(-r - 1, r + 1, -r - 1, r + 1, 2 + k, 2 + k, (x, y) => {
      if (Math.hypot(x, y) > wide) return 0;
      if (k < 2) return C.turtleRim;
      const isSeam = Math.abs(Math.sin(Math.atan2(y, x) * 2.5)) < 0.2 && t < 0.72;
      return isSeam ? C.turtleSeam : C.turtleShell;
    });
  }

  // 꼭대기의 이끼. 가장자리가 들쭉날쭉하다
  m.fill(-r, r, -r, r, 3, 2 + top, (x, y, z) => {
    if (!m.get(x, y, z)) return 0;
    const low = 2 + top * 0.68 + hash3(Math.floor(Math.atan2(y, x) * 2.2), 5, 3) * 2.4 - 1.2;
    return z >= low ? C.turtleMoss : 0;
  });
  // 작은 꽃. 어릴 때는 한 송이만 피고, 다 자라면 꼭대기에 큰 꽃이 핀다
  const spots = [[-r * 0.55, r * 0.2], [r * 0.5, -r * 0.45], [r * 0.4, r * 0.5]];
  spots.slice(0, r > 5.5 ? 3 : 1).forEach(([fx, fy], i) => {
    const x = Math.round(fx);
    const y = Math.round(fy);
    let z = 2 + top;
    while (z > 2 && !m.get(x, y, z)) z--;
    m.fill(x - 1, x + 1, y - 1, y + 1, z + 1, z + 1, (a, b) => (
      a === x || b === y ? (i % 2 ? C.petalWhite : C.turtleFlower) : 0
    ));
    m.set(x, y, z + 1, C.petalYellow);
    m.set(x, y, z + 2, C.petalYellow);
  });
  if (isGrown) {
    const z = 3 + top;
    m.fill(0, 0, 0, 0, z, z + 2, C.turtleMoss);
    m.fill(-4, 4, -4, 4, z + 2, z + 3, (x, y) => {
      const petal = 2.4 + 1.3 * Math.abs(Math.cos(Math.atan2(y, x) * 2.5));
      return Math.hypot(x, y) <= petal ? C.turtleFlower : 0;
    });
    m.fill(-1, 1, -1, 1, z + 4, z + 4, C.petalYellow);
  }

  // 앞으로 내민 동그란 머리
  const hy = r + 1;
  const head = Math.max(2.7, r * 0.55);
  m.blob(0, hy, head + 0.6, head, head, head, C.turtleSkin);
  // 늘 옆으로 돌아다니므로 눈이 옆면까지 이어지게 한다
  const gap = Math.max(1, Math.round(head * 0.5));
  const eyeZ = Math.round(head * 1.1);
  for (let k = 0; k < (r > 5.5 ? 3 : 1); k++) {
    const color = k === 2 ? C.eyeLight : C.petEye;
    [-1, 1].forEach((side) => {
      m.paintFront(side * gap, eyeZ + k, color);
      paintSide(m, side, Math.round(hy + head * 0.4), eyeZ + k, color);
    });
  }
  return m;
}

/* ──────────────────────────────────────────
   달토끼: 흰 털, 긴 귀, 이마와 등의 초승달
   ────────────────────────────────────────── */
// 장면마다의 [몸이 늘어난 길이, 몸의 높이, 귀가 뒤로 누운 정도]
const RABBIT_POSES = [[0, 1, 0.15], [0, 0.82, 0.4], [1.6, 0.9, 0.85], [-0.6, 1.25, 0]];

// 털에 새긴 초승달. 위에서부터 적는다. 둥근 이마에서도 좌우가 고르게 보이도록 누운 달로 한다
const MOON_MARKS = [['#.#', '.#.'], ['#...#', '.###.']];
// 다 자란 달토끼가 이마에 쓴 초승달 관
const MOON_CROWN = ['#...#', '##.##', '.###.'];

/** 앞이나 뒤에서 봤을 때 보이는 겉면에 초승달을 새긴다. z는 가장 아래 칸의 층 */
function addMoonMark(m, z, isBig, isFront) {
  const rows = MOON_MARKS[isBig ? 1 : 0];
  rows.forEach((row, k) => {
    [...row].forEach((dot, i) => {
      if (dot !== '#') return;
      const x = i - (row.length >> 1);
      const at = z + rows.length - 1 - k;
      if (isFront) {
        m.paintFront(x, at, C.rabbitMoon);
        return;
      }
      let y = -m.half;
      while (y < 0 && !m.get(x, y, at)) y++;
      m.paint(x, y, at, C.rabbitMoon);
      m.paint(x, y + 1, at, C.rabbitMoon);
    });
  });
}

function addMoonCrown(m, y, z) {
  MOON_CROWN.forEach((row, k) => {
    [...row].forEach((dot, i) => {
      if (dot === '#') m.fill(i - 2, i - 2, y, y + 1, z + 2 - k, z + 2 - k, C.rabbitMoon);
    });
  });
}

function buildRabbit(r, frame, isGrown) {
  const m = new VoxelModel(Math.ceil(r * 1.35) + 2, Math.ceil(r * 4) + 2);
  const [stretch, tall, lean] = RABBIT_POSES[frame];
  const isCheer = frame === RABBIT_CHEER;

  // 뒷발과 앞발. 기뻐할 때는 앞발을 번쩍 든다
  [-1, 1].forEach((side) => {
    m.blob(side * r * 0.52, stretch ? -r * 0.95 : r * 0.1, 0.9, 1.6, 2.3, 1.4, C.rabbitFur);
    if (isCheer) m.blob(side * (r + 0.6), r * 0.3, r * 1.9, 1.3, 1.3, 2.2, C.rabbitFur);
    else m.blob(side * r * 0.4, r * 0.85 + stretch, stretch ? 2 : 0.9, 1.2, 1.5, 1.3, C.rabbitFur);
  });

  // 동그란 몸과 솜꼬리
  const bz = r * 0.75 * tall + 0.5;
  m.blob(0, -r * 0.1, bz, r, r + stretch * 0.6, r * 0.8 * tall, C.rabbitFur);
  m.blob(0, -r * 1.1 - stretch * 0.6, bz + 0.6, 1.8, 1.7, 1.8, C.rabbitFur);

  // 머리와 귀
  const hy = r * 0.4 + stretch;
  const hz = bz + r * (isCheer ? 1.2 : 1.05);
  m.blob(0, hy, hz, r * 1.08, r * 0.9, r * 0.84, C.rabbitFur);
  const ear = Math.round(r * 1.25);
  [-1, 1].forEach((side) => {
    for (let k = 0; k <= ear; k++) {
      const x = side * Math.round(r * 0.5 + (k / ear) * 0.6);
      const y = Math.round(hy - r * 0.2 - k * lean);
      const z = Math.round(hz + r * 0.6 + k * (1 - lean * 0.45));
      const isTip = k === ear;
      m.fill(x - (isTip ? 0 : 1), x + (isTip ? 0 : 1), y - 1, y + 1, z, z, C.rabbitFur);
      if (k > 0 && !isTip) m.set(x, y + 1, z, C.rabbitEar);
    }
  });

  const ez = Math.round(hz - r * 0.3);
  addEyes(m, r, ez, C.petEye);    // 흰 털에서는 흰 반짝임이 눈을 이지러뜨린다
  addCheeks(m, r, ez - 1);
  m.paintFront(0, ez - 1, C.rabbitEar);
  // 이마와 등의 초승달. 뒤에서 봐도 달토끼로 알아본다
  addMoonMark(m, Math.round(bz - r * 0.1), r > BIG_FACE, false);
  if (isGrown) addMoonCrown(m, Math.round(hy + r * 0.45), Math.round(hz + r * 0.7));
  else addMoonMark(m, Math.round(hz + r * 0.4), r > BIG_FACE, true);
  return m;
}

const BUILDERS = {
  [FAIRY]: { frames: 3, build: buildFairy },
  [DRAGON]: { frames: 4, build: buildDragon },
  [TURTLE]: { frames: 2, build: buildTurtle, isExact: true },
  [RABBIT]: { frames: 4, build: buildRabbit }
};

/** 펫의 장면 수 */
export const petFrames = (id) => BUILDERS[id].frames;

/** 펫을 그릴 몸집의 반지름 목록 */
export const petRadii = (id) => (BUILDERS[id].isExact ? PET_RADII : SHARED_RADII);

/** stage단계(1부터)의 펫이 쓰는 몸집의 번호 */
export const petSizeOf = (id, stage) => (BUILDERS[id].isExact ? stage - 1 : SHARED_SIZES[stage - 1]);

export function buildPet(id, size, frame) {
  const radii = petRadii(id);
  return BUILDERS[id].build(radii[size], frame, size === petSizeOf(id, PET_STAGES));
}
