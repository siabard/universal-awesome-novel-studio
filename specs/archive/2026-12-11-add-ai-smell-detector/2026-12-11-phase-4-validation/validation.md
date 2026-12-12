# S4 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다. 스모크는 저장소 밖 `~/novels/ns-sandbox/s4/`에서 한다. `S`는 호스트 샌드박스 경로다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor d036798 HEAD && echo ok` | `ok` | PASS 2026-12-11 |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q13에 답과 날짜가 있음 | PASS 2026-12-11 |

## V1. `verify-project` smell 검사 (S4-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 규칙과 문서 일치 | `node --test tools/test/verify-project.test.ts` (expected.md 3장 == `RULES`) | V-X1 ~ V-X3이 표와 `RULES`에 같은 ID·대상·U/P로 있음 | PASS 2026-12-11 |
| V1.2 | 정상 산출물 | 같은 테스트의 정상 픽스처 (CLEAN, RESIDUAL, `--report`, 파일 대상 `f01`) | V-X1 ~ V-X3 FAIL 0. RESIDUAL·미완료 `[ ]`만 WARN (Q3) | PASS 2026-12-11: test 473/473 |
| V1.3 | 위반 픽스처 | 같은 테스트 | 보고서 누락 → V-X2, 첫 줄 형식 오류 → V-X2, 판정 불일치 → V-X2, 백업 누락 → V-X3, 응답 파일 attempt 불일치 → V-X3, 진행 기록 형식 오류 → V-X1. 각각 그 규칙만 FAIL | PASS 2026-12-11 |
| V1.4 | N/A 조건 | 같은 테스트 | `{W}_workspace/smell/` 없음 → V-X1 ~ V-X3 N/A. `upstream` 프로필 → N/A (D2, D3) | PASS 2026-12-11 |
| V1.5 | 기존 기준선 불변 | `node tools/ns.ts verify-project examples/mini-novel/_smoke/pi-L0` 등 기존 사본 | 기존 22개 규칙 결과가 바뀌지 않고 V-X1 ~ V-X3은 N/A | PASS 2026-12-11: P4 Claude Code L2 샌드박스 PASS 22, V-X1 ~ V-X3 N/A |
| V1.6 | tech_stack 정정 | tech_stack 5.4·8.2 | 진행 기록 예시가 SKILL.md 형식, 8.2에 규칙 ID (Q13) | PASS 2026-12-11 |

## V2. 스모크 체크리스트 (S4-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 공통 절 | `docs/smoke/claude-code.md` smell 절 | 고정 조건, 시드 준비, 단계표(`--report` → 본 실행 → 인자 없는 재실행 → `/ns-polish` → polish 후 `--report`), 단계별 기대 관찰(진단 보고서 첫 줄, `diagnosis-{A}.md`, 백업 파일명, `smell_plan.md` 상태, 재개)이 있음 | PASS 2026-12-11 |
| V2.2 | 호스트 절 | `docs/smoke/pi.md`, `oh-my-pi.md` | 공통 절 링크와 호스트 관찰 항목. Pi는 L0 `[알림]`, Claude Code는 TUI 자동완성 사용자 확인(S3 이월) | PASS 2026-12-11 |
| V2.3 | 기존 내용 보존 | `git diff BASE -- docs/smoke` | P4 절 줄의 삭제·변경 0 (D6) | PASS 2026-12-11 |
| V2.4 | 문서 검사 | `npm test` (`docs-links.test.ts` 등) | 통과 | PASS 2026-12-11 |

## V3. 스모크 실행 (S4-T03 ~ T05)

호스트마다 같은 항목을 본다. 결과 칸에 호스트별로 적는다. Claude Code 열은 2026-12-11 사용자 결정으로 뺐다(원본 하네스가 Claude Code용, roadmap S4-T03). Q7의 강제 중단·재개는 Oh My Pi의 재검증 사본에서 한 번 했다(V5.3).

| ID | 확인 내용 | 방법 | 기대 결과 | Claude Code L2 | Pi L0 | Oh My Pi L2 |
|---|---|---|---|---|---|---|
| V3.1 | 시드 동일 | 시드 sha256 목록 (`smell-smoke-results.md` 1장) | 세 샌드박스의 시작 상태가 같은 시드 | N/A (뺌) | PASS: 시드 sha256 일치 | PASS: 시드 sha256 일치 |
| V3.2 | `--report` | 체크리스트 단계 1 | 5화 모두 `diagnosis-1.md`(첫 줄 형식), 진행 기록 `[ ] EP00N (report <판정>, attempt 1)`, 원고 무변경 | N/A (뺌) | PASS | PASS |
| V3.3 | 본 실행 | 단계 2 | 진단 1 재사용, SMELLY 화는 백업 `ep00N.r1.md` → `changes-1` → `diagnosis-2` …, 교정 최대 2회, 진행 기록 `[x] … CLEAN` 또는 `RESIDUAL`, `/ns-polish` 안내 | N/A (뺌) | PASS: 4화 교정 1회 뒤 CLEAN, EP002 CLEAN(1) | PASS: 재검증 사본 5화 CLEAN |
| V3.4 | 재실행·재개 | 단계 3. 강제 중단·재개는 Oh My Pi 재검증에서 1회 (Q7, S4-T07) | 인자 없는 재실행은 새 파일 없음. 강제 중단 뒤 같은 명령은 남은 단계부터 이어 감 | N/A (뺌) | PASS: 재실행 무변경 | PASS: 강제 중단 뒤 [x] 건너뛰고 재개 (F-1 수정 재검증) |
| V3.5 | polish 완주 | 단계 4 | `fix_plan.md` 5화 `[x]`, polish 그룹 상태 파일 `done` | N/A (뺌) | PASS: 5화 [x] (EP005 REVISE, polish 규칙대로 종료) | PASS: 5화 PASS |
| V3.6 | 구조 검사 | `verify-project "$S"` | FAIL 0. WARN은 사유 기록 (D4) | N/A (뺌) | PASS: FAIL 0, WARN 1 (V-J4 EP005 REVISE) | PASS: PASS 25 |
| V3.7 | 설치 검사 | `check --target "$S"` | FAIL 0 | N/A (뺌) | PASS 8 | PASS 8 |
| V3.8 | 원고 밖 파일 | 샌드박스 `git diff <시드 커밋> -- WRITING_RULES.md novel-config.md design/` | 변경 없음 | N/A (뺌) | PASS: 변경 0 | PASS: 변경 0 |
| V3.9 | 호스트 관찰 | 체크리스트 호스트 절 | Claude Code: TUI `/ns-sm` 자동완성(사용자). Pi: L0 `[알림]`, 역할 전환 선언. Oh My Pi: `task`·`wait` | N/A (뺌) | 기록: L0 [알림] 0/4 (K-1), 역할 선언 일부 누락 (K-2) | PASS: task 작업 1개씩, [역할 정의] 시작, wait |
| V3.10 | 기록 | `audit/smell-smoke-results.md`, `examples/mini-novel/_smoke/<host>-<level>-smell/MANIFEST.md` | 호스트 절과 사본(Q9), MANIFEST sha256이 사본과 같음 | N/A (뺌) | PASS: _smoke/pi-L0-smell/ | PASS: _smoke/oh-my-pi-L2-smell/ |

## V4. 교정 품질 검토 (S4-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 전수 검토 | `audit/smell-quality-review.md` | 세 호스트의 변경 보고서 행과 원고 diff 전부에 판정이 있음 (Q10) | PASS 2026-12-11 |
| V4.2 | 보존 위반 | 같은 문서 | 0건 (mission G3, roadmap S4 Exit). 0건이 아니면 V5에서 고친 뒤 재검토 결과가 0건 | PASS 2026-12-11: Pi 0, Oh My Pi 0 (사용자 EP001 표본 동의) |
| V4.3 | 나머지 분류 | 같은 문서 | 바꿔치기형, `MOBILE` 상한 위반, 사람 흉내의 건수·근거 줄·원인이 있고 S4-T07로 넘긴 목록이 있음 | PASS 2026-12-11 |
| V4.4 | 사용자 표본 | 같은 문서 | 호스트마다 EP001 판정을 사용자가 확인했다는 기록 | PASS 2026-12-11 |

## V5. 결함 수정 (S4-T07)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 결함 처리 | `audit/smell-smoke-results.md` 결함 표, `git log BASE..HEAD` | 결함마다 수정 커밋 또는 알려진 제약 기록이 있음 | PASS 2026-12-11 |
| V5.2 | 카탈로그 수정 시 | `npm test` (R11, `smell-fixtures.test.ts`) | 통과. 기준값을 바꿨으면 근거 수치가 `audit/`에 있음 (D8) | N/A 2026-12-11: 카탈로그·교정 지침을 고치지 않았다 |
| V5.3 | 재검증 | 결과 문서의 재검증 절 | 고친 호스트·화의 재실행 결과 PASS (Q11) | PASS 2026-12-11: F-1 수정 뒤 Oh My Pi 재검증 사본 PASS |
| V5.4 | 알려진 제약 | 결과 문서 "알려진 제약" 절 | S5-T02로 넘길 목록 (Q12) | PASS 2026-12-11 |

## V6. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 전체 검증 | `npm run verify` | 통과 | PASS 2026-12-11: test 473/473, check R1 ~ R11 PASS 11 |
| V6.2 | 스모크 | V3 | Claude Code L2, Pi L0, Oh My Pi L2 모두 PASS (D4) | PASS 2026-12-11: Pi L0, Oh My Pi L2 (Claude Code는 사용자 결정으로 뺌) |
| V6.3 | 보존 위반 | V4.2 | 0건 | PASS 2026-12-11: 0건 |
| V6.4 | 설치 검사 | 5개 호스트 `install` 후 `check --target` | 5개 모두 PASS | PASS 2026-12-11: 5개 모두 PASS 8 |
| V6.5 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | 출력 없음 (D1) | PASS 2026-12-11 |
| V6.6 | 버전 | `package.json` | `0.1.0` | PASS 2026-12-11 |
| V6.7 | 로드맵 | roadmap.md S4 | S4-T01 ~ S4-T07 `- [x]` | PASS 2026-12-11: S4-T03은 뺌으로 표시 |

**머지 가능 조건**: V0 ~ V6이 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 `feature/smell-phase-4-validation`을 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 9.7).

| 판정 | 날짜 | 메모 |
|---|---|---|
| 머지 가능 → 사용자 승인, fast-forward 병합함 (`4d0e4e9`) | 2026-12-11 | V0 ~ V6 PASS 또는 사유 있는 N/A. Claude Code 스모크는 사용자 결정으로 뺌. 결함 2건 수정(F-1 재실행 시 끝난 화 재교정 → `--redo`, F-2 스모크 문서 검사). 보존 위반 0. 알려진 제약 4건은 S5-T02로 |
