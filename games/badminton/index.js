import * as THREE from 'https://esm.sh/three@0.170.0';
import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';
import { createCourtModel } from './models/court.js';
import {
  createCharacterModel,
  updateCharacterAnimation,
  ANIM_DURATIONS,
} from './models/character.js';
import { createShuttlecockModel } from './models/shuttlecock.js';
import {
  COURT_HALF_WIDTH,
  COURT_DOUBLES_HALF_WIDTH,
  COURT_HALF_LENGTH,
  SHORT_SERVICE_Z,
  NET_HIT_START_Z,
  SHUTTLE_FLOOR_Y,
  MATCH_WIN_SCORE,
  MATCH_DEUCE_CAP,
  PLAYER_BOUNDS,
  SHOT_LABELS,
  resolveChargeShot,
  buildShotTrajectory,
  evaluateShotPosition,
  findNetCrossing,
} from './logic/rules.js';
import { BadmintonSoundManager } from './utils/sound.js';

// 동적 스타일시트 및 모달 식별 상수
const STYLE_ELEMENT_ID = 'style-badminton-3d';
const GAME_MODAL_ID = 'game-modal';
const LANDSCAPE_MODAL_CLASS = 'bm-landscape-modal';

// 씬 및 렌더러 기본 설정 상수
const SCENE_BG_COLOR = 0x0b1420;
const SCENE_FOG_COLOR = 0x0b1420;
const SCENE_FOG_NEAR = 24;
const SCENE_FOG_FAR = 52;
const MAX_PIXEL_RATIO = 2;
const TONE_MAPPING_EXPOSURE = 1.08;
const MAX_FRAME_DELTA = 0.05;
const FALLBACK_VIEWPORT_WIDTH = 1280;
const FALLBACK_VIEWPORT_HEIGHT = 720;

// 카메라 및 오빗 컨트롤 설정 상수
const CAMERA_FOV = 46;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 100;
const CONTROLS_DAMPING_FACTOR = 0.07;
const CONTROLS_MIN_DISTANCE = 2.0;
const CONTROLS_MAX_DISTANCE = 26;
const CONTROLS_MAX_POLAR_ANGLE = Math.PI * 0.485;
const CAMERA_TRANSITION_DURATION = 0.55;
const SERVE_CAM_OFFSET_X = -1.25;
const SERVE_CAM_Y = 1.38;
const SERVE_CAM_OFFSET_Z = 1.85;
const SERVE_CAM_TARGET = [0, 1.05, -2.2];
const SERVE_CAM_TRANSITION_DURATION = 0.55;
const RALLY_CAM_TRANSITION_DURATION = 0.65;
const SERVE_CAM_FOLLOW_SPEED = 7.5;

// 조명 설정 상수
const HEMI_SKY_COLOR = 0xf0f9ff;
const HEMI_GROUND_COLOR = 0x1e293b;
const HEMI_INTENSITY = 0.85;
const KEY_LIGHT_COLOR = 0xffffff;
const KEY_LIGHT_INTENSITY = 1.85;
const KEY_LIGHT_POS = [6, 13, 8];
const SHADOW_MAP_SIZE = 2048;
const SHADOW_CAM_LEFT = -9;
const SHADOW_CAM_RIGHT = 9;
const SHADOW_CAM_TOP = 10;
const SHADOW_CAM_BOTTOM = -10;
const SHADOW_CAM_NEAR = 1;
const SHADOW_CAM_FAR = 32;
const SHADOW_BIAS = -0.0004;
const SHADOW_NORMAL_BIAS = 0.025;
const FILL_LIGHT_COLOR = 0xbae6fd;
const FILL_LIGHT_INTENSITY = 0.65;
const FILL_LIGHT_POS = [-7, 7, -8];

// 코트 시간대별 조명·배경 프리셋
const COURT_TIME_PRESETS = {
  morning: {
    id: 'morning',
    label: '아침',
    icon: '🌅',
    desc: '상쾌한 아침 햇살 코트',
    bgColor: 0x263f5e,
    fogColor: 0x263f5e,
    hemiSky: 0xfff3d6,
    hemiGround: 0x2b3a4a,
    hemiIntensity: 1.05,
    keyColor: 0xffd7a3,
    keyIntensity: 2.0,
    keyPos: [9, 10, 6],
    fillColor: 0xbae6fd,
    fillIntensity: 0.75,
    exposure: 1.15,
  },
  day: {
    id: 'day',
    label: '낮',
    icon: '☀️',
    desc: '밝고 선명한 주간 경기장',
    bgColor: 0x3b6ea5,
    fogColor: 0x3b6ea5,
    hemiSky: 0xf8fafc,
    hemiGround: 0x334155,
    hemiIntensity: 1.25,
    keyColor: 0xffffff,
    keyIntensity: 2.2,
    keyPos: [5, 15, 7],
    fillColor: 0xe0f2fe,
    fillIntensity: 0.85,
    exposure: 1.2,
  },
  night: {
    id: 'night',
    label: '밤',
    icon: '🌙',
    desc: '스포트라이트 야간 아레나',
    bgColor: 0x0b1420,
    fogColor: 0x0b1420,
    hemiSky: 0xf0f9ff,
    hemiGround: 0x1e293b,
    hemiIntensity: 0.85,
    keyColor: 0xffffff,
    keyIntensity: 1.85,
    keyPos: [6, 13, 8],
    fillColor: 0xbae6fd,
    fillIntensity: 0.65,
    exposure: 1.08,
  },
};

// 캐릭터 및 셔틀콕 배치·외형 상수
const BLUE_START_Z = 3.5;
const RED_START_Z = -3.5;
const BLUE_SERVE_Z = 2.65;
const RED_SERVE_Z = -2.65;
const SHUTTLECOCK_SCALE = 2.4;
const SHUTTLECOCK_MENU_Y = 2.25;
const SHUTTLECOCK_FLOAT_AMP = 0.12;
const SHUTTLECOCK_FLOAT_SPEED = 2.1;
const SHUTTLECOCK_SPIN_SPEED = 1.1;
const SHUTTLECOCK_TILT_BASE = 0.28;
const SHUTTLECOCK_TILT_SWAY = 0.08;
const SHUTTLECOCK_TILT_SPEED = 1.4;
const SHUTTLECOCK_ROLL_SWAY = 0.06;
const SHUTTLECOCK_ROLL_SPEED = 1.2;

// 이동 및 차지 타격 밸런스 상수
const PLAYER_MOVE_SPEED = 4.35;
const AI_MOVE_SPEED = 4.1;
const AI_RETURN_HOME_Z = -3.5;
const AI_SERVE_DELAY = 0.85;
const AI_SERVE_LONG_RATIO = 0.55;
const AI_SHOT_DURATION_SCALE = 1.32;
const SMASH_RETURN_DURATION_SCALE = 1.28;
const BLUE_FACING_Y = Math.PI;
const CHARGE_FULL_DURATION = 0.45;
const CHARGE_SWEET_MIN = 0.58;
const CHARGE_SWEET_MAX = 1.0;
const HIT_RADIUS_XZ = 1.15;
const HIGH_CLEAR_HIT_RADIUS_XZ = 1.4;
const JUMP_SMASH_HIT_RADIUS_XZ = 1.25;
const DIVE_RING_HIT_RADIUS = 1.22;
const DIVE_SHUTTLE_MAX_Y = 1.35;
const DIVE_SHUTTLE_MAX_DIST = 1.35;
const PAST_BALL_TOLERANCE_Z = 0.22;
const RACKET_SIDE_ALLOWANCE_X = 0.18;
const DIVE_HIT_MAX_Y = 1.18;
const AI_HIT_RADIUS_XZ = 0.95;
const AI_HIT_MAX_Y = 2.02;
const DOUBLES_COVER_X = 1.35;
const DOUBLES_BLUE_COVER_Z = 3.45;
const DOUBLES_RED_COVER_Z = -3.45;
const DOUBLES_SERVE_PARTNER_X_SCALE = 0.9;
const DOUBLES_SERVE_PARTNER_Z = 4.4;
const DOUBLES_RECEIVE_PARTNER_Z = 4.3;

// 실제 라켓 채(racketHead) 3D 도달 범위 (지상 기준, 점프 시 y에 jumpY 가산)
const BLUE_RACKET_REACH = {
  smash: { y: 1.53, dz: -0.22, reach3D: 0.64, maxDiffY: 0.45, minY: 0.92, maxY: 1.98 },
  jumpSmash: { y: 1.48, dz: -0.22, reach3D: 0.7, maxDiffY: 0.54, minY: 1.18, maxY: 2.02 },
  drop: { y: 1.5, dz: -0.35, reach3D: 0.68, maxDiffY: 0.5, minY: 0.75, maxY: 1.98 },
  highClear: { y: 1.2, dz: -0.22, reach3D: 1.05, maxDiffY: 1.15, minY: 0.12, maxY: 2.02 },
  hairpin: { y: 0.74, dz: -0.92, reach3D: 0.78, maxDiffY: 0.65, minY: 0.18, maxY: 1.5 },
};
const MIN_HIT_START_Z = 0.22;
const MIN_SHOT_START_Y = 0.32;
const SERVE_HOLD_OFFSET_X = -0.08;
const SERVE_HOLD_Y = 0.68;
const SERVE_HOLD_OFFSET_Z = -0.36;
const SERVE_COURT_OFFSET_X = 1.15;
const SERVE_DIAGONAL_AIM_RATIO = 0.55;
const SMASH_CONTACT_MIN_Y = 1.88;
const JUMP_SMASH_CONTACT_MIN_Y = 2.18;
const BACKHAND_SMASH_CONTACT_MIN_Y = 1.48;
const AI_SMASH_CONTACT_MIN_Y = 1.9;
const AI_JUMP_SMASH_CONTACT_MIN_Y = 2.2;
const JUMP_DURATION = 0.62;
const JUMP_HEIGHT = 0.82;
const JUMP_LEG_LEFT_ROT_X = -0.34;
const JUMP_LEG_RIGHT_ROT_X = 0.38;
const DIVE_DURATION = 1.28;
const DIVE_LUNGE_DURATION = 0.42;
const DIVE_DISTANCE = 1.65;
const DIVE_TURN_IN_DURATION = 0.12;
const DIVE_ANIM_START_PROGRESS = 0.11;
const DIVE_ANIM_CONTACT_KEEP_PROGRESS = 0.3;
const DIVE_ANIM_SPEED = 1.15;
const POINT_PAUSE_DURATION = 1.15;
const CALL_BADGE_DURATION = 1.45;
const SWING_LEAD_TIME = 0.06;
const SWING_MIN_PROGRESS_FOR_AI = 0.48;
const SMASH_MIN_PROGRESS_FOR_AI = 0.58;
const AI_CROSS_RATIO_MIN = -0.92;
const AI_CROSS_RATIO_MAX = 0.92;
const AI_COUNTER_AIM_RATE = 0.65;
const AI_CORNER_AIM_MIN = 0.5;
const AI_CORNER_AIM_MAX = 0.92;
const AI_PUNISH_SMASH_RATE = 0.56;
const AI_PUNISH_JUMP_SMASH_RATE = 0.24;
const AI_PUNISH_DROP_RATE = 0.1;

// 네트 맞은 낙하 모션 상수
const NET_HIT_END_Z = 0.42;
const NET_FALL_DURATION = 0.55;
const NET_HIT_TUMBLE_PITCH = Math.PI * 2.4;
const NET_HIT_TUMBLE_YAW = Math.PI * 0.9;
const NET_HIT_TUMBLE_ROLL = 0.65;
const NET_HIT_SWAY_ROLL = 0.45;
const SHUTTLE_FLIGHT_SPIN_SPEED = 24;
const SHUTTLE_DIR_EPS = 0.008;

// 시각 보조 링 상수
const TARGET_RING_INNER = 0.24;
const TARGET_RING_OUTER = 0.48;
const TARGET_RING_Y = 0.03;
const TARGET_RING_COLOR = 0xfacc15;
const TARGET_RING_COLOR_SMASH = 0xf87171;
const TARGET_RING_COLOR_READY = 0x38bdf8;
const PLAYER_RING_INNER = 0.42;
const PLAYER_RING_OUTER = 0.5;
const PLAYER_RING_Y = 0.02;
const PLAYER_RING_IDLE_COLOR = 0x60a5fa;
const PLAYER_RING_READY_COLOR = 0xfacc15;
const PLAYER_RING_CHARGE_COLOR = 0x34d399;

// 기술별 임팩트 정규화 시점 (ANIM_DURATIONS 주기와 동기화)
const SHOT_CONTACT_PROGRESS = {
  smash: 0.42,
  jumpSmash: 0.52,
  drive: 0.42,
  dive: 0.36,
  shortServe: 0.66,
  longServe: 0.44,
  highClear: 0.34,
  missHit: 0.34,
  drop: 0.46,
  hairpin: 0.36,
  backhand: 0.34,
  backhandSmash: 0.34,
};

// 이동 입력 키 집합 (WASD 우선, 방향키 보조)
const MOVE_KEYS_LEFT = ['a', 'arrowleft'];
const MOVE_KEYS_RIGHT = ['d', 'arrowright'];
const MOVE_KEYS_UP = ['w', 'arrowup'];
const MOVE_KEYS_DOWN = ['s', 'arrowdown'];

// 물리 키 코드 기준 이동 키 매핑 (한글 IME 입력 상태 대응)
const MOVE_CODE_MAP = {
  KeyW: 'w',
  KeyA: 'a',
  KeyS: 's',
  KeyD: 'd',
  ArrowUp: 'arrowup',
  ArrowLeft: 'arrowleft',
  ArrowDown: 'arrowdown',
  ArrowRight: 'arrowright',
};

// 물리 키 코드 기준 기술 키 매핑 (한글 IME 입력 상태 대응)
const ACTION_CODE_MAP = {
  KeyQ: 'q',
  KeyJ: 'j',
  KeyK: 'k',
  KeyL: 'l',
  KeyH: 'h',
  KeyE: 'e',
  KeyF: 'f',
  Semicolon: ';',
};

// 상태별 차지 기술 키 매핑
const SERVE_KEY_TO_SHOT = {
  j: 'shortServe',
  k: 'longServe',
};

const RALLY_KEY_TO_SHOT = {
  j: 'smash',
  k: 'drop',
  l: 'highClear',
  h: 'hairpin',
};

// 상단 HUD 조작 안내 문구
const CONTROL_GUIDE_TEXT = 'WASD: 이동(차지중 A/D 좌우꺾기) · J:스매시/숏서브 · K:드롭/롱서브 '
  + '· L:클리어 · H:헤어핀 · ;:점프(+J/K/L) · Q:다이빙 · Space:리플레이';

// 캐릭터 외형 옵션
const BLUE_PLAYER_OPTIONS = {
  jerseyColor: '#2563eb',
  accentColor: '#facc15',
  skinColor: '#fcd5b5',
  hairColor: '#1e293b',
  facingZ: -1,
};

const RED_PLAYER_OPTIONS = {
  jerseyColor: '#dc2626',
  accentColor: '#f8fafc',
  skinColor: '#fcd5b5',
  hairColor: '#3b2416',
  facingZ: 1,
};

// 플레이어 선택용 7색 프리셋 (빨·주·노·초·파·남·보)
const PLAYER_COLOR_PRESETS = [
  {
    id: 'red',
    label: '빨강',
    jerseyColor: '#ef4444',
    accentColor: '#fde047',
    hairColor: '#1e293b',
    uiColor: '#f87171',
    statSummary: '스매시를 제외한 일반 타격 속도가 소폭 빠름',
    statBadges: [{ text: '일반 타격 속도 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1,
      diveRecoveryScale: 1,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 1,
      nonSmashDurationScale: 0.88,
      timingToleranceScale: 1,
    },
  },
  {
    id: 'orange',
    label: '주황',
    jerseyColor: '#f97316',
    accentColor: '#fef08a',
    hairColor: '#292524',
    uiColor: '#fb923c',
    statSummary: '강력한 스매시 속도 상승',
    statBadges: [{ text: '스매시 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1,
      diveRecoveryScale: 1,
      smashDurationScale: 0.78,
      dropDurationScale: 1,
      serveDurationScale: 1,
      timingToleranceScale: 1,
    },
  },
  {
    id: 'yellow',
    label: '노랑',
    jerseyColor: '#eab308',
    accentColor: '#ffffff',
    hairColor: '#1e293b',
    uiColor: '#facc15',
    statSummary: '실타(미스샷) 확률 감소',
    statBadges: [{ text: '실타 확률 ▼', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1,
      diveRecoveryScale: 1,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 1,
      timingToleranceScale: 1.45,
    },
  },
  {
    id: 'green',
    label: '초록',
    jerseyColor: '#16a34a',
    accentColor: '#fde047',
    hairColor: '#1e293b',
    uiColor: '#4ade80',
    statSummary: '다이빙 후 기상이 매우 빠름',
    statBadges: [{ text: '다이빙 기상 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1,
      diveRecoveryScale: 0.58,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 1,
      timingToleranceScale: 1,
    },
  },
  {
    id: 'blue',
    label: '파랑',
    jerseyColor: '#2563eb',
    accentColor: '#facc15',
    hairColor: '#1e293b',
    uiColor: '#60a5fa',
    statSummary: '서브 속도 대폭 상승',
    statBadges: [{ text: '서브 속도 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1,
      diveRecoveryScale: 1,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 0.72,
      timingToleranceScale: 1,
    },
  },
  {
    id: 'navy',
    label: '남색',
    jerseyColor: '#1e3a8a',
    accentColor: '#38bdf8',
    hairColor: '#0f172a',
    uiColor: '#818cf8',
    statSummary: '점프 높이가 매우 높음 (높은 공 점프스매시 가능)',
    statBadges: [{ text: '점프 높이 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1,
      jumpHeightScale: 1.85,
      diveRecoveryScale: 1,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 1,
      timingToleranceScale: 1,
    },
  },
  {
    id: 'purple',
    label: '보라',
    jerseyColor: '#9333ea',
    accentColor: '#fde047',
    hairColor: '#1e293b',
    uiColor: '#c084fc',
    statSummary: '빠른 코트 이동 스피드',
    statBadges: [{ text: '스피드 ▲', type: 'up' }],
    stats: {
      moveSpeedScale: 1.2,
      jumpHeightScale: 1,
      diveRecoveryScale: 1,
      smashDurationScale: 1,
      dropDurationScale: 1,
      serveDurationScale: 1,
      timingToleranceScale: 1,
    },
  },
];

// 7색 선수 3D 썸네일 데이터 URL 캐시
const PLAYER_THUMBNAIL_CACHE = new Map();

// 선수별 고유 특수능력 정의 슬롯 (추후 각 색상별 효과 훅을 연결할 수 있도록 구조 준비)
// 각 슬롯은 필요 시 onActivate(game), onUpdate(game, dt), onEnd(game), onShotModifier(game, traj, shot) 훅 함수를 가질 수 있습니다.
const PLAYER_ABILITY_DEFS = {
  red: {
    id: 'red_warp_smash',
    name: '순간 강습',
    desc: '우리 코트 공을 중앙 상단에서 상대 빈 곳으로 초고속 강타',
    enabled: true,
    cooldown: 12,
    duration: 0.3,
    requiresBlueCourt: true,
  },
  orange: {
    id: 'orange_phantom_shot',
    name: '투명 강습',
    desc: '우리 코트 공을 중앙 상단에서 투명화해 상대 빈 곳으로 강타',
    enabled: true,
    cooldown: 12,
    duration: 0.65,
    requiresBlueCourt: true,
  },
  yellow: {
    id: 'yellow_perfect_five',
    name: '5턴 정타',
    desc: '5턴 동안 자신이 타격한 모든 콕이 정타로 발사',
    enabled: true,
    cooldown: 14,
    duration: 0,
    turns: 5,
  },
  green: {
    id: 'green_auto_dive',
    name: '5턴 절대 슬라이딩',
    desc: '5턴 동안 모든 슬라이딩이 위치 무관 즉시 성공',
    enabled: true,
    cooldown: 14,
    duration: 0,
    turns: 5,
  },
  blue: {
    id: 'blue_phantom_serve',
    name: '은신 무작위 서브',
    desc: '서브 시 아웃 없는 무작위 코스 + 낙구지점 원 숨김',
    enabled: true,
    cooldown: 10,
    duration: 0,
    allowInServe: true,
  },
  navy: {
    id: 'navy_sky_smash',
    name: '초고공 스매시',
    desc: '우리 코트 공일 때 공과 자신이 매우 높은 곳으로 순간이동해 스매시',
    enabled: true,
    cooldown: 12,
    duration: 0.65,
    requiresBlueCourt: true,
  },
  purple: {
    id: 'purple_net_ghost',
    name: '네트 무시',
    desc: '5턴간 네트에 걸리지 않고 통과하는 타격 구사',
    enabled: true,
    cooldown: 14,
    duration: 0,
    turns: 5,
  },
};

/**
 * 7색 선수 3D 캐릭터 모델의 정면 썸네일을 오프스크린 렌더링해 캐시에 저장합니다.
 */
function generatePlayerThumbnails() {
  if (PLAYER_THUMBNAIL_CACHE.size >= PLAYER_COLOR_PRESETS.length) {
    return;
  }

  let renderer = null;
  try {
    const thumbWidth = 128;
    const thumbHeight = 156;
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(thumbWidth, thumbHeight);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, thumbWidth / thumbHeight, 0.1, 10);
    camera.position.set(0, 0.78, 2.35);
    camera.lookAt(0, 0.68, 0);

    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x1e293b, 1.0);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
    keyLight.position.set(2.2, 3.6, 3.2);
    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    fillLight.position.set(-2.0, 1.8, 2.0);
    scene.add(hemiLight, keyLight, fillLight);

    PLAYER_COLOR_PRESETS.forEach((preset) => {
      const char = createCharacterModel({
        jerseyColor: preset.jerseyColor,
        accentColor: preset.accentColor,
        skinColor: BLUE_PLAYER_OPTIONS.skinColor,
        hairColor: preset.hairColor,
        facingZ: 1,
      });
      scene.add(char.group);
      renderer.render(scene, camera);
      PLAYER_THUMBNAIL_CACHE.set(preset.id, renderer.domElement.toDataURL('image/png'));
      disposeSceneResources(char.group);
      scene.remove(char.group);
    });
  } catch {
    return;
  } finally {
    if (renderer) {
      renderer.dispose();
    }
  }
}

// 카메라 시점 프리셋 목록 (본 게임용 3종)
const CAMERA_PRESETS = [
  {
    id: 'play',
    label: '경기 시점',
    icon: '🎮',
    position: [0, 5.05, 11.9],
    target: [0, 0.65, 0.95],
  },
  {
    id: 'overview',
    label: '코트 전체',
    icon: '🏟️',
    position: [9.8, 6.8, 12.2],
    target: [0, 0.6, 0],
  },
  {
    id: 'net',
    label: '네트 사이드',
    icon: '🥅',
    position: [4.85, 1.95, 0.6],
    target: [0, 1.4, 0],
  },
];

// TV 중계식 하이라이트 리플레이 상수
const HIGHLIGHT_RECORD_INTERVAL = 1 / 45;
const HIGHLIGHT_MIN_FRAMES = 5;
const HIGHLIGHT_MAX_FRAMES = 1800;
const HIGHLIGHT_NORMAL_SPEED = 0.85;
const HIGHLIGHT_SLOWMO_SPEED = 0.35;
const HIGHLIGHT_CLIMAX_WINDOW = 1.35;
const HIGHLIGHT_END_HOLD_DURATION = 0.75;
const HIGHLIGHT_CUT_INTERVAL = 3.4;
const HIGHLIGHT_CAM_FOLLOW_SPEED = 2.8;
const HIGHLIGHT_FOV_CLIMAX = 44;
const HIGHLIGHT_MIN_CAM_Y = 1.8;
const HIGHLIGHT_SIDE_X = 6.2;
const HIGHLIGHT_SIDE_Y = 3.1;
const HIGHLIGHT_SWEEP_RADIUS = 10.5;
const HIGHLIGHT_SWEEP_Y = 4.8;
const HIGHLIGHT_CLIMAX_RADIUS = 5.0;
const HIGHLIGHT_CLIMAX_Y = 2.25;
const HIGHLIGHT_CUT_MODES = ['sideOrbit', 'broadcastSweep'];

// 셔틀콕 비행 파티클(불꽃) 풀 및 진한 궤적 줄(리본 트레일) 상수
const PARTICLE_POOL_SIZE = 72;
const TRAIL_MAX_POINTS = 48;
const TRAIL_MIN_STEP_SQ = 0.0016;
const TRAIL_FADE_SPEED = 1.4;
const SHOT_PARTICLE_STYLES = {
  jumpSmash: {
    isFire: true,
    colorA: 0xff4500,
    colorB: 0xffe066,
    trailColor: 0xff4500,
    trailWidth: 0.3,
    trailOpacity: 0.96,
    size: 0.17,
    life: 0.38,
    interval: 0.01,
    spread: 0.15,
    speed: 0.95,
    grow: 0.45,
    opacity: 0.95,
  },
  smash: {
    isFire: true,
    colorA: 0xff6b1a,
    colorB: 0xffd166,
    trailColor: 0xff7b29,
    trailWidth: 0.22,
    trailOpacity: 0.92,
    size: 0.11,
    life: 0.26,
    interval: 0.016,
    spread: 0.1,
    speed: 0.65,
    grow: 0.55,
    opacity: 0.85,
  },
  backhandSmash: {
    isFire: true,
    colorA: 0xff6b1a,
    colorB: 0xffd166,
    trailColor: 0xff7b29,
    trailWidth: 0.22,
    trailOpacity: 0.92,
    size: 0.11,
    life: 0.26,
    interval: 0.016,
    spread: 0.1,
    speed: 0.65,
    grow: 0.55,
    opacity: 0.85,
  },
  drive: {
    isFire: true,
    colorA: 0xff6b1a,
    colorB: 0xffd166,
    trailColor: 0xff8c38,
    trailWidth: 0.2,
    trailOpacity: 0.92,
    size: 0.1,
    life: 0.24,
    interval: 0.016,
    spread: 0.09,
    speed: 0.68,
    grow: 0.55,
    opacity: 0.82,
  },
  drop: {
    isFire: false,
    trailColor: 0xffffff,
    trailWidth: 0.18,
    trailOpacity: 0.42,
  },
  highClear: {
    isFire: false,
    trailColor: 0x38bdf8,
    trailWidth: 0.21,
    trailOpacity: 0.44,
  },
  longServe: {
    isFire: false,
    trailColor: 0x38bdf8,
    trailWidth: 0.18,
    trailOpacity: 0.38,
  },
  hairpin: {
    isFire: false,
    trailColor: 0xa855f7,
    trailWidth: 0.18,
    trailOpacity: 0.42,
  },
  missHit: {
    isFire: false,
    trailColor: 0xfacc15,
    trailWidth: 0.2,
    trailOpacity: 0.42,
  },
  backhand: {
    isFire: false,
    trailColor: 0xfacc15,
    trailWidth: 0.18,
    trailOpacity: 0.4,
  },
};

// 방향 계산용 공유 벡터 상수
const SHUTTLE_UP_AXIS = new THREE.Vector3(0, 1, 0);
const SHUTTLE_SERVE_HOLD_DIR = new THREE.Vector3(0, -0.82, 0.57).normalize();
const SHUTTLE_LAND_DIR = new THREE.Vector3(0, -0.92, -0.38).normalize();
const SHUTTLE_NET_HIT_LAND_DIR = new THREE.Vector3(0, -0.78, 0.62).normalize();

// 재질에서 해제할 텍스처 속성 목록
const TEXTURE_KEYS = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
];

export const meta = {
  id: 'badminton',
  title: '배드민턴 3D',
  description: '3등신 캐릭터와 BWF 규격 3D 경기장, 차지 타격과 10가지 기술을 즐기는 실시간 배드민턴 경기',
  author: 'Antigravity Team',
  category: '스포츠 / 3D',
  icon: '🏸',
  thumbnailColor: 'linear-gradient(135deg, #16a34a 0%, #0f766e 55%, #1e3a8a 100%)',
  responsive: true,
  version: '1.0.0',
};

/**
 * 값을 최소~최대 범위 안으로 제한합니다.
 */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * 두 숫자를 선형 보간합니다.
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 0~1 보간 값을 부드러운 감속 곡선(easeOutQuad)으로 변환합니다.
 */
function easeOutQuad(t) {
  const clamped = clamp(t, 0, 1);
  const inv = 1 - clamped;
  return 1 - inv * inv;
}

/**
 * 0~1 보간 값을 부드러운 감속 곡선(easeOutCubic)으로 변환합니다.
 */
function easeOutCubic(t) {
  const clamped = clamp(t, 0, 1);
  return 1 - (1 - clamped) ** 3;
}

/**
 * 두 각도(라디안) 사이의 최단 회전 차이(-PI ~ +PI)를 계산합니다.
 */
function shortestAngleDiff(fromAngle, toAngle) {
  let diff = (toAngle - fromAngle) % (Math.PI * 2);
  if (diff > Math.PI) {
    diff -= Math.PI * 2;
  } else if (diff < -Math.PI) {
    diff += Math.PI * 2;
  }
  return diff;
}

/**
 * 키보드 이벤트에서 이동 키 식별자를 추출합니다.
 */
function resolveMoveKey(event) {
  if (MOVE_CODE_MAP[event.code]) {
    return MOVE_CODE_MAP[event.code];
  }
  const lower = event.key ? event.key.toLowerCase() : '';
  if (
    MOVE_KEYS_LEFT.includes(lower)
    || MOVE_KEYS_RIGHT.includes(lower)
    || MOVE_KEYS_UP.includes(lower)
    || MOVE_KEYS_DOWN.includes(lower)
  ) {
    return lower;
  }
  return null;
}

/**
 * 키보드 이벤트에서 기술·점프·다이빙 키 식별자를 추출합니다.
 */
function resolveActionKey(event) {
  if (ACTION_CODE_MAP[event.code]) {
    return ACTION_CODE_MAP[event.code];
  }
  if (event.key === ';') {
    return ';';
  }
  const lower = event.key ? event.key.toLowerCase() : '';
  if (lower === 'j' || lower === 'k' || lower === 'l' || lower === 'h' || lower === 'e' || lower === 'f') {
    return lower;
  }
  return null;
}

/**
 * 게임 전용 스타일시트를 중복 없이 문서 head에 추가합니다.
 */
function ensureStylesheet() {
  if (document.getElementById(STYLE_ELEMENT_ID)) {
    return;
  }
  const link = document.createElement('link');
  link.id = STYLE_ELEMENT_ID;
  link.rel = 'stylesheet';
  link.href = new URL('./style.css', import.meta.url).href;
  document.head.appendChild(link);
}

/**
 * 씬 내부의 지오메트리·재질·텍스처를 중복 없이 안전하게 해제합니다.
 */
function disposeSceneResources(scene) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  scene.traverse((object) => {
    if (object.geometry) {
      geometries.add(object.geometry);
    }
    if (!object.material) {
      return;
    }
    const list = Array.isArray(object.material) ? object.material : [object.material];
    list.forEach((mat) => {
      if (!mat) {
        return;
      }
      materials.add(mat);
      TEXTURE_KEYS.forEach((key) => {
        const tex = mat[key];
        if (tex && tex.isTexture) {
          textures.add(tex);
        }
      });
    });
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geo) => geo.dispose());
}

/**
 * 현재 세트 점수가 승리 조건(21점 선취, 20:20 듀스 2점 차, 30점 상한)을 만족하는지 판정합니다.
 */
function checkMatchWinner(blueScore, redScore) {
  if (blueScore >= MATCH_DEUCE_CAP) {
    return 'blue';
  }
  if (redScore >= MATCH_DEUCE_CAP) {
    return 'red';
  }
  if (blueScore >= MATCH_WIN_SCORE && blueScore - redScore >= 2) {
    return 'blue';
  }
  if (redScore >= MATCH_WIN_SCORE && redScore - blueScore >= 2) {
    return 'red';
  }
  return null;
}

/**
 * 3D 배드민턴 본 게임 클래스입니다.
 */
export class Game {
  constructor() {
    this._container = null;
    this._modalEl = null;
    this._root = null;
    this._viewport = null;
    this._contextBanner = null;
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._controls = null;
    this._hemiLight = null;
    this._keyLight = null;
    this._fillLight = null;
    this._resizeObserver = null;
    this._sound = null;

    this._bluePlayer = null;
    this._redPlayer = null;
    this._bluePartner = null;
    this._redPartner = null;
    this._shuttlecock = null;
    this._targetRing = null;
    this._playerRing = null;

    // HUD 요소 참조
    this._camButtons = [];
    this._scoreboardEl = null;
    this._blueNameEl = null;
    this._redNameEl = null;
    this._blueScoreEl = null;
    this._redScoreEl = null;
    this._blueServeDot = null;
    this._redServeDot = null;
    this._setInfoEl = null;
    this._serveBadgeEl = null;
    this._callBadgeEl = null;
    this._chargePanelEl = null;
    this._chargeLabelEl = null;
    this._chargeFillEl = null;
    this._chargeHintEl = null;
    this._abilityHudEl = null;
    this._abilityNameEl = null;
    this._abilityCdEl = null;
    this._replayBannerEl = null;
    this._replaySlowEl = null;
    this._letterboxTopEl = null;
    this._letterboxBottomEl = null;
    this._overlayEl = null;
    this._overlayBtnCleanup = null;

    // 경기 상태
    this._gameMode = 'singles';
    this._abilitiesEnabled = true;
    this._selectedPlayerColorId = 'blue';
    this._selectedPartnerColorId = 'green';
    this._aiColorId = null;
    this._aiPartnerColorId = null;
    this._selectedHandedness = 'right';
    this._selectedCourtTime = 'night';
    this._initialServeSide = 'blue';
    this._menuStep = 'mode';
    this._phase = 'MENU';
    this._blueScore = 0;
    this._redScore = 0;
    this._servingSide = 'blue';
    this._blueServerIndex = 0;
    this._redServerIndex = 0;
    this._lastServingSide = 'blue';
    this._hasBlueServedOnce = false;
    this._hasRedServedOnce = false;
    this._rallyCount = 0;
    this._maxRally = 0;
    this._isServeFlight = false;
    this._abilityState = { activeTimer: 0, cooldownTimer: 0, remainingTurns: 0, active: false, usesLeft: 3 };
    this._aiAbilityUses = { bluePartner: 3, red: 3, redPartner: 3 };
    this._aiBuffState = {
      bluePartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      red: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      redPartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
    };
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    this._serveExpectedXSign = -1;
    this._smashCount = 0;
    this._matchWinner = null;
    this._aiServeTimer = 0;
    this._pauseTimer = 0;
    this._callBadgeTimer = 0;

    // 셔틀콕 비행 상태
    this._activeTraj = null;
    this._trajElapsed = 0;
    this._trajNetHit = null;
    this._trajLastHitter = 'blue';
    this._trajLastShot = 'shortServe';
    this._isServeFlight = false;
    this._inNetFall = false;
    this._netFallElapsed = 0;
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }
    this._shuttlePos = new THREE.Vector3(0, SHUTTLECOCK_MENU_Y, 0);

    // 캐릭터 애니메이션 상태
    this._blueAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._bluePartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redPartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._blueAnimClock = 0;
    this._redAnimClock = 0;
    this._bluePartnerAnimClock = 0;
    this._redPartnerAnimClock = 0;
    this._lastBlueMoving = false;
    this._lastRedMoving = false;
    this._lastBluePartnerMoving = false;
    this._lastRedPartnerMoving = false;

    // 하이라이트 녹화 및 리플레이 상태
    this._rallyFrames = [];
    this._rallyTime = 0;
    this._lastRecordTime = -HIGHLIGHT_RECORD_INTERVAL;
    this._lastHighlight = null;
    this._matchHighlights = [];
    this._highlight = null;

    // 셔틀콕 불꽃 파티클 풀 및 궤적 줄(리본 트레일) 상태
    this._particles = [];
    this._particleCursor = 0;
    this._particleSpawnTimer = 0;
    this._trailMesh = null;
    this._trailMat = null;
    this._trailPositions = null;
    this._trailPoints = [];
    this._trailShot = null;
    this._trailFade = 0;
    this._tmpTrailTan = new THREE.Vector3();
    this._tmpTrailView = new THREE.Vector3();
    this._tmpTrailSide = new THREE.Vector3();
    this._tmpColorA = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._highlightReturnPhase = 'SERVE_WAIT';

    // 입력 및 차지·특수 동작 상태
    this._keysPressed = new Set();
    this._isCharging = false;
    this._chargingKey = null;
    this._intendedShot = null;
    this._chargeRatio = 0;
    this._aimDirX = 0;
    this._jumpTimer = 0;
    this._diveTimer = 0;
    this._diveElapsed = 0;
    this._diveDirX = 0;
    this._diveDirZ = 0;
    this._diveMoveDist = DIVE_DISTANCE;
    this._diveHitDone = false;

    // 루프 및 카메라 전환 상태
    this._rafId = null;
    this._mounted = false;
    this._lastTimestamp = 0;
    this._elapsed = 0;
    this._currentPresetId = CAMERA_PRESETS[0].id;
    this._cameraTransition = null;
    this._serveCamFollow = false;

    // 이벤트 해제 참조
    this._cleanupHandlers = [];
    this._onControlsStart = null;
    this._onContextLost = null;
    this._onContextRestored = null;
    this._onKeyDown = null;
    this._onKeyUp = null;
    this._onWindowBlur = null;
    this._onVisibilityChange = null;

    // 프레임 할당 방지용 임시 벡터·쿼터니언
    this._tmpCurrPos = new THREE.Vector3();
    this._tmpNextPos = new THREE.Vector3();
    this._tmpDir = new THREE.Vector3();
    this._tmpNegDir = new THREE.Vector3();
    this._tmpAlignQuat = new THREE.Quaternion();
    this._tmpSpinQuat = new THREE.Quaternion();
    this._tmpCamGoal = new THREE.Vector3();
    this._tmpReplayQuatA = new THREE.Quaternion();
    this._tmpReplayQuatB = new THREE.Quaternion();
    this._tmpReplayCamPos = new THREE.Vector3();
    this._tmpReplayTarget = new THREE.Vector3();
    this._serveCamTargetVec = new THREE.Vector3(
      SERVE_CAM_TARGET[0],
      SERVE_CAM_TARGET[1],
      SERVE_CAM_TARGET[2],
    );
  }

  /**
   * 게임 화면과 3D 씬, 사운드 매니저를 마운트하고 렌더 루프를 시작합니다.
   * @param {HTMLElement} container 게임이 렌더링될 부모 요소
   */
  mount(container) {
    if (!container) {
      return;
    }
    if (this._mounted) {
      this.unmount();
    }

    this._mounted = true;
    this._container = container;
    this._sound = new BadmintonSoundManager();
    this._resetMatchState('MENU');

    this._elapsed = 0;
    this._lastTimestamp = 0;
    this._currentPresetId = CAMERA_PRESETS[0].id;
    this._cameraTransition = null;
    this._serveCamFollow = false;
    this._keysPressed.clear();
    this._clearChargeState();

    ensureStylesheet();

    // 가로형 16:9 와이드 모달 활성화
    this._modalEl = document.getElementById(GAME_MODAL_ID);
    if (this._modalEl) {
      this._modalEl.classList.add(LANDSCAPE_MODAL_CLASS);
    }

    // 루트 및 HUD DOM 구성
    this._buildDom(container);
    this._updateScoreboard();
    this._updateChargeHud();
    this._updateAbilityHud();
    this._renderMenuOverlay();

    // WebGL 렌더러 초기화 (생성 실패 시 안내 화면 표시)
    const initResult = this._initThree();
    if (!initResult) {
      this._renderFallbackMessage(
        '3D 화면을 시작할 수 없습니다',
        '이 기기 또는 브라우저에서 WebGL을 지원하지 않거나 그래픽 컨텍스트 생성에 실패했습니다.',
      );
      return;
    }

    this._buildLights();
    this._buildWorld();
    this._bindEvents();
    this._observeResize();

    // 초기 카메라 프리셋 즉시 적용
    this._applyPresetImmediate(CAMERA_PRESETS[0]);
    this._handleResize();

    // 애니메이션 루프 시작
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame((now) => this._animate(now));
  }

  /**
   * 모든 타이머·옵저버·이벤트·오디오·WebGL 리소스를 안전하게 해제합니다.
   */
  unmount() {
    this._mounted = false;

    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }

    this._cleanupHandlers.forEach((cleanup) => cleanup());
    this._cleanupHandlers = [];

    if (this._overlayBtnCleanup) {
      this._overlayBtnCleanup();
      this._overlayBtnCleanup = null;
    }

    if (this._onKeyDown) {
      window.removeEventListener('keydown', this._onKeyDown);
      this._onKeyDown = null;
    }
    if (this._onKeyUp) {
      window.removeEventListener('keyup', this._onKeyUp);
      this._onKeyUp = null;
    }
    if (this._onWindowBlur) {
      window.removeEventListener('blur', this._onWindowBlur);
      this._onWindowBlur = null;
    }
    if (this._onVisibilityChange) {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
      this._onVisibilityChange = null;
    }

    this._keysPressed.clear();
    this._clearChargeState();
    this._jumpTimer = 0;
    this._diveTimer = 0;
    this._diveElapsed = 0;
    this._diveHitDone = false;
    this._serveCamFollow = false;
    this._aiColorId = null;
    this._aiPartnerColorId = null;
    this._bluePartner = null;
    this._redPartner = null;
    this._bluePartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redPartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._bluePartnerAnimClock = 0;
    this._redPartnerAnimClock = 0;
    this._lastBluePartnerMoving = false;
    this._lastRedPartnerMoving = false;
    this._blueServerIndex = 0;
    this._redServerIndex = 0;
    this._lastServingSide = 'blue';
    this._hasBlueServedOnce = false;
    this._hasRedServedOnce = false;
    this._isServeFlight = false;
    this._serveExpectedXSign = -1;
    this._abilityState = { activeTimer: 0, cooldownTimer: 0, remainingTurns: 0, active: false, usesLeft: 3 };
    this._aiAbilityUses = { bluePartner: 3, red: 3, redPartner: 3 };
    this._aiBuffState = {
      bluePartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      red: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      redPartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
    };
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }

    if (this._sound) {
      this._sound.dispose();
      this._sound = null;
    }

    if (this._controls) {
      if (this._onControlsStart) {
        this._controls.removeEventListener('start', this._onControlsStart);
        this._onControlsStart = null;
      }
      this._controls.dispose();
      this._controls = null;
    }

    if (this._renderer) {
      const canvas = this._renderer.domElement;
      if (canvas) {
        if (this._onContextLost) {
          canvas.removeEventListener('webglcontextlost', this._onContextLost);
        }
        if (this._onContextRestored) {
          canvas.removeEventListener('webglcontextrestored', this._onContextRestored);
        }
      }
      this._onContextLost = null;
      this._onContextRestored = null;
    }

    if (this._scene) {
      disposeSceneResources(this._scene);
      this._scene.clear();
      this._scene = null;
    }
    this._particles = [];
    this._particleCursor = 0;
    this._particleSpawnTimer = 0;
    this._trailMesh = null;
    this._trailMat = null;
    this._trailPositions = null;
    this._trailPoints = [];
    this._trailShot = null;
    this._trailFade = 0;

    if (this._renderer) {
      this._renderer.dispose();
      if (this._renderer.domElement && this._renderer.domElement.parentNode) {
        this._renderer.domElement.parentNode.removeChild(this._renderer.domElement);
      }
      this._renderer = null;
    }

    if (this._modalEl) {
      this._modalEl.classList.remove(LANDSCAPE_MODAL_CLASS);
      this._modalEl = null;
    }

    if (this._container) {
      this._container.innerHTML = '';
      this._container = null;
    }

    this._root = null;
    this._viewport = null;
    this._contextBanner = null;
    this._camera = null;
    this._bluePlayer = null;
    this._redPlayer = null;
    this._bluePartner = null;
    this._redPartner = null;
    this._shuttlecock = null;
    this._targetRing = null;
    this._playerRing = null;
    this._camButtons = [];
    this._scoreboardEl = null;
    this._blueNameEl = null;
    this._redNameEl = null;
    this._blueScoreEl = null;
    this._redScoreEl = null;
    this._selectedPlayerColorId = 'blue';
    this._selectedHandedness = 'right';
    this._selectedCourtTime = 'night';
    this._initialServeSide = 'blue';
    this._menuStep = 'color';
    this._hemiLight = null;
    this._keyLight = null;
    this._fillLight = null;
    this._blueServeDot = null;
    this._redServeDot = null;
    this._setInfoEl = null;
    this._serveBadgeEl = null;
    this._callBadgeEl = null;
    this._chargePanelEl = null;
    this._chargeLabelEl = null;
    this._chargeFillEl = null;
    this._chargeHintEl = null;
    this._abilityHudEl = null;
    this._abilityNameEl = null;
    this._abilityCdEl = null;
    this._replayBannerEl = null;
    this._replaySlowEl = null;
    this._letterboxTopEl = null;
    this._letterboxBottomEl = null;
    this._overlayEl = null;
    this._overlayBtnCleanup = null;
    this._cameraTransition = null;
    this._rallyFrames = [];
    this._rallyTime = 0;
    this._lastRecordTime = -HIGHLIGHT_RECORD_INTERVAL;
    this._lastHighlight = null;
    this._matchHighlights = [];
    this._highlight = null;

    // 셔틀콕 불꽃 파티클 풀 및 궤적 줄(리본 트레일) 상태
    this._particles = [];
    this._particleCursor = 0;
    this._particleSpawnTimer = 0;
    this._trailMesh = null;
    this._trailMat = null;
    this._trailPositions = null;
    this._trailPoints = [];
    this._trailShot = null;
    this._trailFade = 0;
    this._tmpTrailTan = new THREE.Vector3();
    this._tmpTrailView = new THREE.Vector3();
    this._tmpTrailSide = new THREE.Vector3();
    this._tmpColorA = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._highlightReturnPhase = 'SERVE_WAIT';
  }

  /**
   * 경기 상태와 셔틀콕·캐릭터 위치 변수를 초기값으로 되돌립니다.
   */
  _resetMatchState(nextPhase) {
    this._phase = nextPhase;
    this._blueScore = 0;
    this._redScore = 0;
    this._servingSide = 'blue';
    this._blueServerIndex = 0;
    this._redServerIndex = 0;
    this._lastServingSide = this._initialServeSide;
    this._hasBlueServedOnce = false;
    this._hasRedServedOnce = false;
    this._rallyCount = 0;
    this._maxRally = 0;
    this._smashCount = 0;
    this._matchWinner = null;
    this._aiServeTimer = 0;
    this._pauseTimer = 0;
    this._callBadgeTimer = 0;

    this._activeTraj = null;
    this._trajElapsed = 0;
    this._trajNetHit = null;
    this._trajLastHitter = 'blue';
    this._trajLastShot = 'shortServe';
    this._isServeFlight = false;
    this._inNetFall = false;
    this._netFallElapsed = 0;
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }
    this._shuttlePos.set(0, SHUTTLECOCK_MENU_Y, 0);

    this._blueAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._bluePartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redPartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._blueAnimClock = 0;
    this._redAnimClock = 0;
    this._bluePartnerAnimClock = 0;
    this._redPartnerAnimClock = 0;
    this._lastBlueMoving = false;
    this._lastRedMoving = false;
    this._lastBluePartnerMoving = false;
    this._lastRedPartnerMoving = false;

    this._rallyFrames = [];
    this._rallyTime = 0;
    this._lastRecordTime = -HIGHLIGHT_RECORD_INTERVAL;
    this._lastHighlight = null;
    this._matchHighlights = [];
    this._highlight = null;

    // 셔틀콕 불꽃 파티클 및 궤적 줄 상태만 초기화 (Three.js 메쉬·풀 참조는 유지)
    this._clearShuttleParticles();
    this._highlightReturnPhase = 'SERVE_WAIT';
    this._setReplayHudVisible(false, false);

    this._clearChargeState();
    this._jumpTimer = 0;
    this._diveTimer = 0;
    this._diveElapsed = 0;
    this._diveDirX = 0;
    this._diveDirZ = 0;
    this._diveMoveDist = DIVE_DISTANCE;
    this._diveHitDone = false;
    this._serveCamFollow = false;
    this._abilityState = { activeTimer: 0, cooldownTimer: 0, remainingTurns: 0, active: false, usesLeft: 3 };
    this._aiAbilityUses = { bluePartner: 3, red: 3, redPartner: 3 };
    this._aiBuffState = {
      bluePartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      red: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
      redPartner: { turns: 0, timer: 0, airTimer: 0, airDur: 0.65 },
    };
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }
  }

  /**
   * 차지 입력 관련 상태 값을 초기화합니다.
   */
  _clearChargeState() {
    this._isCharging = false;
    this._chargingKey = null;
    this._intendedShot = null;
    this._chargeRatio = 0;
    this._aimDirX = 0;
  }

  /**
   * 본 게임 HUD와 오버레이 DOM을 생성해 컨테이너에 붙입니다.
   */
  _buildDom(container) {
    container.innerHTML = '';

    const root = document.createElement('div');
    root.className = 'bm-root';

    const viewport = document.createElement('div');
    viewport.className = 'bm-viewport';
    root.appendChild(viewport);

    // 1. 상단 좌측: 타이틀 및 조작 안내
    const topLeft = document.createElement('div');
    topLeft.className = 'bm-hud-topleft';

    const badge = document.createElement('div');
    badge.className = 'bm-title-badge';

    const iconEl = document.createElement('div');
    iconEl.className = 'bm-title-icon';
    iconEl.textContent = meta.icon;

    const textWrap = document.createElement('div');
    textWrap.className = 'bm-title-text';

    const titleEl = document.createElement('h2');
    titleEl.className = 'bm-game-name';
    titleEl.textContent = meta.title;

    const metaRow = document.createElement('div');
    metaRow.className = 'bm-model-meta';
    metaRow.textContent = CONTROL_GUIDE_TEXT;
    metaRow.style.maxWidth = '360px';
    metaRow.style.lineHeight = '1.35';

    textWrap.appendChild(titleEl);
    textWrap.appendChild(metaRow);
    badge.appendChild(iconEl);
    badge.appendChild(textWrap);
    topLeft.appendChild(badge);
    root.appendChild(topLeft);

    // 2. 상단 중앙: 경기 점수판
    const scoreboard = document.createElement('div');
    scoreboard.className = 'bm-scoreboard';

    const blueTeam = document.createElement('div');
    blueTeam.className = 'bm-score-team blue';
    const blueServeDot = document.createElement('span');
    blueServeDot.className = 'bm-score-serve';
    const blueMeta = document.createElement('div');
    blueMeta.className = 'bm-score-meta';
    const blueName = document.createElement('span');
    blueName.className = 'bm-score-name';
    blueName.textContent = '블루';
    const blueSets = document.createElement('span');
    blueSets.className = 'bm-score-sets';
    blueSets.textContent = '플레이어';
    blueMeta.appendChild(blueName);
    blueMeta.appendChild(blueSets);
    const blueScoreVal = document.createElement('span');
    blueScoreVal.className = 'bm-score-value';
    blueScoreVal.textContent = '0';
    blueTeam.appendChild(blueServeDot);
    blueTeam.appendChild(blueMeta);
    blueTeam.appendChild(blueScoreVal);

    const scoreCenter = document.createElement('div');
    scoreCenter.className = 'bm-score-center';
    const setInfo = document.createElement('span');
    setInfo.className = 'bm-set-info';
    setInfo.textContent = `${MATCH_WIN_SCORE}점 선취`;
    const serveBadge = document.createElement('span');
    serveBadge.className = 'bm-serve-badge';
    serveBadge.textContent = '내 서브';
    scoreCenter.appendChild(setInfo);
    scoreCenter.appendChild(serveBadge);

    const redTeam = document.createElement('div');
    redTeam.className = 'bm-score-team red';
    const redServeDot = document.createElement('span');
    redServeDot.className = 'bm-score-serve';
    const redMeta = document.createElement('div');
    redMeta.className = 'bm-score-meta';
    const redName = document.createElement('span');
    redName.className = 'bm-score-name';
    redName.textContent = '레드';
    const redSets = document.createElement('span');
    redSets.className = 'bm-score-sets';
    redSets.textContent = 'AI';
    redMeta.appendChild(redName);
    redMeta.appendChild(redSets);
    const redScoreVal = document.createElement('span');
    redScoreVal.className = 'bm-score-value';
    redScoreVal.textContent = '0';
    redTeam.appendChild(redServeDot);
    redTeam.appendChild(redMeta);
    redTeam.appendChild(redScoreVal);

    scoreboard.appendChild(blueTeam);
    scoreboard.appendChild(scoreCenter);
    scoreboard.appendChild(redTeam);
    root.appendChild(scoreboard);

    // 3. 상단 우측: 카메라 시점 프리셋 바
    const topRight = document.createElement('div');
    topRight.className = 'bm-hud-topright';

    const camLabel = document.createElement('span');
    camLabel.className = 'bm-cam-label';
    camLabel.textContent = '카메라';
    topRight.appendChild(camLabel);

    this._camButtons = [];
    CAMERA_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bm-cam-btn';
      btn.dataset.preset = preset.id;
      btn.textContent = `${preset.icon} ${preset.label}`;
      const isActive = preset.id === this._currentPresetId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));

      const handler = (event) => {
        event.stopPropagation();
        this._selectCameraPreset(preset.id);
      };
      btn.addEventListener('click', handler);
      this._cleanupHandlers.push(() => btn.removeEventListener('click', handler));

      this._camButtons.push(btn);
      topRight.appendChild(btn);
    });
    root.appendChild(topRight);

    // 4. 중앙 상단: 타격/심판 판정 배지
    const callBadge = document.createElement('div');
    callBadge.className = 'bm-call-badge';
    callBadge.setAttribute('aria-live', 'polite');
    root.appendChild(callBadge);

    // 5. TV 중계식 하이라이트 리플레이 레터박스 및 배너
    const letterboxTop = document.createElement('div');
    letterboxTop.className = 'bm-letterbox-top hidden';
    root.appendChild(letterboxTop);

    const letterboxBottom = document.createElement('div');
    letterboxBottom.className = 'bm-letterbox-bottom hidden';
    root.appendChild(letterboxBottom);

    const replayBanner = document.createElement('div');
    replayBanner.className = 'bm-replay-banner hidden';
    replayBanner.setAttribute('aria-live', 'polite');

    const replayDot = document.createElement('span');
    replayDot.className = 'bm-replay-dot';

    const replayTitle = document.createElement('span');
    replayTitle.textContent = '하이라이트 리플레이';

    const replaySlow = document.createElement('span');
    replaySlow.className = 'bm-replay-slow';
    replaySlow.textContent = 'SLOW-MO 0.35x';
    replaySlow.style.display = 'none';

    const replayHint = document.createElement('span');
    replayHint.className = 'bm-replay-hint';
    replayHint.textContent = 'Space / ESC 종료';

    replayBanner.appendChild(replayDot);
    replayBanner.appendChild(replayTitle);
    replayBanner.appendChild(replaySlow);
    replayBanner.appendChild(replayHint);
    root.appendChild(replayBanner);

    // 6. 좌측 하단: 선수 특수능력 HUD (활성화된 능력만 표시)
    const abilityHud = document.createElement('div');
    abilityHud.className = 'bm-ability-hud hidden';

    const abilityKey = document.createElement('span');
    abilityKey.className = 'bm-ability-key';
    abilityKey.textContent = 'F';

    const abilityName = document.createElement('span');
    abilityName.className = 'bm-ability-name';

    const abilityCd = document.createElement('span');
    abilityCd.className = 'bm-ability-cd';

    abilityHud.appendChild(abilityKey);
    abilityHud.appendChild(abilityName);
    abilityHud.appendChild(abilityCd);
    root.appendChild(abilityHud);

    // 7. 중앙 오버레이 (시작 화면 / 경기 종료 화면)
    const overlay = document.createElement('div');
    overlay.className = 'bm-overlay';
    root.appendChild(overlay);

    container.appendChild(root);

    this._root = root;
    this._viewport = viewport;
    this._scoreboardEl = scoreboard;
    this._blueNameEl = blueName;
    this._redNameEl = redName;
    this._blueScoreEl = blueScoreVal;
    this._redScoreEl = redScoreVal;
    this._blueServeDot = blueServeDot;
    this._redServeDot = redServeDot;
    this._setInfoEl = setInfo;
    this._serveBadgeEl = serveBadge;
    this._callBadgeEl = callBadge;
    this._chargePanelEl = null;
    this._chargeLabelEl = null;
    this._chargeFillEl = null;
    this._chargeHintEl = null;
    this._abilityHudEl = abilityHud;
    this._abilityNameEl = abilityName;
    this._abilityCdEl = abilityCd;
    this._replayBannerEl = replayBanner;
    this._replayTitleEl = replayTitle;
    this._replaySlowEl = replaySlow;
    this._letterboxTopEl = letterboxTop;
    this._letterboxBottomEl = letterboxBottom;
    this._overlayEl = overlay;

    this._applySelectedPlayerColors();
  }

  /**
   * 현재 선택된 플레이어 색상에 해당하는 특수능력 정의를 반환합니다.
   */
  _getPlayerAbility() {
    return PLAYER_ABILITY_DEFS[this._selectedPlayerColorId] || null;
  }

  /**
   * 특수능력 HUD 표시 여부와 이름·쿨타임·활성 상태를 갱신합니다.
   */
  _updateAbilityHud() {
    if (!this._abilityHudEl) {
      return;
    }
    const ability = this._getPlayerAbility();
    const isMatchPhase = this._phase === 'RALLY' || this._phase === 'SERVE_WAIT';
    const canShow = Boolean(this._abilitiesEnabled && ability && ability.enabled && isMatchPhase);
    this._abilityHudEl.classList.toggle('hidden', !canShow);
    if (!canShow) {
      return;
    }

    if (this._abilityNameEl) {
      this._abilityNameEl.textContent = ability.name;
    }

    const { active, activeTimer, cooldownTimer, remainingTurns, usesLeft } = this._abilityState;
    this._abilityHudEl.classList.toggle('active', active);
    this._abilityHudEl.classList.toggle('cooldown', !active && (usesLeft <= 0 || cooldownTimer > 0));

    if (this._abilityCdEl) {
      if (active && remainingTurns > 0) {
        this._abilityCdEl.textContent = `${remainingTurns}턴`;
      } else if (active) {
        this._abilityCdEl.textContent = `${activeTimer.toFixed(1)}s`;
      } else if (usesLeft <= 0) {
        this._abilityCdEl.textContent = '사용 완료';
      } else if (cooldownTimer > 0) {
        this._abilityCdEl.textContent = `${Math.ceil(cooldownTimer)}s`;
      } else {
        this._abilityCdEl.textContent = `${usesLeft}회 남음`;
      }
    }
  }

  /**
   * AI 선수 키('bluePartner', 'red', 'redPartner')에 해당하는 색상 ID를 반환합니다.
   */
  _getAiColorId(hitterKey) {
    if (hitterKey === 'bluePartner') {
      return this._getPartnerColorPreset().id;
    }
    if (hitterKey === 'redPartner') {
      return this._getAiPartnerColorPreset().id;
    }
    return this._getAiColorPreset().id;
  }

  /**
   * AI 선수 키에 해당하는 캐릭터 모델을 반환합니다.
   */
  _getAiModel(hitterKey) {
    if (hitterKey === 'bluePartner') {
      return this._bluePartner;
    }
    if (hitterKey === 'redPartner') {
      return this._redPartner;
    }
    return this._redPlayer;
  }

  /**
   * 지정된 진영 코트 후보 6개 위치 중 상대 수비수(단식/복식)로부터 가장 먼 빈 좌표를 찾습니다.
   */
  _findOpenTarget(targetSideSign) {
    const sign = targetSideSign < 0 ? -1 : 1;
    const candidates = [
      { x: -2.15, z: sign * 2.15 },
      { x: 0, z: sign * 2.15 },
      { x: 2.15, z: sign * 2.15 },
      { x: -2.15, z: sign * 5.85 },
      { x: 0, z: sign * 5.85 },
      { x: 2.15, z: sign * 5.85 },
    ];
    const defenders = [];
    if (sign < 0) {
      if (this._redPlayer) {
        defenders.push(this._redPlayer.group.position);
      }
      if (this._gameMode === 'doubles' && this._redPartner) {
        defenders.push(this._redPartner.group.position);
      }
    } else {
      if (this._bluePlayer) {
        defenders.push(this._bluePlayer.group.position);
      }
      if (this._gameMode === 'doubles' && this._bluePartner) {
        defenders.push(this._bluePartner.group.position);
      }
    }
    if (defenders.length === 0) {
      return { x: 0, z: sign * 5.85 };
    }
    let best = candidates[0];
    let bestMinDist = -1;
    for (let i = 0; i < candidates.length; i += 1) {
      const c = candidates[i];
      let minDist = Infinity;
      for (let j = 0; j < defenders.length; j += 1) {
        const d = Math.hypot(c.x - defenders[j].x, c.z - defenders[j].z);
        if (d < minDist) {
          minDist = d;
        }
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        best = c;
      }
    }
    return best;
  }

  /**
   * 레드 코트 후보 6개 위치 중 상대 수비수(단식/복식)로부터 가장 먼 빈 좌표를 찾습니다.
   */
  _findOpenRedTarget() {
    return this._findOpenTarget(-1);
  }

  /**
   * 플레이어 특수능력 발동을 시도합니다. (enabled: true인 경우에만 동작)
   */
  _triggerPlayerAbility() {
    if (!this._abilitiesEnabled) {
      return;
    }
    const ability = this._getPlayerAbility();
    if (!ability || ability.enabled !== true) {
      return;
    }

    if (ability.allowInServe) {
      const { isPartner } = this._getCurrentServerInfo();
      if (this._phase !== 'SERVE_WAIT' || this._servingSide !== 'blue' || isPartner) {
        this._showCallBadge('서브 대기 중에만 사용 가능!', 'warn', 0.85);
        return;
      }
    } else if (this._phase !== 'RALLY' || this._inNetFall) {
      return;
    }

    if (this._abilityState.usesLeft <= 0 || this._abilityState.active || this._abilityState.cooldownTimer > 0) {
      const msg = this._abilityState.usesLeft <= 0
        ? '특수능력은 경기당 3회만 사용 가능합니다!'
        : `특수능력 재사용 대기 (${Math.ceil(this._abilityState.cooldownTimer)}s)`;
      this._showCallBadge(msg, 'warn', 0.9);
      return;
    }

    if (ability.requiresBlueCourt && this._shuttlePos.z < 0) {
      this._showCallBadge('우리 코트 공일 때만 사용 가능!', 'warn', 0.85);
      return;
    }

    if (ability.allowInServe) {
      const expectedXSign = -this._getServeLayout('blue').serveXSign;
      const courtHalfWidth = this._gameMode === 'doubles' ? COURT_DOUBLES_HALF_WIDTH : COURT_HALF_WIDTH;
      const targetX = expectedXSign * lerp(0.25, courtHalfWidth - 0.2, Math.random());
      const targetZ = -lerp(SHORT_SERVICE_Z + 0.2, COURT_HALF_LENGTH - 0.25, Math.random());
      const serveShot = Math.random() < 0.5 ? 'shortServe' : 'longServe';
      const serveAimX = expectedXSign * 0.6;

      this._abilityState.active = false;
      this._abilityState.activeTimer = 0;
      this._abilityState.remainingTurns = 0;
      this._abilityState.cooldownTimer = 0;
      this._abilityState.usesLeft -= 1;

      this._clearChargeState();
      this._phase = 'RALLY';
      this._launchShot('blue', serveShot, this._shuttlePos, -1, serveAimX);
      if (this._activeTraj) {
        this._activeTraj.targetX = targetX;
        this._activeTraj.targetZ = targetZ;
        this._trajNetHit = findNetCrossing(this._activeTraj);
      }
      this._hideTargetRingForShot = true;
      this._updateTargetRing();
      this._beginRallyRecording();
      if (this._currentPresetId === 'play') {
        this._serveCamFollow = false;
        this._transitionToPreset(CAMERA_PRESETS[0], RALLY_CAM_TRANSITION_DURATION);
      }
      this._showCallBadge(`${ability.name} 발동!`, 'good', CALL_BADGE_DURATION);
      this._updateAbilityHud();
      return;
    }

    if (ability.requiresBlueCourt) {
      let traj = null;
      let swingState = 'smash';
      if (this._selectedPlayerColorId === 'navy') {
        const bp = this._bluePlayer ? this._bluePlayer.group.position : null;
        const warpX = bp ? clamp(bp.x, -2.0, 2.0) : 0;
        const warpZ = bp ? clamp(bp.z, 1.8, 4.8) : 3.2;
        if (this._bluePlayer) {
          this._bluePlayer.group.position.set(warpX, 0, warpZ);
        }
        const originPos = { x: warpX, y: 4.35, z: Math.max(1.2, warpZ - 0.18) };
        const aimDirX = Math.sign(this._getMoveInput().moveX);
        traj = buildShotTrajectory('jumpSmash', originPos, -1, aimDirX);
        if (Math.abs(aimDirX) <= 0.05) {
          const openTarget = this._findOpenRedTarget();
          traj.targetX = openTarget.x;
          traj.targetZ = openTarget.z;
        }
        this._shuttlePos.set(originPos.x, originPos.y, originPos.z);
        this._trajLastShot = 'jumpSmash';
        this._specialAttackType = null;
        swingState = 'jumpSmash';
      } else {
        const openTarget = this._findOpenRedTarget();
        const originPos = { x: 0, y: 4.6, z: 3.2 };
        traj = buildShotTrajectory('smash', originPos, -1, 0);
        traj.targetX = openTarget.x;
        traj.targetZ = openTarget.z;

        this._shuttlePos.set(originPos.x, originPos.y, originPos.z);
        if (this._selectedPlayerColorId === 'red') {
          traj.duration = 0.22;
          this._trajLastShot = 'jumpSmash';
          this._specialAttackType = 'red';
        } else {
          traj.duration = 0.56;
          this._trajLastShot = 'smash';
          this._specialAttackType = 'orange';
          this._isShuttleInvisible = true;
          if (this._shuttlecock) {
            this._shuttlecock.group.visible = false;
          }
          this._clearShuttleParticles();
        }
      }

      this._activeTraj = traj;
      this._trajElapsed = 0;
      this._trajNetHit = findNetCrossing(traj);
      this._trajLastHitter = 'blue';
      this._isServeFlight = false;
      this._inNetFall = false;
      this._netFallElapsed = 0;
      this._triggerCharacterAction('blue', swingState);
      if (this._sound) {
        this._sound.playHit(swingState);
      }
      this._rallyCount += 1;
      if (this._rallyCount > this._maxRally) {
        this._maxRally = this._rallyCount;
      }
      this._smashCount += 1;

      this._abilityState.active = true;
      this._abilityState.activeTimer = ability.duration;
      this._abilityState.remainingTurns = 0;
      this._abilityState.cooldownTimer = 0;
      this._abilityState.usesLeft -= 1;
      this._updateTargetRing();
      this._showCallBadge(`${ability.name} 발동!`, 'good', CALL_BADGE_DURATION);
      this._updateAbilityHud();
      return;
    }

    if (ability.turns > 0) {
      this._abilityState.active = true;
      this._abilityState.activeTimer = 0;
      this._abilityState.remainingTurns = ability.turns;
      this._abilityState.cooldownTimer = 0;
      this._abilityState.usesLeft -= 1;
      this._showCallBadge(`${ability.name} 발동! (${ability.turns}턴)`, 'good', CALL_BADGE_DURATION);
      this._updateAbilityHud();
      return;
    }

    this._abilityState.active = true;
    this._abilityState.activeTimer = ability.duration;
    this._abilityState.remainingTurns = 0;
    this._abilityState.cooldownTimer = 0;
    this._abilityState.usesLeft -= 1;
    ability.onActivate?.(this);
    this._showCallBadge(`${ability.name} 발동! (${ability.duration}초)`, 'good', CALL_BADGE_DURATION);
    this._updateAbilityHud();
  }

  /**
   * 랠리 중 특수능력 지속 시간과 재사용 대기시간을 갱신합니다.
   */
  _updateAbilityState(dt) {
    const ability = this._getPlayerAbility();
    const state = this._abilityState;
    if (state.cooldownTimer > 0) {
      state.cooldownTimer = Math.max(0, state.cooldownTimer - dt);
    }
    if (state.active) {
      if (ability && ability.turns > 0) {
        if (state.remainingTurns <= 0) {
          state.active = false;
          ability.onEnd?.(this);
        } else {
          ability.onUpdate?.(this, dt);
        }
      } else {
        state.activeTimer = Math.max(0, state.activeTimer - dt);
        if (state.activeTimer <= 0) {
          state.active = false;
          ability?.onEnd?.(this);
        } else {
          ability?.onUpdate?.(this, dt);
        }
      }
    }
    ['bluePartner', 'red', 'redPartner'].forEach((key) => {
      const buff = this._aiBuffState[key];
      if (!buff) {
        return;
      }
      if (buff.timer > 0) {
        buff.timer = Math.max(0, buff.timer - dt);
      }
      if (buff.airTimer > 0) {
        buff.airTimer = Math.max(0, buff.airTimer - dt);
      }
    });
    this._updateAbilityHud();
  }

  /**
   * 현재 선택된 플레이어 색상 프리셋을 반환합니다.
   */
  _getPlayerColorPreset() {
    return PLAYER_COLOR_PRESETS.find((p) => p.id === this._selectedPlayerColorId)
      || PLAYER_COLOR_PRESETS.find((p) => p.id === 'blue')
      || PLAYER_COLOR_PRESETS[0];
  }

  /**
   * 현재 선택된 복식 팀원(AI) 색상 프리셋을 반환합니다.
   */
  _getPartnerColorPreset() {
    return PLAYER_COLOR_PRESETS.find((p) => p.id === this._selectedPartnerColorId)
      || PLAYER_COLOR_PRESETS.find((p) => p.id === 'green')
      || PLAYER_COLOR_PRESETS[0];
  }

  /**
   * 내 색상과 복식 팀원 색상을 제외한 후보에서 상대 AI 1·2 색상을 겹치지 않게 무작위 배정합니다.
   */
  _pickRandomAiColors() {
    const excluded = new Set([this._selectedPlayerColorId]);
    if (this._gameMode === 'doubles') {
      excluded.add(this._selectedPartnerColorId);
    }
    const candidates = PLAYER_COLOR_PRESETS.filter((p) => !excluded.has(p.id));
    const pool = candidates.length > 0 ? candidates : PLAYER_COLOR_PRESETS;
    const picked1 = pool[Math.floor(Math.random() * pool.length)];
    this._aiColorId = picked1 ? picked1.id : null;

    const partnerPool = pool.filter((p) => p.id !== this._aiColorId);
    const fallbackPool = partnerPool.length > 0
      ? partnerPool
      : PLAYER_COLOR_PRESETS.filter((p) => p.id !== this._aiColorId);
    const finalPool = fallbackPool.length > 0 ? fallbackPool : PLAYER_COLOR_PRESETS;
    const picked2 = finalPool[Math.floor(Math.random() * finalPool.length)];
    this._aiPartnerColorId = picked2 ? picked2.id : null;
    return this._aiColorId;
  }

  /**
   * 플레이어가 고른 색상을 제외한 나머지 프리셋 중 무작위로 AI 색상을 배정합니다.
   */
  _pickRandomAiColorId() {
    return this._pickRandomAiColors();
  }

  /**
   * 배정된 AI 팀 1번 선수 색상 프리셋을 반환합니다.
   */
  _getAiColorPreset() {
    const conflictPartner = this._gameMode === 'doubles' && this._aiColorId === this._selectedPartnerColorId;
    if (!this._aiColorId || this._aiColorId === this._selectedPlayerColorId || conflictPartner) {
      this._pickRandomAiColors();
    }
    return PLAYER_COLOR_PRESETS.find((p) => p.id === this._aiColorId) || PLAYER_COLOR_PRESETS[0];
  }

  /**
   * 배정된 AI 팀 2번(파트너) 선수 색상 프리셋을 반환합니다.
   */
  _getAiPartnerColorPreset() {
    const conflictPartner = this._gameMode === 'doubles' && this._aiPartnerColorId === this._selectedPartnerColorId;
    if (
      !this._aiPartnerColorId
      || this._aiPartnerColorId === this._selectedPlayerColorId
      || this._aiPartnerColorId === this._aiColorId
      || conflictPartner
    ) {
      this._pickRandomAiColors();
    }
    return PLAYER_COLOR_PRESETS.find((p) => p.id === this._aiPartnerColorId) || PLAYER_COLOR_PRESETS[0];
  }

  /**
   * 캐릭터 모델을 지정된 프리셋과 옵션으로 재생성해 기존 위치·가시성을 유지합니다.
   */
  _rebuildCharacterModel(currentModel, options, visible = true) {
    const prevPos = currentModel ? currentModel.group.position.clone() : new THREE.Vector3();
    const prevRotY = currentModel ? currentModel.group.rotation.y : 0;
    if (currentModel) {
      disposeSceneResources(currentModel.group);
      this._scene.remove(currentModel.group);
    }
    const nextModel = createCharacterModel(options);
    nextModel.group.position.copy(prevPos);
    nextModel.group.rotation.y = prevRotY;
    nextModel.group.visible = visible;
    this._scene.add(nextModel.group);
    return nextModel;
  }

  /**
   * 선택된 선수 색상 프리셋을 3D 캐릭터(최대 4인)와 상단 점수판 UI에 반영합니다.
   */
  _applySelectedPlayerColors() {
    const isDoubles = this._gameMode === 'doubles';
    const playerPreset = this._getPlayerColorPreset();
    const partnerPreset = this._getPartnerColorPreset();
    const aiPreset = this._getAiColorPreset();
    const aiPartnerPreset = this._getAiPartnerColorPreset();

    if (this._blueNameEl) {
      this._blueNameEl.textContent = isDoubles
        ? `${playerPreset.label}·${partnerPreset.label}`
        : playerPreset.label;
      this._blueNameEl.style.color = playerPreset.uiColor;
    }
    if (this._redNameEl) {
      this._redNameEl.textContent = isDoubles
        ? `${aiPreset.label}·${aiPartnerPreset.label}`
        : aiPreset.label;
      this._redNameEl.style.color = aiPreset.uiColor;
    }
    if (this._blueScoreEl) {
      this._blueScoreEl.style.color = playerPreset.uiColor;
    }
    if (this._redScoreEl) {
      this._redScoreEl.style.color = aiPreset.uiColor;
    }

    if (this._scene) {
      if (this._bluePlayer) {
        this._bluePlayer = this._rebuildCharacterModel(this._bluePlayer, {
          jerseyColor: playerPreset.jerseyColor,
          accentColor: playerPreset.accentColor,
          skinColor: BLUE_PLAYER_OPTIONS.skinColor,
          hairColor: playerPreset.hairColor,
          facingZ: -1,
          handedness: this._selectedHandedness,
        }, true);
      }
      if (this._bluePartner) {
        this._bluePartner = this._rebuildCharacterModel(this._bluePartner, {
          jerseyColor: partnerPreset.jerseyColor,
          accentColor: partnerPreset.accentColor,
          skinColor: BLUE_PLAYER_OPTIONS.skinColor,
          hairColor: partnerPreset.hairColor,
          facingZ: -1,
          handedness: 'right',
        }, isDoubles);
      }
      if (this._redPlayer) {
        this._redPlayer = this._rebuildCharacterModel(this._redPlayer, {
          jerseyColor: aiPreset.jerseyColor,
          accentColor: aiPreset.accentColor,
          skinColor: RED_PLAYER_OPTIONS.skinColor,
          hairColor: aiPreset.hairColor,
          facingZ: 1,
        }, true);
      }
      if (this._redPartner) {
        this._redPartner = this._rebuildCharacterModel(this._redPartner, {
          jerseyColor: aiPartnerPreset.jerseyColor,
          accentColor: aiPartnerPreset.accentColor,
          skinColor: RED_PLAYER_OPTIONS.skinColor,
          hairColor: aiPartnerPreset.hairColor,
          facingZ: 1,
        }, isDoubles);
      }
    }
  }

  /**
   * 시작 메뉴 오버레이 내용을 구성해 표시합니다.
   */
  _renderMenuOverlay() {
    if (!this._overlayEl) {
      return;
    }
    if (this._overlayBtnCleanup) {
      this._overlayBtnCleanup();
      this._overlayBtnCleanup = null;
    }
    this._overlayEl.innerHTML = '';
    this._overlayEl.classList.remove('hidden');

    const card = document.createElement('div');
    card.className = 'bm-overlay-card';

    const titleEl = document.createElement('h3');
    titleEl.className = 'bm-overlay-title';
    titleEl.textContent = `${meta.icon} ${meta.title}`;

    const isDoubles = this._gameMode === 'doubles';
    const modeLabel = isDoubles ? '복식(2 vs 2)' : '단식(1 vs 1)';
    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'bm-overlay-subtitle';
    subtitleEl.textContent = `${MATCH_WIN_SCORE}점 선취 ${modeLabel} 경기 `
      + `(${MATCH_WIN_SCORE - 1}:${MATCH_WIN_SCORE - 1} 듀스, 상한 ${MATCH_DEUCE_CAP}점). `
      + '원하는 기술 키를 차지하고 A/D로 방향을 조준하세요!';

    const steps = isDoubles
      ? [
        { id: 'mode', label: '1.방식' },
        { id: 'abilityMode', label: '2.특수능력' },
        { id: 'color', label: '3.내 선수' },
        { id: 'partnerColor', label: '4.팀원' },
        { id: 'hand', label: '5.손잡이' },
        { id: 'court', label: '6.코트' },
        { id: 'serve', label: '7.서브' },
      ]
      : [
        { id: 'mode', label: '1.방식' },
        { id: 'abilityMode', label: '2.특수능력' },
        { id: 'color', label: '3.선수' },
        { id: 'hand', label: '4.손잡이' },
        { id: 'court', label: '5.코트' },
        { id: 'serve', label: '6.서브' },
      ];
    const currentStepIdx = Math.max(0, steps.findIndex((step) => step.id === this._menuStep));
    const stepBar = document.createElement('div');
    stepBar.className = 'bm-step-bar';
    steps.forEach((step, idx) => {
      const pill = document.createElement('span');
      pill.className = 'bm-step-pill';
      if (idx < currentStepIdx) {
        pill.classList.add('done');
      } else if (idx === currentStepIdx) {
        pill.classList.add('active');
      }
      pill.textContent = step.label;
      stepBar.appendChild(pill);
    });

    card.appendChild(titleEl);
    card.appendChild(subtitleEl);
    card.appendChild(stepBar);

    const overlayCleanups = [];

    if (this._menuStep === 'mode') {
      const modePicker = document.createElement('div');
      modePicker.className = 'bm-color-picker';

      const modeTitle = document.createElement('div');
      modeTitle.className = 'bm-color-title';
      modeTitle.textContent = '경기 방식을 선택하세요';

      const modeGrid = document.createElement('div');
      modeGrid.className = 'bm-choice-grid cols-2';

      const modeOptions = [
        { id: 'singles', icon: '🏸', title: '단식', desc: '1 대 1 개인전 경기' },
        { id: 'doubles', icon: '👥', title: '복식', desc: 'AI 팀원과 함께하는 2 대 2 복식' },
      ];
      modeOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-choice-btn';
        const isActive = opt.id === this._gameMode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        const iconEl = document.createElement('span');
        iconEl.className = 'bm-choice-icon';
        iconEl.textContent = opt.icon;

        const nameEl = document.createElement('span');
        nameEl.className = 'bm-choice-title';
        nameEl.textContent = opt.title;

        const descEl = document.createElement('span');
        descEl.className = 'bm-choice-desc';
        descEl.textContent = opt.desc;

        btn.appendChild(iconEl);
        btn.appendChild(nameEl);
        btn.appendChild(descEl);

        const onClick = () => {
          this._gameMode = opt.id;
          this._applySelectedPlayerColors();
          this._menuStep = 'abilityMode';
          this._renderMenuOverlay();
        };
        btn.addEventListener('click', onClick);
        overlayCleanups.push(() => btn.removeEventListener('click', onClick));
        modeGrid.appendChild(btn);
      });

      modePicker.appendChild(modeTitle);
      modePicker.appendChild(modeGrid);
      card.appendChild(modePicker);
    } else if (this._menuStep === 'abilityMode') {
      const abilityPicker = document.createElement('div');
      abilityPicker.className = 'bm-color-picker';

      const abilityTitle = document.createElement('div');
      abilityTitle.className = 'bm-color-title';
      abilityTitle.textContent = '특수능력을 사용할지 선택하세요';

      const abilityGrid = document.createElement('div');
      abilityGrid.className = 'bm-choice-grid cols-2';

      const abilityOptions = [
        { id: true, icon: '⚡', title: '특수능력 넣기', desc: '선수별 고유 특수능력 사용 (경기당 3회)' },
        { id: false, icon: '🏸', title: '특수능력 빼기', desc: '특수능력 없이 순수 실력으로 대결' },
      ];
      abilityOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-choice-btn';
        const isActive = opt.id === this._abilitiesEnabled;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        const iconEl = document.createElement('span');
        iconEl.className = 'bm-choice-icon';
        iconEl.textContent = opt.icon;

        const nameEl = document.createElement('span');
        nameEl.className = 'bm-choice-title';
        nameEl.textContent = opt.title;

        const descEl = document.createElement('span');
        descEl.className = 'bm-choice-desc';
        descEl.textContent = opt.desc;

        btn.appendChild(iconEl);
        btn.appendChild(nameEl);
        btn.appendChild(descEl);

        const onClick = () => {
          this._abilitiesEnabled = opt.id;
          this._menuStep = 'color';
          this._renderMenuOverlay();
        };
        btn.addEventListener('click', onClick);
        overlayCleanups.push(() => btn.removeEventListener('click', onClick));
        abilityGrid.appendChild(btn);
      });

      abilityPicker.appendChild(abilityTitle);
      abilityPicker.appendChild(abilityGrid);
      card.appendChild(abilityPicker);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'bm-overlay-actions';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bm-back-btn';
      backBtn.textContent = '← 이전';
      const onBack = () => {
        this._menuStep = 'mode';
        this._renderMenuOverlay();
      };
      backBtn.addEventListener('click', onBack);
      overlayCleanups.push(() => backBtn.removeEventListener('click', onBack));
      actionsEl.appendChild(backBtn);
      card.appendChild(actionsEl);
    } else if (this._menuStep === 'hand') {
      const handPicker = document.createElement('div');
      handPicker.className = 'bm-color-picker';

      const handTitle = document.createElement('div');
      handTitle.className = 'bm-color-title';
      handTitle.textContent = '주로 사용하는 손을 선택하세요';

      const handGrid = document.createElement('div');
      handGrid.className = 'bm-choice-grid cols-2';

      const handOptions = [
        { id: 'right', icon: '🤚', title: '오른손잡이', desc: '오른손 라켓 · 우측 포핸드' },
        { id: 'left', icon: '✋', title: '왼손잡이', desc: '왼손 라켓 · 좌측 포핸드' },
      ];
      handOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-choice-btn';
        const isActive = opt.id === this._selectedHandedness;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        const iconEl = document.createElement('span');
        iconEl.className = 'bm-choice-icon';
        iconEl.textContent = opt.icon;

        const nameEl = document.createElement('span');
        nameEl.className = 'bm-choice-title';
        nameEl.textContent = opt.title;

        const descEl = document.createElement('span');
        descEl.className = 'bm-choice-desc';
        descEl.textContent = opt.desc;

        btn.appendChild(iconEl);
        btn.appendChild(nameEl);
        btn.appendChild(descEl);

        const onClick = () => {
          this._selectedHandedness = opt.id;
          this._applySelectedPlayerColors();
          this._menuStep = 'court';
          this._renderMenuOverlay();
        };
        btn.addEventListener('click', onClick);
        overlayCleanups.push(() => btn.removeEventListener('click', onClick));
        handGrid.appendChild(btn);
      });

      handPicker.appendChild(handTitle);
      handPicker.appendChild(handGrid);
      card.appendChild(handPicker);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'bm-overlay-actions';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bm-back-btn';
      backBtn.textContent = '← 이전';
      const onBack = () => {
        this._menuStep = isDoubles ? 'partnerColor' : 'color';
        this._renderMenuOverlay();
      };
      backBtn.addEventListener('click', onBack);
      overlayCleanups.push(() => backBtn.removeEventListener('click', onBack));
      actionsEl.appendChild(backBtn);
      card.appendChild(actionsEl);
    } else if (this._menuStep === 'court') {
      const courtPicker = document.createElement('div');
      courtPicker.className = 'bm-color-picker';

      const courtTitle = document.createElement('div');
      courtTitle.className = 'bm-color-title';
      courtTitle.textContent = '코트 시간대를 선택하세요';

      const courtGrid = document.createElement('div');
      courtGrid.className = 'bm-choice-grid cols-3';

      ['morning', 'day', 'night'].forEach((presetKey) => {
        const preset = COURT_TIME_PRESETS[presetKey];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-choice-btn';
        const isActive = preset.id === this._selectedCourtTime;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        const iconEl = document.createElement('span');
        iconEl.className = 'bm-choice-icon';
        iconEl.textContent = preset.icon;

        const nameEl = document.createElement('span');
        nameEl.className = 'bm-choice-title';
        nameEl.textContent = preset.label;

        const descEl = document.createElement('span');
        descEl.className = 'bm-choice-desc';
        descEl.textContent = preset.desc;

        btn.appendChild(iconEl);
        btn.appendChild(nameEl);
        btn.appendChild(descEl);

        const onClick = () => {
          this._selectedCourtTime = preset.id;
          this._applyCourtTimePreset();
          this._menuStep = 'serve';
          this._renderMenuOverlay();
        };
        btn.addEventListener('click', onClick);
        overlayCleanups.push(() => btn.removeEventListener('click', onClick));
        courtGrid.appendChild(btn);
      });

      courtPicker.appendChild(courtTitle);
      courtPicker.appendChild(courtGrid);
      card.appendChild(courtPicker);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'bm-overlay-actions';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bm-back-btn';
      backBtn.textContent = '← 이전';
      const onBack = () => {
        this._menuStep = 'hand';
        this._renderMenuOverlay();
      };
      backBtn.addEventListener('click', onBack);
      overlayCleanups.push(() => backBtn.removeEventListener('click', onBack));
      actionsEl.appendChild(backBtn);
      card.appendChild(actionsEl);
    } else if (this._menuStep === 'serve') {
      const servePicker = document.createElement('div');
      servePicker.className = 'bm-color-picker';

      const serveTitle = document.createElement('div');
      serveTitle.className = 'bm-color-title';
      serveTitle.textContent = '첫 서브 순서를 선택하세요';

      const serveGrid = document.createElement('div');
      serveGrid.className = 'bm-choice-grid cols-2';

      const serveOptions = [
        { id: 'blue', icon: '🏸', title: '내 서브 먼저', desc: '플레이어 선공으로 시작' },
        { id: 'red', icon: '🤖', title: '상대 서브 먼저', desc: 'AI 선공으로 시작' },
      ];
      const serveButtons = [];
      serveOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-choice-btn';
        btn.dataset.serveSide = opt.id;
        const isActive = opt.id === this._initialServeSide;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));

        const iconEl = document.createElement('span');
        iconEl.className = 'bm-choice-icon';
        iconEl.textContent = opt.icon;

        const nameEl = document.createElement('span');
        nameEl.className = 'bm-choice-title';
        nameEl.textContent = opt.title;

        const descEl = document.createElement('span');
        descEl.className = 'bm-choice-desc';
        descEl.textContent = opt.desc;

        btn.appendChild(iconEl);
        btn.appendChild(nameEl);
        btn.appendChild(descEl);

        const onClick = () => {
          this._initialServeSide = opt.id;
          serveButtons.forEach((otherBtn) => {
            const active = otherBtn.dataset.serveSide === opt.id;
            otherBtn.classList.toggle('active', active);
            otherBtn.setAttribute('aria-pressed', String(active));
          });
        };
        btn.addEventListener('click', onClick);
        overlayCleanups.push(() => btn.removeEventListener('click', onClick));
        serveButtons.push(btn);
        serveGrid.appendChild(btn);
      });

      servePicker.appendChild(serveTitle);
      servePicker.appendChild(serveGrid);
      card.appendChild(servePicker);

      const controlsList = document.createElement('div');
      controlsList.className = 'bm-controls-list';

      const rows = [
        ['이동 (차지 중 좌우 조준)', 'W / A / S / D'],
        ['서브 (내 서브)', 'J: 숏서브 · K: 롱서브'],
        ['스윙 차지 (랠리)', 'J: 스매시 · K: 드롭 · L: 클리어 · H: 헤어핀'],
        ['점프 / 점프타격', '; 점프 (공중에서 J/K/L 즉시 발동)'],
        ['다이빙 (즉시)', 'Q 또는 E (낙구지점 방향 슬라이딩)'],
        ...(this._abilitiesEnabled ? [['특수능력 (경기당 3회)', 'F']] : []),
        ['하이라이트 리플레이', 'Space (종료: Space/ESC)'],
        ['카메라 회전 / 줌', '우클릭 드래그 / 휠'],
      ];
      rows.forEach(([desc, keyLabel]) => {
        const item = document.createElement('div');
        item.className = 'bm-control-item';
        const descEl = document.createElement('span');
        descEl.textContent = desc;
        const keyEl = document.createElement('span');
        keyEl.className = 'bm-key-cap';
        keyEl.textContent = keyLabel;
        item.appendChild(descEl);
        item.appendChild(keyEl);
        controlsList.appendChild(item);
      });
      card.appendChild(controlsList);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'bm-overlay-actions';

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bm-back-btn';
      backBtn.textContent = '← 이전';
      const onBack = () => {
        this._menuStep = 'court';
        this._renderMenuOverlay();
      };
      backBtn.addEventListener('click', onBack);
      overlayCleanups.push(() => backBtn.removeEventListener('click', onBack));

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'bm-start-btn';
      startBtn.textContent = '경기 시작';
      const onStart = () => this._startMatch();
      startBtn.addEventListener('click', onStart);
      overlayCleanups.push(() => startBtn.removeEventListener('click', onStart));

      actionsEl.appendChild(backBtn);
      actionsEl.appendChild(startBtn);
      card.appendChild(actionsEl);
    } else if (this._menuStep === 'partnerColor') {
      this._renderColorPickerStep(card, overlayCleanups, {
        title: '팀원(AI) 선수를 선택하세요 (빨·주·노·초·파·남·보)',
        selectedId: this._selectedPartnerColorId,
        onSelect: (presetId) => {
          this._selectedPartnerColorId = presetId;
          this._applySelectedPlayerColors();
          this._menuStep = 'hand';
          this._renderMenuOverlay();
        },
        onBack: () => {
          this._menuStep = 'color';
          this._renderMenuOverlay();
        },
      });
    } else {
      this._renderColorPickerStep(card, overlayCleanups, {
        title: isDoubles
          ? '내 선수를 선택하세요 (빨·주·노·초·파·남·보)'
          : '선수를 선택하세요 (빨·주·노·초·파·남·보)',
        selectedId: this._selectedPlayerColorId,
        onSelect: (presetId) => {
          this._selectedPlayerColorId = presetId;
          this._applySelectedPlayerColors();
          this._menuStep = isDoubles ? 'partnerColor' : 'hand';
          this._renderMenuOverlay();
        },
        onBack: () => {
          this._menuStep = 'abilityMode';
          this._renderMenuOverlay();
        },
      });
    }

    this._overlayBtnCleanup = () => {
      overlayCleanups.forEach((cleanup) => cleanup());
    };

    this._overlayEl.appendChild(card);

    if (this._chargePanelEl) {
      this._chargePanelEl.classList.add('hidden');
    }
    this._updateAbilityHud();
  }

  /**
   * 7색 3D 선수 선택 UI(내 선수 및 복식 팀원 공용)를 카드에 렌더링합니다.
   */
  _renderColorPickerStep(card, overlayCleanups, options) {
    const { title, selectedId, onSelect, onBack } = options;
    const colorPicker = document.createElement('div');
    colorPicker.className = 'bm-color-picker';

    const colorTitle = document.createElement('div');
    colorTitle.className = 'bm-color-title';
    colorTitle.textContent = title;

    const colorList = document.createElement('div');
    colorList.className = 'bm-color-list';

    // 버튼 생성 전 7색 선수 3D 썸네일 캐시 생성
    generatePlayerThumbnails();

    const statTooltip = document.createElement('div');
    statTooltip.className = 'bm-stat-tooltip is-idle';

    const statHeader = document.createElement('div');
    statHeader.className = 'bm-stat-header';

    const statPlayerEl = document.createElement('span');
    statPlayerEl.className = 'bm-stat-player';

    const statBadgesEl = document.createElement('div');
    statBadgesEl.className = 'bm-stat-badges';

    const statDescEl = document.createElement('p');
    statDescEl.className = 'bm-stat-desc';

    const statAbilityEl = document.createElement('p');
    statAbilityEl.className = 'bm-stat-ability hidden';

    statHeader.appendChild(statPlayerEl);
    statHeader.appendChild(statBadgesEl);
    statTooltip.appendChild(statHeader);
    statTooltip.appendChild(statDescEl);
    statTooltip.appendChild(statAbilityEl);

    const showStatTooltip = (preset) => {
      statPlayerEl.textContent = `${preset.label} 선수`;
      statPlayerEl.style.color = preset.uiColor;
      statBadgesEl.innerHTML = '';
      (preset.statBadges || []).forEach((badge) => {
        const badgeEl = document.createElement('span');
        badgeEl.className = `bm-stat-badge ${badge.type || 'neutral'}`;
        badgeEl.textContent = badge.text;
        statBadgesEl.appendChild(badgeEl);
      });
      statDescEl.textContent = preset.statSummary || '';
      const ability = PLAYER_ABILITY_DEFS[preset.id];
      if (this._abilitiesEnabled && ability && ability.enabled) {
        statAbilityEl.textContent = `⚡ [F] ${ability.name}: ${ability.desc}`;
        statAbilityEl.classList.remove('hidden');
      } else {
        statAbilityEl.textContent = '';
        statAbilityEl.classList.add('hidden');
      }
      statTooltip.classList.remove('is-idle');
    };

    const hideStatTooltip = () => {
      statPlayerEl.textContent = '능력치 및 특수능력 미리보기';
      statPlayerEl.style.color = '#94a3b8';
      statBadgesEl.innerHTML = '';
      statDescEl.textContent = '선수 위에 마우스를 올리면 능력치와 특수능력이 표시됩니다.';
      statAbilityEl.textContent = '';
      statAbilityEl.classList.add('hidden');
      statTooltip.classList.add('is-idle');
    };

    hideStatTooltip();

    PLAYER_COLOR_PRESETS.forEach((preset) => {
      const colorBtn = document.createElement('button');
      colorBtn.type = 'button';
      colorBtn.className = 'bm-color-btn';
      colorBtn.dataset.colorId = preset.id;
      const isActive = preset.id === selectedId;
      colorBtn.classList.toggle('active', isActive);
      colorBtn.setAttribute('aria-pressed', String(isActive));

      const thumbUrl = PLAYER_THUMBNAIL_CACHE.get(preset.id);
      if (thumbUrl) {
        const avatarImg = document.createElement('img');
        avatarImg.className = 'bm-color-avatar';
        avatarImg.src = thumbUrl;
        avatarImg.alt = `${preset.label} 선수`;
        colorBtn.appendChild(avatarImg);
      } else {
        const swatch = document.createElement('span');
        swatch.className = 'bm-color-swatch';
        swatch.style.backgroundColor = preset.jerseyColor;
        colorBtn.appendChild(swatch);
      }

      const nameEl = document.createElement('span');
      nameEl.className = 'bm-color-name';
      nameEl.textContent = preset.label;

      colorBtn.appendChild(nameEl);

      const onColorClick = () => onSelect(preset.id);
      const onShowTooltip = () => showStatTooltip(preset);
      colorBtn.addEventListener('click', onColorClick);
      colorBtn.addEventListener('mouseenter', onShowTooltip);
      colorBtn.addEventListener('mouseleave', hideStatTooltip);
      colorBtn.addEventListener('focus', onShowTooltip);
      colorBtn.addEventListener('blur', hideStatTooltip);
      overlayCleanups.push(() => {
        colorBtn.removeEventListener('click', onColorClick);
        colorBtn.removeEventListener('mouseenter', onShowTooltip);
        colorBtn.removeEventListener('mouseleave', hideStatTooltip);
        colorBtn.removeEventListener('focus', onShowTooltip);
        colorBtn.removeEventListener('blur', hideStatTooltip);
      });

      colorList.appendChild(colorBtn);
    });

    colorPicker.appendChild(colorTitle);
    colorPicker.appendChild(colorList);
    colorPicker.appendChild(statTooltip);
    card.appendChild(colorPicker);

    if (onBack) {
      const actionsEl = document.createElement('div');
      actionsEl.className = 'bm-overlay-actions';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bm-back-btn';
      backBtn.textContent = '← 이전';
      backBtn.addEventListener('click', onBack);
      overlayCleanups.push(() => backBtn.removeEventListener('click', onBack));
      actionsEl.appendChild(backBtn);
      card.appendChild(actionsEl);
    }
  }

  /**
   * 경기 종료 결과 오버레이 내용을 구성해 표시합니다.
   */
  _renderMatchOverOverlay() {
    if (!this._overlayEl) {
      return;
    }
    if (this._overlayBtnCleanup) {
      this._overlayBtnCleanup();
      this._overlayBtnCleanup = null;
    }
    this._clearCallBadge();
    this._overlayEl.innerHTML = '';
    this._overlayEl.classList.remove('hidden');

    const isBlueWin = this._matchWinner === 'blue';
    const card = document.createElement('div');
    card.className = 'bm-overlay-card';

    const titleEl = document.createElement('h3');
    titleEl.className = 'bm-overlay-title';
    titleEl.textContent = isBlueWin ? '승리했습니다! 🎉' : '아쉬운 패배입니다';

    const playerPreset = this._getPlayerColorPreset();
    const partnerPreset = this._getPartnerColorPreset();
    const aiPreset = this._getAiColorPreset();
    const aiPartnerPreset = this._getAiPartnerColorPreset();
    const isDoubles = this._gameMode === 'doubles';
    const blueTeamLabel = isDoubles
      ? `${playerPreset.label}·${partnerPreset.label}`
      : playerPreset.label;
    const redTeamLabel = isDoubles
      ? `${aiPreset.label}·${aiPartnerPreset.label}`
      : aiPreset.label;
    const scoreEl = document.createElement('div');
    scoreEl.className = 'bm-overlay-score';
    scoreEl.textContent = `${blueTeamLabel} ${this._blueScore} : ${this._redScore} ${redTeamLabel}`;

    const summaryEl = document.createElement('p');
    summaryEl.className = 'bm-overlay-subtitle';
    summaryEl.textContent = `최장 랠리 ${this._maxRally}회 · 스매싱 성공 ${this._smashCount}회`;

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'bm-start-btn';
    retryBtn.textContent = '다시 하기';
    const onRetry = () => this._startMatch();
    retryBtn.addEventListener('click', onRetry);
    this._overlayBtnCleanup = () => retryBtn.removeEventListener('click', onRetry);

    card.appendChild(titleEl);
    card.appendChild(scoreEl);
    card.appendChild(summaryEl);
    if (this._matchHighlights.length > 0) {
      const replayGuideEl = document.createElement('p');
      replayGuideEl.className = 'bm-overlay-subtitle';
      replayGuideEl.textContent = 'Space: 경기 전체 하이라이트 다시 보기';
      card.appendChild(replayGuideEl);
    } else if (this._lastHighlight) {
      const replayGuideEl = document.createElement('p');
      replayGuideEl.className = 'bm-overlay-subtitle';
      replayGuideEl.textContent = 'Space: 마지막 랠리 하이라이트 보기';
      card.appendChild(replayGuideEl);
    }
    card.appendChild(retryBtn);
    this._overlayEl.appendChild(card);

    if (this._chargePanelEl) {
      this._chargePanelEl.classList.add('hidden');
    }
    this._updateAbilityHud();
  }

  /**
   * 새 경기를 시작하고 서브 대기 상태로 전환합니다.
   */
  _startMatch() {
    this._resetMatchState('SERVE_WAIT');
    this._lastServingSide = this._initialServeSide;
    this._pickRandomAiColors();
    this._applySelectedPlayerColors();
    this._keysPressed.clear();
    if (this._overlayEl) {
      this._overlayEl.classList.add('hidden');
    }
    if (this._chargePanelEl) {
      this._chargePanelEl.classList.remove('hidden');
    }
    this._prepareServe(this._initialServeSide);
    this._updateScoreboard();
    this._updateChargeHud();
    this._updateAbilityHud();
    const startMsg = this._initialServeSide === 'blue' ? '경기 시작! 내 서브' : '경기 시작! AI 서브';
    this._showCallBadge(startMsg, 'good', 1.25);
  }

  /**
   * 공식 배드민턴 단식 점수 홀짝 규칙에 따른 서브/리시브 좌우 코트 배치를 계산합니다.
   */
  _getServeLayout(side) {
    const serverScore = side === 'blue' ? this._blueScore : this._redScore;
    const isEven = serverScore % 2 === 0;
    // 블루의 오른쪽 코트는 +X, 레드의 오른쪽 코트는 -X
    const serverRightSign = side === 'blue' ? 1 : -1;
    const serveXSign = isEven ? serverRightSign : -serverRightSign;
    return {
      isEven,
      serveXSign,
      serverX: serveXSign * SERVE_COURT_OFFSET_X,
      receiverX: -serveXSign * SERVE_COURT_OFFSET_X,
      diagonalAimX: -serveXSign * SERVE_DIAGONAL_AIM_RATIO,
    };
  }

  /**
   * 현재 서브권을 가진 진영과 서브 담당(메인/파트너) 여부를 반환합니다.
   */
  _getCurrentServerInfo() {
    const isDoubles = this._gameMode === 'doubles';
    const isPartner = this._servingSide === 'blue'
      ? (isDoubles && this._blueServerIndex === 1)
      : (isDoubles && this._redServerIndex === 1);
    return {
      side: this._servingSide,
      isPartner,
    };
  }

  /**
   * 현재 비행 중인 서브 궤적 또는 착지 좌표가 정상 서비스 코트(IN) 안에 있는지 판정합니다.
   */
  _isServeTrajectoryIn(x, z, targetSideSign) {
    const courtHalfWidth = this._gameMode === 'doubles' ? COURT_DOUBLES_HALF_WIDTH : COURT_HALF_WIDTH;
    const inTargetSide = z * targetSideSign > 0;
    const inWidth = Math.abs(x) <= courtHalfWidth;
    const inShortLimit = Math.abs(z) >= SHORT_SERVICE_Z;
    const inLongLimit = Math.abs(z) <= COURT_HALF_LENGTH;
    const inDiagonalBox = x * this._serveExpectedXSign >= 0;
    return inTargetSide && inWidth && inShortLimit && inLongLimit && inDiagonalBox;
  }

  /**
   * 지정한 진영의 서브 대기 위치로 선수와 셔틀콕을 배치합니다.
   */
  _prepareServe(side) {
    this._phase = 'SERVE_WAIT';
    this._servingSide = side;
    this._serveReceiverKey = side === 'blue' ? 'red' : 'blue';
    this._activeTraj = null;
    this._trajElapsed = 0;
    this._trajNetHit = null;
    this._isServeFlight = false;
    this._inNetFall = false;
    this._netFallElapsed = 0;
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }
    this._rallyCount = 0;
    this._aiServeTimer = 0;
    this._clearChargeState();
    this._jumpTimer = 0;
    this._diveTimer = 0;
    this._diveElapsed = 0;
    this._diveDirX = 0;
    this._diveDirZ = 0;
    this._diveMoveDist = DIVE_DISTANCE;
    this._diveHitDone = false;

    this._blueAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._bluePartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };
    this._redPartnerAction = { state: 'idle', elapsed: 0, duration: 0, active: false };

    const layout = this._getServeLayout(side);
    const isDoubles = this._gameMode === 'doubles';
    const { isPartner } = this._getCurrentServerInfo();

    if (isDoubles) {
      const serverMain = side === 'blue' ? this._bluePlayer : this._redPlayer;
      const serverPartner = side === 'blue' ? this._bluePartner : this._redPartner;
      const recvMain = side === 'blue' ? this._redPlayer : this._bluePlayer;
      const recvPartner = side === 'blue' ? this._redPartner : this._bluePartner;

      const serverChar = isPartner ? serverPartner : serverMain;
      const partnerChar = isPartner ? serverMain : serverPartner;
      const serveZ = side === 'blue' ? BLUE_SERVE_Z : RED_SERVE_Z;
      const partnerServeZ = side === 'blue' ? DOUBLES_SERVE_PARTNER_Z : -DOUBLES_SERVE_PARTNER_Z;
      const recvZ = side === 'blue' ? RED_START_Z : BLUE_START_Z;
      const partnerRecvZ = side === 'blue' ? -DOUBLES_RECEIVE_PARTNER_Z : DOUBLES_RECEIVE_PARTNER_Z;

      if (serverChar) {
        serverChar.group.position.set(layout.serverX, 0, serveZ);
      }
      if (partnerChar) {
        partnerChar.group.position.set(-layout.serverX * DOUBLES_SERVE_PARTNER_X_SCALE, 0, partnerServeZ);
      }
      if (recvMain) {
        recvMain.group.position.set(layout.receiverX, 0, recvZ);
      }
      if (recvPartner) {
        recvPartner.group.position.set(-layout.receiverX * DOUBLES_SERVE_PARTNER_X_SCALE, 0, partnerRecvZ);
      }
      if (this._bluePlayer) {
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y;
      }
      if (this._bluePartner) {
        this._bluePartner.group.rotation.y = BLUE_FACING_Y;
      }
    } else {
      const blueX = side === 'blue' ? layout.serverX : layout.receiverX;
      const redX = side === 'red' ? layout.serverX : layout.receiverX;

      if (this._bluePlayer) {
        this._bluePlayer.group.position.set(blueX, 0, side === 'blue' ? BLUE_SERVE_Z : BLUE_START_Z);
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y;
      }
      if (this._redPlayer) {
        this._redPlayer.group.position.set(redX, 0, side === 'red' ? RED_SERVE_Z : RED_START_Z);
      }
    }
    if (this._targetRing) {
      this._targetRing.visible = false;
    }

    if (this._currentPresetId === 'play') {
      if (side === 'blue' && !isPartner) {
        this._transitionToServeCamera();
      } else {
        this._serveCamFollow = false;
        this._transitionToPreset(CAMERA_PRESETS[0], RALLY_CAM_TRANSITION_DURATION);
      }
    }

    this._syncServeShuttlePos();
    this._updateScoreboard();
    this._updateChargeHud();
    this._updateAbilityHud();
  }

  /**
   * Three.js 씬, 카메라, 렌더러, 오빗 컨트롤을 초기화합니다.
   */
  _initThree() {
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (error) {
      console.error('WebGL 렌더러 초기화 실패:', error);
      return false;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      return false;
    }

    const width = this._viewport.clientWidth || FALLBACK_VIEWPORT_WIDTH;
    const height = this._viewport.clientHeight || FALLBACK_VIEWPORT_HEIGHT;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_BG_COLOR);
    scene.fog = new THREE.Fog(SCENE_FOG_COLOR, SCENE_FOG_NEAR, SCENE_FOG_FAR);

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, CAMERA_NEAR, CAMERA_FAR);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = CONTROLS_DAMPING_FACTOR;
    controls.minDistance = CONTROLS_MIN_DISTANCE;
    controls.maxDistance = CONTROLS_MAX_DISTANCE;
    controls.maxPolarAngle = CONTROLS_MAX_POLAR_ANGLE;
    // 카메라 컨트롤은 우클릭 드래그 회전 및 휠 줌을 사용합니다.
    controls.mouseButtons = {
      LEFT: null,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };

    this._viewport.appendChild(renderer.domElement);

    this._renderer = renderer;
    this._scene = scene;
    this._camera = camera;
    this._controls = controls;
    return true;
  }

  /**
   * 실내 경기장 입체감을 살리는 반구광·주 그림자 광원·보조 필 라이트를 배치합니다.
   */
  _buildLights() {
    const hemiLight = new THREE.HemisphereLight(HEMI_SKY_COLOR, HEMI_GROUND_COLOR, HEMI_INTENSITY);
    this._scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(KEY_LIGHT_COLOR, KEY_LIGHT_INTENSITY);
    keyLight.position.set(KEY_LIGHT_POS[0], KEY_LIGHT_POS[1], KEY_LIGHT_POS[2]);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    keyLight.shadow.camera.left = SHADOW_CAM_LEFT;
    keyLight.shadow.camera.right = SHADOW_CAM_RIGHT;
    keyLight.shadow.camera.top = SHADOW_CAM_TOP;
    keyLight.shadow.camera.bottom = SHADOW_CAM_BOTTOM;
    keyLight.shadow.camera.near = SHADOW_CAM_NEAR;
    keyLight.shadow.camera.far = SHADOW_CAM_FAR;
    keyLight.shadow.bias = SHADOW_BIAS;
    keyLight.shadow.normalBias = SHADOW_NORMAL_BIAS;
    this._scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(FILL_LIGHT_COLOR, FILL_LIGHT_INTENSITY);
    fillLight.position.set(FILL_LIGHT_POS[0], FILL_LIGHT_POS[1], FILL_LIGHT_POS[2]);
    this._scene.add(fillLight);

    this._hemiLight = hemiLight;
    this._keyLight = keyLight;
    this._fillLight = fillLight;
    this._applyCourtTimePreset();
  }

  /**
   * 선택된 코트 시간대 프리셋에 맞게 씬 배경, 안개, 노출, 3점 조명을 즉시 갱신합니다.
   */
  _applyCourtTimePreset() {
    const preset = COURT_TIME_PRESETS[this._selectedCourtTime] || COURT_TIME_PRESETS.night;
    if (this._scene) {
      if (this._scene.background) {
        this._scene.background.setHex(preset.bgColor);
      }
      if (this._scene.fog) {
        this._scene.fog.color.setHex(preset.fogColor);
      }
    }
    if (this._renderer) {
      this._renderer.toneMappingExposure = preset.exposure;
    }
    if (this._hemiLight) {
      this._hemiLight.color.setHex(preset.hemiSky);
      this._hemiLight.groundColor.setHex(preset.hemiGround);
      this._hemiLight.intensity = preset.hemiIntensity;
    }
    if (this._keyLight) {
      this._keyLight.color.setHex(preset.keyColor);
      this._keyLight.intensity = preset.keyIntensity;
      this._keyLight.position.set(preset.keyPos[0], preset.keyPos[1], preset.keyPos[2]);
    }
    if (this._fillLight) {
      this._fillLight.color.setHex(preset.fillColor);
      this._fillLight.intensity = preset.fillIntensity;
    }
  }

  /**
   * 경기장, 양 팀 캐릭터, 셔틀콕, 착지/타격 시각 보조 링을 씬에 배치합니다.
   */
  _buildWorld() {
    const court = createCourtModel();
    this._scene.add(court.group);

    const isDoubles = this._gameMode === 'doubles';
    const playerPreset = this._getPlayerColorPreset();
    const partnerPreset = this._getPartnerColorPreset();
    const aiPreset = this._getAiColorPreset();
    const aiPartnerPreset = this._getAiPartnerColorPreset();

    this._bluePlayer = createCharacterModel({
      jerseyColor: playerPreset.jerseyColor,
      accentColor: playerPreset.accentColor,
      skinColor: BLUE_PLAYER_OPTIONS.skinColor,
      hairColor: playerPreset.hairColor,
      facingZ: -1,
      handedness: this._selectedHandedness,
    });
    this._bluePlayer.group.position.set(0, 0, BLUE_START_Z);
    this._scene.add(this._bluePlayer.group);

    this._bluePartner = createCharacterModel({
      jerseyColor: partnerPreset.jerseyColor,
      accentColor: partnerPreset.accentColor,
      skinColor: BLUE_PLAYER_OPTIONS.skinColor,
      hairColor: partnerPreset.hairColor,
      facingZ: -1,
      handedness: 'right',
    });
    this._bluePartner.group.position.set(-DOUBLES_COVER_X, 0, DOUBLES_BLUE_COVER_Z);
    this._bluePartner.group.visible = isDoubles;
    this._scene.add(this._bluePartner.group);

    this._redPlayer = createCharacterModel({
      jerseyColor: aiPreset.jerseyColor,
      accentColor: aiPreset.accentColor,
      skinColor: RED_PLAYER_OPTIONS.skinColor,
      hairColor: aiPreset.hairColor,
      facingZ: 1,
    });
    this._redPlayer.group.position.set(0, 0, RED_START_Z);
    this._scene.add(this._redPlayer.group);

    this._redPartner = createCharacterModel({
      jerseyColor: aiPartnerPreset.jerseyColor,
      accentColor: aiPartnerPreset.accentColor,
      skinColor: RED_PLAYER_OPTIONS.skinColor,
      hairColor: aiPartnerPreset.hairColor,
      facingZ: 1,
    });
    this._redPartner.group.position.set(DOUBLES_COVER_X, 0, DOUBLES_RED_COVER_Z);
    this._redPartner.group.visible = isDoubles;
    this._scene.add(this._redPartner.group);

    this._shuttlecock = createShuttlecockModel(SHUTTLECOCK_SCALE);
    this._shuttlecock.group.position.set(0, SHUTTLECOCK_MENU_Y, 0);
    this._shuttlecock.group.rotation.z = SHUTTLECOCK_TILT_BASE;
    this._scene.add(this._shuttlecock.group);

    // 날아오는 공의 예상 착지 지점을 알려주는 반투명 링
    const targetRingGeo = new THREE.RingGeometry(TARGET_RING_INNER, TARGET_RING_OUTER, 32);
    const targetRingMat = new THREE.MeshBasicMaterial({
      color: TARGET_RING_COLOR,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this._targetRing = new THREE.Mesh(targetRingGeo, targetRingMat);
    this._targetRing.rotation.x = -Math.PI * 0.5;
    this._targetRing.position.set(0, TARGET_RING_Y, 0);
    this._targetRing.visible = false;
    this._scene.add(this._targetRing);

    // 블루 플레이어 발밑 타격 가능 피드백 링
    const playerRingGeo = new THREE.RingGeometry(PLAYER_RING_INNER, PLAYER_RING_OUTER, 32);
    const playerRingMat = new THREE.MeshBasicMaterial({
      color: PLAYER_RING_IDLE_COLOR,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    this._playerRing = new THREE.Mesh(playerRingGeo, playerRingMat);
    this._playerRing.rotation.x = -Math.PI * 0.5;
    this._playerRing.position.set(0, PLAYER_RING_Y, BLUE_START_Z);
    this._scene.add(this._playerRing);

    this._initShuttleParticles();
  }

  /**
   * 셔틀콕 비행 궤적 뒤를 따르는 불꽃 파티클 풀과 리본 트레일 줄 메쉬를 생성합니다.
   */
  _initShuttleParticles() {
    this._particles = [];
    this._particleCursor = 0;
    this._particleSpawnTimer = 0;
    const sharedGeo = new THREE.SphereGeometry(1, 8, 6);
    for (let i = 0; i < PARTICLE_POOL_SIZE; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sharedGeo, mat);
      mesh.visible = false;
      this._scene.add(mesh);
      this._particles.push({
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.3,
        startSize: 0.1,
        grow: 1,
        startOpacity: 0.8,
        colorA: 0xffffff,
        colorB: 0xffffff,
        vx: 0,
        vy: 0,
        vz: 0,
      });
    }

    // 기술별 진한 줄(리본 트레일) 메쉬 초기화
    this._trailPoints = [];
    this._trailShot = null;
    this._trailFade = 0;
    this._trailPositions = new Float32Array(TRAIL_MAX_POINTS * 2 * 3);
    const posAttr = new THREE.BufferAttribute(this._trailPositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', posAttr);
    const indices = [];
    for (let i = 0; i < TRAIL_MAX_POINTS - 1; i += 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    trailGeo.setIndex(indices);
    trailGeo.setDrawRange(0, 0);

    this._trailMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    this._trailMesh = new THREE.Mesh(trailGeo, this._trailMat);
    this._trailMesh.visible = false;
    this._trailMesh.frustumCulled = false;
    this._trailMesh.renderOrder = 5;
    this._scene.add(this._trailMesh);
  }

  /**
   * 현재 모든 활성 파티클과 리본 줄을 즉시 숨깁니다.
   */
  _clearShuttleParticles() {
    this._particleSpawnTimer = 0;
    this._trailPoints = [];
    this._trailShot = null;
    this._trailFade = 0;
    if (this._trailMesh) {
      this._trailMesh.visible = false;
    }
    for (let i = 0; i < this._particles.length; i += 1) {
      const p = this._particles[i];
      p.active = false;
      p.mesh.visible = false;
    }
  }

  /**
   * 셔틀콕 위치에서 지정된 기술 스타일의 불꽃 또는 연기 파티클을 하나 생성합니다.
   */
  _spawnShuttleParticle(shot, pos, dir) {
    if (!this._particles.length) {
      return;
    }
    const style = SHOT_PARTICLE_STYLES[shot];
    if (!style) {
      return;
    }
    const slot = this._particles[this._particleCursor];
    this._particleCursor = (this._particleCursor + 1) % this._particles.length;

    const jitterX = (Math.random() - 0.5) * style.spread;
    const jitterY = (Math.random() - 0.5) * style.spread;
    const jitterZ = (Math.random() - 0.5) * style.spread;
    slot.mesh.position.set(pos.x + jitterX, pos.y + jitterY, pos.z + jitterZ);

    const trailScale = style.speed;
    slot.vx = -dir.x * trailScale + (Math.random() - 0.5) * 0.25;
    slot.vy = -dir.y * trailScale + (style.isFire ? 0.18 : 0.28) + (Math.random() - 0.5) * 0.18;
    slot.vz = -dir.z * trailScale + (Math.random() - 0.5) * 0.25;

    slot.active = true;
    slot.age = 0;
    slot.life = style.life * (0.85 + Math.random() * 0.3);
    slot.startSize = style.size * (0.85 + Math.random() * 0.3);
    slot.grow = style.grow;
    slot.startOpacity = style.opacity;
    slot.colorA = style.colorA;
    slot.colorB = style.colorB;
    slot.mat.blending = style.isFire ? THREE.AdditiveBlending : THREE.NormalBlending;
    slot.mat.color.setHex(style.colorA);
    slot.mat.opacity = style.opacity;
    slot.mesh.scale.setScalar(slot.startSize);
    slot.mesh.visible = true;
  }

  /**
   * 셔틀콕 비행 중 리본 줄(트레일)과 불꽃 파티클을 갱신합니다.
   */
  _updateShuttleParticles(dt, activeShot, shuttlePos, dir) {
    const style = activeShot ? SHOT_PARTICLE_STYLES[activeShot] : null;
    if (style && shuttlePos) {
      if (this._trailShot !== activeShot) {
        this._trailPoints = [];
        this._trailShot = activeShot;
      }
      this._trailFade = 1;
      const pts = this._trailPoints;
      const last = pts.length > 0 ? pts[pts.length - 1] : null;
      const distSq = last
        ? (shuttlePos.x - last.x) ** 2 + (shuttlePos.y - last.y) ** 2 + (shuttlePos.z - last.z) ** 2
        : Infinity;
      if (distSq > 4) {
        // 셔틀콕이 서브 위치 등으로 순간이동했을 때는 이전 줄을 비웁니다.
        pts.length = 0;
      }
      if (!last || distSq >= TRAIL_MIN_STEP_SQ) {
        pts.push({ x: shuttlePos.x, y: shuttlePos.y, z: shuttlePos.z });
        if (pts.length > TRAIL_MAX_POINTS) {
          pts.shift();
        }
      }

      if (style.isFire && dir) {
        this._particleSpawnTimer += dt;
        if (this._particleSpawnTimer >= style.interval) {
          this._particleSpawnTimer %= style.interval;
          this._spawnShuttleParticle(activeShot, shuttlePos, dir);
        }
      } else {
        this._particleSpawnTimer = 0;
      }
    } else {
      this._particleSpawnTimer = 0;
      this._trailFade = Math.max(0, this._trailFade - dt * TRAIL_FADE_SPEED);
      if (this._trailFade <= 0) {
        this._trailPoints = [];
        this._trailShot = null;
      }
    }

    // 리본 줄 정점 버퍼 갱신
    if (this._trailMesh && this._trailMat && this._trailPositions) {
      const pts = this._trailPoints;
      const count = pts.length;
      const activeStyle = this._trailShot ? SHOT_PARTICLE_STYLES[this._trailShot] : null;
      if (count >= 2 && activeStyle && this._trailFade > 0.01 && this._camera) {
        const arr = this._trailPositions;
        const camPos = this._camera.position;
        const maxWidth = activeStyle.trailWidth;
        for (let i = 0; i < count; i += 1) {
          const curr = pts[i];
          const prev = i > 0 ? pts[i - 1] : curr;
          const next = i < count - 1 ? pts[i + 1] : curr;
          this._tmpTrailTan.set(next.x - prev.x, next.y - prev.y, next.z - prev.z);
          if (this._tmpTrailTan.lengthSq() < 1e-8) {
            this._tmpTrailTan.set(0, 0, -1);
          } else {
            this._tmpTrailTan.normalize();
          }
          this._tmpTrailView.set(camPos.x - curr.x, camPos.y - curr.y, camPos.z - curr.z).normalize();
          this._tmpTrailSide.crossVectors(this._tmpTrailTan, this._tmpTrailView);
          if (this._tmpTrailSide.lengthSq() < 1e-8) {
            this._tmpTrailSide.set(1, 0, 0);
          } else {
            this._tmpTrailSide.normalize();
          }
          const t = i / (count - 1);
          const halfW = maxWidth * (0.12 + 0.88 * t) * 0.5;
          const base = i * 6;
          arr[base] = curr.x + this._tmpTrailSide.x * halfW;
          arr[base + 1] = curr.y + this._tmpTrailSide.y * halfW;
          arr[base + 2] = curr.z + this._tmpTrailSide.z * halfW;
          arr[base + 3] = curr.x - this._tmpTrailSide.x * halfW;
          arr[base + 4] = curr.y - this._tmpTrailSide.y * halfW;
          arr[base + 5] = curr.z - this._tmpTrailSide.z * halfW;
        }
        const geo = this._trailMesh.geometry;
        geo.attributes.position.needsUpdate = true;
        geo.setDrawRange(0, (count - 1) * 6);
        this._trailMat.color.setHex(activeStyle.trailColor);
        this._trailMat.opacity = activeStyle.trailOpacity * this._trailFade;
        const nextBlend = activeStyle.isFire ? THREE.AdditiveBlending : THREE.NormalBlending;
        if (this._trailMat.blending !== nextBlend) {
          this._trailMat.blending = nextBlend;
          this._trailMat.needsUpdate = true;
        }
        this._trailMesh.visible = true;
      } else {
        this._trailMesh.visible = false;
      }
    }

    for (let i = 0; i < this._particles.length; i += 1) {
      const p = this._particles[i];
      if (!p.active) {
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const t = p.age / p.life;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(p.startSize * lerp(1, p.grow, t));
      this._tmpColorA.setHex(p.colorA);
      this._tmpColorB.setHex(p.colorB);
      p.mat.color.copy(this._tmpColorA).lerp(this._tmpColorB, t);
      p.mat.opacity = p.startOpacity * (1 - t) * (1 - t);
    }
  }

  /**
   * 키보드·카메라 컨트롤·컨텍스트 손실 이벤트를 바인딩합니다.
   */
  _bindEvents() {
    this._onControlsStart = () => {
      this._cameraTransition = null;
      this._serveCamFollow = false;
    };
    this._controls.addEventListener('start', this._onControlsStart);

    const canvas = this._renderer.domElement;
    this._onContextLost = (event) => {
      event.preventDefault();
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      this._showContextLostOverlay();
    };
    this._onContextRestored = () => {
      if (!this._mounted) {
        return;
      }
      this._hideContextLostOverlay();
      if (this._rafId === null) {
        this._lastTimestamp = performance.now();
        this._rafId = requestAnimationFrame((now) => this._animate(now));
      }
    };
    canvas.addEventListener('webglcontextlost', this._onContextLost);
    canvas.addEventListener('webglcontextrestored', this._onContextRestored);

    this._onKeyDown = (event) => {
      if (!this._mounted || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const targetTag = event.target ? event.target.tagName : '';
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }
      if (event.code === 'Space' || event.key === ' ') {
        if (this._phase === 'HIGHLIGHT') {
          event.preventDefault();
          if (!event.repeat) {
            this._stopHighlight();
          }
          return;
        }
        if (
          (this._lastHighlight || (this._phase === 'MATCH_OVER' && this._matchHighlights.length > 0))
          && (this._phase === 'POINT_PAUSE' || this._phase === 'SERVE_WAIT' || this._phase === 'MATCH_OVER')
        ) {
          event.preventDefault();
          if (!event.repeat) {
            if (this._phase === 'MATCH_OVER' && this._matchHighlights.length > 0) {
              this._startMatchHighlight();
            } else {
              this._startHighlight();
            }
          }
          return;
        }
      }
      if (event.code === 'Escape' || event.key === 'Escape') {
        if (this._phase === 'HIGHLIGHT') {
          event.preventDefault();
          if (!event.repeat) {
            this._stopHighlight();
          }
          return;
        }
      }
      if (this._phase === 'HIGHLIGHT') {
        return;
      }
      const moveKey = resolveMoveKey(event);
      if (moveKey) {
        event.preventDefault();
        this._keysPressed.add(moveKey);
        return;
      }
      const actionKey = resolveActionKey(event);
      if (!actionKey) {
        return;
      }
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      this._handleActionKeyDown(actionKey);
    };

    this._onKeyUp = (event) => {
      const moveKey = resolveMoveKey(event);
      if (moveKey) {
        this._keysPressed.delete(moveKey);
        return;
      }
      const actionKey = resolveActionKey(event);
      if (actionKey && this._isCharging && actionKey === this._chargingKey && this._chargingKey !== ';') {
        event.preventDefault();
        this._releaseCharge();
      }
    };

    this._onWindowBlur = () => {
      this._keysPressed.clear();
      this._clearChargeState();
      this._updateChargeHud();
    };

    this._onVisibilityChange = () => {
      if (document.hidden) {
        this._keysPressed.clear();
        this._clearChargeState();
        this._updateChargeHud();
      }
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onWindowBlur);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  /**
   * 뷰포트 크기 변화에 맞춰 카메라와 렌더러 해상도를 갱신합니다.
   */
  _observeResize() {
    if (typeof ResizeObserver !== 'function' || !this._viewport) {
      return;
    }
    this._resizeObserver = new ResizeObserver(() => {
      this._handleResize();
    });
    this._resizeObserver.observe(this._viewport);
  }

  /**
   * 현재 뷰포트 크기를 읽어 렌더러와 투영 행렬을 업데이트합니다.
   */
  _handleResize() {
    if (!this._viewport || !this._renderer || !this._camera) {
      return;
    }
    const width = this._viewport.clientWidth;
    const height = this._viewport.clientHeight;
    if (width <= 0 || height <= 0) {
      return;
    }
    this._camera.aspect = width / height;
    this._camera.updateProjectionMatrix();
    this._renderer.setSize(width, height, false);
  }

  /**
   * 지정한 프리셋 좌표로 카메라와 타깃을 즉시 이동시킵니다.
   */
  _applyPresetImmediate(preset) {
    this._camera.position.set(preset.position[0], preset.position[1], preset.position[2]);
    this._controls.target.set(preset.target[0], preset.target[1], preset.target[2]);
    this._controls.update();
  }

  /**
   * 카메라 프리셋 버튼을 선택해 부드러운 시점 전환을 시작합니다.
   */
  _selectCameraPreset(presetId) {
    if (this._phase === 'HIGHLIGHT') {
      return;
    }
    const preset = CAMERA_PRESETS.find((item) => item.id === presetId);
    if (!preset || !this._camera || !this._controls) {
      return;
    }
    this._currentPresetId = presetId;
    this._serveCamFollow = false;
    this._camButtons.forEach((btn) => {
      const active = btn.dataset.preset === presetId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this._transitionToPreset(preset, CAMERA_TRANSITION_DURATION);
  }

  /**
   * 지정한 프리셋 좌표로 카메라 전환 보간을 시작합니다.
   */
  _transitionToPreset(preset, duration = CAMERA_TRANSITION_DURATION) {
    if (!preset || !this._camera || !this._controls) {
      return;
    }
    this._cameraTransition = {
      elapsed: 0,
      duration,
      fromPos: this._camera.position.clone(),
      toPos: new THREE.Vector3(preset.position[0], preset.position[1], preset.position[2]),
      fromTarget: this._controls.target.clone(),
      toTarget: new THREE.Vector3(preset.target[0], preset.target[1], preset.target[2]),
      followServeBlue: false,
    };
  }

  /**
   * 블루 서브 대기 상태의 왼쪽 뒤 어깨 너머 3인칭 시점으로 부드럽게 전환합니다.
   */
  _transitionToServeCamera() {
    if (!this._camera || !this._controls || !this._bluePlayer) {
      return;
    }
    const bp = this._bluePlayer.group.position;
    this._serveCamFollow = true;
    this._cameraTransition = {
      elapsed: 0,
      duration: SERVE_CAM_TRANSITION_DURATION,
      fromPos: this._camera.position.clone(),
      toPos: new THREE.Vector3(
        bp.x + SERVE_CAM_OFFSET_X,
        SERVE_CAM_Y,
        bp.z + SERVE_CAM_OFFSET_Z,
      ),
      fromTarget: this._controls.target.clone(),
      toTarget: this._serveCamTargetVec.clone(),
      followServeBlue: true,
    };
  }

  /**
   * 현재 이동 입력 벡터(moveX, moveZ)를 반환합니다.
   */
  _getMoveInput() {
    const left = MOVE_KEYS_LEFT.some((key) => this._keysPressed.has(key));
    const right = MOVE_KEYS_RIGHT.some((key) => this._keysPressed.has(key));
    const up = MOVE_KEYS_UP.some((key) => this._keysPressed.has(key));
    const down = MOVE_KEYS_DOWN.some((key) => this._keysPressed.has(key));
    return {
      moveX: (right ? 1 : 0) - (left ? 1 : 0),
      moveZ: (down ? 1 : 0) - (up ? 1 : 0),
    };
  }

  /**
   * 확정된 키 바인딩에 따라 서브/랠리 차지, 점프, 점프스매시, 다이빙 입력을 분기합니다.
   */
  _handleActionKeyDown(actionKey) {
    // 0) F 입력 시 플레이어 특수능력 발동 시도 (파랑은 서브 대기 중 발동 가능)
    if (actionKey === 'f') {
      this._triggerPlayerAbility();
      return;
    }

    // 1) 블루 서브 대기 상태: 내 서브 차례일 때만 J(숏서브), K(롱서브) 즉시 서브 시작
    if (this._phase === 'SERVE_WAIT' && this._servingSide === 'blue') {
      if (this._gameMode === 'doubles' && this._blueServerIndex === 1) {
        return;
      }
      const serveShot = SERVE_KEY_TO_SHOT[actionKey];
      if (!serveShot) {
        return;
      }
      this._executeQuickServe(serveShot);
      return;
    }

    if (this._phase !== 'RALLY' || this._inNetFall) {
      return;
    }

    // 2) 공중 점프 중 J(스매싱), K(드롭), L(하이클리어) 입력 시 차지 없이 즉시 발동
    if (
      (actionKey === 'j' || actionKey === 'k' || actionKey === 'l')
      && this._jumpTimer > 0
      && !this._blueAction.active
    ) {
      let jumpShot = 'highClear';
      if (actionKey === 'j') {
        jumpShot = 'jumpSmash';
      } else if (actionKey === 'k') {
        jumpShot = 'drop';
      }
      this._triggerJumpShot(jumpShot);
      return;
    }

    // 3) 세미콜론(;) 입력 시 즉시 공중 점프 시작
    if (actionKey === ';') {
      this._startJump();
      return;
    }

    // 4) Q(또는 E) 입력 시 현재 이동 방향(WASD)으로만 즉시 다이빙 실행
    if (actionKey === 'q' || actionKey === 'e') {
      this._startDive();
      return;
    }

    // 5) 랠리 차지 기술 키(J, K, L, H) 차지 시작
    const rallyShot = RALLY_KEY_TO_SHOT[actionKey];
    if (!rallyShot || this._isCharging || this._jumpTimer > 0 || this._diveTimer > 0) {
      return;
    }
    this._beginCharge(actionKey, rallyShot);
  }

  /**
   * 지정한 키와 의도 기술로 차지 게이지 입력을 시작합니다.
   */
  _beginCharge(actionKey, intendedShot) {
    if (this._phase !== 'SERVE_WAIT' && this._phase !== 'RALLY') {
      return;
    }
    if (
      this._phase === 'SERVE_WAIT'
      && (this._servingSide !== 'blue' || (this._gameMode === 'doubles' && this._blueServerIndex === 1))
    ) {
      return;
    }
    this._isCharging = true;
    this._chargingKey = actionKey;
    this._intendedShot = intendedShot;
    this._chargeRatio = 0;
    this._aimDirX = Math.sign(this._getMoveInput().moveX);
    this._updateChargeHud();
  }

  /**
   * 공중 점프 상태를 시작하며 자동으로 점프 차지 상태로 전환합니다.
   */
  _startJump() {
    if (this._isCharging || this._jumpTimer > 0 || this._diveTimer > 0) {
      return;
    }
    const stats = this._getPlayerColorPreset().stats;
    const jumpDuration = JUMP_DURATION * (stats.jumpHeightScale > 1 ? 1.25 : 1);
    this._jumpTimer = jumpDuration;
    this._jumpDuration = jumpDuration;
    this._isCharging = true;
    this._chargingKey = ';';
    this._intendedShot = 'jumpSmash';
    this._chargeRatio = 0;
    this._aimDirX = Math.sign(this._getMoveInput().moveX);
    if (this._blueAction.active && this._blueAction.state !== 'dive' && this._blueAction.state !== 'jumpSmash') {
      this._blueAction.active = false;
    }
    this._updateChargeHud();
  }

  /**
   * 블루 서브 대기 중 J/K 키를 한 번 누르면 즉시 서브를 시작합니다.
   */
  _executeQuickServe(serveShot) {
    if (
      !this._bluePlayer
      || this._phase !== 'SERVE_WAIT'
      || this._servingSide !== 'blue'
      || (this._gameMode === 'doubles' && this._blueServerIndex === 1)
    ) {
      return;
    }
    this._clearChargeState();
    this._syncServeShuttlePos();
    const moveAimX = Math.sign(this._getMoveInput().moveX);
    const aimDirX = moveAimX !== 0 ? moveAimX : this._getServeLayout('blue').diagonalAimX;
    this._phase = 'RALLY';
    this._launchShot('blue', serveShot, this._shuttlePos, -1, aimDirX);
    this._beginRallyRecording();
    this._showCallBadge(SHOT_LABELS[serveShot] || '서브!', 'good', CALL_BADGE_DURATION);
    if (this._currentPresetId === 'play') {
      this._serveCamFollow = false;
      this._transitionToPreset(CAMERA_PRESETS[0], RALLY_CAM_TRANSITION_DURATION);
    }
    this._updateChargeHud();
  }

  /**
   * 공중 점프 중 J(점프스매싱) 또는 K(드롭) 입력 시 차지 없이 즉시 발동합니다.
   */
  _triggerJumpShot(shot) {
    if (!this._bluePlayer || this._phase !== 'RALLY' || this._inNetFall) {
      return;
    }
    const jumpY = this._bluePlayer.joints.root.position.y;
    const moveDirX = Math.sign(this._getMoveInput().moveX);
    const aimDirX = moveDirX !== 0 ? moveDirX : this._aimDirX;
    const contact = this._checkBlueRacketContact(shot, jumpY);
    // jumpSmash는 자체 도약 애니메이션을 쓰므로 점프 타이머를 끄고,
    // drop·highClear는 공중 높이를 유지한 채 스윙하고 자연스럽게 착지합니다.
    if (shot === 'jumpSmash') {
      this._jumpTimer = 0;
    }
    this._clearChargeState();

    if (!contact.hit) {
      this._triggerCharacterAction('blue', shot);
      this._showCallBadge(contact.reason, 'warn', 0.85);
      this._updateChargeHud();
      return;
    }

    if ((this._specialAttackType === 'red' || this._specialAttackType === 'orange') && contact.timingError > 0.34) {
      this._triggerCharacterAction('blue', shot);
      this._showCallBadge('타이밍 놓침! (특수 강타)', 'bad', 0.9);
      this._updateChargeHud();
      return;
    }

    this._launchShot('blue', shot, this._shuttlePos, -1, aimDirX);
    if (
      this._selectedPlayerColorId === 'yellow'
      && this._abilityState.active
      && this._abilityState.remainingTurns > 0
    ) {
      this._abilityState.remainingTurns -= 1;
      if (this._abilityState.remainingTurns <= 0) {
        this._abilityState.active = false;
      }
      this._updateAbilityHud();
    }
    this._rallyCount += 1;
    if (this._rallyCount > this._maxRally) {
      this._maxRally = this._rallyCount;
    }
    if (shot === 'jumpSmash') {
      this._smashCount += 1;
    }
    this._showCallBadge(SHOT_LABELS[shot], 'good', CALL_BADGE_DURATION);
    this._updateChargeHud();
  }

  /**
   * Q/E 다이빙 실행: 공이 날아오는 중이면 낙구지점을 향해 슬라이딩하고, WASD는 최소한의 방향만 보정합니다.
   */
  _startDive() {
    if (this._isCharging || this._diveTimer > 0 || this._jumpTimer > 0 || !this._bluePlayer) {
      return;
    }
    const { moveX, moveZ } = this._getMoveInput();
    const moveLen = Math.hypot(moveX, moveZ);
    const hasTarget = Boolean(this._activeTraj && !this._trajNetHit && this._trajLastHitter === 'red');

    if (hasTarget) {
      const bp = this._bluePlayer.group.position;
      const toX = this._activeTraj.targetX - bp.x;
      const toZ = this._activeTraj.targetZ - bp.z;
      const distToTarget = Math.hypot(toX, toZ);
      let dirX = distToTarget > 0.05 ? toX / distToTarget : 0;
      let dirZ = distToTarget > 0.05 ? toZ / distToTarget : -1;

      if (moveLen > 0) {
        // WASD 키는 최소한의 방향 보정(18%)만 반영하고 기본 주축은 낙구지점을 향합니다.
        const blendX = dirX + (moveX / moveLen) * 0.22;
        const blendZ = dirZ + (moveZ / moveLen) * 0.22;
        const blendLen = Math.hypot(blendX, blendZ) || 1;
        dirX = blendX / blendLen;
        dirZ = blendZ / blendLen;
      }
      this._diveDirX = dirX;
      this._diveDirZ = dirZ;
      const isGreenAutoDive = this._selectedPlayerColorId === 'green'
        && this._abilityState.active
        && this._abilityState.remainingTurns > 0;
      this._diveMoveDist = isGreenAutoDive
        ? Math.max(0.45, distToTarget + 0.1)
        : Math.min(DIVE_DISTANCE, Math.max(0.45, distToTarget + 0.1));
    } else {
      if (moveLen === 0) {
        return;
      }
      this._diveDirX = moveX / moveLen;
      this._diveDirZ = moveZ / moveLen;
      this._diveMoveDist = DIVE_DISTANCE;
    }

    const stats = this._getPlayerColorPreset().stats;
    const diveDuration = DIVE_DURATION * stats.diveRecoveryScale;
    this._diveTimer = diveDuration;
    this._diveElapsed = 0;
    this._diveHitDone = false;

    const action = this._blueAction;
    action.state = 'dive';
    action.elapsed = DIVE_ANIM_START_PROGRESS * (ANIM_DURATIONS.dive || 1.65);
    action.duration = ANIM_DURATIONS.dive || 1.65;
    action.active = true;

    this._tryDiveHit();
    this._updateChargeHud();
  }

  /**
   * 다이빙 중 블루 플레이어가 낙하지점 원 안에 들어가고 실제 공도 닿을 타이밍/높이일 때만 다이빙 타격을 발동합니다.
   */
  _tryDiveHit() {
    if (
      this._diveTimer <= 0
      || this._diveElapsed > DIVE_LUNGE_DURATION + 0.16
      || this._diveHitDone
      || !this._bluePlayer
      || !this._activeTraj
      || this._trajNetHit
      || this._phase !== 'RALLY'
      || this._inNetFall
      || this._trajLastHitter !== 'red'
      || this._specialAttackType === 'red'
      || this._specialAttackType === 'orange'
    ) {
      return;
    }

    const bp = this._bluePlayer.group.position;
    const isGreenAutoDive = this._selectedPlayerColorId === 'green'
      && this._abilityState.active
      && this._abilityState.remainingTurns > 0;
    if (isGreenAutoDive) {
      if (this._shuttlePos.z < -0.05) {
        return;
      }
      bp.x = clamp(this._shuttlePos.x, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
      bp.z = clamp(this._shuttlePos.z, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ);
    } else {
      const distToLanding = Math.hypot(bp.x - this._activeTraj.targetX, bp.z - this._activeTraj.targetZ);
      const distToShuttle = Math.hypot(this._shuttlePos.x - bp.x, this._shuttlePos.z - bp.z);
      if (
        distToLanding > DIVE_RING_HIT_RADIUS
        || this._shuttlePos.z < -0.05
        || this._shuttlePos.z > bp.z + PAST_BALL_TOLERANCE_Z
        || this._shuttlePos.y > DIVE_SHUTTLE_MAX_Y
        || distToShuttle > DIVE_SHUTTLE_MAX_DIST
      ) {
        return;
      }
    }

    this._diveHitDone = true;
    // 공을 순간이동시키지 않고 실제 현재 셔틀콕 위치에서 그대로 걷어 올립니다.
    this._launchShot('blue', 'dive', this._shuttlePos, -1, 0);
    if (isGreenAutoDive) {
      this._abilityState.remainingTurns = Math.max(0, this._abilityState.remainingTurns - 1);
      if (this._abilityState.remainingTurns <= 0) {
        this._abilityState.active = false;
      }
      this._updateAbilityHud();
    }
    this._rallyCount += 1;
    if (this._rallyCount > this._maxRally) {
      this._maxRally = this._rallyCount;
    }
    this._showCallBadge(SHOT_LABELS.dive, 'good', CALL_BADGE_DURATION);
  }

  /**
   * 차지를 해제하고 서브 또는 랠리 타격을 판정합니다.
   */
  _releaseCharge() {
    if (!this._isCharging) {
      return;
    }
    const chargeRatio = this._chargeRatio;
    const intendedShot = this._intendedShot;
    const moveDirX = Math.sign(this._getMoveInput().moveX);
    const aimDirX = moveDirX !== 0 ? moveDirX : this._aimDirX;
    this._clearChargeState();
    this._updateChargeHud();

    if (!this._bluePlayer) {
      return;
    }
    const bluePos = this._bluePlayer.group.position;

    // 1) 블루 서브 발사 (내 서브 차례일 때만)
    if (
      this._phase === 'SERVE_WAIT'
      && this._servingSide === 'blue'
      && !(this._gameMode === 'doubles' && this._blueServerIndex === 1)
    ) {
      const serveAimX = aimDirX !== 0 ? aimDirX : this._getServeLayout('blue').diagonalAimX;
      const result = resolveChargeShot({
        intendedShot,
        chargeRatio,
        timingError: 0,
        shuttleRelX: 0,
        shuttleRelZ: 0,
        isBlue: true,
        aimDirX: serveAimX,
        playerZ: bluePos.z,
        shuttleY: this._shuttlePos.y,
        isServe: true,
      });
      this._launchShot('blue', result.shot, this._shuttlePos, -1, serveAimX);
      if (result.shot === 'missHit') {
        this._showCallBadge(`실타! (${result.reason})`, 'bad', CALL_BADGE_DURATION);
      } else {
        this._showCallBadge(result.label, 'good', CALL_BADGE_DURATION);
      }
      this._phase = 'RALLY';
      this._beginRallyRecording();
      if (this._currentPresetId === 'play') {
        this._serveCamFollow = false;
        this._transitionToPreset(CAMERA_PRESETS[0], RALLY_CAM_TRANSITION_DURATION);
      }
      return;
    }

    // 2) 랠리 중 블루 타격 시도
    this._executeRallyShot(intendedShot, chargeRatio, aimDirX);
  }

  /**
   * 셔틀콕이 실제 라켓 채(racketHead) 3D 도달 범위 안에 들어왔는지 검사합니다.
   */
  _checkBlueRacketContact(shot, jumpY = 0) {
    if (!this._bluePlayer || this._trajLastHitter !== 'red') {
      return { hit: false, timingError: 1, reason: '헛스윙!' };
    }
    const bp = this._bluePlayer.group.position;
    if (this._shuttlePos.z < -0.05) {
      return { hit: false, timingError: 1, reason: '네트 너머 콕!' };
    }
    if (this._shuttlePos.z > bp.z + PAST_BALL_TOLERANCE_Z) {
      return { hit: false, timingError: 1, reason: '지나간 콕!' };
    }

    const spec = BLUE_RACKET_REACH[shot] || BLUE_RACKET_REACH.drop;
    const reachY = spec.y + jumpY;
    const dy = shot === 'highClear' ? (this._shuttlePos.y - reachY) * 0.45 : (this._shuttlePos.y - reachY);
    if (
      this._shuttlePos.y < spec.minY
      || this._shuttlePos.y > spec.maxY + jumpY
      || Math.abs(this._shuttlePos.y - reachY) > spec.maxDiffY
    ) {
      const heightMsg = this._shuttlePos.y > spec.maxY + jumpY
        ? '너무 높음! (채에 안 닿음)'
        : '높이 안 맞음! (채에 안 닿음)';
      return { hit: false, timingError: 1, reason: heightMsg };
    }

    const dx = Math.max(0, Math.abs(this._shuttlePos.x - bp.x) - RACKET_SIDE_ALLOWANCE_X);
    const dz = this._shuttlePos.z - (bp.z + spec.dz);
    const dist3D = Math.hypot(dx, dy, dz);
    if (dist3D > spec.reach3D) {
      return { hit: false, timingError: 1, reason: '헛스윙! (채에 안 닿음)' };
    }
    return {
      hit: true,
      timingError: clamp(dist3D / spec.reach3D, 0, 1),
      reason: '',
    };
  }

  /**
   * 랠리 중 블루 타격을 판정하고 셔틀콕을 발사합니다. (차지 해제 및 H 헤어핀 즉시 타격 공용)
   */
  _executeRallyShot(intendedShot, chargeRatio, aimDirX) {
    if (!this._bluePlayer || this._phase !== 'RALLY' || this._inNetFall || this._trajLastHitter !== 'red') {
      return;
    }
    const bluePos = this._bluePlayer.group.position;
    const contact = this._checkBlueRacketContact(intendedShot, 0);
    if (!contact.hit) {
      this._triggerCharacterAction('blue', intendedShot || 'drop');
      this._showCallBadge(contact.reason, 'warn', 0.9);
      return;
    }

    const timingError = contact.timingError;
    const isSpecialIncoming = this._specialAttackType === 'red' || this._specialAttackType === 'orange';
    if (isSpecialIncoming && timingError > 0.34) {
      this._triggerCharacterAction('blue', intendedShot || 'drop');
      this._showCallBadge('타이밍 놓침! (특수 강타)', 'bad', 0.9);
      return;
    }

    const shuttleRelX = this._shuttlePos.x - bluePos.x;
    const shuttleRelZ = this._shuttlePos.z - bluePos.z;
    const stats = this._getPlayerColorPreset().stats;
    const isYellowPerfectFive = this._selectedPlayerColorId === 'yellow'
      && this._abilityState.active
      && this._abilityState.remainingTurns > 0;
    const resolvedTimingError = isYellowPerfectFive
      ? 0
      : timingError / Math.max(0.5, stats.timingToleranceScale);

    const result = isSpecialIncoming
      ? { shot: intendedShot || 'highClear', label: SHOT_LABELS[intendedShot || 'highClear'] }
      : resolveChargeShot({
        intendedShot,
        incomingShot: this._trajLastShot,
        chargeRatio,
        timingError: resolvedTimingError,
        shuttleRelX,
        shuttleRelZ,
        isBlue: true,
        aimDirX,
        playerZ: bluePos.z,
        shuttleY: this._shuttlePos.y,
        isServe: false,
        isLeftHanded: this._selectedHandedness === 'left',
      });

    this._launchShot('blue', result.shot, this._shuttlePos, -1, aimDirX);
    if (isYellowPerfectFive) {
      this._abilityState.remainingTurns = Math.max(0, this._abilityState.remainingTurns - 1);
      if (this._abilityState.remainingTurns <= 0) {
        this._abilityState.active = false;
      }
      this._updateAbilityHud();
    }
    this._rallyCount += 1;
    if (this._rallyCount > this._maxRally) {
      this._maxRally = this._rallyCount;
    }
    if (result.shot === 'smash' || result.shot === 'jumpSmash' || result.shot === 'backhandSmash') {
      this._smashCount += 1;
    }

    // 실타 및 백핸드 발생 이유를 즉시 체감할 수 있도록 배지로 안내합니다.
    if (result.shot === 'missHit') {
      this._showCallBadge(`실타! (${result.reason})`, 'bad', CALL_BADGE_DURATION);
    } else if (result.shot === 'backhand') {
      const reasonText = shuttleRelX < -0.15 ? '백핸드! (좌측 공)' : '백핸드! (조준 엇갈림)';
      this._showCallBadge(reasonText, 'warn', CALL_BADGE_DURATION);
    } else {
      this._showCallBadge(result.label, 'good', CALL_BADGE_DURATION);
    }
  }

  /**
   * 셔틀콕 출발 높이를 기술 특성에 맞게 보정해 궤적을 생성하고 타격 효과음/애니메이션을 재생합니다.
   */
  _launchShot(hitter, shot, originPos, targetSideSign, aimDirX = 0) {
    // 타격 성공 시 특수공격 및 은신 상태를 초기화하고 셔틀콕 가시성을 복구합니다.
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }

    // 억지로 타점을 끌어올리지 않고 실제 공의 높이 그대로 발사합니다. (낮은 공 스매싱 시 네트 걸림/아웃)
    const startY = Math.max(MIN_SHOT_START_Y, originPos.y);

    const startZ = targetSideSign < 0
      ? Math.max(MIN_HIT_START_Z, originPos.z)
      : Math.min(-MIN_HIT_START_Z, originPos.z);

    const startPos = {
      x: originPos.x,
      y: startY,
      z: startZ,
    };

    const wasSmash = this._trajLastShot === 'smash'
      || this._trajLastShot === 'jumpSmash'
      || this._trajLastShot === 'backhandSmash';
    const traj = buildShotTrajectory(shot, startPos, targetSideSign, aimDirX);
    const isBlueTeam = hitter === 'blue' || hitter === 'bluePartner';
    let hitterStats = this._getPlayerColorPreset().stats;
    if (hitter === 'bluePartner') {
      hitterStats = this._getPartnerColorPreset().stats;
    } else if (hitter === 'red') {
      hitterStats = this._getAiColorPreset().stats;
    } else if (hitter === 'redPartner') {
      hitterStats = this._getAiPartnerColorPreset().stats;
    }
    if (!isBlueTeam) {
      traj.duration *= AI_SHOT_DURATION_SCALE;
    }
    if (shot === 'smash' || shot === 'jumpSmash' || shot === 'backhandSmash') {
      traj.duration *= hitterStats.smashDurationScale;
    } else {
      if (shot === 'drop') {
        traj.duration *= hitterStats.dropDurationScale;
      } else if (shot === 'shortServe' || shot === 'longServe') {
        traj.duration *= hitterStats.serveDurationScale;
      }
      if (Number.isFinite(hitterStats.nonSmashDurationScale)) {
        traj.duration *= hitterStats.nonSmashDurationScale;
      }
    }
    if (wasSmash) {
      traj.duration *= SMASH_RETURN_DURATION_SCALE;
    }
    if (hitter === 'blue' && this._abilityState.active) {
      const ability = this._getPlayerAbility();
      ability?.onShotModifier?.(this, traj, shot);
    }
    this._activeTraj = traj;
    this._trajElapsed = 0;
    const isAiHitter = hitter === 'bluePartner' || hitter === 'red' || hitter === 'redPartner';
    const isPlayerPurple = hitter === 'blue'
      && this._selectedPlayerColorId === 'purple'
      && this._abilityState.active
      && this._abilityState.remainingTurns > 0;
    const isAiPurple = isAiHitter
      && this._getAiColorId(hitter) === 'purple'
      && (this._aiBuffState[hitter]?.turns || 0) > 0;
    const ignoreNet = isPlayerPurple || isAiPurple;
    this._trajNetHit = ignoreNet ? null : findNetCrossing(traj);
    if (isPlayerPurple) {
      this._abilityState.remainingTurns = Math.max(0, this._abilityState.remainingTurns - 1);
      if (this._abilityState.remainingTurns <= 0) {
        this._abilityState.active = false;
      }
      this._updateAbilityHud();
    } else if (isAiPurple) {
      this._aiBuffState[hitter].turns = Math.max(0, this._aiBuffState[hitter].turns - 1);
    }
    this._trajLastHitter = isBlueTeam ? 'blue' : 'red';
    this._trajLastShot = shot;
    const isServeShot = shot === 'shortServe' || shot === 'longServe';
    this._isServeFlight = isServeShot;
    if (isServeShot) {
      const serveSide = isBlueTeam ? 'blue' : 'red';
      const layout = this._getServeLayout(serveSide);
      this._serveExpectedXSign = -layout.serveXSign;
      if (isBlueTeam) {
        this._hasBlueServedOnce = true;
      } else {
        this._hasRedServedOnce = true;
      }
    }
    this._inNetFall = false;
    this._netFallElapsed = 0;
    this._shuttlePos.set(startPos.x, startPos.y, startPos.z);

    const keepRunningDive = hitter === 'blue'
      && shot === 'dive'
      && this._blueAction.state === 'dive'
      && this._blueAction.active
      && this._blueAction.elapsed >= DIVE_ANIM_CONTACT_KEEP_PROGRESS * this._blueAction.duration;
    if (!keepRunningDive) {
      // 낮은 공을 하이클리어로 받아칠 때는 언더핸드 퍼올리기(longServe) 스윙으로 자연스럽게 표현합니다.
      const isUnderClear = shot === 'highClear' && startY < 1.05;
      this._triggerCharacterAction(hitter, isUnderClear ? 'longServe' : shot);
    }
    if (this._sound) {
      this._sound.playHit(shot);
    }
    this._updateTargetRing();
  }

  /**
   * 캐릭터의 스윙·서브 동작 애니메이션을 임팩트 직전 시점부터 즉시 재생합니다.
   */
  _triggerCharacterAction(actor, shot) {
    let animState = shot;
    if (shot === 'backhandSmash') {
      animState = 'backhand';
    } else if (shot === 'drive') {
      animState = 'smash';
    }
    const duration = ANIM_DURATIONS[animState] || ANIM_DURATIONS.highClear;
    const contactP = SHOT_CONTACT_PROGRESS[shot] || 0.36;
    const startOffset = Math.max(0, contactP * duration - SWING_LEAD_TIME);
    let action = this._redAction;
    if (actor === 'blue') {
      action = this._blueAction;
    } else if (actor === 'bluePartner') {
      action = this._bluePartnerAction;
    } else if (actor === 'redPartner') {
      action = this._redPartnerAction;
    }
    action.state = animState;
    action.elapsed = startOffset;
    action.duration = duration;
    action.active = true;
  }

  /**
   * 레드 AI가 상황에 맞춰 반격 기술을 선택합니다.
   * 블루가 실타나 백핸드로 느린 중앙 공을 넘겼다면 높은 확률로 스매싱을 구사합니다.
   */
  _chooseAiShot(redZ, shuttleY) {
    const absZ = Math.abs(redZ);
    const roll = Math.random();

    // 스매시류를 받아칠 때는 낮은 직선 드라이브 카운터도 구사합니다.
    const isIncomingSmash = this._trajLastShot === 'smash'
      || this._trajLastShot === 'jumpSmash'
      || this._trajLastShot === 'backhandSmash';
    if (isIncomingSmash && shuttleY >= 0.85 && shuttleY <= 1.75 && roll < 0.45) {
      return 'drive';
    }

    if (this._trajLastShot === 'missHit' || this._trajLastShot === 'backhand') {
      if (shuttleY >= 1.35) {
        if (roll < AI_PUNISH_SMASH_RATE) {
          return 'smash';
        }
        if (roll < AI_PUNISH_SMASH_RATE + AI_PUNISH_JUMP_SMASH_RATE) {
          return 'jumpSmash';
        }
      }
      if (roll < AI_PUNISH_SMASH_RATE + AI_PUNISH_JUMP_SMASH_RATE + AI_PUNISH_DROP_RATE) {
        return 'drop';
      }
      return 'highClear';
    }

    if (shuttleY < 0.55) {
      return roll < 0.5 ? 'dive' : 'highClear';
    }
    if (absZ < 2.15) {
      if (shuttleY >= 1.35 && roll < 0.25) {
        return 'backhandSmash';
      }
      if (roll < 0.65) {
        return 'hairpin';
      }
      return 'highClear';
    }
    if (shuttleY >= 1.42) {
      if (roll < 0.28) {
        return 'smash';
      }
      if (roll < 0.42) {
        return 'jumpSmash';
      }
      if (roll < 0.72) {
        return 'drop';
      }
      return 'highClear';
    }
    if (roll < 0.52) {
      return 'highClear';
    }
    return 'drop';
  }

  /**
   * 랠리 득점 처리: 점수판을 갱신하고 21점 선취(듀스 시 2점 차·최대 30점) 승패를 판정합니다.
   */
  _awardPoint(scorer, reasonTag, keepBadge = false) {
    if (this._phase !== 'RALLY') {
      return;
    }
    this._recordRallyFrame(true);
    this._finalizeHighlight();

    const isBlueGain = scorer === 'blue';
    if (isBlueGain) {
      this._blueScore += 1;
    } else {
      this._redScore += 1;
    }
    this._updateScoreboard();

    if (this._sound) {
      this._sound.playScore(isBlueGain);
    }

    const replayHintSuffix = this._lastHighlight ? ' · Space: 하이라이트' : '';
    if (!keepBadge) {
      const baseLabel = isBlueGain ? `${reasonTag}! +1점` : `${reasonTag}! 실점`;
      this._showCallBadge(`${baseLabel}${replayHintSuffix}`, isBlueGain ? 'good' : 'bad', POINT_PAUSE_DURATION + 0.25);
    } else {
      if (this._callBadgeEl && this._callBadgeEl.textContent && this._lastHighlight) {
        this._callBadgeEl.textContent = `${this._callBadgeEl.textContent}${replayHintSuffix}`;
      }
      this._callBadgeTimer = POINT_PAUSE_DURATION + 0.25;
    }

    const leadScore = Math.max(this._blueScore, this._redScore);
    const diffScore = Math.abs(this._blueScore - this._redScore);
    const isWin = leadScore >= MATCH_DEUCE_CAP
      || (leadScore >= MATCH_WIN_SCORE && diffScore >= 2);
    const prevServingSide = this._servingSide;
    this._lastServingSide = prevServingSide;
    if (this._gameMode === 'doubles' && scorer !== prevServingSide) {
      if (scorer === 'blue' && this._hasBlueServedOnce) {
        this._blueServerIndex = 1 - this._blueServerIndex;
      }
      if (scorer === 'red' && this._hasRedServedOnce) {
        this._redServerIndex = 1 - this._redServerIndex;
      }
    }
    this._servingSide = scorer;
    this._matchWinner = isWin ? scorer : null;
    this._phase = 'POINT_PAUSE';
    this._pauseTimer = POINT_PAUSE_DURATION;
    this._clearChargeState();
    this._specialAttackType = null;
    this._isShuttleInvisible = false;
    this._hideTargetRingForShot = false;
    if (this._shuttlecock) {
      this._shuttlecock.group.visible = true;
    }
    if (this._targetRing) {
      this._targetRing.visible = false;
    }
    this._updateChargeHud();
  }

  /**
   * 서브 대기 중인 플레이어의 손 앞 셔틀콕 좌표를 갱신합니다.
   */
  _syncServeShuttlePos() {
    if (!this._shuttlecock) {
      return;
    }
    const { side, isPartner } = this._getCurrentServerInfo();
    if (side === 'blue') {
      const serverChar = isPartner ? this._bluePartner : this._bluePlayer;
      if (serverChar) {
        const bp = serverChar.group.position;
        const useLeftHand = !isPartner && this._selectedHandedness === 'left';
        const holdOffsetX = useLeftHand ? -SERVE_HOLD_OFFSET_X : SERVE_HOLD_OFFSET_X;
        this._shuttlePos.set(
          bp.x + holdOffsetX,
          SERVE_HOLD_Y + Math.sin(this._elapsed * 2.5) * 0.012,
          bp.z + SERVE_HOLD_OFFSET_Z,
        );
      }
    } else {
      const serverChar = isPartner ? this._redPartner : this._redPlayer;
      if (serverChar) {
        const rp = serverChar.group.position;
        this._shuttlePos.set(
          rp.x - SERVE_HOLD_OFFSET_X,
          SERVE_HOLD_Y + Math.sin(this._elapsed * 2.5) * 0.012,
          rp.z - SERVE_HOLD_OFFSET_Z,
        );
      }
    }
    this._shuttlecock.group.position.copy(this._shuttlePos);
    this._orientShuttle(SHUTTLE_SERVE_HOLD_DIR, 0);
  }

  /**
   * 셔틀콕 모델의 코르크 앞머리(로컬 -Y)가 진행 방향 벡터 dir를 향하도록 회전시킵니다.
   */
  _orientShuttle(dir, spinAngle) {
    if (!this._shuttlecock || dir.lengthSq() < 1e-8) {
      return;
    }
    this._tmpDir.copy(dir).normalize();
    this._tmpNegDir.copy(this._tmpDir).negate();
    this._tmpAlignQuat.setFromUnitVectors(SHUTTLE_UP_AXIS, this._tmpNegDir);
    this._tmpSpinQuat.setFromAxisAngle(SHUTTLE_UP_AXIS, spinAngle);
    this._shuttlecock.group.quaternion.copy(this._tmpAlignQuat).multiply(this._tmpSpinQuat);
  }

  /**
   * 스코어보드 숫자, 서브 표시등, 세트 정보를 갱신합니다.
   */
  _updateScoreboard() {
    if (!this._scoreboardEl) {
      return;
    }
    if (this._blueScoreEl) {
      this._blueScoreEl.textContent = String(this._blueScore);
    }
    if (this._redScoreEl) {
      this._redScoreEl.textContent = String(this._redScore);
    }
    if (this._blueServeDot) {
      this._blueServeDot.classList.toggle('active', this._servingSide === 'blue');
    }
    if (this._redServeDot) {
      this._redServeDot.classList.toggle('active', this._servingSide === 'red');
    }
    if (this._setInfoEl) {
      const isDeuce = this._blueScore >= MATCH_WIN_SCORE - 1 && this._redScore >= MATCH_WIN_SCORE - 1;
      this._setInfoEl.textContent = isDeuce ? `듀스 (상한 ${MATCH_DEUCE_CAP})` : `${MATCH_WIN_SCORE}점 선취`;
    }
    if (this._serveBadgeEl) {
      const { side, isPartner } = this._getCurrentServerInfo();
      if (side === 'blue') {
        this._serveBadgeEl.textContent = isPartner ? '팀원 서브' : '내 서브';
      } else if (this._gameMode === 'doubles') {
        this._serveBadgeEl.textContent = isPartner ? 'AI 2 서브' : 'AI 1 서브';
      } else {
        this._serveBadgeEl.textContent = 'AI 서브';
      }
    }
  }

  /**
   * 차지 게이지 패널의 너비, 상태 클래스, 안내 문구를 갱신합니다.
   */
  _updateChargeHud() {
    if (!this._chargePanelEl || !this._chargeFillEl || !this._chargeLabelEl) {
      return;
    }
    const percent = Math.round(this._chargeRatio * 100);
    this._chargeFillEl.style.width = `${percent}%`;

    const isSweet = this._isCharging && this._chargeRatio >= CHARGE_SWEET_MIN;

    this._chargePanelEl.classList.toggle('charging', this._isCharging);
    this._chargePanelEl.classList.toggle('sweet', isSweet);
    this._chargeFillEl.classList.toggle('sweet', isSweet);
    this._chargeFillEl.classList.remove('over');

    if (this._phase === 'POINT_PAUSE') {
      this._chargeLabelEl.textContent = this._lastHighlight
        ? '득점 판정! · Space: 하이라이트 보기'
        : '잠시 후 서브 준비...';
    } else if (
      this._phase === 'SERVE_WAIT'
      && (this._servingSide === 'red' || (this._gameMode === 'doubles' && this._blueServerIndex === 1))
    ) {
      const isPartnerServe = this._servingSide === 'blue';
      this._chargeLabelEl.textContent = this._lastHighlight
        ? `${isPartnerServe ? '팀원 AI' : 'AI'} 서브 준비 중... · Space: 하이라이트`
        : `${isPartnerServe ? '팀원 AI가' : 'AI가'} 서브를 준비 중...`;
    } else if (this._isCharging) {
      const shotText = SHOT_LABELS[this._intendedShot] || '스윙';
      let aimText = '중앙';
      if (this._aimDirX < 0) {
        aimText = '←좌';
      } else if (this._aimDirX > 0) {
        aimText = '우→';
      }
      if (isSweet) {
        this._chargeLabelEl.textContent = `${shotText} ${percent}% · 풀파워! (${aimText})`;
      } else {
        this._chargeLabelEl.textContent = `${shotText} 차지 ${percent}% (${aimText})`;
      }
    } else if (this._jumpTimer > 0) {
      this._chargeLabelEl.textContent = '공중! J:스매시 · K:드롭 · L:클리어!';
    } else if (this._diveTimer > 0) {
      this._chargeLabelEl.textContent = '다이빙!';
    } else if (this._phase === 'SERVE_WAIT') {
      this._chargeLabelEl.textContent = this._lastHighlight
        ? 'J: 숏서브 · K: 롱서브 · Space: 하이라이트'
        : 'J: 숏서브 · K: 롱서브 (한 번 눌러 서브)';
    } else {
      this._chargeLabelEl.textContent = 'J:스매시 K:드롭 L:클리어 H:헤어핀 · ;:점프 Q:다이빙';
    }

    if (this._chargeHintEl) {
      const baseHint = 'A/D: 좌우 조준 · J:스매시 · K:드롭 · L:클리어 · H:헤어핀 · ;:점프 · Q:다이빙';
      this._chargeHintEl.textContent = this._lastHighlight
        ? `${baseHint} · Space: 하이라이트`
        : baseHint;
    }
  }

  /**
   * 중앙 상단 타격·심판 판정 배지를 애니메이션과 함께 표시합니다.
   */
  _showCallBadge(text, variant = 'good', duration = CALL_BADGE_DURATION) {
    if (!this._callBadgeEl) {
      return;
    }
    this._callBadgeEl.textContent = text;
    this._callBadgeEl.classList.remove('active', 'show', 'good', 'warn', 'bad');
    if (variant) {
      this._callBadgeEl.classList.add(variant);
    }
    // 동일 문구가 연속으로 표시될 때도 팝 애니메이션이 다시 시작되도록 리플로우를 유도합니다.
    void this._callBadgeEl.offsetWidth;
    this._callBadgeEl.classList.add('active');
    this._callBadgeTimer = duration;
  }

  /**
   * 중앙 상단 타격·심판 판정 배지를 즉시 비우고 숨깁니다.
   */
  _clearCallBadge() {
    this._callBadgeTimer = 0;
    if (this._callBadgeEl) {
      this._callBadgeEl.textContent = '';
      this._callBadgeEl.classList.remove('active', 'show', 'good', 'warn', 'bad');
    }
  }

  /**
   * 현재 블루 플레이어가 셔틀콕을 칠 수 있는 타이밍인지 반환합니다.
   */
  _isBlueReadyToHit() {
    if (!this._bluePlayer || this._phase !== 'RALLY' || this._inNetFall || this._trajLastHitter !== 'red') {
      return false;
    }
    const bp = this._bluePlayer.group.position;
    if (this._jumpTimer > 0) {
      return this._checkBlueRacketContact('jumpSmash', this._bluePlayer.joints.root.position.y).hit;
    }
    if (this._diveTimer > 0) {
      return Boolean(this._activeTraj && !this._trajNetHit)
        && this._shuttlePos.y <= DIVE_SHUTTLE_MAX_Y
        && Math.hypot(this._shuttlePos.x - bp.x, this._shuttlePos.z - bp.z) <= DIVE_SHUTTLE_MAX_DIST
        && Math.hypot(bp.x - this._activeTraj.targetX, bp.z - this._activeTraj.targetZ) <= DIVE_RING_HIT_RADIUS;
    }
    return this._checkBlueRacketContact('smash', 0).hit
      || this._checkBlueRacketContact('highClear', 0).hit
      || this._checkBlueRacketContact('hairpin', 0).hit;
  }

  /**
   * 예상 착지 지점 링의 위치와 색상을 갱신합니다. (타격 가능 타이밍일 때 하늘색으로 빛남)
   */
  _updateTargetRing() {
    if (
      this._hideTargetRingForShot
      || !this._targetRing
      || !this._activeTraj
      || this._phase !== 'RALLY'
      || this._inNetFall
    ) {
      if (this._targetRing) {
        this._targetRing.visible = false;
      }
      return;
    }
    // 블루 쪽으로 날아오는 정상 비행 공일 때 착지 지점을 선명하게 표시합니다.
    if (this._trajLastHitter === 'red' && !this._trajNetHit) {
      this._targetRing.visible = true;
      this._targetRing.position.set(this._activeTraj.targetX, TARGET_RING_Y, this._activeTraj.targetZ);
      const canHit = this._isBlueReadyToHit();
      const pulse = (canHit ? 1.16 : 1) + Math.sin(this._elapsed * 8) * 0.08;
      this._targetRing.scale.setScalar(pulse);
      const isSmash = this._trajLastShot === 'smash' || this._trajLastShot === 'jumpSmash';
      let color = isSmash ? TARGET_RING_COLOR_SMASH : TARGET_RING_COLOR;
      if (canHit) {
        color = TARGET_RING_COLOR_READY;
      }
      this._targetRing.material.color.setHex(color);
      this._targetRing.material.opacity = canHit ? 1.0 : 0.88;
    } else {
      this._targetRing.visible = false;
    }
  }

  /**
   * 블루 플레이어 발밑 링 위치 및 타격 가능 하이라이트 색상을 갱신합니다.
   */
  _updatePlayerRing() {
    if (!this._playerRing || !this._bluePlayer) {
      return;
    }
    const bp = this._bluePlayer.group.position;
    this._playerRing.position.set(bp.x, PLAYER_RING_Y, bp.z);

    if (this._isCharging) {
      this._playerRing.material.color.setHex(PLAYER_RING_CHARGE_COLOR);
      this._playerRing.material.opacity = 0.85;
      this._playerRing.scale.setScalar(1);
      return;
    }
    const canHit = this._isBlueReadyToHit();

    if (canHit) {
      this._playerRing.material.color.setHex(PLAYER_RING_READY_COLOR);
      this._playerRing.material.opacity = 0.88;
      this._playerRing.scale.setScalar(1);
    } else {
      this._playerRing.material.color.setHex(PLAYER_RING_IDLE_COLOR);
      this._playerRing.material.opacity = 0.45;
      this._playerRing.scale.setScalar(1);
    }
  }

  /**
   * 블루 플레이어 이동과 레드 AI 이동을 갱신하고 현재 이동 여부를 반환합니다.
   */
  /**
   * 랠리 중 AI 선수의 색상별 특수능력 발동을 시도합니다. (즉발형 공격을 발사하면 true 반환)
   */
  _tryAiUseAbility(hitterKey, colorId, targetSideSign, distXZ, timingError) {
    if (!this._abilitiesEnabled || (this._aiAbilityUses[hitterKey] || 0) <= 0) {
      return false;
    }
    const ability = PLAYER_ABILITY_DEFS[colorId];
    if (!ability || !ability.enabled) {
      return false;
    }
    const hitterLabel = hitterKey === 'bluePartner' ? '팀원' : 'AI';
    const badgeVariant = hitterKey === 'bluePartner' ? 'good' : 'warn';

    if (ability.requiresBlueCourt) {
      const inOwnCourt = targetSideSign < 0 ? this._shuttlePos.z >= -0.05 : this._shuttlePos.z <= 0.05;
      if (!inOwnCourt || Math.random() >= 0.28) {
        return false;
      }
      this._aiAbilityUses[hitterKey] -= 1;

      let traj = null;
      let swingState = 'smash';
      if (colorId === 'navy') {
        const model = this._getAiModel(hitterKey);
        const pos = model ? model.group.position : null;
        const warpX = pos ? clamp(pos.x, -2.0, 2.0) : 0;
        const warpZ = targetSideSign < 0
          ? (pos ? clamp(pos.z, 1.8, 4.8) : 3.2)
          : (pos ? clamp(pos.z, -4.8, -1.8) : -3.2);
        if (model) {
          model.group.position.set(warpX, 0, warpZ);
        }
        const originZ = targetSideSign < 0
          ? Math.max(1.2, warpZ - 0.18)
          : Math.min(-1.2, warpZ + 0.18);
        const originPos = { x: warpX, y: 4.35, z: originZ };
        const openTarget = this._findOpenTarget(targetSideSign);
        traj = buildShotTrajectory('jumpSmash', originPos, targetSideSign, 0);
        traj.targetX = openTarget.x;
        traj.targetZ = openTarget.z;
        if (targetSideSign > 0) {
          traj.duration *= AI_SHOT_DURATION_SCALE;
        }
        this._shuttlePos.set(originPos.x, originPos.y, originPos.z);
        this._trajLastShot = 'jumpSmash';
        this._specialAttackType = null;
        this._isShuttleInvisible = false;
        this._hideTargetRingForShot = false;
        if (this._shuttlecock) {
          this._shuttlecock.group.visible = true;
        }
        this._aiBuffState[hitterKey].airDur = 0.65;
        this._aiBuffState[hitterKey].airTimer = 0.65;
        swingState = 'jumpSmash';
      } else {
        const openTarget = this._findOpenTarget(targetSideSign);
        const originPos = { x: 0, y: 4.6, z: targetSideSign < 0 ? 3.2 : -3.2 };
        traj = buildShotTrajectory('smash', originPos, targetSideSign, 0);
        traj.targetX = openTarget.x;
        traj.targetZ = openTarget.z;
        this._shuttlePos.set(originPos.x, originPos.y, originPos.z);
        if (colorId === 'red') {
          traj.duration = 0.24;
          this._trajLastShot = 'jumpSmash';
          this._specialAttackType = 'red';
          this._isShuttleInvisible = false;
          if (this._shuttlecock) {
            this._shuttlecock.group.visible = true;
          }
        } else {
          traj.duration = 0.56;
          this._trajLastShot = 'smash';
          this._specialAttackType = 'orange';
          this._isShuttleInvisible = true;
          if (this._shuttlecock) {
            this._shuttlecock.group.visible = false;
          }
          this._clearShuttleParticles();
        }
      }

      this._activeTraj = traj;
      this._trajElapsed = 0;
      this._trajNetHit = findNetCrossing(traj);
      this._trajLastHitter = targetSideSign < 0 ? 'blue' : 'red';
      this._isServeFlight = false;
      this._inNetFall = false;
      this._netFallElapsed = 0;
      this._triggerCharacterAction(hitterKey, swingState);
      if (this._sound) {
        this._sound.playHit(swingState);
      }
      this._rallyCount += 1;
      if (this._rallyCount > this._maxRally) {
        this._maxRally = this._rallyCount;
      }
      this._smashCount += 1;
      this._updateTargetRing();
      this._showCallBadge(`${hitterLabel} ${ability.name}!`, badgeVariant, CALL_BADGE_DURATION);
      return true;
    }

    if (colorId === 'yellow') {
      if (timingError <= 0.35 && Math.random() >= 0.22) {
        return false;
      }
      this._aiAbilityUses[hitterKey] -= 1;
      this._aiBuffState[hitterKey].turns = 5;
      this._showCallBadge(`${hitterLabel} ${ability.name}!`, badgeVariant, CALL_BADGE_DURATION);
      return false;
    }

    if (colorId === 'purple') {
      if (Math.random() >= 0.25) {
        return false;
      }
      this._aiAbilityUses[hitterKey] -= 1;
      this._aiBuffState[hitterKey].turns = 5;
      this._showCallBadge(`${hitterLabel} ${ability.name}!`, badgeVariant, CALL_BADGE_DURATION);
      return false;
    }

    return false;
  }

  /**
   * 랠리 중 AI 선수(팀원 또는 상대)의 반격 샷을 계산하고 발사합니다.
   */
  _executeAiRallyReturn(hitterKey, charPos, targetSideSign, distXZ, badgePrefix, forceDive = false) {
    const absZ = Math.abs(charPos.z);
    const aiIntended = this._chooseAiShot(-absZ, this._shuttlePos.y);
    let crossRatio = lerp(AI_CROSS_RATIO_MIN, AI_CROSS_RATIO_MAX, Math.random());
    if (this._bluePlayer && Math.random() < AI_COUNTER_AIM_RATE) {
      const targetRefX = targetSideSign > 0
        ? this._bluePlayer.group.position.x
        : (this._redPlayer ? this._redPlayer.group.position.x : 0);
      const openSign = Math.abs(targetRefX) > 0.2 ? -Math.sign(targetRefX) : (Math.random() < 0.5 ? -1 : 1);
      crossRatio = openSign * lerp(AI_CORNER_AIM_MIN, AI_CORNER_AIM_MAX, Math.random());
    }

    const isSmashIncoming = this._trajLastShot === 'smash' || this._trajLastShot === 'jumpSmash';
    const shuttleRelX = this._shuttlePos.x - charPos.x;
    const shuttleRelZ = this._shuttlePos.z - charPos.z;
    const speedPenalty = isSmashIncoming
      ? (Math.random() < 0.55 ? 0.22 : 0)
      : (Math.random() < 0.2 ? 0.14 : 0);
    const rawTimingError = clamp((distXZ / AI_HIT_RADIUS_XZ) * 0.56 + speedPenalty, 0, 1);
    const isSpecialIncoming = targetSideSign > 0
      && (this._specialAttackType === 'red' || this._specialAttackType === 'orange');

    if (isSpecialIncoming && !(distXZ <= 0.48 && rawTimingError <= 0.34)) {
      return;
    }

    const colorId = this._getAiColorId(hitterKey);
    if (
      !forceDive
      && !isSpecialIncoming
      && this._tryAiUseAbility(hitterKey, colorId, targetSideSign, distXZ, rawTimingError)
    ) {
      return;
    }

    const aiBuff = this._aiBuffState[hitterKey];
    const isYellowBuff = colorId === 'yellow' && aiBuff && aiBuff.turns > 0;
    const effectiveTimingError = isYellowBuff ? 0 : rawTimingError;

    let aiShot = aiIntended;
    if (forceDive) {
      aiShot = 'dive';
      if (aiBuff) {
        aiBuff.turns = Math.max(0, aiBuff.turns - 1);
      }
    } else if (isSpecialIncoming) {
      // 빨강/주황 특수강습은 정확한 타이밍일 때만 하이클리어로 막고, 아니면 수비 실패로 지나갑니다.
      aiShot = 'highClear';
    } else if (aiIntended !== 'dive') {
      const aiResolved = resolveChargeShot({
        intendedShot: aiIntended,
        incomingShot: this._trajLastShot,
        chargeRatio: 0.65,
        timingError: effectiveTimingError,
        shuttleRelX,
        shuttleRelZ,
        isBlue: targetSideSign < 0,
        aimDirX: 0,
        playerZ: charPos.z,
        shuttleY: this._shuttlePos.y,
        isServe: false,
      });
      aiShot = aiResolved.shot;
    }

    this._launchShot(hitterKey, aiShot, this._shuttlePos, targetSideSign, crossRatio);
    if (!forceDive && isYellowBuff) {
      aiBuff.turns = Math.max(0, aiBuff.turns - 1);
    }
    this._rallyCount += 1;
    if (this._rallyCount > this._maxRally) {
      this._maxRally = this._rallyCount;
    }
    let badgeVariant = 'good';
    if (aiShot === 'missHit' || aiShot === 'backhand') {
      badgeVariant = 'warn';
    } else if (aiShot === 'smash' || aiShot === 'jumpSmash' || aiShot === 'backhandSmash') {
      badgeVariant = 'warn';
    }
    const badgeText = aiShot === 'missHit'
      ? `${badgePrefix} 실타! (찬스볼!)`
      : `${badgePrefix} ${SHOT_LABELS[aiShot]}`;
    this._showCallBadge(badgeText, badgeVariant, 0.95);
  }

  /**
   * AI 캐릭터를 목표 좌표(destX, destZ)로 이동시키고 이동 여부를 반환합니다.
   */
  _moveAiToward(model, destX, destZ, minZ, maxZ, moveSpeedScale, dt) {
    if (!model) {
      return false;
    }
    const pos = model.group.position;
    const dx = destX - pos.x;
    const dz = destZ - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.06) {
      return false;
    }
    const step = Math.min(dist, AI_MOVE_SPEED * moveSpeedScale * dt);
    pos.x = clamp(pos.x + (dx / dist) * step, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
    pos.z = clamp(pos.z + (dz / dist) * step, minZ, maxZ);
    return true;
  }

  /**
   * 플레이어(WASD/방향키) 및 AI 캐릭터(단식·복식)의 코트 내 이동을 갱신합니다.
   */
  _updatePlayersMovement(dt) {
    let blueMoving = false;
    let redMoving = false;
    let bluePartnerMoving = false;
    let redPartnerMoving = false;
    const isDoubles = this._gameMode === 'doubles';

    const canBlueMove = this._phase === 'SERVE_WAIT' || this._phase === 'RALLY';
    if (this._bluePlayer && this._diveTimer > 0) {
      // 다이빙 중에는 누른 이동 방향으로 감속 슬라이드하고 복귀 구간에서 정면을 다시 향합니다.
      const bp = this._bluePlayer.group.position;
      const stats = this._getPlayerColorPreset().stats;
      const diveDuration = DIVE_DURATION * stats.diveRecoveryScale;
      const prevElapsed = this._diveElapsed;
      this._diveElapsed = Math.min(diveDuration, this._diveElapsed + dt);
      this._diveTimer = Math.max(0, diveDuration - this._diveElapsed);

      if (prevElapsed < DIVE_LUNGE_DURATION) {
        const t0 = clamp(prevElapsed / DIVE_LUNGE_DURATION, 0, 1);
        const t1 = clamp(this._diveElapsed / DIVE_LUNGE_DURATION, 0, 1);
        const step = (easeOutQuad(t1) - easeOutQuad(t0)) * this._diveMoveDist;
        bp.x = clamp(bp.x + this._diveDirX * step, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
        bp.z = clamp(bp.z + this._diveDirZ * step, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ);
      }

      const diveYaw = Math.atan2(this._diveDirX, this._diveDirZ);
      const yawDelta = shortestAngleDiff(BLUE_FACING_Y, diveYaw);
      if (this._diveElapsed <= DIVE_LUNGE_DURATION) {
        const turnIn = easeOutQuad(clamp(this._diveElapsed / DIVE_TURN_IN_DURATION, 0, 1));
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y + yawDelta * turnIn;
      } else {
        const recoverT = clamp(
          (this._diveElapsed - DIVE_LUNGE_DURATION) / Math.max(0.01, diveDuration - DIVE_LUNGE_DURATION),
          0,
          1,
        );
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y + yawDelta * (1 - easeOutQuad(recoverT));
      }

      if (this._diveTimer <= 0) {
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y;
      }
    } else if (this._bluePlayer && canBlueMove && !this._isCharging) {
      // 차지 중에는 캐릭터가 이동하지 않고 정지해 준비 자세를 유지합니다.
      const { moveX, moveZ } = this._getMoveInput();
      const moveLen = Math.hypot(moveX, moveZ);
      if (moveLen > 0) {
        const bp = this._bluePlayer.group.position;
        const stats = this._getPlayerColorPreset().stats;
        const baseSpeed = this._phase === 'SERVE_WAIT' ? PLAYER_MOVE_SPEED * 0.55 : PLAYER_MOVE_SPEED;
        const speed = baseSpeed * stats.moveSpeedScale;
        const step = speed * dt;
        const minZ = this._phase === 'SERVE_WAIT' && this._servingSide === 'blue' ? 2.02 : PLAYER_BOUNDS.minZ;
        bp.x = clamp(bp.x + (moveX / moveLen) * step, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
        bp.z = clamp(bp.z + (moveZ / moveLen) * step, minZ, PLAYER_BOUNDS.maxZ);
        blueMoving = true;
      }
    }

    // 복식 블루 팀원 AI 이동: 실제 복식 로테이션(공격 시 전후 Top & Back, 수비 시 좌우 Side-by-Side) 적용
    if (isDoubles && this._bluePartner && this._phase === 'RALLY') {
      const bp = this._bluePlayer ? this._bluePlayer.group.position : null;
      const bpp = this._bluePartner.group.position;
      const isBlueAttacking = this._trajLastHitter === 'blue' && (
        this._trajLastShot === 'smash'
        || this._trajLastShot === 'jumpSmash'
        || this._trajLastShot === 'drop'
        || this._trajLastShot === 'hairpin'
        || this._trajLastShot === 'drive'
        || this._trajLastShot === 'shortServe'
      );
      const isBlueLifted = this._trajLastHitter === 'blue' && (
        this._trajLastShot === 'highClear'
        || this._trajLastShot === 'longServe'
        || this._trajLastShot === 'missHit'
        || this._trajLastShot === 'backhand'
      );

      let destX = bp && bp.x >= 0 ? -DOUBLES_COVER_X : DOUBLES_COVER_X;
      let destZ = DOUBLES_BLUE_COVER_Z;

      if (isBlueAttacking && bp) {
        // 공격(Top & Back): 플레이어가 후위면 팀원은 네트 앞 전위, 플레이어가 전위면 팀원은 후위 커버
        if (bp.z >= 3.15) {
          destX = clamp(-bp.x * 0.35, -0.85, 0.85);
          destZ = 1.95;
        } else {
          destX = clamp(-bp.x * 0.5, -1.25, 1.25);
          destZ = 4.45;
        }
      } else if (isBlueLifted && bp) {
        // 수비(Side-by-Side): 높은 공을 띄웠을 때는 좌우 절반씩 나란히 수비 대형 유지
        destX = bp.x >= 0 ? -1.45 : 1.45;
        destZ = 3.75;
      }

      if (!this._inNetFall && this._trajLastHitter === 'red' && this._activeTraj && !this._isServeFlight) {
        const tx = clamp(this._activeTraj.targetX, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
        const tz = clamp(this._activeTraj.targetZ, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ);
        const partnerDist = Math.hypot(tx - bpp.x, tz - bpp.z);
        const playerDist = bp ? Math.hypot(tx - bp.x, tz - bp.z) : Infinity;
        if (partnerDist < playerDist - 0.15 || (playerDist > 1.45 && partnerDist < playerDist + 0.5)) {
          destX = tx;
          destZ = tz;
        } else if (bp) {
          // 플레이어가 공을 처리할 때는 겹치지 않게 전후/좌우 빈 공간을 커버
          if (tz < 2.65) {
            destX = clamp(-tx * 0.45, -1.25, 1.25);
            destZ = 4.35;
          } else {
            destX = tx >= 0 ? -1.35 : 1.35;
            destZ = 2.45;
          }
        }
      }

      const partnerStats = this._getPartnerColorPreset().stats;
      bluePartnerMoving = this._moveAiToward(
        this._bluePartner,
        destX,
        destZ,
        PLAYER_BOUNDS.minZ,
        PLAYER_BOUNDS.maxZ,
        partnerStats.moveSpeedScale,
        dt,
      );
    }

    // 레드 진영 AI 이동 (단식: 1인 / 복식: 공격 전후·수비 좌우 로테이션 + 가까운 AI 추격)
    if (this._redPlayer && this._phase === 'RALLY') {
      const aiStats = this._getAiColorPreset().stats;
      const aiPartnerStats = this._getAiPartnerColorPreset().stats;
      const incomingToRed = !this._inNetFall && this._trajLastHitter === 'blue' && this._activeTraj;
      const canChaseIncoming = incomingToRed && (
        !this._isServeFlight
        || this._isServeTrajectoryIn(
          this._activeTraj.targetX,
          this._activeTraj.targetZ,
          this._activeTraj.targetSideSign,
        )
      );

      if (isDoubles && this._redPartner) {
        const rp = this._redPlayer.group.position;
        const rpp = this._redPartner.group.position;
        const isRedAttacking = this._trajLastHitter === 'red' && (
          this._trajLastShot === 'smash'
          || this._trajLastShot === 'jumpSmash'
          || this._trajLastShot === 'drop'
          || this._trajLastShot === 'hairpin'
          || this._trajLastShot === 'drive'
        );
        let destMainX = rp.x <= rpp.x ? -DOUBLES_COVER_X : DOUBLES_COVER_X;
        let destMainZ = isRedAttacking ? -1.95 : -3.7;
        let destPartnerX = -destMainX;
        let destPartnerZ = isRedAttacking ? -4.4 : -3.7;

        if (canChaseIncoming) {
          const tx = clamp(this._activeTraj.targetX, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
          const tz = clamp(this._activeTraj.targetZ, -PLAYER_BOUNDS.maxZ, -PLAYER_BOUNDS.minZ);
          const distMain = Math.hypot(tx - rp.x, tz - rp.z);
          const distPartner = Math.hypot(tx - rpp.x, tz - rpp.z);
          const coverX = tx >= 0 ? -1.35 : 1.35;
          const coverZ = tz > -2.65 ? -4.35 : -2.45;
          if (this._isServeFlight || distMain <= distPartner) {
            destMainX = tx;
            destMainZ = tz;
            destPartnerX = coverX;
            destPartnerZ = coverZ;
          } else {
            destMainX = coverX;
            destMainZ = coverZ;
            destPartnerX = tx;
            destPartnerZ = tz;
          }
        }

        redMoving = this._moveAiToward(
          this._redPlayer,
          destMainX,
          destMainZ,
          -PLAYER_BOUNDS.maxZ,
          -PLAYER_BOUNDS.minZ,
          aiStats.moveSpeedScale,
          dt,
        );
        redPartnerMoving = this._moveAiToward(
          this._redPartner,
          destPartnerX,
          destPartnerZ,
          -PLAYER_BOUNDS.maxZ,
          -PLAYER_BOUNDS.minZ,
          aiPartnerStats.moveSpeedScale,
          dt,
        );
      } else {
        let destX = 0;
        let destZ = AI_RETURN_HOME_Z;
        if (canChaseIncoming) {
          destX = clamp(this._activeTraj.targetX, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
          destZ = clamp(this._activeTraj.targetZ, -PLAYER_BOUNDS.maxZ, -PLAYER_BOUNDS.minZ);
        }
        redMoving = this._moveAiToward(
          this._redPlayer,
          destX,
          destZ,
          -PLAYER_BOUNDS.maxZ,
          -PLAYER_BOUNDS.minZ,
          aiStats.moveSpeedScale,
          dt,
        );
      }
    }

    return { blueMoving, redMoving, bluePartnerMoving, redPartnerMoving };
  }

  /**
   * 랠리 중 셔틀콕 비행, 네트 충돌, AI 반격, 바닥 인/아웃 판정을 갱신합니다.
   */
  _updateRally(dt) {
    if (!this._activeTraj || !this._shuttlecock) {
      return;
    }
    this._updateTargetRing();

    // 네트 충돌 후 낙하 단계
    if (this._inNetFall) {
      this._netFallElapsed += dt;
      const r = clamp(this._netFallElapsed / NET_FALL_DURATION, 0, 1);
      const fromSign = this._trajNetHit ? this._trajNetHit.fromSideSign : 1;
      const hitX = this._trajNetHit ? this._trajNetHit.hitX : 0;
      const hitY = this._trajNetHit ? this._trajNetHit.hitY : 0.85;

      this._shuttlePos.set(
        hitX,
        lerp(hitY, SHUTTLE_FLOOR_Y, r * r),
        lerp(fromSign * NET_HIT_START_Z, fromSign * NET_HIT_END_Z, easeOutQuad(r)),
      );
      this._shuttlecock.group.position.copy(this._shuttlePos);
      this._shuttlecock.group.rotation.set(
        r * NET_HIT_TUMBLE_PITCH,
        r * NET_HIT_TUMBLE_YAW,
        Math.sin(r * Math.PI * 2) * NET_HIT_SWAY_ROLL + r * NET_HIT_TUMBLE_ROLL,
      );

      if (r >= 1 || this._shuttlePos.y <= SHUTTLE_FLOOR_Y) {
        this._orientShuttle(SHUTTLE_NET_HIT_LAND_DIR, 0);
        const scorer = this._trajLastHitter === 'blue' ? 'red' : 'blue';
        this._awardPoint(scorer, 'NET', true);
      }
      return;
    }

    const traj = this._activeTraj;
    this._trajElapsed += dt;
    const u = this._trajElapsed / Math.max(0.05, traj.duration);

    // 네트 충돌 시점 도달 여부 체크
    if (this._trajNetHit && u >= this._trajNetHit.hitU) {
      this._inNetFall = true;
      this._netFallElapsed = 0;
      this._shuttlePos.set(this._trajNetHit.hitX, this._trajNetHit.hitY, this._trajNetHit.hitZ);
      this._shuttlecock.group.position.copy(this._shuttlePos);
      if (this._targetRing) {
        this._targetRing.visible = false;
      }
      if (this._sound) {
        this._sound.playNetHit();
      }
      const hitterLabel = this._trajLastHitter === 'blue' ? '블루' : '레드';
      this._showCallBadge(`NET! ${hitterLabel} 실점`, this._trajLastHitter === 'blue' ? 'bad' : 'good', 1.1);
      return;
    }

    // 현재 궤적 좌표 계산 및 회전 정렬
    const clampedU = clamp(u, 0, 1);
    evaluateShotPosition(traj, clampedU, this._tmpCurrPos);
    this._shuttlePos.copy(this._tmpCurrPos);
    this._shuttlecock.group.position.copy(this._shuttlePos);

    const nextU = Math.min(1, clampedU + SHUTTLE_DIR_EPS);
    if (nextU > clampedU + 1e-4) {
      evaluateShotPosition(traj, nextU, this._tmpNextPos);
      this._tmpDir.subVectors(this._tmpNextPos, this._tmpCurrPos);
    } else {
      const prevU = Math.max(0, clampedU - SHUTTLE_DIR_EPS);
      evaluateShotPosition(traj, prevU, this._tmpNextPos);
      this._tmpDir.subVectors(this._tmpCurrPos, this._tmpNextPos);
    }
    this._orientShuttle(this._tmpDir, this._trajElapsed * SHUTTLE_FLIGHT_SPIN_SPEED);

    const isDoubles = this._gameMode === 'doubles';
    const isSmashIncoming = this._trajLastShot === 'smash' || this._trajLastShot === 'jumpSmash';
    const minU = isSmashIncoming ? SMASH_MIN_PROGRESS_FOR_AI : SWING_MIN_PROGRESS_FOR_AI;

    // 복식 블루 팀원 AI 커버 반격 판정 (서브 중에는 대각선 리시버만 받아야 하므로 개입하지 않음)
    if (!this._isServeFlight && this._trajLastHitter === 'red' && isDoubles && this._bluePartner && this._bluePlayer) {
      const bpp = this._bluePartner.group.position;
      const bp = this._bluePlayer.group.position;
      const distPartner = Math.hypot(this._shuttlePos.x - bpp.x, this._shuttlePos.z - bpp.z);
      const distPlayer = Math.hypot(this._shuttlePos.x - bp.x, this._shuttlePos.z - bp.z);
      const shouldCover = distPartner < distPlayer - 0.25 || (clampedU >= 0.72 && distPlayer > 1.25);
      const partnerInReach = clampedU >= minU
        && this._shuttlePos.z >= -0.05
        && this._shuttlePos.z <= bpp.z + PAST_BALL_TOLERANCE_Z
        && this._shuttlePos.y <= AI_HIT_MAX_Y
        && shouldCover;
      if (partnerInReach) {
        const partnerColorId = this._getAiColorId('bluePartner');
        const partnerBuff = this._aiBuffState.bluePartner;
        if (
          this._abilitiesEnabled
          && partnerColorId === 'green'
          && this._aiAbilityUses.bluePartner > 0
          && distPartner > AI_HIT_RADIUS_XZ
          && distPartner <= 2.6
        ) {
          this._aiAbilityUses.bluePartner -= 1;
          partnerBuff.turns = 5;
          this._showCallBadge(`팀원 ${PLAYER_ABILITY_DEFS.green.name}!`, 'good', CALL_BADGE_DURATION);
        }
        const canGreenDive = partnerColorId === 'green' && partnerBuff.turns > 0 && distPartner <= 2.6;
        if (distPartner <= AI_HIT_RADIUS_XZ || canGreenDive) {
          if (canGreenDive) {
            bpp.x = clamp(this._shuttlePos.x, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
            bpp.z = clamp(this._shuttlePos.z, PLAYER_BOUNDS.minZ, PLAYER_BOUNDS.maxZ);
          }
          this._executeAiRallyReturn('bluePartner', bpp, -1, distPartner, '팀원', canGreenDive);
          return;
        }
      }
    }

    // 레드 AI 반격 판정 (아웃될 서브는 치지 않고, 서브 중에는 대각선 리시버만 받음)
    const serveAllowsRedHit = !this._isServeFlight
      || this._isServeTrajectoryIn(traj.targetX, traj.targetZ, traj.targetSideSign);
    if (this._trajLastHitter === 'blue' && this._redPlayer && serveAllowsRedHit) {
      let hitterKey = 'red';
      let hitterModel = this._redPlayer;
      let distXZ = Math.hypot(
        this._shuttlePos.x - this._redPlayer.group.position.x,
        this._shuttlePos.z - this._redPlayer.group.position.z,
      );
      if (isDoubles && this._redPartner && !this._isServeFlight) {
        const distPartner = Math.hypot(
          this._shuttlePos.x - this._redPartner.group.position.x,
          this._shuttlePos.z - this._redPartner.group.position.z,
        );
        if (distPartner < distXZ) {
          hitterKey = 'redPartner';
          hitterModel = this._redPartner;
          distXZ = distPartner;
        }
      }
      const rp = hitterModel.group.position;
      const redInReach = clampedU >= minU
        && this._shuttlePos.z <= 0.05
        && this._shuttlePos.z >= rp.z - PAST_BALL_TOLERANCE_Z
        && this._shuttlePos.y <= AI_HIT_MAX_Y;
      if (redInReach) {
        const aiColorId = this._getAiColorId(hitterKey);
        const aiBuff = this._aiBuffState[hitterKey];
        const isSpecialIncoming = this._specialAttackType === 'red' || this._specialAttackType === 'orange';
        if (
          this._abilitiesEnabled
          && !isSpecialIncoming
          && aiColorId === 'green'
          && this._aiAbilityUses[hitterKey] > 0
          && distXZ > AI_HIT_RADIUS_XZ
          && distXZ <= 2.6
        ) {
          this._aiAbilityUses[hitterKey] -= 1;
          aiBuff.turns = 5;
          this._showCallBadge(`AI ${PLAYER_ABILITY_DEFS.green.name}!`, 'warn', CALL_BADGE_DURATION);
        }
        const canGreenDive = !isSpecialIncoming
          && aiColorId === 'green'
          && aiBuff.turns > 0
          && distXZ <= 2.6;
        if (distXZ <= AI_HIT_RADIUS_XZ || canGreenDive) {
          if (canGreenDive) {
            rp.x = clamp(this._shuttlePos.x, PLAYER_BOUNDS.minX, PLAYER_BOUNDS.maxX);
            rp.z = clamp(this._shuttlePos.z, -PLAYER_BOUNDS.maxZ, -PLAYER_BOUNDS.minZ);
          }
          this._executeAiRallyReturn(hitterKey, rp, 1, distXZ, 'AI', canGreenDive);
          return;
        }
      }
    }

    // 바닥 착지 시 인/아웃 판정 (단식/복식 사이드라인 기준 적용)
    if (u >= 1 || this._shuttlePos.y <= SHUTTLE_FLOOR_Y) {
      this._shuttlePos.y = SHUTTLE_FLOOR_Y;
      this._shuttlecock.group.position.copy(this._shuttlePos);
      this._orientShuttle(SHUTTLE_LAND_DIR, 0);

      const courtHalfWidth = isDoubles ? COURT_DOUBLES_HALF_WIDTH : COURT_HALF_WIDTH;
      let isIn = false;
      let outReason = 'OUT';

      if (this._isServeFlight) {
        const inTargetSide = this._activeTraj ? this._shuttlePos.z * this._activeTraj.targetSideSign > 0 : true;
        const inWidth = Math.abs(this._shuttlePos.x) <= courtHalfWidth;
        const inShortLimit = Math.abs(this._shuttlePos.z) >= SHORT_SERVICE_Z;
        const inLongLimit = Math.abs(this._shuttlePos.z) <= COURT_HALF_LENGTH;
        const inDiagonalBox = this._shuttlePos.x * this._serveExpectedXSign >= 0;

        isIn = inTargetSide && inWidth && inShortLimit && inLongLimit && inDiagonalBox;
        if (!isIn) {
          if (!inWidth) {
            outReason = '서브 아웃 (사이드)';
          } else if (!inTargetSide || !inShortLimit) {
            outReason = '서브 아웃 (안쪽)';
          } else if (!inLongLimit) {
            outReason = '서브 아웃 (뒤쪽)';
          } else if (!inDiagonalBox) {
            outReason = '서브 아웃 (반대 코트)';
          }
        }
      } else {
        isIn = Math.abs(this._shuttlePos.x) <= courtHalfWidth
          && Math.abs(this._shuttlePos.z) <= COURT_HALF_LENGTH;
      }

      this._isServeFlight = false;

      if (isIn) {
        const scorer = this._shuttlePos.z >= 0 ? 'red' : 'blue';
        this._awardPoint(scorer, 'IN');
      } else {
        const scorer = this._trajLastHitter === 'blue' ? 'red' : 'blue';
        this._awardPoint(scorer, outReason);
      }
    }
  }

  /**
   * 랠리 중 멈춰 있는 AI가 공격 또는 수비 상황 중 어떤 준비 자세를 취할지 결정합니다.
   */
  _getAiReadyState(side) {
    if (this._phase !== 'RALLY') {
      return 'idle';
    }
    const isLiftShot = this._trajLastShot === 'highClear'
      || this._trajLastShot === 'longServe'
      || this._trajLastShot === 'missHit'
      || this._trajLastShot === 'backhand';
    if (side === 'red') {
      const redShouldAttack = (this._trajLastHitter === 'blue' && isLiftShot)
        || (this._trajLastHitter === 'red' && !isLiftShot);
      return redShouldAttack ? 'attackReady' : 'defenseReady';
    }
    const blueShouldAttack = (this._trajLastHitter === 'red' && isLiftShot)
      || (this._trajLastHitter === 'blue' && !isLiftShot);
    return blueShouldAttack ? 'attackReady' : 'defenseReady';
  }

  /**
   * 각 캐릭터의 스윙 액티브 타이머를 갱신하고 One-Shot 애니메이션을 적용합니다.
   */
  _updateCharacterAnimations(dt, blueMoving, redMoving, bluePartnerMoving = false, redPartnerMoving = false) {
    if (this._bluePlayer) {
      if (this._blueAction.active) {
        const stats = this._getPlayerColorPreset().stats;
        const speedMul = this._blueAction.state === 'dive'
          ? DIVE_ANIM_SPEED / Math.max(0.4, stats.diveRecoveryScale)
          : 1;
        this._blueAction.elapsed += dt * speedMul;
        updateCharacterAnimation(this._bluePlayer, this._blueAction.state, this._blueAction.elapsed);
        if (this._blueAction.elapsed >= this._blueAction.duration) {
          this._blueAction.active = false;
        }
      } else {
        this._blueAnimClock += dt;
        let baseState = 'idle';
        if (this._jumpTimer > 0) {
          baseState = 'jumpReady';
        } else if (blueMoving && !this._isCharging) {
          baseState = 'run';
        }
        updateCharacterAnimation(this._bluePlayer, baseState, this._blueAnimClock);
      }

      // 남색 초고공 스매시 중에는 매우 높은 공중(3.5m)에서 순간이동 후 부드럽게 착지합니다.
      if (this._selectedPlayerColorId === 'navy' && this._abilityState.active) {
        const ability = this._getPlayerAbility();
        const dur = Math.max(0.1, ability ? ability.duration : 0.65);
        const airProgress = clamp(1 - this._abilityState.activeTimer / dur, 0, 1);
        this._bluePlayer.joints.root.position.y = 3.5 * Math.cos(airProgress * Math.PI * 0.5);
      } else if (this._jumpTimer > 0 && !(this._blueAction.active && this._blueAction.state === 'jumpSmash')) {
        const stats = this._getPlayerColorPreset().stats;
        const jumpDur = this._jumpDuration || JUMP_DURATION;
        const jumpProgress = clamp(1 - this._jumpTimer / jumpDur, 0, 1);
        const jumpY = 4 * JUMP_HEIGHT * stats.jumpHeightScale * jumpProgress * (1 - jumpProgress);
        const tuck = Math.sin(jumpProgress * Math.PI);
        this._bluePlayer.joints.root.position.y = jumpY;
        this._bluePlayer.joints.leftLeg.rotation.x = JUMP_LEG_LEFT_ROT_X * tuck;
        this._bluePlayer.joints.rightLeg.rotation.x = JUMP_LEG_RIGHT_ROT_X * tuck;
      } else if (this._blueAction.active && this._blueAction.state === 'jumpSmash') {
        const stats = this._getPlayerColorPreset().stats;
        if (stats.jumpHeightScale > 1) {
          this._bluePlayer.joints.root.position.y *= stats.jumpHeightScale;
        }
      }
    }

    if (this._redPlayer) {
      if (this._redAction.active) {
        this._redAction.elapsed += dt;
        updateCharacterAnimation(this._redPlayer, this._redAction.state, this._redAction.elapsed);
        if (this._redAction.elapsed >= this._redAction.duration) {
          this._redAction.active = false;
        }
      } else {
        this._redAnimClock += dt;
        const baseState = redMoving ? 'run' : this._getAiReadyState('red');
        updateCharacterAnimation(this._redPlayer, baseState, this._redAnimClock);
      }
      if (this._aiBuffState.red.airTimer > 0) {
        const dur = Math.max(0.1, this._aiBuffState.red.airDur || 0.65);
        const airProgress = clamp(1 - this._aiBuffState.red.airTimer / dur, 0, 1);
        this._redPlayer.joints.root.position.y = 3.5 * Math.cos(airProgress * Math.PI * 0.5);
      }
    }

    if (this._gameMode === 'doubles' && this._bluePartner) {
      if (this._bluePartnerAction.active) {
        this._bluePartnerAction.elapsed += dt;
        updateCharacterAnimation(this._bluePartner, this._bluePartnerAction.state, this._bluePartnerAction.elapsed);
        if (this._bluePartnerAction.elapsed >= this._bluePartnerAction.duration) {
          this._bluePartnerAction.active = false;
        }
      } else {
        this._bluePartnerAnimClock += dt;
        const baseState = bluePartnerMoving ? 'run' : this._getAiReadyState('blue');
        updateCharacterAnimation(this._bluePartner, baseState, this._bluePartnerAnimClock);
      }
      if (this._aiBuffState.bluePartner.airTimer > 0) {
        const dur = Math.max(0.1, this._aiBuffState.bluePartner.airDur || 0.65);
        const airProgress = clamp(1 - this._aiBuffState.bluePartner.airTimer / dur, 0, 1);
        this._bluePartner.joints.root.position.y = 3.5 * Math.cos(airProgress * Math.PI * 0.5);
      }
    }

    if (this._gameMode === 'doubles' && this._redPartner) {
      if (this._redPartnerAction.active) {
        this._redPartnerAction.elapsed += dt;
        updateCharacterAnimation(this._redPartner, this._redPartnerAction.state, this._redPartnerAction.elapsed);
        if (this._redPartnerAction.elapsed >= this._redPartnerAction.duration) {
          this._redPartnerAction.active = false;
        }
      } else {
        this._redPartnerAnimClock += dt;
        const baseState = redPartnerMoving ? 'run' : this._getAiReadyState('red');
        updateCharacterAnimation(this._redPartner, baseState, this._redPartnerAnimClock);
      }
      if (this._aiBuffState.redPartner.airTimer > 0) {
        const dur = Math.max(0.1, this._aiBuffState.redPartner.airDur || 0.65);
        const airProgress = clamp(1 - this._aiBuffState.redPartner.airTimer / dur, 0, 1);
        this._redPartner.joints.root.position.y = 3.5 * Math.cos(airProgress * Math.PI * 0.5);
      }
    }
  }

  /**
   * 랠리 녹화를 초기화하고 서브 출발 시점의 첫 스냅샷을 저장합니다.
   */
  _beginRallyRecording() {
    this._rallyFrames = [];
    this._rallyTime = 0;
    this._lastRecordTime = -HIGHLIGHT_RECORD_INTERVAL;
    this._recordRallyFrame(true);
  }

  /**
   * 현재 랠리의 블루·레드 캐릭터와 셔틀콕 상태를 스냅샷으로 저장합니다.
   */
  _recordRallyFrame(force = false) {
    if (!this._bluePlayer || !this._redPlayer || !this._shuttlecock) {
      return;
    }
    if (!force && this._rallyTime - this._lastRecordTime < HIGHLIGHT_RECORD_INTERVAL) {
      return;
    }
    this._lastRecordTime = this._rallyTime;

    const bp = this._bluePlayer.group.position;
    const rp = this._redPlayer.group.position;
    const sq = this._shuttlecock.group.quaternion;
    let blueBaseState = 'idle';
    if (this._jumpTimer > 0) {
      blueBaseState = 'jumpReady';
    } else if (this._lastBlueMoving && !this._isCharging) {
      blueBaseState = 'run';
    }
    const blueActionState = this._blueAction.active ? this._blueAction.state : blueBaseState;
    const blueActionElapsed = this._blueAction.active
      ? this._blueAction.elapsed
      : this._blueAnimClock;
    const redActionState = this._redAction.active
      ? this._redAction.state
      : (this._lastRedMoving ? 'run' : 'idle');
    const redActionElapsed = this._redAction.active
      ? this._redAction.elapsed
      : this._redAnimClock;

    if (this._rallyFrames.length >= HIGHLIGHT_MAX_FRAMES) {
      this._rallyFrames.shift();
    }

    const bluePartnerState = this._bluePartnerAction.active
      ? this._bluePartnerAction.state
      : (this._lastBluePartnerMoving ? 'run' : 'idle');
    const bluePartnerElapsed = this._bluePartnerAction.active
      ? this._bluePartnerAction.elapsed
      : this._bluePartnerAnimClock;
    const redPartnerState = this._redPartnerAction.active
      ? this._redPartnerAction.state
      : (this._lastRedPartnerMoving ? 'run' : 'idle');
    const redPartnerElapsed = this._redPartnerAction.active
      ? this._redPartnerAction.elapsed
      : this._redPartnerAnimClock;

    this._rallyFrames.push({
      t: this._rallyTime,
      blue: {
        x: bp.x,
        z: bp.z,
        rootY: this._bluePlayer.joints.root.position.y,
        actionState: blueActionState,
        actionElapsed: blueActionElapsed,
        jumpTimer: this._jumpTimer,
        diveTimer: this._diveTimer,
        diveDirX: this._diveDirX,
        diveDirZ: this._diveDirZ,
        diveElapsed: this._diveElapsed,
      },
      red: {
        x: rp.x,
        z: rp.z,
        actionState: redActionState,
        actionElapsed: redActionElapsed,
      },
      bluePartner: this._gameMode === 'doubles' && this._bluePartner
        ? {
          x: this._bluePartner.group.position.x,
          z: this._bluePartner.group.position.z,
          actionState: bluePartnerState,
          actionElapsed: bluePartnerElapsed,
        }
        : null,
      redPartner: this._gameMode === 'doubles' && this._redPartner
        ? {
          x: this._redPartner.group.position.x,
          z: this._redPartner.group.position.z,
          actionState: redPartnerState,
          actionElapsed: redPartnerElapsed,
        }
        : null,
      shuttle: {
        x: this._shuttlePos.x,
        y: this._shuttlePos.y,
        z: this._shuttlePos.z,
        qx: sq.x,
        qy: sq.y,
        qz: sq.z,
        qw: sq.w,
      },
      hitter: this._trajLastHitter,
      shot: this._trajLastShot,
    });
  }

  /**
   * 종료된 랠리 스냅샷을 하이라이트 리플레이 데이터로 확정합니다.
   */
  _finalizeHighlight() {
    if (this._rallyFrames.length < HIGHLIGHT_MIN_FRAMES) {
      return;
    }
    const baseT = this._rallyFrames[0].t;
    const frames = baseT > 0
      ? this._rallyFrames.map((frame) => ({ ...frame, t: frame.t - baseT }))
      : this._rallyFrames.slice();
    const duration = frames[frames.length - 1].t;
    if (duration <= 0.05) {
      return;
    }
    this._lastHighlight = {
      frames,
      duration,
      lastShot: this._trajLastShot,
    };
    this._matchHighlights.push({ ...this._lastHighlight });
  }

  /**
   * 하이라이트 배너·레터박스·슬로우모션 표시 여부를 갱신합니다.
   */
  _setReplayHudVisible(visible, isSlowMo) {
    if (this._replayBannerEl) {
      this._replayBannerEl.classList.toggle('hidden', !visible);
    }
    if (this._letterboxTopEl) {
      this._letterboxTopEl.classList.toggle('hidden', !visible);
    }
    if (this._letterboxBottomEl) {
      this._letterboxBottomEl.classList.toggle('hidden', !visible);
    }
    if (this._replaySlowEl) {
      this._replaySlowEl.style.display = visible && isSlowMo ? '' : 'none';
      if (visible && isSlowMo) {
        this._replaySlowEl.textContent = 'SLOW-MO 0.35x';
      }
    }
  }

  /**
   * 지정한 리플레이 시간(targetTime)을 감싸는 인접 프레임 쌍과 보간 비율을 반환합니다.
   */
  _findHighlightBracket(frames, targetTime) {
    if (!frames || frames.length === 0) {
      return null;
    }
    if (frames.length === 1 || targetTime <= frames[0].t) {
      return { a: frames[0], b: frames[0], alpha: 0 };
    }
    const lastIdx = frames.length - 1;
    if (targetTime >= frames[lastIdx].t) {
      return { a: frames[lastIdx], b: frames[lastIdx], alpha: 0 };
    }
    let lo = 0;
    let hi = lastIdx;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].t <= targetTime) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const a = frames[lo];
    const b = frames[hi];
    const span = b.t - a.t;
    const alpha = span > 1e-6 ? clamp((targetTime - a.t) / span, 0, 1) : 0;
    return { a, b, alpha };
  }

  /**
   * 경기 종료 후 경기 전체 랠리를 순서대로 하이라이트 리플레이합니다.
   */
  _startMatchHighlight() {
    if (!this._matchHighlights || this._matchHighlights.length === 0) {
      this._renderMatchOverOverlay();
      return;
    }
    this._startHighlight(this._matchHighlights);
  }

  /**
   * 지정한 랠리 목록(기본: 마지막 랠리)의 TV 중계식 다각도 하이라이트 리플레이를 시작합니다.
   */
  _startHighlight(playlist = null) {
    const clips = Array.isArray(playlist) && playlist.length > 0
      ? playlist
      : (this._lastHighlight ? [this._lastHighlight] : []);
    const firstClip = clips[0];
    if (!firstClip || !firstClip.frames.length || !this._camera || !this._controls) {
      return;
    }
    this._highlightReturnPhase = this._phase === 'MATCH_OVER' ? 'MATCH_OVER' : 'SERVE_WAIT';
    this._phase = 'HIGHLIGHT';
    this._pauseTimer = 0;
    this._aiServeTimer = 0;
    this._jumpTimer = 0;
    this._diveTimer = 0;
    this._diveElapsed = 0;
    this._diveHitDone = false;
    this._serveCamFollow = false;
    this._cameraTransition = null;
    this._clearChargeState();
    this._clearCallBadge();

    if (this._overlayEl) {
      this._overlayEl.classList.add('hidden');
    }
    if (this._scoreboardEl) {
      this._scoreboardEl.classList.add('hidden');
    }
    if (this._targetRing) {
      this._targetRing.visible = false;
    }
    if (this._playerRing) {
      this._playerRing.visible = false;
    }
    this._controls.enabled = false;

    const firstFrame = firstClip.frames[0];
    this._highlight = {
      playlist: clips,
      clipIndex: 0,
      data: firstClip,
      time: 0,
      endHoldElapsed: 0,
      cutIndex: 0,
      cutElapsed: 0,
      cutMode: HIGHLIGHT_CUT_MODES[0],
      sideSign: 1,
      lastHitter: firstFrame.hitter,
      inClimax: false,
      climaxRealElapsed: 0,
      snapCamera: true,
    };

    if (this._replayTitleEl) {
      this._replayTitleEl.textContent = clips.length > 1
        ? `경기 전체 하이라이트 (1/${clips.length})`
        : '하이라이트 리플레이';
    }
    this._clearShuttleParticles();
    const startSlowMo = firstClip.duration <= HIGHLIGHT_CLIMAX_WINDOW;
    this._setReplayHudVisible(true, startSlowMo);
    this._updateHighlight(0);
  }

  /**
   * 하이라이트 리플레이를 종료하고 원래 경기 흐름 및 경기 시점 카메라로 복귀합니다.
   */
  _stopHighlight() {
    if (this._phase !== 'HIGHLIGHT') {
      return;
    }
    this._highlight = null;
    this._setReplayHudVisible(false, false);

    if (this._controls) {
      this._controls.enabled = true;
    }
    if (this._camera && Math.abs(this._camera.fov - CAMERA_FOV) > 0.01) {
      this._camera.fov = CAMERA_FOV;
      this._camera.updateProjectionMatrix();
    }
    if (this._playerRing) {
      this._playerRing.visible = true;
    }

    this._currentPresetId = CAMERA_PRESETS[0].id;
    this._camButtons.forEach((btn) => {
      const active = btn.dataset.preset === this._currentPresetId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    this._serveCamFollow = false;
    this._cameraTransition = null;
    if (this._camera && this._controls) {
      this._applyPresetImmediate(CAMERA_PRESETS[0]);
    }

    const returnToMatchOver = this._highlightReturnPhase === 'MATCH_OVER' || Boolean(this._matchWinner);
    this._highlightReturnPhase = 'SERVE_WAIT';
    if (returnToMatchOver) {
      if (this._scoreboardEl) {
        this._scoreboardEl.classList.remove('hidden');
      }
      this._phase = 'MATCH_OVER';
      this._renderMatchOverOverlay();
    } else {
      if (this._scoreboardEl) {
        this._scoreboardEl.classList.remove('hidden');
      }
      this._prepareServe(this._servingSide);
    }
  }

  /**
   * 두 프레임 스냅샷을 선형/쿼터니언 slerp 보간해 캐릭터와 셔틀콕에 복원합니다.
   */
  _applyHighlightFrame(a, b, alpha) {
    const pick = alpha < 0.5 ? a : b;

    if (this._bluePlayer) {
      const bx = lerp(a.blue.x, b.blue.x, alpha);
      const bz = lerp(a.blue.z, b.blue.z, alpha);
      this._bluePlayer.group.position.set(bx, 0, bz);

      const sameBlueState = a.blue.actionState === b.blue.actionState
        && b.blue.actionElapsed >= a.blue.actionElapsed;
      const blueState = sameBlueState ? a.blue.actionState : pick.blue.actionState;
      const blueElapsed = sameBlueState
        ? lerp(a.blue.actionElapsed, b.blue.actionElapsed, alpha)
        : pick.blue.actionElapsed;
      updateCharacterAnimation(this._bluePlayer, blueState, blueElapsed);

      const rootY = lerp(a.blue.rootY, b.blue.rootY, alpha);
      const jumpTimer = lerp(a.blue.jumpTimer, b.blue.jumpTimer, alpha);
      if (jumpTimer > 0 && blueState !== 'jumpSmash') {
        const jumpProgress = clamp(1 - jumpTimer / JUMP_DURATION, 0, 1);
        const tuck = Math.sin(jumpProgress * Math.PI);
        this._bluePlayer.joints.root.position.y = rootY;
        this._bluePlayer.joints.leftLeg.rotation.x = JUMP_LEG_LEFT_ROT_X * tuck;
        this._bluePlayer.joints.rightLeg.rotation.x = JUMP_LEG_RIGHT_ROT_X * tuck;
      } else {
        this._bluePlayer.joints.root.position.y = rootY;
      }

      if (pick.blue.diveTimer > 0) {
        const diveElapsed = a.blue.diveTimer > 0 && b.blue.diveTimer > 0
          ? lerp(a.blue.diveElapsed, b.blue.diveElapsed, alpha)
          : pick.blue.diveElapsed;
        const diveYaw = Math.atan2(pick.blue.diveDirX, pick.blue.diveDirZ);
        const yawDelta = shortestAngleDiff(BLUE_FACING_Y, diveYaw);
        if (diveElapsed <= DIVE_LUNGE_DURATION) {
          const turnIn = easeOutQuad(clamp(diveElapsed / DIVE_TURN_IN_DURATION, 0, 1));
          this._bluePlayer.group.rotation.y = BLUE_FACING_Y + yawDelta * turnIn;
        } else {
          const recoverT = clamp(
            (diveElapsed - DIVE_LUNGE_DURATION) / Math.max(0.01, DIVE_DURATION - DIVE_LUNGE_DURATION),
            0,
            1,
          );
          this._bluePlayer.group.rotation.y = BLUE_FACING_Y + yawDelta * (1 - easeOutQuad(recoverT));
        }
      } else {
        this._bluePlayer.group.rotation.y = BLUE_FACING_Y;
      }
    }

    if (this._redPlayer) {
      const rx = lerp(a.red.x, b.red.x, alpha);
      const rz = lerp(a.red.z, b.red.z, alpha);
      this._redPlayer.group.position.set(rx, 0, rz);

      const sameRedState = a.red.actionState === b.red.actionState
        && b.red.actionElapsed >= a.red.actionElapsed;
      const redState = sameRedState ? a.red.actionState : pick.red.actionState;
      const redElapsed = sameRedState
        ? lerp(a.red.actionElapsed, b.red.actionElapsed, alpha)
        : pick.red.actionElapsed;
      updateCharacterAnimation(this._redPlayer, redState, redElapsed);
    }

    if (this._bluePartner && a.bluePartner && b.bluePartner) {
      const bpx = lerp(a.bluePartner.x, b.bluePartner.x, alpha);
      const bpz = lerp(a.bluePartner.z, b.bluePartner.z, alpha);
      this._bluePartner.group.position.set(bpx, 0, bpz);
      const sameState = a.bluePartner.actionState === b.bluePartner.actionState
        && b.bluePartner.actionElapsed >= a.bluePartner.actionElapsed;
      const state = sameState ? a.bluePartner.actionState : pick.bluePartner.actionState;
      const elapsed = sameState
        ? lerp(a.bluePartner.actionElapsed, b.bluePartner.actionElapsed, alpha)
        : pick.bluePartner.actionElapsed;
      updateCharacterAnimation(this._bluePartner, state, elapsed);
    }

    if (this._redPartner && a.redPartner && b.redPartner) {
      const rpx = lerp(a.redPartner.x, b.redPartner.x, alpha);
      const rpz = lerp(a.redPartner.z, b.redPartner.z, alpha);
      this._redPartner.group.position.set(rpx, 0, rpz);
      const sameState = a.redPartner.actionState === b.redPartner.actionState
        && b.redPartner.actionElapsed >= a.redPartner.actionElapsed;
      const state = sameState ? a.redPartner.actionState : pick.redPartner.actionState;
      const elapsed = sameState
        ? lerp(a.redPartner.actionElapsed, b.redPartner.actionElapsed, alpha)
        : pick.redPartner.actionElapsed;
      updateCharacterAnimation(this._redPartner, state, elapsed);
    }

    if (this._shuttlecock) {
      const sx = lerp(a.shuttle.x, b.shuttle.x, alpha);
      const sy = lerp(a.shuttle.y, b.shuttle.y, alpha);
      const sz = lerp(a.shuttle.z, b.shuttle.z, alpha);
      this._shuttlePos.set(sx, sy, sz);
      this._shuttlecock.group.position.copy(this._shuttlePos);

      this._tmpReplayQuatA.set(a.shuttle.qx, a.shuttle.qy, a.shuttle.qz, a.shuttle.qw).normalize();
      this._tmpReplayQuatB.set(b.shuttle.qx, b.shuttle.qy, b.shuttle.qz, b.shuttle.qw).normalize();
      this._shuttlecock.group.quaternion.slerpQuaternions(this._tmpReplayQuatA, this._tmpReplayQuatB, alpha);
    }

    return pick;
  }

  /**
   * 현재 하이라이트 앵글 모드에 따라 시네마틱 카메라 위치와 시선 목표를 계산합니다.
   */
  _computeHighlightCamera(hl, frame, remaining) {
    const pos = this._tmpReplayCamPos;
    const target = this._tmpReplayTarget;
    const shuttle = this._shuttlePos;
    const cutT = hl.cutElapsed;
    const sign = hl.sideSign;

    if (hl.cutMode === 'climaxZoom') {
      const climaxProgress = clamp(1 - Math.max(0, remaining) / HIGHLIGHT_CLIMAX_WINDOW, 0, 1);
      const radius = lerp(HIGHLIGHT_CLIMAX_RADIUS + 0.6, HIGHLIGHT_CLIMAX_RADIUS, easeOutCubic(climaxProgress));
      const baseAngle = sign > 0 ? 0.55 : Math.PI - 0.55;
      const orbitAngle = baseAngle + hl.climaxRealElapsed * 0.22 * sign;
      const focusY = clamp(shuttle.y * 0.65, 0.55, 1.85);

      pos.set(
        shuttle.x * 0.45 + Math.cos(orbitAngle) * radius,
        Math.max(HIGHLIGHT_MIN_CAM_Y, lerp(HIGHLIGHT_CLIMAX_Y + 0.35, HIGHLIGHT_CLIMAX_Y, climaxProgress)),
        shuttle.z * 0.6 + Math.sin(orbitAngle) * radius,
      );
      target.set(shuttle.x * 0.7, focusY, shuttle.z * 0.8);
      return lerp(CAMERA_FOV, HIGHLIGHT_FOV_CLIMAX, easeOutCubic(climaxProgress));
    }

    if (hl.cutMode === 'sideOrbit') {
      // 네트 옆 사선에서 아주 천천히 패닝하며 공과 선수를 안정적으로 따라갑니다.
      pos.set(
        sign * HIGHLIGHT_SIDE_X,
        HIGHLIGHT_SIDE_Y,
        clamp(shuttle.z * 0.32 + 1.2, -3.2, 3.8),
      );
      target.set(shuttle.x * 0.35, clamp(lerp(0.9, shuttle.y, 0.35), 0.8, 1.9), shuttle.z * 0.45);
      return CAMERA_FOV;
    }

    // 코트 상공 스윕 (broadcastSweep)
    const baseAngle = sign > 0 ? 0.68 : Math.PI - 0.68;
    const angle = baseAngle + cutT * 0.14 * sign;
    pos.set(
      Math.cos(angle) * HIGHLIGHT_SWEEP_RADIUS,
      HIGHLIGHT_SWEEP_Y,
      Math.sin(angle) * HIGHLIGHT_SWEEP_RADIUS,
    );
    target.set(shuttle.x * 0.3, clamp(lerp(0.95, shuttle.y, 0.25), 0.8, 1.85), shuttle.z * 0.3);
    return CAMERA_FOV;
  }

  /**
   * 하이라이트 재생 시간·슬로우 모션·다각도 카메라 전환을 매 프레임 갱신합니다.
   */
  _updateHighlight(dt) {
    const hl = this._highlight;
    if (!hl || !this._camera || !this._controls) {
      return;
    }

    const duration = hl.data.duration;
    const remainingBefore = duration - hl.time;
    const isSlowMo = remainingBefore <= HIGHLIGHT_CLIMAX_WINDOW;
    const speed = isSlowMo ? HIGHLIGHT_SLOWMO_SPEED : HIGHLIGHT_NORMAL_SPEED;

    if (hl.time < duration) {
      hl.time = Math.min(duration, hl.time + dt * speed);
    } else {
      hl.endHoldElapsed += dt;
      if (hl.endHoldElapsed >= HIGHLIGHT_END_HOLD_DURATION) {
        if (hl.playlist && hl.clipIndex + 1 < hl.playlist.length) {
          hl.clipIndex += 1;
          const nextClip = hl.playlist[hl.clipIndex];
          hl.data = nextClip;
          hl.time = 0;
          hl.endHoldElapsed = 0;
          hl.cutIndex = 0;
          hl.cutElapsed = 0;
          hl.cutMode = HIGHLIGHT_CUT_MODES[0];
          hl.lastHitter = nextClip.frames[0].hitter;
          hl.inClimax = false;
          hl.climaxRealElapsed = 0;
          hl.snapCamera = true;
          this._clearShuttleParticles();
          if (this._replayTitleEl) {
            this._replayTitleEl.textContent = `경기 전체 하이라이트 (${hl.clipIndex + 1}/${hl.playlist.length})`;
          }
          return;
        }
        this._stopHighlight();
        return;
      }
    }

    const remaining = duration - hl.time;
    const inClimax = remaining <= HIGHLIGHT_CLIMAX_WINDOW;
    this._setReplayHudVisible(true, inClimax);

    const bracket = this._findHighlightBracket(hl.data.frames, hl.time);
    if (!bracket) {
      this._stopHighlight();
      return;
    }

    const frame = this._applyHighlightFrame(bracket.a, bracket.b, bracket.alpha);
    const shuttleMoved = this._tmpDir.subVectors(bracket.b.shuttle, bracket.a.shuttle);
    const hlFlightActive = hl.time < duration && shuttleMoved.lengthSq() > 1e-6;
    if (hlFlightActive) {
      this._tmpDir.normalize();
    }
    this._updateShuttleParticles(
      dt * speed,
      hlFlightActive ? frame.shot : null,
      this._shuttlecock ? this._shuttlecock.group.position : null,
      this._tmpDir,
    );

    if (inClimax) {
      if (!hl.inClimax) {
        hl.inClimax = true;
        hl.cutMode = 'climaxZoom';
        hl.cutElapsed = 0;
        hl.climaxRealElapsed = 0;
      }
      hl.climaxRealElapsed += dt;
      hl.cutElapsed += dt;
    } else {
      hl.cutElapsed += dt;
      if (hl.cutElapsed >= HIGHLIGHT_CUT_INTERVAL) {
        hl.cutIndex += 1;
        hl.cutElapsed = 0;
        hl.cutMode = HIGHLIGHT_CUT_MODES[hl.cutIndex % HIGHLIGHT_CUT_MODES.length];
      }
    }
    hl.lastHitter = frame.hitter;

    const targetFov = this._computeHighlightCamera(hl, frame, remaining);
    if (hl.snapCamera) {
      this._camera.position.copy(this._tmpReplayCamPos);
      this._controls.target.copy(this._tmpReplayTarget);
      hl.snapCamera = false;
    } else {
      const followAlpha = Math.min(1, dt * HIGHLIGHT_CAM_FOLLOW_SPEED);
      this._camera.position.lerp(this._tmpReplayCamPos, followAlpha);
      this._controls.target.lerp(this._tmpReplayTarget, followAlpha);
    }
    this._camera.lookAt(this._controls.target);

    if (Math.abs(this._camera.fov - targetFov) > 0.01) {
      this._camera.fov = targetFov;
      this._camera.updateProjectionMatrix();
    }
  }

  /**
   * WebGL 미지원 시 뷰포트 안에 안내 문구를 표시합니다.
   */
  _renderFallbackMessage(title, detail) {
    if (!this._viewport) {
      return;
    }
    this._viewport.innerHTML = '';
    this._viewport.appendChild(this._createNoticeBox(title, detail, false));
  }

  /**
   * WebGL 컨텍스트 손실 시 안내 오버레이를 띄웁니다.
   */
  _showContextLostOverlay() {
    if (!this._viewport || this._contextBanner) {
      return;
    }
    const overlay = this._createNoticeBox(
      '그래픽 연결이 일시 중단되었습니다',
      '브라우저의 WebGL 컨텍스트가 손실되었습니다. 잠시 기다리거나 게임을 다시 열어 주세요.',
      true,
    );
    this._contextBanner = overlay;
    this._viewport.appendChild(overlay);
  }

  /**
   * WebGL 컨텍스트 복구 시 안내 오버레이를 제거합니다.
   */
  _hideContextLostOverlay() {
    if (this._contextBanner && this._contextBanner.parentNode) {
      this._contextBanner.parentNode.removeChild(this._contextBanner);
    }
    this._contextBanner = null;
  }

  /**
   * 안내 메시지 DOM 박스를 생성합니다.
   */
  _createNoticeBox(title, detail, isOverlay) {
    const box = document.createElement('div');
    if (isOverlay) {
      box.style.position = 'absolute';
      box.style.inset = '0';
      box.style.zIndex = '20';
      box.style.background = 'rgba(5, 11, 18, 0.88)';
    }
    box.style.width = '100%';
    box.style.height = '100%';
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.gap = '10px';
    box.style.padding = '24px';
    box.style.textAlign = 'center';
    box.style.color = '#e2e8f0';

    const titleEl = document.createElement('div');
    titleEl.style.fontSize = '1.05rem';
    titleEl.style.fontWeight = '800';
    titleEl.textContent = title;

    const detailEl = document.createElement('div');
    detailEl.style.fontSize = '0.86rem';
    detailEl.style.color = '#94a3b8';
    detailEl.style.maxWidth = '420px';
    detailEl.style.lineHeight = '1.5';
    detailEl.textContent = detail;

    box.appendChild(titleEl);
    box.appendChild(detailEl);
    return box;
  }

  /**
   * 매 프레임 게임 상태·물리·애니메이션·카메라 보간·렌더링을 수행합니다.
   */
  _animate(now) {
    if (!this._mounted || !this._renderer || !this._scene || !this._camera) {
      return;
    }

    const rawDelta = (now - this._lastTimestamp) * 0.001;
    this._lastTimestamp = now;
    const dt = Math.max(0, Math.min(rawDelta, MAX_FRAME_DELTA));
    this._elapsed += dt;

    // 판정 배지 자동 숨김 타이머
    if (this._callBadgeTimer > 0) {
      this._callBadgeTimer -= dt;
      if (this._callBadgeTimer <= 0 && this._callBadgeEl) {
        this._callBadgeEl.textContent = '';
        this._callBadgeEl.classList.remove('active', 'show', 'good', 'warn', 'bad');
      }
    }

    // 하이라이트 리플레이 중에는 전용 시네마틱 카메라와 프레임 보간으로 렌더합니다.
    if (this._phase === 'HIGHLIGHT') {
      this._updateHighlight(dt);
      this._renderer.render(this._scene, this._camera);
      this._rafId = requestAnimationFrame((nextNow) => this._animate(nextNow));
      return;
    }

    // 카메라 프리셋 전환 보간 및 서브 시점 추종
    if (this._cameraTransition) {
      const tr = this._cameraTransition;
      if (tr.followServeBlue && this._bluePlayer) {
        const bp = this._bluePlayer.group.position;
        tr.toPos.set(
          bp.x + SERVE_CAM_OFFSET_X,
          SERVE_CAM_Y,
          bp.z + SERVE_CAM_OFFSET_Z,
        );
      }
      tr.elapsed += dt;
      const alpha = easeOutCubic(tr.elapsed / tr.duration);
      this._camera.position.lerpVectors(tr.fromPos, tr.toPos, alpha);
      this._controls.target.lerpVectors(tr.fromTarget, tr.toTarget, alpha);
      if (tr.elapsed >= tr.duration) {
        this._cameraTransition = null;
      }
    } else if (
      this._serveCamFollow
      && this._phase === 'SERVE_WAIT'
      && this._servingSide === 'blue'
      && !(this._gameMode === 'doubles' && this._blueServerIndex === 1)
      && this._bluePlayer
    ) {
      const bp = this._bluePlayer.group.position;
      const followAlpha = Math.min(1, dt * SERVE_CAM_FOLLOW_SPEED);
      this._tmpCamGoal.set(
        bp.x + SERVE_CAM_OFFSET_X,
        SERVE_CAM_Y,
        bp.z + SERVE_CAM_OFFSET_Z,
      );
      this._camera.position.lerp(this._tmpCamGoal, followAlpha);
      this._controls.target.lerp(this._serveCamTargetVec, followAlpha);
    }

    // 차지 게이지 및 A/D 좌우 조준 갱신 (조준 키를 떼어도 해당 차지/점프 동안 마지막 조준 방향 유지)
    if (this._isCharging) {
      this._chargeRatio = clamp(this._chargeRatio + dt / CHARGE_FULL_DURATION, 0, 1);
      const aimInput = Math.sign(this._getMoveInput().moveX);
      if (aimInput !== 0) {
        this._aimDirX = aimInput;
      }
      this._updateChargeHud();
    }

    // 공중 점프 타이머 진행 (착지 시 점프 차지 자동 해제)
    if (this._jumpTimer > 0) {
      this._jumpTimer = Math.max(0, this._jumpTimer - dt);
      if (this._jumpTimer <= 0) {
        if (this._chargingKey === ';') {
          this._clearChargeState();
        }
        this._updateChargeHud();
      }
    }

    // 플레이어 및 AI 이동
    const {
      blueMoving,
      redMoving,
      bluePartnerMoving,
      redPartnerMoving,
    } = this._updatePlayersMovement(dt);
    this._lastBlueMoving = blueMoving;
    this._lastRedMoving = redMoving;
    this._lastBluePartnerMoving = bluePartnerMoving;
    this._lastRedPartnerMoving = redPartnerMoving;

    // 게임 진행 상태별 업데이트
    if (this._phase === 'MENU' || this._phase === 'MATCH_OVER') {
      if (this._shuttlecock) {
        const floatOffset = Math.sin(this._elapsed * SHUTTLECOCK_FLOAT_SPEED) * SHUTTLECOCK_FLOAT_AMP;
        const tiltOffset = Math.sin(this._elapsed * SHUTTLECOCK_TILT_SPEED) * SHUTTLECOCK_TILT_SWAY;
        this._shuttlecock.group.position.set(0, SHUTTLECOCK_MENU_Y + floatOffset, 0);
        this._shuttlecock.group.rotation.set(
          Math.cos(this._elapsed * SHUTTLECOCK_ROLL_SPEED) * SHUTTLECOCK_ROLL_SWAY,
          this._elapsed * SHUTTLECOCK_SPIN_SPEED,
          SHUTTLECOCK_TILT_BASE + tiltOffset,
        );
      }
      if (this._targetRing) {
        this._targetRing.visible = false;
      }
    } else if (this._phase === 'SERVE_WAIT') {
      this._syncServeShuttlePos();
      const { side, isPartner } = this._getCurrentServerInfo();
      const isAiServer = side === 'red' || (side === 'blue' && isPartner);
      if (isAiServer) {
        this._aiServeTimer += dt;
        if (this._aiServeTimer >= AI_SERVE_DELAY) {
          let hitterKey = 'red';
          if (side === 'blue') {
            hitterKey = 'bluePartner';
          } else if (isPartner) {
            hitterKey = 'redPartner';
          }
          const targetSideSign = side === 'blue' ? -1 : 1;
          const serverColorId = this._getAiColorId(hitterKey);
          const badgePrefix = side === 'blue' ? '팀원' : 'AI';
          if (
            this._abilitiesEnabled
            && serverColorId === 'blue'
            && this._aiAbilityUses[hitterKey] > 0
            && Math.random() < 0.45
          ) {
            this._aiAbilityUses[hitterKey] -= 1;
            const expectedXSign = -this._getServeLayout(side).serveXSign;
            const courtHalfWidth = this._gameMode === 'doubles' ? COURT_DOUBLES_HALF_WIDTH : COURT_HALF_WIDTH;
            const targetX = expectedXSign * lerp(0.25, courtHalfWidth - 0.2, Math.random());
            const targetZ = targetSideSign * lerp(SHORT_SERVICE_Z + 0.2, COURT_HALF_LENGTH - 0.25, Math.random());
            const serveShot = Math.random() < 0.5 ? 'shortServe' : 'longServe';
            const phantomAimX = expectedXSign * 0.6;
            this._phase = 'RALLY';
            this._launchShot(hitterKey, serveShot, this._shuttlePos, targetSideSign, phantomAimX);
            if (this._activeTraj) {
              this._activeTraj.targetX = targetX;
              this._activeTraj.targetZ = targetZ;
              this._trajNetHit = findNetCrossing(this._activeTraj);
            }
            this._hideTargetRingForShot = true;
            this._updateTargetRing();
            this._beginRallyRecording();
            this._showCallBadge(
              `${badgePrefix} ${PLAYER_ABILITY_DEFS.blue.name}!`,
              side === 'blue' ? 'good' : 'warn',
              CALL_BADGE_DURATION,
            );
          } else {
            const shot = Math.random() < AI_SERVE_LONG_RATIO ? 'longServe' : 'shortServe';
            const serveAimX = this._getServeLayout(side).diagonalAimX;
            this._phase = 'RALLY';
            this._launchShot(hitterKey, shot, this._shuttlePos, targetSideSign, serveAimX);
            this._beginRallyRecording();
            this._showCallBadge(`${badgePrefix} ${SHOT_LABELS[shot]}`, 'good', 1.0);
          }
        }
      }
    } else if (this._phase === 'RALLY') {
      this._rallyTime += dt;
      this._updateAbilityState(dt);
      this._tryDiveHit();
      this._updateRally(dt);
    } else if (this._phase === 'POINT_PAUSE') {
      this._pauseTimer -= dt;
      if (this._pauseTimer <= 0) {
        if (this._matchWinner) {
          this._phase = 'MATCH_OVER';
          if (this._matchHighlights.length > 0) {
            this._startMatchHighlight();
          } else {
            this._renderMatchOverOverlay();
          }
        } else {
          this._prepareServe(this._servingSide);
        }
      }
    }

    this._updateCharacterAnimations(dt, blueMoving, redMoving, bluePartnerMoving, redPartnerMoving);
    if (this._phase === 'RALLY') {
      this._recordRallyFrame(false);
    }
    if (this._isShuttleInvisible) {
      this._clearShuttleParticles();
    } else {
      const rallyParticleShot = this._phase === 'RALLY' && !this._inNetFall && this._activeTraj
        ? this._trajLastShot
        : null;
      this._updateShuttleParticles(dt, rallyParticleShot, this._shuttlePos, this._tmpDir);
    }
    this._updatePlayerRing();

    this._controls.update();
    this._renderer.render(this._scene, this._camera);
    this._rafId = requestAnimationFrame((nextNow) => this._animate(nextNow));
  }
}
