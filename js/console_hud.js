// console_hud.js — 하단 조종 콘솔 표시: 앰버 화면 글자·막대, 아날로그 바늘 계기

const speedText2 = document.getElementById('speedText2'); // [변수] speedText2: 속도 표시 요소
const fuelText2 = document.getElementById('fuelText2'); // [변수] fuelText2: 연료 숫자 표시 요소
const fuelTape2 = document.getElementById('fuelTape2'); // [변수] fuelTape2: 연료 분할 막대 요소
const cargoText2 = document.getElementById('cargoText2'); // [변수] cargoText2: 적재량 숫자 표시 요소
const cargoTape2 = document.getElementById('cargoTape2'); // [변수] cargoTape2: 적재량 분할 막대 요소
const hullText2 = document.getElementById('hullText2'); // [변수] hullText2: 내구도 숫자 표시 요소
const hullTape2 = document.getElementById('hullTape2'); // [변수] hullTape2: 내구도 분할 막대 요소
const massText2 = document.getElementById('massText2'); // [변수] massText2: 전체 무게 표시 요소
const burnText2 = document.getElementById('burnText2'); // [변수] burnText2: 연료 소모율 표시 요소
const effText2 = document.getElementById('effText2'); // [변수] effText2: 가속 효율 표시 요소
const metText2 = document.getElementById('metText2'); // [변수] metText2: 임무 경과 시간 표시 요소
const mfdStatus2 = document.getElementById('mfdStatus2'); // [변수] mfdStatus2: 상태 문구 요소
let missionTime2 = 0; // [변수] missionTime2: 임무 경과 시간(초, 게임 중일 때만 흐름)

function makeDial2(svgId2, maxValue2, majorCount2, redFrom2, redTo2) { // [함수] makeDial2: 아날로그 바늘 계기 그리기 / [변수] svgId2: 그릴 SVG id, maxValue2: 최대 눈금 값, majorCount2: 큰 눈금 칸 수, redFrom2·redTo2: 빨간 경고 구간(0~1 비율)
  const dialSvg2 = document.getElementById(svgId2); // [변수] dialSvg2: 계기를 그릴 SVG
  const polar2 = (frac2, rad3) => { const ang2 = (-135 + 270 * frac2) * Math.PI / 180; return [50 + rad3 * Math.sin(ang2), 50 - rad3 * Math.cos(ang2)]; }; // [변수] polar2: 비율·반지름 → 좌표 변환 함수 / [변수] frac2: 0~1 위치, rad3: 중심에서 거리, ang2: 각도(라디안, 7시~5시 방향 270도)
  const dialId2 = svgId2 + 'G'; // [변수] dialId2: 이 계기 SVG 안의 그라데이션 이름 앞부분(계기마다 겹치지 않게)
  let svgText2 = `<defs><linearGradient id="${dialId2}bz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a828b"/><stop offset="0.45" stop-color="#2a2e33"/><stop offset="1" stop-color="#4a5057"/></linearGradient><radialGradient id="${dialId2}fc" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#1e2124"/><stop offset="1" stop-color="#060708"/></radialGradient><radialGradient id="${dialId2}cp" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#b9c0c7"/><stop offset="1" stop-color="#2a2e33"/></radialGradient><linearGradient id="${dialId2}gl" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`; // [변수] svgText2: 계기 SVG 내용을 모으는 글자 / 테두리(위가 밝은 금속)·문자판·중심 뚜껑·유리 반사 그라데이션
  svgText2 += `<circle cx="50" cy="50" r="49" fill="url(#${dialId2}bz)" />`; // 바깥 금속 테두리(위쪽이 빛을 받음)
  svgText2 += '<circle cx="50" cy="50" r="45.5" fill="#050607" />'; // 테두리 안쪽 그늘 틈
  svgText2 += `<circle cx="50" cy="50" r="44" fill="url(#${dialId2}fc)" />`; // 검은 문자판(가운데가 살짝 밝음)
  if (redTo2 > redFrom2) { const ra2 = polar2(redFrom2, 37); const rb2 = polar2(redTo2, 37); svgText2 += `<path d="M ${ra2[0]} ${ra2[1]} A 37 37 0 ${(redTo2 - redFrom2) > 0.667 ? 1 : 0} 1 ${rb2[0]} ${rb2[1]}" fill="none" stroke="#d23b2b" stroke-width="4" />`; } // [변수] ra2·rb2: 빨간 구간 시작·끝 좌표 / 빨간 경고 호
  const tickTotal2 = majorCount2 * 5; // [변수] tickTotal2: 전체 눈금 수(큰 눈금 사이에 작은 눈금 4개)
  for (let tk2 = 0; tk2 <= tickTotal2; tk2++) { // [변수] tk2: 눈금 순번
    const isMajor2 = tk2 % 5 === 0; // [변수] isMajor2: 큰 눈금인지 여부
    const p1 = polar2(tk2 / tickTotal2, 41); // [변수] p1: 눈금 바깥 끝 좌표
    const p2 = polar2(tk2 / tickTotal2, isMajor2 ? 33 : 37); // [변수] p2: 눈금 안쪽 끝 좌표(큰 눈금이 더 김)
    svgText2 += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#ece8dc" stroke-width="${isMajor2 ? 1.7 : 0.7}" stroke-linecap="square" />`; // 눈금 선(흰 인쇄)
    if (isMajor2) { const pn2 = polar2(tk2 / tickTotal2, 25); svgText2 += `<text x="${pn2[0]}" y="${pn2[1]}" fill="#e8e2d0" font-size="8" font-family="Consolas, monospace" text-anchor="middle" dominant-baseline="middle">${Math.round(maxValue2 * tk2 / tickTotal2)}</text>`; } // [변수] pn2: 숫자 위치 / 큰 눈금 숫자
  } // 눈금 끝
  svgText2 += '<g class="needle2"><polygon points="48.6,60 51.4,60 50.6,12 49.4,12" fill="#000" opacity="0.45" transform="translate(1.2 1.6)" /><polygon points="48.6,60 51.4,60 50.6,12 49.4,12" fill="#f4f1e8" /><polygon points="49.4,12 50.6,12 50.5,22 49.5,22" fill="#ff7a2e" /></g>'; // 바늘(회전시킬 묶음): 문자판에 떨어진 그림자 + 흰 바늘 + 주황 끝
  svgText2 += `<circle cx="50" cy="50" r="5" fill="url(#${dialId2}cp)" stroke="#000" stroke-width="0.8" />`; // 바늘 중심 금속 뚜껑
  svgText2 += `<circle cx="50" cy="50" r="44" fill="url(#${dialId2}gl)" />`; // 유리 덮개 전체 반사(위쪽이 밝음)
  svgText2 += '<path d="M 18 34 A 36 36 0 0 1 58 13 A 40 40 0 0 0 22 40 Z" fill="#fff" opacity="0.16" />'; // 유리 덮개 위쪽 반달 반사광
  dialSvg2.innerHTML = svgText2; // SVG에 넣기
  return { needle: dialSvg2.querySelector('.needle2'), max: maxValue2, shown: 0 }; // 바늘 요소·최대값·현재 표시값을 돌려줌
} // makeDial2 끝
const dialFuel2 = makeDial2('dialFuel2', 500, 5, 0, 0.2); // [변수] dialFuel2: 연료 계기(0~500kg, 20% 이하 빨강)
const dialVel2 = makeDial2('dialVel2', 20, 4, 0, 0); // [변수] dialVel2: 속도 계기(0~20m/s)
const dialHull2 = makeDial2('dialHull2', 100, 5, 0, 0.25); // [변수] dialHull2: 내구도 계기(0~100%, 25% 이하 빨강)
const dialCargo2 = makeDial2('dialCargo2', 500, 5, 0.9, 1); // [변수] dialCargo2: 적재량 계기(0~500t, 90% 이상 빨강)

function moveNeedle2(dialObj2, value2, stepTime3) { // [함수] moveNeedle2: 바늘을 실제 계기처럼 살짝 늦게 따라가게 움직임 / [변수] dialObj2: 계기, value2: 목표값, stepTime3: 프레임 시간
  dialObj2.shown += (value2 - dialObj2.shown) * Math.min(1, stepTime3 * 4); // 목표값 쪽으로 조금씩 이동
  const needleAngle2 = -135 + 270 * Math.min(1, Math.max(0, dialObj2.shown / dialObj2.max)); // [변수] needleAngle2: 바늘 각도(도)
  dialObj2.needle.setAttribute('transform', `rotate(${needleAngle2.toFixed(2)} 50 50)`); // 바늘 회전
} // moveNeedle2 끝

function swingValue2(swDial2, swT2, swSeed2) { // [함수] swingValue2: 블랙홀 중력에 계기가 고장 난 것처럼 바늘이 좌우로 마구 흔들리는 목표값 만들기 / [변수] swDial2: 계기, swT2: 지금 시각(초), swSeed2: 계기마다 다르게 흔들리게 하는 번호
  const swWave2 = Math.sin(swT2 * (4 + swSeed2 * 1.3) + swSeed2 * 1.7) * 0.9 + Math.sin(swT2 * (11 + swSeed2 * 2.1) + swSeed2) * 0.3; // [변수] swWave2: 느린 큰 흔들림 + 빠른 잔떨림을 섞은 값(-1.2~1.2)
  return swDial2.max * (0.5 + 0.5 * swWave2); // 눈금 전체(0~최대)를 넘나드는 값으로 바꿔 돌려주기(넘치는 부분은 moveNeedle2가 끝에서 멈춤)
} // swingValue2 끝

const annFuelEl2 = document.getElementById('annFuel2'); // [변수] annFuelEl2: 경고등 LOW FUEL
const annHullEl2 = document.getElementById('annHull2'); // [변수] annHullEl2: 경고등 HULL
const annCargoEl2 = document.getElementById('annCargo2'); // [변수] annCargoEl2: 주의등 CARGO
const annBoostEl2 = document.getElementById('annBoost2'); // [변수] annBoostEl2: 작동등 BOOST
const annShieldEl2 = document.getElementById('annShield2'); // [변수] annShieldEl2: 작동등 SHIELD
const annCombatEl2 = document.getElementById('annCombat2'); // [변수] annCombatEl2: 경고등 HOSTILE
function setAnn2(annEl2, annCls2, annOn2) { // [함수] setAnn2: 경고등 켜고 끄기 / [변수] annEl2: 경고등, annCls2: 켜졌을 때 색 이름, annOn2: 켤지
  annEl2.className = annOn2 ? annCls2 : ''; // 켜면 색, 끄면 어둡게
} // setAnn2 끝

function updateConsoleHud2(hudStep2, hudMass2) { // [함수] updateConsoleHud2: 콘솔 화면·계기를 현재 상태로 갱신(매 프레임) / [변수] hudStep2: 프레임 시간(초), hudMass2: 무게 배수
  const speed2 = velocity2.length(); // [변수] speed2: 현재 속력
  const burnNow2 = fuel2 <= 0 ? 0 : (idleBurn2 + speed2 * fuelPerMeter2) * hudMass2; // [변수] burnNow2: 지금 연료 소모율(kg/초) — 항행 중엔 항행 소모율, 근접 비행은 속도 비례
  speedText2.textContent = `${speed2.toFixed(1)} M/S`; // 속도(m/s)
  fuelText2.textContent = `${fuel2.toFixed(1)} KG`; // 연료
  fuelTape2.style.width = (fuel2 / fuelMax2 * 100).toFixed(1) + '%'; // 연료 막대
  cargoText2.textContent = `${cargo2.toFixed(1)} T`; // 적재량
  cargoTape2.style.width = (cargo2 / cargoMax2 * 100).toFixed(1) + '%'; // 적재량 막대
  hullText2.textContent = `${(hull2 / hullMax2 * 100).toFixed(1)} %`; // 내구도(%)
  hullTape2.style.width = (hull2 / hullMax2 * 100).toFixed(1) + '%'; // 내구도 막대
  massText2.textContent = `${(shipDryMass2 + cargo2).toFixed(1)} T`; // 전체 무게(우주선 + 적재물)
  burnText2.textContent = `${burnNow2.toFixed(2)} KG/S`; // 연료 소모율
  effText2.textContent = `${Math.round(100 / hudMass2)} %`; // 가속 효율(빈 우주선 대비)
  const metSec2 = Math.floor(missionTime2); // [변수] metSec2: 경과 시간(초, 정수)
  metText2.textContent = `MET ${String(Math.floor(metSec2 / 3600)).padStart(2, '0')}:${String(Math.floor(metSec2 / 60) % 60).padStart(2, '0')}:${String(metSec2 % 60).padStart(2, '0')}`; // 시:분:초 표시
  let statusText2 = 'ALL SYSTEMS NOMINAL'; // [변수] statusText2: 상태 문구(기본: 이상 없음)
  if (cargo2 > cargoMax2 * 0.9) statusText2 = 'CAUTION · CARGO HOLD NEAR CAPACITY'; // 적재량 90% 이상
  if (fuel2 < fuelMax2 * 0.2) statusText2 = 'WARNING · LOW PROPELLANT'; // 연료 20% 미만
  if (hull2 < hullMax2 * 0.25) statusText2 = 'WARNING · HULL INTEGRITY CRITICAL'; // 내구도 25% 미만(가장 우선)
  mfdStatus2.textContent = statusText2; // 상태 문구 표시
  mfdStatus2.classList.toggle('warn2', statusText2.startsWith('WARNING') || statusText2.startsWith('CAUTION')); // 이상이 있으면 빨간 깜빡임
  const bhWild2 = typeof bhPulling2 === 'function' && bhPulling2(); // [변수] bhWild2: 블랙홀이 나타나 끌려가는 중인지(이때 계기 바늘이 마구 흔들림) (warp.js)
  const swingT2 = performance.now() / 1000; // [변수] swingT2: 바늘 흔들림 계산에 쓰는 지금 시각(초)
  moveNeedle2(dialFuel2, bhWild2 ? swingValue2(dialFuel2, swingT2, 0) : fuel2, hudStep2); // 연료 바늘(블랙홀이면 흔들림)
  moveNeedle2(dialVel2, bhWild2 ? swingValue2(dialVel2, swingT2, 1) : speed2, hudStep2); // 속도 바늘(블랙홀이면 흔들림)
  moveNeedle2(dialHull2, bhWild2 ? swingValue2(dialHull2, swingT2, 2) : hull2 / hullMax2 * 100, hudStep2); // 내구도 바늘(블랙홀이면 흔들림)
  moveNeedle2(dialCargo2, bhWild2 ? swingValue2(dialCargo2, swingT2, 3) : cargo2, hudStep2); // 적재량 바늘(블랙홀이면 흔들림)
  setAnn2(annFuelEl2, 'litRed2', fuel2 < fuelMax2 * 0.2); // 연료 20% 미만: 빨강
  setAnn2(annHullEl2, 'litRed2', hull2 < hullMax2 * 0.25); // 내구도 25% 미만: 빨강
  setAnn2(annCargoEl2, 'lit2', cargo2 > cargoMax2 * 0.9); // 적재량 90% 이상: 호박색
  setAnn2(annBoostEl2, 'lit2', (keys2['ShiftLeft'] || keys2['ShiftRight']) && fuel2 > 0 && landState2 === 'space'); // 부스터 사용 중: 호박색
  setAnn2(annShieldEl2, 'litGreen2', typeof shieldActive2 === 'function' && shieldActive2()); // 보호막 켜짐: 초록 (skills.js)
  setAnn2(annCombatEl2, 'litRed2', typeof combatMode2 !== 'undefined' && combatMode2); // 외계인 전투 중: 빨강 (combat.js)
} // updateConsoleHud2 끝
