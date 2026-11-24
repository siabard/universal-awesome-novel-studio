<!-- Claude Code L1: 모든 그룹을 Agent 도구로 하나씩 호출 (capability-levels.md 3.2). 변수: MODE_NOTE -->
3. **역할 실행.** Agent 도구로 아래 역할을 선언 순서대로 하나씩 호출한다. 한 응답에서 여러 서브에이전트를 호출하지 않는다. 호출마다 `subagent_type`은 `"general-purpose"`, `description`은 역할 이름, `prompt`는 그 역할의 작업 지시 전체(1단계에서 변수를 채운 값)다. `run_in_background`는 쓰지 않는다. 작업 디렉토리 안내 같은 줄을 `prompt`에 더하지 않는다(서브에이전트는 같은 작업 디렉토리에서 시작한다).
{{MODE_NOTE}}
4. **완료 확인.** 호출이 끝날 때마다 그 역할의 출력 파일을 `{{NS_ROOT}}/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친 뒤 다음 역할을 호출한다. 서브에이전트가 오류로 끝났으면 `failed`다. 호출 결과로 돌아온 메시지는 진행 확인용이고, 다음 단계의 판단 근거는 출력 파일이다.
