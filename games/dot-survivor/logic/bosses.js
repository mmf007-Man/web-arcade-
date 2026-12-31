/**
 * 도트 서바이벌 - 보스가 함께 쓰는 규칙 (순수 계산 전용)
 *
 * 밤의 마지막 웨이브가 시작될 때 화면 밖에서 나타난다. 홀수 번째 밤에는 슬라임 대왕(logic/king.js),
 * 짝수 번째 밤에는 고대 탑의 거인(logic/golem.js)이 온다. 못 잡아도 다음 웨이브는 시작되고, 다음 밤의 보스도 나온다.
 * 여기에는 나타나기, 걷기, 밀어내기, 맞기를 두고, 저마다의 공격과 쓰러질 때 벌어지는 일은 보스의 파일에 둔다.
 *
 * 보스도 다른 적과 같은 배열에 담겨 무기를 함께 쓴다. 다만 몸이 커서 공간 격자에는 넣지 않고 따로 살핀다.
 * 격자 칸을 보스 크기에 맞추면 작은 적 200마리를 살피는 일이 훨씬 느려지기 때문이다.
 */

import {
  SLIME, KING, GOLEM, HERO_RADIUS, BOSS_RADIUS, TAU, EVENT_BOSS_COME, EVENT_BOSS_DOWN, PHASE_WALK, PHASE_AIR,
  angleGap, isBoss
} from './constants.js';
import { NO_WEAPON } from './ids.js';
import { GEAR } from './gear.js';
import { hpFactor, damageFactor } from './waves.js';
import { Zone } from './zones.js';
import { King } from './king.js';
import { Golem } from './golem.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_BOSSES = 2;
const HP_GROWTH = 0.25;           // 괴물의 체력 배율을 이만큼 거듭제곱해 따른다. 그대로 따르면 잡는 데 몇 분이 걸린다
const PUSH_FACTOR = 0.05;         // 밀려나는 정도. 다른 적의 1이 기준
const FROST_FACTOR = 0.5;         // 서리 결계의 효과를 받는 비율
const WALK_TURN = 3;
const COME_MARGIN = 32;           // 화면 밖으로 이만큼 떨어져 나온다
const LEAVE_MARGIN = 120;         // 화면 밖으로 이보다 멀어지면 가까운 화면 밖으로 옮긴다
const FLASH_GAP = 0.5;            // 쉬지 않고 맞아도 이 간격으로만 번쩍인다

export class Bosses {
  constructor(world) {
    this.world = world;
    this.kinds = { [KING]: new King(this), [GOLEM]: new Golem(this) };
    this.slots = Array.from({ length: MAX_BOSSES }, () => ({ zone: new Zone() }));
    this.reset();
  }

  reset() {
    this.count = 0;
    this.slots.forEach((slot) => {
      slot.zone.reset();
      Object.assign(slot, {
        index: -1,                // 적 배열에서의 번호. 없으면 -1
        kind: KING,
        maxHp: 0,
        night: 0,
        phase: PHASE_WALK,
        left: 0,                  // 지금 단계에 남은 시간
        aimTime: 0,               // 이번에 겨누는 시간
        flash: 0,                 // 다시 번쩍일 수 있을 때까지 남은 시간
        airTime: 0,               // 대왕: 떠 있는 시간, 이어서 더 뛸 횟수, 뛰어오른 자리
        leaps: 0,
        fromX: 0,
        fromY: 0,
        turn: 0,                  // 거인: 지금까지 고른 공격 묶음의 수, 그 안에서의 차례
        step: 0,
        isLeft: false             // 거인: 지금 내딛는 발이 왼발인지
      });
    });
  }

  /** 이번 밤의 보스가 살아 있는지 */
  get isTonight() {
    return this.slots.some(({ index, night }) => index >= 0 && night === this.world.waves.night);
  }

  /** 쓰러질 때 갈라져 나올 슬라임을 위해 남겨 둘 자리 */
  get splitRoom() {
    let room = 0;
    for (let s = 0; s < MAX_BOSSES; s++) {
      if (this.slots[s].index >= 0) room += this.kinds[this.slots[s].kind].splitCount;
    }
    return room;
  }

  contactDamage(kind) {
    return this.kinds[kind].damage;
  }

  slotOf(i) {
    return this.slots.find((slot) => slot.index === i);
  }

  isAirborne(i) {
    return this.world.eKind[i] === KING && this.slotOf(i).phase === PHASE_AIR;
  }

  /* ────────────── 나타나기와 쓰러지기 ────────────── */

  /** 밤의 마지막 웨이브가 시작될 때 부른다. 이미 둘이 살아 있으면 나오지 않는다 */
  come() {
    const { world } = this;
    const slot = this.slots.find(({ index }) => index < 0);
    if (!slot) return;
    if (world.crowd.room() < 1) world.crowd.dropFarthest();
    const { wave, night } = world.waves;
    const kind = night % 2 ? KING : GOLEM;
    const boss = this.kinds[kind];
    const hp = boss.hp * hpFactor(wave) ** HP_GROWTH;
    const i = world.initEnemy(kind, BOSS_RADIUS, hp, boss.speed);
    this.count++;
    slot.zone.reset();
    Object.assign(slot, { index: i, kind, maxHp: hp, night, flash: 0 });
    boss.start(slot);
    // 화면이 짧은 쪽에서 나와야 금방 보인다
    const side = world.halfW <= world.halfH ? 0 : TAU / 4;
    const flip = world.random() < 0.5 ? 0 : TAU / 2;
    world.placeOnEdge(i, side + flip + (world.random() - 0.5) * 0.8, COME_MARGIN);
    world.emit(EVENT_BOSS_COME, world.ex[i], world.ey[i], kind);
  }

  /** from번 적이 to번 자리로 옮겨졌다 */
  reindex(from, to) {
    this.slotOf(from).index = to;
  }

  /** i번 보스가 배열에서 빠졌다 */
  release(i) {
    const slot = this.slotOf(i);
    slot.index = -1;
    slot.zone.reset();
    this.count--;
  }

  /** 쓰러진 자리에 보물 상자를 남긴다 */
  burst(kind, x, y) {
    const { world } = this;
    this.kinds[kind].burst(x, y);
    world.chests.drop(x, y);
    world.protectHero();
    world.emit(EVENT_BOSS_DOWN, x, y, kind);
  }

  /* ────────────── 움직이기 ────────────── */

  /** 한 마리를 움직인다. slow는 서리 결계가 다른 적을 늦추는 비율 */
  move(i, dt, slow) {
    const slot = this.slotOf(i);
    slot.left -= dt;
    slot.flash -= dt;
    slot.zone.step(dt);
    this.kinds[slot.kind].move(slot, dt, slow * FROST_FACTOR);
  }

  /** 주인공 쪽으로 걷는다. rate는 1초에 걷는 걸음 수, ground는 한 걸음에서 멈춰 있는 비율. 한 걸음을 디디면 true */
  stride(slot, dt, { rate, ground }, slow) {
    const { world } = this;
    const i = slot.index;
    const dx = world.x - world.ex[i];
    const dy = world.y - world.ey[i];
    const want = Math.atan2(dy, dx);
    if (Math.abs(dx) > world.halfW + LEAVE_MARGIN || Math.abs(dy) > world.halfH + LEAVE_MARGIN) {
      world.placeOnEdge(i, want + (world.random() - 0.5) * 0.9, COME_MARGIN);
      return false;
    }
    world.eAngle[i] += angleGap(world.eAngle[i], want) * (1 - Math.exp(-WALK_TURN * dt));
    world.eHop[i] += rate * dt;
    const isStep = world.eHop[i] >= 1;
    if (isStep) {
      world.eHop[i] -= 1;
      world.decor.clearSolids(world.ex[i], world.ey[i], BOSS_RADIUS); // 밟은 것은 부서져, 어디에도 끼지 않는다
    }
    const isClose = Math.hypot(dx, dy) < HERO_RADIUS + BOSS_RADIUS * 0.8;
    if (world.eHop[i] < ground || isClose) return isStep;
    const speed = (world.eSpeed[i] / (1 - ground)) * (1 - slow);
    world.ex[i] += Math.cos(want) * speed * dt;
    world.ey[i] += Math.sin(want) * speed * dt;
    return isStep;
  }

  /** 무기에 맞아 밀려난다 */
  drift({ index: i }, dt) {
    const { world } = this;
    world.ex[i] += world.evx[i] * dt;
    world.ey[i] += world.evy[i] * dt;
  }

  /** 예고한 자리를 내리친다. 주인공의 발밑이 안에 있으면 맞는다. 시련의 원과 같은 기준이다 */
  strikeZone({ zone }, damage) {
    const { world } = this;
    zone.strike();
    if (zone.contains(world.x, world.y)) world.hitHero(damage * damageFactor(world.waves.wave), true);
  }

  /** 땅에 있는 보스는 겹친 슬라임을 밀어낸다. 보스끼리는 서로 비킨다 */
  pushCrowd() {
    if (!this.count) return;
    const { world } = this;
    this.slots.forEach(({ index: b, phase }) => {
      if (b < 0 || phase === PHASE_AIR) return;
      for (let i = 0; i < world.enemyCount; i++) {
        if (i === b || (world.eKind[i] !== SLIME && !isBoss(world.eKind[i])) || this.isAirborne(i)) continue;
        const dx = world.ex[i] - world.ex[b];
        const dy = world.ey[i] - world.ey[b];
        const min = BOSS_RADIUS + world.eRadius[i];
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        const d = Math.sqrt(d2);
        const push = (min - d) * 0.5;
        world.ex[i] += (d > 0.01 ? dx / d : 1) * push;
        world.ey[i] += (d > 0.01 ? dy / d : 0) * push;
      }
    });
  }

  /* ────────────── 무기에 맞기 ────────────── */

  /** (x, y)에서 radius 안에 걸친 보스를 near의 count번부터 이어 담고 모두 몇인지 돌려준다 */
  collect(x, y, radius, count) {
    if (!this.count) return count;
    const { world } = this;
    let total = count;
    for (let s = 0; s < MAX_BOSSES; s++) {
      const { index: i, phase } = this.slots[s];
      if (i < 0 || phase === PHASE_AIR || world.eHp[i] <= 0) continue;
      const touch = radius + BOSS_RADIUS;
      if ((world.ex[i] - x) ** 2 + (world.ey[i] - y) ** 2 < touch * touch) world.near[total++] = i;
    }
    return total;
  }

  /**
   * 무기에 맞았을 때 받는 피해의 비율. 큰 몸에는 한꺼번에 던진 단검이 다 맞고 도끼는 여럿이라도 한 번만 맞아,
   * 그대로 두면 무기끼리 차이가 커진다.
   */
  takenFactor(weapon) {
    if (weapon === NO_WEAPON) return 1;
    const { bossFactor = 1 } = this.world.growth.stats(weapon) ?? {};
    return GEAR[weapon].bossTaken * bossFactor;
  }

  /** 큰 몸이 내내 하얗게 보이지 않도록 간격을 두고 번쩍인다. 밀려나는 것도 아주 조금이다 */
  recoil(i, flashTime) {
    const { world } = this;
    const slot = this.slotOf(i);
    world.evx[i] *= PUSH_FACTOR;
    world.evy[i] *= PUSH_FACTOR;
    if (slot.flash > 0) return;
    world.eFlash[i] = flashTime;
    slot.flash = FLASH_GAP;
  }
}
