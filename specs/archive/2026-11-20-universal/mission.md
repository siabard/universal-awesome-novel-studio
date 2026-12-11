# Mission — Awesome Novel Studio: Universal Agent Edition

> 문서 성격: 헌장(Charter). 이 문서의 규범 표현은 RFC 2119(MUST / MUST NOT / SHOULD / SHOULD NOT / MAY)를 따른다.
> 결정의 상세 근거는 `specs/decisions/`의 ADR(Architecture Decision Record)로 분리하고 링크한다.
> 관련 문서: [tech_stack.md](tech_stack.md) · [roadmap.md](roadmap.md) · [decisions/](decisions/README.md)

## 1. 배경 (Background)

[MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio)(v1.1.0, Apache-2.0)는 18개 전문 에이전트(Specialist Agents)와 10개 워크플로우 스킬(Skills)로 웹소설의 **기획 -> 설계 -> 집필 -> 윤문 -> 재작성** 전 과정을 체계화한 AI 웹소설 창작 하네스(Harness)다. 원본은 장편 연재에서 발생하는 세 가지 벽(The Three Walls of Long-Form AI Fiction)을 해결한다.

| 벽 | 원본의 해법 |
|---|---|
| 인물의 입체성 붕괴 | 캐릭터시트 + 보이스 테이블, `VOICE`·`TITLE`·`ALIVE` 축 검증 |
| 스토리 개연성 파괴 | 플롯훅가이드 + `continuity-bridge`(직전 2화 연속성 수집) |
| 숫자·설정의 불일치 | `novel-config.md`의 `guard_rails` + `LOGIC` 축 교차검증 |

그러나 원본은 **Claude Code 전용 규격**에 묶여 있다.

- `${CLAUDE_PLUGIN_ROOT}` 경로 변수 (약 40곳)
- 서브에이전트 호출 문법: `Agent(...)`, `subagent_type`, `run_in_background`
- 에이전트 팀 기능: `TeamCreate` / `SendMessage` / `TaskCreate` / `TaskGet` / `TeamDelete` (design-big, design-small의 핵심)
- 도구 이름: `Read`, `Grep`, `Glob`, `WebSearch`, `WebFetch`
- 집필 규칙 파일 기본값 `CLAUDE.md`, 배포 경로 `.claude-plugin/`

그래서 Pi(pi-coding-agent) 같은 다른 에이전트 환경(Host)에서는 하네스가 동작하지 않는다.

## 2. 미션 (Mission Statement)

> **원본 하네스의 창작 방법론을 그대로 보존하면서, 어떤 에이전트 호스트에서도 같은 결과물을 만들어 내는 호스트 중립(Agent-Agnostic) 구조로 재편한다.**

이 프로젝트는 원본을 직접 고치는 포크가 아니라 **변환기(Porting Harness)**다. 원본 저장소는 git 서브모듈(`upstream/awesome-novel-studio/`)로 분리해 읽기 전용으로 둔다. 원본이 업데이트되면 정해진 변환 과정(`port`)을 다시 실행해 호스트 중립 정본을 만든다.

사용자는 소설 디렉토리에 변환된 하네스를 설치하고, 원하는 에이전트(1차 목표: Pi)를 그 디렉토리에서 실행해 원본과 같은 워크플로우로 소설을 쓴다.

## 3. 목표 (Goals)

| ID | 목표 | 성공 기준 |
|---|---|---|
| G1 | 호스트 중립 정본(Canonical Source) | 변환 결과 `core/`와 `protocol/`에 Claude Code 전용 토큰이 0개다 (`ns check` 통과). |
| G2 | 결과 동등성(Result Equivalence) | 모든 Tier 1 호스트에서 5화 골든 프로젝트가 같은 산출물 구조와 같은 판정 게이트를 통과한다 (`ns verify-project` 통과). |
| G3 | 우아한 기능 저하(Graceful Degradation) | 서브에이전트·병렬 실행·웹 검색이 없는 호스트에서도 파이프라인이 끝까지 완주한다. 저하가 일어나면 사용자에게 알린다. |
| G4 | Claude Code 회귀 방지 | Claude Code에서 원본과 동등한 결과를 낸다. Tier 1 회귀 기준선이다. |
| G5 | 원본 추종성(Upstream Fidelity) | 원본 업데이트를 "서브모듈 갱신 -> `port` 재실행 -> 실패 지점 처리" 순서로 반영할 수 있다. 변환이 원본 변경을 놓치면 `port`가 실패로 알린다. |
| G6 | 입문 용이성 | 처음 쓰는 사용자가 튜토리얼만 따라 5화 미니 소설을 완성할 수 있다. |

## 4. 지원 호스트 (Target Hosts)

| 등급 | 호스트 | 지위 |
|---|---|---|
| Tier 1 | Claude Code | 회귀 기준선. MUST 지원·검증 |
| Tier 1 | Pi (pi-coding-agent) | 실사용 1차 대상. MUST 지원·검증 |
| Tier 2 | Oh My Pi | SHOULD 지원·검증 |
| Tier 2 | Antigravity | SHOULD 지원·검증 |
| Tier 3 | Generic (AGENTS.md + Agent Skills 호환 호스트: OpenCode, Codex CLI, Cursor 등) | MAY. 범용 어댑터만 제공하고 검증은 보장하지 않는다 |

## 5. 원칙 (Principles)

1. **방법론 보존** — 에이전트 역할, 16축 윤문, 판정 게이트(PASS/REWRITE/REVISE), 산출물 구조는 원본과 같아야 한다(MUST). 호스트 중립화를 이유로 창작 품질 기준을 낮추면 안 된다(MUST NOT).
2. **원본 불변(Upstream Immutability)** — 서브모듈 안의 원본은 고치면 안 된다(MUST NOT). 모든 변경은 변환 정의(`port/`의 규칙, 구조 변환, 오버레이)로 표현한다(MUST). 원본 프롬프트 문구는 호스트 종속 표현 외에는 바꾸지 않는다(SHOULD). 근거: [ADR-0010](decisions/0010-upstream-submodule-port-pipeline.md)
3. **결과 동등, 실행 다양** — 동등성은 산출물과 판정을 기준으로 정의한다. 실행 방식(병렬/순차/단일 에이전트)은 호스트 능력에 따라 달라도 된다(MAY). 근거: [ADR-0003](decisions/0003-capability-levels-blackboard.md), [ADR-0008](decisions/0008-local-only-validation.md)
4. **투명한 저하** — 기능이 낮춰지면(병렬 -> 순차, 웹 검색 -> 수동 리서치 등) 실행 시점에 사용자에게 알려야 한다(MUST).
5. **최소 런타임 의존** — 하네스 실행에 Node.js 외의 런타임 패키지를 요구하면 안 된다(MUST NOT). 근거: [ADR-0004](decisions/0004-build-time-rendering-typescript.md)
6. **로컬 전용** — 소설 작성과 검증은 사용자 로컬에서만 수행한다(MUST). 원격 CI나 원고의 외부 업로드를 전제하면 안 된다(MUST NOT).
7. **일관된 진입점** — 원본 명령에 `ns-` 접두사를 붙인 슬래시 커맨드(`/ns-propose`, `/ns-create`, `/ns-polish` 등)를 호스트가 지원하는 범위에서 제공한다(SHOULD). 호스트에 노출되는 모든 이름에는 `ns-` 접두사를 붙인다(MUST). 근거: [ADR-0011](decisions/0011-slash-command-ns-prefix.md)

## 6. 비목표 (Non-Goals) — 이번 범위 제외

- 에이전트·스킬 본문의 영어화와 해외 플랫폼(Royal Road, Webnovel 등) 지원 -> 로드맵 후속 단계(P6)
- npm 레지스트리 배포, Claude 플러그인 마켓플레이스 배포 -> 배포는 `git clone` + 설치 스크립트만 지원한다. 근거: [ADR-0005](decisions/0005-install-model.md)
- GitHub Actions 등 원격 CI
- Tier 3 호스트의 동작 보장
- 원본 창작 방법론(축 정의, 프롬프트 문구)의 개선. 이 작업은 원본(upstream)에 기여하는 것으로 처리한다.

## 7. 사용자 (Users)

- **1차 사용자**: Pi 등 비 Claude 에이전트로 장편 웹소설을 쓰려는 1인 작가
- **2차 사용자**: Claude Code로 원본을 써 오던 작가 (회귀 없이 계속 사용)
- **유지보수자**: 1인. 원본 업데이트 포팅과 호스트 어댑터 관리를 담당한다.

## 8. 용어집 (Glossary)

| 용어 | 정의 |
|---|---|
| 호스트(Host) | 하네스를 실행하는 에이전트 환경 (Claude Code, Pi 등) |
| 원본(Upstream) | 서브모듈 `upstream/awesome-novel-studio/`에 고정된 MJbae/awesome-novel-studio. 읽기 전용 |
| 포팅(Port) | 원본을 변환 정의에 따라 호스트 중립 정본으로 바꾸는 과정 (`ns port`) |
| 변환 정의(Port Definition) | `port/`의 규칙(Rules), 구조 변환(Transforms), 오버레이(Overlays) |
| 오버레이(Overlay) | 자동 변환이 불가능한 원본 구간을 대체하는 수작성 구간. 원본 구간의 해시에 묶여 있다 |
| 정본(Canonical Source) | 호스트 중립 원본. 포팅 결과물 `core/`(agents, skills)와 수작성 `protocol/`로 이루어진다 |
| 렌더링(Rendering) | 정본을 특정 호스트·능력 수준에 맞는 산출물로 변환하는 빌드 과정 |
| 어댑터(Host Adapter) | 호스트별 렌더링 규칙과 설치 레이아웃 정의 (`hosts/<host>/`) |
| 능력 수준(Capability Level) | 호스트의 오케스트레이션 능력 등급. L2 병렬 서브에이전트 / L1 순차 서브에이전트 / L0 단일 에이전트 역할 연기 |
| 블랙보드(Blackboard) | 에이전트 간 정보 전달을 맡는 `_workspace/` 파일 규약. 팀 메시징을 대체한다 |
| 호출 블록(Invocation Block) | 정본에서 서브에이전트 호출을 호스트 중립적으로 기술하는 ` ```ns-invoke ` 블록 |
| 골든 프로젝트(Golden Project) | 결과 동등성 검증에 쓰는 5화 미니 소설 예제 (`examples/mini-novel/`) |
| 소설 디렉토리(Novel Directory) | 사용자가 소설을 쓰는 작업 디렉토리. 하네스는 여기의 `.novel-studio/`에 설치된다 |
