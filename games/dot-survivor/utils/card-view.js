/**
 * 도트 서바이벌 - 시간을 멈추고 카드를 고르게 하는 화면의 틀
 *
 * 레벨업(level-up-view.js), 무기 진화(evolution-view.js), 펫(pet-view.js), 별 상인(shop-view.js),
 * 용기의 나무(tree-view.js)가 함께 쓴다. 입력 보호, 터치, 키보드 규칙이 같다.
 * 물려받는 쪽은 카드 버튼에 data-index를 붙여 cardsEl에 그리고, 고른 번호를 onPick(번호)으로 받는다.
 *
 * 잘못 고르지 않게 하는 장치
 *   - 열리거나 카드가 바뀐 직후에는 잠깐 입력을 받지 않는다.
 *   - 카드 위에서 누르기 시작한 손가락만 인정한다. 이동하던 손가락을 카드 위에서 떼도 골라지지 않는다.
 */

import { GEAR, MAX_ATTACKS, MAX_DEFENSES, MAX_SUPPORTS, ATTACK_IDS, DEFENSE_IDS, SUPPORT_IDS } from '../logic/gear.js';
import { EVOLUTIONS } from '../logic/evolutions.js';
import { PET_OF } from '../logic/pets.js';
import { gearIcon, evolutionIcon } from './gear-icons.js';
import { petIcon } from './pet-icons.js';

const PICK_KEYS = {
  Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3
};
const MOVE_STEPS = {
  ArrowLeft: -1, ArrowUp: -1, KeyA: -1, KeyW: -1, ArrowRight: 1, ArrowDown: 1, KeyD: 1, KeyS: 1
};
const CONFIRM_KEYS = ['Enter', 'NumpadEnter', 'Space'];

export class CardView {
  /** name은 id와 클래스에 붙는 이름, head와 foot은 카드 위아래에 넣는 HTML */
  constructor(root, name, { head, foot, onPick }) {
    this.onPick = onPick;
    this.isOpen = false;
    this.guardUntil = 0;
    this.pressed = null;          // 지금 누르기 시작한 버튼
    this.extraButtons = [];       // 카드가 아니지만 초점을 두고 누를 수 있는 버튼
    this.pets = null;             // 가진 것 줄에 함께 보일 펫(logic/pets.js). 없으면 넣지 않는다

    this.el = document.createElement('div');
    this.el.className = `ds-overlay ds-level ds-${name}`;
    this.el.id = `ds-${name}`;
    this.el.hidden = true;
    this.el.tabIndex = -1;
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-modal', 'true');
    this.el.setAttribute('aria-labelledby', `ds-${name}-title`);
    this.el.innerHTML = `
      <div class="ds-level-head">
        ${head}
        <h2 class="ds-title" id="ds-${name}-title"></h2>
        <span class="ds-sub" id="ds-${name}-sub"></span>
      </div>
      <div class="ds-level-cards" id="ds-${name}-cards"></div>
      <div class="ds-level-foot">
        <div class="ds-level-owned" id="ds-${name}-owned"></div>
        ${foot}
      </div>
    `;
    root.appendChild(this.el);
    this.titleEl = this.el.querySelector(`#ds-${name}-title`);
    this.subEl = this.el.querySelector(`#ds-${name}-sub`);
    this.cardsEl = this.el.querySelector(`#ds-${name}-cards`);
    this.ownedEl = this.el.querySelector(`#ds-${name}-owned`);

    // 요소와 함께 사라지는 리스너
    this.el.addEventListener('pointerdown', (e) => {
      this.pressed = this._isGuarded() ? null : e.target.closest('button');
    });
    this.el.addEventListener('click', (e) => this._handleClick(e));
  }

  _isGuarded() {
    return performance.now() < this.guardUntil;
  }

  /** 내용을 다 그린 뒤에 부른다. withKeys면 첫 카드에 초점을 둔다 */
  _reveal(withKeys, guardMs) {
    this.isOpen = true;
    this.el.hidden = false;
    this.guardUntil = performance.now() + guardMs;
    this.pressed = null;
    if (withKeys) this._select(0);
    else this.el.focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.pressed = null;
    if (this.el.contains(document.activeElement)) document.activeElement.blur();
    this.el.hidden = true;
  }

  /** 가진 것. 진화한 무기는 그림이 바뀌고 레벨 자리에 별이 붙는다 */
  _renderOwned(growth) {
    this.ownedEl.innerHTML = this._slotsHtml(growth, '공격', ATTACK_IDS, MAX_ATTACKS) +
      this._slotsHtml(growth, '방어', DEFENSE_IDS, MAX_DEFENSES) +
      this._slotsHtml(growth, '보조', SUPPORT_IDS, MAX_SUPPORTS) + this._petsHtml();
  }

  /** 함께 다니는 펫과 단계. 자리가 모자란 화면에서는 style.css가 감춘다 */
  _petsHtml() {
    const { pets } = this;
    if (!pets || (pets.attackId < 0 && pets.guardId < 0)) return '';
    const cells = [pets.attackId, pets.guardId].map((id) => {
      if (id < 0) return '<span class="ds-slot empty" role="img" aria-label="빈 칸"></span>';
      const { name } = PET_OF[id];
      return `<span class="ds-slot" role="img" aria-label="${name} ${pets.stage}단계"
        title="${name}">${petIcon(id)}<b>${pets.stage}</b></span>`;
    });
    return `<span class="ds-slots ds-slots-pet"><span class="ds-slots-label">펫</span>${cells.join('')}</span>`;
  }

  _slotsHtml(growth, label, ids, slots) {
    const owned = ids.filter((id) => growth.levels[id] > 0);
    const cells = Array.from({ length: slots }, (_, i) => {
      const id = owned[i];
      if (id === undefined) return '<span class="ds-slot empty" role="img" aria-label="빈 칸"></span>';
      if (growth.evolved.has(id)) {
        const { name } = EVOLUTIONS[id];
        return `<span class="ds-slot evolved" role="img" aria-label="${name}, 진화함"
          title="${name}">${evolutionIcon(id)}<b>★</b></span>`;
      }
      const level = growth.levels[id];
      return `<span class="ds-slot" role="img" aria-label="${GEAR[id].name} ${level}레벨"
        title="${GEAR[id].name}">${gearIcon(id)}<b>${level}</b></span>`;
    });
    return `<span class="ds-slots"><span class="ds-slots-label">${label}</span>${cells.join('')}</span>`;
  }

  /** 화살표 키로 오가는 버튼. 카드가 아닌 것이 섞인 화면은 이것을 바꿔 쓴다 */
  _cards() {
    return [...this.cardsEl.children];
  }

  /** 숫자 키 n(0부터)으로 고르는 버튼 */
  _cardOfKey(n) {
    return this._cards()[n];
  }

  _select(index) {
    const card = this._cards()[index];
    if (card) card.focus({ preventScroll: true });
  }

  /** 버튼이 하는 일을 한다. 막 열렸을 때는 무시한다 */
  _activate(button) {
    if (!this.isOpen || this._isGuarded() || button.disabled) return;
    this._press(button);
  }

  /** 카드가 아닌 버튼이 있는 화면은 이것을 바꿔 쓴다 */
  _press(button) {
    this.onPick(Number(button.dataset.index));
  }

  _handleClick(e) {
    const button = e.target.closest('button');
    const { pressed } = this;
    this.pressed = null;
    // detail이 0이면 화면 낭독기처럼 포인터 없이 누른 것이다
    if (!button || (e.detail !== 0 && button !== pressed)) return;
    this._activate(button);
  }

  /** 카드 화면이 쓰는 키면 처리하고 true */
  handleKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const cards = this._cards();
    const focused = document.activeElement;
    if (e.code in PICK_KEYS) {
      const card = this._cardOfKey(PICK_KEYS[e.code]);
      if (!e.repeat && card) this._activate(card);
    } else if (e.code in MOVE_STEPS) {
      if (!e.repeat) {
        const at = cards.indexOf(focused);
        this._select(at < 0 ? 0 : (at + MOVE_STEPS[e.code] + cards.length) % cards.length);
      }
    } else if (CONFIRM_KEYS.includes(e.code)) {
      // 무엇이 골라졌는지 보이지 않을 때는 고르지 않고 첫 카드를 표시만 한다
      if (e.repeat) return true;
      if (cards.includes(focused) || this.extraButtons.includes(focused)) this._activate(focused);
      else this._select(0);
    } else {
      return false;
    }
    return true;
  }
}
