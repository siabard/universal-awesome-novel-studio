# ADR-0018 `/ns-smell` 실행 모델: 진단 + 제자리 교정, 역할 2개, 교정 최대 2회

- 상태: 채택
- 관련: [ADR-0003](../../../archive/2026-11-20-universal/decisions/0003-capability-levels-blackboard.md) (능력 수준과 블랙보드), [ADR-0014](../../../archive/2026-11-20-universal/decisions/0014-role-definition-delivery.md), [ADR-0019](0019-detection-catalog-and-search-count.md)

## 맥락
요구는 "윤문 전에 AI 냄새를 빼는" 독립 명령이다. llm-smells의 흐름은 진단 -> 다시 쓰기 -> 재검증 -> 보고다. 진단만 하면 작가가 직접 고치거나 polish에 맡겨야 하고, 교정을 사용자 승인 뒤로 미루면 여러 화를 이어서 처리할 수 없다. 원고를 직접 고치면 되돌릴 방법이 있어야 한다.

## 결정
- 기본 동작은 진단 + 제자리 교정이다. `--report`를 주면 진단만 한다.
- 역할은 smell-detector(진단)와 smell-rewriter(교정) 2개다. 그룹 `smell-detect-ep{NNN}`, `smell-rewrite-ep{NNN}`를 순차 `ns-invoke`로 부른다.
- 교정은 에피소드당 최대 2회이고, 교정마다 detector가 다시 진단한다. 세 번째 진단 뒤에도 남은 검출은 잔여로 기록하고 멈춘다.
- 첫 교정 전에 원고를 `_workspace/smell/backup/ep{NNN}.r{K}.md`로 백업한다. 이미 있는 백업은 덮어쓰지 않는다.
- 산출물은 `_workspace/smell/` 아래에 둔다: `smell_plan.md`, `backup/`, `ep{NNN}/report-{A}.md`, `ep{NNN}/changes-{A}.md`.

## 근거
- 진단과 교정을 다른 역할로 나누면 교정한 쪽이 자기 결과를 검사하지 않는다. 재진단이 교정의 검증이 된다.
- 두 그룹 모두 순차이므로 L0 / L1 / L2에서 산출물과 순서가 같고 저하 알림이 필요 없다.
- 교정 횟수 상한이 있어야 카탈로그 항목끼리 충돌하거나 LLM 판정이 흔들릴 때 반복이 끝난다. rewrite의 REWRITE 재시도(최대 2회)와 같은 상한이다. polish의 REVISE는 최대 1회다.
- 백업과 변경 보고서가 있으면 작가가 문장 단위로 확인하고 되돌릴 수 있다.

## 결과
- 화당 호출 수는 진단만 할 때 1회, 교정할 때 최대 5회(진단 3 + 교정 2)다.
- smell-rewriter의 출력은 이미 있던 원고이므로 완료 판정용 응답 파일(`_replies/`)을 둔다.
- `ns verify-project`가 `_workspace/smell/` 산출물 구조를 검사한다(로드맵 S4-T01).

## 검토한 대안
- **진단만**: 요구("냄새를 빼는")를 채우지 못하고 polish의 진단과 겹친다.
- **교정안 작성 후 승인 적용**: 화마다 사용자 입력을 기다려 여러 화 연속 처리가 끊긴다. 백업과 변경 보고서로 같은 통제를 얻는다.
- **역할 1개(오케스트레이터 직접 처리)**: 교정과 검증 맥락이 섞이고, L0 역할 전환 규약을 쓰는 다른 스킬과 모양이 달라진다.
- **범주별 병렬 탐지 역할 3 ~ 4개**: 카탈로그가 한 파일이고 원고가 한 화라 병렬로 얻는 이득이 작다. 보고서 통합 단계가 더 생긴다.
