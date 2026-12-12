# 호스트 가이드: Claude Code

> 등급: **Tier 1** (원본 하네스와의 회귀 기준). 실측: Claude Code 2.1.330 (P4 스모크, 2026-11-23 ~ 24). 2026-11-26 확인 버전은 2.1.331이며 다시 실측하지 않았다.
> 근거: [smoke-results.md 1장](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#1-claude-code-l2), [render-equivalence-claude-code.md](../../specs/archive/2026-11-20-universal/audit/render-equivalence-claude-code.md), [ADR-0014](../../specs/archive/2026-11-20-universal/decisions/0014-role-definition-delivery.md). 다른 호스트: [호스트 비교](README.md)

## 1. 요약

| 항목 | 값 |
|---|---|
| 기본 능력 수준 | **L2** (Agent 도구의 범용 서브에이전트를 병렬로 호출). L1·L0로 낮출 수 있다 |
| 스킬 | `.claude/skills/ns-<이름>/SKILL.md` 11개 (스킬 이름이 곧 명령. 원본 명령 10개와 확장 `ns-smell`) |
| 명령 | `/ns-propose` 등 11개 + 별칭 `/ns-lint`, `/ns-revise`(`.claude/commands/`) |
| 컨텍스트 파일 | `CLAUDE.md` 블록(`@AGENTS.md` 한 줄) + `AGENTS.md` 블록. Claude Code는 `AGENTS.md`를 직접 읽지 않아 `CLAUDE.md`가 불러온다 |
| 웹 검색·조회 | `WebSearch` 있음, 웹 조회 도구 없음 -> 리서치 모드 `search-only` (2.1.322·2.1.330 실측) |
| 검증 범위 | L2로 골든 경로 5화 완주, `verify-project` PASS. 원본 하네스 기준선과 판정·산출물 구조 비교, `rewrite` 비교 |

## 2. 설치

```sh
NS=~/tools/awesome-novel-studio          # 하네스 저장소 사본 (서브모듈은 없어도 된다)
D=~/novels/my-novel
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host claude-code --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
```

생기는 파일: `.novel-studio/`, `.claude/skills/ns-*` 11개, `.claude/commands/ns-lint.md`·`ns-revise.md`, `CLAUDE.md`, `AGENTS.md`, `WRITING_RULES.md`. 역할을 Claude Code 서브에이전트로 등록하지 않으므로 `.claude/agents/`는 만들지 않는다(ADR-0014).

**기존 `CLAUDE.md`가 있을 때** ([ADR-0013](../../specs/archive/2026-11-20-universal/decisions/0013-install-layout-single-host.md)):

- 설치는 `CLAUDE.md`에 마커 블록(`<!-- novel-studio:begin -->` ~ `end`)만 더하고 블록 밖은 바이트 그대로 둔다.
- 블록 밖에 내용(원본 하네스 시절의 집필 규칙 등)이 있으면 `WRITING_RULES.md`를 만들지 않는다. 그때 하네스는 `CLAUDE.md`를 집필 규칙으로 **읽기만** 한다. 설치가 규칙을 `WRITING_RULES.md`로 옮기기를 권하는 안내를 낸다. 옮기면 `novel-config.md`의 `writing_rules`도 `WRITING_RULES.md`로 고친다.

## 3. 처음 실행

소설 디렉토리에서 `claude`를 실행하고 `/ns-`를 입력하면 명령이 보인다. 0.2.0 설치 파일 기준 13개다(원본 명령 10개, 별칭 2개, 확장 `/ns-smell`). P4 사용자 확인 U1은 0.1.0의 12개였고, 0.2.0 자동완성 화면은 확인하지 않았다. 명령 뒤에 인자를 붙인다: `/ns-create EP001-EP005`.

**`/ns-smell`은 설치되지만 이 하네스의 smell 지원 대상이 아니다.** 원본 하네스가 Claude Code용이라 Claude Code에서의 AI 냄새 제거는 검증하지 않았다. S3에서 스킬 로드, 인자 전달, 자연어 트리거, 실행 시작만 확인했고 5화 완주 스모크는 하지 않았다. smell은 [Pi](pi.md#9-ai-냄새-제거-ns-smell)나 [Oh My Pi](oh-my-pi.md#9-ai-냄새-제거-ns-smell)에서 쓴다([AI 냄새 제거 가이드](../smell.md)).

## 4. 능력 수준과 저하 동작

### 4.1 L2 (기본)

역할마다 Agent 도구의 범용 서브에이전트(`general-purpose`)를 띄우고, 작업 지시의 첫 문단에서 `.novel-studio/agents/<역할>.md`를 읽게 한다. 원본은 역할을 등록 서브에이전트로 불렀다. P4에서 이 방식의 판정·산출물은 기준선과 같은 구조였고(윤문 30/30, 재작성 6/6 역할이 첫 단계로 역할 파일을 읽음), 기준선보다 나빠진 근거가 없었다(smoke-results 1.5, 1.7).

- **병렬 호출의 자동 백그라운드 (smoke-results 1.6 #7)**: 2.1.330은 한 응답에서 Agent를 여러 개 부르면 `run_in_background`를 지정하지 않아도 백그라운드로 돌리고("Async agent launched successfully"), 끝나면 알림으로 이어 간다. 원본 하네스에서도 같았고 결과 파일과 대기 동작에는 차이가 없었다. 진행 중에는 화면 출력이 적을 수 있다.

### 4.2 수준 낮추기

```sh
node "$NS/tools/ns.ts" install --host claude-code --target "$D" --level L1     # 순서대로 호출
node "$NS/tools/ns.ts" install --host claude-code --target "$D" --level L0     # 서브에이전트 없이
```

낮춘 수준에서는 서브에이전트 호출이 있는 스킬을 시작할 때 아래 알림이 한 번 나온다. 결과 파일과 판정 기준은 같다.

```
[알림] 이 설치는 능력 수준 L1에서 실행한다. 원본에서 동시에 실행하던 역할을 순서대로 실행하므로 시간이 더 걸릴 수 있다. 결과 파일과 판정 기준은 같다.
[알림] 이 설치는 능력 수준 L0에서 실행한다. 원본에서 여러 에이전트가 나눠 맡던 역할을 한 에이전트가 차례로 수행하므로 시간이 더 걸리고, 한 대화에 작업 맥락이 쌓인다. 결과 파일과 판정 기준은 같다. 긴 작업은 회차 단위로 세션을 나누어 진행하기를 권한다.
```

Claude Code에서 L1·L0는 실측하지 않았다(L0의 일반적 성질은 [Pi 가이드 4.1](pi.md#41-l0-기본)).

## 5. 웹 리서치

`WebSearch`는 있고 웹 조회 도구가 없어 리서치 모드는 `search-only`로 정해진다. 질문 없이 자동 리서치를 하되 검색 결과의 스니펫만 쓴다. 시작할 때 아래 알림이 한 번 나오게 되어 있다:

```
[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.
```

- **알림이 안 보일 수 있다 (CC-2)**: P4에서 이 알림은 4회 중 1회만 나왔다. 오케스트레이터가 자기 말로 바꾸거나 건너뛴다. 리서치 모드는 `_workspace/00_research/_status.md`의 `mode:` 줄로 확인한다. 리서치 보고서에도 리서치 모드가 적힌다.
- 웹 조회까지 쓰려면 조회 도구를 주는 MCP 서버를 등록한다. 이 하네스는 특정 서버를 추천하지 않는다(Claude Code 2.1.330 `claude mcp add --help`):

```sh
claude mcp add --transport http <이름> <URL>                          # 원격(HTTP) 서버. 인증 헤더는 --header
claude mcp add <이름> -e <KEY>=<값> -- <실행 명령> [인자...]           # 로컬(stdio) 서버
claude mcp list
```

범위는 `-s local`(기본값, 이 프로젝트에서 나만), `-s project`, `-s user`다. 등록 뒤 세션을 다시 시작한다. 이미 `search-only`가 기록되었으면 `_workspace/00_research/_status.md`를 지워야 다시 점검한다.

## 6. 업데이트, 제거, 호스트 전환

```sh
node "$NS/tools/ns.ts" update --target "$D"
node "$NS/tools/ns.ts" uninstall --target "$D"     # 설치 파일만 지운다. 원고는 그대로
node "$NS/tools/ns.ts" install --host pi --target "$D" --switch-host
```

- `uninstall`은 `CLAUDE.md`·`AGENTS.md`에서 마커 블록만 지운다. 블록 밖에 내용이 없던 파일은 파일째 지운다(2026-11-26 확인).
- 사용자가 고친 설치 파일은 덮어쓰지 않고 `<파일>.new`를 만든다. `WRITING_RULES.md`는 건드리지 않는다.

## 7. 원본 하네스(Claude 플러그인)에서 옮겨 올 때

| 원본 | 이 하네스 |
|---|---|
| 플러그인으로 설치 | 소설 디렉토리마다 `ns install --host claude-code` (하네스 버전이 소설 디렉토리에 고정된다, [ADR-0005](../../specs/archive/2026-11-20-universal/decisions/0005-install-model.md)) |
| `/propose`, `/create` 등 (플러그인 형식 `/novel-studio:propose`) | `/ns-propose`, `/ns-create` 등 ([ADR-0011](../../specs/archive/2026-11-20-universal/decisions/0011-slash-command-ns-prefix.md)). 대응표는 [README_KO.md](../../README_KO.md#원본-명령과-ns--명령) |
| 집필 규칙 `CLAUDE.md` | 그대로 읽힌다(2장). 새 작품은 `WRITING_RULES.md` |
| 산출물(`design/`, `episode/`, `revision/`, `_workspace/`, `novel-config.md`) | 같은 경로·형식. 이어서 쓸 수 있다. 이 하네스는 `_workspace/_status/`, `_replies/` 같은 기록 파일을 더 만든다 |

원본 플러그인과 이 하네스를 한 디렉토리에서 함께 켜 두는 경우는 실측하지 않았다. 명령 이름은 겹치지 않지만, 같은 작업을 두 하네스가 나눠 하지 않도록 한쪽만 쓴다.

## 8. 알려진 제약

| ID | 증상 | 원인 | 영향 | 대응 |
|---|---|---|---|---|
| CC-2 | `search-only` 알림이 나오지 않는다 | 오케스트레이터가 리서치 고정 문구를 바꾸거나 건너뛴다(프로토콜 문구 보강 뒤에도 4회 중 1회) | 스니펫만으로 리서치한다는 사실이 화면에 안 보일 수 있다 | `_workspace/00_research/_status.md`와 보고서의 리서치 모드 표기로 확인(5장) |
| 1.6 #7 | 병렬 역할이 백그라운드로 돌고 완료 알림으로 이어진다 | Claude Code 2.1.330 동작 | 없음(결과 같음). 진행 중 화면 출력이 적다 | 기다린다 |
| 1.6 #6 | 진행 문구가 도중에 영어로 바뀔 때가 있다 | 모델 행동 (결함 아님) | 없음. 산출물은 한국어 | - |

출처: [smoke-results.md 결함 목록](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#결함-목록-p4-t09), [1.6](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#16-이상-사항과-분류-d28)

## 9. 문제 해결

| 증상 | 확인 | 해결 |
|---|---|---|
| `/ns-` 명령이 없다 | `.claude/skills/ns-*`가 있는가, 소설 디렉토리에서 실행했는가 | `check --target`, 다시 `install` |
| 하네스 안내를 모르는 것 같다 | `CLAUDE.md`에 `@AGENTS.md` 블록이 있는가 | 블록이 손상되었으면 설치가 실패하고 알린다. 마커를 고친 뒤 `update` |
| 단계가 중간에 멈췄다 | `_workspace/_status/<그룹>.md` | 같은 명령을 다시 실행한다(완료된 역할은 건너뛴다) |
| 결과가 맞는지 모르겠다 | - | `node "$NS/tools/ns.ts" verify-project "$D"` |
