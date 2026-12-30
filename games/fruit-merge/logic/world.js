/**
 * 과일 합치기 - 물리와 규칙 (순수 계산 전용)
 *
 * DOM·타이머·저장소를 쓰지 않는다. 화면은 매 프레임 step(dt)을 부르고, bodies를 그대로 그리고,
 * 돌려받은 events로 점수·소리·효과를 처리하면 된다.
 *
 * 물리는 1/480초 고정 간격으로 계산한다. 한 간격의 순서는 다음과 같다.
 *   접촉 찾기 → 합치기 → 중력(과 흔들기) → 접촉 풀기(겹침 밀어내기 포함) → 이동 → 접촉 다시 풀기 → 반발
 * 이동한 뒤 "밀어내기 없이" 한 번 더 푸는 단계가 밀어내느라 생긴 속도를 지운다.
 * 덕분에 합쳐져 갑자기 커진 과일이 이웃을 튕겨 내지 않고 부드럽게 밀기만 한다.
 */

export const WIDTH = 400;
export const HEIGHT = 560;
export const LINE_Y = 100;
export const DROP_Y = 50;
export const RADII = [14, 19, 25, 31, 39, 48, 58, 69, 82, 98];
export const POINTS = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45];
export const VANISH_POINTS = 100;

const MAX_LEVEL = RADII.length - 1;
const MAX_BODIES = 300;

// 시간
const TICK = 1 / 480;
const MAX_DT = 0.1;

// 움직임
const GRAVITY = 2000;
const MAX_SPEED = 2000;
const MAX_SPIN = 60;
const LINEAR_DAMPING = 0.25;
const ANGULAR_DAMPING = 1.5;
const FRICTION = 0.3;
const BOUNCE = 0.14;
const BOUNCE_MIN_SPEED = 80;

// 접촉 풀이
const CONTACT_MARGIN = 5; // 이만큼 떨어진 짝까지 미리 살펴, 빠르게 떨어져도 파고들지 않게 한다
const SOLVE_ITERATIONS = 6;
const RELAX_ITERATIONS = 3;
const PUSH_RATE = 30; // 겹친 깊이를 1초에 이 배율의 속도로 줄인다
const PUSH_SPEED = 320; // 겹친 과일을 밀어내는 최대 속도

// 규칙
const MERGE_GAP = 0.5;
const MERGE_DELAY = 0.08; // 합쳐져 생긴 과일이 다시 합쳐지기까지의 간격
const SETTLE_TIME = 0.25; // 다른 과일이나 바닥에 닿고 이만큼 지나면 자리 잡은 것으로 본다
const SETTLE_MAX_AGE = 3;
const OVERFLOW_TIME = 2;
const OVERFLOW_RECOVER_TIME = 0.4;

// 흔들기
const SHAKE_TIME = 0.85;
const SHAKE_CYCLES = 4; // 그동안 좌우로 오가는 횟수
const SHAKE_SIDE = 14500; // 옆으로 미는 가속도
const SHAKE_LIFT = 6200; // 위로 띄우는 가속도(중력보다 커야 떠오른다)
const SHAKE_TWIST = Math.PI; // 바닥과 위쪽이 엇갈려 밀리는 정도. 그래야 더미가 통째로 움직이지 않고 섞인다
const SHAKE_GRACE = 1.3; // 끝난 뒤 선 넘침을 세지 않는 시간
const MAX_GRACE_STREAK = 3; // 선 넘침을 해결하지 못한 채 잇달아 봐주는 횟수

// 반중력
export const ANTIGRAV_TIME = 4; // 반중력 지속 시간(초)
const ANTIGRAV_MIN_SCALE = -0.06; // 가장 작은 과일(0단계)은 거의 무중력처럼 아주 천천히 뜸
const ANTIGRAV_MAX_SCALE = -2.0; // 가장 큰 과일(최고 단계)은 강하게 위로 파고듦
const ANTIGRAV_GRACE = 2.5; // 반중력 종료 후 바닥에 가라앉을 때까지 데드라인 유예 시간(초)
const ANTIGRAV_DRIFT = 75; // 반중력 시작 시 수평으로 흩어지는 속도(큰 과일이 틈을 비집고 올라가기 쉽게)

// 충돌 소리
const HIT_MIN_SPEED = 110;
const MAX_HITS_PER_STEP = 4;

/** 벽·천장과 바닥. 질량이 무한한 물체로 다뤄 과일끼리의 접촉과 같은 식으로 푼다. */
function createFixed(id, x, y) {
  return { id, level: -1, r: 0, x, y, vx: 0, vy: 0, omega: 0, invMass: 0, speedBefore: 0, speedLimit: 0 };
}
const CEILING = createFixed(-4, 0, 0);
const LEFT_WALL = createFixed(-3, 0, 0);
const RIGHT_WALL = createFixed(-2, WIDTH, 0);
const FLOOR = createFixed(-1, 0, HEIGHT);

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function round(value, digits) {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale || 0; // -0을 0으로
}

function createBody(id, level, x, y) {
  const r = RADII[level];
  return {
    id,
    level,
    r,
    x,
    y,
    vx: 0,
    vy: 0,
    angle: 0,
    omega: 0,
    age: 0,
    // 아래는 내부 계산용
    invMass: 1000 / (r * r), // 질량은 넓이에 비례
    settled: 0, // 처음 무언가에 얹힌 뒤로 지난 시간(아직이면 0)
    mergeDelay: 0,
    speedBefore: 0, // 이번 간격에서 접촉을 풀기 전의 속력
    speedLimit: 0,
  };
}

export class World {
  constructor({ rng = Math.random } = {}) {
    this._rng = rng;
    this._contacts = [];
    this._previous = [];
    this._pool = [];
    this.reset();
  }

  // ==========================================
  // 공개 메서드
  // ==========================================

  reset() {
    this.bodies = [];
    this.overflow = 0;
    this.isOver = false;
    this._nextId = 1;
    this._remainder = 0;
    this._shakeLeft = 0;
    this._graceLeft = 0;
    this._graceStreak = 0;
    this._antiGravLeft = 0;
    this._antiGravGraceLeft = 0;
    this._clearContacts();
  }

  /** 과일을 떨어뜨린다. 게임이 끝났거나 과일이 너무 많으면(300개) null을 준다. */
  spawn(level, x) {
    if (this.isOver || this.bodies.length >= MAX_BODIES) return null;
    const safeLevel = Number.isFinite(level) ? clamp(Math.round(level), 0, MAX_LEVEL) : 0;
    const r = RADII[safeLevel];
    const safeX = clamp(Number.isFinite(x) ? x : WIDTH / 2, r, WIDTH - r);
    const body = createBody(this._nextId++, safeLevel, safeX, DROP_Y);
    // 같은 자리에 계속 떨어뜨려도 과일이 한 줄로 곧게 서지 않게 아주 살짝 흔든다
    const wobble = this._rng() - 0.5;
    body.vx = Number.isFinite(wobble) ? clamp(wobble, -0.5, 0.5) * 3 : 0;
    this.bodies.push(body);
    return body;
  }

  get isShaking() {
    return this._shakeLeft > 0;
  }

  get isAntiGravity() {
    return this._antiGravLeft > 0;
  }

  get antiGravLeft() {
    return this._antiGravLeft;
  }

  /** 상자를 흔든다. 흔드는 중이거나 반중력 중이거나 과일이 없거나 끝난 판이면 false를 준다. */
  shake() {
    if (this.isOver || this.isShaking || this.isAntiGravity || this.bodies.length === 0) return false;
    this._shakeLeft = SHAKE_TIME;
    // 선을 넘긴 채 흔들기만 되풀이해 게임 오버를 끝없이 미루지는 못하게 한다
    if (this._graceStreak < MAX_GRACE_STREAK) {
      this._graceStreak++;
      this._graceLeft = SHAKE_TIME + SHAKE_GRACE;
    }
    return true;
  }

  /** 반중력을 발동한다. 이미 발동 중이거나 흔드는 중이거나 과일이 없거나 끝난 판이면 false를 준다. */
  antiGravity() {
    if (this.isOver || this.isAntiGravity || this.isShaking || this.bodies.length === 0) return false;
    this._antiGravLeft = ANTIGRAV_TIME;
    this._antiGravGraceLeft = 0;
    // 수직으로만 딱 붙지 않고 자연스럽게 섞이도록 수평 속도를 살짝 더한다
    for (const b of this.bodies) {
      const drift = this._rng() - 0.5;
      b.vx += (Number.isFinite(drift) ? clamp(drift, -0.5, 0.5) : 0) * ANTIGRAV_DRIFT;
    }
    return true;
  }

  step(dt) {
    const events = [];
    if (this.isOver || !(dt > 0)) return events;
    const hits = [];
    this._remainder += Math.min(dt, MAX_DT);
    while (this._remainder >= TICK - 1e-9 && !this.isOver) {
      this._remainder = Math.max(0, this._remainder - TICK);
      this._tick(events, hits);
    }
    if (hits.length > MAX_HITS_PER_STEP) {
      hits.sort((a, b) => b.speed - a.speed);
      hits.length = MAX_HITS_PER_STEP;
    }
    for (const hit of hits) events.push(hit);
    return events;
  }

  toJSON() {
    return {
      version: 1,
      nextId: this._nextId,
      overflow: round(this.overflow, 4),
      remainder: round(this._remainder, 6),
      shakeLeft: round(this._shakeLeft, 4),
      graceLeft: round(this._graceLeft, 4),
      graceStreak: this._graceStreak,
      antiGravLeft: round(this._antiGravLeft, 4),
      antiGravGraceLeft: round(this._antiGravGraceLeft, 4),
      bodies: this.bodies.map((b) => ({
        id: b.id,
        level: b.level,
        x: round(b.x, 3),
        y: round(b.y, 3),
        vx: round(b.vx, 2),
        vy: round(b.vy, 2),
        angle: round(b.angle, 4),
        omega: round(b.omega, 4),
        age: round(b.age, 3),
        settled: round(b.settled, 3),
        mergeDelay: round(b.mergeDelay, 4),
      })),
      // 접촉이 받치던 힘까지 저장해야 이어서 할 때 쌓인 과일이 움찔하지 않는다
      contacts: this._contacts
        .filter((c) => c.normalImpulse > 0)
        .map((c) => [c.a.id, c.b.id, round(c.normalImpulse, 3), round(c.tangentImpulse, 3)]),
    };
  }

  load(data) {
    const parsed = parseSave(data);
    if (!parsed) return false;
    this.bodies = parsed.bodies;
    this.overflow = data.overflow;
    this.isOver = data.overflow >= 1;
    this._nextId = data.nextId;
    this._remainder = data.remainder;
    this._shakeLeft = data.shakeLeft;
    this._graceLeft = data.graceLeft;
    this._graceStreak = data.graceStreak;
    this._antiGravLeft = data.antiGravLeft ?? 0;
    this._antiGravGraceLeft = data.antiGravGraceLeft ?? 0;
    this._clearContacts();
    this._restoreContacts(parsed.impulses);
    return true;
  }

  // ==========================================
  // 한 간격 계산
  // ==========================================

  _tick(events, hits) {
    this._findContacts();
    if (this._mergeTouching(events)) this._findContacts();

    const { bodies, _contacts: contacts } = this;
    const isAntiGrav = this.isAntiGravity;
    for (const b of bodies) {
      const ratio = (b.level / MAX_LEVEL) ** 1.3;
      const gravity = isAntiGrav
        ? GRAVITY * (ANTIGRAV_MIN_SCALE + (ANTIGRAV_MAX_SCALE - ANTIGRAV_MIN_SCALE) * ratio)
        : GRAVITY;
      b.vx *= 1 - LINEAR_DAMPING * TICK;
      b.vy = b.vy * (1 - LINEAR_DAMPING * TICK) + gravity * TICK;
      b.omega *= 1 - ANGULAR_DAMPING * TICK;
    }
    if (this.isShaking) this._pushByShake();

    for (const b of bodies) {
      b.speedBefore = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      b.speedLimit = b.speedBefore;
    }
    // 다가오는 속도는 어떤 힘도 걸기 전에 모두 재 둔다(섞이면 받치는 힘을 충돌로 착각한다)
    for (const c of contacts) {
      c.approach = (c.a.vx - c.b.vx) * c.nx + (c.a.vy - c.b.vy) * c.ny;
      // 합쳐질 짝이 간격을 기다리는 동안은 밀어내지 않고 서로 멀어지지도 않게 한다.
      // 그러지 않으면 닿았던 짝이 떨어져 연쇄가 끊긴다
      c.isWaiting = c.a.level === c.b.level && c.gap <= MERGE_GAP;
      if (c.isWaiting) c.normalImpulse = 0;
    }
    for (const c of contacts) warmStart(c);
    for (let i = 0; i < SOLVE_ITERATIONS; i++) {
      for (const c of contacts) solveContact(c, true);
    }
    for (const b of bodies) moveBody(b, this.isAntiGravity);
    for (let i = 0; i < RELAX_ITERATIONS; i++) {
      for (const c of contacts) solveContact(c, false);
    }
    this._bounce(hits);
    for (const b of bodies) limitSpeed(b, b.speedLimit);
    this._updateTimers(events);
  }

  /**
   * 닿았거나 곧 닿을 짝을 모은다.
   * bodies는 항상 id 순서라 접촉 목록도 (a.id, b.id) 순서가 되고,
   * 직전 목록과 나란히 훑기만 하면 같은 짝이 받던 힘을 이어받을 수 있다.
   */
  _findContacts() {
    const previous = this._contacts;
    this._contacts = this._previous;
    this._previous = previous;
    this._cursor = 0;

    const { bodies } = this;
    const count = bodies.length;
    for (let i = 0; i < count; i++) {
      const a = bodies[i];
      const { x, y, r } = a;
      // CEILING(-4)은 LEFT_WALL(-3)보다 id가 작으므로 반드시 먼저 검사해 오름차순을 유지한다
      if (this.isAntiGravity && y - r < CONTACT_MARGIN) this._addContact(a, CEILING, 0, -1, y - r);
      if (x - r < CONTACT_MARGIN) this._addContact(a, LEFT_WALL, -1, 0, x - r);
      if (WIDTH - x - r < CONTACT_MARGIN) this._addContact(a, RIGHT_WALL, 1, 0, WIDTH - x - r);
      if (HEIGHT - y - r < CONTACT_MARGIN) this._addContact(a, FLOOR, 0, 1, HEIGHT - y - r);
      for (let j = i + 1; j < count; j++) {
        const b = bodies[j];
        const reach = r + b.r + CONTACT_MARGIN;
        const dx = b.x - x;
        if (dx >= reach || dx <= -reach) continue;
        const dy = b.y - y;
        const squared = dx * dx + dy * dy;
        if (squared >= reach * reach) continue;
        const distance = Math.sqrt(squared);
        const gap = distance - r - b.r;
        // 중심이 완전히 같으면 방향을 정할 수 없으므로 위아래로 벌린다
        if (distance < 1e-6) this._addContact(a, b, 0, -1, gap);
        else this._addContact(a, b, dx / distance, dy / distance, gap);
      }
    }
    for (const c of previous) this._pool.push(c);
    previous.length = 0;
  }

  _addContact(a, b, nx, ny, gap) {
    const c = this._pool.pop() || createContact();
    c.a = a;
    c.b = b;
    c.nx = nx;
    c.ny = ny;
    c.gap = gap;
    c.normalImpulse = 0;
    c.tangentImpulse = 0;

    const previous = this._previous;
    while (this._cursor < previous.length) {
      const old = previous[this._cursor];
      if (old.a.id > a.id || (old.a.id === a.id && old.b.id > b.id)) break;
      this._cursor++;
      if (old.a.id === a.id && old.b.id === b.id) {
        c.normalImpulse = old.normalImpulse;
        c.tangentImpulse = old.tangentImpulse;
        break;
      }
    }
    this._contacts.push(c);
  }

  _clearContacts() {
    for (const list of [this._contacts, this._previous]) {
      for (const c of list) this._pool.push(c);
      list.length = 0;
    }
  }

  _restoreContacts(impulses) {
    this._findContacts();
    for (const c of this._contacts) {
      const saved = impulses.get(`${c.a.id}:${c.b.id}`);
      if (saved) [c.normalImpulse, c.tangentImpulse] = saved;
    }
  }

  /** 좌우로 번갈아 밀면서 한 번 오갈 때마다 두 번 띄운다. 처음과 끝은 약하게 해 부드럽게 잇는다. */
  _pushByShake() {
    const progress = 1 - this._shakeLeft / SHAKE_TIME;
    const strength = Math.sin(Math.PI * progress);
    const phase = 2 * Math.PI * SHAKE_CYCLES * progress;
    const lift = SHAKE_LIFT * strength * Math.sin(phase) ** 2 * TICK;
    for (const b of this.bodies) {
      const twist = SHAKE_TWIST * (1 - b.y / HEIGHT);
      b.vx += SHAKE_SIDE * strength * Math.sin(phase + twist) * TICK;
      // 과일 윗면이 선을 넘지 않을 만큼만 띄우고, 이미 넘은 과일은 솟는 속도를 줄인다
      const room = b.y - b.r - LINE_Y;
      if (room > 0) b.vy = Math.max(b.vy - lift, Math.min(b.vy, -Math.sqrt(2 * GRAVITY * room)));
      else if (b.vy < 0) b.vy *= 0.9;
    }
    this._shakeLeft = this._shakeLeft > TICK + 1e-9 ? this._shakeLeft - TICK : 0;
  }

  // ==========================================
  // 합치기
  // ==========================================

  /** 닿아 있는 같은 과일을 합친다. 가장 가까이 붙은 짝부터, 한 과일은 한 번만. */
  _mergeTouching(events) {
    const pairs = this._contacts.filter((c) => c.gap <= MERGE_GAP
      && c.a.level === c.b.level && c.a.mergeDelay <= 0 && c.b.mergeDelay <= 0);
    if (pairs.length === 0) return false;
    pairs.sort((p, q) => p.gap - q.gap);

    const used = new Set();
    for (const { a, b } of pairs) {
      if (used.has(a) || used.has(b)) continue;
      used.add(a).add(b);
      events.push(this._merge(a, b));
    }
    this.bodies = this.bodies.filter((body) => !used.has(body));
    return true;
  }

  _merge(a, b) {
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    const from = [a.id, b.id];
    if (a.level === MAX_LEVEL) {
      return { type: 'vanish', x, y, r: a.r, points: VANISH_POINTS, from };
    }
    const level = a.level + 1;
    const r = RADII[level];
    const yClamped = this.isAntiGravity ? clamp(y, r, HEIGHT - r) : Math.min(y, HEIGHT - r);
    const body = createBody(this._nextId++, level, clamp(x, r, WIDTH - r), yClamped);
    body.vx = (a.vx + b.vx) / 2;
    body.vy = (a.vy + b.vy) / 2;
    body.angle = a.angle;
    body.omega = (a.omega + b.omega) / 2;
    body.settled = Math.max(a.settled, b.settled);
    body.mergeDelay = MERGE_DELAY;
    this.bodies.push(body);
    return {
      type: 'merge', level, x: body.x, y: body.y, r, points: POINTS[level], from, id: body.id,
    };
  }

  // ==========================================
  // 반발과 시간에 따른 상태
  // ==========================================

  _bounce(hits) {
    for (const c of this._contacts) {
      if (c.normalImpulse <= 0) continue;
      const { a, b, nx, ny, approach } = c;
      // 부딪힌 상대보다 빨라질 수는 없다. 무거운 과일 틈에 낀 작은 과일이 튀어 나가는 것을 막는다
      a.speedLimit = Math.max(a.speedLimit, b.speedBefore);
      if (b.id >= 0) b.speedLimit = Math.max(b.speedLimit, a.speedBefore);
      // 옆 벽에 스친 것은 얹힌 것으로 치지 않는다
      if (b.id >= 0 || b === FLOOR) {
        if (a.settled === 0) a.settled = TICK;
        if (b.id >= 0 && b.settled === 0) b.settled = TICK;
      }
      // 곧 합쳐질 짝은 튕기지 않게 그대로 붙여 둔다
      if (approach < BOUNCE_MIN_SPEED || a.level === b.level) continue;

      const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      const impulse = (approach * BOUNCE - speed) / (a.invMass + b.invMass);
      if (impulse > 0) applyNormal(c, impulse);
      if (approach >= HIT_MIN_SPEED) {
        const isFasterB = b.speedBefore > a.speedBefore;
        hits.push({
          type: 'hit',
          x: a.x + nx * a.r,
          y: a.y + ny * a.r,
          speed: approach,
          level: isFasterB ? b.level : a.level,
        });
      }
    }
  }

  _updateTimers(events) {
    let isAbove = false;
    for (const b of this.bodies) {
      b.age += TICK;
      if (b.mergeDelay > 0) b.mergeDelay = Math.max(0, b.mergeDelay - TICK);
      if (b.settled > 0) b.settled += TICK;
      if (b.y - b.r < LINE_Y && (b.settled >= SETTLE_TIME || b.age >= SETTLE_MAX_AGE)) {
        isAbove = true;
      }
    }
    if (this._antiGravLeft > 0) {
      if (this._antiGravLeft > TICK + 1e-9) {
        this._antiGravLeft -= TICK;
      } else {
        this._antiGravLeft = 0;
        this._antiGravGraceLeft = ANTIGRAV_GRACE;
        events.push({ type: 'antiGravEnd' });
      }
    } else if (this._antiGravGraceLeft > 0) {
      this._antiGravGraceLeft = Math.max(0, this._antiGravGraceLeft - TICK);
    }
    if (!isAbove || this.isAntiGravity) {
      this.overflow = Math.max(0, this.overflow - TICK / OVERFLOW_RECOVER_TIME);
    } else if (this._graceLeft <= 0 && this._antiGravGraceLeft <= 0) {
      this.overflow += TICK / OVERFLOW_TIME;
      if (this.overflow > 1 - 1e-9) {
        this.overflow = 1;
        this.isOver = true;
      }
    }
    if (this._graceLeft > 0) this._graceLeft = Math.max(0, this._graceLeft - TICK);
    else if (!isAbove && this.overflow === 0) this._graceStreak = 0;
  }
}

// ==========================================
// 접촉 풀이
// ==========================================

function createContact() {
  return {
    a: null,
    b: null,
    nx: 0, // a에서 b로 향하는 방향
    ny: 0,
    gap: 0, // 음수면 겹친 깊이
    normalImpulse: 0,
    tangentImpulse: 0,
    approach: 0, // 풀기 전에 서로 다가오던 속도
    isWaiting: false,
  };
}

function applyNormal(c, impulse) {
  const { a, b } = c;
  const px = c.nx * impulse;
  const py = c.ny * impulse;
  a.vx -= px * a.invMass;
  a.vy -= py * a.invMass;
  if (b.invMass > 0) {
    b.vx += px * b.invMass;
    b.vy += py * b.invMass;
  }
}

/** 접선 방향은 (-ny, nx). 꽉 찬 원은 관성이 m·r²/2라 표면 회전 속도가 2·invMass만큼 바뀐다. */
function applyTangent(c, impulse) {
  const { a, b } = c;
  const px = -c.ny * impulse;
  const py = c.nx * impulse;
  a.vx -= px * a.invMass;
  a.vy -= py * a.invMass;
  a.omega -= (2 * a.invMass * impulse) / a.r;
  if (b.invMass > 0) {
    b.vx += px * b.invMass;
    b.vy += py * b.invMass;
    b.omega -= (2 * b.invMass * impulse) / b.r;
  }
}

/** 직전 간격에서 받치던 힘을 먼저 걸어 풀이를 빨리 모은다. */
function warmStart(c) {
  if (c.normalImpulse > 0) {
    applyNormal(c, c.normalImpulse);
    applyTangent(c, c.tangentImpulse);
  }
}

function solveContact(c, canPush) {
  const { a, b, nx, ny } = c;
  const invMass = a.invMass + b.invMass;
  const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (c.isWaiting) {
    if (speed > 0) applyNormal(c, -speed / invMass);
    return;
  }

  // 이미 움직인 뒤에도 쓰므로 간격은 지금 위치로 다시 잰다
  const gap = (b.x - a.x) * nx + (b.y - a.y) * ny - a.r - b.r;
  let target = 0;
  if (gap > 0) {
    target = gap / TICK; // 아직 떨어져 있으면 딱 닿을 만큼만 다가가게 한다
  } else if (canPush) {
    target = Math.max(PUSH_RATE * gap, -PUSH_SPEED);
  }
  const normal = Math.max(0, c.normalImpulse - (speed + target) / invMass);
  applyNormal(c, normal - c.normalImpulse);
  c.normalImpulse = normal;

  // 마찰: 닿은 면이 미끄러지는 속도를 없애되, 누르는 힘에 비례한 만큼까지만
  const slide = (a.vx - b.vx) * ny + (b.vy - a.vy) * nx - a.omega * a.r - b.omega * b.r;
  const limit = FRICTION * normal;
  const tangent = clamp(c.tangentImpulse - slide / (3 * invMass), -limit, limit);
  applyTangent(c, tangent - c.tangentImpulse);
  c.tangentImpulse = tangent;
}

function limitSpeed(b, limit) {
  const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  if (speed > limit) {
    b.vx *= limit / speed;
    b.vy *= limit / speed;
  }
}

function moveBody(b, hasCeiling) {
  limitSpeed(b, MAX_SPEED);
  b.omega = clamp(b.omega, -MAX_SPIN, MAX_SPIN);
  b.x = clamp(b.x + b.vx * TICK, b.r, WIDTH - b.r);
  b.y = clamp(b.y + b.vy * TICK, hasCeiling ? b.r : -HEIGHT, HEIGHT - b.r);
  b.angle = (b.angle + b.omega * TICK) % (2 * Math.PI);
}

// ==========================================
// 저장 데이터 검사
// ==========================================

function isInRange(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max;
}

function parseBody(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const { id, level } = raw;
  if (!Number.isInteger(level) || level < 0 || level > MAX_LEVEL) return null;
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const r = RADII[level];
  const isValid = isInRange(raw.x, r - 1, WIDTH - r + 1)
    && isInRange(raw.y, -HEIGHT, HEIGHT - r + 1)
    && isInRange(raw.vx, -MAX_SPEED * 2, MAX_SPEED * 2)
    && isInRange(raw.vy, -MAX_SPEED * 2, MAX_SPEED * 2)
    && isInRange(raw.angle, -7, 7)
    && isInRange(raw.omega, -MAX_SPIN * 10, MAX_SPIN * 10)
    && isInRange(raw.age, 0, Number.MAX_SAFE_INTEGER)
    && isInRange(raw.settled, 0, Number.MAX_SAFE_INTEGER)
    && isInRange(raw.mergeDelay, 0, MERGE_DELAY);
  if (!isValid) return null;

  const body = createBody(id, level, clamp(raw.x, r, WIDTH - r), Math.min(raw.y, HEIGHT - r));
  body.vx = raw.vx;
  body.vy = raw.vy;
  body.angle = raw.angle;
  body.omega = raw.omega;
  body.age = raw.age;
  body.settled = raw.settled;
  body.mergeDelay = raw.mergeDelay;
  return body;
}

/** 저장 데이터를 검사하고 과일과 접촉 정보를 만들어 준다. 하나라도 틀리면 null. */
function parseSave(data) {
  if (!data || typeof data !== 'object' || data.version !== 1) return null;
  if (!Array.isArray(data.bodies) || data.bodies.length > MAX_BODIES) return null;
  const isValid = isInRange(data.overflow, 0, 1)
    && isInRange(data.remainder, 0, TICK)
    && isInRange(data.shakeLeft, 0, SHAKE_TIME)
    && isInRange(data.graceLeft, 0, SHAKE_TIME + SHAKE_GRACE)
    && Number.isInteger(data.graceStreak)
    && isInRange(data.graceStreak, 0, MAX_GRACE_STREAK)
    && (data.antiGravLeft === undefined || isInRange(data.antiGravLeft, 0, ANTIGRAV_TIME))
    && (data.antiGravGraceLeft === undefined || isInRange(data.antiGravGraceLeft, 0, ANTIGRAV_GRACE));
  if (!isValid) return null;

  const bodies = [];
  let lastId = 0;
  for (const raw of data.bodies) {
    const body = parseBody(raw);
    // 접촉 목록이 id 순서에 기대므로 순서가 어긋나거나 겹친 id도 받지 않는다
    if (!body || body.id <= lastId) return null;
    lastId = body.id;
    bodies.push(body);
  }
  if (!Number.isSafeInteger(data.nextId) || data.nextId <= lastId) return null;

  // 받치던 힘은 없어도 이어 할 수 있는 보조 정보라, 이상한 항목만 버린다
  const impulses = new Map();
  if (Array.isArray(data.contacts) && data.contacts.length <= MAX_BODIES * 8) {
    for (const entry of data.contacts) {
      if (!Array.isArray(entry)) continue;
      const [idA, idB, normal, tangent] = entry;
      if (!isInRange(normal, 0, 1e5)) continue;
      const limit = FRICTION * normal + 0.01;
      if (!isInRange(tangent, -limit, limit)) continue;
      impulses.set(`${idA}:${idB}`, [normal, tangent]);
    }
  }
  return { bodies, impulses };
}
