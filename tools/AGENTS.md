# tools/ 안내

Node로 돌리는 점검·시뮬레이션. 사이트에는 쓰이지 않습니다. 저장소 루트에서 `node tools/파일.js .`처럼 실행합니다.

- `quiz_precheck.js`: 확인문제 형식·정답 점검. 실행하면 `data/quiz_review_v0.1.json`을 다시 씁니다. 문제를 고친 PR이 아니면 그 변경은 되돌리세요.
- `diag_sim.js`, `diag_sim3.js`, `diag_sim456.js`, `diag_subject_sim.js`: 가상 아이로 진단 흐름 시험(몇 문제 만에 모르는 개념을 찾는지).
- `diag_gen_test.js`, `diag_gen456_test.js`: 수학 진단 문제 생성기 시험.

진단 엔진이나 문제 생성기를 바꾸면 해당 시험을 돌리고 결과를 PR에 적으세요.
