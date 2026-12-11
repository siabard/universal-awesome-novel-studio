# Audit — Phase 3 Exit 실행 기록 (Tier 1 실설치, `/ns-propose`)

> 작업: P3 Exit (plan 그룹 12, Q7) · 2026-11-21
> 위치: 저장소 밖 `~/novels/ns-sandbox/p3/exit-<host>/` (`ns install`로 설치하고 git 저장소로 초기화)
> 입력(기준선과 같음): 장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다"
> 관련: [기준선 RUN_LOG](../../../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md) · [p3-host-load.md](p3-host-load.md) · [validation](../2026-11-21-phase-3-renderer-adapters/validation.md) V12

## 0. 방법

- print 모드로 실행하고 세션을 이어 가며 질문에 답한다. 매 턴의 원자료는 각 샌드박스의 `_logs/turn<N>.jsonl`(Claude Code `stream-json`, Pi `--mode json`)에 있다.
- 답하는 원칙: 작품 가제 확인에는 "그대로 진행", 기획안 선택에는 "1번", 리서치 질문(Pi)에는 "3"(생략). 그 밖의 질문은 기준선 RUNBOOK의 원칙을 따른다.
- 관찰 항목(행): 스텁 -> 본문 읽기, 역할(서브에이전트·자식 프로세스·L0 역할 연기)이 첫 단계로 역할 파일을 읽는지(D12), 저하 알림 문구와 횟수, 리서치 사전 점검과 `_workspace/00_research/_status.md`, 그룹 상태 파일, L0 역할 시작·종료 선언, Pi L2 작업 지시·`.log`·`.exit` 파일, 산출물 파일.

## 1. 실행 요약

실행은 두 번 했다. 1차(21:45 ~ 22:00)에서 렌더링 문구 결함 2건을 찾아 고쳤고(3장 #1, #2), 고친 설치본으로 2차(22:01 ~ 22:15)를 처음부터 다시 했다. 표는 2차 기준이고, 1차와 다른 칸은 괄호에 적었다. 1차 원자료는 `exit-<host>-run1/`에 남겼다.

| 항목 | Claude Code L2 | Pi L0 | Pi L2 |
|---|---|---|---|
| 호스트 버전 | 2.1.330 | 1.5.2 | 1.5.2 |
| 모델 / thinking | `claude-opus-5-5` / effort medium | `claude-opus-5-5` (Pi 기본값, `pi-claude-agent-sdk`) / 기본값 | 오케스트레이터·자식 모두 Pi 기본값 `claude-opus-5-5` (Q7: 지정 안 함) |
| `install` 종료 코드 | 0 | 0 | 0 |
| 턴 수 (질문과 답) | 3 (가제 확인 -> "1번 가제", 안 선택 -> "1번 안") | 3 (가제 -> 가제 + 리서치 3번, 안 선택 -> "1번 안") | 3 (가제 + 리서치 질문 -> 가제 + 3번, 안 선택 -> "1번 안") |
| 소요 시간 | 9.6분 (1차 9.9분) | 6.7분 (1차 5.1분) | 6.4분 (1차 10.5분) |
| 스텁 -> 본문 읽기 | 첫 도구 호출이 `.novel-studio/skills/propose/SKILL.md` 읽기 | 같음 (`read`) | 같음 |
| 저하 알림 (문구, 횟수) | 없음 (L2, 정상) | L0 알림 1회. 2차는 존댓말로 바꿔 씀(1차는 글자 그대로) | 모델 미지정 알림 1회, 글자 그대로 |
| 리서치 사전 점검과 모드 | `search-only` (WebSearch 있음, WebFetch 없음). 3.4 알림 1회 글자 그대로(1차는 알림 없음) | `skipped`. 질문 1회, 3.6 경고는 바꿔 씀(1차도 바꿔 씀) | `skipped`. 질문 1회, 3.6 경고 글자 그대로(1차는 바꿔 씀) |
| `_status.md` | `mode: search-only`, R1·R2·R5 `done` | `mode: skipped`, R1·R2·R5 `skipped` | 같음 |
| 그룹 상태 파일 | `propose-research`, `propose-proposals` 모두 `done (attempt 1)`, `pending` -> `done` | `propose-proposals`만 (`skipped`라 리서치 그룹은 실행·기록하지 않음, 3.6) | 같음 |
| 역할 실행 방식 | Agent 도구 `general-purpose` 2회(순차 그룹이라 하나씩), `run_in_background` 없음 | 오케스트레이터가 역할 연기 | `pi -p --no-session @"_workspace/_tasks/propose-proposals/proposal-generator.md" > ....log 2>&1; echo $? > ....exit` (렌더링된 명령 그대로) |
| 역할이 첫 단계로 역할 파일을 읽음 (D12) | 두 서브에이전트 모두 첫 도구 호출이 `.novel-studio/agents/<role>.md` 읽기 | `[역할 시작]` 직후 `read .novel-studio/agents/proposal-generator.md` | 자식 프로세스 재현(`--mode json`, 같은 작업 지시 파일): 첫 도구 호출이 역할 파일 읽기 |
| L0 역할 시작·종료 선언 | - | `[역할 시작] proposal-generator (그룹 propose-proposals, attempt 1)`, `[역할 종료] proposal-generator -> _workspace/01_proposals.md` | - |
| Pi L2 `_tasks/` | - | - | `proposal-generator.md`(역할 정의 문단으로 시작), `.log`, `.exit`(`0`). 실행 전 `[진행] proposal-generator 실행 중이다...` 출력 |
| `_workspace/01_proposals.md` | 있음 | 있음 | 있음 (자식 프로세스가 씀) |
| `{작품가제}_제안서.md` | `회귀한 약사가 동네 약국을 살림_제안서.md` | 같음 ("리서치 미반영" 표시 있음) | 같음 ("리서치 미반영" 표시 있음) |

## 2. 호스트별 기록

### 2.1 Claude Code L2

- 명령: `claude -p --model claude-opus-5-5 --effort medium --permission-mode bypassPermissions --output-format stream-json --verbose --session-id <id>`(1턴), 이후 `--resume <id>`. 권한은 샌드박스 전용 세션이라 모두 허용했다.
- 서브에이전트 prompt(2차): `[역할 정의] ...` 문단, 원본 프롬프트, `[출력]` 문단, `[리서치 모드]` 문단(domain-researcher). 오케스트레이터가 더한 문단은 없다.
- 1차의 차이: 오케스트레이터가 prompt에 "작업 디렉토리: ..." 줄과 자체 `[리서치 모드: search-only] ...` 문단을 넣었다(3장 #1, #4). domain-researcher 서브에이전트가 부모 세션 기록(`~/.claude/projects/.../<session>.jsonl`)을 `sed`로 읽었다(3장 #5).

### 2.2 Pi L0

- 명령: `pi -p -a --session-id <id> --mode json`(세션 이어 가기). `-a`는 이번 실행만 신뢰한다.
- 역할 연기는 렌더링된 절차대로 했다: 상태 `pending` 기록 -> `[역할 시작]` -> 역할 파일 -> 출력 쓰기 -> `[역할 종료]` -> 출력 확인 후 `done`.

### 2.3 Pi L2

- 오케스트레이터 명령은 2.2와 같다. 자식 프로세스는 렌더링된 명령 그대로 실행되었다(신뢰 옵션 없음).
- 자식 재현(`~/novels/ns-sandbox/p3/pi-child-replay/`, 1차 사본에서 출력 파일을 지우고 `pi -p --no-session --mode json @<같은 작업 지시>`): system `sections`에 `project_context`(`AGENTS.md` 블록)는 있고 `skills`는 없다(신뢰하지 않은 실행). 첫 도구 호출이 역할 파일 읽기, 두 번째가 출력 파일 쓰기. 오케스트레이터처럼 행동하지 않았다(`AGENTS.md`의 "역할 작업 지시를 받으면 그 지시만 따른다" 줄, plan 3.5).
- 1차의 차이: 작업 지시 파일에 오케스트레이터가 `[리서치 생략] ...` 문단을 더했다(3장 #1).

## 3. 이상 사항과 분류

| # | 실행 | 관찰 | 분류 | 사유·조치 |
|---|---|---|---|---|
| 1 | 1차 Claude Code, Pi L2 | 역할에게 리서치 모드를 알리는 수단이 없어, 두 오케스트레이터가 각자 문단을 만들어 작업 지시에 더했다(invocation.md 7.2 "덧붙이지 않는다"와 다름). research-fallback.md 5장의 역할 쪽 규칙은 역할이 읽지 않는 프로토콜 문서에만 있었다 | **이 Phase에서 수정** | `needs: [web.search]` 그룹 역할의 출력 지시 문단 끝에 `[리서치 모드]` 문단을 렌더링한다(`templates/render/research-mode.md`, invocation.md 6장, research-fallback.md 5장). 2차에서 오케스트레이터의 추가 문단이 없어졌고 domain-researcher가 `_status.md`를 읽었다 |
| 2 | 1차 전체 | research-fallback.md 3.4(`search-only` 알림)·3.6(`skipped` 경고)의 고정 문구가 나오지 않거나 바뀌어 나왔다. 문구가 프로토콜 문서에만 있었다 | **이 Phase에서 수정** | 리서치 사전 점검 문단에 두 문구를 넣었다(`research-precheck.md`, 테스트가 3.4·3.6과 대조). 2차에서 Claude Code·Pi L2는 글자 그대로 출력 |
| 3 | 2차 Pi L0 | 고정 문구(L0 알림, 3.6 경고)를 존댓말 등으로 바꿔 출력했다. 뜻은 같다. 1차 L0 알림은 글자 그대로였다 | P4-T09로 넘김 | 렌더링에는 문구가 글자 그대로 있다. L0 오케스트레이터의 문구 준수는 모델 행동이므로 P4-T06(Pi 스모크)에서 횟수를 세고 필요하면 문구 지시를 강화한다 |
| 4 | 1차 Claude Code | 오케스트레이터가 prompt에 "작업 디렉토리: <절대 경로>" 줄을 더했다. 2차에는 없었다 | P4-T09로 넘김 | 렌더링 지시(작업 지시 전체를 그대로)는 맞다. 재현되지 않았으므로 P4-T05에서 횟수를 본다 |
| 5 | 1차 Claude Code | domain-researcher 서브에이전트가 부모 세션 기록 파일을 읽었다(역할 격리와 다름). 2차에는 없었다(대신 자기 도구 결과 저장 파일을 읽음) | P4-T09로 넘김 | 호스트 동작(서브에이전트가 세션 기록 경로에 접근 가능)이다. 하네스 렌더링으로 막을 수 없다. P4-T05에서 다시 보고, 반복되면 역할 정의 문단에 "세션 기록을 읽지 않는다"를 더할지 검토한다 |
| 6 | Pi L2 | 신뢰하지 않은 자식 프로세스도 `AGENTS.md` 블록을 읽는다 | 결함 아님 | 예상한 동작(H-07). 자식은 블록의 명령 절차를 따르지 않았다 |

## 4. 사용자 체크리스트 (대화형 전용, plan 12.5)

> 2026-11-21: 결과 없이 Phase 3 최종 승인. 아래 항목은 P4-T04 스모크 체크리스트에 넣어 P4-T05·P4-T06에서 확인한다.

| # | 호스트 | 확인 | 방법 | 결과 |
|---|---|---|---|---|
| U1 | Claude Code | `/ns-` 자동완성에 12개(스킬 10 + 별칭 2)가 보인다 | `~/novels/ns-sandbox/p3/exit-claude`에서 `claude` 실행 후 `/ns-` 입력 | |
| U2 | Pi | 처음 실행할 때 프로젝트 신뢰(trust) 승인 화면이 나온다. 승인 전에는 `/ns-` 명령이 없고, 승인 후 12개가 보인다 | `~/novels/ns-sandbox/p3/exit-pi-l0`에서 `pi` 실행 | |
| U3 | Pi | 승인 전에 `/ns-propose`를 입력하면 에이전트가 `AGENTS.md`의 안내대로 신뢰 승인을 권한다 | U2에서 승인하지 않고 입력 | |
