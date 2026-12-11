# ADR-0016 확장 정본 `extensions/`와 확장 레지스트리

- 상태: 채택
- 관련: [ADR-0010](../../../archive/2026-11-20-universal/decisions/0010-upstream-submodule-port-pipeline.md) (원본 서브모듈과 port), [ADR-0011](../../../archive/2026-11-20-universal/decisions/0011-slash-command-ns-prefix.md) (`ns-` 접두사), [ADR-0014](../../../archive/2026-11-20-universal/decisions/0014-role-definition-delivery.md) (역할 정의 전달)

## 맥락
`core/`는 `ns port`가 원본 서브모듈에서만 생성한다. `ns check` R2는 `core/PORTED_FROM.md`의 해시로 직접 수정을 잡아내고, `port`는 원본 스킬 디렉토리와 `port/commands.ts`의 `COMMANDS`가 1:1이 아니면 실패한다. 원본에 없는 스킬(`smell`)과 역할(`smell-detector`, `smell-rewriter`)을 둘 자리가 없다.

## 결정
- 수작성 정본 디렉토리 `extensions/`를 새로 둔다. 구조는 `extensions/skills/<name>/`, `extensions/agents/<role>.md`로 core와 같다.
- `extensions/registry.ts`의 `EXTENSION_SKILLS`, `EXTENSION_AGENTS`가 확장 목록의 단일 출처다. `port/commands.ts`는 고치지 않는다.
- 렌더러·설치기·`ns check`는 core와 extensions를 함께 읽고, 설치 위치는 `.novel-studio/skills/`, `.novel-studio/agents/`로 같다.
- 확장 이름이 core 이름과 겹치면 렌더링과 `ns check`(R10)가 실패한다.
- 확장 정본은 중립화된 텍스트로 직접 쓰고, 금지 토큰·frontmatter·링크·`ns-invoke` 검사를 core와 똑같이 받는다.

## 근거
- port 파이프라인과 해시 검사를 그대로 둘 수 있다. 원본 갱신 절차가 확장 때문에 바뀌지 않는다.
- 설치 위치가 같으므로 역할 정의 전달, `{{NS_ROOT}}` 링크, 호스트 스텁 생성이 추가 규칙 없이 동작한다.
- 확장이 늘어나도 레지스트리에 이름만 더하면 된다.

## 결과
- 렌더러 입력(`Sources`)과 노출 이름 검사, `AGENTS.block.md` 명령 표 검사가 두 정본을 합쳐서 다룬다.
- core의 해시 검사 같은 직접 수정 감지가 확장에는 없다. 수작성 파일이므로 git 이력으로 관리한다.

## 검토한 대안
- **core에 "원본에 없는 파일 주입" 기능 추가**: `core/`가 원본에서 재현 가능하다는 전제와 1:1 검사가 깨진다.
- **오버레이로 polish 안에 넣기**: 원본 방법론을 바꾸는 일이고 독립 명령 요구와 맞지 않는다([ADR-0020](0020-independent-from-polish-and-project-rules.md)).
- **`protocol/`에 두기**: 프로토콜 문서와 스킬이 섞이고, 스킬 스텁·명령 생성 대상이 되지 않는다.
