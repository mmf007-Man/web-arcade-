import { gameRegistry } from './registry.js';

// 태블릿 판정 (css/style.css의 태블릿 미디어 쿼리와 동일한 조건)
const TABLET_QUERY = '(pointer: coarse) and (min-width: 600px) and (min-height: 600px)';
// 전체화면에서 무대를 켜는 화면 크기 (css/style.css의 전체화면 미디어 쿼리와 동일한 조건)
const FULLSCREEN_STAGE_QUERY = '(min-width: 600px) and (min-height: 600px)';
const STAGE_WIDTH = 390; // 무대의 레이아웃 폭 (휴대폰 화면 기준)
const STAGE_MAX_SCALE = 2.5;

// 전체화면 API (구형 사파리는 webkit 접두어 사용)
const getFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

const isFullscreenSupported = () => {
  const root = document.documentElement;
  return Boolean(
    (document.fullscreenEnabled && root.requestFullscreen) ||
    (document.webkitFullscreenEnabled && root.webkitRequestFullscreen)
  );
};

// 요청이 거절되어도 게임은 그대로 진행 (접두어판은 Promise를 돌려주지 않을 수 있음)
const runFullscreenRequest = (request) => {
  const warn = (e) => console.warn('전체화면 전환 실패:', e);
  try {
    const result = request();
    if (result && result.catch) result.catch(warn);
  } catch (e) {
    warn(e);
  }
};

const enterFullscreen = () => {
  const root = document.documentElement;
  runFullscreenRequest(() => (root.requestFullscreen || root.webkitRequestFullscreen).call(root));
};

const exitFullscreen = () => {
  runFullscreenRequest(() => (document.exitFullscreen || document.webkitExitFullscreen).call(document));
};

class ArcadeLoungeApp {
  constructor() {
    this.catalogContainer = document.getElementById('arcade-catalog');
    this.gameGridEl = document.getElementById('game-grid');
    this.gameCountEl = document.getElementById('game-count');
    this.modalEl = document.getElementById('game-modal');
    this.modalGameContainer = document.getElementById('modal-game-container');
    this.modalGameName = document.getElementById('modal-game-name');
    this.modalCloseBtn = document.getElementById('modal-close-btn');
    // 라운지 헤더와 게임 창의 전체화면 버튼 (동작은 동일)
    this.fullscreenButtons = ['lounge-fullscreen-btn', 'modal-fullscreen-btn'].map((id) => document.getElementById(id));

    this.currentGameInstance = null;
    this.stageEl = null;
    this.stageObserver = null;
    this.stageFrame = 0;
    this.isDragging = false;
    this.hasMoved = false;

    this.init();
  }

  async init() {
    this.bindEvents();
    this.setupFullscreen();
    this.setupDragScroll();
    const games = await gameRegistry.loadAllGames();
    this.renderCatalog(games);
  }

  bindEvents() {
    this.modalCloseBtn.addEventListener('click', () => this.closeGameModal());
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this.closeGameModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modalEl.classList.contains('active')) {
        // 전체화면 중의 ESC는 전체화면 해제만 하고 게임 창은 유지
        if (getFullscreenElement()) {
          exitFullscreen();
          return;
        }
        this.closeGameModal();
      }
    });

    // 창 크기 변경·화면 회전 때 무대 사용 여부를 다시 판단
    window.addEventListener('resize', () => this.updateStage());
  }

  setupFullscreen() {
    if (!isFullscreenSupported()) return; // 아이폰 등 미지원 브라우저는 버튼을 숨긴 채 둠

    this.fullscreenButtons.forEach((button) => {
      button.hidden = false;
      button.addEventListener('click', () => {
        // 게임 중 스페이스·엔터가 버튼을 다시 누르지 않도록 포커스 해제
        button.blur();
        if (getFullscreenElement()) exitFullscreen();
        else enterFullscreen();
      });
    });

    // ESC 등 버튼 밖에서 풀리는 경우까지 반영하도록 상태는 이벤트에서 갱신
    const onChange = () => this.syncFullscreenState();
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
  }

  syncFullscreenState() {
    const isFullscreen = Boolean(getFullscreenElement());
    const label = isFullscreen ? '전체화면 해제' : '전체화면';

    document.documentElement.classList.toggle('is-fullscreen', isFullscreen);
    this.fullscreenButtons.forEach((button) => {
      button.setAttribute('aria-label', label);
      button.title = label;
    });
    this.updateStage();
  }

  // ⭐️ 카탈로그 영역 전용 마우스 드래그 스크롤
  setupDragScroll() {
    const container = this.catalogContainer;
    if (!container) return;

    let startY = 0;
    let scrollTop = 0;

    container.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.hasMoved = false;
      startY = e.pageY - container.offsetTop;
      scrollTop = container.scrollTop;
      container.classList.add('is-dragging');
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        container.classList.remove('is-dragging');
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const y = e.pageY - container.offsetTop;
      const walk = (y - startY) * 1.3; // 스크롤 이동 거리 및 감도

      if (Math.abs(walk) > 4) {
        this.hasMoved = true;
      }
      container.scrollTop = scrollTop - walk;
    });
  }

  renderCatalog(games) {
    this.gameCountEl.textContent = games.length;
    this.gameGridEl.innerHTML = '';

    if (games.length === 0) {
      this.gameGridEl.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 40px;">
          등록된 게임이 없습니다. <code>games/</code> 폴더에 첫 게임을 추가해보세요!
        </div>
      `;
      return;
    }

    games.forEach(({ meta, GameClass }) => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerHTML = `
        <div class="card-thumbnail" style="background: ${meta.thumbnailColor || 'linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)'}">
          ${meta.icon || '🎮'}
        </div>
        <div class="card-body">
          <span class="card-category">${meta.category || 'Arcade'}</span>
          <h3 class="card-title">${meta.title}</h3>
          <p class="card-desc">${meta.description || ''}</p>
          <div class="card-footer">
            <span>By ${meta.author || 'Anonymous'}</span>
            <span class="play-badge">PLAY ▶</span>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        // 드래그 중인 경우 클릭 방지
        if (this.hasMoved) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        this.openGameModal(meta, GameClass);
      });

      this.gameGridEl.appendChild(card);
    });
  }

  openGameModal(meta, GameClass) {
    if (this.currentGameInstance) {
      try { this.currentGameInstance.unmount(); } catch (e) { console.error(e); }
      this.currentGameInstance = null;
    }
    this.destroyStage();

    this.modalGameName.textContent = meta.title;
    this.modalEl.classList.add('active');

    this.currentGameInstance = new GameClass();

    if (meta.responsive === true) {
      this.currentGameInstance.mount(this.modalGameContainer);
      return;
    }

    this.createStage();
    try {
      this.currentGameInstance.mount(this.stageEl);
    } finally {
      // mount가 중간에 실패해도 이미 그려진 화면은 보이도록 맞춤 처리는 항상 수행
      if (this.isStageActive()) this.watchStage();
    }
  }

  // 고정 폭 '무대'에 게임을 올리고, 필요할 때만 켜서 transform으로 확대
  // (꺼진 무대는 컨테이너 안쪽을 그대로 채우기만 함. 게임을 다시 mount하지 않고 전환하기 위함)
  createStage() {
    this.modalGameContainer.innerHTML = '';
    this.stageEl = document.createElement('div');
    this.stageEl.className = 'game-stage';
    this.modalGameContainer.appendChild(this.stageEl);
    // 게임이 mount 시점에 크기를 재므로 폭을 먼저 정해 둠
    this.updateStage();
  }

  isStageNeeded() {
    if (window.matchMedia(TABLET_QUERY).matches) return true;
    return Boolean(getFullscreenElement()) && window.matchMedia(FULLSCREEN_STAGE_QUERY).matches;
  }

  isStageActive() {
    return Boolean(this.stageEl && this.stageEl.classList.contains('is-active'));
  }

  updateStage() {
    if (!this.stageEl) return;

    if (!this.isStageNeeded()) {
      this.deactivateStage();
    } else if (this.isStageActive()) {
      this.fitStage();
    } else {
      this.modalGameContainer.classList.add('has-stage');
      this.stageEl.classList.add('is-active');
      this.watchStage();
    }
  }

  deactivateStage() {
    this.unwatchStage();
    this.modalGameContainer.classList.remove('has-stage');

    const stage = this.stageEl;
    if (!stage) return;
    stage.classList.remove('is-active');
    ['width', 'minHeight', 'transform'].forEach((prop) => {
      stage.style[prop] = '';
      delete stage.dataset[prop];
    });
  }

  unwatchStage() {
    if (this.stageObserver) {
      this.stageObserver.disconnect();
      this.stageObserver = null;
    }
    cancelAnimationFrame(this.stageFrame);
  }

  watchStage() {
    this.unwatchStage();
    this.fitStage();
    if (!window.ResizeObserver) return;

    this.stageObserver = new ResizeObserver(() => {
      cancelAnimationFrame(this.stageFrame);
      this.stageFrame = requestAnimationFrame(() => this.fitStage());
    });
    this.stageObserver.observe(this.modalGameContainer); // 화면 회전·크기 변경
    const gameEl = this.stageEl.firstElementChild;
    if (gameEl) this.stageObserver.observe(gameEl); // 게임 CSS 지연 로드 등 높이 변화
  }

  fitStage() {
    const stage = this.stageEl;
    if (!stage) return;

    const container = this.modalGameContainer;
    const style = getComputedStyle(container);
    const availW = container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const availH = container.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    if (availW <= 0 || availH <= 0) return;

    // 값이 실제로 바뀔 때만 써서 옵저버가 반복 호출되지 않게 함
    const setStyle = (prop, value) => {
      if (stage.dataset[prop] !== value) {
        stage.dataset[prop] = value;
        stage.style[prop] = value;
      }
    };

    const width = Math.min(STAGE_WIDTH, availW);
    setStyle('width', `${width}px`);

    // offsetWidth/Height는 transform의 영향을 받지 않는 레이아웃 값
    const gameEl = stage.firstElementChild;
    let scale = 1;
    if (gameEl && gameEl.offsetHeight > 0) {
      const fit = Math.min(availW / Math.max(width, gameEl.offsetWidth), availH / gameEl.offsetHeight);
      scale = Math.max(1, Math.min(fit, STAGE_MAX_SCALE));
    }

    setStyle('minHeight', `${Math.floor(availH / scale)}px`);
    setStyle('transform', `translateX(-50%) scale(${scale.toFixed(4)})`);
  }

  destroyStage() {
    this.deactivateStage();
    if (this.stageEl) {
      this.stageEl.remove();
      this.stageEl = null;
    }
  }

  closeGameModal() {
    if (this.currentGameInstance) {
      try { this.currentGameInstance.unmount(); } catch (e) { console.error(e); }
      this.currentGameInstance = null;
    }
    this.modalEl.classList.remove('active');
    this.destroyStage();
    this.modalGameContainer.innerHTML = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ArcadeLoungeApp();
});
