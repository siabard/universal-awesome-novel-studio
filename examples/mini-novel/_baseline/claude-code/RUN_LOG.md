# RUN_LOG — Claude Code 회귀 기준선

> 절차: [RUNBOOK.md](RUNBOOK.md). 칸이 해당 없으면 "-"로 적는다.

## 환경

| 항목 | 값 |
|---|---|
| 실행 날짜 | |
| 시작 시각 / 종료 시각 | |
| Claude Code 버전 (`claude --version`) | |
| 모델 / effort | claude-opus-5-5 / medium |
| 실험 플래그 | CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 |
| 원본 커밋 | bb720652a3ef0aadebe731309a4bc8d21a686aa4 |
| 실행 폴더 | ~/novels/ns-sandbox/baseline-claude/ |
| 사용한 스킬 이름 형태 | `/novel-studio:...` / 접두사 없음 |
| 권한 승인 방식 | |

## 0단계. TeamCreate 사전 점검

| 도구 | 있음/없음 |
|---|---|
| TeamCreate | |
| SendMessage | |
| TaskCreate | |
| TaskGet | |
| TeamDelete | |
| WebSearch | |
| WebFetch | |

## 1단계. propose

| 항목 | 기록 |
|---|---|
| 시작 / 종료 시각 | |
| 추가로 답한 질문과 답 | |
| 선택한 기획안 (번호, 제목) | |
| 선택 이유 (한 줄) | |
| 작품 가제 | |
| 제안서 파일명 | |
| 오류·이상 | |

## 2단계. design-big

| 항목 | 기록 |
|---|---|
| 시작 / 종료 시각 | |
| 1단계에서 이어서 시작했나 | |
| 팀 사용 여부 (TeamCreate 사용 / 다른 방식: 무엇) | |
| 생성된 설계 문서 | |
| novel-config.md 생성 여부 | |
| 오류·재시도 | |

## 3단계. novel-config.md 검토

| 확인 항목 | 결과 (예/아니오) | 비고 |
|---|---|---|
| target_platform = 문피아 | | |
| EP001~EP005 포함 행 존재, 범위 중첩 없음 | | |
| 공통 문서 경로 파일 존재 | | |

## 4단계. design-small

| 항목 | 기록 |
|---|---|
| 시작 / 종료 시각 | |
| 요청 구간 / 실제 구간 (조정 제안이 있었다면 내용) | |
| 팀 사용 여부 | |
| EP 범위 표에 세부 플롯 가이드 경로 추가 여부 | |
| 오류·재시도 | |

## 5단계. create EP001-EP005

| 화 | 판정 (PASS / REWRITE n회) | 최종 글자수 (출력된 경우) | 비고 |
|---|---|---|---|
| EP001 | | | |
| EP002 | | | |
| EP003 | | | |
| EP004 | | | |
| EP005 | | | |

| 항목 | 기록 |
|---|---|
| 시작 / 종료 시각 | |
| 중단 후 재개 여부 | |
| 오류·이상 | |

## 6단계. polish start

| 화 | 리뷰 판정 (PASS / REVISE) | 비고 |
|---|---|---|
| EP001 | | |
| EP002 | | |
| EP003 | | |
| EP004 | | |
| EP005 | | |

| 항목 | 기록 |
|---|---|
| 시작 / 종료 시각 | |
| fix_plan.md 모두 [x] 여부 | |
| 중단 후 재개 여부 | |
| 오류·이상 | |

## 이상 사항 (원본 결함 의심 등)

-

## 총평

-
