// debris_models.js — 쓰레기 3D 모델: 질감 그림, 재질, 운석·부품 모양, 충돌 반경·부피 계산

// ----- (1) 캔버스로 질감 그림(텍스처) 만들기 -----
function makeCanvasTexture2(width2, height2, painter2) { // [함수] makeCanvasTexture2: 캔버스에 그림을 그려 텍스처로 변환 / [변수] width2·height2: 크기, painter2: 그리는 함수
  const cvs2 = document.createElement('canvas'); // [변수] cvs2: 그림을 그릴 보이지 않는 캔버스
  cvs2.width = width2; // 캔버스 가로 크기
  cvs2.height = height2; // 캔버스 세로 크기
  painter2(cvs2.getContext('2d'), width2, height2); // 전달받은 함수로 그림 그리기
  const tex2 = new THREE.CanvasTexture(cvs2); // [변수] tex2: 완성된 텍스처
  tex2.colorSpace = THREE.SRGBColorSpace; // 색이 바래지 않게 색 공간 지정
  return tex2; // 텍스처 돌려주기
} // makeCanvasTexture2 끝

const rockTexture2 = makeCanvasTexture2(256, 256, (rc2, rw2, rh2) => { // [변수] rockTexture2: 운석 표면 질감 / [변수] rc2: 붓, rw2·rh2: 크기
  rc2.fillStyle = '#5a534c'; // 바탕: 어두운 회갈색
  rc2.fillRect(0, 0, rw2, rh2); // 바탕 칠하기
  for (let s2 = 0; s2 < 2500; s2++) { // [변수] s2: 반점 순번(2500개)
    const shade2 = 50 + Math.random() * 80; // [변수] shade2: 반점 밝기
    rc2.fillStyle = `rgb(${shade2},${shade2 * 0.93},${shade2 * 0.85})`; // 회갈색 계열 반점 색
    rc2.fillRect(Math.random() * rw2, Math.random() * rh2, 1 + Math.random() * 3, 1 + Math.random() * 3); // 작은 반점 찍기
  } // 반점 끝
  for (let c2 = 0; c2 < 12; c2++) { // [변수] c2: 운석 구덩이(크레이터) 순번
    rc2.fillStyle = 'rgba(25, 22, 20, 0.45)'; // 구덩이 색(어둡고 반투명)
    rc2.beginPath(); // 새 도형 시작
    rc2.arc(Math.random() * rw2, Math.random() * rh2, 4 + Math.random() * 14, 0, Math.PI * 2); // 원 모양 구덩이
    rc2.fill(); // 칠하기
  } // 구덩이 끝
}); // 운석 질감 끝

const foilTexture2 = makeCanvasTexture2(256, 256, (fc2, fw2, fh2) => { // [변수] foilTexture2: 위성에 감는 금색 단열 포일 질감 / [변수] fc2: 붓
  fc2.fillStyle = '#b8902e'; // 바탕: 금색
  fc2.fillRect(0, 0, fw2, fh2); // 바탕 칠하기
  for (let f2 = 0; f2 < 180; f2++) { // [변수] f2: 구김 조각 순번
    const fx2 = Math.random() * fw2; // [변수] fx2: 구김 조각 x 위치
    const fy2 = Math.random() * fh2; // [변수] fy2: 구김 조각 y 위치
    fc2.fillStyle = Math.random() > 0.5 ? `rgba(255,230,140,${0.15 + Math.random() * 0.3})` : `rgba(90,60,10,${0.15 + Math.random() * 0.3})`; // 밝은 반사 또는 어두운 주름
    fc2.beginPath(); // 새 도형 시작
    fc2.moveTo(fx2, fy2); // 첫 꼭짓점
    fc2.lineTo(fx2 + (Math.random() - 0.5) * 50, fy2 + (Math.random() - 0.5) * 50); // 두 번째 꼭짓점
    fc2.lineTo(fx2 + (Math.random() - 0.5) * 50, fy2 + (Math.random() - 0.5) * 50); // 세 번째 꼭짓점
    fc2.fill(); // 삼각형 칠하기(구겨진 느낌)
  } // 구김 끝
}); // 포일 질감 끝

const solarTexture2 = makeCanvasTexture2(256, 256, (sc2, sw2, sh2) => { // [변수] solarTexture2: 태양전지판 질감 / [변수] sc2: 붓
  sc2.fillStyle = '#c9ccd2'; // 바탕: 은색 테두리
  sc2.fillRect(0, 0, sw2, sh2); // 바탕 칠하기
  const cellW2 = sw2 / 8; // [변수] cellW2: 전지 셀 한 칸 크기(8×8칸)
  for (let ci2 = 0; ci2 < 8; ci2++) { // [변수] ci2: 셀 가로 순번
    for (let cj2 = 0; cj2 < 8; cj2++) { // [변수] cj2: 셀 세로 순번
      sc2.fillStyle = Math.random() < 0.08 ? '#2a2f3a' : '#16264f'; // 대부분 짙은 남색, 가끔 깨진(검은) 셀
      sc2.fillRect(ci2 * cellW2 + 2, cj2 * cellW2 + 2, cellW2 - 4, cellW2 - 4); // 셀 칠하기
      sc2.fillStyle = 'rgba(180,190,210,0.35)'; // 셀 안 가는 전극선 색
      sc2.fillRect(ci2 * cellW2 + 2, cj2 * cellW2 + cellW2 / 2, cellW2 - 4, 1); // 셀 가운데 가로선
    } // 세로 순번 끝
  } // 가로 순번 끝
}); // 태양전지판 질감 끝

const metalTexture2 = makeCanvasTexture2(256, 256, (mc2, mw2, mh2) => { // [변수] metalTexture2: 리벳 박힌 금속 패널 질감 / [변수] mc2: 붓
  mc2.fillStyle = '#9aa0a6'; // 바탕: 회색 금속
  mc2.fillRect(0, 0, mw2, mh2); // 바탕 칠하기
  for (let g2 = 0; g2 < 300; g2++) { // [변수] g2: 긁힌 자국 순번
    mc2.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '40,40,40'},0.08)`; // 밝거나 어두운 희미한 줄
    mc2.fillRect(Math.random() * mw2, Math.random() * mh2, 20 + Math.random() * 60, 1); // 가로로 긴 긁힘
  } // 긁힘 끝
  mc2.fillStyle = '#6d7277'; // 패널 이음새 색
  for (let line2 = 1; line2 < 4; line2++) { // [변수] line2: 이음새 순번
    mc2.fillRect(0, line2 * mh2 / 4, mw2, 2); // 가로 이음새
    for (let rv2 = 4; rv2 < mw2; rv2 += 16) mc2.fillRect(rv2, line2 * mh2 / 4 - 5, 2, 2); // [변수] rv2: 리벳 x 위치 / 이음새 위 작은 리벳
  } // 이음새 끝
}); // 금속 질감 끝

// ----- (2) 재질 -----
const rockMat2 = new THREE.MeshStandardMaterial({ map: rockTexture2, roughness: 1, metalness: 0, flatShading: true }); // [변수] rockMat2: 운석 재질(울퉁불퉁 각진 면)
const foilMat2 = new THREE.MeshStandardMaterial({ map: foilTexture2, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }); // [변수] foilMat2: 금색 포일 재질
const solarMat2 = new THREE.MeshStandardMaterial({ map: solarTexture2, roughness: 0.4, metalness: 0.2 }); // [변수] solarMat2: 태양전지판 재질
const metalMat2 = new THREE.MeshStandardMaterial({ map: metalTexture2, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }); // [변수] metalMat2: 금속 패널 재질(찢어진 껍데기 안쪽도 보이게 양면)
const strutMat2 = new THREE.MeshStandardMaterial({ color: 0x8c9196, roughness: 0.5, metalness: 0.3 }); // [변수] strutMat2: 막대·뼈대 재질
const rimColor2 = new THREE.Color(0x9fe8ff); // [변수] rimColor2: 쓰레기 테두리 빛 색(옅은 하늘색)
const rimStrength2 = 0.75; // [변수] rimStrength2: 테두리 빛 세기(0이면 꺼짐) — 어두운 우주 배경에서 쓰레기 윤곽이 보이게

function addRimGlow2(rimMat2) { // [함수] addRimGlow2: 재질에 '테두리가 살짝 빛나는' 효과 추가(보는 방향과 비스듬한 면일수록 밝게) / [변수] rimMat2: 재질
  if (!rimMat2.isMeshStandardMaterial) return; // 표준 재질에만 적용
  rimMat2.onBeforeCompile = (rimShader2) => { // [변수] rimShader2: 재질이 만들어질 때의 셰이더 코드
    rimShader2.uniforms.rimColor2 = { value: rimColor2 }; // 테두리 색 전달
    rimShader2.uniforms.rimStrength2 = { value: rimStrength2 }; // 테두리 세기 전달
    rimShader2.fragmentShader = 'uniform vec3 rimColor2;\nuniform float rimStrength2;\n' + rimShader2.fragmentShader.replace('#include <dithering_fragment>', 'float rimF2 = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.5);\ngl_FragColor.rgb += rimColor2 * rimF2 * rimStrength2 * gl_FragColor.a;\n#include <dithering_fragment>'); // 마지막 색에 테두리 빛 더하기
  }; // 셰이더 수정 끝
  rimMat2.customProgramCacheKey = () => 'rimGlow2'; // 같은 효과끼리 셰이더 공유
} // addRimGlow2 끝

// ----- (3) 쓰레기 모델 만들기 -----
function cloneDebrisGlb2(glbKind2) { // [함수] cloneDebrisGlb2: index.html이 미리 읽어 둔 Blender 쓰레기 모델을 복제해서 돌려주기(없으면 null) / [변수] glbKind2: 모델 이름(rock, solar_panel …)
  const glbBase2 = window.debrisGlb2 && window.debrisGlb2[glbKind2]; // [변수] glbBase2: 읽어 둔 원본 모델(파일을 못 읽었으면 없음)
  if (!glbBase2) return null; // 원본이 없으면 null → 아래 예전 코드 모양을 씀
  const glbCopy2 = new THREE.Group(); // [변수] glbCopy2: 복제한 모델을 담는 묶음(크기 조절은 묶음에서 하므로 안쪽 모델 크기는 그대로 둠)
  glbCopy2.add(glbBase2.clone(true)); // 원본을 통째로 복제해서 넣기(모양 데이터는 공유)
  return glbCopy2; // 완성된 복제품 돌려주기
} // cloneDebrisGlb2 끝

function buildRock2() { // [함수] buildRock2: 울퉁불퉁한 운석 조각 만들기
  const glbRock2 = cloneDebrisGlb2('rock'); // [변수] glbRock2: Blender 운석 모델 복제품(없으면 null)
  if (glbRock2) { // Blender 모델이 있으면 그것을 씀
    glbRock2.children[0].scale.set(1, 0.6 + Math.random() * 0.4, 0.7 + Math.random() * 0.5); // 예전처럼 납작하거나 길쭉하게 찌그러뜨려 운석 4개의 모양을 다르게
    return glbRock2; // 완성된 운석 돌려주기
  } // Blender 운석 끝
  const rockGeo2 = new THREE.IcosahedronGeometry(1, 2); // [변수] rockGeo2: 둥근 다면체(나중에 표면을 울퉁불퉁하게 변형)
  const posAttr2 = rockGeo2.attributes.position; // [변수] posAttr2: 꼭짓점 좌표 목록
  const phaseA2 = Math.random() * 6.28; // [변수] phaseA2: 표면 굴곡 무늬 1의 시작점(운석마다 모양이 달라짐)
  const phaseB2 = Math.random() * 6.28; // [변수] phaseB2: 표면 굴곡 무늬 2의 시작점
  const phaseC2 = Math.random() * 6.28; // [변수] phaseC2: 표면 굴곡 무늬 3의 시작점
  const vtx2 = new THREE.Vector3(); // [변수] vtx2: 꼭짓점 하나를 계산할 임시 벡터
  for (let v2 = 0; v2 < posAttr2.count; v2++) { // [변수] v2: 꼭짓점 순번
    vtx2.fromBufferAttribute(posAttr2, v2).normalize(); // 꼭짓점 방향 구하기
    const bump2 = 1 + 0.22 * Math.sin(vtx2.x * 3.1 + phaseA2) * Math.sin(vtx2.y * 2.7 + phaseB2) + 0.12 * Math.sin(vtx2.z * 5.3 + phaseC2) + 0.06 * Math.sin((vtx2.x + vtx2.y) * 9 + phaseA2); // [변수] bump2: 이 방향의 튀어나옴 정도(같은 방향이면 같은 값 → 틈이 안 생김)
    vtx2.multiplyScalar(bump2); // 튀어나옴 적용
    posAttr2.setXYZ(v2, vtx2.x, vtx2.y, vtx2.z); // 변형된 좌표 저장
  } // 꼭짓점 변형 끝
  rockGeo2.computeVertexNormals(); // 빛 반사 방향 다시 계산
  const rockMesh2 = new THREE.Mesh(rockGeo2, rockMat2); // [변수] rockMesh2: 운석 본체
  rockMesh2.scale.set(1, 0.6 + Math.random() * 0.4, 0.7 + Math.random() * 0.5); // 납작하거나 길쭉하게 찌그러뜨림
  const rockGroup2 = new THREE.Group(); // [변수] rockGroup2: 운석을 담는 묶음(크기 조절은 묶음에서)
  rockGroup2.add(rockMesh2); // 묶음에 넣기
  return rockGroup2; // 완성된 운석 돌려주기
} // buildRock2 끝

function buildSolarPanel2() { // [함수] buildSolarPanel2: 부러진 태양전지판 조각 만들기
  const glbPanel2 = cloneDebrisGlb2('solar_panel'); // [변수] glbPanel2: Blender 태양전지판 모델 복제품(없으면 null)
  if (glbPanel2) return glbPanel2; // Blender 모델이 있으면 그것을 씀
  const panelGroup2 = new THREE.Group(); // [변수] panelGroup2: 전지판 부품 묶음
  const panelA2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.9), solarMat2); // [변수] panelA2: 큰 전지판 조각
  panelA2.position.x = -0.4; // 왼쪽으로 배치
  const panelB2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.9), solarMat2); // [변수] panelB2: 꺾여 붙어 있는 작은 조각
  panelB2.position.set(0.75, 0.13, 0); // 오른쪽 위로 배치
  panelB2.rotation.z = 0.35; // 꺾인 각도
  const strut2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), strutMat2); // [변수] strut2: 전지판을 받치던 막대
  strut2.rotation.z = Math.PI / 2; // 가로로 눕힘
  strut2.position.set(-0.3, -0.07, 0.5); // 전지판 아래 가장자리에 배치
  panelGroup2.add(panelA2, panelB2, strut2); // 묶음에 넣기
  return panelGroup2; // 완성품 돌려주기
} // buildSolarPanel2 끝

function buildRocketShell2() { // [함수] buildRocketShell2: 찢어진 로켓 동체 껍데기 만들기
  const glbShell2 = cloneDebrisGlb2('rocket_shell'); // [변수] glbShell2: Blender 로켓 껍데기 모델 복제품(없으면 null)
  if (glbShell2) { // Blender 모델이 있으면 그것을 씀
    glbShell2.traverse((shellPart2) => { if (shellPart2.isMesh) shellPart2.userData.thin = true; }); // [변수] shellPart2: 모델 안의 부품 하나씩 / 예전처럼 속이 빈 얇은 판으로 표시(무게 계산 때 '넓이 × 두께')
    return glbShell2; // 완성품 돌려주기
  } // Blender 로켓 껍데기 끝
  const shellGroup2 = new THREE.Group(); // [변수] shellGroup2: 껍데기 부품 묶음
  const shell2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.6, 20, 1, true, 0, Math.PI * 1.3), metalMat2); // [변수] shell2: 일부가 뜯겨 나간 원통 껍데기
  const bandTop2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.25, 20, 1, true, 0, Math.PI * 1.3), foilMat2); // [변수] bandTop2: 위쪽 금색 포일 띠
  bandTop2.position.y = 0.5; // 위쪽에 배치
  const bandBottom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.63, 0.12, 20, 1, true, 0, Math.PI * 1.3), strutMat2); // [변수] bandBottom2: 아래쪽 금속 고리
  bandBottom2.position.y = -0.74; // 아래쪽에 배치
  [shell2, bandTop2, bandBottom2].forEach((thinPart2) => { thinPart2.userData.thin = true; }); // [변수] thinPart2: 얇은 판 부품 / 속이 빈 얇은 판이라는 표시(무게 계산 때 '넓이 × 두께'로 계산)
  shellGroup2.add(shell2, bandTop2, bandBottom2); // 묶음에 넣기
  return shellGroup2; // 완성품 돌려주기
} // buildRocketShell2 끝

function buildSatelliteChunk2() { // [함수] buildSatelliteChunk2: 고장 난 소형 위성 본체 조각 만들기
  const glbSat2 = cloneDebrisGlb2('satellite_chunk'); // [변수] glbSat2: Blender 위성 조각 모델 복제품(없으면 null)
  if (glbSat2) return glbSat2; // Blender 모델이 있으면 그것을 씀
  const satGroup2 = new THREE.Group(); // [변수] satGroup2: 위성 부품 묶음
  const satBody2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), foilMat2); // [변수] satBody2: 금색 포일로 감싼 본체
  const dish2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 8, 0, Math.PI * 2, 0, 0.6), metalMat2); // [변수] dish2: 접시 안테나(구의 윗부분만 잘라 씀)
  dish2.rotation.x = Math.PI; // 뒤집어서 접시 모양으로
  dish2.position.y = 0.8; // 본체 위에 올림
  dish2.userData.thin = true; // 얇은 판 표시(무게 계산용)
  const antenna2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 5), strutMat2); // [변수] antenna2: 옆으로 뻗은 막대 안테나
  antenna2.rotation.z = Math.PI / 2; // 가로로 눕힘
  antenna2.position.set(0.95, 0.1, 0); // 본체 오른쪽에 붙임
  const stubPanel2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.5), solarMat2); // [변수] stubPanel2: 반쯤 떨어져 나간 작은 전지판
  stubPanel2.position.set(-0.85, 0, 0); // 본체 왼쪽에 붙임
  stubPanel2.rotation.z = 0.2; // 살짝 꺾임
  satGroup2.add(satBody2, dish2, antenna2, stubPanel2); // 묶음에 넣기
  return satGroup2; // 완성품 돌려주기
} // buildSatelliteChunk2 끝

function buildTruss2() { // [함수] buildTruss2: 부러진 철골 구조물(트러스) 조각 만들기
  const glbTruss2 = cloneDebrisGlb2('truss'); // [변수] glbTruss2: Blender 철골 모델 복제품(없으면 null)
  if (glbTruss2) return glbTruss2; // Blender 모델이 있으면 그것을 씀
  const trussGroup2 = new THREE.Group(); // [변수] trussGroup2: 철골 부품 묶음
  const beamTop2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), strutMat2); // [변수] beamTop2: 위쪽 긴 기둥(부러져서 짧음)
  beamTop2.position.set(-0.2, 0.3, 0); // 위쪽에 배치
  const beamBottom2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), strutMat2); // [변수] beamBottom2: 아래쪽 긴 기둥
  beamBottom2.position.y = -0.3; // 아래쪽에 배치
  trussGroup2.add(beamTop2, beamBottom2); // 묶음에 넣기
  [-0.8, -0.2, 0.4].forEach((postX2) => { // [변수] postX2: 세로 기둥 x 위치
    const post2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), strutMat2); // [변수] post2: 세로 기둥
    post2.position.x = postX2; // 위치 지정
    trussGroup2.add(post2); // 묶음에 넣기
  }); // 세로 기둥 끝
  const diagA2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.06), strutMat2); // [변수] diagA2: 대각선 보강재 1
  diagA2.position.x = -0.5; // 첫 칸 가운데
  diagA2.rotation.z = Math.PI / 4; // 45도 기울임
  const diagB2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.06), strutMat2); // [변수] diagB2: 대각선 보강재 2
  diagB2.position.x = 0.1; // 둘째 칸 가운데
  diagB2.rotation.z = -Math.PI / 4; // 반대로 45도
  trussGroup2.add(diagA2, diagB2); // 묶음에 넣기
  return trussGroup2; // 완성품 돌려주기
} // buildTruss2 끝

function measureRadius2(root2) { // [함수] measureRadius2: 모델 중심에서 가장 먼 꼭짓점까지 거리(=충돌 반경) 계산 / [변수] root2: 모델
  root2.updateMatrixWorld(true); // 부품 위치·회전을 최신 상태로 계산
  let maxLen2 = 0; // [변수] maxLen2: 지금까지 찾은 가장 먼 거리
  const probe2 = new THREE.Vector3(); // [변수] probe2: 꼭짓점 하나의 실제 위치
  root2.traverse((node2) => { // [변수] node2: 모델 안의 부품 하나씩
    if (!node2.isMesh) return; // 모양이 없는 묶음은 건너뜀
    const attr2 = node2.geometry.attributes.position; // [변수] attr2: 부품의 꼭짓점 목록
    for (let w2 = 0; w2 < attr2.count; w2++) { // [변수] w2: 꼭짓점 순번
      probe2.fromBufferAttribute(attr2, w2).applyMatrix4(node2.matrixWorld); // 부품의 위치·회전·크기를 반영한 실제 좌표
      maxLen2 = Math.max(maxLen2, probe2.length()); // 더 멀면 갱신
    } // 꼭짓점 끝
  }); // 부품 순회 끝
  return maxLen2; // 충돌 반경 돌려주기
} // measureRadius2 끝

const prototypes2 = [ // [변수] prototypes2: 미리 만들어 둔 원본 모델 목록(생성할 때 복제해서 씀)
  { kind: 'rock', model: buildRock2() }, // 운석 1
  { kind: 'rock', model: buildRock2() }, // 운석 2(모양 다름)
  { kind: 'rock', model: buildRock2() }, // 운석 3
  { kind: 'rock', model: buildRock2() }, // 운석 4
  { kind: 'part', model: buildSolarPanel2() }, // 태양전지판 조각
  { kind: 'part', model: buildRocketShell2() }, // 로켓 동체 껍데기
  { kind: 'part', model: buildSatelliteChunk2() }, // 위성 본체 조각
  { kind: 'part', model: buildTruss2() } // 철골 구조물 조각
]; // 원본 목록 끝
function measureVolume2(root3) { // [함수] measureVolume2: 모델의 실제 부피(㎥) 계산 / [변수] root3: 모델
  root3.updateMatrixWorld(true); // 부품 위치·회전·크기를 최신 상태로 계산
  let volume2 = 0; // [변수] volume2: 누적 부피
  const triA2 = new THREE.Vector3(); // [변수] triA2: 삼각형 꼭짓점 A
  const triB2 = new THREE.Vector3(); // [변수] triB2: 삼각형 꼭짓점 B
  const triC2 = new THREE.Vector3(); // [변수] triC2: 삼각형 꼭짓점 C
  root3.traverse((node3) => { // [변수] node3: 모델 안의 부품 하나씩
    if (!node3.isMesh) return; // 모양 없는 묶음은 건너뜀
    const geo3 = node3.geometry; // [변수] geo3: 부품의 모양 정보
    const pos3 = geo3.attributes.position; // [변수] pos3: 꼭짓점 좌표 목록
    const idx3 = geo3.index; // [변수] idx3: 꼭짓점 연결 순서(없을 수도 있음)
    const triCount2 = idx3 ? idx3.count / 3 : pos3.count / 3; // [변수] triCount2: 삼각형 개수
    let signed2 = 0; // [변수] signed2: 닫힌 모양일 때 쓰는 부호 있는 부피 합
    let area2 = 0; // [변수] area2: 얇은 판일 때 쓰는 겉넓이 합
    for (let t2 = 0; t2 < triCount2; t2++) { // [변수] t2: 삼각형 순번
      const ia2 = idx3 ? idx3.getX(t2 * 3) : t2 * 3; // [변수] ia2: 꼭짓점 A 번호
      const ib2 = idx3 ? idx3.getX(t2 * 3 + 1) : t2 * 3 + 1; // [변수] ib2: 꼭짓점 B 번호
      const ic2 = idx3 ? idx3.getX(t2 * 3 + 2) : t2 * 3 + 2; // [변수] ic2: 꼭짓점 C 번호
      triA2.fromBufferAttribute(pos3, ia2).applyMatrix4(node3.matrixWorld); // A의 실제 좌표
      triB2.fromBufferAttribute(pos3, ib2).applyMatrix4(node3.matrixWorld); // B의 실제 좌표
      triC2.fromBufferAttribute(pos3, ic2).applyMatrix4(node3.matrixWorld); // C의 실제 좌표
      signed2 += triA2.dot(triB2.clone().cross(triC2)) / 6; // 원점과 삼각형이 이루는 사면체 부피(닫힌 모양이면 합이 전체 부피)
      area2 += triB2.clone().sub(triA2).cross(triC2.clone().sub(triA2)).length() / 2; // 삼각형 넓이
    } // 삼각형 끝
    volume2 += node3.userData.thin ? area2 * 0.01 : Math.abs(signed2); // 얇은 판은 넓이 × 두께 1cm, 나머지는 실제 부피
  }); // 부품 순회 끝
  return volume2; // 부피(㎥) 돌려주기
} // measureVolume2 끝
prototypes2.forEach((proto2) => { proto2.radius = measureRadius2(proto2.model); proto2.volume = measureVolume2(proto2.model); }); // [변수] proto2: 원본 하나 / 원본마다 충돌 반경과 부피(크기 1배 기준) 미리 계산
const debrisPools2 = prototypes2.map(() => []); // [변수] debrisPools2: 원본별 재사용 대기 목록
