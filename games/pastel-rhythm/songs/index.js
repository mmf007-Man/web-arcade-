// 리듬게임 수록곡 목록 및 조회 유틸리티

import { arirangBreeze } from './arirang-breeze.js';
import { snowyCarol } from './snowy-carol.js';
import { canonBloom } from './canon-bloom.js';
import { forestFlute } from './forest-flute.js';
import { autumnViolin } from './autumn-violin.js';
import { sunnyBossa } from './sunny-bossa.js';
import { skyOdyssey } from './sky-odyssey.js';
import { pinkSpotlight } from './pink-spotlight.js';
import { pastelBreeze } from './pastel-breeze.js';
import { bambooWind } from './bamboo-wind.js';
import { velvetViolin } from './velvet-violin.js';
import { candyDisco } from './candy-disco.js';
import { retroArcade } from './retro-arcade.js';
import { neonMidnight } from './neon-midnight.js';
import { gypsyViolin } from './gypsy-violin.js';
import { neonDancefloor } from './neon-dancefloor.js';
import { starlightSymphony } from './starlight-symphony.js';
import { hyperEurobeat } from './hyper-eurobeat.js';
import { pastelOverdrive } from './pastel-overdrive.js';
import { celestialConcerto } from './celestial-concerto.js';

// 난이도 순(Lv.1 -> Lv.6)으로 전체 20곡 등록
export const SONGS = [
  // Lv.1
  arirangBreeze,
  snowyCarol,
  // Lv.2
  canonBloom,
  forestFlute,
  autumnViolin,
  sunnyBossa,
  skyOdyssey,
  pinkSpotlight,
  // Lv.3
  pastelBreeze,
  bambooWind,
  velvetViolin,
  candyDisco,
  retroArcade,
  // Lv.4
  neonMidnight,
  gypsyViolin,
  neonDancefloor,
  // Lv.5
  starlightSymphony,
  hyperEurobeat,
  // Lv.6
  pastelOverdrive,
  celestialConcerto,
];

export function getSongById(id) {
  return SONGS.find((song) => song.id === id) || SONGS[0];
}
