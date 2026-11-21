<!-- Claude Code L2, parallel 그룹: 한 응답에서 Agent 도구 N회 호출 후 모두 끝날 때까지 대기 (Phase 3 D12, D28, ADR-0014). 변수: ROLE_COUNT -->
3. **역할 실행.** Agent 도구로 아래 {{ROLE_COUNT}}개 서브에이전트를 **한 응답에서 동시에** 호출하고, 모두 끝날 때까지 기다린다. 호출마다 `subagent_type`은 `"general-purpose"`, `description`은 역할 이름, `prompt`는 그 역할의 작업 지시 전체(1단계에서 변수를 채운 값)다. `run_in_background`는 쓰지 않는다. 기다리는 동안 셸로 잠자며 파일을 반복 확인하지 않는다.
4. **완료 확인.** 모든 호출이 끝나면 역할마다 출력 파일을 `{{NS_ROOT}}/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 서브에이전트가 오류로 끝났으면 `failed`다. 호출 결과로 돌아온 메시지는 진행 확인용이고, 다음 단계의 판단 근거는 출력 파일이다.
