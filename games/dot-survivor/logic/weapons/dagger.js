/**
 * 도트 서바이벌 - 공격: 바람 단검 → 수정 폭풍 (순수 계산 전용)
 *
 * 시작 무기. 가장 가까운 적이 있던 쪽으로 곧게 던지고, 여러 적을 꿰뚫는다. 공격 속도는 던지는 간격을 나눈다.
 * 수정 폭풍은 앞뿐 아니라 사방으로 던지고, 보호막이 깨지면 둘레가 한꺼번에 터진다.
 */

import { TAU, EVENT_WEAPON } from '../constants.js';
import { DAGGER, SHIELD } from '../ids.js';
import { LANE_STRAIGHT, DAMAGE_UP, DAMAGE_TEXT, INTERVAL_CUT, INTERVAL_TEXT, buildLevels } from '../levels.js';
import { Pool } from '../pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const DAGGER_RADII = [4, 6];           // 바람 단검, 수정 폭풍의 수정
export const MAX_DAGGERS = 128;
const DAMAGE = 16;
const INTERVAL = 0.34;
const PIERCES = [2, 4, 6];        // 하나가 맞힐 수 있는 적 수. 1레벨, 5레벨, 8레벨
const RANGE = 150;
const SPEED = 210;
const LIFE = 0.85;
const SPREAD = 0.2;               // 여러 개를 던질 때 벌어지는 각도
const PUSH = 95;
const FIRST_DELAY = 0.3;
// 수정 폭풍: 보호막이 깨질 때 둘레가 한꺼번에 터진다
export const STORM_RADIUS = 72;   // 터지는 범위이자 그림의 크기. 휴대폰 화면의 절반 폭보다 짧다
export const STORM_TIME = 0.45;   // 터진 그림이 남아 있는 시간
const STORM_DAMAGE = 190;
const STORM_PUSH = 240;

class DaggerUnit {
  constructor(world) {
    this.world = world;
    this.shots = new Pool(MAX_DAGGERS, {
      x: Float32Array,
      y: Float32Array,
      px: Float32Array,           // 직전 위치
      py: Float32Array,
      angle: Float32Array,
      age: Float32Array,
      hits: Uint8Array            // 지금까지 맞힌 수
    });
    // 같은 적을 거듭 맞히지 않게 맞힌 순서대로 고유 번호를 기억한다
    this.hitIds = Array.from({ length: Math.max(...PIERCES) }, () => this.shots.extend(Int32Array));
  }

  reset() {
    this.shots.clear();
    this.timer = FIRST_DELAY;
    this.isStormReady = false;    // 보호막이 깨져 이번 진행에 터뜨려야 하는지
    this.stormX = 0;
    this.stormY = 0;
    this.stormLeft = 0;
  }

  step(dt, stats, speed) {
    const { world, shots } = this;
    this.timer -= dt;
    if (this.timer <= 0) {
      const target = world.findNearest(world.x, world.y, RANGE);
      if (target < 0) {
        this.timer = 0;
      } else {
        this.timer += stats.interval / speed;
        this._throwAll(Math.atan2(world.ey[target] - world.y, world.ex[target] - world.x), stats);
      }
    }
    for (let i = shots.count - 1; i >= 0; i--) {
      shots.px[i] = shots.x[i];
      shots.py[i] = shots.y[i];
      shots.x[i] += Math.cos(shots.angle[i]) * SPEED * dt;
      shots.y[i] += Math.sin(shots.angle[i]) * SPEED * dt;
      shots.age[i] += dt;
      if (shots.age[i] > LIFE || this._stab(i, stats)) shots.remove(i);
    }
    if (this.stormLeft > 0) this.stormLeft -= dt;
    if (this.isStormReady) this._burstStorm(stats);
  }

  /** 앞쪽에 부채꼴로 던진다. 수정 폭풍은 부채꼴을 뺀 나머지 둘레에도 고르게 던진다 */
  _throwAll(angle, { amount, around = 0 }) {
    const edge = ((amount - 1) / 2) * SPREAD;
    for (let n = 0; n < amount; n++) this._throw(angle - edge + n * SPREAD);
    const gap = (TAU - edge * 2) / (around + 1);
    for (let n = 1; n <= around; n++) this._throw(angle + edge + n * gap);
  }

  _throw(angle) {
    const { world, shots } = this;
    if (shots.isFull) return;
    const i = shots.add();
    shots.x[i] = world.x;
    shots.y[i] = world.y;
    shots.px[i] = world.x;
    shots.py[i] = world.y;
    shots.angle[i] = angle;
    shots.age[i] = 0;
    shots.hits[i] = 0;
  }

  _hasHit(d, id) {
    for (let h = 0; h < this.shots.hits[d]; h++) {
      if (this.hitIds[h][d] === id) return true;
    }
    return false;
  }

  /** 단검이 다 쓰였으면 true */
  _stab(d, stats) {
    const { world, shots } = this;
    const count = world.collect(shots.x[d], shots.y[d], DAGGER_RADII[stats.isCrystal ? 1 : 0]);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      if (this._hasHit(d, world.eId[i])) continue;
      this.hitIds[shots.hits[d]++][d] = world.eId[i];
      world.strike(i, stats.damage, Math.cos(shots.angle[d]), Math.sin(shots.angle[d]), PUSH, DAGGER);
      if (shots.hits[d] >= stats.pierce) return true;
    }
    return false;
  }

  breakShield({ burst }) {
    if (burst) this.isStormReady = true;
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
    world.emit(EVENT_WEAPON, world.x, world.y, DAGGER);
  }
}

export const dagger = {
  id: DAGGER,
  name: '바람 단검',
  lane: LANE_STRAIGHT,
  bossTaken: 0.6,
  isLoadTest: true,
  Unit: DaggerUnit,
  levels: buildLevels(
    { damage: DAMAGE, interval: INTERVAL, amount: 1, pierce: PIERCES[0], text: '가장 가까운 적에게 곧게 던짐' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: 2, text: '단검 2개' },
    { interval: INTERVAL * (1 - INTERVAL_CUT), text: INTERVAL_TEXT },
    { amount: 3, pierce: PIERCES[1], text: `단검 3개, 적 ${PIERCES[1]}마리까지 관통` },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 4, text: '단검 4개' },
    { amount: 5, pierce: PIERCES[2], text: `단검 5개, 적 ${PIERCES[2]}마리까지 관통` }
  ),
  evolution: {
    name: '수정 폭풍',
    partner: SHIELD,
    texts: ['앞에는 다섯, 나머지 사방에도 다섯 개를 던짐', '보호막이 깨지면 둘레가 한꺼번에 터짐'],
    stats: {
      damage: 21, interval: 0.3, amount: 5, around: 5, pierce: 6, isCrystal: true, burst: STORM_DAMAGE, bossFactor: 1.7
    }
  }
};
