/**
 * 도트 서바이벌 - 별 상인의 상점 화면
 *
 * 밤을 넘기면 시간을 멈추고 연다. 모은 별가루로 필살기를 사며, 산 뒤에도 열어 두어 이어서 사거나 모아 두고 나간다.
 * 살 수 있는 것, 별가루가 모자란 것, 두 칸이 차서 못 사는 것을 색뿐 아니라 테두리와 글자로도 구분한다.
 * 규칙은 logic/merchant.js와 logic/ultimates.js가, 입력과 화면의 틀은 card-view.js가 맡는다.
 */

import { ULTIMATES, ULTIMATE_OF } from '../logic/ultimates.js';
import { GIFT_COURAGE } from '../logic/merchant.js';
import { CardView } from './card-view.js';
import { gearIcon } from './gear-icons.js';
import { COURAGE_ICON, DUST_ICON, iconSvg } from './icons.js';

/* ──────────────────────────────────────────
   조절용 수치 (밀리초)
   ────────────────────────────────────────── */
const OPEN_GUARD_MS = 450;
const BUY_GUARD_MS = 400;         // 값이 비싸므로 두 번 톡톡 눌러 하나를 더 사는 일이 없게 넉넉히 둔다

// 별이 달린 지팡이를 짚고 큰 짐을 멘 떠돌이 별 상인
const MERCHANT_ICON = [
  '..........yy............',
  '..........hh............',
  '.........hhhh......y....',
  '........hhhhhh.....y....',
  '.......hhhhhhhh..yyyyy..',
  '......hhhyhhhhhh..yyy...',
  '.....hhhhhhhhhhhH.y.y...',
  '.bbb.hhggggggggHH..r....',
  'bbbbhhgssssssssgHH.r....',
  'bccbhhgsessssesgHH.r....',
  'bccbhhgsessssesgHH.r....',
  'bbbbhhgkssmmsskgHH.r....',
  'bbbbbhhgssssssgHH..r....',
  'byybbwwwwwwwwwwww..r....',
  'bbbbwwwwwwwwwwwwwwsss...',
  'bbbbhhhhhwwhhhhhHHsss...',
  'bccbhhyhhwwhhhyhHHHr....',
  'bccbhhhhhhhhhhhhHH.r....',
  'bbbbhhhhhhhhhhhhHH.r....',
  '.bbhhhhyhhhhhyhhhHHr....',
  '...hhhhhhhhhhhhhhHHr....',
  '...gggggggggggggggg.....',
  '.....ooo....ooo.........'
];
const MERCHANT_COLORS = {
  h: '#6a58d8', H: '#4a3cae', g: '#ffd05c', y: '#ffe88a', s: '#ffd6b2', e: '#2c1c42', k: '#ff9a94', m: '#c05a5a',
  w: '#fff0d8', b: '#a8683e', c: '#d89858', r: '#8a5a3c', o: '#6b4030'
};

const dustHtml = (amount) => `${iconSvg(DUST_ICON, 'ds-pixel ds-dust-icon')}${amount}`;

export class ShopView extends CardView {
  /** onPick(차례), onClose(). 차례는 logic/ultimates.js의 ULTIMATES를 따른다 */
  constructor(root, { onPick, onClose }) {
    super(root, 'shop', {
      head: `
        <span class="ds-shop-merchant">${iconSvg(MERCHANT_ICON, 'ds-pixel', MERCHANT_COLORS)}</span>
        <span class="ds-shop-gift">${iconSvg(COURAGE_ICON, 'ds-pixel')}용기 ${GIFT_COURAGE}을 선물로 받았어요!</span>
        <span class="ds-shop-dust" id="ds-shop-dust"></span>`,
      foot: '<button type="button" class="ds-reroll ds-shop-close" id="ds-shop-close"></button>',
      onPick
    });
    this.onClose = onClose;
    this.dustEl = this.el.querySelector('#ds-shop-dust');
    this.closeBtn = this.el.querySelector('#ds-shop-close');
    this.ownedEl.className = 'ds-shop-held';
    this.titleEl.textContent = '별 상인';
  }

  open(ultimates, withKeys) {
    this._render(ultimates);
    this._reveal(withKeys, OPEN_GUARD_MS);
  }

  /** 산 뒤에 다시 그린다. 방금 산 것을 또 살 수 있으면 그대로 가리킨다 */
  refresh(ultimates, index, withKeys) {
    this._render(ultimates);
    this._reveal(false, BUY_GUARD_MS);
    if (withKeys) (this._cardOfKey(index) ?? this._cards()[0]).focus({ preventScroll: true });
  }

  _render(ultimates) {
    const { dust, isFull, hasBuy } = ultimates;
    let hint = '다음 밤에 또 올게요';
    if (hasBuy) hint = '필살기를 골라 보세요';
    else if (isFull) hint = '두 칸을 다 채웠네요';
    this.subEl.textContent = hint;
    this.dustEl.innerHTML = `별가루 <b>${dustHtml(dust)}</b>`;
    this.cardsEl.innerHTML = ULTIMATES.map((ultimate, i) => this._cardHtml(ultimates, ultimate, i)).join('');
    this.ownedEl.innerHTML = '<span class="ds-slots-label">지닌 필살기</span>' +
      ultimates.held.map((id) => this._heldHtml(id)).join('');
    this.closeBtn.textContent = hasBuy ? '모아 두기' : '계속하기';
  }

  _cardHtml(ultimates, { id, name, text }, i) {
    const price = ultimates.price(id);
    let state = 'open';
    let badge = '살 수 있어요';
    if (ultimates.isFull) {
      state = 'full';
      badge = '두 칸이 찼어요';
    } else if (!ultimates.canBuy(id)) {
      state = 'poor';
      badge = `별가루 ${price - ultimates.dust} 모자라요`;
    }
    const isOpen = state === 'open';
    const tag = isOpen ? 'button' : 'div';
    return `
      <${tag} ${isOpen ? `type="button" data-index="${i}"` : ''} class="ds-pick ds-ware ${state}">
        <span class="ds-pick-icon">${gearIcon(id)}</span>
        <span class="ds-pick-body">
          <span class="ds-pick-head">
            <b class="ds-pick-name">${name}</b>
            <span class="ds-ware-price" role="img" aria-label="별가루 ${price}">${dustHtml(price)}</span>
          </span>
          <span class="ds-pick-text">${text}</span>
          <span class="ds-ware-badge">${badge}</span>
        </span>
        ${isOpen ? `<span class="ds-pick-key" aria-hidden="true">${i + 1}</span>` : ''}
      </${tag}>`;
  }

  _heldHtml(id) {
    if (id < 0) return '<span class="ds-slot empty" role="img" aria-label="빈 칸"></span>';
    const { name } = ULTIMATE_OF[id];
    return `<span class="ds-slot" role="img" aria-label="${name}" title="${name}">${gearIcon(id)}</span>`;
  }

  /** 화살표로 오가는 것: 지금 살 수 있는 것과, 맨 끝의 나가기 버튼 */
  _cards() {
    return [...[...this.cardsEl.children].filter((el) => el.dataset.index !== undefined), this.closeBtn];
  }

  /** 숫자 키는 필살기의 차례를 따른다 */
  _cardOfKey(n) {
    return [...this.cardsEl.children].find((el) => Number(el.dataset.index) === n);
  }

  _press(button) {
    if (button === this.closeBtn) this.onClose();
    else super._press(button);
  }
}
