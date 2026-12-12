# S1 Requirements — 확장 정본 기반 (Extension Foundation)

> 대상 로드맵: [roadmap.md S1](../roadmap.md#s1-확장-정본-기반-extension-foundation) (S1-T01 ~ S1-T06)
> 작업 브랜치: `feature/smell-phase-1-extension-foundation` (기준: `feature/add-ai-smell-detector` @ `4f57dd6`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md) (특히 [ADR-0016](../decisions/0016-extensions-canonical-source.md), [ADR-0017](../decisions/0017-llm-smells-korean-catalog.md))
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md) · S0 산출물 [audit/](../audit/llm-smells-mapping.md)
> 상태: **완료, 병합함** (2026-12-11, 사용자 승인 후 `feature/add-ai-smell-detector`로 fast-forward). Q1 ~ Q12 모두 추천안으로 확정. 머지 판정: [validation.md](validation.md) V7.

## 1. 목적

core와 별개인 확장 정본 `extensions/`를 렌더링·설치·검사 파이프라인 전체에 태운다.

1. `extensions/` 레이아웃과 레지스트리를 만들고, smell 스킬과 역할 2개의 **골격**을 둔다. 본문(카탈로그, 판정·교정 절차)은 S2에서 쓴다.
2. 렌더러가 core와 extensions를 함께 읽어 `.novel-studio/`와 호스트 디렉토리에 같은 방식으로 내보낸다.
3. 노출 이름(`ns-smell`), 명령 파일, `AGENTS.md` 블록 명령 표가 레지스트리와 맞는다.
4. 설치·업데이트·제거가 확장 파일을 core 파일과 같은 규칙으로 다룬다.
5. `ns check`가 확장 정본도 검사한다.
6. llm-smells 출처와 MIT 표기를 남긴다.

S1에서는 `core/`, `port/`, `upstream/`, `protocol/`을 바꾸지 않는다(G4, tech_stack 2장). `package.json` 버전도 `0.1.0` 그대로 둔다(Q11).

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| S1-T01 | 레이아웃·레지스트리·골격 | `extensions/registry.ts`, `tsconfig.json`의 `include`에 `extensions/**/*.ts`(지금은 `tools/`, `port/`만), `extensions/skills/smell/SKILL.md`, `extensions/agents/smell-detector.md`, `extensions/agents/smell-rewriter.md` |
| S1-T02 | 정본 로더 | `tools/lib/render/tree.ts`(`Sources.extensionsDir`, 역할·스킬 수집), 이름 충돌 오류 |
| S1-T03 | 노출 이름·명령 파일 | `tools/lib/render/tree.ts`(`commandTable`), `tools/lib/render/exposure.ts`, `templates/AGENTS.block.md` 명령 표와 권장 순서 |
| S1-T04 | 설치 수명주기 | `tools/lib/install/apply.ts`(필요한 경우만), 수명주기 테스트 |
| S1-T05 | `ns check` | `tools/lib/check/repo.ts`(R4 ~ R8 대상 확장, R10), `tools/lib/check/target.ts`(I3, I5 확장) |
| S1-T06 | 출처·라이선스 | `extensions/PROVENANCE.md`, `NOTICE` |

### 2.2 범위 밖

- 카탈로그 `smell-catalog.md`, `rewrite-guide.md`, 역할·오케스트레이터 본문: S2
- R11 `smell-catalog` 검사: S2-T01
- `WRITING_RULES.md` 템플릿 절: S2-T05
- `verify-project`의 smell 산출물 검사: S4-T01
- README·튜토리얼·호스트 가이드: S5. 단 S1이 바꾸는 테스트 기대값은 S1에서 고친다
- 포크 버전 `0.2.0`: S5-T04 (Q11, Q12)

## 3. 컨텍스트 (현재 상태)

### 3.1 렌더러 (`tools/lib/render/tree.ts`)

- `Sources`는 `root`, `coreDir`, `protocolDir`, `templatesDir`, `hostsDir`, `lockFile`, `packageFile`만 갖는다. `repoSources(root)`가 저장소 경로를 채운다.
- `renderTree`는 순서대로 (1) `core/agents/*.md` -> `.novel-studio/agents/`, (2) `core/skills/<s>/` -> `.novel-studio/skills/<s>/` (`SKILL.md`는 `renderSkill`로 `ns-invoke` 렌더링), (3) 프로토콜 5개, (4) 호스트 스킬 스텁·별칭·명령 파일, (5) 컨텍스트 블록, (6) `WRITING_RULES.md` seed, (7) 어댑터 추가 파일을 넣는다. 같은 경로가 두 번 나오면 `RenderError`다.
- (4)의 명령 목록은 `commandTable(blockTemplate)`이 `port/commands.ts`의 `COMMANDS`(10)·`ALIASES`(2)로 만든다. 표에 행이 없으면 오류.

### 3.2 노출 이름 검사 (`tools/lib/render/exposure.ts`)

- `checkExposure`는 `COMMANDS`마다 스킬 스텁과(호스트 방식에 따라) 명령 파일이 있는지, 기대 집합 밖의 노출 스킬이 없는지 본다. 기대 집합은 `COMMANDS ∪ (aliasSkills ? ALIASES : ∅)`이다. 지금 `ns-smell`을 넣으면 "예상하지 않은 노출 스킬"로 실패한다.
- `postcheckTree`(빌드·설치·R8)와 `ns check --target` I3가 이 함수를 쓴다.

### 3.3 호스트 방식 (`hosts/*/host.json`의 `commands`)

| 호스트 | skillNames | files | aliasSkills | `ns-smell` 노출 파일 (tech_stack 4장) |
|---|---|---|---|---|
| Claude Code | true | aliases | false | `.claude/skills/ns-smell/SKILL.md` (명령 파일 없음) |
| Pi | false | all | false | `.pi/skills/ns-smell/SKILL.md`, `.pi/prompts/ns-smell.md` |
| Oh My Pi | true | all | false | `.omp/skills/ns-smell/SKILL.md`, `.omp/prompts/ns-smell.md` |
| Antigravity | true | none | true | `.agent/skills/ns-smell/SKILL.md` |
| Generic | false | none | false | `.agents/skills/ns-smell/SKILL.md` |

기존 호스트 방식만으로 표가 나온다. `host.json`은 바꾸지 않는다.

### 3.4 검사 (`tools/lib/check/`)

- 저장소 모드 R4는 `core/`, `protocol/`, `templates/`, R5·R7은 `core/`, R6은 `core/`·`protocol/`·`templates/`만 본다. R8은 모든 호스트 × 수준 × 모드를 렌더링해 `postcheckTree`를 돌린다.
- R5의 frontmatter 검사(`frontmatterCheck`)는 경로 `skills/<s>/SKILL.md`, `agents/<r>.md` 형식을 요구한다. 확장 파일도 이 형식의 상대 경로로 넘기면 그대로 쓸 수 있다.
- R6의 `nsRootLinkCheck`는 알려진 경로 목록을 받는다. core 문서가 확장 경로를 가리킬 일은 없지만, 확장 문서는 core 역할·스킬과 protocol을 가리킬 수 있으므로 둘을 합친 목록이 필요하다.
- 금지 토큰 목록과 접두사 없는 명령 패턴(`unprefixedCommandPattern`)은 `port/`에 있다. `port/`는 바꾸지 않으므로 `/smell` 같은 접두사 없는 확장 명령 표기는 `tools/lib/check/`에서 따로 검사해야 한다(Q5).
- 설치 모드 I5(`compareGroups`)는 `core/skills/*`의 호출 그룹만 대조한다.
- I1은 설치본의 포크 버전이 저장소와 다르면 정본 대조를 건너뛴다. S1 동안 포크 버전이 `0.1.0` 그대로이므로, 확장 없이 설치한 기존 `0.1.0` 설치본도 "같은 버전"으로 보여 I3에서 `ns-smell` 누락으로 실패한다(Q6).

### 3.5 설치 (`tools/lib/install/apply.ts`)

- `install`과 `update`는 렌더링 트리를 쓰고, `install.json` 기록과 해시로 사용자 수정을 지킨다. 기록에 없는 경로에 다른 내용의 파일이 있으면 `.new`를 쓴다. 기록에 없고 파일도 없는 새 경로는 그냥 쓴다.
- 그래서 확장 파일이 트리에 들어가기만 하면 새 설치·업데이트·제거 규칙은 바꾸지 않아도 될 것으로 보인다. S1-T04는 이를 테스트로 확인하고, 부족한 곳만 고친다.
- `install.json` 스키마는 `schema: 1`이다(Q4).

### 3.6 버전 기록

- 포크 버전은 `package.json`, `port/upstream.lock.json`(`fork.version`), `core/PORTED_FROM.md`("포크 버전" 행) 세 곳에 있고 R3가 셋이 같은지 본다. `ns port`가 lock과 `PORTED_FROM.md`를 다시 쓴다.
- tech_stack 9장은 "원본 버전과 `core/PORTED_FROM.md`는 바뀌지 않는다"고 적었는데, `0.2.0`으로 올리면 `PORTED_FROM.md`의 포크 버전 행은 바뀐다. 헌장 문구를 바로잡아야 한다(Q12).

### 3.7 기존 테스트

- `tools/test/templates.test.ts`: `AGENTS.block.md` 명령 표에 `COMMANDS`·`ALIASES`가 모두 있는지, 권장 순서가 propose -> design-big -> design-small -> create -> polish인지 본다. smell 단계를 넣으면 이 순서 검사를 고친다.
- `tools/test/render/` 스냅샷 테스트(`__snapshots__/*.md`)는 호스트·수준별 렌더링 결과를 고정한다. 트리에 확장 파일이 더해지면 갱신이 필요한 스냅샷이 있을 수 있다.
- `tools/test/user-docs.test.ts`의 명령 대응표 검사는 README의 원본 명령 대응표만 본다. `ns-smell`은 원본 명령이 없으므로 S1에서는 README를 건드리지 않는다(Q9).

### 3.8 태그

- `v0.1.0` 주석 태그가 있다. "0.1.0 설치본"을 실제 태그로 재현할 수 있다(Q6).

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다 | G4, tech_stack 2장, 3.3 |
| D2 | 확장 정본은 이미 중립화된 텍스트로 쓴다(`{{NS_ROOT}}`, `/ns-*`, 능력 용어, ` ```ns-invoke `) | tech_stack 2장 |
| D3 | 렌더러는 `extensions/skills/`, `extensions/agents/`만 렌더링한다. `registry.ts`, `PROVENANCE.md`는 설치하지 않는다 | tech_stack 2장 |
| D4 | 확장 스킬·역할 이름이 core 이름 또는 `COMMANDS`·`ALIASES`와 겹치면 렌더링 오류이고 R10 실패다 | ADR-0016 |
| D5 | 레지스트리와 디렉토리가 1:1이 아니면 렌더링 오류이고 R10 실패다 | tech_stack 3장 |
| D6 | `AGENTS.block.md` 명령 표의 `/ns-smell` 행과 레지스트리가 다르면 렌더링 오류다 | tech_stack 4장 |
| D7 | 검사 함수는 새로 쓰지 않고 기존 port·render 함수에 확장 파일을 넘긴다. 새 코드는 R10과 접두사 없는 확장 명령 검사뿐이다 | 이전 Phase 4 D2 방식 |
| D8 | 확장이 없는 `Sources`(확장 디렉토리 없음)로도 렌더링이 지금과 같은 결과를 낸다 | 기존 테스트 픽스처 유지, Q6 시험 |

## 5. 미결 사항 (사용자 결정 필요)

> 2026-12-11 사용자 결정: Q1 ~ Q12 모두 "추천" 열의 안을 채택한다. 기록: [histories.md](../histories.md) "S1 결정사항". Q12에 따라 tech_stack 9장을 같은 커밋에서 고쳤다.

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | 렌더러가 확장을 읽는 방식 | (a) `Sources`에 `extensionsDir`(선택)를 더하고, 역할·스킬 수집 단계에서 core와 extensions 목록을 합친다. 이후 단계(스텁, 명령 파일, 스냅샷)는 합친 목록으로 그대로 돈다 (b) 확장 전용 렌더링 단계를 따로 둔다 | (a). 렌더링 규칙이 하나로 유지되고 "core와 같은 방식"(S1-T02 DoD)을 코드로 보장한다 |
| Q2 | 레지스트리 형식 | (a) `extensions/registry.ts`: `EXTENSION_SKILLS = ['smell'] as const`, `EXTENSION_AGENTS = ['smell-detector', 'smell-rewriter'] as const`. 명령 표의 "하는 일" 문구는 지금처럼 `AGENTS.block.md`가 정본 (b) 레지스트리에 요약 문구까지 둔다 | (a). tech_stack 2장 그대로이고, 문구 정본이 둘이 되지 않는다 |
| Q3 | S1 골격의 내용 | (a) `SKILL.md`: 실제 frontmatter(name `smell`, 트리거 문구를 담은 description) + "S2에서 작성" 안내 + `smell-detect-ep{NNN}`·`smell-rewrite-ep{NNN}` 두 `ns-invoke` 블록(tech_stack 5.3의 그룹·출력 경로, 프롬프트는 한 줄 자리 문장). 역할 2개: frontmatter + 한 줄 역할 설명 (b) frontmatter만 둔 빈 골격 | (a). `ns-invoke` 렌더링·역할 정의 문단·I5 대조를 S1에서 시험할 수 있다. 골격은 기준 브랜치까지만 가고 `master` 병합은 S5 뒤다 |
| Q4 | `install.json`에 확장 기록 | (a) 스키마를 바꾸지 않는다. 확장 파일도 `files`에 `managed`로 기록된다 (b) `extensions: ["smell"]` 필드를 더하고 스키마를 2로 올린다 | (a). 수명주기 규칙이 파일 기록만으로 돌아가고, 기존 설치본과 호환된다 |
| Q5 | 접두사 없는 확장 명령 표기(`/smell`) 검사 | (a) `port/`를 고치지 않고 `tools/lib/check/`에 레지스트리 이름으로 같은 경계 규칙의 패턴을 만들어 R4(확장 대상)와 I6에서 함께 쓴다 (b) 검사하지 않는다 (c) `port/commands.ts`에 확장 이름을 더한다(port 변경) | (a) |
| Q6 | 확장 없이 설치한 `0.1.0` 설치본을 S1 저장소로 `ns check --target` 하면 I3가 `ns-smell` 누락으로 실패하는 문제(3.4) | (a) I3의 확장 기대 집합을 "설치 기록에 `.novel-studio/skills/<확장>/`이 있을 때만"으로 한다. 없으면 경고("update로 확장을 받을 수 있다") (b) 그대로 실패시킨다(포크 버전을 올리는 S5까지 감수) (c) S1에서 포크 버전을 올린다 | (a). 기존 설치본을 깨지 않고, `update` 뒤에는 엄격하게 본다 |
| Q7 | "0.1.0 설치본 `update`" 시험 방법(S1-T04) | (a) 단위 테스트는 확장 없는 `Sources`로 설치한 디렉토리에 확장 있는 `Sources`로 `update`한다(빠르고 결정적). 별도로 `v0.1.0` 태그의 `git archive`로 실제 설치본을 만들어 한 번 수동 확인한다(validation 기록) (b) 단위 테스트에서 `v0.1.0` 태그를 직접 쓴다(테스트가 git 이력에 의존) | (a) |
| Q8 | `ns check` 항목 번호 | (a) 기존 R4 ~ R8은 대상만 넓히고(이름에 `extensions/` 추가), 새 검사는 R10 `extensions-registry`(레지스트리 1:1, 이름 충돌, 명령 표 일치, 접두사 없는 확장 명령)로 둔다. R11은 S2-T01 (b) 확장 검사를 모두 새 번호로 분리한다 | (a). tech_stack 8.1 표와 같다 |
| Q9 | `AGENTS.block.md` 수정 범위 | (a) 명령 표: `/ns-rewrite` 행 다음, 별칭 행 앞에 `/ns-smell` 행("윤문 전에 원고의 AI 냄새를 진단하고 걷어 낸다", 인자 예 `/ns-smell EP001-EP005`). 권장 순서: create와 polish 사이에 "5. `/ns-smell` — AI 냄새 진단·제거 (선택)"을 넣고 polish를 6으로 (b) 명령 표만 | (a). tech_stack 4장 권장 순서 결정 |
| Q10 | `NOTICE` 형식 | (a) 기존 원본 출처 절 아래에 "llm-smells" 절을 더한다: 저장소 URL, 기준 커밋, 이 저장소에서 쓴 방식(한국어 카탈로그를 새로 씀, 원문 사본 없음), MIT 저작권 표기와 허가 문구 전문 (b) 별도 `LICENSES/llm-smells-MIT.txt` 파일과 NOTICE 한 줄 | (a). 파일 하나로 출처를 모두 본다 |
| Q11 | S1의 버전 | (a) `package.json`·lock·`PORTED_FROM.md`의 `0.1.0`을 그대로 둔다. `0.2.0`은 S5-T04 (b) S1에서 올린다 | (a). 버전을 올리면 `ns port`가 `core/PORTED_FROM.md`를 다시 써서 "core 변경 0건"(S1 Exit)과 충돌한다 |
| Q12 | tech_stack 9장 문구("`core/PORTED_FROM.md`는 바뀌지 않는다") | (a) S1에서 헌장을 고친다: "원본 버전과 원본 커밋은 바뀌지 않는다. 포크 버전을 올리면 `ns port`가 `PORTED_FROM.md`의 포크 버전 행과 lock을 다시 쓴다(S5-T04). core 본문 파일은 바뀌지 않는다" (b) S5에서 고친다 | (a). 명세와 헌장의 모순을 먼저 없앤다. 헌장 결정 변경이 아니라 사실 정정이므로 ADR은 쓰지 않는다 |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 스냅샷·불변식 테스트가 트리 전체를 고정 | 확장 파일 추가로 대량 갱신 | 갱신한 스냅샷마다 차이가 확장 파일뿐인지 확인한다(validation V2.4) |
| 골격이 기준 브랜치에서 설치 가능 | 미완성 `/ns-smell` 노출 | 골격 `SKILL.md` 첫 단락에 "S2 전 골격, 실행하지 않는다"를 적는다. `master` 병합은 S5 뒤 |
| 이름 충돌·레지스트리 불일치를 렌더러와 R10이 따로 검사 | 메시지·조건이 갈라짐 | 한 함수(`tools/lib/render/extensions.ts` 가칭)를 둘이 함께 쓴다(D7) |
| `port/`를 못 고쳐 금지 토큰의 명령 패턴이 둘로 나뉨 | core와 확장의 경계 규칙 불일치 | `unprefixedCommandPattern`은 이름 목록이 모듈 안에 고정되어 있어 그대로 다시 쓸 수 없다. 확장 패턴은 같은 경계 조건(앞뒤 문자 규칙)으로 만들고, `port/commands.ts`의 경계 사례 테스트와 같은 입력으로 두 패턴이 같은 판정을 내리는지 테스트로 묶는다 |
| 실제 `v0.1.0` 설치본 업데이트 경로 미검증 | 사용자 환경에서 `.new` 남발 등 | plan 4.5의 수동 확인을 validation에 기록한다(Q7) |
