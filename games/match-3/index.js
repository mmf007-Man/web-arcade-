/**
 * 💎 match-3/index.js
 *
 * 매치 3 — 화면, 조작, 진행 담당
 * 판의 규칙은 logic/board.js, 소리는 utils/sound.js가 맡는다.
 * board는 호출 즉시 최종 상태가 되고, 이 파일은 돌려받은 steps를 순서대로 재생한다.
 */

import { Board, COLS, ROWS } from './logic/board.js';
import { Match3Sound } from './utils/sound.js';

export const meta = {
  id: 'match-3',
  title: '매치 3 (Match 3)',
  description: '보석을 바꿔 같은 모양 3개를 맞추세요! 콤보와 특수 보석으로 시간을 늘리는 무한 점수 도전',
  author: 'Antigravity Team',
  category: '퍼즐 / 아케이드',
  icon: '💎',
  thumbnailColor: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f59e0b 100%)',
  version: '1.0.0',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const STORAGE_BEST_KEY = 'arcade_match3_best_score';

// 시간 (단위: 초)
const TIME_MAX = 60;
const TIME_PER_GEM = 0.25;        // 없앤 보석 1개당 회복
const TIME_COMBO_BONUS = 0.5;     // 콤보 2부터 (콤보 - 1)배로 추가 회복
const TIME_COMBO_BONUS_MAX = 2;   // 한 단계에서 받을 수 있는 콤보 추가 회복 상한
const TIME_ITEM_BONUS = 15;       // 시간 충전 아이템
const TIME_WARNING = 10;          // 이 시간 이하면 경고
const DRAIN_BASE = 1;             // 레벨 1에서 1초에 줄어드는 양
const DRAIN_PER_LEVEL = 0.1;      // 레벨마다 더해지는 양 (상한이 없어 결국 끝난다)

// 레벨: n → n+1에 필요한 점수 = LEVEL_BASE + LEVEL_STEP × (n - 1)
const LEVEL_BASE = 1000;
const LEVEL_STEP = 500;
const TEMPO_PER_LEVEL = 0.04;
const TEMPO_MAX = 1.5;

// 에너지와 아이템
const ENERGY_MAX = 1000;          // 이만큼 점수를 얻을 때마다 아이템 1개
const ITEM_START = { hammer: 1, shuffle: 1, time: 1 };
const ITEM_NAMES = { hammer: '망치', shuffle: '셔플', time: '시간 충전' };

// 조작
const DRAG_RATIO = 1 / 3;         // 칸 크기 대비 이만큼 끌면 교환
const HINT_DELAY = 6;             // 입력이 없을 때 힌트까지 걸리는 시간(초)
const RESTART_GUARD_MS = 600;     // 게임 오버 직후 실수로 다시 시작하는 것을 막는 시간

// 애니메이션 (단위: ms)
const SWAP_MS = 160;
const CLEAR_MS = 210;
const CREATE_MS = 130;
const FALL_MS = 130;              // 한 칸 낙하 시간. 거리의 제곱근에 비례(중력처럼)
const SHUFFLE_MS = 380;
const HAMMER_MS = 240;
const NOTICE_MS = 800;            // 자동 셔플 안내를 읽을 시간
const COMBO_SPEEDUP = 0.05;       // 콤보가 이어질 때마다 재생이 빨라지는 비율
const COMBO_SPEED_MIN = 0.7;
const PARTICLE_TOTAL = 60;        // 한 단계에서 만드는 파티클 상한
const PARTICLE_PER_GEM = 5;

// 화면 크기: 글자·버튼의 기준 단위(u)
const UNIT_MIN = 11;
const UNIT_MAX = 22;
const SIDE_PANEL_UNITS = 17;      // 가로 배치에서 옆 패널의 너비
const SIDE_PREFER_RATIO = 1.08;   // 가로 배치의 칸이 이만큼 더 크면 가로 배치를 쓴다

/* ──────────────────────────────────────────
   보석 그림 (색과 모양이 모두 다르다)
   ────────────────────────────────────────── */
const GEMS = [
  { // 빨강 하트
    light: '#fda4af', base: '#f43f5e', dark: '#881337',
    shape: 'M50 88 C22 68 8 52 8 34 C8 20 18 11 30 11 C39 11 46 16 50 24 C54 16 61 11 70 11 C82 11 92 20 92 34 C92 52 78 68 50 88 Z',
    facet: 'M50 24 L50 88 M8 34 L50 44 L92 34'
  },
  { // 주황 마름모
    light: '#fed7aa', base: '#fb7a1e', dark: '#7c2d12',
    shape: 'M50 5 L93 50 L50 95 L7 50 Z',
    facet: 'M50 5 L68 50 L50 95 L32 50 Z M7 50 L93 50'
  },
  { // 노랑 별
    light: '#fef9c3', base: '#facc15', dark: '#854d0e',
    shape: 'M50 5 L63 35 L96 38 L71 60 L79 92 L50 75 L21 92 L29 60 L4 38 L37 35 Z',
    facet: 'M50 5 L50 50 M96 38 L50 50 M79 92 L50 50 M21 92 L50 50 M4 38 L50 50'
  },
  { // 초록 사각형
    light: '#bbf7d0', base: '#22c55e', dark: '#14532d',
    shape: 'M23 11 H77 Q89 11 89 23 V77 Q89 89 77 89 H23 Q11 89 11 77 V23 Q11 11 23 11 Z',
    facet: 'M29 29 H71 V71 H29 Z M14 14 L29 29 M86 14 L71 29 M86 86 L71 71 M14 86 L29 71'
  },
  { // 파랑 원
    light: '#bae6fd', base: '#0ea5e9', dark: '#0c4a6e',
    shape: 'M50 7 A43 43 0 1 1 49.9 7 Z',
    facet: 'M50 24 A26 26 0 1 1 49.9 24 Z'
  },
  { // 보라 삼각형
    light: '#e9d5ff', base: '#a855f7', dark: '#4c1d95',
    shape: 'M44 11 Q50 3 56 11 L94 80 Q98 90 87 90 H13 Q2 90 6 80 Z',
    facet: 'M50 8 L50 62 L10 87 M50 62 L90 87'
  }
];

const ARROW = '<path d="M3 50 L23 29 V41 H77 V29 L97 50 L77 71 V59 H23 V71 Z" fill="#fff" stroke="#0f172a" stroke-width="4" stroke-linejoin="round"/>';
const SPECIAL_MARKS = {
  row: ARROW,
  col: `<g transform="rotate(90 50 50)">${ARROW}</g>`,
  bomb: `
    <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 10"/>
    <path d="M62 36 Q70 24 78 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="79" cy="25" r="6" fill="#fde047" stroke="#ea580c" stroke-width="3"/>
    <circle cx="48" cy="54" r="23" fill="#0f172a" stroke="#fff" stroke-width="4"/>
    <circle cx="40" cy="46" r="5" fill="#fff" opacity="0.85"/>`
};

/** 무지개 보석: 여섯 색 조각과 가운데 흰 별 */
function rainbowSvg() {
  const point = (i) => {
    const a = (i * 60 - 90) * Math.PI / 180;
    return `${(50 + 45 * Math.cos(a)).toFixed(2)} ${(50 + 45 * Math.sin(a)).toFixed(2)}`;
  };
  const wedges = GEMS.map((gem, i) =>
    `<path d="M50 50 L${point(i)} A45 45 0 0 1 ${point(i + 1)} Z" fill="${gem.base}"/>`).join('');
  return `
    ${wedges}
    <circle cx="50" cy="50" r="45" fill="none" stroke="#fff" stroke-width="5"/>
    <path d="M50 21 L58 41 L79 43 L63 57 L68 78 L50 67 L32 78 L37 57 L21 43 L42 41 Z"
      fill="#fff" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>`;
}

function gemSvg(cell) {
  let body;
  if (cell.special === 'rainbow' || !GEMS[cell.color]) {
    body = rainbowSvg();
  } else {
    const gem = GEMS[cell.color];
    body = `
      <path d="${gem.shape}" fill="url(#m3-grad-${cell.color})" stroke="${gem.dark}" stroke-width="4" stroke-linejoin="round"/>
      <path d="${gem.facet}" fill="none" stroke="#fff" stroke-opacity="0.38" stroke-width="2.5" stroke-linejoin="round"/>
      ${SPECIAL_MARKS[cell.special] || ''}`;
  }
  return `<svg class="m3-svg" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
}

function gradientDefs() {
  const defs = GEMS.map((gem, i) => `
    <linearGradient id="m3-grad-${i}" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="${gem.light}"/>
      <stop offset="0.45" stop-color="${gem.base}"/>
      <stop offset="1" stop-color="${gem.dark}"/>
    </linearGradient>`).join('');
  // display:none이면 일부 브라우저에서 그라데이션이 사라지므로 크기만 0으로 둔다
  return `<svg class="m3-defs" width="0" height="0" aria-hidden="true"><defs>${defs}</defs></svg>`;
}

/* ──────────────────────────────────────────
   작은 도우미
   ────────────────────────────────────────── */
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));
const format = (n) => Math.round(n).toLocaleString('ko-KR');
const cellTransform = (r, c) => `translate3d(${c * 100}%, ${r * 100}%, 0)`;
const isAdjacent = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
const levelNeed = (level) => LEVEL_BASE + LEVEL_STEP * (level - 1);

function loadBest() {
  try {
    const value = parseInt(localStorage.getItem(STORAGE_BEST_KEY) || '0', 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch (e) {
    return 0; // 비공개 모드 등에서 저장소를 못 써도 게임은 돌아간다
  }
}

function storeBest(value) {
  try {
    localStorage.setItem(STORAGE_BEST_KEY, String(value));
  } catch (e) { /* 저장 실패는 무시 */ }
}

export class Game {
  constructor() {
    this.container = null;
    this.root = null;
    this.alive = false;
    this.session = 0;        // 새 판이나 종료마다 바뀌는 번호. 지난 판의 재생을 걸러낸다
    this.state = 'ready';    // ready | playing | over
    this.busy = false;       // 재생 중 여부

    this.board = null;
    this.sound = null;
    this.soundStarted = false;

    this.timers = new Set();
    this.rafId = 0;
    this.layoutRafId = 0;
    this.lastFrame = null;
    this.resizeObserver = null;
    this.styleLink = null;

    this.gemEls = new Map(); // 보석 id → DOM 요소
    this.cellSize = 40;

    this.bestScore = loadBest();
    this.resetProgress();

    this.tick = this.tick.bind(this);
    this.layout = this.layout.bind(this);
    this.requestLayout = this.requestLayout.bind(this);
    this.handleStyleReady = this.handleStyleReady.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
  }

  resetProgress() {
    this.score = 0;
    this.level = 1;
    this.levelScore = 0;     // 현재 레벨에서 모은 점수
    this.energy = 0;
    this.items = { ...ITEM_START };
    this.timeLeft = TIME_MAX;
    this.maxCombo = 0;
    this.bestAtStart = this.bestScore;
    this.idle = 0;
    this.hinted = false;
    this.lastWarningAt = 0;
    this.shownSecond = -1;
    this.isHammerMode = false;
    this.selected = null;
    this.cursor = { r: Math.floor(ROWS / 2), c: Math.floor(COLS / 2) };
    this.cursorVisible = false;
    this.drag = null;
  }

  /* ────────────── 시작과 정리 ────────────── */

  loadStyle() {
    let link = document.getElementById('style-match-3');
    if (!link) {
      link = document.createElement('link');
      link.id = 'style-match-3';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
    this.styleLink = link;
  }

  mount(container) {
    this.container = container;
    this.alive = true;
    this.loadStyle();
    this.board = new Board();
    try {
      this.sound = new Match3Sound();
    } catch (e) {
      console.error('매치3 소리를 준비하지 못했습니다.', e);
      this.sound = null;
    }

    this.renderLayout();
    this.bindEvents();
    this.board.reset();
    this.syncBoard();
    this.updateHud();
    this.renderTime();

    // 스타일이 늦게 도착하면 크기를 잘못 재므로, 준비될 때까지 숨겼다가 다시 맞춘다
    if (this.styleLink.sheet) {
      this.handleStyleReady();
    } else {
      this.root.style.visibility = 'hidden';
      this.styleLink.addEventListener('load', this.handleStyleReady);
      this.later(this.handleStyleReady, 1500);
    }
    this.rafId = requestAnimationFrame(this.tick);
  }

  handleStyleReady() {
    if (!this.alive) return;
    this.layout();
    if (this.root.style.visibility === 'hidden') this.root.style.visibility = '';
    if (this.state === 'ready') this.startBtn.focus({ preventScroll: true });
  }

  unmount() {
    if (!this.alive) return;
    if (this.state === 'playing') this.saveBest();
    this.alive = false;
    this.session++;
    this.busy = false;
    this.state = 'ready';
    cancelAnimationFrame(this.rafId);
    cancelAnimationFrame(this.layoutRafId);
    this.layoutRafId = 0;
    this.clearTimers();
    this.unbindEvents();
    if (this.sound) {
      try { this.sound.dispose(); } catch (e) { console.error(e); }
      this.sound = null;
    }
    this.soundStarted = false;
    this.drag = null;
    this.gemEls.clear();
    if (this.root) this.root.remove();
    this.root = null;
    if (this.container) this.container.innerHTML = '';
    this.container = null;
  }

  renderLayout() {
    this.container.innerHTML = `
      <div class="m3-root" id="m3-app">
        ${gradientDefs()}
        <header class="m3-header">
          <div class="m3-box m3-box-score">
            <span class="m3-box-label">점수</span>
            <span class="m3-box-value" id="m3-score">0</span>
          </div>
          <div class="m3-box m3-box-best">
            <span class="m3-box-label">최고 점수</span>
            <span class="m3-box-value" id="m3-best">0</span>
          </div>
          <div class="m3-box m3-box-level">
            <span class="m3-box-label">레벨</span>
            <span class="m3-box-value" id="m3-level">1</span>
          </div>
          <button type="button" class="m3-mute" id="m3-mute" aria-label="소리 끄기"><span class="m3-mute-icon">🔊</span></button>
        </header>

        <section class="m3-time" id="m3-time" aria-label="남은 시간">
          <span class="m3-gauge-icon">⏱️</span>
          <div class="m3-track"><div class="m3-bar m3-time-bar" id="m3-time-bar"></div></div>
          <span class="m3-time-text" id="m3-time-text">${TIME_MAX}초</span>
        </section>

        <main class="m3-stage" id="m3-stage">
          <div class="m3-board" id="m3-board" tabindex="-1" role="application"
            aria-label="매치 3 판. 방향키로 움직이고 스페이스로 고릅니다.">
            <div class="m3-field" id="m3-field">
              <div class="m3-gems" id="m3-gems"></div>
              <div class="m3-frame m3-frame-select" id="m3-select" hidden></div>
              <div class="m3-frame m3-frame-cursor" id="m3-cursor" hidden></div>
              <div class="m3-fx" id="m3-fx"></div>
            </div>
          </div>
          <div class="m3-toast" id="m3-toast" role="status" aria-live="polite"></div>

          <div class="m3-overlay" id="m3-start-screen">
            <div class="m3-card">
              <h2 class="m3-card-title">💎 매치 3</h2>
              <ul class="m3-rules">
                <li>옆 보석과 바꿔 <b>같은 모양 3개</b>를 맞추세요</li>
                <li><b>4개</b>는 줄 폭탄, <b>ㄱ·ㅜ·十 모양</b>은 폭탄, <b>5개</b>는 무지개!</li>
                <li>보석을 없애면 <b>시간</b>이 늘어나요</li>
                <li>에너지를 채우면 <b>아이템</b>을 받아요</li>
              </ul>
              <button type="button" class="m3-main-btn" id="m3-start">게임 시작</button>
            </div>
          </div>

          <div class="m3-overlay" id="m3-over-screen" hidden>
            <div class="m3-card">
              <h2 class="m3-card-title">시간 끝!</h2>
              <div class="m3-record" id="m3-record" hidden>🏆 신기록!</div>
              <div class="m3-final-score" id="m3-final-score">0</div>
              <div class="m3-final-info">
                <span>최고 점수 <b id="m3-final-best">0</b></span>
                <span>최고 콤보 <b id="m3-final-combo">0</b></span>
                <span>레벨 <b id="m3-final-level">1</b></span>
              </div>
              <button type="button" class="m3-main-btn" id="m3-restart">다시 시작</button>
            </div>
          </div>
        </main>

        <footer class="m3-footer">
          <section class="m3-energy" aria-label="에너지">
            <span class="m3-gauge-icon">⚡</span>
            <div class="m3-track"><div class="m3-bar m3-energy-bar" id="m3-energy-bar"></div></div>
            <span class="m3-gauge-icon">🎁</span>
          </section>
          <div class="m3-items">
            ${this.itemButton('hammer', '🔨', '보석 1개를 골라 없애기')}
            ${this.itemButton('shuffle', '🔀', '판 전체 섞기')}
            ${this.itemButton('time', '⏰', `시간 ${TIME_ITEM_BONUS}초 늘리기`)}
          </div>
        </footer>
      </div>
    `;

    const $ = (id) => this.container.querySelector(`#${id}`);
    this.root = $('m3-app');
    this.headerEl = this.root.querySelector('.m3-header');
    this.footerEl = this.root.querySelector('.m3-footer');
    this.scoreEl = $('m3-score');
    this.bestEl = $('m3-best');
    this.levelEl = $('m3-level');
    this.muteBtn = $('m3-mute');
    this.timeEl = $('m3-time');
    this.timeBarEl = $('m3-time-bar');
    this.timeTextEl = $('m3-time-text');
    this.boardEl = $('m3-board');
    this.fieldEl = $('m3-field');
    this.gemsEl = $('m3-gems');
    this.selectEl = $('m3-select');
    this.cursorEl = $('m3-cursor');
    this.fxEl = $('m3-fx');
    this.toastEl = $('m3-toast');
    this.startScreenEl = $('m3-start-screen');
    this.overScreenEl = $('m3-over-screen');
    this.startBtn = $('m3-start');
    this.restartBtn = $('m3-restart');
    this.energyBarEl = $('m3-energy-bar');
    this.itemBtns = {};
    this.itemBadges = {};
    Object.keys(ITEM_START).forEach((type) => {
      this.itemBtns[type] = $(`m3-item-${type}`);
      this.itemBadges[type] = $(`m3-badge-${type}`);
    });
    this.updateMuteButton();
  }

  itemButton(type, icon, title) {
    return `
      <button type="button" class="m3-item" id="m3-item-${type}" title="${title}">
        <span class="m3-item-icon">${icon}</span>
        <span class="m3-item-label">${ITEM_NAMES[type]}</span>
        <span class="m3-badge" id="m3-badge-${type}">0</span>
      </button>`;
  }

  bindEvents() {
    this.boardEl.addEventListener('pointerdown', this.handlePointerDown);
    this.boardEl.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('visibilitychange', this.handleVisibility);

    // 아래 리스너는 요소와 함께 사라진다
    this.startBtn.addEventListener('click', () => this.startGame());
    this.restartBtn.addEventListener('click', () => {
      if (performance.now() - this.overAt >= RESTART_GUARD_MS) this.startGame();
    });
    this.muteBtn.addEventListener('click', (e) => this.toggleMute(e));
    Object.keys(this.itemBtns).forEach((type) => {
      this.itemBtns[type].addEventListener('click', () => this.useItem(type));
    });

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(this.requestLayout);
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', this.requestLayout);
  }

  unbindEvents() {
    if (this.boardEl) this.boardEl.removeEventListener('pointerdown', this.handlePointerDown);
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

  /** 닫거나 다시 시작하면 함께 취소되는 setTimeout */
  later(fn, ms) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (this.alive) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  cancelLater(id) {
    clearTimeout(id);
    this.timers.delete(id);
  }

  /** 취소되면 영영 이어지지 않으므로, 닫은 뒤에 재생이 계속될 일이 없다 */
  wait(ms) {
    return new Promise((resolve) => this.later(resolve, ms));
  }

  clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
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
   * 남는 공간에 들어가는 가장 큰 정사각형 칸을 구한다.
   * 세로 배치(위아래)와 가로 배치(판 옆에 패널) 중 칸이 더 커지는 쪽을 쓴다.
   * 보석 위치는 모두 % 단위라서 재생 도중 크기가 바뀌어도 어긋나지 않는다.
   */
  layout() {
    if (!this.alive) return;
    const style = getComputedStyle(this.container);
    const width = Math.floor(this.container.clientWidth
      - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0));
    const height = Math.floor(this.container.clientHeight
      - parseFloat(style.paddingTop || 0) - parseFloat(style.paddingBottom || 0));
    if (width <= 0 || height <= 0) return;

    const root = this.root;
    root.style.width = `${width}px`;
    root.style.height = `${height}px`;

    // 1) 세로 배치: 위아래 정보 영역의 실제 높이를 재고 남는 높이를 판에 준다
    let unit = clamp(UNIT_MIN, Math.min(width / 30, height / 52), UNIT_MAX);
    root.classList.remove('m3-side');
    root.style.setProperty('--m3-u', `${unit}px`);
    const gap = parseFloat(getComputedStyle(root).rowGap) || 0;
    const hudUnits = (this.headerEl.offsetHeight + this.timeEl.offsetHeight
      + this.footerEl.offsetHeight + gap * 3) / unit;
    const fitStack = (u) => Math.floor(Math.min(
      (width - u) / COLS,
      (height - u - hudUnits * u) / ROWS
    ));
    let cell = fitStack(unit);
    // 너비가 좁아 높이가 남으면(긴 아이폰) 칸이 줄지 않는 선에서 글자와 버튼을 키운다
    for (let u = unit + 0.5; u <= Math.min(width / 25, UNIT_MAX); u += 0.5) {
      if (fitStack(u) < cell) break;
      unit = u;
    }

    // 2) 가로 배치: 높이를 판이 모두 쓴다
    const sideUnit = clamp(UNIT_MIN, Math.min(width / 44, height / 28), UNIT_MAX);
    const sideCell = Math.floor(Math.min(
      (width - sideUnit * (SIDE_PANEL_UNITS + 2)) / COLS,
      (height - sideUnit) / ROWS
    ));
    const isSide = sideCell > cell * SIDE_PREFER_RATIO;
    if (isSide) {
      cell = sideCell;
      unit = sideUnit;
    }
    cell = Math.max(16, cell);

    const boardWidth = cell * COLS + unit; // 판의 안쪽 여백은 양쪽 0.5u
    root.classList.toggle('m3-side', isSide);
    root.style.setProperty('--m3-u', `${unit}px`);
    root.style.setProperty('--m3-s', `${cell}px`);
    root.style.setProperty('--m3-board-w', `${boardWidth}px`);
    root.style.setProperty('--m3-panel-w', `${sideUnit * SIDE_PANEL_UNITS}px`);
    root.style.setProperty('--m3-hud-w', `${Math.min(width, Math.max(boardWidth, unit * 25))}px`);

    if (cell !== this.cellSize) this.cancelDrag(); // 잡고 있던 좌표가 더는 맞지 않는다
    this.cellSize = cell;
  }

  /* ────────────── 진행 ────────────── */

  startGame() {
    if (!this.alive || this.state === 'playing') return;
    this.session++;
    this.clearTimers();
    this.busy = false;
    this.resetProgress();
    this.board.reset();

    this.fxEl.textContent = '';
    this.gemsEl.textContent = '';
    this.gemEls.clear();
    this.toastEl.classList.remove('m3-show');
    this.root.classList.remove('m3-danger', 'm3-hammering');
    this.boardEl.classList.remove('m3-shake');
    this.startScreenEl.hidden = true;
    this.overScreenEl.hidden = true;

    this.state = 'playing';
    this.lastFrame = null;
    this.syncBoard();
    this.hideCursor();
    this.setSelected(null);
    this.updateHud();
    this.renderTime();
    this.focusBoard();

    // 버튼을 누른 순간이라 iOS에서도 소리를 켤 수 있다
    this.soundStarted = true;
    this.callSound('setTempo', 1);
    this.callSound('startBGM');
  }

  gameOver() {
    this.state = 'over';
    this.overAt = performance.now();
    this.cancelDrag();
    this.clearHint();
    this.setHammerMode(false);
    this.setSelected(null);
    this.hideCursor();
    this.root.classList.remove('m3-danger');
    this.callSound('stopBGM');
    this.sfx('playGameOver');

    const isRecord = this.score > this.bestAtStart;
    this.saveBest();
    this.updateHud();

    const find = (id) => this.root.querySelector(id);
    find('#m3-record').hidden = !isRecord;
    find('#m3-final-score').textContent = format(this.score);
    find('#m3-final-best').textContent = format(this.bestScore);
    find('#m3-final-combo').textContent = this.maxCombo;
    find('#m3-final-level').textContent = this.level;
    this.overScreenEl.hidden = false;
    // 연타하던 키가 버튼을 누르지 않도록 잠시 뒤에 포커스를 준다
    this.later(() => {
      if (this.state === 'over') this.restartBtn.focus({ preventScroll: true });
    }, RESTART_GUARD_MS);
  }

  saveBest() {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      storeBest(this.bestScore);
    }
  }

  /** 매 프레임: 실제로 흐른 시간만큼 게이지를 줄인다 */
  tick(now) {
    if (!this.alive) return;
    this.rafId = requestAnimationFrame(this.tick);
    const dt = this.lastFrame === null ? 0 : clamp(0, (now - this.lastFrame) / 1000, 1);
    this.lastFrame = now;
    if (this.state !== 'playing' || document.hidden) return;

    if (!this.busy) {
      this.timeLeft -= dt * (DRAIN_BASE + DRAIN_PER_LEVEL * (this.level - 1));
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.renderTime();
        this.gameOver();
        return;
      }
      if (this.timeLeft <= TIME_WARNING && now - this.lastWarningAt >= 1000) {
        this.lastWarningAt = now;
        this.sfx('playWarning');
      }
      this.idle += dt;
      if (this.idle >= HINT_DELAY && !this.hinted && !this.isHammerMode && !this.drag) this.showHint();
    }
    this.renderTime();
  }

  canAct() {
    return this.alive && this.state === 'playing' && !this.busy;
  }

  /**
   * 재생이 필요한 동작을 하나씩만 실행한다.
   * 도중에 예외가 나도 화면을 판에 맞추고 입력을 반드시 푼다.
   */
  async run(action) {
    if (!this.canAct()) return;
    const session = this.session;
    this.busy = true;
    this.noteInput();
    this.setSelected(null);
    try {
      await action();
      if (session === this.session) await this.settle();
    } catch (e) {
      console.error('매치3 재생 중 오류가 발생했습니다.', e);
    } finally {
      if (session === this.session && this.alive) {
        try {
          this.syncBoard();
          this.updateHud();
        } catch (e) {
          console.error(e);
        }
        this.idle = 0;
        this.busy = false;
      }
    }
  }

  /** 연쇄가 모두 끝난 뒤: 화면 맞춤 → 레벨 → 아이템 → 막힌 판 섞기 */
  async settle() {
    this.syncBoard();

    let leveledUp = false;
    while (this.levelScore >= levelNeed(this.level)) {
      this.levelScore -= levelNeed(this.level);
      this.level++;
      leveledUp = true;
    }
    const messages = [];
    if (leveledUp) {
      messages.push(`레벨 ${this.level}! 시간이 더 빨리 줄어요`);
      this.callSound('setTempo', Math.min(TEMPO_MAX, 1 + TEMPO_PER_LEVEL * (this.level - 1)));
      this.sfx('playLevelUp');
      this.pulse(this.levelEl.parentElement);
    }

    const types = Object.keys(ITEM_NAMES);
    const gained = [];
    while (this.energy >= ENERGY_MAX) {
      this.energy -= ENERGY_MAX;
      const type = types[Math.floor(Math.random() * types.length)];
      this.items[type]++;
      gained.push(ITEM_NAMES[type]);
      this.pulse(this.itemBtns[type]);
    }
    if (gained.length) {
      messages.push(`🎁 ${gained.join(', ')} 획득!`);
      if (!leveledUp) this.sfx('playItem');
    }
    if (messages.length) this.showToast(messages.join('\n'));
    this.updateHud();

    if (!this.board.hasMoves()) {
      if (messages.length) await this.wait(NOTICE_MS);
      this.showToast('맞출 보석이 없어요. 판을 섞을게요!');
      await this.wait(NOTICE_MS);
      await this.playShuffle(this.board.shuffle().moves);
    }
  }

  /* ────────────── 재생 ────────────── */

  swap(a, b) {
    return this.run(async () => {
      const elA = this.gemEls.get(this.board.grid[a.r][a.c].id);
      const elB = this.gemEls.get(this.board.grid[b.r][b.c].id);
      const { valid, steps } = this.board.trySwap(a, b);
      const easing = 'cubic-bezier(0.4, 0, 0.3, 1)';

      this.sfx('playSwap');
      if (elA) elA.style.zIndex = '2'; // 끌어온 보석이 위로 지나간다
      this.moveGem(elA, b, SWAP_MS, easing);
      this.moveGem(elB, a, SWAP_MS, easing);
      await this.wait(SWAP_MS);

      if (!valid) {
        this.sfx('playInvalid');
        this.moveGem(elA, a, SWAP_MS, easing);
        this.moveGem(elB, b, SWAP_MS, easing);
        await this.wait(SWAP_MS);
      }
      if (elA) elA.style.zIndex = '';
      await this.playSteps(steps);
    });
  }

  async playSteps(steps) {
    for (const step of steps) await this.playStep(step);
  }

  async playStep(step) {
    const speed = Math.max(COMBO_SPEED_MIN, 1 - COMBO_SPEEDUP * (step.combo - 1));

    // 1) 제거: 점수와 시간은 이 순간에 반영한다
    this.applyGain(step);
    this.sfx('playMatch', step.combo);
    new Set(step.activated.map((cell) => cell.special)).forEach((type) => this.sfx('playSpecial', type));
    this.showStepEffects(step);
    step.cleared.forEach(({ id }) => {
      const el = this.gemEls.get(id);
      if (el) el.classList.add('m3-clear');
    });
    await this.wait(CLEAR_MS * speed);
    step.cleared.forEach(({ id }) => this.removeGem(id));

    // 2) 특수 보석 생성
    if (step.created.length) {
      step.created.forEach(({ r, c, cell }) => {
        this.addGem(cell, r, c).classList.add('m3-born');
      });
      await this.wait(CREATE_MS * speed);
    }

    // 3) 낙하와 새 보석: 시작 위치를 모두 잡고 한 번만 계산시킨 뒤 함께 떨어뜨린다
    const falls = [];
    step.moves.forEach(({ id, from, to }) => {
      const el = this.gemEls.get(id);
      if (el) falls.push({ el, to, distance: to.r - from.r });
    });
    step.spawned.forEach(({ cell, from, to }) => {
      falls.push({ el: this.addGem(cell, from.r, from.c), to, distance: to.r - from.r });
    });
    if (!falls.length) return;
    falls.forEach(({ el }) => { el.querySelector('.m3-svg').style.animation = 'none'; });
    void this.gemsEl.offsetWidth;

    let longest = 0;
    falls.forEach(({ el, to, distance }) => {
      const ms = FALL_MS * Math.sqrt(Math.max(1, distance)) * speed;
      longest = Math.max(longest, ms);
      this.moveGem(el, to, ms, 'cubic-bezier(0.333, 0, 0.667, 0.333)'); // 등가속도
      el.querySelector('.m3-svg').style.animation = `m3Land 160ms ${ms}ms ease-out`;
    });
    await this.wait(longest + 20);
  }

  applyGain(step) {
    this.score += step.score;
    this.levelScore += step.score;
    this.energy += step.score;
    this.maxCombo = Math.max(this.maxCombo, step.combo);
    const bonus = step.combo >= 2
      ? Math.min(TIME_COMBO_BONUS_MAX, TIME_COMBO_BONUS * (step.combo - 1))
      : 0;
    this.timeLeft = Math.min(TIME_MAX, this.timeLeft + step.cleared.length * TIME_PER_GEM + bonus);
    this.updateHud();
  }

  async playShuffle(moves) {
    this.sfx('playItem');
    moves.forEach(({ id, to }) => {
      this.moveGem(this.gemEls.get(id), to, SHUFFLE_MS, 'cubic-bezier(0.5, 0, 0.2, 1)');
    });
    await this.wait(SHUFFLE_MS + 20);
  }

  /* ────────────── 보석 요소 ────────────── */

  addGem(cell, r, c) {
    const el = document.createElement('div');
    el.className = 'm3-gem';
    if (cell.special) el.classList.add('m3-special', `m3-special-${cell.special}`);
    el.dataset.look = `${cell.color}/${cell.special}`;
    el.innerHTML = `<div class="m3-gem-in">${gemSvg(cell)}</div>`;
    this.moveGem(el, { r, c }, 0);
    this.gemsEl.appendChild(el);
    this.gemEls.set(cell.id, el);
    return el;
  }

  moveGem(el, to, ms, easing = 'linear') {
    if (!el) return;
    el.style.transition = ms > 0 ? `transform ${ms}ms ${easing}` : 'none';
    el.style.transform = cellTransform(to.r, to.c);
  }

  removeGem(id) {
    const el = this.gemEls.get(id);
    if (el) el.remove();
    this.gemEls.delete(id);
  }

  /** 화면을 board.grid와 똑같이 맞춘다. 셔플은 id를 둔 채 색을 바꿀 수 있어 모양도 비교한다 */
  syncBoard() {
    const live = new Set();
    this.board.grid.forEach((row, r) => row.forEach((cell, c) => {
      live.add(cell.id);
      let el = this.gemEls.get(cell.id);
      if (el && el.dataset.look !== `${cell.color}/${cell.special}`) {
        this.removeGem(cell.id);
        el = null;
      }
      if (!el) el = this.addGem(cell, r, c);
      el.classList.remove('m3-clear', 'm3-born');
      el.style.zIndex = '';
      this.moveGem(el, { r, c }, 0);
    }));
    [...this.gemEls.keys()].forEach((id) => {
      if (!live.has(id)) this.removeGem(id);
    });
  }

  /* ────────────── 효과 ────────────── */

  get isReducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** 효과 요소를 붙이고 시간이 지나면 지운다 */
  addEffect(className, r, c, ms, text = '') {
    const el = document.createElement('div');
    el.className = className;
    el.style.left = `${(c + 0.5) / COLS * 100}%`;
    el.style.top = `${(r + 0.5) / ROWS * 100}%`;
    if (text) el.textContent = text;
    this.fxEl.appendChild(el);
    this.later(() => el.remove(), ms);
    return el;
  }

  showStepEffects(step) {
    const { cleared, activated, combo, score } = step;
    const reduced = this.isReducedMotion;

    activated.forEach(({ r, c, special }) => {
      this.addEffect(`m3-blast m3-blast-${special}`, r, c, 420);
    });

    // 특수끼리 섞으면 5×5처럼 범위가 넓어지므로, 실제로 없어진 칸을 모두 번쩍인다
    if (activated.length) {
      cleared.forEach(({ r, c }) => this.addEffect('m3-hit', r, c, 320));
    }

    if (cleared.length) {
      const centerR = cleared.reduce((sum, cell) => sum + cell.r, 0) / cleared.length;
      const centerC = cleared.reduce((sum, cell) => sum + cell.c, 0) / cleared.length;
      const popup = this.addEffect('m3-popup', clamp(0.4, centerR, ROWS - 1), clamp(0.6, centerC, COLS - 1.6), 850, `+${format(score)}`);
      popup.style.setProperty('--m3-pop', Math.min(1.7, 1 + combo * 0.1));
      if (!reduced) this.addParticles(cleared);
    }

    if (combo >= 2) {
      const old = this.fxEl.querySelector('.m3-combo');
      if (old) old.remove();
      const tier = combo >= 7 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;
      this.addEffect(`m3-combo m3-combo-${tier}`, 1.4, (COLS - 1) / 2, 950, `콤보 ×${combo}`);
    }

    const isBig = combo >= 4 || activated.some(({ special }) => special === 'bomb' || special === 'rainbow');
    if (isBig && !reduced) this.restartAnimation(this.boardEl, 'm3-shake');
  }

  addParticles(cleared) {
    const each = clamp(1, Math.floor(PARTICLE_TOTAL / cleared.length), PARTICLE_PER_GEM);
    const fragment = document.createDocumentFragment();
    const particles = [];
    cleared.forEach(({ r, c, color }) => {
      for (let i = 0; i < each; i++) {
        const el = document.createElement('i');
        const angle = Math.random() * Math.PI * 2;
        const reach = 0.5 + Math.random() * 0.9;
        el.className = 'm3-particle';
        el.style.left = `${(c + 0.5) / COLS * 100}%`;
        el.style.top = `${(r + 0.5) / ROWS * 100}%`;
        el.style.background = GEMS[color] ? GEMS[color].base : '#fff';
        el.style.setProperty('--m3-dx', (Math.cos(angle) * reach).toFixed(2));
        el.style.setProperty('--m3-dy', (Math.sin(angle) * reach).toFixed(2));
        fragment.appendChild(el);
        particles.push(el);
      }
    });
    this.fxEl.appendChild(fragment);
    this.later(() => particles.forEach((el) => el.remove()), 560);
  }

  restartAnimation(el, className) {
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  pulse(el) {
    this.restartAnimation(el, 'm3-pulse');
  }

  showToast(text) {
    if (this.toastTimer) this.cancelLater(this.toastTimer);
    this.toastEl.textContent = text;
    this.toastEl.classList.add('m3-show');
    this.toastTimer = this.later(() => this.toastEl.classList.remove('m3-show'), 1700);
  }

  /* ────────────── 정보 표시 ────────────── */

  updateHud() {
    this.scoreEl.textContent = format(this.score);
    this.bestEl.textContent = format(Math.max(this.bestScore, this.score));
    this.levelEl.textContent = this.level;
    const ratio = clamp(0, this.energy / ENERGY_MAX, 1);
    this.energyBarEl.style.transform = `translateX(${(ratio - 1) * 100}%)`;
    Object.keys(this.itemBtns).forEach((type) => {
      const count = this.items[type];
      const isUsable = this.state === 'playing' && count > 0;
      this.itemBadges[type].textContent = count;
      // disabled 속성은 포커스를 잃게 하므로 모양과 aria 속성으로만 알린다
      this.itemBtns[type].classList.toggle('m3-off', !isUsable);
      this.itemBtns[type].setAttribute('aria-disabled', String(!isUsable));
    });
  }

  renderTime() {
    const ratio = clamp(0, this.timeLeft / TIME_MAX, 1);
    this.timeBarEl.style.transform = `translateX(${(ratio - 1) * 100}%)`;
    const second = Math.ceil(this.timeLeft);
    if (second !== this.shownSecond) {
      this.shownSecond = second;
      this.timeTextEl.textContent = `${second}초`;
    }
    this.root.classList.toggle('m3-danger', this.state === 'playing' && this.timeLeft <= TIME_WARNING);
  }

  /* ────────────── 소리 ────────────── */

  /** 시작 버튼을 누르기 전에는 소리 모듈을 건드리지 않는다 */
  callSound(method, ...args) {
    if (!this.sound || !this.soundStarted) return;
    try {
      this.sound[method](...args);
    } catch (e) {
      console.error('매치3 소리 재생 오류', e);
    }
  }

  /** 효과음. 탭이 가려진 동안에는 멈춘 오디오를 깨우지 않도록 건너뛴다 */
  sfx(method, ...args) {
    if (!document.hidden) this.callSound(method, ...args);
  }

  toggleMute(e) {
    if (!this.sound) return;
    try {
      const muted = this.sound.toggleMute();
      if (!muted && this.state === 'playing') this.callSound('startBGM');
    } catch (err) {
      console.error(err);
    }
    this.updateMuteButton();
    if (e.detail > 0 && this.state === 'playing') this.focusBoard();
  }

  updateMuteButton() {
    const muted = !this.sound || this.sound.isMuted;
    this.muteBtn.firstElementChild.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
  }

  handleVisibility() {
    this.lastFrame = null; // 가려진 동안 흐른 시간은 세지 않는다
    if (document.hidden) {
      this.cancelDrag();
      if (this.state === 'playing') this.saveBest();
      this.callSound('suspend');
    } else {
      this.callSound('resume');
    }
  }

  /* ────────────── 힌트, 선택, 커서 ────────────── */

  noteInput() {
    this.idle = 0;
    this.clearHint();
  }

  showHint() {
    this.hinted = true;
    const hint = this.board.findHint();
    if (!hint) return;
    [hint.a, hint.b].forEach(({ r, c }) => {
      const el = this.gemEls.get(this.board.grid[r][c].id);
      if (el) el.classList.add('m3-hint');
    });
  }

  clearHint() {
    if (!this.hinted) return;
    this.hinted = false;
    this.gemsEl.querySelectorAll('.m3-hint').forEach((el) => el.classList.remove('m3-hint'));
  }

  setSelected(pos) {
    this.selected = pos;
    this.selectEl.hidden = !pos;
    if (pos) this.selectEl.style.transform = cellTransform(pos.r, pos.c);
  }

  showCursor(pos) {
    this.cursor = pos;
    this.cursorVisible = true;
    this.cursorEl.hidden = false;
    this.cursorEl.style.transform = cellTransform(pos.r, pos.c);
  }

  hideCursor() {
    this.cursorVisible = false;
    this.cursorEl.hidden = true;
  }

  focusBoard() {
    this.boardEl.focus({ preventScroll: true });
  }

  /** 칸을 고르는 동작(두 번 탭, Space/Enter)의 공통 처리 */
  pick(pos) {
    if (this.isHammerMode) {
      this.applyHammer(pos);
      return;
    }
    const first = this.selected;
    if (!first) {
      this.setSelected(pos);
    } else if (first.r === pos.r && first.c === pos.c) {
      this.setSelected(null);
    } else if (isAdjacent(first, pos)) {
      this.swap(first, pos);
    } else {
      this.setSelected(pos);
    }
  }

  /* ────────────── 터치·마우스 ────────────── */

  cellAt(e) {
    const rect = this.fieldEl.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left) / rect.width * COLS);
    const r = Math.floor((e.clientY - rect.top) / rect.height * ROWS);
    return r >= 0 && r < ROWS && c >= 0 && c < COLS ? { r, c } : null;
  }

  handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // 이미 누른 손가락이 있으면 다른 손가락은 무시한다.
    // (isPrimary가 새로 들어왔다면 이전 손가락의 떼기를 놓친 것이므로 새로 받는다)
    if (this.drag && this.drag.id !== e.pointerId && !e.isPrimary) return;
    e.preventDefault();
    this.drag = null;
    if (!this.canAct()) return;
    const pos = this.cellAt(e);
    if (!pos) return;

    this.focusBoard();
    this.noteInput();
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, isDone: false };
    if (this.isHammerMode) {
      this.showCursor(pos);
    } else {
      this.hideCursor();
      this.cursor = pos;
      const el = this.gemEls.get(this.board.grid[pos.r][pos.c].id);
      if (el) el.classList.add('m3-press');
    }
  }

  handlePointerMove(e) {
    if (this.isHammerMode && this.canAct() && (!this.drag || this.drag.id === e.pointerId)) {
      // 망치: 손가락이나 마우스 아래 칸을 강조한다
      const pos = this.cellAt(e);
      if (pos) this.showCursor(pos);
      return;
    }
    const drag = this.drag;
    if (!drag || drag.id !== e.pointerId || drag.isDone) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < this.cellSize * DRAG_RATIO) return;

    drag.isDone = true; // 한 번 끌 때 한 번만 교환한다
    this.clearPress();
    if (!this.canAct()) return;
    const to = Math.abs(dx) > Math.abs(dy)
      ? { r: drag.pos.r, c: drag.pos.c + Math.sign(dx) }
      : { r: drag.pos.r + Math.sign(dy), c: drag.pos.c };
    if (to.r < 0 || to.r >= ROWS || to.c < 0 || to.c >= COLS) return;
    this.swap(drag.pos, to);
  }

  handlePointerUp(e) {
    const drag = this.drag;
    if (!drag || drag.id !== e.pointerId) return;
    this.cancelDrag();
    if (drag.isDone || !this.canAct()) return;
    if (this.isHammerMode) {
      const pos = this.cellAt(e); // 누른 채 옮겨서 조준할 수 있다. 판 밖에서 떼면 아무 일도 없다
      if (pos) this.pick(pos);
    } else {
      this.pick(drag.pos);
    }
  }

  handlePointerCancel(e) {
    if (this.drag && this.drag.id === e.pointerId) this.cancelDrag();
  }

  cancelDrag() {
    this.drag = null;
    this.clearPress();
  }

  clearPress() {
    if (!this.gemsEl) return;
    this.gemsEl.querySelectorAll('.m3-press').forEach((el) => el.classList.remove('m3-press'));
  }

  /* ────────────── 키보드 ────────────── */

  handleKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (this.state !== 'playing') return;

    const direction = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]
    }[e.key];
    const isPick = e.key === ' ' || e.key === 'Enter';
    if (!direction && !isPick) return;

    // 버튼에 포커스가 있으면 Space/Enter는 그 버튼의 몫이다
    const target = e.target instanceof Element ? e.target : null;
    if (isPick && target && target.closest('button, a, input, select, textarea')) return;

    e.preventDefault();
    if (!this.canAct()) return;
    this.noteInput();

    if (isPick) {
      if (e.repeat) return;
      this.showCursor(this.cursor);
      this.pick(this.cursor);
      return;
    }

    this.focusBoard(); // 이후의 Space/Enter가 버튼이 아니라 판에 작동하도록
    const from = this.selected || this.cursor;
    const to = { r: from.r + direction[0], c: from.c + direction[1] };
    if (to.r < 0 || to.r >= ROWS || to.c < 0 || to.c >= COLS) {
      this.showCursor(from);
      return;
    }
    if (this.selected) {
      if (e.repeat) return;
      this.showCursor(to);
      this.swap(from, to);
    } else {
      // 커서가 숨어 있었다면 첫 입력은 현재 위치를 보여주기만 한다
      this.showCursor(this.cursorVisible ? to : from);
    }
  }

  /* ────────────── 아이템 ────────────── */

  useItem(type) {
    if (!this.canAct()) return;
    this.noteInput();
    this.focusBoard();
    if (type === 'hammer' && this.isHammerMode) {
      this.setHammerMode(false);
      return;
    }
    this.setHammerMode(false);
    if (this.items[type] <= 0) {
      this.showToast(`${ITEM_NAMES[type]} 아이템이 없어요. 에너지를 채워 보세요!`);
      return;
    }
    if (type === 'hammer') this.setHammerMode(true);
    else if (type === 'shuffle') this.applyShuffle();
    else this.applyTime();
  }

  setHammerMode(isOn) {
    if (isOn) this.setSelected(null);
    else if (this.isHammerMode) this.hideCursor();
    this.isHammerMode = isOn;
    this.root.classList.toggle('m3-hammering', isOn);
    this.itemBtns.hammer.classList.toggle('m3-active', isOn);
    this.itemBtns.hammer.setAttribute('aria-pressed', String(isOn));
    if (isOn) this.showToast('없앨 보석을 고르세요');
  }

  applyHammer(pos) {
    return this.run(async () => {
      const { valid, steps } = this.board.hammer(pos);
      this.setHammerMode(false);
      if (!valid) return;
      this.items.hammer--;
      this.updateHud();
      this.sfx('playItem');
      this.addEffect('m3-hammer-hit', pos.r, pos.c, HAMMER_MS + 60, '🔨');
      await this.wait(HAMMER_MS);
      await this.playSteps(steps);
    });
  }

  applyShuffle() {
    return this.run(async () => {
      const { moves } = this.board.shuffle();
      if (!moves.length) return; // 바뀐 것이 없으면 소모하지 않는다
      this.items.shuffle--;
      this.updateHud();
      await this.playShuffle(moves);
    });
  }

  applyTime() {
    // 화면에 이미 60초로 보이면 가득 찬 것으로 본다
    if (this.timeLeft > TIME_MAX - 1) {
      this.showToast('시간이 이미 가득 찼어요');
      return;
    }
    this.items.time--;
    this.timeLeft = Math.min(TIME_MAX, this.timeLeft + TIME_ITEM_BONUS);
    this.sfx('playItem');
    this.pulse(this.timeEl);
    this.showToast(`⏰ 시간 +${TIME_ITEM_BONUS}초!`);
    this.updateHud();
    this.renderTime();
  }
}
