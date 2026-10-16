// scan.js — 조준선 근처 쓰레기 찾기(데이터 표시용·수거용 구분), 데이터 타이핑 효과

// ================= 10-2. 정중앙 조준 → 성분 분석 =================
const scanRay2 = new THREE.Raycaster(); // [변수] scanRay2: 화면 정중앙에서 앞으로 쏘는 보이지 않는 광선
scanRay2.far = spawnRadius2; // 광선 최대 거리(쓰레기 존재 반경까지)
const screenCenter2 = new THREE.Vector2(0, 0); // [변수] screenCenter2: 화면 정중앙 좌표(-1~1 기준에서 0,0)
const scanPanel2 = document.getElementById('scan2'); // [변수] scanPanel2: 성분 분석 창 요소
const scanInfo2 = document.getElementById('scanInfo2'); // [변수] scanInfo2: 크기·무게·연식 목록 요소
const scanList2 = document.getElementById('scanList2'); // [변수] scanList2: 성분 목록 요소
let typeTargets2 = []; // [변수] typeTargets2: 지금 타이핑 중인 글자 칸 목록
let typeStart2 = 0; // [변수] typeStart2: 타이핑 시작 시각(밀리초)
const typeDuration2 = 1000; // [변수] typeDuration2: 타이핑이 끝나기까지 걸리는 시간(1초)

function updateTyping2() { // [함수] updateTyping2: 모든 칸을 동시에 같은 비율로 한 글자씩 채움(1초에 전부 완성)
  if (typeTargets2.length === 0) return; // 타이핑할 게 없으면 끝
  const typeProgress2 = Math.min(1, (performance.now() - typeStart2) / typeDuration2); // [변수] typeProgress2: 진행률(0~1)
  typeTargets2.forEach((cell3) => { const full2 = cell3.dataset.full; cell3.textContent = full2.slice(0, Math.ceil(full2.length * typeProgress2)); }); // [변수] cell3: 칸 하나, full2: 그 칸의 전체 글자 / 진행률만큼 앞에서부터 잘라 표시
  if (typeProgress2 >= 1) typeTargets2 = []; // 다 채웠으면 타이핑 종료
} // updateTyping2 끝

function scanDistText2(dt2) { // [함수] scanDistText2: 내 우주선과 쓰레기 사이 거리 글자(표면 사이, AU 척도) / [변수] dt2: 쓰레기
  return toAU2(Math.max(0, dt2.position.distanceTo(ship2.position) - dt2.userData.radius - shipRadius2)); // 수거 거리와 같은 기준(solar.js의 toAU2)
} // scanDistText2 끝

function updateScanDist2() { // [함수] updateScanDist2: 쓰레기 데이터의 거리 줄을 매 프레임 갱신(타이핑 중이면 타이핑이 이 글자를 사용)
  const distCell2 = document.getElementById('scanDist2'); // [변수] distCell2: 거리 칸
  if (!distCell2 || !typedTarget2) return; // 표시 중인 쓰레기가 없으면 끝
  distCell2.dataset.full = scanDistText2(typedTarget2); // 새 거리
  const inReach2 = typedTarget2.position.distanceTo(ship2.position) - typedTarget2.userData.radius - shipRadius2 <= pickupRange2; // [변수] inReach2: 지금 수거 가능한 거리인지 (collect.js의 pickupRange2)
  distCell2.classList.toggle('inRange2', inReach2); // 가능: 원래 색으로 깜빡임
  distCell2.classList.toggle('outRange2', !inReach2); // 불가: 빨간색
  if (!typeTargets2.includes(distCell2)) distCell2.textContent = distCell2.dataset.full; // 타이핑이 끝났으면 바로 표시
} // updateScanDist2 끝

let scannedTarget2 = null; // [변수] scannedTarget2: 지금 분석 창에 표시 중인 쓰레기(바뀔 때만 다시 그림)

let exactTarget2 = null; // [변수] exactTarget2: 조준점(정중앙 광선)에 정확히 맞은 쓰레기 — 수거는 이것만 가능
let typedTarget2 = null; // [변수] typedTarget2: 마지막으로 데이터를 타이핑하기 시작한 쓰레기(같은 쓰레기면 타이핑을 이어감)
const aimTolerance2 = 6; // [변수] aimTolerance2: 데이터 표시 허용 범위(조준선이 쓰레기 표면에서 6m 안쪽으로 지나가면 표시)
const toCand2 = new THREE.Vector3(); // [변수] toCand2: 카메라 → 후보 쓰레기 방향 계산용 임시 벡터

function updateScan2() { // [함수] updateScan2: 정확히 조준된 쓰레기(수거용)와 근처 쓰레기(데이터 표시용)를 찾음
  scanRay2.setFromCamera(screenCenter2, camera2); // 카메라 정중앙 방향으로 광선 설정
  const hits2 = scanRay2.intersectObjects(activeDebris2, true); // [변수] hits2: 광선에 맞은 쓰레기 부품 목록(가까운 순)
  exactTarget2 = null; // 정확 조준 대상 초기화
  if (hits2.length > 0) { // 하나라도 맞았으면
    let hitNode2 = hits2[0].object; // [변수] hitNode2: 맞은 부품(본체를 찾을 때까지 위로 올라감)
    while (hitNode2 && !hitNode2.userData.isDebris) hitNode2 = hitNode2.parent; // 부품 → 쓰레기 본체까지 거슬러 올라감
    exactTarget2 = hitNode2; // 정확 조준 대상 저장
  } // 맞음 처리 끝
  let found2 = exactTarget2; // [변수] found2: 데이터를 보여줄 쓰레기(정확히 맞았으면 그것 우선)
  if (!found2) { // 정확히 맞은 게 없으면 근처 쓰레기를 찾음
    let bestGap2 = Infinity; // [변수] bestGap2: 지금까지 찾은 '조준선 ~ 쓰레기 표면' 최소 거리
    for (const cand2 of activeDebris2) { // [변수] cand2: 후보 쓰레기
      toCand2.copy(cand2.position).sub(scanRay2.ray.origin); // 카메라 → 쓰레기 중심 벡터
      const along2 = toCand2.dot(scanRay2.ray.direction); // [변수] along2: 조준선 방향으로 얼마나 앞에 있는지(m)
      if (along2 <= 0 || along2 > spawnRadius2) continue; // 뒤쪽이거나 너무 멀면 제외
      const offAxis2 = Math.sqrt(Math.max(0, toCand2.lengthSq() - along2 * along2)); // [변수] offAxis2: 조준선에서 쓰레기 중심까지 수직 거리(m)
      const edgeGap2 = offAxis2 - cand2.userData.radius; // [변수] edgeGap2: 조준선에서 쓰레기 표면까지 거리(m)
      if (edgeGap2 <= aimTolerance2 && edgeGap2 < bestGap2) { bestGap2 = edgeGap2; found2 = cand2; } // 허용 범위 안에서 가장 가까운 것 선택
    } // 후보 검사 끝
  } // 근처 찾기 끝
  if (found2 === scannedTarget2) return; // 표시 대상이 그대로면 할 일 없음
  scannedTarget2 = found2; // 표시 대상 갱신
  if (!found2) { scanPanel2.style.display = 'none'; return; } // 대상이 없으면 창만 숨김(타이핑 진행은 그대로 둠)
  scanPanel2.dataset.tier = found2.userData.tier; // 등급에 맞는 글자 색(평범 하늘색 · 금속 보라 · 희귀 금색 — hud.css)
  if (found2 === typedTarget2) { scanPanel2.style.display = 'block'; return; } // 같은 쓰레기로 돌아왔으면 타이핑을 새로 시작하지 않고 이어서 표시
  typedTarget2 = found2; // 새 쓰레기 → 타이핑 대상 교체
  scanList2.innerHTML = found2.userData.composition.map((entry2) => `<div class="scanRow2"><span data-full="${entry2.name}"></span><span data-full="${entry2.percent}%"></span></div>`).join(''); // [변수] entry2: 성분 하나 / 성분 줄(글자는 비워 두고 전체 글자를 data-full에 저장)
  scanInfo2.innerHTML = found2.userData.properties.map((prop2) => `<div class="scanRow2"><span data-full="${prop2.label}"></span><span data-full="${prop2.value}"></span></div>`).join('') + `<div class="scanRow2"><span data-full="거리"></span><span id="scanDist2" data-full="${scanDistText2(found2)}"></span></div>` + `<div class="scanRow2 creditRow2"><span data-full="예상 크레딧"></span><span data-full="+${found2.userData.scrap.toLocaleString()} CR"></span></div>`; // [변수] prop2: 항목 하나 / 크기·무게·연식 줄(글자는 비워 둠)
  typeTargets2 = Array.from(scanPanel2.querySelectorAll('[data-full]')); // 타이핑할 모든 칸(제목 포함) 다시 모으기 — 이전 타이핑은 여기서 바로 중단됨
  typeTargets2.forEach((cell2) => { cell2.textContent = ''; }); // [변수] cell2: 칸 하나 / 모든 칸 비우기
  typeStart2 = performance.now(); // 타이핑 시작 시각 기록
  scanPanel2.style.display = 'block'; // 창 보이기
} // updateScan2 끝
