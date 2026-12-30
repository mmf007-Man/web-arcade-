/**
 * 도트 서바이벌 - 카드에 그리는 무기, 방어, 보조 그림
 *
 * 순서는 logic/gear.js의 번호와 같고, 진화한 무기의 그림은 뒤에 따로 있다. 글자마다 색이 다르며 뜻은 PALETTES에 있다.
 */

import { iconSvg } from './icons.js';

const ICONS = [
  [ // 용사의 대검
    '.........aa.',
    '........aba.',
    '.......aba..',
    '......aba...',
    '.....aba....',
    '....aba.....',
    '.c.aba......',
    '.ccba.......',
    '..cc........',
    '.d.cc.......',
    'dd..........',
    'd...........'
  ],
  [ // 춤추는 도끼
    '..aa....aa..',
    '.abba..abba.',
    'abbbbccbbbba',
    'abbbbccbbbba',
    'abbbbccbbbba',
    '.abba.dabba.',
    '..aa.dd.aa..',
    '.....dd.....',
    '.....dd.....',
    '.....dd.....',
    '.....dd.....',
    '.....cc.....'
  ],
  [ // 불꽃 지팡이
    '.......b....',
    '......bb.b..',
    '.....bab.b..',
    '....baaabb..',
    '....baaaab..',
    '....bbaabb..',
    '.....bbbb...',
    '.....cdc....',
    '....dd......',
    '...dd.......',
    '..dd........',
    '.dd.........'
  ],
  [ // 바람 단검
    '...........a',
    '.........aba',
    '........aba.',
    '.bb....aba..',
    '...bb.aba...',
    '..c..aba....',
    '..ccaba.....',
    '...ccb..bb..',
    '...dcc....bb',
    '..dd.cc.....',
    '.dd.........',
    'dd..........'
  ],
  [ // 용의 심장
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
  [ // 바위 피부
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
  [ // 수정 보호막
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
  [ // 서리 결계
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
  [ // 바람의 손길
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
  [ // 시간의 모래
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
  [ // 별의 힘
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
  [ // 숲의 열매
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
  ]
];

const PALETTES = [
  { a: '#dce8ff', b: '#8fa8dc', c: '#ffcc48', d: '#9c6a44' },
  { a: '#f0f8ff', b: '#a9bce0', c: '#ffcc48', d: '#9c6a44' },
  { a: '#fff6c8', b: '#ff8a3c', c: '#ffcc48', d: '#9c6a44' },
  { a: '#f0fffa', b: '#8af0d0', c: '#ffcc48', d: '#9c6a44' },
  { a: '#ff5d74', b: '#ffcc48', c: '#ffd9de' },
  { a: '#b4bcd8', b: '#8088ac', c: '#5c6288' },
  { a: '#d8fbff', b: '#5cc8f0', c: '#ffffff' },
  { a: '#a8e4ff', b: '#ffffff' },
  { a: '#c8ffd8', b: '#6fdc9c' },
  { a: '#d8fbff', b: '#ffd05c', c: '#9c6a44' },
  { a: '#ffb83c', b: '#fff0a8' },
  { a: '#ff6b7e', b: '#ffd9de', c: '#7ccf6a', d: '#9c6a44' }
];

const EVOLUTION_ICONS = [
  [ // 거인의 대검
    '........aaaa',
    '.......aabba',
    '......aabeba',
    '.....aabebaa',
    '....aabebaa.',
    '...aabebaa..',
    'c.aabebaa...',
    'ccabebaa....',
    '.ccbbaa.....',
    '..ccca......',
    '.dd.cc......',
    'dd...cc.....'
  ],
  [ // 서리 톱날
    '....a..a....',
    '.a.aabbaa...',
    '..abbbbbba.a',
    '.abbccccbba.',
    'aabcaaaacba.',
    '.bbcaeeacbba',
    'abbcaeeacbb.',
    '.abcaaaacbaa',
    '.abbccccbba.',
    'a.abbbbbba..',
    '...aabbaa.a.',
    '....a..a....'
  ],
  [ // 불사조의 날개
    'b....aa....b',
    'bb..aeaa..bb',
    'bab..aa..bab',
    'baab.aa.baab',
    'baaabaabaaab',
    '.baaaaaaaab.',
    '.bcaaaaaacb.',
    '..bcaaaacb..',
    '...bcaacb...',
    '....caac....',
    '...cc..cc...',
    '..c..cc..c..'
  ],
  [ // 수정 폭풍
    '.....aa.....',
    '.c..abba..c.',
    '.cc.abba.cc.',
    '..ccabbacc..',
    '.aa.caac.aa.',
    'abbbaeeabbba',
    'abbbaeeabbba',
    '.aa.caac.aa.',
    '..ccabbacc..',
    '.cc.abba.cc.',
    '.c..abba..c.',
    '.....aa.....'
  ]
];

const EVOLUTION_PALETTES = [
  { a: '#f4efff', b: '#a893cc', c: '#ffcc48', d: '#9c6a44', e: '#ffb03c' },
  { a: '#eafbff', b: '#7cc4ff', c: '#4a86dc', e: '#5cecff' },
  { a: '#ff5d46', b: '#ff9a38', c: '#ffd868', e: '#ffffff' },
  { a: '#74e0ff', b: '#e4fbff', c: '#cea0ff', e: '#ffffff' }
];

export function evolutionIcon(id) {
  return iconSvg(EVOLUTION_ICONS[id], 'ds-pixel', EVOLUTION_PALETTES[id]);
}

export function gearIcon(id) {
  return iconSvg(ICONS[id], 'ds-pixel', PALETTES[id]);
}
