# Phase 2 Requirements — 오케스트레이션 프로토콜 (Orchestration Protocol)

> 대상 로드맵: [roadmap.md P2](../roadmap.md#p2-오케스트레이션-프로토콜-orchestration-protocol) (P2-T01 ~ P2-T09)
> 작업 브랜치: `feature/phase-2-orchestration-protocol` (기준: `master` @ `a8c4ba8`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 입력 문서: [claude-dependencies.md](../audit/claude-dependencies.md) (4장 오버레이 후보, F-01 ~ F-06) · [forbidden-token-reconciliation.md](../audit/forbidden-token-reconciliation.md) · [host-capabilities.md](../audit/host-capabilities.md) · [pi-subagent-options.md](../audit/pi-subagent-options.md) · [기준선 RUN_LOG](../../../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료** (2026-11-21 착수·완료·최종 승인, `master` 병합). Q1 ~ Q12는 모두 추천안으로 확정되었다(2026-11-21 사용자 답변). 헌장 반영(plan 0.4)을 마쳤다.

## 1. 목적

원본의 서브에이전트 호출과 에이전트 팀 통신을 호스트 중립 규약으로 바꿔, `ns port`가 **금지 토큰 0건으로 성공**하게 만든다 (G1, ADR-0003, ADR-0010).

1. 호스트 중립 프로토콜 문서 4종을 쓴다: 능력 수준(`capability-levels.md`), 호출 블록(`invocation.md`), 블랙보드(`blackboard.md`), 리서치 폴백(`research-fallback.md`).
2. 포팅 엔진에 2계층(구조 변환)과 3계층(오버레이)을 넣는다. 오버레이는 원본 구간 해시에 묶이고, 원본이 바뀌면 `port`가 실패한다 (G5).
3. 원본의 호출 지점 18곳을 `ns-invoke` 블록으로 바꾸고, 팀 오케스트레이션 구간(OV-01 ~ OV-19)과 리서치 구간(OV-20 ~ OV-22), 배경 실행 블록(OV-23)을 오버레이로 바꾼다.
4. 유예 목록 `port/deferred-tokens.json`을 비우고 파일을 삭제한다 (Phase 1 Q2).

방법론(역할, 프롬프트 본문, 판정 게이트, 재시도 조건, 산출물 경로)은 원본과 같아야 한다 (mission 원칙 1). 바뀌는 것은 **호출 방식과 통신 수단**뿐이다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| P2-T01 | 능력 수준 규약 | `protocol/capability-levels.md` |
| P2-T02 | 호출 블록 규약 | `protocol/invocation.md` (`ns-invoke` 스키마, 필드 의미, 변수 표기, 레벨별 의미론) |
| P2-T03 | 블랙보드 규약 | `protocol/blackboard.md` (`_status/`, `_handoff/`, 완료 판정, 재시도·실패, 재개) |
| P2-T04 | 오버레이 엔진 | `tools/lib/port/overlay.ts`, `tools/lib/port/sections.ts`, `ns port --accept <overlay>`, 픽스처 테스트 |
| P2-T05 | 구조 변환 `agent-call -> ns-invoke` | `port/transforms/agent-call.ts`, 호출 지점 표(Q2), `ns-invoke` 파서와 스키마 사후 검사, 테스트 |
| P2-T06 | 파이프라인형 스킬 적용 | `polish`, `create`, `rewrite`, `propose`의 `ns-invoke` 변환, OV-23 오버레이 |
| P2-T07 | `design-big`과 에이전트 정의 4개 | 오버레이 OV-01 ~ OV-07, OV-16 ~ OV-19 |
| P2-T08 | `design-small` | 오버레이 OV-08 ~ OV-15 |
| P2-T09 | 웹 리서치 폴백 | `protocol/research-fallback.md`, OV-20 ~ OV-22, 리서치 지시 문구 치환 |
| Exit | 유예 목록 삭제, 금지 토큰 보강, 기록 | `port/deferred-tokens.json` 삭제, `core/PORTED_FROM.md` 오버레이 표, roadmap·tech_stack 갱신 |

### 2.2 범위 밖

- `ns-invoke` 블록을 호스트별 지시문으로 바꾸는 렌더러, `ns build`, 호스트 어댑터(`hosts/*/`), `install` -> P3. P2는 **정본에 무엇을 쓰는가**를 정하고, **호스트에서 어떻게 보이는가**는 P3가 정한다
- `ns check`(저장소·설치 모드), `ns verify-project` -> P4. P2의 검사는 `ns port` 사후 검사와 단위 테스트로만 한다
- 실제 호스트에서 5화 완주 -> P4 스모크 (Q10)
- 원본 방법론과 프롬프트 문구 개선 (mission 6장), 서브모듈 수정 (ADR-0010)
- Pi 확장 패키지(P6-T04), 원본에 기여(P6-T05)

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소
- `master`(`a8c4ba8`)에 Phase 1이 병합되어 있다. `ns port`는 규칙 5개(`ns-root`, `cross-skill-ref`, `tool-names`, `writing-rules`, `command-prefix`)를 적용하고, 사후 검사 3개(금지 토큰, frontmatter 규격, `{{NS_ROOT}}` 링크)를 통과한다.
- 파이프라인의 구조 변환·오버레이 단계는 빈 자리다 (`tools/lib/port/pipeline.ts`의 "P2 예정").
- `protocol/`에는 `capabilities.md`만 있다. 이 문서의 호스트 매핑 표에는 호스트 도구 이름이 의도적으로 들어 있다.
- `tools/lib/port/config.ts`는 유예 목록 파일이 없으면 빈 목록으로 다룬다. 파일 삭제(Exit)에 코드 변경이 필요 없다.
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 남은 유예 목록 (`port/upstream.lock.json` 기준)

| 담당 | 개수 | 토큰 |
|---|---|---|
| P2-T06 | 31 | `agent-call` 10, `agent-tool` 5, `subagent-type` 6, `general-purpose` 6, `run-in-background` 3, `task-output` 1 |
| P2-T07 | 41 | `send-message` 17, `tool-name` 7, `team-create` 4, `general-purpose` 4, `agent-type` 3, `task-get` 2, `task-create` 1, `team-delete` 1, `subagent-type` 1, `agent-team` 1 |
| P2-T08 | 50 | `tool-name` 18, `team-create` 10, `send-message` 8, `team-delete` 4, `general-purpose` 3, `agent-type` 2, `task-create` 1, `subagent-type` 1, `dot-claude` 1, `read-permission` 1, `agent-team` 1 |
| P2-T09 | 9 | `tool-name` 9 (`domain-researcher` 7, `concept-builder` 1, `genre-dna-framework.md` 1) |
| 합계 | 131 | |

금지 토큰이 아닌 표기 11행(`**Agent N: role**`, `**서브에이전트: role**`, `배경 에이전트`, `Agent 2회 호출`, `유휴`)은 [대조 문서 3장](../audit/forbidden-token-reconciliation.md)에 따로 추적 중이다.

### 3.3 호출 지점 (구조 변환 대상)

[claude-dependencies.md F-01](../audit/claude-dependencies.md) 기준. 형식 A는 프롬프트 원문, 형식 B는 오케스트레이터가 프롬프트를 조립할 명세다. 형식 B는 다시 둘로 나뉜다: **B1**은 "프롬프트에 포함할 정보" 목록만 있고, **B2**는 `- 프롬프트:` 아래에 프롬프트 원문 펜스가 있다.

| 파일 | 위치 | 형식 | 역할 | 병렬 표지 | 담당 |
|---|---|---|---|---|---|
| `skills/polish/SKILL.md` | Step 2 | A | rule-checker, story-analyst, platform-optimizer, alive-enhancer | 펜스 안 `[동시 호출 — 하나의 응답에 4개 Agent 도구 호출]` | P2-T06 |
| `skills/polish/SKILL.md` | Step 3 | A | revision-executor | 없음 (단일) | P2-T06 |
| `skills/polish/SKILL.md` | Step 4 | A | revision-reviewer | 없음 (단일) | P2-T06 |
| `skills/rewrite/SKILL.md` | Step 2 | A | revision-analyst, character-sculptor | 펜스 안 `[동시 호출 — ... 2개 ...]` | P2-T06 |
| `skills/rewrite/SKILL.md` | Step 3, 4 | A | episode-rewriter, quality-verifier | 없음 (각각 단일) | P2-T06 |
| `skills/create/SKILL.md` | Step 1 | B1 | episode-architect, continuity-bridge | `**병렬로**`, `run_in_background: true` | P2-T06 |
| `skills/create/SKILL.md` | Step 2, 3 | B1 | episode-creator, quality-verifier | 없음 (각각 단일) | P2-T06 |
| `skills/propose/SKILL.md` | Phase 2, 3 | B2 | domain-researcher, proposal-generator | 없음 (각각 단일) | P2-T06 |
| `skills/design-big/SKILL.md` | Phase 1.5 | B2 | domain-researcher | 없음 | P2-T07 |
| `skills/design-small/SKILL.md` | Phase 1.5 | B2 | domain-researcher | 없음 | P2-T08 |

- 합계 13개 호출 그룹, 18개 역할 호출이다.
- `design-big` Phase 2의 팀원 3명(concept-builder, character-architect, plot-hook-engineer)과 `design-small`의 팀원 2명은 `TeamCreate` 안에 프롬프트가 있어 구조 변환 대상이 아니다. 오버레이가 `ns-invoke`로 다시 쓴다.
- 호출 블록 주변 문장에도 호스트 표현이 있다: `polish` 19·219행, `rewrite` 20·242행의 "Agent 도구를 사용하여 ... 동시 호출", `create` 157 ~ 162행의 배경 실행 대기 블록(OV-23). 처리 방식은 Q4다.
- 산문 속 재호출 지시(`create` 트리밍 모드 재호출, `polish` REVISE 시 Step 3 재실행, `rewrite`·`create` REWRITE 루프)는 블록이 아니다. 원본 산문 그대로 둔다 (Q3).

### 3.4 오버레이 대상 (감사 4장)

| 담당 | 오버레이 | 비고 |
|---|---|---|
| P2-T06 | OV-23 (`create` Step 1의 배경 실행 대기 블록) | 블록 단위. 같은 구간의 Agent 1, 2는 구조 변환 대상 (F-05) |
| P2-T07 | OV-01 ~ OV-07 (`design-big`), OV-16 ~ OV-19 (에이전트 정의 4개의 팀 통신 섹션) | F-02 |
| P2-T08 | OV-08 ~ OV-15 (`design-small`) | `## 권한 안내`(OV-10) 포함 |
| P2-T09 | OV-20 ~ OV-22 (`domain-researcher` 리서치 프로세스·에러 핸들링, `genre-dna-framework.md` 리서치 프로세스) | ADR-0006 |

`design-big` OV-03(Phase 2, 약 80줄)과 `design-small` OV-12(Phase 2 시작, 약 100줄)는 팀원 프롬프트 원문을 품고 있다. 이 프롬프트 본문은 통신 지시(SendMessage 등)를 뺀 나머지를 그대로 옮겨야 한다.

### 3.5 기준선에서 관찰한 사실
- Claude Code 2.1.322(대화형, 실험 플래그 켬)에서도 `TeamCreate`, `TaskCreate`, `TaskGet`, `TeamDelete`가 없었다. 원본 `design-big`은 "새 에이전트를 만들어 차례대로 실행하고 앞 단계 결과는 파일로 넘기는" 방식으로, `design-small`은 "서브에이전트로 순차 실행(character-architect -> 리더 핸드오프 -> plot-hook-engineer)"으로 완주했다 ([RUN_LOG](../../../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md) 0, 2, 4단계).
- 즉 현재 Claude Code에서도 원본은 **이미 블랙보드 순차 방식으로 동작**하고 있다. ADR-0003의 결정(팀 기능을 모든 호스트에서 블랙보드로 대체)이 회귀 기준선과 같은 실행 방식이다.
- `design-small`에서 리더는 `_workspace/00_design-small_context_1~25화.md`라는 컨텍스트 파일을 스스로 만들어 팀원 대신 넘겼다 (Q7의 근거).

### 3.6 호스트 사실 (P2 규약에 영향)
- 서브에이전트: Claude Code `Agent`(L2), Oh My Pi `task`(L2), Antigravity `invoke_subagent`(L2, 비동기), Pi 없음(L0 기본, `pi -p` 서브프로세스로 L1/L2, ADR-0012).
- 서브에이전트(특히 Pi의 `pi -p` 자식 프로세스)는 **사용자에게 질문할 수 없다**. 사용자 체크포인트는 오케스트레이터만 가질 수 있다 (Q8).
- 웹: Claude Code는 검색만 있고 조회(`WebFetch`)가 없다(H-06). Pi는 둘 다 없고 MCP는 내장이다. Oh My Pi `web_search`, Antigravity `search_web`.

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)

| 결정 | 근거 |
|---|---|
| 능력 수준 L2(병렬) / L1(순차) / L0(단일 에이전트 역할 연기). 에이전트 간 통신은 모든 호스트에서 `_workspace/` 파일 블랙보드. 팀 기능은 Claude Code에서도 쓰지 않는다 | ADR-0003 |
| `design-big`은 의존 순서(concept-builder -> character-architect -> plot-hook-engineer)에 따라 순차로 바뀐다 | ADR-0003 결과 |
| `core/`에서 서브에이전트 호출은 ` ```ns-invoke ` 펜스 블록으로만 표현한다. 렌더러가 레벨별 지시문으로 바꾼다 | tech_stack 4.5 |
| 블랙보드 신규 규약: `_workspace/_status/<group>.md`, `_workspace/_handoff/<from>__<to>.md`. 원본 경로 규약은 그대로 | tech_stack 4.6 |
| 구조 변환은 프롬프트 본문을 보존한다. 병렬 여부를 판단할 수 없으면 실패시키고 오버레이로 처리한다. 추측하지 않는다 | tech_stack 4.2 |
| 오버레이 형식(`target`, `anchor`, `upstream_sha256`, `reason`), 해시 불일치 시 `port` 실패, `--accept`로 갱신, 제목 단위 유지 | tech_stack 4.3 |
| 리서치 폴백 순서: 호스트 웹 검색 -> 설정된 MCP -> MCP 설치 질문 -> 수동 리서치 또는 생략 경고. 생략 상태는 `_workspace/00_research/_status.md`에 기록 | ADR-0006, roadmap P2-T09 |
| 웹 조회가 없는 호스트는 검색 스니펫만으로 진행하는 단계를 둔다. MCP 설치 안내는 호스트 CLI 명령으로 쓴다 | roadmap P2-T09 (H-06) |
| 저하가 일어나면 실행 시점에 사용자에게 알린다 | mission 원칙 4 |
| Pi의 L1/L2는 `pi -p` 서브프로세스, 작업 지시는 `_workspace/_tasks/<group>/<role>.md`, 완료 판정은 종료 코드와 `output` 파일 존재 | ADR-0012 |
| 유예 목록은 담당 작업이 항목을 지우고, P2 Exit에서 파일을 삭제한다 | Phase 1 Q2, roadmap P2 |

### 4.2 이번 Phase에서 정하는 사항 (리뷰 대상)

| ID | 결정 | 이유 |
|---|---|---|
| D1 | **변수 표기 두 종류.** `{{NAME}}`은 설치 시점에 렌더러가 채운다(`{{NS_ROOT}}` 등). `{NAME}`(원본의 `{NNN}`, `{EPISODE_DIR}`, `{WORK_DIR}` 등)은 실행 시점에 오케스트레이터가 채운다. 렌더러는 `{NAME}`을 건드리지 않는다 | 원본의 실행 시점 변수를 그대로 보존하면서 설치 시점 치환과 섞이지 않게 한다 |
| D2 | **`ns-invoke` 스키마 (확정안).** 최상위: `group`(필수, 실행 시점 변수 포함 가능, 예 `polish-p1-ep{NNN}`), `mode`(`parallel` \| `sequential`), `roles`(1개 이상), `done_when`(기본 `all_outputs_exist`), `needs`(선택, 능력 ID 목록. 예 `[web.search]`). 역할 항목: `role`(필수, `agents/<role>.md`가 있어야 함), `prompt`(형식 A·B2의 프롬프트 원문) 또는 `brief`(형식 B1의 조립 명세 원문) 중 정확히 하나, `outputs`(필수, 1개 이상), `reads`(선택), `note`(선택, 원본 제목의 부가 문구 예 "CREATE 모드") | tech_stack 4.5 초안의 `output`(단수)은 `revision-executor`처럼 출력이 둘 이상(에피소드 + `fix_plan.md`)인 역할을 담지 못한다. F-01 형식 B는 `brief`로 담는다. `needs`는 리서치 사전 점검(Q8)을 산문 수정 없이 연결한다 |
| D3 | **`ns-invoke` 문법은 YAML의 제한된 부분집합**: 최상위 `key: value`, 따옴표 문자열, 흐름 목록 `[a, b]`, `roles:` 아래의 맵 목록, 리터럴 블록 `|`(들여쓰기 고정). 전용 파서 `tools/lib/invoke.ts`를 쓴다. 본문에 ```` ``` ````가 들어 있으면 바깥 펜스는 백틱 4개(```` ````ns-invoke ````)로 쓴다 | YAML 라이브러리 금지(tech_stack 2장). 형식 B1 명세 안에 코드 펜스가 있다 (`create` Agent 1의 목표 분량 지시 등) |
| D4 | **프롬프트 보존의 정의.** 형식 A의 `prompt: "..."`에서 따옴표 안 문자열을 꺼내 이어지는 줄의 공통 들여쓰기만 걷어 낸 값이 `prompt: |` 리터럴의 값과 바이트 단위로 같아야 한다. B1·B2도 같은 방식이다. 구조 변환은 펜스 안에서 인식하지 못한 줄을 만나면 실패한다(조용히 버리지 않는다). 역할마다 "원본에서 꺼낸 값 == 블록에서 다시 읽은 값"을 테스트한다 | roadmap P2-T05 DoD "한 글자도 바꾸지 않는다"를 검증 가능한 형태로 고정한다 |
| D5 | **병렬 판정 규칙.** 형식 A: 한 펜스에 호출이 둘 이상이고 펜스 안에 `[동시 호출 — ... N개 ...]` 표지가 있으며 N이 호출 수와 같으면 `parallel`. 호출이 하나면 `sequential`. 호출이 둘 이상인데 표지가 없거나 N이 다르면 실패. 형식 B: 연속한 항목이 모두 `run_in_background: true`이고 앞 산문에 `**병렬로**`가 있으면 한 그룹의 `parallel`. 그 밖의 형식 B 항목은 각각 단일 `sequential` 그룹 | tech_stack 4.2 "주변 문맥 표지로 판단, 판단할 수 없으면 실패" |
| D6 | 구조 변환은 원래 자리에서 블록을 바꾼다. 형식 A는 펜스 전체, 형식 B는 `**Agent N: role**`/`**서브에이전트: role**` 줄부터 그 항목의 목록(B2는 뒤따르는 프롬프트 펜스까지) 끝까지다. B2의 설명 목록(예: "리서치 항목", "리서치 결과는 ... 저장")은 블록 앞 산문으로 남긴다. 호출 메커니즘 줄(`subagent_type`, `run_in_background`)만 지운다 | 원본 문서의 읽는 흐름과 방법론 설명을 보존한다 |
| D7 | **역할의 출력 책임.** 역할(서브에이전트 또는 L0의 역할 연기)이 자기 `outputs` 파일을 직접 쓴다. 오케스트레이터는 그룹 상태 파일을 쓰고, 호출 뒤 출력 파일 존재를 확인한다. "출력을 이 경로에 저장하라"는 지시는 렌더러가 프롬프트 **뒤에 별도 문단으로** 붙인다(프롬프트 본문은 고치지 않는다) | `pi -p` 자식 프로세스는 결과를 파일로만 돌려줄 수 있다(ADR-0012). 원본도 보고서를 `_workspace/`에 저장한다. 원본 프롬프트의 `{rule-checker 출력 요약}` 같은 자리는 출력 파일을 읽어 채운다고 `invocation.md`에 적는다 |
| D8 | **제어 흐름은 원본 산문에 둔다** (Q3 추천안 기준). 재시도 루프, 판정 분기(PASS/REWRITE/REVISE), 트리밍 재호출은 `ns-invoke`에 넣지 않는다. 산문이 같은 역할의 재호출을 지시하면 같은 그룹을 다시 실행하고 상태 파일의 `attempt`를 올린다고 `invocation.md`·`blackboard.md`에 정한다 | 판정 게이트와 재시도 조건을 원본 문구 그대로 보존한다(roadmap P2-T06 DoD). 스키마와 렌더러가 단순해진다 |
| D9 | **섹션 추출 규칙.** 제목은 코드 펜스 밖의 ATX 제목(`#` ~ `######`)만 인정한다. 구간은 앵커 제목 줄부터 같은 수준 이하의 다음 제목 직전까지다. 앵커는 대상 파일에서 정확히 한 번 나와야 하고, 아니면 실패한다 | `design-big`에는 코드 펜스 안의 `# novel-config.md` 같은 가짜 제목이 있다 |
| D10 | **오버레이 해시는 원본(서브모듈) 구간 기준.** 해시는 원본 파일에서 추출한 구간 바이트의 sha256이다. 교체는 규칙·구조 변환을 거친 내용에서 같은 앵커로 찾은 구간에 적용한다. 앵커 제목 자체가 규칙으로 바뀌었으면 실패한다 | P1 requirements 6장 위험 대응. 원본 변경 감지가 규칙 변경과 섞이지 않는다 |
| D11 | **오버레이 본문은 이미 중립화된 텍스트**다(`{{NS_ROOT}}`, `/ns-*`, 능력 용어). 규칙·구조 변환은 오버레이 본문에 적용하지 않고, 사후 검사는 적용한다. 오버레이 본문에는 `ns-invoke` 블록을 쓸 수 있고 스키마 검사를 받는다 | 오버레이가 규칙 순서에 의존하지 않게 한다 |
| D12 | **오버레이 파일 형식**: `port/overlays/<대상 슬러그>/<OV-id>.md`. frontmatter는 `id`, `target`, `anchor`, `upstream_sha256`, `reason`, `task`(작업 ID), 블록 오버레이면 `block_start`, `block_end`(구간 안의 정확한 줄 전체 문자열, 양끝 포함)를 더한다. 오버레이 ID는 감사 문서의 OV 번호를 그대로 쓴다 | 감사 문서와 1:1로 추적한다. 블록 앵커는 F-05 (Q4) |
| D13 | **`ns port --accept <OV-id>`**: 원본 구간 해시를 다시 계산해 해당 오버레이 파일의 `upstream_sha256` 줄만 고친다. 고치기 전에 lock에 기록된 원본 커밋의 구간(`git -C upstream/... show <commit>:<path>`)과 현재 구간의 diff를 보여 준다. 옛 커밋을 얻을 수 없으면 현재 구간만 보여 주고 그 사실을 알린다 | tech_stack 4.3. 해시만으로는 diff를 만들 수 없다 |
| D14 | 해시 불일치 보고: 오버레이 ID, 대상 파일, 앵커, 기대·실제 해시, 그리고 D13과 같은 diff를 `port` 실패 메시지에 넣는다 | roadmap P2-T04 DoD "해당 오버레이와 원본 diff를 보여 준다" |
| D15 | lock과 `PORTED_FROM.md`에 구조 변환 적용 횟수(변환별, 그룹·역할 수)와 오버레이 표(ID, 대상, 앵커, 해시, 작업, 사유)를 기록한다. 이전 lock과 다르면 규칙과 같은 방식으로 경고한다 | P2 Exit "오버레이 목록과 사유가 `PORTED_FROM.md`에 기록". Phase 1 D8과 일관 |
| D16 | **사후 검사 추가**: (1) `ns-invoke` 스키마 검사(파싱, 필수 필드, `role` 실존, `outputs` 비어 있지 않음, `needs`가 `capabilities.md`의 능력 ID). (2) 금지 토큰 보강: `agent-heading`(`**Agent N:`), `subagent-heading`(`**서브에이전트:` 제목 표기), `background-agent`(`배경 실행`, `배경 에이전트`), `agent-n-call`(`Agent N회 호출`, `Agent N개`). 각 토큰은 출현이 0건이 되는 작업에서 목록에 넣는다 | 대조 문서 3장의 "토큰 아닌 표기"는 P2에서 사라진다. 이후 원본 업데이트로 다시 들어오면 `port`가 잡아야 한다(G5). `유휴`는 일반 명사로 쓰일 수 있어 넣지 않는다 |
| D17 | **새 프로토콜 문서 4종에는 금지 토큰을 쓰지 않는다.** 호스트별 도구 이름과 명령은 `protocol/capabilities.md`의 매핑 표나 `hosts/`(P3)에 둔다. 단위 테스트로 4종을 검사한다. `capabilities.md`의 매핑 표 예외는 P4-T01 `ns check`에서 정한다 | G1("`core/`와 `protocol/`에 Claude Code 전용 토큰 0개")을 P2 범위에서 지킨다 |
| D18 | **상태 파일은 오케스트레이터가 쓴다.** 그룹 시작 전에 역할마다 `pending`, 호출 뒤 출력 파일이 있으면 `done`, 없거나 역할이 실패하면 `failed`. 재시도는 원본 산문의 에러 처리(예: "1회 재시도")를 따르고 프로토콜이 별도 재시도 정책을 추가하지 않는다 | 원본 에러 핸들링 표를 그대로 쓴다(방법론 보존) |
| D19 | **재개 규칙.** 스킬이 그룹을 실행하기 전에 같은 `group`의 상태 파일이 있으면: `done`이고 출력 파일이 있는 역할은 건너뛰고, 나머지만 다시 실행한다. 이 사실을 사용자에게 한 줄로 알린다. 묻지 않는다 | 원본은 중단 후 재실행 시 "마지막 미완료부터 이어간다"(rewrite)는 자동 흐름이다. `design-small`의 "기존 팀이 남아 있으면 TeamDelete" 안전 점검은 이 규칙으로 대체한다 |
| D20 | **L0 역할 전환 절차** (roadmap P2-T01 DoD): 역할 시작 선언 -> 역할 파일(`{{NS_ROOT}}/agents/<role>.md`) 읽기 -> `reads`와 프롬프트가 지정한 파일만 읽기 -> `outputs` 쓰기 -> 역할 종료 선언 -> 다음 역할은 블랙보드 파일만 근거로 삼는다. 이전 역할의 판단을 기억에서 가져오지 않는다 | ADR-0003 결과의 완화책 |
| D21 | **저하 알림.** 스킬 시작 시 한 번, 실제 레벨이 원본 의도(병렬)보다 낮으면 알린다. 문구 초안: "이 호스트는 능력 수준 {{LEVEL}}에서 실행한다. 원본에서 동시에 실행하던 역할을 {순서대로 / 한 에이전트가 차례로} 수행하므로 시간이 더 걸릴 수 있다. 결과 파일과 판정 기준은 같다." 리서치 저하 문구는 `research-fallback.md`에 따로 둔다 | mission 원칙 4. 매 그룹마다 알리면 소음이 된다 |
| D22 | **팀 구간 재구성.** `design-big`: Phase 2(팀 구성) -> 순차 `ns-invoke` 그룹 3개(concept-builder, character-architect, plot-hook-engineer). Phase 3 -> 실행 순서와 핸드오프 규칙. Phase 4의 "TaskGet 대기, 종료 SendMessage, TeamDelete" -> "그룹 상태 확인과 상태 파일 마감". `design-small`: character-architect -> 오케스트레이터 핸드오프 -> plot-hook-engineer. 일관성 검증 체크리스트, 산출물 경로, `novel-config.md` 생성·갱신 절차, 에러 핸들링 표는 오버레이 대상이 아니면 그대로 둔다 | ADR-0003, roadmap P2-T07/T08 DoD |
| D23 | 에이전트 정의 4개의 팀 통신 섹션(OV-16 ~ OV-19)은 "넘길 내용 항목"을 그대로 두고, 전달 수단만 "`_workspace/_handoff/<from>__<to>.md` 파일에 쓴다 / 받을 쪽은 이 파일을 읽는다 (`{{NS_ROOT}}/protocol/blackboard.md`)"로 바꾼다 | F-02. 무엇을 넘기는가는 방법론, 어떻게 넘기는가는 호스트 문제다 |
| D24 | `design-small` `## 권한 안내`(OV-10)는 호스트 중립 문구로 바꾼다: "역할이 `design/`, `_workspace/`, `.novel-studio/` 아래 파일을 읽는다. 호스트가 파일 읽기마다 승인을 요구하면 이 디렉토리들의 읽기를 미리 허용하면 반복 승인 없이 진행된다." 호스트별 설정 방법은 P5-T02 호스트 가이드로 넘긴다 | 원 의도(반복 승인 방지 안내)를 보존하고 호스트 문법을 뺀다 |
| D25 | P2-T09의 리서치 지시 문구(규칙 계층 3행: `concept-builder` 42행, `domain-researcher` 3·8행)는 `tool-names` 구문 표에 항목을 더해 처리한다. 새 규칙을 만들지 않는다. lock의 `tool-names` 횟수가 바뀌는 경고는 의도된 것으로 커밋 메시지에 적는다 | 도구 이름 지시어 처리이므로 같은 규칙의 책임이다. tech_stack 4.1의 규칙 5개 목록을 유지한다 |
| D26 | 커밋 단위: 작업 ID마다 코드·테스트·오버레이·재생성된 `core/`·lock·유예 목록 변경을 한 커밋에 묶는다. 커밋 메시지 본문에 유예 목록에서 지운 항목 수를 적는다 | Phase 1 D22와 같다. `core/` diff를 작업별로 검토할 수 있다 |
| D27 | **응답 파일** `_workspace/_replies/<group>/<role>.md` (2026-11-21 제안, 같은 날 중간 리뷰 1에서 사용자 승인). 원본에서 역할이 파일이 아니라 **대답으로** 돌려주던 내용(판정 PASS/REVISE/REWRITE, `Revision Execution Report` 등)을 역할이 이 파일에 쓴다. 첫 줄 `# <role> 응답 (<group>, attempt N)`. 해당 역할의 `outputs`에 명시하고, 출력이 모두 호출 전부터 있던 파일(교정할 에피소드 등)인 역할은 반드시 둔다. 완료 판정은 첫 줄의 `attempt`가 지금 실행 횟수와 같은지도 본다 | T02 작성 중 발견: `polish` Step 3·4, `rewrite` Step 3·4의 `revision-executor`, `revision-reviewer`, `episode-rewriter`, `quality-verifier`(REWRITE 모드)는 원본에 결과 파일이 없고 대답으로 판정·보고서를 돌려준다. `pi -p` 자식 프로세스(ADR-0012)와 L0 역할 연기에서는 대답을 회수할 수단이 파일뿐이고, D7(`outputs` 1개 이상)과 `{<역할> 출력}` 자리 채우기에도 파일이 필요하다. 또 교정한 에피소드 파일은 호출 전부터 있으므로 존재만으로는 완료를 판정할 수 없다. 새 경로가 하나 늘어난다. 승인에 따라 tech_stack 4.6의 새 경로 목록에 더했다 |

## 5. 사용자 결정 사항 (2026-11-21 답변 반영)

미결 사항 Q1 ~ Q12는 모두 추천안(A)으로 확정되었다(2026-11-21 사용자 답변: "추천안을 따른다"). 아래 결정이 4.2의 D 항목, plan.md, validation.md, tech_stack.md에 반영되어 있다.

| ID | 질문 | 선택지 | 추천 | 결정 |
|---|---|---|---|---|
| Q1 | 형식 B 호출(8개 역할: `create` 4, `propose` 2, `design-big`·`design-small` Phase 1.5 각 1)을 어떻게 바꾸는가 | (A) 구조 변환을 확장해 B1(`brief`)과 B2(`prompt`)를 자동 변환한다 (B) 형식 A만 자동 변환하고 형식 B는 오버레이로 손으로 쓴다 | **A**. 형식 B도 제목 표기와 목록 구조가 일정하다. 자동 변환이면 원본이 명세를 바꿨을 때 변환이 따라가고, 바뀐 부분이 `core/` diff로 드러난다. 오버레이로 하면 8개 구간이 원본 해시에 묶여 업데이트 비용이 커진다 | **A** (2026-11-21). 반영: D5, D6, plan 6.3, validation V6.2 |
| Q2 | `ns-invoke`의 `group`, `outputs`, `reads`는 어디서 오는가. 형식 A 프롬프트에는 출력 경로가 없는 경우가 많다 (예: `polish` Phase 1 보고서 경로는 펜스 밖 표에 있다) | (A) **호출 지점 표** `port/transforms/call-sites.ts`: (파일, 역할, 순번)마다 `group`, `outputs`, `reads`, `needs`를 손으로 적는다. 원본에서 찾은 호출과 표가 1:1이 아니면 변환 실패 (B) 프롬프트와 주변 표에서 경로를 휴리스틱으로 추출 (C) `outputs`를 생략하고 완료 판정을 모델에 맡김 | **A**. `tool-names` 구문 표처럼 원본 변경(호출 추가·삭제·역할 변경)을 확실히 잡는다. (B)는 조용히 틀릴 수 있고, (C)는 블랙보드 완료 판정(ADR-0003, `verify-project`)이 불가능해진다 | **A** (2026-11-21). 반영: plan 6.2, validation V6.4, V6.5 |
| Q3 | 재시도 루프와 판정 분기를 `ns-invoke`에 넣는가 (roadmap P2-T02: "REWRITE 재시도 루프를 표현할 수 있다") | (A) 넣지 않는다. 제어 흐름은 원본 산문에 그대로 두고, 재호출은 "같은 그룹 재실행 + `attempt` 증가"로 표현한다 (D8) (B) 스키마에 `retry`, `gate` 필드를 추가하고 원본 산문을 블록으로 옮긴다 | **A**. 판정 게이트와 재시도 횟수(polish REVISE 최대 1회, rewrite·create REWRITE 최대 2회)는 방법론이다. 원본 문구를 그대로 두는 것이 가장 확실한 보존이고, 원본이 바뀌어도 따라간다. 로드맵 DoD는 `invocation.md`에 재시도 루프를 표현하는 방법(그룹 재실행)을 예시로 적어 충족한다 | **A** (2026-11-21). 반영: D8, plan 2.1, validation V2.6, V7.4 |
| Q4 | 호출 블록 주변의 호스트 표현을 어떻게 처리하는가: 한 줄짜리 지시(`polish` 19·219행, `rewrite` 20·242행 "Agent 도구를 사용하여 N개 에이전트를 한 번의 메시지에 동시 호출한다")와 여러 줄 블록(OV-23, `create` 157 ~ 162행 배경 실행 대기) | (A) 한 줄 지시는 구조 변환 모듈의 **호출 문구 표**(원문, 대체문, 기대 횟수)로 바꾸고, OV-23만 **블록 앵커 오버레이**(D12의 `block_start`/`block_end`)로 처리한다 (B) 모두 블록 앵커 오버레이 (C) 블록 앵커 없이 제목 단위 오버레이만 쓴다 (`create` Step 1 전체를 손으로 씀) | **A**. 한 줄 지시는 "N개 역할을 동시에 호출한다(호출 방식은 아래 블록과 `protocol/invocation.md`를 따른다)"처럼 기계적으로 바꿀 수 있고, 기대 횟수로 원본 변경을 감지한다. OV-23은 "배경 실행 완료 알림을 기다린다"는 의미 자체가 바뀌므로 오버레이가 맞다. (C)는 Step 1의 Agent 1, 2 명세(구조 변환 대상)까지 손으로 쓰게 되어 F-05에서 지적한 문제가 그대로 남는다 | **A** (2026-11-21). 반영: D12, tech_stack 4.3, plan 5.1·6.3·7.2, validation V5.5, V7.7 |
| Q5 | `design-big`에서 `SendMessage`로 보내던 "핵심 설정 요약"(예: concept-builder -> character-architect: 주인공 핵심 설정, 전문 분야 특성, 서사 기점, 사회 구조)을 어떻게 대체하는가 | (A) 보내는 역할이 `_workspace/_handoff/<from>__<to>.md`에 같은 항목을 쓰고, 받는 역할은 핸드오프 파일을 먼저 읽은 뒤 원본 산출물 전체를 읽는다 (B) 핸드오프 파일 없이 받는 역할이 앞 역할의 산출물 전체만 읽는다 | **A**. 원본 프롬프트가 받는 쪽에 "무엇에 주목할지"를 항목으로 지정한 것은 방법론이다. 파일 하나를 더 쓰는 비용은 작다. 기준선(Claude Code)은 핸드오프 없이 산출물만 넘겼는데, 이 점은 P4 스모크에서 비교 관찰한다 | **A** (2026-11-21). 반영: plan 3.1·8.2, validation V3.6, V8.3 |
| Q6 | 역방향·실시간 조정 요청(뒤 역할이 앞 역할에게 "설정 모순 조정", plot-hook-engineer -> character-architect "아크별 필요 캐릭터 요청")을 순차 실행에서 어떻게 처리하는가 | (A) 뒤 역할이 조정 요청을 `_handoff/<from>__<to>.md`에 남기고, 오케스트레이터가 Phase 4 통합 검증에서 처리한다(원본 Phase 4의 "모순 발견 시 부트스트랩 기준으로 다른 문서를 수정"에 합류). 역할 재호출은 없다 (B) 조정 요청 파일이 있으면 해당 역할을 1회 재호출해 반영시킨 뒤 Phase 4로 간다 | **A**. 원본에도 리더가 Phase 4에서 문서를 직접 고치는 규칙이 있고, 부트스트랩이 source of truth다. (B)는 호출 수가 늘고 재호출된 역할의 출력이 다시 뒤 역할과 어긋날 수 있다. 처리 내역은 결과 보고에 포함한다(원본 Phase 4 문구) | **A** (2026-11-21). 반영: plan 3.1·8.2, validation V3.6 |
| Q7 | `design-small`의 "리더 사전 로드"(R7·R8 리서치와 큰 설계 요약을 리더가 읽어 팀원 프롬프트에 붙여 넣음, "Read 불필요 — 리더가 사전 로드")를 어떻게 바꾸는가 | (A) 오케스트레이터가 사전 로드 내용을 **컨텍스트 파일** `_workspace/00_design-small_context_{N}~{M}화.md`에 쓰고, 역할은 이 파일을 읽는다. 사전 로드 항목과 "리서치 미완료" 처리 규칙은 원본 그대로 (B) 원본처럼 프롬프트에 본문을 붙여 넣는다 | **A**. 사전 로드는 Claude Code 권한 승인(`Read(//**)`)을 피하려는 장치였다. 파일로 바꾸면 L0 ~ L2와 `pi -p` 작업 파일(ADR-0012)에서 똑같이 동작한다. 기준선의 Claude Code도 같은 이름의 파일을 만들어 넘겼다(3.5) | **A** (2026-11-21). 반영: plan 3.1·9.2, validation V9.5 |
| Q8 | 리서치 폴백의 사용자 질문(MCP 설치 여부)을 언제 누가 하는가. 서브에이전트는 사용자에게 질문할 수 없다 | (A) 오케스트레이터가 `needs: [web.search]`인 그룹을 실행하기 **전에** 사전 점검을 한다: 웹 검색 능력 확인 -> 없으면 사용자에게 1회 질문 -> 결정(웹 / 검색만 / MCP / 수동 / 생략)을 `_workspace/00_research/_status.md`에 기록. 같은 프로젝트의 이후 스킬(propose -> design-big -> design-small)은 이 기록을 재사용하고 다시 묻지 않는다. 사용자가 다시 정하려면 파일을 지운다 (B) 스킬 실행마다 묻는다 (C) 리서치 역할 안에서 판단한다 | **A**. (C)는 L1/L2 서브에이전트에서 질문이 불가능하다. (B)는 파이프라인마다 같은 질문이 세 번 나온다. 웹 검색이 가능한 호스트에서는 질문이 없어 원본의 자동 실행이 유지된다(ADR-0006 결과) | **A** (2026-11-21). 반영: D2, plan 6.2·10.1, validation V10.3 |
| Q9 | MCP 설치 질문에서 어떤 검색 MCP 서버를 안내하는가 | (A) 특정 서버를 정하지 않는다. "웹 검색 도구를 제공하는 MCP 서버"라는 일반 안내와 호스트 CLI 명령 형식만 쓰고, 검증된 서버 목록은 P5-T02 호스트 가이드에서 정한다 (B) 지금 기본 추천 서버 1 ~ 2개를 정해 `research-fallback.md`에 적는다 (서버 이름을 알려 주면 반영) | **A**. 검색 MCP 서버는 대부분 API 키나 유료 플랜이 필요하고 바뀌기 쉽다. 실제로 설치·검증한 뒤(P4 스모크) 문서에 넣는 편이 안전하다. 사용하고 싶은 서버가 이미 있으면 (B)로 정해 주길 바란다 | **A** (2026-11-21). 반영: plan 10.1·10.2, validation V10.5 |
| Q10 | 호스트별 MCP 설치 명령(`claude mcp add`, `pi mcp add`, `agy mcp add` 등)을 어디에 쓰는가. 호스트 이름이 들어가면 프로토콜 문서가 금지 토큰(`Claude Code`)에 걸린다 | (A) `research-fallback.md`에는 자리표시자 `{{MCP_INSTALL_GUIDE}}`를 두고, 호스트별 문구는 `hosts/<host>/mcp-install.md` 초안으로 P2에서 쓴다. P3 렌더러가 설치 시 채운다 (B) `research-fallback.md`에 호스트별 표를 직접 쓰고 금지 토큰 검사에서 그 표만 예외로 둔다 | **A**. 정본을 중립으로 유지하고(D17), 사용자는 자기 호스트의 명령만 본다. `hosts/`는 금지 토큰 예외 위치로 이미 정해져 있다(tech_stack 4.7) | **A** (2026-11-21). 반영: D17, tech_stack 3장, plan 10.2, validation V10.5 |
| Q11 | 그룹 상태 파일 `_workspace/_status/<group>.md`의 형식 | (A) 고정 형식 마크다운: 머리 줄 `# <group>`, 그다음 `- <role>: <pending\|done\|failed> (attempt N)` 목록, 마지막 `updated: <단계 설명>` (B) JSON (C) 마크다운 표 | **A**. 모든 레벨에서 모델이 쓰기 쉽고, 사람이 읽기 쉽고, P4 `verify-project`가 정규식 한 줄로 파싱할 수 있다. JSON은 모델이 문법을 깨뜨리기 쉽고, 표는 열 정렬 때문에 수정이 번거롭다 | **A** (2026-11-21). 반영: tech_stack 4.6, plan 3.1, validation V3.2 |
| Q12 | P2에서 동작을 어디까지 확인하는가, 그리고 중간 리뷰 시점 | (A) P2는 정적 검증(테스트, `port` 사후 검사, 원본 대비 diff 정독)만 한다. 실제 호스트 실행은 렌더러가 생기는 P3 뒤 P4 스모크에서 한다. 중간 리뷰는 두 번: (1) 규약 문서 3종(T01 ~ T03) 완료 후, 엔진 작업 전 (2) 스킬 적용(T06 ~ T09) 완료 후 `core/` diff와 함께 (B) (A)에 더해, P2 안에서 `core/`의 `{{NS_ROOT}}`를 손으로 치환한 임시 설치로 Claude Code에서 `design-big`을 1회 실행해 본다 | **A**. 렌더러 없이 돌리면 `ns-invoke` 블록을 모델이 날것으로 해석하게 되어 P3 이후의 실제 동작과 다르다. 관찰 결과가 P4 결과와 섞인다. 규약은 엔진·오버레이 작업 전에 확정해야 되돌림 비용이 작으므로 첫 리뷰를 규약 직후에 둔다 | **A** (2026-11-21). 반영: plan 4·11, validation V4, V11 |

## 6. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 오버레이가 팀원 프롬프트 본문까지 손으로 옮기며 문구가 바뀜 (OV-03, OV-12) | 방법론 훼손 (mission 원칙 1) | 오버레이 작성 후 원본 구간과 오버레이 본문을 줄 단위로 대조하는 검토표를 남긴다(validation V8.4, V9.4). 통신 지시 외의 줄은 바이트 단위로 같아야 한다 |
| `ns-invoke` 파서가 YAML 부분집합의 경계 사례(콜론·따옴표·백틱이 섞인 원본 프롬프트)를 잘못 읽음 | 프롬프트 변형 | 모든 실제 호출 지점에 대해 "원본에서 꺼낸 값 == 블록에서 다시 읽은 값" 테스트(D4). 프롬프트는 리터럴 블록 `|`로만 쓰고 이스케이프를 쓰지 않는다 |
| 형식 B 명세 안의 코드 펜스가 바깥 펜스를 닫음 | 마크다운 구조 파손 | 바깥 펜스 백틱 4개 규칙(D3)과 테스트. 본문에 백틱 4개 이상의 펜스가 있으면 실패 |
| 오버레이가 크고(OV-03 약 80줄, OV-12 약 100줄) 원본이 이 구간을 자주 고침 | 원본 업데이트 시 재작성 비용 | ADR-0010에서 받아들인 비용이다. 해시 불일치를 diff와 함께 보고해(D13, D14) 재작업 범위를 좁힌다. 오버레이 구간은 감사 문서의 앵커보다 넓히지 않는다 |
| 순차화로 `design-big` 실행 시간이 늘어남 | Claude Code 사용자 체감 저하 | ADR-0003에서 받아들인 결과다. 기준선도 이미 순차로 실행되었다(3.5). D21 알림 문구로 이유를 밝힌다 |
| 핸드오프·컨텍스트 파일이 늘어 `_workspace/`가 복잡해짐 | 사용자 혼란, `verify-project` 기준 복잡 | 새 파일은 `_status/`, `_handoff/`, `_tasks/`(ADR-0012), `_replies/`(D27)와 `00_design-small_context_*`로 한정하고 `blackboard.md`에 목록을 둔다. 원본 경로는 바꾸지 않는다 |
| 사후 검사 보강 토큰(D16)이 정상 문구를 막음 | 오탐 | 토큰을 넣는 시점에 `core/` 전체 출현 0건을 확인하고, 양성·음성 테스트를 둔다. `유휴`처럼 일반 명사인 표기는 넣지 않는다 |
| 리서치 사전 점검이 호스트의 실제 MCP 도구를 알아내지 못함 | 불필요한 질문 또는 잘못된 모드 | 점검은 "지금 호출할 수 있는 도구 중 웹 검색을 하는 도구가 있는가"를 모델이 스스로 확인하는 절차로 쓴다(호스트 이름에 의존하지 않음). 결과와 근거를 `_status.md`에 남겨 P4 스모크에서 확인한다 |
| P2에서는 실제 실행을 하지 않음 (Q12) | 규약의 실행 가능성 결함이 P4에서 늦게 발견됨 | 중간 리뷰 (1)에서 각 레벨의 실행 예시(같은 그룹의 L0/L1/L2 진행 순서)를 문서로 확인한다. P4-T09 결함 수정 루프가 프로토콜 수정을 포함한다 |
