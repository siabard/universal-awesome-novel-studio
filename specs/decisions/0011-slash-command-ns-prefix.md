# ADR-0011 슬래시 커맨드와 노출 이름에 `ns-` 접두사 일괄 적용

- 상태: 채택
- 대체: [ADR-0009](0009-slash-command-policy.md)

## 맥락
ADR-0009는 원본과 같은 이름(`/create`)을 쓰고, 충돌할 때만 `ns-`를 붙였다. 이 방식에서는 호스트나 설치 환경에 따라 명령 이름이 달라진다. 그러면 튜토리얼과 문서도 일관되게 쓸 수 없다. `create`, `design`, `polish` 같은 일반 단어는 다른 스킬이나 명령과 겹칠 가능성도 높다.

## 결정
- 호스트에 노출되는 모든 이름에 `ns-` 접두사를 붙인다(MUST). 대상은 슬래시 커맨드, 호스트 스킬 디렉토리와 `name`이다.
  - 명령: `/ns-propose`, `/ns-design`, `/ns-design-big`, `/ns-design-small`, `/ns-bootstrap`, `/ns-character`, `/ns-plot-hook`, `/ns-create`, `/ns-polish`, `/ns-rewrite`
  - 별칭: `/ns-lint` -> polish, `/ns-revise` -> rewrite
- 호스트별 생성 방식
  - Claude Code: `.claude/skills/ns-<name>/SKILL.md` (스킬 이름이 곧 명령)
  - Pi: `.pi/prompts/ns-<name>.md` (`/ns-<name>`), 스킬 스텁 `.pi/skills/ns-<name>/` (`/skill:ns-<name>`)
  - Oh My Pi, Antigravity: 각 호스트의 명령 체계에 같은 `ns-<name>` 이름으로 생성한다 (P0-T02 결과에 따름)
  - Generic: 명령은 만들지 않는다. `AGENTS.md`에 `ns-<name>` 스킬 호출법을 적는다
- 내부 경로(`.novel-studio/skills/<name>/`)는 원본 이름을 유지한다. 접두사는 "외부에 노출되는 이름"에만 붙인다.
- 원본 본문에서 사용자에게 보여 주는 명령 예시(`/create EP051` 등)는 변환 규칙이 `/ns-create EP051` 형태로 바꾼다.

## 근거
- 모든 호스트와 문서에서 명령 이름이 하나로 고정된다.
- 이름 공간이 분리되어 다른 스킬이나 명령, 호스트 내장 명령과 충돌하지 않는다. 충돌 감지와 대체 이름 같은 예외 로직이 필요 없다.
- `ns-`를 입력하면 자동완성으로 하네스 명령만 모아 볼 수 있다.

## 결과
- 원본 사용자는 명령 이름이 바뀐다. README에 대응표를 넣는다.
- 원본 본문의 명령 표기를 바꾸는 규칙은 파일 경로(`skills/create/`)를 건드리면 안 된다. 경계 조건이 있는 정규식과 단위 테스트로 보장한다.
