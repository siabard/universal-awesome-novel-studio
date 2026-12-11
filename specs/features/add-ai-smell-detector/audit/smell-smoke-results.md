# Audit — smell 스모크 결과 (S4)

> 작업: S4-T03 ~ S4-T05, S4-T07 · 명세: [S4 requirements](../2026-12-11-phase-4-validation/requirements.md) · 체크리스트: [docs/smoke/claude-code.md](../../../../docs/smoke/claude-code.md) 8장, [pi.md](../../../../docs/smoke/pi.md) 8장, [oh-my-pi.md](../../../../docs/smoke/oh-my-pi.md) 5장
> 샌드박스: 저장소 밖 `~/novels/ns-sandbox/s4/<host>-<level>/` · 저장소 사본: `examples/mini-novel/_smoke/<host>-<level>-smell/`

## 1. 공통 시드

| 항목 | 값 |
|---|---|
| 원천 | `~/novels/ns-sandbox/p4/claude-code-L2/` (0.1.0 설치, P4 스모크 완주. 커밋 `9d76b55`는 설치 시점이고 산출물은 커밋되지 않은 채 남아 있다. 읽기만 함) |
| 위치 | `~/novels/ns-sandbox/s4/_seed/` (2026-12-11 생성) |
| 뺀 것 | 설치 파일, `.git/`, `_logs/`, polish 기록·보고서·블랙보드 (체크리스트 8.2) |
| 파일 | 80개: `_workspace/` 31, `design/` 5, `episode/` 5, `revision/` 37, `novel-config.md`, 제안서 |
| 목록 | `~/novels/ns-sandbox/s4/_seed.sha256` (sha256 `4cd1129b3d96de62aaf0ed46681a7194a60632cf3628d58b6fb4e06f0648e65b`) |
| 시드 확인 | 임시 사본에 Claude Code 설치 후 `verify-project`: PASS 16, FAIL 6(V-S7, V-S8, V-J3, V-J4, V-B2, V-B3 — 모두 polish 기록), N/A 3(V-X1 ~ V-X3) |
| `WRITING_RULES.md` | P4 설치본은 0.1.0 템플릿 그대로였다(차이 0). 새 설치본 템플릿(AI 냄새 절 포함)을 쓴다 |

원고 (P4에서 polish를 한 번 거친 글):

| 화 | sha256 | 글자수 (`wc -m`) |
|---|---|---|
| ep001 | `cc53f6cd1d0c46d277d7a29648280408f8bfe74f7150c809fd254b2438287e10` | 6,736 |
| ep002 | `9cb5da71b4d8a7b08302b392bc4ed95c37e3576f4321bbf4c33f61829b4b2050` | 7,692 |
| ep003 | `51323536870bcbfaa93472c94d7e146fcdabc1c129992162fc63276b1d06d03b` | 7,773 |
| ep004 | `1f0615771260dae9c8693013cc02c398d2b1a172318e8c208c03b41a0c0f6b92` | 8,000 |
| ep005 | `e7bfee990de6cabdd0db5dbca289dcbef0bd1c393ee79d7ee930fbaf0116899c` | 7,706 |

공통 사건: 2026-12-11 18:12에 진행 중이던 세 실행(Claude Code 윤문, Pi 윤문, Oh My Pi smell 본 실행)이 외부 SIGTERM으로 함께 끊겼다. 같은 명령으로 다시 실행했다.

## 2. Claude Code L2 — 뺌 (기록만)

2026-12-11 사용자 결정으로 Claude Code smell 스모크를 뺐다(원본 하네스가 Claude Code용이다). 윤문 EP005 진행 중에 멈추고 샌드박스를 커밋했다(`1b435a5`). 그때까지의 관찰을 남긴다. PASS/FAIL 판정은 하지 않는다.

| 단계 | 관찰 |
|---|---|
| 환경 | `claude` 2.1.345, 모델 `claude-opus-5-5`, 샌드박스 `~/novels/ns-sandbox/s4/claude-code-L2` |
| S1 `--report` | 5화 모두 `diagnosis-1.md`(첫 줄 형식 맞음), 5화 모두 SMELLY. 서브에이전트(general-purpose)가 역할 파일·카탈로그를 읽고 단일 `grep -cE`·`grep -nE`로 셈. `diagnosis-*` 쓰기는 막히지 않음(S3 수정 확인). 18분, 19턴 |
| S2 강제 중단 (Q7) | EP001 `changes-1.md`가 생긴 직후 끊음. 이때 오케스트레이터는 5화 백업을 한꺼번에 미리 만들어 두었다(SKILL.md 1.3은 "교정 시도 1 직전"). 재실행은 EP001 교정 1이 끝난 것으로 보고(원고 diff와 변경 보고서 대조) 진단 2부터 이어 감. 새 백업 없음 |
| S2 결과 | EP001 RESIDUAL 4(attempt 3), EP002·EP003 CLEAN(attempt 2), EP004·EP005 CLEAN(attempt 3). EP001·EP004는 재진단에서 검출이 늘었다고 요약에 적음. 40분, 39턴 |
| S3 재실행 | 할 일 없음, 원고 변경 없음 |
| S4 윤문 | EP001 ~ EP004 `[x]`, EP005 진행 중 중단 |
| 교정 품질 | 바뀐 문단 60개. 보존 위반 후보 3건을 [품질 검토](smell-quality-review.md) 4장에 적음 |

## 3. Pi L0

| 항목 | 값 |
|---|---|
| 환경 | `pi` 1.7.0, 모델 `anthropic/claude-opus-5-5`, 수준 L0, 샌드박스 `~/novels/ns-sandbox/s4/pi-L0` |
| 커밋 | 시드 `bf12c0c` → S1 `22c19c7` → S2 `47b1885` → S3 `398ec88` → S4 `73ee569` → `ns update` `9267097` → S6 `17948ed` |
| 사본 | [`examples/mini-novel/_smoke/pi-L0-smell/`](../../../../examples/mini-novel/_smoke/pi-L0-smell/MANIFEST.md) |

| 단계 | 결과 | 관찰 |
|---|---|---|
| S1 `--report` | PASS | EP001·EP003·EP004·EP005 SMELLY, EP002 CLEAN. 진행 기록 `[ ] … (report <판정>, attempt 1)`. 원고 무변경. 7분 |
| S2 본 실행 | PASS | 진단 1 재사용. SMELLY 네 화를 백업 `ep00N.r1.md` → 교정 1 → 진단 2에서 모두 CLEAN. EP002는 `CLEAN (attempt 1)`, 백업 없음. 변경 보고서 16행, 원고 diff 15문단. 5분 |
| S3 재실행 | PASS | 할 일 없음, 원고·기록 무변경 |
| S4 윤문 | PASS (WARN 1) | 18:12 SIGTERM(EP003 진행 중) 뒤 같은 명령으로 EP003부터 이어 감. `fix_plan.md` 5화 `[x]`. EP005 최종 판정 REVISE(REVISE 1회 뒤, polish 규칙대로 종료) → `verify-project` V-J4 WARN |
| S5 검사 | PASS | `verify-project` PASS 24, FAIL 0, WARN 1(V-J4 EP005 REVISE). V-X1 ~ V-X3 PASS. `check --target` PASS 8. 원고 밖 파일(`WRITING_RULES.md`, `novel-config.md`, `design/`) 변경 0 |
| S6 polish 후 `--report --redo` (기록만) | — | 이전 보고서·그룹 기록이 `ep00N/prev-1/`로 옮겨짐, 백업 새로 만들지 않음. EP001만 SMELLY(SM-B04 MAJOR 1, MINOR 2), 나머지 CLEAN |

L0 관찰 (S1, S2, S6):

| 확인 | 결과 |
|---|---|
| L0 `[알림]` 문장 (S3 이월) | 0/4 실행. 한 번도 출력하지 않았다. P4의 P3-3(5회 중 1회)과 같은 현상 → 알려진 제약 K-1 |
| 역할 전환 선언 | S1: 시작·종료 5/5. S2: 역할 8개(교정 4, 재진단 4) 중 시작 선언 5, 종료 선언 5. EP003 ~ EP005는 교정 시작과 재진단 종료만 선언하고 두 역할을 한 덩어리로 처리 |
| 역할 파일 재읽기 | S2: smell-rewriter 2/4, smell-detector 1/4. 나머지는 첫 읽기를 기억으로 씀 |
| 역할 격리 | 재진단은 원고를 다시 읽고 패턴을 다시 셈(`grep -cE`·`grep -nE` 98회). 진단 보고서는 21개 패턴 집계 표를 모두 채움 |
| 세션 | 단계마다 한 세션. 최대 맥락 S1 169k, S2 179k, S6 206k 토큰 |

## 4. Oh My Pi L2

### 4.1 첫 실행 (결함 발견, 증거로 보존)

샌드박스 `~/novels/ns-sandbox/s4/oh-my-pi-L2`. S1 `ce39708`(EP001·EP003·EP005 SMELLY, EP002·EP004 CLEAN) 뒤 S2 도중 18:12 SIGTERM(EP001 ~ EP004 `[x]`, EP005 교정 1 직후). 같은 명령을 다시 보내자 끝난 네 화를 진단 1부터 다시 했다(결함 F-1, 5장). 결과 커밋 `2b9651d`. 이 사본은 판정에 쓰지 않는다.

### 4.2 재검증 사본 (판정 대상)

| 항목 | 값 |
|---|---|
| 환경 | `omp` 19.4.11, 모델 `anthropic/claude-opus-5-5`, 수준 L2, 샌드박스 `~/novels/ns-sandbox/s4/oh-my-pi-L2-r2` (첫 실행의 S1 커밋 `ce39708`에서 복제, `ns update`로 F-1 수정 반영) |
| 커밋 | `ce39708` → `ns update` `dfb044d` → S2a(강제 중단) `3cd7fd7` → S2 `5c51471` → S3 `582b668` → S4 `51e5963` → S6 `98d2572` |
| 사본 | [`examples/mini-novel/_smoke/oh-my-pi-L2-smell/`](../../../../examples/mini-novel/_smoke/oh-my-pi-L2-smell/MANIFEST.md) |

| 단계 | 결과 | 관찰 |
|---|---|---|
| S1 `--report` | PASS | 첫 실행과 같음. 7분 |
| S2 + 강제 중단·재개 (Q7) | PASS | EP002가 `[x]`가 된 직후 끊고 같은 명령을 다시 보냄. EP001·EP002는 "건너뜀(이미 끝남)", EP003은 기록된 백업 `ep003.r1.md`를 다시 쓰고 이어 감. 결과: EP001 CLEAN(attempt 3), EP002 CLEAN(1), EP003 CLEAN(2), EP004 CLEAN(1), EP005 CLEAN(2). 변경 보고서 22행, 원고 diff 19문단 |
| S3 재실행 | PASS | 할 일 없음. `--redo` 안내 출력 |
| S4 윤문 | PASS | `fix_plan.md` 5화 `[x]`, 모두 PASS. 39분 |
| S5 검사 | PASS | `verify-project` PASS 25, FAIL 0, WARN 0. `check --target` PASS 8. 원고 밖 파일 변경 0 |
| S6 polish 후 `--report --redo` (기록만) | — | `prev-1/` 이동 확인. EP001(SM-B04), EP004(SM-B04 MAJOR, SM-A06, SM-C04), EP005(SM-A09, SM-B04) SMELLY |

L2 관찰: smell 그룹마다 `task` 한 번에 작업 1개(`SmellDetectEp00N`, `SmellRewriteEp00N`), 작업은 모두 `[역할 정의]` 문단으로 시작, 끝은 `wait`로 기다림(`sleep` 폴링 0). polish-p1은 `task` 한 번에 작업 4개.

## 5. 결함

| ID | 발견 | 내용 | 분류 | 처리 |
|---|---|---|---|---|
| F-1 | Oh My Pi 4.1 | 중단 뒤 같은 명령이 끝난 화(`[x]`)를 처음부터 다시 함(SKILL.md Step 0.4). 이미 교정한 원고를 다시 교정하고 새 백업(`ep001.r2.md`)을 만들고, 이전 `changes-1.md`가 남아 `verify-project` V-X3 FAIL | 확장 | 수정 `dbd52c5`: `[x]`는 건너뛰고 `--redo`로만 다시 함, 이전 기록은 `prev-{K}/`로 이동. 재검증 4.2 PASS |
| F-2 | S4-T02 문서 | 스모크 문서가 문서 검사 2개(L0 알림 고정 문구, `/ns-*` 이름에 확장 명령 누락)를 깨뜨림 | 도구·문서 | 수정 `0e07dd0` |

## 6. 알려진 제약 (S5-T02로 넘김)

| ID | 호스트 | 내용 | 대응 (사용자 문서) |
|---|---|---|---|
| K-1 | Pi L0 | 스킬 머리의 L0 저하 알림을 출력하지 않는다(0/4). P4의 P3-3과 같은 원인으로 렌더링 문구 수정은 이미 효과가 없었다 | 호스트 가이드에 L0 동작과 회차 단위 세션 분리를 안내 |
| K-2 | Pi L0 | 한 대화에서 역할을 연기하므로 역할 전환 선언·역할 파일 재읽기가 일부 빠진다(S2: 시작 선언 5/8, 역할 파일 재읽기 3/8). 산출물 형식과 재진단 셈은 지켰다. P4 PL0-2와 같은 제약 | 같음 |
| K-3 | 공통 | polish가 smell로 걷어 낸 습관을 일부 다시 만든다(S6: Pi 1화, Oh My Pi 3화가 polish 뒤 SMELLY, 주로 SM-B04 문단 끝 경구). polish 본문은 고치지 않는다(ADR-0020) | `docs/smell.md`에 "polish 뒤 `--report --redo`로 확인" 안내. 연동은 S6-T03 |
| K-4 | Claude Code | 오케스트레이터가 교정 전 백업을 모든 화에 한꺼번에 미리 만들 수 있다(2장). 진행 기록과 백업 이름은 규약대로라 산출물 검사는 통과한다 | 스모크를 뺐으므로 기록만 |
