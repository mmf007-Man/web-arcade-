// ============================================================================
// ⚾ KBO 올스타 야구 게임 - 3D 투구/타격 원근 렌더러 & 타구 추적(Follow-Cam) 물리 엔진
// ============================================================================

import { PITCH_TYPES, POSITIONS } from './data.js';

// 필드 월드 좌표계 (홈플레이트 = (0, 0), +Y가 중견수 방향, +X가 우익수/1루 방향) - 내야·외야 대폭 확장
export const FIELD_COORDS = {
  HOME: { x: 0, y: 0 },
  FIRST: { x: 96, y: 96 },
  SECOND: { x: 0, y: 192 },
  THIRD: { x: -96, y: 96 },
  MOUND: { x: 0, y: 84 }
};

// 수비 포지션별 기본 수비 위치 (1:투수(마운드), 2:포수 ~ 9:우익수)
// 베이스 좌표: 홈(0, 0), 1루(96, 96), 2루(0, 192), 3루(-96, 96)
export const DEFAULT_FIELD_POSITIONS = {
  1: { x: 0, y: 84, label: 'P' },
  2: { x: 0, y: -8, label: 'C' },
  3: { x: 84, y: 94, label: '1B' },
  4: { x: 48, y: 150, label: '2B' },
  5: { x: -84, y: 94, label: '3B' },
  6: { x: -48, y: 152, label: 'SS' },
  7: { x: -175, y: 340, label: 'LF' },
  8: { x: 0, y: 395, label: 'CF' },
  9: { x: 175, y: 340, label: 'RF' }
};

/**
 * 베이스 인덱스(0:홈, 1:1루, 2:2루, 3:3루)의 월드 좌표 반환
 */
export function getBaseWorldPos(baseIdx) {
  switch (baseIdx % 4) {
    case 0: return { x: 0, y: 0 };
    case 1: return { x: 96, y: 96 };
    case 2: return { x: 0, y: 192 };
    case 3: return { x: -96, y: 96 };
    default: return { x: 0, y: 0 };
  }
}

/**
 * 진행도(progress: 0.0=홈, 1.0=1루, 2.0=2루, 3.0=3루, 4.0=홈)에 따른 주자 월드 좌표 반환
 */
export function getRunnerWorldPos(progress) {
  const clamped = Math.max(0, Math.min(4, progress));
  const fromBase = Math.floor(clamped);
  const toBase = Math.min(4, fromBase + 1);
  const t = clamped - fromBase;
  const p1 = getBaseWorldPos(fromBase);
  const p2 = getBaseWorldPos(toBase);
  return {
    x: p1.x + (p2.x - p1.x) * t,
    y: p1.y + (p2.y - p1.y) * t
  };
}

/**
 * 투수의 던지는 손과 투구폼에 따른 마운드 릴리스 포인트(타점) 오프셋 반환
 * 스트라이크 존 중심 = (0, 0), 범위 X: [-1, 1], Y: [-1, 1]
 */
export function getPitchReleaseOffset(pitcher) {
  const isLeft = pitcher.hand === '좌투';
  const sign = isLeft ? 1 : -1; // 타자 시점에서 우투수는 좌측(-X), 좌투수는 우측(+X)에서 공이 나옴

  if (pitcher.form === '언더핸드') {
    return { rx: sign * 0.65, ry: 0.55 }; // 아래에서 솟구침
  }
  if (pitcher.form === '사이드암') {
    return { rx: sign * 0.95, ry: 0.08 }; // 옆에서 날아옴
  }
  // 오버핸드
  return { rx: sign * 0.42, ry: -0.68 };
}

/**
 * 투구 진행률 p (0.0 = 릴리스, 1.0 = 홈플레이트 도달)에 따른 공의 화면 정규화 좌표 계산
 * 구종별 수평 무브먼트(hMove), 수직 무브먼트(vMove), 커브 포물선(curveArc), 종말 변화(lateBreak) 반영
 */
export function evaluatePitchTrajectory(pitchData, p) {
  const { startX, startY, targetX, targetY, spec, isLeftHanded, pitcherChangeStat, pitchName = '' } = pitchData;
  const handSign = isLeftHanded ? -1 : 1; // 우투수 기준 hMove, 좌투수는 좌우 반전
  const breakScale = 0.72 + ((pitcherChangeStat - 80) / 20) * 0.42;
  const isSpecial = Boolean(spec.isSpecial);

  // 마구(isSpecial)일 때는 무브먼트 폭과 막판 꺾임 강도를 대폭 증폭!
  const specialMult = isSpecial ? 1.85 : 1.0;
  const latePower = (isSpecial ? 2.1 : 1.4) + spec.lateBreak * (isSpecial ? 2.3 : 1.8);
  const breakProgress = Math.pow(Math.max(0, p), latePower);

  const totalH = spec.hMove * handSign * breakScale * 0.58 * specialMult;
  const totalV = spec.vMove * breakScale * 0.55 * specialMult;

  // 초기에는 (target - totalMove)를 향해 직선처럼 날아오다가 breakProgress에 따라 급격히 휘어짐
  const aimX = targetX - totalH * (1 - breakProgress);
  const aimY = targetY - totalV * (1 - breakProgress);

  let curX = startX + (aimX - startX) * p;
  // 커브 계열 포물선 솟구침
  const arcOffset = -Math.sin(p * Math.PI) * (spec.curveArc || 0) * (isSpecial ? 0.85 : 0.45) * breakScale;
  let curY = startY + (aimY - startY) * p + arcOffset;

  // 마구 전용: 중간 비행 경로가 괴팍하고 예측 불가능하게 휘는 S자/지그재그/대포물선 왜곡 (p=0, p=1에서는 0 수렴)
  if (isSpecial && p > 0 && p < 1) {
    const env = Math.sin(p * Math.PI); // 양 끝점(릴리스/도달)에서는 0 보장
    const nameStr = `${pitchName} ${spec.shortName || ''}`;
    if (/뱀|스네이크|투심|싱커|업슛/.test(nameStr)) {
      // S자로 뱀처럼 꿈틀거리며 위아래/좌우로 요동치는 궤적
      curX += Math.sin(p * Math.PI * 3.0) * 0.48 * env * handSign * breakScale;
      curY += Math.cos(p * Math.PI * 2.5) * 0.24 * env * breakScale;
    } else if (/포크|스플리터|너클|체인지/.test(nameStr)) {
      // 나비처럼 지그재그로 흔들리며 뚝 떨어지는 궤적
      curX += Math.sin(p * Math.PI * 4.0) * 0.34 * env * breakScale;
      curY -= Math.sin(p * Math.PI * 1.5) * 0.32 * env * breakScale;
    } else {
      // 거대 슬라이더/폭포수 커브/스크류: 반대 방향으로 크게 부풀었다가 막판에 벼락처럼 꺾임
      const dirSign = spec.hMove !== 0 ? Math.sign(spec.hMove) * handSign : handSign;
      curX -= dirSign * Math.sin(p * Math.PI) * 0.56 * breakScale * (1 - p);
      curY -= Math.sin(p * Math.PI * 2.0) * 0.28 * env * breakScale;
    }
  }

  return { nx: curX, ny: curY };
}

/**
 * 선수 이름과 포지션/투구폼을 바탕으로 고유한 투구·타격 폼 스타일 결정
 */
function getPlayerFormStyle(name = '', form = '오버핸드') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash);

  if (form === '언더핸드') {
    return idx % 2 === 0 ? 'SUBMARINE_LOW' : 'SUBMARINE_SWEEP';
  }
  if (form === '사이드암') {
    return idx % 2 === 0 ? 'WHIP_SIDE' : 'SLING_SIDE';
  }
  const overStyles = ['HIGH_KICK', 'TORNADO', 'THREE_QUARTER', 'SET_QUICK'];
  return overStyles[idx % overStyles.length];
}

function getBatterStanceStyle(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 37 + name.charCodeAt(i)) | 0;
  }
  const stances = ['OPEN_HIGH', 'CROUCH', 'LEG_KICK', 'CLASSIC_TOWER', 'CONTACT_TILT'];
  return stances[Math.abs(hash) % stances.length];
}

/**
 * 2관절 사지(팔/다리) 부드러운 연결 렌더링 헬퍼
 */
function drawJointLimb(ctx, x1, y1, x2, y2, x3, y3, w1, w2, color1, color2, outlineColor = '#0f172a') {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 외곽선 (상완/허벅지)
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = w1 + 2.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // 외곽선 (전완/종아리)
  ctx.lineWidth = w2 + 2.4;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.stroke();

  // 내부 색 (상완/허벅지)
  ctx.strokeStyle = color1;
  ctx.lineWidth = w1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // 내부 색 (전완/종아리)
  ctx.strokeStyle = color2;
  ctx.lineWidth = w2;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.stroke();
  ctx.restore();
}

/**
 * 사실적인 인체 관절과 선수별 고유 폼을 반영한 야구 선수 렌더링
 */
export function drawUniformPlayer(ctx, x, y, scale, uniform, options = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const topColor = uniform?.top || '#ffffff';
  const bottomColor = uniform?.bottom || '#ffffff';
  const capColor = uniform?.cap || '#1e293b';
  const isStriped = Boolean(uniform?.stripe);

  const action = options.actionState || 'IDLE';
  const animTime = options.animTime || 0;
  const isDiving = action === 'DIVE';
  const playerName = options.playerName || options.label || '';

  // 1. 지면 그림자 (동작에 따라 위치/크기 동적 변화)
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  if (isDiving) {
    ctx.ellipse(0, 15, 26, 6.5, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 27, 13, 4.5, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // 슬라이딩 / 다이빙 자세 전용 흙먼지 이펙트 & 몸통 회전
  if (isDiving) {
    const dir = options.diveDirX >= 0 ? 1 : -1;
    // 3단 흙먼지 파티클
    ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
    ctx.beginPath();
    ctx.arc(-dir * 18, 13, 6.5, 0, Math.PI * 2);
    ctx.arc(-dir * 12, 16, 4.8, 0, Math.PI * 2);
    ctx.arc(-dir * 23, 15, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, 8);
    ctx.rotate(dir * (Math.PI * 0.44));
  }

  // 2. 포지션/모션별 관절 좌표 및 자세 계산
  let bodyY = 0;
  let torsoLean = 0;
  let torsoTwist = 1; // 1 = 정면, 0.78 = 측면 회전감
  let hipX = 0;

  // 다리 관절 (골반 -> 무릎 -> 발)
  let lHip = { x: -4.5, y: 7 }, lKnee = { x: -5.5, y: 16 }, lFoot = { x: -5.5, y: 25 };
  let rHip = { x: 4.5, y: 7 }, rKnee = { x: 5.5, y: 16 }, rFoot = { x: 5.5, y: 25 };

  // 팔 관절 (어깨 -> 팔꿈치 -> 손)
  let lSh = { x: -10, y: -11 }, lElb = { x: -13, y: -2 }, lHand = { x: -10, y: 6 };
  let rSh = { x: 10, y: -11 }, rElb = { x: 13, y: -2 }, rHand = { x: 10, y: 6 };

  let headOffset = { x: 0, y: -21 };
  let hasBallInHand = false;
  let ballPos = { x: 0, y: 0 };

  if (options.isPitcher) {
    const style = getPlayerFormStyle(playerName, options.form || '오버핸드');
    const phase = options.pitchPhase || 'IDLE';
    const wr = options.windupRatio || 0;
    const relP = options.releaseRatio || 0;
    const isLeft = options.hand === '좌투';
    const s = isLeft ? -1 : 1; // 우투 = 1, 좌투 = -1

    if (phase === 'IDLE') {
      hasBallInHand = true;
      // 대기 자세도 스타일별로 구분
      if (style === 'SUBMARINE_LOW' || style === 'SUBMARINE_SWEEP') {
        bodyY = 2;
        lKnee = { x: -7, y: 15 }; rKnee = { x: 7, y: 15 };
      } else if (style === 'TORNADO') {
        torsoTwist = 0.85;
      }
      // 글러브에 공을 모은 셋포지션
      lHand = { x: 0, y: -5 }; lElb = { x: -10, y: -3 };
      rHand = { x: 0, y: -5 }; rElb = { x: 10, y: -3 };
      ballPos = { x: 0, y: -5 };
    } else if (phase === 'WINDUP') {
      hasBallInHand = true;
      const kick = Math.sin(wr * Math.PI * 0.9);
      if (style === 'TORNADO') {
        torsoLean = s * wr * 0.22;
        torsoTwist = 0.72;
        if (s > 0) {
          lKnee = { x: -11, y: 11 - kick * 10 };
          lFoot = { x: -7, y: 21 - kick * 11 };
        } else {
          rKnee = { x: 11, y: 11 - kick * 10 };
          rFoot = { x: 7, y: 21 - kick * 11 };
        }
      } else if (style === 'HIGH_KICK') {
        torsoLean = -s * wr * 0.14;
        if (s > 0) {
          lKnee = { x: -10, y: 13 - kick * 14 };
          lFoot = { x: -8, y: 23 - kick * 14 };
        } else {
          rKnee = { x: 10, y: 13 - kick * 14 };
          rFoot = { x: 8, y: 23 - kick * 14 };
        }
      } else if (style === 'SUBMARINE_LOW' || style === 'SUBMARINE_SWEEP') {
        bodyY = wr * 7;
        torsoLean = s * wr * 0.25;
        lKnee = { x: -9, y: 16 }; lFoot = { x: -12, y: 25 };
        rKnee = { x: 9, y: 16 }; rFoot = { x: 12, y: 25 };
      } else {
        // SET_QUICK / THREE_QUARTER / SIDE
        torsoLean = -s * wr * 0.1;
        if (s > 0) {
          lKnee = { x: -8, y: 14 - kick * 8 };
          lFoot = { x: -7, y: 23 - kick * 8 };
        } else {
          rKnee = { x: 8, y: 14 - kick * 8 };
          rFoot = { x: 7, y: 23 - kick * 8 };
        }
      }

      // 던지는 팔 백스윙 (투구 폼별 위치 명확)
      const armAng = options.armAngle || 0;
      const throwElb = { x: -s * 12 + Math.sin(armAng) * 9, y: -11 - Math.cos(armAng) * 9 };
      const throwHand = { x: throwElb.x + Math.sin(armAng) * 9, y: throwElb.y - Math.cos(armAng) * 9 };
      if (s > 0) {
        lElb = throwElb; lHand = throwHand;
        rElb = { x: 12, y: -4 }; rHand = { x: 6, y: -2 };
      } else {
        rElb = throwElb; rHand = throwHand;
        lElb = { x: -12, y: -4 }; lHand = { x: -6, y: -2 };
      }
      ballPos = throwHand;
    } else {
      // RELEASE & FOLLOW-THROUGH
      bodyY = style.startsWith('SUBMARINE') ? 8 : 3;
      torsoLean = -s * (style.startsWith('SUBMARINE') ? 0.32 : 0.22);
      // 앞발 강하게 내딛기
      lKnee = { x: -9, y: 17 }; lFoot = { x: -13, y: 25 };
      rKnee = { x: 8, y: 18 }; rFoot = { x: 12, y: 25 };

      const armAng = options.armAngle || 0;
      const throwElb = { x: -s * 11 + Math.sin(armAng) * 10, y: -10 - Math.cos(armAng) * 10 };
      const throwHand = { x: throwElb.x + Math.sin(armAng) * 11, y: throwElb.y - Math.cos(armAng) * 11 };
      if (s > 0) {
        lElb = throwElb; lHand = throwHand;
        rElb = { x: 12, y: -1 }; rHand = { x: 8, y: 5 };
      } else {
        rElb = throwElb; rHand = throwHand;
        lElb = { x: -12, y: -1 }; lHand = { x: -8, y: 5 };
      }
    }
  } else if (options.isBatter) {
    // 타석 왼쪽(우타석)에서 오른쪽(+X, 홈플레이트)과 투수(-Y)를 향해 타격하는 올바른 방향!
    const stance = getBatterStanceStyle(playerName);
    const sp = options.swingProgress || 0;
    torsoTwist = 0.85;
    headOffset = { x: 2, y: -21 }; // 시선과 고개가 홈플레이트(+X) 쪽을 향함

    if (stance === 'CROUCH') {
      bodyY = 4;
      lKnee = { x: -7, y: 16 }; lFoot = { x: -8, y: 25 };
      rKnee = { x: 8, y: 16 }; rFoot = { x: 9, y: 25 };
    } else if (stance === 'OPEN_HIGH') {
      lKnee = { x: -8, y: 16 }; lFoot = { x: -10, y: 25 };
      rKnee = { x: 7, y: 16 }; rFoot = { x: 11, y: 25 };
    } else if (stance === 'LEG_KICK' && sp > 0 && sp < 0.35) {
      rKnee = { x: 10, y: 10 }; rFoot = { x: 9, y: 18 };
    }

    if (sp > 0) {
      // 뒤쪽(-X)에서 홈플레이트(+X)를 향해 힙턴 & 배트 스윙!
      const ease = 1 - Math.pow(1 - sp, 2);
      torsoLean = 0.14 * Math.sin(sp * Math.PI);
      const handX = -7 + ease * 21; // -7(뒤 어깨) -> +14(홈플레이트 앞)
      const handY = -10 + Math.sin(sp * Math.PI) * 3;
      lElb = { x: -3 + ease * 9, y: -5 };
      lHand = { x: handX, y: handY };
      rElb = { x: 4 + ease * 8, y: -6 };
      rHand = { x: handX + 1.5, y: handY + 1 };
    } else if (options.isBunt) {
      bodyY = 3;
      torsoLean = 0.18;
      lElb = { x: 2, y: -7 }; lHand = { x: 12, y: -8 };
      rElb = { x: 9, y: -6 }; rHand = { x: 14, y: -8 };
    } else {
      // 준비 자세: 두 손과 배트가 뒤쪽 어깨(-X)에 위치하며 홈플레이트(+X)를 주시
      const batH = stance === 'OPEN_HIGH' ? -15 : stance === 'CROUCH' ? -7 : -11;
      lElb = { x: -12, y: -5 }; lHand = { x: -7, y: batH };
      rElb = { x: 2, y: -5 }; rHand = { x: -5, y: batH + 1 };
    }
  } else if (isDiving) {
    // 다이빙/슬라이딩 캐치 뻗은 사지
    lKnee = { x: -7, y: 16 }; lFoot = { x: -9, y: 25 };
    rKnee = { x: 6, y: 15 }; rFoot = { x: 8, y: 23 };
    lElb = { x: -11, y: -21 }; lHand = { x: -9, y: -32 };
    rElb = { x: 11, y: -2 }; rHand = { x: 13, y: 6 };
  } else if (action === 'RUN') {
    // 속도에 따른 부드러운 달리기 사이클 (출발/정지 시 끊김 없는 연속 모션)
    const blend = options.runBlend !== undefined ? options.runBlend : 1.0;
    const ph = animTime * 14;
    const s = Math.sin(ph) * blend;
    const c = Math.cos(ph) * blend;
    bodyY = 1.5 - Math.abs(c) * 2.2;
    torsoLean = 0.14 * blend;
    lKnee = { x: -5.5 + s * 5.5, y: 15.5 - Math.max(0, s) * 3.5 };
    lFoot = { x: -6 + s * 9.5, y: 25 - Math.max(0, -s) * 4.5 };
    rKnee = { x: 5.5 - s * 5.5, y: 15.5 - Math.max(0, -s) * 3.5 };
    rFoot = { x: 6 - s * 9.5, y: 25 - Math.max(0, s) * 4.5 };

    lElb = { x: -11.5 - s * 4, y: -3 };
    lHand = { x: -11 - s * 7.5, y: 3.5 - Math.abs(s) * 3 };
    rElb = { x: 11.5 + s * 4, y: -3 };
    rHand = { x: 11 + s * 7.5, y: 3.5 - Math.abs(s) * 3 };
  } else if (action === 'CATCH') {
    // 부드러운 포구 모션: 무릎을 낮추고 글러브를 뻗었다가 품으로 당김
    const p = options.actionProgress || 0.5;
    const reach = Math.sin(p * Math.PI);
    bodyY = 1.5 + reach * 3.5;
    torsoLean = 0.14 * reach;
    lKnee = { x: -6.5 - reach * 2.5, y: 16 - reach * 1 }; lFoot = { x: -7 - reach * 3, y: 25 };
    rKnee = { x: 6.5 + reach * 2.5, y: 16 - reach * 1 }; rFoot = { x: 7 + reach * 3, y: 25 };
    lElb = { x: -12, y: -3 - reach * 8 }; lHand = { x: -9 + reach * 2, y: 4 - reach * 22 };
    rElb = { x: 12, y: -3 - reach * 5 }; rHand = { x: 9 - reach * 6, y: 4 - reach * 17 };
  } else if (action === 'PREPARE_THROW') {
    // 송구 준비 동작: 글러브에서 공을 꺼내 스텝을 밟으며 어깨 뒤로 팔을 당김 (코킹)
    const p = Math.min(1, Math.max(0, options.actionProgress || 0.5));
    const ease = 1 - Math.pow(1 - p, 2); // easeOutQuad
    torsoTwist = 1 - ease * 0.22;
    bodyY = 2 + ease * 1.5;
    torsoLean = ease * 0.18;
    // 앞발(왼발) 내딛고 뒷발 중심 이동
    lKnee = { x: -6.5 - ease * 3.5, y: 16 }; lFoot = { x: -7 - ease * 5.5, y: 25 };
    rKnee = { x: 6.5 + ease * 1.5, y: 16 }; rFoot = { x: 7 + ease * 2, y: 25 };
    // 글러브 손은 앞쪽 목표 방향 겨눔
    lElb = { x: -11 - ease * 3, y: -3 - ease * 4 }; lHand = { x: -9 - ease * 5, y: 2 - ease * 7 };
    // 공을 쥔 오른팔은 뒤로 크게 당겨 코킹 (THROW 시작 각도와 자연스럽게 연결)
    const cockAng = 0.3 - ease * 2.3; // 0.3 -> -2.0
    rElb = { x: 11 + Math.sin(cockAng) * 7, y: -8 - Math.cos(cockAng) * 7 };
    rHand = { x: rElb.x + Math.sin(cockAng) * 8, y: rElb.y - Math.cos(cockAng) * 8 };
    hasBallInHand = true;
    ballPos = rHand;
  } else if (action === 'THROW') {
    // 송구 팔로우스루: 코킹 자세(-2.0)에서 앞으로 힘차게 휘두름
    const p = Math.min(1, Math.max(0, options.actionProgress || 0.5));
    const ease = 1 - Math.pow(1 - p, 3); // easeOutCubic
    const sw = -2.0 + ease * 3.1;
    torsoTwist = 0.78 + ease * 0.22;
    bodyY = 3.5 - ease * 1.5;
    torsoLean = 0.18 - ease * 0.36;
    lKnee = { x: -10, y: 16 }; lFoot = { x: -12.5, y: 25 };
    rKnee = { x: 8, y: 17 }; rFoot = { x: 10, y: 25 };
    rElb = { x: 11 + Math.sin(sw) * 8.5, y: -10 - Math.cos(sw) * 8.5 };
    rHand = { x: rElb.x + Math.sin(sw) * 9.5, y: rElb.y - Math.cos(sw) * 9.5 };
    lElb = { x: -13, y: -4 + ease * 4 }; lHand = { x: -10 + ease * 3, y: 0 + ease * 6 };
  } else {
    // 수비 준비 자세 (호흡하듯 자연스러운 미세 리듬)
    const breathe = Math.sin(animTime * 3.5) * 0.6;
    bodyY = 1.5 + breathe;
    lKnee = { x: -6.5, y: 16 }; lFoot = { x: -7, y: 25 };
    rKnee = { x: 6.5, y: 16 }; rFoot = { x: 7, y: 25 };
    lElb = { x: -12, y: -3 + breathe * 0.5 }; lHand = { x: -9, y: 4 + breathe * 0.5 };
    rElb = { x: 12, y: -3 + breathe * 0.5 }; rHand = { x: 9, y: 4 + breathe * 0.5 };
  }

  ctx.save();
  ctx.translate(hipX, bodyY);
  ctx.rotate(torsoLean);

  const stripeColor = uniform?.stripeColor || '#111827';
  const pantsStripeColor = uniform?.pantsStripeColor || (isStriped ? uniform?.stripeColor : null);

  // 3. 양쪽 다리 렌더링 (바지 + 양말 + 스파이크 + 하의 줄무늬)
  drawJointLimb(ctx, lHip.x, lHip.y, lKnee.x, lKnee.y, lFoot.x, lFoot.y, 6.4, 5.2, bottomColor, bottomColor);
  drawJointLimb(ctx, rHip.x, rHip.y, rKnee.x, rKnee.y, rFoot.x, rFoot.y, 6.4, 5.2, bottomColor, bottomColor);

  if (pantsStripeColor) {
    ctx.save();
    ctx.strokeStyle = pantsStripeColor;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lHip.x - 1.2, lHip.y);
    ctx.lineTo(lKnee.x - 1.2, lKnee.y);
    ctx.lineTo(lFoot.x - 1.0, lFoot.y - 2);
    ctx.moveTo(rHip.x + 1.2, rHip.y);
    ctx.lineTo(rKnee.x + 1.2, rKnee.y);
    ctx.lineTo(rFoot.x + 1.0, rFoot.y - 2);
    ctx.stroke();
    ctx.restore();
  }

  // 스파이크 신발
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(lFoot.x, lFoot.y + 1, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(rFoot.x, rFoot.y + 1, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4. 상의 몸통 (어깨가 넓고 허리가 잡힌 역삼각형 야구 유니폼 실루엣)
  const wTop = 12 * torsoTwist;
  const wBot = 9 * torsoTwist;
  if (Array.isArray(uniform?.topGradient) && uniform.topGradient.length >= 2) {
    const grad = ctx.createLinearGradient(0, -13, 0, 8);
    grad.addColorStop(0, uniform.topGradient[0]);
    grad.addColorStop(1, uniform.topGradient[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = topColor;
  }
  ctx.beginPath();
  ctx.moveTo(-wTop, -13);
  ctx.lineTo(wTop, -13);
  ctx.lineTo(wBot, 8);
  ctx.lineTo(-wBot, 8);
  ctx.closePath();
  ctx.fill();

  if (isStriped) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 1.8;
    for (let sx = -10; sx <= 10; sx += 4.5) {
      ctx.beginPath();
      ctx.moveTo(sx, -13);
      ctx.lineTo(sx, 8);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (uniform?.sideColor) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = uniform.sideColor;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-wTop + 1.2, -13);
    ctx.lineTo(-wBot + 1.2, 8);
    ctx.moveTo(wTop - 1.2, -13);
    ctx.lineTo(wBot - 1.2, 8);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 벨트
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-wBot, 5.5, wBot * 2, 2.8);

  // 5. 왼팔 / 오른팔 관절 렌더링 (상완 유니폼색, 전완 언더셔츠/피부색)
  const sleeveColor = topColor;
  const forearmColor = '#fed7aa';
  drawJointLimb(ctx, lSh.x, lSh.y, lElb.x, lElb.y, lHand.x, lHand.y, 5.0, 4.0, sleeveColor, forearmColor);
  drawJointLimb(ctx, rSh.x, rSh.y, rElb.x, rElb.y, rHand.x, rHand.y, 5.0, 4.0, sleeveColor, forearmColor);

  // 글러브 렌더링 (투수는 투수 반대손, 야수는 왼손에 착용)
  if (!options.isBatter) {
    const glovePos = options.isPitcher && options.hand !== '좌투' ? rHand : lHand;
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(glovePos.x, glovePos.y, isDiving || action === 'CATCH' ? 5.4 : 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 투구 공 렌더링
  if (hasBallInHand) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(ballPos.x, ballPos.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 타자 배트 + 스윙 궤적 아크 (뒤쪽 어깨 -> 홈플레이트(+X) 정면 관통)
  if (options.isBatter) {
    ctx.save();
    ctx.translate(rHand.x, rHand.y);
    if (options.isBunt) {
      ctx.rotate(Math.PI / 2.05);
    } else if (options.swingProgress > 0) {
      const ease = 1 - Math.pow(1 - options.swingProgress, 2);
      const swAngle = -0.55 + ease * 2.85; // -0.55 -> +1.57(홈플레이트 정면) -> +2.30(팔로우스루)
      // 배트 스윙 잔상 호
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 28, Math.max(-1.6, swAngle - 2.3), swAngle - 1.5);
      ctx.stroke();
      ctx.rotate(swAngle);
    } else {
      const stance = getBatterStanceStyle(playerName);
      ctx.rotate(stance === 'OPEN_HIGH' ? -0.35 : stance === 'CONTACT_TILT' ? -0.65 : -0.50);
    }
    // 배트
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-2.4, -34, 4.8, 34, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 6. 목, 머리, 야구 모자 / 헬멧
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-3, -16, 6, 4);

  ctx.fillStyle = '#fed7aa';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(headOffset.x, headOffset.y, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 모자 / 헬멧 (타자일 때는 챙이 홈플레이트(+X) 쪽을 향하도록)
  ctx.fillStyle = capColor;
  ctx.beginPath();
  ctx.arc(headOffset.x, headOffset.y - 2, 8.2, Math.PI, Math.PI * 2);
  ctx.fill();
  if (options.isBatter) {
    ctx.fillRect(headOffset.x - 6, headOffset.y - 3.5, 17.5, 3.2);
  } else {
    ctx.fillRect(headOffset.x - 9.5, headOffset.y - 3.5, 19, 3.2);
  }

  ctx.restore(); // bodyY, torsoLean

  if (isDiving) {
    ctx.restore(); // dive rotate
  }

  // 포구 성공 링 이펙트
  if (action === 'CATCH' || isDiving) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -12, 15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 이름표
  if (options.label) {
    ctx.font = 'bold 11px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    const tw = ctx.measureText(options.label).width + 8;
    ctx.fillRect(-tw / 2, -45, tw, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(options.label, 0, -34);
  }

  ctx.restore();
}
