<!-- AGENTS.md 블록의 HOST_NOTES (Generic, Tier 3: 동작 보장 없음). Phase 3 D11 -->
- 이 설치는 특정 호스트용이 아닌 범용 설치다(`AGENTS.md`와 `.agents/skills/`를 읽는 에이전트용). 동작을 보장하지 않는다.
- 이 호스트에는 슬래시 명령 파일이 없다. 위 명령 표의 `/ns-<이름>`을 입력하거나 "ns-create 스킬을 EP001-EP005로 실행해 줘"처럼 스킬 이름으로 요청한다. 어느 쪽이든 `.novel-studio/skills/<스킬>/SKILL.md`를 읽고 그 절차를 따른다. 명령 뒤의 인자(예: `EP001-EP005`)는 스킬의 인자로 쓴다.
- 스킬 스텁은 `.agents/skills/ns-<이름>/SKILL.md`에 있다.
- 능력 수준은 L0만 지원한다. 서브에이전트 도구를 쓰지 않고 이 에이전트가 역할을 차례로 수행한다.
