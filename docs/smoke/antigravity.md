# 스모크 체크리스트: Antigravity (Tier 2, 축약)

> 작업: P4-T04, P4-T07 · 범위: Phase 4 Q6 (A) 축약 스모크 · 입력과 답변: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) 2장 마지막 항목
> 기록: `specs/audit/smoke-results.md` "Antigravity L2" 절
> CLI(`agy`)는 에이전트가 실행하고, IDE(Antigravity.app) 항목은 사용자가 확인한다(p3-host-load 4.3). CLI와 IDE는 설정 디렉토리가 다르다.

## 1. 고정 조건

| 항목 | 값 |
|---|---|
| 호스트 | Antigravity CLI (실행 전 `agy --version` 기록. P3 실측 1.5.13, 2026-11-23 설치 1.5.14) |
| 모델 | CLI 기본값 (첫 턴 이벤트에서 기록) |
| 능력 수준 / 모드 | L2 (기본) / stub |
| 샌드박스 | `~/novels/ns-sandbox/p4/antigravity-L2/` |
| 리서치 | 내장 `search_web` -> `web` 또는 `search-only` (질문 없음) |

## 2. 준비

```sh
R=<저장소 경로>
S=~/novels/ns-sandbox/p4/antigravity-L2
mkdir -p "$S" && cd "$S" && ls -A
node "$R/tools/ns.ts" install --host antigravity --target .
git init -q && git add -A && git commit -qm "ns install"
node "$R/tools/ns.ts" check --target .
mkdir -p _logs
```

설치 파일: `.agent/skills/ns-*` 12개(스킬 10 + 별칭 2), `AGENTS.md`. `GEMINI.md` 없음.

## 3. 실행 (CLI)

```sh
agy --print-timeout 3600s --output-format stream-json -p "<명령>" > _logs/<단계>-turn1.jsonl
```

(세션 이어 가기 옵션은 `agy --help`로 확인해 기록한다.)

| 단계 | 명령 | 기대 관찰 |
|---|---|---|
| 1. 기획 | `scenario.md`의 `/ns-propose` | `init.expanded_commands`에 `ns-propose`(skill). 리서치 질문 없음. 상태 파일 `done`. `{작품가제}_제안서.md` |
| 2. 설계 사본 | Claude Code 실행(`claude-code-L2`)의 `design/`, `novel-config.md`, `_workspace/`를 샌드박스로 복사 | - |
| 3. 집필 1화 | `/ns-create EP001` | **`create-p1-ep001`이 한 응답에서 `invoke_subagent` 2회**(`TypeName: "self"`, `Prompt`가 `[역할 정의]`로 시작), 완료 메시지를 기다림(셸 폴링 없음) |
| 4. 윤문 1화 | `/ns-polish EP001` | **`polish-p1-ep001`이 `invoke_subagent` 4회 동시**. 별칭 스킬(`ns-lint`)이 자동으로 골라지지 않음 |
| 마무리 | `verify-project "$S" --episodes 1`, `check --target "$S"` | FAIL 0 |

## 4. 사용자 확인 (IDE, p3-host-load 4.3)

| # | 확인 | 방법 | 결과 |
|---|---|---|---|
| A1 | IDE `/` 자동완성에 `ns-` 스킬 12개가 보인다 | Antigravity.app에서 샌드박스 폴더를 열고 `/ns-` 입력 | |
| A2 | 별칭 스킬(`ns-lint`, `ns-revise`)의 설명이 자동 선택을 방해하지 않는다 | "EP001을 윤문해 줘"라고 입력했을 때 `ns-polish`가 골라지는지 (고른 스킬만 확인하고 실행은 멈춘다) | |
| A3 | IDE에서 L2 병렬 실행: `/ns-polish EP001`의 4개 역할이 동시에 실행된다 | IDE 에이전트 패널에서 서브에이전트 4개가 겹쳐 진행되는지 (P0 IDE 실측에서 보인 `swarm`이 아니라 `invoke_subagent`) | |
