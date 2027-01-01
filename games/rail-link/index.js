/**
 * 🚂 rail-link/index.js
 *
 * 기찻길 잇기 — 화면, 조작, 진행 담당
 * 판의 규칙은 logic/, 그림은 utils/art.js, 소리는 utils/sound.js, 저장은 utils/storage.js가 맡는다.
 */

import { Board } from './logic/board.js';
import { CHAPTERS, STAGES, STAGES_PER_CHAPTER } from './logic/stages.js';
import { PIECES, REASON, STEP, buildRoute, pointAt, trace } from './logic/track.js';
import { THEMES, TILE, TRAIN_CARS, cellSvg, coverSvg, iconSvg, railSvg, starSvg } from './utils/art.js';
import { RailSound } from './utils/sound.js';
import { ProgressStore } from './utils/storage.js';

export const meta = {
  id: 'rail-link',
  title: '기찻길 잇기 (Rail Link)',
  description: '빈칸에 알맞은 선로를 골라 넣어 기차를 도착역까지 보내세요! 터널과 교차로가 있는 50개 스테이지',
  author: 'Antigravity Team',
  category: '퍼즐',
  icon: '🚂',
  thumbnailColor: 'linear-gradient(135deg, #7cc35a 0%, #f2b632 55%, #d9483b 100%)',
  version: '1.0.0',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const HINTS_PER_STAGE = 3;

// 기차 (거리 단위: 칸, 시간 단위: 초)
const TRAIN_SPEED = 3;
const TRAIN_ACCEL = 4;
const TRAIN_MIN_SPEED = 0.35;     // 멈추기 직전에도 이보다 느려지지 않는다
const FAST_RATE = 2;
const CAR_GAP = 0.62;             // 차량 가운데 사이의 거리
const BREAK_MARGIN = 0.31;        // 끊긴 곳에서 기관차 앞머리가 선로 끝에 닿는 거리
const CHUG_DISTANCE = 0.42;
const SMOKE_COUNT = 18;
const SMOKE_INTERVAL = 0.09;
const SMOKE_LIFE = 1.1;
const FRAME_MAX = 0.1;            // 한 프레임에 흐를 수 있는 시간 상한. 탭을 오래 떠나도 튀지 않는다

// 진행 (단위: ms)
const SUCCESS_WAIT_MS = 900;
const FAIL_WAIT_MS = 1300;
const STAR_STEP_MS = 260;
const TOAST_MS = 2400;

// 조작
const DRAG_THRESHOLD = 8;         // 이만큼(px) 움직이면 누르기가 아니라 끌기로 본다

// 화면 크기: 글자·버튼의 기준 단위(u)
const UNIT_MIN = 11;
const UNIT_MAX = 20;
const CELL_MAX = 120;
const FRAME_UNITS = 1.1;          // 판 테두리 두께(양쪽 합, u)
const SIDE_PANEL_UNITS = 19;
const SIDE_PANEL_MIN = 132;       // 옆 패널에 40px 버튼 세 개가 들어가는 너비
const SIDE_PREFER_RATIO = 1.08;   // 가로 배치의 칸이 이만큼 더 크면 가로 배치를 쓴다

// 스테이지 목록
const SELECT_WIDE_RATIO = 1.2;
const SELECT_COLUMN_MIN = 150;    // 장을 옆으로 나란히 세울 때 한 장의 최소 너비
const SELECT_BUTTON_MIN = 57;     // 위아래로 쌓을 때 스테이지 버튼의 최소 높이
const SELECT_PEEK = 0.5;          // 다음 장이 이만큼 걸쳐 보여야 더 있다는 것을 안다
const SCROLL_SLACK = 8;           // 이만큼 안쪽이면 끝까지 내린 것으로 본다

const DEFAULT_TIP = '조각을 골라 빈칸에 놓고 기차를 출발시키세요';
const FAIL_TEXT = {
  [REASON.NO_RAIL]: '선로가 끊겨 있어요. 빨간 표시를 살펴보세요',
  [REASON.MISMATCH]: '선로 방향이 서로 맞지 않아요',
  [REASON.LOOP]: '같은 길을 빙빙 돌고 있어요',
  [REASON.MISSED_STOP]: '아직 손님이 기다려요! 중간역에 모두 들러 주세요'
};

/* ──────────────────────────────────────────
   작은 도우미
   ────────────────────────────────────────── */
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));
const chapterOf = (number) => CHAPTERS[Math.floor((number - 1) / STAGES_PER_CHAPTER)];
const stageCode = (number) => `${Math.floor((number - 1) / STAGES_PER_CHAPTER) + 1}-${(number - 1) % STAGES_PER_CHAPTER + 1}`;

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

const starsSvg = (count) => [1, 2, 3].map((n) => starSvg(n <= count)).join('');

export class Game {
  constructor() {
    this.container = null;
    this.root = null;
    this.alive = false;
    this.screen = 'select';  // select | game
    this.phase = 'idle';     // idle | edit | run | settle | result

    this.store = null;
    this.sound = null;
    this.board = null;
    this.stageNumber = 1;
    this.themeName = CHAPTERS[0].id;

    this.focusNumber = 1;    // 목록에서 보여 줄 스테이지
    this.selectKey = '';     // 목록을 마지막으로 맞춘 화면 크기

    this.selected = null;    // 들고 있는 조각 종류
    this.cursor = null;      // 키보드 커서 {r, c}
    this.drag = null;
    this.suppressClick = false;
    this.previewKey = '';
    this.elapsed = 0;
    this.shownSecond = -1;
    this.fails = 0;
    this.hintsUsed = 0;
    this.isFast = false;
    this.run = null;

    this.timers = new Set();
    this.toastTimer = 0;
    this.rafId = 0;
    this.layoutRafId = 0;
    this.lastFrame = null;
    this.resizeObserver = null;
    this.styleLink = null;
    this.motionQuery = null;

    this.tick = this.tick.bind(this);
    this.requestLayout = this.requestLayout.bind(this);
    this.handleStyleReady = this.handleStyleReady.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
  }

  /* ────────────── 시작과 정리 ────────────── */

  loadStyle() {
    let link = document.getElementById('style-rail-link');
    if (!link) {
      link = document.createElement('link');
      link.id = 'style-rail-link';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
    this.styleLink = link;
  }

  mount(container) {
    if (this.alive) this.unmount();
    this.container = container;
    this.alive = true;
    this.loadStyle();
    this.store = new ProgressStore(STAGES.length, STAGES_PER_CHAPTER);
    this.sound = new RailSound(this.store.muted);
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    this.renderShell();
    this.bindEvents();
    this.showSelect();

    // 스타일이 늦게 도착하면 크기를 잘못 재므로, 준비될 때까지 숨겼다가 다시 맞춘다
    if (this.styleLink.sheet) {
      this.handleStyleReady();
    } else {
      this.root.style.visibility = 'hidden';
      this.styleLink.addEventListener('load', this.handleStyleReady);
      this.later(this.handleStyleReady, 1500);
    }
  }

  handleStyleReady() {
    if (!this.alive) return;
    this.selectKey = ''; // 스타일이 없을 때 맞춘 목록 위치는 버린다
    this.layout();
    if (this.root.style.visibility !== 'hidden') return;
    this.root.style.visibility = '';
    if (this.screen === 'select') this.focusCurrentStage();
  }

  unmount() {
    if (!this.alive) return;
    this.alive = false;
    this.stopLoop();
    cancelAnimationFrame(this.layoutRafId);
    this.layoutRafId = 0;
    this.clearTimers();
    this.unbindEvents();
    this.sound.dispose();
    this.sound = null;
    this.phase = 'idle';
    this.drag = null;
    this.run = null;
    this.board = null;
    this.root.remove();
    this.root = null;
    this.container.innerHTML = '';
    this.container = null;
  }

  renderShell() {
    this.container.innerHTML = `
      <div class="rl-root" id="rl-app" data-theme="meadow">
        <section class="rl-select" id="rl-select">
          <header class="rl-select-head">
            <div class="rl-select-train" aria-hidden="true">${this.trainIconSvg()}</div>
            <h2 class="rl-select-title">기찻길 잇기</h2>
            <span class="rl-total">${starSvg(true)}<b id="rl-total"></b></span>
            <button type="button" class="rl-round rl-mute"></button>
          </header>
          <div class="rl-chapters" id="rl-chapters"></div>
          <button type="button" class="rl-more" id="rl-more" tabindex="-1" hidden>
            <span id="rl-more-text"></span>${iconSvg('down')}
          </button>
        </section>

        <section class="rl-game" id="rl-game" hidden>
          <header class="rl-head">
            <button type="button" class="rl-round" id="rl-back" aria-label="스테이지 목록으로">${iconSvg('back')}</button>
            <div class="rl-title">
              <span class="rl-title-chapter" id="rl-chapter-name"></span>
              <strong class="rl-title-name" id="rl-stage-name"></strong>
            </div>
            <div class="rl-status">
              <span class="rl-chip" id="rl-time" title="목표 시간 안에 완주하면 별 하나">
                ${iconSvg('clock')}<b id="rl-time-text"></b>
              </span>
              <span class="rl-chip" id="rl-guests" title="태운 손님">
                ${iconSvg('person')}<b id="rl-guests-text"></b>
              </span>
            </div>
            <button type="button" class="rl-round rl-mute"></button>
          </header>

          <div class="rl-stage">
            <div class="rl-board" id="rl-board" tabindex="0" role="application"
              aria-label="선로 판. 방향키로 움직이고 숫자로 조각을 골라 스페이스로 놓습니다. 백스페이스로 회수합니다.">
              <svg class="rl-svg" id="rl-svg" aria-hidden="true">
                <g id="rl-ground"></g>
                <g id="rl-placed"></g>
                <g id="rl-preview"></g>
                <g id="rl-train"></g>
                <g id="rl-covers"></g>
                <g id="rl-smoke"></g>
                <g id="rl-marks"></g>
                <rect id="rl-cursor" class="rl-cursor" x="4" y="4" width="92" height="92" rx="14" visibility="hidden"/>
              </svg>
              <div class="rl-touch" id="rl-touch"></div>
            </div>
          </div>

          <p class="rl-message" id="rl-message" role="status" aria-live="polite"></p>
          <div class="rl-tray" id="rl-tray" role="group" aria-label="선로 보관함"></div>
          <div class="rl-actions" id="rl-edit-actions">
            <button type="button" class="rl-btn" id="rl-reset">${iconSvg('reset')}<span>모두 회수</span></button>
            <button type="button" class="rl-btn" id="rl-hint">
              ${iconSvg('hint')}<span>힌트 <b id="rl-hint-count"></b></span>
            </button>
            <button type="button" class="rl-btn rl-btn-go" id="rl-go">${iconSvg('play')}<span>출발</span></button>
          </div>
          <div class="rl-actions" id="rl-run-actions" hidden>
            <button type="button" class="rl-btn" id="rl-fast" aria-pressed="false">
              ${iconSvg('fast')}<span>2배속</span>
            </button>
            <button type="button" class="rl-btn rl-btn-stop" id="rl-stop">
              ${iconSvg('stop')}<span>멈추기</span>
            </button>
          </div>
        </section>

        <div class="rl-result" id="rl-result" role="dialog" aria-modal="true" aria-labelledby="rl-result-title" hidden>
          <div class="rl-card">
            <h2 class="rl-result-title" id="rl-result-title"></h2>
            <div class="rl-result-stars" id="rl-result-stars"></div>
            <ul class="rl-goals" id="rl-goals"></ul>
            <p class="rl-result-time" id="rl-result-time"></p>
            <button type="button" class="rl-btn rl-btn-go" id="rl-next"></button>
            <div class="rl-result-row">
              <button type="button" class="rl-btn" id="rl-again">다시 하기</button>
              <button type="button" class="rl-btn" id="rl-list">목록</button>
            </div>
          </div>
        </div>

        <svg class="rl-ghost" id="rl-ghost" viewBox="0 0 ${TILE} ${TILE}" aria-hidden="true" hidden></svg>
      </div>`;

    const $ = (id) => this.container.querySelector(`#rl-${id}`);
    this.root = $('app');
    this.el = {};
    ['select', 'total', 'chapters', 'more', 'more-text', 'game', 'back', 'chapter-name', 'stage-name', 'time',
      'time-text', 'guests', 'guests-text', 'board', 'svg', 'ground', 'placed', 'preview', 'train', 'covers', 'smoke', 'marks', 'cursor',
      'touch', 'message', 'tray', 'edit-actions', 'reset', 'hint', 'hint-count', 'go', 'run-actions', 'fast', 'stop',
      'result', 'result-title', 'result-stars', 'goals', 'result-time', 'next', 'again', 'list', 'ghost'
    ].forEach((id) => {
      this.el[id] = $(id);
    });
    this.headEl = this.root.querySelector('.rl-head');
    this.muteBtns = [...this.root.querySelectorAll('.rl-mute')];
    this.el.train.innerHTML = TRAIN_CARS.map((car) => `<g class="rl-car">${car}</g>`).reverse().join('');
    this.carEls = [...this.el.train.children].reverse(); // 기관차를 맨 위에 그리되 순서는 앞에서부터
    this.el.smoke.innerHTML = '<circle class="rl-puff" r="0"/>'.repeat(SMOKE_COUNT);
    this.puffs = [...this.el.smoke.children].map((el) => ({ el, age: SMOKE_LIFE, x: 0, y: 0, drift: 0 }));
    this.updateMute();
  }

  trainIconSvg() {
    const cars = TRAIN_CARS.map((car, i) => `<g transform="translate(${190 - i * 62} 22)">${car}</g>`).reverse();
    return `<svg viewBox="28 0 200 44">${cars.join('')}</svg>`;
  }

  bindEvents() {
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.requestLayout);
    document.addEventListener('visibilitychange', this.handleVisibility);
    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(this.requestLayout);
      this.resizeObserver.observe(this.container);
    }

    // 아래 리스너는 요소와 함께 사라진다
    const { el } = this;
    el.touch.addEventListener('pointerdown', (e) => this.handleBoardDown(e));
    el.touch.addEventListener('pointerleave', () => this.clearHover());
    el.tray.addEventListener('pointerdown', (e) => this.handleTrayDown(e));
    el.tray.addEventListener('click', (e) => this.handleTrayClick(e));
    el.chapters.addEventListener('click', (e) => {
      const button = e.target.closest('.rl-stage-btn');
      if (button && !button.disabled) this.startStage(Number(button.dataset.stage));
    });
    el.chapters.addEventListener('scroll', () => this.updateMore(), { passive: true });
    el.more.addEventListener('click', () => this.scrollToNextChapter());
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
    this.root.addEventListener('pointerdown', () => this.sound.unlock());
    el.back.addEventListener('click', () => this.showSelect());
    el.reset.addEventListener('click', () => this.recallAll());
    el.hint.addEventListener('click', () => this.useHint());
    el.go.addEventListener('click', () => this.depart());
    el.fast.addEventListener('click', () => this.setFast(!this.isFast));
    el.stop.addEventListener('click', () => this.stopTrain());
    el.next.addEventListener('click', () => {
      if (this.stageNumber < STAGES.length) this.startStage(this.stageNumber + 1);
      else this.showSelect();
    });
    el.again.addEventListener('click', () => this.startStage(this.stageNumber));
    el.list.addEventListener('click', () => this.showSelect());
    this.muteBtns.forEach((button) => button.addEventListener('click', () => this.toggleMute()));
  }

  unbindEvents() {
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.requestLayout);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    if (this.styleLink) this.styleLink.removeEventListener('load', this.handleStyleReady);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.resizeObserver = null;
  }

  /* ────────────── 타이머 ────────────── */

  /** 화면을 옮기거나 닫으면 함께 취소되는 setTimeout */
  later(fn, ms) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (this.alive) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
  }

  startLoop() {
    this.stopLoop();
    this.lastFrame = null;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stopLoop() {
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  handleVisibility() {
    this.lastFrame = null;
    if (document.hidden) {
      this.cancelDrag();
      this.sound.suspend();
    } else {
      this.sound.resume();
    }
  }

  /* ────────────── 크기 맞추기 ────────────── */

  requestLayout() {
    if (!this.alive || this.layoutRafId) return;
    this.layoutRafId = requestAnimationFrame(() => {
      this.layoutRafId = 0;
      this.layout();
    });
  }

  /**
   * 남는 공간에 들어가는 가장 큰 칸을 구한다.
   * 세로 배치(위아래)와 가로 배치(판 옆에 패널) 중 칸이 더 커지는 쪽을 쓴다.
   */
  layout() {
    if (!this.alive) return;
    const style = getComputedStyle(this.container);
    const width = Math.floor(this.container.clientWidth
      - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0));
    const height = Math.floor(this.container.clientHeight
      - parseFloat(style.paddingTop || 0) - parseFloat(style.paddingBottom || 0));
    if (width <= 0 || height <= 0) return;

    const { root } = this;
    const setUnit = (unit) => root.style.setProperty('--rl-u', `${unit}px`);
    root.style.width = `${width}px`;
    root.style.height = `${height}px`;

    const stackUnit = clamp(UNIT_MIN, Math.min(width / 28, height / 46), UNIT_MAX);
    if (this.screen !== 'game') {
      root.classList.remove('rl-side', 'rl-short');
      setUnit(stackUnit);
      this.layoutSelect(width, height);
      return;
    }

    const { rows, cols } = this.board;
    // 1) 세로 배치: 판을 뺀 나머지의 실제 높이를 재고 남는 높이를 판에 준다
    root.classList.remove('rl-side', 'rl-short');
    setUnit(stackUnit);
    const gameStyle = getComputedStyle(this.el.game);
    const used = this.measureControls(4);
    const padX = parseFloat(gameStyle.paddingLeft) + parseFloat(gameStyle.paddingRight);
    const stackCell = Math.floor(Math.min(
      (width - padX - stackUnit * FRAME_UNITS) / cols,
      (height - used - stackUnit * FRAME_UNITS) / rows
    ));

    // 2) 가로 배치: 높이를 판이 모두 쓴다
    const sideUnit = clamp(UNIT_MIN, Math.min(width / 46, height / 26), UNIT_MAX);
    const panel = Math.max(SIDE_PANEL_MIN, Math.min(sideUnit * SIDE_PANEL_UNITS, width * 0.42));
    const sideCell = Math.floor(Math.min(
      (width - panel - sideUnit * (FRAME_UNITS + 2.4)) / cols,
      (height - sideUnit * (FRAME_UNITS + 1.2)) / rows
    ));
    const isSide = sideCell > stackCell * SIDE_PREFER_RATIO;
    const cell = clamp(16, isSide ? sideCell : stackCell, CELL_MAX);
    root.classList.toggle('rl-side', isSide);
    setUnit(isSide ? sideUnit : stackUnit);
    root.style.setProperty('--rl-panel', `${Math.floor(panel)}px`);
    // 그림의 크기와 누르기 판정은 모두 이 값(--rl-cell)에서 나온다
    root.style.setProperty('--rl-cell', `${cell}px`);
    // 휴대폰을 눕힌 것처럼 낮은 화면에서는 옆 패널을 줄여 버튼이 잘리지 않게 한다
    if (isSide) root.classList.toggle('rl-short', this.measureControls(3) > height);
    if (this.drag) this.cancelDrag();
  }

  /**
   * 넓으면 장을 옆으로 나란히 세우고, 아니면 위아래로 쌓아 스크롤한다.
   * 쌓을 때는 마지막에 보이는 장이 절반쯤 걸치도록 높이를 정해 아래에 더 있음을 알린다.
   */
  layoutSelect(width, height) {
    const { root } = this;
    const { chapters } = this.el;
    const count = CHAPTERS.length;
    const isWide = width > height * SELECT_WIDE_RATIO && width >= SELECT_COLUMN_MIN * count;
    root.classList.toggle('rl-wide', isWide);
    root.style.setProperty('--rl-chapters', count);
    root.style.setProperty('--rl-stage-min', `${SELECT_BUTTON_MIN}px`);
    root.style.setProperty('--rl-chapter-h', 'auto');
    if (!isWide) {
      const gap = parseFloat(getComputedStyle(chapters).rowGap) || 0;
      const natural = chapters.firstElementChild.offsetHeight;
      const room = chapters.clientHeight;
      if ((natural + gap) * count - gap > room) {
        const whole = Math.max(0, Math.floor(room / (natural + gap) - SELECT_PEEK));
        const fitted = whole ? (room - gap * whole) / (whole + SELECT_PEEK) : natural;
        root.style.setProperty('--rl-chapter-h', `${Math.floor(Math.max(natural, fitted))}px`);
      } else {
        root.style.setProperty('--rl-chapter-h', '1fr');
      }
    }
    // 화면을 돌리는 등 크기가 달라졌을 때만 보던 스테이지로 다시 맞춘다
    const key = `${width}x${height}`;
    if (this.selectKey !== key) {
      this.selectKey = key;
      this.scrollToStage(this.focusNumber);
    }
    this.updateMore();
  }

  /** 판을 뺀 나머지(머리말·안내·보관함·버튼)가 차지하는 높이 */
  measureControls(gapCount) {
    const { el } = this;
    const style = getComputedStyle(el.game);
    const actions = el['edit-actions'].hidden ? el['run-actions'] : el['edit-actions'];
    return this.headEl.offsetHeight + el.message.offsetHeight + el.tray.offsetHeight + actions.offsetHeight
      + (parseFloat(style.rowGap) || 0) * gapCount
      + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  }

  /* ────────────── 스테이지 선택 ────────────── */

  showSelect() {
    if (this.screen === 'game') {
      const next = this.stageNumber + 1;
      const isSameChapter = next <= STAGES.length && chapterOf(next) === chapterOf(this.stageNumber);
      const justClearedChapterEnd = this.stageNumber % STAGES_PER_CHAPTER === 0 && this.phase === 'result';
      const shouldFocusNext = next <= STAGES.length
        && (isSameChapter || justClearedChapterEnd)
        && this.store.isUnlocked(next)
        && this.store.starsOf(next) === 0;
      this.focusNumber = shouldFocusNext ? next : this.stageNumber;
    } else {
      this.focusNumber = this.store.unlocked;
    }
    this.stopLoop();
    this.clearTimers();
    this.cancelDrag();
    this.screen = 'select';
    this.phase = 'idle';
    this.run = null;
    this.root.dataset.theme = 'meadow';
    this.el.game.hidden = true;
    this.el.result.hidden = true;
    this.el.select.hidden = false;
    this.renderChapters();
    this.selectKey = '';
    this.layout();
    this.focusCurrentStage();
  }

  renderChapters() {
    const { store } = this;
    this.el.total.textContent = `${store.totalStars}/${STAGES.length * 3}`;
    this.el.chapters.innerHTML = CHAPTERS.map((chapter, index) => {
      const first = index * STAGES_PER_CHAPTER + 1;
      const numbers = Array.from({ length: STAGES_PER_CHAPTER }, (_, i) => first + i);
      const stars = numbers.reduce((sum, number) => sum + store.starsOf(number), 0);
      // 각 장에서 열려 있고 아직 별을 받지 못한 가장 앞선 스테이지를 강조한다
      const currentNumber = numbers.find((number) => store.isUnlocked(number) && store.starsOf(number) === 0);
      return `
        <section class="rl-chapter" data-theme="${chapter.id}">
          <h3 class="rl-chapter-title">
            <span class="rl-chapter-heading"><span>${chapter.title}</span><span class="rl-chapter-diff">${chapter.difficulty}</span></span>
            <span class="rl-chapter-stars">${starSvg(true)}${stars}/${STAGES_PER_CHAPTER * 3}</span></h3>
          <div class="rl-stage-grid">${numbers.map((number) => this.stageButton(number, currentNumber)).join('')}</div>
        </section>`;
    }).join('');
  }

  stageButton(number, currentNumber) {
    const { store } = this;
    const isOpen = store.isUnlocked(number);
    const stars = store.starsOf(number);
    const { name } = STAGES[number - 1];
    const best = store.bestOf(number);
    const code = stageCode(number);
    const isCurrent = number === currentNumber;
    const label = isOpen ? `${code} ${name}, 별 ${stars}개` : `${code} 잠김`;
    return `
      <button type="button" class="rl-stage-btn ${isCurrent ? 'rl-current' : ''}" data-stage="${number}"
        aria-label="${label}" title="${isOpen ? name + (best ? ` · 최단 ${formatTime(best)}` : '') : '앞 스테이지를 먼저 완주하세요'}"
        ${isOpen ? '' : 'disabled'}>
        ${isOpen ? `<b>${code}</b><span class="rl-mini-stars">${starsSvg(stars)}</span>` : iconSvg('lock')}
      </button>`;
  }

  focusCurrentStage() {
    const button = this.el.chapters.querySelector(`[data-stage="${this.focusNumber}"]`);
    if (button) button.focus({ preventScroll: true });
  }

  /** 스테이지가 속한 장을 목록 가운데로 옮긴다 */
  scrollToStage(number) {
    const { chapters } = this.el;
    const chapter = chapters.children[Math.floor((number - 1) / STAGES_PER_CHAPTER)];
    const top = chapter.getBoundingClientRect().top - chapters.getBoundingClientRect().top + chapters.scrollTop;
    chapters.scrollTop = top - Math.max(0, (chapters.clientHeight - chapter.offsetHeight) / 2);
  }

  /** 다 보이지 않은 장 가운데 첫 번째의 번호. 모두 보이면 -1 */
  nextChapterIndex() {
    const { chapters } = this.el;
    if (chapters.scrollTop + chapters.clientHeight >= chapters.scrollHeight - SCROLL_SLACK) return -1;
    const { bottom } = chapters.getBoundingClientRect();
    return [...chapters.children].findIndex((el) => el.getBoundingClientRect().bottom > bottom + SCROLL_SLACK);
  }

  updateMore() {
    if (!this.alive || this.screen !== 'select') return;
    const index = this.nextChapterIndex();
    this.el.more.hidden = index < 0;
    this.el.chapters.classList.toggle('rl-has-more', index >= 0);
    if (index >= 0) this.el['more-text'].textContent = CHAPTERS[index].title;
  }

  scrollToNextChapter() {
    const index = this.nextChapterIndex();
    if (index < 0) return;
    this.el.chapters.children[index].scrollIntoView({
      block: 'center',
      behavior: this.motionQuery.matches ? 'auto' : 'smooth'
    });
  }

  /* ────────────── 스테이지 시작 ────────────── */

  startStage(number) {
    if (!this.alive || !this.store.isUnlocked(number)) return;
    this.clearTimers();
    this.cancelDrag();
    this.stageNumber = number;
    const stage = STAGES[number - 1];
    const chapter = chapterOf(number);
    this.board = new Board(stage);
    this.themeName = chapter.id;
    this.screen = 'game';
    this.selected = null;
    this.cursor = null;
    this.elapsed = 0;
    this.fails = 0;
    this.hintsUsed = 0;
    this.run = null;
    this.setFast(false);

    const { el } = this;
    this.root.dataset.theme = chapter.id;
    el.select.hidden = true;
    el.result.hidden = true;
    el.game.hidden = false;
    el['chapter-name'].textContent = chapter.title;
    el['stage-name'].textContent = `${stageCode(number)} ${stage.name}`;
    el.cursor.setAttribute('visibility', 'hidden');
    this.renderBoard();
    this.renderTray();
    this.setPhase('edit');
    this.setGuests(0);
    this.renderTime(true);
    this.updateEditor();
    this.layout();
    el.board.focus({ preventScroll: true });
    this.startLoop();
  }

  setPhase(phase) {
    this.phase = phase;
    const isRunning = phase === 'run' || phase === 'settle';
    this.el['edit-actions'].hidden = isRunning;
    this.el['run-actions'].hidden = !isRunning;
    this.el.stop.disabled = phase !== 'run';
    this.root.classList.toggle('rl-running', isRunning);
    this.el.train.setAttribute('visibility', isRunning || phase === 'result' ? 'visible' : 'hidden');
  }

  renderBoard() {
    const { board, el, themeName } = this;
    el.svg.setAttribute('viewBox', `0 0 ${board.cols * TILE} ${board.rows * TILE}`);
    this.root.style.setProperty('--rl-cols', board.cols);
    this.root.style.setProperty('--rl-rows', board.rows);
    const at = (cell, body) => `<g data-key="${board.keyOf(cell.r, cell.c)}" class="rl-cell-${cell.kind}"
      transform="translate(${cell.c * TILE} ${cell.r * TILE})">${body}</g>`;
    // 호수는 이웃 칸과 이어지므로 땅을 모두 깐 다음에 그린다
    const isLake = (cell) => cell.kind === 'lake';
    const ordered = [...board.cells.filter((cell) => !isLake(cell)), ...board.cells.filter(isLake)];
    el.ground.innerHTML = ordered.map((cell) => at(cell, cellSvg(cell, board, themeName))).join('');
    el.covers.innerHTML = board.cells
      .filter((cell) => ['start', 'goal', 'tunnel'].includes(cell.kind))
      .map((cell) => at(cell, coverSvg(cell, themeName))).join('');
    el.placed.innerHTML = '';
    el.preview.innerHTML = '';
    this.clearMarks();
    this.puffs.forEach((puff) => {
      puff.age = SMOKE_LIFE;
      puff.el.setAttribute('r', 0);
    });
  }

  renderTray() {
    const theme = THEMES[this.themeName];
    const types = this.board.trayTypes;
    this.root.style.setProperty('--rl-pieces', types.length);
    this.el.tray.innerHTML = types.map((type, i) => `
      <button type="button" class="rl-piece" data-type="${type}" title="${PIECES[type].name}" aria-pressed="false">
        <span class="rl-key" aria-hidden="true">${i + 1}</span>
        <svg viewBox="0 0 ${TILE} ${TILE}" aria-hidden="true">
          <rect width="${TILE}" height="${TILE}" rx="14" fill="${theme.slot}"/>${railSvg(type, theme)}
        </svg>
        <span class="rl-count"></span>
      </button>`).join('');
    this.pieceBtns = [...this.el.tray.children];
  }

  /* ────────────── 편집 ────────────── */

  /** 판의 상태를 보관함·버튼·안내에 다시 비춘다 */
  updateEditor() {
    const { board, el } = this;
    if (this.selected && board.remaining[this.selected] <= 0) this.selected = null;
    this.pieceBtns.forEach((button) => {
      const { type } = button.dataset;
      const count = board.remaining[type];
      button.classList.toggle('rl-selected', this.selected === type);
      button.classList.toggle('rl-empty', count === 0);
      button.setAttribute('aria-pressed', String(this.selected === type));
      button.setAttribute('aria-label', `${PIECES[type].name}, ${count}개 남음`);
      button.lastElementChild.textContent = count;
    });
    el.reset.disabled = board.placed.size === 0;
    const hintsLeft = HINTS_PER_STAGE - this.hintsUsed;
    el['hint-count'].textContent = hintsLeft;
    el.hint.disabled = hintsLeft <= 0;
    this.clearHover();
    this.showGuide();
  }

  /** 1스테이지는 할 일을 한 단계씩, 나머지는 새 요소 설명을 보여 준다 */
  showGuide() {
    if (this.toastTimer && this.timers.has(this.toastTimer)) return;
    const { root, board } = this;
    let text = STAGES[this.stageNumber - 1].tip || DEFAULT_TIP;
    let step = '';
    if (this.stageNumber === 1) {
      if (trace(board).success) {
        step = 'go';
        text = '선로가 이어졌어요! 출발 버튼을 눌러 보세요';
      } else if (this.selected) {
        step = 'place';
        text = '점선 칸을 눌러 선로를 놓으세요';
      } else {
        step = 'pick';
        text = board.placed.size
          ? '놓은 조각을 누르면 다시 가져올 수 있어요'
          : '끊긴 길을 이을 선로 조각을 아래에서 고르세요';
      }
    }
    root.dataset.guide = step;
    this.setMessage(text);
  }

  setMessage(text, tone = '') {
    this.el.message.textContent = text;
    this.el.message.dataset.tone = tone;
  }

  toast(text, tone = '') {
    clearTimeout(this.toastTimer);
    this.timers.delete(this.toastTimer);
    this.setMessage(text, tone);
    this.toastTimer = this.later(() => {
      if (this.phase === 'edit') this.showGuide();
    }, TOAST_MS);
  }

  clearToast() {
    clearTimeout(this.toastTimer);
    this.timers.delete(this.toastTimer);
    this.toastTimer = 0;
  }

  select(type) {
    if (this.phase !== 'edit') return;
    if (type !== null && this.board.remaining[type] <= 0) {
      this.sound.denied();
      this.toast('이 조각은 모두 썼어요');
      return;
    }
    this.clearToast();
    this.selected = type;
    if (type) this.sound.select();
    this.updateEditor();
  }

  /** 놓은 선로 그림을 판의 상태에 맞춘다 */
  drawPlaced(r, c) {
    const key = this.board.keyOf(r, c);
    const old = this.el.placed.querySelector(`[data-key="${key}"]`);
    if (old) old.remove();
    const type = this.board.placedAt(r, c);
    if (!type) return;
    this.el.placed.insertAdjacentHTML('beforeend', `
      <g data-key="${key}" transform="translate(${c * TILE} ${r * TILE})">
        <g class="rl-pop">${railSvg(type, THEMES[this.themeName])}</g></g>`);
  }

  placeAt(r, c, type) {
    if (!this.board.place(r, c, type)) return false;
    this.clearMarks();
    this.clearToast();
    this.drawPlaced(r, c);
    this.sound.place();
    this.updateEditor();
    return true;
  }

  removeAt(r, c) {
    if (!this.board.remove(r, c)) return false;
    this.clearMarks();
    this.clearToast();
    this.drawPlaced(r, c);
    this.sound.remove();
    this.updateEditor();
    return true;
  }

  /** 칸을 눌렀을 때: 놓기, 교체, 회수 가운데 하나 */
  tapCell(r, c) {
    if (this.phase !== 'edit') return;
    const { board, selected } = this;
    if (!board.isBlank(r, c)) {
      this.sound.denied();
      this.toast(board.pieceAt(r, c) ? '처음부터 놓여 있던 선로는 바꿀 수 없어요' : '선로는 점선 칸에만 놓을 수 있어요');
      return;
    }
    const placed = board.placedAt(r, c);
    if (selected && selected !== placed) {
      this.placeAt(r, c, selected);
    } else if (placed) {
      this.removeAt(r, c);
    } else {
      this.sound.denied();
      this.toast('먼저 아래에서 선로 조각을 고르세요');
    }
  }

  recallAll() {
    if (this.phase !== 'edit' || this.board.placed.size === 0) return;
    this.board.reset();
    this.el.placed.innerHTML = '';
    this.clearMarks();
    this.clearToast();
    this.sound.remove();
    this.updateEditor();
  }

  useHint() {
    if (this.phase !== 'edit' || this.hintsUsed >= HINTS_PER_STAGE) return;
    if (trace(this.board).success) {
      this.toast('이미 길이 이어졌어요. 출발해 보세요!');
      return;
    }
    const hint = this.board.applyHint();
    if (!hint) return;
    this.hintsUsed++;
    this.clearMarks();
    hint.removed.forEach((item) => this.drawPlaced(item.r, item.c));
    this.drawPlaced(hint.r, hint.c);
    this.addMark(hint.r, hint.c, 'rl-mark-hint');
    this.sound.hint();
    this.toast(hint.removed.length ? '잘못 놓인 조각을 치우고 알맞은 조각을 놓았어요' : '알맞은 조각을 하나 놓았어요', 'good');
    this.updateEditor();
  }

  /* ────────────── 표시 ────────────── */

  addMark(r, c, className) {
    this.el.marks.insertAdjacentHTML('beforeend',
      `<rect class="rl-mark ${className}" x="${c * TILE + 5}" y="${r * TILE + 5}" width="90" height="90" rx="14"/>`);
  }

  clearMarks() {
    this.el.marks.innerHTML = '';
  }

  /** 끊긴 자리: 이어지지 못한 칸과 끊긴 변을 함께 알린다 */
  markBroken({ broken, missed }) {
    if (!broken) {
      missed.forEach((stop) => this.addMark(stop.r, stop.c, 'rl-mark-broken'));
      return;
    }
    if (this.board.cellAt(broken.r, broken.c)) this.addMark(broken.r, broken.c, 'rl-mark-broken');
    // 판 가장자리에서 끊기면 표시가 잘리지 않게 안쪽으로 들인다
    const x = clamp(20, broken.x * TILE, this.board.cols * TILE - 20);
    const y = clamp(20, broken.y * TILE, this.board.rows * TILE - 20);
    this.el.marks.insertAdjacentHTML('beforeend', `
      <g transform="translate(${x} ${y})"><g class="rl-alert">
        <circle r="17" fill="#e5383b" stroke="#fff" stroke-width="4"/>
        <path d="M0 -8V2M0 7.5V8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>`);
  }

  showPreview(cell, type) {
    if (!cell || !type || !this.board.isBlank(cell.r, cell.c) || this.board.placedAt(cell.r, cell.c) === type) {
      this.el.preview.innerHTML = '';
      this.previewKey = '';
      return;
    }
    const key = `${cell.r},${cell.c},${type}`;
    if (this.previewKey === key && this.el.preview.firstChild) return;
    this.previewKey = key;
    this.el.preview.innerHTML = `<g transform="translate(${cell.c * TILE} ${cell.r * TILE})">
      <rect x="6" y="6" width="88" height="88" rx="13" fill="${THEMES[this.themeName].slot}"/>
      ${railSvg(type, THEMES[this.themeName])}
      <rect class="rl-target" x="5" y="5" width="90" height="90" rx="14"/></g>`;
  }

  clearHover() {
    if (!this.drag) this.showPreview(null, null);
  }

  /** 화면 좌표가 가리키는 칸. 보이는 판의 크기로 바로 계산한다 */
  cellFromPoint(x, y) {
    const rect = this.el.svg.getBoundingClientRect();
    const c = Math.floor((x - rect.left) / rect.width * this.board.cols);
    const r = Math.floor((y - rect.top) / rect.height * this.board.rows);
    return this.board.cellAt(r, c);
  }

  /* ────────────── 마우스와 터치 ────────────── */

  handleBoardDown(e) {
    if (e.button !== 0 || this.drag || this.phase !== 'edit') return;
    const cell = this.cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    this.hideCursor();
    const type = this.board.placedAt(cell.r, cell.c);
    this.drag = { id: e.pointerId, source: 'board', cell, type, x: e.clientX, y: e.clientY, moved: false };
  }

  handleTrayDown(e) {
    this.suppressClick = false;
    const button = e.target.closest('.rl-piece');
    if (!button || e.button !== 0 || this.drag || this.phase !== 'edit') return;
    const { type } = button.dataset;
    if (this.board.remaining[type] <= 0) return;
    this.drag = { id: e.pointerId, source: 'tray', cell: null, type, x: e.clientX, y: e.clientY, moved: false };
  }

  handleTrayClick(e) {
    const button = e.target.closest('.rl-piece');
    if (!button || this.suppressClick) return;
    const { type } = button.dataset;
    this.select(this.selected === type ? null : type);
  }

  handlePointerMove(e) {
    const { drag } = this;
    if (!drag) {
      if (e.pointerType === 'mouse' && this.phase === 'edit' && this.selected && e.target === this.el.touch) {
        this.showPreview(this.cellFromPoint(e.clientX, e.clientY), this.selected);
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (!drag.type || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_THRESHOLD) return;
      this.beginDrag();
    }
    this.moveGhost(e.clientX, e.clientY);
    this.showPreview(this.cellFromPoint(e.clientX, e.clientY), drag.type);
  }

  beginDrag() {
    const { drag } = this;
    drag.moved = true;
    this.selected = null;
    this.updateEditor();
    this.el.ghost.innerHTML = railSvg(drag.type, THEMES[this.themeName]);
    this.el.ghost.removeAttribute('hidden');
    if (drag.source === 'board') this.setLifted(drag.cell, true);
    this.root.classList.add('rl-dragging');
  }

  setLifted(cell, isLifted) {
    const el = this.el.placed.querySelector(`[data-key="${this.board.keyOf(cell.r, cell.c)}"]`);
    if (el) el.classList.toggle('rl-lifted', isLifted);
  }

  moveGhost(x, y) {
    const rect = this.root.getBoundingClientRect();
    this.el.ghost.style.transform = `translate(${x - rect.left}px, ${y - rect.top}px) translate(-50%, -50%)`;
  }

  handlePointerUp(e) {
    const { drag } = this;
    if (!drag || e.pointerId !== drag.id) return;
    const cell = this.cellFromPoint(e.clientX, e.clientY);
    this.endDrag();
    if (!drag.moved) {
      if (drag.source === 'board' && cell === drag.cell) this.tapCell(cell.r, cell.c);
      return; // 보관함 누르기는 이어지는 click에서 처리한다
    }
    this.suppressClick = true;
    this.later(() => {
      this.suppressClick = false;
    }, 60);
    this.dropPiece(drag, cell);
  }

  dropPiece({ source, cell: origin, type }, cell) {
    const isBlank = Boolean(cell) && this.board.isBlank(cell.r, cell.c);
    if (source === 'tray') {
      if (isBlank) this.placeAt(cell.r, cell.c, type);
      else if (cell) this.tapCell(cell.r, cell.c); // 놓을 수 없는 까닭을 알려 준다
      return;
    }
    if (cell === origin) return;
    if (!cell) {
      this.removeAt(origin.r, origin.c); // 판 밖에 놓으면 회수
    } else if (isBlank) {
      this.board.remove(origin.r, origin.c);
      this.drawPlaced(origin.r, origin.c);
      if (!this.placeAt(cell.r, cell.c, type)) this.updateEditor(); // 같은 조각 위에 겹쳐 놓으면 회수만 한다
    } else {
      this.sound.denied();
    }
  }

  handlePointerCancel(e) {
    if (this.drag && e.pointerId === this.drag.id) this.cancelDrag();
  }

  endDrag() {
    if (this.drag && this.drag.source === 'board') this.setLifted(this.drag.cell, false);
    this.drag = null;
    this.el.ghost.setAttribute('hidden', '');
    this.root.classList.remove('rl-dragging');
    this.showPreview(null, null);
  }

  cancelDrag() {
    if (this.drag) this.endDrag();
  }

  /* ────────────── 키보드 ────────────── */

  handleKeyDown(e) {
    if (this.screen !== 'game' || this.phase !== 'edit' || e.ctrlKey || e.metaKey || e.altKey) return;
    const arrows = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    if (e.key in arrows) {
      e.preventDefault();
      this.moveCursor(STEP[arrows[e.key]]);
    } else if (/^[1-9]$/.test(e.key)) {
      const type = this.board.trayTypes[Number(e.key) - 1];
      if (!type) return;
      e.preventDefault();
      this.showCursor();
      this.select(this.selected === type ? null : type);
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (e.target instanceof Element && e.target.closest('button')) return; // 버튼은 원래 동작대로
      e.preventDefault();
      if (e.repeat) return;
      if (this.cursor) this.tapCell(this.cursor.r, this.cursor.c);
      else this.showCursor();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      if (this.cursor) this.removeAt(this.cursor.r, this.cursor.c);
    }
  }

  moveCursor([dr, dc]) {
    if (!this.cursor) {
      this.showCursor();
      return;
    }
    this.cursor.r = clamp(0, this.cursor.r + dr, this.board.rows - 1);
    this.cursor.c = clamp(0, this.cursor.c + dc, this.board.cols - 1);
    this.showCursor();
  }

  /** 커서를 처음 켤 때는 출발역에서 가까운 빈칸에 둔다 */
  showCursor() {
    if (!this.cursor) {
      const { start, cells } = this.board;
      const distance = (cell) => Math.abs(cell.r - start.r) + Math.abs(cell.c - start.c);
      const [first] = cells.filter((cell) => cell.kind === 'blank').sort((a, b) => distance(a) - distance(b));
      this.cursor = { r: first.r, c: first.c };
    }
    const { r, c } = this.cursor;
    this.el.cursor.setAttribute('transform', `translate(${c * TILE} ${r * TILE})`);
    this.el.cursor.setAttribute('visibility', 'visible');
    this.el.board.focus({ preventScroll: true });
  }

  hideCursor() {
    this.cursor = null;
    this.el.cursor.setAttribute('visibility', 'hidden');
  }

  /* ────────────── 기차 달리기 ────────────── */

  depart() {
    if (this.phase !== 'edit') return;
    this.cancelDrag();
    this.clearMarks();
    this.clearToast();
    this.selected = null;
    this.updateEditor();
    this.root.dataset.guide = '';

    const result = trace(this.board);
    const route = buildRoute(result.path);
    this.run = {
      result,
      route,
      distance: 0,
      speed: 0,
      end: result.broken ? Math.max(0.2, route.length - BREAK_MARGIN) : route.length,
      events: this.collectEvents(result.path, route),
      guests: 0,
      nextChug: 0,
      smokeWait: 0
    };
    this.el.cursor.setAttribute('visibility', 'hidden');
    this.setGuests(0);
    this.setPhase('run');
    this.placeTrain();
    this.setMessage('칙칙폭폭! 기차가 달리고 있어요');
    this.el.board.focus({ preventScroll: true });
    this.sound.whistle();
  }

  /** 기차가 지나며 벌어질 일(손님 태우기, 터널 들어가기)을 거리 순으로 모은다 */
  collectEvents(path, route) {
    const events = [];
    path.forEach(({ r, c, to }, i) => {
      const { kind } = this.board.cellAt(r, c);
      const { begin, length } = route.segments[i];
      if (kind === 'stop') events.push({ at: begin + length / 2, kind, r, c });
      if (kind === 'tunnel' && to === null) events.push({ at: begin, kind });
    });
    return events;
  }

  stopTrain() {
    if (this.phase !== 'run') return;
    // 끊긴 길로 출발했다면 도중에 멈춰도 출발 실패로 센다
    if (!this.run.result.success) this.fails++;
    this.returnToEdit();
    this.toast('기차를 멈췄어요');
  }

  returnToEdit() {
    this.run = null;
    this.setPhase('edit');
    this.setGuests(0);
    if (this.cursor) this.showCursor();
    this.updateEditor();
  }

  setFast(isFast) {
    this.isFast = isFast;
    this.el.fast.classList.toggle('rl-selected', isFast);
    this.el.fast.setAttribute('aria-pressed', String(isFast));
  }

  tick(now) {
    if (!this.alive || this.screen !== 'game') return;
    const dt = this.lastFrame === null ? 0 : Math.min(FRAME_MAX, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (this.phase === 'edit') {
      this.elapsed += dt;
      this.renderTime();
    } else if (this.phase === 'run') {
      this.advanceTrain(dt * (this.isFast ? FAST_RATE : 1));
    }
    this.updateSmoke(dt);
    this.rafId = requestAnimationFrame(this.tick);
  }

  advanceTrain(dt) {
    const { run } = this;
    const left = run.end - run.distance;
    const brake = Math.sqrt(2 * TRAIN_ACCEL * Math.max(0, left));
    run.speed = Math.max(TRAIN_MIN_SPEED, Math.min(TRAIN_SPEED, run.speed + TRAIN_ACCEL * dt, brake));
    run.distance = Math.min(run.end, run.distance + run.speed * dt);
    this.placeTrain();

    while (run.events.length && run.events[0].at <= run.distance) this.handleTrainEvent(run.events.shift());
    if (run.distance >= run.nextChug) {
      this.sound.chug();
      run.nextChug = run.distance + CHUG_DISTANCE * (this.isFast ? FAST_RATE : 1);
    }
    run.smokeWait -= dt;
    if (run.smokeWait <= 0) {
      this.emitSmoke();
      run.smokeWait = SMOKE_INTERVAL;
    }
    if (run.distance >= run.end) this.finishRun();
  }

  placeTrain() {
    const { route, distance } = this.run;
    this.carEls.forEach((el, i) => {
      const { x, y, angle } = pointAt(route, distance - i * CAR_GAP);
      el.setAttribute('transform',
        `translate(${(x * TILE).toFixed(2)} ${(y * TILE).toFixed(2)}) rotate(${angle.toFixed(2)})`);
    });
  }

  handleTrainEvent(event) {
    if (event.kind === 'tunnel') {
      this.sound.tunnel();
      return;
    }
    const el = this.el.ground.querySelector(`[data-key="${this.board.keyOf(event.r, event.c)}"]`);
    if (el.classList.contains('rl-visited')) return;
    el.classList.add('rl-visited');
    this.run.guests++;
    this.setGuestText(this.run.guests);
    this.sound.bell();
  }

  /** 손님 수를 처음부터 다시 세고 승강장 모습도 되돌린다 */
  setGuests(count) {
    this.el.ground.querySelectorAll('.rl-visited').forEach((el) => el.classList.remove('rl-visited'));
    this.el.guests.hidden = this.board.stops.length === 0;
    this.setGuestText(count);
  }

  setGuestText(count) {
    this.el['guests-text'].textContent = `${count}/${this.board.stops.length}`;
  }

  emitSmoke() {
    if (this.motionQuery.matches) return;
    const { route, distance, result } = this.run;
    const { x, y, angle, index } = pointAt(route, distance);
    const { from, to } = result.path[index];
    if (from === null || to === null) return; // 역과 터널 안에서는 연기를 내지 않는다
    const puff = this.puffs.reduce((oldest, item) => (item.age > oldest.age ? item : oldest));
    const radian = angle * Math.PI / 180;
    puff.age = 0;
    puff.x = x * TILE + Math.cos(radian) * 16;
    puff.y = y * TILE + Math.sin(radian) * 16;
    puff.drift = (Math.random() - 0.5) * 26;
  }

  updateSmoke(dt) {
    this.puffs.forEach((puff) => {
      if (puff.age >= SMOKE_LIFE) return;
      puff.age = Math.min(SMOKE_LIFE, puff.age + dt);
      const t = puff.age / SMOKE_LIFE;
      const { el } = puff;
      el.setAttribute('cx', (puff.x + puff.drift * t).toFixed(1));
      el.setAttribute('cy', (puff.y - 46 * t).toFixed(1));
      el.setAttribute('r', t >= 1 ? 0 : (5 + 13 * t).toFixed(1));
      el.setAttribute('opacity', (0.75 * (1 - t)).toFixed(2));
    });
  }

  finishRun() {
    const { result } = this.run;
    this.setPhase('settle');
    if (result.success) {
      this.setMessage('도착! 선로를 멋지게 이었어요', 'good');
      this.sound.success();
      this.later(() => this.showResult(), SUCCESS_WAIT_MS);
      return;
    }
    this.fails++;
    this.markBroken(result);
    const isOutside = result.broken && !this.board.cellAt(result.broken.r, result.broken.c);
    const text = isOutside ? '선로가 판 밖으로 나가요' : FAIL_TEXT[result.reason];
    this.setMessage(text, 'bad');
    this.sound.fail();
    this.later(() => {
      this.returnToEdit();
      this.toast(text, 'bad'); // 편집으로 돌아온 뒤에도 까닭을 잠시 더 보여 준다
    }, FAIL_WAIT_MS);
  }

  /* ────────────── 결과 ────────────── */

  showResult() {
    this.stopLoop();
    this.setPhase('result');
    const { el } = this;
    const number = this.stageNumber;
    const stage = STAGES[number - 1];
    const isClean = this.fails === 0 && this.hintsUsed === 0;
    const isQuick = Math.floor(this.elapsed) <= stage.time; // 화면에 보이는 초와 같은 기준
    const stars = 1 + Number(isClean) + Number(isQuick);
    const isBest = this.store.recordClear(number, stars, this.elapsed);
    const isLast = number === STAGES.length;

    el['result-title'].textContent = isLast ? '모든 노선 개통!' : ['완주!', '잘했어요!', '완벽해요!'][stars - 1];
    el['result-stars'].setAttribute('aria-label', `별 ${stars}개`);
    el['result-stars'].innerHTML = starsSvg(0);
    el.goals.innerHTML = [
      [true, '도착역까지 완주'],
      [isClean, '출발 실패와 힌트 없이'],
      [isQuick, `${stage.time}초 안에 완주`]
    ].map(([isMet, text]) => `<li class="${isMet ? 'rl-met' : ''}">${starSvg(isMet)}${text}</li>`).join('');
    el['result-time'].textContent = `기록 ${formatTime(this.elapsed)} · 최단 ${formatTime(this.store.bestOf(number))}`
      + (isBest ? ' 신기록!' : '');
    el.next.textContent = isLast ? '목록으로' : '다음 스테이지';
    el.list.hidden = isLast; // 마지막에는 위의 큰 버튼이 목록으로 가므로 겹치지 않게 숨긴다
    el.result.hidden = false;

    [...el['result-stars'].children].slice(0, stars).forEach((star, i) => {
      this.later(() => {
        star.classList.add('rl-star-on');
        this.sound.star(i);
      }, STAR_STEP_MS * (i + 1));
    });
    el.next.focus({ preventScroll: true });
  }

  renderTime(isForced = false) {
    const second = Math.floor(this.elapsed);
    if (!isForced && second === this.shownSecond) return;
    this.shownSecond = second;
    const { time } = STAGES[this.stageNumber - 1];
    this.el['time-text'].textContent = `${formatTime(this.elapsed)} / ${formatTime(time)}`;
    this.el.time.classList.toggle('rl-late', second > time);
  }

  /* ────────────── 소리 ────────────── */

  toggleMute() {
    this.store.setMuted(this.sound.toggleMute());
    this.updateMute();
    if (!this.sound.muted) this.sound.select();
  }

  updateMute() {
    const { muted } = this.sound;
    this.muteBtns.forEach((button) => {
      button.innerHTML = iconSvg(muted ? 'soundOff' : 'soundOn');
      button.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
      button.setAttribute('aria-pressed', String(muted));
    });
  }
}
