/**
 * 도트 서바이벌 - 규칙에서 일어난 사건을 파편과 알림으로 보여 주기
 *
 * world에 쌓인 사건을 한 프레임에 한 번 꺼내 쓴다. 파편은 effects.js, 알림은 notice-view.js와 trial-view.js가 맡는다.
 */

import { WAVES_PER_NIGHT } from '../logic/waves.js';
import { CHEST_HEAL } from '../logic/chests.js';
import { GEAR } from '../logic/gear.js';
import { EVOLUTIONS } from '../logic/evolutions.js';
import {
  EVENT_HIT, EVENT_KILL, EVENT_HURT, EVENT_DUST, EVENT_BLAST, EVENT_SHIELD_HIT, EVENT_SHIELD_BREAK,
  EVENT_TRIAL_START, EVENT_TRIAL_CLEAR, EVENT_TRIAL_FAIL, EVENT_TRIAL_EXPIRE, EVENT_BATS_COME,
  EVENT_WAVE, EVENT_LEVEL_UP, EVENT_BOSS_COME, EVENT_BOSS_DOWN, EVENT_SLAM, EVENT_CHEST, EVENT_EVOLVE, EVENT_STORM,
  BAT, GOLEM, isBoss
} from '../logic/constants.js';
import { BOSS_LABELS } from './boss-view.js';

/* ──────────────────────────────────────────
   조절용 수치: 파편의 수와 색의 첫 번호(logic/models.js의 SHARD_COLORS)
   ────────────────────────────────────────── */
const KILL_SHARDS = 9;
const HIT_SHARDS = 3;
const HURT_SHARDS = 8;
const DUST_SHARDS = 5;
const CLEAR_SHARDS = 26;
const BLAST_SHARDS = 7;
const SHIELD_SHARDS = 4;
const SHIELD_BREAK_SHARDS = 16;
const LEVEL_UP_SHARDS = 14;
const SLAM_SHARDS = 22;
const CRACK_SHARDS = 4;           // 거인이 내리친 자리마다. 여러 곳에서 한꺼번에 튄다
const BOSS_DOWN_SHARDS = 48;
const CHEST_SHARDS = 24;
const EVOLVE_SHARDS = 60;
const STORM_SHARDS = 34;
const BAT_COLOR = 12;
const RUIN_COLOR = 16;
const CRYSTAL_COLOR = 20;
// 진화한 무기마다 [첫 번호, 색의 수]: 금빛, 얼음, 불꽃, 수정
const EVOLVE_COLORS = [[7, 2], [11, 1], [23, 3], [20, 3]];

const NIGHT_NAMES = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

function nightName(night) {
  return `${NIGHT_NAMES[night - 1] || night} 번째 밤`;
}

export class EventPlayer {
  /** onHurt는 주인공이 체력을 잃었을 때 부른다 */
  constructor({ world, shards, noticeView, trialView, onHurt }) {
    this.world = world;
    this.shards = shards;
    this.noticeView = noticeView;
    this.trialView = trialView;
    this.onHurt = onHurt;
    this.startRun(0);
  }

  /** bestWave는 이 판을 시작할 때의 최고 웨이브 */
  startRun(bestWave) {
    this.bestWave = bestWave;
    this.isBestNoticed = false;
  }

  play() {
    const { world } = this;
    for (let i = 0; i < world.eventCount; i++) {
      this._play(world.eventType[i], world.eventX[i], world.eventY[i], world.eventKind[i]);
    }
    world.clearEvents();
  }

  _play(type, x, y, kind) {
    const { shards, noticeView } = this;
    if (type === EVENT_KILL) {
      this._showKill(x, y, kind);
    } else if (type === EVENT_HIT) {
      let color = 3;
      if (kind === BAT) color = BAT_COLOR;
      else if (kind === GOLEM) color = RUIN_COLOR;
      shards.burst(x, y, HIT_SHARDS, 45, color, 2);
    } else if (type === EVENT_BATS_COME) {
      noticeView.push('그림자 박쥐 떼! 옆으로 피하세요');
    } else if (type === EVENT_SLAM) {
      if (kind === GOLEM) shards.burst(x, y, CRACK_SHARDS, 55, RUIN_COLOR, 3, 0.9);
      else shards.burst(x, y, SLAM_SHARDS, 120, 6, 1, 0.5);
    } else if (type === EVENT_BOSS_COME) {
      const { name, tip } = BOSS_LABELS[kind];
      noticeView.push(`웨이브 ${this.world.waves.wave} · ${name} 등장!`, 'boss', tip);
    } else if (type === EVENT_BOSS_DOWN) {
      noticeView.push(`${BOSS_LABELS[kind].object} 물리쳤어요!`, 'good', '보물 상자를 주우세요');
    } else if (type === EVENT_CHEST) {
      this._announceChest(x, y, kind);
    } else if (type === EVENT_EVOLVE) {
      this._announceEvolution(x, y, kind);
    } else if (type === EVENT_STORM) {
      shards.burst(x, y, STORM_SHARDS, 190, CRYSTAL_COLOR, 3, 0.8);
    } else if (type === EVENT_WAVE) {
      this._announceWave();
    } else if (type === EVENT_LEVEL_UP) {
      this._announceLevelUp();
    } else if (type === EVENT_HURT) {
      shards.burst(x, y, HURT_SHARDS, 60, 5, 1);
      this.onHurt();
    } else if (type === EVENT_BLAST) {
      shards.burst(x, y, BLAST_SHARDS, 80, 9, 2);
    } else if (type === EVENT_SHIELD_HIT) {
      shards.burst(x, y, SHIELD_SHARDS, 60, 11, 1);
    } else if (type === EVENT_SHIELD_BREAK) {
      shards.burst(x, y, SHIELD_BREAK_SHARDS, 85, 11, 1);
    } else if (type === EVENT_DUST) {
      shards.burst(x, y, DUST_SHARDS, 42, 6, 1, 0.35);
    } else if (type >= EVENT_TRIAL_START) {
      this._announceTrial(type);
    }
  }

  /** 대왕은 푸른 물방울로, 거인은 이끼 낀 돌조각으로 부서진다 */
  _showKill(x, y, kind) {
    const { shards } = this;
    if (isBoss(kind)) {
      shards.burst(x, y, BOSS_DOWN_SHARDS, 130, kind === GOLEM ? RUIN_COLOR : 0, 4, 1.6);
      shards.burst(x, y, CHEST_SHARDS, 90, 7, 2, 1.6);
    } else {
      shards.burst(x, y, KILL_SHARDS, 70, kind === BAT ? BAT_COLOR : 0, 4);
    }
  }

  /** 새 웨이브, 넘긴 밤, 최고 웨이브를 한 번에 알려 알림이 줄줄이 밀리지 않게 한다 */
  _announceWave() {
    const { world, noticeView } = this;
    const { wave, night } = world.waves;
    const isBest = this.bestWave > 1 && wave > this.bestWave && !this.isBestNoticed;
    if (isBest) this.isBestNoticed = true;
    const text = isBest ? `최고 기록! 웨이브 ${wave}` : `웨이브 ${wave}`;
    if (wave % WAVES_PER_NIGHT === 1) noticeView.push(`${nightName(night - 1)}을 넘겼어요!`, 'night', text);
    else if (isBest) noticeView.push(text, 'good');
    else if (!world.bosses.isTonight) noticeView.push(text); // 보스가 나왔으면 보스 알림에 함께 적는다
  }

  _announceChest(x, y, id) {
    this.shards.burst(x, y, CHEST_SHARDS, 90, 7, 2, 1.4);
    if (id === CHEST_HEAL) this.noticeView.push('모든 무기가 최대! 체력을 회복했어요', 'good');
    else this.noticeView.push(`${GEAR[id].name} ${this.world.growth.levels[id]}레벨!`, 'good', '보물 상자');
  }

  _announceEvolution(x, y, id) {
    const [color, count] = EVOLVE_COLORS[id];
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
