/**
 * 도트 서바이벌 - 짧은 알림 (웨이브, 밤, 최고 기록, 처음 나온 괴물, 보스, 보물 상자, 별 상인, 펫)
 *
 * 차례로 하나씩 띄운다. 시련의 글자표나 화면 가장자리의 표시와 겹치지 않는 높이를 골라 띄운다. 빈자리가 없으면 날 때까지 기다린다.
 */

/* ──────────────────────────────────────────
   조절용 수치 (CSS px, 초)
   ────────────────────────────────────────── */
const SHOW_TIME = 2;
const NIGHT_TIME = 3;             // 밤을 넘겼다는 큰 알림
const TOP_RATIOS = [0.24, 0.3, 0.68, 0.78]; // 위쪽 자리가 막혔을 때 살필 높이(화면 높이의 비율)
const GAP = 4;

export class NoticeView {
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'ds-notice';
    this.el.setAttribute('role', 'status');
    this.el.hidden = true;
    root.appendChild(this.el);
    this.clear();
  }

  clear() {
    this.queue = [];
    this.left = 0;
    this.top = -1;
    this.el.hidden = true;
  }

  /** tone은 'good', 'boss', 'night' 또는 빈 문자열. sub는 아래에 작게 덧붙이는 글 */
  push(text, tone = '', sub = '') {
    this.queue.push({ text, tone, sub });
  }

  /** boxes는 가리면 안 되는 것들의 { left, top, width, height }, top은 가장 먼저 살필 높이 */
  update(dt, boxes, viewW, viewH, top) {
    this.firstTop = top;
    if (this.left > 0) {
      this.left -= dt;
      if (this.left <= 0) this.el.hidden = true;
    }
    if (this.left <= 0) {
      if (!this.queue.length) return;
      const { text, tone, sub } = this.queue[0];
      this.el.textContent = text;
      if (sub) {
        const subEl = document.createElement('small');
        subEl.textContent = sub;
        this.el.appendChild(subEl);
      }
      this.el.className = `ds-notice ${tone}`;
      this.el.hidden = false;
      this.width = this.el.offsetWidth;
      this.height = this.el.offsetHeight;
      this.top = -1;
      if (!this._place(boxes, viewW, viewH)) {
        this.el.hidden = true;
        return;
      }
      this.queue.shift();
      this.left = tone === 'night' ? NIGHT_TIME : SHOW_TIME;
      return;
    }
    this._place(boxes, viewW, viewH);
  }

  /** 지금 자리가 비어 있으면 그대로 두고, 가리게 되면 빈 높이로 옮긴다. 놓을 곳이 없으면 false */
  _place(boxes, viewW, viewH) {
    const left = (viewW - this.width) / 2;
    const isFree = (top) => top >= 0 && top + this.height <= viewH && boxes.every((box) => (
      left + this.width + GAP <= box.left || box.left + box.width + GAP <= left ||
      top + this.height + GAP <= box.top || box.top + box.height + GAP <= top
    ));
    const top = [this.top, this.firstTop, ...TOP_RATIOS.map((ratio) => Math.round(viewH * ratio))].find(isFree);
    if (top === undefined) return false;
    if (top !== this.top) {
      this.top = top;
      this.el.style.top = `${top}px`;
    }
    return true;
  }
}
