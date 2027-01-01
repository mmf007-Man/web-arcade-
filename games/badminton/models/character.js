import * as THREE from 'https://esm.sh/three@0.170.0';

// 캐릭터 전체 비율 및 관절 기준 상수 (단위: m, 발바닥 y = 0, 로컬 정면 +Z)
const CHARACTER_SCALE = 0.86;
const DEFAULT_OPTIONS = {
  jerseyColor: '#2563eb',
  accentColor: '#facc15',
  skinColor: '#fcd5b5',
  hairColor: '#1e293b',
  facingZ: -1,
  handedness: 'right',
};

// 하체 치수 (y = 0.00 ~ 0.50m)
const HIP_Y = 0.44;
const LEG_OFFSET_X = 0.096;
const SHORTS_WAIST_Y = 0.452;
const SHORTS_WAIST_TOP_R = 0.156;
const SHORTS_WAIST_BOTTOM_R = 0.172;
const SHORTS_WAIST_HEIGHT = 0.125;
const SHORTS_SCALE_Z = 0.76;
const SHORTS_LEG_LENGTH = 0.152;
const SHORTS_LEG_TOP_R = 0.084;
const SHORTS_LEG_BOTTOM_R = 0.089;
const SHORTS_LEG_Y = -0.052;

const LEG_TOP_Y = -0.095;
const LEG_BOTTOM_Y = -0.305;
const LEG_TOP_R = 0.055;
const LEG_BOTTOM_R = 0.045;

const SOCK_TOP_Y = -0.260;
const SOCK_BOTTOM_Y = -0.418;
const SOCK_TOP_R = 0.049;
const SOCK_BOTTOM_R = 0.046;

const SHOE_SOLE_Y = -0.44;
const SHOE_SOLE_HEIGHT = 0.026;
const SHOE_HALF_WIDTH = 0.052;
const SHOE_HEEL_Z = -0.070;
const SHOE_TOE_Z = 0.122;

// 상체 치수 (y = 0.50 ~ 0.92m)
const TORSO_PIVOT_Y = 0.50;
const TORSO_SCALE_X = 1.02;
const TORSO_SCALE_Z = 0.74;
// 하단(-0.048)은 골반 내부로 들어가 회전 시 허리 틈이 벌어지지 않도록 함
const TORSO_PROFILE = [
  [0.0, -0.048],
  [0.132, -0.042],
  [0.148, -0.012],
  [0.168, 0.002],
  [0.172, 0.022],
  [0.168, 0.080],
  [0.159, 0.160],
  [0.170, 0.250],
  [0.171, 0.305],
  [0.159, 0.345],
  [0.136, 0.378],
  [0.095, 0.402],
  [0.0, 0.415],
];

// 목 치수 (머리가 카라 바로 위에 얹히도록 외부 노출을 최소화하고 회전 시 내부 연결만 유지)
const NECK_BOTTOM_Y = 0.365;
const NECK_TOP_Y = 0.455;
const NECK_Y = (NECK_BOTTOM_Y + NECK_TOP_Y) * 0.5;
const NECK_HEIGHT = NECK_TOP_Y - NECK_BOTTOM_Y;
const NECK_RADIUS_BOTTOM = 0.051;
const NECK_RADIUS_TOP = 0.046;
const NECK_OFFSET_Z = 0.002;
const COLLAR_Y = 0.400;
const COLLAR_Z = 0.003;
const COLLAR_RADIUS = 0.068;
const COLLAR_TUBE = 0.015;
const COLLAR_SCALE_Z = 0.92;

// 어깨 및 팔 치수 (기본 일직선 수직 아래 -Y 방향, 전체 팔 길이 0.370m)
const SHOULDER_X = 0.166;
const SHOULDER_Y = 0.338;
const UPPER_ARM_LEN = 0.182;
const FOREARM_LEN = 0.188;

const SLEEVE_RADIUS_TOP = 0.062;
const SLEEVE_RADIUS_BOTTOM = 0.069;
const SLEEVE_LENGTH = 0.124;
const ARM_RADIUS_TOP = 0.047;
const ARM_RADIUS_ELBOW = 0.041;
const ARM_RADIUS_WRIST = 0.033;
const WRISTBAND_LENGTH = 0.048;
const WRISTBAND_RADIUS_TOP = 0.039;
const WRISTBAND_RADIUS_BOTTOM = 0.0415;
const WRISTBAND_OFFSET = -0.056;
const HAND_RADIUS = 0.043;

// 배드민턴 라켓 치수 (실제 비율 기반으로 3.2등신에서 또렷하게 보이도록 소폭 보정)
const RACKET_GRIP_BOTTOM_Y = -0.052;
const RACKET_GRIP_TOP_Y = 0.105;
const RACKET_GRIP_RADIUS = 0.014;
const RACKET_CONE_TOP_Y = 0.145;
const RACKET_SHAFT_TOP_Y = 0.345;
const RACKET_SHAFT_RADIUS = 0.0055;
const RACKET_HEAD_CENTER_Y = 0.495;
const RACKET_HEAD_RX = 0.114;
const RACKET_HEAD_RY = 0.148;
const RACKET_FRAME_TUBE_R = 0.0085;
const RACKET_FRAME_SEGMENTS = 40;
const RACKET_STRING_VERTICAL_COUNT = 7;
const RACKET_STRING_HORIZONTAL_COUNT = 9;
const RACKET_STRING_THICKNESS = 0.0022;

// 머리 치수 (총 키 약 1.39m, 목 노출을 줄여 앙증맞은 귀여운 스포츠 캐릭터 비율)
const HEAD_PIVOT_Y = 0.410;
const HEAD_CENTER_Y = 0.190;
const HEAD_RADIUS = 0.200;
const HEAD_SCALE_X = 0.96;
const HEAD_SCALE_Y = 1.02;
const HEAD_SCALE_Z = 0.98;
const HEAD_RX = HEAD_RADIUS * HEAD_SCALE_X;
const HEAD_RY = HEAD_RADIUS * HEAD_SCALE_Y;
const HEAD_RZ = HEAD_RADIUS * HEAD_SCALE_Z;

// 얼굴 표정 치수 (1:1 정원 눈매, 늠름한 눈썹, 콧대, 자신감 있는 미소)
const EYE_CENTER_X = 0.068;
const EYE_CENTER_Y = -0.016;
const EYE_RADIUS = 0.025;
const EYE_HALF_WIDTH = EYE_RADIUS;
const EYE_TILT_Y = 0.0;
const EYE_HEIGHT_UP = EYE_RADIUS;
const EYE_HEIGHT_DOWN = EYE_RADIUS;
const IRIS_OFFSET_U = 0.0;
const IRIS_OFFSET_Y = 0.0;
const IRIS_RADIUS = 0.0192;
const IRIS_RX = IRIS_RADIUS;
const IRIS_RY = IRIS_RADIUS;
const PUPIL_RADIUS = 0.0106;
const PUPIL_RX = PUPIL_RADIUS;
const PUPIL_RY = PUPIL_RADIUS;
const EYE_OUTLINE_SCALE = 1.02;
const EYE_OUTLINE_PUSH_OUT = 0.0040;
const EYE_OUTLINE_DEPTH_SCALE = 0.52;
const EYE_OUTLINE_BOTTOM_R = 0.0025;
const EYE_OUTLINE_TOP_ADD = 0.0;
const EYE_OUTLINE_CURVE_POW = 1.4;

// 기본 색상 팔레트 상수
const COLOR_WHITE = '#f8fafc';
const COLOR_SOLE = '#cbd5e1';
const COLOR_SOLE_TREAD = '#94a3b8';
const COLOR_NAVY_DARK = '#0f172a';
const COLOR_SCLERA = '#edf1f5';
const COLOR_EYE_OUTLINE = '#090d16';
const COLOR_EYE = '#070c16';
const COLOR_EYE_IRIS = '#214c78';
const COLOR_EYE_IRIS_DARK = '#10243d';
const COLOR_MOUTH = '#9f3d44';
const COLOR_STRING = '#f1f5f9';
const COLOR_RACKET_FRAME = '#1e293b';

// 애니메이션 수치 상수
const IDLE_FREQ = 2.8;
const RUN_FREQ = 11.5;
const SWING_DURATION = 0.56;
const STATE_BLEND_DURATION = 0.10;

// [임시 동작 프리뷰] 배드민턴 기술 동작별 순환 주기 상수 (초)
const SMASH_DURATION = SWING_DURATION;
const JUMP_SMASH_DURATION = 1.05;
const DIVE_DURATION = 1.65;
const SHORT_SERVE_DURATION = 1.35;
const LONG_SERVE_DURATION = 1.90;
const HIGH_CLEAR_DURATION = 1.60;
const DROP_DURATION = 0.98;
const HAIRPIN_DURATION = 1.60;
const BACKHAND_DURATION = 1.75;
const MISS_HIT_DURATION = 1.80;

// 동작별 순환 주기(초) 외부 공개 (셔틀콕 궤적 및 타격 타이밍 동기화용)
export const ANIM_DURATIONS = {
  idle: 2.0,
  run: 0.6,
  smash: SMASH_DURATION,
  jumpSmash: JUMP_SMASH_DURATION,
  dive: DIVE_DURATION,
  shortServe: SHORT_SERVE_DURATION,
  longServe: LONG_SERVE_DURATION,
  serve: SHORT_SERVE_DURATION,
  highClear: HIGH_CLEAR_DURATION,
  drop: DROP_DURATION,
  hairpin: HAIRPIN_DURATION,
  backhand: BACKHAND_DURATION,
  missHit: MISS_HIT_DURATION,
};

const DEFAULT_ROOT_ROT = [0, 0, 0];
const DEFAULT_ELBOW_ROT = [0, 0, 0];

// [임시 동작 프리뷰] 모든 기술 동작의 시작/복귀 기준이 되는 공통 준비 자세
const READY_POSE = {
  rootY: 0.008,
  rootZ: 0,
  rootRot: [0, 0, 0],
  torso: [0.06, -0.05, 0],
  head: [-0.04, 0.04, 0],
  leftArm: [-0.26, 0.08, 0.24],
  leftElbow: [-0.42, 0, 0],
  rightArm: [-0.46, -0.10, -0.22],
  rightElbow: [-0.45, 0, 0],
  racketPivot: [0.80, -0.24, 0.22],
  leftLeg: [-0.06, 0, 0],
  rightLeg: [0.06, 0, 0],
};

// 공유 축 벡터 (회전 계산 재사용)
const UP_AXIS = new THREE.Vector3(0, 1, 0);

// 캐릭터별 이전 상태/블렌드 정보 저장 (메모리 누수 방지용 WeakMap)
const ANIM_STATE_MAP = new WeakMap();

/**
 * 기준 색상과 목표 색상을 비율만큼 섞어 조화로운 파생 색상을 만듭니다.
 */
function mixHexColor(baseHex, targetHex, ratio) {
  const base = new THREE.Color(baseHex);
  const target = new THREE.Color(targetHex);
  return base.lerp(target, ratio);
}

/**
 * 두 점 사이를 잇는 테이퍼드 원기둥 팔/다리 마디를 생성합니다.
 */
function createLimbSegment(start, end, startRadius, endRadius, material, radialSegments = 16) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(endRadius, startRadius, length, radialSegments);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(UP_AXIS, direction.normalize());
  return mesh;
}

/**
 * 상체 높이(y)에서의 Lathe 프로파일 반지름을 선형 보간합니다.
 */
function getTorsoRadiusAtY(y) {
  if (y <= TORSO_PROFILE[0][1]) {
    return TORSO_PROFILE[0][0];
  }
  for (let i = 1; i < TORSO_PROFILE.length; i += 1) {
    const [r0, y0] = TORSO_PROFILE[i - 1];
    const [r1, y1] = TORSO_PROFILE[i];
    if (y <= y1) {
      const t = (y - y0) / (y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return TORSO_PROFILE[TORSO_PROFILE.length - 1][0];
}

/**
 * 상체 프로파일 표면 좌표와 바깥 법선 벡터를 계산합니다. (angle = 0은 정면 +Z)
 */
function getTorsoSurfacePoint(y, angle, pushOut = 0) {
  const r = getTorsoRadiusAtY(y);
  const rx = r * TORSO_SCALE_X;
  const rz = r * TORSO_SCALE_Z;
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);

  const normal = new THREE.Vector3(
    sinA / Math.max(0.01, TORSO_SCALE_X),
    0,
    cosA / Math.max(0.01, TORSO_SCALE_Z),
  ).normalize();

  return new THREE.Vector3(sinA * rx, y, cosA * rz).addScaledVector(normal, pushOut);
}

/**
 * 상체 곡면을 따라 밀착된 스트라이프/패턴 메쉬를 생성합니다.
 */
function createTorsoStripe(samplePoints, halfWidth, thickness, material) {
  const curve = new THREE.CatmullRomCurve3(samplePoints);
  const segs = 16;
  const radialSegs = 6;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const outward = new THREE.Vector3(
      p.x / (TORSO_SCALE_X * TORSO_SCALE_X),
      0,
      p.z / (TORSO_SCALE_Z * TORSO_SCALE_Z),
    ).normalize();
    const side = new THREE.Vector3().crossVectors(outward, tangent).normalize();
    const orthoOut = new THREE.Vector3().crossVectors(tangent, side).normalize();

    for (let j = 0; j < radialSegs; j += 1) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const sx = Math.cos(theta) * halfWidth;
      const sz = Math.sin(theta) * thickness;
      positions.push(
        p.x + side.x * sx + orthoOut.x * sz,
        p.y + side.y * sx + orthoOut.y * sz,
        p.z + side.z * sx + orthoOut.z * sz,
      );
    }
  }

  for (let i = 0; i < segs; i += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = i * radialSegs + nextJ;
      const d = (i + 1) * radialSegs + nextJ;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

/**
 * 머리 타원체 표면의 (+Z 방향) 좌표와 바깥 법선 벡터를 계산합니다.
 */
function getHeadSurfacePoint(offsetX, offsetY, pushOut = 0) {
  const normX = offsetX / HEAD_RX;
  const normY = offsetY / HEAD_RY;
  const inside = Math.max(0.02, 1 - normX * normX - normY * normY);
  const surfaceZ = HEAD_RZ * Math.sqrt(inside);

  const normal = new THREE.Vector3(
    offsetX / (HEAD_RX * HEAD_RX),
    offsetY / (HEAD_RY * HEAD_RY),
    surfaceZ / (HEAD_RZ * HEAD_RZ),
  ).normalize();

  const position = new THREE.Vector3(offsetX, HEAD_CENTER_Y + offsetY, surfaceZ).addScaledVector(normal, pushOut);
  return { position, normal };
}

/**
 * 구면 각도(위도 lat, 경도 lon)로 두상 타원체 표면 좌표와 바깥 법선을 계산합니다.
 * lat: 정수리(+π/2) ~ 턱(-π/2), lon: 정면(+Z)=0, 왼쪽(+X)=+π/2, 뒤(-Z)=±π
 */
function getSkullPoint(lat, lon, offset = 0) {
  const cosLat = Math.cos(lat);
  const nx = cosLat * Math.sin(lon);
  const ny = Math.sin(lat);
  const nz = cosLat * Math.cos(lon);

  const normal = new THREE.Vector3(nx / HEAD_RX, ny / HEAD_RY, nz / HEAD_RZ).normalize();
  return new THREE.Vector3(
    nx * HEAD_RX,
    HEAD_CENTER_Y + ny * HEAD_RY,
    nz * HEAD_RZ,
  ).addScaledVector(normal, offset);
}

/**
 * 두상에 밀착해 끝으로 갈수록 날렵하게 좁아지는 머리카락 가닥 메쉬를 생성합니다.
 */
function createHairStrand(points, width, thickness, material, tubularSegs = 12, radialSegs = 8) {
  const curve = new THREE.CatmullRomCurve3(points);
  const skullCenter = new THREE.Vector3(0, HEAD_CENTER_Y, 0);
  const positions = [];
  const indices = [];

  for (let i = 0; i <= tubularSegs; i += 1) {
    const t = i / tubularSegs;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const radial = p.clone().sub(skullCenter).normalize();

    let side = new THREE.Vector3().crossVectors(radial, tangent);
    if (side.lengthSq() < 1e-6) {
      side = new THREE.Vector3(1, 0, 0).cross(tangent);
    }
    side.normalize();
    const outward = new THREE.Vector3().crossVectors(tangent, side).normalize();

    // 뿌리는 풍성하게, 끝단은 날렵하게 가늘어지는 프로파일
    const swell = Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5);
    const taper = Math.pow(Math.max(0, 1 - t), 0.72);
    const wScale = 0.04 + 0.96 * (0.72 + 0.28 * swell) * taper;
    const tScale = 0.06 + 0.94 * (0.68 + 0.32 * swell) * taper;

    const halfW = width * wScale;
    const halfT = thickness * tScale;

    for (let j = 0; j < radialSegs; j += 1) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const sx = Math.cos(theta) * halfW;
      const sz = Math.sin(theta) * halfT;
      positions.push(
        p.x + side.x * sx + outward.x * sz,
        p.y + side.y * sx + outward.y * sz,
        p.z + side.z * sx + outward.z * sz,
      );
    }
  }

  for (let i = 0; i < tubularSegs; i += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = i * radialSegs + nextJ;
      const d = (i + 1) * radialSegs + nextJ;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

/**
 * 얼굴 곡면에 밀착된 테이퍼드 선(눈꺼풀, 눈썹, 입)을 생성합니다.
 * controlPoints: [{ x, y, r }]
 */
function createSurfaceStroke(controlPoints, pushOut, depthScale, material, tubularSegs = 16, radialSegs = 8) {
  const packed = controlPoints.map((pt) => new THREE.Vector3(pt.x, pt.y, pt.r));
  const curve = new THREE.CatmullRomCurve3(packed);
  const sampled = [];

  for (let i = 0; i <= tubularSegs; i += 1) {
    const v = curve.getPoint(i / tubularSegs);
    const info = getHeadSurfacePoint(v.x, v.y, pushOut);
    sampled.push({ pos: info.position, normal: info.normal, radius: Math.max(0.0004, v.z) });
  }

  const positions = [];
  const indices = [];

  for (let i = 0; i <= tubularSegs; i += 1) {
    const curr = sampled[i];
    const prev = sampled[Math.max(0, i - 1)];
    const next = sampled[Math.min(tubularSegs, i + 1)];
    const tangent = new THREE.Vector3().subVectors(next.pos, prev.pos).normalize();
    const side = new THREE.Vector3().crossVectors(curr.normal, tangent).normalize();
    const orthoOut = new THREE.Vector3().crossVectors(tangent, side).normalize();

    const halfW = curr.radius;
    const halfT = curr.radius * depthScale;

    for (let j = 0; j < radialSegs; j += 1) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const sx = Math.cos(theta) * halfW;
      const sz = Math.sin(theta) * halfT;
      positions.push(
        curr.pos.x + side.x * sx + orthoOut.x * sz,
        curr.pos.y + side.y * sx + orthoOut.y * sz,
        curr.pos.z + side.z * sx + orthoOut.z * sz,
      );
    }
  }

  for (let i = 0; i < tubularSegs; i += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = i * radialSegs + nextJ;
      const d = (i + 1) * radialSegs + nextJ;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

/**
 * 둥근 눈 윤곽 내부의 위·아래 y 경계를 반환합니다. (u: -1 = 눈 안쪽, +1 = 눈꼬리)
 */
function getEyeBounds(u) {
  const clampedU = Math.max(-1, Math.min(1, u));
  const oval = Math.sqrt(Math.max(0, 1 - clampedU * clampedU));
  const baseY = EYE_CENTER_Y + clampedU * EYE_TILT_Y;
  return {
    yUpper: baseY + oval * EYE_HEIGHT_UP,
    yLower: baseY - oval * EYE_HEIGHT_DOWN,
  };
}

/**
 * 둥근 타원형 눈 각도(theta)에 대응하는 얼굴 평면 좌표를 반환합니다.
 * theta = 0은 눈꼬리(+X 방향), PI는 눈 안쪽, PI/2는 눈 상단입니다.
 */
function getEyeContourPoint(xDir, theta, scale = 1) {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const radiusY = sinT >= 0 ? EYE_HEIGHT_UP : EYE_HEIGHT_DOWN;
  const x = xDir * (EYE_CENTER_X + cosT * EYE_HALF_WIDTH * scale);
  const y = EYE_CENTER_Y + cosT * EYE_TILT_Y * scale + sinT * radiusY * scale;
  return { x, y };
}

/**
 * 눈 흰자(공막)를 부드러운 동그란 타원 형태로 얼굴 곡면에 맞게 굽혀 생성합니다.
 */
function createScleraPatch(xDir, pushOut, material) {
  const segs = 32;
  const rings = 3;
  const positions = [];
  const normals = [];
  const indices = [];

  const centerInfo = getHeadSurfacePoint(xDir * EYE_CENTER_X, EYE_CENTER_Y, pushOut);
  positions.push(centerInfo.position.x, centerInfo.position.y, centerInfo.position.z);
  normals.push(centerInfo.normal.x, centerInfo.normal.y, centerInfo.normal.z);

  for (let r = 1; r <= rings; r += 1) {
    const scale = r / rings;
    for (let i = 0; i < segs; i += 1) {
      const theta = (i / segs) * Math.PI * 2;
      const pt = getEyeContourPoint(xDir, theta, scale);
      const info = getHeadSurfacePoint(pt.x, pt.y, pushOut);
      positions.push(info.position.x, info.position.y, info.position.z);
      normals.push(info.normal.x, info.normal.y, info.normal.z);
    }
  }

  for (let i = 0; i < segs; i += 1) {
    const next = (i + 1) % segs;
    // xDir이 음수면 가로 반전으로 면 방향이 뒤집히므로 감기 순서를 반대로 맞춥니다.
    if (xDir >= 0) {
      indices.push(0, 1 + i, 1 + next);
    } else {
      indices.push(0, 1 + next, 1 + i);
    }
  }

  for (let r = 1; r < rings; r += 1) {
    const innerStart = 1 + (r - 1) * segs;
    const outerStart = 1 + r * segs;
    for (let i = 0; i < segs; i += 1) {
      const next = (i + 1) % segs;
      const a = innerStart + i;
      const b = outerStart + i;
      const c = outerStart + next;
      const d = innerStart + next;
      if (xDir >= 0) {
        indices.push(a, b, c, a, c, d);
      } else {
        indices.push(a, c, b, a, d, c);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, material);
}

/**
 * 눈 공막 바깥 테두리 전체(360도 닫힌 루프)를 감싸는 매끄러운 윤곽선을 생성합니다.
 */
function createClosedEyeOutline(xDir, pushOut, depthScale, material, tubularSegs = 48, radialSegs = 8) {
  const sampled = [];

  for (let i = 0; i < tubularSegs; i += 1) {
    const theta = (i / tubularSegs) * Math.PI * 2;
    const pt = getEyeContourPoint(xDir, theta, EYE_OUTLINE_SCALE);
    const info = getHeadSurfacePoint(pt.x, pt.y, pushOut);
    // 위/아래/양옆 두께를 균일하게 유지해 정원 테두리가 깔끔하게 보이도록 계산
    const upperWeight = Math.pow(0.5 + 0.5 * Math.sin(theta), EYE_OUTLINE_CURVE_POW);
    const radius = EYE_OUTLINE_BOTTOM_R + EYE_OUTLINE_TOP_ADD * upperWeight;
    sampled.push({ pos: info.position, normal: info.normal, radius });
  }

  const positions = [];
  const indices = [];

  for (let i = 0; i < tubularSegs; i += 1) {
    const curr = sampled[i];
    const prev = sampled[(i - 1 + tubularSegs) % tubularSegs];
    const next = sampled[(i + 1) % tubularSegs];
    const tangent = new THREE.Vector3().subVectors(next.pos, prev.pos).normalize();
    const side = new THREE.Vector3().crossVectors(curr.normal, tangent).normalize();
    const orthoOut = new THREE.Vector3().crossVectors(tangent, side).normalize();

    const halfW = curr.radius;
    const halfT = curr.radius * depthScale;

    for (let j = 0; j < radialSegs; j += 1) {
      const phi = (j / radialSegs) * Math.PI * 2;
      const sx = Math.cos(phi) * halfW;
      const sz = Math.sin(phi) * halfT;
      positions.push(
        curr.pos.x + side.x * sx + orthoOut.x * sz,
        curr.pos.y + side.y * sx + orthoOut.y * sz,
        curr.pos.z + side.z * sx + orthoOut.z * sz,
      );
    }
  }

  for (let i = 0; i < tubularSegs; i += 1) {
    const nextI = (i + 1) % tubularSegs;
    for (let j = 0; j < radialSegs; j += 1) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = nextI * radialSegs + j;
      const c = i * radialSegs + nextJ;
      const d = nextI * radialSegs + nextJ;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

/**
 * 눈 윤곽 내부로 자연스럽게 맞춰진 둥근 홍채/동공 패치를 얼굴 곡면에 생성합니다.
 */
function createClippedEyeOval(xDir, rx, ry, centerU, offsetY, pushOut, upperClipRatio, material) {
  const segs = 32;
  const centerX = xDir * (EYE_CENTER_X + centerU * EYE_HALF_WIDTH);
  const centerY = EYE_CENTER_Y + centerU * EYE_TILT_Y + offsetY;
  const positions = [];
  const normals = [];
  const indices = [];

  const clampPoint = (rawX, rawY) => {
    const u = Math.max(-0.98, Math.min(0.98, (rawX * xDir - EYE_CENTER_X) / EYE_HALF_WIDTH));
    const bounds = getEyeBounds(u);
    const maxY = bounds.yLower + (bounds.yUpper - bounds.yLower) * upperClipRatio;
    const minY = bounds.yLower + 0.0003;
    const clampedY = Math.max(minY, Math.min(maxY, rawY));
    const clampedX = xDir * (EYE_CENTER_X + u * EYE_HALF_WIDTH);
    return { x: clampedX, y: clampedY };
  };

  const centerBounds = getEyeBounds(centerU);
  const clampedCenterY = Math.max(
    centerBounds.yLower + 0.0008,
    Math.min(centerBounds.yUpper - 0.0008, centerY),
  );
  const centerInfo = getHeadSurfacePoint(centerX, clampedCenterY, pushOut);
  positions.push(centerInfo.position.x, centerInfo.position.y, centerInfo.position.z);
  normals.push(centerInfo.normal.x, centerInfo.normal.y, centerInfo.normal.z);

  // 곡면 밀착을 위해 중간 링과 외곽 링 두 단계로 생성합니다.
  for (const scale of [0.55, 1.0]) {
    for (let i = 0; i < segs; i += 1) {
      const angle = (i / segs) * Math.PI * 2;
      const pt = clampPoint(centerX + Math.cos(angle) * rx * scale, centerY + Math.sin(angle) * ry * scale);
      const info = getHeadSurfacePoint(pt.x, pt.y, pushOut);
      positions.push(info.position.x, info.position.y, info.position.z);
      normals.push(info.normal.x, info.normal.y, info.normal.z);
    }
  }

  for (let i = 0; i < segs; i += 1) {
    const next = (i + 1) % segs;
    indices.push(0, 1 + i, 1 + next);
    const a = 1 + i;
    const b = 1 + segs + i;
    const c = 1 + segs + next;
    const d = 1 + next;
    indices.push(a, b, c, a, c, d);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, material);
}

/**
 * 홍채 위쪽 음영(윗부분이 짙고 아래쪽이 은은한 스포츠 애니풍 그라데이션 느낌) 패치를 생성합니다.
 */
function createIrisUpperShade(xDir, rx, ry, centerU, offsetY, pushOut, material) {
  const segs = 24;
  const centerX = xDir * (EYE_CENTER_X + centerU * EYE_HALF_WIDTH);
  const centerY = EYE_CENTER_Y + centerU * EYE_TILT_Y + offsetY;
  const positions = [];
  const normals = [];
  const indices = [];

  const clampShadePoint = (rawX, rawY) => {
    const u = Math.max(-0.98, Math.min(0.98, (rawX * xDir - EYE_CENTER_X) / EYE_HALF_WIDTH));
    const bounds = getEyeBounds(u);
    const clampedY = Math.max(bounds.yLower + 0.0005, Math.min(bounds.yUpper - 0.0003, rawY));
    const clampedX = xDir * (EYE_CENTER_X + u * EYE_HALF_WIDTH);
    return { x: clampedX, y: clampedY };
  };

  // 홍채 중앙을 가로지르는 직선 대신 상단 35% 부근에 부드럽게 걸치는 초승달 음영을 만듭니다.
  const baseY = centerY + ry * 0.24;
  const centerPt = clampShadePoint(centerX, baseY);
  const centerInfo = getHeadSurfacePoint(centerPt.x, centerPt.y, pushOut);
  positions.push(centerInfo.position.x, centerInfo.position.y, centerInfo.position.z);
  normals.push(centerInfo.normal.x, centerInfo.normal.y, centerInfo.normal.z);

  const upperSpan = ry * 0.76;
  const startAngle = Math.asin(Math.min(0.99, (baseY - centerY) / ry));
  const endAngle = Math.PI - startAngle;
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const angle = startAngle + (endAngle - startAngle) * t;
    const rawX = centerX + Math.cos(angle) * rx;
    const rawY = centerY + Math.sin(angle) * ry;
    const pt = clampShadePoint(rawX, rawY);
    const info = getHeadSurfacePoint(pt.x, pt.y, pushOut);
    positions.push(info.position.x, info.position.y, info.position.z);
    normals.push(info.normal.x, info.normal.y, info.normal.z);
  }

  // 하단 경계도 살짝 아래로 둥글게 감싸도록 이어서 날카로운 직선 단절을 없앱니다.
  const lowerSegs = 12;
  const rightX = centerX + Math.cos(startAngle) * rx;
  const leftX = centerX + Math.cos(endAngle) * rx;
  for (let i = 1; i < lowerSegs; i += 1) {
    const t = i / lowerSegs;
    const rawX = leftX + (rightX - leftX) * t;
    const dip = Math.sin(t * Math.PI) * upperSpan * 0.16;
    const pt = clampShadePoint(rawX, baseY - dip);
    const info = getHeadSurfacePoint(pt.x, pt.y, pushOut);
    positions.push(info.position.x, info.position.y, info.position.z);
    normals.push(info.normal.x, info.normal.y, info.normal.z);
  }

  const ringCount = segs + lowerSegs;
  for (let i = 0; i < ringCount; i += 1) {
    const next = (i + 1) % ringCount;
    indices.push(0, 1 + i, 1 + next);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, material);
}

/**
 * 얼굴 표면에서 경계 없이 부드럽게 이어지는 매끄러운 콧대 메쉬를 생성합니다.
 * 가장자리는 두상 표면 안쪽으로 1.2mm 묻고 법선을 두상 법선으로 블렌딩해 이음새를 없앱니다.
 */
function createNoseBridge(material) {
  const halfX = 0.026;
  const minY = -0.082;
  const maxY = -0.028;
  const cols = 16;
  const rows = 16;
  const positions = [];
  const baseNormals = [];
  const edgeMasks = [];
  const indices = [];

  for (let i = 0; i <= cols; i += 1) {
    const u = i / cols;
    const x = -halfX + u * halfX * 2;
    const fadeX = 1 - smoothstep01(Math.abs(x) / halfX);

    for (let j = 0; j <= rows; j += 1) {
      const v = j / rows;
      const y = minY + v * (maxY - minY);

      // 콧끝(v = 0.30)까지 부드럽게 솟고 위쪽 미간(v = 1.0)으로 가늘게 녹아드는 곡선
      const profileY = v <= 0.30
        ? smoothstep01(v / 0.30)
        : Math.pow(Math.max(0, 1 - (v - 0.30) / 0.70), 1.45);
      const sigmaX = lerp(0.0115, 0.0068, Math.max(0, (v - 0.25) / 0.75));
      const gaussX = Math.exp(-(x * x) / (2 * sigmaX * sigmaX));
      const fadeY = smoothstep01(v / 0.14) * smoothstep01((1 - v) / 0.18);
      const mask = gaussX * fadeX * profileY * fadeY;
      const bump = -0.0012 + 0.0128 * mask;

      const info = getHeadSurfacePoint(x, y, bump);
      positions.push(info.position.x, info.position.y, info.position.z);
      baseNormals.push(info.normal.x, info.normal.y, info.normal.z);
      edgeMasks.push(Math.min(1, fadeX * fadeY * 1.4));
    }
  }

  const stride = rows + 1;
  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = i * stride + j + 1;
      const d = (i + 1) * stride + j + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // 가장자리 법선을 기본 두상 법선에 자연스럽게 섞어 그림자 경계를 제거
  const normalAttr = geometry.getAttribute('normal');
  const tmpN = new THREE.Vector3();
  const baseN = new THREE.Vector3();
  for (let k = 0; k < normalAttr.count; k += 1) {
    tmpN.fromBufferAttribute(normalAttr, k);
    baseN.set(baseNormals[k * 3], baseNormals[k * 3 + 1], baseNormals[k * 3 + 2]);
    tmpN.lerp(baseN, 1 - edgeMasks[k]).normalize();
    normalAttr.setXYZ(k, tmpN.x, tmpN.y, tmpN.z);
  }
  normalAttr.needsUpdate = true;

  return new THREE.Mesh(geometry, material);
}

/**
 * 재질 묶음을 한곳에서 생성해 일관된 톤과 질감을 유지합니다.
 */
function createMaterials(options) {
  const shortsColor = mixHexColor(options.jerseyColor, COLOR_NAVY_DARK, 0.58);
  const innerEarColor = mixHexColor(options.skinColor, '#df8a84', 0.30);

  return {
    jersey: new THREE.MeshStandardMaterial({
      color: options.jerseyColor,
      roughness: 0.68,
      metalness: 0.05,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: options.accentColor,
      roughness: 0.52,
      metalness: 0.08,
    }),
    shorts: new THREE.MeshStandardMaterial({
      color: shortsColor,
      roughness: 0.72,
      metalness: 0.04,
    }),
    skin: new THREE.MeshStandardMaterial({
      color: options.skinColor,
      roughness: 0.74,
      metalness: 0.0,
    }),
    innerEar: new THREE.MeshStandardMaterial({
      color: innerEarColor,
      roughness: 0.78,
      metalness: 0.0,
    }),
    hair: new THREE.MeshStandardMaterial({
      color: options.hairColor,
      roughness: 0.56,
      metalness: 0.06,
    }),
    eyelid: new THREE.MeshStandardMaterial({
      color: COLOR_EYE_OUTLINE,
      roughness: 0.62,
      metalness: 0.0,
    }),
    white: new THREE.MeshStandardMaterial({
      color: COLOR_WHITE,
      roughness: 0.58,
      metalness: 0.04,
    }),
    sclera: new THREE.MeshStandardMaterial({
      color: COLOR_SCLERA,
      roughness: 0.62,
      metalness: 0.0,
    }),
    sole: new THREE.MeshStandardMaterial({
      color: COLOR_SOLE,
      roughness: 0.82,
      metalness: 0.02,
    }),
    soleTread: new THREE.MeshStandardMaterial({
      color: COLOR_SOLE_TREAD,
      roughness: 0.9,
      metalness: 0.02,
    }),
    eye: new THREE.MeshStandardMaterial({
      color: COLOR_EYE,
      roughness: 0.22,
      metalness: 0.12,
    }),
    eyeIris: new THREE.MeshStandardMaterial({
      color: COLOR_EYE_IRIS,
      roughness: 0.28,
      metalness: 0.08,
    }),
    eyeIrisDark: new THREE.MeshStandardMaterial({
      color: COLOR_EYE_IRIS_DARK,
      roughness: 0.25,
      metalness: 0.08,
    }),
    mouth: new THREE.MeshStandardMaterial({
      color: COLOR_MOUTH,
      roughness: 0.58,
      metalness: 0.0,
    }),
    grip: new THREE.MeshStandardMaterial({
      color: COLOR_NAVY_DARK,
      roughness: 0.88,
      metalness: 0.04,
    }),
    racketFrame: new THREE.MeshStandardMaterial({
      color: COLOR_RACKET_FRAME,
      roughness: 0.28,
      metalness: 0.58,
    }),
    racketAccent: new THREE.MeshStandardMaterial({
      color: options.accentColor,
      roughness: 0.34,
      metalness: 0.35,
    }),
    racketString: new THREE.MeshStandardMaterial({
      color: COLOR_STRING,
      roughness: 0.38,
      metalness: 0.1,
    }),
  };
}

/**
 * 둥근 운동화 발바닥 모양의 2D Shape을 만듭니다. (회전 후 앞코가 +Z를 향하도록 y를 음수로 배치)
 */
function createShoeSoleShape(widthScale = 1, lengthScale = 1) {
  const hw = SHOE_HALF_WIDTH * widthScale;
  const heelY = -SHOE_HEEL_Z * lengthScale;
  const toeY = -SHOE_TOE_Z * lengthScale;

  const shape = new THREE.Shape();
  shape.moveTo(-hw * 0.84, heelY * 0.45);
  shape.quadraticCurveTo(-hw * 0.88, heelY, 0, heelY * 1.05);
  shape.quadraticCurveTo(hw * 0.88, heelY, hw * 0.84, heelY * 0.45);
  shape.bezierCurveTo(hw * 0.92, 0.0, hw * 1.08, toeY * 0.58, hw * 0.78, toeY * 0.88);
  shape.quadraticCurveTo(0, toeY * 1.06, -hw * 0.78, toeY * 0.88);
  shape.bezierCurveTo(-hw * 1.08, toeY * 0.58, -hw * 0.92, 0.0, -hw * 0.84, heelY * 0.45);
  return shape;
}

/**
 * 운동화(밑창 + 어퍼 + 발목 패딩 카라 + 포인트 스트라이프 + 신발끈)를 생성합니다.
 * 바닥면은 로컬 y = SHOE_SOLE_Y(-0.44)입니다.
 */
function createShoe(sideSign, materials) {
  const shoe = new THREE.Group();

  // 평평한 고무 밑창 (바닥이 정확히 y = 0.00m에 닿도록 bevelEnabled: false)
  const soleGeo = new THREE.ExtrudeGeometry(createShoeSoleShape(1.02, 1.02), {
    depth: SHOE_SOLE_HEIGHT,
    bevelEnabled: false,
    curveSegments: 14,
  });
  soleGeo.rotateX(-Math.PI / 2);
  const soleMesh = new THREE.Mesh(soleGeo, materials.sole);
  soleMesh.position.y = SHOE_SOLE_Y;
  shoe.add(soleMesh);

  // 밑창 옆 라인 포인트 띠
  const midsoleGeo = new THREE.ExtrudeGeometry(createShoeSoleShape(1.04, 1.03), {
    depth: 0.011,
    bevelEnabled: false,
    curveSegments: 14,
  });
  midsoleGeo.rotateX(-Math.PI / 2);
  const midsoleMesh = new THREE.Mesh(midsoleGeo, materials.white);
  midsoleMesh.position.y = SHOE_SOLE_Y + SHOE_SOLE_HEIGHT - 0.002;
  shoe.add(midsoleMesh);

  // 밑창 뒤꿈치 마모 방지 포인트
  const heelPadGeo = new THREE.BoxGeometry(0.064, 0.012, 0.042);
  const heelPad = new THREE.Mesh(heelPadGeo, materials.soleTread);
  heelPad.position.set(0, SHOE_SOLE_Y + 0.006, -0.044);
  shoe.add(heelPad);

  // 신발 어퍼 본체
  const upperGeo = new THREE.ExtrudeGeometry(createShoeSoleShape(0.95, 0.96), {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 14,
  });
  upperGeo.rotateX(-Math.PI / 2);
  const upperMesh = new THREE.Mesh(upperGeo, materials.white);
  upperMesh.position.y = SHOE_SOLE_Y + SHOE_SOLE_HEIGHT + 0.006;
  shoe.add(upperMesh);

  // 둥근 앞코 토캡
  const toeGeo = new THREE.SphereGeometry(0.052, 16, 12);
  toeGeo.scale(1.02, 0.62, 1.24);
  const toeMesh = new THREE.Mesh(toeGeo, materials.white);
  toeMesh.position.set(0, SHOE_SOLE_Y + 0.046, 0.062);
  shoe.add(toeMesh);

  // 발등/힐 카운터 컬러 배색
  const heelGeo = new THREE.CylinderGeometry(0.049, 0.054, 0.054, 16, 1, false, Math.PI * 0.55, Math.PI * 0.9);
  const heelMesh = new THREE.Mesh(heelGeo, materials.jersey);
  heelMesh.position.set(0, SHOE_SOLE_Y + 0.055, -0.018);
  shoe.add(heelMesh);

  // 양말과 어퍼 이음새를 부드럽게 감싸는 발목 패딩 카라
  const ankleCollarGeo = new THREE.TorusGeometry(0.048, 0.011, 10, 20);
  ankleCollarGeo.rotateX(Math.PI / 2);
  const ankleCollar = new THREE.Mesh(ankleCollarGeo, materials.jersey);
  ankleCollar.position.set(0, SHOE_SOLE_Y + 0.086, -0.006);
  ankleCollar.rotation.x = 0.08;
  shoe.add(ankleCollar);

  // 양옆 팀 컬러 사이드 스트라이프
  const stripeGeo = new THREE.BoxGeometry(0.013, 0.017, 0.084);
  for (const xDir of [-1, 1]) {
    const stripe = new THREE.Mesh(stripeGeo, xDir === sideSign ? materials.accent : materials.jersey);
    stripe.position.set(xDir * 0.048, SHOE_SOLE_Y + 0.048, 0.013);
    stripe.rotation.y = xDir * -0.08;
    stripe.rotation.x = 0.08;
    shoe.add(stripe);
  }

  // 발목 혀(텅)
  const tongueGeo = new THREE.BoxGeometry(0.048, 0.036, 0.018);
  const tongue = new THREE.Mesh(tongueGeo, materials.jersey);
  tongue.position.set(0, SHOE_SOLE_Y + 0.088, 0.035);
  tongue.rotation.x = -0.34;
  shoe.add(tongue);

  // 심플한 신발끈 밴드 2줄
  const laceGeo = new THREE.BoxGeometry(0.058, 0.008, 0.012);
  for (let i = 0; i < 2; i += 1) {
    const lace = new THREE.Mesh(laceGeo, materials.accent);
    lace.position.set(0, SHOE_SOLE_Y + 0.075 - i * 0.011, 0.049 + i * 0.021);
    lace.rotation.x = 0.32;
    shoe.add(lace);
  }

  return shoe;
}

/**
 * 좌/우 다리 관절(고관절 구형 캡 + 반바지 통 + 다리 + 스포츠 양말 + 운동화)을 생성합니다.
 */
function createLeg(sideSign, materials) {
  const leg = new THREE.Group();
  leg.position.set(sideSign * LEG_OFFSET_X, HIP_Y, 0);

  // 고관절 구형 볼륨 (다리를 크게 들어도 골반 이음새가 벌어지지 않음)
  const hipCapGeo = new THREE.SphereGeometry(SHORTS_LEG_TOP_R, 16, 12);
  const hipCap = new THREE.Mesh(hipCapGeo, materials.shorts);
  leg.add(hipCap);

  // 반바지 허벅지 통
  const cuffGeo = new THREE.CylinderGeometry(SHORTS_LEG_TOP_R, SHORTS_LEG_BOTTOM_R, SHORTS_LEG_LENGTH, 18);
  const cuff = new THREE.Mesh(cuffGeo, materials.shorts);
  cuff.position.y = SHORTS_LEG_Y;
  leg.add(cuff);

  // 반바지 바깥쪽 포인트 스트라이프
  const sideStripeGeo = new THREE.BoxGeometry(0.008, SHORTS_LEG_LENGTH * 0.86, 0.032);
  const sideStripe = new THREE.Mesh(sideStripeGeo, materials.accent);
  sideStripe.position.set(sideSign * (SHORTS_LEG_TOP_R + 0.0005), SHORTS_LEG_Y + 0.002, 0);
  leg.add(sideStripe);

  // 반바지 밑단 테두리 링
  const hemGeo = new THREE.TorusGeometry(SHORTS_LEG_BOTTOM_R - 0.004, 0.0085, 8, 22);
  hemGeo.rotateX(Math.PI / 2);
  const hem = new THREE.Mesh(hemGeo, materials.accent);
  hem.position.y = SHORTS_LEG_Y - SHORTS_LEG_LENGTH * 0.46;
  leg.add(hem);

  // 허벅지 및 종아리 피부
  const legMesh = createLimbSegment(
    new THREE.Vector3(0, LEG_TOP_Y, 0),
    new THREE.Vector3(0, LEG_BOTTOM_Y, 0),
    LEG_TOP_R,
    LEG_BOTTOM_R,
    materials.skin,
    16,
  );
  leg.add(legMesh);

  // 양말 본체 (신발 발목 안쪽으로 깊게 삽입)
  const sockMesh = createLimbSegment(
    new THREE.Vector3(0, SOCK_TOP_Y, 0),
    new THREE.Vector3(0, SOCK_BOTTOM_Y, 0),
    SOCK_TOP_R,
    SOCK_BOTTOM_R,
    materials.white,
    16,
  );
  leg.add(sockMesh);

  // 양말 상단 스포츠 2줄 밴드
  const upperBandGeo = new THREE.TorusGeometry(SOCK_TOP_R - 0.001, 0.0058, 8, 20);
  upperBandGeo.rotateX(Math.PI / 2);
  const upperBand = new THREE.Mesh(upperBandGeo, materials.jersey);
  upperBand.position.y = SOCK_TOP_Y - 0.012;
  leg.add(upperBand);

  const lowerBandGeo = new THREE.TorusGeometry(SOCK_TOP_R - 0.002, 0.0048, 8, 20);
  lowerBandGeo.rotateX(Math.PI / 2);
  const lowerBand = new THREE.Mesh(lowerBandGeo, materials.accent);
  lowerBand.position.y = SOCK_TOP_Y - 0.027;
  leg.add(lowerBand);

  // 운동화
  const shoe = createShoe(sideSign, materials);
  leg.add(shoe);

  return leg;
}

/**
 * 골반과 반바지 허리단을 root에 배치해 다리가 스윙해도 이음새가 벌어지지 않게 합니다.
 */
function createPelvis(materials) {
  const pelvis = new THREE.Group();

  const bodyGeo = new THREE.CylinderGeometry(SHORTS_WAIST_TOP_R, SHORTS_WAIST_BOTTOM_R, SHORTS_WAIST_HEIGHT, 24);
  bodyGeo.scale(1, 1, SHORTS_SCALE_Z);
  const body = new THREE.Mesh(bodyGeo, materials.shorts);
  body.position.y = SHORTS_WAIST_Y;
  pelvis.add(body);

  // 엉덩이 하단을 둥글게 감싸는 캡
  const capGeo = new THREE.SphereGeometry(SHORTS_WAIST_BOTTOM_R * 0.96, 20, 14);
  capGeo.scale(1, 0.44, SHORTS_SCALE_Z);
  const cap = new THREE.Mesh(capGeo, materials.shorts);
  cap.position.y = SHORTS_WAIST_Y - SHORTS_WAIST_HEIGHT * 0.42;
  pelvis.add(cap);

  // 탄력 허리 밴드와 끈 포인트 (유니폼 밑단 아래에 자연스럽게 노출)
  const bandGeo = new THREE.CylinderGeometry(SHORTS_WAIST_TOP_R + 0.003, SHORTS_WAIST_TOP_R + 0.005, 0.032, 24);
  bandGeo.scale(1, 1, SHORTS_SCALE_Z);
  const band = new THREE.Mesh(bandGeo, materials.shorts);
  band.position.y = 0.482;
  pelvis.add(band);

  const drawstringGeo = new THREE.BoxGeometry(0.052, 0.011, 0.012);
  const drawstring = new THREE.Mesh(drawstringGeo, materials.white);
  drawstring.position.set(0, 0.478, SHORTS_WAIST_TOP_R * SHORTS_SCALE_Z + 0.004);
  pelvis.add(drawstring);

  return pelvis;
}

/**
 * LatheGeometry로 매끄러운 3.2등신 배드민턴 유니폼 상체와 카라/곡면 패턴/목을 만듭니다.
 */
function createTorso(materials) {
  const torso = new THREE.Group();
  torso.position.set(0, TORSO_PIVOT_Y, 0);

  // 매끄러운 체형의 유니폼 상의 프로파일
  const profilePoints = TORSO_PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
  const bodyGeo = new THREE.LatheGeometry(profilePoints, 28);
  bodyGeo.scale(TORSO_SCALE_X, 1, TORSO_SCALE_Z);
  const body = new THREE.Mesh(bodyGeo, materials.jersey);
  torso.add(body);

  // 상의 밑단 포인트 띠
  const hemR = getTorsoRadiusAtY(0.022);
  const hemGeo = new THREE.TorusGeometry(hemR, 0.010, 10, 32);
  hemGeo.rotateX(Math.PI / 2);
  hemGeo.scale(TORSO_SCALE_X * 1.015, 1, TORSO_SCALE_Z * 1.025);
  const hem = new THREE.Mesh(hemGeo, materials.accent);
  hem.position.y = 0.022;
  torso.add(hem);

  // 양옆 스포츠 사이드 패널 스트라이프 (상체 프로파일 곡면 밀착)
  for (const xDir of [-1, 1]) {
    const sideAngle = xDir * Math.PI * 0.5;
    const sidePoints = [0.045, 0.11, 0.18, 0.25, 0.295].map(
      (y) => getTorsoSurfacePoint(y, sideAngle, 0.0008),
    );
    torso.add(createTorsoStripe(sidePoints, 0.024, 0.0032, materials.accent));
  }

  // 앞면(가슴) 포인트 곡면 스트라이프
  const chestAccentPts = [-0.62, -0.31, 0, 0.31, 0.62].map(
    (a) => getTorsoSurfacePoint(0.258, a, 0.0008),
  );
  torso.add(createTorsoStripe(chestAccentPts, 0.012, 0.0028, materials.accent));

  const chestWhitePts = [-0.46, -0.23, 0, 0.23, 0.46].map(
    (a) => getTorsoSurfacePoint(0.232, a, 0.0008),
  );
  torso.add(createTorsoStripe(chestWhitePts, 0.0065, 0.0026, materials.white));

  // 뒷면(등) 어깨 요크 & 역동적인 쉐브론 포인트 (플레이어 후방 시점 가독성 강화)
  const backBarPts = [-0.68, -0.34, 0, 0.34, 0.68].map(
    (a) => getTorsoSurfacePoint(0.298, Math.PI + a, 0.0008),
  );
  torso.add(createTorsoStripe(backBarPts, 0.012, 0.0028, materials.accent));

  for (const xDir of [-1, 1]) {
    const chevronPts = [
      getTorsoSurfacePoint(0.228, Math.PI + xDir * 0.44, 0.0008),
      getTorsoSurfacePoint(0.205, Math.PI + xDir * 0.22, 0.0008),
      getTorsoSurfacePoint(0.182, Math.PI, 0.0008),
    ];
    torso.add(createTorsoStripe(chevronPts, 0.009, 0.0026, materials.white));
  }

  // 목 카라 링 (목을 빈틈없이 감싸는 밀착 비율)
  const collarGeo = new THREE.TorusGeometry(COLLAR_RADIUS, COLLAR_TUBE, 12, 28);
  collarGeo.rotateX(Math.PI / 2);
  collarGeo.scale(1, 1, COLLAR_SCALE_Z);
  const collar = new THREE.Mesh(collarGeo, materials.white);
  collar.position.set(0, COLLAR_Y, COLLAR_Z);
  collar.rotation.x = 0.08;
  torso.add(collar);

  const collarAccentGeo = new THREE.TorusGeometry(COLLAR_RADIUS + 0.014, 0.0065, 8, 28);
  collarAccentGeo.rotateX(Math.PI / 2);
  collarAccentGeo.scale(1, 1, COLLAR_SCALE_Z);
  const collarAccent = new THREE.Mesh(collarAccentGeo, materials.accent);
  collarAccent.position.set(0, COLLAR_Y - 0.009, COLLAR_Z);
  collarAccent.rotation.x = 0.08;
  torso.add(collarAccent);

  // V넥 장식
  const vNeckGeo = new THREE.ConeGeometry(0.032, 0.048, 3);
  vNeckGeo.rotateX(Math.PI);
  vNeckGeo.scale(1, 1, 0.35);
  const vNeck = new THREE.Mesh(vNeckGeo, materials.white);
  const vPos = getTorsoSurfacePoint(0.368, 0, 0.002);
  vNeck.position.copy(vPos);
  vNeck.rotation.x = -0.52;
  torso.add(vNeck);

  // 목 (상체와 머리 내부로 깊게 연장해 회전 시 틈이 전혀 생기지 않도록 함)
  const neckGeo = new THREE.CylinderGeometry(NECK_RADIUS_TOP, NECK_RADIUS_BOTTOM, NECK_HEIGHT, 20);
  const neck = new THREE.Mesh(neckGeo, materials.skin);
  neck.position.set(0, NECK_Y, NECK_OFFSET_Z);
  neck.rotation.x = 0.05;
  torso.add(neck);

  return torso;
}

/**
 * 배드민턴 라켓 3D 모델을 생성합니다. (원점 = 그립 중앙, 손잡이 -Y ~ +Y, 타원 헤드 XY 평면)
 */
function createRacket(materials) {
  const racketPivot = new THREE.Group();

  // 그립 엔드 캡
  const buttCapGeo = new THREE.CylinderGeometry(RACKET_GRIP_RADIUS * 0.95, RACKET_GRIP_RADIUS * 1.28, 0.022, 12);
  const buttCap = new THREE.Mesh(buttCapGeo, materials.racketAccent);
  buttCap.position.y = RACKET_GRIP_BOTTOM_Y;
  racketPivot.add(buttCap);

  // 그립 본체
  const gripLength = RACKET_GRIP_TOP_Y - RACKET_GRIP_BOTTOM_Y;
  const gripGeo = new THREE.CylinderGeometry(RACKET_GRIP_RADIUS, RACKET_GRIP_RADIUS * 1.05, gripLength, 14);
  const grip = new THREE.Mesh(gripGeo, materials.grip);
  grip.position.y = (RACKET_GRIP_BOTTOM_Y + RACKET_GRIP_TOP_Y) * 0.5;
  racketPivot.add(grip);

  // 그립 감김 테이프 질감 링
  const tapeRingGeo = new THREE.TorusGeometry(RACKET_GRIP_RADIUS + 0.0008, 0.0018, 6, 14);
  tapeRingGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 6; i += 1) {
    const ring = new THREE.Mesh(tapeRingGeo, materials.racketFrame);
    ring.position.y = RACKET_GRIP_BOTTOM_Y + 0.025 + i * 0.022;
    ring.rotation.z = 0.14;
    racketPivot.add(ring);
  }

  // 그립 상단 콘(연결 캡)
  const coneLength = RACKET_CONE_TOP_Y - RACKET_GRIP_TOP_Y;
  const coneGeo = new THREE.CylinderGeometry(RACKET_SHAFT_RADIUS * 1.4, RACKET_GRIP_RADIUS, coneLength, 12);
  const cone = new THREE.Mesh(coneGeo, materials.racketAccent);
  cone.position.y = RACKET_GRIP_TOP_Y + coneLength * 0.5;
  racketPivot.add(cone);

  // 얇은 샤프트
  const shaftLength = RACKET_SHAFT_TOP_Y - RACKET_CONE_TOP_Y;
  const shaftGeo = new THREE.CylinderGeometry(RACKET_SHAFT_RADIUS, RACKET_SHAFT_RADIUS * 1.1, shaftLength, 10);
  const shaft = new THREE.Mesh(shaftGeo, materials.racketFrame);
  shaft.position.y = RACKET_CONE_TOP_Y + shaftLength * 0.5;
  racketPivot.add(shaft);

  // 샤프트 중앙 포인트 띠
  const shaftStripeGeo = new THREE.CylinderGeometry(RACKET_SHAFT_RADIUS * 1.18, RACKET_SHAFT_RADIUS * 1.18, 0.036, 10);
  const shaftStripe = new THREE.Mesh(shaftStripeGeo, materials.racketAccent);
  shaftStripe.position.y = RACKET_CONE_TOP_Y + shaftLength * 0.58;
  racketPivot.add(shaftStripe);

  // T-조인트
  const tJointStemGeo = new THREE.CylinderGeometry(0.011, 0.0085, 0.026, 10);
  const tJointStem = new THREE.Mesh(tJointStemGeo, materials.racketAccent);
  tJointStem.position.y = RACKET_SHAFT_TOP_Y + 0.002;
  racketPivot.add(tJointStem);

  const tJointBarGeo = new THREE.BoxGeometry(0.044, 0.016, 0.018);
  const tJointBar = new THREE.Mesh(tJointBarGeo, materials.racketAccent);
  tJointBar.position.y = RACKET_HEAD_CENTER_Y - RACKET_HEAD_RY;
  racketPivot.add(tJointBar);

  // 타원형 헤드 프레임 (TubeGeometry)
  const framePoints = [];
  for (let i = 0; i < RACKET_FRAME_SEGMENTS; i += 1) {
    const angle = (i / RACKET_FRAME_SEGMENTS) * Math.PI * 2;
    const px = Math.cos(angle) * RACKET_HEAD_RX;
    const py = RACKET_HEAD_CENTER_Y + Math.sin(angle) * RACKET_HEAD_RY;
    framePoints.push(new THREE.Vector3(px, py, 0));
  }
  const frameCurve = new THREE.CatmullRomCurve3(framePoints, true);
  const frameGeo = new THREE.TubeGeometry(frameCurve, RACKET_FRAME_SEGMENTS * 2, RACKET_FRAME_TUBE_R, 10, true);
  const frameMesh = new THREE.Mesh(frameGeo, materials.racketFrame);
  racketPivot.add(frameMesh);

  // 프레임 양옆 포인트 범퍼 라인
  for (const xDir of [-1, 1]) {
    const bumperGeo = new THREE.BoxGeometry(0.009, 0.088, 0.019);
    const bumper = new THREE.Mesh(bumperGeo, materials.racketAccent);
    bumper.position.set(xDir * (RACKET_HEAD_RX + 0.003), RACKET_HEAD_CENTER_Y + 0.012, 0);
    racketPivot.add(bumper);
  }

  // 타원 내부로 정확히 잘린 얇은 교차 스트링 (세로 + 가로)
  const innerRx = RACKET_HEAD_RX - RACKET_FRAME_TUBE_R * 0.4;
  const innerRy = RACKET_HEAD_RY - RACKET_FRAME_TUBE_R * 0.4;

  // 세로 스트링 (메인)
  for (let i = 0; i < RACKET_STRING_VERTICAL_COUNT; i += 1) {
    const ratio = (i - (RACKET_STRING_VERTICAL_COUNT - 1) * 0.5) / ((RACKET_STRING_VERTICAL_COUNT + 1) * 0.5);
    const x = ratio * innerRx * 0.92;
    const chordHalfY = innerRy * Math.sqrt(Math.max(0, 1 - (x / innerRx) * (x / innerRx)));
    if (chordHalfY > 0.01) {
      const stringGeo = new THREE.BoxGeometry(RACKET_STRING_THICKNESS, chordHalfY * 2, RACKET_STRING_THICKNESS);
      const stringMesh = new THREE.Mesh(stringGeo, materials.racketString);
      stringMesh.position.set(x, RACKET_HEAD_CENTER_Y, 0);
      racketPivot.add(stringMesh);
    }
  }

  // 가로 스트링 (크로스)
  for (let i = 0; i < RACKET_STRING_HORIZONTAL_COUNT; i += 1) {
    const ratio = (i - (RACKET_STRING_HORIZONTAL_COUNT - 1) * 0.5) / ((RACKET_STRING_HORIZONTAL_COUNT + 1) * 0.5);
    const y = ratio * innerRy * 0.92;
    const chordHalfX = innerRx * Math.sqrt(Math.max(0, 1 - (y / innerRy) * (y / innerRy)));
    if (chordHalfX > 0.01) {
      const stringGeo = new THREE.BoxGeometry(chordHalfX * 2, RACKET_STRING_THICKNESS, RACKET_STRING_THICKNESS);
      const stringMesh = new THREE.Mesh(stringGeo, materials.racketString);
      stringMesh.position.set(0, RACKET_HEAD_CENTER_Y + y, 0);
      racketPivot.add(stringMesh);
    }
  }

  // 라켓 스트링 정중앙 앵커 (셔틀콕 타격 위치 추적용)
  const racketHead = new THREE.Object3D();
  racketHead.position.set(0, RACKET_HEAD_CENTER_Y, 0);
  racketPivot.add(racketHead);

  return { racketPivot, racketHead };
}

/**
 * 팔 관절(어깨 밀착 반소매 + 매끄러운 상완·팔꿈치·하완 + 테이퍼드 아대 + 손, 라켓 보유 시 라켓 포함)을 생성합니다.
 */
function createArm(isRight, materials, hasRacket = isRight) {
  // 정면(+Z) 기준 오른팔은 -X, 왼팔은 +X
  const sideSign = isRight ? -1 : 1;
  const arm = new THREE.Group();
  arm.position.set(sideSign * SHOULDER_X, SHOULDER_Y, 0);

  const shoulderPos = new THREE.Vector3(0, 0, 0);
  const elbowPos = new THREE.Vector3(0, -UPPER_ARM_LEN, 0);
  const handLocalPos = new THREE.Vector3(0, -FOREARM_LEN, 0);
  const sleeveDir = new THREE.Vector3(0, -1, 0);
  const forearmDir = new THREE.Vector3(0, -1, 0);

  // 어깨 관절 구형 볼륨 (상체 내부로 깊게 결합해 어떤 회전에서도 틈이 없음)
  const shoulderCapGeo = new THREE.SphereGeometry(SLEEVE_RADIUS_TOP, 16, 14);
  const shoulderCap = new THREE.Mesh(shoulderCapGeo, materials.jersey);
  arm.add(shoulderCap);

  const sleeveEnd = shoulderPos.clone().addScaledVector(sleeveDir, SLEEVE_LENGTH);
  const sleeve = createLimbSegment(
    shoulderPos,
    sleeveEnd,
    SLEEVE_RADIUS_TOP,
    SLEEVE_RADIUS_BOTTOM,
    materials.jersey,
    16,
  );
  arm.add(sleeve);

  // 소매 끝 포인트 링
  const cuffGeo = new THREE.TorusGeometry(SLEEVE_RADIUS_BOTTOM - 0.004, 0.0075, 10, 22);
  cuffGeo.rotateX(Math.PI / 2);
  const cuff = new THREE.Mesh(cuffGeo, materials.accent);
  cuff.position.copy(sleeveEnd);
  cuff.quaternion.setFromUnitVectors(UP_AXIS, sleeveDir);
  arm.add(cuff);

  // 상완 (어깨 내부에서 시작해 소매 안쪽 빈 공간 방지, 팔꿈치까지 수직 일직선)
  const upperArm = createLimbSegment(shoulderPos, elbowPos, ARM_RADIUS_TOP, ARM_RADIUS_ELBOW, materials.skin, 16);
  arm.add(upperArm);

  // 팔꿈치 관절 그룹 (기본 회전 [0, 0, 0]에서 상완-하완-손-라켓이 완전 일직선)
  const elbow = new THREE.Group();
  elbow.position.copy(elbowPos);
  arm.add(elbow);

  // 팔꿈치 관절 구체 (상완 끝과 하완 시작 반지름에 정확히 일치해 회전 시 틈이 없음)
  const elbowGeo = new THREE.SphereGeometry(ARM_RADIUS_ELBOW, 16, 12);
  const elbowMesh = new THREE.Mesh(elbowGeo, materials.skin);
  elbow.add(elbowMesh);

  // 하완 (팔꿈치 원점에서 수직 아래 -FOREARM_LEN)
  const forearm = createLimbSegment(
    new THREE.Vector3(0, 0, 0),
    handLocalPos,
    ARM_RADIUS_ELBOW,
    ARM_RADIUS_WRIST,
    materials.skin,
    16,
  );
  elbow.add(forearm);

  // 손목 아대 (하완 굵기 변화에 맞춘 테이퍼드 형태 + 부드러운 마감 링)
  const wristbandCenter = handLocalPos.clone().addScaledVector(forearmDir, WRISTBAND_OFFSET);
  const wristbandGroup = new THREE.Group();
  wristbandGroup.position.copy(wristbandCenter);
  wristbandGroup.quaternion.setFromUnitVectors(UP_AXIS, forearmDir);

  const wristbandGeo = new THREE.CylinderGeometry(
    WRISTBAND_RADIUS_TOP,
    WRISTBAND_RADIUS_BOTTOM,
    WRISTBAND_LENGTH,
    18,
  );
  wristbandGroup.add(new THREE.Mesh(wristbandGeo, materials.accent));

  // 아대 중앙 흰색 띠
  const bandLineRadius = (WRISTBAND_RADIUS_TOP + WRISTBAND_RADIUS_BOTTOM) * 0.5 + 0.0008;
  const bandLineGeo = new THREE.CylinderGeometry(bandLineRadius, bandLineRadius, 0.011, 18);
  wristbandGroup.add(new THREE.Mesh(bandLineGeo, materials.white));

  // 아대 상/하단 둥근 마감 테두리
  const topRimGeo = new THREE.TorusGeometry(WRISTBAND_RADIUS_TOP - 0.002, 0.0036, 8, 20);
  topRimGeo.rotateX(Math.PI / 2);
  const topRim = new THREE.Mesh(topRimGeo, materials.accent);
  topRim.position.y = WRISTBAND_LENGTH * 0.5 - 0.002;
  wristbandGroup.add(topRim);

  const bottomRimGeo = new THREE.TorusGeometry(WRISTBAND_RADIUS_BOTTOM - 0.002, 0.0036, 8, 20);
  bottomRimGeo.rotateX(Math.PI / 2);
  const bottomRim = new THREE.Mesh(bottomRimGeo, materials.accent);
  bottomRim.position.y = -WRISTBAND_LENGTH * 0.5 + 0.002;
  wristbandGroup.add(bottomRim);

  elbow.add(wristbandGroup);

  // 하완 방향에 자연스럽게 정렬된 손 + 엄지
  const handGroup = new THREE.Group();
  handGroup.position.copy(handLocalPos);

  const handGeo = new THREE.SphereGeometry(HAND_RADIUS, 16, 14);
  handGeo.scale(0.86, 1.08, 0.96);
  handGroup.add(new THREE.Mesh(handGeo, materials.skin));

  const thumbGeo = new THREE.CapsuleGeometry(0.013, 0.022, 6, 10);
  const thumb = new THREE.Mesh(thumbGeo, materials.skin);
  thumb.position.set(-sideSign * 0.028, 0.006, 0.022);
  thumb.rotation.z = sideSign * -0.52;
  thumb.rotation.x = 0.42;
  handGroup.add(thumb);

  elbow.add(handGroup);

  let racketPivot = null;
  let racketHead = null;
  if (hasRacket) {
    const racketResult = createRacket(materials);
    racketPivot = racketResult.racketPivot;
    racketHead = racketResult.racketHead;
    racketPivot.position.copy(handLocalPos);
    elbow.add(racketPivot);
  }

  return { arm, elbow, racketPivot, racketHead };
}

/**
 * 슬림한 두상, 밀착형 스포츠 헤어스타일, 샤프하고 멋있는 스포츠 애니메이션풍 표정을 생성합니다.
 */
function createHead(materials) {
  const head = new THREE.Group();
  head.position.set(0, HEAD_PIVOT_Y, 0);

  // 얼굴/두상 기본 타원체
  const skullGeo = new THREE.SphereGeometry(HEAD_RADIUS, 32, 24);
  skullGeo.scale(HEAD_SCALE_X, HEAD_SCALE_Y, HEAD_SCALE_Z);
  const skull = new THREE.Mesh(skullGeo, materials.skin);
  skull.position.y = HEAD_CENTER_Y;
  head.add(skull);

  // 귀 + 귓바퀴 음영 (두상 옆선에 부드럽게 밀착)
  for (const xDir of [-1, 1]) {
    const earGeo = new THREE.SphereGeometry(0.041, 14, 12);
    earGeo.scale(0.54, 0.94, 0.76);
    const ear = new THREE.Mesh(earGeo, materials.skin);
    ear.position.set(xDir * (HEAD_RX - 0.013), HEAD_CENTER_Y - 0.014, -0.014);
    ear.rotation.y = xDir * 0.22;
    head.add(ear);

    const innerEarGeo = new THREE.SphereGeometry(0.024, 12, 8);
    innerEarGeo.scale(0.34, 0.78, 0.62);
    const innerEar = new THREE.Mesh(innerEarGeo, materials.innerEar);
    innerEar.position.set(xDir * (HEAD_RX - 0.002), HEAD_CENTER_Y - 0.014, -0.008);
    innerEar.rotation.y = xDir * 0.22;
    head.add(innerEar);
  }

  // 두상에 얇게 밀착되는 기본 헤어 베이스 (앞 경계를 정수리 쪽으로 높여 일자 모자 선 제거)
  const hairCapGeo = new THREE.SphereGeometry(HEAD_RADIUS * 1.015, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.46);
  hairCapGeo.scale(HEAD_SCALE_X, HEAD_SCALE_Y, HEAD_SCALE_Z);
  const hairCap = new THREE.Mesh(hairCapGeo, materials.hair);
  hairCap.position.set(0, HEAD_CENTER_Y + 0.003, -0.005);
  hairCap.rotation.x = -0.72;
  head.add(hairCap);

  // 뒤통수 하단 밀착 채움 레이어 (가닥 사이로 피부가 비치지 않게 보강)
  const backFillGeo = new THREE.SphereGeometry(HEAD_RADIUS * 0.996, 28, 18);
  backFillGeo.scale(HEAD_SCALE_X * 0.92, HEAD_SCALE_Y * 0.76, HEAD_SCALE_Z * 0.90);
  const backFill = new THREE.Mesh(backFillGeo, materials.hair);
  backFill.position.set(0, HEAD_CENTER_Y - 0.024, -0.028);
  head.add(backFill);

  // 정수리에서 자연스럽게 흐르는 넓고 매끄러운 스포츠 헤어 리본 레이어
  const crownStrands = [
    {
      pts: [[1.22, -0.35, -0.005], [1.42, 0.20, 0.010], [1.26, 2.35, 0.013], [0.82, 2.75, 0.007]],
      w: 0.064,
      t: 0.011,
    },
    {
      pts: [[1.08, 0.35, -0.005], [1.34, 0.85, 0.011], [1.14, 2.05, 0.013], [0.68, 2.35, 0.008]],
      w: 0.060,
      t: 0.010,
    },
    {
      pts: [[1.10, -0.82, -0.005], [1.32, -1.25, 0.011], [1.06, -2.15, 0.012], [0.62, -2.55, 0.007]],
      w: 0.058,
      t: 0.010,
    },
    {
      pts: [[0.92, 0.96, -0.005], [1.10, 1.56, 0.009], [0.76, 2.06, 0.011], [0.36, 2.26, 0.006]],
      w: 0.052,
      t: 0.009,
    },
    {
      pts: [[0.92, -0.96, -0.005], [1.10, -1.56, 0.009], [0.76, -2.06, 0.011], [0.36, -2.26, 0.006]],
      w: 0.052,
      t: 0.009,
    },
    {
      pts: [[1.32, 0.0, -0.005], [1.48, 1.10, 0.013], [1.20, 2.95, 0.012], [0.86, -3.05, 0.008]],
      w: 0.066,
      t: 0.011,
    },
  ];
  for (const strand of crownStrands) {
    const pts = strand.pts.map(([lat, lon, off]) => getSkullPoint(lat, lon, off));
    head.add(createHairStrand(pts, strand.w, strand.t, materials.hair, 14, 10));
  }

  // 이마 위에서 자연스럽게 겹쳐 내려오는 풍성하고 날렵한 앞머리 가닥 8개 (일자 캡 경계 차단)
  const bangStrands = [
    {
      pts: [[1.16, -0.28, -0.005], [0.88, -0.68, 0.008], [0.56, -0.88, 0.009], [0.28, -0.94, 0.004]],
      w: 0.042,
      t: 0.010,
    },
    {
      pts: [[1.22, -0.22, -0.005], [0.90, -0.48, 0.009], [0.56, -0.62, 0.010], [0.27, -0.66, 0.004]],
      w: 0.042,
      t: 0.010,
    },
    {
      pts: [[1.26, -0.16, -0.005], [0.92, -0.32, 0.010], [0.58, -0.40, 0.010], [0.30, -0.42, 0.004]],
      w: 0.040,
      t: 0.010,
    },
    {
      pts: [[1.28, -0.10, -0.005], [0.94, -0.14, 0.011], [0.60, -0.18, 0.010], [0.36, -0.20, 0.004]],
      w: 0.036,
      t: 0.009,
    },
    {
      pts: [[1.26, -0.02, -0.005], [0.92, 0.14, 0.011], [0.58, 0.18, 0.010], [0.32, 0.16, 0.004]],
      w: 0.040,
      t: 0.010,
    },
    {
      pts: [[1.22, 0.14, -0.005], [0.88, 0.34, 0.010], [0.54, 0.44, 0.010], [0.26, 0.44, 0.004]],
      w: 0.042,
      t: 0.010,
    },
    {
      pts: [[1.14, 0.34, -0.005], [0.82, 0.56, 0.009], [0.48, 0.72, 0.009], [0.22, 0.78, 0.004]],
      w: 0.042,
      t: 0.010,
    },
    {
      pts: [[1.04, 0.58, -0.005], [0.72, 0.82, 0.009], [0.38, 0.98, 0.008], [0.14, 1.06, 0.003]],
      w: 0.040,
      t: 0.009,
    },
  ];
  for (const strand of bangStrands) {
    const pts = strand.pts.map(([lat, lon, off]) => getSkullPoint(lat, lon, off));
    head.add(createHairStrand(pts, strand.w, strand.t, materials.hair, 14, 10));
  }

  // 귀 앞쪽을 부드럽게 이어 감싸는 옆머리/구레나룻
  for (const xDir of [-1, 1]) {
    const outerSidePts = [
      [0.92, xDir * 1.02, -0.005],
      [0.54, xDir * 1.20, 0.009],
      [0.14, xDir * 1.30, 0.008],
      [-0.20, xDir * 1.24, 0.002],
    ].map(([lat, lon, off]) => getSkullPoint(lat, lon, off));
    head.add(createHairStrand(outerSidePts, 0.038, 0.009, materials.hair, 12, 10));

    const innerSidePts = [
      [0.74, xDir * 1.18, -0.005],
      [0.36, xDir * 1.36, 0.008],
      [0.02, xDir * 1.42, 0.007],
      [-0.28, xDir * 1.36, 0.002],
    ].map(([lat, lon, off]) => getSkullPoint(lat, lon, off));
    head.add(createHairStrand(innerSidePts, 0.032, 0.008, materials.hair, 12, 10));
  }

  // 뒷머리 넓고 매끄러운 레이어드 가닥 7개 (후방 카메라 실루엣을 깔끔하게 정리)
  const backLons = [-2.05, -2.35, -2.68, Math.PI, 2.68, 2.35, 2.05];
  for (let i = 0; i < backLons.length; i += 1) {
    const lon = backLons[i];
    const centerDist = Math.abs(i - 3);
    const endLat = -0.68 + centerDist * 0.055;
    const pts = [
      getSkullPoint(0.48, lon, -0.005),
      getSkullPoint(0.08, lon, 0.009),
      getSkullPoint(-0.34, lon, 0.010),
      getSkullPoint(endLat, lon, 0.007 + (3 - centerDist) * 0.002),
    ];
    head.add(createHairStrand(pts, 0.056 - centerDist * 0.004, 0.010, materials.hair, 14, 10));
  }

  // 뒷머리 중간 층 포인트 볼륨 (부드럽고 풍성한 층감 연출)
  const backUpperLons = [-2.20, -2.72, 2.72, 2.20];
  for (const lon of backUpperLons) {
    const pts = [
      getSkullPoint(0.78, lon, -0.005),
      getSkullPoint(0.42, lon, 0.010),
      getSkullPoint(0.06, lon, 0.012),
      getSkullPoint(-0.22, lon, 0.008),
    ];
    head.add(createHairStrand(pts, 0.054, 0.010, materials.hair, 12, 10));
  }

  // 동그랗고 깔끔한 눈 + 늠름하고 집중력 있는 눈썹으로 표현한 스포츠 애니메이션풍 표정
  for (const xDir of [-1, 1]) {
    // 둥근 흰자(공막)
    head.add(createScleraPatch(xDir, 0.0018, materials.sclera));

    // 또렷하고 둥근 홍채 (윗눈꺼풀에 과하게 잘리지 않도록 여유 있게 배치)
    head.add(
      createClippedEyeOval(
        xDir,
        IRIS_RX,
        IRIS_RY,
        IRIS_OFFSET_U,
        IRIS_OFFSET_Y,
        0.0029,
        0.99,
        materials.eyeIris,
      ),
    );

    // 홍채 상단 짙은 음영 (원형 홍채 비율에 맞춰 동일하게 축소)
    head.add(
      createIrisUpperShade(
        xDir,
        IRIS_RX * 0.99,
        IRIS_RY * 0.99,
        IRIS_OFFSET_U,
        IRIS_OFFSET_Y,
        0.0033,
        materials.eyeIrisDark,
      ),
    );

    // 짙은 둥근 눈동자(동공)
    head.add(
      createClippedEyeOval(
        xDir,
        PUPIL_RX,
        PUPIL_RY,
        IRIS_OFFSET_U,
        IRIS_OFFSET_Y,
        0.0037,
        0.99,
        materials.eye,
      ),
    );

    // 눈 공막 바깥 테두리 전체(360도 닫힌 루프)를 감싸는 검은색 윤곽선
    head.add(createClosedEyeOutline(xDir, EYE_OUTLINE_PUSH_OUT, EYE_OUTLINE_DEPTH_SCALE, materials.eyelid));

    // 늠름하고 세련된 눈썹 (정원 눈 상단과 겹치지 않도록 간격 확보)
    const browPoints = [
      { x: xDir * 0.036, y: 0.0195, r: 0.0020 },
      { x: xDir * 0.049, y: 0.0225, r: 0.0054 },
      { x: xDir * 0.073, y: 0.0275, r: 0.0050 },
      { x: xDir * 0.096, y: 0.0310, r: 0.0034 },
      { x: xDir * 0.110, y: 0.0305, r: 0.0012 },
    ];
    head.add(createSurfaceStroke(browPoints, 0.0042, 0.56, materials.hair, 16, 8));
  }

  // 얼굴 표면에 매끄럽게 이어지는 콧대
  head.add(createNoseBridge(materials.skin));

  // 자신감 있는 옅은 미소 라인
  const mouthPoints = [
    { x: -0.025, y: -0.095, r: 0.0012 },
    { x: -0.010, y: -0.099, r: 0.0038 },
    { x: 0.008, y: -0.098, r: 0.0039 },
    { x: 0.027, y: -0.091, r: 0.0014 },
  ];
  head.add(createSurfaceStroke(mouthPoints, 0.0030, 0.48, materials.mouth, 14, 8));

  return head;
}

/**
 * 슬림한 3.2등신 배드민턴 선수 3D 모델을 생성합니다.
 *
 * @param {object} [options]
 * @param {string} [options.jerseyColor='#2563eb'] 유니폼 상의 색상
 * @param {string} [options.accentColor='#facc15'] 포인트/아대 색상
 * @param {string} [options.skinColor='#fcd5b5'] 피부 색상
 * @param {string} [options.hairColor='#1e293b'] 머리카락 색상
 * @param {number} [options.facingZ=-1] 바라보는 Z 방향 (-1이면 -Z, 1이면 +Z)
 * @param {'left'|'right'} [options.handedness='right'] 주 사용 손 (왼손잡이/오른손잡이)
 */
export function createCharacterModel(options = {}) {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const materials = createMaterials(config);
  const isLeftHanded = config.handedness === 'left';

  const group = new THREE.Group();
  group.scale.setScalar(CHARACTER_SCALE);
  const root = new THREE.Group();
  group.add(root);

  // 로컬 모델은 +Z를 정면으로 두고, facingZ 옵션으로 전체 방향을 회전합니다.
  group.rotation.y = config.facingZ < 0 ? Math.PI : 0;

  // 하체 (발바닥 y = 0.00 ~ 0.50m)
  const pelvis = createPelvis(materials);
  root.add(pelvis);

  const leftLeg = createLeg(1, materials);
  const rightLeg = createLeg(-1, materials);
  root.add(leftLeg);
  root.add(rightLeg);

  // 상체 (y = 0.50 ~ 0.92m)
  const torso = createTorso(materials);
  root.add(torso);

  const leftArmResult = createArm(false, materials, isLeftHanded);
  const rightArmResult = createArm(true, materials, !isLeftHanded);
  const racketResult = isLeftHanded ? leftArmResult : rightArmResult;
  torso.add(leftArmResult.arm);
  torso.add(rightArmResult.arm);

  // 머리 (y = 0.90 ~ 1.39m)
  const head = createHead(materials);
  torso.add(head);

  // 모든 메쉬에 그림자 생성 및 수신 적용
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  const character = {
    group,
    handedness: isLeftHanded ? 'left' : 'right',
    joints: {
      root,
      torso,
      head,
      leftArm: leftArmResult.arm,
      rightArm: rightArmResult.arm,
      leftElbow: leftArmResult.elbow,
      rightElbow: rightArmResult.elbow,
      racketPivot: racketResult.racketPivot,
      racketHead: racketResult.racketHead,
      leftLeg,
      rightLeg,
    },
  };

  // 초기 기본 자세(idle) 적용
  updateCharacterAnimation(character, 'idle', 0);

  return character;
}

/**
 * 0~1 사이 값을 부드러운 S커브(smoothstep)로 변환합니다.
 */
function smoothstep01(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * 0~1 사이 값을 가속 커브(ease-in quadratic)로 변환합니다.
 */
function easeInQuad(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped;
}

/**
 * 0~1 사이 값을 감속 커브(ease-out quadratic)로 변환합니다.
 */
function easeOutQuad(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;
  return 1 - inv * inv;
}

/**
 * 0~1 사이 값을 강한 감속 커브(ease-out cubic)로 변환합니다.
 */
function easeOutCubic(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;
  return 1 - inv * inv * inv;
}

/**
 * 시작/끝 기울기(m0, m1)를 지정해 구간 경계에서 속도가 자연스럽게 이어지는 큐빅 에르미트 이징 함수를 만듭니다.
 */
function makeHermiteEase(m0, m1) {
  return (t) => {
    const c = Math.max(0, Math.min(1, t));
    const c2 = c * c;
    const c3 = c2 * c;
    const h10 = c3 - 2 * c2 + c;
    const h01 = -2 * c3 + 3 * c2;
    const h11 = c3 - c2;
    return h01 + m0 * h10 + m1 * h11;
  };
}

/**
 * 두 숫자를 선형 보간합니다.
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 경과 시간을 주기(duration) 내의 0~1 순환 진행률로 정규화합니다.
 */
function getCycleProgress(time, duration) {
  return (((time % duration) + duration) % duration) / duration;
}

/**
 * 키프레임 배열에서 진행률(0~1)에 해당하는 보간 포즈를 계산합니다.
 */
function sampleKeyframes(keyframes, progress) {
  if (progress <= keyframes[0].t) {
    return keyframes[0].pose;
  }
  for (let i = 1; i < keyframes.length; i += 1) {
    const prev = keyframes[i - 1];
    const next = keyframes[i];
    if (progress <= next.t) {
      const span = Math.max(1e-6, next.t - prev.t);
      const localT = (progress - prev.t) / span;
      const eased = next.ease ? next.ease(localT) : smoothstep01(localT);
      return lerpPose(prev.pose, next.pose, eased);
    }
  }
  return keyframes[keyframes.length - 1].pose;
}

// [임시 동작 프리뷰] 배드민턴 9가지 기술 동작 키프레임 정의 (t = 0 시작 및 t = 1 복귀를 READY_POSE로 통일)
const SMASH_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.24,
    ease: smoothstep01,
    pose: {
      rootY: 0.018,
      rootZ: -0.03,
      rootRot: [0, 0, 0],
      torso: [-0.18, -0.52, -0.06],
      head: [-0.16, 0.42, 0.03],
      leftArm: [-1.22, 0.20, 0.36],
      leftElbow: [-0.25, 0, 0],
      rightArm: [-3.08, -0.18, -0.36],
      rightElbow: [-0.95, 0, 0],
      racketPivot: [2.10, -0.12, 0.22],
      leftLeg: [-0.22, 0, 0],
      rightLeg: [0.26, 0, 0],
    },
  },
  {
    t: 0.42,
    ease: easeInQuad,
    pose: {
      rootY: 0.115,
      rootZ: 0.04,
      rootRot: [0, 0, 0],
      torso: [0.02, 0.12, 0.04],
      head: [-0.22, -0.08, -0.02],
      leftArm: [0.30, -0.10, 0.44],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-2.98, 0.02, -0.18],
      rightElbow: [0, 0, 0],
      racketPivot: [3.12, 0.04, 0.02],
      leftLeg: [-0.32, 0, 0],
      rightLeg: [0.36, 0, 0],
    },
  },
  {
    t: 0.62,
    ease: easeOutQuad,
    pose: {
      rootY: 0.018,
      rootZ: 0.06,
      rootRot: [0, 0, 0],
      torso: [0.36, 0.52, 0.06],
      head: [-0.20, -0.38, 0],
      leftArm: [0.64, -0.20, 0.48],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-0.72, 0.28, 0.32],
      rightElbow: [-0.38, 0, 0],
      racketPivot: [1.92, 0.28, -0.18],
      leftLeg: [-0.34, 0, 0],
      rightLeg: [0.28, 0, 0],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 공중 점프(;) 시 라켓을 뒤로 젖히고 왼팔을 들어 올린 스매시 준비 자세
const JUMP_READY_POSE = {
  rootY: 0,
  rootZ: -0.02,
  rootRot: [0, 0, 0],
  torso: [-0.28, -0.58, -0.08],
  head: [-0.26, 0.44, 0.04],
  leftArm: [-1.42, 0.20, 0.42],
  leftElbow: [-0.22, 0, 0],
  rightArm: [-3.18, -0.20, -0.38],
  rightElbow: [-1.02, 0, 0],
  racketPivot: [2.05, -0.12, 0.24],
  leftLeg: [-0.28, 0, 0.05],
  rightLeg: [0.76, 0, -0.05],
};

const JUMP_SMASH_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.18,
    ease: smoothstep01,
    pose: {
      rootY: 0.015,
      rootZ: -0.04,
      rootRot: [0, 0, 0],
      torso: [0.34, -0.22, -0.02],
      head: [-0.28, 0.18, 0],
      leftArm: [0.22, 0.04, 0.28],
      leftElbow: [-0.55, 0, 0],
      rightArm: [0.26, -0.12, -0.24],
      rightElbow: [-0.55, 0, 0],
      racketPivot: [0.62, -0.24, 0.18],
      leftLeg: [-0.34, 0, 0.05],
      rightLeg: [0.36, 0, -0.05],
    },
  },
  {
    t: 0.38,
    ease: easeOutQuad,
    pose: {
      rootY: 0.72,
      rootZ: -0.02,
      rootRot: [0, 0, 0],
      torso: [-0.28, -0.58, -0.08],
      head: [-0.26, 0.44, 0.04],
      leftArm: [-1.42, 0.20, 0.42],
      leftElbow: [-0.22, 0, 0],
      rightArm: [-3.18, -0.20, -0.38],
      rightElbow: [-1.02, 0, 0],
      racketPivot: [2.05, -0.12, 0.24],
      leftLeg: [-0.28, 0, 0.05],
      rightLeg: [0.76, 0, -0.05],
    },
  },
  {
    t: 0.52,
    ease: easeInQuad,
    pose: {
      rootY: 0.84,
      rootZ: 0.04,
      rootRot: [0, 0, 0],
      torso: [0.04, 0.14, 0.04],
      head: [-0.24, -0.10, -0.02],
      leftArm: [0.34, -0.10, 0.46],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-2.98, 0.04, -0.18],
      rightElbow: [0, 0, 0],
      racketPivot: [3.12, 0.04, 0.02],
      leftLeg: [-0.52, 0, 0.04],
      rightLeg: [0.46, 0, -0.04],
    },
  },
  {
    t: 0.65,
    ease: easeInQuad,
    pose: {
      rootY: 0.48,
      rootZ: 0.08,
      rootRot: [0, 0, 0],
      torso: [0.42, 0.50, 0.06],
      head: [-0.26, -0.36, 0],
      leftArm: [0.68, -0.22, 0.50],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-0.66, 0.30, 0.34],
      rightElbow: [-0.36, 0, 0],
      racketPivot: [1.85, 0.26, -0.16],
      leftLeg: [-0.36, 0, 0.05],
      rightLeg: [0.24, 0, -0.05],
    },
  },
  {
    t: 0.78,
    ease: easeOutQuad,
    pose: {
      rootY: 0.016,
      rootZ: 0.10,
      rootRot: [0, 0, 0],
      torso: [0.30, 0.24, 0.03],
      head: [-0.22, -0.18, 0],
      leftArm: [0.18, -0.06, 0.34],
      leftElbow: [-0.48, 0, 0],
      rightArm: [-0.52, 0.10, 0.04],
      rightElbow: [-0.48, 0, 0],
      racketPivot: [0.95, -0.06, 0.08],
      leftLeg: [-0.34, 0, 0.06],
      rightLeg: [0.32, 0, -0.06],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 다이빙: 낮은 준비 자세 -> 왼발 도약 -> 대각선 옆앞 저공 신장·걷어 올리기 -> 왼손 바닥 착지·복귀
const DIVE_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.11,
    ease: smoothstep01,
    pose: {
      rootY: 0.042,
      rootZ: 0.06,
      rootRot: [0.24, 0.08, 0.14],
      torso: [0.26, -0.10, 0.06],
      head: [-0.46, 0.04, -0.14],
      leftArm: [-0.30, 0.06, 0.44],
      leftElbow: [-0.45, 0, 0],
      rightArm: [-0.96, -0.12, -0.30],
      rightElbow: [-0.55, 0, 0],
      racketPivot: [0.92, -0.18, 0.18],
      leftLeg: [0.36, 0, 0.14],
      rightLeg: [-0.42, 0, -0.14],
    },
  },
  {
    t: 0.22,
    ease: easeOutQuad,
    pose: {
      rootY: 0.22,
      rootZ: 0.26,
      rootRot: [0.78, 0.22, 0.44],
      torso: [0.10, -0.16, 0.12],
      head: [-0.96, -0.16, -0.32],
      leftArm: [-0.58, 0.08, 0.46],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-2.35, -0.02, -0.18],
      rightElbow: [-0.20, 0, 0],
      racketPivot: [2.56, -0.02, 0.08],
      leftLeg: [0.28, 0, 0.18],
      rightLeg: [-0.14, 0, -0.14],
    },
  },
  {
    t: 0.36,
    ease: makeHermiteEase(1.25, 0.72),
    pose: {
      rootY: 0.22,
      rootZ: 0.50,
      rootRot: [1.08, 0.28, 0.56],
      torso: [0.06, -0.18, 0.12],
      head: [-1.24, -0.24, -0.46],
      leftArm: [-1.28, -0.08, 0.10],
      leftElbow: [-0.15, 0, 0],
      rightArm: [-3.02, 0.10, -0.14],
      rightElbow: [0, 0, 0],
      racketPivot: [3.10, 0.04, 0.04],
      leftLeg: [0.18, 0, 0.16],
      rightLeg: [0.04, 0, -0.10],
    },
  },
  {
    t: 0.52,
    ease: makeHermiteEase(0.85, 0.55),
    pose: {
      rootY: 0.15,
      rootZ: 0.58,
      rootRot: [1.06, 0.26, 0.50],
      torso: [0.10, -0.14, 0.08],
      head: [-1.20, -0.22, -0.42],
      leftArm: [-1.58, -0.18, -0.02],
      leftElbow: [-0.12, 0, 0],
      rightArm: [-2.88, 0.12, -0.12],
      rightElbow: [0, 0, 0],
      racketPivot: [2.98, 0.06, 0.02],
      leftLeg: [-0.26, 0, 0.14],
      rightLeg: [0.22, 0, -0.12],
    },
  },
  {
    t: 0.72,
    ease: smoothstep01,
    pose: {
      rootY: 0.105,
      rootZ: 0.40,
      rootRot: [0.64, 0.16, 0.26],
      torso: [0.24, -0.08, 0.06],
      head: [-0.82, -0.12, -0.22],
      leftArm: [-1.22, -0.10, 0.14],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-1.48, 0.06, -0.18],
      rightElbow: [-0.38, 0, 0],
      racketPivot: [1.92, -0.06, 0.10],
      leftLeg: [-0.42, 0, 0.10],
      rightLeg: [0.36, 0, -0.10],
    },
  },
  {
    t: 0.86,
    ease: smoothstep01,
    pose: {
      rootY: 0.046,
      rootZ: 0.16,
      rootRot: [0.20, 0.05, 0.07],
      torso: [0.18, -0.04, 0.02],
      head: [-0.28, 0.02, -0.04],
      leftArm: [-0.54, 0.04, 0.28],
      leftElbow: [-0.40, 0, 0],
      rightArm: [-0.78, -0.06, -0.18],
      rightElbow: [-0.42, 0, 0],
      racketPivot: [1.22, -0.18, 0.20],
      leftLeg: [-0.22, 0, 0.04],
      rightLeg: [0.22, 0, -0.04],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 백핸드 숏 서브: 오른발 앞·왼발 뒤, 왼손 명치 앞 셔틀콕 파지, 짧게 당긴 뒤 톡 밀어 치고 즉시 정지
const SHORT_SERVE_HOLD_POSE = {
  rootY: 0.015,
  rootZ: 0.0,
  rootRot: [0, 0, 0],
  torso: [0.12, 0.04, 0],
  head: [-0.08, -0.04, 0],
  leftArm: [-0.78, -0.14, -0.32],
  leftElbow: [-0.55, 0, 0],
  rightArm: [-0.92, 0.10, -0.48],
  rightElbow: [-0.52, 0, 0],
  racketPivot: [0.82, 0.22, -1.68],
  leftLeg: [0.18, 0, 0.02],
  rightLeg: [-0.24, 0, -0.02],
};

const SHORT_SERVE_STOP_POSE = {
  rootY: 0.017,
  rootZ: 0.020,
  rootRot: [0, 0, 0],
  torso: [0.11, 0.06, 0.004],
  head: [-0.07, -0.06, 0],
  leftArm: [-0.74, 0.04, -0.04],
  leftElbow: [-0.42, 0, 0],
  rightArm: [-1.10, 0.19, -0.38],
  rightElbow: [-0.42, 0, 0],
  racketPivot: [0.92, 0.18, -1.66],
  leftLeg: [0.19, 0, 0.02],
  rightLeg: [-0.25, 0, -0.02],
};

const SHORT_SERVE_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  { t: 0.22, ease: smoothstep01, pose: SHORT_SERVE_HOLD_POSE },
  { t: 0.42, ease: smoothstep01, pose: SHORT_SERVE_HOLD_POSE },
  {
    t: 0.56,
    ease: easeOutQuad,
    pose: {
      rootY: 0.015,
      rootZ: -0.006,
      rootRot: [0, 0, 0],
      torso: [0.13, 0.02, -0.004],
      head: [-0.09, -0.02, 0],
      leftArm: [-0.78, -0.14, -0.32],
      leftElbow: [-0.55, 0, 0],
      rightArm: [-0.80, 0.04, -0.52],
      rightElbow: [-0.58, 0, 0],
      racketPivot: [0.72, 0.24, -1.64],
      leftLeg: [0.18, 0, 0.02],
      rightLeg: [-0.24, 0, -0.02],
    },
  },
  {
    t: 0.66,
    ease: easeInQuad,
    pose: {
      rootY: 0.017,
      rootZ: 0.014,
      rootRot: [0, 0, 0],
      torso: [0.12, 0.05, 0.004],
      head: [-0.08, -0.05, 0],
      leftArm: [-0.86, -0.08, -0.20],
      leftElbow: [-0.45, 0, 0],
      rightArm: [-1.04, 0.16, -0.42],
      rightElbow: [-0.45, 0, 0],
      racketPivot: [0.88, 0.20, -1.68],
      leftLeg: [0.19, 0, 0.02],
      rightLeg: [-0.25, 0, -0.02],
    },
  },
  { t: 0.72, ease: easeOutCubic, pose: SHORT_SERVE_STOP_POSE },
  { t: 0.82, ease: smoothstep01, pose: SHORT_SERVE_STOP_POSE },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 포핸드 언더핸드 롱 서브: 왼발 앞·오른발 뒤, 왼손 드롭 후 오른팔을 뒤→아래→앞으로 크게 휘둘러 높은 팔로스루
const LONG_SERVE_HOLD_POSE = {
  rootY: 0.012,
  rootZ: -0.02,
  rootRot: [0, 0, 0],
  torso: [0.10, -0.34, -0.03],
  head: [-0.06, 0.28, 0],
  leftArm: [-0.88, -0.10, -0.14],
  leftElbow: [-0.48, 0, 0],
  rightArm: [0.44, -0.16, -0.46],
  rightElbow: [-0.45, 0, 0],
  racketPivot: [2.45, -0.10, 0.40],
  leftLeg: [-0.24, 0, 0.03],
  rightLeg: [0.22, 0, -0.03],
};

const LONG_SERVE_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  { t: 0.14, ease: smoothstep01, pose: LONG_SERVE_HOLD_POSE },
  { t: 0.22, ease: smoothstep01, pose: LONG_SERVE_HOLD_POSE },
  {
    t: 0.32,
    ease: easeOutQuad,
    pose: {
      rootY: 0.008,
      rootZ: -0.04,
      rootRot: [0, 0, 0],
      torso: [0.12, -0.54, -0.05],
      head: [-0.08, 0.42, 0],
      leftArm: [-0.98, -0.02, 0.06],
      leftElbow: [-0.30, 0, 0],
      rightArm: [1.02, -0.22, -0.52],
      rightElbow: [-0.28, 0, 0],
      racketPivot: [2.82, -0.14, 0.34],
      leftLeg: [-0.22, 0, 0.03],
      rightLeg: [0.26, 0, -0.03],
    },
  },
  {
    t: 0.38,
    ease: easeInQuad,
    pose: {
      rootY: 0.006,
      rootZ: 0.00,
      rootRot: [0, 0, 0],
      torso: [0.16, -0.14, 0.01],
      head: [-0.10, 0.12, 0],
      leftArm: [-0.54, 0.10, 0.28],
      leftElbow: [-0.30, 0, 0],
      rightArm: [-0.12, -0.06, -0.54],
      rightElbow: [-0.10, 0, 0],
      racketPivot: [2.56, 0.00, 0.48],
      leftLeg: [-0.26, 0, 0.03],
      rightLeg: [0.26, 0, -0.03],
    },
  },
  {
    t: 0.44,
    ease: easeInQuad,
    pose: {
      rootY: 0.022,
      rootZ: 0.05,
      rootRot: [0, 0, 0],
      torso: [0.10, 0.16, 0.03],
      head: [-0.20, -0.10, 0],
      leftArm: [-0.06, 0.04, 0.38],
      leftElbow: [-0.30, 0, 0],
      rightArm: [-1.26, 0.06, -0.20],
      rightElbow: [0, 0, 0],
      racketPivot: [3.10, 0.06, 0.04],
      leftLeg: [-0.30, 0, 0.03],
      rightLeg: [0.32, 0, -0.03],
    },
  },
  {
    t: 0.58,
    ease: easeOutQuad,
    pose: {
      rootY: 0.032,
      rootZ: 0.08,
      rootRot: [0, 0, 0],
      torso: [-0.10, 0.48, 0.05],
      head: [-0.34, -0.26, 0],
      leftArm: [0.44, -0.12, 0.42],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-2.42, 0.26, 0.26],
      rightElbow: [-0.22, 0, 0],
      racketPivot: [2.88, 0.18, -0.18],
      leftLeg: [-0.30, 0, 0.03],
      rightLeg: [0.34, 0, -0.03],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 하이클리어: 자연스러운 속도로 스윙한 뒤 임팩트 이후 여유롭게 팔로스루 및 복귀
const HIGH_CLEAR_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.20,
    ease: smoothstep01,
    pose: {
      rootY: 0.018,
      rootZ: -0.05,
      rootRot: [0, 0, 0],
      torso: [-0.20, -0.58, -0.06],
      head: [-0.30, 0.44, 0.04],
      leftArm: [-1.45, 0.24, 0.34],
      leftElbow: [-0.20, 0, 0],
      rightArm: [-2.92, -0.26, -0.48],
      rightElbow: [-0.95, 0, 0],
      racketPivot: [1.72, -0.22, 0.30],
      leftLeg: [-0.24, 0, 0.02],
      rightLeg: [0.28, 0, -0.02],
    },
  },
  {
    t: 0.34,
    ease: smoothstep01,
    pose: {
      rootY: 0.095,
      rootZ: 0.02,
      rootRot: [0, 0, 0],
      torso: [-0.08, 0.08, 0.02],
      head: [-0.32, -0.06, 0],
      leftArm: [-0.22, 0.02, 0.42],
      leftElbow: [-0.28, 0, 0],
      rightArm: [-3.04, 0.02, -0.18],
      rightElbow: [0, 0, 0],
      racketPivot: [3.12, 0.02, 0.02],
      leftLeg: [-0.30, 0, 0.02],
      rightLeg: [0.32, 0, -0.02],
    },
  },
  {
    t: 0.50,
    ease: easeOutQuad,
    pose: {
      rootY: 0.022,
      rootZ: 0.05,
      rootRot: [0, 0, 0],
      torso: [0.12, 0.42, 0.04],
      head: [-0.24, -0.28, 0],
      leftArm: [0.34, -0.14, 0.42],
      leftElbow: [-0.30, 0, 0],
      rightArm: [-1.42, 0.28, 0.26],
      rightElbow: [-0.32, 0, 0],
      racketPivot: [2.10, 0.20, -0.12],
      leftLeg: [-0.28, 0, 0.02],
      rightLeg: [0.24, 0, -0.02],
    },
  },
  {
    t: 0.68,
    ease: smoothstep01,
    pose: {
      rootY: 0.014,
      rootZ: 0.03,
      rootRot: [0, 0, 0],
      torso: [0.10, 0.22, 0.02],
      head: [-0.20, -0.14, 0],
      leftArm: [0.12, -0.04, 0.32],
      leftElbow: [-0.38, 0, 0],
      rightArm: [-0.88, 0.12, 0.08],
      rightElbow: [-0.42, 0, 0],
      racketPivot: [1.18, 0.04, 0.06],
      leftLeg: [-0.16, 0, 0.01],
      rightLeg: [0.16, 0, -0.01],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 헤어핀: 오른발 깊은 런지(전진 0.24m, 높이 -0.08m)로 네트 앞 아래에서 위·앞으로 섬세하게 감아 올림
const HAIRPIN_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.14,
    ease: smoothstep01,
    pose: {
      rootY: -0.055,
      rootZ: 0.16,
      rootRot: [0, 0, 0],
      torso: [0.28, 0.08, 0.02],
      head: [-0.24, -0.06, 0],
      leftArm: [0.36, -0.08, 0.34],
      leftElbow: [-0.35, 0, 0],
      rightArm: [-1.25, 0.08, -0.08],
      rightElbow: [-0.35, 0, 0],
      racketPivot: [2.15, -0.14, -0.16],
      leftLeg: [0.46, 0, 0.03],
      rightLeg: [-0.48, 0, -0.03],
    },
  },
  {
    t: 0.28,
    ease: easeOutQuad,
    pose: {
      rootY: -0.08,
      rootZ: 0.24,
      rootRot: [0, 0, 0],
      torso: [0.38, 0.16, 0.04],
      head: [-0.32, -0.12, 0],
      leftArm: [0.56, -0.14, 0.40],
      leftElbow: [-0.28, 0, 0],
      rightArm: [-1.76, 0.14, -0.04],
      rightElbow: [-0.14, 0, 0],
      racketPivot: [2.92, -0.08, -0.10],
      leftLeg: [0.62, 0, 0.04],
      rightLeg: [-0.64, 0, -0.04],
    },
  },
  {
    t: 0.36,
    ease: smoothstep01,
    pose: {
      rootY: -0.08,
      rootZ: 0.24,
      rootRot: [0, 0, 0],
      torso: [0.36, 0.18, 0.03],
      head: [-0.32, -0.14, 0],
      leftArm: [0.58, -0.14, 0.40],
      leftElbow: [-0.25, 0, 0],
      rightArm: [-1.96, 0.12, -0.02],
      rightElbow: [0, 0, 0],
      racketPivot: [3.00, 0.04, -0.06],
      leftLeg: [0.62, 0, 0.04],
      rightLeg: [-0.64, 0, -0.04],
    },
  },
  {
    t: 0.50,
    ease: easeOutCubic,
    pose: {
      rootY: -0.065,
      rootZ: 0.21,
      rootRot: [0, 0, 0],
      torso: [0.30, 0.14, 0.02],
      head: [-0.28, -0.10, 0],
      leftArm: [0.46, -0.10, 0.36],
      leftElbow: [-0.32, 0, 0],
      rightArm: [-1.92, 0.10, 0.00],
      rightElbow: [-0.12, 0, 0],
      racketPivot: [2.72, 0.10, -0.04],
      leftLeg: [0.54, 0, 0.03],
      rightLeg: [-0.56, 0, -0.03],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 백핸드: 왼쪽(+X) 타점으로 몸통을 틀어 팔을 모았다가 힘없이 느리게 툭 쳐올리는 실타 느낌의 스윙
const BACKHAND_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.18,
    ease: smoothstep01,
    pose: {
      rootY: 0.020,
      rootZ: -0.03,
      rootRot: [0, 0.56, 0],
      torso: [0.20, 1.38, -0.04],
      head: [-0.12, -0.94, 0.02],
      leftArm: [0.24, -0.10, 0.50],
      leftElbow: [-0.46, 0, 0],
      rightArm: [-0.78, -0.24, 0.12],
      rightElbow: [-1.05, 0, 0],
      racketPivot: [3.02, 0.16, 0.30],
      leftLeg: [0.24, 0, 0.05],
      rightLeg: [-0.28, 0, -0.05],
    },
  },
  {
    t: 0.34,
    ease: smoothstep01,
    pose: {
      rootY: 0.058,
      rootZ: -0.01,
      rootRot: [0, 0.60, 0],
      torso: [-0.10, 1.44, 0.12],
      head: [-0.20, -1.04, -0.04],
      leftArm: [0.54, -0.16, 0.86],
      leftElbow: [-0.28, 0, 0],
      rightArm: [-2.32, -0.06, -0.22],
      rightElbow: [0, 0, 0],
      racketPivot: [3.08, -1.52, -0.04],
      leftLeg: [0.28, 0, 0.07],
      rightLeg: [-0.32, 0, -0.07],
    },
  },
  {
    t: 0.56,
    ease: easeOutQuad,
    pose: {
      rootY: 0.020,
      rootZ: 0.03,
      rootRot: [0, 0.08, 0],
      torso: [0.08, -0.08, -0.04],
      head: [-0.14, 0.08, 0.02],
      leftArm: [0.36, -0.10, 0.52],
      leftElbow: [-0.36, 0, 0],
      rightArm: [-1.72, 0.16, -0.62],
      rightElbow: [-0.26, 0, 0],
      racketPivot: [2.76, -0.58, 0.14],
      leftLeg: [0.18, 0, 0.04],
      rightLeg: [-0.22, 0, -0.04],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 실타: 타이밍이 늦거나 빗맞아 팔을 뻗어 어정쩡하게 툭 띄워 올리는 스윙
const MISS_HIT_KEYFRAMES = [
  { t: 0.0, pose: READY_POSE },
  {
    t: 0.20,
    ease: smoothstep01,
    pose: {
      rootY: 0.014,
      rootZ: -0.02,
      rootRot: [0, 0, 0],
      torso: [0.02, -0.24, -0.04],
      head: [-0.18, 0.18, 0.03],
      leftArm: [-0.68, 0.12, 0.34],
      leftElbow: [-0.36, 0, 0],
      rightArm: [-1.92, -0.14, -0.34],
      rightElbow: [-0.58, 0, 0],
      racketPivot: [2.24, -0.14, 0.20],
      leftLeg: [-0.16, 0, 0.02],
      rightLeg: [0.18, 0, -0.02],
    },
  },
  {
    t: 0.34,
    ease: smoothstep01,
    pose: {
      rootY: 0.046,
      rootZ: -0.01,
      rootRot: [0, 0, 0],
      torso: [-0.12, -0.06, 0.05],
      head: [-0.28, 0.06, 0.04],
      leftArm: [-0.22, 0.04, 0.46],
      leftElbow: [-0.32, 0, 0],
      rightArm: [-2.82, -0.04, -0.28],
      rightElbow: [0, 0, 0],
      racketPivot: [3.08, 0.12, 0.08],
      leftLeg: [-0.22, 0, 0.03],
      rightLeg: [0.24, 0, -0.03],
    },
  },
  {
    t: 0.55,
    ease: easeOutQuad,
    pose: {
      rootY: 0.016,
      rootZ: 0.02,
      rootRot: [0, 0, 0],
      torso: [0.06, 0.18, 0.03],
      head: [-0.26, -0.10, -0.02],
      leftArm: [0.16, -0.06, 0.42],
      leftElbow: [-0.34, 0, 0],
      rightArm: [-1.88, 0.16, -0.08],
      rightElbow: [-0.26, 0, 0],
      racketPivot: [2.56, 0.18, -0.06],
      leftLeg: [-0.16, 0, 0.02],
      rightLeg: [0.16, 0, -0.02],
    },
  },
  { t: 1.0, ease: smoothstep01, pose: READY_POSE },
];

// 드롭: 스매시와 동일한 테이크백 후 급가속하다가 타격 직전 멈추지 않고 급감속해 톡 깎아 넘김
const DROP_TAKEBACK_END = 0.22;
const DROP_SWING_END = 0.78;
const DROP_IMPACT_CURVE_U = 0.62;

const DROP_TAKEBACK_POSE = {
  rootY: 0.018,
  rootZ: -0.03,
  rootRot: [0, 0, 0],
  torso: [-0.18, -0.52, -0.06],
  head: [-0.18, 0.42, 0.03],
  leftArm: [-1.22, 0.20, 0.36],
  leftElbow: [-0.25, 0, 0],
  rightArm: [-3.08, -0.18, -0.36],
  rightElbow: [-0.95, 0, 0],
  racketPivot: [2.10, -0.12, 0.22],
  leftLeg: [-0.22, 0, 0],
  rightLeg: [0.26, 0, 0],
};

const DROP_IMPACT_POSE = {
  rootY: 0.085,
  rootZ: 0.03,
  rootRot: [0, 0, 0],
  torso: [-0.02, 0.08, 0.02],
  head: [-0.16, -0.05, 0],
  leftArm: [0.02, -0.04, 0.39],
  leftElbow: [-0.32, 0, 0],
  rightArm: [-2.98, 0.04, -0.16],
  rightElbow: [0, 0, 0],
  racketPivot: [3.12, 0.12, 0.02],
  leftLeg: [-0.24, 0, 0],
  rightLeg: [0.24, 0, 0],
};

const DROP_FOLLOW_POSE = {
  rootY: 0.018,
  rootZ: 0.04,
  rootRot: [0, 0, 0],
  torso: [0.16, 0.22, 0.03],
  head: [-0.10, -0.14, 0],
  leftArm: [0.22, -0.08, 0.36],
  leftElbow: [-0.36, 0, 0],
  rightArm: [-1.62, 0.16, 0.08],
  rightElbow: [-0.36, 0, 0],
  racketPivot: [2.36, 0.18, -0.08],
  leftLeg: [-0.20, 0, 0],
  rightLeg: [0.20, 0, 0],
};

// 스윙 구간(0.22~0.78) 연속 C1 단조 증가 속도 노드: [진행률 p, 정규화 곡선 u, 기울기 du/dp]
const DROP_SPEED_NODES = [
  [0.22, 0.00, 0.40 / 0.86],
  [0.33, 0.30 / 0.86, 4.30 / 0.86],
  [0.40, 0.50 / 0.86, 1.35 / 0.86],
  [0.54, 0.66 / 0.86, 0.96 / 0.86],
  [0.68, 0.80 / 0.86, 0.88 / 0.86],
  [0.78, 1.00, 0.18 / 0.86],
];

/**
 * 드롭 스윙 구간(0.22~0.78)에서 멈춤 없이 급가속 후 급감속하는 연속 단조 증가 진행률(0~1)을 계산합니다.
 */
function evalDropProgress(progress) {
  if (progress <= DROP_SPEED_NODES[0][0]) {
    return DROP_SPEED_NODES[0][1];
  }
  for (let i = 1; i < DROP_SPEED_NODES.length; i += 1) {
    const [p0, u0, v0] = DROP_SPEED_NODES[i - 1];
    const [p1, u1, v1] = DROP_SPEED_NODES[i];
    if (progress <= p1) {
      const h = p1 - p0;
      const t = (progress - p0) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return h00 * u0 + h10 * h * v0 + h01 * u1 + h11 * h * v1;
    }
  }
  return DROP_SPEED_NODES[DROP_SPEED_NODES.length - 1][1];
}

/**
 * 세 포즈(시작, 임팩트, 팔로스루)를 u = midU에서 임팩트 포즈를 지나도록 매끄러운 2차 베지어 곡선으로 보간합니다.
 */
function lerpPoseQuadratic(poseA, poseB, poseC, u, midU) {
  const s = Math.max(0, Math.min(1, u));
  const invMid = 1 - midU;
  const a = invMid * invMid;
  const b = 2 * invMid * midU;
  const c = midU * midU;
  const invS = 1 - s;
  const w0 = invS * invS;
  const wc = 2 * invS * s;
  const w2 = s * s;

  const evalVal = (v0, v1, v2) => {
    const ctrl = (v1 - a * v0 - c * v2) / b;
    return w0 * v0 + wc * ctrl + w2 * v2;
  };
  const evalVec3 = (k, fallback = null) => {
    const aVec = poseA[k] || fallback;
    const bVec = poseB[k] || fallback;
    const cVec = poseC[k] || fallback;
    return [
      evalVal(aVec[0], bVec[0], cVec[0]),
      evalVal(aVec[1], bVec[1], cVec[1]),
      evalVal(aVec[2], bVec[2], cVec[2]),
    ];
  };

  return {
    rootY: evalVal(poseA.rootY ?? 0, poseB.rootY ?? 0, poseC.rootY ?? 0),
    rootZ: evalVal(poseA.rootZ ?? 0, poseB.rootZ ?? 0, poseC.rootZ ?? 0),
    rootRot: evalVec3('rootRot', DEFAULT_ROOT_ROT),
    torso: evalVec3('torso'),
    head: evalVec3('head'),
    leftArm: evalVec3('leftArm'),
    leftElbow: evalVec3('leftElbow', DEFAULT_ELBOW_ROT),
    rightArm: evalVec3('rightArm'),
    rightElbow: evalVec3('rightElbow', DEFAULT_ELBOW_ROT),
    racketPivot: evalVec3('racketPivot'),
    leftLeg: evalVec3('leftLeg'),
    rightLeg: evalVec3('rightLeg'),
  };
}

/**
 * 진행률(0~1)에 해당하는 드롭샷 포즈를 연속 속도 곡선으로 샘플링합니다.
 */
function sampleDropPose(progress) {
  if (progress <= DROP_TAKEBACK_END) {
    return lerpPose(READY_POSE, DROP_TAKEBACK_POSE, smoothstep01(progress / DROP_TAKEBACK_END));
  }
  if (progress >= DROP_SWING_END) {
    const t = (progress - DROP_SWING_END) / (1 - DROP_SWING_END);
    return lerpPose(DROP_FOLLOW_POSE, READY_POSE, smoothstep01(t));
  }
  const u = evalDropProgress(progress);
  return lerpPoseQuadratic(DROP_TAKEBACK_POSE, DROP_IMPACT_POSE, DROP_FOLLOW_POSE, u, DROP_IMPACT_CURVE_U);
}

/**
 * 두 포즈(회전 벡터와 rootY, rootZ, rootRot)를 비율 t로 보간한 새 포즈를 반환합니다.
 */
function lerpPose(poseA, poseB, t) {
  const rotA = poseA.rootRot || DEFAULT_ROOT_ROT;
  const rotB = poseB.rootRot || DEFAULT_ROOT_ROT;
  const leftElbowA = poseA.leftElbow || DEFAULT_ELBOW_ROT;
  const leftElbowB = poseB.leftElbow || DEFAULT_ELBOW_ROT;
  const rightElbowA = poseA.rightElbow || DEFAULT_ELBOW_ROT;
  const rightElbowB = poseB.rightElbow || DEFAULT_ELBOW_ROT;
  return {
    rootY: lerp(poseA.rootY ?? 0, poseB.rootY ?? 0, t),
    rootZ: lerp(poseA.rootZ ?? 0, poseB.rootZ ?? 0, t),
    rootRot: [
      lerp(rotA[0], rotB[0], t),
      lerp(rotA[1], rotB[1], t),
      lerp(rotA[2], rotB[2], t),
    ],
    torso: [
      lerp(poseA.torso[0], poseB.torso[0], t),
      lerp(poseA.torso[1], poseB.torso[1], t),
      lerp(poseA.torso[2], poseB.torso[2], t),
    ],
    head: [
      lerp(poseA.head[0], poseB.head[0], t),
      lerp(poseA.head[1], poseB.head[1], t),
      lerp(poseA.head[2], poseB.head[2], t),
    ],
    leftArm: [
      lerp(poseA.leftArm[0], poseB.leftArm[0], t),
      lerp(poseA.leftArm[1], poseB.leftArm[1], t),
      lerp(poseA.leftArm[2], poseB.leftArm[2], t),
    ],
    leftElbow: [
      lerp(leftElbowA[0], leftElbowB[0], t),
      lerp(leftElbowA[1], leftElbowB[1], t),
      lerp(leftElbowA[2], leftElbowB[2], t),
    ],
    rightArm: [
      lerp(poseA.rightArm[0], poseB.rightArm[0], t),
      lerp(poseA.rightArm[1], poseB.rightArm[1], t),
      lerp(poseA.rightArm[2], poseB.rightArm[2], t),
    ],
    rightElbow: [
      lerp(rightElbowA[0], rightElbowB[0], t),
      lerp(rightElbowA[1], rightElbowB[1], t),
      lerp(rightElbowA[2], rightElbowB[2], t),
    ],
    racketPivot: [
      lerp(poseA.racketPivot[0], poseB.racketPivot[0], t),
      lerp(poseA.racketPivot[1], poseB.racketPivot[1], t),
      lerp(poseA.racketPivot[2], poseB.racketPivot[2], t),
    ],
    leftLeg: [
      lerp(poseA.leftLeg[0], poseB.leftLeg[0], t),
      lerp(poseA.leftLeg[1], poseB.leftLeg[1], t),
      lerp(poseA.leftLeg[2], poseB.leftLeg[2], t),
    ],
    rightLeg: [
      lerp(poseA.rightLeg[0], poseB.rightLeg[0], t),
      lerp(poseA.rightLeg[1], poseB.rightLeg[1], t),
      lerp(poseA.rightLeg[2], poseB.rightLeg[2], t),
    ],
  };
}

/**
 * 현재 관절 상태에서 포즈 스냅샷을 읽어옵니다.
 */
function capturePose(joints) {
  return {
    rootY: joints.root.position.y,
    rootZ: joints.root.position.z ?? 0,
    rootRot: [
      joints.root.rotation ? joints.root.rotation.x : 0,
      joints.root.rotation ? joints.root.rotation.y : 0,
      joints.root.rotation ? joints.root.rotation.z : 0,
    ],
    torso: [joints.torso.rotation.x, joints.torso.rotation.y, joints.torso.rotation.z],
    head: [joints.head.rotation.x, joints.head.rotation.y, joints.head.rotation.z],
    leftArm: [joints.leftArm.rotation.x, joints.leftArm.rotation.y, joints.leftArm.rotation.z],
    leftElbow: [
      joints.leftElbow ? joints.leftElbow.rotation.x : 0,
      joints.leftElbow ? joints.leftElbow.rotation.y : 0,
      joints.leftElbow ? joints.leftElbow.rotation.z : 0,
    ],
    rightArm: [joints.rightArm.rotation.x, joints.rightArm.rotation.y, joints.rightArm.rotation.z],
    rightElbow: [
      joints.rightElbow ? joints.rightElbow.rotation.x : 0,
      joints.rightElbow ? joints.rightElbow.rotation.y : 0,
      joints.rightElbow ? joints.rightElbow.rotation.z : 0,
    ],
    racketPivot: [
      joints.racketPivot ? joints.racketPivot.rotation.x : 0,
      joints.racketPivot ? joints.racketPivot.rotation.y : 0,
      joints.racketPivot ? joints.racketPivot.rotation.z : 0,
    ],
    leftLeg: [joints.leftLeg.rotation.x, joints.leftLeg.rotation.y, joints.leftLeg.rotation.z],
    rightLeg: [joints.rightLeg.rotation.x, joints.rightLeg.rotation.y, joints.rightLeg.rotation.z],
  };
}

/**
 * 계산된 포즈를 관절 객체에 적용합니다.
 */
function applyPose(joints, pose) {
  const rootRot = pose.rootRot || DEFAULT_ROOT_ROT;
  const leftElbow = pose.leftElbow || DEFAULT_ELBOW_ROT;
  const rightElbow = pose.rightElbow || DEFAULT_ELBOW_ROT;
  joints.root.position.y = pose.rootY ?? 0;
  joints.root.position.z = pose.rootZ ?? 0;
  if (joints.root.rotation) {
    joints.root.rotation.set(rootRot[0], rootRot[1], rootRot[2]);
  }
  joints.torso.rotation.set(pose.torso[0], pose.torso[1], pose.torso[2]);
  joints.head.rotation.set(pose.head[0], pose.head[1], pose.head[2]);
  joints.leftArm.rotation.set(pose.leftArm[0], pose.leftArm[1], pose.leftArm[2]);
  if (joints.leftElbow) {
    joints.leftElbow.rotation.set(leftElbow[0], leftElbow[1], leftElbow[2]);
  }
  joints.rightArm.rotation.set(pose.rightArm[0], pose.rightArm[1], pose.rightArm[2]);
  if (joints.rightElbow) {
    joints.rightElbow.rotation.set(rightElbow[0], rightElbow[1], rightElbow[2]);
  }
  if (joints.racketPivot) {
    joints.racketPivot.rotation.set(pose.racketPivot[0], pose.racketPivot[1], pose.racketPivot[2]);
  }
  joints.leftLeg.rotation.set(pose.leftLeg[0], pose.leftLeg[1], pose.leftLeg[2]);
  joints.rightLeg.rotation.set(pose.rightLeg[0], pose.rightLeg[1], pose.rightLeg[2]);
}

/**
 * 상태와 시각(time, 초)에 따른 목표 관절 포즈를 계산합니다.
 *
 * @param {'idle'|'run'|'swing'|'jump'|'smash'|'jumpSmash'|'dive'|'serve'|'shortServe'|'longServe'|'highClear'
 *   |'drop'|'hairpin'|'backhand'|'missHit'} state 현재 동작 상태
 * @param {number} time 애니메이션 경과 시간(초)
 */
function computeTargetPose(state, time) {
  if (state === 'run') {
    const phase = time * RUN_FREQ;
    const stride = Math.sin(phase);
    const bounce = Math.abs(Math.sin(phase));
    return {
      rootY: bounce * 0.068,
      rootZ: 0,
      rootRot: [0, 0, 0],
      torso: [0.16, stride * 0.12, Math.cos(phase) * 0.04],
      head: [-0.11 + Math.sin(phase * 2) * 0.03, -stride * 0.08, 0],
      leftArm: [-stride * 0.65 - 0.16, 0, 0.26],
      leftElbow: [-0.82 - Math.max(0, stride) * 0.20, 0, 0],
      rightArm: [stride * 0.30 - 0.40, -0.10, -0.26],
      rightElbow: [-0.52, 0, 0],
      racketPivot: [0.80 + stride * 0.08, -0.24, 0.24],
      leftLeg: [stride * 0.72, 0, 0],
      rightLeg: [-stride * 0.72, 0, 0],
    };
  }

  // [임시 동작 프리뷰] 배드민턴 9가지 기술 동작 매핑 ('swing' -> 'smash', 'jump' -> 'jumpSmash', 'serve' -> 'shortServe')
  if (state === 'smash' || state === 'swing') {
    return sampleKeyframes(SMASH_KEYFRAMES, getCycleProgress(time, SMASH_DURATION));
  }

  if (state === 'jumpReady') {
    return JUMP_READY_POSE;
  }

  if (state === 'defenseReady') {
    const sway = Math.sin(time * 5.2);
    return {
      rootY: -0.042 + Math.abs(sway) * 0.01,
      rootZ: 0,
      rootRot: [0, 0, 0],
      torso: [0.24, sway * 0.06, 0],
      head: [-0.18, -sway * 0.05, 0],
      leftArm: [-0.56, 0.22, 0.42],
      leftElbow: [-0.74, 0, 0],
      rightArm: [-0.9, 0.36 + sway * 0.06, -0.34],
      rightElbow: [-0.94, 0, 0],
      racketPivot: [0.56, 0.24, 0.34],
      leftLeg: [-0.22, 0, 0.08],
      rightLeg: [0.2, 0, -0.08],
    };
  }

  if (state === 'attackReady') {
    const pulse = Math.sin(time * 4.4);
    return {
      rootY: 0.01 + Math.abs(pulse) * 0.012,
      rootZ: 0,
      rootRot: [0, 0, 0],
      torso: [-0.06, -0.32 + pulse * 0.04, 0],
      head: [0.06, 0.28 - pulse * 0.03, 0],
      leftArm: [-1.05, 0.16, 0.24],
      leftElbow: [-0.44, 0, 0],
      rightArm: [-2.02 + pulse * 0.05, -0.24, -0.32],
      rightElbow: [-0.94, 0, 0],
      racketPivot: [0.42, -0.2, 0.15],
      leftLeg: [-0.16, 0, 0.05],
      rightLeg: [0.24, 0, -0.05],
    };
  }

  if (state === 'jumpSmash' || state === 'jump') {
    return sampleKeyframes(JUMP_SMASH_KEYFRAMES, getCycleProgress(time, JUMP_SMASH_DURATION));
  }

  if (state === 'dive') {
    return sampleKeyframes(DIVE_KEYFRAMES, getCycleProgress(time, DIVE_DURATION));
  }

  if (state === 'shortServe' || state === 'serve') {
    return sampleKeyframes(SHORT_SERVE_KEYFRAMES, getCycleProgress(time, SHORT_SERVE_DURATION));
  }

  if (state === 'longServe') {
    return sampleKeyframes(LONG_SERVE_KEYFRAMES, getCycleProgress(time, LONG_SERVE_DURATION));
  }

  if (state === 'highClear') {
    return sampleKeyframes(HIGH_CLEAR_KEYFRAMES, getCycleProgress(time, HIGH_CLEAR_DURATION));
  }

  if (state === 'drop') {
    return sampleDropPose(getCycleProgress(time, DROP_DURATION));
  }

  if (state === 'hairpin') {
    return sampleKeyframes(HAIRPIN_KEYFRAMES, getCycleProgress(time, HAIRPIN_DURATION));
  }

  if (state === 'backhand') {
    return sampleKeyframes(BACKHAND_KEYFRAMES, getCycleProgress(time, BACKHAND_DURATION));
  }

  if (state === 'missHit') {
    return sampleKeyframes(MISS_HIT_KEYFRAMES, getCycleProgress(time, MISS_HIT_DURATION));
  }

  // 기본 대기(idle) 자세: 살아 숨 쉬는 가벼운 리듬과 라켓 준비 자세 (t = 0에서 발바닥 y = 0)
  const breathe = Math.sin(time * IDLE_FREQ);
  const bob = 0.0026 + (1 - Math.cos(time * IDLE_FREQ)) * 0.008;
  return {
    rootY: bob,
    rootZ: 0,
    rootRot: [0, 0, 0],
    torso: [0.05 + breathe * 0.025, Math.sin(time * IDLE_FREQ * 0.5) * 0.05, 0],
    head: [-0.04 - breathe * 0.02, Math.sin(time * IDLE_FREQ * 0.5) * -0.04, 0],
    leftArm: [-0.24 + breathe * 0.04, 0.08, 0.24 + breathe * 0.025],
    leftElbow: [-0.42 + breathe * 0.03, 0, 0],
    rightArm: [-0.46 + breathe * 0.05, -0.10, -0.22 - breathe * 0.02],
    rightElbow: [-0.45 + breathe * 0.03, 0, 0],
    racketPivot: [0.80 + breathe * 0.04, -0.24, 0.22 + breathe * 0.02],
    leftLeg: [-0.04, 0, 0],
    rightLeg: [0.04, 0, 0],
  };
}

/**
 * 오른손잡이용 관절 회전 배열을 왼손잡이 좌우 대칭 회전으로 변환합니다.
 */
function mirrorRotation(rot) {
  return [rot[0], -rot[1], -rot[2]];
}

/**
 * 오른손잡이용 목표 포즈를 왼손잡이용 좌우 대칭 포즈로 변환합니다.
 */
function mirrorPoseForLeftHand(pose) {
  const rootRot = pose.rootRot || DEFAULT_ROOT_ROT;
  const leftElbow = pose.leftElbow || DEFAULT_ELBOW_ROT;
  const rightElbow = pose.rightElbow || DEFAULT_ELBOW_ROT;

  return {
    rootY: pose.rootY,
    rootZ: pose.rootZ,
    rootRot: mirrorRotation(rootRot),
    torso: mirrorRotation(pose.torso),
    head: mirrorRotation(pose.head),
    leftArm: mirrorRotation(pose.rightArm),
    leftElbow: mirrorRotation(rightElbow),
    rightArm: mirrorRotation(pose.leftArm),
    rightElbow: mirrorRotation(leftElbow),
    racketPivot: mirrorRotation(pose.racketPivot),
    leftLeg: mirrorRotation(pose.rightLeg),
    rightLeg: mirrorRotation(pose.leftLeg),
  };
}

/**
 * 캐릭터의 상태와 경과 시간에 따라 관절을 부드럽게 움직입니다.
 *
 * @param {{ joints: object, handedness?: 'left'|'right' }} character createCharacterModel 반환 객체
 * @param {'idle'|'run'|'swing'|'jump'|'smash'|'jumpSmash'|'dive'|'serve'|'shortServe'|'longServe'|'highClear'
 *   |'drop'|'hairpin'|'backhand'|'missHit'} [state='idle'] 현재 동작 상태
 * @param {number} [time=0] 애니메이션 경과 시간(초)
 */
export function updateCharacterAnimation(character, state = 'idle', time = 0) {
  if (!character || !character.joints) {
    return;
  }

  const joints = character.joints;
  const rawPose = computeTargetPose(state, time);
  const targetPose = character.handedness === 'left' ? mirrorPoseForLeftHand(rawPose) : rawPose;
  const prev = ANIM_STATE_MAP.get(character);

  // 첫 호출이거나 시간이 크게 건너뛰었거나 역행하면 즉시 목표 포즈를 적용합니다.
  if (!prev) {
    applyPose(joints, targetPose);
    ANIM_STATE_MAP.set(character, {
      state,
      lastTime: time,
      blendFrom: null,
      blendElapsed: STATE_BLEND_DURATION,
    });
    return;
  }

  const dt = time - prev.lastTime;
  const isContinuous = dt >= 0 && dt < STATE_BLEND_DURATION;

  if (prev.state !== state) {
    if (isContinuous) {
      prev.blendFrom = capturePose(joints);
      prev.blendElapsed = 0;
    } else {
      prev.blendFrom = null;
      prev.blendElapsed = STATE_BLEND_DURATION;
    }
    prev.state = state;
  }

  prev.lastTime = time;

  if (prev.blendFrom && prev.blendElapsed < STATE_BLEND_DURATION) {
    prev.blendElapsed += Math.max(0, dt);
    const alpha = smoothstep01(prev.blendElapsed / STATE_BLEND_DURATION);
    applyPose(joints, lerpPose(prev.blendFrom, targetPose, alpha));
    if (alpha >= 1) {
      prev.blendFrom = null;
    }
    return;
  }

  applyPose(joints, targetPose);
}
