// ============================================================================
// ⚾ KBO 올스타 프로야구 9회 (KBO All-Star Baseball 9 Innings)
// ============================================================================

import {
  POSITIONS,
  TEAMS,
  PITCH_TYPES,
  getPitchDurationSec,
  calculatePitchSpeedKmh,
  enableSpecialTeams
} from './data.js';
import { BaseballSoundManager } from './sound.js';
import {
  FIELD_COORDS,
  DEFAULT_FIELD_POSITIONS,
  getBaseWorldPos,
  getRunnerWorldPos,
  getPitchReleaseOffset,
  evaluatePitchTrajectory,
  drawUniformPlayer
} from './engine.js';

export const meta = {
  id: 'baseball',
  title: 'KBO 올스타 야구 (9이닝)',
  description: '10개 구단 190명 레전드 총출동! 구속·구종 무브먼트와 마우스 최적화 타격·주루·수비를 즐기는 9회 야구 게임',
  author: 'Antigravity Team',
  category: '스포츠 / 시뮬레이션',
  icon: '⚾',
  thumbnailColor: 'linear-gradient(135deg, #0284c7 0%, #1e3a8a 55%, #dc2626 100%)',
  responsive: true // 화면 크기를 스스로 맞추므로 확대용 무대를 쓰지 않는다
};

const SAVE_KEY = 'kbo_allstar_baseball_save_v1';
const BASE_LEAD_PROGRESS = 0.085;
const FENCE_HEIGHT = 18;

export class Game {
  constructor() {
    this.container = null;
    this.canvas = null;
    this.ctx = null;
    this.sound = new BaseballSoundManager();

    this.vWidth = 1280;
    this.vHeight = 720;

    // 타격 전 대기 상태 (클릭 시 투구 시작)
    this.waitingForBatterReady = true;

    // 초기 설정 및 경기 상태
    this.state = this.getInitialBlankState();

    // 실시간 인플레이 물리/시점 상태 (저장 불필요 일시 애니메이션)
    this.camera = {
      mode: 'PITCH_BAT', // 'PITCH_BAT' | 'FIELD_FOLLOW'
      x: 0,
      y: 95,
      zoom: 1.0,
      targetX: 0,
      targetY: 95,
      targetZoom: 1.0
    };

    // 마우스/터치 조준 좌표 (스트라이크존 정규화 좌표 -1.35 ~ +1.35)
    this.cursor = { nx: 0, ny: 0, canvasX: 480, canvasY: 290 };
    this.isBuntMode = false;
    this.pendingSteal = null;
    this.selectedRunnerSlot = 0; // 0: 미선택(타자주자 제어), 1: 선두주자, 2: 다음주자, 3: 다다음주자, 4: 네번째주자

    // 현재 투구 진행 데이터
    this.pitchAnim = null;
    // 스윙 애니메이션
    this.swingAnim = { active: false, progress: 0, time: 0, nx: 0, ny: 0 };
    // 필드 인플레이 데이터 (타구, 수비수, 주자, 송구)
    this.fieldPlay = null;
    // 전광판 알림 배너
    this.banner = { text: '', subText: '', color: '#facc15', timer: 0 };

    this.animId = null;
    this.lastTime = 0;
    this.aiTimer = null;

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onCanvasMouseDown = this.onCanvasMouseDown.bind(this);
    this.onContextMenu = this.onContextMenu.bind(this);
    this.loop = this.loop.bind(this);
  }

  getInitialBlankState() {
    return {
      setupDone: false,
      setupStep: 'DEVICE', // 'DEVICE' | 'DIFFICULTY' | 'TEAM' | 'LINEUP' | 'PITCHER' | 'ORDER'
      device: 'PC', // 'PC' | 'MOBILE'
      difficulty: 'NORMAL', // 'EASY' | 'NORMAL' | 'HARD'
      playerTeamCode: null,
      cpuTeamCode: null,
      legendTeamAdded: false,
      playerLineup: [0, 1, 2, 3, 4, 5, 6, 7, 8], // 플레이어 커스텀 타순 인덱스
      playerPitcherIdx: 0,
      cpuPitcherIdx: 0,
      usedPitchers: { player: [], cpu: [] }, // 이미 등판한 투수 인덱스(재등판 불가)
      isPlayerFirst: true, // true: 플레이어 선공(초), false: 플레이어 후공(말)

      // 경기 진행 데이터
      inning: 1,
      maxInnings: 9,
      isTop: true, // true: 초, false: 말
      balls: 0,
      strikes: 0,
      outs: 0,
      score: { away: 0, home: 0 },
      batterIdx: { away: 0, home: 0 },
      // 루상 주자 (null 또는 선수 객체: { batter, teamCode })
      bases: [null, null, null], // [1루, 2루, 3루]
      selectedPitchName: '포심 패스트볼',
      gameOver: false,
      winnerText: ''
    };
  }

  mount(container) {
    this.loadStyle();
    this.container = container;

    // 가로형 와이드 모달 활성화
    const modalEl = document.getElementById('game-modal');
    if (modalEl) {
      modalEl.classList.add('bb-landscape-modal');
    }

    this.initDOM();
    this.bindEvents();

    // 이전 플레이 데이터 확인 후 이어서 실행하거나 처음부터 시작
    const loaded = this.loadStateFromStorage();
    if (loaded && this.state.setupDone && !this.state.gameOver) {
      this.hideWizard();
      this.syncSelectedPitch();
      this.updateAllHUD();
      this.showBanner('이어하기 완료!', `${this.state.inning}회${this.state.isTop ? '초' : '말'} 경기를 이어서 진행합니다.`, '#38bdf8', 110);
      this.updateSituationBGM();
      this.scheduleNextActionIfNeeded();
    } else if (loaded && !this.state.setupDone) {
      this.renderSetupWizard();
      this.sound.playBGM('TITLE');
    } else {
      this.state = this.getInitialBlankState();
      this.renderSetupWizard();
      this.sound.playBGM('TITLE');
    }

    this.startLoop();
  }

  unmount() {
    this.sound.stopBGM();
    this.stopLoop();
    if (this.aiTimer) clearTimeout(this.aiTimer);
    this.unbindEvents();

    const modalEl = document.getElementById('game-modal');
    if (modalEl) {
      modalEl.classList.remove('bb-landscape-modal');
    }

    if (this.container) {
      this.container.innerHTML = '';
    }
  }

  loadStyle() {
    if (!document.getElementById('style-kbo-baseball')) {
      const link = document.createElement('link');
      link.id = 'style-kbo-baseball';
      link.rel = 'stylesheet';
      link.href = new URL('./style.css', import.meta.url).href;
      document.head.appendChild(link);
    }
  }

  // ==========================================================================
  // 저장 및 불러오기 (자동 저장 / 이어하기)
  // ==========================================================================
  saveStateToStorage() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('저장 실패:', e);
    }
  }

  loadStateFromStorage() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return false;
      this.state = { ...this.getInitialBlankState(), ...parsed };
      if (this.state.legendTeamAdded || this.state.playerTeamCode === 'L' || this.state.playerTeamCode === 'K' || this.state.playerTeamCode === 'DR' || this.state.playerTeamCode === 'NA' || this.state.setupStep === 'SPECIAL_TEAMS') {
        enableSpecialTeams();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  clearStorageAndRestart() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {}
    if (this.aiTimer) clearTimeout(this.aiTimer);
    this.pitchAnim = null;
    this.fieldPlay = null;
    this.isBuntMode = false;
    this.selectedRunnerSlot = 0;
    this.camera.mode = 'PITCH_BAT';
    this.state = this.getInitialBlankState();
    this.hideConfirmRestartModal();
    this.hidePitcherModal();
    this.renderSetupWizard();
    this.updateAllHUD();
    this.sound.playBGM('TITLE');
  }

  // ==========================================================================
  // DOM 초기화 및 이벤트 바인딩
  // ==========================================================================
  initDOM() {
    this.container.innerHTML = `
      <div class="bb-root" id="bb-root">
        <div class="bb-stage">
          <canvas id="bb-canvas" class="bb-canvas"></canvas>

          <!-- 1. 왼쪽 상단: 스코어보드 & 주자 현황판(다이아몬드 미니맵) -->
          <div class="bb-hud-topleft" id="bb-hud-topleft">
            <div class="bb-scoreboard">
              <div class="bb-sb-top">
                <span class="bb-inning-badge" id="bb-inning-txt">1회초</span>
                <span class="bb-diff-badge" id="bb-mode-txt">PC · 중간</span>
              </div>
              <div class="bb-sb-teams">
                <div class="bb-team-row">
                  <div class="bb-team-name-wrap">
                    <span class="bb-uniform-dot" id="bb-away-dot"></span>
                    <span id="bb-away-name">원정팀</span>
                  </div>
                  <span class="bb-team-score" id="bb-away-score">0</span>
                </div>
                <div class="bb-team-row">
                  <div class="bb-team-name-wrap">
                    <span class="bb-uniform-dot" id="bb-home-dot"></span>
                    <span id="bb-home-name">홈팀</span>
                  </div>
                  <span class="bb-team-score" id="bb-home-score">0</span>
                </div>
              </div>
              <div class="bb-bso-row">
                <div class="bb-bso-item">
                  <span style="color:#22c55e;">B</span>
                  <span class="bb-bso-dot" id="bb-b1"></span>
                  <span class="bb-bso-dot" id="bb-b2"></span>
                  <span class="bb-bso-dot" id="bb-b3"></span>
                </div>
                <div class="bb-bso-item">
                  <span style="color:#facc15;">S</span>
                  <span class="bb-bso-dot" id="bb-s1"></span>
                  <span class="bb-bso-dot" id="bb-s2"></span>
                </div>
                <div class="bb-bso-item">
                  <span style="color:#ef4444;">O</span>
                  <span class="bb-bso-dot" id="bb-o1"></span>
                  <span class="bb-bso-dot" id="bb-o2"></span>
                </div>
              </div>
            </div>

            <!-- 왼쪽 상단 주자 미니맵 -->
            <div class="bb-runner-minimap">
              <div class="bb-minimap-title">
                <span>주자 위치</span>
                <span id="bb-runner-sel-txt" style="color:#facc15;">타자제어</span>
              </div>
              <div class="bb-diamond-box">
                <div class="bb-base-node bb-base-2b" data-base="2" title="2루 (↑ 방향키 / 클릭 시 진루·송구·견제)"><span>2B</span></div>
                <div class="bb-base-node bb-base-3b" data-base="3" title="3루 (← 방향키 / 클릭 시 진루·송구·견제)"><span>3B</span></div>
                <div class="bb-base-node bb-base-1b" data-base="1" title="1루 (→ 방향키 / 클릭 시 진루·송구·견제)"><span>1B</span></div>
                <div class="bb-base-node bb-base-home" data-base="4" title="홈 (↓ 방향키 / 클릭 시 홈 진루·송구)"><span>H</span></div>
              </div>
              <div class="bb-minimap-hint" id="bb-minimap-hint">방향키(→,↑,←,↓): 베이스 진루/귀루</div>
            </div>
          </div>

          <!-- 2. 오른쪽 맨 위: 다시시작 버튼, 투수교체(ESC), 음소거 -->
          <div class="bb-hud-topright">
            <button class="bb-top-btn" id="bb-btn-sound" title="배경음악 및 효과음 켜기/끄기">🔊 사운드</button>
            <button class="bb-top-btn bb-btn-pitcher" id="bb-btn-pitcher" title="ESC 키를 눌러 투수를 교체합니다">⚾ 투수교체 (ESC)</button>
            <button class="bb-top-btn bb-btn-restart" id="bb-btn-restart" title="되물은 뒤 처음부터 다시 시작합니다">🔄 다시시작</button>
          </div>

          <!-- 3. 하단 선수 카드 & 마우스/키보드/터치 통합 액션바 -->
          <div class="bb-hud-bottom">
            <div class="bb-player-card" id="bb-pitcher-card">
              <div class="bb-pc-header">
                <span class="bb-pc-role" id="bb-p-role">투수</span>
                <span class="bb-pc-name" id="bb-p-name">-</span>
              </div>
              <div style="font-size:0.7rem; color:#94a3b8;" id="bb-p-handform">-</div>
              <div class="bb-pc-stats" id="bb-p-stats"></div>
            </div>

            <div class="bb-action-bar">
              <div class="bb-pitch-selector" id="bb-pitch-selector"></div>
              <div class="bb-quick-controls" id="bb-quick-controls"></div>
            </div>

            <div class="bb-player-card" id="bb-batter-card">
              <div class="bb-pc-header">
                <span class="bb-pc-role" id="bb-b-pos" style="background:rgba(250,204,21,0.2);color:#facc15;">타자</span>
                <span class="bb-pc-name" id="bb-b-name">-</span>
              </div>
              <div style="font-size:0.7rem; color:#94a3b8;" id="bb-b-desc">-</div>
              <div class="bb-pc-stats" id="bb-b-stats"></div>
            </div>
          </div>

          <!-- 4. 초기 설정 위저드 모달 (기기 -> 난이도 -> 구단 -> 선발투수 -> 선공/후공) -->
          <div class="bb-modal-backdrop" id="bb-wizard-modal">
            <div class="bb-wizard-card" id="bb-wizard-content"></div>
          </div>

          <!-- 5. 투수 교체 모달 (ESC) -->
          <div class="bb-modal-backdrop hidden" id="bb-pitcher-modal">
            <div class="bb-wizard-card" id="bb-pitcher-modal-content"></div>
          </div>

          <!-- 6. 오른쪽 맨 위 다시시작 되묻기 확인 모달 -->
          <div class="bb-modal-backdrop hidden" id="bb-restart-modal">
            <div class="bb-wizard-card bb-confirm-box">
              <div class="bb-wizard-title" style="justify-content:center;">🔄 처음부터 다시 시작할까요?</div>
              <p class="bb-wizard-sub" style="margin-top:4px;">
                현재 저장된 플레이 데이터가 모두 초기화되고<br/>맨 처음(기기 및 난이도 선택)부터 다시 시작합니다.
              </p>
              <div class="bb-btn-row">
                <button class="bb-btn bb-btn-danger" id="bb-confirm-restart-yes">네, 처음부터 다시 시작</button>
                <button class="bb-btn bb-btn-secondary" id="bb-confirm-restart-no">취소 (계속 플레이)</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('#bb-canvas');
    this.ctx = this.canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.vWidth * dpr;
    this.canvas.height = this.vHeight * dpr;
    this.ctx.scale(dpr, dpr);
  }

  bindEvents() {
    // 캡처 단계에서 ESC 키를 가로채어 오락실 모달이 닫히지 않고 투수 교체 창이 열리도록 처리
    window.addEventListener('keydown', this.onKeyDown, true);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onCanvasMouseDown);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);

    // 모바일 터치 대응
    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        if (!e.touches || !e.touches[0]) return;
        e.preventDefault();
        this.updateCursorFromClient(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );
    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || !e.touches[0]) return;
        e.preventDefault();
        this.updateCursorFromClient(e.touches[0].clientX, e.touches[0].clientY);
        this.handlePrimaryCanvasAction();
      },
      { passive: false }
    );

    // 우측 상단 버튼들
    this.container.querySelector('#bb-btn-restart').addEventListener('click', () => {
      this.showConfirmRestartModal();
    });
    this.container.querySelector('#bb-confirm-restart-yes').addEventListener('click', () => {
      this.clearStorageAndRestart();
    });
    this.container.querySelector('#bb-confirm-restart-no').addEventListener('click', () => {
      this.hideConfirmRestartModal();
    });

    this.container.querySelector('#bb-btn-pitcher').addEventListener('click', () => {
      this.togglePitcherModal();
    });

    const soundBtn = this.container.querySelector('#bb-btn-sound');
    soundBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      soundBtn.textContent = muted ? '🔇 음소거' : '🔊 사운드';
    });

    // 좌측 상단 미니맵 베이스 클릭 연동 (진루/귀루/도루/견제/송구)
    this.container.querySelectorAll('.bb-base-node').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        const baseNum = Number(node.getAttribute('data-base'));
        this.handleBaseDirectionInput(baseNum, e.shiftKey);
      });
    });
  }

  unbindEvents() {
    window.removeEventListener('keydown', this.onKeyDown, true);
  }

  // ==========================================================================
  // 초기 설정 위저드 (1.기기 -> 2.난이도 -> 3.구단 -> 4.선발투수 -> 5.공수)
  // ==========================================================================
  renderSetupWizard() {
    const modal = this.container.querySelector('#bb-wizard-modal');
    const content = this.container.querySelector('#bb-wizard-content');
    modal.classList.remove('hidden');

    if (!content._prevBound) {
      content._prevBound = true;
      content.addEventListener('click', (e) => {
        const prevBtn = e.target.closest('[data-prev-step]');
        if (!prevBtn) return;
        const prevStep = prevBtn.getAttribute('data-prev-step');
        this.selectedSwapOrderIdx = null;
        this.state.setupStep = prevStep;
        this.saveStateToStorage();
        this.renderSetupWizard();
      });
    }

    const step = this.state.setupStep;

    if (step === 'DEVICE') {
      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 1. 플레이 기기 선택</span>
          <span class="bb-wizard-sub">1 / 6 단계</span>
        </div>
        <p class="bb-wizard-sub">플레이하실 기기 환경을 선택해 주세요. 선택한 환경에 맞춰 마우스 및 터치 인터페이스가 최적화됩니다.</p>
        <div class="bb-choice-grid" style="margin-top:8px;">
          <div class="bb-choice-card" data-device="PC">
            <h4>💻 PC (마우스 + 키보드 최적화)</h4>
            <p>마우스 이동으로 배트 조준·투구 코스 지정 및 클릭 스윙/투구, 방향키·숫자키(1~4)·미니맵 클릭 주루/수비 지원</p>
          </div>
          <div class="bb-choice-card" data-device="MOBILE">
            <h4>📱 모바일 (터치 최적화)</h4>
            <p>화면 드래그 조준 및 원터치 스윙/번트/도루/슬라이딩/베이스 송구 버튼 최적화</p>
          </div>
        </div>
      `;
      content.querySelectorAll('[data-device]').forEach((el) => {
        el.addEventListener('click', () => {
          this.sound.init();
          this.sound.playBGM('TITLE');
          this.state.device = el.getAttribute('data-device');
          this.state.setupStep = 'DIFFICULTY';
          this.saveStateToStorage();
          this.renderSetupWizard();
        });
      });
      return;
    }

    if (step === 'DIFFICULTY') {
      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 2. 난이도 선택</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">2 / 6 단계</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="DEVICE" style="padding:4px 10px;font-size:0.75rem;">← 이전</button>
          </div>
        </div>
        <p class="bb-wizard-sub">경기의 난이도를 선택하세요. (쉬움 / 중간 / 어려움)</p>
        <div class="bb-choice-grid" style="margin-top:8px;">
          <div class="bb-choice-card" data-diff="EASY">
            <h4 style="color:#4ade80;">🌱 쉬움 (Easy)</h4>
            <p>배트 정타 판정이 넓어지고 컴퓨터 투수가 스트라이크 존 중심부 위주로 승부합니다.</p>
          </div>
          <div class="bb-choice-card" data-diff="NORMAL">
            <h4 style="color:#38bdf8;">⚖️ 중간 (Normal)</h4>
            <p>선수들의 실제 능력치와 구종 무브먼트가 표준 밸런스로 반영되는 정통 승부입니다.</p>
          </div>
          <div class="bb-choice-card" data-diff="HARD">
            <h4 style="color:#f87171;">🔥 어려움 (Hard)</h4>
            <p>컴퓨터가 보더라인 칼제구와 결정구 유인구를 구사하며 정교한 타격과 빠른 수비를 펼칩니다.</p>
          </div>
        </div>
      `;
      content.querySelectorAll('[data-diff]').forEach((el) => {
        el.addEventListener('click', () => {
          this.state.difficulty = el.getAttribute('data-diff');
          this.state.setupStep = 'TEAM';
          this.saveStateToStorage();
          this.renderSetupWizard();
        });
      });
      return;
    }

    if (step === 'TEAM') {
      const baseCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
      const teamCards = baseCodes
        .map((code) => TEAMS[code])
        .filter(Boolean)
        .map(
          (t) => `
          <div class="bb-choice-card" data-team="${t.code}" style="padding:10px;">
            <div class="bb-uniform-preview">
              <div class="bb-jersey-icon ${t.uniform.stripe ? 'striped' : ''}" style="background:${t.uniform.top};">
                <div class="bb-pants-bar" style="background:${t.uniform.bottom};"></div>
              </div>
              <div>
                <h4 style="font-size:0.86rem;">[${t.code}팀] ${t.name}</h4>
                <div style="font-size:0.65rem;color:#94a3b8;">${t.uniformDesc}</div>
              </div>
            </div>
            <p style="font-size:0.68rem;">
              평균 종합 <strong>${t.avgStats.total.toFixed(1)}</strong> (파워 ${t.avgStats.power} · 정확 ${t.avgStats.contact})<br/>
              에이스: <strong style="color:#38bdf8;">${t.pitchers[0].name}</strong> / 리드오프: <strong>${t.batters[0].name}</strong>
            </p>
          </div>
        `
        )
        .join('');

      const addCardHtml = `
        <div class="bb-choice-card" id="bb-btn-open-special-teams" style="padding:10px;border:2px dashed #facc15;background:rgba(250,204,21,0.08);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;">
          <div style="font-size:1.35rem;font-weight:900;color:#facc15;">＋</div>
          <h4 style="font-size:0.86rem;color:#facc15;margin-top:2px;">추가 +</h4>
          <p style="font-size:0.66rem;color:#fde047;">스페셜 / 추가 팀 창으로 이동</p>
        </div>
      `;

      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 3. 플레이어 구단 선택 (A팀 ~ J팀)</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">3 / 6 단계</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="DIFFICULTY" style="padding:4px 10px;font-size:0.75rem;">← 이전</button>
          </div>
        </div>
        <p class="bb-wizard-sub">플레이할 팀을 선택하거나, '추가 +'를 눌러 스페셜·추가 팀 창으로 이동하세요.</p>
        <div class="bb-team-grid">${teamCards}${addCardHtml}</div>
      `;

      content.querySelector('#bb-btn-open-special-teams')?.addEventListener('click', () => {
        enableSpecialTeams();
        this.state.legendTeamAdded = true;
        this.state.setupStep = 'SPECIAL_TEAMS';
        this.saveStateToStorage();
        this.renderSetupWizard();
      });

      content.querySelectorAll('[data-team]').forEach((el) => {
        el.addEventListener('click', () => {
          const chosen = el.getAttribute('data-team');
          this.state.playerTeamCode = chosen;
          this.state.teamSelectOrigin = 'TEAM';
          this.state.playerLineup = [0, 1, 2, 3, 4, 5, 6, 7, 8];

          // 컴퓨터 팀은 플레이어 팀과 겹치지 않게 랜덤 선택 (기본 A~J 팀 중 선택)
          const remaining = Object.keys(TEAMS).filter((k) => k !== chosen && baseCodes.includes(k));
          this.state.cpuTeamCode = remaining[Math.floor(Math.random() * remaining.length)];
          this.state.cpuPitcherIdx = Math.floor(Math.random() * 5);

          this.selectedSwapOrderIdx = null;
          this.state.setupStep = 'LINEUP';
          this.saveStateToStorage();
          this.renderSetupWizard();
        });
      });
      return;
    }

    if (step === 'SPECIAL_TEAMS') {
      enableSpecialTeams();
      const baseCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
      const specialTeams = Object.values(TEAMS).filter((t) => !baseCodes.includes(t.code));

      const specialCards = specialTeams
        .map((t) => {
          const sideAccentStyle = t.uniform.sideColor
            ? `border-left:5px solid ${t.uniform.sideColor};border-right:5px solid ${t.uniform.sideColor};`
            : '';
          const customStripeBg = t.uniform.stripeColor
            ? `background:${t.uniform.top};background-image:repeating-linear-gradient(90deg,transparent,transparent 4px,${t.uniform.stripeColor} 4px,${t.uniform.stripeColor} 6px);`
            : Array.isArray(t.uniform.topGradient)
              ? `background:linear-gradient(180deg,${t.uniform.topGradient[0]},${t.uniform.topGradient[1]});${sideAccentStyle}`
              : `background:${t.uniform.top};${sideAccentStyle}`;
          const pantsStripe = t.uniform.pantsStripeColor || t.uniform.stripeColor;
          const customPantsBg = pantsStripe
            ? `background:${t.uniform.bottom};background-image:repeating-linear-gradient(90deg,transparent,transparent 4px,${pantsStripe} 4px,${pantsStripe} 6px);`
            : `background:${t.uniform.bottom};`;
          return `
            <div class="bb-choice-card" data-special-team="${t.code}" style="padding:12px;border-color:#facc15;box-shadow:0 0 14px rgba(250,204,21,0.2);">
              <div class="bb-uniform-preview">
                <div class="bb-jersey-icon ${t.uniform.stripe && !t.uniform.stripeColor ? 'striped' : ''}" style="${customStripeBg}">
                  <div class="bb-pants-bar" style="${customPantsBg}"></div>
                </div>
                <div>
                  <h4 style="font-size:0.95rem;color:#facc15;">[${t.code}팀] ${t.name}</h4>
                  <div style="font-size:0.68rem;color:#94a3b8;">${t.uniformDesc}</div>
                </div>
              </div>
              <p style="font-size:0.72rem;margin-top:4px;">
                평균 종합 <strong style="color:#facc15;">${t.avgStats.total.toFixed(1)}</strong> (파워 ${t.avgStats.power} · 정확 ${t.avgStats.contact} · 수비 ${t.avgStats.defense} · 주력 ${t.avgStats.speed})<br/>
                에이스: <strong style="color:#38bdf8;">${t.pitchers[0].name}</strong> / 리드오프: <strong>${t.batters[0].name}</strong> · 4번: <strong>${t.batters[3].name}</strong>
              </p>
            </div>
          `;
        })
        .join('');

      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⭐ 추가 팀 / 스페셜 로스터 선택</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">추가 구단 목록</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="TEAM" style="padding:4px 10px;font-size:0.75rem;">← 이전 (기본 구단)</button>
          </div>
        </div>
        <p class="bb-wizard-sub">추가된 스페셜 팀을 선택하세요. 앞으로 새로운 팀들이 이곳에 계속 추가됩니다.</p>
        <div class="bb-choice-grid" style="margin-top:8px;">${specialCards}</div>
      `;

      content.querySelectorAll('[data-special-team]').forEach((el) => {
        el.addEventListener('click', () => {
          const chosen = el.getAttribute('data-special-team');
          this.state.playerTeamCode = chosen;
          this.state.teamSelectOrigin = 'SPECIAL_TEAMS';
          this.state.playerLineup = [0, 1, 2, 3, 4, 5, 6, 7, 8];

          // 컴퓨터 팀은 기본 A~J 팀 중 랜덤 선택
          const remaining = baseCodes.filter((k) => k !== chosen && TEAMS[k]);
          this.state.cpuTeamCode = remaining[Math.floor(Math.random() * remaining.length)];
          this.state.cpuPitcherIdx = Math.floor(Math.random() * 5);

          this.selectedSwapOrderIdx = null;
          this.state.setupStep = 'LINEUP';
          this.saveStateToStorage();
          this.renderSetupWizard();
        });
      });
      return;
    }

    if (step === 'LINEUP') {
      const prevTeamStep = this.state.teamSelectOrigin === 'SPECIAL_TEAMS' ? 'SPECIAL_TEAMS' : 'TEAM';
      const pTeam = TEAMS[this.state.playerTeamCode];
      const lineup = Array.isArray(this.state.playerLineup) && this.state.playerLineup.length === 9
        ? this.state.playerLineup
        : [0, 1, 2, 3, 4, 5, 6, 7, 8];
      this.state.playerLineup = lineup;

      const rowsHtml = lineup
        .map((origIdx, orderIdx) => {
          const b = pTeam.batters[origIdx];
          const posInfo = POSITIONS[b.pos] || { code: 'DH', name: '지명' };
          const isSelected = this.selectedSwapOrderIdx === orderIdx;
          return `
            <div class="bb-choice-card" data-lineup-idx="${orderIdx}" style="padding:6px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-direction:row;${isSelected ? 'border-color:#facc15;background:#1e3a8a;' : ''}">
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="display:inline-block;min-width:30px;text-align:center;padding:1px 5px;border-radius:6px;background:${isSelected ? '#facc15' : '#0f172a'};color:${isSelected ? '#0f172a' : '#38bdf8'};font-weight:900;font-size:0.74rem;flex-shrink:0;">${orderIdx + 1}번</span>
                  <strong style="font-size:0.86rem;color:#ffffff;">${b.name}</strong>
                  <span style="font-size:0.72rem;color:#38bdf8;font-weight:800;">${posInfo.name}(${posInfo.code})</span>
                  <span style="font-size:0.72rem;color:#fde047;font-weight:700;">파 ${b.power} · 정 ${b.contact} · 수 ${b.defense} · 주 ${b.speed}</span>
                </div>
                <div style="font-size:0.68rem;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.desc}</div>
              </div>
              <div style="display:flex;gap:3px;flex-shrink:0;">
                <button class="bb-btn bb-btn-secondary" data-move-up="${orderIdx}" style="padding:2px 6px;font-size:0.70rem;" ${orderIdx === 0 ? 'disabled' : ''}>▲</button>
                <button class="bb-btn bb-btn-secondary" data-move-down="${orderIdx}" style="padding:2px 6px;font-size:0.70rem;" ${orderIdx === 8 ? 'disabled' : ''}>▼</button>
              </div>
            </div>
          `;
        })
        .join('');

      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 4. 타자 라인업 및 타순 편성 (${pTeam.name})</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">4 / 6 단계</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="${prevTeamStep}" style="padding:4px 10px;font-size:0.75rem;">← 이전</button>
          </div>
        </div>
        <p class="bb-wizard-sub" style="margin-bottom:2px;">선수를 클릭해 다른 선수와 자리를 맞바꾸거나 ▲/▼ 버튼으로 타순을 조정하세요. (파:파워 · 정:정확 · 수:수비 · 주:주력)</p>
        <div style="display:grid;grid-template-rows:repeat(5, auto);grid-auto-flow:column;grid-template-columns:repeat(2, minmax(0, 1fr));gap:6px;margin-top:4px;">
          ${rowsHtml}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;">
          <button class="bb-btn bb-btn-secondary" data-prev-step="${prevTeamStep}">← 이전 (구단 선택)</button>
          <div style="display:flex;gap:8px;">
            <button class="bb-btn bb-btn-secondary" id="bb-lineup-reset">기본 타순 복원</button>
            <button class="bb-btn" id="bb-lineup-confirm" style="background:#22c55e;color:#0f172a;font-weight:900;">✅ 타순 확정 → 선발투수 선택</button>
          </div>
        </div>
      `;

      content.querySelectorAll('[data-move-up]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.getAttribute('data-move-up'));
          if (idx > 0) {
            [lineup[idx - 1], lineup[idx]] = [lineup[idx], lineup[idx - 1]];
            this.selectedSwapOrderIdx = null;
            this.saveStateToStorage();
            this.renderSetupWizard();
          }
        });
      });

      content.querySelectorAll('[data-move-down]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.getAttribute('data-move-down'));
          if (idx < 8) {
            [lineup[idx + 1], lineup[idx]] = [lineup[idx], lineup[idx + 1]];
            this.selectedSwapOrderIdx = null;
            this.saveStateToStorage();
            this.renderSetupWizard();
          }
        });
      });

      content.querySelectorAll('[data-lineup-idx]').forEach((card) => {
        card.addEventListener('click', () => {
          const idx = Number(card.getAttribute('data-lineup-idx'));
          if (this.selectedSwapOrderIdx === null || this.selectedSwapOrderIdx === undefined) {
            this.selectedSwapOrderIdx = idx;
          } else if (this.selectedSwapOrderIdx === idx) {
            this.selectedSwapOrderIdx = null;
          } else {
            const a = this.selectedSwapOrderIdx;
            [lineup[a], lineup[idx]] = [lineup[idx], lineup[a]];
            this.selectedSwapOrderIdx = null;
            this.saveStateToStorage();
          }
          this.renderSetupWizard();
        });
      });

      content.querySelector('#bb-lineup-reset')?.addEventListener('click', () => {
        this.state.playerLineup = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        this.selectedSwapOrderIdx = null;
        this.saveStateToStorage();
        this.renderSetupWizard();
      });

      content.querySelector('#bb-lineup-confirm')?.addEventListener('click', () => {
        this.selectedSwapOrderIdx = null;
        this.state.setupStep = 'PITCHER';
        this.saveStateToStorage();
        this.renderSetupWizard();
      });
      return;
    }

    if (step === 'PITCHER') {
      const pTeam = TEAMS[this.state.playerTeamCode];
      const cTeam = TEAMS[this.state.cpuTeamCode];
      const starters = pTeam.pitchers.slice(0, 5);

      const pitcherCards = starters
        .map(
          (p, idx) => `
          <div class="bb-choice-card" data-pidx="${idx}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:0.72rem;color:#38bdf8;font-weight:800;">${p.role} (${p.hand}·${p.form})</span>
              <span style="font-size:0.75rem;color:#facc15;font-weight:800;">구위 ${p.stuff} / 구속 ${p.velocity}</span>
            </div>
            <h4>${p.name}</h4>
            <p>${p.desc}</p>
            <p style="color:#38bdf8;font-size:0.68rem;">보유 구종: ${p.pitches.join(', ')}</p>
          </div>
        `
        )
        .join('');

      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 5. 선발투수 선택 (${pTeam.name})</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">5 / 6 단계 · 상대팀: ${cTeam.name} (선발: ${cTeam.pitchers[this.state.cpuPitcherIdx].name})</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="LINEUP" style="padding:4px 10px;font-size:0.75rem;">← 이전</button>
          </div>
        </div>
        <p class="bb-wizard-sub">경기에 선발 등판할 투수를 선택하세요. (경기 중 한 번 마운드에서 내려간 투수는 재등판할 수 없습니다.)</p>
        <div class="bb-choice-grid">${pitcherCards}</div>
      `;

      content.querySelectorAll('[data-pidx]').forEach((el) => {
        el.addEventListener('click', () => {
          this.state.playerPitcherIdx = Number(el.getAttribute('data-pidx'));
          this.state.setupStep = 'ORDER';
          this.saveStateToStorage();
          this.renderSetupWizard();
        });
      });
      return;
    }

    if (step === 'ORDER') {
      const pTeam = TEAMS[this.state.playerTeamCode];
      const cTeam = TEAMS[this.state.cpuTeamCode];

      content.innerHTML = `
        <div class="bb-wizard-title">
          <span>⚾ STEP 6. 선공 / 후공 선택</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="bb-wizard-sub">6 / 6 단계</span>
            <button class="bb-btn bb-btn-secondary" data-prev-step="PITCHER" style="padding:4px 10px;font-size:0.75rem;">← 이전</button>
          </div>
        </div>
        <p class="bb-wizard-sub">
          플레이어: <strong>[${pTeam.code}] ${pTeam.name}</strong> (선발 ${pTeam.pitchers[this.state.playerPitcherIdx].name}) vs
          컴퓨터: <strong>[${cTeam.code}] ${cTeam.name}</strong> (선발 ${cTeam.pitchers[this.state.cpuPitcherIdx].name})
        </p>
        <div class="bb-choice-grid" style="margin-top:8px;">
          <div class="bb-choice-card" data-first="true">
            <h4 style="color:#38bdf8;">⚔️ 선공 (초 공격 · 원정)</h4>
            <p>1회초 공격부터 시작하여 기선을 제압합니다.</p>
          </div>
          <div class="bb-choice-card" data-first="false">
            <h4 style="color:#facc15;">🛡️ 후공 (말 공격 · 홈)</h4>
            <p>1회초 수비부터 시작하며 9회말 끝내기 공격권을 가집니다.</p>
          </div>
        </div>
      `;

      content.querySelectorAll('[data-first]').forEach((el) => {
        el.addEventListener('click', () => {
          this.state.isPlayerFirst = el.getAttribute('data-first') === 'true';
          this.state.setupDone = true;
          this.state.inning = 1;
          this.state.isTop = true;
          this.state.balls = 0;
          this.state.strikes = 0;
          this.state.outs = 0;
          this.state.score = { away: 0, home: 0 };
          this.state.batterIdx = { away: 0, home: 0 };
          this.state.bases = [null, null, null];
          this.state.usedPitchers = {
            player: [this.state.playerPitcherIdx],
            cpu: [this.state.cpuPitcherIdx]
          };
          this.state.gameOver = false;

          this.syncSelectedPitch();
          this.saveStateToStorage();
          this.hideWizard();
          this.updateAllHUD();
          this.updateSituationBGM();
          this.showBanner('PLAY BALL!', '9회 정규 경기를 시작합니다!', '#facc15', 110);
          this.scheduleNextActionIfNeeded();
        });
      });
    }
  }

  hideWizard() {
    this.container.querySelector('#bb-wizard-modal')?.classList.add('hidden');
  }

  // ==========================================================================
  // 현재 공수 팀 및 투수/타자 조회 헬퍼
  // ==========================================================================
  isPlayerBatting() {
    if (!this.state.setupDone) return true;
    return (this.state.isTop && this.state.isPlayerFirst) || (!this.state.isTop && !this.state.isPlayerFirst);
  }

  getAwayTeam() {
    const code = this.state.isPlayerFirst ? this.state.playerTeamCode : this.state.cpuTeamCode;
    return TEAMS[code || 'A'];
  }

  getHomeTeam() {
    const code = this.state.isPlayerFirst ? this.state.cpuTeamCode : this.state.playerTeamCode;
    return TEAMS[code || 'B'];
  }

  getOffenseTeam() {
    return this.state.isTop ? this.getAwayTeam() : this.getHomeTeam();
  }

  getDefenseTeam() {
    return this.state.isTop ? this.getHomeTeam() : this.getAwayTeam();
  }

  getCurrentPitcher() {
    const defTeam = this.getDefenseTeam();
    const isPlayerDef = !this.isPlayerBatting();
    const idx = isPlayerDef ? this.state.playerPitcherIdx : this.state.cpuPitcherIdx;
    return defTeam.pitchers[idx] || defTeam.pitchers[0];
  }

  getTeamBatters(teamCode) {
    const team = TEAMS[teamCode || 'A'];
    if (teamCode === this.state.playerTeamCode && Array.isArray(this.state.playerLineup) && this.state.playerLineup.length === 9) {
      return this.state.playerLineup.map((origIdx, orderIdx) => ({
        ...team.batters[origIdx],
        order: orderIdx + 1
      }));
    }
    return team.batters;
  }

  getCurrentBatter() {
    const offTeam = this.getOffenseTeam();
    const sideKey = this.state.isTop ? 'away' : 'home';
    const idx = this.state.batterIdx[sideKey] % 9;
    return this.getTeamBatters(offTeam.code)[idx];
  }

  syncSelectedPitch() {
    const pitcher = this.getCurrentPitcher();
    if (pitcher && pitcher.pitches.length > 0) {
      if (!pitcher.pitches.includes(this.state.selectedPitchName)) {
        this.state.selectedPitchName = pitcher.pitches[0];
      }
    }
  }

  // ==========================================================================
  // 상황별 동적 BGM 전환
  // ==========================================================================
  updateSituationBGM() {
    if (!this.state.setupDone) {
      this.sound.playBGM('TITLE');
      return;
    }
    const hasScoringRunner = Boolean(this.state.bases[1] || this.state.bases[2]);
    const isLateClose =
      this.state.inning >= 8 && Math.abs(this.state.score.away - this.state.score.home) <= 2;

    if (this.isPlayerBatting() && hasScoringRunner) {
      this.sound.playBGM('CHANCE');
    } else if ((!this.isPlayerBatting() && hasScoringRunner) || isLateClose) {
      this.sound.playBGM('CRISIS');
    } else {
      this.sound.playBGM('NORMAL');
    }
  }

  // ==========================================================================
  // HUD 업데이트 (좌상단 스코어보드·주자 미니맵 / 하단 선수 카드·컨트롤 바)
  // ==========================================================================
  updateAllHUD() {
    if (!this.state.setupDone) return;

    const awayTeam = this.getAwayTeam();
    const homeTeam = this.getHomeTeam();
    const pitcher = this.getCurrentPitcher();
    const batter = this.getCurrentBatter();

    // 스코어보드
    this.container.querySelector('#bb-inning-txt').textContent = `${this.state.inning}회${this.state.isTop ? '초' : '말'} (${this.isPlayerBatting() ? '공격' : '수비'})`;
    const diffLabel = { EASY: '쉬움', NORMAL: '중간', HARD: '어려움' }[this.state.difficulty] || '중간';
    this.container.querySelector('#bb-mode-txt').textContent = `${this.state.device} · ${diffLabel}`;

    this.container.querySelector('#bb-away-name').textContent = `${awayTeam.name}${this.state.isPlayerFirst ? ' (나)' : ' (CPU)'}`;
    this.container.querySelector('#bb-home-name').textContent = `${homeTeam.name}${!this.state.isPlayerFirst ? ' (나)' : ' (CPU)'}`;
    this.container.querySelector('#bb-away-dot').style.background = awayTeam.uniform.top;
    this.container.querySelector('#bb-home-dot').style.background = homeTeam.uniform.top;

    this.container.querySelector('#bb-away-score').textContent = this.state.score.away;
    this.container.querySelector('#bb-home-score').textContent = this.state.score.home;

    // B / S / O 카운트
    for (let i = 1; i <= 3; i++) {
      this.container.querySelector(`#bb-b${i}`)?.classList.toggle('b-on', this.state.balls >= i);
    }
    for (let i = 1; i <= 2; i++) {
      this.container.querySelector(`#bb-s${i}`)?.classList.toggle('s-on', this.state.strikes >= i);
    }
    for (let i = 1; i <= 2; i++) {
      this.container.querySelector(`#bb-o${i}`)?.classList.toggle('o-on', this.state.outs >= i);
    }

    // 왼쪽 상단 주자 미니맵 업데이트
    this.updateMinimapHUD();

    // 하단 투수 카드
    this.container.querySelector('#bb-p-role').textContent = `${pitcher.role} (${this.getDefenseTeam().shortName})`;
    this.container.querySelector('#bb-p-name').textContent = pitcher.name;
    this.container.querySelector('#bb-p-handform').textContent = `${pitcher.hand} · ${pitcher.form} | ${pitcher.desc}`;
    this.container.querySelector('#bb-p-stats').innerHTML = `
      <div class="bb-stat-pill">구위<strong>${pitcher.stuff}</strong></div>
      <div class="bb-stat-pill">구속<strong>${pitcher.velocity}</strong></div>
      <div class="bb-stat-pill">변화<strong>${pitcher.break}</strong></div>
      <div class="bb-stat-pill">직구<strong>${pitcher.fastball}</strong></div>
    `;

    // 하단 타자 카드
    const posInfo = POSITIONS[batter.pos] || { code: 'DH', name: '타자' };
    this.container.querySelector('#bb-b-pos').textContent = `${batter.order}번 · ${posInfo.code}`;
    this.container.querySelector('#bb-b-name').textContent = batter.name;
    this.container.querySelector('#bb-b-desc').textContent = batter.desc;
    this.container.querySelector('#bb-b-stats').innerHTML = `
      <div class="bb-stat-pill">파워<strong>${batter.power}</strong></div>
      <div class="bb-stat-pill">정확<strong>${batter.contact}</strong></div>
      <div class="bb-stat-pill">수비<strong>${batter.defense}</strong></div>
      <div class="bb-stat-pill">주력<strong>${batter.speed}</strong></div>
    `;

    this.renderBottomActionControls();
  }

  updateMinimapHUD() {
    const selTxt = this.container.querySelector('#bb-runner-sel-txt');
    if (selTxt) {
      selTxt.textContent = '방향키 진루';
    }

    // 인플레이 중이면 실시간 주자 위치 반영, 아니면 정지 루상 상태 반영
    const occupiedBases = new Set();
    if (this.fieldPlay && this.fieldPlay.runners) {
      this.fieldPlay.runners.forEach((r) => {
        if (!r.isOut && !r.scored) {
          const nearest = Math.max(1, Math.min(4, Math.round(r.progress)));
          occupiedBases.add(nearest);
        }
      });
    } else {
      if (this.state.bases[0]) occupiedBases.add(1);
      if (this.state.bases[1]) occupiedBases.add(2);
      if (this.state.bases[2]) occupiedBases.add(3);
    }

    this.container.querySelectorAll('.bb-base-node').forEach((node) => {
      const b = Number(node.getAttribute('data-base'));
      node.classList.toggle('occupied', occupiedBases.has(b));
    });
  }

  renderBottomActionControls() {
    const pitchSel = this.container.querySelector('#bb-pitch-selector');
    const quickCtrl = this.container.querySelector('#bb-quick-controls');
    const pitcher = this.getCurrentPitcher();

    if (!this.isPlayerBatting() && this.camera.mode === 'PITCH_BAT') {
      // 플레이어 수비(투구) 시: 보유 구종 마우스 클릭 버튼 + 견제 버튼 표시
      pitchSel.innerHTML = pitcher.pitches
        .map((pName) => {
          const spec = PITCH_TYPES[pName] || PITCH_TYPES['포심 패스트볼'];
          const isActive = this.state.selectedPitchName === pName;
          return `<button class="bb-pitch-btn ${isActive ? 'active' : ''}" data-pitch="${pName}" title="${spec.desc}">
            ${spec.shortName || pName}
          </button>`;
        })
        .join('');

      pitchSel.querySelectorAll('[data-pitch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.selectedPitchName = btn.getAttribute('data-pitch');
          this.renderBottomActionControls();
        });
      });

      quickCtrl.innerHTML = `
        <button class="bb-ctrl-btn" data-pickoff="1">견제 1루(→)</button>
        <button class="bb-ctrl-btn" data-pickoff="2">견제 2루(↑)</button>
        <button class="bb-ctrl-btn" data-pickoff="3">견제 3루(←)</button>
      `;
      quickCtrl.querySelectorAll('[data-pickoff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.attemptPickoff(Number(btn.getAttribute('data-pickoff')));
        });
      });
    } else if (this.isPlayerBatting() && this.camera.mode === 'PITCH_BAT') {
      // 플레이어 공격(타석) 시: 번트(F), 도루(Shift+방향키) 마우스 최적화 버튼 제공
      pitchSel.innerHTML = `
        <button class="bb-ctrl-btn ${this.isBuntMode ? 'active' : ''}" id="bb-btn-bunt-toggle">
          🏏 번트 자세 (F / 우클릭): ${this.isBuntMode ? 'ON' : 'OFF'}
        </button>
      `;
      pitchSel.querySelector('#bb-btn-bunt-toggle')?.addEventListener('click', () => {
        this.isBuntMode = !this.isBuntMode;
        this.renderBottomActionControls();
      });

      const stealBtns = [];
      if (this.state.bases[0] && !this.state.bases[1]) {
        const active = this.pendingSteal?.fromBaseNum === 1 ? 'active' : '';
        stealBtns.push(`<button class="bb-ctrl-btn ${active}" data-steal="1">🏃 1루주자 도루 사인 (Shift+→)</button>`);
      }
      if (this.state.bases[1] && !this.state.bases[2]) {
        const active = this.pendingSteal?.fromBaseNum === 2 ? 'active' : '';
        stealBtns.push(`<button class="bb-ctrl-btn ${active}" data-steal="2">🏃 2루주자 도루 사인 (Shift+↑)</button>`);
      }
      if (this.state.bases[2]) {
        const active = this.pendingSteal?.fromBaseNum === 3 ? 'active' : '';
        stealBtns.push(`<button class="bb-ctrl-btn ${active}" data-steal="3">🏃 3루주자 홈스틸 사인 (Shift+←)</button>`);
      }
      quickCtrl.innerHTML = stealBtns.join('');
      quickCtrl.querySelectorAll('[data-steal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.attemptStealBase(Number(btn.getAttribute('data-steal')));
        });
      });
    } else if (this.camera.mode === 'FIELD_FOLLOW') {
      // 인플레이 타구 추적 중: 베이스 진루/귀루/송구(방향키), 슬라이딩/다이빙 캐치(A) 버튼 제공
      if (this.isPlayerBatting()) {
        pitchSel.innerHTML = `
          <button class="bb-ctrl-btn" id="bb-btn-slide">💨 슬라이딩 (A)</button>
        `;
        pitchSel.querySelector('#bb-btn-slide')?.addEventListener('click', () => {
          this.triggerRunnerSlide();
        });
      } else {
        pitchSel.innerHTML = `
          <button class="bb-ctrl-btn" id="bb-btn-dive">🤿 수비 슬라이딩 캐치 (A)</button>
        `;
        pitchSel.querySelector('#bb-btn-dive')?.addEventListener('click', () => {
          this.triggerFielderDive();
        });
      }

      quickCtrl.innerHTML = `
        <button class="bb-ctrl-btn" data-bdir="1">1루 (→)</button>
        <button class="bb-ctrl-btn" data-bdir="2">2루 (↑)</button>
        <button class="bb-ctrl-btn" data-bdir="3">3루 (←)</button>
        <button class="bb-ctrl-btn" data-bdir="4">홈 (↓)</button>
      `;
      quickCtrl.querySelectorAll('[data-bdir]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.handleBaseDirectionInput(Number(btn.getAttribute('data-bdir')), false);
        });
      });
    }
  }

  // ==========================================================================
  // 투수 교체 모달 (ESC 키 또는 우상단 투수교체 버튼)
  // ==========================================================================
  togglePitcherModal() {
    if (!this.state.setupDone || this.state.gameOver) return;
    const modal = this.container.querySelector('#bb-pitcher-modal');
    if (modal.classList.contains('hidden')) {
      this.openPitcherModal();
    } else {
      this.hidePitcherModal();
    }
  }

  openPitcherModal() {
    const modal = this.container.querySelector('#bb-pitcher-modal');
    const content = this.container.querySelector('#bb-pitcher-modal-content');
    const pTeam = TEAMS[this.state.playerTeamCode];
    const curPitcher = pTeam.pitchers[this.state.playerPitcherIdx];
    if (!this.state.usedPitchers) {
      this.state.usedPitchers = { player: [this.state.playerPitcherIdx], cpu: [this.state.cpuPitcherIdx] };
    }
    const usedPlayer = this.state.usedPitchers.player || [this.state.playerPitcherIdx];

    const listHtml = pTeam.pitchers
      .map((p, idx) => {
        const isCurrent = idx === this.state.playerPitcherIdx;
        const isUsed = !isCurrent && usedPlayer.includes(idx);
        const cardStyle = isCurrent
          ? 'border-color:#facc15;background:#1e3a8a;'
          : isUsed
            ? 'opacity:0.42;cursor:not-allowed;border-color:#334155;background:#0f172a;'
            : '';
        const statusText = isCurrent ? '현재 등판중' : isUsed ? '강판 (재등판 불가)' : '교체 가능';
        const statusColor = isCurrent ? '#facc15' : isUsed ? '#ef4444' : '#4ade80';
        return `
          <div class="bb-choice-card" data-sub-pidx="${idx}" data-used="${isUsed ? '1' : '0'}" style="${cardStyle}">
            <div style="display:flex;justify-content:space-between;">
              <span style="font-size:0.72rem;color:#38bdf8;font-weight:800;">${p.role} (${p.hand}·${p.form})</span>
              <span style="font-size:0.72rem;color:${statusColor};font-weight:800;">${statusText}</span>
            </div>
            <h4>${p.name}</h4>
            <p>구위 ${p.stuff} · 구속 ${p.velocity} · 변화 ${p.break} · 직구 ${p.fastball}</p>
            <p style="font-size:0.68rem;color:#93c5fd;">구종: ${p.pitches.join(', ')}</p>
          </div>
        `;
      })
      .join('');

    content.innerHTML = `
      <div class="bb-wizard-title">
        <span>⚾ ${pTeam.name} 투수 교체 (현재: ${curPitcher.name})</span>
        <button class="bb-btn bb-btn-secondary" id="bb-close-pitcher-modal">닫기 (ESC)</button>
      </div>
      <p class="bb-wizard-sub">마운드에 올릴 투수를 클릭하면 즉시 교체됩니다. (한 번 강판된 투수는 재등판할 수 없습니다.)</p>
      <div class="bb-choice-grid">${listHtml}</div>
    `;

    content.querySelector('#bb-close-pitcher-modal').addEventListener('click', () => {
      this.hidePitcherModal();
    });

    content.querySelectorAll('[data-sub-pidx]').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.getAttribute('data-used') === '1') {
          this.showBanner('재등판 불가', '이미 한 번 등판했다 강판된 투수는 다시 올릴 수 없습니다.', '#ef4444', 60);
          return;
        }
        const newIdx = Number(el.getAttribute('data-sub-pidx'));
        if (newIdx !== this.state.playerPitcherIdx) {
          this.state.playerPitcherIdx = newIdx;
          if (!usedPlayer.includes(newIdx)) {
            usedPlayer.push(newIdx);
          }
          this.state.usedPitchers.player = usedPlayer;
          const newPitcher = pTeam.pitchers[newIdx];
          this.syncSelectedPitch();
          this.saveStateToStorage();
          this.updateAllHUD();
          this.showBanner('투수 교체!', `${pTeam.name}, 마운드에 ${newPitcher.role} ${newPitcher.name} 등판!`, '#38bdf8', 95);
        }
        this.hidePitcherModal();
      });
    });

    modal.classList.remove('hidden');
  }

  hidePitcherModal() {
    this.container.querySelector('#bb-pitcher-modal')?.classList.add('hidden');
  }

  showConfirmRestartModal() {
    this.container.querySelector('#bb-restart-modal')?.classList.remove('hidden');
  }

  hideConfirmRestartModal() {
    this.container.querySelector('#bb-restart-modal')?.classList.add('hidden');
  }

  // ==========================================================================
  // 키보드 & 마우스 통합 입력 처리
  // ==========================================================================
  onKeyDown(e) {
    // ESC 키: 오락실 모달 닫힘 방지 및 투수 교체 창 토글
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (!this.container.querySelector('#bb-restart-modal')?.classList.contains('hidden')) {
        this.hideConfirmRestartModal();
        return;
      }
      this.togglePitcherModal();
      return;
    }

    if (!this.state.setupDone || this.state.gameOver) return;

    // 번트 토글 (F 키)
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      if (this.isPlayerBatting() && this.camera.mode === 'PITCH_BAT') {
        this.isBuntMode = !this.isBuntMode;
        this.renderBottomActionControls();
        this.showBanner(this.isBuntMode ? '번트 자세 ON' : '일반 타격 자세', 'F키로 전환', '#facc15', 45);
      }
      return;
    }

    // 슬라이딩 / 수비 다이빙 캐치 (A 키)
    if (e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      if (this.camera.mode === 'FIELD_FOLLOW') {
        if (this.isPlayerBatting()) {
          this.triggerRunnerSlide();
        } else {
          this.triggerFielderDive();
        }
      }
      return;
    }

    // 방향키 매핑: →(1루), ↑(2루), ←(3루), ↓(홈)
    const dirMap = {
      ArrowRight: 1,
      ArrowUp: 2,
      ArrowLeft: 3,
      ArrowDown: 4
    };

    if (dirMap[e.key]) {
      e.preventDefault();
      this.handleBaseDirectionInput(dirMap[e.key], e.shiftKey);
    }
  }

  onMouseMove(e) {
    this.updateCursorFromClient(e.clientX, e.clientY);
  }

  updateCursorFromClient(clientX, clientY) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const cx = ((clientX - rect.left) / rect.width) * this.vWidth;
    const cy = ((clientY - rect.top) / rect.height) * this.vHeight;
    this.cursor.canvasX = cx;
    this.cursor.canvasY = cy;

    // 스트라이크 존 중심 (vWidth / 2, 365), 폭 136(반경 68), 높이 170(반경 85)
    const szCenterX = this.vWidth / 2;
    const szCenterY = 365;
    this.cursor.nx = Math.max(-1.6, Math.min(1.6, (cx - szCenterX) / 68));
    this.cursor.ny = Math.max(-1.6, Math.min(1.6, (cy - szCenterY) / 85));
  }

  onContextMenu(e) {
    e.preventDefault();
    if (!this.state.setupDone || this.state.gameOver) return;
    if (this.camera.mode === 'FIELD_FOLLOW' && this.isPlayerBatting()) {
      this.triggerRunnerSlide();
    } else if (this.camera.mode === 'PITCH_BAT' && this.isPlayerBatting()) {
      this.isBuntMode = !this.isBuntMode;
      this.renderBottomActionControls();
      this.showBanner(this.isBuntMode ? '번트 자세 ON' : '일반 타격 자세', '마우스 우클릭/F키 전환', '#facc15', 45);
    }
  }

  onCanvasMouseDown(e) {
    if (e.button !== 0) return;
    this.handlePrimaryCanvasAction();
  }

  handlePrimaryCanvasAction() {
    if (!this.state.setupDone || this.state.gameOver) return;
    this.sound.init();

    // 1. 인플레이 필드 화면에서 베이스 근처를 마우스로 직접 클릭한 경우 진루/송구 처리
    if (this.camera.mode === 'FIELD_FOLLOW') {
      const clickedBase = this.detectClickedBaseOnField(this.cursor.canvasX, this.cursor.canvasY);
      if (clickedBase) {
        this.handleBaseDirectionInput(clickedBase, false);
      }
      return;
    }

    // 플레이어/컴퓨터 모두 투구 전 일시정지 상태인 경우: 첫 번째 클릭으로 준비 완료 및 투구 시작 트리거
    if (this.waitingForBatterReady && !this.pitchAnim) {
      this.waitingForBatterReady = false;
      if (this.isPlayerBatting()) {
        this.showBanner('플레이볼!', '상대 투수가 투구를 시작합니다. 공을 노려치세요!', '#38bdf8', 60);
        this.scheduleNextActionIfNeeded();
      } else {
        this.showBanner('투구 준비!', '원하는 구종과 코스를 클릭하여 투구하세요!', '#facc15', 60);
      }
      return;
    }

    // 2. 플레이어 투구 시: 마우스로 조정한 코스로 즉시 투구 시작
    if (!this.isPlayerBatting() && !this.pitchAnim && !this.fieldPlay) {
      this.startPitch(this.state.selectedPitchName, this.cursor.nx, this.cursor.ny);
      return;
    }

    // 3. 플레이어 타격 시: 배트 스윙!
    if (this.isPlayerBatting() && !this.fieldPlay) {
      this.triggerBatterSwing();
    }
  }

  /**
   * 방향키(→:1루, ↑:2루, ←:3루, ↓:홈) 또는 미니맵 베이스 클릭 통합 처리
   * - 공격 인플레이 중: 선택된 주자(1~4번, 미선택 시 타자주자)를 해당 베이스로 진루 또는 지났던 베이스로 귀루
   * - 공격 투구 준비 중 + Shift: 해당 베이스 주자 도루
   * - 수비 투구 준비 중: 해당 베이스로 견제구 투구
   * - 수비 인플레이 중: 수비수가 해당 베이스로 송구
   */
  handleBaseDirectionInput(baseNum, isShiftPressed = false) {
    if (!this.state.setupDone || this.state.gameOver) return;

    // 1. 투구 전 준비 상태
    if (this.camera.mode === 'PITCH_BAT' && !this.fieldPlay) {
      if (this.isPlayerBatting()) {
        // Shift + 베이스 방향키: 도루 시도
        if (isShiftPressed && baseNum >= 1 && baseNum <= 3) {
          this.attemptStealBase(baseNum);
        }
      } else {
        // 수비 시 방향키: 견제
        if (!this.pitchAnim && baseNum >= 1 && baseNum <= 3) {
          this.attemptPickoff(baseNum);
        }
      }
      return;
    }

    // 2. 타격 후 인플레이 상태 (FIELD_FOLLOW)
    if (this.camera.mode === 'FIELD_FOLLOW' && this.fieldPlay) {
      if (this.isPlayerBatting()) {
        this.commandRunnerToBase(baseNum);
      } else {
        this.commandFielderThrowToBase(baseNum);
      }
    }
  }

  // ==========================================================================
  // 도루 사인 예약 (Shift + 방향키 / 버튼) -> 투수 투구 시 빨간 상자 '도루 시도' -> 포수 송구 & 슬라이딩 승부
  // ==========================================================================
  attemptStealBase(fromBaseNum) {
    if (this.camera.mode !== 'PITCH_BAT') return;
    const baseIdx = fromBaseNum - 1; // 0:1루, 1:2루, 2:3루
    const runner = this.state.bases[baseIdx];
    if (!runner) {
      this.showBanner('도루 불가', `${fromBaseNum}루에 주자가 없습니다.`, '#94a3b8', 50);
      return;
    }
    if (fromBaseNum < 3 && this.state.bases[baseIdx + 1]) {
      this.showBanner('도루 불가', `앞 루(${fromBaseNum + 1}루)에 이미 주자가 있습니다.`, '#94a3b8', 50);
      return;
    }

    if (this.pendingSteal && this.pendingSteal.fromBaseNum === fromBaseNum) {
      this.pendingSteal = null;
      this.showBanner('도루 사인 취소', `${fromBaseNum}루 주자 ${runner.name} 도루 사인을 취소했습니다.`, '#94a3b8', 45);
      this.renderBottomActionControls();
      return;
    }

    this.pendingSteal = {
      fromBaseNum,
      runner,
      started: false
    };
    this.showBanner(
      '도루 사인! (STEAL SIGN)',
      `${fromBaseNum}루 주자 ${runner.name} — 투수가 공을 던지면 도루를 시도합니다!`,
      '#facc15',
      65
    );
    this.renderBottomActionControls();
  }

  /**
   * 투구 후 포수가 공을 잡고 도루 베이스로 던지는 실시간 필드 인플레이 시작
   */
  startStealFieldPlay(fromBaseNum, stealRunner, wasStrikeout = false) {
    this.pendingSteal = null;
    const defTeam = this.getDefenseTeam();
    const pitcher = this.getCurrentPitcher();
    const targetBase = fromBaseNum + 1;

    // 수비수 9명 배치 (포수는 홈에 공을 쥔 채 대기, 베이스 커버 수비수는 해당 루 근처에 배치)
    const fielders = [];
    fielders.push({
      pos: 1,
      name: pitcher.name,
      x: DEFAULT_FIELD_POSITIONS[1].x,
      y: DEFAULT_FIELD_POSITIONS[1].y,
      defense: 84,
      speed: 80,
      label: 'P',
      actionState: 'IDLE',
      actionTimer: 0,
      actionDuration: 0.45,
      runBlend: 0,
      diveDirX: 1
    });

    defTeam.batters.forEach((b) => {
      if (b.pos >= 2 && b.pos <= 9) {
        const defCoord = DEFAULT_FIELD_POSITIONS[b.pos];
        fielders.push({
          pos: b.pos,
          name: b.name,
          x: defCoord.x,
          y: defCoord.y,
          defense: b.defense,
          speed: b.speed,
          label: defCoord.label,
          actionState: 'IDLE',
          actionTimer: 0,
          actionDuration: 0.45,
          runBlend: 0,
          diveDirX: 1
        });
      }
    });

    const catcher = fielders.find((f) => f.pos === 2) || fielders[0];
    // 도루 목표 베이스를 커버할 수비수를 즉시 베이스 쪽으로 가까이 이동 준비
    const targetBasePos = getBaseWorldPos(targetBase % 4);
    if (targetBase === 2) {
      const ss = fielders.find((f) => f.pos === 6);
      if (ss) { ss.x = -12; ss.y = 186; }
    } else if (targetBase === 3) {
      const b3 = fielders.find((f) => f.pos === 5);
      if (b3) { b3.x = targetBasePos.x + 6; b3.y = targetBasePos.y + 4; }
    } else if (targetBase === 4) {
      const p = fielders.find((f) => f.pos === 1);
      if (p) { p.x = 0; p.y = 14; }
    }

    // 주자 생성 (도루 주자는 투구 중 이미 스타트하여 달리는 상태, 나머지 주자는 대기)
    const runners = [];
    let slotCounter = 1;
    let stealSlot = 1;
    for (let bIdx = 2; bIdx >= 0; bIdx--) {
      if (this.state.bases[bIdx]) {
        const rBatter = this.state.bases[bIdx];
        const startBase = bIdx + 1;
        const isStealer = startBase === fromBaseNum;
        // 투구 중 선제 스타트 진행도 반영 (나머지 주자도 기본 리드 유지)
        const startProgress = isStealer
          ? startBase + (fromBaseNum === 3 ? 0.44 : fromBaseNum === 2 ? 0.40 : 0.36)
          : startBase + BASE_LEAD_PROGRESS;
        if (isStealer) stealSlot = slotCounter;
        runners.push({
          slot: slotCounter++,
          batter: rBatter,
          startBase,
          progress: startProgress,
          targetBase: isStealer ? targetBase : startBase,
          isForced: false,
          needsRetouch: false,
          taggedUp: true,
          sliding: false,
          isOut: false,
          scored: false
        });
      }
    }

    this.selectedRunnerSlot = stealSlot;
    this.sound.playSlide();

    this.fieldPlay = {
      isStealPlay: true,
      stealWasStrikeout: wasStrikeout,
      ball: {
        x: catcher.x,
        y: catcher.y,
        z: 2,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 28,
        bounced: true,
        caughtInAir: false,
        holder: catcher,
        thrownToBase: null,
        throwSpeed: 150
      },
      fielders,
      runners,
      elapsed: 0,
      settledTimer: 0,
      pendingRuns: 0,
      isHomeRun: false
    };

    // 카메라를 필드 뷰로 전환하고 포수가 공을 빼서 던지는 모션 시작!
    this.camera.mode = 'FIELD_FOLLOW';
    this.camera.x = 0;
    this.camera.y = 95;
    this.renderBottomActionControls();

    // 포수 송구 준비 모션(0.24초) 후 목표 베이스로 송구!
    catcher.actionState = 'PREPARE_THROW';
    catcher.actionTimer = 0.24;
    catcher.actionDuration = 0.24;
    this.fieldPlay.pendingThrow = {
      fielder: catcher,
      baseNum: targetBase,
      timer: 0.24
    };

    this.showBanner(
      '🚨 도루 시도!! (STEAL!)',
      `${stealRunner.name} ${targetBase === 4 ? '홈' : targetBase + '루'}로 질주! A키로 슬라이딩하세요!`,
      '#ef4444',
      90
    );
  }

  attemptPickoff(baseNum) {
    const baseIdx = baseNum - 1;
    const runner = this.state.bases[baseIdx];
    this.sound.playPitchRelease(140);

    if (!runner) {
      this.showBanner(`${baseNum}루 견제`, `${baseNum}루가 비어 있습니다.`, '#94a3b8', 45);
      return;
    }

    // 견제사 확률 (주자 주력이 낮을수록, 투수 구위/변화가 높을수록 견제 성공 가능)
    const pitcher = this.getCurrentPitcher();
    const pickChance = 0.08 + (pitcher.stuff - runner.speed) * 0.0025;

    if (Math.random() < Math.max(0.04, Math.min(0.18, pickChance))) {
      this.state.bases[baseIdx] = null;
      this.sound.playCall('OUT');
      this.showBanner(`${baseNum}루 견제사! OUT!`, `${pitcher.name}의 날카로운 견제구에 ${runner.name} 태그 아웃!`, '#ef4444', 90);
      this.recordOut(1);
      this.saveStateToStorage();
      this.updateAllHUD();
    } else {
      this.sound.playCall('SAFE');
      this.showBanner(`${baseNum}루 견제 SAFE`, `${runner.name} 빠르게 귀루합니다.`, '#38bdf8', 55);
    }
  }

  // ==========================================================================
  // 상대팀(CPU) 투수 교체 AI (불펜 투입 및 마무리 등판)
  // ==========================================================================
  checkCpuPitcherChange() {
    // 플레이어가 공격 중일 때 수비하는 CPU 팀 투수 교체 체크
    if (!this.state.setupDone || this.state.gameOver || !this.isPlayerBatting()) return;

    const cpuTeam = this.getDefenseTeam();
    const curIdx = this.state.cpuPitcherIdx;
    if (!this.state.usedPitchers) {
      this.state.usedPitchers = { player: [this.state.playerPitcherIdx], cpu: [curIdx] };
    }
    const usedCpu = this.state.usedPitchers.cpu || [curIdx];
    const inning = this.state.inning;
    const cpuScore = this.state.isTop ? this.state.score.home : this.state.score.away;
    const userScore = this.state.isTop ? this.state.score.away : this.state.score.home;
    const lead = cpuScore - userScore;

    let targetIdx = curIdx;

    // 9회 세이브 상황 (리드 1~3점) -> 9번(마무리) 투수 등판
    if (inning >= 9 && lead >= 1 && lead <= 3 && curIdx !== 9 && !usedCpu.includes(9)) {
      targetIdx = 9;
    }
    // 7~8회 후반전 필승조/셋업맨 교체 (5~8번 불펜 투수 중 미등판 투수)
    else if (inning >= 7 && curIdx < 5) {
      const avail = [5, 6, 7, 8].filter((i) => !usedCpu.includes(i));
      if (avail.length > 0) targetIdx = avail[Math.floor(Math.random() * avail.length)];
    }
    // 5~6회 선발 투구수/이닝 누적으로 불펜 교체
    else if (inning >= 5 && curIdx < 5 && Math.random() < 0.6) {
      const avail = [5, 6].filter((i) => !usedCpu.includes(i));
      if (avail.length > 0) targetIdx = avail[Math.floor(Math.random() * avail.length)];
    }

    if (targetIdx !== curIdx && !usedCpu.includes(targetIdx) && cpuTeam.pitchers[targetIdx]) {
      this.state.cpuPitcherIdx = targetIdx;
      usedCpu.push(targetIdx);
      this.state.usedPitchers.cpu = usedCpu;
      const newPitcher = cpuTeam.pitchers[targetIdx];
      this.syncSelectedPitch();
      this.saveStateToStorage();
      this.updateAllHUD();
      this.showBanner(
        '상대팀 투수 교체!',
        `${cpuTeam.name}, 마운드에 ${newPitcher.role} ${newPitcher.name} 등판!`,
        '#f87171',
        110
      );
    }
  }

  // ==========================================================================
  // 투구 메커니즘 (구속 160km=0.2초 ~ 110km=1.0초 및 구종 무브먼트)
  // ==========================================================================
  scheduleNextActionIfNeeded() {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    if (!this.state.setupDone || this.state.gameOver) return;
    if (this.camera.mode !== 'PITCH_BAT' || this.pitchAnim || this.fieldPlay) return;

    // 플레이어가 타자일 때: 클릭 전까지 정지 상태(waitingForBatterReady)를 유지하며 대기
    if (this.isPlayerBatting()) {
      if (this.waitingForBatterReady) {
        // 플레이어가 클릭하여 준비 완료하기 전까지 투구하지 않음
        return;
      }
      this.aiTimer = setTimeout(() => {
        if (!this.state.setupDone || this.state.gameOver || this.pitchAnim || this.fieldPlay || this.waitingForBatterReady) return;
        this.cpuDecideAndPitch();
      }, 1150);
    }
  }

  cpuDecideAndPitch() {
    const pitcher = this.getCurrentPitcher();
    const pitches = pitcher.pitches;
    const chosenPitch = pitches[Math.floor(Math.random() * pitches.length)];

    // 난이도에 따른 AI 투구 코스 선정 (전체 난이도 하향: 기존 쉬움이 중상 수준이 되도록 조정)
    let targetX = (Math.random() - 0.5) * 0.85;
    let targetY = (Math.random() - 0.5) * 0.85;

    if (this.state.difficulty === 'EASY') {
      // 쉬움: 스트라이크 존 한복판 위주
      targetX = (Math.random() - 0.5) * 0.45;
      targetY = (Math.random() - 0.5) * 0.45;
    } else if (this.state.difficulty === 'HARD') {
      // 어려움: 기존 쉬움~중간 수준의 코너 승부
      const cornerX = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.42);
      const cornerY = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.42);
      targetX = cornerX;
      targetY = cornerY;
    }

    this.startPitch(chosenPitch, targetX, targetY);
  }

  startPitch(pitchName, targetX, targetY) {
    const pitcher = this.getCurrentPitcher();
    const spec = PITCH_TYPES[pitchName] || PITCH_TYPES['포심 패스트볼'];
    const speedKmh = calculatePitchSpeedKmh(pitcher.velocity, spec);
    // 난이도별 투구 비행 시간 여유 보정 (쉬움은 훨씬 여유롭게, 어려움이 기존 쉬움 수준)
    const speedEaseMult = this.state.difficulty === 'EASY' ? 1.48 : this.state.difficulty === 'NORMAL' ? 1.32 : 1.18;
    const durationSec = getPitchDurationSec(speedKmh) * speedEaseMult;
    const rel = getPitchReleaseOffset(pitcher);

    this.pitchAnim = {
      pitchName,
      spec,
      speedKmh,
      durationSec,
      windupDuration: 0.48, // 투구폼 와인드업 동작이 잘 보이도록 0.48초로 설정
      elapsed: 0,
      released: false,
      startX: rel.rx,
      startY: rel.ry,
      targetX,
      targetY,
      curX: rel.rx,
      curY: rel.ry,
      isLeftHanded: pitcher.hand === '좌투',
      pitcherChangeStat: pitcher.break,
      resolved: false
    };

    this.swingAnim.active = false;
    this.swingAnim.progress = 0;
  }

  // ==========================================================================
  // 타격 및 번트 판정
  // ==========================================================================
  triggerBatterSwing() {
    if (this.swingAnim.active) return;
    this.swingAnim = {
      active: true,
      progress: 0.01,
      time: performance.now(),
      nx: this.cursor.nx,
      ny: this.cursor.ny
    };

    // 공이 날아오고 있을 때 스윙 타이밍 검사 (0.55 ~ 1.15)
    if (this.pitchAnim && this.pitchAnim.released && !this.pitchAnim.resolved) {
      const flightElapsed = this.pitchAnim.elapsed - this.pitchAnim.windupDuration;
      const p = flightElapsed / this.pitchAnim.durationSec;

      if (p >= 0.48 && p <= 1.20) {
        this.evaluateSwingContact(p);
      } else {
        // 너무 빠르거나 늦은 스윙은 헛스윙 처리 플래그 기록
        this.pitchAnim.swungAndMissed = true;
        this.sound.playSwingMiss();
      }
    } else {
      this.sound.playSwingMiss();
    }
  }

  evaluateSwingContact(timingRatio) {
    const pitch = this.pitchAnim;
    const batter = this.getCurrentBatter();
    const pitcher = this.getCurrentPitcher();

    // 스윙 시점의 공 위치와 배트(마우스) 위치 거리 계산
    const ballPos = evaluatePitchTrajectory(pitch, Math.min(1.0, timingRatio));
    const batX = this.isPlayerBatting() ? this.cursor.nx : pitch.aiBatX;
    const batY = this.isPlayerBatting() ? this.cursor.ny : pitch.aiBatY;

    const dist = Math.hypot(ballPos.nx - batX, ballPos.ny - batY);
    const timingDiff = Math.abs(timingRatio - 0.92); // 0.92가 이상적인 정타 포인트

    // 플레이어 타격은 난이도에 따라 넉넉하게 완화하고, AI 타자는 별도로 하향 적용!
    const isPlayerBat = this.isPlayerBatting();
    const diffBonus = isPlayerBat
      ? (this.state.difficulty === 'EASY' ? 0.58 : this.state.difficulty === 'HARD' ? 0.22 : 0.38)
      : (this.state.difficulty === 'EASY' ? -0.10 : this.state.difficulty === 'HARD' ? 0.06 : -0.02);
    const baseRadius = isPlayerBat ? 0.58 : 0.34;
    const contactRadius = baseRadius + (batter.contact - 75) * 0.008 - (pitcher.stuff - 90) * 0.003 + diffBonus;
    const maxTimingDiff = isPlayerBat ? 0.45 : 0.26;

    // 1. 번트 모드일 때
    if (this.isBuntMode) {
      if (dist <= contactRadius * 1.25) {
        pitch.resolved = true;
        this.pitchAnim = null;
        this.isBuntMode = false;
        this.sound.playBatHit('bunt');
        this.launchBattedBall({
          isBunt: true,
          quality: 0.45,
          timingOffset: timingRatio - 0.92,
          dx: ballPos.nx - batX,
          dy: ballPos.ny - batY
        });
      }
      return;
    }

    // 2. 헛스윙 판정
    if (dist > contactRadius || timingDiff > maxTimingDiff) {
      pitch.resolved = true;
      this.pitchAnim = null;
      this.sound.playSwingMiss();
      this.sound.playCall('STRIKE');
      const steal = this.pendingSteal && this.pendingSteal.started ? this.pendingSteal : null;
      const wasK = this.state.strikes + 1 >= 3;
      this.recordStrike('헛스윙 스트라이크!', Boolean(steal));
      if (steal && this.state.outs < 3 && !this.state.gameOver) {
        this.startStealFieldPlay(steal.fromBaseNum, steal.runner, wasK);
      } else {
        this.pendingSteal = null;
      }
      return;
    }

    // 3. 타격 성공! 정타 품질(0.0 ~ 1.0) 계산
    pitch.resolved = true;
    this.pitchAnim = null;
    const distScore = Math.max(0, 1 - dist / contactRadius);
    const timingScore = Math.max(0, 1 - timingDiff / maxTimingDiff);
    const statScore = (batter.power * 0.55 + batter.contact * 0.45 - pitcher.stuff * 0.35) / 65;
    const aiQualityMult = isPlayerBat ? 1.0 : (this.state.difficulty === 'EASY' ? 0.72 : this.state.difficulty === 'HARD' ? 0.94 : 0.84);
    const quality = Math.max(0.1, Math.min(1.18, (distScore * 0.48 + timingScore * 0.32 + statScore * 0.28) * aiQualityMult));

    // 배트 끝에 스쳐 뒤로 흐르는 파울팁만 즉시 파울 처리 (타이밍 빠름/늦음은 실제 필드로 날아가 파울라인 판정!)
    const isFoulTip = dist > contactRadius * 0.94 && Math.random() < 0.35;
    if (isFoulTip) {
      this.sound.playBatHit('weak');
      this.handleFoulBall();
      return;
    }

    this.sound.playBatHit(quality >= 0.82 ? 'perfect' : 'normal');
    this.launchBattedBall({
      isBunt: false,
      quality,
      timingOffset: timingRatio - 0.92,
      dx: ballPos.nx - batX,
      dy: ballPos.ny - batY
    });
  }

  handleFoulBall() {
    this.pendingSteal = null;
    if (this.state.strikes < 2) {
      this.state.strikes++;
      this.showBanner('파울! (FOUL)', `볼카운트 ${this.state.balls}B - ${this.state.strikes}S`, '#facc15', 65);
    } else {
      this.showBanner('파울! (FOUL)', '2스트라이크 이후 파울로 카운트가 유지됩니다.', '#facc15', 65);
    }
    this.saveStateToStorage();
    this.updateAllHUD();
    this.renderBottomActionControls();
    this.scheduleNextActionIfNeeded();
  }

  // ==========================================================================
  // 타구 생성 및 카메라 공 추적(FIELD_FOLLOW) 시스템
  // ==========================================================================
  launchBattedBall({ isBunt, quality, timingOffset, dx, dy }) {
    const batter = this.getCurrentBatter();
    const defTeam = this.getDefenseTeam();

    // 수평 발사각을 ±1.05rad(약 ±60도)까지 열어 파울라인 선상 타구·파울·다채로운 코스를 구현
    const rawSpread = timingOffset * 2.85 + dx * 0.45 + (Math.random() - 0.5) * 0.36;
    const spreadRad = Math.max(-1.05, Math.min(1.05, rawSpread));

    let exitSpeed = 0;
    let vz = 0;
    let gravity = 28;

    if (isBunt) {
      exitSpeed = 38 + Math.random() * 22;
      vz = 3 + Math.random() * 4;
    } else {
      const powerFactor = 0.78 + (batter.power - 70) / 95;
      // 타구 속도를 더욱 빠르고 시원하게 상향
      exitSpeed = (132 + quality * 160) * powerFactor;
      
      // 홈런 조건: 완벽한 정타 + 파워 90 이상 + 페어 각도
      if (quality >= 0.95 && batter.power >= 90 && dy >= -0.07 && dy <= 0.04 && Math.abs(spreadRad) < 0.62) {
        // 초대형 장타 / 홈런 타구
        vz = 42 + quality * 10;
        exitSpeed = Math.max(exitSpeed, 245 + (batter.power - 80) * 1.3);
      } else if (dy < -0.08) {
        // 뜬공 (짧은 텍사스 뜬공 ~ 외야 깊은 뜬공까지 다채롭게)
        vz = 26 + Math.random() * 15;
        exitSpeed *= 0.78 + Math.random() * 0.08;
      } else if (dy > 0.06) {
        // 땅볼 (빠른 강습 땅볼 포함)
        vz = 3 + Math.random() * 6;
        exitSpeed *= 0.94 + Math.random() * 0.06;
      } else {
        // 라인드라이브 (안타성)
        vz = 13 + Math.random() * 11;
      }
    }

    const vx = Math.sin(spreadRad) * exitSpeed;
    const vy = Math.cos(spreadRad) * exitSpeed;

    // 수비수 9명 배치 (투수 + 야수 8명)
    const fielders = [];
    const pitcher = this.getCurrentPitcher();
    fielders.push({
      pos: 1,
      name: pitcher.name,
      x: DEFAULT_FIELD_POSITIONS[1].x,
      y: DEFAULT_FIELD_POSITIONS[1].y,
      defense: 84,
      speed: 80,
      label: 'P',
      actionState: 'IDLE',
      actionTimer: 0,
      actionDuration: 0.45,
      runBlend: 0,
      diveDirX: 1
    });

    defTeam.batters.forEach((b) => {
      if (b.pos >= 2 && b.pos <= 9) {
        const defCoord = DEFAULT_FIELD_POSITIONS[b.pos];
        fielders.push({
          pos: b.pos,
          name: b.name,
          x: defCoord.x,
          y: defCoord.y,
          defense: b.defense,
          speed: b.speed,
          label: defCoord.label,
          actionState: 'IDLE',
          actionTimer: 0,
          actionDuration: 0.45,
          runBlend: 0,
          diveDirX: 1
        });
      }
    });

    // 주자 생성 (선두주자부터 1번, 2번, 3번, 타자주자 순서로 슬롯 부여)
    const activeSteal = this.pendingSteal;
    this.pendingSteal = null;
    const runners = [];
    // 3루 주자 -> 2루 주자 -> 1루 주자 -> 타자 주자 순으로 선두 주자 번호 매핑
    let slotCounter = 1;
    for (let bIdx = 2; bIdx >= 0; bIdx--) {
      if (this.state.bases[bIdx]) {
        const rBatter = this.state.bases[bIdx];
        const startBase = bIdx + 1;
        const wasStealing = activeSteal && activeSteal.started && activeSteal.fromBaseNum === startBase;
        // 포스 진루 여부 판단 (타자부터 연속으로 채워져 있으면 다음 베이스로 자동 진루)
        const isForced = bIdx === 0 || (bIdx === 1 && this.state.bases[0]) || (bIdx === 2 && this.state.bases[1] && this.state.bases[0]);
        runners.push({
          slot: slotCounter++,
          batter: rBatter,
          startBase,
          progress: wasStealing ? startBase + 0.28 : startBase + BASE_LEAD_PROGRESS,
          targetBase: (isForced || wasStealing) ? startBase + 1 : startBase,
          isForced,
          needsRetouch: false,
          taggedUp: vz < 18, // 땅볼/낮은 라인드라이브는 즉시 스타트
          sliding: false,
          isOut: false,
          scored: false
        });
      }
    }

    // 타자 주자 추가 (항상 1루를 향해 자동 질주)
    runners.push({
      slot: slotCounter,
      isBatterRunner: true,
      batter,
      startBase: 0,
      progress: 0,
      targetBase: 1,
      isForced: true,
      needsRetouch: false,
      taggedUp: true,
      sliding: false,
      isOut: false,
      scored: false
    });

    // 기본 선택은 0(타자주자 제어)
    this.selectedRunnerSlot = 0;

    this.fieldPlay = {
      ball: {
        x: 0,
        y: 8,
        z: 3,
        vx,
        vy,
        vz,
        gravity,
        bounced: false,
        caughtInAir: false,
        holder: null, // 포구한 수비수
        thrownToBase: null, // 송구 중인 목표 베이스 (1~4)
        throwSpeed: 165
      },
      fielders,
      runners,
      elapsed: 0,
      settledTimer: 0,
      pendingRuns: 0,
      isHomeRun: false
    };

    // 시점 전환: 카메라가 날아가는 공을 계속 향하도록 설정!
    this.camera.mode = 'FIELD_FOLLOW';
    this.updateAllHUD();
  }

  // ==========================================================================
  // 인플레이 주루 / 귀루 / 슬라이딩 & 수비 송구 명령
  // ==========================================================================
  getActiveControlledRunner() {
    if (!this.fieldPlay || !this.fieldPlay.runners) return null;
    const alive = this.fieldPlay.runners.filter((r) => !r.isOut && !r.scored);
    if (alive.length === 0) return null;

    // 아무 숫자키도 안 누른 상태(0)이면 타자 주자를 기본 제어 (타자 주자가 이미 아웃/득점 시 선두 주자)
    if (this.selectedRunnerSlot === 0) {
      return alive.find((r) => r.isBatterRunner) || alive[0];
    }
    return alive.find((r) => r.slot === this.selectedRunnerSlot) || alive[0];
  }

  commandRunnerToBase(targetBaseNum) {
    if (!this.fieldPlay || !this.fieldPlay.runners) return;
    const alive = this.fieldPlay.runners.filter((r) => !r.isOut && !r.scored);
    if (alive.length === 0) return;

    // 타겟 베이스에 가장 적절한 주자를 자동 탐색:
    // 1) 목표 베이스(targetBaseNum)보다 뒤에 있는 주자 중 가장 앞선 주자 (진루)
    // 2) 만약 모두 앞서 있다면, 해당 베이스로 되돌아가야 하는 주자 (귀루)
    let candidate = null;
    const behindRunners = alive.filter((r) => r.progress < targetBaseNum);
    if (behindRunners.length > 0) {
      // 1루, 2루 주자가 있을 때 홈(4)을 누르면 가장 앞선 2루 주자(progress >= 2)가 선택됨!
      candidate = behindRunners.sort((a, b) => b.progress - a.progress)[0];
    } else {
      // 귀루 상황: 목표 베이스보다 앞에 있는 주자 중 가장 가까운 주자
      const aheadRunners = alive.filter((r) => r.progress >= targetBaseNum);
      candidate = aheadRunners.sort((a, b) => a.progress - b.progress)[0];
    }

    if (!candidate) candidate = alive[0];

    const currentFloor = Math.floor(candidate.progress);
    candidate.targetBase = targetBaseNum;
    candidate.taggedUp = true;

    if (targetBaseNum <= currentFloor) {
      this.showBanner(
        `${candidate.batter.name} 귀루 지시!`,
        `${targetBaseNum === 4 ? '홈' : targetBaseNum + '루'} 방향으로 귀루합니다.`,
        '#38bdf8',
        45
      );
    } else {
      this.showBanner(
        `${candidate.batter.name} 진루 지시!`,
        `${targetBaseNum === 4 ? '홈' : targetBaseNum + '루'}까지 달립니다!`,
        '#22c55e',
        45
      );
    }
  }

  triggerRunnerSlide() {
    if (this.camera.mode !== 'FIELD_FOLLOW' || !this.fieldPlay) return;
    const runner = this.getActiveControlledRunner();
    if (!runner || runner.sliding) return;

    runner.sliding = true;
    this.sound.playSlide();
    this.showBanner('슬라이딩!!', `${runner.batter.name} 베이스를 향해 몸을 날립니다!`, '#facc15', 45);
  }

  /**
   * 수비 중 A키 또는 버튼 클릭으로 가장 가까운 수비수가 공을 향해 슬라이딩(다이빙) 캐치 시도
   */
  triggerFielderDive() {
    if (this.camera.mode !== 'FIELD_FOLLOW' || !this.fieldPlay || this.isPlayerBatting()) return;
    const fp = this.fieldPlay;
    const ball = fp.ball;
    if (ball.holder || ball.thrownToBase !== null || fp.isHomeRun) return;

    // 공에서 가장 가까운 수비수 찾기 (이미 다이빙 쿨타임 중이면 패스)
    const chaser = fp.fielders
      .filter((f) => !(f.pos === 2 && fp.elapsed < 0.35))
      .reduce((best, f) =>
        Math.hypot(ball.x - f.x, ball.y - f.y) < Math.hypot(ball.x - best.x, ball.y - best.y) ? f : best
      );

    if (!chaser || chaser.actionTimer > 0) return;

    const dx = ball.x - chaser.x;
    const dy = ball.y - chaser.y;
    const dist = Math.hypot(dx, dy) || 1;
    const diveStep = Math.min(dist, 14);

    chaser.diveDirX = dx >= 0 ? 1 : -1;
    chaser.x += (dx / dist) * diveStep;
    chaser.y += (dy / dist) * diveStep;
    chaser.actionState = 'DIVE';
    chaser.actionTimer = 0.58;
    this.sound.playSlide();

    const newDist = Math.hypot(ball.x - chaser.x, ball.y - chaser.y);
    const catchRad = 8.5 + (chaser.defense - 75) * 0.14;
    if (newDist <= catchRad && ball.z <= 12) {
      this.showBanner('슈퍼 다이빙 캐치!!', `${chaser.label} ${chaser.name} 몸을 날려 잡아냅니다!`, '#facc15', 75);
      this.handleFielderCatch(chaser);
    } else {
      this.showBanner('수비 슬라이딩!', `${chaser.label} ${chaser.name} 공을 향해 몸을 던집니다!`, '#38bdf8', 40);
    }
  }

  commandFielderThrowToBase(baseNum) {
    if (!this.fieldPlay) return;
    const ball = this.fieldPlay.ball;
    // 아직 공을 잡기 전이라도 송구 예약 가능
    this.fieldPlay.queuedThrowBase = baseNum;
    if (ball.holder) {
      this.queueThrowWithPrepare(ball.holder, baseNum);
    } else {
      this.showBanner('송구 예약', `포구 즉시 ${baseNum === 4 ? '홈' : baseNum + '루'}로 송구합니다!`, '#38bdf8', 40);
    }
  }

  /**
   * 포구 후 송구 준비 동작(글러브에서 공을 빼고 스텝 밟기)을 거친 뒤 송구 발사
   */
  queueThrowWithPrepare(fielder, baseNum) {
    const fp = this.fieldPlay;
    if (!fp || fp.pendingThrow) return;
    const duration = fielder.pos >= 7 ? 0.65 : 0.35;
    fielder.actionState = 'PREPARE_THROW';
    fielder.actionTimer = duration;
    fielder.actionDuration = duration;
    fp.pendingThrow = {
      fielder,
      baseNum,
      timer: duration
    };
  }

  executeThrowToBase(fielder, baseNum) {
    if (!this.fieldPlay) return;
    const ball = this.fieldPlay.ball;
    ball.holder = null;
    ball.thrownToBase = baseNum;
    fielder.actionState = 'THROW';
    fielder.actionTimer = 0.42;
    fielder.actionDuration = 0.42;
    const targetPos = getBaseWorldPos(baseNum % 4);
    const dx = targetPos.x - ball.x;
    const dy = targetPos.y - ball.y;
    const dist = Math.hypot(dx, dy) || 1;
    // 송구 속도를 대폭 상향하여 총알처럼 시원하게 뻗어나가도록 설정
    const speed = fielder.pos >= 7
      ? 185 + (fielder.defense - 80) * 1.4
      : 220 + (fielder.defense - 80) * 1.6;
    ball.vx = (dx / dist) * speed;
    ball.vy = (dy / dist) * speed;
    ball.vz = 6;
    this.sound.playPitchRelease(150);
  }

  // ==========================================================================
  // 메인 루프 & 물리 업데이트
  // ==========================================================================
  startLoop() {
    if (!this.animId) {
      this.lastTime = 0;
      this.animId = requestAnimationFrame(this.loop);
    }
  }

  stopLoop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp || performance.now();
    const dtSec = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTime) / 1000));
    this.lastTime = timestamp || performance.now();

    this.update(dtSec);
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  }

  update(dtSec) {
    if (this.banner.timer > 0) {
      this.banner.timer--;
    }

    if (this.swingAnim.active) {
      this.swingAnim.progress += dtSec * 5.2;
      if (this.swingAnim.progress >= 1.0) {
        this.swingAnim.active = false;
        this.swingAnim.progress = 0;
      }
    }

    if (this.pitchAnim) {
      this.updatePitchAnimation(dtSec);
    }

    if (this.fieldPlay) {
      this.updateFieldPlay(dtSec);
    }
  }

  updatePitchAnimation(dtSec) {
    const p = this.pitchAnim;
    p.elapsed += dtSec;

    // 1. 와인드업 구간
    if (p.elapsed < p.windupDuration) {
      return;
    }

    // 2. 릴리스 순간
    if (!p.released) {
      p.released = true;
      this.sound.playPitchRelease(p.speedKmh);

      // 예약된 도루 사인이 있으면 투수가 공을 던지는 순간 빨간색 상자로 '도루 시도' 표시!
      if (this.pendingSteal && !this.pendingSteal.started) {
        this.pendingSteal.started = true;
        this.showBanner(
          '🚨 도루 시도!! (STEAL!)',
          `${this.pendingSteal.runner.name} ${this.pendingSteal.fromBaseNum + 1}루를 향해 전력 질주!`,
          '#ef4444',
          95
        );
      }

      // AI 타자일 경우 스윙 여부 및 타이밍 결정
      if (!this.isPlayerBatting()) {
        this.prepareCpuBatterDecision(p);
      }
    }

    const flightTime = p.elapsed - p.windupDuration;
    const progress = flightTime / p.durationSec;

    const pos = evaluatePitchTrajectory(p, Math.min(1.05, progress));
    p.curX = pos.nx;
    p.curY = pos.ny;

    // AI 타자 스윙 실행 시점 체크
    if (!this.isPlayerBatting() && p.aiWillSwing && !p.aiSwung && progress >= p.aiSwingProgress) {
      p.aiSwung = true;
      this.swingAnim = { active: true, progress: 0.01, time: performance.now(), nx: p.aiBatX, ny: p.aiBatY };
      this.evaluateSwingContact(progress);
      return;
    }

    // 3. 포수 미트 도달 완료 (타자가 스윙하지 않은 경우 스트라이크/볼 판정)
    if (progress >= 1.0 && !p.resolved) {
      p.resolved = true;
      const finalX = p.curX;
      const finalY = p.curY;
      const speedKmh = p.speedKmh;
      const pitchLabel = p.spec.shortName || p.pitchName;
      const swungMiss = Boolean(p.swungAndMissed);
      this.pitchAnim = null;

      this.sound.playMittCatch(speedKmh);

      const steal = this.pendingSteal && this.pendingSteal.started ? this.pendingSteal : null;

      if (swungMiss) {
        this.sound.playCall('STRIKE');
        const wasK = this.state.strikes + 1 >= 3;
        this.recordStrike(`헛스윙 스트라이크! (${pitchLabel} ${speedKmh}km/h)`, Boolean(steal));
        if (steal && this.state.outs < 3 && !this.state.gameOver) {
          this.startStealFieldPlay(steal.fromBaseNum, steal.runner, wasK);
        } else {
          this.pendingSteal = null;
        }
        return;
      }

      // 스트라이크 존 판정 (정규화 좌표 [-1.0, 1.0] 이내면 스트라이크)
      const isStrike = Math.abs(finalX) <= 1.02 && Math.abs(finalY) <= 1.02;
      if (isStrike) {
        this.sound.playCall('STRIKE');
        const wasK = this.state.strikes + 1 >= 3;
        this.recordStrike(`스트라이크! (${pitchLabel} ${speedKmh}km/h)`, Boolean(steal));
        if (steal && this.state.outs < 3 && !this.state.gameOver) {
          this.startStealFieldPlay(steal.fromBaseNum, steal.runner, wasK);
        } else {
          this.pendingSteal = null;
        }
      } else {
        this.sound.playCall('BALL');
        const wasWalk = this.state.balls + 1 >= 4;
        this.recordBall(`볼! (${pitchLabel} ${speedKmh}km/h)`, Boolean(steal && !wasWalk));
        if (steal && !wasWalk && !this.state.gameOver) {
          this.startStealFieldPlay(steal.fromBaseNum, steal.runner, false);
        } else {
          this.pendingSteal = null;
        }
      }
    }
  }

  prepareCpuBatterDecision(pitch) {
    const batter = this.getCurrentBatter();
    const finalPos = evaluatePitchTrajectory(pitch, 1.0);
    const inZone = Math.abs(finalPos.nx) <= 1.05 && Math.abs(finalPos.ny) <= 1.05;

    const diffSkill = this.state.difficulty === 'HARD' ? 0.48 : this.state.difficulty === 'NORMAL' ? 0.34 : 0.20;
    const eyeChance = (batter.contact / 100) * diffSkill;

    if (inZone) {
      pitch.aiWillSwing = Math.random() < 0.62 + diffSkill * 0.24;
    } else {
      // 볼존 유인구에 속을 확률 (특수 구종일수록 속을 확률 증가)
      const chaseBonus = pitch.spec.isSpecial ? 0.28 : 0.14;
      pitch.aiWillSwing = Math.random() < Math.max(0.25, 0.64 - eyeChance * 0.35 + chaseBonus);
    }

    const aimErr = (1 - diffSkill) * 0.65;
    pitch.aiBatX = finalPos.nx + (Math.random() - 0.5) * aimErr;
    pitch.aiBatY = finalPos.ny + (Math.random() - 0.5) * aimErr;
    pitch.aiSwingProgress = 0.92 + (Math.random() - 0.5) * (1 - diffSkill) * 0.24;
  }

  // ==========================================================================
  // 타구 및 수비수/주자 실시간 물리 업데이트 & 카메라 공 추적
  // ==========================================================================
  updateFieldPlay(dtSec) {
    const fp = this.fieldPlay;
    if (!fp) return;
    fp.elapsed += dtSec;

    const ball = fp.ball;

    // 수비수 모션 타이머 업데이트
    fp.fielders.forEach((f) => {
      if (f.actionTimer > 0) {
        f.actionTimer = Math.max(0, f.actionTimer - dtSec);
        if (f.actionTimer === 0) {
          f.actionState = 'IDLE';
        }
      }
    });

    // 1. 공의 이동
    if (!ball.holder) {
      ball.x += ball.vx * dtSec;
      ball.y += ball.vy * dtSec;

      if (ball.thrownToBase === null) {
        if (!fp.hrLanded) {
          ball.z += ball.vz * dtSec;
          ball.vz -= ball.gravity * dtSec;
        }

        if (ball.z <= 0 && !fp.isHomeRun) {
          ball.z = 0;
          if (!ball.bounced) {
            // 첫 바운드 위치가 파울 라인 바깥이면 파울 볼 판정 (1루·3루 선상 바깥쪽)
            if (ball.y < 0 || Math.abs(ball.x) > ball.y + 2) {
              this.fieldPlay = null;
              this.selectedRunnerSlot = 0;
              this.camera.mode = 'PITCH_BAT';
              this.handleFoulBall();
              return;
            }
            ball.bounced = true;
            // 바운드 시 뜬공 대기 중이던 주자들도 모두 출발 가능
            fp.runners.forEach((r) => {
              r.taggedUp = true;
            });
          }
          // 구르는 공이 속도가 살아있을 때 통통 튀기는 탄성 바운드 모션
          const groundSpeed = Math.hypot(ball.vx, ball.vy);
          ball.vz = groundSpeed > 9 ? Math.max(5.8, Math.abs(ball.vz) * 0.46) : 0;
          ball.vx *= 0.84;
          ball.vy *= 0.84;
          if (Math.hypot(ball.vx, ball.vy) < 4) {
            ball.vx = 0;
            ball.vy = 0;
            ball.vz = 0;
          }
        }

        // 내야(1루·3루 이전) 구역에서 파울 라인 밖으로 벗어난 타구 파울 판정
        if (!fp.isHomeRun && ball.bounced && ball.y < 96 && Math.abs(ball.x) > Math.max(3, ball.y + 3)) {
          this.fieldPlay = null;
          this.selectedRunnerSlot = 0;
          this.camera.mode = 'PITCH_BAT';
          this.handleFoulBall();
          return;
        }

        // 외야 펜스 거리 계산 및 홈런 판정 (시각적 펜스 호 P0(-385,385)-P1(0,695)-P2(385,385)와 일치)
        const distFromHome = Math.hypot(ball.x, ball.y);
        const angle = Math.atan2(ball.x, Math.max(1, ball.y));
        const fenceDist = 538 - Math.abs(angle) * 5;

        if (distFromHome >= fenceDist && !fp.isHomeRun) {
          // 파울 폴대 바깥으로 넘어간 타구는 파울 처리
          if (Math.abs(ball.x) > ball.y + 2) {
            this.fieldPlay = null;
            this.selectedRunnerSlot = 0;
            this.camera.mode = 'PITCH_BAT';
            this.handleFoulBall();
            return;
          }
          if (!ball.bounced && ball.z > FENCE_HEIGHT) {
            // 담장 밖 관중석으로 넘어간 홈런! (공은 멈추지 않고 계속 관중석으로 날아감)
            fp.isHomeRun = true;
            this.handleHomeRun();
          } else {
            // 펜스 쿠션 맞고 코앞 워닝트랙에 툭 떨어지도록 약한 반사 적용
            const safeR = fenceDist - 4;
            ball.x = (ball.x / distFromHome) * safeR;
            ball.y = (ball.y / distFromHome) * safeR;
            const bounceSpd = Math.min(10, Math.max(4, Math.hypot(ball.vx, ball.vy) * 0.06));
            ball.vx = -(ball.x / safeR) * bounceSpd;
            ball.vy = -(ball.y / safeR) * bounceSpd;
            ball.vz = 2.5;
            ball.bounced = true;
            // 펜스 바운드 시에도 뜬공 대기 중이던 주자들이 출발 가능하도록 해제
            fp.runners.forEach((r) => {
              r.taggedUp = true;
            });
          }
        }

        // 홈런 타구가 관중석에 도달하면 튀지 않고 그대로 안착
        if (fp.isHomeRun && (distFromHome >= fenceDist + 85 || ball.z <= 2)) {
          fp.hrLanded = true;
          ball.vx = 0;
          ball.vy = 0;
          ball.vz = 0;
          ball.z = Math.max(2, ball.z);
        }

        // 타구 예상 낙구/바운드 후 진로 예측 위치 계산
        if (!ball.bounced && ball.z > 0.3) {
          const disc = Math.max(0, ball.vz * ball.vz + 2 * ball.gravity * ball.z);
          const tLand = Math.min(4.2, (ball.vz + Math.sqrt(disc)) / ball.gravity);
          ball.landingX = ball.x + ball.vx * tLand;
          ball.landingY = ball.y + ball.vy * tLand;
          ball.tLand = tLand;
          ball.hasLanding = true;
        } else {
          // 바운드 후 구르거나 튀기는 공: 감쇠를 고려한 미래 진행 경로(약 0.7초 앞) 예측
          const damp = 0.84;
          ball.landingX = ball.x + ball.vx * 0.75 * damp;
          ball.landingY = ball.y + ball.vy * 0.75 * damp;
          ball.tLand = 0;
          ball.hasLanding = false;
        }
      } else {
        // 수비수가 베이스로 송구 중인 공
        const targetPos = getBaseWorldPos(ball.thrownToBase % 4);
        const distToTarget = Math.hypot(targetPos.x - ball.x, targetPos.y - ball.y);
        if (distToTarget <= 9) {
          this.handleBallArrivedAtBase(ball.thrownToBase, targetPos);
          if (!this.fieldPlay) return;
        }
      }
    } else {
      // 수비수가 공을 잡고 있는 상태
      ball.x = ball.holder.x;
      ball.y = ball.holder.y;
      ball.z = 2;
      ball.hasLanding = false;
    }

    // 2. 수비수 이동 및 포구 로직 (낙구 위치 예측 이동 + 수비 능력치 기반 속도 + 다이빙 캐치)
    if (!ball.holder && ball.thrownToBase === null && !fp.isHomeRun) {
      const targetBallX = ball.landingX !== undefined ? ball.landingX : ball.x;
      const targetBallY = ball.landingY !== undefined ? ball.landingY : ball.y;

      // (1) 낙구 예상 위치를 기준으로 가장 적합한 메인 포구 수비수(Primary Chaser) 1명 선정
      let primaryChaser = null;
      let minScore = 999999;

      const isOutfieldBall = targetBallY > 210 || ball.y > 210;

      fp.fielders.forEach((f) => {
        // 투수(pos 1)는 타구 직후 0.55초간 반응 지연
        if (f.pos === 1 && fp.elapsed < 0.55) return;
        // 포수(pos 2)는 홈 앞 빗맞은 타구(y < 32)가 아니면 홈플레이트 사수
        if (f.pos === 2 && (targetBallY >= 32 || fp.elapsed < 0.35)) return;

        const isOF = f.pos >= 7;
        if (isOutfieldBall && !isOF) return;
        if (!isOutfieldBall && isOF && targetBallY < 165) return;

        const dist = Math.hypot(targetBallX - f.x, targetBallY - f.y);
        let score = dist;
        if (f.pos === 1) score += 40;
        if (score < minScore) {
          minScore = score;
          primaryChaser = f;
        }
      });

      // (2) 각 수비수의 목표 좌표(tx, ty) 및 이동 처리
      for (const f of fp.fielders) {
        if (!this.fieldPlay || ball.holder) break;
        let tx = f.x;
        let ty = f.y;
        // 빨라진 타구 속도에 맞춰 수비수 이동 속도도 소폭 상향 (수비력 주 반영 + 소규모 주력 간섭)
        const defFactor = (f.defense - 80) * 0.50;
        const spdFactor = (f.speed - 80) * 0.18;
        let moveSpeed = 37 + defFactor + spdFactor;

        if (f === primaryChaser) {
          // [메인 수비수]: 뜬공은 낙구 위치로, 바운드된 안타/땅볼은 공이 튀겨서 갈 길목을 예측해 인터셉트!
          if (!ball.bounced && ball.z > 2.5) {
            const distToLand = Math.hypot(targetBallX - f.x, targetBallY - f.y);
            const canCatchInAir = distToLand <= moveSpeed * (ball.tLand || 0) + 8;
            if (canCatchInAir) {
              tx = targetBallX;
              ty = targetBallY;
            } else {
              // 노바운드 포구가 어려우면 1바운드 후 튕겨 나갈 예상 길목으로 미리 이동!
              tx = targetBallX + ball.vx * 0.55 * 0.84;
              ty = targetBallY + ball.vy * 0.55 * 0.84;
            }
          } else {
            // 바운드 후 공이 튀겨서 굴러가는 진로상에서 수비수가 가장 먼저 끊을 수 있는 최적 인터셉트 지점 계산
            const ballSpd = Math.hypot(ball.vx, ball.vy);
            if (ballSpd > 8) {
              let bestX = ball.x;
              let bestY = ball.y;
              const sampleTimes = [0.2, 0.45, 0.75, 1.1, 1.5, 1.9];
              for (const t of sampleTimes) {
                const effT = t * 0.82; // 잔디 마찰 감쇠 반영
                let px = ball.x + ball.vx * effT;
                let py = ball.y + ball.vy * effT;
                const pDist = Math.hypot(px, py);
                const pAng = Math.atan2(px, Math.max(1, py));
                const pFence = (538 - Math.abs(pAng) * 5) - 6;
                if (pDist > pFence && py > 0) {
                  px = (px / pDist) * pFence;
                  py = (py / pDist) * pFence;
                }
                const fTime = Math.hypot(px - f.x, py - f.y) / Math.max(1, moveSpeed);
                bestX = px;
                bestY = py;
                if (fTime <= t + 0.12) break;
              }
              tx = bestX;
              ty = bestY;
            } else {
              tx = ball.x;
              ty = ball.y;
            }
          }
          moveSpeed *= (f.pos >= 7 ? 1.03 : 0.98);
        } else {
          // [베이스 커버 및 포지션 사수] (확장된 내·외야 베이스 좌표 적용)
          if (f.pos === 1) {
            if (primaryChaser && primaryChaser.pos === 3) {
              tx = 96; ty = 96; // 1루 커버
            } else {
              tx = 0; ty = 68;
            }
          } else if (f.pos === 2) {
            tx = 0; ty = -8;
          } else if (f.pos === 3) {
            tx = 96; ty = 96;
          } else if (f.pos === 5) {
            tx = -96; ty = 96;
          } else if (f.pos === 4) {
            if (primaryChaser && (primaryChaser.pos === 5 || primaryChaser.pos === 6 || targetBallX < 0)) {
              tx = 0; ty = 192;
            } else {
              tx = DEFAULT_FIELD_POSITIONS[4].x;
              ty = DEFAULT_FIELD_POSITIONS[4].y;
            }
          } else if (f.pos === 6) {
            if (primaryChaser && (primaryChaser.pos === 3 || primaryChaser.pos === 4 || targetBallX >= 0)) {
              tx = 0; ty = 192;
            } else {
              tx = DEFAULT_FIELD_POSITIONS[6].x;
              ty = DEFAULT_FIELD_POSITIONS[6].y;
            }
          } else if (f.pos >= 7) {
            const defPos = DEFAULT_FIELD_POSITIONS[f.pos];
            if (isOutfieldBall) {
              tx = defPos.x + (targetBallX - defPos.x) * 0.38;
              ty = Math.max(255, defPos.y + (targetBallY - defPos.y) * 0.38);
            } else {
              tx = defPos.x;
              ty = defPos.y;
            }
          }
        }

        // 목표 지점으로 이동 및 부드러운 달리기 모션 블렌딩
        const dx = tx - f.x;
        const dy = ty - f.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.0) {
          f.x += (dx / dist) * Math.min(dist, moveSpeed * dtSec);
          f.y += (dy / dist) * Math.min(dist, moveSpeed * dtSec);
          f.runBlend = Math.min(1, (f.runBlend || 0) + dtSec * 7);
          if (f.actionTimer <= 0) {
            f.actionState = 'RUN';
          }
        } else {
          f.runBlend = Math.max(0, (f.runBlend || 0) - dtSec * 8);
          if (f.actionTimer <= 0) {
            f.actionState = f.runBlend > 0.15 ? 'RUN' : 'IDLE';
          }
        }

        // 수비수가 외야 펜스 및 좌우 관중석 경계를 뚫고 나가지 않도록 제한 (워닝트랙 공은 잡을 수 있게 -6m 유지)
        const fDist = Math.hypot(f.x, f.y);
        const fAngle = Math.atan2(f.x, Math.max(1, f.y));
        const maxFieldDist = (538 - Math.abs(fAngle) * 5) - 6;
        if (fDist > maxFieldDist && f.y > 0) {
          f.x = (f.x / fDist) * maxFieldDist;
          f.y = (f.y / fDist) * maxFieldDist;
        }
        const maxFoulSide = Math.max(30, f.y + 35);
        if (Math.abs(f.x) > maxFoulSide) {
          f.x = Math.sign(f.x) * maxFoulSide;
        }
        if (f.y < -14) f.y = -14;

        // 기본 포구 판정 (슬라이딩/다이빙 캐치는 수비 시 A키 또는 버튼으로 수동 발동)
        const dBall = Math.hypot(ball.x - f.x, ball.y - f.y);
        const baseCatchRad = f.pos === 1 ? 5.0 : (7.8 + (f.defense - 75) * 0.12);
        const isCatcherEarly = f.pos === 2 && fp.elapsed < 0.35;
        const isPitcherEarly = f.pos === 1 && fp.elapsed < 0.55;

        if (!isCatcherEarly && !isPitcherEarly && ball.z <= 12 && dBall <= baseCatchRad) {
          f.actionState = 'CATCH';
          f.actionTimer = 0.32;
          f.actionDuration = 0.32;
          this.handleFielderCatch(f);
          if (!this.fieldPlay) return;
          break;
        }
      }
    }

    // 송구 준비 동작(글러브에서 공을 빼고 스텝 밟기) 완료 시 실제 송구 발사
    if (fp.pendingThrow) {
      fp.pendingThrow.timer -= dtSec;
      if (fp.pendingThrow.timer <= 0) {
        const pt = fp.pendingThrow;
        fp.pendingThrow = null;
        if (ball.holder === pt.fielder) {
          this.executeThrowToBase(pt.fielder, pt.baseNum);
        }
      }
    }

    // 송구 중일 때 해당 목표 베이스 수비수가 베이스 위에 정확히 머물도록 보장
    if (ball.thrownToBase !== null) {
      const tb = ball.thrownToBase;
      const bPos = getBaseWorldPos(tb % 4);
      let targetPosNum = tb === 1 ? 3 : (tb === 2 ? 4 : (tb === 3 ? 5 : 2));
      const def = fp.fielders.find((f) => f.pos === targetPosNum) ||
                  fp.fielders.reduce((best, f) => Math.hypot(f.x - bPos.x, f.y - bPos.y) < Math.hypot(best.x - bPos.x, best.y - bPos.y) ? f : best);
      if (def) {
        const d = Math.hypot(bPos.x - def.x, bPos.y - def.y);
        if (d > 0.5) {
          def.x += ((bPos.x - def.x) / d) * Math.min(d, 48 * dtSec);
          def.y += ((bPos.y - def.y) / d) * Math.min(d, 48 * dtSec);
          def.runBlend = Math.min(1, (def.runBlend || 0) + dtSec * 8);
          if (def.actionTimer <= 0) def.actionState = 'RUN';
        } else {
          def.runBlend = Math.max(0, (def.runBlend || 0) - dtSec * 8);
          if (def.actionTimer <= 0) def.actionState = 'IDLE';
        }
      }
    }

    // 2-1. 공을 잡은 수비수의 실시간 태그 아웃 및 AI 추격/송구 판단
    if (ball.holder && ball.thrownToBase === null && !fp.isHomeRun) {
      // 루상에 안전히 안착하지 않은 주자가 공을 쥔 수비수와 닿으면 즉시 태그 아웃!
      for (const r of fp.runners) {
        if (r.isOut || r.scored || r.progress <= 0.03) continue;
        if (this.isRunnerSafeOnBase(r)) continue;
        const rw = getRunnerWorldPos(r.progress);
        const tagDist = Math.hypot(ball.holder.x - rw.x, ball.holder.y - rw.y);
        if (tagDist <= 10.5) {
          r.isOut = true;
          this.sound.playCall('OUT');
          this.showBanner(
            '태그 아웃! (TAG OUT)',
            `${ball.holder.name}의 직접 태그로 ${r.batter.name} 아웃!`,
            '#ef4444',
            80
          );
          this.recordFieldOut('TAG');
          if (this.state.outs >= 3 || !this.fieldPlay) return;
        }
      }

      // 컴퓨터가 수비 중일 때: 공을 쥔 수비수가 루 사이의 주자를 태그 추격하거나 포스/목표 베이스로 송구
      if (this.isPlayerBatting() && !fp.pendingThrow) {
        fp.aiThrowCooldown = Math.max(0, (fp.aiThrowCooldown || 0) - dtSec);
        const isOutfieldHit = ball.holder.pos >= 7 && ball.bounced;
        // 우선 포스 아웃 가능한 주자 또는 리터치 필요한 주자 찾기 (외야 안타 시 타자주자 1루 송구 제외)
        const activeRunners = fp.runners.filter((r) => !r.isOut && !r.scored);
        const retouchTarget = activeRunners.find((r) => r.needsRetouch);
        const forcedTarget = activeRunners
          .filter((r) => this.isRunnerForcedAtBase(r, r.startBase + 1) && !(isOutfieldHit && r.isBatterRunner))
          .sort((a, b) => b.startBase - a.startBase)[0];
        const movingTarget = activeRunners
          .filter((r) => !this.isRunnerSafeOnBase(r) && !(isOutfieldHit && r.isBatterRunner && r.targetBase <= 1))
          .sort((a, b) => b.progress - a.progress)[0];

        if (retouchTarget && fp.aiThrowCooldown <= 0) {
          const bPos = getBaseWorldPos(retouchTarget.startBase % 4);
          if (Math.hypot(ball.holder.x - bPos.x, ball.holder.y - bPos.y) > 12) {
            fp.aiThrowCooldown = 0.55;
            this.queueThrowWithPrepare(ball.holder, retouchTarget.startBase);
          }
        } else if (forcedTarget && fp.aiThrowCooldown <= 0) {
          const tb = Math.min(4, forcedTarget.startBase + 1);
          const bPos = getBaseWorldPos(tb % 4);
          if (Math.hypot(ball.holder.x - bPos.x, ball.holder.y - bPos.y) > 12) {
            fp.aiThrowCooldown = 0.55;
            this.queueThrowWithPrepare(ball.holder, tb);
          }
        } else if (movingTarget) {
          const rw = getRunnerWorldPos(movingTarget.progress);
          const dToRunner = Math.hypot(rw.x - ball.holder.x, rw.y - ball.holder.y);
          if (dToRunner <= 34) {
            // 가까우면 직접 주자를 향해 달려가 태그 시도
            const chaseSpeed = 26 + (ball.holder.speed - 70) * 0.25;
            ball.holder.x += ((rw.x - ball.holder.x) / dToRunner) * chaseSpeed * dtSec;
            ball.holder.y += ((rw.y - ball.holder.y) / dToRunner) * chaseSpeed * dtSec;
            ball.holder.runBlend = Math.min(1, (ball.holder.runBlend || 0) + dtSec * 8);
            if (ball.holder.actionTimer <= 0) ball.holder.actionState = 'RUN';
          } else if (fp.aiThrowCooldown <= 0) {
            const tb = Math.min(4, Math.max(1, movingTarget.targetBase));
            const bPos = getBaseWorldPos(tb % 4);
            if (Math.hypot(ball.holder.x - bPos.x, ball.holder.y - bPos.y) > 14) {
              fp.aiThrowCooldown = 0.65;
              this.queueThrowWithPrepare(ball.holder, tb);
            }
          }
        }
      }
    }

    // 3. 주자 이동 업데이트
    fp.runners.forEach((r) => {
      if (r.isOut || r.scored || !r.taggedUp) return;

      // 리터치 의무가 있는 주자가 원래 베이스로 돌아왔는지 체크
      if (r.needsRetouch && r.progress <= r.startBase + 0.04) {
        r.needsRetouch = false;
      }

      const diff = r.targetBase - r.progress;
      if (Math.abs(diff) < 0.02) {
        r.progress = r.targetBase;
        r.sliding = false;
        if (r.needsRetouch && r.progress <= r.startBase + 0.04) {
          r.needsRetouch = false;
        }
        if (r.progress >= 4.0) {
          r.scored = true;
          fp.pendingRuns = (fp.pendingRuns || 0) + 1;
          this.sound.playFanfare('SCORE');
          this.showBanner('홈 밟음! RUN!', `${r.batter.name} 홈 통과!`, '#22c55e', 75);
        }
        return;
      }

      const dir = diff > 0 ? 1 : -1;
      const slideBoost = r.sliding && Math.abs(diff) < 0.35 ? 1.15 : 1.0;
      // 전체 타자 평균 주력(80.68) 기준 1베이스 도달 2.8초(초당 1/2.8)로 주자 달리기 속도 대폭 상향
      const baseSpeedPerSec = ((1 / 2.8) + (r.batter.speed - 80.68) * 0.0042) * slideBoost;
      r.progress += dir * baseSpeedPerSec * dtSec;

      if (r.needsRetouch && r.progress <= r.startBase + 0.04) {
        r.needsRetouch = false;
      }

      if (dir > 0 && r.progress >= r.targetBase) {
        r.progress = r.targetBase;
        r.sliding = false;
        if (r.progress >= 4.0) {
          r.scored = true;
          fp.pendingRuns = (fp.pendingRuns || 0) + 1;
          this.sound.playFanfare('SCORE');
          this.showBanner('홈 밟음! RUN!', `${r.batter.name} 홈 통과!`, '#22c55e', 75);
        }
      } else if (dir < 0 && r.progress <= r.targetBase) {
        r.progress = r.targetBase;
        r.sliding = false;
      }
    });

    // AI 주자 진루·귀루 판단 (컴퓨터가 공격 중일 때 수비수 위치·송구 타이밍을 고려해 무리한 주루 방지)
    if (!this.isPlayerBatting()) {
      this.updateAiBaserunning();
    }

    // 3-1. 야구 규칙: 뒤 주자가 앞 주자를 추월하거나 한 베이스에 두 명이 겹치지 않도록 안전 간격 유지
    const orderedRunners = fp.runners
      .filter((r) => !r.isOut && !r.scored)
      .sort((a, b) => a.slot - b.slot);
    for (let i = 1; i < orderedRunners.length; i++) {
      const ahead = orderedRunners[i - 1];
      const behind = orderedRunners[i];
      if (ahead.targetBase < 4 && behind.targetBase >= ahead.targetBase) {
        // 앞 주자가 1,2,3루에 멈춰있고 뒤 주자가 바로 코앞까지 다가왔으면 앞 베이스까지만 목표 설정 (무한 진동 방지)
        if (Math.abs(ahead.targetBase - ahead.progress) < 0.05 && ahead.targetBase >= 1 && behind.progress >= ahead.targetBase - 0.15) {
          behind.targetBase = Math.max(0, ahead.targetBase - 1);
        } else if (behind.targetBase > ahead.targetBase) {
          behind.targetBase = ahead.targetBase;
        }
      }
      if (behind.progress > ahead.progress - 0.08) {
        behind.progress = Math.max(0, ahead.progress - 0.08);
      }
    }

    // 4. 카메라가 항상 공의 현재 위치(ball.x, ball.y)를 향하도록 부드럽게 추적!
    this.camera.targetX = ball.x;
    this.camera.targetY = Math.max(35, ball.y);
    this.camera.x += (this.camera.targetX - this.camera.x) * 0.18;
    this.camera.y += (this.camera.targetY - this.camera.y) * 0.18;

    this.updateMinimapHUD();

    // 5. 모든 주자가 베이스에 안전하게 안착하고 공이 수비수에게 잡혀 플레이가 멈추면 다음 타석으로 전환
    const anyRunning = fp.runners.some(
      (r) => !r.isOut && !r.scored && (!this.isRunnerSafeOnBase(r) || Math.abs(r.targetBase - r.progress) > 0.03)
    );

    if ((ball.holder && !anyRunning) || fp.elapsed > 18.0) {
      fp.settledTimer += dtSec;
      if (fp.settledTimer >= 1.5 || fp.elapsed > 18.0) {
        this.finishFieldPlay();
      }
    } else {
      fp.settledTimer = 0;
    }
  }

  /**
   * 컴퓨터 공격 시 AI 주자의 추가 진루 및 무리한 주루 귀루 판단
   */
  updateAiBaserunning() {
    const fp = this.fieldPlay;
    if (!fp || fp.isHomeRun) return;
    const ball = fp.ball;
    if (ball.caughtInAir) return;

    const ordered = fp.runners
      .filter((r) => !r.isOut && !r.scored && r.taggedUp)
      .sort((a, b) => a.slot - b.slot);

    // 1) 수비수가 이미 공을 잡았거나 송구 중일 때: 포스가 아닌 주자가 무리하게 뛰고 있으면 안전 귀루
    for (let i = 0; i < ordered.length; i++) {
      const r = ordered[i];
      if (r.isBatterRunner || r.needsRetouch) continue;
      if (this.isRunnerForcedAtBase(r, r.targetBase)) continue;
      if (r.targetBase <= r.startBase || r.progress >= r.targetBase - 0.08) continue;
      if (!ball.holder && ball.thrownToBase === null) continue;

      const runnerSpd = Math.max(0.2, (1 / 2.8) + (r.batter.speed - 80.68) * 0.0042);
      const nextPos = getBaseWorldPos(r.targetBase % 4);
      const throwSpd = ball.throwSpeed || 165;

      let defToTargetTime = 99;
      if (ball.thrownToBase === r.targetBase) {
        defToTargetTime = Math.hypot(nextPos.x - ball.x, nextPos.y - ball.y) / throwSpd;
      } else if (ball.holder) {
        const dHolderToBase = Math.hypot(nextPos.x - ball.holder.x, nextPos.y - ball.holder.y);
        defToTargetTime = (dHolderToBase < 16 ? 0.05 : 0.28 + dHolderToBase / throwSpd);
      } else {
        continue;
      }

      const runToTargetTime = (r.targetBase - r.progress) / runnerSpd;
      const frac = r.progress - Math.floor(r.progress);
      if (runToTargetTime > defToTargetTime - 0.18 && frac < 0.58) {
        const prevBase = Math.max(r.startBase, Math.floor(r.progress));
        const behindPushing = ordered.some((other) => other !== r && other.slot > r.slot && other.progress >= prevBase - 0.12);
        if (!behindPushing) {
          r.targetBase = prevBase;
        }
      }
    }

    // 2) 공이 바운드됐고 아직 수비수가 포구 전일 때만 수비 거리·송구 시간을 계산해 추가 진루 판단
    if (!ball.bounced || ball.holder || ball.thrownToBase !== null || ball.y <= 195) return;

    let minPickupTime = 99;
    for (const f of fp.fielders) {
      const defFactor = (f.defense - 80) * 0.50;
      const spdFactor = (f.speed - 80) * 0.18;
      const moveSpd = Math.max(20, 37 + defFactor + spdFactor);
      const tPick = Math.hypot(ball.x - f.x, ball.y - f.y) / moveSpd;
      if (tPick < minPickupTime) minPickupTime = tPick;
    }

    for (let i = 0; i < ordered.length; i++) {
      const r = ordered[i];
      if (r.progress < r.targetBase - 0.05 || r.targetBase >= 4) continue;
      if (r.targetBase - r.startBase >= 2) continue;

      const nextBase = r.targetBase + 1;
      const aheadBlocking = i > 0 && ordered[i - 1].targetBase < 4 && ordered[i - 1].targetBase < nextBase;
      if (aheadBlocking) continue;

      const nextPos = getBaseWorldPos(nextBase % 4);
      const throwSpd = ball.throwSpeed || 165;
      const defenseTotalTime = minPickupTime + 0.30 + Math.hypot(nextPos.x - ball.x, nextPos.y - ball.y) / throwSpd;
      const runnerSpd = Math.max(0.2, (1 / 2.8) + (r.batter.speed - 80.68) * 0.0042);
      const runTime = (nextBase - r.progress) / runnerSpd;

      const margin = nextBase === 4 ? (this.state.outs === 2 ? 0.38 : 0.68) : 0.55;
      if (defenseTotalTime - runTime >= margin) {
        r.targetBase = nextBase;
      }
    }
  }

  /**
   * 주자가 현재 루상에 안전하게 안착해 있는지 여부 (태그 아웃 면제 여부)
   */
  isRunnerSafeOnBase(runner) {
    if (runner.needsRetouch) return false;
    const nearest = Math.round(runner.progress);
    if (nearest < 1 || nearest > 3) return false;
    return Math.abs(runner.progress - nearest) <= 0.045;
  }

  /**
   * 야구 공식 규칙에 따른 동적 포스 플레이 판정
   * - 뒤 주자가 먼저 아웃되면 포스 상태는 즉시 해제됨
   * - 주자가 자기 다음 의무 베이스(startBase + 1)보다 더 앞선 베이스로 뛰면 태그 플레이
   */
  isRunnerForcedAtBase(runner, baseNum) {
    const fp = this.fieldPlay;
    if (!fp || fp.ball.caughtInAir) return false;
    if (runner.isOut || runner.scored) return false;
    if (baseNum !== runner.startBase + 1) return false;
    if (runner.progress >= baseNum - 0.04) return false;

    if (runner.isBatterRunner) {
      return baseNum === 1;
    }

    // 바로 뒤 베이스(startBase - 1)에서 출발한 주자가 아직 살아있고 앞을 밀어내고 있는지 확인
    const behind = fp.runners.find((r) => !r.isBatterRunner && r.startBase === runner.startBase - 1)
      || (runner.startBase === 1 ? fp.runners.find((r) => r.isBatterRunner) : null);

    if (!behind || behind.isOut || behind.scored) return false;
    if (behind.progress >= runner.startBase - 0.04) return true;
    return this.isRunnerForcedAtBase(behind, runner.startBase);
  }

  /**
   * 인플레이 중 아웃 기록 (3아웃째 포스/플라이 아웃 시 득점 무효 규칙 적용)
   */
  recordFieldOut(outType) {
    const fp = this.fieldPlay;
    this.state.outs += 1;
    if (this.state.outs >= 3) {
      if (fp && (outType === 'FORCE' || outType === 'FLY')) {
        if (fp.pendingRuns > 0) {
          this.showBanner('3아웃! 득점 무효', '포스/플라이 아웃으로 3아웃이 성립되어 득점이 인정되지 않습니다.', '#ef4444', 90);
        }
        fp.pendingRuns = 0;
      } else if (fp && fp.pendingRuns > 0) {
        this.addRunToOffense(fp.pendingRuns);
        fp.pendingRuns = 0;
      }
      this.handleThreeOutsChangeInning();
    }
  }

  handleFielderCatch(fielder) {
    const fp = this.fieldPlay;
    if (!fp || this.state.gameOver) return;
    const ball = fp.ball;
    if (ball.holder) return;
    ball.holder = fielder;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    this.sound.playMittCatch(142);

    // 노바운드 플라이 캐치 판정!
    if (!ball.bounced) {
      ball.caughtInAir = true;
      const batterRunner = fp.runners.find((r) => r.isBatterRunner);
      if (batterRunner && !batterRunner.isOut) {
        batterRunner.isOut = true;
        this.sound.playCall('OUT');
        this.showBanner('플라이 아웃! (FLY OUT)', `${fielder.label} ${fielder.name} 깔끔하게 잡아냅니다!`, '#ef4444', 85);
        this.recordFieldOut('FLY');
        if (this.state.outs >= 3 || !this.fieldPlay) return;
      }
      // 플라이 포구 시 기존 루상 주자들은 태그업 가능 (이미 떠난 주자는 리터치 의무 부여)
      const catchDistFromHome = Math.hypot(fielder.x, fielder.y);
      const canTryTagUp = !this.isPlayerBatting() && this.state.outs < 2;
      // 선두 주자(slot 오름차순)부터 차례대로 태그업 여부 판단
      const nonBatterRunners = fp.runners
        .filter((r) => !r.isBatterRunner && !r.isOut && !r.scored)
        .sort((a, b) => a.slot - b.slot);

      nonBatterRunners.forEach((r) => {
        r.isForced = false;
        r.taggedUp = true;
        const leftBase = r.progress > r.startBase + BASE_LEAD_PROGRESS + 0.025;
        if (leftBase) {
          r.needsRetouch = true;
        }
        if (!this.isPlayerBatting()) {
          // 기본은 반드시 자기 베이스 유지 또는 리터치 귀루 (기존 포스 targetBase 초기화!)
          r.targetBase = r.startBase;

          // 깊은 외야 뜬공이고 루상에 서 있었을 때만 안전 마진을 확인해 태그업 진루
          if (canTryTagUp && !leftBase && r.startBase < 4) {
            const nextBase = r.startBase + 1;
            const aheadBlocking = nonBatterRunners.some(
              (other) => other !== r && other.startBase === nextBase && other.targetBase <= nextBase
            );
            const minDepth = r.startBase === 3 ? 275 : (r.startBase === 2 ? 320 : 365);
            if (!aheadBlocking && catchDistFromHome >= minDepth) {
              const targetPos = getBaseWorldPos(nextBase % 4);
              const throwDist = Math.hypot(fielder.x - targetPos.x, fielder.y - targetPos.y);
              const defenseTime = 0.50 + throwDist / (ball.throwSpeed || 165);
              const runnerSpd = (1 / 2.8) + (r.batter.speed - 80.68) * 0.0042;
              const runTime = 1.0 / Math.max(0.2, runnerSpd);
              const margin = r.startBase === 3 ? 0.05 : 0.35;
              if (defenseTime - runTime >= margin) {
                r.targetBase = nextBase;
              }
            }
          }
        }
      });
    }

    // 플레이어 수비 시 예약된 송구가 있으면 준비 동작 후 송구, 컴퓨터 수비 시에는 선두 주자/리터치 베이스로 준비 동작 후 송구
    if (this.isPlayerBatting()) {
      const isOutfieldHit = fielder.pos >= 7 && ball.bounced;
      const retouchRunner = fp.runners.find((r) => !r.isOut && !r.scored && r.needsRetouch);
      const forcedRunner = fp.runners
        .filter((r) => !r.isOut && !r.scored && this.isRunnerForcedAtBase(r, r.startBase + 1) && !(isOutfieldHit && r.isBatterRunner))
        .sort((a, b) => b.startBase - a.startBase)[0];
      const movingRunner = fp.runners
        .filter((r) => !r.isOut && !r.scored && !this.isRunnerSafeOnBase(r) && !(isOutfieldHit && r.isBatterRunner && r.targetBase <= 1))
        .sort((a, b) => b.progress - a.progress)[0];

      if (retouchRunner) {
        this.queueThrowWithPrepare(fielder, retouchRunner.startBase);
      } else if (forcedRunner) {
        this.queueThrowWithPrepare(fielder, Math.min(4, forcedRunner.startBase + 1));
      } else if (movingRunner) {
        this.queueThrowWithPrepare(fielder, Math.min(4, Math.max(1, movingRunner.targetBase)));
      }
    } else if (fp.queuedThrowBase) {
      const qb = fp.queuedThrowBase;
      fp.queuedThrowBase = null;
      this.queueThrowWithPrepare(fielder, qb);
    }
  }

  handleBallArrivedAtBase(baseNum, basePos) {
    const fp = this.fieldPlay;
    if (!fp) return;
    const ball = fp.ball;

    // 수비수가 베이스 근처에 있는지 확인 (수비수가 없는 베이스면 송구 실책/무효화)
    const receiver = fp.fielders.reduce((best, f) =>
      Math.hypot(f.x - basePos.x, f.y - basePos.y) < Math.hypot(best.x - basePos.x, best.y - basePos.y) ? f : best
    );
    const receiverDistToBase = Math.hypot(receiver.x - basePos.x, receiver.y - basePos.y);

    ball.thrownToBase = null;
    ball.holder = receiver;
    ball.x = basePos.x;
    ball.y = basePos.y;
    this.sound.playMittCatch(148);

    // 수비수가 베이스로부터 16m 이상 떨어져 있으면 베이스 커버 실패(세이프)
    if (receiverDistToBase > 16) {
      this.showBanner('베이스 커버 없음!', '수비수가 베이스에 없어 주자가 세이프됩니다!', '#38bdf8', 65);
      return;
    }

    // 해당 베이스와 관련된 주자 탐색 (1순위: 리터치 어필 대상, 2순위: 목표 베이스가 일치하는 주자, 3순위: 근처 주자)
    const targetProgress = baseNum;
    const candidate =
      fp.runners.find((r) => !r.isOut && !r.scored && r.needsRetouch && r.startBase === targetProgress) ||
      fp.runners.find((r) => !r.isOut && !r.scored && r.targetBase === targetProgress) ||
      fp.runners.find((r) => !r.isOut && !r.scored && Math.abs(r.progress - targetProgress) < 0.75);

    if (!candidate) return;

    // 1. 플라이 아웃 후 리터치(태그업) 어필 아웃 체크
    if (candidate.needsRetouch && candidate.startBase === targetProgress) {
      candidate.isOut = true;
      this.sound.playCall('OUT');
      this.showBanner(
        `${baseNum}루 리터치 아웃! (APPEAL OUT)`,
        `${candidate.batter.name} 귀루 전 ${receiver.name}의 베이스 포구로 아웃!`,
        '#ef4444',
        85
      );
      this.recordFieldOut('RETOUCH');
      return;
    }

    // 2. 동적 포스 플레이 vs 태그 플레이 구분
    const isForcePlay = this.isRunnerForcedAtBase(candidate, baseNum);
    const safeThreshold = candidate.sliding ? 0.14 : 0.05;
    const isReturning = candidate.progress > targetProgress + 0.04;
    const arrivedInTime = isReturning
      ? candidate.progress <= targetProgress + safeThreshold
      : candidate.progress >= targetProgress - safeThreshold;

    if (!arrivedInTime) {
      if (isForcePlay) {
        // 포스 아웃: 베이스만 먼저 밟으면 즉시 아웃
        candidate.isOut = true;
        this.sound.playCall('OUT');
        this.showBanner(
          `${baseNum === 4 ? '홈' : baseNum + '루'} 포스 아웃! (FORCE OUT)`,
          `${receiver.name}의 베이스 포구로 ${candidate.batter.name} 아웃!`,
          '#ef4444',
          80
        );
        this.recordFieldOut('FORCE');
      } else {
        // 태그 플레이: 공을 받은 수비수와 주자의 실제 거리 확인 (절대 순간이동 세이프 시키지 않음!)
        const runnerWorld = getRunnerWorldPos(candidate.progress);
        const tagDist = Math.hypot(receiver.x - runnerWorld.x, receiver.y - runnerWorld.y);
        if (tagDist <= 12.5) {
          candidate.isOut = true;
          this.sound.playCall('OUT');
          this.showBanner(
            `${baseNum === 4 ? '홈' : baseNum + '루'} 태그 아웃! (TAG OUT)`,
            `${receiver.name}의 완벽한 태그로 ${candidate.batter.name} 아웃!`,
            '#ef4444',
            80
          );
          this.recordFieldOut('TAG');
        } else {
          // 주자가 아직 멀리 있음 -> 런다운/태그 대기 (주자 귀루 또는 진루 계속 가능)
          this.showBanner('태그 플레이!', `${receiver.name} 공을 잡고 주자를 주시합니다!`, '#facc15', 50);
        }
      }
    } else {
      candidate.progress = targetProgress;
      if (targetProgress === 4) {
        candidate.scored = true;
        fp.pendingRuns = (fp.pendingRuns || 0) + 1;
        this.sound.playFanfare('SCORE');
        this.showBanner('홈 세이프!! 득점!', `${candidate.batter.name} 간발의 차로 홈 세이프!`, '#22c55e', 85);
      } else {
        this.sound.playCall('SAFE');
        this.showBanner(`${baseNum}루 세이프! SAFE!`, `${candidate.batter.name} ${baseNum}루 안착!`, '#22c55e', 70);
      }
    }
  }

  handleHomeRun() {
    const fp = this.fieldPlay;
    if (!fp) return;
    const batter = this.getCurrentBatter();
    const runs = fp.runners.filter((r) => !r.isOut && !r.scored).length + (fp.pendingRuns || 0);

    this.sound.playFanfare('HOMERUN');
    this.addRunToOffense(runs);
    this.state.bases = [null, null, null];

    const hrTitle = runs === 4 ? '만루 홈런!! (GRAND SLAM!)' : `${runs}점 홈런!! (HOME RUN!)`;
    this.showBanner(hrTitle, `${batter.name} 담장을 훌쩍 넘기는 대형 아치를 그립니다!`, '#facc15', 130);

    setTimeout(() => {
      this.fieldPlay = null;
      this.camera.mode = 'PITCH_BAT';
      this.advanceBatterAndResetCount();
    }, 1400);
  }

  finishFieldPlay() {
    const fp = this.fieldPlay;
    if (!fp) return;

    // 이 플레이 동안 보류되었던 득점 확정
    if (fp.pendingRuns > 0) {
      this.addRunToOffense(fp.pendingRuns);
      fp.pendingRuns = 0;
    }

    // 살아남은 주자들을 새로운 루상(1,2,3루)에 중복 없이 배치
    const newBases = [null, null, null];
    const survivors = fp.runners
      .filter((r) => !r.isOut && !r.scored)
      .sort((a, b) => b.progress - a.progress);

    survivors.forEach((r) => {
      let finalBase = Math.max(1, Math.min(4, Math.floor(r.progress + 0.25)));
      if (finalBase === 4) {
        this.addRunToOffense(1);
      } else {
        while (finalBase >= 1 && newBases[finalBase - 1]) {
          finalBase--;
        }
        if (finalBase >= 1) {
          newBases[finalBase - 1] = r.batter;
        }
      }
    });

    const wasStealPlay = Boolean(fp.isStealPlay);
    const stealWasStrikeout = Boolean(fp.stealWasStrikeout);

    this.state.bases = newBases;
    this.fieldPlay = null;
    this.selectedRunnerSlot = 0;
    this.camera.mode = 'PITCH_BAT';
    this.renderBottomActionControls();

    if (!this.state.gameOver) {
      if (wasStealPlay && !stealWasStrikeout) {
        // 도루 승부 종료 후 삼진이 아니었다면 같은 타자와 볼카운트 유지한 채 다음 투구로 이어감
        this.saveStateToStorage();
        this.updateAllHUD();
        this.updateSituationBGM();
        this.scheduleNextActionIfNeeded();
      } else {
        this.advanceBatterAndResetCount();
      }
    }
  }

  // ==========================================================================
  // 야구 규칙 (볼/스트라이크/아웃/이닝 교대/9회 종료 판정)
  // ==========================================================================
  addRunToOffense(runs) {
    if (this.state.isTop) {
      this.state.score.away += runs;
    } else {
      this.state.score.home += runs;
    }

    // 9회말 이후 홈팀이 역전하면 즉시 끝내기 승리!
    if (!this.state.isTop && this.state.inning >= this.state.maxInnings && this.state.score.home > this.state.score.away) {
      this.endGame('끝내기 승리!');
    }
  }

  recordStrike(reasonText, deferNextAction = false) {
    this.state.strikes++;
    if (this.state.strikes >= 3) {
      this.showBanner('삼진 아웃! (STRIKE OUT!)', reasonText, '#ef4444', 85);
      this.recordOut(1);
      if (this.state.outs < 3 && !this.state.gameOver && !deferNextAction) {
        this.advanceBatterAndResetCount();
      }
    } else {
      this.showBanner(reasonText, `볼카운트 ${this.state.balls}B - ${this.state.strikes}S`, '#facc15', 60);
      this.saveStateToStorage();
      this.updateAllHUD();
      if (!deferNextAction) {
        this.scheduleNextActionIfNeeded();
      }
    }
  }

  recordBall(reasonText, deferNextAction = false) {
    this.state.balls++;
    if (this.state.balls >= 4) {
      const batter = this.getCurrentBatter();
      this.showBanner('볼넷 출루! (BASE ON BALLS)', `${batter.name} 침착하게 1루로 걸어 나갑니다.`, '#22c55e', 80);
      this.advanceRunnersOnWalk(batter);
      this.advanceBatterAndResetCount();
    } else {
      this.showBanner(reasonText, `볼카운트 ${this.state.balls}B - ${this.state.strikes}S`, '#22c55e', 60);
      this.saveStateToStorage();
      this.updateAllHUD();
      if (!deferNextAction) {
        this.scheduleNextActionIfNeeded();
      }
    }
  }

  advanceRunnersOnWalk(batter) {
    const b = this.state.bases;
    if (b[0] && b[1] && b[2]) {
      this.addRunToOffense(1);
      b[2] = b[1];
      b[1] = b[0];
      b[0] = batter;
    } else if (b[0] && b[1]) {
      b[2] = b[1];
      b[1] = b[0];
      b[0] = batter;
    } else if (b[0]) {
      b[1] = b[0];
      b[0] = batter;
    } else {
      b[0] = batter;
    }
  }

  recordOut(count = 1) {
    this.state.outs += count;
    if (this.state.outs >= 3) {
      this.handleThreeOutsChangeInning();
    }
  }

  advanceBatterAndResetCount() {
    const sideKey = this.state.isTop ? 'away' : 'home';
    this.state.batterIdx[sideKey] = (this.state.batterIdx[sideKey] + 1) % 9;
    this.state.balls = 0;
    this.state.strikes = 0;
    this.isBuntMode = false;
    this.waitingForBatterReady = true; // 다음 타자 타석 시 다시 클릭 전까지 정지
    this.saveStateToStorage();
    this.updateAllHUD();
    this.updateSituationBGM();
    this.checkCpuPitcherChange(); // 상대 CPU 투수 교체 체크
    this.scheduleNextActionIfNeeded();
  }

  handleThreeOutsChangeInning() {
    this.pitchAnim = null;
    this.fieldPlay = null;
    this.camera.mode = 'PITCH_BAT';
    this.isBuntMode = false;
    this.selectedRunnerSlot = 0;

    const sideKey = this.state.isTop ? 'away' : 'home';
    this.state.batterIdx[sideKey] = (this.state.batterIdx[sideKey] + 1) % 9;
    this.state.balls = 0;
    this.state.strikes = 0;
    this.state.outs = 0;
    this.state.bases = [null, null, null];

    // 9회초 종료 시 홈팀이 이미 앞서고 있으면 9회말 생략 후 경기 종료
    if (this.state.isTop && this.state.inning >= this.state.maxInnings && this.state.score.home > this.state.score.away) {
      this.endGame();
      return;
    }

    // 9회말 종료 시 승패 결정 (동점이면 연장전 진행)
    if (!this.state.isTop && this.state.inning >= this.state.maxInnings && this.state.score.away !== this.state.score.home) {
      this.endGame();
      return;
    }

    if (this.state.isTop) {
      this.state.isTop = false;
    } else {
      this.state.isTop = true;
      this.state.inning++;
    }

    this.waitingForBatterReady = true;
    this.syncSelectedPitch();
    this.checkCpuPitcherChange(); // 이닝 교대 시 상대 투수 교체 체크
    this.saveStateToStorage();
    this.updateAllHUD();
    this.updateSituationBGM();
    this.showBanner(
      '3아웃 공수교대!',
      `${this.state.inning}회${this.state.isTop ? '초' : '말'} ${this.isPlayerBatting() ? '공격' : '수비'}을 시작합니다.`,
      '#38bdf8',
      100
    );
    this.scheduleNextActionIfNeeded();
  }

  endGame(extraLabel = '') {
    this.state.gameOver = true;
    const awayTeam = this.getAwayTeam();
    const homeTeam = this.getHomeTeam();
    const awayWin = this.state.score.away > this.state.score.home;
    const winTeam = awayWin ? awayTeam : homeTeam;
    const isPlayerWin = (awayWin && this.state.isPlayerFirst) || (!awayWin && !this.state.isPlayerFirst);

    this.sound.playFanfare(isPlayerWin ? 'HOMERUN' : 'OUT');
    this.saveStateToStorage();

    const modal = this.container.querySelector('#bb-wizard-modal');
    const content = this.container.querySelector('#bb-wizard-content');
    modal.classList.remove('hidden');

    content.innerHTML = `
      <div class="bb-wizard-title" style="justify-content:center;font-size:1.5rem;color:${isPlayerWin ? '#facc15' : '#f87171'};">
        🏆 ${winTeam.name} 승리! ${extraLabel}
      </div>
      <p class="bb-wizard-sub" style="text-align:center;font-size:1.05rem;color:#f8fafc;">
        최종 스코어: <strong>${awayTeam.name} ${this.state.score.away}</strong> : <strong>${this.state.score.home} ${homeTeam.name}</strong>
      </p>
      <div class="bb-btn-row" style="justify-content:center;margin-top:16px;">
        <button class="bb-btn bb-btn-primary" id="bb-btn-newgame">새 경기 시작하기 ▶</button>
      </div>
    `;

    content.querySelector('#bb-btn-newgame').addEventListener('click', () => {
      this.clearStorageAndRestart();
    });
  }

  showBanner(text, subText = '', color = '#facc15', durationFrames = 75) {
    this.banner = { text, subText, color, timer: durationFrames };
  }

  // ==========================================================================
  // 캔버스 렌더링 (1. 투구/타격 3D 원근 뷰 & 2. 타구 추적 Follow-Cam 뷰)
  // ==========================================================================
  draw() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.vWidth, this.vHeight);

    if (this.camera.mode === 'FIELD_FOLLOW' && this.fieldPlay) {
      this.drawFieldFollowView(ctx);
    } else {
      this.drawPitchBatView(ctx);
    }

    this.drawBannerOverlay(ctx);
  }

  /**
   * 1. 투구/타격 시점 (포수 뒤에서 마운드와 타석을 바라보는 시점)
   */
  drawPitchBatView(ctx) {
    const midX = this.vWidth / 2;

    // 1. 밤하늘 그라데이션
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
    skyGrad.addColorStop(0, '#020617');
    skyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.vWidth, 260);

    // 2. 야구장 조명탑 4기 (좌우 외야 라이트 타워 + 빛 원뿔)
    const towerXs = [120, 290, this.vWidth - 290, this.vWidth - 120];
    towerXs.forEach((tx) => {
      // 기둥
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx - 4, 48, 8, 120);
      // 조명 패널
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx - 24, 30, 48, 22);
      // LED 라이트 8구
      ctx.fillStyle = '#fef08a';
      for (let lx = -18; lx <= 18; lx += 12) {
        for (let ly = 35; ly <= 45; ly += 10) {
          ctx.beginPath();
          ctx.arc(tx + lx, ly, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // 빛 확산 원뿔
      const lightGrad = ctx.createLinearGradient(tx, 48, tx, 280);
      lightGrad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
      lightGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.moveTo(tx - 22, 52);
      ctx.lineTo(tx + 22, 52);
      ctx.lineTo(tx + 95, 290);
      ctx.lineTo(tx - 95, 290);
      ctx.closePath();
      ctx.fill();
    });

    // 3. 외야 관중석 스탠드 (다층 계단) & 수많은 관중
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 128, this.vWidth, 105);
    ctx.fillStyle = '#1e293b';
    for (let sy = 136; sy < 228; sy += 22) {
      ctx.fillRect(0, sy, this.vWidth, 14);
    }

    // 관중 도트 렌더링 (팀 컬러 + 응원봉 반짝임)
    const crowdColors = ['#38bdf8', '#facc15', '#f8fafc', '#ef4444', '#a78bfa', '#34d399'];
    const pulse = Math.sin(performance.now() * 0.004);
    for (let cy = 140; cy <= 222; cy += 14) {
      for (let cx = 14; cx < this.vWidth; cx += 16) {
        const seed = (cx * 13 + cy * 7) % 17;
        if (seed === 0) continue; // 통로 빈자리
        ctx.fillStyle = crowdColors[(cx + cy) % crowdColors.length];
        ctx.beginPath();
        ctx.arc(cx + (cy % 8) - 4, cy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (seed === 5 && pulse > 0.3) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(cx + 2, cy - 6, 2, 5);
        }
      }
    }

    // 4. 중앙 외야 대형 전광판 (Scoreboard)
    const sbW = 340;
    const sbH = 98;
    const sbX = midX - sbW / 2;
    const sbY = 26;
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(sbX, sbY, sbW, sbH, 8);
    ctx.fill();
    ctx.stroke();

    // 전광판 상단 바
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sbX + 4, sbY + 4, sbW - 8, 22);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    const innStr = this.state.setupDone ? `${this.state.inning}회${this.state.isTop ? '초' : '말'}` : 'PRE-GAME';
    ctx.fillText(`⚾ KBO ALL-STAR STADIUM  |  ${innStr}`, midX, sbY + 19);

    if (this.state.setupDone) {
      const awayT = this.getAwayTeam();
      const homeT = this.getHomeTeam();
      // 팀명 & 점수
      ctx.font = '900 15px Pretendard, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'right';
      ctx.fillText(`${awayT.shortName} ${this.state.score.away}`, midX - 12, sbY + 48);
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(':', midX, sbY + 48);
      ctx.fillStyle = '#facc15';
      ctx.textAlign = 'left';
      ctx.fillText(`${this.state.score.home} ${homeT.shortName}`, midX + 12, sbY + 48);

      // B - S - O LED 램프
      const drawLedRow = (label, count, max, lx, ly, color) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 10px Pretendard, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label, lx, ly + 3);
        for (let i = 0; i < max; i++) {
          ctx.fillStyle = i < count ? color : '#334155';
          ctx.beginPath();
          ctx.arc(lx + 18 + i * 13, ly, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawLedRow('B', this.state.balls, 3, sbX + 26, sbY + 75, '#22c55e');
      drawLedRow('S', this.state.strikes, 2, sbX + 125, sbY + 75, '#facc15');
      drawLedRow('O', this.state.outs, 2, sbX + 215, sbY + 75, '#ef4444');
    }

    // 5. 외야 펜스 (짙은 녹색 벽면 + 광고 보드 + 거리 표지 + 파울 폴대)
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 228, this.vWidth, 32);
    // 광고 패널 느낌
    ctx.fillStyle = '#065f46';
    for (let px = 40; px < this.vWidth - 40; px += 140) {
      ctx.fillRect(px, 234, 110, 20);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = 'bold 10px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('100M', 85, 248);
    ctx.fillText('120M', midX, 248);
    ctx.fillText('100M', this.vWidth - 85, 248);

    // 상단 노란 홈런 라인
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 228);
    ctx.lineTo(this.vWidth, 228);
    ctx.stroke();

    // 좌우 파울 폴대
    ctx.fillStyle = '#facc15';
    ctx.fillRect(66, 80, 6, 152);
    ctx.fillRect(this.vWidth - 72, 80, 6, 152);

    // 6. 워닝 트랙 & 잔디 그라운드 (잔디 깎기 줄무늬)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 258, this.vWidth, 16);

    const grassGrad = ctx.createLinearGradient(0, 274, 0, this.vHeight);
    grassGrad.addColorStop(0, '#15803d');
    grassGrad.addColorStop(0.55, '#166534');
    grassGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 274, this.vWidth, this.vHeight - 274);

    // 잔디 깎기 세로/원근 줄무늬
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let i = -5; i <= 5; i += 2) {
      ctx.beginPath();
      ctx.moveTo(midX + i * 75, 274);
      ctx.lineTo(midX + (i + 1) * 75, 274);
      ctx.lineTo(midX + (i + 1) * 145, this.vHeight);
      ctx.lineTo(midX + i * 145, this.vHeight);
      ctx.closePath();
      ctx.fill();
    }

    // 7. 마운드 & 홈플레이트 흙 영역 + 배터박스
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(midX, 294, 108, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // 투수판
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(midX - 18, 290, 36, 4);

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(midX, 580, 325, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    // 파울 라인
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(midX, 560);
    ctx.lineTo(68, 258);
    ctx.moveTo(midX, 560);
    ctx.lineTo(this.vWidth - 68, 258);
    ctx.stroke();

    // 좌/우 타자석 (배터박스) 라인
    ctx.strokeStyle = 'rgba(255,255,255,0.60)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(midX - 138, 495, 84, 92);
    ctx.strokeRect(midX + 54, 495, 84, 92);

    // 홈플레이트 오각형
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(midX - 28, 550);
    ctx.lineTo(midX + 28, 550);
    ctx.lineTo(midX + 28, 568);
    ctx.lineTo(midX, 588);
    ctx.lineTo(midX - 28, 568);
    ctx.closePath();
    ctx.fill();

    if (!this.state.setupDone) return;

    const defTeam = this.getDefenseTeam();
    const offTeam = this.getOffenseTeam();
    const pitcher = this.getCurrentPitcher();
    const batter = this.getCurrentBatter();

    // 투구 전/투구 중 루상 주자 리드 모습 렌더링 (1루·2루·3루 주자가 베이스보다 조금 앞에 리드)
    const leadSway = Math.sin(performance.now() * 0.004) * 3;
    if (this.state.bases[1]) {
      drawUniformPlayer(ctx, midX + 52 + leadSway, 266, 0.56, offTeam.uniform, {
        playerName: this.state.bases[1].name,
        label: `2루 ${this.state.bases[1].name}`
      });
    }
    if (this.state.bases[0]) {
      drawUniformPlayer(ctx, midX + 278 - leadSway, 316, 0.72, offTeam.uniform, {
        playerName: this.state.bases[0].name,
        label: `1루 ${this.state.bases[0].name}`
      });
    }
    if (this.state.bases[2]) {
      drawUniformPlayer(ctx, midX - 278 + leadSway, 316, 0.72, offTeam.uniform, {
        playerName: this.state.bases[2].name,
        label: `3루 ${this.state.bases[2].name}`
      });
    }

    // 마운드 위 투수 렌더링 (투수 고유의 투구폼과 좌우투 와인드업·릴리스 시각화)
    let armAngle = 0;
    let pitchPhase = 'IDLE';
    let windupRatio = 0;
    const isLeftPitcher = pitcher.hand === '좌투';
    const handSign = isLeftPitcher ? -1 : 1;

    if (this.pitchAnim) {
      if (this.pitchAnim.elapsed < this.pitchAnim.windupDuration) {
        pitchPhase = 'WINDUP';
        windupRatio = Math.min(1, this.pitchAnim.elapsed / this.pitchAnim.windupDuration);
        if (pitcher.form === '언더핸드') {
          armAngle = handSign * (1.8 + windupRatio * 1.15);
        } else if (pitcher.form === '사이드암') {
          armAngle = handSign * (0.9 + windupRatio * 0.85);
        } else {
          armAngle = -handSign * (0.35 + windupRatio * 0.75);
        }
      } else {
        pitchPhase = 'RELEASE';
        const relElapsed = Math.min(1, (this.pitchAnim.elapsed - this.pitchAnim.windupDuration) / 0.25);
        if (pitcher.form === '언더핸드') {
          armAngle = handSign * (2.95 - relElapsed * 3.4);
        } else if (pitcher.form === '사이드암') {
          armAngle = handSign * (1.75 - relElapsed * 3.2);
        } else {
          armAngle = -handSign * (1.1 - relElapsed * 2.7);
        }
      }
    } else {
      // 대기 자세에서도 투구폼 특색이 보이도록 기본 팔 각도 설정
      armAngle = pitcher.form === '언더핸드' ? handSign * 2.1 : pitcher.form === '사이드암' ? handSign * 1.25 : -handSign * 0.35;
    }

    drawUniformPlayer(ctx, midX, 270, 1.32, defTeam.uniform, {
      isPitcher: true,
      playerName: pitcher.name,
      hand: pitcher.hand,
      form: pitcher.form,
      pitchPhase,
      windupRatio,
      armAngle,
      label: `${pitcher.name} (${pitcher.form})`
    });

    // 스트라이크 존
    const szW = 136;
    const szH = 170;
    const szX = midX - szW / 2;
    const szY = 365 - szH / 2;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(szX, szY, szW, szH);

    // 9분할 격자
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(szX + (szW / 3) * i, szY);
      ctx.lineTo(szX + (szW / 3) * i, szY + szH);
      ctx.moveTo(szX, szY + (szH / 3) * i);
      ctx.lineTo(szX + szW, szY + (szH / 3) * i);
      ctx.stroke();
    }
    ctx.restore();

    // 타석의 타자 렌더링 (배터박스 중앙에 발이 딱 맞게 배치)
    drawUniformPlayer(ctx, midX - 96, 502, 2.05, offTeam.uniform, {
      isBatter: true,
      playerName: batter.name,
      isBunt: this.isBuntMode,
      swingProgress: this.swingAnim.active ? this.swingAnim.progress : 0,
      label: batter.name
    });

    // 플레이어 공격/수비 모두 투구 전 일시정지 상태일 때: 화면 좌우로 투수와 타자의 능력치/상세 정보 오버레이 표시
    if (this.waitingForBatterReady && !this.pitchAnim) {
      this.drawReadyStatsOverlay(ctx, pitcher, batter, defTeam, offTeam);
    }

    // 날아오는 투구 공 렌더링
    if (this.pitchAnim && this.pitchAnim.released) {
      const p = this.pitchAnim;
      const flightRatio = Math.min(1.05, (p.elapsed - p.windupDuration) / p.durationSec);

      const startScreenX = midX + p.startX * 40;
      const startScreenY = 255 + p.startY * 30;
      const endScreenX = midX + p.curX * 68;
      const endScreenY = 365 + p.curY * 85;

      const ballScreenX = startScreenX + (endScreenX - startScreenX) * flightRatio;
      const ballScreenY = startScreenY + (endScreenY - startScreenY) * flightRatio;
      const ballRadius = 4.2 + flightRatio * 11.5;

      // 특수 구종(마구) 괴팍한 궤적 잔상 & 오라 이펙트
      if (p.spec.isSpecial) {
        ctx.save();
        for (let k = 4; k >= 1; k--) {
          const prevRatio = Math.max(0, flightRatio - k * 0.055);
          const prevNorm = evaluatePitchTrajectory(p, prevRatio);
          const px = startScreenX + (midX + prevNorm.nx * 68 - startScreenX) * prevRatio;
          const py = startScreenY + (365 + prevNorm.ny * 85 - startScreenY) * prevRatio;
          const pr = (4.2 + prevRatio * 11.5) * (1 - k * 0.12);
          ctx.fillStyle = p.spec.color || '#38bdf8';
          ctx.globalAlpha = 0.24 - k * 0.04;
          ctx.beginPath();
          ctx.arc(px, py, pr * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.spec.color || '#38bdf8';
        ctx.globalAlpha = 0.40;
        ctx.beginPath();
        ctx.arc(ballScreenX, ballScreenY, ballRadius * 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 야구공 본체
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ballScreenX, ballScreenY, ballRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 마우스 커서
    const cursorScreenX = midX + this.cursor.nx * 68;
    const cursorScreenY = 365 + this.cursor.ny * 85;

    if (this.isPlayerBatting()) {
      ctx.save();
      ctx.strokeStyle = this.isBuntMode ? '#22c55e' : '#facc15';
      ctx.lineWidth = 2.5;
      const batRad = 22 + (batter.contact - 75) * 0.35;
      ctx.beginPath();
      ctx.arc(cursorScreenX, cursorScreenY, batRad, 0, Math.PI * 2);
      ctx.stroke();

      // 배트 중심점
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cursorScreenX, cursorScreenY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (!this.pitchAnim) {
      // 수비(투구) 시: 선택한 구종의 무브먼트 예상 시작점과 최종 탄착점 미리보기
      const spec = PITCH_TYPES[this.state.selectedPitchName] || PITCH_TYPES['포심 패스트볼'];
      ctx.save();
      ctx.strokeStyle = spec.color || '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cursorScreenX, cursorScreenY, 13, 0, Math.PI * 2);
      ctx.moveTo(cursorScreenX - 18, cursorScreenY);
      ctx.lineTo(cursorScreenX + 18, cursorScreenY);
      ctx.moveTo(cursorScreenX, cursorScreenY - 18);
      ctx.lineTo(cursorScreenX, cursorScreenY + 18);
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * 2. 타구 발생 시 시점이 계속 공을 향하는 카메라(Follow-Cam) 필드 뷰
   */
  drawFieldFollowView(ctx) {
    const fp = this.fieldPlay;
    if (!fp) return;

    // 더더욱 넓어진 내·외야 경기장 규격에 맞춘 필드 뷰 스케일
    const worldToScreen = (wx, wy) => ({
      sx: this.vWidth / 2 + (wx - this.camera.x) * 3.05,
      sy: this.vHeight * 0.76 - (wy - this.camera.y) * 2.55
    });

    // 1. 경기장 외곽 관중석 스탠드 배경
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, this.vWidth, this.vHeight);

    const homeScr = worldToScreen(0, 0);
    const lfScr = worldToScreen(-385, 385);
    const cfCtrl = worldToScreen(0, 695); // 베지어 꼭짓점(t=0.5)이 정확히 wy=540이 되도록 설정
    const cfTop = worldToScreen(0, 540);
    const rfScr = worldToScreen(385, 385);

    ctx.save();

    // 2. 외야·내야를 감싸는 거대한 관중석 스탠드 아치
    const stdLf = worldToScreen(-470, 385);
    const stdCfCtrl = worldToScreen(0, 810);
    const stdRf = worldToScreen(470, 385);
    const stdHome = worldToScreen(0, -110);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(stdHome.sx - 260, stdHome.sy);
    ctx.lineTo(stdLf.sx, stdLf.sy);
    ctx.quadraticCurveTo(stdCfCtrl.sx, stdCfCtrl.sy, stdRf.sx, stdRf.sy);
    ctx.lineTo(stdHome.sx + 260, stdHome.sy);
    ctx.closePath();
    ctx.fill();

    // 외야 관중석 응원 인파 (펜스 바깥 호를 따라 배치)
    const crowdColors = ['#38bdf8', '#facc15', '#f8fafc', '#ef4444', '#34d399', '#a78bfa'];
    for (let row = 0; row < 4; row++) {
      const rOffset = 22 + row * 16;
      for (let ang = -0.82; ang <= 0.82; ang += 0.045) {
        const dist = (545 - Math.abs(ang) * 5) + rOffset;
        const wx = Math.sin(ang) * dist;
        const wy = Math.cos(ang) * dist;
        const p = worldToScreen(wx, wy);
        if (p.sx >= -10 && p.sx <= this.vWidth + 10 && p.sy >= -10 && p.sy <= this.vHeight + 10) {
          ctx.fillStyle = crowdColors[Math.abs(Math.round(ang * 100) + row * 3) % crowdColors.length];
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 외야 중앙 대형 전광판 (필드 뷰)
    const sbCenter = worldToScreen(0, 625);
    if (sbCenter.sy > -120 && sbCenter.sy < this.vHeight + 120) {
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(sbCenter.sx - 135, sbCenter.sy - 38, 270, 58, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `⚾ ${this.state.inning}회${this.state.isTop ? '초' : '말'}  |  ${this.getAwayTeam().shortName} ${this.state.score.away} : ${this.state.score.home} ${this.getHomeTeam().shortName}`,
        sbCenter.sx,
        sbCenter.sy - 14
      );
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px Pretendard, sans-serif';
      ctx.fillText(`B ${this.state.balls}  ·  S ${this.state.strikes}  ·  O ${this.state.outs}`, sbCenter.sx, sbCenter.sy + 6);
    }

    // 3. 파울 지역 잔디 & 워닝 트랙 & 외야 펜스 벽
    // 워닝 트랙 (흙색)
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(homeScr.sx, homeScr.sy + 35);
    ctx.lineTo(lfScr.sx - 10, lfScr.sy - 6);
    ctx.quadraticCurveTo(cfCtrl.sx, cfCtrl.sy, rfScr.sx + 10, rfScr.sy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 페어 + 외야 잔디 그라운드
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.moveTo(homeScr.sx, homeScr.sy);
    const grassLf = worldToScreen(-365, 365);
    const grassCfCtrl = worldToScreen(0, 665);
    const grassRf = worldToScreen(365, 365);
    ctx.lineTo(grassLf.sx, grassLf.sy);
    ctx.quadraticCurveTo(grassCfCtrl.sx, grassCfCtrl.sy, grassRf.sx, grassRf.sy);
    ctx.closePath();
    ctx.fill();

    // 잔디 깎기 교차 줄무늬 (그라운드 클리핑)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    for (let wy = 40; wy < 620; wy += 48) {
      const pTop = worldToScreen(-450, wy + 24);
      const pBot = worldToScreen(450, wy);
      ctx.fillRect(pTop.sx, pTop.sy, pBot.sx - pTop.sx, pBot.sy - pTop.sy);
    }
    ctx.restore();

    // 상단 노란 홈런 펜스 라인 + 파울 라인
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lfScr.sx, lfScr.sy);
    ctx.quadraticCurveTo(cfCtrl.sx, cfCtrl.sy, rfScr.sx, rfScr.sy);
    ctx.stroke();

    // 흰색 파울 라인
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(homeScr.sx, homeScr.sy);
    ctx.lineTo(lfScr.sx, lfScr.sy);
    ctx.moveTo(homeScr.sx, homeScr.sy);
    ctx.lineTo(rfScr.sx, rfScr.sy);
    ctx.stroke();

    // 좌/우 파울 폴대
    ctx.fillStyle = '#facc15';
    ctx.fillRect(lfScr.sx - 4, lfScr.sy - 44, 8, 46);
    ctx.fillRect(rfScr.sx - 4, rfScr.sy - 44, 8, 46);

    // 펜스 거리 표기
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('100M', lfScr.sx + 24, lfScr.sy + 14);
    ctx.fillText('120M', cfTop.sx, cfTop.sy + 18);
    ctx.fillText('100M', rfScr.sx - 24, rfScr.sy + 14);

    // 1루측 & 3루측 덕아웃
    const dug1 = worldToScreen(118, 25);
    const dug3 = worldToScreen(-118, 25);
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(dug1.sx, dug1.sy);
    ctx.rotate(-0.78);
    ctx.fillRect(-35, -8, 70, 16);
    ctx.strokeRect(-35, -8, 70, 16);
    ctx.restore();
    ctx.save();
    ctx.translate(dug3.sx, dug3.sy);
    ctx.rotate(0.78);
    ctx.fillRect(-35, -8, 70, 16);
    ctx.strokeRect(-35, -8, 70, 16);
    ctx.restore();

    // 4. 내야 흙 다이아몬드 (확장된 베이스 좌표 96, 192 적용)
    const b1 = worldToScreen(96, 96);
    const b2 = worldToScreen(0, 192);
    const b3 = worldToScreen(-96, 96);
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.moveTo(homeScr.sx, homeScr.sy + 18);
    ctx.lineTo(b1.sx + 26, b1.sy);
    ctx.lineTo(b2.sx, b2.sy - 26);
    ctx.lineTo(b3.sx - 26, b3.sy);
    ctx.closePath();
    ctx.fill();

    // 내야 잔디
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(homeScr.sx, homeScr.sy - 18);
    ctx.lineTo(b1.sx - 18, b1.sy);
    ctx.lineTo(b2.sx, b2.sy + 18);
    ctx.lineTo(b3.sx + 18, b3.sy);
    ctx.closePath();
    ctx.fill();

    // 투수 마운드 흙 원 + 흰색 투수판
    const moundScr = worldToScreen(0, 84);
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(moundScr.sx, moundScr.sy, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(moundScr.sx - 9, moundScr.sy - 2, 18, 4);

    // 홈플레이트 흙 서클 + 배터박스
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(homeScr.sx, homeScr.sy, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(homeScr.sx - 22, homeScr.sy - 10, 11, 20);
    ctx.strokeRect(homeScr.sx + 11, homeScr.sy - 10, 11, 20);

    // 베이스 4개 렌더링
    [
      { pos: homeScr, label: '홈(↓)' },
      { pos: b1, label: '1루(→)' },
      { pos: b2, label: '2루(↑)' },
      { pos: b3, label: '3루(←)' }
    ].forEach((b) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(b.pos.sx - 11, b.pos.sy - 11, 22, 22);
      ctx.strokeRect(b.pos.sx - 11, b.pos.sy - 11, 22, 22);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.pos.sx, b.pos.sy + 25);
    });

    // 뜬공일 때 잔디 위 낙구 예상 지점(Landing Zone) 표시
    if (fp.ball.hasLanding && !fp.ball.holder && fp.ball.z > 2.5) {
      const landScr = worldToScreen(fp.ball.landingX, fp.ball.landingY);
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(landScr.sx, landScr.sy, 16, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const defUniform = this.getDefenseTeam().uniform;
    const offUniform = this.getOffenseTeam().uniform;

    // 수비수 9명 렌더링 (달리기/포구/송구준비/송구/다이빙 모션 반영)
    fp.fielders.forEach((f) => {
      const scr = worldToScreen(f.x, f.y);
      const dur = f.actionDuration || 0.45;
      drawUniformPlayer(ctx, scr.sx, scr.sy, 0.90, defUniform, {
        label: `${f.label} ${f.name}`,
        actionState: f.actionState || 'IDLE',
        animTime: fp.elapsed,
        actionProgress: f.actionTimer > 0 ? Math.min(1, Math.max(0, 1 - f.actionTimer / dur)) : 0,
        runBlend: f.runBlend !== undefined ? f.runBlend : 1,
        diveDirX: f.diveDirX || 1
      });
    });

    // 주자들 렌더링 (선택된 주자는 하이라이트 링 표시 + 달리기 모션)
    const controlled = this.getActiveControlledRunner();
    fp.runners.forEach((r) => {
      if (r.isOut || r.scored) return;
      const wPos = getRunnerWorldPos(r.progress);
      const scr = worldToScreen(wPos.x, wPos.y);

      if (controlled === r) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(scr.sx, scr.sy + 16, 22, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const isMoving = Math.abs(r.targetBase - r.progress) > 0.03;
      const diveDirX = r.targetBase === 1 ? 1 : r.targetBase === 2 ? -1 : r.targetBase === 3 ? -1 : 1;
      drawUniformPlayer(ctx, scr.sx, scr.sy, 0.95, offUniform, {
        label: `[${r.slot}] ${r.batter.name}${r.sliding ? '(슬라이딩!)' : ''}`,
        actionState: r.sliding ? 'DIVE' : (isMoving ? 'RUN' : 'IDLE'),
        diveDirX,
        animTime: fp.elapsed
      });
    });

    // 공 그림자 및 공 렌더링 (더 작고 날렵하게 + 뜬공은 커졌다 작아지며 떨어지고 땅볼은 통통 튀기는 연출)
    const ballScr = worldToScreen(fp.ball.x, fp.ball.y);
    const shadowAlpha = Math.max(0.22, 0.55 - fp.ball.z * 0.01);
    const shadowRx = Math.max(3.5, 6.2 - fp.ball.z * 0.08);
    ctx.fillStyle = `rgba(0,0,0,${shadowAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(ballScr.sx, ballScr.sy, shadowRx, shadowRx * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const ballDrawY = ballScr.sy - fp.ball.z * 3.8;
    // 공 크기: 기본 3.8px로 줄이고, 떠있으면 높이에 비례해 최대 9.0px까지 커졌다 떨어질 때 작아짐
    const ballRad = 3.8 + Math.min(5.2, fp.ball.z * 0.11);

    // 높이 뜬 공일 때 그림자와의 높이감을 보여주는 얇은 수직 안내선
    if (fp.ball.z > 4 && !fp.ball.holder) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ballScr.sx, ballScr.sy);
      ctx.lineTo(ballScr.sx, ballDrawY);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ballScr.sx, ballDrawY, ballRad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * 타격 전 일시정지 상태에서 화면 좌우에 투수와 타자의 상세 능력치 및 설명 오버레이 렌더링
   */
  drawReadyStatsOverlay(ctx, pitcher, batter, defTeam, offTeam) {
    ctx.save();

    // 1. 좌측 카드: 상대 투수 상세 능력치 & 구종 목록
    const lx = 24;
    const ly = 160;
    const lw = 250;
    const lh = 250;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(lx, ly, lw, lh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isPlayerBatting() ? '#38bdf8' : '#facc15';
    ctx.font = 'bold 12px Pretendard, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.isPlayerBatting() ? `상대 마운드 [${defTeam.name}]` : `우리 마운드 [${defTeam.name}]`, lx + 14, ly + 24);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px Pretendard, sans-serif';
    ctx.fillText(`${pitcher.name} (${pitcher.role})`, lx + 14, ly + 46);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Pretendard, sans-serif';
    ctx.fillText(`${pitcher.hand} · ${pitcher.form}`, lx + 14, ly + 64);

    // 스탯 수치 표시
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px Pretendard, sans-serif';
    ctx.fillText(`구위: ${pitcher.stuff}   |   구속: ${pitcher.velocity}`, lx + 14, ly + 90);
    ctx.fillText(`변화: ${pitcher.break}   |   직구: ${pitcher.fastball}`, lx + 14, ly + 108);

    // 선수 설명
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Pretendard, sans-serif';
    ctx.fillText(`"${pitcher.desc}"`, lx + 14, ly + 132);

    // 보유 구종 표시
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px Pretendard, sans-serif';
    ctx.fillText('보유 구종:', lx + 14, ly + 160);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '11px Pretendard, sans-serif';
    const pitchStr = pitcher.pitches.slice(0, 4).join(', ');
    ctx.fillText(pitchStr, lx + 14, ly + 178);
    if (pitcher.pitches.length > 4) {
      ctx.fillText(pitcher.pitches.slice(4).join(', '), lx + 14, ly + 196);
    }

    // 2. 우측 카드: 우리 팀 타자 상세 능력치
    const rx = this.vWidth - 274;
    const ry = 160;
    const rw = 250;
    const rh = 250;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isPlayerBatting() ? '#facc15' : '#ef4444';
    ctx.font = 'bold 12px Pretendard, sans-serif';
    ctx.fillText(this.isPlayerBatting() ? `현재 타석 [${offTeam.name}]` : `상대 타석 [${offTeam.name}]`, rx + 14, ry + 24);

    const posCode = POSITIONS[batter.pos]?.code || 'DH';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px Pretendard, sans-serif';
    ctx.fillText(`${batter.order}번 ${batter.name} (${posCode})`, rx + 14, ry + 46);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px Pretendard, sans-serif';
    ctx.fillText(`파워: ${batter.power}   |   정확: ${batter.contact}`, rx + 14, ry + 78);
    ctx.fillText(`수비: ${batter.defense}   |   주력: ${batter.speed}`, rx + 14, ry + 98);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Pretendard, sans-serif';
    ctx.fillText(`"${batter.desc}"`, rx + 14, ry + 128);

    // 3. 중앙 하단 안내 뱃지
    const cx = this.vWidth / 2;
    const cy = 465;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.strokeStyle = this.isPlayerBatting() ? '#4ade80' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 165, cy - 20, 330, 40, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isPlayerBatting() ? '#4ade80' : '#38bdf8';
    ctx.font = 'bold 14px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    const guideTxt = this.isPlayerBatting() 
      ? '🖱️ 화면을 클릭하면 상대 투수가 투구합니다!' 
      : '🖱️ 화면을 클릭하면 투수 투구 모드로 진입합니다!';
    ctx.fillText(guideTxt, cx, cy + 5);

    ctx.restore();
  }

  detectClickedBaseOnField(canvasX, canvasY) {
    const worldToScreen = (wx, wy) => ({
      sx: this.vWidth / 2 + (wx - this.camera.x) * 3.05,
      sy: this.vHeight * 0.76 - (wy - this.camera.y) * 2.55
    });
    const bases = [
      { num: 1, pos: worldToScreen(96, 96) },
      { num: 2, pos: worldToScreen(0, 192) },
      { num: 3, pos: worldToScreen(-96, 96) },
      { num: 4, pos: worldToScreen(0, 0) }
    ];
    for (const b of bases) {
      if (Math.hypot(canvasX - b.pos.sx, canvasY - b.pos.sy) <= 42) {
        return b.num;
      }
    }
    return null;
  }

  drawBannerOverlay(ctx) {
    if (this.banner.timer <= 0 || !this.banner.text) return;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 13, 24, 0.88)';
    ctx.strokeStyle = this.banner.color;
    ctx.lineWidth = 2;
    const bw = 420;
    const bh = 62;
    const bx = (this.vWidth - bw) / 2;
    const by = 18;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = this.banner.color;
    ctx.font = '900 18px Pretendard, sans-serif';
    ctx.fillText(this.banner.text, this.vWidth / 2, by + 27);

    if (this.banner.subText) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px Pretendard, sans-serif';
      ctx.fillText(this.banner.subText, this.vWidth / 2, by + 48);
    }
    ctx.restore();
  }
}
