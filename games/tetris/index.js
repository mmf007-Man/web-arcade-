export const meta = {
  id: 'tetris',
  title: '테트리스 (Tetris)',
  description: '블록을 회전시키고 가득 채워 줄을 지워보세요! 모바일 버튼 조작 완벽 지원',
  author: 'Arcade Contributor',
  category: '퍼즐 / 아케이드',
  icon: '🧱',
  thumbnailColor: 'linear-gradient(135deg, #a855f7 0%, #581c87 100%)',
  version: '2.0.0'
};

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 18;

// 캔버스 논리 크기와 내부 해상도 배율 (고해상도 화면·태블릿 확대에서도 또렷하게)
const BOARD_WIDTH = COLS * BLOCK_SIZE;   // 180
const BOARD_HEIGHT = ROWS * BLOCK_SIZE;  // 360
const NEXT_SIZE = 60;
const K = 4;

const SHAPES = [
  [],
  [[1, 1, 1, 1]],         // I (Cyan)
  [[1, 0, 0], [1, 1, 1]], // J (Blue)
  [[0, 0, 1], [1, 1, 1]], // L (Orange)
  [[1, 1], [1, 1]],       // O (Yellow)
  [[0, 1, 1], [1, 1, 0]], // S (Green)
  [[0, 1, 0], [1, 1, 1]], // T (Purple)
  [[1, 1, 0], [0, 1, 1]]  // Z (Red)
];

const COLORS = [
  'none',
  '#06b6d4',
  '#3b82f6',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#a855f7',
  '#ef4444'
];

export class Game {
  constructor() {
    this.container = null;
    this.canvas = null;
    this.ctx = null;
    this.nextCanvas = null;
    this.nextCtx = null;
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    this.score = 0;
    this.lines = 0;
    this.currentPiece = null;
    this.nextPiece = null;
    this.gameInterval = null;
    this.isGameOver = false;

    // 버튼 길게 누르기 (좌/우 연속 이동)
    this._holdTimer = null;
    this._holdInterval = null;

    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  loadStyle() {
    if (!document.getElementById('style-tetris')) {
      const link = document.createElement('link');
      link.id = 'style-tetris';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
  }

  mount(container) {
    this.loadStyle();
    this.container = container;
    this.initUI();
    this.resetGame();
  }

  unmount() {
    this.stopGame();
    this._clearHold();
    window.removeEventListener('keydown', this.handleKeyDown);
    if (this.container) {
      this.container.innerHTML = '';
    }
  }

  initUI() {
    this.container.innerHTML = `
      <div class="tetris-container">
        <!-- 상단 대시보드 -->
        <div class="tetris-dashboard">
          <div class="tetris-score-info">
            <span>점수: <span id="t-score">0</span></span>
            <span>줄: <span id="t-lines">0</span></span>
          </div>
          <div class="tetris-next-box">
            <span>NEXT</span>
            <canvas id="tetris-next-canvas" class="tetris-next-canvas" style="width: 62px; height: 62px;"></canvas>
          </div>
        </div>

        <!-- 게임 캔버스 (표시 크기는 테두리 포함) -->
        <canvas id="tetris-canvas" class="tetris-canvas" style="width: 184px; height: 364px;"></canvas>

        <!-- 모바일 컨트롤 버튼 패드 -->
        <div class="tetris-controls">
          <!-- 이동 버튼 행 -->
          <div class="tetris-controls-row">
            <button class="t-ctrl-btn move" id="t-btn-left" aria-label="Left">◀</button>
            <button class="t-ctrl-btn rotate" id="t-btn-rotate" aria-label="Rotate">↻</button>
            <button class="t-ctrl-btn move" id="t-btn-right" aria-label="Right">▶</button>
          </div>
          <!-- 하드드롭 + 재시작 행 -->
          <div class="tetris-controls-row">
            <button class="t-ctrl-btn drop" id="t-btn-drop" aria-label="Hard Drop">▼▼</button>
            <button class="t-ctrl-btn restart" id="t-btn-restart" aria-label="Restart">↺</button>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('#tetris-canvas');
    this.canvas.width = BOARD_WIDTH * K;
    this.canvas.height = BOARD_HEIGHT * K;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.setTransform(K, 0, 0, K, 0, 0);
    this.nextCanvas = this.container.querySelector('#tetris-next-canvas');
    this.nextCanvas.width = NEXT_SIZE * K;
    this.nextCanvas.height = NEXT_SIZE * K;
    this.nextCtx = this.nextCanvas.getContext('2d');
    this.nextCtx.setTransform(K, 0, 0, K, 0, 0);

    // 키보드
    window.addEventListener('keydown', this.handleKeyDown);

    // 버튼 바인딩
    this._bindBtn('t-btn-left', () => this.moveLeft(), true);
    this._bindBtn('t-btn-right', () => this.moveRight(), true);
    this._bindBtn('t-btn-rotate', () => this.rotate(), false);
    this._bindBtn('t-btn-drop', () => this.hardDrop(), false);

    this.container.querySelector('#t-btn-restart').addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.resetGame();
    }, { passive: false });
    this.container.querySelector('#t-btn-restart').addEventListener('mousedown', () => this.resetGame());
  }

  // 버튼에 tap + hold(연속 이동) 바인딩
  _bindBtn(id, action, holdable) {
    const btn = this.container.querySelector(`#${id}`);
    if (!btn) return;

    const start = (e) => {
      if (e.cancelable) e.preventDefault();
      if (this.isGameOver) return;
      action();
      if (holdable) {
        this._clearHold();
        // 400ms 후 연속 실행 시작 (80ms 간격)
        this._holdTimer = setTimeout(() => {
          this._holdInterval = setInterval(() => {
            if (!this.isGameOver) action();
          }, 80);
        }, 400);
      }
    };

    const stop = () => this._clearHold();

    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('mousedown', start);
    btn.addEventListener('touchend', stop, { passive: false });
    btn.addEventListener('mouseup', stop);
    btn.addEventListener('mouseleave', stop);
  }

  _clearHold() {
    if (this._holdTimer) { clearTimeout(this._holdTimer); this._holdTimer = null; }
    if (this._holdInterval) { clearInterval(this._holdInterval); this._holdInterval = null; }
  }

  handleKeyDown(e) {
    if (this.isGameOver) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); this.moveLeft(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); this.moveRight(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); this.moveDown(); }
    else if (e.key === 'ArrowUp' || e.key === 'z') { this.rotate(); }
    else if (e.key === ' ') { e.preventDefault(); this.hardDrop(); }
  }

  resetGame() {
    this.stopGame();
    this._clearHold();
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    this.score = 0;
    this.lines = 0;
    this.isGameOver = false;
    this.nextPiece = this.generateRandomPiece();
    this.updateScoreUI();
    this.spawnPiece();
    this.draw(); // 이전 화면이 남지 않도록 바로 그림
    this.gameInterval = setInterval(() => this.moveDown(), 500);
  }

  stopGame() {
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
  }

  generateRandomPiece() {
    const typeId = Math.floor(Math.random() * 7) + 1;
    const shape = SHAPES[typeId];
    return {
      typeId,
      shape,
      x: Math.floor((COLS - shape[0].length) / 2),
      y: 0
    };
  }

  spawnPiece() {
    this.currentPiece = this.nextPiece;
    this.nextPiece = this.generateRandomPiece();

    if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
      this.isGameOver = true;
      this.stopGame();
    }

    this.drawNextPiece();
  }

  _showGameOver() {
    // 캔버스 위에 게임오버 오버레이 렌더링
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(11, 15, 25, 0.82)';
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 22px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 - 16);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '14px "Outfit", sans-serif';
    ctx.fillText(`최종 점수: ${this.score}`, BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 12);

    ctx.fillStyle = '#a855f7';
    ctx.font = '12px "Outfit", sans-serif';
    ctx.fillText('↺ 버튼으로 다시 시작', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 36);
  }

  moveLeft() {
    if (!this.checkCollision(this.currentPiece.x - 1, this.currentPiece.y, this.currentPiece.shape)) {
      this.currentPiece.x--;
      this.draw();
    }
  }

  moveRight() {
    if (!this.checkCollision(this.currentPiece.x + 1, this.currentPiece.y, this.currentPiece.shape)) {
      this.currentPiece.x++;
      this.draw();
    }
  }

  moveDown() {
    if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
      this.currentPiece.y++;
      this.draw();
    } else {
      this.lockPiece();
      this.clearLines();
      this.spawnPiece();
      this.draw();
    }
  }

  hardDrop() {
    while (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
      this.currentPiece.y++;
    }
    this.lockPiece();
    this.clearLines();
    this.spawnPiece();
    this.draw();
  }

  rotate() {
    const rotated = this.currentPiece.shape[0].map((_, i) =>
      this.currentPiece.shape.map(row => row[i]).reverse()
    );
    if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
      this.currentPiece.shape = rotated;
      this.draw();
    }
  }

  checkCollision(x, y, shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const newX = x + c;
          const newY = y + r;
          if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
          if (newY >= 0 && this.board[newY][newX] !== 0) return true;
        }
      }
    }
    return false;
  }

  getGhostY() {
    if (!this.currentPiece) return 0;
    let ghostY = this.currentPiece.y;
    while (!this.checkCollision(this.currentPiece.x, ghostY + 1, this.currentPiece.shape)) {
      ghostY++;
    }
    return ghostY;
  }

  lockPiece() {
    const { x, y, shape, typeId } = this.currentPiece;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          if (y + r >= 0) {
            this.board[y + r][x + c] = typeId;
          }
        }
      }
    }
  }

  clearLines() {
    let linesCleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.board[r].every(cell => cell !== 0)) {
        this.board.splice(r, 1);
        this.board.unshift(Array(COLS).fill(0));
        linesCleared++;
        r++;
      }
    }

    if (linesCleared > 0) {
      const scoreMap = [0, 100, 300, 500, 800];
      this.score += scoreMap[linesCleared] || linesCleared * 200;
      this.lines += linesCleared;
      this.updateScoreUI();
    }
  }

  updateScoreUI() {
    const scoreEl = this.container.querySelector('#t-score');
    const linesEl = this.container.querySelector('#t-lines');
    if (scoreEl) scoreEl.textContent = this.score;
    if (linesEl) linesEl.textContent = this.lines;
  }

  drawNextPiece() {
    if (!this.nextPiece || !this.nextCtx) return;
    this.nextCtx.fillStyle = '#0f172a';
    this.nextCtx.fillRect(0, 0, NEXT_SIZE, NEXT_SIZE);

    const shape = this.nextPiece.shape;
    const color = COLORS[this.nextPiece.typeId];
    const size = 12;
    const offsetX = (NEXT_SIZE - shape[0].length * size) / 2;
    const offsetY = (NEXT_SIZE - shape.length * size) / 2;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          this.nextCtx.fillStyle = color;
          this.nextCtx.fillRect(offsetX + c * size, offsetY + r * size, size - 1, size - 1);
        }
      }
    }
  }

  draw() {
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    // 격자: 반 픽셀 위치에 한 번씩만 그려 또렷하고 은은하게
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    for (let c = 1; c < COLS; c++) {
      this.ctx.moveTo(c * BLOCK_SIZE + 0.5, 0);
      this.ctx.lineTo(c * BLOCK_SIZE + 0.5, BOARD_HEIGHT);
    }
    for (let r = 1; r < ROWS; r++) {
      this.ctx.moveTo(0, r * BLOCK_SIZE + 0.5);
      this.ctx.lineTo(BOARD_WIDTH, r * BLOCK_SIZE + 0.5);
    }
    this.ctx.stroke();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.board[r][c] !== 0) {
          this.drawBlock(c, r, COLORS[this.board[r][c]], 1.0);
        }
      }
    }

    if (this.currentPiece) {
      const ghostY = this.getGhostY();
      const { x, shape, typeId } = this.currentPiece;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) {
            this.drawGhostBlock(x + c, ghostY + r, COLORS[typeId]);
          }
        }
      }
    }

    if (this.currentPiece) {
      const { x, y, shape, typeId } = this.currentPiece;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) {
            this.drawBlock(x + c, y + r, COLORS[typeId], 1.0);
          }
        }
      }
    }

    // 보드를 다시 그려도 안내가 덮이지 않도록 항상 마지막에 표시
    if (this.isGameOver) {
      this._showGameOver();
    }
  }

  drawGhostBlock(x, y, color) {
    this.ctx.save();
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    this.ctx.fillRect(x * BLOCK_SIZE + 1, y * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1.5;
    // 선 두께의 절반만큼 안으로 들여 선의 바깥 가장자리를 블록 경계에 맞춤
    this.ctx.strokeRect(x * BLOCK_SIZE + 1.75, y * BLOCK_SIZE + 1.75, BLOCK_SIZE - 3.5, BLOCK_SIZE - 3.5);
    this.ctx.restore();
  }

  drawBlock(x, y, color, alpha = 1.0) {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * BLOCK_SIZE + 1, y * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x * BLOCK_SIZE + 1.5, y * BLOCK_SIZE + 1.5, BLOCK_SIZE - 3, BLOCK_SIZE - 3);
    this.ctx.restore();
  }
}
