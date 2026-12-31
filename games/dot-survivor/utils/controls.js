/**
 * 도트 서바이벌 - 이동 조작: 방향키·WASD와, 누른 자리에 나타나는 조이스틱
 *
 * 지금 어느 쪽으로 가려는지만 안다. 언제 받을지는 index.js가 정한다.
 */

/* ──────────────────────────────────────────
   조절용 수치 (CSS px). style.css의 .ds-stick 크기와 맞춰져 있다
   ────────────────────────────────────────── */
const STICK_RADIUS = 46;
const STICK_DEAD_ZONE = 6;
const STICK_FULL = 30;            // 이만큼 끌면 최고 속도

const UP_KEYS = ['ArrowUp', 'KeyW'];
const DOWN_KEYS = ['ArrowDown', 'KeyS'];
const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];
const MOVE_KEYS = [...UP_KEYS, ...DOWN_KEYS, ...LEFT_KEYS, ...RIGHT_KEYS];

export const isMoveKey = (code) => MOVE_KEYS.includes(code);

export class Controls {
  constructor(root) {
    this.root = root;
    this.stickEl = root.querySelector('#ds-stick');
    this.knobEl = root.querySelector('#ds-stick-knob');
    this.keys = new Set();
    this.stick = null;
  }

  /** 누르고 있던 것을 모두 놓은 것으로 한다 */
  release() {
    this.keys.clear();
    if (this.stick) {
      const { id } = this.stick;
      this.stick = null;          // 먼저 비워야 캡처 해제 알림이 와도 다시 처리하지 않는다
      if (this.root.hasPointerCapture(id)) this.root.releasePointerCapture(id);
    }
    this.stickEl.hidden = true;
  }

  /** 지금 가려는 방향 [x, y]. 방향키와 WASD를 함께 눌러도 한 칸으로 센다 */
  get direction() {
    if (this.stick) return [this.stick.x, this.stick.y];
    const isOn = (codes) => (codes.some((code) => this.keys.has(code)) ? 1 : 0);
    return [isOn(RIGHT_KEYS) - isOn(LEFT_KEYS), isOn(DOWN_KEYS) - isOn(UP_KEYS)];
  }

  pressKey(code) {
    this.keys.add(code);
  }

  releaseKey(e) {
    // 맥에서는 Command를 누른 동안 뗀 키가 알려지지 않으므로 함께 비운다
    if (e.key === 'Meta') this.keys.clear();
    this.keys.delete(e.code);
  }

  /** 조이스틱을 (x, y)에 띄운다. 띄웠으면 true */
  startStick(e, { x, y }) {
    if (this.stick) return false;
    try {
      this.root.setPointerCapture(e.pointerId);
    } catch (err) {
      return false;               // 그새 손을 뗐으면 뗐다는 알림이 오지 않으므로 시작하지 않는다
    }
    this.stick = { id: e.pointerId, baseX: x, baseY: y, x: 0, y: 0 };
    this.stickEl.style.transform = `translate(${x}px, ${y}px)`;
    this.knobEl.style.transform = 'translate(0, 0)';
    this.stickEl.hidden = false;
    return true;
  }

  isHolding(e) {
    return this.stick !== null && this.stick.id === e.pointerId;
  }

  moveStick({ x, y }) {
    const { stick } = this;
    let dx = x - stick.baseX;
    let dy = y - stick.baseY;
    const d = Math.hypot(dx, dy);
    if (d > STICK_RADIUS) {
      // 손가락이 테두리를 넘으면 받침이 따라와, 방향을 바꿀 때 되돌아오는 거리가 짧다
      const over = (d - STICK_RADIUS) / d;
      stick.baseX += dx * over;
      stick.baseY += dy * over;
      dx -= dx * over;
      dy -= dy * over;
      this.stickEl.style.transform = `translate(${stick.baseX}px, ${stick.baseY}px)`;
    }
    this.knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
    const reach = Math.min(d, STICK_RADIUS);
    const power = reach < STICK_DEAD_ZONE ? 0 : Math.min(1, reach / STICK_FULL);
    stick.x = reach ? (dx / reach) * power : 0;
    stick.y = reach ? (dy / reach) * power : 0;
  }

  endStick() {
    this.stick = null;
    this.stickEl.hidden = true;
  }
}
