// skills.js — 스킬: 기지에서 크레딧으로 구매(1단계) → 강화(최대 3단계, 반경↑·지속↑·재사용 대기↓)
// - 자동 수거 [G]: 반경 안 쓰레기를 끌어당겨 한꺼번에 수거
// - 보호막 [V]: 잠깐 쓰레기 충돌 피해 없음
// - 돌진 [Z]: 조준한 쓰레기 바로 앞(수거 거리 안)으로 순간 이동하듯 빠르게 날아감
// - 궤도 스캔 [X]: 잠깐 오른쪽 위에 주변 쓰레기 지도 표시
// - 희귀 탐사(상시): 금속·희귀 쓰레기가 나올 확률 증가
// - 긴급 귀환(상시): 내구도 0이 되면 한 번 게임 오버 대신 가장 가까운 기지로 귀환(기지에 들르면 다시 충전)

const skillMaxLv2 = 3; // [변수] skillMaxLv2: 스킬 최대 단계
const skillDefs2 = { // [변수] skillDefs2: 스킬 목록(이름, 키, 가격, 단계별 값) — lv 배열은 [1단계, 2단계, 3단계]
  vacuum: { name: '자동 수거', key: 'G', price: 600, radius: [60, 80, 100], cd: [25, 20, 15] }, // 반경(m)·재사용(초) — 쿨마다 써도 한 번에 화물칸이 다 차지 않게(약 3·7·13개)
  shield: { name: '보호막', key: 'V', price: 400, dur: [8, 11, 14], cd: [40, 34, 28] }, // 지속(초)·재사용(초)
  dash: { name: '돌진', key: 'Z', price: 450, range: [150, 220, 300], cd: [12, 9, 6] }, // 최대 거리(m)·재사용(초)
  orbitScan: { name: '궤도 스캔', key: 'X', price: 450, dur: [10, 14, 18], cd: [45, 38, 30] }, // 지속(초)·재사용(초)
  rareBoost: { name: '희귀 탐사', key: '상시', price: 500, boost: [0.25, 0.5, 0.75] }, // 금속·희귀 확률 배수 증가(×1.25·×1.5·×1.75) — 궤도 확률에 곱해서 드문 궤도는 조금만, 흔한 궤도는 많이 오름
  emergency: { name: '긴급 귀환', key: '상시', price: 500, hull: [0.1, 0.25, 0.4] } // 귀환 때 남는 내구도 비율
}; // 스킬 목록 끝
const skillOrder2 = ['vacuum', 'shield', 'dash', 'orbitScan', 'rareBoost', 'emergency']; // [변수] skillOrder2: 화면 표시 순서
const skillOwned2 = {}; // [변수] skillOwned2: 스킬 단계(종류 → 1~3, 없으면 안 산 것)
const pullSpeed2 = 60; // [변수] pullSpeed2: 끌려오는 쓰레기 속도(m/초)
let vacuumTimer2 = 0; // [변수] vacuumTimer2: 자동 수거를 다시 쓸 수 있을 때까지 남은 시간(초)
let shieldTimer2 = 0; // [변수] shieldTimer2: 보호막이 켜져 있는 남은 시간(초)
let shieldCd2 = 0; // [변수] shieldCd2: 보호막 재사용까지 남은 시간(초)
let dashCd2 = 0; // [변수] dashCd2: 돌진 재사용까지 남은 시간(초)
let scanTimer2 = 0; // [변수] scanTimer2: 궤도 스캔 지도가 보이는 남은 시간(초)
let scanCd2 = 0; // [변수] scanCd2: 궤도 스캔 재사용까지 남은 시간(초)
let emergencyReady2 = true; // [변수] emergencyReady2: 긴급 귀환 장치가 충전되어 있는지
const dashMove2 = { on: false, t: 0, from: new THREE.Vector3(), to: new THREE.Vector3() }; // [변수] dashMove2: 돌진 진행 상태(켜짐, 진행 시간, 출발점, 도착점)
const dashTime2 = 0.35; // [변수] dashTime2: 돌진에 걸리는 시간(초)
const shieldFx2 = document.getElementById('shieldFx2'); // [변수] shieldFx2: 보호막 화면 효과(가장자리 하늘색 빛)
const skillBar2 = document.getElementById('skillBar2'); // [변수] skillBar2: 오른쪽 위 스킬 상태 표시

function skillVal2(skKey4, field2) { // [함수] skillVal2: 지금 단계의 값(예: 자동 수거 반경) / [변수] skKey4: 스킬 종류, field2: 값 이름
  return skillDefs2[skKey4][field2][Math.max(1, skillOwned2[skKey4] || 1) - 1]; // 단계에 맞는 값
} // skillVal2 끝

function skillPrice2(skKey2) { // [함수] skillPrice2: 다음 단계 가격(구매 = 기본 가격, 강화 = 기본 × 0.8 × 지금 단계) — 테스트 모드 배율 반영 / [변수] skKey2: 스킬 종류
  const lvNow2 = skillOwned2[skKey2] || 0; // [변수] lvNow2: 지금 단계(0이면 안 삼)
  return Math.round(skillDefs2[skKey2].price * (lvNow2 === 0 ? 1 : 0.8 * lvNow2) * testCostScale2); // 가격 (test_mode.js)
} // skillPrice2 끝

function skillDesc2(skKey5) { // [함수] skillDesc2: 한 줄 설명(지금 단계 값 → 다음 단계 값) / [변수] skKey5: 스킬 종류
  const d2 = skillDefs2[skKey5]; // [변수] d2: 스킬 정보
  const lv4 = skillOwned2[skKey5] || 0; // [변수] lv4: 지금 단계
  const at2 = (arr2) => (lv4 === 0 ? `${arr2[0]}` : lv4 >= skillMaxLv2 ? `${arr2[lv4 - 1]}` : `${arr2[lv4 - 1]}→${arr2[lv4]}`); // [변수] at2: 값 배열을 '지금→다음' 글자로 / [변수] arr2: 단계별 값
  const pctText2 = (arr3) => at2(arr3.map((v4) => Math.round(v4 * 100))); // [변수] pctText2: 비율을 % 글자로 / [변수] arr3: 단계별 비율, v4: 값 하나
  if (skKey5 === 'vacuum') return `반경 ${at2(d2.radius.map((vr3) => toAU2(vr3)))} · 쿨 ${at2(d2.cd)}s`; // 자동 수거(반경 안 쓰레기 일괄 수거) — 반경은 게임 거리 표시처럼 μAU로 / [변수] vr3: 단계별 반경(m)
  if (skKey5 === 'shield') return `무적 ${at2(d2.dur)}s · 쿨 ${at2(d2.cd)}s`; // 보호막(충돌 피해 없음)
  if (skKey5 === 'dash') return `최대 ${at2(d2.range.map((dr3) => toAU2(dr3)))} · 쿨 ${at2(d2.cd)}s`; // 돌진(조준한 쓰레기 앞으로) — 거리는 게임 거리 표시처럼 μAU로 / [변수] dr3: 단계별 최대 거리(m)
  if (skKey5 === 'orbitScan') return `지도 ${at2(d2.dur)}s · 쿨 ${at2(d2.cd)}s`; // 궤도 스캔(주변 쓰레기 지도)
  if (skKey5 === 'rareBoost') return `금속·희귀 확률 +${pctText2(d2.boost)}%`; // 희귀 탐사(나올 확률을 궤도 확률의 몇 % 더 높이는지)
  return `귀환 후 내구도 ${pctText2(d2.hull)}%`; // 긴급 귀환(내구도 0이면 기지로, 기지에서 충전)
} // skillDesc2 끝

function buySkill2(skKey3) { // [함수] buySkill2: 스킬 구매 또는 강화(크레딧 차감 → 단계 +1) / [변수] skKey3: 스킬 종류
  if ((skillOwned2[skKey3] || 0) >= skillMaxLv2 || credits2 < skillPrice2(skKey3)) return; // 최대 단계거나 크레딧이 모자라면 끝
  credits2 -= skillPrice2(skKey3); // 크레딧 차감
  skillOwned2[skKey3] = (skillOwned2[skKey3] || 0) + 1; // 단계 올림
  applyUpgrades2(); // 희귀 탐사 확률 반영 (upgrades.js)
} // buySkill2 끝

function rareBoostBonus2() { // [함수] rareBoostBonus2: 희귀 탐사 스킬로 늘어나는 금속·희귀 확률 배수(0.25 = +25%) — upgrades.js의 applyUpgrades2가 사용
  if (!skillOwned2.rareBoost) return 0; // 없으면 0
  return skillVal2('rareBoost', 'boost'); // 지금 단계 값
} // rareBoostBonus2 끝

function resetSkills2() { // [함수] resetSkills2: 스킬 초기화(처음부터 다시 시작할 때)
  for (const ownKey2 in skillOwned2) delete skillOwned2[ownKey2]; // [변수] ownKey2: 스킬 종류 / 모두 지우기
  vacuumTimer2 = 0; shieldTimer2 = 0; shieldCd2 = 0; dashCd2 = 0; scanTimer2 = 0; scanCd2 = 0; // 시간 초기화
  dashMove2.on = false; // 돌진 멈춤
  emergencyReady2 = true; // 긴급 귀환 충전
  applyUpgrades2(); // 확률 원래대로
} // resetSkills2 끝

// ================= 화면 표시 캔버스(궤도 스캔 지도·다음 목적지 표시) =================
const radarCanvas2 = document.getElementById('radar2'); // [변수] radarCanvas2: 화면 크기 캔버스
const radarCtx2 = radarCanvas2.getContext('2d'); // [변수] radarCtx2: 캔버스 붓
const radarColors2 = { common: '#3ff2ff', metal: '#b06bff', rare: '#e0a526' }; // [변수] radarColors2: 등급별 표시 색(육각형과 같음)

function updateRadar2() { // [함수] updateRadar2: 캔버스 그리기(매 프레임) — 궤도 스캔 지도 + 다음 목적지 표시(space_info.js)
  const rw3 = window.innerWidth; // [변수] rw3: 화면 너비
  const rh3 = window.innerHeight; // [변수] rh3: 화면 높이
  if (radarCanvas2.width !== rw3 || radarCanvas2.height !== rh3) { radarCanvas2.width = rw3; radarCanvas2.height = rh3; } // 화면 크기에 맞춤
  radarCtx2.clearRect(0, 0, rw3, rh3); // 지우기
  if (landState2 !== 'space' || gameOver2) return; // 우주가 아니면 그리지 않음
  drawNextTarget2(radarCtx2, rw3, rh3); // 다음 목적지 표시 (space_info.js)
  drawAlienMarker2(radarCtx2, rw3, rh3); // 전투 중 외계인 위치 표시 (combat.js)
  drawBlackHoleMarker2(radarCtx2, rw3, rh3); // 블랙홀 위치 표시 (warp.js)
  if (scanTimer2 > 0) drawOrbitScan2(rw3); // 궤도 스캔 켜져 있으면 지도
} // updateRadar2 끝

function drawOrbitScan2(rw5) { // [함수] drawOrbitScan2: 궤도 스캔 — 오른쪽 위 원형 지도(우주선 기준, 위쪽 = 앞) / [변수] rw5: 화면 너비
  const mcx2 = rw5 - rw5 * 0.065 - 90; // [변수] mcx2: 지도 중심 x
  const mcy2 = 150; // [변수] mcy2: 지도 중심 y(스킬 표시 아래)
  const mr2 = 85; // [변수] mr2: 지도 반지름(px)
  const mapRange2 = 200 + 60 * ((skillOwned2.orbitScan || 1) - 1); // [변수] mapRange2: 지도에 담는 거리(m, 단계마다 넓어짐)
  radarCtx2.globalAlpha = 1; // 투명도
  radarCtx2.fillStyle = 'rgba(0, 8, 14, 0.6)'; radarCtx2.beginPath(); radarCtx2.arc(mcx2, mcy2, mr2, 0, Math.PI * 2); radarCtx2.fill(); // 바탕
  radarCtx2.strokeStyle = 'rgba(166, 255, 61, 0.7)'; radarCtx2.lineWidth = 1; radarCtx2.stroke(); // 테두리
  radarCtx2.beginPath(); radarCtx2.arc(mcx2, mcy2, mr2 / 2, 0, Math.PI * 2); radarCtx2.stroke(); // 안쪽 원(절반 거리)
  radarCtx2.fillStyle = '#a6ff3d'; radarCtx2.beginPath(); radarCtx2.moveTo(mcx2, mcy2 - 6); radarCtx2.lineTo(mcx2 + 4, mcy2 + 4); radarCtx2.lineTo(mcx2 - 4, mcy2 + 4); radarCtx2.fill(); // 가운데 우주선
  const inv2 = ship2.quaternion.clone().invert(); // [변수] inv2: 세상 → 우주선 기준 회전
  activeDebris2.forEach((md2) => { // [변수] md2: 쓰레기 하나
    const loc2 = md2.position.clone().sub(ship2.position).applyQuaternion(inv2); // [변수] loc2: 우주선 기준 위치(-z가 앞)
    const flat2 = Math.hypot(loc2.x, loc2.z); // [변수] flat2: 위에서 본 거리
    const k3 = Math.min(1, flat2 / mapRange2) * mr2 / Math.max(flat2, 1e-6); // [변수] k3: 지도 배율(범위 밖은 가장자리)
    radarCtx2.fillStyle = radarColors2[md2.userData.tier]; // 등급 색
    radarCtx2.beginPath(); radarCtx2.arc(mcx2 + loc2.x * k3, mcy2 + loc2.z * k3, md2.userData.tier === 'common' ? 2.5 : 4, 0, Math.PI * 2); radarCtx2.fill(); // 점
  }); // 쓰레기 끝
  radarCtx2.fillStyle = '#c9faff'; radarCtx2.font = '11px Consolas, monospace'; radarCtx2.fillText(`ORBIT SCAN · ${Math.ceil(scanTimer2)}s`, mcx2 - 52, mcy2 + mr2 + 16); // 남은 시간
} // drawOrbitScan2 끝

// ================= 자동 수거 [G] =================
const pullDir2 = new THREE.Vector3(); // [변수] pullDir2: 쓰레기 → 우주선 방향 계산용
const pulseRing2 = document.getElementById('pulse2'); // [변수] pulseRing2: 자동 수거 때 퍼지는 원 효과

function useVacuum2() { // [함수] useVacuum2: 자동 수거 사용 — 반경 안 쓰레기를 끌어당기기 시작
  const vr2 = skillVal2('vacuum', 'radius'); // [변수] vr2: 지금 단계 반경
  let caught2 = 0; // [변수] caught2: 끌어당긴 쓰레기 수
  activeDebris2.forEach((vd2) => { // [변수] vd2: 쓰레기 하나
    const vgap2 = vd2.position.distanceTo(ship2.position) - vd2.userData.radius - shipRadius2; // [변수] vgap2: 표면 사이 거리
    if (vgap2 <= vr2) { vd2.userData.pulling = true; caught2++; } // 반경 안이면 끌어당기기 시작
  }); // 쓰레기 끝
  vacuumTimer2 = skillVal2('vacuum', 'cd'); // 재사용 대기 시작
  pulseRing2.classList.remove('on2'); void pulseRing2.offsetWidth; pulseRing2.classList.add('on2'); // 퍼지는 원 효과 다시 재생
  if (caught2 === 0) showAlert2('AUTO COLLECT · 자동 수거', `반경 ${toAU2(vr2)} 안에 쓰레기가 없습니다`); // 없으면 안내
} // useVacuum2 끝

// ================= 돌진 [Z] =================
function useDash2() { // [함수] useDash2: 조준한 쓰레기 바로 앞(수거 거리 안)으로 빠르게 이동
  const dt3 = scannedTarget2; // [변수] dt3: 지금 데이터 창에 잡힌(조준한) 쓰레기
  if (!dt3) { showAlert2('DASH · 돌진', '조준한 쓰레기가 없습니다'); return; } // 대상이 없으면 안내
  const dgap2 = dt3.position.distanceTo(ship2.position) - dt3.userData.radius - shipRadius2; // [변수] dgap2: 표면 사이 거리
  if (dgap2 > skillVal2('dash', 'range')) { showAlert2('DASH · 돌진', `돌진 가능 거리 ${toAU2(skillVal2('dash', 'range'))} 이내만`); return; } // 너무 멀면 안내
  const stopGap2 = Math.max(4, pickupRange2 * 0.5); // [변수] stopGap2: 쓰레기 표면에서 멈출 거리(수거 거리 안쪽)
  dashMove2.from.copy(ship2.position); // 출발점
  dashMove2.to.copy(ship2.position).sub(dt3.position).setLength(dt3.userData.radius + shipRadius2 + stopGap2).add(dt3.position); // 도착점: 쓰레기 앞
  dashMove2.t = 0; // 시작
  dashMove2.on = true; // 켜기
  dashCd2 = skillVal2('dash', 'cd'); // 재사용 대기
  startShake2(0.01, 0.3); // 살짝 흔들림 (effects.js)
} // useDash2 끝

// ================= 키 입력 =================
window.addEventListener('keydown', (e15) => { // [변수] e15: 키 이벤트 정보 / G 자동 수거, V 보호막, Z 돌진, X 궤도 스캔
  if (e15.repeat || landState2 !== 'space' || gameOver2 || document.pointerLockElement !== document.body) return; // 우주 비행 중에만
  const cdAlert2 = (nm2, left4) => showAlert2('SKILL COOLDOWN · 재충전 중', `${nm2} ${Math.ceil(left4)}초 뒤 사용 가능`); // [변수] cdAlert2: 재충전 안내 함수 / [변수] nm2: 스킬 이름, left4: 남은 시간
  if (e15.code === 'KeyG' && skillOwned2.vacuum) { if (vacuumTimer2 > 0) cdAlert2('자동 수거', vacuumTimer2); else useVacuum2(); } // G: 자동 수거
  if (e15.code === 'KeyV' && skillOwned2.shield) { if (shieldCd2 > 0) cdAlert2('보호막', shieldCd2); else { shieldTimer2 = skillVal2('shield', 'dur'); shieldCd2 = skillVal2('shield', 'cd'); } } // V: 보호막
  if (e15.code === 'KeyZ' && skillOwned2.dash) { if (dashCd2 > 0) cdAlert2('돌진', dashCd2); else useDash2(); } // Z: 돌진
  if (e15.code === 'KeyX' && skillOwned2.orbitScan) { if (scanCd2 > 0) cdAlert2('궤도 스캔', scanCd2); else { scanTimer2 = skillVal2('orbitScan', 'dur'); scanCd2 = skillVal2('orbitScan', 'cd'); } } // X: 궤도 스캔
}); // 키 끝

function updateVacuum2(vcStep2) { // [함수] updateVacuum2: 스킬 시간 줄이기 + 돌진 이동 + 끌려오는 쓰레기 이동·수거(매 프레임) / [변수] vcStep2: 프레임 시간
  vacuumTimer2 = Math.max(0, vacuumTimer2 - vcStep2); // 자동 수거 대기
  shieldTimer2 = Math.max(0, shieldTimer2 - vcStep2); shieldCd2 = Math.max(0, shieldCd2 - vcStep2); // 보호막
  dashCd2 = Math.max(0, dashCd2 - vcStep2); // 돌진
  scanTimer2 = Math.max(0, scanTimer2 - vcStep2); scanCd2 = Math.max(0, scanCd2 - vcStep2); // 궤도 스캔
  if (dashMove2.on) { // 돌진 중
    dashMove2.t = Math.min(1, dashMove2.t + vcStep2 / dashTime2); // 진행
    const ease2 = 1 - Math.pow(1 - dashMove2.t, 3); // [변수] ease2: 처음엔 빠르고 끝에서 부드럽게 멈춤
    ship2.position.lerpVectors(dashMove2.from, dashMove2.to, ease2); // 위치 이동
    velocity2.set(0, 0, 0); // 속도는 0(도착하면 멈춰 있음)
    if (dashMove2.t >= 1) dashMove2.on = false; // 도착
  } // 돌진 끝
  for (let vq2 = activeDebris2.length - 1; vq2 >= 0; vq2--) { // [변수] vq2: 쓰레기 순번(뒤에서부터 — 수거하면 목록에서 빠지므로)
    const pd3 = activeDebris2[vq2]; // [변수] pd3: 쓰레기 하나
    if (!pd3.userData.pulling) continue; // 끌려오는 중이 아니면 건너뜀
    pullDir2.copy(ship2.position).sub(pd3.position); // 쓰레기 → 우주선
    const pdist2 = pullDir2.length(); // [변수] pdist2: 중심 사이 거리
    if (pdist2 > pd3.userData.radius + shipRadius2 + 2) { pd3.position.addScaledVector(pullDir2.normalize(), Math.min(pdist2, pullSpeed2 * vcStep2)); continue; } // 아직 멀면 다가옴
    const fail2 = collectPiece2(pd3); // [변수] fail2: 수거 실패 이유(없으면 성공)
    if (fail2) { pd3.userData.pulling = false; showAlert2(fail2[0], fail2[1]); } // 용량·연료가 모자라면 멈추고 안내
  } // 쓰레기 끝
} // updateVacuum2 끝

function shieldActive2() { // [함수] shieldActive2: 지금 충돌 피해를 막는지(보호막 또는 돌진 중) — debris_spawn.js에서 사용
  return shieldTimer2 > 0 || dashMove2.on; // 결과
} // shieldActive2 끝

function tryEmergency2() { // [함수] tryEmergency2: 긴급 귀환 — 내구도 0일 때 장치가 있고 충전돼 있으면 가장 가까운 기지로 귀환(true), 아니면 false
  if (!skillOwned2.emergency || !emergencyReady2) return false; // 장치가 없거나 이미 썼으면 게임 오버
  emergencyReady2 = false; // 사용(기지에 들르면 다시 충전)
  hull2 = hullMax2 * skillVal2('emergency', 'hull'); // 단계에 맞는 내구도로 버팀
  let homeBody3 = null; // [변수] homeBody3: 가장 가까운 기지 천체
  let homeGap3 = Infinity; // [변수] homeGap3: 그 거리
  solarBodies2.forEach((eb3) => { if (!builtBases2[eb3.info.id] || !eb3.mesh.visible) return; const eg2 = ship2.position.distanceTo(eb3.mesh.position); if (eg2 < homeGap3) { homeGap3 = eg2; homeBody3 = eb3; } }); // [변수] eb3: 천체 하나, eg2: 거리
  if (!homeBody3) homeBody3 = startBody2; // 화면에 보이는 기지가 없으면 달 초기 기지로
  startTransit2('land', homeBody3); // 귀환 전환 (landing.js)
  transitTitle2.textContent = `EMERGENCY RETURN · 선체 위험 — ${homeBody3.info.ko} 기지로 긴급 귀환`; // 제목
  return true; // 게임 오버 막음
} // tryEmergency2 끝

function updateSkillBar2() { // [함수] updateSkillBar2: 오른쪽 위 스킬 상태(사용형 스킬의 준비/남은 시간) + 보호막 화면 효과
  const inSpace3 = landState2 === 'space' && !gameOver2; // [변수] inSpace3: 우주 비행 중인지
  shieldFx2.classList.toggle('on2', inSpace3 && shieldTimer2 > 0); // 보호막 켜져 있으면 가장자리 빛
  const chips2 = []; // [변수] chips2: 표시할 스킬 상태 목록
  const skillChip2 = (key6, label4, active3, cd4) => { if (skillOwned2[key6]) chips2.push(`<span class="${active3 > 0 ? 'act2' : cd4 > 0 ? 'cd2' : 'rdy2'}">${label4} ${active3 > 0 ? Math.ceil(active3) + 's' : cd4 > 0 ? Math.ceil(cd4) + 's' : '준비'}</span>`); }; // [변수] skillChip2: 상태 하나 만드는 함수 / [변수] key6: 스킬, label4: 표시 이름, active3: 켜진 남은 시간, cd4: 재사용 남은 시간
  skillChip2('vacuum', '[G] 수거', 0, vacuumTimer2); // 자동 수거
  skillChip2('shield', '[V] 보호막', shieldTimer2, shieldCd2); // 보호막
  skillChip2('dash', '[Z] 돌진', 0, dashCd2); // 돌진
  skillChip2('orbitScan', '[X] 스캔', scanTimer2, scanCd2); // 궤도 스캔
  if (skillOwned2.emergency) chips2.push(`<span class="${emergencyReady2 ? 'rdy2' : 'cd2'}">긴급 귀환 ${emergencyReady2 ? '충전' : '방전'}</span>`); // 긴급 귀환 상태
  const html3 = inSpace3 ? chips2.join('') : ''; // [변수] html3: 표시 내용
  if (skillBar2.innerHTML !== html3) skillBar2.innerHTML = html3; // 바뀌었을 때만 다시 그림
} // updateSkillBar2 끝
