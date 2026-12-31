/**
 * 도트 서바이벌 - 레벨업 카드 화면
 *
 * 카드와 가진 것을 보여 주고, 고른 결과를 onPick(번호)과 onReroll()로 알린다. 규칙은 logic/growth.js가,
 * 입력과 화면의 틀은 card-view.js가 맡는다. 무기 진화의 짝이 있는 카드에는 짝을 함께 적어 미리 고를 수 있게 한다.
 */

import { GEAR, isAttack, isDefense, isSupport, hasLevels } from '../logic/gear.js';
import { MAX_LEVEL } from '../logic/levels.js';
import { CardView } from './card-view.js';
import { gearIcon } from './gear-icons.js';
import { STAR_ICON, iconSvg } from './icons.js';

/* ──────────────────────────────────────────
   조절용 수치 (밀리초)
   ────────────────────────────────────────── */
const OPEN_GUARD_MS = 450;
const REROLL_GUARD_MS = 250;

/** 카드의 색을 정하는 분류 */
function cardKind(id) {
  if (isAttack(id)) return 'attack';
  if (isSupport(id)) return 'support';
  return isDefense(id) ? 'defense' : 'extra';
}

export class LevelUpView extends CardView {
  constructor(root, { onPick, onReroll }) {
    super(root, 'levelup', {
      head: `<div class="ds-big-star" id="ds-big-star">${iconSvg(STAR_ICON, 'ds-pixel')}웨이브를 버텨 큰 별을 얻었어요!</div>`,
      foot: '<button type="button" class="ds-reroll" id="ds-reroll"></button>',
      onPick
    });
    this.onReroll = onReroll;
    this.bigStarEl = this.el.querySelector('#ds-big-star');
    this.rerollBtn = this.el.querySelector('#ds-reroll');
    this.extraButtons.push(this.rerollBtn);
  }

  /** withKeys면 첫 카드에 초점을 둔 채로 연다 */
  open(growth, withKeys) {
    this._render(growth);
    this._reveal(withKeys, OPEN_GUARD_MS);
  }

  /** 다시 뽑은 카드를 보여 준다 */
  refresh(growth, withKeys) {
    this._render(growth);
    this._reveal(withKeys, REROLL_GUARD_MS);
  }

  _render(growth) {
    this.bigStarEl.hidden = !growth.hasBigStar;
    this.titleEl.textContent = `레벨 ${growth.choosingLevel}!`;
    this.subEl.textContent = growth.pending > 1 ? `하나를 골라요 (이어서 ${growth.pending - 1}번 더)` : '하나를 골라요';
    this.cardsEl.innerHTML = growth.cards.map((id, i) => this._cardHtml(growth, id, i)).join('');
    this._renderOwned(growth);
    this.rerollBtn.innerHTML = `다시 뽑기 <b>${growth.rerolls}번</b>`;
    this.rerollBtn.disabled = !growth.canReroll;
  }

  _cardHtml(growth, id, i) {
    const gear = GEAR[id];
    let step = '추가';
    let pips = '';
    if (hasLevels(id)) {
      const next = growth.levels[id] + 1;
      step = next === 1 ? '새로 얻기' : `레벨 ${next - 1} → ${next}`;
      const dots = Array.from({ length: MAX_LEVEL }, (_, n) => {
        if (n + 1 === next) return '<i class="next"></i>';
        return n + 1 < next ? '<i class="on"></i>' : '<i></i>';
      });
      pips = `<span class="ds-pick-pips" aria-hidden="true">${dots.join('')}</span>`;
    }
    return `
      <button type="button" class="ds-pick ${cardKind(id)}" data-index="${i}">
        <span class="ds-pick-icon">${gearIcon(id)}</span>
        <span class="ds-pick-body">
          <span class="ds-pick-head">
            <b class="ds-pick-name">${gear.name}</b><span class="ds-pick-step">${step}</span>
          </span>
          <span class="ds-pick-branch">${gear.branch}${pips}</span>
          <span class="ds-pick-text">${growth.cardText(id)}</span>
          ${this._pairHtml(growth, id)}
        </span>
        <span class="ds-pick-key" aria-hidden="true">${i + 1}</span>
      </button>
    `;
  }

  /** 진화 짝. 이미 가졌으면 색을 채워 눈에 띄게 한다 */
  _pairHtml(growth, id) {
    const pair = growth.pairsOf(id);
    if (!pair) return '';
    const names = pair.ids.map((other) => `${gearIcon(other)}${GEAR[other].name}`).join(' ');
    return pair.isOwned
      ? `<span class="ds-pick-pair owned">진화 짝 ${names} 있음!</span>`
      : `<span class="ds-pick-pair">진화 짝: ${names}</span>`;
  }

  _press(button) {
    if (button === this.rerollBtn) this.onReroll();
    else super._press(button);
  }

  handleKey(e) {
    if (e.code !== 'KeyR' || e.ctrlKey || e.metaKey || e.altKey) return super.handleKey(e);
    if (!e.repeat) this._activate(this.rerollBtn);
    return true;
  }
}
