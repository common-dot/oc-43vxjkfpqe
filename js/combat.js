// combat.js — 외계인 전투: 쓰레기를 줍다 보면 드물게 외계인(비행접시)이 나타나 전투 모드로 바뀜
// - 등장하면: 데이터 창·조준 표시를 모두 없애고, 화면 가운데에 빨간 경고(참고 그림의 'TARGET LOCKED-ON' 같은 긴박한 문구), 조준선 빨강
// - 좌클릭: 총 발사 / 위쪽 가로 체력 바 / 체력 0 → 외계인 사라지고 쓰레기 수거 모드로 자동 복귀
// - 외계인 공격: 크고 느린 빛 덩어리(충분히 보고 피할 수 있게)
// - 전투 모드에서는 FPS 게임처럼 빠릿하게 움직임(ship.js가 combatMode2를 보고 추진·속도·제동을 바꿈)
// - 전투 모드: 시점은 고정(상하·좌우 회전 없음), 우주선은 좌우(A/D)로만 이동, 외계인은 항상 화면 안에서 움직임
// - 조준선은 화면 가운데에 고정되지 않고 마우스를 따라 움직임(에임 연습 게임처럼)

// ================= 1. 상태·설정 =================
let combatMode2 = false; // [변수] combatMode2: 지금 전투 모드인지
const alienEvery2 = testMode2 ? [15, 30] : [160, 280]; // [변수] alienEvery2: 외계인이 나타나는 간격 [최소, 최대](초) — 정식: 수거 약 3~4분마다(한 판에 5~8번), 테스트 모드면 자주
let alienTimer2 = alienEvery2[0] + Math.random() * (alienEvery2[1] - alienEvery2[0]); // [변수] alienTimer2: 다음 외계인 등장까지 남은 시간(초)
const alienHpMax2 = 100; // [변수] alienHpMax2: 외계인 최대 체력
let alienHp2 = alienHpMax2; // [변수] alienHp2: 외계인 현재 체력
const alienRadius2 = 11; // [변수] alienRadius2: 외계인 맞는 범위(반지름, m)
const alienKeepDist2 = 170; // [변수] alienKeepDist2: 외계인이 우주선과 유지하려는 거리(m)
const alienFireEvery2 = 3.2; // [변수] alienFireEvery2: 외계인 공격 간격(초)
let alienFireTimer2 = 2; // [변수] alienFireTimer2: 다음 공격까지 남은 시간(초)
const orbSpeed2 = 32; // [변수] orbSpeed2: 외계인 공격(빛 덩어리) 속도(m/초) — 느리게
const orbRadius2 = 5; // [변수] orbRadius2: 빛 덩어리 크기(반지름, m) — 크게
const orbDamage2 = 12; // [변수] orbDamage2: 빛 덩어리에 맞으면 줄어드는 내구도
const shotSpeed2 = 700; // [변수] shotSpeed2: 내 총알 속도(m/초)
const shotDamage2 = 10; // [변수] shotDamage2: 내 총알 한 발 피해
const shotEvery2 = 0.16; // [변수] shotEvery2: 연사 간격(초)
let shotTimer2 = 0; // [변수] shotTimer2: 다음 발사까지 남은 시간(초)
let mouseHeld2 = false; // [변수] mouseHeld2: 왼쪽 버튼을 누르고 있는지(누르고 있으면 연사)
let debrisHeld2 = false; // [변수] debrisHeld2: 전투 때문에 주변 쓰레기를 치워 둔 상태인지(수거 모드로 돌아오면 다시 채움)
let warnTimer2 = 0; // [변수] warnTimer2: 화면 가운데 경고 문구가 떠 있는 남은 시간(초)
const combatPrepSec2 = 3; // [변수] combatPrepSec2: 외계인 등장 경고 후 전투가 시작되기까지 여유 시간(초)
let combatPrep2 = 0; // [변수] combatPrep2: 전투 시작까지 남은 여유 시간(초) — 이 동안 외계인 공격 없음, 좌클릭 무반응
const combatAfterSec2 = 3; // [변수] combatAfterSec2: 외계인을 물리친 뒤 경고 문구가 떠 있는 시간(초)
let combatAfter2 = 0; // [변수] combatAfter2: 격퇴 문구가 끝날 때까지 남은 시간(초) — 이 동안 데이터 창이 안 뜸
const shots2 = []; // [변수] shots2: 날아가는 내 총알 목록
const orbs2 = []; // [변수] orbs2: 날아오는 외계인 공격 목록
const alienNdc2 = new THREE.Vector2(0, 0.2); // [변수] alienNdc2: 외계인의 지금 화면 위치(-1~1, 가운데가 0)
const alienGoalNdc2 = new THREE.Vector2(0, 0.2); // [변수] alienGoalNdc2: 외계인이 옮겨 가려는 화면 위치(-1~1)
let alienGoalTimer2 = 0; // [변수] alienGoalTimer2: 다음 목표 위치를 고를 때까지 남은 시간(초)
let alienDistNow2 = alienKeepDist2; // [변수] alienDistNow2: 지금 외계인과의 거리(m) — 등장할 때 멀리서 다가옴
let aimX2 = window.innerWidth / 2; // [변수] aimX2: 조준선의 화면 x(px) — 마우스를 따라 움직임
let aimY2 = window.innerHeight / 2; // [변수] aimY2: 조준선의 화면 y(px)
const aimSens2 = 1.0; // [변수] aimSens2: 조준선 이동 배율(감도 0.002일 때 마우스 1px = 조준선 1px)
const reticleEl2 = document.getElementById('reticle2'); // [변수] reticleEl2: 조준선 요소(전투 중 마우스 위치로 옮김)

const combatWarn2 = document.getElementById('combatWarn2'); // [변수] combatWarn2: 화면 가운데 경고 문구
const combatWarnMain2 = document.getElementById('combatWarnMain2'); // [변수] combatWarnMain2: 경고 문구 큰 줄
const combatWarnSub2 = document.getElementById('combatWarnSub2'); // [변수] combatWarnSub2: 경고 문구 작은 줄
const alienHpBox2 = document.getElementById('alienHp2'); // [변수] alienHpBox2: 위쪽 가로 체력 바 전체
const alienHpFill2 = document.getElementById('alienHpFill2'); // [변수] alienHpFill2: 체력 바 채움
const alienHpText2 = document.getElementById('alienHpText2'); // [변수] alienHpText2: 체력 숫자

// ================= 2. 외계인 모형(가장 흔한 모습: 비행접시 + 유리 돔 안의 회색 외계인) =================
function buildAlien2() { // [함수] buildAlien2: 외계인 모형 만들기
  const ag2 = new THREE.Group(); // [변수] ag2: 외계인 전체 묶음
  const hullMat3 = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.8, roughness: 0.3, emissive: 0x111418 }); // [변수] hullMat3: 접시 금속 재질
  const disc2 = new THREE.Mesh(new THREE.SphereGeometry(12, 40, 16), hullMat3); // [변수] disc2: 납작한 접시 몸체
  disc2.scale.set(1, 0.28, 1); // 납작하게
  ag2.add(disc2); // 추가
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.8, 8, 48), new THREE.MeshStandardMaterial({ color: 0x5c636b, metalness: 0.9, roughness: 0.4 })); // [변수] rim2: 가장자리 테
  rim2.rotation.x = Math.PI / 2; // 눕히기
  ag2.add(rim2); // 추가
  for (let lt2 = 0; lt2 < 10; lt2++) { const lamp2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshBasicMaterial({ color: lt2 % 2 ? 0x66ff66 : 0xff3355 })); lamp2.position.set(Math.cos(lt2 / 10 * Math.PI * 2) * 11.6, -0.3, Math.sin(lt2 / 10 * Math.PI * 2) * 11.6); ag2.add(lamp2); } // [변수] lt2: 불빛 순번, lamp2: 가장자리 불빛
  const dome3 = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 })); // [변수] dome3: 유리 돔
  dome3.position.y = 2.6; // 접시 위
  ag2.add(dome3); // 추가
  const skin2 = new THREE.MeshStandardMaterial({ color: 0x9fb39a, roughness: 0.7 }); // [변수] skin2: 회녹색 외계인 피부
  const alienHead2 = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14), skin2); // [변수] alienHead2: 큰 머리
  alienHead2.scale.set(1, 1.25, 0.95); // 위로 길쭉한 머리
  alienHead2.position.set(0, 5.2, 0); // 돔 안
  ag2.add(alienHead2); // 추가
  [-1, 1].forEach((es2) => { const eye2 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.3 })); eye2.scale.set(1, 0.6, 0.5); eye2.rotation.z = es2 * -0.5; eye2.position.set(es2 * 0.95, 5.1, 2.0); ag2.add(eye2); }); // [변수] es2: 왼쪽·오른쪽, eye2: 크고 검은 아몬드 눈
  const alienBody2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 2, 10), skin2); // [변수] alienBody2: 가는 몸통
  alienBody2.position.y = 3.2; // 머리 아래
  ag2.add(alienBody2); // 추가
  const glow3 = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: 0x66ff99, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); // [변수] glow3: 아래쪽 빛
  glow3.rotation.x = Math.PI / 2; // 눕히기
  glow3.position.y = -3.3; // 접시 아래
  ag2.add(glow3); // 추가
  ag2.visible = false; // 처음엔 숨김
  scene2.add(ag2); // 장면에 추가
  return ag2; // 결과
} // buildAlien2 끝
const alien2 = buildAlien2(); // [변수] alien2: 외계인(한 마리를 재사용)

// ================= 2-1. 화면 범위·조준선 =================
function aimArea2() { // [함수] aimArea2: 조준선·외계인이 머물 수 있는 화면 영역(위쪽 체력 바 아래 ~ 조작부 위, px)
  const ar2 = { x0: 30, x1: window.innerWidth - 30, y0: 80, y1: window.innerHeight - Math.max(window.innerHeight * 0.27, 200) - 30 }; // [변수] ar2: 왼쪽·오른쪽·위·아래 한계
  return ar2; // 결과
} // aimArea2 끝

function placeReticle2() { // [함수] placeReticle2: 조준선을 마우스 위치(aimX2, aimY2)로 옮기기
  reticleEl2.style.left = aimX2 + 'px'; // 가로 위치
  reticleEl2.style.top = aimY2 + 'px'; // 세로 위치
} // placeReticle2 끝

function pickAlienGoal2() { // [함수] pickAlienGoal2: 외계인이 다음에 옮겨 갈 화면 위치를 무작위로 고르기(화면 밖으로 안 나가게 여유를 둠)
  const ag3 = aimArea2(); // [변수] ag3: 화면 영역
  const ndcX2 = ((ag3.x0 + 80) + Math.random() * Math.max(0, (ag3.x1 - 80) - (ag3.x0 + 80))) / window.innerWidth * 2 - 1; // [변수] ndcX2: 목표 화면 x(-1~1) — 양옆 80px 여유
  const ndcY2 = 1 - ((ag3.y0 + 60) + Math.random() * Math.max(0, (ag3.y1 - 60) - (ag3.y0 + 60))) / window.innerHeight * 2; // [변수] ndcY2: 목표 화면 y(-1~1) — 위아래 60px 여유
  alienGoalNdc2.set(ndcX2, ndcY2); // 목표 기록
  alienGoalTimer2 = 1.2 + Math.random() * 1.3; // 1.2~2.5초 뒤 다시 고름
} // pickAlienGoal2 끝

// ================= 3. 총알·빛 덩어리 =================
const boltTex2 = makeCanvasTexture2(128, 128, (bc6, bw6, bh6) => { const bg5 = bc6.createRadialGradient(bw6 / 2, bh6 / 2, 0, bw6 / 2, bh6 / 2, bw6 / 2); bg5.addColorStop(0, 'rgba(255,255,255,1)'); bg5.addColorStop(0.2, 'rgba(255,246,200,0.9)'); bg5.addColorStop(0.5, 'rgba(255,220,130,0.3)'); bg5.addColorStop(1, 'rgba(0,0,0,0)'); bc6.fillStyle = bg5; bc6.fillRect(0, 0, bw6, bh6); }); // [변수] boltTex2: 총알 빛 번짐 그림(가운데 하얗고 바깥 연노랑) / [변수] bc6: 붓, bw6·bh6: 크기, bg5: 원형 그라데이션
const boltCoreGeo2 = new THREE.CylinderGeometry(0.04, 0.04, 7, 6); // [변수] boltCoreGeo2: 총알 한가운데 하얗게 타는 가는 심
boltCoreGeo2.rotateX(Math.PI / 2); // 앞뒤로 길게
const boltCoreMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff }); // [변수] boltCoreMat2: 심 재질(새하얀 색 — 빛 번짐 효과로 눈부시게 보임)
const boltGlowGeo2 = new THREE.CylinderGeometry(0.13, 0.13, 8, 10, 1, true); // [변수] boltGlowGeo2: 심을 감싸는 굵은 빛 기둥
boltGlowGeo2.rotateX(Math.PI / 2); // 앞뒤로 길게
const boltGlowMat2 = new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }); // [변수] boltGlowMat2: 연노랑 빛 기둥(겹치면 더 밝아짐)
const boltTrailGeo2 = new THREE.CylinderGeometry(0.1, 0, 10, 8, 1, true); // [변수] boltTrailGeo2: 뒤로 가늘어지며 사라지는 꼬리(앞쪽이 굵음)
boltTrailGeo2.rotateX(Math.PI / 2); // 굵은 쪽이 앞(+z), 가는 쪽이 뒤(-z)로
boltTrailGeo2.translate(0, 0, -5); // 꼬리가 총알 뒤쪽으로 뻗게
const boltTrailMat2 = new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }); // [변수] boltTrailMat2: 꼬리 재질(옅은 연노랑)
const boltHeadMat2 = new THREE.SpriteMaterial({ map: boltTex2, color: 0xfff6c8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); // [변수] boltHeadMat2: 총알 머리의 둥근 빛
const boltFx2 = []; // [변수] boltFx2: 발사 섬광·명중 불꽃 효과 목록 { obj 물체, life 남은 시간, max 처음 시간, grow 커지는 속도, vel 날아가는 속도 }
const plasmaTex2 = makeCanvasTexture2(128, 128, (pc5, pw6, ph6) => { const pg4 = pc5.createRadialGradient(pw6 / 2, ph6 / 2, 0, pw6 / 2, ph6 / 2, pw6 / 2); pg4.addColorStop(0, 'rgba(255,255,255,1)'); pg4.addColorStop(0.18, 'rgba(210,255,190,0.9)'); pg4.addColorStop(0.45, 'rgba(90,255,80,0.35)'); pg4.addColorStop(1, 'rgba(0,0,0,0)'); pc5.fillStyle = pg4; pc5.fillRect(0, 0, pw6, ph6); }); // [변수] plasmaTex2: 플라즈마 빛 번짐 그림(가운데 하얗고 바깥 초록) / [변수] pc5: 붓, pw6·ph6: 크기, pg4: 원형 그라데이션
const plasmaCoreMat2 = new THREE.MeshBasicMaterial({ color: 0xf2ffe6 }); // [변수] plasmaCoreMat2: 하얗게 타는 중심(빛 번짐 효과로 눈부심)
const plasmaShellMat2 = new THREE.MeshBasicMaterial({ color: 0x6dff4f, wireframe: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }); // [변수] plasmaShellMat2: 지직거리는 전기 껍질(그물 모양, 돌아감)
const plasmaGlowMat2 = new THREE.SpriteMaterial({ map: plasmaTex2, color: 0xb8ff9e, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); // [변수] plasmaGlowMat2: 플라즈마 둘레 빛
const plasmaTrailMats2 = [0.55, 0.4, 0.28, 0.18, 0.1].map((tm2) => new THREE.SpriteMaterial({ map: plasmaTex2, color: 0x7dff6a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: tm2 })); // [변수] plasmaTrailMats2: 꼬리 빛 재질(뒤로 갈수록 옅게) / [변수] tm2: 진하기
const combatTmp2 = new THREE.Vector3(); // [변수] combatTmp2: 계산용 임시 벡터

function spawnBoltFx2(bfKind2, bfPos2) { // [함수] spawnBoltFx2: 총알 효과 만들기 — 'flash' 발사 섬광 / 'hit' 명중 폭발·불꽃 / [변수] bfKind2: 효과 종류, bfPos2: 위치
  const flashSp2 = new THREE.Sprite(boltHeadMat2.clone()); // [변수] flashSp2: 둥근 빛(섬광·명중 폭발 공통, 재질은 따로 복사해 서서히 사라지게)
  flashSp2.position.copy(bfPos2); // 위치
  flashSp2.scale.setScalar(bfKind2 === 'hit' ? 9 : 1); // 처음 크기(명중 폭발은 크게 — 외계인이 200 m 넘게 떨어져 있어서, 총구 섬광은 작게)
  scene2.add(flashSp2); // 장면에 추가
  boltFx2.push({ obj: flashSp2, life: bfKind2 === 'hit' ? 0.3 : 0.07, max: bfKind2 === 'hit' ? 0.3 : 0.07, grow: bfKind2 === 'hit' ? 45 : 8, vel: null }); // 효과 목록에 추가(명중은 0.3초, 섬광은 0.07초)
  if (bfKind2 !== 'hit') return; // 섬광은 여기까지
  for (let sparkN2 = 0; sparkN2 < 10; sparkN2++) { // [변수] sparkN2: 불꽃 조각 순번(10개)
    const hitSp2 = new THREE.Sprite(boltHeadMat2.clone()); // [변수] hitSp2: 사방으로 튀는 작은 불꽃
    hitSp2.position.copy(bfPos2); // 명중 지점에서 출발
    hitSp2.scale.setScalar(2 + Math.random() * 1.5); // 불꽃 크기(멀리서도 보이게)
    scene2.add(hitSp2); // 장면에 추가
    boltFx2.push({ obj: hitSp2, life: 0.35, max: 0.35, grow: -4, vel: new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 40) }); // 효과 목록에 추가(무작위 방향으로 튐, 점점 작아짐)
  } // 불꽃 끝
} // spawnBoltFx2 끝

function updateBoltFx2(fxStep2) { // [함수] updateBoltFx2: 발사 섬광·명중 불꽃 움직이고 서서히 없애기 / [변수] fxStep2: 프레임 시간
  for (let fxI2 = boltFx2.length - 1; fxI2 >= 0; fxI2--) { // [변수] fxI2: 효과 순번(뒤에서부터)
    const fxItem2 = boltFx2[fxI2]; // [변수] fxItem2: 효과 하나
    fxItem2.life -= fxStep2; // 남은 시간 줄이기
    if (fxItem2.vel) fxItem2.obj.position.addScaledVector(fxItem2.vel, fxStep2); // 불꽃은 날아감
    fxItem2.obj.scale.addScalar(fxItem2.grow * fxStep2); // 커지거나(섬광·폭발) 작아짐(불꽃)
    fxItem2.obj.material.opacity = Math.max(0, fxItem2.life / fxItem2.max); // 점점 투명하게
    if (fxItem2.life <= 0 || fxItem2.obj.scale.x <= 0.05) { scene2.remove(fxItem2.obj); fxItem2.obj.material.dispose(); boltFx2.splice(fxI2, 1); } // 다 되면 없앰
  } // 효과 끝
} // updateBoltFx2 끝

function fireShot2() { // [함수] fireShot2: 내 총알 한 발 발사(조준선 방향)
  const sm2 = new THREE.Group(); // [변수] sm2: 총알(심 + 빛 기둥 + 꼬리 + 머리 빛 묶음)
  const boltCore2 = new THREE.Mesh(boltCoreGeo2, boltCoreMat2); // [변수] boltCore2: 하얀 심
  const boltGlow2 = new THREE.Mesh(boltGlowGeo2, boltGlowMat2); // [변수] boltGlow2: 연노랑 빛 기둥
  const boltTrail2 = new THREE.Mesh(boltTrailGeo2, boltTrailMat2); // [변수] boltTrail2: 뒤로 사라지는 꼬리
  const boltHead2 = new THREE.Sprite(boltHeadMat2); // [변수] boltHead2: 앞쪽 끝의 둥근 빛
  boltHead2.position.z = 3.5; // 총알 앞 끝에 놓기
  boltHead2.scale.setScalar(0.9); // 크기
  sm2.add(boltCore2, boltGlow2, boltTrail2, boltHead2); // 묶기
  const aimNdcX2 = aimX2 / window.innerWidth * 2 - 1; // [변수] aimNdcX2: 조준선 화면 x(-1~1)
  const aimNdcY2 = 1 - aimY2 / window.innerHeight * 2; // [변수] aimNdcY2: 조준선 화면 y(-1~1)
  const dir4 = new THREE.Vector3(aimNdcX2, aimNdcY2, 0.5).unproject(camera2).sub(camera2.position).normalize(); // [변수] dir4: 조준 방향(조준선이 가리키는 곳)
  sm2.position.copy(camera2.position).addScaledVector(dir4, 12).add(new THREE.Vector3(0, -1.2, 0).applyQuaternion(camera2.quaternion)); // 조종석 조금 아래 앞(12 m)에서 출발 — 너무 가까우면 화면을 가리는 굵은 빛줄기로 보임
  sm2.lookAt(combatTmp2.copy(sm2.position).add(dir4)); // 총알 앞쪽(+z)이 날아갈 방향을 향하게(꼬리는 뒤로)
  spawnBoltFx2('flash', sm2.position); // 총구 섬광
  sm2.userData.dir = dir4; // 날아갈 방향
  sm2.userData.life = 1.2; // 남은 수명(초)
  scene2.add(sm2); // 추가
  shots2.push(sm2); // 목록에 추가
} // fireShot2 끝

function fireOrb2() { // [함수] fireOrb2: 외계인 공격 — 지금 우주선 위치를 향해 크고 느린 빛 덩어리
  const om2 = new THREE.Mesh(new THREE.SphereGeometry(orbRadius2 * 0.42, 16, 12), plasmaCoreMat2); // [변수] om2: 플라즈마 탄(하얀 중심)
  const orbShell2 = new THREE.Mesh(new THREE.IcosahedronGeometry(orbRadius2 * 0.95, 1), plasmaShellMat2); // [변수] orbShell2: 전기 껍질(돌아가며 지직거림)
  om2.add(orbShell2); // 껍질 붙이기
  const orbGlow2 = new THREE.Sprite(plasmaGlowMat2); // [변수] orbGlow2: 둘레 빛(맥박처럼 커졌다 작아짐)
  orbGlow2.scale.setScalar(orbRadius2 * 4.2); // 크기
  om2.add(orbGlow2); // 붙이기
  om2.position.copy(alien2.position); // 외계인에서 출발
  om2.userData.dir = camera2.position.clone().sub(alien2.position).normalize(); // 쏜 순간의 내 위치(조종석)를 향해 곧장 날아옴(좌우로 움직이면 피할 수 있음)
  plasmaTrailMats2.forEach((trm2, ti3) => { const trl2 = new THREE.Sprite(trm2); trl2.scale.setScalar(orbRadius2 * (2.6 - ti3 * 0.4)); trl2.position.copy(om2.userData.dir).multiplyScalar(-orbRadius2 * 1.1 * (ti3 + 1)); om2.add(trl2); }); // [변수] trm2: 꼬리 재질, ti3: 꼬리 순번, trl2: 꼬리 빛 / 날아온 쪽으로 점점 옅어지는 꼬리
  om2.userData.age = 0; // 나이(맥박 효과용)
  om2.userData.life = 12; // 남은 수명(초)
  scene2.add(om2); // 추가
  orbs2.push(om2); // 목록에 추가
} // fireOrb2 끝

function clearProjectiles2() { // [함수] clearProjectiles2: 총알·빛 덩어리 모두 없애기
  shots2.forEach((cs3) => scene2.remove(cs3)); // [변수] cs3: 총알 하나
  orbs2.forEach((co2) => scene2.remove(co2)); // [변수] co2: 빛 덩어리 하나
  shots2.length = 0; // 목록 비우기
  orbs2.length = 0; // 목록 비우기
  boltFx2.forEach((fxDone2) => { scene2.remove(fxDone2.obj); fxDone2.obj.material.dispose(); }); // [변수] fxDone2: 효과 하나 / 남은 섬광·불꽃도 없애기
  boltFx2.length = 0; // 효과 목록 비우기
} // clearProjectiles2 끝

// ================= 4. 전투 시작·끝 =================
function showCombatWarn2(main3, sub3, sec2) { // [함수] showCombatWarn2: 화면 가운데 경고 문구 띄우기 / [변수] main3: 큰 줄, sub3: 작은 줄, sec2: 띄울 시간(초)
  combatWarnMain2.textContent = main3; // 큰 줄
  combatWarnSub2.textContent = sub3; // 작은 줄
  warnTimer2 = sec2; // 시간
  combatWarn2.style.display = 'flex'; // 보이기
} // showCombatWarn2 끝

function startCombat2() { // [함수] startCombat2: 외계인 등장 → 전투 모드
  combatMode2 = true; // 전투 모드
  alienHp2 = alienHpMax2; // 체력 가득
  while (activeDebris2.length > 0) recycleDebris2(activeDebris2.length - 1); // 앞에 있던 쓰레기 모두 치우기(전투 중에는 안 보임) (debris_spawn.js)
  debrisHeld2 = true; // 치워 둔 상태
  combatPrep2 = combatPrepSec2; // 3초 여유(경고만 뜨고 공격·사격 없음)
  combatAfter2 = 0; // 격퇴 문구 시간 초기화
  alienFireTimer2 = 2.5; // 첫 공격까지 여유
  alienNdc2.set(0, 0.25); // 화면 가운데 조금 위에서 등장
  pickAlienGoal2(); // 첫 이동 목표
  alienDistNow2 = alienKeepDist2 + 90; // 멀리서 다가옴
  pendingYaw2 = 0; // 남은 좌우 회전 없앰(시점 고정)
  pendingPitch2 = 0; // 남은 상하 회전 없앰(시점 고정)
  aimX2 = window.innerWidth / 2; // 조준선을 화면 가운데에서 시작
  aimY2 = window.innerHeight / 2; // 조준선을 화면 가운데에서 시작
  placeReticle2(); // 조준선 위치 반영
  alien2.visible = true; // 보이기
  exactTarget2 = null; // 쓰레기 조준 해제(마우스가 쓰레기에 있어도)
  scannedTarget2 = null; // 데이터 대상 해제
  typedTarget2 = null; // 타이핑 대상 해제
  scanPanel2.style.display = 'none'; // 쓰레기 데이터 숨김
  planetPanel2.style.display = 'none'; // 행성 정보 숨김
  planetShown2 = null; // 행성 조준 해제
  landPrompt2.style.display = 'none'; // 착륙 팝업 숨김
  lockBox2.style.display = 'none'; // 육각형 숨김
  alienHpBox2.style.display = 'block'; // 체력 바 보이기
  showCombatWarn2('WARNING · ALIEN INVASION', '외계인 침공 — 전투 모드 전환', combatPrepSec2); // 긴박한 경고
} // startCombat2 끝

function endCombat2(won2) { // [함수] endCombat2: 전투 끝 → 쓰레기 수거 모드로 / [변수] won2: 외계인을 물리쳤으면 true
  combatMode2 = false; // 전투 모드 끝
  alien2.visible = false; // 외계인 숨김
  clearProjectiles2(); // 총알·빛 덩어리 정리
  alienHpBox2.style.display = 'none'; // 체력 바 숨김
  mouseHeld2 = false; // 연사 멈춤
  reticleEl2.style.left = ''; // 조준선을 다시 화면 가운데로(base.css 값)
  reticleEl2.style.top = ''; // 조준선을 다시 화면 가운데로
  alienTimer2 = alienEvery2[0] + Math.random() * (alienEvery2[1] - alienEvery2[0]); // 다음 등장까지 다시 기다림
  if (won2) { showCombatWarn2('TARGET ELIMINATED', '외계인 격퇴 — 쓰레기 수거 모드 복귀', combatAfterSec2); combatAfter2 = combatAfterSec2; } // 이겼으면 3초 알림(끝난 뒤 데이터 창이 다시 뜸)
  else { warnTimer2 = 0; combatWarn2.style.display = 'none'; } // 아니면 문구도 닫기
} // endCombat2 끝

// ================= 5. 입력(좌클릭 발사) =================
document.addEventListener('mousedown', (e16) => { if (e16.button === 0 && combatMode2 && combatPrep2 <= 0) mouseHeld2 = true; }); // [변수] e16: 마우스 이벤트 / 전투 중 왼쪽 버튼 누름 → 연사 시작(여유 시간에는 무반응)
document.addEventListener('mouseup', (e17) => { if (e17.button === 0) mouseHeld2 = false; }); // [변수] e17: 마우스 이벤트 / 떼면 멈춤
document.addEventListener('mousemove', (e18) => { // [변수] e18: 마우스 이동 이벤트 / 전투 중에는 시점 대신 조준선이 움직임
  if (!combatMode2 || document.pointerLockElement !== document.body) return; // 전투 중·게임 중이 아니면 무시
  const ar3 = aimArea2(); // [변수] ar3: 조준선이 움직일 수 있는 영역
  aimX2 = Math.min(ar3.x1, Math.max(ar3.x0, aimX2 + e18.movementX * aimSens2 * sensitivity2 / 0.002)); // 가로 이동(감도 슬라이더 반영, 영역 안으로)
  aimY2 = Math.min(ar3.y1, Math.max(ar3.y0, aimY2 + e18.movementY * aimSens2 * sensitivity2 / 0.002)); // 세로 이동(영역 안으로)
  placeReticle2(); // 조준선 옮기기
}); // 마우스 이동 끝

// ================= 6. 매 프레임 =================
function updateCombat2(cbStep2) { // [함수] updateCombat2: 외계인 등장 타이머·전투 진행(우주 비행 중, 게임 중일 때) / [변수] cbStep2: 프레임 시간
  if (!combatMode2) { // 평소(쓰레기 수거)
    const zoneHere2 = zoneAt2(ship2.position); // [변수] zoneHere2: 지금 궤도
    if (zoneHere2 && zoneLeft2(zoneHere2.id) > 0) alienTimer2 -= cbStep2; // 쓰레기가 남은 궤도에서 줍는 동안만 시간이 흐름
    if (alienTimer2 <= 0) startCombat2(); // 시간이 되면 외계인 등장
    return; // 끝
  } // 평소 끝
  alienGoalTimer2 -= cbStep2; // 목표 시간
  if (alienGoalTimer2 <= 0 || alienNdc2.distanceTo(alienGoalNdc2) < 0.03) pickAlienGoal2(); // 시간이 되거나 도착하면 새 목표
  alienNdc2.lerp(alienGoalNdc2, 1 - Math.exp(-1.6 * cbStep2)); // 화면 안에서 부드럽게 이동(에임 연습 과녁처럼)
  alienDistNow2 += (alienKeepDist2 - alienDistNow2) * (1 - Math.exp(-1.2 * cbStep2)); // 정해진 거리까지 다가옴
  const halfH2 = alienDistNow2 * Math.tan(THREE.MathUtils.degToRad(camera2.fov / 2)); // [변수] halfH2: 그 거리에서 화면 세로 절반 길이(m)
  combatTmp2.set(alienNdc2.x * halfH2 * camera2.aspect, alienNdc2.y * halfH2, -alienDistNow2).applyQuaternion(ship2.quaternion).add(ship2.position); // 화면 위치 → 실제 위치(시점이 고정이라 항상 화면 안)
  alien2.position.copy(combatTmp2); // 외계인 위치
  alien2.rotation.y += cbStep2 * 2.5; // 접시 회전
  if (combatPrep2 > 0) { combatPrep2 = Math.max(0, combatPrep2 - cbStep2); mouseHeld2 = false; return; } // 여유 시간: 외계인은 다가오기만 하고 공격·사격 없음
  alienFireTimer2 -= cbStep2; // 공격 시간
  if (alienFireTimer2 <= 0) { fireOrb2(); alienFireTimer2 = alienFireEvery2; } // 공격
  shotTimer2 = Math.max(0, shotTimer2 - cbStep2); // 연사 간격
  if (mouseHeld2 && shotTimer2 <= 0) { fireShot2(); shotTimer2 = shotEvery2; } // 좌클릭 누르고 있으면 발사
  updateBoltFx2(cbStep2); // 발사 섬광·명중 불꽃 진행
  for (let si3 = shots2.length - 1; si3 >= 0; si3--) { // [변수] si3: 총알 순번(뒤에서부터)
    const shotOne2 = shots2[si3]; // [변수] shotOne2: 총알
    const before3 = shotOne2.position.clone(); // [변수] before3: 이동 전 위치
    shotOne2.position.addScaledVector(shotOne2.userData.dir, shotSpeed2 * cbStep2); // 이동
    shotOne2.userData.life -= cbStep2; // 수명
    const shotSeg2 = new THREE.Line3(before3, shotOne2.position); // [변수] shotSeg2: 이번 프레임에 지나간 선분(빠른 총알도 놓치지 않게)
    const hitPt2 = new THREE.Vector3(); // [변수] hitPt2: 선분에서 외계인과 가장 가까운 점
    shotSeg2.closestPointToPoint(alien2.position, true, hitPt2); // 가장 가까운 점 찾기
    if (hitPt2.distanceTo(alien2.position) < alienRadius2) { // 맞음
      alienHp2 = Math.max(0, alienHp2 - shotDamage2); // 체력 감소
      alien2.scale.setScalar(1.08); // 맞으면 살짝 커졌다가
      spawnBoltFx2('hit', hitPt2); // 명중 지점에 폭발 빛 + 사방으로 튀는 불꽃
      scene2.remove(shotOne2); shots2.splice(si3, 1); // 총알 없앰
      continue; // 다음
    } // 맞음 끝
    if (shotOne2.userData.life <= 0) { scene2.remove(shotOne2); shots2.splice(si3, 1); } // 수명이 다하면 없앰
  } // 총알 끝
  alien2.scale.lerp(combatTmp2.set(1, 1, 1), 1 - Math.exp(-10 * cbStep2)); // 원래 크기로
  for (let oi2 = orbs2.length - 1; oi2 >= 0; oi2--) { // [변수] oi2: 빛 덩어리 순번
    const orbOne2 = orbs2[oi2]; // [변수] orbOne2: 빛 덩어리
    orbOne2.position.addScaledVector(orbOne2.userData.dir, orbSpeed2 * cbStep2); // 느리게 이동
    orbOne2.userData.age += cbStep2; // 나이
    orbOne2.children[0].rotation.x += cbStep2 * 4.1; orbOne2.children[0].rotation.y += cbStep2 * 3.3; // 전기 껍질 돌리기
    orbOne2.children[0].scale.setScalar(1 + 0.12 * Math.sin(orbOne2.userData.age * 31)); // 껍질 지직거림
    orbOne2.children[1].scale.setScalar(orbRadius2 * (4.2 + 0.6 * Math.sin(orbOne2.userData.age * 9))); // 둘레 빛 맥박
    orbOne2.userData.life -= cbStep2; // 수명
    if (orbOne2.position.distanceTo(ship2.position) < orbRadius2 + shipRadius2) { // 우주선에 맞음
      if (!shieldActive2()) { hull2 = Math.max(0, hull2 - orbDamage2); startShake2(0.03, 0.5); } // 보호막이 없으면 내구도 감소 + 크게 흔들림 (skills.js·effects.js)
      scene2.remove(orbOne2); orbs2.splice(oi2, 1); // 없앰
      continue; // 다음
    } // 맞음 끝
    if (orbOne2.userData.life <= 0) { scene2.remove(orbOne2); orbs2.splice(oi2, 1); } // 수명이 다하면 없앰
  } // 빛 덩어리 끝
  alienHpFill2.style.width = (alienHp2 / alienHpMax2 * 100).toFixed(1) + '%'; // 체력 바
  alienHpText2.textContent = `${Math.ceil(alienHp2)} / ${alienHpMax2}`; // 체력 숫자
  if (alienHp2 <= 0) endCombat2(true); // 체력 0 → 외계인 사라짐, 수거 모드로
} // updateCombat2 끝

function updateCombatHud2(chStep2) { // [함수] updateCombatHud2: 경고 문구 시간·조준선 색·외계인 표시(매 프레임, 일시정지 중에도) / [변수] chStep2: 프레임 시간
  warnTimer2 = Math.max(0, warnTimer2 - chStep2); // 경고 시간
  if (warnTimer2 <= 0) combatWarn2.style.display = 'none'; // 시간이 다 되면 숨김
  combatAfter2 = Math.max(0, combatAfter2 - chStep2); // 격퇴 문구 시간
  if (debrisHeld2 && !combatHideData2() && landState2 === 'space') { // 수거 모드로 돌아왔으면
    debrisHeld2 = false; // 치워 둔 상태 끝
    for (let rf3 = 0; rf3 < Math.round(debrisTarget2 * zoneDensityAt2(ship2.position)); rf3++) spawnDebris2(safeStart2, spawnRadius2); // [변수] rf3: 다시 채우기 순번 / 주변 쓰레기 다시 그리기 (debris_spawn.js)
  } // 다시 채우기 끝
  document.body.classList.toggle('combat2', combatMode2 && combatPrep2 <= 0 && landState2 === 'space' && !gameOver2); // 전투 모드 표시(조준선 빨강·체력 바 — hud.css), 여유 시간이 끝난 뒤부터
  document.body.classList.toggle('combatWait2', (combatMode2 && combatPrep2 > 0 || combatAfter2 > 0) && landState2 === 'space' && !gameOver2); // 전투 시작 전 3초·수거 모드 복귀 전 3초: 조준선 숨김(hud.css)
  document.body.classList.toggle('combatHide2', combatHideData2() && landState2 === 'space' && !gameOver2); // 데이터 창 숨김(등장 경고 ~ 격퇴 문구 끝까지)
} // updateCombatHud2 끝

function drawAlienMarker2(ctx3, cw3, ch3) { // [함수] drawAlienMarker2: 외계인 위치 표시(화면 안: 빨간 꺾쇠, 화면 밖: 가장자리 화살표) — skills.js의 캔버스에 그림 / [변수] ctx3: 붓, cw3·ch3: 화면 크기
  if (!combatMode2) return; // 전투 중이 아니면 끝
  const ap2 = alien2.position.clone().project(camera2); // [변수] ap2: 화면 좌표(-1~1)
  const ax3 = (ap2.x * 0.5 + 0.5) * cw3; // [변수] ax3: 화면 x
  const ay3 = (-ap2.y * 0.5 + 0.5) * ch3; // [변수] ay3: 화면 y
  ctx3.strokeStyle = '#ff3b3b'; ctx3.fillStyle = '#ff3b3b'; ctx3.lineWidth = 2; ctx3.globalAlpha = 1; // 빨강
  const bottom4 = ch3 - Math.max(ch3 * 0.27, 200) - 30; // [변수] bottom4: 조작부 위 한계
  if (ap2.z < 1 && ax3 > 40 && ax3 < cw3 - 40 && ay3 > 90 && ay3 < bottom4) { // 화면 안
    const dist5 = alien2.position.distanceTo(camera2.position); // [변수] dist5: 거리
    const rpx2 = Math.max(26, alienRadius2 / (dist5 * Math.tan(THREE.MathUtils.degToRad(camera2.fov / 2))) * (ch3 / 2) * 1.4); // [변수] rpx2: 화면에서 외계인 크기(px)
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((cn2) => { ctx3.beginPath(); ctx3.moveTo(ax3 + cn2[0] * rpx2, ay3 + cn2[1] * rpx2 * 0.55); ctx3.lineTo(ax3 + cn2[0] * rpx2, ay3 + cn2[1] * rpx2); ctx3.lineTo(ax3 + cn2[0] * rpx2 * 0.55, ay3 + cn2[1] * rpx2); ctx3.stroke(); }); // [변수] cn2: 모서리 방향 / 네 모서리 꺾쇠
    ctx3.font = '12px Consolas, monospace'; ctx3.fillText(`HOSTILE ${toAU2(Math.max(0, dist5 - alienRadius2))}`, ax3 + rpx2 + 8, ay3 - rpx2 + 12); // 거리
    return; // 끝
  } // 화면 안 끝
  let adx2 = ax3 - cw3 / 2; // [변수] adx2: 가운데에서 가로 방향
  let ady2 = ay3 - ch3 / 2; // [변수] ady2: 가운데에서 세로 방향
  if (ap2.z > 1) { adx2 = -adx2; ady2 = -ady2; } // 뒤쪽이면 뒤집기
  const ang7 = Math.atan2(ady2, adx2); // [변수] ang7: 화살표 방향
  const reach4 = Math.min((cw3 / 2 - 60) / Math.max(1e-6, Math.abs(Math.cos(ang7))), (ady2 > 0 ? bottom4 - ch3 / 2 : ch3 / 2 - 100) / Math.max(1e-6, Math.abs(Math.sin(ang7)))); // [변수] reach4: 가장자리까지 거리
  ctx3.save(); ctx3.translate(cw3 / 2 + Math.cos(ang7) * reach4, ch3 / 2 + Math.sin(ang7) * reach4); ctx3.rotate(ang7); ctx3.beginPath(); ctx3.moveTo(16, 0); ctx3.lineTo(-9, -11); ctx3.lineTo(-9, 11); ctx3.closePath(); ctx3.fill(); ctx3.restore(); // 빨간 화살표
} // drawAlienMarker2 끝

function combatHideData2() { // [함수] combatHideData2: 데이터 창을 숨겨야 하는지(전투 중이거나 격퇴 문구가 떠 있는 동안)
  return combatMode2 || combatAfter2 > 0; // 결과
} // combatHideData2 끝

function resetCombat2() { // [함수] resetCombat2: 전투 초기화(처음부터 다시·이륙·착륙할 때)
  if (combatMode2) endCombat2(false); // 전투 중이었으면 끝내기
  warnTimer2 = 0; // 경고 끝
  debrisHeld2 = false; // (착륙·이륙·다시 시작이면 쓰레기는 그쪽에서 다시 채움)
  combatPrep2 = 0; // 여유 시간 초기화
  combatAfter2 = 0; // 격퇴 문구 시간 초기화
  combatWarn2.style.display = 'none'; // 숨김
} // resetCombat2 끝
