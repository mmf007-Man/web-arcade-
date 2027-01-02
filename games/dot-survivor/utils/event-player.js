/**
 * 도트 서바이벌 - 규칙에서 일어난 사건을 파편과 알림으로 보여 주기
 *
 * world에 쌓인 사건을 한 프레임에 한 번 꺼내 쓴다. 파편은 effects.js, 알림은 notice-view.js와 trial-view.js,
 * 주인공 머리 위의 말은 pop-view.js가 맡는다.
 */

import { WAVES_PER_NIGHT } from '../logic/waves.js';
import { CHEST_HEAL } from '../logic/chests.js';
import { GEAR } from '../logic/gear.js';
import { C, SHARD_COLORS } from '../logic/models.js';
import { EVOLUTIONS } from '../logic/evolutions.js';
import { ULTIMATE_OF } from '../logic/ultimates.js';
import { GIFT_COURAGE } from '../logic/merchant.js';
import { PET_OF, PET_STAGES, GROW_LEVELS } from '../logic/pets.js';
import { ROAR, SONG, BLESSING, FAIRY, DRAGON, TURTLE, RABBIT } from '../logic/ids.js';
import { artOf } from './weapons/index.js';
import {
  EVENT_HIT, EVENT_KILL, EVENT_HURT, EVENT_DUST, EVENT_WEAPON, EVENT_SHIELD_HIT, EVENT_SHIELD_BREAK,
  EVENT_TRIAL_APPEAR, EVENT_TRIAL_START, EVENT_TRIAL_CLEAR, EVENT_TRIAL_FAIL, EVENT_TRIAL_EXPIRE, EVENT_BATS_COME,
  EVENT_WAVE, EVENT_LEVEL_UP, EVENT_BOSS_COME, EVENT_BOSS_DOWN, EVENT_SLAM, EVENT_CHEST, EVENT_EVOLVE,
  EVENT_GRAZE, EVENT_FRENZY, EVENT_LAST, EVENT_DODGE, EVENT_HEAL, EVENT_FREEZE, EVENT_THORN,
  EVENT_STONE_COME, EVENT_SHROOM_COME, EVENT_BURST, EVENT_MERCHANT, EVENT_ULTIMATE, EVENT_SMITE,
  EVENT_PET, EVENT_PET_GROW, EVENT_PET_ACT,
  BAT, GOLEM, STONE, SHROOM, isBoss
} from '../logic/constants.js';
import { BOSS_LABELS } from './boss-view.js';

/* ──────────────────────────────────────────
   조절용 수치: 파편의 수와 색의 첫 번호(logic/models.js의 SHARD_COLORS)
   ────────────────────────────────────────── */
const KILL_SHARDS = 9;
const HIT_SHARDS = 3;
const HURT_SHARDS = 8;
const CLEAR_SHARDS = 26;
const LEVEL_UP_SHARDS = 14;
const SLAM_SHARDS = 22;
const CRACK_SHARDS = 4;           // 거인이 내리친 자리마다. 여러 곳에서 한꺼번에 튄다
const BOSS_DOWN_SHARDS = 48;
const CHEST_SHARDS = 24;
const EVOLVE_SHARDS = 60;
const BURST_SHARDS = 16;          // 버섯이 터질 때. 여럿이 이어서 터진다
const BAT_COLOR = 12;
const RUIN_COLOR = 16;
const WIND_COLOR = 26;
const MOON_COLOR = 28;
const WINGS_COLOR = 29;
const ICE_COLOR = 30;
const THORN_COLOR = 32;
const HIT_COLOR = 3;              // 맞은 적의 종류마다 튀는 색. 없으면 슬라임의 색이다
const STONE_COLOR = SHARD_COLORS.indexOf(C.boulder);
const SHROOM_COLOR = SHARD_COLORS.indexOf(C.shroomCap);
const HIT_COLORS = { [BAT]: BAT_COLOR, [GOLEM]: RUIN_COLOR, [STONE]: STONE_COLOR, [SHROOM]: SHROOM_COLOR };
const SMITE_SHARDS = 3;           // 축복에 부딪힌 적마다. 한꺼번에 여럿이 부딪힌다
const FIRE_COLOR = SHARD_COLORS.indexOf(C.ember);
const BLESSING_COLOR = SHARD_COLORS.indexOf(C.paladinGold);
// 필살기를 쓰는 순간: [파편 수, 세기, 첫 색 번호, 색의 수, 튀는 높이, 머리 위 글자의 색]
const ULTIMATE_BURSTS = {
  [ROAR]: [26, 170, FIRE_COLOR, 2, 0.5, 'roar'],
  [SONG]: [20, 100, WIND_COLOR, 1, 1.4, 'wind'],
  [BLESSING]: [26, 90, BLESSING_COLOR, 1, 1.6, 'blessing']
};
// 펫마다 [첫 색 번호, 색의 수]
const PET_COLORS = {
  [FAIRY]: [SHARD_COLORS.indexOf(C.fairyWing), 2],
  [DRAGON]: [FIRE_COLOR, 2],
  [TURTLE]: [SHARD_COLORS.indexOf(C.turtleMoss), 2],
  [RABBIT]: [SHARD_COLORS.indexOf(C.rabbitFur), 2]
};
const PET_JOIN_SHARDS = 26;
const PET_GROW_SHARDS = 16;
// 펫이 행동한 자리의 파편 수. 요정과 거북은 잦으므로 조금만 튀고, 용은 불이 보이므로 튀지 않는다
const PET_ACT_SHARDS = { [FAIRY]: 2, [DRAGON]: 0, [TURTLE]: 2, [RABBIT]: 5 };
// 쓰러진 적의 종류마다 [파편 수, 첫 색 번호]. 색은 네 가지를 쓴다. 버섯은 터질 때 크게 튀므로 조금만 튄다
const KILL_BURSTS = { [BAT]: [KILL_SHARDS, BAT_COLOR], [STONE]: [16, STONE_COLOR], [SHROOM]: [4, SHROOM_COLOR] };

const NIGHT_NAMES = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

function nightName(night) {
  return `${NIGHT_NAMES[night - 1] || night} 번째 밤`;
}

export class EventPlayer {
  /**
   * onHurt는 주인공이 체력을 잃었을 때, onPetAct(x, y, 번호)는 펫이 행동했을 때 부른다.
   * sound(sound/game-sound.js)는 사건마다 효과음을 낸다. 없어도 된다
   */
  constructor({ world, shards, noticeView, popView, trialView, sound, onHurt, onPetAct }) {
    this.world = world;
    this.shards = shards;
    this.noticeView = noticeView;
    this.popView = popView;
    this.trialView = trialView;
    this.sound = sound;
    this.onHurt = onHurt;
    this.onPetAct = onPetAct;
    this.grown = [];              // 이번에 자란 펫의 번호. 알림을 하나로 묶는다
    this.handlers = this._createHandlers();
    this.isCourageExplained = false;
    this.startRun(0);
  }

  /** bestWave는 이 판을 시작할 때의 최고 웨이브 */
  startRun(bestWave) {
    this.bestWave = bestWave;
    this.isBestNoticed = false;
    this.isShopSeen = false;
  }

  /** 상점을 열었다. 그 화면에서 상인을 만났으므로, 떠날 때 다시 알리지 않는다 */
  noteShop() {
    this.isShopSeen = true;
  }

  play() {
    const { world } = this;
    for (let i = 0; i < world.eventCount; i++) {
      this._play(world.eventType[i], world.eventX[i], world.eventY[i], world.eventKind[i]);
    }
    world.clearEvents();
    this._announceGrowth();
  }

  _play(type, x, y, kind) {
    this.sound?.event(type, kind, x);
    const show = this.handlers[type];
    if (show) show(x, y, kind);
  }

  /** 사건마다 할 일. 화면에 따로 보여 주지 않는 것은 적지 않는다 */
  _createHandlers() {
    const { shards, noticeView, popView } = this;
    // [파편 수, 세기, 첫 색 번호, 색의 수, 튀는 높이]
    const burst = (...spec) => (x, y) => shards.burst(x, y, ...spec);
    const trial = (type) => () => this._announceTrial(type);
    return {
      [EVENT_KILL]: (x, y, kind) => this._showKill(x, y, kind),
      [EVENT_HIT]: (x, y, kind) => shards.burst(x, y, HIT_SHARDS, 45, HIT_COLORS[kind] ?? HIT_COLOR, 2),
      [EVENT_BATS_COME]: () => noticeView.push('그림자 박쥐 떼! 옆으로 피하세요'),
      [EVENT_STONE_COME]: () => noticeView.push('바위 골렘이 나타났어요!', '', '느리지만 아주 단단해요'),
      [EVENT_SHROOM_COME]: () => {
        noticeView.push('심술 버섯은 쓰러지면 터져요!', '', '괴물 속에서 터뜨리고 피하세요');
      },
      [EVENT_BURST]: burst(BURST_SHARDS, 120, SHROOM_COLOR, 6, 1.1),
      [EVENT_SLAM]: (x, y, kind) => {
        if (kind === GOLEM) shards.burst(x, y, CRACK_SHARDS, 55, RUIN_COLOR, 3, 0.9);
        else shards.burst(x, y, SLAM_SHARDS, 120, 6, 1, 0.5);
      },
      [EVENT_BOSS_COME]: (x, y, kind) => {
        const { name, tip } = BOSS_LABELS[kind];
        noticeView.push(`웨이브 ${this.world.waves.wave} · ${name} 등장!`, 'boss', tip);
      },
      [EVENT_BOSS_DOWN]: (x, y, kind) => {
        noticeView.push(`${BOSS_LABELS[kind].object} 물리쳤어요!`, 'good', '보물 상자를 주우세요');
      },
      [EVENT_CHEST]: (x, y, kind) => this._announceChest(x, y, kind),
      [EVENT_EVOLVE]: (x, y, kind) => this._announceEvolution(x, y, kind),
      [EVENT_WAVE]: () => this._announceWave(),
      [EVENT_LEVEL_UP]: () => this._announceLevelUp(),
      [EVENT_HURT]: (x, y) => {
        shards.burst(x, y, HURT_SHARDS, 60, 5, 1);
        this.onHurt();
      },
      [EVENT_WEAPON]: (x, y, kind) => {
        const { effect } = artOf(kind);
        if (effect) shards.burst(x, y, effect.amount, effect.power, effect.color, effect.colors, effect.lift);
      },
      [EVENT_SHIELD_HIT]: burst(4, 60, 11, 1),
      [EVENT_SHIELD_BREAK]: burst(16, 85, 11, 1),
      [EVENT_DUST]: burst(5, 42, 6, 1, 0.35),
      [EVENT_HEAL]: burst(7, 30, MOON_COLOR, 1, 1.5),
      [EVENT_FREEZE]: burst(16, 130, ICE_COLOR, 2, 0.6),
      [EVENT_THORN]: burst(3, 60, THORN_COLOR, 3, 0.6),
      [EVENT_DODGE]: (x, y) => {
        shards.burst(x, y, 12, 70, WINGS_COLOR, 1, 1.3);
        popView.show('회피!', 'dodge');
      },
      [EVENT_GRAZE]: (x, y) => {
        shards.burst(x, y, 20, 150, WIND_COLOR, 2, 0.6);
        popView.show('아슬아슬!', 'wind');
      },
      [EVENT_FRENZY]: (x, y) => {
        shards.burst(x, y, 18, 90, 9, 2, 1.2);
        popView.show('사냥의 기세!', 'hunter');
      },
      [EVENT_LAST]: (x, y) => {
        shards.burst(x, y, 18, 90, 23, 2, 1.2);
        popView.show('마지막 힘!', 'valor');
      },
      [EVENT_MERCHANT]: () => this._announceMerchant(),
      [EVENT_ULTIMATE]: (x, y, kind) => {
        const [amount, power, color, count, lift, tone] = ULTIMATE_BURSTS[kind];
        shards.burst(x, y, amount, power, color, count, lift);
        popView.show(`${ULTIMATE_OF[kind].name}!`, tone);
      },
      [EVENT_PET]: (x, y, kind) => {
        shards.burst(x, y, PET_JOIN_SHARDS, 80, ...PET_COLORS[kind], 1.5);
        noticeView.push(`새 친구, ${PET_OF[kind].name}!`, 'good', `레벨 ${GROW_LEVELS[1]}마다 저절로 자라요`);
      },
      [EVENT_PET_GROW]: (x, y, kind) => {
        shards.burst(x, y, PET_GROW_SHARDS, 70, ...PET_COLORS[kind], 1.4);
        if (!this.grown.includes(kind)) this.grown.push(kind);
      },
      [EVENT_PET_ACT]: (x, y, kind) => {
        shards.burst(x, y, PET_ACT_SHARDS[kind], 45, ...PET_COLORS[kind], 0.9);
        this.onPetAct(x, y, kind);
      },
      [EVENT_SMITE]: burst(SMITE_SHARDS, 80, BLESSING_COLOR, 1, 0.8),
      [EVENT_TRIAL_APPEAR]: () => this._explainCourage(),
      [EVENT_TRIAL_START]: trial(EVENT_TRIAL_START),
      [EVENT_TRIAL_CLEAR]: trial(EVENT_TRIAL_CLEAR),
      [EVENT_TRIAL_FAIL]: trial(EVENT_TRIAL_FAIL),
      [EVENT_TRIAL_EXPIRE]: trial(EVENT_TRIAL_EXPIRE)
    };
  }

  /** 두 마리가 함께 자라도, 한꺼번에 두 단계를 자라도 한 번만 알린다 */
  _announceGrowth() {
    const { grown } = this;
    if (!grown.length) return;
    const { stage } = this.world.pets;
    const names = grown.map((id) => PET_OF[id].name).join(', ');
    const step = stage === PET_STAGES ? '다 자랐어요' : `${stage}단계가 됐어요`;
    this.noticeView.push('펫이 쑥쑥 자랐어요!', 'good', `${names} · ${step}`);
    grown.length = 0;
  }

  /** 시련이 처음 나타났을 때 한 번만, 용기를 어디에 쓰는지 알린다. 게임을 닫았다 열면 다시 알린다 */
  _explainCourage() {
    if (this.isCourageExplained) return;
    this.isCourageExplained = true;
    this.noticeView.push('시련을 버티면 용기를 얻어요', '', '밤을 넘기면 용기의 나무에서 능력을 찍어요');
  }

  /** 상인이 떠났다. 살 수 있는 것이 없어 상점을 열지 않은 밤에만 알린다 */
  _announceMerchant() {
    const isSeen = this.isShopSeen;
    this.isShopSeen = false;
    if (isSeen) return;
    this.sound?.cue('merchant');
    const { isFull } = this.world.ultimates;
    const sub = isFull ? '필살기 두 칸이 가득 찼어요' : '별가루를 모으면 필살기를 살 수 있어요';
    this.noticeView.push(`별 상인이 용기 ${GIFT_COURAGE}을 주고 갔어요`, 'good', sub);
  }

  /** 대왕은 푸른 물방울로, 거인은 이끼 낀 돌조각으로 부서진다. 다른 괴물도 저마다의 색으로 흩어진다 */
  _showKill(x, y, kind) {
    const { shards } = this;
    if (isBoss(kind)) {
      shards.burst(x, y, BOSS_DOWN_SHARDS, 130, kind === GOLEM ? RUIN_COLOR : 0, 4, 1.6);
      shards.burst(x, y, CHEST_SHARDS, 90, 7, 2, 1.6);
    } else {
      const [amount, color] = KILL_BURSTS[kind] ?? [KILL_SHARDS, 0];
      shards.burst(x, y, amount, 70, color, 4);
    }
  }

  /** 새 웨이브, 넘긴 밤, 최고 웨이브를 한 번에 알려 알림이 줄줄이 밀리지 않게 한다 */
  _announceWave() {
    const { world, noticeView } = this;
    const { wave, night } = world.waves;
    const isBest = this.bestWave > 1 && wave > this.bestWave && !this.isBestNoticed;
    if (isBest) this.isBestNoticed = true;
    const text = isBest ? `최고 기록! 웨이브 ${wave}` : `웨이브 ${wave}`;
    const isNewNight = wave % WAVES_PER_NIGHT === 1;
    this.sound?.cue(isNewNight ? 'night' : 'wave');
    if (isBest) this.sound?.cue('record', { delay: isNewNight ? 1.2 : 0.4 });
    if (isNewNight) noticeView.push(`${nightName(night - 1)}을 넘겼어요!`, 'night', text);
    else if (isBest) noticeView.push(text, 'good');
    else if (!world.bosses.isTonight) noticeView.push(text); // 보스가 나왔으면 보스 알림에 함께 적는다
  }

  _announceChest(x, y, id) {
    this.shards.burst(x, y, CHEST_SHARDS, 90, 7, 2, 1.4);
    if (id === CHEST_HEAL) this.noticeView.push('모든 무기가 최대! 체력을 회복했어요', 'good');
    else this.noticeView.push(`${GEAR[id].name} ${this.world.growth.levels[id]}레벨!`, 'good', '보물 상자');
  }

  _announceEvolution(x, y, id) {
    const [color, count] = artOf(id).evolveShards;
    this.shards.burst(x, y, EVOLVE_SHARDS, 170, color, count, 1.6);
    this.noticeView.push(`${EVOLUTIONS[id].name}!`, 'night', `${GEAR[id].name} 진화`);
  }

  /** 카드가 바로 열리지 않을 때는 레벨이 올랐다는 것부터 알린다 */
  _announceLevelUp() {
    const { world } = this;
    this.shards.burst(world.x, world.y, LEVEL_UP_SHARDS, 80, 7, 2);
    if (world.isCardReady) return;
    this.noticeView.push(`레벨 ${world.growth.level}! 카드는 잠시 뒤에 골라요`, 'good');
  }

  /** 원이 나타난 것은 글자표가 보여 주므로 따로 알리지 않는다 */
  _announceTrial(type) {
    const { world, trialView } = this;
    if (type === EVENT_TRIAL_START) {
      trialView.toast('시련 시작! 원 안에서 버티세요');
    } else if (type === EVENT_TRIAL_CLEAR) {
      trialView.toast(`시련 성공! 용기 +${world.trials.lastReward}`, 'good');
      this.shards.burst(world.x, world.y, CLEAR_SHARDS, 95, 7, 2);
    } else if (type === EVENT_TRIAL_FAIL) {
      trialView.toast('시련 실패', 'bad');
    } else if (type === EVENT_TRIAL_EXPIRE) {
      trialView.toast('시련의 원이 사라졌어요');
    }
  }
}
