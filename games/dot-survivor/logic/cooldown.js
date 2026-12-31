/**
 * 도트 서바이벌 - 일정 시간마다 되풀이되는 것의 시계 (순수 계산 전용)
 */

export class Cooldown {
  constructor() {
    this.reset();
  }

  reset() {
    this.interval = 0;            // 0이면 멈춰 있다
    this.left = 0;
  }

  /** 간격을 바꾼다. 남은 시간도 같은 비율로 바뀌므로, 줄였다고 바로 차지는 않는다 */
  retime(interval) {
    if (this.interval) this.left *= interval / this.interval;
    this.interval = interval;
  }

  restart() {
    this.left = this.interval;
  }

  /** 시간이 다 되었으면 true. 다시 시작하는 것은 쓰는 쪽이 restart()로 정한다 */
  step(dt) {
    if (!this.interval) return false;
    if (this.left > 0) this.left -= dt;
    return this.left <= 0;
  }
}
