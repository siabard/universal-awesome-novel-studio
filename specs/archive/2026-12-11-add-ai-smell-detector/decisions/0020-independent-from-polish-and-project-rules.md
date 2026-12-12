# ADR-0020 polish와 독립, 작품별 규칙은 `WRITING_RULES.md`

- 상태: 채택
- 관련: [ADR-0007](../../../archive/2026-11-20-universal/decisions/0007-writing-rules-file.md) (집필 규칙 파일), [ADR-0013](../../../archive/2026-11-20-universal/decisions/0013-install-layout-single-host.md) (seed 파일 생성 조건), [ADR-0016](0016-extensions-canonical-source.md)

## 맥락
원본 polish의 `TRANS` 축(5B `AITONE`, 5C `SEMANTIC`)과 `BANNED`, `SUMMARY`, `UNIFORM`, `MOBILE` 축이 AI 냄새 카탈로그와 일부 겹친다. polish에 smell 단계를 넣으려면 원본 스킬 본문을 오버레이로 바꿔야 한다. 이전 헌장은 원본 방법론 개선을 범위 밖으로 두었다(mission 6장). 작품마다 의도된 문체(캐릭터의 말버릇, 작가가 일부러 쓰는 말줄임표)가 있어 카탈로그만으로는 오탐을 막을 수 없다.

## 결정
- `/ns-smell`은 독립 명령이다. polish 본문과 polish 에이전트는 고치지 않는다. `AGENTS.md` 블록 권장 순서에 `/ns-create` -> `/ns-smell` -> `/ns-polish`만 넣는다.
- 카탈로그는 원본 축과 겹치는 항목을 허용하되, 대응 축을 적고 판정 기준이 원본 축과 모순되지 않게 한다.
- 작품별 예외·추가 규칙은 `WRITING_RULES.md`의 "AI 냄새 예외·추가 규칙" 절에 둔다(허용, 추가, 등급 조정). 보이스표의 말버릇은 해당 캐릭터 대사에서 자동으로 허용한다. `novel-config.md`의 보존 가드레일도 읽는다.
- 기존 설치본의 `WRITING_RULES.md`는 seed라 갱신되지 않는다. 절이 없으면 카탈로그 기본값으로 진행하고 추가 방법을 안내한다.

## 근거
- 원본 불변 원칙과 원본 갱신 절차를 지킨다. polish 판정 게이트가 바뀌지 않으므로 이전 검증 결과가 그대로 유효하다.
- 겹치는 항목은 smell에서 먼저 걷어 내고 polish가 다시 확인하는 이중 점검이 된다. 모순만 없으면 해가 없다.
- 작가가 이미 관리하는 집필 규칙 파일에 두면 새 파일을 배울 필요가 없고, 보이스표와 같은 곳에서 예외를 관리할 수 있다.

## 결과
- polish가 smell 보고서를 참고하는 연동은 하지 않는다(로드맵 S6-T03).
- `templates/WRITING_RULES.md`에 절이 하나 늘고, 템플릿 테스트가 제목을 확인한다.

## 검토한 대안
- **polish 사전 단계 오버레이**: 원본 방법론 변경이고, 원본 갱신마다 오버레이 해시를 다시 맞춰야 한다.
- **독립 명령 + rule-checker가 smell 보고서 참고**: 원본 에이전트 본문을 바꿔야 한다.
- **별도 `SMELL_RULES.md`**: 파일이 하나 늘고, 보이스표와 예외 규칙이 갈라진다.
- **`novel-config.md`에 섹션 추가**: 템플릿(`project-config-template.md`)이 core에 있어 고칠 수 없다.
