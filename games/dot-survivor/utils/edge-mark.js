/**
 * 도트 서바이벌 - 화면 가장자리의 방향 표시
 *
 * 주인공에서 본 방향으로 곧게 가서 화면 안쪽 네모와 만나는 자리에 동그란 표시를 띄운다.
 */

import { iconSvg } from './icons.js';
import { TILT } from './sprite-bake.js';

/* ──────────────────────────────────────────
   조절용 수치 (CSS px)
   ────────────────────────────────────────── */
const EDGE = 30;                  // 화면 가장자리와 표시 가운데 사이
const RADIUS = 20;
const SIZE = 56;                  // 화살표까지 넣은 표시 하나의 자리

export class EdgeMark {
  /** isInward면 화살표가 안쪽(다가오는 방향)을, 아니면 바깥쪽(있는 방향)을 가리킨다 */
  constructor(root, className, icon, isInward = false) {
    this.isInward = isInward;
    this.isShown = false;
    this.icon = icon;
    this.box = { left: 0, top: 0, width: SIZE, height: SIZE }; // 알림이 피해 가는 데 쓰는 자리
    this.el = document.createElement('div');
    this.el.className = `ds-mark ${className}`;
    this.el.hidden = true;
    this.el.innerHTML = `<span class="ds-mark-arrow"></span>${iconSvg(icon, 'ds-pixel')}`;
    this.arrowEl = this.el.querySelector('.ds-mark-arrow');
    root.appendChild(this.el);
  }

  /** 가리키는 것이 바뀌면 그림도 바꾼다 */
  setIcon(icon) {
    if (icon === this.icon) return;
    this.icon = icon;
    this.el.querySelector('.ds-pixel').outerHTML = iconSvg(icon, 'ds-pixel');
  }

  hide() {
    if (!this.isShown) return;
    this.isShown = false;
    this.el.hidden = true;
  }

  /** angle은 바닥 위의 방향, safeTop은 위쪽 표시가 끝나는 높이, corner는 비켜야 할 오른쪽 아래 자리(없으면 null) */
  show(renderer, angle, viewW, viewH, safeTop, corner) {
    if (!this.isShown) {
      this.isShown = true;
      this.el.hidden = false;
    }
    const dx = Math.cos(angle);
    const dy = Math.sin(angle) * TILT;
    const x = renderer.centerX * renderer.cssPerPx;
    const y = renderer.centerY * renderer.cssPerPx;
    const roomX = dx > 0 ? viewW - EDGE - x : x - EDGE;
    const roomY = dy > 0 ? viewH - EDGE - y : y - safeTop - RADIUS;
    const reach = Math.max(0, Math.min(roomX / Math.max(1e-6, Math.abs(dx)), roomY / Math.max(1e-6, Math.abs(dy))));
    const left = renderer.snapCss(x + dx * reach);
    let top = renderer.snapCss(y + dy * reach);
    if (corner && left + RADIUS > corner.left && top + RADIUS > corner.top) top = corner.top - SIZE / 2;
    this.box.left = left - SIZE / 2;
    this.box.top = top - SIZE / 2;
    this.el.style.transform = `translate(${left}px, ${top}px)`;
    const turn = this.isInward ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx);
    this.arrowEl.style.transform = `rotate(${turn.toFixed(2)}rad)`;
  }
}
