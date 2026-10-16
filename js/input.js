// input.js — 키보드 입력, 마우스 시점, 시작/일시정지 화면(감도 조절)

// ================= 7. 키보드 입력 =================
const keys2 = {}; // [변수] keys2: 지금 눌려 있는 키를 기록하는 객체
window.addEventListener('keydown', (e4) => { keys2[e4.code] = true; }); // [변수] e4: 키를 누를 때 이벤트 정보 → true로 기록
window.addEventListener('keyup', (e5) => { keys2[e5.code] = false; }); // [변수] e5: 키를 뗄 때 이벤트 정보 → false로 기록

// ================= 8. 마우스 시점(부드러운 자유 회전) =================
let sensitivity2 = 0.002; // [변수] sensitivity2: 마우스 감도
let pendingYaw2 = 0; // [변수] pendingYaw2: 아직 적용되지 않고 남아 있는 좌우 회전량
let pendingPitch2 = 0; // [변수] pendingPitch2: 아직 적용되지 않고 남아 있는 상하 회전량
const lookSmoothing2 = 14; // [변수] lookSmoothing2: 시점이 마우스를 따라가는 빠르기(클수록 즉각적, 작을수록 부드러움)
document.addEventListener('mousemove', (e6) => { // [변수] e6: 마우스 이동 이벤트 정보
  if (document.pointerLockElement !== document.body) return; // 게임 중이 아니면 무시
  if (typeof combatMode2 !== 'undefined' && combatMode2) return; // 전투 중에는 시점 고정(마우스는 조준선을 움직임 — combat.js)
  pendingYaw2 -= e6.movementX * sensitivity2; // 좌우 이동량을 '남은 회전량'에 쌓음
  pendingPitch2 -= e6.movementY * sensitivity2; // 상하 이동량을 '남은 회전량'에 쌓음
}); // 마우스 이벤트 등록 끝

// ================= 9. 시작/일시정지 화면 =================
const overlay2 = document.getElementById('overlay2'); // [변수] overlay2: 시작/일시정지 화면 요소
const startButton2 = document.getElementById('startButton2'); // [변수] startButton2: 시작 버튼 요소
const sensSlider2 = document.getElementById('sensSlider2'); // [변수] sensSlider2: 감도 슬라이더 요소
const sensValue2 = document.getElementById('sensValue2'); // [변수] sensValue2: 감도 숫자 표시 요소
const resumeBtn2 = document.getElementById('resumeBtn2'); // [변수] resumeBtn2: ESC 메뉴 '계속하기' 버튼
const restartBtn2 = document.getElementById('restartBtn2'); // [변수] restartBtn2: ESC 메뉴 '처음부터' 버튼
const howBtn2 = document.getElementById('howBtn2'); // [변수] howBtn2: ESC 메뉴 '조작법' 버튼

function showStartMenu2() { // [함수] showStartMenu2: 시작 화면 보이기(START 버튼 + 'ESC : 메뉴' 안내만)
  overlay2.dataset.mode = 'start'; // 시작 화면 모양(base.css)
  overlay2.classList.remove('how2'); // 조작법 접기
  startButton2.textContent = 'START'; // 시작 버튼 글자
  overlay2.style.display = 'flex'; // 보이기
} // showStartMenu2 끝

function enterGame2() { // [함수] enterGame2: 게임으로 들어가기(기지 화면이면 기지 화면, 아니면 마우스 잠금)
  if (landState2 === 'landed' && landTarget2 && builtBases2[landTarget2.info.id]) { overlay2.style.display = 'none'; openBasePage2(); return; } // 기지에 착륙해 있으면 기지 화면으로(마우스 잠금 없이 버튼 사용)
  document.body.requestPointerLock(); // 그 밖에는 마우스 잠금 요청
} // enterGame2 끝

startButton2.addEventListener('click', () => { // 시작 버튼(시작 화면)
  if (gameOver2) resetGame2(); // 게임 오버였다면 처음 상태로 초기화
  overlay2.dataset.mode = 'pause'; // 이제부터 ESC를 누르면 메뉴(계속하기·처음부터·조작법)
  enterGame2(); // 게임으로
}); // 시작 버튼 끝
resumeBtn2.addEventListener('click', () => { // 메뉴: 계속하기
  overlay2.classList.remove('how2'); // 조작법 접기
  if (basePageOpen2) { overlay2.style.display = 'none'; return; } // 기지 화면에서 연 메뉴면 닫기만
  enterGame2(); // 게임으로
}); // 계속하기 끝
restartBtn2.addEventListener('click', () => { // 메뉴: 처음부터
  overlay2.classList.remove('how2'); // 조작법 접기
  resetGame2(); // 모든 상태 처음으로(달 기지에서 다시) (collect.js)
  enterGame2(); // 게임으로(달 기지 화면)
}); // 처음부터 끝
howBtn2.addEventListener('click', () => { overlay2.classList.toggle('how2'); }); // 메뉴: 조작법 보이기/숨기기
window.addEventListener('keydown', (e19) => { // [변수] e19: 키 이벤트 / 기지 화면(마우스 잠금 없음)에서도 ESC로 메뉴 열고 닫기
  if (e19.code !== 'Escape' || !basePageOpen2 || overlay2.dataset.mode !== 'pause') return; // 기지 화면에서 게임 중일 때만
  overlay2.style.display = overlay2.style.display === 'flex' ? 'none' : 'flex'; // 열려 있으면 닫고, 닫혀 있으면 열기
}); // ESC 끝
document.addEventListener('pointerlockchange', () => { // 마우스 잠금 상태가 바뀔 때 실행
  const locked2 = document.pointerLockElement === document.body; // [변수] locked2: 지금 게임 중인지 여부
  overlay2.style.display = locked2 || gameOver2 || basePageOpen2 ? 'none' : 'flex'; // 게임 중이면 메뉴 숨김, 아니면 표시(게임 오버 연출·기지 선택 화면 중엔 숨김) — 시작 전이면 시작 화면, 게임 중이면 ESC 메뉴
  if (locked2) overlay2.classList.remove('how2'); // 게임으로 돌아가면 조작법 접기
  if (!locked2) for (const key2 in keys2) keys2[key2] = false; // [변수] key2: 키 이름 / 일시정지 시 모든 키 해제
}); // 잠금 상태 이벤트 끝
sensSlider2.addEventListener('input', () => { // 감도 슬라이더를 움직일 때 실행
  sensitivity2 = Number(sensSlider2.value) / 10000; // 슬라이더 값을 감도로 변환
  sensValue2.textContent = sensSlider2.value; // 감도 숫자 갱신
}); // 슬라이더 이벤트 끝
