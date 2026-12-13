# data/ 안내

교육과정·점검 항목·문제 JSON. 파일 이름의 `_vX.Y`가 버전이고, 페이지·JS가 정확한 파일명을 불러오므로 **이름을 바꾸면 불러오는 곳도 같이 고쳐야** 합니다.

- `quiz_v0.8.json`: 점검 항목마다 기본/응용/심화 확인문제 3개. 모든 문제는 맞는 것으로 쓰며 사람 검토를 거치지 않습니다(결정 0005). AI 점검 의견은 `quiz_review_v0.1.json`.
- `{과목}_checks_*.json`: "꼭 할 수 있어야 하는 것" 점검 항목. 다른 과목은 이 항목 ID가 개념 ID 역할.
- `{과목}_graph_*.json`: 단원·항목의 앞뒤 연결(prereq).
- `bank_{korean,english,science,social}_v0.1.json`: 오늘의 공부용 문제 모음(항목 ID별).
- `math_concepts_v0.3.json`은 옛판(130개). 지금 기준은 `assets/concepts_math_v0.9.js`(300개).
- 과목 범위: 수학·국어 1~6학년, 영어·과학·사회 3~6학년. 2022 개정 교육과정 기준.

문제를 더하거나 고치면 `node tools/quiz_precheck.js`로 형식을 점검하세요.
