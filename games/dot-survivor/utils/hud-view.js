/**
 * 도트 서바이벌 - 화면 위쪽의 상태 표시
 *
 * 맨 위에 별 조각 막대, 그 아래에 웨이브와 체력, 레벨·처치·시간·용기·별가루를 둔다.
 * 웨이브 아래의 막대는 이번 웨이브가 남은 만큼 줄어든다. 값이 바뀔 때만 DOM을 고친다.
 */

import { WAVE_TIME } from '../logic/waves.js';
import { COURAGE_ICON, DUST_ICON, iconSvg } from './icons.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const LOW_HP = 0.35;              // 체력 막대가 붉어지는 비율
const LAST_SECONDS = 5;           // 웨이브가 이만큼 남으면 막대 색을 바꾼다(초)

export function formatTime(seconds) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export const HUD_HTML = `
  <div class="ds-exp"><span class="ds-exp-fill" id="ds-exp-fill"></span></div>
  <div class="ds-hud">
    <div class="ds-hud-top">
      <div class="ds-wave" id="ds-wave">웨이브 <b id="ds-wave-number">1</b>
        <span class="ds-wave-left"><i id="ds-wave-fill"></i></span></div>
      <div class="ds-hp">
        <span class="ds-hp-fill" id="ds-hp-fill"></span>
        <span class="ds-shield-fill" id="ds-shield-fill"></span>
        <span class="ds-hp-text" id="ds-hp-text"></span>
      </div>
    </div>
    <div class="ds-stats">
      <span class="ds-stat" id="ds-level-stat">레벨 <b id="ds-hero-level">1</b></span>
      <span class="ds-stat">처치 <b id="ds-kills">0</b></span>
      <span class="ds-stat" aria-label="버틴 시간"><b id="ds-time">0:00</b></span>
      <span class="ds-stat ds-courage" aria-label="용기">${iconSvg(COURAGE_ICON, 'ds-pixel')}<b id="ds-courage">0</b></span>
      <span class="ds-stat ds-dust" aria-label="별가루">
        ${iconSvg(DUST_ICON, 'ds-pixel ds-dust-icon')}<b id="ds-dust">0</b></span>
    </div>
  </div>
`;

export class HudView {
  constructor(root) {
    const $ = (id) => root.querySelector(`#ds-${id}`);
    this.expFillEl = $('exp-fill');
    this.waveEl = $('wave');
    this.waveNumberEl = $('wave-number');
    this.waveFillEl = $('wave-fill');
    this.hpFillEl = $('hp-fill');
    this.hpTextEl = $('hp-text');
    this.shieldFillEl = $('shield-fill');
    this.levelStatEl = $('level-stat');
    this.levelEl = $('hero-level');
    this.killsEl = $('kills');
    this.timeEl = $('time');
    this.courageEl = $('courage');
    this.dustEl = $('dust');
    this.shown = {};              // 화면에 써 둔 값
  }

  /** 값이 바뀌었을 때만 apply(값)를 부른다 */
  _set(key, value, apply) {
    if (this.shown[key] === value) return;
    this.shown[key] = value;
    apply(value);
  }

  _setText(el, key, value) {
    this._set(key, value, (text) => { el.textContent = text; });
  }

  update(world) {
    this._updateWave(world.waves);
    this._updateLevel(world);
    this._updateHealth(world.defense);
    this._setText(this.killsEl, 'kills', world.kills);
    this._setText(this.timeEl, 'time', formatTime(world.time));
    this._setText(this.courageEl, 'courage', world.tree.courage); // 아직 쓰지 않은 것
    this._setText(this.dustEl, 'dust', world.ultimates.dust);
  }

  _updateWave({ isEnabled, wave, elapsed }) {
    this._setText(this.waveNumberEl, 'wave', isEnabled ? wave : '-');
    const left = isEnabled ? WAVE_TIME - elapsed : 0;
    this._set('waveLeft', Math.ceil((left / WAVE_TIME) * 100), (percent) => {
      this.waveFillEl.style.width = `${Math.min(100, percent)}%`;
    });
    this._set('waveLast', left <= LAST_SECONDS, (isLast) => this.waveEl.classList.toggle('last', isLast));
  }

  _updateLevel({ growth, isCardReady }) {
    const { isMax } = growth;
    const percent = isMax ? 100 : Math.min(100, Math.floor((growth.exp / growth.need) * 100));
    this._set('exp', percent, (value) => { this.expFillEl.style.width = `${value}%`; });
    this._setText(this.levelEl, 'level', isMax ? '최대' : growth.level);
    this._set('isMax', isMax, (value) => {
      this.expFillEl.classList.toggle('max', value);
      this.levelStatEl.classList.toggle('max', value);
    });
    // 카드를 미루는 동안에는 오른 레벨을 눈에 띄게 둔다
    this._set('isUp', growth.pending > 0 && !isCardReady, (value) => this.levelStatEl.classList.toggle('up', value));
  }

  _updateHealth({ hp, maxHp, shield, shieldMax }) {
    // 소수로 깎이므로 올림해 보여 준다. 살아 있는데 0으로 보이는 일이 없다
    const shownHp = Math.ceil(hp);
    const shownShield = Math.ceil(shield);
    this._set('health', `${shownHp} ${maxHp} ${shownShield} ${shieldMax}`, () => {
      this.hpFillEl.style.width = `${(hp / maxHp) * 100}%`;
      this.hpFillEl.classList.toggle('low', hp <= maxHp * LOW_HP);
      this.shieldFillEl.style.width = `${shieldMax ? (shield / shieldMax) * 100 : 0}%`;
      this.hpTextEl.textContent = `체력 ${shownHp} / ${maxHp}${shownShield ? ` · 보호막 ${shownShield}` : ''}`;
    });
  }
}
