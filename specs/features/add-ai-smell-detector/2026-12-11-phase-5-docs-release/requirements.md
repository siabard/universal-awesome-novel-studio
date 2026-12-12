# S5 Requirements — 문서와 릴리스 (Docs & Release)

> 대상 로드맵: [roadmap.md S5](../roadmap.md#s5-문서와-릴리스) (S5-T01 ~ S5-T05)
> 작업 브랜치: `feature/smell-phase-5-docs-release` (기준: `feature/add-ai-smell-detector` @ `4d0e4e9`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) 4장·9장 · [ADR-0018](../decisions/0018-smell-run-model.md), [ADR-0020](../decisions/0020-independent-from-polish-and-project-rules.md)
> 이전 릴리스 방법: [이전 기능 Phase 5](../../../archive/2026-11-20-universal/2026-11-26-phase-5-docs-release/plan.md) (v0.1.0, 커밋 `21d87cd`, 태그 `v0.1.0`)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료** (2026-12-12). S5-T01 ~ T05 완료, 사용자 승인 뒤 `master` 병합(`adab2ca`)과 주석 태그 `v0.2.0`. 결정 완료 (2026-12-11). Q5는 "Claude Code는 smell 지원 대상 아님"으로, Q1 ~ Q4·Q6 ~ Q12는 추천안으로 확정. 추가 결정: Oh My Pi 기본 수준 L0(D5, ADR-0022, S5-T05). 기록: [histories.md](../histories.md) "S5 결정사항".

## 1. 목적

S4까지 검증한 `/ns-smell`을 사용자 문서에 올리고 0.2.0으로 릴리스한다.

1. 사용 가이드 `docs/smell.md`를 쓴다(S5-T01).
2. 튜토리얼에 smell 단계를, 호스트 가이드에 smell 관련 알려진 제약을 넣는다(S5-T02).
3. README·README_KO·랜딩 페이지에 명령과 확장 소개, llm-smells 출처를 넣는다(S5-T03).
4. Oh My Pi 어댑터의 기본 능력 수준을 L2에서 L0로 바꾸고 L0로 smell 스모크를 다시 한다(S5-T05, ADR-0022).
5. CHANGELOG 0.2.0, 포크 버전 0.2.0, 기준 브랜치 → `master` 병합, 주석 태그 `v0.2.0`(S5-T04). 원격 push는 범위 밖이다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 산출물 |
|---|---|
| S5-T01 | `docs/smell.md` (언제 쓰는지, 인자와 `--report`·`--redo`, 산출물 읽는 법, 백업에서 되돌리기, "AI 냄새 예외·추가 규칙" 작성 예, 카탈로그 범주 요약, 원본 `TRANS` 축과의 관계, polish와의 관계) |
| S5-T02 | `docs/tutorial/mini-novel-5ep.md` smell 단계, `docs/hosts/{README,pi,oh-my-pi,claude-code}.md` smell 절·알려진 제약·명령 수 갱신 |
| S5-T03 | `README.md`·`README_KO.md`(명령 표, 확장 소개, 저장소 구조의 `specs/` 설명, 문서 목록, 출처), `index.html`(명령 목록, 기능 소개) |
| S5-T05 | `hosts/oh-my-pi/host.json` `defaultLevel: "L0"`, 렌더·호스트 테스트 기대값과 스냅샷, Oh My Pi L0 smell 스모크(S4 절차, 공통 시드), 품질 검토, 사본 `examples/mini-novel/_smoke/oh-my-pi-L0-smell/` |
| S5-T04 | `CHANGELOG.md` 0.2.0, `package.json`·`package-lock.json` 버전, `ns port`가 다시 쓰는 `core/PORTED_FROM.md` 포크 버전 행과 `port/upstream.lock.json`의 `fork.version`, 병합과 태그 |
| 공통 | 문서 검사 테스트(`docs-links`, `user-docs`, `smoke-docs`)가 새 문서와 확장 명령을 다루도록 대상 목록·기대 집합 갱신 |

### 2.2 범위 밖

- 영어 사용 가이드(`docs/`는 한국어. README만 영어·한국어 두 벌, 기존 방식)
- Pi 스모크 재실행. Pi 관찰·제약은 S4 기록을 인용한다(Oh My Pi는 S5-T05에서 L0로 다시 한다)
- Claude Code smell 지원(Q5 결정: 지원 대상 아님. 설치·렌더는 그대로 둔다), Antigravity·Generic 스모크(S6-T05)
- 원격 저장소 push, GitHub 릴리스 페이지

## 3. 컨텍스트 (현재 상태)

### 3.1 S4 결과 (문서에 옮길 것)

- Pi L0, Oh My Pi L2에서 smell → polish 5화 완주 PASS, 보존 위반 0([smell-smoke-results.md](../audit/smell-smoke-results.md), [smell-quality-review.md](../audit/smell-quality-review.md)).
- Claude Code: S3에서 로드·인자·자연어 트리거·실행 시작을 확인했고, S4 완주 스모크는 "원본이 Claude Code용"이라는 사용자 결정으로 뺐다.
- S4에서 생긴 사용자 기능: `--redo`(끝낸 화를 처음부터 다시, 이전 보고서는 `prev-{K}/`), 같은 명령 재실행은 이어 가기.
- 알려진 제약 4건(S4 결과 문서 6장): K-1 Pi L0 알림 미출력(P3-3과 같은 현상), K-2 Pi L0 역할 선언·재읽기 일부 누락(PL0-2와 같은 현상), K-3 polish가 문단 끝 경구(SM-B04)를 다시 만듦, K-4 Claude Code가 백업을 한꺼번에 미리 만듦.

### 3.2 현재 문서

| 문서 | smell 관련 현재 상태 |
|---|---|
| `README.md`, `README_KO.md` | 명령 표·권장 순서에 `/ns-smell` 없음. "Repository layout"의 `specs/` 설명과 "Documents" 표가 아카이브 헌장만 가리킴(S0에서 S5-T03으로 미룸, histories "S0 작업 진행") |
| `index.html` | 명령 표 12개, "전체 12개 명령" 문구 |
| `docs/hosts/*.md` | 명령 파일·자동완성 수 "12개"(설치본은 이제 Pi·Oh My Pi 명령 파일 13개·스킬 11개, Claude Code 스킬 11개 + 별칭 명령 파일 2개. 2026-12-11 `install`로 확인) |
| `docs/tutorial/mini-novel-5ep.md` | 집필(10장) 다음 바로 윤문(11장). 예시 산출물 `examples/mini-novel/tutorial-pi-L0/`에는 smell 산출물이 없음 |
| `CHANGELOG.md` | `[Unreleased]` 비어 있음 |
| `templates/AGENTS.block.md` | S1에서 명령 표 `/ns-smell` 행과 권장 순서를 넣음(설치본 안내) |

### 3.3 문서 검사 테스트

- `tools/test/user-docs.test.ts`: `USER_DOCS`의 `/ns-*` 이름은 노출 명령(S4에서 `EXTENSION_SKILLS` 포함)이어야 한다. `COMMAND_TABLE_DOCS`(README 두 벌의 "원본 명령 ↔ ns 명령" 표)는 모든 행에 원본 명령이 있어야 하고 행 집합이 `COMMANDS ∪ ALIASES`와 같아야 한다 — `/ns-smell`은 원본 명령이 없어 이 표에 넣으면 실패한다. `KNOWN_LIMITATIONS`는 제약 ID가 배정된 문서에 나오는지 본다.
- `tools/test/docs-links.test.ts`: 상대 링크 실존, `index.html` 포함.
- `tools/test/smoke-docs.test.ts`: 문서의 고정 문구가 렌더 조각과 같은지.

### 3.4 버전과 병합

- 포크 버전 단일 출처는 `package.json`. 올리면 `npm run port`가 `core/PORTED_FROM.md` "포크 버전" 행과 `port/upstream.lock.json` `fork.version`을 다시 쓰고, R3가 세 값을 대조한다(tech_stack 9장, S1 Q12 정정). core 본문(`agents/`, `skills/`)은 바뀌지 않는다. v0.1.0 릴리스 커밋 `21d87cd`도 같은 4개 파일(`package-lock.json` 포함)을 바꿨다.
- `master`는 기준 브랜치의 조상이다(fast-forward 가능, 2026-12-11 확인). 기준 브랜치는 `master`보다 42커밋 앞선다.

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다. 예외는 S5-T04에서 `npm run port`가 다시 쓰는 포크 버전 두 곳(`core/PORTED_FROM.md` 한 행, `port/upstream.lock.json` `fork.version`)과 S5-T05의 `hosts/oh-my-pi/host.json` `defaultLevel` 한 필드(D5)뿐이다 | mission 원칙 1, tech_stack 9장, ADR-0022 |
| D2 | 사용자 문서는 S3·S4 기록과 S5-T05(Oh My Pi L0) 기록만 인용한다. 실측하지 않은 동작을 보장하는 문장을 쓰지 않는다 | 범위 2.2 |
| D3 | 문서마다 문서 검사 테스트를 통과해야 한다. 새 문서·새 제약 ID는 테스트 대상 목록에 넣는다 | 이전 Phase 5 D4·D17 |
| D4 | `master` 병합과 태그는 S5 Exit 확인 뒤 사용자 승인을 받아 한다. push는 하지 않는다 | roadmap S5-T04 |
| D5 | Oh My Pi 기본 능력 수준을 L0로 바꾼다. `maxLevel`은 L2 그대로, 기존 설치본은 설치 기록의 수준을 유지한다. L0로 S4와 같은 smell 스모크(S1 ~ S6, `verify-project`, 품질 검토)를 다시 한다. S4의 L2 결과는 기록으로 남기고, 사용자 문서는 L0 결과를 기본으로 적고 L2는 "선택, S4 실측"으로 적는다 | 2026-12-11 사용자 결정, ADR-0022 |
| D6 | Claude Code는 smell 지원 대상이 아니다. 사용자 문서(README 두 벌, CHANGELOG, 호스트 표, 랜딩, `docs/smell.md`, Claude Code 가이드)는 "Claude Code에도 설치되지만 검증하지 않았고 지원 대상이 아니다"로 적는다. 설치·렌더·노출은 바꾸지 않는다. `SMK-2`(Claude Code 백업 일괄 생성)는 사용자 문서에 싣지 않고 S4 기록으로만 남긴다 | 2026-12-11 사용자 결정 (Q5) |

## 5. 미결 사항 (사용자 결정 필요)

> 각 질문의 "추천"은 착수 기준안이다. 답이 다르면 plan·validation을 고친 뒤 착수한다.

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | `docs/smell.md`의 카탈로그 소개 깊이 | (a) 범주 4개(A ~ D)별 항목 수·대표 예 2 ~ 3개 표와 정본 링크(설치본 `.novel-studio/skills/smell/references/smell-catalog.md`, 저장소 `extensions/…`). 30개 전체 목록은 싣지 않는다 (b) 30개 항목 전체 표(ID, 이름, 등급, 방식) | (a). 정본이 하나여야 문서와 카탈로그가 어긋나지 않는다 |
| Q2 | README 명령 표에 `/ns-smell` 넣는 방법 | (a) "원본 명령 ↔ ns 명령" 표는 그대로 두고 바로 아래 "확장 명령(원본에 없음)" 표를 따로 둔다. 테스트에 확장 표 검사(행 집합 == `EXTENSION_SKILLS`)를 더한다 (b) 기존 표에 원본 칸 "—"인 행을 넣고 테스트 규칙을 바꾼다 | (a). 원본 대응표의 의미(1:1 대응)를 유지한다 |
| Q3 | 튜토리얼 smell 단계 | (a) 집필과 윤문 사이에 새 장 "(선택) AI 냄새 제거 `/ns-smell EP001-EP005`"를 넣고 뒤 장 번호를 하나씩 민다(문서 안 링크·다른 문서의 앵커 링크도 고침). 기대 관찰은 S4 Pi L0 스모크 기록을 인용하고, 예시 산출물은 `examples/mini-novel/_smoke/pi-L0-smell/`을 가리킨다 (b) 장 번호를 바꾸지 않고 10장 끝에 절로 넣는다 (c) 튜토리얼은 고치지 않고 `docs/smell.md`만 링크 | (a). 권장 순서(create → smell → polish)가 튜토리얼 목차에 보인다 |
| Q4 | 호스트 가이드 범위 | (a) Pi·Oh My Pi 가이드에 "AI 냄새 제거" 절(실측 범위, 자동완성 13개, 알려진 제약), Claude Code 가이드에 스킬 수 11·자동완성 13과 "로드·트리거만 확인, 완주 스모크는 하지 않음" 문단과 K-4 (D6에 따라 "smell 지원 대상 아님" 문단으로 바꾸고 K-4는 싣지 않는다), `docs/hosts/README.md` 비교 표의 명령 수와 검증 범위 열 갱신 (b) 알려진 제약만 추가 | (a) |
| Q5 | Claude Code 지원 표기 (README·CHANGELOG·호스트 표) | (a) "설치·로드·자연어 트리거 확인(S3). 5화 완주 스모크는 하지 않음(원본이 Claude Code용)"으로 사실대로 적는다 (b) 다른 호스트와 같이 "지원"으로만 적는다 | (a). D2. **결정: Claude Code 지원은 뺀다(D6)** |
| Q6 | `index.html` | (a) 명령 표에 `/ns-smell` 행(원본 칸 "확장")과 "전체 13개" 문구, 기능 카드에 한 문단(윤문 전 AI 냄새 제거, llm-smells 출처) (b) 명령 표만 | (a) |
| Q7 | 알려진 제약 ID와 배치 | (a) K-1·K-2는 기존 행(P3-3, PL0-2)에 "smell에서도 같은 현상(S4)"을 덧붙인다. K-3은 `SMK-1`(polish가 경구 마무리를 다시 만듦)로 `docs/smell.md`와 Pi·Oh My Pi 가이드에, K-4는 `SMK-2`로 Claude Code 가이드에 넣는다. `KNOWN_LIMITATIONS` 테스트 표에 `SMK-1`, `SMK-2`를 더한다 (D6에 따라 `SMK-2`는 사용자 문서에 싣지 않는다. S5-T05에서 Oh My Pi L0에 P3-3·PL0-2 현상이 보이면 Oh My Pi 가이드에도 적는다) (b) K-1 ~ K-4를 새 ID로 모두 따로 적는다 | (a). 같은 원인을 두 ID로 나누지 않는다. `SM-`은 카탈로그 항목 ID라 피한다 |
| Q8 | README "Repository layout"·"Documents" 갱신 (S0 이월) | (a) `specs/` 설명을 "기능별 헌장 `features/`, 이전 헌장 `archive/`"로 바꾸고, 문서 표에 이 기능 헌장(mission, tech_stack, roadmap, decisions)과 `docs/smell.md`, `extensions/` 행을 더한다. 아카이브 헌장 행은 "v0.1.0 헌장"으로 남긴다 (b) 아카이브 행만 남기고 새 헌장은 링크하지 않는다 | (a) |
| Q9 | CHANGELOG 0.2.0 구성 | (a) 0.1.0과 같은 절: 원본 기준(변경 없음), 추가됨(`/ns-smell`, 확장 정본 `extensions/`, 카탈로그 30항목, 역할 2개, `WRITING_RULES.md` 절, `ns check` R10·R11, R7 출력 이름 규칙, `verify-project` V-X1 ~ V-X3, `--redo`), 변경됨(명령 수, 문서, Oh My Pi 기본 수준 L0), 검증 범위 표(S3·S4·S5-T05), 알려진 제약, 출처(llm-smells MIT). 날짜는 릴리스 커밋을 만드는 날 (b) 짧은 요약만 | (a) |
| Q10 | 버전 올리는 절차 | (a) `package.json`·`package-lock.json`을 `0.2.0`으로 바꾸고 `npm run port`로 두 포크 버전 행을 다시 쓴다. `npm run verify`(port dry-run 재현성 포함)와 R3 통과를 확인하고 `chore(S5-T04): release 0.2.0` 한 커밋으로 남긴다(v0.1.0 `21d87cd`와 같은 방식) (b) 손으로 네 파일을 고친다 | (a) |
| Q11 | 병합과 태그 순서 | (a) S5 Exit 확인 → 사용자 승인 → `feature/smell-phase-5-docs-release`를 기준 브랜치로 fast-forward → 기준 브랜치를 `master`로 fast-forward → `master`에 주석 태그 `v0.2.0`(메시지 형식은 `v0.1.0`과 같게: 요약, 원본 기준, 호스트). push 없음 (b) `master`로 merge 커밋(`--no-ff`) | (a). `master`가 조상이라 fast-forward로 이력이 그대로 남는다 |
| Q12 | 랜딩·README 영어 문구 범위 | (a) README.md와 `index.html` 영어 문구는 한국어와 같은 내용으로 함께 갱신한다. `docs/smell.md`는 한국어만 (b) 영어도 `docs/smell.md`를 만든다 | (a). 기존 문서 언어 정책(범위 2.2)과 같다 |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 장 번호를 밀면 다른 문서의 튜토리얼 앵커 링크가 깨짐 | 문서 검사 실패 | `docs-links.test.ts`가 앵커까지 검사한다(없는 앵커는 실패). 장 번호를 바꾼 커밋에서 이 테스트를 돌려 모두 고친다 |
| 명령 수 표기(12 → 13 등)가 여러 문서에 흩어져 있음 | 일부만 고쳐 어긋남 | 3.2의 위치를 `rg`로 모두 찾아 한 커밋에서 고치고, 호스트별 실제 설치 수를 `install` 결과로 확인 |
| 버전을 올린 뒤 port dry-run 재현성이 깨짐 | `npm run verify` 실패 | `npm run port` 직후 `port:dry`와 R1 ~ R3를 확인 |
| `master` 병합 뒤 결함 발견 | 릴리스 재작업 | 태그 전 `master`에서 `npm run verify`와 5개 호스트 `check --target`을 한 번 더 돌린다 |
