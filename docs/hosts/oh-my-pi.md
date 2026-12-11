# 호스트 가이드: Oh My Pi

> 등급: **Tier 2**. **검증 범위는 축약 스모크다**: 기획(`/ns-propose`)과, Claude Code 실행의 설계 산출물 위에서 1화 집필(`/ns-create EP001`)·윤문(`/ns-polish EP001`)만 실행했다. 5화 전체 경로는 실행하지 않았다. 실측: Oh My Pi 19.1.1 (2026-11-24, 2026-11-26 버전 같음).
> 근거: [smoke-results.md 4장](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#4-oh-my-pi-l2-tier-2-축약), [docs/smoke/oh-my-pi.md](../smoke/oh-my-pi.md), [p3-host-load.md](../../specs/archive/2026-11-20-universal/audit/p3-host-load.md). 다른 호스트: [호스트 비교](README.md)

## 1. 요약

| 항목 | 값 |
|---|---|
| 기본 능력 수준 | **L2** (`task` 도구의 기본 에이전트를 병렬로 호출). L1·L0로 낮출 수 있다 |
| 스킬 | `.omp/skills/ns-<이름>/SKILL.md` 10개. Oh My Pi는 Pi의 `.pi/`를 읽지 않는다 |
| 명령 | `.omp/prompts/ns-<이름>.md` 12개 -> `/ns-propose` 등 10개 + 별칭 `/ns-lint`, `/ns-revise` |
| 컨텍스트 파일 | `AGENTS.md` (마커 블록) |
| 웹 검색·조회 | 내장 `web_search` 있음(설정 `web_search.enabled = true`). 리서치 모드 `web`(URL 조회는 `read`) -> 질문·알림 없이 자동 리서치 |
| 검증 범위 | 축약 스모크(위). `verify-project --episodes 1` PASS 22. 집필·윤문의 병렬 그룹이 실제로 겹쳐 실행됨을 확인 |

## 2. 설치

```sh
NS=~/tools/awesome-novel-studio          # 하네스 저장소 사본 (서브모듈은 없어도 된다)
D=~/novels/my-novel
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host oh-my-pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
```

생기는 파일: `.novel-studio/`, `.omp/skills/ns-*` 10개, `.omp/prompts/ns-*.md` 12개, `AGENTS.md`, `WRITING_RULES.md`. `.pi/`, `.agents/`, `.claude/`는 만들지 않는다.

## 3. 처음 실행

소설 디렉토리에서 `omp`를 실행하고 `/ns-`를 입력하면 12개가 한 번씩 보인다(P4 사용자 확인 O1. P3에서 우려한 스킬 이름과 명령 파일의 중복 표시는 19.1.1에서 나타나지 않았다).

- P4 스모크는 print 모드(`omp -p --mode json --auto-approve`, 같은 단계의 다음 턴은 `-c`)로 실행했다. 대화형 첫 실행에서 승인 화면이 나오는지는 확인하지 않았다.
- 공급자는 P4에서 Claude(`anthropic` / `claude-opus-5-5`, 기본값)였다. `omp login`으로 공급자에 로그인하고, 모델은 `--model`로 고를 수 있다(`omp --help`).

## 4. 능력 수준과 저하 동작

### 4.1 L2 (기본)

역할마다 `task` 도구의 기본(범용) 에이전트를 쓴다. 다른 에이전트 종류(`scout` 등)를 지정하지 않고, 작업마다 첫 문단에서 `.novel-studio/agents/<역할>.md`를 읽게 한다. P4 관찰:

- 병렬 그룹은 `task` 한 번 호출에 작업 여러 개로 들어갔다: 집필 1단계 2개, 윤문 1단계 4개. 작업들이 모두 실행 중이 된 뒤 첫 작업이 끝나, 실제로 겹쳐 실행됐다.
- 기다릴 때는 `wait` 도구를 썼고 셸 폴링은 없었다.
- 판정: 집필 EP001 PASS(REWRITE 1), 윤문 EP001 PASS(REVISE 1).

### 4.2 수준 낮추기

```sh
node "$NS/tools/ns.ts" install --host oh-my-pi --target "$D" --level L1     # 또는 L0
```

낮춘 수준에서는 서브에이전트 호출이 있는 스킬을 시작할 때 저하 알림이 한 번 나온다(문구는 [Claude Code 가이드 4.2](claude-code.md#42-수준-낮추기)와 같다). Oh My Pi에서 L1·L0는 실측하지 않았다.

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
| 검증 범위 | 5화 전체 경로, 큰 설계·작은 설계(핸드오프가 있는 설계 그룹), `rewrite`는 Oh My Pi에서 실행하지 않았다 | 문제가 생기면 [Pi L0](pi.md)나 [Claude Code](claude-code.md)로 바꿔 진행할 수 있다(`install --switch-host`, 산출물은 그대로) |
| MCP 등록 | CLI 명령 미확인 (5장) | 내장 `web_search`를 쓴다 |
| O1 | (해소) `/ns-` 자동완성 중복 표시 우려는 19.1.1에서 나타나지 않았다 | - |

## 8. 문제 해결

| 증상 | 확인 | 해결 |
|---|---|---|
| `/ns-` 명령이 없다 | `.omp/prompts/`, `.omp/skills/`가 있는가. Pi용으로 설치하지 않았는가(`.pi/`는 읽지 않는다) | `install --host oh-my-pi`로 다시 설치(다른 호스트가 있으면 `--switch-host`) |
| 단계가 중간에 멈췄다 | `_workspace/_status/<그룹>.md` | 같은 명령을 다시 실행한다 |
| 결과가 맞는지 모르겠다 | - | `node "$NS/tools/ns.ts" verify-project "$D"` |
