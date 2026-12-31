/**
 * 도트 서바이벌 - 용기의 나무 화면
 *
 * 밤을 넘기면 시간을 멈추고 연다. 세 가지가 아래에서 위로 자라며, 가지마다 다음 단계 하나만 누를 수 있다.
 * 찍은 것, 찍을 수 있는 것, 용기가 모자란 것, 잠긴 것을 색뿐 아니라 테두리와 글자로도 구분한다.
 * 규칙은 logic/courage-tree.js가, 입력과 화면의 틀은 card-view.js가 맡는다.
 */

import { BRANCHES, STEP_COSTS, STEP_COUNT } from '../logic/courage-tree.js';
import { CardView } from './card-view.js';
import { BRANCH_ICONS, COURAGE_ICON, iconSvg } from './icons.js';

/* ──────────────────────────────────────────
   조절용 수치 (밀리초)
   ────────────────────────────────────────── */
const OPEN_GUARD_MS = 450;
const PICK_GUARD_MS = 250;

const BRANCH_CLASSES = ['wind', 'hunter', 'valor'];

export class TreeView extends CardView {
  /** onPick(가지 번호), onClose() */
  constructor(root, { onPick, onClose }) {
    super(root, 'tree', {
      head: '',
      foot: '<button type="button" class="ds-reroll ds-tree-close" id="ds-tree-close"></button>',
      onPick
    });
    this.onClose = onClose;
    this.closeBtn = this.el.querySelector('#ds-tree-close');
    this.cardsEl.className = 'ds-tree-steps';
    this.ownedEl.className = 'ds-tree-courage';
    this.titleEl.textContent = '용기의 나무';
  }

  open(tree, withKeys) {
    this._render(tree);
    this._reveal(withKeys, OPEN_GUARD_MS);
  }

  /** 찍은 뒤에 다시 그린다. 방금 찍은 가지를 이어서 찍을 수 있으면 그대로 가리킨다 */
  refresh(tree, branch, withKeys) {
    this._render(tree);
    this._reveal(false, PICK_GUARD_MS);
    if (withKeys) (this._openStep(branch) ?? this._cards()[0]).focus({ preventScroll: true });
  }

  _render(tree) {
    const { courage, hasPick } = tree;
    this.subEl.textContent = hasPick ? '찍을 능력을 눌러요' : '다음 밤에 또 만나요';
    this.ownedEl.innerHTML = `${iconSvg(COURAGE_ICON, 'ds-pixel')}가진 용기 <b>${courage}</b>`;
    this.closeBtn.textContent = hasPick ? '모아 두기' : '계속하기';
    this.cardsEl.innerHTML = BRANCHES.map((branch, b) => this._branchHtml(tree, branch, b)).join('') +
      '<span class="ds-tree-trunk" aria-hidden="true"></span>';
  }

  /** 한 가지. 화면에서는 아래가 1단계지만, 읽는 차례대로 1단계부터 적는다 */
  _branchHtml(tree, { name, hint, steps }, b) {
    const label = `
      <span class="ds-tree-branch ${BRANCH_CLASSES[b]}" style="grid-area: ${STEP_COUNT + 1} / ${b + 1};">
        ${iconSvg(BRANCH_ICONS[b], 'ds-pixel')}<b>${name}</b><small>${hint}</small>
      </span>`;
    return label + steps.map((step, s) => this._stepHtml(tree, step, b, s)).join('');
  }

  _stepHtml(tree, { name, text }, b, s) {
    const cost = STEP_COSTS[s];
    const taken = tree.steps[b];
    let state = 'locked';
    let badge = `잠김 · 용기 ${cost}`;
    if (s < taken) {
      state = 'taken';
      badge = '찍음';
    } else if (s === taken) {
      const isOpen = tree.canPick(b);
      state = isOpen ? 'open' : 'poor';
      badge = isOpen ? `용기 ${cost}` : `용기 ${cost} (${cost - tree.courage} 부족)`;
    }
    const isOpen = state === 'open';
    const tag = isOpen ? 'button' : 'div';
    return `
      <${tag} ${isOpen ? `type="button" data-index="${b}"` : ''} class="ds-tree-step ${BRANCH_CLASSES[b]} ${state}"
        style="grid-area: ${STEP_COUNT - s} / ${b + 1};">
        <span class="ds-tree-head"><b class="ds-tree-name">${name}</b><i class="ds-tree-badge">${badge}</i></span>
        <span class="ds-tree-text">${text}</span>
        ${isOpen ? `<span class="ds-pick-key" aria-hidden="true">${b + 1}</span>` : ''}
      </${tag}>`;
  }

  _openStep(branch) {
    return [...this.cardsEl.children].find((el) => Number(el.dataset.index) === branch);
  }

  /** 화살표로 오가는 것: 지금 찍을 수 있는 단계와, 맨 끝의 나가기 버튼 */
  _cards() {
    return [...[...this.cardsEl.children].filter((el) => el.dataset.index !== undefined), this.closeBtn];
  }

  /** 숫자 키는 가지의 차례를 따른다 */
  _cardOfKey(n) {
    return this._openStep(n);
  }

  _press(button) {
    if (button === this.closeBtn) this.onClose();
    else super._press(button);
  }
}
