# Tech Stack — AI 냄새 제거 확장 기술 결정

> 규범 표현은 RFC 2119를 따른다. 결정 근거는 [decisions/](decisions/README.md)의 ADR에 있다.
> 이 문서는 이전 헌장의 [tech_stack.md](../../archive/2026-11-20-universal/tech_stack.md)(이하 "기존 기술 스택")에 **더하거나 바꾸는 것만** 적는다. 여기 없는 항목은 기존 기술 스택을 그대로 따른다.
> 관련 문서: [mission.md](mission.md) · [roadmap.md](roadmap.md)

## 1. 결정 요약

| 영역 | 결정 | ADR |
|---|---|---|
| 정본 위치 | 새 수작성 정본 `extensions/`. port 대상이 아니다. 레지스트리 `extensions/registry.ts`가 확장 스킬·역할 목록의 단일 출처다 | [0016](decisions/0016-extensions-canonical-source.md) |
| llm-smells 수용 | 서브모듈·원문 사본 없이 한국어 카탈로그를 직접 쓴다. 참고한 원본 커밋과 항목 대응표를 `extensions/PROVENANCE.md`에 고정하고 `NOTICE`에 MIT 표기를 더한다. 범주는 A ~ D만 | [0017](decisions/0017-llm-smells-korean-catalog.md) |
| 실행 모델 | 진단 + 제자리 교정. 역할 2개(smell-detector -> smell-rewriter)를 순차 `ns-invoke`로 부른다. 교정은 최대 2회, 매번 재진단. `--report`는 진단만. 산출물은 `_workspace/smell/` | [0018](decisions/0018-smell-run-model.md) |
| 탐지 방식 | 카탈로그가 정본. 항목 방식은 `count`(패턴 수가 기준 이상이면 검출) / `screen`(패턴으로 후보, LLM이 판정) / `judge`(LLM 판정)다. 패턴은 search.count(단일 `grep -c`)로 센다. 런타임 코드 없음 | [0019](decisions/0019-detection-catalog-and-search-count.md) |
| polish와의 관계, 작품별 규칙 | `/ns-polish`는 고치지 않는다. `AGENTS.md` 블록 권장 순서에만 smell 단계를 넣는다. 작품별 예외·추가 규칙은 `WRITING_RULES.md`의 "AI 냄새 예외·추가 규칙" 절에 둔다 | [0020](decisions/0020-independent-from-polish-and-project-rules.md) |
| 런타임·언어·검증 스택 | 바꾸지 않는다. Node.js >= 22.18, TypeScript type stripping, 런타임 의존 0, 로컬 전용 검증 | 기존 [0004](../../archive/2026-11-20-universal/decisions/0004-build-time-rendering-typescript.md), [0008](../../archive/2026-11-20-universal/decisions/0008-local-only-validation.md) |
| 노출 이름 | `ns-smell` 하나. 별칭 없음 | 기존 [0011](../../archive/2026-11-20-universal/decisions/0011-slash-command-ns-prefix.md) |

## 2. 저장소 레이아웃 (추가분)

```
/
├── extensions/                     # [수작성, 새로 추가] 확장 정본. port가 만들거나 지우지 않는다
│   ├── registry.ts                 #   EXTENSION_SKILLS (['smell']), EXTENSION_AGENTS (['smell-detector', 'smell-rewriter'])
│   ├── PROVENANCE.md               #   llm-smells 저장소·커밋·라이선스, 항목 대응표 요약 (설치하지 않음)
│   ├── agents/
│   │   ├── smell-detector.md       #   진단 역할 정의
│   │   └── smell-rewriter.md       #   교정 역할 정의
│   └── skills/
│       └── smell/
│           ├── SKILL.md            #   /ns-smell 오케스트레이터
│           └── references/
│               ├── smell-catalog.md    # AI 냄새 카탈로그 (정본)
│               └── rewrite-guide.md    # 교정 원칙과 전후 예시
├── templates/WRITING_RULES.md      # [수정] "AI 냄새 예외·추가 규칙" 절 추가
├── templates/AGENTS.block.md       # [수정] 명령 표에 /ns-smell, 권장 순서에 smell 단계
├── tools/lib/...                   # [수정] 렌더러·설치·check·verify-project가 extensions/를 읽는다
├── tools/test/fixtures/smell/      # [추가] 냄새 주입 원고, 기대 검출 목록, 대조문
├── examples/mini-novel/_smoke/<host>-<level>-smell/   # [추가] smell 스모크 판정 기록 사본
├── NOTICE                          # [수정] llm-smells MIT 표기
└── specs/features/add-ai-smell-detector/   # 이 헌장, Phase 명세, decisions/, audit/
```

- `upstream/`, `core/`, `port/`, `protocol/`은 이 기능에서 바뀌지 않는다(MUST). `protocol/`의 규약(능력 수준, `ns-invoke`, 블랙보드, 능력 용어)은 확장 정본도 그대로 따른다.
- 확장 정본은 이미 중립화된 텍스트로 쓴다(MUST). `{{NS_ROOT}}`, `/ns-*`, 능력 용어(`protocol/capabilities.md`), ` ```ns-invoke ` 블록만 쓰고 호스트 도구 이름은 쓰지 않는다.

## 3. 확장 정본 규약 (`extensions/`)

| 항목 | 규약 |
|---|---|
| 레지스트리 | `extensions/registry.ts`의 `EXTENSION_SKILLS`와 `extensions/skills/*/`가 1:1, `EXTENSION_AGENTS`와 `extensions/agents/*.md`가 1:1이어야 한다(MUST) |
| 이름 충돌 | 확장 스킬·역할 이름은 `port/commands.ts`의 `COMMANDS`·`ALIASES`, `core/agents/*.md`의 이름과 겹치면 안 된다(MUST NOT) |
| frontmatter | `SKILL.md`는 Agent Skills 규격(name은 소문자·숫자·하이픈 64자 이하, 디렉토리명과 같음, description 1024자 이하). 역할 정의는 `core/agents/`와 같은 frontmatter 키를 쓴다 |
| 금지 토큰 | 기존 기술 스택 4.7의 금지 토큰 목록(`port/forbidden-tokens.ts`)을 `extensions/` 전체에 적용한다. `PROVENANCE.md`도 포함한다 |
| 링크 | `{{NS_ROOT}}/skills/<skill>/...`, `{{NS_ROOT}}/agents/<role>.md` 링크는 core 또는 extensions에 실존해야 한다 |
| 호출 블록 | `ns-invoke` 스키마(`protocol/invocation.md`)를 그대로 쓴다. `roles[].role`은 core 또는 extensions의 역할이어야 한다 |
| 해시 | core와 달리 해시 표가 없다. 수작성 정본이므로 git 이력으로 관리한다 |

## 4. 렌더링과 설치

- 설치 위치는 core와 같은 규칙을 쓴다. 확장 스킬은 `.novel-studio/skills/<name>/`, 역할은 `.novel-studio/agents/<role>.md`로 렌더링한다. 역할 정의 전달 방식([ADR-0014](../../archive/2026-11-20-universal/decisions/0014-role-definition-delivery.md))이 바뀌지 않게 하기 위해서다.
- 호스트 스킬 스텁과 명령 파일은 `hosts/<h>/host.json`의 방식대로 core 명령과 똑같이 만든다(MUST).

| 호스트 | 추가되는 노출 파일 |
|---|---|
| Claude Code | `.claude/skills/ns-smell/SKILL.md` |
| Pi | `.pi/skills/ns-smell/SKILL.md`, `.pi/prompts/ns-smell.md` |
| Oh My Pi | `.omp/skills/ns-smell/SKILL.md`, `.omp/prompts/ns-smell.md` |
| Antigravity | `.agent/skills/ns-smell/SKILL.md` |
| Generic | `.agents/skills/ns-smell/SKILL.md` |

- 비고: 노출 파일은 능력 수준과 무관하다. Oh My Pi 어댑터의 기본 수준은 0.2.0부터 L0다(`maxLevel` L2, `install --level L2`로 선택, 기존 설치본은 설치 기록 수준 유지, [ADR-0022](decisions/0022-oh-my-pi-default-level-l0.md)). 이전 헌장 호스트 표의 Oh My Pi 기본 L2는 v0.1.0 기준이다.

- 노출 이름 검사(`tools/lib/render/exposure.ts`)의 기대 집합은 `COMMANDS ∪ ALIASES ∪ EXTENSION_SKILLS`에 `ns-`를 붙인 것이다.
- `templates/AGENTS.block.md`의 명령 표에 `/ns-smell` 행을 넣고, 표와 레지스트리가 다르면 렌더링이 실패한다(MUST). 권장 순서는 `/ns-create` -> `/ns-smell` -> `/ns-polish`다.
- `install.json`의 포크 버전은 `0.2.0`이 된다. 확장 파일은 `managed`로 기록되므로 `update`·`uninstall`·사용자 수정 보호(`.new`) 규칙이 그대로 적용된다. `0.1.0` 설치본에 `update`를 실행하면 확장 파일이 더해진다.
- `WRITING_RULES.md`는 `seed`이므로 기존 설치본에서는 갱신되지 않는다. smell 스킬은 해당 절이 없으면 카탈로그 기본값으로 진행하고, 절을 추가하는 방법을 한 줄로 안내한다(MUST).

## 5. `/ns-smell` 실행 모델

### 5.1 인자

```
/ns-smell                          ← 진행 기록에서 아직 끝나지 않은 에피소드 전부
/ns-smell EP001                    ← 한 화
/ns-smell EP001-EP005              ← 범위
/ns-smell <파일 경로>              ← 하네스 산출물이 아닌 원고 파일 하나
/ns-smell {프로젝트명} EP001       ← 프로젝트 지정 (원본 명령과 같은 방식)
/ns-smell ... --report             ← 진단만 하고 원고는 고치지 않는다
/ns-smell EP001 --redo             ← 이미 끝낸 대상을 처음부터 다시 한다 (S4-T07 추가)
```

- `novel-config.md`가 있으면 `project.episode_dir`, `project.work_dir`, 보존 가드레일, `writing_rules` 경로를 읽는다. 없으면 파일 경로 인자만 받고, 작업 디렉토리는 현재 디렉토리의 `_workspace/`로 한다.
- `novel-config.md` 필수 필드 검증 게이트는 두지 않는다. polish 전 단계에서도, 설계 없이 쓴 원고에도 쓸 수 있어야 하기 때문이다.

### 5.2 흐름 (에피소드 하나)

```mermaid
flowchart TD
  init[초기화: 카탈로그, WRITING_RULES 예외 규칙, 가드레일 로드] --> d1[smell-detector 진단 attempt 1]
  d1 -->|CLEAN 또는 --report| rec[smell_plan.md 기록]
  d1 -->|SMELLY| bk[백업 ep NNN.rK]
  bk --> r1[smell-rewriter 교정 1]
  r1 --> d2[재진단 attempt 2]
  d2 -->|CLEAN| rec
  d2 -->|SMELLY| r2[smell-rewriter 교정 2]
  r2 --> d3[재진단 attempt 3]
  d3 --> rec
  rec --> next[다음 에피소드 또는 /ns-polish 안내]
```

- 교정은 에피소드당 최대 2회다(MUST). 3번째 진단에도 남은 검출은 잔여(RESIDUAL)로 기록하고 멈춘다. 무한 반복하지 않는다.
- 백업은 첫 교정 직전에 한 번 만든다. 파일명은 `ep{NNN}.r{K}.md`이고 `K`는 쓰이지 않은 가장 작은 양의 정수다. 이미 있는 백업은 덮어쓰지 않는다(MUST NOT).
- 교정 중 사건, 설정, 수치, 호칭, 대사의 화자를 바꾸면 안 된다(MUST NOT). smell-rewriter는 원고의 다른 줄을 고치지 않고 진단 보고서의 검출 위치와 그 앞뒤 문장만 고친다(SHOULD).
- 여러 에피소드를 지정하면 원본 polish처럼 사용자 입력 없이 다음 화로 넘어간다. 중단 후 다시 실행하면 `smell_plan.md`의 미완료 화부터 이어 간다. 같은 인자로 다시 실행해도 이미 끝낸(`[x]`) 화는 건너뛴다(MUST). 끝낸 화를 다시 하려면 `--redo`를 붙이고, 이때 이전 보고서와 그룹 기록은 `ep{NNN}/prev-{K}/`로 옮기며 처음 만든 백업을 그대로 쓴다(S4-T07 정정, 2026-12-11. Oh My Pi 스모크에서 중단 뒤 같은 명령이 끝낸 화를 다시 교정한 결함).

### 5.3 호출 그룹과 블랙보드

| 그룹 | 모드 | 역할 | outputs |
|---|---|---|---|
| `smell-detect-ep{NNN}` | sequential | smell-detector | `{WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md` |
| `smell-rewrite-ep{NNN}` | sequential | smell-rewriter | `{WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md`, `{WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md` |

- `{A}`는 실행 시점에 오케스트레이터가 채우는 진단·교정 시도 번호다(진단 1 ~ 3, 교정 1 ~ 2). 오케스트레이터가 `ep{NNN}/`의 보고서 파일로 정한다(`SKILL.md` 1.1). 출력 확인 실패로 같은 시도를 다시 실행하면 그룹 상태 파일 `_workspace/_status/<group>.md`의 `attempt`만 늘고 `{A}`는 그대로다(S2-T04 정정).
- smell-rewriter가 고치는 원고는 호출 전부터 있던 파일이므로, 완료 판정을 위해 응답 파일(`_replies/`)을 둔다(기존 기술 스택 4.6).
- 능력 수준 L0 / L1 / L2 모두 같은 그룹과 같은 출력 경로를 쓴다. 두 그룹 모두 원래 순차이므로 L1에서는 저하 알림이 없다. L0에서는 core 스킬과 같은 규칙(`protocol/capability-levels.md`)으로 "한 에이전트가 역할을 차례로 수행한다"는 L0 알림이 스킬 시작 때 한 번 나온다(S1-T02에서 확인, 2026-12-11 정정).

### 5.4 산출물

```
{WORK_DIR}/_workspace/smell/
├── smell_plan.md            # 진행 기록: - [x] EP001 CLEAN (attempt 2, backup ep001.r1.md) / - [x] EP002 RESIDUAL 3 (attempt 3, backup ep002.r1.md) / - [ ] EP003 (report SMELLY, attempt 1) / - [ ] EP004
├── backup/ep{NNN}.r{K}.md   # 교정 전 원고
└── ep{NNN}/
    ├── diagnosis-{A}.md     # 진단 보고서
    ├── changes-{A}.md       # 변경 보고서 (교정 전후 문장 대조)
    └── prev-{K}/            # --redo 전의 보고서와 그룹 기록
```

- 진단 보고서 첫 줄은 `# smell-detector 진단 EP{NNN} (attempt A)`다. 이어서 판정(`CLEAN` | `SMELLY`), 범주·등급별 집계, 검출 목록(항목 ID, 등급, 줄 번호, 원문, 근거, 교정 방향), `count`·`screen` 패턴 집계, 적용한 예외 규칙을 쓴다.
- 판정 `CLEAN`은 CRITICAL·MAJOR 0건이고 MINOR가 화당 3건 이하인 상태다. 같은 MINOR 항목이 한 화에서 3건 이상 판정되면 묶어 MAJOR 1건으로 센다([카탈로그 명세](audit/smell-catalog-spec.md) 2.2·3장, [ADR-0021](decisions/0021-catalog-pattern-grammar-and-dialogue-subtraction.md)).
- 변경 보고서는 행마다 항목 ID, 줄 번호, 교정 전 문장, 교정 후 문장을 쓴다. 지운 문장은 교정 후 칸을 `(삭제)`로 쓴다.
- 산출물 경로는 원본 `_workspace/` 규약과 겹치지 않는다. 블랙보드 신규 경로는 `_workspace/smell/` 하나만 더한다.
- 진행 기록 줄 형식의 정본은 `extensions/skills/smell/SKILL.md` Step 0.3이다(괄호 안 `attempt`, `backup`, `report <판정>`, 파일 대상 `EPf01`과 `## 파일 대상` 표). 위 예시는 S4-T01에서 이 형식으로 정정했다(2026-12-11, S4 Q13).
- 역할 출력 파일 이름은 `report`로 시작하지 않는다. Claude Code 2.1.345는 서브에이전트가 `report`로 시작하는 파일(`report-1.md`, `report.md`)을 쓰려 하면 "Subagents should return findings as text, not write report files"로 막는다(S3-T02 실측, `ep001-report-1.md`·`07_rule-checker_report_ep001.md`는 허용). 그래서 진단 보고서 파일명은 `diagnosis-{A}.md`다(2026-12-11 정정). `ns check` R7(invoke-schema)이 `ns-invoke` 블록의 `outputs` 파일 이름으로 이 규칙을 검사한다.

## 6. 카탈로그 (`smell-catalog.md`)

### 6.1 항목 형식

````markdown
### SM-B01 대비 부정

- 범주: B 문장·구조
- 등급: MAJOR
- 방식: screen
- 패턴: `(이|가|은|는) 아니(라|었다|다)[., ]`
- 대사 패턴: `^(["']|“|‘).*((이|가|은|는) 아니(라|었다|다)[., ])`
- 기준: 서술 후보마다 판정
- 출처: S-B1 (S-A14, D-1.1-04·10, D-1.3-01 ~ 03 등 통합)
- 대응 축: TRANS-5B 추상적 이중 정의
- 판정 기준: 부정한 쪽(X)이 앞에서 언급되거나 의심된 적이 없는데 Y를 강조하려고 X를 부정하면 검출한다. 대사 안의 반박은 검출하지 않는다.
- 교정 방향: Y를 바로 서술한다. 강조가 필요하면 행동이나 감각으로 보여 준다.
- 예: "두려움이 아니었다. 그것은 각성이었다." -> "손끝이 식었는데 머리는 맑았다."
````

- 필수 필드: ID, 범주, 등급, 방식, 판정 기준, 교정 방향, 출처. `count`·`screen`은 패턴과 기준이 필수다. 서술 줄만 다루는 항목은 대사 패턴이 필수다. 대응 축은 겹칠 때만 쓴다.
- ID는 `SM-{범주}{두 자리 번호}`다(A ~ D). 한 번 쓴 ID는 지우더라도 재사용하지 않는다(MUST NOT).
- 등급은 원본 12축과 같은 CRITICAL / MAJOR / MINOR를 쓴다.
- 카탈로그는 사람이 읽는 문서이면서 단위 테스트가 파싱하는 입력이다. 위 형식을 벗어나면 `ns check`가 실패한다.

### 6.2 패턴 문법

패턴은 BSD grep(macOS), GNU grep의 `grep -cE`와 JavaScript `RegExp`(`u` 플래그)에서 같은 결과를 내는 부분집합만 쓴다(MUST).

| 허용 | 금지 |
|---|---|
| 리터럴(한글 포함), `.`, ASCII 문자만 넣은 `[...]`·`[^...]`, `*`, `+`, `?`, ASCII 문자·`[...]`·`( )`에 붙인 `{m,n}`, `|`, `( )`, `^`, `$`, `\.` 같은 메타 문자 이스케이프 | `\b`, `\d`, `\s`, `\w`, 전방·후방 탐색, 역참조, 비탐욕 수량자, 플래그, POSIX 문자 클래스(`[[:space:]]`), **대괄호 안의 비ASCII 문자**(`[가-힣]`, `[^"“]`), **`.`에 붙인 `{m,n}`** (둘 다 로캘에 따라 바이트·문자 단위가 달라진다, ADR-0021) |

- `grep -c`는 일치한 **줄 수**를 센다. 카탈로그의 기준과 단위 테스트도 줄 수 기준이다.
- 대사 줄은 곧은·곡선 따옴표(`"`, `'`, `“`, `‘`)로 시작하는 줄이다. 서술 줄만 세는 항목은 `grep -cE '<패턴>'`에서 대사 패턴 `grep -cE '^(["'"'"']|“|‘).*(<패턴>)'`의 값을 뺀다(ADR-0021). 서술·대사 구분이 패턴으로 안 되는 항목은 `screen`·`judge`로 두고 LLM이 판정한다.

### 6.3 범주

| 범주 | 내용 | llm-smells |
|---|---|---|
| A 어휘·상투구 | 근거 없는 강조어, 남용 비유어, 모델별 반복 어휘 | Checklist A |
| B 문장·구조 | 대비 부정, 삼중 부정, 3연타 리듬, 펀치라인 남발, 극적 짧은 문장 연쇄, "X는 Y의 Z" 정의, 한 줄 단락 극적 단절 | Checklist B (B9 제외) |
| C 톤·목소리 | 감정 해설, 확장 편향(같은 내용 반복), 같은 모양의 문단, 교훈형 요약, 과잉 온기 | Checklist C |
| D 구두점·타이포 | 대시 남용, 말줄임표 남용, 따옴표 체계 혼용, 볼드·이탤릭 강조, 이모지, 연출된 반복 감탄 | Checklist D |

- 항목 목록과 등급, 기준값은 S0 감사로 정했다: [카탈로그 명세](audit/smell-catalog-spec.md)(30개 항목), 근거는 [대응표](audit/llm-smells-mapping.md)와 [표본 조사](audit/smell-corpus-survey.md).
- 웹소설은 짧은 문단과 짧은 문장이 정상이다(`MOBILE`). B 범주의 짧은 문장 항목은 길이가 아니라 **극적 효과를 노린 리듬**(정보 없이 끊어 치는 연쇄)을 판정 대상으로 삼고, 교정 결과도 `MOBILE` 상한 안에 있어야 한다(MUST).

## 7. 작품별 규칙 (`WRITING_RULES.md`)

`templates/WRITING_RULES.md`에 다음 절을 더한다. 제목은 바꾸지 않는다(에이전트가 제목으로 찾는다).

```markdown
## AI 냄새 예외·추가 규칙

/ns-smell이 쓰는 규칙이다. 한 줄에 하나씩 적는다.

- 허용: <항목 ID 또는 표현> | <범위: 서술, 대사, 전체, 캐릭터 이름> | <이유>
- 추가: <표현 또는 패턴> | <등급> | <교정 방향>
- 등급: <항목 ID> | <새 등급>
```

- 허용 규칙은 카탈로그보다 우선한다. smell-detector는 허용에 걸린 검출을 보고서의 "적용한 예외 규칙"에 남기고 판정에서 뺀다.
- 추가 규칙의 패턴도 6.2 문법을 따른다. 문법을 벗어나면 smell-detector는 그 규칙을 `judge`로 취급하고 보고서에 알린다.
- 캐릭터 보이스표의 말버릇과 특징어는 따로 적지 않아도 해당 캐릭터 대사에서 허용된다(mission 원칙 5).

## 8. 검사와 검증

### 8.1 `ns check` 저장소 모드 추가 항목

| ID | 이름 | 내용 |
|---|---|---|
| R4 (확장) | forbidden-tokens | 대상에 `extensions/`를 더한다 |
| R5 ~ R7 (확장) | frontmatter, ns-root-links, invoke-schema | 대상에 `extensions/`를 더한다 |
| R8 (확장) | hosts | 모든 호스트·수준 렌더링에 확장 파일이 들어간다 |
| R10 | extensions-registry | 레지스트리와 디렉토리 1:1, core 이름과 충돌 없음, `AGENTS.block.md` 명령 표 일치 |
| R11 | smell-catalog | 카탈로그 형식(6.1), ID 유일·형식, 패턴 문법(6.2), `PROVENANCE.md` 대응표의 항목 ID 실존 |

`--target` 설치 모드는 `install.json` 기준으로 검사하므로 확장 파일이 자동으로 포함된다. 노출 이름 검사의 기대 집합만 바뀐다(4장).

### 8.2 테스트와 스모크

| 계층 | 대상 | 기준 |
|---|---|---|
| 단위 테스트 | 레지스트리·충돌 검사, 렌더링 스냅샷(5개 호스트 × 지원 수준), 설치·업데이트(0.1.0 -> 0.2.0)·제거, 카탈로그 파서와 문법 검사 | `npm test` |
| 패턴 픽스처 | `tools/test/fixtures/smell/`의 냄새 주입 원고와 기대 검출 목록, 대조문 | `count`·`screen` 패턴의 일치 줄이 기대 목록과 같다. 대조문에서 `count` 항목은 검출 0건이다 |
| 구조 검사 | `ns verify-project` | `_workspace/smell/smell_plan.md`가 있으면 완료 화마다 진단 보고서가 있고 첫 줄 형식이 맞는지, 교정한 화에 백업과 변경 보고서가 있는지 검사한다. 규칙 V-X1(진행 기록), V-X2(진단 보고서), V-X3(교정 산출물), `ported` 프로필만, smell 디렉토리가 없으면 N/A([expected.md](../../../examples/mini-novel/expected.md) 4.4) |
| 스모크 | `docs/smoke/<host>.md`의 smell 절 | Claude Code L2, Pi L0, Oh My Pi L2에서 mini-novel 원고에 `/ns-smell EP001-EP005` -> `/ns-polish` 완주 |

- `npm run verify`(typecheck + test + `port --dry-run` + check)가 통과해야 한다(MUST). `port --dry-run`의 결과가 이 기능 전과 같아야 한다.
- 대조문은 AI가 쓰지 않은 한국어 산문이어야 한다. 저작권이 만료된 근대 소설 발췌나 사용자가 제공한 문단을 쓴다. 출처는 S0에서 정한다.

## 9. 버전

- 포크 버전 `0.2.0`(minor). 원본 버전과 원본 커밋은 바뀌지 않는다. 포크 버전을 올리면 `ns port`가 `core/PORTED_FROM.md`의 "포크 버전" 행과 `port/upstream.lock.json`의 `fork.version`을 다시 쓴다(R3가 `package.json`과 셋이 같은지 본다). core 본문 파일(`agents/`, `skills/`)은 바뀌지 않는다. 버전은 S5-T04에서 올린다(S1 Q11, Q12 사실 정정, 2026-12-11).
- `extensions/PROVENANCE.md`에 llm-smells 커밋(`a3c4da34f1f22f954d08317662a9df178d30c50a`, 2026-12-11 확인)을 적는다. llm-smells가 갱신되어도 자동으로 따라가지 않는다. 유지보수자가 변경을 읽고 카탈로그와 대응표를 고친 뒤 커밋을 갱신한다.
