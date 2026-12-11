# ADR-0009 슬래시 커맨드 정책

- 상태: 대체됨(-> [0011](0011-slash-command-ns-prefix.md))

## 맥락
원본 사용자는 `/propose`, `/design-big`, `/create EP001-EP010`, `/polish` 같은 명령에 익숙하다. OpenSpec처럼 명령 체계가 있으면 진입이 쉽다. 사용자 요구에서 필수 사항은 아니지만 있으면 좋은 기능이다.

## 결정
- 원본 10개 명령(`propose`, `design`, `design-big`, `design-small`, `bootstrap`, `character`, `plot-hook`, `create`, `polish`, `rewrite`)과 별칭(`lint` -> polish, `revise` -> rewrite)을 호스트 네이티브 방식으로 생성한다.
  - Claude Code: 프로젝트 스킬 이름이 곧 명령이다.
  - Pi: `.pi/prompts/<name>.md` 프롬프트 템플릿을 만든다. `$@`로 인자를 전달하고, 본문은 해당 스킬을 불러오라고 지시한다.
  - Oh My Pi, Antigravity: P0-T02 결과에 따른다(Antigravity는 workflows가 후보).
  - Generic: 명령을 만들지 않고, `AGENTS.md`에 자연어 호출법을 적는다.
- 호스트 내장 명령과 이름이 겹치면 `ns-` 접두사를 붙이고 설치 시 경고한다.

## 근거
- 같은 명령 이름은 원본 문서, 튜토리얼, 사용자 습관을 그대로 살린다.
- 명령은 스킬을 부르는 얇은 진입점일 뿐이다. 명령이 없는 호스트에서도 스킬의 description 트리거로 같은 기능을 쓸 수 있다(Pi는 `/skill:<name>`도 가능).
