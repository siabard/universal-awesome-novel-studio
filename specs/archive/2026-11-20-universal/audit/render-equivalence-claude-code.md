# Audit — Claude Code 렌더링과 원본 호출 방식의 의미 대조

> 작업: P3-T03 (plan 4.4) · 2026-11-21 · 대상 렌더링: `node tools/ns.ts build --host claude-code` (L2, 기본)
> 원본: `upstream/awesome-novel-studio` @ `bb72065` (v1.1.0). 줄 번호는 원본 기준. 정본 블록 줄 번호는 `core/` 기준
> 관련: [ADR-0003](../decisions/0003-capability-levels-blackboard.md) (블랙보드) · [ADR-0014](../decisions/0014-role-definition-delivery.md) (역할 정의 전달) · [Phase 3 requirements](../2026-11-21-phase-3-renderer-adapters/requirements.md) D12, D28 · [Phase 2 requirements](../2026-11-21-phase-2-orchestration-protocol/requirements.md) D27(응답 파일), Q8(리서치 사전 점검) · [validation](../2026-11-21-phase-3-renderer-adapters/validation.md) V4.5, V4.6

## 1. 렌더링된 L2 지시 (모든 행 공통)

모든 `ns-invoke` 블록은 같은 5단계로 렌더링된다(`templates/render/group-head.md`, `hosts/claude-code/render/run-L2*.md`, `templates/render/group-tail.md`).

1. 실행 시점 변수 채우기 2. 상태 파일 `<_workspace>/_status/<group>.md` 확인·`pending` 기록 3. Agent 도구 호출: `parallel`이면 **한 응답에서 N개 동시에** 호출하고 모두 끝날 때까지 기다린다(배경 실행 없음, 셸 폴링 없음). `sequential`이면 하나씩 호출한다. `subagent_type: "general-purpose"`, `prompt` = 작업 지시 전체 4. 출력 파일로 완료 확인 5. 그룹 마감

작업 지시 = 역할 정의 문단(`[역할 정의] ... .novel-studio/agents/<role>.md를 읽고 ... 따른다`) + 원본 프롬프트(바이트 그대로, V1.3) + 출력 지시 문단(`[출력]`, 필요하면 `[읽을 파일]`, `[응답 파일]`). `brief` 역할은 명세대로 조립한 프롬프트를 같은 두 문단 사이에 넣는다.

아래 표의 "공통 차이"는 다음 셋이며, 행마다 반복하지 않고 해당 여부만 적는다.

- **S (상태 파일)**: 그룹 상태 파일을 쓰고 읽는다. 원본에는 없다. 재개·재시도 기록용이며 원본 산문의 재시도 상한은 그대로다(ADR-0003, blackboard.md 3·5장).
- **O (출력 지시 문단)**: 프롬프트 뒤에 출력 파일 목록 문단이 붙는다. 원본 프롬프트에 이미 저장 경로가 있는 경우가 많고, 경로는 원본과 같다(invocation.md 6장, P2 D7).
- **R (역할 정의 전달)**: 아래 2장.

## 2. 역할 정의 전달 (R)

| 원본 방식 | 해당 지점 | 렌더링 | 판정 |
|---|---|---|---|
| (가) 플러그인이 `agents/<role>.md`를 서브에이전트로 등록하고 `Agent("<role>")`로 역할 이름을 지정해 호출. 역할 정의가 서브에이전트의 시스템 프롬프트가 된다 | 1 ~ 6 (`polish`, `rewrite`) | 범용 서브에이전트 + 작업 지시 첫 문단에서 역할 파일 읽기 | **다름 (결정으로 받아들인 차이, ADR-0014)**. 지침 준수에 차이가 생기는지 **P4-T05에서 관찰**한다 |
| (나) `subagent_type: general-purpose` + 프롬프트(또는 명세)에서 "에이전트 정의 파일을 읽으라"고 지시 | 7 ~ 13, 팀 구간 2곳 | 같은 방식. 렌더러가 역할 정의 문단을 앞에 더한다 | **같음**. 원본 프롬프트·명세 안의 "읽으라" 지시와 겹치지만 내용이 같은 지시다 |

## 3. 호출 지점 13곳

| # | 원본 위치 | 원본 호출 방식 | 정본 블록 | 렌더링된 L2 | 같은 점 | 다른 점 (근거) |
|---|---|---|---|---|---|---|
| 1 | `polish` Step 2 (`skills/polish/SKILL.md:217-329`) | `[동시 호출 — 하나의 응답에 4개 Agent 도구 호출]` `Agent("rule-checker")` 등 4개, 등록 서브에이전트(가). 결과는 `_workspace/07_*_report_ep{NNN}.md` 보고서 파일 | `polish-p1-ep{NNN}` parallel 4역할 (`core/skills/polish/SKILL.md:231`) | 한 응답에서 4개 동시 호출, 모두 끝날 때까지 대기 | 동시성(한 응답 4개), 프롬프트, 보고서 경로, 역할 순서 | R(가), S, O |
| 2 | `polish` Step 3 (`:330-381`) | `Agent("revision-executor")` 단일, 등록 서브에이전트(가). 교정 결과는 에피소드 파일·`fix_plan.md`, 실행 보고서는 대답으로 돌려받아 다음 단계의 `{revision-executor 출력}`에 넣음 | `polish-p2-ep{NNN}` sequential (`:340`) | 1개 호출 | 프롬프트, 교정 대상 파일 | R(가), S, O. 실행 보고서를 대답 대신 응답 파일 `_replies/polish-p2-ep{NNN}/revision-executor.md`로 회수(P2 D27). 다음 단계는 그 파일을 읽어 자리를 채운다(invocation.md 5장) |
| 3 | `polish` Step 4 (`:382-420`) | `Agent("revision-reviewer")`, 등록 서브에이전트(가). PASS/REVISE 판정을 대답으로 돌려줌. 산문: REVISE면 Step 3 재실행(최대 1회) | `polish-p3-ep{NNN}` sequential (`:395`) | 1개 호출 | 프롬프트, 판정 기준, 재시도 산문(블록 밖, 무변경) | R(가), S, O. 판정을 응답 파일로 회수(P2 D27) |
| 4 | `rewrite` Step 2 (`skills/rewrite/SKILL.md:240-307`) | `[동시 호출 — 하나의 응답에 2개 Agent 도구 호출]` `Agent("revision-analyst")`, `Agent("character-sculptor")`, 등록 서브에이전트(가) | `rewrite-p1-ep{NNN}` parallel 2역할 (`core/skills/rewrite/SKILL.md:244`) | 한 응답에서 2개 동시 호출, 대기 | 동시성, 프롬프트, `06_character-sculptor_report` 경로 | R(가), S, O. `revision-analyst` 결과(원본은 대답)를 응답 파일로(P2 D27) |
| 5 | `rewrite` Step 3 (`:308-360`) | `Agent("episode-rewriter")`, 등록(가). 실행 보고서는 대답 | `rewrite-p2-ep{NNN}` sequential (`:316`) | 1개 호출 | 프롬프트, 에피소드 파일 | R(가), S, O. 응답 파일(P2 D27) |
| 6 | `rewrite` Step 4 (`:361-406`) | `Agent("quality-verifier")` REWRITE 모드, 등록(가). PASS/REWRITE 대답. 산문: REWRITE면 Phase 2 재실행(최대 2회) | `rewrite-p3-ep{NNN}` sequential (`:372`) | 1개 호출 | 프롬프트, 재시도 산문 | R(가), S, O. 응답 파일(P2 D27) |
| 7 | `create` Step 1 (`skills/create/SKILL.md:155-217`) | "한 메시지에 Agent 2회 호출", `subagent_type: general-purpose`, `run_in_background: true`, 명세 형식(B1). 대기: sleep 폴링 금지, 두 출력 파일이 생기면 Phase 2로 | `create-p1-ep{NNN}` parallel 2역할 brief (`core/skills/create/SKILL.md:168`) | 한 응답에서 2개 동시 호출(배경 실행 없음), 모두 끝날 때까지 대기. 명세대로 조립 | 동시성, 명세 원문(반드시 포함 블록 글자 그대로), 두 출력이 모두 있어야 다음 단계(정본 산문 OV-23) | 배경 실행 -> 전경 동시 호출 후 대기(D28: 오케스트레이터는 두 역할이 끝나기 전에 할 일이 없으므로 결과가 같다). S, O. R(나) |
| 8 | `create` Step 2 (`:218-242`) | `subagent_type: general-purpose`, 명세(B1) | `create-p2-ep{NNN}` sequential brief (`:223`) | 1개 호출 | 명세 원문, 에피소드 파일 | S, O. 실행 보고서를 응답 파일로(P2 D27). R(나) |
| 9 | `create` Step 3 (`:289-321`) | `subagent_type: general-purpose`, 명세(B1), CREATE 모드. 판정은 verdict 파일 | `create-p3-ep{NNN}` sequential brief (`:297`) | 1개 호출 | 명세, verdict 파일 경로, verdict 삭제·재시도 산문(블록 밖) | S, O. R(나) |
| 10 | `propose` Phase 2 (`skills/propose/SKILL.md:69-104`) | `**서브에이전트: domain-researcher**`, `subagent_type: general-purpose`, 프롬프트 원문(B2), 사용자 대기 없이 자동 리서치 | `propose-research` sequential, `needs: [web.search]` (`core/skills/propose/SKILL.md:78`) | 리서치 사전 점검 문단 + 1개 호출 | 프롬프트, R1·R2·R5 출력 경로 | 호출 전 리서치 사전 점검(웹 검색 도구 확인, 없으면 사용자에게 1회 질문, `_status.md` 기록)이 앞에 붙는다(P2 Q8, ADR-0006). 웹 검색이 있는 호스트는 질문 없이 원본처럼 진행. S, O. R(나) |
| 11 | `propose` Phase 3 (`:105-131`) | `**서브에이전트: proposal-generator**`, general-purpose, 프롬프트 원문(B2) | `propose-proposals` sequential (`:113`) | 1개 호출 | 프롬프트, `_workspace/01_proposals.md` | S, O. R(나) |
| 12 | `design-big` Phase 1.5 (`skills/design-big/SKILL.md:88-130`) | `**서브에이전트: domain-researcher**`, general-purpose, B2 | `design-big-research` sequential, `needs` (`core/skills/design-big/SKILL.md:100`) | 사전 점검 + 1개 호출 | 프롬프트, R3 ~ R6 경로 | 10번과 같음 |
| 13 | `design-small` Phase 1.5 (`skills/design-small/SKILL.md:55-90`) | 같음 | `design-small-research-{N}-{M}` sequential, `needs` (`core/skills/design-small/SKILL.md:65`) | 사전 점검 + 1개 호출 | 프롬프트, R7·R8 경로 | 10번과 같음 |

## 4. 설계 스킬 팀 구간 2곳

| ID | 원본 | 정본 (P2 오버레이) | 렌더링된 L2 | 같은 점 | 다른 점 (근거) |
|---|---|---|---|---|---|
| OV-03 (+ OV-04, OV-05) `design-big` Phase 2 ~ 4 (`skills/design-big/SKILL.md:131-277`) | `TeamCreate`로 팀원 3명(general-purpose, 팀원 프롬프트에 "에이전트 정의를 읽으라") 생성, `TaskCreate`로 의존 관계 등록(캐릭터 <- 부트스트랩, 플롯 <- 둘 다). 팀원 사이 `SendMessage`로 핵심 설정 전달, 받으면 시작. 리더가 모니터링·해산 | 의존 순서대로 `design-big-concept` -> `design-big-character` -> `design-big-plot` sequential 그룹 3개. 핵심 설정은 핸드오프 파일(`_workspace/_handoff/<from>__<to>.md`). 조정 요청은 핸드오프 파일의 절, 통합 검증 단계에서 오케스트레이터가 처리 | 그룹마다 1개 호출, 앞 그룹 완료 후 다음 그룹 | 팀원 프롬프트(작성 지시·출력 경로·리서치 반영 지시), 실행 순서(원본도 의존 관계 때문에 실제로는 차례로 진행), 전달 항목(원본이 정한 항목 그대로) | 팀·메시지·작업 등록 대신 그룹과 파일(ADR-0003, blackboard.md 7·10장). 실시간 조정 요청이 사후 처리로 바뀜(blackboard.md 7.3). "부분 병렬"은 의존 관계상 동시에 돌 구간이 없어 손실이 없다. S. R(나) |
| OV-12 (+ OV-13 ~ OV-15) `design-small` Phase 2 ~ 4 (`skills/design-small/SKILL.md:91-316`) | 리더가 리서치와 큰 설계 요약을 사전 로드해 팀원 프롬프트에 붙여 넣고 `TeamCreate`(팀원 2명). 캐릭터 완료 보고 -> 리더가 플롯 담당에게 중계 메시지 | 오케스트레이터가 컨텍스트 파일 `_workspace/00_design-small_context_{N}~{M}화.md`를 쓰고(`reads`), `design-small-character-{N}-{M}` -> `design-small-plot-{N}-{M}` sequential 그룹 2개. 중계는 `orchestrator__plot-hook-engineer.md` 핸드오프 | 그룹마다 1개 호출 | 담을 사전 로드 항목과 "리서치 미완료" 표시, 순서, 작성 지시 | 프롬프트에 붙여 넣던 내용을 파일로 읽는다(P2 Q7, blackboard.md 8장). 팀·메시지 대신 그룹과 핸드오프(ADR-0003). S. R(나) |

## 5. 블록 밖 산문

- 판정 게이트(PASS/REVISE/REWRITE 분기), 재시도 상한("최대 1회", "최대 2회"), verdict 삭제 절차, 에러 처리 표는 블록 밖 원본 산문이며, 렌더링 뒤에도 변수 치환 외에 바뀌지 않는다.
- 근거: `tools/test/render/core-invariants.test.ts`의 "블록 밖 텍스트는 변수 치환 외에 바뀌지 않는다"(V4.6). 렌더링된 스킬에서 표지 주석 구간, 스킬 헤더, 리서치 사전 점검 문단을 뺀 나머지가 `core/` 스킬에 변수 치환만 한 결과와 같은지 Claude Code L0/L1/L2 모두에서 확인한다.

## 6. 판정

- 의미가 다른 행: 결정으로 받아들인 차이(R(가) = ADR-0014, S·응답 파일·핸드오프 = ADR-0003·P2 D27, 리서치 사전 점검 = P2 Q8, 배경 실행 -> 전경 대기 = D28) 외에는 없다.
- P4-T05 관찰 대상: 1 ~ 6번(`polish`, `rewrite`)의 역할 정의 전달 차이. 기준선과 판정·산출물을 비교한다.
