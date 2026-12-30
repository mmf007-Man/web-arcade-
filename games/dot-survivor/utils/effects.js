/**
 * 도트 서바이벌 - 파편 효과
 *
 * 처음에 정한 수만큼만 자리를 만들어 돌려 쓴다. 자리가 없으면 새 파편은 버린다. DOM을 쓰지 않는다.
 */

export const MAX_SHARDS = 220;
const GRAVITY = 260;
const BOUNCE = 0.4;

export class Shards {
  constructor() {
    this.count = 0;
    this.x = new Float32Array(MAX_SHARDS);
    this.y = new Float32Array(MAX_SHARDS);
    this.z = new Float32Array(MAX_SHARDS);
    this.vx = new Float32Array(MAX_SHARDS);
    this.vy = new Float32Array(MAX_SHARDS);
    this.vz = new Float32Array(MAX_SHARDS);
    this.life = new Float32Array(MAX_SHARDS);
    this.color = new Uint8Array(MAX_SHARDS);
    this.fields = [this.x, this.y, this.z, this.vx, this.vy, this.vz, this.life, this.color];
  }

  clear() {
    this.count = 0;
  }

  /** (x, y)에서 사방으로 튄다. 색은 colorFrom부터 colorCount가지 중에서 고르고, lift가 작으면 낮게 깔린다 */
  burst(x, y, amount, power, colorFrom, colorCount, lift = 1) {
    for (let n = 0; n < amount && this.count < MAX_SHARDS; n++) {
      const i = this.count++;
      const angle = Math.random() * Math.PI * 2;
      const speed = power * (0.35 + Math.random() * 0.65);
      this.x[i] = x + Math.cos(angle) * 3;
      this.y[i] = y + Math.sin(angle) * 3;
      this.z[i] = (3 + Math.random() * 6) * lift;
      this.vx[i] = Math.cos(angle) * speed;
      this.vy[i] = Math.sin(angle) * speed;
      this.vz[i] = (40 + Math.random() * 60) * lift;
      this.life[i] = 0.4 + Math.random() * 0.35;
      this.color[i] = colorFrom + Math.floor(Math.random() * colorCount);
    }
  }

  update(dt) {
    for (let i = this.count - 1; i >= 0; i--) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        const last = --this.count;
        for (let f = 0; f < this.fields.length; f++) this.fields[f][i] = this.fields[f][last];
        continue;
      }
      this.vz[i] -= GRAVITY * dt;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      this.z[i] += this.vz[i] * dt;
      if (this.z[i] < 0) {
        this.z[i] = 0;
        this.vz[i] *= -BOUNCE;
        this.vx[i] *= 0.6;
        this.vy[i] *= 0.6;
      }
    }
  }
}
