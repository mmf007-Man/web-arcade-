/**
 * 도트 서바이벌 - 시련의 원 글자표와 알림
 *
 * 글자는 캔버스에 그리면 확대되며 뭉개지므로 DOM으로 띄운다. 원이 화면 밖이면 글자표가 가장자리에
 * 남아 방향을 가리킨다. 글자는 값이 바뀔 때만 고치고, 매 프레임에는 위치만 옮긴다.
 */

import {
  TRIAL_KINDS, TRIAL_RADIUS, TRIAL_HOLD_TIME, TRIAL_AWAY_TIME, TRIAL_OFFER, TRIAL_ACTIVE
} from '../logic/trials.js';
import { TRIAL_ICONS, TRIAL_COLORS, COURAGE_ICON, iconSvg } from './icons.js';
import { TILT } from './sprite-bake.js';

/* ──────────────────────────────────────────
   조절용 수치 (CSS px, 초)
   ────────────────────────────────────────── */
const EDGE = 6;                   // 화면 가장자리와 글자표 사이
const SAFE_BOTTOM = 12;           // 화면 아래 끝과 글자표 사이 여백
const RING_GAP = 4;               // 원 테두리와 글자표 사이
const CARD_GAP = 4;               // 두 글자표가 겹칠 때 벌리는 간격
const TOAST_TIME = 1.7;

const clamp = (min, value, max) => Math.max(min, Math.min(max, value));

export class TrialView {
  constructor(root) {
    this.cards = [0, 1].map(() => this._createCard(root));
    this.toastEl = document.createElement('div');
    this.toastEl.className = 'ds-toast';
    this.toastEl.setAttribute('role', 'status');
    this.toastEl.hidden = true;
    root.appendChild(this.toastEl);
    this.toastLeft = 0;
    this.toastBox = null;
    this.safeTop = 0;             // 위쪽 상태 표시가 끝나는 높이
  }

  _createCard(root) {
    const el = document.createElement('div');
    el.className = 'ds-trial';
    el.hidden = true;
    el.innerHTML = `
      <span class="ds-trial-arrow"></span>
      <span class="ds-trial-icon"></span>
      <span class="ds-trial-body">
        <span class="ds-trial-head"><b class="ds-trial-name"></b><i class="ds-trial-level"></i></span>
        <span class="ds-trial-penalty"></span>
        <span class="ds-trial-foot"></span>
      </span>
    `;
    root.appendChild(el);
    const $ = (name) => el.querySelector(`.ds-trial-${name}`);
    return {
      el,
      arrowEl: $('arrow'),
      iconEl: $('icon'),
      nameEl: $('name'),
      levelEl: $('level'),
      penaltyEl: $('penalty'),
      footEl: $('foot'),
      kind: -1,
      left: 0,                    // 글자표의 왼쪽 위 자리(CSS px)
      top: 0,
      targetX: 0,                 // 화살표가 가리킬 원의 가운데
      targetY: 0,
      isOutside: false,
      state: -1,                  // 종류와 단계와 남은 초를 합친 값. 바뀌면 글자를 고친다
      width: 0,
      height: 0
    };
  }

  clear() {
    this.cards.forEach((card) => {
      card.el.hidden = true;
      card.state = -1;
    });
    this.toastEl.hidden = true;
    this.toastLeft = 0;
  }

  /** 지금 화면에 떠 있는 글자표와 알림의 자리. 다른 알림이 피해 가는 데 쓴다 */
  boxes(viewW) {
    const boxes = this.cards.filter((card) => card.state !== -1);
    if (this.toastLeft > 0) boxes.push({ ...this.toastBox, left: (viewW - this.toastBox.width) / 2 });
    return boxes;
  }

  /** tone은 'good', 'bad' 또는 빈 문자열 */
  toast(text, tone = '') {
    this.toastEl.textContent = text;
    this.toastEl.className = `ds-toast ${tone}`;
    this.toastEl.hidden = false;
    this.toastLeft = TOAST_TIME;
    const { offsetTop: top, offsetWidth: width, offsetHeight: height } = this.toastEl;
    this.toastBox = { top, width, height };
  }

  /** corner는 필살기 버튼의 자리(없으면 null) */
  update(world, renderer, viewW, viewH, dt, safeTop, corner) {
    this.safeTop = safeTop;
    if (this.toastLeft > 0) {
      this.toastLeft -= dt;
      if (this.toastLeft <= 0) this.toastEl.hidden = true;
    }
    const { trials } = world;
    for (let i = 0; i < 2; i++) {
      const card = this.cards[i];
      if (!trials.isShown(i)) {
        if (card.state !== -1) card.el.hidden = true;
        card.state = -1;
        continue;
      }
      this._write(card, trials, i);
      this._place(card, trials, i, renderer, viewW, viewH, corner);
    }
    this._separate();
    for (let i = 0; i < 2; i++) {
      if (trials.isShown(i)) this._show(this.cards[i], renderer);
    }
  }

  _write(card, trials, i) {
    const kind = trials.kind[i];
    const isAway = trials.phase === TRIAL_ACTIVE && !trials.isInside;
    let seconds = trials.timer;
    if (trials.phase === TRIAL_ACTIVE) {
      seconds = isAway ? TRIAL_AWAY_TIME - trials.away : TRIAL_HOLD_TIME - trials.held;
    }
    seconds = Math.max(0, Math.ceil(seconds));
    const state = ((kind * 4 + trials.phase) * 2 + (isAway ? 1 : 0)) * 100 + seconds;
    if (state === card.state) return;
    card.state = state;

    const info = TRIAL_KINDS[kind];
    const isOffer = trials.phase === TRIAL_OFFER;
    card.el.hidden = false;
    card.el.style.setProperty('--ds-trial-color', `rgb(${TRIAL_COLORS[kind].join(' ')})`);
    card.el.classList.toggle('hard', info.isHard);
    card.el.classList.toggle('running', !isOffer);
    card.el.classList.toggle('away', isAway);
    if (card.kind !== kind) {
      card.kind = kind;
      card.iconEl.innerHTML = iconSvg(TRIAL_ICONS[kind], 'ds-pixel');
    }
    card.nameEl.textContent = info.name;
    card.levelEl.textContent = info.isHard ? '어려움' : '보통';
    card.penaltyEl.textContent = info.penalty;
    if (isOffer) {
      card.footEl.innerHTML = `${iconSvg(COURAGE_ICON, 'ds-pixel')}<b>용기 +${info.courage}</b><span>${seconds}초</span>`;
    } else {
      card.footEl.innerHTML = isAway ? `<b>돌아가세요! ${seconds}초</b>` : `<b>${seconds}초 더 버티기</b>`;
    }
    card.width = card.el.offsetWidth;
    card.height = card.el.offsetHeight;
  }

  _place(card, trials, i, renderer, viewW, viewH, corner) {
    const x = renderer.cssX(trials.x[i]);
    const y = renderer.cssY(trials.y[i]);
    card.targetX = x;
    card.targetY = y;
    const halfW = card.width / 2;
    const isOutside = x < 0 || x > viewW || y < this.safeTop || y > viewH;
    let top;
    if (isOutside) {
      top = y - card.height / 2;
    } else {
      // 두 원 사이는 주인공이 있는 자리이므로 바깥쪽 테두리에 붙인다
      const reach = TRIAL_RADIUS * TILT * renderer.cssPerDot;
      const isUpper = trials.y[i] < trials.y[1 - i];
      top = isUpper ? y - reach - RING_GAP - card.height : y + reach + RING_GAP;
    }
    card.left = clamp(EDGE, x - halfW, Math.max(EDGE, viewW - card.width - EDGE));
    const isOverCorner = corner && card.left + card.width > corner.left;
    const bottom = isOverCorner ? corner.top - CARD_GAP : viewH - SAFE_BOTTOM;
    card.top = clamp(this.safeTop, top, Math.max(this.safeTop, bottom - card.height));
    if (card.isOutside !== isOutside) {
      card.isOutside = isOutside;
      card.el.classList.toggle('outside', isOutside);
      card.width = card.el.offsetWidth; // 화살표가 붙거나 떨어지면 폭이 달라진다
    }
  }

  /** 두 원이 같은 쪽 화면 밖에 있으면 글자표가 겹치므로 아래위로 벌린다 */
  _separate() {
    const [a, b] = this.cards;
    if (a.state === -1 || b.state === -1) return;
    if (a.left + a.width < b.left || b.left + b.width < a.left) return;
    const upper = a.top <= b.top ? a : b;
    const lower = upper === a ? b : a;
    const need = upper.top + upper.height + CARD_GAP;
    if (lower.top >= need) return;
    const room = need - lower.top;
    // 아래쪽 끝에 몰렸으면 위쪽 것을 올린다
    if (upper.top - room >= this.safeTop) upper.top -= room;
    else lower.top = need;
  }

  _show(card, renderer) {
    card.el.style.transform = `translate(${renderer.snapCss(card.left)}px, ${renderer.snapCss(card.top)}px)`;
    if (!card.isOutside) return;
    const dx = card.targetX - card.left - card.width / 2;
    const dy = card.targetY - card.top - card.height / 2;
    card.arrowEl.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(2)}rad)`;
  }
}
