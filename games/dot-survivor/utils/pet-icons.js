/**
 * 도트 서바이벌 - 펫과 알의 그림 (카드와 가진 것 줄)
 *
 * 무기 그림(gear-icons.js)보다 큰 16칸이다. 표정이 보여야 어떤 친구인지 알아볼 수 있기 때문이다.
 * 좌우가 같은 그림은 왼쪽 절반만 적고 뒤집어 붙인다.
 */

import { FAIRY, DRAGON, TURTLE, RABBIT } from '../logic/ids.js';
import { iconSvg } from './icons.js';

const mirror = (rows) => rows.map((half) => half + [...half].reverse().join(''));

const ICONS = {
  [FAIRY]: {
    icon: mirror([
      '........',
      '.ww....y',
      'wvvw..yy',
      'wvvvwppp',
      'wvvwpppp',
      'wvvppppp',
      '.wvpppps',
      '.wwppsss',
      '..wpsess',
      '.wvpsess',
      'wvvwkssm',
      'wvvw.sss',
      '.ww.gggg',
      '...ggggg',
      '...ggggg',
      '....g.gg'
    ]),
    palette: {
      w: '#fffff0', v: '#a8f5dc', p: '#ff96bc', s: '#ffd6b2', e: '#32203c', k: '#ff9a94', m: '#d8706e', g: '#7edb92',
      y: '#ffd05c'
    }
  },
  [DRAGON]: {
    icon: mirror([
      '..h.....',
      '..hh...r',
      '...hh..r',
      '...hoooo',
      '..oolooo',
      '.ooloooo',
      'rooooooo',
      'rroeeooo',
      'rwoeeooo',
      'rwoeeoll',
      '.wwoolln',
      '.w.oolll',
      '..oooccc',
      '..oocccc',
      '..oocccc',
      '..ooo.cc'
    ]),
    palette: {
      h: '#ffdc6e', o: '#6cde7a', l: '#b4f49a', r: '#ee5842', w: '#ff964a', e: '#32203c', c: '#fff0b0', n: '#2c7452'
    }
  },
  [TURTLE]: { // 옆모습이라야 등딱지가 잘 보인다
    icon: [
      '................',
      '.....p..........',
      '....pyp..w......',
      '...mmpmmwyw.....',
      '..mmmmmmmwm.....',
      '.mmtmmttmmtm....',
      '.ttttsttttst.gg.',
      'ttttsttttsttgggg',
      'ttttsttttsttgweg',
      'tttsttttstttgeeg',
      'ccccccccccccgggg',
      '.cccccccccccggk.',
      'g.ggg....ggg....',
      '..ggg....ggg....',
      '................',
      '................'
    ],
    palette: {
      p: '#ffb2d6', y: '#ffd85a', w: '#fffaf0', m: '#84d65c', t: '#3ea088', s: '#246c6c', g: '#d6ec80', e: '#32203c',
      c: '#ffe8aa', k: '#ff9a94'
    }
  },
  [RABBIT]: {
    icon: [
      '..ff........ff..',
      '.ffif......fiff.',
      '.ffif......fiff.',
      '.ffiff....ffiff.',
      '..fiff....ffif..',
      '..ffffffffffff..',
      '.fffffffmmfffff.',
      '.ffffffmfffffff.',
      '.fffffffmmfffff.',
      '.fffeffffffefff.',
      '.fffeffffffefff.',
      '.fkkfffiifffkkf.',
      '..ffffffffffff..',
      '...ffffffffff...',
      '..ffffffffffff..',
      '..fff......fff..'
    ],
    palette: { f: '#fffaf4', i: '#ffa4c0', m: '#ffce4a', e: '#32203c', k: '#ffb4ae' }
  }
};

const EGG = mirror([
  '......cc',
  '....cccc',
  '...ccccc',
  '..cclccc',
  '..clcccg',
  '.cclccgg',
  '.cccccgg',
  '.gcccccc',
  'cggccccc',
  'cggccccc',
  'cgccccgg',
  '.cccccgg',
  '.dcccccg',
  '..dccccc',
  '...ddccc',
  '.....ddd'
]);
const EGG_COLORS = { c: '#fff0cc', l: '#ffffff', g: '#8fdc9a', d: '#e0b98a' };

export function petIcon(id) {
  const { icon, palette } = ICONS[id];
  return iconSvg(icon, 'ds-pixel', palette);
}

export function eggIcon() {
  return iconSvg(EGG, 'ds-pixel', EGG_COLORS);
}
