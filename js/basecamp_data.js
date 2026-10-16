// basecamp_data.js — 베이스캠프 종류(11종)·기본 성능, 천체별 추천 기지와 적합도(적합/가능/불가)
// - 행성 정보 창의 "추천 기지"와 착륙 후 기지 선택 화면(base_select.js)에서 사용

const baseCampTypes2 = { // [변수] baseCampTypes2: 베이스캠프 종류 목록(이름, 어울리는 환경, 기본 성능) — cost 건설 재료(스크랩), hull 기지 내구도, decay 분당 내구도 감소, recycle 재활용 효율(%), feature 특성
  standard: { name: '표준 지상 기지', tag: '온화한 암석 행성용', cost: 120, hull: 100, decay: 0.5, recycle: 100, feature: '균형형 기지 · 특수 효과 없음' }, // 대기·기온이 견딜 만한 곳
  shield: { name: '차폐형 지상 기지', tag: '진공·방사선 대비', cost: 180, hull: 140, decay: 0.4, recycle: 90, feature: '두꺼운 차폐벽 · 기지 내구도 높음' }, // 대기가 없어 방사선·운석에 노출되는 곳
  heat: { name: '극한 내열·내압 기지', tag: '고온·고압 행성용', cost: 260, hull: 160, decay: 0.6, recycle: 80, feature: '고온·고압을 견딤 · 건설비가 비쌈' }, // 아주 뜨겁거나 기압이 높은 곳
  dust: { name: '방진·저온 지상 기지', tag: '모래폭풍·추위 대비', cost: 170, hull: 120, decay: 0.5, recycle: 100, feature: '방진 필터 · 모래폭풍 피해 감소' }, // 춥고 먼지 폭풍이 부는 곳
  aerostat: { name: '부유형 기지', tag: '기체 행성용(지표면 없음)', cost: 200, hull: 90, decay: 0.7, recycle: 110, feature: '대기 속에 떠 있음 · 대기 기체를 정제해 연료 충전이 저렴' }, // 땅이 없어 대기 속에 떠 있어야 하는 곳
  cryoAerostat: { name: '극저온 부유형 기지', tag: '얼음 거인용(극저온·강풍)', cost: 240, hull: 100, decay: 0.8, recycle: 100, feature: '극저온 단열 부유체 · 강풍에 버팀' }, // 땅이 없고 매우 추운 곳
  lavaTube: { name: '용암동굴 기지', tag: '지하 동굴 · 천연 차폐', cost: 90, hull: 150, decay: 0.3, recycle: 90, feature: '동굴이 방사선·운석을 막아 줌 · 건설비 저렴 · 업그레이드 최대 2단계' }, // 옛 용암이 흐르며 생긴 지하 동굴
  polarIce: { name: '극지 얼음 기지', tag: '극지방 그늘 속 얼음 채굴', cost: 150, hull: 110, decay: 0.5, recycle: 100, feature: '얼음을 녹여 연료 생산 · 연료 충전 비용 50%' }, // 햇빛이 닿지 않는 극지 분화구의 얼음
  mobile: { name: '이동형 궤도차 기지', tag: '낮·밤 경계를 따라 이동', cost: 220, hull: 100, decay: 0.5, recycle: 85, feature: '극한 온도를 피해 계속 이동 · 착륙 위치가 매번 바뀜' }, // 바퀴·레일로 움직이는 기지
  orbital: { name: '궤도 정거장', tag: '착륙 없이 궤도에 건설', cost: 160, hull: 80, decay: 0.6, recycle: 130, feature: '쓰레기 지대 바로 옆 · 재활용 효율 높음 · 쓰레기 충돌 위험' }, // 행성 위 궤도에 떠 있는 정거장
  ringMine: { name: '고리 채굴 기지', tag: '행성 고리 조각 채굴', cost: 140, hull: 110, decay: 0.6, recycle: 100, feature: '고리의 얼음·암석을 재료로 씀 · 업그레이드 재료 20% 절감' }, // 고리 속 큰 조각에 붙여 짓는 기지
  none: { name: '건설 불가', tag: '접근 위험', cost: 0, hull: 0, decay: 0, recycle: 0, feature: '-' } // 기지를 지을 수 없는 곳(태양)
}; // 베이스캠프 종류 끝

const baseOrder2 = ['standard', 'shield', 'heat', 'dust', 'aerostat', 'cryoAerostat', 'lavaTube', 'polarIce', 'mobile', 'orbital', 'ringMine']; // [변수] baseOrder2: 기지 선택 화면에 보여 줄 순서

const baseCampPick2 = { // [변수] baseCampPick2: 천체별 [추천 기지 종류, 기지 설계 때 고려할 환경 요인]
  earth: ['standard', '온화한 기온 · 두꺼운 대기 보호'], // 지구
  moon: ['shield', '대기 없음 · 우주 방사선 · 큰 일교차'], // 달
  mars: ['dust', '-65°C · 얇은 CO₂ 대기 · 모래폭풍'], // 화성
  jupiter: ['aerostat', '지표면 없음 · 강한 방사선대 · 2.5g'], // 목성
  saturn: ['aerostat', '지표면 없음 · 강풍 · 고리 파편'], // 토성
  uranus: ['cryoAerostat', '지표면 없음 · -195°C · 누운 자전축'], // 천왕성
  neptune: ['cryoAerostat', '지표면 없음 · -200°C · 시속 2,000km 강풍'], // 해왕성
  sun: ['none', '표면 약 5,500°C · 강한 복사열'] // 태양
}; // 추천 끝

const baseFit2 = { // [변수] baseFit2: 천체별 기지 적합도 — good 적합(기본 성능), ok 가능(페널티), 목록에 없으면 불가
  moon: { good: ['shield', 'lavaTube', 'polarIce', 'orbital'], ok: ['standard', 'dust', 'mobile', 'heat'] }, // 달: 동굴·극지 얼음이 실제로 있음
  mars: { good: ['dust', 'lavaTube', 'polarIce', 'orbital'], ok: ['standard', 'shield', 'mobile', 'heat'] }, // 화성: 동굴·극관 얼음
  jupiter: { good: ['aerostat', 'orbital'], ok: ['cryoAerostat'] }, // 목성
  saturn: { good: ['aerostat', 'orbital', 'ringMine'], ok: ['cryoAerostat'] }, // 토성: 큰 고리
  uranus: { good: ['cryoAerostat', 'orbital'], ok: ['aerostat', 'ringMine'] }, // 천왕성: 희미한 고리
  neptune: { good: ['cryoAerostat', 'orbital'], ok: ['aerostat'] } // 해왕성
}; // 적합도 끝

const baseBonus2 = {}; // [변수] baseBonus2: 숨은 정답 보너스(재활용 효율 배수) — 금성을 빼면서 지금은 없음(나중에 다른 천체에 넣을 수 있게 남겨 둠)
const baseCostScale2 = 10; // [변수] baseCostScale2: 건설비 배수(표의 값 × 10 크레딧) — 쓰레기를 여러 번 모아 와야 지을 수 있게
const basePenalty2 = { cost: 1.5, decay: 2.0, recycle: 0.7 }; // [변수] basePenalty2: '가능' 기지 페널티 — 건설비 ×1.5, 내구도 감소 ×2, 재활용 효율 ×0.7

function baseFitOf2(planetId2, typeId2) { // [함수] baseFitOf2: 이 천체에서 이 기지의 적합도('rec' 추천 / 'good' 적합 / 'ok' 가능 / 'no' 불가) / [변수] planetId2: 천체 id, typeId2: 기지 종류
  if (baseCampPick2[planetId2] && baseCampPick2[planetId2][0] === typeId2) return 'rec'; // 추천 기지
  const fitRow2 = baseFit2[planetId2]; // [변수] fitRow2: 이 천체의 적합도 표
  if (!fitRow2) return 'no'; // 표가 없으면 불가
  if (fitRow2.good.includes(typeId2)) return 'good'; // 적합
  if (fitRow2.ok.includes(typeId2)) return 'ok'; // 가능(페널티)
  return 'no'; // 불가
} // baseFitOf2 끝

function baseStatsOn2(planetId3, typeId3) { // [함수] baseStatsOn2: 이 천체에 지었을 때 실제 성능(페널티·보너스 반영) / [변수] planetId3: 천체 id, typeId3: 기지 종류
  const baseInfo2 = baseCampTypes2[typeId3]; // [변수] baseInfo2: 기본 성능
  const fit2 = baseFitOf2(planetId3, typeId3); // [변수] fit2: 적합도
  const pen2 = fit2 === 'ok'; // [변수] pen2: 페널티를 받는지
  const bonus2 = (baseBonus2[planetId3] && baseBonus2[planetId3][typeId3]) || 1; // [변수] bonus2: 보너스 배수(없으면 1)
  return { // 계산 결과
    fit: fit2, // 적합도
    cost: testOneDebris2 ? 0 : Math.round(baseInfo2.cost * baseCostScale2 * testCostScale2 * (pen2 ? basePenalty2.cost : 1)), // 건설 재료(크레딧) — 끝까지 확인용(testOneDebris2)이면 0(쓰레기 1개로는 건설비를 못 모아서 다음 행성이 안 열리므로)
    hull: baseInfo2.hull, // 기지 내구도
    decay: +(baseInfo2.decay * (pen2 ? basePenalty2.decay : 1)).toFixed(2), // 분당 내구도 감소
    recycle: Math.round(baseInfo2.recycle * (pen2 ? basePenalty2.recycle : 1) * bonus2), // 재활용 효율(%)
    bonus: bonus2 > 1 // 보너스가 있는지
  }; // 결과 끝
} // baseStatsOn2 끝
