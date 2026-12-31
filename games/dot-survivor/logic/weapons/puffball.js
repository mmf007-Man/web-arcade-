/**
 * 도트 서바이벌 - 공격: 통통 버섯공 → 버섯 대행진 (순수 계산 전용)
 *
 * 가까운 적 쪽으로 던진 버섯공이 적에게 부딪힐 때마다 다른 쪽으로 튕겨 다닌다. 화면 끝에서도 튕긴다.
 * 정해진 횟수만큼 부딪히거나 시간이 지나면 사라진다. 공격 속도는 던지는 간격을 나눈다.
 * 버섯 대행진은 부딪힐 때마다 작은 버섯이 갈라져 나오고, 요정의 날개로 피하면 사방으로 버섯이 튀어나온다.
 */

import { TAU, EVENT_WEAPON } from '../constants.js';
import { PUFFBALL, WINGS } from '../ids.js';
import { LANE_STRAIGHT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const PUFF_RADII = [6, 9, 11];         // 버섯공의 반지름. 1레벨, 5레벨, 진화
export const SPORE_RADIUS = 5;    // 갈라져 나온 작은 버섯
export const MAX_PUFFS = 32;
export const MAX_SPORES = 72;
const DAMAGE = 24;
const INTERVAL = 1.5;
const BOUNCES = [5, 10, 14];       // 이만큼 부딪히면 사라진다. 1레벨, 5레벨, 8레벨
const RANGE = 150;
const SPEED = 150;
const LIFE = 4;
const SPREAD = 0.5;               // 여러 개를 던질 때 벌어지는 각도
const SCATTER = 0.9;              // 튕기는 방향이 흩어지는 폭(라디안)
const REHIT = 0.35;               // 같은 공이 같은 적에게 다시 부딪히기까지
const PUSH = 90;
// 버섯 대행진
const SPORE_DAMAGE = 0.5;         // 작은 버섯의 피해. 버섯공의 1이 기준
const SPORE_BOUNCES = 2;
const SPORE_LIFE = 0.9;
const PARADE_AMOUNT = 12;         // 피했을 때 튀어나오는 수
const PARADE_WAIT = 2;            // 다시 튀어나오기까지

const BALL_FIELDS = {
  x: Float32Array,
  y: Float32Array,
  px: Float32Array,               // 직전 위치
  py: Float32Array,
  angle: Float32Array,
  age: Float32Array,
  left: Uint8Array,               // 앞으로 더 부딪힐 수 있는 횟수
  last: Int32Array,               // 마지막으로 부딪힌 적의 고유 번호와 그때의 나이
  lastAge: Float32Array,
  tint: Uint8Array                // 작은 버섯의 색
};
export const SPORE_TINTS = 3;

class PuffballUnit {
  constructor(world) {
    this.world = world;
    this.balls = new Pool(MAX_PUFFS, BALL_FIELDS);
    this.spores = new Pool(MAX_SPORES, BALL_FIELDS);
  }

  reset() {
    this.balls.clear();
    this.spores.clear();
    this.timer = 0;
    this.lastHurt = 0;            // 직전 진행의 무적 시간. 새로 피했는지 가리는 데 쓴다
    this.paradeWait = 0;
    this.nextTint = 0;
  }

  step(dt, stats, speed) {
    this.timer -= dt;
    if (this.timer <= 0 && this._throwAll(stats)) this.timer = stats.interval / speed;
    this._watchDodge(dt, stats);
    this._rollAll(this.balls, dt, PUFF_RADII[stats.shape], LIFE, stats.damage, stats.spores);
    this._rollAll(this.spores, dt, SPORE_RADIUS, SPORE_LIFE, stats.damage * SPORE_DAMAGE, 0);
  }

  _throwAll({ amount, bounces }) {
    const { world } = this;
    const target = world.findNearest(world.x, world.y, RANGE);
    if (target < 0) return false;
    const angle = Math.atan2(world.ey[target] - world.y, world.ex[target] - world.x);
    for (let n = 0; n < amount; n++) {
      this._add(this.balls, world.x, world.y, angle + (n - (amount - 1) / 2) * SPREAD, bounces, 0);
    }
    return true;
  }

  /** except는 갓 갈라져 나온 자리의 적. 나오자마자 그 적에게 다시 부딪히지 않게 한다 */
  _add(pool, x, y, angle, bounces, except) {
    if (pool.isFull) return;
    const i = pool.add();
    pool.x[i] = x;
    pool.y[i] = y;
    pool.px[i] = x;
    pool.py[i] = y;
    pool.angle[i] = angle;
    pool.age[i] = 0;
    pool.left[i] = bounces;
    pool.last[i] = except;
    pool.lastAge[i] = 0;
    pool.tint[i] = this.nextTint;
    this.nextTint = (this.nextTint + 1) % SPORE_TINTS;
  }

  /** 요정의 날개로 피하면 무적 시간이 새로 채워진다. 그때 사방으로 작은 버섯이 튀어나온다 */
  _watchDodge(dt, { parade }) {
    const { world } = this;
    const isNew = world.isDodged && world.hurt > this.lastHurt;
    this.lastHurt = world.hurt;
    if (this.paradeWait > 0) this.paradeWait -= dt;
    if (!parade || !isNew || this.paradeWait > 0) return;
    this.paradeWait = PARADE_WAIT;
    for (let n = 0; n < parade; n++) {
      this._add(this.spores, world.x, world.y, (n / parade) * TAU, SPORE_BOUNCES, 0);
    }
    world.emit(EVENT_WEAPON, world.x, world.y, PUFFBALL);
  }

  _rollAll(pool, dt, radius, life, damage, spores) {
    for (let i = pool.count - 1; i >= 0; i--) {
      pool.px[i] = pool.x[i];
      pool.py[i] = pool.y[i];
      pool.x[i] += Math.cos(pool.angle[i]) * SPEED * dt;
      pool.y[i] += Math.sin(pool.angle[i]) * SPEED * dt;
      pool.age[i] += dt;
      if (pool.age[i] > life || this._bump(pool, i, radius, damage, spores)) pool.remove(i);
      else this._turnAtEdge(pool, i, radius);
    }
  }

  /** 적에게 부딪히면 때리고 튕긴다. 정해진 횟수를 다 썼으면 true */
  _bump(pool, b, radius, damage, spores) {
    const { world } = this;
    const count = world.collect(pool.x[b], pool.y[b], radius);
    // 한 번에 하나, 가장 깊이 겹친 적과 부딪힌다
    let hit = -1;
    let depth = Infinity;
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (world.eId[i] === pool.last[b] && pool.age[b] - pool.lastAge[b] < REHIT) continue;
      const gap = Math.hypot(world.ex[i] - pool.x[b], world.ey[i] - pool.y[b]) - world.eRadius[i];
      if (gap >= depth) continue;
      depth = gap;
      hit = i;
    }
    if (hit < 0) return false;
    const dx = pool.x[b] - world.ex[hit];
    const dy = pool.y[b] - world.ey[hit];
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = dy / d;
    pool.last[b] = world.eId[hit];
    pool.lastAge[b] = pool.age[b];
    world.strike(hit, damage, -nx, -ny, PUSH, PUFFBALL);
    this._reflect(pool, b, nx, ny, (world.random() - 0.5) * SCATTER);
    for (let n = 0; n < spores; n++) {
      const turn = (world.random() - 0.5) * Math.PI;
      this._add(this.spores, pool.x[b], pool.y[b], Math.atan2(ny, nx) + turn, SPORE_BOUNCES, pool.last[b]);
    }
    pool.left[b]--;
    return pool.left[b] === 0;
  }

  /** (nx, ny)를 향한 벽에 부딪힌 것처럼 튕긴다. 이미 그쪽으로 가고 있으면 방향을 두고, scatter만큼 비튼다 */
  _reflect(pool, b, nx, ny, scatter) {
    let vx = Math.cos(pool.angle[b]);
    let vy = Math.sin(pool.angle[b]);
    const along = vx * nx + vy * ny;
    if (along < 0) {
      vx -= along * nx * 2;
      vy -= along * ny * 2;
    }
    pool.angle[b] = Math.atan2(vy, vx) + scatter;
  }

  /** 화면 끝에 닿으면 안쪽으로 튕긴다. 부딪힌 횟수로 세지 않는다 */
  _turnAtEdge(pool, b, radius) {
    const { world } = this;
    const dx = pool.x[b] - world.x;
    const dy = pool.y[b] - world.y;
    if (Math.abs(dx) > world.halfW - radius) this._reflect(pool, b, -Math.sign(dx), 0, 0);
    if (dy > world.halfDown - radius || dy < radius - world.halfH) this._reflect(pool, b, 0, -Math.sign(dy), 0);
  }
}

export const puffball = {
  id: PUFFBALL,
  name: '통통 버섯공',
  lane: LANE_STRAIGHT,
  bossTaken: 1.1,
  Unit: PuffballUnit,
  levels: buildLevels(
    {
      damage: DAMAGE, interval: INTERVAL, amount: 1, shape: 0, bounces: BOUNCES[0],
      text: `적에게 ${BOUNCES[0]}번 부딪힐 때까지 튕겨 다님`
    },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: 2, text: '버섯공 2개' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { shape: 1, bounces: BOUNCES[1], text: `버섯공이 커지고 ${BOUNCES[1]}번까지 부딪힘` },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 3, text: '버섯공 3개' },
    { amount: 4, bounces: BOUNCES[2], text: `버섯공 4개, ${BOUNCES[2]}번까지 부딪힘` }
  ),
  evolution: {
    name: '버섯 대행진',
    partner: WINGS,
    texts: ['부딪힐 때마다 작은 버섯이 갈라져 나옴', `공격을 피하면 사방으로 버섯 ${PARADE_AMOUNT}개 (${PARADE_WAIT}초에 한 번)`],
    stats: {
      damage: 34, interval: 1.2, amount: 4, shape: 2, bounces: BOUNCES[2], spores: 1, parade: PARADE_AMOUNT,
      bossFactor: 1.4
    }
  }
};
