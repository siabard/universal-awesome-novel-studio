# 호스트 가이드: Oh My Pi

> 등급: **Tier 2**. **기획·설계·집필 경로의 검증 범위는 축약 스모크다**: 0.1.0(기본 L2)에서 기획(`/ns-propose`)과, Claude Code 실행의 설계 산출물 위에서 1화 집필(`/ns-create EP001`)·윤문(`/ns-polish EP001`)만 실행했다. 실측: Oh My Pi 19.1.1 (2026-11-24, 2026-11-26 버전 같음). AI 냄새 제거(`/ns-smell`)는 L0·L2 각각 5화 윤문까지 완주했다(9장).
> 0.2.0부터 **기본 능력 수준은 L0**다([ADR-0022](../../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0022-oh-my-pi-default-level-l0.md)). L2는 `--level L2`로 고른다(4.2).
> 근거: [smoke-results.md 4장](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#4-oh-my-pi-l2-tier-2-축약), [smell-smoke-results.md](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md), [docs/smoke/oh-my-pi.md](../smoke/oh-my-pi.md), [p3-host-load.md](../../specs/archive/2026-11-20-universal/audit/p3-host-load.md). 다른 호스트: [호스트 비교](README.md)

## 1. 요약

| 항목 | 값 |
|---|---|
| 기본 능력 수준 | **L0** (서브에이전트 없이 한 대화가 역할을 차례로 수행). 최대 L2(`task` 도구의 기본 에이전트를 병렬로 호출). 0.1.0의 기본은 L2였다 |
| 스킬 | `.omp/skills/ns-<이름>/SKILL.md` 11개. Oh My Pi는 Pi의 `.pi/`를 읽지 않는다 |
| 명령 | `.omp/prompts/ns-<이름>.md` 13개 -> `/ns-propose` 등 원본 명령 10개 + 별칭 `/ns-lint`, `/ns-revise` + 확장 `/ns-smell`(9장) |
| 컨텍스트 파일 | `AGENTS.md` (마커 블록) |
| 웹 검색·조회 | 내장 `web_search` 있음(설정 `web_search.enabled = true`). 리서치 모드 `web`(URL 조회는 `read`) -> 질문·알림 없이 자동 리서치 |
| 검증 범위 | 0.1.0 L2 축약 스모크(위). `verify-project --episodes 1` PASS 22. 집필·윤문의 병렬 그룹이 실제로 겹쳐 실행됨을 확인. `/ns-smell` → `/ns-polish` 5화: L0(S5)·L2(S4) 모두 `verify-project` FAIL 0 |

## 2. 설치

```sh
NS=~/tools/awesome-novel-studio          # 하네스 저장소 사본 (서브모듈은 없어도 된다)
D=~/novels/my-novel
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host oh-my-pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
```

생기는 파일: `.novel-studio/`, `.omp/skills/ns-*` 11개, `.omp/prompts/ns-*.md` 13개, `AGENTS.md`, `WRITING_RULES.md`. `.pi/`, `.agents/`, `.claude/`는 만들지 않는다. 설치 기록 `.novel-studio/install.json`의 `level`이 `L0`다.

## 3. 처음 실행

소설 디렉토리에서 `omp`를 실행하고 `/ns-`를 입력하면 명령이 한 번씩 보인다. 0.2.0 설치 파일 기준 13개다(P4 사용자 확인 O1은 0.1.0의 12개. P3에서 우려한 스킬 이름과 명령 파일의 중복 표시는 19.1.1에서 나타나지 않았다. `ns-smell`도 S3에서 한 줄로 보였다).

- P4 스모크는 print 모드(`omp -p --mode json --auto-approve`, 같은 단계의 다음 턴은 `-c`)로, S4·S5 smell 스모크는 `omp -p --mode json`으로 실행했다. 대화형 첫 실행에서 승인 화면이 나오는지는 확인하지 않았다.
- 공급자는 P4에서 Claude(`anthropic` / `claude-opus-5-5`, 기본값)였다. `omp login`으로 공급자에 로그인하고, 모델은 `--model`로 고를 수 있다(`omp --help`).

## 4. 능력 수준과 저하 동작

### 4.1 L0 (기본)

한 대화 안에서 Oh My Pi가 역할 파일(`.novel-studio/agents/<역할>.md`)을 차례로 읽고 역할을 수행한다. 역할 사이의 정보는 `_workspace/` 파일로만 넘긴다. 동작과 고정 문구(저하 알림, 역할 시작·종료 선언)는 [Pi 가이드 4.1](pi.md#41-l0-기본)과 같다. 결과 파일과 판정 기준은 L2와 같고, 한 대화에 맥락이 쌓인다.

S5 실측(19.5.1, 모델 `claude-opus-5-5`, `/ns-smell` 5화와 `/ns-polish` 5화, 9장):

- **저하 알림이 나오지 않았다**: 실행 4회(smell 3, polish 1) 모두 0회. Pi의 P3-3과 같은 현상이다. 진행은 결과 파일과 `_workspace/_status/` 상태 파일로 확인한다.
- **역할 전환 선언은 대부분 나왔고 역할 파일은 매번 다시 읽었다**: smell 본 실행에서 역할 10개 중 시작 선언 8, 종료 선언 9, 역할 파일 읽기 10. Pi의 PL0-2(선언·재읽기 누락)보다 덜했지만 같은 구조의 제약이다.
- **맥락이 크게 쌓인다**: 한 실행의 최대 맥락이 smell 5화 약 28만 토큰, polish 5화 약 47만 토큰이었다. 긴 작업은 회차 단위로 세션을 나눈다(예: `/ns-polish EP001-EP002`, 새 세션에서 `/ns-polish EP003-EP005`).
- 기획·설계·집필(`/ns-propose` ~ `/ns-create`)은 Oh My Pi L0로 실측하지 않았다.

### 4.2 L2 (선택: `task` 서브에이전트)

```sh
node "$NS/tools/ns.ts" install --host oh-my-pi --target "$D" --level L2
```

역할마다 `task` 도구의 기본(범용) 에이전트를 쓴다. 다른 에이전트 종류(`scout` 등)를 지정하지 않고, 작업마다 첫 문단에서 `.novel-studio/agents/<역할>.md`를 읽게 한다. 역할마다 맥락이 분리되어 역할 격리가 L0보다 낫다. P4 관찰(0.1.0, 당시 기본):

- 병렬 그룹은 `task` 한 번 호출에 작업 여러 개로 들어갔다: 집필 1단계 2개, 윤문 1단계 4개. 작업들이 모두 실행 중이 된 뒤 첫 작업이 끝나, 실제로 겹쳐 실행됐다.
- 기다릴 때는 `wait` 도구를 썼고 셸 폴링은 없었다.
- 판정: 집필 EP001 PASS(REWRITE 1), 윤문 EP001 PASS(REVISE 1).
- S4 smell 스모크도 L2로 5화를 완주했다(9장).

### 4.3 수준 바꾸기와 기존 설치본

- 같은 명령에 `--level`만 바꿔 다시 설치한다(`L0`, `L1`, `L2`). 소설 산출물은 그대로다. L1은 실측하지 않았다.
- 0.1.0으로 옵션 없이 설치한 작품은 L2로 기록되어 있다. 하네스를 0.2.0으로 바꾸고 `update`해도 **L2를 유지한다**(설치 기록의 수준을 쓴다). L0로 바꾸려면 `install --level L0`로 다시 설치한다.

## 5. 웹 리서치

내장 `web_search`가 있어 리서치 질문이 나오지 않는다(P4: 모드 `web`, 질문·알림 없음). 내장 도구가 꺼져 있으면(`omp config list`의 `web_search.enabled`) 먼저 켠다.

- MCP 서버를 CLI로 등록하는 명령은 확인하지 못했다. 19.1.1 `omp --help`의 명령 목록에 `mcp`가 없다. MCP 관련 설정은 `omp config list`의 `mcp.*` 항목이다(`mcp.enableProjectConfig = true`). 프로젝트 MCP 설정 파일 이름도 확인하지 않았다.
- 이 하네스는 특정 검색 서버를 추천하지 않는다.

## 6. 업데이트, 제거, 호스트 전환

```sh
node "$NS/tools/ns.ts" update --target "$D"
node "$NS/tools/ns.ts" uninstall --target "$D"     # 설치 파일만 지운다. 원고는 그대로
node "$NS/tools/ns.ts" install --host pi --target "$D" --switch-host
```

사용자가 고친 설치 파일은 덮어쓰지 않고 `<파일>.new`를 만든다. `WRITING_RULES.md`는 건드리지 않는다.

## 7. 알려진 제약

| ID | 내용 | 대응 |
|---|---|---|
| 검증 범위 | 기획부터의 5화 전체 경로, 큰 설계·작은 설계(핸드오프가 있는 설계 그룹), `rewrite`는 Oh My Pi에서 실행하지 않았다. L0로는 `/ns-smell`과 `/ns-polish`만 실측했다 | 문제가 생기면 [Pi L0](pi.md)나 [Claude Code](claude-code.md)로 바꿔 진행할 수 있다(`install --switch-host`, 산출물은 그대로) |
| P3-3 (L0) | 저하 알림이 나오지 않는다(S5: 4회 중 0회) | 4.1. 결과 파일·상태 파일로 확인. [Pi 가이드](pi.md#7-알려진-제약)와 같은 현상 |
| PL0-2 (L0) | 역할 전환 선언이 일부 빠진다(S5 smell: 역할 10개 중 시작 선언 8). 한 대화에 맥락이 쌓인다 | 회차 단위로 세션을 나눈다(4.1). [Pi 가이드](pi.md#7-알려진-제약)와 같은 구조의 제약 |
| SMK-1 | `/ns-polish`가 `/ns-smell`로 걷어 낸 습관(문단 끝 경구 SM-B04, 재진술 SM-C03 등)을 일부 다시 만든다(polish 뒤 L0 4화, L2 3화가 다시 `SMELLY`) | polish 뒤 `/ns-smell EP001-EP005 --report --redo`로 확인([smell 가이드 8장](../smell.md#8-polish와의-관계)). 9장 |
| MCP 등록 | CLI 명령 미확인 (5장) | 내장 `web_search`를 쓴다 |
| O1 | (해소) `/ns-` 자동완성 중복 표시 우려는 19.1.1에서 나타나지 않았다 | - |

## 8. 문제 해결

| 증상 | 확인 | 해결 |
|---|---|---|
| `/ns-` 명령이 없다 | `.omp/prompts/`, `.omp/skills/`가 있는가. Pi용으로 설치하지 않았는가(`.pi/`는 읽지 않는다) | `install --host oh-my-pi`로 다시 설치(다른 호스트가 있으면 `--switch-host`) |
| 단계가 중간에 멈췄다 | `_workspace/_status/<그룹>.md` | 같은 명령을 다시 실행한다 |
| 결과가 맞는지 모르겠다 | - | `node "$NS/tools/ns.ts" verify-project "$D"` |

## 9. AI 냄새 제거 (`/ns-smell`)

윤문 전에 원고의 AI 문체 습관을 진단하고 걷어 내는 확장 명령이다. 쓰는 법은 [AI 냄새 제거 가이드](../smell.md)에 있다. Oh My Pi는 smell 지원 호스트이고, L0(기본)와 L2(선택) 모두 5화를 완주했다.

```
/ns-smell EP001-EP005 --report     ← 진단만
/ns-smell EP001-EP005              ← 진단 → 교정 → 재진단
/ns-polish EP001-EP005
```

| 단계 | L0 (S5, 기본) | L2 (S4, 선택) |
|---|---|---|
| 환경 | 19.5.1, `claude-opus-5-5`, 튜토리얼 예시 원고(화당 약 5,000자) | 19.4.11, `claude-opus-5-5`, 0.1.0 Claude Code 스모크 원고(화당 약 7,500자) |
| `--report` | 5화 모두 `SMELLY`. 원고 무변경. 9분 | 3화 `SMELLY`, 2화 `CLEAN`. 7분 |
| 본 실행 | 진단 1 재사용, 5화 모두 교정 1회 뒤 `CLEAN`. 바뀐 문단 44, 보존 위반 0. 11분 | 강제 중단 뒤 같은 명령으로 이어 감. 5화 `CLEAN`. 바뀐 문단 19, 보존 위반 0 |
| 인자 없이 다시 실행 | 할 일 없음(5화 "건너뜀(이미 끝남)") | 할 일 없음 |
| `/ns-polish EP001-EP005` | 5화 PASS. 28분 | 5화 PASS. 39분 |
| `verify-project` | PASS 25, FAIL 0 | PASS 25, FAIL 0 |
| polish 뒤 `--report --redo` | 4화 다시 `SMELLY`(SM-C03, SM-B04, SM-B03) | 3화 다시 `SMELLY`(SM-B04 등) |

근거: [smell 스모크 결과](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md), [품질 검토](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-quality-review.md). 예시 산출물: [L0](../../examples/mini-novel/_smoke/oh-my-pi-L0-smell/MANIFEST.md), [L2](../../examples/mini-novel/_smoke/oh-my-pi-L2-smell/MANIFEST.md).

- L0에서는 저하 알림과 일부 역할 선언이 빠질 수 있다(7장 P3-3, PL0-2). 진행은 `smell_plan.md`와 `ep{NNN}/` 보고서로 확인한다.
- L2에서는 진단·교정 역할이 `task` 작업 하나씩으로 돌고 `wait`로 기다린다(S4).
- smell 교정은 대부분 삭제라 원고가 짧아진다(S5: 화당 2 ~ 10%, 다섯 화 중 네 화가 5,000자 아래). 분량은 polish가 판정한다. 원고가 이미 분량 하한에 가까우면 교정 결과를 보고 polish로 넘긴다.
- polish 뒤 냄새가 일부 돌아올 수 있다(7장 `SMK-1`).
