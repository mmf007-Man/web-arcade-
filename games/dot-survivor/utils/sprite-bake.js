/**
 * 도트 서바이벌 - 도트 층을 쌓아 그림으로 굽기
 *
 * 층을 쌓는 일은 그림마다 한 번만 한다. 방향과 장면마다 층을 돌려 쌓은 결과를 작은 시트(장)에 모아 두고,
 * 게임 중에는 그 그림을 한 번만 옮겨 그린다. 캔버스의 회전 기능을 쓰면 도트 가장자리가 번지므로 픽셀을 직접 계산한다.
 *
 * 한 장을 굽는 일은 잘게 나뉘어 있어(bakePage) 게임이 도는 동안 조금씩 할 수 있다. 다 구운 뒤에야 캔버스로 한 번에
 * 옮기므로, 이미 쓰고 있는 그림에는 영향이 없다. 무엇을 언제 굽는지는 sprites.js가 정한다.
 * 캔버스로 옮기는 toCanvas()만 DOM을 쓴다.
 */

import { COLORS } from '../logic/models.js';
import { TAU } from '../logic/constants.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
export const TILT = 0.6;          // 비스듬히 내려다보느라 세로가 줄어드는 비율
const LAYER_RISE = 1;             // 한 층을 쌓을 때마다 위로 올리는 도트 수
const PAGE_WIDTH = 1024;

// 빛: 화면의 왼쪽 앞 위에서 비춘다. 방향을 돌리면 밝은 면이 바뀌어 입체감이 산다
const LIGHT = normalize([-0.62, 0.3, 0.72]);
const BASE_SHADE = 0.42;          // 빛을 비스듬히 받는 면의 밝기
const LIGHT_POWER = 0.42;
const THIN_SHADE = 0.6;           // 풀처럼 가는 모형은 면을 따지지 않고 고르게
const TOP_BONUS = 0.16;           // 윗면
const SIDE_CUT = 0.12;            // 옆면
const FOOT_SHADE = 0.12;          // 바닥 쪽 그늘
const FOOT_LAYERS = 6;            // 바닥에서 이 층까지 점점 옅어진다
const CREASE_DEPTH = 4;           // 이만큼 앞뒤로 떨어진 경계에는 그늘 선을 넣는다
const SHADE_STEPS = [0.16, 0.36, 0.56, 0.78]; // 밝기를 다섯 단계로 끊어 도트 그림답게 한다
const DARK_TINT = [38, 22, 84];
const LIGHT_TINT = [255, 246, 206];
export const OUTLINE = [30, 20, 52];
const HIT_COLOR = [255, 255, 255];
const HIT_OUTLINE = [255, 176, 176];


function normalize(v) {
  const d = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / d, v[1] / d, v[2] / d];
}

const mix = (a, b, t) => Math.round(a + (b - a) * t);

/** 색마다 다섯 단계 밝기. 어두운 쪽은 보랏빛, 밝은 쪽은 노란빛으로 기울인다 */
const RAMPS = COLORS.map(([r, g, b, isGlow]) => {
  const tone = (tint, t) => [mix(r, tint[0], t), mix(g, tint[1], t), mix(b, tint[2], t)];
  if (isGlow) return Array.from({ length: 5 }, () => [r, g, b]);
  return [tone(DARK_TINT, 0.56), tone(DARK_TINT, 0.33), tone(DARK_TINT, 0.12), [r, g, b], tone(LIGHT_TINT, 0.34)];
});

/** 칸마다 바깥을 향하는 방향. 주변이 비어 있는 쪽을 더해서 구한다. 층마다 한 번 쉰다 */
function* computeNormals(model) {
  const { half, size, height, data } = model;
  const normals = new Float32Array(data.length * 3);
  // 둘레 칸까지의 번호 차이와 방향. 상자 가장자리에서 먼 칸은 이것으로 바로 찾아 훨씬 빠르다
  const around = [];
  for (let k = -2; k <= 2; k++) {
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i || j || k) around.push({ i, j, k, w: 1 / (i * i + j * j + k * k), step: (k * size + j) * size + i });
      }
    }
  }
  for (let z = 0; z < height; z++) {
    if (z) yield;
    for (let y = -half; y <= half; y++) {
      for (let x = -half; x <= half; x++) {
        const at = model.index(x, y, z);
        if (!data[at]) continue;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        const isDeep = Math.abs(x) <= half - 2 && Math.abs(y) <= half - 2 && z >= 2 && z < height - 2;
        for (let n = 0; n < around.length; n++) {
          const { i, j, k, w, step } = around[n];
          if (isDeep ? data[at + step] : model.get(x + i, y + j, z + k)) continue;
          nx += i * w;
          ny += j * w;
          nz += k * w;
        }
        const d = Math.hypot(nx, ny, nz) || 1;
        normals[at * 3] = nx / d;
        normals[at * 3 + 1] = ny / d;
        normals[at * 3 + 2] = nz / d;
      }
    }
  }
  return normals;
}

/** 칠해진 칸이 가운데에서 가장 멀리 있는 거리. 이보다 먼 곳은 살피지 않아도 된다 */
function modelReach({ half, size, data }) {
  let far = 0;
  for (let at = 0; at < data.length; at++) {
    if (!data[at]) continue;
    const x = (at % size) - half;
    const y = (Math.floor(at / size) % size) - half;
    far = Math.max(far, x * x + y * y);
  }
  return Math.sqrt(far) + 1;
}

/** 모형을 담을 그림 크기와 발밑 위치 */
function measure({ half, height }) {
  const reach = Math.ceil(half * 1.2) + 1;
  const depth = Math.ceil(reach * TILT) + 1;
  const h = depth * 2 + Math.ceil(height * LAYER_RISE);
  return { w: reach * 2 + 1, h, ax: reach, ay: h - depth };
}

/**
 * 층을 angle만큼 돌려 쌓은 그림 한 장을 만든다.
 * 픽셀마다 위층부터 내려가며 처음 만나는 칸을 찾으므로, 아래층부터 덧그린 것과 결과가 같다.
 */
function stackLayers(model, normals, reach, angle, box, scratch) {
  const { half, size, height, data } = model;
  const { w, h, ax, ay } = box;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const { color, shade, depth } = scratch;
  color.fill(0, 0, w * h);

  for (let py = 0; py < h; py++) {
    // 이 줄에서 모형에 닿을 수 있는 층만 살핀다
    const base = py + 0.51 - ay;
    const top = Math.min(height - 1, Math.ceil((reach * TILT - base) / LAYER_RISE));
    const bottom = Math.max(0, Math.floor((-reach * TILT - base) / LAYER_RISE));
    for (let px = 0; px < w; px++) {
      const wx = px - ax; // 픽셀 한가운데가 칸 한가운데와 겹쳐야 정면에서 얼굴이 뭉개지지 않는다
      if (Math.abs(wx) > reach) continue;
      for (let z = top; z >= bottom; z--) {
        const wy = (py + 0.51 - ay + z * LAYER_RISE) / TILT;
        const mx = Math.floor(wy * cos - wx * sin + half + 0.5);
        const my = Math.floor(wx * cos + wy * sin + half + 0.5);
        if (mx < 0 || my < 0 || mx >= size || my >= size) continue;
        const at = (z * size + my) * size + mx;
        const value = data[at];
        if (!value) continue;

        const nx = normals[at * 3];
        const ny = normals[at * 3 + 1];
        const nz = normals[at * 3 + 2];
        const isTop = z === height - 1 || !data[at + size * size];
        const light = (ny * cos - nx * sin) * LIGHT[0] + (ny * sin + nx * cos) * LIGHT[1] + nz * LIGHT[2];
        const i = py * w + px;
        color[i] = value;
        depth[i] = wy;
        const face = isTop ? TOP_BONUS : -SIDE_CUT;
        const foot = FOOT_SHADE * (1 - Math.min(1, z / FOOT_LAYERS));
        shade[i] = model.isThin ? THIN_SHADE : BASE_SHADE + light * LIGHT_POWER + face - foot;
        break;
      }
    }
  }
}

function shadeLevel(value) {
  let level = 0;
  while (level < SHADE_STEPS.length && value > SHADE_STEPS[level]) level++;
  return level;
}

/** 계산한 그림을 시트에 찍는다. isHit이면 하얗게 번쩍이는 그림 */
function stamp(atlas, ox, oy, box, scratch, isHit, isThin) {
  const { w, h } = box;
  const { color, shade, depth } = scratch;
  const put = (x, y, rgb) => {
    const at = ((oy + y) * atlas.width + ox + x) * 4;
    atlas.data[at] = rgb[0];
    atlas.data[at + 1] = rgb[1];
    atlas.data[at + 2] = rgb[2];
    atlas.data[at + 3] = 255;
  };
  const isNear = (x, y, from) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const i = y * w + x;
    return color[i] !== 0 && depth[i] - from > CREASE_DEPTH;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (color[i]) {
        if (isHit) {
          put(x, y, HIT_COLOR);
          continue;
        }
        let level = shadeLevel(shade[i]);
        const d = depth[i];
        if (isThin) {
          put(x, y, RAMPS[color[i]][level]);
          continue;
        }
        if (isNear(x - 1, y, d) || isNear(x + 1, y, d) || isNear(x, y - 1, d) || isNear(x, y + 1, d)) {
          level = Math.max(0, level - 2);
        }
        put(x, y, RAMPS[color[i]][level]);
        continue;
      }
      // 바깥 윤곽선
      if (isThin) continue;
      const touches = (x > 0 && color[i - 1]) || (x < w - 1 && color[i + 1]) ||
        (y > 0 && color[i - w]) || (y < h - 1 && color[i + w]);
      if (touches) put(x, y, isHit ? HIT_OUTLINE : OUTLINE);
    }
  }
}

/** 시트 안의 빈자리를 왼쪽 위부터 차례로 내준다 */
class Shelf {
  constructor(width) {
    this.width = width;
    this.x = 0;
    this.y = 0;
    this.rowHeight = 0;
  }

  take(w, h) {
    if (this.x + w > this.width) {
      this.x = 0;
      this.y += this.rowHeight;
      this.rowHeight = 0;
    }
    const spot = { x: this.x, y: this.y };
    this.x += w;
    this.rowHeight = Math.max(this.rowHeight, h);
    return spot;
  }

  get height() {
    return this.y + this.rowHeight;
  }
}

/** 같은 크기의 그림 묶음. 그림 번호로 시트 안의 위치를 찾는다 */
function makeGroup(shelf, box, count) {
  const sx = new Int16Array(count);
  const sy = new Int16Array(count);
  for (let i = 0; i < count; i++) {
    const spot = shelf.take(box.w, box.h);
    sx[i] = spot.x;
    sy[i] = spot.y;
  }
  return { ...box, sx, sy };
}

/** 한 장에 들어갈 그림 묶음과, 그것을 굽는 일의 목록. 모형은 구울 차례가 되어야 만든다 */
class PageLayout {
  constructor() {
    this.shelf = new Shelf(PAGE_WIDTH);
    this.groups = [];
    this.jobs = [];
  }

  _group(box, count) {
    const group = makeGroup(this.shelf, box, count);
    this.groups.push(group);
    return group;
  }

  /**
   * 모형 count개를 dirs개 방향으로 돌려 굽는다. build(번호)는 모형을 만드는 함수이고, 크기는 0번 모형을 따른다.
   * 만드는 데 오래 걸리는 모형은 build를 제너레이터로 쓰고 크기를 size({ half, height })로 미리 알려, 나눠 만들 수 있다.
   * 그림 번호는 모형 번호 × dirs + 방향. hasHit이면 하얗게 번쩍이는 그림이 그 뒤에 한 벌 더 있다.
   */
  turning(count, build, dirs, hasHit = false, size = null) {
    const first = size ? null : build(0);
    const group = this._group(measure(size ?? first), count * dirs * (hasHit ? 2 : 1));
    this.jobs.push(function* bakeTurning(atlas) {
      const area = group.w * group.h;
      const scratch = { color: new Uint8Array(area), shade: new Float32Array(area), depth: new Float32Array(area) };
      for (let m = 0; m < count; m++) {
        let model = m || !first ? build(m) : first;
        if (size) model = yield* model;
        yield;
        const normals = yield* computeNormals(model);
        const reach = modelReach(model);
        for (let d = 0; d < dirs; d++) {
          stackLayers(model, normals, reach, (d / dirs) * TAU, group, scratch);
          const i = m * dirs + d;
          stamp(atlas, group.sx[i], group.sy[i], group, scratch, false, model.isThin);
          if (hasHit) {
            const hit = i + count * dirs;
            stamp(atlas, group.sx[hit], group.sy[hit], group, scratch, true, model.isThin);
          }
          yield;
        }
      }
    });
    return group;
  }

  /** 픽셀을 직접 찍는 그림 count장. paint(시트, 묶음, 번호)를 부른다 */
  painted(box, count, paint) {
    const group = this._group(box, count);
    this.jobs.push(function* bakePainted(atlas) {
      for (let i = 0; i < count; i++) {
        paint(atlas, group, i);
        yield;
      }
    });
    return group;
  }
}

/**
 * 한 장을 굽는다. define(layout)은 묶음을 만들어 돌려주는 함수이며, 그 값이 결과가 된다.
 * next()를 부를 때마다 조금씩 진행하고, 끝나면 묶음마다 image가 붙고 { groups: 그 결과, image: 캔버스 }를 돌려준다.
 */
export function* bakePage(define) {
  const layout = new PageLayout();
  const result = define(layout);
  yield;
  const atlas = { width: PAGE_WIDTH, height: layout.shelf.height, data: null };
  atlas.data = new Uint8ClampedArray(atlas.width * atlas.height * 4);
  for (let n = 0; n < layout.jobs.length; n++) yield* layout.jobs[n](atlas);
  const image = toCanvas(atlas);
  layout.groups.forEach((group) => { group.image = image; });
  return { groups: result, image };
}

/** 각도를 dirs개 방향 중 가장 가까운 번호로 바꾼다 */
export function dirIndex(angle, dirs) {
  const i = Math.round((angle / TAU) * dirs) % dirs;
  return i < 0 ? i + dirs : i;
}

/** 다 계산한 픽셀을 캔버스로 옮긴다 */
export function toCanvas({ width, height, data }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  return canvas;
}
