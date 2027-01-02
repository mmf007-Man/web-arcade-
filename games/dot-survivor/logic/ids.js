/**
 * 도트 서바이벌 - 공격, 방어, 보조의 번호
 *
 * 종류마다 자리를 넉넉히 떼어 두어, 하나를 더해도 다른 것의 번호가 밀리지 않는다.
 *   0~19 공격 · 20~29 방어 · 30~39 보조 · 40~49 레벨이 없는 추가 카드 · 50~59 별 상인이 파는 필살기 · 60부터는 펫
 * 번호는 레벨 배열의 칸 번호이자, 사건의 종류 칸(Uint8)에 담기는 값이다.
 */

export const SWORD = 0;
export const AXE = 1;
export const FIRE = 2;
export const DAGGER = 3;
export const LANCE = 4;
export const HAMMER = 5;
export const ORB = 6;
export const BOOMERANG = 7;
export const METEOR = 8;
export const PUFFBALL = 9;
export const GARDEN = 10;
export const SEED = 11;

export const HEART = 20;
export const ROCK = 21;
export const SHIELD = 22;
export const FROST = 23;
export const MOON = 24;
export const WINGS = 25;
export const ICE = 26;
export const THORN = 27;

export const HASTE = 30;
export const SANDS = 31;
export const WHET = 32;
export const MAGNET = 33;

export const GEAR_COUNT = 40;     // 레벨이 있는 것의 번호는 이보다 작다

export const POWER = 40;
export const HEAL = 41;
export const DUST = 42;

export const ROAR = 50;           // 용의 포효
export const SONG = 51;           // 바람의 노래
export const BLESSING = 52;       // 별의 축복

export const FAIRY = 60;          // 꼬마 요정
export const DRAGON = 61;         // 아기 용
export const TURTLE = 62;         // 이끼 거북
export const RABBIT = 63;         // 달토끼

export const NO_WEAPON = 255;     // 무기가 아닌 것으로 때릴 때

// 용기의 나무의 가지
export const WIND = 0;
export const HUNTER = 1;
export const VALOR = 2;
