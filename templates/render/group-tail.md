<!-- 역할 호출 구간의 마지막 단계 (protocol/invocation.md 7.1 7단계) -->
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`{{NS_ROOT}}/protocol/blackboard.md` 4.2).
