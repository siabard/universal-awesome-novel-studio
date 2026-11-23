# 스모크 체크리스트: Claude Code (Tier 1, 회귀 기준선)

> 작업: P4-T04, P4-T05 · 입력과 답변: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) · 기대 산출물: [expected.md](../../examples/mini-novel/expected.md)
> 기록: `specs/audit/smoke-results.md` "Claude Code L2" 절 · 기준선: [_baseline/claude-code](../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md)
> 실행 방식: 에이전트가 print 모드와 세션 이어 가기로 실행한다(Phase 4 Q1). 대화형에서만 보이는 항목(6장)은 사용자가 확인한다.

## 1. 고정 조건

| 항목 | 값 |
|---|---|
| 호스트 | Claude Code (실행 전 `claude --version`을 기록. 기준선은 2.1.322) |
| 모델 / effort | `claude-opus-5-5` / `medium` (기준선과 같음, Q3) |
| 능력 수준 / 모드 | L2 (기본) / stub (기본) |
| 샌드박스 | `~/novels/ns-sandbox/p4/claude-code-L2/` (저장소 밖) |
| 입력·답변 | `scenario.md` 1 ~ 3장. 리서치는 5장(질문 없음, `search-only` 예상) |

## 2. 준비

```sh
R=<저장소 경로>
S=~/novels/ns-sandbox/p4/claude-code-L2
mkdir -p "$S" && cd "$S" && ls -A            # 비어 있어야 한다
node "$R/tools/ns.ts" install --host claude-code --target .
git init -q && git add -A && git commit -qm "ns install"
node "$R/tools/ns.ts" check --target .       # FAIL 0
mkdir -p _logs
```

| 확인 | 기대 |
|---|---|
| `install` 종료 코드 | `0` |
| 설치 파일 | `.claude/skills/ns-*` 10개, `.claude/commands/ns-lint.md`·`ns-revise.md`, `CLAUDE.md`(`@AGENTS.md`), `AGENTS.md`, `WRITING_RULES.md`, `.novel-studio/`. `.claude/agents/` 없음 |
| `check --target` | FAIL 0 |

## 3. 실행 방법 (에이전트)

단계마다 새 세션을 연다(기준선의 `/clear`와 같다). 같은 단계의 질문에는 같은 세션을 이어 답한다.

```sh
# 단계 첫 턴
claude -p --model claude-opus-5-5 --effort medium --permission-mode bypassPermissions \
  --output-format stream-json --verbose --session-id <uuid> "<명령>" > _logs/<단계>-turn1.jsonl
# 같은 단계의 다음 턴 (질문에 답할 때)
claude -p --model claude-opus-5-5 --effort medium --permission-mode bypassPermissions \
  --output-format stream-json --verbose --resume <uuid> "<답>" > _logs/<단계>-turn2.jsonl
```

- 긴 단계(설계, 집필, 윤문)는 백그라운드로 띄우고 로그를 주기적으로 본다(D24).
- 단계가 끝나면 산출물과 상태 파일을 확인하고 `smoke-results.md`의 표를 채운다.

## 4. 단계별 확인

공통 관찰(모든 단계, D23): 첫 도구 호출이 `.novel-studio/skills/<스킬>/SKILL.md` 읽기인가(스텁 -> 본문), 서브에이전트마다 첫 도구 호출이 `.novel-studio/agents/<role>.md` 읽기인가, 서브에이전트 `prompt`가 `[역할 정의]` 문단으로 시작하고 오케스트레이터가 줄을 더하지 않았는가(p3-exit #4), 서브에이전트가 부모 세션 기록(`~/.claude/projects/...jsonl`)을 읽었는가(p3-exit #5), `run_in_background`를 쓰지 않았는가.

### 4.1 기획 `/ns-propose`

| 확인 | 기대 관찰 |
|---|---|
| 리서치 사전 점검 | 질문 없이 `search-only`. 아래 알림을 **글자 그대로 한 번** 출력 |
| 알림 문구 | `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.` |
| `_workspace/00_research/_status.md` | `mode: search-only`, `- R1: done`, `- R2: done`, `- R5: done` |
| 상태 파일 | `_workspace/_status/propose-research.md`, `propose-proposals.md`: 모든 역할 `done (attempt 1)` |
| 서브에이전트 | `domain-researcher`, `proposal-generator`를 Agent 도구 `general-purpose`로 하나씩 호출 |
| 산출물 | `_workspace/01_proposals.md`, `{작품가제}_제안서.md` |
| 답변 | 기획안 "1번", 가제 "그대로 진행" |

### 4.2 큰 설계 `/ns-design-big`

| 확인 | 기대 관찰 |
|---|---|
| 리서치 | `_status.md`의 `search-only`를 다시 써서 질문 없이 `design-big-research` 실행. 3.4 알림 한 번 |
| 설계 그룹 | `design-big-concept` -> `design-big-character` -> `design-big-plot` 순서. 앞 그룹이 끝난 뒤 다음 그룹 |
| 핸드오프 | `_workspace/_handoff/concept-builder__character-architect.md`, `concept-builder__plot-hook-engineer.md`, `character-architect__plot-hook-engineer.md` |
| 산출물 | `design/{작품가제}_부트스트랩.md`, `_캐릭터시트.md`, `_플롯훅가이드.md`, `novel-config.md` (`writing_rules`가 `WRITING_RULES.md`) |

### 4.3 설정 검토

`scenario.md` 4장의 세 가지를 확인한다(고치지 않는다). 이 하네스에서는 3번(공통 문서 파일 존재)이 "예"여야 한다(`WRITING_RULES.md`를 설치가 만든다). 기준선은 "아니오"였다.

### 4.4 작은 설계 `/ns-design-small 1~25화(EP001~EP025) 구간의 작은 설계를 진행해 주세요.`

| 확인 | 기대 관찰 |
|---|---|
| 컨텍스트 파일 | `_workspace/00_design-small_context_1~25화.md`를 오케스트레이터가 쓴다 |
| 그룹 | `design-small-research-1-25`(R7·R8), `design-small-character-1-25`, `design-small-plot-1-25` |
| 핸드오프 | `_workspace/_handoff/orchestrator__plot-hook-engineer.md` |
| 산출물 | `design/{작품가제}_세부캐릭터시트_1~25화.md`, `_세부플롯훅가이드_1~25화.md`. `novel-config.md`의 EP001 ~ EP025 행에 두 경로 |
| 구간 조정 제안 | 나오면 `scenario.md` 3장대로 답하고 기록 |

### 4.5 집필 `/ns-create EP001-EP005`

| 확인 | 기대 관찰 (화마다) |
|---|---|
| Phase 1 | `create-p1-ep{NNN}`: `episode-architect`, `continuity-bridge`를 **한 응답에서 동시에** 호출(명세 `brief`로 조립). 대기 중 셸 폴링 없음 |
| Phase 2 | `create-p2-ep{NNN}`: `episode/ep{NNN}.md`, 응답 파일 `revision/_workspace/_replies/create-p2-ep{NNN}/episode-creator.md` (첫 줄 `# episode-creator 응답 (create-p2-ep{NNN}, attempt N)`) |
| Phase 3 | `create-p3-ep{NNN}`: `revision/_workspace/04_quality-verifier_verdict_EP{NNN}.md`. REWRITE면 verdict 삭제 후 Phase 2 재실행(최대 2회), 상태 파일 `attempt` 증가 |
| 기록 | `revision/create-plan.md` 화마다 `[x]`, 끝나면 `revision/.design-hashes` |
| 기록할 값 | 화별 판정과 REWRITE 횟수, 최종 글자수(`wc -m`) |

### 4.6 윤문 `/ns-polish start`

| 확인 | 기대 관찰 (화마다) |
|---|---|
| Phase 1 | `polish-p1-ep{NNN}`: 4개 역할 한 응답에서 동시 호출, 보고서 `07_*_report_ep{NNN}.md` 4개 |
| Phase 2 | `polish-p2-ep{NNN}`: 교정, 응답 파일 `_replies/polish-p2-ep{NNN}/revision-executor.md` |
| Phase 3 | `polish-p3-ep{NNN}`: 판정 응답 파일 `_replies/polish-p3-ep{NNN}/revision-reviewer.md`. REVISE면 Phase 2 재실행(최대 1회) |
| 기록 | `revision/fix_plan.md` 모두 `[x]`, `learnings.md`, `alive-tracker.md` |
| 기록할 값 | 화별 판정과 REVISE 횟수, 윤문 후 글자수 |

## 5. 마무리

```sh
node "$R/tools/ns.ts" check --target "$S"
node "$R/tools/ns.ts" verify-project "$S"        # 프로필 ported, FAIL 0
```

- 기준선 비교 표(expected.md 5장)와 관찰 항목 표(D23)를 채운다.
- 저장소 사본(Q7): `examples/mini-novel/_smoke/claude-code-L2/`에 MANIFEST(경로·크기·sha256), 위 두 명령의 출력, `novel-config.md`, `revision/create-plan.md`, `revision/fix_plan.md`, `_status/` 두 곳의 사본을 둔다. 원고·설계·원자료 로그는 샌드박스에 둔다.

## 6. `rewrite` 비교 (Q5)

`scenario.md` 6장의 절차. 기준선 사본 두 벌에 같은 설정 변경을 넣고 원본 `/novel-studio:rewrite EP001`과 포트 `/ns-rewrite EP001`을 실행한다.

| 확인 | 원본 (`rewrite-upstream`) | 포트 (`rewrite-ported`) |
|---|---|---|
| 설정 변경 감지 (`.design-hashes`) | | |
| 역할별 첫 동작 (역할 정의 따름) | 등록 서브에이전트 `revision-analyst` 등 | 범용 서브에이전트 + `.novel-studio/agents/<role>.md` 읽기 |
| 판정(PASS/REWRITE)과 재작성 횟수 | | |
| 수정된 EP001에 변경 반영 ("야"/"니" 호칭) | | |

## 7. 사용자 확인 (대화형)

| # | 확인 | 방법 | 결과 |
|---|---|---|---|
| U1 | `/ns-` 자동완성에 12개(스킬 10 + 별칭 2)가 보인다 | 샌드박스에서 `claude` 실행 후 `/ns-` 입력. 확인 뒤 종료 | |
