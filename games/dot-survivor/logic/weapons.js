/**
 * 도트 서바이벌 - 자동 공격 4종 (순수 계산 전용)
 *
 * 레벨별 수치와 크기는 logic/gear.js, 진화한 무기의 수치는 logic/evolutions.js에 있다. 보이는 무기와 보이는 적의 몸통이 닿으면 맞은 것이다.
 * 공격 속도 카드는 대검·불꽃·단검의 간격과 도끼의 재타격 간격을 나누고, 칼을 휘두르는 속도와
 * 도끼가 도는 속도에 곱한다.
 * 맞은 적은 체력만 깎고, 쓰러진 적은 world가 마지막에 한꺼번에 치운다.
 * 단검·불덩이·폭발 자리는 처음에 만든 배열을 계속 재사용한다.
 *
 * 진화하면 달라지는 것
 *   - 거인의 대검: 크고 무거운 두 번 베기로 멀리 밀쳐낸다.
 *   - 서리 톱날: 도는 원이 커졌다 작아졌다 하고, 서리 결계 안의 적에게 더 큰 피해를 준다.
 *   - 불사조의 날개: 폭발로 쓰러뜨릴 때마다 체력을 회복한다. 1초에 회복하는 양에 끝이 있다.
 *   - 수정 폭풍: 앞뿐 아니라 사방으로 던지고, 보호막이 깨지면 둘레가 한꺼번에 터진다.
 */

import { TAU, EVENT_BLAST, EVENT_STORM, angleGap } from './constants.js';
import {
  SWORD, AXE, FIRE, DAGGER, SWORD_RADII, SWORD_SHAPES, AXE_RADII, AXE_REHIT, BLAST_RADII, DAGGER_PIERCE_MAX
} from './gear.js';
import { STORM_RADIUS } from './evolutions.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_DAGGERS = 96;
export const MAX_FIREBALLS = 20;
export const MAX_BLASTS = 12;

export const SWORD_DIRS = 32;     // 부채꼴 그림의 방향 수. 판정도 같은 방향에 맞춘다
const SWING_TIME = 0.17;          // 한 번 휘두르는 시간. 거인의 대검은 따로 있다
const SWING_GAP = 0.07;           // 되돌려 베기까지의 틈
const SWORD_PUSH = 120;

const AXE_PUSH = 110;
const SAW_SWAY_RATE = 2.4;        // 서리 톱날의 원이 커졌다 작아지는 빠르기(라디안/초)

export const DAGGER_RADII = [4, 6]; // 바람 단검, 수정 폭풍의 수정
const DAGGER_RANGE = 150;
const DAGGER_SPEED = 210;
const DAGGER_LIFE = 0.85;
const DAGGER_SPREAD = 0.2;        // 여러 개를 던질 때 벌어지는 각도
const DAGGER_PUSH = 95;
const STORM_PUSH = 240;           // 보호막이 깨지며 터질 때
export const STORM_TIME = 0.45;   // 터진 그림이 남아 있는 시간

export const FIREBALL_RADII = [4, 10]; // 불덩이, 불사조. 불사조는 펼친 날개까지다
const FIRE_RANGE = 170;
const FIRE_SPEED = 125;
const FIRE_SPREAD = [0, 0.7, -0.7]; // 여러 개를 쏠 때 벌어지는 각도
const FIRE_TURN = 9;              // 적을 향해 꺾는 빠르기(1/초)
const FIRE_LIFE = 3;
const FIRE_PUSH = 95;
export const BLAST_TIME = 0.3;    // 폭발 그림이 남아 있는 시간

export class Weapons {
  constructor(world) {
    this.world = world;

    this.daggerCount = 0;
    this.dx = new Float32Array(MAX_DAGGERS);
    this.dy = new Float32Array(MAX_DAGGERS);
    this.dpx = new Float32Array(MAX_DAGGERS); // 직전 위치
    this.dpy = new Float32Array(MAX_DAGGERS);
    this.dAngle = new Float32Array(MAX_DAGGERS);
    this.dAge = new Float32Array(MAX_DAGGERS);
    this.dHits = new Uint8Array(MAX_DAGGERS); // 지금까지 맞힌 수
    // 같은 적을 거듭 맞히지 않게 맞힌 순서대로 고유 번호를 기억한다
    this.dHitIds = Array.from({ length: DAGGER_PIERCE_MAX }, () => new Int32Array(MAX_DAGGERS));
    this.daggerFields = [
      this.dx, this.dy, this.dpx, this.dpy, this.dAngle, this.dAge, this.dHits, ...this.dHitIds
    ];

    this.fireballCount = 0;
    this.fx = new Float32Array(MAX_FIREBALLS);
    this.fy = new Float32Array(MAX_FIREBALLS);
    this.fpx = new Float32Array(MAX_FIREBALLS);
    this.fpy = new Float32Array(MAX_FIREBALLS);
    this.fAngle = new Float32Array(MAX_FIREBALLS);
    this.fAge = new Float32Array(MAX_FIREBALLS);
    this.fTarget = new Int32Array(MAX_FIREBALLS); // 노리는 적의 고유 번호
    this.fireballFields = [this.fx, this.fy, this.fpx, this.fpy, this.fAngle, this.fAge, this.fTarget];

    // 폭발 자리. 피해는 터지는 순간 한 번만 주고, 여기에는 그림에 쓸 것만 남긴다
    this.blastX = new Float32Array(MAX_BLASTS);
    this.blastY = new Float32Array(MAX_BLASTS);
    this.blastShape = new Uint8Array(MAX_BLASTS);
    this.blastLeft = new Float32Array(MAX_BLASTS);
  }

  reset() {
    this.daggerCount = 0;
    this.daggerTimer = 0.3;
    this.fireballCount = 0;
    this.fireTimer = 0;
    this.blastNext = 0;
    this.blastLeft.fill(0);
    this.swordTimer = 0;
    this.swingAge = -1;           // 0보다 작으면 휘두르지 않는 중
    this.swingsLeft = 0;
    this.swingDir = 0;
    this.swingSide = 1;           // 휘두르는 방향. 1이면 시계 방향
    this.swingId = 0;
    this.swingTime = SWING_TIME;
    this.axePhase = 0;
    this.prevAxePhase = 0;
    this.axeOrbit = 0;            // 지금 도는 원의 반지름
    this.prevAxeOrbit = 0;
    this.swayPhase = 0;
    this.healBudget = 0;          // 불사조가 지금 회복해 줄 수 있는 양
    this.isStormReady = false;    // 보호막이 깨져 이번 진행에 터뜨려야 하는지
    this.stormX = 0;
    this.stormY = 0;
    this.stormLeft = 0;
    this.speed = 1;               // 이번 진행에 모든 무기에 적용하는 공격 속도 배율
  }

  step(dt) {
    const { growth } = this.world;
    this.speed = growth.attackSpeed;
    const sword = growth.stats(SWORD);
    const axe = growth.stats(AXE);
    const fire = growth.stats(FIRE);
    const dagger = growth.stats(DAGGER);
    if (sword) this._stepSword(dt, sword);
    if (axe) this._stepAxes(dt, axe);
    if (fire) this._stepFire(dt, fire);
    if (dagger) this._stepDaggers(dt, dagger);
    if (this.stormLeft > 0) this.stormLeft -= dt;
    if (this.isStormReady) this._burstStorm(dagger);
    for (let i = 0; i < MAX_BLASTS; i++) {
      if (this.blastLeft[i] > 0) this.blastLeft[i] -= dt;
    }
  }

  /* ────────────── 용사의 대검 ────────────── */

  get swingAngle() {
    return (this.swingDir / SWORD_DIRS) * TAU;
  }

  /** 지금까지 벤 비율(0~1) */
  get swingRatio() {
    return Math.min(1, this.swingAge / this.swingTime);
  }

  _stepSword(dt, stats) {
    this.swordTimer -= dt;
    if (this.swingAge < 0) {
      if (this.swordTimer > 0) return;
      this._aimSword();
      // 벨 적이 앞에 들어올 때까지 칼을 겨눈 채 기다린다
      if (!this._sweep(stats, 1, true)) return;
      this.swordTimer = stats.interval / this.speed;
      this.swingsLeft = stats.swings;
      this.swingTime = stats.swingTime ?? SWING_TIME;
      this._startSwing();
    }
    // 세 번 휘두르는 시간이 줄어든 공격 간격보다 길어지지 않게 휘두르기도 빨라진다
    this.swingAge += dt * this.speed;
    this._sweep(stats, this.swingRatio);
    if (this.swingAge < this.swingTime + SWING_GAP) return;
    this.swingsLeft--;
    if (this.swingsLeft > 0) {
      this.swingSide *= -1;
      this._startSwing();
    } else {
      this.swingAge = -1;
      this.swingSide = 1;
    }
  }

  _aimSword() {
    const dir = Math.round((this.world.angle / TAU) * SWORD_DIRS) % SWORD_DIRS;
    this.swingDir = dir < 0 ? dir + SWORD_DIRS : dir;
  }

  _startSwing() {
    this.swingAge = 0;
    this.swingId++;
  }

  /**
   * 부채꼴에서 ratio만큼 벤 부분에 몸통이 걸친 적을 벤다. 한 번 휘두를 때 같은 적은 한 번만 맞는다.
   * isProbe면 베지 않고 벨 적이 있는지만 알려 준다.
   */
  _sweep(stats, ratio, isProbe = false) {
    const { world } = this;
    const { half, size } = SWORD_SHAPES[stats.shape];
    const push = stats.push ?? SWORD_PUSH;
    const facing = this.swingAngle;
    const reached = -half + half * 2 * ratio;
    const count = world.collect(world.x, world.y, SWORD_RADII[size]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (!isProbe && world.eSwing[i] === this.swingId) continue;
      const ex = world.ex[i] - world.x;
      const ey = world.ey[i] - world.y;
      const d = Math.hypot(ex, ey) || 1;
      const at = angleGap(facing, Math.atan2(ey, ex)) * this.swingSide;
      const body = Math.asin(Math.min(1, world.eRadius[i] / d)); // 몸통이 차지하는 각도
      if (at + body < -half || at - body > reached) continue;
      if (isProbe) return true;
      world.eSwing[i] = this.swingId;
      world.strike(i, stats.damage, ex / d, ey / d, push, SWORD);
    }
    return false;
  }

  /* ────────────── 춤추는 도끼 ────────────── */

  _stepAxes(dt, stats) {
    const { world } = this;
    if (this.axePhase > TAU) this.axePhase -= TAU;
    this.prevAxePhase = this.axePhase;
    this.axePhase += stats.spin * this.speed * dt;
    this.swayPhase += SAW_SWAY_RATE * dt;
    const orbit = stats.orbit + (stats.sway ?? 0) * Math.sin(this.swayPhase);
    this.prevAxeOrbit = this.axeOrbit || orbit;
    this.axeOrbit = orbit;
    const rehit = AXE_REHIT / this.speed;
    for (let a = 0; a < stats.amount; a++) {
      const angle = this.axePhase + (a / stats.amount) * TAU;
      const x = world.x + Math.cos(angle) * orbit;
      const y = world.y + Math.sin(angle) * orbit;
      const count = world.collect(x, y, AXE_RADII[stats.shape]);
      for (let n = 0; n < count; n++) {
        const i = world.near[n];
        if (world.time - world.eAxeTime[i] < rehit) continue;
        world.eAxeTime[i] = world.time;
        const ex = world.ex[i] - world.x;
        const ey = world.ey[i] - world.y;
        const d = Math.hypot(ex, ey) || 1;
        const damage = stats.chill && world.isChilled(i) ? stats.damage * stats.chill : stats.damage;
        world.strike(i, damage, ex / d, ey / d, AXE_PUSH, AXE);
      }
    }
  }

  /* ────────────── 불꽃 지팡이 ────────────── */

  _stepFire(dt, stats) {
    if (stats.heal) this.healBudget = Math.min(stats.healLimit, this.healBudget + stats.healLimit * dt);
    this.fireTimer -= dt;
    if (this.fireTimer <= 0 && this._castFire(stats)) this.fireTimer = stats.interval / this.speed;
    for (let i = this.fireballCount - 1; i >= 0; i--) this._moveFireball(i, dt, stats);
  }

  /** 불덩이마다 다른 적을 노린다. 적이 모자라면 같은 적을 노린다 */
  _castFire(stats) {
    const { world } = this;
    const first = world.findNearest(world.x, world.y, FIRE_RANGE);
    if (first < 0) return false;
    const taken = [];
    for (let n = 0; n < stats.amount && this.fireballCount < MAX_FIREBALLS; n++) {
      const other = n ? world.findNearest(world.x, world.y, FIRE_RANGE, taken) : first;
      const target = other < 0 ? first : other;
      taken.push(world.eId[target]);
      const i = this.fireballCount++;
      this.fx[i] = world.x;
      this.fy[i] = world.y;
      this.fpx[i] = world.x;
      this.fpy[i] = world.y;
      this.fAngle[i] = Math.atan2(world.ey[target] - world.y, world.ex[target] - world.x) + FIRE_SPREAD[n];
      this.fAge[i] = 0;
      this.fTarget[i] = world.eId[target];
    }
    return true;
  }

  _moveFireball(i, dt, stats) {
    const { world } = this;
    let target = world.findById(this.fTarget[i]);
    if (target < 0) {
      target = world.findNearest(this.fx[i], this.fy[i], FIRE_RANGE);
      this.fTarget[i] = target < 0 ? 0 : world.eId[target];
    }
    if (target >= 0) {
      const want = Math.atan2(world.ey[target] - this.fy[i], world.ex[target] - this.fx[i]);
      this.fAngle[i] += angleGap(this.fAngle[i], want) * (1 - Math.exp(-FIRE_TURN * dt));
    }
    this.fpx[i] = this.fx[i];
    this.fpy[i] = this.fy[i];
    this.fx[i] += Math.cos(this.fAngle[i]) * FIRE_SPEED * dt;
    this.fy[i] += Math.sin(this.fAngle[i]) * FIRE_SPEED * dt;
    this.fAge[i] += dt;
    if (this.fAge[i] < FIRE_LIFE && !world.collect(this.fx[i], this.fy[i], this._fireRadius(stats))) return;

    this._explode(this.fx[i], this.fy[i], stats);
    const last = --this.fireballCount;
    if (i === last) return;
    for (let f = 0; f < this.fireballFields.length; f++) this.fireballFields[f][i] = this.fireballFields[f][last];
  }

  _fireRadius({ isPhoenix }) {
    return FIREBALL_RADII[isPhoenix ? 1 : 0];
  }

  _explode(x, y, stats) {
    const { world } = this;
    let downs = 0;
    const count = world.collect(x, y, BLAST_RADII[stats.shape]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const ex = world.ex[i] - x;
      const ey = world.ey[i] - y;
      const d = Math.hypot(ex, ey) || 1;
      world.strike(i, stats.damage, ex / d, ey / d, FIRE_PUSH, FIRE);
      if (world.eHp[i] <= 0) downs++;
    }
    if (stats.heal && downs) {
      const amount = Math.min(this.healBudget, downs * stats.heal);
      this.healBudget -= amount;
      world.defense.heal(amount);
    }
    const b = this.blastNext;
    this.blastNext = (b + 1) % MAX_BLASTS;
    this.blastX[b] = x;
    this.blastY[b] = y;
    this.blastShape[b] = stats.shape;
    this.blastLeft[b] = BLAST_TIME;
    world.emit(EVENT_BLAST, x, y);
  }

  /* ────────────── 바람 단검 ────────────── */

  _stepDaggers(dt, stats) {
    const { world } = this;
    this.daggerTimer -= dt;
    if (this.daggerTimer <= 0) {
      const target = world.findNearest(world.x, world.y, DAGGER_RANGE);
      if (target < 0) {
        this.daggerTimer = 0;
      } else {
        this.daggerTimer += stats.interval / this.speed;
        this._throwDaggers(Math.atan2(world.ey[target] - world.y, world.ex[target] - world.x), stats);
      }
    }
    for (let i = this.daggerCount - 1; i >= 0; i--) {
      this.dpx[i] = this.dx[i];
      this.dpy[i] = this.dy[i];
      this.dx[i] += Math.cos(this.dAngle[i]) * DAGGER_SPEED * dt;
      this.dy[i] += Math.sin(this.dAngle[i]) * DAGGER_SPEED * dt;
      this.dAge[i] += dt;
      if (this.dAge[i] <= DAGGER_LIFE && !this._stab(i, stats)) continue;
      const last = --this.daggerCount;
      if (i === last) continue;
      for (let f = 0; f < this.daggerFields.length; f++) this.daggerFields[f][i] = this.daggerFields[f][last];
    }
  }

  /** 앞쪽에 부채꼴로 던진다. 수정 폭풍은 부채꼴을 뺀 나머지 둘레에도 고르게 던진다 */
  _throwDaggers(angle, { amount, around = 0 }) {
    const edge = ((amount - 1) / 2) * DAGGER_SPREAD;
    for (let n = 0; n < amount; n++) this._throwDagger(angle - edge + n * DAGGER_SPREAD);
    const gap = (TAU - edge * 2) / (around + 1);
    for (let n = 1; n <= around; n++) this._throwDagger(angle + edge + n * gap);
  }

  _throwDagger(angle) {
    if (this.daggerCount >= MAX_DAGGERS) return;
    const { world } = this;
    const i = this.daggerCount++;
    this.dx[i] = world.x;
    this.dy[i] = world.y;
    this.dpx[i] = world.x;
    this.dpy[i] = world.y;
    this.dAngle[i] = angle;
    this.dAge[i] = 0;
    this.dHits[i] = 0;
  }

  _hasHit(d, id) {
    for (let h = 0; h < this.dHits[d]; h++) {
      if (this.dHitIds[h][d] === id) return true;
    }
    return false;
  }

  /** 단검이 다 쓰였으면 true */
  _stab(d, stats) {
    const { world } = this;
    const count = world.collect(this.dx[d], this.dy[d], DAGGER_RADII[stats.isCrystal ? 1 : 0]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (this._hasHit(d, world.eId[i])) continue;
      this.dHitIds[this.dHits[d]++][d] = world.eId[i];
      world.strike(i, stats.damage, Math.cos(this.dAngle[d]), Math.sin(this.dAngle[d]), DAGGER_PUSH, DAGGER);
      if (this.dHits[d] >= stats.pierce) return true;
    }
    return false;
  }

  /** 보호막이 깨졌다. 맞은 때에는 적의 자리가 정리되지 않았을 수 있어, 터뜨리는 일은 무기 차례로 미룬다 */
  breakShield() {
    if (this.world.growth.stats(DAGGER)?.burst) this.isStormReady = true;
  }

  _burstStorm({ burst }) {
    const { world } = this;
    this.isStormReady = false;
    this.stormX = world.x;
    this.stormY = world.y;
    this.stormLeft = STORM_TIME;
    const count = world.collect(world.x, world.y, STORM_RADIUS);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const ex = world.ex[i] - world.x;
      const ey = world.ey[i] - world.y;
      const d = Math.hypot(ex, ey) || 1;
      world.strike(i, burst, ex / d, ey / d, STORM_PUSH, DAGGER);
    }
    world.emit(EVENT_STORM, world.x, world.y);
  }
}
