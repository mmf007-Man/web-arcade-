/**
 * 🎵 pastel-rhythm/index.js
 *
 * 파스텔 리듬 — 화면, 입력, 캔버스 렌더러 및 진행 담당
 * 판정·점수 로직은 logic/engine.js, 사운드는 utils/sound.js,
 * 곡 데이터는 songs/index.js, 기록 저장은 utils/storage.js가 맡는다.
 */

import { RhythmEngine, LANE_COUNT, LEAD_IN_SEC } from './logic/engine.js';
import { RhythmAudio } from './utils/sound.js';
import { SONGS, getSongById } from './songs/index.js';
import { loadAllScores, saveSongRecord } from './utils/storage.js';

export const meta = {
  id: 'pastel-rhythm',
  title: '파스텔 리듬 (Pastel Rhythm)',
  description: '부드러운 파스텔 선율에 맞춰 4키 단타와 롱노트를 연주하는 캐주얼 리듬게임',
  author: 'Antigravity Team',
  category: '리듬 / 아케이드',
  icon: '🎵',
  thumbnailColor: 'linear-gradient(135deg, #ffd1dc 0%, #c8e7ff 50%, #e4d4ff 100%)',
  version: '1.0.0',
  responsive: true
};

/* ──────────────────────────────────────────
   조절용 상수
   ────────────────────────────────────────── */
const STYLE_ID = 'style-pastel-rhythm';
const STORAGE_SPEED_KEY = 'arcade_pastel_rhythm_speed';
const STORAGE_SOUND_MODE_KEY = 'arcade_pastel_rhythm_sound_mode';

const SPEED_OPTIONS = [1.0, 1.25, 1.5, 1.75];
const DEFAULT_SPEED = 1.25;
const SOUND_MODE_OPTIONS = [
  { id: 'full', label: '🎵 완성곡+타격음' },
  { id: 'keysound', label: '🎹 키음 연주' }
];
const DEFAULT_SOUND_MODE = 'full';
const BASE_TRAVEL_SEC = 1.6;       // 1.0x 기준 노트가 상단에서 판정선까지 내려오는 시간(초)

const JUDGE_LINE_RATIO = 0.86;     // 캔버스 높이 대비 판정선 세로 위치
const NOTE_WIDTH_RATIO = 0.72;     // 레인 너비 대비 단타 노트 폭
const HOLD_WIDTH_RATIO = 0.52;     // 레인 너비 대비 롱노트 리본 폭
const NOTE_HEIGHT = 22;            // 단타 노트 캡슐 높이(px)
const MAX_DPR = 2.5;

const FINISH_DELAY_MS = 720;       // 마지막 노트 종료 후 결과 화면 전환 대기 시간(ms)
const JUDGE_DISPLAY_MS = 650;      // 중앙 판정 텍스트 표시 유지 시간(ms)
const PREVIEW_DURATION_SEC = 18;   // 로비 곡 미리 듣기 재생 시간(초)
const PARTICLE_MAX = 110;
const RING_MAX = 24;

const KEY_TO_LANE = {
  KeyD: 0,
  KeyF: 1,
  KeyJ: 2,
  KeyK: 3
};

const LANE_KEYS = ['D', 'F', 'J', 'K'];

// 4개 레인 파스텔 팔레트
const LANE_THEMES = [
  {
    main: '#ff9ebb',
    light: '#ffd5e3',
    deep: '#e66c93',
    ribbon: 'rgba(255, 158, 187, 0.5)',
    beam: 'rgba(255, 158, 187, 0.42)',
    bgTint: 'rgba(255, 226, 236, 0.24)'
  },
  {
    main: '#ffb88c',
    light: '#ffe0cc',
    deep: '#e38752',
    ribbon: 'rgba(255, 184, 140, 0.5)',
    beam: 'rgba(255, 184, 140, 0.42)',
    bgTint: 'rgba(255, 234, 219, 0.24)'
  },
  {
    main: '#8ce0c5',
    light: '#cdf6e8',
    deep: '#47b896',
    ribbon: 'rgba(140, 224, 197, 0.5)',
    beam: 'rgba(140, 224, 197, 0.42)',
    bgTint: 'rgba(219, 248, 239, 0.24)'
  },
  {
    main: '#b5a8ff',
    light: '#e0d9ff',
    deep: '#7e6de3',
    ribbon: 'rgba(181, 168, 255, 0.5)',
    beam: 'rgba(181, 168, 255, 0.42)',
    bgTint: 'rgba(232, 226, 255, 0.24)'
  }
];

const JUDGE_COLORS = {
  PERFECT: '#f598b4',
  GREAT: '#6cd9b8',
  GOOD: '#82c2ff',
  MISS: '#b8aec9'
};

/* ──────────────────────────────────────────
   보조 유틸
   ────────────────────────────────────────── */
const clamp = (min, value, max) => Math.max(min, Math.min(max, value));
const formatNumber = (n) => Math.round(n || 0).toLocaleString('ko-KR');

function loadSavedSpeed() {
  try {
    const raw = localStorage.getItem(STORAGE_SPEED_KEY);
    const parsed = Number(raw);
    if (SPEED_OPTIONS.includes(parsed)) return parsed;
  } catch (e) {
    // 저장소 접근이 막혀도 기본 속도로 동작한다
  }
  return DEFAULT_SPEED;
}

function saveSpeed(speed) {
  try {
    localStorage.setItem(STORAGE_SPEED_KEY, String(speed));
  } catch (e) {
    // 저장 실패 시 무시한다
  }
}

function loadSavedSoundMode() {
  try {
    const raw = localStorage.getItem(STORAGE_SOUND_MODE_KEY);
    if (SOUND_MODE_OPTIONS.some((opt) => opt.id === raw)) return raw;
  } catch (e) {
    // 저장소 접근이 막혀도 기본 사운드 모드로 동작한다
  }
  return DEFAULT_SOUND_MODE;
}

function saveSoundMode(mode) {
  try {
    localStorage.setItem(STORAGE_SOUND_MODE_KEY, String(mode));
  } catch (e) {
    // 저장 실패 시 무시한다
  }
}

function getSongCategory(song) {
  return song && song.category === 'classic' ? 'classic' : 'original';
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSparkleStar(ctx, x, y, outerR, innerR, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ──────────────────────────────────────────
   게임 메인 클래스
   ────────────────────────────────────────── */
export class Game {
  constructor() {
    this.container = null;
    this.root = null;
    this.styleLink = null;
    this.alive = false;
    this.session = 0;

    // 화면 상태: 'lobby' | 'playing' | 'result'
    this.screen = 'lobby';
    this.paused = false;
    this.isStarting = false;
    this.finishScheduled = false;

    // 게임 데이터
    this.songs = Array.isArray(SONGS) ? SONGS : [];
    this.selectedSongId = this.songs[0] ? this.songs[0].id : null;
    this.speed = loadSavedSpeed();
    this.soundMode = loadSavedSoundMode();
    this.categoryFilter = 'all';
    this.records = loadAllScores() || {};

    // 로비 미리 듣기 상태
    this.previewSongId = null;
    this.previewLoadingId = null;
    this.previewSession = 0;

    this.currentSong = null;
    this.engine = null;
    this.audio = null;

    // 캔버스 및 애니메이션 상태
    this.canvas = null;
    this.ctx = null;
    this.canvasWidth = 360;
    this.canvasHeight = 520;
    this.dpr = 1;
    this.rafId = 0;
    this.resizeRafId = 0;
    this.lastFrameTime = 0;
    this.resizeObserver = null;
    this.timers = new Set();

    // 입력 추적 (키보드 + 멀티터치 포인터)
    this.keyDownLanes = new Set();
    this.pointerLaneMap = new Map();
    this.activeLanes = new Array(LANE_COUNT).fill(false);

    // 시각 이펙트 상태
    this.laneBeamAlpha = new Array(LANE_COUNT).fill(0);
    this.lanePulse = new Array(LANE_COUNT).fill(0);
    this.particles = [];
    this.rings = [];
    this.holdSparkleAccum = new Array(LANE_COUNT).fill(0);
    this.lastComboShown = 0;
    this.judgeHideTimer = null;

    // DOM 참조
    this.dom = {};

    // 이벤트 핸들러 바인딩
    this.tick = this.tick.bind(this);
    this.syncCanvasSize = this.syncCanvasSize.bind(this);
    this.scheduleCanvasResize = this.scheduleCanvasResize.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handleWindowBlur = this.handleWindowBlur.bind(this);
    this.handlePadPointerDown = this.handlePadPointerDown.bind(this);
    this.handlePadPointerUp = this.handlePadPointerUp.bind(this);
    this.handlePadPointerCancel = this.handlePadPointerCancel.bind(this);
  }

  /* ────────────── 마운트 & 언마운트 ────────────── */

  loadStyle() {
    let link = document.getElementById(STYLE_ID);
    if (!link) {
      link = document.createElement('link');
      link.id = STYLE_ID;
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
    this.styleLink = link;
  }

  mount(container) {
    this.container = container;
    this.alive = true;
    this.session += 1;
    this.loadStyle();

    try {
      this.audio = new RhythmAudio();
      if (typeof this.audio.setSoundMode === 'function') {
        this.audio.setSoundMode(this.soundMode);
      }
    } catch (e) {
      console.error('파스텔 리듬 오디오 초기화에 실패했습니다.', e);
      this.audio = null;
    }

    this.records = loadAllScores() || {};
    if (!this.selectedSongId && this.songs.length > 0) {
      this.selectedSongId = this.songs[0].id;
    }

    this.buildDOM();
    this.renderFilterTabs();
    this.renderSongList();
    this.renderSpeedChips();
    this.renderSoundModeChips();
    this.updateMuteButton();
    this.bindEvents();
    this.showScreen('lobby');

    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  unmount() {
    if (!this.alive) return;
    this.alive = false;
    this.stopPreview();
    this.session += 1;
    this.paused = false;
    this.isStarting = false;
    this.finishScheduled = false;

    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    if (this.resizeRafId) {
      cancelAnimationFrame(this.resizeRafId);
      this.resizeRafId = 0;
    }
    this.clearTimers();
    this.unbindEvents();
    this.resetInputStates();

    if (this.audio) {
      try {
        this.audio.stop();
        this.audio.dispose();
      } catch (e) {
        console.error('오디오 정리 중 오류가 발생했습니다.', e);
      }
      this.audio = null;
    }

    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }

    this.engine = null;
    this.currentSong = null;
    this.root = null;
    this.canvas = null;
    this.ctx = null;
    this.dom = {};
    this.container = null;
  }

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
    this.judgeHideTimer = null;
  }

  /* ────────────── DOM 구성 ────────────── */

  buildDOM() {
    const root = document.createElement('div');
    root.className = 'pr-root';
    root.id = 'pr-root';

    const padsHtml = LANE_KEYS.map((key, lane) => (
      `<button type="button" class="pr-lane-pad" id="pr-lane-pad-${lane}" data-lane="${lane}" aria-label="${key} 레인">`
      + '<span class="pr-lane-pad-inner">'
      + `<span class="pr-pad-key">${key}</span>`
      + '<span class="pr-pad-dot"></span>'
      + '</span>'
      + '</button>'
    )).join('');

    root.innerHTML = `
      <div class="pr-bg-blob pr-bg-blob-1" aria-hidden="true"></div>
      <div class="pr-bg-blob pr-bg-blob-2" aria-hidden="true"></div>
      <div class="pr-bg-blob pr-bg-blob-3" aria-hidden="true"></div>

      <!-- 화면 1: 곡 선택 로비 -->
      <section class="pr-screen pr-lobby" id="pr-screen-lobby" aria-label="곡 선택">
        <div class="pr-lobby-inner">
          <header class="pr-header" id="pr-header">
            <div class="pr-title-group">
              <div class="pr-logo-badge" aria-hidden="true">🎵</div>
              <div class="pr-title-text">
                <h1 class="pr-title">파스텔 리듬</h1>
                <p class="pr-subtitle">부드러운 파스텔 선율에 맞춰 4키 리듬을 연주해 보세요</p>
              </div>
            </div>
            <button type="button" class="pr-mute-btn" id="pr-mute-btn" aria-pressed="false">
              <span id="pr-mute-icon">🔊</span>
              <span id="pr-mute-label">소리 켜짐</span>
            </button>
          </header>

          <div class="pr-filter-tabs" id="pr-filter-tabs" role="tablist" aria-label="곡 분류"></div>

          <div class="pr-song-list" id="pr-song-list" role="listbox" aria-label="연주할 곡 목록"></div>

          <div class="pr-lobby-footer">
            <div class="pr-speed-row">
              <span class="pr-speed-label">노트 낙하 속도</span>
              <div class="pr-speed-chips" id="pr-speed-chips" role="group" aria-label="노트 낙하 속도 선택"></div>
            </div>
            <div class="pr-mode-row">
              <span class="pr-mode-label">연주 사운드</span>
              <div class="pr-mode-chips" id="pr-mode-chips" role="group" aria-label="연주 사운드 모드 선택"></div>
            </div>
            <div class="pr-guide-box">
              <span class="pr-guide-item">
                <span>조작</span>
                <span class="pr-key-pill">D</span>
                <span class="pr-key-pill">F</span>
                <span class="pr-key-pill">J</span>
                <span class="pr-key-pill">K</span>
                <span>또는 하단 패드 터치</span>
              </span>
              <span class="pr-guide-item">긴 노트는 끝까지 꾹 누르기</span>
            </div>
            <button type="button" class="pr-start-btn" id="pr-start-btn">연주 시작</button>
          </div>
        </div>
      </section>

      <!-- 화면 2: 플레이 화면 -->
      <section class="pr-screen pr-play hidden" id="pr-screen-playing" aria-label="리듬 게임 플레이">
        <div class="pr-play-shell">
          <div class="pr-hud" id="pr-hud">
            <div class="pr-hud-row">
              <button type="button" class="pr-icon-btn" id="pr-pause-btn" aria-label="일시정지">⏸</button>
              <div class="pr-hud-song">
                <div class="pr-hud-title" id="pr-hud-title">-</div>
                <div class="pr-hud-meta" id="pr-hud-meta">-</div>
              </div>
              <div class="pr-hud-stats">
                <div class="pr-stat-block">
                  <span class="pr-stat-label">점수</span>
                  <span class="pr-stat-value" id="pr-hud-score">0</span>
                </div>
                <div class="pr-stat-block">
                  <span class="pr-stat-label">정확도</span>
                  <span class="pr-stat-acc" id="pr-hud-acc">100.0%</span>
                </div>
              </div>
            </div>
            <div class="pr-progress-track" aria-hidden="true">
              <div class="pr-progress-fill" id="pr-progress-fill"></div>
            </div>
          </div>

          <div class="pr-stage" id="pr-stage">
            <div class="pr-canvas-wrap" id="pr-canvas-wrap">
              <canvas class="pr-canvas" id="pr-canvas"></canvas>
              <div class="pr-center-hud" aria-live="off">
                <div class="pr-countdown" id="pr-countdown"></div>
                <div class="pr-combo-wrap" id="pr-combo-wrap">
                  <span class="pr-combo-num" id="pr-combo-num">0</span>
                  <span class="pr-combo-label">COMBO</span>
                </div>
                <div class="pr-judge-text" id="pr-judge-text"></div>
              </div>
            </div>

            <div class="pr-pad-bar" id="pr-pad-bar">
              ${padsHtml}
            </div>

            <!-- 일시정지 모달 -->
            <div class="pr-modal-overlay hidden" id="pr-pause-modal" role="dialog" aria-modal="true" aria-label="일시정지">
              <div class="pr-modal-card">
                <h2 class="pr-modal-title">일시정지</h2>
                <p class="pr-modal-sub" id="pr-pause-song">-</p>
                <div class="pr-modal-actions">
                  <button type="button" class="pr-btn pr-btn-primary" id="pr-resume-btn">계속하기</button>
                  <button type="button" class="pr-btn pr-btn-secondary" id="pr-restart-btn">다시 시작</button>
                  <button type="button" class="pr-btn pr-btn-secondary" id="pr-to-lobby-btn">곡 선택으로</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 화면 3: 결과 화면 -->
      <section class="pr-screen pr-result hidden" id="pr-screen-result" aria-label="연주 결과">
        <div class="pr-result-card">
          <div class="pr-result-head">
            <span class="pr-result-eyebrow">연주 완료</span>
            <h2 class="pr-result-song" id="pr-result-song">-</h2>
          </div>

          <div class="pr-result-badges">
            <span class="pr-result-pill pr-pill-fc hidden" id="pr-badge-fc">FULL COMBO</span>
            <span class="pr-result-pill pr-pill-record hidden" id="pr-badge-record">NEW RECORD</span>
          </div>

          <div class="pr-grade-circle" id="pr-result-grade">S</div>

          <div class="pr-result-summary">
            <div class="pr-summary-box">
              <span class="pr-summary-label">최종 점수</span>
              <span class="pr-summary-value" id="pr-result-score">0</span>
            </div>
            <div class="pr-summary-box">
              <span class="pr-summary-label">최대 콤보</span>
              <span class="pr-summary-value" id="pr-result-combo">0</span>
            </div>
            <div class="pr-summary-box">
              <span class="pr-summary-label">정확도</span>
              <span class="pr-summary-value" id="pr-result-acc">0.0%</span>
            </div>
          </div>

          <div class="pr-judge-grid">
            <div class="pr-judge-row">
              <span class="pr-judge-name pr-judge-name-perfect">PERFECT</span>
              <span class="pr-judge-count" id="pr-count-perfect">0</span>
            </div>
            <div class="pr-judge-row">
              <span class="pr-judge-name pr-judge-name-great">GREAT</span>
              <span class="pr-judge-count" id="pr-count-great">0</span>
            </div>
            <div class="pr-judge-row">
              <span class="pr-judge-name pr-judge-name-good">GOOD</span>
              <span class="pr-judge-count" id="pr-count-good">0</span>
            </div>
            <div class="pr-judge-row">
              <span class="pr-judge-name pr-judge-name-miss">MISS</span>
              <span class="pr-judge-count" id="pr-count-miss">0</span>
            </div>
          </div>

          <div class="pr-result-actions">
            <button type="button" class="pr-btn pr-btn-primary" id="pr-retry-btn">다시 연주</button>
            <button type="button" class="pr-btn pr-btn-secondary" id="pr-result-lobby-btn">곡 선택</button>
          </div>
        </div>
      </section>
    `;

    this.container.appendChild(root);
    this.root = root;

    const byId = (id) => root.querySelector(`#${id}`);
    this.dom = {
      lobbyScreen: byId('pr-screen-lobby'),
      playScreen: byId('pr-screen-playing'),
      resultScreen: byId('pr-screen-result'),
      muteBtn: byId('pr-mute-btn'),
      muteIcon: byId('pr-mute-icon'),
      muteLabel: byId('pr-mute-label'),
      filterTabs: byId('pr-filter-tabs'),
      songList: byId('pr-song-list'),
      speedChips: byId('pr-speed-chips'),
      modeChips: byId('pr-mode-chips'),
      startBtn: byId('pr-start-btn'),
      pauseBtn: byId('pr-pause-btn'),
      hudTitle: byId('pr-hud-title'),
      hudMeta: byId('pr-hud-meta'),
      hudScore: byId('pr-hud-score'),
      hudAcc: byId('pr-hud-acc'),
      progressFill: byId('pr-progress-fill'),
      canvasWrap: byId('pr-canvas-wrap'),
      canvas: byId('pr-canvas'),
      countdown: byId('pr-countdown'),
      comboWrap: byId('pr-combo-wrap'),
      comboNum: byId('pr-combo-num'),
      judgeText: byId('pr-judge-text'),
      padBar: byId('pr-pad-bar'),
      pads: Array.from(root.querySelectorAll('.pr-lane-pad')),
      pauseModal: byId('pr-pause-modal'),
      pauseSong: byId('pr-pause-song'),
      resumeBtn: byId('pr-resume-btn'),
      restartBtn: byId('pr-restart-btn'),
      toLobbyBtn: byId('pr-to-lobby-btn'),
      resultSong: byId('pr-result-song'),
      badgeFc: byId('pr-badge-fc'),
      badgeRecord: byId('pr-badge-record'),
      resultGrade: byId('pr-result-grade'),
      resultScore: byId('pr-result-score'),
      resultCombo: byId('pr-result-combo'),
      resultAcc: byId('pr-result-acc'),
      countPerfect: byId('pr-count-perfect'),
      countGreat: byId('pr-count-great'),
      countGood: byId('pr-count-good'),
      countMiss: byId('pr-count-miss'),
      retryBtn: byId('pr-retry-btn'),
      resultLobbyBtn: byId('pr-result-lobby-btn')
    };

    this.canvas = this.dom.canvas;
    this.ctx = this.canvas.getContext('2d');
  }

  /* ────────────── 로비 렌더링 ────────────── */

  getFilteredSongs() {
    if (this.categoryFilter === 'all') return this.songs;
    return this.songs.filter((song) => getSongCategory(song) === this.categoryFilter);
  }

  renderFilterTabs() {
    const wrap = this.dom.filterTabs;
    if (!wrap) return;
    wrap.innerHTML = '';

    const totalCount = this.songs.length;
    const classicCount = this.songs.filter((song) => getSongCategory(song) === 'classic').length;
    const originalCount = totalCount - classicCount;

    const tabs = [
      { id: 'all', label: `전체 (${totalCount})` },
      { id: 'classic', label: `🎼 명곡 (${classicCount})` },
      { id: 'original', label: `✨ 오리지널 (${originalCount})` }
    ];

    tabs.forEach((tab) => {
      const isActive = this.categoryFilter === tab.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pr-filter-tab${isActive ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('aria-controls', 'pr-song-list');
      btn.textContent = tab.label;
      btn.addEventListener('click', () => {
        if (this.categoryFilter === tab.id) return;
        this.categoryFilter = tab.id;
        const filtered = this.getFilteredSongs();
        if (filtered.length > 0 && !filtered.some((s) => s.id === this.selectedSongId)) {
          this.selectedSongId = filtered[0].id;
        }
        this.renderFilterTabs();
        this.renderSongList();
      });
      wrap.appendChild(btn);
    });
  }

  renderSongList() {
    const listEl = this.dom.songList;
    if (!listEl) return;
    listEl.innerHTML = '';

    const filteredSongs = this.getFilteredSongs();
    if (filteredSongs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'pr-song-empty';
      empty.textContent = '해당 분류에 등록된 곡이 없습니다.';
      listEl.appendChild(empty);
      return;
    }

    filteredSongs.forEach((song) => {
      const record = this.records[song.id];
      const isSelected = song.id === this.selectedSongId;
      const isPreviewLoading = this.previewLoadingId === song.id;
      const isPreviewPlaying = this.previewSongId === song.id;
      const isClassic = getSongCategory(song) === 'classic';

      const card = document.createElement('div');
      card.className = `pr-song-card${isSelected ? ' selected' : ''}`;
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', String(isSelected));
      card.tabIndex = 0;
      card.dataset.songId = song.id;

      if (song.accentColor) {
        card.style.setProperty('--pr-song-accent', song.accentColor);
      }

      const accent = document.createElement('div');
      accent.className = 'pr-song-accent';

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = `pr-preview-btn${isPreviewLoading ? ' loading' : ''}${isPreviewPlaying ? ' playing' : ''}`;
      previewBtn.setAttribute('aria-label', `${song.title} 미리 듣기`);
      previewBtn.setAttribute('aria-pressed', String(isPreviewPlaying || isPreviewLoading));
      previewBtn.textContent = isPreviewLoading ? '⏳' : (isPreviewPlaying ? '■' : '▶');
      previewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.togglePreview(song);
      });

      const main = document.createElement('div');
      main.className = 'pr-song-main';

      const top = document.createElement('div');
      top.className = 'pr-song-top';

      const title = document.createElement('span');
      title.className = 'pr-song-title';
      title.textContent = song.title;

      top.appendChild(title);

      const subText = song.subtitle || (isClassic ? (song.composer || song.artist || '') : '');
      if (subText) {
        const sub = document.createElement('span');
        sub.className = 'pr-song-sub';
        sub.textContent = subText;
        top.appendChild(sub);
      }

      const badges = document.createElement('div');
      badges.className = 'pr-song-badges';

      if (isClassic) {
        const classicBadge = document.createElement('span');
        classicBadge.className = 'pr-badge pr-badge-classic';
        classicBadge.textContent = '🎼 명곡';
        badges.appendChild(classicBadge);
      }

      const diffBadge = document.createElement('span');
      diffBadge.className = 'pr-badge pr-badge-diff';
      const levelText = song.level ? ` Lv.${song.level}` : '';
      diffBadge.textContent = `${song.difficulty || '보통'}${levelText}`;

      const bpmBadge = document.createElement('span');
      bpmBadge.className = 'pr-badge pr-badge-bpm';
      bpmBadge.textContent = `${song.bpm} BPM`;

      badges.appendChild(diffBadge);
      badges.appendChild(bpmBadge);

      if (song.tag) {
        const tagBadge = document.createElement('span');
        tagBadge.className = 'pr-badge pr-badge-tag';
        tagBadge.textContent = song.tag;
        badges.appendChild(tagBadge);
      }

      main.appendChild(top);
      main.appendChild(badges);

      const recWrap = document.createElement('div');
      recWrap.className = 'pr-song-record';

      const gradeEl = document.createElement('span');
      gradeEl.className = `pr-record-grade${record && record.grade ? ` grade-${record.grade}` : ''}`;
      gradeEl.textContent = record && record.grade ? record.grade : '-';

      const scoreEl = document.createElement('span');
      scoreEl.className = 'pr-record-score';
      scoreEl.textContent = record && record.score > 0
        ? `${formatNumber(record.score)}점`
        : '기록 없음';

      recWrap.appendChild(gradeEl);
      recWrap.appendChild(scoreEl);

      card.appendChild(accent);
      card.appendChild(previewBtn);
      card.appendChild(main);
      card.appendChild(recWrap);

      card.addEventListener('click', () => {
        this.selectedSongId = song.id;
        this.renderSongList();
      });

      card.addEventListener('keydown', (e) => {
        if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          this.selectedSongId = song.id;
          this.renderSongList();
        }
      });

      listEl.appendChild(card);
    });
  }

  async togglePreview(song) {
    if (!this.alive || !song || this.screen !== 'lobby') return;

    // 이미 같은 곡이 미리 듣기 중이거나 로딩 중이면 정지한다
    if (this.previewSongId === song.id || this.previewLoadingId === song.id) {
      this.stopPreview();
      return;
    }

    this.stopPreview();
    const myPreviewSession = ++this.previewSession;
    this.selectedSongId = song.id;
    this.previewLoadingId = song.id;
    this.renderSongList();

    // 사용자 제스처 컨텍스트 안에서 동기적으로 오디오 잠금을 해제한다
    if (this.audio) {
      this.audio.unlock();
    }

    try {
      if (this.audio) {
        await this.audio.prepare(song);
      }
    } catch (e) {
      console.error('미리 듣기 오디오를 준비하지 못했습니다.', e);
    }

    if (!this.alive || myPreviewSession !== this.previewSession || this.screen !== 'lobby') {
      return;
    }

    this.previewLoadingId = null;
    this.previewSongId = song.id;
    this.renderSongList();

    if (this.audio) {
      this.audio.startPreview(song, {
        durationSec: PREVIEW_DURATION_SEC,
        onEnded: () => {
          if (!this.alive || myPreviewSession !== this.previewSession) return;
          this.previewSongId = null;
          if (this.screen === 'lobby') {
            this.renderSongList();
          }
        }
      });
    }
  }

  stopPreview() {
    this.previewSession += 1;
    const hadPreview = this.previewSongId !== null || this.previewLoadingId !== null;
    this.previewSongId = null;
    this.previewLoadingId = null;

    if (this.audio && this.screen === 'lobby') {
      this.audio.stop();
    }

    if (hadPreview && this.alive && this.screen === 'lobby') {
      this.renderSongList();
    }
  }

  renderSpeedChips() {
    const wrap = this.dom.speedChips;
    if (!wrap) return;
    wrap.innerHTML = '';

    SPEED_OPTIONS.forEach((spd) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `pr-speed-chip${this.speed === spd ? ' active' : ''}`;
      chip.textContent = `${spd.toFixed(spd % 1 === 0 ? 1 : 2).replace(/\.00$/, '.0')}x`;
      chip.setAttribute('aria-pressed', String(this.speed === spd));
      chip.addEventListener('click', () => {
        this.speed = spd;
        saveSpeed(spd);
        this.renderSpeedChips();
      });
      wrap.appendChild(chip);
    });
  }

  renderSoundModeChips() {
    const wrap = this.dom.modeChips;
    if (!wrap) return;
    wrap.innerHTML = '';

    SOUND_MODE_OPTIONS.forEach((opt) => {
      const isActive = this.soundMode === opt.id;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `pr-mode-chip${isActive ? ' active' : ''}`;
      chip.textContent = opt.label;
      chip.setAttribute('aria-pressed', String(isActive));
      chip.addEventListener('click', () => {
        this.soundMode = opt.id;
        saveSoundMode(opt.id);
        if (this.audio && typeof this.audio.setSoundMode === 'function') {
          this.audio.setSoundMode(opt.id);
        }
        this.renderSoundModeChips();
      });
      wrap.appendChild(chip);
    });
  }

  updateMuteButton() {
    const muted = this.audio ? this.audio.isMuted() : false;
    if (!this.dom.muteBtn) return;
    this.dom.muteBtn.classList.toggle('muted', muted);
    this.dom.muteBtn.setAttribute('aria-pressed', String(muted));
    this.dom.muteIcon.textContent = muted ? '🔇' : '🔊';
    this.dom.muteLabel.textContent = muted ? '음소거' : '소리 켜짐';
  }

  /* ────────────── 이벤트 바인딩 ────────────── */

  bindEvents() {
    this.dom.muteBtn.addEventListener('click', () => {
      if (!this.audio) return;
      this.audio.setMuted(!this.audio.isMuted());
      this.updateMuteButton();
    });

    this.dom.startBtn.addEventListener('click', () => {
      // 사용자 제스처 컨텍스트 안에서 동기적으로 오디오 잠금을 해제한다
      if (this.audio) this.audio.unlock();
      this.startSelectedSong();
    });

    this.dom.pauseBtn.addEventListener('click', () => {
      this.pauseGame();
    });

    this.dom.resumeBtn.addEventListener('click', () => {
      this.resumeGame();
    });

    this.dom.restartBtn.addEventListener('click', () => {
      this.restartSong();
    });

    this.dom.toLobbyBtn.addEventListener('click', () => {
      this.returnToLobby();
    });

    this.dom.retryBtn.addEventListener('click', () => {
      this.restartSong();
    });

    this.dom.resultLobbyBtn.addEventListener('click', () => {
      this.returnToLobby();
    });

    this.dom.pads.forEach((pad) => {
      pad.addEventListener('pointerdown', this.handlePadPointerDown);
      pad.addEventListener('pointerup', this.handlePadPointerUp);
      pad.addEventListener('pointercancel', this.handlePadPointerCancel);
      pad.addEventListener('pointerleave', this.handlePadPointerUp);
    });

    // 오락실의 ESC 닫기 리스너보다 먼저 받도록 캡처 단계로 등록한다
    window.addEventListener('keydown', this.handleKeyDown, true);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    if (typeof ResizeObserver !== 'undefined') {
      // ResizeObserver 루프 경고 방지를 위해 rAF로 한 프레임 뒤 리사이즈한다
      this.resizeObserver = new ResizeObserver(this.scheduleCanvasResize);
      this.resizeObserver.observe(this.dom.canvasWrap);
    }
    window.addEventListener('resize', this.syncCanvasSize);
  }

  unbindEvents() {
    if (this.dom.pads) {
      this.dom.pads.forEach((pad) => {
        pad.removeEventListener('pointerdown', this.handlePadPointerDown);
        pad.removeEventListener('pointerup', this.handlePadPointerUp);
        pad.removeEventListener('pointercancel', this.handlePadPointerCancel);
        pad.removeEventListener('pointerleave', this.handlePadPointerUp);
      });
    }

    window.removeEventListener('keydown', this.handleKeyDown, true);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('resize', this.syncCanvasSize);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  /* ────────────── 화면 전환 & 게임 흐름 ────────────── */

  showScreen(name) {
    this.screen = name;
    this.dom.lobbyScreen.classList.toggle('hidden', name !== 'lobby');
    this.dom.playScreen.classList.toggle('hidden', name !== 'playing');
    this.dom.resultScreen.classList.toggle('hidden', name !== 'result');
    this.root.scrollTop = 0;
    if (this.container) this.container.scrollTop = 0;

    if (name === 'playing') {
      this.syncCanvasSize();
    }
  }

  async startSelectedSong() {
    if (this.isStarting) return;
    const song = getSongById(this.selectedSongId) || this.songs[0];
    if (!song) return;
    await this.startSong(song);
  }

  async startSong(song) {
    if (!this.alive || this.isStarting) return;
    this.stopPreview();
    this.isStarting = true;
    const mySession = ++this.session;
    this.clearTimers();
    this.resetInputStates();

    if (this.dom.startBtn) {
      this.dom.startBtn.disabled = true;
      this.dom.startBtn.textContent = '악기 준비 중...';
    }

    try {
      if (this.audio) {
        this.audio.stop();
        await this.audio.prepare(song);
      }
    } catch (e) {
      console.error('곡 오디오를 준비하지 못했습니다.', e);
    }

    if (!this.alive || mySession !== this.session) return;

    if (this.dom.startBtn) {
      this.dom.startBtn.disabled = false;
      this.dom.startBtn.textContent = '연주 시작';
    }

    this.currentSong = song;
    this.engine = new RhythmEngine(song);
    this.paused = false;
    this.finishScheduled = false;
    this.isStarting = false;

    // 시각 이펙트 초기화
    this.particles = [];
    this.rings = [];
    this.laneBeamAlpha.fill(0);
    this.lanePulse.fill(0);
    this.holdSparkleAccum.fill(0);
    this.lastComboShown = 0;

    // HUD 초기화
    this.dom.hudTitle.textContent = song.title;
    this.dom.hudMeta.textContent = `${song.difficulty || '보통'} · ${song.bpm} BPM · ${this.speed}x`;
    this.dom.pauseSong.textContent = song.title;
    this.dom.hudScore.textContent = '0';
    this.dom.hudAcc.textContent = '100.0%';
    this.dom.progressFill.style.width = '0%';
    this.dom.pauseModal.classList.add('hidden');
    this.dom.comboWrap.classList.remove('visible', 'pop');
    this.dom.judgeText.className = 'pr-judge-text';
    this.dom.judgeText.textContent = '';
    this.dom.countdown.classList.remove('visible');
    this.dom.countdown.textContent = '';

    this.showScreen('playing');

    if (this.audio) {
      if (typeof this.audio.setSoundMode === 'function') {
        this.audio.setSoundMode(this.soundMode);
      }
      this.audio.start(song, LEAD_IN_SEC, { soundMode: this.soundMode });
    }
  }

  pauseGame() {
    if (this.screen !== 'playing' || this.paused || this.finishScheduled) return;
    this.paused = true;
    this.resetInputStates();
    if (this.audio) {
      this.audio.pause();
    }
    this.dom.pauseModal.classList.remove('hidden');
  }

  resumeGame() {
    if (this.screen !== 'playing' || !this.paused) return;
    this.paused = false;
    this.dom.pauseModal.classList.add('hidden');
    if (this.audio) {
      this.audio.resume();
    }
    this.lastFrameTime = performance.now();
  }

  restartSong() {
    if (!this.currentSong) return;
    this.dom.pauseModal.classList.add('hidden');
    this.paused = false;
    this.startSong(this.currentSong);
  }

  returnToLobby() {
    this.session += 1;
    this.clearTimers();
    this.resetInputStates();
    this.paused = false;
    this.isStarting = false;
    this.finishScheduled = false;
    if (this.audio) {
      this.audio.stop();
    }
    this.engine = null;
    this.dom.pauseModal.classList.add('hidden');
    this.records = loadAllScores() || {};
    this.renderFilterTabs();
    this.renderSongList();
    this.renderSoundModeChips();
    this.showScreen('lobby');
  }

  finishSong() {
    if (!this.alive || this.screen !== 'playing' || !this.engine || !this.currentSong) return;

    this.resetInputStates();
    if (this.audio) {
      this.audio.stop();
    }

    const summary = this.engine.getSummary();
    const saved = saveSongRecord(this.currentSong.id, summary) || { isNewBest: false };
    this.records = loadAllScores() || {};

    if (this.audio) {
      this.audio.playClear(summary.grade);
    }

    // 결과 화면 채우기
    this.dom.resultSong.textContent = this.currentSong.title;
    this.dom.badgeFc.classList.toggle('hidden', !summary.isFullCombo);
    this.dom.badgeRecord.classList.toggle('hidden', !saved.isNewBest);

    const grade = summary.grade || 'D';
    this.dom.resultGrade.textContent = grade;
    this.dom.resultGrade.className = `pr-grade-circle grade-${grade}`;

    this.dom.resultScore.textContent = formatNumber(summary.score);
    this.dom.resultCombo.textContent = formatNumber(summary.maxCombo);
    this.dom.resultAcc.textContent = `${Number(summary.accuracy || 0).toFixed(1)}%`;

    const counts = summary.counts || { perfect: 0, great: 0, good: 0, miss: 0 };
    this.dom.countPerfect.textContent = formatNumber(counts.perfect);
    this.dom.countGreat.textContent = formatNumber(counts.great);
    this.dom.countGood.textContent = formatNumber(counts.good);
    this.dom.countMiss.textContent = formatNumber(counts.miss);

    this.showScreen('result');
  }

  /* ────────────── 입력 처리 ────────────── */

  handleKeyDown(e) {
    if (e.code === 'Escape') {
      // 플레이 중에만 ESC를 가로챈다. 그 외 화면에서는 오락실이 게임 창을 닫는다
      if (this.screen === 'playing') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        // 키를 누르고 있을 때의 반복 입력은 전달만 막고 토글하지 않는다
        if (e.repeat) return;
        if (this.paused) this.resumeGame();
        else this.pauseGame();
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;
    if (e.repeat) return;

    const lane = KEY_TO_LANE[e.code];
    if (lane === undefined) return;
    e.preventDefault();

    if (!this.keyDownLanes.has(lane)) {
      this.keyDownLanes.add(lane);
      this.syncLaneInput(lane, true);
    }
  }

  handleKeyUp(e) {
    const lane = KEY_TO_LANE[e.code];
    if (lane === undefined) return;

    if (this.keyDownLanes.has(lane)) {
      this.keyDownLanes.delete(lane);
      this.syncLaneInput(lane, false);
    }
  }

  handlePadPointerDown(e) {
    if (this.screen !== 'playing' || this.paused) return;
    e.preventDefault();
    const pad = e.currentTarget;
    const lane = Number(pad.dataset.lane);
    if (!Number.isInteger(lane) || lane < 0 || lane >= LANE_COUNT) return;

    if (typeof pad.setPointerCapture === 'function') {
      try {
        pad.setPointerCapture(e.pointerId);
      } catch (err) {
        // 일부 환경에서 캡처가 불가해도 정상 동작한다
      }
    }

    this.pointerLaneMap.set(e.pointerId, lane);
    this.syncLaneInput(lane, true);
  }

  handlePadPointerUp(e) {
    if (!this.pointerLaneMap.has(e.pointerId)) return;
    // 포인터 캡처 중이 아닌 pointerleave 시에도 안전하게 해제한다
    if (e.type === 'pointerleave' && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
      return;
    }
    const lane = this.pointerLaneMap.get(e.pointerId);
    this.pointerLaneMap.delete(e.pointerId);
    this.syncLaneInput(lane, false);
  }

  handlePadPointerCancel(e) {
    if (!this.pointerLaneMap.has(e.pointerId)) return;
    const lane = this.pointerLaneMap.get(e.pointerId);
    this.pointerLaneMap.delete(e.pointerId);
    this.syncLaneInput(lane, false);
  }

  handleVisibilityChange() {
    if (document.hidden) {
      if (this.screen === 'playing' && !this.paused) {
        this.pauseGame();
      } else if (this.screen === 'lobby') {
        this.stopPreview();
      }
    }
  }

  handleWindowBlur() {
    if (this.screen === 'playing' && !this.paused) {
      this.resetInputStates();
    }
  }

  isLaneHeldByAnyInput(lane) {
    if (this.keyDownLanes.has(lane)) return true;
    for (const mappedLane of this.pointerLaneMap.values()) {
      if (mappedLane === lane) return true;
    }
    return false;
  }

  syncLaneInput(lane, isPressAttempt) {
    const nowHeld = this.isLaneHeldByAnyInput(lane);
    const wasHeld = this.activeLanes[lane];

    if (isPressAttempt && !wasHeld && nowHeld) {
      this.activeLanes[lane] = true;
      this.setPadActive(lane, true);
      this.onLanePress(lane);
    } else if (!isPressAttempt && wasHeld && !nowHeld) {
      this.activeLanes[lane] = false;
      this.setPadActive(lane, false);
      this.onLaneRelease(lane);
    }
  }

  resetInputStates() {
    const songTime = this.getSongTimeSafe();
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      if (this.activeLanes[lane] && this.engine && !this.paused) {
        this.engine.releaseLane(lane, songTime);
      }
      this.activeLanes[lane] = false;
      this.setPadActive(lane, false);
    }
    this.keyDownLanes.clear();
    this.pointerLaneMap.clear();
  }

  setPadActive(lane, active) {
    const pad = this.dom.pads && this.dom.pads[lane];
    if (pad) {
      pad.classList.toggle('active', active);
    }
  }

  getSongTimeSafe() {
    if (this.audio) {
      return this.audio.getSongTime();
    }
    return 0;
  }

  onLanePress(lane) {
    this.laneBeamAlpha[lane] = 1;
    this.lanePulse[lane] = 1;

    if (!this.engine || this.paused) return;
    const songTime = this.getSongTimeSafe();
    const result = this.engine.pressLane(lane, songTime);

    if (result) {
      this.applyJudgementFeedback(result.type, result.lane, true, result.note, false);
    } else if (this.audio) {
      this.audio.playTap(lane);
    }
  }

  onLaneRelease(lane) {
    if (!this.engine || this.paused) return;
    const songTime = this.getSongTimeSafe();
    const result = this.engine.releaseLane(lane, songTime);

    if (result) {
      this.applyJudgementFeedback(
        result.type,
        result.lane,
        true,
        result.note || null,
        Boolean(result.isHoldEnd)
      );
    }
  }

  /* ────────────── 판정 피드백 & 이펙트 ────────────── */

  applyJudgementFeedback(type, lane, playSound, note = null, isHoldEnd = false) {
    if (type === 'HOLD_TICK') {
      if (playSound && this.audio) {
        this.audio.playHoldTick(lane);
      }
      this.spawnHitEffect(lane, 'PERFECT', true);
      return;
    }

    if (playSound && this.audio) {
      if (isHoldEnd) {
        if (type === 'MISS') {
          this.audio.playHit('MISS', lane);
        } else {
          this.audio.playHoldTick(lane);
        }
      } else {
        this.audio.playHit(type, lane, note ? note.sound : null);
      }
    }

    if (type !== 'MISS') {
      this.spawnHitEffect(lane, type, false);
    }

    this.showJudgeText(type);
    this.updateComboDisplay();
    this.updateHudNumbers();
  }

  showJudgeText(type) {
    const el = this.dom.judgeText;
    if (!el) return;

    el.textContent = type;
    el.className = `pr-judge-text visible judge-${type}`;
    // 애니메이션 재시작을 위해 강제 리플로우
    void el.offsetWidth;
    el.classList.add('pop');

    if (this.judgeHideTimer) {
      clearTimeout(this.judgeHideTimer);
      this.timers.delete(this.judgeHideTimer);
    }
    this.judgeHideTimer = this.later(() => {
      if (this.dom.judgeText) {
        this.dom.judgeText.classList.remove('visible', 'pop');
      }
      this.judgeHideTimer = null;
    }, JUDGE_DISPLAY_MS);
  }

  updateComboDisplay() {
    if (!this.engine || !this.dom.comboWrap) return;
    const combo = this.engine.combo || 0;

    if (combo >= 2) {
      this.dom.comboNum.textContent = String(combo);
      this.dom.comboWrap.classList.add('visible');
      if (combo !== this.lastComboShown) {
        this.dom.comboWrap.classList.remove('pop');
        void this.dom.comboWrap.offsetWidth;
        this.dom.comboWrap.classList.add('pop');
      }
    } else {
      this.dom.comboWrap.classList.remove('visible', 'pop');
    }
    this.lastComboShown = combo;
  }

  updateHudNumbers() {
    if (!this.engine) return;
    this.dom.hudScore.textContent = formatNumber(this.engine.score);
    const acc = this.engine.getAccuracy();
    this.dom.hudAcc.textContent = `${Number(acc).toFixed(1)}%`;
  }

  spawnHitEffect(lane, judgeType, isHoldTick) {
    const laneW = this.canvasWidth / LANE_COUNT;
    const cx = laneW * (lane + 0.5);
    const cy = this.canvasHeight * JUDGE_LINE_RATIO;
    const theme = LANE_THEMES[lane] || LANE_THEMES[0];
    const color = judgeType === 'PERFECT' ? theme.main : (JUDGE_COLORS[judgeType] || theme.main);

    if (this.rings.length < RING_MAX) {
      this.rings.push({
        x: cx,
        y: cy,
        radius: isHoldTick ? 12 : 16,
        maxRadius: isHoldTick ? laneW * 0.42 : laneW * 0.62,
        alpha: isHoldTick ? 0.65 : 0.9,
        lineWidth: isHoldTick ? 2.5 : 4,
        color
      });
    }

    const count = isHoldTick ? 4 : (judgeType === 'PERFECT' ? 11 : 7);
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= PARTICLE_MAX) break;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = (isHoldTick ? 70 : 105) + Math.random() * 145;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isHoldTick ? 45 : 30),
        size: (isHoldTick ? 3 : 4) + Math.random() * 4.5,
        alpha: 1,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.24,
        shape: i % 2 === 0 ? 'star' : 'circle',
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 8,
        color: i % 3 === 0 ? '#ffffff' : color
      });
    }
  }

  /* ────────────── 캔버스 크기 & 메인 루프 ────────────── */

  scheduleCanvasResize() {
    if (!this.alive || this.resizeRafId) return;
    this.resizeRafId = requestAnimationFrame(() => {
      this.resizeRafId = 0;
      if (this.alive) {
        this.syncCanvasSize();
      }
    });
  }

  syncCanvasSize() {
    if (!this.dom.canvasWrap || !this.canvas) return;
    const rect = this.dom.canvasWrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    this.canvasWidth = rect.width;
    this.canvasHeight = rect.height;

    const pixelW = Math.round(rect.width * this.dpr);
    const pixelH = Math.round(rect.height * this.dpr);

    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }
  }

  tick(now) {
    if (!this.alive) return;
    const dt = clamp(0, (now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    if (this.screen === 'playing' && this.engine && !this.paused) {
      this.updatePlaying(dt);
      this.renderCanvas(dt);
    } else if (this.screen === 'playing' && this.engine && this.paused) {
      this.renderCanvas(0);
    }

    this.rafId = requestAnimationFrame(this.tick);
  }

  updatePlaying(dt) {
    const songTime = this.getSongTimeSafe();
    const events = this.engine.update(songTime) || [];

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev.type === 'HOLD_TICK') {
        this.applyJudgementFeedback('HOLD_TICK', ev.lane, true);
      } else {
        this.applyJudgementFeedback(
          ev.type,
          ev.lane,
          ev.type !== 'MISS',
          ev.note || null,
          Boolean(ev.isHoldEnd)
        );
      }
    }

    // 리드인 카운트다운 표시
    if (songTime < 0) {
      const remain = Math.ceil(-songTime);
      this.dom.countdown.textContent = remain > 0 ? String(remain) : '';
      this.dom.countdown.classList.toggle('visible', remain > 0);
    } else {
      this.dom.countdown.classList.remove('visible');
    }

    // 진행률 바 업데이트
    const duration = this.currentSong && this.currentSong.durationSec > 0
      ? this.currentSong.durationSec
      : 1;
    const progress = clamp(0, (songTime / duration) * 100, 100);
    this.dom.progressFill.style.width = `${progress.toFixed(2)}%`;

    this.updateHudNumbers();
    this.updateComboDisplay();

    // 레인 빔 & 펄스 감쇠
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const pressed = this.activeLanes[lane] || Boolean(this.engine.lanePressed && this.engine.lanePressed[lane]);
      if (pressed) {
        this.laneBeamAlpha[lane] = Math.min(1, this.laneBeamAlpha[lane] + dt * 10);
      } else {
        this.laneBeamAlpha[lane] = Math.max(0, this.laneBeamAlpha[lane] - dt * 5.2);
      }
      this.lanePulse[lane] = Math.max(0, this.lanePulse[lane] - dt * 6);
    }

    // 홀드 중인 노트의 연속 반짝이 파티클
    const notes = this.engine.notes || [];
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      if (note.isHold && note.status === 'holding') {
        this.holdSparkleAccum[note.lane] += dt;
        if (this.holdSparkleAccum[note.lane] >= 0.085) {
          this.holdSparkleAccum[note.lane] = 0;
          this.spawnHitEffect(note.lane, 'PERFECT', true);
        }
      }
    }

    // 파티클 & 링 업데이트
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.rotation += p.rotSpeed * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 14);
      r.alpha -= dt * 2.8;
      if (r.alpha <= 0.02) {
        this.rings.splice(i, 1);
      }
    }

    // 곡 종료 처리
    if (this.engine.finished && !this.finishScheduled) {
      this.finishScheduled = true;
      this.later(() => this.finishSong(), FINISH_DELAY_MS);
    }
  }

  /* ────────────── 캔버스 렌더러 ────────────── */

  renderCanvas() {
    const ctx = this.ctx;
    if (!ctx || !this.engine) return;

    const w = this.canvasWidth;
    const h = this.canvasHeight;
    const laneW = w / LANE_COUNT;
    const judgeY = h * JUDGE_LINE_RATIO;
    const songTime = this.getSongTimeSafe();
    const visibleDuration = BASE_TRAVEL_SEC / this.speed;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. 부드러운 크림~파스텔 레인 배경
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#fffafc');
    bgGrad.addColorStop(0.55, '#faf7ff');
    bgGrad.addColorStop(1, '#f3f8ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. 4개 레인 배경 틴트 + 구분선 + 키 입력 파스텔 빔
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const x = lane * laneW;
      const theme = LANE_THEMES[lane];

      ctx.fillStyle = theme.bgTint;
      ctx.fillRect(x, 0, laneW, h);

      // 입력 빔
      const beamAlpha = this.laneBeamAlpha[lane];
      if (beamAlpha > 0.01) {
        const beamGrad = ctx.createLinearGradient(0, judgeY, 0, h * 0.14);
        beamGrad.addColorStop(0, theme.beam);
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.save();
        ctx.globalAlpha = beamAlpha;
        ctx.fillStyle = beamGrad;
        ctx.fillRect(x + 2, 0, laneW - 4, judgeY);
        ctx.restore();
      }

      if (lane > 0) {
        ctx.strokeStyle = 'rgba(202, 186, 224, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    }

    // 3. BPM 기반 박자 가이드라인
    this.drawBeatLines(ctx, w, judgeY, songTime, visibleDuration);

    // 4. 판정선 & 4개 타깃 링
    this.drawJudgeLine(ctx, w, laneW, judgeY);

    // 5. 롱노트 -> 단타 노트 순으로 그리기
    const notes = this.engine.notes || [];
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      if (note.isHold) {
        this.drawHoldNote(ctx, note, laneW, judgeY, songTime, visibleDuration);
      }
    }
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      if (!note.isHold) {
        this.drawTapNote(ctx, note, laneW, judgeY, songTime, visibleDuration);
      }
    }

    // 6. 타격 링 파동 & 별/동그라미 파티클
    this.drawEffects(ctx);

    ctx.restore();
  }

  drawBeatLines(ctx, w, judgeY, songTime, visibleDuration) {
    const bpm = this.currentSong && this.currentSong.bpm ? this.currentSong.bpm : 120;
    const beatSec = 60 / bpm;
    const minBeat = Math.max(0, Math.floor((songTime - 0.15) / beatSec));
    const maxBeat = Math.ceil((songTime + visibleDuration) / beatSec);

    for (let b = minBeat; b <= maxBeat; b++) {
      const beatTime = b * beatSec;
      const y = judgeY - ((beatTime - songTime) / visibleDuration) * judgeY;
      if (y < -4 || y > judgeY + 4) continue;

      const isMeasure = b % 4 === 0;
      ctx.strokeStyle = isMeasure
        ? 'rgba(186, 168, 218, 0.34)'
        : 'rgba(206, 194, 228, 0.18)';
      ctx.lineWidth = isMeasure ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  drawJudgeLine(ctx, w, laneW, judgeY) {
    // 판정선 수평 파스텔 라인
    const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
    lineGrad.addColorStop(0, '#ff9ebb');
    lineGrad.addColorStop(0.35, '#ffb88c');
    lineGrad.addColorStop(0.68, '#8ce0c5');
    lineGrad.addColorStop(1, '#b5a8ff');

    ctx.save();
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(0, judgeY);
    ctx.lineTo(w, judgeY);
    ctx.stroke();
    ctx.restore();

    // 각 레인 둥근 타깃 링
    const ringR = Math.min(laneW * 0.28, 22);
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const cx = laneW * (lane + 0.5);
      const theme = LANE_THEMES[lane];
      const pressed = this.activeLanes[lane] || Boolean(this.engine.lanePressed && this.engine.lanePressed[lane]);
      const scale = 1 + this.lanePulse[lane] * 0.14 + (pressed ? 0.06 : 0);
      const r = ringR * scale;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, judgeY, r, 0, Math.PI * 2);
      ctx.fillStyle = pressed ? theme.light : 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.lineWidth = pressed ? 3.5 : 2.5;
      ctx.strokeStyle = pressed ? theme.deep : theme.main;
      ctx.stroke();

      // 내부 작은 포인트 원
      ctx.beginPath();
      ctx.arc(cx, judgeY, r * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = pressed ? theme.deep : theme.light;
      ctx.fill();
      ctx.restore();
    }
  }

  drawTapNote(ctx, note, laneW, judgeY, songTime, visibleDuration) {
    if (note.status === 'hit') return;

    const timeDiff = note.timeSec - songTime;
    if (timeDiff > visibleDuration + 0.15 || timeDiff < -0.35) return;

    const y = judgeY - (timeDiff / visibleDuration) * judgeY;
    const theme = LANE_THEMES[note.lane] || LANE_THEMES[0];
    const noteW = laneW * NOTE_WIDTH_RATIO;
    const noteH = NOTE_HEIGHT;
    const x = note.lane * laneW + (laneW - noteW) / 2;
    const topY = y - noteH / 2;

    ctx.save();
    if (note.status === 'missed') {
      ctx.globalAlpha = 0.35;
    }

    // 부드러운 파스텔 그림자
    ctx.shadowColor = 'rgba(130, 108, 165, 0.22)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    // 알약 캡슐 본체
    const bodyGrad = ctx.createLinearGradient(x, topY, x, topY + noteH);
    bodyGrad.addColorStop(0, theme.light);
    bodyGrad.addColorStop(0.45, theme.main);
    bodyGrad.addColorStop(1, theme.deep);

    drawRoundedRect(ctx, x, topY, noteW, noteH, noteH / 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 테두리
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.stroke();

    // 상단 광택 하이라이트
    drawRoundedRect(ctx, x + 6, topY + 3, noteW - 12, noteH * 0.34, noteH * 0.2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fill();

    ctx.restore();
  }

  drawHoldNote(ctx, note, laneW, judgeY, songTime, visibleDuration) {
    if (note.status === 'hit') return;

    const endSec = note.endTimeSec || note.timeSec;
    const startDiff = note.timeSec - songTime;
    const endDiff = endSec - songTime;

    if (startDiff > visibleDuration + 0.15 || endDiff < -0.35) return;

    const theme = LANE_THEMES[note.lane] || LANE_THEMES[0];
    const isHolding = note.status === 'holding';
    const isMissed = note.status === 'missed';

    let headY = judgeY - (startDiff / visibleDuration) * judgeY;
    const tailY = judgeY - (endDiff / visibleDuration) * judgeY;

    // 홀드 중에는 머리 위치를 판정선에 고정한다
    if (isHolding) {
      headY = Math.min(headY, judgeY);
    }

    const clampedTop = Math.max(-24, Math.min(headY, tailY));
    const clampedBottom = Math.min(this.canvasHeight + 24, Math.max(headY, tailY));
    const ribbonH = Math.max(0, clampedBottom - clampedTop);

    const ribbonW = laneW * HOLD_WIDTH_RATIO;
    const ribbonX = note.lane * laneW + (laneW - ribbonW) / 2;
    const capW = laneW * NOTE_WIDTH_RATIO;
    const capX = note.lane * laneW + (laneW - capW) / 2;
    const capH = NOTE_HEIGHT * 0.9;

    ctx.save();
    if (isMissed) {
      ctx.globalAlpha = 0.32;
    }

    // 1. 반투명 파스텔 리본 바디
    if (ribbonH > 0) {
      const ribGrad = ctx.createLinearGradient(ribbonX, clampedTop, ribbonX + ribbonW, clampedTop);
      ribGrad.addColorStop(0, theme.ribbon);
      ribGrad.addColorStop(0.5, isHolding ? theme.light : 'rgba(255, 255, 255, 0.72)');
      ribGrad.addColorStop(1, theme.ribbon);

      drawRoundedRect(ctx, ribbonX, clampedTop, ribbonW, ribbonH, ribbonW / 2);
      ctx.fillStyle = ribGrad;
      ctx.fill();

      ctx.lineWidth = isHolding ? 2.5 : 1.5;
      ctx.strokeStyle = isHolding ? '#ffffff' : theme.main;
      ctx.stroke();

      // 홀드 중 진행 채움 빛줄기
      if (isHolding) {
        const innerW = ribbonW * 0.36;
        const innerX = note.lane * laneW + (laneW - innerW) / 2;
        drawRoundedRect(ctx, innerX, clampedTop + 4, innerW, Math.max(0, ribbonH - 8), innerW / 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fill();
      }
    }

    // 2. 끝 캡 (상단)
    if (tailY >= -capH && tailY <= this.canvasHeight + capH) {
      const tailCapW = ribbonW * 1.12;
      const tailCapH = 14;
      const tailCapX = note.lane * laneW + (laneW - tailCapW) / 2;
      drawRoundedRect(ctx, tailCapX, tailY - tailCapH / 2, tailCapW, tailCapH, tailCapH / 2);
      ctx.fillStyle = theme.main;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }

    // 3. 시작 캡 (하단)
    if (headY >= -capH && headY <= this.canvasHeight + capH) {
      const headGrad = ctx.createLinearGradient(capX, headY - capH / 2, capX, headY + capH / 2);
      headGrad.addColorStop(0, theme.light);
      headGrad.addColorStop(0.5, theme.main);
      headGrad.addColorStop(1, theme.deep);

      drawRoundedRect(ctx, capX, headY - capH / 2, capW, capH, capH / 2);
      ctx.fillStyle = headGrad;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      drawRoundedRect(ctx, capX + 6, headY - capH / 2 + 2.5, capW - 12, capH * 0.32, capH * 0.16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fill();
    }

    // 4. 홀드 중 판정선 반짝이는 오라 + 진행 원형 게이지
    if (isHolding) {
      const cx = note.lane * laneW + laneW / 2;
      const pulse = 1 + Math.sin(performance.now() * 0.018) * 0.12;
      const auraR = Math.min(laneW * 0.38, 30) * pulse;
      const auraGrad = ctx.createRadialGradient(cx, judgeY, 4, cx, judgeY, auraR);
      auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      auraGrad.addColorStop(0.5, theme.beam);
      auraGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, judgeY, auraR, 0, Math.PI * 2);
      ctx.fill();

      const progress = clamp(0, note.holdProgress || 0, 1);
      const gaugeR = Math.min(laneW * 0.31, 25);
      ctx.beginPath();
      ctx.arc(cx, judgeY, gaugeR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = theme.deep;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.restore();
  }

  drawEffects(ctx) {
    // 링 파동
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      ctx.save();
      ctx.globalAlpha = clamp(0, r.alpha, 1);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 별 & 동그라미 파티클
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      ctx.save();
      ctx.globalAlpha = clamp(0, p.alpha, 1);
      ctx.fillStyle = p.color;
      if (p.shape === 'star') {
        drawSparkleStar(ctx, p.x, p.y, p.size, p.size * 0.42, p.rotation);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
