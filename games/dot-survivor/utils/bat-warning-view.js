/**
 * 도트 서바이벌 - 박쥐 무리가 올 방향 예고
 *
 * 무리가 나타날 쪽의 화면 가장자리에 박쥐 표시를 띄운다. 화살표는 날아올 방향을 가리킨다.
 * 시련의 글자표에 가려지지 않도록 글자표보다 나중에 붙인다.
 */

import { MAX_WARNINGS } from '../logic/bats.js';
import { BAT_ICON } from './icons.js';
import { EdgeMark } from './edge-mark.js';

export class BatWarningView {
  constructor(root) {
    this.marks = Array.from({ length: MAX_WARNINGS }, () => new EdgeMark(root, 'ds-mark-bat', BAT_ICON, true));
  }

  clear() {
    this.marks.forEach((mark) => mark.hide());
  }

  /** 지금 떠 있는 표시의 자리. 알림이 피해 가는 데 쓴다 */
  boxes() {
    return this.marks.filter(({ isShown }) => isShown).map(({ box }) => box);
  }

  /** safeTop은 위쪽 상태 표시가 끝나는 높이, corner는 필살기 버튼의 자리(없으면 null) */
  update(world, renderer, viewW, viewH, safeTop, corner) {
    this.marks.forEach((mark, i) => {
      if (world.bats.isWarning(i)) mark.show(renderer, world.bats.warnAngle[i], viewW, viewH, safeTop, corner);
      else mark.hide();
    });
  }
}
