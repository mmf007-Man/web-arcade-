/**
 * 도트 서바이벌 - 층별 도트(복셀) 모형 (순수 계산 전용)
 *
 * 모형 하나는 가로로 얇게 썬 층의 묶음이다. 층 z의 (x, y) 칸에 색 번호가 들어 있고 0은 빈칸이다.
 *   x : 캐릭터의 오른손 쪽이 +
 *   y : 캐릭터의 앞쪽이 +
 *   z : 위쪽이 + (0층이 바닥)
 * 좌표는 모형 한가운데가 (0, 0)이 되도록 적고, 저장할 때만 칸 번호로 바꾼다.
 */

/* ──────────────────────────────────────────
   색: [빨강, 초록, 파랑, 스스로 빛남(그늘을 받지 않음)]
   ────────────────────────────────────────── */
const COLOR_TABLE = {
  // 주인공
  hair: [246, 178, 62],
  hairDark: [217, 134, 44],
  skin: [255, 214, 178],
  blush: [255, 148, 138],
  eye: [44, 28, 66, 1],
  eyeLight: [255, 255, 255, 1],
  cape: [222, 48, 66],
  capeTrim: [255, 208, 92],
  capeInside: [150, 26, 58],
  scarf: [255, 244, 222],
  tunic: [58, 104, 206],
  tunicTrim: [236, 240, 255],
  belt: [112, 62, 44],
  buckle: [255, 214, 84],
  pants: [70, 62, 118],
  boots: [122, 68, 46],
  wood: [156, 98, 58],
  gold: [255, 204, 72],
  orb: [104, 244, 255, 1],
  orbLight: [232, 255, 255, 1],
  // 슬라임
  slime: [86, 178, 255],
  slimeLow: [58, 138, 240],
  slimeTop: [132, 214, 255],
  slimeGloss: [240, 252, 255, 1],
  slimeEye: [26, 30, 84, 1],
  slimeMouth: [36, 58, 146, 1],
  slimeBlush: [255, 150, 196],
  // 슬라임 대왕과 보물 상자. 작은 슬라임과 한 식구로 보이되 더 짙은 남보라로 한다
  king: [104, 122, 250],
  kingLow: [70, 82, 214],
  kingTop: [150, 172, 255],
  crownDark: [206, 142, 40],
  crownGem: [255, 74, 104, 1],
  chestLid: [190, 92, 62],
  // 박쥐. 어두운 풀밭과 푸른 슬라임 사이에서 눈에 띄게 밝은 보라로 한다
  batBody: [170, 104, 236],
  batBelly: [226, 188, 255],
  batWing: [216, 92, 214],
  batWingBone: [122, 62, 190],
  batEar: [255, 158, 206],
  batEye: [255, 232, 96, 1],
  batPupil: [52, 20, 74, 1],
  batFang: [255, 255, 255, 1],
  // 장식
  bark: [128, 82, 62],
  leafGreen: [74, 162, 92],
  leafGreenLight: [122, 200, 96],
  leafPink: [240, 134, 172],
  leafPinkLight: [255, 184, 204],
  stone: [138, 144, 172],
  stoneLight: [168, 176, 200],
  moss: [104, 168, 86],
  grass: [92, 178, 88],
  grassLight: [148, 214, 98],
  petalWhite: [255, 250, 240],
  petalYellow: [255, 216, 90],
  petalRed: [255, 118, 118],
  // 먼지
  dust: [206, 214, 170],
  // 무기
  steel: [186, 204, 232],
  steelEdge: [240, 248, 255, 1],
  steelDark: [118, 134, 178],
  grip: [128, 76, 52],
  wind: [168, 255, 226, 1],
  ember: [255, 116, 52, 1],
  flame: [255, 196, 72, 1],
  flameCore: [255, 250, 216, 1],
  // 별 조각. 값이 클수록 색이 바뀐다
  starGold: [255, 220, 84, 1],
  starGoldTip: [255, 250, 206, 1],
  starMint: [122, 244, 214, 1],
  starMintTip: [230, 255, 246, 1],
  starRose: [255, 138, 196, 1],
  starRoseTip: [255, 232, 244, 1],
  // 진화한 무기: 거인의 대검, 서리 톱날, 불사조, 수정
  titanSteel: [214, 204, 226],
  titanDark: [132, 112, 164],
  titanRune: [255, 190, 70, 1],
  ice: [140, 206, 255],
  iceDark: [78, 140, 220],
  iceEdge: [234, 251, 255, 1],
  iceCore: [92, 236, 255, 1],
  phoenixRed: [255, 86, 70, 1],
  phoenixWing: [255, 142, 48, 1],
  crystal: [116, 224, 255, 1],
  crystalPink: [206, 160, 255, 1],
  crystalLight: [244, 255, 255, 1],
  // 고대 탑의 거인: 햇볕에 바랜 모래빛 돌과 이끼, 옥빛 룬
  ruin: [190, 172, 138],
  ruinDark: [138, 118, 98],
  ruinLight: [222, 208, 172],
  ruinSeam: [92, 74, 72],
  ruinMoss: [112, 176, 78],
  ruinMossLight: [160, 212, 96],
  ruinRune: [92, 255, 196, 1],
  // 달빛 치유, 요정의 날개, 가시 덤불
  moon: [255, 246, 176, 1],
  fairy: [255, 176, 224, 1],
  vine: [74, 132, 66],
  vineLight: [128, 186, 84],
  thornTip: [250, 236, 196, 1],
  rose: [255, 96, 132],
  // 은빛 창과 성기사의 돌격창
  lanceShaft: [72, 92, 168],
  lanceGlow: [206, 236, 255, 1],
  paladin: [250, 242, 222],
  paladinGold: [255, 212, 98, 1],
  // 대지의 망치와 대지의 분노
  hammerStone: [184, 158, 122],
  hammerDark: [118, 94, 82],
  hammerRune: [255, 226, 128, 1],
  // 별빛 구슬과 은하수
  orbCore: [255, 255, 255, 1],
  orbShell: [196, 178, 255, 1],
  galaxyTail: [122, 110, 246, 1],
  galaxyPink: [255, 158, 236, 1],
  // 초승달 부메랑과 눈보라 초승달
  crescent: [255, 236, 176],
  crescentDark: [214, 168, 104],
  blizzard: [150, 226, 255],
  blizzardDeep: [92, 122, 232],
  // 별똥별과 유성우. 줍는 별 조각과 헷갈리지 않게 남보랏빛으로 한다
  meteorBody: [188, 164, 255, 1],
  meteorTip: [250, 244, 255, 1],
  meteorTail: [128, 112, 246, 1],
  meteorMoon: [255, 240, 190, 1],
  // 통통 버섯공과 버섯 대행진
  puffCap: [240, 88, 80],
  puffSpot: [255, 250, 236],
  puffStem: [255, 232, 204],
  puffKing: [150, 96, 226],
  puffKingSpot: [255, 216, 96],
  sporeMint: [104, 222, 178],
  sporeGold: [255, 196, 84],
  sporePink: [255, 142, 186],
  // 반짝이 꽃밭과 장미 미궁
  gardenPink: [255, 160, 210],
  gardenYellow: [255, 228, 116],
  gardenSky: [170, 212, 255],
  gardenLeaf: [112, 204, 108],
  roseRed: [226, 40, 84],
  roseLight: [255, 116, 142],
  roseVine: [62, 120, 66],
  // 씨앗 폭탄과 서리 씨앗
  seedShell: [196, 134, 76],
  seedCap: [122, 80, 54],
  seedSprout: [158, 234, 92, 1],
  frostSeed: [150, 214, 255],
  frostSeedCore: [240, 253, 255, 1],
  // 바위 골렘: 거인의 모래빛 돌, 풀밭의 푸른 바위와 다르게 짙은 자줏빛 돌에 연둣빛 이끼를 얹는다
  boulder: [162, 138, 160],
  boulderDark: [122, 100, 130],
  boulderLight: [198, 176, 190],
  boulderMoss: [150, 206, 70],
  boulderMossDark: [96, 160, 62],
  boulderFlower: [255, 176, 208],
  boulderEye: [255, 226, 120, 1],
  boulderPupil: [44, 26, 52, 1],
  // 심술 버섯: 통통 버섯공보다 어두운 자줏빛 고깔 갓과 잿빛 보라 자루
  shroomCap: [186, 38, 96],
  shroomCapDark: [128, 22, 84],
  shroomBand: [255, 150, 120],
  shroomStem: [196, 164, 206],
  shroomBrow: [58, 14, 48, 1],
  shroomEye: [255, 244, 214, 1],
  shroomHot: [255, 104, 72, 1],
  shroomSpore: [255, 190, 120, 1],
  // 펫. 적과 헷갈리지 않게 밝은 색으로 한다. 아기 용은 '용의 포효'의 용과 같은 풀빛에 붉은 날개를,
  // 이끼 거북은 청록 등딱지에 크림색 테두리를 둔다
  petEye: [50, 32, 60, 1],
  fairyHair: [255, 150, 188],
  fairyDress: [134, 226, 150],
  fairyWing: [186, 255, 230, 1],
  fairyWingTip: [255, 255, 240, 1],
  dragonBody: [108, 222, 122],
  dragonBelly: [255, 240, 176],
  dragonSnout: [176, 244, 152],
  dragonWing: [255, 150, 74],
  dragonHorn: [255, 220, 110],
  dragonSpike: [238, 88, 66],
  dragonNose: [44, 116, 82],
  turtleShell: [62, 160, 136],
  turtleSeam: [36, 108, 108],
  turtleRim: [255, 232, 170],
  turtleSkin: [214, 236, 128],
  turtleMoss: [132, 214, 92],
  turtleFlower: [255, 178, 214],
  rabbitFur: [255, 252, 248],
  rabbitEar: [255, 164, 192],
  rabbitMoon: [255, 206, 74, 1]
};

const COLOR_NAMES = Object.keys(COLOR_TABLE);
export const C = {};
COLOR_NAMES.forEach((name, i) => { C[name] = i + 1; });

/** 색 번호로 바로 찾는 표. 0번은 빈칸이라 쓰지 않는다 */
export const COLORS = [[0, 0, 0, 0], ...COLOR_NAMES.map((name) => COLOR_TABLE[name])];

/* ──────────────────────────────────────────
   장면 수
   ────────────────────────────────────────── */
export const HERO_WALK_FRAMES = 6;
export const HERO_IDLE_FRAMES = 2;
export const HERO_FRAMES = HERO_WALK_FRAMES + HERO_IDLE_FRAMES; // 앞쪽이 걷기, 뒤쪽이 서 있기

// 슬라임 장면: 보통, 살짝 눌림, 납작, 늘어남
export const SLIME_NORMAL = 0;
export const SLIME_SOFT = 1;
export const SLIME_FLAT = 2;
export const SLIME_TALL = 3;
const SLIME_SHAPES = [
  { r: 7, h: 9 },
  { r: 7.4, h: 7.6 },
  { r: 8.2, h: 5.8 },
  { r: 6.4, h: 11 }
];
export const SLIME_FRAMES = SLIME_SHAPES.length;

/* ──────────────────────────────────────────
   도트 상자
   ────────────────────────────────────────── */
export class VoxelModel {
  /** half는 가운데에서 가장자리까지의 칸 수, height는 층 수 */
  constructor(half, height, isThin = false) {
    this.isThin = isThin; // 풀처럼 가는 모형은 윤곽선과 면 그늘을 넣지 않는다
    this.half = half;
    this.size = half * 2 + 1;
    this.height = height;
    this.data = new Uint8Array(this.size * this.size * height);
  }

  index(x, y, z) {
    return (z * this.size + y + this.half) * this.size + x + this.half;
  }

  isInside(x, y, z) {
    const h = this.half;
    return x >= -h && x <= h && y >= -h && y <= h && z >= 0 && z < this.height;
  }

  get(x, y, z) {
    return this.isInside(x, y, z) ? this.data[this.index(x, y, z)] : 0;
  }

  set(x, y, z, color) {
    if (this.isInside(x, y, z)) this.data[this.index(x, y, z)] = color;
  }

  /** 이미 칠해진 칸만 다시 칠한다 */
  paint(x, y, z, color) {
    if (this.get(x, y, z)) this.set(x, y, z, color);
  }

  /** 범위 안의 칸마다 color(x, y, z)를 불러 0이 아니면 칠한다 */
  fill(x0, x1, y0, y1, z0, z1, color) {
    for (let z = Math.floor(z0); z <= z1; z++) {
      for (let y = Math.floor(y0); y <= y1; y++) {
        for (let x = Math.floor(x0); x <= x1; x++) {
          const value = typeof color === 'function' ? color(x, y, z) : color;
          if (value) this.set(x, y, z, value);
        }
      }
    }
  }

  blob(cx, cy, cz, rx, ry, rz, color) {
    this.fill(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (x, y, z) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
      if (d > 1) return 0;
      return typeof color === 'function' ? color(x, y, z, d) : color;
    });
  }

  /**
   * 앞(+y)에서 봤을 때 가장 먼저 닿는 칸과 바로 뒤 칸을 칠한다. 얼굴을 그릴 때 쓴다.
   * 비스듬히 보는 시선은 한 층 내려갈 때 1칸 넘게 움직여서, 겉면 한 칸만 칠하면 건너뛰어 안 보일 수 있다.
   */
  paintFront(x, z, color) {
    for (let y = this.half; y >= 0; y--) {
      if (this.get(x, y, z)) {
        this.set(x, y, z, color);
        this.paint(x, y - 1, z, color);
        return;
      }
    }
  }
}

/** 칸 위치에 따라 늘 같은 값을 주는 난수 (0~1) */
export function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ──────────────────────────────────────────
   주인공: 금발 머리, 붉은 망토, 오른손에 지팡이
   ────────────────────────────────────────── */
function heroPose(frame) {
  if (frame >= HERO_WALK_FRAMES) {
    const breathe = frame - HERO_WALK_FRAMES;
    return { leftLeg: 0, rightLeg: 0, leftLift: 0, rightLift: 0, bob: 0, headBob: -breathe, arm: 0, flare: 0, sway: 0 };
  }
  const t = (frame / HERO_WALK_FRAMES) * Math.PI * 2;
  const swing = Math.sin(t);
  const lift = Math.cos(t);
  const bob = Math.abs(swing) < 0.5 ? 1 : 0; // 두 발이 모일 때 몸이 올라간다
  return {
    leftLeg: Math.round(swing * 3),
    rightLeg: Math.round(-swing * 3),
    leftLift: lift > 0.4 ? 1 : 0,
    rightLift: lift < -0.4 ? 1 : 0,
    bob,
    headBob: 0,
    arm: Math.round(-swing * 2),
    flare: 1.6 + bob * 0.8,
    sway: Math.round(Math.sin(t) * 1)
  };
}

export function buildHero(frame) {
  const m = new VoxelModel(12, 32);
  const p = heroPose(frame);
  const b = p.bob;

  // 다리와 장화
  [[-2, p.leftLeg, p.leftLift], [2, p.rightLeg, p.rightLift]].forEach(([x, y, lift]) => {
    m.fill(x - 1, x + 1, -1, 1, 3, 4 + b, C.pants);
    m.fill(x - 1, x + 1, y - 1, y + 1, 2 + lift, 3 + lift, C.pants);
    m.fill(x - 1, x + 1, y - 1, y + 2, lift, 1 + lift, C.boots);
  });

  // 몸통: 푸른 옷, 흰 아랫단, 갈색 허리띠
  m.fill(-6, 6, -5, 5, 4 + b, 11 + b, (x, y, z) => {
    const k = z - b;
    const rx = k < 6 ? 4.9 : 4.6 - (k - 6) * 0.16;
    const ry = k < 6 ? 3.7 : 3.4;
    if ((x / rx) ** 2 + (y / ry) ** 2 > 1) return 0;
    if (k === 4) return C.tunicTrim;
    if (k === 6) return y > 2 && Math.abs(x) <= 1 ? C.buckle : C.belt;
    return C.tunic;
  });

  // 망토: 등 쪽을 감싸는 덩어리. 아래로 갈수록 뒤로 퍼진다. (얇은 껍질로 만들면 구멍이 나 보인다)
  m.fill(-9, 9, -12, 2, 2, 11 + b, (x, y, z) => {
    const drop = 11 + b - z;
    const shift = p.sway * (drop / 9);
    const rx = 5 + drop * 0.24;
    const ry = 4.2 + drop * (0.26 + p.flare * 0.13);
    const d = Math.sqrt(((x - shift) / rx) ** 2 + (y / ry) ** 2);
    if (y > 0.5 - drop * 0.3 || d > 1.04) return 0;
    if (z === 2) return d > 1 - 1.4 / ry ? C.capeTrim : C.capeInside;
    return C.cape;
  });

  // 팔: 왼팔은 흔들고, 오른팔은 지팡이를 쥔다
  const armY = p.arm;
  m.fill(-6, -5, -1, 1, 8 + b, 10 + b, C.tunic);
  m.fill(-7, -6, armY - 1, armY + 1, 6 + b, 8 + b, C.tunic);
  m.fill(-7, -6, armY - 1, armY + 1, 4 + b, 5 + b, C.skin);
  m.fill(5, 6, -1, 1, 8 + b, 10 + b, C.tunic);
  m.fill(6, 8, 1, 3, 7 + b, 8 + b, C.tunic);
  m.fill(7, 9, 3, 5, 7 + b, 8 + b, C.skin);

  // 머리: 앞면은 얼굴, 나머지는 머리카락
  const hz = 17 + b + p.headBob;
  m.blob(0, 0, hz, 7.4, 6.8, 6.6, (x, y, z) => {
    const k = z - hz;
    const fringe = 1.6 + (Math.abs(x + 1) % 4 < 2 ? 0 : 1) - Math.abs(x) * 0.18;
    const isFace = y > 1.4 && k < fringe && Math.abs(x) < 6.4;
    if (isFace) return C.skin;
    return (x * 3 + z) % 7 === 0 && k < 3 ? C.hairDark : C.hair;
  });
  // 앞머리는 얼굴보다 한 칸 튀어나와 그늘을 만든다
  for (let x = -6; x <= 6; x++) {
    const low = Math.abs(x + 1) % 4 < 2 ? 2 : 3;
    for (let k = low; k <= 5; k++) {
      let y = 8;
      while (y > 0 && !m.get(x, y, hz + k)) y--;
      if (y > 1) m.set(x, y + 1, hz + k, C.hair);
    }
  }
  // 삐친 머리와 뒤통수 꽁지
  m.fill(0, 1, -1, 1, hz + 6, hz + 7, C.hair);
  m.fill(1, 2, 0, 2, hz + 8, hz + 8, C.hair);
  m.fill(2, 3, 2, 2, hz + 9, hz + 9, C.hair);
  m.blob(0, -7, hz - 2, 2.4, 2, 3, C.hairDark);

  // 얼굴
  [-3, 3].forEach((x) => {
    const inner = x > 0 ? x - 1 : x + 1;
    for (let k = -2; k <= 1; k++) {
      m.paintFront(x, hz + k, C.eye);
      m.paintFront(inner, hz + k, C.eye);
    }
    m.paintFront(x, hz + 1, C.eyeLight);
    const cheek = x > 0 ? 5 : -5;
    m.paintFront(cheek, hz - 3, C.blush);
    m.paintFront(cheek > 0 ? 4 : -4, hz - 3, C.blush);
  });

  // 목도리
  m.fill(-5, 5, -4, 5, 11 + b, 11 + b, (x, y) => ((x / 5) ** 2 + (y / 4.6) ** 2 <= 1 ? C.scarf : 0));

  // 지팡이: 나무 자루, 금 받침, 빛나는 구슬
  const sx = 9;
  const sy = 5;
  m.fill(sx, sx, sy, sy, 1 + b, 17 + b, C.wood);
  m.set(sx, sy, 1 + b, C.gold);
  m.fill(sx - 1, sx + 1, sy - 1, sy + 1, 18 + b, 18 + b, C.gold);
  m.blob(sx, sy, 21 + b, 2.3, 2.3, 2.5, C.orb);
  m.set(sx - 1, sy + 1, 22 + b, C.orbLight);
  m.fill(sx - 1, sx, sy, sy + 1, 23 + b, 23 + b, C.orbLight);
  return m;
}

/* ──────────────────────────────────────────
   슬라임: 앞에는 얼굴, 꼭대기에는 뒤로 넘어간 물방울 끝
   ────────────────────────────────────────── */
export function buildSlime(frame) {
  const m = new VoxelModel(9, 16);
  const { r, h } = SLIME_SHAPES[frame];

  for (let z = 0; z <= h; z++) {
    const t = z / h;
    // 바닥은 살짝 오므리고 위는 둥글게
    const edge = r * Math.sqrt(Math.max(0, 1 - t ** 2.4)) * (z === 0 ? 0.94 : 1);
    m.fill(-9, 9, -9, 9, z, z, (x, y) => {
      if (x * x + y * y > edge * edge) return 0;
      if (t < 0.22) return C.slimeLow;
      return t > 0.7 ? C.slimeTop : C.slime;
    });
  }

  // 물방울 끝
  const top = Math.floor(h);
  m.fill(-1, 1, -2, 0, top, top, C.slimeTop);
  m.fill(-1, 0, -3, -2, top + 1, top + 1, C.slimeTop);
  m.set(0, -4, top + 1, C.slimeTop);

  // 얼굴
  const eyeZ = Math.max(2, Math.round(h * 0.34));
  const eyeHeight = frame === SLIME_FLAT ? 1 : 3;
  [-3, 3].forEach((x) => {
    const inner = x > 0 ? x - 1 : x + 1;
    for (let k = 0; k <= eyeHeight; k++) {
      m.paintFront(x, eyeZ + k, C.slimeEye);
      m.paintFront(inner, eyeZ + k, C.slimeEye);
    }
    if (eyeHeight > 1) m.paintFront(x, eyeZ + eyeHeight, C.slimeGloss);
    m.paintFront(x > 0 ? 5 : -5, eyeZ - 1, C.slimeBlush);
  });
  m.paintFront(0, eyeZ - 1, C.slimeMouth);
  m.paintFront(-1, eyeZ - 1, C.slimeMouth);
  m.paintFront(1, eyeZ - 1, C.slimeMouth);
  return m;
}

/* ──────────────────────────────────────────
   장식
   ────────────────────────────────────────── */
export function buildTree(isPink) {
  const m = new VoxelModel(16, 42);
  const base = isPink ? C.leafPink : C.leafGreen;
  const light = isPink ? C.leafPinkLight : C.leafGreenLight;

  // 뿌리가 퍼진 줄기
  m.fill(-5, 5, -5, 5, 0, 18, (x, y, z) => {
    const r = z < 3 ? 4.2 - z * 0.6 : 2.5;
    const root = z < 2 && (Math.abs(x) < 1.5 || Math.abs(y) < 1.5) ? 1 : 0;
    return x * x + y * y <= (r + root) ** 2 ? C.bark : 0;
  });

  // 잎 덩어리 여러 개. 겉면만 들쭉날쭉하게 깎아 잎처럼 보이게 한다
  [
    [0, 0, 23, 13, 12.5, 7.5], [-6, 4, 19, 8, 8, 5], [7, -3, 20, 8, 8, 5.5],
    [1, 7, 20, 8, 7, 5], [2, -1, 30, 9, 9, 7], [-3, 1, 35, 5.5, 5.5, 5]
  ].forEach(([cx, cy, cz, rx, ry, rz]) => {
    m.blob(cx, cy, cz, rx, ry, rz, (x, y, z, d) => {
      const n = hash3(x >> 1, y >> 1, z >> 1);
      if (d > 0.8 && n < 0.3) return 0;
      return n > 0.72 ? light : base;
    });
  });
  return m;
}

export function buildRock(variant) {
  const m = new VoxelModel(12, 14);
  const blobs = variant === 0
    ? [[0, 0, 2, 10, 8, 8], [-4, 2, 1, 7, 7, 5], [6, 3, 0, 5, 5, 4]]
    : [[0, 0, 2, 8, 9, 10], [5, -3, 1, 6, 6, 6]];
  blobs.forEach(([cx, cy, cz, rx, ry, rz]) => {
    m.blob(cx, cy, cz, rx, ry, rz, (x, y, z, d) => {
      // 비스듬한 면으로 잘라 각진 바위로 만든다
      if (Math.abs(x - cx) / rx + Math.abs(y - cy) / ry + Math.max(0, z - cz) / rz > 1.42) return 0;
      if (d > 0.86 && hash3(x >> 1, y >> 1, z) < 0.2) return 0;
      return hash3(x >> 1, y >> 1, z >> 1) > 0.7 ? C.stoneLight : C.stone;
    });
  });
  // 꼭대기에 낀 이끼
  m.fill(-12, 12, -12, 12, 5, 13, (x, y, z) => {
    if (!m.get(x, y, z) || m.get(x, y, z + 1)) return 0;
    return hash3(x >> 1, y >> 1, 7) + z * 0.03 > 0.72 ? C.moss : 0;
  });
  return m;
}

export function buildGrass(variant) {
  const m = new VoxelModel(6, 10, true);
  const petals = [0, C.petalWhite, C.petalYellow, C.petalRed][variant];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4;
    const d = Math.sqrt(i / 13) * 4;
    const lean = 1 + hash3(i, variant, 1) * 1.6;
    const tall = 3 + Math.floor(hash3(i, variant, 2) * 4);
    for (let z = 0; z <= tall; z++) {
      const k = d + lean * (z / tall) ** 2;
      const x = Math.round(Math.cos(a) * k);
      const y = Math.round(Math.sin(a) * k);
      m.set(x, y, z, z > tall - 2 ? C.grassLight : C.grass);
    }
  }
  if (petals) {
    [[0, 0, 6], [-3, 2, 5], [3, -1, 7]].forEach(([x, y, z]) => {
      m.fill(x, x, y, y, 0, z - 1, C.grass);
      m.fill(x - 1, x + 1, y - 1, y + 1, z, z, (px, py) => (px === x || py === y ? petals : 0));
      m.set(x, y, z, petals === C.petalYellow ? C.petalWhite : C.petalYellow);
    });
  }
  return m;
}

/** 파편 색. 0~3 슬라임, 4 별 조각, 5 망토, 6 먼지, 7~8 성공 불꽃, 9~10 폭발, 11 보호막, 12~15 박쥐,
    16~19 거인의 돌조각, 20~22 수정, 23~25 불사조, 26~27 바람, 28 달빛, 29 날개, 30~31 얼음, 32~34 가시 덤불.
    그 뒤의 무기와 괴물의 색은 번호를 적지 않고 SHARD_COLORS.indexOf()로 찾는다 */
export const SHARD_COLORS = [
  C.slime, C.slimeLow, C.slimeTop, C.slimeGloss, C.starGold, C.cape, C.dust, C.gold, C.orbLight,
  C.ember, C.flame, C.orb, C.batBody, C.batWingBone, C.batWing, C.batEye,
  C.ruin, C.ruinDark, C.ruinLight, C.ruinMoss, C.crystal, C.crystalPink, C.crystalLight,
  C.phoenixRed, C.flame, C.flameCore, C.wind, C.steelEdge, C.moon, C.fairy, C.ice, C.iceEdge,
  C.vineLight, C.thornTip, C.rose,
  C.lanceGlow, C.paladinGold, C.hammerStone, C.hammerDark, C.hammerRune, C.orbShell, C.galaxyTail, C.galaxyPink,
  C.crescent, C.blizzard, C.blizzardDeep, C.crystalLight,
  C.meteorBody, C.meteorTip, C.meteorMoon,
  C.puffCap, C.puffSpot, C.puffStem,
  C.sporeMint, C.sporeGold, C.sporePink,
  C.gardenPink, C.gardenYellow, C.gardenSky,
  C.roseRed, C.roseLight, C.roseVine,
  C.seedSprout, C.seedShell, C.seedCap,
  C.frostSeed, C.frostSeedCore,
  C.boulder, C.boulderDark, C.boulderLight, C.boulderMoss,
  C.shroomCap, C.shroomCapDark, C.shroomBand, C.shroomStem, C.shroomHot, C.shroomSpore,
  C.fairyWing, C.fairyWingTip, C.turtleMoss, C.turtleFlower, C.rabbitFur, C.rabbitMoon
];
