# Phase 3 Requirements — 렌더러와 호스트 어댑터 (Renderer & Adapters)

> 대상 로드맵: [roadmap.md P3](../roadmap.md#p3-렌더러와-호스트-어댑터-renderer--adapters) (P3-T01 ~ P3-T09)
> 작업 브랜치: `feature/phase-3-renderer-adapters` (기준: `master` @ `e70b43c`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 입력 문서: [host-capabilities.md](../audit/host-capabilities.md) (H-01 ~ H-07) · [pi-subagent-options.md](../audit/pi-subagent-options.md) · [Phase 2 requirements](../2026-11-21-phase-2-orchestration-protocol/requirements.md) (D7, D21, D27, Q8, Q10) · `protocol/*.md` · [기준선 RUN_LOG](../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **마무리 중** (2026-11-21 착수, 그룹 1 ~ 13.6 완료. 사용자 체크리스트(plan 12.5)와 최종 승인 대기). Q1 ~ Q8과 Q4-1이 모두 확정되었다(2026-11-21 사용자 답변. Q4는 수정 추천 B', Q4-1은 (a), 나머지는 추천안). 헌장·ADR 반영(plan 0.4)을 마쳤다.

## 1. 목적

호스트 중립 정본(`core/`, `protocol/`)을 호스트와 능력 수준에 맞는 산출물로 **렌더링**하고, 소설 디렉토리에 **설치·업데이트·제거**할 수 있게 만든다 (ADR-0004, ADR-0005, G3, G4).

1. 렌더러가 `{{...}}` 설치 시점 변수를 채우고, `ns-invoke` 블록을 L0/L1/L2 실행 지시로 바꾸고, 저하 알림과 리서치 사전 점검을 넣는다.
2. 호스트 어댑터 5개(`claude-code`, `pi`, `oh-my-pi`, `antigravity`, `generic`)가 스킬 스텁, 슬래시 커맨드(`/ns-*`), 컨텍스트 파일 블록, 서브에이전트를 띄우는 도구 지시를 정한다. 역할 정의를 전달하는 규칙은 모든 호스트·수준에서 하나다(D12, Q4).
3. `ns build`, `ns install`, `ns update`, `ns uninstall`, `ns hosts`를 구현한다. 설치는 멱등이고, 사용자가 고친 파일과 소설 산출물을 보호한다.
4. Tier 1 두 호스트(Claude Code, Pi)에 실제로 설치해 `/ns-propose`를 실행한다 (P3 Exit).

`core/`와 `port/`는 이 Phase에서 바뀌지 않는다. 렌더러는 정본을 **읽기만** 한다. 정본에 고칠 점이 보이면 그것은 포팅 문제이므로 작업을 멈추고 보고한다 (D27).

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| P3-T01 | 렌더러 코어 | `tools/lib/render/` (변수 치환, `ns-invoke` 렌더링, 알림·사전 점검 삽입, 트리 조립), `templates/render/` (호스트 공통 조각), `hosts/<h>/host.json`, `ns build`, `ns hosts`, 레벨별 스냅샷 테스트 |
| P3-T02 | Pi 어댑터 | `hosts/pi/` (host.json, L1/L2 서브프로세스 렌더 조각, 노트), `.pi/skills/ns-<name>/` 스텁, `.pi/prompts/ns-<name>.md`, project trust 안내 |
| P3-T03 | Claude Code 어댑터 | `hosts/claude-code/` (L1/L2 Agent 도구 렌더 조각), `.claude/skills/ns-<name>/`, `CLAUDE.md` 블록(`@AGENTS.md`), 원본 호출 방식과의 의미 대조표 |
| P3-T04 | Oh My Pi 어댑터 | `hosts/oh-my-pi/` (`.omp/skills/`, `.omp/prompts/`, L2 `task` 렌더 조각) |
| P3-T05 | Antigravity 어댑터 | `hosts/antigravity/` (`.agent/skills/`, L2 `invoke_subagent` 렌더 조각) |
| P3-T06 | Generic 어댑터 | `hosts/generic/` (`.agents/skills/ns-<name>/`, `AGENTS.md`, L0 전용) |
| P3-T07 | `install` | `tools/lib/install/`, `install.json`, 마커 블록 병합, `WRITING_RULES.md` 생성 규칙, ADR-0013(설치 레이아웃) |
| P3-T08 | `update` / `uninstall` | 해시 기반 사용자 수정 보호(`.new`), 소설 산출물 보호, 테스트 |
| P3-T09 | `ns-` 슬래시 커맨드 | 명령 10개 + 별칭 2개 생성 확인, 인자 전달 확인, 노출 이름 검사(Q6) |
| Exit | Tier 1 실설치 | Claude Code·Pi에 설치하고 `/ns-propose` 실행, roadmap·tech_stack 갱신 |

### 2.2 범위 밖

- `ns check`(저장소 모드·설치 모드)의 명령 구현 -> P4-T01. 다만 P3-T09 DoD의 노출 이름 검사는 함수로 먼저 구현한다(Q6)
- `ns verify-project`, 골든 프로젝트 정의 -> P4-T02, P4-T03
- 5화 완주 스모크, 리서치 MCP 질문 흐름의 실제 확인 -> P4-T05 ~ P4-T07
- 호스트별 사용자 가이드(`docs/hosts/<host>.md`), 검증된 MCP 서버 목록 -> P5-T02
- 스텁/복사 모드의 호스트별 기본값 확정 -> P4 스모크 결과로 정한다(ADR-0005). P3는 모든 호스트에서 `stub`을 기본으로 둔다
- Pi의 기본 능력 수준 재결정 -> P4-T06(ADR-0012). P3는 L0 기본을 유지한다
- 한 소설 디렉토리에 여러 호스트를 동시에 설치하는 기능 -> Q2 결과에 따라 P6 백로그
- Tier 3 호스트(OpenCode 등) 전용 어댑터 -> P6-T03. P3는 범용 어댑터만 만든다
- 원본(서브모듈), `core/`, `port/` 수정

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소
- `master`(`e70b43c`)에 Phase 2가 병합되어 있다. `ns port`는 금지 토큰 0건, 유예 목록 없음, 오버레이 23개로 성공한다. `npm run verify`는 테스트 135개로 통과한다.
- `tools/ns.ts`에 `build`, `install`, `update`, `uninstall`, `hosts`가 "P3 예정"으로 등록되어 있다. `tools/lib/invoke.ts`에 `ns-invoke` 파서(`parseInvoke`, `findInvokeBlocks`, `fenceFor`)가 있어 렌더러가 그대로 쓴다.
- `hosts/`에는 `mcp-install.md` 4개(claude-code, pi, oh-my-pi, antigravity)만 있다. 맨 앞에 유지보수자용 HTML 주석이 있고, 그 주석 안에 `{{MCP_INSTALL_GUIDE}}` 문자열이 들어 있다.
- `templates/`에는 `AGENTS.block.md`(마커 블록, 자리표시자 `{{HOST}}`, `{{LEVEL}}`, `{{LEVEL_NOTE}}`, `{{HOST_NOTES}}`)와 `WRITING_RULES.md`가 있다.
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 렌더링 입력 (정본)

| 항목 | 값 |
|---|---|
| 스킬 | 10개. `ns-invoke` 블록이 있는 스킬 6개(`propose` 2, `design-big` 4, `design-small` 3, `create` 3, `polish` 3, `rewrite` 3 = 18블록), 없는 스킬 4개(`bootstrap`, `character`, `plot-hook`, `design`) |
| `parallel` 그룹 | 3개: `polish-p1-ep{NNN}`(4역할), `rewrite-p1-ep{NNN}`(2역할), `create-p1-ep{NNN}`(2역할, `brief`) |
| `needs: [web.search]` 그룹 | 3개: `propose-research`, `design-big-research`, `design-small-research-{N}-{M}` |
| `brief` 역할 | `create`의 4개 역할(형식 B1) |
| 에이전트 | 18개. frontmatter는 `name`, `description`뿐 |
| 설치 시점 변수 | `core/`에 `{{NS_ROOT}}` 80곳. `protocol/`에 `{{NS_ROOT}}`, `{{LEVEL}}`(capability-levels.md), `{{MCP_INSTALL_GUIDE}}`(research-fallback.md). invocation.md 5장 표에는 설명용 `{{NAME}}`, `{{NS_ROOT}}`, `{{LEVEL}}` 문자열이 있다(D2) |
| 상태 파일 기준 디렉토리 | 18블록 모두 `outputs` 중 하나 이상이 `_workspace/` 아래에 있다(D8) |

### 3.3 호스트 사실 (P3에 영향)

[host-capabilities.md](../audit/host-capabilities.md)와 tech_stack 5장 기준. 2026-11-21 현재 설치 버전: Claude Code 2.1.330, Pi 1.5.2, Oh My Pi 19.0.1, Antigravity CLI 1.5.13(실측 때 1.4.12), OpenCode 2.2.7.

| 항목 | Claude Code | Pi | Oh My Pi | Antigravity | Generic |
|---|---|---|---|---|---|
| 컨텍스트 파일 | `CLAUDE.md`만 읽음. `@AGENTS.md` import 동작 | `AGENTS.md` (trust 없이도 로드) | `AGENTS.md` | `AGENTS.md`, `GEMINI.md` | `AGENTS.md` |
| 스킬 위치 | `.claude/skills/` | `.pi/skills/`, `.agents/skills/` | `.omp/skills/`, `.agents/skills/`, `.claude/skills/`, `.agent/skills/` (`.pi/` 안 읽음) | `.agent/skills/`, `.agents/skills/` | `.agents/skills/` |
| 명령 | 스킬 이름 = 명령, `.claude/commands/`도 동작 | `.pi/prompts/` -> `/ns-x`, 스킬은 `/skill:ns-x` | `.omp/prompts/`, `.omp/commands/`, 스킬 이름도 `/<name>`으로 동작 | 스킬 이름 `/ns-x` (CLI·IDE). `.agent/workflows/`는 IDE 전용 | 없음 |
| 인자 | `$ARGUMENTS` | `$ARGUMENTS` | `$ARGUMENTS` | 해당 없음(스킬) | - |
| 서브에이전트 | `Agent` (L2) | 없음. `pi -p` 서브프로세스로 L1/L2 (ADR-0012) | `task`/`wait` (L2) | `invoke_subagent`/`manage_subagents` (L2, 비동기) | 없음 (L0) |
| 프로젝트 신뢰 | 없음 | **필요**: 미승인 시 프로젝트 스킬·명령 미로드 (H-07) | 없음 | 없음 | - |

- 원본 플러그인은 `agents/`의 18개 정의를 Claude Code 서브에이전트로 등록했다. `polish`·`rewrite`는 역할 이름으로 직접 호출했고(`Agent("rule-checker")`), `create`·`propose`·설계 스킬은 범용 서브에이전트에 "에이전트 정의 파일을 읽으라"고 지시했다. 두 방식이 섞여 있다 (Q4의 근거).
- Oh My Pi `task`와 Antigravity `invoke_subagent`의 인자 형식(역할 정의를 넘기는 방법, 프로젝트 에이전트 정의 지원 여부)은 아직 확인하지 않았다. P3-T04, P3-T05의 첫 단계에서 조사한다.

### 3.4 P2에서 넘어온 렌더러 요구 (roadmap P3-T01)
- 출력 지시 문단 `[출력]`, `[읽을 파일]`, `[응답 파일]`을 프롬프트 본문 뒤에 붙인다. 본문은 고치지 않는다 (P2 D7, D27, invocation.md 6장)
- `brief`는 오케스트레이터가 명세대로 프롬프트를 조립하라는 지시로 렌더링한다 (invocation.md 7.2)
- L1·L0 설치에서 스킬 시작 시 1회 저하 알림. `{{LEVEL}}`을 채운다 (P2 D21, capability-levels.md 3.3)
- `needs: [web.search]` 블록 앞에 리서치 사전 점검 지시 (P2 Q8, research-fallback.md 3.1)
- `{{MCP_INSTALL_GUIDE}}`를 `hosts/<host>/mcp-install.md`로 채운다. 프로토콜 문서도 렌더링 대상이다 (P2 Q10)
- 그룹 상태 파일 갱신 시점(invocation.md 7.1)과 역할 정의 적용 방식을 레벨별 지시에 넣는다

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)

| 결정 | 근거 |
|---|---|
| 렌더링은 설치 시점에 TypeScript 생성기가 한다. 런타임 의존 0, JSON은 `JSON.parse`, YAML 라이브러리 금지 | ADR-0004, tech_stack 2장 |
| 설치 위치는 `<novel-dir>/.novel-studio/`. 내부 참조는 고정 상대경로 `{{NS_ROOT}}` = `.novel-studio` | ADR-0005, invocation.md 5장 |
| 호스트 스킬 디렉토리에는 스텁(`name: ns-<name>`, 원본 description, 본문 읽기 지시)을 둔다. `--mode copy`로 본문 복사 가능 | ADR-0005, tech_stack 6장 |
| `install.json`에 파일 해시를 기록하고 `update`는 사용자 수정을 덮어쓰지 않는다(`.new`). `uninstall`은 소설 산출물을 건드리지 않는다 | ADR-0005, tech_stack 6·7장 |
| 호스트에 노출되는 모든 이름(스킬 디렉토리·`name`, 명령)에 `ns-` 접두사. 내부 경로는 원본 이름 | ADR-0011 |
| `AGENTS.md`는 마커 블록 `<!-- novel-studio:begin/end -->`만 갱신한다. `WRITING_RULES.md`는 없을 때만 만든다 | tech_stack 6장, ADR-0007 |
| 능력 수준은 `host.json` 기본값을 쓰고 `--level`로 낮출 수만 있다. 실행 중에는 바꾸지 않는다 | tech_stack 5장, capability-levels.md 3.1 |
| Pi L1/L2는 `pi -p` 서브프로세스. 작업 지시는 `_workspace/_tasks/<group>/<role>.md`, 렌더러가 완성된 명령 템플릿을 생성한다. 모델·thinking은 `install.json` 값이 있으면 붙이고 없으면 알린다. Pi 기본은 L0 | ADR-0012 |
| 금지 토큰 예외는 `hosts/*/` 렌더 템플릿뿐이다 | tech_stack 4.7 |
| 렌더러는 `{NAME}`(실행 시점 변수)을 건드리지 않는다 | tech_stack 4.5, invocation.md 5장 |
| 비 Claude 호스트 스킬의 공통 위치(`.agents/skills/`) 사용 여부는 P3-T07에서 ADR로 정한다 | roadmap P3-T07, H-03 |

### 4.2 이번 Phase에서 정하는 사항 (리뷰 대상)

| ID | 결정 | 이유 |
|---|---|---|
| D1 | **렌더링 경로는 하나.** 렌더러는 정본을 메모리 트리(경로 -> 내용)로 만들고, `ns build`는 그 트리를 출력 디렉토리에 쓰고, `ns install`은 같은 트리를 대상 디렉토리에 쓰면서 `install.json`을 관리한다. **`build` 출력은 빈 디렉토리에 새로 설치한 결과와 바이트 단위로 같다**(`install.json` 포함) | 검토용 산출물과 실제 설치가 어긋나지 않는다. `dist/<host>`를 복사해 호스트에서 바로 열어 볼 수 있어 어댑터별 로드 확인(T02 ~ T05)에 설치기가 필요 없다 |
| D2 | **설치 시점 변수는 정해진 집합만 쓴다**: `NS_ROOT`(`.novel-studio`), `LEVEL`, `LEVEL_NOTE`, `HOST`, `HOST_NOTES`, `MCP_INSTALL_GUIDE`. 입력에 모르는 `{{X}}`가 있으면 렌더링 실패. 렌더링 결과에는 `\{\{[A-Z_]+\}\}`가 0건이어야 한다. invocation.md 5장 표처럼 자리표시자를 **설명하려고** 적은 문구는 이중 중괄호를 쓰지 않게 프로토콜 문서를 고친다(이스케이프 문법을 만들지 않는다). `hosts/*/` 조각 파일 맨 앞의 유지보수자용 HTML 주석은 끼워 넣을 때 지운다 | 이스케이프 규칙이 없으면 검사가 단순하다. 설명 문구를 그대로 두면 설치본에서 "`.novel-studio` \| 설치 시점 \| 렌더러" 같은 뜻 없는 표가 된다 |
| D3 | **`hosts/<h>/host.json` 스키마**: `id`, `name`, `tier`, `defaultLevel`, `maxLevel`, `skillsDir`, `commands`(방식과 디렉토리, Q5), `argsToken`(명령 파일의 `$ARGUMENTS` 또는 없음), `skillArgsToken`(스킬 본문에서 치환되는 인자 자리표시자 또는 없음. 2026-11-21 Pi 실측으로 추가, [p3-host-load.md](../audit/p3-host-load.md) 1.3), `contextFiles`(`AGENTS.md` 블록, Claude Code는 `CLAUDE.md` import 블록), `childModelOptions`(Pi만 true). 로더가 필수 키·값 범위·`defaultLevel <= maxLevel`을 검사한다 | 호스트 차이를 데이터로 모아 렌더러 코드의 호스트 분기를 줄인다 |
| D4 | **렌더 조각 위치와 형식.** 호스트와 무관한 조각(L0 역할 연기 지시, 출력 지시 문단, 저하 알림, 리서치 사전 점검, `brief` 조립 지시, 스킬 스텁, 명령 파일 본문)은 `templates/render/`에, 호스트 도구 이름이 들어가는 L1/L2 조각은 `hosts/<h>/render/`에 둔다. 조각은 `{{VAR}}` 치환만 하는 마크다운이고 반복·조건 문법은 없다. 반복(역할 목록)과 조건(응답 파일이 있을 때 등)은 TS 코드가 조각을 이어 붙여 처리한다. `templates/render/`는 금지 토큰 0건(테스트) | 템플릿 언어를 만들지 않는다(런타임 의존 0, 유지보수 1인). 금지 토큰 예외를 `hosts/*/`로 한정한 헌장(4.7)을 지킨다 |
| D5 | **설치본의 `ns-invoke` 표현** (Q1 추천안 기준): 블록을 수준별 실행 지시로 **바꾼다**. 앞뒤에 HTML 주석 표지 `<!-- ns-invoke group=<group> mode=<mode> level=<L> -->`, `<!-- /ns-invoke -->`를 둔다. 역할마다 역할 이름, 출력 파일, 그리고 **보낼 프롬프트 전체**를 펜스 하나에 담는다: 역할 정의 문단(D12) + 빈 줄 + 프롬프트 본문(바이트 그대로) + 빈 줄 + 출력 지시 문단(D6). 펜스 길이는 본문 안 가장 긴 백틱 줄보다 길게 고른다. 예시는 부록 A | 모델이 YAML 문법을 해석하지 않아도 된다(ADR-0004: 해석을 설치 시점에 확정). 펜스 하나가 "그대로 보낼 내용"이라 조립 실수가 줄어든다. 표지 주석으로 P4 `ns check --target`과 `verify-project`가 그룹을 찾을 수 있다 |
| D6 | **출력 지시 문단**은 invocation.md 6장의 문구를 그대로 쓴다. `[읽을 파일]`은 `reads`가 있을 때만, `[응답 파일]`은 `outputs`에 `/_replies/`가 있을 때만 붙인다. 테스트: 렌더링된 펜스에서 앞의 역할 정의 문단과 뒤의 출력 지시 문단을 떼 낸 값이 블록의 `prompt`와 바이트 단위로 같다(18블록 × 모든 호스트·수준) | P2 D4(프롬프트 보존)를 렌더링 단계까지 이어서 검증한다 |
| D7 | **`brief` 렌더링**: "아래 명세에 적힌 항목을 모두 담아 프롬프트를 조립한다. '반드시 포함'으로 적힌 블록은 글자 그대로 넣는다. 명세에 없는 지시를 더하지 않는다. 끝에 출력 지시 문단을 붙인다" + 명세 원문 펜스 + 출력 지시 문단 펜스. Pi L1/L2에서는 조립 결과를 작업 지시 파일에 쓴다 | invocation.md 7.2를 실행 지시로 옮긴다 |
| D8 | **상태 파일 경로**는 렌더러가 블록에서 정한다: `outputs`를 선언 순서로 보아 처음 나오는 `_workspace/`(앞에 `/`가 있거나 경로 맨 앞)까지를 기준 디렉토리로 삼고, `<기준>_status/<group>.md`로 렌더링한다. 기준을 찾을 수 없는 블록은 렌더링 실패. Pi의 작업 지시·로그·종료 코드 파일도 같은 기준의 `_tasks/<group>/` 아래에 둔다 | 스킬마다 `_workspace/` 위치가 다르다(blackboard.md 2장: `{WORK_DIR}/_workspace/`, `{REWRITE_WORK_DIR}/_workspace/`, 루트 `_workspace/`). 지금 18블록 모두 기준이 있다(3.2) |
| D9 | **스킬 헤더.** 렌더링된 `SKILL.md`의 첫 번째 H1 제목(펜스 밖) 바로 뒤에 "실행 전 안내" 인용 블록을 넣는다. (1) L1이고 `parallel` 그룹이 있거나, L0이고 그룹이 하나라도 있으면 capability-levels.md 3.3의 문구(`{{LEVEL}}` 채움)를 **스킬 시작 시 한 번** 출력하라는 지시 (2) Pi L1/L2에서 `install.json`에 모델이 없으면 "역할 프로세스는 Pi 기본 모델로 실행된다" 알림 (3) 그룹이 하나라도 있으면 "역할 호출 규약: `{{NS_ROOT}}/protocol/invocation.md`, 블랙보드: `blackboard.md`" 참조 한 줄. 그룹이 없는 스킬 4개는 손대지 않는다 | P2 D21, ADR-0012 결과. 알림을 스킬 시작 지점에 두어 그룹마다 반복하지 않는다 |
| D10 | **리서치 사전 점검**: `needs`에 `web.search`가 있는 블록 바로 앞에 "이 호출 전에 `{{NS_ROOT}}/protocol/research-fallback.md` 3.1의 사전 점검을 한다. 모드가 `manual`이면 3.5, `skipped`이면 3.6을 따르고 아래 호출은 실행하지 않는다" 문단을 넣는다. 다른 능력 ID가 `needs`에 오면 렌더링 실패(지금은 없다) | P2 Q8, invocation.md 9장 |
| D11 | **수준 규칙.** `--level`이 `maxLevel`보다 높으면 사용법 오류(종료 코드 2). 기본·최대 수준: Claude Code L2/L2, Pi **L0**/L2, Oh My Pi L2/L2, Antigravity L2/L2, Generic L0/L0. L1은 L2 조각의 순차판으로 각 어댑터가 제공한다 | tech_stack 5장, ADR-0012. Generic은 서브에이전트 도구를 알 수 없으므로 L0만 렌더링한다 |
| D12 | **역할 정의와 전달 규칙 하나** (Q4 B', Q4-1 a). `.novel-studio/agents/<role>.md`는 `core/agents/`에 변수 치환만 한 파일이다(18개 모두). 이 파일이 역할 정의의 유일한 설치본이다. 모든 호스트·모든 수준에서 역할에게 주는 작업 지시는 공통 조각 `templates/render/role-definition.md`의 문단으로 시작한다: "[역할 정의] 작업을 시작하기 전에 `.novel-studio/agents/<role>.md`를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다." 호스트 고유의 에이전트 등록(`.claude/agents/` 등)과 시스템 프롬프트 주입(Pi `--append-system-prompt`)은 쓰지 않는다. 서브에이전트는 호스트의 범용 종류로 띄운다. L0의 역할 연기(capability-levels.md 4장 2번)도 같은 파일을 같은 시점에 읽는다. `protocol/invocation.md` 7.1 5번과 7.2를 이 규칙에 맞게 고친다. 근거는 ADR-0014 | 하네스의 핵심 개념(역할)을 특정 호스트의 기능에 기대지 않는다(5.1). 역할이 호스트·수준과 상관없이 같은 조건에서 실행되므로 결과 동등성(G2) 비교 변수가 줄고, 노출 이름과 정의 사본이 생기지 않는다 |
| D13 | **스킬 스텁 형식**(`templates/render/skill-stub.md`): frontmatter `name: ns-<name>`, `description`(core frontmatter 원문 그대로). 본문은 "프로젝트 루트(작업 디렉토리)의 `.novel-studio/skills/<name>/SKILL.md`를 읽고 그 절차를 따른다. 사용자가 명령 뒤에 준 인자: `$ARGUMENTS`(호스트가 스킬에서 인자를 치환할 때, `skillArgsToken`)"와 "이 하네스의 스킬은 호스트에서 `ns-` 접두사가 붙은 이름으로 노출된다(본문의 `design-big` = `ns-design-big`)" 한 줄. `--mode copy`면 렌더링된 본문 전체를 넣고 `name`만 바꾼다 | ADR-0005. 원본 description 안의 다른 스킬 이름(`design-big을 사용하라`)은 원문이므로 고치지 않고 대응 관계를 알린다 |
| D14 | **명령 파일**(`templates/render/command.md`): 명령 파일 방식 호스트(Pi `.pi/prompts/`, Oh My Pi `.omp/prompts/`, 별칭용 Claude Code `.claude/commands/`, Q5)에서 frontmatter `description`과 본문 "`.novel-studio/skills/<skill>/SKILL.md`를 읽고 따른다. 인자: `$ARGUMENTS`". 별칭 파일은 대상 스킬을 가리킨다(`ns-lint` -> `polish`) | ADR-0011 |
| D15 | **컨텍스트 파일.** 모든 호스트에 `AGENTS.md` 마커 블록(`templates/AGENTS.block.md`)을 넣는다. Claude Code는 `CLAUDE.md`에도 마커 블록(`@AGENTS.md` 한 줄과 설명)을 넣는다. 블록은 설치·업데이트 때 **항상 덮어쓴다**(블록 안 주석이 이미 그렇게 알린다). 블록 밖은 바이트 그대로 둔다. 파일이 없으면 블록만으로 만든다. 마커가 한쪽만 있거나 여러 쌍이면 쓰지 않고 실패한다. `{{HOST_NOTES}}`는 `hosts/<h>/notes.md`로 채운다(Pi는 project trust 안내, H-07) | tech_stack 6장. 블록 안 수정까지 `.new`로 보호하면 블록 갱신이 영영 멈출 수 있다 |
| D16 | **`install.json`**(스키마 1): `schema`, `host`, `level`, `mode`, `upstream`(`version`, `commit`), `fork`(package.json `version`), `model`·`thinking`(Pi만, 선택), `files`(경로 -> `{ sha256, kind }`, 경로 사전순). `kind`: `managed`(파일 전체를 관리), `block`(컨텍스트 파일의 마커 블록, 블록 내용 해시), `seed`(`WRITING_RULES.md`처럼 한 번 만들고 이후 관리하지 않음). **설치 시각을 기록하지 않는다** | D18 멱등성(바이트 동일). `PORTED_FROM.md`와 같은 원칙이다 |
| D17 | **`install` 동작.** 대상 디렉토리가 없으면 만들고 알린다. 대상이 이 저장소 안이면 사용법 오류(실수로 저장소를 오염시키지 않게). 같은 호스트로 이미 설치되어 있으면 `update`와 같은 보호 규칙으로 다시 설치하고 `--level`·`--mode`가 바뀌었으면 반영한다. 다른 호스트가 설치되어 있을 때는 Q2 | 사용자는 `install`을 다시 실행하는 것으로 수준을 바꿀 수 있어야 한다 |
| D18 | **멱등성**: 같은 인자로 두 번 `install`하면 두 번째 실행은 파일을 하나도 바꾸지 않는다(`install.json` 포함, mtime이 아니라 내용 기준). 테스트로 확인한다 | roadmap P3-T07 DoD |
| D19 | **`update` 규칙** (파일별, `managed` 기준): 현재 해시 == 기록 해시이면 새 내용으로 덮어쓴다. 사용자가 고쳤고(현재 != 기록) 새 내용이 다르면 사용자 파일을 두고 `<path>.new`를 쓴 뒤 목록으로 알린다. 사용자가 고친 내용이 새 내용과 같으면 기록만 갱신한다. 파일이 없어졌으면 다시 만들고 알린다. 새 렌더링에 없는 파일은 고치지 않았으면 지우고, 고쳤으면 남기고 알린다. `.new`가 생겨도 종료 코드는 `0`(경고 목록 출력). `install.json`은 마지막에 쓴다 | ADR-0005. `.new`는 정상적인 업데이트 흐름이라 실패로 보지 않는다 |
| D20 | **`uninstall` 규칙**: `install.json`의 `managed` 파일 중 해시가 같은 파일만 지운다. 고친 파일은 남기고 목록으로 알린다. `block`은 마커 블록만 지우고, 그 결과 파일이 비면(공백만 남으면) 파일을 지운다. `seed`(`WRITING_RULES.md`)는 지우지 않는다. 설치가 만든 디렉토리 중 비게 된 것만 지운다. `install.json`은 마지막에 지운다. `install.json`에 없는 경로는 어떤 경우에도 건드리지 않는다(`design/`, `episode/`, `revision/`, `_workspace/`, `novel-config.md` 포함). `--force`는 만들지 않는다 | tech_stack 7장 "소설 산출물은 절대 건드리지 않음". 지우는 대상을 기록된 목록으로 한정하면 산출물 보호가 구조적으로 보장된다 |
| D21 | **`ns build`**: `--out` 기본값 `dist/<host>`. 출력 디렉토리가 `dist/` 아래이면 비우고 쓴다. `dist/` 밖이면 없거나 비어 있을 때만 쓰고, 아니면 사용법 오류 | 실수로 다른 디렉토리를 지우지 않는다 |
| D22 | **스냅샷 테스트.** 레벨별 스냅샷은 테스트 전용 픽스처(작은 정본 + 테스트용 호스트 `tools/test/fixtures/render/`)로 만든다. 갱신은 `NS_UPDATE_SNAPSHOTS=1 npm test`. 실제 정본은 스냅샷 대신 **불변식**으로 검사한다: 모든 호스트·수준에서 `{{` 0건, `ns-invoke` 펜스 0건, 표지 주석 18쌍, 프롬프트 보존(D6), 상태 파일 경로 18개, 저하 알림 개수(D9) | 실제 정본 전체 스냅샷은 수천 줄이라 리뷰할 수 없다. 대표 블록은 어댑터 테스트에서 호스트별 스냅샷으로 따로 본다 |
| D23 | **Pi L1/L2 명령 템플릿** (ADR-0012): 역할마다 `( pi -p --no-session [--model <m>] [--thinking <t>] @<task> > <task 디렉토리>/<role>.log 2>&1; echo $? > <task 디렉토리>/<role>.exit ) &`, 마지막에 `wait`. 작업 지시 파일(`<task>`)은 D12의 역할 정의 문단으로 시작한다. `--append-system-prompt`는 쓰지 않는다(Q4-1 a, ADR-0014가 ADR-0012의 명령 형식을 대체). L1은 `&` 없이 역할마다 따로 실행한다. 실행 전 "[진행] 역할 N개를 병렬 실행 중이다. 끝날 때까지 출력이 없다" 안내. 완료 판정은 blackboard.md 4.1(출력 파일) 우선, 종료 코드는 `failed` 사유 기록에 쓴다 | ADR-0012의 "완성된 명령 템플릿". `wait`만으로는 자식별 종료 코드를 알 수 없어 `.exit` 파일을 둔다(`_tasks/` 안이라 새 경로가 아니다) |
| D24 | **호스트 전용 옵션** `--model`, `--thinking`: `host.json`의 `childModelOptions`가 true인 호스트(Pi)에서만 받는다. 다른 호스트에 주면 사용법 오류. L0에서 주면 기록만 하고 경고한다 | 쓰이지 않는 옵션을 조용히 받으면 사용자가 효과를 오해한다 |
| D25 | **노출 이름 검사**(Q6): 렌더링 트리에서 호스트 디렉토리의 스킬 디렉토리 이름·`name`, 명령 파일 이름이 모두 `ns-`로 시작하고, 스킬 `name`이 디렉토리 이름과 같고, 명령 10개와 별칭 2개가 빠짐없이 노출되는지 검사하는 함수. `build`와 `install`의 사후 검사로 돌고, 실패하면 종료 코드 1 | ADR-0011 MUST, roadmap P3-T09 DoD |
| D26 | **`ns hosts`**: `host.json`을 읽어 호스트, 등급, 기본·최대 수준, 스킬 위치, 명령 방식을 표로 출력한다 | tech_stack 7장 |
| D27 | **정본 불변**: P3 브랜치에서 `git diff master -- core port upstream`은 비어 있어야 한다. 렌더링 중 정본 결함을 발견하면 렌더러로 우회하지 않고 보고한다 | 포팅 계층과 렌더링 계층의 책임 분리(ADR-0010) |
| D28 | **L2 의미.** Claude Code L2의 `parallel` 그룹은 "한 응답에서 N개 서브에이전트 호출 후 모두 끝날 때까지 대기"로 렌더링한다. 원본 `create` Step 1의 비동기(배경) 실행도 같은 지시가 된다. 두 역할이 모두 끝난 뒤 Phase 2로 가는 원본 조건은 같다 | P2 OV-23에서 비동기 대기 표현을 이미 "두 출력 파일 + 그룹 완료"로 바꿨다. 의미 대조(T03)에서 확인한다 |
| D29 | **커밋 단위**: 작업 ID마다 코드·조각·스냅샷·테스트를 한 커밋에 묶는다. `dist/`와 샌드박스 산출물은 커밋하지 않는다 | Phase 1 D22, Phase 2 D26과 같다 |

## 5. 미결 사항 (사용자 답변 필요)

| ID | 질문 | 선택지 | 추천 | 결정 |
|---|---|---|---|---|
| Q1 | 설치된 스킬 문서에서 `ns-invoke` 블록을 어떤 모양으로 둘 것인가 | (A) 블록을 수준별 자연어 실행 지시로 **바꾸고**, 프롬프트는 "보낼 내용" 펜스에 원문 그대로 담는다. 표지 주석으로 그룹을 남긴다(D5, 부록 A) (B) YAML 블록은 그대로 두고, 그 위에 수준별 실행 지시 문단만 덧붙인다. 모델이 invocation.md를 읽고 블록을 해석한다 | **A**. ADR-0004의 결정(해석을 설치 시점에 확정)에 맞다. (B)는 모델마다 YAML 리터럴 들여쓰기 해석, `brief`와 `prompt` 구분, 출력 문단 위치가 달라질 수 있다. (A)도 프로토콜 문서는 함께 설치되므로 모델이 규약을 참고할 수 있다 | **A** (2026-11-21) |
| Q2 | 한 소설 디렉토리에 여러 호스트를 설치할 수 있게 할 것인가 (예: 같은 소설을 Claude Code와 Pi에서 번갈아 쓰기) | (A) **한 디렉토리에 한 호스트.** 다른 호스트가 설치된 곳에 `install --host <다른 호스트>`를 하면 사용법 오류로 멈추고 `--switch-host`를 안내한다. 이 옵션을 주면 기존 호스트 파일을 `uninstall` 규칙(D20)으로 지운 뒤 새로 설치한다. 소설 산출물과 `_workspace/`는 그대로라 같은 작업을 이어 갈 수 있다. 동시 설치는 P6 백로그 (B) 동시 설치 지원. `.novel-studio/<host>/`처럼 호스트별 렌더링 트리를 따로 두고 `AGENTS.md` 블록이 호스트별로 다른 경로를 가리킨다 | **A**. 렌더링 결과가 호스트·수준마다 다르므로(D5) 동시 설치는 `{{NS_ROOT}}`와 `AGENTS.md` 구조를 바꿔야 한다. 여러 호스트가 같은 `AGENTS.md`와 `.agents/skills/`를 읽어서 서로의 지시를 볼 위험도 있다. 블랙보드가 파일이라 호스트를 바꿔도 작업은 이어진다 | **A** (2026-11-21) |
| Q3 | 비 Claude 호스트의 스킬을 어디에 둘 것인가 (H-03, ADR-0013으로 남김) | (A) **호스트 전용 위치**: Pi `.pi/skills/`, Oh My Pi `.omp/skills/`, Antigravity `.agent/skills/`. `.agents/skills/`는 Generic만 쓴다 (B) 공통 위치 `.agents/skills/`를 Pi, Oh My Pi, Antigravity, Generic이 함께 쓴다 | **A**. 전용 위치는 그 호스트만 읽으므로, 사용자가 같은 디렉토리에서 다른 도구를 쓰더라도 이 하네스의 스킬이 엉뚱한 호스트에 보이지 않는다. Q2(A)의 호스트 전환 때 지울 범위도 명확하다. (B)는 레이아웃이 하나로 줄지만, Oh My Pi·OpenCode가 `.agents/skills/`를 함께 읽어 L2 지시(Pi 서브프로세스)가 다른 호스트에서 보일 수 있다 | **A** (2026-11-21) |
| Q4 | Claude Code에서 역할 18개를 서브에이전트 정의로 등록할 것인가 | (A) `.claude/agents/ns-<role>.md`에 렌더링된 역할 정의 **전문**을 두고(frontmatter `name: ns-<role>`, 원본 description), L1/L2 지시는 `subagent_type: ns-<role>`로 호출한다 (B) 등록하지 않고, 범용 서브에이전트에게 "먼저 `.novel-studio/agents/<role>.md`를 읽어라"로 시작하는 프롬프트를 준다 (C) (A)와 같되 본문은 "역할 파일을 읽어라" 스텁 | **A**. 원본 플러그인이 `agents/`를 서브에이전트로 등록해 역할 정의를 시스템 프롬프트로 썼다(3.3). 회귀 기준(G4)에 가장 가깝다. 정의가 두 곳(`.novel-studio/agents/`, `.claude/agents/`)에 생기지만 둘 다 설치기가 해시로 관리한다. Oh My Pi·Antigravity는 T04·T05 조사에서 프로젝트 에이전트 정의를 지원하면 같은 방식, 아니면 (B) | **B'** (2026-11-21, 5.1절 재검토 후 확정). 호스트 등록 없이 모든 호스트·수준에서 "작업 지시 첫 단계에서 역할 파일을 읽는다". Q4-1은 **(a)**. 반영: D12, D23, ADR-0014, plan 1.3·1.4·3.2·4.x·6.x·7.x, validation V1.3·V3.3·V4.x·V12.3 |
| Q5 | 별칭(`/ns-lint`, `/ns-revise`)과 명령 파일을 호스트별로 어떻게 만들 것인가 | (A) 명령 파일 체계가 있는 호스트는 명령 파일로: Claude Code는 본 명령 10개를 스킬로, 별칭 2개를 `.claude/commands/ns-lint.md` 등으로. Pi는 `.pi/prompts/ns-<name>.md` 12개(스킬 스텁 10개와 별도). Oh My Pi는 `.omp/prompts/` 12개(스킬 이름 명령과 중복 표시가 생기면 T04에서 스킬만 남기고 별칭만 prompts로 바꾼다). Antigravity는 스킬만 있으므로 별칭도 스킬 스텁(`ns-lint`, description에 "`ns-polish`의 별칭"). Generic은 `AGENTS.md` 표만 (B) 모든 호스트에서 별칭을 스킬 스텁으로 만든다 | **A**. 별칭 스킬은 description이 본 스킬과 겹쳐 모델이 자동 선택할 때 후보가 둘이 된다. 명령 파일은 사용자가 입력할 때만 쓰인다. Antigravity는 다른 수단이 없어서(`.agent/workflows/`는 IDE 전용, H-02) 스킬로 한다 | **A** (2026-11-21) |
| Q6 | roadmap P3-T09 DoD의 "`ns check --target`"은 P4-T01 명령이다. P3에서 어디까지 하는가 | (A) 노출 이름 검사를 함수로 구현하고(D25) `build`·`install` 사후 검사와 테스트로 돌린다. `ns check --target` 명령은 P4-T01에서 이 함수를 묶어 만든다. roadmap P3-T09 DoD 문구를 그렇게 고친다 (B) P3에서 `ns check --target`의 최소판(노출 이름 검사만)을 먼저 만든다 | **A**. 명령 표면은 P4-T01에서 저장소 모드와 함께 한 번에 설계하는 편이 낫다. 검사 자체는 P3에서 매 빌드마다 돌아가므로 효과는 같다 | **A** (2026-11-21) |
| Q7 | P3 Exit의 "각 호스트에서 `/ns-propose`를 실행할 수 있다"를 어디까지, 누가 확인하는가 | (A) 에이전트가 저장소 밖 샌드박스(`~/novels/ns-sandbox/p3-exit/<host>/`)에 설치하고 print 모드(세션 이어 가기 포함)로 `/ns-propose`를 **제안서 저장까지** 진행한다. 입력은 기준선과 같다(장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다"). Claude Code는 L2, Pi는 L0와 L2를 각각 1회. Pi의 리서치 질문에는 "생략"으로 답한다(MCP 흐름은 P4-T06). 대화형에서만 보이는 것(`/ns-` 자동완성, Pi trust 승인 화면)은 사용자가 짧은 체크리스트로 확인한다 (B) 명령 인식과 스텁 -> 본문 읽기까지만 확인한다 (C) 사용자가 대화형으로 모두 실행한다(P0-T06 방식) | **A**. 렌더링된 지시(저하 알림, 리서치 사전 점검, 상태 파일, Pi 서브프로세스)가 실제로 따라지는지 P4 전에 한 번 보아야 P4 결함 루프가 짧아진다. `propose`는 그룹 2개로 짧다. 모델: Claude Code는 기준선과 같은 `claude-opus-5-5`(medium). **Pi에서 쓸 모델과 thinking 수준을 알려 주기 바란다**(정하지 않으면 Pi 기본값으로 하고 기록한다) | **A** (2026-11-21). Pi 모델·thinking은 지정하지 않았으므로 Pi 기본값으로 실행하고 실행 기록에 적는다 |
| Q8 | 기존 `CLAUDE.md`에 집필 규칙을 둔 프로젝트(원본 사용자)에 설치할 때 `WRITING_RULES.md`를 만들 것인가 | (A) 설치 전 `CLAUDE.md`에 마커 블록 밖 내용이 있으면 `WRITING_RULES.md`를 만들지 않고 "집필 규칙을 `WRITING_RULES.md`로 옮기기를 권한다"고 알린다. 그 밖에는 없을 때만 만든다 (B) ADR-0007 문구대로 `WRITING_RULES.md`가 없으면 항상 템플릿으로 만든다 | **A**. 스킬은 `WRITING_RULES.md`가 있으면 그것을 읽고 없을 때만 `CLAUDE.md`로 폴백한다(ADR-0007). (B)는 빈 템플릿이 생겨 기존 규칙(`CLAUDE.md`)을 가려 버린다. 원본 사용자의 기존 프로젝트가 그대로 동작해야 한다는 ADR-0007 근거(G4)와 맞는다. ADR-0013에 설치 규칙으로 함께 적는다 | **A** (2026-11-21) |

결정이 바꾼 D 항목·plan·validation은 고쳤고(plan 0.3), 헌장·ADR은 plan 0.4에서 고쳤다. Q1 ~ Q3, Q5 ~ Q8의 "결정" 열에 반영 위치를 따로 적지 않은 것은 추천안으로 쓴 본문(D 항목, plan, validation)이 그대로 결정이기 때문이다.

### 5.1 Q4 재검토 (2026-11-21)

사용자 질문: "호스트 종류와 상관없이 실행 가능한 설정을 만드는 프로젝트인데, 왜 특정 호스트의 기법으로 역할(role)을 구성하는가."

- 역할의 정본은 어느 안에서든 `core/agents/<role>.md` -> `.novel-studio/agents/<role>.md` 하나다. Q4는 그 정의를 서브에이전트에게 **전달하는 방법**만의 문제다.
- 추천안 A의 약점: (1) 원본도 방식이 섞여 있다(역할 이름 호출은 `polish`·`rewrite`뿐이고, `create`·`propose`·설계 스킬은 범용 서브에이전트 + "정의 파일을 읽어라"). "원본에 가장 가깝다"는 근거는 일부에만 맞다 (2) 호스트마다 역할이 다른 조건(시스템 프롬프트 / 작업 지시 안 파일 읽기)으로 실행되어 결과 동등성(G2) 비교 변수가 늘어난다 (3) 호스트 이름 공간에 18개 이름이 더 노출되고 정의가 두 벌이 된다 (4) L0는 이미 "역할 파일을 읽는다"이므로 수준마다 규칙이 달라진다.
- 수정 추천(**B'**): 모든 호스트·모든 수준에서 역할 정의 전달 규칙을 하나로 한다. "역할에게 주는 작업 지시의 첫 단계는 `.novel-studio/agents/<role>.md`를 읽고 그 지침을 따르는 것이다." 이 문구는 호스트 공통 조각(`templates/render/`)에 두고, 어댑터는 서브에이전트를 띄우는 도구 이름만 다르게 쓴다. 호스트 고유의 에이전트 등록(`.claude/agents/` 등)은 쓰지 않는다. P4 스모크에서 Claude Code 결과가 기준선보다 나빠지면 그 근거를 가지고 다시 검토한다.
- 결정(2026-11-21): **B'**를 채택한다. Q4-1은 **(a)**: Pi도 같은 규칙을 따르고 ADR-0014가 ADR-0012의 명령 형식 부분을 대체한다. 이로써 역할 정의 전달에 호스트 고유 기능을 쓰는 곳이 없다.
- Q4-1 (질문 원문): ADR-0012는 Pi 자식 프로세스에 `--append-system-prompt .novel-studio/agents/<role>.md`(시스템 프롬프트 주입)를 정해 두었다. B'와 맞추려면 이 옵션을 빼고 작업 지시 파일의 첫 단계로 바꾼다. 이때는 ADR-0012의 명령 형식 부분을 대체하는 새 ADR을 쓴다(기존 ADR은 고치지 않는다).

## 6. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 렌더링된 실행 지시를 모델이 다르게 따름 (예: L2에서 한 번에 호출하지 않음, L0에서 역할 격리 선언을 생략) | 결과 동등성(G2), 회귀(G4) | 중간 리뷰 1에서 수준별 렌더링 문구를 먼저 확정한다. Exit에서 Claude Code·Pi로 `/ns-propose`를 실행해 관찰한다(Q7). 남은 문제는 P4-T09 결함 루프로 넘긴다 |
| 스텁의 간접 지시("본문 파일을 읽어라")를 호스트가 따르지 않음 | 명령이 동작하지 않음 | `--mode copy`를 P3에서 함께 구현해 바로 바꿀 수 있게 한다. 호스트별 기본값은 P4에서 정한다(ADR-0005) |
| Oh My Pi `task`, Antigravity `invoke_subagent`의 인자 형식을 문서로 확인할 수 없음 | Tier 2 L2 렌더링을 확정하지 못함 | T04·T05 첫 단계에서 호스트 도움말과 print 모드 실측으로 조사한다. 확인하지 못하면 그 호스트의 기본 수준을 L1 또는 L0로 낮추고 사유를 `host.json`과 결과 보고에 적는다(Tier 2는 SHOULD) |
| Pi 자식 프로세스가 프로젝트 `AGENTS.md`(하네스 블록)를 읽어 역할 대신 오케스트레이터처럼 행동 | 역할 출력 오염 | `AGENTS.md` 블록에 "역할 작업 지시를 받은 경우에는 그 지시만 따른다" 한 줄을 넣는다. Exit의 Pi L2 실행에서 관찰하고, 문제가 있으면 Pi CLI에 컨텍스트 파일 끄기 옵션이 있는지 조사한다 |
| 같은 이름의 Pi 스킬 스텁(`ns-create`)과 프롬프트(`ns-create`)가 경고를 냄 | P3-T02 DoD("경고 없이 로드") 불충족 | T02에서 `dist/pi` 사본으로 실측한다. 경고가 나면 명령 파일과 스킬 중 하나의 생성 방식을 바꾸고 사유를 기록한다 |
| 역할 정의를 시스템 프롬프트가 아니라 작업 지시의 첫 단계(파일 읽기)로 전달함 (D12) | 서브에이전트가 파일을 읽지 않거나 지침을 약하게 따름. 특히 원본이 등록된 서브에이전트로 불렀던 `polish`·`rewrite`의 Claude Code 회귀(G4) | Exit 실행(그룹 12)에서 역할이 첫 단계로 역할 파일을 읽는지 호스트 로그로 확인한다. P4-T05에서 기준선과 판정·산출물을 비교하고, 차이가 근거로 확인되면 그때 호스트 고유 전달을 선택 사항으로 다시 검토한다(새 ADR). Pi 자식 프로세스는 P0-T03 실측에서 도구를 써 작업을 수행했다(pi-subagent-options.md 2장). 파일 읽기로 역할 정의를 받는지는 그룹 12에서 확인한다 |
| 렌더링 결과에 호스트 도구 이름(`Agent 도구`, `subagent_type` 등)이 들어감 | 금지 토큰 검사와 충돌 | 금지 토큰 검사는 `core/`·`protocol/`·`templates/` 대상이다. 설치본 검사에서 어떤 토큰을 허용할지는 P4-T01에서 `hosts/*/` 조각 출처 기준으로 정한다. P3에서는 `templates/render/`가 0건인지만 테스트한다 |
| 업데이트 보호 규칙의 경계 사례(파일 삭제, 렌더링에서 빠진 파일, 마커 손상) | 사용자 파일 손실 | D19, D20을 경우마다 테스트한다. 지우는 동작은 `install.json`에 기록된 경로와 해시가 맞을 때만 한다 |
| 샌드박스 실행이 사용자 홈의 호스트 설정(예: Pi 전역 MCP, Claude 권한)을 바꿈 | 사용자 환경 오염 | 실측은 프로젝트 범위 설정만 쓰고 전역 설정은 바꾸지 않는다. Pi trust 승인처럼 전역 상태에 남는 동작은 실행 기록에 적는다 |

## 부록 A. 렌더링 예시 (초안, Q1 추천안 기준)

중간 리뷰 1에서 문구를 확정한다. 프롬프트 본문은 `(...)`로 줄였다.

**Claude Code, L2, `polish` Step 2 (`parallel`, 4역할)**

~~~~markdown
<!-- ns-invoke group=polish-p1-ep{NNN} mode=parallel level=L2 -->
**역할 호출 `polish-p1-ep{NNN}`** — 4개 역할을 동시에 실행한다.

1. 상태 파일 `{WORK_DIR}/_workspace/_status/polish-p1-ep{NNN}.md`를 확인한다. 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다.
2. Agent 도구로 아래 4개 서브에이전트를 **한 응답에서 동시에** 호출하고, 모두 끝날 때까지 기다린다. 각 호출의 prompt는 해당 펜스의 내용 전체다.
3. 역할마다 출력 파일이 있고 비어 있지 않으면 `done`, 아니면 `failed`로 상태를 고친다. 모두 `done`이면 `updated:`에 완료를 적고 다음 단계로 간다.

- **rule-checker** (subagent_type: `general-purpose`) -> `{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md`
  ```text
  [역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

  EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 5축 진단 수행.
  (... 원본 프롬프트 그대로 ...)
  Rule Check Report 형식으로 출력.

  [출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
  - {WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md
  ```
- **story-analyst** (...) 
<!-- /ns-invoke -->
~~~~

**Pi, L0, 같은 블록**: 2번이 "아래 역할을 선언 순서대로 하나씩 연기한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다: `[역할 시작] rule-checker (그룹 polish-p1-ep{NNN}, attempt N)` 출력 -> 펜스 첫 문단대로 `.novel-studio/agents/rule-checker.md` 읽기 -> 펜스의 지시 수행(지정된 파일만 읽기) -> 출력 파일 쓰기 -> `[역할 종료] ...` 출력 -> 상태 갱신. 앞 역할의 출력은 읽지 않는다"가 된다.

**Pi, L2, 같은 블록**: 2번이 "역할마다 펜스 내용 전체를 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/<role>.md`에 쓴 뒤, 아래 명령을 셸 실행(bash) 한 번으로 실행한다" + D23의 명령 템플릿(역할 4개, `wait`)이 된다.
