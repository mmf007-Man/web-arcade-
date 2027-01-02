/**
 * 도트 서바이벌 - 게임의 소리: 설정, 소리 내는 곳(player.js), 낼 때를 아는 것(cues.js)을 묶는다
 */

import { loadSound, saveSound } from '../storage.js';
import { SoundPlayer } from './player.js';
import { eventCue, Watcher } from './cues.js';

const PAN_WIDTH = 0.6;            // 화면 끝에서 난 소리가 치우치는 정도

export { MODE_PLAY, MODE_CHOOSE, MODE_PAUSED, MODE_OVER } from './player.js';

export class GameSound {
  constructor(world) {
    this.world = world;
    this.settings = loadSound();
    this.player = new SoundPlayer(this.settings);
    this.watcher = new Watcher();
    this.cue = this.cue.bind(this);
  }

  /** 효과음 하나. 설정은 player.play()와 같다 */
  cue(name, options) {
    this.player.play(name, options);
  }

  /** 규칙의 사건 하나. x는 일어난 자리 */
  event(type, kind, x) {
    const name = eventCue(type, kind);
    if (!name) return;
    const { x: heroX, halfW } = this.world;
    const side = Math.max(-1, Math.min(1, (x - heroX) / halfW));
    this.player.play(name, { pan: side * PAN_WIDTH });
  }

  /** 게임을 한 걸음 진행한 프레임마다 부른다 */
  watch() {
    this.watcher.check(this.world, this.cue);
  }

  /** 매 프레임 부른다. 음악을 이어서 예약한다 */
  tick(mode) {
    this.player.setMode(mode);
    this.player.tick(this.world.bosses.count > 0 ? 'boss' : 'forest', this.world.waves.night);
  }

  setMode(mode) {
    this.player.setMode(mode);
  }

  bake(ms) {
    this.player.bake(ms);
  }

  wake() {
    this.player.wake();
  }

  setAway(isAway) {
    this.player.setAway(isAway);
  }

  restart() {
    this.watcher.reset();
    this.player.restart();
  }

  /** kind는 'effects'나 'music' */
  toggle(kind) {
    this._set({ ...this.settings, [kind]: !this.settings[kind] });
  }

  /** 하나라도 켜져 있으면 모두 끄고, 모두 꺼져 있으면 모두 켠다. 켰으면 true */
  toggleAll() {
    const isOn = !this.settings.effects && !this.settings.music;
    this._set({ effects: isOn, music: isOn });
    return isOn;
  }

  _set(settings) {
    this.settings = settings;
    saveSound(settings);
    this.player.setEffects(settings.effects);
    this.player.setMusic(settings.music);
  }

  dispose() {
    this.player.dispose();
  }
}
