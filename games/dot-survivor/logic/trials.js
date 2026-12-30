/**
 * 도트 서바이벌 - 시련의 원 (순수 계산 전용)
 *
 * 흐름: 기다림 → 두 원이 함께 나타남 → 한쪽에 1초 머물면 시작 → 안에서 8초를 버티면 성공
 *   - 불리함은 시작한 원 안에 있을 때만 걸린다. 나가거나 끝나면 바로 풀린다.
 *   - 나가 있으면 버틴 시간이 천천히 줄고, 한 번에 3초를 넘기면 실패한다.
 *   - 원의 반지름은 판정과 그림이 같은 값을 쓴다. 주인공의 발밑이 테두리 안이면 안에 있는 것이다.
 */

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const TRIAL_RADIUS = 72;      // 휴대폰 세로 화면의 폭(약 168)에 원 하나가 다 들어오는 크기
export const TRIAL_HOLD_TIME = 8;     // 안에서 버텨야 하는 시간
export const TRIAL_STAY_TIME = 1;     // 이만큼 머물러야 시작한다
export const TRIAL_OFFER_TIME = 15;   // 고르지 않으면 사라지는 시간
export const TRIAL_AWAY_TIME = 3;     // 이보다 오래 나가 있으면 실패
const AWAY_LOSS = 0.5;                // 나가 있는 1초마다 줄어드는 버틴 시간
const FIRST_DELAY = 10;               // 판을 시작하고 처음 나타날 때까지
const NEXT_DELAY = 20;                // 앞의 시련이 끝나거나 사라진 뒤 다시 나타날 때까지

// 불리함의 크기
const DULL_ATTACK = 0.5;
const HEAVY_SPEED = 0.6;
const FRAGILE_DAMAGE = 2;

// 자리 고르기: 주인공을 사이에 두고 마주 보는 두 자리를 여러 후보 중에서 찾는다
const PLACE_GAP_MIN = 26;             // 주인공과 원 테두리 사이
const PLACE_GAP_STEP = 8;
const PLACE_GAP_STEPS = 8;
const PLACE_ANGLE_STEP = 0.1;
const PLACE_ANGLE_STEPS = 9;          // 기준 방향에서 양쪽으로 벌리는 횟수
const PLACE_APART = 12;               // 두 원의 테두리 사이에 두는 최소 간격
const PLACE_VIEW_INSET = 24;          // 원 가운데는 화면 가장자리에서 이만큼 안쪽에 둔다

export const TRIAL_DULL = 0;
export const TRIAL_HEAVY = 1;
export const TRIAL_FRAGILE = 2;
export const TRIAL_KINDS = [
  { name: '무딘 칼날', penalty: '공격력 절반', isHard: false, courage: 1 },
  { name: '무거운 발', penalty: '이동 속도 -40%', isHard: false, courage: 1 },
  { name: '여린 몸', penalty: '받는 피해 2배', isHard: true, courage: 2 }
];

export const TRIAL_WAIT = 0;          // 아무것도 없음
export const TRIAL_OFFER = 1;         // 두 원 중 하나를 고르는 중
export const TRIAL_ACTIVE = 2;        // 시련이 진행 중

// step()이 돌려주는 결과
export const TRIAL_NOTHING = 0;
export const TRIAL_STARTED = 1;
export const TRIAL_CLEARED = 2;
export const TRIAL_FAILED = 3;
export const TRIAL_EXPIRED = 4;
export const TRIAL_APPEARED = 5;

export class Trials {
  constructor() {
    this.kind = new Uint8Array(2);    // 0번은 보통, 1번은 어려움
    this.x = new Float32Array(2);
    this.y = new Float32Array(2);
    this.stay = new Float32Array(2);  // 고르는 중에 머문 시간
    this.reset(true);
  }

  /** isEnabled가 거짓이면(부하 시험) 원이 나오지 않는다 */
  reset(isEnabled) {
    this.isEnabled = isEnabled;
    this.courage = 0;
    this.lastReward = 0;              // 마지막으로 얻은 용기
    this.goTo(TRIAL_WAIT);
    this.timer = FIRST_DELAY;
  }

  goTo(phase) {
    this.phase = phase;
    this.timer = phase === TRIAL_OFFER ? TRIAL_OFFER_TIME : NEXT_DELAY;
    this.age = 0;                     // 지금 단계에 들어온 뒤 흐른 시간
    this.isInside = false;
    this.away = 0;
    if (phase !== TRIAL_ACTIVE) {
      this.active = -1;
      this.held = 0;
      this.stay.fill(0);
    }
  }

  /** index번 원이 지금 보이는지 */
  isShown(index) {
    return this.phase === TRIAL_OFFER || (this.phase === TRIAL_ACTIVE && this.active === index);
  }

  isUnder(kind) {
    return this.phase === TRIAL_ACTIVE && this.isInside && this.kind[this.active] === kind;
  }

  get attackFactor() {
    return this.isUnder(TRIAL_DULL) ? DULL_ATTACK : 1;
  }

  get speedFactor() {
    return this.isUnder(TRIAL_HEAVY) ? HEAVY_SPEED : 1;
  }

  get damageFactor() {
    return this.isUnder(TRIAL_FRAGILE) ? FRAGILE_DAMAGE : 1;
  }

  contains(index, x, y) {
    const dx = x - this.x[index];
    const dy = y - this.y[index];
    return dx * dx + dy * dy <= TRIAL_RADIUS * TRIAL_RADIUS;
  }

  /** dt만큼 진행하고 일어난 일을 돌려준다 */
  step(dt, world) {
    if (!this.isEnabled) return TRIAL_NOTHING;
    this.age += dt;
    if (this.phase === TRIAL_WAIT) {
      this.timer -= dt;
      if (this.timer > 0) return TRIAL_NOTHING;
      this.offer(world);
      return TRIAL_APPEARED;
    }
    return this.phase === TRIAL_OFFER ? this.stepOffer(dt, world) : this.stepActive(dt, world);
  }

  stepOffer(dt, world) {
    this.timer = Math.max(0, this.timer - dt);
    let isStaying = false;
    for (let i = 0; i < 2; i++) {
      if (!this.contains(i, world.x, world.y)) {
        this.stay[i] = 0;
        continue;
      }
      isStaying = true;
      this.stay[i] += dt;
      if (this.stay[i] < TRIAL_STAY_TIME) continue;
      this.goTo(TRIAL_ACTIVE);
      this.active = i;
      this.isInside = true;
      return TRIAL_STARTED;
    }
    // 막 머물기 시작했는데 시간이 다 되어 눈앞에서 사라지는 일은 없게 한다
    if (this.timer > 0 || isStaying) return TRIAL_NOTHING;
    this.goTo(TRIAL_WAIT);
    return TRIAL_EXPIRED;
  }

  stepActive(dt, world) {
    this.isInside = this.contains(this.active, world.x, world.y);
    if (this.isInside) {
      this.away = 0;
      this.held += dt;
      if (this.held < TRIAL_HOLD_TIME) return TRIAL_NOTHING;
      this.lastReward = TRIAL_KINDS[this.kind[this.active]].courage;
      this.courage += this.lastReward;
      this.goTo(TRIAL_WAIT);
      return TRIAL_CLEARED;
    }
    this.away += dt;
    this.held = Math.max(0, this.held - AWAY_LOSS * dt);
    if (this.away <= TRIAL_AWAY_TIME) return TRIAL_NOTHING;
    this.goTo(TRIAL_WAIT);
    return TRIAL_FAILED;
  }

  /** 보통 하나와 어려움 하나를 주인공 양쪽에 놓는다 */
  offer(world) {
    this.goTo(TRIAL_OFFER);
    this.kind[0] = world.random() < 0.5 ? TRIAL_DULL : TRIAL_HEAVY;
    this.kind[1] = TRIAL_FRAGILE;
    // 화면이 긴 쪽으로 나란히 놓아야 둘 다 보인다
    const axis = world.halfH >= world.halfW ? Math.PI / 2 : 0;
    const flip = world.random() < 0.5 ? 0 : Math.PI;
    this.place(0, axis + flip, world);
    this.place(1, axis + flip + Math.PI, world);
  }

  /**
   * 화면 안에서 기준 방향에 가깝고 나무·바위가 없는 자리를 고른다.
   * 모두 막혔으면 가장 덜 막힌 자리를 쓰고, 걸치는 나무·바위를 치워 안에서 갇히지 않게 한다.
   */
  place(index, baseAngle, world) {
    const maxX = Math.max(0, world.halfW - PLACE_VIEW_INSET);
    const maxUp = Math.max(0, world.halfH - PLACE_VIEW_INSET);
    const maxDown = Math.max(0, world.halfDown - PLACE_VIEW_INSET);
    const apart = TRIAL_RADIUS * 2 + PLACE_APART;
    let bestScore = Infinity;
    for (let a = 0; a <= PLACE_ANGLE_STEPS * 2; a++) {
      // 0, +1, -1, +2, -2 … 순서로 벌린다
      const turn = (a % 2 ? 1 : -1) * Math.ceil(a / 2);
      const angle = baseAngle + turn * PLACE_ANGLE_STEP;
      for (let g = 0; g < PLACE_GAP_STEPS; g++) {
        const d = TRIAL_RADIUS + PLACE_GAP_MIN + g * PLACE_GAP_STEP;
        const x = world.x + Math.cos(angle) * d;
        const y = world.y + Math.sin(angle) * d;
        const dx = Math.abs(x - world.x);
        const dy = y - world.y;
        // 겹치는 것이 가장 나쁘고, 그다음이 화면 밖, 그다음이 장애물이다
        let score = a + g + world.decor.countSolids(x, y, TRIAL_RADIUS) * 100;
        if (dx > maxX || dy < -maxUp || dy > maxDown) score += 1000;
        if (index && Math.hypot(x - this.x[0], y - this.y[0]) < apart) score += 10000;
        if (score >= bestScore) continue;
        bestScore = score;
        this.x[index] = x;
        this.y[index] = y;
      }
    }
    world.decor.clearSolids(this.x[index], this.y[index], TRIAL_RADIUS);
  }
}
