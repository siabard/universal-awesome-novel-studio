# Audit — 호스트 능력 실측

> 작업: P0-T02 (plan 그룹 2) · 실측일: 2026-11-20 · 실측 머신: macOS (arm64), 개발 머신
> 관련: [tech_stack.md 5장](../tech_stack.md) · [Phase 0 plan](../2026-11-20-phase-0-restructure-audit/plan.md) · [Antigravity IDE 체크리스트](antigravity-checklist.md)

## 1. 요약 매트릭스

표기: **확인** = 실행해서 관찰함, **문서** = 호스트 문서로만 확인함, **미확인** = 확인하지 못함.

| 항목 | Claude Code | Pi | Oh My Pi | Antigravity (CLI `agy`) | OpenCode (참고, Tier 3) |
|---|---|---|---|---|---|
| 버전 | 2.1.322 | 1.5.2 | 19.0.1 | 1.4.12 | 2.2.7 |
| 실측 주체 | 에이전트 | 에이전트 | 에이전트 | 에이전트 (CLI), 사용자 (IDE, [체크리스트](antigravity-checklist.md), 2026-11-20) | 에이전트 |
| 컨텍스트 파일 | `CLAUDE.md` 확인. `AGENTS.md`는 읽지 않음 확인. `@AGENTS.md` import 동작 확인 | `AGENTS.md` 확인 (`CLAUDE.md`와 함께 있으면 `CLAUDE.md`는 로드되지 않음) | `AGENTS.md` 확인 | `AGENTS.md`, `GEMINI.md` 확인 | `AGENTS.md` 확인 |
| 프로젝트 스킬 위치 | `.claude/skills/` 확인 | `.pi/skills/`, `.agents/skills/` 확인 | `.omp/skills/`, `.agents/skills/`, `.claude/skills/`, `.agent/skills/`, `.opencode/skills/` 확인. **`.pi/skills/`는 인식 안 함** | `.agent/skills/`, `.agents/skills/` 확인 | `.opencode/skills/`, `.agents/skills/`, `.claude/skills/` 확인 |
| 스킬 명시 호출 | `/ns-probe-claude` 네이티브 확장 확인 (도구 없이) | `/skill:ns-probe-pi` 네이티브 확장 확인 (도구 없이, trust 필요) | `/skill:<name>`, `/<name>`, 자연어 모두 동작 확인. 단 도구 없이는 확장 안 됨 (모델이 읽어 수행) | `/<name>` 네이티브 확장 확인 (도구 호출 0회) | `skill` 도구로 수행 확인 |
| 프로젝트 명령 위치 | `.claude/commands/` 확인 (스킬 이름도 명령) | `.pi/prompts/` 확인 | `.omp/prompts/`, `.omp/commands/`, `.claude/commands/`, `.agents/commands/` 확인 | CLI print 모드에서는 명령 파일(`.agent/workflows/` 등)의 네이티브 확장 없음 (모델이 파일을 찾아 수행) 확인. **IDE는 `.agent/workflows/`를 `/` 자동완성에 표시**하고 실행함 확인 (도구 단계가 보임, `run_workflow` 도구 추정). `.agents/commands/`는 IDE 자동완성에 없음 | `run` 모드에서는 네이티브 확장 없음 확인. TUI 미확인 |
| `ns-` 하이픈 이름 | 사용 가능 확인 | 사용 가능 확인 | 사용 가능 확인 | 사용 가능 확인 | 사용 가능 확인 |
| 명령 인자 전달 | `$ARGUMENTS` 확인 | `$ARGUMENTS` 확인 | `$ARGUMENTS` 확인 | 해당 없음 (스킬 사용) | 미확인 |
| 서브에이전트 | `Agent` 도구, **병렬 확인** (L2) | **없음** 확인 (L0) | `task`/`wait` 도구, **병렬 확인** (L2) | `invoke_subagent`/`manage_subagents` 도구, **병렬 확인** (L2, 비동기) | `subagent` 도구 (병렬 미확인) |
| 웹 검색 | `WebSearch` 있음 확인. **`WebFetch` 없음** 확인 | 없음 확인 | `web_search` 확인 | `search_web` 확인 | `websearch`, `webfetch` 확인 |
| 내용 검색·파일 탐색 도구 | **`Grep`, `Glob` 없음** 확인 (Bash로 수행) | 없음 (bash로 수행) 확인 | `grep`, `glob` 확인 | 없음 (`run_command`로 수행) 확인 | `grep`, `glob` 확인 |
| 셸 실행 | `Bash` 확인 | `bash` 확인 | `bash` 확인 | `run_command` 확인 | `shell` 확인 |
| 사용자 질문 도구 | `AskUserQuestion` print 모드에서 없음 확인 (대화형 미확인) | 없음 | 미확인 | `ask_question` 확인 | `question` 확인 |
| 에이전트 팀 | `TeamCreate`/`TaskCreate`/`TaskOutput` **없음** 확인 (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`에서도 없음, print 모드). `SendMessage`는 있음 | 없음 | 없음 | 없음 | 없음 |
| MCP | `claude mcp` 확인 | 내장 확인 (`pi mcp`). 사용자 `~/.pi/agent/mcp.json`, trust된 프로젝트의 `.pi/mcp.json` (문서, `pi mcp --help`) | 설정 `mcp.enableProjectConfig = true` 확인. 프로젝트 파일 이름은 미확인 (`mcp.json` 또는 `.mcp.json` 추정) | `agy mcp add/list/remove` 확인. 프로젝트 범위 옵션이 없어 사용자 전역 설정만 있음. IDE 설정 메뉴는 사용자가 찾지 못함 | `opencode mcp` 확인 |
| 프로젝트 신뢰 | print 모드에서 승인 절차 없음 확인 | **필요** 확인: 미승인(`-na`) 시 프로젝트 스킬·명령 미로드, `AGENTS.md`는 로드 | 승인 절차 없이 프로젝트 스킬 로드 확인 | 승인 절차 없이 로드 확인 (print 모드) | 승인 절차 없이 로드 확인 |
| 기본 능력 수준 (실측 근거) | L2 | L0 | L2 | L2 | (L1 이상 추정) |

## 2. 헌장과 다른 점 (tech_stack.md 5장 대비)

| ID | 헌장(실측 전) | 실측 결과 | 영향 |
|---|---|---|---|
| H-01 | Oh My Pi: "Pi 파생"이며 어댑터가 Pi 어댑터에 의존 (roadmap P3-T04) | Oh My Pi는 `.pi/skills/`, `.pi/prompts/`를 **읽지 않는다**. `.omp/` 또는 `.agents/`, `.claude/`를 읽는다 | P3-T04 어댑터는 Pi 어댑터를 재사용할 수 없다. `.omp/skills/`, `.omp/prompts/`를 쓰는 별도 어댑터가 필요하다 |
| H-02 | Antigravity: 기본 능력 L0 기대, 명령은 `.agent/workflows/` | CLI는 **L2**다(병렬 서브에이전트). CLI print 모드는 명령 파일을 확장하지 않지만 **스킬 이름 `/ns-<name>`은 네이티브로 확장**한다 | Antigravity의 슬래시 진입점은 Claude Code처럼 "스킬 이름 = 명령"으로 한다. workflows는 IDE 체크리스트 결과를 보고 결정한다 |
| H-03 | Generic: `.agents/skills/` | `.agents/skills/`는 Claude Code를 **제외한 모든 호스트**(Pi, Oh My Pi, Antigravity, OpenCode)가 읽는다 | 설치 레이아웃을 단순화할 여지가 있다: 비 Claude 호스트는 `.agents/skills/ns-<name>/` 한 곳에 둔다. P3에서 결정한다(한 디렉토리에 여러 호스트를 설치할 때 중복 인식 위험도 함께 검토) |
| H-04 | Claude Code: 원본이 "Claude Code 내장 Grep 도구"를 강제 (claude-dependencies F-03) | Claude Code 2.1.322에는 **`Grep`, `Glob` 도구가 없다** (Bash로 수행) | 원본의 Grep 강제 지시는 **현재 Claude Code에서도** 그대로는 실행할 수 없다. F-03의 중립화(검색 카운트 연산 정의)는 Claude Code에도 필요하다 |
| H-05 | Claude Code: 에이전트 팀은 실험 기능이라 쓰지 않음 (원본은 사용) | `TeamCreate`, `TaskCreate`, `TaskOutput`이 **실험 플래그를 켜도 없다** (print 모드) | **P0-T06 기준선 위험**: 원본 `design-big`·`design-small`을 현재 Claude Code에서 그대로 실행하지 못할 수 있다. 대화형 모드에서 다시 확인해야 한다 (기준선 RUNBOOK의 사전 점검에 넣는다) |
| H-06 | Claude Code 웹 검색: `WebSearch`/`WebFetch` 내장 | `WebSearch`만 있고 `WebFetch`는 없다 | 원본 `domain-researcher`의 "WebFetch로 심층 수집"은 현재 Claude Code에서도 동작하지 않는다. 리서치 폴백(P2-T09)에 "검색만 가능, 조회 불가" 단계를 넣는다 |
| H-07 | Pi: 프로젝트 파일 사용 시 trust 필요 | 확인됨. 단 `AGENTS.md`는 trust 없이 로드된다 | 설치 후 안내 문구: trust 승인 전에는 `/ns-*` 명령과 스킬이 동작하지 않음. `AGENTS.md`에 이 사실을 적어 두면 미승인 상태에서도 모델이 안내할 수 있다 |

### 2.1 Antigravity IDE 실측 결과 (사용자, 2026-11-20)

| # | 항목 | 결과 |
|---|---|---|
| 1 | `/` 자동완성 | `ns-cmd-agent`, `ns-probe-agent`, `ns-probe-agents` (`.agent/workflows/`, `.agent/skills/`, `.agents/skills/`) |
| 2 | `/ns-cmd-agent EP001-EP005` | `NSPROBE-CMD-AGENTWF EP001-EP005`, 응답 전 도구 단계가 보임 |
| 3 | `/ns-probe-agent` | `NSPROBE-SKILL-AGENT`, 도구 단계가 보임 |
| 4 | `/ns-probe-agents` | `NSPROBE-SKILL-AGENTS`, 도구 단계가 보임 |
| 5 | 인식 목록 | 컨텍스트 `AGENTS.md`, `GEMINI.md`. 스킬 `ns-probe-agent`, `ns-probe-agents`. 도구는 CLI와 같고 IDE에만 `run_workflow`, `swarm`, `search_marketplace`, `list_plugin_accounts`가 더 있음 |
| 6 | MCP 설정 메뉴 | 찾지 못함 (macOS). 에이전트가 CLI로 확인: `agy mcp`는 사용자 전역 설정만 지원 |
| 7 | Rules / Workflows 메뉴 | 찾지 못함 (macOS). 에이전트가 CLI로 확인: 규칙은 frontmatter `trigger: always_on`이 있어야 로드됨 (`.agent/rules/`, `.agents/rules/` 모두). workflows는 1번에서 인식 확인 |

해석:
- IDE와 CLI 모두 스킬 이름 `/ns-<name>`이 동작한다. 그래서 Antigravity의 슬래시 진입점은 스킬로 통일한다(tech_stack 5장).
- IDE에서 스킬·명령 실행 시 도구 단계가 보인 것은 CLI print 모드(스킬 실행 시 도구 0회)와 다르다. 결과는 같으므로 설계에 영향은 없다.

## 3. 실측 방법

### 3.1 픽스처 (`~/novels/ns-sandbox/host-probe/`, 저장소 밖)

`general/` (git 저장소로 초기화):
- 스킬: 후보 위치마다 이름이 다른 스킬을 둔다. 본문은 "`NSPROBE-SKILL-<X>`만 답하라"이다.
  - `.claude/skills/ns-probe-claude`, `.pi/skills/ns-probe-pi`, `.agents/skills/ns-probe-agents`, `.agent/skills/ns-probe-agent`, `.omp/skills/ns-probe-omp`, `.opencode/skills/ns-probe-opencode`, `.gemini/skills/ns-probe-gemini`
- 명령: 본문은 "`NSPROBE-CMD-<X> $ARGUMENTS`만 답하라"이다.
  - `.claude/commands/ns-cmd-claude.md`, `.pi/prompts/ns-cmd-pi.md`, `.agents/commands/ns-cmd-agents.md`, `.agent/workflows/ns-cmd-agent.md`, `.omp/prompts/ns-cmd-omp.md`, `.omp/commands/ns-cmd-ompc.md`, `.opencode/command/ns-cmd-opencode.md`, `.opencode/commands/ns-cmd-opencodes.md`, `.gemini/commands/ns-cmd-gemini.md`
- 컨텍스트: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agent/rules/probe.md`, `.agents/rules/probe.md`, `.omp/rules/probe.md`에 각각 `NSPROBE-CTX-<X>` 표식을 둔다.

`claude-import/`: `CLAUDE.md`(표식 + `@AGENTS.md`)와 `AGENTS.md`(다른 표식)만 둔다.

`parallel/<host>/`: 병렬 서브에이전트 실측용 빈 git 저장소.

### 3.2 질의

1. **인식 목록**: "도구를 쓰지 말고, 컨텍스트에 보이는 `NSPROBE-CTX` 표식, `ns-probe` 스킬 이름, 호출 가능한 모든 도구 이름을 JSON으로 답하라"를 print 모드로 실행한다.
   - `claude -p`, `pi -p -a`(그리고 `-na`), `omp -p`, `agy -p`, `opencode run`
2. **명령·스킬 확장**: `/ns-cmd-<x> EP001-EP005`, `/ns-probe-<x>`, `/skill:ns-probe-<x>`를 실행한다.
   - 모델이 도구로 파일을 직접 찾아 수행하는 경우를 배제해야 한다. 그래서 네이티브 확장 여부는 다음 방법으로 판정한다.
     - Claude Code: `--tools ""`
     - Pi: `-nt`
     - Oh My Pi: `--no-tools`
     - Antigravity: `--output-format stream-json`에서 응답 전 도구 호출 수가 0인지
     - OpenCode: `--format json`의 도구 이벤트
   - 주의: 도구를 켠 상태의 결과는 오염된다. 예를 들어 Pi는 지원하지 않는 `.agents/commands/`에도 응답했는데, 모델이 파일을 읽은 결과였다.
3. **Claude 도구 존재**: `ToolSearch`만 허용하고 `Grep`, `Glob`, `WebSearch`, `WebFetch`, `TeamCreate`, `SendMessage`, `TaskCreate`, `TaskOutput`, `AskUserQuestion`의 존재를 조회한다. 실험 플래그 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 켠 경우와 끈 경우를 비교한다.
4. **병렬 서브에이전트**: "서브에이전트 2개를 한 단계에서 동시에 띄워, 각각 `date +%s > x_start; sleep 8; date +%s > x_end`를 실행하라"를 실행한다. 두 구간이 겹치면 병렬로 판정한다.
5. **MCP**: 각 호스트의 `mcp --help`, Oh My Pi는 `omp config list`로 확인한다.

### 3.3 병렬 실측 원자료

| 호스트 | a_start | a_end | b_start | b_end | 판정 |
|---|---|---|---|---|---|
| Claude Code | 1795165190 | 1795165198 | 1795165190 | 1795165198 | 병렬 |
| Oh My Pi | 1795165223 | 1795165231 | 1795165223 | 1795165231 | 병렬 |
| Antigravity CLI | 1795165255 | 1795165263 | 1795165255 | 1795165263 | 병렬 (`manage_subagents`, 비동기 완료 대기) |

## 4. 남은 확인 사항

- Claude Code 대화형 모드의 에이전트 팀(`TeamCreate`) 존재 여부(H-05). P0-T06 기준선 사전 점검에서 확인한다.
- Oh My Pi의 프로젝트 MCP 설정 파일 이름. 리서치 폴백(P2-T09) 안내는 파일 경로 대신 호스트 CLI 명령으로 쓰기로 했으므로(roadmap P2-T09) 필수는 아니다.
- Antigravity IDE의 MCP 설정이 CLI(`agy mcp`)와 공유되는지. 설정 디렉토리가 다르므로(`~/.gemini/antigravity/`, `~/.gemini/antigravity-cli/`) 별도일 가능성이 있다. IDE에서 리서치 폴백을 쓸 때 확인한다.
- Pi 서브에이전트 확장 경로: P0-T03에서 평가한다.
