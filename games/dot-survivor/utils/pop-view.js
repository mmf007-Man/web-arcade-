/**
 * 도트 서바이벌 - 주인공 머리 위에 잠깐 뜨는 말
 *
 * 피하기, 스치기처럼 방금 내 몸에서 일어난 일을 알린다. 한 번에 하나만 띄우고, 새것이 오면 바로 바꾼다.
 * 주인공은 늘 화면의 같은 자리에 서 있으므로 따라다니지 않아도 된다.
 */

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const SHOW_TIME = 0.8;            // 떠 있는 시간(초). style.css의 ds-pop-up과 같다
const HEAD_HEIGHT = 34;           // 발밑에서 말까지의 높이(도트)

export class PopView {
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'ds-pop';
    this.el.hidden = true;
    root.appendChild(this.el);
    this.queued = null;
    this.left = 0;
  }

  clear() {
    this.queued = null;
    this.left = 0;
    this.el.hidden = true;
  }

  /** tone은 'dodge', 'wind', 'hunter', 'valor', 'roar', 'blessing' */
  show(text, tone) {
    this.queued = { text, tone };
  }

  update(dt, renderer) {
    if (this.queued) {
      const { text, tone } = this.queued;
      this.queued = null;
      this.left = SHOW_TIME;
      this.el.hidden = true;
      this.el.className = `ds-pop ${tone}`;
      this.el.textContent = text;
      this.el.style.top = `${(renderer.centerY - HEAD_HEIGHT * renderer.k) * renderer.cssPerPx}px`;
      void this.el.offsetWidth;   // 숨긴 것을 반영해야 다시 보일 때 처음부터 움직인다
      this.el.hidden = false;
      return;
    }
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left <= 0) this.el.hidden = true;
  }
}
