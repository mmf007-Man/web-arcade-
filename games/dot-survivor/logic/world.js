/**
 * 도트 서바이벌 - 규칙 (순수 계산 전용)
 *
 * DOM·타이머·저장소를 쓰지 않는다. 화면은 step()을 TICK 간격으로 부르고, 배열에 담긴 위치를 그대로
 * 그리면 된다. 이전 위치(px, py)도 함께 두어, 화면 주사율이 달라도 사이를 이어 그릴 수 있다.
 *
 * 좌표는 위에서 똑바로 내려다본 바닥 기준이며 단위 1은 모형의 도트 한 칸과 같다. (세로 압축은 화면 몫)
 * 적은 처음에 만든 배열을 계속 재사용하고, 사라진 자리는 마지막 것으로 메운다.
 *
 * 여기에는 진행의 차례, 주인공의 움직임, 적의 배열, 맞고 때리는 일을 두고 나머지는 나눠 맡긴다.
 *   공격 weapons/ · 체력 defense.js · 얼음 꽃과 가시 wards.js · 레벨과 카드 growth.js · 진화 evolutions.js
 *   시련 trials.js · 용기의 나무 courage-tree.js와 courage-powers.js · 별 조각 stars.js · 보물 상자 chests.js
 *   별가루와 필살기 ultimates.js · 별 상인 merchant.js · 펫 pets.js와 pets/
 *   웨이브 waves.js · 슬라임 무리 crowd.js · 바위 골렘 stones.js · 심술 버섯 shrooms.js · 박쥐 bats.js · 보스 bosses.js
 *   공간 격자 grid.js · 나무와 바위 decor.js
 */

import {
  HERO_RADIUS, SLIME_RADIUS, BOSS_RADIUS, SLIME, BAT, STONE, SHROOM, angleGap, isBoss, isCrowd,
  EVENT_HIT, EVENT_KILL, EVENT_HURT, EVENT_SHIELD_HIT, EVENT_SHIELD_BREAK,
  EVENT_TRIAL_APPEAR, EVENT_TRIAL_START, EVENT_TRIAL_CLEAR, EVENT_TRIAL_FAIL, EVENT_TRIAL_EXPIRE,
  EVENT_WAVE, EVENT_LEVEL_UP, EVENT_EVOLVE, EVENT_DODGE, EVENT_HEAL
} from './constants.js';
import { FROST, ICE, THORN, HASTE, SANDS, WHET, NO_WEAPON } from './ids.js';
import { MAX_LEVEL } from './levels.js';
import { WEAPONS, Weapons } from './weapons/index.js';
import { EVOLUTIONS } from './evolutions.js';
import { Waves, STAR_FALL_TIME, WAVES_PER_NIGHT, damageFactor } from './waves.js';
import { Growth } from './growth.js';
import { Defense } from './defense.js';
import { Wards } from './wards.js';
import { CourageTree, STEP_COUNT } from './courage-tree.js';
import { CouragePowers } from './courage-powers.js';
import { Ultimates } from './ultimates.js';
import { Merchant } from './merchant.js';
import { Pets } from './pets.js';
import { Stars } from './stars.js';
import { Grid, LEAVE_MARGIN } from './grid.js';
import { Crowd } from './crowd.js';
import { Bats, BAT_DAMAGE } from './bats.js';
import { Stones, STONE_DAMAGE, STONE_EXP, STONE_PUSH, STONE_YIELD } from './stones.js';
import { Shrooms } from './shrooms.js';
import { Bosses } from './bosses.js';
import { Chests } from './chests.js';
import { Decor } from './decor.js';
import {
  Trials, TRIAL_STARTED, TRIAL_CLEARED, TRIAL_FAILED, TRIAL_EXPIRED, TRIAL_APPEARED
} from './trials.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const TICK = 1 / 60;
export const MAX_ENEMIES = 400;
export const LOAD_LEVELS = [100, 200, 400]; // 부하 시험에서 유지할 적 수
const LOAD_ATTACKS = WEAPONS.filter(({ isLoadTest }) => isLoadTest).map(({ id }) => id);
const LOAD_OTHERS = [FROST, ICE, THORN, HASTE, SANDS, WHET]; // 부하 시험에서 무기와 함께 최대 레벨로 갖추는 것

// 주인공
const HERO_SPEED = 66;
const HERO_ACCEL = 14;            // 목표 속도에 다가가는 빠르기(1/초)
const HERO_TURN = 13;             // 몸을 돌리는 빠르기(1/초)
const SLIME_DAMAGE = 9;           // 심술 버섯에 닿아도 같다
const HURT_TIME = 0.55;           // 맞은 뒤 무적 시간
const DODGE_TIME = 1;             // 요정의 날개로 피한 뒤 무적 시간
const SAFE_TIME = 0.4;            // 카드를 고르거나 보스를 쓰러뜨린 뒤 무적 시간

// 적
const FLASH_TIME = 0.1;
const ENEMY_EXP = 1;              // 쓰러진 적이 남기는 별 조각의 값. 바위 골렘만 더 많다(stones.js)
const KNOCKBACK_DECAY = 9;
const HERO_OVERLAP = 0.85;        // 주인공과는 이만큼까지 겹칠 수 있다. 맞닿아야 피해가 들어가기 때문
const SPAWN_MARGIN = 16;          // 화면 밖으로 이만큼 떨어져 나온다
const LEAVE_SPREAD = 2.5;         // 옮겨지는 방향이 흩어지는 정도(라디안). 작으면 달아나는 앞쪽에만 몰려 다시 둘러싸인다

const MAX_EVENTS = 96;
const MAX_COMMON_EVENTS = 80;     // 흔한 타격·처치 알림은 여기까지만 담아 중요한 알림의 자리를 남긴다

// 시련의 결과를 화면에 알릴 사건으로 바꾸는 표
const TRIAL_EVENTS = {
  [TRIAL_APPEARED]: EVENT_TRIAL_APPEAR,
  [TRIAL_STARTED]: EVENT_TRIAL_START,
  [TRIAL_CLEARED]: EVENT_TRIAL_CLEAR,
  [TRIAL_FAILED]: EVENT_TRIAL_FAIL,
  [TRIAL_EXPIRED]: EVENT_TRIAL_EXPIRE
};

const NOTHING = [];

export class World {
  /** random은 0 이상 1 미만을 주는 함수. 시험할 때 고정 난수를 넣을 수 있다 */
  constructor(random = Math.random) {
    this.random = random;

    const n = MAX_ENEMIES;
    this.enemyCount = 0;
    this.ex = new Float32Array(n);
    this.ey = new Float32Array(n);
    this.epx = new Float32Array(n);  // 직전 위치
    this.epy = new Float32Array(n);
    this.evx = new Float32Array(n);  // 밀려나는 속도
    this.evy = new Float32Array(n);
    this.eAngle = new Float32Array(n);
    this.eHop = new Float32Array(n); // 뛰기 진행도 0~1. 박쥐는 날갯짓, 바위 골렘은 두 걸음의 진행도
    this.eSpeed = new Float32Array(n);
    this.eFlash = new Float32Array(n);
    this.eHp = new Float32Array(n);
    this.eId = new Int32Array(n);    // 고유 번호. 1부터 시작한다
    this.eKind = new Uint8Array(n);
    this.eRadius = new Float32Array(n);
    this.eOffX = new Float32Array(n); // 박쥐가 무리 안에서 차지하는 자리
    this.eOffY = new Float32Array(n);
    this.enemyFields = [
      this.ex, this.ey, this.epx, this.epy, this.evx, this.evy,
      this.eAngle, this.eHop, this.eSpeed, this.eFlash, this.eHp, this.eId,
      this.eKind, this.eRadius, this.eOffX, this.eOffY
    ];
    this.memories = [];           // 무기마다 적에 대해 기억하는 값. enemyMemory()로 더한다

    this.eventCount = 0;
    this.eventType = new Uint8Array(MAX_EVENTS);
    this.eventX = new Float32Array(MAX_EVENTS);
    this.eventY = new Float32Array(MAX_EVENTS);
    this.eventKind = new Uint8Array(MAX_EVENTS); // 타격과 처치에서 맞은 적의 종류

    this.grid = new Grid(this, n);
    this.near = this.grid.near;   // collect()가 찾은 적의 번호

    this.decor = new Decor(this);
    this.waves = new Waves();
    this.trials = new Trials();
    this.growth = new Growth();
    this.defense = new Defense(this.growth);
    this.tree = new CourageTree(this);
    this.powers = new CouragePowers(this);
    this.wards = new Wards(this);
    this.ultimates = new Ultimates(this);
    this.merchant = new Merchant(this);
    this.pets = new Pets(this);
    this.weapons = new Weapons(this);
    this.stars = new Stars();
    this.crowd = new Crowd(this);
    this.bats = new Bats(this);
    this.stones = new Stones(this);
    this.shrooms = new Shrooms(this);
    this.bosses = new Bosses(this);
    this.chests = new Chests(this);

    this.halfW = 100;
    this.halfH = 180;
    this.halfDown = 180;
    this.inputX = 0;
    this.inputY = 0;
    this.reset();
  }

  /** loadTarget이 0보다 크면 그 수의 적을 바로 채워 유지하는 부하 시험 */
  reset(loadTarget = 0) {
    this.loadTarget = Math.min(loadTarget, MAX_ENEMIES);
    this.time = 0;
    this.kills = 0;
    this.isOver = false;
    this.enemyCount = 0;
    this.eventCount = 0;
    this.nextId = 1;
    this.x = 0;
    this.y = 0;
    this.px = 0;
    this.py = 0;
    this.vx = 0;
    this.vy = 0;
    this.angle = Math.PI / 2; // 화면 앞쪽을 보고 시작한다
    this.prevAngle = this.angle;
    this.walked = 0;          // 걸은 거리. 걷는 장면을 고를 때 쓴다
    this.hurt = 0;            // 남은 무적 시간
    this.isDodged = false;    // 지금의 무적 시간이 요정의 날개로 피해서 얻은 것인지
    this.hurtDamage = 0;      // 무적 시간을 준 공격의 피해. 더 아픈 내려찍기에는 넘치는 만큼 맞는다
    this.power = 1;           // 이번 진행에 모든 무기에 곱하는 공격력
    this.basePower = 1;       // 바람 칼날과 가시처럼 무기가 아닌 것에 곱하는 공격력
    this.waves.reset(!this.loadTarget);
    this.growth.reset(!this.loadTarget);
    if (this.loadTarget) {
      [...LOAD_ATTACKS, ...LOAD_OTHERS].forEach((id) => { this.growth.levels[id] = MAX_LEVEL; });
      LOAD_ATTACKS.filter((id) => EVOLUTIONS[id]).forEach((id) => this.growth.evolved.add(id));
    }
    this.trials.reset(!this.loadTarget);
    this.tree.reset();
    if (this.loadTarget) this.tree.steps.fill(STEP_COUNT);
    this.powers.reset();
    this.defense.reset();
    this.wards.reset();
    this.ultimates.reset();
    this.merchant.reset();
    this.pets.reset();
    this.weapons.reset();
    this.stars.reset();
    this.crowd.reset();
    this.bats.reset();
    this.stones.reset();
    this.shrooms.reset();
    this.bosses.reset();
    this.chests.reset();
    this.decor.reset();
    if (this.loadTarget) this.crowd.fill();
  }

  /** 부하 시험에서는 맞지 않는다. 별의 축복은 ultimates.isBlessed로 따로 본다 */
  get isInvincible() {
    return this.loadTarget > 0;
  }

  /**
   * 화면에 보이는 바닥의 절반 크기. 적이 나오는 자리와 장식의 범위가 된다.
   * 주인공이 한가운데보다 조금 아래에 서므로 아래쪽으로 보이는 거리(halfDown)는 더 짧다.
   */
  setView(halfW, halfH, halfDown = halfH) {
    this.halfDown = halfDown;
    if (halfW === this.halfW && halfH === this.halfH) return;
    this.halfW = halfW;
    this.halfH = halfH;
    this.decor.rebuild();
  }

  /** 이동 입력. 길이가 1을 넘으면 1로 줄이므로 대각선도 같은 속도가 된다 */
  setInput(x, y) {
    const d = Math.hypot(x, y);
    const k = d > 1 ? 1 / d : 1;
    this.inputX = x * k;
    this.inputY = y * k;
  }

  emit(type, x, y, kind = SLIME) {
    if (this.eventCount >= (type <= EVENT_KILL ? MAX_COMMON_EVENTS : MAX_EVENTS)) return;
    const i = this.eventCount++;
    this.eventType[i] = type;
    this.eventX[i] = x;
    this.eventY[i] = y;
    this.eventKind[i] = kind;
  }

  clearEvents() {
    this.eventCount = 0;
  }

  /** TICK만큼 진행한다 */
  step() {
    if (this.isOver) return;
    this.time += TICK;
    if (this.waves.step(TICK, this.time)) this.beginWave();
    this.merchant.step(TICK);     // 상인이 준 용기를 바로 나무에서 쓸 수 있게 먼저 부른다
    this.tree.step(TICK);
    this.moveHero();
    this.powers.stepHero(TICK);
    this.decor.refresh();
    this.updateTrials();
    this.bats.step(TICK);
    this.crowd.step(TICK);
    this.moveEnemies();
    this.ultimates.step(TICK);
    this.grid.build();
    this.grid.separate();
    this.bosses.pushCrowd();
    this.grid.blockByDecor();
    this.basePower = this.trials.attackFactor * this.growth.power * this.powers.power;
    this.power = this.trials.attackFactor * this.growth.weaponPower * this.powers.power;
    this.touchHero();
    if (this.isOver) return;
    this.weapons.step(TICK);
    this.powers.stepBlades(TICK);
    this.wards.step(TICK);
    this.pets.step(TICK);
    this.shrooms.step(TICK);
    this.sweepDead();
    if (this.isOver) return;      // 버섯이 터져 쓰러졌다
    if (this.defense.step(TICK) > 0) this.emit(EVENT_HEAL, this.x, this.y);
    this.chests.step(TICK);
    const exp = this.stars.step(TICK, this.x, this.y, this.growth.pullFactor);
    if (this.growth.addExp(exp)) this.emit(EVENT_LEVEL_UP, this.x, this.y);
  }

  /** 앞의 웨이브를 버텼다. 큰 별의 레벨은 바로 오르고, 카드는 별이 다 내려온 뒤에 고른다 */
  beginWave() {
    if (this.growth.gainBigStar()) this.waves.starLeft = STAR_FALL_TIME;
    this.emit(EVENT_WAVE, this.x, this.y);
    if (this.waves.isNightEnd) this.bosses.come();
    if (this.waves.wave % WAVES_PER_NIGHT !== 1) return;
    this.merchant.plan();         // 밤 하나를 넘겼다
    this.tree.plan();
  }

  /* ────────────── 레벨업 ────────────── */

  /** 지금 골라야 할 레벨업이 있는지. 카드를 미루는 동안에는 거짓이다 */
  get isCardReady() {
    return !this.isOver && this.growth.pending > 0 && !this.waves.isHolding;
  }

  /** 골라야 할 레벨업이 있으면 카드를 뽑고 true */
  openCards() {
    if (!this.isCardReady) return false;
    if (!this.growth.cards.length) this.growth.draft(this.random);
    return true;
  }

  /** 화면이 시간을 멈추고 무언가를 고르게 해야 하는지 */
  get isChoiceReady() {
    return this.isEvolveReady || this.isCardReady || this.isPetReady || this.isShopReady || this.isTreeReady;
  }

  /** 알이 깨어나 펫을 골라야 하는지. 진화와 카드를 모두 고른 뒤이며, 카드를 미루는 동안에는 함께 미룬다 */
  get isPetReady() {
    return !this.isOver && !this.isEvolveReady && !this.growth.pending && this.pets.choices.length > 0;
  }

  /** pets.choices의 index번과 친구가 된다. 고를 수 없으면 false */
  takePet(index) {
    if (!this.isPetReady || !this.pets.take(index)) return false;
    this.protectHero();
    return true;
  }

  /** 별 상인이 와서 상점을 열어야 하는지. 진화, 카드, 펫을 모두 고른 뒤다 */
  get isShopReady() {
    return !this.isOver && !this.isEvolveReady && !this.isPetReady && this.merchant.isReady;
  }

  /** 상점에서 필살기 하나를 산다. 화면은 closeShop()을 부를 때까지 열려 있다 */
  buyUltimate(id) {
    return this.isShopReady && this.merchant.sell(id);
  }

  closeShop() {
    if (!this.isShopReady) return;
    this.merchant.leave();
    this.protectHero();
  }

  /** slot번 칸의 필살기를 쓴다. 무언가를 고르는 중이거나 끝난 판이면 false */
  useUltimate(slot) {
    return !this.isOver && !this.isChoiceReady && this.ultimates.use(slot);
  }

  /** 밤을 넘겨 용기의 나무를 열어야 하는지. 상점까지 닫은 뒤다 */
  get isTreeReady() {
    return !this.isOver && !this.isEvolveReady && !this.isPetReady && !this.isShopReady && this.tree.isReady;
  }

  /** 용기의 나무에서 한 가지의 다음 단계를 찍는다. 화면은 closeTree()를 부를 때까지 열려 있다 */
  pickBranch(branch) {
    return !this.isOver && this.tree.isDue && this.tree.pick(branch);
  }

  closeTree() {
    this.tree.close();
    this.protectHero();
  }

  /** 보물 상자를 열어 진화할 무기를 골라야 하는지. 카드와 달리 미루지 않고, 카드가 밀려 있어도 먼저 고른다 */
  get isEvolveReady() {
    return !this.isOver && this.growth.evolutions > 0;
  }

  /** 고른 무기를 진화시킨다. 알림과 불꽃은 화면이 다시 움직일 때 나온다 */
  evolve(id) {
    if (!this.isEvolveReady || !this.growth.evolve(id)) return false;
    this.protectHero();
    this.emit(EVENT_EVOLVE, this.x, this.y, id);
    return true;
  }

  rerollCards() {
    return this.growth.reroll(this.random);
  }

  takeCard(index) {
    const id = this.growth.choose(index);
    if (id < 0) return false;
    this.defense.gain(id);
    this.wards.gain(id);
    this.ultimates.gain(id);
    if (!this.growth.pending) this.waves.isDealt = true;
    this.protectHero();
    return true;
  }

  /** 잠깐 동안 아무 피해도 받지 않게 한다 */
  protectHero() {
    this.hurt = Math.max(this.hurt, SAFE_TIME);
    this.hurtDamage = Infinity;
    this.isDodged = false;
  }

  /* ────────────── 주인공 ────────────── */

  updateTrials() {
    // 끝난 원의 자리를 알리려면 진행하기 전에 기억해 두어야 한다
    const { trials } = this;
    const from = Math.max(0, trials.active);
    const result = trials.step(TICK, this);
    if (!result) return;
    const at = trials.active >= 0 ? trials.active : from;
    this.emit(TRIAL_EVENTS[result], trials.x[at], trials.y[at]);
  }

  moveHero() {
    this.px = this.x;
    this.py = this.y;
    this.prevAngle = this.angle;
    const k = 1 - Math.exp(-HERO_ACCEL * TICK);
    const speed = HERO_SPEED * this.trials.speedFactor * this.powers.speedFactor;
    this.vx += (this.inputX * speed - this.vx) * k;
    this.vy += (this.inputY * speed - this.vy) * k;
    if (!this.inputX && !this.inputY && Math.hypot(this.vx, this.vy) < 1) {
      this.vx = 0;
      this.vy = 0;
    }
    this.x += this.vx * TICK;
    this.y += this.vy * TICK;

    const { decor } = this;
    for (let i = 0; i < decor.count; i++) {
      if (!decor.radius[i]) continue;
      const dx = this.x - decor.x[i];
      const dy = this.y - decor.y[i];
      const min = decor.radius[i] + HERO_RADIUS;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2);
      this.x = decor.x[i] + (d ? dx / d : 1) * min;
      this.y = decor.y[i] + (d ? dy / d : 0) * min;
    }

    this.walked += Math.hypot(this.x - this.px, this.y - this.py);
    if (this.inputX || this.inputY) {
      const gap = angleGap(this.angle, Math.atan2(this.inputY, this.inputX));
      this.angle += gap * (1 - Math.exp(-HERO_TURN * TICK));
    }
    this.hurt = Math.max(0, this.hurt - TICK);
  }

  touchHero() {
    const { powers, wards, ultimates } = this;
    const { isWatching } = powers;
    const { isBlessed } = ultimates;
    let damage = 0;               // 한꺼번에 닿으면 가장 아픈 하나만 받는다
    for (let i = 0; i < this.enemyCount; i++) {
      const reach = HERO_RADIUS + this.eRadius[i];
      const dx = this.ex[i] - this.x;
      const dy = this.ey[i] - this.y;
      const d2 = dx * dx + dy * dy;
      if (isWatching && !this.bosses.isAirborne(i)) powers.watch(i, d2, reach);
      if (d2 >= reach * reach || this.bosses.isAirborne(i)) continue;
      const d = Math.sqrt(d2);
      const nx = d ? dx / d : 1;
      const ny = d ? dy / d : 0;
      wards.prick(i, nx, ny);     // 가시에 찔려 쓰러진 적은 아프게 하지 못한다
      if (isBlessed) ultimates.smite(i, nx, ny);
      if (this.eHp[i] > 0 && !wards.isStill(i)) {
        damage = Math.max(damage, this.contactDamage(this.eKind[i]) * this.weapons.guard(nx, ny));
      }
      if (!isCrowd(this.eKind[i])) continue; // 박쥐는 지나가고, 보스는 밀리지 않는다
      const keep = reach * HERO_OVERLAP;
      if (d < keep) {
        // 바위 골렘은 천천히만 비킨다. 주인공을 막지는 않으므로 끼이지 않고 지나갈 수 있다
        const to = this.eKind[i] === STONE ? Math.min(keep, d + STONE_YIELD * TICK) : keep;
        this.ex[i] = this.x + nx * to;
        this.ey[i] = this.y + ny * to;
      }
    }
    if (damage) this.hitHero(damage);
  }

  /** 주인공이 맞는다. isHeavy면 무적 시간이라도 앞서 맞은 것보다 아픈 만큼은 받는다 */
  hitHero(damage, isHeavy = false) {
    if (this.isInvincible || this.ultimates.isBlessed) return;
    if (this.hurt > 0 && !(isHeavy && damage > this.hurtDamage)) return;
    const { defense } = this;
    if (defense.dodge && this.random() < defense.dodge) {
      this.hurt = Math.max(this.hurt, DODGE_TIME);
      this.hurtDamage = damage;
      this.isDodged = true;
      this.emit(EVENT_DODGE, this.x, this.y);
      return;
    }
    const hadShield = defense.shield > 0;
    const lost = defense.take((damage - (this.hurt > 0 ? this.hurtDamage : 0)) * this.trials.damageFactor);
    this.hurt = HURT_TIME;
    this.hurtDamage = damage;
    this.isDodged = false;
    if (hadShield) this.emit(defense.shield > 0 ? EVENT_SHIELD_HIT : EVENT_SHIELD_BREAK, this.x, this.y);
    if (hadShield && defense.shield <= 0) this.weapons.breakShield();
    if (lost > 0) this.emit(EVENT_HURT, this.x, this.y);
    if (defense.hp <= 0) this.isOver = true;
  }

  /* ────────────── 적 ────────────── */

  contactDamage(kind = SLIME) {
    let damage = SLIME_DAMAGE;
    if (kind === BAT) damage = BAT_DAMAGE;
    else if (kind === STONE) damage = STONE_DAMAGE;
    else if (isBoss(kind)) damage = this.bosses.contactDamage(kind);
    return damage * damageFactor(this.waves.wave);
  }

  /** 적마다 값 하나를 기억할 배열을 만든다. 새 적은 initial에서 시작하고, 적의 번호가 바뀌면 함께 옮겨진다 */
  enemyMemory(Type, initial) {
    const values = new Type(MAX_ENEMIES);
    this.memories.push({ values, initial });
    this.enemyFields.push(values);
    return values;
  }

  /** 새 적의 자리를 만들어 번호를 돌려준다. 위치는 putEnemy()로 정한다 */
  initEnemy(kind, radius, hp, speed) {
    const i = this.enemyCount++;
    this.eKind[i] = kind;
    this.eRadius[i] = radius;
    this.eOffX[i] = 0;
    this.eOffY[i] = 0;
    this.evx[i] = 0;
    this.evy[i] = 0;
    this.eHop[i] = this.random();
    this.eSpeed[i] = speed;
    this.eFlash[i] = 0;
    this.eHp[i] = hp;
    this.eId[i] = this.nextId++;
    this.memories.forEach(({ values, initial }) => { values[i] = initial; });
    return i;
  }

  /** 화면을 둘러싼 네모 위에서, 주인공으로부터 angle 방향인 자리에 둔다 */
  placeOnEdge(i, angle, margin = this.ultimates.isScaring ? this.ultimates.restMargin : SPAWN_MARGIN) {
    const w = this.halfW + margin;
    const h = this.halfH + margin;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = Math.min(w / Math.max(1e-6, Math.abs(c)), h / Math.max(1e-6, Math.abs(s)));
    this.putEnemy(i, this.x + c * k, this.y + s * k);
  }

  putEnemy(i, x, y) {
    this.ex[i] = x;
    this.ey[i] = y;
    this.epx[i] = x;
    this.epy[i] = y;
    this.eAngle[i] = Math.atan2(this.y - y, this.x - x);
  }

  removeEnemy(i) {
    const kind = this.eKind[i];
    if (kind === BAT) this.bats.count--;
    else if (kind === STONE) this.stones.count--;
    else if (kind === SHROOM) this.shrooms.count--;
    else if (isBoss(kind)) this.bosses.release(i);
    const last = --this.enemyCount;
    if (i === last) return;
    if (isBoss(this.eKind[last])) this.bosses.reindex(last, i);
    for (let f = 0; f < this.enemyFields.length; f++) this.enemyFields[f][i] = this.enemyFields[f][last];
  }

  moveEnemies() {
    const decay = Math.exp(-KNOCKBACK_DECAY * TICK);
    const limitX = this.halfW + LEAVE_MARGIN;
    const limitY = this.halfH + LEAVE_MARGIN;
    for (let i = this.enemyCount - 1; i >= 0; i--) {
      const dx = this.x - this.ex[i];
      const dy = this.y - this.ey[i];
      const kind = this.eKind[i];
      if (isCrowd(kind) && (Math.abs(dx) > limitX || Math.abs(dy) > limitY)) {
        // 뒤처진 적은 반대편 화면 밖으로 넓게 흩어 옮긴다. 달아나면 잠깐이라도 트인 길이 생긴다
        this.placeOnEdge(i, Math.atan2(dy, dx) + (this.random() - 0.5) * LEAVE_SPREAD);
        continue;
      }
      this.epx[i] = this.ex[i];
      this.epy[i] = this.ey[i];

      const slow = isCrowd(kind) && this.ultimates.isResting(i) ? 1 : this.slowOf(i);
      if (this.wards.isStill(i)) {
        this.ex[i] += this.evx[i] * TICK; // 얼어 있어도 맞으면 밀려난다
        this.ey[i] += this.evy[i] * TICK;
      } else if (isBoss(kind)) {
        this.bosses.move(i, TICK, slow);
      } else if (kind === BAT) {
        if (!this.bats.move(i, TICK, slow)) {
          this.removeEnemy(i);
          continue;
        }
      } else if (kind === STONE) {
        this.stones.walk(i, TICK, slow);
      } else if (kind === SHROOM) {
        this.shrooms.walk(i, TICK, slow);
      } else {
        this.crowd.hop(i, this.headingOf(i), slow, TICK);
      }
      this.evx[i] *= decay;
      this.evy[i] *= decay;
      if (this.eFlash[i] > 0) this.eFlash[i] -= TICK;
    }
  }

  /** i번 적이 걸어갈 방향. 포효에 겁먹은 동안에는 주인공에게서 달아난다 */
  headingOf(i) {
    const toHero = Math.atan2(this.y - this.ey[i], this.x - this.ex[i]);
    return this.ultimates.isScaring ? toHero + Math.PI : toHero;
  }

  /** 모든 무기에 곱하는 공격 속도 */
  get attackSpeed() {
    return (this.growth.attackSpeed + this.powers.attackSpeed) * this.ultimates.attackSpeed;
  }

  /** i번 적이 느려지는 비율. 여럿이 겹치면 가장 큰 것만 듣는다 */
  slowOf(i) {
    return Math.max(
      this.isChilled(i) ? this.defense.frostSlow : 0, this.powers.slowOf(i), this.wards.slowOf(i), this.weapons.slowOf(i)
    );
  }

  /** 느려졌거나 얼어 있는지 */
  isSlowed(i) {
    return this.slowOf(i) > 0 || this.wards.isFrozen(i);
  }

  /** 서리 결계 안에 있는지. 시련의 원처럼 발밑을 보되, 보스는 큰 몸이 걸치기만 해도 안에 있는 것이다 */
  isChilled(i) {
    const { frostRadius } = this.defense;
    if (!frostRadius) return false;
    const reach = isBoss(this.eKind[i]) ? frostRadius + BOSS_RADIUS : frostRadius;
    return (this.ex[i] - this.x) ** 2 + (this.ey[i] - this.y) ** 2 < reach * reach;
  }

  /* ────────────── 무기가 쓰는 도구 ────────────── */

  /** (x, y)에서 radius 안에 몸통이 걸친 적을 near에 담고 그 수를 돌려준다 */
  collect(x, y, radius) {
    return this.grid.collect(x, y, radius);
  }

  /** i번 적이 화면 안에 있는지 */
  isInView(i) {
    const dy = this.ey[i] - this.y;
    return Math.abs(this.ex[i] - this.x) < this.halfW && dy > -this.halfH && dy < this.halfDown;
  }

  /** (x, y)에서 가장 가까운 살아 있는 적. 화면 밖의 적과 고유 번호가 excepts에 든 적은 뺀다. 없으면 -1 */
  findNearest(x, y, range, excepts = NOTHING) {
    let best = -1;
    let bestD2 = range * range;
    for (let i = 0; i < this.enemyCount; i++) {
      if (this.eHp[i] <= 0 || this.bosses.isAirborne(i)) continue;
      if (Math.abs(this.ex[i] - this.x) > this.halfW || Math.abs(this.ey[i] - this.y) > this.halfH) continue;
      const dx = this.ex[i] - x;
      const dy = this.ey[i] - y;
      let d2 = dx * dx + dy * dy;
      // 보스는 몸이 큰 만큼 가깝게 친다
      if (isBoss(this.eKind[i])) d2 = Math.max(0, Math.sqrt(d2) - BOSS_RADIUS + SLIME_RADIUS) ** 2;
      if (d2 >= bestD2 || excepts.includes(this.eId[i])) continue;
      bestD2 = d2;
      best = i;
    }
    return best;
  }

  /** 고유 번호로 살아 있는 적을 찾는다. 없거나 맞힐 수 없으면 -1 */
  findById(id) {
    for (let i = 0; i < this.enemyCount; i++) {
      if (this.eId[i] === id) return this.eHp[i] > 0 && !this.bosses.isAirborne(i) ? i : -1;
    }
    return -1;
  }

  /**
   * 적 하나를 때리고 (nx, ny) 방향으로 밀어낸다. weapon은 무기의 번호이고, 무기가 아니면 NO_WEAPON이다.
   * 번호가 어긋나지 않게 치우는 것은 sweepDead()에 맡긴다.
   */
  strike(i, damage, nx, ny, push, weapon) {
    const wasAlive = this.eHp[i] > 0;
    const power = (weapon === NO_WEAPON ? this.basePower : this.power) * this.powers.damageFactor(i);
    this.wound(i, damage * power * (isBoss(this.eKind[i]) ? this.bosses.takenFactor(weapon) : 1), nx, ny, push);
    if (wasAlive && this.eHp[i] <= 0) this.powers.fell(weapon);
  }

  /** 주인공의 공격력과 상관없이 damage만큼 그대로 다치게 한다. 심술 버섯이 터질 때는 이것을 바로 쓴다 */
  wound(i, damage, nx, ny, push) {
    const isBig = isBoss(this.eKind[i]);
    this.eHp[i] -= damage;
    this.shove(i, nx, ny, push);
    if (isBig) this.bosses.recoil(i, FLASH_TIME);
    else this.eFlash[i] = FLASH_TIME;
    if (this.eHp[i] <= 0) return;
    const side = isBig ? BOSS_RADIUS * 0.8 : 0; // 큰 몸에서는 맞은 쪽 겉에서 파편이 튄다
    this.emit(EVENT_HIT, this.ex[i] - nx * side, this.ey[i] - ny * side, this.eKind[i]);
  }

  /** (nx, ny) 쪽으로 밀려나게 한다. 바위 골렘은 거의 밀리지 않는다 */
  shove(i, nx, ny, push) {
    const power = this.eKind[i] === STONE ? push * STONE_PUSH : push;
    this.evx[i] = nx * power;
    this.evy[i] = ny * power;
  }

  /** 쓰러진 적을 치우고 별 조각을 남긴다. 심술 버섯의 별 조각은 터진 뒤에 나온다 */
  sweepDead() {
    for (let i = this.enemyCount - 1; i >= 0; i--) {
      if (this.eHp[i] > 0) continue;
      const x = this.ex[i];
      const y = this.ey[i];
      const kind = this.eKind[i];
      this.kills++;
      this.powers.countKill();
      this.ultimates.countKill(kind);
      this.emit(EVENT_KILL, x, y, kind);
      if (kind === SHROOM) this.shrooms.swell(x, y, this.eAngle[i]);
      else this.stars.drop(x, y, kind === STONE ? STONE_EXP : ENEMY_EXP, this.x, this.y);
      this.removeEnemy(i);
      if (isBoss(kind)) this.bosses.burst(kind, x, y);
    }
  }
}
