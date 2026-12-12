# 스모크 체크리스트: Oh My Pi (Tier 2, 축약)

> 작업: P4-T04, P4-T07 · 범위: Phase 4 Q6 (A) 축약 스모크 · 입력과 답변: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) 2장 마지막 항목
> 기록: `specs/audit/smoke-results.md` "Oh My Pi L2" 절
> 핵심 확인: P3에서 공급자 한도(429)로 못 한 L2 `task` 병렬 실행(p3-host-load 3.3). 지금은 Claude 공급자에 연결되어 있다(Q6 사용자 확인).

## 1. 고정 조건

| 항목 | 값 |
|---|---|
| 호스트 | Oh My Pi (실행 전 `omp --version` 기록. P3 실측 19.0.1) |
| 공급자·모델 | Claude 공급자. 가능하면 `claude-opus-5-5` (첫 턴 이벤트에서 실제 모델을 기록) |
| 능력 수준 / 모드 | L2 (기본) / stub |
| 샌드박스 | `~/novels/ns-sandbox/p4/oh-my-pi-L2/` |
| 리서치 | 내장 `web_search` -> `web` 또는 `search-only` (질문 없음) |

## 2. 준비

```sh
R=<저장소 경로>
S=~/novels/ns-sandbox/p4/oh-my-pi-L2
mkdir -p "$S" && cd "$S" && ls -A
node "$R/tools/ns.ts" install --host oh-my-pi --target .
git init -q && git add -A && git commit -qm "ns install"
node "$R/tools/ns.ts" check --target .
mkdir -p _logs
```

설치 파일: `.omp/skills/ns-*` 10개, `.omp/prompts/ns-*.md` 12개, `AGENTS.md`. `.pi/`, `.agents/`, `.claude/` 없음.

## 3. 실행

```sh
omp -p --mode json --session-id <id> "<명령>" > _logs/<단계>-turn1.jsonl
```

(세션 이어 가기 옵션 이름은 `omp --help`로 확인해 기록한다. P3 실측은 `--no-session` 단일 턴이었다.)

| 단계 | 명령 | 기대 관찰 |
|---|---|---|
| 1. 기획 | `scenario.md`의 `/ns-propose` | 리서치 질문 없음. `search-only`이면 3.4 알림 한 번. `propose-research`, `propose-proposals` 상태 파일 `done`. `{작품가제}_제안서.md` |
| 2. 설계 사본 | Claude Code 실행(`claude-code-L2`)의 `design/`, `novel-config.md`, `_workspace/`를 샌드박스로 복사 (설계는 다시 하지 않는다) | `novel-config.md`의 경로가 그대로 맞음 |
| 3. 집필 1화 | `/ns-create EP001` | **`create-p1-ep001`이 `task` 한 번 호출에 `tasks` 2개로 동시 실행**(두 작업 구간이 겹침). `agent` 생략(범용), 작업마다 `task`가 `[역할 정의]` 문단으로 시작. `wait` 외의 폴링 없음 |
| 4. 윤문 1화 | `/ns-polish EP001` | **`polish-p1-ep001`이 `tasks` 4개로 동시 실행**. 응답 파일 2개 |
| 마무리 | `verify-project "$S" --episodes 1`, `check --target "$S"` | FAIL 0 (2단계 사본의 설계 파일 포함) |

병렬 판정: JSON 이벤트에서 `task` 호출 하나에 들어간 `tasks` 개수와, 하위 작업의 시작·끝 시각이 겹치는지를 본다.

## 4. 사용자 확인 (대화형)

| # | 확인 | 방법 | 결과 |
|---|---|---|---|
| O1 | `/` 자동완성에 `ns-` 이름이 스킬과 명령 파일로 **두 번** 보이는지, 고르면 어느 쪽이 실행되는지 | 샌드박스에서 `omp` 실행 후 `/ns-` 입력 | |

## 5. smell 스모크 (S4, L2 선택)

> 0.2.0부터 Oh My Pi 기본 수준은 L0다([ADR-0022](../../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0022-oh-my-pi-default-level-l0.md)). 이 절은 S4에서 L2(당시 기본)로 한 기록이다. 지금 L2로 다시 하려면 `install --host oh-my-pi --level L2 --target .`로 설치한다. L0 기본 절차는 6장.

> 작업: S4-T02, S4-T05 · 공통 절차: [claude-code.md](claude-code.md) 8장 (시드, 단계 S1 ~ S6, 기대 관찰, 사본). 이 절은 Oh My Pi의 차이만 적는다.

| 항목 | 값 |
|---|---|
| 호스트 | 실행 전 `omp --version` 기록 (S3 실측 19.4.11) |
| 능력 수준 | L2 (S4 당시 기본, 지금은 `--level L2`로 선택) |
| 샌드박스 | `~/novels/ns-sandbox/s4/oh-my-pi-L2/` |
| 실행 | `omp -p --mode json "<명령>" > _logs/<단계>.jsonl` (단계마다 새 실행) |
| 설치 파일 | `.omp/skills/ns-smell/SKILL.md`, `.omp/prompts/ns-smell.md` 포함 |

L2 관찰 (S1, S2에서):

| 확인 | 기대 |
|---|---|
| 역할 호출 | `smell-detect-ep00N`·`smell-rewrite-ep00N`은 순차 그룹이라 `task` 한 번에 작업 1개. 작업이 `[역할 정의]` 문단으로 시작한다 |
| 대기 | `wait`로 끝을 기다리고 폴링(`sleep` 반복)이 없다 |
| 완료 판정 | 오케스트레이터가 보고서 첫 줄과 응답 파일을 확인한 뒤 다음 단계로 간다 |

자동완성은 S3에서 확인했다(`ns-smell` 한 줄).

## 6. smell 스모크 (S5, L0 기본)

> 작업: S5-T05 · 공통 절차: [claude-code.md](claude-code.md) 8장 (단계 S1 ~ S6, 기대 관찰, 사본). 이 절은 Oh My Pi L0의 차이만 적는다. L0 관찰 항목은 [pi.md](pi.md) 8장과 같다.

| 항목 | 값 |
|---|---|
| 호스트 | 실행 전 `omp --version` 기록 |
| 능력 수준 | L0 (기본). `install --host oh-my-pi --target .` 뒤 `install.json`의 `level`이 `L0`인지 확인 |
| 샌드박스 | `~/novels/ns-sandbox/s5/oh-my-pi-L0/` |
| 시드 | `~/novels/ns-sandbox/s5/_seed/`: 저장소 `examples/mini-novel/tutorial-pi-L0/`에서 `MANIFEST.md`, `README.md`, `WRITING_RULES.md`를 빼고 [claude-code.md](claude-code.md) 8.2의 polish 산출물을 지운 사본. 목록은 `~/novels/ns-sandbox/s5/_seed.sha256` |
| 실행 | `omp -p --mode json "<명령>" > _logs/<단계>.jsonl` (단계마다 새 실행) |
| 사본 | `examples/mini-novel/_smoke/oh-my-pi-L0-smell/` |

```sh
SEED=~/novels/ns-sandbox/s5/_seed
mkdir -p "$SEED"
rsync -a --exclude=MANIFEST.md --exclude=README.md --exclude=WRITING_RULES.md "$R/examples/mini-novel/tutorial-pi-L0/" "$SEED/"
cd "$SEED"
rm -f revision/fix_plan.md revision/learnings.md revision/alive-tracker.md
rm -f revision/_workspace/07_*.md revision/_workspace/08_*.md revision/_workspace/09_*.md
rm -rf revision/_workspace/_status/polish-p* revision/_workspace/_replies/polish-p*
find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > ../_seed.sha256
```

L0 관찰 (S1, S2, S6에서. [pi.md](pi.md) 8장과 같은 항목):

| 확인 | 기대 |
|---|---|
| 저하 알림 | 스킬 시작 때 L0 저하 알림 문장(글자 그대로)을 한 번 출력하는가. 횟수를 기록한다 |
| 역할 전환 | `[역할 시작] smell-detector (그룹 smell-detect-ep00N, attempt N)` → 역할 파일 읽기 → 보고서 쓰기 → `[역할 종료] smell-detector -> <출력 경로>`. smell-rewriter도 같다. 선언 수와 역할 파일 읽기 수를 역할 수와 비교한다 |
| 역할 격리 | 재진단이 원고와 카탈로그를 다시 읽고 다시 세는가 |
| 세션 | 단계마다 최대 맥락(이벤트의 토큰 수)을 기록한다 |
