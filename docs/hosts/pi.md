# 호스트 가이드: Pi

> 등급: **Tier 1** (실사용 1차 대상). 실측: Pi 1.5.2 (P4 스모크, 2026-11-23 ~ 24), Pi 1.6.1 (튜토리얼 따라 하기 L0, 2026-11-26). Pi는 스스로 업데이트할 수 있다(따라 하기 도중 1.5.2 -> 1.6.1). L2와 MCP는 1.5.2에서만 실측했다. 처음 써 본다면 [5화 미니 소설 튜토리얼](../tutorial/mini-novel-5ep.md)부터 따라 한다.
> 근거: [smoke-results.md 2장(L0)·3장(L2)](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#2-pi-l0), [ADR-0012](../../specs/archive/2026-11-20-universal/decisions/0012-pi-subagent-path.md), [ADR-0015](../../specs/archive/2026-11-20-universal/decisions/0015-host-defaults-from-p4-smoke.md). 다른 호스트: [호스트 비교](README.md)

## 1. 요약

| 항목 | 값 |
|---|---|
| 기본 능력 수준 | **L0** (서브에이전트 없이 Pi 한 대화가 역할을 차례로 수행). 최대 L2 |
| L1·L2 | 선택 사항. 역할마다 `pi -p` 자식 프로세스를 띄운다(4장) |
| 스킬 | `.pi/skills/ns-<이름>/SKILL.md` 11개 (본문은 `.novel-studio/skills/`를 가리키는 스텁) |
| 명령 | `.pi/prompts/ns-<이름>.md` 13개 -> `/ns-propose` 등 원본 명령 10개 + 별칭 `/ns-lint`, `/ns-revise` + 확장 `/ns-smell`(9장). `/skill:ns-<이름>`으로도 실행된다 |
| 컨텍스트 파일 | `AGENTS.md` (마커 블록 안에 하네스 안내) |
| 웹 검색·조회 | 내장 도구 없음 -> 리서치 질문이 나온다(5장) |
| 검증 범위 | L0·L2 각각 5화 완주(골든 경로), `verify-project` PASS. AI 냄새 제거(`/ns-smell`)는 L0로 5화 완주(9장) |

## 2. 설치

하네스 저장소 사본의 경로를 `NS`, 소설 디렉토리를 `D`라고 하면:

```sh
NS=~/tools/awesome-novel-studio          # 하네스 저장소 사본 (서브모듈은 없어도 된다)
D=~/novels/my-novel
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
```

생기는 파일:

| 경로 | 내용 |
|---|---|
| `.novel-studio/` | 렌더링된 스킬·에이전트·프로토콜, `install.json`(설치 기록과 파일 해시) |
| `.pi/skills/ns-*` (11개), `.pi/prompts/ns-*.md` (13개) | 스킬 스텁과 명령 파일 |
| `AGENTS.md` | 마커 블록 `<!-- novel-studio:begin -->` ~ `end`. 블록 밖의 내용은 보존된다 |
| `WRITING_RULES.md` | 집필 규칙 템플릿 (없을 때만 만든다. 설계 뒤 채운다) |

- Node.js 22.18 이상만 있으면 된다. `npm install`은 필요 없다.
- 소설 디렉토리 하나에는 호스트 하나만 설치한다([ADR-0013](../../specs/archive/2026-11-20-universal/decisions/0013-install-layout-single-host.md)).
- 하네스 저장소 안에는 설치할 수 없다(설치가 거부된다).

## 3. 처음 실행: 프로젝트 신뢰

Pi는 신뢰하지 않은 디렉토리의 프로젝트 스킬(`.pi/skills/`)과 명령(`.pi/prompts/`)을 불러오지 않는다. `AGENTS.md`는 신뢰 없이도 읽힌다.

1. 소설 디렉토리에서 `pi`를 실행하면 신뢰 확인 화면이 나온다. 승인한다(승인은 Pi 사용자 설정 `~/.pi/agent/trust.json`에 남는다).
2. `/ns-`를 입력해 명령 13개가 보이는지 확인한다(P4 실측 U2: 0.1.0에서 승인 후 12개. S3에서 `/ns-smell` 명령과 `skill:ns-smell` 스킬이 함께 보임을 확인).
3. 한 번만 신뢰하고 실행하려면 `pi -a`를 쓴다.

**주의 (PL2-2)**: 신뢰하기 전에 `/ns-propose ...`를 입력하면 명령이 아니라 평문으로 전달된다. P4에서는 모델이 신뢰 승인을 권하지 않고 그대로 웹소설 기획을 시작했다(하네스 절차 밖에서 진행됨). `/ns-`가 자동완성에 보이는지 먼저 확인한다.

## 4. 능력 수준과 저하 동작

### 4.1 L0 (기본)

한 대화 안에서 Pi가 역할 파일(`.novel-studio/agents/<역할>.md`)을 차례로 읽고 역할을 수행한다. 역할 사이의 정보는 `_workspace/` 파일로만 넘긴다. 결과 파일과 판정 기준은 원본과 같고, 원본보다 시간이 걸리며 한 대화에 맥락이 쌓인다.

서브에이전트 호출이 있는 스킬을 시작할 때 아래 알림이 한 번 나오게 되어 있다:

```
[알림] 이 설치는 능력 수준 L0에서 실행한다. 원본에서 여러 에이전트가 나눠 맡던 역할을 한 에이전트가 차례로 수행하므로 시간이 더 걸리고, 한 대화에 작업 맥락이 쌓인다. 결과 파일과 판정 기준은 같다. 긴 작업은 회차 단위로 세션을 나누어 진행하기를 권한다.
```

역할마다 아래 선언이 나온다:

```
[역할 시작] <role> (그룹 <group>, attempt <N>)
[역할 종료] <role> -> <outputs 경로 목록>
```

- **알림이 안 보일 수 있다 (P3-3)**: P4에서 L0 알림은 5회 중 1회만 글자 그대로 나왔고 3회는 생략됐다. 하네스는 같은 방식으로 동작한다. 진행 상황은 결과 파일과 `_workspace/_status/`의 상태 파일로 확인한다.
- **회차가 길어지면 역할 격리가 약해진다 (PL0-2)**: 같은 대화에서 집필·윤문을 여러 화 이어 하면 역할 파일을 다시 읽지 않거나 시작 선언을 빠뜨리는 일이 있었다. **긴 작업은 회차 단위로 세션을 나눈다**: 예를 들어 `/ns-create EP001-EP002`로 한 세션, 새 세션에서 `/ns-create EP003-EP005`. 멈춘 지점은 파일에 남으므로 새 세션에서 이어 간다.

### 4.2 L2 (선택: 역할마다 자식 프로세스)

역할을 `pi -p --no-session` 자식 프로세스로 띄운다. 역할마다 새 프로세스라 역할 격리가 L0보다 낫다. 병렬 그룹(윤문 1단계 4역할 등)은 동시에 돈다. L1은 같은 방식으로 하나씩 돈다.

설치:

```sh
pi --list-models claude-opus-5-5          # provider 열을 확인한다
node "$NS/tools/ns.ts" install --host pi --target "$D" --level L2 --model anthropic/claude-opus-5-5 --thinking medium
```

전제:

| 전제 | 이유 |
|---|---|
| `pi`가 `PATH`에 있다 | 오케스트레이터가 bash로 `pi -p`를 실행한다 |
| 소설 디렉토리를 **영구 신뢰**한다(3장 1번) | 자식 프로세스에는 `-a`가 없어 프로젝트 설정(`.pi/mcp.json` 등)을 읽으려면 영구 신뢰가 필요하다 |
| `--model <provider>/<id>` 형식 (PL2-1) | 인증된 provider가 여럿이면 `--model claude-opus-5-5`만으로는 "ambiguous across providers"로 자식 프로세스가 실패한다. 오케스트레이터와 같은 provider를 쓴다 |
| `--thinking` | `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` 중 하나(`pi --help`) |

- `--model`을 주지 않으면 자식 프로세스는 Pi 기본 모델로 실행되고, 스킬 시작 때 `[알림] 역할 프로세스(pi -p)는 Pi 기본 모델로 실행된다. 모델을 정하려면 --model 옵션으로 다시 설치한다.`가 나온다.
- 역할이 도는 동안 화면에는 `[진행] 역할 4개를 병렬 실행 중이다. 끝날 때까지 출력이 없다.` 같은 안내만 나오고, 끝날 때까지 다른 출력이 없다.
- 작업 지시는 `<작업 디렉토리>/_workspace/_tasks/<그룹>/<역할>.md`, 실행 기록과 종료 코드는 같은 디렉토리의 `<역할>.log`, `<역할>.exit`에 남는다. 실패한 역할은 `.log`부터 본다.

P4 비교 (ADR-0015): 두 수준 모두 `verify-project` PASS. 역할 격리와 글자수 범위는 L2가 나았고, 추가 설정(영구 신뢰, provider 지정, 웹 검색 MCP)과 열린 결함 수는 L0가 적었다. 시간은 L0 1시간 42분, L2 3시간 27분. 그래서 기본은 L0다.

L2에서 관찰된 것:

- **확인 질문을 건너뛸 수 있다 (PL2-4)**: 오케스트레이터가 원본이 묻는 가제 확인(기획)과 컨셉 확인(큰 설계)을 건너뛰었다(1회 관찰). 기획에서는 기획안 선택 때 가제를 함께 물었다. 결과를 보고 바꿀 것이 있으면 다음 단계 전에 말한다.
- **보조 스크립트를 `/tmp`에 만든다 (smoke-results 3.6 #5)**: 오케스트레이터가 작업 지시 조립·역할 실행용 셸 스크립트를 `/tmp/ns_*.sh`에 만들어 썼다(프로젝트 밖 쓰기). 렌더링된 명령은 그 안에서 그대로 쓰였다.

### 4.3 수준 바꾸기

같은 명령에 `--level`만 바꿔 다시 설치한다. 소설 산출물은 그대로다. 호스트 능력보다 높게는 설치할 수 없다.

```sh
node "$NS/tools/ns.ts" install --host pi --target "$D" --level L0
```

## 5. 웹 리서치

Pi에는 웹 검색 도구가 없다. 리서치가 필요한 단계(기획, 큰 설계, 작은 설계) 앞에서 설정된 MCP 서버에도 검색 도구가 없으면 **한 번** 묻는다:

```
[질문] 이 호스트에서 웹 검색 도구를 찾지 못했다. 자동 리서치(domain-researcher)를 어떻게 진행할까?
```

| 답 | 결과 |
|---|---|
| 1. 웹 검색 MCP 서버를 설치한 뒤 다시 실행 | 스킬이 멈춘다. 5.2대로 등록하고 같은 명령을 다시 실행한다 |
| 2. 수동 리서치 | `manual`로 기록. 자료 파일을 직접 넣는다(5.1) |
| 3. 생략 | `skipped`로 기록. 전문 분야 고증이 약해지고 보고서에 리서치 미반영이 표시된다 |

정한 모드는 `_workspace/00_research/_status.md`에 남고, 다음 스킬은 묻지 않고 `[알림] 리서치 모드: <모드> (_workspace/00_research/_status.md). 다시 정하려면 이 파일을 지운다.`를 낸다. 다시 정하려면 그 파일을 지운다.

### 5.1 수동 리서치

아래 안내와 파일 목록이 나온다. 파일을 넣고 "완료"라고 답한다.

```
[안내] 아래 이름으로 자료 파일을 넣은 뒤 "완료"라고 답한다. 넣지 않은 카테고리는 생략으로 처리한다.
```

- 단계별 카테고리: 기획 R1·R2·R5, 큰 설계 R3·R4·R5·R6, 작은 설계 R7·R8(파일 이름은 안내 목록 그대로).
- 카테고리마다 무엇을 적는지는 `.novel-studio/agents/domain-researcher.md`에 있다.
- **자료는 그 작품용으로 준비한다.** 다른 작품의 자료를 넣으면 모델이 설정 충돌을 알리고 어느 쪽을 따를지 묻거나(따라 하기: 큰 설계에서 회귀 시점 충돌로 작업을 멈추고 질문), 참고로만 쓴다(P4, smoke-results 2.6 #3). 준비할 시간이 없으면 다른 작품 자료보다 3번(생략)이 낫다.

### 5.2 웹 검색 MCP 서버 등록

이 하네스는 특정 검색 서버를 추천하지 않는다. 이미 쓰는 서버가 있으면 그것을 등록한다(Pi 1.5.2 `pi mcp --help`):

```sh
cd "$D"
pi mcp add -l <이름> --description "web search" -- <실행 명령> [인자...]      # 로컬(stdio) 서버
pi mcp add -l <이름> --url <URL> --bearer-token-env-var <환경 변수 이름>      # 원격(HTTP) 서버
pi mcp list                                                                    # 도구 목록, 실패하면 종료 코드 1
pi mcp remove <이름> -l                                                        # 제거
```

- `-l`은 이 프로젝트의 `.pi/mcp.json`에 쓴다(신뢰한 프로젝트에서만 읽힌다). 빼면 사용자 전역 `~/.pi/agent/mcp.json`이다.
- 로컬 서버의 키는 `--env KEY=VALUE`, 원격 서버의 키는 `--header` 또는 `--bearer-token-env-var`로 준다. OAuth 서버는 등록 뒤 `pi mcp login <이름>`.
- 등록한 뒤 세션을 다시 시작하고 같은 명령을 다시 실행한다. 검색 도구를 찾으면 질문 없이 `mcp` 모드로 자동 리서치를 한다. 조회 도구가 없는 서버면 `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.`가 한 번 나온다.
- L2에서는 자식 프로세스도 `.pi/mcp.json`을 읽어야 하므로 영구 신뢰가 필요하다(4.2).

**P4 시험 기록 (추천 아님, PL2-3)**: P4 Pi L2 스모크는 `duckduckgo-mcp-server` 0.7.0(PyPI, 로컬 stdio, API 키 없음)을 `pi mcp add -l ddg-search --description "web search (DuckDuckGo)" -- uvx --from 'duckduckgo-mcp-server[browser]==0.7.0' duckduckgo-mcp-server`로 등록했다. 검색은 대부분 봇 차단으로 결과가 없었고(시험 7회 중 성공 1회, 한국어 검색은 모두 차단), 리서치는 같은 서버의 조회 도구(`fetch_content`)로 검색 결과 페이지를 직접 읽어 진행됐다. 출처가 좁아진다. 검색 서버 조사는 [로드맵 P6-T08](../../specs/archive/2026-11-20-universal/roadmap.md#p6-후속-단계-out-of-scope-backlog)에서 한다. 상세: [docs/smoke/pi.md 4장](../smoke/pi.md#4-mcp-준비-l2만-phase-4-q4q4-1-d37)

## 6. 업데이트, 제거, 호스트 전환

```sh
node "$NS/tools/ns.ts" update --target "$D"        # install.json 기준으로 다시 설치. 고친 파일은 .new로 남긴다
node "$NS/tools/ns.ts" uninstall --target "$D"     # 설치 파일만 지운다. 원고·설계·_workspace/는 건드리지 않는다
node "$NS/tools/ns.ts" install --host claude-code --target "$D" --switch-host   # 다른 호스트로 바꾼다
```

- 사용자가 고친 설치 파일은 덮어쓰지 않고 옆에 `<파일>.new`를 만든다. `WRITING_RULES.md`는 설치·업데이트·제거 모두 건드리지 않는다.
- 하네스 저장소를 새 버전으로 바꾼 뒤 `update`를 하면 새 버전으로 바뀐다. 장편 연재 중이면 하네스 버전을 함부로 바꾸지 않는다(설치본이 버전을 고정한다, [ADR-0005](../../specs/archive/2026-11-20-universal/decisions/0005-install-model.md)).

## 7. 알려진 제약

| ID | 증상 | 원인 | 영향 | 대응 |
|---|---|---|---|---|
| P3-3 | L0 알림이 나오지 않거나 다른 말로 나온다 | 오케스트레이터가 스킬 머리의 알림을 자주 건너뛴다 | L0로 돈다는 사실을 모를 수 있다 | 4.1. 결과 파일·상태 파일로 확인. `/ns-smell`에서도 같다(S4: 4회 실행 중 0회) |
| PL0-2 | L0에서 회차가 거듭되면 역할 파일 재읽기·역할 시작 선언이 빠진다 | 한 대화에서 역할을 연기하는 L0의 구조 | 역할 격리가 L2보다 약하다 | 회차 단위로 세션을 나눈다(4.1). `/ns-smell`에서도 같다(S4 본 실행: 역할 8개 중 시작 선언 5, 역할 파일 재읽기 3. 산출물 형식과 재진단 셈은 지켰다) |
| SMK-1 | `/ns-polish`가 `/ns-smell`로 걷어 낸 습관(문단 끝 경구 SM-B04, 재진술 SM-C03 등)을 일부 다시 만든다 | polish 교정문이 새 문장을 쓴다. 두 명령은 서로의 산출물을 읽지 않는다 | S4: polish 뒤 5화 중 1화가 다시 `SMELLY` | polish 뒤 `/ns-smell EP001-EP005 --report --redo`로 확인([smell 가이드 8장](../smell.md#8-polish와의-관계)) |
| PL2-1 | L2 자식 프로세스가 모델 이름 모호로 실패 | provider가 여럿 인증된 환경에서 `--model <id>` | 역할이 하나도 돌지 않는다 | `--model <provider>/<id>`로 설치(4.2). `.log` 확인 |
| PL2-2 | 신뢰 전 `/ns-*` 입력이 평문으로 처리된다 | 신뢰 전에는 명령 파일을 불러오지 않는다 | 하네스 절차 밖에서 산출물이 만들어질 수 있다 | 3장. `/ns-` 자동완성 확인 후 시작 |
| PL2-3 | 웹 검색 MCP의 검색이 차단된다 | P4에서 쓴 서버가 검색 결과 페이지를 읽는 방식이라 봇 차단에 걸렸다 | 리서치 출처가 좁아진다 | 다른 검색 서버 사용, 또는 수동 리서치(5장) |
| PL2-4 | L2 오케스트레이터가 가제·컨셉 확인을 건너뛴다 | 모델 판단(1회 관찰) | 바꿀 기회가 뒤로 밀린다 | 결과를 보고 다음 단계 전에 말한다 |
| smoke 3.6 #5 | L2 오케스트레이터가 `/tmp`에 스크립트를 만든다 | 모델 행동 | 프로젝트 밖에 임시 파일이 남는다 | 필요하면 지운다 |
| smoke 3.6 #6 | 실행 중인 `pi -p`를 명령줄로 찾을 수 없다 | Pi가 프로세스 제목을 `pi`로 바꾼다 | 중단한 줄 알았던 프로세스가 남아 파일을 쓸 수 있다 | 8장 |
| PL0-1 | 윤문 후 글자수가 5,000자보다 조금 적을 수 있다 | 원본 윤문의 분량 기준은 상대 변화(±15%)뿐이다(원본 방법론) | 원본 집필 하한 아래 | 필요하면 그 화를 `/ns-polish`로 다시 다듬는다. 원본 기여 후보(P6-T05) |

출처: [smoke-results.md 결함 목록](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#결함-목록-p4-t09), [3.6](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#36-이상-사항과-분류-d28)

## 8. 문제 해결

| 증상 | 확인 | 해결 |
|---|---|---|
| `/ns-` 명령이 없다 | 신뢰했는가(3장), `.pi/prompts/`가 있는가 | 디렉토리에서 `pi`를 다시 실행해 신뢰를 승인한다. 파일이 없으면 `check --target`, 다시 `install` |
| 진행 중인 작업을 멈추고 싶다 (L0, 대화형) | - | `Escape` (Pi 1.6.1 `docs/usage.md`). 방향만 바꾸려면 메시지를 입력하고 `Enter` |
| 단계가 중간에 멈췄다 | `_workspace/_status/<그룹>.md`, 결과 파일 | 같은 명령을 다시 실행한다. 완료된 역할은 건너뛰고 이어 간다. `/ns-create`는 멈춘 화부터, `/ns-polish`는 인자 없이 |
| L2 역할이 실패했다 | `_workspace/_tasks/<그룹>/<역할>.log`, `.exit` | 모델 이름(PL2-1), 신뢰(4.2), `pi`가 `PATH`에 있는지 |
| L2 실행을 멈추고 싶다 | `lsof -d cwd \| grep <소설 디렉토리>` | 찾은 `pi` 프로세스의 pid를 종료하고, 남은 프로세스가 없는지 다시 확인한 뒤 다시 시작한다. `pkill -f <명령줄>`은 잡지 못한다 |
| 리서치 모드를 바꾸고 싶다 | `_workspace/00_research/_status.md` | 그 파일을 지우고 다음 리서치 단계에서 다시 답한다 |
| 결과가 맞는지 모르겠다 | - | `node "$NS/tools/ns.ts" verify-project "$D"` (기본 5화, `--episodes N`) |

## 9. AI 냄새 제거 (`/ns-smell`)

윤문 전에 원고의 AI 문체 습관을 진단하고 걷어 내는 확장 명령이다. 쓰는 법은 [AI 냄새 제거 가이드](../smell.md)에 있다. Pi는 smell 지원 호스트이고 L0(기본)로 실측했다.

```
/ns-smell EP001-EP005 --report     ← 진단만
/ns-smell EP001-EP005              ← 진단 → 교정 → 재진단
/ns-polish EP001-EP005
```

S4 실측 (Pi 1.7.0, 모델 `anthropic/claude-opus-5-5`, L0, 0.1.0 Claude Code 스모크로 쓴 5화 원고(화당 약 7,500자), [스모크 결과 3장](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md#3-pi-l0)):

| 단계 | 결과 |
|---|---|
| `--report` | 4화 `SMELLY`, 1화 `CLEAN`. 원고 무변경. 7분 |
| 본 실행 | 진단 1을 다시 하지 않고 이어 씀. `SMELLY` 4화를 교정 1회로 모두 `CLEAN`. 바뀐 문단 15개, 보존 위반 0([품질 검토](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-quality-review.md)). 5분 |
| 인자 없이 다시 실행 | 할 일 없음 |
| `/ns-polish EP001-EP005` | 5화 완주. smell 산출물은 그대로 |
| `verify-project` | FAIL 0 (smell 규칙 V-X1 ~ V-X3 PASS) |

- L0 알림과 역할 전환 선언은 이 명령에서도 빠질 수 있다(7장 P3-3, PL0-2). 진행은 `smell_plan.md`와 `ep{NNN}/` 보고서로 확인한다.
- 단계마다 맥락이 17만 ~ 21만 토큰까지 쌓였다. 화가 많으면 `/ns-smell EP001-EP003`, 새 세션에서 `/ns-smell EP004-EP005`처럼 나눈다. 같은 명령을 다시 보내도 끝낸 화는 건너뛴다.
- polish 뒤 냄새가 일부 돌아올 수 있다(7장 `SMK-1`).
- 예시 산출물: [examples/mini-novel/_smoke/pi-L0-smell/](../../examples/mini-novel/_smoke/pi-L0-smell/MANIFEST.md)
