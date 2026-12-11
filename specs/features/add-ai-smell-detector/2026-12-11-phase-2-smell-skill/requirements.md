# S2 Requirements — smell 스킬 본문 (Smell Skill)

> 대상 로드맵: [roadmap.md S2](../roadmap.md#s2-smell-스킬-본문) (S2-T01 ~ S2-T06)
> 작업 브랜치: `feature/smell-phase-2-smell-skill` (기준: `feature/add-ai-smell-detector` @ `dbe913f`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) 5 ~ 8장 · [decisions/](../decisions/README.md) (특히 [ADR-0018](../decisions/0018-smell-run-model.md), [ADR-0019](../decisions/0019-detection-catalog-and-search-count.md), [ADR-0020](../decisions/0020-independent-from-polish-and-project-rules.md), [ADR-0021](../decisions/0021-catalog-pattern-grammar-and-dialogue-subtraction.md))
> 입력: [카탈로그 명세](../audit/smell-catalog-spec.md) · [대응표](../audit/llm-smells-mapping.md) · [픽스처 원천](../audit/fixture-sources.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료, 병합함** (2026-12-11, 사용자 승인 후 `feature/add-ai-smell-detector`로 fast-forward `4ae9d69`). Q1 ~ Q8, Q10, Q11은 추천안, Q9는 (a) 사용자 파일 `~/doc/novel/sample.md`로 확정. 머지 판정: [validation.md](validation.md) V7.

## 1. 목적

S1이 만든 골격에 본문을 넣어 `/ns-smell`이 실제로 동작하게 한다.

1. 카탈로그 `smell-catalog.md`를 S0 명세대로 쓰고, `ns check` R11이 형식·ID·패턴 문법·출처를 검사한다.
2. 교정 지침 `rewrite-guide.md`를 쓴다.
3. 역할 정의 `smell-detector`, `smell-rewriter` 본문을 쓴다.
4. 오케스트레이터 `SKILL.md` 본문(인자, 초기화, 진단·교정 루프, 백업, 진행 기록, 재개, `--report`)을 쓴다. 골격 안내("실행하지 않는다")를 지운다.
5. `templates/WRITING_RULES.md`에 "AI 냄새 예외·추가 규칙" 절을 더한다.
6. `count`·`screen` 패턴을 픽스처로 고정한다.

S2에서도 `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다(G4). 포크 버전은 `0.1.0` 그대로다(S5-T04).

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| S2-T01 | 카탈로그·R11 | `extensions/skills/smell/references/smell-catalog.md`, 카탈로그 파서·문법 검사 모듈, `ns check` R11 `smell-catalog`, `extensions/PROVENANCE.md` 역참조 표 |
| S2-T02 | 교정 지침 | `extensions/skills/smell/references/rewrite-guide.md`, 예시 문장 검사 테스트 |
| S2-T03 | 역할 정의 | `extensions/agents/smell-detector.md`, `extensions/agents/smell-rewriter.md` |
| S2-T04 | 오케스트레이터 | `extensions/skills/smell/SKILL.md`, 렌더링 스냅샷 갱신 |
| S2-T05 | 작품별 규칙 | `templates/WRITING_RULES.md` 절, 템플릿 테스트 |
| S2-T06 | 패턴 픽스처 | `tools/test/fixtures/smell/`(주입 원고, 기대 검출 목록, 대조문), 테스트 파일 |

### 2.2 범위 밖

- 실제 호스트에서의 로드·트리거 확인: S3
- `verify-project`의 smell 산출물 검사, 스모크: S4
- README·튜토리얼·호스트 가이드·CHANGELOG, 포크 버전 `0.2.0`: S5
- polish와의 연동, 수치 지표(문장 길이 분산 등): S6 (ADR-0019, ADR-0020)

## 3. 컨텍스트 (현재 상태)

### 3.1 S1 결과

- `extensions/registry.ts`(`smell`, `smell-detector`, `smell-rewriter`), 골격 `SKILL.md`(호출 블록 2개, 자리 문장), 역할 골격 2개가 있다. 렌더러·설치기·`ns check`(R4 ~ R8, R10, I3, I5, I6)가 확장을 다룬다.
- 스킬 `references/`는 core와 같은 규칙으로 `.novel-studio/skills/smell/references/`에 설치된다(렌더러 2단계). 지금 확장에는 `references/`가 없다.
- 렌더링 스냅샷 `ext-smell.pi.L0~L2.md`가 골격 본문을 고정한다. S2-T04에서 갱신한다.

### 3.2 카탈로그 명세 (S0-T04)

- 항목 30개(A 10, B 8, C 6, D 6), 방식 `count` 7 / `screen` 14 / `judge` 9, 등급 MAJOR 6 / MINOR 24.
- 패턴 두 개를 쓰는 항목이 있다: SM-D02(곧은·곡선 따옴표, "둘 다 1 이상"), SM-D03(굵게·기울임, "둘 중 하나 1 이상"). tech_stack 6.1 형식은 패턴 필드 하나를 가정한다(Q2).
- 명세 7장의 "출처" 열은 대응표 원천 ID(`S-B1`, `D-1.4-06`, `N03` …)를 쓴다. tech_stack 6.1 예시는 "llm-smells B1 (contrastive negation)"처럼 서술형이다(Q3).
- 명세 9장: 카탈로그에 "대사 패턴" 필드, 항목마다 교정 전후 예시, `screen` 후보 줄 번호와 미판정 후보 수 보고, 픽스처는 명세 7장 패턴 그대로.

### 3.3 출처 검사 대상

- roadmap S2-T01 DoD와 tech_stack 8.1 R11은 "출처 ID가 `PROVENANCE.md` 대응표에 있다"를 요구한다. 그런데 S1-T06의 `PROVENANCE.md`에는 범주별 건수 요약만 있고 ID 표는 없다. 대응표 본문은 `specs/…/audit/llm-smells-mapping.md`에 있다(Q4).

### 3.4 능력

- `protocol/capabilities.md`: `search`(일치한 줄을 얻는다)와 `search.count`(일치 줄 수)가 따로 있다. `screen` 후보 줄 번호는 `search`, `count` 기준 판정은 `search.count`로 얻는다. 원본 rule-checker처럼 스크립트 작성은 금지, 단일 검색 명령은 허용이다(ADR-0019).

### 3.5 작품별 규칙

- `templates/WRITING_RULES.md`에는 "금지 표현 목록", "침묵 상한", "캐릭터 보이스표", "비언어 태그표" 등 절이 있다. tech_stack 7장의 절을 더한다. 기존 설치본의 `WRITING_RULES.md`는 seed라 `update`가 건드리지 않는다.

### 3.6 대조문

- 근대 소설 4편(「운수 좋은 날」 oldid=468924, 「메밀꽃 필 무렵」 oldid=426852, 「백치 아다다」 oldid=290982, 보조 「동백꽃」 oldid=465103)은 정해졌다. 사용자 문단(웹소설 문체 1,500 ~ 3,000자, Apache-2.0 배포 동의)은 아직 받지 않았다. roadmap은 S2-T06의 의존으로 이 문단을 둔다(Q9).

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다 | G4 |
| D2 | 카탈로그·교정 지침은 `extensions/skills/smell/references/`에 두고, 역할·스킬은 `{{NS_ROOT}}/skills/smell/references/…`로 가리킨다 | tech_stack 2장, R6 |
| D3 | 카탈로그 항목의 ID·등급·방식·패턴·기준은 명세 7장과 같다. 다르면 테스트가 실패한다 | S0-T04가 정본 |
| D4 | 패턴 문법 검사는 tech_stack 6.2 표와 ADR-0021 금지 목록을 그대로 구현한다. JavaScript `RegExp(p, 'u')`로 컴파일되어야 한다 | ADR-0019, ADR-0021 |
| D5 | 셈은 줄 수 기준이고, 서술 전용 항목은 전체 일치 줄 수에서 대사 패턴 일치 줄 수를 뺀다 | ADR-0021 |
| D6 | smell-detector는 원고를 고치지 않는다. smell-rewriter는 보고서의 검출 위치와 그 앞뒤 문장만 고치고, 원고 밖의 설정 문서를 고치지 않는다 | tech_stack 5.2 |
| D7 | 교정은 화당 최대 2회, 백업은 첫 교정 직전 1회(`ep{NNN}.r{K}.md`, 덮어쓰기 금지) | tech_stack 5.2 |
| D8 | 호출 그룹·출력 경로는 S1 골격(tech_stack 5.3)을 유지한다. 바뀌면 S1 스냅샷·I5 대조와 어긋난다 | S1 |
| D9 | 판정 `CLEAN` = CRITICAL·MAJOR 0건(승격 포함), MINOR 화당 3건 이하. 같은 MINOR 3건 이상은 MAJOR 1건 | 명세 2.2, 3장 |

## 5. 미결 사항 (사용자 결정 필요)

> 2026-12-11 사용자 결정: Q1 ~ Q8, Q10, Q11은 "추천" 열의 안. Q9는 (a): 사용자가 `~/doc/novel/sample.md`(243줄, 5,934자)를 대조문으로 지정하고 전문 커밋·Apache-2.0 배포에 동의했다(저작자 Yeonho jang <siabard@gmail.com>). 범위(1,500 ~ 3,000자)보다 긴 것은 사용자 지시로 받아들인다. 기록: [histories.md](../histories.md) "S2 결정사항".

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | 카탈로그 파서·문법 검사 코드 위치 | (a) `tools/lib/smell/catalog.ts`(파서, 문법 검사, 서술 줄 셈)를 R11과 픽스처·예시 테스트가 함께 쓴다 (b) R11 안에 두고 테스트는 따로 파싱 | (a). 검사 규칙을 한 곳에 둔다(S1 D7 방식) |
| Q2 | 패턴이 둘인 항목(SM-D02, SM-D03)의 형식 | (a) `- 패턴:` 줄을 여러 번 쓰고 각 줄 끝에 이름표(`(곧은)`, `(곡선)`)를 단다. 기준은 "둘 다 1 이상" / "하나 이상 1 이상"처럼 패턴 이름으로 쓴다 (b) 항목을 둘로 나눈다(SM-D02a/b) — ID 규칙과 명세 30개 수가 바뀐다 | (a) |
| Q3 | "출처" 필드 형식 | (a) 대응표 원천 ID를 그대로 쓴다: `S-B1 (S-A14, D-1.1-04·10 통합)`. 사람용 영문 이름은 쓰지 않는다. tech_stack 6.1 예시를 같은 커밋에서 정정 (b) tech_stack 6.1 예시처럼 서술형 | (a). R11이 ID를 기계적으로 대조할 수 있다 |
| Q4 | R11 출처 대조의 기준 파일 | (a) `extensions/PROVENANCE.md`에 역참조 표(원천 ID → 항목 ID, 명세 8장과 같은 내용)를 더하고, R11은 카탈로그 출처 ID가 이 표에 있는지, 표의 항목 ID가 카탈로그에 있는지 본다 (b) R11이 `specs/…/audit/llm-smells-mapping.md`를 읽는다 — 검사가 설계 문서에 의존한다 | (a). roadmap·tech_stack 문구 그대로이고, 저장소 정본 안에서 닫힌다 |
| Q5 | 하네스 산출물이 아닌 원고 파일(`/ns-smell <파일 경로>`)의 `{NNN}` | (a) `F01`, `F02`… (S2-T04 정정: 그룹 ID 규칙 때문에 소문자 `f01`로 쓴다) 를 차례로 붙이고 `smell_plan.md`의 "파일 대상" 표에 경로와 함께 기록한다(산출물 `_workspace/smell/epF01/…`, 백업 `backup/epF01.r1.md`). 같은 경로를 다시 지정하면 같은 번호를 쓴다 (b) 파일 이름을 그대로 쓴다 — 한글·공백 경로에서 그룹 이름이 깨진다 | (a) |
| Q6 | 교정 예시 검사 범위 | (a) 카탈로그 각 항목의 "예" 교정 후 문장과 `rewrite-guide.md`의 모든 "후" 문장이 `count` 패턴 7개(기준과 관계없이 1줄도)에 걸리지 않는지 테스트한다 (b) `rewrite-guide.md`만 | (a). 명세 9장 2번 |
| Q7 | `screen` 후보 줄을 얻는 방법 | (a) smell-detector가 `search` 능력(일치 줄과 줄 번호)으로 후보를 얻고, 서술 전용 항목은 대사 줄(따옴표로 시작)을 빼고 판정한다. 집계 표의 셈은 `search.count` 두 번(전체, 대사)으로 낸다 (b) `search.count`만 쓰고 후보는 원고를 읽어 찾는다 | (a). 후보 누락이 없고 줄 번호를 보고서에 남길 수 있다(명세 9장 3번) |
| Q8 | 카탈로그가 명세와 같은지 검사 | (a) 단위 테스트가 명세 7장 표를 파싱해 카탈로그의 ID·이름·등급·방식·패턴·기준과 비교한다. R11은 저장소 정본만 본다(형식, ID, 문법, 출처) (b) 수동 대조 | (a). D3을 테스트로 보장한다 |
| Q9 | 사용자 대조문 문단 (S2-T06 의존) | (a) 지금 받는다. S2-T06에서 근대 소설 4편과 함께 대조문으로 넣는다 (b) 근대 소설 4편으로 S2-T06을 마치고, 사용자 문단은 받는 대로 대조문에 더한다. S2 Exit의 대조문 조건은 4편으로 판정하고 roadmap에 이월을 적는다 (c) 문단을 받을 때까지 S2-T06과 S2 병합을 미룬다 | (a)가 가능하면 (a), 아니면 (b) |
| Q10 | 냄새 주입 원고 작성 | (a) 명세 7장 패턴마다 양성 줄(검출되어야 함)과 근접 음성 줄(비슷하지만 검출되면 안 됨)을 직접 쓴 짧은 원고 여러 개. 기대 검출 목록은 `expected.json`(항목 ID → 일치 줄 번호, 서술 셈). AI 표본 원고는 쓰지 않는다 (b) mini-novel 원고에 주입 | (a). `fixture-sources.md` 7장(Q11 결정)의 방식 |
| Q11 | 기존 설치본 안내 | (a) `SKILL.md` 초기화 단계: `WRITING_RULES.md`에 "AI 냄새 예외·추가 규칙" 절이 없으면 카탈로그 기본값으로 진행하고, 절 템플릿을 붙여 넣는 방법을 한 번 안내한다(파일을 고치지 않는다) (b) 절을 자동으로 추가한다 — seed를 하네스가 고치게 된다 | (a). tech_stack 4장 MUST, ADR-0020 |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 카탈로그를 옮기며 명세와 어긋남 | 기준값·패턴이 감사 결과와 다름 | Q8 테스트로 명세와 비교 |
| 예시 문장이 다른 항목 패턴에 걸림 | 교정 지침이 스스로 냄새를 가르침 | Q6 테스트 |
| 과교정(바꿔치기, 사람 흉내) | 원고 훼손, polish와 충돌 | rewrite-guide 원칙(자르기 우선, 보존 대상), MOBILE 상한, SILENCE 키워드 증가 금지(명세 6장) |
| 에이전트가 셈을 스크립트로 처리 | 설치본 원칙 위반, 호스트마다 결과 차이 | 역할 정의에 "스크립트 작성 금지, 단일 검색 명령" 명시(원본 rule-checker 문구와 같은 수준) |
| 사용자 대조문 미확보 | S2-T06 대조문 조건 불완전 | Q9 |
| 스킬 본문이 길어짐 | L0 한 대화에 맥락 누적 | 카탈로그·지침은 references로 빼고, 역할이 필요한 파일만 읽게 한다 |
