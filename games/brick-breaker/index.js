// 벽돌깨기 게임의 화면 렌더링, 입력 처리 및 생명주기를 관리하는 진입 모듈

import { BRICK_TYPES } from './logic/stages.js';
import {
  BrickBreakerWorld,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_IDS,
  ITEM_TYPES,
  WORLD_H,
  WORLD_W,
} from './logic/world.js';
import { BrickBreakerSound } from './utils/sound.js';
import {
  loadBestScore,
  loadDifficulty,
  loadMuted,
  saveBestScore,
  saveBestStage,
  saveDifficulty,
  saveMuted,
} from './utils/storage.js';

export const meta = {
  id: 'brick-breaker',
  title: '벽돌깨기 (Brick Breaker)',
  description: '30개 네온 스테이지와 쉬움·보통·어려움 난이도 선택! 콤보와 파워업으로 벽돌을 정복하세요.',
  author: 'Antigravity Team',
  category: '아케이드 / 액션',
  icon: '🧱',
  thumbnailColor: 'linear-gradient(135deg, #0f172a 0%, #3b82f6 50%, #ec4899 100%)',
  version: '1.0.0',
  responsive: true
};

// 렌더링, 입력 및 연출 조절 상수
const STYLE_ID = 'style-brick-breaker';
const MAX_DPR = 3;
const MAX_FRAME_DT = 0.05;
const GAME_OVER_GUARD_MS = 500;
const TAP_MAX_MOVE_PX = 14;
const TAP_MAX_DURATION_MS = 340;
const MIN_CANVAS_W = 160;
const MIN_CANVAS_H = 240;

const PARTICLE_COUNT_WALL = 4;
const PARTICLE_COUNT_PADDLE = 6;
const PARTICLE_COUNT_HIT = 5;
const PARTICLE_COUNT_BREAK = 10;
const PARTICLE_COUNT_EXPLOSION = 24;
const PARTICLE_COUNT_ITEM = 10;
const PARTICLE_GRAVITY = 380;
const MAX_PARTICLES = 180;

const SHAKE_BRICK_HIT = 1.6;
const SHAKE_BRICK_BREAK = 2.6;
const SHAKE_EXPLOSION = 7.5;
const SHAKE_LIFE_LOST = 8.5;
const SHAKE_DECAY = 26;

const BRICK_CORNER_RADIUS = 4;

// 난이도 선택 버튼 표시 순서
const DIFFICULTY_ORDER = [
  DIFFICULTY_IDS.EASY,
  DIFFICULTY_IDS.NORMAL,
  DIFFICULTY_IDS.HARD,
];

// 아이템 종류별 시각 스타일 및 안내 문구
const ITEM_VISUALS = {
  [ITEM_TYPES.WIDE]: {
    symbol: 'W',
    popup: '패들 확장!',
    color: '#06b6d4',
    accent: '#a5f3fc',
  },
  [ITEM_TYPES.MULTI]: {
    symbol: 'M',
    popup: '멀티볼!',
    color: '#a855f7',
    accent: '#e9d5ff',
  },
  [ITEM_TYPES.FIRE]: {
    symbol: 'F',
    popup: '파이어볼!',
    color: '#f97316',
    accent: '#fed7aa',
  },
  [ITEM_TYPES.SLOW]: {
    symbol: 'S',
    popup: '슬로우!',
    color: '#38bdf8',
    accent: '#bae6fd',
  },
  [ITEM_TYPES.LIFE]: {
    symbol: '♥',
    popup: '목숨 +1!',
    color: '#f43f5e',
    accent: '#fecdd3',
  },
};

// 둥근 사각형 경로 생성 헬퍼
function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// 천 단위 구분 기호 포맷
function formatNumber(value) {
  return Math.max(0, Math.floor(Number(value) || 0)).toLocaleString('ko-KR');
}

export class Game {
  constructor() {
    this._container = null;
    this._world = null;
    this._sound = null;
    this._canvas = null;
    this._ctx = null;
    this._canvasFrame = null;
    this._stageWrap = null;
    this._resizeObserver = null;

    this._hudEls = {};
    this._rafId = null;
    this._lastTimestamp = 0;
    this._elapsed = 0;

    this._paused = false;
    this._bestScore = 0;
    this._isNewBest = false;
    this._lastStageBonus = 0;
    this._gameOverAt = 0;
    this._lastOverlayKey = '';
    this._lastEffectsKey = '';

    this._keys = { left: false, right: false };
    this._pointerState = {
      activeId: null,
      downX: 0,
      downY: 0,
      downAt: 0,
      moved: false,
    };

    // 시각 이펙트 상태
    this._particles = [];
    this._shockwaves = [];
    this._popups = [];
    this._shakeAmount = 0;

    // 이벤트 리스너 바인딩
    this._onLoop = this._loop.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleWindowBlur.bind(this);
    this._onVisibilityChange = this._handleVisibilityChange.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onPointerCancel = this._handlePointerCancel.bind(this);
    this._onPauseClick = this._handlePauseButtonClick.bind(this);
    this._onMuteClick = this._handleMuteButtonClick.bind(this);
    this._onOverlayClick = this._handleOverlayClick.bind(this);
    this._onReadyDiffClick = this._handleReadyDifficultyClick.bind(this);
    this._onReadyDiffStopProp = (e) => {
      e.stopPropagation();
    };
  }

  // 게임 전용 CSS 스타일시트를 중복 없이 삽입
  loadStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const link = document.createElement('link');
    link.id = STYLE_ID;
    link.rel = 'stylesheet';
    link.href = new URL('./style.css', import.meta.url).href;
    document.head.appendChild(link);
  }

  // 게임을 컨테이너에 마운트하고 루프 시작
  mount(container) {
    this.loadStyle();
    this._container = container;

    const initialMuted = loadMuted();
    const initialDifficulty = loadDifficulty();
    this._bestScore = loadBestScore();
    this._isNewBest = false;
    this._paused = false;
    this._lastStageBonus = 0;
    this._gameOverAt = 0;
    this._lastOverlayKey = '';
    this._lastEffectsKey = '';
    this._elapsed = 0;
    this._clearEffects();

    this._world = new BrickBreakerWorld(initialDifficulty);
    this._sound = new BrickBreakerSound(initialMuted);

    this._renderLayout();
    this._bindEvents();
    this._setupResizeObserver();
    this._syncHud(true);
    this._syncOverlay(true);

    this._lastTimestamp = performance.now();
    this._rafId = window.requestAnimationFrame(this._onLoop);
  }

  // 모든 리소스, 리스너, 타이머 및 오디오 컨텍스트 정리
  unmount() {
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    this._unbindEvents();

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }

    if (this._sound) {
      this._sound.dispose();
      this._sound = null;
    }

    if (this._canvas) {
      this._canvas.width = 0;
      this._canvas.height = 0;
      this._canvas = null;
    }

    this._ctx = null;
    this._canvasFrame = null;
    this._stageWrap = null;
    this._hudEls = {};
    this._world = null;
    this._clearEffects();

    if (this._container) {
      this._container.innerHTML = '';
      this._container = null;
    }
  }

  // 기본 HTML 레이아웃 구성
  _renderLayout() {
    const initialDiff = this._world.difficulty;
    const diffConfig = DIFFICULTY_CONFIGS[initialDiff] || DIFFICULTY_CONFIGS[DIFFICULTY_IDS.NORMAL];

    this._container.innerHTML = `
      <div class="bb-root">
        <header class="bb-hud">
          <div class="bb-hud-stats">
            <div class="bb-stat-card">
              <span class="bb-stat-label">스테이지</span>
              <span id="bb-stage-val" class="bb-stat-value bb-stat-value-stage">1 / ${this._world.totalStages}</span>
            </div>
            <div class="bb-stat-card">
              <span class="bb-stat-label">점수</span>
              <span id="bb-score-val" class="bb-stat-value">0</span>
            </div>
            <div class="bb-stat-card">
              <span class="bb-stat-label">최고 점수</span>
              <span id="bb-best-val" class="bb-stat-value bb-stat-value-best">0</span>
            </div>
            <div class="bb-stat-card">
              <span class="bb-stat-label">목숨</span>
              <span id="bb-lives-val" class="bb-stat-value bb-stat-value-lives">♥♥♥</span>
            </div>
          </div>
          <div class="bb-hud-actions">
            <button
              id="bb-btn-pause"
              class="bb-icon-btn"
              type="button"
              aria-label="일시정지"
              title="일시정지 (P)"
            >⏸</button>
            <button
              id="bb-btn-mute"
              class="bb-icon-btn"
              type="button"
              aria-label="음소거 전환"
              title="음소거 (M)"
            >🔊</button>
          </div>
        </header>

        <div class="bb-effects-bar">
          <div class="bb-effects-left">
            <span id="bb-diff-badge" class="bb-diff-badge bb-diff-${diffConfig.id}">${diffConfig.label}</span>
            <div id="bb-effects-list" class="bb-effects-list"></div>
          </div>
          <div id="bb-combo-pill" class="bb-combo-pill hidden">0 콤보</div>
        </div>

        <div id="bb-stage-wrap" class="bb-stage-wrap">
          <div id="bb-canvas-frame" class="bb-canvas-frame">
            <canvas id="bb-canvas" class="bb-canvas"></canvas>
            <div id="bb-ready-banner" class="bb-ready-banner">
              <div id="bb-ready-stage" class="bb-ready-stage"></div>
              <div id="bb-ready-diff-wrap" class="bb-ready-diff-wrap">
                <div id="bb-ready-diff-group" class="bb-diff-group" role="group" aria-label="난이도 선택">
                  ${this._renderDifficultyButtonsHtml(initialDiff)}
                </div>
                <div id="bb-ready-diff-desc" class="bb-diff-desc">${diffConfig.description}</div>
              </div>
              <div class="bb-ready-hint">클릭·터치 또는 스페이스로 발사</div>
            </div>
            <div id="bb-overlay" class="bb-overlay" role="dialog" aria-modal="true"></div>
          </div>
        </div>
      </div>
    `;

    this._stageWrap = this._container.querySelector('#bb-stage-wrap');
    this._canvasFrame = this._container.querySelector('#bb-canvas-frame');
    this._canvas = this._container.querySelector('#bb-canvas');
    this._ctx = this._canvas.getContext('2d');

    this._hudEls = {
      stage: this._container.querySelector('#bb-stage-val'),
      score: this._container.querySelector('#bb-score-val'),
      best: this._container.querySelector('#bb-best-val'),
      lives: this._container.querySelector('#bb-lives-val'),
      diffBadge: this._container.querySelector('#bb-diff-badge'),
      pauseBtn: this._container.querySelector('#bb-btn-pause'),
      muteBtn: this._container.querySelector('#bb-btn-mute'),
      effectsList: this._container.querySelector('#bb-effects-list'),
      comboPill: this._container.querySelector('#bb-combo-pill'),
      readyBanner: this._container.querySelector('#bb-ready-banner'),
      readyStage: this._container.querySelector('#bb-ready-stage'),
      readyDiffWrap: this._container.querySelector('#bb-ready-diff-wrap'),
      readyDiffGroup: this._container.querySelector('#bb-ready-diff-group'),
      readyDiffDesc: this._container.querySelector('#bb-ready-diff-desc'),
      overlay: this._container.querySelector('#bb-overlay'),
    };

    this._updateMuteButtonUi();
  }

  // 입력 및 창 이벤트 등록
  _bindEvents() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    this._canvas.addEventListener('pointerdown', this._onPointerDown);
    this._canvas.addEventListener('pointermove', this._onPointerMove);
    this._canvas.addEventListener('pointerup', this._onPointerUp);
    this._canvas.addEventListener('pointercancel', this._onPointerCancel);

    this._hudEls.pauseBtn.addEventListener('click', this._onPauseClick);
    this._hudEls.muteBtn.addEventListener('click', this._onMuteClick);
    this._hudEls.overlay.addEventListener('click', this._onOverlayClick);
    this._hudEls.readyDiffWrap.addEventListener('click', this._onReadyDiffClick);
    this._hudEls.readyDiffWrap.addEventListener('pointerdown', this._onReadyDiffStopProp);
    this._hudEls.readyDiffWrap.addEventListener('pointerup', this._onReadyDiffStopProp);
  }

  // 등록한 이벤트 모두 해제
  _unbindEvents() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    if (this._canvas) {
      this._canvas.removeEventListener('pointerdown', this._onPointerDown);
      this._canvas.removeEventListener('pointermove', this._onPointerMove);
      this._canvas.removeEventListener('pointerup', this._onPointerUp);
      this._canvas.removeEventListener('pointercancel', this._onPointerCancel);
    }

    if (this._hudEls.pauseBtn) {
      this._hudEls.pauseBtn.removeEventListener('click', this._onPauseClick);
    }
    if (this._hudEls.muteBtn) {
      this._hudEls.muteBtn.removeEventListener('click', this._onMuteClick);
    }
    if (this._hudEls.overlay) {
      this._hudEls.overlay.removeEventListener('click', this._onOverlayClick);
    }
    if (this._hudEls.readyDiffWrap) {
      this._hudEls.readyDiffWrap.removeEventListener('click', this._onReadyDiffClick);
      this._hudEls.readyDiffWrap.removeEventListener('pointerdown', this._onReadyDiffStopProp);
      this._hudEls.readyDiffWrap.removeEventListener('pointerup', this._onReadyDiffStopProp);
    }
  }

  // 캔버스 영역 크기 변화를 감시해 400:600 비율 및 DPR 동기화
  _setupResizeObserver() {
    const syncSize = () => {
      if (!this._stageWrap || !this._canvasFrame || !this._canvas) {
        return;
      }

      const rect = this._stageWrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const aspect = WORLD_W / WORLD_H;
      let displayW = rect.width;
      let displayH = displayW / aspect;

      if (displayH > rect.height) {
        displayH = rect.height;
        displayW = displayH * aspect;
      }

      displayW = Math.max(MIN_CANVAS_W, Math.floor(displayW));
      displayH = Math.max(MIN_CANVAS_H, Math.floor(displayH));

      // 가용 영역보다 커지지 않도록 최종 클램프
      if (displayW > rect.width) {
        displayW = Math.floor(rect.width);
        displayH = Math.floor(displayW / aspect);
      }
      if (displayH > rect.height) {
        displayH = Math.floor(rect.height);
        displayW = Math.floor(displayH * aspect);
      }

      this._canvasFrame.style.width = `${displayW}px`;
      this._canvasFrame.style.height = `${displayH}px`;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const nextWidth = Math.max(1, Math.round(displayW * dpr));
      const nextHeight = Math.max(1, Math.round(displayH * dpr));

      if (this._canvas.width !== nextWidth || this._canvas.height !== nextHeight) {
        this._canvas.width = nextWidth;
        this._canvas.height = nextHeight;
      }
    };

    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(syncSize);
      this._resizeObserver.observe(this._stageWrap);
    }
  }

  // 클라이언트 X 좌표를 논리 월드 X 좌표(0 ~ WORLD_W)로 변환
  _clientXToWorldX(clientX) {
    const rect = this._canvas.getBoundingClientRect();
    if (rect.width <= 0) {
      return WORLD_W / 2;
    }
    return ((clientX - rect.left) / rect.width) * WORLD_W;
  }

  // 포인터 누름 처리
  _handlePointerDown(e) {
    if (!this._world || this._paused) {
      return;
    }
    if (this._world.phase === 'stage_clear' || this._world.phase === 'game_over') {
      return;
    }

    this._sound.unlock();
    this._pointerState.activeId = e.pointerId;
    this._pointerState.downX = e.clientX;
    this._pointerState.downY = e.clientY;
    this._pointerState.downAt = performance.now();
    this._pointerState.moved = false;

    try {
      this._canvas.setPointerCapture(e.pointerId);
    } catch (_) {
      // 일부 환경의 포인터 캡처 예외 무시
    }

    this._world.setPaddleCenter(this._clientXToWorldX(e.clientX));
  }

  // 포인터 이동 처리 (마우스 호버 및 터치 드래그 지원)
  _handlePointerMove(e) {
    if (!this._world || this._paused) {
      return;
    }
    if (this._world.phase === 'stage_clear' || this._world.phase === 'game_over') {
      return;
    }

    const isTrackedPointer = this._pointerState.activeId === e.pointerId;
    const isMouseHover = e.pointerType === 'mouse';

    if (!isTrackedPointer && !isMouseHover) {
      return;
    }

    if (isTrackedPointer) {
      const dist = Math.hypot(
        e.clientX - this._pointerState.downX,
        e.clientY - this._pointerState.downY,
      );
      if (dist > TAP_MAX_MOVE_PX) {
        this._pointerState.moved = true;
      }
    }

    this._world.setPaddleCenter(this._clientXToWorldX(e.clientX));
  }

  // 포인터 뗌 처리 (ready 상태에서 짧은 클릭/탭이면 공 발사)
  _handlePointerUp(e) {
    if (this._pointerState.activeId !== e.pointerId) {
      return;
    }

    const elapsed = performance.now() - this._pointerState.downAt;
    const wasTap = !this._pointerState.moved && elapsed <= TAP_MAX_DURATION_MS;
    const wasMouseClick = e.pointerType === 'mouse' && !this._pointerState.moved;

    this._releasePointer(e.pointerId);

    if (!this._world || this._paused) {
      return;
    }

    if (this._world.phase === 'ready' && (wasTap || wasMouseClick)) {
      this._launchBall();
    }
  }

  // 포인터 취소 처리
  _handlePointerCancel(e) {
    if (this._pointerState.activeId === e.pointerId) {
      this._releasePointer(e.pointerId);
    }
  }

  // 포인터 캡처 안전 해제
  _releasePointer(pointerId) {
    this._pointerState.activeId = null;
    try {
      if (this._canvas && this._canvas.hasPointerCapture(pointerId)) {
        this._canvas.releasePointerCapture(pointerId);
      }
    } catch (_) {
      // 이미 해제된 포인터 캡처 무시
    }
  }

  // 키보드 누름 처리
  _handleKeyDown(e) {
    if (!this._world) {
      return;
    }

    const key = e.key;
    const isSpace = e.code === 'Space' || key === ' ';

    if (key === 'ArrowLeft' || key === 'ArrowRight' || isSpace) {
      e.preventDefault();
    }

    this._sound.unlock();

    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      this._keys.left = true;
      return;
    }

    if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      this._keys.right = true;
      return;
    }

    if (key === 'm' || key === 'M') {
      this._toggleMute();
      return;
    }

    if (key === 'p' || key === 'P' || key === 'Escape') {
      this._togglePause();
      return;
    }

    if (isSpace || key === 'Enter') {
      if (this._paused) {
        this._setPaused(false);
        return;
      }

      if (this._world.phase === 'ready') {
        this._launchBall();
      } else if (this._world.phase === 'stage_clear') {
        this._proceedNextStage();
      } else if (this._world.phase === 'game_over') {
        if (performance.now() - this._gameOverAt >= GAME_OVER_GUARD_MS) {
          this._restartGame();
        }
      }
    }
  }

  // 키보드 뗌 처리
  _handleKeyUp(e) {
    const key = e.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      this._keys.left = false;
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      this._keys.right = false;
    }
  }

  // 창 포커스 이탈 시 플레이 중이면 자동 일시정지
  _handleWindowBlur() {
    this._keys.left = false;
    this._keys.right = false;
    if (this._world && this._world.phase === 'playing' && !this._paused) {
      this._setPaused(true);
    }
  }

  // 탭 비활성화 시 자동 일시정지
  _handleVisibilityChange() {
    if (document.hidden) {
      this._handleWindowBlur();
    }
  }

  // 일시정지 버튼 클릭
  _handlePauseButtonClick() {
    this._sound.unlock();
    this._togglePause();
  }

  // 음소거 버튼 클릭
  _handleMuteButtonClick() {
    this._sound.unlock();
    this._toggleMute();
  }

  // 오버레이 내부 액션 및 난이도 버튼 클릭 위임
  _handleOverlayClick(e) {
    const diffBtn = e.target.closest('[data-bb-difficulty]');
    if (diffBtn && this._world) {
      this._sound.unlock();
      const nextDiff = diffBtn.dataset.bbDifficulty;
      if (nextDiff !== this._world.difficulty) {
        this._selectDifficulty(nextDiff, true);
      }
      return;
    }

    const btn = e.target.closest('[data-bb-action]');
    if (!btn) {
      return;
    }

    this._sound.unlock();
    const action = btn.dataset.bbAction;

    if (action === 'resume') {
      this._setPaused(false);
    } else if (action === 'restart') {
      if (
        this._world.phase === 'game_over' &&
        performance.now() - this._gameOverAt < GAME_OVER_GUARD_MS
      ) {
        return;
      }
      this._restartGame();
    } else if (action === 'next-stage') {
      this._proceedNextStage();
    }
  }

  // 시작 대기 배너 내부 난이도 버튼 클릭 처리
  _handleReadyDifficultyClick(e) {
    e.stopPropagation();
    const diffBtn = e.target.closest('[data-bb-difficulty]');
    if (!diffBtn || !this._world) {
      return;
    }

    this._sound.unlock();
    const nextDiff = diffBtn.dataset.bbDifficulty;
    if (nextDiff !== this._world.difficulty) {
      this._selectDifficulty(nextDiff, false);
    }
  }

  // 난이도 변경, 저장 및 상태 즉시 반영
  _selectDifficulty(difficulty, fromOverlay) {
    if (!this._world || !DIFFICULTY_CONFIGS[difficulty]) {
      return;
    }

    saveDifficulty(difficulty);
    this._world.setDifficulty(difficulty);
    this._isNewBest = false;
    this._lastStageBonus = 0;
    this._gameOverAt = 0;
    this._clearEffects();

    if (fromOverlay) {
      this._paused = false;
      this._keys.left = false;
      this._keys.right = false;
      this._hudEls.pauseBtn.textContent = '⏸';
      this._hudEls.pauseBtn.classList.remove('active');
    }

    this._syncHud(true);
    this._syncOverlay(true);
  }

  // 난이도 선택 3버튼 마크업 생성
  _renderDifficultyButtonsHtml(currentDifficulty) {
    return DIFFICULTY_ORDER.map((diffId) => {
      const config = DIFFICULTY_CONFIGS[diffId];
      const isActive = diffId === currentDifficulty;
      const activeCls = isActive ? ' active' : '';
      return `
        <button
          class="bb-diff-btn bb-diff-${config.id}${activeCls}"
          type="button"
          data-bb-difficulty="${config.id}"
          aria-pressed="${isActive ? 'true' : 'false'}"
        >${config.label}</button>
      `;
    }).join('');
  }

  // 스테이지 진행 텍스트 포맷 (총 15스테이지 및 무한 루프 표시)
  _formatStageProgress(stage) {
    const total = this._world ? this._world.totalStages : 15;
    if (stage <= total) {
      return `${stage} / ${total}`;
    }
    return `${stage} (루프)`;
  }

  // 공 발사 실행
  _launchBall() {
    if (!this._world || this._world.phase !== 'ready') {
      return;
    }
    this._world.launchBalls();
    this._sound.playLaunch();
    this._syncOverlay(false);
  }

  // 일시정지 토글
  _togglePause() {
    if (!this._world) {
      return;
    }
    if (this._world.phase !== 'playing' && this._world.phase !== 'ready') {
      return;
    }
    this._setPaused(!this._paused);
  }

  // 일시정지 상태 설정
  _setPaused(nextPaused) {
    this._paused = Boolean(nextPaused);
    this._keys.left = false;
    this._keys.right = false;
    this._hudEls.pauseBtn.textContent = this._paused ? '▶' : '⏸';
    this._hudEls.pauseBtn.classList.toggle('active', this._paused);
    this._syncOverlay(true);
  }

  // 음소거 상태 토글 및 저장
  _toggleMute() {
    if (!this._sound) {
      return;
    }
    const nextMuted = !this._sound.isMuted();
    this._sound.setMuted(nextMuted);
    saveMuted(nextMuted);
    this._updateMuteButtonUi();
  }

  // 음소거 버튼 표시 동기화
  _updateMuteButtonUi() {
    if (!this._hudEls.muteBtn || !this._sound) {
      return;
    }
    const muted = this._sound.isMuted();
    this._hudEls.muteBtn.textContent = muted ? '🔇' : '🔊';
    this._hudEls.muteBtn.classList.toggle('active', muted);
  }

  // 다음 스테이지로 진행
  _proceedNextStage() {
    this._paused = false;
    this._lastStageBonus = 0;
    this._clearEffects();
    this._world.nextStage();
    saveBestStage(this._world.stage);
    this._syncHud(true);
    this._syncOverlay(true);
  }

  // 새 게임 재시작
  _restartGame() {
    this._paused = false;
    this._isNewBest = false;
    this._lastStageBonus = 0;
    this._gameOverAt = 0;
    this._clearEffects();
    this._world.resetGame();
    this._hudEls.pauseBtn.textContent = '⏸';
    this._hudEls.pauseBtn.classList.remove('active');
    this._syncHud(true);
    this._syncOverlay(true);
  }

  // 시각 이펙트 배열 초기화
  _clearEffects() {
    this._particles = [];
    this._shockwaves = [];
    this._popups = [];
    this._shakeAmount = 0;
  }

  // 메인 애니메이션 루프
  _loop(timestamp) {
    const rawDt = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;
    const dt = Math.max(0, Math.min(rawDt, MAX_FRAME_DT));

    if (!this._paused) {
      this._elapsed += dt;
      this._update(dt);
    }

    this._render();
    this._rafId = window.requestAnimationFrame(this._onLoop);
  }

  // 프레임 입력, 물리 및 이펙트 갱신
  _update(dt) {
    const moveDir = (this._keys.right ? 1 : 0) - (this._keys.left ? 1 : 0);
    if (moveDir !== 0) {
      this._world.movePaddle(moveDir, dt);
    }

    const events = this._world.step(dt);
    this._processWorldEvents(events);
    this._updateVisualEffects(dt);
    this._syncBestScore();
    this._syncHud(false);
    this._syncOverlay(false);
  }

  // 월드 이벤트를 사운드 및 시각 이펙트로 변환
  _processWorldEvents(events) {
    for (const ev of events) {
      switch (ev.type) {
        case 'wall_hit':
          this._sound.playWallHit();
          this._spawnParticles(ev.x, ev.y, '#7dd3fc', PARTICLE_COUNT_WALL, 90);
          break;

        case 'paddle_hit':
          this._sound.playPaddleHit();
          this._spawnParticles(ev.x, ev.y, '#38bdf8', PARTICLE_COUNT_PADDLE, 130);
          break;

        case 'brick_hit':
          this._sound.playBrickHit();
          this._spawnParticles(ev.x, ev.y, ev.color || '#cbd5e1', PARTICLE_COUNT_HIT, 120);
          this._addShake(SHAKE_BRICK_HIT);
          break;

        case 'brick_break':
          this._sound.playBrickBreak(ev.combo);
          this._spawnParticles(ev.x, ev.y, ev.color || '#38bdf8', PARTICLE_COUNT_BREAK, 190);
          this._spawnPopup(
            ev.x,
            ev.y - 4,
            ev.combo >= 2 ? `+${ev.score} (${ev.combo}콤보)` : `+${ev.score}`,
            ev.combo >= 4 ? '#fde047' : '#f8fafc',
            ev.combo >= 3 ? 13 : 11,
          );
          this._addShake(SHAKE_BRICK_BREAK);
          break;

        case 'explosion':
          this._sound.playExplosion();
          this._shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 10,
            maxRadius: ev.radius || 64,
            alpha: 1,
          });
          this._spawnParticles(ev.x, ev.y, '#fb923c', PARTICLE_COUNT_EXPLOSION, 250);
          this._spawnParticles(ev.x, ev.y, '#fde047', 10, 180);
          this._addShake(SHAKE_EXPLOSION);
          break;

        case 'item_collect': {
          this._sound.playItemCollect(ev.itemType);
          const visual = ITEM_VISUALS[ev.itemType];
          if (visual) {
            this._spawnParticles(ev.x, ev.y, visual.color, PARTICLE_COUNT_ITEM, 150);
            this._spawnPopup(ev.x, ev.y - 12, visual.popup, visual.accent, 13);
          }
          break;
        }

        case 'life_lost':
          this._sound.playLifeLost();
          this._addShake(SHAKE_LIFE_LOST);
          break;

        case 'stage_clear':
          this._sound.playStageClear();
          this._lastStageBonus = ev.bonus || 0;
          saveBestStage(this._world.stage + 1);
          this._syncBestScore();
          break;

        case 'game_over':
          this._sound.playGameOver();
          this._gameOverAt = performance.now();
          saveBestStage(this._world.stage);
          this._syncBestScore();
          break;

        default:
          break;
      }
    }
  }

  // 최고 점수 실시간 동기화 및 갱신 플래그 기록
  _syncBestScore() {
    if (this._world.score > this._bestScore) {
      this._bestScore = this._world.score;
      this._isNewBest = true;
      saveBestScore(this._bestScore);
    }
  }

  // 파편 파티클 생성
  _spawnParticles(x, y, color, count, speedScale) {
    for (let i = 0; i < count; i += 1) {
      if (this._particles.length >= MAX_PARTICLES) {
        this._particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = speedScale * (0.35 + Math.random() * 0.75);
      const life = 0.28 + Math.random() * 0.32;
      this._particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 2.2 + Math.random() * 3.2,
        color,
        life,
        maxLife: life,
      });
    }
  }

  // 플로팅 점수/콤보/아이템 팝업 생성
  _spawnPopup(x, y, text, color, fontSize) {
    this._popups.push({
      x: Math.max(46, Math.min(WORLD_W - 46, x)),
      y,
      text,
      color,
      fontSize,
      life: 0.75,
      maxLife: 0.75,
    });
  }

  // 화면 흔들림 강도 누적
  _addShake(amount) {
    this._shakeAmount = Math.max(this._shakeAmount, amount);
  }

  // 파티클, 충격파, 팝업, 흔들림 상태 업데이트
  _updateVisualEffects(dt) {
    if (this._shakeAmount > 0) {
      this._shakeAmount = Math.max(0, this._shakeAmount - SHAKE_DECAY * dt);
    }

    const nextParticles = [];
    for (const p of this._particles) {
      p.life -= dt;
      if (p.life <= 0) {
        continue;
      }
      p.vy += PARTICLE_GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      nextParticles.push(p);
    }
    this._particles = nextParticles;

    const nextWaves = [];
    for (const wave of this._shockwaves) {
      wave.radius += (wave.maxRadius - wave.radius) * Math.min(1, dt * 11) + 40 * dt;
      wave.alpha -= dt * 2.8;
      if (wave.alpha > 0) {
        nextWaves.push(wave);
      }
    }
    this._shockwaves = nextWaves;

    const nextPopups = [];
    for (const pop of this._popups) {
      pop.life -= dt;
      if (pop.life <= 0) {
        continue;
      }
      pop.y -= 34 * dt;
      nextPopups.push(pop);
    }
    this._popups = nextPopups;
  }

  // 상단 HUD 및 활성 효과 뱃지 갱신
  _syncHud(force) {
    const w = this._world;
    const diffConfig = DIFFICULTY_CONFIGS[w.difficulty] || DIFFICULTY_CONFIGS[DIFFICULTY_IDS.NORMAL];
    const stageProgress = this._formatStageProgress(w.stage);

    this._hudEls.stage.textContent = stageProgress;
    this._hudEls.score.textContent = formatNumber(w.score);
    this._hudEls.best.textContent = formatNumber(this._bestScore);
    this._hudEls.lives.textContent = w.lives > 0 ? '♥'.repeat(w.lives) : '-';

    this._hudEls.diffBadge.textContent = diffConfig.label;
    this._hudEls.diffBadge.className = `bb-diff-badge bb-diff-${diffConfig.id}`;

    // 콤보 배지
    if (w.combo >= 2) {
      this._hudEls.comboPill.textContent = `${w.combo} 콤보!`;
      this._hudEls.comboPill.classList.remove('hidden');
    } else {
      this._hudEls.comboPill.classList.add('hidden');
    }

    // 활성 파워업 뱃지 목록
    const badges = [];
    if (w.effects.wide > 0) {
      badges.push({
        cls: 'bb-effect-wide',
        text: `W 확장 ${Math.ceil(w.effects.wide)}초`,
      });
    }
    if (w.effects.fire > 0) {
      badges.push({
        cls: 'bb-effect-fire',
        text: `F 파이어 ${Math.ceil(w.effects.fire)}초`,
      });
    }
    if (w.effects.slow > 0) {
      badges.push({
        cls: 'bb-effect-slow',
        text: `S 슬로우 ${Math.ceil(w.effects.slow)}초`,
      });
    }

    const effectsKey =
      badges.length > 0
        ? badges.map((b) => b.text).join('|')
        : `stage:${stageProgress}:${w.stageName}`;

    if (force || effectsKey !== this._lastEffectsKey) {
      this._lastEffectsKey = effectsKey;
      if (badges.length > 0) {
        this._hudEls.effectsList.innerHTML = badges
          .map((b) => `<span class="bb-effect-badge ${b.cls}">${b.text}</span>`)
          .join('');
      } else {
        this._hudEls.effectsList.innerHTML =
          `<span class="bb-stage-pill">스테이지 ${stageProgress} · ${w.stageName}</span>`;
      }
    }
  }

  // 상태별 오버레이 및 ready 배너 동기화
  _syncOverlay(force) {
    const w = this._world;
    const diffConfig = DIFFICULTY_CONFIGS[w.difficulty] || DIFFICULTY_CONFIGS[DIFFICULTY_IDS.NORMAL];
    const stageProgress = this._formatStageProgress(w.stage);
    const isReadyVisible = w.phase === 'ready' && !this._paused;
    const isInitialReady = isReadyVisible && w.stage === 1 && w.score === 0;

    this._hudEls.readyBanner.classList.toggle('hidden', !isReadyVisible);
    this._hudEls.readyDiffWrap.classList.toggle('hidden', !isInitialReady);
    if (isReadyVisible) {
      this._hudEls.readyStage.textContent = `스테이지 ${stageProgress} · ${w.stageName}`;
      if (isInitialReady && (force || this._hudEls.readyDiffGroup.dataset.bbCurrentDiff !== w.difficulty)) {
        this._hudEls.readyDiffGroup.dataset.bbCurrentDiff = w.difficulty;
        this._hudEls.readyDiffGroup.innerHTML = this._renderDifficultyButtonsHtml(w.difficulty);
        this._hudEls.readyDiffDesc.textContent = diffConfig.description;
      }
    }

    let overlayMode = 'none';
    if (this._paused) {
      overlayMode = 'paused';
    } else if (w.phase === 'stage_clear') {
      overlayMode = 'stage_clear';
    } else if (w.phase === 'game_over') {
      overlayMode = 'game_over';
    }

    const overlayKey =
      `${overlayMode}:${w.stage}:${w.score}:${this._bestScore}:${this._isNewBest}:${w.difficulty}`;
    if (!force && overlayKey === this._lastOverlayKey) {
      return;
    }
    this._lastOverlayKey = overlayKey;

    if (overlayMode === 'none') {
      this._hudEls.overlay.classList.remove('active');
      this._hudEls.overlay.innerHTML = '';
      return;
    }

    const diffSelectorHtml = `
      <div class="bb-overlay-diff">
        <div class="bb-overlay-diff-label">난이도 선택 (변경 시 스테이지 1 시작)</div>
        <div class="bb-diff-group" role="group" aria-label="난이도 선택">
          ${this._renderDifficultyButtonsHtml(w.difficulty)}
        </div>
        <div class="bb-diff-desc">${diffConfig.description}</div>
      </div>
    `;

    if (overlayMode === 'paused') {
      this._hudEls.overlay.innerHTML = `
        <div class="bb-overlay-card">
          <h2 class="bb-overlay-title">일시정지</h2>
          <p class="bb-overlay-subtitle">잠시 숨을 고르고 다시 이어서 플레이하세요.</p>
          ${diffSelectorHtml}
          <div class="bb-overlay-actions">
            <button class="bb-btn bb-btn-primary" type="button" data-bb-action="resume">계속하기</button>
            <button class="bb-btn bb-btn-secondary" type="button" data-bb-action="restart">처음부터</button>
          </div>
        </div>
      `;
    } else if (overlayMode === 'stage_clear') {
      this._hudEls.overlay.innerHTML = `
        <div class="bb-overlay-card">
          <div class="bb-overlay-badge">스테이지 클리어!</div>
          <h2 class="bb-overlay-title">스테이지 ${stageProgress} 정복</h2>
          <p class="bb-overlay-subtitle">${w.stageName}의 모든 벽돌을 돌파했습니다!</p>
          <div class="bb-summary-grid">
            <div class="bb-summary-item">
              <div class="bb-summary-label">클리어 보너스</div>
              <div class="bb-summary-value bb-summary-highlight">+${formatNumber(this._lastStageBonus)}</div>
            </div>
            <div class="bb-summary-item">
              <div class="bb-summary-label">현재 점수</div>
              <div class="bb-summary-value">${formatNumber(w.score)}</div>
            </div>
          </div>
          <div class="bb-overlay-actions">
            <button class="bb-btn bb-btn-primary" type="button" data-bb-action="next-stage">다음 스테이지</button>
          </div>
        </div>
      `;
    } else if (overlayMode === 'game_over') {
      const badgeHtml = this._isNewBest
        ? '<div class="bb-overlay-badge">NEW BEST!</div>'
        : '';
      this._hudEls.overlay.innerHTML = `
        <div class="bb-overlay-card">
          ${badgeHtml}
          <h2 class="bb-overlay-title">게임 오버</h2>
          <p class="bb-overlay-subtitle">최고 기록에 다시 도전해 보세요!</p>
          <div class="bb-summary-grid">
            <div class="bb-summary-item">
              <div class="bb-summary-label">최종 점수</div>
              <div class="bb-summary-value bb-summary-highlight">${formatNumber(w.score)}</div>
            </div>
            <div class="bb-summary-item">
              <div class="bb-summary-label">최고 점수</div>
              <div class="bb-summary-value">${formatNumber(this._bestScore)}</div>
            </div>
            <div class="bb-summary-item">
              <div class="bb-summary-label">도달 스테이지</div>
              <div class="bb-summary-value">${stageProgress}</div>
            </div>
            <div class="bb-summary-item">
              <div class="bb-summary-label">최대 콤보</div>
              <div class="bb-summary-value">${w.maxCombo}</div>
            </div>
            <div class="bb-summary-item bb-summary-item-wide">
              <div class="bb-summary-label">플레이 난이도</div>
              <div class="bb-summary-value">
                <span class="bb-diff-badge bb-diff-${diffConfig.id}">${diffConfig.label}</span>
              </div>
            </div>
          </div>
          ${diffSelectorHtml}
          <div class="bb-overlay-actions">
            <button class="bb-btn bb-btn-primary" type="button" data-bb-action="restart">다시 도전</button>
          </div>
        </div>
      `;
    }

    this._hudEls.overlay.classList.add('active');
  }

  // 전체 캔버스 프레임 렌더링
  _render() {
    if (!this._ctx || !this._canvas || this._canvas.width === 0 || this._canvas.height === 0) {
      return;
    }

    const ctx = this._ctx;
    const scaleX = this._canvas.width / WORLD_W;
    const scaleY = this._canvas.height / WORLD_H;

    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.save();

    // 화면 흔들림 오프셋 적용
    if (this._shakeAmount > 0.1) {
      const offsetX = (Math.random() * 2 - 1) * this._shakeAmount;
      const offsetY = (Math.random() * 2 - 1) * this._shakeAmount;
      ctx.translate(offsetX, offsetY);
    }

    this._renderBackground(ctx);
    this._renderBricks(ctx);
    this._renderItems(ctx);
    this._renderPaddle(ctx);
    this._renderBalls(ctx);
    this._renderShockwaves(ctx);
    this._renderParticles(ctx);
    this._renderPopups(ctx);

    ctx.restore();
  }

  // 네온 아케이드 배경 및 미세 그리드 렌더링
  _renderBackground(ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    bgGrad.addColorStop(0, '#0a1328');
    bgGrad.addColorStop(0.55, '#070d1d');
    bgGrad.addColorStop(1, '#040814');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // 은은한 그리드 패턴
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 40; x < WORLD_W; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
    }
    for (let y = 40; y < WORLD_H; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
    }
    ctx.stroke();

    // 패들 아래쪽 위험선 힌트
    const dangerGrad = ctx.createLinearGradient(0, WORLD_H - 36, 0, WORLD_H);
    dangerGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
    dangerGrad.addColorStop(1, 'rgba(244, 63, 94, 0.14)');
    ctx.fillStyle = dangerGrad;
    ctx.fillRect(0, WORLD_H - 36, WORLD_W, 36);
  }

  // 모든 벽돌을 물리 좌표·크기와 정확히 일치시켜 렌더링
  _renderBricks(ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(this._elapsed * 6.5);

    for (const brick of this._world.bricks) {
      const { x, y, width, height, type, color, hp, maxHp, hitFlash } = brick;

      ctx.save();
      drawRoundedRectPath(ctx, x, y, width, height, BRICK_CORNER_RADIUS);

      if (type === BRICK_TYPES.NORMAL) {
        const grad = ctx.createLinearGradient(x, y, x, y + height);
        grad.addColorStop(0, color);
        grad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = grad;
        ctx.fill();

        // 상단 광택 하이라이트
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.fillRect(x + 3, y + 2, width - 6, 3.5);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;
        drawRoundedRectPath(ctx, x + 0.5, y + 0.5, width - 1, height - 1, BRICK_CORNER_RADIUS);
        ctx.stroke();
      } else if (type === BRICK_TYPES.STRONG) {
        const grad = ctx.createLinearGradient(x, y, x, y + height);
        grad.addColorStop(0, '#e2e8f0');
        grad.addColorStop(0.5, '#94a3b8');
        grad.addColorStop(1, '#475569');
        ctx.fillStyle = grad;
        ctx.fill();

        // 두꺼운 외곽 테두리
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        drawRoundedRectPath(ctx, x + 1, y + 1, width - 2, height - 2, BRICK_CORNER_RADIUS);
        ctx.stroke();

        // HP 손상 비율에 따른 균열 선
        const damageRatio = maxHp > 1 ? 1 - hp / maxHp : 0;
        if (damageRatio > 0) {
          this._renderBrickCracks(ctx, x, y, width, height, damageRatio);
        }

        // 남은 HP 숫자 표시
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(hp), x + width / 2, y + height / 2 + 0.5);
      } else if (type === BRICK_TYPES.EXPLOSIVE) {
        const grad = ctx.createLinearGradient(x, y, x, y + height);
        grad.addColorStop(0, '#fb923c');
        grad.addColorStop(0.55, '#ef4444');
        grad.addColorStop(1, '#991b1b');
        ctx.fillStyle = grad;
        ctx.fill();

        // 은은한 경고 펄스 테두리
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.45 + pulse * 0.5})`;
        ctx.lineWidth = 1.6;
        drawRoundedRectPath(ctx, x + 0.8, y + 0.8, width - 1.6, height - 1.6, BRICK_CORNER_RADIUS);
        ctx.stroke();

        // 중앙 폭발 별 아이콘
        this._renderStarIcon(ctx, x + width / 2, y + height / 2, 6, 2.8, 6, '#fef08a');
      } else if (type === BRICK_TYPES.STEEL) {
        const grad = ctx.createLinearGradient(x, y, x + width, y + height);
        grad.addColorStop(0, '#94a3b8');
        grad.addColorStop(0.5, '#475569');
        grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.4;
        drawRoundedRectPath(ctx, x + 0.7, y + 0.7, width - 1.4, height - 1.4, BRICK_CORNER_RADIUS);
        ctx.stroke();

        // 모서리 리벳 4개
        ctx.fillStyle = '#e2e8f0';
        const rivetOffset = 4.5;
        const rivets = [
          [x + rivetOffset, y + rivetOffset],
          [x + width - rivetOffset, y + rivetOffset],
          [x + rivetOffset, y + height - rivetOffset],
          [x + width - rivetOffset, y + height - rivetOffset],
        ];
        for (const [rx, ry] of rivets) {
          ctx.beginPath();
          ctx.arc(rx, ry, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 피격 시 밝은 플래시 오버레이
      if (hitFlash > 0) {
        drawRoundedRectPath(ctx, x, y, width, height, BRICK_CORNER_RADIUS);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, hitFlash * 0.75)})`;
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // 단단한 벽돌의 균열 선 렌더링
  _renderBrickCracks(ctx, x, y, width, height, damageRatio) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.22, y + 2);
    ctx.lineTo(x + width * 0.36, y + height * 0.48);
    ctx.lineTo(x + width * 0.28, y + height - 2);

    if (damageRatio >= 0.5) {
      ctx.moveTo(x + width * 0.76, y + 2);
      ctx.lineTo(x + width * 0.64, y + height * 0.56);
      ctx.lineTo(x + width * 0.78, y + height - 2);
    }
    ctx.stroke();
  }

  // 폭발 벽돌 중앙 별 아이콘 렌더링
  _renderStarIcon(ctx, cx, cy, outerR, innerR, points, fillStyle) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  // 낙하 중인 파워업 아이템 렌더링 (물리 충돌 크기 size와 100% 일치)
  _renderItems(ctx) {
    for (const item of this._world.items) {
      const visual = ITEM_VISUALS[item.type] || ITEM_VISUALS[ITEM_TYPES.WIDE];
      const half = item.size / 2;
      const left = item.x - half;
      const top = item.y - half;

      ctx.save();
      ctx.shadowColor = visual.color;
      ctx.shadowBlur = 10;

      // 충돌 영역(size x size)과 일치하는 둥근 캡슐/원형 배지
      drawRoundedRectPath(ctx, left, top, item.size, item.size, half);
      ctx.fillStyle = visual.color;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = visual.accent;
      ctx.lineWidth = 1.6;
      drawRoundedRectPath(ctx, left + 0.8, top + 0.8, item.size - 1.6, item.size - 1.6, half - 0.8);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(visual.symbol, item.x, item.y + 0.8);
      ctx.restore();
    }
  }

  // 패들 렌더링 (물리 좌표·크기와 100% 일치)
  _renderPaddle(ctx) {
    const { x, y, width, height } = this._world.paddle;
    const isWide = this._world.effects.wide > 0;
    const radius = height / 2;

    ctx.save();
    ctx.shadowColor = isWide ? '#22d3ee' : '#3b82f6';
    ctx.shadowBlur = isWide ? 16 : 10;

    drawRoundedRectPath(ctx, x, y, width, height, radius);
    const grad = ctx.createLinearGradient(x, y, x + width, y);
    if (isWide) {
      grad.addColorStop(0, '#06b6d4');
      grad.addColorStop(0.5, '#34d399');
      grad.addColorStop(1, '#06b6d4');
    } else {
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(0.5, '#38bdf8');
      grad.addColorStop(1, '#2563eb');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // 상단 광택 라인
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    drawRoundedRectPath(ctx, x + 6, y + 2.2, width - 12, 3, 1.5);
    ctx.fill();

    // 외곽 테두리
    ctx.strokeStyle = isWide ? '#a5f3fc' : '#bae6fd';
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, x + 0.6, y + 0.6, width - 1.2, height - 1.2, radius - 0.6);
    ctx.stroke();
    ctx.restore();
  }

  // 공 및 잔상 렌더링 (물리 좌표·반지름과 100% 일치)
  _renderBalls(ctx) {
    const isFire = this._world.effects.fire > 0;

    for (const ball of this._world.balls) {
      // 잔상 렌더링
      const trailLen = ball.trail.length;
      for (let i = 0; i < trailLen; i += 1) {
        const pt = ball.trail[i];
        const ratio = (i + 1) / (trailLen + 1);
        const r = ball.radius * (0.35 + ratio * 0.55);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isFire
          ? `rgba(249, 115, 22, ${ratio * 0.42})`
          : `rgba(56, 189, 248, ${ratio * 0.34})`;
        ctx.fill();
      }

      // 발사 대기 중 가이드 점선
      if (ball.stuck && this._world.phase === 'ready') {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y - ball.radius - 2);
        ctx.lineTo(ball.x, ball.y - 42);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      if (isFire) {
        // 파이어볼 불꽃 오라
        const flicker = 1 + Math.sin(this._elapsed * 28) * 0.14;
        const aura = ctx.createRadialGradient(
          ball.x,
          ball.y,
          ball.radius * 0.4,
          ball.x,
          ball.y,
          ball.radius * 1.9 * flicker,
        );
        aura.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        aura.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
        aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * 1.9 * flicker, 0, Math.PI * 2);
        ctx.fill();

        // 파이어볼 본체 (정확한 반지름)
        const coreGrad = ctx.createRadialGradient(
          ball.x - 1.5,
          ball.y - 1.5,
          1,
          ball.x,
          ball.y,
          ball.radius,
        );
        coreGrad.addColorStop(0, '#fef9c3');
        coreGrad.addColorStop(0.55, '#fb923c');
        coreGrad.addColorStop(1, '#dc2626');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;

        const coreGrad = ctx.createRadialGradient(
          ball.x - 2,
          ball.y - 2,
          1,
          ball.x,
          ball.y,
          ball.radius,
        );
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.65, '#bae6fd');
        coreGrad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 폭발 충격파 링 렌더링
  _renderShockwaves(ctx) {
    for (const wave of this._shockwaves) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(251, 146, 60, ${Math.max(0, wave.alpha)})`;
      ctx.lineWidth = 3 * Math.max(0.2, wave.alpha);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 파편 파티클 렌더링
  _renderParticles(ctx) {
    for (const p of this._particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  // 콤보·점수·아이템 팝업 텍스트 렌더링
  _renderPopups(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const pop of this._popups) {
      const alpha = Math.max(0, pop.life / pop.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${pop.fontSize}px sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    ctx.restore();
  }
}
