# tools/ 안내

Node로 돌리는 점검·시뮬레이션. 사이트에는 쓰이지 않습니다. 저장소 루트에서 `node tools/파일.js .`처럼 실행합니다.

- `quiz_precheck.js`: 확인문제 형식·정답 점검. 실행하면 `data/quiz_review_v0.1.json`을 다시 씁니다. 문제를 고친 PR이 아니면 그 변경은 되돌리세요.
- `diag_sim.js`, `diag_sim3.js`, `diag_sim456.js`, `diag_subject_sim.js`: 가상 아이로 진단 흐름 시험(몇 문제 만에 모르는 개념을 찾는지).
- `diag_gen_test.js`, `diag_gen456_test.js`: 수학 진단 문제 생성기 시험.

진단 엔진이나 문제 생성기를 바꾸면 해당 시험을 돌리고 결과를 PR에 적으세요.

## PR 자동 검사 (.github/workflows/pr-check.yml)
PR을 올리면 GitHub가 자동으로 돌립니다. 빨간불이면 합치기 전에 고칩니다.
- `ci_check.js`: 위 진단·문제 시험을 돌리고, 잘못 만든 문제나 못 찾은 경우가 있으면 실패.
- `smoke_pages.js`: 모든 페이지를 휴대폰 폭(390px)으로 열어 스크립트 오류나 없는 파일(404)이 있으면 실패. 로컬에서는 `python3 -m http.server 8765`를 켜고 `node tools/smoke_pages.js .`(브라우저 경로는 `CHROME=` 환경변수).
