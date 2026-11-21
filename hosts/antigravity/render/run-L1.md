<!-- Antigravity L1: 모든 그룹을 invoke_subagent 하나씩. 변수: MODE_NOTE -->
3. **역할 실행.** 아래 역할을 선언 순서대로 하나씩 실행한다. 역할마다 `invoke_subagent`를 한 번 호출하고, 한 응답에서 여러 서브에이전트를 시작하지 않는다. `TypeName`은 `"self"`, `Role`은 역할 이름, `Prompt`는 그 역할의 작업 지시 전체(1단계에서 변수를 채운 값)다. `Model`과 `Workspace`는 쓰지 않는다(기본값 `inherit`). 셸로 파일을 반복 확인하지 말고 그 서브에이전트의 완료 메시지를 받을 때까지 기다린다.
{{MODE_NOTE}}
4. **완료 확인.** 완료 메시지를 받을 때마다 그 역할의 출력 파일을 `{{NS_ROOT}}/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친 뒤 다음 역할을 실행한다. 서브에이전트가 실패를 알렸으면 `failed`다. 완료 메시지는 진행 확인용이고, 다음 단계의 판단 근거는 출력 파일이다.
