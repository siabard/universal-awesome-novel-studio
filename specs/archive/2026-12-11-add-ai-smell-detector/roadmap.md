# Roadmap — AI 냄새 제거 확장 단계별 구축 전략

> 1인 작업 기준이다. 일정과 마감 없이 **순서와 의존 관계**만 정의한다.
> 관련 문서: [mission.md](mission.md) · [tech_stack.md](tech_stack.md) · [decisions/](decisions/README.md)

## 작업 방식

- 기준 브랜치: `feature/add-ai-smell-detector` (`master`에서 분기).
- Phase 브랜치: Phase마다 기준 브랜치에서 `feature/smell-phase-N-<이름>`을 만들고, Phase 종료 조건을 확인한 뒤 기준 브랜치로 병합한다. S5가 끝나면 기준 브랜치를 `master`로 병합한다.
- Phase 명세: `specs/features/add-ai-smell-detector/YYYY-MM-DD-phase-N-<이름>/`에 `plan.md`, `requirements.md`, `validation.md`를 둔다.
- 감사 기록: `specs/features/add-ai-smell-detector/audit/`.
- ADR: `specs/features/add-ai-smell-detector/decisions/`. 번호는 이전 헌장에 이어 0016부터 매긴다.

## 표기 규칙

- 작업 ID: `S{phase}-T{번호}`.
- 각 작업 항목에는 **산출물**, **완료 조건(DoD)**, **의존**을 적는다.
- 완료한 항목은 `- [x]`로 바꾸고, 커밋 메시지에 작업 ID를 적는다 (예: `feat(S2-T03): smell-detector role`).
- 한 Phase의 작업이 모두 끝나면 Phase 종료 조건(Exit Criteria)을 확인한 뒤 다음 Phase로 넘어간다(MUST).

## 전체 흐름

```mermaid
flowchart LR
  S0[S0 감사·카탈로그 설계] --> S1[S1 확장 정본 기반]
  S0 --> S2[S2 smell 스킬 본문]
  S1 --> S2
  S2 --> S3[S3 호스트 노출]
  S3 --> S4[S4 검증]
  S4 --> S5[S5 문서·릴리스]
```

---

## S0. 감사와 카탈로그 설계

브랜치: `feature/smell-phase-0-audit`

목표: 아카이브 이동 뒤 깨진 상태를 바로잡고, llm-smells를 한국어 웹소설 기준으로 걸러 카탈로그의 항목·등급·기준값을 정한다.

- [x] **S0-T01** 아카이브 이동 뒤 문서 링크와 테스트 정리
  - 배경: `specs/` -> `specs/archive/2026-11-20-universal/` 이동(커밋 `d1c0158`)으로 상대 링크 72건이 깨졌고, `tools/test/docs-links.test.ts`가 `specs/roadmap.md`를 필수 대상으로 요구해 실패한다(2026-12-11 확인). 깨진 링크는 README·README_KO·CHANGELOG·index.html, `docs/`, `examples/mini-novel/`, 아카이브 안의 `../docs/` 같은 상위 경로 참조에 있다.
  - 산출물: 링크 갱신, 테스트의 필수 대상 목록 갱신, `specs/README.md`(헌장 위치 안내: 기능별 `features/`, 이전 헌장 `archive/`)
  - DoD: `npm test`가 통과한다. 아카이브 문서의 본문은 링크 경로 외에는 바꾸지 않는다.
  - 의존: 없음
- [x] **S0-T02** llm-smells 항목 대응표
  - 산출물: `audit/llm-smells-mapping.md`. llm-smells `SKILL.md` Checklist A ~ G와 `archived/LLM_SMELLS_DIRECTORY.md` 1 ~ 6장의 모든 항목에 대해 채택 / 변형 / 제외, 제외 사유, 한국어 대응 표현, 대응 원본 축(BANNED, TRANS 5A ~ 5C, SUMMARY, UNIFORM, MOBILE 등)을 적는다. 기준 커밋은 `a3c4da3`이다.
  - DoD: 항목 누락이 없다. A ~ D 중 제외한 항목과 E ~ G 전체에 사유가 있다. 원본 축과 판정이 모순될 수 있는 항목(짧은 문장 vs `MOBILE`, 감정 대사 vs `VOICE`)이 따로 표시되어 있다.
  - 의존: 없음
- [x] **S0-T03** 실제 AI 원고 표본 조사
  - 산출물: `audit/smell-corpus-survey.md`. `examples/mini-novel/_baseline/claude-code/`와 `_smoke/*/`의 에피소드 원고(모두 모델이 쓴 글)에서 S0-T02 후보 항목의 화당 출현 수를 세고, 모델·호스트별 차이와 한국어에서만 보이는 새 후보를 기록한다. 원본 polish 전후 원고가 모두 있으면 polish가 이미 걷어 내는 항목도 표시한다.
  - DoD: 후보 항목마다 화당 출현 수(최소·최대·중앙값)가 있다. 셀 때 쓴 명령은 tech_stack 6.2 문법을 따른 `grep -cE`다. 원고는 읽기만 한다.
  - 의존: S0-T02
- [x] **S0-T04** 카탈로그 명세 확정
  - 산출물: `audit/smell-catalog-spec.md`. 확정 항목 목록(ID, 범주, 등급, 방식 `count`/`screen`/`judge`, 패턴, 기준값, 대응 축), `CLEAN` 판정의 MINOR 화당 상한, 대사·서술 구분 규칙, `MOBILE`·`VOICE`·`SILENCE`와의 충돌 처리 규칙
  - DoD: 모든 `count` 항목의 기준값이 S0-T03 표본 수치로 설명된다. 원본 축과의 모순이 0건이다(mission 원칙 2).
  - 의존: S0-T03
- [x] **S0-T05** 픽스처 원천 결정 (사용자 대조문 문단은 S2-T06 착수 전까지 받는다. 2026-12-11 이월, histories "S0 마무리")
  - 산출물: 냄새 주입 원고의 작성 방식(mini-novel 원고 발췌에 항목별 문장 주입 또는 새로 작성), 대조문 출처(저작권 만료 근대 소설 발췌 또는 사용자 제공 문단)와 저작권 확인 기록
  - DoD: 대조문 출처마다 저작권 상태 근거가 있다. 사용자가 원천을 승인했다.
  - 의존: S0-T04

**Exit Criteria**: `npm run verify`가 통과한다. 대응표와 카탈로그 명세가 있고 원본 축과의 모순이 없다. 픽스처 원천이 정해졌다.

---

## S1. 확장 정본 기반 (Extension Foundation)

브랜치: `feature/smell-phase-1-extension-foundation`

목표: core와 별개인 확장 정본을 렌더링·설치·검사 파이프라인 전체에 태운다. 이 Phase에서는 최소한의 smell 골격(빈 본문에 가까운 `SKILL.md`, 역할 정의 2개)으로 경로를 검증하고, 본문은 S2에서 쓴다.

- [x] **S1-T01** `extensions/` 레이아웃과 레지스트리 (ADR-0016)
  - 산출물: `extensions/registry.ts`(`EXTENSION_SKILLS`, `EXTENSION_AGENTS`), `extensions/skills/smell/SKILL.md` 골격, `extensions/agents/smell-detector.md`·`smell-rewriter.md` 골격
  - DoD: 골격이 tech_stack 3장 규약(frontmatter, 금지 토큰, 링크)을 지킨다. `npm run port:dry`의 결과가 바뀌지 않는다.
  - 의존: S0 종료
- [x] **S1-T02** 정본 로더 확장
  - 산출물: 렌더러 입력(`Sources`)이 `core/`와 `extensions/`를 함께 읽는다. 이름이 겹치면 렌더링 오류
  - DoD: 확장 스킬·역할이 `.novel-studio/skills/`, `.novel-studio/agents/`에 렌더링된다. `{{NS_ROOT}}` 치환, `ns-invoke` 렌더링, 역할 정의 문단이 core와 같은 방식으로 적용된다(스냅샷 테스트).
  - 의존: S1-T01
- [x] **S1-T03** 노출 이름과 명령 파일
  - 산출물: `tools/lib/render/tree.ts`의 명령 목록과 `exposure.ts`의 기대 집합에 `EXTENSION_SKILLS` 추가. `templates/AGENTS.block.md` 명령 표 `/ns-smell` 행과 권장 순서
  - DoD: 5개 호스트의 노출 파일이 tech_stack 4장 표와 같다. 표와 레지스트리가 다르면 렌더링이 실패한다(위반 픽스처 테스트).
  - 의존: S1-T02
- [x] **S1-T04** 설치 수명주기
  - DoD: 새 설치, `0.1.0` 설치본의 `update`(확장 파일 추가, 사용자 수정 보호), `uninstall`(확장 파일 제거, 소설 산출물과 `_workspace/smell/` 보존), 멱등성을 테스트로 확인한다.
  - 의존: S1-T03
- [x] **S1-T05** `ns check` 확장
  - 산출물: R4 ~ R8 대상 확장, R10 `extensions-registry`. R11 `smell-catalog`은 카탈로그 파일이 생기는 S2-T01에서 켠다
  - DoD: 위반 픽스처(레지스트리 누락, core 이름 충돌, 금지 토큰, 깨진 링크, 잘못된 `ns-invoke`)마다 해당 검사가 실패한다.
  - 의존: S1-T02
- [x] **S1-T06** 출처와 라이선스 (ADR-0017)
  - 산출물: `extensions/PROVENANCE.md`(저장소, 커밋, 라이선스, 대응표 요약과 `audit/llm-smells-mapping.md` 링크), `NOTICE`의 llm-smells MIT 저작권·허가 문구
  - DoD: `NOTICE`에 MIT 저작권 표기(Copyright (c) 2026 shitijkarsolia)와 허가 문구가 있다.
  - 의존: S0-T02

**Exit Criteria**: `npm run verify`가 통과한다. 5개 호스트 `ns build`에 `ns-smell`이 들어가고 `ns check --target`이 통과한다. `core/`와 `port/` 변경이 0건이다.

---

## S2. smell 스킬 본문

브랜치: `feature/smell-phase-2-smell-skill`

목표: 카탈로그, 역할 정의, 오케스트레이터 본문을 쓴다.

- [x] **S2-T01** 카탈로그 `smell-catalog.md` (ADR-0019)
  - 산출물: S0-T04 명세대로 쓴 카탈로그, R11 `smell-catalog` 검사 활성화
  - DoD: tech_stack 6.1 형식과 6.2 문법을 지킨다. 모든 항목의 출처 ID가 `PROVENANCE.md` 대응표에 있다.
  - 의존: S0-T04, S1-T05
- [x] **S2-T02** 교정 지침 `rewrite-guide.md`
  - 산출물: 다시 쓰기 원칙(바꿔치기 금지, 자르기 우선, 사람 흉내 금지, 보존 대상), 범주별 교정 전후 예시, `MOBILE` 상한 안에서 고치는 방법
  - DoD: 카탈로그의 모든 범주에 전후 예시가 하나 이상 있다. 예시 자체가 카탈로그 항목에 걸리지 않는다(교정 후 문장에 `count` 패턴 검출 0건, 테스트).
  - 의존: S2-T01
- [x] **S2-T03** 역할 정의 `smell-detector.md`, `smell-rewriter.md`
  - DoD: detector는 카탈로그, 예외 규칙, 가드레일을 읽고 tech_stack 5.4 형식의 보고서를 쓴다. 셀 수 있는 패턴은 search.count 능력으로 센다(스크립트 작성 금지). rewriter는 보고서의 검출 위치만 고치고 변경 보고서와 응답 파일을 쓴다. 두 역할 모두 원고 밖의 설정 문서를 고치지 않는다.
  - 의존: S2-T01, S2-T02
- [x] **S2-T04** 오케스트레이터 `SKILL.md` (ADR-0018)
  - 산출물: description(트리거 문구: AI냄새제거, AI 냄새, 탈AI, 디슬롭, de-slop, smell), 인자 해석(5.1), 초기화, `smell-detect-ep{NNN}`·`smell-rewrite-ep{NNN}` 호출 블록, 교정 최대 2회 루프, 백업 규칙, `smell_plan.md` 갱신, 중단 후 재개, 완료 시 `/ns-polish` 안내, `--report`
  - DoD: `ns-invoke` 스키마 검사(R7)를 통과한다. L0 / L1 / L2 렌더링 결과의 출력 경로가 같다(스냅샷).
  - 의존: S2-T03
- [x] **S2-T05** `WRITING_RULES.md` 템플릿 절 (ADR-0020)
  - 산출물: tech_stack 7장의 "AI 냄새 예외·추가 규칙" 절. 절이 없는 기존 설치본을 위한 안내 문구(SKILL.md)
  - DoD: 템플릿 테스트가 절 제목을 확인한다. 기존 설치본의 `WRITING_RULES.md`(seed)는 `update`가 건드리지 않는다.
  - 의존: S2-T04
- [x] **S2-T06** 패턴 픽스처 테스트
  - 산출물: `tools/test/fixtures/smell/`(냄새 주입 원고, 기대 검출 목록, 대조문), 테스트 파일
  - DoD: `count`·`screen` 패턴의 일치 줄이 기대 목록과 같다. 대조문에서 `count` 항목 검출이 0건이다. 줄 수 기준(`grep -c`와 같은 의미)으로 센다.
  - 의존: S2-T01, S0-T05, 사용자 대조문 문단(S0-T05에서 이월)

**Exit Criteria**: `npm run verify`가 통과한다. 카탈로그 검사와 패턴 픽스처 테스트가 통과한다.

---

## S3. 호스트 노출과 트리거

브랜치: `feature/smell-phase-3-host-exposure`

목표: 렌더링된 smell 스킬이 각 호스트에서 명령과 자연어 트리거로 불리는지 확인한다.

- [x] **S3-T01** 렌더 결과 검토
  - 산출물: `dist/<host>`의 smell 관련 파일 검토 기록(`audit/smell-render-review.md`). 호스트별 인자 토큰(`argsToken`, `skillArgsToken`)이 `/ns-smell EP001-EP005 --report`를 전달하는지 확인
  - DoD: 5개 호스트 × 지원 수준에서 플레이스홀더가 남지 않고, 인자 전달 방식이 기존 명령과 같다.
  - 의존: S2 종료
- [x] **S3-T02** 호스트 로드와 트리거 확인
  - 산출물: Claude Code, Pi, Oh My Pi에서 `/ns-smell`의 로드·자동완성, 자연어 요청("이 화 AI 냄새 빼 줘", "AI냄새제거") 시 스킬 선택 여부 기록
  - DoD: 세 호스트 모두 명령으로 실행된다. 자연어 트리거가 동작하지 않는 호스트는 알려진 제약으로 기록한다.
  - 의존: S3-T01

**Exit Criteria**: 세 호스트에서 `/ns-smell`이 로드되어 실행을 시작한다. `ns check --target`이 5개 호스트 설치본에서 통과한다.

---

## S4. 검증

브랜치: `feature/smell-phase-4-validation`

목표: 실제 호스트에서 smell -> polish를 완주하고 결함을 고친다.

- [x] **S4-T01** `verify-project`의 smell 산출물 검사
  - DoD: tech_stack 8.2의 구조 검사를 구현한다. `_workspace/smell/`이 없으면 검사를 건너뛴다(N/A). 위반 픽스처(보고서 누락, 첫 줄 형식 오류, 백업 누락)로 실패를 확인한다.
  - 의존: S2-T04
- [x] **S4-T02** 스모크 체크리스트
  - 산출물: `docs/smoke/{claude-code,pi,oh-my-pi}.md`의 smell 절. 대상은 mini-novel 5화 원고, 순서는 `/ns-smell EP001-EP005 --report` -> `/ns-smell EP001-EP005` -> `/ns-polish`
  - DoD: 단계별 기대 관찰(보고서 첫 줄, 진단 보고서 파일명 `diagnosis-{A}.md`, 백업 파일명, `smell_plan.md` 상태, 재실행 시 이어 가기)이 있다. S3 이월 항목(Claude Code TUI `/ns-sm` 자동완성, Pi L0 `[알림]` 문장 출력)이 해당 호스트 절에 있다.
  - 의존: S4-T01
- [x] **S4-T03** 스모크: Claude Code (L2) — **뺌** (2026-12-11 사용자 결정: 원본 하네스가 Claude Code용이므로 smell 스모크가 필요 없다. 중단 전까지의 관찰은 `audit/smell-smoke-results.md`에 남김)
  - DoD: 체크리스트를 완주하고 `verify-project`를 통과한다. 결과를 `audit/smell-smoke-results.md`에, 산출물 사본을 `examples/mini-novel/_smoke/claude-code-L2-smell/`에 남긴다. TUI에서 `/ns-sm` 입력 시 `ns-smell`이 자동완성 목록에 보이는지 사용자가 확인한다(S3 이월, 폴더 신뢰 승인 필요).
  - 의존: S4-T02
- [x] **S4-T04** 스모크: Pi (L0)
  - DoD: 체크리스트를 완주하고 `verify-project`를 통과한다. 결과를 `audit/smell-smoke-results.md`에, 산출물 사본을 `examples/mini-novel/_smoke/<host>-<level>-smell/`에 남긴다. L0에서 역할 전환 선언과 블랙보드만으로 detector -> rewriter -> detector가 이어지는지 본다. 스킬 헤더의 L0 `[알림]` 문장을 출력하는지 기록한다(S3 이월, S3에서는 출력하지 않음).
  - 의존: S4-T02
- [x] **S4-T05** 스모크: Oh My Pi (L2)
  - DoD: 체크리스트를 완주하고 `verify-project`를 통과한다. 결과를 `audit/smell-smoke-results.md`에, 산출물 사본을 `examples/mini-novel/_smoke/<host>-<level>-smell/`에 남긴다.
  - 의존: S4-T02
- [x] **S4-T06** 교정 품질 검토
  - 산출물: 세 호스트 변경 보고서에서 보존 위반(사건·수치·호칭·보이스 변경), 바꿔치기형 교정, `MOBILE` 상한 위반, 사람 흉내(일부러 넣은 비문)를 센 기록
  - DoD: 보존 위반이 0건이다. 나머지는 건수와 원인을 기록하고 S4-T07로 넘긴다.
  - 의존: S4-T04, S4-T05
- [x] **S4-T07** 결함 수정 루프
  - DoD: 스모크와 품질 검토의 결함을 고치거나 알려진 제약으로 문서화한다. 카탈로그를 고쳤으면 패턴 픽스처 테스트를 다시 통과한다. 고친 호스트는 재검증한다.
  - 의존: S4-T06

**Exit Criteria**: `npm run verify`가 통과한다. Pi L0, Oh My Pi 스모크가 PASS다(Claude Code는 S4-T03 참고). 보존 위반이 0건이다.

---

## S5. 문서와 릴리스

브랜치: `feature/smell-phase-5-docs-release`

- [x] **S5-T01** 사용 가이드 `docs/smell.md`
  - 내용: 언제 쓰는지(create 뒤, polish 전), 인자, 산출물 읽는 법, 백업에서 되돌리는 법, "AI 냄새 예외·추가 규칙" 작성 예, 카탈로그 범주 요약, 원본 `TRANS` 축과의 관계
  - 의존: S4 종료
- [x] **S5-T02** 튜토리얼과 호스트 가이드
  - 산출물: `docs/tutorial/mini-novel-5ep.md`의 create와 polish 사이에 smell 단계, `docs/hosts/*.md`의 알려진 제약
  - DoD: 문서 검사 테스트(링크, `/ns-*` 이름, 명령 대응표)가 통과한다.
  - 의존: S5-T01
- [x] **S5-T03** README와 랜딩 페이지
  - 산출물: `README.md`(영어)·`README_KO.md`(한국어)의 명령 표·확장 소개·출처, `index.html` 명령 목록
  - 의존: S5-T01
- [x] **S5-T05** Oh My Pi 기본 능력 수준 L0 (ADR-0022, 2026-12-11 사용자 결정)
  - 산출물: `hosts/oh-my-pi/host.json` `defaultLevel: "L0"`, 렌더·호스트 테스트와 스냅샷, Oh My Pi L0 smell 스모크(`audit/smell-smoke-results.md`, `examples/mini-novel/_smoke/oh-my-pi-L0-smell/`)
  - DoD: 기본 설치가 L0로 렌더링된다. 기존 L2 설치본의 `update`는 설치 기록의 수준(L2)을 유지한다. Oh My Pi L0 smell 스모크가 PASS이고 보존 위반 0건이다.
  - 결과(2026-12-12): PASS. 시드는 S4 시드가 없어 `examples/mini-novel/tutorial-pi-L0/`로 새로 만들었다(`audit/smell-smoke-results.md` 7장)
  - 의존: S4 종료
- [x] **S5-T04** 릴리스 0.2.0
  - 산출물: `CHANGELOG.md` 0.2.0, `package.json` 버전, 기준 브랜치 -> `master` 병합, 주석 태그 `v0.2.0` (원격 push는 범위 밖)
  - DoD: `npm run verify`가 통과하고 Pi L0·Oh My Pi L0 스모크가 PASS다. 모든 문서 링크가 유효하다.
  - 결과(2026-12-12): 릴리스 커밋 `64139d5`(CHANGELOG, 버전 0.2.0). 사용자 승인 뒤 `master` fast-forward `adab2ca`, 주석 태그 `v0.2.0`. push 없음
  - 의존: S5-T02, S5-T03, S5-T05

**Exit Criteria**: `master`에 병합하고 `v0.2.0` 태그를 만들었다. — 충족 (2026-12-12, `master` `adab2ca`, 태그 `v0.2.0`)

---

## S6. 후속 단계 (Out of Scope, Backlog)

이번 범위 밖이다. 순서는 정하지 않는다.

- [ ] **S6-T01** 영어 카탈로그와 영어 원고 지원 (이전 로드맵 P6-T01 영어화와 함께)
- [ ] **S6-T02** 설계 문서·기획안 검사 (llm-smells Checklist E)
- [ ] **S6-T03** polish 연동 검토: rule-checker가 smell 보고서를 참고하는 방식. 원본 수정이 필요하면 원본(upstream) 기여로 처리
- [ ] **S6-T04** 결정적 스캐너 CLI(`ns smell-scan`)와 문장 길이 분산·어미 반복 같은 수치 지표
- [ ] **S6-T05** Antigravity, Generic 스모크
- [ ] **S6-T06** 모델별 습관 항목(llm-smells 9장의 Claude·GPT·Codex별 목록)을 한국어 원고 표본으로 다시 조사
- [ ] **S6-T07** llm-smells 갱신 추종: 새 커밋의 변경 항목을 대응표에 반영하는 절차 문서화
