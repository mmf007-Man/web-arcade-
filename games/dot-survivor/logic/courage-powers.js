/**
 * 도트 서바이벌 - 용기의 나무로 얻은 능력이 하는 일 (순수 계산 전용)
 *
 * 가만히 있으면 거의 소용이 없고, 잘 움직일수록 강해진다. 찍는 규칙은 logic/courage-tree.js에 있다.
 *   바람   1 이동 속도  2 지나간 자리의 바람 칼날  3 스쳐 지나가면 둘레가 느려짐
 *   사냥꾼 1 움직이는 동안 공격력  2 맞닿은 적에게 더 큰 피해  3 한꺼번에 쓰러뜨리면 공격 속도
 *   용맹   1 가까운 적에게 더 큰 피해  2 근거리로 쓰러뜨리면 이동 속도  3 체력이 적을 때 공격력
 */

import {
  HERO_RADIUS, BOSS_RADIUS, MAX_ENEMY_RADIUS, EVENT_GRAZE, EVENT_FRENZY, EVENT_LAST, isBoss
} from './constants.js';
import { NO_WEAPON, WIND, HUNTER, VALOR } from './ids.js';
import { isMelee } from './gear.js';
import { Pool } from './pool.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const HERO_BODY = HERO_RADIUS * 2; // 거리를 글로 적을 때 쓰는 단위: 주인공의 몸 하나
const MOVING_SPEED = 15;          // 실제로 이보다 빨리 나아가고 있어야 움직이는 것이다. 바위에 막혀 제자리면 아니다

// 바람
export const WIND_SPEED = 0.1;
export const BLADE_START = 3;     // 이만큼 멈추지 않고 움직여야 칼날이 남는다
const STOP_GRACE = 0.2;           // 방향을 뒤집느라 이보다 짧게 느려진 것은 멈춘 것으로 보지 않는다
export const BLADE_RADIUS = 8;    // 판정이자 그림의 크기
export const BLADE_LIFE = 2;
export const MAX_BLADES = 20;
const BLADE_GAP = 15;             // 칼날과 칼날 사이의 거리
const BLADE_REHIT = 0.5;          // 같은 적을 다시 베기까지. 어느 칼날이든 함께 센다
const BLADE_DAMAGE = 15;          // 용사의 레벨마다 BLADE_GROWTH씩 세진다
const BLADE_GROWTH = 1.5;
const BLADE_PUSH = 40;
export const GRAZE_GAP = 5;       // 적의 몸이 이 안에 들어왔다가 닿지 않고 벗어나면 스친 것이다
export const GRAZE_TIME = 1.5;
export const GRAZE_COOLDOWN = 6;
export const GRAZE_RADIUS = 72;   // 느려지는 범위이자 그림의 크기
const GRAZE_SLOW = 0.6;           // 보스는 이 절반만 느려진다

// 사냥꾼
export const HUNT_POWER = 0.15;
export const PACK_DAMAGE = 0.25;
const PACK_GAP = 2;               // 두 적의 몸 사이가 이보다 좁으면 서로 맞닿은 것이다
export const FRENZY_KILLS = 10;
export const FRENZY_WINDOW = 1;
export const FRENZY_TIME = 5;
export const FRENZY_SPEED = 0.3;

// 용맹
export const NEAR_DAMAGE = 0.3;
export const NEAR_REACH = 40;     // 주인공의 가운데에서 적의 몸까지. 1레벨 도끼가 닿는 끝과 같다
export const RUSH_TIME = 1;
export const RUSH_SPEED = 0.2;
export const LAST_HP = 0.3;
export const LAST_POWER = 0.4;
const LAST_NOTICE_GAP = 8;        // 체력이 오르내려도 이보다 자주 알리지 않는다

// 스치기: 적마다 지금 어떤 사이인지
const FAR = 0;
const CLOSE = 1;                  // 닿을 듯 가까이 있고, 아직 닿지 않았다
const TOUCHED = 2;                // 닿았다. 벗어나도 스친 것이 아니다

export class CouragePowers {
  constructor(world) {
    this.world = world;
    this.blades = new Pool(MAX_BLADES, { x: Float32Array, y: Float32Array, age: Float32Array });
    this.bladeTime = world.enemyMemory(Float32Array, -1); // 적마다 바람 칼날에 마지막으로 베인 시각
    this.closeness = world.enemyMemory(Uint8Array, FAR);
    this.killTimes = new Float64Array(FRENZY_KILLS); // 마지막으로 쓰러뜨린 시각을 돌아가며 적는다
    this.reset();
  }

  reset() {
    this.isMoving = false;
    this.movingTime = 0;          // 멈추지 않고 움직인 시간
    this.stopTime = 0;
    this.bladeWalk = 0;           // 다음 칼날까지 남은 거리
    this.blades.clear();
    this.grazeLeft = 0;           // 스쳐서 둘레가 느려진 동안
    this.grazeWait = 0;
    this.killTimes.fill(-FRENZY_WINDOW * 2);
    this.killNext = 0;
    this.frenzyLeft = 0;
    this.rushLeft = 0;
    this.isLast = false;          // 체력이 적어 강해진 상태인지
    this.lastNotice = -LAST_NOTICE_GAP;
  }

  /* ────────────── 곱하는 값 ────────────── */

  get speedFactor() {
    const { tree } = this.world;
    return 1 + (tree.has(WIND, 1) ? WIND_SPEED : 0) + (this.rushLeft > 0 ? RUSH_SPEED : 0);
  }

  /** 공격력에 곱한다 */
  get power() {
    const { tree } = this.world;
    return 1 + (this.isMoving && tree.has(HUNTER, 1) ? HUNT_POWER : 0) + (this.isLast ? LAST_POWER : 0);
  }

  /** 공격 속도에 더한다 */
  get attackSpeed() {
    return this.frenzyLeft > 0 ? FRENZY_SPEED : 0;
  }

  /** i번 적에게 주는 피해에 곱한다 */
  damageFactor(i) {
    const { tree } = this.world;
    let factor = 1;
    if (tree.has(HUNTER, 2) && this.isPacked(i)) factor += PACK_DAMAGE;
    if (tree.has(VALOR, 1) && this.isNear(i)) factor += NEAR_DAMAGE;
    return factor;
  }

  isNear(i) {
    const { world } = this;
    const reach = NEAR_REACH + world.eRadius[i];
    return (world.ex[i] - world.x) ** 2 + (world.ey[i] - world.y) ** 2 <= reach * reach;
  }

  /** 다른 적과 몸이 맞닿아 있는지. 홀로 있는 보스는 아니고, 둘레에 슬라임이 붙어 있으면 맞다 */
  isPacked(i) {
    const { world } = this;
    const reach = world.eRadius[i] + PACK_GAP;
    return world.grid.someAround(world.ex[i], world.ey[i], reach + MAX_ENEMY_RADIUS, (j) => this._touches(i, j, reach)) ||
      world.bosses.slots.some(({ index: j }) => j >= 0 && this._touches(i, j, reach));
  }

  _touches(i, j, reach) {
    const { world } = this;
    if (i === j || world.eHp[j] <= 0 || world.bosses.isAirborne(j)) return false;
    const touch = reach + world.eRadius[j];
    return (world.ex[i] - world.ex[j]) ** 2 + (world.ey[i] - world.ey[j]) ** 2 < touch * touch;
  }

  /** 스쳐 지나가 느려진 적의 느려지는 비율. 보스는 큰 몸이 걸치기만 해도 느려진다 */
  slowOf(i) {
    if (this.grazeLeft <= 0) return 0;
    const { world } = this;
    const reach = GRAZE_RADIUS + (isBoss(world.eKind[i]) ? BOSS_RADIUS : 0);
    return (world.ex[i] - world.x) ** 2 + (world.ey[i] - world.y) ** 2 < reach * reach ? GRAZE_SLOW : 0;
  }

  /* ────────────── 진행 ────────────── */

  /** 주인공이 움직인 뒤에 부른다 */
  stepHero(dt) {
    const { world } = this;
    const moved = Math.hypot(world.x - world.px, world.y - world.py);
    this.isMoving = moved >= MOVING_SPEED * dt;
    this.stopTime = this.isMoving ? 0 : this.stopTime + dt;
    if (this.stopTime > STOP_GRACE) this.movingTime = 0;
    else this.movingTime += dt;
    if (this.grazeLeft > 0) this.grazeLeft -= dt;
    if (this.grazeWait > 0) this.grazeWait -= dt;
    if (this.frenzyLeft > 0) this.frenzyLeft -= dt;
    if (this.rushLeft > 0) this.rushLeft -= dt;
    this._stepLast();
    this._dropBlades(moved);
  }

  _stepLast() {
    const { world } = this;
    const { hp, maxHp } = world.defense;
    const isLast = world.tree.has(VALOR, 3) && hp <= maxHp * LAST_HP;
    if (isLast && !this.isLast && world.time - this.lastNotice >= LAST_NOTICE_GAP) {
      this.lastNotice = world.time;
      world.emit(EVENT_LAST, world.x, world.y);
    }
    this.isLast = isLast;
  }

  get isBladeOn() {
    return this.movingTime >= BLADE_START && this.world.tree.has(WIND, 2);
  }

  /** 걸어온 자리에 일정한 거리마다 칼날을 남긴다 */
  _dropBlades(moved) {
    const { world, blades } = this;
    if (!this.isBladeOn) {
      this.bladeWalk = 0;
      return;
    }
    this.bladeWalk -= moved;
    if (this.bladeWalk > 0 || blades.isFull) return;
    this.bladeWalk = BLADE_GAP;
    const i = blades.add();
    blades.x[i] = world.x;
    blades.y[i] = world.y;
    blades.age[i] = 0;
  }

  get bladeDamage() {
    return BLADE_DAMAGE + BLADE_GROWTH * this.world.growth.level;
  }

  /** 남은 칼날이 적을 벤다. 무기 차례에 부른다 */
  stepBlades(dt) {
    const { world, blades } = this;
    for (let b = blades.count - 1; b >= 0; b--) {
      blades.age[b] += dt;
      if (blades.age[b] > BLADE_LIFE) {
        blades.remove(b);
        continue;
      }
      const count = world.collect(blades.x[b], blades.y[b], BLADE_RADIUS);
      for (let n = 0; n < count; n++) {
        const i = world.near[n];
        if (world.time - this.bladeTime[i] < BLADE_REHIT) continue;
        this.bladeTime[i] = world.time;
        const dx = world.ex[i] - blades.x[b];
        const dy = world.ey[i] - blades.y[b];
        const d = Math.hypot(dx, dy) || 1;
        world.strike(i, this.bladeDamage, dx / d, dy / d, BLADE_PUSH, NO_WEAPON);
      }
    }
  }

  /** 스치기를 살필 때인지. 거짓이면 watch()를 부르지 않아도 된다 */
  get isWatching() {
    return this.world.tree.has(WIND, 3);
  }

  /** i번 적과의 거리(제곱)를 보고, 닿지 않고 스쳐 지나갔는지 가린다. reach는 두 몸이 닿는 거리 */
  watch(i, d2, reach) {
    const { closeness } = this;
    if (d2 < reach * reach) {
      closeness[i] = TOUCHED;
    } else if (d2 < (reach + GRAZE_GAP) ** 2) {
      if (closeness[i] === FAR) closeness[i] = CLOSE;
    } else {
      if (closeness[i] === CLOSE && this.isMoving && this.grazeWait <= 0) this._graze();
      closeness[i] = FAR;
    }
  }

  /** 가까이 있던 적이 갑자기 밀려나도 스친 것으로 보지 않게 한다. 용의 포효가 부른다 */
  forgetNear() {
    this.closeness.fill(TOUCHED);
  }

  _graze() {
    const { world } = this;
    this.grazeLeft = GRAZE_TIME;
    this.grazeWait = GRAZE_COOLDOWN;
    world.emit(EVENT_GRAZE, world.x, world.y);
  }

  /** 때려서 쓰러뜨렸을 때 */
  fell(weapon) {
    if (this.world.tree.has(VALOR, 2) && isMelee(weapon)) this.rushLeft = RUSH_TIME;
  }

  /** 쓰러진 적을 치울 때마다. 마지막 열 번이 1초 안에 들었는지 본다 */
  countKill() {
    const { world } = this;
    if (!world.tree.has(HUNTER, 3)) return;
    this.killTimes[this.killNext] = world.time;
    this.killNext = (this.killNext + 1) % FRENZY_KILLS;
    // 다음에 덮을 칸이 이번까지 세어 열 번째 전의 것이다
    if (world.time - this.killTimes[this.killNext] > FRENZY_WINDOW) return;
    if (this.frenzyLeft <= 0) world.emit(EVENT_FRENZY, world.x, world.y);
    this.frenzyLeft = FRENZY_TIME;
  }
}
