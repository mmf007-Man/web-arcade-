// 벽돌깨기 물리, 충돌, 파워업 및 진행 상태를 관리하는 순수 로직 모듈

import { BRICK_TYPES, TOTAL_STAGES, createStageBricks, getStageInfo } from './stages.js';

export const WORLD_W = 400;
export const WORLD_H = 600;

export const PADDLE_BASE_W = 84;
export const PADDLE_WIDE_W = 124;
export const PADDLE_H = 14;
export const PADDLE_Y = 548;
export const PADDLE_SPEED = 420;

export const BALL_RADIUS = 7;
export const BALL_BASE_SPEED = 340;
export const BALL_MAX_SPEED = 560;

export const ITEM_SIZE = 24;
export const ITEM_FALL_SPEED = 145;

export const MAX_LIVES = 5;
export const START_LIVES = 3;

export const DIFFICULTY_IDS = {
  EASY: 'easy',
  NORMAL: 'normal',
  HARD: 'hard',
};

export const DIFFICULTY_CONFIGS = {
  easy: {
    id: 'easy',
    label: '쉬움',
    description: '넓은 패들 · 느린 공 · 목숨 4개',
    speedScale: 0.82,
    paddleScale: 1.22,
    startLives: 4,
    itemDropChance: 0.3,
    scoreMultiplier: 0.8,
    extraStrongHp: 0,
  },
  normal: {
    id: 'normal',
    label: '보통',
    description: '표준 속도 · 목숨 3개 · 균형 잡힌 도전',
    speedScale: 1.0,
    paddleScale: 1.0,
    startLives: 3,
    itemDropChance: 0.22,
    scoreMultiplier: 1.0,
    extraStrongHp: 0,
  },
  hard: {
    id: 'hard',
    label: '어려움',
    description: '빠른 공 · 좁은 패들 · 목숨 2개 · 점수 1.5배',
    speedScale: 1.18,
    paddleScale: 0.84,
    startLives: 2,
    itemDropChance: 0.16,
    scoreMultiplier: 1.5,
    extraStrongHp: 1,
  },
};

export const ITEM_TYPES = {
  WIDE: 'wide',
  MULTI: 'multi',
  FIRE: 'fire',
  SLOW: 'slow',
  LIFE: 'life',
};

export const EFFECT_DURATIONS = {
  wide: 12,
  fire: 8,
  slow: 8,
};

// 내부 물리 및 밸런스 조절 상수
const MAX_DT = 0.05;
const SUBSTEPS = 4;
const MAX_BOUNCE_ANGLE = (62 * Math.PI) / 180;
const LAUNCH_MIN_ANGLE = (8 * Math.PI) / 180;
const LAUNCH_MAX_ANGLE = (22 * Math.PI) / 180;
const MIN_VY_RATIO = 0.22;
const SLOW_SPEED_FACTOR = 0.72;
const STAGE_SPEED_STEP = 18;
const HIT_SPEED_STEP = 3;
const TRAIL_MAX_LENGTH = 8;
const HIT_FLASH_DECAY = 4.5;
const EXPLOSION_RADIUS = 64;
const MAX_BALLS = 8;
const MULTI_BALL_SPREAD = (24 * Math.PI) / 180;
const STAGE_CLEAR_BASE_BONUS = 500;
const STAGE_CLEAR_STAGE_BONUS = 200;
const STAGE_CLEAR_LIFE_BONUS = 100;
const COMBO_SCORE_STEP = 0.15;

// 벽돌 종류별 아이템 드롭 확률
const ITEM_DROP_CHANCES = {
  [BRICK_TYPES.NORMAL]: 0.18,
  [BRICK_TYPES.STRONG]: 0.3,
  [BRICK_TYPES.EXPLOSIVE]: 0.25,
  [BRICK_TYPES.STEEL]: 0.35,
};

// 파워업 아이템 가중치 테이블
const ITEM_WEIGHTS = [
  { type: ITEM_TYPES.WIDE, weight: 28 },
  { type: ITEM_TYPES.MULTI, weight: 26 },
  { type: ITEM_TYPES.FIRE, weight: 20 },
  { type: ITEM_TYPES.SLOW, weight: 18 },
  { type: ITEM_TYPES.LIFE, weight: 8 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// 원과 축 정렬 사각형(AABB)의 충돌 및 최소 침투 벡터 계산
function checkCircleRectCollision(cx, cy, radius, rx, ry, rw, rh) {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq > radius * radius) {
    return null;
  }

  // 원 중심이 사각형 내부에 들어온 경우: 가장 가까운 변으로 탈출
  if (distSq === 0) {
    const leftDist = cx - rx;
    const rightDist = rx + rw - cx;
    const topDist = cy - ry;
    const bottomDist = ry + rh - cy;
    const minDist = Math.min(leftDist, rightDist, topDist, bottomDist);

    if (minDist === leftDist) {
      return { axis: 'x', nx: -1, ny: 0, overlap: leftDist + radius };
    }
    if (minDist === rightDist) {
      return { axis: 'x', nx: 1, ny: 0, overlap: rightDist + radius };
    }
    if (minDist === topDist) {
      return { axis: 'y', nx: 0, ny: -1, overlap: topDist + radius };
    }
    return { axis: 'y', nx: 0, ny: 1, overlap: bottomDist + radius };
  }

  const dist = Math.sqrt(distSq);
  const overlap = radius - dist;

  // 침투 방향이 더 지배적인 축을 기준으로 반사축 결정
  if (Math.abs(dx) > Math.abs(dy)) {
    return { axis: 'x', nx: dx > 0 ? 1 : -1, ny: 0, overlap };
  }
  return { axis: 'y', nx: 0, ny: dy > 0 ? 1 : -1, overlap };
}

export class BrickBreakerWorld {
  constructor(difficulty = DIFFICULTY_IDS.NORMAL) {
    this._nextBallId = 1;
    this._nextItemId = 1;
    this.totalStages = TOTAL_STAGES;
    this._applyDifficulty(difficulty);
    this.resetGame();
  }

  // 난이도 설정 적용 (유효하지 않으면 보통 난이도로 폴백)
  _applyDifficulty(difficulty) {
    const config = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS[DIFFICULTY_IDS.NORMAL];
    this.difficulty = config.id;
    this.difficultyConfig = config;
  }

  // 난이도를 변경하고 새 게임으로 초기화
  setDifficulty(difficulty) {
    this._applyDifficulty(difficulty);
    this.resetGame();
  }

  // 스테이지 1부터 새 게임 초기화
  resetGame() {
    this.stage = 1;
    this.score = 0;
    this.lives = this.difficultyConfig.startLives;
    this.combo = 0;
    this.maxCombo = 0;
    this._setupStage(this.stage);
  }

  // 다음 스테이지 로드 (효과 초기화, 공 1개 패들 위 대기)
  nextStage() {
    this.stage += 1;
    this._setupStage(this.stage);
  }

  // 대기 중인 공들을 위쪽 약간의 각도로 발사
  launchBalls() {
    if (this.phase === 'stage_clear' || this.phase === 'game_over') {
      return;
    }

    let launched = false;
    for (const ball of this.balls) {
      if (!ball.stuck) {
        continue;
      }

      const sign = Math.random() < 0.5 ? -1 : 1;
      const angle =
        sign * (LAUNCH_MIN_ANGLE + Math.random() * (LAUNCH_MAX_ANGLE - LAUNCH_MIN_ANGLE));
      const effSpeed = this._getEffectiveSpeed(ball.speed);

      ball.vx = Math.sin(angle) * effSpeed;
      ball.vy = -Math.cos(angle) * effSpeed;
      ball.stuck = false;
      launched = true;
    }

    if (launched && this.phase === 'ready') {
      this.phase = 'playing';
    }
  }

  // 포인터/터치 입력으로 패들 중심 X를 이동 (paddle.x는 좌측 X 좌표)
  setPaddleCenter(targetX) {
    if (this.phase === 'game_over' || this.phase === 'stage_clear') {
      return;
    }

    const nextX = clamp(targetX - this.paddle.width / 2, 0, WORLD_W - this.paddle.width);
    this.paddle.x = nextX;
    this._syncStuckBalls();
  }

  // 키보드 입력으로 패들 이동 (dir: -1, 0, 1)
  movePaddle(dir, dt) {
    if (!dir || this.phase === 'game_over' || this.phase === 'stage_clear') {
      return;
    }

    const safeDt = clamp(dt, 0, MAX_DT);
    const currentCenter = this.paddle.x + this.paddle.width / 2;
    this.setPaddleCenter(currentCenter + dir * PADDLE_SPEED * safeDt);
  }

  // 프레임 물리 갱신 후 발생한 이벤트 배열 반환
  step(dt) {
    const safeDt = clamp(dt, 0, MAX_DT);
    const events = [];

    this._decayBrickFlash(safeDt);

    if (this.phase !== 'playing') {
      return events;
    }

    this._updateEffects(safeDt);

    const subDt = safeDt / SUBSTEPS;
    for (let stepIdx = 0; stepIdx < SUBSTEPS; stepIdx += 1) {
      this._stepBalls(subDt, events);

      // 서브스텝 도중 모든 파괴 가능 벽돌이 제거되면 즉시 클리어 처리
      if (this._checkStageClear(events)) {
        return events;
      }
    }

    this._updateBallTrails();
    this._removeFallenBalls();
    this._updateItems(safeDt, events);

    // 모든 공이 바닥으로 떨어진 경우 목숨 처리
    if (this.balls.length === 0) {
      this._handleAllBallsLost(events);
    }

    return events;
  }

  // 스테이지 공통 초기화
  _setupStage(stageNumber) {
    const stageInfo = getStageInfo(stageNumber);
    const paddleWidth = this._getPaddleBaseWidth();

    this.phase = 'ready';
    this.stageName = stageInfo.name;
    this.combo = 0;
    this.effects = { wide: 0, fire: 0, slow: 0 };

    // paddle.x는 패들의 좌측 X 좌표, paddle.y는 상단 Y 좌표
    this.paddle = {
      x: (WORLD_W - paddleWidth) / 2,
      y: PADDLE_Y,
      width: paddleWidth,
      height: PADDLE_H,
    };

    this.bricks = createStageBricks(stageNumber, WORLD_W, {
      extraStrongHp: this.difficultyConfig.extraStrongHp,
    });
    this.items = [];
    this.balls = [this._createStuckBall()];
  }

  // 난이도가 적용된 기본 패들 너비
  _getPaddleBaseWidth() {
    return Math.round(PADDLE_BASE_W * this.difficultyConfig.paddleScale);
  }

  // 난이도가 적용된 확장 패들 너비
  _getPaddleWideWidth() {
    return Math.round(PADDLE_WIDE_W * this.difficultyConfig.paddleScale);
  }

  // 난이도가 적용된 공의 최대 속도 상한
  _getMaxBallSpeed() {
    return Math.round(BALL_MAX_SPEED * this.difficultyConfig.speedScale);
  }

  // 현재 스테이지와 난이도 기준 공의 기본 속도
  _getStageBaseSpeed() {
    const maxSpeed = this._getMaxBallSpeed();
    const baseSpeed =
      (BALL_BASE_SPEED + (this.stage - 1) * STAGE_SPEED_STEP) * this.difficultyConfig.speedScale;
    return Math.min(baseSpeed, maxSpeed - 60);
  }

  // slow 효과가 적용된 실제 이동 속도
  _getEffectiveSpeed(baseSpeed) {
    return this.effects.slow > 0 ? baseSpeed * SLOW_SPEED_FACTOR : baseSpeed;
  }

  // 패들 중앙 위에 붙어 대기하는 공 생성
  _createStuckBall() {
    return {
      id: this._nextBallId++,
      x: this.paddle.x + this.paddle.width / 2,
      y: this.paddle.y - BALL_RADIUS - 1,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      speed: this._getStageBaseSpeed(),
      stuck: true,
      trail: [],
    };
  }

  // 패들에 붙어 있는 공의 좌표를 패들 중앙 위로 동기화
  _syncStuckBalls() {
    const paddleCenterX = this.paddle.x + this.paddle.width / 2;
    for (const ball of this.balls) {
      if (ball.stuck) {
        ball.x = paddleCenterX;
        ball.y = this.paddle.y - ball.radius - 1;
      }
    }
  }

  // 벽돌 피격 플래시 감쇠
  _decayBrickFlash(dt) {
    for (const brick of this.bricks) {
      if (brick.hitFlash > 0) {
        brick.hitFlash = Math.max(0, brick.hitFlash - HIT_FLASH_DECAY * dt);
      }
    }
  }

  // 파워업 효과 타이머 갱신 및 만료 복원
  _updateEffects(dt) {
    if (this.effects.wide > 0) {
      this.effects.wide = Math.max(0, this.effects.wide - dt);
      if (this.effects.wide === 0) {
        this._setPaddleWidth(this._getPaddleBaseWidth());
      }
    }

    if (this.effects.fire > 0) {
      this.effects.fire = Math.max(0, this.effects.fire - dt);
    }

    if (this.effects.slow > 0) {
      this.effects.slow = Math.max(0, this.effects.slow - dt);
      if (this.effects.slow === 0) {
        this._refreshAllBallSpeeds();
      }
    }
  }

  // 패들 중심을 유지하면서 너비 변경
  _setPaddleWidth(newWidth) {
    const center = this.paddle.x + this.paddle.width / 2;
    this.paddle.width = newWidth;
    this.paddle.x = clamp(center - newWidth / 2, 0, WORLD_W - newWidth);
    this._syncStuckBalls();
  }

  // 모든 활성 공의 속도 크기를 현재 효과 상태에 맞게 재정규화
  _refreshAllBallSpeeds() {
    for (const ball of this.balls) {
      if (ball.stuck) {
        continue;
      }
      this._normalizeBallVelocity(ball);
    }
  }

  // 공의 속도 벡터 크기를 목표 속도로 맞추고 수평 무한 반사 방지
  _normalizeBallVelocity(ball) {
    const effSpeed = this._getEffectiveSpeed(ball.speed);
    const mag = Math.hypot(ball.vx, ball.vy);

    if (mag === 0) {
      ball.vx = 0;
      ball.vy = -effSpeed;
      return;
    }

    let nx = ball.vx / mag;
    let ny = ball.vy / mag;

    if (Math.abs(ny) < MIN_VY_RATIO) {
      const signY = ny >= 0 ? 1 : -1;
      const signX = nx >= 0 ? 1 : -1;
      ny = signY * MIN_VY_RATIO;
      nx = signX * Math.sqrt(1 - ny * ny);
    }

    ball.vx = nx * effSpeed;
    ball.vy = ny * effSpeed;
  }

  // 서브스텝 단위 공 이동 및 충돌 처리
  _stepBalls(subDt, events) {
    for (const ball of this.balls) {
      if (ball.stuck) {
        continue;
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      this._resolveWallCollision(ball, events);
      this._resolvePaddleCollision(ball, events);
      this._resolveBrickCollisions(ball, events);
    }
  }

  // 좌/우/상단 벽 충돌 처리
  _resolveWallCollision(ball, events) {
    if (ball.x - ball.radius < 0) {
      ball.x = ball.radius;
      ball.vx = Math.abs(ball.vx);
      events.push({ type: 'wall_hit', x: 0, y: ball.y });
    } else if (ball.x + ball.radius > WORLD_W) {
      ball.x = WORLD_W - ball.radius;
      ball.vx = -Math.abs(ball.vx);
      events.push({ type: 'wall_hit', x: WORLD_W, y: ball.y });
    }

    if (ball.y - ball.radius < 0) {
      ball.y = ball.radius;
      ball.vy = Math.abs(ball.vy);
      events.push({ type: 'wall_hit', x: ball.x, y: 0 });
    }
  }

  // 패들 충돌 처리 (상대 위치에 따른 반사각 계산 및 콤보 리셋)
  _resolvePaddleCollision(ball, events) {
    if (ball.vy <= 0) {
      return;
    }

    const hit = checkCircleRectCollision(
      ball.x,
      ball.y,
      ball.radius,
      this.paddle.x,
      this.paddle.y,
      this.paddle.width,
      this.paddle.height,
    );

    if (!hit) {
      return;
    }

    const paddleCenter = this.paddle.x + this.paddle.width / 2;
    const relativeOffset = clamp((ball.x - paddleCenter) / (this.paddle.width / 2), -1, 1);
    const bounceAngle = relativeOffset * MAX_BOUNCE_ANGLE;

    ball.speed = Math.min(ball.speed + HIT_SPEED_STEP, this._getMaxBallSpeed());
    const effSpeed = this._getEffectiveSpeed(ball.speed);

    ball.vx = Math.sin(bounceAngle) * effSpeed;
    ball.vy = -Math.cos(bounceAngle) * effSpeed;
    ball.y = this.paddle.y - ball.radius - 0.5;

    this.combo = 0;
    events.push({ type: 'paddle_hit', x: ball.x, y: this.paddle.y });
  }

  // 벽돌 충돌 처리 (파이어볼 관통 및 일반 반사 분기)
  _resolveBrickCollisions(ball, events) {
    const isFire = this.effects.fire > 0;
    let closestBrick = null;
    let closestHit = null;

    for (let i = 0; i < this.bricks.length; i += 1) {
      const brick = this.bricks[i];
      if (brick._destroyed) {
        continue;
      }

      const hit = checkCircleRectCollision(
        ball.x,
        ball.y,
        ball.radius,
        brick.x,
        brick.y,
        brick.width,
        brick.height,
      );

      if (!hit) {
        continue;
      }

      // 파이어볼은 반사 없이 닿는 모든 벽돌(강철 포함)을 관통 파괴
      if (isFire) {
        this._destroyBrick(brick, events);
        continue;
      }

      if (!closestHit || hit.overlap > closestHit.overlap) {
        closestHit = hit;
        closestBrick = brick;
      }
    }

    if (!isFire && closestBrick && closestHit) {
      // 최소 침투 축으로 위치 보정 및 반사
      if (closestHit.axis === 'x') {
        ball.x += closestHit.nx * (closestHit.overlap + 0.1);
        ball.vx = Math.abs(ball.vx) * closestHit.nx;
      } else {
        ball.y += closestHit.ny * (closestHit.overlap + 0.1);
        ball.vy = Math.abs(ball.vy) * closestHit.ny;
      }

      ball.speed = Math.min(ball.speed + HIT_SPEED_STEP * 0.5, this._getMaxBallSpeed());
      this._normalizeBallVelocity(ball);

      this._damageBrick(closestBrick, 1, events);
    }

    // 파괴 표시된 벽돌 정리
    if (this.bricks.some((brick) => brick._destroyed)) {
      this.bricks = this.bricks.filter((brick) => !brick._destroyed);
    }
  }

  // 벽돌에 피해 적용
  _damageBrick(brick, damage, events) {
    if (brick._destroyed) {
      return;
    }

    const cx = brick.x + brick.width / 2;
    const cy = brick.y + brick.height / 2;

    if (brick.type === BRICK_TYPES.STEEL) {
      brick.hitFlash = 1;
      events.push({ type: 'brick_hit', x: cx, y: cy, color: brick.color });
      return;
    }

    brick.hp -= damage;
    if (brick.hp <= 0) {
      this._destroyBrick(brick, events);
    } else {
      brick.hitFlash = 1;
      events.push({ type: 'brick_hit', x: cx, y: cy, color: brick.color });
    }
  }

  // 벽돌 파괴, 점수/콤보 계산, 아이템 스폰 및 폭발 연쇄 처리
  _destroyBrick(brick, events) {
    if (brick._destroyed) {
      return;
    }

    brick._destroyed = true;
    this.combo += 1;
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }

    const multiplier = 1 + (this.combo - 1) * COMBO_SCORE_STEP;
    const baseScore = brick.score * multiplier;
    const earnedScore = Math.round(baseScore * this.difficultyConfig.scoreMultiplier);
    this.score += earnedScore;

    const cx = brick.x + brick.width / 2;
    const cy = brick.y + brick.height / 2;

    events.push({
      type: 'brick_break',
      x: cx,
      y: cy,
      color: brick.color,
      score: earnedScore,
      combo: this.combo,
      brickType: brick.type,
    });

    this._maybeSpawnItem(cx, cy, brick.type, events);

    // 폭발 벽돌인 경우 주변 3x3 인접 벽돌에 연쇄 피해
    if (brick.type === BRICK_TYPES.EXPLOSIVE) {
      events.push({ type: 'explosion', x: cx, y: cy, radius: EXPLOSION_RADIUS });
      this._triggerExplosion(brick, events);
    }
  }

  // 주변 3x3(row/col ±1) 벽돌에 폭발 피해 적용 (강철 벽돌은 피해 제외)
  _triggerExplosion(sourceBrick, events) {
    for (const target of this.bricks) {
      if (target._destroyed || target.id === sourceBrick.id) {
        continue;
      }

      const rowDiff = Math.abs(target.row - sourceBrick.row);
      const colDiff = Math.abs(target.col - sourceBrick.col);
      if (rowDiff <= 1 && colDiff <= 1) {
        this._damageBrick(target, 2, events);
      }
    }
  }

  // 확률적으로 파워업 아이템 생성
  _maybeSpawnItem(x, y, brickType, events) {
    const normalDrop = DIFFICULTY_CONFIGS[DIFFICULTY_IDS.NORMAL].itemDropChance;
    const baseChance = ITEM_DROP_CHANCES[brickType] ?? normalDrop;
    const chance = clamp(
      baseChance * (this.difficultyConfig.itemDropChance / normalDrop),
      0,
      1,
    );
    if (Math.random() > chance) {
      return;
    }

    const itemType = this._pickRandomItemType();
    this.items.push({
      id: this._nextItemId++,
      x,
      y,
      size: ITEM_SIZE,
      type: itemType,
    });

    events.push({ type: 'item_spawn', x, y, itemType });
  }

  // 가중치 기반 아이템 종류 추첨 (최대 목숨일 때는 LIFE 제외)
  _pickRandomItemType() {
    const candidates =
      this.lives >= MAX_LIVES
        ? ITEM_WEIGHTS.filter((entry) => entry.type !== ITEM_TYPES.LIFE)
        : ITEM_WEIGHTS;

    const totalWeight = candidates.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = Math.random() * totalWeight;

    for (const entry of candidates) {
      roll -= entry.weight;
      if (roll <= 0) {
        return entry.type;
      }
    }

    return candidates[0].type;
  }

  // 낙하 중인 아이템 이동 및 패들 획득 판정
  _updateItems(dt, events) {
    const remaining = [];
    const halfSize = ITEM_SIZE / 2;

    for (const item of this.items) {
      item.y += ITEM_FALL_SPEED * dt;

      const hitPaddle =
        item.x + halfSize >= this.paddle.x &&
        item.x - halfSize <= this.paddle.x + this.paddle.width &&
        item.y + halfSize >= this.paddle.y &&
        item.y - halfSize <= this.paddle.y + this.paddle.height;

      if (hitPaddle) {
        this._applyItem(item, events);
        continue;
      }

      if (item.y - halfSize <= WORLD_H) {
        remaining.push(item);
      }
    }

    this.items = remaining;
  }

  // 파워업 아이템 효과 적용
  _applyItem(item, events) {
    events.push({ type: 'item_collect', x: item.x, y: item.y, itemType: item.type });

    switch (item.type) {
      case ITEM_TYPES.WIDE:
        this.effects.wide = EFFECT_DURATIONS.wide;
        this._setPaddleWidth(this._getPaddleWideWidth());
        break;
      case ITEM_TYPES.FIRE:
        this.effects.fire = EFFECT_DURATIONS.fire;
        break;
      case ITEM_TYPES.SLOW:
        this.effects.slow = EFFECT_DURATIONS.slow;
        this._refreshAllBallSpeeds();
        break;
      case ITEM_TYPES.LIFE:
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        break;
      case ITEM_TYPES.MULTI:
        this._spawnMultiBalls();
        break;
      default:
        break;
    }
  }

  // 현재 활성 공을 기준으로 멀티볼 2개 추가 생성
  _spawnMultiBalls() {
    const source = this.balls.find((ball) => !ball.stuck) || this.balls[0];
    if (!source) {
      return;
    }

    const baseAngle = Math.atan2(source.vx, -source.vy);
    const effSpeed = this._getEffectiveSpeed(source.speed);
    const offsets = [-MULTI_BALL_SPREAD, MULTI_BALL_SPREAD];

    for (const offset of offsets) {
      if (this.balls.length >= MAX_BALLS) {
        break;
      }

      const angle = baseAngle + offset;
      const newBall = {
        id: this._nextBallId++,
        x: source.x,
        y: source.y,
        vx: Math.sin(angle) * effSpeed,
        vy: -Math.cos(angle) * effSpeed,
        radius: BALL_RADIUS,
        speed: source.speed,
        stuck: false,
        trail: [],
      };

      this._normalizeBallVelocity(newBall);
      this.balls.push(newBall);
    }
  }

  // 각 공의 잔상 좌표 갱신
  _updateBallTrails() {
    for (const ball of this.balls) {
      if (ball.stuck) {
        continue;
      }

      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > TRAIL_MAX_LENGTH) {
        ball.trail.shift();
      }
    }
  }

  // 화면 하단 밖으로 떨어진 공 제거
  _removeFallenBalls() {
    this.balls = this.balls.filter((ball) => ball.y - ball.radius <= WORLD_H);
  }

  // 파괴 가능한 벽돌이 모두 사라졌는지 검사하고 스테이지 클리어 처리
  _checkStageClear(events) {
    const hasBreakable = this.bricks.some(
      (brick) => !brick._destroyed && brick.type !== BRICK_TYPES.STEEL,
    );

    if (hasBreakable) {
      return false;
    }

    const baseBonus =
      STAGE_CLEAR_BASE_BONUS +
      this.stage * STAGE_CLEAR_STAGE_BONUS +
      this.lives * STAGE_CLEAR_LIFE_BONUS;
    const bonus = Math.round(baseBonus * this.difficultyConfig.scoreMultiplier);

    this.score += bonus;
    this.phase = 'stage_clear';
    events.push({ type: 'stage_clear', stage: this.stage, bonus });
    return true;
  }

  // 모든 공을 잃었을 때 목숨 감소 및 게임 오버/재시작 대기 처리
  _handleAllBallsLost(events) {
    this.lives = Math.max(0, this.lives - 1);
    this.combo = 0;
    events.push({ type: 'life_lost', lives: this.lives });

    if (this.lives <= 0) {
      this.phase = 'game_over';
      events.push({ type: 'game_over', score: this.score, stage: this.stage });
      return;
    }

    // 목숨이 남아있으면 효과를 초기화하고 공 1개를 패들 위에 다시 배치
    this.effects = { wide: 0, fire: 0, slow: 0 };
    this._setPaddleWidth(this._getPaddleBaseWidth());
    this.items = [];
    this.balls = [this._createStuckBall()];
    this.phase = 'ready';
  }
}
