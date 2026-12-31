/**
 * 도트 서바이벌 - 적에게 작용하는 방어: 얼음 꽃과 가시 덤불 (순수 계산 전용)
 *
 * 수치는 logic/defenses.js에 있다.
 *   - 얼음 꽃: 시간이 되고 가까이에 적이 있으면 둘레의 적을 얼린다. 언 적은 움직이지 못하고, 닿아도 아프지 않다.
 *     보스는 얼지 않고 같은 시간 동안 느려진다.
 *   - 가시 덤불: 몸에 닿은 적이 피해를 받고 밀려난다. 주인공이 무적인 동안에도 작동한다.
 */

import { HERO_RADIUS, EVENT_FREEZE, EVENT_THORN, isBoss } from './constants.js';
import { ICE, THORN, SANDS, NO_WEAPON } from './ids.js';
import { Cooldown } from './cooldown.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const BLOOM_TIME = 0.5;    // 얼음 꽃이 피는 그림이 남아 있는 시간
const BOSS_SLOW = 0.6;            // 보스는 이 절반만 느려진다
const NEAR_RATIO = 0.4;           // 범위의 이만큼 안까지 적이 들어와야 핀다
const THORN_REHIT = 0.5;          // 같은 적을 다시 찌르기까지
const THORN_PUSH = 200;

export class Wards {
  constructor(world) {
    this.world = world;
    this.frozenUntil = world.enemyMemory(Float32Array, -1); // 적마다 녹는 시각
    this.thornTime = world.enemyMemory(Float32Array, -1);
    this.clock = new Cooldown();
    this.reset();
  }

  /** growth를 먼저 초기화한 뒤에 부른다 */
  reset() {
    this.clock.reset();
    this.bloomLeft = 0;           // 얼음 꽃이 피는 그림이 남은 시간
    this.bloomX = 0;
    this.bloomY = 0;
    this.gain(ICE);
  }

  /** 카드를 얻은 뒤 간격을 다시 맞춘다. 처음 얻은 얼음 꽃은 바로 핀다 */
  gain(id) {
    const ice = this.world.growth.stats(ICE);
    if (ice && (id === ICE || id === SANDS)) this.clock.retime(ice.interval * this.world.growth.cooldownFactor);
  }

  isFrozen(i) {
    return this.frozenUntil[i] > this.world.time;
  }

  /** 얼어 있어 움직이지도 아프게 하지도 못하는지. 보스는 얼지 않는다 */
  isStill(i) {
    return this.isFrozen(i) && !isBoss(this.world.eKind[i]);
  }

  /** 얼지 않는 보스가 대신 느려지는 비율 */
  slowOf(i) {
    return isBoss(this.world.eKind[i]) && this.isFrozen(i) ? BOSS_SLOW : 0;
  }

  step(dt) {
    if (this.bloomLeft > 0) this.bloomLeft -= dt;
    if (this.clock.step(dt)) this._bloom();
  }

  _bloom() {
    const { world } = this;
    const { radius, freeze } = world.growth.stats(ICE);
    // 바깥에 하나 걸쳤을 때 헛되이 피지 않도록, 적이 가까이 올 때까지 기다린다
    if (!world.collect(world.x, world.y, radius * NEAR_RATIO)) return;
    const count = world.collect(world.x, world.y, radius);
    for (let n = 0; n < count; n++) this.frozenUntil[world.near[n]] = world.time + freeze;
    this.clock.restart();
    this.bloomLeft = BLOOM_TIME;
    this.bloomX = world.x;
    this.bloomY = world.y;
    world.emit(EVENT_FREEZE, world.x, world.y);
  }

  /** i번 적이 주인공의 몸에 닿아 있다. (nx, ny)는 주인공에서 적으로 향하는 방향 */
  prick(i, nx, ny) {
    const { world } = this;
    const thorn = world.growth.stats(THORN);
    if (!thorn || world.time - this.thornTime[i] < THORN_REHIT) return;
    this.thornTime[i] = world.time;
    world.strike(i, thorn.damage, nx, ny, THORN_PUSH, NO_WEAPON);
    world.emit(EVENT_THORN, world.x + nx * HERO_RADIUS, world.y + ny * HERO_RADIUS);
  }
}
