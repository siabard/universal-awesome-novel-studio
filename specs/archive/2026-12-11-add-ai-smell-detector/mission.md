# Mission — AI 냄새 제거 확장 (`/ns-smell`)

> 문서 성격: 헌장(Charter). 이 문서의 규범 표현은 RFC 2119(MUST / MUST NOT / SHOULD / SHOULD NOT / MAY)를 따른다.
> 결정의 상세 근거는 [decisions/](decisions/README.md)의 ADR(Architecture Decision Record)로 분리하고 링크한다.
> 관련 문서: [tech_stack.md](tech_stack.md) · [roadmap.md](roadmap.md) · [histories.md](histories.md) · 이전 헌장 [archive/2026-11-20-universal](../../archive/2026-11-20-universal/mission.md)

## 1. 배경 (Background)

이 저장소는 [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio)를 호스트 중립(Agent-Agnostic) 구조로 옮긴 변환기(Porting Harness)다. v0.1.0에서 원본의 10개 명령을 `/ns-*` 이름으로 Claude Code, Pi, Oh My Pi, Antigravity, Generic 호스트에 설치할 수 있게 했다([이전 헌장](../../archive/2026-11-20-universal/mission.md)).

원본의 윤문(`/ns-polish`)은 12축 + ALIVE 4축으로 에피소드를 진단하고 교정한다. 그중 `TRANS` 축의 5B `AITONE`(AI 생성 문체)과 5C `SEMANTIC`(의미적 직역체)이 AI 문체를 다룬다. 다만 이 두 축은 다른 10여 개 축과 함께 한 번에 진단되고, 항목이 감정 과잉과 번역투 위주다. LLM이 쓴 글에서 독자가 먼저 알아채는 구조적 습관은 빠져 있다.

[shitijkarsolia/llm-smells](https://github.com/shitijkarsolia/llm-smells)(MIT)는 블로그 글 *Various LLM smells*와 Hacker News 토론(287개 댓글)에서 이런 습관("LLM smell")을 모아 체크리스트와 에이전트 스킬로 정리했다. 소설 원고에 옮겨 올 만한 항목은 다음과 같다.

| llm-smells 범주 | 소설 원고에서의 예 |
|---|---|
| A 어휘·상투구 | 근거 없이 강조하는 "진정한", "진짜", "조용히", 모델마다 반복되는 비유어 |
| B 문장·구조 | 대비 부정("X가 아니었다. Y였다"), 3연타 리듬, 문단마다 끝나는 펀치라인, 극적 효과용 짧은 문장 연쇄, "X는 Y의 Z였다" 정의 |
| C 톤·목소리 | 감정 해설, 내용 없는 반복(확장 편향), 같은 모양의 문단, 교훈형 요약 |
| D 구두점·타이포 | 대시(—) 남용, 말줄임표 남용, 따옴표 체계 혼용, 강조 표시 남용 |

llm-smells의 작업 흐름은 **진단(audit) -> 다시 쓰기(rewrite, 단어 바꿔치기 금지) -> 재검증(verify) -> 보고(report)**다. 일부러 오타를 넣어 사람처럼 보이게 하지 않고, 늘리기보다 줄이며, 글에 이미 있는 목소리를 따른다는 규칙을 함께 둔다.

## 2. 미션 (Mission Statement)

> **윤문(`/ns-polish`) 전에 원고에서 AI 냄새를 진단하고 걷어 내는 독립 명령 `/ns-smell`을, 원본 하네스를 고치지 않는 확장(Extension)으로 모든 지원 호스트에 제공한다.**

`/ns-smell`은 한국어 웹소설 원고를 대상으로 한다. 한국어로 새로 쓴 AI 냄새 카탈로그(Catalog)에 따라 원고를 진단하고, 고친 원고와 백업, 진단·변경 보고서를 남긴다. 사용자는 `/ns-create`로 쓴 에피소드에 `/ns-smell`을 돌린 뒤 `/ns-polish`로 넘어간다. `/ns-smell`만 따로 써도 된다.

## 3. 목표 (Goals)

| ID | 목표 | 성공 기준 |
|---|---|---|
| G1 | 독립 명령과 트리거 | 모든 지원 호스트 설치본에 `ns-smell`이 노출된다(Generic은 스킬만). `/ns-smell EP001`, `/ns-smell EP001-EP005`, `/ns-smell <파일 경로>`, `--report`가 동작한다. "AI냄새제거", "AI 냄새" 같은 자연어 요청이 description 트리거로 이 스킬을 고른다. |
| G2 | 한국어 웹소설 AI 냄새 카탈로그 | llm-smells A ~ D의 모든 항목이 채택·변형·제외 중 하나로 대응표에 있다. 채택·변형 항목은 ID, 등급, 판정 기준, 교정 방향을 갖고, 원본 12축과 겹치면 대응 축을 적는다. |
| G3 | 보존하는 교정 | 교정은 문장을 다시 쓰되 사건, 설정, 수치, 호칭, 캐릭터 보이스를 바꾸지 않는다. 교정 전 원고는 항상 백업되고, 변경은 보고서에서 문장 단위로 확인할 수 있다. |
| G4 | 원본 불변 | `core/`와 서브모듈은 바이트 그대로다. `npm run port:dry`가 이 기능 전후로 같은 결과를 낸다. `/ns-polish`의 동작과 판정 게이트는 바뀌지 않는다. |
| G5 | 호스트 중립 | 확장 정본에 금지 토큰이 0건이다(`ns check` 통과). 능력 수준 L0 / L1 / L2에서 같은 산출물 구조를 만든다. |
| G6 | 검증 가능성 | 카탈로그의 셀 수 있는 패턴은 픽스처로 단위 테스트한다(기대 검출 전부 검출, 대조문 오탐 0건). Pi L0, Oh My Pi 스모크가 PASS다(Claude Code 스모크는 2026-12-11 사용자 결정으로 뺐다: 원본 하네스가 Claude Code용이다). |

## 4. 지원 호스트 (Target Hosts)

이전 헌장의 호스트 등급([mission 4장](../../archive/2026-11-20-universal/mission.md#4-지원-호스트-target-hosts))을 그대로 쓴다. 이 기능의 스모크 범위만 다음과 같이 정한다.

| 호스트 | 등급 | 이 기능의 스모크 |
|---|---|---|
| Claude Code | Tier 1 | smell 지원 대상 아님. 설치·렌더는 되지만 사용자 문서에 지원으로 적지 않는다(원본이 Claude Code용, 2026-12-11 사용자 결정. S3 로드·트리거 실측만 했다) |
| Pi | Tier 1 | MUST (기본 수준 L0) |
| Oh My Pi | Tier 2 | MUST (S4는 L2로 PASS. 2026-12-11 사용자 결정으로 기본 수준을 L0로 바꾸고 S5에서 L0로 다시 스모크한다, ADR-0022) |
| Antigravity | Tier 2 | 설치·렌더 검사만. 스모크는 후속 |
| Generic | Tier 3 | 설치·렌더 검사만 |

## 5. 원칙 (Principles)

1. **원본 불변 유지** — 이 기능은 `upstream/`, `core/`, `port/`를 고치지 않는다(MUST NOT). 원본 스킬 본문을 바꾸는 오버레이도 쓰지 않는다(MUST NOT). 확장은 별도 정본 `extensions/`에 둔다(MUST). 근거: [ADR-0016](decisions/0016-extensions-canonical-source.md), [ADR-0020](decisions/0020-independent-from-polish-and-project-rules.md)
2. **원본 축과 모순 금지** — 카탈로그의 판정 기준과 교정 방향은 원본 12축의 기준과 모순되면 안 된다(MUST NOT). 특히 `MOBILE`(문단 3줄, 문장 40자 상한), `VOICE`(보이스표가 정본), `SILENCE`(침묵 상한)를 어기는 교정을 하지 않는다. 겹치는 항목은 중복을 허용하되 대응 축을 기록한다(MUST).
3. **바꿔치기가 아니라 다시 쓰기** — 냄새 항목을 고칠 때는 단어만 바꾸지 않고 문장과 생각을 다시 쓴다(MUST). 정보 없이 리듬과 강조만 더하는 문장은 지운다(SHOULD).
4. **사람 흉내 금지** — 일부러 오타, 비문, 어색한 표현을 넣지 않는다(MUST NOT). 목표는 "AI 판별기 통과"가 아니라 더 구체적이고 작품다운 문장이다.
5. **작가의 목소리 우선** — `WRITING_RULES.md`의 보이스표와 "AI 냄새 예외·추가 규칙", `novel-config.md`의 가드레일이 카탈로그보다 우선한다(MUST). 캐릭터의 말버릇은 대사 안에서 냄새로 판정하지 않는다(MUST NOT).
6. **되돌릴 수 있는 교정** — 원고를 고치기 전에 백업을 남긴다(MUST). 이미 있는 백업은 덮어쓰지 않는다(MUST NOT). 근거: [ADR-0018](decisions/0018-smell-run-model.md)
7. **이전 헌장의 원칙 승계** — 최소 런타임 의존(Node.js 외 런타임 패키지 없음), 로컬 전용(원고 외부 전송 없음), `ns-` 접두사, 투명한 저하 알림을 그대로 따른다(MUST). 근거: [이전 mission 5장](../../archive/2026-11-20-universal/mission.md#5-원칙-principles)

## 6. 비목표 (Non-Goals) — 이번 범위 제외

- 영어 원고 지원과 영어 카탈로그. 이전 로드맵의 영어화 작업(P6-T01)과 함께 다룬다.
- llm-smells의 E(문서 형식), F(코드), G(UI·이미지) 범주. 설계 문서·기획안 검사는 후속 검토 대상이다.
- `/ns-polish` 본문 수정, polish 파이프라인 안에 smell 단계 삽입, polish 에이전트가 smell 보고서를 읽게 하는 연동.
- AI 생성 여부 판별 점수, 외부 AI 판별 서비스(API) 호출.
- 결정적 스캐너 CLI(`ns smell-scan` 등). 탐지는 카탈로그 패턴 세기와 LLM 판정으로만 한다([ADR-0019](decisions/0019-detection-catalog-and-search-count.md)).
- 별칭 명령(`/ns-deslop` 등).
- Antigravity, Generic 스모크.

## 7. 사용자 (Users)

- **1차 사용자**: 하네스로 장편 웹소설을 쓰는 1인 작가. `/ns-create`로 쓴 원고나 다른 도구로 쓴 원고를 윤문 전에 정리하려는 사람
- **2차 사용자**: 하네스 파이프라인 없이 원고 파일 하나만 검사하려는 작가 (`/ns-smell <파일 경로>`)
- **유지보수자**: 1인. 카탈로그 갱신과 확장 정본 관리를 맡는다.

## 8. 용어집 (Glossary)

이전 헌장의 용어집([mission 8장](../../archive/2026-11-20-universal/mission.md#8-용어집-glossary))에 다음을 더한다.

| 용어 | 정의 |
|---|---|
| AI 냄새 (Smell) | 독자가 LLM이 쓴 글이라고 알아채게 만드는 어휘, 문장 구조, 톤, 구두점 습관. llm-smells의 "LLM smell" |
| 확장 (Extension) | 원본에 없는 기능을 이 저장소가 직접 쓴 정본. `extensions/`에 두고 port 대상이 아니다 |
| 확장 정본 (Extension Source) | `extensions/`의 스킬, 역할 정의, references, 레지스트리 |
| 카탈로그 (Smell Catalog) | AI 냄새 항목 목록. 항목마다 ID, 범주, 등급, 판정 기준, (셀 수 있으면) 패턴, 교정 방향, 대응 원본 축을 갖는다 |
| 셀 수 있는 패턴 (Countable Pattern) | 정규식으로 출현을 셀 수 있는 항목. search.count 능력(단일 `grep -c`)으로 세고 단위 테스트로 검증한다 |
| 판정 항목 (Judged Item) | 맥락을 읽어야 판단할 수 있는 항목. LLM이 판정 기준에 따라 판단한다 |
| 진단 보고서 (Smell Report) | smell-detector가 쓰는 에피소드별 검출 목록과 판정 |
| 변경 보고서 (Change Log) | smell-rewriter가 쓰는 교정 전후 문장 대조표 |
| 대조문 (Clean Control) | 오탐을 확인하는 데 쓰는, AI가 쓰지 않은 한국어 산문 픽스처 |
