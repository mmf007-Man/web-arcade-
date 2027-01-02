/**
 * 도트 서바이벌 - 그림을 언제 굽는지 정하는 곳
 *
 * 그림은 여러 장으로 나뉜다. 처음 화면에 필요한 것(FIRST_PAGES)만 시작할 때 굽고, 나머지는 게임이 도는 동안과
 * 카드를 고르는 동안 bake()로 조금씩 미리 구워 둔다. 그래서 무기가 늘어도 시작하는 시간은 늘지 않는다.
 * 아직 다 굽지 않은 것이 필요해지면 get()이 그 자리에서 마저 굽는다.
 * 가장 많이 그리는 주인공, 슬라임, 장식, 별 조각은 한 장(core)에 모아 그리는 동안 이미지를 바꿔 끼우는 일을 줄인다.
 * 굽는 방법은 sprite-bake.js, 무기의 그림은 utils/weapons/, 방어의 그림은 defense-art.js,
 * 바위 골렘과 심술 버섯의 그림은 monster-painter.js, 필살기의 그림은 ultimate-art.js, 펫의 그림은 pet-art.js가 맡는다.
 */

import {
  COLORS, SHARD_COLORS, HERO_FRAMES, SLIME_FRAMES,
  buildHero, buildSlime, buildTree, buildRock, buildGrass
} from '../logic/models.js';
import { BAT_FRAMES, buildBat } from '../logic/bat-model.js';
import { KING_FRAMES, buildKing, buildChest } from '../logic/boss-model.js';
import { GOLEM_FRAMES, GOLEM_SIZE, buildGolem } from '../logic/golem-model.js';
import { STAR_SIZES, buildStar, buildBigStar } from '../logic/star-models.js';
import { TAU, BAT_RADIUS, STONE_RADIUS, BOSS_RADIUS } from '../logic/constants.js';
import { DAGGER } from '../logic/ids.js';
import { SLAM_RADIUS } from '../logic/king.js';
import { CHEST_RADIUS } from '../logic/chests.js';
import { TRIAL_RADIUS, TRIAL_KINDS } from '../logic/trials.js';
import { TRIAL_ICONS, TRIAL_COLORS } from './icons.js';
import { TILT, OUTLINE, bakePage, toCanvas } from './sprite-bake.js';
import { composeFloor } from './floor-sprites.js';
import { groundBox, drawEllipse, drawSlam, shadowGroup } from './ground-sprites.js';
import { WEAPON_ARTS, artOf } from './weapons/index.js';
import { DEFENSE_PAGES } from './defense-art.js';
import { MONSTER_PAGES } from './monster-painter.js';
import { COURAGE_PAGES } from './courage-art.js';
import { ULTIMATE_PAGES } from './ultimate-art.js';
import { PET_PAGES } from './pet-art.js';

/* ──────────────────────────────────────────
   조절용 수치
   ────────────────────────────────────────── */
export const HERO_DIRS = 32;
export const SLIME_DIRS = 16;
export const BAT_DIRS = 16;
export const BOSS_DIRS = 16;
export const CHEST_DIRS = 16;
export const DECOR_TURNS = 4;     // 같은 장식도 돌려 놓아 달라 보이게 한다
export const STAR_DIRS = 12;

// 시련의 원
const RING_WIDTH = 3;
const RING_ICON_SCALE = 3.4;      // 바닥에 눕힌 그림의 도트 한 칸 크기
const RING_LIT = [255, 246, 200]; // 차오른 테두리

/**
 * 시련의 원. 바깥 테두리의 끝이 판정 반지름과 같다.
 * 어려운 시련은 안쪽에 점선 테두리가 하나 더 있고, 바닥에는 시련의 그림이 눕혀져 있다.
 */
function drawRing(atlas, group, index, kind, isLit) {
  const rgb = TRIAL_COLORS[kind];
  const icon = TRIAL_ICONS[kind];
  const { isHard } = TRIAL_KINDS[kind];
  for (let y = 0; y < group.h; y++) {
    for (let x = 0; x < group.w; x++) {
      const dx = x - group.ax;
      const dy = (y + 0.5 - group.ay) / TILT;
      const d = Math.hypot(dx, dy);
      if (d > TRIAL_RADIUS) continue;
      const inset = TRIAL_RADIUS - d;
      let color = rgb;
      let alpha = 0;
      if (inset < RING_WIDTH) {
        color = isLit ? RING_LIT : rgb;
        alpha = isLit ? 255 : 170;
      } else if (inset < RING_WIDTH + 1.7) {
        color = OUTLINE;
        alpha = isLit ? 0 : 110;
      } else if (!isLit) {
        const isDash = Math.floor(((Math.atan2(dy, dx) + Math.PI) / TAU) * 36) % 2 === 0;
        const col = Math.floor(dx / RING_ICON_SCALE + 6);
        const row = Math.floor(dy / RING_ICON_SCALE + 6);
        const isIcon = row >= 0 && row < icon.length && icon[row][col] === '#';
        if (isHard && isDash && inset > 7 && inset < 9.6) alpha = 190;
        else if (isIcon) alpha = 96;
        else alpha = (x + y) % 2 ? 54 : 30;
      }
      if (!alpha) continue;
      const at = ((group.sy[index] + y) * atlas.width + group.sx[index] + x) * 4;
      atlas.data[at] = color[0];
      atlas.data[at + 1] = color[1];
      atlas.data[at + 2] = color[2];
      atlas.data[at + 3] = alpha;
    }
  }
}

/** 시작하자마자 보이고 가장 많이 그리는 것. 그림 번호는 (번쩍임 × 장면 수 + 장면) × 방향 수 + 방향 */
function defineCore(page) {
  const decor = (count, build) => page.turning(count, build, DECOR_TURNS);
  return {
    hero: page.turning(HERO_FRAMES, buildHero, HERO_DIRS, true),
    slime: page.turning(SLIME_FRAMES, buildSlime, SLIME_DIRS, true),
    tree: decor(2, (i) => buildTree(i === 1)),
    rock: decor(2, buildRock),
    grass: decor(4, buildGrass),
    star: page.turning(STAR_SIZES, buildStar, STAR_DIRS),
    shadow: shadowGroup(page, [
      [7, 4.4], [8, 5], [14, 8.5], [11, 7], [BAT_RADIUS, BAT_RADIUS * TILT], [3, 2], [CHEST_RADIUS, CHEST_RADIUS * TILT],
      [STONE_RADIUS + 1.4, 7]
    ]),
    glow: page.painted({ w: 20, h: 20, ax: 10, ay: 10 }, 1, (atlas, group) => {
      [[9.5, 26], [7.5, 48], [5.5, 80]].forEach(([r, a]) => drawEllipse(atlas, group, 0, r, r, [255, 214, 92], a));
    }),
    shard: page.painted({ w: 2, h: 2, ax: 1, ay: 1 }, SHARD_COLORS.length, (atlas, group, i) => {
      drawEllipse(atlas, group, i, 9, 9, COLORS[SHARD_COLORS[i]], 255);
    })
  };
}

/** 시련의 원. 그림 번호는 종류 × 2 + (차오른 테두리면 1) */
function defineRing(page) {
  const half = Math.ceil(TRIAL_RADIUS * TILT) + 1;
  const box = { w: TRIAL_RADIUS * 2 + 3, h: half * 2, ax: TRIAL_RADIUS + 1, ay: half };
  return page.painted(box, TRIAL_KINDS.length * 2, (atlas, group, i) => {
    drawRing(atlas, group, i, Math.floor(i / 2), i % 2 === 1);
  });
}

/** 보스 둘이 함께 쓰는 것 */
const defineBossGround = (page) => ({
  shadow: shadowGroup(page, [[BOSS_RADIUS + 1, (BOSS_RADIUS + 1) * TILT]], groundBox(BOSS_RADIUS + 1)),
  slam: page.painted(groundBox(SLAM_RADIUS), 3, (atlas, group, layer) => drawSlam(atlas, group, layer, SLAM_RADIUS)),
  chest: page.turning(1, buildChest, CHEST_DIRS)
});

const pagesOf = (list, key) => Object.assign({}, ...list.map((art) => art[key]));

// 굽는 차례대로 적는다. 먼저 쓰이는 것이 앞에 온다
const PAGES = {
  core: defineCore,
  ...artOf(DAGGER).pages,         // 시작 무기
  ring: defineRing,
  ...pagesOf(WEAPON_ARTS, 'pages'),
  ...Object.assign({}, ...Object.values(DEFENSE_PAGES)),
  ...Object.assign({}, ...Object.values(PET_PAGES)),
  ...COURAGE_PAGES,
  ...Object.assign({}, ...Object.values(ULTIMATE_PAGES)),
  bigStar: (page) => page.turning(1, buildBigStar, STAR_DIRS),
  bat: (page) => page.turning(BAT_FRAMES, buildBat, BAT_DIRS, true),
  bossGround: defineBossGround,
  king: (page) => page.turning(KING_FRAMES, buildKing, BOSS_DIRS, true),
  ...MONSTER_PAGES,
  golem: (page) => page.turning(GOLEM_FRAMES, buildGolem, BOSS_DIRS, true, GOLEM_SIZE),
  ...pagesOf(WEAPON_ARTS, 'evolvedPages')
};
/** 공격, 방어, 필살기, 펫을 그리는 데 필요한 장의 이름. isEvolved면 진화한 것 */
function pageNames(id, isEvolved) {
  const art = artOf(id);
  if (art) return Object.keys((isEvolved ? art.evolvedPages : art.pages) ?? {});
  return Object.keys(DEFENSE_PAGES[id] ?? ULTIMATE_PAGES[id] ?? PET_PAGES[id] ?? {});
}

const FIRST_PAGES = ['core', ...Object.keys(artOf(DAGGER).pages)];

export class SpriteSheet {
  constructor() {
    this.done = new Map();        // 다 구운 장. 이름으로 묶음을 찾는다
    this.jobs = new Map();        // 굽고 있거나 구울 장
    this.canvases = new Set();
    Object.entries(PAGES).forEach(([name, define]) => this.jobs.set(name, bakePage(define)));
    this.floor = toCanvas(composeFloor());
    this.canvases.add(this.floor);
    FIRST_PAGES.forEach((name) => this.get(name));
    this.core = this.get('core');
  }

  /** 이름이 name인 장의 묶음들. 아직 다 굽지 않았으면 지금 마저 굽는다 */
  get(name) {
    const groups = this.done.get(name);
    if (groups) return groups;
    while (!this._advance(name));
    return this.done.get(name);
  }

  /** 한 조각만 굽는다. 그 장이 끝났으면 true */
  _advance(name) {
    const { done, value } = this.jobs.get(name).next();
    if (!done) return false;
    this.jobs.delete(name);
    this.done.set(name, value.groups);
    this.canvases.add(value.image);
    return true;
  }

  /** 번호가 ids인 것의 그림을 가장 먼저 굽게 한다. 이미 구운 것은 넘어간다 */
  prefer(ids, isEvolved = false) {
    const first = ids.flatMap((id) => pageNames(id, isEvolved)).filter((name) => this.jobs.has(name));
    if (!first.length) return;
    const rest = [...this.jobs.keys()].filter((name) => !first.includes(name));
    this.jobs = new Map([...first, ...rest].map((name) => [name, this.jobs.get(name)]));
  }

  /** 번호가 id인 것을 그릴 준비를 지금 마친다. 카드를 고른 순간처럼 멈춰 있을 때 부르면 다시 움직일 때 끊기지 않는다 */
  ready(id, isEvolved = false) {
    pageNames(id, isEvolved).forEach((name) => this.get(name));
  }

  /** 남은 그림을 ms밀리초 남짓 굽는다. 다 구웠으면 아무 일도 하지 않는다 */
  bake(ms) {
    if (!this.jobs.size) return;
    const end = performance.now() + ms;
    do this._advance(this.jobs.keys().next().value);
    while (this.jobs.size && performance.now() < end);
  }

  /** 캔버스가 쥐고 있던 메모리를 바로 돌려준다 */
  dispose() {
    this.jobs.clear();
    this.canvases.forEach((canvas) => {
      canvas.width = 0;
      canvas.height = 0;
    });
    this.canvases.clear();
  }
}
