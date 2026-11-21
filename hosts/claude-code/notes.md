<!-- AGENTS.md 블록의 HOST_NOTES (Claude Code). Claude Code는 CLAUDE.md만 읽으므로 CLAUDE.md 블록의 @AGENTS.md로 이 파일을 불러온다 -->
- 이 파일은 `CLAUDE.md` 블록의 `@AGENTS.md` 줄로 불러온다.
- 명령은 스킬 이름 그대로 `/ns-<이름>`이다(`.claude/skills/`). 별칭 `/ns-lint`, `/ns-revise`는 `.claude/commands/`에 있다.
- 역할은 Agent 도구의 범용 서브에이전트(`general-purpose`)로 실행하고, 역할 정의는 작업 지시의 첫 단계에서 `.novel-studio/agents/<역할>.md`를 읽어 적용한다. 역할을 호스트 서브에이전트(`.claude/agents/`)로 등록하지 않는다.
- 이 설치의 능력 수준은 {{LEVEL}}이다. 수준을 낮추려면 하네스 저장소에서 `node tools/ns.ts install --host claude-code --target <이 디렉토리> --level L1`(또는 `L0`)로 다시 설치한다.
