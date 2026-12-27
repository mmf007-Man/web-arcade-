// 리듬게임 수록곡 목록 및 조회 유틸리티

import { pastelBreeze } from './pastel-breeze.js';

export const SONGS = [pastelBreeze];

export function getSongById(id) {
  return SONGS.find((song) => song.id === id) || SONGS[0];
}
