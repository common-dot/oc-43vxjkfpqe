// ship.js — 우주선 이동(관성·회전)과 상태(연료·용량·내구도) 수치, 매 프레임 이동 계산

// ================= 10. 관성 이동 설정 =================
const velocity2 = new THREE.Vector3(); // [변수] velocity2: 우주선의 현재 속도(방향+크기)
const inputDir2 = new THREE.Vector3(); // [변수] inputDir2: 이번 프레임에 키로 입력한 추진 방향
const thrust2 = 12; // [변수] thrust2: 추진 가속도(초당 속도 증가량) — 충돌 전에 반응할 수 있도록 크게 낮춤
const damping2 = 0.6; // [변수] damping2: 저절로 느려지는 정도(추진 ÷ 감속 = 계속 누를 때 도달하는 속도 약 20)
const maxSpeed2 = 20; // [변수] maxSpeed2: 최고 속도(기존 120 → 20)
const clock2 = new THREE.Clock(); // [변수] clock2: 프레임 사이 시간을 재는 시계
const ship2 = new THREE.Group(); // [변수] ship2: 우주선 본체(위치·방향의 기준) — 카메라는 시점에 따라 이걸 따라감(flight.js)
scene2.add(ship2); // 씬에 우주선 추가

// ================= 10-0. 우주선 상태(연료·용량·내구도) =================
let fuelMax2 = 400; // [변수] fuelMax2: 최대 연료(추진제 kg, 우주선 연료는 보통 질량 kg으로 표시) — 처음 탱크로 쓰레기를 가득 실을 때까지(약 15개) 수거하고 돌아올 수 있는 양
let fuel2 = fuelMax2; // [변수] fuel2: 현재 연료(가득 찬 상태로 시작)
const shipDryMass2 = 200; // [변수] shipDryMass2: 빈 우주선 자체 무게(t)
const idleBurn2 = 0.08; // [변수] idleBurn2: 가만히 있어도 드는 연료(kg/초, 빈 우주선 기준) — 생명유지·전력 등
const collectFuelBase2 = 2; // [변수] collectFuelBase2: 쓰레기 1개 수거에 드는 기본 연료(kg) — 세부설정: 수거할 때도 연료 소모
const collectFuelPerTon2 = 0.1; // [변수] collectFuelPerTon2: 쓰레기 무게 1t당 추가로 드는 연료(kg) — 무거울수록 더 듦
const fuelPerMeter2 = 0.04; // [변수] fuelPerMeter2: 1m 이동할 때 드는 연료(kg) → 빠를수록 초당 소모가 비례해서 커짐(최고 속도 20m/s면 초당 0.8kg, 약 8분 비행)
const driftSpeed2 = 3; // [변수] driftSpeed2: 연료가 바닥났을 때의 최고 속도(무중력에서 떠다니는 느낌)
let cargoMax2 = 400; // [변수] cargoMax2: 최대 적재 용량(t) — 쓰레기 평균 무게(약 27t) × 약 15개, 처음엔 2~3번 기지에 들러야 지구 궤도를 다 치움
let cargo2 = 0; // [변수] cargo2: 현재 적재량(t), 0에서 시작
let hullMax2 = 100; // [변수] hullMax2: 최대 내구도
let hull2 = hullMax2; // [변수] hull2: 현재 내구도
const hullDecayPerSec2 = 0.75 / 60; // [변수] hullDecayPerSec2: 초당 자연 감소량(분당 0.75) — 가장 긴 비행(약 9분)에도 7 정도만 줄어 외계인·충돌 피해 여유를 남김
const hullHitDamage2 = 5; // [변수] hullHitDamage2: 쓰레기와 부딪힐 때마다 줄어드는 내구도
const hitCooldown2 = 1.0; // [변수] hitCooldown2: 충돌 피해를 다시 받기까지 최소 간격(초) — 쓰레기에 붙어 있을 때 매 프레임 깎이는 것 방지
let hitTimer2 = 0; // [변수] hitTimer2: 다음 충돌 피해까지 남은 시간(초)
let gameOver2 = false; // [변수] gameOver2: 게임 오버 상태인지 여부


const boostPower2 = 4; // [변수] boostPower2: 부스터(Shift) 추진력·최고 속도 배수(4배)
const boostFuelMul2 = 2; // [변수] boostFuelMul2: 부스터를 쓸 때 속도 비례 연료 소모 배수(2배)

function getMassFactor2() { // [함수] getMassFactor2: 빈 우주선 대비 전체 무게 배수(무거울수록 커짐)
  return 1 + cargo2 / shipDryMass2 * (1 - engineMassCut2); // (우주선 + 적재량) ÷ 우주선 — 엔진 업그레이드만큼 적재 무게의 영향이 줄어듦 (upgrades.js)
} // getMassFactor2 끝

function updateShip2(shipStep2, shipMass2) { // [함수] updateShip2: 시점 회전·추진·연료·내구도 계산(게임 중일 때만 호출) / [변수] shipStep2: 프레임 시간(초), shipMass2: 무게 배수
  missionTime2 += shipStep2; // 임무 경과 시간 증가
  const blend2 = 1 - Math.exp(-lookSmoothing2 * shipStep2); // [변수] blend2: 이번 프레임에 남은 회전량 중 적용할 비율
  const applyYaw2 = pendingYaw2 * blend2; // [변수] applyYaw2: 이번 프레임에 실제로 돌릴 좌우 회전량
  const applyPitch2 = pendingPitch2 * blend2; // [변수] applyPitch2: 이번 프레임에 실제로 돌릴 상하 회전량
  pendingYaw2 -= applyYaw2; // 적용한 만큼 남은 좌우 회전량에서 뺌
  pendingPitch2 -= applyPitch2; // 적용한 만큼 남은 상하 회전량에서 뺌
  ship2.rotateY(applyYaw2); // 우주선 기준 위쪽 축으로 좌우 회전(자유 비행이라 각도 제한 없음)
  ship2.rotateX(applyPitch2); // 우주선 기준 오른쪽 축으로 상하 회전
  { // 비행(항행 모드는 없앰)
    const fpsMove2 = typeof combatMode2 !== 'undefined' && combatMode2; // [변수] fpsMove2: 전투 모드라서 FPS처럼 빠릿하게 움직이는지(combat.js)
    inputDir2.set( // 키 입력을 방향 벡터로 만듦
      (keys2['KeyD'] ? 1 : 0) - (keys2['KeyA'] ? 1 : 0), // 좌우(x): D는 +, A는 -
      0, // 위아래(y): 사용 안 함
      fpsMove2 ? 0 : (keys2['KeyS'] ? 1 : 0) - (keys2['KeyW'] ? 1 : 0) // 앞뒤(z): W는 앞(-z), S는 뒤(+z) — 전투 모드에서는 좌우로만 이동
    ); // 입력 방향 설정 끝
    const pullNow2 = typeof bhPulling2 === 'function' && bhPulling2(); // [변수] pullNow2: 블랙홀에 끌려가는 중인지(warp.js) — 이때는 이동 키·부스터가 듣지 않음
    if (pullNow2) inputDir2.set(0, 0, 0); // 끌려가는 중에는 W·A·S·D 무시
    if (inputDir2.lengthSq() > 0) inputDir2.normalize().applyQuaternion(ship2.quaternion); // 대각선도 같은 힘, 우주선이 보는 방향 기준으로 변환
    const boosting2 = !pullNow2 && (keys2['ShiftLeft'] || keys2['ShiftRight']) && fuel2 > 0; // [변수] boosting2: 부스터를 쓰는 중인지(Shift를 누르고 연료가 있을 때, 블랙홀에 끌려가는 중이면 안 됨)
    const boostMul2 = boosting2 ? boostPower2 : 1; // [변수] boostMul2: 부스터 배수(추진력·최고 속도)
    const combatThrust2 = fpsMove2 ? 18 : 1; // [변수] combatThrust2: 전투 모드 추진력 배수(빠르게 가속 — 약 0.6초 만에 최고 속도 근처)
    const combatDamp2 = fpsMove2 ? 6 : 1; // [변수] combatDamp2: 전투 모드 감속 배수(키를 떼면 바로 멈춤)
    const combatSpeed2 = fpsMove2 ? 3 : 1; // [변수] combatSpeed2: 전투 모드 최고 속도 배수
    velocity2.addScaledVector(inputDir2, thrust2 * combatThrust2 * boostMul2 / shipMass2 * shipStep2); // 가속도 = 추진력 ÷ 무게 배수(부스터·전투 모드면 더 세게)
    velocity2.multiplyScalar(Math.exp(-damping2 * combatDamp2 / shipMass2 * shipStep2)); // 감속도 무게에 반비례(전투 모드면 바로 멈춤)
    const speedLimit2 = fuel2 > 0 ? maxSpeed2 * engineSpeedMul2 * boostMul2 * combatSpeed2 : driftSpeed2; // [변수] speedLimit2: 지금 낼 수 있는 최고 속도(연료가 없으면 표류 속도)
    if (velocity2.length() > speedLimit2) velocity2.setLength(speedLimit2); // 최고 속도 제한
    const gapBefore3 = nearestSurfaceDist2(); // [변수] gapBefore3: 이동 전 가장 가까운 천체 표면까지 거리(근접 비행 범위 제한용)
    ship2.position.addScaledVector(velocity2, shipStep2); // 속도만큼 실제 위치 이동
    keepNormalRange2(gapBefore3, shipStep2); // 지금 궤도를 다 치우기 전에는 멀리 못 감 (space_info.js)
    fuel2 = Math.max(0, fuel2 - (idleBurn2 + velocity2.length() / combatSpeed2 * fuelPerMeter2 * (boosting2 ? boostFuelMul2 : 1)) * shipMass2 * shipStep2); // 연료 = (기본 + 속도 비례) × 무게 배수
  } // 비행 끝
  pushOutOfPlanets2(); // 행성·달·태양 안으로 들어가지 못하게 밀어냄(flight.js)
  hull2 = Math.max(0, hull2 - hullDecayPerSec2 * shipStep2); // 시간이 지나면 내구도가 아주 천천히 감소
  hitTimer2 = Math.max(0, hitTimer2 - shipStep2); // 충돌 피해 대기 시간 줄이기
} // updateShip2 끝
