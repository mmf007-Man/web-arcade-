/**
 * 도트 서바이벌 - 날아가거나 바닥에 남는 것을 담는 배열 묶음 (순수 계산 전용)
 *
 * 처음에 만든 배열을 계속 재사용하고, 사라진 자리는 마지막 것으로 메운다. 지우면서 돌 때는 뒤에서부터 돈다.
 */

export class Pool {
  /** spec은 { 이름: 배열 종류 }. 이름 그대로 pool.이름[i]로 쓴다 */
  constructor(max, spec) {
    this.max = max;
    this.count = 0;
    this.fields = [];
    Object.entries(spec).forEach(([name, Type]) => { this[name] = this.extend(Type); });
  }

  /** 이름 없이 함께 옮겨지는 배열을 하나 더한다 */
  extend(Type) {
    const field = new Type(this.max);
    this.fields.push(field);
    return field;
  }

  get isFull() {
    return this.count >= this.max;
  }

  clear() {
    this.count = 0;
  }

  /** 새 자리의 번호. 넣기 전에 isFull을 살핀다. 값은 쓰는 쪽이 모두 채운다 */
  add() {
    return this.count++;
  }

  remove(i) {
    const last = --this.count;
    if (i === last) return;
    for (let f = 0; f < this.fields.length; f++) this.fields[f][i] = this.fields[f][last];
  }
}
