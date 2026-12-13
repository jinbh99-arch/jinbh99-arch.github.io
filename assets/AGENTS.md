# assets/ 안내

화면 코드(JS)와 공통 CSS. 파일 이름의 `_vX.Y`가 버전입니다. 지금 쓰이는 파일과 옛 파일이 섞여 있으니, 고치기 전에 `grep -l 파일명 *.html`로 어느 페이지가 쓰는지 확인하세요.

## 지금 쓰는 핵심 파일
- `home_v0.31.css`: 거의 모든 페이지의 공통 CSS. 머리(.top, .brands, .nav), 640px 이하 아래 탭바. 클래스 이름이 넓게 쓰이니 새 페이지 전용 스타일은 별도 CSS로(`hub_v0.1.css`처럼).
- `check_v0.31.js`: 첫 화면 5분 점검. 기록 `uriai-check-{g}`(수학), `uriai-check-{과목}-{g}`.
- `concepts_math_v0.9.js`: 수학 개념 300개와 앞뒤 연결(`window.URIAI_CONCEPTS`). 개념 ID `c번호`의 기준.
- `diag_engine_v0.3.js` + `diag_math3_gen_v0.1.js`, `diag_math456_gen_v0.1.js`: 적응형 진단(틀리면 앞 개념으로). v0.1·v0.2 엔진은 쓰지 않음(tools 시험용).
- `records_v0.1.js`: 모든 기록(점검·진단·연습·오답노트)을 모아 개념별 상태를 냄. "앎" = 직접 기록 3번 이상이면 최근 6번 중 80% 이상.
- `overview_v0.1.js`: 결과·도울 곳(mychild) 요약(신호등, 뿌리 개념).
- `children_v0.1.js`: 아이별 기록 전환. 아이를 바꾸면 `OWN` 목록의 키를 `uriai-child:<id>:<키>`로 옮김.
- `daily_v0.2.js`: 오늘의 공부(daily.html). `xp_v0.1.js`: 개념 기준 경험치·레벨(level.html).
- `unitwhy_math_v0.1.js`: 수학 단원 카드(concept-math)의 '왜 배울까'(왜 생겼을까·어디에 쓰일까·다음에 뭘 배울까·아이에게 물어볼 말). 3학년 12단원부터(결정 0019). 다음 단원 key는 data/math_graph_v1.0.json의 key와 같아야 하고 tools/ci_check.js가 확인함. 글은 아이 생활 이야기로, 인류사 설명은 짧게.
- `stats_v0.44.js`: 방문 통계(GoatCounter, 쿠키 없음).

## 주의
- 전역 이름은 `window.URIAI_*`로 시작합니다.
- 페이지끼리 같은 클래스 이름이 부딪친 적이 있습니다(.root, .steps). 새 클래스는 겹치지 않는 이름으로.
- `hidden` 속성이 CSS display에 덮이지 않게 확인하세요.
