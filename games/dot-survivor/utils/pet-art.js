/**
 * 도트 서바이벌 - 펫을 캔버스에 그리기: 꼬마 요정, 아기 용, 이끼 거북, 달토끼
 *
 * 모형은 logic/pet-models.js에, 굽는 차례는 sprites.js에 있다. 발밑에는 그림자와 함께 옅은 빛의 고리를 두어
 * 적과 구별한다. 공격용은 금빛, 방어용은 하늘빛이다.
 *   - 꼬마 요정: 날아드는 동안 지나온 자리에 반짝이는 가루가 남는다.
 *   - 아기 용: 부채꼴 불의 바깥 끝과 양옆이 실제로 닿는 범위와 같다. 바닥에 깔아 적과 붉은 예고를 가리지 않는다.
 *   - 이끼 거북: 적을 튕긴 자리에서 짧은 불꽃이 퍼진다.
 *   - 달토끼: 달빛 가루가 용사에게 날아가고, 하트가 떠오른다.
 */

import { TAU } from '../logic/constants.js';
import { FAIRY, DRAGON, TURTLE, RABBIT } from '../logic/ids.js';
import { PETS, PET_OF, BREATH_TIME, HOP_AIR } from '../logic/pets.js';
import {
  FAIRY_UP, FAIRY_MID, FAIRY_BACK, DRAGON_STAND, DRAGON_LEFT, DRAGON_RIGHT, DRAGON_BREATH, TURTLE_LEFT, TURTLE_RIGHT,
  RABBIT_SIT, RABBIT_CROUCH, RABBIT_LEAP, RABBIT_CHEER, petFrames, petRadii, petSizeOf, buildPet
} from '../logic/pet-models.js';
import { TILT, dirIndex } from './sprite-bake.js';
import { groundBox, paintDisc } from './ground-sprites.js';

/* ──────────────────────────────────────────
   조절용 수치 (크기와 높이는 도트, 시간은 초)
   ────────────────────────────────────────── */
const DIRS = 16;
export const MAX_PETS = 2;        // 공격용 하나와 방어용 하나

// 발밑의 고리와 그림자
const MARK_GAP = 3;               // 몸통에서 고리의 바깥 끝까지
const MARK_ATTACK = [255, 226, 138];
const MARK_GUARD = [150, 232, 255];
const SHADOW = [14, 16, 44];

// 꼬마 요정
const FLAPS = [FAIRY_UP, FAIRY_MID, FAIRY_BACK, FAIRY_MID];
const FLAP_RATE = 9;              // 1초에 넘기는 날갯짓 장면 수
const DART_FLAP_RATE = 18;        // 날아드는 동안
const FLY_LIFT = 7;
const FLY_BOB = 1.6;
const TRAIL_COUNT = 10;           // 남겨 두는 가루의 수
const TRAIL_GAP = 6;              // 이만큼 나아갈 때마다 하나씩 남긴다
const TRAIL_TIME = 0.32;

// 아기 용
const WALK_RATE = 8;
const WALKS = [DRAGON_LEFT, DRAGON_STAND, DRAGON_RIGHT, DRAGON_STAND];
const FIRE_RADII = [2, 3, 4, 5, 6, 7, 8]; // 불 뭉치의 크기
const FIRE_TONES = 3;             // 입 쪽부터 밝은 불, 주황 불, 사그라드는 불
const FIRE_COLORS = [
  [[255, 252, 222], [255, 222, 110]], [[255, 214, 96], [255, 146, 48]], [[255, 156, 56], [236, 84, 44]]
];
const FIRE_ALPHAS = [235, 210, 165];
const FIRE_GROW = 0.12;           // 멀어질수록 불 뭉치가 커지는 비율
const FIRE_WAVES = 6;             // 줄지어 밀려 나가는 불의 겹
const FIRE_FLOW = 11;             // 1초에 밀려 나가는 겹의 수
const FIRE_OPEN = 0.14;           // 끝까지 뻗는 데 걸리는 시간. 꺼질 때도 이만큼에 걸쳐 입 쪽부터 사라진다
const FIRE_FLOOR = '#ff9a3c';     // 닿는 범위를 알리는 옅은 바탕
const FIRE_FLOOR_ALPHA = 0.2;
const MOUTH_LIFT = 1.4;           // 입의 높이(몸통 반지름의 배수)

// 이끼 거북
const CRAWL_RATE = 7;
const MAX_BUMPS = 6;
const BUMP_TIME = 0.24;
const BUMP_FRAMES = 3;
const BUMP_RADIUS = 9;
const BUMP_LIFT = 6;
const BUMP_LIGHT = [255, 250, 220];
const BUMP_COLOR = [160, 236, 150];

// 달토끼
const LEAP_LIFT = 6;
const CHEER_LIFT = 3;
const CHEER_RATE = 14;
const HEAL_TIME = 0.9;
const MOTE_TIME = 0.35;           // 달빛 가루가 용사에게 닿는 데 걸리는 시간
const MOTE_COUNT = 4;
const HEART_COUNT = 3;
const HEART_RISE = 18;
const HALO_RADIUS = 14;
const HALO_LIGHT = [255, 250, 214];
const HALO_COLOR = [255, 222, 120];

const PALETTE = {
  o: [48, 30, 62], w: [255, 255, 240], g: [176, 255, 226], y: [255, 214, 84], p: [255, 138, 176], l: [255, 214, 226]
};
const SPARKLES = [
  ['..w..', '..w..', 'wwgww', '..w..', '..w..'],
  ['.....', '..w..', '.wgw.', '..w..', '.....'],
  ['.....', '.....', '..g..', '.....', '.....']
];
const HEART = ['.oo.oo.', 'olpoppo', 'opppppo', '.opppo.', '..opo..', '...o...'];
const MOTE = ['.www.', 'wwyww', 'wyyyw', 'wwyww', '.www.'];

const lerp = (a, b, t) => a + (b - a) * t;
const arc = (t) => 4 * t * (1 - t); // 0에서 1까지 가는 동안 솟았다 내려온다

/** 돌려 쓰는 자리 묶음 */
const makeMarks = (count) => ({
  x: new Float32Array(count), y: new Float32Array(count), at: new Float64Array(count)
});

/** 글자로 적은 작은 그림들의 묶음. 기준점은 한가운데다 */
function rowsGroup(page, pictures) {
  const w = pictures[0][0].length;
  const h = pictures[0].length;
  return page.painted({ w, h, ax: w >> 1, ay: h >> 1 }, pictures.length, (atlas, group, index) => {
    pictures[index].forEach((row, y) => {
      [...row].forEach((letter, x) => {
        if (letter === '.') return;
        const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
        atlas.data.set(PALETTE[letter], at);
        atlas.data[at + 3] = 255;
      });
    });
  });
}

/** 발밑의 고리와 그림자. 번호는 몸집 */
function markGroup(page, id) {
  const radii = petRadii(id);
  const color = PET_OF[id].isAttack ? MARK_ATTACK : MARK_GUARD;
  const most = Math.ceil(radii[radii.length - 1]) + MARK_GAP;
  return page.painted(groundBox(most), radii.length, (atlas, group, index) => {
    const body = radii[index];
    paintDisc(atlas, group, index, body + MARK_GAP, (d, angle, x, y) => {
      if (d > body + MARK_GAP - 1.6) return [color, 150];
      if (d > body) return (x + y) % 2 ? [color, 80] : null;
      return [SHADOW, 86];
    });
  });
}

/** 불 뭉치. 가장자리가 일렁이고 속이 밝다. 번호는 색 × 크기 수 + 크기 */
function drawFire(atlas, group, index) {
  const radius = FIRE_RADII[index % FIRE_RADII.length];
  const tone = Math.floor(index / FIRE_RADII.length);
  const [light, color] = FIRE_COLORS[tone];
  paintDisc(atlas, group, index, radius + 0.4, (d, angle, x, y) => {
    const edge = radius * (0.88 + 0.12 * Math.sin(angle * 5 + tone * 2));
    if (d > edge) return (x + y) % 2 ? [color, FIRE_ALPHAS[tone] >> 1] : null;
    return [d < edge * 0.55 ? light : color, FIRE_ALPHAS[tone]];
  });
}

/** 튕긴 자리에서 여덟 갈래로 퍼지는 불꽃 */
function drawBump(atlas, group, index) {
  const [from, to] = [[0, 4], [3, 7.5], [6.5, 9]][index];
  const step = TAU / 8;
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = y - group.ay;
      const d = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const side = Math.abs(d * Math.sin(angle - Math.round(angle / step) * step)); // 가장 가까운 갈래에서 벗어난 거리
      if (d < from || d > to || side > (index ? 0.8 : 1.6)) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data.set(d < (from + to) / 2 ? BUMP_COLOR : BUMP_LIGHT, at);
      atlas.data[at + 3] = 255;
    }
  }
}

/** 회복할 때 용사의 발밑에 비치는 달빛 */
function drawHalo(atlas, group, index) {
  paintDisc(atlas, group, index, HALO_RADIUS, (d, angle, x, y) => {
    if (HALO_RADIUS - d < 1.8) return [HALO_LIGHT, 200];
    return (x + y) % 2 ? [HALO_COLOR, Math.round(60 + 80 * (d / HALO_RADIUS))] : null;
  });
}

/** 펫마다 따로 굽는 그림. bodies는 몸집마다의 묶음이고, 그림 번호는 장면 × 방향 수 + 방향이다 */
const EXTRAS = {
  [FAIRY]: (page) => ({ sparkle: rowsGroup(page, SPARKLES) }),
  [DRAGON]: (page) => ({
    fire: page.painted(groundBox(FIRE_RADII[FIRE_RADII.length - 1] + 1), FIRE_TONES * FIRE_RADII.length, drawFire)
  }),
  [TURTLE]: (page) => ({
    bump: page.painted(
      { w: BUMP_RADIUS * 2 + 1, h: BUMP_RADIUS * 2 + 1, ax: BUMP_RADIUS, ay: BUMP_RADIUS }, BUMP_FRAMES, drawBump
    )
  }),
  [RABBIT]: (page) => ({
    halo: page.painted(groundBox(HALO_RADIUS), 1, drawHalo),
    heart: rowsGroup(page, [HEART]),
    mote: rowsGroup(page, [MOTE])
  })
};
const PAGE_NAMES = { [FAIRY]: 'pet-fairy', [DRAGON]: 'pet-dragon', [TURTLE]: 'pet-turtle', [RABBIT]: 'pet-rabbit' };

export const PET_PAGES = Object.fromEntries(PETS.map(({ id }) => [id, {
  [PAGE_NAMES[id]]: (page) => ({
    bodies: petRadii(id).map((radius, size) => page.turning(petFrames(id), (frame) => buildPet(id, size, frame), DIRS)),
    mark: markGroup(page, id),
    ...EXTRAS[id](page)
  })
}]));

export class PetPainter {
  /** first는 줄에 걸 때 쓰는 첫 번호 */
  constructor(renderer, first) {
    this.renderer = renderer;
    this.first = first;
    // 요정이 지나온 자리. 돌려 쓰며, at은 남긴 때의 화면 시계다
    this.trail = makeMarks(TRAIL_COUNT);
    this.bumps = makeMarks(MAX_BUMPS);
    this.clear();
  }

  /** 새 판을 시작할 때 남은 효과를 지운다 */
  clear() {
    this.trail.at.fill(-1);
    this.trailNext = 0;
    this.bumps.at.fill(-1);
    this.bumpNext = 0;
    this.healAt = -1;
  }

  /** 펫이 행동한 자리의 효과를 시작한다. 요정과 용은 위치와 남은 시간으로 그리므로 할 일이 없다 */
  act(x, y, id) {
    const { clock } = this.renderer;
    if (id === RABBIT) this.healAt = clock;
    if (id !== TURTLE) return;
    const { bumps } = this;
    bumps.x[this.bumpNext] = x;
    bumps.y[this.bumpNext] = y;
    bumps.at[this.bumpNext] = clock;
    this.bumpNext = (this.bumpNext + 1) % MAX_BUMPS;
  }

  _pages(id) {
    return this.renderer.sheet.get(PAGE_NAMES[id]);
  }

  /** 바닥에 깔리는 것: 용의 불과 달빛. 붉은 예고보다 먼저 그린다 */
  drawGround({ pets }, alpha) {
    if (pets.attackId === DRAGON) {
      const unit = pets.unitOf(DRAGON);
      if (unit.breathLeft > 0) this._drawBreath(unit, pets.stage, alpha);
    }
    const age = this._healAge(pets);
    if (age < MOTE_TIME) return;
    const { renderer } = this;
    renderer.ctx.globalAlpha = 1 - (age - MOTE_TIME) / (HEAL_TIME - MOTE_TIME);
    renderer.put(this._pages(RABBIT).halo, 0, renderer.centerX, renderer.centerY);
    renderer.ctx.globalAlpha = 1;
  }

  /** 회복해 준 뒤 흐른 시간. 보여 줄 것이 없으면 -1 */
  _healAge({ guardId }) {
    if (guardId !== RABBIT || this.healAt < 0) return -1;
    const age = this.renderer.clock - this.healAt;
    return age < HEAL_TIME ? age : -1;
  }

  /**
   * 부채꼴 불. 불 뭉치가 겹겹이 밀려 나가며 커진다. 뭉치마다 바깥 끝이 닿는 거리와 양옆 각도를 넘지 않게 놓고,
   * 가장 바깥 겹은 늘 끝에 붙여 어디까지 닿는지 보이게 한다.
   */
  _drawBreath(unit, stage, alpha) {
    const { renderer } = this;
    const { ctx, k, clock } = renderer;
    const { breathLeft, breathAngle, breathRange, breathSpread } = unit;
    const x = lerp(unit.px, unit.x, alpha);
    const y = lerp(unit.py, unit.y, alpha);
    const near = Math.max(0, 1 - breathLeft / FIRE_OPEN);                  // 꺼질 때 입 쪽부터 빈다
    const far = Math.min(1, (BREATH_TIME - breathLeft) / FIRE_OPEN + 0.25); // 처음에는 짧게 시작한다

    const sx = renderer.screenX(x);
    const sy = renderer.screenY(y);
    const reach = breathRange * far * k;
    ctx.globalAlpha = FIRE_FLOOR_ALPHA * (1 - near);
    ctx.fillStyle = FIRE_FLOOR;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.ellipse(sx, sy, reach, reach * TILT, 0, breathAngle - breathSpread, breathAngle + breathSpread);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    const { fire } = this._pages(DRAGON);
    const radii = petRadii(DRAGON);
    const body = radii[petSizeOf(DRAGON, stage)];
    const flow = (clock * FIRE_FLOW) % 1;
    for (let wave = 0; wave <= FIRE_WAVES; wave++) {
      const t = wave === FIRE_WAVES ? 1 : (wave + flow) / FIRE_WAVES;
      if (t < near || t > far) continue;
      const end = lerp(body, breathRange, t);     // 이 겹의 바깥 끝
      let size = 0;
      while (size < FIRE_RADII.length - 1 && FIRE_RADII[size] < 1.6 + end * FIRE_GROW) size++;
      const radius = FIRE_RADII[size];
      const d = end - radius;
      if (d <= 0) continue;
      const side = Math.max(0, breathSpread - Math.asin(Math.min(1, radius / d)));
      const count = Math.max(1, Math.ceil((side * 2 * d) / (radius * 1.5)) + 1);
      const tone = Math.min(FIRE_TONES - 1, Math.floor(t * FIRE_TONES));
      const lift = Math.max(0, 1 - t * 2.5) * body * MOUTH_LIFT;
      for (let i = 0; i < count; i++) {
        const angle = breathAngle + (side && count > 1 ? lerp(-side, side, i / (count - 1)) : 0);
        renderer.put(
          fire, tone * FIRE_RADII.length + size, renderer.screenX(x + Math.cos(angle) * d),
          renderer.screenY(y + Math.sin(angle) * d) - Math.round(lift * k)
        );
      }
    }
  }

  /** 발밑의 고리를 그리고 앞뒤 순서에 끼워 넣는다 */
  queueItems({ pets }, alpha) {
    if (pets.attackId >= 0) this._queue(pets, 0, pets.attackId, alpha);
    if (pets.guardId >= 0) this._queue(pets, 1, pets.guardId, alpha);
  }

  _queue(pets, item, id, alpha) {
    const { renderer } = this;
    const unit = pets.unitOf(id);
    const y = renderer.screenY(lerp(unit.py, unit.y, alpha));
    renderer.put(this._pages(id).mark, petSizeOf(id, pets.stage), renderer.screenX(lerp(unit.px, unit.x, alpha)), y);
    renderer.queue(this.first + item, y);
  }

  /** item은 0이면 공격용, 1이면 방어용. y는 발밑의 화면 높이 */
  drawItem({ pets }, item, y, alpha) {
    const id = item ? pets.guardId : pets.attackId;
    const unit = pets.unitOf(id);
    if (id === FAIRY) {
      this._leaveTrail(unit, alpha);
      this._drawTrail();
      this._drawFairy(unit, pets.stage, y, alpha);
    } else if (id === DRAGON) this._drawDragon(unit, pets.stage, y, alpha);
    else if (id === TURTLE) this._drawTurtle(unit, pets.stage, y, alpha);
    else this._drawRabbit(unit, pets.stage, y, alpha);
  }

  _putBody(id, unit, stage, frame, lift, y, alpha) {
    const { renderer } = this;
    renderer.put(
      this._pages(id).bodies[petSizeOf(id, stage)], frame * DIRS + dirIndex(unit.angle, DIRS),
      renderer.screenX(lerp(unit.px, unit.x, alpha)), y - Math.round(lift * renderer.k)
    );
  }

  _drawFairy(unit, stage, y, alpha) {
    const { clock } = this.renderer;
    const flap = Math.floor(clock * (unit.isDarting ? DART_FLAP_RATE : FLAP_RATE)) % FLAPS.length;
    this._putBody(FAIRY, unit, stage, FLAPS[flap], FLY_LIFT + Math.sin(clock * 5) * FLY_BOB, y, alpha);
  }

  /** 날아드는 동안 일정한 거리마다 자리를 적어 둔다 */
  _leaveTrail(unit, alpha) {
    if (!unit.isDarting) return;
    const { trail } = this;
    const { clock } = this.renderer;
    const x = lerp(unit.px, unit.x, alpha);
    const y = lerp(unit.py, unit.y, alpha);
    const last = (this.trailNext + TRAIL_COUNT - 1) % TRAIL_COUNT;
    const isNear = Math.hypot(x - trail.x[last], y - trail.y[last]) < TRAIL_GAP;
    if (isNear && clock - trail.at[last] < TRAIL_TIME) return;
    trail.x[this.trailNext] = x;
    trail.y[this.trailNext] = y;
    trail.at[this.trailNext] = clock;
    this.trailNext = (this.trailNext + 1) % TRAIL_COUNT;
  }

  _drawTrail() {
    const { renderer, trail } = this;
    const { clock, k } = renderer;
    const { sparkle } = this._pages(FAIRY);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const age = clock - trail.at[i];
      if (trail.at[i] < 0 || age >= TRAIL_TIME) continue;
      const frame = Math.floor((age / TRAIL_TIME) * SPARKLES.length);
      const lift = Math.round((FLY_LIFT + 5 + (i % 3) * 2 - age * 10) * k);
      renderer.put(sparkle, frame, renderer.screenX(trail.x[i]), renderer.screenY(trail.y[i]) - lift);
    }
  }

  _drawDragon(unit, stage, y, alpha) {
    let frame = DRAGON_STAND;
    if (unit.breathLeft > 0) frame = DRAGON_BREATH;
    else if (unit.moving) frame = WALKS[Math.floor(this.renderer.clock * WALK_RATE) % WALKS.length];
    this._putBody(DRAGON, unit, stage, frame, 0, y, alpha);
  }

  _drawTurtle(unit, stage, y, alpha) {
    const frame = Math.floor(this.renderer.clock * CRAWL_RATE) % 2 ? TURTLE_LEFT : TURTLE_RIGHT;
    this._putBody(TURTLE, unit, stage, frame, 0, y, alpha);
  }

  _drawRabbit(unit, stage, y, alpha) {
    const { hop } = unit;
    let frame = RABBIT_SIT;
    let lift = 0;
    if (hop > 0 && hop < HOP_AIR) {
      frame = RABBIT_LEAP;
      lift = arc(hop / HOP_AIR) * LEAP_LIFT;
    } else if (hop > 0) frame = RABBIT_CROUCH;
    if (unit.healLeft > 0) {
      frame = RABBIT_CHEER;
      lift = Math.abs(Math.sin(unit.healLeft * CHEER_RATE)) * CHEER_LIFT;
    }
    this._putBody(RABBIT, unit, stage, frame, lift, y, alpha);
  }

  /** 물체를 모두 그린 뒤, 상자와 붉은 예고보다 먼저 덧그리는 작은 효과 */
  drawEffects({ pets }, alpha) {
    if (pets.guardId === TURTLE) this._drawBumps();
    const age = this._healAge(pets);
    if (age >= 0) this._drawHeal(pets.unitOf(RABBIT), age, alpha);
  }

  _drawBumps() {
    const { renderer, bumps } = this;
    const { clock, k } = renderer;
    for (let i = 0; i < MAX_BUMPS; i++) {
      const age = clock - bumps.at[i];
      if (bumps.at[i] < 0 || age >= BUMP_TIME) continue;
      const frame = Math.floor((age / BUMP_TIME) * BUMP_FRAMES);
      renderer.put(
        this._pages(TURTLE).bump, frame, renderer.screenX(bumps.x[i]), renderer.screenY(bumps.y[i]) - BUMP_LIFT * k
      );
    }
  }

  /** 달빛 가루가 토끼에게서 용사에게 날아간 뒤, 용사 둘레에서 하트가 떠오른다 */
  _drawHeal(unit, age, alpha) {
    const { renderer } = this;
    const { k, centerX, centerY } = renderer;
    const { heart, mote } = this._pages(RABBIT);
    if (age < MOTE_TIME) {
      const fromX = renderer.screenX(lerp(unit.px, unit.x, alpha));
      const fromY = renderer.screenY(lerp(unit.py, unit.y, alpha));
      for (let i = 0; i < MOTE_COUNT; i++) {
        const t = (age / MOTE_TIME) * 1.3 - i * 0.1;
        if (t < 0 || t > 1) continue;
        const lift = (10 + arc(t) * 12) * k;
        renderer.put(mote, 0, Math.round(lerp(fromX, centerX, t)), Math.round(lerp(fromY, centerY, t) - lift));
      }
      return;
    }
    const t = (age - MOTE_TIME) / (HEAL_TIME - MOTE_TIME);
    renderer.ctx.globalAlpha = Math.min(1, (1 - t) * 2.5);
    for (let i = 0; i < HEART_COUNT; i++) {
      const side = (i - (HEART_COUNT - 1) / 2) * 11;
      const lift = 12 + (i % 2) * 9 + t * HEART_RISE;
      renderer.put(heart, 0, centerX + Math.round(side * k), centerY - Math.round(lift * k));
    }
    renderer.ctx.globalAlpha = 1;
  }
}
