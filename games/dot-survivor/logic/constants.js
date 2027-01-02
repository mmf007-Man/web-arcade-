/**
 * 도트 서바이벌 - 여러 규칙 파일이 함께 쓰는 값
 */

// 보이는 몸통과 같은 반지름(도트)
export const HERO_RADIUS = 5;
export const SLIME_RADIUS = 7;
export const BAT_RADIUS = 5;          // 날개를 뺀 몸통
export const STONE_RADIUS = 10;
export const SHROOM_RADIUS = 7;
export const BOSS_RADIUS = 20;
// 공간 격자에 넣는 적만. 보스는 따로 살핀다
export const MAX_ENEMY_RADIUS = Math.max(SLIME_RADIUS, BAT_RADIUS, STONE_RADIUS, SHROOM_RADIUS);

// 적의 종류
export const SLIME = 0;
export const BAT = 1;
export const KING = 2;                // 보스: 슬라임 대왕
export const GOLEM = 3;               // 보스: 고대 탑의 거인
export const STONE = 4;               // 바위 골렘. 보스인 거인(GOLEM)과는 다른 일반 괴물이다
export const SHROOM = 5;              // 심술 버섯
export const isBoss = (kind) => kind === KING || kind === GOLEM;
/** 땅을 걸어 무리를 이루는 적인지. 서로 밀어내고, 뒤처지면 가까운 화면 밖으로 옮겨진다 */
export const isCrowd = (kind) => kind === SLIME || kind === STONE || kind === SHROOM;

// 보스가 지금 하는 일
export const PHASE_WALK = 0;
export const PHASE_AIM = 1;           // 바닥에 예고를 띄우고 겨눔
export const PHASE_AIR = 2;           // 뛰어올라 떠 있음. 슬라임 대왕만
export const PHASE_LAND = 3;          // 내리친 뒤 숨 고르기

export const TAU = Math.PI * 2;

// 화면에 알리는 사건
export const EVENT_HIT = 0;
export const EVENT_KILL = 1;
export const EVENT_HURT = 2;
export const EVENT_DUST = 3;          // 시련의 원 자리에서 나무·바위를 치울 때
export const EVENT_WEAPON = 4;        // 무기의 효과가 터질 때. 종류 칸에 무기의 번호를 담는다
export const EVENT_SHIELD_HIT = 5;    // 보호막이 피해를 모두 막았을 때
export const EVENT_SHIELD_BREAK = 6;
export const EVENT_TRIAL_APPEAR = 7;
export const EVENT_TRIAL_START = 8;
export const EVENT_TRIAL_CLEAR = 9;
export const EVENT_TRIAL_FAIL = 10;
export const EVENT_TRIAL_EXPIRE = 11;
export const EVENT_BATS_COME = 12;    // 이 판의 첫 박쥐 무리를 예고할 때
export const EVENT_WAVE = 13;         // 새 웨이브가 시작될 때
export const EVENT_LEVEL_UP = 14;     // 별 조각으로 레벨이 올랐을 때
export const EVENT_BOSS_COME = 15;
export const EVENT_BOSS_DOWN = 16;
export const EVENT_SLAM = 17;         // 보스가 내려찍을 때
export const EVENT_CHEST = 18;        // 보물 상자를 열었을 때. 종류 칸에 강해진 무기의 번호를 담는다
export const EVENT_EVOLVE = 19;       // 무기가 진화했을 때. 종류 칸에 그 무기의 번호를 담는다
export const EVENT_GRAZE = 20;        // 용기의 나무: 적을 스쳐 지나갔을 때
export const EVENT_FRENZY = 21;       // 용기의 나무: 사냥의 기세가 켜질 때
export const EVENT_LAST = 22;         // 용기의 나무: 체력이 적어 마지막 힘이 켜질 때
export const EVENT_DODGE = 23;        // 요정의 날개로 피했을 때
export const EVENT_HEAL = 24;         // 달빛 치유로 회복했을 때
export const EVENT_FREEZE = 25;       // 얼음 꽃이 필 때
export const EVENT_THORN = 26;        // 가시 덤불이 찌를 때
export const EVENT_STONE_COME = 27;   // 이 판의 첫 바위 골렘이 화면에 들어올 때
export const EVENT_SHROOM_COME = 28;  // 이 판의 첫 심술 버섯이 화면에 들어올 때
export const EVENT_BURST = 29;        // 심술 버섯이 터질 때
export const EVENT_MERCHANT = 30;     // 별 상인이 용기를 주고 갔을 때
export const EVENT_ULTIMATE = 31;     // 필살기를 썼을 때. 종류 칸에 필살기의 번호를 담는다
export const EVENT_SMITE = 32;        // 별의 축복이 부딪힌 적을 다치게 할 때
export const EVENT_PET = 33;          // 펫이 새 친구가 되었을 때. 펫 사건은 모두 종류 칸에 펫의 번호를 담는다
export const EVENT_PET_GROW = 34;     // 펫이 한 단계 자랐을 때
export const EVENT_PET_ACT = 35;      // 펫이 때리거나, 불을 뿜거나, 밀어내거나, 회복해 줄 때

/** 각도 차이를 -π ~ π로 맞춘다 */
export function angleGap(from, to) {
  const d = (to - from) % TAU;
  if (d > Math.PI) return d - TAU;
  if (d < -Math.PI) return d + TAU;
  return d;
}
