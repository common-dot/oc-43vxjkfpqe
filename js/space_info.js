// space_info.js — 우주 비행(쓰레기 수거) 중 정보와 이동 규칙
// - 왼쪽 위: 보유 크레딧 + 지금 궤도에서 남은 쓰레기 수
// - 지금 단계 궤도(지구 → 화성 → 목성 …)의 쓰레기를 다 치우면 다음 행성만 하늘에 나타나고(우주선 정면 쪽으로 옮겨 놓음, 거리는 그대로) 그쪽으로 갈 수 있음
// - 궤도 정리 완료 문구는 화면 위 가운데 크게, 모든 궤도를 다 치우면 검은 화면에 감사 문구
// - 그 전에는 다른 행성은 그리지도 않고, 지금 궤도 밖으로 못 나감 — 다음 행성은 조준해서 착륙 팝업([L])으로 이동

const creditHud2 = document.getElementById('creditHud2'); // [변수] creditHud2: 왼쪽 위 크레딧 표시
const zoneMsg2 = document.getElementById('zoneMsg2'); // [변수] zoneMsg2: 궤도 정리 완료 안내 문구
const bodyViewRange2 = 4000; // [변수] bodyViewRange2: 천체를 그리는 거리(표면까지) — 이보다 먼 천체는 그리지 않음(다음 목적지만 예외)
const normalRange2 = 3000; // [변수] normalRange2: 궤도를 다 치우기 전에 갈 수 있는 거리(가장 가까운 천체 표면에서)
const route2 = ['earth', ...buildOrder2]; // [변수] route2: 진행 단계 순서(지구 궤도 → 화성 → 목성 → 토성 → 천왕성 → 해왕성)

function routeState2() { // [함수] routeState2: 지금 진행 상태 — { next 다음 목적지 천체, prev 지금 단계 궤도 id, open 다음 행성으로 갈 수 있는지 }
  const nextId3 = nextBuildPlanet2(); // [변수] nextId3: 다음에 기지를 지을 천체 id
  if (!nextId3) return { next: null, prev: null, open: true }; // 다 지었으면 제한 없음
  const prevId2 = route2[route2.indexOf(nextId3) - 1]; // [변수] prevId2: 지금 단계 궤도(다음 목적지 바로 앞)
  return { next: solarBodies2.find((rb3) => rb3.info.id === nextId3), prev: prevId2, open: zoneLeft2(prevId2) <= 0 }; // [변수] rb3: 천체 하나 / 지금 단계 궤도를 다 치웠으면 열림
} // routeState2 끝
let hudKey2 = ''; // [변수] hudKey2: 지금 그린 크레딧 표시 내용(바뀔 때만 다시 그림)
let zoneMsgTimer2 = 0; // [변수] zoneMsgTimer2: 궤도 정리 완료 문구가 떠 있는 남은 시간(초)
const zoneLeftPrev2 = {}; // [변수] zoneLeftPrev2: 지난 프레임의 궤도별 남은 쓰레기 수(0이 되는 순간을 알아채기 위함)
let gameEnded2 = false; // [변수] gameEnded2: 모든 궤도를 다 치워서 게임이 끝났는지
const endScreen2 = document.getElementById('endScreen2'); // [변수] endScreen2: 마지막 감사 화면
const relocFwd2 = new THREE.Vector3(); // [변수] relocFwd2: 다음 행성을 옮겨 놓을 방향(우주선 정면) 계산용

function relocateNext2(route5) { // [함수] relocateNext2: 다음 목적지를 우주선 정면 쪽으로 옮겨 놓기(지금 단계 천체와의 거리는 그대로) / [변수] route5: 진행 상태
  const nb5 = route5.next; // [변수] nb5: 다음 목적지 천체
  if (nb5.relocated) return; // 이미 옮겼으면 끝
  const pb4 = solarBodies2.find((pq2) => pq2.info.id === route5.prev); // [변수] pb4: 지금 단계 천체 / [변수] pq2: 천체 하나
  const lineUp2 = ['saturn', 'uranus', 'neptune'].includes(nb5.info.id); // [변수] lineUp2: 지금 천체 · 우주선 · 다음 목적지를 일직선으로 놓을지(목성→토성, 토성→천왕성, 천왕성→해왕성 — 큰 행성에 가려지지 않게)
  const origGap2 = new THREE.Vector3(...nb5.info.pos).distanceTo(new THREE.Vector3(...pb4.info.pos)); // [변수] origGap2: 두 천체의 처음(옮기기 전) 거리 — 앞 천체가 이미 옮겨져 있어도 틀어지지 않게
  const nepRatio2 = 10.9 / 9.6; // [변수] nepRatio2: 실제 천왕성→해왕성 간격(10.9 AU) ÷ 토성→천왕성 간격(9.6 AU)
  const keep2 = !lineUp2 ? nb5.mesh.position.distanceTo(pb4.mesh.position) : nb5.info.id === 'neptune' ? new THREE.Vector3(...solarBodies2.find((sb5) => sb5.info.id === 'saturn').info.pos).distanceTo(new THREE.Vector3(...pb4.info.pos)) * nepRatio2 : origGap2; // [변수] keep2: 놓을 거리 — 토성·천왕성은 처음 거리 그대로, 해왕성은 처음 자리가 너무 멀어서(약 2배) 실제 비율에 맞춘 거리 / [변수] sb5: 천체 하나
  if (lineUp2) relocFwd2.copy(ship2.position).sub(pb4.mesh.position).normalize(); // 일직선: 지금 천체 중심 → 우주선 방향의 연장선 위
  else relocFwd2.set(0, 0.35, -1).normalize().applyQuaternion(ship2.quaternion); // 그 밖: 우주선 정면에서 살짝 위쪽(가까운 천체에 가려지지 않게)
  const newPos2 = pb4.mesh.position.clone().addScaledVector(relocFwd2, keep2); // [변수] newPos2: 새 위치
  const shift2 = newPos2.clone().sub(nb5.mesh.position); // [변수] shift2: 옮길 만큼
  nb5.parts.forEach((rp3) => rp3.position.add(shift2)); // [변수] rp3: 그 천체의 그림 하나 / 구름·고리까지 함께 옮김
  nb5.relocated = true; // 옮김 표시
} // relocateNext2 끝

function updateSpaceInfo2(siStep2) { // [함수] updateSpaceInfo2: 크레딧·남은 쓰레기·정리 완료 문구·다음 목적지 열기·게임 끝 확인(매 프레임) / [변수] siStep2: 프레임 시간
  if (gameEnded2) return; // 끝났으면 아무것도 안 함
  zoneMsgTimer2 = Math.max(0, zoneMsgTimer2 - (siStep2 || 0)); // 문구 시간 줄이기
  Object.keys(zoneQuota2).forEach((zq2) => { // [변수] zq2: 궤도(천체 id) 하나 / 0이 되는 순간 찾기
    const lnow2 = zoneLeft2(zq2); // [변수] lnow2: 지금 남은 수
    if (zoneLeftPrev2[zq2] > 0 && lnow2 === 0) { zoneMsg2.textContent = `${solarBodies2.find((zb4) => zb4.info.id === zq2).info.ko} 궤도 쓰레기를 모두 치웠습니다!`; zoneMsgTimer2 = 6; } // [변수] zb4: 천체 하나 / 6초 동안 크게 표시
    zoneLeftPrev2[zq2] = lnow2; // 기록
  }); // 궤도 끝
  const allClear2 = Object.keys(zoneQuota2).every((za2) => zoneLeft2(za2) === 0); // [변수] allClear2: 모든 궤도(해왕성까지)를 다 치웠는지 / [변수] za2: 궤도 하나
  if (!blackHoleOn2 && zoneMsgTimer2 <= 0 && landState2 === 'space' && !gameOver2 && allClear2) spawnBlackHole2(); // 모든 궤도를 다 치웠으면(정리 완료 문구가 끝난 뒤) 블랙홀 출현 (warp.js)
  const inSpace2 = landState2 === 'space' && !gameOver2; // [변수] inSpace2: 우주 비행 중인지
  creditHud2.style.display = inSpace2 && !allClear2 ? 'block' : 'none'; // 우주에서만 보임 — 해왕성까지 다 치우면 크레딧·남은 쓰레기 정보 숨김
  zoneMsg2.style.display = inSpace2 && zoneMsgTimer2 > 0 ? 'block' : 'none'; // 정리 완료 문구(우주에서, 6초 동안)
  if (!inSpace2) return; // 우주가 아니면 끝
  const route3 = routeState2(); // [변수] route3: 진행 상태
  if (route3.open && route3.next) relocateNext2(route3); // 다음 목적지가 열렸으면 정면 쪽으로 옮겨 놓기(한 번만)
  const hereZone2 = zoneAt2(ship2.position); // [변수] hereZone2: 지금 있는 궤도(없으면 행성 사이 공간)
  const hereBody2 = hereZone2 ? solarBodies2.find((zb3) => zb3.info.id === hereZone2.id) : null; // [변수] hereBody2: 그 궤도의 천체 / [변수] zb3: 천체 하나
  const left3 = hereZone2 ? zoneLeft2(hereZone2.id) : 0; // [변수] left3: 이 궤도에서 남은 쓰레기 수
  const zoneText2 = hereBody2 ? `${hereBody2.info.ko} 궤도 쓰레기 ${left3} / ${zoneQuotaOf2(hereZone2.id)} 남음` : '행성 사이 공간 · 쓰레기 없음'; // [변수] zoneText2: 궤도 줄 글자(다 치우면 0으로 표시)
  const key4 = `${Math.floor(credits2)}|${zoneText2}`; // [변수] key4: 표시 내용 구분값
  if (key4 !== hudKey2) { hudKey2 = key4; creditHud2.innerHTML = `CREDITS <b>${Math.floor(credits2).toLocaleString()}</b> CR<div class="zoneLine2">${zoneText2}</div>`; } // 바뀌었을 때만 다시 그림
} // updateSpaceInfo2 끝

function drawNextTarget2(ctx2, cw2, ch2) { // [함수] drawNextTarget2: 열린 다음 목적지를 화면에 표시(화면 안: 원 + 이름·거리, 화면 밖: 가장자리 화살표) — skills.js의 캔버스에 그림 / [변수] ctx2: 붓, cw2·ch2: 화면 크기
  const route6 = routeState2(); // [변수] route6: 진행 상태
  if (!route6.open || !route6.next) return; // 열린 목적지가 없으면 끝
  const nextTb2 = route6.next; // [변수] nextTb2: 다음 목적지
  if (ship2.position.distanceTo(nextTb2.mesh.position) - nextTb2.radius < bodyViewRange2) return; // 이미 가까우면 표시 안 함(행성 정보·착륙 팝업이 대신)
  const tp3 = nextTb2.mesh.position.clone().project(camera2); // [변수] tp3: 화면 좌표(-1~1)
  const label2 = `NEXT · ${nextTb2.info.ko} ${toAU2(ship2.position.distanceTo(nextTb2.mesh.position) - nextTb2.radius)}`; // [변수] label2: 표시 글자
  let tx3 = (tp3.x * 0.5 + 0.5) * cw2; // [변수] tx3: 화면 x
  let ty3 = (-tp3.y * 0.5 + 0.5) * ch2; // [변수] ty3: 화면 y
  const bottom3 = ch2 - Math.max(ch2 * 0.27, 200) - 30; // [변수] bottom3: 조작부 위 한계
  ctx2.strokeStyle = '#a6ff3d'; ctx2.fillStyle = '#a6ff3d'; ctx2.lineWidth = 2; ctx2.font = '14px Consolas, monospace'; ctx2.globalAlpha = 1; // 색·글꼴
  if (tp3.z < 1 && tx3 > 40 && tx3 < cw2 - 40 && ty3 > 70 && ty3 < bottom3) { // 화면 안
    ctx2.beginPath(); ctx2.arc(tx3, ty3, 22, 0, Math.PI * 2); ctx2.stroke(); // 표시 원
    ctx2.fillText(label2, tx3 + 30, ty3 + 5); // 이름·거리
    return; // 끝
  } // 화면 안 끝
  let ddx2 = tx3 - cw2 / 2; // [변수] ddx2: 가운데에서 가로 방향
  let ddy2 = ty3 - ch2 / 2; // [변수] ddy2: 가운데에서 세로 방향
  if (tp3.z > 1) { ddx2 = -ddx2; ddy2 = -ddy2; } // 뒤쪽이면 뒤집기
  const ang6 = Math.atan2(ddy2, ddx2); // [변수] ang6: 화살표 방향
  const reach3 = Math.min((cw2 / 2 - 60) / Math.max(1e-6, Math.abs(Math.cos(ang6))), (ddy2 > 0 ? bottom3 - ch2 / 2 : ch2 / 2 - 80) / Math.max(1e-6, Math.abs(Math.sin(ang6)))); // [변수] reach3: 가운데에서 가장자리까지
  const ex2 = cw2 / 2 + Math.cos(ang6) * reach3; // [변수] ex2: 화살표 x
  const ey2 = ch2 / 2 + Math.sin(ang6) * reach3; // [변수] ey2: 화살표 y
  ctx2.save(); ctx2.translate(ex2, ey2); ctx2.rotate(ang6); ctx2.beginPath(); ctx2.moveTo(14, 0); ctx2.lineTo(-8, -10); ctx2.lineTo(-8, 10); ctx2.closePath(); ctx2.fill(); ctx2.restore(); // 화살표
  ctx2.fillText(label2, Math.min(cw2 - 230, Math.max(20, ex2 - 80)), ey2 + (ey2 > ch2 / 2 ? -18 : 28)); // 이름·거리
} // drawNextTarget2 끝

const endHoldSec2 = 5; // [변수] endHoldSec2: 컷씬이 끝난 뒤 까만 화면을 보여 주는 시간(초)
function showEnding2() { // [함수] showEnding2: 차원 이동 컷씬이 끝났을 때(warp.js) — 다른 화면을 모두 숨기고 까만 화면 5초 → 시작 화면
  gameEnded2 = true; // 끝
  document.body.classList.add('ended2'); // 다른 화면 모두 숨김(hud.css)
  endScreen2.style.display = 'flex'; // 까만 화면(문구 없음)
  if (document.pointerLockElement === document.body) document.exitPointerLock(); // 마우스 잠금 해제
  setTimeout(backToStart2, endHoldSec2 * 1000); // 5초 뒤 시작 화면으로
} // showEnding2 끝

function backToStart2() { // [함수] backToStart2: 까만 화면이 끝나면 처음 상태로 되돌리고 시작 화면 보이기
  resetGame2(); // 모든 상태 처음으로(달 기지에서 다시) (collect.js)
  gameEnded2 = false; // 끝 표시 해제
  hudKey2 = ''; // 크레딧 표시 다시 그리게
  endScreen2.style.display = 'none'; // 까만 화면 숨김
  document.body.classList.remove('ended2'); // 다른 화면 다시 보이게
  showStartMenu2(); // 시작 화면 (input.js)
} // backToStart2 끝

function updateBodyVisibility2() { // [함수] updateBodyVisibility2: 지금 단계 행성만 그리기 + 그 궤도를 다 치웠으면 다음 행성도 그리기(그 밖의 행성은 그리지 않음)
  const route4 = routeState2(); // [변수] route4: 진행 상태
  const stageId2 = route4.prev || buildOrder2[buildOrder2.length - 1]; // [변수] stageId2: 지금 단계 행성 id(모든 기지를 다 지었으면 마지막 해왕성)
  let nearStage2 = null; // [변수] nearStage2: 보이는 행성 중 우주선에서 가장 가까운 행성(지금 내가 있는 곳)
  let nearStageGap2 = Infinity; // [변수] nearStageGap2: 그 행성 표면까지 거리
  solarBodies2.forEach((stBody2) => { if (!(stBody2.info.id === stageId2 || (stageId2 === 'earth' && stBody2.info.id === 'moon') || (route4.open && stBody2 === route4.next))) return; const nsg2 = ship2.position.distanceTo(stBody2.mesh.position) - stBody2.radius; if (nsg2 < nearStageGap2) { nearStageGap2 = nsg2; nearStage2 = stBody2; } }); // [변수] stBody2: 천체 하나, nsg2: 표면까지 거리 / 가장 가까운 보이는 행성 찾기
  const sunOn2 = !!nearStage2 && ['earth', 'moon', 'mars'].includes(nearStage2.info.id); // [변수] sunOn2: 태양을 보일지(지구·달·화성 근처에 있을 때만 — 목성부터는 안 보임)
  solarBodies2.forEach((vb2) => { // [변수] vb2: 천체 하나
    const show4 = (vb2.info.id === 'sun' && sunOn2) || vb2.info.id === stageId2 || (stageId2 === 'earth' && vb2.info.id === 'moon') || (route4.open && vb2 === route4.next); // [변수] show4: 그릴지 — 태양은 화성까지만, 지금 단계 행성(지구 단계면 달도) + 그 궤도를 다 치웠으면 다음 행성만(거리로 판단하지 않음)
    if (vb2.mesh.visible !== show4) vb2.parts.forEach((vp2) => { vp2.visible = show4; }); // [변수] vp2: 천체 그림 하나 / 바뀔 때만 적용
  }); // 천체 끝
} // updateBodyVisibility2 끝

function keepNormalRange2(gapBefore2, rangeStep2) { // [함수] keepNormalRange2: 근접 비행으로 천체에서 너무 멀어지면 되돌림(ship.js가 이동 직후 부름) / [변수] gapBefore2: 이동 전 가장 가까운 천체 표면까지 거리, rangeStep2: 프레임 시간
  const gapAfter2 = nearestSurfaceDist2(); // [변수] gapAfter2: 이동 후 거리
  if (routeState2().open || gapAfter2 <= normalRange2 || gapAfter2 <= gapBefore2) return; // 다음 행성이 열렸거나, 범위 안이거나, 가까워지는 중이면 그대로
  ship2.position.addScaledVector(velocity2, -rangeStep2); // 이번 이동 되돌리기
  velocity2.set(0, 0, 0); // 멈춤
  showAlert2('RANGE LIMIT · 이동 제한', '지금 궤도의 쓰레기를 모두 치워야 다음 행성으로 갈 수 있습니다'); // 안내
} // keepNormalRange2 끝
