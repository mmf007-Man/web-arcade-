/**
 * 도트 서바이벌 - 캔버스 그리기
 *
 * 도트 한 칸을 캔버스 픽셀 K개로 그리고, 완성된 캔버스를 CSS로 정수 배 확대한다.
 *   - 모든 도트가 화면 픽셀 정수 개를 차지하므로 크기가 고르고 번지지 않는다.
 *   - 물체는 도트 한 칸이 아니라 캔버스 픽셀(1/K칸) 단위로 움직이므로 카메라가 덜컹거리지 않는다.
 *   - 실제로 칠하는 픽셀 수는 화면보다 훨씬 적다.
 */

import { TILT, dirIndex } from './sprite-bake.js';
import { HERO_DIRS, SLIME_DIRS, BAT_DIRS, STAR_DIRS, DECOR_TURNS } from './sprites.js';
import {
  SHADOW_HERO, SHADOW_SLIME, SHADOW_TREE, SHADOW_ROCK, SHADOW_BAT, SHADOW_STONE
} from './ground-sprites.js';
import { FLOOR_W, FLOOR_H } from './floor-sprites.js';
import { GearView, MAX_GEAR_ITEMS } from './gear-view.js';
import { BossPainter } from './boss-painter.js';
import { MonsterPainter } from './monster-painter.js';
import { PetPainter, MAX_PETS } from './pet-art.js';
import { ZonePainter } from './zone-view.js';
import { TAU, SLIME, BAT, STONE, SHROOM, isBoss } from '../logic/constants.js';
import { BAT_FRAMES } from '../logic/bat-model.js';
import {
  HERO_WALK_FRAMES, HERO_IDLE_FRAMES, HERO_FRAMES,
  SLIME_NORMAL, SLIME_SOFT, SLIME_FLAT, SLIME_TALL, SLIME_FRAMES
} from '../logic/models.js';
import { MAX_ENEMIES } from '../logic/world.js';
import { HOP_GROUND } from '../logic/crowd.js';
import { MAX_SWELLS } from '../logic/shrooms.js';
import { MAX_DECOR, DECOR_TREE, DECOR_ROCK } from '../logic/decor.js';
import { STAR_FALL_TIME } from '../logic/waves.js';
import {
  TRIAL_RADIUS, TRIAL_HOLD_TIME, TRIAL_STAY_TIME, TRIAL_OFFER, TRIAL_ACTIVE
} from '../logic/trials.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const VIEW_SHORT_SIDE = 195;      // 화면의 짧은 쪽에 담고 싶은 도트 수
const DOT_SIZES = [               // 도트 한 칸의 화면 픽셀 수 = K(캔버스 픽셀) × 확대 배율
  [1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [2, 4], [3, 3], [3, 4], [3, 5], [3, 6]
];
const HERO_SCREEN_Y = 0.54;       // 주인공이 서는 높이(위에서부터의 비율)
const STEP_LENGTH = 5.2;          // 걷는 장면 하나에 나아가는 거리
const IDLE_TIME = 0.55;
const HOP_HEIGHT = 7;
const BAT_LIFT = 7;               // 박쥐가 떠 있는 높이
const BAT_BOB = 1.5;              // 날갯짓에 맞춰 오르내리는 높이
const BAT_FLAP = [0, 1, 2, 1];    // 날갯짓 한 번에 보여 줄 장면
const BLINK_TIME = 0.07;          // 맞은 뒤 깜빡이는 간격
const HURT_WHITE_TIME = 0.42;     // 무적 시간이 이보다 많이 남아 있으면 하얗게 번쩍인다
const GHOST_ALPHA = 0.55;         // 요정의 날개로 피한 뒤 무적인 동안의 진하기
const TREE_HIDE_ALPHA = 0.38;     // 나무가 주인공을 가릴 때의 진하기
const TREE_HIDE_X = 24;
const TREE_HIDE_Y = 60;
const HP_BAR_W = 20;
const STAR_FALL_HEIGHT = 130;     // 큰 별이 내려오기 시작하는 높이
const STAR_CATCH_HEIGHT = 12;     // 큰 별을 받는 높이
const STAR_FALL_SPIN = 20;        // 큰 별이 1초에 넘기는 장면 수
const RING_FADE_TIME = 0.35;      // 시련의 원이 서서히 나타나는 시간
const RING_WARN_TIME = 3;         // 사라지기 전에 깜빡이는 시간

// 줄에 거는 번호: 주인공, 적, 부푼 버섯, 무기와 별 조각, 펫, 장식의 차례
const ENEMY_BASE = 1;
const SWELL_BASE = ENEMY_BASE + MAX_ENEMIES;
const GEAR_BASE = SWELL_BASE + MAX_SWELLS;
const PET_BASE = GEAR_BASE + MAX_GEAR_ITEMS;
const DECOR_BASE = PET_BASE + MAX_PETS;

// 적의 종류마다 다른 그림자. 없으면 슬라임의 것이다
const SHADOWS = { [BAT]: SHADOW_BAT, [STONE]: SHADOW_STONE };

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

/** 뛰기 진행도에 맞는 슬라임 장면 */
function hopFrame(hop) {
  if (hop < HOP_GROUND * 0.4) return SLIME_FLAT;
  if (hop < HOP_GROUND * 0.7) return SLIME_SOFT;
  if (hop < HOP_GROUND) return SLIME_FLAT;
  const air = (hop - HOP_GROUND) / (1 - HOP_GROUND);
  if (air < 0.35) return SLIME_TALL;
  return air < 0.85 ? SLIME_NORMAL : SLIME_SOFT;
}

/** 화면 픽셀 크기에 맞는 도트 크기를 고른다 */
export function pickDotSize(shortSide) {
  let best = DOT_SIZES[0];
  let bestGap = Infinity;
  DOT_SIZES.forEach((pair) => {
    const gap = Math.abs(Math.log(shortSide / (pair[0] * pair[1]) / VIEW_SHORT_SIDE));
    if (gap < bestGap) {
      bestGap = gap;
      best = pair;
    }
  });
  return best;
}

export class Renderer {
  constructor(canvas, sheet) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.sheet = sheet;
    this.k = 2;
    this.visibleEnemies = 0;
    this.clock = 0;               // 지금 그리는 화면의 시계(초)

    // 앞뒤 순서: 캔버스의 가로줄마다 그릴 것을 걸어 두었다가 위에서부터 꺼낸다. 비교 정렬이 필요 없다
    this.rowHead = new Int16Array(0);
    this.itemNext = new Int16Array(DECOR_BASE + MAX_DECOR);
    this.gearView = new GearView(this, GEAR_BASE);
    this.bossPainter = new BossPainter(this);
    this.monsterPainter = new MonsterPainter(this, SWELL_BASE);
    this.petPainter = new PetPainter(this, PET_BASE);
    this.zonePainter = new ZonePainter(this);
  }

  /** 보여 줄 크기(CSS px)에 맞춰 캔버스를 다시 잡고, 보이는 바닥의 절반 크기를 돌려준다 */
  resize(cssW, cssH, dpr) {
    const screenW = Math.max(1, Math.round(cssW * dpr));
    const screenH = Math.max(1, Math.round(cssH * dpr));
    const [k, zoom] = pickDotSize(Math.min(screenW, screenH));
    this.k = k;
    // 모자라 빈틈이 생기지 않게 올림한다. 넘치는 1~2px은 무대가 잘라 낸다
    const w = Math.ceil(screenW / zoom);
    const h = Math.ceil(screenH / zoom);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.canvas.style.width = `${(w * zoom) / dpr}px`;
    this.canvas.style.height = `${(h * zoom) / dpr}px`;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.cssPerPx = zoom / dpr;   // 캔버스 픽셀 하나의 화면 크기(CSS px)
    this.cssPerDot = this.cssPerPx * k;
    this.centerX = Math.round(w / 2);
    this.centerY = Math.round(h * HERO_SCREEN_Y);
    this.rowMargin = 80 * k;      // 화면 위아래 밖에 선 물체도 일부가 보일 수 있다
    this.rowHead = new Int16Array(h + this.rowMargin * 2);
    this.ctx.imageSmoothingEnabled = false; // 캔버스 크기를 바꾸면 초기화되므로 매번 끈다
    return {
      halfW: w / k / 2,
      halfH: (h * HERO_SCREEN_Y) / k / TILT,
      halfDown: (h * (1 - HERO_SCREEN_Y)) / k / TILT
    };
  }

  /** 묶음의 그림 하나를 (x, y) 발밑 기준으로 찍는다. x, y는 캔버스 픽셀 */
  put(group, index, x, y) {
    const { k } = this;
    const dx = x - group.ax * k;
    const dy = y - group.ay * k;
    const dw = group.w * k;
    const dh = group.h * k;
    if (dx >= this.w || dy >= this.h || dx + dw <= 0 || dy + dh <= 0) return false;
    this.ctx.drawImage(group.image, group.sx[index], group.sy[index], group.w, group.h, dx, dy, dw, dh);
    return true;
  }

  screenX(x) {
    return Math.round(x * this.k) - this.camX;
  }

  screenY(y) {
    return Math.round(y * TILT * this.k) - this.camY;
  }

  /** 바닥 위 자리를 화면 글자의 위치(CSS px)로 바꾼다. 방금 그린 카메라를 기준으로 한다 */
  cssX(x) {
    return this.screenX(x) * this.cssPerPx;
  }

  cssY(y) {
    return this.screenY(y) * this.cssPerPx;
  }

  /** 글자가 번지지 않도록 화면 픽셀에 맞춘다 */
  snapCss(value) {
    return Math.round(value * this.dpr) / this.dpr;
  }

  /** 그릴 것을 발밑 높이의 줄에 걸어 둔다 */
  queue(id, y) {
    const row = y + this.rowMargin;
    if (row < 0 || row >= this.rowHead.length) return;
    this.itemNext[id] = this.rowHead[row];
    this.rowHead[row] = id;
  }

  /** alpha는 직전 상태와 현재 상태 사이의 위치(0~1), clock은 화면 시계(초) */
  draw(world, shards, alpha, clock) {
    const { ctx, k } = this;
    const { core } = this.sheet;
    this.clock = clock;
    const heroX = lerp(world.px, world.x, alpha);
    const heroY = lerp(world.py, world.y, alpha);
    this.heroX = heroX;
    this.heroY = heroY;
    this.camX = Math.round(heroX * k) - this.centerX;
    this.camY = Math.round(heroY * TILT * k) - this.centerY;

    this.drawFloor();
    this.drawRings(world, clock);
    this.gearView.drawGround(world);
    this.petPainter.drawGround(world, alpha);
    this.monsterPainter.drawGround(world);
    this.zonePainter.drawGround(world.bosses); // 피해야 할 자리이므로 다른 바닥 그림보다 위에
    this.rowHead.fill(-1);

    // 1. 그림자는 모두 물체보다 먼저 그려, 앞쪽 그림자가 뒤쪽 몸통을 덮지 않게 한다
    const { decor } = world;
    for (let i = 0; i < decor.count; i++) {
      const x = this.screenX(decor.x[i]);
      const y = this.screenY(decor.y[i]);
      const type = decor.type[i];
      if (type === DECOR_TREE) this.put(core.shadow, SHADOW_TREE, x, y);
      else if (type === DECOR_ROCK) this.put(core.shadow, SHADOW_ROCK, x, y);
      this.queue(DECOR_BASE + i, y);
    }
    for (let i = 0; i < world.enemyCount; i++) {
      const x = this.screenX(lerp(world.epx[i], world.ex[i], alpha));
      const y = this.screenY(lerp(world.epy[i], world.ey[i], alpha));
      const kind = world.eKind[i];
      if (isBoss(kind)) this.bossPainter.drawShadow(x, y);
      else this.put(core.shadow, SHADOWS[kind] ?? SHADOW_SLIME, x, y);
      if (kind !== BAT && !world.bosses.isAirborne(i)) this.queue(ENEMY_BASE + i, y);
    }
    this.monsterPainter.queueSwells(world);
    this.gearView.queueItems(world, alpha);
    this.petPainter.queueItems(world, alpha);
    this.put(core.shadow, SHADOW_HERO, this.centerX, this.centerY);
    this.queue(0, this.centerY);

    // 2. 먼 것(위쪽 줄)부터 차례로 그린다
    this.visibleEnemies = 0;
    const rows = this.rowHead.length;
    for (let row = 0; row < rows; row++) {
      for (let id = this.rowHead[row]; id >= 0; id = this.itemNext[id]) {
        const y = row - this.rowMargin;
        if (id >= DECOR_BASE) this.drawDecor(world.decor, id - DECOR_BASE, y);
        else if (id >= PET_BASE) this.petPainter.drawItem(world, id - PET_BASE, y, alpha);
        else if (id >= GEAR_BASE) this.gearView.drawItem(world, id - GEAR_BASE, y, alpha);
        else if (id >= SWELL_BASE) this.monsterPainter.drawSwell(world, id - SWELL_BASE, y);
        else if (id >= ENEMY_BASE) this.drawWalker(world, id - ENEMY_BASE, y, alpha);
        else {
          this.gearView.ultimate.drawBehind(world);
          this.gearView.defense.drawBehind(world);
          this.drawHero(world, alpha, clock);
          this.gearView.defense.drawFront(world);
          this.gearView.ultimate.drawFront(world);
        }
      }
    }

    // 3. 박쥐와 뛰어오른 보스는 나무보다 높이 있으므로 맨 위에 그린다. 나무에 가려 피할 틈이 줄어드는 일도 없다
    for (let i = 0; i < world.enemyCount; i++) {
      if (world.eKind[i] === BAT) this.drawBat(world, i, alpha);
      else if (world.bosses.isAirborne(i)) {
        this.drawWalker(world, i, this.screenY(lerp(world.epy[i], world.ey[i], alpha)), alpha);
      }
    }

    // 4. 놓치면 안 되는 상자와 예고는 무리에 가려지지 않게 그 위에 그린다
    this.petPainter.drawEffects(world, alpha);
    this.bossPainter.drawChests(world, alpha, clock);
    this.monsterPainter.drawCovers(world);
    this.zonePainter.drawCovers(world.bosses);
    for (let i = 0; i < shards.count; i++) {
      this.put(core.shard, shards.color[i], this.screenX(shards.x[i]),
        this.screenY(shards.y[i]) - Math.round(shards.z[i] * k));
    }
    this.drawBigStar(world.waves.starLeft, clock);
    this.drawBars(world);
    ctx.globalAlpha = 1;
  }

  /** 웨이브를 버텨 얻은 큰 별이 주인공 머리 위로 내려온다 */
  drawBigStar(left, clock) {
    if (left <= 0) return;
    const t = left / STAR_FALL_TIME;
    const lift = Math.round(lerp(STAR_CATCH_HEIGHT, STAR_FALL_HEIGHT, t * t) * this.k);
    const x = this.centerX;
    const y = this.centerY - lift;
    this.put(this.sheet.get('bigStar'), Math.floor(clock * STAR_FALL_SPIN) % STAR_DIRS, x, y);
  }

  drawFloor() {
    const { ctx, k } = this;
    const w = FLOOR_W * k;
    const h = FLOOR_H * k;
    const left = -(((this.camX % w) + w) % w);
    const top = -(((this.camY % h) + h) % h);
    for (let y = top; y < this.h; y += h) {
      for (let x = left; x < this.w; x += w) ctx.drawImage(this.sheet.floor, 0, 0, FLOOR_W, FLOOR_H, x, y, w, h);
    }
  }

  /** 시련의 원. 밝은 테두리는 고르는 동안에는 머문 시간, 시작한 뒤에는 버틴 시간만큼 차오른다 */
  drawRings(world, clock) {
    const { ctx, k } = this;
    const { trials } = world;
    for (let i = 0; i < 2; i++) {
      if (!trials.isShown(i)) continue;
      const isActive = trials.phase === TRIAL_ACTIVE;
      const x = this.screenX(trials.x[i]);
      const y = this.screenY(trials.y[i]);
      let strength = isActive ? 1 : Math.min(1, trials.age / RING_FADE_TIME);
      const isWarning = isActive ? !trials.isInside : trials.phase === TRIAL_OFFER && trials.timer < RING_WARN_TIME;
      if (isWarning) strength *= 0.6 + 0.4 * Math.sin(clock * 14);
      ctx.globalAlpha = strength;
      this.put(this.sheet.get('ring'), trials.kind[i] * 2, x, y);
      ctx.globalAlpha = 1;

      const ratio = isActive ? trials.held / TRIAL_HOLD_TIME : trials.stay[i] / TRIAL_STAY_TIME;
      if (ratio <= 0) continue;
      // 위쪽에서 시계 방향으로 벌린 부채꼴 안쪽만 그린다
      const reach = TRIAL_RADIUS * 1.2 * k;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.ellipse(x, y, reach, reach * TILT, 0, -TAU / 4, -TAU / 4 + TAU * Math.min(1, ratio));
      ctx.closePath();
      ctx.clip();
      this.put(this.sheet.get('ring'), trials.kind[i] * 2 + 1, x, y);
      ctx.restore();
    }
  }

  drawHero(world, alpha, clock) {
    const angle = lerp(world.prevAngle, world.angle, alpha);
    const isWalking = Math.hypot(world.vx, world.vy) > 8;
    const frame = isWalking
      ? Math.floor(world.walked / STEP_LENGTH) % HERO_WALK_FRAMES
      : HERO_WALK_FRAMES + (Math.floor(clock / IDLE_TIME) % HERO_IDLE_FRAMES);
    const isGhost = world.isDodged && world.hurt > 0; // 피한 뒤에는 번쩍이지 않고 비쳐 보인다
    // 별의 축복이 깜빡이는 것과 헷갈리지 않게, 축복 동안에는 몸을 번쩍이지 않는다
    const isHurt = !isGhost && world.hurt > 0 && world.ultimates.blessingLeft <= 0;
    const isWhite = isHurt && world.hurt > HURT_WHITE_TIME;
    const isBlink = isHurt && !isWhite && !world.isOver;
    if (isBlink && Math.floor(world.hurt / BLINK_TIME) % 2) return;
    const row = (isWhite ? HERO_FRAMES : 0) + frame;
    this.ctx.globalAlpha = isGhost ? GHOST_ALPHA : 1;
    this.put(this.sheet.core.hero, row * HERO_DIRS + dirIndex(angle, HERO_DIRS), this.centerX, this.centerY);
    this.ctx.globalAlpha = 1;
  }

  drawWalker(world, i, y, alpha) {
    const kind = world.eKind[i];
    if (kind === SLIME) {
      this.drawSlime(world, i, y, alpha);
      return;
    }
    let isDrawn = false;
    if (kind === STONE) isDrawn = this.monsterPainter.drawStone(world, i, y, alpha);
    else if (kind === SHROOM) isDrawn = this.monsterPainter.drawShroom(world, i, y, alpha);
    else isDrawn = this.bossPainter.drawBoss(world, i, y, alpha);
    if (isDrawn) this.visibleEnemies++;
  }

  drawSlime(world, i, y, alpha) {
    const hop = world.eHop[i];
    const air = hop < HOP_GROUND ? 0 : (hop - HOP_GROUND) / (1 - HOP_GROUND);
    const lift = Math.round(4 * air * (1 - air) * HOP_HEIGHT * this.k);
    const row = (world.eFlash[i] > 0 ? SLIME_FRAMES : 0) + hopFrame(hop);
    const x = this.screenX(lerp(world.epx[i], world.ex[i], alpha));
    const index = row * SLIME_DIRS + dirIndex(world.eAngle[i], SLIME_DIRS);
    if (!this.put(this.sheet.core.slime, index, x, y - lift)) return;
    this.visibleEnemies++;
    this.gearView.defense.drawFrozen(world, i, x, y - lift);
  }

  /** 그림자가 맞는 자리다. 날개를 내리칠 때 몸이 올라간다 */
  drawBat(world, i, alpha) {
    const y = this.screenY(lerp(world.epy[i], world.ey[i], alpha));
    const flap = world.eHop[i];
    const lift = Math.round((BAT_LIFT - Math.cos(flap * TAU) * BAT_BOB) * this.k);
    const row = (world.eFlash[i] > 0 ? BAT_FRAMES : 0) + BAT_FLAP[Math.floor(flap * BAT_FLAP.length) % BAT_FLAP.length];
    const x = this.screenX(lerp(world.epx[i], world.ex[i], alpha));
    const index = row * BAT_DIRS + dirIndex(world.eAngle[i], BAT_DIRS);
    if (!this.put(this.sheet.get('bat'), index, x, y - lift)) return;
    this.visibleEnemies++;
    this.gearView.defense.drawFrozen(world, i, x, y - lift);
  }

  drawDecor(decor, i, y) {
    const type = decor.type[i];
    const variant = decor.variant[i];
    const x = this.screenX(decor.x[i]);
    if (type === DECOR_TREE) {
      // 나무 뒤로 들어갈수록 서서히 비쳐 보인다
      const behind = decor.y[i] - this.heroY;
      const side = Math.abs(decor.x[i] - this.heroX);
      const cover = behind <= 0 ? 0 : clamp(0, (TREE_HIDE_X - side) / 6, 1) *
        clamp(0, behind / 8, 1) * clamp(0, (TREE_HIDE_Y + 14 - behind) / 14, 1);
      this.ctx.globalAlpha = 1 - cover * (1 - TREE_HIDE_ALPHA);
      this.put(this.sheet.core.tree, variant % (DECOR_TURNS * 2), x, y);
      this.ctx.globalAlpha = 1;
    } else if (type === DECOR_ROCK) {
      this.put(this.sheet.core.rock, variant % (DECOR_TURNS * 2), x, y);
    } else {
      this.put(this.sheet.core.grass, variant % (DECOR_TURNS * 4), x, y);
    }
  }

  /** 주인공 발밑의 체력 막대. 보호막이 있으면 바로 아래에 남은 양을 잇댄다 */
  drawBars(world) {
    const { ctx, k } = this;
    const x = this.centerX - (HP_BAR_W / 2) * k;
    const y = this.centerY + 8 * k;
    const { hp, maxHp, shield, shieldMax } = world.defense;
    const ratio = hp / maxHp;
    ctx.fillStyle = '#1e1434';
    ctx.fillRect(x - k, y - k, (HP_BAR_W + 2) * k, (shield > 0 ? 6 : 4) * k);
    ctx.fillStyle = ratio > 0.35 ? '#7bea7b' : '#ff5d6c';
    // 살아 있는 동안에는 적어도 한 칸은 남겨 둔다
    ctx.fillRect(x, y, Math.ceil(HP_BAR_W * ratio) * k, 2 * k);
    if (shield <= 0) return;
    ctx.fillStyle = '#7ce6ff';
    ctx.fillRect(x, y + 3 * k, Math.ceil((HP_BAR_W * shield) / shieldMax) * k, k);
  }

  dispose() {
    this.canvas.width = 0;
    this.canvas.height = 0;
    this.zonePainter.dispose();
    this.sheet.dispose();
    this.sheet = null;
    this.ctx = null;
  }
}
