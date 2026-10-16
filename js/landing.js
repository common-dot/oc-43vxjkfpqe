// landing.js — 착륙: 행성 조준 시 착륙 준비 팝업 → [L] 착륙 시퀀스(화면 전환 + 가로 게이지) → 착륙한 지표 화면 → [T] 이륙
// - 지구(출발 행성)와 태양은 착륙 대상에서 제외
// - 전환 시간은 행성까지 거리에 비례(가까우면 짧고, 멀면 길게)

// ================= 1. 상태 =================
let landState2 = 'space'; // [변수] landState2: 지금 상태('space' 우주 비행 / 'transit' 전환 중 / 'landed' 착륙)
let landTarget2 = null; // [변수] landTarget2: 착륙(또는 이륙)할 천체
let transitKind2 = 'land'; // [변수] transitKind2: 전환 종류('land' 착륙 / 'launch' 이륙)
let transitStart2 = 0; // [변수] transitStart2: 전환 시작 시각(밀리초)
let transitDuration2 = 4000; // [변수] transitDuration2: 전환에 걸리는 시간(밀리초)
let transitDistAU2 = 0; // [변수] transitDistAU2: 전환 시작 때 천체까지 거리(AU)
const landApproachDir2 = new THREE.Vector3(); // [변수] landApproachDir2: 착륙 전 우주선이 있던 방향(천체 중심 기준) — 이륙할 때 그쪽으로 나옴
const noLanding2 = ['earth', 'sun']; // [변수] noLanding2: 착륙 팝업을 띄우지 않는 천체(출발 행성 지구, 태양)

const landPrompt2 = document.getElementById('landPrompt2'); // [변수] landPrompt2: 착륙 준비 팝업
const landPromptTitle2 = document.getElementById('landPromptTitle2'); // [변수] landPromptTitle2: 팝업 제목 칸
const transitBox2 = document.getElementById('transit2'); // [변수] transitBox2: 화면 전환 효과 전체
const transitTitle2 = document.getElementById('transitTitle2'); // [변수] transitTitle2: 전환 제목
const transitPhase2 = document.getElementById('transitPhase2'); // [변수] transitPhase2: 지금 단계 문구
const transitFill2 = document.getElementById('transitFill2'); // [변수] transitFill2: 가로 게이지 채움 막대
const transitInfo2 = document.getElementById('transitInfo2'); // [변수] transitInfo2: 거리·남은 시간 문구
const surfaceTag2 = document.getElementById('surfaceTag2'); // [변수] surfaceTag2: 착륙 화면 위쪽 안내 문구

// 전환 화면의 빛줄기(워프 느낌) 미리 만들어 두기
const streakLayer2 = transitBox2.querySelector('.trStreaks2'); // [변수] streakLayer2: 빛줄기를 담는 층
for (let sk2 = 0; sk2 < 70; sk2++) { // [변수] sk2: 빛줄기 순번(70개)
  const streak2 = document.createElement('i'); // [변수] streak2: 빛줄기 하나
  streak2.style.setProperty('--a', (Math.random() * 360).toFixed(1) + 'deg'); // 퍼져 나가는 방향(무작위 각도)
  streak2.style.animationDelay = (-Math.random() * 1.2).toFixed(2) + 's'; // 시작 시점을 흩어 놓음(계속 흐르는 느낌)
  streak2.style.animationDuration = (0.7 + Math.random() * 0.8).toFixed(2) + 's'; // 빛줄기마다 속도 다르게
  streakLayer2.appendChild(streak2); // 층에 추가
} // 빛줄기 끝

// 전환 화면 홀로그램 HUD(가운데 행성 와이어프레임 + 원형 게이지, 왼쪽 단계 목록, 오른쪽 원격 측정)
const holoCv2 = document.getElementById('trHolo2'); // [변수] holoCv2: 목적지 행성 홀로그램 캔버스
const holoCtx2 = holoCv2.getContext('2d'); // [변수] holoCtx2: 홀로그램 붓
const waveCv2 = document.getElementById('trWave2'); // [변수] waveCv2: 신호 파형 캔버스
const waveCtx2 = waveCv2.getContext('2d'); // [변수] waveCtx2: 파형 붓
const trStepsEl2 = document.getElementById('trSteps2'); // [변수] trStepsEl2: 왼쪽 단계 목록
const trPctEl2 = document.getElementById('trPct2'); // [변수] trPctEl2: 진행률 숫자
const trArcEl2 = document.getElementById('trArc2'); // [변수] trArcEl2: 원형 진행 고리
const trAltEl2 = document.getElementById('trAlt2'); // [변수] trAltEl2: 고도 값
const trVelEl2 = document.getElementById('trVel2'); // [변수] trVelEl2: 속도 값
const trHeatEl2 = document.getElementById('trHeat2'); // [변수] trHeatEl2: 선체 온도 값
const trSigEl2 = document.getElementById('trSig2'); // [변수] trSigEl2: 통신 신호 값
const waveHist2 = []; // [변수] waveHist2: 신호 파형 높이 기록(오른쪽으로 갈수록 최신)
let trStepKey2 = ''; // [변수] trStepKey2: 지금 그려 둔 단계 목록 구분값(바뀔 때만 다시 그림)
let trTickHtml2 = ''; // [변수] trTickHtml2: 원형 게이지 바깥 눈금 SVG 글자
for (let tickI2 = 0; tickI2 < 60; tickI2++) { // [변수] tickI2: 눈금 순번(60개 = 6도마다)
  const tickA2 = tickI2 / 60 * Math.PI * 2; // [변수] tickA2: 눈금 각도
  const tkLen2 = tickI2 % 5 === 0 ? 8 : 4; // [변수] tkLen2: 눈금 길이(5개마다 길게)
  trTickHtml2 += `<line${tickI2 % 5 === 0 ? ' class="tickMajor2"' : ''} x1="${(100 + Math.sin(tickA2) * 96).toFixed(1)}" y1="${(100 - Math.cos(tickA2) * 96).toFixed(1)}" x2="${(100 + Math.sin(tickA2) * (96 + tkLen2)).toFixed(1)}" y2="${(100 - Math.cos(tickA2) * (96 + tkLen2)).toFixed(1)}" />`; // 고리 바깥쪽 눈금 선
} // 눈금 끝
document.getElementById('trTicks2').innerHTML = trTickHtml2; // 눈금 넣기

function drawHolo2(hudP2, holoK2) { // [함수] drawHolo2: 목적지 행성을 하늘색 와이어프레임 홀로그램으로 그리기(돌지 않음 — 다가갈수록 커지고 스캔 띠가 훑고 지나감) / [변수] hudP2: 진행률(0~1), holoK2: 기체 행성·고리 정보 { gas, ring }
  const hw7 = holoCv2.width; // [변수] hw7: 캔버스 크기(정사각형)
  holoCtx2.clearRect(0, 0, hw7, hw7); // 지우기
  const hcx2 = hw7 / 2; // [변수] hcx2: 가운데 x
  const hcy2 = hw7 / 2; // [변수] hcy2: 가운데 y
  const holoR2 = hw7 * (0.24 + 0.16 * (transitKind2 === 'land' ? hudP2 : 1 - hudP2)); // [변수] holoR2: 행성 반지름(착륙이면 점점 커지고, 이륙이면 점점 작아짐)
  holoCtx2.lineWidth = 1.2; // 선 굵기
  holoCtx2.strokeStyle = 'rgba(63, 242, 255, 0.85)'; // 하늘색 선
  holoCtx2.shadowColor = '#3ff2ff'; // 선 둘레 빛
  holoCtx2.shadowBlur = 8; // 빛 퍼짐
  holoCtx2.fillStyle = 'rgba(63, 242, 255, 0.06)'; // 행성 안쪽 옅은 빛
  holoCtx2.beginPath(); holoCtx2.arc(hcx2, hcy2, holoR2, 0, Math.PI * 2); holoCtx2.fill(); holoCtx2.stroke(); // 행성 테두리
  holoCtx2.strokeStyle = 'rgba(63, 242, 255, 0.35)'; // 안쪽 선은 옅게
  for (let latI2 = 1; latI2 < 8; latI2++) { // [변수] latI2: 위도선 순번
    const latY2 = holoR2 * Math.cos(latI2 / 8 * Math.PI); // [변수] latY2: 위도선 높이(가운데 기준)
    const latR2 = Math.sqrt(Math.max(0, holoR2 * holoR2 - latY2 * latY2)); // [변수] latR2: 그 높이의 가로 반지름
    holoCtx2.beginPath(); holoCtx2.ellipse(hcx2, hcy2 + latY2, latR2, latR2 * 0.22, 0, 0, Math.PI * 2); holoCtx2.stroke(); // 비스듬히 본 위도선(납작한 타원)
  } // 위도선 끝
  for (let lonI2 = 0; lonI2 < 6; lonI2++) { // [변수] lonI2: 경도선 순번
    const lonRx2 = holoR2 * Math.abs(Math.cos(lonI2 / 6 * Math.PI)); // [변수] lonRx2: 경도선 가로 반지름(각도에 따라 좁아짐)
    holoCtx2.beginPath(); holoCtx2.ellipse(hcx2, hcy2, lonRx2, holoR2, 0, 0, Math.PI * 2); holoCtx2.stroke(); // 경도선(세로 타원)
  } // 경도선 끝
  if (holoK2.ring) { holoCtx2.strokeStyle = 'rgba(143, 247, 255, 0.7)'; holoCtx2.beginPath(); holoCtx2.ellipse(hcx2, hcy2, holoR2 * 1.9, holoR2 * 0.42, -0.25, 0, Math.PI * 2); holoCtx2.stroke(); holoCtx2.beginPath(); holoCtx2.ellipse(hcx2, hcy2, holoR2 * 1.55, holoR2 * 0.34, -0.25, 0, Math.PI * 2); holoCtx2.stroke(); } // 고리 행성(토성): 두 겹 고리
  const scanY2 = hcy2 - holoR2 + (performance.now() / 1400 % 1) * holoR2 * 2; // [변수] scanY2: 위에서 아래로 훑고 지나가는 스캔 띠 높이
  const scanG2 = holoCtx2.createLinearGradient(0, scanY2 - 14, 0, scanY2 + 2); // [변수] scanG2: 스캔 띠 그라데이션(아래쪽 끝이 밝음)
  scanG2.addColorStop(0, 'rgba(63, 242, 255, 0)'); scanG2.addColorStop(1, 'rgba(160, 250, 255, 0.55)'); // 위는 투명, 아래 끝은 밝게
  holoCtx2.save(); holoCtx2.beginPath(); holoCtx2.arc(hcx2, hcy2, holoR2, 0, Math.PI * 2); holoCtx2.clip(); holoCtx2.fillStyle = scanG2; holoCtx2.fillRect(hcx2 - holoR2, scanY2 - 14, holoR2 * 2, 16); holoCtx2.restore(); // 행성 안쪽에만 스캔 띠
  const tgtA2 = performance.now() / 300 % 2 < 1; // [변수] tgtA2: 착륙 지점 표시 깜빡임(켜짐/꺼짐)
  if (tgtA2 && !holoK2.gas) { holoCtx2.strokeStyle = '#ffb347'; holoCtx2.shadowColor = '#ffb347'; holoCtx2.lineWidth = 1.6; holoCtx2.strokeRect(hcx2 + holoR2 * 0.22 - 7, hcy2 + holoR2 * 0.18 - 7, 14, 14); holoCtx2.beginPath(); holoCtx2.moveTo(hcx2 + holoR2 * 0.22 + 7, hcy2 + holoR2 * 0.18 - 7); holoCtx2.lineTo(hcx2 + holoR2 * 0.62, hcy2 - holoR2 * 0.32); holoCtx2.stroke(); } // 착륙 지점 표시(주황 네모 + 지시선, 지표가 있는 천체만)
  holoCtx2.shadowBlur = 0; // 빛 퍼짐 끄기(다음 그림에 영향 없게)
} // drawHolo2 끝

function drawWave2(sig2) { // [함수] drawWave2: 오른쪽 패널 신호 파형 그리기(왼쪽으로 흘러감) / [변수] sig2: 지금 신호 세기(0~1)
  waveHist2.push(sig2 * (0.55 + 0.45 * Math.sin(performance.now() / 90)) * (0.7 + Math.random() * 0.3)); // 새 파형 높이 추가(신호 세기 × 흔들림)
  if (waveHist2.length > 64) waveHist2.shift(); // 오래된 값 버리기(64칸 유지)
  const wvW2 = waveCv2.width; // [변수] wvW2: 캔버스 가로
  const wvH2 = waveCv2.height; // [변수] wvH2: 캔버스 세로
  waveCtx2.clearRect(0, 0, wvW2, wvH2); // 지우기
  waveCtx2.strokeStyle = 'rgba(63, 242, 255, 0.18)'; // 가운데 기준선 색
  waveCtx2.beginPath(); waveCtx2.moveTo(0, wvH2 / 2); waveCtx2.lineTo(wvW2, wvH2 / 2); waveCtx2.stroke(); // 가운데 기준선
  waveCtx2.strokeStyle = '#3ff2ff'; // 파형 색
  waveCtx2.shadowColor = '#3ff2ff'; // 파형 빛
  waveCtx2.shadowBlur = 6; // 빛 퍼짐
  waveCtx2.beginPath(); // 파형 시작
  waveHist2.forEach((wvY2, wvI2) => { const wvX2 = wvI2 / 63 * wvW2; const wy3 = wvH2 / 2 + (wvI2 % 2 ? 1 : -1) * wvY2 * wvH2 * 0.45; if (wvI2) waveCtx2.lineTo(wvX2, wy3); else waveCtx2.moveTo(wvX2, wy3); }); // [변수] wvY2: 파형 높이, wvI2: 순번, wvX2: 가로 위치, wy3: 세로 위치 / 위아래로 번갈아 튀는 파형
  waveCtx2.stroke(); // 그리기
  waveCtx2.shadowBlur = 0; // 빛 퍼짐 끄기
} // drawWave2 끝

function updateTransitHud2(hudP2, hudPh2) { // [함수] updateTransitHud2: 전환 화면 HUD 갱신(매 프레임, updateTransit2가 부름) / [변수] hudP2: 진행률(0~1), hudPh2: 단계 문구 목록
  const hudIdx2 = Math.min(hudPh2.length - 1, Math.floor(hudP2 * (hudPh2.length - 1) + 0.0001)); // [변수] hudIdx2: 지금 단계 번호(위 단계 문구와 같은 계산)
  const stepKey3 = hudPh2.join('|') + hudIdx2; // [변수] stepKey3: 단계 목록 + 지금 단계(바뀔 때만 다시 그림)
  if (stepKey3 !== trStepKey2) { trStepKey2 = stepKey3; trStepsEl2.innerHTML = hudPh2.map((stTxt2, stI2) => `<div class="${stI2 < hudIdx2 || hudP2 >= 1 ? 'stDone2' : stI2 === hudIdx2 ? 'stNow2' : ''}"><i></i>${stTxt2}</div>`).join(''); } // [변수] stTxt2: 단계 문구, stI2: 단계 번호 / 끝난 단계는 채운 마름모, 지금 단계는 깜빡임
  trArcEl2.style.strokeDasharray = `${(hudP2 * 552.92).toFixed(1)} 552.92`; // 원형 고리 채우기(둘레 552.92)
  trPctEl2.innerHTML = `${Math.floor(hudP2 * 100)}<small>%</small>`; // 진행률 숫자
  const gasNow2 = !!(surfaceLooks2[landTarget2.info.id] && surfaceLooks2[landTarget2.info.id].gas); // [변수] gasNow2: 기체 행성인지
  const towardK2 = transitKind2 === 'land' ? hudP2 : 1 - hudP2; // [변수] towardK2: 표면에 가까운 정도(착륙은 점점 1로, 이륙은 점점 0으로)
  const altKm2 = Math.max(0, transitKind2 === 'land' ? transitDistAU2 * 149597870 * (1 - hudP2) : 400 * hudP2 * hudP2); // [변수] altKm2: 표면까지 거리(km) — 착륙은 실제 거리에서 0으로, 이륙은 궤도 높이(약 400 km)까지
  trAltEl2.textContent = altKm2 >= 1000 ? `${Math.round(altKm2).toLocaleString()} km` : `${altKm2.toFixed(1)} km`; // 고도 표시
  const velKm2 = transitKind2 === 'land' ? 7.8 * (1 - towardK2) + 0.02 : 0.02 + 7.8 * hudP2; // [변수] velKm2: 속도(km/s) — 착륙은 점점 줄고, 이륙은 점점 빨라짐
  trVelEl2.textContent = `${velKm2.toFixed(2)} km/s`; // 속도 표시
  const heat3 = gasNow2 ? 140 + 900 * Math.exp(-Math.pow((towardK2 - 0.6) / 0.15, 2)) : 120 + 1500 * Math.exp(-Math.pow((towardK2 - 0.55) / 0.12, 2)); // [변수] heat3: 선체 온도(°C) — 대기권 진입 무렵 가장 뜨거움
  trHeatEl2.textContent = `${Math.round(heat3).toLocaleString()} °C`; // 온도 표시
  trHeatEl2.classList.toggle('teleHot2', heat3 > 600); // 뜨거우면 주황 강조
  const sig2 = 0.92 - 0.35 * Math.exp(-Math.pow((towardK2 - 0.55) / 0.12, 2)); // [변수] sig2: 통신 신호(대기권 진입 때 잠깐 약해짐)
  trSigEl2.textContent = `${Math.round(sig2 * 100 - Math.random() * 3)} %`; // 신호 표시(조금씩 흔들림)
  drawHolo2(hudP2, { gas: gasNow2, ring: !!landTarget2.info.ring }); // 가운데 행성 홀로그램
  drawWave2(sig2); // 신호 파형
} // updateTransitHud2 끝

// ================= 2. 착륙 지표 화면(행성별 모습) =================
const surfaceLooks2 = { // [변수] surfaceLooks2: 행성별 지표 모습 [하늘 위쪽 색, 지평선 색, 안개(없으면 null), 밝기, 기체 행성 여부, 바위 수]
  moon: { sky: ['#000000', '#04060a'], fog: null, light: 1.6, gas: false, rocks: 60, showEarth: true }, // 달: 검은 하늘, 지구가 떠 있음
  mars: { sky: ['#a9805f', '#e8c49a'], fog: ['#d8a982', 300, 2200], light: 1.4, gas: false, rocks: 70 }, // 화성: 버터색 하늘, 붉은 땅
  jupiter: { sky: ['#8f6845', '#e6cfaa'], fog: ['#d9bf98', 200, 2600], light: 1.2, gas: true }, // 목성: 갈색 구름 바다 위 부유 플랫폼
  saturn: { sky: ['#a8925f', '#f0e2b6'], fog: ['#e3d29f', 200, 2600], light: 1.1, gas: true }, // 토성: 연노랑 구름 바다
  uranus: { sky: ['#4ea7b0', '#bff0f2'], fog: ['#9fe3e8', 200, 2600], light: 0.9, gas: true }, // 천왕성: 청록 구름 바다
  neptune: { sky: ['#183a8f', '#5b8be8'], fog: ['#3b6fd8', 200, 2600], light: 0.8, gas: true } // 해왕성: 짙은 파랑 구름 바다
}; // 지표 모습 끝

let surfaceScene2 = null; // [변수] surfaceScene2: 착륙 화면 장면(착륙할 때마다 새로 만듦)
const surfaceCam2 = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 9000); // [변수] surfaceCam2: 착륙 화면 카메라(조종석 시점)
surfaceCam2.rotation.order = 'YXZ'; // 좌우 → 상하 순서로 회전(지평선이 기울지 않게)
let surfaceYaw2 = 0; // [변수] surfaceYaw2: 착륙 화면 좌우 시선 각도
let surfacePitch2 = 0; // [변수] surfacePitch2: 착륙 화면 상하 시선 각도
window.addEventListener('resize', () => { surfaceCam2.aspect = window.innerWidth / window.innerHeight; surfaceCam2.updateProjectionMatrix(); }); // 창 크기에 맞춤

renderer2.shadowMap.enabled = true; // 그림자 켜기(착륙 화면의 기지·바위 그림자)
renderer2.shadowMap.type = THREE.PCFSoftShadowMap; // 부드러운 그림자 가장자리
let surfaceEnv2 = null; // [변수] surfaceEnv2: 착륙 화면 금속 반사용 환경(처음 착륙할 때 한 번 만듦)
const groundCols2 = { moon: ['#8e8b85', '#4c4a46', '#b3b0a9'], mars: ['#a8582f', '#5d2a17', '#c98a5c'] }; // [변수] groundCols2: 암석 천체 지표 색 [바탕, 어두운 얼룩, 밝은 자갈]

function makeGroundTex2(gc3) { // [함수] makeGroundTex2: 이어 붙여도 이음새 없는 지표 그림(흙·자갈·작은 구덩이) / [변수] gc3: [바탕, 어두운, 밝은] 색
  return makeCanvasTexture2(1024, 1024, (gtx2, gw3, gh6) => { // [변수] gtx2: 붓, gw3·gh6: 그림 크기
    gtx2.fillStyle = gc3[0]; gtx2.fillRect(0, 0, gw3, gh6); // 바탕
    const wrap2 = (fn4) => { for (let wrapX2 = -1; wrapX2 <= 1; wrapX2++) for (let oy3 = -1; oy3 <= 1; oy3++) { gtx2.save(); gtx2.translate(wrapX2 * gw3, oy3 * gh6); fn4(); gtx2.restore(); } }; // [변수] wrap2: 가장자리를 넘어가는 무늬를 반대편에도 그리는 함수(이음새 없음) / [변수] fn4: 그리는 함수, wrapX2·oy3: 옮길 칸
    for (let gn3 = 0; gn3 < 160; gn3++) { const gx5 = Math.random() * gw3; const gy5 = Math.random() * gh6; const gr4 = 30 + Math.random() * 140; const gg3 = gtx2.createRadialGradient(gx5, gy5, 0, gx5, gy5, gr4); gg3.addColorStop(0, gc3[Math.random() > 0.5 ? 1 : 2] + '55'); gg3.addColorStop(1, gc3[0] + '00'); wrap2(() => { gtx2.fillStyle = gg3; gtx2.fillRect(gx5 - gr4, gy5 - gr4, gr4 * 2, gr4 * 2); }); } // [변수] gn3: 얼룩 순번, gx5·gy5: 위치, gr4: 크기, gg3: 번짐 / 큰 얼룩
    for (let gk3 = 0; gk3 < 26; gk3++) { const kx2 = Math.random() * gw3; const ky2 = Math.random() * gh6; const kr2 = 6 + Math.random() * 30; wrap2(() => { gtx2.strokeStyle = 'rgba(255,255,255,0.12)'; gtx2.lineWidth = kr2 * 0.25; gtx2.beginPath(); gtx2.arc(kx2, ky2 - kr2 * 0.1, kr2, 0, Math.PI * 2); gtx2.stroke(); gtx2.fillStyle = 'rgba(0,0,0,0.18)'; gtx2.beginPath(); gtx2.arc(kx2, ky2 + kr2 * 0.1, kr2 * 0.85, 0, Math.PI * 2); gtx2.fill(); }); } // [변수] gk3: 구덩이 순번, kx2·ky2: 위치, kr2: 크기 / 작은 구덩이(밝은 테두리 + 어두운 안쪽)
    for (let pebble2 = 0; pebble2 < 14000; pebble2++) { gtx2.fillStyle = Math.random() > 0.5 ? gc3[2] + '66' : gc3[1] + '66'; const gs2 = 0.6 + Math.random() * 1.8; gtx2.beginPath(); gtx2.arc(Math.random() * gw3, Math.random() * gh6, gs2, 0, Math.PI * 2); gtx2.fill(); } // [변수] pebble2: 자갈 순번, gs2: 크기 / 둥근 자갈·모래 알갱이
  }); // 그림 끝
} // makeGroundTex2 끝

function groundHeight2(gx3, gz3) { // [함수] groundHeight2: 지표 높이(완만한 언덕) / [변수] gx3·gz3: 지표 위 위치
  return Math.sin(gx3 * 0.004 + 1.3) * Math.cos(gz3 * 0.005 + 0.7) * 26 + Math.sin(gx3 * 0.013 + gz3 * 0.011) * 6 - Math.min(18, 2400 / (40 + Math.hypot(gx3, gz3))); // 큰 굴곡 + 잔물결 − 착륙 지점 주변은 살짝 평평하게
} // groundHeight2 끝

function makeSkyTexture2(topColor2, horizonColor2) { // [함수] makeSkyTexture2: 위→지평선 색 그라데이션 하늘 그림 / [변수] topColor2: 위쪽 색, horizonColor2: 지평선 색
  return makeCanvasTexture2(16, 512, (skc2, skw2, skh2) => { const skg2 = skc2.createLinearGradient(0, 0, 0, skh2); skg2.addColorStop(0, topColor2); skg2.addColorStop(0.5, horizonColor2); skg2.addColorStop(1, horizonColor2); skc2.fillStyle = skg2; skc2.fillRect(0, 0, skw2, skh2); }); // [변수] skc2: 붓, skg2: 세로 그라데이션
} // makeSkyTexture2 끝

function buildSurface2(body4) { // [함수] buildSurface2: 착륙한 천체의 지표 화면 만들기 / [변수] body4: 천체
  const look2 = surfaceLooks2[body4.info.id]; // [변수] look2: 이 천체의 지표 모습 설정
  const sfScene2 = new THREE.Scene(); // [변수] sfScene2: 새 장면
  const skyDome2 = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), new THREE.MeshBasicMaterial({ map: makeSkyTexture2(look2.sky[0], look2.sky[1]), side: THREE.BackSide, fog: false })); // [변수] skyDome2: 하늘 돔
  sfScene2.add(skyDome2); // 하늘 추가
  if (look2.fog) sfScene2.fog = new THREE.Fog(look2.fog[0], look2.fog[1], look2.fog[2]); // 대기가 있으면 안개(먼 곳이 흐려짐)
  const sfSun2 = new THREE.DirectionalLight(0xfff2dd, 1.35 * look2.light); // [변수] sfSun2: 햇빛
  sfSun2.position.set(0.45 * 400, 0.62 * 400, 0.55 * 400 + baseCenterZ2); // 조종석 뒤쪽 위에서 비춤(정면의 기지가 밝게 보이고, 그림자가 길게 드리움)
  sfSun2.target.position.set(0, 0, baseCenterZ2); // 기지 중심을 향함
  sfSun2.castShadow = true; // 그림자 드리움
  sfSun2.shadow.mapSize.set(2048, 2048); // 그림자 선명도
  Object.assign(sfSun2.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 1000 }); // 기지 주변만 그림자 계산(선명하게)
  sfSun2.shadow.bias = -0.0005; // 그림자 줄무늬 방지
  sfSun2.shadow.normalBias = 0.4; // 그림자 줄무늬 방지(경사면)
  sfScene2.add(sfSun2, sfSun2.target, new THREE.HemisphereLight(look2.fog ? look2.fog[0] : 0x6a7080, 0x2a2622, 0.45 * look2.light)); // 햇빛 + 하늘·땅 반사광
  if (!surfaceEnv2) surfaceEnv2 = new THREE.PMREMGenerator(renderer2).fromScene(new FX2.RoomEnvironment(), 0.04).texture; // 금속 반사 환경(한 번만)
  sfScene2.environment = surfaceEnv2; // 금속·외피가 주변을 은은하게 비춤
  const groundTex2 = groundCols2[body4.info.id] ? makeGroundTex2(groundCols2[body4.info.id]) : (loadPlanetTex2(body4.info.id, true) || makeCanvasTexture2(1024, 512, body4.info.paint)); // [변수] groundTex2: 지표 질감(암석 천체: 흙·자갈 그림, 기체 행성: 행성 구름 그림)
  groundTex2.wrapS = THREE.RepeatWrapping; // 가로 반복
  groundTex2.wrapT = THREE.RepeatWrapping; // 세로 반복
  groundTex2.repeat.set(groundCols2[body4.info.id] ? 120 : 4, groundCols2[body4.info.id] ? 120 : 4); // 지표 흙은 촘촘하게(120번), 구름 바다는 크게(4번) 반복
  if (!look2.gas) { // 암석 천체: 언덕 지형 + 바위
    const groundGeo2 = new THREE.PlaneGeometry(7000, 7000, 140, 140); // [변수] groundGeo2: 넓은 바닥(140칸으로 나눠 굴곡 가능)
    groundGeo2.rotateX(-Math.PI / 2); // 눕히기
    const gPos2 = groundGeo2.attributes.position; // [변수] gPos2: 바닥 꼭짓점 목록
    for (let gv2 = 0; gv2 < gPos2.count; gv2++) gPos2.setY(gv2, groundHeight2(gPos2.getX(gv2), gPos2.getZ(gv2))); // [변수] gv2: 꼭짓점 순번 / 높이 적용
    groundGeo2.computeVertexNormals(); // 빛 반사 방향 다시 계산
    const groundMesh2 = new THREE.Mesh(groundGeo2, new THREE.MeshStandardMaterial({ map: groundTex2, bumpMap: groundTex2, bumpScale: 2, roughness: 1, envMapIntensity: 0.3 })); // [변수] groundMesh2: 바닥(흙 그림으로 울퉁불퉁한 느낌)
    groundMesh2.receiveShadow = true; // 기지·바위 그림자를 받음
    sfScene2.add(groundMesh2); // 바닥 추가
    for (let rk2 = 0; rk2 < look2.rocks; rk2++) { // [변수] rk2: 바위 순번
      const rockObj2 = buildRock2(); // [변수] rockObj2: 바위(debris_models.js의 운석 모양 재사용)
      const rDist2 = 70 + Math.random() * 1500; // [변수] rDist2: 착륙 지점에서 거리
      const rAng2 = Math.random() * Math.PI * 2; // [변수] rAng2: 방향
      const rx2 = Math.cos(rAng2) * rDist2; // [변수] rx2: 바위 x
      const rz2 = Math.sin(rAng2) * rDist2; // [변수] rz2: 바위 z
      if (Math.hypot(rx2, rz2 - baseCenterZ2) < 170) continue; // 기지 자리(정면 95 지점) 주변에는 바위를 두지 않음
      rockObj2.scale.setScalar(1.5 + Math.random() * 5); // 크기
      rockObj2.position.set(rx2, groundHeight2(rx2, rz2), rz2); // 땅 위에 놓기
      rockObj2.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); // 무작위 방향
      rockObj2.traverse((rs2) => { rs2.castShadow = true; rs2.receiveShadow = true; }); // [변수] rs2: 바위 부품 / 그림자
      sfScene2.add(rockObj2); // 추가
    } // 바위 끝
    surfaceCam2.position.set(0, groundHeight2(0, 0) + 3.5, 0); // 조종석 높이(땅 위 3.5)
  } else { // 기체 천체: 구름 바다 위에 떠 있는 부유 플랫폼
    const cloudGeo2 = new THREE.PlaneGeometry(9000, 9000, 60, 60); // [변수] cloudGeo2: 구름 바다
    cloudGeo2.rotateX(-Math.PI / 2); // 눕히기
    const cPos2 = cloudGeo2.attributes.position; // [변수] cPos2: 구름 꼭짓점 목록
    for (let cv2 = 0; cv2 < cPos2.count; cv2++) cPos2.setY(cv2, -90 + Math.sin(cPos2.getX(cv2) * 0.006) * Math.cos(cPos2.getZ(cv2) * 0.005) * 18); // [변수] cv2: 꼭짓점 순번 / 구름 물결
    cloudGeo2.computeVertexNormals(); // 빛 반사 방향 다시 계산
    sfScene2.add(new THREE.Mesh(cloudGeo2, new THREE.MeshStandardMaterial({ map: groundTex2, roughness: 1 }))); // 구름 바다 추가
    const deck2 = new THREE.Mesh(new THREE.CylinderGeometry(22, 18, 2, 6), new THREE.MeshStandardMaterial({ map: metalTexture2, roughness: 0.5, metalness: 0.4 })); // [변수] deck2: 육각형 부유 플랫폼 바닥
    deck2.position.y = -1; // 발 아래
    sfScene2.add(deck2); // 추가
    for (let pl2 = 0; pl2 < 6; pl2++) { // [변수] pl2: 플랫폼 기둥(안테나) 순번
      const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 8, 6), shipDarkMat3); // [변수] mast2: 가장자리 기둥
      mast2.position.set(Math.cos(pl2 * Math.PI / 3) * 19, 3, Math.sin(pl2 * Math.PI / 3) * 19); // 육각형 꼭짓점마다
      sfScene2.add(mast2); // 추가
    } // 기둥 끝
    surfaceCam2.position.set(0, 3.5, 0); // 플랫폼 위 조종석 높이
  } // 지형 끝
  if (!look2.fog && scene2.background) { sfScene2.background = scene2.background; skyDome2.visible = false; } // 대기가 없는 곳은 우주 배경(은하수·별)이 그대로 보임(검은 하늘 돔은 숨김)
  else if (!look2.fog) { // (배경 그림이 없을 때) 별 점 그리기
    const sfStars2 = new THREE.Points(starGeometry2, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, fog: false })); // [변수] sfStars2: 하늘의 별(scene.js 별 재사용)
    sfStars2.position.y = -200; // 지평선 아래 별이 너무 많이 보이지 않게 살짝 내림
    sfScene2.add(sfStars2); // 추가
  } // 별 끝
  if (look2.showEarth) { // 달에서는 하늘에 지구가 보임
    const skyEarth2 = new THREE.Mesh(new THREE.SphereGeometry(160, 48, 32), new THREE.MeshStandardMaterial({ map: loadPlanetTex2('earth', true) || makeCanvasTexture2(1024, 512, paintEarth2), roughness: 1 })); // [변수] skyEarth2: 하늘의 지구(실사풍 지구 그림)
    skyEarth2.position.set(-900, 1300, -2600); // 앞쪽 하늘 높이
    sfScene2.add(skyEarth2); // 추가
  } // 지구 끝
  attachBaseToSurface2(sfScene2, body4); // 기지 모형 놓기(지어진 기지 또는 50% 반투명 건설 미리보기) (base_select.js)
  return sfScene2; // 완성된 장면
} // buildSurface2 끝
const shipDarkMat3 = new THREE.MeshStandardMaterial({ color: 0x2b3038, roughness: 0.6, metalness: 0.5 }); // [변수] shipDarkMat3: 플랫폼 기둥 재질

// ================= 3. 팝업·키 입력 =================
function updateLandPrompt2() { // [함수] updateLandPrompt2: 착륙 가능한 천체를 조준하면 팝업 표시
  const canLand2 = landState2 === 'space' && planetShown2 && !planetShown2.info.mystery && !noLanding2.includes(planetShown2.info.id); // [변수] canLand2: 팝업을 띄울 조건(우주 비행 중 + 지구·태양·블랙홀이 아닌 천체 조준)
  if (!canLand2) { landPrompt2.style.display = 'none'; return; } // 아니면 숨김
  const promptText2 = `${planetShown2.info.ko} · ${planetShown2.info.en} 착륙 가능`; // [변수] promptText2: 팝업 제목
  if (landPromptTitle2.textContent !== promptText2) landPromptTitle2.textContent = promptText2; // 바뀌었을 때만 갱신
  landPrompt2.style.display = 'block'; // 보이기
} // updateLandPrompt2 끝

window.addEventListener('keydown', (e9) => { // [변수] e9: 키 이벤트 정보
  if (e9.repeat || document.pointerLockElement !== document.body) return; // 반복 입력·일시정지 중 무시
  if (e9.code === 'KeyL' && landPrompt2.style.display === 'block') startTransit2('land', planetShown2); // L: 착륙 준비 시작
  if (e9.code === 'KeyT' && landState2 === 'landed') startTransit2('launch', landTarget2); // T: 이륙
}); // 키 이벤트 끝

// ================= 4. 화면 전환(착륙·이륙 시퀀스) =================
function startTransit2(kind2, body5) { // [함수] startTransit2: 전환 시작 / [변수] kind2: 'land' 또는 'launch', body5: 대상 천체
  resetCombat2(); // 착륙·이륙할 때는 전투 끝 (combat.js)
  transitKind2 = kind2; // 종류 기록
  landTarget2 = body5; // 대상 기록
  landState2 = 'transit'; // 전환 상태로
  if (kind2 === 'land') { // 착륙이면
    landApproachDir2.copy(ship2.position).sub(body5.mesh.position).normalize(); // 지금 방향 기억(이륙할 때 사용)
    transitDistAU2 = Math.max(0, ship2.position.distanceTo(body5.mesh.position) - body5.radius) / unitsPerAU2; // 표면까지 거리(AU)
    transitDuration2 = THREE.MathUtils.clamp(4 + transitDistAU2 * 12, 4, 10) * 1000; // 거리에 비례한 시간(4~10초)
    surfaceScene2 = buildSurface2(body5); // 착륙 화면 미리 만들기
    surfaceYaw2 = 0; // 시선 초기화
    surfacePitch2 = 0; // 시선 초기화
  } else { // 이륙이면
    transitDistAU2 = 0; // 거리 표시 없음
    transitDuration2 = 3000; // 3초
  } // 종류별 끝
  transitStart2 = performance.now(); // 시작 시각
  transitTitle2.textContent = kind2 === 'land' ? `LANDING SEQUENCE · ${body5.info.ko} (${body5.info.en})` : `LAUNCH SEQUENCE · ${body5.info.ko} 궤도로 복귀`; // 제목
  transitBox2.style.display = 'block'; // 전환 화면 보이기
  landPrompt2.style.display = 'none'; // 팝업 숨김
  planetPanel2.style.display = 'none'; // 행성 정보 숨김
  planetShown2 = null; // 행성 조준 초기화
  scanPanel2.style.display = 'none'; // 쓰레기 정보 숨김
  scannedTarget2 = null; // 쓰레기 조준 초기화
  exactTarget2 = null; // 수거 대상 초기화
  surfaceTag2.style.display = 'none'; // 착륙 안내 숨김
} // startTransit2 끝

function updateTransit2() { // [함수] updateTransit2: 전환 진행(게이지·단계 문구), 끝나면 착륙 또는 이륙 완료
  const tProgress2 = Math.min(1, (performance.now() - transitStart2) / transitDuration2); // [변수] tProgress2: 진행률(0~1)
  transitFill2.style.width = (tProgress2 * 100).toFixed(1) + '%'; // 가로 게이지
  const remain2 = Math.max(0, (1 - tProgress2) * transitDuration2 / 1000); // [변수] remain2: 남은 시간(초)
  const gasTarget2 = surfaceLooks2[landTarget2.info.id] && surfaceLooks2[landTarget2.info.id].gas; // [변수] gasTarget2: 기체 행성인지
  const phases2 = transitKind2 === 'land' // [변수] phases2: 단계 문구 목록(진행률에 따라 바뀜)
    ? ['궤도 진입 경로 계산', '궤도 진입', gasTarget2 ? '대기 상층 진입 · 부유 고도 탐색' : '대기권 진입 · 하강', gasTarget2 ? '부유 플랫폼 전개' : '착륙 지점 탐색 · 역추진', '착륙 완료'] // 착륙 단계
    : ['엔진 점화', '상승', '대기권 이탈', '궤도 진입', '이륙 완료']; // 이륙 단계
  transitPhase2.textContent = phases2[Math.min(phases2.length - 1, Math.floor(tProgress2 * (phases2.length - 1) + 0.0001))]; // 지금 단계
  updateTransitHud2(tProgress2, phases2); // 홀로그램 HUD(행성·원형 게이지·단계 목록·원격 측정) 갱신
  transitInfo2.textContent = transitKind2 === 'land' ? `목표까지 ${transitDistAU2.toFixed(5)} AU · 남은 시간 ${remain2.toFixed(1)}초 · ${(tProgress2 * 100).toFixed(0)}%` : `남은 시간 ${remain2.toFixed(1)}초 · ${(tProgress2 * 100).toFixed(0)}%`; // 거리·남은 시간·퍼센트
  if (tProgress2 < 1) return; // 아직 진행 중
  transitBox2.style.display = 'none'; // 전환 화면 닫기
  if (transitKind2 === 'land') { // 착륙 완료
    landState2 = 'landed'; // 착륙 상태로
    if (builtBases2[landTarget2.info.id]) openBasePage2(); // 기지가 있는 천체면 기지 화면이 바로 열려 있음 (base_select.js)
    else { surfaceCam2.position.y += baseViewLift2; surfaceCam2.position.z = baseViewBack2; surfacePitch2 = surfaceLooks2[landTarget2.info.id].gas ? -0.1 : -0.45; surfaceCam2.rotation.set(surfacePitch2, surfaceYaw2, 0); } // 기지가 없으면(건설 미리보기) 높이 올라가 기지 자리 전체를 비스듬히 내려다봄(마우스로 둘러보기는 그대로) (base_select.js의 baseViewLift2)
    surfaceTag2.textContent = surfaceTagText2(landTarget2); // 상단 안내(달은 초기 기지, 그 밖은 추천·결정한 기지) (base_select.js)
    surfaceTag2.style.display = 'block'; // 보이기
    velocity2.set(0, 0, 0); // 정지
  } else { // 이륙 완료 → 우주로 복귀
    landState2 = 'space'; // 우주 상태로
    ship2.position.copy(landTarget2.mesh.position).addScaledVector(landApproachDir2, landTarget2.radius + 300); // 들어왔던 방향, 표면 위 300 지점
    ship2.lookAt(landTarget2.mesh.position); // 행성을 바라본 뒤
    ship2.rotateY(Math.PI); // 반대로 돌아서 행성을 등지게(우주 쪽을 봄)
    velocity2.set(0, 0, 0); // 정지
    while (activeDebris2.length > 0) recycleDebris2(activeDebris2.length - 1); // 이전 위치의 쓰레기 모두 회수
    for (let rf2 = 0; rf2 < Math.round(debrisTarget2 * zoneDensityAt2(ship2.position)); rf2++) spawnDebris2(safeStart2, spawnRadius2); // [변수] rf2: 다시 채우기 순번 / 새 위치의 궤도 쓰레기 채우기
    surfaceScene2 = null; // 지표 화면 버리기
    landTarget2 = null; // 대상 초기화
  } // 완료 처리 끝
} // updateTransit2 끝

// ================= 5. 착륙 화면 시선 =================
function updateSurfaceView2(svStep2) { // [함수] updateSurfaceView2: 착륙 화면에서 마우스로 둘러보기 / [변수] svStep2: 프레임 시간
  const svBlend2 = 1 - Math.exp(-lookSmoothing2 * svStep2); // [변수] svBlend2: 마우스 움직임을 부드럽게 적용하는 비율
  surfaceYaw2 += pendingYaw2 * svBlend2; // 좌우 시선
  surfacePitch2 = THREE.MathUtils.clamp(surfacePitch2 + pendingPitch2 * svBlend2, -1.2, 1.2); // 상하 시선(위아래 약 70도까지)
  pendingYaw2 -= pendingYaw2 * svBlend2; // 적용한 만큼 빼기
  pendingPitch2 -= pendingPitch2 * svBlend2; // 적용한 만큼 빼기
  surfaceCam2.rotation.set(surfacePitch2, surfaceYaw2, 0); // 카메라 방향
} // updateSurfaceView2 끝
