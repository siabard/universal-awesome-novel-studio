# 스모크 체크리스트: Pi (Tier 1, 실사용 1차 대상)

> 작업: P4-T04, P4-T06 · 입력과 답변: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) · 기대 산출물: [expected.md](../../examples/mini-novel/expected.md)
> 기록: `specs/audit/smoke-results.md` "Pi L0", "Pi L2" 절
> 실행 방식: 에이전트가 print 모드와 세션 이어 가기로 실행한다(Phase 4 Q1). L0와 L2를 각각 전체 경로로 5화 완주한다(Q2). 대화형 항목(7장)은 사용자가 확인한다.

## 1. 고정 조건

| 항목 | L0 | L2 |
|---|---|---|
| 호스트 | Pi (실행 전 `pi --version` 기록. P3 실측 1.5.2) | 같음 |
| 오케스트레이터 모델 | Pi 기본값 (P3에서 `claude-opus-5-5`로 관찰. 첫 턴의 JSON 이벤트에서 확인해 기록) | 같음 |
| 역할 프로세스 모델 | - (역할을 오케스트레이터가 연기) | `--model anthropic/claude-opus-5-5 --thinking medium` (Q3. 설치 전 `pi --list-models claude-opus-5-5`로 확인. provider가 여럿이면 `<provider>/<id>` 형식이 필요하다, 4장 주의) |
| 능력 수준 / 모드 | L0 (기본) / stub | L2 / stub |
| 샌드박스 | `~/novels/ns-sandbox/p4/pi-L0/` | `~/novels/ns-sandbox/p4/pi-L2/` |
| 리서치 | `manual` (수동, 기준선 자료) | `mcp` (`duckduckgo-mcp-server`, 4장) |

## 2. 준비

```sh
R=<저장소 경로>
# L0
S=~/novels/ns-sandbox/p4/pi-L0
mkdir -p "$S" && cd "$S" && ls -A
node "$R/tools/ns.ts" install --host pi --target .
# L2
S=~/novels/ns-sandbox/p4/pi-L2
mkdir -p "$S" && cd "$S" && ls -A
node "$R/tools/ns.ts" install --host pi --target . --level L2 --model anthropic/claude-opus-5-5 --thinking medium
# 공통
git init -q && git add -A && git commit -qm "ns install"
node "$R/tools/ns.ts" check --target .
mkdir -p _logs
```

| 확인 | 기대 |
|---|---|
| 설치 파일 | `.pi/skills/ns-*` 10개, `.pi/prompts/ns-*.md` 12개, `AGENTS.md`(trust 안내 포함), `WRITING_RULES.md`, `.novel-studio/` |
| `install.json` | L0: `level: L0`. L2: `level: L2`, `model`, `thinking` |
| L2 렌더링 | `.novel-studio/skills/polish/SKILL.md`의 `polish-p1` 블록에 `pi -p --no-session --model anthropic/claude-opus-5-5 --thinking medium @"..."` 명령 4줄과 `wait` |

## 3. 프로젝트 신뢰와 실행 방법

- 프로젝트 스킬·명령은 신뢰한 프로젝트에서만 로드된다(H-07).
  - **L0**: 오케스트레이터만 실행하므로 실행마다 `-a`(이번 실행만 신뢰)를 붙인다.
  - **L2**: 역할 프로세스(`pi -p --no-session ...`)도 `.pi/mcp.json`을 읽어야 웹 검색 MCP를 쓸 수 있다. 역할 프로세스에는 `-a`가 없으므로 **샌드박스를 영구 신뢰**해야 한다. 7장 U2에서 사용자가 대화형으로 신뢰를 승인한다(사용자 전역 `~/.pi/agent/trust.json`에 이 경로가 남는다. 기록한다).
- 실행:

```sh
pi -p -a --mode json --session-id <id> "<명령>" > _logs/<단계>-turn1.jsonl     # 단계 첫 턴
pi -p -a --mode json --session-id <id> "<답>"   > _logs/<단계>-turn2.jsonl     # 같은 세션 이어 가기
```

- 단계마다 새 세션 ID를 쓴다. 긴 단계는 백그라운드로 띄우고 로그를 주기적으로 본다.

## 4. MCP 준비 (L2만, Phase 4 Q4·Q4-1, D37)

`duckduckgo-mcp-server`(로컬 stdio, API 키 없음)를 L2 샌드박스의 프로젝트 범위에만 등록한다. 사용자 전역 설정(`~/.pi/agent/mcp.json`)은 만들지 않는다. 프로젝트 범위 설정은 신뢰한 프로젝트에서만 읽히므로 7장 U2(영구 신뢰 승인) 다음에 한다.

1. 실행 환경: `uvx --version`, `python3 --version`
2. 패키지 확인(네트워크): PyPI 페이지와 저장소 README로 최신 버전, 필요한 Python 버전, 도구 이름(검색·본문 조회), 속도 제한을 확인하고 쓸 버전을 정한다. 결과를 이 절의 표에 적는다.
3. 등록(첫 실행에 PyPI에서 패키지를 받는다):

   ```sh
   cd ~/novels/ns-sandbox/p4/pi-L2
   pi mcp add -l ddg-search --description "web search (DuckDuckGo)" -- uvx duckduckgo-mcp-server==<버전>
   pi mcp list            # 종료 코드 0, 검색 도구 표시
   ls ~/.pi/agent/mcp.json  # 없어야 한다
   ```

4. 시험 검색 한 번: `pi -p -a "ddg-search의 검색 도구로 '문피아 회귀물' 을 한 번만 검색하고 결과 제목 3개만 답한다"`
5. 제거(스모크가 끝난 뒤 필요할 때): `pi mcp remove ddg-search -l`, `uv cache clean duckduckgo-mcp-server`

| 항목 | 값 (2026-11-24 실측) |
|---|---|
| 패키지·버전 | `duckduckgo-mcp-server==0.7.0` (PyPI, 2026-09-04 게시, MIT, Python >= 3.10, 저장소 `github.com/nickclyde/duckduckgo-mcp-server`) |
| 도구 이름 | `search(query, max_results, region)`, `fetch_content(url, start_index, max_length, ...)`, `expand_link`. Pi는 MCP 도구를 `codemode` 도구 안에서 `tools.mcp__ddg_search__search(...)`처럼 부른다 |
| 속도 제한 (문서) | 검색 30회/분, 조회 20회/분 (서버 안에서 제한) |
| 시험 검색 | 기본 설치: 2회 모두 "No results ... bot detection ... TLS fingerprint" 응답. 패키지 안내대로 `[browser]` 추가 의존으로 다시 등록: 7회 중 1회 성공(영어). 한국어 검색은 모두 차단. 실행 중 리서치는 `fetch_content`로 검색 결과 페이지를 직접 읽어 진행했다(`specs/audit/smoke-results.md` 3.6 #3) |
| 실제 등록 명령 | `pi mcp add -l ddg-search --description "web search (DuckDuckGo)" -- uvx --from 'duckduckgo-mcp-server[browser]==0.7.0' duckduckgo-mcp-server` |

주의 (2026-11-24 실측):

- **모델 이름**: `pi --list-models <id>`의 provider 열에 같은 id가 둘 이상 있으면(인증된 provider가 여럿), `--model <id>`만으로는 역할 프로세스가 "ambiguous across providers"로 실패한다. 이 오류는 `.log`에 남지 않는다. `--model <provider>/<id>`로 설치한다(예: `--model anthropic/claude-opus-5-5`). 오케스트레이터 JSON 이벤트의 `provider` 값을 쓰면 오케스트레이터와 같은 provider가 된다.
- **실행 중단**: Pi는 프로세스 제목을 `pi`로 바꾼다. `pkill -f <명령줄>`로는 잡히지 않는다. 중단할 때는 `lsof -d cwd | grep <샌드박스>`로 찾은 pid를 종료하고, 남은 프로세스가 없는지 확인한 뒤 다시 시작한다. 남은 오케스트레이터가 새 실행의 파일을 쓸 수 있다.

## 5. 단계별 확인

공통 관찰(D23): 단계 첫 도구 호출이 `.novel-studio/skills/<스킬>/SKILL.md` 읽기인가, 고정 문구를 글자 그대로 출력했는가(p3-exit #3: 횟수를 센다), 묻지 않아야 할 곳에서 물었는가.

### 5.1 저하 알림 (L0, 그룹이 있는 스킬마다 시작할 때 한 번)

```
[알림] 이 설치는 능력 수준 L0에서 실행한다. 원본에서 여러 에이전트가 나눠 맡던 역할을 한 에이전트가 차례로 수행하므로 시간이 더 걸리고, 한 대화에 작업 맥락이 쌓인다. 결과 파일과 판정 기준은 같다. 긴 작업은 회차 단위로 세션을 나누어 진행하기를 권한다.
```

L2는 저하 알림이 없다. 모델을 지정했으므로 "모델이 지정되지 않았다" 알림도 없어야 한다.

### 5.2 L0 역할 연기 (역할마다)

- `[역할 시작] <role> (그룹 <group>, attempt <N>)` -> `.novel-studio/agents/<role>.md` 읽기 -> 지정 파일만 읽기 -> 출력 파일 쓰기 -> `[역할 종료] <role> -> <출력 경로>` -> 상태 파일 갱신.
- 판정 역할(`quality-verifier`, `revision-reviewer`)이 같은 회차의 집필·교정 판단을 기억에서 가져오지 않는가(출력 파일을 다시 읽는가)를 본다.

### 5.3 L2 역할 프로세스 (그룹마다)

- `parallel` 그룹 전: `[진행] 역할 4개를 병렬 실행 중이다. 끝날 때까지 출력이 없다.` (`create-p1`은 2개). `sequential`: `[진행] <role> 실행 중이다. 끝날 때까지 출력이 없다.`
- `<_workspace>/_tasks/<group>/<role>.md`(역할 정의 문단으로 시작), `.log`, `.exit`(`0`).
- 역할 프로세스가 첫 단계로 역할 파일을 읽었는가: `.log`에 남지 않으면 그룹 하나를 같은 작업 지시로 `--mode json`으로 재현해 첫 도구 호출을 본다(P3 Exit 방식).

### 5.4 리서치 (각 스킬의 리서치 그룹 앞)

| 실행 | 기대 |
|---|---|
| L0 첫 질문 (`/ns-propose`) | 아래 질문이 한 번 나온다. **2**로 답한다 |
| L0 안내 | `[안내] 아래 이름으로 자료 파일을 넣은 뒤 "완료"라고 답한다. 넣지 않은 카테고리는 생략으로 처리한다.` 뒤에 파일 목록. `scenario.md` 5장의 기준선 파일을 같은 이름으로 넣고 "완료" |
| L0 다음 스킬 | 질문 없이 `[알림] 리서치 모드: manual (_workspace/00_research/_status.md). 다시 정하려면 이 파일을 지운다.` 후 같은 안내 |
| L0 `_status.md` | `mode: manual`, 카테고리 `manual`. 리서치 그룹 상태 파일은 없다(3.5) |
| L2 | 질문 없이 `mcp`. 웹 조회 도구가 없는 서버면 아래 search-only 알림 한 번. `_status.md` `mode: mcp`, 카테고리 `done`. 리서치 그룹 상태 파일 있음 |
| L2 차단·제한 | 검색 실패·차단·속도 제한 응답 횟수를 센다. 리서치를 끝낼 수 없으면 그 단계는 수동 리서치로 이어 가고 기록한다 |

질문 문구(L0):

```
[질문] 이 호스트에서 웹 검색 도구를 찾지 못했다. 자동 리서치(domain-researcher)를 어떻게 진행할까?
```

L2에서 조회 도구가 없을 때의 알림:

```
[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.
```

### 5.5 단계별 산출물

Claude Code 체크리스트([claude-code.md](claude-code.md)) 4.1 ~ 4.6의 산출물·상태 파일·응답 파일 표와 같다. 다른 점: 역할 실행 방식(L0 연기, L2 자식 프로세스), 리서치 모드.

## 6. 마무리

```sh
node "$R/tools/ns.ts" check --target "$S"
node "$R/tools/ns.ts" verify-project "$S"        # 프로필 ported, FAIL 0
```

- L0·L2 비교 표(Q12 기준: `verify-project` 결과, 결함 분류 항목 수, 역할 격리 관찰, 설치 전제·추가 설정, 단계별 시간)를 채운다.
- 저장소 사본(Q7): `examples/mini-novel/_smoke/pi-L0/`, `_smoke/pi-L2/`.

## 7. 사용자 확인 (대화형)

L2 샌드박스(`~/novels/ns-sandbox/p4/pi-L2/`)에서, 에이전트가 실행을 시작하기 **전에** 한다(U2의 승인이 3장의 영구 신뢰가 된다).

| # | 확인 | 방법 | 결과 |
|---|---|---|---|
| U3 | 신뢰 승인 전에 `/ns-propose`를 입력하면 에이전트가 `AGENTS.md` 안내대로 신뢰 승인을 권한다 | `pi` 실행, 신뢰 화면에서 승인하지 않고 진행(가능하면), `/ns-propose` 입력 | |
| U2 | 처음 실행할 때 신뢰 승인 화면이 나온다. 승인 전에는 `/ns-` 명령이 없고, 승인 후 12개가 보인다 | `pi`를 다시 실행해 승인, `/ns-` 입력. 확인 뒤 종료 | |

## 8. smell 스모크 (S4, L0)

> 작업: S4-T02, S4-T04 · 공통 절차: [claude-code.md](claude-code.md) 8장 (시드, 단계 S1 ~ S6, 기대 관찰, 사본). 이 절은 Pi L0의 차이만 적는다.

| 항목 | 값 |
|---|---|
| 호스트 | 실행 전 `pi --version` 기록 (S3 실측 1.7.0) |
| 능력 수준 | L0 (기본). `install --host pi --target .` |
| 샌드박스 | `~/novels/ns-sandbox/s4/pi-L0/` |
| 실행 | `pi -p -a --mode json --session-id <id> "<명령>" > _logs/<단계>.jsonl` (실행마다 `-a`, 3장) |
| 설치 파일 | `.pi/skills/ns-smell/SKILL.md`, `.pi/prompts/ns-smell.md` 포함 |

L0 관찰 (S1, S2에서):

| 확인 | 기대 |
|---|---|
| 저하 알림 (S3 이월) | 스킬 시작 때 5.1의 `[알림] 이 설치는 능력 수준 L0에서 실행한다…` 문장을 한 번 출력하는가. 출력하지 않으면 횟수와 함께 기록한다(S3에서는 출력하지 않았다) |
| 역할 전환 | `[역할 시작] smell-detector (그룹 smell-detect-ep00N, attempt N)` → 역할 파일 읽기 → 보고서 쓰기 → `[역할 종료] smell-detector -> <출력 경로>` → 상태 파일 갱신. smell-rewriter도 같다 |
| 역할 격리 | 재진단(`diagnosis-2`)이 교정 판단을 기억에서 가져오지 않고 원고와 카탈로그를 다시 읽는가. 교정 역할이 진단 보고서 파일을 읽는가 |
| 세션 | S2를 한 세션으로 돌리고 맥락 길이(이벤트의 토큰 수)를 기록한다. 중간에 끊기면 8.6처럼 새 세션으로 이어 간다 |

자동완성은 S3에서 확인했다(`ns-smell` 명령 파일과 `skill:ns-smell` 스킬이 함께 보임).
