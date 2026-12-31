/**
 * 도트 서바이벌 - 무기 진화 화면
 *
 * 보물 상자에서 진화할 때 시간을 멈추고, 지금 무기가 무엇으로 바뀌는지 크게 보여 준다. 누르면 진화하고 이어진다.
 * 진화할 수 있는 무기가 둘 이상이면 하나를 고른다. 다시 뽑기는 없다. 입력과 화면의 틀은 card-view.js가 맡는다.
 */

import { GEAR } from '../logic/gear.js';
import { EVOLUTIONS } from '../logic/evolutions.js';
import { CardView } from './card-view.js';
import { gearIcon, evolutionIcon } from './gear-icons.js';
import { CHEST_ICON, iconSvg } from './icons.js';

const OPEN_GUARD_MS = 800;        // 바뀌는 모습이 다 보일 때까지는 누르지 못하게 한다(밀리초)

export class EvolutionView extends CardView {
  constructor(root, { onPick }) {
    super(root, 'evolve', {
      head: `<div class="ds-big-star">${iconSvg(CHEST_ICON, 'ds-pixel')}보물 상자가 눈부시게 빛나요!</div>`,
      foot: '',
      onPick
    });
  }

  open(growth, withKeys) {
    const ids = growth.evolvable;
    this.titleEl.textContent = '무기 진화!';
    this.subEl.textContent = ids.length > 1 ? '진화시킬 무기 하나를 골라요' : '눌러서 진화시켜요';
    this.cardsEl.innerHTML = ids.map((id, i) => this._cardHtml(id, i)).join('');
    // 세 장이면 작은 화면에 가진 것까지 다 들어가지 않는다
    this.el.classList.toggle('many', ids.length > 2);
    this._renderOwned(growth);
    this._reveal(withKeys, OPEN_GUARD_MS);
  }

  _cardHtml(id, i) {
    const { name, partner, texts } = EVOLUTIONS[id];
    return `
      <button type="button" class="ds-pick ds-evo" data-index="${i}">
        <span class="ds-evo-change" aria-hidden="true">
          <span class="ds-evo-from">${gearIcon(id)}<i>+</i>${gearIcon(partner)}</span>
          <span class="ds-evo-arrow"></span>
          <span class="ds-evo-to">${evolutionIcon(id)}</span>
        </span>
        <span class="ds-pick-body">
          <span class="ds-evo-before">${GEAR[id].name} + ${GEAR[partner].name}</span>
          <b class="ds-evo-name">${name}</b>
          ${texts.map((text) => `<span class="ds-pick-text">${text}</span>`).join('')}
        </span>
        <span class="ds-pick-key" aria-hidden="true">${i + 1}</span>
      </button>
    `;
  }
}
