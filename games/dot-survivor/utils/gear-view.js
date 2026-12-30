/**
 * 도트 서바이벌 - 무기, 방어, 별 조각 그리기
 *
 * 바닥 효과는 drawGround()에서 물체보다 먼저 그린다. 나머지는 queueItems()로 앞뒤 순서에 끼워 넣고
 * drawItem()으로 그린다. 위치를 화면으로 옮기고 찍는 일은 renderer.js의 것을 그대로 쓴다.
 */

import { TILT, AXE_DIRS, SHOT_DIRS, STAR_DIRS, BLAST_FRAMES, STORM_FRAMES } from './sprites.js';
import { TAU } from '../logic/constants.js';
import { SWORD, AXE, FIRE, DAGGER, FROST, SWORD_RADII, SWORD_SHAPES, AXE_RADII, AXE_AMOUNT_MAX } from '../logic/gear.js';
import { PHOENIX_FRAMES, SAW_SLOPE } from '../logic/evolution-models.js';
import {
  SWORD_DIRS, MAX_DAGGERS, MAX_FIREBALLS, MAX_BLASTS, BLAST_TIME, STORM_TIME
} from '../logic/weapons.js';
import { MAX_STARS } from '../logic/stars.js';

/* ──────────────────────────────────────────
   조절용 수치 (높이는 도트, 시간은 초)
   ────────────────────────────────────────── */
const SWORD_LIFT = 7;
const AXE_LIFT = 5;
const AXE_SLOPE = 0.5;            // 도끼 모형이 기울어진 정도. 가운데가 이만큼 높이 있다
const AXE_TWIRL = 11;             // 도끼가 제자리에서 도는 빠르기(라디안/초)
const SHOT_LIFT = 7;
const SHOT_START_LIFT = 16;       // 손 높이에서 나와 내려온다
const PHOENIX_FLAP = 12;          // 불사조가 1초에 넘기는 날갯짓 장면 수
const SHOT_DROP_TIME = 0.12;
const STAR_SPIN = 9;              // 별 조각이 1초에 넘기는 장면 수
const STAR_BOB = 1.5;
const STAR_VALUES = [5, 25];      // 이 값부터 더 큰 조각으로 그린다
const SHELL_MIN_ALPHA = 0.45;     // 보호막이 거의 깨졌을 때의 진하기

const SHADOW_SMALL = 5;
const SHADOW_AXE = 7;             // 도끼 크기마다 하나씩 이어진다

const AXE_BASE = 0;
const DAGGER_BASE = AXE_BASE + AXE_AMOUNT_MAX;
const FIREBALL_BASE = DAGGER_BASE + MAX_DAGGERS;
const STAR_BASE = FIREBALL_BASE + MAX_FIREBALLS;
const SWORD_ITEM = STAR_BASE + MAX_STARS;
export const MAX_GEAR_ITEMS = SWORD_ITEM + 1;

const lerp = (a, b, t) => a + (b - a) * t;

function dirIndex(angle, dirs) {
  const i = Math.round((angle / TAU) * dirs) % dirs;
  return i < 0 ? i + dirs : i;
}

export class GearView {
  constructor(renderer) {
    this.renderer = renderer;
    this.axeX = new Float32Array(AXE_AMOUNT_MAX);
    this.axeY = new Float32Array(AXE_AMOUNT_MAX);
    this.clock = 0;
  }

  /** 지금 칼날이 가리키는 각도 */
  _bladeAngle(world) {
    const { weapons, growth } = world;
    const { half } = SWORD_SHAPES[growth.stats(SWORD).shape];
    return weapons.swingAngle + weapons.swingSide * half * (weapons.swingRatio * 2 - 1);
  }

  /* ────────────── 바닥 효과 ────────────── */

  drawGround(world) {
    this._drawFrost(world);
    this._drawArc(world);
    this._drawBlasts(world);
    this._drawStorm(world);
  }

  _drawStorm({ weapons }) {
    if (weapons.stormLeft <= 0) return;
    const { renderer } = this;
    const frame = Math.min(STORM_FRAMES - 1, Math.floor((1 - weapons.stormLeft / STORM_TIME) * STORM_FRAMES));
    renderer.put(renderer.sheet.storm, frame, renderer.screenX(weapons.stormX), renderer.screenY(weapons.stormY));
  }

  _drawFrost(world) {
    const { renderer } = this;
    const level = world.growth.levels[FROST];
    if (level) renderer.put(renderer.sheet.frost, level - 1, renderer.centerX, renderer.centerY);
  }

  /** 부채꼴은 칼날이 지나간 만큼만 드러난다. 그만큼이 맞는 범위다 */
  _drawArc(world) {
    const { renderer } = this;
    const { weapons, growth } = world;
    if (weapons.swingAge < 0) return;
    const { shape } = growth.stats(SWORD);
    const { half, size } = SWORD_SHAPES[shape];
    const start = weapons.swingAngle - weapons.swingSide * half;
    const { ctx, centerX: x, centerY: y } = renderer;
    const reach = SWORD_RADII[size] * 1.2 * renderer.k;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.ellipse(x, y, reach, reach * TILT, 0, start, this._bladeAngle(world), weapons.swingSide < 0);
    ctx.closePath();
    ctx.clip();
    renderer.put(renderer.sheet.arcs[shape], weapons.swingDir, x, y);
    ctx.restore();
  }

  _drawBlasts(world) {
    const { renderer } = this;
    const { weapons } = world;
    for (let i = 0; i < MAX_BLASTS; i++) {
      if (weapons.blastLeft[i] <= 0) continue;
      const frame = Math.min(BLAST_FRAMES - 1, Math.floor((1 - weapons.blastLeft[i] / BLAST_TIME) * BLAST_FRAMES));
      renderer.put(
        renderer.sheet.blast, weapons.blastShape[i] * BLAST_FRAMES + frame,
        renderer.screenX(weapons.blastX[i]), renderer.screenY(weapons.blastY[i])
      );
    }
  }

  /* ────────────── 앞뒤 순서가 있는 것 ────────────── */

  /** 그림자를 그리고 base부터의 번호로 줄에 걸어 둔다 */
  queueItems(world, alpha, clock, base) {
    const { renderer } = this;
    const { weapons, growth, stars } = world;
    this.clock = clock;

    const axe = growth.stats(AXE);
    if (axe) {
      const phase = lerp(weapons.prevAxePhase, weapons.axePhase, alpha);
      const orbit = lerp(weapons.prevAxeOrbit, weapons.axeOrbit, alpha);
      for (let a = 0; a < axe.amount; a++) {
        const angle = phase + (a / axe.amount) * TAU;
        this.axeX[a] = renderer.heroX + Math.cos(angle) * orbit;
        this.axeY[a] = renderer.heroY + Math.sin(angle) * orbit;
        this._queue(base + AXE_BASE + a, this.axeX[a], this.axeY[a], SHADOW_AXE + axe.shape);
      }
    }
    for (let i = 0; i < weapons.daggerCount; i++) {
      this._queue(
        base + DAGGER_BASE + i,
        lerp(weapons.dpx[i], weapons.dx[i], alpha), lerp(weapons.dpy[i], weapons.dy[i], alpha), SHADOW_SMALL
      );
    }
    for (let i = 0; i < weapons.fireballCount; i++) {
      this._queue(
        base + FIREBALL_BASE + i,
        lerp(weapons.fpx[i], weapons.fx[i], alpha), lerp(weapons.fpy[i], weapons.fy[i], alpha), SHADOW_SMALL
      );
    }
    for (let i = 0; i < stars.count; i++) {
      this._queue(
        base + STAR_BASE + i,
        lerp(stars.px[i], stars.x[i], alpha), lerp(stars.py[i], stars.y[i], alpha), SHADOW_SMALL
      );
    }
    if (weapons.swingAge >= 0) {
      const { size } = SWORD_SHAPES[growth.stats(SWORD).shape];
      const y = renderer.heroY + Math.sin(this._bladeAngle(world)) * SWORD_RADII[size] * 0.5;
      renderer.queue(base + SWORD_ITEM, renderer.screenY(y));
    }
  }

  _queue(id, x, y, shadow) {
    const { renderer } = this;
    const row = renderer.screenY(y);
    renderer.put(renderer.sheet.shadow, shadow, renderer.screenX(x), row);
    renderer.queue(id, row);
  }

  drawItem(world, item, y, alpha) {
    if (item === SWORD_ITEM) this._drawSword(world);
    else if (item >= STAR_BASE) this._drawStar(world, item - STAR_BASE, y, alpha);
    else if (item >= FIREBALL_BASE) this._drawFireball(world, item - FIREBALL_BASE, y, alpha);
    else if (item >= DAGGER_BASE) this._drawDagger(world, item - DAGGER_BASE, y, alpha);
    else this._drawAxe(world, item - AXE_BASE, y);
  }

  _drawSword(world) {
    const { renderer } = this;
    const { size } = SWORD_SHAPES[world.growth.stats(SWORD).shape];
    renderer.put(
      renderer.sheet.swords[size], dirIndex(this._bladeAngle(world), SWORD_DIRS),
      renderer.centerX, renderer.centerY - SWORD_LIFT * renderer.k
    );
  }

  _drawAxe(world, a, y) {
    const { renderer } = this;
    const { shape } = world.growth.stats(AXE);
    const slope = shape === AXE_RADII.length - 1 ? SAW_SLOPE : AXE_SLOPE;
    renderer.put(
      renderer.sheet.axes[shape], dirIndex((this.clock * AXE_TWIRL) % TAU, AXE_DIRS),
      renderer.screenX(this.axeX[a]), y - Math.round((AXE_LIFT - AXE_RADII[shape] * slope) * renderer.k)
    );
  }

  _shotLift(age) {
    return Math.round(lerp(SHOT_START_LIFT, SHOT_LIFT, Math.min(1, age / SHOT_DROP_TIME)) * this.renderer.k);
  }

  _drawDagger(world, i, y, alpha) {
    const { renderer } = this;
    const { weapons } = world;
    const x = renderer.screenX(lerp(weapons.dpx[i], weapons.dx[i], alpha));
    renderer.put(
      world.growth.stats(DAGGER)?.isCrystal ? renderer.sheet.crystal : renderer.sheet.dagger,
      dirIndex(weapons.dAngle[i], SHOT_DIRS), x, y - this._shotLift(weapons.dAge[i])
    );
  }

  _drawFireball(world, i, y, alpha) {
    const { renderer } = this;
    const { weapons } = world;
    const x = renderer.screenX(lerp(weapons.fpx[i], weapons.fx[i], alpha));
    const lift = this._shotLift(weapons.fAge[i]);
    renderer.put(renderer.sheet.glow, 0, x, y - lift - 3 * renderer.k);
    const dir = dirIndex(weapons.fAngle[i], SHOT_DIRS);
    if (world.growth.stats(FIRE)?.isPhoenix) {
      const frame = Math.floor(this.clock * PHOENIX_FLAP + i) % PHOENIX_FRAMES;
      renderer.put(renderer.sheet.phoenix, frame * SHOT_DIRS + dir, x, y - lift);
    } else {
      renderer.put(renderer.sheet.fireball, dir, x, y - lift);
    }
  }

  _drawStar(world, i, y, alpha) {
    const { renderer } = this;
    const { stars } = world;
    const value = stars.value[i];
    let size = 0;
    while (size < STAR_VALUES.length && value >= STAR_VALUES[size]) size++;
    const turn = Math.floor(this.clock * STAR_SPIN + stars.seed[i] * STAR_DIRS) % STAR_DIRS;
    const bob = Math.sin(this.clock * 4 + stars.seed[i] * TAU) * STAR_BOB + STAR_BOB;
    renderer.put(
      renderer.sheet.star, size * STAR_DIRS + turn,
      renderer.screenX(lerp(stars.px[i], stars.x[i], alpha)), y - Math.round(bob * renderer.k)
    );
  }

  /** 주인공 바로 위에 덧그린다. 남은 양이 적을수록 옅다 */
  drawShell(world) {
    const { shield, shieldMax } = world.defense;
    if (shield <= 0) return;
    const { renderer } = this;
    renderer.ctx.globalAlpha = lerp(SHELL_MIN_ALPHA, 1, shield / shieldMax);
    renderer.put(renderer.sheet.shell, 0, renderer.centerX, renderer.centerY);
    renderer.ctx.globalAlpha = 1;
  }
}
