// base_select.js — 기지 운영: 재화(크레딧), 재활용(시간 걸림), 연료 보급·내구도 수리, 건설 모드(반투명 기지 미리보기 + 데이터 창)
// - 핵심 흐름: 우주에서 쓰레기 수거 → 기지로 돌아와 [재활용] (적재 쓰레기를 내리고 시간이 지나며 크레딧으로 바뀜) → 크레딧으로 연료·수리
// - 달에는 처음부터 초기 기지(차폐형)가 있음: 업그레이드 불가, 재활용·연료·수리만
// - 기지가 없는 행성에 착륙하면 건설 모드: 표면에 50% 반투명 기지를 보여 주고 [Q]/[E]로 종류 변경, [B]로 건설

// ================= 1. 재화·기지 상태 =================
let credits2 = 0; // [변수] credits2: 보유 재화(크레딧) — 재활용으로 얻고 연료·수리·건설에 씀
const builtBases2 = {}; // [변수] builtBases2: 천체별 지어진 기지 { type 종류, starter 초기 기지 여부, queue 재활용 대기 중인 스크랩, queueTotal 진행 막대 기준 }
const starterPlanet2 = 'moon'; // [변수] starterPlanet2: 초기 기지가 있는 천체(게임 시작 위치)
const starterType2 = 'shield'; // [변수] starterType2: 초기 기지 종류(달 추천 기지인 차폐형)
const recycleRate2 = 20; // [변수] recycleRate2: 재활용 속도(초당 처리하는 스크랩) — 처음 가득 실은 쓰레기(약 1,300 스크랩)를 약 1분에 처리(다음 수거를 마치고 오기 전에 크레딧이 들어옴)
const fuelPrice2 = 0.4; // [변수] fuelPrice2: 연료 1kg 값(크레딧) — 처음 탱크 가득(400kg) 약 160 크레딧
const repairPrice2 = 3; // [변수] repairPrice2: 내구도 1 수리 값(크레딧) — 완전 수리 약 300 크레딧
const fuelPriceMul2 = { polarIce: 0.5, aerostat: 0.7 }; // [변수] fuelPriceMul2: 연료값 할인 기지(극지 얼음 50%, 부유형 70%) — 기지 특성 반영

function resetBases2() { // [함수] resetBases2: 재화·기지를 처음 상태로(달 초기 기지만 있음)
  credits2 = 0; // 재화 0
  resetUpgrades2(); // 업그레이드 초기화 (upgrades.js)
  for (const bbKey2 in builtBases2) delete builtBases2[bbKey2]; // [변수] bbKey2: 천체 id / 지어진 기지 모두 지우기
  builtBases2[starterPlanet2] = { type: starterType2, starter: true, queue: 0, queueTotal: 0 }; // 달 초기 기지
} // resetBases2 끝
resetBases2(); // 처음 시작할 때 준비

function updateRecycle2(rcStep2) { // [함수] updateRecycle2: 모든 기지의 재활용 진행(기지를 떠나 있어도 계속) / [변수] rcStep2: 프레임 시간(초)
  for (const rpId2 in builtBases2) { // [변수] rpId2: 기지가 있는 천체 id
    const rcBase2 = builtBases2[rpId2]; // [변수] rcBase2: 그 기지
    if (rcBase2.queue <= 0) continue; // 재활용할 게 없으면 건너뜀
    const done3 = Math.min(rcBase2.queue, recycleRate2 * recycleMul2 * rcStep2); // [변수] done3: 이번 프레임에 처리한 스크랩(재활용 속도 업그레이드 반영 — upgrades.js)
    rcBase2.queue -= done3; // 대기량 줄이기
    credits2 += done3 * baseStatsOn2(rpId2, rcBase2.type).recycle / 100; // 재활용 효율만큼 크레딧으로
  } // 기지 끝
} // updateRecycle2 끝

// ================= 2. 착륙 화면에 기지 놓기 =================
let siteModel2 = null; // [변수] siteModel2: 지금 착륙 화면에 놓인 기지 모형(지어진 기지 또는 반투명 미리보기)
let buildOptions2 = []; // [변수] buildOptions2: 이 행성에 지을 수 있는 기지 종류 목록(추천 → 적합 → 가능 순)
let buildIndex2 = 0; // [변수] buildIndex2: 지금 미리보기 중인 기지 순번
const fitRank2 = { rec: 0, good: 1, ok: 2, no: 3 }; // [변수] fitRank2: 목록 정렬 순서(추천이 맨 앞)
const fitLabels2 = { rec: '추천', good: '적합', ok: '가능 · 페널티', no: '건설 불가' }; // [변수] fitLabels2: 적합도 표시 글자

function siteHeight2(body8) { // [함수] siteHeight2: 이 천체 표면 높이 함수(암석은 언덕, 기체는 평평한 0) / [변수] body8: 천체
  return surfaceLooks2[body8.info.id].gas ? () => 0 : groundHeight2; // 높이 함수 돌려주기
} // siteHeight2 끝

function attachBaseToSurface2(scene3, body9) { // [함수] attachBaseToSurface2: 착륙 화면에 기지 모형 붙이기(buildSurface2가 부름) / [변수] scene3: 착륙 장면, body9: 천체
  const own2 = builtBases2[body9.info.id]; // [변수] own2: 이 천체에 지어진 기지
  if (own2) { siteModel2 = buildBaseModel2(own2.type, siteHeight2(body9)); scene3.add(siteModel2); return; } // 지어져 있으면 불투명 모형
  buildOptions2 = baseOrder2.filter((bo2) => baseFitOf2(body9.info.id, bo2) !== 'no').sort((oa2, ob2) => fitRank2[baseFitOf2(body9.info.id, oa2)] - fitRank2[baseFitOf2(body9.info.id, ob2)]); // [변수] bo2: 기지 종류, oa2·ob2: 비교할 두 종류 / 지을 수 있는 것만 적합도 순으로
  buildIndex2 = 0; // 추천 기지부터
  siteModel2 = buildBaseModel2(buildOptions2[0], siteHeight2(body9)); // 미리보기 모형
  setBaseGhost2(siteModel2, true); // 50% 반투명
  scene3.add(siteModel2); // 장면에 추가
  siteTypedAt2 = -1; // 데이터 창 타이핑 처음부터
} // attachBaseToSurface2 끝

function changeBuildOption2(dir3) { // [함수] changeBuildOption2: [Q]/[E]로 미리보기 기지 바꾸기 / [변수] dir3: -1 이전, +1 다음
  buildIndex2 = (buildIndex2 + dir3 + buildOptions2.length) % buildOptions2.length; // 순번 돌리기
  surfaceScene2.remove(siteModel2); // 이전 모형 빼기
  siteModel2 = buildBaseModel2(buildOptions2[buildIndex2], siteHeight2(landTarget2)); // 새 모형
  setBaseGhost2(siteModel2, true); // 반투명
  surfaceScene2.add(siteModel2); // 추가
} // changeBuildOption2 끝

const buildOrder2 = ['mars', 'jupiter', 'saturn', 'uranus', 'neptune']; // [변수] buildOrder2: 기지를 지을 수 있는 순서(달에서 시작 → 화성 → 바깥 행성, 지구는 착륙 불가)

function nextBuildPlanet2() { // [함수] nextBuildPlanet2: 다음에 기지를 지을 수 있는 천체 id(순서대로 아직 안 지은 첫 번째)
  return buildOrder2.find((bp2) => !builtBases2[bp2]) || null; // [변수] bp2: 천체 id
} // nextBuildPlanet2 끝

function tryBuild2() { // [함수] tryBuild2: [B]로 지금 미리보기 중인 기지 건설
  const next2 = nextBuildPlanet2(); // [변수] next2: 지금 지을 수 있는 천체
  if (landTarget2.info.id !== next2) { showAlert2('BUILD LOCKED · 건설 순서', next2 ? `먼저 ${solarBodies2.find((nb3) => nb3.info.id === next2).info.ko}에 기지를 지어야 합니다` : '더 지을 수 있는 곳이 없습니다'); return; } // [변수] nb3: 천체 하나 / 순서가 아니면 건설 불가
  const bType2 = buildOptions2[buildIndex2]; // [변수] bType2: 지을 기지 종류
  const bStats2 = baseStatsOn2(landTarget2.info.id, bType2); // [변수] bStats2: 이 행성에서의 성능·비용
  if (credits2 < bStats2.cost) { showAlert2('INSUFFICIENT CREDITS · 재화 부족', `건설에 ${bStats2.cost.toLocaleString()} 크레딧 필요, 보유 ${Math.floor(credits2).toLocaleString()} 크레딧`); return; } // 재화가 모자라면 경고
  credits2 -= bStats2.cost; // 재화 차감
  builtBases2[landTarget2.info.id] = { type: bType2, starter: false, queue: 0, queueTotal: 0 }; // 기지 기록
  setBaseGhost2(siteModel2, false); // 반투명 → 불투명(건설 완료)
  surfaceTag2.textContent = surfaceTagText2(landTarget2); // 위쪽 안내 갱신
  openBasePage2(); // 바로 기지 화면으로
} // tryBuild2 끝

function surfaceTagText2(body7) { // [함수] surfaceTagText2: 착륙 화면 위쪽 안내 글자 / [변수] body7: 착륙한 천체
  const head2 = `SURFACE · ${body7.info.ko} (${body7.info.en})`; // [변수] head2: 앞부분(천체 이름)
  const own3 = builtBases2[body7.info.id]; // [변수] own3: 이 천체의 기지
  if (own3) return `${head2} · ${own3.starter ? '달 초기 기지' : baseCampTypes2[own3.type].name} · [T] 이륙`; // 기지가 있으면(기지 화면이 함께 열림)
  return `${head2} · 기지 건설 모드 · [Q]/[E] 기지 종류 · [B] 건설 · [T] 이륙`; // 없으면 건설 안내
} // surfaceTagText2 끝

// ================= 3. 건설 데이터 창(쓰레기 데이터처럼, 뒤에 살짝 어두운 배경) =================
const sitePanel2 = document.getElementById('sitePanel2'); // [변수] sitePanel2: 건설 모드 데이터 창
let siteTypedAt2 = -1; // [변수] siteTypedAt2: 데이터 창 타이핑을 시작한 시각(-1이면 다시 시작해야 함)
let siteShownKey2 = ''; // [변수] siteShownKey2: 지금 창에 그린 내용 구분값(천체+종류+재화) — 바뀔 때만 다시 그림

function updateSitePanel2() { // [함수] updateSitePanel2: 건설 모드일 때 데이터 창 내용·타이핑 갱신(매 프레임)
  const building2 = landState2 === 'landed' && landTarget2 && !builtBases2[landTarget2.info.id] && !basePageOpen2; // [변수] building2: 건설 모드인지
  if (!building2) { sitePanel2.style.display = 'none'; siteShownKey2 = ''; return; } // 아니면 숨김
  const pId2 = landTarget2.info.id; // [변수] pId2: 천체 id
  const sType2 = buildOptions2[buildIndex2]; // [변수] sType2: 미리보기 중인 기지 종류
  const sInfo3 = baseCampTypes2[sType2]; // [변수] sInfo3: 기지 기본 정보
  const sSt2 = baseStatsOn2(pId2, sType2); // [변수] sSt2: 이 행성에서의 성능
  const crNow2 = Math.floor(credits2); // [변수] crNow2: 지금 재화(정수)
  const nextId2 = nextBuildPlanet2(); // [변수] nextId2: 지금 지을 수 있는 천체
  const orderOk2 = pId2 === nextId2; // [변수] orderOk2: 건설 순서가 맞는지
  const key3 = `${pId2}|${sType2}|${crNow2}|${orderOk2}`; // [변수] key3: 내용 구분값
  if (key3 !== siteShownKey2) { // 내용이 바뀌었으면 다시 그림
    const typeChanged2 = !siteShownKey2.startsWith(`${pId2}|${sType2}|`); // [변수] typeChanged2: 천체·종류가 바뀌었는지(재화만 바뀌면 타이핑 다시 안 함)
    siteShownKey2 = key3; // 기록
    const row3 = (l2, rowVal2, cls2) => `<div class="scanRow2${cls2 ? ' ' + cls2 : ''}"><span data-full="${l2}"></span><span data-full="${rowVal2}"></span></div>`; // [변수] row3: 한 줄 만드는 함수 / [변수] l2: 항목, rowVal2: 값, cls2: 강조 이름
    const pen4 = sSt2.fit === 'ok'; // [변수] pen4: 페널티 기지인지
    sitePanel2.innerHTML = `<div class="siteName2" data-full="${sInfo3.name}"></div>` // 제목: 미리보기 중인 기지 이름
      + `<div class="scanTitle2" data-full="ENVIRONMENT"></div>` // 환경 제목
      + row3('환경 요인', (baseCampPick2[pId2] || ['', '-'])[1]) // 환경 요인
      + row3('추천 기지', baseCampTypes2[(baseCampPick2[pId2] || ['none'])[0]].name) // 추천 기지
      + `<div class="scanSub2" data-full="CANDIDATE · ${buildIndex2 + 1} / ${buildOptions2.length}"></div>` // 후보 제목
      + row3('적합도', fitLabels2[sSt2.fit] + (sSt2.bonus ? ' · 보너스' : ''), pen4 ? 'warn3' : (sSt2.bonus ? 'gold3' : '')) // 적합도
      + row3('특성', sInfo3.feature) // 특성
      + row3('필요 재료', `${sSt2.cost.toLocaleString()} 크레딧`, pen4 || crNow2 < sSt2.cost ? 'warn3' : '') // 건설비
      + row3('보유 재화', `${crNow2.toLocaleString()} 크레딧`) // 보유 재화
      + row3('기지 내구도', `${sSt2.hull}`) // 내구도
      + row3('내구도 감소', `${sSt2.decay} / 분`, pen4 ? 'warn3' : '') // 감소
      + row3('재활용 효율', `${sSt2.recycle} %`, pen4 ? 'warn3' : (sSt2.bonus ? 'gold3' : '')) // 재활용 효율
      + row3('건설 순서', orderOk2 ? '건설 가능' : `먼저 ${nextId2 ? solarBodies2.find((nb4) => nb4.info.id === nextId2).info.ko : '-'}에 기지를 지어야 함`, orderOk2 ? '' : 'warn3') // [변수] nb4: 천체 하나 / 건설 순서(달 → 수성 → 금성 → 화성 → …)
      + `<div class="siteKeys2" data-full="${orderOk2 ? '[Q]/[E] 기지 종류   [B] 건설   [T] 이륙' : '[Q]/[E] 기지 종류   [T] 이륙'}"></div>`; // 조작 안내
    if (typeChanged2 || siteTypedAt2 < 0) { siteTypedAt2 = performance.now(); sitePanel2.dataset.done = '0'; } // 새 내용이면 타이핑 처음부터
    else sitePanel2.querySelectorAll('[data-full]').forEach((fe3) => { fe3.textContent = fe3.dataset.full; }); // [변수] fe3: 글자 칸 / 재화만 바뀌면 바로 전체 표시
  } // 다시 그리기 끝
  if (sitePanel2.dataset.done !== '1') { // 타이핑 중이면
    const tp2 = Math.min(1, (performance.now() - siteTypedAt2) / 1000); // [변수] tp2: 타이핑 진행률(1초에 완료, 모든 줄 동시에)
    sitePanel2.querySelectorAll('[data-full]').forEach((te2) => { te2.textContent = te2.dataset.full.slice(0, Math.ceil(te2.dataset.full.length * tp2)); }); // [변수] te2: 글자 칸 / 진행률만큼 글자 보이기
    if (tp2 >= 1) sitePanel2.dataset.done = '1'; // 완료 표시
  } // 타이핑 끝
  sitePanel2.style.display = 'block'; // 보이기
} // updateSitePanel2 끝

// ================= 4. 기지 시설 화면(오른쪽 반투명 패널 — 뒤로 기지가 보임) =================
let basePageOpen2 = false; // [변수] basePageOpen2: 기지 시설 화면이 열려 있는지
const basePage2 = document.getElementById('basePage2'); // [변수] basePage2: 기지 시설 화면
let facilityTimer2 = 0; // [변수] facilityTimer2: 시설 화면 숫자를 다시 그리기까지 남은 시간(초)

let baseCamHeight2 = 3.5; // [변수] baseCamHeight2: 기지 화면을 열기 전 조종석 높이(닫을 때 되돌림)
const baseViewLift2 = 55; // [변수] baseViewLift2: 기지 화면·건설 미리보기에서 시점을 올리는 높이(높이 올라가 기지 전체를 비스듬히 내려다봄)
const baseViewBack2 = 20; // [변수] baseViewBack2: 기지 화면·건설 미리보기에서 시점을 뒤로 물리는 거리(m) — 기지 전체가 화면 왼쪽 칸에 잘리지 않고 들어오게
const baseViewShift2 = 0.29; // [변수] baseViewShift2: 기지 화면에서 장면을 왼쪽으로 미는 정도(화면 너비 비율) — 왼쪽 42% 영역 가운데에 기지가 오게

function applyBaseView2(viewOn2) { // [함수] applyBaseView2: 기지 화면용 시점(기지를 화면 왼쪽에 고정) 켜기·끄기 / [변수] viewOn2: 켜면 true
  if (!viewOn2) { surfaceCam2.clearViewOffset(); surfaceCam2.position.y = baseCamHeight2; surfaceCam2.position.z = 0; return; } // 끄기: 원래 시점·높이·앞뒤 위치
  baseCamHeight2 = surfaceLooks2[landTarget2.info.id].gas ? 3.5 : groundHeight2(0, 0) + 3.5; // 원래 조종석 높이(땅 위 3.5, 기체 행성은 플랫폼 위 3.5) — 건설 미리보기로 이미 올라가 있어도 두 번 올라가지 않게 땅 기준으로 계산
  surfaceYaw2 = 0; // 정면(기지 쪽)
  surfacePitch2 = surfaceLooks2[landTarget2.info.id].gas ? -0.1 : -0.45; // 지상 기지는 약 26도로 내려다보고, 떠 있는 기지(기체 행성)는 살짝 내려다봄
  surfaceCam2.position.z = baseViewBack2; // 뒤로 물러나 기지 전체가 들어오게
  surfaceCam2.rotation.set(surfacePitch2, surfaceYaw2, 0); // 카메라 방향 고정(기지에서는 움직이지 않음)
  surfaceCam2.position.y = baseCamHeight2 + baseViewLift2; // 조금 높은 곳에서 기지 전체가 잘 보이게
  surfaceCam2.setViewOffset(window.innerWidth, window.innerHeight, window.innerWidth * baseViewShift2, 0, window.innerWidth, window.innerHeight); // 그리는 창을 오른쪽으로 옮겨서 기지가 화면 왼쪽에 보이게
} // applyBaseView2 끝
window.addEventListener('resize', () => { if (basePageOpen2) applyBaseView2(true); }); // 창 크기가 바뀌면 다시 맞춤

function openBasePage2() { // [함수] openBasePage2: 기지 화면 열기 — 기지가 있는 천체에 착륙하면 자동으로 열려 있음(왼쪽 기지 모습 + 오른쪽 할 일)
  basePageOpen2 = true; // 열림
  alertBox2.style.display = 'none'; // 우주에서 떠 있던 경고 문구 없애기
  emergencyReady2 = true; // 기지에 들르면 긴급 귀환 장치 재충전 (skills.js)
  alertTimer2 = 0; // 경고 타이머 초기화
  renderFacility2(); // 내용 그리기
  basePage2.style.display = 'flex'; // 보이기
  surfaceTag2.style.display = 'none'; // 위쪽 안내 숨김(패널에 제목이 있음)
  applyBaseView2(true); // 기지를 왼쪽에 고정
  if (document.pointerLockElement === document.body) document.exitPointerLock(); // 마우스 잠금 해제(버튼 클릭용)
} // openBasePage2 끝

function closeBasePage2() { // [함수] closeBasePage2: 기지 화면 닫기(이륙할 때)
  basePageOpen2 = false; // 닫힘
  basePage2.style.display = 'none'; // 숨김
  applyBaseView2(false); // 원래 시점
} // closeBasePage2 끝

function launchFromBase2() { // [함수] launchFromBase2: 기지 화면에서 이륙([T] 또는 이륙 버튼)
  closeBasePage2(); // 기지 화면 닫기
  document.body.requestPointerLock(); // 마우스 잠금(우주 비행용)
  startTransit2('launch', landTarget2); // 이륙 전환 시작 (landing.js)
} // launchFromBase2 끝

function resetBasePage2() { // [함수] resetBasePage2: 처음부터 다시 시작할 때 초기화(collect.js의 resetGame2가 부름)
  basePageOpen2 = false; // 닫힘
  basePage2.style.display = 'none'; // 숨김
  applyBaseView2(false); // 원래 시점
  sitePanel2.style.display = 'none'; // 건설 데이터 창 숨김
  resetBases2(); // 재화·기지 처음 상태로
} // resetBasePage2 끝

function lvRing2(rlv2, rmax2) { // [함수] lvRing2: 단계를 보여 주는 원형 고리(홀로그램 계기 느낌) 그림 글자 / [변수] rlv2: 지금 단계, rmax2: 최대 단계
  const rpct2 = rmax2 ? rlv2 / rmax2 : 0; // [변수] rpct2: 채운 비율(0~1)
  return `<svg class="ring5" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" class="rb5"/><circle cx="18" cy="18" r="14" class="rf5" stroke-dasharray="${(rpct2 * 87.96).toFixed(2)} 87.96" transform="rotate(-90 18 18)"/><text x="18" y="21.5">${rlv2}/${rmax2}</text></svg>`; // 바탕 고리 + 채운 고리(위에서 시계 방향) + 가운데 숫자
} // lvRing2 끝

function gaugeHtml2(gVal2, gMax2, gLbl2, gCls2) { // [함수] gaugeHtml2: 원형 퍼센트 계기(홀로그램 도넛) 그림 글자 / [변수] gVal2: 지금 값, gMax2: 최대값, gLbl2: 아래 이름, gCls2: 색 이름
  const gPct2 = gMax2 > 0 ? Math.max(0, Math.min(1, gVal2 / gMax2)) : 0; // [변수] gPct2: 채운 비율(0~1)
  return `<div class="gauge5 ${gCls2}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="gBg5"/><circle cx="32" cy="32" r="26" class="gArc5" stroke-dasharray="${(gPct2 * 163.36).toFixed(1)} 163.36" transform="rotate(-90 32 32)"/><circle cx="32" cy="32" r="20" class="gIn5"/><text x="32" y="36" class="gTxt5">${Math.round(gPct2 * 100)}%</text></svg><span>${gLbl2}</span></div>`; // 바탕 고리 + 채운 고리(위에서 시계 방향) + 안쪽 점선 고리 + 가운데 % + 아래 이름
} // gaugeHtml2 끝

function facilityHtml2() { // [함수] facilityHtml2: 시설 화면 내용(HTML 글자) 만들기
  const fId2 = landTarget2.info.id; // [변수] fId2: 천체 id
  const fb3 = builtBases2[fId2]; // [변수] fb3: 이 천체의 기지
  const fInfo2 = baseCampTypes2[fb3.type]; // [변수] fInfo2: 기지 종류 정보
  const fSt2 = baseStatsOn2(fId2, fb3.type); // [변수] fSt2: 이 행성에서의 성능(재활용 효율)
  const facCr2 = Math.floor(credits2); // [변수] facCr2: 보유 재화(정수)
  const fuelUnit2 = fuelPrice2 * (fuelPriceMul2[fb3.type] || 1); // [변수] fuelUnit2: 이 기지의 연료 1kg 값
  const fuelNeed2 = fuelMax2 - fuel2; // [변수] fuelNeed2: 가득 채우는 데 필요한 연료(kg)
  const hullNeed2 = hullMax2 - hull2; // [변수] hullNeed2: 완전 수리에 필요한 내구도
  const fuelCost2 = fuelNeed2 > 0.05 ? Math.ceil(fuelNeed2 * fuelUnit2) : 0; // [변수] fuelCost2: 연료 가득 비용(이미 가득이면 0)
  const hullCost2 = hullNeed2 > 0.05 ? Math.ceil(hullNeed2 * repairPrice2) : 0; // [변수] hullCost2: 완전 수리 비용(이미 최대면 0)
  const qLeft2 = fb3.queue; // [변수] qLeft2: 재활용 남은 스크랩
  const bar2 = (pct2, cls3) => `<div class="facBar2 ${cls3}"><i style="width:${(Math.max(0, Math.min(1, pct2)) * 100).toFixed(1)}%"></i></div>`; // [변수] bar2: 가로 막대 만드는 함수 / [변수] pct2: 비율(0~1), cls3: 색 이름
  const row4 = (l3, v3, cls4) => `<div class="baseStat2${cls4 ? ' ' + cls4 : ''}"><span>${l3}</span><span>${v3}</span></div>`; // [변수] row4: 한 줄 만드는 함수 / [변수] l3: 항목, v3: 값, cls4: 강조 이름
  const facDeco2 = `<div class="facDeco2"><span class="facStatus2">SYS · ONLINE</span><span class="facEq2"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>`; // [변수] facDeco2: 칸 맨 위 장식 줄(깜빡이는 상태 표시 + 움직이는 작은 막대 그래프) — 내용이 늘 같아서 다시 그려도 애니메이션이 끊기지 않음
  const partA2 = facDeco2 + `<div class="facHead2">BASE FACILITY · ${landTarget2.info.ko} (${landTarget2.info.en})</div>` // 장식 줄 + 제목
    + `<div class="facName2">${fb3.starter ? '달 초기 기지' : fInfo2.name}<span>${fb3.starter ? fInfo2.name + ' · 게임 시작 기지' : fInfo2.tag}</span></div>` // 기지 이름
    + `<div class="facCredits2">보유 재화 <b>${facCr2.toLocaleString()}</b> 크레딧</div>` // 보유 재화
    + `<div class="baseSub2">RECYCLE · 재활용</div>` // 재활용 제목
    + row4('적재 쓰레기', `${cargo2.toFixed(1)} t · 가치 ${cargoScrap2.toLocaleString()} 스크랩`) // 실은 쓰레기
    + row4('재활용 효율', `${fSt2.recycle} % (스크랩 → 크레딧)`) // 효율
    + row4('재활용 중', qLeft2 > 0 ? `${Math.ceil(qLeft2).toLocaleString()} 스크랩 남음 · 약 ${Math.ceil(qLeft2 / (recycleRate2 * recycleMul2))}초` : '없음') + bar2(qLeft2 > 0 && fb3.queueTotal ? 1 - qLeft2 / fb3.queueTotal : 0, 'recycle2') // 진행 상황(막대는 항상 두어 화면 구조가 바뀌지 않게)
    + `<div class="baseBtns2"><button data-act="recycle" ${cargo2 <= 0 ? 'disabled' : ''}>쓰레기 내리고 재활용 시작</button></div>` // 재활용 버튼
    + `<div class="facHint2">재활용은 기지를 떠나 있어도 계속 진행됩니다</div>` // 안내
    + `<div class="baseSub2">SERVICE · 연료 보급 · 수리</div>` // 서비스 제목
    + row4('연료', `${fuel2.toFixed(1)} / ${fuelMax2} kg`, fuelNeed2 > 0.05 ? 'warn2' : '') // 연료
    + row4('우주선 내구도', `${hull2.toFixed(1)} / ${hullMax2}`, hullNeed2 > 0.05 ? 'warn2' : '') // 내구도
    + `<div class="gaugeRow2">${gaugeHtml2(fuel2, fuelMax2, 'FUEL', 'gaugeFuel2')}${gaugeHtml2(hull2, hullMax2, 'HULL', 'gaugeHull2')}${gaugeHtml2(cargo2, cargoMax2, 'CARGO', 'gaugeRec2')}</div>` // 원형 계기 3개(연료·내구도·적재량) — 가로 막대 대신
    + `<div class="baseBtns2"><button data-act="fuel" ${fuelNeed2 <= 0.05 || facCr2 <= 0 ? 'disabled' : ''}>연료 보급 · ${fuelCost2.toLocaleString()} 크레딧${fuelUnit2 < fuelPrice2 ? ' (할인)' : ''}</button><button data-act="repair" ${hullNeed2 <= 0.05 || facCr2 <= 0 ? 'disabled' : ''}>내구도 수리 · ${hullCost2.toLocaleString()} 크레딧</button></div>` // 서비스 버튼
    + `<div class="facHint2">재화가 모자라면 가진 만큼만 채웁니다</div>` // 안내
; // [변수] partA2: 가운데 칸 위쪽(기지 이름·재화·재활용·연료 보급·수리)
  const partSkill2 = `<div class="secHead2">SKILL<span>구매 후 3단계까지 강화</span></div>` // [변수] partSkill2: 오른쪽 칸 아래쪽(스킬) / 스킬 제목
    + skillOrder2.map((sk3) => { // [변수] sk3: 스킬 종류 하나
      const slv2 = skillOwned2[sk3] || 0; // [변수] slv2: 지금 단계(0이면 안 삼)
      const smax2 = slv2 >= skillMaxLv2; // [변수] smax2: 최대 단계인지
      const sp3 = skillPrice2(sk3); // [변수] sp3: 다음 단계 가격
      return `<div class="row5 skl5${slv2 ? ' owned5' : ''}"><span class="key5">${skillDefs2[sk3].key}</span><div class="txt5"><b>${skillDefs2[sk3].name}</b><small>${skillDesc2(sk3)}</small></div><span class="pips5">${lvRing2(slv2, skillMaxLv2)}</span><button data-act="skill:${sk3}" ${smax2 || facCr2 < sp3 ? 'disabled' : ''}>${smax2 ? 'MAX' : `${slv2 ? '강화' : '구매'} ${sp3.toLocaleString()}`}</button></div>`; // 한 줄: 키 · 이름/설명 · 단계 칸 · 구매/강화 버튼
    }).join('') // 스킬 줄들 끝
; // 스킬 끝
  const upNote2 = fb3.starter ? '초기 기지에서는 불가 — 다른 행성 기지에서' : upgradeCap2(fb3.type) < upgradeMaxLv2 ? `이 기지는 ${upgradeCap2(fb3.type)}단계까지` : fb3.type === 'ringMine' ? '이 기지는 20% 할인' : '단계마다 가격 상승'; // [변수] upNote2: 업그레이드 제목 옆 안내(기지별 제한·할인)
  const partUp2 = `<div class="secHead2">UPGRADE<span>${upNote2}</span></div>` // [변수] partUp2: 가운데 칸 아래쪽(업그레이드) / 업그레이드 제목
    + upgradeOrder2.map((uk3) => { // [변수] uk3: 업그레이드 종류 하나
      const ulv2 = upgradeLv2[uk3]; // [변수] ulv2: 지금 단계
      const ucap2 = upgradeCap2(fb3.type); // [변수] ucap2: 이 기지에서 올릴 수 있는 최대 단계
      const umax2 = ulv2 >= upgradeMaxLv2; // [변수] umax2: 완전히 최대인지
      const ucost2 = upgradeCost2(uk3, fb3.type); // [변수] ucost2: 다음 단계 가격
      const ublock2 = fb3.starter || ulv2 >= ucap2 || facCr2 < ucost2; // [변수] ublock2: 버튼을 막을지(초기 기지·단계 한도·크레딧 부족)
      return `<div class="row5 upg5"><div class="txt5"><b>${upgradeDefs2[uk3].name}</b><small>${umax2 ? '최대 단계' : upgradeEffectText2(uk3)}</small></div><span class="pips5">${lvRing2(ulv2, upgradeMaxLv2)}</span><button data-act="up:${uk3}" ${ublock2 || umax2 ? 'disabled' : ''}>${umax2 ? 'MAX' : ulv2 >= ucap2 ? '한도' : `${ucost2.toLocaleString()} CR`}</button></div>`; // 한 줄: 이름/효과 · 단계 칸 · 가격 버튼
    }).join('') // 업그레이드 줄들 끝
; // 업그레이드 끝
  return `<div class="facCol2">${partA2}<div class="baseBtns2 launchRow2"><button data-act="launch">이륙 [T]</button></div></div><div class="facCol2">${facDeco2}${partUp2}${partSkill2}</div>`; // 화면 오른쪽 2/3을 두 칸으로: 가운데(기지·재활용·연료·수리·이륙), 오른쪽(업그레이드·스킬) — 스크롤 없이 한 화면에
} // facilityHtml2 끝

function renderFacility2() { // [함수] renderFacility2: 시설 화면 그리기 — 칸 안에서 바뀐 줄만 바꿔 끼워서 누르고 있는 버튼이 사라지지 않게
  const tmpBox2 = document.createElement('div'); // [변수] tmpBox2: 새 내용을 잠시 담는 상자
  tmpBox2.innerHTML = facilityHtml2(); // 새 내용 만들기
  const freshCols2 = [...tmpBox2.children]; // [변수] freshCols2: 새 칸 목록(가운데·오른쪽)
  const oldCols2 = [...basePage2.children]; // [변수] oldCols2: 지금 화면의 칸 목록
  if (freshCols2.length !== oldCols2.length) { basePage2.replaceChildren(...freshCols2); return; } // 칸 구조가 다르면 통째로 교체
  freshCols2.forEach((newCol2, colIdx2) => { // [변수] newCol2: 새 칸, colIdx2: 칸 순번
    const fresh2 = [...newCol2.children]; // [변수] fresh2: 새 줄 목록
    const old3 = [...oldCols2[colIdx2].children]; // [변수] old3: 지금 줄 목록
    if (fresh2.length !== old3.length) { oldCols2[colIdx2].replaceWith(newCol2); return; } // 줄 수가 다르면 칸 교체
    fresh2.forEach((nf2, ni2) => { if (old3[ni2].outerHTML !== nf2.outerHTML) old3[ni2].replaceWith(nf2); }); // [변수] nf2: 새 줄, ni2: 순번 / 달라진 줄만 교체
  }); // 칸 끝
} // renderFacility2 끝

basePage2.addEventListener('click', (e12) => { // [변수] e12: 클릭 이벤트 정보 / 버튼 처리(화면을 다시 그려도 동작하게 한 곳에서 받음)
  const btn2 = e12.target.closest('button'); // [변수] btn2: 누른 버튼
  if (!btn2 || btn2.disabled) return; // 버튼이 아니거나 막혀 있으면 무시
  const act2 = btn2.dataset.act; // [변수] act2: 누른 버튼 종류
  const ab2 = builtBases2[landTarget2.info.id]; // [변수] ab2: 이 천체의 기지
  if (act2 === 'recycle' && cargo2 > 0) { // 재활용 시작
    ab2.queue += cargoScrap2; // 실은 쓰레기 가치를 재활용 대기에 넣기
    ab2.queueTotal = ab2.queue; // 진행 막대 기준
    cargo2 = 0; // 적재량 비우기(쓰레기 내림)
    cargoScrap2 = 0; // 적재 가치 비우기
  } else if (act2 === 'fuel') { // 연료 보급
    const unit2 = fuelPrice2 * (fuelPriceMul2[ab2.type] || 1); // [변수] unit2: 연료 1kg 값
    const buyKg2 = Math.min(fuelMax2 - fuel2, credits2 / unit2); // [변수] buyKg2: 살 수 있는 연료(kg)
    fuel2 += buyKg2; // 연료 채우기
    credits2 = Math.max(0, credits2 - buyKg2 * unit2); // 재화 차감
  } else if (act2 === 'repair') { // 내구도 수리
    const fixPt2 = Math.min(hullMax2 - hull2, credits2 / repairPrice2); // [변수] fixPt2: 고칠 수 있는 내구도
    hull2 += fixPt2; // 수리
    credits2 = Math.max(0, credits2 - fixPt2 * repairPrice2); // 재화 차감
  } else if (act2 === 'launch') { launchFromBase2(); return; } // 이륙
  else if (act2.startsWith('up:')) buyUpgrade2(act2.slice(3), ab2.type); // 업그레이드 구매 (upgrades.js)
  else if (act2.startsWith('skill:')) buySkill2(act2.slice(6)); // 스킬 구매 (skills.js)
  renderFacility2(); // 다시 그리기
}); // 클릭 끝

function updateFacility2(fcStep2) { // [함수] updateFacility2: 시설 화면이 열려 있으면 0.25초마다 숫자 갱신(재활용 진행 등) / [변수] fcStep2: 프레임 시간
  if (!basePageOpen2) return; // 닫혀 있으면 끝
  facilityTimer2 -= fcStep2; // 시간 줄이기
  if (facilityTimer2 > 0) return; // 아직이면 끝
  facilityTimer2 = 0.25; // 다시 0.25초
  renderFacility2(); // 다시 그리기
} // updateFacility2 끝

// ================= 5. 키 입력 =================
window.addEventListener('keydown', (e11) => { // [변수] e11: 키 이벤트 정보
  if (e11.repeat || landState2 !== 'landed' || gameOver2) return; // 착륙 화면에서만
  const locked3 = document.pointerLockElement === document.body; // [변수] locked3: 게임 중인지
  const hasBase2 = !!builtBases2[landTarget2.info.id]; // [변수] hasBase2: 이 천체에 기지가 있는지
  if (e11.code === 'KeyT' && basePageOpen2) { launchFromBase2(); return; } // T: 기지 화면에서 이륙(마우스 잠금이 풀려 있어도)
  if (e11.code === 'KeyB' && locked3 && !hasBase2) tryBuild2(); // B: 건설 모드에서 건설
  if (locked3 && !hasBase2 && e11.code === 'KeyQ') changeBuildOption2(-1); // Q: 이전 기지
  if (locked3 && !hasBase2 && e11.code === 'KeyE') changeBuildOption2(1); // E: 다음 기지
}); // 키 끝

// ================= 5-1. 기지로 귀환([R], 우주에서) =================
window.addEventListener('keydown', (e13) => { // [변수] e13: 키 이벤트 정보
  if (e13.repeat || e13.code !== 'KeyR' || landState2 !== 'space' || gameOver2 || document.pointerLockElement !== document.body) return; // 우주 비행 중 R 키만
  let homeBody2 = null; // [변수] homeBody2: 돌아갈 기지가 있는 천체(가장 가까운 곳)
  let homeGap2 = Infinity; // [변수] homeGap2: 그 천체까지 거리
  solarBodies2.forEach((hb2) => { if (!builtBases2[hb2.info.id] || !hb2.mesh.visible) return; const hg2 = ship2.position.distanceTo(hb2.mesh.position); if (hg2 < homeGap2) { homeGap2 = hg2; homeBody2 = hb2; } }); // [변수] hb2: 천체 하나, hg2: 거리 / 기지가 있는 천체 중 가장 가까운 곳
  if (!homeBody2) return; // 기지가 없으면 끝(달 초기 기지가 항상 있음)
  startTransit2('land', homeBody2); // 착륙 전환(거리에 비례한 시간·게이지) (landing.js)
  transitTitle2.textContent = `RETURN TO BASE · ${homeBody2.info.ko} (${homeBody2.info.en}) 기지로 귀환`; // 제목을 귀환으로
}); // 귀환 키 끝

// ================= 6. 시작: 달 초기 기지에 착륙한 상태 =================
function startAtMoonBase2() { // [함수] startAtMoonBase2: 달 기지에 착륙한 상태로 시작(이륙해야 쓰레기를 주우러 갈 수 있음)
  setStartPose2(); // 이륙했을 때 나올 달 궤도 위치·방향 (solar.js)
  landApproachDir2.copy(ship2.position).sub(startBody2.mesh.position).normalize(); // 이륙 방향 = 시작 궤도 쪽
  landTarget2 = startBody2; // 달
  surfaceScene2 = buildSurface2(startBody2); // 달 표면 + 초기 기지 (landing.js)
  surfaceYaw2 = 0; // 정면(기지 쪽)
  surfacePitch2 = -0.08; // 살짝 아래를 내려다봄
  surfaceCam2.rotation.set(surfacePitch2, surfaceYaw2, 0); // 카메라 방향
  landState2 = 'landed'; // 착륙 상태
  surfaceTag2.textContent = surfaceTagText2(startBody2); // 위쪽 안내
  surfaceTag2.style.display = 'block'; // 보이기
} // startAtMoonBase2 끝
startAtMoonBase2(); // 게임을 처음 열 때 달 기지에서 시작
