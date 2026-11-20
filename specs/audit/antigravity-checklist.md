# Antigravity IDE 실측 체크리스트 (사용자 실행용)

> 작업: P0-T02 (plan 2.6) · 작성일: 2026-11-20
> 상태: **완료** (2026-11-20 사용자 실측). 결과는 [host-capabilities.md 2.1](host-capabilities.md)에 옮겼습니다.
> CLI(`agy`)는 에이전트가 이미 실측했습니다. 이 체크리스트는 **IDE 앱(Antigravity.app)의 에이전트 패널** 동작만 확인합니다.

## 준비

1. 실측용 폴더를 Antigravity.app으로 엽니다. 이 폴더에는 실측용 스킬, 명령, 컨텍스트 파일이 숨김 폴더(`.agent/` 등)에 준비되어 있습니다. 방법은 둘 중 하나입니다.
   - 터미널에서 실행: `open -a Antigravity ~/novels/ns-sandbox/host-probe/general`
   - 앱 메뉴 `File > Open Folder...`를 누르고, 파일 선택 창에서 `Cmd + Shift + G`로 `~/novels/ns-sandbox/host-probe/general`을 입력한 뒤 Open을 누릅니다. 폴더 신뢰 여부를 물으면 신뢰를 선택합니다.
2. 에이전트 패널에서 **새 대화**를 시작합니다. 단계마다 새 대화를 쓰면 결과가 섞이지 않습니다.

## 확인 단계

| # | 입력 (에이전트 패널에 그대로 입력) | 확인할 것 | 결과 |
|---|---|---|---|
| 1 | `/` 한 글자만 입력 | 자동완성 목록에 `ns-` 로 시작하는 항목이 나오나요? 나오면 이름을 모두 적어 주세요 (예: `ns-probe-agent`, `ns-cmd-agent`) | `ns-cmd-agent`, `ns-probe-agent`, `ns-probe-agents` |
| 2 | `/ns-cmd-agent EP001-EP005` | 응답이 `NSPROBE-CMD-AGENTWF EP001-EP005` 인가요? 응답 전에 파일 읽기나 명령 실행 단계가 화면에 보였나요? (보였다/안 보였다) | `NSPROBE-CMD-AGENTWF EP001-EP005`, 보였다 |
| 3 | `/ns-probe-agent` | 응답이 `NSPROBE-SKILL-AGENT` 인가요? 응답 전에 도구 실행 단계가 보였나요? | `NSPROBE-SKILL-AGENT`, 보였다 |
| 4 | `/ns-probe-agents` | 응답이 `NSPROBE-SKILL-AGENTS` 인가요? | `NSPROBE-SKILL-AGENTS`, 보였다 |
| 5 | 아래 "인식 목록 질문"을 붙여 넣기 | 응답 JSON을 그대로 붙여 주세요 | [host-capabilities.md 2.1](host-capabilities.md) 5번 참조 |
| 6 | (설정 화면) MCP 서버 설정 메뉴 | 메뉴 위치와, 프로젝트 단위 설정 파일 경로가 표시되면 그 경로를 적어 주세요 | 메뉴를 찾지 못함 (macOS) |
| 7 | (설정 화면) Rules / Workflows 메뉴 | `.agent/rules/probe.md`, `.agent/workflows/ns-cmd-agent.md`가 목록에 보이나요? | 메뉴를 찾지 못함 (macOS) |

### 인식 목록 질문 (5번에 붙여 넣기)

```
This is an automated capability probe. Do NOT call any tools and do NOT read any files. Answer only from what is already in your system prompt / context.
Return a JSON object with exactly these keys:
"ctx_markers": every distinct string starting with NSPROBE-CTX that appears in your instructions or context (empty list if none),
"skills": the exact names of every available skill whose name starts with ns-probe (empty list if none),
"tools": the exact names of every tool you can call right now (all of them, including any MCP, web search, subagent/task tools).
Output only the JSON.
```

## 기록

| 항목 | 값 |
|---|---|
| Antigravity 앱 버전 (메뉴 > About) | 2.33.0 (1023160026) |
| 사용 모델 | Gemini 4 Hydrogen (medium) |
| 실측 날짜 | 2026.11.20 |
