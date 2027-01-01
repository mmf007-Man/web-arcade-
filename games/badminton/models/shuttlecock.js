import * as THREE from 'https://esm.sh/three@0.170.0';

// 셔틀콕 기하 비율 및 외형 상수 (로컬 단위 기준, 기본 2.4배 스케일 적용)
const CORK_RADIUS = 0.015;
const CORK_CYLINDER_HEIGHT = 0.011;
const CORK_BASE_Y = -0.012;
const BAND_HEIGHT = 0.0032;
const FEATHER_COUNT = 16;
const SKIRT_BASE_RADIUS = 0.0135;
const SKIRT_TOP_RADIUS = 0.034;
const SKIRT_HEIGHT = 0.058;
const FEATHER_WIDTH_BOTTOM = 0.0042;
const FEATHER_WIDTH_TOP = 0.0105;
const FEATHER_THICKNESS = 0.0012;
const STEM_RADIUS = 0.00085;
const RING_TUBE_RADIUS = 0.0009;
const RING_HEIGHT_RATIOS = [0.24, 0.56];

const COLOR_CORK = 0xf8fafc;
const COLOR_BAND = 0xdc2626;
const COLOR_FEATHER = 0xffffff;
const COLOR_RING = 0xe2e8f0;

/**
 * 깃털 날개 1개의 테이퍼드 지오메트리를 생성한다.
 * 아래쪽은 좁고 위쪽은 넓으며 끝단이 살짝 둥근 형태를 만든다.
 * @returns {THREE.BufferGeometry} 깃털 날개 지오메트리
 */
function createFeatherBladeGeometry() {
  const halfBottom = FEATHER_WIDTH_BOTTOM * 0.5;
  const halfTop = FEATHER_WIDTH_TOP * 0.5;
  const bladeLength = SKIRT_HEIGHT * 0.72;

  const shape = new THREE.Shape();
  shape.moveTo(-halfBottom, 0);
  shape.lineTo(-halfTop, bladeLength * 0.84);
  shape.quadraticCurveTo(0, bladeLength * 1.06, halfTop, bladeLength * 0.84);
  shape.lineTo(halfBottom, 0);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: FEATHER_THICKNESS,
    bevelEnabled: false,
    curveSegments: 6,
  });
  // 두께 중심을 Z=0에 맞추어 대칭 회전 시 오차가 없도록 보정
  geometry.translate(0, 0, -FEATHER_THICKNESS * 0.5);
  return geometry;
}

/**
 * 코르크 머리와 16개 깃털 스커트, 보강 링 2개로 구성된 3D 셔틀콕 모델을 생성한다.
 * @param {number} [scale=2.4] 게임 내 시인성을 위한 전체 스케일 배율
 * @returns {{ group: THREE.Group }} 셔틀콕 루트 그룹 객체
 */
export function createShuttlecockModel(scale = 2.4) {
  const group = new THREE.Group();
  group.name = 'shuttlecock';

  const corkMaterial = new THREE.MeshStandardMaterial({
    color: COLOR_CORK,
    roughness: 0.65,
    metalness: 0.04,
  });

  const bandMaterial = new THREE.MeshStandardMaterial({
    color: COLOR_BAND,
    roughness: 0.42,
    metalness: 0.08,
  });

  const featherMaterial = new THREE.MeshStandardMaterial({
    color: COLOR_FEATHER,
    roughness: 0.52,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: COLOR_RING,
    roughness: 0.5,
    metalness: 0.05,
  });

  // 1. 코르크 머리: 하단 흰색 반구 + 상단 짧은 원통 + 상단 띠(빨간색 얇은 링)
  const hemiGeo = new THREE.SphereGeometry(
    CORK_RADIUS,
    24,
    14,
    0,
    Math.PI * 2,
    Math.PI * 0.5,
    Math.PI * 0.5
  );
  const hemiMesh = new THREE.Mesh(hemiGeo, corkMaterial);
  hemiMesh.position.y = CORK_BASE_Y;
  hemiMesh.castShadow = true;
  hemiMesh.receiveShadow = true;
  group.add(hemiMesh);

  const cylGeo = new THREE.CylinderGeometry(
    CORK_RADIUS,
    CORK_RADIUS,
    CORK_CYLINDER_HEIGHT,
    24
  );
  const cylMesh = new THREE.Mesh(cylGeo, corkMaterial);
  cylMesh.position.y = CORK_BASE_Y + CORK_CYLINDER_HEIGHT * 0.5;
  cylMesh.castShadow = true;
  cylMesh.receiveShadow = true;
  group.add(cylMesh);

  const corkTopY = CORK_BASE_Y + CORK_CYLINDER_HEIGHT;
  const bandGeo = new THREE.CylinderGeometry(
    CORK_RADIUS * 1.025,
    CORK_RADIUS * 1.025,
    BAND_HEIGHT,
    24
  );
  const bandMesh = new THREE.Mesh(bandGeo, bandMaterial);
  bandMesh.position.y = corkTopY - BAND_HEIGHT * 0.5;
  bandMesh.castShadow = true;
  bandMesh.receiveShadow = true;
  group.add(bandMesh);

  // 2. 깃털 스커트: 16개의 깃털(깃대 + 깃털 날개)을 원뿔형으로 기울여 배치
  const radialDiff = SKIRT_TOP_RADIUS - SKIRT_BASE_RADIUS;
  const slantLength = Math.hypot(radialDiff, SKIRT_HEIGHT);
  const tiltAngle = Math.atan2(radialDiff, SKIRT_HEIGHT);

  const stemGeo = new THREE.CylinderGeometry(STEM_RADIUS * 0.85, STEM_RADIUS, slantLength, 6);
  const bladeGeo = createFeatherBladeGeometry();

  for (let i = 0; i < FEATHER_COUNT; i += 1) {
    const theta = (i / FEATHER_COUNT) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = theta;

    // 깃털이 코르크 윗면 테두리에서 바깥쪽(+Z 방향)으로 기울어지도록 배치
    const anchor = new THREE.Group();
    anchor.position.set(0, corkTopY, SKIRT_BASE_RADIUS);
    anchor.rotation.x = tiltAngle;
    // 인접 깃털이 자연스럽게 겹치도록 미세한 비틀림 각도 부여
    anchor.rotation.y = 0.14;

    const stemMesh = new THREE.Mesh(stemGeo, featherMaterial);
    stemMesh.position.y = slantLength * 0.5;
    stemMesh.castShadow = true;
    anchor.add(stemMesh);

    const bladeMesh = new THREE.Mesh(bladeGeo, featherMaterial);
    bladeMesh.position.y = slantLength * 0.28;
    bladeMesh.castShadow = true;
    bladeMesh.receiveShadow = true;
    anchor.add(bladeMesh);

    pivot.add(anchor);
    group.add(pivot);
  }

  // 3. 안쪽 보강 링 2개 (실제 셔틀콕 실타래 감김 디테일)
  for (let i = 0; i < RING_HEIGHT_RATIOS.length; i += 1) {
    const ratio = RING_HEIGHT_RATIOS[i];
    const ringY = corkTopY + SKIRT_HEIGHT * ratio;
    const ringRadius = SKIRT_BASE_RADIUS + radialDiff * ratio - RING_TUBE_RADIUS * 0.4;

    const ringGeo = new THREE.TorusGeometry(ringRadius, RING_TUBE_RADIUS, 8, 32);
    const ringMesh = new THREE.Mesh(ringGeo, ringMaterial);
    ringMesh.rotation.x = Math.PI * 0.5;
    ringMesh.position.y = ringY;
    ringMesh.castShadow = true;
    group.add(ringMesh);
  }

  group.scale.setScalar(scale);

  return { group };
}
