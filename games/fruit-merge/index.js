/**
 * 🍉 fruit-merge/index.js
 *
 * 과일 합치기 — 화면, 조작, 진행 담당
 * 물리와 합치기 규칙은 logic/world.js, 소리는 utils/sound.js가 맡는다.
 *
 * 충돌은 모두 원으로 계산되므로 과일 몸통도 반지름 r의 원으로만 그린다.
 * 잎과 꼭지는 원 안쪽에 그려서, 닿아 보이면 실제로 닿은 것이 되게 한다.
 */

import { World, WIDTH, HEIGHT, LINE_Y, DROP_Y, RADII, ANTIGRAV_TIME } from './logic/world.js';
import { FruitSound } from './utils/sound.js';

export const meta = {
  id: 'fruit-merge',
  title: '과일 합치기 (Fruit Merge)',
  description: '우주에서 과일을 떨어뜨려 같은 과일끼리 합치세요! 수박까지 키우는 무한 점수 도전',
  author: 'Antigravity Team',
  category: '퍼즐 / 아케이드',
  icon: '🍉',
  thumbnailColor: 'linear-gradient(135deg, #312e81 0%, #a855f7 50%, #22c55e 100%)',
  version: '1.0.0',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const STORAGE_BEST_KEY = 'arcade_fruit_merge_best_score';
const STORAGE_SAVE_KEY = 'arcade_fruit_merge_save';
const SAVE_VERSION = 1;
const SAVE_INTERVAL = 3;          // 떨어뜨린 뒤 저장하는 최소 간격(초)

// 진행 (단위: 초)
const DROP_WEIGHTS = [32, 26, 20, 13, 9]; // 떨어지는 0~4단계의 나올 비율
const DROP_DELAY = 0.5;           // 떨어뜨린 뒤 다음 과일까지
const DROP_BUFFER = 0.2;          // 다음 과일이 나오기 직전의 입력은 기억했다가 실행
const COMBO_WINDOW = 1.2;         // 이 안에 이어 합치면 콤보
const COMBO_MAX = 10;             // 점수 배수 상한
const WARNING_INTERVAL = 1;       // 경고음 간격
const RESUME_PAUSE = 0.8;         // 이어하기 직후 상황을 볼 수 있게 멈춰 두는 시간
const HIT_SOUND_INTERVAL = 0.05;
const RESTART_GUARD_MS = 600;     // 게임 오버 직후 실수로 다시 시작하는 것을 막는 시간

// 흔들기
const SHAKE_START = 1;
const SHAKE_MAX = 3;
const SHAKE_CHARGE = 1000;        // 이만큼 점수를 얻을 때마다 1개
const SHAKE_QUAKE = { amp: 10, time: 0.85 }; // 물리의 흔들기와 같은 길이
const QUAKE_HZ = 5;               // 1초에 좌우로 오가는 횟수

// 반중력
const ANTIGRAV_START = 1;
const ANTIGRAV_MAX = 2;
const ANTIGRAV_CHARGE = 1500;     // 이만큼 점수를 얻을 때마다 1개

// 키보드 조준 (단위: 논리 px/초)
const KEY_SPEED_MIN = 130;
const KEY_SPEED_MAX = 480;
const KEY_ACCEL_TIME = 0.4;
const KEY_NUDGE = 3;              // 짧게 눌러도 이만큼은 움직인다

// 효과
const POP_TIME = 0.16;            // 합쳐진 과일이 커지는 시간
const HELD_IN_TIME = 0.14;
const PARTICLE_MAX = 130;
const PARTICLE_BASE = 6;
const PARTICLE_PER_LEVEL = 2;
const POPUP_MAX = 14;
const RING_MAX = 10;
const QUAKE_LEVEL = 7;            // 이 단계부터 합칠 때 화면이 살짝 흔들린다

// 캔버스에 담는 범위: 상자 안쪽 + 벽 두께와 번지는 빛의 자리 (논리 px)
const WALL = 5;
const PAD_X = 10;
const PAD_TOP = 4;
const PAD_BOTTOM = 10;
const VIEW_W = WIDTH + PAD_X * 2;
const VIEW_H = HEIGHT + PAD_TOP + PAD_BOTTOM;
const GLOW = 5;                   // 과일 바깥으로 번지는 빛의 폭
const MAX_DPR = 3;

// 화면 배치: 기준 단위(u)의 배수. style.css의 높이와 같아야 한다
const UNIT_MAX = 24;
const UNIT_MIN_STACK = 10;
const UNIT_MIN_SIDE = 7;
const HEADER_U = 4.2;
const ORDER_U = 2.8;
const GAP_U = 0.5;
const SIDE_PANEL_U = 16;
const SIDE_GAP_U = 1;
const SIDE_HEIGHT_U = 30;         // 옆 패널 전체 높이
const SIDE_ORDER_CELL_U = 3.5;
const SIDE_PREFER_RATIO = 1.05;   // 가로 배치의 상자가 이만큼 더 크면 가로 배치를 쓴다

const FONT = "'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
const TAU = Math.PI * 2;

/* ──────────────────────────────────────────
   작은 도우미
   ────────────────────────────────────────── */
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));
const format = (n) => Math.round(n).toLocaleString('ko-KR');
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const isLevel = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const asCount = (n, fallback = 0) => (Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback);

/** 항상 같은 순서를 주는 난수. 별과 무늬가 그릴 때마다 바뀌지 않게 한다 */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null; // 비공개 모드 등에서 저장소를 못 써도 게임은 돌아간다
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (e) { /* 저장 실패는 무시 */ }
}

function loadBest() {
  const value = parseInt(readStorage(STORAGE_BEST_KEY) || '0', 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function randomDrop() {
  let pick = Math.random() * DROP_WEIGHTS.reduce((a, b) => a + b, 0);
  for (let level = 0; level < DROP_WEIGHTS.length; level++) {
    pick -= DROP_WEIGHTS[level];
    if (pick < 0) return level;
  }
  return 0;
}

/**
 * 컨테이너 크기에 맞는 배치를 고른다. scale은 논리 1px이 화면에서 차지하는 CSS px.
 * 세로 배치(위아래)와 가로 배치(상자 옆 패널) 중 상자가 더 커지는 쪽을 쓴다.
 */
function computeLayout(width, height) {
  // 상자를 3% 넘게 줄이지 않는 범위에서 가장 큰 글자 단위를 고른다
  const search = (min, max, scaleOf) => {
    const best = scaleOf(min);
    let unit = min;
    while (unit + 0.5 <= max && scaleOf(unit + 0.5) >= best * 0.97) unit += 0.5;
    return { unit, scale: scaleOf(unit) };
  };

  const stackMin = clamp(UNIT_MIN_STACK, Math.min(width / 34, height / 48), 18);
  const stack = search(stackMin, clamp(stackMin, width / 29, UNIT_MAX), (u) => Math.min(
    width / VIEW_W,
    (height - u * (HEADER_U + ORDER_U + GAP_U * 2)) / VIEW_H
  ));

  const sideFit = height / SIDE_HEIGHT_U;
  const sideMin = clamp(UNIT_MIN_SIDE, Math.min(width / 60, sideFit), 18);
  const side = search(sideMin, clamp(sideMin, sideFit, UNIT_MAX), (u) => Math.min(
    (width - u * (SIDE_PANEL_U + SIDE_GAP_U)) / VIEW_W,
    height / VIEW_H
  ));

  const isSide = side.scale > stack.scale * SIDE_PREFER_RATIO;
  const picked = isSide ? side : stack;
  return { isSide, unit: picked.unit, scale: Math.max(0.2, picked.scale) };
}

/* ──────────────────────────────────────────
   과일 그림
   좌표는 모두 반지름 1인 원 기준이고, 원 밖은 잘라 낸다.
   ────────────────────────────────────────── */
function oval(c, x, y, rx, ry, angle, fill) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}

function curve(c, points, color, width) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  c.quadraticCurveTo(points[2], points[3], points[4], points[5]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

/** 밑동(x, y)에서 angle 방향으로 뻗는 잎 */
function leaf(c, x, y, length, width, angle, fill = '#4ade80', vein = '#166534') {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(length * 0.45, -width, length, 0);
  c.quadraticCurveTo(length * 0.45, width, 0, 0);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = vein;
  c.lineWidth = 0.028;
  c.lineJoin = 'round';
  c.stroke();
  c.beginPath();
  c.moveTo(length * 0.12, 0);
  c.lineTo(length * 0.78, 0);
  c.stroke();
  c.restore();
}

/** 같은 밑동에서 여러 잎이 퍼지는 꽃받침. angles는 도 단위(위쪽이 -90) */
function calyx(c, x, y, length, width, angles, fill, vein) {
  angles.forEach((deg) => leaf(c, x, y, length, width, deg * Math.PI / 180, fill, vein));
}

/** 꼭지가 박힌 오목한 자리 */
function dimple(c, y, rx, ry, color) {
  oval(c, 0, y, rx, ry, 0, color);
}

/** 공 표면의 세로줄. phi는 경도, spread는 줄의 반폭 */
function meridian(c, phi, spread, jag, seed, fill) {
  const steps = 40;
  const side = (sign) => (i) => {
    const t = (i / steps - 0.5) * Math.PI;
    const wave = 1 + jag * Math.sin(t * 13 + seed * 2.1 + sign);
    const x = Math.sin(clamp(-1.57, phi + sign * spread * wave, 1.57)) * Math.cos(t);
    return [x, Math.sin(t)];
  };
  c.beginPath();
  for (let i = 0; i <= steps; i++) c.lineTo(...side(1)(i));
  for (let i = steps; i >= 0; i--) c.lineTo(...side(-1)(i));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

function speckles(c, seed, count, size, color, skipFace) {
  const rng = seeded(seed);
  for (let i = 0; i < count; i++) {
    const a = rng() * TAU;
    const d = Math.sqrt(rng()) * 0.92;
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d;
    const s = size * (0.6 + rng() * 0.8);
    if (skipFace && Math.abs(x) < 0.5 && y > -0.12 && y < 0.5) continue;
    oval(c, x, y, s, s, 0, color);
  }
}

/** 표정: 눈(점·웃음), 볼, 입(미소·활짝) */
function face(c, { y = 0.16, size = 1, eyes = 'dot', mouth = 'smile', ink = '#3b0a1e', cheek = 'rgba(255, 90, 130, 0.6)' }) {
  c.save();
  c.translate(0, y);
  c.scale(size, size);
  c.lineCap = 'round';
  c.strokeStyle = ink;
  [-1, 1].forEach((side) => {
    oval(c, side * 0.44, 0.13, 0.1, 0.065, 0, cheek);
    if (eyes === 'happy') {
      c.beginPath();
      c.arc(side * 0.28, 0.03, 0.095, Math.PI * 1.08, Math.PI * 1.92);
      c.strokeStyle = ink;
      c.lineWidth = 0.055;
      c.stroke();
    } else {
      oval(c, side * 0.28, 0, 0.078, 0.095, 0, ink);
      oval(c, side * 0.28 - 0.024, -0.035, 0.03, 0.034, 0, '#fff');
    }
  });
  c.beginPath();
  if (mouth === 'open') {
    c.moveTo(-0.13, 0.1);
    c.quadraticCurveTo(0, 0.13, 0.13, 0.1);
    c.quadraticCurveTo(0.1, 0.28, 0, 0.28);
    c.quadraticCurveTo(-0.1, 0.28, -0.13, 0.1);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
    oval(c, 0, 0.225, 0.06, 0.035, 0, '#fb7185');
  } else {
    c.arc(0, 0.06, 0.105, Math.PI * 0.14, Math.PI * 0.86);
    c.strokeStyle = ink;
    c.lineWidth = 0.05;
    c.stroke();
  }
  c.restore();
}

/**
 * 단계별 색과 무늬.
 * light·base·dark는 몸통 색, neon은 테두리와 번지는 빛의 색이다.
 */
const FRUITS = [
  {
    name: '체리', light: '#ff5c8f', base: '#e0115f', dark: '#7a0636', neon: '#ff6fa3',
    face: { y: 0.2, size: 1.35 },
    draw(c) {
      dimple(c, -0.56, 0.3, 0.13, 'rgba(90, 0, 40, 0.65)');
      curve(c, [0, -0.54, 0.02, -0.8, 0.26, -0.92], '#a3e635', 0.12);
      leaf(c, 0.05, -0.68, 0.62, 0.3, -0.12, '#4ade80');
    }
  },
  {
    name: '딸기', light: '#ff8a80', base: '#ff3341', dark: '#a30d25', neon: '#ff8a8a',
    face: { y: 0.2, size: 1.2, mouth: 'open' },
    draw(c) {
      [[-0.66, -0.2], [0.66, -0.2], [-0.8, 0.22], [0.8, 0.22], [-0.56, 0.62], [0.56, 0.62],
        [0, 0.74], [-0.3, -0.16], [0.3, -0.16], [0, -0.02], [-0.28, 0.84], [0.28, 0.84]]
        .forEach(([x, y]) => oval(c, x, y, 0.042, 0.072, x * 0.4, '#fde68a'));
      calyx(c, 0, -0.84, 0.6, 0.24, [168, 132, 90, 48, 12], '#4ade80', '#15803d');
      oval(c, 0, -0.86, 0.13, 0.08, 0, '#86efac');
    }
  },
  {
    name: '포도', light: '#b07cff', base: '#7c2fe8', dark: '#3b0b86', neon: '#c89bff',
    face: { y: 0.1, size: 1.1, ink: '#1e0545', cheek: 'rgba(255, 130, 220, 0.65)' },
    draw(c) {
      oval(c, 0, 0, 1, 1, 0, '#4a139c');
      const grape = (x, y, r) => {
        const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
        g.addColorStop(0, '#d3b1ff');
        g.addColorStop(0.45, '#9447f5');
        g.addColorStop(1, '#5a1cb8');
        oval(c, x, y, r, r, 0, g);
      };
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + Math.PI / 2;
        grape(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.3);
      }
      grape(0, 0.1, 0.56);
      leaf(c, 0.02, -0.66, 0.56, 0.3, Math.PI + 0.12, '#4ade80');
      leaf(c, -0.02, -0.66, 0.56, 0.3, -0.12, '#86efac');
      curve(c, [0, -0.62, 0.02, -0.8, -0.05, -0.93], '#a3e635', 0.09);
    }
  },
  {
    name: '귤', light: '#ffd35c', base: '#ffa012', dark: '#c25a00', neon: '#ffc861',
    face: { y: 0.18, size: 1.05, eyes: 'happy', ink: '#4a1d00' },
    draw(c) {
      speckles(c, 11, 46, 0.024, 'rgba(180, 80, 0, 0.5)', true);
      dimple(c, -0.62, 0.3, 0.12, 'rgba(180, 80, 0, 0.45)');
      calyx(c, 0, -0.64, 0.22, 0.13, [-162, -90, -18, 54, 126], '#65a30d', '#365314');
      leaf(c, 0.04, -0.68, 0.58, 0.26, 0.1, '#4ade80');
    }
  },
  {
    name: '사과', light: '#ff6b5e', base: '#e5141e', dark: '#7f0312', neon: '#ff7b7b',
    face: { y: 0.18, size: 0.95, mouth: 'open' },
    draw(c) {
      speckles(c, 5, 34, 0.018, 'rgba(255, 220, 150, 0.55)', true);
      // 꼭지 둘레의 노르스름한 결
      [-1, -0.72, -0.4, 0.4, 0.72, 1].forEach((x) => {
        curve(c, [x * 0.4, -0.56, x * 0.62, -0.42, x * 0.7, -0.16], 'rgba(255, 196, 110, 0.32)', 0.05);
      });
      const g = c.createRadialGradient(0, -0.62, 0.02, 0, -0.62, 0.44);
      g.addColorStop(0, 'rgba(70, 0, 8, 0.85)');
      g.addColorStop(1, 'rgba(70, 0, 8, 0)');
      oval(c, 0, -0.62, 0.44, 0.2, 0, g);
      curve(c, [0, -0.58, 0.01, -0.78, 0.1, -0.93], '#a16207', 0.085);
      leaf(c, 0.05, -0.74, 0.5, 0.24, 0.12, '#4ade80');
    }
  },
  {
    name: '배', light: '#f4ff9c', base: '#cfe23a', dark: '#7c8a0c', neon: '#ecff7a',
    face: { y: 0.18, size: 0.92, eyes: 'happy', ink: '#36400a' },
    draw(c) {
      speckles(c, 29, 90, 0.017, 'rgba(110, 105, 10, 0.55)', true);
      const g = c.createRadialGradient(0, -0.66, 0.02, 0, -0.66, 0.4);
      g.addColorStop(0, 'rgba(110, 85, 10, 0.75)');
      g.addColorStop(1, 'rgba(110, 85, 10, 0)');
      oval(c, 0, -0.66, 0.4, 0.17, 0, g);
      curve(c, [0, -0.62, -0.02, -0.8, -0.12, -0.94], '#854d0e', 0.085);
    }
  },
  {
    name: '복숭아', light: '#ffd9e4', base: '#ff9dbd', dark: '#e0527f', neon: '#ffc2d6',
    face: { y: 0.2, size: 0.92, ink: '#5c1130', cheek: 'rgba(255, 60, 110, 0.55)' },
    draw(c) {
      const warm = c.createRadialGradient(0.1, 1, 0.1, 0.1, 1, 1.05);
      warm.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
      warm.addColorStop(1, 'rgba(255, 214, 130, 0)');
      oval(c, 0, 0, 1, 1, 0, warm);
      curve(c, [0, -0.72, 0.36, -0.42, 0.14, -0.06], 'rgba(205, 50, 105, 0.6)', 0.05);
      leaf(c, 0, -0.68, 0.56, 0.22, Math.PI + 0.18, '#34d399');
      leaf(c, 0, -0.68, 0.56, 0.22, -0.18, '#86efac');
      curve(c, [0, -0.66, 0, -0.8, 0.03, -0.92], '#a16207', 0.075);
    }
  },
  {
    name: '파인애플', light: '#fff08a', base: '#fbc313', dark: '#a86a00', neon: '#ffe25c',
    face: { y: 0.24, size: 0.9, mouth: 'open', ink: '#4a2600' },
    draw(c) {
      // 공처럼 부풀어 보이는 마름모 격자
      const bulge = (u, v) => {
        const d = Math.min(1, Math.hypot(u, v));
        const k = d === 0 ? 1 : Math.sin(d * Math.PI / 2) / d;
        return [u * k, v * k];
      };
      const line = (offset, sign) => {
        c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const v = i / 12 - 1;
          c.lineTo(...bulge(offset + sign * v * 0.62, v));
        }
        c.strokeStyle = 'rgba(150, 82, 0, 0.55)';
        c.lineWidth = 0.032;
        c.stroke();
      };
      for (let i = -5; i <= 5; i++) {
        line(i * 0.3, 1);
        line(i * 0.3, -1);
      }
      calyx(c, 0, -0.4, 0.62, 0.2, [-176, -4], '#15803d', '#14532d');
      calyx(c, 0, -0.4, 0.62, 0.2, [-152, -28], '#22c55e', '#14532d');
      calyx(c, 0, -0.4, 0.56, 0.18, [-124, -56], '#4ade80', '#166534');
      calyx(c, 0, -0.38, 0.55, 0.17, [-90], '#a7f3d0', '#166534');
    }
  },
  {
    name: '멜론', light: '#c9ffd9', base: '#6fe0a0', dark: '#1f8f63', neon: '#a7ffd0',
    face: { y: 0.18, size: 0.88, ink: '#0b3d2a' },
    draw(c) {
      // 그물 무늬: 살짝 흔들리는 세로줄과 가로줄
      const rng = seeded(77);
      c.strokeStyle = 'rgba(240, 255, 235, 0.62)';
      c.lineWidth = 0.026;
      c.lineJoin = 'round';
      for (let k = -4; k <= 4; k++) {
        c.beginPath();
        for (let i = 0; i <= 16; i++) {
          const t = (i / 16 - 0.5) * Math.PI;
          const phi = k * 0.36 + (rng() - 0.5) * 0.16;
          c.lineTo(Math.sin(clamp(-1.57, phi, 1.57)) * Math.cos(t), Math.sin(t));
        }
        c.stroke();
      }
      for (let k = -4; k <= 4; k++) {
        c.beginPath();
        for (let i = 0; i <= 18; i++) {
          const phi = (i / 18 - 0.5) * Math.PI;
          const t = k * 0.33 + (rng() - 0.5) * 0.17;
          c.lineTo(Math.sin(phi) * Math.cos(t), Math.sin(t) + Math.cos(phi) * 0.06);
        }
        c.stroke();
      }
      dimple(c, -0.72, 0.24, 0.09, 'rgba(10, 90, 60, 0.6)');
      curve(c, [0, -0.7, 0, -0.84, 0, -0.88], '#86efac', 0.09);
      curve(c, [-0.17, -0.93, 0, -0.86, 0.17, -0.93], '#86efac', 0.08);
    }
  },
  {
    name: '수박', light: '#5dfc8d', base: '#1fc65a', dark: '#06702f', neon: '#5dffa0',
    face: { y: 0.18, size: 0.86, mouth: 'open', ink: '#02200e', cheek: 'rgba(255, 90, 120, 0.8)' },
    draw(c) {
      [-1.28, -0.78, -0.27, 0.27, 0.78, 1.28].forEach((phi, i) => {
        meridian(c, phi, 0.115, 0.42, i, '#045226');
      });
      dimple(c, -0.8, 0.2, 0.07, 'rgba(2, 40, 18, 0.7)');
      curve(c, [0, -0.78, 0.02, -0.92, 0.16, -0.9], '#a3e635', 0.06);
    }
  }
];

/** 원점에 반지름 r인 과일을 그린다. 바깥 윤곽은 정확히 반지름 r의 원이다 */
function paintFruit(c, level, r) {
  const fruit = FRUITS[level];
  c.save();
  c.scale(r, r);
  c.beginPath();
  c.arc(0, 0, 1, 0, TAU);
  const body = c.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  body.addColorStop(0, fruit.light);
  body.addColorStop(0.55, fruit.base);
  body.addColorStop(1, fruit.dark);
  c.fillStyle = body;
  c.fill();
  c.save();
  c.clip();
  fruit.draw(c);
  c.restore();
  face(c, fruit.face);

  // 네온 테두리: 선 전체가 원 안쪽에 들어가도록 반지름을 선 두께의 절반만큼 줄인다
  const rim = 1.5 / RADII[level] + 0.016;
  const inner = c.createRadialGradient(0, 0, 0.78, 0, 0, 1);
  inner.addColorStop(0, `${fruit.neon}00`);
  inner.addColorStop(1, `${fruit.neon}88`);
  oval(c, 0, 0, 1, 1, 0, inner);
  c.beginPath();
  c.arc(0, 0, 1 - rim / 2, 0, TAU);
  c.strokeStyle = fruit.neon;
  c.lineWidth = rim;
  c.stroke();
  c.restore();
}

/** 빛 반사와 그늘. 과일이 굴러도 빛은 늘 왼쪽 위에서 오도록 돌리지 않고 얹는다 */
function paintGloss(c, r) {
  c.save();
  c.scale(r, r);
  const shade = c.createRadialGradient(-0.25, -0.3, 0.55, -0.1, -0.12, 1.14);
  shade.addColorStop(0, 'rgba(5, 0, 30, 0)');
  shade.addColorStop(1, 'rgba(20, 0, 50, 0.28)');
  oval(c, 0, 0, 0.97, 0.97, 0, shade);
  c.translate(-0.46, -0.5);
  c.rotate(-0.75);
  c.scale(1, 0.55);
  const shine = c.createRadialGradient(0, 0, 0, 0, 0, 0.36);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  shine.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  oval(c, 0, 0, 0.36, 0.36, 0, shine);
  c.restore();
}

/** 상자와 우주 배경. 벽의 안쪽 면이 x = 0, x = WIDTH, y = HEIGHT에 정확히 놓인다 */
function paintBackground(c) {
  const sky = c.createLinearGradient(0, -PAD_TOP, 0, HEIGHT + PAD_BOTTOM);
  sky.addColorStop(0, '#0a0820');
  sky.addColorStop(0.55, '#0d0b2b');
  sky.addColorStop(1, '#130a30');
  c.fillStyle = sky;
  c.fillRect(-PAD_X, -PAD_TOP, VIEW_W, VIEW_H);

  // 성운
  [
    [90, 170, 210, '124, 58, 237', 0.2],
    [330, 300, 230, '14, 116, 190', 0.17],
    [140, 470, 220, '190, 24, 110', 0.13],
    [360, 60, 150, '45, 212, 191', 0.08]
  ].forEach(([x, y, r, rgb, alpha]) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.4})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    c.fillStyle = g;
    c.fillRect(-PAD_X, -PAD_TOP, VIEW_W, VIEW_H);
  });

  // 별
  const rng = seeded(2026);
  const tints = ['#ffffff', '#bfdbfe', '#fbcfe8', '#fef3c7'];
  for (let i = 0; i < 120; i++) {
    const x = rng() * VIEW_W - PAD_X;
    const y = rng() * VIEW_H - PAD_TOP;
    const r = 0.35 + rng() * rng() * 1.1;
    c.globalAlpha = 0.2 + rng() * 0.45;
    oval(c, x, y, r, r, 0, tints[i % tints.length]);
    if (i % 24 === 0) { // 몇 개만 십자로 반짝인다
      oval(c, x, y, r * 5, r * 0.4, 0, '#e0e7ff');
      oval(c, x, y, r * 0.4, r * 5, 0, '#e0e7ff');
    }
  }
  c.globalAlpha = 1;

  // 벽: 번지는 빛 → 네온 관 → 밝은 심. 모두 안쪽 면보다 바깥에만 그린다
  const frame = (outer, fill) => {
    const o = outer;
    c.beginPath();
    c.moveTo(-o, -PAD_TOP);
    c.lineTo(0, -PAD_TOP);
    c.lineTo(0, HEIGHT);
    c.lineTo(WIDTH, HEIGHT);
    c.lineTo(WIDTH, -PAD_TOP);
    c.lineTo(WIDTH + o, -PAD_TOP);
    c.lineTo(WIDTH + o, HEIGHT);
    c.quadraticCurveTo(WIDTH + o, HEIGHT + o, WIDTH, HEIGHT + o);
    c.lineTo(0, HEIGHT + o);
    c.quadraticCurveTo(-o, HEIGHT + o, -o, HEIGHT);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  frame(WALL + 4, 'rgba(129, 140, 248, 0.16)');
  frame(WALL + 2, 'rgba(129, 140, 248, 0.26)');
  const tube = c.createLinearGradient(0, 0, WIDTH, HEIGHT);
  tube.addColorStop(0, '#22d3ee');
  tube.addColorStop(0.5, '#818cf8');
  tube.addColorStop(1, '#e879f9');
  frame(WALL, tube);
  frame(1.4, 'rgba(255, 255, 255, 0.75)');
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  return canvas;
}

/** 크기를 0으로 줄여 메모리를 바로 돌려준다 (iOS는 캔버스 메모리 한도가 작다) */
function freeCanvas(canvas) {
  if (canvas) canvas.width = canvas.height = 0;
}

/** 미리 그려 둔 그림 모음. k는 논리 1px에 해당하는 캔버스 px */
class SpriteSheet {
  constructor() {
    this.k = 0;
    this.bodies = [];
    this.glows = [];
    this.sparks = [];
    this.gloss = null;
    this.background = null;
  }

  /** 배율이 바뀌었을 때만 다시 그린다 */
  resize(k, width, height, originX, originY) {
    if (k === this.k && this.background
      && this.background.width === width && this.background.height === height) return;
    this.dispose();
    this.k = k;
    this.background = makeCanvas(width, height);
    const c = this.background.getContext('2d');
    c.setTransform(k, 0, 0, k, originX, originY);
    paintBackground(c);
    this.gloss = this.render(160, 0, (g) => paintGloss(g, 160));
  }

  /** 가운데가 원점인 정사각형 그림. half는 그림의 절반 폭(논리 px 또는 그대로의 px) */
  render(radius, margin, paint) {
    const half = Math.ceil(radius + margin) + 1;
    const canvas = makeCanvas(half * 2, half * 2);
    const c = canvas.getContext('2d');
    c.translate(half, half);
    paint(c);
    return canvas;
  }

  body(level) {
    if (!this.bodies[level]) {
      const r = RADII[level] * this.k;
      this.bodies[level] = this.render(r, 0, (c) => paintFruit(c, level, r));
    }
    return this.bodies[level];
  }

  /** 몸통 밑에 까는 은은한 빛. 흐린 그림이라 절반 해상도로 충분하다 */
  glow(level) {
    if (!this.glows[level]) {
      const scale = this.k / 2;
      const r = RADII[level] * scale;
      const outer = (RADII[level] + GLOW) * scale;
      const { neon } = FRUITS[level];
      this.glows[level] = this.render(outer, 0, (c) => {
        const g = c.createRadialGradient(0, 0, r * 0.9, 0, 0, outer);
        g.addColorStop(0, `${neon}66`);
        g.addColorStop(1, `${neon}00`);
        oval(c, 0, 0, outer, outer, 0, g);
      });
    }
    return this.glows[level];
  }

  spark(level) {
    if (!this.sparks[level]) {
      const { neon } = FRUITS[level];
      this.sparks[level] = this.render(24, 0, (c) => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 24);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.25, neon);
        g.addColorStop(1, `${neon}00`);
        oval(c, 0, 0, 24, 24, 0, g);
      });
    }
    return this.sparks[level];
  }

  /** 아직 없는 그림을 한 번에 하나씩 준비해, 큰 과일이 처음 나올 때 멈칫하지 않게 한다 */
  warm() {
    if (!this.background) return;
    for (let level = 0; level < RADII.length; level++) {
      if (this.bodies[level] && this.glows[level] && this.sparks[level]) continue;
      this.body(level);
      this.glow(level);
      this.spark(level);
      return;
    }
  }

  dispose() {
    [...this.bodies, ...this.glows, ...this.sparks, this.gloss, this.background].forEach(freeCanvas);
    this.bodies = [];
    this.glows = [];
    this.sparks = [];
    this.gloss = null;
    this.background = null;
    this.k = 0;
  }
}

/* ──────────────────────────────────────────
   게임
   ────────────────────────────────────────── */
export class Game {
  constructor() {
    this.container = null;
    this.root = null;
    this.alive = false;
    this.state = 'ready';    // ready | playing | over

    this.world = null;
    this.sound = null;
    this.soundStarted = false;
    this.sprites = null;
    this.saved = null;       // 이어할 수 있는 진행 상태

    this.timers = new Set();
    this.rafId = 0;
    this.layoutRafId = 0;
    this.lastFrame = null;
    this.resizeObserver = null;
    this.styleLink = null;
    this.toastTimer = 0;

    this.k = 0;              // 논리 1px에 해당하는 캔버스 px
    this.originX = 0;        // 캔버스에서 상자 안쪽 왼쪽 위의 위치
    this.originY = 0;
    this.cssScale = 1;       // 논리 1px에 해당하는 CSS px
    this.dpr = 1;

    this.bestScore = loadBest();
    this.resetProgress();

    this.tick = this.tick.bind(this);
    this.layout = this.layout.bind(this);
    this.requestLayout = this.requestLayout.bind(this);
    this.handleStyleReady = this.handleStyleReady.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
    this.handlePageHide = this.handlePageHide.bind(this);
    this.useAntiGravity = this.useAntiGravity.bind(this);
  }

  resetProgress() {
    this.score = 0;
    this.bestAtStart = this.bestScore;
    this.current = randomDrop();
    this.next = randomDrop();
    this.maxLevel = 0;       // 합쳐서 만든 가장 큰 단계
    this.made = 0;           // 만들어 본 단계들(비트)
    this.combo = 0;
    this.maxCombo = 0;
    this.comboLeft = 0;
    this.shakes = SHAKE_START;
    this.charge = 0;
    this.antiGravs = ANTIGRAV_START;
    this.antiGravCharge = 0;

    this.aimX = WIDTH / 2;
    this.dropWait = 0;       // 0보다 크면 다음 과일을 기다리는 중
    this.queued = false;     // 기다리는 동안 들어온 떨어뜨리기
    this.heldAge = 0;
    this.pause = 0;
    this.clock = 0;          // 진행 중에만 흐르는 시간
    this.lastWarningAt = -Infinity;
    this.lastHitAt = -Infinity;
    this.lastSaveAt = 0;
    this.drag = null;
    this.keys = { left: false, right: false, time: 0 };
    this.clearEffects();
  }

  clearEffects() {
    this.pops = new Map();   // 과일 id → 합쳐진 뒤 지난 시간
    this.particles = [];
    this.rings = [];
    this.popups = [];
    this.quake = null;
    this.needsRender = true;
  }

  /* ────────────── 시작과 정리 ────────────── */

  loadStyle() {
    let link = document.getElementById('style-fruit-merge');
    if (!link) {
      link = document.createElement('link');
      link.id = 'style-fruit-merge';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
    this.styleLink = link;
  }

  mount(container) {
    this.container = container;
    this.alive = true;
    this.loadStyle();
    this.world = new World();
    this.sprites = new SpriteSheet();
    try {
      this.sound = new FruitSound();
    } catch (e) {
      console.error('과일 합치기 소리를 준비하지 못했습니다.', e);
      this.sound = null;
    }

    this.renderLayout();
    this.bindEvents();
    this.restoreSave();
    this.updateHud();

    // 스타일이 늦게 도착하면 크기를 잘못 재므로, 준비될 때까지 숨겼다가 다시 맞춘다
    if (this.styleLink.sheet) {
      this.handleStyleReady();
    } else {
      this.root.style.visibility = 'hidden';
      this.styleLink.addEventListener('load', this.handleStyleReady);
      this.later(this.handleStyleReady, 1500);
    }
    this.rafId = requestAnimationFrame(this.tick);
  }

  handleStyleReady() {
    if (!this.alive) return;
    this.layout();
    if (this.root.style.visibility === 'hidden') this.root.style.visibility = '';
    if (this.state === 'ready') {
      (this.saved ? this.resumeBtn : this.startBtn).focus({ preventScroll: true });
    }
  }

  unmount() {
    if (!this.alive) return;
    this.saveProgress();
    this.alive = false;
    this.state = 'ready';
    cancelAnimationFrame(this.rafId);
    cancelAnimationFrame(this.layoutRafId);
    this.layoutRafId = 0;
    this.clearTimers();
    this.unbindEvents();
    if (this.sound) {
      try { this.sound.dispose(); } catch (e) { console.error(e); }
      this.sound = null;
    }
    this.soundStarted = false;
    this.drag = null;
    this.clearEffects();
    if (this.sprites) this.sprites.dispose();
    this.sprites = null;
    [this.canvas, this.nextCanvas, this.orderCanvas].forEach(freeCanvas);
    if (this.root) this.root.remove();
    this.root = null;
    if (this.container) this.container.innerHTML = '';
    this.container = null;
  }

  renderLayout() {
    this.container.innerHTML = `
      <div class="fm-root" id="fm-app">
        <header class="fm-header">
          <div class="fm-box fm-box-score">
            <span class="fm-box-label">점수</span>
            <span class="fm-box-value" id="fm-score">0</span>
          </div>
          <div class="fm-box fm-box-best">
            <span class="fm-box-label">최고 점수</span>
            <span class="fm-box-value" id="fm-best">0</span>
          </div>
          <div class="fm-box fm-box-next" id="fm-next-box" role="img" aria-label="다음 과일">
            <span class="fm-box-label">다음</span>
            <canvas class="fm-next" id="fm-next"></canvas>
          </div>
          <button type="button" class="fm-shake" id="fm-shake" title="상자 흔들기 (S)">
            <svg class="fm-shake-icon" viewBox="0 0 32 24" aria-hidden="true">
              <rect x="9.5" y="4" width="13" height="16" rx="3" transform="rotate(-10 16 12)"/>
              <circle cx="14.4" cy="14.6" r="2.3"/><circle cx="18.6" cy="14" r="1.6"/>
              <path d="M5.5 7 Q3 12 5.5 17 M26.5 7 Q29 12 26.5 17 M2.2 9 Q0.8 12 2.2 15 M29.8 9 Q31.2 12 29.8 15"/>
            </svg>
            <span class="fm-shake-label">흔들기</span>
            <span class="fm-gauge"><span class="fm-gauge-bar" id="fm-gauge-bar"></span></span>
            <span class="fm-badge" id="fm-badge">0</span>
          </button>
          <button type="button" class="fm-antigrav" id="fm-antigrav" title="반중력 (G)">
            <svg class="fm-antigrav-icon" viewBox="0 0 32 24" aria-hidden="true">
              <circle cx="16" cy="16.5" r="3.8"/>
              <ellipse cx="16" cy="16.5" rx="7.5" ry="2.2" transform="rotate(-12 16 16.5)"/>
              <path d="M16 10.5 V3.5 M12 7 L16 3 L20 7"/>
              <path d="M5.5 17 V9.5 M3.5 11.5 L5.5 9.5 L7.5 11.5 M26.5 17 V9.5 M24.5 11.5 L26.5 9.5 L28.5 11.5"/>
            </svg>
            <span class="fm-antigrav-label">반중력</span>
            <span class="fm-gauge"><span class="fm-gauge-bar" id="fm-antigrav-bar"></span></span>
            <span class="fm-badge" id="fm-antigrav-badge">0</span>
          </button>
          <button type="button" class="fm-mute" id="fm-mute" aria-label="소리 끄기"><span class="fm-mute-icon">🔊</span></button>
        </header>

        <main class="fm-stage" id="fm-stage">
          <canvas class="fm-canvas" id="fm-canvas" tabindex="-1" role="application"
            aria-label="과일 상자. 좌우 방향키로 조준하고 스페이스로 떨어뜨립니다. S는 흔들기, G는 반중력입니다."></canvas>
          <div class="fm-toast" id="fm-toast" role="status" aria-live="polite"></div>

          <div class="fm-overlay" id="fm-start-screen">
            <div class="fm-card">
              <h2 class="fm-card-title">🍉 과일 합치기</h2>
              <ul class="fm-rules">
                <li><b>같은 과일</b>끼리 닿으면 더 큰 과일이 돼요</li>
                <li>누른 채 좌우로 <b>조준</b>하고, 떼면 떨어져요</li>
                <li>막히면 <b>흔들기</b>·<b>반중력</b>! 점수를 모으면 충전돼요</li>
                <li>과일이 위쪽 <b>선</b>을 넘은 채 머물면 끝나요</li>
              </ul>
              <button type="button" class="fm-main-btn" id="fm-resume" hidden>이어하기</button>
              <button type="button" class="fm-main-btn" id="fm-start">게임 시작</button>
            </div>
          </div>

          <div class="fm-overlay" id="fm-over-screen" hidden>
            <div class="fm-card">
              <h2 class="fm-card-title">게임 오버</h2>
              <div class="fm-record" id="fm-record" hidden>🏆 신기록!</div>
              <div class="fm-final-score" id="fm-final-score">0</div>
              <div class="fm-final-fruit">
                <canvas class="fm-final-canvas" id="fm-final-canvas"></canvas>
                <span>가장 큰 과일 <b id="fm-final-fruit">체리</b></span>
              </div>
              <div class="fm-final-info">
                <span>최고 점수 <b id="fm-final-best">0</b></span>
                <span>최고 콤보 <b id="fm-final-combo">0</b></span>
              </div>
              <button type="button" class="fm-main-btn" id="fm-restart">다시 시작</button>
            </div>
          </div>
        </main>

        <canvas class="fm-order" id="fm-order" role="img"
          aria-label="과일 순서: ${FRUITS.map((fruit) => fruit.name).join(', ')}"></canvas>
      </div>
    `;

    const $ = (id) => this.container.querySelector(`#${id}`);
    this.root = $('fm-app');
    this.scoreEl = $('fm-score');
    this.bestEl = $('fm-best');
    this.nextBoxEl = $('fm-next-box');
    this.nextCanvas = $('fm-next');
    this.shakeBtn = $('fm-shake');
    this.gaugeBarEl = $('fm-gauge-bar');
    this.badgeEl = $('fm-badge');
    this.antiGravBtn = $('fm-antigrav');
    this.antiGravBarEl = $('fm-antigrav-bar');
    this.antiGravBadgeEl = $('fm-antigrav-badge');
    this.muteBtn = $('fm-mute');
    this.stageEl = $('fm-stage');
    this.canvas = $('fm-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.toastEl = $('fm-toast');
    this.startScreenEl = $('fm-start-screen');
    this.overScreenEl = $('fm-over-screen');
    this.resumeBtn = $('fm-resume');
    this.startBtn = $('fm-start');
    this.restartBtn = $('fm-restart');
    this.orderCanvas = $('fm-order');
    this.updateMuteButton();
  }

  bindEvents() {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('pagehide', this.handlePageHide);
    window.addEventListener('resize', this.requestLayout);
    document.addEventListener('visibilitychange', this.handleVisibility);

    // 아래 리스너는 요소와 함께 사라진다
    this.startBtn.addEventListener('click', () => this.startGame(false));
    this.resumeBtn.addEventListener('click', () => this.startGame(true));
    this.restartBtn.addEventListener('click', () => {
      if (performance.now() - this.overAt >= RESTART_GUARD_MS) this.startGame(false);
    });
    this.shakeBtn.addEventListener('click', () => this.useShake());
    this.antiGravBtn.addEventListener('click', this.useAntiGravity);
    this.muteBtn.addEventListener('click', (e) => this.toggleMute(e));

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(this.requestLayout);
      this.resizeObserver.observe(this.container);
    }
  }

  unbindEvents() {
    if (this.canvas) this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    if (this.antiGravBtn) this.antiGravBtn.removeEventListener('click', this.useAntiGravity);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('pagehide', this.handlePageHide);
    window.removeEventListener('resize', this.requestLayout);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    if (this.styleLink) this.styleLink.removeEventListener('load', this.handleStyleReady);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.resizeObserver = null;
  }

  /** 닫거나 다시 시작하면 함께 취소되는 setTimeout */
  later(fn, ms) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (this.alive) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  cancelLater(id) {
    clearTimeout(id);
    this.timers.delete(id);
  }

  clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
  }

  /* ────────────── 크기 맞추기 ────────────── */

  requestLayout() {
    if (!this.alive || this.layoutRafId) return;
    this.layoutRafId = requestAnimationFrame(() => {
      this.layoutRafId = 0;
      this.layout();
    });
  }

  /** 판의 상태는 모두 논리 좌표라서, 도중에 크기가 바뀌어도 그림만 다시 그리면 된다 */
  layout() {
    if (!this.alive) return;
    const style = getComputedStyle(this.container);
    const width = Math.floor(this.container.clientWidth
      - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0));
    const height = Math.floor(this.container.clientHeight
      - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0));
    if (width <= 0 || height <= 0) return;

    const { isSide, unit, scale } = computeLayout(width, height);
    this.windowDpr = window.devicePixelRatio || 1;
    this.dpr = clamp(1, this.windowDpr, MAX_DPR);

    // 상자의 폭과 높이가 모두 캔버스 px로 정수가 되게 배율을 맞춘다 (400:560 = 5:7)
    const k = Math.max(8, Math.floor(scale * this.dpr * 80)) / 80;
    const originX = Math.floor(PAD_X * k);
    const originY = Math.floor(PAD_TOP * k);
    const pixelW = originX * 2 + Math.round(WIDTH * k);
    const pixelH = originY + Math.round(HEIGHT * k) + Math.floor(PAD_BOTTOM * k);
    const cssW = pixelW / this.dpr;
    const cssH = pixelH / this.dpr;

    if (k !== this.k) this.cancelDrag(); // 잡고 있던 좌표가 더는 맞지 않는다
    this.k = k;
    this.originX = originX;
    this.originY = originY;
    this.cssScale = k / this.dpr;
    this.pixelW = pixelW;
    this.isSide = isSide;

    const hudWidth = Math.min(width, Math.max(cssW, unit * 30));
    const root = this.root;
    root.classList.toggle('fm-side', isSide);
    root.style.width = `${width}px`;
    root.style.height = `${height}px`;
    root.style.setProperty('--fm-u', `${unit}px`);
    root.style.setProperty('--fm-hud-w', `${hudWidth}px`);
    root.style.setProperty('--fm-c', `${clamp(9, Math.min(cssW / 27, cssH / 35), 24)}px`);
    root.style.setProperty('--fm-panel-w', `${unit * SIDE_PANEL_U}px`);
    this.stageEl.style.width = `${cssW}px`;
    this.stageEl.style.height = `${cssH}px`;

    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.sprites.resize(k, pixelW, pixelH, originX, originY);

    // 작은 그림들
    this.orderCols = isSide ? 4 : FRUITS.length;
    this.orderCell = isSide ? unit * SIDE_ORDER_CELL_U : Math.min(hudWidth / FRUITS.length, unit * ORDER_U);
    this.nextSize = unit * (isSide ? 5 : 2.9);
    this.finalSize = cssH * 0.14;
    this.renderNext();
    this.renderOrder();
    if (this.state === 'over') this.renderFinalFruit();
    this.render(); // 캔버스 크기를 바꾸면 내용이 지워지므로 바로 다시 그린다
  }

  /** 화면 표시용 작은 캔버스의 크기를 맞추고, CSS px 단위로 그릴 수 있게 준비한다 */
  prepareIcon(canvas, width, height) {
    const pixelW = Math.max(1, Math.round(width * this.dpr));
    const pixelH = Math.max(1, Math.round(height * this.dpr));
    canvas.width = pixelW; // 대입만으로 내용이 지워진다
    canvas.height = pixelH;
    canvas.style.width = `${pixelW / this.dpr}px`;
    canvas.style.height = `${pixelH / this.dpr}px`;
    const c = canvas.getContext('2d');
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    return c;
  }

  paintIcon(c, level, x, y, r) {
    c.save();
    c.translate(x, y);
    paintFruit(c, level, r);
    paintGloss(c, r);
    c.restore();
  }

  renderNext() {
    if (!this.nextSize) return;
    const size = this.nextSize;
    const c = this.prepareIcon(this.nextCanvas, size, size);
    // 큰 과일은 크게, 작은 과일도 알아볼 수 있게
    const largest = RADII[DROP_WEIGHTS.length - 1];
    const r = size * 0.48 * (0.55 + 0.45 * RADII[this.next] / largest);
    this.paintIcon(c, this.next, size / 2, size / 2, r);
    this.nextBoxEl.setAttribute('aria-label', `다음 과일: ${FRUITS[this.next].name}`);
  }

  /** 과일 순서표. 만든 최고 단계를 강조하고, 아직 보지 못한 단계는 흐리게 한다 */
  renderOrder() {
    if (!this.orderCell) return;
    const cell = this.orderCell;
    const cols = this.orderCols;
    const rows = Math.ceil(FRUITS.length / cols);
    const c = this.prepareIcon(this.orderCanvas, cell * cols, cell * rows);
    const known = Math.max(this.maxLevel, DROP_WEIGHTS.length - 1);
    FRUITS.forEach((fruit, level) => {
      const row = Math.floor(level / cols);
      const inRow = Math.min(cols, FRUITS.length - row * cols);
      const x = (level % cols + 0.5 + (cols - inRow) / 2) * cell;
      const y = (row + 0.5) * cell;
      if (level === this.maxLevel) {
        c.beginPath();
        c.arc(x, y, cell * 0.47, 0, TAU);
        c.fillStyle = 'rgba(253, 224, 71, 0.28)';
        c.fill();
        c.strokeStyle = '#fde047';
        c.lineWidth = Math.max(1.5, cell * 0.06);
        c.stroke();
      }
      c.globalAlpha = level > known ? 0.38 : 1;
      this.paintIcon(c, level, x, y, cell * (0.3 + 0.008 * level));
      c.globalAlpha = 1;
    });
  }

  renderFinalFruit() {
    const size = this.finalSize;
    if (!size) return;
    const c = this.prepareIcon(this.root.querySelector('#fm-final-canvas'), size, size);
    this.paintIcon(c, this.maxLevel, size / 2, size / 2, size * 0.48);
  }

  /* ────────────── 저장 ────────────── */

  saveProgress() {
    if (this.state !== 'playing' || !this.world) return;
    this.saveBest();
    this.lastSaveAt = this.clock;
    try {
      writeStorage(STORAGE_SAVE_KEY, JSON.stringify({
        version: SAVE_VERSION,
        world: this.world.toJSON(),
        score: this.score,
        bestAtStart: this.bestAtStart,
        current: this.current,
        next: this.next,
        maxLevel: this.maxLevel,
        made: this.made,
        maxCombo: this.maxCombo,
        shakes: this.shakes,
        charge: this.charge,
        antiGravs: this.antiGravs,
        antiGravCharge: this.antiGravCharge
      }));
    } catch (e) {
      console.error('과일 합치기 진행 상태를 저장하지 못했습니다.', e);
    }
  }

  clearSave() {
    this.saved = null;
    writeStorage(STORAGE_SAVE_KEY, null);
  }

  /** 저장된 판이 온전하면 시작 화면 뒤에 미리 펼쳐 둔다. 깨졌으면 버리고 새 판으로 시작한다 */
  restoreSave() {
    const raw = readStorage(STORAGE_SAVE_KEY);
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      const top = DROP_WEIGHTS.length - 1;
      const isValid = data && data.version === SAVE_VERSION
        && isLevel(data.current, top) && isLevel(data.next, top)
        && isLevel(data.maxLevel, RADII.length - 1)
        && Number.isFinite(data.score) && data.score >= 0;
      if (isValid && this.world.load(data.world) && !this.world.isOver) {
        this.world.overflow = 0; // 선을 넘은 채 저장됐어도 수습할 시간을 처음부터 다시 준다
        this.saved = data;
        this.applySave(data);
      }
    } catch (e) { /* 아래에서 버린다 */ }
    if (!this.saved) {
      this.world.reset();
      this.clearSave();
    }
    this.resumeBtn.hidden = !this.saved;
    this.startBtn.textContent = this.saved ? '새로 시작' : '게임 시작';
    this.startBtn.classList.toggle('fm-sub-btn', Boolean(this.saved));
  }

  applySave(data) {
    this.score = asCount(data.score);
    this.bestAtStart = asCount(data.bestAtStart, this.bestScore);
    this.current = data.current;
    this.next = data.next;
    this.maxLevel = data.maxLevel;
    this.made = asCount(data.made);
    this.maxCombo = asCount(data.maxCombo);
    this.shakes = Math.min(SHAKE_MAX, asCount(data.shakes, SHAKE_START));
    this.charge = Math.min(SHAKE_CHARGE - 1, asCount(data.charge));
    this.antiGravs = Math.min(ANTIGRAV_MAX, asCount(data.antiGravs, ANTIGRAV_START));
    this.antiGravCharge = Math.min(ANTIGRAV_CHARGE - 1, asCount(data.antiGravCharge));
  }

  saveBest() {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      writeStorage(STORAGE_BEST_KEY, String(this.bestScore));
    }
  }

  /* ────────────── 진행 ────────────── */

  startGame(isResume) {
    if (!this.alive || this.state === 'playing') return;
    const saved = isResume ? this.saved : null;
    this.clearTimers();
    this.resetProgress();
    if (saved) {
      this.applySave(saved); // 물리 상태는 mount 때 이미 되살려 두었다
      this.pause = RESUME_PAUSE;
    } else {
      this.world.reset();
      this.clearSave();
    }
    this.saved = null;

    this.toastEl.classList.remove('fm-show');
    this.startScreenEl.hidden = true;
    this.overScreenEl.hidden = true;
    this.state = 'playing';
    this.lastFrame = null;
    this.updateHud();
    this.renderNext();
    this.renderOrder();
    this.focusBoard();
    if (saved) this.showToast('이어서 시작해요!');

    // 버튼을 누른 순간이라 iOS에서도 소리를 켤 수 있다
    this.soundStarted = true;
    this.callSound('startBGM');
  }

  gameOver() {
    this.state = 'over';
    this.overAt = performance.now();
    this.cancelDrag();
    this.releaseKeys();
    this.callSound('stopBGM');
    this.sfx('playGameOver');

    const isRecord = this.score > this.bestAtStart;
    this.saveBest();
    this.clearSave();
    this.updateHud();

    const find = (id) => this.root.querySelector(id);
    find('#fm-record').hidden = !isRecord;
    find('#fm-final-score').textContent = format(this.score);
    find('#fm-final-best').textContent = format(this.bestScore);
    find('#fm-final-combo').textContent = this.maxCombo > 1 ? `${this.maxCombo}연속` : '없음';
    find('#fm-final-fruit').textContent = FRUITS[this.maxLevel].name;
    this.renderFinalFruit();
    this.overScreenEl.hidden = false;
    // 연타하던 키가 버튼을 누르지 않도록 잠시 뒤에 포커스를 준다
    this.later(() => {
      if (this.state === 'over') this.restartBtn.focus({ preventScroll: true });
    }, RESTART_GUARD_MS);
  }

  /** 매 프레임: 실제로 흐른 시간만큼 진행하고 그린다 */
  tick(now) {
    if (!this.alive) return;
    this.rafId = requestAnimationFrame(this.tick);
    const dt = this.lastFrame === null ? 0 : clamp(0, (now - this.lastFrame) / 1000, 0.1);
    this.lastFrame = now;
    if (document.hidden) return;
    if (window.devicePixelRatio !== this.windowDpr) this.requestLayout(); // 다른 모니터로 옮긴 경우

    try {
      if (this.state === 'playing') this.update(dt);
      const isAnimating = this.updateEffects(dt);
      if (this.sprites) this.sprites.warm();
      if (this.state === 'playing' || isAnimating || this.needsRender) this.render();
    } catch (e) {
      console.error('과일 합치기 진행 중 오류가 발생했습니다.', e);
    }
  }

  update(dt) {
    this.clock += dt;
    this.moveByKeys(dt);
    if (this.pause > 0) {
      this.pause -= dt;
      return;
    }

    this.heldAge += dt;
    if (this.dropWait > 0) {
      this.dropWait -= dt;
      if (this.dropWait <= 0) {
        this.dropWait = 0;
        this.heldAge = 0;
        if (this.queued) this.drop();
      }
    }
    if (this.comboLeft > 0) {
      this.comboLeft -= dt;
      if (this.comboLeft <= 0) this.combo = 0;
    }

    this.world.step(dt).forEach((event) => this.handleWorldEvent(event));

    if (this.world.isOver) {
      this.gameOver();
      return;
    }
    if (this.world.overflow > 0 && this.clock - this.lastWarningAt >= WARNING_INTERVAL) {
      this.lastWarningAt = this.clock;
      this.sfx('playWarning');
    }
  }

  handleWorldEvent(event) {
    if (event.type === 'hit') {
      if (this.clock - this.lastHitAt < HIT_SOUND_INTERVAL) return;
      this.lastHitAt = this.clock;
      this.sfx('playHit', event.speed, event.level);
      return;
    }
    if (event.type === 'antiGravEnd') {
      this.sfx('playAntiGravityEnd');
      this.addRing(WIDTH / 2, LINE_Y, 20, WIDTH * 0.55, '#a78bfa', 0.45);
      this.updateHud();
      return;
    }
    if (event.type !== 'merge' && event.type !== 'vanish') return;

    this.combo++;
    this.comboLeft = COMBO_WINDOW;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const multiplier = Math.min(this.combo, COMBO_MAX);
    const gained = event.points * multiplier;
    this.score += gained;
    this.addCharge(gained);

    const isVanish = event.type === 'vanish';
    const level = isVanish ? RADII.length - 1 : event.level;
    this.addMergeEffects(event, level, gained, multiplier, isVanish);
    if (isVanish) {
      this.sfx('playVanish');
      this.showToast('🌟 수박이 별이 되었어요!');
    } else {
      this.pops.set(event.id, 0);
      this.sfx('playMerge', level, multiplier);
      this.noteMade(level, event);
    }
    this.updateHud();
  }

  /** 처음 만든 단계면 축하하고 순서표를 새로 그린다 */
  noteMade(level, event) {
    const bit = 1 << level;
    if (this.made & bit) return;
    this.made |= bit;
    if (level > this.maxLevel) {
      this.maxLevel = level;
      this.renderOrder();
    }
    this.addPopup({
      text: `첫 ${FRUITS[level].name}!`,
      x: WIDTH / 2, y: LINE_Y + 46, size: 24 + level, color: FRUITS[level].neon, life: 1.2, kind: 'first'
    });
    this.addRing(event.x, event.y, event.r * 1.1, event.r * 2.2, FRUITS[level].neon, 0.6);
  }

  drop() {
    this.queued = false;
    if (this.state !== 'playing' || this.pause > 0) return;
    if (this.world.isAntiGravity) {
      this.showToast('반중력 중에는 떨어뜨릴 수 없어요');
      return;
    }
    if (this.dropWait > 0) {
      this.queued = this.dropWait <= DROP_BUFFER;
      return;
    }
    if (!this.world.spawn(this.current, this.aimFor(this.current))) return;
    this.sfx('playDrop', this.current);
    this.current = this.next;
    this.next = randomDrop();
    this.dropWait = DROP_DELAY;
    this.renderNext();
    if (this.clock - this.lastSaveAt >= SAVE_INTERVAL) this.saveProgress();
  }

  /** 과일이 벽을 넘지 않게 제한한 조준 위치 */
  aimFor(level) {
    return clamp(RADII[level], this.aimX, WIDTH - RADII[level]);
  }

  /* ────────────── 흔들기 · 반중력 ────────────── */

  addCharge(points) {
    let gainedShake = 0;
    if (this.shakes < SHAKE_MAX) {
      this.charge += points;
      while (this.charge >= SHAKE_CHARGE && this.shakes < SHAKE_MAX) {
        this.charge -= SHAKE_CHARGE;
        this.shakes++;
        gainedShake++;
      }
      if (this.shakes >= SHAKE_MAX) this.charge = 0; // 가득 차면 더 모으지 않는다
    }

    let gainedAnti = 0;
    if (this.antiGravs < ANTIGRAV_MAX) {
      this.antiGravCharge += points;
      while (this.antiGravCharge >= ANTIGRAV_CHARGE && this.antiGravs < ANTIGRAV_MAX) {
        this.antiGravCharge -= ANTIGRAV_CHARGE;
        this.antiGravs++;
        gainedAnti++;
      }
      if (this.antiGravs >= ANTIGRAV_MAX) this.antiGravCharge = 0;
    }

    if (gainedShake && gainedAnti) {
      this.showToast('흔들기와 반중력을 받았어요!');
      this.pulse(this.shakeBtn);
      this.pulse(this.antiGravBtn);
    } else if (gainedShake) {
      this.showToast('흔들기를 1개 받았어요!');
      this.pulse(this.shakeBtn);
    } else if (gainedAnti) {
      this.showToast('반중력을 1개 받았어요!');
      this.pulse(this.antiGravBtn);
    }
  }

  useShake() {
    if (this.state !== 'playing') return;
    this.focusBoard();
    if (this.pause > 0 || this.world.isShaking) return;
    if (this.world.isAntiGravity) {
      this.showToast('반중력 중에는 흔들 수 없어요');
      return;
    }
    if (this.shakes <= 0) {
      this.showToast('흔들기가 없어요. 점수를 모으면 충전돼요!');
      return;
    }
    if (!this.world.shake()) {
      this.showToast('흔들 과일이 없어요');
      return;
    }
    this.shakes--;
    this.sfx('playShake');
    this.startQuake(SHAKE_QUAKE.amp, SHAKE_QUAKE.time);
    this.updateHud();
  }

  useAntiGravity() {
    if (this.state !== 'playing') return;
    this.focusBoard();
    if (this.pause > 0 || this.world.isAntiGravity) return;
    if (this.world.isShaking) {
      this.showToast('흔드는 중에는 쓸 수 없어요');
      return;
    }
    if (this.antiGravs <= 0) {
      this.showToast('반중력이 없어요. 점수를 모으면 충전돼요!');
      return;
    }
    if (!this.world.antiGravity()) {
      this.showToast('띄울 과일이 없어요');
      return;
    }
    this.antiGravs--;
    this.sfx('playAntiGravity');
    this.addRing(WIDTH / 2, HEIGHT / 2, 24, WIDTH * 0.65, '#38bdf8', 0.55);
    this.addPopup({
      text: '⬆ 반중력!',
      x: WIDTH / 2,
      y: HEIGHT * 0.45,
      size: 28,
      color: '#67e8f9',
      life: 1.0,
      kind: 'first'
    });
    this.updateHud();
    this.saveProgress();
  }

  /* ────────────── 효과 ────────────── */

  isReducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  startQuake(amp, time) {
    if (this.isReducedMotion()) return;
    if (this.quake && this.quake.amp * (1 - this.quake.age / this.quake.time) > amp) return;
    this.quake = { amp, time, age: 0 };
  }

  addMergeEffects(event, level, gained, multiplier, isVanish) {
    const { x, y, r } = event;
    const calm = this.isReducedMotion();
    this.addRing(x, y, r * 0.9, r * 1.35 + 8, FRUITS[level].neon, 0.32 + level * 0.02);
    if (isVanish) {
      this.addRing(x, y, r, r * 3, '#ffffff', 0.8);
      this.addRing(x, y, r * 0.6, r * 2.3, FRUITS[level].neon, 0.65);
    }
    if (!calm) {
      this.addParticles(x, y, r, level, PARTICLE_BASE + level * PARTICLE_PER_LEVEL + (isVanish ? 30 : 0));
      if (isVanish) this.startQuake(5, 0.5);
      else if (level >= QUAKE_LEVEL) this.startQuake(2 + level - QUAKE_LEVEL, 0.3);
    }

    if (gained > 0) {
      this.addPopup({
        text: `+${format(gained)}`, x, y, size: 17 + level * 1.7, color: '#ffffff', life: 0.8, kind: 'score'
      });
    }
    if (multiplier > 1) {
      const colors = ['#7dd3fc', '#fde047', '#fb923c', '#f472b6'];
      this.addPopup({
        text: `콤보 ×${multiplier}`,
        x, y: y - 26 - level * 1.7,
        size: 20 + multiplier * 1.4,
        color: colors[Math.min(colors.length - 1, Math.floor((multiplier - 1) / 2))],
        life: 0.95,
        kind: 'combo'
      });
    }
  }

  addParticles(x, y, r, level, count) {
    const room = Math.min(count, PARTICLE_MAX - this.particles.length);
    for (let i = 0; i < room; i++) {
      const angle = (i + Math.random()) / room * TAU;
      const speed = 70 + Math.random() * (110 + level * 14);
      this.particles.push({
        x: x + Math.cos(angle) * r * 0.75,
        y: y + Math.sin(angle) * r * 0.75,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 3 + Math.random() * (3 + level * 0.35),
        age: 0,
        life: 0.4 + Math.random() * (0.3 + level * 0.03),
        level
      });
    }
  }

  addRing(x, y, from, to, color, life) {
    if (this.rings.length >= RING_MAX) this.rings.shift();
    this.rings.push({ x, y, from, to, color, life, age: 0 });
  }

  addPopup(popup) {
    // 콤보와 축하 글자는 새것 하나만 보인다. 점수는 자리가 달라 함께 보여도 된다
    if (popup.kind !== 'score') this.popups = this.popups.filter((old) => old.kind !== popup.kind);
    if (this.popups.length >= POPUP_MAX) this.popups.shift();
    // 글자가 상자 밖으로 잘리지 않게 폭을 어림해 가둔다
    const half = Math.min(WIDTH / 2, popup.text.length * popup.size * 0.34 + 4);
    this.popups.push({
      ...popup,
      x: clamp(half, popup.x, WIDTH - half),
      y: clamp(60, popup.y, HEIGHT - 20),
      age: 0
    });
  }

  /** 효과의 시간을 흘려 보내고, 아직 움직이는 것이 있는지 돌려준다 */
  updateEffects(dt) {
    const wasBusy = this.pops.size + this.particles.length + this.rings.length + this.popups.length > 0
      || Boolean(this.quake);
    this.pops.forEach((age, id) => {
      if (age + dt >= POP_TIME * 1.6) this.pops.delete(id);
      else this.pops.set(id, age + dt);
    });
    const alive = (item) => {
      item.age += dt;
      return item.age < item.life;
    };
    this.rings = this.rings.filter(alive);
    this.popups = this.popups.filter(alive);
    this.particles = this.particles.filter(alive);
    const drag = Math.exp(-2.6 * dt);
    const particleGravity = this.world && this.world.isAntiGravity ? -160 : 160;
    this.particles.forEach((p) => {
      p.vx *= drag;
      p.vy = p.vy * drag + particleGravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    });
    if (this.quake) {
      this.quake.age += dt;
      if (this.quake.age >= this.quake.time) this.quake = null;
    }
    return wasBusy; // 마지막 효과가 사라진 프레임도 한 번은 그린다
  }

  /* ────────────── 그리기 ────────────── */

  render() {
    const c = this.ctx;
    if (!c || !this.k || !this.sprites || !this.sprites.background) return;
    this.needsRender = false;
    const { k } = this;

    // 흔들림은 캔버스를 통째로 옮긴다. 상자와 과일이 함께 움직여 경계가 어긋나지 않는다
    let shift = 0;
    if (this.quake) {
      const t = this.quake.age / this.quake.time;
      shift = Math.sin(this.quake.age * TAU * QUAKE_HZ) * this.quake.amp * (1 - t * t) * this.cssScale;
    }
    const transform = shift ? `translate3d(${shift.toFixed(2)}px, 0, 0)` : '';
    if (transform !== this.shownTransform) {
      this.shownTransform = transform;
      this.canvas.style.transform = transform;
    }

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.drawImage(this.sprites.background, 0, 0);
    this.useLogical(c);

    const isAntiGrav = this.world.isAntiGravity;
    if (isAntiGrav) this.drawAntiGravityField(c);
    this.drawLine(c);

    const bodies = this.world.bodies;
    const isHolding = this.state === 'playing' && this.dropWait <= 0 && !isAntiGrav;
    if (isHolding) this.drawGuide(c, bodies);

    // 빛을 모두 깐 다음 몸통을 그려, 옆 과일의 빛이 몸통 윤곽을 가리지 않게 한다
    for (const body of bodies) this.drawGlow(c, body.level, body.x, body.y, this.bodyScale(body));
    for (const body of bodies) this.drawBody(c, body.level, body.x, body.y, body.angle, this.bodyScale(body));
    if (isHolding) {
      const x = this.aimFor(this.current);
      const scale = 0.4 + 0.6 * easeOut(clamp(0, this.heldAge / HELD_IN_TIME, 1));
      this.drawGlow(c, this.current, x, DROP_Y, scale);
      this.drawBody(c, this.current, x, DROP_Y, 0, scale);
    }
    this.drawEffects(c);
    if (isAntiGrav) this.drawAntiGravityHud(c);
  }

  /** 반중력장 배경 효과: 은은한 시안·인디고 틴트, 상승 에너지 선, 천장 네온 배리어 */
  drawAntiGravityField(c) {
    const calm = this.isReducedMotion();
    const pulse = calm ? 1 : 0.8 + 0.2 * Math.sin(this.clock * TAU * 2);
    c.save();

    const tint = c.createLinearGradient(0, 0, 0, HEIGHT);
    tint.addColorStop(0, `rgba(56, 189, 248, ${0.22 * pulse})`);
    tint.addColorStop(0.5, `rgba(99, 102, 241, ${0.1 * pulse})`);
    tint.addColorStop(1, `rgba(34, 211, 238, ${0.16 * pulse})`);
    c.fillStyle = tint;
    c.fillRect(0, 0, WIDTH, HEIGHT);

    c.beginPath();
    c.rect(0, 0, WIDTH, HEIGHT);
    c.clip();
    c.lineCap = 'round';
    const lineCount = 12;
    for (let i = 0; i < lineCount; i++) {
      const x = ((i + 0.5) / lineCount) * WIDTH + Math.sin(i * 3.7) * 10;
      const len = 34 + (i % 3) * 18;
      const speed = 150 + (i % 4) * 35;
      const offset = calm ? (i * 47) % HEIGHT : (this.clock * speed + i * 73) % (HEIGHT + len);
      const y = HEIGHT - offset;
      const grad = c.createLinearGradient(x, y, x, y + len);
      grad.addColorStop(0, 'rgba(103, 232, 249, 0.45)');
      grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
      c.strokeStyle = grad;
      c.lineWidth = 1.6 + (i % 2) * 0.8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + len);
      c.stroke();
    }
    c.restore();

    // 천장(y = 0) 네온 배리어 선
    c.save();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(WIDTH, 0);
    c.strokeStyle = `rgba(56, 189, 248, ${0.38 * pulse})`;
    c.lineWidth = 8;
    c.stroke();
    c.strokeStyle = `rgba(103, 232, 249, ${0.9 * pulse})`;
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
  }

  /** 반중력 남은 시간과 진행 바를 상자 하단 알약형 배지로 그린다 */
  drawAntiGravityHud(c) {
    const left = Math.max(0, this.world.antiGravLeft);
    const ratio = clamp(0, left / ANTIGRAV_TIME, 1);
    const w = 176;
    const h = 38;
    const x = (WIDTH - w) / 2;
    const y = HEIGHT - 34 - h / 2;
    const r = h / 2;

    c.save();
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x + r, y + h);
    c.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2);
    c.closePath();
    c.fillStyle = 'rgba(10, 16, 44, 0.82)';
    c.fill();
    c.strokeStyle = 'rgba(103, 232, 249, 0.78)';
    c.lineWidth = 1.6;
    c.stroke();

    c.font = `800 13px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#e0f2fe';
    c.fillText(`⬆ 반중력 ${left.toFixed(1)}s`, WIDTH / 2, y + 13);

    const barW = w - 34;
    const barH = 5;
    const barX = (WIDTH - barW) / 2;
    const barY = y + 25;
    const barR = barH / 2;
    const fillPill = (px, py, pw, ph, fill) => {
      if (pw <= 0) return;
      const pr = Math.min(barR, pw / 2);
      c.beginPath();
      c.moveTo(px + pr, py);
      c.lineTo(px + pw - pr, py);
      c.arc(px + pw - pr, py + ph / 2, pr, -Math.PI / 2, Math.PI / 2);
      c.lineTo(px + pr, py + ph);
      c.arc(px + pr, py + ph / 2, pr, Math.PI / 2, -Math.PI / 2);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    fillPill(barX, barY, barW, barH, 'rgba(148, 163, 184, 0.25)');
    const barGrad = c.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, '#38bdf8');
    barGrad.addColorStop(1, '#a78bfa');
    fillPill(barX, barY, barW * ratio, barH, barGrad);
    c.restore();
  }

  useLogical(c) {
    c.setTransform(this.k, 0, 0, this.k, this.originX, this.originY);
  }

  /** 합쳐진 직후에는 앞 단계 크기에서 실제 크기까지 커진다. 실제 크기를 넘지는 않는다 */
  bodyScale(body) {
    const age = this.pops.get(body.id);
    if (age === undefined || age >= POP_TIME) return 1;
    const from = body.level > 0 ? RADII[body.level - 1] / RADII[body.level] : 1;
    return from + (1 - from) * easeOut(age / POP_TIME);
  }

  drawGlow(c, level, x, y, scale) {
    const size = this.sprites.glow(level).width * 2 / this.k * scale;
    c.drawImage(this.sprites.glow(level), x - size / 2, y - size / 2, size, size);
  }

  drawBody(c, level, x, y, angle, scale) {
    const { k } = this;
    const image = this.sprites.body(level);
    const cos = Math.cos(angle) * scale;
    const sin = Math.sin(angle) * scale;
    const px = this.originX + x * k;
    const py = this.originY + y * k;
    c.setTransform(cos, sin, -sin, cos, px, py);
    c.drawImage(image, -image.width / 2, -image.height / 2);

    const { gloss } = this.sprites;
    const g = RADII[level] * k * scale / 160;
    c.setTransform(g, 0, 0, g, px, py);
    c.drawImage(gloss, -gloss.width / 2, -gloss.height / 2);
    this.useLogical(c);
  }

  /** 넘치면 안 되는 선. 위험하면 붉게 깜박인다 */
  drawLine(c) {
    const danger = this.state === 'ready' ? 0 : this.world.overflow;
    c.save();
    c.beginPath();
    c.moveTo(0, LINE_Y);
    c.lineTo(WIDTH, LINE_Y);
    if (danger > 0) {
      const isSteady = this.state === 'over' || this.isReducedMotion();
      const blink = isSteady ? 1 : 0.55 + 0.45 * Math.sin(this.clock * TAU * 2.5);
      c.fillStyle = `rgba(255, 30, 70, ${(0.08 + 0.16 * danger) * blink})`;
      c.fillRect(0, -PAD_TOP, WIDTH, LINE_Y + PAD_TOP);
      c.strokeStyle = `rgba(255, 60, 90, ${0.3 * blink})`;
      c.lineWidth = 8;
      c.stroke();
      c.strokeStyle = `rgba(255, 110, 130, ${0.35 + 0.65 * blink})`;
      c.lineWidth = 2.5;
    } else {
      c.setLineDash([9, 7]);
      c.strokeStyle = 'rgba(251, 113, 133, 0.55)';
      c.lineWidth = 1.6;
    }
    c.stroke();
    c.restore();
  }

  /** 들고 있는 과일이 처음 닿을 높이까지 내려가는 안내선 */
  drawGuide(c, bodies) {
    const r = RADII[this.current];
    const x = this.aimFor(this.current);
    let landing = HEIGHT - r;
    for (const body of bodies) {
      const reach = r + RADII[body.level];
      const dx = body.x - x;
      if (Math.abs(dx) >= reach) continue;
      const y = body.y - Math.sqrt(reach * reach - dx * dx);
      if (y < landing) landing = y;
    }
    const from = DROP_Y + r + 6;
    const to = landing + r;
    if (to <= from) return;
    c.save();
    c.setLineDash([2, 9]);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, from);
    c.lineTo(x, to);
    c.strokeStyle = FRUITS[this.current].neon;
    c.globalAlpha = this.drag ? 0.9 : 0.5;
    c.lineWidth = 2.6;
    c.stroke();
    c.restore();
  }

  drawEffects(c) {
    // 합쳐진 과일이 잠깐 하얗게 빛난다
    if (this.pops.size) {
      for (const body of this.world.bodies) {
        const age = this.pops.get(body.id);
        if (age === undefined) continue;
        c.globalAlpha = 0.6 * clamp(0, 1 - age / (POP_TIME * 1.6), 1);
        oval(c, body.x, body.y, RADII[body.level] * this.bodyScale(body), RADII[body.level] * this.bodyScale(body), 0, '#fff');
      }
    }
    this.rings.forEach((ring) => {
      const t = ring.age / ring.life;
      c.globalAlpha = 0.7 * (1 - t);
      c.beginPath();
      c.arc(ring.x, ring.y, ring.from + (ring.to - ring.from) * easeOut(t), 0, TAU);
      c.strokeStyle = ring.color;
      c.lineWidth = 1 + 4 * (1 - t);
      c.stroke();
    });
    if (this.particles.length) {
      c.globalCompositeOperation = 'lighter';
      this.particles.forEach((p) => {
        const t = p.age / p.life;
        const size = p.size * 2 * (1 - t * 0.6);
        c.globalAlpha = 1 - t * t;
        c.drawImage(this.sprites.spark(p.level), p.x - size, p.y - size, size * 2, size * 2);
      });
      c.globalCompositeOperation = 'source-over';
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    this.popups.forEach((popup) => {
      const t = popup.age / popup.life;
      const grow = clamp(0, popup.age / 0.12, 1);
      const size = popup.size * (popup.kind === 'score' ? 0.7 + 0.3 * grow : 1.35 - 0.35 * easeOut(grow));
      const y = popup.y - (popup.kind === 'first' ? 8 : 26) * easeOut(t);
      c.globalAlpha = clamp(0, Math.min(grow * 2, (1 - t) * 3), 1);
      c.font = `900 ${size.toFixed(1)}px ${FONT}`;
      c.strokeStyle = 'rgba(8, 5, 28, 0.9)';
      c.lineWidth = size * 0.24;
      c.strokeText(popup.text, popup.x, y);
      c.fillStyle = popup.color;
      c.fillText(popup.text, popup.x, y);
    });
    c.globalAlpha = 1;
  }

  /* ────────────── 터치·마우스 ────────────── */

  /** 화면 좌표를 논리 x로 바꾼다. 흔들리지 않는 바깥 상자(stage)를 기준으로 잰다 */
  aimAt(e) {
    const rect = this.stageEl.getBoundingClientRect();
    if (!rect.width || !this.k) return;
    const pixel = (e.clientX - rect.left) / rect.width * this.pixelW;
    this.aimX = clamp(0, (pixel - this.originX) / this.k, WIDTH);
  }

  handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // 이미 누른 손가락이 있으면 다른 손가락은 무시한다.
    // (isPrimary가 새로 들어왔다면 이전 손가락의 떼기를 놓친 것이므로 새로 받는다)
    if (this.drag && this.drag.id !== e.pointerId && !e.isPrimary) return;
    e.preventDefault();
    this.drag = null;
    if (this.state !== 'playing') return;
    this.focusBoard();
    this.releaseKeys();
    this.drag = { id: e.pointerId };
    this.aimAt(e);
  }

  handlePointerMove(e) {
    if (this.state !== 'playing') return;
    const isDragging = this.drag && this.drag.id === e.pointerId;
    const isHovering = !this.drag && e.pointerType === 'mouse' && e.target === this.canvas;
    if (isDragging || isHovering) this.aimAt(e);
  }

  handlePointerUp(e) {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    this.drag = null;
    if (this.state !== 'playing') return;
    this.aimAt(e);
    this.drop();
  }

  handlePointerCancel(e) {
    if (this.drag && this.drag.id === e.pointerId) this.cancelDrag();
  }

  cancelDrag() {
    this.drag = null;
  }

  focusBoard() {
    this.canvas.focus({ preventScroll: true });
  }

  /* ────────────── 키보드 ────────────── */

  /** 한글 입력 상태에서도 되도록 글자(key)가 아니라 자판 위치(code)로 판단한다 */
  handleKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      this.releaseKeys(); // macOS는 Cmd를 누른 동안 keyup을 보내지 않는다
      return;
    }
    if (e.defaultPrevented || this.state !== 'playing') return;
    const code = e.code || (e.key === ' ' ? 'Space' : e.key);
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space', 'KeyS', 'KeyG'].includes(code)) return;

    // 버튼에 포커스가 있으면 Space는 그 버튼의 몫이다
    const target = e.target instanceof Element ? e.target : null;
    if (code === 'Space' && target && target.closest('button, a, input, select, textarea')) return;

    e.preventDefault();
    if (code === 'ArrowLeft' || code === 'ArrowRight') {
      const side = code === 'ArrowLeft' ? 'left' : 'right';
      if (e.repeat && this.keys[side]) return;
      this.focusBoard(); // 이후의 Space가 버튼이 아니라 상자에 작동하도록
      this.keys[side] = true;
      this.keys.time = 0;
      this.nudgeAim(side === 'left' ? -KEY_NUDGE : KEY_NUDGE);
      return;
    }
    if (e.repeat) return;
    if (code === 'KeyS') {
      this.useShake();
      return;
    }
    if (code === 'KeyG') {
      this.useAntiGravity();
      return;
    }
    this.focusBoard();
    this.drop();
  }

  handleKeyUp(e) {
    const code = e.code || e.key;
    if (code === 'ArrowLeft') this.keys.left = false;
    if (code === 'ArrowRight') this.keys.right = false;
  }

  releaseKeys() {
    this.keys = { left: false, right: false, time: 0 };
  }

  moveByKeys(dt) {
    const direction = Number(this.keys.right) - Number(this.keys.left);
    if (!direction) return;
    this.keys.time += dt;
    const t = clamp(0, this.keys.time / KEY_ACCEL_TIME, 1);
    this.nudgeAim(direction * (KEY_SPEED_MIN + (KEY_SPEED_MAX - KEY_SPEED_MIN) * t) * dt);
  }

  nudgeAim(amount) {
    this.aimX = this.aimFor(this.current) + amount;
    this.aimX = this.aimFor(this.current);
  }

  /* ────────────── 정보 표시 ────────────── */

  updateHud() {
    const isAntiGrav = Boolean(this.world && this.world.isAntiGravity);
    this.scoreEl.textContent = format(this.score);
    this.bestEl.textContent = format(Math.max(this.bestScore, this.score));
    this.badgeEl.textContent = this.shakes;
    const ratio = this.shakes >= SHAKE_MAX ? 1 : clamp(0, this.charge / SHAKE_CHARGE, 1);
    this.gaugeBarEl.style.transform = `translateX(${(ratio - 1) * 100}%)`;
    // disabled 속성은 포커스를 잃게 하므로 모양과 aria 속성으로만 알린다
    const isUsable = this.state === 'playing' && this.shakes > 0 && !isAntiGrav;
    this.shakeBtn.classList.toggle('fm-off', !isUsable);
    this.shakeBtn.setAttribute('aria-disabled', String(!isUsable));
    this.shakeBtn.setAttribute('aria-label', `흔들기 ${this.shakes}개, 충전 ${Math.floor(ratio * 100)}%`);

    this.antiGravBadgeEl.textContent = this.antiGravs;
    const antiRatio = this.antiGravs >= ANTIGRAV_MAX ? 1 : clamp(0, this.antiGravCharge / ANTIGRAV_CHARGE, 1);
    this.antiGravBarEl.style.transform = `translateX(${(antiRatio - 1) * 100}%)`;
    const antiUsable = this.state === 'playing' && this.antiGravs > 0 && !isAntiGrav;
    this.antiGravBtn.classList.toggle('fm-off', !antiUsable && !isAntiGrav);
    this.antiGravBtn.classList.toggle('fm-active', isAntiGrav);
    this.antiGravBtn.setAttribute('aria-disabled', String(!antiUsable));
    this.antiGravBtn.setAttribute(
      'aria-label',
      isAntiGrav
        ? `반중력 작동 중, 남은 개수 ${this.antiGravs}개`
        : `반중력 ${this.antiGravs}개, 충전 ${Math.floor(antiRatio * 100)}%`
    );
  }

  showToast(text) {
    this.cancelLater(this.toastTimer);
    this.toastEl.textContent = text;
    this.toastEl.classList.add('fm-show');
    this.toastTimer = this.later(() => this.toastEl.classList.remove('fm-show'), 1600);
  }

  pulse(el) {
    el.classList.remove('fm-pulse');
    void el.offsetWidth; // 애니메이션을 처음부터 다시 시작
    el.classList.add('fm-pulse');
  }

  /* ────────────── 소리 ────────────── */

  /** 시작 버튼을 누르기 전에는 소리 모듈을 건드리지 않는다 */
  callSound(method, ...args) {
    if (!this.sound || !this.soundStarted) return;
    try {
      this.sound[method](...args);
    } catch (e) {
      console.error('과일 합치기 소리 재생 오류', e);
    }
  }

  /** 효과음. 탭이 가려진 동안에는 멈춘 오디오를 깨우지 않도록 건너뛴다 */
  sfx(method, ...args) {
    if (!document.hidden) this.callSound(method, ...args);
  }

  toggleMute(e) {
    if (!this.sound) return;
    try {
      const muted = this.sound.toggleMute();
      if (!muted && this.state === 'playing') this.callSound('startBGM');
    } catch (err) {
      console.error(err);
    }
    this.updateMuteButton();
    if (e.detail > 0 && this.state === 'playing') this.focusBoard();
  }

  updateMuteButton() {
    const muted = !this.sound || this.sound.isMuted;
    this.muteBtn.firstElementChild.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
  }

  /* ────────────── 창 상태 ────────────── */

  handleBlur() {
    this.releaseKeys();
  }

  handlePageHide() {
    this.saveProgress();
  }

  handleVisibility() {
    this.lastFrame = null; // 가려진 동안 흐른 시간은 세지 않는다
    if (document.hidden) {
      this.cancelDrag();
      this.releaseKeys();
      this.saveProgress();
      this.callSound('suspend');
    } else {
      this.needsRender = true;
      this.callSound('resume');
    }
  }
}
