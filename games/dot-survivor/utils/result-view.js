/**
 * 도트 서바이벌 - 쓰러진 뒤의 결과 화면
 */

import { formatTime } from './hud-view.js';

export const RESULT_HTML = `
  <div class="ds-overlay ds-over" id="ds-over" hidden>
    <div class="ds-card">
      <h2 class="ds-title">쓰러졌어요!</h2>
      <div class="ds-final-wave"><span>웨이브 <b id="ds-final-wave">1</b></span>
        <small class="ds-best" id="ds-best-wave"></small></div>
      <div class="ds-results">
        <div class="ds-result"><span>생존 시간</span><b id="ds-final-time">0:00</b>
          <small class="ds-best" id="ds-best-time"></small></div>
        <div class="ds-result"><span>처치 수</span><b id="ds-final-kills">0</b>
          <small class="ds-best" id="ds-best-kills"></small></div>
        <div class="ds-result"><span>레벨</span><b id="ds-final-level">1</b></div>
        <div class="ds-result"><span>얻은 용기</span><b id="ds-final-courage">0</b></div>
      </div>
      <button type="button" class="ds-main-btn" id="ds-restart">다시 시작</button>
    </div>
  </div>
`;

export class ResultView {
  constructor(root, onRestart) {
    const $ = (id) => root.querySelector(`#ds-${id}`);
    this.el = $('over');
    this.waveEl = $('final-wave');
    this.bestWaveEl = $('best-wave');
    this.timeEl = $('final-time');
    this.bestTimeEl = $('best-time');
    this.killsEl = $('final-kills');
    this.bestKillsEl = $('best-kills');
    this.levelEl = $('final-level');
    this.courageEl = $('final-courage');
    this.restartBtn = $('restart');
    this.restartBtn.addEventListener('click', onRestart);
  }

  /** best는 이 판을 시작할 때의 최고 기록 */
  show({ waves, time, kills, growth, trials }, best) {
    this.waveEl.textContent = waves.wave;
    this.timeEl.textContent = formatTime(time);
    this.killsEl.textContent = kills;
    this.levelEl.textContent = growth.level;
    this.courageEl.textContent = trials.courage;
    this._showBest(this.bestWaveEl, waves.wave, best.wave, (wave) => `웨이브 ${wave}`);
    this._showBest(this.bestTimeEl, Math.floor(time), best.time, formatTime);
    this._showBest(this.bestKillsEl, kills, best.kills, String);
    this.el.hidden = false;
    this.restartBtn.focus({ preventScroll: true });
  }

  _showBest(el, value, best, format) {
    const isNew = value > best;
    el.classList.toggle('new', isNew);
    if (isNew) el.textContent = best ? `새 기록! 이전 ${format(best)}` : '새 기록!';
    else el.textContent = `최고 ${format(best)}`;
  }

  hide() {
    this.el.hidden = true;
  }
}
