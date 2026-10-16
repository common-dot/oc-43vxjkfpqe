// solar.js — 태양계: 태양·행성·달의 3D 모습(직접 그린 질감)과 실제 천체 정보 데이터
// - 거리와 크기는 게임용으로 줄인 값(실제 비율 아님), 정보 창에 나오는 수치는 실제 값

// ================= 1. 행성 질감 그리기 도구 =================
function paintBands2(bandCtx2, bandW2, bandH2, bandColors2, streakAlpha2) { // [함수] paintBands2: 가로 줄무늬(가스 행성 구름띠) 그리기 / [변수] bandCtx2: 붓, bandW2·bandH2: 크기, bandColors2: 띠 색 목록, streakAlpha2: 잔물결 진하기
  let bandY2 = 0; // [변수] bandY2: 지금 칠할 줄의 y 위치
  while (bandY2 < bandH2) { // 아래 끝까지 반복
    const bandThick2 = bandH2 * (0.02 + Math.random() * 0.06); // [변수] bandThick2: 이번 띠 두께
    bandCtx2.fillStyle = bandColors2[Math.floor(Math.random() * bandColors2.length)]; // 띠 색 무작위 선택
    bandCtx2.fillRect(0, bandY2, bandW2, bandThick2 + 1); // 가로로 길게 칠하기
    bandY2 += bandThick2; // 다음 띠 위치로
  } // 띠 끝
  for (let st2 = 0; st2 < 500; st2++) { // [변수] st2: 잔물결 순번
    bandCtx2.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},${streakAlpha2})`; // 밝거나 어두운 잔물결
    bandCtx2.fillRect(Math.random() * bandW2, Math.random() * bandH2, 40 + Math.random() * 200, 1 + Math.random() * 3); // 가로로 긴 흐름 자국
  } // 잔물결 끝
  bandCtx2.filter = 'blur(3px)'; // 흐림 효과 켜기
  bandCtx2.drawImage(bandCtx2.canvas, 0, 0); // 자기 그림을 흐리게 다시 그림(띠 경계를 부드럽게)
  bandCtx2.filter = 'none'; // 흐림 효과 끄기
} // paintBands2 끝

function paintRocky2(rockCtx2, rockW2, rockH2, baseColor2, darkColor2, craterCount2) { // [함수] paintRocky2: 울퉁불퉁한 암석 표면(구덩이 포함) 그리기 / [변수] rockCtx2: 붓, baseColor2: 바탕색, darkColor2: 어두운 무늬 색, craterCount2: 구덩이 수
  rockCtx2.fillStyle = baseColor2; // 바탕색
  rockCtx2.fillRect(0, 0, rockW2, rockH2); // 바탕 칠하기
  for (let sp2 = 0; sp2 < 40; sp2++) { // [변수] sp2: 큰 얼룩 순번
    rockCtx2.fillStyle = darkColor2; // 어두운 얼룩 색
    rockCtx2.globalAlpha = 0.15 + Math.random() * 0.25; // 얼룩 진하기
    rockCtx2.beginPath(); // 새 도형
    rockCtx2.ellipse(Math.random() * rockW2, Math.random() * rockH2, 20 + Math.random() * 90, 10 + Math.random() * 50, Math.random() * 3, 0, Math.PI * 2); // 납작한 얼룩
    rockCtx2.fill(); // 칠하기
  } // 얼룩 끝
  for (let cr2 = 0; cr2 < craterCount2; cr2++) { // [변수] cr2: 구덩이 순번
    const crX2 = Math.random() * rockW2; // [변수] crX2: 구덩이 x
    const crY2 = Math.random() * rockH2; // [변수] crY2: 구덩이 y
    const crR2 = 2 + Math.random() * 14; // [변수] crR2: 구덩이 반지름
    rockCtx2.globalAlpha = 0.35; // 반투명
    rockCtx2.fillStyle = '#000'; // 구덩이 안쪽 그림자
    rockCtx2.beginPath(); // 새 도형
    rockCtx2.arc(crX2, crY2, crR2, 0, Math.PI * 2); // 원
    rockCtx2.fill(); // 칠하기
    rockCtx2.strokeStyle = '#fff'; // 구덩이 테두리 밝은 부분
    rockCtx2.globalAlpha = 0.18; // 흐리게
    rockCtx2.stroke(); // 테두리 그리기
  } // 구덩이 끝
  rockCtx2.globalAlpha = 1; // 투명도 원래대로
} // paintRocky2 끝

function paintEarth2(earthCtx2, earthW2, earthH2) { // [함수] paintEarth2: 바다·대륙·극지방 얼음 그리기 / [변수] earthCtx2: 붓
  earthCtx2.fillStyle = '#1d4f8f'; // 바다색
  earthCtx2.fillRect(0, 0, earthW2, earthH2); // 바다 칠하기
  for (let ct2 = 0; ct2 < 9; ct2++) { // [변수] ct2: 대륙 순번(9개)
    let walkX2 = Math.random() * earthW2; // [변수] walkX2: 대륙을 그려 나가는 붓 x 위치
    let walkY2 = earthH2 * (0.2 + Math.random() * 0.6); // [변수] walkY2: 붓 y 위치(극지방 제외)
    for (let wk2 = 0; wk2 < 70; wk2++) { // [변수] wk2: 붓질 순번
      earthCtx2.fillStyle = Math.random() > 0.35 ? '#3f7d3a' : '#8b7a4a'; // 초록 숲 또는 갈색 사막
      earthCtx2.beginPath(); // 새 도형
      earthCtx2.arc(walkX2, walkY2, 8 + Math.random() * 26, 0, Math.PI * 2); // 둥근 땅 조각
      earthCtx2.fill(); // 칠하기
      walkX2 += (Math.random() - 0.5) * 40; // 붓을 옆으로 조금 이동
      walkY2 += (Math.random() - 0.5) * 30; // 붓을 위아래로 조금 이동
    } // 붓질 끝
  } // 대륙 끝
  earthCtx2.fillStyle = '#eef4f8'; // 극지방 얼음색
  earthCtx2.fillRect(0, 0, earthW2, earthH2 * 0.07); // 북극
  earthCtx2.fillRect(0, earthH2 * 0.93, earthW2, earthH2 * 0.07); // 남극
  earthCtx2.filter = 'blur(2px)'; // 흐림 효과
  earthCtx2.drawImage(earthCtx2.canvas, 0, 0); // 경계를 부드럽게
  earthCtx2.filter = 'none'; // 흐림 끄기
} // paintEarth2 끝

function paintClouds2(cloudCtx2, cloudW2, cloudH2) { // [함수] paintClouds2: 투명 바탕에 흰 구름 그리기 / [변수] cloudCtx2: 붓
  cloudCtx2.clearRect(0, 0, cloudW2, cloudH2); // 완전 투명 바탕
  for (let cl2 = 0; cl2 < 160; cl2++) { // [변수] cl2: 구름 조각 순번
    cloudCtx2.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.35})`; // 반투명 흰색
    cloudCtx2.beginPath(); // 새 도형
    cloudCtx2.ellipse(Math.random() * cloudW2, Math.random() * cloudH2, 20 + Math.random() * 70, 5 + Math.random() * 14, (Math.random() - 0.5) * 0.6, 0, Math.PI * 2); // 가로로 긴 구름
    cloudCtx2.fill(); // 칠하기
  } // 구름 끝
  cloudCtx2.filter = 'blur(4px)'; // 흐림 효과
  cloudCtx2.drawImage(cloudCtx2.canvas, 0, 0); // 구름을 부드럽게
  cloudCtx2.filter = 'none'; // 흐림 끄기
} // paintClouds2 끝

function paintRing2(ringCtx2, ringW2, ringH2) { // [함수] paintRing2: 토성 고리(가운데가 빈 동심원 띠) 그리기 / [변수] ringCtx2: 붓
  ringCtx2.clearRect(0, 0, ringW2, ringH2); // 투명 바탕
  for (let rr2 = ringW2 * 0.27; rr2 < ringW2 * 0.5; rr2 += 1) { // [변수] rr2: 원 반지름(안쪽 → 바깥)
    const ringAlpha2 = (Math.random() * 0.5 + 0.3) * (Math.abs(rr2 - ringW2 * 0.41) < 4 ? 0.1 : 1); // [변수] ringAlpha2: 이 원의 진하기(중간에 틈새 하나)
    ringCtx2.strokeStyle = `rgba(${200 + Math.random() * 40},${180 + Math.random() * 30},${140 + Math.random() * 30},${ringAlpha2})`; // 연한 갈색 계열
    ringCtx2.beginPath(); // 새 도형
    ringCtx2.arc(ringW2 / 2, ringH2 / 2, rr2, 0, Math.PI * 2); // 동심원
    ringCtx2.stroke(); // 선 그리기
  } // 고리 끝
} // paintRing2 끝

function paintSun2(sunCtx2, sunW2, sunH2) { // [함수] paintSun2: 끓어오르는 태양 표면 그리기 / [변수] sunCtx2: 붓
  sunCtx2.fillStyle = '#ffb63a'; // 바탕 주황
  sunCtx2.fillRect(0, 0, sunW2, sunH2); // 바탕 칠하기
  for (let gr2 = 0; gr2 < 2500; gr2++) { // [변수] gr2: 알갱이 무늬 순번
    sunCtx2.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,170,0.35)' : 'rgba(220,110,20,0.3)'; // 밝은 노랑 또는 진한 주황
    sunCtx2.beginPath(); // 새 도형
    sunCtx2.arc(Math.random() * sunW2, Math.random() * sunH2, 2 + Math.random() * 8, 0, Math.PI * 2); // 작은 알갱이
    sunCtx2.fill(); // 칠하기
  } // 알갱이 끝
} // paintSun2 끝

// ================= 2. 천체 정보(실제 값) =================
const solarData2 = [ // [변수] solarData2: 태양·행성·달의 모습 설정 + 정보 창에 보여줄 실제 데이터
  { id: 'earth', ko: '지구', en: 'EARTH', radius: 250, pos: [120, -40, -760], spin: 0.02, // 지구(시작 위치 바로 앞)
    paint: (c2, w2, h2) => paintEarth2(c2, w2, h2), clouds: true, glow: 0x4fa3ff, // 바다·대륙 질감 + 구름 + 푸른 대기 빛
    gasTitle: 'ATMOSPHERE', gas: [['질소 (N₂)', '78%'], ['산소 (O₂)', '21%'], ['아르곤 (Ar)', '0.9%']], // 대기 구성
    props: [['분류', '암석형 행성'], ['지름', '12,742 km'], ['중력', '1.00 g'], ['평균 기온', '15 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'moon', ko: '달', en: 'MOON', radius: 68, pos: [700, 140, -1350], spin: 0.01, // 달
    paint: (c3, w3, h3) => paintRocky2(c3, w3, h3, '#a9a7a3', '#5f5d5a', 260), // 회색 + 어두운 바다 + 구덩이
    gasTitle: 'ATMOSPHERE', gas: [['거의 없음', '외기권']], // 대기 없음
    props: [['분류', '위성 (지구)'], ['지름', '3,474 km'], ['중력', '0.17 g'], ['표면 온도', '-173 ~ 127 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'mars', ko: '화성', en: 'MARS', radius: 135, pos: [7000, 500, -9000], spin: 0.02, // 화성
    paint: (c6, w6, h6) => { paintRocky2(c6, w6, h6, '#b5532f', '#6e2f1b', 120); c6.fillStyle = '#f3ece6'; c6.fillRect(0, 0, w6, h6 * 0.05); }, // 붉은 땅 + 북극 얼음
    gasTitle: 'ATMOSPHERE', gas: [['이산화탄소 (CO₂)', '95%'], ['질소 (N₂)', '2.8%'], ['아르곤 (Ar)', '2%']], // 대기 구성
    props: [['분류', '암석형 행성'], ['지름', '6,779 km'], ['중력', '0.38 g'], ['평균 기온', '-65 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'jupiter', ko: '목성', en: 'JUPITER', radius: 2800, pos: [22000, 3000, -32000], spin: 0.04, // 목성
    paint: (c7, w7, h7) => { paintBands2(c7, w7, h7, ['#d8c3a0', '#b58a5c', '#e9dcc3', '#a3683f', '#cfa979'], 0.06); c7.fillStyle = '#b5523a'; c7.beginPath(); c7.ellipse(w7 * 0.62, h7 * 0.64, 40, 20, 0, 0, Math.PI * 2); c7.fill(); }, // 갈색 구름띠 + 대적점
    gasTitle: 'ATMOSPHERE', gas: [['수소 (H₂)', '90%'], ['헬륨 (He)', '10%']], // 대기 구성
    props: [['분류', '가스형 행성'], ['지름', '139,820 km'], ['중력', '2.53 g'], ['구름 상층 온도', '-110 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'saturn', ko: '토성', en: 'SATURN', radius: 2350, pos: [30000, 4000, 32000], spin: 0.035, ring: true, // 토성(고리 있음)
    paint: (c8, w8, h8) => paintBands2(c8, w8, h8, ['#e3d29f', '#cdb57c', '#f0e2b6', '#bfa66e'], 0.04), // 연한 노란 구름띠
    gasTitle: 'ATMOSPHERE', gas: [['수소 (H₂)', '96%'], ['헬륨 (He)', '3%']], // 대기 구성
    props: [['분류', '가스형 행성'], ['지름', '116,460 km'], ['중력', '1.07 g'], ['구름 상층 온도', '-140 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'uranus', ko: '천왕성', en: 'URANUS', radius: 1000, pos: [45000, -3000, -6000], spin: 0.02, // 천왕성
    paint: (c9, w9, h9) => paintBands2(c9, w9, h9, ['#9fe3e8', '#8fd6dc', '#a9e9ee'], 0.02), // 옅은 청록색
    gasTitle: 'ATMOSPHERE', gas: [['수소 (H₂)', '83%'], ['헬륨 (He)', '15%'], ['메탄 (CH₄)', '2.3%']], // 대기 구성
    props: [['분류', '얼음 거인'], ['지름', '50,724 km'], ['중력', '0.89 g'], ['평균 기온', '-195 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'neptune', ko: '해왕성', en: 'NEPTUNE', radius: 970, pos: [-48000, 2000, -5000], spin: 0.025, // 해왕성
    paint: (c10, w10, h10) => { paintBands2(c10, w10, h10, ['#3b6fd8', '#2f5bc0', '#4b80e8'], 0.04); c10.fillStyle = '#1d3a8a'; c10.beginPath(); c10.ellipse(w10 * 0.4, h10 * 0.6, 30, 16, 0, 0, Math.PI * 2); c10.fill(); }, // 푸른 줄무늬 + 검은 점
    gasTitle: 'ATMOSPHERE', gas: [['수소 (H₂)', '80%'], ['헬륨 (He)', '19%'], ['메탄 (CH₄)', '1.5%']], // 대기 구성
    props: [['분류', '얼음 거인'], ['지름', '49,244 km'], ['중력', '1.14 g'], ['평균 기온', '-200 °C']] }, // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
  { id: 'sun', ko: '태양', en: 'SUN', radius: 3500, pos: [-38000, 3000, 26000], spin: 0.01, star: true, // 태양(스스로 빛남)
    paint: (c11, w11, h11) => paintSun2(c11, w11, h11), // 끓는 표면
    gasTitle: 'COMPOSITION', gas: [['수소 (H)', '73%'], ['헬륨 (He)', '25%'], ['기타 원소', '2%']], // 구성 성분
    props: [['분류', 'G형 주계열성 (항성)'], ['지름', '1,392,700 km'], ['중력', '28 g'], ['표면 온도', '약 5,500 °C'], ['나이', '약 46억 년']] } // 기본 정보(자전·공전·위성·거리·특징은 빼고, 추천 기지는 basecamp_data.js)
]; // 천체 데이터 끝

// ================= 2-1. 실사풍 질감·대기 도구 =================
function loadPlanetTex2(texKey2, colorTex2) { // [함수] loadPlanetTex2: planet_tex_data.js의 그림을 질감으로(없으면 null) / [변수] texKey2: 그림 이름, colorTex2: 색 그림이면 true(높낮이·거칠기·구름 모양은 false)
  if (typeof planetTexData2 === 'undefined' || !planetTexData2[texKey2]) return null; // 그림이 없으면 null
  const pTex2 = new THREE.TextureLoader().load(planetTexData2[texKey2]); // [변수] pTex2: 불러온 질감
  pTex2.colorSpace = colorTex2 ? THREE.SRGBColorSpace : THREE.NoColorSpace; // 색 그림만 색 공간 지정
  pTex2.anisotropy = renderer2.capabilities.getMaxAnisotropy(); // 비스듬히 볼 때도 선명하게
  return pTex2; // 결과
} // loadPlanetTex2 끝

const atmoColors2 = { earth: [0x5fa8ff, 1.5, 1.03], mars: [0xe0905a, 0.55, 1.02], jupiter: [0xe8cfa8, 0.5, 1.015], saturn: [0xf0dca8, 0.45, 1.015], uranus: [0x9fe8f0, 0.8, 1.02], neptune: [0x5f8fff, 0.9, 1.02] }; // [변수] atmoColors2: 천체별 대기 [색, 세기, 대기층 크기 배율](달·태양은 없음)

function makeAtmo2(atmoColor2, atmoPower2) { // [함수] makeAtmo2: 가장자리가 빛나는 대기 재질(햇빛 받는 쪽 가장자리가 더 밝음) / [변수] atmoColor2: 색, atmoPower2: 세기
  return new THREE.ShaderMaterial({ // 직접 만든 빛 계산
    uniforms: { glowColor: { value: new THREE.Color(atmoColor2) }, sunDir: { value: sunLight2.position }, strength: { value: atmoPower2 } }, // 색·햇빛 방향(태양광과 같은 값)·세기
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vN; varying vec3 vV; varying vec3 vWN;\nvoid main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vWN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * mv;\n#include <logdepthbuf_vertex>\n}', // 꼭짓점: 화면 방향·월드 방향 넘기기(로그 깊이 포함)
    fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 glowColor; uniform vec3 sunDir; uniform float strength; varying vec3 vN; varying vec3 vV; varying vec3 vWN;\nvoid main() {\n#include <logdepthbuf_fragment>\nfloat rim = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0); float lit = smoothstep(-0.3, 0.5, dot(normalize(vWN), normalize(sunDir))); float a = pow(rim, 2.6) * strength * (0.08 + 0.92 * lit); gl_FragColor = vec4(glowColor * a, a); }', // 픽셀: 가장자리일수록, 햇빛 쪽일수록 밝게
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false // 더해서 빛나게, 깊이는 기록 안 함
  }); // 재질 끝
} // makeAtmo2 끝

// ================= 3. 천체 만들기 =================
const realSpin2 = { // [변수] realSpin2: 천체별 실제 자전 [자전 주기(시간, 음수 = 반대 방향으로 도는 역행 자전), 자전축 기울기(도)]
  sun: [609.1, 7.25], // 태양: 적도 기준 약 25.4일
  earth: [23.93, 23.44], // 지구: 23시간 56분
  moon: [655.7, 6.68], // 달: 27.3일(공전 주기와 같아서 늘 같은 면이 지구를 향함)
  mars: [24.62, 25.19], // 화성: 24시간 37분
  jupiter: [9.93, 3.13], // 목성: 9시간 56분(가장 빠름)
  saturn: [10.66, 26.73], // 토성: 10시간 39분
  uranus: [-17.24, 97.77], // 천왕성: 17시간 14분, 거꾸로 돌고 거의 누워서 자전
  neptune: [16.11, 28.32] // 해왕성: 16시간 6분
}; // 자전 데이터 끝
const spinHourSec2 = 10; // [변수] spinHourSec2: 실제 1시간을 게임에서 몇 초로 보여 줄지(지구 한 바퀴 ≈ 4분, 목성 ≈ 1분 40초)
const solarBodies2 = []; // [변수] solarBodies2: 만들어진 천체 목록(메쉬 + 데이터)
solarData2.forEach((info2) => { // [변수] info2: 천체 하나의 데이터
  const bodyTex2 = loadPlanetTex2(info2.id, true) || makeCanvasTexture2(1024, 512, info2.paint); // [변수] bodyTex2: 표면 질감(실사풍 그림이 있으면 그것, 없으면 예전 캔버스 그림)
  const bodyMat2 = info2.star ? new THREE.MeshBasicMaterial({ map: bodyTex2 }) : new THREE.MeshStandardMaterial({ map: bodyTex2, roughness: info2.id === 'earth' ? 1 : 0.92, metalness: 0, emissive: 0xffffff, emissiveMap: bodyTex2, emissiveIntensity: 0 }); // [변수] bodyMat2: 태양은 스스로 빛나는 재질, 나머지는 햇빛을 받는 재질(밤쪽이 완전히 까맣지 않게 아주 약하게 스스로 빛남)
  const bodyBump2 = loadPlanetTex2(info2.id + 'Bump', false); // [변수] bodyBump2: 높낮이 그림(달·화성 — 구덩이 입체감)
  if (bodyBump2) { bodyMat2.bumpMap = bodyBump2; bodyMat2.bumpScale = 1.6; } // 표면이 울퉁불퉁하게 보이게
  const bodyRough2 = loadPlanetTex2(info2.id + 'Rough', false); // [변수] bodyRough2: 거칠기 그림(지구 — 바다만 햇빛을 반사)
  if (bodyRough2) { bodyMat2.roughnessMap = bodyRough2; bodyMat2.roughness = 1; bodyMat2.metalness = 0.08; } // 거칠기 적용(바다는 매끈해서 햇빛이 반짝, 땅은 거칠게)
  const bodyNormal2 = loadPlanetTex2(info2.id + 'Normal', false); // [변수] bodyNormal2: 노멀 맵(Blender로 구운 달·화성 지형 입체, 지구 지형 입체)
  if (bodyNormal2) { bodyMat2.normalMap = bodyNormal2; bodyMat2.normalScale.set(info2.id === 'earth' ? 0.7 : 1.4, info2.id === 'earth' ? 0.7 : 1.4); } // 빛 방향에 따라 크레이터·협곡·산맥이 입체로 보이게
  const bodyNight2 = loadPlanetTex2(info2.id + 'Night', true); // [변수] bodyNight2: 밤 도시 불빛 그림(지구)
  if (bodyNight2) { // 지구: 밤쪽에서만 도시 불빛이 켜지고, 낮쪽 땅에는 구름 그림자가 드리움
    const cloudMap2 = loadPlanetTex2(info2.id + 'Clouds', false); // [변수] cloudMap2: 구름 그림자를 만들 구름 그림(구름층과 같은 그림)
    bodyMat2.emissiveMap = bodyNight2; // 스스로 빛나는 그림 = 도시 불빛
    bodyMat2.emissive.set(0xffd9a0); // 따뜻한 나트륨등 색
    bodyMat2.userData.night2 = true; // updateSolar2가 밝기를 일정하게 두도록 표시
    bodyMat2.onBeforeCompile = (nightShader2) => { // [변수] nightShader2: 지구 재질이 만들어질 때의 셰이더 코드
      nightShader2.uniforms.cloudMap2 = { value: cloudMap2 }; // 구름 그림 전달
      nightShader2.fragmentShader = 'uniform sampler2D cloudMap2;\n' + nightShader2.fragmentShader // 구름 그림 사용 선언
        .replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\ndiffuseColor.rgb *= 1.0 - 0.38 * texture2D(cloudMap2, vMapUv + vec2(0.0012, 0.0006)).r;\n#endif') // 구름 바로 아래 땅을 살짝 어둡게(구름 그림자, 햇빛 쪽으로 조금 비켜서)
        .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\nvec4 emissiveColor = texture2D(emissiveMap, vEmissiveMapUv);\n#if NUM_DIR_LIGHTS > 0\nfloat nightK2 = smoothstep(0.12, -0.28, dot(normal, directionalLights[0].direction));\n#else\nfloat nightK2 = 1.0;\n#endif\ntotalEmissiveRadiance *= emissiveColor.rgb * nightK2;\n#endif'); // [변수] nightK2: 밤인 정도(햇빛 반대쪽일수록 1) / 도시 불빛은 밤쪽에서만, 해 질 녘 경계는 부드럽게
    }; // 셰이더 수정 끝
    bodyMat2.customProgramCacheKey = () => 'earthNight2'; // 이 셰이더를 따로 저장
  } // 밤 불빛 끝
  const bodyMesh2 = new THREE.Mesh(new THREE.SphereGeometry(info2.radius, 128, 96), bodyMat2); // [변수] bodyMesh2: 천체 구(가장자리가 매끈하게 잘게 나눔)
  bodyMesh2.position.set(info2.pos[0], info2.pos[1], info2.pos[2]); // 위치 지정
  const spinInfo2 = realSpin2[info2.id] || [24, 0]; // [변수] spinInfo2: 이 천체의 실제 자전 주기·기울기(없으면 하루 24시간, 기울기 0)
  const tiltRad2 = THREE.MathUtils.degToRad(spinInfo2[1]); // [변수] tiltRad2: 자전축 기울기(라디안)
  bodyMesh2.rotation.x = tiltRad2; // 자전축을 실제 각도만큼 기울임(기울인 축을 중심으로 돔)
  bodyMesh2.userData.solar = info2; // 조준 검사 때 데이터를 찾을 수 있게 저장
  scene2.add(bodyMesh2); // 씬에 추가
  const bodyEntry2 = { mesh: bodyMesh2, info: info2, radius: info2.radius, extras: [], parts: [bodyMesh2], spinRate: (Math.PI * 2) / (spinInfo2[0] * spinHourSec2) }; // [변수] bodyEntry2: 목록에 넣을 천체 묶음(extras: 함께 도는 구름 등, parts: 이 천체의 모든 그림 — 보이기/숨기기용, spinRate: 1초에 도는 각도 — 실제 자전 주기 비율, 역행이면 음수)
  if (info2.clouds) { // 구름이 있는 천체(지구)
    const cloudTex2 = loadPlanetTex2(info2.id + 'Clouds', false); // [변수] cloudTex2: 실사풍 구름 그림(흰 부분이 구름)
    const cloudMat2 = cloudTex2 ? new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: cloudTex2, transparent: true, depthWrite: false, roughness: 1 }) : new THREE.MeshStandardMaterial({ map: makeCanvasTexture2(1024, 512, paintClouds2), transparent: true, depthWrite: false }); // [변수] cloudMat2: 구름 재질(그림이 없으면 예전 캔버스 구름)
    const cloudMesh2 = new THREE.Mesh(new THREE.SphereGeometry(info2.radius * 1.01, 128, 96), cloudMat2); // [변수] cloudMesh2: 지표 바로 위 구름층
    cloudMesh2.position.copy(bodyMesh2.position); // 같은 위치
    cloudMesh2.rotation.x = tiltRad2; // 구름층도 행성과 같은 축으로 기울임
    scene2.add(cloudMesh2); // 씬에 추가
    bodyEntry2.extras.push(cloudMesh2); // 함께 돌도록 기록
    bodyEntry2.parts.push(cloudMesh2); // 그림 목록에 추가
  } // 구름 끝
  if (atmoColors2[info2.id]) { // 대기가 있는 천체: 가장자리가 햇빛을 받아 은은하게 빛나는 대기층
    const atmoMesh2 = new THREE.Mesh(new THREE.SphereGeometry(info2.radius * atmoColors2[info2.id][2], 96, 64), makeAtmo2(atmoColors2[info2.id][0], atmoColors2[info2.id][1])); // [변수] atmoMesh2: 대기층(가장자리 빛)
    atmoMesh2.position.copy(bodyMesh2.position); // 같은 위치
    scene2.add(atmoMesh2); // 씬에 추가
    bodyEntry2.parts.push(atmoMesh2); // 그림 목록에 추가
  } // 대기 끝
  if (info2.ring) { // 고리가 있는 천체(토성)
    const ringTex2 = loadPlanetTex2('saturnRing', true); // [변수] ringTex2: 실사풍 고리 단면 그림(안쪽 → 바깥)
    const ringIn2 = info2.radius * (ringTex2 ? 1.24 : 1.2); // [변수] ringIn2: 고리 안쪽 반지름(실제 C 고리 시작 ≈ 토성 반지름 × 1.24)
    const ringOut2 = info2.radius * (ringTex2 ? 2.3 : 2.3); // [변수] ringOut2: 고리 바깥 반지름(A 고리 끝 ≈ × 2.27)
    const ringGeo2 = new THREE.RingGeometry(ringIn2, ringOut2, 256, 1); // [변수] ringGeo2: 고리 모양
    if (ringTex2) { const ringPos2 = ringGeo2.attributes.position; const ringUv2 = ringGeo2.attributes.uv; for (let rq2 = 0; rq2 < ringPos2.count; rq2++) ringUv2.setXY(rq2, (Math.hypot(ringPos2.getX(rq2), ringPos2.getY(rq2)) - ringIn2) / (ringOut2 - ringIn2), 0.5); } // [변수] ringPos2: 꼭짓점 위치, ringUv2: 그림 좌표, rq2: 꼭짓점 순번 / 그림의 가로(안→밖)를 고리 반지름에 맞춤
    const ringMesh2 = new THREE.Mesh(ringGeo2, ringTex2 ? new THREE.MeshStandardMaterial({ map: ringTex2, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1, emissive: 0xffffff, emissiveMap: ringTex2, emissiveIntensity: 0.3 }) : new THREE.MeshStandardMaterial({ map: makeCanvasTexture2(1024, 1024, paintRing2), transparent: true, side: THREE.DoubleSide, depthWrite: false })); // [변수] ringMesh2: 토성 고리(실사풍 그림이 없으면 예전 그림)
    ringMesh2.position.copy(bodyMesh2.position); // 같은 위치
    ringMesh2.material.onBeforeCompile = (ringShader2) => { // [변수] ringShader2: 고리 재질이 만들어질 때의 셰이더 코드 — 토성 본체가 햇빛을 가리는 곳(고리 위 행성 그림자)을 어둡게
      ringShader2.uniforms.planetC2 = { value: bodyMesh2.position }; // 토성 중심(옮겨 놓아도 같은 값을 가리켜 자동으로 따라감)
      ringShader2.uniforms.planetR2 = { value: info2.radius }; // 토성 반지름
      ringShader2.uniforms.ringSun2 = { value: sunLight2.position }; // 햇빛 방향(updateSolar2가 늘 갱신)
      ringShader2.vertexShader = 'varying vec3 vRingW2;\n' + ringShader2.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvRingW2 = (modelMatrix * vec4(transformed, 1.0)).xyz;'); // [변수] vRingW2: 고리 조각의 실제 위치
      ringShader2.fragmentShader = 'uniform vec3 planetC2;\nuniform float planetR2;\nuniform vec3 ringSun2;\nvarying vec3 vRingW2;\n' + ringShader2.fragmentShader.replace('#include <dithering_fragment>', 'vec3 ringL2 = normalize(ringSun2);\nfloat ringT2 = dot(planetC2 - vRingW2, ringL2);\nfloat ringQ2 = length(vRingW2 + ringL2 * ringT2 - planetC2);\nfloat ringShade2 = ringT2 > 0.0 ? mix(0.12, 1.0, smoothstep(planetR2 * 0.97, planetR2 * 1.03, ringQ2)) : 1.0;\ngl_FragColor.rgb *= ringShade2;\n#include <dithering_fragment>'); // [변수] ringL2: 햇빛 방향, ringT2: 해 쪽으로 토성까지 거리, ringQ2: 햇빛 선과 토성 중심 거리, ringShade2: 밝기(그림자 속이면 12%) / 고리 위에 드리운 토성 그림자
    }; // 셰이더 수정 끝
    ringMesh2.material.customProgramCacheKey = () => 'saturnRingShadow2'; // 이 셰이더를 따로 저장
    ringMesh2.rotation.x = -Math.PI / 2 + tiltRad2; // 눕힌 뒤 토성 자전축 기울기(26.73도)만큼 기울임 — 적도면과 고리가 맞음
    scene2.add(ringMesh2); // 씬에 추가
    bodyEntry2.parts.push(ringMesh2); // 그림 목록에 추가
  } // 고리 끝
  if (info2.star) { // 태양이면
    const haloSprite2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeCanvasTexture2(256, 256, (hc2, hw2, hh2) => { const halo2 = hc2.createRadialGradient(hw2 / 2, hh2 / 2, 0, hw2 / 2, hh2 / 2, hw2 / 2); halo2.addColorStop(0, 'rgba(255,230,160,0.9)'); halo2.addColorStop(0.3, 'rgba(255,170,60,0.35)'); halo2.addColorStop(1, 'rgba(255,140,30,0)'); hc2.fillStyle = halo2; hc2.fillRect(0, 0, hw2, hh2); }), blending: THREE.AdditiveBlending, depthWrite: false })); // [변수] haloSprite2: 태양 주변 빛 번짐 / [변수] hc2: 붓, halo2: 원형 그라데이션
    haloSprite2.scale.setScalar(info2.radius * 5); // 태양보다 5배 크게
    haloSprite2.position.copy(bodyMesh2.position); // 같은 위치
    scene2.add(haloSprite2); // 씬에 추가
    bodyEntry2.parts.push(haloSprite2); // 그림 목록에 추가
    sunLight2.position.copy(bodyMesh2.position).normalize(); // 햇빛이 태양 쪽에서 오도록 방향 맞춤
  } // 태양 끝
  solarBodies2.push(bodyEntry2); // 목록에 추가
}); // 천체 만들기 끝

const litToSun2 = new THREE.Vector3(); // [변수] litToSun2: 천체 → 태양 방향 계산용
const litToCam2 = new THREE.Vector3(); // [변수] litToCam2: 천체 → 카메라 방향 계산용

function resetBodyPositions2() { // [함수] resetBodyPositions2: 다음 목적지로 옮겨 놓았던 천체를 원래 자리로(처음부터 다시 시작할 때)
  solarBodies2.forEach((rb4) => { // [변수] rb4: 천체 하나
    const back2 = new THREE.Vector3(...rb4.info.pos).sub(rb4.mesh.position); // [변수] back2: 원래 자리까지 옮길 만큼
    rb4.parts.forEach((bp3) => bp3.position.add(back2)); // [변수] bp3: 그림 하나 / 함께 되돌림
    rb4.relocated = false; // 옮김 표시 지우기
  }); // 천체 끝
} // resetBodyPositions2 끝

function updateSolar2(solarStep2) { // [함수] updateSolar2: 햇빛 방향과 천체 밝기 맞추기(자전은 없음) / [변수] solarStep2: 프레임 시간(초)
  let nearLit2 = null; // [변수] nearLit2: 우주선에서 가장 가까운 보이는 행성(햇빛 방향 기준)
  let nearGap4 = Infinity; // [변수] nearGap4: 그 행성 표면까지 거리
  solarBodies2.forEach((lb4) => { if (lb4.info.star || !lb4.mesh.visible) return; const lg3 = camera2.position.distanceTo(lb4.mesh.position) - lb4.radius; if (lg3 < nearGap4) { nearGap4 = lg3; nearLit2 = lb4; } }); // [변수] lb4: 천체 하나, lg3: 표면까지 거리 / 가장 가까운 행성 찾기
  if (nearLit2) sunLight2.position.copy(sunBody2.mesh.position).sub(nearLit2.mesh.position).normalize(); // 햇빛이 화면에 보이는 태양 쪽에서 오도록(옮겨 놓은 행성에서도 밝은 면이 태양을 향함)
  solarBodies2.forEach((entry3) => { // [변수] entry3: 천체 하나
    if (!entry3.info.star) { // 태양이 아니면 '대충 광원' 밝기(어두운 면도 보이게)
      litToSun2.copy(sunBody2.mesh.position).sub(entry3.mesh.position); // 천체 → 태양
      const sunDist2 = litToSun2.length(); // [변수] sunDist2: 태양까지 거리
      litToCam2.copy(camera2.position).sub(entry3.mesh.position).normalize(); // 천체 → 나
      const facing2 = (1 + litToSun2.normalize().dot(litToCam2)) / 2; // [변수] facing2: 햇빛 받는 쪽을 보고 있는 정도(1 = 밝은 면, 0 = 반대편)
      const farDim2 = THREE.MathUtils.clamp(1.2 - sunDist2 / 120000, 0.5, 1); // [변수] farDim2: 태양에서 멀수록 어둡게(0.5~1)
      entry3.mesh.material.emissiveIntensity = entry3.mesh.material.userData.night2 ? 1.6 : (0.04 + 0.12 * (1 - facing2)) * farDim2; // 햇빛을 실제로 받아 밝은 면·어두운 면이 생기고, 밤쪽은 아주 약하게만 보이게(실사풍) — 지구는 밤쪽 도시 불빛 밝기로 고정
    } // 밝기 끝
  }); // 천체 끝
} // updateSolar2 끝

// ================= 4. 거리 척도(게임 거리 → AU) =================
const sunBody2 = solarBodies2.find((sb2) => sb2.info.id === 'sun'); // [변수] sunBody2: 태양 / [변수] sb2: 천체 하나
const earthBody2 = solarBodies2.find((eb2) => eb2.info.id === 'earth'); // [변수] earthBody2: 지구 / [변수] eb2: 천체 하나
const unitsPerAU2 = sunBody2.mesh.position.distanceTo(earthBody2.mesh.position); // [변수] unitsPerAU2: 게임 속 태양~지구 거리 = 1 AU 로 정한 척도(약 46,675 게임 단위)

function toAU2(gameDist2) { // [함수] toAU2: 게임 속 거리(내부 단위는 m)를 AU 계열 글자로 바꿈 — 값에 맞춰 단위 자동 선택(m → km처럼) / [변수] gameDist2: 게임 속 거리
  const au2 = gameDist2 / unitsPerAU2; // [변수] au2: AU로 바꾼 값(1 m ≈ 21 μAU)
  if (au2 < 0.01) return `${Math.round(au2 * 1e6).toLocaleString()} μAU`; // 10 mAU 미만: 마이크로 AU 정수(예: 660 μAU) — 쓰레기·수거 거리(업그레이드해도 같은 단위로 비교되게 넉넉히)
  if (au2 < 1) return `${(au2 * 1e3).toFixed(1)} mAU`; // 1 AU 미만: 밀리 AU 소수 한 자리(예: 12.9 mAU) — 행성 근처
  return `${au2.toFixed(2)} AU`; // 그 이상: AU 소수 두 자리(예: 1.05 AU) — 행성 사이
} // toAU2 끝

// ----- 시작 위치: 달 초기 기지 궤도 -----
const startBody2 = solarBodies2.find((sb3) => sb3.info.id === 'moon'); // [변수] startBody2: 게임을 시작하는 천체(초기 기지가 있는 달) / [변수] sb3: 천체 하나
const startAltitude2 = 160; // [변수] startAltitude2: 시작할 때 달 표면에서의 높이(달 궤도 쓰레기 지대 안)
function setStartPose2() { // [함수] setStartPose2: 우주선을 달 궤도(햇빛 드는 쪽)에 놓고 달을 바라보게 함 — 처음 시작·다시 시작 때 사용
  const sunSide2 = sunBody2.mesh.position.clone().sub(startBody2.mesh.position).normalize(); // [변수] sunSide2: 달 중심 → 태양 방향(달이 밝게 보이는 쪽)
  ship2.position.copy(startBody2.mesh.position).addScaledVector(sunSide2, startBody2.radius + startAltitude2); // 달 표면 위 160 지점
  ship2.lookAt(startBody2.mesh.position); // 달 쪽으로 돌림(물체의 lookAt은 뒤쪽(+z)이 대상을 향함)
  ship2.rotateY(Math.PI); // 반 바퀴 돌려 앞쪽(-z)이 달을 향하게
  camera2.position.copy(ship2.position); // 카메라도 같은 위치
  camera2.quaternion.copy(ship2.quaternion); // 카메라도 같은 방향
} // setStartPose2 끝
setStartPose2(); // 게임을 처음 열 때 달 궤도에서 시작
