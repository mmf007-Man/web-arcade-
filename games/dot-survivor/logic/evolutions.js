/**
 * 도트 서바이벌 - 무기 진화의 짝과 수치 (순수 계산 전용)
 *
 * 8레벨 공격과 짝이 되는 방어를 함께 가지고, 두 번째 밤의 보스가 나온 뒤에 보물 상자를 주우면 진화한다.
 * 방어의 레벨은 따지지 않는다. 진화한 무기는 8레벨로 치고, 수치는 8레벨 대신 여기 있는 것을 쓴다.
 * 공격 속도 카드는 진화한 무기에도 그대로 적용된다.
 * 넓게 치는 쪽으로 강해지면 큰 몸 하나인 보스에게는 그만큼 세지지 않으므로, 보스에게 주는 피해는 bossFactor로 따로 맞춘다.
 */

import { SWORD, AXE, FIRE, DAGGER, HEART, ROCK, SHIELD, FROST } from './gear.js';

/* ──────────────────────────────────────────
   조절용 수치 (거리는 도트, 시간은 초)
   ────────────────────────────────────────── */
export const EVOLVE_WAVE = 10;    // 이 웨이브부터 주운 상자에서 진화한다

// 불사조의 날개: 쓰러뜨릴 때마다 회복하되, 1초에 회복하는 양에 끝을 둔다
const PHOENIX_HEAL = 1;
const PHOENIX_HEAL_LIMIT = 4;

// 서리 톱날: 도는 원이 커졌다 작아졌다 하며 안쪽의 느려진 적까지 벤다
const SAW_CHILL = 1.5;            // 서리 결계 안의 적에게 주는 피해의 배율

// 수정 폭풍: 보호막이 깨질 때 둘레가 한꺼번에 터진다
export const STORM_RADIUS = 72;   // 터지는 범위이자 그림의 크기. 휴대폰 화면의 절반 폭보다 짧다
const STORM_DAMAGE = 190;

export const EVOLUTIONS = {
  [SWORD]: {
    name: '거인의 대검',
    partner: ROCK,
    texts: ['앞쪽 절반을 훨씬 크게 벰', '맞은 적을 멀리 밀쳐냄'],
    stats: { damage: 66, interval: 1, shape: 3, swings: 2, push: 270, swingTime: 0.22, bossFactor: 1.4 }
  },
  [AXE]: {
    name: '서리 톱날',
    partner: FROST,
    texts: ['톱날이 커지고, 드나들며 크게 돎', `느려진 적에게 피해 ${SAW_CHILL}배`],
    stats: { damage: 23, spin: 4.75, amount: 5, shape: 3, orbit: 46, sway: 14, chill: SAW_CHILL, bossFactor: 1 }
  },
  [FIRE]: {
    name: '불사조의 날개',
    partner: HEART,
    texts: ['불사조 세 마리가 더 크게 폭발', `쓰러뜨리면 체력 ${PHOENIX_HEAL} 회복 (1초에 ${PHOENIX_HEAL_LIMIT}까지)`],
    stats: {
      damage: 28, interval: 0.96, amount: 3, shape: 3, isPhoenix: true, heal: PHOENIX_HEAL, healLimit: PHOENIX_HEAL_LIMIT,
      bossFactor: 1.4
    }
  },
  [DAGGER]: {
    name: '수정 폭풍',
    partner: SHIELD,
    texts: ['앞에는 다섯, 나머지 사방에도 다섯 개를 던짐', '보호막이 깨지면 둘레가 한꺼번에 터짐'],
    stats: {
      damage: 21, interval: 0.3, amount: 5, around: 5, pierce: 6, isCrystal: true, burst: STORM_DAMAGE, bossFactor: 1.7
    }
  }
};

/** 진화의 짝이 되는 것의 번호. 공격이면 방어를, 방어면 공격을 돌려준다. 방어 하나가 공격 여럿의 짝일 수 있다 */
export function partnersOf(id) {
  if (EVOLUTIONS[id]) return [EVOLUTIONS[id].partner];
  return Object.keys(EVOLUTIONS).map(Number).filter((attack) => EVOLUTIONS[attack].partner === id);
}
