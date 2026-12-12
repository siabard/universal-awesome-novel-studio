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

## 8. smell 스모크 (S4, `/ns-smell` → `/ns-polish`)

> 작업: S4-T02, S4-T03 · 명세: `specs/archive/2026-12-11-add-ai-smell-detector/2026-12-11-phase-4-validation/` · 기록: `specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md`
> 이 절은 세 호스트(Claude Code L2, Pi L0, Oh My Pi L2)의 공통 절차다. [pi.md](pi.md) 8장, [oh-my-pi.md](oh-my-pi.md) 5장은 호스트별 차이만 적는다. S5에서 Oh My Pi L0(0.2.0 기본)를 같은 절차로 다시 했다: [oh-my-pi.md](oh-my-pi.md) 6장(시드는 튜토리얼 예시에서 만든다).

### 8.1 고정 조건

| 항목 | 값 |
|---|---|
| 호스트 | 실행 전 `claude --version` 기록 (S3 실측 2.1.345) |
| 모델 | 호스트 기본 모델 (첫 턴 이벤트의 `model` 값을 기록) |
| 능력 수준 / 모드 | L2 (기본) / stub |
| 샌드박스 | `~/novels/ns-sandbox/s4/claude-code-L2/` (저장소 밖) |
| 입력 | 공통 시드 `~/novels/ns-sandbox/s4/_seed/` (8.2) |

### 8.2 공통 시드 (세 호스트가 같은 원고로 시작)

P4 Claude Code L2 샌드박스(`~/novels/ns-sandbox/p4/claude-code-L2/`, 0.1.0으로 기획 → 설계 → 집필 5화 → 윤문 5화 완주)를 읽기만 하고, 다음을 뺀 사본을 만든다. 한 번만 만들고 세 호스트가 복사해 쓴다.

| 뺄 것 | 이유 |
|---|---|
| `.git/`, `_logs/` | 이전 실행 기록 |
| `.claude/`, `.novel-studio/`, `AGENTS.md`, `CLAUDE.md`, `WRITING_RULES.md` | 설치 파일. 호스트마다 새로 설치한다(`WRITING_RULES.md`는 P4에서 템플릿 그대로였다) |
| `revision/fix_plan.md`, `revision/learnings.md`, `revision/alive-tracker.md` | polish 기록 (`core/skills/polish/SKILL.md` Step 0) |
| `revision/_workspace/07_*.md`, `08_*.md`, `09_*.md` | polish 보고서 |
| `revision/_workspace/_status/polish-p*`, `revision/_workspace/_replies/polish-p*` | polish 블랙보드 |

```sh
P=~/novels/ns-sandbox/p4/claude-code-L2
SEED=~/novels/ns-sandbox/s4/_seed
mkdir -p "$SEED"
rsync -a --exclude=.git --exclude=_logs --exclude=.claude --exclude=.novel-studio \
  --exclude=AGENTS.md --exclude=CLAUDE.md --exclude=WRITING_RULES.md "$P/" "$SEED/"
cd "$SEED"
rm -f revision/fix_plan.md revision/learnings.md revision/alive-tracker.md
rm -f revision/_workspace/07_*.md revision/_workspace/08_*.md revision/_workspace/09_*.md
rm -rf revision/_workspace/_status/polish-p* revision/_workspace/_replies/polish-p*
find . -name .DS_Store -delete
find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 > ../_seed.sha256
```

시드 확인: 임시 사본에 `install` 후 `verify-project`를 돌리면 polish 규칙(V-S7, V-S8의 polish 기록 3개, V-J3, V-J4, V-B2·V-B3의 polish 그룹)만 FAIL이고 V-X1 ~ V-X3은 N/A다. 원고는 P4에서 polish를 한 번 거친 글이다.

### 8.3 준비

```sh
R=<저장소 경로>
S=~/novels/ns-sandbox/s4/claude-code-L2
mkdir -p "$S" && cd "$S" && ls -A                 # 비어 있어야 한다
cp -R ~/novels/ns-sandbox/s4/_seed/. .
node "$R/tools/ns.ts" install --host claude-code --target .
node "$R/tools/ns.ts" check --target .            # FAIL 0
git init -q && git add -A && git commit -qm "seed + ns install"
mkdir -p _logs
```

| 확인 | 기대 |
|---|---|
| 설치 파일 | `.claude/skills/ns-smell/SKILL.md` 포함, `WRITING_RULES.md`에 `## AI 냄새 예외·추가 규칙` 절 |
| `check --target` | FAIL 0 |
| 시드 일치 | `shasum -a 256 -c ../_seed.sha256`가 설치 파일 밖에서 모두 OK (`cd "$S"`에서 실행) |

### 8.4 실행 방법

단계마다 새 세션을 열고, 단계가 끝나면 샌드박스를 커밋한다(품질 검토가 커밋 사이 diff를 쓴다).

```sh
claude -p --permission-mode bypassPermissions --output-format stream-json --verbose \
  --session-id <uuid> "<명령>" > _logs/<단계>.jsonl
git add -A && git commit -qm "<단계>"
```

긴 단계(본 실행, polish)는 백그라운드로 띄우고 로그를 주기적으로 본다.

### 8.5 단계와 기대 관찰

| # | 단계 | 명령 | 기대 관찰 |
|---|---|---|---|
| S1 | 진단만 | `/ns-smell EP001-EP005 --report` | 화마다 `revision/_workspace/smell/ep00N/diagnosis-1.md`, 첫 줄 `# smell-detector 진단 EP00N (attempt 1)`, `판정:` 줄. `smell_plan.md`에 `- [ ] EP00N (report <판정>, attempt 1)`. 원고(`episode/`) 무변경. 끝에 "진단만 했다. 원고를 고치려면 `--report` 없이 다시 실행한다." |
| S2 | 본 실행 | `/ns-smell EP001-EP005` | 진단 1을 다시 하지 않고 재사용(SKILL.md 1.1 표). `CLEAN`이면 바로 `- [x] EP00N CLEAN (attempt 1)`. `SMELLY`면 백업 `smell/backup/ep00N.r1.md` → `changes-1.md`(첫 줄 `# smell-rewriter 변경 EP00N (attempt 1)`) → `_replies/smell-rewrite-ep00N/smell-rewriter.md` → `diagnosis-2.md` …, 교정 최대 2회. 진행 기록 `[x] … CLEAN (attempt A, backup ep00N.r1.md)` 또는 `[x] … RESIDUAL N (attempt 3, backup …)`. 결과 표와 `/ns-polish` 안내 |
| S3 | 재실행 | `/ns-smell` (인자 없음) | 진행 기록에 `[ ]`가 없으므로 할 일 없음. 새 파일·원고 변경 없음(`git status` 깨끗) |
| S4 | 윤문 | `/ns-polish EP001-EP005` | P4와 같은 polish 경로(4.6). `fix_plan.md` 5화 `[x]`, polish 그룹 상태 파일 `done`. smell 산출물은 건드리지 않음 |
| S5 | 마무리 검사 | `verify-project`, `check --target` (8.7) | S4 커밋 상태에서 FAIL 0. WARN(RESIDUAL 등)은 사유 기록. 사본(8.7)도 이 상태에서 만든다 |
| S6 | polish 후 진단 (기록만) | `/ns-smell EP001-EP005 --report --redo` | 이전 보고서와 smell 그룹 기록이 `ep00N/prev-1/`로 옮겨지고 진단 시도 1부터 다시 한다(SKILL.md Step 0.4). 백업은 새로 만들지 않는다. 판정은 S4 Exit에 쓰지 않고 polish가 냄새를 되돌리는지 보는 자료로만 기록한다. 결과는 `_logs/S6.jsonl`과 S6 커밋에 남기고 사본에는 넣지 않는다 |

공통 관찰(모든 단계):

- 스텁 → 본문: 첫 도구 호출이 `.novel-studio/skills/smell/SKILL.md` 읽기인가.
- 역할 호출: 진단·교정 역할마다 첫 동작이 `.novel-studio/agents/smell-detector.md`·`smell-rewriter.md` 읽기인가. 셀 수 있는 패턴을 단일 `grep -cE`·`grep -nE` 명령으로 세는가(스크립트를 만들지 않는가).
- 원고 밖 파일: `git diff <시드 커밋> -- WRITING_RULES.md novel-config.md design/`가 비어 있다.
- `WRITING_RULES.md` 예외 규칙 절에 형식 안내 줄만 있으므로 "적용한 예외 규칙"은 없음이 정상이다.

### 8.6 재개 (Claude Code만, S4 Q7)

S2 도중, 처음으로 교정을 시작한 화(진행 기록에 `backup`이 적히고 `changes-1.md`가 생긴 직후)에서 프로세스를 끊는다. 같은 명령 `/ns-smell EP001-EP005`를 새 세션으로 다시 보낸다.

| 확인 | 기대 |
|---|---|
| 상태 판단 | 끊긴 화는 `ep00N/`의 파일로 이어 갈 단계를 정한다(`diagnosis-k`·`changes-k`가 있으면 진단 k+1) |
| 백업 | 새 백업을 만들지 않는다(진행 기록에 이미 있음). `backup/`에 `ep00N.r2.md`가 생기면 결함 |
| 이미 끝낸 화 | 다시 하지 않는다. `[x]` 화는 "이미 끝났다"는 알림과 함께 건너뛴다 (S4-T07: `--redo` 없이 끝낸 화를 다시 하면 결함) |

### 8.7 마무리와 사본

```sh
git log --oneline -1                              # S4(윤문) 커밋이어야 한다
node "$R/tools/ns.ts" verify-project "$S"         # FAIL 0
node "$R/tools/ns.ts" check --target "$S"         # FAIL 0
```

저장소 사본 `examples/mini-novel/_smoke/<host>-<level>-smell/` (S4 Q9):

- `revision/_workspace/smell/` 전체, smell 그룹 상태 파일·응답 파일
- `episode-after-smell/`(S2 커밋의 원고), `episode-after-polish/`(S4 커밋의 원고)
- `verify-project.txt`, `check-target.txt`, `MANIFEST.md`(경로·크기·sha256, 시드 `_seed.sha256`의 sha256)

### 8.8 사용자 확인 (대화형, S3 이월)

| # | 확인 | 방법 | 결과 |
|---|---|---|---|
| U-S1 | `/` 다음에 `ns-sm`까지 입력하면 자동완성에 `ns-smell`이 보인다 | 샌드박스에서 `claude` 실행 → 폴더 신뢰 승인(사용자 전역 상태 `~/.claude.json`에 남는다) → `/` 다음에 `ns-sm` 입력. 확인 뒤 종료 | |
