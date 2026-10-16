// collect.js — 좌클릭 수거(거리·연료·용량 검사), 하단 경고 문구, 게임 오버·다시 시작

// ================= 10-3. 좌클릭 수거 + 하단 경고 메시지 =================
const alertBox2 = document.getElementById('alert2'); // [변수] alertBox2: 하단 경고 메시지 요소
let alertTimer2 = 0; // [변수] alertTimer2: 경고 메시지가 사라지기까지 남은 시간(초)
let pickupRange2 = 35; // [변수] pickupRange2: 수거 가능 거리(우주선 표면 ~ 쓰레기 표면, 기본 35m — 수거 거리 업그레이드로 늘어남)
const overlayTitle2 = document.getElementById('overlayTitle2'); // [변수] overlayTitle2: 시작 화면 제목 요소
const overlayMsg2 = document.getElementById('overlayMsg2'); // [변수] overlayMsg2: 게임 오버 안내 문구 요소
let cargoScrap2 = 0; // [변수] cargoScrap2: 지금 실은 쓰레기들의 재화(스크랩) 가치 합계

function triggerGameOver2() { // [함수] triggerGameOver2: 게임 오버 처리 → 추락 연출 + GAME OVER 화면 (effects.js)
  gameOver2 = true; // 게임 오버 상태로 표시
  startDeath2(); // 빙글빙글 추락 + 빨간 GAME OVER 시작 (effects.js)
  document.exitPointerLock(); // 마우스 잠금 해제 → '시작화면으로 돌아가기' 버튼을 누를 수 있게
} // triggerGameOver2 끝

function resetGame2() { // [함수] resetGame2: 모든 상태를 처음으로 되돌리기
  gameOver2 = false; // 게임 오버 해제
  resetZones2(); // 궤도별 수거 기록 초기화(쓰레기를 다시 채우기 전에) (debris_spawn.js)
  resetBodyPositions2(); // 옮겨 놓았던 행성을 원래 자리로 (solar.js)
  overlayTitle2.textContent = 'ORBIT CLEANER'; // 제목 원래대로
  overlayMsg2.style.display = 'none'; // 안내 문구 숨김
  fuel2 = fuelMax2; // 연료 가득
  cargo2 = 0; // 적재량 비움
  hull2 = hullMax2; // 내구도 최대
  hitTimer2 = 0; // 충돌 대기 시간 초기화
  velocity2.set(0, 0, 0); // 정지 상태
  pendingYaw2 = 0; // 남은 좌우 회전량 초기화
  pendingPitch2 = 0; // 남은 상하 회전량 초기화
  setStartPose2(); // 달 초기 기지 궤도의 처음 위치·방향으로 (solar.js)
  while (activeDebris2.length > 0) recycleDebris2(activeDebris2.length - 1); // 지금 있는 쓰레기 모두 회수
  for (let refill2 = 0; refill2 < debrisTarget2; refill2++) spawnDebris2(safeStart2, spawnRadius2); // [변수] refill2: 다시 생성 순번 / 처음처럼 주변에 다시 배치
  scannedTarget2 = null; // 표시 대상 초기화
  exactTarget2 = null; // 정확 조준 대상 초기화
  typedTarget2 = null; // 타이핑 대상 초기화
  scanPanel2.style.display = 'none'; // 분석 정보 숨김
  planetPanel2.style.display = 'none'; // 행성(블랙홀) 정보 창 숨김
  planetShown2 = null; // 행성 조준 초기화
  planetTyped2 = null; // 행성 타이핑 대상 초기화
  alertBox2.style.display = 'none'; // 경고 메시지 숨김
  alertTimer2 = 0; // 경고 타이머 초기화
  missionTime2 = 0; // 임무 경과 시간 초기화
  landState2 = 'space'; // 착륙 상태 초기화(우주에서 다시 시작)
  landTarget2 = null; // 착륙 대상 초기화
  surfaceScene2 = null; // 착륙 화면 버리기
  transitBox2.style.display = 'none'; // 전환 화면 숨김
  surfaceTag2.style.display = 'none'; // 착륙 안내 숨김
  resetEffects2(); // 흔들림·게임 오버 화면 초기화 (effects.js)
  cargoScrap2 = 0; // 실은 쓰레기 가치 초기화
  resetBasePage2(); // 기지 시설 화면·재화·기지 초기화(달 초기 기지만 남김) (base_select.js)
  resetSkills2(); // 스킬 초기화 (skills.js)
  resetCombat2(); // 외계인 전투 초기화 (combat.js)
  resetWarp2(); // 블랙홀 없애기 (warp.js)
  startAtMoonBase2(); // 달 기지에 착륙한 상태로 다시 시작 (base_select.js)
} // resetGame2 끝

function showAlert2(title2, detail2) { // [함수] showAlert2: 하단에 가로로 경고 메시지 띄우기 / [변수] title2: 경고 이름(빨강), detail2: 설명 문구(노랑)
  alertBox2.innerHTML = `<span class="alertTitle2">${title2}</span> <span class="alertDetail2">— ${detail2}</span>`; // 경고 이름과 설명을 다른 색으로 넣기
  alertBox2.style.display = 'block'; // 보이기
  alertTimer2 = 2.5; // 2.5초 뒤 자동으로 사라짐
} // showAlert2 끝

document.addEventListener('mousedown', (e7) => { // [변수] e7: 마우스 버튼 이벤트 정보
  if (e7.button !== 0 || document.pointerLockElement !== document.body) return; // 게임 중 왼쪽 버튼이 아니면 무시
  if (combatHideData2()) return; // 전투 중(여유 시간 포함)·격퇴 문구 동안에는 수거 안 함 (combat.js)
  if (!exactTarget2) return; // 조준점이 정확히 쓰레기에 맞아 있지 않으면 수거 안 함(근처만 지나가는 건 데이터 표시만)
  const surfaceGap2 = exactTarget2.position.distanceTo(ship2.position) - exactTarget2.userData.radius - shipRadius2; // [변수] surfaceGap2: 우주선 표면과 쓰레기 표면 사이 거리(m)
  if (surfaceGap2 > pickupRange2) { // 수거 가능 거리보다 멀면
    showAlert2('OUT OF RANGE · 거리 초과', `수거 가능 ${toAU2(pickupRange2)} 이내, 현재 ${toAU2(surfaceGap2)}`); // 경고 표시(내부 계산은 m, 화면에는 AU 척도로 환산해 표시 — solar.js의 toAU2)
    return; // 수거하지 않음
  } // 거리 검사 끝
  const fail3 = collectPiece2(exactTarget2); // [변수] fail3: 수거 실패 이유(없으면 성공)
  if (fail3) showAlert2(fail3[0], fail3[1]); // 실패하면 경고 표시
}); // 클릭 이벤트 끝


function collectPiece2(piece4) { // [함수] collectPiece2: 쓰레기 하나 수거(용량·연료 검사 → 적재·기록 → 화면에서 없앰) — 클릭 수거·자동 수거 스킬이 함께 씀 / [변수] piece4: 쓰레기
  const massT2 = piece4.userData.massKg / 1000; // [변수] massT2: 수거하려는 쓰레기 무게(t)
  if (cargo2 + massT2 > cargoMax2) return ['CARGO OVERLOAD · 용량 초과', `현재 ${cargo2.toFixed(1)} / ${cargoMax2} t, 대상 ${massT2.toFixed(1)} t`]; // 담으면 최대 용량을 넘으면 실패
  const collectFuel2 = collectFuelBase2 + massT2 * collectFuelPerTon2; // [변수] collectFuel2: 이번 수거에 드는 연료(kg)
  if (fuel2 < collectFuel2) return ['LOW FUEL · 연료 부족', `수거에 ${collectFuel2.toFixed(1)} kg 필요, 남은 연료 ${fuel2.toFixed(1)} kg`]; // 연료가 모자라면 실패
  fuel2 -= collectFuel2; // 수거 연료 소모
  cargo2 += massT2; // 적재량에 무게 추가
  zoneCleared2[piece4.userData.zone] = (zoneCleared2[piece4.userData.zone] || 0) + 1; // 이 궤도에서 치운 수 +1 (debris_spawn.js)
  cargoScrap2 += piece4.userData.scrap; // 실은 쓰레기의 가치 누적 — 기지에서 재활용할 때 사용
  recycleDebris2(activeDebris2.indexOf(piece4)); // 쓰레기를 화면에서 없앰(풀로 회수)
  if (piece4 === exactTarget2) exactTarget2 = null; // 정확 조준 대상이었으면 초기화
  if (piece4 === scannedTarget2 || piece4 === typedTarget2) { scannedTarget2 = null; typedTarget2 = null; scanPanel2.style.display = 'none'; } // 분석 창에 떠 있던 쓰레기면 창 닫기
  return null; // 성공
} // collectPiece2 끝

function updateAlert2(alertStep2) { // [함수] updateAlert2: 경고 문구 표시 시간이 지나면 숨김 / [변수] alertStep2: 프레임 시간(초)
  if (alertTimer2 > 0) { alertTimer2 -= alertStep2; if (alertTimer2 <= 0) alertBox2.style.display = 'none'; } // 시간이 다 되면 숨김
} // updateAlert2 끝
