# Decisions — AI 냄새 제거 확장 ADR 목록

헌장([mission.md](../mission.md), [tech_stack.md](../tech_stack.md), [roadmap.md](../roadmap.md))은 결정만 규범형으로 적고, 근거는 이 디렉토리의 ADR(Architecture Decision Record)에 둔다. 작성 규칙은 이전 헌장의 [ADR 목록](../../../archive/2026-11-20-universal/decisions/README.md)과 같다. 번호는 이전 헌장의 0015에 이어 매기고 재사용하지 않는다.

## 목록

| 번호 | 제목 | 상태 |
|---|---|---|
| [0016](0016-extensions-canonical-source.md) | 확장 정본 `extensions/`와 확장 레지스트리 | 채택 |
| [0017](0017-llm-smells-korean-catalog.md) | llm-smells 수용 방식: 한국어 카탈로그 직접 작성, 출처 고정 | 채택 |
| [0018](0018-smell-run-model.md) | `/ns-smell` 실행 모델: 진단 + 제자리 교정, 역할 2개, 교정 최대 2회 | 채택 |
| [0019](0019-detection-catalog-and-search-count.md) | 탐지 방식: 카탈로그 패턴(search.count) + LLM 판정 | 채택 |
| [0020](0020-independent-from-polish-and-project-rules.md) | polish와 독립, 작품별 규칙은 `WRITING_RULES.md` | 채택 |
| [0021](0021-catalog-pattern-grammar-and-dialogue-subtraction.md) | 카탈로그 패턴 문법 보강과 대사 줄 차감 셈 | 채택 |
| [0022](0022-oh-my-pi-default-level-l0.md) | Oh My Pi 기본 능력 수준을 L0로 바꾼다 | 채택 |

이전 헌장의 ADR 0001 ~ 0015는 [archive](../../../archive/2026-11-20-universal/decisions/README.md)에 있고, 대체하지 않는 한 그대로 유효하다.
