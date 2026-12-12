# specs — 헌장과 명세

이 디렉토리에는 기능별 헌장(mission, tech_stack, roadmap), Phase 명세(plan, requirements, validation), 결정 기록(ADR), 감사 기록을 둔다.

## 위치

| 경로 | 내용 | 상태 |
|---|---|---|
| [archive/2026-12-11-add-ai-smell-detector/](archive/2026-12-11-add-ai-smell-detector/mission.md) | AI 냄새 제거 확장 `/ns-smell`: [mission](archive/2026-12-11-add-ai-smell-detector/mission.md) · [tech_stack](archive/2026-12-11-add-ai-smell-detector/tech_stack.md) · [roadmap](archive/2026-12-11-add-ai-smell-detector/roadmap.md) · [ADR 0016~0022](archive/2026-12-11-add-ai-smell-detector/decisions/README.md) · [audit](archive/2026-12-11-add-ai-smell-detector/audit/) | 완료(v0.2.0), 보관 |
| [archive/2026-11-20-universal/](archive/2026-11-20-universal/mission.md) | 호스트 중립 변환기(v0.1.0): [mission](archive/2026-11-20-universal/mission.md) · [tech_stack](archive/2026-11-20-universal/tech_stack.md) · [roadmap](archive/2026-11-20-universal/roadmap.md) · [ADR 0001~0015](archive/2026-11-20-universal/decisions/README.md) · [audit](archive/2026-11-20-universal/audit/) | 완료, 보관 |

- 새 기능은 `features/<기능>/`에 헌장을 두고, Phase 명세는 그 아래 `YYYY-MM-DD-phase-N-<이름>/`에 둔다. 로드맵의 작업이 모두 끝나면 `archive/<헌장 시작일>-<기능>/`로 옮긴다. 지금 진행 중인 기능은 없다.
- AI 냄새 제거 헌장은 2026-12-12 `features/add-ai-smell-detector/`에서 `archive/2026-12-11-add-ai-smell-detector/`로 옮겼다. 그 안의 문서와 커밋 메시지에 남은 `specs/features/add-ai-smell-detector/`는 새 경로로 읽는다.
- ADR 번호는 기능이 바뀌어도 이어서 매긴다. 보관한 ADR은 대체하지 않는 한 유효하다.

## 옛 경로 대응

v0.1.0까지 헌장은 `specs/` 바로 아래에 있었다. 2026-12-11 `archive/2026-11-20-universal/`로 옮겼다(커밋 `d1c0158`). 링크는 새 경로로 고쳤지만, 링크가 아닌 문자열로 옛 경로를 적은 곳이 남아 있다. 옛 경로는 다음과 같이 읽는다.

| 옛 경로 | 새 경로 |
|---|---|
| `specs/mission.md`, `specs/tech_stack.md`, `specs/roadmap.md`, `specs/histories.md` | `specs/archive/2026-11-20-universal/` 아래 같은 이름 |
| `specs/decisions/<파일>` | `specs/archive/2026-11-20-universal/decisions/<파일>` |
| `specs/audit/<파일>` | `specs/archive/2026-11-20-universal/audit/<파일>` |
| `specs/2026-11-2x-phase-N-<이름>/` | `specs/archive/2026-11-20-universal/2026-11-2x-phase-N-<이름>/` |

옛 경로를 문자열로 적은 곳 (고치지 않는다: `port/`를 고치면 port 결과가, `protocol/`·`hosts/`를 고치면 설치본이 바뀐다):

| 파일 | 언급한 옛 경로 |
|---|---|
| `port/forbidden-tokens.ts` (주석 2줄) | `specs/audit/claude-dependencies.md`, `specs/audit/forbidden-token-reconciliation.md` |
| `port/overlays/skills-design-big/OV-03.md`, `port/overlays/skills-design-small/OV-12.md` (`reason`) | `specs/audit/overlay-review-design.md` |
| `hosts/{antigravity,claude-code,oh-my-pi,pi}/capabilities.md` (첫 줄 주석) | `specs/audit/host-capabilities.md` |
| `protocol/blackboard.md` | `specs/audit/claude-dependencies.md` |
| `protocol/capabilities.md` | `specs/audit/host-capabilities.md` |
