/**
 * 도트 서바이벌 - 무기 그림 목록
 *
 * 규칙(logic/weapons/)의 무기마다 같은 이름의 그림 파일이 하나씩 있다. 그림 파일이 내보내는 것
 * {
 *   id,
 *   icon, palette,                    카드 그림. 글자마다 palette의 색으로 칠한다
 *   evolutionIcon, evolutionPalette,  진화한 그림. 진화가 있을 때만
 *   evolveShards,                     진화할 때 튀는 파편의 [첫 색 번호, 색의 수] (logic/models.js의 SHARD_COLORS)
 *   effect,                           EVENT_WEAPON이 났을 때 튀는 파편. 없어도 된다
 *   pages, evolvedPages,              굽는 그림. { 장의 이름: (page) => 묶음들 }. 이름은 다른 무기와 겹치지 않게 한다
 *   maxItems,                         한꺼번에 서 있을 수 있는 것의 수
 *   Painter                           그리는 법 (painter.js의 WeaponPainter를 물려받는다)
 * }
 * 모형에 새 색이 필요하면 logic/models.js의 COLOR_TABLE에 한 줄을 더한다.
 */

import { swordArt } from './sword.js';
import { axeArt } from './axe.js';
import { fireArt } from './fire.js';
import { daggerArt } from './dagger.js';
import { lanceArt } from './lance.js';
import { hammerArt } from './hammer.js';
import { orbArt } from './orb.js';
import { boomerangArt } from './boomerang.js';
import { meteorArt } from './meteor.js';
import { puffballArt } from './puffball.js';
import { gardenArt } from './garden.js';
import { seedArt } from './seed.js';

export const WEAPON_ARTS = [
  swordArt, axeArt, fireArt, daggerArt, lanceArt, hammerArt, orbArt, boomerangArt,
  meteorArt, puffballArt, gardenArt, seedArt
];

const ARTS_BY_ID = new Map(WEAPON_ARTS.map((art) => [art.id, art]));

export const artOf = (id) => ARTS_BY_ID.get(id);
