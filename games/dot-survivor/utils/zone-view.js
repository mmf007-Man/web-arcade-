/**
 * 도트 서바이벌 - 보스의 바닥 공격 예고 그리기
 *
 * 원은 늘 같은 크기라 시트에 구워 둔 그림을 쓴다. 띠와 고리는 방향과 크기가 매번 달라, 예고가 시작될 때 한 번만
 * 작은 캔버스에 도트로 찍어 두고 끝날 때까지 다시 쓴다. 판정과 같은 zone.depth()로 찍으므로 보이는 모양이 피해 범위다.
 */

import { TILT, toCanvas } from './sprites.js';
import { ATTACK_ZONE, ATTACK_FULL, ATTACK_COVER, attackSpot, groundBox } from './ground-sprites.js';
import { ZONE_CIRCLE, ZONE_BAND, ZONE_FLASH } from '../logic/zones.js';
import { TAU } from '../logic/constants.js';
import { MAX_BOSSES } from '../logic/bosses.js';

const LAYERS = [ATTACK_ZONE, ATTACK_FULL, ATTACK_COVER];
const BAND_STRIPE = 7;            // 띠를 가로지르는 줄무늬의 간격(도트)
const RING_STRIPES = 40;

/** 바닥 예고, 차오르는 쪽, 무리 위에 덮는 것을 위에서부터 차례로 담은 그림 한 장 */
export function composeZone(zone) {
  const box = groundBox(Math.ceil(zone.outer), TILT);
  const { w, h, ax, ay } = box;
  const data = new Uint8ClampedArray(w * h * LAYERS.length * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - ax;
      const dy = (y + 0.5 - ay) / TILT;
      const depth = zone.depth(dx, dy);
      if (depth < 0) continue;
      const stripe = zone.shape === ZONE_BAND
        ? Math.hypot(dx, dy) / BAND_STRIPE
        : ((Math.atan2(dy, dx) + Math.PI) / TAU) * RING_STRIPES;
      LAYERS.forEach((layer, n) => {
        const [rgb, alpha] = attackSpot(layer, depth, Math.floor(stripe) % 2 === 0, (x + y) % 2);
        const at = ((n * h + y) * w + x) * 4;
        data.set(rgb, at);
        data[at + 3] = alpha;
      });
    }
  }
  const group = { ...box, sx: LAYERS.map(() => 0), sy: LAYERS.map((_, n) => n * h) };
  return { width: w, height: h * LAYERS.length, data, group };
}

export class ZonePainter {
  constructor(renderer) {
    this.renderer = renderer;
    this.sheets = Array.from({ length: MAX_BOSSES }, () => ({ zone: null, serial: 0, image: null, group: null }));
  }

  /** s번 보스의 예고 그림. 원이면 시트의 것 */
  _sheetOf(s, zone) {
    if (zone.shape === ZONE_CIRCLE) return { image: this.renderer.sheet.image, group: this.renderer.sheet.slam };
    const sheet = this.sheets[s];
    if (sheet.zone !== zone || sheet.serial !== zone.serial) {
      const picture = composeZone(zone);
      this._free(sheet);
      Object.assign(sheet, { zone, serial: zone.serial, image: toCanvas(picture), group: picture.group });
    }
    return sheet;
  }

  _put({ image, group }, layer, zone) {
    const { renderer } = this;
    renderer.put(group, layer, renderer.screenX(zone.x), renderer.screenY(zone.y), image);
  }

  /** 물체보다 먼저 그린다. 가운데(고리는 안쪽)부터 차올라 가득 차는 순간 내리친다 */
  drawGround({ slots }) {
    const { renderer } = this;
    const { ctx, k } = renderer;
    slots.forEach(({ index, zone }, s) => {
      if (index < 0 || (!zone.isWarning && zone.flash <= 0)) return;
      const sheet = this._sheetOf(s, zone);
      if (!zone.isWarning) {
        ctx.globalAlpha = zone.flash / ZONE_FLASH;
        this._put(sheet, ATTACK_FULL, zone);
        ctx.globalAlpha = 1;
        return;
      }
      this._put(sheet, ATTACK_ZONE, zone);
      const reach = zone.reach * k;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(renderer.screenX(zone.x), renderer.screenY(zone.y), reach, reach * TILT, 0, 0, TAU);
      ctx.clip();
      this._put(sheet, ATTACK_FULL, zone);
      ctx.restore();
    });
  }

  /** 예고가 무리에 가려지지 않도록 물체를 모두 그린 뒤에 한 번 더 옅게 덮는다 */
  drawCovers({ slots }) {
    slots.forEach(({ index, zone }, s) => {
      if (index >= 0 && zone.isWarning) this._put(this._sheetOf(s, zone), ATTACK_COVER, zone);
    });
  }

  _free({ image }) {
    if (!image) return;
    image.width = 0;
    image.height = 0;
  }

  dispose() {
    this.sheets.forEach((sheet) => {
      this._free(sheet);
      sheet.image = null;
    });
  }
}
