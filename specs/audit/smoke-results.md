# Audit — P4 스모크 결과

> 작업: P4-T05 ~ P4-T07, P4-T09 · 체크리스트: [docs/smoke/](../../docs/smoke/) · 입력: [examples/mini-novel/scenario.md](../../examples/mini-novel/scenario.md) · 기대: [expected.md](../../examples/mini-novel/expected.md)
> 양식: Phase 4 requirements D21 ~ D23. 실행마다 아래 "실행 절 양식"을 복사해 채운다. 칸이 해당 없으면 "-".
> 원자료: 각 샌드박스의 `_logs/`(커밋하지 않음). 판정 기록 사본: `examples/mini-novel/_smoke/<host>-<level>/` (Q7)

## 0. 실행 목록

| 실행 | 범위 | 체크리스트 | 상태 |
|---|---|---|---|
| Claude Code L2 | 5화 전체 경로 + `rewrite` 비교 | [claude-code.md](../../docs/smoke/claude-code.md) | 대기 |
| Pi L0 | 5화 전체 경로 | [pi.md](../../docs/smoke/pi.md) | 대기 |
| Pi L2 | 5화 전체 경로 | [pi.md](../../docs/smoke/pi.md) | 대기 |
| Oh My Pi L2 | 축약 (Q6) | [oh-my-pi.md](../../docs/smoke/oh-my-pi.md) | 대기 |
| Antigravity L2 | 축약 (Q6) | [antigravity.md](../../docs/smoke/antigravity.md) | 대기 |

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

---

## 결함 목록 (P4-T09)

스모크·리허설에서 나온 이상 사항과 P3에서 넘어온 항목. 항목마다 "수정(커밋)", "알려진 제약(사유, 영향, 대응, P5-T02로)", "결함 아님" 중 하나로 닫는다.

| # | 출처 | 내용 | 분류 | 처리 | 상태 |
|---|---|---|---|---|---|
| P3-3 | [p3-exit-run.md](p3-exit-run.md) 3장 #3 | Pi L0가 고정 문구(L0 알림, 3.6 경고)를 바꿔 출력 | c | Pi L0 실행에서 횟수를 센다 | 열림 |
| P3-4 | p3-exit-run.md 3장 #4 | Claude Code 오케스트레이터가 작업 지시에 "작업 디렉토리" 줄을 더함 (1차만) | c | Claude Code 실행에서 횟수를 센다 | 열림 |
| P3-5 | p3-exit-run.md 3장 #5 | 서브에이전트가 부모 세션 기록 파일을 읽음 (1차만) | c | Claude Code 실행에서 횟수를 센다. 다시 나오면 D30 | 열림 |
| R-10 | [upstream-rehearsal.md](upstream-rehearsal.md) 3장 #10 | `verify-project` 골든 그룹 표가 조건부 그룹을 표현하지 못함 | a | 알려진 제약 (`docs/upstream-sync.md` 3장) | 닫힘 |
| R-11 | upstream-rehearsal.md 3장 #11 | 블록 오버레이 경계 줄은 규칙이 바꾸는 줄이면 안 됨 | a | 알려진 제약 (`docs/upstream-sync.md` 2장) | 닫힘 |
