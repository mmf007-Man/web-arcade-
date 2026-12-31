/**
 * 도트 서바이벌 - 체력과, 체력을 지키는 방어 (순수 계산 전용)
 *
 * 피해는 요정의 날개로 피하지 못했을 때, 바위 피부로 줄인 뒤 → 수정 보호막 → 체력 순서로 계산한다.
 * 시간의 모래는 수정 보호막이 다시 차는 시간과 달빛 치유의 간격을 줄인다.
 * 적에게 작용하는 얼음 꽃과 가시 덤불은 logic/wards.js에 있다.
 */

import { HEART, ROCK, SHIELD, FROST, MOON, WINGS, SANDS, HEAL } from './ids.js';
import { EXTRA_HEAL } from './supports.js';
import { Cooldown } from './cooldown.js';

const BASE_HP = 100;

export class Defense {
  constructor(growth) {
    this.growth = growth;
    this.shieldClock = new Cooldown();
    this.moonClock = new Cooldown();
    this.reset();
  }

  /** growth를 먼저 초기화한 뒤에 부른다 */
  reset() {
    this.maxHp = BASE_HP;
    this.hp = BASE_HP;
    this.cut = 0;                 // 바위 피부로 줄이는 비율
    this.dodge = 0;               // 요정의 날개로 피할 확률
    this.shield = 0;              // 보호막에 남은 양
    this.shieldMax = 0;
    this.shieldClock.reset();
    this.moonClock.reset();
    this.moonHeal = 0;
    this.frostRadius = 0;         // 0이면 결계가 없다
    this.frostSlow = 0;
    [HEART, ROCK, SHIELD, FROST, MOON, WINGS].forEach((id) => this.gain(id));
  }

  /** 카드를 얻은 뒤 수치를 다시 맞춘다 */
  gain(id) {
    if (id === HEAL) {
      this.heal(EXTRA_HEAL);
      return;
    }
    const stats = this.growth.stats(id);
    if (!stats) return;
    if (id === HEART) {
      // 늘어난 만큼은 바로 채워 준다
      const added = BASE_HP + stats.hp - this.maxHp;
      this.maxHp += added;
      this.hp += added;
    } else if (id === ROCK) {
      this.cut = stats.cut;
    } else if (id === WINGS) {
      this.dodge = stats.chance;
    } else if (id === SHIELD) {
      this.shieldMax = stats.amount;
      this._retime(this.shieldClock, SHIELD);
      this._refillShield();
    } else if (id === MOON) {
      const isNew = !this.moonHeal;
      this.moonHeal = stats.heal;
      this._retime(this.moonClock, MOON);
      if (isNew) this.moonClock.restart();
    } else if (id === FROST) {
      this.frostRadius = stats.radius;
      this.frostSlow = stats.slow;
    } else if (id === SANDS) {
      this._retime(this.shieldClock, SHIELD);
      this._retime(this.moonClock, MOON);
    }
  }

  _retime(clock, id) {
    const stats = this.growth.stats(id);
    if (stats) clock.retime(stats.interval * this.growth.cooldownFactor);
  }

  /** 체력을 채우고 실제로 늘어난 양을 돌려준다 */
  heal(amount) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return this.hp - before;
  }

  /** 남은 양에 더하지 않고 가득 채운다 */
  _refillShield() {
    this.shield = this.shieldMax;
    this.shieldClock.restart();
  }

  /** 달빛 치유로 이번에 회복한 양을 돌려준다 */
  step(dt) {
    if (this.shieldClock.step(dt)) this._refillShield();
    if (!this.moonClock.step(dt)) return 0;
    this.moonClock.restart();
    return this.heal(this.moonHeal);
  }

  /** 피해를 받고, 체력에서 실제로 빠진 양을 돌려준다 */
  take(amount) {
    const reduced = amount * (1 - this.cut);
    const blocked = Math.min(this.shield, reduced);
    this.shield -= blocked;
    const lost = Math.min(this.hp, reduced - blocked);
    this.hp -= lost;
    return lost;
  }
}
