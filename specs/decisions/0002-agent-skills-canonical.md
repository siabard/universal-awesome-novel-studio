# ADR-0002 정본 형식: Agent Skills + AGENTS.md

- 상태: 채택

## 맥락
호스트마다 지시문 형식이 다르다. Claude Code는 skills/agents/plugins, Pi는 skills/prompts/extensions, Antigravity는 rules/workflows를 쓴다. 원본 스킬은 이미 `SKILL.md`(name/description frontmatter) 형식이다.

## 결정
- 정본 스킬 형식은 Agent Skills 규격(agentskills.io)의 `SKILL.md`로 한다.
- 호스트가 처음 읽는 진입점은 `AGENTS.md`로 한다.
- 우리만의 중립 메타 포맷(YAML 매니페스트 등)은 만들지 않는다.

## 근거
- Pi는 Agent Skills 규격을 그대로 구현하고 `AGENTS.md`를 읽는다(로컬 Pi 1.5.2 문서로 확인). Claude Code도 같은 `SKILL.md`를 쓴다. Tier 1 두 호스트가 모두 네이티브로 지원하는 형식이다.
- 원본이 이미 이 형식이어서 변환할 것이 거의 없다. ADR-0001의 최소 수정 원칙과도 맞는다.
- Tier 3(OpenCode, Codex CLI, Cursor 등)도 같은 규격과 `AGENTS.md`를 지원하는 추세여서 범용 어댑터로 대응할 수 있다.

## 결과
- frontmatter는 규격 제약(name 64자, description 1024자, name은 디렉토리명과 같을 것)을 지켜야 한다. `ns check`가 검사한다.
- 에이전트 정의(`agents/*.md`)는 규격 대상이 아니다. "역할 파일"로 보고 같은 frontmatter 형식(name/description)만 유지한다.
