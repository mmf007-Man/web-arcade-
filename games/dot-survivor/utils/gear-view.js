/**
 * 도트 서바이벌 - 무기, 방어, 별 조각 그리기
 *
 * 무기는 무기마다의 그림 파일(utils/weapons/)이, 방어는 defense-art.js가, 용기의 나무로 얻은 능력은 courage-art.js가,
 * 필살기는 ultimate-art.js가 그리고, 여기서는 가진 것만 차례로 부른다.
 * 바닥 효과는 drawGround()에서 물체보다 먼저 그린다. 나머지는 queueItems()로 앞뒤 순서에 끼워 넣고
 * drawItem()으로 그린다. 위치를 화면으로 옮기고 찍는 일은 renderer.js의 것을 그대로 쓴다.
 */

import { STAR_DIRS } from './sprites.js';
import { SHADOW_SMALL } from './ground-sprites.js';
import { WEAPON_ARTS } from './weapons/index.js';
import { DefensePainter } from './defense-art.js';
import { CouragePainter, MAX_COURAGE_ITEMS } from './courage-art.js';
import { UltimatePainter } from './ultimate-art.js';
import { TAU } from '../logic/constants.js';
import { MAX_STARS } from '../logic/stars.js';

/* ──────────────────────────────────────────
   조절용 수치 (높이는 도트)
   ────────────────────────────────────────── */
const STAR_SPIN = 9;              // 별 조각이 1초에 넘기는 장면 수
const STAR_BOB = 1.5;
const STAR_VALUES = [5, 25];      // 이 값부터 더 큰 조각으로 그린다

const COURAGE_BASE = MAX_STARS;   // 번호는 별 조각, 바람 칼날, 무기마다의 자리 차례로 이어진다
const WEAPON_BASE = COURAGE_BASE + MAX_COURAGE_ITEMS;
export const MAX_GEAR_ITEMS = WEAPON_ARTS.reduce((sum, { maxItems }) => sum + maxItems, WEAPON_BASE);

const lerp = (a, b, t) => a + (b - a) * t;

export class GearView {
  /** first는 줄에 걸 때 쓰는 첫 번호 */
  constructor(renderer, first) {
    this.renderer = renderer;
    this.first = first;
    this.defense = new DefensePainter(renderer);
    this.courage = new CouragePainter(renderer, first + COURAGE_BASE);
    this.ultimate = new UltimatePainter(renderer);
    this.owners = new Array(MAX_GEAR_ITEMS); // 번호마다 어느 무기의 것인지
    let base = WEAPON_BASE;
    this.weapons = WEAPON_ARTS.map(({ id, maxItems, Painter }) => {
      const entry = { id, base, painter: new Painter(renderer, first + base) };
      this.owners.fill(entry, base, base + maxItems);
      base += maxItems;
      return entry;
    });
  }

  /** 가진 무기마다 draw(그리는 것, 규칙, 지금 수치)를 부른다 */
  _eachWeapon({ weapons, growth }, draw) {
    this.weapons.forEach(({ id, painter }) => {
      const stats = growth.stats(id);
      if (stats) draw(painter, weapons.of(id), stats);
    });
  }

  drawGround(world) {
    this.defense.drawGround(world);
    this.courage.drawGround(world);
    this.ultimate.drawGround(world);
    this._eachWeapon(world, (painter, unit, stats) => painter.drawGround(world, unit, stats));
  }

  /** 그림자를 그리고 줄에 걸어 둔다 */
  queueItems(world, alpha) {
    const { renderer } = this;
    const { stars } = world;
    this.courage.queueItems(world);
    this._eachWeapon(world, (painter, unit, stats) => painter.queueItems(world, unit, stats, alpha));
    for (let i = 0; i < stars.count; i++) {
      const row = renderer.screenY(lerp(stars.py[i], stars.y[i], alpha));
      renderer.put(renderer.sheet.core.shadow, SHADOW_SMALL, renderer.screenX(lerp(stars.px[i], stars.x[i], alpha)), row);
      renderer.queue(this.first + i, row);
    }
  }

  drawItem(world, item, y, alpha) {
    if (item < COURAGE_BASE) {
      this._drawStar(world, item, y, alpha);
      return;
    }
    if (item < WEAPON_BASE) {
      this.courage.drawItem(world, item - COURAGE_BASE, y);
      return;
    }
    const { id, base, painter } = this.owners[item];
    painter.drawItem(world, world.weapons.of(id), world.growth.stats(id), item - base, y, alpha);
  }

  _drawStar(world, i, y, alpha) {
    const { renderer } = this;
    const { clock } = renderer;
    const { stars } = world;
    const value = stars.value[i];
    let size = 0;
    while (size < STAR_VALUES.length && value >= STAR_VALUES[size]) size++;
    const turn = Math.floor(clock * STAR_SPIN + stars.seed[i] * STAR_DIRS) % STAR_DIRS;
    const bob = Math.sin(clock * 4 + stars.seed[i] * TAU) * STAR_BOB + STAR_BOB;
    renderer.put(
      renderer.sheet.core.star, size * STAR_DIRS + turn,
      renderer.screenX(lerp(stars.px[i], stars.x[i], alpha)), y - Math.round(bob * renderer.k)
    );
  }
}
