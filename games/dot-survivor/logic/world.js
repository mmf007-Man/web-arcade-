/**
 * 도트 서바이벌 - 규칙 (순수 계산 전용)
 *
 * DOM·타이머·저장소를 쓰지 않는다. 화면은 step()을 TICK 간격으로 부르고, 배열에 담긴 위치를 그대로
 * 그리면 된다. 이전 위치(px, py)도 함께 두어, 화면 주사율이 달라도 사이를 이어 그릴 수 있다.
 *
 * 좌표는 위에서 똑바로 내려다본 바닥 기준이며 단위 1은 모형의 도트 한 칸과 같다. (세로 압축은 화면 몫)
 * 적은 처음에 만든 배열을 계속 재사용하고, 사라진 자리는 마지막 것으로 메운다.
 *
 * 공격은 weapons.js, 체력과 방어는 defense.js, 레벨과 카드는 growth.js, 별 조각은 stars.js,
 * 웨이브와 괴물이 강해지는 정도는 waves.js, 박쥐가 나타나고 나는 법은 bats.js, 보스는 bosses.js,
 * 보물 상자는 chests.js, 무기 진화의 짝과 수치는 evolutions.js, 나무와 바위는 decor.js가 맡는다.
 * 여기 있는 적의 움직임은 슬라임의 것이다.
 */

import {
  HERO_RADIUS, SLIME_RADIUS, BOSS_RADIUS, MAX_ENEMY_RADIUS, SLIME, BAT, TAU, angleGap, isBoss,
  EVENT_HIT, EVENT_KILL, EVENT_HURT, EVENT_SHIELD_HIT, EVENT_SHIELD_BREAK,
  EVENT_TRIAL_APPEAR, EVENT_TRIAL_START, EVENT_TRIAL_CLEAR, EVENT_TRIAL_FAIL, EVENT_TRIAL_EXPIRE,
  EVENT_WAVE, EVENT_LEVEL_UP, EVENT_EVOLVE
} from './constants.js';
import { AXE, FIRE, DAGGER, SHIELD, FROST, HASTE, SANDS, MAX_LEVEL } from './gear.js';
import { Waves, STAR_FALL_TIME, hpFactor, damageFactor } from './waves.js';
import { Growth } from './growth.js';
import { Defense } from './defense.js';
import { Weapons } from './weapons.js';
import { Stars } from './stars.js';
import { Bats, MAX_BATS, BAT_DAMAGE } from './bats.js';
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
const LOAD_GEAR = [AXE, FIRE, DAGGER, SHIELD, FROST, HASTE, SANDS]; // 부하 시험에서 최대 레벨로 갖추는 것
const LOAD_EVOLVED = [AXE, FIRE, DAGGER]; // 그 가운데 진화시키는 것

// 주인공
const HERO_SPEED = 66;
const HERO_ACCEL = 14;            // 목표 속도에 다가가는 빠르기(1/초)
const HERO_TURN = 13;             // 몸을 돌리는 빠르기(1/초)
const SLIME_DAMAGE = 10;
const HURT_TIME = 0.55;           // 맞은 뒤 무적 시간
const SAFE_TIME = 0.4;            // 카드를 고르거나 보스를 쓰러뜨린 뒤 무적 시간

// 슬라임
const SLIME_HP = 20;
const SLIME_SPEED_MIN = 24;
const SLIME_SPEED_MAX = 35;
const SLIME_SPEED_GROWTH = 0.045; // 1초마다 빨라지는 양
const SPEED_FULL_TIME = 600;      // 이 시각까지만 빨라진다. 가장 빠른 슬라임도 주인공보다는 느리다
const SLIME_TURN = 6;
const HOP_RATE = 1.5;             // 1초에 뛰는 횟수
export const HOP_GROUND = 0.32;   // 뛰기 한 번에서 바닥에 붙어 있는 비율. 이때는 나아가지 않는다
const FLASH_TIME = 0.1;
const ENEMY_EXP = 1;              // 쓰러진 적이 남기는 별 조각의 값. 종류와 상관없이 같다
const KNOCKBACK_DECAY = 9;
const PUSH_SHARE = 0.4;           // 겹친 깊이 중 한 번에 양쪽이 각각 물러나는 비율
const HERO_OVERLAP = 0.85;        // 주인공과는 이만큼까지 겹칠 수 있다. 맞닿아야 피해가 들어가기 때문

// 적이 늘어나는 속도
const CROWD_START = 8;
const CROWD_FULL = 200;
const CROWD_FULL_TIME = 150;      // 이 시각에 동시 200마리가 된다
const CROWD_CURVE = 1.35;         // 1보다 크면 처음에 천천히 늘어난다
const SPAWN_RATE_START = 5;       // 1초에 나올 수 있는 최대 수
const SPAWN_RATE_FULL = 30;
const SPAWN_MARGIN = 16;          // 화면 밖으로 이만큼 떨어져 나온다
const LEAVE_MARGIN = 90;          // 화면 밖으로 이보다 멀어지면 반대편으로 옮긴다
const LOAD_CLEAR_RADIUS = 34;     // 부하 시험을 시작할 때 비워 두는 주인공 둘레

const GRID_CELL = MAX_ENEMY_RADIUS * 2;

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

const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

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
    this.eHop = new Float32Array(n); // 뛰기 진행도 0~1. 박쥐는 날갯짓 진행도
    this.eSpeed = new Float32Array(n);
    this.eFlash = new Float32Array(n);
    this.eHp = new Float32Array(n);
    this.eAxeTime = new Float32Array(n); // 도끼에 마지막으로 맞은 시각
    this.eSwing = new Int32Array(n); // 마지막으로 맞은 대검 휘두르기의 번호
    this.eId = new Int32Array(n);    // 고유 번호. 1부터 시작한다
    this.eKind = new Uint8Array(n);
    this.eRadius = new Float32Array(n);
    this.eOffX = new Float32Array(n); // 박쥐가 무리 안에서 차지하는 자리
    this.eOffY = new Float32Array(n);
    this.enemyFields = [
      this.ex, this.ey, this.epx, this.epy, this.evx, this.evy,
      this.eAngle, this.eHop, this.eSpeed, this.eFlash, this.eHp, this.eAxeTime, this.eSwing, this.eId,
      this.eKind, this.eRadius, this.eOffX, this.eOffY
    ];

    this.eventCount = 0;
    this.eventType = new Uint8Array(MAX_EVENTS);
    this.eventX = new Float32Array(MAX_EVENTS);
    this.eventY = new Float32Array(MAX_EVENTS);
    this.eventKind = new Uint8Array(MAX_EVENTS); // 타격과 처치에서 맞은 적의 종류

    // 공간 격자: 칸마다 첫 적, 적마다 같은 칸의 다음 적
    this.gridCols = 0;
    this.gridRows = 0;
    this.gridHead = new Int16Array(0);
    this.gridNext = new Int16Array(n);
    this.gridLeft = 0;
    this.gridTop = 0;

    this.near = new Int16Array(n);   // collect()가 찾은 적의 번호

    this.decor = new Decor(this);
    this.waves = new Waves();
    this.trials = new Trials();
    this.growth = new Growth();
    this.defense = new Defense(this.growth);
    this.weapons = new Weapons(this);
    this.stars = new Stars();
    this.bats = new Bats(this);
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
    this.spawnBudget = 0;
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
    this.hurtDamage = 0;      // 무적 시간을 준 공격의 피해. 더 아픈 내려찍기에는 넘치는 만큼 맞는다
    this.power = 1;           // 이번 진행에 모든 무기에 곱하는 공격력
    this.waves.reset(!this.loadTarget);
    this.growth.reset(!this.loadTarget);
    if (this.loadTarget) {
      LOAD_GEAR.forEach((id) => { this.growth.levels[id] = MAX_LEVEL; });
      LOAD_EVOLVED.forEach((id) => this.growth.evolved.add(id));
    }
    this.defense.reset();
    this.weapons.reset();
    this.stars.reset();
    this.bats.reset();
    this.bosses.reset();
    this.chests.reset();
    this.trials.reset(!this.loadTarget);
    this.decor.reset();
    if (this.loadTarget) this.fillCrowd();
  }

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
    this.moveHero();
    this.decor.refresh();
    this.updateTrials();
    this.spawn();
    this.moveEnemies();
    this.buildGrid();
    this.separateEnemies();
    this.bosses.pushCrowd();
    this.blockByDecor();
    this.touchHero();
    if (this.isOver) return;
    this.power = this.trials.attackFactor * this.growth.power;
    this.weapons.step(TICK);
    this.sweepDead();
    this.defense.step(TICK);
    this.chests.step(TICK);
    if (this.growth.addExp(this.stars.step(TICK, this.x, this.y))) this.emit(EVENT_LEVEL_UP, this.x, this.y);
  }

  /** 앞의 웨이브를 버텼다. 큰 별의 레벨은 바로 오르고, 카드는 별이 다 내려온 뒤에 고른다 */
  beginWave() {
    if (this.growth.gainBigStar()) this.waves.starLeft = STAR_FALL_TIME;
    this.emit(EVENT_WAVE, this.x, this.y);
    if (this.waves.isNightEnd) this.bosses.come();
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
    return this.isEvolveReady || this.isCardReady;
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
    if (!this.growth.pending) this.waves.isDealt = true;
    this.protectHero();
    return true;
  }

  /** 잠깐 동안 아무 피해도 받지 않게 한다 */
  protectHero() {
    this.hurt = Math.max(this.hurt, SAFE_TIME);
    this.hurtDamage = Infinity;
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
    const speed = HERO_SPEED * this.trials.speedFactor;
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
    let damage = 0;               // 한꺼번에 닿으면 가장 아픈 하나만 받는다
    for (let i = 0; i < this.enemyCount; i++) {
      const reach = HERO_RADIUS + this.eRadius[i];
      const dx = this.ex[i] - this.x;
      const dy = this.ey[i] - this.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= reach * reach) continue;
      if (this.bosses.isAirborne(i)) continue;
      damage = Math.max(damage, this.contactDamage(this.eKind[i]));
      if (this.eKind[i] !== SLIME) continue; // 박쥐는 지나가고, 보스는 밀리지 않는다
      const keep = reach * HERO_OVERLAP;
      const d = Math.sqrt(d2);
      if (d < keep) {
        this.ex[i] = this.x + (d ? dx / d : 1) * keep;
        this.ey[i] = this.y + (d ? dy / d : 0) * keep;
      }
    }
    if (damage) this.hitHero(damage);
  }

  /** 주인공이 맞는다. isHeavy면 무적 시간이라도 앞서 맞은 것보다 아픈 만큼은 받는다 */
  hitHero(damage, isHeavy = false) {
    if (this.isInvincible || (this.hurt > 0 && !(isHeavy && damage > this.hurtDamage))) return;
    const { defense } = this;
    const hadShield = defense.shield > 0;
    const lost = defense.take((damage - (this.hurt > 0 ? this.hurtDamage : 0)) * this.trials.damageFactor);
    this.hurt = HURT_TIME;
    this.hurtDamage = damage;
    if (hadShield) this.emit(defense.shield > 0 ? EVENT_SHIELD_HIT : EVENT_SHIELD_BREAK, this.x, this.y);
    if (hadShield && defense.shield <= 0) this.weapons.breakShield();
    if (lost > 0) this.emit(EVENT_HURT, this.x, this.y);
    if (defense.hp <= 0) this.isOver = true;
  }

  /* ────────────── 적 ────────────── */

  /** 지금 나오는 슬라임의 체력 */
  slimeHp() {
    return SLIME_HP * hpFactor(this.waves.wave);
  }

  contactDamage(kind = SLIME) {
    let damage = SLIME_DAMAGE;
    if (kind === BAT) damage = BAT_DAMAGE;
    else if (isBoss(kind)) damage = this.bosses.contactDamage(kind);
    return damage * damageFactor(this.waves.wave);
  }

  /** 지금 있어야 할 슬라임의 수. 박쥐까지 합쳐 정한 수를 넘지 않게 박쥐의 자리를 남겨 둔다 */
  slimeTarget() {
    if (this.loadTarget) return this.loadTarget - this.bats.loadCount;
    const t = Math.min(1, this.time / CROWD_FULL_TIME);
    const crowd = Math.round(CROWD_START + (CROWD_FULL - CROWD_START) * t ** CROWD_CURVE);
    // 보스가 있으면 갈라져 나올 슬라임의 자리도 남겨 둔다
    return Math.min(crowd, CROWD_FULL - MAX_BATS - this.bosses.splitRoom);
  }

  /** 박쥐의 자리를 빼고 더 나올 수 있는 적의 수 */
  room() {
    return Math.max(0, CROWD_FULL - MAX_BATS - (this.enemyCount - this.bats.count));
  }

  /** 보스가 나올 자리가 없을 때 가장 먼 슬라임 하나를 치운다. 처치로 세지 않는다 */
  dropFarthestSlime() {
    let far = -1;
    let farD2 = -1;
    for (let i = 0; i < this.enemyCount; i++) {
      const d2 = (this.ex[i] - this.x) ** 2 + (this.ey[i] - this.y) ** 2;
      if (this.eKind[i] !== SLIME || d2 <= farD2) continue;
      farD2 = d2;
      far = i;
    }
    if (far >= 0) this.removeEnemy(far);
  }

  spawn() {
    this.bats.step(TICK);
    const target = this.slimeTarget() + this.bats.count;
    const t = this.loadTarget ? 1 : Math.min(1, this.time / CROWD_FULL_TIME);
    const rate = SPAWN_RATE_START + (SPAWN_RATE_FULL - SPAWN_RATE_START) * t;
    this.spawnBudget = Math.min(this.spawnBudget + rate * TICK, 4);
    while (this.enemyCount < target && (this.spawnBudget >= 1 || this.loadTarget)) {
      this.spawnBudget = Math.max(0, this.spawnBudget - 1);
      const i = this.addEnemy();
      this.placeOnEdge(i, this.random() * TAU);
    }
  }

  /** 슬라임 하나를 더한다 */
  addEnemy() {
    const speed = SLIME_SPEED_MIN + this.random() * (SLIME_SPEED_MAX - SLIME_SPEED_MIN) +
      Math.min(this.time, SPEED_FULL_TIME) * SLIME_SPEED_GROWTH;
    return this.initEnemy(SLIME, SLIME_RADIUS, this.slimeHp(), speed);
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
    this.eAxeTime[i] = -1;
    this.eSwing[i] = 0;
    this.eId[i] = this.nextId++;
    return i;
  }

  /** 화면을 둘러싼 네모 위에서, 주인공으로부터 angle 방향인 자리에 둔다 */
  placeOnEdge(i, angle, margin = SPAWN_MARGIN) {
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

  /** 부하 시험: 화면 안에 고르게 흩어 바로 채운다 */
  fillCrowd() {
    this.bats.scatter();
    while (this.enemyCount < this.loadTarget) {
      const i = this.addEnemy();
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 20 && Math.hypot(x, y) < LOAD_CLEAR_RADIUS; tries++) {
        x = (this.random() * 2 - 1) * this.halfW;
        y = (this.random() * 2 - 1) * this.halfH;
      }
      this.putEnemy(i, this.x + x, this.y + y);
    }
  }

  removeEnemy(i) {
    if (this.eKind[i] === BAT) this.bats.count--;
    else if (isBoss(this.eKind[i])) this.bosses.release(i);
    const last = --this.enemyCount;
    if (i === last) return;
    if (isBoss(this.eKind[last])) this.bosses.reindex(last, i);
    for (let f = 0; f < this.enemyFields.length; f++) this.enemyFields[f][i] = this.enemyFields[f][last];
  }

  moveEnemies() {
    const turn = 1 - Math.exp(-SLIME_TURN * TICK);
    const decay = Math.exp(-KNOCKBACK_DECAY * TICK);
    const limitX = this.halfW + LEAVE_MARGIN;
    const limitY = this.halfH + LEAVE_MARGIN;
    const { frostSlow } = this.defense;
    for (let i = this.enemyCount - 1; i >= 0; i--) {
      const dx = this.x - this.ex[i];
      const dy = this.y - this.ey[i];
      const kind = this.eKind[i];
      if (kind === SLIME && (Math.abs(dx) > limitX || Math.abs(dy) > limitY)) {
        // 뒤처진 적은 주인공이 가는 쪽, 곧 반대편 화면 밖으로 옮긴다
        this.placeOnEdge(i, Math.atan2(dy, dx) + (this.random() - 0.5) * 0.9);
        continue;
      }
      this.epx[i] = this.ex[i];
      this.epy[i] = this.ey[i];

      const slow = this.isChilled(i) ? frostSlow : 0;
      if (isBoss(kind)) {
        this.bosses.move(i, TICK, slow);
      } else if (kind === BAT) {
        if (!this.bats.move(i, TICK, slow)) {
          this.removeEnemy(i);
          continue;
        }
      } else {
        this.hop(i, Math.atan2(dy, dx), turn, slow);
      }
      this.evx[i] *= decay;
      this.evy[i] *= decay;
      if (this.eFlash[i] > 0) this.eFlash[i] -= TICK;
    }
  }

  /** 서리 결계 안에 있는지. 시련의 원처럼 발밑을 보되, 보스는 큰 몸이 걸치기만 해도 안에 있는 것이다 */
  isChilled(i) {
    const { frostRadius } = this.defense;
    if (!frostRadius) return false;
    const reach = isBoss(this.eKind[i]) ? frostRadius + BOSS_RADIUS : frostRadius;
    return (this.ex[i] - this.x) ** 2 + (this.ey[i] - this.y) ** 2 < reach * reach;
  }

  /** 슬라임 하나를 want 쪽으로 한 걸음 뛰게 한다 */
  hop(i, want, turn, slow) {
    this.eAngle[i] += angleGap(this.eAngle[i], want) * turn;
    let hop = this.eHop[i] + HOP_RATE * TICK;
    if (hop >= 1) hop -= 1;
    this.eHop[i] = hop;
    const speed = hop < HOP_GROUND ? 0 : (this.eSpeed[i] / (1 - HOP_GROUND)) * (1 - slow);
    this.ex[i] += (Math.cos(want) * speed + this.evx[i]) * TICK;
    this.ey[i] += (Math.sin(want) * speed + this.evy[i]) * TICK;
  }

  /* ────────────── 공간 격자 ────────────── */

  cellX(x) {
    return clamp(0, Math.floor((x - this.gridLeft) / GRID_CELL), this.gridCols - 1);
  }

  cellY(y) {
    return clamp(0, Math.floor((y - this.gridTop) / GRID_CELL), this.gridRows - 1);
  }

  buildGrid() {
    const halfW = this.halfW + LEAVE_MARGIN + GRID_CELL;
    const halfH = this.halfH + LEAVE_MARGIN + GRID_CELL;
    this.gridCols = Math.ceil((halfW * 2) / GRID_CELL);
    this.gridRows = Math.ceil((halfH * 2) / GRID_CELL);
    this.gridLeft = this.x - halfW;
    this.gridTop = this.y - halfH;
    const cells = this.gridCols * this.gridRows;
    if (this.gridHead.length < cells) this.gridHead = new Int16Array(cells);
    this.gridHead.fill(-1);
    for (let i = 0; i < this.enemyCount; i++) {
      if (isBoss(this.eKind[i])) continue; // 칸보다 크므로 bosses.js가 따로 살핀다
      const cell = this.cellY(this.ey[i]) * this.gridCols + this.cellX(this.ex[i]);
      this.gridNext[i] = this.gridHead[cell];
      this.gridHead[cell] = i;
    }
  }

  /** 같은 칸과 이웃한 네 칸만 살펴 짝마다 한 번씩 민다. 나머지 네 칸은 이웃 쪽에서 살핀다. 박쥐는 밀지 않는다 */
  separateEnemies() {
    const { gridCols: cols, gridRows: rows, gridHead: head, gridNext: next } = this;
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const cell = cy * cols + cx;
        for (let i = head[cell]; i >= 0; i = next[i]) {
          if (this.eKind[i] === BAT) continue;
          this.pushAgainst(i, next[i]);
          if (cx + 1 < cols) this.pushAgainst(i, head[cell + 1]);
          if (cy + 1 >= rows) continue;
          if (cx > 0) this.pushAgainst(i, head[cell + cols - 1]);
          this.pushAgainst(i, head[cell + cols]);
          if (cx + 1 < cols) this.pushAgainst(i, head[cell + cols + 1]);
        }
      }
    }
  }

  pushAgainst(i, first) {
    const { ex, ey, eRadius, eKind, gridNext: next } = this;
    for (let j = first; j >= 0; j = next[j]) {
      const dx = ex[j] - ex[i];
      const dy = ey[j] - ey[i];
      const d2 = dx * dx + dy * dy;
      const min = eRadius[i] + eRadius[j];
      if (d2 >= min * min || eKind[j] === BAT) continue;
      const d = Math.sqrt(d2);
      const push = (min - d) * PUSH_SHARE;
      // 완전히 겹쳤으면 번호로 정한 방향으로 가른다
      const nx = d > 0.001 ? dx / d : Math.cos(i * 2.4);
      const ny = d > 0.001 ? dy / d : Math.sin(i * 2.4);
      ex[i] -= nx * push;
      ey[i] -= ny * push;
      ex[j] += nx * push;
      ey[j] += ny * push;
    }
  }

  /** 나무·바위 둘레의 칸만 살펴 적을 밀어낸다. 박쥐는 위로 날아 지나간다 */
  blockByDecor() {
    const { decor } = this;
    for (let k = 0; k < decor.count; k++) {
      const r = decor.radius[k];
      if (!r) continue;
      const reach = r + MAX_ENEMY_RADIUS;
      const x = decor.x[k];
      const y = decor.y[k];
      const x1 = this.cellX(x + reach);
      const y1 = this.cellY(y + reach);
      for (let cy = this.cellY(y - reach); cy <= y1; cy++) {
        for (let cx = this.cellX(x - reach); cx <= x1; cx++) {
          for (let i = this.gridHead[cy * this.gridCols + cx]; i >= 0; i = this.gridNext[i]) {
            const dx = this.ex[i] - x;
            const dy = this.ey[i] - y;
            const d2 = dx * dx + dy * dy;
            const min = r + this.eRadius[i];
            if (d2 >= min * min || this.eKind[i] === BAT) continue;
            const d = Math.sqrt(d2);
            const nx = d ? dx / d : 1;
            const ny = d ? dy / d : 0;
            // 정면으로 부딪쳐 멈춰 서지 않도록 옆으로도 조금 흘린다
            const slide = (this.eId[i] % 2 ? 1 : -1) * 0.25;
            this.ex[i] = x + nx * min - ny * slide;
            this.ey[i] = y + ny * min + nx * slide;
          }
        }
      }
    }
  }

  /* ────────────── 무기가 쓰는 도구 ────────────── */

  /** (x, y)에서 radius 안에 몸통이 걸친 적을 near에 담고 그 수를 돌려준다 */
  collect(x, y, radius) {
    const reach = radius + MAX_ENEMY_RADIUS;
    const x1 = this.cellX(x + reach);
    const y1 = this.cellY(y + reach);
    let count = 0;
    for (let cy = this.cellY(y - reach); cy <= y1; cy++) {
      for (let cx = this.cellX(x - reach); cx <= x1; cx++) {
        for (let i = this.gridHead[cy * this.gridCols + cx]; i >= 0; i = this.gridNext[i]) {
          if (this.eHp[i] <= 0) continue;
          const dx = this.ex[i] - x;
          const dy = this.ey[i] - y;
          const touch = radius + this.eRadius[i];
          if (dx * dx + dy * dy < touch * touch) this.near[count++] = i;
        }
      }
    }
    return this.bosses.collect(x, y, radius, count);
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

  /** 적 하나를 때리고 (nx, ny) 방향으로 밀어낸다. 번호가 어긋나지 않게 치우는 것은 sweepDead()에 맡긴다 */
  strike(i, damage, nx, ny, push, weapon) {
    const isBig = isBoss(this.eKind[i]);
    this.eHp[i] -= damage * this.power * (isBig ? this.bosses.takenFactor(i, weapon) : 1);
    this.evx[i] = nx * push;
    this.evy[i] = ny * push;
    if (isBig) this.bosses.recoil(i, FLASH_TIME);
    else this.eFlash[i] = FLASH_TIME;
    if (this.eHp[i] <= 0) return;
    const side = isBig ? BOSS_RADIUS * 0.8 : 0; // 큰 몸에서는 맞은 쪽 겉에서 파편이 튄다
    this.emit(EVENT_HIT, this.ex[i] - nx * side, this.ey[i] - ny * side, this.eKind[i]);
  }

  sweepDead() {
    for (let i = this.enemyCount - 1; i >= 0; i--) {
      if (this.eHp[i] > 0) continue;
      const x = this.ex[i];
      const y = this.ey[i];
      const kind = this.eKind[i];
      this.kills++;
      this.emit(EVENT_KILL, x, y, kind);
      this.stars.drop(x, y, ENEMY_EXP, this.x, this.y);
      this.removeEnemy(i);
      if (isBoss(kind)) this.bosses.burst(kind, x, y);
    }
  }
}
