// lock.js — 보고 있는 쓰레기 주변 육각형 타겟 표시

// ================= 10-4. 육각형 타겟 표시 =================
const lockBox2 = document.getElementById('lock2'); // [변수] lockBox2: 타겟 표시 상자 요소
const lockProj2 = new THREE.Vector3(); // [변수] lockProj2: 쓰레기 위치를 화면 좌표로 바꿀 때 쓰는 임시 벡터
let lockTarget2 = null; // [변수] lockTarget2: 지금 꺾쇠가 잡고 있는 쓰레기
let lockAnim2 = 1; // [변수] lockAnim2: 조준 고정 애니메이션 진행률(0 → 1, 새 대상이면 0부터)

function updateLock2(stepTime4) { // [함수] updateLock2: 보고 있는 쓰레기 주변에 육각형 타겟 표시를 그림 / [변수] stepTime4: 프레임 시간(초)
  if (!scannedTarget2 || document.pointerLockElement !== document.body) { lockBox2.style.display = 'none'; lockTarget2 = null; return; } // 대상이 없거나 일시정지면 숨김
  if (scannedTarget2 !== lockTarget2) { lockTarget2 = scannedTarget2; lockAnim2 = 0; } // 새 대상이면 조준 고정 애니메이션을 처음부터
  lockAnim2 = Math.min(1, lockAnim2 + stepTime4 / 0.25); // 0.25초 동안 진행
  if (lockBox2.dataset.tier !== scannedTarget2.userData.tier) lockBox2.dataset.tier = scannedTarget2.userData.tier; // 등급에 맞는 색(평범 하늘색 · 금속 보라 · 희귀 금색 — hud.css)
  lockProj2.copy(scannedTarget2.position).project(camera2); // 쓰레기 중심을 화면 좌표(-1~1)로 변환
  if (lockProj2.z > 1) { lockBox2.style.display = 'none'; return; } // 카메라 뒤쪽이면 숨김
  const screenX2 = (lockProj2.x * 0.5 + 0.5) * window.innerWidth; // [변수] screenX2: 쓰레기 중심의 화면 x(픽셀)
  const screenY2 = (-lockProj2.y * 0.5 + 0.5) * window.innerHeight; // [변수] screenY2: 쓰레기 중심의 화면 y(픽셀)
  const lockDist2 = scannedTarget2.position.distanceTo(camera2.position); // [변수] lockDist2: 쓰레기까지 거리
  const radiusPx2 = scannedTarget2.userData.radius / (lockDist2 * Math.tan(THREE.MathUtils.degToRad(camera2.fov / 2))) * (window.innerHeight / 2); // [변수] radiusPx2: 쓰레기 크기를 화면 픽셀 반지름으로 환산
  const boxSize2 = Math.max(110, radiusPx2 * 2.6 + 50) * (1 + 0.6 * (1 - lockAnim2)); // [변수] boxSize2: 육각형 크기(최소 110px로 조준선과 겹치지 않게 넓게, 처음엔 크게 시작해서 좁혀짐)
  lockBox2.style.width = boxSize2.toFixed(1) + 'px'; // 상자 가로
  lockBox2.style.height = boxSize2.toFixed(1) + 'px'; // 상자 세로
  lockBox2.style.transform = `translate(${(screenX2 - boxSize2 / 2).toFixed(1)}px, ${(screenY2 - boxSize2 / 2).toFixed(1)}px)`; // 쓰레기 중심에 맞춰 이동
  lockBox2.style.opacity = (0.35 + 0.65 * lockAnim2).toFixed(2); // 고정될수록 선명해짐
  lockBox2.style.display = 'block'; // 보이기
} // updateLock2 끝
