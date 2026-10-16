// debris_data.js — 쓰레기 데이터: 성분 후보·밀도, 무게·연식 계산, 성분 비율 만들기

// ----- (4) 성분 데이터 -----
const rockElements2 = ['철 (Fe)', '니켈 (Ni)', '규산염 (SiO₄)', '마그네슘 (Mg)', '탄소 (C)', '황화철 (FeS)', '코발트 (Co)']; // [변수] rockElements2: 운석에 있을 법한 성분(예전 전체 목록 — 지금은 아래 등급별 목록을 사용)
const partElements2 = ['알루미늄 (Al)', '티타늄 (Ti)', '구리 (Cu)', '탄소섬유 (CFRP)', '실리콘 (Si)', '스테인리스강', '금 박막 (Au)', '캡톤 필름']; // [변수] partElements2: 우주선 부품에 있을 법한 성분(예전 전체 목록)

const tierElements2 = { // [변수] tierElements2: 등급별 성분 후보 [운석용, 부품용] — 평범 / 금속 / 희귀
  common: [['규산염 (SiO₄)', '마그네슘 (Mg)', '탄소 (C)', '황화철 (FeS)'], ['알루미늄 (Al)', '탄소섬유 (CFRP)', '실리콘 (Si)', '캡톤 필름']], // 평범: 흔한 암석 광물, 가벼운 구조재
  metal: [['철 (Fe)', '니켈 (Ni)', '코발트 (Co)'], ['티타늄 (Ti)', '구리 (Cu)', '스테인리스강']], // 금속: 쓸모 있는 금속
  rare: [['백금 (Pt)', '이리듐 (Ir)', '팔라듐 (Pd)'], ['금 박막 (Au)', '은 (Ag)', '희토류 자석 (NdFeB)']] // 희귀: 소행성의 백금족 금속, 전자 부품의 귀금속
}; // 등급별 성분 끝
const zoneTierOdds2 = { // [변수] zoneTierOdds2: 궤도별 기본 등급 확률 { metal 금속(보라), rare 희귀(금색) } — 바깥 행성으로 갈수록 조금씩 높아짐
  earth: { metal: 0.015, rare: 0 }, // 지구: 금속은 아주 드묾(1.5%), 희귀는 안 나옴
  mars: { metal: 0.08, rare: 0 }, // 화성: 금속이 나오기 시작(8%), 희귀는 안 나옴
  jupiter: { metal: 0.11, rare: 0.005 }, // 목성: 금속 11%, 희귀는 아주 드묾(0.5%)
  saturn: { metal: 0.14, rare: 0.03 }, // 토성: 금속 14%, 희귀가 나오기 시작(3%)
  uranus: { metal: 0.17, rare: 0.045 }, // 천왕성: 금속 17%, 희귀 4.5%
  neptune: { metal: 0.2, rare: 0.06 } // 해왕성: 금속 20%, 희귀 6%
}; // 궤도별 확률 끝
let tierBoost2 = 1; // [변수] tierBoost2: 금속·희귀 확률에 곱하는 배수(업그레이드 단계 × 희귀 탐사 스킬 — upgrades.js의 applyUpgrades2가 계산) — 곱하기라서 0%인 궤도는 계속 0%
const tierCredit2 = { common: 50, metal: 150, rare: 500 }; // [변수] tierCredit2: 등급별 기본 크레딧(쓰레기 가치는 이 등급 하나로 정함, 성분 목록도 같은 등급에서 뽑힘 — 희귀할수록 확실히 큼)
const avgMassT2 = { rock: 54, part: 14 }; // [변수] avgMassT2: 종류별 평균 무게(t) — 같은 종류 안에서 큰 쓰레기일수록 조금 더 주기 위한 기준(부품은 무게 배수만큼 함께 올려서 크레딧은 예전과 같음)

const densities2 = { '철 (Fe)': 7.87, '니켈 (Ni)': 8.9, '규산염 (SiO₄)': 3.3, '마그네슘 (Mg)': 1.74, '탄소 (C)': 2.2, '황화철 (FeS)': 4.6, '코발트 (Co)': 8.9, '알루미늄 (Al)': 2.7, '티타늄 (Ti)': 4.5, '구리 (Cu)': 8.96, '탄소섬유 (CFRP)': 1.6, '실리콘 (Si)': 2.33, '스테인리스강': 7.9, '금 박막 (Au)': 2.0, '캡톤 필름': 1.42, '백금 (Pt)': 21.45, '이리듐 (Ir)': 22.56, '팔라듐 (Pd)': 12.0, '은 (Ag)': 10.49, '희토류 자석 (NdFeB)': 7.5 }; // [변수] densities2: 성분별 밀도(톤/㎥ = g/㎤), 무게 계산용
const fillRatio2 = { rock: 0.85, part: 0.25 }; // [변수] fillRatio2: 속이 꽉 찬 정도(운석은 작은 구멍이 있는 덩어리, 부품은 속이 빈 구조)
const partMassMul2 = 20; // [변수] partMassMul2: 부품 쓰레기 무게 배수 — 겉껍데기만 계산하면 평균 0.7t으로 너무 가벼워서, 안쪽 장비·남은 연료·엔진 같은 무거운 부분을 반영해 평균 약 13t(운석 평균 약 39t의 1/3)으로

function makeProperties2(kind3, composition2, volume3, scale2, size2) { // [함수] makeProperties2: 크기·무게·연식 정보 만들기 / [변수] kind3: 종류, composition2: 성분 목록, volume3: 원본 부피, scale2: 크기 배율, size2: 지름(m)
  const density2 = composition2.reduce((acc2, comp2) => acc2 + densities2[comp2.name] * comp2.percent / 100, 0); // [변수] density2: 성분 비율로 섞은 평균 밀도 / [변수] acc2: 누적값, comp2: 성분 하나
  const massKg2 = volume3 * Math.pow(scale2, 3) * fillRatio2[kind3] * density2 * 1000 * (kind3 === 'part' ? partMassMul2 : 1); // [변수] massKg2: 무게(kg) = 부피 × 배율³ × 채움 비율 × 밀도 × 1000 (부품은 무게 배수를 곱함)
  const massText2 = massKg2 >= 1000 ? `약 ${(massKg2 / 1000).toFixed(1)} t` : `약 ${Math.round(massKg2)} kg`; // [변수] massText2: 1톤 이상이면 t, 아니면 kg으로 표시
  let ageText2; // [변수] ageText2: 연식 표시 글자
  if (kind3 === 'rock') { // 운석 조각이면
    const logMin2 = Math.log(30); // [변수] logMin2: 최소 연대 30년(로그 값)
    const logMax2 = Math.log(4.6e9); // [변수] logMax2: 최대 연대 46억 년(로그 값)
    const rockYears2 = Math.exp(logMin2 + Math.random() * (logMax2 - logMin2)); // [변수] rockYears2: 연대(년) — 로그 비율로 뽑아서 수십 년·수만 년·수억 년이 고르게 나옴
    ageText2 = formatYears2(rockYears2); // 보기 좋은 단위로 바꿔 표시
  } else { // 우주선 부품이면
    const nowYear2 = new Date().getFullYear(); // [변수] nowYear2: 올해
    const ageYears2 = 1 + Math.floor(Math.random() * (nowYear2 - 1960)); // [변수] ageYears2: 사용 연수(1년 ~ 1960년 이후 우주 개발 기간)
    ageText2 = `약 ${ageYears2}년 (${nowYear2 - ageYears2}년경 발사)`; // 예: "약 23년 (2003년경 발사)"
  } // 연식 끝
  const rows2 = [ // [변수] rows2: 분석 창에 표시할 항목 목록
    { label: '종류', value: kind3 === 'rock' ? '운석 조각' : '우주선 부품' }, // 종류
    { label: '크기', value: `약 ${size2.toFixed(1)} m` }, // 크기(가장 긴 지름)
    { label: '무게', value: massText2 }, // 무게
    { label: kind3 === 'rock' ? '형성 연대' : '사용 연수', value: ageText2 } // 연식
  ]; // 목록 끝
  return { rows: rows2, massKg: massKg2 }; // 표시 항목과 실제 무게(kg) 함께 돌려주기(무게는 용량 계산에 사용)
} // makeProperties2 끝

function formatYears2(years2) { // [함수] formatYears2: 년 수를 '년 / 만 년 / 억 년' 단위로 바꾸기 / [변수] years2: 년 수
  if (years2 >= 1e8) return `약 ${Math.round(years2 / 1e8)}억 년`; // 1억 년 이상 → 억 년
  if (years2 >= 1e4) return `약 ${Math.round(years2 / 1e4).toLocaleString()}만 년`; // 1만 년 이상 → 만 년
  return `약 ${Math.round(years2).toLocaleString()}년`; // 그 밖 → 년
} // formatYears2 끝

function pickTier2(tierZone2) { // [함수] pickTier2: 이번 쓰레기의 등급 뽑기('common' 평범 / 'metal' 금속 / 'rare' 희귀) — 궤도별 확률 × 배수 / [변수] tierZone2: 쓰레기가 생기는 궤도(천체 id)
  const tierBase2 = zoneTierOdds2[tierZone2] || { metal: 0, rare: 0 }; // [변수] tierBase2: 그 궤도의 기본 확률(궤도 밖이면 평범만)
  const tierRoll2 = Math.random(); // [변수] tierRoll2: 0~1 무작위 값
  if (tierRoll2 < tierBase2.rare * tierBoost2) return 'rare'; // 희귀
  if (tierRoll2 < (tierBase2.rare + tierBase2.metal) * tierBoost2) return 'metal'; // 금속
  return 'common'; // 평범
} // pickTier2 끝


function makeComposition2(kind2, tier2) { // [함수] makeComposition2: 등급에 맞는 성분 3가지와 비율(합계 100%) 만들기 / [변수] kind2: 'rock' 또는 'part', tier2: 등급
  const side2 = kind2 === 'rock' ? 0 : 1; // [변수] side2: 운석(0)·부품(1) 중 어느 목록을 쓸지
  const mainList2 = tierElements2[tier2][side2]; // [변수] mainList2: 이 등급의 주 성분 후보
  const fillerList2 = tier2 === 'rare' ? [...tierElements2.metal[side2], ...tierElements2.common[side2]] : tierElements2.common[side2]; // [변수] fillerList2: 나머지 성분 후보(희귀는 금속·평범 섞임, 금속은 평범 섞임)
  const mainPick2 = mainList2[Math.floor(Math.random() * mainList2.length)]; // [변수] mainPick2: 주 성분 하나(가장 비율이 큼)
  const fillers2 = (tier2 === 'common' ? mainList2.filter((fe2) => fe2 !== mainPick2) : fillerList2).sort(() => Math.random() - 0.5).slice(0, 2); // [변수] fillers2: 나머지 성분 2개 / [변수] fe2: 후보 하나
  const picked2 = [mainPick2, ...fillers2]; // [변수] picked2: 고른 성분 3개(주 성분이 맨 앞)
  const weights2 = picked2.map(() => 0.2 + Math.random()).sort((wa2, wb2) => wb2 - wa2); // [변수] weights2: 무작위 비중(큰 순서) / [변수] wa2·wb2: 비교할 두 값
  const total2 = weights2.reduce((sum2, wt2) => sum2 + wt2, 0); // [변수] total2: 비중 합계 / [변수] sum2: 누적값, wt2: 비중 하나
  const percents2 = weights2.map((wt3) => Math.round(wt3 / total2 * 100)); // [변수] percents2: 퍼센트로 바꾼 값 / [변수] wt3: 비중 하나
  percents2[0] += 100 - percents2.reduce((sum3, pc2) => sum3 + pc2, 0); // 반올림 오차를 첫 성분에 더해 합계를 정확히 100으로 / [변수] sum3: 누적값, pc2: 퍼센트 하나
  return picked2.map((elName2, ei2) => ({ name: elName2, percent: percents2[ei2] })); // [변수] elName2: 성분 이름, ei2: 순번 / {이름, 퍼센트} 목록 돌려주기
} // makeComposition2 끝

function scrapValue2(tier3, massKg3, kind4) { // [함수] scrapValue2: 쓰레기 하나의 가치(크레딧) = 등급 기본값 × 크기 보정(0.8~1.2배) — 등급 범위가 겹치지 않아 항상 희귀 > 금속 > 평범 / [변수] tier3: 등급, massKg3: 무게(kg), kind4: 'rock' 또는 'part'
  const massRatio2 = THREE.MathUtils.clamp(massKg3 / 1000 / avgMassT2[kind4], 0.5, 1.5); // [변수] massRatio2: 같은 종류 평균 대비 무게(0.5~1.5로 제한)
  return Math.round(tierCredit2[tier3] * (0.8 + 0.4 * (massRatio2 - 0.5))); // 평범 40~60, 금속 120~180, 희귀 400~600
} // scrapValue2 끝
