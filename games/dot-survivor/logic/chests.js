/**
 * 도트 서바이벌 - 보물 상자 (순수 계산 전용)
 *
 * 보스가 쓰러진 자리에 놓이고, 가까이 가면 별 조각처럼 끌려와 열린다. 멀리 두고 가면 잠시 뒤 주인공 둘레까지 따라와 놓치지 않는다.
 * 열면 다음 가운데 먼저 되는 것 하나를 얻는다.
 *   1. 10웨이브부터, 8레벨이고 짝을 가진 무기가 있으면 진화. 언제 나온 상자인지는 따지지 않고 주울 때를 본다.
 *   2. 가진 무기 가운데 8레벨이 아닌 가장 높은 것이 1레벨 오름
 *   3. 모두 8레벨이면 체력 회복
 * 첫 펫만 함께 다닐 때는 이것에 더해 둘째 펫의 알이 나온다. (logic/pets.js)
 */

import { HERO_RADIUS, EVENT_CHEST } from './constants.js';
import { EVOLVE_WAVE } from './evolutions.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const MAX_CHESTS = 4;
export const CHEST_RADIUS = 8;
const PICK_RADIUS = HERO_RADIUS + CHEST_RADIUS + 1; // 바위(반지름 8)에 붙어 있어도 닿는다
const PULL_RADIUS = 44;           // 이 안에 들어오면 끌려온다. 별 조각과 같다
const FOLLOW_RADIUS = 70;         // 이보다 멀면 여기까지 따라온다. 휴대폰 화면의 절반 폭보다 짧다
const FOLLOW_DELAY = 1.5;         // 놓인 뒤 따라오기 시작할 때까지
const FOLLOW_SPEED = 95;          // 주인공(66)보다 빠르다
const HEAL_RATIO = 0.3;           // 올릴 무기가 없을 때 회복하는 비율. 최대 체력이 기준
export const CHEST_HEAL = 255;    // 무기 대신 체력을 회복했다는 표시

export class Chests {
  constructor(world) {
    this.world = world;
    this.count = 0;
    this.x = new Float32Array(MAX_CHESTS);
    this.y = new Float32Array(MAX_CHESTS);
    this.px = new Float32Array(MAX_CHESTS); // 직전 위치
    this.py = new Float32Array(MAX_CHESTS);
    this.age = new Float32Array(MAX_CHESTS); // 놓인 뒤 흐른 시간
    this.fields = [this.x, this.y, this.px, this.py, this.age];
  }

  reset() {
    this.count = 0;
  }

  drop(x, y) {
    if (this.count >= MAX_CHESTS) this._open(0); // 자리가 없으면 가장 오래된 것을 바로 연다
    const i = this.count++;
    this.x[i] = x;
    this.y[i] = y;
    this.px[i] = x;
    this.py[i] = y;
    this.age[i] = 0;
  }

  step(dt) {
    const { world } = this;
    for (let i = this.count - 1; i >= 0; i--) {
      this.px[i] = this.x[i];
      this.py[i] = this.y[i];
      this.age[i] += dt;
      const dx = world.x - this.x[i];
      const dy = world.y - this.y[i];
      const d = Math.hypot(dx, dy);
      if (d <= PICK_RADIUS) {
        this._open(i);
      } else if (d < PULL_RADIUS || (d > FOLLOW_RADIUS && this.age[i] > FOLLOW_DELAY)) {
        this.x[i] += (dx / d) * FOLLOW_SPEED * dt;
        this.y[i] += (dy / d) * FOLLOW_SPEED * dt;
      }
    }
  }

  _open(i) {
    this._reward(this.x[i], this.y[i]);
    // 놓인 순서를 지키도록 뒤의 것을 한 칸씩 당긴다
    this.fields.forEach((field) => field.copyWithin(i, i + 1, this.count));
    this.count--;
  }

  /** 진화는 화면이 시간을 멈추고 고르게 한 뒤에 알린다 */
  _reward(x, y) {
    const { growth, defense, waves, pets } = this.world;
    pets.layEgg();
    if (waves.wave >= EVOLVE_WAVE && growth.offerEvolution()) return;
    const id = growth.raiseBestAttack();
    if (id < 0) defense.heal(defense.maxHp * HEAL_RATIO);
    this.world.emit(EVENT_CHEST, x, y, id < 0 ? CHEST_HEAL : id);
  }
}
