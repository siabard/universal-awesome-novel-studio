# 기대 산출물 명세 (골든 프로젝트)

> 작업: P4-T02, P4-T03 · 검사 도구: `node tools/ns.ts verify-project <dir> [--episodes N] [--profile upstream|ported]`
> 검사 규칙의 정본은 코드(`tools/lib/verify/rules.ts`)이고 이 문서는 사람이 읽는 명세다. 3장 표와 코드 규칙이 같은지 테스트가 대조한다(Phase 4 D10). 표를 고치면 코드도 고친다.
> 기대 경로는 원본 스킬이 정한 출력에서 도출한다. 기준선에만 있는 파일은 필수가 아니다(7장, Phase 4 D9).

## 1. 판정 기준

ADR-0008의 결과 동등성 다섯 기준을 항목으로 옮겼다.

| 기준 (ADR-0008) | 항목 |
|---|---|
| 산출물 파일 구조와 명명이 같다 | V-S1 ~ V-S8 |
| `novel-config.md` 필수 필드가 있다 | V-C1 ~ V-C5 |
| 지정한 화수가 완주되었다 | V-E1 |
| 판정 게이트(PASS/REWRITE/REVISE)가 실행되고 기록되었다 | V-J1 ~ V-J4 |
| 블랙보드 상태가 완료로 남아 있다 | V-B1 ~ V-B4 |
| (확장) `/ns-smell` 산출물 구조가 규약대로다. smell은 선택 단계라 `{W}_workspace/smell/`이 없으면 N/A | V-X1 ~ V-X3 |

결과: 항목마다 `PASS`, `FAIL`, `WARN`, `N/A`. FAIL이 하나라도 있으면 종료 코드 `1`이다. WARN은 원본이 허용하는 결과(부분통과, 리서치 생략 등)이거나 확인할 수 없는 기록이며 실패가 아니다.

## 2. 경로 변수와 프로필

| 변수 | 값 |
|---|---|
| `{T}` | `novel-config.md`의 `project.name` (작품 가제) |
| `{D}`, `{E}`, `{W}` | `project.design_dir`, `project.episode_dir`, `project.work_dir` (골든 값 `design/`, `episode/`, `revision/`) |
| `{NNN}` | `001` ~ `--episodes`(기본 5)의 세 자리 번호 |

경로는 소설 디렉토리 기준이다. `{W}`처럼 끝에 `/`가 있는 값 뒤의 `/`는 하나로 합친다.

| 프로필 | 대상 | 판별 |
|---|---|---|
| `upstream` | 원본 하네스 산출물 (P0-T06 기준선) | `.novel-studio/install.json`이 없다 |
| `ported` | 이 하네스 산출물 | `.novel-studio/install.json`이 있다 |

`upstream`에서는 원본 하네스에 없는 것(블랙보드 파일, `WRITING_RULES.md`)을 `N/A`로 둔다(Phase 4 D12). `--profile`로 강제할 수 있다.

## 3. 검사 항목

`U`·`P` 열: `O` = 검사, `N/A` = 그 프로필에서는 검사하지 않음. `대상` 열의 경로 패턴은 코드와 대조된다.

| ID | 검사 | 대상 | U | P | 근거 (`core/skills/`) |
|---|---|---|---|---|---|
| V-S1 | 제안서 | `{T}_제안서.md` | O | O | `propose/SKILL.md:160` |
| V-S2 | 큰 설계 3종 | `{D}{T}_부트스트랩.md`, `{D}{T}_캐릭터시트.md`, `{D}{T}_플롯훅가이드.md` | O | O | `design-big/SKILL.md:275-277` |
| V-S3 | 작은 설계 (EP001 ~ EP025) | `{D}{T}_세부캐릭터시트_1~25화.md`, `{D}{T}_세부플롯훅가이드_1~25화.md` | O | O | `design-small/SKILL.md:274-275` |
| V-S4 | 리서치 R1 ~ R8. P 프로필은 `_status.md`에서 `skipped`인 카테고리를 WARN으로 둔다 | `_workspace/00_research/R1_장르DNA.md`, `_workspace/00_research/R2_플랫폼전략.md`, `_workspace/00_research/R3_업계구조.md`, `_workspace/00_research/R4_사건연표.md`, `_workspace/00_research/R5_기존작분석.md`, `_workspace/00_research/R6_갈등사례.md`, `_workspace/00_research/R7_전문지식_1~25화.md`, `_workspace/00_research/R8_사건상세_1~25화.md` | O | O | `propose/SKILL.md:84`, `design-big/SKILL.md:106`, `design-small/SKILL.md:71` |
| V-S5 | 에피소드 원고 | `{E}ep{NNN}.md` | O | O | `create/SKILL.md:228` |
| V-S6 | create 작업 파일 (화마다) | `{W}_workspace/01_episode-architect_blueprint_EP{NNN}.md`, `{W}_workspace/02_continuity-bridge_report_EP{NNN}.md`, `{W}_workspace/04_quality-verifier_verdict_EP{NNN}.md` | O | O | `create/SKILL.md:173`, `:205`, `:303` |
| V-S7 | polish 진단 보고서 (화마다) | `{W}_workspace/07_rule-checker_report_ep{NNN}.md`, `{W}_workspace/07_story-analyst_report_ep{NNN}.md`, `{W}_workspace/07_platform-optimizer_report_ep{NNN}.md`, `{W}_workspace/07_alive-enhancer_report_ep{NNN}.md` | O | O | `polish/SKILL.md:236`, `:254`, `:287`, `:310` |
| V-S8 | 작업 기록 파일 | `{W}create-plan.md`, `{W}fix_plan.md`, `{W}learnings.md`, `{W}alive-tracker.md`, `{W}.design-hashes` | O | O | `create/SKILL.md:147`, `:395`, `polish/SKILL.md:128-131` |
| V-C1 | `novel-config.md` 형식 (4장의 세 부분을 읽을 수 있음) | `novel-config.md` | O | O | `design-big/SKILL.md:300-` |
| V-C2 | 필수 필드 (`create` 게이트 8개) | `novel-config.md` | O | O | `create/SKILL.md:54-63` |
| V-C3 | 플랫폼이 허용 집합 안이고 골든 값 `문피아` | `novel-config.md` | O | O | `create/SKILL.md:74-76` |
| V-C4 | EP 범위: EP001 ~ EP{N}을 포함하는 행, 행끼리 겹치지 않음, EP001을 포함하는 행에 세부 경로 두 개와 파일 | `novel-config.md` | O | O | `polish/SKILL.md:143-150`, `design-small/SKILL.md:286-287` |
| V-C5 | 집필 규칙 파일 (`writing_rules`가 `WRITING_RULES.md`이고 파일이 있음) | `WRITING_RULES.md` | N/A | O | `design-big/SKILL.md:324`, ADR-0007, 기준선 A-01 |
| V-E1 | 화수: EP001 ~ EP{N}이 모두 있음 (더 있으면 WARN) | `{E}ep{NNN}.md` | O | O | `create/SKILL.md:126` |
| V-J1 | create 진행 기록: 화마다 `[x]`(`[△]`는 WARN) | `{W}create-plan.md` | O | O | `create/SKILL.md:151`, `:379`, `:387` |
| V-J2 | create 판정: verdict 파일의 판정이 PASS(REWRITE는 WARN, 판정 없음은 FAIL) | `{W}_workspace/04_quality-verifier_verdict_EP{NNN}.md` | O | O | `create/SKILL.md:334-338` |
| V-J3 | polish 진행 기록: 화마다 `[x]`, 미완료 `[ ]` 0개 | `{W}fix_plan.md` | O | O | `polish/SKILL.md:79` |
| V-J4 | polish 판정: P는 응답 파일, U는 `fix_plan.md` 항목에서 PASS(REVISE는 WARN, 판정 없음은 FAIL) | `{W}_workspace/_replies/polish-p3-ep{NNN}/revision-reviewer.md`, `{W}fix_plan.md` | O | O | `polish/SKILL.md:396-435` |
| V-B1 | 상태 파일 형식 (blackboard.md 3.1) | `_workspace/_status/*.md`, `{W}_workspace/_status/*.md` | N/A | O | `protocol/blackboard.md` 3.1 |
| V-B2 | 그룹 완료: 6장의 그룹마다 상태 파일이 있고 모든 역할 `done` | `_workspace/_status/*.md`, `{W}_workspace/_status/*.md` | N/A | O | `protocol/blackboard.md` 3.2, 4.1 |
| V-B3 | 응답 파일: 응답 파일을 둔 역할의 첫 줄 `attempt`가 상태 파일과 같음 | `{W}_workspace/_replies/create-p2-ep{NNN}/episode-creator.md`, `{W}_workspace/_replies/polish-p2-ep{NNN}/revision-executor.md`, `{W}_workspace/_replies/polish-p3-ep{NNN}/revision-reviewer.md` | N/A | O | `protocol/blackboard.md` 6장 |
| V-B4 | 리서치 모드 기록 | `_workspace/00_research/_status.md` | N/A | O | `protocol/research-fallback.md` 4장 |
| V-X1 | smell 진행 기록: 대상 줄 형식(4.4), 파일 대상 번호가 표에 있음. `RESIDUAL`·미완료 `[ ]`는 WARN | `{W}_workspace/smell/smell_plan.md` | N/A | O | `extensions/skills/smell/SKILL.md` Step 0.3, 1.5 |
| V-X2 | smell 진단 보고서: 진단 시도마다 파일, 첫 줄, `판정:` 줄, 진행 기록의 결과와 마지막 판정이 맞음 | `{W}_workspace/smell/ep{NNN}/diagnosis-{A}.md` | N/A | O | `extensions/agents/smell-detector.md` 보고서 형식 |
| V-X3 | smell 교정 산출물: 교정 시도마다 변경 보고서, 백업, 응답 파일 첫 줄과 attempt, smell 그룹 상태 파일 `done` | `{W}_workspace/smell/backup/ep{NNN}.r{K}.md`, `{W}_workspace/smell/ep{NNN}/changes-{A}.md`, `{W}_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`, `{W}_workspace/_status/smell-detect-ep{NNN}.md`, `{W}_workspace/_status/smell-rewrite-ep{NNN}.md` | N/A | O | `extensions/skills/smell/SKILL.md` 1.3, `extensions/agents/smell-rewriter.md` |

## 4. 기록 파일 읽는 법

### 4.1 `novel-config.md` (V-C1)

`design-big` Phase 5가 만드는 형식의 세 부분만 읽는다. YAML 라이브러리 없이 이 모양만 받는다(tech_stack 2장).

1. `## 프로젝트 기본 정보` 아래 `project:` 하위 `key: value` (따옴표 허용). `yaml` 펜스 안에 있으면 첫 펜스를, 펜스가 없으면 절 본문을 읽는다. design-big Phase 5 템플릿(`core/skills/design-big/SKILL.md:304-313`)은 펜스가 없고, polish 참고 템플릿(`project-config-template.md` 1장)과 기준선은 펜스 안에 쓴다. 두 모양 모두 원본이 정한 형식이다(P4 스모크 결함 CC-1)
2. `### 공통 문서` 아래 표 (`| 문서 키 | 경로 | 용도 |`)
3. `### EP 범위별 설정문서` 아래 표 (`| EP 범위 | 레이블 | 플롯 가이드 경로 | 세부 플롯 가이드 (선택) | 세부 캐릭터 시트 (선택) |`). EP 범위는 `EP001~EP025`, `EP001-EP025` 모두 받는다

### 4.2 진행 기록 (V-J1, V-J3)

항목 줄: `- [x] EP{NNN} <구분자> <요약>`. 구분자는 `—`, `–`, `-`, `:` 중 하나이거나 공백이다(모델이 바꿔 쓰는 정도는 허용, Phase 4 D15). 상태 칸 `[x]` 완료, `[△]` 부분통과(`create`가 REWRITE 2회 뒤 표시), `[ ]` 미완료.

### 4.3 판정 (V-J2, V-J4)

- verdict 파일·응답 파일: `판정` 뒤 열 글자 안의 `:` 다음에 처음 나오는 `PASS`, `REWRITE`, `REVISE`. 없으면 파일 안에 단어 `PASS`만 있는지(REWRITE·REVISE 없이) 본다.
- `upstream`의 polish 판정: `fix_plan.md`의 그 화 항목 줄에 `PASS`가 있으면 PASS, `REVISE`만 있으면 WARN. 원본은 이 줄 형식을 정하지 않았다(`revision-executor`가 갱신). 판정이 줄에 없으면 FAIL이다.

### 4.4 smell 기록 (V-X1 ~ V-X3, `ported`만)

`{W}_workspace/smell/`이 없으면 세 항목 모두 N/A다. 있으면 `smell_plan.md`의 `## 대상` 아래 모든 줄을 본다(`--episodes`와 무관, 파일 대상 포함).

| 줄 | 뜻 | 진단 보고서 | 교정 산출물 |
|---|---|---|---|
| `- [x] EP{NNN} CLEAN (attempt A, backup ep{NNN}.rK.md)` | 끝남. 교정이 없었으면 `backup` 없음 | `diagnosis-1` ~ `diagnosis-A`, 마지막은 `CLEAN`, 앞의 것은 `SMELLY` | `changes-1` ~ `changes-(A-1)`, 백업, 응답 파일 |
| `- [x] EP{NNN} RESIDUAL N (attempt 3, backup …)` | 교정 2회 뒤에도 남음 (WARN) | `diagnosis-1` ~ `diagnosis-3`, 모두 `SMELLY` | `changes-1`, `changes-2`, 백업, 응답 파일 |
| `- [ ] EP{NNN} (report <판정>, attempt 1)` | `--report`로 진단만 함 | `diagnosis-1`, 판정이 줄과 같음 | 없음 |
| `- [ ] EP{NNN}`, `- [ ] EP{NNN} (backup …)` | 미완료 (WARN) | 있는 파일의 형식만 | 적힌 백업이 있어야 함 |

- `{NNN}`은 세 자리 화 번호이거나 파일 대상 번호(`f01`)다. 파일 대상은 `## 파일 대상` 표(`| f01 | <경로> |`)에 있어야 한다.
- 진단 보고서 첫 줄은 `# smell-detector 진단 EP{NNN} (attempt A)`, 변경 보고서 첫 줄은 `# smell-rewriter 변경 EP{NNN} (attempt A)`다. 판정은 `판정: CLEAN|SMELLY` 줄에서 읽는다.
- smell 그룹 상태 파일 형식은 V-B1이 본다. 끝났거나 `--report`인 대상의 smell 그룹 역할이 `done`이 아니면 V-X3 FAIL이다.

## 5. 기준선 비교 항목 (스모크, Phase 4 D22)

`verify-project`가 아니라 스모크 기록(`specs/audit/smoke-results.md`)에서 사람이 대조한다.

| # | 항목 | 실패 조건 |
|---|---|---|
| 1 | 두 산출물 모두 `verify-project` FAIL 0 | 어느 한쪽이라도 FAIL |
| 2 | 3장 필수 경로 집합이 같다 (`{T}`로 정규화, 7장 파일 제외) | 집합이 다름 |
| 3 | 화별 create 판정과 REWRITE 횟수, polish 판정과 REVISE 횟수 | 실패 아님 (차이를 기록) |
| 4 | 최종 글자수(`wc -m`)가 원본 기준 범위 5,000 ~ 8,000자 안 | 범위 밖 |
| 5 | `novel-config.md` EP 범위 표에 EP001 ~ EP025 세부 경로 | 실패 아님 (V-C4가 검사) |

기준선 값: create EP001 REWRITE 1회, 나머지 PASS. polish 5화 모두 PASS, REVISE 0. 최종 글자수 6,324 ~ 7,331자 ([RUN_LOG](_baseline/claude-code/RUN_LOG.md)).

## 6. 블랙보드 기대 그룹 (V-B2, `ported`만)

그룹 ID는 정본 `ns-invoke` 블록의 `group`에 실행 시점 변수를 채운 값이다. 테스트가 이 목록과 정본 블록이 같은지 대조한다.

| 스킬 | 그룹 (상태 파일 이름) | 상태 파일 위치 | 조건 |
|---|---|---|---|
| propose | `propose-research` | `_workspace/_status/` | 리서치 모드가 `web`, `search-only`, `mcp`일 때만 (`manual`, `skipped`는 그룹을 실행하지 않는다, research-fallback.md 3.5·3.6) |
| propose | `propose-proposals` | `_workspace/_status/` | 항상 |
| design-big | `design-big-research` | `_workspace/_status/` | propose-research와 같음 |
| design-big | `design-big-concept`, `design-big-character`, `design-big-plot` | `_workspace/_status/` | 항상 |
| design-small | `design-small-research-1-25` | `_workspace/_status/` | propose-research와 같음 |
| design-small | `design-small-character-1-25`, `design-small-plot-1-25` | `_workspace/_status/` | 항상 |
| create | `create-p1-ep{NNN}`, `create-p2-ep{NNN}`, `create-p3-ep{NNN}` | `{W}_workspace/_status/` | 화마다 |
| polish | `polish-p1-ep{NNN}`, `polish-p2-ep{NNN}`, `polish-p3-ep{NNN}` | `{W}_workspace/_status/` | 화마다 |

## 7. 관찰된 추가 파일 (필수 아님)

기준선 실행에서 모델이 원본이 정하지 않은 파일을 더 만들었다. 다른 호스트가 같은 파일을 만들지 않아도 실패가 아니다.

| 경로 | 비고 |
|---|---|
| `{W}_workspace/08_revision-executor_report_ep{NNN}.md`, `{W}_workspace/09_revision-reviewer_verdict_ep{NNN}.md` | 원본은 실행 보고서·판정을 대답으로 돌려받는다. 이 하네스는 응답 파일(`_replies/`)에 쓴다(Phase 2 D27) |
| `{W}_workspace/ep{NNN}_before_polish.md` | 윤문 전 사본 |
| `{W}_workspace/04_rewrite-instructions_EP{NNN}_r{n}.md` | REWRITE 지시 사본 |
| `_workspace/00_research/R7_재검증.md` | 작은 설계 리서치의 추가 파일 |
| `_workspace/06_bootstrap_amendments.md` | 작은 설계의 부트스트랩 보정 기록. 원본이 정한 파일이지만 보정이 있을 때만 생긴다(`design-small/SKILL.md:246`) |
| `_logs/`, `revision/_logs/` | 기준선 대화 기록(`/export`) |
