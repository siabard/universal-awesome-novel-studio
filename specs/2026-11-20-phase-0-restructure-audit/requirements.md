# Phase 0 Requirements — 저장소 재구성, 감사, 기준선

> 대상 로드맵: [roadmap.md P0](../roadmap.md#p0-저장소-재구성-감사-기준선) (P0-T01 ~ P0-T06)
> 작업 브랜치: `feature/phase-0-restructure-audit` (기준: `master` @ `4cdc824`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **착수 승인 대기**. 사용자 결정(5장)은 반영했다. 사용자가 착수를 지시하기 전에는 사전 작업 외의 작업을 하지 않는다.

## 1. 목적

이후 모든 Phase의 토대를 만든다.

1. 원본을 서브모듈로 분리해 "원본 불변 + 변환" 구조(ADR-0010)의 물리적 기반을 갖춘다.
2. 변환해야 할 Claude 종속 지점을 빠짐없이 목록화하고, 각 항목에 처리 계층(rule / transform / overlay)을 배정한다.
3. 호스트 능력 매트릭스의 미확인 항목을 실측으로 확정한다.
4. 결과 동등성(G2, G4)을 판단할 Claude Code 회귀 기준선을 확보한다.

P0에서는 **코드(`tools/`, `port/`)를 작성하지 않는다**. 산출물은 서브모듈, 감사 문서, ADR, 기준선 스냅샷뿐이다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| 사전 작업 (완료) | 루트의 원본 스냅샷 잔여물 삭제 | 삭제 변경분 (아직 커밋하지 않음) |
| P0-T01 | 원본 서브모듈 도입, 저장소 골격 정리 | `.gitmodules`, `upstream/awesome-novel-studio/`, `NOTICE`, `.gitignore`, 임시 `README.md`, `specs/audit/snapshot-vs-upstream.md` |
| P0-T02 | 호스트 능력 실측 | `specs/audit/host-capabilities.md`, tech_stack.md 5장 갱신 |
| P0-T03 | Pi 서브에이전트 경로 평가 | `specs/audit/pi-subagent-options.md`, `specs/decisions/0012-*.md` |
| P0-T04 | Claude 종속성 전수 목록 | `specs/audit/claude-dependencies.md` |
| P0-T05 | 소규모(5화) 적합성 분석 | `specs/audit/mini-scale-analysis.md` |
| P0-T06 | Claude Code 회귀 기준선 | `examples/mini-novel/_baseline/claude-code/` |

### 2.2 범위 밖
- `tools/`, `port/`, `core/`, `protocol/`, `hosts/` 생성 (P1 이후)
- 정식 README, `index.html` 작성 (P5). P0에서는 임시 README만 둔다
- 서브모듈 내부 수정 (ADR-0010에 따라 영구 금지)
- 원본 방법론 변경

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소
- `master`(`4cdc824`)에는 원본 스냅샷 커밋(`c1ea295`)과 헌장 커밋이 있다. 원본 이력과는 이어져 있지 않다.
- 이 브랜치에서 사전 작업으로 루트의 원본 파일을 삭제했다. 아직 커밋하지 않았다.
  - 삭제: `agents/`(18), `skills/`(10 + references 10), `.claude-plugin/`, `.claude/settings.json`, `README.md`, `README_KO.md`, `index.html`, `.nojekyll`
  - 유지: `LICENSE`(Apache-2.0, 로드맵 P0-T01 결정), `.gitignore`(원본에서 왔지만 저장소에 필요하므로 P0-T01에서 이 프로젝트용으로 다시 쓴다), `specs/`
- 원본 스냅샷은 `c1ea295`에 남아 있어 대조와 복원에 쓸 수 있다.
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 원본 저장소 (2026-11-20 조회)
- URL: `https://github.com/MJbae/awesome-novel-studio`
- 기본 브랜치: `main` (`master` 아님)
- HEAD: `bb720652a3ef0aadebe731309a4bc8d21a686aa4`
- 스냅샷(`c1ea295`)은 `plugin.json` 기준 v1.1.0이다. 원본의 어느 커밋과 같은 트리인지는 아직 확인하지 않았다(P0-T01).
- `.claude/settings.json`, `.gitignore`가 원본에 들어 있다. 사전 작업에서 `.claude/settings.json`을 원본 잔여물로 보고 삭제한 근거다.

### 3.3 호스트 환경 (개발 머신)
- Node v26.13.0, Pi 1.5.2 (`~/.pi/agent`) 설치되어 있다.
- Pi 1.5.2 문서로 확인한 사항: Agent Skills 규격 구현(`.pi/skills/`, `.agents/skills/`), `.pi/prompts/*.md` 슬래시 커맨드, MCP 내장(`.pi/mcp.json`), 서브에이전트·웹 검색은 기본 제공하지 않음(`subagent` 예제 확장 있음), 프로젝트 리소스는 project trust 승인 필요
- 사용자 확인: Claude Code, Oh My Pi, Antigravity, OpenCode가 설치되어 있다 (Q3). 버전은 P0-T02에서 기록한다.

### 3.4 원본에서 이미 파악한 Claude 종속 지점 (초기 조사)
| 유형 | 대략적 규모 | 주요 위치 |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | 약 40곳 | design-big, design-small, propose, polish, rewrite, create |
| `Agent(...)` 호출 | 다수 | polish, create, rewrite |
| `subagent_type` | 8 | propose, design-big, design-small |
| `TeamCreate`/`SendMessage`/`TaskCreate`/`TaskGet`/`TeamDelete` | 약 40 | design-big, design-small |
| `run_in_background` | 3 | create 등 |
| 도구 이름(Read/Grep/Glob/WebSearch/WebFetch/Bash/Edit/Write) | 약 100 | 전역 |
| `CLAUDE.md` | 20 | rewrite, polish references, design-big |
| 깨진 상대참조 | 3 이상 | bootstrap, character, plot-hook -> `references/genre-dna-framework.md` |

P0-T04는 이 표를 파일:줄 단위의 전수 목록으로 확정한다.

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)
| 결정 | 근거 |
|---|---|
| 서브모듈 경로 `upstream/awesome-novel-studio/`, 읽기 전용 | ADR-0010 |
| `LICENSE` 유지, `NOTICE` 추가 | roadmap P0-T01, ADR-0010 |
| 기준선은 원본을 Claude Code 로컬 플러그인(`--plugin-dir`)으로 불러와 생성 | roadmap P0-T06 |
| Pi L1/L2는 선택 사항. 확장이 없어도 L0로 완주 | tech_stack 5장 |
| 검증은 로컬 전용 | ADR-0008 |
| 감사 문서는 `specs/audit/`에 둔다 | roadmap P0 |

### 4.2 이번 Phase에서 정한 사항 (리뷰 대상)
| ID | 결정 | 이유 |
|---|---|---|
| D1 | 사전 작업에서 `.claude/settings.json`을 삭제했다 | 원본 저장소에 같은 파일이 있음을 확인했다(3.2) |
| D2 | `.gitignore`는 삭제하지 않고 P0-T01에서 다시 쓴다 | 저장소 운영에 필요하다. 원본 항목(`_workspace/`, `.omx/`, `claudedocs/` 등)은 이 프로젝트에 맞게 정리한다 |
| D3 | `.gitmodules`에 `branch = main`을 지정한다 | 원본 기본 브랜치가 `main`이다 |
| D4 | P0 작업용 임시 디렉토리(기준선 생성용 소설 디렉토리, Pi 확장 실험)는 저장소 밖 `~/novels/ns-sandbox/` 아래에 둔다. 결과만 저장소로 복사한다 | 저장소를 생성물로 오염시키지 않는다. 호스트가 저장소의 `AGENTS.md`나 `.pi/`를 잘못 읽는 일을 막는다 |
| D5 | 감사 문서(`claude-dependencies.md`)는 표 형식을 쓴다. 열은 `ID / 파일:줄 / 토큰 유형 / 원문 발췌 / 처리 계층 / 담당 작업` | P1-T04의 "남은 토큰 수가 목록과 맞는다" 검증에 그대로 쓴다 |
| D6 | P0-T03 결론은 ADR-0012로 남긴다. 채택하든 기각하든 ADR을 쓴다 | 헌장 규칙(근거는 ADR로 분리) |
| D7 | 로드맵 상단의 "작업 브랜치" 표기를 Phase별 브랜치 운영(`feature/phase-N-*`)에 맞게 고친다 | 실제 운영 방식과 문서를 일치시킨다 |

## 5. 사용자 결정 사항 (2026-11-20 답변 반영)

미결 사항 Q1~Q8은 모두 답을 받았다. 아래 결정이 plan.md와 validation.md에 반영되어 있다.

| ID | 질문 | 결정 | 반영 위치 |
|---|---|---|---|
| Q1 | 서브모듈 고정 커밋 | 스냅샷 `c1ea295`과 트리가 같은 원본 커밋에 고정한다. 같은 커밋이 없으면 가장 가까운 커밋에 고정하고 차이를 `snapshot-vs-upstream.md`에 기록한다. 최신 `main`(`bb72065` 이후)으로 올리는 작업은 P4-T08 실제 원본 업데이트 리허설로 미룬다 | plan 1.1, validation V1.2·V1.4 |
| Q2 | 사전 작업 삭제분 커밋 시점 | P0-T01 서브모듈 도입과 한 커밋으로 묶는다 | plan 1.7 |
| Q3 | 호스트 실측 주체 | Claude Code, Oh My Pi, Antigravity, OpenCode가 모두 설치되어 있다. CLI 호스트(Claude Code, Pi, Oh My Pi, OpenCode)는 에이전트가 직접 실측한다. Antigravity(IDE)는 에이전트가 체크리스트를 주고 사용자가 실행해 결과를 알려 준다. OpenCode는 Tier 3이므로 참고용으로만 실측하고 Exit Criteria에는 포함하지 않는다 | plan 2.4~2.7, validation V2 |
| Q4 | 회귀 기준선 실행 주체 | 사용자가 Claude Code를 대화형으로 실행한다. 에이전트는 절차서(RUNBOOK)와 기록 양식을 준비한다. 기준선 진행 시점에 단계별 실행 방법(환경 변수, 실행 명령, 각 단계 입력, 기획안 선택 기준, 산출물 수집 방법, 문제 발생 시 대처)을 사용자에게 자세히 설명한다 | plan 7.1~7.2 |
| Q5 | 골든 시나리오 입력 | 장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다". 이 입력은 P4-T02 골든 프로젝트와 P5-T01 튜토리얼에도 그대로 쓴다 | plan 5.4·7.1, validation V5.3 |
| Q6 | 기준선 모델 | Claude Opus 5.5 (`claude-opus-5-5`), effort(thinking) medium | plan 7.1, validation V6.5 |
| Q7 | Pi 확장 실험 위치 | `~/novels/ns-sandbox/pi-subagent/` 아래 프로젝트 로컬 `.pi/extensions/`. 사용자 전역 `~/.pi/agent/`는 바꾸지 않는다 | plan 4.1, validation V3.4 |
| Q8 | P0-T06 포함 여부 | 이 브랜치에 포함한다. T06 전에 T01~T05 결과를 먼저 커밋하고 사용자 리뷰를 받는다 | plan 6 |

### 5.1 중간 리뷰 결정 (2026-11-20, plan 그룹 6)

| ID | 질문 | 결정 | 반영 위치 |
|---|---|---|---|
| Q9 | 골든 경로에 작은 설계를 넣을까? (mini-scale S-1) | 넣는다. `propose` -> `design-big` -> `design-small EP001-EP025` -> `create EP001-EP005` -> `polish` | mini-scale-analysis 6장, plan 7.1, validation V6.3 |
| Q10 | 대화형 Claude Code에도 `TeamCreate`가 없으면? (host-capabilities H-05) | 그대로 실행하고, Claude가 대체 수단으로 진행한 방식과 결과를 `RUN_LOG.md`에 기록한다. 원본의 현재 실사용 결과를 기준선으로 삼는다 | plan 7.1~7.2, validation V6.5 |
| Q11 | 헌장·로드맵 반영 제안 (F-01, F-02, F-03/H-04, F-04, F-07, F-10, H-01) | 모두 반영한다. 블록 앵커(F-05), 공통 스킬 위치(H-03), 웹 조회 부재(H-06)도 해당 작업의 DoD에 넣었다 | roadmap P1-T02, P1-T04, P1-T06, P2-T02, P2-T04, P2-T07, P2-T09, P3-T04, P3-T07, tech_stack 4.4, 4.7 |
| Q12 | Antigravity IDE 실측 | 사용자가 체크리스트를 수행했다. 설정 메뉴(MCP, Rules/Workflows)는 찾지 못해 에이전트가 CLI로 보완 확인했다 | host-capabilities 2.1 |

## 6. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 스냅샷과 같은 트리의 원본 커밋이 없음 | 기준선 버전이 모호해진다 | 가장 가까운 커밋에 고정하고 차이를 `snapshot-vs-upstream.md`에 기록한다 (Q1 결정) |
| Claude Code 2.1.322에 `TeamCreate`가 없음 (print 모드 실측, H-05) | 원본 design-big·design-small이 팀 없이 진행되어 원본 의도와 다른 실행 경로가 된다 | Q10 결정: 그대로 실행하고 대체 경로를 기록한다. 실행이 완전히 막히면 내용을 기록하고 사용자와 협의한다 |
| Antigravity 실측이 사용자 일정에 묶임 | P0-T02 완료가 늦어질 수 있다 | 다른 호스트 실측과 그룹 3~5를 먼저 진행한다. 실측이 불가능해지면 해당 열을 "미검증(사유)"로 표기하고 사용자 승인을 받는다 |
| 원본 프롬프트가 5화 규모에서 동작하지 않음 | 골든 프로젝트와 튜토리얼 설계 변경 | P0-T05에서 먼저 분석하고 T06 입력 설계에 반영한다 |
| 네트워크 의존 | 서브모듈 추가와 새 clone 검증에 GitHub 접근 필요 | 2026-11-20 접근 가능 확인. 실패 시 작업 보류 |
