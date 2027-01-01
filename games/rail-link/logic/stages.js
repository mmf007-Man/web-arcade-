/**
 * 🚩 rail-link/logic/stages.js
 *
 * 고정 스테이지 50개 (5장 × 10). 지도 글자의 뜻은 board.js 위쪽 설명을 본다.
 *   map       처음 판
 *   start/goal  출발역·도착역이 열린 방향 (N 위, E 오른쪽, S 아래, W 왼쪽)
 *   tunnels   터널 번호별 입구 방향. 지도를 왼쪽 위부터 읽는 순서대로 적는다
 *   solution  힌트에 쓰는 정답. 이 답이 아니어도 규칙만 지키면 성공이다
 *   tray      보관함 조각 개수 (남는 것은 가짜 조각)
 *   time      별을 받는 목표 시간(초)
 */

export const CHAPTERS = [
  { id: 'meadow', name: '초원', title: '1장 초원', difficulty: '입문' },
  { id: 'mountain', name: '산악', title: '2장 산악', difficulty: '보통' },
  { id: 'snow', name: '설원', title: '3장 터널과 설원', difficulty: '어려움' },
  { id: 'desert', name: '사막', title: '4장 사막 협곡', difficulty: '고급' },
  { id: 'city', name: '도시', title: '5장 별밤 도시', difficulty: '마스터' }
];

export const STAGES_PER_CHAPTER = 10;

export const STAGES = [
  { // 1
    name: '첫 기적 소리',
    map: [
      'TTTTT',
      'TTTTT',
      'S...G',
      'TWWTT',
      'TTTTT'
    ],
    start: 'E',
    goal: 'W',
    solution: [
      'TTTTT',
      'TTTTT',
      'S───G',
      'TWWTT',
      'TTTTT'
    ],
    tray: { h: 3, v: 1 },
    time: 20
  },
  { // 2
    name: '언덕 아래로',
    tip: '기차가 꺾이는 곳에는 곡선 선로가 필요해요',
    map: [
      'S─..T',
      'TTT.T',
      'TWT.T',
      'TWT│T',
      'TTTGT'
    ],
    start: 'E',
    goal: 'N',
    solution: [
      'S──┐T',
      'TTT│T',
      'TWT│T',
      'TWT│T',
      'TTTGT'
    ],
    tray: { h: 1, v: 2, es: 1, sw: 1 },
    time: 30
  },
  { // 3
    name: '구불구불 시골길',
    tip: '곡선은 네 방향! 열린 쪽을 잘 맞춰 보세요',
    map: [
      'GTTTT',
      '..─┐T',
      'TWW.T',
      'TT..T',
      'TTSTT'
    ],
    start: 'N',
    goal: 'S',
    solution: [
      'GTTTT',
      '└──┐T',
      'TWW│T',
      'TT┌┘T',
      'TTSTT'
    ],
    tray: { h: 1, v: 1, ne: 1, es: 1, nw: 1 },
    time: 40
  },
  { // 4
    name: '호숫가 간이역',
    tip: '보관함에는 쓰지 않는 조각이 섞여 있을 수 있어요',
    map: [
      'TT.─S',
      'TW│TT',
      '...WT',
      '..WTW',
      'GTTWW'
    ],
    start: 'W',
    goal: 'N',
    solution: [
      'TT┌─S',
      'TW│TT',
      '┌─┘WT',
      '│.WTW',
      'GTTWW'
    ],
    tray: { h: 1, v: 1, es: 2, sw: 1, nw: 1 },
    time: 45
  },
  { // 5
    name: '들꽃 울타리길',
    tip: '빈칸을 모두 채우지 않아도 괜찮아요',
    map: [
      'GTTTT',
      '.TTTT',
      '.─...',
      'TT...',
      'TTTTS'
    ],
    start: 'N',
    goal: 'S',
    solution: [
      'GTTTT',
      '│TTTT',
      '└───┐',
      'TT..│',
      'TTTTS'
    ],
    tray: { h: 2, v: 2, ne: 1, sw: 1 },
    time: 55
  },
  { // 6
    name: '냇물 돌아가기',
    map: [
      'TT.─.S',
      'TT..WT',
      '.─..WT',
      '.GTTTT'
    ],
    start: 'W',
    goal: 'W',
    solution: [
      'TT┌──S',
      'TT│.WT',
      '┌─┘.WT',
      '└GTTTT'
    ],
    tray: { h: 1, v: 1, ne: 1, es: 2, sw: 1, nw: 1 },
    time: 55
  },
  { // 7
    name: '풀밭 지그재그',
    map: [
      '..WWW',
      'G..TT',
      'W..─.',
      'TTT.│',
      'TTT..',
      'TTTTS'
    ],
    start: 'N',
    goal: 'N',
    solution: [
      '┌┐WWW',
      'G│.TT',
      'W└──┐',
      'TTT.│',
      'TTT.│',
      'TTTTS'
    ],
    tray: { h: 1, v: 2, ne: 1, es: 1, sw: 2, nw: 1 },
    time: 65
  },
  { // 8
    name: '토끼굴 옆길',
    map: [
      'TTT.G',
      'TT...',
      '....T',
      '..T.T',
      'S┘TTT'
    ],
    start: 'E',
    goal: 'W',
    solution: [
      'TTT┌G',
      'TT.│.',
      '┌──┘T',
      '└┐T.T',
      'S┘TTT'
    ],
    tray: { h: 2, v: 1, ne: 1, es: 2, sw: 1, nw: 1 },
    time: 70
  },
  { // 9
    name: '큰 호수 한 바퀴',
    map: [
      '..SWTT',
      '.┘TTTT',
      '│TTTTT',
      '│W..TG',
      '......'
    ],
    start: 'W',
    goal: 'S',
    solution: [
      '.┌SWTT',
      '┌┘TTTT',
      '│TTTTT',
      '│W..TG',
      '└────┘'
    ],
    tray: { h: 4, v: 1, ne: 1, es: 2, sw: 1, nw: 1 },
    time: 70
  },
  { // 10
    name: '초원의 끝',
    map: [
      'S..─.',
      '.....',
      'TT..T',
      'T┌.WT',
      'W..WT',
      'WGTTT'
    ],
    start: 'E',
    goal: 'N',
    solution: [
      'S───┐',
      '..┌─┘',
      'TT│.T',
      'T┌┘WT',
      'W│.WT',
      'WGTTT'
    ],
    tray: { h: 3, v: 2, ne: 1, es: 1, sw: 1, nw: 2 },
    time: 75
  },
  { // 11
    name: '산기슭 갈림길',
    tip: '쓰지 않는 가짜 조각이 늘었어요. 길을 먼저 그려 보세요',
    map: [
      'G..TMM',
      'TT│MMM',
      'MM...T',
      'MM..TM',
      'TT..┐S',
      'TMMM└.'
    ],
    start: 'S',
    goal: 'E',
    solution: [
      'G─┐TMM',
      'TT│MMM',
      'MM│..T',
      'MM│.TM',
      'TT└─┐S',
      'TMMM└┘'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 2, sw: 1, nw: 1 },
    time: 65
  },
  { // 12
    name: '첫 손님',
    tip: '손님이 기다리는 중간역을 지나야 도착할 수 있어요',
    map: [
      'WWWG.',
      'W.═..',
      '...TM',
      '..MMM',
      '.┘MMT',
      '└STTT'
    ],
    start: 'W',
    goal: 'E',
    solution: [
      'WWWG┐',
      'W┌═─┘',
      '.│.TM',
      '.│MMM',
      '┌┘MMT',
      '└STTT'
    ],
    tray: { h: 2, v: 2, ne: 1, es: 2, sw: 1, nw: 1 },
    time: 70
  },
  { // 13
    name: '고개 너머 마을',
    map: [
      '..─..S',
      '.─═..T',
      'MMM..T',
      'MTT...',
      'TTMGMM'
    ],
    start: 'W',
    goal: 'N',
    solution: [
      '┌────S',
      '└─═┐.T',
      'MMM│.T',
      'MTT│..',
      'TTMGMM'
    ],
    tray: { h: 3, v: 3, ne: 1, es: 1, sw: 1, nw: 1 },
    time: 75
  },
  { // 14
    name: '두 마을 잇기',
    tip: '이어지지 않는 옛 선로도 있어요. 속지 마세요!',
    map: [
      'TTG..T',
      'MMM│└┐',
      'MT..┐║',
      'TT....',
      'TM..WW',
      'S.═.TW'
    ],
    start: 'E',
    goal: 'E',
    solution: [
      'TTG─┐T',
      'MMM│└┐',
      'MT.┌┐║',
      'TT.│└┘',
      'TM.│WW',
      'S─═┘TW'
    ],
    tray: { h: 2, v: 3, ne: 1, es: 2, sw: 1, nw: 2 },
    time: 80
  },
  { // 15
    name: '단풍 골짜기',
    map: [
      '.....',
      '....║',
      'S┘...',
      'MMM┘│',
      'MTTT.',
      'TTMM║',
      'MMMMG'
    ],
    start: 'E',
    goal: 'N',
    solution: [
      '┌───┐',
      '└┐..║',
      'S┘..│',
      'MMM┘│',
      'MTTT│',
      'TTMM║',
      'MMMMG'
    ],
    tray: { h: 3, v: 2, ne: 1, es: 1, sw: 3, nw: 2 },
    time: 80
  },
  { // 16
    name: '산을 두른 철길',
    map: [
      'MMG...',
      'MTTWW║',
      'TT└MW│',
      'S.....',
      'M....│',
      'MT.─═.'
    ],
    start: 'E',
    goal: 'E',
    solution: [
      'MMG──┐',
      'MTTWW║',
      'TT└MW│',
      'S─┐..│',
      'M.│..│',
      'MT└─═┘'
    ],
    tray: { h: 3, v: 2, ne: 1, es: 1, sw: 2, nw: 2 },
    time: 85
  },
  { // 17
    name: '세 번의 정차',
    map: [
      '┌─.═..',
      '....═.',
      'M..║TM',
      'TG..┌M',
      'TM..MT',
      'MMMSTT'
    ],
    start: 'N',
    goal: 'N',
    solution: [
      '┌──═─┐',
      '└┐.┌═┘',
      'M│.║TM',
      'TG.│┌M',
      'TM.│MT',
      'MMMSTT'
    ],
    tray: { h: 2, v: 3, ne: 2, es: 2, sw: 2, nw: 1 },
    time: 90
  },
  { // 18
    name: '잘못 놓인 선로',
    map: [
      '....MMM',
      '║...═.G',
      '..─┘TWW',
      '..└TTWW',
      '..┘MMMT',
      '.─SMTTT'
    ],
    start: 'W',
    goal: 'W',
    solution: [
      '┌┐..MMM',
      '║│.┌═─G',
      '│└─┘TWW',
      '│.└TTWW',
      '│.┘MMMT',
      '└─SMTTT'
    ],
    tray: { h: 1, v: 4, ne: 2, es: 3, sw: 2, nw: 1 },
    time: 90
  },
  { // 19
    name: '굽이굽이 고갯길',
    map: [
      'M┌..TM',
      'TT║└─.',
      'TM└...',
      'G═..║.',
      'MM┌...',
      'TTT...',
      'TMMMST'
    ],
    start: 'N',
    goal: 'E',
    solution: [
      'M┌┌┐TM',
      'TT║└─┐',
      'TM└┐┌┘',
      'G═─┘║.',
      'MM┌.│.',
      'TTT.│.',
      'TMMMST'
    ],
    tray: { h: 2, v: 3, ne: 1, es: 2, sw: 3, nw: 2 },
    time: 90
  },
  { // 20
    name: '산악 대종주',
    map: [
      '┌...═.',
      'S...═.',
      '...┘TM',
      '┐.║MMM',
      'T..GTT',
      'M..┘TT',
      'W─WTMM'
    ],
    start: 'N',
    goal: 'S',
    solution: [
      '┌┐┌─═┐',
      'S└┘┌═┘',
      '..┌┘TM',
      '┐.║MMM',
      'T.│GTT',
      'M.└┘TT',
      'W─WTMM'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 3, sw: 2, nw: 3 },
    time: 100
  },
  { // 21
    name: '눈밭의 교차로',
    tip: '십자 선로는 곧게만 지나가고, 두 번 지날 수 있어요',
    map: [
      'M.┐TMM',
      'S..MMM',
      'M..MTT',
      '..TTTM',
      'M.─...',
      'TMMMMG'
    ],
    start: 'E',
    goal: 'N',
    solution: [
      'M┌┐TMM',
      'S┼┘MMM',
      'M│.MTT',
      '.│TTTM',
      'M└───┐',
      'TMMMMG'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 2, sw: 1, nw: 1, x: 1 },
    time: 80
  },
  { // 22
    name: '겹십자 매듭',
    tip: '이번에는 십자 선로가 두 개예요',
    map: [
      'TTT..S',
      'T...WW',
      '┌.M.WW',
      '└..║TM',
      '...┘MM',
      'TMGMMT'
    ],
    start: 'W',
    goal: 'N',
    solution: [
      'TTT┌─S',
      'T..│WW',
      '┌┐M│WW',
      '└┼┐║TM',
      '.└┼┘MM',
      'TMGMMT'
    ],
    tray: { h: 1, v: 2, ne: 1, es: 1, sw: 2, nw: 2, x: 2 },
    time: 85
  },
  { // 23
    name: '첫 번째 터널',
    tip: '같은 색 터널끼리 이어져요. 들어가면 짝에서 나와요',
    map: [
      'MMT1..',
      'TT..││',
      'TM...G',
      'M1...T',
      'MTT..M',
      'TTMMSM'
    ],
    start: 'N',
    goal: 'N',
    tunnels: { 1: ['S', 'E'] },
    solution: [
      'MMT1┌┐',
      'TT.│││',
      'TM.└┘G',
      'M1──┐T',
      'MTT.│M',
      'TTMMSM'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 1, sw: 2, nw: 2 },
    time: 85
  },
  { // 24
    name: '눈 덮인 정거장',
    map: [
      'MTTT1┐',
      'TWTM┐║',
      'WW.─.│',
      'WWG...',
      '1.═...',
      'WWW...',
      'MMM.TS'
    ],
    start: 'N',
    goal: 'N',
    tunnels: { 1: ['E', 'E'] },
    solution: [
      'MTTT1┐',
      'TWTM┐║',
      'WW┌─┐│',
      'WWG.││',
      '1─═─┘│',
      'WWW..│',
      'MMM.TS'
    ],
    tray: { h: 2, v: 4, ne: 1, es: 1, sw: 2, nw: 1 },
    time: 85
  },
  { // 25
    name: '굴 지나 교차로',
    map: [
      'MMMM┘TT',
      'MMTS..M',
      '.─.1..M',
      '.MMM..T',
      '.─═...G',
      'MTT.└1M'
    ],
    start: 'E',
    goal: 'W',
    tunnels: { 1: ['W', 'W'] },
    solution: [
      'MMMM┘TT',
      'MMTS┐.M',
      '┌──1│.M',
      '│MMM│.T',
      '└─═─┼─G',
      'MTT.└1M'
    ],
    tray: { h: 3, v: 4, ne: 1, es: 1, sw: 1, nw: 1, x: 1 },
    time: 95
  },
  { // 26
    name: '두 개의 터널',
    tip: '터널이 두 쌍이에요. 색과 번호를 확인하세요',
    map: [
      '...1T2',
      '│...M║',
      '║WM.1│',
      '2G...┘',
      'MM─..T',
      'TTT..M',
      'TTMMST'
    ],
    start: 'N',
    goal: 'E',
    tunnels: { 1: ['W', 'S'], 2: ['S', 'N'] },
    solution: [
      '┌┐┌1T2',
      '│└┘.M║',
      '║WM.1│',
      '2G──┼┘',
      'MM─.│T',
      'TTT.│M',
      'TTMMST'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 2, sw: 1, nw: 2, x: 1 },
    time: 95
  },
  { // 27
    name: '얼음 호수 매듭',
    map: [
      '..┐MMWW',
      'MG..WWW',
      'MT║.┘WW',
      'TT│1.MT',
      'TM│..═.',
      'M....T1',
      'S..┘.┌M'
    ],
    start: 'E',
    goal: 'N',
    tunnels: { 1: ['E', 'N'] },
    solution: [
      '.┌┐MMWW',
      'MG│.WWW',
      'MT║.┘WW',
      'TT│1┐MT',
      'TM│┌┼═┐',
      'M.└┼┘T1',
      'S──┘.┌M'
    ],
    tray: { h: 3, v: 2, ne: 2, es: 2, sw: 2, nw: 1, x: 2 },
    time: 100
  },
  { // 28
    name: '설산 완행열차',
    map: [
      'M┌...S',
      '2.T...',
      '└.═..M',
      'M1M║T┐',
      'MMT│T.',
      'TTT│1.',
      'TM└.2║',
      'MMG...'
    ],
    start: 'W',
    goal: 'E',
    tunnels: { 1: ['N', 'E'], 2: ['S', 'S'] },
    solution: [
      'M┌───S',
      '2│T...',
      '└┼═┐.M',
      'M1M║T┐',
      'MMT│T.',
      'TTT│1┐',
      'TM└│2║',
      'MMG┘└┘'
    ],
    tray: { h: 3, v: 2, ne: 2, es: 1, sw: 2, nw: 2, x: 1 },
    time: 105
  },
  { // 29
    name: '눈보라 급행',
    map: [
      'T2─.═─.',
      'WWWTT..',
      'WWWT2M1',
      '┌.══┘MT',
      '...G└TT',
      '..┐..TM',
      '1...└MM',
      'T.SMMMT'
    ],
    start: 'N',
    goal: 'S',
    tunnels: { 1: ['N', 'N'], 2: ['E', 'S'] },
    solution: [
      'T2──═─┐',
      'WWWTT.│',
      'WWWT2M1',
      '┌─══┘MT',
      '└┐.G└TT',
      '┌┼┐│.TM',
      '1└┼┘└MM',
      'T.SMMMT'
    ],
    tray: { h: 2, v: 2, ne: 2, es: 3, sw: 2, nw: 2, x: 2 },
    time: 110
  },
  { // 30
    name: '은하수 종착역',
    map: [
      'WMM2TTT',
      'WWT║TMM',
      'GT┌....',
      '.═...─║',
      '.└│TT..',
      '1.┘TT.┘',
      'TTTW..S',
      'TM1─.2T'
    ],
    start: 'W',
    goal: 'S',
    tunnels: { 1: ['E', 'E'], 2: ['S', 'N'] },
    solution: [
      'WMM2TTT',
      'WWT║TMM',
      'GT┌┼──┐',
      '└═┼┘.─║',
      '.└│TT.│',
      '1─┘TT┌┘',
      'TTTW┌┼S',
      'TM1─┘2T'
    ],
    tray: { h: 3, v: 1, ne: 1, es: 2, sw: 4, nw: 2, x: 3 },
    time: 115
  },
  { // 31
    name: '협곡 입구',
    tip: '뜨거운 사막이에요. 지금까지 배운 선로를 모두 써 보세요',
    map: [
      'TMMMMT1',
      'M┐MTTT.',
      'S...═─.',
      '┌...MMT',
      '└.─.1TT',
      '....TMM',
      'GTTMMMM'
    ],
    start: 'E',
    goal: 'N',
    tunnels: { 1: ['S', 'W'] },
    solution: [
      'TMMMMT1',
      'M┐MTTT│',
      'S───═─┘',
      '┌┐..MMT',
      '└┼──1TT',
      '┌┘..TMM',
      'GTTMMMM'
    ],
    tray: { h: 5, v: 1, ne: 1, es: 1, sw: 1, nw: 2, x: 1 },
    time: 100
  },
  { // 32
    name: '선인장 사이로',
    map: [
      'MMTTTTM',
      'GTTTMMM',
      '.TMMMTT',
      '║MMTTTT',
      '.─..┐MM',
      '┌....┐T',
      '║.....S',
      '.═..┘..'
    ],
    start: 'W',
    goal: 'S',
    solution: [
      'MMTTTTM',
      'GTTTMMM',
      '│TMMMTT',
      '║MMTTTT',
      '└─┐.┐MM',
      '┌─┘.┌┐T',
      '║...│└S',
      '└═──┘..'
    ],
    tray: { h: 3, v: 2, ne: 4, es: 3, sw: 1, nw: 1 },
    time: 105
  },
  { // 33
    name: '세 번 꼬인 모랫길',
    map: [
      'MSMTTTM',
      '..TTMMM',
      '..MMMMW',
      '..MM.┐W',
      'M│T┌..┐',
      'G.═...M',
      'T..┘MTT'
    ],
    start: 'S',
    goal: 'E',
    solution: [
      'MSMTTTM',
      '.│TTMMM',
      '.│MMMMW',
      '.│MM┌┐W',
      'M│T┌┼┘┐',
      'G┼═┼┘.M',
      'T└─┘MTT'
    ],
    tray: { h: 1, v: 3, ne: 1, es: 2, nw: 3, x: 3 },
    time: 105
  },
  { // 34
    name: '신기루 선로',
    tip: '이어지지 않는 옛 선로가 신기루처럼 많아요',
    map: [
      'MMTTSMM',
      'TTT.│MM',
      'TM│..┐T',
      '─.═...┐',
      '┘......',
      'T.─G.═.',
      'M┐MMTT┘'
    ],
    start: 'S',
    goal: 'W',
    solution: [
      'MMTTSMM',
      'TTT.│MM',
      'TM│.│┐T',
      '─┌═─┼─┐',
      '┘│..│.│',
      'T└─G└═┘',
      'M┐MMTT┘'
    ],
    tray: { h: 3, v: 4, ne: 2, es: 1, sw: 1, nw: 2, x: 1 },
    time: 105
  },
  { // 35
    name: '세 갈래 동굴',
    tip: '터널이 세 쌍이에요. 어디로 나올지 먼저 살펴보세요',
    map: [
      'TT2..┐T',
      'MMM...S',
      'MM1┘..M',
      'MTT...M',
      'T.┌3.1T',
      '3..M.TT',
      '└.GT║MM',
      'T.┘M2MM'
    ],
    start: 'W',
    goal: 'S',
    tunnels: { 1: ['E', 'N'], 2: ['E', 'N'], 3: ['E', 'S'] },
    solution: [
      'TT2──┐T',
      'MMM┌─┼S',
      'MM1┘.│M',
      'MTT..│M',
      'T.┌3┐1T',
      '3..M│TT',
      '└┐GT║MM',
      'T└┘M2MM'
    ],
    tray: { h: 3, v: 4, ne: 1, es: 2, sw: 2, nw: 1, x: 1 },
    time: 110
  },
  { // 36
    name: '사막 횡단 열차',
    map: [
      '.GTTTMM',
      '║TTMMMM',
      '│WWMMTT',
      '└──..TT',
      'MT...┘M',
      '.═...WW',
      '...║║┘W',
      '.──...S'
    ],
    start: 'W',
    goal: 'W',
    solution: [
      '┌GTTTMM',
      '║TTMMMM',
      '│WWMMTT',
      '└──┐.TT',
      'MT.│.┘M',
      '┌═─┼┐WW',
      '│..║║┘W',
      '└──┘└─S'
    ],
    tray: { h: 4, v: 2, ne: 2, es: 2, sw: 2, nw: 2, x: 1 },
    time: 115
  },
  { // 37
    name: '붉은 바위 실뜨기',
    tip: '십자 선로가 네 개! 두 번 지나는 곳을 찾아보세요',
    map: [
      'TTTM..',
      'TMMM║│',
      'MMM..┘',
      'M│....',
      '....┐M',
      'TG..┘T',
      'MM..TT',
      'MTTSMM'
    ],
    start: 'N',
    goal: 'E',
    solution: [
      'TTTM┌┐',
      'TMMM║│',
      'MMM┌┼┘',
      'M│┌┼┘.',
      '..└┼┐M',
      'TG─┼┘T',
      'MM.│TT',
      'MTTSMM'
    ],
    tray: { h: 1, v: 4, ne: 1, es: 3, sw: 1, nw: 1, x: 4 },
    time: 115
  },
  { // 38
    name: '좁은 골짜기',
    map: [
      'MMG..',
      'T└...',
      'TM║║.',
      'M....',
      '...║.',
      '....M',
      '.─┘MT',
      'SMMTT'
    ],
    start: 'N',
    goal: 'E',
    solution: [
      'MMG─┐',
      'T└┌┐│',
      'TM║║│',
      'M.└┼┘',
      '...║.',
      '..┌┘M',
      '┌─┘MT',
      'SMMTT'
    ],
    tray: { h: 1, v: 3, ne: 3, es: 3, sw: 2, nw: 2, x: 1 },
    time: 115
  },
  { // 39
    name: '모래굴 미로',
    map: [
      'MMT─TMM',
      'TT..2MM',
      'TM....T',
      'M1....3',
      'S│..║┌2',
      '.└.─.║T',
      '.1.┐T3T',
      'MMG.TMM'
    ],
    start: 'S',
    goal: 'E',
    tunnels: { 1: ['S', 'W'], 2: ['S', 'W'], 3: ['W', 'N'] },
    solution: [
      'MMT─TMM',
      'TT..2MM',
      'TM..│.T',
      'M1┌─┼─3',
      'S││.║┌2',
      '│└┼─┘║T',
      '└1└┐T3T',
      'MMG┘TMM'
    ],
    tray: { h: 3, v: 3, ne: 2, es: 2, sw: 1, nw: 2, x: 2 },
    time: 120
  },
  { // 40
    name: '협곡 대탈출',
    map: [
      'MTT..└M',
      'TTT1.GT',
      'TM..│.T',
      'M┌....M',
      'M└.═..┐',
      '1┐║─.2.',
      'S║.WWT┐',
      '...2WTM'
    ],
    start: 'S',
    goal: 'W',
    tunnels: { 1: ['S', 'E'], 2: ['E', 'W'] },
    solution: [
      'MTT..└M',
      'TTT1┌GT',
      'TM.││.T',
      'M┌┐└┼┐M',
      'M└┼═┘└┐',
      '1┐║─.2┘',
      'S║│WWT┐',
      '└┘└2WTM'
    ],
    tray: { h: 2, v: 3, ne: 4, es: 1, sw: 2, nw: 3, x: 2 },
    time: 130
  },
  { // 41
    name: '가로등 켜질 무렵',
    tip: '밤의 도시에 왔어요. 밝은 점선 칸에 선로를 놓아요',
    map: [
      'MMM1TTM',
      'M2.│MMS',
      '.....┘║',
      '║.│....',
      '│M.....',
      '2TTTM│1',
      'TTMMG.T'
    ],
    start: 'S',
    goal: 'E',
    tunnels: { 1: ['S', 'N'], 2: ['E', 'N'] },
    solution: [
      'MMM1TTM',
      'M2┐│MMS',
      '┌─┼┘.┘║',
      '║.│...│',
      '│M└──┐│',
      '2TTTM│1',
      'TTMMG┘T'
    ],
    tray: { h: 3, v: 2, ne: 2, es: 3, sw: 2, nw: 2, x: 1 },
    time: 115
  },
  { // 42
    name: '다섯 정거장',
    tip: '손님이 다섯 곳에서 기다려요. 모두 태워 주세요',
    map: [
      'MMMMMST',
      'MMMMT│┘',
      'MMTMM..',
      'TMMMT║.',
      'MMG─═..',
      'T.─.═..',
      'M║M....',
      '..═.─..'
    ],
    start: 'S',
    goal: 'E',
    solution: [
      'MMMMMST',
      'MMMMT│┘',
      'MMTMM│.',
      'TMMMT║.',
      'MMG─═┼┐',
      'T┌──═┘│',
      'M║M...│',
      '.└═───┘'
    ],
    tray: { h: 3, v: 3, ne: 3, es: 1, sw: 2, nw: 2, x: 1 },
    time: 115
  },
  { // 43
    name: '멈춰 선 전찻길',
    map: [
      'MS┌TM┘M',
      '┌..G┌.┘',
      '│.─..║T',
      '.....1M',
      '┘...┘MM',
      '...└MMT',
      '║│MMTTT',
      '.1TTTMM'
    ],
    start: 'S',
    goal: 'W',
    tunnels: { 1: ['N', 'W'] },
    solution: [
      'MS┌TM┘M',
      '┌┼─G┌┐┘',
      '│└──┘║T',
      '└┐...1M',
      '┘│..┘MM',
      '┌┘.└MMT',
      '║│MMTTT',
      '└1TTTMM'
    ],
    tray: { h: 2, v: 4, ne: 3, es: 1, sw: 2, nw: 3, x: 1 },
    time: 120
  },
  { // 44
    name: '별빛 공터',
    tip: '빈칸이 넓어요. 모두 채우지 않아도 괜찮아요',
    map: [
      'TTTMMMT',
      'TMMMMTS',
      'WWWTTT│',
      'WWWTMG│',
      '....─..',
      '......┘',
      '..═...M',
      '.══....'
    ],
    start: 'S',
    goal: 'S',
    solution: [
      'TTTMMMT',
      'TMMMMTS',
      'WWWTTT│',
      'WWWTMG│',
      '...┌─┘│',
      '...│.┌┘',
      '┌─═┘.│M',
      '└══──┘.'
    ],
    tray: { h: 3, v: 3, ne: 2, es: 3, sw: 2, nw: 3 },
    time: 125
  },
  { // 45
    name: '지하철 세 노선',
    map: [
      'S...┐TT',
      '3..┘║TM',
      'M..T└─1',
      'G..1MMT',
      '.....TT',
      '3..2│MM',
      '└═.┐║MM',
      'TT..2MT'
    ],
    start: 'E',
    goal: 'S',
    tunnels: { 1: ['W', 'S'], 2: ['N', 'N'], 3: ['E', 'S'] },
    solution: [
      'S───┐TT',
      '3┐.┘║TM',
      'M│.T└─1',
      'G│.1MMT',
      '└┘┌┼┐TT',
      '3.│2│MM',
      '└═┘┐║MM',
      'TT..2MT'
    ],
    tray: { h: 4, v: 3, ne: 2, es: 1, sw: 2, nw: 4, x: 1 },
    time: 125
  },
  { // 46
    name: '네거리 네 번',
    map: [
      'MMMMMSM',
      'TMMT.│M',
      'MTM...M',
      'MM┌...┐',
      'MT.....',
      'MMG║║.┐',
      '1─...1.',
      'M..┘MMT'
    ],
    start: 'S',
    goal: 'S',
    tunnels: { 1: ['E', 'E'] },
    solution: [
      'MMMMMSM',
      'TMMT.│M',
      'MTM..│M',
      'MM┌┌─┼┐',
      'MT.│┌┼┘',
      'MMG║║└┐',
      '1─┼┼┘1┘',
      'M.└┘MMT'
    ],
    tray: { h: 1, v: 4, ne: 3, es: 2, nw: 3, x: 4 },
    time: 130
  },
  { // 47
    name: '좁은 골목길',
    map: [
      'TTM.═.',
      'MM...║',
      'MM...┘',
      'M....S',
      'G.....',
      '....═┘'
    ],
    start: 'W',
    goal: 'S',
    solution: [
      'TTM┌═┐',
      'MM.│.║',
      'MM.│┌┘',
      'M..└┼S',
      'G...└┐',
      '└───═┘'
    ],
    tray: { h: 3, v: 2, ne: 3, es: 2, sw: 3, nw: 2, x: 1 },
    time: 125
  },
  { // 48
    name: '지하도와 교차로',
    map: [
      'MMT1TTM',
      'MTT║MMM',
      'G..│MS3',
      '└┘.....',
      '3M.....',
      '│T..1┘W',
      '.═...2T',
      '.MM2.┐T'
    ],
    start: 'S',
    goal: 'S',
    tunnels: { 1: ['S', 'E'], 2: ['W', 'N'], 3: ['S', 'S'] },
    solution: [
      'MMT1TTM',
      'MTT║MMM',
      'G┌┐│MS3',
      '└┘└┼─┼┘',
      '3M.│.│.',
      '│T.│1┘W',
      '└═─┼─2T',
      '.MM2.┐T'
    ],
    tray: { h: 4, v: 4, ne: 2, es: 2, sw: 1, nw: 1, x: 3 },
    time: 135
  },
  { // 49
    name: '구불구불 야간열차',
    map: [
      'S...1TM',
      '┌....MM',
      'T║..MMM',
      'T║.MMTT',
      '─│.┐TTM',
      '...║MMM',
      '....1MG',
      '..═.──.'
    ],
    start: 'E',
    goal: 'S',
    tunnels: { 1: ['W', 'W'] },
    solution: [
      'S─┐┌1TM',
      '┌┌┼┘.MM',
      'T║│.MMM',
      'T║│MMTT',
      '─│└┐TTM',
      '.│.║MMM',
      '.│.└1MG',
      '.└═───┘'
    ],
    tray: { h: 2, v: 4, ne: 4, es: 2, sw: 3, nw: 2, x: 1 },
    time: 140
  },
  { // 50
    name: '별밤의 막차',
    tip: '마지막 노선이에요. 천천히 길을 그려 보세요',
    map: [
      'TM3S.═.',
      '1...2T.',
      'MW║..M.',
      'TT└....',
      'TMM.║1┘',
      'M┐T2│W.',
      'T....═.',
      'T3.└┘G.'
    ],
    start: 'S',
    goal: 'E',
    tunnels: { 1: ['E', 'E'], 2: ['N', 'S'], 3: ['S', 'E'] },
    solution: [
      'TM3S┌═┐',
      '1─┼┘2T│',
      'MW║..M│',
      'TT└─┐.│',
      'TMM.║1┘',
      'M┐T2│W.',
      'T.┌┼┼═┐',
      'T3┘└┘G┘'
    ],
    tray: { h: 3, v: 3, ne: 2, es: 2, sw: 4, nw: 3, x: 3 },
    time: 145
  }
];
