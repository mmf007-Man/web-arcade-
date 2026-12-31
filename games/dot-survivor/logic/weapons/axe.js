/**
 * 도트 서바이벌 - 공격: 춤추는 도끼 → 서리 톱날 (순수 계산 전용)
 *
 * 둘레를 계속 돌며 벤다. 공격 속도는 도는 속도에 곱하고, 같은 적을 다시 때리는 간격을 나눈다.
 * 서리 톱날은 도는 원이 커졌다 작아졌다 하며 안쪽까지 베고, 느려진 적에게 더 큰 피해를 준다.
 */

import { TAU } from '../constants.js';
import { AXE, FROST } from '../ids.js';
import { LANE_AROUND, DAMAGE_UP, DAMAGE_TEXT, buildLevels, percent } from '../levels.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초). 크기 표의 마지막 칸은 진화한 것
   ────────────────────────────────────────── */
export const AXE_RADII = [8, 11, 14, 18];     // 도끼 하나의 반지름. 1레벨, 5레벨, 8레벨, 진화
const ORBITS = [32, 42, 45];                  // 도는 원의 반지름. 1레벨, 5레벨, 8레벨
export const AXE_AMOUNT_MAX = 5;
const DAMAGE = 16;
const SPIN = 3.8;                 // 1초에 도는 각도
const SPIN_UP = 0.25;             // 4레벨
const REHIT = 0.5;                // 같은 적을 다시 맞히기까지
const PUSH = 110;
const SWAY_RATE = 2.4;            // 서리 톱날의 원이 커졌다 작아지는 빠르기(라디안/초)
const SAW_CHILL = 1.5;            // 느려진 적에게 주는 피해의 배율

class AxeUnit {
  constructor(world) {
    this.world = world;
    this.hitTime = world.enemyMemory(Float32Array, -1); // 적마다 마지막으로 맞은 시각
  }

  reset() {
    this.phase = 0;
    this.prevPhase = 0;
    this.orbit = 0;               // 지금 도는 원의 반지름
    this.prevOrbit = 0;
    this.swayPhase = 0;
  }

  step(dt, stats, speed) {
    const { world } = this;
    if (this.phase > TAU) this.phase -= TAU;
    this.prevPhase = this.phase;
    this.phase += stats.spin * speed * dt;
    this.swayPhase += SWAY_RATE * dt;
    const orbit = stats.orbit + (stats.sway ?? 0) * Math.sin(this.swayPhase);
    this.prevOrbit = this.orbit || orbit;
    this.orbit = orbit;
    const rehit = REHIT / speed;
    for (let a = 0; a < stats.amount; a++) {
      const angle = this.phase + (a / stats.amount) * TAU;
      const x = world.x + Math.cos(angle) * orbit;
      const y = world.y + Math.sin(angle) * orbit;
      const count = world.collect(x, y, AXE_RADII[stats.shape]);
      for (let n = 0; n < count; n++) {
        const i = world.near[n];
        if (world.time - this.hitTime[i] < rehit) continue;
        this.hitTime[i] = world.time;
        const ex = world.ex[i] - world.x;
        const ey = world.ey[i] - world.y;
        const d = Math.hypot(ex, ey) || 1;
        const damage = stats.chill && world.isSlowed(i) ? stats.damage * stats.chill : stats.damage;
        world.strike(i, damage, ex / d, ey / d, PUSH, AXE);
      }
    }
  }
}

export const axe = {
  id: AXE,
  name: '춤추는 도끼',
  lane: LANE_AROUND,
  bossTaken: 2.5,
  isLoadTest: true,
  Unit: AxeUnit,
  levels: buildLevels(
    { damage: DAMAGE, spin: SPIN, amount: 1, shape: 0, orbit: ORBITS[0], text: '둘레를 빙글빙글 돌며 벰' },
    { damage: DAMAGE * (1 + DAMAGE_UP), text: DAMAGE_TEXT },
    { amount: 2, text: '도끼 2개' },
    { spin: SPIN * (1 + SPIN_UP), text: `도는 속도 +${percent(SPIN_UP)}` },
    { amount: 3, shape: 1, orbit: ORBITS[1], text: '도끼 3개, 더 크게 돎' },
    { damage: DAMAGE * (1 + DAMAGE_UP * 2), text: DAMAGE_TEXT },
    { amount: 4, text: '도끼 4개' },
    { amount: AXE_AMOUNT_MAX, shape: 2, orbit: ORBITS[2], text: `도끼 ${AXE_AMOUNT_MAX}개, 도끼가 커짐` }
  ),
  evolution: {
    name: '서리 톱날',
    partner: FROST,
    texts: ['톱날이 커지고, 드나들며 크게 돎', `느려진 적에게 피해 ${SAW_CHILL}배`],
    stats: { damage: 23, spin: 4.75, amount: 5, shape: 3, orbit: 46, sway: 14, chill: SAW_CHILL, bossFactor: 1 }
  }
};
