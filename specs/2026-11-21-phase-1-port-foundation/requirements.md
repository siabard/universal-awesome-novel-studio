# Phase 1 Requirements — 포팅 기반 (Port Foundation)

> 대상 로드맵: [roadmap.md P1](../roadmap.md#p1-포팅-기반-port-foundation) (P1-T01 ~ P1-T10)
> 작업 브랜치: `feature/phase-1-port-foundation` (기준: `master` @ `e25c6fe`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 입력 감사 문서: [claude-dependencies.md](../audit/claude-dependencies.md) · [host-capabilities.md](../audit/host-capabilities.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **결정 확정, 착수 대기**. 5장의 Q1 ~ Q9는 2026-11-21 모두 추천안으로 확정되었다. 사용자의 착수 지시를 받은 뒤 진행한다.

## 1. 목적

`ns port`의 골격과 1계층 규칙(Rules)을 완성해, 서브모듈의 원본에서 호스트 중립 정본 `core/`를 **재현 가능하게** 생성한다.

1. 런타임 의존 0인 TypeScript 툴체인과 `ns` CLI 골격을 만든다 (ADR-0004).
2. 원본 로더, 단계 파이프라인, lock 파일, 재현성 검사(`--dry-run`)를 갖춘 포팅 엔진을 만든다 (ADR-0010).
3. 금지 토큰 사후 검사와 frontmatter 규격 검사로, 변환이 놓친 지점을 `port` 실패로 드러낸다 (G1, G5).
4. 1계층 규칙 다섯 개(`ns-root`, `cross-skill-ref`, `tool-names`, `writing-rules`, `command-prefix`)로 P0-T04 감사 목록의 rule 행(P1 담당 142행)을 모두 처리한다.
5. 렌더링과 설치(P3)가 쓸 수작성 자산 `protocol/capabilities.md`, `templates/WRITING_RULES.md`, `templates/AGENTS.block.md`를 만든다.

오케스트레이션 문법(서브에이전트 호출, 팀 통신, 배경 실행, 리서치 지시)의 변환은 **P2 범위**다. P1이 끝난 시점에 `core/`에 남는 금지 토큰은 P2 담당분뿐이어야 한다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| P1-T01 | 툴체인 골격 | `package.json`, `package-lock.json`, `tsconfig.json`, `tools/ns.ts`, `tools/test/` |
| P1-T02 | frontmatter 파서, 원본 로더, `ns upstream status` | `tools/lib/frontmatter.ts`, `tools/lib/upstream.ts`, 단위 테스트 |
| P1-T03 | 포팅 엔진 골격 | `tools/lib/port/*.ts`, `core/`(최초 생성), `port/upstream.lock.json`, `core/PORTED_FROM.md`, `ns port [--dry-run]` |
| P1-T04 | 금지 토큰 목록과 사후 검사 | `port/forbidden-tokens.ts`, 사후 검사 단계, 금지 토큰 유예 목록(Q2), `specs/audit/forbidden-token-reconciliation.md` |
| P1-T05 | 규칙 `ns-root`, `cross-skill-ref` | `port/rules/ns-root.ts`, `port/rules/cross-skill-ref.ts`, 단위 테스트 |
| P1-T06 | 규칙 `tool-names`, 능력 용어집 | `port/rules/tool-names.ts`, `protocol/capabilities.md`, 단위 테스트 |
| P1-T07 | 규칙 `writing-rules`, 템플릿 | `port/rules/writing-rules.ts`, `templates/WRITING_RULES.md`, 단위 테스트 |
| P1-T08 | 규칙 `command-prefix` | `port/rules/command-prefix.ts`, 경계 사례 단위 테스트 |
| P1-T09 | frontmatter 규격 검사 | 사후 검사 단계에 추가, 단위 테스트 |
| P1-T10 | `AGENTS.md` 진입점 템플릿 | `templates/AGENTS.block.md` |

### 2.2 범위 밖

- 구조 변환(`agent-call -> ns-invoke`), 오버레이 엔진, `protocol/` 나머지 문서(`capability-levels.md`, `invocation.md`, `blackboard.md`, `research-fallback.md`) -> P2
- 렌더러, `ns build`, `install`/`update`/`uninstall`, 호스트 어댑터 -> P3
- `ns check`, `ns verify-project` -> P4. P1의 검사는 모두 `ns port`의 사후 검사 단계로만 구현한다
- `ns upstream status`의 원격 최신 커밋 비교 -> P6-T06 (Q8)
- 서브모듈 내부 수정 (ADR-0010, 영구 금지)
- 원본 방법론과 프롬프트 문구의 개선 (mission 6장)

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소
- `master`(`e25c6fe`)에 Phase 0이 병합되어 있다. 루트에는 `upstream/`(서브모듈), `examples/`, `specs/`, `LICENSE`, `NOTICE`, `README.md`(임시), `.gitignore`, `.gitmodules`만 있다.
- `tools/`, `port/`, `core/`, `protocol/`, `templates/`, `package.json`은 아직 없다.
- `.gitignore`에 `node_modules/`, `dist/`가 이미 있다.
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 원본 (서브모듈)
- `upstream/awesome-novel-studio` @ `bb720652a3ef0aadebe731309a4bc8d21a686aa4` (`main`, 2026-04-14), `plugin.json` 버전 `1.1.0`
- 변환 대상 마크다운 38개: `agents/*.md` 18개, `skills/*/SKILL.md` 10개, `skills/*/references/*.md` 10개
- frontmatter는 28개 파일(에이전트 18, `SKILL.md` 10)에만 있다. 키는 `name`, `description` 두 개뿐이고, `description`은 모두 큰따옴표 한 줄 문자열이다. 최장 361자
- 원본 루트에는 이 밖에 `README.md`, `README_KO.md`, `index.html`, `.nojekyll`, `.claude-plugin/`, `.claude/settings.json`, `.gitignore`, `LICENSE`가 있다 (Q1)
- 스킬 안 상대참조 `references/...`는 5곳이다. 실존하는 같은 스킬 참조 2곳(`create` -> `creation-principles.md`, `design` -> `genre-dna-framework.md`), 깨진 참조 3곳(`bootstrap`, `character`, `plot-hook` -> `genre-dna-framework.md`) (Q5)

### 3.3 P0-T04 감사 결과 중 P1 담당분

[claude-dependencies.md 2.3](../audit/claude-dependencies.md) 기준:

| 담당 작업 | 규칙 | 행 수 | 비고 |
|---|---|---|---|
| P1-T05 | `ns-root`, `cross-skill-ref` | 34 | 경로 변수 31행 + 깨진 상대참조 3행. 오버레이 구간 안의 경로 변수 20행도 같은 규칙이 기계적으로 바꾼다 |
| P1-T06 | `tool-names` | 56 | F-03(Grep 강제·Bash 금지), F-04(셸 실행) 포함. `Claude Code` 언급 3행 포함 |
| P1-T07 | `writing-rules` | 19 | `12-axes.md`의 "보이스표/호칭표 정본" 2행 포함 |
| P1-T08 | `command-prefix` | 33 | frontmatter `description` 3행 포함 (F-08) |
| 합계 | | 142 | rule 145행 중 P2-T09 담당 3행(리서치 지시)은 제외 |

P2 담당분(transform 33행, overlay 108행, P2-T09 rule 3행)은 P1 종료 시점에 `core/`에 그대로 남는다.

### 3.4 개발 환경
- Node v26.13.0 (요구 최소 버전 22.18), npm 동봉, git 사용 가능
- 개발 의존성 `typescript`, `@types/node` 설치에 npm 레지스트리 접근이 필요하다

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)

| 결정 | 근거 |
|---|---|
| Node >= 22.18 type stripping, 트랜스파일 없음, 런타임 의존 0, 개발 의존은 `typescript`, `@types/node`만 | ADR-0004, tech_stack 2장 |
| `tsconfig.json`: `noEmit`, `allowImportingTsExtensions`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `strict` | tech_stack 2장 |
| ESM, 상대 import에 `.ts` 확장자 명시, `enum`/`namespace`/parameter properties 금지 | tech_stack 2장 |
| frontmatter는 자체 최소 파서(`key: value`, 따옴표 문자열, 단순 리스트). YAML 라이브러리 금지 | tech_stack 2장 |
| 파이프라인 순서: 로드 -> 규칙 -> 구조 변환 -> 오버레이 -> 사후 검사 | tech_stack 4장 |
| 규칙은 `port/rules/*.ts` 모듈, 입력·출력 단위 테스트 필수, 적용 횟수 보고 | tech_stack 4.1 |
| 금지 토큰 목록은 `port/forbidden-tokens.ts` 한 곳에서 관리 | tech_stack 4.7 |
| `${CLAUDE_PLUGIN_ROOT}` -> `{{NS_ROOT}}` | tech_stack 4.1 |
| 집필 규칙 기본값 `WRITING_RULES.md`, `CLAUDE.md`는 읽기 전용 폴백 | ADR-0007 |
| 노출 명령은 `/ns-*`. 경로(`skills/create/`)는 바꾸지 않음. 내부 이름은 원본 유지 | ADR-0011 |
| 원본 "Grep 도구만 사용, Bash 금지"는 "검색 카운트(search.count) 능력으로 센다. 스크립트 작성·실행은 금지하되 단일 `grep -c` 명령은 허용"으로 중립화 | tech_stack 4.4, roadmap P1-T06 |
| 능력 용어집은 셸 실행(shell), 검색 카운트(search.count)를 포함하고 Tier 1·2 매핑을 담는다 | roadmap P1-T06 |
| `core/`는 생성물이지만 커밋한다. `ns port`로만 갱신 | ADR-0010, tech_stack 3장 |
| 종료 코드: 성공 0, 검사 실패 1, 사용법 오류 2. 메시지는 한국어 | tech_stack 7장 |
| 검증은 로컬 전용 | ADR-0008 |

### 4.2 이번 Phase에서 정하는 사항 (리뷰 대상)

| ID | 결정 | 이유 |
|---|---|---|
| D1 | 모듈 배치: CLI 진입점 `tools/ns.ts`, 공용 라이브러리 `tools/lib/`(`frontmatter.ts`, `upstream.ts`, `port/pipeline.ts`, `port/lock.ts`, `port/ported-from.ts`, `port/postcheck.ts`), 변환 정의 `port/`(`rules/*.ts`, `forbidden-tokens.ts`), 테스트 `tools/test/**/*.test.ts` | tech_stack 3장 레이아웃을 따른다. 엔진(`tools/lib/port/`)과 변환 정의(`port/`)를 분리해 원본 업데이트 시 손댈 곳을 `port/`로 한정한다 |
| D2 | 규칙 인터페이스: `{ id, description, apply(file) -> { content, count } }`. 규칙 적용 순서는 `ns-root` -> `cross-skill-ref` -> `tool-names` -> `writing-rules` -> `command-prefix`로 고정하고 `port/rules/index.ts` 한 곳에서 선언한다 | 순서를 명시해야 결과가 재현된다. `cross-skill-ref`는 `{{NS_ROOT}}` 표기를 전제로 하고, `command-prefix`는 앞선 규칙이 만든 경로를 건드리지 않아야 한다 |
| D3 | 규칙은 frontmatter를 포함한 파일 전체 문자열에 적용한다. 그 밖의 바이트(줄바꿈 LF, 공백, 그림문자, 원본 기호)는 그대로 보존한다 | F-08(description 안의 명령 표기와 도구 이름). 원본 문구는 호스트 종속 표현 외에는 바꾸지 않는다(mission 원칙 2) |
| D4 | `ns port`는 임시 디렉토리에 결과를 만들고 사후 검사를 통과한 경우에만 `core/`와 `port/upstream.lock.json`을 교체한다. 실패하면 기존 `core/`를 건드리지 않고 파일:줄 단위로 보고한다. 원본에서 사라진 파일은 `core/`에서도 지운다 | 커밋된 `core/`가 항상 "검사를 통과한 결과"이게 한다 |
| D5 | `--dry-run`은 파일을 쓰지 않고 재생성 결과를 커밋된 `core/`, `port/upstream.lock.json`과 바이트 단위로 비교한다. 다르면 다른 파일 목록과 첫 차이 줄을 보고하고 종료 코드 1 | tech_stack 9장 재현성 검사 |
| D6 | 출력 순서와 내용은 결정적이어야 한다. 파일 목록은 경로 사전순 정렬, JSON은 키 정렬과 2칸 들여쓰기, 끝 줄바꿈 1개. 시각·호스트명·절대경로를 출력에 넣지 않는다 (Q3) | 같은 입력이면 같은 출력(P1-T03 DoD) |
| D7 | `port/upstream.lock.json` 내용: 원본 경로, 커밋, 커밋 시각, 버전(`plugin.json`), 포크 버전(`package.json`), 규칙별 적용 횟수, 오버레이 해시(P1에서는 빈 객체), 유예 목록 요약(작업별 합계, Q2) | ADR-0010, tech_stack 4.1(적용 횟수 변화 감지) |
| D8 | 규칙 적용 횟수가 lock의 이전 값과 다르면 `port`는 경고(종료 코드 0 유지)를 출력한다. 경고 기준은 "다르면 항상"이다 | tech_stack 4.1. 원본 업데이트 시 검토 지점을 놓치지 않는다. 임계값을 두면 작은 변화가 묻힌다 |
| D9 | `core/PORTED_FROM.md` 내용: 원본 URL·커밋·버전, 포크 버전, 적용 규칙과 횟수, 오버레이 목록(P1에서는 없음), 유예 현황(작업별 합계), 출력 파일별 sha256 표 | tech_stack 3장. 파일 해시는 P4-T01 `ns check`의 직접 수정 감지 입력이다 |
| D10 | `ns port`는 시작 전에 원본을 검증한다: 서브모듈이 초기화되어 있고(아니면 `git submodule update --init` 안내), 작업 트리에 변경이 없고, 대상 파일 38개 집합이 기대와 같지 않으면 차이를 보고한다(새 파일 추가는 경고, 삭제는 실패하지 않고 보고). 원본은 작업 트리 파일에서 읽는다 | P1-T02 DoD(변경 있으면 오류). 원본 업데이트 시 새 스킬·에이전트를 놓치지 않는다 |
| D11 | 금지 토큰 패턴: tech_stack 4.7 목록 + 도구 이름 지시어(감사 문서 2.1의 `tool-name` 정규식과 같음) + 접두사 없는 명령 표기(감사 문서의 `command` 정규식과 같음) + `에이전트 팀`(Q7). 패턴마다 ID, 정규식, 설명을 둔다 | 감사 결과와 대조할 수 있게 같은 정규식을 쓴다 (P1-T04 DoD) |
| D12 | `cross-skill-ref`는 스킬 디렉토리 기준으로 실존하지 않는 `references/<file>`을 만나면, 다른 스킬에서 같은 파일명을 찾아 **유일하면** `{{NS_ROOT}}/skills/<그 스킬>/references/<file>`로 바꾸고, 없거나 둘 이상이면 실패시킨다 | 추측해서 넘어가지 않는다(tech_stack 4.2 원칙을 규칙에도 적용) |
| D13 | `{{NS_ROOT}}/...` 링크 실존 검사를 사후 검사에 넣는다. 경로는 `{{NS_ROOT}}/`부터 공백·따옴표·백틱·괄호 전까지로 추출한다 | P1-T05 DoD(참조가 실존한다) |
| D14 | `tool-names`는 정규식 일괄 치환이 아니라 **구문 표(phrase table)** 방식으로 쓴다. 항목마다 원문 구문, 대체 구문, 기대 적용 횟수를 둔다. 표에 없는 도구 이름은 그대로 남아 사후 검사에 걸린다 | 한국어 조사·어미 결합("Read한다", "Glob으로", "Read하여") 때문에 토큰 단위 치환은 문장을 깨뜨린다. 기대 횟수로 원본 변경을 감지한다 |
| D15 | `writing-rules`: 본문의 `CLAUDE.md`를 `WRITING_RULES.md`로 바꾼다. 기본값을 정의하는 줄(`design-big` 설정 표, `project-config-template.md`, `rewrite` `{WRITING_RULES}` 정의, `design-document-map.md` 2곳)에는 "없고 `CLAUDE.md`만 있으면 `CLAUDE.md`를 읽기 전용 폴백으로 쓴다"는 문구를 붙인다. 같은 폴백 규칙을 `templates/AGENTS.block.md`에도 적는다 | ADR-0007. 기본값을 거치지 않고 `CLAUDE.md`를 직접 읽던 에이전트(rule-checker 등)도 `AGENTS.md`로 폴백 규칙을 안다 |
| D16 | `command-prefix`는 명령 10개와 별칭 2개(`lint`, `revise`)를 대상으로 하고, 감사 문서 `command` 정규식과 같은 경계 조건(앞: 영숫자·`_./{}$-` 아님, 뒤: 영숫자·`_/-` 아님)을 쓴다. 긴 이름(`design-big`)을 짧은 이름(`design`)보다 먼저 맞춘다 | ADR-0011 결과(경로 보존). 감사 문서의 오탐 1건(`project-config-template.md:272` "윤문/rewrite")은 앞 글자 조건으로 제외되는지 테스트로 확인한다 |
| D17 | `templates/AGENTS.block.md`는 마커 `<!-- novel-studio:begin -->` / `<!-- novel-studio:end -->`로 감싸고, 설치 시 채울 자리표시자로 `{{HOST}}`, `{{LEVEL}}`, `{{LEVEL_NOTE}}`, `{{HOST_NOTES}}`를 쓴다. 본문은 한국어 | tech_stack 6장 마커 블록. 자리표시자 문법을 `{{NS_ROOT}}`와 통일한다. Pi trust 안내(H-07) 같은 호스트별 문구는 `{{HOST_NOTES}}`로 넣는다 |
| D18 | `ns` CLI에는 P1에서 `upstream status`, `port`, `--help`만 구현한다. 나머지 명령(`build`, `install`, `update`, `uninstall`, `check`, `verify-project`, `hosts`)은 도움말에 "(P3 예정)" 등으로 표시하고, 실행하면 "아직 구현되지 않음" 메시지와 종료 코드 2를 낸다 | 명령 체계는 tech_stack 7장에 고정되어 있고, 미구현 상태를 명확히 드러낸다 |
| D19 | npm scripts: `typecheck`(`tsc --noEmit`), `test`(`node --test`), `port`, `port:dry`, `verify`(= typecheck + test + `port --dry-run`). `check`는 P4-T01에서 추가하고 그때 `verify`에 넣는다 | 아직 없는 명령을 스크립트에 넣지 않는다 |
| D20 | `package.json`: `"private": true`, `"type": "module"`, `"version": "0.0.0"`, `"engines": { "node": ">=22.18" }`, `dependencies` 없음. `package-lock.json`을 커밋한다 | 버전 `0.1.0`은 P5-T06 릴리스에서 올린다. lock으로 개발 의존성 버전을 고정한다 |
| D21 | 테스트 픽스처: 엔진·규칙 테스트는 `tools/test/fixtures/upstream-mini/`(합성 원본 몇 파일)를 쓴다. 실제 서브모듈을 쓰는 통합 테스트도 둔다. 서브모듈이 비어 있으면 통합 테스트는 실패하고 초기화 방법을 안내한다 | `git clone --recurse-submodules`가 필수 설치 절차다(ADR-0005). 건너뛰면 검증이 조용히 약해진다 |
| D22 | 커밋 단위: 작업 ID마다 코드·테스트·재생성된 `core/`·lock을 한 커밋에 묶는다. 규칙 작업의 커밋에서는 `core/` diff가 그 규칙의 효과만 보여야 한다 | 원본 변환 결과를 diff로 검토할 수 있다(ADR-0010 근거) |
| D23 | `protocol/capabilities.md`는 tech_stack 4.4 표를 확장해 능력 ID(read, write, edit, find, search, search.count, shell, web.search, web.fetch)마다 정의, 정본 표기 형식(Q4), Tier 1·2 호스트(Claude Code, Pi, Oh My Pi, Antigravity) 매핑, 없는 경우의 대체 동작을 적는다. 매핑 근거는 host-capabilities.md 실측값이다 | roadmap P1-T06 DoD |

## 5. 사용자 결정 사항 (2026-11-21 답변 반영)

미결 사항 Q1 ~ Q9는 모두 추천안으로 확정되었다(2026-11-21 사용자 답변: "추천을 따른다"). 아래 결정이 plan.md, validation.md, tech_stack.md에 반영되어 있다.

| ID | 질문 | 선택지 | 추천 | 결정 |
|---|---|---|---|---|
| Q1 | `core/`에 무엇을 넣는가 | (A) `agents/`, `skills/`의 마크다운 38개만 (B) 원본 `LICENSE`도 함께 복사 (C) 원본 루트 파일 전체 | **A**. `README*`, `index.html`, `.claude-plugin/`, `.claude/`는 Claude 플러그인 배포물이라 정본이 아니다. 원본 라이선스·출처는 루트 `NOTICE`와 `PORTED_FROM.md`의 원본 URL·커밋으로 표기한다 | **A** (2026-11-21). 반영: D10, plan 2.3, validation V3.2 |
| Q2 | P1 동안 `core/`에 남는 P2 담당 금지 토큰을 어떻게 다루는가. P1-T04 DoD는 "port 실패가 정상"이지만, 그러면 P1 종료 시점에 `core/`를 커밋할 수 없고 `--dry-run` 비교 대상도 없다 | (A) 유예 목록 `port/deferred-tokens.json`: 항목마다 파일, 토큰 ID, 담당 작업, 개수. 파일·토큰별 실제 출현 수가 목록 합계와 **정확히** 같으면 통과, 목록에 없거나 개수가 다르면(많아도 적어도) 실패. T04에서 현재 출현 전부를 감사 문서의 담당 작업별로 등록하고, 각 규칙 작업(T05 ~ T08)이 자기 항목을 지운다. P1 Exit에서는 담당이 `P1-*`인 항목이 0건이어야 하고(validation V11에서 확인), P2 Exit에서 파일을 삭제한다 (B) `--allow-pending` 플래그로 실패를 경고로 낮춤 (C) P1 동안 port는 실패 상태로 두고 `core/`를 커밋하지 않음 | **A**. 남은 토큰이 "의도한 미처리분"인지 기계적으로 보장하고, 개수가 줄면 목록도 줄이도록 강제한다. 규칙마다 `port`가 성공해 `core/` diff를 규칙별 커밋으로 남길 수 있다(D22). (B)는 무엇이 남았는지 보장하지 못하고, (C)는 규칙별 diff와 재현성 검사(P1 Exit)를 할 수 없다. 로드맵 P1-T04 DoD의 "지금 시점에서는 실패하는 것이 정상"은 "유예 목록이 비어 있으면 실패한다"는 테스트로 확인한다 | **A** (2026-11-21). 반영: D7, D9, plan 4.2·4.8·11.2, validation V4.2·V4.4·V4.5·V11.2·V11.3 |
| Q3 | tech_stack 3장은 `PORTED_FROM.md`에 "생성 시각"을 기록하라고 하지만, 시각을 넣으면 `--dry-run` 재현성 비교가 항상 실패한다 | (A) 생성 시각 대신 원본 커밋 시각을 기록하고 tech_stack 3장 문구를 고친다 (B) 생성 시각을 넣고 dry-run 비교에서 그 줄만 제외 | **A**. 출력이 입력만의 함수가 된다. 생성 시점은 git 커밋 이력으로 알 수 있다 | **A** (2026-11-21). 반영: D6, D9, tech_stack 3장, plan 3.4, validation V3.6 |
| Q4 | `tool-names`가 도구 이름을 정본에서 어떻게 표기하는가 | (A) 자연어 동사로 풀기: "Read한다" -> "읽는다", "Glob으로 탐색" -> "파일 탐색으로 훑지" (B) 능력 용어 + 괄호 ID: "Read 도구로 직접 읽는다" -> "파일 읽기(read) 능력으로 직접 읽는다", "Glob으로 탐색하지 않는다" -> "파일 탐색(find)으로 훑지 않는다", "Grep 도구" -> "검색 카운트(search.count)" (C) 자리표시자 `{{CAP:read}}`를 두고 렌더러(P3)가 호스트별 실제 도구 이름으로 바꿈 | **B**. 금지 토큰 검사와 grep으로 추적할 수 있고, `protocol/capabilities.md`의 ID와 1:1로 대응한다. 단순 동사("Read한다", "Read할 수 있는 파일")는 문장이 어색해지지 않도록 "읽는다", "읽을 수 있는 파일"로 쓰고, 도구를 지정하는 의미가 있는 곳(도구 강제·금지 지시, 카운트 절차)에만 괄호 ID를 붙인다. (C)는 렌더러 부담이 늘고 L0 호스트에서 이점이 없다 | **B** (2026-11-21). 반영: D14, D23, plan 6.1·6.2, validation V6.6·V6.8 |
| Q5 | 같은 스킬 안의 실존하는 상대참조 2곳(`create`의 `references/creation-principles.md`, `design`의 `references/genre-dna-framework.md`)도 `{{NS_ROOT}}/skills/<skill>/references/...`로 바꾸는가 | (A) 바꾼다(상대참조 5곳 모두 같은 형식) (B) 깨진 3곳만 바꾼다 | **A**. 스텁 설치(ADR-0005)에서는 모델이 소설 디렉토리를 기준으로 상대경로를 해석할 위험이 있다. 모든 내부 참조를 고정 경로로 쓰라는 ADR-0005 결정과도 맞는다. 바뀌는 줄은 2줄이다 | **A** (2026-11-21). 반영: D12, plan 5.2·5.5, validation V5.2·V5.5 |
| Q6 | `templates/WRITING_RULES.md`에 무엇을 넣는가 | (A) 원본 에이전트들이 집필 규칙 파일에서 읽는다고 적은 항목의 **제목만 있는 빈 골격**과 항목별 한 줄 작성 안내. 대상: 문체·시점·에피소드 구성, 에피소드 집필 프로세스, 금지 표현 목록, 침묵 상한, 영어 규칙, 캐릭터 보이스표, 호칭표, 비언어 태그표, 수치 추적 항목, 캐릭터 능력 매트릭스, 시대 고증 규칙. 원본 예시 작품 전용 항목(수확량 기준표, 면적 추적표, 재무 기준)은 "(장르에 해당할 때만)"으로 표시 (B) 파일 용도 안내문만 | **A**. 원본 에이전트가 찾는 항목 이름과 일치해야 빈칸이 어디인지 작가가 안다. 내용은 비워 두어 방법론을 새로 만들지 않는다(mission 6장). 기준선 RUN_LOG A-01(집필 규칙 파일 미생성)의 해소 수단이다 | **A** (2026-11-21). 반영: plan 7.2, validation V7.4 |
| Q7 | `에이전트 팀` 문구를 금지 토큰에 넣는가 (F-06) | (A) 넣는다. 현재 2건(`design-big`, `design-small`의 `## 실행 모드: 에이전트 팀`)이며 P2-T07, P2-T08 유예로 등록 (B) 넣지 않고 오버레이 목록으로만 관리 | **A**. 원본 업데이트로 같은 표현이 새 위치에 들어오면 `port`가 잡는다. "팀원", "리더"는 일반 명사로도 쓰여 오탐이 많으므로 넣지 않는다 | **A** (2026-11-21). 반영: D11, plan 4.1, validation V4.7 |
| Q8 | `ns upstream status`가 원격 저장소의 최신 커밋과 비교하는가 (tech_stack 7장은 비교한다고 적음) | (A) P1에서는 로컬 정보만 출력(서브모듈 커밋·버전·작업 트리 상태·lock 일치 여부). 원격 비교는 P6-T06으로 미루고 tech_stack 7장에 표시 (B) P1에서 `git fetch` 후 원격 비교까지 구현 | **A**. 로드맵이 원격 비교를 P6-T06에 따로 두었다. 네트워크 없이도 모든 P1 검증이 돌아가야 한다 | **A** (2026-11-21). 반영: tech_stack 7장, plan 2.4, validation V2.6 |
| Q9 | 중간 리뷰 시점 | (A) 규칙 4개(T05 ~ T08) 적용 후 한 번, `core/` diff 요약과 함께 보고 (B) 규칙마다 리뷰 (C) Phase 끝에서 한 번 | **A**. 문구가 바뀌는 지점(특히 Q4 표기)을 한 번에 검토할 수 있고, T09·T10 전에 수정할 수 있다 | **A** (2026-11-21). 반영: plan 9, validation V9 |

## 6. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 한국어 조사·어미와 결합된 도구 이름 치환이 문장을 깨뜨림 | 원본 의미 훼손 (mission 원칙 1) | D14 구문 표 방식. 치환 전후 문장을 `core/` diff로 전수 검토하고(중간 리뷰), 구문마다 단위 테스트를 둔다 |
| 금지 토큰 정규식의 오탐·미탐 | 검사가 약해지거나 정상 문구가 막힘 | 감사 문서와 같은 정규식을 쓰고, 대조 결과를 `forbidden-token-reconciliation.md`에 남긴다. 오탐은 예외 목록이 아니라 정규식 경계 조건으로 해결한다 |
| `command-prefix`가 경로나 일반 텍스트를 바꿈 | 링크 파손, 문구 변형 | 경계 조건 + 경계 사례 테스트(경로, `{{NS_ROOT}}/skills/create/`, "윤문/rewrite", 코드 블록 안 명령). 적용 횟수를 감사 행 수(33줄 49회)와 대조한다 |
| 규칙이 오버레이 예정 구간도 바꿈 | P2 오버레이 해시 기준이 모호해짐 | 오버레이 해시는 **원본** 구간으로 계산한다(tech_stack 4.3). P1 규칙의 효과는 오버레이가 구간을 통째로 바꿀 때 사라지므로 문제 없다. 유예 목록 개수는 규칙 적용 후의 실제 값으로 적는다 |
| 규칙 적용 후 `description` 길이 증가 | Agent Skills 규격(1024자) 위반 가능성 | 현재 최장 361자로 여유가 크다. P1-T09가 매 `port`마다 검사한다 |
| 개발 의존성 설치 실패(네트워크) | `typecheck` 불가 | `test`와 `port`는 `typescript` 없이 Node만으로 동작한다. 설치는 네트워크가 될 때 다시 시도한다 |
| Node 버전별 type stripping 차이 | 사용자 환경(22.18)에서만 실패 | `erasableSyntaxOnly`로 문법을 제한한다. 가능하면 Node 22.18 이상의 최소 버전에서도 `npm test`를 한 번 실행해 확인한다(설치되어 있지 않으면 N/A로 기록) |
