# Audit — Claude 종속성 전수 목록과 변환 계층 배정

> 작업: P0-T04 (plan 그룹 3) · 조사일: 2026-11-20
> 대상: 서브모듈 `upstream/awesome-novel-studio` @ `bb720652a3ef0aadebe731309a4bc8d21a686aa4` (v1.1.0)의 `agents/`, `skills/` 아래 `*.md` 38개 (에이전트 18, `SKILL.md` 10, references 10)
> 관련: [tech_stack.md 4장](../tech_stack.md) · [roadmap.md](../roadmap.md) · [Phase 0 plan](../2026-11-20-phase-0-restructure-audit/plan.md)

## 1. 목적과 사용법

- 원본에서 호스트 중립화가 필요한 모든 지점을 **줄 단위**로 나열하고, 각 지점에 처리 계층(rule / transform / overlay)과 담당 작업 ID를 배정한다.
- 행의 단위는 "파일의 한 줄 x 유형 1개"다. 한 줄에 여러 유형이 있으면 행도 여러 개다.
- P1-T04(금지 토큰 사후 검사)는 이 목록과 남은 토큰 수를 대조한다. 각 담당 작업은 자기 ID가 붙은 행을 모두 처리해야 완료된다.
- **오버레이 구간 안의 행**은 다른 유형(경로 변수, 도구 이름 등)이어도 계층을 `overlay`로 표시한다. 그 구간의 최종 내용은 오버레이가 결정하기 때문이다.

### 처리 계층 정의 (tech_stack.md 4장)
| 계층 | 의미 |
|---|---|
| rule | 기계적 치환. 규칙 이름은 비고 열에 적는다 |
| transform | 정형 호출 패턴을 `ns-invoke` 블록으로 바꾸는 구조 변환. 형식 A/B는 발견 사항 F-01 참조 |
| overlay | 제목 앵커 구간을 수작성 내용으로 교체. `OV-nn`은 4장 표 참조 |

## 2. 집계

### 2.1 유형별 (재현 명령 포함)

줄 수는 재현 명령의 출력 줄 수와 같다(오탐 제외분은 비고에 명시). 출현 수는 한 줄 안의 반복 출현까지 센 값이다.
표 안의 명령에서 `\|`는 표 문법 때문에 이스케이프한 것이므로, 셸에 붙여 넣을 때는 `|`로 바꾼다.

| 유형 | 키 | 줄 수 | 출현 수 | 재현 명령 (원본 루트에서 실행) | 비고 |
|---|---|---|---|---|---|
| 경로 변수 | `ns-root` | 51 | 51 | `grep -rnE '\$\{CLAUDE_PLUGIN_ROOT\}' --include='*.md' agents skills` |  |
| 깨진 상대참조 | `xref-broken` | 3 | 3 | - | (스크립트 판정: 스킬 디렉토리 기준으로 `references/*.md`가 실존하지 않는 참조. 수동 확인: `grep -rn 'references/genre-dna-framework.md' skills/bootstrap skills/character skills/plot-hook`) |
| 도구 이름 | `tool-name` | 85 | 100 | `grep -rnE '(^\|[^A-Za-z])(Read\|Write\|Edit\|Glob\|Grep\|Bash\|WebSearch\|WebFetch)([^A-Za-z]\|$)' --include='*.md' agents skills` |  |
| Claude Code 언급 | `claude-code` | 3 | 3 | `grep -rnE 'Claude Code' --include='*.md' agents skills` |  |
| CLAUDE.md | `claude-md` | 19 | 20 | `grep -rnE 'CLAUDE\.md' --include='*.md' agents skills` |  |
| 명령 표기 | `command` | 33 | 49 | `grep -rnE '(^\|[^A-Za-z0-9_./{}$-])/(design-big\|design-small\|plot-hook\|propose\|design\|bootstrap\|character\|create\|polish\|lint\|rewrite\|revise)([^A-Za-z0-9_/-]\|$)' --include='*.md' agents skills` | grep 결과 34줄 중 1줄 오탐 제외: `skills/polish/references/project-config-template.md:272` ("윤문/rewrite"는 명령이 아닌 일반 표기) |
| 서브에이전트 호출 | `agent-call` | 24 | 24 | `grep -rnE 'Agent\(\|Agent 도구\|Agent [0-9]회 호출\|\*\*Agent [0-9]+: [a-z-]+\*\*\|\*\*서브에이전트: [a-z-]+\*\*' --include='*.md' agents skills` |  |
| 에이전트 타입 | `subagent-type` | 13 | 26 | `grep -rnE 'subagent_type\|agent_type\|general-purpose' --include='*.md' agents skills` |  |
| 배경 실행 | `background` | 5 | 6 | `grep -rnE 'run_in_background\|TaskOutput\|배경 실행\|배경 에이전트' --include='*.md' agents skills` |  |
| 팀 기능 | `team` | 48 | 50 | `grep -rnE 'TeamCreate\|TeamDelete\|SendMessage\|TaskCreate\|TaskGet\|유휴' --include='*.md' agents skills` |  |
| 권한/경로 | `permission` | 2 | 2 | `grep -rnE 'Read\(//\*\*\)\|\.claude/' --include='*.md' agents skills` |  |
| **합계** | | **286** | **334** | | |

### 2.2 처리 계층별

| 처리 계층 | 행 수 |
|---|---|
| rule | 145 |
| transform | 33 |
| overlay | 108 |

### 2.3 담당 작업별

| 담당 작업 | 내용 | 행 수 | 계층 구성 |
|---|---|---|---|
| P1-T05 | 규칙 ns-root, cross-skill-ref | 34 | rule 34 |
| P1-T06 | 규칙 tool-names와 능력 용어집 | 56 | rule 56 |
| P1-T07 | 규칙 writing-rules | 19 | rule 19 |
| P1-T08 | 규칙 command-prefix | 33 | rule 33 |
| P2-T06 | 파이프라인형 스킬 전환 | 33 | transform 29, overlay 4 |
| P2-T07 | design-big 오버레이 | 50 | transform 2, overlay 48 |
| P2-T08 | design-small 오버레이 | 54 | transform 2, overlay 52 |
| P2-T09 | 웹 리서치 폴백 | 7 | rule 3, overlay 4 |

### 2.4 파일별

| 파일 | 행 수 |
|---|---|
| `skills/design-small/SKILL.md` | 57 |
| `skills/design-big/SKILL.md` | 54 |
| `skills/create/SKILL.md` | 45 |
| `skills/rewrite/SKILL.md` | 24 |
| `skills/polish/SKILL.md` | 23 |
| `agents/quality-verifier.md` | 16 |
| `agents/episode-creator.md` | 13 |
| `agents/domain-researcher.md` | 7 |
| `skills/propose/SKILL.md` | 7 |
| `agents/episode-rewriter.md` | 4 |
| `agents/story-analyst.md` | 4 |
| `skills/rewrite/references/design-document-map.md` | 4 |
| `agents/concept-builder.md` | 3 |
| `agents/rule-checker.md` | 3 |
| `agents/episode-architect.md` | 2 |
| `agents/revision-analyst.md` | 2 |
| `agents/revision-executor.md` | 2 |
| `skills/polish/references/12-axes.md` | 2 |
| `skills/polish/references/design-document-map.md` | 2 |
| `agents/alive-enhancer.md` | 1 |
| `agents/character-architect.md` | 1 |
| `agents/character-sculptor.md` | 1 |
| `agents/platform-optimizer.md` | 1 |
| `agents/plot-hook-engineer.md` | 1 |
| `agents/revision-reviewer.md` | 1 |
| `skills/bootstrap/SKILL.md` | 1 |
| `skills/character/SKILL.md` | 1 |
| `skills/design/references/genre-dna-framework.md` | 1 |
| `skills/plot-hook/SKILL.md` | 1 |
| `skills/polish/references/project-config-template.md` | 1 |
| `skills/rewrite/references/rewrite-quality-criteria.md` | 1 |

- 대상이 있는 파일: `agents/` 18개 중 16개, `skills/` 20개 중 15개.
- 대상이 없는 파일 7개: `agents/continuity-bridge.md`, `agents/proposal-generator.md`, `skills/design/SKILL.md`, `skills/create/references/creation-principles.md`, `skills/polish/references/numeric-source-priority.md`, `skills/rewrite/references/character-dialogue-dna.md`, `skills/rewrite/references/character-embodiment-rubric.md`.
- `design-big`, `design-small` 두 스킬이 전체 행의 38.8%를 차지하며 대부분이 오버레이다.

## 3. 발견 사항 (Findings)

헌장이나 로드맵에 반영해야 할 사항이다. "제안"은 그룹 6(중간 리뷰)에서 사용자 승인을 받은 뒤 반영한다.

### F-01 서브에이전트 호출 표기가 두 형식이다
- **형식 A** (`polish`, `rewrite`): 코드 블록 안에 `Agent("<role>"):`과 `prompt: "..."`가 있다. 프롬프트 원문이 그대로 들어 있다.
- **형식 B** (`create`, `propose`, `design-big`·`design-small` Phase 1.5): `**Agent N: <role>**` 또는 `**서브에이전트: <role>**` 제목 아래 `subagent_type`, `run_in_background`, "프롬프트에 포함할 정보" 목록이 있다. 프롬프트 원문이 아니라 **오케스트레이터가 프롬프트를 조립할 명세**다.
- 영향: tech_stack 4.5의 `ns-invoke` 초안은 `prompt` 필드(원문)만 가정한다. 형식 B를 담으려면 `prompt_spec`(조립 명세) 같은 필드가 필요하다.
- 제안: P2-T02(호출 블록 규약)의 DoD에 "형식 A, B를 모두 표현"을 명시한다.

### F-02 팀 통신 규약이 에이전트 정의에도 있다
- `concept-builder`, `character-architect`, `plot-hook-engineer`의 `## 팀 통신 프로토콜`, `domain-researcher`의 `## 협업`에 `SendMessage` 지시가 있다 (OV-16 ~ OV-19).
- 영향: 로드맵 P2-T07의 DoD는 `design-big` 스킬만 언급한다.
- 제안: P2-T07 범위에 위 에이전트 정의 4개를 넣는다. 에이전트 쪽 오버레이는 "핸드오프 파일 작성" 규약(`protocol/blackboard.md`)을 가리키게 한다.

### F-03 Claude Code 내장 Grep 강제와 Bash 금지
- `episode-creator`(셀프체크)와 `quality-verifier`(KOREAN 축 직접 카운트)는 "Claude Code 내장 Grep 도구(`output_mode="count"`)만 쓰고, Bash `grep`·python은 쓰지 말라"고 지시한다.
- Pi에는 Grep 도구가 없다. 셸(`bash`)로만 셀 수 있으므로, 이름만 바꾸는 치환은 지시를 실행할 수 없게 만든다.
- 원 의도는 (1) 정확한 기계적 카운트, (2) 임의 스크립트 생성 금지(승인 요청 방지, 범위 이탈 방지)로 해석된다.
- 제안 (사용자 결정 필요): `protocol/capabilities.md`에 **검색 카운트(search.count)** 연산을 정의한다.
  - Claude Code에서는 Grep `output_mode="count"`로 수행한다.
  - 셸만 있는 호스트(Pi 등)에서는 `grep -c '<패턴>' <파일>` **단일 명령**을 허용한다.
  - "Bash 금지"는 "스크립트 작성·실행 금지(단일 검색 카운트 명령은 예외)"로 중립화한다.
  - 처리는 rule(P1-T06)과 능력 용어집으로 한다.

### F-04 능력 용어집에 셸 실행이 없다
- `create` 오케스트레이터는 `wc -m`(글자수), `rm -f`(판정 파일 삭제)를 Bash로 실행하라고 지시한다. 또 "sleep 폴링 금지"라고 적혀 있다.
- tech_stack 4.4 능력 용어집에는 셸 실행 항목이 없다.
- 제안: 4.4에 **셸 실행(shell)** 능력을 추가한다 (Claude Code: Bash, Pi: bash). P1-T06에서 반영한다.

### F-05 블록 단위 오버레이가 필요한 구간이 있다
- `create`의 `### Step 1: Phase 1 — 에피소드 설계 (병렬)` 안 157~162줄(배경 실행 대기 지시, `TaskOutput` 금지, 자동 완료 알림)은 Claude Code 배경 실행에 고유한 내용이다 (OV-23).
- 제목 단위 원칙(tech_stack 4.3)을 따르면 Step 1 전체를 오버레이해야 한다. 그러면 같은 구간의 transform 대상(Agent 1, 2 명세)까지 수작성으로 바뀐다.
- 제안: P2-T04(오버레이 엔진)에서 블록 앵커(제목 + 블록 시작 문자열)를 지원할지 결정한다. 지원하지 않으면 이 블록은 정확한 문자열 치환 rule로 처리한다.

### F-06 토큰 없이 의미상 대상인 구간
- `design-big`·`design-small`의 `## 실행 모드: 에이전트 팀`(OV-01, OV-08), 그리고 "팀원", "리더" 같은 용어는 금지 토큰 검사로 잡히지 않는다.
- 제안: 이 구간은 오버레이 목록으로 관리한다(이 문서 4장). P1-T04 금지 토큰 목록에 "에이전트 팀"을 추가할지는 P1-T04에서 결정한다.

### F-07 금지 토큰 목록 보강
- tech_stack 4.7에 없는 Claude 전용 표현을 이번 조사에서 확인했다: `agent_type`, `general-purpose`, `TaskOutput`, `Agent 도구`, `Read(//**)`, `.claude/`, `Claude Code`.
- 제안: tech_stack 4.7과 `port/forbidden-tokens.ts`(P1-T04)에 추가한다.

### F-08 frontmatter description에도 대상이 있다
- `create`, `polish`, `rewrite`의 description에 명령 표기가 있고, `domain-researcher`의 description에 `WebSearch/WebFetch`가 있다.
- 영향: 치환하면 description 길이가 바뀐다. 현재 최대는 361자로 1024자 제한에 여유가 있다.
- 제안: P1-T08, P2-T09의 규칙이 frontmatter에도 적용됨을 단위 테스트로 보장한다. P1-T09에서 길이를 다시 검사한다.

### F-09 오버레이 비중
- 전체 286행 중 108행(37.8%)이 오버레이다. 그중 100행이 `design-big`·`design-small`과 관련 에이전트 정의(OV-16 ~ OV-19)에 있다.
- 원본에서 이 두 스킬이 바뀌면 오버레이를 다시 검토해야 한다. ADR-0010에서 예상한 비용이다.

### F-10 로드맵 P1-T02의 파일 수 표현
- 로드맵 P1-T02는 "서브모듈의 마크다운 28개를 읽는 로더"라고 적었다. 실제 대상은 38개다(frontmatter가 있는 파일 28개 + frontmatter가 없는 references 10개).
- 제안: P1-T02를 "마크다운 38개를 읽고, 그중 frontmatter가 있는 28개(에이전트 18, `SKILL.md` 10)를 파싱"으로 고친다.

## 4. 오버레이 후보 구간

P2-T04 ~ P2-T09의 입력이다. 앵커는 원본 제목 문자열이며, 구간은 해당 제목부터 같은 수준 이상의 다음 제목 직전까지다 (OV-23은 F-05 참조).

| ID | 파일 | 앵커 | 담당 | 행 수 | 대체 사유 |
|---|---|---|---|---|---|
| OV-01 | `skills/design-big/SKILL.md` | `## 실행 모드: 에이전트 팀` | P2-T07 | 0 | 팀 모드 선언 (토큰 없음, 의미상 대상) |
| OV-02 | `skills/design-big/SKILL.md` | `## 에이전트 구성` | P2-T07 | 4 | 팀원/서브에이전트 구분 설명 |
| OV-03 | `skills/design-big/SKILL.md` | `### Phase 2: 팀 구성` | P2-T07 | 25 | TeamCreate, 팀원 프롬프트, TaskCreate |
| OV-04 | `skills/design-big/SKILL.md` | `### Phase 3: 큰 설계 수행` | P2-T07 | 8 | SendMessage 핸드오프, TaskGet 모니터링 |
| OV-05 | `skills/design-big/SKILL.md` | `### Phase 4: 통합 검증 및 정리` | P2-T07 | 4 | TaskGet 대기, 종료 SendMessage, TeamDelete |
| OV-06 | `skills/design-big/SKILL.md` | `## 데이터 흐름` | P2-T07 | 1 | 흐름도의 TeamCreate |
| OV-07 | `skills/design-big/SKILL.md` | `### 에러 흐름` | P2-T07 | 1 | 유휴 알림, SendMessage 재시도 |
| OV-08 | `skills/design-small/SKILL.md` | `## 실행 모드: 에이전트 팀` | P2-T08 | 0 | 팀 모드 선언 (토큰 없음, 의미상 대상) |
| OV-09 | `skills/design-small/SKILL.md` | `## 에이전트 구성` | P2-T08 | 3 | 팀원/서브에이전트 구분 설명 |
| OV-10 | `skills/design-small/SKILL.md` | `## 권한 안내` | P2-T08 | 4 | .claude/ 경로, Read(//**) 권한 문법 |
| OV-11 | `skills/design-small/SKILL.md` | `### Phase 2: 팀 구성` | P2-T08 | 4 | TeamDelete 안전 점검 |
| OV-12 | `skills/design-small/SKILL.md` | `### Phase 2 시작: 사전 로드 (TeamCreate 전)` | P2-T08 | 26 | 리더 사전 로드, TeamCreate, TaskCreate |
| OV-13 | `skills/design-small/SKILL.md` | `### Phase 3: 작은 설계 수행` | P2-T08 | 5 | 리더 중계 SendMessage 핸드오프 |
| OV-14 | `skills/design-small/SKILL.md` | `### Phase 4: 통합 검증 및 정리` | P2-T08 | 9 | 종료 SendMessage, TeamDelete |
| OV-15 | `skills/design-small/SKILL.md` | `## 데이터 흐름` | P2-T08 | 1 | 흐름도의 TeamCreate |
| OV-16 | `agents/concept-builder.md` | `## 팀 통신 프로토콜` | P2-T07 | 2 | 에이전트 정의의 SendMessage 협업 규약 |
| OV-17 | `agents/character-architect.md` | `## 팀 통신 프로토콜` | P2-T07 | 1 | 에이전트 정의의 SendMessage 협업 규약 |
| OV-18 | `agents/plot-hook-engineer.md` | `## 팀 통신 프로토콜` | P2-T07 | 1 | 에이전트 정의의 SendMessage 협업 규약 |
| OV-19 | `agents/domain-researcher.md` | `## 협업` | P2-T07 | 1 | SendMessage 리서치 요청 수신 |
| OV-20 | `agents/domain-researcher.md` | `## 리서치 프로세스` | P2-T09 | 2 | WebSearch/WebFetch 절차 -> 리서치 폴백 |
| OV-21 | `agents/domain-researcher.md` | `## 에러 핸들링` | P2-T09 | 1 | WebFetch 실패 처리 -> 리서치 폴백 |
| OV-22 | `skills/design/references/genre-dna-framework.md` | `### 리서치 프로세스` | P2-T09 | 1 | WebSearch 실행 -> 리서치 폴백 |
| OV-23 | `skills/create/SKILL.md` | `### Step 1: Phase 1 — 에피소드 설계 (병렬)` | P2-T06 | 4 | 블록 단위: 157~162줄 배경 실행 대기 지시(TaskOutput 금지, 자동 완료 알림). 같은 구간의 Agent 명세는 transform 대상 |

## 5. 전수 목록

발췌는 60자로 자르고, 백틱은 작은따옴표로 바꿨다. 원문의 기호는 문서 규칙(그림문자 금지)에 따라 `[경고]`(경고 기호), `*`(별표 기호), `->`, `<-`(화살표)로 바꿨다.

| ID | 위치 | 유형 | 토큰 | 원문 발췌 | 계층 | 담당 | 비고 |
|---|---|---|---|---|---|---|---|
| D-001 | `agents/alive-enhancer.md:96` | CLAUDE.md | CLAUDE.md | - CLAUDE.md의 캐릭터 보이스표·비언어 태그표 | rule | P1-T07 | writing-rules |
| D-002 | `agents/character-architect.md:38` | 팀 기능 | SendMessage | - **plot-hook-engineer에게**: 주인공 핵심 동기, 적대자 계층, VIP 조력자 리스트를 ... | overlay | P2-T07 | OV-17 |
| D-003 | `agents/character-sculptor.md:28` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ### Layer 3 (선택): 대화 DNA — 대화 DNA 문서 (오케스트레이터 지정, character_... | rule | P1-T05 | ns-root |
| D-004 | `agents/concept-builder.md:35` | 팀 기능 | SendMessage | - **character-architect에게**: 주인공 핵심 설정, 전문 분야 특성, 서사 기점 정보, ... | overlay | P2-T07 | OV-16 |
| D-005 | `agents/concept-builder.md:36` | 팀 기능 | SendMessage | - **plot-hook-engineer에게**: 핵심 역량 모듈, 유료 전환 전략, 50화 단위 아크 골격... | overlay | P2-T07 | OV-16 |
| D-006 | `agents/concept-builder.md:42` | 도구 이름 | WebSearch | - 전문 분야 정보가 부족하면 domain-researcher에게 리서치를 요청하거나 WebSearch로 보... | rule | P2-T09 | research-fallback 참조로 치환 |
| D-007 | `agents/domain-researcher.md:3` | 도구 이름 | WebFetch, WebSearch | description: "웹소설 설계를 위한 자동 도메인 리서치 전문가. 장르 DNA, 플랫폼 전략, 업계 ... | rule | P2-T09 | research-fallback 참조로 치환 |
| D-008 | `agents/domain-researcher.md:8` | 도구 이름 | WebFetch, WebSearch | 당신은 웹소설 설계에 필요한 도메인 지식을 자동으로 조사하는 전문가이다. WebSearch와 WebFetch... | rule | P2-T09 | research-fallback 참조로 치환 |
| D-009 | `agents/domain-researcher.md:18` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | **프레임워크**: '${CLAUDE_PLUGIN_ROOT}/skills/design/references/g... | rule | P1-T05 | ns-root |
| D-010 | `agents/domain-researcher.md:188` | 도구 이름 | WebSearch | 2. **초기 검색**: WebSearch로 핵심 키워드 5~10개를 병렬 검색 | overlay | P2-T09 | OV-20 |
| D-011 | `agents/domain-researcher.md:189` | 도구 이름 | WebFetch | 3. **심층 수집**: 초기 결과에서 유망한 출처를 WebFetch로 상세 수집 | overlay | P2-T09 | OV-20 |
| D-012 | `agents/domain-researcher.md:203` | 도구 이름 | WebFetch | - WebFetch 실패 시: 검색 스니펫에서 추출 가능한 정보만 활용 | overlay | P2-T09 | OV-21 |
| D-013 | `agents/domain-researcher.md:212` | 팀 기능 | SendMessage | - 다른 에이전트가 SendMessage로 리서치를 요청하면 해당 카테고리를 실행 | overlay | P2-T07 | OV-19 |
| D-014 | `agents/episode-architect.md:33` | 도구 이름 | Read | - 오케스트레이터 프롬프트에 **명시된 파일 경로만** Read한다 | rule | P1-T06 | tool-names |
| D-015 | `agents/episode-architect.md:35` | 도구 이름 | Glob | - 'design/' 디렉토리를 Glob으로 탐색하지 않는다 | rule | P1-T06 | tool-names |
| D-016 | `agents/episode-creator.md:144` | 도구 이름 | Edit, Write | 파일을 Write/Edit으로 저장한 **직후**, 아래 3개 항목을 셀프체크한다. | rule | P1-T06 | tool-names |
| D-017 | `agents/episode-creator.md:146` | Claude Code 언급 | Claude Code | **사용 도구**: Claude Code 내장 **Grep 도구**만 사용한다 (Bash 'grep' 명령이... | rule | P1-T06 | tool-names, F-03 |
| D-018 | `agents/episode-creator.md:146` | 도구 이름 | Bash, Grep | **사용 도구**: Claude Code 내장 **Grep 도구**만 사용한다 (Bash 'grep' 명령이... | rule | P1-T06 | tool-names, F-03 |
| D-019 | `agents/episode-creator.md:147` | 도구 이름 | Bash, Grep | Grep 도구는 Bash 금지 대상이 아니다. 아래 형식으로 호출한다: | rule | P1-T06 | tool-names, F-03 |
| D-020 | `agents/episode-creator.md:149` | 도구 이름 | Grep | Grep 도구 호출 형식: | rule | P1-T06 | tool-names, F-03 |
| D-021 | `agents/episode-creator.md:156` | 도구 이름 | Grep | 1. **'있었다' 카운트**: Grep pattern="있었다", output_mode="count" | rule | P1-T06 | tool-names, F-03 |
| D-022 | `agents/episode-creator.md:157` | 도구 이름 | Edit | - 결과가 5 초과이면: 초과분만큼 대체 표현으로 Edit 수정 후 재카운트 | rule | P1-T06 | tool-names |
| D-023 | `agents/episode-creator.md:158` | 도구 이름 | Grep | 2. **'고 있었다' 카운트**: Grep pattern="고 있었다", output_mode="count... | rule | P1-T06 | tool-names, F-03 |
| D-024 | `agents/episode-creator.md:159` | 도구 이름 | Edit | - 결과가 3 초과이면: 초과분만큼 대체 표현으로 Edit 수정 후 재카운트 | rule | P1-T06 | tool-names |
| D-025 | `agents/episode-creator.md:160` | 도구 이름 | Grep | 3. **'것이었다' 카운트**: Grep pattern="것이었다", output_mode="count" | rule | P1-T06 | tool-names, F-03 |
| D-026 | `agents/episode-creator.md:161` | 도구 이름 | Edit | - 결과가 1 초과이면: 초과분만큼 대체 표현으로 Edit 수정 후 재카운트 | rule | P1-T06 | tool-names |
| D-027 | `agents/episode-creator.md:168` | 도구 이름 | Bash | - **Bash 또는 python3 스크립트를 생성·실행하지 않는다** (글자수, 대화비율, 장면수 집계 포... | rule | P1-T06 | tool-names, F-03 |
| D-028 | `agents/episode-creator.md:170` | 도구 이름 | Glob | - design/ 디렉토리를 Glob으로 탐색하지 않는다. 프롬프트에 명시된 경로만 읽는다 | rule | P1-T06 | tool-names |
| D-029 | `agents/episode-rewriter.md:3` | CLAUDE.md | CLAUDE.md | description: "에피소드 재작성 실행 전문가. revision-analyst와 character-s... | rule | P1-T07 | writing-rules |
| D-030 | `agents/episode-rewriter.md:9` | CLAUDE.md | CLAUDE.md | 분석 보고서에서 식별된 괴리를 해소하면서, CLAUDE.md의 집필 규칙을 엄격히 따릅니다. | rule | P1-T07 | writing-rules |
| D-031 | `agents/episode-rewriter.md:54` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 상세 변주 팔레트는 '${CLAUDE_PLUGIN_ROOT}/skills/rewrite/references/... | rule | P1-T05 | ns-root |
| D-032 | `agents/episode-rewriter.md:90` | CLAUDE.md | CLAUDE.md | CLAUDE.md의 에피소드 집필 프로세스를 따른다. | rule | P1-T07 | writing-rules |
| D-033 | `agents/platform-optimizer.md:41` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 4. '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.m... | rule | P1-T05 | ns-root |
| D-034 | `agents/plot-hook-engineer.md:41` | 팀 기능 | SendMessage | - **character-architect에게**: 아크별 필요 캐릭터 요청, 갈등 구조에 맞는 적대자 조정... | overlay | P2-T07 | OV-18 |
| D-035 | `agents/quality-verifier.md:60` | 도구 이름 | Bash, Grep, Read | - Bash/python3 스크립트를 실행하지 않는다 — 모든 검증은 Read + Grep 도구 + 분석으로... | rule | P1-T06 | tool-names, F-03 |
| D-036 | `agents/quality-verifier.md:158` | 도구 이름 | Read | **Step 1 — 원문 수집**: 에피소드 파일을 Read 도구로 직접 읽는다. | rule | P1-T06 | tool-names |
| D-037 | `agents/quality-verifier.md:160` | Claude Code 언급 | Claude Code | **Step 2 — 직접 카운트**: **Grep 도구**(Bash의 grep 명령이 아닌 Claude Co... | rule | P1-T06 | tool-names, F-03 |
| D-038 | `agents/quality-verifier.md:160` | 도구 이름 | Bash, Grep | **Step 2 — 직접 카운트**: **Grep 도구**(Bash의 grep 명령이 아닌 Claude Co... | rule | P1-T06 | tool-names, F-03 |
| D-039 | `agents/quality-verifier.md:165` | 도구 이름 | Grep | - Grep pattern="있었다", path={EPISODE_FILE}, output_mode="coun... | rule | P1-T06 | tool-names, F-03 |
| D-040 | `agents/quality-verifier.md:166` | 도구 이름 | Grep | - Grep pattern="고 있었다", path={EPISODE_FILE}, output_mode="co... | rule | P1-T06 | tool-names, F-03 |
| D-041 | `agents/quality-verifier.md:167` | 도구 이름 | Grep | - Grep pattern="것이었다", path={EPISODE_FILE}, output_mode="cou... | rule | P1-T06 | tool-names, F-03 |
| D-042 | `agents/quality-verifier.md:183` | 도구 이름 | Bash, Grep | - Bash 'grep -c' 명령을 실행하지 않는다 — 반드시 Grep 도구를 사용한다 | rule | P1-T06 | tool-names, F-03 |
| D-043 | `agents/quality-verifier.md:242` | 도구 이름 | Read | **Step 1 — 원문 수집**: 에피소드 파일을 Read 도구로 직접 읽는다. | rule | P1-T06 | tool-names |
| D-044 | `agents/quality-verifier.md:244` | Claude Code 언급 | Claude Code | **Step 2 — 직접 카운트**: **Grep 도구**(Bash의 grep 명령이 아닌 Claude Co... | rule | P1-T06 | tool-names, F-03 |
| D-045 | `agents/quality-verifier.md:244` | 도구 이름 | Bash, Grep | **Step 2 — 직접 카운트**: **Grep 도구**(Bash의 grep 명령이 아닌 Claude Co... | rule | P1-T06 | tool-names, F-03 |
| D-046 | `agents/quality-verifier.md:249` | 도구 이름 | Grep | - Grep pattern="있었다", path={EPISODE_FILE}, output_mode="coun... | rule | P1-T06 | tool-names, F-03 |
| D-047 | `agents/quality-verifier.md:250` | 도구 이름 | Grep | - Grep pattern="고 있었다", path={EPISODE_FILE}, output_mode="co... | rule | P1-T06 | tool-names, F-03 |
| D-048 | `agents/quality-verifier.md:251` | 도구 이름 | Grep | - Grep pattern="것이었다", path={EPISODE_FILE}, output_mode="cou... | rule | P1-T06 | tool-names, F-03 |
| D-049 | `agents/quality-verifier.md:267` | 도구 이름 | Bash, Grep | - Bash 'grep -c' 명령을 실행하지 않는다 — 반드시 Grep 도구를 사용한다 | rule | P1-T06 | tool-names, F-03 |
| D-050 | `agents/quality-verifier.md:306` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 캐릭터 입체성 점수는 '${CLAUDE_PLUGIN_ROOT}/skills/rewrite/references... | rule | P1-T05 | ns-root |
| D-051 | `agents/revision-analyst.md:27` | CLAUDE.md | CLAUDE.md | - **CLAUDE.md** — 집필 규칙·수확량 기준·면적 추적표·재무 기준 | rule | P1-T07 | writing-rules |
| D-052 | `agents/revision-analyst.md:44` | CLAUDE.md | CLAUDE.md | - 수확량: CLAUDE.md 수확량 기준표와 일치하는가? | rule | P1-T07 | writing-rules |
| D-053 | `agents/revision-executor.md:54` | 도구 이름 | Edit | 에피소드 파일을 Edit 도구로 직접 수정한다. | rule | P1-T06 | tool-names |
| D-054 | `agents/revision-executor.md:60` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 1. **정본 확인**: '${CLAUDE_PLUGIN_ROOT}/skills/polish/reference... | rule | P1-T05 | ns-root |
| D-055 | `agents/revision-reviewer.md:28` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | - **'${CLAUDE_PLUGIN_ROOT}/skills/polish/references/design-d... | rule | P1-T05 | ns-root |
| D-056 | `agents/rule-checker.md:23` | CLAUDE.md | CLAUDE.md | 1. CLAUDE.md에서 금지 표현 목록, 침묵 상한, 영어 규칙 로드 | rule | P1-T07 | writing-rules |
| D-057 | `agents/rule-checker.md:27` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 3. '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.m... | rule | P1-T05 | ns-root |
| D-058 | `agents/rule-checker.md:32` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.md' ... | rule | P1-T05 | ns-root |
| D-059 | `agents/story-analyst.md:23` | CLAUDE.md | CLAUDE.md | 1. CLAUDE.md에서 수치 추적 항목, 시대 고증 규칙, 캐릭터 능력 매트릭스 로드 | rule | P1-T07 | writing-rules |
| D-060 | `agents/story-analyst.md:25` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 3. '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.m... | rule | P1-T05 | ns-root |
| D-061 | `agents/story-analyst.md:31` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 상세 매핑은 '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/desig... | rule | P1-T05 | ns-root |
| D-062 | `agents/story-analyst.md:180` | CLAUDE.md | CLAUDE.md | 6. **장기 수치는 설정문서를 정본으로 삼는다.** 직전 2화에 해당 수치가 없으면 해당 EP의 플롯 가이... | rule | P1-T07 | writing-rules |
| D-063 | `skills/bootstrap/SKILL.md:12` | 깨진 상대참조 | references/genre-dna-framework.md | 1. 'references/genre-dna-framework.md'를 읽어 장르 프레임워크를 숙지한다 | rule | P1-T05 | cross-skill-ref |
| D-064 | `skills/character/SKILL.md:11` | 깨진 상대참조 | references/genre-dna-framework.md | - 'references/genre-dna-framework.md'의 캐릭터 프레임워크 숙지 | rule | P1-T05 | cross-skill-ref |
| D-065 | `skills/create/SKILL.md:3` | 명령 표기 | /create | description: "웹소설 에피소드 창작 오케스트레이터. 설정문서(캐릭터시트·플롯가이드·부트스트랩)에 ... | rule | P1-T08 | command-prefix |
| D-066 | `skills/create/SKILL.md:39` | 명령 표기 | /create | \| '/create' \| 현재 디렉토리에서 novel-config.md 탐색, 마지막 EP 다음부터 \| | rule | P1-T08 | command-prefix |
| D-067 | `skills/create/SKILL.md:40` | 명령 표기 | /create | \| '/create 36억평' \| 36억평 프로젝트, 마지막 EP 다음부터 \| | rule | P1-T08 | command-prefix |
| D-068 | `skills/create/SKILL.md:41` | 명령 표기 | /create | \| '/create EP051' \| 현재 프로젝트, EP051만 \| | rule | P1-T08 | command-prefix |
| D-069 | `skills/create/SKILL.md:42` | 명령 표기 | /create | \| '/create 36억평 EP051' \| 36억평 프로젝트, EP051만 \| | rule | P1-T08 | command-prefix |
| D-070 | `skills/create/SKILL.md:43` | 명령 표기 | /create | \| '/create 36억평 EP051-EP060' \| 36억평 프로젝트, EP051~EP060 범위 \... | rule | P1-T08 | command-prefix |
| D-071 | `skills/create/SKILL.md:71` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 템플릿: ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/project-... | rule | P1-T05 | ns-root |
| D-072 | `skills/create/SKILL.md:157` | 서브에이전트 호출 | Agent 2회 호출 | 두 에이전트를 **병렬로** (한 메시지에 Agent 2회 호출) 실행한다. 'run_in_backgroun... | overlay | P2-T06 | OV-23 |
| D-073 | `skills/create/SKILL.md:157` | 배경 실행 | run_in_background, 배경 실행 | 두 에이전트를 **병렬로** (한 메시지에 Agent 2회 호출) 실행한다. 'run_in_backgroun... | overlay | P2-T06 | OV-23 |
| D-074 | `skills/create/SKILL.md:160` | 배경 실행 | TaskOutput | > - **금지**: TaskOutput 사용 (팀 네임스페이스 충돌으로 "No task found" 오류 ... | overlay | P2-T06 | OV-23 |
| D-075 | `skills/create/SKILL.md:161` | 도구 이름 | Bash | > - **금지**: Bash sleep 폴링 ('sleep N && ls' 반복 금지 — 불필요한 대기 +... | rule | P1-T06 | tool-names, F-04 |
| D-076 | `skills/create/SKILL.md:162` | 배경 실행 | 배경 에이전트 | > - **필수**: 배경 에이전트는 완료 시 시스템이 **자동으로 알려준다**. 두 에이전트 모두 완료 알... | overlay | P2-T06 | OV-23 |
| D-077 | `skills/create/SKILL.md:165` | 도구 이름 | Glob | > "아래 명시된 파일 경로만 읽어라. design/ 디렉토리를 Glob으로 탐색하거나, | rule | P1-T06 | tool-names |
| D-078 | `skills/create/SKILL.md:169` | 서브에이전트 호출 | **Agent 1: episode-architect** | **Agent 1: episode-architect** | transform | P2-T06 | 형식 B |
| D-079 | `skills/create/SKILL.md:170` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-080 | `skills/create/SKILL.md:171` | 배경 실행 | run_in_background | - 'run_in_background: true' | transform | P2-T06 | 형식 B, mode=parallel |
| D-081 | `skills/create/SKILL.md:191` | 도구 이름 | Read | 이 작업에서 Read할 수 있는 파일은 아래 목록이 전부다. | rule | P1-T06 | tool-names |
| D-082 | `skills/create/SKILL.md:192` | 도구 이름 | Read | 목록에 없는 파일은 어떤 이유로든 Read하지 마라: | rule | P1-T06 | tool-names |
| D-083 | `skills/create/SKILL.md:193` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 0. ${CLAUDE_PLUGIN_ROOT}/agents/episode-architect.md (자신의 에이... | rule | P1-T05 | ns-root |
| D-084 | `skills/create/SKILL.md:199` | 도구 이름 | Read | 위 6개 파일 외의 Read 시도는 경로 제한 위반이다. | rule | P1-T06 | tool-names |
| D-085 | `skills/create/SKILL.md:203` | 서브에이전트 호출 | **Agent 2: continuity-bridge** | **Agent 2: continuity-bridge** | transform | P2-T06 | 형식 B |
| D-086 | `skills/create/SKILL.md:204` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-087 | `skills/create/SKILL.md:205` | 배경 실행 | run_in_background | - 'run_in_background: true' | transform | P2-T06 | 형식 B, mode=parallel |
| D-088 | `skills/create/SKILL.md:222` | 서브에이전트 호출 | **Agent 3: episode-creator** | **Agent 3: episode-creator** | transform | P2-T06 | 형식 B |
| D-089 | `skills/create/SKILL.md:223` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-090 | `skills/create/SKILL.md:234` | 도구 이름 | Bash, Grep | - **Bash 금지 지시**: "집필 완료 후 Bash/python3 스크립트를 실행하지 마라. 글자수·대... | rule | P1-T06 | tool-names, F-04 |
| D-091 | `skills/create/SKILL.md:253` | 도구 이름 | Bash | 1. **측정**: Bash 'wc -m {EPISODE_DIR}/ep{NNN}.md' -> 글자수 확인 | rule | P1-T06 | tool-names, F-04 |
| D-092 | `skills/create/SKILL.md:291` | 서브에이전트 호출 | **Agent 4: quality-verifier** | **Agent 4: quality-verifier** (CREATE 모드) | transform | P2-T06 | 형식 B |
| D-093 | `skills/create/SKILL.md:292` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-094 | `skills/create/SKILL.md:327` | 도구 이름 | Grep | > 이중 안전장치: quality-verifier가 직접 Grep 카운트를 수행하더라도, | rule | P1-T06 | tool-names |
| D-095 | `skills/create/SKILL.md:331` | 도구 이름 | Grep | 1. Grep '있었다' in '{EPISODE_DIR}/ep{NNN}.md' -> 5회 이하 확인 | rule | P1-T06 | tool-names |
| D-096 | `skills/create/SKILL.md:332` | 도구 이름 | Grep | 2. Grep '고 있었다' in '{EPISODE_DIR}/ep{NNN}.md' -> 3회 이하 확인 | rule | P1-T06 | tool-names |
| D-097 | `skills/create/SKILL.md:333` | 도구 이름 | Bash | 3. Bash: 'wc -m {EPISODE_DIR}/ep{NNN}.md' -> 목표 글자수 범위(기본 fin... | rule | P1-T06 | tool-names, F-04 |
| D-098 | `skills/create/SKILL.md:337` | 도구 이름 | Edit | **경로 A — 오케스트레이터 직접 Edit (MINOR 위반)**: | rule | P1-T06 | tool-names |
| D-099 | `skills/create/SKILL.md:343` | 도구 이름 | Edit | 직접 Edit 절차: | rule | P1-T06 | tool-names |
| D-100 | `skills/create/SKILL.md:344` | 도구 이름 | Grep | 1. Grep으로 위반 표현의 전체 출현 위치를 파악한다 (output_mode: "content", -n:... | rule | P1-T06 | tool-names |
| D-101 | `skills/create/SKILL.md:346` | 도구 이름 | Read | 3. 각 출현에 대해 **전후 2문장을 Read로 확인**하여 문맥을 파악한 후 대체한다 | rule | P1-T06 | tool-names |
| D-102 | `skills/create/SKILL.md:352` | 도구 이름 | Grep | 5. 수정 후 다시 Grep으로 카운트가 상한 이내인지 확인한다 | rule | P1-T06 | tool-names |
| D-103 | `skills/create/SKILL.md:372` | 도구 이름 | Bash | 2. **기존 verdict 파일을 삭제한다**: Bash 'rm -f {WORK_DIR}/_workspac... | rule | P1-T06 | tool-names, F-04 |
| D-104 | `skills/create/SKILL.md:401` | 명령 표기 | /polish | - 문장 품질 향상: '/polish' — 12축 진단으로 문체·훅·수치·캐릭터 생동감을 교정 | rule | P1-T08 | command-prefix |
| D-105 | `skills/create/SKILL.md:402` | 명령 표기 | /rewrite | - 설정 변경 반영: '/rewrite' — 설정문서 변경 시 영향받는 에피소드를 재작성 | rule | P1-T08 | command-prefix |
| D-106 | `skills/create/SKILL.md:403` | 명령 표기 | /polish, /rewrite | - [ê²½ê³ ] 설정을 변경할 예정이라면 '/rewrite' -> '/polish' 순서로 실행하세요 | rule | P1-T08 | command-prefix |
| D-107 | `skills/create/SKILL.md:453` | 명령 표기 | /create | 1. '/create 36억평 EP051' 실행 | rule | P1-T08 | command-prefix |
| D-108 | `skills/create/SKILL.md:468` | 명령 표기 | /create | 1. '/create 36억평 EP001' 실행 | rule | P1-T08 | command-prefix |
| D-109 | `skills/create/SKILL.md:473` | 명령 표기 | /create | 1. '/create 36억평 EP051-EP055' 실행 | rule | P1-T08 | command-prefix |
| D-110 | `skills/design-big/SKILL.md:16` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | \| concept-builder \| '${CLAUDE_PLUGIN_ROOT}/agents/concept-... | overlay | P2-T07 | OV-02 |
| D-111 | `skills/design-big/SKILL.md:17` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | \| character-architect \| '${CLAUDE_PLUGIN_ROOT}/agents/char... | overlay | P2-T07 | OV-02 |
| D-112 | `skills/design-big/SKILL.md:18` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | \| plot-hook-engineer \| '${CLAUDE_PLUGIN_ROOT}/agents/plot-... | overlay | P2-T07 | OV-02 |
| D-113 | `skills/design-big/SKILL.md:20` | 팀 기능 | TeamCreate | **domain-researcher는 팀원이 아닌 서브에이전트**로, Phase 1.5에서 팀 구성(Team... | overlay | P2-T07 | OV-02 |
| D-114 | `skills/design-big/SKILL.md:24` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | - **genre-dna-framework.md 위치**: '${CLAUDE_PLUGIN_ROOT}/skil... | rule | P1-T05 | ns-root |
| D-115 | `skills/design-big/SKILL.md:32` | 도구 이름 | Glob | 1. 프로젝트 루트에서 기존 큰 설계 산출물을 Glob으로 확인 | rule | P1-T06 | tool-names |
| D-116 | `skills/design-big/SKILL.md:53` | 도구 이름 | Glob | - 프로젝트 루트에서 '*_제안서.md' 패턴을 Glob으로 탐색한다 | rule | P1-T06 | tool-names |
| D-117 | `skills/design-big/SKILL.md:54` | 도구 이름 | Read | - 발견되면 Read하여 제안서의 **컨셉, 장르, 플랫폼, 차별화 포인트, 로그라인**을 자동 추출한다 | rule | P1-T06 | tool-names |
| D-118 | `skills/design-big/SKILL.md:75` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 3. '${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna... | rule | P1-T05 | ns-root |
| D-119 | `skills/design-big/SKILL.md:92` | 서브에이전트 호출 | **서브에이전트: domain-researcher** | **서브에이전트: domain-researcher** | transform | P2-T07 | 형식 B |
| D-120 | `skills/design-big/SKILL.md:93` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T07 | 형식 B |
| D-121 | `skills/design-big/SKILL.md:133` | 팀 기능 | TeamCreate | 리더는 TeamCreate 전에 '_workspace/00_research/' 내 리서치 결과 파일의 존재 ... | overlay | P2-T07 | OV-03 |
| D-122 | `skills/design-big/SKILL.md:133` | 도구 이름 | Glob | 리더는 TeamCreate 전에 '_workspace/00_research/' 내 리서치 결과 파일의 존재 ... | overlay | P2-T07 | OV-03 |
| D-123 | `skills/design-big/SKILL.md:136` | 팀 기능 | TeamCreate | TeamCreate( | overlay | P2-T07 | OV-03 |
| D-124 | `skills/design-big/SKILL.md:141` | 에이전트 타입 | agent_type, general-purpose | agent_type: "general-purpose", | overlay | P2-T07 | OV-03 |
| D-125 | `skills/design-big/SKILL.md:143` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/agents/concept-builder.md를 읽고 역할을 숙지하세... | overlay | P2-T07 | OV-03 |
| D-126 | `skills/design-big/SKILL.md:144` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/bootstrap/SKILL.md를 읽고 작업 절차와 출... | overlay | P2-T07 | OV-03 |
| D-127 | `skills/design-big/SKILL.md:145` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-fra... | overlay | P2-T07 | OV-03 |
| D-128 | `skills/design-big/SKILL.md:148` | 도구 이름 | Read | * 자동 리서치 결과 (존재하는 파일만 Read): | overlay | P2-T07 | OV-03 |
| D-129 | `skills/design-big/SKILL.md:157` | 팀 기능 | SendMessage | 작성 완료 후 다음 정보를 SendMessage하세요: | overlay | P2-T07 | OV-03 |
| D-130 | `skills/design-big/SKILL.md:163` | 에이전트 타입 | agent_type, general-purpose | agent_type: "general-purpose", | overlay | P2-T07 | OV-03 |
| D-131 | `skills/design-big/SKILL.md:165` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/agents/character-architect.md를 읽고 역할을 ... | overlay | P2-T07 | OV-03 |
| D-132 | `skills/design-big/SKILL.md:166` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/character/SKILL.md를 읽고 작업 절차와 출... | overlay | P2-T07 | OV-03 |
| D-133 | `skills/design-big/SKILL.md:167` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-fra... | overlay | P2-T07 | OV-03 |
| D-134 | `skills/design-big/SKILL.md:169` | 도구 이름 | Read | * 자동 리서치 결과 (존재하는 파일만 Read): | overlay | P2-T07 | OV-03 |
| D-135 | `skills/design-big/SKILL.md:174` | 팀 기능 | SendMessage | concept-builder로부터 SendMessage를 수신하면, | overlay | P2-T07 | OV-03 |
| D-136 | `skills/design-big/SKILL.md:175` | 도구 이름 | Read | _workspace/01_concept-builder_bootstrap.md를 Read하여 전체 부트스트랩을... | overlay | P2-T07 | OV-03 |
| D-137 | `skills/design-big/SKILL.md:178` | 팀 기능 | SendMessage | 작성 완료 후 plot-hook-engineer에게 다음을 SendMessage하세요: | overlay | P2-T07 | OV-03 |
| D-138 | `skills/design-big/SKILL.md:183` | 에이전트 타입 | agent_type, general-purpose | agent_type: "general-purpose", | overlay | P2-T07 | OV-03 |
| D-139 | `skills/design-big/SKILL.md:185` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/agents/plot-hook-engineer.md를 읽고 역할을 숙... | overlay | P2-T07 | OV-03 |
| D-140 | `skills/design-big/SKILL.md:186` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/plot-hook/SKILL.md를 읽고 작업 절차와 출... | overlay | P2-T07 | OV-03 |
| D-141 | `skills/design-big/SKILL.md:187` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-fra... | overlay | P2-T07 | OV-03 |
| D-142 | `skills/design-big/SKILL.md:189` | 도구 이름 | Read | * 자동 리서치 결과 (존재하는 파일만 Read): | overlay | P2-T07 | OV-03 |
| D-143 | `skills/design-big/SKILL.md:194` | 팀 기능 | SendMessage | concept-builder와 character-architect 양쪽에서 SendMessage를 모두 수신... | overlay | P2-T07 | OV-03 |
| D-144 | `skills/design-big/SKILL.md:196` | 도구 이름 | Read | Read하여 전체 내용을 숙지한 뒤 큰 설계 플롯/훅 가이드를 작성하세요. | overlay | P2-T07 | OV-03 |
| D-145 | `skills/design-big/SKILL.md:205` | 팀 기능 | TaskCreate | TaskCreate(tasks: [ | overlay | P2-T07 | OV-03 |
| D-146 | `skills/design-big/SKILL.md:219` | 팀 기능 | SendMessage | 2. concept-builder -> character-architect, plot-hook-engineer... | overlay | P2-T07 | OV-04 |
| D-147 | `skills/design-big/SKILL.md:221` | 팀 기능 | SendMessage | 4. character-architect -> plot-hook-engineer에게 SendMessage (적... | overlay | P2-T07 | OV-04 |
| D-148 | `skills/design-big/SKILL.md:225` | 팀 기능 | SendMessage | - concept-builder는 부트스트랩 완성 시 양쪽 팀원에게 핵심 설정 SendMessage | overlay | P2-T07 | OV-04 |
| D-149 | `skills/design-big/SKILL.md:226` | 팀 기능 | SendMessage | - character-architect는 캐릭터 시트 완성 시 plot-hook-engineer에게 Send... | overlay | P2-T07 | OV-04 |
| D-150 | `skills/design-big/SKILL.md:227` | 팀 기능 | SendMessage | - 설정 모순 발견 시 해당 팀원에게 직접 SendMessage로 조정 요청 | overlay | P2-T07 | OV-04 |
| D-151 | `skills/design-big/SKILL.md:239` | 팀 기능 | TaskGet | - TaskGet으로 전체 진행률 확인 | overlay | P2-T07 | OV-04 |
| D-152 | `skills/design-big/SKILL.md:240` | 팀 기능 | 유휴 | - 팀원 유휴 시 자동 알림 수신 | overlay | P2-T07 | OV-04 |
| D-153 | `skills/design-big/SKILL.md:241` | 팀 기능 | SendMessage | - 특정 팀원이 막히면 SendMessage로 개입 | overlay | P2-T07 | OV-04 |
| D-154 | `skills/design-big/SKILL.md:245` | 팀 기능 | TaskGet | 1. 모든 팀원 작업 완료 대기 (TaskGet으로 상태 확인) | overlay | P2-T07 | OV-05 |
| D-155 | `skills/design-big/SKILL.md:246` | 도구 이름 | Read | 2. 각 팀원의 산출물을 Read로 수집 | overlay | P2-T07 | OV-05 |
| D-156 | `skills/design-big/SKILL.md:272` | 팀 기능 | SendMessage | 5. 팀원들에게 종료 요청 (SendMessage) | overlay | P2-T07 | OV-05 |
| D-157 | `skills/design-big/SKILL.md:273` | 팀 기능 | TeamDelete | 6. **TeamDelete("design-big-team")** — 팀 해산 | overlay | P2-T07 | OV-05 |
| D-158 | `skills/design-big/SKILL.md:286` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 4. '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/project-c... | rule | P1-T05 | ns-root |
| D-159 | `skills/design-big/SKILL.md:313` | CLAUDE.md | CLAUDE.md | \| writing_rules \| CLAUDE.md \| 집필 규칙 \| | rule | P1-T07 | writing-rules |
| D-160 | `skills/design-big/SKILL.md:351` | 명령 표기 | /create | [ê²½ê³ ] **작은 설계를 건너뛰고 바로 '/create'를 실행하면 EP별 플롯 비트가 없어 에피소드 품질이 크... | rule | P1-T08 | command-prefix |
| D-161 | `skills/design-big/SKILL.md:368` | 도구 이름 | Read | \| 팀원 간 통신 지연 \| 리더가 중간에서 파일을 Read하여 수동으로 정보 전달 \| | rule | P1-T06 | tool-names |
| D-162 | `skills/design-big/SKILL.md:383` | 팀 기능 | TeamCreate | Phase 2: TeamCreate("design-big-team") — 리서치 결과 포함 | overlay | P2-T07 | OV-06 |
| D-163 | `skills/design-big/SKILL.md:413` | 팀 기능 | SendMessage, 유휴 | 5. 리더가 유휴 알림 수신 -> SendMessage로 상태 확인 -> 1회 재시도 | overlay | P2-T07 | OV-07 |
| D-164 | `skills/design-small/SKILL.md:16` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | \| character-architect \| '${CLAUDE_PLUGIN_ROOT}/agents/char... | overlay | P2-T08 | OV-09 |
| D-165 | `skills/design-small/SKILL.md:17` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | \| plot-hook-engineer \| '${CLAUDE_PLUGIN_ROOT}/agents/plot-... | overlay | P2-T08 | OV-09 |
| D-166 | `skills/design-small/SKILL.md:19` | 팀 기능 | TeamCreate | **domain-researcher는 팀원이 아닌 서브에이전트**로, 팀 구성(TeamCreate) 전에 실... | overlay | P2-T08 | OV-09 |
| D-167 | `skills/design-small/SKILL.md:30` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | - **genre-dna-framework.md 위치**: '${CLAUDE_PLUGIN_ROOT}/skil... | rule | P1-T05 | ns-root |
| D-168 | `skills/design-small/SKILL.md:34` | 권한/경로 | .claude/ | 이 스킬은 팀원(서브에이전트)이 '.claude/', 'design/', '_workspace/' 하위 파일... | overlay | P2-T08 | OV-10 |
| D-169 | `skills/design-small/SKILL.md:34` | 도구 이름 | Read | 이 스킬은 팀원(서브에이전트)이 '.claude/', 'design/', '_workspace/' 하위 파일... | overlay | P2-T08 | OV-10 |
| D-170 | `skills/design-small/SKILL.md:35` | 권한/경로 | Read(//**) | 최초 실행 시 'Read(//**)' 권한을 허용하면 반복 승인 없이 진행됩니다. | overlay | P2-T08 | OV-10 |
| D-171 | `skills/design-small/SKILL.md:35` | 도구 이름 | Read | 최초 실행 시 'Read(//**)' 권한을 허용하면 반복 승인 없이 진행됩니다. | overlay | P2-T08 | OV-10 |
| D-172 | `skills/design-small/SKILL.md:59` | 서브에이전트 호출 | **서브에이전트: domain-researcher** | **서브에이전트: domain-researcher** | transform | P2-T08 | 형식 B |
| D-173 | `skills/design-small/SKILL.md:60` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T08 | 형식 B |
| D-174 | `skills/design-small/SKILL.md:93` | 팀 기능 | TeamCreate | > [ê²½ê³ ] **TeamCreate 전 안전 점검**: | overlay | P2-T08 | OV-11 |
| D-175 | `skills/design-small/SKILL.md:94` | 팀 기능 | TeamCreate | > 기존 팀("design-big-team" 등)이 남아있으면 TeamCreate가 실패한다. | overlay | P2-T08 | OV-11 |
| D-176 | `skills/design-small/SKILL.md:96` | 팀 기능 | TeamDelete | > 1. 'TeamDelete("{기존 팀 이름}")'을 먼저 실행한다 | overlay | P2-T08 | OV-11 |
| D-177 | `skills/design-small/SKILL.md:97` | 팀 기능 | TeamCreate, TeamDelete | > 2. TeamDelete 성공 후 아래 TeamCreate를 진행한다 | overlay | P2-T08 | OV-11 |
| D-178 | `skills/design-small/SKILL.md:99` | 팀 기능 | TeamCreate | ### Phase 2 시작: 사전 로드 (TeamCreate 전) | overlay | P2-T08 | OV-12 |
| D-179 | `skills/design-small/SKILL.md:101` | 팀 기능 | TeamCreate | 리더는 TeamCreate 전에 팀원에게 전달할 컨텍스트를 사전 로드한다. | overlay | P2-T08 | OV-12 |
| D-180 | `skills/design-small/SKILL.md:104` | 도구 이름 | Read | - R7_CONTENT = Read("_workspace/00_research/R7_전문지식_{N}~{M}화... | overlay | P2-T08 | OV-12 |
| D-181 | `skills/design-small/SKILL.md:105` | 도구 이름 | Read | - R8_CONTENT = Read("_workspace/00_research/R8_사건상세_{N}~{M}화... | overlay | P2-T08 | OV-12 |
| D-182 | `skills/design-small/SKILL.md:112` | 팀 기능 | TeamCreate | 리더는 TeamCreate 전에 '_workspace/00_research/' 내 리서치 결과 파일 존재 여... | overlay | P2-T08 | OV-12 |
| D-183 | `skills/design-small/SKILL.md:112` | 도구 이름 | Glob | 리더는 TeamCreate 전에 '_workspace/00_research/' 내 리서치 결과 파일 존재 여... | overlay | P2-T08 | OV-12 |
| D-184 | `skills/design-small/SKILL.md:115` | 팀 기능 | TeamCreate | TeamCreate( | overlay | P2-T08 | OV-12 |
| D-185 | `skills/design-small/SKILL.md:120` | 에이전트 타입 | agent_type, general-purpose | agent_type: "general-purpose", | overlay | P2-T08 | OV-12 |
| D-186 | `skills/design-small/SKILL.md:122` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/agents/character-architect.md를 읽고 역할을 ... | overlay | P2-T08 | OV-12 |
| D-187 | `skills/design-small/SKILL.md:123` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/character/SKILL.md를 읽고 모드 B(작은 ... | overlay | P2-T08 | OV-12 |
| D-188 | `skills/design-small/SKILL.md:124` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-fra... | overlay | P2-T08 | OV-12 |
| D-189 | `skills/design-small/SKILL.md:126` | 도구 이름 | Read | * 큰 설계 요약 (Read 불필요 — 리더가 사전 로드): | overlay | P2-T08 | OV-12 |
| D-190 | `skills/design-small/SKILL.md:134` | 도구 이름 | Read | * 자동 리서치 결과 (Read 불필요 — 리더가 사전 로드): | overlay | P2-T08 | OV-12 |
| D-191 | `skills/design-small/SKILL.md:140` | 도구 이름 | Read | (요약이 불충분하면 큰 설계 문서 원본을 Read할 수 있으나, 권한 승인이 필요할 수 있음) | overlay | P2-T08 | OV-12 |
| D-192 | `skills/design-small/SKILL.md:152` | 팀 기능 | SendMessage | 완료 후 리더에게 SendMessage로 완료를 보고하세요: | overlay | P2-T08 | OV-12 |
| D-193 | `skills/design-small/SKILL.md:154` | 팀 기능 | SendMessage | (리더가 plot-hook-engineer에게 핸드오프합니다. PHE에게 직접 SendMessage하지 마세... | overlay | P2-T08 | OV-12 |
| D-194 | `skills/design-small/SKILL.md:158` | 에이전트 타입 | agent_type, general-purpose | agent_type: "general-purpose", | overlay | P2-T08 | OV-12 |
| D-195 | `skills/design-small/SKILL.md:160` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/agents/plot-hook-engineer.md를 읽고 역할을 숙... | overlay | P2-T08 | OV-12 |
| D-196 | `skills/design-small/SKILL.md:161` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/plot-hook/SKILL.md를 읽고 모드 B(작은 ... | overlay | P2-T08 | OV-12 |
| D-197 | `skills/design-small/SKILL.md:162` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-fra... | overlay | P2-T08 | OV-12 |
| D-198 | `skills/design-small/SKILL.md:164` | 도구 이름 | Read | * 큰 설계 요약 (Read 불필요 — 리더가 사전 로드): | overlay | P2-T08 | OV-12 |
| D-199 | `skills/design-small/SKILL.md:172` | 팀 기능 | SendMessage | 리더로부터 SendMessage를 수신하는 즉시 작업을 시작하세요. 별도 확인이나 대기 없이 즉시 시작합니다... | overlay | P2-T08 | OV-12 |
| D-200 | `skills/design-small/SKILL.md:173` | 도구 이름 | Read | _workspace/04_character-architect_detail.md를 Read하여 세부 캐릭터 시... | overlay | P2-T08 | OV-12 |
| D-201 | `skills/design-small/SKILL.md:176` | 도구 이름 | Read | * 자동 리서치 결과 (Read 불필요 — 리더가 사전 로드): | overlay | P2-T08 | OV-12 |
| D-202 | `skills/design-small/SKILL.md:182` | 도구 이름 | Read | (요약이 불충분하면 큰 설계 문서 원본을 Read할 수 있으나, 권한 승인이 필요할 수 있음) | overlay | P2-T08 | OV-12 |
| D-203 | `skills/design-small/SKILL.md:198` | 팀 기능 | TaskCreate | TaskCreate(tasks: [ | overlay | P2-T08 | OV-12 |
| D-204 | `skills/design-small/SKILL.md:210` | 도구 이름 | Bash | - '_workspace/04_character-architect_detail.md' 존재 여부를 Bash로... | overlay | P2-T08 | OV-13 |
| D-205 | `skills/design-small/SKILL.md:215` | 도구 이름 | Read | 1. 리더가 '_workspace/04_character-architect_detail.md'를 Read | overlay | P2-T08 | OV-13 |
| D-206 | `skills/design-small/SKILL.md:220` | 팀 기능 | SendMessage | 3. 리더가 plot-hook-engineer에게 직접 SendMessage: | overlay | P2-T08 | OV-13 |
| D-207 | `skills/design-small/SKILL.md:228` | 도구 이름 | Bash | - '_workspace/05_plot-hook-engineer_detail.md' 존재 여부를 Bash로 ... | overlay | P2-T08 | OV-13 |
| D-208 | `skills/design-small/SKILL.md:229` | 팀 기능 | SendMessage | - 2회 확인 후에도 미생성이면 리더가 재차 SendMessage로 작업 시작 요청 | overlay | P2-T08 | OV-13 |
| D-209 | `skills/design-small/SKILL.md:246` | 도구 이름 | Read | 1. 각 팀원의 산출물을 Read로 수집 | overlay | P2-T08 | OV-14 |
| D-210 | `skills/design-small/SKILL.md:268` | 도구 이름 | Read | novel-config.md를 Read한 후, 아래 필드를 자동으로 추가/갱신한다: | overlay | P2-T08 | OV-14 |
| D-211 | `skills/design-small/SKILL.md:287` | 도구 이름 | Read | novel-config.md를 Read한 후 즉시 업데이트를 적용한다 (비대화형). | overlay | P2-T08 | OV-14 |
| D-212 | `skills/design-small/SKILL.md:291` | 팀 기능 | SendMessage | - SendMessage(to: "character-architect", message: "작업 완료. 종료... | overlay | P2-T08 | OV-14 |
| D-213 | `skills/design-small/SKILL.md:292` | 팀 기능 | SendMessage | - SendMessage(to: "plot-hook-engineer", message: "작업 완료. 종료하... | overlay | P2-T08 | OV-14 |
| D-214 | `skills/design-small/SKILL.md:295` | 팀 기능 | TeamDelete | 6. **TeamDelete("design-small-team")** — 팀 즉시 해산 | overlay | P2-T08 | OV-14 |
| D-215 | `skills/design-small/SKILL.md:296` | 팀 기능 | SendMessage | [ê²½ê³ ] 팀원 종료 SendMessage 후 즉시 실행. 사용자 응답 대기 없음. | overlay | P2-T08 | OV-14 |
| D-216 | `skills/design-small/SKILL.md:297` | 팀 기능 | TeamDelete | TeamDelete 실패 시: | overlay | P2-T08 | OV-14 |
| D-217 | `skills/design-small/SKILL.md:300` | 팀 기능 | TeamCreate | (다음 TeamCreate 시 Phase 2 안전 점검에서 기존 팀을 삭제) | overlay | P2-T08 | OV-14 |
| D-218 | `skills/design-small/SKILL.md:348` | 도구 이름 | Read | \| 팀원 간 통신 지연 \| 리더가 중간에서 파일을 Read하여 수동으로 정보 전달 \| | rule | P1-T06 | tool-names |
| D-219 | `skills/design-small/SKILL.md:349` | 도구 이름 | Read | \| 리서치 파일 Read 실패 \| 리더가 "(리서치 미완료)" 텍스트를 프롬프트에 임베드. 팀원은 큰 설... | rule | P1-T06 | tool-names |
| D-220 | `skills/design-small/SKILL.md:360` | 팀 기능 | TeamCreate | Phase 2: TeamCreate("design-small-team") — 리서치 결과 포함 | overlay | P2-T08 | OV-15 |
| D-221 | `skills/design/references/genre-dna-framework.md:269` | 도구 이름 | WebSearch | 1. 사용자가 지정한 장르 키워드를 기반으로 WebSearch 실행 | overlay | P2-T09 | OV-22 |
| D-222 | `skills/plot-hook/SKILL.md:11` | 깨진 상대참조 | references/genre-dna-framework.md | - 'references/genre-dna-framework.md'의 서사 공식 및 카타르시스 리듬 숙지 | rule | P1-T05 | cross-skill-ref |
| D-223 | `skills/polish/SKILL.md:3` | 명령 표기 | /lint, /polish | description: "웹소설 윤문 스킬. 6명의 전문 에이전트를 병렬/순차 조합으로 운용하여 에피소드를 ... | rule | P1-T08 | command-prefix |
| D-224 | `skills/polish/SKILL.md:19` | 서브에이전트 호출 | Agent 도구 | Phase 1 (병렬 진단 — Agent 도구로 4개 동시 호출) | transform | P2-T06 | 형식 A |
| D-225 | `skills/polish/SKILL.md:46` | 명령 표기 | /polish | /polish                      <- 기본 프로젝트의 다음 미완료 에피소드부터 | rule | P1-T08 | command-prefix |
| D-226 | `skills/polish/SKILL.md:47` | 명령 표기 | /polish | /polish EP051                <- EP051부터 시작 | rule | P1-T08 | command-prefix |
| D-227 | `skills/polish/SKILL.md:48` | 명령 표기 | /polish | /polish start                <- EP001부터 전체 시작 | rule | P1-T08 | command-prefix |
| D-228 | `skills/polish/SKILL.md:49` | 명령 표기 | /polish | /polish {프로젝트명}          <- 특정 프로젝트 지정 (예: /polish 36억평) | rule | P1-T08 | command-prefix |
| D-229 | `skills/polish/SKILL.md:50` | 명령 표기 | /polish | /polish {프로젝트명} EP051    <- 특정 프로젝트 + 특정 에피소드 | rule | P1-T08 | command-prefix |
| D-230 | `skills/polish/SKILL.md:72` | 명령 표기 | /polish, /rewrite | 완료 시 안내: "설정문서를 변경할 예정이라면 '/rewrite' 실행 후 '/polish'를 다시 실행하세... | rule | P1-T08 | command-prefix |
| D-231 | `skills/polish/SKILL.md:80` | 명령 표기 | /polish | - **중단 시 재개**: '/polish'를 다시 치면 마지막 미완료 에피소드부터 이어간다. | rule | P1-T08 | command-prefix |
| D-232 | `skills/polish/SKILL.md:112` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 템플릿: ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/project-... | rule | P1-T05 | ns-root |
| D-233 | `skills/polish/SKILL.md:219` | 서브에이전트 호출 | Agent 도구 | **Agent 도구를 사용하여 4개 에이전트를 한 번의 메시지에 동시 호출한다.** | transform | P2-T06 | 형식 A |
| D-234 | `skills/polish/SKILL.md:222` | 도구 이름 | Read | Phase 2의 revision-executor가 보고서 파일을 직접 Read하여 컨텍스트 전달 부담을 줄인... | rule | P1-T06 | tool-names |
| D-235 | `skills/polish/SKILL.md:232` | 서브에이전트 호출 | Agent 도구 | [동시 호출 — 하나의 응답에 4개 Agent 도구 호출] | transform | P2-T06 | 형식 A |
| D-236 | `skills/polish/SKILL.md:234` | 서브에이전트 호출 | Agent( | Agent("rule-checker"): | transform | P2-T06 | 형식 A |
| D-237 | `skills/polish/SKILL.md:246` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.md 축1... | rule | P1-T05 | ns-root |
| D-238 | `skills/polish/SKILL.md:251` | 서브에이전트 호출 | Agent( | Agent("story-analyst"): | transform | P2-T06 | 형식 A |
| D-239 | `skills/polish/SKILL.md:253` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.md 축6... | rule | P1-T05 | ns-root |
| D-240 | `skills/polish/SKILL.md:283` | 서브에이전트 호출 | Agent( | Agent("platform-optimizer"): | transform | P2-T06 | 형식 A |
| D-241 | `skills/polish/SKILL.md:299` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/12-axes.md 축8... | rule | P1-T05 | ns-root |
| D-242 | `skills/polish/SKILL.md:305` | 서브에이전트 호출 | Agent( | Agent("alive-enhancer"): | transform | P2-T06 | 형식 A |
| D-243 | `skills/polish/SKILL.md:335` | 서브에이전트 호출 | Agent( | Agent("revision-executor"): | transform | P2-T06 | 형식 A |
| D-244 | `skills/polish/SKILL.md:351` | 도구 이름 | Read | 위 4개 파일을 Read한 후, 아래 보고서도 참조하라: | rule | P1-T06 | tool-names |
| D-245 | `skills/polish/SKILL.md:385` | 서브에이전트 호출 | Agent( | Agent("revision-reviewer"): | transform | P2-T06 | 형식 A |
| D-246 | `skills/polish/references/12-axes.md:33` | CLAUDE.md | CLAUDE.md | 캐릭터 보이스표와 1:1 대조한다. CLAUDE.md의 보이스표가 정본. | rule | P1-T07 | writing-rules |
| D-247 | `skills/polish/references/12-axes.md:55` | CLAUDE.md | CLAUDE.md | - [ ] 화자가 청자를 부르는 호칭이 CLAUDE.md 호칭표와 일치하는가? | rule | P1-T07 | writing-rules |
| D-248 | `skills/polish/references/design-document-map.md:57` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 2. '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/project-c... | rule | P1-T05 | ns-root |
| D-249 | `skills/polish/references/design-document-map.md:58` | 명령 표기 | /polish | 3. '/polish {프로젝트명}' 으로 실행 | rule | P1-T08 | command-prefix |
| D-250 | `skills/polish/references/project-config-template.md:36` | CLAUDE.md | CLAUDE.md | \| writing_rules \| CLAUDE.md \| 집필 규칙 바이블 (rewrite 전용, 기본값:... | rule | P1-T07 | writing-rules |
| D-251 | `skills/propose/SKILL.md:73` | 서브에이전트 호출 | **서브에이전트: domain-researcher** | **서브에이전트: domain-researcher** | transform | P2-T06 | 형식 B |
| D-252 | `skills/propose/SKILL.md:74` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-253 | `skills/propose/SKILL.md:88` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | - '${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-... | rule | P1-T05 | ns-root |
| D-254 | `skills/propose/SKILL.md:109` | 서브에이전트 호출 | **서브에이전트: proposal-generator** | **서브에이전트: proposal-generator** | transform | P2-T06 | 형식 B |
| D-255 | `skills/propose/SKILL.md:110` | 에이전트 타입 | general-purpose, subagent_type | - subagent_type: 'general-purpose' | transform | P2-T06 | 형식 B |
| D-256 | `skills/propose/SKILL.md:114` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | '${CLAUDE_PLUGIN_ROOT}/agents/proposal-generator.md'를 읽고 역할과... | rule | P1-T05 | ns-root |
| D-257 | `skills/propose/SKILL.md:126` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | '${CLAUDE_PLUGIN_ROOT}/agents/proposal-generator.md'에 정의된 출력... | rule | P1-T05 | ns-root |
| D-258 | `skills/rewrite/SKILL.md:3` | 명령 표기 | /revise, /rewrite | description: "에피소드 재작성(rewrite) 스킬. 설정문서(캐릭터시트, 플롯가이드, 부트스트랩... | rule | P1-T08 | command-prefix |
| D-259 | `skills/rewrite/SKILL.md:36` | CLAUDE.md | CLAUDE.md | \| episode-rewriter \| 2개 보고서를 통합하여 에피소드를 재작성. CLAUDE.md 집필 ... | rule | P1-T07 | writing-rules |
| D-260 | `skills/rewrite/SKILL.md:37` | CLAUDE.md | CLAUDE.md | \| quality-verifier \| 재작성 결과를 설정문서·CLAUDE.md 규칙과 대조 검증 (REW... | rule | P1-T07 | writing-rules |
| D-261 | `skills/rewrite/SKILL.md:44` | 명령 표기 | /rewrite | /rewrite                    <- 기본 프로젝트의 다음 미완료 에피소드부터 | rule | P1-T08 | command-prefix |
| D-262 | `skills/rewrite/SKILL.md:45` | 명령 표기 | /rewrite | /rewrite EP042              <- EP042부터 시작 | rule | P1-T08 | command-prefix |
| D-263 | `skills/rewrite/SKILL.md:46` | 명령 표기 | /rewrite | /rewrite start              <- EP001부터 전체 시작 | rule | P1-T08 | command-prefix |
| D-264 | `skills/rewrite/SKILL.md:47` | 명령 표기 | /rewrite | /rewrite EP027-EP076        <- 특정 범위 | rule | P1-T08 | command-prefix |
| D-265 | `skills/rewrite/SKILL.md:48` | 명령 표기 | /rewrite | /rewrite {프로젝트명}        <- 특정 프로젝트 지정 (예: /rewrite 36억평) | rule | P1-T08 | command-prefix |
| D-266 | `skills/rewrite/SKILL.md:49` | 명령 표기 | /rewrite | /rewrite {프로젝트명} EP042  <- 특정 프로젝트 + 특정 에피소드 | rule | P1-T08 | command-prefix |
| D-267 | `skills/rewrite/SKILL.md:79` | 명령 표기 | /polish | rewrite 완료. '/polish'를 실행하면 rewrite된 에피소드의 문장 품질을 교정합니다. | rule | P1-T08 | command-prefix |
| D-268 | `skills/rewrite/SKILL.md:90` | 명령 표기 | /rewrite | - **중단 시 재개**: '/rewrite'를 다시 치면 마지막 미완료 에피소드부터 이어간다. | rule | P1-T08 | command-prefix |
| D-269 | `skills/rewrite/SKILL.md:96` | 명령 표기 | /rewrite | '/rewrite'를 실행하면 Step 0 이후에 **설정문서 변경 분석**을 자동 수행한다. | rule | P1-T08 | command-prefix |
| D-270 | `skills/rewrite/SKILL.md:158` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | - novel-config.md가 없으면: ${CLAUDE_PLUGIN_ROOT}/skills/polish/... | rule | P1-T05 | ns-root |
| D-271 | `skills/rewrite/SKILL.md:177` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 템플릿: ${CLAUDE_PLUGIN_ROOT}/skills/polish/references/project-... | rule | P1-T05 | ns-root |
| D-272 | `skills/rewrite/SKILL.md:196` | CLAUDE.md | CLAUDE.md | - {WRITING_RULES} — 집필 규칙 바이블 (novel-config.md의 writing_rule... | rule | P1-T07 | writing-rules |
| D-273 | `skills/rewrite/SKILL.md:227` | CLAUDE.md | CLAUDE.md | {WRITING_RULES} = novel-config.md의 writing_rules 경로 (기본값: CL... | rule | P1-T07 | writing-rules |
| D-274 | `skills/rewrite/SKILL.md:242` | 서브에이전트 호출 | Agent 도구 | **Agent 도구를 사용하여 2개 에이전트를 한 번의 메시지에 동시 호출한다.** | transform | P2-T06 | 형식 A |
| D-275 | `skills/rewrite/SKILL.md:245` | 서브에이전트 호출 | Agent 도구 | [동시 호출 — 하나의 응답에 2개 Agent 도구 호출] | transform | P2-T06 | 형식 A |
| D-276 | `skills/rewrite/SKILL.md:247` | 서브에이전트 호출 | Agent( | Agent("revision-analyst"): | transform | P2-T06 | 형식 A |
| D-277 | `skills/rewrite/SKILL.md:274` | 서브에이전트 호출 | Agent( | Agent("character-sculptor"): | transform | P2-T06 | 형식 A |
| D-278 | `skills/rewrite/SKILL.md:313` | 서브에이전트 호출 | Agent( | Agent("episode-rewriter"): | transform | P2-T06 | 형식 A |
| D-279 | `skills/rewrite/SKILL.md:364` | 서브에이전트 호출 | Agent( | Agent("quality-verifier"): | transform | P2-T06 | 형식 A |
| D-280 | `skills/rewrite/SKILL.md:512` | 명령 표기 | /polish | /polish {프로젝트명} EP{시작} | rule | P1-T08 | command-prefix |
| D-281 | `skills/rewrite/SKILL.md:530` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 상세 가이드: '${CLAUDE_PLUGIN_ROOT}/skills/rewrite/references/cha... | rule | P1-T05 | ns-root |
| D-282 | `skills/rewrite/references/design-document-map.md:6` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 공통 매핑 가이드: '${CLAUDE_PLUGIN_ROOT}/skills/polish/references/d... | rule | P1-T05 | ns-root |
| D-283 | `skills/rewrite/references/design-document-map.md:7` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 프로젝트 설정 작성법: '${CLAUDE_PLUGIN_ROOT}/skills/polish/references... | rule | P1-T05 | ns-root |
| D-284 | `skills/rewrite/references/design-document-map.md:20` | CLAUDE.md | CLAUDE.md | \| writing_rules \| CLAUDE.md \| 집필 규칙 바이블 — 문체, 시점, 에피소드 구성... | rule | P1-T07 | writing-rules |
| D-285 | `skills/rewrite/references/design-document-map.md:22` | CLAUDE.md | CLAUDE.md | novel-config.md에 이 키가 없으면 프로젝트 루트의 'CLAUDE.md'를 기본값으로 사용한다. | rule | P1-T07 | writing-rules |
| D-286 | `skills/rewrite/references/rewrite-quality-criteria.md:117` | 경로 변수 | ${CLAUDE_PLUGIN_ROOT} | 상세 DNA 정의는 대화 DNA 문서(novel-config.md의 character_dialogue_dna... | rule | P1-T05 | ns-root |
