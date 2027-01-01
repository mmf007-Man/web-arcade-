// 배드민턴 코트 규격 및 경기 규칙 상수 (단위: m, 1 unit = 1m)
export const COURT_HALF_WIDTH = 2.59;
export const COURT_DOUBLES_HALF_WIDTH = 3.05;
export const COURT_HALF_LENGTH = 6.7;
export const SHORT_SERVICE_Z = 1.98;
export const BACK_LONG_SERVICE_Z = 5.94;
export const NET_HEIGHT = 1.04;
export const NET_HIT_START_Z = 0.05;
export const SHUTTLE_FLOOR_Y = 0.04;
export const MATCH_WIN_SCORE = 21;
export const MATCH_DEUCE_CAP = 30;

// 플레이어 이동 허용 범위 (블루 진영 +Z 기준, 레드 진영 -Z는 부호 반전하여 사용)
export const PLAYER_BOUNDS = {
  minX: -3.2,
  maxX: 3.2,
  minZ: 0.45,
  maxZ: 6.8,
};

// 차지 타격 판정 임계값 상수
const SERVE_MIN_CHARGE = 0.14;
const SERVE_MAX_CHARGE = 0.94;
const SERVE_LONG_CHARGE = 0.58;
const RALLY_MIN_CHARGE = 0.15;
const RALLY_MAX_CHARGE = 0.92;
const MAX_TIMING_ERROR = 0.6;
const PERFECT_TIMING_ERROR = 0.25;
const BACKHAND_SIDE_THRESHOLD = -0.15;
const BACKHAND_SMASH_MAX_Z = 2.15;
const WRONG_DIR_MIN_REL_X = 0.12;
const HIGH_CLEAR_MIN_SHUTTLE_Y = 0.25;
const DIVE_MAX_SHUTTLE_Y = 0.55;
const DIVE_MIN_DIST = 0.75;
const DEFAULT_SHUTTLE_Y = 1.5;

// 유효 기술 키 집합
const VALID_SERVE_SHOTS = new Set(['shortServe', 'longServe']);
const VALID_RALLY_SHOTS = new Set([
  'smash',
  'jumpSmash',
  'drive',
  'backhandSmash',
  'drop',
  'highClear',
  'hairpin',
]);

// 셔틀콕 비행 궤적 및 네트 탐색 상수
const NET_CROSS_SEARCH_STEPS = 20;
const TARGET_MAX_X = 2.48;
const AIM_TARGET_X = 2.42;
const AIM_INPUT_EPS = 0.05;
const DEFAULT_CROSS_RATIO = -0.3;
const DIVE_SIDE_MARGIN = 0.25;
const DIVE_MAX_X = COURT_HALF_WIDTH - DIVE_SIDE_MARGIN;
const DIVE_TARGET_ABS_Z = 1.15;
const MIN_ARC_LIFT = 0.08;
const DEFAULT_DRAG_EXP = 1.35;
const LONG_SERVE_DRAG_EXP = 1.32;
const DROP_NET_RATIO = 0.62;
const DROP_MIN_CONTACT_Z = SHORT_SERVICE_Z;
const DROP_MAX_CONTACT_Z = 6.37;
const DROP_CLEAR_NET_Y = 1.12;
const DROP_SHORT_NET_Y = 0.9;
const DROP_CTRL_Y = 2.05;
const DRIVE_CTRL_Y = 1.62;
const SHORT_SERVE_CTRL_Y = 2.0;

// 기술별 궤적 세부 규격 (targetAbsZ는 고정 목표 Z, distance는 타점 기준 전진 거리)
const SHOT_SPECS = {
  smash: {
    kind: 'line',
    duration: 0.36,
    peakY: null,
    targetAbsZ: 6.3,
    lineEase: 0.15,
    bounceH: 0.16,
    bounceDriftAbsZ: 0.08,
  },
  jumpSmash: {
    kind: 'line',
    duration: 0.32,
    peakY: null,
    targetAbsZ: 6.65,
    lineEase: 0.18,
    bounceH: 0.18,
    bounceDriftAbsZ: 0.08,
  },
  drive: {
    kind: 'bezier',
    duration: 0.42,
    peakY: DRIVE_CTRL_Y,
    targetAbsZ: 5.6,
    ctrlY: DRIVE_CTRL_Y,
    bounceH: 0.11,
    bounceDriftAbsZ: 0.06,
  },
  backhandSmash: {
    kind: 'line',
    duration: 0.52,
    peakY: null,
    targetAbsZ: 5.4,
    lineEase: 0.15,
    bounceH: 0.14,
    bounceDriftAbsZ: 0.07,
  },
  highClear: {
    kind: 'arc',
    duration: 1.05,
    peakY: 5.2,
    targetAbsZ: 5.8,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.12,
    bounceDriftAbsZ: 0.04,
  },
  drop: {
    kind: 'drop',
    duration: 0.68,
    peakY: DROP_CTRL_Y,
    targetAbsZ: 1.05,
    ctrlY: DROP_CTRL_Y,
    netRatio: DROP_NET_RATIO,
    bounceH: 0.08,
    bounceDriftAbsZ: 0.04,
  },
  hairpin: {
    kind: 'arc',
    duration: 0.74,
    peakY: 1.28,
    distance: 1.45,
    minTargetAbsZ: 0.85,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.06,
    bounceDriftAbsZ: 0.03,
  },
  dive: {
    kind: 'arc',
    duration: 1.05,
    peakY: 1.42,
    targetAbsZ: DIVE_TARGET_ABS_Z,
    shortestToNet: true,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.08,
    bounceDriftAbsZ: 0.04,
  },
  shortServe: {
    kind: 'arc',
    duration: 0.92,
    peakY: 1.28,
    targetAbsZ: 2.15,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.07,
    bounceDriftAbsZ: 0.04,
  },
  longServe: {
    kind: 'arc',
    duration: 1.55,
    peakY: 5.6,
    targetAbsZ: 6.2,
    dragExp: LONG_SERVE_DRAG_EXP,
    bounceH: 0.13,
    bounceDriftAbsZ: 0.05,
  },
  missHit: {
    kind: 'arc',
    duration: 1.58,
    peakY: 2.85,
    targetAbsZ: 3.8,
    forceCenterX: true,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.1,
    bounceDriftAbsZ: 0.03,
  },
  backhand: {
    kind: 'arc',
    duration: 1.52,
    peakY: 2.95,
    targetAbsZ: 3.8,
    forceCenterX: true,
    dragExp: DEFAULT_DRAG_EXP,
    bounceH: 0.1,
    bounceDriftAbsZ: 0.03,
  },
};

// 기술 식별자별 한글 표시 문구
export const SHOT_LABELS = {
  smash: '스매싱!',
  jumpSmash: '점프스매싱!',
  drive: '드라이브!',
  highClear: '하이클리어!',
  drop: '드롭',
  hairpin: '헤어핀',
  dive: '다이빙!',
  shortServe: '숏서브',
  longServe: '롱서브',
  missHit: '실타!',
  backhand: '백핸드',
  backhandSmash: '백핸드 스매시!',
};

/**
 * 숫자가 유한하면 그대로 반환하고, 아니면 기본값을 반환합니다.
 */
function toFinite(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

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
 * 2차 베지어 곡선의 t 시점 값을 계산합니다.
 */
function evalQuadBezier(p0, p1, p2, t) {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

/**
 * 결과 좌표를 outVec(Vector3 또는 일반 객체)에 기록해 반환합니다.
 */
function writeVec3(outVec, x, y, z) {
  if (outVec && typeof outVec.set === 'function') {
    outVec.set(x, y, z);
    return outVec;
  }
  if (outVec && typeof outVec === 'object') {
    outVec.x = x;
    outVec.y = y;
    outVec.z = z;
    return outVec;
  }
  return { x, y, z };
}

/**
 * 기술 결과 객체를 표준 형식으로 생성합니다.
 */
function createShotResult(shot, reason) {
  return {
    shot,
    label: SHOT_LABELS[shot] || SHOT_LABELS.highClear,
    reason,
  };
}

/**
 * 입력된 기술 키(intendedShot)와 차지·타이밍·조준 방향·셔틀 위치를 바탕으로 최종 발동 기술을 판정합니다.
 * params: { intendedShot, chargeRatio, timingError, shuttleRelX, shuttleRelZ, isBlue, aimDirX,
 *           playerZ, shuttleY, isServe, sideOffset, shuttleDist, isLeftHanded }
 * sideOffset 기준: 플레이어가 바라보는 방향에서 양수(+)는 포핸드, 음수(-)는 백핸드입니다.
 * 기본(오른손잡이)은 오른쪽이 포핸드(+), isLeftHanded가 true(왼손잡이)이면 왼쪽이 포핸드(+)가 됩니다.
 * sideOffset이 없으면 shuttleRelX(shuttle.x - player.x), isBlue(블루=-Z, 레드=+Z),
 * isLeftHanded로 환산합니다.
 */
export function resolveChargeShot(params = {}) {
  const intendedShot = params.intendedShot;
  const chargeRatio = clamp(toFinite(params.chargeRatio, 0), 0, 1);
  const timingError = clamp(toFinite(params.timingError, 0), 0, 1);
  const shuttleRelX = toFinite(params.shuttleRelX, 0);
  const shuttleRelZ = toFinite(params.shuttleRelZ, 0);
  const isBlue = params.isBlue !== false;
  const aimDirX = toFinite(params.aimDirX, 0);
  const shuttleY = toFinite(params.shuttleY, DEFAULT_SHUTTLE_Y);
  const isServe = params.isServe === true;

  // 블루는 -Z를 바라보므로 월드 +X가 기본 포핸드(+), 레드는 +Z를 바라보므로 월드 -X가 기본 포핸드(+)입니다.
  // 왼손잡이(isLeftHanded === true)는 좌우 기준을 반전해 왼쪽이 포핸드(+), 오른쪽이 백핸드(-)가 됩니다.
  const facingSign = isBlue ? 1 : -1;
  const handSign = params.isLeftHanded === true ? -1 : 1;
  const sideOffset = Number.isFinite(params.sideOffset)
    ? params.sideOffset
    : shuttleRelX * facingSign * handSign;

  // 차지 중 A/D 조준 방향(aimDirX)이 셔틀 상대 위치(shuttleRelX)와 반대이면 백핸드 판정 대상입니다.
  const isWrongAim = Math.abs(aimDirX) > 0
    && Math.abs(shuttleRelX) > WRONG_DIR_MIN_REL_X
    && aimDirX * shuttleRelX < 0;

  const shuttleDist = Number.isFinite(params.shuttleDist)
    ? params.shuttleDist
    : Math.hypot(shuttleRelX, shuttleRelZ);

  // 1) 서브 판정: 입력한 서브 기술을 그대로 발동합니다.
  if (isServe) {
    const serveShot = VALID_SERVE_SHOTS.has(intendedShot)
      ? intendedShot
      : (chargeRatio < SERVE_LONG_CHARGE ? 'shortServe' : 'longServe');
    return createShotResult(serveShot, '서브');
  }

  // 2) 랠리 중 타이밍 빗나감 -> 실타 (단, 헤어핀은 타점 타이밍과 무관하게 실타 예외)
  if (intendedShot !== 'hairpin' && timingError > MAX_TIMING_ERROR) {
    return createShotResult('missHit', '타이밍 빗나감');
  }

  // 3) 공이 백핸드 쪽(-0.15 미만)에 있거나 A/D 조준 방향이 공 위치와 반대일 때 -> 백핸드
  //    (네트 코앞 스매싱은 백핸드 스매시, 헤어핀·하이클리어·드롭은 백핸드·방향전환 상황에서도 정상 기술로 발동)
  if (
    intendedShot !== 'hairpin'
    && intendedShot !== 'highClear'
    && intendedShot !== 'drop'
    && (sideOffset < BACKHAND_SIDE_THRESHOLD || isWrongAim)
  ) {
    const absPlayerZ = Math.abs(toFinite(params.playerZ, 0));
    if (intendedShot === 'smash' && absPlayerZ <= BACKHAND_SMASH_MAX_Z) {
      return createShotResult('backhandSmash', '네트 앞 백핸드 스매시');
    }
    return createShotResult('backhand', '백핸드 리시브');
  }

  const qualityReason = timingError <= PERFECT_TIMING_ERROR ? 'perfect' : 'good';
  const resolvedShot = VALID_RALLY_SHOTS.has(intendedShot) ? intendedShot : 'highClear';

  // 4) 스매싱 카운터: 상대 스매싱을 스매시(J)로 받아치면 빠르고 낮은 드라이브 발동
  const incomingShot = params.incomingShot;
  const isIncomingSmash = incomingShot === 'smash'
    || incomingShot === 'jumpSmash'
    || incomingShot === 'backhandSmash';
  if (resolvedShot === 'smash' && isIncomingSmash) {
    return createShotResult('drive', '스매시 카운터 드라이브');
  }

  // 5) 하이클리어·헤어핀 예외: 낮은 콕도 다이빙으로 바뀌지 않고 의도한 기술로 발동합니다.
  if (resolvedShot === 'highClear' && shuttleY >= HIGH_CLEAR_MIN_SHUTTLE_Y) {
    return createShotResult('highClear', qualityReason);
  }
  if (resolvedShot === 'hairpin') {
    return createShotResult('hairpin', qualityReason);
  }

  // 5) 그 외 기술에서 매우 낮고 먼 공 -> 긴급 다이빙 수비
  if (shuttleY < DIVE_MAX_SHUTTLE_Y && shuttleDist > DIVE_MIN_DIST) {
    return createShotResult('dive', '긴급 다이빙 수비');
  }

  // 6) 정상 판정: 플레이어가 입력한 기술 키를 그대로 발동합니다.
  return createShotResult(resolvedShot, qualityReason);
}

/**
 * 기술명, 출발 좌표, 목표 진영 방향(-1: 레드 -Z, +1: 블루 +Z), 좌우 조준 방향(aimDirX)으로
 * 궤적 데이터 객체를 생성합니다.
 * aimDirX: -1(왼쪽 A) → -1.95m, 0(중립) → 기본 크로스 비율, +1(오른쪽 D) → +1.95m.
 * 단, missHit·backhand는 코트 중앙(0, ±3.8), dive는 같은 X선상 상대 코트 최단 거리(±1.15)로 보냅니다.
 */
export function buildShotTrajectory(shot, startPos, targetSideSign, aimDirX = 0) {
  const safeShot = Object.prototype.hasOwnProperty.call(SHOT_SPECS, shot) ? shot : 'highClear';
  const spec = SHOT_SPECS[safeShot];
  const sideSign = targetSideSign >= 0 ? 1 : -1;
  const startX = toFinite(startPos && startPos.x, 0);
  const startY = toFinite(startPos && startPos.y, SHUTTLE_FLOOR_Y);
  const startZ = toFinite(startPos && startPos.z, 0);
  const aimX = clamp(toFinite(aimDirX, 0), -1, 1);

  let targetX = 0;
  if (spec.forceCenterX) {
    targetX = 0;
  } else if (spec.shortestToNet) {
    targetX = clamp(startX, -DIVE_MAX_X, DIVE_MAX_X);
  } else if (Math.abs(aimX) > AIM_INPUT_EPS) {
    targetX = clamp(aimX * AIM_TARGET_X, -TARGET_MAX_X, TARGET_MAX_X);
  } else {
    targetX = clamp(startX * DEFAULT_CROSS_RATIO, -TARGET_MAX_X, TARGET_MAX_X);
  }

  let targetZ = sideSign * (spec.targetAbsZ || 0);
  if (Number.isFinite(spec.distance)) {
    const rawTargetZ = startZ + sideSign * spec.distance;
    const minAbsZ = spec.minTargetAbsZ || 0.45;
    targetZ = rawTargetZ * sideSign < minAbsZ ? sideSign * minAbsZ : rawTargetZ;
  }

  const peakY = spec.kind === 'arc'
    ? Math.max(spec.peakY, startY + MIN_ARC_LIFT)
    : spec.peakY;

  const absStartZ = Math.abs(startZ);
  const canClearDropNet = absStartZ >= DROP_MIN_CONTACT_Z && absStartZ <= DROP_MAX_CONTACT_Z;
  const netY = spec.kind === 'drop'
    ? (canClearDropNet ? DROP_CLEAR_NET_Y : DROP_SHORT_NET_Y)
    : null;

  return {
    shot: safeShot,
    kind: spec.kind,
    startX,
    startY,
    startZ,
    targetX,
    targetY: SHUTTLE_FLOOR_Y,
    targetZ,
    targetSideSign: sideSign,
    duration: spec.duration,
    peakY,
    ctrlY: Number.isFinite(spec.ctrlY) ? spec.ctrlY : null,
    netRatio: Number.isFinite(spec.netRatio) ? spec.netRatio : null,
    netY,
    dragExp: Number.isFinite(spec.dragExp) ? spec.dragExp : DEFAULT_DRAG_EXP,
    lineEase: Number.isFinite(spec.lineEase) ? spec.lineEase : 0,
    bounceH: spec.bounceH,
    bounceDriftZ: sideSign * spec.bounceDriftAbsZ,
  };
}

/**
 * 궤적 객체 traj의 정규화 진행률 u(0~1) 위치 좌표를 outVec에 기록하고 반환합니다.
 */
export function evaluateShotPosition(traj, u, outVec) {
  const rawU = clamp(toFinite(u, 0), 0, 1);
  const { startX: sx, startY: sy, startZ: sz, targetX: tx, targetY: ty, targetZ: tz } = traj;

  if (traj.kind === 'line') {
    const easedU = lerp(rawU, easeOutQuad(rawU), traj.lineEase);
    return writeVec3(outVec, lerp(sx, tx, easedU), lerp(sy, ty, easedU), lerp(sz, tz, easedU));
  }

  if (traj.kind === 'bezier') {
    return writeVec3(
      outVec,
      lerp(sx, tx, rawU),
      evalQuadBezier(sy, traj.ctrlY, ty, rawU),
      lerp(sz, tz, rawU),
    );
  }

  if (traj.kind === 'drop') {
    const netRatio = traj.netRatio;
    const netX = lerp(sx, tx, netRatio);
    const netY = traj.netY;
    if (rawU < netRatio) {
      const t = rawU / netRatio;
      return writeVec3(
        outVec,
        lerp(sx, netX, t),
        evalQuadBezier(sy, traj.ctrlY, netY, t),
        lerp(sz, 0, t),
      );
    }
    const t = (rawU - netRatio) / (1 - netRatio);
    return writeVec3(
      outVec,
      lerp(netX, tx, t),
      lerp(netY, ty, t * t),
      lerp(0, tz, easeOutQuad(t)),
    );
  }

  // arc: 공기 저항 감속 포물선 궤적 (하이클리어, 다이빙, 헤어핀, 롱서브, 실타, 백핸드)
  const horizU = 1 - (1 - rawU) ** traj.dragExp;
  const peakLift = traj.peakY - 0.5 * (sy + ty);
  const y = lerp(sy, ty, rawU) + peakLift * 4 * rawU * (1 - rawU);
  return writeVec3(outVec, lerp(sx, tx, horizU), y, lerp(sz, tz, horizU));
}

/**
 * 궤적이 네트(z = 0, NET_HEIGHT)에 걸리는지 이분 탐색으로 판정합니다.
 * 블루(+Z→-Z)와 레드(-Z→+Z) 양방향 모두 대칭으로 처리합니다.
 * 네트를 넘거나 z = 0을 지나지 않으면 null을 반환하고, 걸리면 충돌 시점·좌표를 반환합니다.
 */
export function findNetCrossing(traj) {
  if (!traj || traj.startZ * traj.targetZ >= 0) {
    return null;
  }

  const fromSideSign = traj.startZ > 0 ? 1 : -1;
  const probe = { x: 0, y: 0, z: 0 };

  // z = 0 통과 시점(uNet)을 이분 탐색으로 계산합니다.
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < NET_CROSS_SEARCH_STEPS; i += 1) {
    const mid = (lo + hi) * 0.5;
    evaluateShotPosition(traj, mid, probe);
    if (probe.z * fromSideSign > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const uNet = (lo + hi) * 0.5;
  evaluateShotPosition(traj, uNet, probe);
  if (probe.y >= NET_HEIGHT) {
    return null;
  }

  const netY = probe.y;
  if (Math.abs(traj.startZ) <= NET_HIT_START_Z) {
    return {
      hitU: 0,
      hitX: traj.startX,
      hitY: traj.startY,
      hitZ: traj.startZ,
      netY,
      uNet,
      fromSideSign,
    };
  }

  // 네트 관통을 방지하기 위해 |z| = NET_HIT_START_Z 지점의 충돌 시점과 좌표를 계산합니다.
  lo = 0;
  hi = uNet;
  for (let i = 0; i < NET_CROSS_SEARCH_STEPS; i += 1) {
    const mid = (lo + hi) * 0.5;
    evaluateShotPosition(traj, mid, probe);
    if (probe.z * fromSideSign > NET_HIT_START_Z) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const hitU = (lo + hi) * 0.5;
  evaluateShotPosition(traj, hitU, probe);
  return {
    hitU,
    hitX: probe.x,
    hitY: probe.y,
    hitZ: probe.z,
    netY,
    uNet,
    fromSideSign,
  };
}
