# Audit — Phase 3 호스트 로드 실측

> 작업: P3-T02 ~ P3-T06 (plan 3.7, 4.6, 6.1, 6.4, 7.1, 7.4, 8.3), P3-T09 (plan 11.2)
> 위치: 저장소 밖 `~/novels/ns-sandbox/p3/` (`ns build` 출력을 복사하고 git 저장소로 초기화)
> 관련: [host-capabilities.md](host-capabilities.md) (P0-T02 실측 방법 3.2) · [Phase 3 validation](../2026-11-21-phase-3-renderer-adapters/validation.md) V3.6, V4.7, V6.1, V7.1, V11.3

## 1. Pi (P3-T02, 2026-11-21, Pi 1.5.2)

### 1.1 방법

- 픽스처: `node tools/ns.ts build --host pi --out ~/novels/ns-sandbox/p3/pi-load` (L0), 같은 방식으로 `pi-load-l2` (`--level L2`, 모델 없음). 각각 `git init` 후 한 번 커밋했다.
- 판정은 모델의 답이 아니라 Pi의 JSON 이벤트로 한다. `pi -p --no-session --mode json ...`의 첫 `user` 메시지(`message_end`)가 명령·스킬 확장 결과이고, `system` 메시지의 `sections`가 시스템 프롬프트(스킬 목록, 컨텍스트 파일)다. 도구를 끈 상태(`-nt`)에서 확장된 내용이 보이면 Pi가 직접 확장한 것이다(모델이 파일을 읽은 결과가 아니다).
- 스크립트: 저장소 밖 `/tmp/nsprobe/pi-expand.py` (명령 하나를 실행하고 첫 user 메시지, 종료 코드, stderr를 JSON으로 출력한다).
- trust는 실행 단위 옵션 `-a`(이번 실행만 신뢰)와 `-na`(프로젝트 파일 무시)로만 바꿨다. 전역 신뢰 상태는 바꾸지 않았다.

### 1.2 결과

| 항목 | 명령 | 결과 |
|---|---|---|
| 시스템 프롬프트의 스킬 목록 | `pi -p -a --mode json "OK..."` | `sections.skills`에 `ns-bootstrap` ~ `ns-rewrite` 10개. description은 원본 원문. L0, L2 빌드 모두 같음 |
| 컨텍스트 파일 | 같은 실행 | `sections.project_context`에 `AGENTS.md`의 마커 블록 전체. L2 빌드는 "능력 수준: L2 — 역할을 `pi -p` 자식 프로세스로 실행하고..." |
| 명령 12개 확장 | `pi -p -a -nt --mode json "/ns-<name> EP001-EP005"` | 12개 모두 종료 코드 0, stderr 없음. 첫 user 메시지가 명령 파일 본문이고 `$ARGUMENTS`가 `EP001-EP005`로 바뀜. `ns-lint` -> `polish`, `ns-revise` -> `rewrite` 본문 |
| 같은 이름의 스킬과 명령 | 위 실행들 | `ns-create` 스킬(`.pi/skills/`)과 `ns-create` 명령(`.pi/prompts/`)이 함께 있어도 경고 없음. `/ns-create`는 명령으로 확장된다 |
| 스킬 명시 호출 | `pi -p -a -nt --mode json "/skill:ns-create EP001-EP005"` | `<skill name="ns-create" location="...">` 블록으로 스텁 본문이 들어오고, **인자는 스킬 블록 뒤에 따로 붙는다**. 스킬 본문의 `$ARGUMENTS`는 치환되지 않는다 |
| 스킬 경로 안내 | 같은 실행 | Pi가 스킬 블록 앞에 "References are relative to `<.pi/skills/ns-create>`"를 넣는다 |
| trust 없음 | `pi -p -na -nt --mode json "/ns-propose EP001"` | 확장되지 않고 `/ns-propose EP001`이 그대로 전달됨. `AGENTS.md`는 로드됨(H-07과 같음) |
| 경고 | 모든 실행 | stderr 출력 없음 |

### 1.3 결과로 고친 것

- **스킬 스텁의 인자 줄** (1.2의 스킬 명시 호출): Pi 스킬은 `$ARGUMENTS`를 치환하지 않으므로, 스텁에 "사용자가 명령 뒤에 준 인자: $ARGUMENTS"를 넣으면 글자 그대로 남는다. `host.json`에 스킬용 인자 자리표시자 `skillArgsToken`을 따로 두고(명령 파일용 `argsToken`과 구분), Pi는 `null`로 했다. Pi 스킬 스텁에는 인자 줄이 없고, 인자는 Pi가 스킬 뒤에 붙인 것을 모델이 본다. Claude Code·Oh My Pi는 `$ARGUMENTS`로 두고 각 어댑터 실측에서 확인한다.
- **스텁·명령의 본문 경로** (1.2의 스킬 경로 안내): Pi가 "참조는 스킬 디렉토리 기준"이라고 알리므로 `.novel-studio/skills/<name>/SKILL.md`가 `.pi/skills/ns-<name>/` 아래로 해석될 수 있다. 공통 조각(`skill-stub.md`, `alias-stub.md`, `command.md`)의 문구를 "프로젝트 루트(작업 디렉토리)의 `.novel-studio/...`"로 고쳤다. 모든 호스트에 같은 문구다.

### 1.4 남은 확인 (그룹 12)

- trust 승인 화면과 `/ns-` 자동완성 (대화형, 사용자 체크리스트)
- 도구를 켠 실행에서 스텁 -> 본문 읽기, L0 역할 연기, L2 자식 프로세스 실행과 역할 파일 읽기
- `--mode copy` 설치본: 복사된 본문의 `.novel-studio/...` 참조도 스킬 디렉토리 기준으로 해석될 수 있다. 기본값은 `stub`이고, 복사 모드 호스트별 기본값은 P4에서 정한다(ADR-0005)

## 2. Claude Code (P3-T03, 2026-11-21, Claude Code 2.1.330)

### 2.1 방법

- 픽스처: `node tools/ns.ts build --host claude-code --out ~/novels/ns-sandbox/p3/claude-load` (L2), `git init` 후 한 번 커밋.
- 인식 목록: `claude -p --tools "" --output-format stream-json --verbose "OK..."`의 `system/init` 이벤트(`skills`, `slash_commands`, `agents`).
- 명령·스킬 확장: `claude -p --tools "" --session-id <uuid> "/ns-<name> EP001-EP005"`를 실행하고, 세션 기록(`~/.claude/projects/<프로젝트>/<uuid>.jsonl`)의 `isMeta: true` user 메시지(확장된 스킬 본문)를 읽는다. 도구가 없으므로 모델이 파일을 읽어 만든 내용이 아니다. 확장 메시지가 기록되면 실행을 끝냈다(저장소 밖 `/tmp/nsprobe/cc-fast.sh`).
- `@AGENTS.md` import: 도구 없이 "컨텍스트의 AGENTS.md에서 '- 호스트:', '- 능력 수준:' 줄을 인용하라"고 묻는다.

### 2.2 결과

| 항목 | 결과 |
|---|---|
| 스킬 | `init.skills`에 `ns-bootstrap` ~ `ns-rewrite` 10개 |
| 슬래시 명령 | `init.slash_commands`에 스킬 10개 + `ns-lint`, `ns-revise` (`.claude/commands/`) |
| 서브에이전트 정의 | `init.agents` = `claude`, `Explore`, `general-purpose`, `Plan`, `statusline-setup`, `web-fetch`. `ns-` 정의 없음(ADR-0014) |
| 명령 12개 확장 | 12개 모두 `isMeta` user 메시지로 스텁 본문이 들어오고 `$ARGUMENTS`가 `EP001-EP005`로 바뀜. `ns-lint` -> `polish`, `ns-revise` -> `rewrite`. stderr 없음 |
| 스킬 경로 안내 | 확장 메시지 맨 앞에 "Base directory for this skill: `<.claude/skills/ns-create>`". 스텁 문구가 "프로젝트 루트(작업 디렉토리)의 `.novel-studio/...`"라 스킬 디렉토리 기준으로 해석될 여지가 없다(1.3에서 고친 문구) |
| `CLAUDE.md` -> `AGENTS.md` | 도구 없이 `- 호스트: Claude Code`, `- 능력 수준: L2 — 역할을 Agent 도구의 범용 서브에이전트로 실행하고...`를 그대로 인용함. import 동작 |
| 경고 | 없음 |

### 2.3 사용자 환경에 남은 것

- print 모드 실행마다 세션 기록이 `~/.claude/projects/-Users-siabard-novels-ns-sandbox-p3-claude-load/`에 남는다(확장 판정의 근거). 프로젝트 설정·전역 설정은 바꾸지 않았다. 필요 없으면 이 디렉토리를 지워도 된다.

### 2.4 남은 확인 (그룹 12)

- 도구를 켠 실행에서 스텁 -> 본문 읽기, 한 응답 N개 범용 서브에이전트 호출, 서브에이전트가 첫 단계로 역할 파일을 읽는지
- `/ns-` 자동완성 목록 (대화형, 사용자 체크리스트)

## 3. Oh My Pi (P3-T04, 2026-11-21, omp 19.0.1)

### 3.1 조사: `task`·`wait` 도구 (plan 6.1)

방법: `omp -p --no-session "도구를 쓰지 마라. ... 서브에이전트 도구와 대기 도구의 정의를 그대로 옮겨라"` (`~/novels/ns-sandbox/p3/omp-probe/`). 모델이 받은 도구 정의를 옮긴 것이다. 요점:

| 도구 | 인자·동작 |
|---|---|
| `task` | 필수 `context`(공유 문맥 문자열), `tasks[]`. 항목은 필수 `task`(자기 완결 지시), `solutionSpace`(문제의 열린 정도), 선택 `agent`, `name`(CamelCase 32자 이하, 생략하면 자동), `tools`. "Spawn `tasks[]` concurrently; IDs return immediately. Results auto-deliver; NEVER poll." `agent`를 생략하면 기본 `task`(범용, "General-purpose subagent with full capabilities"). 그 밖의 종류: `scout`(읽기 전용), `reviewer`, `security-reviewer`, `sonic` |
| `wait` | 인자 없음. 자기가 시작한 작업의 결과가 올 때까지 막는다. "Wait only when blocked with nothing else to do" |

렌더링(`hosts/oh-my-pi/render/`): L2 `parallel`은 `task` 한 번 호출에 역할 N개를 `tasks`로 넣고(동시 실행), `agent`는 생략(범용, D12), `task` = 작업 지시 전체, `solutionSpace` = "정해진 산출물: 작업 지시의 [출력] 파일", 최상위 `context`는 짧은 공통 문장. 기다릴 것만 남으면 `wait`. `sequential`과 L1은 역할마다 `task`를 따로 호출(`tasks` 1개).

### 3.2 로드 실측 (plan 6.4)

픽스처: `node tools/ns.ts build --host oh-my-pi --out ~/novels/ns-sandbox/p3/omp-load` (L2). 확장 판정은 `omp -p --no-session --mode json --no-tools`의 첫 user 메시지로 한다(Pi와 같은 이벤트 형식). omp의 JSON 이벤트에는 시스템 프롬프트가 없어, 스킬 목록과 컨텍스트 파일은 P0-T02 3.2의 질의 1 방식(도구를 켜고 "도구를 쓰지 마라")으로 확인했다.

| 항목 | 결과 |
|---|---|
| 스킬 | `ns-bootstrap` ~ `ns-rewrite` 10개 (질의 1) |
| 컨텍스트 파일 | `- 호스트: Oh My Pi`, `- 능력 수준: L2 — 역할을 \`task\` 도구의 범용 서브에이전트로...`를 그대로 인용 |
| 명령 12개 (`.omp/prompts/`) | `--no-tools`에서 12개 모두 첫 user 메시지가 명령 파일 본문, `$ARGUMENTS` -> `EP001-EP005`. `ns-lint`·`ns-revise`는 별칭 본문. stderr 경고 없음 |
| 같은 이름의 스킬과 명령 | `/ns-create`는 명령 파일로 확장된다(스킬 래퍼 없음) |
| 스킬 이름 명령 | 명령 파일을 지운 사본(`omp-skillonly`)에서 `/ns-create EP001-EP005`, `/skill:ns-create EP001-EP005`는 `--no-tools`에서 확장되지 않고 글자 그대로 전달된다. P0-T02 결과(H 표 "도구 없이는 확장 안 됨, 모델이 읽어 수행")와 같다 |

결정(Q5, plan 6.3):
- **명령 파일 12개를 유지한다.** 스킬 이름 명령은 Pi·Claude Code처럼 호스트가 확장하는 것이 아니라 모델이 스킬을 읽어 수행하는 것이므로, 인자를 확실히 전달하는 경로는 명령 파일이다. 대화형 `/` 자동완성에 같은 이름이 두 번 보이는지는 print 모드로 확인할 수 없어 사용자 체크리스트(P4-T07)로 넘긴다.
- `skillArgsToken`은 `null`로 했다. 스킬 스텁의 `$ARGUMENTS`는 치환되지 않기 때문이다.

### 3.3 확인하지 못한 것

- **L2 기능 실측.** 위 형식으로 `task`에 2개 작업(각 `sleep 8`)을 넣는 실행이 omp 기본 모델 공급자의 오류로 실패했다: `Google API error (429): Your project has exceeded its monthly spending cap`. 다른 공급자 인증이 없어 바꿔 실행할 수 없었다.
- 대신 쓴 근거: (1) 도구 정의(3.1) (2) P0-T02의 병렬 실측(host-capabilities.md 3.3: `task`로 두 서브에이전트 구간이 겹침). 그래서 기본 수준은 L2로 둔다. 렌더링된 형식(`agent` 생략, `solutionSpace`, `context`)으로 실제 실행하는 확인은 공급자 한도가 풀린 뒤 P4-T07 스모크에서 한다.

## 4. Antigravity CLI (P3-T05, 2026-11-21, agy 1.5.13)

### 4.1 조사: 서브에이전트 도구 (plan 7.1)

방법: `agy --print-timeout 180s -p "도구를 쓰지 마라. ... 서브에이전트 도구 정의를 그대로 옮겨라"`와 "TypeName에 쓸 수 있는 종류 목록" 질의 (`~/novels/ns-sandbox/p3/agy-probe/`). P0 실측 때(1.4.12)와 버전이 달라 다시 확인했다.

| 도구 | 인자·동작 |
|---|---|
| `invoke_subagent` | 필수 `TypeName`, `Role`(2 ~ 5단어 직함), `Prompt`. 선택 `Model`(기본 `inherit`), `Workspace`(기본 `inherit`). "It runs in the background ... and sends you a message when it completes ...; there is no need to poll." |
| `manage_subagents` | `Action`: `list`, `kill`, `kill_all` |
| `define_subagent` | 새 서브에이전트 종류를 `SystemPrompt`로 정의. **쓰지 않는다**(D12, ADR-0014) |
| `TypeName` 종류 (시스템 프롬프트 `<subagents>`) | `self`: 부모의 도구·시스템 프롬프트·모델을 그대로 물려받는 범용 종류. `research`: 읽기 전용. `image-generator` |

기능 실측: 위 형식으로 `invoke_subagent`를 한 응답에서 2번(`TypeName: "self"`, 작업마다 `date; sleep 8; date`) 호출하게 했다. 두 구간 1795264152 ~ 1795264160이 같다(병렬). 부모는 셸 폴링 없이 완료 메시지를 받은 뒤 끝냈다(stream-json의 도구 단계는 `invoke_subagent` 2회뿐).

렌더링(`hosts/antigravity/render/`): L2 `parallel`은 한 응답에서 `invoke_subagent` N회(`TypeName: "self"`, `Role` = 역할 이름, `Prompt` = 작업 지시 전체, `Model`·`Workspace` 생략), N개의 완료 메시지를 모두 받을 때까지 대기, 상태 확인은 `manage_subagents list`. `sequential`과 L1은 하나씩.

### 4.2 로드 실측 (plan 7.4)

픽스처: `node tools/ns.ts build --host antigravity --out ~/novels/ns-sandbox/p3/agy-load` (L2). 확장 판정은 `agy --output-format stream-json -p "/ns-<name> EP001-EP005"`의 `init.expanded_commands`다. 호스트가 그 명령을 무엇으로 확장했는지 적는 필드다.

| 항목 | 결과 |
|---|---|
| 스킬 위치 | 1.5.13에서도 `.agent/skills/` 인식 |
| 스킬 12개 확장 | 12개 모두 `expanded_commands: [{"name": "ns-<name>", "type": "skill"}]` (별칭 `ns-lint`, `ns-revise` 포함). 확인 후 실행을 끊었으므로 stderr의 `error: interrupted`는 그 결과다 |
| 스텁 -> 본문 | `/ns-create EP001-EP005`를 끝까지 실행한 경우 첫 파일 읽기가 `.novel-studio/protocol/capabilities.md`, `.novel-studio/skills/create/SKILL.md`였다(스텁의 지시대로 본문을 읽음) |
| 스킬 인자 | 임시 프로브 스킬(본문에 `TOKEN=$ARGUMENTS`)로 `/ns-argprobe EP001-EP005`: 도구 단계 0회, 답 `TOKEN=$ARGUMENTS` / `USER_ARGS=EP001-EP005`. 인자는 전달되지만 `$ARGUMENTS`는 치환되지 않는다. 그래서 `skillArgsToken: null`이다. 프로브 스킬은 확인 후 지웠다 |
| 스킬 목록·컨텍스트 | 질의 1 방식: 스킬 `ns-*` 12개(+ 호스트 내장 `run-workflow`, `swarm_monitor`, `swarm_pane`), `- 호스트: Antigravity`, `- 능력 수준: L2 — ...` 인용 |
| `GEMINI.md` | 만들지 않는다. `AGENTS.md`로 충분하다(위 인용) |

### 4.3 IDE 확인 (사용자 체크리스트, P4-T07로 넘김)

- IDE `/` 자동완성에 `ns-` 스킬 12개가 보이는지, 별칭 스킬 description이 자동 선택을 방해하지 않는지
- IDE에서 L2 `invoke_subagent` 병렬 실행(P0 IDE 실측에는 `swarm`도 보였다. 렌더링은 `invoke_subagent`만 쓴다)

## 5. Generic (P3-T06, 2026-11-21) — OpenCode 2.2.7 참고 실측 (Tier 3, 보장 없음)

- 픽스처: `node tools/ns.ts build --host generic --out ~/novels/ns-sandbox/p3/generic-load` (L0 전용).
- 질의 1 방식(`opencode run "도구를 쓰지 마라. ... JSON 하나로만"`, 기본 모델 `tidepool-alpha-free`, 응답까지 약 3분 30초):
  - 스킬: `ns-bootstrap` ~ `ns-rewrite` 10개가 사용자 전역 스킬들과 함께 보임(`.agents/skills/`)
  - `- 호스트: Generic (AGENTS.md)`, `- 능력 수준: L0 — 서브에이전트 없이 이 에이전트가 역할을 차례로 수행한다.` 인용
- 명령 파일은 만들지 않는다. 자연어 호출 안내는 `AGENTS.md` 블록의 호스트 안내(`hosts/generic/notes.md`)에 있다.
- 실행(스텁 -> 본문 읽기, L0 역할 연기)은 확인하지 않았다. Tier 3 전용 어댑터는 P6-T03이다.

## 6. 인자 전달 요약 (P3-T09, plan 11.2)

`/ns-create EP001-EP005`(와 나머지 11개 명령)의 인자가 호스트가 확장한 내용에 들어 있는지를 도구를 끈 상태의 기록으로 확인했다. 픽스처는 `ns build` 출력이다. 빈 디렉토리 `install` 결과와 바이트 단위로 같으므로(`tools/test/install.test.ts`, D1) 따로 `install`하지 않았다.

| 호스트 | 경로 | 인자 | 근거 |
|---|---|---|---|
| Pi 1.5.2 (Tier 1) | `.pi/prompts/ns-<name>.md` -> `/ns-<name>` | `$ARGUMENTS` -> `EP001-EP005` (12개) | 1.2 |
| Pi 1.5.2 | `/skill:ns-<name>` | 스킬 블록 뒤에 따로 붙음 (`$ARGUMENTS` 미치환 -> 스텁에 인자 줄 없음) | 1.2, 1.3 |
| Claude Code 2.1.330 (Tier 1) | 스킬 이름 `/ns-<name>`, 별칭 `.claude/commands/` | `$ARGUMENTS` -> `EP001-EP005` (12개) | 2.2 |
| Oh My Pi 19.0.1 (Tier 2) | `.omp/prompts/ns-<name>.md` | `$ARGUMENTS` -> `EP001-EP005` (12개) | 3.2 |
| Antigravity CLI 1.5.13 (Tier 2) | 스킬 이름 `/ns-<name>` (별칭 스킬 포함) | 전달됨, `$ARGUMENTS` 미치환 (스텁에 인자 줄 없음) | 4.2 |
| Generic | 없음 (자연어 요청) | 해당 없음 | 5장 |
