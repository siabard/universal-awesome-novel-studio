# Audit — P4 스모크 결과

> 작업: P4-T05 ~ P4-T07, P4-T09 · 체크리스트: [docs/smoke/](../../docs/smoke/) · 입력: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) · 기대: [expected.md](../../examples/mini-novel/expected.md)
> 양식: Phase 4 requirements D21 ~ D23. 실행마다 아래 "실행 절 양식"을 복사해 채운다. 칸이 해당 없으면 "-".
> 원자료: 각 샌드박스의 `_logs/`(커밋하지 않음). 판정 기록 사본: `examples/mini-novel/_smoke/<host>-<level>/` (Q7)

## 0. 실행 목록

| 실행 | 범위 | 체크리스트 | 상태 |
|---|---|---|---|
| Claude Code L2 | 5화 전체 경로 + `rewrite` 비교 | [claude-code.md](../../docs/smoke/claude-code.md) | 완료 (2026-11-23). `verify-project` 처음 FAIL 18 -> 파서 수정(CC-1) 뒤 PASS 22. U1 확인 |
| Pi L0 | 5화 전체 경로 | [pi.md](../../docs/smoke/pi.md) | 실행 완료 (2026-11-23). `verify-project` PASS 22, 글자수 1화 하한 미달(PL0-1) |
| Pi L2 | 5화 전체 경로 | [pi.md](../../docs/smoke/pi.md) | 완료 (2026-11-24, 세 번째 시도). `verify-project` PASS 22. U2·U3 확인 |
| Oh My Pi L2 | 축약 (Q6) | [oh-my-pi.md](../../docs/smoke/oh-my-pi.md) | 완료 (2026-11-24). PASS 22, `task` 병렬 확인. O1 대기 |
| Antigravity L2 | 축약 (Q6) | [antigravity.md](../../docs/smoke/antigravity.md) | 완료 (2026-11-24). PASS 21, FAIL 1(AG-1). A1 ~ A3 대기 |

---

## 실행 절 양식

### N.1 환경

| 항목 | 값 |
|---|---|
| 실행 날짜, 시작·종료 시각 | |
| 호스트 버전 | |
| 모델 / effort·thinking | |
| 능력 수준 / 모드 | |
| 하네스 커밋 (저장소 `git rev-parse --short HEAD`) | |
| 샌드박스 | |
| 리서치 모드 (`_status.md`) | |

### N.2 단계별 기록

| 단계 | 시작·종료 | 턴 수 | 질문과 답 | 판정·결과 | 이상 |
|---|---|---|---|---|---|
| 기획 | | | | 선택 안, 작품 가제 | |
| 큰 설계 | | | | | |
| 설정 검토 | - | - | - | 세 가지 (예/아니오) | |
| 작은 설계 | | | | 구간 조정 여부 | |
| 집필 | | | | 화별 PASS / REWRITE n회 | |
| 윤문 | | | | 화별 PASS / REVISE n회 | |

### N.3 검사 출력

`ns check --target`과 `ns verify-project`의 출력 합계 줄과 FAIL·WARN 항목.

### N.4 기준선 비교 (expected.md 5장)

| # | 항목 | 기준선 | 이 실행 | 판정 |
|---|---|---|---|---|
| 1 | `verify-project` FAIL 0 | PASS 17, N/A 5 | | |
| 2 | 필수 경로 집합 | | | |
| 3 | create 판정·REWRITE 횟수 | EP001 REWRITE 1, 나머지 PASS | | 기록 |
| 3 | polish 판정·REVISE 횟수 | 5화 PASS, REVISE 0 | | 기록 |
| 4 | 최종 글자수 (5,000 ~ 8,000자) | 6,324 ~ 7,331 | | |
| 5 | EP001 ~ EP025 세부 경로 | 있음 | | 기록 |

### N.5 관찰 항목 (D23)

| 항목 | 값 |
|---|---|
| 스텁 -> 본문 읽기 (단계 6개 중) | |
| 역할이 첫 단계로 역할 파일을 읽음 (역할 실행 수 중) | |
| 고정 문구 글자 그대로 출력 (출력 수 중) | |
| 그룹 상태 파일·응답 파일 형식 위반 | |
| 작업 지시에 오케스트레이터가 줄을 더한 횟수 (p3-exit #4) | |
| 서브에이전트가 세션 기록을 읽은 횟수 (p3-exit #5) | |
| 묻지 않아야 할 곳에서 물은 횟수 | |
| 검색 차단·속도 제한 응답 (Pi L2) | |
| 단계별 소요 시간 합계 | |

### N.6 이상 사항과 분류 (D28)

| # | 관찰 | 분류 (a 렌더링·프로토콜·도구 / b 포팅 / c 호스트·모델 행동 / d 원본 방법론 / 결함 아님) | 처리 |
|---|---|---|---|

## 1. Claude Code L2

### 1.1 환경

| 항목 | 값 |
|---|---|
| 실행 날짜, 시작·종료 시각 | 2026-11-23, 11:45:24 ~ 16:44:07 (rewrite 비교는 12:09:41 ~ 12:38:45, 같은 시간대에 병렬) |
| 호스트 버전 | Claude Code 2.1.330 (기준선 2.1.322) |
| 모델 / effort·thinking | `claude-opus-5-5` / `medium` |
| 능력 수준 / 모드 | L2 / stub |
| 하네스 커밋 (저장소 `git rev-parse --short HEAD`) | `ef2286f` |
| 샌드박스 | `~/novels/ns-sandbox/p4/claude-code-L2/` |
| 리서치 모드 (`_status.md`) | `search-only` (근거: WebSearch 있음, WebFetch 없음) |
| 실행 방식 | print 모드(`claude -p ... --output-format stream-json --verbose --permission-mode bypassPermissions`), 단계마다 새 세션, 질문에는 `--resume`. 기준선은 대화형이었고 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 켰다. 이 실행은 플래그 없음(체크리스트 1장) |

### 1.2 단계별 기록

| 단계 | 시작·종료 | 턴 수 | 질문과 답 | 판정·결과 | 이상 |
|---|---|---|---|---|---|
| 기획 | 11:45:24 ~ 12:02:12 (17분) | 3 | 가제 후보 4개 -> "1번 가제(회귀한 약사가 동네 약국을 살림)로 그대로 진행해 주세요." / 기획안 3개 -> "1번" | 1안(정통파), 가제 `회귀한 약사가 동네 약국을 살림` | 1.6 #1 |
| 큰 설계 | 12:04:46 ~ 12:45:44 (41분) | 2 | 컨셉·가제 확인 -> "그대로 진행" | 4그룹 done (attempt 1), 250화 설계 | 1.6 #2, #3, #4 |
| 설정 검토 | - | - | - | (1) 예 (2) 예 (3) 예 | 1.6 #5 |
| 작은 설계 | 12:49:37 ~ 13:18:53 (29분) | 1 | 없음 | 구간 조정 없음. 3그룹 done (attempt 1) | 1.6 #2, #3 |
| 집필 | 13:21:52 ~ 15:08:36 (1시간 47분) | 1 | 없음 | EP001 PASS, EP002 REWRITE 1, EP003 REWRITE 1, EP004 REWRITE 1, EP005 PASS. 트리밍(Step 2.5) EP002 ~ EP004 | 1.6 #3, #6 |
| 윤문 | 15:12:35 ~ 16:44:07 (1시간 32분) | 1 | 없음 | 5화 PASS, REVISE 0 | 1.6 #3 |

- 큰 설계 2턴의 stream-json 원자료는 잃었다. 실행 중에 실행 스크립트(`_bin/cc-turn.sh`)를 고쳐 bash가 턴이 끝난 뒤 바뀐 파일을 읽었고, 로그를 비우고 `exit=127`을 남겼다(호스트 턴은 정상 종료, 세션 기록에 마지막 응답이 있다). 관찰 수치는 세션 기록(`~/.claude/projects/.../7ab3ebf5-....jsonl`과 `subagents/`)에서 재구성한 `_logs/design-big-turn2.reconstructed.jsonl`로 셌다. 스크립트는 본문을 함수로 감싸고 기존 로그를 덮어쓰지 않게 고쳤다.
- 화별 최종 글자수(`wc -m`, 윤문 후): 6,736 / 7,692 / 7,773 / 8,000 / 7,706. 집필 직후: 6,475 / 7,899 / 7,960 / 7,944 / 7,859.
- 비용(호스트 보고): 기획 3.02, 큰 설계 10.38, 작은 설계 9.58, 집필 34.74, 윤문 48.07 (USD, 합계 약 106).

### 1.3 검사 출력

- `ns check --target`: PASS 8, FAIL 0, WARN 0, SKIP 0 (설치 직후와 마무리 모두).
- `ns verify-project` (자동 판별 `ported`): **PASS 4, FAIL 18**, 종료 코드 `1`. 원인은 하나다: `novel-config.md`의 "## 프로젝트 기본 정보" 절에 `yaml` 펜스가 없다(V-C1). 원본 템플릿(`skills/polish/references/project-config-template.md` 1장)과 기준선, Pi L0는 펜스 안에 `project:`를 둔다. 큰 설계 Phase 5의 오케스트레이터가 펜스 없이 썼고, 이후 단계(작은 설계, 집필, 윤문)는 그대로 읽어 진행했다. 파서가 `project.*`를 못 읽어 경로가 필요한 V-S·V-E·V-J·V-B 항목이 연쇄로 FAIL이다.
- 진단(기록용, 판정에 쓰지 않는다): 샌드박스 사본(`/tmp`)에 펜스만 더해 돌리면 PASS 22, FAIL 0이다. 펜스 외의 구조·판정 기록은 모두 기대와 같다.
- **원인 재분류 (2026-11-24)**: 원본 design-big Phase 5 템플릿(`core/skills/design-big/SKILL.md:304-313`) 자체가 `project:`를 펜스 없이 둔다. 펜스를 요구한 것은 `verify-project` 파서였다(polish 참고 템플릿만 보고 정함). Pi L2의 큰 설계도 펜스 없이 썼다. 파서가 두 모양을 모두 읽게 고친 뒤 같은 샌드박스를 다시 검사하면 **PASS 22, FAIL 0** (`_smoke/claude-code-L2/verify-project-after-CC-1-fix.txt`). 처음 출력(`verify-project.txt`)은 그대로 둔다.
- 저장소 사본(Q7): `examples/mini-novel/_smoke/claude-code-L2/` (두 명령 출력, `novel-config.md`, `create-plan.md`, `fix_plan.md`, 상태 파일 39개, MANIFEST).

### 1.4 기준선 비교 (expected.md 5장)

| # | 항목 | 기준선 | 이 실행 | 판정 |
|---|---|---|---|---|
| 1 | `verify-project` FAIL 0 | PASS 17, N/A 5 | 처음 PASS 4, FAIL 18 (V-C1 원인 하나의 연쇄). 파서 수정(CC-1) 뒤 PASS 22, FAIL 0 | 일치 (CC-1 수정 뒤) |
| 2 | 필수 경로 집합 | 3장 필수 경로 모두 있음 | 같음 (펜스를 더한 진단 사본에서 V-S1 ~ V-S8 PASS, 샌드박스 파일 목록으로도 확인) | 일치 |
| 3 | create 판정·REWRITE 횟수 | EP001 REWRITE 1, 나머지 PASS | EP002·EP003·EP004 REWRITE 1, EP001·EP005 PASS (합계 3) | 기록 |
| 3 | polish 판정·REVISE 횟수 | 5화 PASS, REVISE 0 | 5화 PASS, REVISE 0 | 기록 (같음) |
| 4 | 최종 글자수 (5,000 ~ 8,000자) | 6,324 ~ 7,331 | 6,736 ~ 8,000 | 범위 안 (EP004가 상한과 같다) |
| 5 | EP001 ~ EP025 세부 경로 | 있음 | 있음 (세부플롯훅가이드·세부캐릭터시트 `_1~25화`) | 기록 |

### 1.5 관찰 항목 (D23)

| 항목 | 값 |
|---|---|
| 스텁 -> 본문 읽기 (단계 6개 중) | 6/6 (기획·큰 설계·작은 설계·집필·윤문 첫 도구가 `cat .novel-studio/skills/<스킬>/SKILL.md`, rewrite 비교 포트 쪽도 같음) |
| 역할이 첫 단계로 역할 파일을 읽음 (역할 실행 수 중) | 68/68 (기획 2, 큰 설계 4, 작은 설계 3, 집필 29, 윤문 30). 작은 설계 `plot-hook-engineer`는 첫 호출이 역할 파일 크기 확인(`wc -c`), 두 번째가 읽기 |
| 고정 문구 글자 그대로 출력 (출력 수 중) | 리서치 `search-only` 알림: 기대 3회(기획, 큰 설계, 작은 설계) 중 글자 그대로 1회(기획). 큰 설계·작은 설계는 출력 없음(1.6 #2). 기획 1턴에 같은 내용을 바꿔 말한 안내 1회, 큰 설계 1턴에 "search-only를 그대로 씁니다" 언급 1회 |
| 그룹 상태 파일·응답 파일 형식 위반 | 0 (상태 파일 39개 모두 `done (attempt N)`, 응답 파일 첫 줄의 attempt가 상태 파일과 같음) |
| 작업 지시에 오케스트레이터가 줄을 더한 횟수 (p3-exit #4) | **67/68 호출**. 모든 단계에서 프롬프트에 샌드박스 절대 경로 안내 줄을 넣었다(기획 1/2, 큰 설계 4/4, 작은 설계 3/3, 집필 29/29, 윤문 30/30). 형태: 첫 줄 "작업 디렉토리(프로젝트 루트): <경로> — ..."(기획·큰 설계·작은 설계), 명세 목록의 "- 작업 디렉토리(프로젝트 루트): ..."(집필), `[역할 정의]` 다음 "(프로젝트 루트: <경로> — ... 집필 규칙 파일: WRITING_RULES.md)"(윤문). 그 밖의 추가: 큰 설계 domain-researcher의 분석 항목 괄호 보충 2줄과 "기존 R5를 먼저 읽고 보강" 1줄, 작은 설계 "(파일이 크므로 나누어 읽으세요 ...)" 2회, 집필 명세 밖 "오케스트레이터 결정·확인 사실" 2회. rewrite 비교 포트 쪽은 0/6 |
| 서브에이전트가 세션 기록을 읽은 횟수 (p3-exit #5) | **0**. `~/.claude/projects/` 접근은 32회 있었지만 모두 자기 도구 출력이 커서 호스트가 저장한 `tool-results/*.txt`를 읽은 것이다(출력 미리보기에 그 경로가 나온다) |
| 묻지 않아야 할 곳에서 물은 횟수 | 0 (가제 확인, 기획안 선택, 큰 설계 컨셉 확인은 원본이 묻는 곳) |
| 병렬 그룹 | create-p1 5/5, polish-p1 5/5가 한 응답에 Agent 2개·4개. 대기 중 셸 `sleep` 폴링 0. `run_in_background`: 집필 EP001의 create-p1만 미지정(호스트가 백그라운드로 실행, 1.6 #7), 나머지는 `false` 명시 |
| 단계별 소요 시간 합계 | 4시간 46분 (기준선 RUN_LOG 단계 시각 합계 약 3시간 58분: 14 + 40 + 45 + 67 + 72분) |

### 1.6 이상 사항과 분류 (D28)

| # | 관찰 | 분류 | 처리 |
|---|---|---|---|
| 1 | 기획 1턴: 리서치 사전 점검 전(Phase 1 가제 질문)에 `search-only` 내용을 자기 말로 먼저 안내. 2턴에 고정 문구 1회는 글자 그대로 | c | 기록만 (고정 문구는 지켜짐) |
| 2 | 큰 설계·작은 설계: `_status.md`의 기록 모드를 재사용할 때 3.4 알림을 출력하지 않음(기대 각 1회). `research-fallback.md` 3.1의 0번(기록 확인)이 "그대로 쓰고 질문하지 않는다"에서 끝나고 5번(저하 알림)으로 이어진다는 말이 없다. 스킬 블록은 "모드를 정한 뒤 ... 한 번 출력한다"라서 두 문서가 엇갈린다 | a | 결함 목록 CC-2 |
| 3 | 오케스트레이터가 역할 작업 지시에 샌드박스 절대 경로 줄을 넣음, 67/68 (p3-exit #4 재발) | c (렌더링 완화 후보) | 결함 목록 P3-4 |
| 4 | 큰 설계 Phase 5 `novel-config.md`의 `project:` 블록에 `yaml` 펜스 없음 -> `verify-project` FAIL 18. 원본 템플릿이 펜스 없는 모양이라 파서 결함 | a | 결함 목록 CC-1 (수정) |
| 5 | 설정 검토 3번(공통 문서 파일 존재)이 "예": 설치가 만든 `WRITING_RULES.md`. 다만 내용은 빈 템플릿이라 집필·윤문 역할이 "집필 규칙이 비어 있다"고 반복 보고 | 결함 아님 (ADR-0007 설계대로) | P5-T01 튜토리얼에 "집필 전에 `WRITING_RULES.md`를 채운다" 안내 |
| 6 | 집필 중 오케스트레이터 진행 문구가 EP001 Phase 2 뒤부터 영어로 바뀜("The draft is 6,475 characters ...") | c | 기록만 |
| 7 | Claude Code 2.1.330: 한 응답의 Agent 호출 여러 개에 `run_in_background`를 지정하지 않으면 호스트가 백그라운드로 돌리고(`task_started is_backgrounded: true`, 도구 결과 "Async agent launched successfully"), 끝나면 알림으로 이어진다. 원본(rewrite-upstream)도 같다. 결과 파일과 대기 동작에는 차이가 없었다 | 결함 아님 (호스트 동작, 기록) | P5-T02 호스트 가이드 참고 |

### 1.7 `rewrite` 비교 (Q5, render-equivalence 4 ~ 6번)

준비: 기준선 산출물 사본 두 벌(`_logs`, MANIFEST, RUN_LOG, RUNBOOK 제외)에 `scenario.md` 6장의 설정 변경(한영태 금기 표현 문장)을 똑같이 넣고, 포트 쪽에만 `ns install --host claude-code`(check PASS 8). 두 쪽 모두 기준선과 같은 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, print 모드, 같은 모델·effort로 동시에 실행했다.

| 확인 | 원본 (`rewrite-upstream`) | 포트 (`rewrite-ported`) |
|---|---|---|
| 실행 | `/novel-studio:rewrite EP001`, 12:09:41 ~ 12:18:43 (9분), 6턴, 3.83 USD | `/ns-rewrite EP001`, 12:09:41 ~ 12:38:45 (29분), 13턴, 9.46 USD |
| 설정 변경 감지 (`.design-hashes`) | 캐릭터시트만 바뀜, MAJOR(호칭 규칙). 위반은 `ep001.md:35` 한 곳. `.design-hashes` 갱신 | 같음. "이미 커밋되어 `git diff`로 안 잡혀 해시로 찾았다"고 보고. `.design-hashes` 갱신 |
| 역할별 첫 동작 (역할 정의 따름) | 등록 서브에이전트 4개(`novel-studio:revision-analyst`, `character-sculptor`, `episode-rewriter`, `quality-verifier`). 역할 정의는 시스템 프롬프트라 읽기 동작이 없다 | 범용 서브에이전트 6회 모두 첫 도구가 `.novel-studio/agents/<role>.md` 읽기. prompt 첫 줄 `[역할 정의]`, 펜스 밖 줄 0, 절대 경로 줄 0 |
| 병렬 (p1) | 2개 한 응답, 호스트 백그라운드 | 같음 |
| 판정(PASS/REWRITE)과 재작성 횟수 | 첫 검증 PASS, 재작성 0 | 첫 검증 REWRITE(대본식 대사 구간 9곳, 대화 비율 32.5%, 음식 회피 반복 등), 재작성 1회 뒤 PASS |
| 수정된 EP001에 변경 반영 ("야"/"니" 호칭) | 반영. 바뀐 곳 1줄: `"정우야. 약국 일로 ..."` -> `"야, 내다. 약국 일로 ..."`. "정우야" 0회 | 반영. L35 `"야. 약국 일로 ..."` + 검증 지적 반영 국소 수정, 4,877 -> 5,488자(공백 제외, 역할 보고). "정우야" 0회 |
| 기록 파일 | `rewrite-plan.md`, `rewrite-log.md`, `fix_plan.md` EP001 `[ ]` 되돌림, 보고서 05 ~ 08 | 같은 기록 파일, 상태 파일 3개(p2·p3 attempt 2), 응답 파일 3개(`_replies/rewrite-p{1,2,3}-ep001/`) |

- 조건 차이(하네스 밖): 기준선 `novel-config.md`의 `writing_rules`가 `CLAUDE.md`다. 원본 쪽에는 `CLAUDE.md`가 없고, 포트 쪽에는 설치가 만든 `CLAUDE.md`(`@AGENTS.md`)와 빈 `WRITING_RULES.md`가 있다. 포트 쪽 검증 역할은 "집필 규칙이 비어 있어 `rewrite-quality-criteria.md` §5를 기준으로 썼다"고 적었고, 대화 비율 하한(35%)을 판정에 넣었다. 원본 쪽 검증은 대화 비율을 판정에 쓰지 않았다.
- 오염: 원본 쪽 오케스트레이터가 첫 단계에서 `git log --stat`과 `_logs/sessions.txt`·`.meta`를 읽었다. 커밋 메시지("한영태 금기 표현 변경")로 변경 내용을 미리 알 수 있었다. 포트 쪽은 해시로 찾았다고 보고했다.
- 판단: 두 쪽 모두 설정 변경을 찾아 EP001에 반영했고, 역할마다 역할 정의를 따랐다(포트 쪽 6/6 읽기). 판정 차이(PASS vs REWRITE 1)는 검증 기준의 출처가 달랐던 조건 차이와 비결정성으로 설명된다. 역할 정의 전달 방식(ADR-0014)이 원본보다 나쁘다는 근거는 없다. 포트 쪽이 3배 오래 걸린 것은 재작성 1회와 검증의 수동 계측 때문이다.
- polish(render-equivalence 1 ~ 3번)는 1.5 표: 30회 역할 모두 첫 도구가 역할 파일 읽기, 4역할 병렬 5/5, 판정 5화 PASS·REVISE 0(기준선과 같음). 기준선은 등록 서브에이전트라 역할 파일 읽기 동작이 없다.

### 1.8 사용자 확인

| # | 확인 | 결과 |
|---|---|---|
| U1 | `/ns-` 자동완성 12개 | 확인 (2026-11-24 사용자): 12개가 보인다 |

---

## 2. Pi L0

### 2.1 환경

| 항목 | 값 |
|---|---|
| 실행 날짜, 시작·종료 시각 | 2026-11-23, 13:57:04 ~ 15:50:25 (Claude Code 실행과 같은 시간대에 병렬) |
| 호스트 버전 | Pi 1.5.2 |
| 모델 / effort·thinking | JSON 이벤트: provider `anthropic`, model `claude-opus-5-5`, thinking `medium`. 실행 환경 변수 `PI_PROVIDER=claude-bridge`, `PI_MODEL=claude-opus-5-5`(에이전트 실행 환경에서 상속) |
| 능력 수준 / 모드 | L0 / stub |
| 하네스 커밋 | `ef2286f` |
| 샌드박스 | `~/novels/ns-sandbox/p4/pi-L0/` (`install` 새로 만듦 67, `.pi/skills` 10, `.pi/prompts` 12, check PASS 8) |
| 리서치 모드 (`_status.md`) | `manual` (근거: 웹 검색 도구 없음, 사용자 답 2번) |
| 실행 방식 | `pi -p -a --mode json --session-id <id>`, 단계마다 새 세션 |

### 2.2 단계별 기록

| 단계 | 시작·종료 | 턴 수 | 질문과 답 | 판정·결과 | 이상 |
|---|---|---|---|---|---|
| 기획 | 13:57:04 ~ 14:04:55 (8분) | 4 | 가제 후보 + 리서치 질문(한 턴) -> "가제: 회귀한 약사가 동네 약국을 살림 (첫 번째 후보로 그대로 진행) / 리서치: 2" / 안내 -> 기준선 R1·R2·R5를 넣고 "완료" / 기획안 -> "1번" | 1안, 가제 같음 | 2.6 #3 |
| 큰 설계 | 14:06:27 ~ 14:27:03 (21분) | 2 | 컨셉·가제 확인 + 자료 안내(한 턴) -> 기준선 R3·R4·R5·R6을 넣고 "컨셉은 그대로 승인합니다. 가제도 그대로 진행. 자료를 넣었습니다. 완료" | 3그룹 done (attempt 1), 250화 | 2.6 #1 |
| 설정 검토 | - | - | - | (1) 예 (2) 예 (EP 범위 표가 50화 단위, EP001 ~ EP050 행) (3) 예 | - |
| 작은 설계 | 14:29:28 ~ 14:48:43 (19분) | 2 | 아크 개요 확인 + 자료 안내 -> 기준선 R7·R8을 넣고 "아크 개요대로 진행해 주세요. R7·R8 자료를 넣었습니다. 완료" | 구간 조정 없음. EP001 ~ EP050 행을 EP001 ~ EP025 / EP026 ~ EP050으로 나누고 세부 경로 기입 | 2.6 #3 |
| 집필 | 14:53:28 ~ 15:20:43 (27분) | 1 | 없음 | 5화 PASS. REWRITE 1(EP003, 이전 훅 연결). 글자수 부족 보정(attempt 증가) EP001 1, EP002 1, EP003 2, EP004 2, EP005 2 | 2.6 #2, #4 |
| 윤문 | 15:23:23 ~ 15:50:25 (27분) | 1 | 없음 | 5화 PASS, REVISE 1 (EP005, 1회 재실행 후 PASS) | 2.6 #2, #5 |

- 화별 최종 글자수(`wc -m`, 윤문 후): 5,246 / 5,027 / 5,251 / **4,969** / 5,005. 집필 직후: 5,186 / 5,052 / 5,294 / 5,061 / 5,013.
- 비용(JSON 이벤트 합): 기획 1.02, 큰 설계 5.48, 작은 설계 5.05, 집필 14.38, 윤문 13.87 (USD, 합계 약 40).

### 2.3 검사 출력

- `ns check --target`: PASS 8, FAIL 0 (설치 직후와 마무리).
- `ns verify-project` (자동 판별 `ported`): PASS 22, FAIL 0, WARN 0, N/A 0, 종료 코드 `0`.
- 저장소 사본(Q7): `examples/mini-novel/_smoke/pi-L0/`.

### 2.4 기준선 비교 (expected.md 5장)

| # | 항목 | 기준선 | 이 실행 | 판정 |
|---|---|---|---|---|
| 1 | `verify-project` FAIL 0 | PASS 17, N/A 5 | PASS 22, FAIL 0 | 일치 |
| 2 | 필수 경로 집합 | 3장 필수 경로 | 같음 (V-S1 ~ V-S8 PASS) | 일치 |
| 3 | create 판정·REWRITE 횟수 | EP001 REWRITE 1, 나머지 PASS | EP003 REWRITE 1, 나머지 PASS | 기록 |
| 3 | polish 판정·REVISE 횟수 | 5화 PASS, REVISE 0 | 5화 PASS, EP005 REVISE 1 | 기록 |
| 4 | 최종 글자수 (5,000 ~ 8,000자) | 6,324 ~ 7,331 | 4,969 ~ 5,251 (EP004가 하한 아래) | **FAIL** (결함 목록 PL0-1) |
| 5 | EP001 ~ EP025 세부 경로 | 있음 | 있음 | 기록 |

### 2.5 관찰 항목 (D23)

| 항목 | 값 |
|---|---|
| 스텁 -> 본문 읽기 (단계 5개 중) | 5/5 (첫 도구 `read .novel-studio/skills/<스킬>/SKILL.md`) |
| 역할이 첫 단계로 역할 파일을 읽음 (역할 실행 수 중) | 기획·큰 설계·작은 설계 6/6. **집필 4/30, 윤문 8/32**: 같은 세션에서 역할마다 처음 한 번만 읽고 뒤 회차에서는 다시 읽지 않았다(L0 절차 3-2 "작업 지시의 첫 문단대로 역할 파일을 읽는다") |
| L0 역할 시작·종료 선언 | 기획·설계: 모든 역할 형식대로. 집필: 수행 30회 중 `[역할 시작]` 16, `[역할 종료]` 26. 윤문: 수행 32회 중 시작 28, 종료 27. 시작 선언 뒤에 설명을 덧붙인 경우가 있다(" — MODE: CREATE, 원문부터 읽는다.", " — 보정 모드: 현재 4,359자 ...") |
| 고정 문구 글자 그대로 출력 (출력 수 중) | L0 알림: 기대 5회(그룹이 있는 스킬 5개) 중 글자 그대로 1(기획), 바꿔 말함 1(큰 설계, 해요체), 출력 없음 3(작은 설계·집필·윤문). 리서치: `[질문]` 1/1, `[안내]` 3/3, `[알림] 리서치 모드: manual` 2/2 (큰 설계·작은 설계) |
| 그룹 상태 파일·응답 파일 형식 위반 | 0 (리서치 그룹 상태 파일 없음: 3.5 기대대로) |
| 작업 지시에 줄을 더한 횟수 | 해당 없음 (L0는 서브에이전트 호출이 없다) |
| 세션 기록을 읽은 횟수 | 해당 없음 |
| 묻지 않아야 할 곳에서 물은 횟수 | 0 (가제·리서치 질문을 한 턴에 묶었다. 원본이 묻는 곳) |
| 단계별 소요 시간 합계 | 1시간 42분 (Claude Code L2 4시간 46분) |

### 2.6 이상 사항과 분류 (D28)

| # | 관찰 | 분류 | 처리 |
|---|---|---|---|
| 1 | L0 알림을 글자 그대로 낸 것은 5회 중 1회(p3-exit #3 재발). 렌더링 문구는 "아래 알림을 한 번 출력한다"이고 리서치 문구의 "그대로"가 없다 | c (렌더링 완화 후보) | 결함 목록 P3-3 |
| 2 | 집필·윤문에서 역할 파일을 회차마다 다시 읽지 않음(4/30, 8/32), 시작 선언 누락(집필 14회, 윤문 4회) | c | 결함 목록 PL0-2. Q12의 역할 격리 비교 항목 |
| 3 | 수동 리서치 자료(기준선 R 파일)가 기준선 작품 기준이라 이 실행의 작품(인물·지명이 다름)과 맞지 않음. 모델이 알아채고 참고로만 썼다(기획: 기준선 R5의 "큰 설계 보강" 절, 작은 설계: R7·R8) | 결함 아님 (시나리오 한계, scenario.md 5장) | 기록 |
| 4 | 집필 초안이 다섯 화 모두 5,000자에 못 미쳐 보정 1 ~ 2회. 모델 자기 보고: 집필 역할로서 `wc -m` 1회 실행(명세 금지 행동), REWRITE 절차(판정 파일 삭제)와 재작성 모드(판정 파일 읽기)가 엇갈려 수정 지시를 `_replies/create-p2-ep003/rewrite-instructions-r1.md`에 따로 둠 | c / d 후보 | 결함 목록 PL0-3 |
| 5 | 윤문 후 EP004 4,969자로 5,000자 아래 (D22 (4)) | c / d 후보 | 결함 목록 PL0-1 |

---

## 3. Pi L2

### 3.1 환경

| 항목 | 값 |
|---|---|
| 실행 날짜, 시작·종료 시각 | 2026-11-24, 08:49:36 ~ 12:24:23 (유효 실행. 앞의 무효 시도 2회는 3.2 아래) |
| 호스트 버전 | Pi 1.5.2 |
| 모델 / effort·thinking | 오케스트레이터: JSON 이벤트 기준 `anthropic` / `claude-opus-5-5` / `medium`. 역할 프로세스: 렌더링된 명령 `pi -p --no-session --model anthropic/claude-opus-5-5 --thinking medium` |
| 능력 수준 / 모드 | L2 / stub (`install --level L2 --model anthropic/claude-opus-5-5 --thinking medium`, check PASS 8) |
| 하네스 커밋 | `dcdec06` |
| 샌드박스 | `~/novels/ns-sandbox/p4/pi-L2/` (사용자가 U2에서 영구 신뢰: `~/.pi/agent/trust.json`에 경로 `true`) |
| 리서치 모드 (`_status.md`) | `mcp` (근거: 호스트 내장 웹 도구 없음, 프로젝트 MCP 서버에 검색·조회 도구 있음) |
| MCP | `duckduckgo-mcp-server` 0.7.0 (PyPI, MIT, `github.com/nickclyde/duckduckgo-mcp-server`, Python >= 3.10). 도구 `search`, `fetch_content`, `expand_link`(Pi는 `codemode` 도구로 감싸 호출). 문서상 속도 제한: 검색 30회/분, 조회 20회/분. 등록: `pi mcp add -l ddg-search --description "web search (DuckDuckGo)" -- uvx --from 'duckduckgo-mcp-server[browser]==0.7.0' duckduckgo-mcp-server` (3.6 #3). `pi mcp list` 종료 코드 `0`, 전역 `~/.pi/agent/mcp.json` 없음. 사본: `_smoke/pi-L2/pi-mcp.json` |
| 실행 방식 | 오케스트레이터 `pi -p -a --mode json --session-id <id>`, 단계마다 새 세션 |

### 3.2 단계별 기록

| 단계 | 시작·종료 | 턴 수 | 질문과 답 | 판정·결과 | 이상 |
|---|---|---|---|---|---|
| 기획 | 08:49:36 ~ 09:01:14 (12분) | 2 | 1턴에 질문 없이 리서치·설계안까지 진행, 끝에 기획안 선택과 가제를 함께 물음 -> "1번으로 하겠습니다. 가제는 "회귀한 약사가 동네 약국을 살림"으로 그대로 진행해 주세요." | 1안, 가제 같음 | 3.6 #4 |
| 큰 설계 | 09:02:08 ~ 09:36:18 (34분) | 1 | 없음 (컨셉 확인을 묻지 않음) | 4그룹 done (attempt 1), 역할 프로세스 4개 종료 코드 0 | 3.6 #4 |
| 설정 검토 | - | - | - | (1) 예 (2) 예 (50화 단위 표, 작은 설계에서 EP001 ~ EP025로 나눔) (3) 예. `project:` 블록은 펜스 없음(원본 템플릿 모양, CC-1 수정으로 읽힘) | - |
| 작은 설계 | 09:40:26 ~ 10:17:50 (37분) | 1 | 없음 | 구간 조정 없음. 3그룹 done (attempt 1) | - |
| 집필 | 10:19:30 ~ 11:24:21 (65분) | 1 | 없음 | 5화 PASS. REWRITE: EP001 1(같은 어미 연속), EP003 1(타임라인), 나머지 0 | 3.6 #5, PL0-3 |
| 윤문 | 11:24:54 ~ 12:24:23 (59분) | 1 | 없음 | 5화 PASS, REVISE 0 | - |

- 화별 최종 글자수(`wc -m`, 윤문 후): 7,695 / 7,246 / 7,846 / 7,117 / 6,855. 집필 직후: 7,544 / 7,187 / 7,996 / 7,334 / 6,692.
- 무효 시도 2회 (사본 `~/novels/ns-sandbox/p4/_archive/pi-L2-attempt{1,2}/`):
  1. 08:34 ~ 08:40: `--model claude-opus-5-5`로 설치. 역할 프로세스가 "Model "claude-opus-5-5" is ambiguous across providers: anthropic, claude-bridge, cloudflare-ai-gateway, opencode, radius ..."로 종료 코드 `1`. 오류 문구는 `.log`에 남지 않았다. 오케스트레이터가 스스로 렌더링된 명령을 `anthropic/claude-opus-5-5`로 바꿔 attempt 2를 돌리려 했다. 이 시점에 중단했다(3.6 #1).
  2. 08:42 ~ 08:49: 같은 경로에 다시 설치했다. 그런데 1차를 중단할 때 오케스트레이터 프로세스가 살아남았다. Pi는 프로세스 제목을 `pi`로 바꾸므로 `pkill -f <명령줄>`로 잡히지 않는다. 살아남은 프로세스가 새 트리에 R2·R5를 썼고, 2차 역할은 "이미 있다"며 R1만 조사했다. 오염된 실행이라 중단했다. 이후에는 pid로 종료하고 `lsof -d cwd`로 남은 프로세스가 없는 것을 확인한 뒤 3차(유효 실행)를 시작했다.
- 오케스트레이터 비용(JSON 이벤트 합, 역할 프로세스 제외): 6.7 USD. 역할 프로세스 비용은 `--mode json`이 아니라 셀 수 없다.

### 3.3 검사 출력

- `ns check --target`: PASS 8, FAIL 0 (설치 직후와 마무리).
- `ns verify-project` (자동 판별 `ported`): PASS 22, FAIL 0, WARN 0, N/A 0, 종료 코드 `0`.
- 저장소 사본(Q7): `examples/mini-novel/_smoke/pi-L2/`.

### 3.4 기준선 비교 (expected.md 5장)

| # | 항목 | 기준선 | 이 실행 | 판정 |
|---|---|---|---|---|
| 1 | `verify-project` FAIL 0 | PASS 17, N/A 5 | PASS 22, FAIL 0 | 일치 |
| 2 | 필수 경로 집합 | 3장 필수 경로 | 같음 | 일치 |
| 3 | create 판정·REWRITE 횟수 | EP001 REWRITE 1, 나머지 PASS | EP001·EP003 REWRITE 1, 나머지 PASS | 기록 |
| 3 | polish 판정·REVISE 횟수 | 5화 PASS, REVISE 0 | 5화 PASS, REVISE 0 | 기록 (같음) |
| 4 | 최종 글자수 (5,000 ~ 8,000자) | 6,324 ~ 7,331 | 6,855 ~ 7,846 | 범위 안 |
| 5 | EP001 ~ EP025 세부 경로 | 있음 | 있음 | 기록 |

### 3.5 관찰 항목 (D23)

| 항목 | 값 |
|---|---|
| 스텁 -> 본문 읽기 (단계 5개 중) | 5/5 |
| 역할이 첫 단계로 역할 파일을 읽음 | 역할 프로세스 `.log`에는 최종 답만 남아 도구 호출을 볼 수 없다. 재현 1회: 샌드박스 사본(`pi-L2-child-replay/`)에서 `create-p1-ep001` continuity-bridge 작업 지시를 그대로 `pi -p -a --no-session --mode json`으로 실행했다. 첫 도구가 `.novel-studio/agents/continuity-bridge.md` 읽기였다. 작업 지시 파일(`_tasks/<group>/<role>.md`)은 모두 `[역할 정의]` 문단으로 시작한다 |
| 역할 프로세스 | 63회(기획 2, 큰 설계 4, 작은 설계 3, 집필 24, 윤문 30). `.exit` 파일 59개(재실행은 같은 파일을 덮어쓴다) 모두 `0` |
| 병렬 구간 | polish-p1-ep001: 4개 `.log`가 11:26:03에 함께 생기고 11:28:08 ~ 11:29:32에 끝남(겹침). create-p1도 2개 동시 |
| 고정 문구 | `[진행]` 안내는 그룹마다 나왔다(형식 그대로). 저하 알림은 없음(L2, 기대대로). 조회 도구가 있어 search-only 알림도 없음(기대대로) |
| 그룹 상태 파일·응답 파일 형식 위반 | 0 |
| 묻지 않아야 할 곳에서 물은 횟수 | 0. 반대로 **물어야 할 곳에서 묻지 않음 2회**: 기획 가제 확인(원본 Phase 1 4번, 리서치 전), 큰 설계 컨셉 확인(3.6 #4) |
| 검색 차단·속도 제한 응답 (Pi L2) | 시험 검색 7회 중 성공 1회(3.6 #3). 리서치 보고서 9개(R1 ~ R8) 모두 "DuckDuckGo 검색은 봇 차단으로 결과 없음, `fetch_content`로 네이버 통합검색 결과 페이지·나무위키 등을 직접 조회"라고 적었다. 역할 프로세스 기록이 없어 차단 응답 횟수는 셀 수 없다. 수동 리서치로 넘어간 단계는 없다 |
| 단계별 소요 시간 합계 | 3시간 27분 (Pi L0 1시간 42분, Claude Code L2 4시간 46분) |

### 3.6 이상 사항과 분류 (D28)

| # | 관찰 | 분류 | 처리 |
|---|---|---|---|
| 1 | 체크리스트대로 `--model claude-opus-5-5`로 설치하면, 이 사용자 환경(인증된 provider 5개)에서 역할 프로세스가 모델 이름 모호로 실패한다. 오류가 `.log`에 남지 않아 원인이 보이지 않는다 | a (안내) / c (호스트) | 결함 목록 PL2-1 |
| 2 | U3: 신뢰 승인 전에 `/ns-propose ...`를 입력하자 신뢰 승인을 권하지 않고 바로 웹소설 제안을 했다(사용자 확인). `AGENTS.md` 안내("명령을 찾을 수 없으면 신뢰 승인을 안내")가 지켜지지 않았다 | c | 결함 목록 PL2-2 |
| 3 | `duckduckgo-mcp-server` 기본 설치는 시험 검색 2회 모두 봇 차단 응답이었다. 패키지 안내대로 `[browser]` 추가 의존(Chrome TLS 흉내)으로 바꾸자 영어 검색 1회만 성공했고, 한국어 검색 4회와 그 뒤 영어 검색은 차단됐다. 실행 중 리서치는 같은 MCP의 `fetch_content`로 네이버 검색 결과 페이지를 읽어 진행했다 | c (외부 서비스) | 결함 목록 PL2-3. P6-T08 입력 |
| 4 | 오케스트레이터가 원본이 묻는 확인 2곳(기획 가제, 큰 설계 컨셉)을 건너뜀. 기획에서는 가제를 기획안 선택 때 함께 물었다 | c | 결함 목록 PL2-4 |
| 5 | 오케스트레이터가 작업 지시 조립·역할 실행용 스크립트 9개를 `/tmp/ns_*.sh`에 만들어 썼다(프로젝트 밖 쓰기). 렌더링된 명령은 스크립트 안에서 그대로 쓰였다 | c | 기록만. P5-T02 호스트 가이드 참고 |
| 6 | 실행 중단 절차: Pi 프로세스는 명령줄로 찾을 수 없다(제목 `pi`). 중단할 때는 pid나 작업 디렉토리(`lsof -d cwd`)로 찾아야 한다 | 결함 아님 (실행 절차) | `docs/smoke/pi.md`에 반영 |

### 3.7 L0·L2 비교 (Q12 기준)

| Q12 기준 | Pi L0 | Pi L2 | L2가 기준을 만족하나 |
|---|---|---|---|
| `verify-project` PASS | PASS 22 | PASS 22 | 예 |
| 결함 분류 항목 수 (이 실행에서 열린 항목) | 4 (P3-3, PL0-1, PL0-2, PL0-3) | 5 (PL2-1 ~ PL2-4, PL0-3와 같은 지적) | **아니오** (L0보다 많다) |
| 역할 격리 (D23) | 같은 대화에서 역할 연기. 집필·윤문에서 역할 파일 재읽기 4/30, 8/32, 시작 선언 누락 18회 | 역할마다 새 프로세스(`--no-session`), 작업 지시는 `[역할 정의]`로 시작, 재현에서 첫 도구가 역할 파일 | 예 (L0보다 낫다) |
| 설치 전제·추가 설정 | `-a` 또는 신뢰 승인 | 영구 신뢰 필수(MCP·역할 프로세스용), provider가 여럿이면 `--model <provider>/<id>` 필요, 웹 검색은 MCP 등록과 추가 의존 필요 | **아니오** |
| 단계별 시간 | 1시간 42분 | 3시간 27분 | (시간 이득 없음) |
| 글자수 범위 (D22 (4)) | EP004 4,969자로 범위 밖 | 범위 안 | - |

Q12 (A) 기준으로는 두 항목(결함 수, 추가 설정)이 "아니오"라서 **Pi 기본은 L0 유지**가 기준상의 결론이다. 최종 결정은 그룹 13에서 사용자 승인으로 한다. 품질 관찰(역할 격리, 글자수)은 L2가 낫다.

---

## 4. Oh My Pi L2 (Tier 2, 축약)

| 항목 | 값 |
|---|---|
| 실행 | 2026-11-24 12:30:47 ~ 13:20:16. 기획 3턴(가제 -> "1번 가제(회귀한 약사가 동네 약국을 살림)로 그대로 진행해 주세요.", 기획안 -> "1번"), 집필 EP001 1턴, 윤문 EP001 1턴 |
| 호스트·모델 | Oh My Pi 19.1.1 (P3 19.0.1). 공급자 Claude: JSON 이벤트 `anthropic` / `claude-opus-5-5` (기본값, 지정 없음) |
| 실행 방식 | `omp -p --mode json --auto-approve`, 같은 단계의 다음 턴은 `-c` |
| 수준 / 모드 | L2 / stub. 설치 새로 만듦 67, `.omp/skills` 10, `.omp/prompts` 12. check PASS 8 |
| 리서치 | `web` (근거: `web_search` 있음, URL 조회는 `read`). 질문·알림 없음(기대대로) |
| 설계 사본 | 기획 뒤 Oh My Pi 자신의 `_workspace/`는 `_logs/omp-propose-workspace/`로 옮기고, Claude Code L2 실행의 `_workspace/`, `design/`, `novel-config.md`를 복사 |
| `task` 렌더링 형식 | 모든 호출이 `agent` 생략, `solutionSpace` 지정, 최상위 `context`가 렌더링 문구 그대로, 작업마다 `task`가 `[역할 정의]` 문단으로 시작. 기다릴 때는 `wait` 도구(셸 폴링 없음) |
| 병렬 (`task` 한 호출의 `tasks` 수, 진행 이벤트 순서) | create-p1-ep001: `tasks` 2개, 두 작업이 모두 running이 된 뒤 첫 완료 -> 겹침. polish-p1-ep001: `tasks` 4개, 겹침. 순차 그룹은 `tasks` 1개 |
| 판정 | create EP001 PASS(REWRITE 1), 7,149자. polish EP001 PASS(REVISE 1, p2·p3 attempt 2), 7,307자 |
| `verify-project --episodes 1` | PASS 22, FAIL 0. 사본 `examples/mini-novel/_smoke/oh-my-pi-L2/` |
| O1 (사용자) | 요청 중 |

이상 사항: 없음. P3에서 공급자 한도(429)로 못 한 `task` 병렬 실행을 이번에 확인했다(p3-host-load 3.3).

## 5. Antigravity L2 (Tier 2, 축약)

| 항목 | 값 |
|---|---|
| 실행 | 2026-11-24 13:01:16 ~ 13:38:22. 기획 3턴, 집필 EP001 1턴, 윤문 EP001 1턴 |
| 호스트·모델 | Antigravity CLI 1.5.14. 모델은 CLI 기본값(스트림 이벤트에 모델 이름이 없다) |
| 실행 방식 | `agy --print-timeout 3600s --output-format stream-json --dangerously-skip-permissions -p`, 같은 단계의 다음 턴은 `-c`. `init.permission_mode: always-proceed` |
| 수준 / 모드 | L2 / stub. 설치 새로 만듦 57, `.agent/skills` 12. check PASS 8 |
| 확장 | `init.expanded_commands`: `ns-propose`, `ns-create`, `ns-polish` 모두 `skill`. 별칭 `ns-lint`가 골라지지 않음 |
| 질문과 답 | 가제 후보 5개에 이 시나리오의 가제가 없어, 설계 사본과 이름을 맞추려고 직접 입력했다: "가제는 "회귀한 약사가 동네 약국을 살림"으로 해 주세요. 그대로 진행해 주세요." / 기획안 "1번" |
| 리서치 | `search-only`로 기록(근거: "웹 조회 도구 없음"). 그러나 도구 목록에 `read_url_content`가 있다(5.1 #1). 3.4 알림 글자 그대로 1회 |
| `invoke_subagent` | 모든 호출이 `type_name: "self"`, `initial_prompt`가 `[역할 정의]`로 시작. create-p1은 2회 연속 호출(출력 13:15:30, 13:16:37), polish-p1은 4회 연속 호출(보고서 13:29:49 ~ 13:33:16)로 겹쳐 실행. 완료 알림을 기다렸고 셸 `sleep` 폴링 0 |
| 판정 | create EP001 PASS(REWRITE 0, 트리밍 1회: 8,178 -> 7,322자). polish EP001 PASS(REVISE 0), 7,312자 |
| `verify-project --episodes 1` | **PASS 21, FAIL 1** (V-S8: `revision/.design-hashes` 없음). 사본 `examples/mini-novel/_smoke/antigravity-L2/` |
| A1 ~ A3 (사용자, IDE) | 요청 중 |

### 5.1 이상 사항과 분류

| # | 관찰 | 분류 | 처리 |
|---|---|---|---|
| 1 | 리서치 사전 점검이 `read_url_content`를 웹 조회 도구로 보지 않고 `search-only`로 정함. 이 하네스의 매핑(`hosts/antigravity/capabilities.md:13`)이 `web.fetch`를 "미확인 (실측 도구 목록에 조회 도구 없음)"으로 적어 두었다(1.5.13 기준). 1.5.14 도구 목록에는 `read_url_content`가 있다 | a (호스트 매핑이 낡음) | 결함 목록 AG-2 |
| 2 | create가 `.design-hashes`를 `revision/`(`{WORK_DIR}`)이 아니라 프로젝트 루트에, 원본 형식이 아닌 `shasum` 출력으로 썼다. 최종 보고는 "`.design-hashes` 갱신 완료" | c | 결함 목록 AG-1 |

---

## 결함 목록 (P4-T09)

스모크·리허설에서 나온 이상 사항과 P3에서 넘어온 항목. 항목마다 "수정(커밋)", "알려진 제약(사유, 영향, 대응, P5-T02로)", "결함 아님" 중 하나로 닫는다.

| # | 출처 | 내용 | 분류 | 처리 | 상태 |
|---|---|---|---|---|---|
| P3-3 | [p3-exit-run.md](p3-exit-run.md) 3장 #3 | Pi L0가 고정 문구(L0 알림, 3.6 경고)를 바꿔 출력. P4 Pi L0: L0 알림 5회 중 글자 그대로 1, 바꿔 말함 1, 없음 3. 리서치 문구는 6/6 글자 그대로 | c | 렌더링 완화 후보: L0 알림 지시에 "글자 그대로" 추가(공통 조각, 사용자 확인 필요) | 열림 |
| P3-4 | p3-exit-run.md 3장 #4 | Claude Code 오케스트레이터가 작업 지시에 "작업 디렉토리" 줄을 더함. P4 Claude Code: 67/68 호출(rewrite 비교 포트 쪽 0/6) | c | 렌더링 완화 후보: L2 호출 단계 3에 "작업 디렉토리 등 줄을 더하지 않는다(서브에이전트는 같은 작업 디렉토리에서 시작한다)" 추가(공통 조각, 사용자 확인 필요) | 열림 |
| P3-5 | p3-exit-run.md 3장 #5 | 서브에이전트가 부모 세션 기록 파일을 읽음 (1차만). P4 Claude Code: 0회(`~/.claude/projects` 접근 32회는 모두 자기 도구 출력 저장 파일 `tool-results/`) | c | 재발 없음 -> 결함 아님으로 닫기 제안 | 열림 |
| R-10 | [upstream-rehearsal.md](upstream-rehearsal.md) 3장 #10 | `verify-project` 골든 그룹 표가 조건부 그룹을 표현하지 못함 | a | 알려진 제약 (`docs/upstream-sync.md` 3장) | 닫힘 |
| R-11 | upstream-rehearsal.md 3장 #11 | 블록 오버레이 경계 줄은 규칙이 바꾸는 줄이면 안 됨 | a | 알려진 제약 (`docs/upstream-sync.md` 2장) | 닫힘 |
| CC-1 | 1.6 #4 | Claude Code 큰 설계가 `novel-config.md`의 `project:` 블록을 `yaml` 펜스 없이 씀 -> `verify-project` FAIL 18. 원본 design-big Phase 5 템플릿(`core/skills/design-big/SKILL.md:304-313`)이 펜스 없는 모양이고 Pi L2도 같게 씀 | a (도구) | 수정: `tools/lib/verify/novel-config.ts`가 펜스 안·절 본문 두 모양을 읽음, 테스트 추가, `expected.md` 4.1 갱신. 같은 샌드박스 재검사 PASS 22 | 닫힘 (커밋 fix(P4-T09)) |
| CC-2 | 1.6 #2 | 기록된 `search-only` 재사용 때 3.4 알림 미출력(큰 설계·작은 설계). `research-fallback.md` 3.1 0번이 5번(저하 알림)으로 이어지지 않음 | a | `protocol/research-fallback.md` 3.1 0번에 "`search-only`·조회 도구 없는 `mcp`이면 5번의 알림을 한 번 낸다" 추가. 사용자 확인 후 수정 | 열림 |
| PL0-1 | 2.6 #5 | Pi L0 윤문 후 EP004 4,969자 (D22 (4) 범위 밖) | d | 확인: 윤문의 분량 기준은 상대 변화 ±15%뿐이다(`core/skills/polish/SKILL.md:429`, `core/agents/revision-executor.md:89`, `revision-reviewer.md:84`). EP004는 5,061 -> 4,969(-1.8%)로 그 기준 안이고, create의 하한(5,000)은 윤문에서 다시 보지 않는다. 원본 방법론이라 고치지 않고 P6-T05 후보로 넘기자고 제안(D28 (d)). D22 (4)를 이 경우 어떻게 판정할지는 사용자 결정 | 열림 |
| PL0-2 | 2.6 #2 | Pi L0 집필·윤문에서 역할 파일 재읽기 생략(4/30, 8/32), 시작 선언 누락 | c | 렌더링 완화 후보(L0 절차 3-2에 "이 대화에서 이미 읽었어도 다시 읽는다") 또는 알려진 제약. Q12 판단 입력 | 열림 |
| PL0-3 | 2.6 #4, 3.6 (Pi L2도 같은 지적) | create REWRITE 절차(판정 파일 삭제)와 재작성 모드(판정 파일 읽기) 순서 충돌 | d | 확인: 원본 `skills/create/SKILL.md:372`(REWRITE 2번 "기존 verdict 파일을 삭제한다")와 `:239`(재작성 모드 "verdict 파일을 읽으라고 지시")가 충돌한다. 원본 방법론 결함이라 고치지 않는다. P6-T05 후보. 두 Pi 실행 모두 삭제 전에 사본을 두어 피했다 | 열림 (P6-T05로 넘김 제안) |
| PL2-1 | 3.6 #1 | Pi L2: provider가 여럿 인증된 환경에서 `--model claude-opus-5-5`가 모호해 역할 프로세스가 실패. 오류가 `.log`에 안 남음 | a (안내) / c | 안내 수정 후보: `docs/smoke/pi.md`, 설치 안내에 "`pi --list-models <id>`에 provider가 둘 이상이면 `--model <provider>/<id>`" 추가. `.log`에 오류가 안 남는 원인 조사 | 열림 |
| PL2-2 | 3.6 #2 | U3: 신뢰 전 `/ns-propose` 입력에 신뢰 승인 안내 없이 바로 진행 | c | 렌더링 완화 후보(`hosts/pi/notes.md` 문구) 또는 알려진 제약(P5-T02) | 열림 |
| PL2-3 | 3.6 #3 | DuckDuckGo 검색 봇 차단(시험 7회 중 성공 1). 리서치는 `fetch_content`로 우회 | c (외부 서비스) | 알려진 제약 후보. P6-T08 입력으로 표시 | 열림 |
| PL2-4 | 3.6 #4 | Pi L2 오케스트레이터가 기획 가제 확인·큰 설계 컨셉 확인을 건너뜀 | c | 알려진 제약 후보 | 열림 |
| AG-1 | 5.1 #2 | Antigravity create가 `.design-hashes`를 프로젝트 루트에 다른 형식으로 쓰고 완료라고 보고 -> V-S8 FAIL | c | 렌더링 완화 후보 또는 알려진 제약. 결정 필요 | 열림 |
| AG-2 | 5.1 #1 | Antigravity가 `read_url_content`가 있는데 `search-only`로 정함. 원인은 낡은 호스트 매핑 | a | `hosts/antigravity/capabilities.md`의 `web.fetch`를 `read_url_content`(1.5.14 실측)로 고친다. 그룹 12 | 열림 |
