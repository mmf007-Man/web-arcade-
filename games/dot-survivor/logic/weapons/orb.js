/**
 * 도트 서바이벌 - 공격: 별빛 구슬 → 은하수 (순수 계산 전용)
 *
 * 작은 구슬들이 저마다 다른 적을 따라가 하나씩 맞힌다. 노리던 적이 사라지면 다른 적을 찾는다.
 * 빗나가지 않는 대신 하나하나는 약하다. 공격 속도는 쏘는 간격을 나눈다.
 * 은하수의 별은 둘을 맞힐 때까지 날고, 맞힐 때마다 수정 보호막을 채운다. 1초에 채우는 양에 끝이 있다.
 */

import { TAU, angleGap } from '../constants.js';
import { ORB, SHIELD } from '../ids.js';
import { LANE_HOMING, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const ORB_RADII = [3, 5];  // 별빛 구슬, 은하수의 별
export const MAX_ORBS = 96;
const AMOUNTS = [2, 3, 5, 7, 9];  // 1, 3, 5, 7, 8레벨
const DAMAGE = 26;
const INTERVAL = 1.1;
const RANGE = 170;
const SPEED = 150;
const TURN_START = 3;             // 적을 향해 꺾는 빠르기(1/초). 둥글게 퍼져 나간 뒤 점점 세게 꺾는다
const TURN_GROWTH = 22;           // 1초마다 더해지는 빠르기
const LIFE = 2.6;
const PUSH = 45;
// 은하수
const GALAXY_AMOUNT = 13;
const GALAXY_HITS = 2;
const SHIELD_FILL = 0.5;          // 하나 맞힐 때마다
const SHIELD_FILL_LIMIT = 5;      // 1초에 채우는 양의 끝

class OrbUnit {
  constructor(world) {
    this.world = world;
    this.orbs = new Pool(MAX_ORBS, {
      x: Float32Array,
      y: Float32Array,
      px: Float32Array,           // 직전 위치
      py: Float32Array,
      angle: Float32Array,
      age: Float32Array,
      target: Int32Array,         // 노리는 적의 고유 번호. 없으면 0
      last: Int32Array,           // 방금 맞힌 적의 고유 번호. 없으면 0
      hits: Uint8Array            // 지금까지 맞힌 수
    });
  }

  reset() {
    this.orbs.clear();
    this.timer = 0;
    this.fillBudget = 0;          // 은하수가 지금 채워 줄 수 있는 보호막
  }

  step(dt, stats, speed) {
    if (stats.fill) this.fillBudget = Math.min(stats.fillLimit, this.fillBudget + stats.fillLimit * dt);
    this.timer -= dt;
    if (this.timer <= 0 && this._cast(stats)) this.timer = stats.interval / speed;
    for (let i = this.orbs.count - 1; i >= 0; i--) {
      if (this._move(i, dt, stats)) this.orbs.remove(i);
    }
  }

  /** 구슬마다 다른 적을 노린다. 적이 모자라면 가까운 적부터 다시 노린다 */
  _cast(stats) {
    const { world, orbs } = this;
    const targets = [];
    while (targets.length < stats.amount) {
      const target = world.findNearest(world.x, world.y, RANGE, targets);
      if (target < 0) break;
      targets.push(world.eId[target]);
    }
    if (!targets.length) return false;
    const first = world.findById(targets[0]);
    const facing = Math.atan2(world.ey[first] - world.y, world.ex[first] - world.x);
    for (let n = 0; n < stats.amount && !orbs.isFull; n++) {
      const i = orbs.add();
      orbs.x[i] = world.x;
      orbs.y[i] = world.y;
      orbs.px[i] = world.x;
      orbs.py[i] = world.y;
      orbs.angle[i] = facing + ((n + 0.5) / stats.amount) * TAU; // 둘레로 고르게 퍼져 나간다
      orbs.age[i] = 0;
      orbs.target[i] = targets[n % targets.length];
      orbs.last[i] = 0;
      orbs.hits[i] = 0;
    }
    return true;
  }

  /** 노리던 적이 없어졌을 때 새로 찾는다. 다른 구슬이 노리지 않는 적이 먼저다 */
  _retarget(i) {
    const { world, orbs } = this;
    const { x, y, last, target } = orbs;
    const taken = [last[i]];
    for (let n = 0; n < orbs.count; n++) taken.push(target[n]);
    let found = world.findNearest(x[i], y[i], RANGE, taken);
    if (found < 0) found = world.findNearest(x[i], y[i], RANGE, [last[i]]);
    target[i] = found < 0 ? 0 : world.eId[found];
    return found;
  }

  /** 다 쓰였으면 true */
  _move(i, dt, stats) {
    const { world, orbs } = this;
    let target = orbs.target[i] ? world.findById(orbs.target[i]) : -1;
    if (target < 0) target = this._retarget(i);
    if (target >= 0) {
      const want = Math.atan2(world.ey[target] - orbs.y[i], world.ex[target] - orbs.x[i]);
      const turn = TURN_START + TURN_GROWTH * orbs.age[i];
      orbs.angle[i] += angleGap(orbs.angle[i], want) * (1 - Math.exp(-turn * dt));
    }
    orbs.px[i] = orbs.x[i];
    orbs.py[i] = orbs.y[i];
    orbs.x[i] += Math.cos(orbs.angle[i]) * SPEED * dt;
    orbs.y[i] += Math.sin(orbs.angle[i]) * SPEED * dt;
    orbs.age[i] += dt;
    return orbs.age[i] > LIFE || this._hit(i, stats);
  }

  /** 닿은 적 가운데 가장 가까운 하나를 맞힌다. 더 맞힐 수 없으면 true */
  _hit(i, stats) {
    const { world, orbs } = this;
    const count = world.collect(orbs.x[i], orbs.y[i], ORB_RADII[stats.isGalaxy ? 1 : 0]);
    let best = -1;
    let bestD2 = Infinity;
    for (let n = 0; n < count; n++) {
      const e = world.near[n];
      const d2 = (world.ex[e] - orbs.x[i]) ** 2 + (world.ey[e] - orbs.y[i]) ** 2;
      if (d2 >= bestD2 || world.eId[e] === orbs.last[i]) continue;
      best = e;
      bestD2 = d2;
    }
    if (best < 0) return false;
    world.strike(best, stats.damage, Math.cos(orbs.angle[i]), Math.sin(orbs.angle[i]), PUSH, ORB);
    if (stats.fill) this._fillShield(stats.fill);
    orbs.last[i] = world.eId[best];
    orbs.target[i] = 0;
    orbs.hits[i]++;
    return orbs.hits[i] >= stats.hits;
  }

  /** 수정 보호막을 채운다. 보호막의 최대치는 넘지 않는다 */
  _fillShield(fill) {
    const { defense } = this.world;
    const amount = Math.min(this.fillBudget, fill, defense.shieldMax - defense.shield);
    if (amount <= 0) return;
    this.fillBudget -= amount;
    defense.shield += amount;
  }
}

export const orb = {
  id: ORB,
  name: '별빛 구슬',
  lane: LANE_HOMING,
  bossTaken: 0.95,
  Unit: OrbUnit,
  levels: buildLevels(
    {
      damage: DAMAGE, interval: INTERVAL, amount: AMOUNTS[0], hits: 1,
      text: `작은 구슬 ${AMOUNTS[0]}개가 저마다 다른 적을 따라감`
    },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: AMOUNTS[1], text: `구슬 ${AMOUNTS[1]}개` },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { amount: AMOUNTS[2], text: `구슬 ${AMOUNTS[2]}개` },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: AMOUNTS[3], text: `구슬 ${AMOUNTS[3]}개` },
    { amount: AMOUNTS[4], text: `구슬 ${AMOUNTS[4]}개` }
  ),
  evolution: {
    name: '은하수',
    partner: SHIELD,
    texts: [
      `별 ${GALAXY_AMOUNT}개가 저마다 적 ${GALAXY_HITS}마리를 맞힘`,
      `맞힐 때마다 보호막이 차오름 (1초에 ${SHIELD_FILL_LIMIT}까지)`
    ],
    stats: {
      damage: 25, interval: 0.88, amount: GALAXY_AMOUNT, hits: GALAXY_HITS, isGalaxy: true,
      fill: SHIELD_FILL, fillLimit: SHIELD_FILL_LIMIT, bossFactor: 1.3
    }
  }
};
