// base_models.js — 행성 표면에 놓는 기지 3D 모형(11종)
// - 달 초기 기지는 basecamp.jpg 참고: 레골리스 블록으로 쌓은 육각 패널 돔 + 흰 거주 돔 + 연결 통로 + 태양전지판 + 바닥의 하늘색 빛 길 + 블록 더미 + 로버 + 작업 로봇
// - buildBaseModel2(종류, 높이함수)로 만들고, setBaseGhost2로 반투명(건설 미리보기)·불투명(건설 완료)을 바꿈

const baseCenterZ2 = -95; // [변수] baseCenterZ2: 기지 중심 위치(조종석 정면으로 95 떨어진 곳)
let baseStyle2 = 'real'; // [변수] baseStyle2: 기지 그래픽 버전 — 'real' 실사풍(우주기지) / 'sc' 투박한 산업형 SF(스타크래프트 참고)

// ================= 0. 기지 질감 그림(두 버전 공통 도구) =================
function habPanelTexture2() { // [함수] habPanelTexture2: 실사풍 거주 모듈 외피(흰 패널 이음새·때·작은 표시)
  return makeCanvasTexture2(512, 512, (hp2, hw4, hh4) => { // [변수] hp2: 붓, hw4·hh4: 그림 크기
    hp2.fillStyle = '#d6dadf'; hp2.fillRect(0, 0, hw4, hh4); // 흰 회색 바탕
    for (let hn2 = 0; hn2 < 900; hn2++) { hp2.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '90,95,100'},${Math.random() * 0.06})`; hp2.fillRect(Math.random() * hw4, Math.random() * hh4, 2 + Math.random() * 30, 2 + Math.random() * 30); } // [변수] hn2: 얼룩 순번 / 은은한 얼룩
    for (let hrow2 = 0; hrow2 < 4; hrow2++) { // [변수] hrow2: 패널 줄
      const hy3 = hrow2 * 128; // [변수] hy3: 줄 위치
      hp2.fillStyle = 'rgba(55,60,68,0.55)'; hp2.fillRect(0, hy3, hw4, 2); // 가로 이음새
      hp2.fillStyle = 'rgba(255,255,255,0.5)'; hp2.fillRect(0, hy3 + 2, hw4, 1); // 이음새 밝은 모서리
      for (let hcol2 = 0; hcol2 < 4; hcol2++) { const hx3 = hcol2 * 128 + (hrow2 % 2) * 64; hp2.fillStyle = 'rgba(55,60,68,0.5)'; hp2.fillRect(hx3, hy3, 2, 128); } // [변수] hcol2: 패널 칸, hx3: 세로 이음새 위치(줄마다 반 칸 어긋남)
      for (let hr3 = 0; hr3 < 16; hr3++) { hp2.fillStyle = 'rgba(70,75,82,0.6)'; hp2.fillRect(hr3 * 32 + 6, hy3 + 6, 2, 2); } // [변수] hr3: 리벳 순번 / 이음새 옆 작은 리벳
    } // 패널 줄 끝
    hp2.fillStyle = 'rgba(40,44,50,0.7)'; hp2.fillRect(300, 180, 60, 18); hp2.fillRect(80, 330, 24, 40); // 작은 환기구·점검창
    hp2.fillStyle = '#b8402f'; hp2.fillRect(40, 60, 70, 6); hp2.fillStyle = '#2f5fa8'; hp2.fillRect(40, 70, 70, 6); // 빨강·파랑 표시 띠
    const hdust2 = hp2.createLinearGradient(0, hh4 * 0.6, 0, hh4); // [변수] hdust2: 아래쪽 먼지 그라데이션
    hdust2.addColorStop(0, 'rgba(120,105,85,0)'); hdust2.addColorStop(1, 'rgba(120,105,85,0.35)'); // 아래로 갈수록 먼지
    hp2.fillStyle = hdust2; hp2.fillRect(0, 0, hw4, hh4); // 먼지 칠하기
  }); // 그림 끝
} // habPanelTexture2 끝

function regolithTexture2() { // [함수] regolithTexture2: 레골리스(달·행성 흙)를 굳혀 만든 블록 벽 질감(모래 알갱이 + 블록 이음새)
  return makeCanvasTexture2(512, 512, (rg2, rw4, rh4) => { // [변수] rg2: 붓, rw4·rh4: 그림 크기
    rg2.fillStyle = '#8e8a82'; rg2.fillRect(0, 0, rw4, rh4); // 회갈색 바탕
    for (let rn2 = 0; rn2 < 6000; rn2++) { rg2.fillStyle = `rgba(${Math.random() > 0.5 ? '190,184,172' : '70,66,60'},${Math.random() * 0.35})`; rg2.beginPath(); rg2.arc(Math.random() * rw4, Math.random() * rh4, 0.6 + Math.random() * 1.6, 0, Math.PI * 2); rg2.fill(); } // [변수] rn2: 알갱이 순번 / 모래 알갱이
    for (let rs3 = 0; rs3 <= 4; rs3++) { rg2.fillStyle = 'rgba(40,38,34,0.45)'; rg2.fillRect(0, rs3 * 128, rw4, 3); rg2.fillRect(((rs3 % 2) * 64 + 128) % rw4, rs3 * 128, 3, 128); rg2.fillRect(((rs3 % 2) * 64 + 384) % rw4, rs3 * 128, 3, 128); } // [변수] rs3: 블록 줄 / 블록 이음새(줄마다 어긋남)
  }); // 그림 끝
} // regolithTexture2 끝

function mliTexture2() { // [함수] mliTexture2: 금박 단열재(MLI) 구김 무늬
  return makeCanvasTexture2(256, 256, (fp2, mliW2, mliH2) => { // [변수] fp2: 붓, mliW2·mliH2: 그림 크기
    fp2.fillStyle = '#b5852c'; fp2.fillRect(0, 0, mliW2, mliH2); // 금색 바탕
    for (let fn3 = 0; fn3 < 260; fn3++) { fp2.fillStyle = `rgba(${Math.random() > 0.5 ? '255,226,140' : '110,70,20'},${0.15 + Math.random() * 0.3})`; fp2.beginPath(); const fx4 = Math.random() * mliW2; const fy4 = Math.random() * mliH2; fp2.moveTo(fx4, fy4); for (let fk2 = 0; fk2 < 3; fk2++) fp2.lineTo(fx4 + (Math.random() - 0.5) * 40, fy4 + (Math.random() - 0.5) * 40); fp2.fill(); } // [변수] fn3: 구김 조각 순번, fx4·fy4: 시작점, fk2: 꼭짓점 순번 / 밝고 어두운 삼각 구김
  }); // 그림 끝
} // mliTexture2 끝

function armorTexture2() { // [함수] armorTexture2: 산업형 SF 장갑판(짙은 강철판·볼트·긁힘·기름때)
  return makeCanvasTexture2(512, 512, (ap3, aw2, ah2) => { // [변수] ap3: 붓, aw2·ah2: 그림 크기
    ap3.fillStyle = '#5a6068'; ap3.fillRect(0, 0, aw2, ah2); // 강철 바탕
    const plates2 = [[0, 0, 256, 192], [256, 0, 256, 128], [256, 128, 128, 192], [384, 128, 128, 192], [0, 192, 192, 320], [192, 192, 64, 320], [256, 320, 256, 192]]; // [변수] plates2: 장갑판 [x, y, 가로, 세로]
    plates2.forEach((pl3) => { // [변수] pl3: 판 하나
      const plateLum2 = 70 + Math.random() * 30; // [변수] plateLum2: 판 밝기
      ap3.fillStyle = `rgb(${plateLum2},${plateLum2 + 5},${plateLum2 + 12})`; ap3.fillRect(pl3[0] + 3, pl3[1] + 3, pl3[2] - 6, pl3[3] - 6); // 판 면
      ap3.fillStyle = 'rgba(255,255,255,0.18)'; ap3.fillRect(pl3[0] + 3, pl3[1] + 3, pl3[2] - 6, 2); ap3.fillRect(pl3[0] + 3, pl3[1] + 3, 2, pl3[3] - 6); // 윗·왼 모서리 밝게(두툼한 느낌)
      ap3.fillStyle = 'rgba(0,0,0,0.45)'; ap3.fillRect(pl3[0] + 3, pl3[1] + pl3[3] - 5, pl3[2] - 6, 2); ap3.fillRect(pl3[0] + pl3[2] - 5, pl3[1] + 3, 2, pl3[3] - 6); // 아래·오른 모서리 어둡게
      for (let bt2 = 12; bt2 < pl3[2] - 8; bt2 += 22) { ap3.fillStyle = '#2a2d31'; ap3.beginPath(); ap3.arc(pl3[0] + bt2, pl3[1] + 10, 2.4, 0, Math.PI * 2); ap3.arc(pl3[0] + bt2, pl3[1] + pl3[3] - 10, 2.4, 0, Math.PI * 2); ap3.fill(); } // [변수] bt2: 볼트 위치 / 위·아래 가장자리 볼트
    }); // 판 끝
    for (let sc3 = 0; sc3 < 160; sc3++) { ap3.strokeStyle = `rgba(200,205,210,${Math.random() * 0.25})`; ap3.lineWidth = 1; ap3.beginPath(); const sx3 = Math.random() * aw2; const sy3 = Math.random() * ah2; ap3.moveTo(sx3, sy3); ap3.lineTo(sx3 + (Math.random() - 0.5) * 30, sy3 + (Math.random() - 0.5) * 10); ap3.stroke(); } // [변수] sc3: 긁힘 순번, sx3·sy3: 시작점 / 잔 긁힘
    for (let st4 = 0; st4 < 40; st4++) { const sg2 = ap3.createRadialGradient(0, 0, 0, 0, 0, 30); sg2.addColorStop(0, 'rgba(20,16,10,0.35)'); sg2.addColorStop(1, 'rgba(20,16,10,0)'); ap3.save(); ap3.translate(Math.random() * aw2, Math.random() * ah2); ap3.scale(1, 1.8); ap3.fillStyle = sg2; ap3.fillRect(-30, -30, 60, 60); ap3.restore(); } // [변수] st4: 기름때 순번, sg2: 번진 얼룩 / 흘러내린 기름때
  }); // 그림 끝
} // armorTexture2 끝

function hazardTexture2() { // [함수] hazardTexture2: 노랑·검정 사선 경고 띠(닳은 느낌)
  return makeCanvasTexture2(256, 64, (hz2, zw2, zh2) => { // [변수] hz2: 붓, zw2·zh2: 그림 크기
    hz2.fillStyle = '#1c1c1c'; hz2.fillRect(0, 0, zw2, zh2); // 검정 바탕
    hz2.fillStyle = '#d9a521'; // 노랑
    for (let zx2 = -64; zx2 < zw2 + 64; zx2 += 48) { hz2.beginPath(); hz2.moveTo(zx2, zh2); hz2.lineTo(zx2 + 24, zh2); hz2.lineTo(zx2 + 24 + zh2, 0); hz2.lineTo(zx2 + zh2, 0); hz2.fill(); } // [변수] zx2: 줄 시작 x / 사선 줄
    for (let zw3 = 0; zw3 < 120; zw3++) { hz2.fillStyle = `rgba(40,36,30,${Math.random() * 0.5})`; hz2.fillRect(Math.random() * zw2, Math.random() * zh2, 1 + Math.random() * 5, 1 + Math.random() * 3); } // [변수] zw3: 닳은 자국 순번
  }); // 그림 끝
} // hazardTexture2 끝

function padTexture2(scPad2) { // [함수] padTexture2: 착륙장 바닥(원·선 표시) / [변수] scPad2: 산업형이면 true(노랑 표시), 아니면 흰 표시
  return makeCanvasTexture2(512, 512, (pp4, pw5, ph5) => { // [변수] pp4: 붓, pw5·ph5: 그림 크기
    pp4.fillStyle = scPad2 ? '#3a3d42' : '#6d6c69'; pp4.fillRect(0, 0, pw5, ph5); // 바닥 색
    for (let padSoot2 = 0; padSoot2 < 500; padSoot2++) { pp4.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; pp4.fillRect(Math.random() * pw5, Math.random() * ph5, 3 + Math.random() * 20, 3 + Math.random() * 20); } // [변수] padSoot2: 얼룩 순번 / 그을음
    pp4.strokeStyle = scPad2 ? '#d9a521' : '#e8e8e8'; pp4.lineWidth = 14; pp4.beginPath(); pp4.arc(256, 256, 200, 0, Math.PI * 2); pp4.stroke(); // 바깥 원
    pp4.lineWidth = 8; pp4.beginPath(); pp4.arc(256, 256, 120, 0, Math.PI * 2); pp4.stroke(); // 안쪽 원
    for (let pk3 = 0; pk3 < 4; pk3++) { pp4.save(); pp4.translate(256, 256); pp4.rotate(pk3 * Math.PI / 2); pp4.fillStyle = pp4.strokeStyle; pp4.fillRect(-6, -250, 12, 70); pp4.restore(); } // [변수] pk3: 방향 표시 순번 / 네 방향 선
  }); // 그림 끝
} // padTexture2 끝

function hexTileTexture2() { // [함수] hexTileTexture2: 레골리스 블록 돔 표면(육각 타일 무늬) 그림
  return makeCanvasTexture2(512, 256, (hexBrush2, hexW2, hexH2) => { // [변수] hexBrush2: 붓, hexW2·hexH2: 그림 크기
    hexBrush2.fillStyle = '#9b9890'; // 회색 레골리스
    hexBrush2.fillRect(0, 0, hexW2, hexH2); // 바탕
    hexBrush2.strokeStyle = '#4a4843'; // 타일 사이 어두운 틈
    hexBrush2.lineWidth = 3; // 틈 굵기
    const hr2 = 16; // [변수] hr2: 육각 타일 반지름(픽셀)
    for (let hy2 = 0; hy2 < hexH2 + hr2; hy2 += hr2 * 1.5) { // [변수] hy2: 타일 줄 y
      for (let hx2 = ((hy2 / (hr2 * 1.5)) % 2) * hr2 * 0.866; hx2 < hexW2 + hr2; hx2 += hr2 * 1.732) { // [변수] hx2: 타일 x(줄마다 반 칸 어긋남)
        hexBrush2.beginPath(); // 육각형 시작
        for (let hk2 = 0; hk2 < 6; hk2++) hexBrush2.lineTo(hx2 + Math.cos(Math.PI / 6 + hk2 * Math.PI / 3) * hr2, hy2 + Math.sin(Math.PI / 6 + hk2 * Math.PI / 3) * hr2); // [변수] hk2: 꼭짓점 순번
        hexBrush2.closePath(); // 닫기
        const hexLum2 = Math.random() * 30; // [변수] hexLum2: 이 타일의 밝기 차이(색은 그대로 회색 계열)
        hexBrush2.fillStyle = `rgb(${140 + hexLum2},${137 + hexLum2},${128 + hexLum2})`; // 타일마다 밝기만 조금 다르게
        hexBrush2.fill(); // 칠하기
        hexBrush2.stroke(); // 틈 그리기
      } // 타일 x 끝
    } // 타일 줄 끝
  }); // 그림 끝
} // hexTileTexture2 끝

function solarPanelTexture2() { // [함수] solarPanelTexture2: 태양전지판 칸 무늬
  return makeCanvasTexture2(128, 64, (pc3, pw3, ph3) => { // [변수] pc3: 붓, pw3·ph3: 그림 크기
    pc3.fillStyle = '#16305e'; // 짙은 파랑
    pc3.fillRect(0, 0, pw3, ph3); // 바탕
    pc3.strokeStyle = '#8fb0e0'; // 칸 선
    for (let px4 = 0; px4 <= pw3; px4 += 16) { pc3.beginPath(); pc3.moveTo(px4, 0); pc3.lineTo(px4, ph3); pc3.stroke(); } // [변수] px4: 세로선 x
    for (let py4 = 0; py4 <= ph3; py4 += 16) { pc3.beginPath(); pc3.moveTo(0, py4); pc3.lineTo(pw3, py4); pc3.stroke(); } // [변수] py4: 가로선 y
  }); // 그림 끝
} // solarPanelTexture2 끝

function buildBaseModel2(typeId6, heightAt2) { // [함수] buildBaseModel2: 기지 종류별 3D 모형 만들기 / [변수] typeId6: 기지 종류, heightAt2: (x, z) → 땅 높이 함수(기체 행성은 일정한 높이)
  const bg2 = new THREE.Group(); // [변수] bg2: 기지 전체 묶음
  const sc4 = baseStyle2 === 'sc'; // [변수] sc4: 산업형 SF 버전인지
  const armorTex2 = sc4 ? armorTexture2() : null; // [변수] armorTex2: 산업형 장갑판 그림(산업형일 때만)
  const mats2 = { // [변수] mats2: 이 기지에서 쓰는 재질(기지마다 새로 만들어 반투명 전환이 다른 기지에 영향 없게) — 버전에 따라 모양·색이 다름
    white: sc4 ? new THREE.MeshStandardMaterial({ map: armorTex2, color: 0xd4d9e0, roughness: 0.5, metalness: 0.4 }) : new THREE.MeshStandardMaterial({ map: habPanelTexture2(), roughness: 0.55, metalness: 0.1 }), // 거주 모듈 외피(실사풍: 흰 패널 / 산업형: 강철 장갑)
    metal: sc4 ? new THREE.MeshStandardMaterial({ map: armorTex2, color: 0xa4abb4, roughness: 0.45, metalness: 0.45 }) : new THREE.MeshStandardMaterial({ map: metalTexture2, roughness: 0.4, metalness: 0.7 }), // 금속 구조물
    dark: new THREE.MeshStandardMaterial({ color: sc4 ? 0x1c1f24 : 0x2b3038, roughness: 0.55, metalness: 0.6 }), // 어두운 부품
    regolith: sc4 ? new THREE.MeshStandardMaterial({ map: armorTex2, color: 0x9aa098, roughness: 0.7, metalness: 0.35 }) : new THREE.MeshStandardMaterial({ map: regolithTexture2(), roughness: 1 }), // 레골리스 블록(산업형: 장갑 블록)
    hex: sc4 ? new THREE.MeshStandardMaterial({ map: armorTex2, color: 0xc4cad2, roughness: 0.5, metalness: 0.4, flatShading: true }) : new THREE.MeshStandardMaterial({ map: hexTileTexture2(), roughness: 0.95, flatShading: true }), // 큰 돔 외피
    panel: new THREE.MeshStandardMaterial({ map: solarPanelTexture2(), roughness: 0.25, metalness: 0.7 }), // 태양전지판
    glow: new THREE.MeshBasicMaterial({ color: sc4 ? 0xffa53a : 0x9fe8ff }), // 바닥 빛 길·표시등(산업형: 주황 / 실사풍: 연한 하늘색)
    window: new THREE.MeshBasicMaterial({ color: sc4 ? 0xffc46b : 0xfff0c8 }), // 창문 불빛
    silver: new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.2, metalness: 0.9 }), // 반사 외피(내열 기지)
    ice: new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.3, metalness: 0.1 }), // 얼음
    balloon: new THREE.MeshStandardMaterial({ color: sc4 ? 0x8a8f94 : 0xece6d8, roughness: 0.7 }), // 기구 외피
    pit: new THREE.MeshBasicMaterial({ color: 0x050505 }), // 동굴 구멍(어둠)
    foil: new THREE.MeshStandardMaterial({ map: mliTexture2(), roughness: 0.35, metalness: 1 }), // 금박 단열재(실사풍 장식)
    hazard: new THREE.MeshStandardMaterial({ map: hazardTexture2(), roughness: 0.6, metalness: 0.3 }), // 노랑·검정 경고 띠(산업형 장식)
    pad: new THREE.MeshStandardMaterial({ map: padTexture2(sc4), roughness: 0.9 }), // 착륙장 바닥
    lamp: new THREE.MeshBasicMaterial({ color: sc4 ? 0xffd08a : 0xf4f8ff }), // 조명등 빛(빛 번짐 효과로 빛나 보임)
    beacon: new THREE.MeshBasicMaterial({ color: 0xff3b2f }) // 빨간 표시등
  }; // 재질 끝
  const gy3 = (x4, z4) => heightAt2(x4, z4); // [변수] gy3: 이 위치의 땅 높이를 구하는 짧은 이름 / [변수] x4·z4: 위치
  const put2 = (mesh2, x5, yOff2, z5) => { mesh2.position.set(x5, gy3(x5, z5) + yOff2, z5); bg2.add(mesh2); return mesh2; }; // [변수] put2: 땅 위 높이에 맞춰 놓는 함수 / [변수] mesh2: 놓을 물체, x5·z5: 위치, yOff2: 땅에서 띄울 높이
  const cz3 = baseCenterZ2; // [변수] cz3: 기지 중심 z

  const dome2 = (x6, z6, r3, mat2) => { // [변수] dome2: 거주 건물 하나 만드는 함수(실사풍: 패널 돔 + 금박 단열재 + 창 띠 / 산업형: 팔각 장갑 벙커) / [변수] x6·z6: 위치, r3: 반지름, mat2: 재질
    if (sc4) { // 산업형: 팔각 장갑 벙커
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 0.92, r3 * 1.05, r3 * 0.75, 8), mats2.white), x6, r3 * 0.37, z6); // 팔각 몸체(아래가 넓음)
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 0.55, r3 * 0.92, r3 * 0.32, 8), mats2.metal), x6, r3 * 0.9, z6); // 비스듬한 지붕
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 1.07, r3 * 1.07, r3 * 0.12, 8, 1, true), mats2.hazard), x6, r3 * 0.12, z6); // 바닥 경고 띠
      put2(new THREE.Mesh(new THREE.BoxGeometry(r3 * 0.7, r3 * 0.08, 0.4), mats2.window), x6, r3 * 0.55, z6 + r3 * 0.9); // 가늘고 긴 창
      for (let vn3 = -1; vn3 <= 1; vn3 += 2) put2(new THREE.Mesh(new THREE.BoxGeometry(r3 * 0.22, r3 * 0.3, r3 * 0.22), mats2.dark), x6 + vn3 * r3 * 0.3, r3 * 1.2, z6 - r3 * 0.1); // [변수] vn3: 왼쪽·오른쪽 / 지붕 위 배기구
      put2(new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.6, r3 * 0.05), 8, 6), mats2.beacon), x6, r3 * 1.08, z6 + r3 * 0.35); // 빨간 표시등
    } else { // 실사풍: 패널 돔 + 단열재 + 창 띠
      put2(new THREE.Mesh(new THREE.SphereGeometry(r3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat2), x6, 0.3, z6); // 반구
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 1.03, r3 * 1.08, 1.6, 40), mats2.metal), x6, 0.8, z6); // 바닥 금속 띠
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 1.005, r3 * 1.005, r3 * 0.07, 40, 1, true, -0.6, 1.2), mats2.window), x6, r3 * 0.42, z6); // 정면 창 띠(빛)
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 0.18, r3 * 0.22, r3 * 0.12, 16), mats2.metal), x6, r3 * 1.02, z6); // 꼭대기 해치
      put2(new THREE.Mesh(new THREE.CylinderGeometry(r3 * 0.22, r3 * 0.22, r3 * 0.5, 16), mats2.foil), x6 - r3 * 0.95, r3 * 0.25, z6 + r3 * 0.2); // 옆 금박 단열 탱크
    } // 버전 끝
  }; // dome2 끝
  const tube2 = (tubeXA2, tubeZA2, tubeXB2, tubeZB2) => { // [변수] tube2: 두 지점을 잇는 통로 만드는 함수(실사풍: 마디 있는 원통 / 산업형: 각진 장갑 통로) / [변수] tubeXA2·tubeZA2·tubeXB2·tubeZB2: 양 끝
    const len3 = Math.hypot(tubeXB2 - tubeXA2, tubeZB2 - tubeZA2); // [변수] len3: 통로 길이
    const ang8 = -Math.atan2(tubeZB2 - tubeZA2, tubeXB2 - tubeXA2); // [변수] ang8: 통로 방향
    const tb2 = sc4 ? new THREE.Mesh(new THREE.BoxGeometry(len3, 3.6, 3.6), mats2.white) : new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, len3, 16), mats2.white); // [변수] tb2: 통로 몸체
    if (!sc4) tb2.rotation.z = Math.PI / 2; // 원통은 눕히기
    const tg2 = new THREE.Group(); // [변수] tg2: 통로 묶음(방향을 한 번에 돌림)
    tg2.add(tb2); // 몸체
    for (let tr2 = -len3 / 2 + 2; tr2 < len3 / 2 - 1; tr2 += 4) { const rib2 = sc4 ? new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 4.2), mats2.dark) : new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 16), mats2.metal); if (!sc4) rib2.rotation.z = Math.PI / 2; rib2.position.x = tr2; tg2.add(rib2); } // [변수] tr2: 마디 위치, rib2: 마디 / 일정 간격 보강 마디
    tg2.rotation.y = ang8; // 방향 맞춤
    put2(tg2, (tubeXA2 + tubeXB2) / 2, sc4 ? 1.8 : 1.6, (tubeZA2 + tubeZB2) / 2); // 가운데에 놓기
  }; // tube2 끝
  const solar2 = (x7, z7, rows3) => { // [변수] solar2: 전력 설비 줄 만드는 함수(실사풍: 틀 있는 태양전지판 / 산업형: 장갑 발전기) / [변수] x7·z7: 시작 위치, rows3: 개수
    for (let panelIdx2 = 0; panelIdx2 < rows3; panelIdx2++) { // [변수] panelIdx2: 순번
      if (sc4) { // 산업형: 발전기 상자 + 주황 냉각 빛 + 굴뚝
        put2(new THREE.Mesh(new THREE.BoxGeometry(7, 5, 6), mats2.metal), x7 + panelIdx2 * 10, 2.5, z7); // 발전기 상자
        put2(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 6.2), mats2.hazard), x7 + panelIdx2 * 10, 0.6, z7); // 아래 경고 띠
        put2(new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, 0.2), mats2.glow), x7 + panelIdx2 * 10, 3.5, z7 + 3.1); // 냉각 빛 틈
        put2(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 4, 8), mats2.dark), x7 + panelIdx2 * 10 + 2, 7, z7 - 1.5); // 굴뚝
      } else { // 실사풍: 금속 틀 + 전지판 + 받침
        const pnl2 = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 4.5), mats2.panel); // [변수] pnl2: 전지판
        pnl2.rotation.x = -0.45; // 하늘 쪽으로 기울임
        put2(pnl2, x7 + panelIdx2 * 10, 3.2, z7); // 놓기
        const frame2 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.12, 4.9), mats2.metal); // [변수] frame2: 전지판 금속 틀
        frame2.rotation.x = -0.45; // 같은 기울기
        put2(frame2, x7 + panelIdx2 * 10, 3.08, z7); // 판 바로 아래
        put2(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3, 8), mats2.metal), x7 + panelIdx2 * 10, 1.5, z7); // 받침 기둥
      } // 버전 끝
    } // 끝
  }; // solar2 끝
  const glowPath2 = (pts2) => { // [변수] glowPath2: 바닥을 따라 빛나는 길 만드는 함수 / [변수] pts2: [x, z] 점 목록
    const curve2 = new THREE.CatmullRomCurve3(pts2.map((pt2) => new THREE.Vector3(pt2[0], gy3(pt2[0], pt2[1]) + 0.2, pt2[1]))); // [변수] curve2: 땅 높이를 따라가는 곡선 / [변수] pt2: 점 하나
    bg2.add(new THREE.Mesh(new THREE.TubeGeometry(curve2, 80, sc4 ? 0.18 : 0.12, 6, false), mats2.glow)); // 가는 빛 관
  }; // glowPath2 끝
  const blocks2 = (x8, z8, n15) => { // [변수] blocks2: 자재 더미 만드는 함수(실사풍: 레골리스 블록 / 산업형: 경고 띠 두른 강철 상자) / [변수] x8·z8: 위치, n15: 개수
    for (let bk2 = 0; bk2 < n15; bk2++) { // [변수] bk2: 순번
      const bl2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), mats2.regolith); // [변수] bl2: 블록 하나
      bl2.rotation.y = (bk2 * 0.7) % 1.2; // 조금씩 다른 방향
      put2(bl2, x8 + (bk2 % 3) * 2.6, 1.2 + Math.floor(bk2 / 6) * 2.4, z8 + (Math.floor(bk2 / 3) % 2) * 2.6); // 3×2로 쌓기
      if (sc4) { const band3 = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.35, 2.45), mats2.hazard); band3.rotation.y = bl2.rotation.y; put2(band3, x8 + (bk2 % 3) * 2.6, 2.1 + Math.floor(bk2 / 6) * 2.4, z8 + (Math.floor(bk2 / 3) % 2) * 2.6); } // [변수] band3: 상자 윗부분 경고 띠
    } // 끝
  }; // blocks2 끝
  const lampPost2 = (x11, z11, postH2) => { // [변수] lampPost2: 조명 기둥 만드는 함수(밝은 등 + 빛 번짐) / [변수] x11·z11: 위치, postH2: 높이
    put2(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, postH2, 8), mats2.dark), x11, postH2 / 2, z11); // 기둥
    const lampHead2 = new THREE.Mesh(new THREE.BoxGeometry(sc4 ? 2.2 : 1.4, 0.6, sc4 ? 1.2 : 0.8), mats2.dark); // [변수] lampHead2: 등 머리
    put2(lampHead2, x11, postH2 + 0.3, z11); // 기둥 위
    put2(new THREE.Mesh(new THREE.BoxGeometry(sc4 ? 1.8 : 1.1, 0.12, sc4 ? 0.9 : 0.6), mats2.lamp), x11, postH2 - 0.02, z11); // 아래로 비추는 빛 면
  }; // lampPost2 끝
  const landPad2 = (x12, z12, r6) => { // [변수] landPad2: 착륙장 만드는 함수(바닥 표시 + 가장자리 등) / [변수] x12·z12: 위치, r6: 반지름
    put2(new THREE.Mesh(new THREE.CylinderGeometry(r6, r6 * 1.04, 0.8, 40), mats2.pad), x12, 0.3, z12); // 바닥판
    for (let padLamp2 = 0; padLamp2 < 12; padLamp2++) { const pa3 = padLamp2 / 12 * Math.PI * 2; put2(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), sc4 ? mats2.glow : mats2.lamp), x12 + Math.cos(pa3) * r6 * 0.98, 0.9, z12 + Math.sin(pa3) * r6 * 0.98); } // [변수] padLamp2: 등 순번, pa3: 각도 / 가장자리 등
  }; // landPad2 끝
  const rover2 = (x9, z9) => { // [변수] rover2: 탐사 로버 만드는 함수 / [변수] x9·z9: 위치
    put2(new THREE.Mesh(new THREE.BoxGeometry(5, 2, 3), mats2.white), x9, 1.8, z9); // 몸체
    for (let wh2 = 0; wh2 < 4; wh2++) { const wl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 12), mats2.dark); wl2.rotation.x = Math.PI / 2; put2(wl2, x9 + (wh2 < 2 ? -1.8 : 1.8), 0.8, z9 + (wh2 % 2 ? 1.7 : -1.7)); } // [변수] wh2: 바퀴 순번, wl2: 바퀴
  }; // rover2 끝
  const robot2 = (x10, z10) => { // [변수] robot2: 다리 6개 작업 로봇(참고 그림의 거미 로봇) 만드는 함수 / [변수] x10·z10: 위치
    put2(new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), mats2.dark), x10, 0.9, z10); // 몸통
    for (let lg2 = 0; lg2 < 6; lg2++) { const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 4), mats2.metal); const la2 = lg2 * Math.PI / 3; leg2.rotation.z = Math.cos(la2) * 0.9; leg2.rotation.x = Math.sin(la2) * 0.9; put2(leg2, x10 + Math.cos(la2) * 0.7, 0.5, z10 + Math.sin(la2) * 0.7); } // [변수] lg2: 다리 순번, leg2: 다리, la2: 다리 방향
  }; // robot2 끝
  const balloonBase2 = (y6, striped2, bx3, bScale2) => { // [변수] balloonBase2: 기구 + 매달린 거주 곤돌라 만드는 함수 / [변수] y6: 떠 있는 높이, striped2: 단열 띠 여부(극저온형), bx3: 가로 위치, bScale2: 크기 배율
    const bal2 = new THREE.Mesh(new THREE.SphereGeometry(26 * bScale2, 32, 18), mats2.balloon); // [변수] bal2: 기구
    bal2.scale.set(1.6, 0.9, 1); // 옆으로 길쭉하게
    bal2.position.set(bx3, y6 + 32 * bScale2, cz3); // 놓기
    bg2.add(bal2); // 추가
    if (striped2) for (let sr2 = -2; sr2 <= 2; sr2++) { const band2 = new THREE.Mesh(new THREE.TorusGeometry(23.4 * bScale2 * Math.sqrt(1 - (sr2 / 3) ** 2), 0.8 * bScale2, 6, 40), mats2.ice); band2.rotation.y = Math.PI / 2; band2.position.set(bx3 + sr2 * 13.9 * bScale2, y6 + 32 * bScale2, cz3); bg2.add(band2); } // [변수] sr2: 띠 순번, band2: 단열 띠
    const gon2 = new THREE.Mesh(new THREE.CylinderGeometry(9 * bScale2, 7 * bScale2, 8 * bScale2, 8), mats2.metal); // [변수] gon2: 곤돌라
    gon2.position.set(bx3, y6, cz3); // 기구 아래
    bg2.add(gon2); // 추가
    const gw2 = new THREE.Mesh(new THREE.CylinderGeometry(9.05 * bScale2, 9.05 * bScale2, 1.4 * bScale2, 8, 1, true), mats2.window); // [변수] gw2: 곤돌라 창 띠
    gw2.position.set(bx3, y6 + 1.5 * bScale2, cz3); // 놓기
    bg2.add(gw2); // 추가
    for (let cb2 = 0; cb2 < 4; cb2++) { const cab2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 22 * bScale2, 4), mats2.dark); const ca2 = cb2 * Math.PI / 2 + 0.78; cab2.position.set(bx3 + Math.cos(ca2) * 11 * bScale2, y6 + 13 * bScale2, cz3 + Math.sin(ca2) * 11 * bScale2); cab2.rotation.z = Math.cos(ca2) * -0.3; cab2.rotation.x = Math.sin(ca2) * 0.3; bg2.add(cab2); } // [변수] cb2: 줄 순번, cab2: 줄, ca2: 줄 방향
  }; // balloonBase2 끝
  const dressing2 = (frontZ2, spanX2) => { // [변수] dressing2: 지상 기지 공통 장식(달 기지처럼 빛 길·전지판·로버·로봇·블록 더미) 만드는 함수 / [변수] frontZ2: 기지 정면 z, spanX2: 기지 가로 반폭
    glowPath2([[-34, -14], [-22, (frontZ2 - 14) / 2], [-6, frontZ2 + 8], [0, frontZ2 + 3]]); // 조종석 왼쪽에서 기지 정면으로 가는 빛 길(앞으로만 이어지게)
    glowPath2([[36, -18], [24, (frontZ2 - 18) / 2], [8, frontZ2 + 8], [4, frontZ2 + 3]]); // 오른쪽 빛 길
    glowPath2([[-spanX2 - 8, frontZ2 + 10], [-spanX2 - 14, cz3 - 10], [0, cz3 - 46], [spanX2 + 14, cz3 - 10], [spanX2 + 8, frontZ2 + 10]]); // 기지를 둘러싼 빛 길
    solar2(-spanX2 - 70, cz3 - 60, 4); // 왼쪽 뒤 태양전지판
    solar2(spanX2 + 20, cz3 - 66, 4); // 오른쪽 뒤 태양전지판
    blocks2(-spanX2 + 4, frontZ2 + 18, 6); blocks2(spanX2 - 12, frontZ2 + 22, 6); // 앞쪽 자재 블록 더미
    rover2(spanX2 + 16, frontZ2 + 8); // 로버
    lampPost2(-spanX2 - 4, frontZ2 + 4, 9); lampPost2(spanX2 + 4, frontZ2 + 4, 9); lampPost2(-spanX2 - 20, cz3 - 30, 11); lampPost2(spanX2 + 22, cz3 - 34, 11); // 조명 기둥 4개
    landPad2(-spanX2 - 34, frontZ2 + 24, 14); // 옆 착륙장
    [[-12, frontZ2 + 30], [14, frontZ2 + 34], [-24, frontZ2 + 46], [26, frontZ2 + 50], [-4, frontZ2 + 56]].forEach((dr2) => robot2(dr2[0], dr2[1])); // [변수] dr2: 로봇 위치 / 작업 로봇들
  }; // dressing2 끝

  const glbBase3 = !sc4 && window.baseGlb2 && window.baseGlb2[typeId6]; // [변수] glbBase3: index.html이 미리 읽어 둔 Blender 기지 모델(models/bases_sc — 산업형 SF, baseStyle2가 'real'일 때 사용, 못 읽었으면 없음)
  if (glbBase3) { // Blender 모델이 있으면: 기지 전체(건물·장식 모두)를 Blender 산업형 SF 모델 하나로 — 코드로 만들던 빛 길·전지판·로버 등 장식은 쓰지 않음
    const glbBaseCopy2 = glbBase3.clone(true); // [변수] glbBaseCopy2: 기지 모델 복제품(모양 데이터는 공유)
    let glbMatNo2 = 0; // [변수] glbMatNo2: 복사한 재질 번호(재질 목록 이름 붙이기용)
    glbBaseCopy2.traverse((glbPart2) => { // [변수] glbPart2: 모델 안의 부품 하나씩
      if (!glbPart2.isMesh) return; // 모양 없는 묶음은 건너뜀
      glbPart2.material = glbPart2.material.clone(); // 재질을 기지마다 따로 복사(반투명 미리보기가 다른 기지에 번지지 않게)
      mats2['glb' + glbMatNo2++] = glbPart2.material; // 재질 목록에 넣어 반투명 전환·반사 세기 조절 대상에 포함
    }); // 부품 끝
    glbBaseCopy2.position.set(0, gy3(0, cz3), cz3); // 기지 중심의 땅 높이에 놓기(모델 원점 = 기지 중심 땅)
    bg2.add(glbBaseCopy2); // 기지 묶음에 추가
  } else if (typeId6 === 'shield') { // 차폐형(달 초기 기지) — 참고 그림 구성
    const big2 = new THREE.Mesh(new THREE.SphereGeometry(24, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), mats2.hex); // [변수] big2: 육각 패널 레골리스 돔(면이 각진 느낌)
    put2(big2, 0, -1, cz3); // 가운데
    const arch2 = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 10, 16, 1, false, 0, Math.PI), mats2.regolith); // [변수] arch2: 돔 입구 아치
    arch2.rotation.z = Math.PI / 2; arch2.rotation.y = Math.PI / 2; // 눕혀서 정면을 향하게
    put2(arch2, 0, 0, cz3 + 22); // 돔 앞
    put2(new THREE.Mesh(new THREE.BoxGeometry(5, 4, 0.4), mats2.glow), 0, 2, cz3 + 27.2); // 입구 불빛
    for (let wallIdx2 = 0; wallIdx2 < 14; wallIdx2++) { const ra3 = Math.PI * 0.15 + wallIdx2 * 0.17; if (Math.abs(Math.cos(ra3)) < 0.3) continue; blocks2(Math.cos(ra3) * 32, cz3 + Math.sin(ra3) * 32, 3); } // [변수] wallIdx2: 둘레 블록 순번, ra3: 둘레 각도 / 돔 앞쪽 둘레의 블록 벽(입구 앞은 비움)
    dome2(-62, cz3 - 34, 11, mats2.white); // 뒤쪽 흰 거주 돔 1
    dome2(-36, cz3 - 52, 9, mats2.white); // 뒤쪽 흰 거주 돔 2
    tube2(-62, cz3 - 34, -36, cz3 - 52); // 두 돔 연결 통로
    tube2(-36, cz3 - 52, -18, cz3 - 18); // 큰 돔으로 가는 통로
    solar2(30, cz3 - 60, 4); // 오른쪽 뒤 태양전지판
    solar2(-110, cz3 - 70, 3); // 왼쪽 뒤 태양전지판
    blocks2(22, cz3 + 30, 6); blocks2(-28, cz3 + 34, 6); blocks2(14, cz3 + 48, 3); // 앞쪽 블록 더미
    glowPath2([[-40, -10], [-30, -40], [-10, -70], [0, cz3 + 30]]); // 조종석 왼쪽에서 돔 입구로 가는 빛 길
    glowPath2([[40, -20], [34, -55], [16, -80], [4, cz3 + 30]]); // 오른쪽 빛 길
    glowPath2([[-34, cz3 + 30], [-36, cz3], [-26, cz3 - 26], [0, cz3 - 30], [26, cz3 - 26], [36, cz3], [34, cz3 + 30]]); // 돔을 둘러싼 빛 길
    rover2(48, cz3 + 16); // 로버
    lampPost2(-30, cz3 + 34, 9); lampPost2(30, cz3 + 34, 9); lampPost2(-48, cz3 - 8, 11); lampPost2(46, cz3 - 4, 11); // 조명 기둥 4개
    landPad2(78, cz3 + 30, 16); // 오른쪽 착륙장
    if (!sc4) { const foilTank2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8, 20), mats2.foil); foilTank2.rotation.z = Math.PI / 2; put2(foilTank2, -78, 3.4, cz3 - 18); } // [변수] foilTank2: 금박 단열 저장 탱크(실사풍)
    else { [-1, 1].forEach((tw2) => { put2(new THREE.Mesh(new THREE.BoxGeometry(3, 26, 3), mats2.metal), tw2 * 30, 13, cz3 - 8); put2(new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), mats2.hazard), tw2 * 30, 1, cz3 - 8); put2(new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), mats2.beacon), tw2 * 30, 26.6, cz3 - 8); }); } // [변수] tw2: 왼쪽·오른쪽 / 산업형: 돔 양옆 감시탑
    [[-14, -60], [12, -66], [-24, -78], [26, -84], [-6, -90], [18, cz3 + 36], [-18, cz3 + 40], [30, -48]].forEach((rp2) => robot2(rp2[0], rp2[1])); // [변수] rp2: 로봇 위치 / 작업 로봇들
    const baseDish2 = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), mats2.white); // [변수] baseDish2: 안테나 접시
    baseDish2.rotation.x = -0.9; // 하늘로
    put2(baseDish2, 58, 7, cz3 - 20); // 놓기
    put2(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 7, 6), mats2.dark), 58, 3.5, cz3 - 20); // 받침
  } else if (typeId6 === 'standard') { // 표준: 큰 흰 돔 + 양옆 돔 + 통로 + 안테나
    dome2(0, cz3, 24, mats2.white); dome2(-50, cz3 - 6, 15, mats2.white); dome2(50, cz3 - 6, 15, mats2.white); // 돔 3개(크게)
    tube2(-35, cz3 - 4, -22, cz3 - 2); tube2(22, cz3 - 2, 35, cz3 - 4); // 통로
    const mast3 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 22, 6), mats2.dark); put2(mast3, 70, 11, cz3 + 6); // [변수] mast3: 안테나 기둥
    put2(new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5a4d })), 70, 22.5, cz3 + 6); // 빨간 표시등
    dressing2(cz3 + 24, 66); // 공통 장식
  } else if (typeId6 === 'heat') { // 내열·내압: 낮고 넓은 반사 외피 + 방열핀
    const heatShell2 = new THREE.Mesh(new THREE.CylinderGeometry(22, 40, 18, 4), mats2.silver); // [변수] heatShell2: 사각뿔대 외피
    heatShell2.rotation.y = Math.PI / 4; // 정면에 면이 오게
    put2(heatShell2, 0, 9, cz3); // 놓기
    for (let fn2 = -6; fn2 <= 6; fn2++) put2(new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, 9), mats2.metal), fn2 * 5, 7, cz3 + 36); // [변수] fn2: 앞쪽 방열핀 순번
    put2(new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 0.4), mats2.window), 0, 12, cz3 + 21); // 좁은 창
    const hsub2 = new THREE.Mesh(new THREE.CylinderGeometry(10, 18, 9, 4), mats2.silver); hsub2.rotation.y = Math.PI / 4; put2(hsub2, -60, 4.5, cz3 - 4); // [변수] hsub2: 옆 보조 외피
    tube2(-46, cz3 - 2, -28, cz3); // 통로
    blocks2(48, cz3 + 6, 6); // 차폐 블록
    dressing2(cz3 + 40, 72); // 공통 장식
  } else if (typeId6 === 'dust') { // 방진·저온: 큰 돔 2개 + 바람막이 벽 + 통풍구
    dome2(-24, cz3, 21, mats2.white); dome2(26, cz3 - 2, 21, mats2.white); tube2(-3, cz3, 5, cz3 - 1); // 돔 2개 + 통로
    [-74, 74].forEach((wx3) => { const wall2 = new THREE.Mesh(new THREE.BoxGeometry(4, 26, 84), mats2.regolith); wall2.rotation.z = wx3 < 0 ? 0.35 : -0.35; put2(wall2, wx3, 10, cz3); }); // [변수] wx3: 벽 x, wall2: 비스듬한 바람막이 벽
    for (let vt2 = 0; vt2 < 8; vt2++) put2(new THREE.Mesh(new THREE.BoxGeometry(3, 1.5, 1.5), mats2.dark), -42 + vt2 * 12, 6, cz3 + 21); // [변수] vt2: 필터 통풍구 순번
    dressing2(cz3 + 22, 56); // 공통 장식
  } else if (typeId6 === 'lavaTube') { // 용암동굴: 천장 구멍 + 둘레 블록 + 입구 돔 + 내려가는 빛 길
    const hole2 = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mats2.pit); // [변수] hole2: 동굴 천장 구멍(어둠)
    hole2.rotation.x = -Math.PI / 2; // 눕히기
    put2(hole2, 0, 0.3, cz3); // 놓기
    for (let pitIdx2 = 0; pitIdx2 < 26; pitIdx2++) { const ra4 = pitIdx2 / 26 * Math.PI * 2; put2(new THREE.Mesh(new THREE.BoxGeometry(4, 3.4, 4), mats2.regolith), Math.cos(ra4) * 33, 1.7, cz3 + Math.sin(ra4) * 33); } // [변수] pitIdx2: 둘레 블록 순번, ra4: 각도
    const crane2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 40), mats2.metal); put2(crane2, 0, 14, cz3); // [변수] crane2: 구멍 위를 가로지르는 승강 크레인 보
    [-1, 1].forEach((cs2) => put2(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 14, 6), mats2.metal), 0, 7, cz3 + cs2 * 20)); // [변수] cs2: 앞·뒤 / 크레인 기둥
    dome2(48, cz3 + 20, 13, mats2.white); dome2(-50, cz3 + 10, 11, mats2.white); // 입구 돔 2개
    glowPath2([[44, cz3 + 30], [20, cz3 + 20], [0, cz3]]); // 구멍 속으로 내려가는 빛 길
    dressing2(cz3 + 34, 62); // 공통 장식
  } else if (typeId6 === 'polarIce') { // 극지 얼음: 시추탑 + 탱크 + 얼음 + 돔
    const icePatch2 = new THREE.Mesh(new THREE.CircleGeometry(40, 32), mats2.ice); // [변수] icePatch2: 얼음 노출면
    icePatch2.rotation.x = -Math.PI / 2; put2(icePatch2, 16, 0.2, cz3 - 6); // 놓기
    for (let lp2 = 0; lp2 < 4; lp2++) { const leg3 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 40, 6), mats2.metal); leg3.rotation.z = (lp2 % 2 ? 1 : -1) * 0.12; leg3.rotation.x = (lp2 < 2 ? 1 : -1) * 0.12; put2(leg3, 16 + (lp2 % 2 ? -2.4 : 2.4), 20, cz3 - 6 + (lp2 < 2 ? 2.4 : -2.4)); } // [변수] lp2: 시추탑 다리 순번, leg3: 다리
    put2(new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), mats2.metal), 16, 39, cz3 - 6); // 시추탑 꼭대기
    put2(new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5a4d })), 16, 42.5, cz3 - 6); // 꼭대기 표시등
    [-30, -14].forEach((tx2) => { put2(new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 15, 16), mats2.white), tx2, 7.5, cz3 + 26); put2(new THREE.Mesh(new THREE.SphereGeometry(6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats2.white), tx2, 15, cz3 + 26); }); // [변수] tx2: 저장 탱크 x
    dome2(-52, cz3 - 16, 17, mats2.white); tube2(-36, cz3 - 10, -22, cz3 + 18); // 거주 돔 + 통로
    dressing2(cz3 + 30, 60); // 공통 장식
  } else if (typeId6 === 'mobile') { // 이동형: 바퀴 달린 큰 모듈 3칸 + 레일
    for (let rl2 = 0; rl2 < 2; rl2++) { const rail2 = new THREE.Mesh(new THREE.BoxGeometry(220, 0.5, 0.8), mats2.metal); put2(rail2, 0, 0.3, cz3 + 4 + rl2 * 12); } // [변수] rl2: 레일 순번, rail2: 레일
    for (let car2 = -1; car2 <= 1; car2++) { // [변수] car2: 차량 순번
      put2(new THREE.Mesh(new THREE.BoxGeometry(28, 11, 14), mats2.white), car2 * 32, 8.5, cz3 + 10); // 모듈
      put2(new THREE.Mesh(new THREE.BoxGeometry(18, 1.5, 0.4), mats2.window), car2 * 32, 10, cz3 + 17.2); // 창
      const roof2 = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 12), mats2.panel); put2(roof2, car2 * 32, 14.3, cz3 + 10); // [변수] roof2: 지붕 전지판
      for (let wl3 = 0; wl3 < 4; wl3++) { const whl2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.4, 14), mats2.dark); whl2.rotation.x = Math.PI / 2; put2(whl2, car2 * 32 + (wl3 < 2 ? -9 : 9), 2.4, cz3 + (wl3 % 2 ? 17 : 3)); } // [변수] wl3: 바퀴 순번, whl2: 바퀴
    } // 차량 끝
    dressing2(cz3 + 24, 56); // 공통 장식
  } else if (typeId6 === 'orbital') { // 궤도 정거장: 하늘에 떠 있는 고리형 정거장 + 땅의 착륙장
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(40, 4, 12, 56), mats2.white); // [변수] ring3: 고리
    ring3.rotation.x = 1.2; ring3.position.set(0, 72, cz3 - 70); bg2.add(ring3); // 하늘에 비스듬히(화면 안에 들어오는 높이)
    const hub2 = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 40, 12), mats2.metal); // [변수] hub2: 가운데 축
    hub2.rotation.x = 1.2 + Math.PI / 2; hub2.position.copy(ring3.position); bg2.add(hub2); // 고리와 수직
    [-1, 1].forEach((sd3) => { const wing2 = new THREE.Mesh(new THREE.BoxGeometry(34, 0.4, 14), mats2.panel); wing2.position.set(sd3 * 66, 72, cz3 - 70); bg2.add(wing2); }); // [변수] sd3: 왼쪽·오른쪽, wing2: 전지판 날개
    const pad2 = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 0.8, 32), mats2.metal); put2(pad2, 0, 0.4, cz3 + 10); // [변수] pad2: 땅의 왕복선 착륙장
    put2(new THREE.Mesh(new THREE.TorusGeometry(18, 0.4, 6, 40), mats2.glow), 0, 0.9, cz3 + 10).rotation.x = Math.PI / 2; // 착륙장 빛 테두리
    dressing2(cz3 + 32, 40); // 공통 장식
  } else if (typeId6 === 'ringMine') { // 고리 채굴: 떠 있는 큰 얼음 덩어리에 붙은 기지
    const chunk2 = new THREE.Mesh(new THREE.DodecahedronGeometry(30, 1), new THREE.MeshStandardMaterial({ color: 0xd9dfe4, roughness: 0.8, flatShading: true })); // [변수] chunk2: 고리 얼음 덩어리
    chunk2.position.set(0, 34, cz3); bg2.add(chunk2); // 하늘에 떠 있음
    mats2.chunk = chunk2.material; // 반투명 전환 목록에 포함
    const hab2 = new THREE.Mesh(new THREE.BoxGeometry(26, 10, 14), mats2.metal); // [변수] hab2: 거주 모듈
    hab2.position.set(0, 68, cz3); bg2.add(hab2); // 덩어리 위
    const habWin2 = new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, 0.4), mats2.window); habWin2.position.set(0, 69, cz3 + 7.2); bg2.add(habWin2); // [변수] habWin2: 창
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 36, 6), mats2.dark); // [변수] arm2: 채굴 팔
    arm2.rotation.z = 1.0; arm2.position.set(26, 58, cz3 + 8); bg2.add(arm2); // 비스듬히
    [[-56, 20, 8], [60, 46, 6], [-40, 62, 5], [44, 12, 7]].forEach((rk3) => { const bit2 = new THREE.Mesh(new THREE.DodecahedronGeometry(rk3[2], 0), mats2.chunk); bit2.position.set(rk3[0], rk3[1], cz3 + 10); bg2.add(bit2); }); // [변수] rk3: 작은 조각 [x, 높이, 크기], bit2: 주변 고리 조각
  } else if (typeId6 === 'aerostat') { // 부유형: 큰 기구 기지 + 옆 작은 보조 기구
    balloonBase2(14, false, 0, 1); balloonBase2(26, false, -78, 0.55); // 기구 2개
  } else if (typeId6 === 'cryoAerostat') { // 극저온 부유형
    balloonBase2(14, true, 0, 1); balloonBase2(26, true, -78, 0.55); // 단열 띠 기구 2개
  } // 종류 끝
  bg2.userData.mats = Object.values(mats2); // 반투명 전환에 쓸 재질 목록
  bg2.userData.mats.forEach((em2) => { if (em2.isMeshStandardMaterial) em2.envMapIntensity = 0.45; }); // [변수] em2: 재질 하나 / 주변 반사는 은은하게(너무 번쩍이지 않게)
  bg2.traverse((sh4) => { if (sh4.isMesh && !(sh4.material && sh4.material.isMeshBasicMaterial)) { sh4.castShadow = true; sh4.receiveShadow = true; } }); // [변수] sh4: 부품 하나 / 빛을 받는 부품은 그림자를 드리우고 받음(빛나는 부품은 제외)
  return bg2; // 완성
} // buildBaseModel2 끝

function setBaseGhost2(model2, ghost2) { // [함수] setBaseGhost2: 기지 모형을 반투명(건설 미리보기, 50%) 또는 불투명(건설 완료)으로 / [변수] model2: 기지 모형, ghost2: 반투명이면 true
  model2.userData.mats.forEach((gm2) => { // [변수] gm2: 재질 하나
    gm2.transparent = ghost2; // 투명 사용 여부
    gm2.opacity = ghost2 ? 0.5 : 1; // 50% 투명도
    gm2.depthWrite = !ghost2; // 반투명일 때는 뒤쪽 면도 비쳐 보이게
    gm2.needsUpdate = true; // 재질 다시 적용
  }); // 재질 끝
} // setBaseGhost2 끝
