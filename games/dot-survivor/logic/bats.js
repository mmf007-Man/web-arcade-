/**
 * 도트 서바이벌 - 그림자 박쥐 (순수 계산 전용)
 *
 * 흐름: 화면 가장자리에 예고 → 그쪽 화면 밖에서 한 무리가 나타남 → 그때 주인공이 있던 쪽으로 곧게 지나감
 *   - 보고 옆으로 비키면 맞지 않고, 가만히 있으면 맞는다. 아주 약하게만 꺾어 끝까지 따라오지는 못한다.
 *   - 날아다니므로 나무·바위·슬라임에 막히지 않고, 주인공과 부딪쳐도 밀려나지 않고 지나간다.
 *   - 화면 밖으로 멀어지면 사라진다. 이때는 처치 수도 별 조각도 늘지 않는다.
 *
 * 박쥐 한 마리는 슬라임과 같은 배열에 담겨 격자, 무기, 치우는 일을 world.js와 함께 쓴다.
 */

import { BAT, BAT_RADIUS, TAU, EVENT_BATS_COME, angleGap } from './constants.js';
import { hpFactor } from './waves.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
const BAT_HP = 14;
export const BAT_DAMAGE = 10;
const BAT_SPEED = 100;            // 주인공(66)보다 빠르다
const BAT_TURN = 0.14;            // 1초에 꺾을 수 있는 각도(라디안)
const BAT_AIM_LIMIT = 1.1;        // 주인공이 이보다 옆으로 벗어나면 더 꺾지 않는다
const FLAP_RATE = 3.2;            // 1초에 날갯짓하는 횟수

// 무리가 오는 때. 첫 무리부터 RAMP_TIME이 지날 때까지 점점 잦아지고 커진다
const FIRST_TIME = 45;
const RAMP_TIME = 200;
const FLOCK_GAPS = [6, 4.5];      // 무리와 무리 사이
const FLOCK_SIZES = [5, 7];
const WARN_TIME = 1;              // 나타나기 전에 가장자리에 알리는 시간
const WARN_LINGER = 0.25;         // 나타난 뒤 화면에 들어올 때까지 예고를 남겨 두는 시간
export const MAX_WARNINGS = 2;

// 무리의 모양: 앞장선 한 마리 뒤로 V자로 벌어지고, 넘치면 뒤에 한 줄이 더 온다
const ROW_SIZE = 5;
const SIDE_GAP = 13;
const BACK_GAP = 12;
const ROW_GAP = 60;
const ROW_HALF_WIDTH = SIDE_GAP * Math.floor(ROW_SIZE / 2);

const VIEW_MARGIN = 14;           // 화면 밖으로 이만큼 떨어져 나온다
const VIEW_MARGIN_BOTTOM = 38;    // 떠 있는 만큼 위로 그리므로 아래쪽에서는 더 멀리서 나와야 갑자기 보이지 않는다
const LEAVE_PASSED = 40;          // 지나친 뒤 화면 밖으로 이보다 멀어지면 사라진다
const LEAVE_AHEAD = 90;           // 다가오던 중이라도 이보다 멀어지면 사라진다

export const MAX_BATS = 14;       // 일반 모드에서 동시에 나올 수 있는 수
const LOAD_SHARE = 0.1;           // 부하 시험에서 박쥐가 차지하는 비율
const LOAD_AIM_SPREAD = 1.2;      // 부하 시험에서 주인공 쪽으로 향하는 방향이 흩어지는 정도

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

export class Bats {
  constructor(world) {
    this.world = world;
    this.count = 0;
    // 예고: 주인공에서 본 방향과 남은 시간. 0이 되면 무리가 나타난다
    this.warnAngle = new Float32Array(MAX_WARNINGS);
    this.warnLeft = new Float32Array(MAX_WARNINGS);
    this.reset();
  }

  reset() {
    this.count = 0;
    this.timer = 0;
    this.flocks = 0;              // 지금까지 예고한 무리의 수
    this.warnLeft.fill(-WARN_LINGER);
  }

  /** index번 예고가 지금 보이는지 */
  isWarning(index) {
    return this.warnLeft[index] > -WARN_LINGER;
  }

  /** 부하 시험에서 유지할 박쥐 수 */
  get loadCount() {
    return Math.round(this.world.loadTarget * LOAD_SHARE);
  }

  step(dt) {
    const { world } = this;
    if (world.loadTarget) {
      while (this.count < this.loadCount) this._addStray();
      return;
    }
    if (world.time < FIRST_TIME || world.ultimates.isScaring) return;
    const ramp = Math.min(1, (world.time - FIRST_TIME) / RAMP_TIME);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer += lerp(FLOCK_GAPS[0], FLOCK_GAPS[1], ramp);
      this._warn();
    }
    for (let i = 0; i < MAX_WARNINGS; i++) {
      if (!this.isWarning(i)) continue;
      const isWaiting = this.warnLeft[i] > 0;
      this.warnLeft[i] -= dt;
      if (isWaiting && this.warnLeft[i] <= 0) {
        this._launch(this.warnAngle[i], Math.round(lerp(FLOCK_SIZES[0], FLOCK_SIZES[1], ramp)));
      }
    }
  }

  /** 용의 포효에 놀라, 예고하던 무리가 오지 않는다 */
  scare() {
    this.warnLeft.fill(-WARN_LINGER);
  }

  _warn() {
    const { world } = this;
    for (let i = 0; i < MAX_WARNINGS; i++) {
      if (this.isWarning(i)) continue;
      this.warnAngle[i] = world.random() * TAU;
      this.warnLeft[i] = WARN_TIME;
      if (!this.flocks) world.emit(EVENT_BATS_COME, world.x, world.y);
      this.flocks++;
      return;
    }
  }

  /** 주인공에서 angle 방향의 화면 밖. half는 무리의 절반 폭이며, 비스듬히 놓여도 모두 화면 밖에 있게 한다 */
  _edgeDistance(angle, half) {
    const { world } = this;
    const c = Math.abs(Math.cos(angle));
    const s = Math.sin(angle);
    const h = s > 0 ? world.halfDown + VIEW_MARGIN_BOTTOM : world.halfH + VIEW_MARGIN;
    const toSide = (world.halfW + VIEW_MARGIN + Math.abs(s) * half) / Math.max(1e-6, c);
    const toEnd = (h + c * half) / Math.max(1e-6, Math.abs(s));
    return Math.min(toSide, toEnd);
  }

  /** angle 방향의 화면 밖에서 지금 주인공이 있는 쪽으로 한 무리를 날린다 */
  _launch(angle, size) {
    const { world } = this;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const start = this._edgeDistance(angle, ROW_HALF_WIDTH);
    for (let n = 0; n < size && this.count < MAX_BATS; n++) {
      const row = Math.floor(n / ROW_SIZE);
      const at = n % ROW_SIZE;
      const side = (at % 2 ? 1 : -1) * Math.ceil(at / 2) * SIDE_GAP;
      const d = start + row * ROW_GAP + Math.ceil(at / 2) * BACK_GAP;
      this._add(world.x + c * d - s * side, world.y + s * d + c * side, angle + Math.PI, -s * side, c * side);
    }
  }

  /** 부하 시험: 화면 밖 아무 곳에서나 한 마리씩 */
  _addStray() {
    const { world } = this;
    const angle = world.random() * TAU;
    const d = this._edgeDistance(angle, 0);
    this._add(
      world.x + Math.cos(angle) * d, world.y + Math.sin(angle) * d,
      angle + Math.PI + (world.random() - 0.5) * LOAD_AIM_SPREAD, 0, 0
    );
  }

  /** 부하 시험: 처음부터 화면 안에 흩어 놓는다 */
  scatter() {
    const { world } = this;
    while (this.count < this.loadCount) {
      this._add(
        world.x + (world.random() * 2 - 1) * world.halfW, world.y + (world.random() * 2 - 1) * world.halfH,
        world.random() * TAU, 0, 0
      );
    }
  }

  /** (offX, offY)는 무리 안에서의 자리. 주인공이 아니라 그 옆을 겨누어, 나는 동안 모양이 흐트러지지 않는다 */
  _add(x, y, angle, offX, offY) {
    const { world } = this;
    const i = world.initEnemy(BAT, BAT_RADIUS, BAT_HP * hpFactor(world.waves.wave), BAT_SPEED);
    this.count++;
    world.putEnemy(i, x, y);
    world.eAngle[i] = angle;
    world.eOffX[i] = offX;
    world.eOffY[i] = offY;
  }

  /** 한 마리를 움직인다. 화면 밖으로 떠났으면 false */
  move(i, dt, slow) {
    const { world } = this;
    const dx = world.x - world.ex[i];
    const dy = world.y - world.ey[i];
    let angle = world.eAngle[i];
    const isAhead = Math.cos(angle) * dx + Math.sin(angle) * dy > 0;
    const out = Math.max(Math.abs(dx) - world.halfW, Math.abs(dy) - (dy < 0 ? world.halfDown : world.halfH));
    if (out > (isAhead ? LEAVE_AHEAD : LEAVE_PASSED)) return false;

    if (isAhead) {
      const gap = angleGap(angle, Math.atan2(dy + world.eOffY[i], dx + world.eOffX[i]));
      if (Math.abs(gap) < BAT_AIM_LIMIT) angle += clamp(-BAT_TURN * dt, gap, BAT_TURN * dt);
      world.eAngle[i] = angle;
    }
    const speed = world.eSpeed[i] * (1 - slow);
    world.ex[i] += (Math.cos(angle) * speed + world.evx[i]) * dt;
    world.ey[i] += (Math.sin(angle) * speed + world.evy[i]) * dt;
    world.eHop[i] = (world.eHop[i] + FLAP_RATE * dt) % 1;
    return true;
  }
}
