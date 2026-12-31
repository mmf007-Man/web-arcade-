/**
 * 도트 서바이벌 - 필살기 버튼과 남은 시간 (화면 오른쪽 아래)
 *
 * 지닌 것만 보이고, 하나를 써도 다른 버튼의 자리는 그대로다. 언제 쓸 수 있는지는 index.js가 정한다.
 *
 * 다른 손가락으로 조이스틱을 잡고 있어도 쓸 수 있어야 한다. 두 번째 손가락에는 click이 오지 않을 수 있으므로
 * 누르는 순간(pointerdown)에 바로 쓴다. 화면 낭독기와 엔터 키는 포인터 없는 click(detail이 0)으로 따로 받는다.
 */

import { SONG, BLESSING } from '../logic/ids.js';
import { ULTIMATE_OF, MAX_HELD, BLESSING_WARN } from '../logic/ultimates.js';
import { gearIcon } from './gear-icons.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const KEY_LABELS = ['Q', 'E'];
const CLICK_GAP_MS = 700;         // 누른 지 이만큼 안에 오는 click은 같은 손가락의 것으로 보고 넘긴다

const KEY_SLOTS = { KeyQ: 0, KeyE: 1 };

/** 이 키로 쓰는 칸의 번호. 필살기 키가 아니면 undefined */
export const ultimateSlot = (code) => KEY_SLOTS[code];

export class UltimateView {
  /** onUse(칸 번호) */
  constructor(root, { onUse }) {
    this.onUse = onUse;
    this.el = document.createElement('div');
    this.el.className = 'ds-ults';
    this.el.id = 'ds-ults';
    this.el.hidden = true;
    this.el.innerHTML = '<div class="ds-ult-times" id="ds-ult-times"></div>';
    root.appendChild(this.el);
    this.timesEl = this.el.querySelector('#ds-ult-times');
    this.timers = [SONG, BLESSING].map((id) => this._createTimer(id));
    this.slots = Array.from({ length: MAX_HELD }, (_, slot) => this._createSlot(slot));

    this.isShown = false;
    this.isMoved = true;          // 자리를 다시 재야 하는지
    this.viewW = 0;
    this.viewH = 0;
    this.area = { left: 0, top: 0, width: 0, height: 0 };
  }

  _createTimer(id) {
    const el = document.createElement('span');
    el.className = 'ds-ult-time';
    el.hidden = true;
    el.innerHTML = `${gearIcon(id)}<b></b>`;
    this.timesEl.appendChild(el);
    return { el, textEl: el.querySelector('b'), seconds: 0 };
  }

  _createSlot(slot) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ds-ult';
    el.hidden = true;
    el.style.gridColumn = String(slot + 1);
    this.el.appendChild(el);

    // 요소와 함께 사라지는 리스너
    let pressedAt = -Infinity;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      pressedAt = performance.now();
      this.onUse(slot);
    });
    el.addEventListener('click', (e) => {
      if (e.detail === 0 && performance.now() - pressedAt > CLICK_GAP_MS) this.onUse(slot);
    });
    el.addEventListener('mousedown', (e) => e.preventDefault()); // 초점이 남아 엔터에 또 눌리지 않게 한다
    return { el, id: -1 };
  }

  clear() {
    this.slots.forEach((slot) => this._setSlot(slot, -1));
    this.timers.forEach((timer) => this._setTimer(timer, 0));
    this._refresh();
  }

  /** 값이 바뀔 때만 DOM을 고친다 */
  update({ held, songLeft, blessingLeft }) {
    for (let i = 0; i < this.slots.length; i++) this._setSlot(this.slots[i], held[i], KEY_LABELS[i]);
    this._setTimer(this.timers[0], songLeft);
    this._setTimer(this.timers[1], blessingLeft, blessingLeft <= BLESSING_WARN);
    this._refresh();
  }

  _setSlot(slot, id, key) {
    if (slot.id === id) return;
    slot.id = id;
    this.isMoved = true;
    slot.el.hidden = id < 0;
    if (id < 0) return;           // 누르는 도중일 수 있으므로 내용은 두고 숨기기만 한다
    slot.el.innerHTML = `${gearIcon(id)}<span class="ds-ult-key" aria-hidden="true">${key}</span>`;
    slot.el.setAttribute('aria-label', `${ULTIMATE_OF[id].name} 쓰기`);
    slot.el.setAttribute('aria-keyshortcuts', key);
  }

  _setTimer(timer, left, isLast = false) {
    const seconds = Math.ceil(left);
    if (timer.seconds === seconds) return;
    if (!timer.seconds !== !seconds) this.isMoved = true;
    timer.seconds = seconds;
    timer.el.hidden = !seconds;
    timer.el.classList.toggle('last', isLast);
    timer.textEl.textContent = `${seconds}초`;
  }

  _refresh() {
    if (!this.isMoved) return;
    this.isShown = this.slots.some(({ id }) => id >= 0) || this.timers.some(({ seconds }) => seconds > 0);
    this.el.hidden = !this.isShown;
  }

  /** 지금 차지한 자리. 글자표, 방향 표시, 알림이 비켜 가는 데 쓴다. 아무것도 없으면 null */
  box(viewW, viewH) {
    if (this.isMoved || viewW !== this.viewW || viewH !== this.viewH) {
      this.isMoved = false;
      this.viewW = viewW;
      this.viewH = viewH;
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = this.el;
      Object.assign(this.area, { left, top, width, height });
    }
    return this.isShown ? this.area : null;
  }
}
