// ============================================================================
// ⚾ KBO 10개 구단 올스타 야구 게임 - 구단·타자(90명)·투수(100명)·구종 데이터
// ============================================================================

export const POSITIONS = {
  1: { code: 'DH', name: '지명타자' },
  2: { code: 'C', name: '포수' },
  3: { code: '1B', name: '1루수' },
  4: { code: '2B', name: '2루수' },
  5: { code: '3B', name: '3루수' },
  6: { code: 'SS', name: '유격수' },
  7: { code: 'LF', name: '좌익수' },
  8: { code: 'CF', name: '중견수' },
  9: { code: 'RF', name: '우익수' }
};

/**
 * 구속(km/h)에 따른 마운드 -> 포수 도달 시간(초) 계산
 * 기준: 160km/h = 0.20초, 110km/h = 1.00초 (1km/h당 0.016초 차이)
 */
export function getPitchDurationSec(speedKmh) {
  const clamped = Math.max(105, Math.min(163, speedKmh));
  const sec = 0.20 + (160 - clamped) * 0.016;
  return Math.max(0.18, Math.min(1.08, Number(sec.toFixed(3))));
}

/**
 * 투수의 구속 스탯(80~100)과 구종 비율을 기반으로 실제 구속(km/h) 산출
 */
export function calculatePitchSpeedKmh(pitcherVelocityStat, pitchTypeSpec) {
  // 구속 스탯 100 -> 기본 직구 158km/h, 구속 스탯 83 -> 기본 직구 138km/h
  const baseFastballKmh = 135 + ((pitcherVelocityStat - 80) / 20) * 23;
  let speed = baseFastballKmh * pitchTypeSpec.speedRatio;
  if (pitchTypeSpec.fixedMaxKmh) {
    speed = Math.max(speed, pitchTypeSpec.fixedMaxKmh - 2);
  }
  // 약간의 투구 컨디션 편차 (-1 ~ +1 km/h)
  const jitter = (Math.random() - 0.5) * 2.0;
  return Math.round(Math.max(108, Math.min(162, speed + jitter)));
}

/**
 * 존재하는 모든 구종(기본 10종 + 특수/예외 18종)의 무브먼트 및 물리 정의
 * - hMove: 우투수 기준 수평 변화량 (양수: 글러브/우타자 바깥쪽, 음수: 던지는 팔/우타자 몸쪽)
 *   ※ 좌투수가 던질 경우 hMove 부호가 정반대로 적용됨
 * - vMove: 수직 변화량 (양수: 아래로 낙하, 음수: 위로 떠오름/라이징)
 * - curveArc: 중간 포물선 솟구침 정도 (커브 계열)
 * - lateBreak: 홈플레이트 직전 급격한 변화 비율 (0.0 ~ 1.0, 높을수록 타자 눈앞에서 꺾임)
 */
export const PITCH_TYPES = {
  // 1. 기본 구종 (10종)
  '포심 패스트볼': {
    name: '포심 패스트볼',
    shortName: '포심',
    category: 'fastball',
    speedRatio: 1.0,
    hMove: 0,
    vMove: -0.05,
    curveArc: 0,
    lateBreak: 0.3,
    color: '#ef4444',
    desc: '가장 빠르고 반듯하게 꽂히는 기본 직구'
  },
  '투심 패스트볼': {
    name: '투심 패스트볼',
    shortName: '투심',
    category: 'fastball',
    speedRatio: 0.965,
    hMove: -0.48,
    vMove: 0.32,
    curveArc: 0,
    lateBreak: 0.55,
    color: '#f97316',
    desc: '던지는 팔 쪽(몸쪽)으로 휘며 살짝 가라앉는 변형 직구'
  },
  '싱커': {
    name: '싱커',
    shortName: '싱커',
    category: 'fastball',
    speedRatio: 0.935,
    hMove: -0.72,
    vMove: 0.65,
    curveArc: 0.05,
    lateBreak: 0.6,
    color: '#ea580c',
    desc: '던지는 팔 쪽으로 크게 휘며 가라앉아 땅볼을 유도하는 구종'
  },
  '커터': {
    name: '커터',
    shortName: '커터',
    category: 'fastball',
    speedRatio: 0.955,
    hMove: 0.45,
    vMove: 0.12,
    curveArc: 0,
    lateBreak: 0.72,
    color: '#fb7185',
    desc: '직구처럼 오다가 홈플레이트 직전에 글러브 쪽으로 짧게 꺾이는 구종'
  },
  '슬라이더': {
    name: '슬라이더',
    shortName: '슬라이더',
    category: 'breaking',
    speedRatio: 0.875,
    hMove: 0.82,
    vMove: 0.38,
    curveArc: 0.05,
    lateBreak: 0.62,
    color: '#38bdf8',
    desc: '바깥쪽 대각선 방향으로 날카롭게 휘어 나가는 대표 변화구'
  },
  '스위퍼': {
    name: '스위퍼',
    shortName: '스위퍼',
    category: 'breaking',
    speedRatio: 0.84,
    hMove: 1.28,
    vMove: 0.12,
    curveArc: 0.05,
    lateBreak: 0.58,
    color: '#06b6d4',
    desc: '낙폭은 적고 수평(횡)으로 엄청나게 휘어 나가는 변화구'
  },
  '커브': {
    name: '커브',
    shortName: '커브',
    category: 'breaking',
    speedRatio: 0.78,
    hMove: 0.35,
    vMove: 1.05,
    curveArc: 0.75,
    lateBreak: 0.45,
    color: '#a855f7',
    desc: '느린 구속과 큰 포물선을 그리며 위에서 아래로 뚝 떨어지는 변화구'
  },
  '체인지업': {
    name: '체인지업',
    shortName: '체인지업',
    category: 'offspeed',
    speedRatio: 0.84,
    hMove: -0.32,
    vMove: 0.68,
    curveArc: 0.08,
    lateBreak: 0.65,
    color: '#22c55e',
    desc: '직구 폼으로 날아오다 타자 앞에서 속도가 줄며 부드럽게 가라앉는 구종'
  },
  '포크볼': {
    name: '포크볼',
    shortName: '포크볼',
    category: 'offspeed',
    speedRatio: 0.865,
    hMove: 0.0,
    vMove: 0.98,
    curveArc: 0.04,
    lateBreak: 0.78,
    color: '#10b981',
    desc: '직구처럼 오다가 홈플레이트 앞에서 수직으로 급격히 추락하는 구종'
  },
  '스플리터': {
    name: '스플리터',
    shortName: '스플리터',
    category: 'offspeed',
    speedRatio: 0.895,
    hMove: -0.08,
    vMove: 0.82,
    curveArc: 0.02,
    lateBreak: 0.82,
    color: '#14b8a6',
    desc: '포크볼보다 빠르고 타자 눈앞에서 날카롭게 떨어지는 고속 낙하 구종'
  },

  // 2. 선수별 특수 / 예외 구종
  '포심(수직 무브먼트)': {
    name: '포심(수직 무브먼트)',
    shortName: '수직포심',
    category: 'fastball',
    speedRatio: 1.01,
    hMove: 0,
    vMove: -0.58, // 중력을 거스르는 강한 라이징 상승 무브먼트
    curveArc: -0.15,
    lateBreak: 0.72,
    isSpecial: true,
    color: '#f43f5e',
    desc: '[특수] 압도적인 수직 무브먼트로 타자 눈높이에서 솟아오르는 라이징 직구'
  },
  '돌직구(포심)': {
    name: '돌직구(포심)',
    shortName: '돌직구',
    category: 'fastball',
    speedRatio: 1.02,
    hMove: 0,
    vMove: -0.35,
    curveArc: -0.08,
    lateBreak: 0.78,
    isSpecial: true,
    color: '#dc2626',
    desc: '[특수] 종속 감속 없이 홈플레이트 앞에서 오히려 가속하며 솟구치는 전설의 돌직구'
  },
  '포심(돌직구)': {
    name: '포심(돌직구)',
    shortName: '돌직구',
    category: 'fastball',
    speedRatio: 1.015,
    hMove: 0,
    vMove: -0.34,
    curveArc: -0.08,
    lateBreak: 0.76,
    isSpecial: true,
    color: '#dc2626',
    desc: '[특수] 묵직한 구위와 회전수로 타자의 배트를 밀어내는 돌직구'
  },
  '포심(최고 회전수 돌직구)': {
    name: '포심(최고 회전수 돌직구)',
    shortName: '고회전돌직구',
    category: 'fastball',
    speedRatio: 1.015,
    hMove: 0,
    vMove: -0.45,
    curveArc: -0.12,
    lateBreak: 0.80,
    isSpecial: true,
    color: '#e11d48',
    desc: '[특수] 리그 최고 회전수로 홈플레이트 통과 시 떠오르는 돌직구'
  },
  '하이 패스트볼(포심)': {
    name: '하이 패스트볼(포심)',
    shortName: '하이포심',
    category: 'fastball',
    speedRatio: 1.01,
    hMove: 0,
    vMove: -0.42,
    curveArc: -0.1,
    lateBreak: 0.7,
    isSpecial: true,
    color: '#ef4444',
    desc: '[특수] 높은 코스에서 한층 더 위력적으로 떠오르는 하이 패스트볼'
  },
  '포심 패스트볼(160km)': {
    name: '포심 패스트볼(160km)',
    shortName: '160km포심',
    category: 'fastball',
    speedRatio: 1.04,
    fixedMaxKmh: 160,
    hMove: 0,
    vMove: -0.15,
    curveArc: 0,
    lateBreak: 0.5,
    isSpecial: true,
    color: '#ff0000',
    desc: '[특수] 0.2초 만에 포수 미트에 꽂히는 160km/h 초강속구'
  },
  '포심(155km+)': {
    name: '포심(155km+)',
    shortName: '155km+포심',
    category: 'fastball',
    speedRatio: 1.025,
    fixedMaxKmh: 157,
    hMove: 0,
    vMove: -0.18,
    curveArc: 0,
    lateBreak: 0.5,
    isSpecial: true,
    color: '#ef4444',
    desc: '[특수] 155km/h를 상회하는 압도적 구속의 강속구'
  },
  '포심(155km)': {
    name: '포심(155km)',
    shortName: '155km포심',
    category: 'fastball',
    speedRatio: 1.02,
    fixedMaxKmh: 155,
    hMove: 0,
    vMove: -0.16,
    curveArc: 0,
    lateBreak: 0.5,
    isSpecial: true,
    color: '#ef4444',
    desc: '[특수] 155km/h의 묵직한 강속구'
  },
  '포심(150km 초중반)': {
    name: '포심(150km 초중반)',
    shortName: '고속포심',
    category: 'fastball',
    speedRatio: 1.01,
    fixedMaxKmh: 154,
    hMove: 0,
    vMove: -0.12,
    curveArc: 0,
    lateBreak: 0.45,
    isSpecial: true,
    color: '#ef4444',
    desc: '[특수] 150km 초중반의 위력적인 강속구'
  },
  '포심(150km)': {
    name: '포심(150km)',
    shortName: '150km포심',
    category: 'fastball',
    speedRatio: 1.005,
    fixedMaxKmh: 151,
    hMove: 0,
    vMove: -0.1,
    curveArc: 0,
    lateBreak: 0.4,
    isSpecial: true,
    color: '#ef4444',
    desc: '[특수] 150km대의 빠른 직구'
  },
  '업슛(라이징 패스트볼)': {
    name: '업슛(라이징 패스트볼)',
    shortName: '업슛',
    category: 'fastball',
    speedRatio: 0.96,
    hMove: -0.42,
    vMove: -0.78, // 언더핸드에서 위로 솟구치는 업슛
    curveArc: -0.35,
    lateBreak: 0.72,
    isSpecial: true,
    color: '#ec4899',
    desc: '[특수] 언더핸드 타점에서 스트라이크 존 위로 솟구쳐 오르는 마구 업슛'
  },
  '투심 패스트볼(마구)': {
    name: '투심 패스트볼(마구)',
    shortName: '마구투심',
    category: 'fastball',
    speedRatio: 0.96,
    hMove: -0.95,
    vMove: 0.58,
    curveArc: 0.05,
    lateBreak: 0.80,
    isSpecial: true,
    color: '#f97316',
    desc: '[특수] 일반 투심의 1.5배에 달하는 횡변화와 낙폭으로 타자 앞에서 휘어 잠기는 마구'
  },
  '투심 패스트볼(150km)': {
    name: '투심 패스트볼(150km)',
    shortName: '150km투심',
    category: 'fastball',
    speedRatio: 0.985,
    fixedMaxKmh: 151,
    hMove: -0.82,
    vMove: 0.48,
    curveArc: 0,
    lateBreak: 0.75,
    isSpecial: true,
    color: '#f97316',
    desc: '[특수] 사이드암에서 150km대 고속으로 뿜어져 나와 몸쪽으로 강하게 휘어 잠기는 구종'
  },
  '고속 슬라이더': {
    name: '고속 슬라이더',
    shortName: '고속슬라이더',
    category: 'breaking',
    speedRatio: 0.92,
    hMove: 0.95,
    vMove: 0.42,
    curveArc: 0.02,
    lateBreak: 0.78,
    isSpecial: true,
    color: '#0ea5e9',
    desc: '[특수] 직구와 구별하기 힘든 빠른 구속으로 날아오다 홈플레이트 앞에서 급격히 꺾이는 슬라이더'
  },
  '종슬라이더': {
    name: '종슬라이더',
    shortName: '종슬라이더',
    category: 'breaking',
    speedRatio: 0.87,
    hMove: 0.18,
    vMove: 1.05, // 수직 낙하 특화
    curveArc: 0.08,
    lateBreak: 0.76,
    isSpecial: true,
    color: '#3b82f6',
    desc: '[특수] 옆으로 휘는 대신 직구 궤적에서 수직 아래로 날카롭게 떨어지는 종슬라이더'
  },
  '프리즈비 슬라이더': {
    name: '프리즈비 슬라이더',
    shortName: '프리즈비',
    category: 'breaking',
    speedRatio: 0.86,
    hMove: 1.42, // 원반처럼 엄청난 수평 궤적
    vMove: 0.15,
    curveArc: 0.05,
    lateBreak: 0.68,
    isSpecial: true,
    color: '#06b6d4',
    desc: '[특수] 사이드암 타점에서 원반(프리즈비)처럼 수평으로 크게 휘어 나가는 슬라이더'
  },
  '마법의 슬라이더': {
    name: '마법의 슬라이더',
    shortName: '마법슬라이더',
    category: 'breaking',
    speedRatio: 0.88,
    hMove: 1.18,
    vMove: 0.52,
    curveArc: 0.06,
    lateBreak: 0.82,
    isSpecial: true,
    color: '#0284c7',
    desc: '[특수] 알고도 치기 힘든 예리한 각도와 늦은 브레이킹의 전설적인 슬라이더'
  },
  '슬라이더(명품)': {
    name: '슬라이더(명품)',
    shortName: '명품슬라이더',
    category: 'breaking',
    speedRatio: 0.89,
    hMove: 1.12,
    vMove: 0.48,
    curveArc: 0.05,
    lateBreak: 0.80,
    isSpecial: true,
    color: '#0284c7',
    desc: '[특수] 일반 슬라이더보다 훨씬 예리하고 늦게 꺾이는 명품 슬라이더'
  },
  '스위퍼(마구)': {
    name: '스위퍼(마구)',
    shortName: '마구스위퍼',
    category: 'breaking',
    speedRatio: 0.85,
    hMove: 1.62, // 극대화된 횡무브먼트
    vMove: 0.14,
    curveArc: 0.05,
    lateBreak: 0.75,
    isSpecial: true,
    color: '#0891b2',
    desc: '[특수] 스트라이크 존 한가운데서 바깥쪽 볼존 끝까지 휩쓸고 나가는 마구 스위퍼'
  },
  '고속 커터': {
    name: '고속 커터',
    shortName: '고속커터',
    category: 'fastball',
    speedRatio: 0.97,
    hMove: 0.68,
    vMove: 0.15,
    curveArc: 0,
    lateBreak: 0.82,
    isSpecial: true,
    color: '#f43f5e',
    desc: '[특수] 포심과 동일한 구속으로 날아오다 배트 중심을 비껴가며 날카롭게 꺾이는 커터'
  },
  '폭포수 커브': {
    name: '폭포수 커브',
    shortName: '폭포수커브',
    category: 'breaking',
    speedRatio: 0.75,
    hMove: 0.25,
    vMove: 1.48, // 큰 상하 낙차
    curveArc: 1.15,
    lateBreak: 0.58,
    isSpecial: true,
    color: '#9333ea',
    desc: '[특수] 높은 포물선을 그린 뒤 폭포수처럼 수직으로 떨어지는 명품 커브'
  },
  '낙차 큰 커브': {
    name: '낙차 큰 커브',
    shortName: '대낙차커브',
    category: 'breaking',
    speedRatio: 0.76,
    hMove: 0.32,
    vMove: 1.45,
    curveArc: 1.10,
    lateBreak: 0.60,
    isSpecial: true,
    color: '#9333ea',
    desc: '[특수] 타자의 무릎 아래로 뚝 떨어지는 엄청난 낙차의 커브'
  },
  '체인지업(마구)': {
    name: '체인지업(마구)',
    shortName: '마구체인지업',
    category: 'offspeed',
    speedRatio: 0.81,
    hMove: -0.58,
    vMove: 1.15,
    curveArc: 0.12,
    lateBreak: 0.84,
    isSpecial: true,
    color: '#16a34a',
    desc: '[특수] 직구와 완벽히 동일한 궤적에서 타자 눈앞에서 급감속하며 바닥으로 떨어지는 마구'
  },
  '체인지업(명품)': {
    name: '체인지업(명품)',
    shortName: '명품체인지업',
    category: 'offspeed',
    speedRatio: 0.82,
    hMove: -0.48,
    vMove: 0.98,
    curveArc: 0.1,
    lateBreak: 0.80,
    isSpecial: true,
    color: '#16a34a',
    desc: '[특수] 타이밍을 완벽히 뺏으며 예리하게 가라앉는 명품 체인지업'
  },
  '체인지업(특화)': {
    name: '체인지업(특화)',
    shortName: '특화체인지업',
    category: 'offspeed',
    speedRatio: 0.82,
    hMove: -0.52,
    vMove: 0.96,
    curveArc: 0.1,
    lateBreak: 0.78,
    isSpecial: true,
    color: '#16a34a',
    desc: '[특수] 결정구로 특화된 큰 낙폭의 체인지업'
  },
  '포크볼(마구)': {
    name: '포크볼(마구)',
    shortName: '마구포크',
    category: 'offspeed',
    speedRatio: 0.84,
    hMove: 0.0,
    vMove: 1.38,
    curveArc: 0.05,
    lateBreak: 0.86,
    isSpecial: true,
    color: '#059669',
    desc: '[특수] 알고도 못 치는 직각 낙하 궤적의 마구 포크볼'
  },
  '포크볼(명품)': {
    name: '포크볼(명품)',
    shortName: '명품포크',
    category: 'offspeed',
    speedRatio: 0.85,
    hMove: 0.0,
    vMove: 1.25,
    curveArc: 0.04,
    lateBreak: 0.82,
    isSpecial: true,
    color: '#059669',
    desc: '[특수] 홈플레이트 직전에 바닥으로 꽂히는 명품 포크볼'
  },
  '명품 포크볼': {
    name: '명품 포크볼',
    shortName: '명품포크',
    category: 'offspeed',
    speedRatio: 0.85,
    hMove: 0.0,
    vMove: 1.25,
    curveArc: 0.04,
    lateBreak: 0.82,
    isSpecial: true,
    color: '#059669',
    desc: '[특수] 홈플레이트 직전에 바닥으로 꽂히는 명품 포크볼'
  },
  '낙차 큰 포크볼': {
    name: '낙차 큰 포크볼',
    shortName: '대낙차포크',
    category: 'offspeed',
    speedRatio: 0.845,
    hMove: 0.0,
    vMove: 1.32,
    curveArc: 0.05,
    lateBreak: 0.84,
    isSpecial: true,
    color: '#059669',
    desc: '[특수] 일반 포크볼보다 낙폭이 훨씬 큰 결정구 포크볼'
  },
  '팜볼': {
    name: '팜볼',
    shortName: '팜볼',
    category: 'offspeed',
    speedRatio: 0.72, // 110km 초반대 극저속
    hMove: -0.15,
    vMove: 1.18,
    curveArc: 0.45,
    lateBreak: 0.75,
    isSpecial: true,
    color: '#eab308',
    desc: '[특수] 돌직구와 정반대로 무회전으로 느리게 날아오다 힘없이 뚝 떨어지는 구종'
  }
};

/**
 * 구종 문자열을 표준 구종 키로 매핑하고 모든 투수에게 '포심 패스트볼'이 포함되도록 보정
 */
export function normalizePitchList(rawPitches) {
  const result = [];
  let hasFourSeam = false;

  for (const raw of rawPitches) {
    const trimmed = raw.trim();
    let mapped = trimmed;
    if (trimmed === '포심') mapped = '포심 패스트볼';
    if (trimmed === '투심') mapped = '투심 패스트볼';

    if (
      mapped === '포심 패스트볼' ||
      mapped.includes('포심') ||
      mapped.includes('돌직구')
    ) {
      hasFourSeam = true;
    }
    if (!result.includes(mapped)) {
      result.push(mapped);
    }
  }

  // 모든 투수 구종에 포심 패스트볼 필수 포함
  if (!hasFourSeam) {
    result.unshift('포심 패스트볼');
  } else if (!result.includes('포심 패스트볼')) {
    // 특수 포심(돌직구, 160km 등)을 보유한 경우에도 기본 포심 패스트볼 함께 보유
    result.unshift('포심 패스트볼');
  }

  return result;
}

/**
 * 10개 구단(A ~ J) 전체 데이터 (타자 90명 + 투수 100명, 패러디 네이밍 적용)
 */
export const TEAMS = {
  A: {
    code: 'A',
    name: '광주 타이거스',
    shortName: '광주',
    uniformDesc: '상의 흰색 / 하의 빨간색',
    uniform: { top: '#ffffff', bottom: '#dc2626', cap: '#dc2626', accent: '#dc2626', stripe: false },
    avgStats: { power: 81.4, contact: 87.3, defense: 83.4, speed: 80.8, total: 83.25 },
    batters: [
      { order: 1, pos: 6, name: '이종번', power: 80, contact: 95, defense: 96, speed: 99, desc: '바람의 아들, 공수주 만능 리드오프' },
      { order: 2, pos: 8, name: '버나디노', power: 82, contact: 85, defense: 92, speed: 94, desc: '우승 주역, 호타준족 중견수' },
      { order: 3, pos: 5, name: '김도연', power: 90, contact: 92, defense: 82, speed: 97, desc: '30-30 클럽, 초고교급 5툴 플레이어' },
      { order: 4, pos: 1, name: '최형욱', power: 93, contact: 94, defense: 70, speed: 65, desc: '통산 최다 타점·2루타 해결사' },
      { order: 5, pos: 3, name: '장성오', power: 82, contact: 95, defense: 83, speed: 75, desc: '스나이퍼, 9년 연속 3할 타율' },
      { order: 6, pos: 7, name: '나지환', power: 88, contact: 80, defense: 72, speed: 66, desc: '7차전 끝내기 홈런의 사나이' },
      { order: 7, pos: 4, name: '김선민', power: 68, contact: 91, defense: 86, speed: 78, desc: '내야 타격왕 출신 정교한 교타자' },
      { order: 8, pos: 2, name: '장태근', power: 82, contact: 76, defense: 88, speed: 65, desc: '왕조 주전 안방마님, 강견 포수' },
      { order: 9, pos: 9, name: '박태현', power: 68, contact: 78, defense: 82, speed: 88, desc: '빠른 발과 작전 수행 능력이 돋보이는 외야수' }
    ],
    pitchers: [
      { role: '1선발', name: '선동연', hand: '우투', form: '오버핸드', stuff: 100, velocity: 98, break: 99, fastball: 100, pitches: normalizePitchList(['포심 패스트볼', '슬라이더', '커브']), desc: '무등산 폭격기, 0점대 방어율 3회 달성' },
      { role: '2선발', name: '양현중', hand: '좌투', form: '오버핸드', stuff: 92, velocity: 89, break: 92, fastball: 93, pitches: normalizePitchList(['포심 패스트볼', '슬라이더', '체인지업', '커브']), desc: '대투수, 통산 최다 탈삼진 좌완 에이스' },
      { role: '3선발', name: '이강천', hand: '우투', form: '언더핸드', stuff: 91, velocity: 85, break: 96, fastball: 89, pitches: normalizePitchList(['싱커', '슬라이더', '커브', '체인지업']), desc: '핵잠수함, 10년 연속 10승·100탈삼진 대기록' },
      { role: '4선발', name: '윤석빈', hand: '우투', form: '오버핸드', stuff: 94, velocity: 94, break: 97, fastball: 94, pitches: normalizePitchList(['포심', '고속 슬라이더', '포크볼', '커브']), desc: '투수 4관왕 및 MVP, 위력적인 고속 슬라이더' },
      { role: '5선발', name: '네일슨', hand: '우투', form: '오버핸드', stuff: 92, velocity: 93, break: 96, fastball: 91, pitches: normalizePitchList(['스위퍼(마구)', '투심', '체인지업']), desc: '평균자책점 1위·우승 주역, 마구 스위퍼' },
      { role: '불펜1', name: '조계헌', hand: '우투', form: '오버핸드', stuff: 90, velocity: 87, break: 96, fastball: 89, pitches: normalizePitchList(['투심', '슬라이더', '커브', '체인지업']), desc: '팔색조, 왕조 전천후 에이스 및 다승왕' },
      { role: '불펜2', name: '전상헌', hand: '우투', form: '오버핸드', stuff: 90, velocity: 90, break: 88, fastball: 92, pitches: normalizePitchList(['포심 패스트볼', '슬라이더', '포크볼']), desc: '묵직한 돌직구로 타자를 찍어 누르는 핵심 필승조' },
      { role: '불펜3', name: '장현석', hand: '우투', form: '오버핸드', stuff: 91, velocity: 93, break: 89, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '홀드왕 및 통합우승 전천후 셋업맨' },
      { role: '불펜4', name: '곽정천', hand: '우투', form: '오버핸드', stuff: 91, velocity: 93, break: 88, fastball: 92, pitches: normalizePitchList(['포심 패스트볼', '슬라이더', '체인지업']), desc: '강속구로 불펜을 지킨 필승조' },
      { role: '마무리', name: '정해성', hand: '우투', form: '오버핸드', stuff: 92, velocity: 91, break: 90, fastball: 93, pitches: normalizePitchList(['포심 패스트볼', '고속 슬라이더', '포크볼']), desc: '최연소 100세이브·세이브왕, 타이거스 수호신' }
    ]
  },

  B: {
    code: 'B',
    name: '대전 이글즈',
    shortName: '대전',
    uniformDesc: '상의 주황색 / 하의 흰색',
    uniform: { top: '#f97316', bottom: '#ffffff', cap: '#ea580c', accent: '#1e293b', stripe: false },
    avgStats: { power: 83.9, contact: 85.9, defense: 85.6, speed: 76.8, total: 83.03 },
    batters: [
      { order: 1, pos: 7, name: '이영수', power: 78, contact: 89, defense: 80, speed: 86, desc: '다이너마이트 타선의 핵, 정교한 리드오프' },
      { order: 2, pos: 9, name: '송지환', power: 89, contact: 85, defense: 84, speed: 85, desc: '통산 300홈런 이상, 호타준족 우익수' },
      { order: 3, pos: 6, name: '장종현', power: 96, contact: 84, defense: 82, speed: 78, desc: '연습생 신화, 최초 단일시즌 40홈런' },
      { order: 4, pos: 1, name: '김태군', power: 92, contact: 96, defense: 78, speed: 62, desc: '김출루, 역대 최고 수준의 선구안과 정확도' },
      { order: 5, pos: 8, name: '데이비슨', power: 88, contact: 92, defense: 93, speed: 92, desc: '우승 주역, 공수주 완벽했던 외인 중견수' },
      { order: 6, pos: 5, name: '노시한', power: 92, contact: 84, defense: 85, speed: 72, desc: '홈런·타점왕, 차세대 거포 3루수' },
      { order: 7, pos: 2, name: '최재헌', power: 70, contact: 82, defense: 89, speed: 64, desc: '뛰어난 출루율과 안정적인 블로킹의 포수' },
      { order: 8, pos: 4, name: '한상현', power: 65, contact: 76, defense: 91, speed: 80, desc: '그물망 수비를 자랑하던 명품 2루수' },
      { order: 9, pos: 3, name: '채은석', power: 85, contact: 85, defense: 80, speed: 72, desc: '클러치 능력이 뛰어난 우타 해결사' }
    ],
    pitchers: [
      { role: '1선발', name: '유현진', hand: '좌투', form: '오버핸드', stuff: 99, velocity: 95, break: 99, fastball: 97, pitches: normalizePitchList(['포심', '체인지업(마구)', '커브', '슬라이더']), desc: '괴물, 신인왕·MVP 동시 석권 좌완 에이스' },
      { role: '2선발', name: '송진수', hand: '좌투', form: '오버핸드', stuff: 91, velocity: 88, break: 97, fastball: 90, pitches: normalizePitchList(['포심', '슬라이더', '커브', '체인지업', '포크볼']), desc: '송회장, 통산 최다승(210승)·최다 이닝 레전드' },
      { role: '3선발', name: '정민천', hand: '우투', form: '오버핸드', stuff: 94, velocity: 93, break: 94, fastball: 94, pitches: normalizePitchList(['포심', '포크볼', '커브', '슬라이더']), desc: '8년 연속 10승, 압도적인 이닝 소화력의 우완 에이스' },
      { role: '4선발', name: '한용석', hand: '우투', form: '오버핸드', stuff: 90, velocity: 90, break: 93, fastball: 91, pitches: normalizePitchList(['포심', '커브', '슬라이더', '포크볼']), desc: '선발과 구원을 오간 이글즈 마운드 기둥' },
      { role: '5선발', name: '문동준', hand: '우투', form: '오버핸드', stuff: 94, velocity: 99, break: 90, fastball: 96, pitches: normalizePitchList(['포심 패스트볼(160km)', '커브', '스플리터']), desc: '대전 왕자, 공식 160.1km/h 돌파 파이어볼러' },
      { role: '불펜1', name: '이상연', hand: '좌투', form: '오버핸드', stuff: 88, velocity: 86, break: 91, fastball: 87, pitches: normalizePitchList(['포심', '슬라이더', '체인지업']), desc: '역대 손꼽히는 철완 좌완 셋업맨' },
      { role: '불펜2', name: '박정신', hand: '좌투', form: '오버핸드', stuff: 92, velocity: 91, break: 90, fastball: 93, pitches: normalizePitchList(['포심', '슬라이더', '체인지업']), desc: '노장의 투혼, 위력적인 궤적의 좌완 파이어볼러' },
      { role: '불펜3', name: '송창석', hand: '우투', form: '오버핸드', stuff: 89, velocity: 89, break: 92, fastball: 89, pitches: normalizePitchList(['포심', '종슬라이더', '커브']), desc: '예리한 종슬라이더로 마운드를 지킨 셋업맨' },
      { role: '불펜4', name: '윤규신', hand: '우투', form: '오버핸드', stuff: 90, velocity: 92, break: 91, fastball: 91, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '빠른 직구와 포크볼 조합의 전천후 구원투수' },
      { role: '마무리', name: '구대선', hand: '좌투', form: '오버핸드', stuff: 98, velocity: 94, break: 96, fastball: 97, pitches: normalizePitchList(['포심', '슬라이더', '체인지업', '커브']), desc: '대성불패, 구원투수 정규시즌·KS 동시 MVP' }
    ]
  },

  C: {
    code: 'C',
    name: '대구 라이온스',
    shortName: '대구',
    uniformDesc: '상의 하늘색 / 하의 흰색',
    uniform: { top: '#38bdf8', bottom: '#ffffff', cap: '#0284c7', accent: '#1e3a8a', stripe: false },
    avgStats: { power: 86.2, contact: 89.1, defense: 85.2, speed: 81.3, total: 85.47 },
    batters: [
      { order: 1, pos: 4, name: '나바론', power: 93, contact: 86, defense: 85, speed: 88, desc: '2루수 단일시즌 48홈런, 파워형 리드오프' },
      { order: 2, pos: 9, name: '박한민', power: 78, contact: 90, defense: 88, speed: 82, desc: '16년 연속 세 자릿수 안타, 꾸준함의 대명사' },
      { order: 3, pos: 1, name: '양준석', power: 93, contact: 97, defense: 78, speed: 80, desc: '양신, 통산 타격 지표 최상위 레전드' },
      { order: 4, pos: 3, name: '이승열', power: 99, contact: 92, defense: 88, speed: 80, desc: '국민타자, 단일시즌 56홈런 신기록' },
      { order: 5, pos: 2, name: '이만주', power: 95, contact: 90, defense: 86, speed: 68, desc: '헐크, 최초 트리플크라운 달성 포수' },
      { order: 6, pos: 7, name: '구자웅', power: 87, contact: 92, defense: 84, speed: 88, desc: '정교한 타격과 장타력을 겸비한 프랜차이즈 스타' },
      { order: 7, pos: 5, name: '박석빈', power: 89, contact: 88, defense: 86, speed: 70, desc: '왕조 주전 3루수, 뛰어난 선구안과 장타력' },
      { order: 8, pos: 6, name: '이재헌', power: 80, contact: 79, defense: 88, speed: 80, desc: '강한 어깨와 일발 장타력을 갖춘 유격수' },
      { order: 9, pos: 8, name: '김지한', power: 62, contact: 88, defense: 84, speed: 96, desc: '리그 최고 수준의 주력과 컨택 능력' }
    ],
    pitchers: [
      { role: '1선발', name: '김시신', hand: '우투', form: '오버핸드', stuff: 94, velocity: 92, break: 95, fastball: 94, pitches: normalizePitchList(['포심', '커브', '슬라이더']), desc: '최초 통산 100승 달성, 원년 에이스' },
      { role: '2선발', name: '배영주', hand: '우투', form: '오버핸드', stuff: 95, velocity: 94, break: 95, fastball: 95, pitches: normalizePitchList(['포심', '고속 슬라이더', '포크볼', '커브']), desc: '푸른 피의 에이스, KS 10이닝 노히트 및 MVP' },
      { role: '3선발', name: '원태민', hand: '우투', form: '오버핸드', stuff: 91, velocity: 90, break: 95, fastball: 91, pitches: normalizePitchList(['포심', '체인지업', '슬라이더', '커브']), desc: '푸른 피의 차세대 에이스, 다승왕 및 명품 체인지업' },
      { role: '4선발', name: '윤성한', hand: '우투', form: '오버핸드', stuff: 90, velocity: 86, break: 98, fastball: 88, pitches: normalizePitchList(['포심', '폭포수 커브', '슬라이더', '체인지업']), desc: '황태자, 왕조를 이끈 명품 폭포수 커브와 칼제구' },
      { role: '5선발', name: '장원상', hand: '좌투', form: '오버핸드', stuff: 89, velocity: 87, break: 93, fastball: 89, pitches: normalizePitchList(['포심', '슬라이더', '체인지업', '커브']), desc: '왕조 좌완 에이스, 다승왕 및 골든글러브' },
      { role: '불펜1', name: '안지환', hand: '우투', form: '오버핸드', stuff: 95, velocity: 94, break: 94, fastball: 95, pitches: normalizePitchList(['포심', '슬라이더', '투심', '포크볼']), desc: '최초 단일시즌 30홀드 및 통산 최다 홀드 셋업맨' },
      { role: '불펜2', name: '권현', hand: '좌투', form: '오버핸드', stuff: 94, velocity: 95, break: 86, fastball: 96, pitches: normalizePitchList(['포심 패스트볼', '슬라이더']), desc: '화끈한 강속구로 타자를 윽박지른 좌완 필승조' },
      { role: '불펜3', name: '정현우', hand: '우투', form: '오버핸드', stuff: 92, velocity: 93, break: 90, fastball: 93, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '왕조와 대표팀을 이끈 전천후 마당쇠' },
      { role: '불펜4', name: '권오훈', hand: '우투', form: '사이드암', stuff: 92, velocity: 91, break: 94, fastball: 92, pitches: normalizePitchList(['싱커', '프리즈비 슬라이더', '체인지업']), desc: '프리즈비 슬라이더와 강속구를 겸비한 사이드암' },
      { role: '마무리', name: '오승한', hand: '우투', form: '오버핸드', stuff: 100, velocity: 97, break: 93, fastball: 100, pitches: normalizePitchList(['돌직구(포심)', '슬라이더', '팜볼']), desc: '끝판대장, 통산 최다 세이브 및 전설의 돌직구' }
    ]
  },

  D: {
    code: 'D',
    name: '부산 자이언스',
    shortName: '부산',
    uniformDesc: '상의 남색 / 하의 흰색',
    uniform: { top: '#1e293b', bottom: '#ffffff', cap: '#0f172a', accent: '#ef4444', stripe: false },
    avgStats: { power: 83.4, contact: 89.4, defense: 84.3, speed: 78.8, total: 84.0 },
    batters: [
      { order: 1, pos: 8, name: '전준오', power: 68, contact: 88, defense: 89, speed: 98, desc: '통산 최다 도루(549개)의 대도' },
      { order: 2, pos: 4, name: '박정래', power: 83, contact: 93, defense: 84, speed: 78, desc: '악바리, 독특한 타격폼과 엄청난 클러치 능력' },
      { order: 3, pos: 1, name: '호세아', power: 96, contact: 94, defense: 78, speed: 72, desc: '부산 갈매기의 우상, 폭발적인 장타와 출루율' },
      { order: 4, pos: 3, name: '이태호', power: 98, contact: 96, defense: 80, speed: 60, desc: '조선의 4번 타자, 타격 7관왕·9경기 연속 홈런' },
      { order: 5, pos: 5, name: '황태균', power: 86, contact: 86, defense: 86, speed: 86, desc: '20-20 클럽 달성, 공수주 밸런스형 3루수' },
      { order: 6, pos: 2, name: '강민오', power: 88, contact: 85, defense: 88, speed: 66, desc: '공격형 포수의 대명사, 통산 최다 출전' },
      { order: 7, pos: 9, name: '손아성', power: 78, contact: 96, defense: 82, speed: 85, desc: '통산 최다 안타에 빛나는 컨택 마스터' },
      { order: 8, pos: 6, name: '김민태', power: 68, contact: 78, defense: 92, speed: 82, desc: '견고하고 안정적인 수비를 보여준 명유격수' },
      { order: 9, pos: 7, name: '전준수', power: 86, contact: 89, defense: 80, speed: 82, desc: '꾸준한 장타와 정교함을 겸비한 베테랑' }
    ],
    pitchers: [
      { role: '1선발', name: '최동언', hand: '우투', form: '오버핸드', stuff: 100, velocity: 97, break: 99, fastball: 99, pitches: normalizePitchList(['포심', '낙차 큰 커브', '슬라이더', '포크볼']), desc: '무쇠팔, 한국시리즈 혼자 4승 신화 달성' },
      { role: '2선발', name: '윤학진', hand: '우투', form: '오버핸드', stuff: 92, velocity: 90, break: 93, fastball: 92, pitches: normalizePitchList(['포심', '커브', '슬라이더', '체인지업']), desc: '고독한 황태자, 통산 100완투 대기록 보유자' },
      { role: '3선발', name: '염종섭', hand: '우투', form: '오버핸드', stuff: 94, velocity: 92, break: 98, fastball: 93, pitches: normalizePitchList(['포심', '마법의 슬라이더', '커브']), desc: '우승 주역, 신인왕·골든글러브 마법의 슬라이더' },
      { role: '4선발', name: '손민안', hand: '우투', form: '오버핸드', stuff: 93, velocity: 91, break: 96, fastball: 93, pitches: normalizePitchList(['포심', '슬라이더', '포크볼', '커브']), desc: '전국구 에이스, 정규시즌 MVP 및 다승·방어율 1위' },
      { role: '5선발', name: '주형강', hand: '좌투', form: '오버핸드', stuff: 93, velocity: 91, break: 95, fastball: 92, pitches: normalizePitchList(['포심', '커브', '슬라이더', '체인지업']), desc: '최연소 완투·탈삼진왕, 좌완 에이스' },
      { role: '불펜1', name: '강상주', hand: '우투', form: '오버핸드', stuff: 90, velocity: 91, break: 90, fastball: 91, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '전천후 구원 에이스' },
      { role: '불펜2', name: '최준영', hand: '우투', form: '오버핸드', stuff: 93, velocity: 94, break: 88, fastball: 95, pitches: normalizePitchList(['하이 패스트볼(포심)', '슬라이더', '체인지업']), desc: '뛰어난 회전수의 하이 패스트볼을 뿌리는 필승조' },
      { role: '불펜3', name: '구승빈', hand: '우투', form: '오버핸드', stuff: 91, velocity: 92, break: 93, fastball: 91, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '4년 연속 20홀드 및 통산 100홀드 셋업맨' },
      { role: '불펜4', name: '강영석', hand: '좌투', form: '오버핸드', stuff: 90, velocity: 91, break: 89, fastball: 91, pitches: normalizePitchList(['포심', '슬라이더', '커브']), desc: '오랜 기간 허리를 책임진 좌완 파이어볼러 불펜' },
      { role: '마무리', name: '손승학', hand: '우투', form: '오버핸드', stuff: 95, velocity: 95, break: 94, fastball: 96, pitches: normalizePitchList(['포심', '고속 커터', '슬라이더', '포크볼']), desc: '세이브왕 및 고속 커터 마무리' }
    ]
  },

  E: {
    code: 'E',
    name: '인천 랜더즈',
    shortName: '인천',
    uniformDesc: '상의 빨간색 / 하의 흰색',
    uniform: { top: '#dc2626', bottom: '#ffffff', cap: '#b91c1c', accent: '#facc15', stripe: false },
    avgStats: { power: 85.4, contact: 85.0, defense: 90.0, speed: 82.2, total: 85.67 },
    batters: [
      { order: 1, pos: 8, name: '김강빈', power: 80, contact: 82, defense: 98, speed: 90, desc: '짐승, 역대 최고 수준의 외야 수비 범위와 강견' },
      { order: 2, pos: 4, name: '정근수', power: 78, contact: 92, defense: 94, speed: 95, desc: '악마의 2루수, 국가대표 부동의 테이블세터' },
      { order: 3, pos: 5, name: '최진', power: 98, contact: 88, defense: 90, speed: 78, desc: '소년장사, 통산 최다 홈런 신기록 보유자' },
      { order: 4, pos: 3, name: '로만', power: 94, contact: 83, defense: 86, speed: 74, desc: '맥아더 장군, 구단 역사상 최고의 장수 외인 거포' },
      { order: 5, pos: 9, name: '박재훈', power: 92, contact: 88, defense: 89, speed: 93, desc: '리틀 쿠바, 최초 30홈런-30도루 달성' },
      { order: 6, pos: 2, name: '박경한', power: 88, contact: 80, defense: 99, speed: 72, desc: '포수 최초 40홈런·4연타석 홈런, 역대 최고 수비형 포수' },
      { order: 7, pos: 6, name: '박성안', power: 74, contact: 88, defense: 88, speed: 80, desc: '정교한 컨택과 안정적인 수비의 국가대표 유격수' },
      { order: 8, pos: 1, name: '한유성', power: 90, contact: 80, defense: 78, speed: 70, desc: '압도적인 파워로 담장을 넘기는 좌타 거포' },
      { order: 9, pos: 7, name: '박재성', power: 75, contact: 84, defense: 88, speed: 88, desc: '왕조의 주역, 작전 수행과 수비가 뛰어난 외야수' }
    ],
    pitchers: [
      { role: '1선발', name: '김광헌', hand: '좌투', form: '오버핸드', stuff: 97, velocity: 95, break: 97, fastball: 96, pitches: normalizePitchList(['포심', '슬라이더(명품)', '커브', '체인지업']), desc: '5회 우승 주역 및 정규시즌 MVP 좌완 에이스' },
      { role: '2선발', name: '켈빈', hand: '우투', form: '오버핸드', stuff: 94, velocity: 95, break: 94, fastball: 94, pitches: normalizePitchList(['포심', '커브', '슬라이더', '체인지업']), desc: 'KS 우승을 이끈 강속구 외인 에이스' },
      { role: '3선발', name: '채병룡', hand: '우투', form: '오버핸드', stuff: 91, velocity: 90, break: 92, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '포크볼', '커브']), desc: '왕조의 묵직한 우완 선발이자 가을야구 강심장' },
      { role: '4선발', name: '윤희성', hand: '우투', form: '오버핸드', stuff: 90, velocity: 90, break: 94, fastball: 90, pitches: normalizePitchList(['포심', '명품 포크볼', '슬라이더']), desc: '명품 포크볼을 무기로 선발진을 지킨 우완' },
      { role: '5선발', name: '폰테', hand: '우투', form: '오버핸드', stuff: 96, velocity: 97, break: 92, fastball: 97, pitches: normalizePitchList(['포심', '커브', '슬라이더', '투심']), desc: '개막전 9이닝 퍼펙트 및 와이어투와이어 우승 에이스' },
      { role: '불펜1', name: '정우남', hand: '좌투', form: '오버핸드', stuff: 93, velocity: 88, break: 96, fastball: 91, pitches: normalizePitchList(['포심', '체인지업(명품)', '슬라이더']), desc: '고무팔, 통산 최다 등판에 빛나는 불펜의 핵' },
      { role: '불펜2', name: '정대헌', hand: '우투', form: '언더핸드', stuff: 94, velocity: 83, break: 98, fastball: 90, pitches: normalizePitchList(['싱커', '업슛(라이징 패스트볼)', '슬라이더']), desc: '여왕벌, 떠오르는 업슛과 싱커의 국대 언더핸드' },
      { role: '불펜3', name: '노경민', hand: '우투', form: '오버핸드', stuff: 92, velocity: 92, break: 94, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '포크볼', '투심']), desc: '2년 연속 30홀드 및 최고령 홀드왕 대기록' },
      { role: '불펜4', name: '박희주', hand: '좌투', form: '오버핸드', stuff: 93, velocity: 90, break: 96, fastball: 91, pitches: normalizePitchList(['투심 패스트볼(마구)', '슬라이더', '체인지업']), desc: '단일시즌 34홀드 신기록을 세운 마구 투심 셋업맨' },
      { role: '마무리', name: '조병헌', hand: '우투', form: '오버핸드', stuff: 95, velocity: 96, break: 92, fastball: 96, pitches: normalizePitchList(['포심(수직 무브먼트)', '포크볼', '슬라이더']), desc: '압도적인 수직 무브먼트의 돌직구 수호신' }
    ]
  },

  F: {
    code: 'F',
    name: '서울 베어즈',
    shortName: '서울',
    uniformDesc: '상의 파란색 / 하의 흰색',
    uniform: { top: '#1d4ed8', bottom: '#ffffff', cap: '#1e3a8a', accent: '#ef4444', stripe: false },
    avgStats: { power: 84.0, contact: 89.8, defense: 87.3, speed: 79.7, total: 85.19 },
    batters: [
      { order: 1, pos: 8, name: '정수민', power: 68, contact: 86, defense: 97, speed: 96, desc: '잠실 아이돌, 엄청난 수비 범위와 주루 플레이' },
      { order: 2, pos: 9, name: '박건수', power: 84, contact: 94, defense: 86, speed: 86, desc: '통산 타율 최상위권의 우타 정교함' },
      { order: 3, pos: 7, name: '김현우', power: 88, contact: 97, defense: 82, speed: 76, desc: '타격기계, 압도적인 컨택과 선구안' },
      { order: 4, pos: 3, name: '우드', power: 98, contact: 86, defense: 80, speed: 78, desc: '42홈런 MVP 흑곰 거포' },
      { order: 5, pos: 5, name: '김동수', power: 95, contact: 92, defense: 82, speed: 72, desc: '두목곰, 잠실 장외홈런의 주인공' },
      { order: 6, pos: 2, name: '양의진', power: 90, contact: 94, defense: 95, speed: 65, desc: '공수 겸장 최고 포수, 포수 타격왕' },
      { order: 7, pos: 6, name: '김재오', power: 72, contact: 87, defense: 94, speed: 78, desc: '천재 유격수, 부드러운 글러브질과 클러치 히팅' },
      { order: 8, pos: 1, name: '홍성현', power: 85, contact: 92, defense: 78, speed: 76, desc: '오버맨, 지명타자 골든글러브 4회 수상' },
      { order: 9, pos: 4, name: '고영빈', power: 76, contact: 80, defense: 92, speed: 90, desc: '2익수, 광활한 수비 범위와 센스 넘치는 주루' }
    ],
    pitchers: [
      { role: '1선발', name: '박철준', hand: '우투', form: '오버핸드', stuff: 96, velocity: 93, break: 98, fastball: 95, pitches: normalizePitchList(['포심', '커브', '슬라이더', '체인지업']), desc: '불사조, 원년 22연승 대기록 및 MVP' },
      { role: '2선발', name: '니퍼슨', hand: '우투', form: '오버핸드', stuff: 97, velocity: 96, break: 94, fastball: 97, pitches: normalizePitchList(['포심', '슬라이더', '체인지업', '투심']), desc: '외국인 최초 100승-1000탈삼진 및 MVP' },
      { role: '3선발', name: '알칸타로', hand: '우투', form: '오버핸드', stuff: 95, velocity: 97, break: 93, fastball: 96, pitches: normalizePitchList(['포심', '스플리터', '슬라이더', '커브']), desc: '20승 다승왕 및 골든글러브 수상 강속구 에이스' },
      { role: '4선발', name: '장호현', hand: '우투', form: '오버핸드', stuff: 90, velocity: 86, break: 96, fastball: 89, pitches: normalizePitchList(['포심', '커브', '슬라이더', '싱커']), desc: '프랜차이즈 스타, 개막전 노히트노런 달성' },
      { role: '5선발', name: '곽민', hand: '우투', form: '오버핸드', stuff: 93, velocity: 95, break: 92, fastball: 94, pitches: normalizePitchList(['포심', '커브', '체인지업', '슬라이더']), desc: '다승왕, 토종 우완 강속구 에이스' },
      { role: '불펜1', name: '정재헌', hand: '우투', form: '오버핸드', stuff: 93, velocity: 89, break: 98, fastball: 90, pitches: normalizePitchList(['포심', '포크볼(마구)', '슬라이더']), desc: '알고도 못 치는 마구 포크볼로 홀드왕·세이브왕 석권' },
      { role: '불펜2', name: '이재수', hand: '우투', form: '오버핸드', stuff: 91, velocity: 91, break: 92, fastball: 92, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '홀드왕, 마운드를 지탱한 든든한 전천후 불펜' },
      { role: '불펜3', name: '이병헌', hand: '우투', form: '오버핸드', stuff: 93, velocity: 94, break: 90, fastball: 94, pitches: normalizePitchList(['포심', '슬라이더', '스플리터']), desc: '묵직한 강속구를 뿌리는 필승조' },
      { role: '불펜4', name: '홍건민', hand: '우투', form: '오버핸드', stuff: 91, velocity: 93, break: 91, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '강한 직구와 슬라이더로 셋업과 마무리를 오간 불펜' },
      { role: '마무리', name: '김택현', hand: '우투', form: '오버핸드', stuff: 96, velocity: 96, break: 91, fastball: 98, pitches: normalizePitchList(['포심(돌직구)', '슬라이더', '체인지업']), desc: '고졸 신인 최다 세이브 신기록 및 신인왕 돌직구 마무리' }
    ]
  },

  G: {
    code: 'G',
    name: '잠실 트윈즈',
    shortName: '잠실',
    uniformDesc: '상의 흰색(검은색 줄무늬) / 하의 흰색',
    uniform: { top: '#ffffff', bottom: '#ffffff', cap: '#be123c', accent: '#111827', stripe: true },
    avgStats: { power: 82.9, contact: 89.6, defense: 87.4, speed: 82.7, total: 85.64 },
    batters: [
      { order: 1, pos: 8, name: '박해빈', power: 66, contact: 85, defense: 97, speed: 96, desc: '람보르미니, 4년 연속 도루왕 및 리그 최고 중견수 수비' },
      { order: 2, pos: 7, name: '이병구', power: 84, contact: 97, defense: 88, speed: 88, desc: '적토마, 배트에 공을 맞추는 능력이 타의 추종을 불허' },
      { order: 3, pos: 3, name: '오스탄', power: 92, contact: 90, defense: 86, speed: 80, desc: '우승 주역 및 구단 최초 타점왕' },
      { order: 4, pos: 1, name: '백인철', power: 88, contact: 99, defense: 78, speed: 80, desc: '타율 0.412, 역사상 유일한 4할 타자' },
      { order: 5, pos: 5, name: '문보현', power: 86, contact: 88, defense: 84, speed: 76, desc: '뛰어난 선구안과 장타력을 겸비한 3루수' },
      { order: 6, pos: 9, name: '박용태', power: 84, contact: 95, defense: 80, speed: 86, desc: '타격왕·도루왕을 모두 경험한 레전드' },
      { order: 7, pos: 2, name: '박동헌', power: 88, contact: 80, defense: 89, speed: 68, desc: '참치, 일발 장타력과 강한 어깨를 지닌 포수' },
      { order: 8, pos: 4, name: '박종오', power: 74, contact: 90, defense: 89, speed: 82, desc: '최초 스위치히터 타격왕 및 39경기 연속 안타' },
      { order: 9, pos: 6, name: '오지한', power: 84, contact: 82, defense: 96, speed: 88, desc: '잠실 유격수, 환상적인 수비와 한국시리즈 MVP' }
    ],
    pitchers: [
      { role: '1선발', name: '이상헌', hand: '좌투', form: '오버핸드', stuff: 98, velocity: 96, break: 95, fastball: 98, pitches: normalizePitchList(['포심', '스플리터', '슬라이더', '커브']), desc: '야생마, 선발 20승과 구원 47세이브를 모두 달성한 레전드' },
      { role: '2선발', name: '김용주', hand: '우투', form: '오버핸드', stuff: 95, velocity: 92, break: 97, fastball: 94, pitches: normalizePitchList(['포심', '포크볼', '커브', '슬라이더']), desc: '노송, 영구결번 41번 및 한국시리즈 MVP 2회 수상' },
      { role: '3선발', name: '케빈', hand: '우투', form: '오버핸드', stuff: 93, velocity: 92, break: 95, fastball: 92, pitches: normalizePitchList(['포심', '커브', '체인지업', '슬라이더']), desc: '잠실 예수, 6시즌 동안 마운드를 지키며 우승 견인' },
      { role: '4선발', name: '임찬구', hand: '우투', form: '오버핸드', stuff: 89, velocity: 87, break: 95, fastball: 89, pitches: normalizePitchList(['포심', '체인지업', '커브', '슬라이더']), desc: '가을야구 맹활약, 완급조절의 달인' },
      { role: '5선발', name: '손주형', hand: '좌투', form: '오버핸드', stuff: 92, velocity: 92, break: 91, fastball: 93, pitches: normalizePitchList(['포심', '슬라이더', '커브', '포크볼']), desc: '큰 키에서 꽂히는 위력적인 직구의 토종 좌완 에이스' },
      { role: '불펜1', name: '이동헌', hand: '우투', form: '오버핸드', stuff: 92, velocity: 92, break: 92, fastball: 93, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '로켓, 원클럽맨 필승조' },
      { role: '불펜2', name: '정우성', hand: '우투', form: '사이드암', stuff: 94, velocity: 95, break: 93, fastball: 95, pitches: normalizePitchList(['투심 패스트볼(150km)', '슬라이더', '체인지업']), desc: '150km대 고속 투심을 던지는 신인왕·홀드왕 사이드암' },
      { role: '불펜3', name: '김진선', hand: '우투', form: '오버핸드', stuff: 91, velocity: 88, break: 96, fastball: 90, pitches: normalizePitchList(['포심', '낙차 큰 포크볼', '슬라이더']), desc: '낙차 큰 포크볼로 통합우승 불펜을 지킨 베테랑' },
      { role: '불펜4', name: '봉중현', hand: '좌투', form: '오버핸드', stuff: 94, velocity: 93, break: 94, fastball: 94, pitches: normalizePitchList(['포심', '커브', '체인지업', '슬라이더']), desc: '선발과 마무리에서 모두 최정상급 활약' },
      { role: '마무리', name: '고우성', hand: '우투', form: '오버핸드', stuff: 96, velocity: 98, break: 93, fastball: 97, pitches: normalizePitchList(['포심(150km 초중반)', '슬라이더', '커브']), desc: '최연소 40세이브·세이브왕 강속구 마무리' }
    ]
  },

  H: {
    code: 'H',
    name: '고척 히어로스',
    shortName: '고척',
    uniformDesc: '상의 자주색 / 하의 흰색',
    uniform: { top: '#881337', bottom: '#ffffff', cap: '#4c0519', accent: '#f59e0b', stripe: false },
    avgStats: { power: 84.7, contact: 90.3, defense: 87.3, speed: 83.3, total: 86.42 },
    batters: [
      { order: 1, pos: 4, name: '서건찬', power: 70, contact: 96, defense: 84, speed: 92, desc: '서교수, 최초 단일시즌 200안타 돌파' },
      { order: 2, pos: 8, name: '이택현', power: 83, contact: 91, defense: 89, speed: 86, desc: '밸런스 잡힌 공수주 능력을 보여준 프랜차이즈 중견수' },
      { order: 3, pos: 7, name: '이정우', power: 84, contact: 98, defense: 90, speed: 88, desc: '바람의 손자, 통산 타율 1위 천재 타자' },
      { order: 4, pos: 3, name: '박병오', power: 99, contact: 84, defense: 86, speed: 74, desc: '국민거포, 최초 2년 연속 50홈런 달성' },
      { order: 5, pos: 9, name: '샌더스', power: 91, contact: 88, defense: 82, speed: 78, desc: '타점왕, 매서운 장타력과 클러치 능력' },
      { order: 6, pos: 6, name: '강정오', power: 95, contact: 89, defense: 86, speed: 80, desc: '유격수 단일시즌 40홈런 신기록' },
      { order: 7, pos: 5, name: '김하선', power: 89, contact: 90, defense: 97, speed: 94, desc: '골드글러브 수상에 빛나는 만능 내야수' },
      { order: 8, pos: 2, name: '이지형', power: 66, contact: 86, defense: 86, speed: 72, desc: '적극적인 컨택과 노련한 투수 리드의 베테랑 포수' },
      { order: 9, pos: 1, name: '송성훈', power: 85, contact: 91, defense: 86, speed: 86, desc: '공수주 만개한 캡틴, 정교한 타격과 주루' }
    ],
    pitchers: [
      { role: '1선발', name: '안우신', hand: '우투', form: '오버핸드', stuff: 99, velocity: 99, break: 97, fastball: 98, pitches: normalizePitchList(['포심(155km+)', '슬라이더', '커브', '체인지업']), desc: '평균자책점·탈삼진 1위(224K) 및 골든글러브 에이스' },
      { role: '2선발', name: '밴헤건', hand: '좌투', form: '오버핸드', stuff: 94, velocity: 90, break: 97, fastball: 92, pitches: normalizePitchList(['포심', '포크볼(명품)', '슬라이더', '커브']), desc: '20승 다승왕·골든글러브, 역대 최고 외인 좌완' },
      { role: '3선발', name: '브리건', hand: '우투', form: '오버핸드', stuff: 92, velocity: 93, break: 94, fastball: 93, pitches: normalizePitchList(['투심', '슬라이더', '커브', '체인지업']), desc: '꾸준한 이닝 소화력과 투심·슬라이더 장수 에이스' },
      { role: '4선발', name: '최원래', hand: '우투', form: '오버핸드', stuff: 90, velocity: 92, break: 92, fastball: 91, pitches: normalizePitchList(['투심', '체인지업', '슬라이더']), desc: '위력적인 투심 패스트볼과 체인지업의 우완 선발' },
      { role: '5선발', name: '후라돈', hand: '우투', form: '오버핸드', stuff: 93, velocity: 92, break: 95, fastball: 92, pitches: normalizePitchList(['포심', '체인지업', '슬라이더', '커브']), desc: '다양한 구종과 정교한 제구력을 갖춘 이닝이터' },
      { role: '불펜1', name: '한현민', hand: '우투', form: '사이드암', stuff: 92, velocity: 93, break: 93, fastball: 93, pitches: normalizePitchList(['포심(150km)', '슬라이더', '싱커']), desc: '2년 연속 홀드왕을 차지한 150km 강속구 사이드암' },
      { role: '불펜2', name: '김상주', hand: '우투', form: '오버핸드', stuff: 91, velocity: 91, break: 93, fastball: 91, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '최초 단일시즌 40홀드 대기록을 달성한 셋업맨' },
      { role: '불펜3', name: '이보현', hand: '우투', form: '오버핸드', stuff: 89, velocity: 89, break: 91, fastball: 89, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '홀드왕 출신 필승조' },
      { role: '불펜4', name: '김재원', hand: '좌투', form: '오버핸드', stuff: 92, velocity: 88, break: 92, fastball: 93, pitches: normalizePitchList(['포심(수직 무브먼트)', '슬라이더', '체인지업']), desc: '엄청난 수직 무브먼트의 디셉션 직구로 타자를 잡는 좌완' },
      { role: '마무리', name: '조상후', hand: '우투', form: '오버핸드', stuff: 97, velocity: 98, break: 93, fastball: 98, pitches: normalizePitchList(['포심(155km)', '슬라이더', '포크볼']), desc: '150km 중후반의 압도적 구위로 타자를 제압한 마무리' }
    ]
  },

  I: {
    code: 'I',
    name: '창원 다이노즈',
    shortName: '창원',
    uniformDesc: '상의 금색 / 하의 하늘색',
    uniform: { top: '#eab308', bottom: '#38bdf8', cap: '#1e3a8a', accent: '#1e3a8a', stripe: false },
    avgStats: { power: 81.4, contact: 86.3, defense: 85.3, speed: 81.8, total: 83.72 },
    batters: [
      { order: 1, pos: 8, name: '이종수', power: 72, contact: 88, defense: 92, speed: 95, desc: '종박, 국가대표 리드오프 및 압도적인 주루 센스' },
      { order: 2, pos: 4, name: '박민수', power: 70, contact: 95, defense: 86, speed: 93, desc: '통산 타율 최상위권의 정교한 컨택과 빠른 발' },
      { order: 3, pos: 1, name: '이호중', power: 92, contact: 85, defense: 76, speed: 65, desc: '통산 337홈런 클러치 거포' },
      { order: 4, pos: 3, name: '제임즈', power: 99, contact: 95, defense: 84, speed: 92, desc: '역사상 유일무이한 40홈런-40도루 달성 괴물 타자' },
      { order: 5, pos: 9, name: '나성현', power: 93, contact: 90, defense: 88, speed: 85, desc: '창단 프랜차이즈 스타, 강한 어깨와 호타준족' },
      { order: 6, pos: 6, name: '김주헌', power: 78, contact: 78, defense: 88, speed: 86, desc: '스위치히터 유격수, 뛰어난 수비 범위와 잠재력' },
      { order: 7, pos: 5, name: '모창빈', power: 83, contact: 84, defense: 82, speed: 82, desc: '모짜르트, 결정적인 순간 한 방을 쳐내는 내야수' },
      { order: 8, pos: 7, name: '권희성', power: 78, contact: 84, defense: 82, speed: 76, desc: '눈야구와 끈질긴 승부로 출루를 만들어내는 외야수' },
      { order: 9, pos: 2, name: '김태윤', power: 68, contact: 78, defense: 90, speed: 62, desc: '창단 첫 통합우승 주전 안방마님' }
    ],
    pitchers: [
      { role: '1선발', name: '페리', hand: '우투', form: '오버핸드', stuff: 99, velocity: 96, break: 99, fastball: 96, pitches: normalizePitchList(['투심', '스위퍼', '커터', '체인지업']), desc: '20승·200K·방어율 1위 트리플크라운 및 정규시즌 MVP' },
      { role: '2선발', name: '루친스', hand: '우투', form: '오버핸드', stuff: 95, velocity: 95, break: 95, fastball: 95, pitches: normalizePitchList(['포심', '커터', '슬라이더', '포크볼']), desc: '창단 첫 통합우승 에이스, 4시즌 연속 두 자릿수 승리' },
      { role: '3선발', name: '해컨', hand: '우투', form: '오버핸드', stuff: 93, velocity: 92, break: 96, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '커브', '체인지업']), desc: '다승왕 및 골든글러브, 초창기를 이끈 에이스' },
      { role: '4선발', name: '하드', hand: '좌투', form: '오버핸드', stuff: 95, velocity: 94, break: 96, fastball: 94, pitches: normalizePitchList(['포심', '스위퍼', '체인지업', '커브']), desc: '탈삼진왕 및 골든글러브 수상 좌완' },
      { role: '5선발', name: '구창호', hand: '좌투', form: '오버핸드', stuff: 95, velocity: 92, break: 95, fastball: 95, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '언히터블 구위를 뽐내는 통합우승 주역 좌완' },
      { role: '불펜1', name: '김진석', hand: '우투', form: '오버핸드', stuff: 92, velocity: 89, break: 96, fastball: 90, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '한국시리즈 6경기 연속 등판 무실점 신화의 필승조' },
      { role: '불펜2', name: '원종헌', hand: '우투', form: '오버핸드', stuff: 93, velocity: 94, break: 92, fastball: 94, pitches: normalizePitchList(['포심(150km)', '슬라이더', '포크볼']), desc: '150km 강속구로 셋업과 마무리를 모두 책임진 주역' },
      { role: '불펜3', name: '류진우', hand: '우투', form: '오버핸드', stuff: 92, velocity: 93, break: 92, fastball: 93, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '묵직한 직구와 날카로운 포크볼의 핵심 우완 셋업맨' },
      { role: '불펜4', name: '임정오', hand: '좌투', form: '사이드암', stuff: 89, velocity: 86, break: 94, fastball: 88, pitches: normalizePitchList(['싱커', '슬라이더', '체인지업']), desc: '구단 통산 최다 홀드 좌완 사이드암 스페셜리스트' },
      { role: '마무리', name: '임창빈', hand: '우투', form: '오버핸드', stuff: 93, velocity: 91, break: 95, fastball: 92, pitches: normalizePitchList(['포심', '포크볼', '슬라이더']), desc: '창민불패, 뒷문을 든든하게 걸어 잠근 수호신' }
    ]
  },

  J: {
    code: 'J',
    name: '수원 위즈',
    shortName: '수원',
    uniformDesc: '상의 검은색 / 하의 흰색',
    uniform: { top: '#18181b', bottom: '#ffffff', cap: '#09090b', accent: '#ef4444', stripe: false },
    avgStats: { power: 82.3, contact: 84.3, defense: 87.0, speed: 79.4, total: 83.28 },
    batters: [
      { order: 1, pos: 9, name: '유한중', power: 86, contact: 93, defense: 85, speed: 74, desc: '무결점 베테랑, 정교한 타격과 꾸준한 출루' },
      { order: 2, pos: 8, name: '배정래', power: 76, contact: 82, defense: 93, speed: 90, desc: '끝내주는 남자, 넓은 외야 수비 범위와 빠른 발' },
      { order: 3, pos: 3, name: '강태호', power: 92, contact: 92, defense: 76, speed: 78, desc: '천재 타자, 고졸 신인 최다 홈런 및 맹타' },
      { order: 4, pos: 7, name: '로하슨', power: 96, contact: 92, defense: 85, speed: 82, desc: '정규시즌 MVP·타격 4관왕 스위치히터 거포' },
      { order: 5, pos: 5, name: '황재현', power: 85, contact: 86, defense: 88, speed: 84, desc: '창단 첫 통합우승 캡틴, 공수주 베테랑 3루수' },
      { order: 6, pos: 2, name: '장성수', power: 82, contact: 80, defense: 89, speed: 60, desc: '노련한 볼배합과 한 방 능력을 갖춘 주전 포수' },
      { order: 7, pos: 4, name: '박경주', power: 84, contact: 80, defense: 95, speed: 72, desc: '수비 요정, 한국시리즈 MVP에 빛나는 2루 수비' },
      { order: 8, pos: 1, name: '정헌', power: 72, contact: 76, defense: 80, speed: 80, desc: '멀티 내야 소화 및 깜짝 장타력을 보여준 선수' },
      { order: 9, pos: 6, name: '심우중', power: 68, contact: 78, defense: 92, speed: 95, desc: '도루왕 출신의 빠른 발과 탄탄한 수비형 유격수' }
    ],
    pitchers: [
      { role: '1선발', name: '쿠에바슨', hand: '우투', form: '오버핸드', stuff: 95, velocity: 95, break: 96, fastball: 95, pitches: normalizePitchList(['포심', '커터', '체인지업', '커브']), desc: '타이브레이커·KS 우승 주역 및 무패 승률왕(12승 0패)' },
      { role: '2선발', name: '고영포', hand: '우투', form: '사이드암', stuff: 93, velocity: 86, break: 99, fastball: 89, pitches: normalizePitchList(['싱커', '체인지업(마구)', '커브']), desc: '고퀄스, 알고도 못 치는 마구 체인지업과 퀄리티스타트' },
      { role: '3선발', name: '소형중', hand: '우투', form: '오버핸드', stuff: 92, velocity: 92, break: 95, fastball: 93, pitches: normalizePitchList(['투심', '커터', '커브', '체인지업']), desc: '신인왕, 정교한 투심 패스트볼과 큰 경기 강심장' },
      { role: '4선발', name: '배제석', hand: '우투', form: '오버핸드', stuff: 91, velocity: 93, break: 90, fastball: 92, pitches: normalizePitchList(['포심', '슬라이더', '포크볼', '커브']), desc: '구단 최초 토종 10승 투수, 2년 연속 10승 우완' },
      { role: '5선발', name: '벤자민', hand: '좌투', form: '오버핸드', stuff: 93, velocity: 93, break: 94, fastball: 93, pitches: normalizePitchList(['포심', '슬라이더(명품)', '커브', '체인지업']), desc: '위력적인 명품 슬라이더와 직구의 좌완 에이스' },
      { role: '불펜1', name: '주건', hand: '우투', form: '오버핸드', stuff: 91, velocity: 88, break: 96, fastball: 89, pitches: normalizePitchList(['포심', '체인지업(특화)', '슬라이더']), desc: '구단 최초 노히트노런 및 홀드왕 명품 체인지업' },
      { role: '불펜2', name: '박영헌', hand: '우투', form: '오버핸드', stuff: 96, velocity: 95, break: 92, fastball: 98, pitches: normalizePitchList(['포심(최고 회전수 돌직구)', '체인지업', '슬라이더']), desc: '홀드왕·승률왕, 리그 최고 회전수의 돌직구' },
      { role: '불펜3', name: '김민주', hand: '우투', form: '오버핸드', stuff: 91, velocity: 90, break: 93, fastball: 90, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '30홀드 달성, 불펜의 전천후 마당쇠 필승조' },
      { role: '불펜4', name: '손동헌', hand: '우투', form: '오버핸드', stuff: 92, velocity: 93, break: 90, fastball: 93, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '플레이오프 MVP, 씩씩한 직구로 가을야구를 지배한 불펜' },
      { role: '마무리', name: '김재훈', hand: '우투', form: '오버핸드', stuff: 95, velocity: 94, break: 91, fastball: 96, pitches: normalizePitchList(['포심', '슬라이더', '포크볼']), desc: '창단 첫 통합우승 마무리이자 구단 최다 세이브 수호신' }
    ]
  }
};

/**
 * 스페셜 로스터 공통 생성 헬퍼 (기존 A~J 국내 선수 데이터 조합)
 */
function createSpecialTeamRoster({ code, name, shortName, uniformDesc, uniform, batterSpecs, pitcherPlan }) {
  const allBatters = [];
  const allPitchers = [];
  const baseCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  baseCodes.forEach((c) => {
    if (!TEAMS[c]) return;
    allBatters.push(...TEAMS[c].batters);
    allPitchers.push(...TEAMS[c].pitchers);
  });

  const batters = batterSpecs.map((spec, idx) => {
    const targetName = typeof spec === 'string' ? spec : spec.name;
    const found = allBatters.find((b) => b.name === targetName) || allBatters[idx];
    const overridePos = typeof spec === 'object' && spec.pos ? spec.pos : found.pos;
    return { ...found, pos: overridePos, order: idx + 1 };
  });

  const pitchers = pitcherPlan.map((plan, idx) => {
    const found = allPitchers.find((p) => p.name === plan.name) || allPitchers[idx];
    return { ...found, role: plan.role, pitches: [...found.pitches] };
  });

  const avg = (key) => Number((batters.reduce((s, b) => s + b[key], 0) / batters.length).toFixed(1));
  const avgP = avg('power');
  const avgC = avg('contact');
  const avgD = avg('defense');
  const avgS = avg('speed');
  const avgTot = Number(((avgP + avgC + avgD + avgS) / 4).toFixed(2));

  return {
    code,
    name,
    shortName,
    uniformDesc,
    uniform,
    avgStats: { power: avgP, contact: avgC, defense: avgD, speed: avgS, total: avgTot },
    batters,
    pitchers
  };
}

/**
 * 국내 포지션별 최고 레전드 올스타 팀(타자 9 + 투수 11) 생성
 */
export function buildLegendTeam() {
  return createSpecialTeamRoster({
    code: 'L',
    name: '레전드 올스타',
    shortName: '레전드',
    uniformDesc: '검은색 바탕 노란 세로 줄무늬 상·하의',
    uniform: { top: '#111827', bottom: '#111827', cap: '#111827', accent: '#facc15', stripe: true, stripeColor: '#facc15' },
    batterSpecs: ['이종번', '이정우', '양준석', '이승열', '박재훈', '양의진', '김하선', '정근수', '정수민'],
    pitcherPlan: [
      { name: '선동연', role: '1선발' },
      { name: '최동언', role: '2선발' },
      { name: '안우신', role: '3선발' },
      { name: '유현진', role: '4선발' },
      { name: '이상헌', role: '5선발' },
      { name: '박영헌', role: '불펜1' },
      { name: '안지환', role: '불펜2' },
      { name: '정우성', role: '불펜3' },
      { name: '봉중현', role: '불펜4' },
      { name: '정재헌', role: '불펜5' },
      { name: '오승한', role: '마무리' }
    ]
  });
}

/**
 * 대한민국 국가대표 팀(타자 9 + 투수 10) 생성
 */
export function buildKoreaNationalTeam() {
  const customBatters = {
    이용구: { order: 2, pos: 9, name: '이용구', power: 64, contact: 94, defense: 90, speed: 93, desc: '용구놀이, 끈질긴 커트와 높은 출루율의 국가대표 테이블세터' },
    박진한: { order: 9, pos: 6, name: '박진한', power: 75, contact: 81, defense: 97, speed: 78, desc: '국민 유격수, 철벽 내야 수비와 안정감을 자랑한 골든글러브 유격수' }
  };

  const customPitchers = {
    송승중: { role: '5선발', name: '송승중', hand: '우투', form: '오버핸드', stuff: 90, velocity: 91, break: 92, fastball: 91, pitches: normalizePitchList(['포심', '포크볼', '커브', '슬라이더']), desc: '3경기 연속 완봉승의 주역, 묵직한 직구와 포크볼의 우완 선발' },
    한기수: { role: '불펜3', name: '한기수', hand: '우투', form: '오버핸드', stuff: 91, velocity: 96, break: 87, fastball: 96, pitches: normalizePitchList(['포심 패스트볼', '고속 슬라이더', '포크볼']), desc: '시속 155km 강속구로 타자를 윽박지른 파이어볼러 구원투수' }
  };

  const team = createSpecialTeamRoster({
    code: 'K',
    name: '대한민국 국가대표',
    shortName: '대표팀',
    uniformDesc: '파란색 상의(빨간 옆구리 포인트) & 흰색 하의',
    uniform: { top: '#1d4ed8', bottom: '#f8fafc', cap: '#1d4ed8', accent: '#dc2626', sideColor: '#dc2626', stripe: false },
    batterSpecs: [
      '이종수',
      '이종수', // placeholder -> customBatters['이용규']로 교체
      '김현우',
      '이승열',
      '김동수',
      { name: '이태호', pos: 1 },
      '고영빈',
      '강민오',
      '이종수' // placeholder -> customBatters['박진만']로 교체
    ],
    pitcherPlan: [
      { name: '유현진', role: '1선발' },
      { name: '김광헌', role: '2선발' },
      { name: '윤석빈', role: '3선발' },
      { name: '봉중현', role: '4선발' },
      { name: '유현진', role: '5선발' }, // placeholder -> customPitchers['송승준']로 교체
      { name: '장원상', role: '불펜1' },
      { name: '정대헌', role: '불펜2' },
      { name: '유현진', role: '불펜3' }, // placeholder -> customPitchers['한기주']로 교체
      { name: '권현', role: '불펜4' },
      { name: '오승한', role: '마무리' }
    ]
  });

  team.batters[1] = { ...customBatters.이용구 };
  team.batters[8] = { ...customBatters.박진한 };
  team.pitchers[4] = { ...customPitchers.송승중 };
  team.pitchers[7] = { ...customPitchers.한기수 };

  const avg = (key) => Number((team.batters.reduce((s, b) => s + b[key], 0) / team.batters.length).toFixed(1));
  const avgP = avg('power');
  const avgC = avg('contact');
  const avgD = avg('defense');
  const avgS = avg('speed');
  team.avgStats = {
    power: avgP,
    contact: avgC,
    defense: avgD,
    speed: avgS,
    total: Number(((avgP + avgC + avgD + avgS) / 4).toFixed(2))
  };

  return team;
}

/**
 * 드림 올스타 팀(C·D·E·F·J 5개 구단 연합, 타자 9 + 투수 10) 생성
 */
export function buildDreamAllStarTeam() {
  return createSpecialTeamRoster({
    code: 'DR',
    name: '드림 올스타',
    shortName: '드림',
    uniformDesc: '파랑→검정 그라데이션 상의 & 검정·짙은 푸른 줄무늬 하의',
    uniform: {
      top: '#2563eb',
      topGradient: ['#2563eb', '#090d16'],
      bottom: '#090d16',
      cap: '#1d4ed8',
      accent: '#2563eb',
      stripe: false,
      pantsStripeColor: '#1e3a8a'
    },
    batterSpecs: ['정근수', '박재훈', '양준석', '이승열', '최진', '로하슨', '양의진', '김강빈', '심우중'],
    pitcherPlan: [
      { name: '최동언', role: '1선발' },
      { name: '김광헌', role: '2선발' },
      { name: '니퍼슨', role: '3선발' },
      { name: '박철준', role: '4선발' },
      { name: '쿠에바슨', role: '5선발' },
      { name: '박영헌', role: '불펜1' },
      { name: '안지환', role: '불펜2' },
      { name: '손승학', role: '불펜3' },
      { name: '권현', role: '불펜4' },
      { name: '오승한', role: '마무리' }
    ]
  });
}

/**
 * 나눔 올스타 팀(A·B·G·H·I 5개 구단 연합, 타자 9 + 투수 10) 생성
 */
export function buildNanumAllStarTeam() {
  return createSpecialTeamRoster({
    code: 'NA',
    name: '나눔 올스타',
    shortName: '나눔',
    uniformDesc: '빨강→검정 그라데이션 상의 & 검정·짙은 붉은 줄무늬 하의',
    uniform: {
      top: '#dc2626',
      topGradient: ['#dc2626', '#090d16'],
      bottom: '#090d16',
      cap: '#b91c1c',
      accent: '#dc2626',
      stripe: false,
      pantsStripeColor: '#991b1b'
    },
    batterSpecs: ['이종번', '이정우', '김하선', '제임즈', '백인철', '나성현', '데이비슨', '박동헌', '박민수'],
    pitcherPlan: [
      { name: '선동연', role: '1선발' },
      { name: '안우신', role: '2선발' },
      { name: '유현진', role: '3선발' },
      { name: '페리', role: '4선발' },
      { name: '이상헌', role: '5선발' },
      { name: '조상후', role: '불펜1' },
      { name: '고우성', role: '불펜2' },
      { name: '정우성', role: '불펜3' },
      { name: '봉중현', role: '불펜4' },
      { name: '구대선', role: '마무리' }
    ]
  });
}

export function enableLegendTeam() {
  if (!TEAMS.L) {
    TEAMS.L = buildLegendTeam();
  }
  return TEAMS.L;
}

export function enableSpecialTeams() {
  if (!TEAMS.L) {
    TEAMS.L = buildLegendTeam();
  }
  if (!TEAMS.K) {
    TEAMS.K = buildKoreaNationalTeam();
  }
  if (!TEAMS.DR) {
    TEAMS.DR = buildDreamAllStarTeam();
  }
  if (!TEAMS.NA) {
    TEAMS.NA = buildNanumAllStarTeam();
  }
  return [TEAMS.L, TEAMS.K, TEAMS.DR, TEAMS.NA];
}
