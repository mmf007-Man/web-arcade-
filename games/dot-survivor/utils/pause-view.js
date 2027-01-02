/**
 * 도트 서바이벌 - 일시정지 버튼과 일시정지 화면
 *
 * 화면의 빈 곳이나 '이어하기'를 누르면 이어서 한다. 효과음·음악·성능 버튼은 화면을 닫지 않는다.
 */

export const PAUSE_HTML = `
  <button type="button" class="ds-pause-btn" id="ds-pause-btn" aria-label="일시정지"></button>
`;

export const PAUSE_OVERLAY_HTML = `
  <div class="ds-overlay ds-pause" id="ds-pause" role="dialog" aria-label="일시정지" hidden>
    <span class="ds-title">일시정지</span>
    <span class="ds-sub">빈 곳을 누르거나 이동 키를 치면 이어서 해요</span>
    <div class="ds-pause-menu">
      <button type="button" class="ds-pause-item ds-pause-resume" id="ds-resume">이어하기</button>
      <button type="button" class="ds-pause-item" id="ds-sound-effects" aria-pressed="true">효과음 켬</button>
      <button type="button" class="ds-pause-item" id="ds-sound-music" aria-pressed="true">음악 켬</button>
      <button type="button" class="ds-pause-item ds-perf-btn" id="ds-perf-btn" aria-expanded="false">성능</button>
    </div>
    <span class="ds-pause-key">M 키: 소리 모두 켜고 끄기</span>
  </div>
`;

const LABELS = { effects: '효과음', music: '음악' };

export class PauseView {
  /** onPause, onResume, onToggle('effects'나 'music') */
  constructor(root, { onPause, onResume, onToggle }) {
    const $ = (id) => root.querySelector(`#ds-${id}`);
    this.button = $('pause-btn');
    this.el = $('pause');
    this.resumeBtn = $('resume');
    this.toggles = { effects: $('sound-effects'), music: $('sound-music') };

    // 요소와 함께 사라지는 리스너. detail이 0이면 키보드로 누른 것이다
    this.button.addEventListener('click', (e) => {
      this.button.blur();
      onPause();
      if (!e.detail) this.resumeBtn.focus({ preventScroll: true });
    });
    // 이동하는 손가락을 댄 채 다른 손가락으로 누르면 click이 오지 않으므로 닿을 때 바로 멈춘다
    this.button.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' && !e.isPrimary) onPause();
    });
    this.el.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button || button === this.resumeBtn) {
        onResume();
        return;
      }
      const kind = Object.keys(this.toggles).find((key) => this.toggles[key] === button);
      if (kind) onToggle(kind);
      if (e.detail) button.blur(); // 손가락이나 마우스로 누른 뒤의 스페이스는 이어 하기다
    });
  }

  /** 스페이스·엔터가 눌린 곳이 이 화면의 버튼이면, 그 버튼이 눌리게 둔다 */
  owns(target) {
    return !this.el.hidden && Boolean(target?.closest?.('.ds-pause-item'));
  }

  show(isPaused) {
    this.el.hidden = !isPaused;
  }

  /** 일시정지 버튼은 움직이는 중과 멈춘 중에만 보인다 */
  showButton(isShown) {
    this.button.hidden = !isShown;
  }

  showSound(settings) {
    Object.entries(this.toggles).forEach(([kind, button]) => {
      const isOn = settings[kind];
      button.textContent = `${LABELS[kind]} ${isOn ? '켬' : '끔'}`;
      button.setAttribute('aria-pressed', String(isOn));
    });
  }
}
