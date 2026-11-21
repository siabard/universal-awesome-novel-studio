<!-- AGENTS.md 블록의 HOST_NOTES (Antigravity). H-02, tech_stack 5장 -->
- 스킬은 `.agent/skills/`에 있고, 스킬 이름이 곧 명령이다(`/ns-<이름>`, CLI와 IDE 공통). 별칭 `/ns-lint`, `/ns-revise`도 스킬이다.
- 이 하네스는 `GEMINI.md`를 만들지 않는다. Antigravity는 이 파일(`AGENTS.md`)을 읽는다.
- 역할은 `invoke_subagent`의 `self` 서브에이전트로 실행하고, 역할 정의는 작업 지시의 첫 단계에서 `.novel-studio/agents/<역할>.md`를 읽어 적용한다. `define_subagent`로 역할을 등록하지 않는다.
- CLI(`agy`)와 IDE는 설정 디렉토리가 다르다(`~/.gemini/antigravity-cli/`, `~/.gemini/antigravity/`). MCP 서버는 사용자 전역 설정에만 등록된다.
- 이 설치의 능력 수준은 {{LEVEL}}이다. 수준을 낮추려면 하네스 저장소에서 `node tools/ns.ts install --host antigravity --target <이 디렉토리> --level L1`(또는 `L0`)로 다시 설치한다.
