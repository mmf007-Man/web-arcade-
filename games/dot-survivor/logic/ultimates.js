/**
 * 도트 서바이벌 - 별가루와 필살기 (순수 계산 전용)
 *
 * 괴물을 쓰러뜨리면 별가루가 바로 쌓이고, 별 상인(logic/merchant.js)에게서 필살기를 산다. 둘까지 지니고, 쓰면 사라진다.
 *   - 용의 포효: 파동이 퍼지며 적을 화면 밖으로 밀고 나간다. 다치지 않으므로 처치 수·별 조각·별가루는 그대로다.
 *     무리   화면 밖까지 밀려나고, 겁먹은 동안에는 다가오지 않는다. 언 적도 언 채로 밀려난다.
 *     새 적  겁먹은 동안에 나온 적은 더 먼 곳에 나와 함께 기다린다.
 *     박쥐   바깥으로 돌아 날아가 버린다. 예고 중이던 무리는 오지 않고, 다음 무리도 겁먹은 동안만큼 늦게 온다.
 *     보스   조금만 밀린다. 겨누는 중에는 예고한 자리와 어긋나지 않게 버티고, 떠 있으면 파동이 밑으로 지나간다.
 *     버섯   이미 부푼 것은 제자리에서 그대로 터진다.
 *   - 바람의 노래: 모든 무기의 공격 속도에 곱한다.
 *   - 별의 축복: 아무 피해도 받지 않고, 몸에 닿은 적이 다친다. 용사의 공격력과는 상관없다.
 */

import {
  HERO_RADIUS, SLIME, BAT, KING, GOLEM, STONE, SHROOM, PHASE_WALK, PHASE_LAND, EVENT_ULTIMATE, EVENT_SMITE,
  isBoss, isCrowd
} from './constants.js';
import { ROAR, SONG, BLESSING, DUST } from './ids.js';
import { EXTRA_DUST } from './supports.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_HELD = 2;
const PRICES = { [ROAR]: 500, [SONG]: 900, [BLESSING]: 1200 };
const PRICE_UP = 0.5;             // 같은 것을 살 때마다 처음 값의 이만큼씩 오른다
// 쓰러뜨렸을 때 얻는 별가루
const DUST_OF = { [SLIME]: 1, [BAT]: 2, [SHROOM]: 3, [STONE]: 5, [KING]: 100, [GOLEM]: 100 };
const REUSE_LEFT = 1;             // 같은 것이 이보다 오래 남아 있으면 또 쓰지 못한다. 잇달아 눌러 버리는 일을 막는다

// 용의 포효
export const ROAR_TIME = 0.8;     // 파동이 화면 끝까지 퍼지는 시간
const ROAR_START = 36;            // 파동이 시작하는 크기. 첫 순간에 몸에 닿아 있던 적부터 떨어진다
const ROAR_FEAR = 1.6;            // 파동이 다 퍼진 뒤에도 다가오지 않는 시간
const ROAR_REST = 45;             // 화면 밖으로 이만큼 밀려난다. 뒤처진 적으로 보는 거리(grid.js의 90)보다 짧아야 한다
const ROAR_SPREAD = 8;            // 적마다 이 간격으로 어긋나게 두어, 한 줄로 뭉치지 않게 한다
const ROAR_ROWS = 4;
const ROAR_SPEED = 900;          // 적이 밀려나는 가장 빠른 속도. 파동보다 빨라야 한다
const ROAR_BOSS_PUSH = 45;
const ROAR_BOSS_RATE = 7;         // 보스가 밀려나는 빠르기(1/초)

// 바람의 노래
export const SONG_TIME = 8;
const SONG_SPEED = 2;

// 별의 축복
export const BLESSING_TIME = 5;
export const BLESSING_WARN = 1;   // 끝나기 전 이만큼은 깜빡여 알린다
const SMITE_REHIT = 0.5;          // 같은 적이 다시 다치기까지
const SMITE_STONE = 2;            // 바위 골렘이 받는 피해. 같은 웨이브의 슬라임 체력이 1이고 골렘은 5다
const SMITE_BOSS = 0.03;          // 보스는 최대 체력의 이만큼만 받는다
const SMITE_PUSH = 200;

/** 별 상인이 보여 주는 차례 */
export const ULTIMATES = [
  { id: ROAR, name: '용의 포효', text: '적을 모두 화면 밖으로 밀어냄 (보스는 조금만)', price: PRICES[ROAR] },
  { id: SONG, name: '바람의 노래', text: `${SONG_TIME}초 동안 모든 무기의 공격 속도 ${SONG_SPEED}배`, price: PRICES[SONG] },
  { id: BLESSING, name: '별의 축복', text: `${BLESSING_TIME}초 동안 무적, 부딪힌 적이 다침`, price: PRICES[BLESSING] }
];
export const ULTIMATE_OF = Object.fromEntries(ULTIMATES.map((item) => [item.id, item]));

export class Ultimates {
  constructor(world) {
    this.world = world;
    this.held = new Array(MAX_HELD).fill(-1); // 지닌 필살기의 번호. 빈 칸은 -1
    this.bought = { [ROAR]: 0, [SONG]: 0, [BLESSING]: 0 }; // 이번 판에 산 횟수
    this.bossPush = world.enemyMemory(Float32Array, 0);    // 보스가 앞으로 더 밀려날 거리
    this.smiteTime = world.enemyMemory(Float32Array, -1);  // 적마다 축복에 마지막으로 다친 시각
    this.reset();
  }

  reset() {
    this.dust = 0;
    this.held.fill(-1);
    ULTIMATES.forEach(({ id }) => { this.bought[id] = 0; });
    this.songLeft = 0;
    this.blessingLeft = 0;
    this.roarLeft = 0;
    this.roarX = 0;
    this.roarY = 0;
    this.roarRadius = 0;
    this.roarEnd = 0;             // 파동이 다 퍼졌을 때의 크기
    this.fearLeft = 0;            // 적이 겁먹어 다가오지 않는 시간. 파동이 퍼지는 동안도 들어 있다
  }

  /* ────────────── 별가루와 사기 ────────────── */

  /** 하나를 쓰러뜨렸다 */
  countKill(kind) {
    this.dust += DUST_OF[kind];
  }

  /** 카드를 얻었다 */
  gain(id) {
    if (id === DUST) this.dust += EXTRA_DUST;
  }

  price(id) {
    return Math.round(ULTIMATE_OF[id].price * (1 + PRICE_UP * this.bought[id]));
  }

  get isFull() {
    return !this.held.includes(-1);
  }

  canBuy(id) {
    return id in ULTIMATE_OF && !this.isFull && this.dust >= this.price(id);
  }

  /** 살 수 있는 것이 하나라도 있는지 */
  get hasBuy() {
    return ULTIMATES.some(({ id }) => this.canBuy(id));
  }

  /** 하나를 사서 앞의 빈 칸에 담는다. 살 수 없으면 false */
  buy(id) {
    if (!this.canBuy(id)) return false;
    this.dust -= this.price(id);
    this.bought[id]++;
    this.held[this.held.indexOf(-1)] = id;
    return true;
  }

  /* ────────────── 쓰기 ────────────── */

  /** slot번 칸의 것을 쓴다. 비었거나 같은 것이 아직 한창이면 false */
  use(slot) {
    const { world } = this;
    const id = this.held[slot] ?? -1;
    if (id < 0 || this._leftOf(id) > (id === ROAR ? 0 : REUSE_LEFT)) return false;
    this.held[slot] = -1;
    if (id === ROAR) this._roar();
    else if (id === SONG) this.songLeft = SONG_TIME;
    else this.blessingLeft = BLESSING_TIME;
    world.emit(EVENT_ULTIMATE, world.x, world.y, id);
    return true;
  }

  _leftOf(id) {
    if (id === ROAR) return this.roarLeft;
    return id === SONG ? this.songLeft : this.blessingLeft;
  }

  /** 적이 움직인 뒤에 부른다 */
  step(dt) {
    this.songLeft = Math.max(0, this.songLeft - dt);
    this.blessingLeft = Math.max(0, this.blessingLeft - dt);
    if (this.fearLeft <= 0) return;
    this.fearLeft = Math.max(0, this.fearLeft - dt);
    this._pushBosses(dt);
    if (this.roarLeft <= 0) return;
    this.roarLeft = Math.max(0, this.roarLeft - dt);
    this.roarRadius = ROAR_START + (this.roarEnd - ROAR_START) * (1 - this.roarLeft / ROAR_TIME);
    this._pushCrowd(ROAR_SPEED * dt);
  }

  /* ────────────── 용의 포효 ────────────── */

  /** 적이 겁먹어 다가오지 않는 동안인지 */
  get isScaring() {
    return this.fearLeft > 0;
  }

  _roar() {
    const { world } = this;
    this.roarLeft = ROAR_TIME;
    this.fearLeft = ROAR_TIME + ROAR_FEAR;
    this.roarX = world.x;
    this.roarY = world.y;
    this.roarRadius = ROAR_START;
    // 화면 모서리에 있던 적도 다 밀려날 때까지 퍼진다
    this.roarEnd = Math.hypot(world.halfW, world.halfH) + ROAR_REST + ROAR_SPREAD * ROAR_ROWS * 2;
    for (let i = 0; i < world.enemyCount; i++) this.bossPush[i] = isBoss(world.eKind[i]) ? ROAR_BOSS_PUSH : 0;
    world.bats.scare();
    world.powers.forgetNear();    // 밀려나 멀어진 것은 스쳐 지나간 것이 아니다
  }

  _rowOf(i) {
    return (this.world.eId[i] % ROAR_ROWS) * ROAR_SPREAD;
  }

  /** i번 적이 화면 밖 쉬는 자리까지 나가 있는지 */
  _isOut(i) {
    const { world } = this;
    const margin = ROAR_REST + this._rowOf(i);
    const dy = world.ey[i] - world.y;
    return Math.abs(world.ex[i] - world.x) > world.halfW + margin ||
      dy > world.halfDown + margin || dy < -world.halfH - margin;
  }

  /** 겁먹은 적이 화면 밖에서 멈춰 기다리는지 */
  isResting(i) {
    return this.isScaring && this._isOut(i);
  }

  /** 겁먹은 동안 화면 밖에서 나오거나 옮겨지는 적의 거리 */
  get restMargin() {
    return ROAR_REST + ROAR_SPREAD;
  }

  /** 파동의 앞머리가 지나간 적을 앞머리 쪽으로 most까지 밀어낸다. 나무와 바위는 넘어간다 */
  _pushCrowd(most) {
    const { world } = this;
    for (let i = 0; i < world.enemyCount; i++) {
      const kind = world.eKind[i];
      if (kind !== BAT && !isCrowd(kind)) continue;
      const dx = world.ex[i] - this.roarX;
      const dy = world.ey[i] - this.roarY;
      const front = this.roarRadius - this._rowOf(i);
      const d2 = dx * dx + dy * dy;
      if (d2 >= front * front || (kind !== BAT && this._isOut(i))) continue;
      const d = Math.sqrt(d2);
      const nx = d ? dx / d : 1;
      const ny = d ? dy / d : 0;
      const move = Math.min(front - d, most);
      world.ex[i] += nx * move;
      world.ey[i] += ny * move;
      if (kind === BAT) world.eAngle[i] = Math.atan2(ny, nx);
    }
  }

  _pushBosses(dt) {
    const { world } = this;
    const { slots } = world.bosses;
    for (let s = 0; s < slots.length; s++) {
      const { index: i, phase } = slots[s];
      if (i < 0 || !this.bossPush[i]) continue;
      if (phase !== PHASE_WALK && phase !== PHASE_LAND) {
        this.bossPush[i] = 0;
        continue;
      }
      const dx = world.ex[i] - this.roarX;
      const dy = world.ey[i] - this.roarY;
      const d = Math.hypot(dx, dy) || 1;
      if (d > this.roarRadius) continue;
      const move = this.bossPush[i] * (1 - Math.exp(-ROAR_BOSS_RATE * dt));
      this.bossPush[i] -= move;
      world.ex[i] += (dx / d) * move;
      world.ey[i] += (dy / d) * move;
    }
  }

  /* ────────────── 바람의 노래와 별의 축복 ────────────── */

  /** 모든 무기의 공격 속도에 곱한다 */
  get attackSpeed() {
    return this.songLeft > 0 ? SONG_SPEED : 1;
  }

  /** 아무 피해도 받지 않는지. 부하 시험의 world.isInvincible과는 다르다 */
  get isBlessed() {
    return this.blessingLeft > 0;
  }

  /** 축복받은 몸에 i번 적이 닿아 있다. (nx, ny)는 주인공에서 적으로 향하는 방향 */
  smite(i, nx, ny) {
    const { world } = this;
    if (world.eHp[i] <= 0 || world.time - this.smiteTime[i] < SMITE_REHIT) return;
    this.smiteTime[i] = world.time;
    world.wound(i, this._smiteDamage(i), nx, ny, SMITE_PUSH);
    world.emit(EVENT_SMITE, world.x + nx * HERO_RADIUS, world.y + ny * HERO_RADIUS);
  }

  /** 가벼운 적은 한 번에 쓰러진다 */
  _smiteDamage(i) {
    const { world } = this;
    const kind = world.eKind[i];
    if (isBoss(kind)) return world.bosses.slotOf(i).maxHp * SMITE_BOSS;
    return kind === STONE ? world.crowd.hp() * SMITE_STONE : world.eHp[i];
  }
}
