/**
 * 🧪 water-sort/index.js
 *
 * 컬러 워터 소트 — 화면(UI), 물 붓기 애니메이션, 조작 및 게임 진행 담당
 */

import { COLORS, TUBE_CAPACITY, WaterSortBoard, getColorInfo } from './logic/board.js';
import { findHint, generateLevel, getLevelConfig } from './logic/generator.js';
import { WaterSortSound } from './utils/sound.js';
import { WaterSortStorage } from './utils/storage.js';

export const meta = {
  id: 'water-sort',
  title: '컬러 워터 소트 (Water Sort)',
  description: '여러 색이 섞인 유리병의 액체를 옮겨 부어 같은 색끼리 깔끔하게 정리하는 힐링 퍼즐!',
  author: 'Antigravity Team',
  category: '퍼즐',
  icon: '🧪',
  thumbnailColor: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 55%, #f472b6 100%)',
  version: '1.0.0',
  responsive: true
};

/* ──────────────────────────────────────────
   조절용 상수
   ────────────────────────────────────────── */
const STYLE_LINK_ID = 'style-water-sort';
const MAX_HINTS_PER_LEVEL = 3;
const MIN_LEVEL_GRID_COUNT = 20;
const EXTRA_LEVEL_GRID_PREVIEW = 4;

// 물 붓기 애니메이션 시간 (총 420ms)
const POUR_MOVE_MS = 130;
const POUR_FLOW_MS = 180;
const POUR_RETURN_MS = 110;
const POUR_TILT_DEG = 62;

// 연출 및 안내 시간 (ms)
const INVALID_SHAKE_MS = 340;
const TOAST_DURATION_MS = 2200;
const CLEAR_MODAL_DELAY_MS = 380;
const SPARKLE_DURATION_MS = 760;

// 레이아웃 계산 수치
const TUBE_ASPECT_RATIO = 3.12;
const TUBE_WIDTH_MIN = 36;
const TUBE_WIDTH_MAX = 66;
const SINGLE_ROW_MAX_DESKTOP = 7;
const SINGLE_ROW_MAX_MOBILE = 5;
const DESKTOP_BREAKPOINT_PX = 560;
const SPARKLE_OFFSETS = [
  { x: -26, y: -28 },
  { x: 26, y: -24 },
  { x: -32, y: 6 },
  { x: 32, y: 8 },
  { x: 0, y: -38 },
  { x: 18, y: -34 }
];

export class Game {
  constructor() {
    this.container = null;
    this.root = null;
    this.storage = null;
    this.sound = null;
    this.board = null;
    this.levelData = null;

    this.selectedIdx = null;
    this.hintPair = null;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;
    this.isAnimating = false;
    this.alive = false;
    this.animToken = 0;

    this.timers = new Set();
    this.rafIds = new Set();
    this.toastTimer = null;
    this.resizeObserver = null;
    this.tubeElements = [];
    this.dom = {};

    this._onKeyDown = this._handleKeyDown.bind(this);
  }

  /**
   * 게임을 지정된 컨테이너에 마운트한다.
   * @param {HTMLElement} container
   */
  mount(container) {
    this.container = container;
    this.alive = true;
    this.animToken = 0;
    this.timers.clear();
    this.rafIds.clear();

    this._loadStyle();

    this.storage = new WaterSortStorage();
    this.sound = new WaterSortSound(Boolean(this.storage.muted));

    this._buildDom();
    this._bindEvents();
    this._applySettingsUi();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.alive) {
          this._updateLayout();
        }
      });
      this.resizeObserver.observe(this.root);
    }

    window.addEventListener('keydown', this._onKeyDown);

    const startLevel = Math.max(1, Number(this.storage.currentLevel) || 1);
    this._loadLevel(startLevel);
  }

  /**
   * 게임의 모든 리소스(타이머, RAF, 이벤트, 옵저버, 사운드)를 해제한다.
   */
  unmount() {
    this.alive = false;
    this.animToken += 1;

    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }

    this.rafIds.forEach((id) => cancelAnimationFrame(id));
    this.rafIds.clear();

    window.removeEventListener('keydown', this._onKeyDown);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.sound) {
      this.sound.dispose();
      this.sound = null;
    }

    if (this.root) {
      this.root.remove();
      this.root = null;
    }

    if (this.container) {
      this.container.innerHTML = '';
      this.container = null;
    }

    this.tubeElements = [];
    this.dom = {};
  }

  /* ──────────────────────────────────────────
     초기화 & DOM 구성
     ────────────────────────────────────────── */

  _loadStyle() {
    if (document.getElementById(STYLE_LINK_ID)) {
      return;
    }
    const link = document.createElement('link');
    link.id = STYLE_LINK_ID;
    link.rel = 'stylesheet';
    link.href = new URL('./style.css', import.meta.url).href;
    document.head.appendChild(link);
  }

  _buildDom() {
    this.container.innerHTML = '';

    const root = document.createElement('div');
    root.id = 'ws-root';
    root.className = 'ws-root';
    root.innerHTML = `
      <header class="ws-header">
        <div class="ws-header-left">
          <button type="button" id="ws-level-btn" class="ws-level-btn" aria-label="레벨 선택">
            <span id="ws-level-label">Lv. 1 · 입문</span>
            <span class="ws-level-caret" aria-hidden="true">▾</span>
          </button>
        </div>
        <div class="ws-header-right">
          <div class="ws-moves-chip" aria-live="polite">
            <span id="ws-moves-text">이동 0</span>
            <span id="ws-best-text" class="ws-moves-best"></span>
          </div>
          <button type="button" id="ws-cb-btn" class="ws-icon-btn" title="색약 보조 기호 표시">기호</button>
          <button type="button" id="ws-mute-btn" class="ws-icon-btn" aria-label="소리 켜기 또는 끄기">🔊</button>
        </div>
      </header>

      <div class="ws-notice-slot">
        <div id="ws-toast" class="ws-toast" role="status" aria-live="polite"></div>
        <div id="ws-stuck-banner" class="ws-stuck-banner" role="alert">
          <span>⚠️ 더 이상 옮길 수 없어요! 되돌리기나 빈 병 추가를 사용해 보세요.</span>
        </div>
      </div>

      <main id="ws-stage" class="ws-stage">
        <div id="ws-board" class="ws-board"></div>
        <div id="ws-stream-layer" class="ws-stream-layer" aria-hidden="true"></div>
      </main>

      <footer class="ws-controls">
        <button type="button" id="ws-undo-btn" class="ws-ctrl-btn" title="되돌리기 (Z)">
          <span class="ws-ctrl-icon" aria-hidden="true">↩️</span>
          <span>되돌리기</span>
        </button>
        <button type="button" id="ws-hint-btn" class="ws-ctrl-btn" title="힌트 보기 (H)">
          <span class="ws-ctrl-icon" aria-hidden="true">💡</span>
          <span>힌트</span>
          <span id="ws-hint-badge" class="ws-badge">3</span>
        </button>
        <button type="button" id="ws-extra-btn" class="ws-ctrl-btn" title="빈 유리병 1개 추가">
          <span class="ws-ctrl-icon" aria-hidden="true">🧪</span>
          <span>빈 병 +1</span>
        </button>
        <button type="button" id="ws-restart-btn" class="ws-ctrl-btn" title="현재 레벨 다시 시작 (R)">
          <span class="ws-ctrl-icon" aria-hidden="true">🔄</span>
          <span>다시하기</span>
        </button>
      </footer>

      <div id="ws-clear-modal" class="ws-modal" role="dialog" aria-modal="true" aria-labelledby="ws-clear-title">
        <div class="ws-modal-card">
          <div class="ws-clear-emoji" aria-hidden="true">🎉</div>
          <h2 id="ws-clear-title" class="ws-modal-title">레벨 1 클리어!</h2>
          <p id="ws-clear-sub" class="ws-clear-sub">모든 색상이 깔끔하게 정리되었어요.</p>
          <div class="ws-clear-stats">
            <span id="ws-clear-moves" class="ws-stat-pill">이동 0회</span>
            <span id="ws-clear-record" class="ws-new-record hidden">✨ 신기록!</span>
          </div>
          <div class="ws-modal-actions">
            <button type="button" id="ws-clear-retry-btn" class="ws-btn-secondary">다시 하기</button>
            <button type="button" id="ws-clear-next-btn" class="ws-btn-primary">다음 레벨 ▶</button>
          </div>
        </div>
      </div>

      <div id="ws-level-modal" class="ws-modal" role="dialog" aria-modal="true" aria-labelledby="ws-level-modal-title">
        <div class="ws-modal-card ws-modal-card-wide">
          <div class="ws-modal-head">
            <h2 id="ws-level-modal-title" class="ws-modal-title">레벨 선택</h2>
            <button type="button" id="ws-level-close-btn" class="ws-modal-close" aria-label="닫기">✕</button>
          </div>
          <div id="ws-level-grid" class="ws-level-grid"></div>
        </div>
      </div>
    `;

    this.container.appendChild(root);
    this.root = root;

    this.dom = {
      levelBtn: root.querySelector('#ws-level-btn'),
      levelLabel: root.querySelector('#ws-level-label'),
      movesText: root.querySelector('#ws-moves-text'),
      bestText: root.querySelector('#ws-best-text'),
      cbBtn: root.querySelector('#ws-cb-btn'),
      muteBtn: root.querySelector('#ws-mute-btn'),
      toast: root.querySelector('#ws-toast'),
      stuckBanner: root.querySelector('#ws-stuck-banner'),
      stage: root.querySelector('#ws-stage'),
      board: root.querySelector('#ws-board'),
      streamLayer: root.querySelector('#ws-stream-layer'),
      undoBtn: root.querySelector('#ws-undo-btn'),
      hintBtn: root.querySelector('#ws-hint-btn'),
      hintBadge: root.querySelector('#ws-hint-badge'),
      extraBtn: root.querySelector('#ws-extra-btn'),
      restartBtn: root.querySelector('#ws-restart-btn'),
      clearModal: root.querySelector('#ws-clear-modal'),
      clearTitle: root.querySelector('#ws-clear-title'),
      clearSub: root.querySelector('#ws-clear-sub'),
      clearMoves: root.querySelector('#ws-clear-moves'),
      clearRecord: root.querySelector('#ws-clear-record'),
      clearRetryBtn: root.querySelector('#ws-clear-retry-btn'),
      clearNextBtn: root.querySelector('#ws-clear-next-btn'),
      levelModal: root.querySelector('#ws-level-modal'),
      levelCloseBtn: root.querySelector('#ws-level-close-btn'),
      levelGrid: root.querySelector('#ws-level-grid')
    };
  }

  _bindEvents() {
    this.dom.levelBtn.addEventListener('click', () => this._openLevelModal());
    this.dom.levelCloseBtn.addEventListener('click', () => this._closeLevelModal());
    this.dom.levelModal.addEventListener('click', (e) => {
      if (e.target === this.dom.levelModal) {
        this._closeLevelModal();
      }
    });

    this.dom.cbBtn.addEventListener('click', () => {
      const next = !this.storage.colorBlindMode;
      this.storage.setColorBlindMode(next);
      this._applySettingsUi();
      this._showToast(next ? '색약 보조 기호를 켰어요.' : '색약 보조 기호를 껐어요.');
    });

    this.dom.muteBtn.addEventListener('click', () => {
      const next = !this.storage.muted;
      this.storage.setMuted(next);
      this.sound.setMuted(next);
      this._applySettingsUi();
    });

    this.dom.undoBtn.addEventListener('click', () => this._handleUndo());
    this.dom.hintBtn.addEventListener('click', () => this._handleHint());
    this.dom.extraBtn.addEventListener('click', () => this._handleAddExtraTube());
    this.dom.restartBtn.addEventListener('click', () => this._handleRestart());

    this.dom.clearRetryBtn.addEventListener('click', () => {
      this._closeClearModal();
      this._handleRestart();
    });

    this.dom.clearNextBtn.addEventListener('click', () => {
      this._closeClearModal();
      this._loadLevel(this.levelData.level + 1);
    });
  }

  _applySettingsUi() {
    const cbEnabled = Boolean(this.storage.colorBlindMode);
    this.root.classList.toggle('ws-colorblind', cbEnabled);
    this.dom.cbBtn.classList.toggle('active', cbEnabled);
    this.dom.cbBtn.setAttribute('aria-pressed', String(cbEnabled));

    const muted = Boolean(this.storage.muted);
    this.dom.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.dom.muteBtn.classList.toggle('active', !muted);
    this.dom.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  /* ──────────────────────────────────────────
     레벨 로드 및 상태 관리
     ────────────────────────────────────────── */

  _loadLevel(level) {
    this.animToken += 1;
    this.isAnimating = false;
    this.selectedIdx = null;
    this.hintPair = null;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;

    this.levelData = generateLevel(level);
    this.board = new WaterSortBoard(this.levelData.tubes);
    this.storage.setCurrentLevel(level);

    this._closeClearModal();
    this._closeLevelModal();
    this._clearStreamLayer();
    this._renderAll();
  }

  _renderAll() {
    this._updateHeader();
    this._renderBoard();
    this._updateLayout();
    this._updateControls();
    this._updateStuckBanner();
  }

  _updateHeader() {
    const level = this.levelData.level;
    const label = this.levelData.label || '';
    this.dom.levelLabel.textContent = label ? `Lv. ${level} · ${label}` : `Lv. ${level}`;
    this.dom.movesText.textContent = `이동 ${this.board.moves}`;

    const best = this.storage.getBestMoves(level);
    this.dom.bestText.textContent = best !== null && best !== undefined ? `· 최고 ${best}` : '';
  }

  _updateControls() {
    const locked = this.isAnimating;
    this.dom.undoBtn.disabled = locked || !this.board.canUndo();
    this.dom.hintBtn.disabled = locked || this.hintsLeft <= 0 || this.board.isSolved();
    this.dom.hintBadge.textContent = String(this.hintsLeft);
    this.dom.extraBtn.disabled = locked || !this.board.canAddExtraTube() || this.board.isSolved();
    this.dom.restartBtn.disabled = locked;
  }

  _updateStuckBanner() {
    const stuck = !this.board.isSolved() && this.board.isStuck();
    this.dom.stuckBanner.classList.toggle('active', stuck);
  }

  /* ──────────────────────────────────────────
     보드 & 유리병 렌더링
     ────────────────────────────────────────── */

  _getRowSplit(tubeCount, stageWidth) {
    const maxSingle = stageWidth >= DESKTOP_BREAKPOINT_PX ? SINGLE_ROW_MAX_DESKTOP : SINGLE_ROW_MAX_MOBILE;
    if (tubeCount <= maxSingle) {
      return [tubeCount];
    }
    const topCount = Math.ceil(tubeCount / 2);
    return [topCount, tubeCount - topCount];
  }

  _renderBoard() {
    const stageWidth = this.dom.stage.clientWidth || this.root.clientWidth || 390;
    const count = this.board.getTubeCount();
    const rowCounts = this._getRowSplit(count, stageWidth);

    this.dom.board.innerHTML = '';
    this.tubeElements = [];

    let idx = 0;
    for (const rowCount of rowCounts) {
      const rowEl = document.createElement('div');
      rowEl.className = 'ws-row';

      for (let i = 0; i < rowCount; i += 1) {
        const tubeEl = this._createTubeElement(idx);
        this.tubeElements.push(tubeEl);
        rowEl.appendChild(tubeEl);
        idx += 1;
      }
      this.dom.board.appendChild(rowEl);
    }
  }

  _createTubeElement(index) {
    const tube = this.board.tubes[index];
    const complete = this.board.isTubeComplete(index);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-tube';
    btn.dataset.index = String(index);
    btn.setAttribute('aria-label', `${index + 1}번 유리병`);

    if (this.selectedIdx === index) {
      btn.classList.add('ws-selected');
    }
    if (complete) {
      btn.classList.add('ws-complete');
    }
    if (this.hintPair) {
      if (this.hintPair.from === index) {
        btn.classList.add('ws-hint-from');
      } else if (this.hintPair.to === index) {
        btn.classList.add('ws-hint-to');
      }
    }

    const cork = document.createElement('div');
    cork.className = 'ws-cork';
    cork.setAttribute('aria-hidden', 'true');

    const rim = document.createElement('div');
    rim.className = 'ws-rim';
    rim.setAttribute('aria-hidden', 'true');

    const glass = document.createElement('div');
    glass.className = 'ws-glass';

    const liquids = document.createElement('div');
    liquids.className = 'ws-liquids';

    for (let layerIdx = 0; layerIdx < tube.length; layerIdx += 1) {
      const isTop = layerIdx === tube.length - 1;
      liquids.appendChild(this._createLayerElement(tube[layerIdx], isTop));
    }

    glass.appendChild(liquids);

    const sparkles = document.createElement('div');
    sparkles.className = 'ws-sparkles';
    sparkles.setAttribute('aria-hidden', 'true');

    btn.appendChild(cork);
    btn.appendChild(rim);
    btn.appendChild(glass);
    btn.appendChild(sparkles);

    btn.addEventListener('click', () => this._handleTubeClick(index));
    return btn;
  }

  _createLayerElement(colorId, isTop) {
    const info = this._resolveColorInfo(colorId);
    const layer = document.createElement('div');
    layer.className = isTop ? 'ws-layer ws-layer-top' : 'ws-layer';
    layer.style.setProperty('--ws-c-main', info.main);
    layer.style.setProperty('--ws-c-light', info.light);
    layer.style.setProperty('--ws-c-dark', info.dark);
    layer.style.height = `${100 / TUBE_CAPACITY}%`;

    const symbol = document.createElement('span');
    symbol.className = 'ws-symbol';
    symbol.textContent = info.symbol;
    layer.appendChild(symbol);

    return layer;
  }

  _resolveColorInfo(colorId) {
    const raw = typeof getColorInfo === 'function' ? getColorInfo(colorId) : null;
    const fallback = Array.isArray(COLORS) && COLORS.length > 0
      ? COLORS[0]
      : { main: '#38bdf8', light: '#7dd3fc', dark: '#0284c7', symbol: '●' };

    return {
      main: raw && raw.main ? raw.main : fallback.main,
      light: raw && raw.light ? raw.light : (raw && raw.main ? raw.main : fallback.light),
      dark: raw && raw.dark ? raw.dark : (raw && raw.main ? raw.main : fallback.dark),
      symbol: raw && raw.symbol ? raw.symbol : String(colorId)
    };
  }

  _updateLayout() {
    if (!this.board || !this.dom.stage) {
      return;
    }

    const stageW = Math.max(280, this.dom.stage.clientWidth - 28);
    const stageH = Math.max(240, this.dom.stage.clientHeight - 36);
    const count = this.board.getTubeCount();
    const rowCounts = this._getRowSplit(count, stageW);
    const currentRows = this.dom.board.children.length;

    if (currentRows !== rowCounts.length && !this.isAnimating) {
      this._renderBoard();
    }

    const rows = rowCounts.length;
    const maxPerRow = Math.max(...rowCounts);
    const gap = maxPerRow >= 7 ? 10 : (maxPerRow >= 6 ? 12 : 18);
    const rowGap = rows > 1 ? 26 : 0;

    const widthFromW = (stageW - gap * (maxPerRow - 1)) / maxPerRow;
    const maxTubeH = (stageH - rowGap * (rows - 1)) / rows;
    const widthFromH = maxTubeH / TUBE_ASPECT_RATIO;

    const tubeW = Math.floor(Math.max(TUBE_WIDTH_MIN, Math.min(TUBE_WIDTH_MAX, widthFromW, widthFromH)));
    const tubeH = Math.floor(tubeW * TUBE_ASPECT_RATIO);

    this.root.style.setProperty('--ws-tube-w', `${tubeW}px`);
    this.root.style.setProperty('--ws-tube-h', `${tubeH}px`);
    this.root.style.setProperty('--ws-tube-gap', `${gap}px`);
    this.root.style.setProperty('--ws-row-gap', `${rowGap}px`);
  }

  /* ──────────────────────────────────────────
     사용자 조작 처리
     ────────────────────────────────────────── */

  _handleTubeClick(index) {
    if (this.isAnimating || this.board.isSolved()) {
      return;
    }

    // 아무 병도 선택되지 않은 상태 → 출발 병 선택
    if (this.selectedIdx === null) {
      if (this.board.isTubeEmpty(index) || this.board.isTubeComplete(index)) {
        this.sound.playInvalid();
        this._shakeTube(index);
        return;
      }
      this.selectedIdx = index;
      this.sound.playSelect();
      this._syncSelectionUi();
      return;
    }

    // 같은 병을 다시 클릭 → 선택 해제
    if (this.selectedIdx === index) {
      this.selectedIdx = null;
      this.sound.playDeselect();
      this._syncSelectionUi();
      return;
    }

    // 다른 병으로 물 붓기 시도
    const fromIdx = this.selectedIdx;
    if (this.board.canPour(fromIdx, index)) {
      this.selectedIdx = null;
      this.hintPair = null;
      this._syncSelectionUi();
      this._animatePour(fromIdx, index);
      return;
    }

    // 부을 수 없는 경우: 대상 병이 비어있지 않고 미완성이면 선택 전환, 아니면 불가 흔들림
    if (!this.board.isTubeEmpty(index) && !this.board.isTubeComplete(index)) {
      this.selectedIdx = index;
      this.sound.playSelect();
      this._syncSelectionUi();
    } else {
      this.selectedIdx = null;
      this.sound.playInvalid();
      this._syncSelectionUi();
      this._shakeTube(index);
    }
  }

  _syncSelectionUi() {
    for (let i = 0; i < this.tubeElements.length; i += 1) {
      const el = this.tubeElements[i];
      el.classList.toggle('ws-selected', this.selectedIdx === i);
      el.classList.toggle('ws-hint-from', Boolean(this.hintPair && this.hintPair.from === i));
      el.classList.toggle('ws-hint-to', Boolean(this.hintPair && this.hintPair.to === i));
    }
  }

  _shakeTube(index) {
    const el = this.tubeElements[index];
    if (!el) {
      return;
    }
    el.classList.remove('ws-invalid');
    void el.offsetWidth;
    el.classList.add('ws-invalid');
    this._schedule(() => {
      el.classList.remove('ws-invalid');
    }, INVALID_SHAKE_MS);
  }

  _handleUndo() {
    if (this.isAnimating || !this.board.canUndo()) {
      return;
    }
    this.selectedIdx = null;
    this.hintPair = null;
    this.board.undo();
    this.sound.playUndo();
    this._renderAll();
  }

  _handleHint() {
    if (this.isAnimating || this.hintsLeft <= 0 || this.board.isSolved()) {
      return;
    }

    const hint = findHint(this.board.tubes);
    if (!hint) {
      this.sound.playInvalid();
      this._showToast('추천할 수 있는 이동이 없어요. 되돌리기나 빈 병 추가를 써보세요!');
      return;
    }

    this.hintsLeft -= 1;
    this.selectedIdx = null;
    this.hintPair = hint;
    this.sound.playHint();
    this._syncSelectionUi();
    this._updateControls();
    this._showToast(`${hint.from + 1}번 병의 액체를 ${hint.to + 1}번 병으로 옮겨보세요!`);
  }

  _handleAddExtraTube() {
    if (this.isAnimating || !this.board.canAddExtraTube() || this.board.isSolved()) {
      return;
    }
    this.selectedIdx = null;
    this.hintPair = null;
    this.board.addExtraTube();
    this.sound.playSelect();
    this._renderAll();
    this._showToast('빈 유리병이 1개 추가되었어요!');
  }

  _handleRestart() {
    if (this.isAnimating) {
      return;
    }
    this.selectedIdx = null;
    this.hintPair = null;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;
    this.board.reset();
    this.sound.playUndo();
    this._renderAll();
    this._showToast('현재 레벨을 처음부터 다시 시작합니다.');
  }

  _handleKeyDown(e) {
    if (!this.alive) {
      return;
    }
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea') {
      return;
    }

    if (e.key === 'Escape') {
      if (this.dom.levelModal.classList.contains('active')) {
        e.stopPropagation();
        this._closeLevelModal();
        return;
      }
      if (this.dom.clearModal.classList.contains('active')) {
        e.stopPropagation();
        this._closeClearModal();
        return;
      }
      if (this.selectedIdx !== null) {
        e.stopPropagation();
        this.selectedIdx = null;
        this.sound.playDeselect();
        this._syncSelectionUi();
      }
      return;
    }

    if (this.dom.levelModal.classList.contains('active') || this.dom.clearModal.classList.contains('active')) {
      return;
    }

    const key = e.key.toLowerCase();
    if (key === 'z' || e.key === 'Backspace') {
      e.preventDefault();
      this._handleUndo();
    } else if (key === 'h') {
      e.preventDefault();
      this._handleHint();
    } else if (key === 'r') {
      e.preventDefault();
      this._handleRestart();
    }
  }

  /* ──────────────────────────────────────────
     물 붓기 애니메이션
     ────────────────────────────────────────── */

  _isReducedMotion() {
    return typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  _animatePour(fromIdx, toIdx) {
    const colorId = this.board.getTopColor(fromIdx);
    const pourAmount = this.board.getPourAmount(fromIdx, toIdx);
    const wasTargetComplete = this.board.isTubeComplete(toIdx);

    if (pourAmount <= 0 || colorId === null) {
      return;
    }

    // 움직임 줄이기 설정 시 즉시 반영
    if (this._isReducedMotion()) {
      this.board.pour(fromIdx, toIdx);
      this.sound.playPour(pourAmount);
      this._renderAll();
      this._afterPourComplete(toIdx, wasTargetComplete);
      return;
    }

    const fromEl = this.tubeElements[fromIdx];
    const toEl = this.tubeElements[toIdx];
    if (!fromEl || !toEl) {
      this.board.pour(fromIdx, toIdx);
      this._renderAll();
      this._afterPourComplete(toIdx, wasTargetComplete);
      return;
    }

    const token = this.animToken;
    this.isAnimating = true;
    this._updateControls();

    const stageRect = this.dom.stage.getBoundingClientRect();
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    // 출발 병이 도착 병 왼쪽에 있으면 오른쪽으로 기울이고, 오른쪽에 있으면 왼쪽으로 기울임
    const tiltDir = fromRect.left <= toRect.left ? 1 : -1;
    const angle = tiltDir * POUR_TILT_DEG;

    const targetRimX = toRect.left + toRect.width * 0.5;
    const targetRimY = toRect.top;
    const fromCenterX = fromRect.left + fromRect.width * 0.5;
    const fromCenterY = fromRect.top + fromRect.height * 0.5;

    // 기울었을 때 병 입구가 도착 병 입구 위쪽에 오도록 보정
    const desiredCenterX = targetRimX - tiltDir * (fromRect.height * 0.44);
    const desiredCenterY = targetRimY - fromRect.height * 0.22;
    const dx = desiredCenterX - fromCenterX;
    const dy = desiredCenterY - fromCenterY;

    fromEl.classList.add('ws-pouring');
    fromEl.style.transition = `transform ${POUR_MOVE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    fromEl.style.transform = `translate(${dx}px, ${dy}px) rotate(${angle}deg)`;

    const colorInfo = this._resolveColorInfo(colorId);
    const targetBeforeCount = this.board.tubes[toIdx].length;

    // 1단계 완료 → 액체 줄기 표시 및 출발 병 드레인 / 도착 병 필링
    this._schedule(() => {
      if (!this.alive || this.animToken !== token) {
        return;
      }

      this.sound.playPour(pourAmount);
      this._showPourStream(stageRect, toRect, targetBeforeCount, colorInfo);

      // 출발 병 맨 위 pourAmount개 레이어 축소
      const fromLiquids = fromEl.querySelector('.ws-liquids');
      if (fromLiquids) {
        const layers = Array.from(fromLiquids.children);
        const startIdx = Math.max(0, layers.length - pourAmount);
        for (let i = startIdx; i < layers.length; i += 1) {
          layers[i].style.transition = `height ${POUR_FLOW_MS}ms ease-in, opacity ${POUR_FLOW_MS}ms ease`;
          layers[i].classList.add('ws-layer-draining');
        }
      }

      // 도착 병에 채워지는 임시 레이어 추가
      const toLiquids = toEl.querySelector('.ws-liquids');
      if (toLiquids) {
        const existingTop = toLiquids.querySelector('.ws-layer-top');
        if (existingTop) {
          existingTop.classList.remove('ws-layer-top');
        }

        const fillingLayers = [];
        for (let i = 0; i < pourAmount; i += 1) {
          const tempLayer = this._createLayerElement(colorId, i === pourAmount - 1);
          tempLayer.classList.add('ws-layer-filling');
          tempLayer.style.height = '0%';
          tempLayer.style.transition = `height ${POUR_FLOW_MS}ms ease-out`;
          toLiquids.appendChild(tempLayer);
          fillingLayers.push(tempLayer);
        }

        this._nextFrame(() => {
          if (!this.alive || this.animToken !== token) {
            return;
          }
          for (const layer of fillingLayers) {
            layer.style.height = `${100 / TUBE_CAPACITY}%`;
            layer.classList.add('ws-layer-fill-active');
          }
        });
      }

      // 2단계 완료 → 줄기 제거, 상태 반영, 출발 병 원위치 복귀
      this._schedule(() => {
        if (!this.alive || this.animToken !== token) {
          return;
        }

        this._clearStreamLayer();
        this.board.pour(fromIdx, toIdx);

        fromEl.style.transition = `transform ${POUR_RETURN_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        fromEl.style.transform = '';

        // 3단계 완료 → 최종 동기화 및 완성/클리어 판정
        this._schedule(() => {
          if (!this.alive || this.animToken !== token) {
            return;
          }

          this.isAnimating = false;
          this._renderAll();
          this._afterPourComplete(toIdx, wasTargetComplete);
        }, POUR_RETURN_MS);
      }, POUR_FLOW_MS);
    }, POUR_MOVE_MS);
  }

  _showPourStream(stageRect, toRect, targetBeforeCount, colorInfo) {
    this._clearStreamLayer();

    const x = toRect.left + toRect.width * 0.5 - stageRect.left;
    const topY = toRect.top - stageRect.top - 10;
    const glassHeight = toRect.height * 0.88;
    const fillRatio = Math.min(1, (targetBeforeCount + 0.5) / TUBE_CAPACITY);
    const surfaceY = toRect.bottom - stageRect.top - glassHeight * fillRatio;
    const streamHeight = Math.max(24, surfaceY - topY);

    const stream = document.createElement('div');
    stream.className = 'ws-stream active';
    stream.style.left = `${x - 3.5}px`;
    stream.style.top = `${topY}px`;
    stream.style.height = `${streamHeight}px`;
    stream.style.background = `linear-gradient(180deg, ${colorInfo.light} 0%, ${colorInfo.main} 75%, ${colorInfo.dark} 100%)`;

    const splash = document.createElement('div');
    splash.className = 'ws-splash active';
    splash.style.left = `${x}px`;
    splash.style.top = `${surfaceY}px`;
    splash.style.background = colorInfo.light;

    this.dom.streamLayer.appendChild(stream);
    this.dom.streamLayer.appendChild(splash);
  }

  _clearStreamLayer() {
    if (this.dom.streamLayer) {
      this.dom.streamLayer.innerHTML = '';
    }
  }

  _afterPourComplete(toIdx, wasTargetComplete) {
    const isNowComplete = this.board.isTubeComplete(toIdx);
    if (!wasTargetComplete && isNowComplete) {
      this.sound.playTubeComplete();
      this._spawnSparkles(toIdx);
    }

    if (this.board.isSolved()) {
      const level = this.levelData.level;
      const moves = this.board.moves;
      const prevBest = this.storage.getBestMoves(level);
      const isNewRecord = prevBest === null || prevBest === undefined || moves < prevBest;

      this.storage.recordClear(level, moves);
      this.sound.playStageClear();
      this._updateHeader();
      this._updateControls();

      this._schedule(() => {
        this._openClearModal(level, moves, isNewRecord);
      }, CLEAR_MODAL_DELAY_MS);
    }
  }

  _spawnSparkles(tubeIdx) {
    const tubeEl = this.tubeElements[tubeIdx];
    if (!tubeEl) {
      return;
    }
    const holder = tubeEl.querySelector('.ws-sparkles');
    if (!holder) {
      return;
    }

    holder.innerHTML = '';
    for (const offset of SPARKLE_OFFSETS) {
      const star = document.createElement('span');
      star.className = 'ws-sparkle';
      star.textContent = '✦';
      star.style.setProperty('--ws-sx', `${offset.x}px`);
      star.style.setProperty('--ws-sy', `${offset.y}px`);
      holder.appendChild(star);
    }

    this._schedule(() => {
      if (holder) {
        holder.innerHTML = '';
      }
    }, SPARKLE_DURATION_MS);
  }

  /* ──────────────────────────────────────────
     토스트 & 모달 제어
     ────────────────────────────────────────── */

  _showToast(message) {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
    }
    this.dom.toast.textContent = message;
    this.dom.toast.classList.add('active');

    this.toastTimer = setTimeout(() => {
      this.toastTimer = null;
      if (this.alive && this.dom.toast) {
        this.dom.toast.classList.remove('active');
      }
    }, TOAST_DURATION_MS);
  }

  _openClearModal(level, moves, isNewRecord) {
    this.dom.clearTitle.textContent = `레벨 ${level} 클리어!`;
    this.dom.clearSub.textContent = `누적 ${this.storage.totalSolved}개의 스테이지를 완성했어요.`;
    this.dom.clearMoves.textContent = `이동 ${moves}회`;
    this.dom.clearRecord.classList.toggle('hidden', !isNewRecord);
    this.dom.clearModal.classList.add('active');
  }

  _closeClearModal() {
    this.dom.clearModal.classList.remove('active');
  }

  _openLevelModal() {
    const maxUnlocked = Math.max(1, Number(this.storage.maxUnlockedLevel) || 1);
    const totalCount = Math.max(MIN_LEVEL_GRID_COUNT, maxUnlocked + EXTRA_LEVEL_GRID_PREVIEW);
    const currentLevel = this.levelData ? this.levelData.level : 1;

    this.dom.levelGrid.innerHTML = '';

    for (let lv = 1; lv <= totalCount; lv += 1) {
      const unlocked = lv <= maxUnlocked;
      const best = this.storage.getBestMoves(lv);
      const cleared = best !== null && best !== undefined;
      const config = typeof getLevelConfig === 'function' ? getLevelConfig(lv) : null;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ws-lvl-item';

      if (lv === currentLevel) {
        btn.classList.add('ws-lvl-current');
      } else if (cleared) {
        btn.classList.add('ws-lvl-cleared');
      } else if (!unlocked) {
        btn.classList.add('ws-lvl-locked');
        btn.disabled = true;
      }

      const numEl = document.createElement('span');
      numEl.className = 'ws-lvl-num';
      numEl.textContent = unlocked ? String(lv) : '🔒';

      const metaEl = document.createElement('span');
      metaEl.className = 'ws-lvl-meta';
      if (!unlocked) {
        metaEl.textContent = `Lv.${lv}`;
      } else if (cleared) {
        metaEl.textContent = `✓ ${best}회`;
      } else {
        metaEl.textContent = config && config.label ? config.label : '도전';
      }

      btn.appendChild(numEl);
      btn.appendChild(metaEl);

      if (unlocked) {
        btn.addEventListener('click', () => {
          this._closeLevelModal();
          this._loadLevel(lv);
        });
      }

      this.dom.levelGrid.appendChild(btn);
    }

    this.dom.levelModal.classList.add('active');
  }

  _closeLevelModal() {
    this.dom.levelModal.classList.remove('active');
  }

  /* ──────────────────────────────────────────
     안전한 타이머 / RAF 헬퍼
     ────────────────────────────────────────── */

  _schedule(fn, ms) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (this.alive) {
        fn();
      }
    }, ms);
    this.timers.add(id);
    return id;
  }

  _nextFrame(fn) {
    const id = requestAnimationFrame(() => {
      this.rafIds.delete(id);
      if (this.alive) {
        fn();
      }
    });
    this.rafIds.add(id);
    return id;
  }
}
