<!-- novel-studio:begin -->
<!-- 이 블록은 novel-studio 설치 도구(node tools/ns.ts install/update)가 관리한다. 블록 안을 고치면 다음 업데이트 때 덮어쓴다. 블록 밖의 내용은 보존된다. -->

## novel-studio (웹소설 창작 하네스)

이 디렉토리에는 웹소설의 기획 -> 설계 -> 집필 -> 윤문 -> 재작성 과정을 돕는 하네스 novel-studio가 설치되어 있다.
하네스 파일은 `.novel-studio/` 아래에 있다: 스킬 `.novel-studio/skills/<이름>/SKILL.md`, 에이전트 정의 `.novel-studio/agents/<역할>.md`, 프로토콜 `.novel-studio/protocol/`.

### 현재 호스트와 능력 수준

- 호스트: {{HOST}}
- 능력 수준: {{LEVEL}} — {{LEVEL_NOTE}}
- 능력 수준의 뜻: L2는 서브에이전트를 병렬로 호출할 수 있다. L1은 서브에이전트를 순서대로 호출한다. L0은 서브에이전트 없이 한 에이전트가 역할 파일을 차례로 읽고 역할을 수행한다. 어느 수준이든 역할 사이의 정보는 `_workspace/` 아래 파일로만 넘긴다.

### 명령

사용자가 아래 명령을 입력하거나 같은 뜻으로 요청하면, 해당 스킬 파일 `.novel-studio/skills/<스킬>/SKILL.md`를 읽고 그 절차를 따른다.

| 명령 | 스킬 | 하는 일 | 인자 예 |
|---|---|---|---|
| `/ns-propose` | `propose` | 장르·컨셉·플랫폼을 받아 차별화된 웹소설 설계안 3개를 제안한다 | `/ns-propose` |
| `/ns-design` | `design` | 큰 설계와 작은 설계를 함께 하거나, 범위가 모호한 설계 요청을 알맞은 스킬로 안내한다 | `/ns-design` |
| `/ns-design-big` | `design-big` | 큰 설계: 부트스트랩, 캐릭터 시트, 플롯 훅 가이드와 `novel-config.md`를 만든다 | `/ns-design-big` |
| `/ns-design-small` | `design-small` | 작은 설계: 25화 단위 세부 캐릭터 시트와 세부 플롯 훅 가이드를 만든다 | `/ns-design-small 1~25화` |
| `/ns-bootstrap` | `bootstrap` | 부트스트랩 문서(컨셉, 세계관, 플랫폼 전략)만 만든다 | `/ns-bootstrap` |
| `/ns-character` | `character` | 캐릭터 시트만 만든다 | `/ns-character` |
| `/ns-plot-hook` | `plot-hook` | 플롯 구조와 훅 가이드만 만든다 | `/ns-plot-hook` |
| `/ns-create` | `create` | 설정문서에 따라 에피소드를 순서대로 집필한다 | `/ns-create EP001-EP005` |
| `/ns-polish` | `polish` | 12축 진단으로 에피소드 문장을 윤문한다 | `/ns-polish EP001` |
| `/ns-rewrite` | `rewrite` | 설정문서 변경에 맞춰 기존 에피소드를 분석하고 재작성한다 | `/ns-rewrite EP001-EP005` |
| `/ns-smell` | `smell` | 윤문 전에 원고의 AI 냄새를 진단하고 걷어 낸다 | `/ns-smell EP001-EP005` |
| `/ns-lint` | `polish` | `/ns-polish`의 별칭 | `/ns-lint` |
| `/ns-revise` | `rewrite` | `/ns-rewrite`의 별칭 | `/ns-revise` |

- 명령 뒤에 프로젝트명을 붙이면 해당 프로젝트를 대상으로 한다 (예: `/ns-create {프로젝트명} EP051`). 인자 형식은 각 스킬 파일의 설명을 따른다.

### 권장 순서

1. `/ns-propose` — 설계안 중 하나를 고른다
2. `/ns-design-big` — 큰 설계와 `novel-config.md` 생성. 작가가 `novel-config.md`를 검토한다
3. `/ns-design-small` — 집필할 구간의 세부 설계 (건너뛰면 에피소드별 플롯 비트가 없어 품질이 떨어진다)
4. `/ns-create` — 에피소드 집필
5. `/ns-smell` — AI 냄새 진단·제거 (선택)
6. `/ns-polish` — 윤문

설정문서를 바꾸었다면 `/ns-rewrite`를 먼저 실행한 뒤 `/ns-polish`를 실행한다.

### 작업 규칙

- 명령을 실행하기 전에 `.novel-studio/protocol/`의 문서를 읽는다. 특히 도구 용어는 `.novel-studio/protocol/capabilities.md`를 따른다. 스킬 문서의 "파일 읽기(read)", "검색 카운트(search.count)" 같은 표기는 능력 용어이며, 이 호스트에서 쓸 도구는 그 문서의 매핑 표에서 고른다.
- 역할에게 작업을 맡길 때는 작업 지시의 첫 단계로 `.novel-studio/agents/<역할>.md`를 읽게 한다. 서브에이전트, 자식 프로세스, 직접 수행 모두 같다. 서브에이전트를 쓸 수 없는 수준이면 직접 그 파일을 읽고 역할을 수행한다.
- `[역할 정의]` 문단으로 시작하는 역할 작업 지시를 받아 실행 중이면(서브에이전트, 자식 프로세스), 이 블록의 명령과 절차를 따르지 말고 그 작업 지시만 따른다. 작업 지시가 정한 출력 파일을 쓰면 작업이 끝난다.
- 소설 산출물(`design/`, `episode/`, `revision/`, `_workspace/`, `novel-config.md`)은 스킬 절차가 정한 경로에만 쓴다.

### 집필 규칙 파일

- 집필 규칙은 `novel-config.md`의 `writing_rules`가 가리키는 파일에 있다. 기본값은 프로젝트 루트의 `WRITING_RULES.md`다.
- 스킬이나 에이전트 문서가 `WRITING_RULES.md`를 읽으라고 하면 `writing_rules`가 가리키는 파일을 읽는다.
- `WRITING_RULES.md`가 없고 `CLAUDE.md`만 있으면 `CLAUDE.md`를 집필 규칙으로 읽는다. 이때 `CLAUDE.md`는 읽기 전용이며 고치지 않는다.
- 둘 다 없으면 사용자에게 알리고, `WRITING_RULES.md`를 만들지 묻는다.

### 이 호스트에 대한 안내

{{HOST_NOTES}}
<!-- novel-studio:end -->
