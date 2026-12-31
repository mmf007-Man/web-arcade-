/**
 * 도트 서바이벌 - 카드와 버튼에 그리는 그림
 *
 * 무기의 그림은 무기마다의 파일(utils/weapons/)에 있고, 여기에는 방어, 보조, 추가 카드, 필살기의 그림을 둔다.
 * 글자마다 색이 다르며 뜻은 palette에 있다.
 */

import {
  HEART, ROCK, SHIELD, FROST, MOON, WINGS, ICE, THORN, HASTE, SANDS, WHET, MAGNET, POWER, HEAL, DUST,
  ROAR, SONG, BLESSING
} from '../logic/ids.js';
import { artOf } from './weapons/index.js';
import { iconSvg } from './icons.js';

const ICONS = {
  [HEART]: { // 용의 심장
    icon: [
      '..b......b..',
      '.bb......bb.',
      '.baa....aab.',
      '.aaaa..aaaa.',
      'aacaaaaaaaaa',
      'aacaaaaaaaaa',
      'aaaaaaaaaaaa',
      '.aaaaaaaaaa.',
      '..aaaaaaaa..',
      '...aaaaaa...',
      '....aaaa....',
      '.....aa.....'
    ],
    palette: { a: '#ff5d74', b: '#ffcc48', c: '#ffd9de' }
  },
  [ROCK]: { // 바위 피부
    icon: [
      '............',
      '....aaaa....',
      '..aaaaabbb..',
      '.aaacaabbbb.',
      '.aaaacabbbb.',
      'aaaaaacbbbbb',
      'aaaaacabbbbb',
      'aaaacaaabbbb',
      'aaaaaaaabbbb',
      '.aaaaaaabbb.',
      '..aaaaabbb..',
      '............'
    ],
    palette: { a: '#b4bcd8', b: '#8088ac', c: '#5c6288' }
  },
  [SHIELD]: { // 수정 보호막
    icon: [
      '....aaaa....',
      '...abbbba...',
      '..abcbbbba..',
      '.abcbbbbbba.',
      '.abcbbbbbba.',
      '.abbbbbbbba.',
      '.abbbbbbbba.',
      '.abbbbbbcba.',
      '..abbbbcba..',
      '...abbbba...',
      '....abba....',
      '.....aa.....'
    ],
    palette: { a: '#d8fbff', b: '#5cc8f0', c: '#ffffff' }
  },
  [FROST]: { // 서리 결계
    icon: [
      '.....a......',
      '...a.a.a....',
      '....aaa.....',
      '.a...a...a..',
      '.aa..a..aa..',
      '...a.a.a....',
      'aaaaabaaaaa.',
      '...a.a.a....',
      '.aa..a..aa..',
      '.a...a...a..',
      '....aaa.....',
      '...a.a.a....'
    ],
    palette: { a: '#a8e4ff', b: '#ffffff' }
  },
  [MOON]: { // 달빛 치유
    icon: [
      '....aaaa....',
      '..aaaa......',
      '.aaaa....b..',
      '.aaa....bbb.',
      'aaaa.....b..',
      'aaaa........',
      'aaaa........',
      'aaaaa.......',
      '.aaaaa....a.',
      '.aaaaaaaaaa.',
      '..aaaaaaaa..',
      '....aaaa....'
    ],
    palette: { a: '#fff0a8', b: '#8ff0b0' }
  },
  [WINGS]: { // 요정의 날개
    icon: [
      '............',
      'aa........aa',
      'abba....abba',
      'abbba..abbba',
      'abbbbaabbbba',
      '.abbbccbbba.',
      '..aabccbaa..',
      '..abbccbba..',
      '.abba..abba.',
      '.aba....aba.',
      '..a......a..',
      '............'
    ],
    palette: { a: '#ff9ad8', b: '#ffe0f4', c: '#ffcc48' }
  },
  [ICE]: { // 얼음 꽃
    icon: [
      '....aaaa....',
      '....abba....',
      '.aa.abba.aa.',
      '.abbabbabba.',
      '.aabbccbbaa.',
      '..abccccba..',
      '..abccccba..',
      '.aabbccbbaa.',
      '.abbabbabba.',
      '.aa.abba.aa.',
      '....abba....',
      '....aaaa....'
    ],
    palette: { a: '#6fc4ff', b: '#e8fbff', c: '#ffe08a' }
  },
  [THORN]: { // 가시 덤불
    icon: [
      '..b.....b...',
      '...aaaaa..b.',
      '..aa...aaa..',
      '.ba..cc..a..',
      '.a..cddc.ab.',
      '.a..cddc.a..',
      'ba...cc..a..',
      '.a......aab.',
      '.aa....aa...',
      '..aaaaaa....',
      '.b..b...b...',
      '............'
    ],
    palette: { a: '#6cb85a', b: '#faecc4', c: '#ff6084', d: '#ffb0c0' }
  },
  [HASTE]: { // 바람의 손길
    icon: [
      '......aaa...',
      '.....a...a..',
      '.........a..',
      'bbbbbbbbb...',
      '............',
      'aaaaaaaaaa..',
      '..........a.',
      '.......a..a.',
      '........aa..',
      'bbbbbb......',
      '......b.....',
      '....bb......'
    ],
    palette: { a: '#c8ffd8', b: '#6fdc9c' }
  },
  [SANDS]: { // 시간의 모래
    icon: [
      '.cccccccccc.',
      '..a......a..',
      '..abbbbbba..',
      '..abbbbbba..',
      '...abbbba...',
      '....abba....',
      '....a.ba....',
      '...a..b.a...',
      '..a...b..a..',
      '..a.bbbb.a..',
      '..abbbbbba..',
      '.cccccccccc.'
    ],
    palette: { a: '#d8fbff', b: '#ffd05c', c: '#9c6a44' }
  },
  [WHET]: { // 날카로운 숫돌
    icon: [
      '.........aa.',
      '........aba.',
      '.......aba..',
      '..e...aba...',
      '.....aba.e..',
      '....aba.....',
      '..ddba......',
      '.dcccdd.....',
      'dccccccdd...',
      '.ddcccccccd.',
      '...ddcccccd.',
      '.....ddddd..'
    ],
    palette: { a: '#f0f8ff', b: '#a9bce0', c: '#9a86b8', d: '#6c5a8c', e: '#ffd05c' }
  },
  [MAGNET]: { // 별 자석
    icon: [
      '.bb......bb.',
      '.bb......bb.',
      '.aa..cc..aa.',
      '.aa.cccc.aa.',
      '.aa..cc..aa.',
      '.aa......aa.',
      '.aa......aa.',
      '.aaa....aaa.',
      '..aaaaaaaa..',
      '...aaaaaa...',
      '....aaaa....',
      '............'
    ],
    palette: { a: '#ff5d74', b: '#dce8ff', c: '#ffe08a' }
  },
  [POWER]: { // 별의 힘
    icon: [
      '.....aa.....',
      '.....aa.....',
      '....abba....',
      '....abba....',
      'aaaabbbbaaaa',
      '.aabbbbbbaa.',
      '..abbbbbba..',
      '...abbbba...',
      '..aabbbbaa..',
      '..aaa..aaa..',
      '.aa......aa.',
      '............'
    ],
    palette: { a: '#ffb83c', b: '#fff0a8' }
  },
  [HEAL]: { // 숲의 열매
    icon: [
      '......dd....',
      '.....d.cc...',
      '....d.cccc..',
      '...d...cc...',
      '..aaa.aaa...',
      '.aabaaaaaa..',
      '.abaaaaaaa..',
      '.aaaaaaaaa..',
      '.aaaaaaaaa..',
      '..aaaaaaa...',
      '...aaaaa....',
      '............'
    ],
    palette: { a: '#ff6b7e', b: '#ffd9de', c: '#7ccf6a', d: '#9c6a44' }
  },
  [DUST]: { // 별가루 주머니
    icon: [
      '..b..b......',
      '.....b...b..',
      '...bbbbb....',
      '.b..bbb..b..',
      '...ab.ba....',
      '...cccccc...',
      '....aaaa....',
      '...aaaaaa...',
      '..aaabbaaa..',
      '..aabbbbaa..',
      '..aaabbaaa..',
      '...aaaaaa...'
    ],
    palette: { a: '#a878f0', b: '#ffd6ff', c: '#ffcc48' }
  },
  [ROAR]: { // 용의 포효
    icon: [
      '.b........b.',
      '.bb......bb.',
      '..baaaaaab..',
      '.aaaaaaaaaa.',
      '.adcaaaacda.',
      '.addaaaadda.',
      'aaaaaaaaaaaa',
      'aeaaaaaaaaea',
      '.acffffffca.',
      '.affggggffa.',
      '..afggggfa..',
      '...aaaaaa...'
    ],
    palette: {
      a: '#54c878', b: '#ffcc48', c: '#ffffff', d: '#2a1a3e', e: '#2f9a68', f: '#e8602c', g: '#ffd05c'
    }
  },
  [SONG]: { // 바람의 노래
    icon: [
      '....aaaaaaa.',
      '....aaaaaaa.',
      '....a.....a.',
      '....a.....a.',
      '....a.....a.',
      '..aaa...aaa.',
      '.aaaa..aaaa.',
      '..aa....aa..',
      '............',
      'bbbbbbbbb...',
      '.........b..',
      '..bbbbb.b...'
    ],
    palette: { a: '#f4fff8', b: '#6fe8c0' }
  },
  [BLESSING]: { // 별의 축복
    icon: [
      '...cccccc...',
      '.cc..aa..cc.',
      '.c...aa...c.',
      'c...abba...c',
      'c.aabbbbaa.c',
      'c..abbbba..c',
      'c...abba...c',
      'c..abaaba..c',
      '.c.aa..aa.c.',
      '.cc......cc.',
      '...cccccc...',
      '............'
    ],
    palette: { a: '#ffcc48', b: '#fff6c8', c: '#ffe89a' }
  }
};

export function gearIcon(id) {
  const { icon, palette } = artOf(id) ?? ICONS[id];
  return iconSvg(icon, 'ds-pixel', palette);
}

export function evolutionIcon(id) {
  const { evolutionIcon: icon, evolutionPalette: palette } = artOf(id);
  return iconSvg(icon, 'ds-pixel', palette);
}
