# S3 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다. 호스트 실측은 저장소 밖 샌드박스에서 한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor 4ae9d69 HEAD && echo ok` | `ok` | PASS 2026-12-11 |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q9에 답과 날짜가 있음 | PASS 2026-12-11 |

## V1. 렌더 결과 검토 (S3-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 조합 수 | `audit/smell-render-review.md` 표 | 5개 호스트 × 지원 수준 × stub/copy 전부 | PASS 2026-12-11: 26개 |
| V1.2 | 자리표시자 | 같은 표 | 남은 설치 시점 자리표시자 0건, `check --target` PASS | PASS 2026-12-11 |
| V1.3 | 인자 전달 | 같은 문서 대조 | `ns-smell`의 인자 줄이 같은 호스트의 `ns-polish`와 같은 방식 | PASS 2026-12-11 |

## V2. 명령 확장과 인자 (S3-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | Claude Code | `audit/smell-host-load.md` | `ns-smell`이 skills·slash_commands에 있고, 확장 본문에 `EP001-EP005 --report`가 들어감 | PASS 2026-12-11 |
| V2.2 | Pi | 같은 문서 | 스킬 목록에 `ns-smell`, 명령 확장에 인자, `/skill:ns-smell`은 인자를 스킬 블록 뒤에 붙임 | PASS 2026-12-11 |
| V2.3 | Oh My Pi | 같은 문서 | 스킬 목록에 `ns-smell`, 명령 파일 확장에 인자 | PASS 2026-12-11 |

## V3. 자연어 트리거 (S3-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 세 호스트 × 요청 두 개 | 같은 문서 | 각 실행의 첫 도구 호출과 smell 선택 여부가 기록됨. 동작하지 않는 호스트는 알려진 제약으로 적힘 | PASS 2026-12-11: 6회 모두 smell 선택 |

## V4. 실행 시작과 자동완성 (S3-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 실행 시작 | 같은 문서 | 세 호스트에서 `/ns-smell EP001 --report`가 smell 본문을 읽고 진단 역할 호출에 들어감. 원고 무변경(`git status`) | PASS 2026-12-11: Claude Code는 진단 보고서 파일명 수정 뒤 통과(4장). Pi·Oh My Pi는 수정 전 이름(`report-1.md`)으로 실행했고 수정 뒤 다시 실행하지 않았다(바뀐 것은 출력 경로 문자열뿐). 새 이름 `diagnosis-{A}.md`는 S4 스모크(S4-T02 기대 관찰)에서 확인한다 |
| V4.2 | 자동완성 | 같은 문서 | `/ns-sm` 입력 시 `ns-smell`이 보이는지 기록(또는 사용자 확인으로 넘긴 사유) | PASS 2026-12-11: Pi·Oh My Pi 확인. Claude Code는 폴더 신뢰 승인이 전역 상태를 바꿔 사용자 확인으로 넘김 |
| V4.3 | 결함 수정 | `git log`, 같은 문서 | 결함이 있었다면 `extensions/` 수정과 재실측 결과가 있음. 없으면 N/A | PASS 2026-12-11: `report-{A}.md` → `diagnosis-{A}.md` |
| V4.4 | 출력 이름 규칙 강제 | `npm test`(`invoke.test.ts`, `check-repo.test.ts` R7 위반 픽스처) | `ns-invoke` 출력 파일 이름이 `report`로 시작하면 R7이 실패한다 | PASS 2026-12-11 |

## V5. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 전체 검증 | `npm run verify` | 통과 | PASS 2026-12-11: test 470/470, check R1 ~ R11 PASS 11 |
| V5.2 | 설치 검사 | 5개 호스트 `install` 후 `check --target` | 5개 모두 PASS | PASS 2026-12-11 |
| V5.3 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | 출력 없음 | PASS 2026-12-11 |
| V5.4 | 로드맵 | roadmap.md S3 | S3-T01, S3-T02 `- [x]` | PASS 2026-12-11 |

**머지 가능 조건**: V0 ~ V5가 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 `feature/smell-phase-3-host-exposure`를 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 7.6).

| 판정 | 날짜 | 메모 |
|---|---|---|
| 머지 가능 → 사용자 승인, fast-forward 병합함 (`d036798`) | 2026-12-11 | V0 ~ V5 PASS. 수정 1건(진단 보고서 `diagnosis-{A}.md`, Claude Code 서브에이전트 `report*` 쓰기 차단)과 R7 출력 이름 검사 추가. 남은 사용자 확인 1건(Claude Code TUI `/ns-sm` 자동완성)은 S4-T03으로 넘김 |
