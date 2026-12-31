/**
 * 도트 서바이벌 - 레벨과 카드 (순수 계산 전용)
 *
 * 레벨은 별 조각을 모아 오르거나, 웨이브 하나를 버틸 때마다 얻는 큰 별로 오른다. 40레벨이 끝이다.
 * 레벨이 오르면 pending이 늘고, 화면이 draft()로 카드를 뽑아 choose()로 하나를 고른다.
 * 카드 규칙
 *   - 공격 칸이 남아 있는 동안에는 이번 판에 아직 보여 주지 않은 갈래를 먼저 뽑는다. 그래서 처음 두 번의 레벨업
 *     안에 네 갈래를 모두 한 번씩 본다. 시작 무기의 갈래와, 다시 뽑아서 나온 것도 보여 준 것으로 친다.
 *   - 네 갈래를 다 본 뒤에도 공격 칸이 남아 있으면, 공격 카드 한 장은 아직 못 본 공격이다.
 *   - 고를 것이 남아 있는 한 공격과 방어가 적어도 한 장씩 나온다. 같은 카드는 겹치지 않는다.
 *   - 다시 뽑으면 방금 나온 카드는 뒤로 미룬다. 고를 것이 모자랄 때만 다시 나온다.
 *   - 보조는 나머지 자리에 섞여 나온다. 시간의 모래는 효과를 볼, 쿨타임이 있는 방어를 하나라도 가졌을 때만 나온다.
 *   - 고를 것이 세 장보다 적으면 남는 자리를 추가 카드로 채운다.
 * 진화는 레벨과 따로 센다. 보물 상자가 offerEvolution()으로 예약하고, 화면이 evolve()로 하나를 고른다.
 */

import { GEAR_COUNT, DAGGER, HASTE, SANDS, WHET, MAGNET, POWER } from './ids.js';
import {
  GEAR, MAX_ATTACKS, MAX_DEFENSES, MAX_SUPPORTS, ATTACK_IDS, DEFENSE_IDS, SUPPORT_IDS, EXTRA_IDS, isAttack, hasLevels
} from './gear.js';
import { MAX_LEVEL } from './levels.js';
import { COOLDOWN_IDS } from './defenses.js';
import { EXTRA_POWER } from './supports.js';
import { EVOLUTIONS, partnersOf } from './evolutions.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const REROLLS = 2;
const CARD_COUNT = 3;
const GROW_RATE = 0.5;            // 못 본 공격을 보여 줄 때, 가진 무기의 강화도 함께 나올 확률
const HERO_MAX_LEVEL = 40;
// 다음 레벨까지 필요한 별 조각 = BASE + STEP × k + CURVE × k², 많아도 EXP_MAX. k는 별 조각으로 오른 횟수다
const EXP_BASE = 3;
const EXP_STEP = 4;
const EXP_CURVE = 4.5;
const EXP_MAX = 380;

const laneOf = (id) => GEAR[id].lane;

function expToNext(k) {
  return Math.min(EXP_MAX, Math.round(EXP_BASE + EXP_STEP * k + EXP_CURVE * k * k));
}

export class Growth {
  constructor() {
    this.levels = new Uint8Array(GEAR_COUNT); // 0이면 가지지 않은 것
    this.shown = new Set();       // 이번 판에 카드로 보여 준 공격
    this.evolved = new Set();     // 진화한 공격
    this.reset(true);
  }

  /** isEnabled가 거짓이면(부하 시험) 레벨이 오르지 않는다 */
  reset(isEnabled) {
    this.isEnabled = isEnabled;
    this.level = 1;
    this.exp = 0;
    this.starLevels = 0;          // 별 조각으로 오른 횟수
    this.need = expToNext(0);
    this.pending = 0;             // 아직 고르지 않은 레벨업 수
    this.hasBigStar = false;      // 고르지 않은 레벨업에 큰 별로 오른 것이 있는지
    this.rerolls = REROLLS;
    this.power = 1;               // 추가 카드로 오른 공격력 배율
    this.cards = [];
    this.levels.fill(0);
    this.levels[DAGGER] = 1;
    this.shown.clear();
    this.shown.add(DAGGER);
    this.evolved.clear();
    this.evolutions = 0;          // 아직 고르지 않은 진화의 수
  }

  /** 지금 고르는 카드가 몇 레벨의 것인지 */
  get choosingLevel() {
    return this.level - this.pending + 1;
  }

  get isMax() {
    return this.level >= HERO_MAX_LEVEL;
  }

  /** 별 조각을 더하고 오른 레벨 수를 돌려준다. 최대 레벨이 되면 남은 것은 버린다 */
  addExp(amount) {
    if (!this.isEnabled || this.isMax) return 0;
    const before = this.level;
    this.exp += amount;
    while (this.exp >= this.need && !this.isMax) {
      this.exp -= this.need;
      this.starLevels++;
      this.need = expToNext(this.starLevels);
      this._levelUp();
    }
    return this.level - before;
  }

  /** 큰 별: 모아 둔 별 조각과 다음에 필요한 수는 그대로 두고 한 레벨 오른다. 최대 레벨이면 false */
  gainBigStar() {
    if (!this.isEnabled || this.isMax) return false;
    this.hasBigStar = true;
    this._levelUp();
    return true;
  }

  _levelUp() {
    this.level++;
    this.pending++;
    if (this.isMax) this.exp = 0;
  }

  /** ids 가운데 지금 얻거나 키울 수 있는 것 */
  _available(ids, slots) {
    const owned = ids.filter((id) => this.levels[id] > 0).length;
    return ids.filter((id) => {
      const level = this.levels[id];
      return level > 0 ? level < MAX_LEVEL : owned < slots;
    });
  }

  _attacks() {
    return this._available(ATTACK_IDS, MAX_ATTACKS);
  }

  _defenses() {
    return this._available(DEFENSE_IDS, MAX_DEFENSES);
  }

  /** 아직 한 번도 보여 주지 않은 갈래의 공격. 공격 칸이 다 찼으면 보여 줘도 고를 수 없으므로 없다 */
  _unseenLanes(attacks) {
    const seen = new Set([...this.shown].map(laneOf));
    return attacks.filter((id) => !seen.has(laneOf(id)));
  }

  /** 가진 방어 가운데 쿨타임이 있는 것 */
  _cooldowns() {
    return COOLDOWN_IDS.filter((id) => this.levels[id] > 0);
  }

  _supports() {
    return this._available(SUPPORT_IDS, MAX_SUPPORTS).filter((id) => id !== SANDS || this._cooldowns().length > 0);
  }

  get canReroll() {
    if (this.rerolls <= 0 || !this.cards.length) return false;
    return [...this._attacks(), ...this._defenses(), ...this._supports()].some((id) => !this.cards.includes(id));
  }

  /** 카드를 새로 뽑는다. avoid에 든 것은 다른 것이 없을 때만 쓴다 */
  draft(random, avoid = []) {
    const attacks = this._attacks();
    const defenses = this._defenses();
    const all = [...attacks, ...defenses, ...this._supports()];
    const cards = [];
    const take = (ids) => {
      const rest = ids.filter((id) => !cards.includes(id));
      const fresh = rest.filter((id) => !avoid.includes(id));
      const pool = fresh.length ? fresh : rest;
      if (pool.length) cards.push(pool[Math.floor(random() * pool.length)]);
    };
    // 못 본 갈래가 많으면 방어 한 자리만 남기고, 갈래마다 하나씩 보여 준다
    let lanes = this._unseenLanes(attacks);
    let isNewSeen = false;
    for (let n = 0; n < CARD_COUNT - 1 && lanes.length; n++) {
      take(lanes);
      const lane = laneOf(cards[cards.length - 1]);
      lanes = lanes.filter((id) => laneOf(id) !== lane);
    }
    if (!cards.length) {
      const unseen = attacks.filter((id) => !this.shown.has(id));
      isNewSeen = unseen.length > 0;
      take(isNewSeen ? unseen : attacks);
    }
    take(defenses);
    // 못 본 공격이 줄줄이 이어지는 동안에도 가진 무기를 키울 기회를 남긴다
    const growing = isNewSeen ? attacks.filter((id) => this.levels[id] > 0 && !avoid.includes(id)) : [];
    if (growing.length && random() < GROW_RATE) take(growing);
    while (cards.length < CARD_COUNT && cards.length < all.length) take(all);
    // 공격이 늘 첫 자리에 오지 않게 섞는다
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    this.cards = [...cards, ...EXTRA_IDS].slice(0, CARD_COUNT);
    this.cards.filter(isAttack).forEach((id) => this.shown.add(id));
  }

  reroll(random) {
    if (!this.canReroll) return false;
    this.rerolls--;
    this.draft(random, this.cards);
    return true;
  }

  /** 카드를 골라 적용하고 그 번호를 돌려준다. 고를 수 없으면 -1 */
  choose(index) {
    const id = this.cards[index];
    if (this.pending <= 0 || id === undefined) return -1;
    this.pending--;
    if (!this.pending) this.hasBigStar = false;
    this.cards = [];
    if (hasLevels(id)) this.levels[id]++;
    else if (id === POWER) this.power += EXTRA_POWER;
    return id;
  }

  /** 보물 상자: 가진 공격 가운데 최대가 아닌 가장 높은 것을 한 레벨 올리고 번호를 돌려준다. 없으면 -1 */
  raiseBestAttack() {
    let best = -1;
    ATTACK_IDS.forEach((id) => {
      const level = this.levels[id];
      if (level > 0 && level < MAX_LEVEL && (best < 0 || level > this.levels[best])) best = id;
    });
    if (best >= 0) this.levels[best]++;
    return best;
  }

  /* ────────────── 진화 ────────────── */

  /** 지금 진화할 수 있는 공격 */
  get evolvable() {
    return ATTACK_IDS.filter((id) => (
      EVOLUTIONS[id] && this.levels[id] === MAX_LEVEL && !this.evolved.has(id) && this.levels[EVOLUTIONS[id].partner] > 0
    ));
  }

  /** 보물 상자: 진화할 것이 있으면 하나를 예약하고 true. 한꺼번에 여러 상자를 열어도 진화할 수보다 많이 예약하지 않는다 */
  offerEvolution() {
    if (this.evolvable.length <= this.evolutions) return false;
    this.evolutions++;
    return true;
  }

  /** 예약한 진화로 id를 진화시킨다. 할 수 없으면 false */
  evolve(id) {
    if (this.evolutions <= 0 || !this.evolvable.includes(id)) return false;
    this.evolutions--;
    this.evolved.add(id);
    return true;
  }

  /**
   * 카드에 표시할 진화 짝들 { ids, isOwned }. 방어 하나가 공격 여럿의 짝일 수 있다.
   * 이미 가진 짝이 있으면 그것만, 없으면 아직 얻을 수 있는 짝을 모두 알린다. 알릴 것이 없으면 null.
   */
  pairsOf(id) {
    const open = [...this._attacks(), ...this._defenses()];
    const pairs = partnersOf(id).filter((other) => !this.evolved.has(id) && !this.evolved.has(other));
    const owned = pairs.filter((other) => this.levels[other] > 0);
    if (owned.length) return { ids: owned, isOwned: true };
    const rest = pairs.filter((other) => open.includes(other));
    return rest.length ? { ids: rest, isOwned: false } : null;
  }

  /* ────────────── 수치 ────────────── */

  /** 지금 레벨의 수치. 진화했으면 진화한 수치. 가지지 않았거나 레벨이 없는 추가 카드면 null */
  stats(id) {
    if (this.evolved.has(id)) return EVOLUTIONS[id].stats;
    return hasLevels(id) ? GEAR[id].levels[this.levels[id]] : null;
  }

  /** 모든 무기에 곱하는 공격 속도 */
  get attackSpeed() {
    const haste = this.stats(HASTE);
    return haste ? 1 + haste.speed : 1;
  }

  /** 모든 무기에 곱하는 공격력. 숫돌과 추가 카드 */
  get weaponPower() {
    return this.power * (1 + (this.stats(WHET)?.power ?? 0));
  }

  /** 별 조각을 끌어당기는 거리에 곱하는 비율 */
  get pullFactor() {
    return 1 + (this.stats(MAGNET)?.pull ?? 0);
  }

  /** 쿨타임이 있는 방어의 간격에 곱하는 비율 */
  get cooldownFactor() {
    const sands = this.stats(SANDS);
    return sands ? 1 - sands.cut : 1;
  }

  /** 카드에 적을 내용. 다음 레벨이 되면 실제로 겪는 수치와 같다 */
  cardText(id) {
    if (!hasLevels(id)) return GEAR[id].text;
    const next = GEAR[id].levels[this.levels[id] + 1];
    const { describe, describeFor } = GEAR[id];
    if (describeFor) return describeFor(next, this._cooldowns().map((other) => GEAR[other].name));
    return describe ? describe(next, next.interval * this.cooldownFactor) : next.text;
  }
}
