/**
 * 도트 서바이벌 - 보스의 이름, 체력 막대, 방향 표시 (DOM)
 *
 * 화면 위쪽에 보스마다 체력 막대를 띄우고, 보스나 보물 상자가 화면 밖에 있으면 그쪽 가장자리에 표시를 띄운다.
 * 몸을 그리는 일은 boss-painter.js가 맡는다.
 */

import { EdgeMark } from './edge-mark.js';
import { CROWN_ICON, GOLEM_ICON, CHEST_ICON, iconSvg } from './icons.js';
import { MAX_BOSSES } from '../logic/bosses.js';
import { MAX_CHESTS } from '../logic/chests.js';
import { KING, GOLEM, BOSS_RADIUS } from '../logic/constants.js';

const BAR_TOP = 67;               // 체력 막대의 자리(CSS px). style.css의 .ds-boss-bars와 같다
export const BAR_SPACE = 24;      // 막대가 있을 때 그 아래로 비켜야 하는 높이(CSS px)

/** 보스마다 다른 이름, 그림, 나타날 때의 도움말. className은 막대와 표시의 색을 정한다 */
export const BOSS_LABELS = {
  [KING]: {
    name: '슬라임 대왕', object: '슬라임 대왕을', icon: CROWN_ICON, className: '',
    tip: '붉은 원이 보이면 벗어나세요'
  },
  [GOLEM]: {
    name: '고대 탑의 거인', object: '고대 탑의 거인을', icon: GOLEM_ICON, className: 'golem',
    tip: '붉은 띠는 옆으로, 고리는 안이나 밖으로!'
  }
};

export class BossView {
  constructor(root) {
    this.barsEl = document.createElement('div');
    this.barsEl.className = 'ds-boss-bars';
    this.barsEl.hidden = true;
    root.appendChild(this.barsEl);
    this.bars = Array.from({ length: MAX_BOSSES }, () => {
      const el = document.createElement('div');
      el.className = 'ds-boss-bar';
      el.innerHTML = '<span class="ds-boss-fill"></span><span class="ds-boss-name"></span>';
      this.barsEl.appendChild(el);
      const $ = (name) => el.querySelector(`.ds-boss-${name}`);
      return { el, fillEl: $('fill'), nameEl: $('name'), percent: -1, kind: -1 };
    });
    this.marks = this.bars.map(() => new EdgeMark(root, 'ds-mark-boss', CROWN_ICON));
    this.chestMarks = Array.from({ length: MAX_CHESTS }, () => new EdgeMark(root, 'ds-mark-chest', CHEST_ICON));
  }

  clear() {
    this.barsEl.hidden = true;
    this.marks.forEach((mark) => mark.hide());
    this.chestMarks.forEach((mark) => mark.hide());
  }

  /** 알림이 피해 가야 할 자리 */
  boxes(viewW) {
    const boxes = [...this.marks, ...this.chestMarks].filter(({ isShown }) => isShown).map(({ box }) => box);
    if (!this.barsEl.hidden) boxes.push({ left: 0, top: BAR_TOP, width: viewW, height: BAR_SPACE - 4 });
    return boxes;
  }

  /** corner는 필살기 버튼의 자리(없으면 null) */
  update(world, renderer, viewW, viewH, corner) {
    const { bosses, chests } = world;
    this.barsEl.hidden = !bosses.count;
    bosses.slots.forEach(({ index, kind, maxHp }, s) => {
      const bar = this.bars[s];
      bar.el.hidden = index < 0;
      if (index < 0) {
        this.marks[s].hide();
        return;
      }
      if (kind !== bar.kind) this._label(bar, this.marks[s], kind);
      const percent = Math.ceil((Math.max(0, world.eHp[index]) / maxHp) * 200) / 2;
      if (percent !== bar.percent) {
        bar.percent = percent;
        bar.fillEl.style.width = `${percent}%`;
      }
      const inset = BOSS_RADIUS / 2;
      this._point(this.marks[s], world, world.ex[index], world.ey[index], inset, renderer, viewW, viewH, corner);
    });
    this.chestMarks.forEach((mark, i) => {
      if (i < chests.count) this._point(mark, world, chests.x[i], chests.y[i], 0, renderer, viewW, viewH, corner);
      else mark.hide();
    });
  }

  /** 막대와 표시를 이 종류의 보스 것으로 바꾼다 */
  _label(bar, mark, kind) {
    const { name, icon, className } = BOSS_LABELS[kind];
    bar.kind = kind;
    bar.nameEl.innerHTML = `${iconSvg(icon, 'ds-pixel')}${name}`;
    bar.el.className = `ds-boss-bar ${className}`;
    mark.setIcon(icon);
    mark.el.className = `ds-mark ds-mark-boss ${className}`;
  }

  /** (x, y)가 화면 밖이면 그쪽 가장자리에 표시를 띄운다. inset만큼 걸쳐 보이는 것은 화면 안으로 친다 */
  _point(mark, world, x, y, inset, renderer, viewW, viewH, corner) {
    const left = renderer.cssX(x);
    const top = renderer.cssY(y);
    const room = inset * renderer.cssPerDot;
    const isInView = left > -room && left < viewW + room && top > BAR_TOP - room && top < viewH + room;
    if (isInView) mark.hide();
    else mark.show(renderer, Math.atan2(y - world.y, x - world.x), viewW, viewH, BAR_TOP + BAR_SPACE, corner);
  }
}
