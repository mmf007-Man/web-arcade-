/**
 * 도트 서바이벌 - 펫을 고르는 화면
 *
 * 알이 흔들리다 깨지고, 함께할 친구를 고른다. 첫 번째는 네 마리, 둘째는 아직 없는 갈래의 두 마리다.
 * 건너뛸 수 없으므로 닫는 버튼이 없다. 규칙은 logic/pets.js가, 입력과 화면의 틀은 card-view.js가 맡는다.
 */

import { PET_OF, PETS, GROW_LEVELS } from '../logic/pets.js';
import { CardView } from './card-view.js';
import { petIcon, eggIcon } from './pet-icons.js';

// 알이 깨지고 카드가 나올 때까지는 누르지 못하게 한다(밀리초). style.css의 ds-egg-top과 맞춘다
const OPEN_GUARD_MS = 1000;

export class PetView extends CardView {
  constructor(root, { onPick }) {
    super(root, 'pet', {
      head: `
        <span class="ds-pet-egg" aria-hidden="true">
          <i class="ds-pet-light"></i>
          <span class="ds-pet-shell">${eggIcon()}</span>
          <span class="ds-pet-shell ds-pet-lid">${eggIcon()}</span>
        </span>`,
      foot: '',
      onPick
    });
    this.titleEl.textContent = '알이 깨어났어요!';
    this.ownedEl.className = 'ds-pet-hint';
    this.ownedEl.textContent = `레벨 ${GROW_LEVELS[1]}마다 저절로 자라요`;
  }

  open({ choices }, withKeys) {
    this.subEl.textContent = choices.length === PETS.length ? '함께할 친구를 골라요' : '둘째 친구를 골라요';
    this.cardsEl.innerHTML = choices.map((id, i) => this._cardHtml(id, i)).join('');
    this._reveal(withKeys, OPEN_GUARD_MS);
  }

  _cardHtml(id, i) {
    const { name, isAttack, text } = PET_OF[id];
    return `
      <button type="button" class="ds-pick ds-pet-card ${isAttack ? 'attack' : 'defense'}" data-index="${i}">
        <span class="ds-pick-icon">${petIcon(id)}</span>
        <span class="ds-pick-body">
          <span class="ds-pick-head">
            <b class="ds-pick-name">${name}</b><span class="ds-pick-step">${isAttack ? '공격용' : '방어용'}</span>
          </span>
          <span class="ds-pick-text">${text}</span>
        </span>
        <span class="ds-pick-key" aria-hidden="true">${i + 1}</span>
      </button>
    `;
  }
}
