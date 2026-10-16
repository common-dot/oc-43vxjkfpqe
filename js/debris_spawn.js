// debris_spawn.js — 쓰레기 생성 규칙(개수·범위·간격), 배치 검사, 생성·회수, 회전·충돌 처리

// ================= 10-1. 우주 쓰레기(실제 느낌 모델 + 오브젝트 풀 + 공간 격자) =================
const shipRadius2 = 3; // [변수] shipRadius2: 비행선 충돌 반경(반지름 3짜리 구로 판정)
const debrisTarget2 = 45; // [변수] debrisTarget2: 비행선 주변에 항상 유지할 쓰레기 개수
const spawnRadius2 = 150; // [변수] spawnRadius2: 쓰레기가 존재하는 최대 반경(이 밖은 미리 만들지 않음)
const respawnMin2 = 110; // [변수] respawnMin2: 새 쓰레기가 생기는 최소 거리
const despawnRadius2 = 170; // [변수] despawnRadius2: 이보다 멀어지면 쓰레기를 회수
const safeStart2 = 25; // [변수] safeStart2: 게임 시작 시 비행선 주변을 비워 둘 거리
const debrisGap2 = shipRadius2 * 2; // [변수] debrisGap2: 쓰레기 표면끼리 최소 간격 = 비행선 지름
const restitution2 = 0.35; // [변수] restitution2: 충돌 시 튕겨 나가는 정도(0=안 튕김, 1=완전히 튕김)
const fadeTime2 = 1.0; // [변수] fadeTime2: 새 쓰레기가 투명 → 불투명으로 서서히 나타나는 시간(초)
const cellSize2 = 20; // [변수] cellSize2: 공간 격자 한 칸 크기(가까운 쓰레기만 빠르게 찾기 위함)
const grid2 = new Map(); // [변수] grid2: 격자 칸 이름("x,y,z") → 그 칸에 있는 쓰레기 묶음
const activeDebris2 = []; // [변수] activeDebris2: 지금 사용 중인 쓰레기 목록
const spawnPos2 = new THREE.Vector3(); // [변수] spawnPos2: 새 쓰레기 위치 계산용 임시 벡터
const pushNormal2 = new THREE.Vector3(); // [변수] pushNormal2: 충돌 시 쓰레기 → 비행선 방향(밀어낼 방향)


// ----- (5) 배치 검사·생성·회수 -----
function cellKey2(pointA2) { // [함수] cellKey2: 위치가 속한 격자 칸 이름 만들기 / [변수] pointA2: 위치
  return `${Math.floor(pointA2.x / cellSize2)},${Math.floor(pointA2.y / cellSize2)},${Math.floor(pointA2.z / cellSize2)}`; // 좌표를 칸 크기로 나눠 "x,y,z" 문자열로
} // cellKey2 끝

const debrisZones2 = { // [변수] debrisZones2: 천체별 궤도 쓰레기 지대 [밀도(0~1), 표면에서 지대가 끝나는 높이] — 실제처럼 지구 궤도에 가장 많음
  earth: [1.0, 1500], // 지구 궤도: 가장 빽빽(달까지 포함 — 게임 시작 구역)
  mars: [0.45, 800], // 화성 궤도: 탐사선 잔해
  jupiter: [0.35, 4000], // 목성 궤도: 넓게 퍼짐
  saturn: [0.4, 5500], // 토성 궤도(고리 근처): 넓게 퍼짐
  uranus: [0.2, 2000], // 천왕성 궤도: 적음
  neptune: [0.2, 2000] // 해왕성 궤도: 적음(태양은 없음)
}; // 쓰레기 지대 끝

const zoneQuota2 = { earth: 70, mars: 90, jupiter: 115, saturn: 130, uranus: 145, neptune: 145 }; // [변수] zoneQuota2: 천체 궤도별로 치울 수 있는 최대 쓰레기 수(다 치우면 그 궤도엔 더 생기지 않음) — 스킬을 쿨마다 쓰고 업그레이드로 빨라지는 만큼 바깥 행성일수록 늘림(합계 695개)
const zoneCleared2 = {}; // [변수] zoneCleared2: 천체 궤도별로 지금까지 수거한 쓰레기 수
const zoneActive2 = {}; // [변수] zoneActive2: 천체 궤도별로 지금 떠 있는 쓰레기 수(생성 한도 계산용)

function zoneAt2(zonePos3) { // [함수] zoneAt2: 이 위치가 속한 쓰레기 지대(가장 가까운 천체 기준) — { id, density } 또는 null / [변수] zonePos3: 위치
  let closeZone2 = null; // [변수] closeZone2: 찾은 지대
  let closeAlt2 = Infinity; // [변수] closeAlt2: 그 천체 표면까지 높이
  solarBodies2.forEach((zb2) => { // [변수] zb2: 천체 하나
    const zone2 = debrisZones2[zb2.info.id]; // [변수] zone2: 그 천체의 쓰레기 지대 설정
    if (!zone2) return; // 지대가 없는 천체(태양)는 건너뜀
    if (!zb2.mesh.visible) return; // 화면에 없는 천체의 궤도는 건너뜀(왼쪽 위 궤도 정보가 안 보이는 행성으로 바뀌지 않게)
    const altitude2 = zonePos3.distanceTo(zb2.mesh.position) - zb2.radius; // [변수] altitude2: 표면에서의 높이
    if (altitude2 >= 20 && altitude2 <= zone2[1] && altitude2 < closeAlt2) { closeAlt2 = altitude2; closeZone2 = { id: zb2.info.id, density: zone2[0] }; } // 지대 안이면서 더 가까운 천체
  }); // 천체 끝
  return closeZone2; // 결과
} // zoneAt2 끝

function zoneQuotaOf2(zoneId3) { // [함수] zoneQuotaOf2: 이 궤도의 최대 쓰레기 수(테스트 모드 배율 반영, 최소 3개) / [변수] zoneId3: 천체 id
  if (testOneDebris2 && zoneQuota2[zoneId3]) return 1; // 끝까지 확인용: 궤도마다 1개 (test_mode.js)
  return zoneQuota2[zoneId3] ? Math.max(3, Math.round(zoneQuota2[zoneId3] * testQuotaScale2)) : 0; // 배율 적용 (test_mode.js)
} // zoneQuotaOf2 끝

function zoneLeft2(zoneId2) { // [함수] zoneLeft2: 이 궤도에서 아직 치울 수 있는 쓰레기 수(수거 기준) / [변수] zoneId2: 천체 id
  return Math.max(0, zoneQuotaOf2(zoneId2) - (zoneCleared2[zoneId2] || 0)); // 한도 − 수거한 수
} // zoneLeft2 끝

function zoneDensityAt2(zonePos2) { // [함수] zoneDensityAt2: 이 위치의 쓰레기 밀도(0이면 행성 사이 빈 우주이거나 이미 다 치운 궤도) / [변수] zonePos2: 위치
  const zd2 = zoneAt2(zonePos2); // [변수] zd2: 이 위치의 지대
  if (!zd2) return 0; // 지대 밖
  return zoneLeft2(zd2.id) > (zoneActive2[zd2.id] || 0) ? zd2.density : 0; // 아직 더 만들 수 있으면 그 밀도, 한도가 다 찼으면 0
} // zoneDensityAt2 끝

function countZoneActive2() { // [함수] countZoneActive2: 궤도별로 지금 떠 있는 쓰레기 수 다시 세기
  for (const zk2 in zoneActive2) zoneActive2[zk2] = 0; // [변수] zk2: 천체 id / 0으로
  activeDebris2.forEach((ad2) => { zoneActive2[ad2.userData.zone] = (zoneActive2[ad2.userData.zone] || 0) + 1; }); // [변수] ad2: 떠 있는 쓰레기 하나
} // countZoneActive2 끝

function resetZones2() { // [함수] resetZones2: 궤도별 수거 기록 초기화(처음부터 다시 시작할 때)
  for (const rz3 in zoneCleared2) delete zoneCleared2[rz3]; // [변수] rz3: 천체 id / 기록 지우기
} // resetZones2 끝

function canPlace2(testPos2, testRadius2) { // [함수] canPlace2: 이 자리에 놓아도 되는지 검사 / [변수] testPos2: 후보 위치, testRadius2: 후보 반경
  const placeDensity2 = zoneDensityAt2(testPos2); // [변수] placeDensity2: 후보 위치의 쓰레기 밀도
  if (placeDensity2 <= 0 || Math.random() > placeDensity2) return false; // 쓰레기 지대 밖이면 불가, 밀도가 낮을수록 덜 생김
  for (const body3 of solarBodies2) if (testPos2.distanceTo(body3.mesh.position) < body3.radius + testRadius2 + 20) return false; // [변수] body3: 천체 하나 / 태양·행성·달 안이나 바로 옆이면 불가
  const gx2 = Math.floor(testPos2.x / cellSize2); // [변수] gx2: 후보 위치의 격자 x 번호
  const gy2 = Math.floor(testPos2.y / cellSize2); // [변수] gy2: 후보 위치의 격자 y 번호
  const gz2 = Math.floor(testPos2.z / cellSize2); // [변수] gz2: 후보 위치의 격자 z 번호
  for (let ox2 = -1; ox2 <= 1; ox2++) { // [변수] ox2: 주변 칸 x 방향 오프셋(-1, 0, 1)
    for (let oy2 = -1; oy2 <= 1; oy2++) { // [변수] oy2: 주변 칸 y 방향 오프셋
      for (let oz2 = -1; oz2 <= 1; oz2++) { // [변수] oz2: 주변 칸 z 방향 오프셋
        const cell2 = grid2.get(`${gx2 + ox2},${gy2 + oy2},${gz2 + oz2}`); // [변수] cell2: 주변 칸에 있는 쓰레기 묶음
        if (!cell2) continue; // 빈 칸이면 건너뜀
        for (const neighbor2 of cell2) { // [변수] neighbor2: 주변 칸의 쓰레기 하나
          const need2 = neighbor2.userData.radius + testRadius2 + debrisGap2; // [변수] need2: 두 쓰레기 중심 사이에 필요한 최소 거리
          if (testPos2.distanceTo(neighbor2.position) < need2) return false; // 너무 가까우면 불가
        } // 칸 안 검사 끝
      } // z 오프셋 끝
    } // y 오프셋 끝
  } // x 오프셋 끝
  return true; // 통과
} // canPlace2 끝

function spawnDebris2(inner2, outer2) { // [함수] spawnDebris2: 비행선 기준 거리 범위에 쓰레기 1개 배치 / [변수] inner2: 최소 거리, outer2: 최대 거리
  const wantKind2 = Math.random() < 0.5 ? 'rock' : 'part'; // [변수] wantKind2: 이번에 만들 종류(운석/부품 반반)
  const candidates2 = prototypes2.map((pr2, pi2) => pi2).filter((pi3) => prototypes2[pi3].kind === wantKind2); // [변수] candidates2: 그 종류의 원본 번호들 / [변수] pr2: 원본, pi2·pi3: 원본 번호
  const protoIndex2 = candidates2[Math.floor(Math.random() * candidates2.length)]; // [변수] protoIndex2: 이번에 쓸 원본 번호
  const proto3 = prototypes2[protoIndex2]; // [변수] proto3: 이번에 쓸 원본
  const scaleB2 = 1.0 + Math.random() * 1.5; // [변수] scaleB2: 크기 배율(1.0~2.5배)
  const rad2 = proto3.radius * scaleB2; // [변수] rad2: 이 쓰레기의 충돌 반경
  for (let try2 = 0; try2 < 12; try2++) { // [변수] try2: 빈자리 찾기 시도 횟수
    spawnPos2.randomDirection().multiplyScalar(inner2 + Math.random() * (outer2 - inner2)).add(ship2.position); // 비행선 기준 무작위 위치
    if (testOneDebris2) spawnPos2.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, -(18 + Math.random() * 4)).applyQuaternion(ship2.quaternion).add(ship2.position); // 끝까지 확인용: 우주선 바로 앞 18~22 m (test_mode.js)
    if (!canPlace2(spawnPos2, rad2)) continue; // 자리가 안 되면 재시도
    let piece3 = debrisPools2[protoIndex2].pop(); // [변수] piece3: 재사용할 쓰레기(풀이 비었으면 undefined)
    if (!piece3) { // 풀이 비어 있으면 새로 복제
      piece3 = proto3.model.clone(true); // 원본 모델 복제(모양은 공유해서 메모리 절약)
      piece3.userData.mats = []; // 이 쓰레기만의 재질 목록(서서히 나타나기 효과용)
      piece3.traverse((part2) => { // [변수] part2: 복제된 부품 하나씩
        if (!part2.isMesh) return; // 모양 없는 묶음은 건너뜀
        part2.material = part2.material.clone(); // 재질을 따로 복사(투명도를 개별로 조절하기 위해)
        addRimGlow2(part2.material); // 테두리가 살짝 빛나게(어두운 배경에서 잘 보이게) (debris_models.js)
        part2.material.transparent = true; // 투명도 사용 허용
        piece3.userData.mats.push(part2.material); // 목록에 기록
      }); // 부품 순회 끝
      piece3.userData.isDebris = true; // 조준 검사 때 '쓰레기 본체'임을 알아보는 표시
      piece3.userData.protoIndex = protoIndex2; // 어느 원본에서 왔는지 기록(회수할 풀 번호)
      scene2.add(piece3); // 씬에 추가
    } // 새로 만들기 끝
    piece3.position.copy(spawnPos2); // 위치 지정
    piece3.scale.setScalar(scaleB2); // 크기 지정
    piece3.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28); // 처음 방향 무작위
    piece3.userData.radius = rad2; // 충돌 반경 저장
    piece3.userData.spin = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.6); // 천천히 도는 회전 속도
    piece3.userData.age = 0; // 생성 후 지난 시간 초기화
    piece3.userData.pulling = false; // 자동 수거로 끌려오는 중이 아님(풀에서 다시 쓸 때 초기화)
    piece3.userData.zone = (zoneAt2(spawnPos2) || { id: 'none' }).id; // 이 쓰레기가 속한 궤도(어느 천체 근처인지)
    zoneActive2[piece3.userData.zone] = (zoneActive2[piece3.userData.zone] || 0) + 1; // 궤도별 떠 있는 수 +1
    piece3.userData.tier = pickTier2(piece3.userData.zone); // 이 쓰레기의 등급(평범·금속·희귀) 정하기 — 궤도별 확률 (debris_data.js)
    piece3.userData.composition = makeComposition2(proto3.kind, piece3.userData.tier); // 등급에 맞는 성분 정하기
    const propResult2 = makeProperties2(proto3.kind, piece3.userData.composition, proto3.volume, scaleB2, rad2 * 2); // [변수] propResult2: 크기·무게·연식 계산 결과(크기는 충돌 반경 × 2)
    piece3.userData.properties = propResult2.rows; // 표시 항목 저장
    piece3.userData.massKg = propResult2.massKg; // 실제 무게(kg) 저장
    piece3.userData.scrap = scrapValue2(piece3.userData.tier, propResult2.massKg, proto3.kind); // 재화(스크랩) 가치 저장 — 성분과 무게로 결정
    piece3.userData.mats.forEach((mt2) => { mt2.opacity = 0; }); // [변수] mt2: 재질 하나 / 처음엔 투명
    piece3.userData.cell = cellKey2(spawnPos2); // 속한 격자 칸 이름 저장
    if (!grid2.has(piece3.userData.cell)) grid2.set(piece3.userData.cell, new Set()); // 칸이 처음이면 새 묶음
    grid2.get(piece3.userData.cell).add(piece3); // 격자 칸에 등록
    piece3.visible = true; // 화면에 보이게
    activeDebris2.push(piece3); // 사용 중 목록에 추가
    return; // 성공 → 종료
  } // 시도 반복 끝
} // spawnDebris2 끝

function recycleDebris2(index2) { // [함수] recycleDebris2: 쓰레기를 숨기고 풀로 회수 / [변수] index2: 목록 순번
  const old2 = activeDebris2[index2]; // [변수] old2: 회수할 쓰레기
  const oldCell2 = grid2.get(old2.userData.cell); // [변수] oldCell2: 그 쓰레기가 있던 격자 칸
  zoneActive2[old2.userData.zone] = Math.max(0, (zoneActive2[old2.userData.zone] || 0) - 1); // 궤도별 떠 있는 수 -1
  oldCell2.delete(old2); // 격자 칸에서 제거
  if (oldCell2.size === 0) grid2.delete(old2.userData.cell); // 칸이 비었으면 칸도 삭제
  old2.visible = false; // 화면에서 숨김
  activeDebris2.splice(index2, 1); // 사용 중 목록에서 제거
  debrisPools2[old2.userData.protoIndex].push(old2); // 원래 원본의 풀에 반납
} // recycleDebris2 끝

function updateDebris2(step2) { // [함수] updateDebris2: 쓰레기 회전·등장 효과·회수·충돌·보충 처리 / [변수] step2: 지난 프레임 이후 시간(초)
  for (let q2 = activeDebris2.length - 1; q2 >= 0; q2--) { // [변수] q2: 쓰레기 순번(뒤에서부터)
    const piece2 = activeDebris2[q2]; // [변수] piece2: 이번에 검사할 쓰레기
    piece2.rotation.x += piece2.userData.spin.x * step2; // x축 회전
    piece2.rotation.y += piece2.userData.spin.y * step2; // y축 회전
    piece2.rotation.z += piece2.userData.spin.z * step2; // z축 회전
    piece2.userData.age += step2; // 나이 증가
    const fade2 = Math.min(1, piece2.userData.age / fadeTime2); // [변수] fade2: 현재 불투명도(0→1)
    piece2.userData.mats.forEach((mt3) => { mt3.opacity = fade2; }); // [변수] mt3: 재질 하나 / 서서히 나타나게
    const gap2 = piece2.position.distanceTo(ship2.position); // [변수] gap2: 비행선과 쓰레기 중심 사이 거리
    if (gap2 > despawnRadius2) { recycleDebris2(q2); continue; } // 너무 멀면 회수
    const contact2 = shipRadius2 + piece2.userData.radius; // [변수] contact2: 이 거리보다 가까우면 충돌
    if (!piece2.userData.pulling && gap2 < contact2 && gap2 > 0.0001) { // 충돌했으면(자동 수거로 끌려오는 쓰레기는 제외)
      pushNormal2.copy(ship2.position).sub(piece2.position).divideScalar(gap2); // 쓰레기 → 비행선 방향(길이 1)
      ship2.position.copy(piece2.position).addScaledVector(pushNormal2, contact2); // 비행선을 표면 밖으로 밀어냄
      const into2 = velocity2.dot(pushNormal2); // [변수] into2: 쓰레기 쪽으로 파고드는 속도 성분
      if (into2 < 0) velocity2.addScaledVector(pushNormal2, -(1 + restitution2) * into2); // 반대로 튕겨 나가게 함
      if (hitTimer2 <= 0 && !shieldActive2()) { hull2 = Math.max(0, hull2 - hullHitDamage2); hitTimer2 = hitCooldown2; startShake2(hitShakeAmp2, hitShakeTime2); } // 충돌 피해: 내구도 크게 감소(1초에 한 번까지, 보호막 중엔 없음) + 화면 흔들림 (effects.js)
    } // 충돌 처리 끝
  } // 쓰레기 검사 끝
  countZoneActive2(); // 궤도별 떠 있는 수 다시 세기(회수·수거 반영)
  const lack2 = Math.round(debrisTarget2 * zoneDensityAt2(ship2.position)) - activeDebris2.length; // [변수] lack2: 모자란 쓰레기 수(목표 개수 = 기본 개수 × 지금 위치의 쓰레기 밀도)
  if (typeof combatHideData2 === 'function' && combatHideData2()) return; // 외계인 전투 중(격퇴 문구 포함)에는 쓰레기를 새로 만들지 않음 (combat.js)
  for (let addCount2 = 0; addCount2 < Math.min(lack2, 2); addCount2++) spawnDebris2(respawnMin2, spawnRadius2); // [변수] addCount2: 보충 순번 / 프레임당 최대 2개
} // updateDebris2 끝

for (let fill2 = 0; fill2 < Math.round(debrisTarget2 * zoneDensityAt2(ship2.position)); fill2++) spawnDebris2(safeStart2, spawnRadius2); // [변수] fill2: 초기 생성 순번 / 시작 시 주변에 목표 개수만큼 생성
