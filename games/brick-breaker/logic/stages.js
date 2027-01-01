// 벽돌깨기 스테이지 레이아웃 및 벽돌 생성 순수 로직 모듈

export const BRICK_COLS = 8;
export const BRICK_MARGIN_X = 16;
export const BRICK_TOP_Y = 72;
export const BRICK_GAP = 6;
export const BRICK_HEIGHT = 22;

export const BRICK_TYPES = {
  NORMAL: 'normal',
  STRONG: 'strong',
  EXPLOSIVE: 'explosive',
  STEEL: 'steel',
};

// 행별 네온 팔레트 (일반 벽돌용)
const ROW_COLORS = [
  '#ff3b8d',
  '#ff6b35',
  '#ffd166',
  '#06d6a0',
  '#00bbf9',
  '#4361ee',
  '#9b5de5',
  '#f15bb5',
];

// 특수 벽돌 기본 색상
const SPECIAL_COLORS = {
  [BRICK_TYPES.STRONG]: '#cbd5e1',
  [BRICK_TYPES.EXPLOSIVE]: '#ff4d4d',
  [BRICK_TYPES.STEEL]: '#64748b',
};

// 벽돌 종류별 기본 점수
const BRICK_SCORES = {
  [BRICK_TYPES.NORMAL]: 100,
  [BRICK_TYPES.STRONG]: 200,
  [BRICK_TYPES.EXPLOSIVE]: 250,
  [BRICK_TYPES.STEEL]: 300,
};

// 레이아웃 기호: '.' 빈 칸, 'N' 일반, 'S' 단단함, 'E' 폭발, 'X' 강철
export const STAGES = [
  {
    name: '네온 레인보우',
    description: '기본기를 익히는 클래식 아케이드 배열',
    layout: [
      'NNNNNNNN',
      'NNNNNNNN',
      'NNENNNNN',
      'NNSNNNSN',
      'NNNNNENN',
      'NNNNNNNN',
    ],
  },
  {
    name: '다이아몬드 요새',
    description: '단단한 외벽 속에 폭발 코어가 숨겨진 요새',
    layout: [
      '...SS...',
      '..SNNS..',
      '.SNENNS.',
      'SNEEENNS',
      '.SNENNS.',
      '..SNNS..',
      '...SS...',
    ],
  },
  {
    name: '체커보드',
    description: '교차 배치된 벽돌 사이로 틈새를 노리는 패턴',
    layout: [
      'N.S.N.S.',
      '.N.E.N.S',
      'S.N.S.N.',
      '.E.N.E.N',
      'N.S.N.S.',
      '.N.S.N.N',
      'N.N.E.N.',
    ],
  },
  {
    name: '트윈 타워',
    description: '강철 기둥이 양쪽을 지키는 쌍둥이 탑',
    layout: [
      'NNN..NNN',
      'NSN..NSN',
      'NEN..NEN',
      'XSX..XSX',
      'NNN..NNN',
      'NSN..NSN',
      'X.X..X.X',
    ],
  },
  {
    name: '스타 코어',
    description: '중앙 폭발 연쇄로 한 번에 무너뜨리는 별 모양 배치',
    layout: [
      '...NN...',
      '..NSSN..',
      'NNSEESNN',
      'NSEEEESN',
      'NNSEESNN',
      '..NSSN..',
      '...NN...',
    ],
  },
  {
    name: '아케이드 성벽',
    description: '강철 성벽 너머의 고밀도 복합 요새',
    layout: [
      'SSSSSSSS',
      'NENNNNEN',
      'NSNSSNNS',
      'NNENNEEN',
      'SSNNNNSS',
      'NNSNNSNN',
      'XX.SS.XX',
    ],
  },
  {
    name: '하트 비트',
    description: '심장 모양 배열 한가운데 폭발 코어가 뛰는 스테이지',
    layout: [
      '.NN..NN.',
      'NNSNNSNN',
      'NNSEESNN',
      'NNEEEENN',
      '.NNSSNN.',
      '..NSSN..',
      '...NN...',
    ],
  },
  {
    name: '피라미드 신전',
    description: '단단한 기단 위에 쌓아 올린 고대 신전 계단 패턴',
    layout: [
      '...NN...',
      '..NSSN..',
      '.NSNNSN.',
      'NSNEENSN',
      'NNSNNSNN',
      'SSSSSSSS',
      'X.SSSS.X',
    ],
  },
  {
    name: '나비 날개',
    description: '중앙 강철 축을 중심으로 펼쳐진 좌우 대칭 날개',
    layout: [
      'NN....NN',
      'NSN..NSN',
      'NENXXNEN',
      'NSSXXSSN',
      'NENXXNEN',
      'NSN..NSN',
      'NN....NN',
    ],
  },
  {
    name: '웨이브 서프',
    description: '파도처럼 사선으로 흐르는 리듬감 있는 대각선 배열',
    layout: [
      'NN..SS..',
      '.NN..SS.',
      '..NE..SS',
      'S..NE..N',
      'SS..EN..',
      '.SS..NN.',
      '..SS..NN',
    ],
  },
  {
    name: '크로스 파이어',
    description: '단단한 네 구역을 가로지르는 십자 폭발 라인',
    layout: [
      'SS.EE.SS',
      'SN.EE.NS',
      'NN.EE.NN',
      'SEEEEEES',
      'NN.EE.NN',
      'SN.EE.NS',
      'SS.EE.SS',
    ],
  },
  {
    name: '미로 회랑',
    description: '강철 회랑 사이 통로로 침투해 내부 코어를 노리는 구조',
    layout: [
      'NNNNNNNN',
      'X.SSSS.X',
      'X.NEEN.X',
      '..SEES..',
      'X.NEEN.X',
      'X.SSSS.X',
      'NN.NN.NN',
    ],
  },
  {
    name: '우주선 발진',
    description: '발사 직전의 로켓 실루엣과 쌍발 엔진 코어',
    layout: [
      '...NN...',
      '..NSSN..',
      '..SEES..',
      '.NSNNSN.',
      'NSNEENSN',
      'X.SSSS.X',
      'N.E..E.N',
      '..N..N..',
    ],
  },
  {
    name: '연쇄 화약고',
    description: '폭발 벽돌 연쇄 폭파의 쾌감을 극대화한 화약고',
    layout: [
      'SNENNENS',
      'NEENNEEN',
      'SNSNNSNS',
      'NEEEEEEN',
      'SNSNNSNS',
      'NEENNEEN',
      'SNENNENS',
    ],
  },
  {
    name: '네온 보스 코어',
    description: '강철 장갑과 단단한 방벽으로 무장한 최종 보스 요새',
    layout: [
      'SSSSSSSS',
      'XSEEEESX',
      'SNSSSSNS',
      'X.SEES.X',
      'SNSSSSNS',
      'XSNENNSX',
      'SS.NN.SS',
      'X.SSSS.X',
    ],
  },
  {
    name: '모래시계',
    description: '좁은 허리의 폭발 코어를 뚫어 위아래를 무너뜨리는 모래시계',
    layout: [
      'SSSSSSSS',
      '.NNEENN.',
      '..XNNX..',
      '...EE...',
      '..XNNX..',
      '.NSNNSN.',
      'SS.NN.SS',
    ],
  },
  {
    name: '쌍둥이 방패',
    description: '강철 연결축을 사이에 둔 두 개의 견고한 방패 진영',
    layout: [
      'SSS..SSS',
      'SNS..SNS',
      'SEEXXEES',
      'SNS..SNS',
      'SNN..NNS',
      '.SS..SS.',
      '..N..N..',
    ],
  },
  {
    name: '네온 왕관',
    description: '세 봉우리 아래 보석처럼 빛나는 폭발 코어를 품은 왕관',
    layout: [
      'N..NN..N',
      'NS.EE.SN',
      'NSSNNSSN',
      'XSEEEESX',
      'SNSSSSNS',
      'SSSSSSSS',
      'X.N..N.X',
    ],
  },
  {
    name: '번개 회랑',
    description: '강철 기둥 사이를 지그재그로 가로지르는 번개 폭발 라인',
    layout: [
      'SSSS.NNN',
      'SS.EE.NN',
      'X.EE.S.X',
      '.EE.SSS.',
      'X.S.EE.X',
      'NN.EE.SS',
      'NNN.SSSS',
    ],
  },
  {
    name: '사선 요새',
    description: '엇갈린 대각선 강철 방벽 틈새로 침투하는 전술 요새',
    layout: [
      'XX.NN.SS',
      '.S.EN.SS',
      '..X.EN.S',
      'NN.E.S..',
      'SS.NE.X.',
      'SS.NE.S.',
      'SS.NN.XX',
    ],
  },
  {
    name: '공중 정원',
    description: '강철 테라스 층마다 숨겨진 폭발 꽃봉오리를 터뜨리는 정원',
    layout: [
      'NN.EE.NN',
      'SS.XX.SS',
      '.NN..NN.',
      'SE.NN.ES',
      'XX.SS.XX',
      '.N.EE.N.',
      'NN.SS.NN',
    ],
  },
  {
    name: '화산 분화구',
    description: '강철 능선 너머로 마그마가 솟구치는 분화구 지형',
    layout: [
      '..E..E..',
      '.NEEEEN.',
      'NSSEESSN',
      'XSN..NSX',
      'X.SEES.X',
      'SSNNNNSS',
      'S.SSSS.S',
      'X..NN..X',
    ],
  },
  {
    name: '거울 궁전',
    description: '완벽한 대칭 회랑 속에 이중 코어가 잠든 거울 궁전',
    layout: [
      'SS.NN.SS',
      'SX.EE.XS',
      'S..SS..S',
      'NNSEESNN',
      'NNSEESNN',
      'S..SS..S',
      'SX.EE.XS',
      'SS.NN.SS',
    ],
  },
  {
    name: '톱니바퀴',
    description: '강철 축을 중심으로 맞물려 돌아가는 거대 기어 구조',
    layout: [
      '.N.SS.N.',
      'N.SEES.N',
      '.SX..XS.',
      'SE.NN.ES',
      'SE.NN.ES',
      '.SX..XS.',
      'N.SEES.N',
      '.N.SS.N.',
    ],
  },
  {
    name: '빙하 장벽',
    description: '두꺼운 단단한 얼음층을 틈새 폭발로 갈라내는 빙하 요새',
    layout: [
      'SSSSSSSS',
      'SNSSSSNS',
      'X.SEES.X',
      'SSSSSSSS',
      'NNE..ENN',
      'X.SSSS.X',
      'SS.NN.SS',
      '.N.EE.N.',
    ],
  },
  {
    name: '천체 궤도',
    description: '강철 위성이 공전하는 궤도 중심의 빛나는 행성 코어',
    layout: [
      '..NNNN..',
      '.SX..XS.',
      'S..EE..S',
      'N.SEES.N',
      'N.SEES.N',
      'S..EE..S',
      '.SX..XS.',
      '..SSSS..',
    ],
  },
  {
    name: '성운 게이트',
    description: '강철 관문 너머 거대한 폭발 성운이 펼쳐진 차원 문',
    layout: [
      'X.EEEE.X',
      'SSNNNNSS',
      '.SEEEES.',
      'X.S..S.X',
      'X.S..S.X',
      '.SEEEES.',
      'SSNNNNSS',
      'X.S..S.X',
    ],
  },
  {
    name: '철옹성 외곽',
    description: '이중 방벽과 강철 기둥을 뚫고 내부로 진입하는 공성전',
    layout: [
      'SSSSSSSS',
      'X.SEES.X',
      'SNSSSSNS',
      'X.N..N.X',
      'SNS..SNS',
      'XSEEEESX',
      'SS.SS.SS',
      'X.N..N.X',
    ],
  },
  {
    name: '초신성 폭발',
    description: '사방으로 뻗은 폭발 에너지가 연쇄 작렬하는 초신성',
    layout: [
      'E..SS..E',
      '.ESNNSE.',
      '..SEES..',
      'SXEEEEXS',
      'SXEEEEXS',
      '..SEES..',
      '.ESNNSE.',
      'E..SS..E',
    ],
  },
  {
    name: '최종 아케이드 코어',
    description: '모든 특수 벽돌이 총집결한 최후의 네온 아케이드 심장부',
    layout: [
      'XSSSSSSX',
      'SSEEEESS',
      'XS.SS.SX',
      'SNE..ENS',
      'SNSEESNS',
      'XS.SS.SX',
      'SSNEENSS',
      'X.S..S.X',
    ],
  },
];

export const TOTAL_STAGES = STAGES.length;

// 기호를 벽돌 타입으로 변환
function parseBrickType(symbol) {
  switch (symbol) {
    case 'N':
      return BRICK_TYPES.NORMAL;
    case 'S':
      return BRICK_TYPES.STRONG;
    case 'E':
      return BRICK_TYPES.EXPLOSIVE;
    case 'X':
      return BRICK_TYPES.STEEL;
    default:
      return null;
  }
}

// 스테이지 번호에 해당하는 메타 정보 반환 (1부터 시작, 순환 지원)
export function getStageInfo(stageNumber) {
  const safeStage = Math.max(1, Math.floor(stageNumber || 1));
  const index = (safeStage - 1) % STAGES.length;
  const loopCount = Math.floor((safeStage - 1) / STAGES.length);
  const stage = STAGES[index];

  return {
    index,
    loopCount,
    name: loopCount > 0 ? `${stage.name} +${loopCount}` : stage.name,
    description: stage.description,
  };
}

// 스테이지 번호와 월드 너비에 맞는 벽돌 배열 생성
export function createStageBricks(stageNumber, worldWidth, options = {}) {
  const safeStage = Math.max(1, Math.floor(stageNumber || 1));
  const stageIndex = (safeStage - 1) % STAGES.length;
  const loopCount = Math.floor((safeStage - 1) / STAGES.length);
  const stageData = STAGES[stageIndex];
  const extraStrongHp = Math.max(0, Math.floor(options.extraStrongHp || 0));

  const totalGap = BRICK_GAP * (BRICK_COLS - 1);
  const brickWidth = (worldWidth - BRICK_MARGIN_X * 2 - totalGap) / BRICK_COLS;

  const bricks = [];
  let nextId = 1;

  for (let row = 0; row < stageData.layout.length; row += 1) {
    const rowString = stageData.layout[row];

    for (let col = 0; col < BRICK_COLS; col += 1) {
      const symbol = rowString[col] || '.';
      const type = parseBrickType(symbol);
      if (!type) {
        continue;
      }

      const x = BRICK_MARGIN_X + col * (brickWidth + BRICK_GAP);
      const y = BRICK_TOP_Y + row * (BRICK_HEIGHT + BRICK_GAP);

      let hp = 1;
      let color = ROW_COLORS[row % ROW_COLORS.length];

      if (type === BRICK_TYPES.NORMAL) {
        // 순환 회차가 올라갈수록 일부 일반 벽돌의 내구도를 강화
        const shouldReinforce =
          (loopCount === 1 && (row + col) % 2 === 0) || loopCount >= 2;
        hp = shouldReinforce ? 1 + Math.min(loopCount, 2) : 1;
      } else if (type === BRICK_TYPES.STRONG) {
        hp = 2 + Math.min(loopCount, 2) + extraStrongHp;
        color = SPECIAL_COLORS[BRICK_TYPES.STRONG];
      } else if (type === BRICK_TYPES.EXPLOSIVE) {
        hp = 1;
        color = SPECIAL_COLORS[BRICK_TYPES.EXPLOSIVE];
      } else if (type === BRICK_TYPES.STEEL) {
        hp = Infinity;
        color = SPECIAL_COLORS[BRICK_TYPES.STEEL];
      }

      bricks.push({
        id: nextId,
        row,
        col,
        x,
        y,
        width: brickWidth,
        height: BRICK_HEIGHT,
        type,
        hp,
        maxHp: hp,
        color,
        score: BRICK_SCORES[type],
        hitFlash: 0,
      });

      nextId += 1;
    }
  }

  return bricks;
}
