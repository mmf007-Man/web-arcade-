/**
 * 도트 서바이벌 - 언제 어떤 효과음을 낼지 (순수 계산 전용)
 *
 * 규칙의 사건은 eventCue()로 옮긴다. 사건이 없는 것(별 조각 줍기, 체력 낮음, 일부 무기의 공격)은
 * Watcher가 프레임마다 world의 값을 견줘 알아낸다. world는 읽기만 한다.
 */

import {
  EVENT_HIT, EVENT_KILL, EVENT_HURT, EVENT_DUST, EVENT_WEAPON, EVENT_SHIELD_HIT, EVENT_SHIELD_BREAK,
  EVENT_TRIAL_APPEAR, EVENT_TRIAL_START, EVENT_TRIAL_CLEAR, EVENT_TRIAL_FAIL, EVENT_TRIAL_EXPIRE, EVENT_BATS_COME,
  EVENT_LEVEL_UP, EVENT_BOSS_COME, EVENT_BOSS_DOWN, EVENT_SLAM, EVENT_CHEST, EVENT_EVOLVE,
  EVENT_GRAZE, EVENT_FRENZY, EVENT_LAST, EVENT_DODGE, EVENT_HEAL, EVENT_FREEZE, EVENT_THORN,
  EVENT_STONE_COME, EVENT_SHROOM_COME, EVENT_BURST, EVENT_ULTIMATE, EVENT_SMITE,
  EVENT_PET, EVENT_PET_GROW, EVENT_PET_ACT,
  SLIME, BAT, STONE, SHROOM, GOLEM, isBoss
} from '../../logic/constants.js';
import {
  SWORD, AXE, FIRE, DAGGER, LANCE, HAMMER, ORB, BOOMERANG, METEOR, PUFFBALL, GARDEN, SEED,
  ROAR, SONG, BLESSING, FAIRY, DRAGON, TURTLE, RABBIT
} from '../../logic/ids.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
const LOW_HP = 0.3;               // 체력이 이 비율 이하면 가끔 두근거린다
const LOW_HP_EVERY = 2.4;         // 두근거리는 간격(게임 시간, 초)
const COMBO_TIME = 0.7;           // 이 안에 별 조각을 또 주우면 음이 한 계단 오른다(게임 시간, 초)
const STAR_STEPS = [0, 2, 4, 7, 9, 12, 14, 16]; // 올라가는 계단(반음)
const TIMER_JUMP = 0.1;           // 무기의 남은 시간이 이보다 크게 늘면 새로 쏜 것이다

// 사건 하나에 효과음 하나인 것. EVENT_WAVE와 EVENT_MERCHANT는 알림 내용에 따라 달라 event-player.js가 고른다
const SIMPLE = {
  [EVENT_HIT]: 'hit', [EVENT_HURT]: 'hurt', [EVENT_DUST]: 'dust', [EVENT_SHIELD_HIT]: 'shieldHit',
  [EVENT_SHIELD_BREAK]: 'shieldBreak', [EVENT_TRIAL_APPEAR]: 'trialAppear', [EVENT_TRIAL_START]: 'trialStart',
  [EVENT_TRIAL_CLEAR]: 'trialClear', [EVENT_TRIAL_FAIL]: 'trialFail', [EVENT_TRIAL_EXPIRE]: 'trialExpire',
  [EVENT_BATS_COME]: 'batsCome', [EVENT_LEVEL_UP]: 'levelUp', [EVENT_BOSS_COME]: 'bossCome',
  [EVENT_BOSS_DOWN]: 'bossDown', [EVENT_CHEST]: 'chest', [EVENT_EVOLVE]: 'evolve', [EVENT_GRAZE]: 'graze',
  [EVENT_FRENZY]: 'frenzy', [EVENT_LAST]: 'lastStand', [EVENT_DODGE]: 'dodge', [EVENT_HEAL]: 'heal',
  [EVENT_FREEZE]: 'freeze', [EVENT_THORN]: 'thorn', [EVENT_STONE_COME]: 'golemCome',
  [EVENT_SHROOM_COME]: 'shroomCome', [EVENT_BURST]: 'burst', [EVENT_SMITE]: 'smite', [EVENT_PET]: 'petJoin',
  [EVENT_PET_GROW]: 'petGrow'
};
const KILLS = { [SLIME]: 'pop', [BAT]: 'squeak', [STONE]: 'crumble', [SHROOM]: 'puff' };
const BLASTS = {
  [FIRE]: 'boom', [HAMMER]: 'hammer', [PUFFBALL]: 'puffball', [DAGGER]: 'storm', [SEED]: 'sprout', [METEOR]: 'meteor'
};
const ULTIMATE_CUES = { [ROAR]: 'roar', [SONG]: 'song', [BLESSING]: 'blessing' };
const PET_CUES = { [FAIRY]: 'fairy', [DRAGON]: 'dragon', [TURTLE]: 'turtle', [RABBIT]: 'rabbit' };

/** 사건의 효과음 이름. 낼 것이 없으면 null */
export function eventCue(type, kind) {
  // 보스의 처치는 EVENT_BOSS_DOWN이 알린다
  if (type === EVENT_KILL) return isBoss(kind) ? null : KILLS[kind] ?? 'pop';
  if (type === EVENT_WEAPON) return BLASTS[kind] ?? null;
  if (type === EVENT_SLAM) return kind === GOLEM ? 'quake' : 'slam';
  if (type === EVENT_ULTIMATE) return ULTIMATE_CUES[kind] ?? null;
  if (type === EVENT_PET_ACT) return PET_CUES[kind] ?? null;
  return SIMPLE[type] ?? null;
}

// 던지거나 휘두를 때 사건이 없는 무기: [번호, 효과음, 지켜볼 값, 새로 공격했는지]
const rose = (now, before) => now > before;
const jumped = (now, before) => now - before > TIMER_JUMP;
const WATCHED = [
  [SWORD, 'sword', (unit) => unit.serial, rose],
  [LANCE, 'lance', (unit) => unit.serial, rose],
  [AXE, 'axe', (unit) => unit.phase, (now, before) => now < before], // 한 바퀴 돌 때마다
  [DAGGER, 'dagger', (unit) => unit.timer, jumped],
  [ORB, 'orb', (unit) => unit.timer, jumped],
  [BOOMERANG, 'boomerang', (unit) => unit.timer, jumped],
  [GARDEN, 'garden', (unit) => unit.timer, jumped],
  [PUFFBALL, 'puffball', (unit) => unit.timer, jumped]
];

export class Watcher {
  constructor() {
    this.values = new Float64Array(WATCHED.length);
    this.reset();
  }

  /** 새 판을 시작하면 부른다. 다음 check()는 값을 기억하기만 한다 */
  reset() {
    this.isFresh = true;
    this.combo = 0;
    this.starAt = -Infinity;
    this.lowAt = -Infinity;
  }

  /** 지난번과 달라진 것을 play(이름, 설정)로 알린다 */
  check(world, play) {
    this._checkStars(world, play);
    this._checkHealth(world, play);
    WATCHED.forEach(([id, name, read, isNew], n) => {
      const value = read(world.weapons.of(id));
      if (!this.isFresh && world.growth.levels[id] > 0 && isNew(value, this.values[n])) play(name);
      this.values[n] = value;
    });
    this.isFresh = false;
  }

  _checkStars({ growth, time }, play) {
    const { exp, starLevels = 0 } = growth;
    const isMore = starLevels > this.starLevels || (starLevels === this.starLevels && exp > this.exp);
    this.exp = exp;
    this.starLevels = starLevels;
    if (this.isFresh || !isMore) return;
    this.combo = time - this.starAt < COMBO_TIME ? Math.min(this.combo + 1, STAR_STEPS.length - 1) : 0;
    this.starAt = time;
    play('star', { rate: 2 ** (STAR_STEPS[this.combo] / 12) });
  }

  _checkHealth({ defense, time, isOver }, play) {
    if (isOver || defense.hp > defense.maxHp * LOW_HP || time - this.lowAt < LOW_HP_EVERY) return;
    this.lowAt = time;
    play('lowHp', { delay: 0.3 }); // 다치는 소리에 묻히지 않게 조금 뒤에
  }
}
