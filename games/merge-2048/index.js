/**
 * 🎮 merge-2048/index.js
 * 
 * 2048 머지 퍼즐 (모바일 터치 스와이프 & 마우스 드래그 최적화, 키보드 방향키 지원)
 * 에너지 게이지 충전 및 랜덤 아이템 지급(망치, 되돌리기, 셔플) 시스템 탑재
 */

export const meta = {
  id: 'merge-2048',
  title: '2048 머지 (Merge 2048)',
  description: '같은 숫자를 합쳐 2048을 완성하세요! 스와이프·방향키 조작과 에너지 게이지 랜덤 아이템 지원',
  author: 'Arcade Contributor',
  category: '퍼즐 / 아케이드',
  icon: '🔢',
  thumbnailColor: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 100%)',
  version: '1.0.0'
};

const GRID_SIZE = 4;
const GAUGE_MAX = 500; // 500점마다 에너지 완충 및 랜덤 아이템 지급
const STORAGE_BEST_KEY = 'arcade_2048_best_score';

export class Game {
  constructor() {
    this.container = null;
    this.grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem(STORAGE_BEST_KEY) || '0', 10);
    this.gauge = 0;

    // 아이템 인벤토리 (시작 시 기본 1개씩 제공)
    this.items = {
      undo: 1,
      hammer: 1,
      shuffle: 1
    };

    // 직전 상태 기록 (Undo용)
    this.history = null;

    // 망치 모드 활성화 여부
    this.isHammerMode = false;

    // 터치/마우스 포인터 좌표
    this.pointerStartX = 0;
    this.pointerStartY = 0;
    this.isPointerDown = false;
    this.minSwipeDistance = 30; // 30px 이상 드래그 시 스와이프로 인정

    this.isGameOver = false;

    // 이벤트 바인딩
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  loadStyle() {
    if (!document.getElementById('style-merge-2048')) {
      const link = document.createElement('link');
      link.id = 'style-merge-2048';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
  }

  mount(container) {
    this.container = container;
    this.loadStyle();
    this.renderLayout();
    this.bindEvents();
    this.startNewGame();
  }

  unmount() {
    this.unbindEvents();
    if (this.container) {
      this.container.innerHTML = '';
    }
  }

  renderLayout() {
    this.container.innerHTML = `
      <div class="m2048-container" id="m2048-app">
        <!-- 1. 헤더 & 점수판 -->
        <header class="m2048-header">
          <div class="m2048-title-wrap">
            <h1 class="m2048-title">2048</h1>
            <span class="m2048-subtitle">MERGE PUZZLE</span>
          </div>
          <div class="m2048-scores">
            <div class="m2048-score-box">
              <div class="m2048-score-label">SCORE</div>
              <div class="m2048-score-val" id="m2048-score">0</div>
              <div class="m2048-floating-score" id="m2048-floating" style="display: none;">+0</div>
            </div>
            <div class="m2048-score-box">
              <div class="m2048-score-label">BEST</div>
              <div class="m2048-score-val" id="m2048-best">${this.bestScore}</div>
            </div>
          </div>
        </header>

        <!-- 2. 에너지 게이지 (아이템 충전 바) -->
        <section class="m2048-gauge-wrap">
          <div class="m2048-gauge-header">
            <span class="m2048-gauge-title">⚡ ENERGY CHARGE</span>
            <span class="m2048-gauge-count" id="m2048-gauge-text">0 / ${GAUGE_MAX}</span>
          </div>
          <div class="m2048-gauge-track">
            <div class="m2048-gauge-bar" id="m2048-gauge-bar"></div>
          </div>
        </section>

        <!-- 3. 4x4 보드 그리드 -->
        <main class="m2048-board-wrapper" id="m2048-board-wrapper">
          <div class="m2048-board" id="m2048-board">
            ${Array.from({ length: 16 }).map(() => '<div class="m2048-cell"></div>').join('')}
          </div>
          <div class="m2048-tile-container" id="m2048-tile-container"></div>
          <div class="m2048-toast" id="m2048-toast"></div>
        </main>

        <!-- 4. 하단 아이템 툴바 -->
        <footer class="m2048-item-bar">
          <button class="m2048-item-btn" id="m2048-btn-undo" title="직전 턴 되돌리기">
            <span class="m2048-item-icon">↩️</span>
            <span class="m2048-item-label">되돌리기</span>
            <span class="m2048-item-badge" id="m2048-badge-undo">1</span>
          </button>
          <button class="m2048-item-btn" id="m2048-btn-hammer" title="타일 1개 파괴">
            <span class="m2048-item-icon">🔨</span>
            <span class="m2048-item-label">망치</span>
            <span class="m2048-item-badge" id="m2048-badge-hammer">1</span>
          </button>
          <button class="m2048-item-btn" id="m2048-btn-shuffle" title="보드 위 타일 무작위 섞기">
            <span class="m2048-item-icon">🔀</span>
            <span class="m2048-item-label">셔플</span>
            <span class="m2048-item-badge" id="m2048-badge-shuffle">1</span>
          </button>
        </footer>
      </div>
    `;

    // DOM 캐싱
    this.scoreEl = this.container.querySelector('#m2048-score');
    this.bestEl = this.container.querySelector('#m2048-best');
    this.floatingEl = this.container.querySelector('#m2048-floating');
    this.gaugeTextEl = this.container.querySelector('#m2048-gauge-text');
    this.gaugeBarEl = this.container.querySelector('#m2048-gauge-bar');
    this.boardEl = this.container.querySelector('#m2048-board');
    this.boardWrapperEl = this.container.querySelector('#m2048-board-wrapper');
    this.tileContainerEl = this.container.querySelector('#m2048-tile-container');
    this.toastEl = this.container.querySelector('#m2048-toast');

    this.undoBtn = this.container.querySelector('#m2048-btn-undo');
    this.hammerBtn = this.container.querySelector('#m2048-btn-hammer');
    this.shuffleBtn = this.container.querySelector('#m2048-btn-shuffle');

    this.undoBadge = this.container.querySelector('#m2048-badge-undo');
    this.hammerBadge = this.container.querySelector('#m2048-badge-hammer');
    this.shuffleBadge = this.container.querySelector('#m2048-badge-shuffle');
  }

  bindEvents() {
    // 터치 및 마우스 포인터 이벤트 바인딩
    if (this.boardWrapperEl) {
      this.boardWrapperEl.addEventListener('pointerdown', this.handlePointerDown);
    }
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);

    // 키보드 방향키
    window.addEventListener('keydown', this.handleKeyDown);

    // 아이템 버튼 클릭 이벤트
    if (this.undoBtn) this.undoBtn.addEventListener('click', () => this.useUndo());
    if (this.hammerBtn) this.hammerBtn.addEventListener('click', () => this.toggleHammerMode());
    if (this.shuffleBtn) this.shuffleBtn.addEventListener('click', () => this.useShuffle());
  }

  unbindEvents() {
    if (this.boardWrapperEl) {
      this.boardWrapperEl.removeEventListener('pointerdown', this.handlePointerDown);
    }
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  startNewGame() {
    this.grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    this.score = 0;
    this.gauge = 0;
    this.items = { undo: 1, hammer: 1, shuffle: 1 };
    this.history = null;
    this.setHammerMode(false);
    this.isGameOver = false;

    // 오버레이 제거
    const overlay = this.container.querySelector('.m2048-overlay');
    if (overlay) overlay.remove();

    this.updateScoreUI();
    this.updateGaugeUI();
    this.updateItemBadges();

    // 초기 타일 2개 스폰
    this.spawnTile();
    this.spawnTile();
    this.renderTiles();
  }

  handlePointerDown(e) {
    if (this.isGameOver) return;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.isPointerDown = true;
  }

  handlePointerMove(e) {
    if (!this.isPointerDown) return;
    // 터치 이동 시 브라우저 기본 스크롤 동작 방지
    e.preventDefault();
  }

  handlePointerUp(e) {
    if (!this.isPointerDown || this.isGameOver) return;
    this.isPointerDown = false;

    // 망치 모드일 때는 스와이프를 무시함 (망치는 타일 클릭으로 동작)
    if (this.isHammerMode) return;

    const deltaX = e.clientX - this.pointerStartX;
    const deltaY = e.clientY - this.pointerStartY;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    if (Math.max(absX, absY) < this.minSwipeDistance) {
      return; // 최소 스와이프 이동 거리에 미달
    }

    if (absX > absY) {
      // 좌우 이동
      if (deltaX > 0) {
        this.move('right');
      } else {
        this.move('left');
      }
    } else {
      // 상하 이동
      if (deltaY > 0) {
        this.move('down');
      } else {
        this.move('up');
      }
    }
  }

  handleKeyDown(e) {
    // 브라우저 단축키 보호
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;

    const directions = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down'
    };
    const direction = directions[e.key];
    if (!direction) return;

    e.preventDefault(); // 페이지 스크롤 방지
    this.move(direction);
  }

  saveHistory() {
    this.history = {
      grid: this.grid.map(row => [...row]),
      score: this.score,
      gauge: this.gauge
    };
  }

  move(direction) {
    if (this.isGameOver || this.isHammerMode) return;

    const previousGrid = this.grid.map(row => [...row]);
    const previousScore = this.score;
    const previousGauge = this.gauge;

    let moved = false;
    let gainedScore = 0;

    const rotateGrid = (times) => {
      for (let t = 0; t < times; t++) {
        const newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            newGrid[c][GRID_SIZE - 1 - r] = this.grid[r][c];
          }
        }
        this.grid = newGrid;
      }
    };

    // 모든 방향을 'left' 로직으로 일원화하기 위해 회전
    let rotations = 0;
    if (direction === 'up') rotations = 3;
    else if (direction === 'right') rotations = 2;
    else if (direction === 'down') rotations = 1;

    rotateGrid(rotations);

    // Left 이동 및 병합 로직
    for (let r = 0; r < GRID_SIZE; r++) {
      const originalRow = [...this.grid[r]];
      const nonZero = originalRow.filter(val => val !== 0);
      const mergedRow = [];
      let skip = false;

      for (let i = 0; i < nonZero.length; i++) {
        if (skip) {
          skip = false;
          continue;
        }
        if (i < nonZero.length - 1 && nonZero[i] === nonZero[i + 1]) {
          const mergedVal = nonZero[i] * 2;
          mergedRow.push(mergedVal);
          gainedScore += mergedVal;
          skip = true;
        } else {
          mergedRow.push(nonZero[i]);
        }
      }

      while (mergedRow.length < GRID_SIZE) {
        mergedRow.push(0);
      }

      this.grid[r] = mergedRow;
      if (originalRow.some((val, idx) => val !== mergedRow[idx])) {
        moved = true;
      }
    }

    // 회전 복원
    rotateGrid((4 - rotations) % 4);

    if (moved) {
      this.history = {
        grid: previousGrid,
        score: previousScore,
        gauge: previousGauge
      };

      if (gainedScore > 0) {
        this.score += gainedScore;
        this.addGauge(gainedScore);
        this.showFloatingScore(gainedScore);
      }

      this.spawnTile();
      this.renderTiles();
      this.updateScoreUI();
      this.updateItemBadges();

      if (this.checkGameOver()) {
        this.handleGameOver();
      }
    }
  }

  spawnTile() {
    const emptyCells = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (this.grid[r][c] === 0) {
          emptyCells.push({ r, c });
        }
      }
    }

    if (emptyCells.length === 0) return false;

    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    const { r, c } = emptyCells[randomIndex];
    this.grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return true;
  }

  renderTiles() {
    this.tileContainerEl.innerHTML = '';
    const containerWidth = this.tileContainerEl.clientWidth || 300;
    const gap = 8;
    const tileSize = (containerWidth - gap * (GRID_SIZE - 1)) / GRID_SIZE;

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const val = this.grid[r][c];
        if (val !== 0) {
          const tile = document.createElement('div');
          const tileClass = val <= 2048 ? `m2048-tile-${val}` : 'm2048-tile-super';
          tile.className = `m2048-tile ${tileClass}`;
          tile.textContent = val;
          tile.style.width = `${tileSize}px`;
          tile.style.height = `${tileSize}px`;
          tile.style.left = `${c * (tileSize + gap)}px`;
          tile.style.top = `${r * (tileSize + gap)}px`;

          // 망치 모드 타일 클릭 이벤트
          tile.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.isHammerMode) {
              this.applyHammer(r, c);
            }
          });

          this.tileContainerEl.appendChild(tile);
        }
      }
    }
  }

  showFloatingScore(score) {
    if (!this.floatingEl) return;
    this.floatingEl.textContent = `+${score}`;
    this.floatingEl.style.display = 'block';

    // 애니메이션 리셋
    this.floatingEl.style.animation = 'none';
    this.floatingEl.offsetHeight; // reflow
    this.floatingEl.style.animation = 'm2048FloatUp 0.7s ease-out forwards';

    setTimeout(() => {
      if (this.floatingEl) this.floatingEl.style.display = 'none';
    }, 700);
  }

  addGauge(points) {
    this.gauge += points;
    while (this.gauge >= GAUGE_MAX) {
      this.gauge -= GAUGE_MAX;
      this.grantRandomItem();
    }
    this.updateGaugeUI();
  }

  updateGaugeUI() {
    const percent = Math.min(100, Math.floor((this.gauge / GAUGE_MAX) * 100));
    this.gaugeBarEl.style.width = `${percent}%`;
    this.gaugeTextEl.textContent = `${this.gauge} / ${GAUGE_MAX}`;

    if (percent >= 90) {
      this.gaugeBarEl.classList.add('full');
    } else {
      this.gaugeBarEl.classList.remove('full');
    }
  }

  grantRandomItem() {
    const itemTypes = ['undo', 'hammer', 'shuffle'];
    const selected = itemTypes[Math.floor(Math.random() * itemTypes.length)];
    this.items[selected] = (this.items[selected] || 0) + 1;
    this.updateItemBadges();

    const itemNames = {
      undo: '↩️ 되돌리기',
      hammer: '🔨 망치',
      shuffle: '🔀 셔플'
    };

    this.showToast(`⚡ 에너지 완충! [${itemNames[selected]}] 획득!`);
  }

  showToast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 1800);
  }

  updateScoreUI() {
    this.scoreEl.textContent = this.score;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.bestEl.textContent = this.bestScore;
      localStorage.setItem(STORAGE_BEST_KEY, this.bestScore.toString());
    }
  }

  updateItemBadges() {
    this.undoBadge.textContent = this.items.undo;
    this.hammerBadge.textContent = this.items.hammer;
    this.shuffleBadge.textContent = this.items.shuffle;

    this.undoBtn.disabled = this.items.undo <= 0 || !this.history;
    this.hammerBtn.disabled = this.items.hammer <= 0;
    this.shuffleBtn.disabled = this.items.shuffle <= 0;
  }

  useUndo() {
    if (this.items.undo <= 0 || !this.history || this.isGameOver) return;
    this.items.undo--;

    this.grid = this.history.grid.map(row => [...row]);
    this.score = this.history.score;
    this.gauge = this.history.gauge;
    this.history = null; // 1회만 되돌리기 가능

    this.updateScoreUI();
    this.updateGaugeUI();
    this.updateItemBadges();
    this.renderTiles();
    this.showToast('↩️ 1턴 전 상태로 되돌렸습니다!');

    // 되돌린 보드도 막혀 있고 탈출 아이템이 없으면 게임오버
    if (this.checkGameOver()) {
      this.handleGameOver();
    }
  }

  toggleHammerMode() {
    if (this.items.hammer <= 0 || this.isGameOver) return;

    this.setHammerMode(!this.isHammerMode);
    if (this.isHammerMode) {
      this.showToast('🔨 파괴할 타일을 탭하세요!');
    }
  }

  // 망치 모드 상태와 화면 표시(버튼, 타일 강조)를 함께 갱신
  setHammerMode(active) {
    this.isHammerMode = active;
    this.hammerBtn.classList.toggle('active', active);
    this.tileContainerEl.classList.toggle('targeting-hammer', active);
  }

  applyHammer(r, c) {
    if (!this.isHammerMode || this.grid[r][c] === 0) return;

    this.saveHistory();
    this.items.hammer--;
    this.setHammerMode(false);

    const destroyedVal = this.grid[r][c];
    this.grid[r][c] = 0;

    this.renderTiles();
    this.updateItemBadges();
    this.showToast(`🔨 [${destroyedVal}] 타일을 파괴했습니다!`);
  }

  useShuffle() {
    if (this.items.shuffle <= 0 || this.isGameOver) return;

    const values = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (this.grid[r][c] !== 0) {
          values.push(this.grid[r][c]);
        }
      }
    }

    if (values.length <= 1) {
      this.showToast('⚠️ 섞을 타일이 부족합니다.');
      return;
    }

    this.saveHistory();
    this.items.shuffle--;

    // Fisher-Yates 셔플
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }

    let valIdx = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (this.grid[r][c] !== 0) {
          this.grid[r][c] = values[valIdx++];
        }
      }
    }

    this.renderTiles();
    this.updateItemBadges();
    this.showToast('🔀 타일 위치를 무작위로 섞었습니다!');

    // 마지막 셔플 후에도 막혀 있으면 게임오버 (되돌리기가 남아있으면 보류)
    if (this.items.undo <= 0 && this.checkGameOver()) {
      this.handleGameOver();
    }
  }

  checkGameOver() {
    // 1. 빈 칸이 있으면 게임 진행 가능
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (this.grid[r][c] === 0) return false;
      }
    }

    // 2. 인접한 타일 중 같은 숫자가 있으면 합치기 가능
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const val = this.grid[r][c];
        if (c < GRID_SIZE - 1 && val === this.grid[r][c + 1]) return false;
        if (r < GRID_SIZE - 1 && val === this.grid[r + 1][c]) return false;
      }
    }

    // 아이템이 남아있으면 게임오버 보류 (망치나 셔플로 탈출 가능)
    if (this.items.hammer > 0 || this.items.shuffle > 0) {
      return false;
    }

    return true;
  }

  handleGameOver() {
    this.isGameOver = true;
    const overlay = document.createElement('div');
    overlay.className = 'm2048-overlay';
    overlay.innerHTML = `
      <div class="m2048-overlay-title">GAME OVER 💥</div>
      <div class="m2048-overlay-desc">더 이상 합칠 수 있는 타일이 없습니다.<br>최종 점수: <strong>${this.score}점</strong></div>
      <button class="m2048-btn-restart" id="m2048-btn-retry">다시 시작하기</button>
    `;

    overlay.querySelector('#m2048-btn-retry').addEventListener('click', () => {
      this.startNewGame();
    });

    this.boardWrapperEl.appendChild(overlay);
  }
}
