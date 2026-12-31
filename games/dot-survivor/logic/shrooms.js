/**
 * 도트 서바이벌 - 심술 버섯 (순수 계산 전용)
 *
 * 흐름: 슬라임처럼 뛰어와 부딪침 → 쓰러지면 그 자리에서 부풀며 붉은 원으로 알림 → 터져서 원 안의 모두를 다치게 함
 *   - 부푼 버섯은 적 배열에서 빼고 swells에 따로 담는다. 그래서 더 맞지도, 다시 세지지도, 무기의 목표가 되지도 않는다.
 *   - 처치는 쓰러질 때 한 번 세고, 별 조각은 터진 뒤 그 자리에 남는다.
 *   - 터지면 다른 괴물이 크게 다친다. 주인공의 공격력과 상관없이 그 웨이브의 슬라임은 한 번에 쓰러진다.
 *   - 그렇게 쓰러진 버섯도 자기 예고를 거친 뒤에 터져, 폭발이 차례로 이어진다.
 */

import { SHROOM, SHROOM_RADIUS, EVENT_SHROOM_COME, EVENT_BURST, isBoss } from './constants.js';
import { damageFactor } from './waves.js';
import { Pool } from './pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const HP_FACTOR = 1.2;            // 같은 웨이브의 슬라임이 1
const EXP = 1;                    // 터진 자리에 남기는 별 조각의 값

// 부풀어 터지기
export const BURST_RADIUS = 34;   // 붉은 원의 크기이자 피해 범위
const SWELL_TIME = 1.2;           // 쓰러진 뒤 터질 때까지
const SWELL_SPREAD = 0.2;         // 하나씩 이만큼까지 더 걸린다. 함께 쓰러져도 톡톡 이어서 터진다
export const BURST_TIME = 0.35;   // 터진 그림이 남아 있는 시간
const HERO_DAMAGE = 11;           // 주인공이 받는 피해. 슬라임에 닿으면 9
const CROWD_POWER = 1.5;          // 다른 괴물이 받는 피해. 같은 웨이브의 슬라임 체력이 1
const BOSS_SHARE = 0.02;          // 보스는 최대 체력의 이만큼만 받는다
const PUSH = 130;

// 나오는 수. 부풀어 있는 것까지 센다
const FIRST_WAVE = 11;
const FULL_WAVE = 20;             // 이 웨이브에 다 늘어난다
const COUNTS = [5, 12];
const COME_GAP = 3;               // 하나가 나온 뒤 다음 것이 나올 때까지
const LOAD_SHARE = 0.05;          // 부하 시험에서 차지하는 비율
export const MAX_SWELLS = 24;

export class Shrooms {
  constructor(world) {
    this.world = world;
    this.swells = new Pool(MAX_SWELLS, {
      x: Float32Array,
      y: Float32Array,
      angle: Float32Array,        // 쓰러질 때 보던 방향
      left: Float32Array,         // 터질 때까지 남은 시간
      total: Float32Array
    });
    this.bursts = new Pool(MAX_SWELLS, { x: Float32Array, y: Float32Array, left: Float32Array }); // 터진 그림
    this.reset();
  }

  reset() {
    this.count = 0;               // 걸어 다니는 버섯의 수
    this.nextTime = 0;            // 다음 것이 나올 수 있는 시각
    this.isSeen = false;          // 이 판에서 화면에 들어온 적이 있는지
    this.swells.clear();
    this.bursts.clear();
  }

  /** 지금 있어야 할 수 */
  target() {
    const { loadTarget, waves: { wave } } = this.world;
    if (loadTarget) return Math.round(loadTarget * LOAD_SHARE);
    if (wave < FIRST_WAVE) return 0;
    const t = Math.min(1, (wave - FIRST_WAVE) / (FULL_WAVE - FIRST_WAVE));
    return Math.round(COUNTS[0] + (COUNTS[1] - COUNTS[0]) * t);
  }

  /** 지금 하나 나올 차례인지 */
  get isDue() {
    const { world } = this;
    return this.count + this.swells.count < this.target() && (world.loadTarget > 0 || world.time >= this.nextTime);
  }

  /** 하나를 더하고 번호를 돌려준다. 위치는 부른 쪽이 정한다 */
  add() {
    const { world } = this;
    this.count++;
    this.nextTime = world.time + COME_GAP;
    return world.initEnemy(SHROOM, SHROOM_RADIUS, world.crowd.hp() * HP_FACTOR, world.crowd.speed());
  }

  /** 하나를 주인공 쪽으로 뛰게 한다. 슬라임과 같은 걸음이다 */
  walk(i, dt, slow) {
    const { world } = this;
    world.crowd.hop(i, Math.atan2(world.y - world.ey[i], world.x - world.ex[i]), slow, dt);
    if (this.isSeen || world.loadTarget || !world.isInView(i)) return;
    this.isSeen = true;
    world.emit(EVENT_SHROOM_COME, world.ex[i], world.ey[i]);
  }

  /** 쓰러진 버섯이 (x, y)에서 부풀기 시작한다 */
  swell(x, y, angle) {
    const { world, swells } = this;
    if (swells.isFull) {          // 자리가 없으면 터지지 않고 별 조각만 남긴다
      world.stars.drop(x, y, EXP, world.x, world.y);
      return;
    }
    const s = swells.add();
    swells.x[s] = x;
    swells.y[s] = y;
    swells.angle[s] = angle;
    swells.total[s] = SWELL_TIME + world.random() * SWELL_SPREAD;
    swells.left[s] = swells.total[s];
  }

  /** 부풀기 시작한 뒤 터질 때까지의 진행도(0~1) */
  ratio(s) {
    return Math.max(0, Math.min(1, 1 - this.swells.left[s] / this.swells.total[s]));
  }

  /** 무기 차례 뒤에 부른다. 여기서 쓰러진 적은 이어서 world.sweepDead()가 치운다 */
  step(dt) {
    const { swells, bursts } = this;
    for (let b = bursts.count - 1; b >= 0; b--) {
      bursts.left[b] -= dt;
      if (bursts.left[b] <= 0) bursts.remove(b);
    }
    for (let s = swells.count - 1; s >= 0; s--) {
      swells.left[s] -= dt;
      if (swells.left[s] > 0) continue;
      const x = swells.x[s];
      const y = swells.y[s];
      swells.remove(s);
      this._burst(x, y);
    }
  }

  /** 다른 무기처럼 몸이 원에 걸친 괴물이 다치고, 주인공은 보스의 공격처럼 발밑이 안에 있을 때만 다친다 */
  _burst(x, y) {
    const { world, bursts } = this;
    const damage = world.crowd.hp() * CROWD_POWER;
    const count = world.collect(x, y, BURST_RADIUS);
    for (let n = 0; n < count; n++) {
      const i = world.near[n];
      const dx = world.ex[i] - x;
      const dy = world.ey[i] - y;
      const d = Math.hypot(dx, dy) || 1;
      const isBig = isBoss(world.eKind[i]);
      world.wound(i, isBig ? world.bosses.slotOf(i).maxHp * BOSS_SHARE : damage, dx / d, dy / d, PUSH);
    }
    if ((world.x - x) ** 2 + (world.y - y) ** 2 <= BURST_RADIUS ** 2) {
      world.hitHero(HERO_DAMAGE * damageFactor(world.waves.wave));
    }
    world.stars.drop(x, y, EXP, world.x, world.y);
    world.emit(EVENT_BURST, x, y);
    if (bursts.isFull) return;    // 그림만 빠진다
    const b = bursts.add();
    bursts.x[b] = x;
    bursts.y[b] = y;
    bursts.left[b] = BURST_TIME;
  }
}
