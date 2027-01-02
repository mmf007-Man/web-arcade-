/**
 * 도트 서바이벌 - 용기의 나무 (순수 계산 전용)
 *
 * 시련을 버텨 얻은 용기로 능력을 직접 찍는다. 세 가지가 있고, 가지마다 1 → 2 → 3단계 순서로 찍는다.
 *   - 밤 하나를 넘길 때마다(6, 11, 16…웨이브가 시작될 때) 한 번 열린다. 큰 별 카드를 모두 고른 뒤에 이어서 연다.
 *   - 그때 찍을 수 있는 것이 하나도 없으면 열지 않고, 다음 밤까지 기다린다. 싸우는 도중에 갑자기 멈추지 않게 한다.
 *   - 한 번 열리면 용기가 되는 만큼 이어서 찍을 수 있고, 모아 둘 수도 있다. 판이 끝나면 처음으로 돌아간다.
 * 찍은 능력이 하는 일은 logic/courage-powers.js에 있고, 여기 적는 문구도 그쪽의 상수로 만든다.
 */

import { STAR_FALL_TIME } from './waves.js';
import { percent } from './levels.js';
import {
  WIND_SPEED, BLADE_START, GRAZE_GAP, GRAZE_TIME, GRAZE_COOLDOWN, HUNT_POWER, PACK_DAMAGE, FRENZY_KILLS, FRENZY_WINDOW,
  FRENZY_TIME, FRENZY_SPEED, NEAR_DAMAGE, NEAR_REACH, RUSH_TIME, RUSH_SPEED, LAST_HP, LAST_POWER, HERO_BODY
} from './courage-powers.js';

export const STEP_COSTS = [3, 6, 10];  // 단계마다 드는 용기
export const STEP_COUNT = STEP_COSTS.length;

const BODY_COUNT = { 0.5: '반', 4: '네' };
const bodies = (distance) => `몸 ${BODY_COUNT[distance / HERO_BODY]} 개 거리`;

/** 차례는 logic/ids.js의 WIND, HUNTER, VALOR와 같다 */
export const BRANCHES = [
  {
    name: '바람 가지',
    hint: '회피',
    steps: [
      { name: '가벼운 발', text: `이동 속도 +${percent(WIND_SPEED)}` },
      { name: '바람 칼날', text: `쉬지 않고 ${BLADE_START}초 움직이면 지나간 자리에 칼날이 남아 적을 벰` },
      {
        name: '아슬아슬',
        text: `${bodies(GRAZE_GAP)}로 스치면 ${GRAZE_TIME}초 동안 둘레가 크게 느려짐 (${GRAZE_COOLDOWN}초마다)`
      }
    ]
  },
  {
    name: '사냥꾼 가지',
    hint: '몰이',
    steps: [
      { name: '달리는 사냥꾼', text: `움직이는 동안 공격력 +${percent(HUNT_POWER)}` },
      { name: '무리 사냥', text: `서로 맞닿은 적에게 피해 +${percent(PACK_DAMAGE)}` },
      {
        name: '사냥의 기세',
        text: `${FRENZY_WINDOW}초에 ${FRENZY_KILLS}마리를 잡으면 ${FRENZY_TIME}초 동안 공격 속도 +${percent(FRENZY_SPEED)}`
      }
    ]
  },
  {
    name: '용맹 가지',
    hint: '위험 감수',
    steps: [
      { name: '맞서는 용기', text: `${bodies(NEAR_REACH)} 안의 적에게 피해 +${percent(NEAR_DAMAGE)}` },
      { name: '내달리기', text: `근거리 무기로 잡으면 ${RUSH_TIME}초 동안 이동 속도 +${percent(RUSH_SPEED)}` },
      { name: '마지막 힘', text: `체력 ${percent(LAST_HP)} 이하면 공격력 +${percent(LAST_POWER)}` }
    ]
  }
];

export class CourageTree {
  constructor(world) {
    this.world = world;
    this.steps = new Uint8Array(BRANCHES.length); // 가지마다 찍은 단계 수
    this.reset();
  }

  reset() {
    this.steps.fill(0);
    this.spent = 0;               // 지금까지 쓴 용기
    this.isDue = false;           // 밤을 넘겨 열 차례인지
    this.wait = 0;                // 밤을 넘기고 열 때까지 두는 짬
  }

  /** 아직 쓰지 않은 용기 */
  get courage() {
    return this.world.trials.courage - this.spent;
  }

  has(branch, step) {
    return this.steps[branch] >= step;
  }

  isFull(branch) {
    return this.steps[branch] >= STEP_COUNT;
  }

  /** 그 가지의 다음 단계를 지금 찍을 수 있는지 */
  canPick(branch) {
    return branch in BRANCHES && !this.isFull(branch) && this.courage >= STEP_COSTS[this.steps[branch]];
  }

  get hasPick() {
    return BRANCHES.some((_, branch) => this.canPick(branch));
  }

  /** 밤을 넘겼다 */
  plan() {
    this.isDue = true;
    this.wait = STAR_FALL_TIME;
  }

  /** 지금 화면을 열어야 하는지. 진화와 큰 별 카드를 먼저 고른다 */
  get isReady() {
    return this.isDue && this.wait <= 0 && !this.world.growth.pending && this.hasPick;
  }

  /** 열 차례가 되었는데 찍을 것이 없으면 이번에는 건너뛴다 */
  step(dt) {
    if (!this.isDue) return;
    if (this.wait > 0) this.wait -= dt;
    else if (!this.world.growth.pending && !this.hasPick) this.isDue = false;
  }

  /** 다음 단계를 찍는다. 찍을 수 없으면 false */
  pick(branch) {
    if (!this.canPick(branch)) return false;
    this.spent += STEP_COSTS[this.steps[branch]];
    this.steps[branch]++;
    return true;
  }

  close() {
    this.isDue = false;
  }
}
