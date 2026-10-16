// effects.js — 충돌 화면 흔들림, 내구도에 따라 늘어나는 유리창 금, 게임 오버 연출(빙글빙글 추락 + 빨간 GAME OVER)

// ================= 1. 충돌 화면 흔들림 =================
let shakeTime2 = 0; // [변수] shakeTime2: 흔들림이 끝나기까지 남은 시간(초)
let shakeDur2 = 1; // [변수] shakeDur2: 이번 흔들림 전체 시간(초) — 점점 약해지게 할 때 기준
let shakeAmp2 = 0; // [변수] shakeAmp2: 이번 흔들림 세기(카메라가 틀어지는 최대 각도, 라디안)
const hitShakeAmp2 = 0.012; // [변수] hitShakeAmp2: 쓰레기 충돌 때 흔들림 세기(약 0.7도 — '약간')
const hitShakeTime2 = 0.35; // [변수] hitShakeTime2: 쓰레기 충돌 때 흔들림 시간(초)

function startShake2(amp2, dur2) { // [함수] startShake2: 화면 흔들림 시작 / [변수] amp2: 세기, dur2: 시간(초)
  shakeAmp2 = Math.max(amp2, shakeTime2 > 0 ? shakeAmp2 : 0); // 이미 흔들리는 중이면 더 센 쪽 유지
  shakeDur2 = dur2; // 전체 시간 기록
  shakeTime2 = dur2; // 남은 시간 채우기
} // startShake2 끝

function updateShake2(shakeStep2) { // [함수] updateShake2: 카메라를 살짝 틀어서 흔들기(updateCamera2 다음에 부름) / [변수] shakeStep2: 프레임 시간
  if (shakeTime2 <= 0) return; // 흔들림이 없으면 끝
  shakeTime2 = Math.max(0, shakeTime2 - shakeStep2); // 남은 시간 줄이기
  const shakeK2 = shakeAmp2 * (shakeTime2 / shakeDur2); // [변수] shakeK2: 지금 세기(시간이 지날수록 약해짐)
  camera2.rotateX((Math.random() - 0.5) * 2 * shakeK2); // 위아래로 무작위 흔들기
  camera2.rotateY((Math.random() - 0.5) * 2 * shakeK2); // 좌우로 무작위 흔들기
  camera2.rotateZ((Math.random() - 0.5) * 2 * shakeK2); // 기울기 흔들기(카메라는 매 프레임 우주선 방향으로 다시 맞춰지므로 쌓이지 않음)
} // updateShake2 끝

// ================= 2. 유리창 금(내구도가 줄수록 하나씩 늘어남 — 실사풍 금 간 유리 그림은 crack_tex_data.js) =================
const cracksSvg2 = document.getElementById('cracks2'); // [변수] cracksSvg2: 금 그림을 붙이는 SVG(조종석 유리창 부분만 덮음)
const crackCount2 = 4; // [변수] crackCount2: 금 전체 개수(70% · 50% · 20% · 0%마다 하나씩 — 아래 crackStages2)
const crackGroups2 = []; // [변수] crackGroups2: 만들어 둔 금 그림 묶음 목록(처음엔 모두 숨김)
let crackSeed2 = 20261013; // [변수] crackSeed2: 금 모양을 매번 같게 만드는 난수 씨앗

function crackRand2() { // [함수] crackRand2: 씨앗 기반 난수(0~1) — 새로 시작해도 금 모양이 같음
  crackSeed2 = (crackSeed2 * 1664525 + 1013904223) % 4294967296; // 다음 씨앗 계산
  return crackSeed2 / 4294967296; // 0~1로 변환
} // crackRand2 끝

function makeCrack2(crackX2, crackY2, crackSize2, crackPic2) { // [함수] makeCrack2: 충격점 하나에 실사풍 금 간 유리 그림을 붙인 묶음 만들기 / [변수] crackX2·crackY2: 충격점 위치, crackSize2: 크기(금 줄기가 뻗는 길이 기준), crackPic2: 쓸 그림 데이터(crack_tex_data.js)
  const ns2 = 'http://www.w3.org/2000/svg'; // [변수] ns2: SVG 요소를 만들 때 쓰는 이름공간
  const group2 = document.createElementNS(ns2, 'g'); // [변수] group2: 금 하나의 묶음(켜고 끄는 단위)
  group2.setAttribute('class', 'crack2'); // 스타일 이름(평소 숨김, on2이면 보임)
  const crackHalf2 = crackSize2 * 1.4; // [변수] crackHalf2: 그림 한 변의 절반(그림 속 금이 가장자리 94%까지 뻗으므로 줄기 길이 ≈ 크기×1.3이 되게)
  const crackSpin2 = crackRand2() * 360; // [변수] crackSpin2: 그림을 돌리는 각도(도) — 금마다 방향이 달라 보이게
  const crackImg2 = document.createElementNS(ns2, 'image'); // [변수] crackImg2: 금 간 유리 그림(투명 PNG)
  crackImg2.setAttribute('href', crackPic2); // 그림 데이터 지정
  crackImg2.setAttribute('x', (crackX2 - crackHalf2).toFixed(1)); // 왼쪽 위 x(충격점이 그림 한가운데 오게)
  crackImg2.setAttribute('y', (crackY2 - crackHalf2).toFixed(1)); // 왼쪽 위 y
  crackImg2.setAttribute('width', (crackHalf2 * 2).toFixed(1)); // 그림 너비
  crackImg2.setAttribute('height', (crackHalf2 * 2).toFixed(1)); // 그림 높이(정사각형)
  crackImg2.setAttribute('transform', `rotate(${crackSpin2.toFixed(1)} ${crackX2.toFixed(1)} ${crackY2.toFixed(1)})`); // 충격점을 중심으로 돌리기
  crackImg2.setAttribute('class', 'crackImg2'); // 스타일 이름
  group2.appendChild(crackImg2); // 묶음에 넣기
  return group2; // 결과
} // makeCrack2 끝

for (let crackIdx2 = 0; crackIdx2 < crackCount2; crackIdx2++) { // [변수] crackIdx2: 금 순번 / 처음 한 번 모두 만들어 둠
  const edge2 = 0.55 - crackIdx2 * 0.035; // [변수] edge2: 화면 중심에서 떨어진 정도(먼저 생기는 금일수록 가장자리, 나중 금은 안쪽)
  const ang3 = crackRand2() * Math.PI * 2; // [변수] ang3: 충격점이 놓일 방향
  const cx3 = 500 + Math.cos(ang3) * 500 * (edge2 + crackRand2() * 0.3); // [변수] cx3: 충격점 x(가로 1000 기준)
  const cy3 = 300 + Math.sin(ang3) * 300 * (edge2 + crackRand2() * 0.3); // [변수] cy3: 충격점 y(세로 600 기준)
  const crack2 = makeCrack2(cx3, cy3, 90 + crackRand2() * 110 + crackIdx2 * 8, crackTexData2[crackIdx2 % crackTexData2.length]); // [변수] crack2: 만든 금 하나(뒤로 갈수록 조금 큼, 금마다 다른 실사 그림)
  cracksSvg2.appendChild(crack2); // 화면에 붙이기
  crackGroups2.push(crack2); // 목록에 넣기
} // 금 만들기 끝

const crackStages2 = [[70, 1], [50, 2], [20, 3], [0, 4]]; // [변수] crackStages2: [내구도 %, 이때까지 보일 금 개수] — 70% · 50% · 20% · 0%마다 금이 하나씩 생김

function updateCracks2() { // [함수] updateCracks2: 내구도 단계에 맞춰 보이는 금 개수 정하기
  const hullPct2 = hull2 / hullMax2 * 100; // [변수] hullPct2: 지금 내구도(%)
  let show3 = 0; // [변수] show3: 보여 줄 금 개수
  crackStages2.forEach((crackStage2) => { if (hullPct2 <= crackStage2[0]) show3 = crackStage2[1]; }); // [변수] crackStage2: 단계 하나 / 지나간 단계 중 가장 많은 개수
  crackGroups2.forEach((cg2, crackOrder2) => { cg2.classList.toggle('on2', crackOrder2 < show3); }); // [변수] cg2: 금 하나, crackOrder2: 순번 / 앞에서부터 차례대로 보이기
} // updateCracks2 끝

// ================= 3. 게임 오버 연출 =================
const gameOverBox2 = document.getElementById('gameOver2'); // [변수] gameOverBox2: 게임 오버 화면(빨간 테두리 + GAME OVER 글자)
const backToTitle2 = document.getElementById('backToTitle2'); // [변수] backToTitle2: '시작화면으로 돌아가기' 버튼
let deathTime2 = 0; // [변수] deathTime2: 게임 오버 뒤 지난 시간(초)
const deathAxis2 = new THREE.Vector3(); // [변수] deathAxis2: 우주선이 빙글빙글 도는 회전축(우주선 기준)
const deathFall2 = new THREE.Vector3(); // [변수] deathFall2: 추락하는 방향(가장 가까운 천체 쪽)
const deathButtonDelay2 = 2.0; // [변수] deathButtonDelay2: 돌아가기 버튼이 나타나기까지 시간(초)

function startDeath2() { // [함수] startDeath2: 게임 오버 연출 시작
  deathTime2 = 0; // 시간 초기화
  deathAxis2.set(crackRand2() - 0.5, crackRand2() - 0.5, 1.5).normalize(); // 주로 기울며(롤) 함께 뒤집히는 회전축
  let fallBody2 = null; // [변수] fallBody2: 가장 가까운 천체(이쪽으로 추락)
  let nearGap2 = Infinity; // [변수] nearGap2: 그 천체 표면까지 거리
  solarBodies2.forEach((db2) => { const fallGap2 = ship2.position.distanceTo(db2.mesh.position) - db2.radius; if (fallGap2 < nearGap2) { nearGap2 = fallGap2; fallBody2 = db2; } }); // [변수] db2: 천체 하나, fallGap2: 표면까지 거리 / 가장 가까운 천체 찾기
  deathFall2.copy(fallBody2.mesh.position).sub(ship2.position).normalize(); // 그 천체 쪽 방향
  scanPanel2.style.display = 'none'; // 쓰레기 정보 숨김
  planetPanel2.style.display = 'none'; // 행성 정보 숨김
  lockBox2.style.display = 'none'; // 타겟 표시 숨김
  landPrompt2.style.display = 'none'; // 착륙 팝업 숨김
  alertBox2.style.display = 'none'; // 경고 숨김
  backToTitle2.style.visibility = 'hidden'; // 버튼은 잠시 뒤에
  gameOverBox2.style.display = 'flex'; // 게임 오버 화면 보이기
  startShake2(0.06, 1.2); // 크게 흔들기
} // startDeath2 끝

function updateDeath2(deathStep2) { // [함수] updateDeath2: 빙글빙글 돌며 추락 / [변수] deathStep2: 프레임 시간
  deathTime2 += deathStep2; // 시간 흐름
  const spin3 = Math.min(3.2, 0.8 + deathTime2 * 1.2); // [변수] spin3: 회전 속도(라디안/초) — 점점 빨라짐
  ship2.rotateOnAxis(deathAxis2, spin3 * deathStep2); // 빙글빙글 회전
  velocity2.addScaledVector(deathFall2, 30 * deathStep2); // 천체 쪽으로 점점 빨라지며 추락
  if (velocity2.length() > 220) velocity2.setLength(220); // 너무 빨라지지 않게
  ship2.position.addScaledVector(velocity2, deathStep2); // 위치 이동
  pushOutOfPlanets2(); // 천체 안으로 들어가지 않게(표면에 닿으면 미끄러짐)
  if (shakeTime2 <= 0) startShake2(0.015, 0.4); // 추락하는 동안 계속 덜컹거림
  if (deathTime2 >= deathButtonDelay2) backToTitle2.style.visibility = 'visible'; // 잠시 뒤 버튼 보이기
} // updateDeath2 끝

function resetEffects2() { // [함수] resetEffects2: 흔들림·게임 오버 화면 초기화(resetGame2에서 부름)
  shakeTime2 = 0; // 흔들림 끝
  deathTime2 = 0; // 연출 시간 초기화
  gameOverBox2.style.display = 'none'; // 게임 오버 화면 숨김
} // resetEffects2 끝

backToTitle2.addEventListener('click', () => { // '시작화면으로 돌아가기' 버튼
  resetGame2(); // 모든 상태 처음으로 (collect.js)
  showStartMenu2(); // 시작 화면 보이기(START + 'ESC : 메뉴') (input.js)
}); // 버튼 끝
