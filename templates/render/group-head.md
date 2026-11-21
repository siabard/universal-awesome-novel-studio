<!-- 역할 호출 구간의 머리와 1 ~ 2단계 (protocol/invocation.md 7.1). 변수: GROUP, MODE, ROLE_COUNT, ROLE_NAMES, STATUS_FILE -->
**역할 호출 `{{GROUP}}`** (mode `{{MODE}}`, 역할 {{ROLE_COUNT}}개: {{ROLE_NAMES}}. 능력 수준 {{LEVEL}})

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`{{NS_ROOT}}/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{{STATUS_FILE}}`이 있으면 `{{NS_ROOT}}/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
