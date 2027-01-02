/**
 * 🗡️ dot-survivor/index.js
 *
 * 도트 서바이벌 (시험판) - 화면을 만들고, 판을 진행하고, 멈추고 고르는 화면을 여닫는다
 * 규칙은 logic/world.js, 그림을 굽고 그리는 일은 utils/sprites.js와 utils/renderer.js, 이동 조작은 utils/controls.js가 맡는다.
 *
 * 이 시험판으로 처음 확인하려던 것은 두 가지다.
 *   1. 2D 도트 층을 쌓아 만든 3D 느낌이 매력적인가
 *   2. 적 200마리가 나와도 휴대폰에서 부드러운가 → 오른쪽 위 '성능' 버튼
 * 별 조각과 웨이브로 레벨을 올려(logic/growth.js) 공격(logic/weapons/), 방어(logic/defenses.js), 보조(logic/supports.js)를
 * 고르고, 다섯 웨이브마다 오는 보스(logic/bosses.js)의 보물 상자에서 무기를 진화시킨다(logic/evolutions.js).
 * 시련의 원(logic/trials.js)을 버텨 얻은 용기로는 밤을 넘길 때마다 용기의 나무(logic/courage-tree.js)를 키우고,
 * 모은 별가루로는 별 상인에게 필살기(logic/ultimates.js)를 사서 원할 때 쓴다. 알에서 깨어난 펫(logic/pets.js)은 곁에서 돕는다.
 * 효과음과 배경 음악은 utils/sound/가 맡는다. 파형은 코드로 만들며, 음원 파일은 없다.
 * 최고 기록은 utils/storage.js가 남긴다. 무기를 더하는 법은 logic/weapons/index.js에 적혀 있다.
 */

import { World, TICK, LOAD_LEVELS } from './logic/world.js';
import { ULTIMATES } from './logic/ultimates.js';
import { SpriteSheet } from './utils/sprites.js';
import { Renderer } from './utils/renderer.js';
import { Shards } from './utils/effects.js';
import { TrialView } from './utils/trial-view.js';
import { LevelUpView } from './utils/level-up-view.js';
import { EvolutionView } from './utils/evolution-view.js';
import { PetView } from './utils/pet-view.js';
import { ShopView } from './utils/shop-view.js';
import { TreeView } from './utils/tree-view.js';
import { UltimateView, ultimateSlot } from './utils/ultimate-view.js';
import { BatWarningView } from './utils/bat-warning-view.js';
import { BossView, BAR_SPACE } from './utils/boss-view.js';
import { NoticeView } from './utils/notice-view.js';
import { PopView } from './utils/pop-view.js';
import { EventPlayer } from './utils/event-player.js';
import { HudView, HUD_HTML } from './utils/hud-view.js';
import { PerfView, perfHtml } from './utils/perf-view.js';
import { ResultView, RESULT_HTML } from './utils/result-view.js';
import { Controls, isMoveKey } from './utils/controls.js';
import { PauseView, PAUSE_HTML, PAUSE_OVERLAY_HTML } from './utils/pause-view.js';
import { GameSound, MODE_PLAY, MODE_CHOOSE, MODE_PAUSED, MODE_OVER } from './utils/sound/game-sound.js';
import { loadBest, saveBest } from './utils/storage.js';

export const meta = {
  id: 'dot-survivor',
  title: '도트 서바이벌 (Dot Survivor)',
  description: '도트를 층층이 쌓은 입체 세상에서 별 조각을 모아 무기를 진화시키고, 알에서 깨어난 펫과 함께 용기의 나무와 필살기를 키우며, 몰려오는 괴물과 밤마다 오는 보스를 몇 번째 웨이브까지 버티는지 겨뤄 보세요! (시험판)',
  author: 'Antigravity Team',
  category: '액션 / 서바이벌',
  icon: '🗡️',
  thumbnailColor: 'linear-gradient(135deg, #1e3a5f 0%, #2f7d6b 55%, #f6b23e 100%)',
  version: '0.12.0',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const MAX_FRAME_TIME = 0.1;       // 이보다 오래 멈췄다 돌아오면 그 시간은 버린다(초)
const RESTART_GUARD_MS = 600;     // 쓰러진 직후 실수로 다시 시작하는 것을 막는 시간
const HINT_FADE_DELAY = 7;        // 조작 안내가 저절로 사라지는 시간(초)

const HURT_FADE = 2.6;            // 화면 가장자리의 붉은빛이 사라지는 빠르기(1/초)

const LOW_HEIGHT = 520;           // 화면이 이보다 낮으면 카드 화면을 촘촘하게 놓는다(CSS px)
const NARROW_WIDTH = 390;         // 화면이 이보다 좁으면 위쪽 표시를 촘촘하게 놓는다(CSS px)
// 카드 화면의 가진 것 줄에 펫까지 들어가는 크기(CSS px). 세로로 길면 높이가, 가로로 길면 폭이 넉넉해야 한다
const PET_SLOT_HEIGHT = 660;
const PET_SLOT_WIDTH = 760;
// 남은 그림을 미리 굽는 데 쓰는 시간(밀리초). 화면을 그리느라 바쁜 프레임에는 쉰다
const BAKE_PLAY_MS = 2.5;
const BAKE_STILL_MS = 8;          // 멈춰 있는 동안
const BAKE_BUSY_MS = 8;           // 이 프레임에 이보다 오래 걸렸으면 굽지 않는다
// 남은 소리를 미리 굽는 데 쓰는 시간(밀리초). 적어도 하나는 굽는다
const SOUND_BAKE_PLAY_MS = 1;
const SOUND_BAKE_STILL_MS = 4;

// 사용자 조작으로 인정되는 사건. 터치에서는 pointerdown이 인정되지 않는 브라우저가 있다
const WAKE_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];

const SAFE_TOP = 69;              // 위쪽 상태 표시 바로 아래(CSS px)

const STATE_PLAYING = 'playing';
const STATE_PAUSED = 'paused';
const STATE_LEVEL_UP = 'level-up';
const STATE_EVOLVE = 'evolve';
const STATE_PET = 'pet';
const STATE_SHOP = 'shop';
const STATE_TREE = 'tree';
const CHOOSING_STATES = [STATE_LEVEL_UP, STATE_EVOLVE, STATE_PET, STATE_SHOP, STATE_TREE];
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
    this.handleFocus = this.handleFocus.bind(this);
    this.wakeSound = this.wakeSound.bind(this);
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
    this.accumulator = 0;
    this.lastFrame = 0;
    this.clock = 0;
    this.hurtGlow = 0;
    this.overAt = 0;
    this.usesKeys = false;        // 마지막으로 쓴 조작이 키보드인지
    this.usesTouch = false;       // 마지막으로 쓴 조작이 손가락인지
    this.isUltimateExplained = false; // 필살기를 쓰는 법을 알렸는지. 게임을 닫았다 열면 다시 알린다
    this.layoutW = 0;             // 다시 열었을 때 크기를 새로 맞추게 한다
    this.layoutH = 0;

    this.world = new World();
    this.shards = new Shards();
    this.renderLayout();
    this.controls = new Controls(this.root);
    this.renderer = new Renderer(this.canvas, new SpriteSheet());
    this.hudView = new HudView(this.root);
    this.ultimateView = new UltimateView(this.root, { onUse: (slot) => this.useUltimate(slot) });
    this.trialView = new TrialView(this.root);
    this.batWarningView = new BatWarningView(this.root);
    this.bossView = new BossView(this.root);
    this.noticeView = new NoticeView(this.root);
    this.levelUpView = new LevelUpView(this.root, {
      onPick: (index) => this.pickCard(index),
      onReroll: () => this.rerollCards()
    });
    this.evolutionView = new EvolutionView(this.root, { onPick: (index) => this.pickEvolution(index) });
    this.petView = new PetView(this.root, { onPick: (index) => this.pickPet(index) });
    this.shopView = new ShopView(this.root, {
      onPick: (index) => this.pickUltimate(index),
      onClose: () => this.closeShop()
    });
    this.treeView = new TreeView(this.root, {
      onPick: (branch) => this.pickBranch(branch),
      onClose: () => this.closeTree()
    });
    [this.levelUpView, this.evolutionView].forEach((view) => { view.pets = this.world.pets; });
    this.choiceViews = {
      [STATE_LEVEL_UP]: this.levelUpView,
      [STATE_EVOLVE]: this.evolutionView,
      [STATE_PET]: this.petView,
      [STATE_SHOP]: this.shopView,
      [STATE_TREE]: this.treeView
    };
    this.popView = new PopView(this.root);
    this.perfView = new PerfView(this.root, (count) => this.toggleLoad(count));
    this.sound = new GameSound(this.world);
    this.pauseView = new PauseView(this.root, {
      onPause: () => {
        this.pause();
        this.sound.cue('button');
      },
      onResume: () => {
        this.resume();
        this.sound.cue('button');
      },
      onToggle: (kind) => {
        this.sound.toggle(kind);
        this.pauseView.showSound(this.sound.settings);
        this.sound.cue('button');
      }
    });
    this.pauseView.showSound(this.sound.settings);
    this.resultView = new ResultView(this.root, () => this.restart());
    this.eventPlayer = new EventPlayer({
      world: this.world,
      shards: this.shards,
      noticeView: this.noticeView,
      popView: this.popView,
      trialView: this.trialView,
      sound: this.sound,
      onHurt: () => { this.hurtGlow = 1; },
      onPetAct: (x, y, id) => this.renderer.petPainter.act(x, y, id)
    });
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
    this.renderer.dispose();
    this.renderer = null;
    this.hudView = null;
    this.ultimateView = null;
    this.trialView = null;
    this.batWarningView = null;
    this.bossView = null;
    this.noticeView = null;
    this.levelUpView = null;
    this.evolutionView = null;
    this.petView = null;
    this.shopView = null;
    this.treeView = null;
    this.choiceViews = null;
    this.popView = null;
    this.perfView = null;
    this.resultView = null;
    this.controls = null;
    this.eventPlayer = null;
    this.sound.dispose();
    this.sound = null;
    this.pauseView = null;
    this.world = null;
    this.shards = null;
    this.root.remove();
    this.root = null;
    this.canvas = null;
    this.container.innerHTML = '';
    this.container = null;
  }

  renderLayout() {
    // 위치와 넘침 처리는 style.css가 늦게 와도 어긋나지 않게 여기서도 정해 둔다
    this.container.innerHTML = `
      <div class="ds-root" id="ds-app" style="position: relative; overflow: hidden; flex: none; touch-action: none;">
        <canvas class="ds-canvas" id="ds-canvas" role="img" aria-label="슬라임과 박쥐를 피해 움직이는 게임 화면"
          style="position: absolute; left: 0; top: 0; image-rendering: pixelated;"></canvas>
        <div class="ds-hurt" id="ds-hurt" style="opacity: 0;"></div>

        ${HUD_HTML}
        ${PAUSE_HTML}
        ${perfHtml(LOAD_LEVELS)}

        <div class="ds-hint" id="ds-hint">화면을 누르고 끌거나 <b>방향키 · WASD</b>로 이동<br>
          공격은 저절로 나가고, <b>별 조각</b>을 모으거나 <b>웨이브</b>를 버티면 강해져요<br>
          밤을 넘기면 오는 <b>별 상인</b>에게 <b>필살기</b>를 살 수 있어요</div>
        <div class="ds-stick" id="ds-stick" hidden><span class="ds-stick-knob" id="ds-stick-knob"></span></div>

        ${PAUSE_OVERLAY_HTML}

        ${RESULT_HTML}
      </div>
    `;

    const $ = (id) => this.container.querySelector(`#ds-${id}`);
    this.root = $('app');
    this.canvas = $('canvas');
    this.hurtEl = $('hurt');
    this.hintEl = $('hint');
  }

  bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('resize', this.layout);
    window.addEventListener('pagehide', this.recordRun);
    document.addEventListener('visibilitychange', this.handleVisibility);
    window.addEventListener('focus', this.handleFocus);
    // 버튼이 눌리는 처리보다 먼저 소리를 깨우도록 내려가는 단계에서 받는다
    WAKE_EVENTS.forEach((type) => window.addEventListener(type, this.wakeSound, true));

    // 아래 리스너는 요소와 함께 사라진다
    this.root.addEventListener('pointerdown', this.handlePointerDown);
    this.root.addEventListener('pointermove', this.handlePointerMove);
    this.root.addEventListener('pointerup', this.handlePointerEnd);
    this.root.addEventListener('pointercancel', this.handlePointerEnd);
    this.root.addEventListener('lostpointercapture', this.handlePointerEnd);
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());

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
    window.removeEventListener('focus', this.handleFocus);
    WAKE_EVENTS.forEach((type) => window.removeEventListener(type, this.wakeSound, true));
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
    const isRoomy = w > h ? w >= PET_SLOT_WIDTH : w >= NARROW_WIDTH && h >= PET_SLOT_HEIGHT;
    this.root.classList.toggle('ds-roomy', isRoomy);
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
    if (this.state === STATE_PAUSED || this.isChoosing) {
      this.renderer.sheet.bake(BAKE_STILL_MS);
      this.sound.tick(this.soundMode);
      this.sound.bake(SOUND_BAKE_STILL_MS);
      return;
    }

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
      this.sound.watch();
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
    this.sound.tick(this.soundMode);
    if (performance.now() - startedAt < BAKE_BUSY_MS) {
      this.renderer.sheet.bake(BAKE_PLAY_MS);
      this.sound.bake(SOUND_BAKE_PLAY_MS);
    }
    this.perfView.measure(
      now, elapsed, performance.now() - startedAt, this.world.enemyCount, this.renderer.visibleEnemies
    );
  }

  /** 캔버스 위에 띄우는 글자와 표시. 보스가 있으면 위쪽의 체력 막대만큼 모두 아래로 비킨다 */
  updateViews(dt) {
    const { world, renderer, layoutW: w, layoutH: h } = this;
    const safeTop = SAFE_TOP + (world.bosses.count ? BAR_SPACE : 0);
    this.root.classList.toggle('ds-has-boss', world.bosses.count > 0);
    this.ultimateView.update(world.ultimates);
    const corner = this.ultimateView.box(w, h);
    this.trialView.update(world, renderer, w, h, dt, safeTop, corner);
    this.batWarningView.update(world, renderer, w, h, safeTop, corner);
    this.bossView.update(world, renderer, w, h, corner);
    this.popView.update(dt, renderer);
    const boxes = [...this.trialView.boxes(w), ...this.batWarningView.boxes(), ...this.bossView.boxes(w)];
    if (corner) boxes.push(corner);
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

  finish() {
    this.state = STATE_OVER;
    this.recordRun();
    this.overAt = performance.now();
    this.releaseInput();
    this.clearNotices();
    this.pauseView.showButton(false);
    this.sound.setMode(MODE_OVER);
    this.sound.cue('gameOver');
    this.resultView.show(this.world, this.best);
  }

  clearNotices() {
    this.ultimateView.clear();
    this.trialView.clear();
    this.batWarningView.clear();
    this.bossView.clear();
    this.root.classList.toggle('ds-has-boss', false);
    this.noticeView.clear();
    this.popView.clear();
  }

  restart() {
    if (this.state === STATE_OVER && performance.now() - this.overAt < RESTART_GUARD_MS) return;
    this.startRun(0);
    this.sound.cue('button');
  }

  /** loadTarget이 0이면 일반 모드, 아니면 그 수를 유지하는 부하 시험 */
  startRun(loadTarget) {
    this.releaseInput();
    this.recordRun();
    this.world.reset(loadTarget);
    this.readBest();
    this.shards.clear();
    this.renderer.petPainter.clear();
    this.clearNotices();
    this.closeChoices();
    this.accumulator = 0;
    this.hurtGlow = 0;
    this.hurtEl.style.opacity = '0';
    this.state = STATE_PLAYING;
    this.resultView.hide();
    this.pauseView.show(false);
    this.pauseView.showButton(true);
    this.sound.restart();
    this.perfView.showLoad(loadTarget);
    if (document.activeElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.perfView.reset();
  }

  pause() {
    this.releaseInput();
    if (this.state !== STATE_PLAYING) return;
    this.state = STATE_PAUSED;
    this.pauseView.show(true);
    this.sound.setMode(MODE_PAUSED);
  }

  resume() {
    if (this.state !== STATE_PAUSED) return;
    this.state = STATE_PLAYING;
    this.lastFrame = 0;           // 멈춰 있던 시간은 계산하지 않는다
    this.pauseView.show(false);
    if (document.activeElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.sound.setMode(MODE_PLAY);
    this.perfView.reset();
  }

  /* ────────────── 멈추고 고르기: 진화, 레벨업, 펫, 별 상인, 용기의 나무 ────────────── */

  /** 시간을 멈추고 고르는 중인지. 이때는 창을 벗어나도 따로 일시정지하지 않는다 */
  get isChoosing() {
    return CHOOSING_STATES.includes(this.state);
  }

  /** 지금 상태에 맞는 소리의 결 */
  get soundMode() {
    if (this.state === STATE_PAUSED) return MODE_PAUSED;
    if (this.state === STATE_OVER) return MODE_OVER;
    return this.isChoosing ? MODE_CHOOSE : MODE_PLAY;
  }

  closeChoices() {
    Object.values(this.choiceViews).forEach((view) => view.close());
  }

  /** 고를 것이 있으면 시간을 멈추고 화면을 연다. 진화 → 오른 레벨만큼의 카드 → 펫 → 별 상인 → 용기의 나무 차례다 */
  openChoice() {
    const { world } = this;
    const { growth } = world;
    let state = '';
    if (world.isEvolveReady) state = STATE_EVOLVE;
    else if (world.openCards()) state = STATE_LEVEL_UP;
    else if (world.isPetReady) state = STATE_PET;
    else if (world.isShopReady) state = STATE_SHOP;
    else if (world.isTreeReady) state = STATE_TREE;
    if (!state) return false;
    this.releaseInput();
    this.accumulator = 0;
    this.state = state;
    this.pauseView.showButton(false);
    this.sound.setMode(MODE_CHOOSE);
    // 진화는 상자를 열었을 때, 상점은 상인을 만났을 때의 소리다
    if (state === STATE_EVOLVE) this.sound.cue('chest');
    else if (state === STATE_SHOP) this.sound.cue('shopOpen');
    Object.entries(this.choiceViews).forEach(([name, view]) => {
      if (name !== state) view.close();
    });
    // 고를 수 있는 것의 그림부터 구워 두어, 고르고 나서 바로 쓸 수 있게 한다
    if (state === STATE_EVOLVE) this.renderer.sheet.prefer(growth.evolvable, true);
    else if (state === STATE_LEVEL_UP) this.renderer.sheet.prefer(growth.cards);
    else if (state === STATE_PET) this.renderer.sheet.prefer(world.pets.choices);
    else if (state === STATE_SHOP) {
      this.renderer.sheet.prefer(ULTIMATES.map(({ id }) => id));
      this.eventPlayer.noteShop();
    }
    const rules = {
      [STATE_PET]: world.pets, [STATE_SHOP]: world.ultimates, [STATE_TREE]: world.tree
    }[state] ?? growth;
    this.choiceViews[state].open(rules, this.usesKeys);
    return true;
  }

  rerollCards() {
    const { world } = this;
    if (this.state !== STATE_LEVEL_UP || !world.rerollCards()) return;
    this.sound.cue('reroll');
    this.renderer.sheet.prefer(world.growth.cards);
    this.levelUpView.refresh(world.growth, this.usesKeys);
  }

  pickCard(index) {
    if (this.state !== STATE_LEVEL_UP) return;
    const id = this.world.growth.cards[index];
    if (!this.world.takeCard(index)) return;
    this.sound.cue('card');
    this.renderer.sheet.ready(id);
    this.continueRun();
  }

  pickEvolution(index) {
    if (this.state !== STATE_EVOLVE) return;
    const id = this.world.growth.evolvable[index];
    if (!this.world.evolve(id)) return;
    this.sound.cue('card');
    this.renderer.sheet.ready(id, true);
    this.continueRun();
  }

  pickPet(index) {
    if (this.state !== STATE_PET) return;
    const id = this.world.pets.choices[index];
    if (!this.world.takePet(index)) return;
    this.sound.cue('card');
    this.renderer.sheet.ready(id);
    this.continueRun();
  }

  /** 산 뒤에도 화면은 열어 둔다. 이어서 사거나 모아 두고 나간다 */
  pickUltimate(index) {
    if (this.state !== STATE_SHOP) return;
    const { id } = ULTIMATES[index];
    if (!this.world.buyUltimate(id)) return;
    this.sound.cue('buy');
    this.renderer.sheet.ready(id);
    this.hudView.update(this.world);
    this.shopView.refresh(this.world.ultimates, index, this.usesKeys);
  }

  closeShop() {
    if (this.state !== STATE_SHOP) return;
    this.world.closeShop();
    this.sound.cue('shopClose');
    this.continueRun();
  }

  /** 찍은 뒤에도 화면은 열어 둔다. 이어서 찍거나 모아 두고 나간다 */
  pickBranch(branch) {
    if (this.state !== STATE_TREE || !this.world.pickBranch(branch)) return;
    this.sound.cue('tree');
    this.hudView.update(this.world);
    this.treeView.refresh(this.world.tree, branch, this.usesKeys);
  }

  closeTree() {
    if (this.state !== STATE_TREE) return;
    this.world.closeTree();
    this.sound.cue('button');
    this.continueRun();
  }

  /** 더 고를 것이 없으면 다시 움직인다 */
  continueRun() {
    this.hudView.update(this.world);
    if (this.openChoice()) return;
    this.closeChoices();
    this.releaseInput();
    this.state = STATE_PLAYING;
    this.pauseView.showButton(true);
    this.sound.setMode(MODE_PLAY);
    this.lastFrame = 0;           // 고르는 동안 흐른 시간은 계산하지 않는다
    this.perfView.reset();
    this.explainUltimate();
  }

  /** 필살기를 처음 사고 다시 움직일 때 한 번만, 쓰는 법을 지금 쓰는 조작에 맞춰 알린다 */
  explainUltimate() {
    if (this.isUltimateExplained || this.world.ultimates.held.every((id) => id < 0)) return;
    this.isUltimateExplained = true;
    const how = this.usesTouch ? '오른쪽 아래 버튼을 누르면 써요' : 'Q나 E 키를 누르면 써요';
    this.noticeView.push('필살기를 샀어요!', 'good', how);
  }

  /** 지닌 필살기를 쓴다. 고르는 중, 일시정지, 끝난 판에서는 아무 일도 하지 않는다 */
  useUltimate(slot) {
    const { world } = this;
    if (this.state !== STATE_PLAYING || world.ultimates.held[slot] < 0) return;
    if (world.useUltimate(slot)) this.ultimateView.update(world.ultimates);
    else { // 같은 것이 아직 한창이라 쓰지 않았다
      this.popView.show('아직 쓰는 중이에요', '');
      this.sound.cue('denied');
    }
  }

  toggleLoad(count) {
    this.startRun(this.world.loadTarget === count ? 0 : count);
  }

  /* ────────────── 조작 ────────────── */

  releaseInput() {
    this.controls.release();
  }

  applyInput() {
    this.world.setInput(...this.controls.direction);
  }

  /* ────────────── 소리 ────────────── */

  wakeSound() {
    // 창으로 돌아왔다는 알림 없이 조작이 먼저 올 수도 있다
    if (!document.hidden) this.sound.setAway(false);
    this.sound.wake();
  }

  /** M 키: 효과음과 음악을 한꺼번에 끄고 켠다 */
  toggleAllSound() {
    const isOn = this.sound.toggleAll();
    this.pauseView.showSound(this.sound.settings);
    if (this.state === STATE_PLAYING) this.popView.show(isOn ? '소리 켬' : '소리 끔', '');
  }

  /** 스페이스는 일시정지를 푼다. 그 밖에는 페이지가 스크롤되지 않게 막기만 한다 */
  handleSpace(e) {
    if (this.state === STATE_OVER) return; // 결과 화면에서는 '다시 시작' 버튼을 누르는 키로 둔다
    if (this.pauseView.owns(e.target)) return; // 초점이 있는 버튼을 누르는 키로 둔다
    e.preventDefault();
    if (!e.repeat) this.resume();
  }

  handleKeyDown(e) {
    if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!e.repeat) this.toggleAllSound();
      return;
    }
    if (this.isChoosing) {
      this.usesKeys = true;
      this.usesTouch = false;
      if (this.choiceViews[this.state].handleKey(e)) e.preventDefault();
      return;
    }
    if (e.code === 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      this.handleSpace(e);
      return;
    }
    const slot = ultimateSlot(e.code);
    if (slot !== undefined && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.repeat) return;       // 누르고 있는 동안에는 한 번만 쓴다
      this.usesKeys = true;
      this.usesTouch = false;
      this.useUltimate(slot);
      return;
    }
    if (!isMoveKey(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();           // 방향키로 페이지가 스크롤되지 않게 한다
    if (this.state === STATE_PAUSED && !e.repeat) this.resume();
    if (this.state !== STATE_PLAYING) return;
    this.controls.pressKey(e.code);
    this.usesKeys = true;
    this.usesTouch = false;
    this.hintEl.hidden = true;
  }

  handleKeyUp(e) {
    this.controls.releaseKey(e);
  }

  handleBlur() {
    this.pause();
    this.sound.setAway(true);
  }

  handleFocus() {
    this.sound.setAway(false);
  }

  handleVisibility() {
    this.sound.setAway(Boolean(document.hidden));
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
    this.usesTouch = e.pointerType !== 'mouse';
    if (this.state !== STATE_PLAYING) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button, .ds-perf')) return;
    e.preventDefault();
    if (this.controls.startStick(e, this.localPoint(e))) this.hintEl.hidden = true;
  }

  handlePointerMove(e) {
    if (this.controls.isHolding(e)) this.controls.moveStick(this.localPoint(e));
  }

  handlePointerEnd(e) {
    if (this.controls.isHolding(e)) this.controls.endStick();
  }
}
