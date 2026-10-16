// scene.js — 3D 장면 기본 세팅: 렌더러·카메라·조명·성운·별·행성, 창 크기 대응, 배경 움직임

// ================= 1. 기본 세팅 =================
const scene2 = new THREE.Scene(); // [변수] scene2: 모든 3D 물체가 놓이는 무대
const camera2 = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 400000); // [변수] camera2: 조종석 시점 카메라(멀리 있는 태양·행성까지 보이도록 최대 거리 400000)
const renderer2 = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true }); // [변수] renderer2: 씬을 화면에 그리는 렌더러(아주 가까운 것과 아주 먼 행성을 함께 정확히 그리도록 로그 깊이 사용)
renderer2.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 고해상도 화면 대응(최대 2배)
renderer2.setSize(window.innerWidth, window.innerHeight); // 렌더 크기를 창 크기에 맞춤
document.body.prepend(renderer2.domElement); // 캔버스를 HUD들보다 뒤쪽(먼저)에 넣음
renderer2.toneMapping = THREE.ACESFilmicToneMapping; // 영화처럼 밝은 곳은 부드럽게, 어두운 곳은 깊게(실사풍 색 보정)
renderer2.toneMappingExposure = 1.15; // 전체 밝기(노출)
const fxTarget2 = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, { type: THREE.HalfFloatType, samples: 4 }); // [변수] fxTarget2: 후처리용 그림판(밝기 범위가 넓고 계단 현상 줄임)
const composer2 = new FX2.EffectComposer(renderer2, fxTarget2); // [변수] composer2: 화면 후처리 묶음(장면 → 빛 번짐 → 색 보정)
const renderPass2 = new FX2.RenderPass(scene2, camera2); // [변수] renderPass2: 장면을 그리는 단계(그릴 장면·카메라는 renderView2가 바꿈)
composer2.addPass(renderPass2); // 1단계: 장면 그리기
const bloomPass2 = new FX2.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.55, 0.45, 0.82); // [변수] bloomPass2: 빛 번짐(세기 0.55, 퍼짐 0.45, 이보다 밝은 곳만 0.82)
composer2.addPass(bloomPass2); // 2단계: 밝은 곳 번지게
composer2.addPass(new FX2.OutputPass()); // 3단계: 톤 매핑·색 공간 마무리

function renderView2(viewScene2, viewCam2) { // [함수] renderView2: 장면을 후처리(빛 번짐·색 보정)까지 해서 화면에 그리기 / [변수] viewScene2: 그릴 장면, viewCam2: 카메라
  renderPass2.scene = viewScene2; // 그릴 장면
  const surfView2 = viewScene2 !== scene2 && (typeof warpScene2 === 'undefined' || viewScene2 !== warpScene2); // [변수] surfView2: 착륙 화면인지(햇빛 받은 흰 외피가 하얗게 번지지 않게 빛 번짐을 약하게)
  bloomPass2.threshold = surfView2 ? 1.05 : 0.82; // 이보다 밝은 곳만 번짐
  bloomPass2.strength = surfView2 ? 0.35 : 0.55; // 번짐 세기
  renderPass2.camera = viewCam2; // 카메라
  composer2.render(); // 그리기
} // renderView2 끝

// ================= 2. 조명 =================
const sunLight2 = new THREE.DirectionalLight(0xfff2dd, 2.8); // [변수] sunLight2: 살짝 따뜻한 색의 태양광
sunLight2.position.set(-400, 300, 200); // 빛이 들어오는 방향 설정
scene2.add(sunLight2); // 씬에 태양광 추가
const ambientLight2 = new THREE.AmbientLight(0x1a2233, 0.5); // [변수] ambientLight2: 그늘진 쪽을 은은하게 밝히는 전체 조명
scene2.add(ambientLight2); // 씬에 전체 조명 추가

// ================= 3. 성운 배경(캔버스로 직접 그린 그림) =================
const nebulaCanvas2 = document.createElement('canvas'); // [변수] nebulaCanvas2: 성운 그림을 그릴 보이지 않는 캔버스
nebulaCanvas2.width = 2048; // 캔버스 가로 크기
nebulaCanvas2.height = 1024; // 캔버스 세로 크기
const nebulaCtx2 = nebulaCanvas2.getContext('2d'); // [변수] nebulaCtx2: 캔버스에 그림을 그리는 붓
nebulaCtx2.fillStyle = '#000006'; // 바탕색을 거의 검은 남색으로 지정
nebulaCtx2.fillRect(0, 0, 2048, 1024); // 바탕 전체 칠하기
const nebulaColors2 = ['rgba(60,90,200,', 'rgba(140,50,160,', 'rgba(30,140,160,']; // [변수] nebulaColors2: 성운에 쓸 색 목록(투명도는 뒤에서 붙임)
for (let j2 = 0; j2 < 14; j2++) { // [변수] j2: 성운 구름 순번(14개 그림)
  const cx2 = 2048 * (0.15 + Math.random() * 0.7); // [변수] cx2: 구름 중심 x(이음새가 안 보이게 가장자리는 피함)
  const cy2 = 1024 * (0.3 + Math.random() * 0.4); // [변수] cy2: 구름 중심 y(위아래 끝은 피함)
  const r2 = 120 + Math.random() * 260; // [변수] r2: 구름 크기(반지름)
  const color2 = nebulaColors2[j2 % nebulaColors2.length]; // [변수] color2: 이번 구름 색(목록에서 돌아가며 선택)
  const grad2 = nebulaCtx2.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2); // [변수] grad2: 가운데가 진하고 바깥이 흐린 원형 그라데이션
  grad2.addColorStop(0, color2 + '0.35)'); // 중심부 색(투명도 0.35)
  grad2.addColorStop(1, color2 + '0)'); // 바깥쪽은 완전히 투명
  nebulaCtx2.fillStyle = grad2; // 붓 색을 그라데이션으로 설정
  nebulaCtx2.fillRect(cx2 - r2, cy2 - r2, r2 * 2, r2 * 2); // 구름 영역 칠하기
} // 성운 구름 그리기 끝
const nebulaTexture2 = new THREE.CanvasTexture(nebulaCanvas2); // [변수] nebulaTexture2: 캔버스 그림을 3D 재질용 이미지로 변환
nebulaTexture2.colorSpace = THREE.SRGBColorSpace; // 색이 바래지 않도록 색 공간 지정
const nebulaSphere2 = new THREE.Mesh( // [변수] nebulaSphere2: 성운 그림을 안쪽에 붙인 거대한 구(배경막)
  new THREE.SphereGeometry(4000, 48, 32), // 반지름 4000짜리 구
  new THREE.MeshBasicMaterial({ map: nebulaTexture2, side: THREE.BackSide, depthWrite: false }) // 구의 안쪽 면에 그림 표시, 조명 영향 없음
); // 배경 구 생성 끝
nebulaSphere2.renderOrder = -2; // 가장 먼저 그림(배경막이라 행성보다 뒤에 보이게)
scene2.add(nebulaSphere2); // 씬에 성운 배경 추가

// ================= 4. 색깔 있는 별 =================
const starCount2 = 7000; // [변수] starCount2: 만들 별의 개수
const starPositions2 = new Float32Array(starCount2 * 3); // [변수] starPositions2: 별 좌표 배열
const starColors2 = new Float32Array(starCount2 * 3); // [변수] starColors2: 별 색(r, g, b) 배열
const starPalette2 = [new THREE.Color(0xffffff), new THREE.Color(0xaaccff), new THREE.Color(0xffe2b0)]; // [변수] starPalette2: 흰색·푸른색·노란색 별 색 후보
const tempVec2 = new THREE.Vector3(); // [변수] tempVec2: 별 좌표 계산에 잠깐 쓰는 벡터
for (let k2 = 0; k2 < starCount2; k2++) { // [변수] k2: 별 순번
  tempVec2.randomDirection().multiplyScalar(1500 + Math.random() * 2000); // 무작위 방향으로 1500~3500 거리에 위치
  tempVec2.toArray(starPositions2, k2 * 3); // 계산한 좌표를 배열에 저장
  const pick2 = starPalette2[Math.floor(Math.random() * starPalette2.length)]; // [변수] pick2: 이번 별에 쓸 색
  const bright2 = 0.4 + Math.random() * 0.6; // [변수] bright2: 별 밝기(0.4~1.0)
  starColors2[k2 * 3] = pick2.r * bright2; // 빨강 성분 저장
  starColors2[k2 * 3 + 1] = pick2.g * bright2; // 초록 성분 저장
  starColors2[k2 * 3 + 2] = pick2.b * bright2; // 파랑 성분 저장
} // 별 만들기 끝
const starGeometry2 = new THREE.BufferGeometry(); // [변수] starGeometry2: 별 좌표·색을 담는 형태 정보
starGeometry2.setAttribute('position', new THREE.BufferAttribute(starPositions2, 3)); // 좌표 등록
starGeometry2.setAttribute('color', new THREE.BufferAttribute(starColors2, 3)); // 색 등록
const starMaterial2 = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, depthWrite: false }); // [변수] starMaterial2: 별마다 다른 색을 쓰는 점 재질(깊이 기록 안 함 → 별이 행성을 가리지 않음)
const stars2 = new THREE.Points(starGeometry2, starMaterial2); // [변수] stars2: 화면에 보이는 별 무리
stars2.renderOrder = -1; // 성운 다음에 그림(별이 행성을 가리지 않게)
scene2.add(stars2); // 씬에 별 추가

// ================= 4-1. 실사 우주 사진 배경(있으면 성운 그림 대신 사용) =================
// - js/sky_photo_data.js 파일(사진을 글자로 바꿔 넣은 파일)이 있으면 그 파일이 이 함수를 불러 배경을 바꿈
// - 사진은 360° 파노라마(가로:세로 = 2:1) 형식이어야 구 안쪽에 이음새 없이 감김
function applySkyPhoto2(photoUrl2) { // [함수] applySkyPhoto2: 성운 그림 배경을 실사 사진으로 교체 / [변수] photoUrl2: 사진 데이터(data: 주소)
  new THREE.TextureLoader().load(photoUrl2, (photoTex2) => { // [변수] photoTex2: 불러온 사진 질감
    photoTex2.colorSpace = THREE.SRGBColorSpace; // 색 공간 지정(색이 바래지 않게)
    nebulaSphere2.material.map = photoTex2; // 배경 구에 사진 붙이기
    nebulaSphere2.material.color.setScalar(0.85); // 사진을 살짝 어둡게(쓰레기·행성이 더 잘 보이게)
    nebulaSphere2.material.needsUpdate = true; // 재질 다시 적용
    stars2.visible = false; // 사진에 진짜 별이 있으므로 그려 넣은 별은 숨김
  }); // 불러오기 끝
} // applySkyPhoto2 끝

// ================= 4-2. 실사풍 우주 배경(은하수·성운·별을 미리 그린 6장 그림) =================
// - js/sky_cube_data.js 파일이 이 함수를 불러 배경을 바꿈(파일이 없으면 기존 성운 그림 그대로)
function applySkyCube2(faceUrls2) { // [함수] applySkyCube2: 6면 그림(큐브맵)을 우주 배경으로 / [변수] faceUrls2: +x, -x, +y, -y, +z, -z 순서 그림 데이터
  const cubeTex2 = new THREE.CubeTextureLoader().load(faceUrls2); // [변수] cubeTex2: 배경 6면 그림
  cubeTex2.colorSpace = THREE.SRGBColorSpace; // 색이 바래지 않게
  scene2.background = cubeTex2; // 장면 배경으로(아무리 멀리 가도 그대로, 이음새 없음)
  nebulaSphere2.visible = false; // 예전 성운 그림 숨김
  stars2.visible = false; // 그림에 별이 들어 있으므로 따로 그린 별은 숨김
} // applySkyCube2 끝

// (행성은 solar.js에서 태양계 전체를 만듭니다)

// ================= 12. 창 크기 변경 대응 =================
window.addEventListener('resize', () => { // 창 크기가 바뀔 때 실행
  camera2.aspect = window.innerWidth / window.innerHeight; // 카메라 화면비 갱신
  camera2.updateProjectionMatrix(); // 바뀐 화면비 반영
  renderer2.setSize(window.innerWidth, window.innerHeight); // 렌더 크기 갱신
  composer2.setSize(window.innerWidth, window.innerHeight); // 후처리 크기도 갱신
}); // 창 크기 이벤트 끝

function updateBackground2(bgStep2) { // [함수] updateBackground2: 별·성운 배경이 카메라를 따라가게 함 / [변수] bgStep2: 프레임 시간(초, 지금은 사용 안 함)
  stars2.position.copy(camera2.position); // 별이 카메라를 따라와 무한히 먼 느낌 유지
  nebulaSphere2.position.copy(camera2.position); // 성운 배경도 카메라를 따라옴
} // updateBackground2 끝
