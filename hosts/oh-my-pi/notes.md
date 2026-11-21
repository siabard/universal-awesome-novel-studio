<!-- AGENTS.md 블록의 HOST_NOTES (Oh My Pi) -->
- 스킬은 `.omp/skills/`에, 명령 파일은 `.omp/prompts/`에 있다. 명령은 `/ns-<이름>`이다.
- 역할은 `task` 도구의 기본(범용) 서브에이전트로 실행하고, 역할 정의는 작업 지시의 첫 단계에서 `.novel-studio/agents/<역할>.md`를 읽어 적용한다. 역할에 다른 에이전트 종류(`scout` 등)를 지정하지 않는다.
- 이 설치의 능력 수준은 {{LEVEL}}이다. 수준을 낮추려면 하네스 저장소에서 `node tools/ns.ts install --host oh-my-pi --target <이 디렉토리> --level L1`(또는 `L0`)로 다시 설치한다.
