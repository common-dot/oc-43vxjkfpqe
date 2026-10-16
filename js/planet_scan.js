// planet_scan.js — 조준선 근처 행성(태양·달 포함) 찾기 → 왼쪽에 행성 정보를 쓰레기 데이터와 같은 타이핑 효과로 표시

const planetPanel2 = document.getElementById('planetScan2'); // [변수] planetPanel2: 행성 정보 창 요소(화면 왼쪽, 쓰레기 창과 좌우 대칭)
const planetNameEl2 = document.getElementById('planetName2'); // [변수] planetNameEl2: 행성 이름 줄 요소
const planetGasTitle2 = document.getElementById('planetGasTitle2'); // [변수] planetGasTitle2: 대기(또는 구성) 제목 요소
const planetGasList2 = document.getElementById('planetGasList2'); // [변수] planetGasList2: 대기 성분 목록 요소
const planetPropList2 = document.getElementById('planetPropList2'); // [변수] planetPropList2: 기본 정보 목록 요소
const planetLoc2 = document.getElementById('planetLoc2'); // [변수] planetLoc2: 현재 위치 칸(실시간)
const planetDist2 = document.getElementById('planetDist2'); // [변수] planetDist2: 거리 칸(실시간)
const planetCampList2 = document.getElementById('planetCampList2'); // [변수] planetCampList2: 추천 기지 목록 요소
const planetAimTol2 = 0.035; // [변수] planetAimTol2: 조준 허용 각도(라디안, 약 2도) — 멀리 있어 작게 보이는 행성도 잡히게
const planetAimDir2 = new THREE.Vector3(); // [변수] planetAimDir2: 카메라가 바라보는 방향
const planetToBody2 = new THREE.Vector3(); // [변수] planetToBody2: 카메라 → 천체 중심 방향
let planetShown2 = null; // [변수] planetShown2: 지금 창에 보이는 천체
let planetTyped2 = null; // [변수] planetTyped2: 마지막으로 타이핑을 시작한 천체(같은 천체로 돌아오면 이어서)
let planetTypeTargets2 = []; // [변수] planetTypeTargets2: 타이핑 중인 글자 칸 목록
let planetTypeStart2 = 0; // [변수] planetTypeStart2: 타이핑 시작 시각(밀리초)

function updatePlanetScan2() { // [함수] updatePlanetScan2: 조준선 방향에 있는 천체를 찾아 정보 창을 갱신
  planetAimDir2.set(0, 0, -1).applyQuaternion(camera2.quaternion); // 카메라 정면 방향 구하기
  let bestBody2 = null; // [변수] bestBody2: 가장 잘 조준된 천체
  let bestOff2 = Infinity; // [변수] bestOff2: 지금까지 찾은 '천체 가장자리에서 벗어난 각도' 최소값
  const scanBodies2 = typeof bhEntry2 !== 'undefined' && blackHoleOn2 && !warpPhase2 ? solarBodies2.concat([bhEntry2]) : solarBodies2; // [변수] scanBodies2: 조준 검사 대상(블랙홀이 나타나 있으면 블랙홀도 포함 — warp.js)
  scanBodies2.forEach((entry4) => { // [변수] entry4: 천체 하나
    if (!entry4.mesh.visible) return; // 그리지 않는(먼) 천체는 조준 대상에서 제외
    planetToBody2.copy(entry4.mesh.position).sub(camera2.position); // 카메라 → 천체 중심
    const bodyDist2 = planetToBody2.length(); // [변수] bodyDist2: 천체 중심까지 거리
    const sizeAngle2 = Math.asin(Math.min(1, entry4.radius / bodyDist2)); // [변수] sizeAngle2: 화면에서 천체가 차지하는 반지름 각도
    const offAngle2 = planetAimDir2.angleTo(planetToBody2) - sizeAngle2; // [변수] offAngle2: 조준선이 천체 가장자리에서 벗어난 각도(0 이하면 천체 위)
    if (offAngle2 <= planetAimTol2 && offAngle2 < bestOff2) { bestOff2 = offAngle2; bestBody2 = entry4; } // 허용 범위 안에서 가장 가까운 것 선택
  }); // 천체 검사 끝
  if (bestBody2 === planetShown2) return; // 그대로면 할 일 없음
  planetShown2 = bestBody2; // 표시 대상 갱신
  if (!bestBody2) { planetPanel2.style.display = 'none'; return; } // 없으면 창만 숨김(타이핑 진행은 그대로)
  if (bestBody2 === planetTyped2) { planetPanel2.style.display = 'block'; return; } // 같은 천체로 돌아오면 이어서 표시
  planetTyped2 = bestBody2; // 새 천체 → 타이핑 대상 교체
  const bodyInfo2 = bestBody2.info; // [변수] bodyInfo2: 천체 데이터
  planetPanel2.classList.toggle('bhData2', !!bodyInfo2.mystery); // 블랙홀이면 글자를 주황색으로(hud.css)
  planetNameEl2.dataset.full = `${bodyInfo2.ko} · ${bodyInfo2.en}`; // 이름 줄(예: 지구 · EARTH)
  planetGasTitle2.dataset.full = bodyInfo2.gasTitle; // 대기/구성 제목
  planetGasList2.innerHTML = bodyInfo2.gas.map((gasRow2) => `<div class="scanRow2"><span data-full="${gasRow2[0]}"></span><span data-full="${gasRow2[1]}"></span></div>`).join(''); // [변수] gasRow2: 대기 성분 한 줄 / 성분 줄(글자는 비워 둠)
  planetPropList2.innerHTML = bodyInfo2.props.map((propRow2) => `<div class="scanRow2"><span data-full="${propRow2[0]}"></span><span data-full="${propRow2[1]}"></span></div>`).join(''); // [변수] propRow2: 정보 한 줄 / 정보 줄(글자는 비워 둠)
  const campInfo2 = baseCampPick2[bodyInfo2.id] || ['none', '-']; // [변수] campInfo2: [추천 기지 종류, 환경 요인]
  const campType2 = baseCampTypes2[campInfo2[0]]; // [변수] campType2: 추천 기지 종류 정보
  planetCampList2.innerHTML = (bodyInfo2.mystery ? [['추천 기지', '???'], ['기지 유형', '??'], ['환경 요인', '?']] : [['추천 기지', campType2.name], ['기지 유형', campType2.tag], ['환경 요인', campInfo2[1]]]).map((campRow2) => `<div class="scanRow2"><span data-full="${campRow2[0]}"></span><span data-full="${campRow2[1]}"></span></div>`).join(''); // [변수] campRow2: 추천 기지 한 줄 / 줄 만들기(블랙홀은 물음표)
  updatePlanetLive2(); // 위치·거리 글자를 먼저 채워 둠(타이핑이 이 글자를 사용)
  planetTypeTargets2 = Array.from(planetPanel2.querySelectorAll('[data-full]')); // 타이핑할 칸 전부(이전 타이핑은 여기서 중단)
  planetTypeTargets2.forEach((cell4) => { cell4.textContent = ''; }); // [변수] cell4: 칸 하나 / 비우기
  planetTypeStart2 = performance.now(); // 타이핑 시작 시각
  planetPanel2.style.display = 'block'; // 창 보이기
} // updatePlanetScan2 끝

function updatePlanetTyping2() { // [함수] updatePlanetTyping2: 모든 칸을 동시에 1초 동안 한 글자씩 채움(쓰레기 데이터와 같은 효과)
  if (planetTypeTargets2.length === 0) return; // 할 게 없으면 끝
  const planetProgress2 = Math.min(1, (performance.now() - planetTypeStart2) / typeDuration2); // [변수] planetProgress2: 진행률(0~1), 시간은 쓰레기와 같은 1초
  planetTypeTargets2.forEach((cell5) => { const full3 = cell5.dataset.full; cell5.textContent = full3.slice(0, Math.ceil(full3.length * planetProgress2)); }); // [변수] cell5: 칸 하나, full3: 전체 글자 / 진행률만큼 표시
  if (planetProgress2 >= 1) planetTypeTargets2 = []; // 다 채웠으면 종료
} // updatePlanetTyping2 끝

function describeLocation2() { // [함수] describeLocation2: 내가 지금 있는 곳을 말로 표현(예: 지구 궤도, 화성 근처, 행성 간 공간)
  let nearBody2 = null; // [변수] nearBody2: 가장 가까운 천체
  let nearAlt2 = Infinity; // [변수] nearAlt2: 그 천체 표면까지 높이
  solarBodies2.forEach((lb2) => { if (!lb2.mesh.visible) return; const alt3 = ship2.position.distanceTo(lb2.mesh.position) - lb2.radius; if (alt3 < nearAlt2) { nearAlt2 = alt3; nearBody2 = lb2; } }); // [변수] lb2: 천체 하나, alt3: 표면까지 높이 / 가장 가까운 천체 찾기(화면에 없는 천체 제외)
  const nearZone2 = debrisZones2[nearBody2.info.id]; // [변수] nearZone2: 그 천체의 궤도 지대 설정(debris_spawn.js)
  if (nearZone2 && nearAlt2 <= nearZone2[1]) return `${nearBody2.info.ko} 궤도`; // 궤도 지대 안
  if (nearAlt2 <= nearBody2.radius * 8) return `${nearBody2.info.ko} 근처`; // 가까운 곳
  return '행성 간 공간'; // 그 밖
} // describeLocation2 끝

function updatePlanetLive2() { // [함수] updatePlanetLive2: 현재 위치·거리 칸을 매 프레임 갱신
  if (!planetTyped2) return; // 정보 창에 천체가 없으면 할 일 없음
  planetLoc2.dataset.full = planetTyped2.info.mystery ? '??' : describeLocation2(); // 현재 위치 글자(블랙홀은 물음표)
  planetDist2.dataset.full = planetTyped2.info.mystery ? '???' : toAU2(Math.max(0, ship2.position.distanceTo(planetTyped2.mesh.position) - planetTyped2.radius)); // 이 천체 표면까지 거리(AU)
  if (planetTypeTargets2.length === 0) { planetLoc2.textContent = planetLoc2.dataset.full; planetDist2.textContent = planetDist2.dataset.full; } // 타이핑이 끝났으면 바로 표시(타이핑 중엔 타이핑이 이 글자를 사용)
} // updatePlanetLive2 끝
