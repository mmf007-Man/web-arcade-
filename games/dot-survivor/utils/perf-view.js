/**
 * 도트 서바이벌 - 성능 표시와 부하 시험 버튼
 */

const INTERVAL_MS = 500;          // 표시를 고치는 간격

/** loadLevels는 부하 시험에서 고를 수 있는 적의 수 */
export function perfHtml(loadLevels) {
  const buttons = loadLevels
    .map((n) => `<button type="button" class="ds-load-btn" data-load="${n}" aria-pressed="false">${n}</button>`)
    .join('');
  return `
    <button type="button" class="ds-perf-btn" id="ds-perf-btn" aria-expanded="false">성능</button>
    <div class="ds-perf" id="ds-perf" hidden>
      <div class="ds-perf-row"><span>FPS</span><b id="ds-fps">-</b></div>
      <div class="ds-perf-row"><span>처리 평균</span><b id="ds-avg">-</b></div>
      <div class="ds-perf-row"><span>처리 최대</span><b id="ds-max">-</b></div>
      <div class="ds-perf-row"><span>적 (화면 안)</span><b id="ds-enemies">-</b></div>
      <div class="ds-perf-title">부하 시험 (적 수)</div>
      <div class="ds-load" id="ds-load">${buttons}</div>
    </div>
    <div class="ds-load-badge" id="ds-load-badge" hidden></div>
  `;
}

export class PerfView {
  /** onLoad(적의 수)는 부하 시험 버튼을 눌렀을 때 부른다 */
  constructor(root, onLoad) {
    const $ = (id) => root.querySelector(`#ds-${id}`);
    this.button = $('perf-btn');
    this.el = $('perf');
    this.fpsEl = $('fps');
    this.avgEl = $('avg');
    this.maxEl = $('max');
    this.enemiesEl = $('enemies');
    this.loadEl = $('load');
    this.badgeEl = $('load-badge');
    this.reset();

    // 요소와 함께 사라지는 리스너
    this.button.addEventListener('click', () => this._toggle());
    this.loadEl.addEventListener('click', (e) => {
      const button = e.target.closest('[data-load]');
      if (button) onLoad(Number(button.dataset.load));
    });
  }

  reset() {
    this.since = 0;
    this.frames = 0;
    this.sum = 0;
    this.max = 0;
  }

  /** 지금 부하 시험의 적 수를 표시한다. 0이면 일반 모드 */
  showLoad(loadTarget) {
    this.badgeEl.hidden = !loadTarget;
    this.badgeEl.textContent = loadTarget ? `부하 시험 ${loadTarget}마리 · 무적` : '';
    this.loadEl.querySelectorAll('[data-load]').forEach((button) => {
      const isOn = Number(button.dataset.load) === loadTarget;
      button.classList.toggle('active', isOn);
      button.setAttribute('aria-pressed', String(isOn));
    });
  }

  /** 처리 시간은 갱신과 그리기 명령에 쓴 시간이다. 그래픽 장치가 뒤에서 칠하는 시간은 FPS로 드러난다 */
  measure(now, elapsed, cost, enemies, visible) {
    if (this.el.hidden) return;
    if (!this.since || !elapsed) {
      this.since = now;
      return;
    }
    this.frames++;
    this.sum += cost;
    this.max = Math.max(this.max, cost);
    const span = now - this.since;
    if (span < INTERVAL_MS) return;
    this.fpsEl.textContent = ((this.frames * 1000) / span).toFixed(0);
    this.avgEl.textContent = `${(this.sum / this.frames).toFixed(1)}ms`;
    this.maxEl.textContent = `${this.max.toFixed(1)}ms`;
    this.enemiesEl.textContent = `${enemies} (${visible})`;
    this.reset();
    this.since = now;
  }

  _toggle() {
    this.el.hidden = !this.el.hidden;
    this.button.classList.toggle('active', !this.el.hidden);
    this.button.setAttribute('aria-expanded', String(!this.el.hidden));
    this.button.blur();           // 이어서 누르는 스페이스·엔터가 버튼을 다시 누르지 않게 한다
    this.reset();
  }
}
