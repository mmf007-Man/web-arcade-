import * as THREE from 'https://esm.sh/three@0.170.0';

// BWF 표준 배드민턴 코트 규격 상수 (단위: m, 1 unit = 1m)
const COURT_WIDTH = 6.1;
const COURT_LENGTH = 13.4;
const SINGLES_WIDTH = 5.18;
const SHORT_SERVICE_Z = 1.98;
const BACK_LONG_SERVICE_Z = 5.94;
const LINE_WIDTH = 0.04;
const LINE_Y = 0.004;
const LINE_AXIS_OFFSET = 0.0003;

// 바닥 및 매트 계층 상수 (z-fighting 방지를 위해 높이 분리)
const COURT_TOP_Y = 0;
const COURT_MAT_THICKNESS = 0.006;
const OUTER_MAT_WIDTH = 10;
const OUTER_MAT_LENGTH = 18;
const OUTER_MAT_TOP_Y = -0.006;
const OUTER_MAT_THICKNESS = 0.012;
const GYM_FLOOR_WIDTH = 28;
const GYM_FLOOR_LENGTH = 36;
const GYM_FLOOR_TOP_Y = -0.016;
const GYM_FLOOR_THICKNESS = 0.02;

// 네트 및 지주대 규격 상수
const NET_WIDTH = COURT_WIDTH;
const NET_POST_X = 3.1;
const NET_HEIGHT = 1.04;
const NET_BOTTOM_Y = 0.48;
const NET_TAPE_BOTTOM_Y = 1.016;
const NET_MESH_HEIGHT = NET_TAPE_BOTTOM_Y - NET_BOTTOM_Y;
const NET_TAPE_HEIGHT = NET_HEIGHT - NET_TAPE_BOTTOM_Y;
const NET_POST_RADIUS = 0.024;
const NET_MESH_REPEAT_X = 128;
const NET_MESH_REPEAT_Y = 12;

// 심판석 배치 상수
const UMPIRE_CHAIR_X = -3.6;
const UMPIRE_CHAIR_Z = 0;
const UMPIRE_SEAT_Y = 1.52;

// A-보드 광고판 상수
const SIDE_BOARD_X = 5.35;
const SIDE_BOARD_LENGTH = 4.6;
const SIDE_BOARD_HEIGHT = 0.72;
const SIDE_BOARD_DEPTH = 0.48;
const SIDE_BOARD_Z_POSITIONS = [-5.6, 0, 5.6];
const BACK_BOARD_Z = 9.38;
const BACK_BOARD_LENGTH = 2.9;
const BACK_BOARD_HEIGHT = 0.66;
const BACK_BOARD_DEPTH = 0.44;
const BACK_BOARD_X_POSITIONS = [-3.3, 0, 3.3];

// 관중석 스탠드 상수
const STAND_INNER_X = 8.2;
const STAND_LENGTH = 22;
const STAND_TIERS = 4;
const STAND_STEP_DEPTH = 1;
const STAND_STEP_HEIGHT = 0.52;
const STAND_AISLE_Z_LIST = [-4.2, 4.2];
const STAND_AISLE_HALF_WIDTH = 0.6;
const SEAT_SPACING_Z = 0.62;

// 천장 조명 바 상수
const CEILING_TRUSS_Y = 10;
const CEILING_ANCHOR_Y = 12.6;
const CEILING_TRUSS_X = 3.8;
const CEILING_TRUSS_LENGTH = 19;
const CEILING_BRACE_Z_LIST = [-8, -4, 0, 4, 8];

// 색상 팔레트 상수
const COLORS = {
  courtGreen: '#15803d',
  outerMat: '#1e3a5f',
  gymWoodBase: '#8f643e',
  lineWhite: '#f8fafc',
  netTape: '#f8fafc',
  netSideTape: '#1f2937',
  netPost: '#334155',
  netPostAccent: '#94a3b8',
  umpireFrame: '#334155',
  umpireSeat: '#1e293b',
  umpireDesk: '#cbd5e1',
  boardFrame: '#1f2937',
  standConcrete: '#1e293b',
  standEdge: '#475569',
  railSteel: '#94a3b8',
  seatPrimary: '#1d4ed8',
  seatSecondary: '#0f766e',
  seatAccent: '#334155',
  trussMetal: '#475569',
  lightHousing: '#1e293b',
  lightGlow: '#f0f9ff',
};

const UP_VECTOR = new THREE.Vector3(0, 1, 0);

// 두 3D 좌표를 원통형 프레임으로 정확히 연결하는 보조 함수
function createStrut(start, end, radius, material, radialSegments = 8) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, radialSegments);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.addVectors(start, end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP_VECTOR, direction.normalize());
  return mesh;
}

// 결정론적 유사 난수 생성기 (텍스처 노이즈 재현성 확보)
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// 배드민턴 코트/아웃바운드 PVC 매트 미세 질감 텍스처 생성
function createMatTexture(baseColor, noiseRange, seed, repeatX, repeatY) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const random = createSeededRandom(seed);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const delta = (random() - 0.5) * noiseRange;
    data[i] = Math.min(255, Math.max(0, data[i] + delta));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + delta));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + delta));
  }
  ctx.putImageData(imageData, 0, 0);

  // 매트 롤 결 느낌의 아주 옅은 가로줄
  ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
  for (let y = 0; y < size; y += 32) {
    ctx.fillRect(0, y, size, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 4;
  return texture;
}

// 체육관 원목 마루 바닥 텍스처 생성
function createWoodFloorTexture() {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const random = createSeededRandom(7331);

  const rows = 16;
  const rowHeight = height / rows;
  const plankColors = ['#8c623d', '#986c45', '#a3754c', '#825a37', '#926741'];

  for (let row = 0; row < rows; row += 1) {
    const y = row * rowHeight;
    let x = -Math.floor(random() * 96);
    while (x < width) {
      const plankWidth = 110 + Math.floor(random() * 86);
      const color = plankColors[Math.floor(random() * plankColors.length)];
      ctx.fillStyle = color;
      ctx.fillRect(x, y, plankWidth, rowHeight);

      // 나뭇결 미세 선
      ctx.strokeStyle = 'rgba(56, 34, 18, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 4; g += 1) {
        const gy = y + (g + 0.5) * (rowHeight / 4) + (random() - 0.5) * 2;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + plankWidth, gy);
        ctx.stroke();
      }

      // 마루판 세로 이음선
      ctx.fillStyle = 'rgba(42, 26, 12, 0.35)';
      ctx.fillRect(x, y, 1.5, rowHeight);
      x += plankWidth;
    }

    // 마루판 가로 이음선
    ctx.fillStyle = 'rgba(42, 26, 12, 0.32)';
    ctx.fillRect(0, y, width, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 9);
  texture.anisotropy = 4;
  return texture;
}

// 배드민턴 네트 사각 격자 무늬 텍스처 생성 (투명 배경)
function createNetMeshTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // 촘촘한 그물망 외곽선 (어두운 차콜 실)
  const cordWidth = 9;
  ctx.fillStyle = 'rgba(24, 30, 38, 0.94)';
  ctx.fillRect(0, 0, size, cordWidth / 2);
  ctx.fillRect(0, size - cordWidth / 2, size, cordWidth / 2);
  ctx.fillRect(0, 0, cordWidth / 2, size);
  ctx.fillRect(size - cordWidth / 2, 0, cordWidth / 2, size);

  // 실이 교차하는 매듭 부위 강조
  const knotSize = 11;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.98)';
  ctx.fillRect(0, 0, knotSize / 2, knotSize / 2);
  ctx.fillRect(size - knotSize / 2, 0, knotSize / 2, knotSize / 2);
  ctx.fillRect(0, size - knotSize / 2, knotSize / 2, knotSize / 2);
  ctx.fillRect(size - knotSize / 2, size - knotSize / 2, knotSize / 2, knotSize / 2);

  // 약한 밝은 섬유 질감 하이라이트
  ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
  ctx.fillRect(0, 0, size, 1.5);
  ctx.fillRect(0, 0, 1.5, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(NET_MESH_REPEAT_X, NET_MESH_REPEAT_Y);
  texture.anisotropy = 4;
  return texture;
}

// A-보드 광고판 및 관중석 페시아 그래픽 텍스처 생성
function createBannerTexture(title, subtitle, bgColor, accentColor, width = 512, height = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // 좌우 사선 포인트 스트라이프
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(54, 0);
  ctx.lineTo(28, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width - 28, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height);
  ctx.lineTo(width - 54, height);
  ctx.closePath();
  ctx.fill();

  // 상하 얇은 테두리 라인
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, width, 6);
  ctx.fillRect(0, height - 6, width, 6);

  // 대회 문구 렌더링
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 ${Math.round(height * 0.34)}px sans-serif`;
  ctx.fillText(title, width / 2, subtitle ? height * 0.42 : height * 0.52);

  if (subtitle) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `600 ${Math.round(height * 0.16)}px sans-serif`;
    ctx.fillText(subtitle, width / 2, height * 0.72);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// 바닥 매트, 체육관 마루, BWF 규격 흰색 코트 라인 생성
function buildFloors() {
  const floorGroup = new THREE.Group();
  floorGroup.name = 'courtFloors';

  // 체육관 원목 마루 바닥 (28m x 36m)
  const woodTexture = createWoodFloorTexture();
  const gymFloorGeo = new THREE.BoxGeometry(GYM_FLOOR_WIDTH, GYM_FLOOR_THICKNESS, GYM_FLOOR_LENGTH);
  const gymFloorMat = new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.62,
    metalness: 0.04,
  });
  const gymFloor = new THREE.Mesh(gymFloorGeo, gymFloorMat);
  gymFloor.position.y = GYM_FLOOR_TOP_Y - GYM_FLOOR_THICKNESS / 2;
  gymFloor.receiveShadow = true;
  floorGroup.add(gymFloor);

  // 아웃바운드 매트 (10m x 18m, 코트 그린과 대비되는 네이비블루)
  const outerMatTexture = createMatTexture(COLORS.outerMat, 10, 2026, 5, 9);
  const outerMatGeo = new THREE.BoxGeometry(OUTER_MAT_WIDTH, OUTER_MAT_THICKNESS, OUTER_MAT_LENGTH);
  const outerMatMaterial = new THREE.MeshStandardMaterial({
    map: outerMatTexture,
    roughness: 0.78,
    metalness: 0.02,
  });
  const outerMat = new THREE.Mesh(outerMatGeo, outerMatMaterial);
  outerMat.position.y = OUTER_MAT_TOP_Y - OUTER_MAT_THICKNESS / 2;
  outerMat.receiveShadow = true;
  floorGroup.add(outerMat);

  // 배드민턴 코트 매트 (6.1m x 13.4m, 윗면 y = 0)
  const courtMatTexture = createMatTexture(COLORS.courtGreen, 11, 4099, 3, 7);
  const courtMatGeo = new THREE.BoxGeometry(COURT_WIDTH, COURT_MAT_THICKNESS, COURT_LENGTH);
  const courtMatMaterial = new THREE.MeshStandardMaterial({
    map: courtMatTexture,
    roughness: 0.72,
    metalness: 0.02,
  });
  const courtMat = new THREE.Mesh(courtMatGeo, courtMatMaterial);
  courtMat.position.y = COURT_TOP_Y - COURT_MAT_THICKNESS / 2;
  courtMat.receiveShadow = true;
  floorGroup.add(courtMat);

  // BWF 규격 흰색 라인 (두께 0.04m, y = 0.004)
  const lineMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.lineWhite,
    roughness: 0.55,
    metalness: 0,
  });

  const addHorizontalLine = (z, length = COURT_WIDTH) => {
    const geo = new THREE.PlaneGeometry(length, LINE_WIDTH);
    geo.rotateX(-Math.PI / 2);
    const line = new THREE.Mesh(geo, lineMaterial);
    line.position.set(0, LINE_Y, z);
    line.receiveShadow = true;
    floorGroup.add(line);
  };

  const addVerticalLine = (x, startZ, endZ) => {
    const length = Math.abs(endZ - startZ);
    const centerZ = (startZ + endZ) / 2;
    const geo = new THREE.PlaneGeometry(LINE_WIDTH, length);
    geo.rotateX(-Math.PI / 2);
    const line = new THREE.Mesh(geo, lineMaterial);
    line.position.set(x, LINE_Y + LINE_AXIS_OFFSET, centerZ);
    line.receiveShadow = true;
    floorGroup.add(line);
  };

  const halfWidth = COURT_WIDTH / 2;
  const halfSingles = SINGLES_WIDTH / 2;
  const halfLength = COURT_LENGTH / 2;
  const halfLine = LINE_WIDTH / 2;

  // 가로 라인: 양쪽 백 바운더리(외곽 ±6.7m 일치), 복식 백 롱 서비스(±5.94m), 숏 서비스(±1.98m)
  addHorizontalLine(-(halfLength - halfLine));
  addHorizontalLine(halfLength - halfLine);
  addHorizontalLine(-BACK_LONG_SERVICE_Z);
  addHorizontalLine(BACK_LONG_SERVICE_Z);
  addHorizontalLine(-SHORT_SERVICE_Z);
  addHorizontalLine(SHORT_SERVICE_Z);

  // 세로 라인: 복식 사이드라인(외곽 ±3.05m 일치), 단식 사이드라인(외곽 ±2.59m 일치)
  addVerticalLine(-(halfWidth - halfLine), -halfLength, halfLength);
  addVerticalLine(halfWidth - halfLine, -halfLength, halfLength);
  addVerticalLine(-(halfSingles - halfLine), -halfLength, halfLength);
  addVerticalLine(halfSingles - halfLine, -halfLength, halfLength);

  // 센터 라인: 각 진영 숏 서비스 라인(±1.98m) ~ 백 바운더리 라인(±6.7m)
  addVerticalLine(0, -halfLength + halfLine, -SHORT_SERVICE_Z);
  addVerticalLine(0, SHORT_SERVICE_Z, halfLength - halfLine);

  return floorGroup;
}

// 배드민턴 네트, 좌우 지주대 및 베이스 생성
function buildNet() {
  const netGroup = new THREE.Group();
  netGroup.name = 'badmintonNet';

  const postMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.netPost,
    roughness: 0.38,
    metalness: 0.65,
  });
  const postAccentMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.netPostAccent,
    roughness: 0.32,
    metalness: 0.78,
  });
  const tapeMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.netTape,
    roughness: 0.75,
    metalness: 0.02,
  });
  const sideTapeMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.netSideTape,
    roughness: 0.85,
    metalness: 0.04,
  });

  // 좌우 지주대 (x = ±3.10m, 높이 1.55m)
  const postBaseHeight = 0.036;
  const postHeight = NET_HEIGHT - (OUTER_MAT_TOP_Y + postBaseHeight);
  const postPoleGeo = new THREE.CylinderGeometry(NET_POST_RADIUS, NET_POST_RADIUS, postHeight, 16);
  const postCapGeo = new THREE.CylinderGeometry(NET_POST_RADIUS * 1.15, NET_POST_RADIUS * 1.15, 0.022, 16);
  const basePlateGeo = new THREE.BoxGeometry(0.22, postBaseHeight, 0.34);
  const counterWeightGeo = new THREE.BoxGeometry(0.11, 0.09, 0.22);
  const ringGeo = new THREE.TorusGeometry(NET_POST_RADIUS + 0.006, 0.004, 8, 16);
  ringGeo.rotateX(Math.PI / 2);

  [-1, 1].forEach((side) => {
    const postX = side * NET_POST_X;

    const pole = new THREE.Mesh(postPoleGeo, postMaterial);
    pole.position.set(postX, OUTER_MAT_TOP_Y + postBaseHeight + postHeight / 2, 0);
    pole.castShadow = true;
    pole.receiveShadow = true;
    netGroup.add(pole);

    const cap = new THREE.Mesh(postCapGeo, postAccentMaterial);
    cap.position.set(postX, NET_HEIGHT + 0.002, 0);
    cap.castShadow = true;
    cap.receiveShadow = true;
    netGroup.add(cap);

    // 베이스 플레이트를 바깥쪽으로 살짝 치우쳐 배치해 코트 침범과 심판석 간섭을 방지
    const base = new THREE.Mesh(basePlateGeo, postMaterial);
    base.position.set(side * 3.16, OUTER_MAT_TOP_Y + postBaseHeight / 2, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    netGroup.add(base);

    const weight = new THREE.Mesh(counterWeightGeo, postAccentMaterial);
    weight.position.set(side * 3.21, OUTER_MAT_TOP_Y + postBaseHeight + 0.045, 0);
    weight.castShadow = true;
    weight.receiveShadow = true;
    netGroup.add(weight);

    // 상·하단 네트 텐션 고정 링
    [NET_BOTTOM_Y, NET_TAPE_BOTTOM_Y + NET_TAPE_HEIGHT / 2].forEach((ringY) => {
      const ring = new THREE.Mesh(ringGeo, postAccentMaterial);
      ring.position.set(postX, ringY, 0);
      netGroup.add(ring);

      const cable = createStrut(
        new THREE.Vector3(side * (NET_WIDTH / 2), ringY, 0),
        new THREE.Vector3(postX, ringY, 0),
        0.003,
        postAccentMaterial,
        6,
      );
      netGroup.add(cable);
    });
  });

  // 네트 격자 메쉬 (x: -3.05 ~ +3.05, y: 0.76 ~ 1.524m)
  const netTexture = createNetMeshTexture();
  const netMeshGeo = new THREE.PlaneGeometry(NET_WIDTH, NET_MESH_HEIGHT);
  const netMeshMat = new THREE.MeshStandardMaterial({
    map: netTexture,
    transparent: true,
    alphaTest: 0.08,
    opacity: 0.92,
    side: THREE.DoubleSide,
    roughness: 0.9,
    metalness: 0.05,
  });
  const netMesh = new THREE.Mesh(netMeshGeo, netMeshMat);
  netMesh.position.set(0, NET_BOTTOM_Y + NET_MESH_HEIGHT / 2, 0);
  netGroup.add(netMesh);

  // 상단 흰색 네트 테이프 (y: 1.524 ~ 1.55m)
  const topTapeGeo = new THREE.BoxGeometry(NET_WIDTH, NET_TAPE_HEIGHT, 0.014);
  const topTape = new THREE.Mesh(topTapeGeo, tapeMaterial);
  topTape.position.set(0, NET_TAPE_BOTTOM_Y + NET_TAPE_HEIGHT / 2, 0);
  topTape.castShadow = true;
  topTape.receiveShadow = true;
  netGroup.add(topTape);

  // 하단 테이프 및 좌우 수직 테이프
  const bottomTapeGeo = new THREE.BoxGeometry(NET_WIDTH, 0.012, 0.009);
  const bottomTape = new THREE.Mesh(bottomTapeGeo, sideTapeMaterial);
  bottomTape.position.set(0, NET_BOTTOM_Y, 0);
  netGroup.add(bottomTape);

  const sideTapeGeo = new THREE.BoxGeometry(0.022, NET_MESH_HEIGHT, 0.011);
  [-1, 1].forEach((side) => {
    const sideTape = new THREE.Mesh(sideTapeGeo, sideTapeMaterial);
    sideTape.position.set(side * (NET_WIDTH / 2 - 0.011), NET_BOTTOM_Y + NET_MESH_HEIGHT / 2, 0);
    sideTape.castShadow = true;
    netGroup.add(sideTape);
  });

  return netGroup;
}

// 개별 A-보드 광고판 생성 (양면 경사 삼각 구조)
function createABoard(length, height, depth, texture, frameMaterial) {
  const boardGroup = new THREE.Group();
  const halfDepth = depth / 2;
  const panelLength = Math.hypot(halfDepth, height);
  const tiltAngle = Math.atan2(halfDepth, height);
  const panelThickness = 0.028;

  const panelGeo = new THREE.BoxGeometry(length, panelLength, panelThickness);
  const faceMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.45,
    metalness: 0.08,
  });
  const panelMaterials = [
    frameMaterial,
    frameMaterial,
    frameMaterial,
    frameMaterial,
    faceMat,
    faceMat,
  ];

  // 앞·뒤 경사면 패널
  [-1, 1].forEach((dir) => {
    const panel = new THREE.Mesh(panelGeo, panelMaterials);
    panel.position.set(0, height / 2, dir * (halfDepth / 2));
    panel.rotation.x = -dir * tiltAngle;
    panel.castShadow = true;
    panel.receiveShadow = true;
    boardGroup.add(panel);
  });

  // 상단 힌지 캡 바
  const capGeo = new THREE.BoxGeometry(length + 0.02, 0.032, 0.045);
  const cap = new THREE.Mesh(capGeo, frameMaterial);
  cap.position.set(0, height, 0);
  cap.castShadow = true;
  cap.receiveShadow = true;
  boardGroup.add(cap);

  // 좌우 하단 연결 지지대
  [-1, 1].forEach((end) => {
    const x = end * (length / 2 - 0.14);
    const strut = createStrut(
      new THREE.Vector3(x, 0.12, -halfDepth * 0.72),
      new THREE.Vector3(x, 0.12, halfDepth * 0.72),
      0.012,
      frameMaterial,
      6,
    );
    strut.castShadow = true;
    boardGroup.add(strut);
  });

  return boardGroup;
}

// 코트 좌우/앞뒤 A-보드 광고판 세트 생성
function buildABoards() {
  const boardsGroup = new THREE.Group();
  boardsGroup.name = 'aBoards';

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.boardFrame,
    roughness: 0.5,
    metalness: 0.45,
  });

  const textures = [
    createBannerTexture('WEB ARCADE OPEN', 'BADMINTON CHAMPIONSHIP', '#0f172a', '#16a34a'),
    createBannerTexture('PRO COURT SERIES', 'BWF STANDARD ARENA', '#0f2942', '#38bdf8'),
    createBannerTexture('PLAY TO WIN', 'ARCADE WORLD TOUR', '#172554', '#22c55e'),
  ];

  // 좌우 사이드 A-보드
  [-1, 1].forEach((side, sideIndex) => {
    SIDE_BOARD_Z_POSITIONS.forEach((z, idx) => {
      const texture = textures[(idx + sideIndex) % textures.length];
      const board = createABoard(SIDE_BOARD_LENGTH, SIDE_BOARD_HEIGHT, SIDE_BOARD_DEPTH, texture, frameMaterial);
      board.position.set(side * SIDE_BOARD_X, GYM_FLOOR_TOP_Y, z);
      board.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      boardsGroup.add(board);
    });
  });

  // 앞뒤 엔드 A-보드 (카메라 시야 확보를 위해 낮은 높이로 배치)
  [-1, 1].forEach((end, endIndex) => {
    BACK_BOARD_X_POSITIONS.forEach((x, idx) => {
      const texture = textures[(idx + endIndex + 1) % textures.length];
      const board = createABoard(BACK_BOARD_LENGTH, BACK_BOARD_HEIGHT, BACK_BOARD_DEPTH, texture, frameMaterial);
      board.position.set(x, GYM_FLOOR_TOP_Y, end * BACK_BOARD_Z);
      board.rotation.y = end === 1 ? Math.PI : 0;
      boardsGroup.add(board);
    });
  });

  return boardsGroup;
}

// 한쪽(x = -3.6, z = 0) 심판석(높은 의자) 생성
function buildUmpireChair() {
  const chairGroup = new THREE.Group();
  chairGroup.name = 'umpireChair';
  chairGroup.position.set(UMPIRE_CHAIR_X, OUTER_MAT_TOP_Y, UMPIRE_CHAIR_Z);

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.umpireFrame,
    roughness: 0.38,
    metalness: 0.65,
  });
  const seatMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.umpireSeat,
    roughness: 0.68,
    metalness: 0.1,
  });
  const deskMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.umpireDesk,
    roughness: 0.48,
    metalness: 0.12,
  });

  const platformY = UMPIRE_SEAT_Y - 0.04;
  const bottomX = 0.28;
  const bottomZ = 0.32;
  const topX = 0.24;
  const topZ = 0.26;
  const legRadius = 0.018;

  // 네 모서리 다리 (지주대 베이스와 간섭하지 않도록 x 확산 폭 조정)
  const legCorners = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  legCorners.forEach(([sx, sz]) => {
    const leg = createStrut(
      new THREE.Vector3(sx * bottomX, 0, sz * bottomZ),
      new THREE.Vector3(sx * topX, platformY, sz * topZ),
      legRadius,
      frameMaterial,
      10,
    );
    leg.castShadow = true;
    leg.receiveShadow = true;
    chairGroup.add(leg);

    // 바닥 고무 패드
    const footGeo = new THREE.CylinderGeometry(0.028, 0.03, 0.018, 10);
    const foot = new THREE.Mesh(footGeo, seatMaterial);
    foot.position.set(sx * bottomX, 0.009, sz * bottomZ);
    foot.castShadow = true;
    foot.receiveShadow = true;
    chairGroup.add(foot);
  });

  // 높이에 따라 다리 좌표를 보간하는 보조 함수
  const getLegPoint = (sx, sz, y) => {
    const t = y / platformY;
    return new THREE.Vector3(
      sx * (bottomX + (topX - bottomX) * t),
      y,
      sz * (bottomZ + (topZ - bottomZ) * t),
    );
  };

  // 측면 수평 보강대 및 뒤쪽 사다리 계단 바
  [0.32, 0.64, 0.96, 1.24].forEach((rungY) => {
    // 뒤쪽(-x) 사다리 가로발
    const backRung = createStrut(getLegPoint(-1, -1, rungY), getLegPoint(-1, 1, rungY), 0.012, frameMaterial);
    backRung.castShadow = true;
    chairGroup.add(backRung);

    // 앞·양옆 수평 보강대
    if (rungY === 0.32 || rungY === 0.96) {
      [
        [getLegPoint(1, -1, rungY), getLegPoint(1, 1, rungY)],
        [getLegPoint(-1, -1, rungY), getLegPoint(1, -1, rungY)],
        [getLegPoint(-1, 1, rungY), getLegPoint(1, 1, rungY)],
      ].forEach(([start, end]) => {
        const brace = createStrut(start, end, 0.011, frameMaterial);
        brace.castShadow = true;
        chairGroup.add(brace);
      });
    }
  });

  // 발판 (코트 쪽 +x 방향)
  const footrestGeo = new THREE.BoxGeometry(0.16, 0.025, 0.56);
  const footrest = new THREE.Mesh(footrestGeo, deskMaterial);
  footrest.position.set(0.32, 1.05, 0);
  footrest.castShadow = true;
  footrest.receiveShadow = true;
  chairGroup.add(footrest);

  [
    [-1, 1],
    [1, 1],
  ].forEach(([, sz]) => {
    const signZ = sz * (topZ + 0.01);
    const support = createStrut(
      getLegPoint(1, sz, 1.05),
      new THREE.Vector3(0.33, 1.05, signZ),
      0.011,
      frameMaterial,
    );
    support.castShadow = true;
    chairGroup.add(support);
  });

  // 좌석 플랫폼
  const platformGeo = new THREE.BoxGeometry(0.56, 0.045, 0.58);
  const platform = new THREE.Mesh(platformGeo, frameMaterial);
  platform.position.set(0, platformY, 0);
  platform.castShadow = true;
  platform.receiveShadow = true;
  chairGroup.add(platform);

  // 좌석 쿠션 (플랫폼 상단에 밀착)
  const seatPanGeo = new THREE.BoxGeometry(0.46, 0.065, 0.46);
  const seatPan = new THREE.Mesh(seatPanGeo, seatMaterial);
  seatPan.position.set(0.01, platformY + 0.055, 0);
  seatPan.castShadow = true;
  seatPan.receiveShadow = true;
  chairGroup.add(seatPan);

  // 등받이 및 연결 프레임
  [-0.14, 0.14].forEach((postZ) => {
    const backPost = createStrut(
      new THREE.Vector3(-0.2, platformY + 0.02, postZ),
      new THREE.Vector3(-0.23, UMPIRE_SEAT_Y + 0.3, postZ),
      0.012,
      frameMaterial,
    );
    backPost.castShadow = true;
    chairGroup.add(backPost);
  });

  const backrestGeo = new THREE.BoxGeometry(0.06, 0.42, 0.46);
  const backrest = new THREE.Mesh(backrestGeo, seatMaterial);
  backrest.position.set(-0.22, UMPIRE_SEAT_Y + 0.28, 0);
  backrest.rotation.z = 0.12;
  backrest.castShadow = true;
  backrest.receiveShadow = true;
  chairGroup.add(backrest);

  // 양쪽 팔걸이 및 지지대
  [-1, 1].forEach((sz) => {
    const armZ = sz * 0.26;
    const armSupportFront = createStrut(
      new THREE.Vector3(0.19, platformY + 0.02, armZ),
      new THREE.Vector3(0.19, UMPIRE_SEAT_Y + 0.24, armZ),
      0.013,
      frameMaterial,
    );
    const armSupportBack = createStrut(
      new THREE.Vector3(-0.2, platformY + 0.02, armZ),
      new THREE.Vector3(-0.22, UMPIRE_SEAT_Y + 0.24, armZ),
      0.013,
      frameMaterial,
    );
    armSupportFront.castShadow = true;
    armSupportBack.castShadow = true;
    chairGroup.add(armSupportFront, armSupportBack);

    const armRestGeo = new THREE.BoxGeometry(0.48, 0.036, 0.055);
    const armRest = new THREE.Mesh(armRestGeo, frameMaterial);
    armRest.position.set(-0.01, UMPIRE_SEAT_Y + 0.25, armZ);
    armRest.castShadow = true;
    armRest.receiveShadow = true;
    chairGroup.add(armRest);
  });

  // 전면 간이 기록대 (심판 쪽으로 살짝 기울여 팔걸이 상단에 고정)
  const deskGeo = new THREE.BoxGeometry(0.2, 0.022, 0.56);
  const desk = new THREE.Mesh(deskGeo, deskMaterial);
  desk.position.set(0.21, UMPIRE_SEAT_Y + 0.285, 0);
  desk.rotation.z = 0.18;
  desk.castShadow = true;
  desk.receiveShadow = true;
  chairGroup.add(desk);

  return chairGroup;
}

// 양쪽 사이드 계단식 4단 관중석 스탠드 생성
function buildSpectatorStands() {
  const standsGroup = new THREE.Group();
  standsGroup.name = 'spectatorStands';

  const concreteMat = new THREE.MeshStandardMaterial({
    color: COLORS.standConcrete,
    roughness: 0.85,
    metalness: 0.08,
  });
  const stepEdgeMat = new THREE.MeshStandardMaterial({
    color: COLORS.standEdge,
    roughness: 0.68,
    metalness: 0.16,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: COLORS.railSteel,
    roughness: 0.35,
    metalness: 0.72,
  });
  const fasciaTexture = createBannerTexture(
    'BADMINTON ARENA',
    'INTERNATIONALLY CERTIFIED COURT',
    '#0f172a',
    '#15803d',
    1024,
    128,
  );
  const fasciaMat = new THREE.MeshStandardMaterial({
    map: fasciaTexture,
    roughness: 0.5,
    metalness: 0.12,
  });

  // 좌석 배치 좌표 계산 (통로 영역 제외)
  const seatPositions = [];
  const halfLength = STAND_LENGTH / 2 - 0.55;
  const seatCountPerRow = Math.floor((halfLength * 2) / SEAT_SPACING_Z) + 1;
  const rowStartZ = -((seatCountPerRow - 1) * SEAT_SPACING_Z) / 2;

  for (const side of [-1, 1]) {
    for (let tier = 0; tier < STAND_TIERS; tier += 1) {
      const tierHeight = (tier + 1) * STAND_STEP_HEIGHT;
      const centerX = side * (STAND_INNER_X + (tier + 0.5) * STAND_STEP_DEPTH);
      const deckTopY = GYM_FLOOR_TOP_Y + tierHeight;

      // 계단식 구조물 블록
      const tierGeo = new THREE.BoxGeometry(STAND_STEP_DEPTH, tierHeight, STAND_LENGTH);
      const tierMesh = new THREE.Mesh(tierGeo, concreteMat);
      tierMesh.position.set(centerX, GYM_FLOOR_TOP_Y + tierHeight / 2, 0);
      tierMesh.castShadow = true;
      tierMesh.receiveShadow = true;
      standsGroup.add(tierMesh);

      // 각 단 전면 엣지 트림 라인
      const edgeGeo = new THREE.BoxGeometry(0.06, 0.03, STAND_LENGTH);
      const edgeMesh = new THREE.Mesh(edgeGeo, stepEdgeMat);
      edgeMesh.position.set(side * (STAND_INNER_X + tier * STAND_STEP_DEPTH + 0.03), deckTopY + 0.015, 0);
      edgeMesh.receiveShadow = true;
      standsGroup.add(edgeMesh);

      // 통로 중간 계단 발판 (각 단 앞쪽에 노출되도록 배치)
      STAND_AISLE_Z_LIST.forEach((aisleZ) => {
        const halfStepDepth = 0.36;
        const halfStepHeight = STAND_STEP_HEIGHT * 0.5;
        const halfStepGeo = new THREE.BoxGeometry(halfStepDepth, halfStepHeight, 1.05);
        const halfStep = new THREE.Mesh(halfStepGeo, stepEdgeMat);
        halfStep.position.set(
          side * (STAND_INNER_X + tier * STAND_STEP_DEPTH - halfStepDepth / 2),
          deckTopY - STAND_STEP_HEIGHT + halfStepHeight / 2,
          aisleZ,
        );
        halfStep.castShadow = true;
        halfStep.receiveShadow = true;
        standsGroup.add(halfStep);
      });

      // 개별 좌석 좌표 수집
      for (let idx = 0; idx < seatCountPerRow; idx += 1) {
        const z = rowStartZ + idx * SEAT_SPACING_Z;
        const isAisle = STAND_AISLE_Z_LIST.some((aisleZ) => Math.abs(z - aisleZ) < STAND_AISLE_HALF_WIDTH);
        if (!isAisle) {
          seatPositions.push({
            side,
            tier,
            x: side * (STAND_INNER_X + (tier + 0.58) * STAND_STEP_DEPTH),
            y: deckTopY,
            z,
          });
        }
      }
    }

    // 1단 전면 대회 페시아 배너
    const fasciaGeo = new THREE.PlaneGeometry(STAND_LENGTH - 0.6, STAND_STEP_HEIGHT * 0.82);
    const fascia = new THREE.Mesh(fasciaGeo, fasciaMat);
    fascia.position.set(side * (STAND_INNER_X - 0.012), GYM_FLOOR_TOP_Y + STAND_STEP_HEIGHT * 0.5, 0);
    fascia.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    fascia.receiveShadow = true;
    standsGroup.add(fascia);

    // 전면 낮은 안전 난간 (통로 위치는 개방해 계단과 자연스럽게 연결)
    const frontRailX = side * (STAND_INNER_X + 0.08);
    const frontRailBaseY = GYM_FLOOR_TOP_Y + STAND_STEP_HEIGHT;
    const frontRailTopY = frontRailBaseY + 0.55;
    const railSegments = [
      [-STAND_LENGTH / 2 + 0.2, STAND_AISLE_Z_LIST[0] - STAND_AISLE_HALF_WIDTH],
      [STAND_AISLE_Z_LIST[0] + STAND_AISLE_HALF_WIDTH, STAND_AISLE_Z_LIST[1] - STAND_AISLE_HALF_WIDTH],
      [STAND_AISLE_Z_LIST[1] + STAND_AISLE_HALF_WIDTH, STAND_LENGTH / 2 - 0.2],
    ];
    railSegments.forEach(([segStart, segEnd]) => {
      const topBar = createStrut(
        new THREE.Vector3(frontRailX, frontRailTopY, segStart),
        new THREE.Vector3(frontRailX, frontRailTopY, segEnd),
        0.022,
        railMat,
      );
      topBar.castShadow = true;
      standsGroup.add(topBar);

      const postCount = segEnd - segStart > 6.5 ? 2 : 1;
      for (let i = 0; i <= postCount; i += 1) {
        const postZ = segStart + (i / postCount) * (segEnd - segStart);
        const post = createStrut(
          new THREE.Vector3(frontRailX, frontRailBaseY, postZ),
          new THREE.Vector3(frontRailX, frontRailTopY, postZ),
          0.018,
          railMat,
        );
        post.castShadow = true;
        standsGroup.add(post);
      }
    });

    // 최상단 후면 안전 벽체 및 상단 난간
    const backX = side * (STAND_INNER_X + STAND_TIERS * STAND_STEP_DEPTH);
    const topDeckY = GYM_FLOOR_TOP_Y + STAND_TIERS * STAND_STEP_HEIGHT;
    const backWallHeight = 0.88;
    const backWallGeo = new THREE.BoxGeometry(0.14, backWallHeight, STAND_LENGTH);
    const backWall = new THREE.Mesh(backWallGeo, concreteMat);
    backWall.position.set(backX - side * 0.07, topDeckY + backWallHeight / 2, 0);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    standsGroup.add(backWall);

    const backTopRail = createStrut(
      new THREE.Vector3(backX - side * 0.07, topDeckY + backWallHeight + 0.06, -STAND_LENGTH / 2),
      new THREE.Vector3(backX - side * 0.07, topDeckY + backWallHeight + 0.06, STAND_LENGTH / 2),
      0.022,
      railMat,
    );
    standsGroup.add(backTopRail);

    // 양끝 경사 안전 난간
    [-1, 1].forEach((end) => {
      const endZ = end * (STAND_LENGTH / 2 - 0.1);
      const startPoint = new THREE.Vector3(frontRailX, frontRailTopY, endZ);
      const endPoint = new THREE.Vector3(backX - side * 0.07, topDeckY + backWallHeight + 0.06, endZ);
      const sideRail = createStrut(startPoint, endPoint, 0.022, railMat);
      sideRail.castShadow = true;
      standsGroup.add(sideRail);
    });
  }

  // InstancedMesh로 좌판과 등받이 렌더링 (드로우콜 최소화)
  const seatMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.55,
    metalness: 0.08,
  });
  const seatPanGeo = new THREE.BoxGeometry(0.38, 0.08, 0.44);
  const seatBackGeo = new THREE.BoxGeometry(0.08, 0.36, 0.44);
  const seatPans = new THREE.InstancedMesh(seatPanGeo, seatMat, seatPositions.length);
  const seatBacks = new THREE.InstancedMesh(seatBackGeo, seatMat, seatPositions.length);
  seatPans.castShadow = true;
  seatPans.receiveShadow = true;
  seatBacks.castShadow = true;
  seatBacks.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorPrimary = new THREE.Color(COLORS.seatPrimary);
  const colorSecondary = new THREE.Color(COLORS.seatSecondary);
  const colorAccent = new THREE.Color(COLORS.seatAccent);

  seatPositions.forEach((seat, index) => {
    const facing = seat.side === 1 ? -1 : 1;
    // 단별 색상 밴드 패턴
    let seatColor = colorPrimary;
    if (seat.tier === 1) {
      seatColor = colorSecondary;
    } else if (seat.tier === 3) {
      seatColor = colorAccent;
    }

    dummy.position.set(seat.x, seat.y + 0.08, seat.z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    seatPans.setMatrixAt(index, dummy.matrix);
    seatPans.setColorAt(index, seatColor);

    dummy.position.set(seat.x - facing * 0.16, seat.y + 0.28, seat.z);
    dummy.rotation.set(0, 0, facing * 0.08);
    dummy.updateMatrix();
    seatBacks.setMatrixAt(index, dummy.matrix);
    seatBacks.setColorAt(index, seatColor);
  });

  seatPans.instanceMatrix.needsUpdate = true;
  seatBacks.instanceMatrix.needsUpdate = true;
  if (seatPans.instanceColor) {
    seatPans.instanceColor.needsUpdate = true;
  }
  if (seatBacks.instanceColor) {
    seatBacks.instanceColor.needsUpdate = true;
  }
  standsGroup.add(seatPans, seatBacks);

  return standsGroup;
}

// 체육관 천장 조명 트러스 및 LED 투광기 시각 모델 생성
function buildCeilingLights() {
  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'ceilingLights';

  const trussMat = new THREE.MeshStandardMaterial({
    color: COLORS.trussMetal,
    roughness: 0.42,
    metalness: 0.72,
  });
  const housingMat = new THREE.MeshStandardMaterial({
    color: COLORS.lightHousing,
    roughness: 0.5,
    metalness: 0.6,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: COLORS.lightGlow,
    emissive: COLORS.lightGlow,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0,
  });

  const halfLen = CEILING_TRUSS_LENGTH / 2;
  const trussHeight = 0.36;
  const trussWidth = 0.32;

  [-1, 1].forEach((side) => {
    const baseX = side * CEILING_TRUSS_X;

    // 양쪽 메인 트러스 4개 세로 레일
    [
      [-trussWidth / 2, 0],
      [trussWidth / 2, 0],
      [-trussWidth / 2, trussHeight],
      [trussWidth / 2, trussHeight],
    ].forEach(([dx, dy]) => {
      const rail = createStrut(
        new THREE.Vector3(baseX + dx, CEILING_TRUSS_Y + dy, -halfLen),
        new THREE.Vector3(baseX + dx, CEILING_TRUSS_Y + dy, halfLen),
        0.025,
        trussMat,
      );
      lightsGroup.add(rail);
    });

    // 트러스 간격 링 및 천장 서스펜션 와이어 (좌우 대칭 간격)
    const trussBayCount = 6;
    for (let i = 0; i <= trussBayCount; i += 1) {
      const z = -halfLen + (i / trussBayCount) * CEILING_TRUSS_LENGTH;
      const bottomTie = createStrut(
        new THREE.Vector3(baseX - trussWidth / 2, CEILING_TRUSS_Y, z),
        new THREE.Vector3(baseX + trussWidth / 2, CEILING_TRUSS_Y, z),
        0.015,
        trussMat,
        6,
      );
      const topTie = createStrut(
        new THREE.Vector3(baseX - trussWidth / 2, CEILING_TRUSS_Y + trussHeight, z),
        new THREE.Vector3(baseX + trussWidth / 2, CEILING_TRUSS_Y + trussHeight, z),
        0.015,
        trussMat,
        6,
      );
      const leftPost = createStrut(
        new THREE.Vector3(baseX - trussWidth / 2, CEILING_TRUSS_Y, z),
        new THREE.Vector3(baseX - trussWidth / 2, CEILING_TRUSS_Y + trussHeight, z),
        0.015,
        trussMat,
        6,
      );
      const rightPost = createStrut(
        new THREE.Vector3(baseX + trussWidth / 2, CEILING_TRUSS_Y, z),
        new THREE.Vector3(baseX + trussWidth / 2, CEILING_TRUSS_Y + trussHeight, z),
        0.015,
        trussMat,
        6,
      );
      lightsGroup.add(bottomTie, topTie, leftPost, rightPost);

      // 천장 앵커로 올라가는 고정 와이어
      if (i === 1 || i === 3 || i === 5) {
        const wire = createStrut(
          new THREE.Vector3(baseX, CEILING_TRUSS_Y + trussHeight, z),
          new THREE.Vector3(baseX, CEILING_ANCHOR_Y, z),
          0.014,
          trussMat,
          6,
        );
        lightsGroup.add(wire);
      }
    }

    // 코트 중앙을 향하도록 살짝 기울어진 LED 조명 바 모듈
    const housingGeo = new THREE.BoxGeometry(0.46, 0.08, 1.5);
    const panelGeo = new THREE.PlaneGeometry(0.38, 1.4);
    panelGeo.rotateX(Math.PI / 2);

    [-7.2, -3.6, 0, 3.6, 7.2].forEach((z) => {
      const fixtureGroup = new THREE.Group();
      fixtureGroup.position.set(baseX, CEILING_TRUSS_Y - 0.14, z);
      fixtureGroup.rotation.z = side * -0.26;

      const housing = new THREE.Mesh(housingGeo, housingMat);
      const panel = new THREE.Mesh(panelGeo, glowMat);
      panel.position.y = -0.042;
      fixtureGroup.add(housing, panel);
      lightsGroup.add(fixtureGroup);
    });
  });

  // 좌우 트러스 간 횡방향 크로스 브레이스
  CEILING_BRACE_Z_LIST.forEach((z) => {
    const crossBar = createStrut(
      new THREE.Vector3(-CEILING_TRUSS_X, CEILING_TRUSS_Y + trussHeight, z),
      new THREE.Vector3(CEILING_TRUSS_X, CEILING_TRUSS_Y + trussHeight, z),
      0.024,
      trussMat,
    );
    lightsGroup.add(crossBar);
  });

  return lightsGroup;
}

/**
 * BWF 표준 규격 배드민턴 경기장 3D 모델을 생성한다.
 * 바닥 기준은 y = 0, 코트 중앙은 (0, 0, 0), 네트는 z = 0을 가로지른다.
 * @returns {{ group: THREE.Group, bounds: { width: number, length: number, netHeight: number } }}
 */
export function createCourtModel() {
  const group = new THREE.Group();
  group.name = 'badmintonCourt';

  group.add(buildFloors());
  group.add(buildNet());
  group.add(buildABoards());
  group.add(buildUmpireChair());
  group.add(buildSpectatorStands());
  group.add(buildCeilingLights());

  return {
    group,
    bounds: {
      width: COURT_WIDTH,
      length: COURT_LENGTH,
      netHeight: NET_HEIGHT,
    },
  };
}
