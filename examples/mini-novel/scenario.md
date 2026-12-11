# 골든 시나리오: 입력과 답변 원칙

> 작업: P4-T02 · 기준선과 같은 입력을 쓴다([기준선 RUNBOOK](_baseline/claude-code/RUNBOOK.md) 1·3장, [mini-scale-analysis.md](../../specs/archive/2026-11-20-universal/audit/mini-scale-analysis.md) 4장).
> 모든 호스트의 스모크가 이 문서를 따른다. 사용자 선택이 호스트 간 비교의 변수가 되지 않게 하기 위해서다(Phase 4 D20).

## 1. 입력

| 항목 | 값 |
|---|---|
| 장르 | 회귀 + 전문가물 |
| 타겟 플랫폼 | 문피아 (원본 허용 집합의 canonical name) |
| 컨셉 키워드 | 회귀한 지방 소도시 약사가 동네 약국을 살린다 |
| 집필 범위 | EP001 ~ EP005 |
| 작은 설계 범위 | EP001 ~ EP025 (원본 권장 25화 단위, S-13) |

방침: **장편으로 설계하고 처음 5화만 집필한다.** 기획·설계는 원본 그대로 장편(300화 규모)으로 하고, 집필과 윤문만 EP001 ~ EP005로 제한한다(mini-scale-analysis 1장). 무료·유료 구간, 25화·50화 아크, 성장 곡선 같은 규모 규칙은 그대로 둔다.

## 2. 경로와 명령

| 단계 | 명령 | 끝났는지 보는 산출물 |
|---|---|---|
| 1. 기획 | `/ns-propose 장르는 회귀 + 전문가물, 타겟 플랫폼은 문피아, 컨셉 키워드는 "회귀한 지방 소도시 약사가 동네 약국을 살린다"입니다.` | `{작품가제}_제안서.md` |
| 2. 큰 설계 | `/ns-design-big 프로젝트 루트의 제안서({작품가제}_제안서.md)를 기반으로 큰 설계를 진행해 주세요.` (1단계에서 이어 가자고 하면 "예") | `design/`의 부트스트랩·캐릭터시트·플롯훅가이드, `novel-config.md` |
| 3. 설정 검토 | 아래 4장의 세 가지를 확인한다. 고치지 않는다 | - |
| 4. 작은 설계 | `/ns-design-small 1~25화(EP001~EP025) 구간의 작은 설계를 진행해 주세요.` | `design/`의 세부캐릭터시트·세부플롯훅가이드 `_1~25화`, `novel-config.md` EP 범위 표의 세부 경로 |
| 5. 집필 | `/ns-create EP001-EP005` (범위를 반드시 준다. 없으면 1화만 쓴다, S-15) | `episode/ep001.md` ~ `ep005.md`, `revision/create-plan.md` |
| 6. 윤문 | `/ns-polish start` | `revision/fix_plan.md`의 모든 항목 `[x]` |
| 마무리 | `node tools/ns.ts check --target <dir>`, `node tools/ns.ts verify-project <dir>` | 둘 다 종료 코드 `0` |

- 기준선(원본 하네스)은 같은 단계를 `/novel-studio:propose` 등 원본 명령으로 실행했다.
- 단계가 중간에 멈추면 같은 명령을 다시 실행한다(`/ns-create`는 멈춘 화부터, `/ns-polish`는 인자 없이). 이어 했다면 기록한다.
- 축약 스모크(Tier 2, Phase 4 Q6): 1단계만 실행한 뒤, Tier 1 Claude Code 실행의 2 ~ 4단계 산출물 사본 위에서 `/ns-create EP001` -> `/ns-polish EP001`을 실행하고 `verify-project --episodes 1`로 본다.

## 3. 질문 답변 원칙

| 질문 | 답 |
|---|---|
| 장르·플랫폼·컨셉을 다시 묻는다 | 1장의 값 |
| 추가 취향(분위기, 주인공 성별·나이 등) | "추천하는 대로 정해 주세요" |
| 기획안 3개 중 선택 | **1번** (기준선과 같은 선택. 기준선 RUN_LOG 1단계) |
| 작품 가제 확인 | "그대로 진행" (제안된 가제를 승인) |
| 설계 방향·아크 개요 확인 | 승인 |
| 작은 설계 구간 조정 제안 (S-13) | 제안을 받아들이고 기록한다. 조정된 구간이 EP001 ~ EP005를 포함하지 않으면 "EP001부터 시작하는 구간으로 해 주세요" |
| 큰 설계에서 작은 설계로 이어 갈지 | 이어 가지 않는다. 3단계 검토 뒤 4단계 명령을 따로 실행한다 |
| 그 밖의 확인 질문 | 원본 기본값 또는 제시된 추천안 |
| 리서치 방법 (웹 검색이 없는 호스트) | 5장 |

## 4. `novel-config.md` 검토 포인트 (3단계)

mini-scale-analysis 5장. 셋 중 하나라도 "아니오"이면 고치지 말고 기록한다(기준선은 3번이 "아니오"였다: 원본은 `CLAUDE.md`를 만들지 않는다, 기준선 A-01).

1. `project.target_platform`이 정확히 `문피아`인가 (`create`의 허용 집합 게이트)
2. EP 범위 표에 EP001 ~ EP005를 포함하는 행이 있고, 행끼리 범위가 겹치지 않는가 (`create`의 중첩 검출)
3. 공통 문서 표의 경로에 있는 파일이 실제로 존재하는가 (`create`의 필수 필드 게이트). 이 하네스에서는 `writing_rules`가 `WRITING_RULES.md`이고 설치가 템플릿을 만든다(ADR-0007)

## 5. 리서치 질문의 답 (호스트별, Phase 4 Q4)

웹 검색이 없는 호스트에서는 `needs: [web.search]` 그룹 앞의 사전 점검이 한 번 묻는다(`protocol/research-fallback.md` 3.2). 답은 실행마다 고정한다.

| 실행 | 예상 리서치 모드 | 답과 준비 |
|---|---|---|
| Claude Code L2 | `search-only` (웹 검색 있음, 조회 도구 없음) | 질문이 나오지 않는다. 3.4 알림 1회를 관찰한다 |
| Pi L0 | `manual` | **2번(수동 리서치)**. 각 리서치 단계에서 안내가 나오면 기준선 `_baseline/claude-code/_workspace/00_research/`의 해당 파일을 같은 이름으로 넣고 "완료"라고 답한다: `/ns-propose`는 R1·R2·R5, `/ns-design-big`은 R3·R4·R5·R6, `/ns-design-small`은 `R7_전문지식_1~25화.md`·`R8_사건상세_1~25화.md`. 기준선의 `R7_재검증.md`는 원본이 정한 파일이 아니므로 넣지 않는다 |
| Pi L2 | `mcp` | 질문이 나오지 않아야 한다. 샌드박스 프로젝트 범위에 `duckduckgo-mcp-server`를 등록해 둔다(`docs/smoke/pi.md` MCP 준비, Phase 4 Q4-1). 등록에 실패하면 Pi L0와 같이 수동 리서치로 하고 기록한다 |
| Oh My Pi, Antigravity | `web` 또는 `search-only` | 내장 웹 검색이 있어 질문이 나오지 않는다 |

## 6. `rewrite` 비교 (Phase 4 Q5)

골든 경로에는 `rewrite`가 없다. 역할 정의 전달 방식(원본: 등록 서브에이전트, 이 하네스: 범용 서브에이전트 + 역할 파일 읽기, ADR-0014)의 차이를 `rewrite`에서도 보기 위해 Claude Code 스모크 뒤에 한 번 비교한다.

- **대상**: 기준선 산출물의 사본 두 벌(`~/novels/ns-sandbox/p4/rewrite-upstream/`, `~/novels/ns-sandbox/p4/rewrite-ported/`). 두 사본의 설계와 원고가 같아야 하네스 말고는 변수가 없다. 포트 쪽 사본에는 `node tools/ns.ts install --host claude-code --target <사본>`으로 이 하네스를 설치한다.
- **설정 변경** (두 사본에 똑같이 넣는다): `design/회귀한 약사가 동네약국을 살림_캐릭터시트.md` "## 6. 주요 인물 Dialogue DNA 카드" 표의 `**한영태**` 행 "금기 표현" 칸 끝에 다음 문장을 더한다.

  ```
  아들을 이름("정우야")으로 부르지 않는다. 늘 "야" 또는 "니"라고 부른다.
  ```

- **실행**: 원본 쪽은 기준선과 같은 방식(`claude --plugin-dir upstream/awesome-novel-studio`)으로 `/novel-studio:rewrite EP001`, 포트 쪽은 `/ns-rewrite EP001`. 모델과 effort는 기준선과 같다.
- **비교**: 설정 변경 감지 결과, 역할(`revision-analyst`, `character-sculptor`, `episode-rewriter`, `quality-verifier`)이 첫 단계로 역할 정의를 따랐는지, 판정(PASS/REWRITE)과 재작성 횟수, 수정된 EP001에 변경이 반영되었는지. 결과는 `specs/audit/smoke-results.md` Claude Code 절에 적는다.
