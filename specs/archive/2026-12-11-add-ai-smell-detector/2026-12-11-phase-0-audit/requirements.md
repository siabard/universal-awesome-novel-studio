# S0 Requirements — 감사와 카탈로그 설계

> 대상 로드맵: [roadmap.md S0](../roadmap.md#s0-감사와-카탈로그-설계) (S0-T01 ~ S0-T05)
> 작업 브랜치: `feature/smell-phase-0-audit` (기준: `feature/add-ai-smell-detector` @ `7d1130a`, Q1)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료, 병합함** (2026-12-11, 사용자 승인 후 `feature/add-ai-smell-detector`로 fast-forward). Q1 ~ Q13, Q-F1 ~ Q-F3 모두 추천안으로 확정. 사용자 대조문 문단은 S2-T06 전으로 이월. 머지 판정: [validation.md](validation.md) V7.

## 1. 목적

S1 이후 작업의 입력을 만든다.

1. 아카이브 이동(`d1c0158`)으로 깨진 문서 링크와 테스트를 고쳐 `npm run verify`가 다시 통과하게 한다. 이후 Phase의 검증이 이 명령에 기대기 때문이다.
2. llm-smells의 모든 항목을 한국어 웹소설 기준으로 채택·변형·제외하고, 원본 12축과의 겹침과 충돌을 표시한다(G2).
3. 실제 AI 원고(하네스 스모크·기준선 원고)에서 후보 항목이 얼마나 나오는지 세어, 등급과 기준값을 수치로 정한다.
4. 카탈로그 명세(항목, 방식, 패턴, 기준값, 판정 규칙)를 확정한다. S2-T01은 이 명세를 옮겨 쓰기만 한다.
5. 패턴 픽스처의 원천(냄새 주입 원고 작성 방식, 대조문 출처)을 정하고 사용자 승인을 받는다.

S0에서는 **`extensions/`, `tools/lib/`, `templates/`, `core/`, `port/`, `protocol/`, `hosts/`를 바꾸지 않는다.** 코드 변경은 S0-T01의 테스트 필수 대상 목록 한 곳뿐이다. 나머지 산출물은 문서다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| S0-T01 | 아카이브 이동 뒤 링크·테스트 정리 | 깨진 링크 72건 수정, `tools/test/docs-links.test.ts` 필수 대상 목록, `tools/test/render/fragments.test.ts`의 ADR-0014 경로, `specs/README.md` |
| S0-T02 | llm-smells 항목 대응표 | `audit/llm-smells-mapping.md` |
| S0-T03 | 실제 AI 원고 표본 조사 | `audit/smell-corpus-survey.md` |
| S0-T04 | 카탈로그 명세 확정 | `audit/smell-catalog-spec.md`, 필요하면 ADR-0021 이후와 헌장 갱신(Q13) |
| S0-T05 | 픽스처 원천 결정 | `audit/fixture-sources.md`, 사용자 승인 기록 |

`audit/`는 `specs/features/add-ai-smell-detector/audit/`다.

### 2.2 범위 밖

- 카탈로그 파일(`extensions/skills/smell/references/smell-catalog.md`) 작성: S2-T01
- 픽스처 파일(`tools/test/fixtures/smell/`) 작성: S2-T06. S0는 원천과 작성 방식만 정한다
- `extensions/PROVENANCE.md`, `NOTICE` 수정: S1-T06
- 아카이브 문서의 본문 수정. 링크 경로만 고친다
- 링크가 아닌 경로 언급(주석, 본문 문자열) 수정 (Q3)
- llm-smells 디렉토리 7장(자료 목록), 8장(메타 관찰), 9장(모델별 습관)의 항목 대응. 8장은 원칙의 참고 자료로만 쓰고, 9장은 S6-T06

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소와 브랜치

- `feature/add-ai-smell-detector`: `master`(`f504427`) + 아카이브 이동 `d1c0158` + 헌장 `7d1130a`.
- 이 브랜치(`feature/smell-phase-0-audit`)는 `7d1130a`에서 땄다(Q1).
- 서브모듈 `upstream/awesome-novel-studio`는 `bb72065`로 초기화되어 있다. `npm run verify`의 `port:dry`를 돌릴 수 있다.
- `specs/features/add-ai-smell-detector/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 깨진 링크 (2026-12-11, `tools/test/doc-lint.ts`의 `checkLinks`로 측정)

| 위치 | 건수 | 원인 | 고칠 방향 |
|---|---|---|---|
| `README.md`, `README_KO.md`, `CHANGELOG.md`, `index.html` | 14 | `specs/mission.md`, `specs/audit/*`, `specs/tech_stack.md#...`를 가리킴 | `specs/archive/2026-11-20-universal/...` (Q2) |
| `docs/hosts/*.md`, `docs/tutorial/mini-novel-5ep.md`, `docs/upstream-sync.md` | 28 | `../../specs/audit/*`, `../../specs/decisions/*`, `../specs/tech_stack.md#...` | 같은 파일의 아카이브 경로 |
| `examples/mini-novel/README.md`, `scenario.md`, `tutorial-pi-L0/{README,MANIFEST}.md` | 7 | `../../specs/audit/*`, `../../specs/decisions/*`, `../../specs/2026-11-23-...` | 같은 파일의 아카이브 경로 |
| `specs/archive/2026-11-20-universal/**` | 23 | 두 단계 깊어져 `../../docs/`, `../../examples/`, `../../port/`, `../docs/`가 저장소 밖을 가리킴 | `../` 두 개 추가 |
| 합계 | 72 | | |

- 앵커는 파일만 옮겼으므로 그대로 유효하다. 고친 뒤 `checkLinks`가 앵커까지 다시 확인한다.
- `docs-links.test.ts`는 링크 검사 대상에 `specs/roadmap.md`가 있어야 한다고 요구해 실패한다. 이 목록을 바꾼다(Q4).
- 링크가 아닌 경로 언급이 9곳 있다: `port/forbidden-tokens.ts` 주석 2, `port/overlays/skills-design-big/OV-03.md`·`skills-design-small/OV-12.md`의 `reason`, `hosts/{antigravity,claude-code,oh-my-pi,pi}/capabilities.md` 첫 줄 주석, `protocol/blackboard.md`, `protocol/capabilities.md`. 오버레이 `reason`은 `port/upstream.lock.json`과 `core/PORTED_FROM.md`에 기록되므로 고치면 `port --dry-run` 결과가 바뀐다. `protocol/`과 `hosts/`는 설치본에 렌더링된다(Q3).

### 3.3 llm-smells (기준 커밋 `a3c4da34f1f22f954d08317662a9df178d30c50a`)

| 파일 | 줄 수 | 항목 수 (헌장 작성 시 측정, S0-T02에서 확정) |
|---|---|---|
| `SKILL.md` | 261 | Checklist A 30, B 9(B1 ~ B9), C 6, D 6, E 6, F 5, G 8 = 70 |
| `archived/LLM_SMELLS_DIRECTORY.md` | 305 | 1장 61, 2장 26, 3장 18, 4장 5, 5장 7, 6장 4 = 121 (표의 행) |

- 측정 방법: `SKILL.md`는 `## CHECKLIST` 절 안의 `- ` 글머리표(B는 `### B1` ~ `### B9` 소제목), 디렉토리는 1 ~ 6장의 표 데이터 행이다. Checklist A의 글머리표 하나에는 여러 표현이 묶여 있다(예: "delve", "tapestry", "testament" ...).
- 디렉토리의 행은 `SKILL.md` 항목과 많이 겹친다. 겹치면 `SKILL.md` 항목으로 통합한다(Q5).
- llm-smells의 영어 원문은 저장소에 커밋하지 않는다(ADR-0017). 작업 중에는 `/tmp`에 내려받아 읽는다.

### 3.4 AI 원고 표본 후보

| 위치 | 에피소드 | 생성 조건 | 비고 |
|---|---|---|---|
| `examples/mini-novel/_baseline/claude-code/episode/` | 5 | 원본 하네스, Claude Code 2.1.322, `claude-opus-5-5` medium | polish 후 최종본 |
| `examples/mini-novel/tutorial-pi-L0/episode/` | 5 | 포트, Pi 1.5.2 L0, `anthropic/claude-opus-5-5` medium | polish 후 최종본 |
| `~/novels/ns-sandbox/p4/{claude-code-L2,pi-L0,pi-L2,rewrite-ported,rewrite-upstream}/episode/` | 각 5 | P4 스모크·리허설 실행 폴더 | 저장소 밖. 사본은 일부만 `_smoke/`에 있고 에피소드는 없다 (Q6) |
| `~/novels/ns-sandbox/p4/{antigravity-L2,oh-my-pi-L2,claude-code-L2-reverify,pi-L0-reverify,pi-L2-child-replay}/episode/` | 각 1 | 축약 스모크 | 저장소 밖 (Q6) |
| `~/novels/ns-sandbox/baseline-claude/episode/` | 5 | 기준선 실행 폴더 | 저장소의 `_baseline`과 같은 파일일 가능성이 높다. sha256으로 중복을 뺀다 |

- 표본은 거의 모두 같은 모델(`claude-opus-5-5`)이 썼다. Antigravity 실행의 모델은 아직 확인하지 않았다(Q7).
- polish 전 원고는 남아 있지 않다. polish 1단계의 진단 보고서 `revision/_workspace/07_rule-checker_report_ep{NNN}.md`에 polish가 잡은 `BANNED`·`TRANS` 검출과 원문 인용이 있다(Q8).
- 화당 분량은 기준선 기준 14.5 ~ 16.5KB(약 6,700자)다.

### 3.5 원본 12축과의 접점 (S0-T02·T04가 다룰 대상)

| 원본 축 | 내용 | 카탈로그와의 관계 |
|---|---|---|
| BANNED | 시간 경과 클리셰, 설명형 메타 서술, 글자 수 메타 서술 | A 범주와 일부 겹침 |
| TRANS 5A ~ 5C | 번역체, AI 생성 문체(`AITONE`), 의미적 직역체(`SEMANTIC`) | A·B·C 범주와 많이 겹침. 예: 추상적 이중 정의 ↔ 대비 부정, 과도한 열거 ↔ 3연타 |
| SUMMARY, UNIFORM | 보고서형 장면, 같은 구조 3문장 연속, 장면 개시 패턴 획일화 | C 범주의 문단 획일화와 겹침 |
| MOBILE | 문단 3줄, 문장 40자 상한, 대화 비율 40% 하한 | B 범주의 짧은 문장 항목과 충돌 가능 |
| VOICE | 보이스표가 정본, 감정적 캐릭터 대사 허용 | C 범주의 감정 과잉 항목과 충돌 가능 |
| SILENCE | 침묵 패턴 화당 4회 상한 | 교정이 침묵 표현을 늘리면 충돌 |

### 3.6 패턴 실행 환경

- 개발 머신의 시스템 grep은 `/usr/bin/grep`(BSD grep 2.6.0-FreeBSD)이다. GNU grep(`ggrep`)은 없다(2026-12-11 확인). 에이전트 도구 셸의 `grep`은 다른 구현일 수 있으므로 측정은 `/usr/bin/grep`을 경로로 지정해 실행한다.
- 기본 로캘은 `LC_CTYPE=en_US.UTF-8`, `LANG=C`다.
- 한글 패턴의 `.`과 `{m,n}`은 UTF-8 로캘에서 문자 단위, `C` 로캘에서 바이트 단위로 동작한다. 호스트 셸의 로캘은 정해져 있지 않으므로, 로캘에 따라 결과가 달라지는 패턴은 쓰지 않거나 `screen`으로 둔다(S0-T04 결정 사항).

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | S0의 산출물은 문서다. 코드 변경은 테스트가 옛 헌장 경로를 가리키는 두 곳뿐이다: `docs-links.test.ts`의 필수 대상 목록, `render/fragments.test.ts`가 읽는 ADR-0014 경로(2026-12-11 실행 중 발견) | 1장. S1 전에 확장 코드를 만들지 않는다 |
| D2 | 아카이브 문서는 링크 경로 외에 한 글자도 바꾸지 않는다 | roadmap S0-T01 DoD |
| D3 | 대응표의 원천 ID는 `S-<체크리스트><번호>`(`S-A01`, `S-B1`, `S-C03`)와 `D-<절>-<행 번호>`(`D-1.2-07`)로 쓴다 | 원문이 바뀌어도 어느 행인지 추적하기 위해서다(S6-T07) |
| D4 | 표본 원고는 읽기만 하고 저장소에 복사하지 않는다. 표본마다 경로, 바이트 수, sha256을 기록한다 | 재현성. 저장소 밖 원고를 커밋하지 않는다 |
| D5 | 화당 출현 수는 `grep -cE '<패턴>' <원고>`의 값(일치 줄 수)으로 센다. 다른 셈 방식(`grep -o \| wc -l` 등)은 쓰지 않는다 | ADR-0019. 런타임 셈과 같은 의미여야 기준값이 맞는다 |
| D6 | 카탈로그 명세에서 원본 축과 모순되는 항목은 제외하거나 판정 기준을 고친다. 모순을 남긴 채 확정하지 않는다 | mission 원칙 2 |
| D7 | S0에서 헌장의 결정을 바꿔야 하면 ADR(0021부터)을 쓰고 같은 커밋에서 헌장을 고친다 | Q13 |
| D8 | 패턴은 tech_stack 6.2 부분집합만 쓰고, 개발 머신의 BSD grep과 JavaScript `RegExp`(`u` 플래그)가 표본 전체에서 같은 줄 수를 내는지 확인한다 | ADR-0019 |

## 5. 미결 사항 (사용자 결정 필요)

> 2026-12-11 사용자 결정: Q1 ~ Q13 모두 "추천" 열의 안을 채택한다. 기록: [histories.md](../histories.md) "S0 결정사항".
> 2026-12-11 S0-T05 원천 결정: Q-F1 ~ Q-F3 모두 추천안 채택([fixture-sources.md](../audit/fixture-sources.md) 5.1). 근대 소설 대조문 4편 승인. 사용자 문단은 받으면 같은 문서에 기록하고 원천 승인을 마친다(plan 6.3).

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | 브랜치 기준. 요청은 "`master` 기준"이지만, roadmap 작업 방식(C2)은 Phase 브랜치를 기준 브랜치에서 따도록 정했다. `master`에는 아카이브 이동(`d1c0158`)과 헌장(`7d1130a`)이 없어, `master`에서 따면 S0-T01의 대상 링크와 이 명세가 가리키는 헌장이 없다 | (a) `feature/add-ai-smell-detector` @ `7d1130a`에서 딴다(현재 상태) (b) `master`에서 다시 따고 두 커밋을 cherry-pick한다 | (a) |
| Q2 | README·README_KO·index.html의 헌장 링크(`specs/mission.md` 등) | (a) 아카이브 경로로만 바꾼다. 새 헌장 소개는 S5-T03에서 한다 (b) 지금 새 헌장(`specs/features/...`)을 가리키게 바꾼다 | (a) |
| Q3 | 링크가 아닌 경로 언급 9곳(3.2) | (a) 그대로 두고 `specs/README.md`에 옛 경로 -> 새 경로 대응을 적는다 (b) 함께 고친다(`port --dry-run` 결과와 설치본이 바뀐다) | (a) |
| Q4 | `docs-links.test.ts` 필수 대상 목록의 `specs/roadmap.md` | (a) `specs/README.md`, `specs/archive/2026-11-20-universal/roadmap.md`, `specs/features/add-ai-smell-detector/roadmap.md` 세 개로 바꾼다 (b) 항목만 지운다 | (a) |
| Q5 | 대응표 단위 | (a) `SKILL.md` 항목 70개를 기본 행으로 두고, 디렉토리 행 121개는 겹치면 "-> S-xx로 통합", 겹치지 않으면 자기 행 (b) 두 문서를 따로 표로 만든다 | (a) |
| Q6 | 표본 범위 | (a) 저장소 안 10화만 (b) 저장소 10화 + `~/novels/ns-sandbox/p4/*/episode/`(읽기만, sha256으로 중복 제거). 최대 약 40화 | (b) |
| Q7 | 표본의 모델 편향(거의 `claude-opus-5-5`) | (a) 그대로 쓰고 편향을 기록한다. 다른 모델 표본은 S6-T06 (b) 사용자가 다른 모델(GPT, Gemini 등)로 쓴 원고를 더 준다 | (a) |
| Q8 | polish 전후 비교 | (a) polish 전 원고가 없으므로 `07_rule-checker_report_*`의 인용으로 "polish가 이미 잡는 항목"만 표시한다 (b) 생략한다 | (a) |
| Q9 | `count` 기준값 단위 | (a) 화당 일치 줄 수(절대값). 표본의 화당 분량을 함께 기록한다 (b) 1만 자당 밀도. 런타임에 글자 수를 세는 능력이 필요하다 | (a) |
| Q10 | `CLEAN` 판정의 MINOR 화당 상한 | (a) 잠정 3건으로 두고 S0-T04에서 표본 수치로 확정, S4 스모크 뒤 조정 가능 (b) 0건(MINOR도 전부 교정) | (a) |
| Q11 | 냄새 주입 원고 작성 방식 | (a) 항목마다 짧은 합성 문단을 새로 쓴다. 양성 줄(검출돼야 함)과 근접 음성 줄(비슷하지만 검출되면 안 됨)을 함께 둔다 (b) 기준선 원고 발췌에 문장을 끼워 넣는다(원래 있던 냄새 때문에 기대 목록이 불확실해진다) | (a) |
| Q12 | 대조문 출처 | (a) 사용자가 쓴 문단(저장소 커밋 동의) + 저작권이 끝난 근대 소설 발췌(1962년까지 사망한 작가의 원문 표기본) (b) 근대 소설 발췌만 (c) 사용자 문단만 | (a). 근대 소설은 표기와 문체가 웹소설과 달라 대조 효과가 약하므로 사용자 문단을 주 대조문으로 쓴다 |
| Q13 | S0 결과로 헌장 결정이 바뀌는 경우(예: 패턴 문법, 판정 기준 단위) | (a) ADR-0021부터 쓰고 같은 커밋에서 헌장을 고친다 (b) S0 명세 문서에만 적고 헌장은 S5에서 정리한다 | (a) |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 표본이 한 모델에 치우침 | 다른 모델의 습관을 놓치거나 기준값이 맞지 않음 | 편향을 survey에 기록하고 카탈로그 명세에 "표본 모델" 칸을 둔다. S6-T06 |
| polish 후 원고만 있음 | polish가 이미 걷어 낸 냄새는 표본에서 적게 나온다. 기준값이 너무 낮게 잡힐 수 있다 | `07_rule-checker_report_*` 인용으로 보정 근거를 남긴다(Q8). `/ns-smell`은 polish 전에 돌므로, 기준값이 모자라면 S4 스모크에서 조정한다 |
| 로캘에 따른 패턴 결과 차이 | 호스트마다 셈이 달라짐 | `.{m,n}` 같은 문자 수 의존 패턴을 피하거나 `screen`으로 둔다. UTF-8과 `C` 로캘 결과를 함께 기록한다(plan 5.4) |
| GNU grep 미설치 | tech_stack 6.2의 "BSD·GNU 동일 결과"를 S0에서 확인 못 함 | 미확인으로 기록하고 S4 스모크(Pi·Oh My Pi 실행 환경)에서 확인한다 |
| 대조문 저작권 | 커밋 후 문제 | 출처마다 작가 사망 연도와 원문 판본, 근거 링크를 기록하고 사용자 승인 뒤 S2-T06에서만 커밋한다 |
| 카탈로그가 원본 축과 겹쳐 polish와 이중 교정 | 같은 문장을 두 번 고쳐 과교정 | 겹치는 항목은 판정 기준을 원본 축과 같은 방향으로 맞추고 대응 축을 적는다(D6) |
