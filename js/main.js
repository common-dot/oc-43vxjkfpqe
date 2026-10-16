// main.js — 게임 루프: 매 프레임 각 파일의 갱신 함수를 순서대로 부르고 화면을 그림

function animate2() { // [함수] animate2: 매 프레임마다 실행되는 게임 루프
  requestAnimationFrame(animate2); // 다음 프레임 예약
  const delta2 = Math.min(clock2.getDelta(), 0.1); // [변수] delta2: 지난 프레임 이후 흐른 시간(초)
  const massFactor2 = getMassFactor2(); // [변수] massFactor2: 빈 우주선 대비 전체 무게 배수 (ship.js)
  const playing2 = document.pointerLockElement === document.body; // [변수] playing2: 게임 중인지(일시정지가 아닌지)
  if (warpPhase2) { // 차원 이동 컷씬 중이면 다른 갱신 없이 컷씬만 (warp.js)
    if (warpPhase2 !== 'done') updateWarp2(delta2); // 컷씬 진행
    if (warpPhase2 === 'suck') renderView2(scene2, camera2); // 빨려 들어가는 동안은 원래 우주
    else if (warpPhase2 !== 'done') renderView2(warpScene2, camera2); // 그 뒤에는 새 우주
    return; // 끝
  } // 컷씬 끝
  if (gameOver2) { // 게임 오버 연출 중(버튼을 누를 때까지 계속)
    updateDeath2(delta2); // 빙글빙글 돌며 추락 (effects.js)
    updateCamera2(delta2); // 카메라를 조종석에 붙임 (flight.js)
    updateShake2(delta2); // 덜컹거림 (effects.js)
    updateBackground2(delta2); // 별·성운 (scene.js)
    updateSolar2(delta2); // 햇빛 방향·천체 밝기 (solar.js)
  } else if (landState2 === 'space') { // 우주 비행 중
    if (playing2) { // 게임 중일 때만 계산(일시정지 시 멈춤)
      updateShip2(delta2, massFactor2); // 우주선 회전·이동·연료·내구도 (ship.js)
      updateAlert2(delta2); // 경고 문구 시간 (collect.js)
      updateDebris2(delta2); // 쓰레기 회전·회수·충돌·보충 (debris_spawn.js)
      updateBlackHole2(delta2); // 블랙홀 회전·끌어당김·컷씬 시작 (warp.js)
      updateCombat2(delta2); // 외계인 등장 타이머·전투 진행 (combat.js)
      if (!combatHideData2()) updateScan2(); // 조준한 쓰레기 찾기·데이터 표시 (scan.js) — 전투 중·격퇴 문구 동안에는 안 함
      if (!combatHideData2()) updateScanDist2(); // 쓰레기 데이터의 거리 실시간 갱신 (scan.js) — 전투 중·격퇴 문구 동안에는 안 함
      updateVacuum2(delta2); // 자동 수거 스킬: 끌려오는 쓰레기 이동·수거 (skills.js)
      if (!combatHideData2()) updatePlanetScan2(); // 조준한 행성 찾기·정보 표시 (planet_scan.js) — 전투 중·격퇴 문구 동안에는 안 함
      if (hull2 <= 0 && !gameOver2 && !tryEmergency2()) triggerGameOver2(); // 내구도가 0이 되면 — 긴급 귀환 장치가 있으면 귀환(skills.js), 없으면 게임 오버 (collect.js)
    } // 게임 중 계산 끝
    if (!combatHideData2()) updateLandPrompt2(); // 착륙 준비 팝업 (landing.js) — 전투 중·격퇴 문구 동안에는 안 뜸
    updateCamera2(delta2); // 카메라를 조종석(우주선)에 붙임 (flight.js)
    updateShake2(delta2); // 충돌 흔들림 (effects.js)
    updateBackground2(delta2); // 별·성운 (scene.js)
    updateSolar2(delta2); // 햇빛 방향·천체 밝기 (solar.js)
    updateTyping2(); // 쓰레기 데이터 타이핑 효과 (scan.js)
    updatePlanetTyping2(); // 행성 정보 타이핑 효과 (planet_scan.js)
    updatePlanetLive2(); // 행성 정보의 현재 위치·거리 실시간 갱신 (planet_scan.js)
    updateLock2(delta2); // 육각형 타겟 표시 (lock.js)
  } else if (landState2 === 'transit') { // 착륙·이륙 전환 중
    updateTransit2(); // 게이지·단계 진행 (landing.js)
    updateLock2(delta2); // (대상이 없으므로 타겟 표시 숨김)
  } else if (playing2) { // 착륙 화면(게임 중)
    updateSurfaceView2(delta2); // 마우스로 둘러보기 (landing.js)
    updateAlert2(delta2); // 경고 문구 시간 (collect.js)
  } // 상태별 끝
  updateCracks2(); // 내구도에 따른 유리창 금 (effects.js)
  updateSpaceInfo2(delta2); // 왼쪽 위 크레딧·궤도 남은 쓰레기·정리 완료 문구·다음 목적지·게임 끝 (space_info.js)
  updateBodyVisibility2(); // 가까운 천체 + 열린 다음 목적지만 그리기 (space_info.js)
  updateRadar2(); // 쓰레기 탐지·희귀 감지·궤도 스캔 표시 (skills.js)
  updateSkillBar2(); // 오른쪽 위 스킬 상태·보호막 효과 (skills.js)
  updateCombatHud2(delta2); // 외계인 전투 경고 문구 시간·조준선 빨강 (combat.js)
  if (!gameOver2) updateRecycle2(delta2); // 모든 기지의 재활용 진행(기지를 떠나 있어도 계속) (base_select.js)
  updateSitePanel2(); // 건설 모드 데이터 창 (base_select.js)
  updateFacility2(delta2); // 기지 시설 화면 숫자 갱신 (base_select.js)
  document.body.classList.toggle('landed2', landState2 === 'landed' || landState2 === 'transit'); // 착륙 화면·착륙/이륙 전환 화면이면 하단 조작부 숨김·전체화면 (effects.css)
  document.body.classList.toggle('baseView2', basePageOpen2); // 기지 화면이면 조준점 숨김·경고 문구를 왼쪽으로 (base_select.css)
  document.body.classList.toggle('dead2', gameOver2); // 게임 오버면 뒤에 떠 있던 데이터·팝업 모두 숨김 (effects.css)
  updateConsoleHud2(delta2, massFactor2); // 하단 콘솔 화면·계기 (console_hud.js) — 어느 상태에서나 보임
  if (landState2 === 'landed' && surfaceScene2) renderView2(surfaceScene2, surfaceCam2); // 착륙 화면 그리기
  else renderView2(scene2, camera2); // 우주 장면 그리기(빛 번짐·색 보정 포함)
} // 게임 루프 끝
animate2(); // 게임 루프 시작
