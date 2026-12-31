/**
 * 도트 서바이벌 - 풀밭 바닥 타일
 *
 * 가장자리가 이어지는 그림 한 장을 만들어 화면에 깔아 둔다. DOM을 쓰지 않는다.
 */

export const FLOOR_W = 320;       // 타일 크기(도트). 세로는 sprite-bake.js의 TILT를 곱해 정수가 되어야 한다
export const FLOOR_H = 192;
const FLOOR_TONES = [[50, 92, 84], [58, 106, 90], [68, 120, 95], [82, 136, 99]];
const FLOOR_BLADE = [104, 160, 106];
const FLOOR_BLADE_DARK = [42, 80, 78];

function lattice(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 가장자리가 이어지는 부드러운 무늬 */
function wrapNoise(u, v, cells, seed) {
  const x = u * cells;
  const y = v * cells;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const smooth = (t) => t * t * (3 - 2 * t);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const at = (i, j) => lattice((ix + i) % cells, (iy + j) % cells, seed);
  return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
}

/** 이어 붙일 수 있는 풀밭 타일 */
export function composeFloor() {
  const data = new Uint8ClampedArray(FLOOR_W * FLOOR_H * 4);
  const put = (x, y, rgb) => {
    const at = (((y + FLOOR_H) % FLOOR_H) * FLOOR_W + ((x + FLOOR_W) % FLOOR_W)) * 4;
    data[at] = rgb[0];
    data[at + 1] = rgb[1];
    data[at + 2] = rgb[2];
    data[at + 3] = 255;
  };
  for (let y = 0; y < FLOOR_H; y++) {
    for (let x = 0; x < FLOOR_W; x++) {
      const u = x / FLOOR_W;
      const v = y / FLOOR_H;
      const n = wrapNoise(u, v, 5, 1) * 0.55 + wrapNoise(u, v, 11, 2) * 0.3 + wrapNoise(u, v, 40, 3) * 0.15;
      const dither = ((x + y) % 2) * 0.035;
      const tone = Math.max(0, Math.min(3, Math.floor((n + dither - 0.26) * 8)));
      put(x, y, FLOOR_TONES[tone]);
    }
  }
  // 짧은 풀잎과 작은 얼룩
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(lattice(i, 1, 9) * FLOOR_W);
    const y = Math.floor(lattice(i, 2, 9) * FLOOR_H);
    const isLight = lattice(i, 3, 9) > 0.45;
    const rgb = isLight ? FLOOR_BLADE : FLOOR_BLADE_DARK;
    put(x, y, rgb);
    put(x, y - 1, rgb);
    if (isLight) {
      put(x + 2, y, rgb);
      put(x + 1, y + 1, FLOOR_BLADE_DARK);
    }
  }
  return { width: FLOOR_W, height: FLOOR_H, data };
}
