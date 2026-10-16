// upgrades.js — 우주선 업그레이드 6종: 내구도 / 용량 / 연료탱크 / 엔진 / 재활용 속도 / 수거 거리
// - 재활용으로 얻은 크레딧으로 기지에서 구매(달 초기 기지는 불가, 다른 행성에 지은 기지에서만)
// - 업그레이드를 할수록 금속·희귀 쓰레기가 더 자주 나옴(전체 업그레이드 단계 합계에 비례)
// - 값(증가량·가격)은 나중에 플레이하며 조정

const upgradeOrder2 = ['hull', 'cargo', 'fuel', 'engine', 'recycle', 'reach']; // [변수] upgradeOrder2: 업그레이드 종류 순서(화면 표시 순서)
const upgradeDefs2 = { // [변수] upgradeDefs2: 업그레이드 종류별 이름과 단계당 효과 설명
  hull: { name: '내구도', step: '최대 내구도 +25' }, // 선체 보강
  cargo: { name: '용량', step: '최대 적재량 +150 t' }, // 화물칸 확장
  fuel: { name: '연료탱크', step: '최대 연료 +150 kg' }, // 연료탱크 확장
  engine: { name: '엔진', step: '무게 패널티 -15% · 최고 속도 +10%' }, // 엔진 개량
  recycle: { name: '재활용 속도', step: '재활용 속도 +40%' }, // 재활용 설비 개량
  reach: { name: '수거 거리', step: '수거 가능 거리 +10 m(약 +210 μAU)' } // 수거 팔·견인 장치 개량
}; // 종류 끝
const upgradeMaxLv2 = 5; // [변수] upgradeMaxLv2: 업그레이드 최대 단계
const upgradeCostBase2 = 400; // [변수] upgradeCostBase2: 1단계 가격(크레딧) — 보통 플레이로 천왕성 궤도를 다 치울 즈음 업그레이드가 약 90% 끝나게(지구·화성은 금속·희귀가 드물어 초반 수입이 적은 것 반영)
const upgradeCostGrowth2 = 1.6; // [변수] upgradeCostGrowth2: 단계마다 가격이 늘어나는 배수(400 → 640 → 1,024 → 1,638 → 2,621)
const shipBase2 = { hull: 100, cargo: 400, fuel: 400 }; // [변수] shipBase2: 업그레이드 전 기본값(내구도, 적재량 t, 연료 kg)
const upgradeLv2 = { hull: 0, cargo: 0, fuel: 0, engine: 0, recycle: 0, reach: 0 }; // [변수] upgradeLv2: 지금 업그레이드 단계
let engineMassCut2 = 0; // [변수] engineMassCut2: 엔진 업그레이드로 줄어든 무게 패널티 비율(0~0.75) — ship.js의 getMassFactor2에서 사용
let engineSpeedMul2 = 1; // [변수] engineSpeedMul2: 엔진 업그레이드로 늘어난 최고 속도 배수 — ship.js에서 사용
let recycleMul2 = 1; // [변수] recycleMul2: 재활용 속도 배수 — base_select.js에서 사용

function applyUpgrades2() { // [함수] applyUpgrades2: 지금 단계에 맞게 우주선 성능·쓰레기 확률 다시 계산
  hullMax2 = shipBase2.hull + 25 * upgradeLv2.hull; // 최대 내구도
  cargoMax2 = shipBase2.cargo + 150 * upgradeLv2.cargo; // 최대 적재량
  fuelMax2 = shipBase2.fuel + 150 * upgradeLv2.fuel; // 최대 연료(400 → 최대 1,150 kg)
  engineMassCut2 = 0.15 * upgradeLv2.engine; // 무게 패널티 감소
  engineSpeedMul2 = 1 + 0.1 * upgradeLv2.engine; // 최고 속도 증가
  recycleMul2 = 1 + 0.4 * upgradeLv2.recycle; // 재활용 속도 증가(최대 3배)
  pickupRange2 = 35 + 10 * upgradeLv2.reach; // 수거 가능 거리(collect.js)
  const totalLv2 = upgradeOrder2.reduce((ts2, uk2) => ts2 + upgradeLv2[uk2], 0); // [변수] totalLv2: 전체 업그레이드 단계 합계(0~30) / [변수] ts2: 누적값, uk2: 종류 하나
  const skillBonus2 = typeof rareBoostBonus2 === 'function' ? rareBoostBonus2() : 0; // [변수] skillBonus2: 희귀 탐사 스킬로 늘어나는 배수(skills.js — 아직 안 불러왔으면 0)
  tierBoost2 = (1 + 0.012 * totalLv2) * (1 + skillBonus2); // 금속·희귀 확률 배수(업그레이드 1단계마다 +1.2% × 희귀 탐사 스킬) — 궤도별 확률에 곱함 (debris_data.js)
} // applyUpgrades2 끝

function upgradeCap2(baseType2) { // [함수] upgradeCap2: 이 기지에서 올릴 수 있는 최대 단계(용암동굴 기지는 2단계까지) / [변수] baseType2: 기지 종류
  return baseType2 === 'lavaTube' ? 2 : upgradeMaxLv2; // 용암동굴 기지 특성 반영
} // upgradeCap2 끝

function upgradeCost2(upKey2, baseType3) { // [함수] upgradeCost2: 다음 단계 가격(고리 채굴 기지는 20% 할인) / [변수] upKey2: 업그레이드 종류, baseType3: 기지 종류
  return Math.round(upgradeCostBase2 * testCostScale2 * Math.pow(upgradeCostGrowth2, upgradeLv2[upKey2]) * (baseType3 === 'ringMine' ? 0.8 : 1)); // 단계가 오를수록 비싸짐
} // upgradeCost2 끝

function upgradeEffectText2(upKey3) { // [함수] upgradeEffectText2: 지금 값 → 다음 단계 값 글자 / [변수] upKey3: 업그레이드 종류
  const lv3 = upgradeLv2[upKey3]; // [변수] lv3: 지금 단계
  if (upKey3 === 'hull') return `${shipBase2.hull + 25 * lv3} → ${shipBase2.hull + 25 * (lv3 + 1)}`; // 내구도
  if (upKey3 === 'cargo') return `${shipBase2.cargo + 150 * lv3} → ${shipBase2.cargo + 150 * (lv3 + 1)} t`; // 용량
  if (upKey3 === 'fuel') return `${shipBase2.fuel + 150 * lv3} → ${shipBase2.fuel + 150 * (lv3 + 1)} kg`; // 연료탱크
  if (upKey3 === 'engine') return `무게 -${15 * (lv3 + 1)}% · 속도 +${10 * (lv3 + 1)}%`; // 엔진(다음 단계 값: 무게 패널티 감소·최고 속도 증가)
  if (upKey3 === 'reach') return `${toAU2(35 + 10 * lv3)} → ${toAU2(35 + 10 * (lv3 + 1))}`; // 수거 거리
  return `${(1 + 0.4 * lv3).toFixed(1)}배 → ${(1 + 0.4 * (lv3 + 1)).toFixed(1)}배`; // 재활용 속도
} // upgradeEffectText2 끝

function buyUpgrade2(upKey4, baseType4) { // [함수] buyUpgrade2: 업그레이드 구매(크레딧 차감 → 단계 올림 → 성능 반영) / [변수] upKey4: 업그레이드 종류, baseType4: 지금 기지 종류
  if (upgradeLv2[upKey4] >= upgradeCap2(baseType4)) return; // 최대 단계면 끝
  const price2 = upgradeCost2(upKey4, baseType4); // [변수] price2: 가격
  if (credits2 < price2) return; // 크레딧이 모자라면 끝(버튼이 막혀 있음)
  credits2 -= price2; // 크레딧 차감
  upgradeLv2[upKey4] += 1; // 단계 올림
  applyUpgrades2(); // 성능 반영
  if (upKey4 === 'hull') hull2 = Math.min(hullMax2, hull2 + 25); // 늘어난 만큼 내구도도 채움
} // buyUpgrade2 끝

function resetUpgrades2() { // [함수] resetUpgrades2: 업그레이드 초기화(처음부터 다시 시작할 때)
  upgradeOrder2.forEach((rk4) => { upgradeLv2[rk4] = 0; }); // [변수] rk4: 종류 하나 / 모두 0단계
  applyUpgrades2(); // 기본 성능으로
  fuel2 = fuelMax2; // 연료 가득
  hull2 = hullMax2; // 내구도 최대
} // resetUpgrades2 끝
