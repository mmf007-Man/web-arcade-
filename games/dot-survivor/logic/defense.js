/**
 * 도트 서바이벌 - 체력과 방어 (순수 계산 전용)
 *
 * 피해는 바위 피부로 줄인 뒤 → 수정 보호막 → 체력 순서로 계산한다.
 * 시간의 모래는 수정 보호막이 다시 차는 시간을 줄인다.
 */

import { HEART, ROCK, SHIELD, FROST, SANDS, HEAL, EXTRA_HEAL } from './gear.js';

const BASE_HP = 100;

export class Defense {
  constructor(growth) {
    this.growth = growth;
    this.reset();
  }

  /** growth를 먼저 초기화한 뒤에 부른다 */
  reset() {
    this.maxHp = BASE_HP;
    this.hp = BASE_HP;
    this.cut = 0;                 // 바위 피부로 줄이는 비율
    this.shield = 0;              // 보호막에 남은 양
    this.shieldMax = 0;
    this.shieldInterval = 0;
    this.shieldTimer = 0;
    this.frostRadius = 0;         // 0이면 결계가 없다
    this.frostSlow = 0;
    [HEART, ROCK, SHIELD, FROST].forEach((id) => this.gain(id));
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
    } else if (id === SHIELD) {
      this.shieldMax = stats.amount;
      this.shieldInterval = stats.interval * this.growth.cooldownFactor;
      this._refillShield();
    } else if (id === FROST) {
      this.frostRadius = stats.radius;
      this.frostSlow = stats.slow;
    } else if (id === SANDS) {
      this._shortenShield();
    }
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  /** 남은 대기 시간도 같은 비율로 줄인다. 보호막을 바로 채워 주지는 않는다 */
  _shortenShield() {
    const shield = this.growth.stats(SHIELD);
    if (!shield) return;
    const interval = shield.interval * this.growth.cooldownFactor;
    this.shieldTimer *= interval / this.shieldInterval;
    this.shieldInterval = interval;
  }

  /** 남은 양에 더하지 않고 가득 채운다 */
  _refillShield() {
    this.shield = this.shieldMax;
    this.shieldTimer = this.shieldInterval;
  }

  step(dt) {
    if (!this.shieldMax) return;
    this.shieldTimer -= dt;
    if (this.shieldTimer <= 0) this._refillShield();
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
