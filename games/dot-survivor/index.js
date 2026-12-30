/**
 * 🗡️ dot-survivor/index.js
 *
 * 도트 서바이벌 (시험판) - 화면, 조작, 진행 담당
 * 규칙은 logic/world.js, 층별 도트는 logic/models.js, 그림 준비와 그리기는 utils/가 맡는다.
 *
 * 이 시험판으로 처음 확인하려던 것은 두 가지다.
 *   1. 2D 도트 층을 쌓아 만든 3D 느낌이 매력적인가
 *   2. 적 200마리가 나와도 휴대폰에서 부드러운가 → 오른쪽 위 '성능' 버튼
 * 여기에 컨트롤 재미를 보려고 시련의 원(logic/trials.js)을, 강해지는 재미를 보려고 별 조각과
 * 레벨업 카드(logic/growth.js), 공격 4종(logic/weapons.js), 방어 4종(logic/defense.js), 보조 2종을 더했다.
 * 보고 비켜야 하는 적으로 그림자 박쥐(logic/bats.js)가 45초부터 오고, 최고 기록은 utils/storage.js가 남긴다.
 * 다섯 웨이브마다 슬라임 대왕(logic/king.js)과 고대 탑의 거인(logic/golem.js)이 번갈아 나타나고, 쓰러뜨리면
 * 보물 상자(logic/chests.js)를 남긴다. 8레벨 무기가 짝이 되는 방어를 만나면 상자에서 진화한다(logic/evolutions.js).
 * 30초마다 웨이브가 바뀌고(logic/waves.js), 용사는 10분에 40레벨로 완성되는 것을 기준으로 큰다.
 */

import { World, TICK, LOAD_LEVELS } from './logic/world.js';
import { SpriteSheet } from './utils/sprites.js';
import { Renderer } from './utils/renderer.js';
import { Shards } from './utils/effects.js';
import { TrialView } from './utils/trial-view.js';
import { LevelUpView } from './utils/level-up-view.js';
import { EvolutionView } from './utils/evolution-view.js';
import { BatWarningView } from './utils/bat-warning-view.js';
import { BossView, BAR_SPACE } from './utils/boss-view.js';
import { NoticeView } from './utils/notice-view.js';
import { EventPlayer } from './utils/event-player.js';
import { HudView, HUD_HTML, formatTime } from './utils/hud-view.js';
import { loadBest, saveBest } from './utils/storage.js';

export const meta = {
  id: 'dot-survivor',
  title: '도트 서바이벌 (Dot Survivor)',
  description: '도트를 층층이 쌓아 만든 입체 세상에서 별 조각을 모아 레벨을 올리고, 무기를 진화시켜, 몰려오는 슬라임과 그림자 박쥐, 슬라임 대왕과 고대 탑의 거인을 버티며 몇 번째 웨이브까지 가는지 겨뤄 보세요! (시험판)',
  author: 'Antigravity Team',
  category: '액션 / 서바이벌',
  icon: '🗡️',
  thumbnailColor: 'linear-gradient(135deg, #1e3a5f 0%, #2f7d6b 55%, #f6b23e 100%)',
  version: '0.6.0',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const MAX_FRAME_TIME = 0.1;       // 이보다 오래 멈췄다 돌아오면 그 시간은 버린다(초)
const RESTART_GUARD_MS = 600;     // 쓰러진 직후 실수로 다시 시작하는 것을 막는 시간
const HINT_FADE_DELAY = 7;        // 조작 안내가 저절로 사라지는 시간(초)

// 가상 조이스틱 (CSS px). style.css의 .ds-stick 크기와 맞춰져 있다
const STICK_RADIUS = 46;
const STICK_DEAD_ZONE = 6;
const STICK_FULL = 30;            // 이만큼 끌면 최고 속도

const HURT_FADE = 2.6;            // 화면 가장자리의 붉은빛이 사라지는 빠르기(1/초)

const LOW_HEIGHT = 520;           // 화면이 이보다 낮으면 카드 화면을 촘촘하게 놓는다(CSS px)
const NARROW_WIDTH = 350;         // 화면이 이보다 좁으면 위쪽 표시의 여백을 줄인다(CSS px)
const PERF_INTERVAL_MS = 500;     // 성능 표시를 고치는 간격

const MOVE_KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0]
};

const SAFE_TOP = 69;              // 위쪽 상태 표시 바로 아래(CSS px)

const STATE_PLAYING = 'playing';
const STATE_PAUSED = 'paused';
const STATE_LEVEL_UP = 'level-up';
const STATE_EVOLVE = 'evolve';
const STATE_OVER = 'over';

export class Game {
  constructor() {
    this.container = null;
    this.alive = false;
    this.tick = this.tick.bind(this);
    this.layout = this.layout.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
    this.recordRun = this.recordRun.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerEnd = this.handlePointerEnd.bind(this);
  }

  /* ────────────── 시작과 정리 ────────────── */

  loadStyle() {
    if (document.getElementById('style-dot-survivor')) return;
    const link = document.createElement('link');
    link.id = 'style-dot-survivor';
    link.rel = 'stylesheet';
    link.href = new URL('./style.css', import.meta.url).href;
    document.head.appendChild(link);
  }

  mount(container) {
    this.loadStyle();
    this.container = container;
    this.alive = true;
    this.state = STATE_PLAYING;
    this.keys = new Set();
    this.stick = null;
    this.accumulator = 0;
    this.lastFrame = 0;
    this.clock = 0;
    this.hurtGlow = 0;
    this.overAt = 0;
    this.usesKeys = false;        // 마지막으로 쓴 조작이 키보드인지
    this.layoutW = 0;             // 다시 열었을 때 크기를 새로 맞추게 한다
    this.layoutH = 0;

    this.world = new World();
    this.shards = new Shards();
    this.renderLayout();
    this.renderer = new Renderer(this.canvas, new SpriteSheet());
    this.hudView = new HudView(this.root);
    this.trialView = new TrialView(this.root);
    this.batWarningView = new BatWarningView(this.root);
    this.bossView = new BossView(this.root);
    this.noticeView = new NoticeView(this.root);
    this.levelUpView = new LevelUpView(this.root, {
      onPick: (index) => this.pickCard(index),
      onReroll: () => this.rerollCards()
    });
    this.evolutionView = new EvolutionView(this.root, { onPick: (index) => this.pickEvolution(index) });
    this.eventPlayer = new EventPlayer({
      world: this.world,
      shards: this.shards,
      noticeView: this.noticeView,
      trialView: this.trialView,
      onHurt: () => { this.hurtGlow = 1; }
    });
    this.resetPerf();
    this.bindEvents();
    this.layout();
    this.world.reset();
    this.readBest();
    this.hudView.update(this.world);
    this.rafId = requestAnimationFrame(this.tick);
  }

  unmount() {
    if (!this.alive) return;
    this.recordRun();             // 판 도중에 닫아도 그때까지의 기록은 남긴다
    this.alive = false;
    cancelAnimationFrame(this.rafId);
    this.unbindEvents();
    this.keys.clear();
    this.stick = null;
    this.renderer.dispose();
    this.renderer = null;
    this.hudView = null;
    this.trialView = null;
    this.batWarningView = null;
    this.bossView = null;
    this.noticeView = null;
    this.levelUpView = null;
    this.evolutionView = null;
    this.eventPlayer = null;
    this.world = null;
    this.shards = null;
    this.root.remove();
    this.root = null;
    this.canvas = null;
    this.container.innerHTML = '';
    this.container = null;
  }

  renderLayout() {
    const loadButtons = LOAD_LEVELS
      .map((n) => `<button type="button" class="ds-load-btn" data-load="${n}" aria-pressed="false">${n}</button>`)
      .join('');
    // 위치와 넘침 처리는 style.css가 늦게 와도 어긋나지 않게 여기서도 정해 둔다
    this.container.innerHTML = `
      <div class="ds-root" id="ds-app" style="position: relative; overflow: hidden; flex: none; touch-action: none;">
        <canvas class="ds-canvas" id="ds-canvas" role="img" aria-label="슬라임과 박쥐를 피해 움직이는 게임 화면"
          style="position: absolute; left: 0; top: 0; image-rendering: pixelated;"></canvas>
        <div class="ds-hurt" id="ds-hurt" style="opacity: 0;"></div>

        ${HUD_HTML}
        <button type="button" class="ds-perf-btn" id="ds-perf-btn" aria-expanded="false">성능</button>
        <div class="ds-perf" id="ds-perf" hidden>
          <div class="ds-perf-row"><span>FPS</span><b id="ds-fps">-</b></div>
          <div class="ds-perf-row"><span>처리 평균</span><b id="ds-avg">-</b></div>
          <div class="ds-perf-row"><span>처리 최대</span><b id="ds-max">-</b></div>
          <div class="ds-perf-row"><span>적 (화면 안)</span><b id="ds-enemies">-</b></div>
          <div class="ds-perf-title">부하 시험 (적 수)</div>
          <div class="ds-load" id="ds-load">${loadButtons}</div>
        </div>
        <div class="ds-load-badge" id="ds-load-badge" hidden></div>

        <div class="ds-hint" id="ds-hint">화면을 누르고 끌거나 <b>방향키 · WASD</b>로 이동<br>
          공격은 저절로 나가고, <b>별 조각</b>을 모으거나 <b>웨이브</b>를 버티면 강해져요</div>
        <div class="ds-stick" id="ds-stick" hidden><span class="ds-stick-knob" id="ds-stick-knob"></span></div>

        <button type="button" class="ds-overlay ds-pause" id="ds-pause" hidden>
          <span class="ds-title">일시정지</span>
          <span class="ds-sub">누르거나 이동 키를 치면 이어서 해요</span>
        </button>

        <div class="ds-overlay ds-over" id="ds-over" hidden>
          <div class="ds-card">
            <h2 class="ds-title">쓰러졌어요!</h2>
            <div class="ds-final-wave"><span>웨이브 <b id="ds-final-wave">1</b></span>
              <small class="ds-best" id="ds-best-wave"></small></div>
            <div class="ds-results">
              <div class="ds-result"><span>생존 시간</span><b id="ds-final-time">0:00</b>
                <small class="ds-best" id="ds-best-time"></small></div>
              <div class="ds-result"><span>처치 수</span><b id="ds-final-kills">0</b>
                <small class="ds-best" id="ds-best-kills"></small></div>
              <div class="ds-result"><span>레벨</span><b id="ds-final-level">1</b></div>
              <div class="ds-result"><span>얻은 용기</span><b id="ds-final-courage">0</b></div>
            </div>
            <button type="button" class="ds-main-btn" id="ds-restart">다시 시작</button>
          </div>
        </div>
      </div>
    `;

    const $ = (id) => this.container.querySelector(`#ds-${id}`);
    this.root = $('app');
    this.canvas = $('canvas');
    this.hurtEl = $('hurt');
    this.perfBtn = $('perf-btn');
    this.perfEl = $('perf');
    this.fpsEl = $('fps');
    this.avgEl = $('avg');
    this.maxEl = $('max');
    this.enemiesEl = $('enemies');
    this.loadEl = $('load');
    this.loadBadgeEl = $('load-badge');
    this.hintEl = $('hint');
    this.stickEl = $('stick');
    this.knobEl = $('stick-knob');
    this.pauseEl = $('pause');
    this.overEl = $('over');
    this.finalWaveEl = $('final-wave');
    this.bestWaveEl = $('best-wave');
    this.finalTimeEl = $('final-time');
    this.finalKillsEl = $('final-kills');
    this.bestTimeEl = $('best-time');
    this.bestKillsEl = $('best-kills');
    this.finalLevelEl = $('final-level');
    this.finalCourageEl = $('final-courage');
    this.restartBtn = $('restart');
  }

  bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('resize', this.layout);
    window.addEventListener('pagehide', this.recordRun);
    document.addEventListener('visibilitychange', this.handleVisibility);

    // 아래 리스너는 요소와 함께 사라진다
    this.root.addEventListener('pointerdown', this.handlePointerDown);
    this.root.addEventListener('pointermove', this.handlePointerMove);
    this.root.addEventListener('pointerup', this.handlePointerEnd);
    this.root.addEventListener('pointercancel', this.handlePointerEnd);
    this.root.addEventListener('lostpointercapture', this.handlePointerEnd);
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
    this.perfBtn.addEventListener('click', () => this.togglePerf());
    this.loadEl.addEventListener('click', (e) => {
      const button = e.target.closest('[data-load]');
      if (button) this.toggleLoad(Number(button.dataset.load));
    });
    this.pauseEl.addEventListener('click', () => this.resume());
    this.restartBtn.addEventListener('click', () => this.restart());

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(this.layout);
      this.resizeObserver.observe(this.container);
    }
  }

  unbindEvents() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('resize', this.layout);
    window.removeEventListener('pagehide', this.recordRun);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.resizeObserver = null;
  }

  /** 컨테이너 안쪽을 가득 채운다. 크기를 직접 재서 정하므로 style.css가 늦게 와도 같다 */
  layout() {
    if (!this.alive) return;
    const style = getComputedStyle(this.container);
    const w = Math.floor(this.container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    const h = Math.floor(this.container.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
    const dpr = window.devicePixelRatio || 1;
    if (w <= 0 || h <= 0) return;
    if (w === this.layoutW && h === this.layoutH && dpr === this.layoutDpr) return;
    this.layoutW = w;
    this.layoutH = h;
    this.layoutDpr = dpr;
    this.root.style.width = `${w}px`;
    this.root.style.height = `${h}px`;
    this.root.classList.toggle('ds-wide', w > h);
    this.root.classList.toggle('ds-low', h < LOW_HEIGHT);
    this.root.classList.toggle('ds-narrow', w < NARROW_WIDTH);
    const view = this.renderer.resize(w, h, dpr);
    this.world.setView(view.halfW, view.halfH, view.halfDown);
    this.draw(1); // 크기를 바꾸면 캔버스가 비므로 바로 다시 그려 깜빡이지 않게 한다
  }

  /* ────────────── 진행 ────────────── */

  tick(now) {
    if (!this.alive) return;
    this.rafId = requestAnimationFrame(this.tick);
    const elapsed = this.lastFrame ? (now - this.lastFrame) / 1000 : 0;
    this.lastFrame = now;
    if (this.state === STATE_PAUSED || this.isChoosing) return;

    const startedAt = performance.now();
    const dt = Math.min(elapsed, MAX_FRAME_TIME);
    this.clock += dt;
    if (this.state === STATE_PLAYING) {
      this.applyInput();
      this.accumulator += dt;
      while (this.accumulator >= TICK && !this.world.isChoiceReady) {
        this.accumulator -= TICK;
        this.world.step();
      }
      this.eventPlayer.play();
      if (this.world.isOver) this.finish();
      else this.openChoice();
    }
    this.shards.update(dt);
    this.updateHurtGlow(dt);
    if (!this.hintEl.hidden && this.clock > HINT_FADE_DELAY) this.hintEl.hidden = true;
    this.draw(this.state === STATE_PLAYING ? this.accumulator / TICK : 1);
    this.hudView.update(this.world);
    if (this.state === STATE_PLAYING) {
      this.updateViews(dt);
    }
    this.measure(now, elapsed, performance.now() - startedAt);
  }

  /** 캔버스 위에 띄우는 글자와 표시. 보스가 있으면 위쪽의 체력 막대만큼 모두 아래로 비킨다 */
  updateViews(dt) {
    const { world, renderer, layoutW: w, layoutH: h } = this;
    const safeTop = SAFE_TOP + (world.bosses.count ? BAR_SPACE : 0);
    this.root.classList.toggle('ds-has-boss', world.bosses.count > 0);
    this.trialView.update(world, renderer, w, h, dt, safeTop);
    this.batWarningView.update(world, renderer, w, h, safeTop);
    this.bossView.update(world, renderer, w, h);
    const boxes = [...this.trialView.boxes(w), ...this.batWarningView.boxes(), ...this.bossView.boxes(w)];
    this.noticeView.update(dt, boxes, w, h, safeTop);
  }

  draw(alpha) {
    this.renderer.draw(this.world, this.shards, alpha, this.clock);
  }

  updateHurtGlow(dt) {
    if (this.hurtGlow <= 0) return;
    this.hurtGlow = Math.max(0, this.hurtGlow - HURT_FADE * dt);
    this.hurtEl.style.opacity = this.hurtGlow.toFixed(2);
  }

  /* ────────────── 최고 기록 ────────────── */

  /** 이 판을 시작할 때의 최고 기록. 판 도중에 저장해도 바뀌지 않아, 새 기록인지 이것과 견준다 */
  readBest() {
    this.best = loadBest();
    this.eventPlayer.startRun(this.best.wave);
  }

  /** 지금까지의 기록을 남긴다. 부하 시험은 남기지 않는다. 여러 번 불러도 된다 */
  recordRun() {
    const { world } = this;
    if (!world.loadTarget) saveBest({ wave: world.waves.wave, time: world.time, kills: world.kills });
  }

  showBest(el, value, best, format) {
    const isNew = value > best;
    el.classList.toggle('new', isNew);
    if (isNew) el.textContent = best ? `새 기록! 이전 ${format(best)}` : '새 기록!';
    else el.textContent = `최고 ${format(best)}`;
  }

  finish() {
    this.state = STATE_OVER;
    this.recordRun();
    this.overAt = performance.now();
    this.releaseInput();
    this.finalWaveEl.textContent = this.world.waves.wave;
    this.finalTimeEl.textContent = formatTime(this.world.time);
    this.finalKillsEl.textContent = this.world.kills;
    this.finalLevelEl.textContent = this.world.growth.level;
    this.finalCourageEl.textContent = this.world.trials.courage;
    this.showBest(this.bestWaveEl, this.world.waves.wave, this.best.wave, (wave) => `웨이브 ${wave}`);
    this.showBest(this.bestTimeEl, Math.floor(this.world.time), this.best.time, formatTime);
    this.showBest(this.bestKillsEl, this.world.kills, this.best.kills, String);
    this.clearNotices();
    this.overEl.hidden = false;
    this.restartBtn.focus({ preventScroll: true });
  }

  clearNotices() {
    this.trialView.clear();
    this.batWarningView.clear();
    this.bossView.clear();
    this.root.classList.toggle('ds-has-boss', false);
    this.noticeView.clear();
  }

  restart() {
    if (this.state === STATE_OVER && performance.now() - this.overAt < RESTART_GUARD_MS) return;
    this.startRun(0);
  }

  /** loadTarget이 0이면 일반 모드, 아니면 그 수를 유지하는 부하 시험 */
  startRun(loadTarget) {
    this.releaseInput();
    this.recordRun();
    this.world.reset(loadTarget);
    this.readBest();
    this.shards.clear();
    this.clearNotices();
    this.levelUpView.close();
    this.evolutionView.close();
    this.accumulator = 0;
    this.hurtGlow = 0;
    this.hurtEl.style.opacity = '0';
    this.state = STATE_PLAYING;
    this.overEl.hidden = true;
    this.pauseEl.hidden = true;
    this.loadBadgeEl.hidden = !loadTarget;
    this.loadBadgeEl.textContent = loadTarget ? `부하 시험 ${loadTarget}마리 · 무적` : '';
    this.loadEl.querySelectorAll('[data-load]').forEach((button) => {
      const isOn = Number(button.dataset.load) === loadTarget;
      button.classList.toggle('active', isOn);
      button.setAttribute('aria-pressed', String(isOn));
    });
    if (document.activeElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.resetPerf();
  }

  pause() {
    this.releaseInput();
    if (this.state !== STATE_PLAYING) return;
    this.state = STATE_PAUSED;
    this.pauseEl.hidden = false;
  }

  resume() {
    if (this.state !== STATE_PAUSED) return;
    this.state = STATE_PLAYING;
    this.lastFrame = 0;           // 멈춰 있던 시간은 계산하지 않는다
    this.pauseEl.hidden = true;
    this.pauseEl.blur();
    this.resetPerf();
  }

  /* ────────────── 레벨업과 진화 ────────────── */

  /** 시간을 멈추고 카드를 고르는 중인지. 이때는 창을 벗어나도 따로 일시정지하지 않는다 */
  get isChoosing() {
    return this.state === STATE_LEVEL_UP || this.state === STATE_EVOLVE;
  }

  /** 고를 것이 있으면 시간을 멈추고 화면을 연다. 진화가 먼저고, 한꺼번에 오른 레벨은 차례로 고른다 */
  openChoice() {
    const { world } = this;
    const isEvolving = world.isEvolveReady;
    if (!isEvolving && !world.openCards()) return false;
    this.releaseInput();
    this.accumulator = 0;
    this.state = isEvolving ? STATE_EVOLVE : STATE_LEVEL_UP;
    (isEvolving ? this.levelUpView : this.evolutionView).close();
    (isEvolving ? this.evolutionView : this.levelUpView).open(world.growth, this.usesKeys);
    return true;
  }

  rerollCards() {
    if (this.state !== STATE_LEVEL_UP || !this.world.rerollCards()) return;
    this.levelUpView.refresh(this.world.growth, this.usesKeys);
  }

  pickCard(index) {
    if (this.state === STATE_LEVEL_UP && this.world.takeCard(index)) this.continueRun();
  }

  pickEvolution(index) {
    const { world } = this;
    if (this.state === STATE_EVOLVE && world.evolve(world.growth.evolvable[index])) this.continueRun();
  }

  /** 더 고를 것이 없으면 다시 움직인다 */
  continueRun() {
    this.hudView.update(this.world);
    if (this.openChoice()) return;
    this.levelUpView.close();
    this.evolutionView.close();
    this.releaseInput();
    this.state = STATE_PLAYING;
    this.lastFrame = 0;           // 고르는 동안 흐른 시간은 계산하지 않는다
    this.resetPerf();
  }

  /* ────────────── 성능 표시 ────────────── */

  resetPerf() {
    this.perfSince = 0;
    this.perfFrames = 0;
    this.perfSum = 0;
    this.perfMax = 0;
  }

  /** 처리 시간은 갱신과 그리기 명령에 쓴 시간이다. 그래픽 장치가 뒤에서 칠하는 시간은 FPS로 드러난다 */
  measure(now, elapsed, cost) {
    if (this.perfEl.hidden) return;
    if (!this.perfSince || !elapsed) {
      this.perfSince = now;
      return;
    }
    this.perfFrames++;
    this.perfSum += cost;
    this.perfMax = Math.max(this.perfMax, cost);
    const span = now - this.perfSince;
    if (span < PERF_INTERVAL_MS) return;
    this.fpsEl.textContent = ((this.perfFrames * 1000) / span).toFixed(0);
    this.avgEl.textContent = `${(this.perfSum / this.perfFrames).toFixed(1)}ms`;
    this.maxEl.textContent = `${this.perfMax.toFixed(1)}ms`;
    this.enemiesEl.textContent = `${this.world.enemyCount} (${this.renderer.visibleEnemies})`;
    this.resetPerf();
    this.perfSince = now;
  }

  togglePerf() {
    this.perfEl.hidden = !this.perfEl.hidden;
    this.perfBtn.classList.toggle('active', !this.perfEl.hidden);
    this.perfBtn.setAttribute('aria-expanded', String(!this.perfEl.hidden));
    this.perfBtn.blur();          // 이어서 누르는 스페이스·엔터가 버튼을 다시 누르지 않게 한다
    this.resetPerf();
  }

  toggleLoad(count) {
    this.startRun(this.world.loadTarget === count ? 0 : count);
  }

  /* ────────────── 조작 ────────────── */

  releaseInput() {
    this.keys.clear();
    if (this.stick) {
      const { id } = this.stick;
      this.stick = null;          // 먼저 비워야 캡처 해제 알림이 와도 다시 처리하지 않는다
      if (this.root.hasPointerCapture(id)) this.root.releasePointerCapture(id);
    }
    this.stickEl.hidden = true;
  }

  applyInput() {
    if (this.stick) {
      this.world.setInput(this.stick.x, this.stick.y);
      return;
    }
    let x = 0;
    let y = 0;
    // 방향키와 WASD를 함께 눌러도 한 칸으로 센다
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) x -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) x += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) y -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) y += 1;
    this.world.setInput(x, y);
  }

  /** 스페이스는 일시정지를 푼다. 그 밖에는 페이지가 스크롤되지 않게 막기만 한다 */
  handleSpace(e) {
    if (this.state === STATE_OVER) return; // 결과 화면에서는 '다시 시작' 버튼을 누르는 키로 둔다
    e.preventDefault();
    if (!e.repeat) this.resume();
  }

  handleKeyDown(e) {
    if (this.isChoosing) {
      const view = this.state === STATE_EVOLVE ? this.evolutionView : this.levelUpView;
      this.usesKeys = true;
      if (view.handleKey(e)) e.preventDefault();
      return;
    }
    if (e.code === 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      this.handleSpace(e);
      return;
    }
    if (!MOVE_KEYS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();           // 방향키로 페이지가 스크롤되지 않게 한다
    if (this.state === STATE_PAUSED && !e.repeat) this.resume();
    if (this.state !== STATE_PLAYING) return;
    this.keys.add(e.code);
    this.usesKeys = true;
    this.hintEl.hidden = true;
  }

  handleKeyUp(e) {
    // 맥에서는 Command를 누른 동안 뗀 키가 알려지지 않으므로 함께 비운다
    if (e.key === 'Meta') this.keys.clear();
    this.keys.delete(e.code);
  }

  handleBlur() {
    this.pause();
  }

  handleVisibility() {
    if (!document.hidden) return;
    this.pause();
    this.recordRun();             // 휴대폰에서는 화면을 벗어난 채로 창이 사라질 수 있다
  }

  /** 화면 좌표를 게임 영역 안의 좌표로 바꾼다. 확대된 화면에서도 맞도록 실제 표시 크기로 환산한다 */
  localPoint(e) {
    const rect = this.root.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (this.layoutW / rect.width),
      y: (e.clientY - rect.top) * (this.layoutH / rect.height)
    };
  }

  handlePointerDown(e) {
    this.usesKeys = false;
    if (this.state !== STATE_PLAYING || this.stick) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button, .ds-perf')) return;
    e.preventDefault();
    const p = this.localPoint(e);
    try {
      this.root.setPointerCapture(e.pointerId);
    } catch (err) {
      return;                     // 그새 손을 뗐으면 뗐다는 알림이 오지 않으므로 시작하지 않는다
    }
    this.stick = { id: e.pointerId, baseX: p.x, baseY: p.y, x: 0, y: 0 };
    this.stickEl.style.transform = `translate(${p.x}px, ${p.y}px)`;
    this.knobEl.style.transform = 'translate(0, 0)';
    this.stickEl.hidden = false;
    this.hintEl.hidden = true;
  }

  handlePointerMove(e) {
    const { stick } = this;
    if (!stick || stick.id !== e.pointerId) return;
    const p = this.localPoint(e);
    let dx = p.x - stick.baseX;
    let dy = p.y - stick.baseY;
    const d = Math.hypot(dx, dy);
    if (d > STICK_RADIUS) {
      // 손가락이 테두리를 넘으면 받침이 따라와, 방향을 바꿀 때 되돌아오는 거리가 짧다
      const over = (d - STICK_RADIUS) / d;
      stick.baseX += dx * over;
      stick.baseY += dy * over;
      dx -= dx * over;
      dy -= dy * over;
      this.stickEl.style.transform = `translate(${stick.baseX}px, ${stick.baseY}px)`;
    }
    this.knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
    const reach = Math.min(d, STICK_RADIUS);
    const power = reach < STICK_DEAD_ZONE ? 0 : Math.min(1, reach / STICK_FULL);
    stick.x = reach ? (dx / reach) * power : 0;
    stick.y = reach ? (dy / reach) * power : 0;
  }

  handlePointerEnd(e) {
    if (!this.stick || this.stick.id !== e.pointerId) return;
    this.stick = null;
    this.stickEl.hidden = true;
  }
}
