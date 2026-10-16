// flight.js — 비행 보조: 가장 가까운 천체까지 거리, 카메라(1인칭 조종석), 행성 충돌
// - 항행 모드는 없앰: 다른 행성은 조준해서 착륙 팝업([L])으로 이동

// ================= 1. 상수 =================
const planetMargin2 = 8; // [변수] planetMargin2: 천체 표면에서 이만큼 안으로는 못 들어감(행성 충돌 거리)
// ================= 2. 가장 가까운 천체 =================
function nearestSurfaceDist2() { // [함수] nearestSurfaceDist2: 가장 가까운 천체 표면까지 거리
  let nearest2 = Infinity; // [변수] nearest2: 지금까지 찾은 최소 거리
  solarBodies2.forEach((nb2) => { if (!nb2.mesh.visible) return; nearest2 = Math.min(nearest2, ship2.position.distanceTo(nb2.mesh.position) - nb2.radius); }); // [변수] nb2: 천체 하나 / 표면까지 거리 비교(화면에 없는 천체는 제외)
  return nearest2; // 결과
} // nearestSurfaceDist2 끝


// ================= 5. 행성 충돌(통과 방지) =================
const planetPush2 = new THREE.Vector3(); // [변수] planetPush2: 천체 중심 → 우주선 방향 계산용
function pushOutOfPlanets2() { // [함수] pushOutOfPlanets2: 우주선이 천체 안으로 들어가지 못하게 밀어냄
  solarBodies2.forEach((pb2) => { // [변수] pb2: 천체 하나
    if (!pb2.mesh.visible) return; // 화면에 없는 천체는 부딪히지 않음
    planetPush2.copy(ship2.position).sub(pb2.mesh.position); // 천체 중심 → 우주선
    const limit3 = pb2.radius + planetMargin2; // [변수] limit3: 이 거리보다 가까우면 표면에 닿은 것
    const pd2 = planetPush2.length(); // [변수] pd2: 천체 중심까지 거리
    if (pd2 >= limit3 || pd2 === 0) return; // 닿지 않았으면 끝
    planetPush2.divideScalar(pd2); // 길이 1로
    ship2.position.copy(pb2.mesh.position).addScaledVector(planetPush2, limit3); // 표면 밖으로 밀어냄
    const inward2 = velocity2.dot(planetPush2); // [변수] inward2: 천체 쪽으로 파고드는 속도
    if (inward2 < 0) velocity2.addScaledVector(planetPush2, -inward2); // 파고드는 속도 제거(표면을 따라 미끄러짐)
  }); // 천체 끝
} // pushOutOfPlanets2 끝

// ================= 6. 카메라 따라가기 =================
function updateCamera2(camStep2) { // [함수] updateCamera2: 카메라를 조종석(우주선 위치·방향)에 붙임 / [변수] camStep2: 프레임 시간(지금은 사용 안 함)
  camera2.position.copy(ship2.position); // 조종석 = 우주선 위치
  camera2.quaternion.copy(ship2.quaternion); // 우주선이 보는 방향 그대로
} // updateCamera2 끝
