// warp.js — 차원 이동(2안): 모든 궤도를 다 치우면 블랙홀이 나타남 → 들어가면 빨려 들어가는 연출 → 화이트홀로 나와
//            처음 보는 새 우주(이름·성분·색을 무작위로 만든 행성들)를 둘러보는 컷씬 → 감사 화면으로 게임 종료
// - 블랙홀은 '궤도 정리 완료' 문구(6초)가 끝난 뒤, 가장 가까운 천체 반대쪽 1800 m 지점에 나타남
// - 가까이 가면 점점 세게 끌려가고, 170 m 안으로 들어가면 컷씬 시작(그때부터 조작 없음)
// - 새 우주의 이름·성분·색 생성 함수는 나중에 1안(새 우주 탐험)으로 늘릴 때 그대로 다시 쓸 수 있게 따로 둠

// ================= 1. 상태·설정 =================
let blackHoleOn2 = false; // [변수] blackHoleOn2: 블랙홀이 나타났는지
let warpPhase2 = ''; // [변수] warpPhase2: 컷씬 단계('' 없음 / 'suck' 빨려 들어감 / 'flash' 화이트홀 섬광 / 'tour' 새 우주 둘러보기 / 'fade' 어두워짐 / 'done' 끝)
let warpTime2 = 0; // [변수] warpTime2: 지금 단계가 시작된 뒤 흐른 시간(초)
const bhHorizon2 = 60; // [변수] bhHorizon2: 블랙홀 검은 구(사건의 지평선) 반지름(m)
const bhSpawnDist2 = 1800; // [변수] bhSpawnDist2: 블랙홀이 나타나는 거리(우주선에서, m)
const bhPullRange2 = 1100; // [변수] bhPullRange2: 이 거리 안에 들어오면 끌려가기 시작(m)
const bhTrigger2 = 170; // [변수] bhTrigger2: 이 거리 안에 들어오면 컷씬 시작(m)
const suckSec2 = 7; // [변수] suckSec2: 빨려 들어가는 연출 시간(초) — 나선으로 끌려감 → 몸이 늘어남 → 암흑 → 푸른 입자로 흩어짐
const flashSec2 = 2.4; // [변수] flashSec2: 화이트홀 섬광 시간(초)
const tourSec2 = 24; // [변수] tourSec2: 새 우주 둘러보기 시간(초)
const fadeSec2 = 4; // [변수] fadeSec2: 마지막에 어두워지는 시간(초) — 서서히 검은 화면으로
const capHoldSec2 = 3; // [변수] capHoldSec2: 둘러보기가 끝난 뒤 마지막 자막(새로운 우주의 궤도는 아직 깨끗하다)을 더 보여 주는 시간(초)
const warpFx2 = document.getElementById('warpFx2'); // [변수] warpFx2: 화면 전체를 덮는 막(검정·흰색 전환용)
const warpCap2 = document.getElementById('warpCap2'); // [변수] warpCap2: 컷씬 자막 상자
const warpCapMain2 = document.getElementById('warpCapMain2'); // [변수] warpCapMain2: 자막 큰 줄
const warpCapSub2 = document.getElementById('warpCapSub2'); // [변수] warpCapSub2: 자막 작은 줄
let warpCapKey2 = ''; // [변수] warpCapKey2: 지금 띄운 자막(바뀔 때만 다시 씀)
const warpFrom2 = new THREE.Vector3(); // [변수] warpFrom2: 빨려 들어가기 시작할 때 카메라 위치
const warpFromQ2 = new THREE.Quaternion(); // [변수] warpFromQ2: 빨려 들어가기 시작할 때 카메라 방향
const warpUp2 = new THREE.Vector3(); // [변수] warpUp2: 빨려 들어가기 시작할 때 카메라의 위쪽 방향(블랙홀을 바라볼 때 화면이 뒤집히지 않게 이 위쪽을 유지)
const warpLookM2 = new THREE.Matrix4(); // [변수] warpLookM2: 블랙홀을 바라보는 방향 계산용 행렬
const warpLookQ2 = new THREE.Quaternion(); // [변수] warpLookQ2: 블랙홀을 바라보는 방향
const warpRollQ2 = new THREE.Quaternion(); // [변수] warpRollQ2: 빙글빙글 도는 회전(화면 기준 z축)
const warpZAxis2 = new THREE.Vector3(0, 0, 1); // [변수] warpZAxis2: 화면 기준 앞뒤 축(회전용)
let warpRoll2 = 0; // [변수] warpRoll2: 지금까지 돈 각도(라디안)
const bhTmp2 = new THREE.Vector3(); // [변수] bhTmp2: 계산용 임시 벡터
renderer2.domElement.id = 'gameView2'; // 3D 화면 캔버스에 이름 붙임(컷씬 중 이것만 남기고 표시용 캔버스 등은 숨김 — hud.css)

// ================= 2. 빛 무늬 그림(캔버스) =================
function glowTex2(stops3) { // [함수] glowTex2: 가운데서 바깥으로 퍼지는 원형 빛 그림 만들기 / [변수] stops3: [위치(0~1), 색] 목록
  const gc2 = document.createElement('canvas'); // [변수] gc2: 그림 캔버스
  gc2.width = 256; gc2.height = 256; // 크기
  const glowCtx2 = gc2.getContext('2d'); // [변수] glowCtx2: 붓
  const gg2 = glowCtx2.createRadialGradient(128, 128, 0, 128, 128, 128); // [변수] gg2: 원형 그라데이션
  stops3.forEach((st3) => gg2.addColorStop(st3[0], st3[1])); // [변수] st3: 색 지점 하나
  glowCtx2.fillStyle = gg2; // 붓 색
  glowCtx2.fillRect(0, 0, 256, 256); // 칠하기
  const gt2 = new THREE.CanvasTexture(gc2); // [변수] gt2: 3D용 그림
  gt2.colorSpace = THREE.SRGBColorSpace; // 색 공간
  return gt2; // 결과
} // glowTex2 끝

function diskTex2(diskIn2, hot2, warm2) { // [함수] diskTex2: 소용돌이 원반 그림(가운데 빈 고리 + 휘어진 빛줄기) / [변수] diskIn2: 안쪽 빈 부분 비율(0~1), hot2: 안쪽 뜨거운 색, warm2: 바깥 색
  const dc2 = document.createElement('canvas'); // [변수] dc2: 그림 캔버스
  dc2.width = 512; dc2.height = 512; // 크기
  const dx3 = dc2.getContext('2d'); // [변수] dx3: 붓
  const dg2 = dx3.createRadialGradient(256, 256, 0, 256, 256, 256); // [변수] dg2: 원형 그라데이션
  dg2.addColorStop(0, 'rgba(0,0,0,0)'); // 가운데 비움
  dg2.addColorStop(diskIn2, 'rgba(0,0,0,0)'); // 안쪽 빈 부분
  dg2.addColorStop(diskIn2 + 0.04, hot2); // 안쪽 가장 밝은 빛
  dg2.addColorStop(diskIn2 + 0.25, warm2); // 바깥 색
  dg2.addColorStop(1, 'rgba(0,0,0,0)'); // 가장자리는 투명
  dx3.fillStyle = dg2; // 붓 색
  dx3.fillRect(0, 0, 512, 512); // 칠하기
  dx3.globalCompositeOperation = 'lighter'; // 빛줄기는 더해서 밝게
  for (let streakI2 = 0; streakI2 < 70; streakI2++) { // [변수] streakI2: 빛줄기 순번
    const streakR2 = 256 * (diskIn2 + 0.05 + Math.random() * (0.9 - diskIn2)); // [변수] streakR2: 빛줄기 반지름(px)
    const sa2 = Math.random() * Math.PI * 2; // [변수] sa2: 시작 각도
    dx3.strokeStyle = `rgba(255,${200 + Math.floor(Math.random() * 55)},${150 + Math.floor(Math.random() * 100)},${0.05 + Math.random() * 0.12})`; // 옅은 빛줄기 색
    dx3.lineWidth = 1 + Math.random() * 3; // 두께
    dx3.beginPath(); dx3.arc(256, 256, streakR2, sa2, sa2 + 0.6 + Math.random() * 1.6); dx3.stroke(); // 휘어진 빛줄기
  } // 빛줄기 끝
  const diskT2 = new THREE.CanvasTexture(dc2); // [변수] diskT2: 3D용 그림
  diskT2.colorSpace = THREE.SRGBColorSpace; // 색 공간
  return diskT2; // 결과
} // diskTex2 끝

// ================= 3. 블랙홀 모형 =================
const bhGroup2 = new THREE.Group(); // [변수] bhGroup2: 블랙홀 전체 묶음
const bhCore2 = new THREE.Mesh(new THREE.SphereGeometry(bhHorizon2, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 })); // [변수] bhCore2: 빛도 빠져나오지 못하는 검은 구
bhGroup2.add(bhCore2); // 추가
const bhTilt2 = new THREE.Group(); // [변수] bhTilt2: 원반을 비스듬히 기울이는 묶음
bhTilt2.rotation.set(Math.PI / 2 - 0.22, 0, 0.18); // 거의 옆에서 보이게 기울임
bhGroup2.add(bhTilt2); // 추가
const bhDisk2 = new THREE.Mesh(new THREE.RingGeometry(bhHorizon2 * 1.2, bhHorizon2 * 5, 160, 1), new THREE.MeshBasicMaterial({ map: diskTex2(0.22, 'rgba(255,250,235,1)', 'rgba(255,140,40,0.75)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); // [변수] bhDisk2: 블랙홀 둘레를 도는 뜨거운 원반(강착 원반)
bhTilt2.add(bhDisk2); // 추가
function ehtTex2() { // [함수] ehtTex2: 실제 관측 사진(EHT 궁수자리 A*)처럼 흐릿한 주황빛 도넛 고리 그림(참고 영상 2)
  const ec2 = document.createElement('canvas'); // [변수] ec2: 그림 캔버스
  ec2.width = 512; ec2.height = 512; // 크기
  const ex5 = ec2.getContext('2d'); // [변수] ex5: 붓
  ex5.filter = 'blur(16px)'; // 전체를 흐릿하게(관측 사진 느낌)
  ex5.lineWidth = 70; // 고리 두께
  ex5.strokeStyle = 'rgba(255,140,40,0.85)'; // 주황 고리
  ex5.beginPath(); ex5.arc(256, 256, 140, 0, Math.PI * 2); ex5.stroke(); // 도넛 고리
  [[0.9, 0.95], [2.6, 0.7], [4.4, 0.55]].forEach((kn2) => { ex5.fillStyle = `rgba(255,225,150,${kn2[1]})`; ex5.beginPath(); ex5.arc(256 + Math.cos(kn2[0]) * 140, 256 + Math.sin(kn2[0]) * 140, 42, 0, Math.PI * 2); ex5.fill(); }); // [변수] kn2: [각도, 밝기] / 고리 위 밝은 덩어리 3개
  const et2 = new THREE.CanvasTexture(ec2); // [변수] et2: 3D용 그림
  et2.colorSpace = THREE.SRGBColorSpace; // 색 공간
  return et2; // 결과
} // ehtTex2 끝
const bhHalo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: ehtTex2(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); // [변수] bhHalo2: 검은 구를 감싸는 흐릿한 주황 도넛 고리(항상 정면을 봄 — 관측 사진 모습)
bhHalo2.scale.setScalar(bhHorizon2 * 5.2); // 크기
const jetC2 = document.createElement('canvas'); // [변수] jetC2: 제트(위아래로 뿜는 빛줄기) 그림 캔버스
jetC2.width = 64; jetC2.height = 512; // 크기(세로로 긴 그림)
const jetX2 = jetC2.getContext('2d'); // [변수] jetX2: 붓
const jetG2 = jetX2.createLinearGradient(0, 512, 0, 0); // [변수] jetG2: 아래(블랙홀 쪽) 밝고 위로 갈수록 흐려지는 그라데이션
jetG2.addColorStop(0, 'rgba(255,230,180,0.9)'); jetG2.addColorStop(0.4, 'rgba(255,170,90,0.35)'); jetG2.addColorStop(1, 'rgba(0,0,0,0)'); // 색 지점
jetX2.fillStyle = jetG2; jetX2.fillRect(0, 0, 64, 512); // 칠하기
jetX2.globalCompositeOperation = 'destination-in'; // 가로 가장자리를 흐리게 자르기
const jetSide2 = jetX2.createLinearGradient(0, 0, 64, 0); // [변수] jetSide2: 가운데만 남기는 가로 그라데이션
jetSide2.addColorStop(0, 'rgba(0,0,0,0)'); jetSide2.addColorStop(0.5, 'rgba(0,0,0,1)'); jetSide2.addColorStop(1, 'rgba(0,0,0,0)'); // 색 지점
jetX2.fillStyle = jetSide2; jetX2.fillRect(0, 0, 64, 512); // 칠하기
const jetTex2 = new THREE.CanvasTexture(jetC2); // [변수] jetTex2: 제트 그림
jetTex2.colorSpace = THREE.SRGBColorSpace; // 색 공간
const jetList2 = []; // [변수] jetList2: 제트 판 목록(빨려 들어갈 때는 화면이 하얗게 타지 않게 숨김)
[1, -1].forEach((jd2) => { [0, Math.PI / 2].forEach((jr2) => { const jet2 = new THREE.Mesh(new THREE.PlaneGeometry(bhHorizon2 * 1.4, bhHorizon2 * 16), new THREE.MeshBasicMaterial({ map: jetTex2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); jet2.rotation.set(jd2 * Math.PI / 2, 0, 0); jet2.rotateY(jr2); jet2.position.z = jd2 * bhHorizon2 * 8; bhTilt2.add(jet2); jetList2.push(jet2); }); }); // [변수] jd2: 위·아래 방향, jr2: 십자로 겹칠 각도, jet2: 제트 판 / 원반 축을 따라 위아래로 뿜는 빛줄기(참고 영상 1)
bhGroup2.add(bhHalo2); // 추가
const bhGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2([[0, 'rgba(255,180,90,0.55)'], [0.25, 'rgba(255,110,40,0.22)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); // [변수] bhGlow2: 멀리서도 보이는 주황빛 번짐
bhGlow2.scale.setScalar(bhHorizon2 * 18); // 크기
bhGroup2.add(bhGlow2); // 추가
bhGroup2.visible = false; // 처음엔 숨김
scene2.add(bhGroup2); // 장면에 추가

const streamCount2 = 900; // [변수] streamCount2: 나선으로 빨려 들어가는 빛 알갱이 수(우주선이 길게 늘어나 찢겨 들어가는 모습 — 참고 영상 1)
const streamU2 = new Float32Array(streamCount2); // [변수] streamU2: 알갱이마다 나선 진행도(0 바깥 ~ 1 블랙홀 안)
const streamPos2 = new Float32Array(streamCount2 * 3); // [변수] streamPos2: 알갱이 좌표
const streamCol2 = new Float32Array(streamCount2 * 3); // [변수] streamCol2: 알갱이 색
for (let sq2 = 0; sq2 < streamCount2; sq2++) streamU2[sq2] = sq2 / streamCount2; // [변수] sq2: 알갱이 순번 / 고르게 퍼뜨림
const streamGeo2 = new THREE.BufferGeometry(); // [변수] streamGeo2: 알갱이 형태 정보
streamGeo2.setAttribute('position', new THREE.BufferAttribute(streamPos2, 3)); // 좌표
streamGeo2.setAttribute('color', new THREE.BufferAttribute(streamCol2, 3)); // 색
const streamPts2 = new THREE.Points(streamGeo2, new THREE.PointsMaterial({ size: 1.4, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); // [변수] streamPts2: 나선 빛줄기(원반 평면 위)
streamPts2.visible = false; // 컷씬 때만 보임
bhTilt2.add(streamPts2); // 원반과 같은 기울기
let streamA02 = 0; // [변수] streamA02: 빛줄기가 시작되는 각도(우주선 쪽)
const diskNorm2 = new THREE.Vector3(); // [변수] diskNorm2: 원반 축 방향(나선으로 도는 축)
const spiralOff2 = new THREE.Vector3(); // [변수] spiralOff2: 블랙홀 중심 → 카메라 처음 방향
const warpView2 = renderer2.domElement; // [변수] warpView2: 3D 화면(몸이 늘어나는 연출에서 늘이고 비틂)
const shardCv2 = document.getElementById('warpShard2'); // [변수] shardCv2: 암흑 속 푸른 입자 흩어짐을 그리는 캔버스(참고 영상 3)
const shardCtx2 = shardCv2.getContext('2d'); // [변수] shardCtx2: 붓
const shards2 = []; // [변수] shards2: 흩어지는 입자 목록 { x, y, vx, vy, s, h }

function updateStream2(usStep2, usK2) { // [함수] updateStream2: 나선 빛줄기 움직이기 / [변수] usStep2: 프레임 시간, usK2: 빨려 들어감 진행 비율(0~1)
  const sr02 = bhHorizon2 * 9; // [변수] sr02: 빛줄기 바깥 시작 반지름
  for (let si4 = 0; si4 < streamCount2; si4++) { // [변수] si4: 알갱이 순번
    streamU2[si4] += usStep2 * (0.12 + 0.5 * streamU2[si4]) * (1 + usK2 * 2); // 안쪽일수록, 진행될수록 빨라짐
    if (streamU2[si4] >= 1) streamU2[si4] -= 1; // 다 들어가면 바깥에서 다시
    const su2 = streamU2[si4]; // [변수] su2: 진행도
    const srad2 = bhHorizon2 * 1.02 + (sr02 - bhHorizon2) * Math.pow(1 - su2, 1.6); // [변수] srad2: 반지름(점점 좁아짐)
    const sang2 = streamA02 + su2 * Math.PI * 5 + (si4 % 7) * 0.004; // [변수] sang2: 각도(2바퀴 반 감김, 살짝 퍼짐)
    streamPos2[si4 * 3] = Math.cos(sang2) * srad2; // x
    streamPos2[si4 * 3 + 1] = Math.sin(sang2) * srad2; // y
    streamPos2[si4 * 3 + 2] = ((si4 % 13) / 13 - 0.5) * 6 * (1 - su2); // 두께(안쪽일수록 얇게)
    const sb6 = 1 - su2 * 0.6; // [변수] sb6: 밝기(바깥 머리 쪽이 밝음)
    streamCol2[si4 * 3] = sb6; streamCol2[si4 * 3 + 1] = sb6 * (0.85 - su2 * 0.35); streamCol2[si4 * 3 + 2] = sb6 * (0.6 - su2 * 0.45); // 흰노랑 → 주황
  } // 알갱이 끝
  streamGeo2.attributes.position.needsUpdate = true; // 좌표 반영
  streamGeo2.attributes.color.needsUpdate = true; // 색 반영
} // updateStream2 끝

function startShards2() { // [함수] startShards2: 암흑 속 푸른 입자 흩어짐 시작(길게 늘어난 형태에서 사방으로)
  shardCv2.width = window.innerWidth; shardCv2.height = window.innerHeight; // 화면 크기
  shards2.length = 0; // 비우기
  for (let sh3 = 0; sh3 < 1400; sh3++) { // [변수] sh3: 입자 순번
    const sa3 = Math.random() * Math.PI * 2; // [변수] sa3: 날아갈 방향
    const shardSpd2 = 30 + Math.random() * 380; // [변수] shardSpd2: 속도(px/초)
    shards2.push({ x: shardCv2.width / 2 + (Math.random() - 0.5) * 40, y: shardCv2.height / 2 + (Math.random() - 0.5) * 260, vx: Math.cos(sa3) * shardSpd2, vy: Math.sin(sa3) * shardSpd2, s: 1.5 + Math.random() * 3.5, h: 190 + Math.random() * 35 }); // 세로로 길쭉한 덩어리에서 출발
  } // 입자 끝
  shardCv2.style.display = 'block'; // 보이기
} // startShards2 끝

function drawShards2(dsStep2, dsK2) { // [함수] drawShards2: 푸른 입자 그리기 / [변수] dsStep2: 프레임 시간, dsK2: 흩어짐 진행(0~1)
  shardCtx2.clearRect(0, 0, shardCv2.width, shardCv2.height); // 지우기
  shardCtx2.globalCompositeOperation = 'lighter'; // 빛나게 겹침
  shards2.forEach((shardP2) => { // [변수] shardP2: 입자 하나
    shardP2.x += shardP2.vx * dsStep2; shardP2.y += shardP2.vy * dsStep2; // 이동
    shardP2.vx *= 0.985; shardP2.vy *= 0.985; // 점점 느려짐
    shardCtx2.fillStyle = `hsla(${shardP2.h}, 95%, ${62 + shardP2.s * 6}%, ${Math.max(0, 1 - dsK2)})`; // 푸른 흰빛(점점 사라짐)
    shardCtx2.beginPath(); shardCtx2.arc(shardP2.x, shardP2.y, shardP2.s, 0, Math.PI * 2); shardCtx2.fill(); // 둥근 빛 알갱이
  }); // 입자 끝
} // drawShards2 끝

function spawnBlackHole2() { // [함수] spawnBlackHole2: 블랙홀 출현(가장 가까운 천체 반대쪽 + 우주선 정면 쪽)
  blackHoleOn2 = true; // 나타남
  let nearB2 = solarBodies2[0]; // [변수] nearB2: 가장 가까운 천체
  solarBodies2.forEach((nb6) => { if (ship2.position.distanceTo(nb6.mesh.position) - nb6.radius < ship2.position.distanceTo(nearB2.mesh.position) - nearB2.radius) nearB2 = nb6; }); // [변수] nb6: 천체 하나 / 가장 가까운 것 찾기
  bhTmp2.copy(ship2.position).sub(nearB2.mesh.position).normalize(); // 천체에서 멀어지는 방향
  bhTmp2.addScaledVector(new THREE.Vector3(0, 0, -1).applyQuaternion(ship2.quaternion), 0.6).normalize(); // 우주선 정면 쪽으로 조금 섞음
  bhGroup2.position.copy(ship2.position).addScaledVector(bhTmp2, bhSpawnDist2); // 위치
  bhGroup2.visible = true; // 보이기
  zoneMsg2.textContent = '중력 이상 감지 — 블랙홀이 나타났습니다'; // 위 가운데 큰 문구 (space_info.js)
  zoneMsgTimer2 = 6; // 6초 동안
} // spawnBlackHole2 끝

function updateBlackHole2(bhStep2) { // [함수] updateBlackHole2: 블랙홀 회전·끌어당김·컷씬 시작 확인(우주 비행 중, 게임 중일 때) / [변수] bhStep2: 프레임 시간
  if (!blackHoleOn2 || warpPhase2) return; // 없거나 컷씬 중이면 끝
  const bhDist2 = ship2.position.distanceTo(bhGroup2.position); // [변수] bhDist2: 우주선과 블랙홀 거리
  if (landState2 === 'space') { // 우주에 있으면 자동으로 블랙홀을 바라보고 다가감
    pendingYaw2 = 0; pendingPitch2 = 0; // 마우스로 시점을 돌리지 못하게
    autoLookM2.lookAt(ship2.position, bhGroup2.position, bhUp2); // 블랙홀을 화면 가운데에 두는 방향
    autoLookQ2.setFromRotationMatrix(autoLookM2); // 방향으로 변환
    ship2.quaternion.slerp(autoLookQ2, 1 - Math.exp(-2.2 * bhStep2)); // 부드럽게 고개를 돌림
    if (bhDist2 >= bhPullRange2) { velocity2.set(0, 0, 0); ship2.position.addScaledVector(bhTmp2.copy(bhGroup2.position).sub(ship2.position).normalize(), bhAutoSpeed2 * bhStep2); } // 끌려가는 범위 밖에서는 일정한 속도로 자동 접근
  } // 자동 끝
  if (bhDist2 < bhPullRange2) { // 끌려가는 범위
    velocity2.set(0, 0, 0); // 우주선 스스로의 움직임은 없앰(S·Shift 등을 눌러도 영향 없음 — ship.js도 입력을 막음)
    const pull2 = 40 + 140 * Math.pow(1 - bhDist2 / bhPullRange2, 2); // [변수] pull2: 끌려가는 속도(m/초) — 처음부터 확실히 끌려가고, 가까울수록 빠름
    bhTmp2.copy(bhGroup2.position).sub(ship2.position).normalize(); // 블랙홀 방향
    ship2.position.addScaledVector(bhTmp2, pull2 * bhStep2); // 끌려감
    if (pull2 > 15) startShake2(Math.min(0.012, pull2 * 0.0001), 0.2); // 가까우면 덜컹거림 (effects.js)
  } // 끌려감 끝
  if (bhDist2 < bhTrigger2) startWarp2(); // 충분히 가까우면 컷씬 시작
} // updateBlackHole2 끝

const bhInfo2 = { id: 'blackhole', ko: '블랙홀', en: 'BLACK HOLE', mystery: true, gasTitle: 'COMPOSITION', gas: [['?', '??'], ['??', '???'], ['???', '?']], props: [['분류', '???'], ['지름', '??'], ['질량', '???'], ['중력', '?'], ['온도', '??']] }; // [변수] bhInfo2: 블랙홀 정보 창 내용(값은 모두 물음표 — 알 수 없는 천체)
const bhEntry2 = { mesh: bhGroup2, radius: bhHorizon2 * 2.5, info: bhInfo2 }; // [변수] bhEntry2: 조준해서 정보 창을 띄울 때 쓰는 블랙홀 항목(행성과 같은 모양 — planet_scan.js)

const autoLookM2 = new THREE.Matrix4(); // [변수] autoLookM2: 블랙홀을 바라보는 방향 계산용 행렬
const autoLookQ2 = new THREE.Quaternion(); // [변수] autoLookQ2: 블랙홀을 바라보는 방향
const bhUp2 = new THREE.Vector3(0, 1, 0); // [변수] bhUp2: 바라볼 때 기준 위쪽
const bhAutoSpeed2 = 80; // [변수] bhAutoSpeed2: 블랙홀로 자동으로 다가가는 속도(m/초)

function bhPulling2() { // [함수] bhPulling2: 블랙홀에 끌려가는 중인지(이때는 이동 키·부스터가 듣지 않음 — ship.js에서 사용)
  return blackHoleOn2 && !warpPhase2 && landState2 === 'space'; // 블랙홀이 나타나면(컷씬 전, 우주에서) 자동 접근 — 이동 키·부스터 무시
} // bhPulling2 끝

function drawBlackHoleMarker2(ctx4, cw4, ch4) { // [함수] drawBlackHoleMarker2: 블랙홀 위치 표시(화면 안: 원 + 거리, 화면 밖: 가장자리 화살표) — skills.js의 캔버스에 그림 / [변수] ctx4: 붓, cw4·ch4: 화면 크기
  if (!blackHoleOn2 || warpPhase2) return; // 없거나 컷씬 중이면 끝
  const bhScr2 = bhGroup2.position.clone().project(camera2); // [변수] bhScr2: 화면 좌표(-1~1)
  const bx2 = (bhScr2.x * 0.5 + 0.5) * cw4; // [변수] bx2: 화면 x
  const by2 = (-bhScr2.y * 0.5 + 0.5) * ch4; // [변수] by2: 화면 y
  const bLabel2 = `BLACK HOLE ${toAU2(Math.max(0, ship2.position.distanceTo(bhGroup2.position) - bhHorizon2))}`; // [변수] bLabel2: 표시 글자
  const bBottom2 = ch4 - Math.max(ch4 * 0.27, 200) - 30; // [변수] bBottom2: 조작부 위 한계
  ctx4.strokeStyle = '#ffb35c'; ctx4.fillStyle = '#ffb35c'; ctx4.lineWidth = 2; ctx4.font = '14px Consolas, monospace'; ctx4.globalAlpha = 1; // 주황색
  if (bhScr2.z < 1 && bx2 > 40 && bx2 < cw4 - 40 && by2 > 70 && by2 < bBottom2) { // 화면 안
    ctx4.beginPath(); ctx4.arc(bx2, by2, 26, 0, Math.PI * 2); ctx4.stroke(); // 표시 원
    ctx4.fillText(bLabel2, bx2 + 34, by2 + 5); // 이름·거리
    return; // 끝
  } // 화면 안 끝
  let bdx2 = bx2 - cw4 / 2; // [변수] bdx2: 가운데에서 가로 방향
  let bdy2 = by2 - ch4 / 2; // [변수] bdy2: 가운데에서 세로 방향
  if (bhScr2.z > 1) { bdx2 = -bdx2; bdy2 = -bdy2; } // 뒤쪽이면 뒤집기
  const bhAng2 = Math.atan2(bdy2, bdx2); // [변수] bhAng2: 화살표 방향
  const bReach2 = Math.min((cw4 / 2 - 60) / Math.max(1e-6, Math.abs(Math.cos(bhAng2))), (bdy2 > 0 ? bBottom2 - ch4 / 2 : ch4 / 2 - 80) / Math.max(1e-6, Math.abs(Math.sin(bhAng2)))); // [변수] bReach2: 가장자리까지 거리
  const bex2 = cw4 / 2 + Math.cos(bhAng2) * bReach2; // [변수] bex2: 화살표 x
  const bey2 = ch4 / 2 + Math.sin(bhAng2) * bReach2; // [변수] bey2: 화살표 y
  ctx4.save(); ctx4.translate(bex2, bey2); ctx4.rotate(bhAng2); ctx4.beginPath(); ctx4.moveTo(14, 0); ctx4.lineTo(-8, -10); ctx4.lineTo(-8, 10); ctx4.closePath(); ctx4.fill(); ctx4.restore(); // 화살표
  ctx4.fillText(bLabel2, Math.min(cw4 - 260, Math.max(20, bex2 - 90)), bey2 + (bey2 > ch4 / 2 ? -18 : 28)); // 이름·거리
} // drawBlackHoleMarker2 끝

// ================= 4. 새 우주 만들기(무작위 이름·성분·색) =================
const nameSyl2 = ['케', '로', '탄', '미', '라', '슈', '벨', '오', '니', '자', '르', '엘', '카', '온', '세', '듀', '피', '아', '토', '린', '바', '쿠']; // [변수] nameSyl2: 행성 이름에 쓰는 글자
const alienElems2 = ['규소', '철', '니켈', '메탄 얼음', '암모니아', '황', '헬륨-3', '이리듐', '탄소 결정', '미확인 결정체', '액체 수소', '붕소', '네온', '플라즈마 가스']; // [변수] alienElems2: 새 우주 행성 성분 후보

function randomPlanetName2() { // [함수] randomPlanetName2: 무작위 행성 이름(한글 2~3글자 + 영문 코드)
  let pName2 = ''; // [변수] pName2: 이름
  const nameLen2 = 2 + Math.floor(Math.random() * 2); // [변수] nameLen2: 글자 수
  for (let ni3 = 0; ni3 < nameLen2; ni3++) pName2 += nameSyl2[Math.floor(Math.random() * nameSyl2.length)]; // [변수] ni3: 글자 순번 / 글자 이어 붙이기
  const code2 = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26)) + '-' + (100 + Math.floor(Math.random() * 900)); // [변수] code2: 영문 코드(예: KX-417)
  return { ko: pName2, code: code2 }; // 결과
} // randomPlanetName2 끝

function randomComposition2() { // [함수] randomComposition2: 무작위 성분 3가지와 비율(합 100%)
  const pool2 = alienElems2.slice().sort(() => Math.random() - 0.5).slice(0, 3); // [변수] pool2: 고른 성분 3가지
  const pWeights2 = pool2.map(() => 0.2 + Math.random()); // [변수] pWeights2: 무작위 비중
  const wsum2 = pWeights2.reduce((sumA2, sumB2) => sumA2 + sumB2, 0); // [변수] wsum2: 비중 합 / [변수] sumA2·sumB2: 더하는 값
  const pcts2 = pWeights2.map((wv2) => Math.round(wv2 / wsum2 * 100)); // [변수] pcts2: 비율(%) / [변수] wv2: 비중 하나
  pcts2[0] += 100 - pcts2.reduce((pa2, pb3) => pa2 + pb3, 0); // [변수] pa2·pb3: 더하는 값 / 반올림 오차를 첫 성분에 맞춰 합 100
  return pool2.map((pe2, pi4) => [pe2, pcts2[pi4]]).sort((ca2, cb2) => cb2[1] - ca2[1]); // [변수] pe2: 성분, pi4: 순번, ca2·cb2: 비교 대상 / 많은 순
} // randomComposition2 끝

function alienPlanetTex2(hue2, gas2) { // [함수] alienPlanetTex2: 무작위 행성 표면 그림 / [변수] hue2: 기본 색상(0~360), gas2: 가스 행성(줄무늬)인지
  const pCanvas2 = document.createElement('canvas'); // [변수] pCanvas2: 그림 캔버스
  pCanvas2.width = 512; pCanvas2.height = 256; // 크기
  const px3 = pCanvas2.getContext('2d'); // [변수] px3: 붓
  px3.fillStyle = `hsl(${hue2}, 55%, 45%)`; // 바탕색
  px3.fillRect(0, 0, 512, 256); // 칠하기
  if (gas2) { // 가스 행성: 가로 줄무늬
    for (let by3 = 0; by3 < 256; by3 += 4) { // [변수] by3: 줄 위치
      px3.fillStyle = `hsla(${hue2 + Math.sin(by3 * 0.07) * 25 + Math.random() * 10}, ${45 + Math.random() * 30}%, ${35 + Math.sin(by3 * 0.11) * 15 + Math.random() * 10}%, 0.8)`; // 줄 색
      px3.fillRect(0, by3, 512, 4 + Math.random() * 6); // 줄 칠하기
    } // 줄 끝
    for (let spotI2 = 0; spotI2 < 3; spotI2++) { px3.fillStyle = `hsla(${hue2 + 180}, 70%, 70%, 0.5)`; px3.beginPath(); px3.ellipse(Math.random() * 512, 60 + Math.random() * 136, 18 + Math.random() * 20, 8 + Math.random() * 6, 0, 0, Math.PI * 2); px3.fill(); } // [변수] spotI2: 소용돌이 점 순번 / 큰 소용돌이 점
  } else { // 암석 행성: 얼룩(대륙·크레이터)
    for (let blot2 = 0; blot2 < 120; blot2++) { // [변수] blot2: 얼룩 순번
      px3.fillStyle = `hsla(${hue2 + (Math.random() - 0.5) * 60}, ${30 + Math.random() * 50}%, ${20 + Math.random() * 50}%, ${0.25 + Math.random() * 0.4})`; // 얼룩 색
      px3.beginPath(); px3.arc(Math.random() * 512, Math.random() * 256, 4 + Math.random() * 40, 0, Math.PI * 2); px3.fill(); // 얼룩 칠하기
    } // 얼룩 끝
  } // 표면 끝
  const pt4 = new THREE.CanvasTexture(pCanvas2); // [변수] pt4: 3D용 그림
  pt4.colorSpace = THREE.SRGBColorSpace; // 색 공간
  return pt4; // 결과
} // alienPlanetTex2 끝

function alienSkin2(skKind2, skHue2) { // [함수] alienSkin2: 새 우주 행성의 낯선 표면 그림 두 장(색 그림 + 스스로 빛나는 부분 그림) 만들기 / [변수] skKind2: 표면 종류('crystal' 수정 결정 · 'lava' 빛나는 균열 · 'bio' 생물 발광 · 'vortex' 네온 소용돌이 · 'ice' 얼음과 불빛), skHue2: 기본 색상(0~360)
  const skCol2 = makeCanvasTexture2(1024, 512, (skC2, skW2, skH2) => { // [변수] skCol2: 색 그림 / [변수] skC2: 붓, skW2·skH2: 크기
    if (skKind2 === 'crystal') { skC2.fillStyle = `hsl(${skHue2}, 40%, 12%)`; skC2.fillRect(0, 0, skW2, skH2); for (let skI2 = 0; skI2 < 320; skI2++) { const skX2 = Math.random() * skW2; const skY2 = Math.random() * skH2; const skR2 = 20 + Math.random() * 70; skC2.fillStyle = `hsla(${skHue2 + Math.random() * 70 - 35}, 75%, ${30 + Math.random() * 40}%, 0.65)`; skC2.beginPath(); skC2.moveTo(skX2, skY2 - skR2); skC2.lineTo(skX2 + skR2 * 0.8, skY2 + skR2 * 0.6); skC2.lineTo(skX2 - skR2 * 0.7, skY2 + skR2 * 0.5); skC2.fill(); } } // [변수] skI2: 조각 순번, skX2·skY2: 위치, skR2: 크기 / 수정 결정: 어두운 바탕에 색이 다른 삼각 결정면을 겹겹이
    else if (skKind2 === 'lava') { skC2.fillStyle = '#120a10'; skC2.fillRect(0, 0, skW2, skH2); for (let skI2 = 0; skI2 < 260; skI2++) { skC2.fillStyle = `hsla(${skHue2 + 200}, 15%, ${6 + Math.random() * 14}%, 0.7)`; skC2.beginPath(); skC2.arc(Math.random() * skW2, Math.random() * skH2, 8 + Math.random() * 50, 0, Math.PI * 2); skC2.fill(); } } // 빛나는 균열 행성: 거의 검은 현무암 바탕 + 어두운 얼룩
    else if (skKind2 === 'bio') { for (let skY2 = 0; skY2 < skH2; skY2 += 2) { for (let skX2 = 0; skX2 < skW2; skX2 += 16) { skC2.fillStyle = `hsl(${skHue2 + Math.sin(skY2 * 0.04 + Math.sin(skX2 * 0.012) * 2) * 30}, 55%, ${14 + 12 * Math.sin(skY2 * 0.09 + skX2 * 0.006)}%)`; skC2.fillRect(skX2, skY2, 16, 2); } } } // 생물 발광 행성: 물결치는 어두운 청록 띠
    else if (skKind2 === 'vortex') { for (let skY2 = 0; skY2 < skH2; skY2 += 2) { for (let skX2 = 0; skX2 < skW2; skX2 += 16) { skC2.fillStyle = `hsl(${skHue2 + Math.sin(skY2 * 0.03 + Math.sin(skX2 * 0.008 + skY2 * 0.01) * 3) * 45}, 85%, ${38 + 14 * Math.sin(skY2 * 0.11)}%)`; skC2.fillRect(skX2, skY2, 16, 2); } } skC2.strokeStyle = 'rgba(255,255,255,0.35)'; skC2.lineWidth = 3; for (let skI2 = 1; skI2 < 9; skI2++) { skC2.beginPath(); skC2.ellipse(skW2 * 0.62, skH2 * 0.55, skI2 * 14, skI2 * 7, skI2 * 0.4, 0, Math.PI * 1.6); skC2.stroke(); } } // [변수] skI2: 고리 순번 / 네온 소용돌이 행성: 색이 크게 바뀌며 꼬이는 띠 + 큰 소용돌이 눈
    else { skC2.fillStyle = `hsl(${skHue2}, 35%, 82%)`; skC2.fillRect(0, 0, skW2, skH2); for (let skI2 = 0; skI2 < 140; skI2++) { skC2.fillStyle = `hsla(${skHue2 + 20}, 30%, ${55 + Math.random() * 25}%, 0.5)`; skC2.beginPath(); skC2.arc(Math.random() * skW2, Math.random() * skH2, 10 + Math.random() * 60, 0, Math.PI * 2); skC2.fill(); } skC2.strokeStyle = `hsla(${skHue2 + 180}, 40%, 18%, 0.75)`; for (let skI2 = 0; skI2 < 70; skI2++) { skC2.lineWidth = 1 + Math.random() * 2.5; skC2.beginPath(); let skPx2 = Math.random() * skW2; let skPy2 = Math.random() * skH2; skC2.moveTo(skPx2, skPy2); for (let skJ2 = 0; skJ2 < 12; skJ2++) { skPx2 += (Math.random() - 0.5) * 60; skPy2 += (Math.random() - 0.5) * 30; skC2.lineTo(skPx2, skPy2); } skC2.stroke(); } } // [변수] skPx2·skPy2: 금 끝 위치, skJ2: 마디 순번 / 얼음 행성: 옅은 얼음 바탕 + 어두운 금
  }); // 색 그림 끝
  const skGlow2 = makeCanvasTexture2(1024, 512, (skG2, skW2, skH2) => { // [변수] skGlow2: 스스로 빛나는 부분 그림(검은 곳은 빛 없음) / [변수] skG2: 붓
    skG2.fillStyle = '#000'; skG2.fillRect(0, 0, skW2, skH2); // 기본은 빛 없음
    skG2.shadowBlur = 10; // 빛 번짐
    if (skKind2 === 'crystal') { skG2.strokeStyle = `hsl(${skHue2 + 180}, 100%, 70%)`; skG2.shadowColor = skG2.strokeStyle; skG2.lineWidth = 1.5; for (let skI2 = 0; skI2 < 120; skI2++) { const skX2 = Math.random() * skW2; const skY2 = Math.random() * skH2; skG2.beginPath(); skG2.moveTo(skX2, skY2); skG2.lineTo(skX2 + (Math.random() - 0.5) * 120, skY2 + (Math.random() - 0.5) * 60); skG2.stroke(); } } // 수정 결정: 결정 모서리를 따라 반대색 빛줄기
    else if (skKind2 === 'lava') { skG2.strokeStyle = `hsl(${(skHue2 % 60) + 10}, 100%, 55%)`; skG2.shadowColor = skG2.strokeStyle; for (let skI2 = 0; skI2 < 60; skI2++) { skG2.lineWidth = 1.5 + Math.random() * 4; skG2.beginPath(); let skPx2 = Math.random() * skW2; let skPy2 = Math.random() * skH2; skG2.moveTo(skPx2, skPy2); for (let skJ2 = 0; skJ2 < 18; skJ2++) { skPx2 += (Math.random() - 0.5) * 50; skPy2 += (Math.random() - 0.5) * 30; skG2.lineTo(skPx2, skPy2); } skG2.stroke(); } } // 빛나는 균열: 표면을 가로지르는 주황·노랑 용암 금
    else if (skKind2 === 'bio') { for (let skI2 = 0; skI2 < 900; skI2++) { skG2.fillStyle = `hsl(${skHue2 + 120 + Math.random() * 40}, 100%, ${55 + Math.random() * 25}%)`; skG2.shadowColor = skG2.fillStyle; skG2.beginPath(); skG2.arc(Math.random() * skW2, Math.random() * skH2, 0.8 + Math.random() * 3, 0, Math.PI * 2); skG2.fill(); } } // 생물 발광: 표면 곳곳에 반짝이는 빛 점
    else if (skKind2 === 'vortex') { skG2.strokeStyle = `hsla(${skHue2 + 60}, 100%, 70%, 0.6)`; skG2.shadowColor = skG2.strokeStyle; skG2.lineWidth = 2; for (let skI2 = 1; skI2 < 7; skI2++) { skG2.beginPath(); skG2.ellipse(skW2 * 0.62, skH2 * 0.55, skI2 * 14, skI2 * 7, skI2 * 0.4, 0, Math.PI * 1.6); skG2.stroke(); } } // 네온 소용돌이: 소용돌이 눈이 빛남
    else { for (let skI2 = 0; skI2 < 26; skI2++) { const skX2 = Math.random() * skW2; const skY2 = skH2 * (0.2 + Math.random() * 0.6); for (let skJ2 = 0; skJ2 < 30; skJ2++) { skG2.fillStyle = `hsl(${30 + Math.random() * 20}, 100%, ${60 + Math.random() * 20}%)`; skG2.shadowColor = skG2.fillStyle; skG2.fillRect(skX2 + (Math.random() - 0.5) * 40, skY2 + (Math.random() - 0.5) * 20, 1.5, 1.5); } } } // 얼음 행성: 얼음 아래 문명의 불빛처럼 무리 지은 주황 빛 점
  }); // 빛 그림 끝
  return { map: skCol2, glow: skGlow2 }; // 두 그림 돌려주기
} // alienSkin2 끝

function warpGeo2(wgGeo2, wgAmp2, wgFreq2) { // [함수] warpGeo2: 공 모양을 울퉁불퉁하게 일그러뜨리기(같은 방향은 같은 양만큼 → 틈이 안 생김) / [변수] wgGeo2: 모양, wgAmp2: 일그러짐 세기, wgFreq2: 굴곡 촘촘함
  const wgPos2 = wgGeo2.attributes.position; // [변수] wgPos2: 꼭짓점 목록
  const wgV2 = new THREE.Vector3(); // [변수] wgV2: 꼭짓점 하나 계산용
  const wgP2 = [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28]; // [변수] wgP2: 굴곡 무늬 시작점 3개(행성마다 다른 모양)
  for (let wgI2 = 0; wgI2 < wgPos2.count; wgI2++) { // [변수] wgI2: 꼭짓점 순번
    wgV2.fromBufferAttribute(wgPos2, wgI2); // 꼭짓점 위치
    const wgLen2 = wgV2.length(); // [변수] wgLen2: 중심에서 거리
    wgV2.normalize(); // 방향만
    const wgK2 = 1 + wgAmp2 * (Math.sin(wgV2.x * wgFreq2 + wgP2[0]) * Math.sin(wgV2.y * wgFreq2 * 1.3 + wgP2[1]) + 0.5 * Math.sin(wgV2.z * wgFreq2 * 2.1 + wgP2[2]) + 0.25 * Math.sin((wgV2.x + wgV2.z) * wgFreq2 * 3.7 + wgP2[0])); // [변수] wgK2: 이 방향의 튀어나옴 배율
    wgV2.multiplyScalar(wgLen2 * wgK2); // 튀어나옴 적용
    wgPos2.setXYZ(wgI2, wgV2.x, wgV2.y, wgV2.z); // 저장
  } // 꼭짓점 끝
  wgGeo2.computeVertexNormals(); // 빛 반사 방향 다시 계산
  return wgGeo2; // 결과
} // warpGeo2 끝

const warpScene2 = new THREE.Scene(); // [변수] warpScene2: 새 우주 장면(원래 태양계와 따로)
const nuPlanets2 = []; // [변수] nuPlanets2: 새 우주 행성 목록 { mesh, radius, name, comp }
let nuBuilt2 = false; // [변수] nuBuilt2: 새 우주를 만들었는지
let nuSky2 = null; // [변수] nuSky2: 새 우주 성운 배경 구
let nuStars2 = null; // [변수] nuStars2: 새 우주 별 무리
let tourPath2 = null; // [변수] tourPath2: 카메라가 지나가는 길(곡선)
let tourLook2 = null; // [변수] tourLook2: 카메라가 바라보는 곳(곡선)
const whiteHole2 = new THREE.Group(); // [변수] whiteHole2: 화이트홀(빠져나온 곳)

function buildNewUniverse2() { // [함수] buildNewUniverse2: 새 우주 만들기(배경·별·화이트홀·무작위 행성 5개·둘러볼 길) — 한 번만
  if (nuBuilt2) return; // 이미 만들었으면 끝
  nuBuilt2 = true; // 만듦
  const nc2 = document.createElement('canvas'); // [변수] nc2: 새 성운 캔버스
  nc2.width = 2048; nc2.height = 1024; // 크기
  const nx3 = nc2.getContext('2d'); // [변수] nx3: 붓
  nx3.fillStyle = '#05000a'; nx3.fillRect(0, 0, 2048, 1024); // 아주 어두운 보라 바탕
  const nuCols2 = ['rgba(255,70,150,', 'rgba(255,190,60,', 'rgba(40,255,190,', 'rgba(150,80,255,']; // [변수] nuCols2: 새 우주 성운 색(분홍·금색·청록·보라 — 원래 우주와 다르게)
  for (let nj2 = 0; nj2 < 22; nj2++) { // [변수] nj2: 성운 구름 순번
    const ncx2 = 2048 * (0.1 + Math.random() * 0.8); // [변수] ncx2: 구름 중심 x
    const ncy2 = 1024 * (0.2 + Math.random() * 0.6); // [변수] ncy2: 구름 중심 y
    const nr2 = 120 + Math.random() * 320; // [변수] nr2: 구름 크기
    const ncol2 = nuCols2[nj2 % nuCols2.length]; // [변수] ncol2: 구름 색
    const ng2 = nx3.createRadialGradient(ncx2, ncy2, 0, ncx2, ncy2, nr2); // [변수] ng2: 원형 그라데이션
    ng2.addColorStop(0, ncol2 + '0.45)'); ng2.addColorStop(1, ncol2 + '0)'); // 가운데 진하게, 바깥 투명
    nx3.fillStyle = ng2; nx3.fillRect(ncx2 - nr2, ncy2 - nr2, nr2 * 2, nr2 * 2); // 칠하기
  } // 성운 끝
  const nTex2 = new THREE.CanvasTexture(nc2); // [변수] nTex2: 성운 그림
  nTex2.colorSpace = THREE.SRGBColorSpace; // 색 공간
  nuSky2 = new THREE.Mesh(new THREE.SphereGeometry(4000, 96, 64), new THREE.MeshBasicMaterial({ map: nTex2, side: THREE.BackSide, depthWrite: false, depthTest: false })); // 배경 구(깊이 검사를 끄고 잘게 나눠서, 비스듬히 내려다볼 때 배경 일부가 직선으로 잘려 사라지던 문제 해결)
  nuSky2.renderOrder = -2; // 가장 먼저 그림
  warpScene2.add(nuSky2); // 추가
  const nsCount2 = 9000; // [변수] nsCount2: 별 개수
  const nsPos2 = new Float32Array(nsCount2 * 3); // [변수] nsPos2: 별 좌표
  const nsCol2 = new Float32Array(nsCount2 * 3); // [변수] nsCol2: 별 색
  const nsPal2 = [new THREE.Color(0xffd6f0), new THREE.Color(0xb8fff0), new THREE.Color(0xfff0b0), new THREE.Color(0xffffff)]; // [변수] nsPal2: 분홍·청록·금색·흰색 별
  for (let nk2 = 0; nk2 < nsCount2; nk2++) { // [변수] nk2: 별 순번
    bhTmp2.randomDirection().multiplyScalar(1500 + Math.random() * 2000).toArray(nsPos2, nk2 * 3); // 무작위 방향
    const nsp2 = nsPal2[Math.floor(Math.random() * nsPal2.length)]; // [변수] nsp2: 별 색
    const nsb2 = 0.4 + Math.random() * 0.6; // [변수] nsb2: 별 밝기
    nsCol2[nk2 * 3] = nsp2.r * nsb2; nsCol2[nk2 * 3 + 1] = nsp2.g * nsb2; nsCol2[nk2 * 3 + 2] = nsp2.b * nsb2; // 색 저장
  } // 별 끝
  const nsGeo2 = new THREE.BufferGeometry(); // [변수] nsGeo2: 별 형태 정보
  nsGeo2.setAttribute('position', new THREE.BufferAttribute(nsPos2, 3)); // 좌표
  nsGeo2.setAttribute('color', new THREE.BufferAttribute(nsCol2, 3)); // 색
  nuStars2 = new THREE.Points(nsGeo2, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, depthWrite: false })); // 별 무리
  nuStars2.renderOrder = -1; // 성운 다음
  warpScene2.add(nuStars2); // 추가
  warpScene2.add(new THREE.AmbientLight(0x403050, 0.6)); // 은은한 전체 조명
  const nuSun2 = new THREE.DirectionalLight(0xf4f8ff, 2.4); // [변수] nuSun2: 화이트홀 쪽에서 오는 빛
  nuSun2.position.set(0.3, 0.5, 1); // 화이트홀(뒤쪽) 방향
  warpScene2.add(nuSun2); // 추가
  if (typeof skyNewFaces2 !== 'undefined') { // 실사풍 새 우주 배경 그림이 있으면
    const nuCube2 = new THREE.CubeTextureLoader().load(skyNewFaces2); // [변수] nuCube2: 새 우주 배경(정육면체 6면)
    nuCube2.colorSpace = THREE.SRGBColorSpace; // 색 공간
    warpScene2.background = nuCube2; // 장면 배경으로
    nuSky2.visible = false; // 예전 캔버스 성운은 숨김
    nuStars2.visible = false; // 예전 별 무리도 숨김(배경 그림에 별 포함)
  } // 배경 끝
  const nuRim2 = new THREE.DirectionalLight(0xff6fb0, 0.9); // [변수] nuRim2: 반대쪽 분홍빛(낯선 느낌)
  nuRim2.position.set(-0.6, -0.3, -1); // 반대 방향
  warpScene2.add(nuRim2); // 추가
  const whCore2 = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); // [변수] whCore2: 화이트홀 하얀 구
  whiteHole2.add(whCore2); // 추가
  const whGlow2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(200,235,255,0.6)'], [0.5, 'rgba(120,180,255,0.15)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); // [변수] whGlow2: 화이트홀 빛 번짐
  whGlow2.scale.setScalar(2600); // 크기
  whiteHole2.add(whGlow2); // 추가
  const whDisk2 = new THREE.Mesh(new THREE.RingGeometry(110, 520, 128, 1), new THREE.MeshBasicMaterial({ map: diskTex2(0.2, 'rgba(255,255,255,1)', 'rgba(140,200,255,0.6)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); // [변수] whDisk2: 화이트홀 둘레 푸른 원반
  whDisk2.rotation.x = Math.PI / 2 - 0.3; // 기울임
  whiteHole2.add(whDisk2); // 추가
  warpScene2.add(whiteHole2); // 장면에 추가(가운데 0,0,0)
  const nuSizes2 = [220, 420, 160, 650, 300]; // [변수] nuSizes2: 행성 반지름(m)
  nuSizes2.forEach((nsz2, np2) => { // [변수] nsz2: 반지름, np2: 행성 순번
    const nHue2 = Math.floor(Math.random() * 360); // [변수] nHue2: 기본 색상(무작위)
    const nKinds2 = ['crystal', 'lava', 'bio', 'vortex', 'ice']; // [변수] nKinds2: 행성 순번별 표면 종류(수정 결정 · 빛나는 균열 · 생물 발광 고리 · 네온 소용돌이 · 얼음 쌍둥이)
    const nKind2 = nKinds2[np2]; // [변수] nKind2: 이번 행성 표면 종류
    const nSkin2 = alienSkin2(nKind2, nHue2); // [변수] nSkin2: 이번 행성 표면 그림(색 + 스스로 빛나는 부분)
    let nGeo2; // [변수] nGeo2: 행성 모양(공 모양이 아님)
    if (nKind2 === 'crystal' || nKind2 === 'lava') nGeo2 = new THREE.SphereGeometry(nsz2, 128, 96); // 수정 결정 행성·빛나는 균열 행성: 동그란 공 모양(색·표면 그림은 그대로)
    else if (nKind2 === 'bio') nGeo2 = new THREE.TorusGeometry(nsz2 * 0.72, nsz2 * 0.34, 64, 160); // 생물 발광 행성: 가운데가 뚫린 도넛 모양
    else if (nKind2 === 'vortex') nGeo2 = warpGeo2(new THREE.SphereGeometry(nsz2, 128, 96), 0.05, 2); // 네온 소용돌이 행성: 납작하게 눌린 거대 행성(아래에서 크기 조절)
    else { // 얼음 쌍둥이 행성: 두 덩어리가 붙은 땅콩 모양
      nGeo2 = new THREE.SphereGeometry(nsz2, 128, 96); // 공에서 시작
      const ngPos2 = nGeo2.attributes.position; // [변수] ngPos2: 꼭짓점 목록
      for (let ngI2 = 0; ngI2 < ngPos2.count; ngI2++) { const ngX2 = ngPos2.getX(ngI2) / nsz2; const ngW2 = 0.62 + 0.4 * Math.abs(ngX2); ngPos2.setXYZ(ngI2, ngPos2.getX(ngI2) * 1.6, ngPos2.getY(ngI2) * ngW2, ngPos2.getZ(ngI2) * ngW2); } // [변수] ngX2: 가로 위치 비율(-1~1), ngW2: 그 위치의 굵기(가운데가 잘록) / 가로로 늘리고 허리를 잘록하게
      nGeo2 = warpGeo2(nGeo2, 0.06, 4); // 살짝 울퉁불퉁하게
    } // 모양 끝
    const nMat2 = new THREE.MeshStandardMaterial({ map: nSkin2.map, roughness: nKind2 === 'crystal' ? 0.25 : nKind2 === 'ice' ? 0.45 : 0.85, metalness: nKind2 === 'crystal' ? 0.6 : 0, flatShading: nKind2 === 'crystal', emissive: 0xffffff, emissiveMap: nSkin2.glow, emissiveIntensity: 1.3 }); // [변수] nMat2: 행성 재질(어두운 쪽에서도 균열·빛 점·결정 모서리가 스스로 빛남)
    const nMesh2 = new THREE.Mesh(nGeo2, nMat2); // [변수] nMesh2: 행성
    if (nKind2 === 'vortex') nMesh2.scale.set(1.25, 0.7, 1.05); // 소용돌이 행성은 납작하게 눌림
    nMesh2.position.set((np2 % 2 ? -1 : 1) * (700 + Math.random() * 500), (Math.random() - 0.5) * 600, -(np2 + 1) * 2300); // 앞쪽으로 줄지어, 좌우 번갈아
    nMesh2.rotation.set((Math.random() - 0.5) * 0.9, Math.random() * 6.28, (Math.random() - 0.5) * 0.9); // 제멋대로 기울어진 방향(돌지는 않음)
    warpScene2.add(nMesh2); // 추가
    if (nKind2 === 'vortex') { // 대기가 있는 행성만 가장자리 빛(공과 비슷한 소용돌이 행성만 — 울퉁불퉁한 행성은 대기층이 유리 거품처럼 보여서 뺌)
      const nAtmo2 = new THREE.Mesh(new THREE.SphereGeometry(nsz2 * 1.12, 96, 64), makeAtmo2(new THREE.Color().setHSL(((nHue2 + 20) % 360) / 360, 0.85, 0.6), 1.1)); // [변수] nAtmo2: 가장자리가 빛나는 대기층
      nAtmo2.material.uniforms.sunDir.value = nuSun2.position.clone().normalize(); // 대기 밝은 쪽을 새 우주 빛 방향에 맞춤
      nMesh2.add(nAtmo2); // 행성에 붙임(크기 조절도 함께 따라감)
    } // 대기 끝
    if (np2 === 3) { // 소용돌이 행성에 네온 고리
      const nRing2 = new THREE.Mesh(new THREE.RingGeometry(nsz2 * 1.4, nsz2 * 2.5, 256, 1), new THREE.MeshBasicMaterial({ map: diskTex2(0.5, `hsla(${nHue2 + 150},100%,75%,0.95)`, `hsla(${nHue2 + 220},90%,55%,0.55)`), transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); // [변수] nRing2: 스스로 빛나는 네온 고리(토성 고리 그림 대신)
      nRing2.rotation.x = Math.PI / 2 - 0.5; // 기울임
      nMesh2.add(nRing2); // 행성에 붙임
    } // 고리 끝
    if (np2 === 1) { // 두 번째 행성에 결정 위성
      const nMoonGeo2 = warpGeo2(new THREE.IcosahedronGeometry(60, 3), 0.35, 4); // [변수] nMoonGeo2: 울퉁불퉁 일그러진 위성 모양
      const nMoonSkin2 = alienSkin2('crystal', nHue2 + 150); // [변수] nMoonSkin2: 위성 표면 그림(결정)
      const nMoon2 = new THREE.Mesh(nMoonGeo2, new THREE.MeshStandardMaterial({ map: nMoonSkin2.map, roughness: 0.4, metalness: 0.5, flatShading: true, emissive: 0xffffff, emissiveMap: nMoonSkin2.glow, emissiveIntensity: 1.2 })); // [변수] nMoon2: 작은 위성
      nMoon2.position.set(nsz2 * 2.2, nsz2 * 0.4, 0); // 행성 옆
      nMesh2.add(nMoon2); // 행성에 붙임
    } // 위성 끝
    nuPlanets2.push({ mesh: nMesh2, radius: nsz2, name: randomPlanetName2(), comp: randomComposition2() }); // 목록에 추가(이름·성분 무작위)
  }); // 행성 끝
  const pathPts2 = [new THREE.Vector3(0, 30, -160), new THREE.Vector3(0, 80, -900)]; // [변수] pathPts2: 카메라가 지나갈 점(화이트홀에서 빠져나옴)
  const lookPts2 = [nuPlanets2[0].mesh.position.clone().multiplyScalar(0.6), nuPlanets2[0].mesh.position.clone()]; // [변수] lookPts2: 카메라가 바라볼 점(처음엔 첫 행성 쪽을 오래 바라봄)
  nuPlanets2.forEach((tp4, ti2) => { // [변수] tp4: 행성 하나, ti2: 순번
    const passSide2 = Math.sign(tp4.mesh.position.x) || 1; // [변수] passSide2: 행성이 놓인 쪽(+ 오른쪽, - 왼쪽)
    pathPts2.push(tp4.mesh.position.clone().add(new THREE.Vector3(-passSide2 * (tp4.radius * 1.9 + 250), tp4.radius * 0.35, tp4.radius * 0.8))); // 행성 안쪽 옆을 스쳐 지나감
    lookPts2.push(tp4.mesh.position.clone()); // 그 행성을 바라봄
    if (ti2 < nuPlanets2.length - 1) lookPts2[lookPts2.length - 1].lerp(nuPlanets2[ti2 + 1].mesh.position, 0.25); // 다음 행성 쪽으로 살짝 미리 고개를 돌림
  }); // 길 끝
  const nuCenter2 = new THREE.Vector3(); // [변수] nuCenter2: 새 우주 전체 가운데
  nuPlanets2.forEach((cp2) => nuCenter2.add(cp2.mesh.position)); // [변수] cp2: 행성 하나 / 합
  nuCenter2.divideScalar(nuPlanets2.length).lerp(whiteHole2.position, 0.2); // 평균(화이트홀 쪽으로 조금)
  pathPts2.push(nuCenter2.clone().add(new THREE.Vector3(3600, 2200, 4200))); // 마지막: 비스듬히 위로 빠져서 전체를 바라봄
  lookPts2.push(nuCenter2.clone()); // 전체 가운데를 바라봄
  tourPath2 = new THREE.CatmullRomCurve3(pathPts2); // 지나갈 길
  tourLook2 = new THREE.CatmullRomCurve3(lookPts2); // 바라볼 곳
} // buildNewUniverse2 끝

// ================= 5. 컷씬 =================
function setWarpCap2(main4, sub4) { // [함수] setWarpCap2: 컷씬 자막 바꾸기(같으면 그대로) / [변수] main4: 큰 줄, sub4: 작은 줄(없으면 자막 숨김)
  const ck2 = `${main4}|${sub4}`; // [변수] ck2: 자막 구분값
  if (ck2 === warpCapKey2) return; // 같으면 끝
  warpCapKey2 = ck2; // 기록
  if (!main4) { warpCap2.classList.remove('on2'); return; } // 비우면 서서히 숨김
  warpCapMain2.textContent = main4; // 큰 줄
  warpCapSub2.textContent = sub4; // 작은 줄
  warpCap2.classList.add('on2'); // 서서히 보이기(hud.css)
} // setWarpCap2 끝

function startWarp2() { // [함수] startWarp2: 컷씬 시작(블랙홀에 들어감) — 이때부터 조작 없음
  warpPhase2 = 'suck'; // 빨려 들어감
  warpTime2 = 0; // 시간 초기화
  warpRoll2 = 0; // 회전 초기화
  resetCombat2(); // 혹시 남은 전투 정리 (combat.js)
  velocity2.set(0, 0, 0); // 우주선 정지
  warpFrom2.copy(camera2.position); // 시작 위치
  warpFromQ2.copy(camera2.quaternion); // 시작 방향
  warpUp2.set(0, 1, 0).applyQuaternion(warpFromQ2); // 시작할 때 화면 위쪽 방향 기억
  spiralOff2.copy(camera2.position).sub(bhGroup2.position); // 블랙홀 중심 → 카메라(나선의 시작)
  jetList2.forEach((jh2) => { jh2.visible = false; }); // [변수] jh2: 제트 판 하나 / 가까이서는 화면이 하얗게 타므로 숨김
  bhGlow2.material.opacity = 0.25; // 주황 번짐도 약하게
  bhCore2.visible = false; // 빨려 들어갈 때 화면을 덮던 검은 구(원)는 숨김
  bhTmp2.copy(camera2.position); bhTilt2.worldToLocal(bhTmp2); // 카메라 위치를 원반 기준 좌표로
  streamA02 = Math.atan2(bhTmp2.y, bhTmp2.x); // 빛줄기가 우주선 쪽에서 시작되게
  document.body.classList.add('warp2'); // 다른 화면 모두 숨기고 위아래 검은 띠(hud.css)
} // startWarp2 끝

function updateWarp2(wStep2) { // [함수] updateWarp2: 컷씬 진행(매 프레임, main.js가 다른 갱신 대신 부름) / [변수] wStep2: 프레임 시간
  warpTime2 += wStep2; // 시간
  if (warpPhase2 === 'suck') { // 1) 빨려 들어감: 돌지 않고 블랙홀 중심으로 곧장 들어가며 중앙이 점점 확대되어 화면을 꽉 채우고, 화면이 점점 세게 떨리며 밝아져 하얗게 됨
    const t5 = warpTime2; // [변수] t5: 이 단계 경과 시간(초)
    const diveK2 = Math.min(1, t5 / suckSec2); // [변수] diveK2: 블랙홀 안으로 들어가는 진행 비율(0~1, 컷씬 7초 동안)
    const diveE2 = Math.pow(diveK2, 2.2); // [변수] diveE2: 처음엔 천천히, 끝으로 갈수록 빠르게 빨려 들어가는 진행
    bhTilt2.getWorldQuaternion(warpLookQ2); // 원반 기울기
    diskNorm2.set(0, 0, 1).applyQuaternion(warpLookQ2); // 원반 축
    const srad3 = spiralOff2.length() * (1 - 0.985 * diveE2); // [변수] srad3: 블랙홀 중심까지 거리(끝에는 거의 0 — 블랙홀 한가운데로 들어감)
    camera2.position.copy(spiralOff2).setLength(srad3).add(bhGroup2.position); // 돌지 않고 블랙홀 중심을 향해 곧장 빨려 들어감
    const quakeK2 = Math.min(1, t5 / suckSec2); // [변수] quakeK2: 떨림 세기(0 → 1, 끝으로 갈수록 세게 덜덜 떨림)
    camera2.position.add(bhTmp2.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.6 + quakeK2 * 3)); // 카메라 위치 덜덜 떨림(점점 세짐)
    warpLookM2.lookAt(camera2.position, bhGroup2.position, warpUp2); // 블랙홀을 바라봄(시작할 때의 위쪽을 그대로 유지 → 화면이 갑자기 돌아가지 않음)
    warpLookQ2.setFromRotationMatrix(warpLookM2); // 방향
    camera2.quaternion.copy(warpFromQ2).slerp(warpLookQ2, Math.min(1, t5 / 1.2)); // 블랙홀로 부드럽게 고개를 돌림(빙글 돌기 없음)
    camera2.fov = 75 - 45 * diveE2; // 시야가 좁아짐(75도 → 30도) — 블랙홀 중앙이 점점 확대되어 화면을 꽉 채움
    camera2.updateProjectionMatrix(); // 반영
    streamPts2.visible = t5 < 4.8; // 나선 빛줄기(우주선이 찢겨 들어가는 모습)
    updateStream2(wStep2, diveK2); // 빛줄기 움직임
    const brightK2 = THREE.MathUtils.clamp((t5 - 4.6) / (suckSec2 - 4.6), 0, 1); // [변수] brightK2: 화면이 밝아지는 정도(4.6초부터 끝까지 0 → 1 — 그 전까지는 블랙홀 중앙으로 확대되며 들어가는 모습이 잘 보이게)
    warpView2.style.filter = brightK2 > 0 ? `brightness(${1 + brightK2 * 3})` : ''; // 3D 화면이 점점 밝아짐(늘어나기·비틀기 없음)
    const quakePx2 = 2 + quakeK2 * 16; // [변수] quakePx2: 화면 떨림 폭(픽셀, 2 → 18로 점점 커짐)
    warpView2.style.transform = `translate(${((Math.random() - 0.5) * 2 * quakePx2).toFixed(1)}px, ${((Math.random() - 0.5) * 2 * quakePx2).toFixed(1)}px) scale(${(1.05 + 0.6 * diveE2).toFixed(3)})`; // 화면 전체가 덜덜 떨림(위아래·좌우로만, 회전 없음) + 화면 가운데를 점점 확대(1.05배 → 1.65배)해 블랙홀 중앙으로 파고드는 느낌
    warpFx2.style.background = '#fff'; // 하얀 막(검은 암흑 대신)
    warpFx2.style.opacity = String(brightK2 * brightK2); // 하얀 막이 점점 진해져 끝에서 완전히 하얘짐 → 이어지는 화이트홀 섬광으로 자연스럽게 넘어감(푸른 입자 없음)
    updateBackground2(wStep2); // 별·성운이 카메라를 따라감 (scene.js)
    if (warpTime2 >= suckSec2) { // 다 빨려 들어감
      buildNewUniverse2(); // 새 우주 만들기(화면이 덮여 있는 동안)
      camera2.fov = 75; camera2.updateProjectionMatrix(); // 시야 원래대로
      warpView2.style.transform = ''; warpView2.style.filter = ''; // 화면 늘이기 해제
      streamPts2.visible = false; // 빛줄기 숨김
      shardCv2.style.display = 'none'; // 푸른 입자 숨김
      warpPhase2 = 'flash'; warpTime2 = 0; // 섬광 단계로
    } // 다음 단계 끝
    return; // 끝
  } // 빨려 들어감 끝
  if (warpPhase2 === 'flash') { // 2) 화이트홀 섬광: 검정 → 하얀 섬광 → 서서히 걷히며 새 우주
    warpFx2.style.background = '#fff'; // 하얀 막
    warpFx2.style.opacity = String(warpTime2 < 0.9 ? 1 : Math.max(0, 1 - (warpTime2 - 0.9) / (flashSec2 - 0.9))); // 잠깐 하얗다가 걷힘
    tourCamera2(0); // 카메라를 길 시작점에
    if (warpTime2 >= flashSec2) { warpPhase2 = 'tour'; warpTime2 = 0; warpFx2.style.opacity = '0'; } // 둘러보기로
    return; // 끝
  } // 섬광 끝
  if (warpPhase2 === 'tour') { // 3) 새 우주 둘러보기
    const tu2 = Math.min(1, warpTime2 / tourSec2); // [변수] tu2: 진행 비율
    tourCamera2(tu2 * tu2 * (3 - 2 * tu2)); // 부드럽게 출발·도착
    if (warpTime2 < 3.5) setWarpCap2('UNKNOWN UNIVERSE', '화이트홀 통과 · 좌표 불명 — 미지의 우주'); // 처음 3.5초
    else { // 그 뒤에는 가장 가까운 행성 이름·성분
      let capP2 = null; // [변수] capP2: 자막에 띄울 행성(카메라가 지금 바라보고 있는 행성)
      let capBest2 = Infinity; // [변수] capBest2: 바라보는 곳과 가장 가까운 행성까지의 거리
      const lookNow2 = tourLook2.getPointAt(tu2 * tu2 * (3 - 2 * tu2)); // [변수] lookNow2: 카메라가 지금 바라보는 곳
      nuPlanets2.forEach((cq2) => { const lookGap2 = lookNow2.distanceTo(cq2.mesh.position) - cq2.radius; if (lookGap2 < 900 && lookGap2 < capBest2) { capBest2 = lookGap2; capP2 = cq2; } }); // [변수] cq2: 행성 하나, lookGap2: 바라보는 곳과 그 행성 표면 사이 거리 / 바라보는 행성 찾기
      warpCap2.classList.toggle('capCenter2', tu2 > 0.75); // 마지막 자막만 화면 가운데에 크게
      if (tu2 > 0.75) setWarpCap2('ORBIT CLEANER', '새로운 우주의 궤도는 아직 깨끗하다'); // 마지막: 위로 빠지며 전체 모습
      else if (capP2) setWarpCap2(`미확인 행성 · ${capP2.name.code}`, ''); // 행성 코드만 표시(성분 줄은 뺌, 한글 이름도 뺌)
      else setWarpCap2('', ''); // 행성 사이에서는 자막 숨김
    } // 자막 끝
    if (warpTime2 >= tourSec2 + capHoldSec2) { warpPhase2 = 'fade'; warpTime2 = 0; } // 마지막 자막을 3초 더 보여 준 뒤 어두워지기로
    return; // 끝
  } // 둘러보기 끝
  if (warpPhase2 === 'fade') { // 4) 서서히 어두워짐 → 감사 화면
    tourCamera2(1); // 마지막 자리
    warpFx2.style.background = '#000'; // 검은 막
    warpFx2.style.opacity = String(Math.min(1, warpTime2 / fadeSec2)); // 서서히 어두워짐
    if (warpTime2 >= fadeSec2) { // 다 어두워짐
      warpPhase2 = 'done'; // 끝
      setWarpCap2('', ''); // 자막 숨김
      document.body.classList.remove('warp2'); // 컷씬 표시 해제
      showEnding2(); // 감사 화면 (space_info.js)
    } // 끝 확인 끝
  } // 어두워짐 끝
} // updateWarp2 끝

function tourCamera2(tv2) { // [함수] tourCamera2: 둘러보기 카메라 위치·방향 정하기 + 새 우주 움직임 / [변수] tv2: 길 진행 비율(0~1)
  camera2.position.copy(tourPath2.getPointAt(tv2)); // 길 위의 위치
  camera2.up.set(0, 1, 0); // 위쪽 방향
  camera2.lookAt(tourLook2.getPointAt(tv2)); // 바라볼 곳
  nuSky2.position.copy(camera2.position); // 성운 배경이 카메라를 따라옴
  nuStars2.position.copy(camera2.position); // 별도 따라옴
  whiteHole2.children[2].rotation.z += 0.004; // 화이트홀 원반 회전
} // tourCamera2 끝

function resetWarp2() { // [함수] resetWarp2: 처음부터 다시 시작할 때 블랙홀 없애기
  blackHoleOn2 = false; // 없음
  bhGroup2.visible = false; // 숨김
  warpPhase2 = ''; // 컷씬 없음
  warpFx2.style.opacity = '0'; // 막 걷기
  setWarpCap2('', ''); // 자막 숨김
  document.body.classList.remove('warp2'); // 컷씬 표시 해제
  warpView2.style.transform = ''; warpView2.style.filter = ''; // 화면 늘이기 해제
  streamPts2.visible = false; // 빛줄기 숨김
  shardCv2.style.display = 'none'; // 푸른 입자 숨김
  jetList2.forEach((jv2) => { jv2.visible = true; }); // [변수] jv2: 제트 판 하나 / 다시 보이게
  bhGlow2.material.opacity = 1; // 주황 번짐 원래대로
  bhCore2.visible = true; // 검은 구 다시 보이게(다음 판에서 멀리서 볼 때는 그대로)
} // resetWarp2 끝
