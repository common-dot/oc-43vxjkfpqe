// test_mode.js — 빠른 테스트 모드: 모든 행성을 금방 둘러볼 수 있게 쓰레기 수·기지 건설비·업그레이드 가격을 크게 줄임
// - 정식 플레이로 돌아갈 때는 testMode2 를 false 로 바꾸면 원래 값으로 돌아감

const testMode2 = false; // [변수] testMode2: 빠른 테스트 모드 켜기(true) / 끄기(false) — 정식 밸런스(플레이 45~90분) 적용을 위해 끔
const testQuotaScale2 = testMode2 ? 0.1 : 1; // [변수] testQuotaScale2: 궤도별 최대 쓰레기 수 배율(테스트: 1/10 — 지구 120 → 12개)
const testCostScale2 = testMode2 ? 0.1 : 1; // [변수] testCostScale2: 기지 건설비·업그레이드 가격 배율(테스트: 1/10)
const testOneDebris2 = false; // [변수] testOneDebris2: 끝까지 확인용 — 모든 궤도 쓰레기 1개, 우주선 바로 앞 가까이에 생성, 기지 건설비 0(true) / 끄기(false)
