# 헌법만들기

이 작업은 `https://github.com/shitijkarsolia/llm-smells` 을 분석하여 윤문 전 AI 냄새를 빼는 것을 현재 구성한 범용 소설 작법용 에이전트에 추가하는 것을 목표로한다.

기존에 진행한 작업은 `specs/archive` 에 보관되어있다.

기존 하네스에 윤문작업용 작업을 보조하며, 독립적인 명령어로 이용이 가능하도록 구성한다.

기존의 슬래시커맨드에 추가로 `ns-smell` 이라는 커맨드나 AI냄새제거 같은 문구로 인해 트리거될 수 있도록 구성하고자한다.

`master` 브랜치를 기반으로 `feature/add-ai-smell-detector` 라는 브랜치를 구성하고, 이 브랜치를 기준으로 작업을 하도록 하라.

해당 프로젝트를 읽고  `specs/features/add-ai-smell-detector` 디렉토리에 헌장을 구성하라.

- `mission.md` : 프로젝트의 목적과 목표를 정의한다.
- `tech_stack.md` : 어떤 기술을 사용할 것인지 정의한다.
- `roadmap.md` : 단계별로 구축전략과 task 를 정의한다.

문서를 즉시 만들지말고, 일단 나와 톤, 테크스택에 대한 의사결정, 로드맵의 상세 사항에 대해 인터뷰하도록 하라.

## 헌법 관련 인터뷰

브랜치 `feature/add-ai-smell-detector`를 `master`에서 만들었다. 커밋하지 않은 `specs/` -> `specs/archive/2026-11-20-universal/` 이동분은 이 브랜치의 첫 커밋으로 묶었다.

### A. 톤과 미션

- A1. 기존 헌장과 같게: 한국어 + 기술 용어 영어 병기, RFC 2119 규범형, 근거는 ADR로 분리해 링크한다.
- A2. `histories.md`를 `specs/features/add-ai-smell-detector/`로 옮기고 `add-ai-smell-remover/`는 지운다.
- A3. 진단 + 교정: 원고를 직접 고치되 백업과 diff 보고를 남긴다. `--report`를 주면 진단만 한다.
- A4. 독립 명령으로만 둔다. 원본 polish는 고치지 않고 `AGENTS.md` 안내에 "create -> smell -> polish" 순서만 추가한다.
- A5. 한국어 웹소설 전용. 영어 체크리스트는 출처 기록용으로만 남긴다.
- A6. llm-smells의 A(어휘·상투구), B(문장·구조), C(톤·목소리), D(구두점·타이포) 범주만 가져온다. E(문서 형식), F·G(코드, UI, 이미지)는 뺀다.

### B. 기술 스택

- B1. 새 수작성 정본 `extensions/`. port 대상이 아니고 별도 레지스트리를 둔다.
- B2. 서브모듈 없이 한국어 카탈로그를 직접 쓴다. 참고한 원본 커밋과 항목 대응표를 출처 파일로 남기고 NOTICE에 MIT를 표기한다.
- B3. 카탈로그(패턴 + 판정 기준)가 정본. 셀 수 있는 패턴은 search.count(단일 `grep -c`)로 세고 나머지는 LLM이 판정한다. 런타임 코드 없음.
- B4. 새 역할 2개: smell-detector -> smell-rewriter (순차 ns-invoke). 교정 뒤 detector로 재검증, 최대 2회.
- B5. `/ns-smell` + description 트리거("AI냄새제거", "AI 냄새", "탈AI", "디슬롭", "de-slop", "smell"). 별칭은 두지 않는다.
- B6. `WRITING_RULES.md` 템플릿에 "AI 냄새 예외·추가 규칙" 절을 넣고 `novel-config.md` 가드레일도 읽는다.
- B7. 보고서 `_workspace/smell/`, 백업 `_workspace/smell/backup/`, 원고는 제자리 교정, 진행 기록 `_workspace/smell/smell_plan.md`.

### C. 로드맵

- C1. S0 ~ S5 초안대로.
- C2. Phase마다 이 브랜치에서 `feature/smell-phase-N-<이름>`을 따고 이 브랜치로 병합한다. 마지막에 이 브랜치를 `master`로 병합한다.
- C3. 작업 ID `S{phase}-T{번호}`. Phase 명세는 `specs/features/add-ai-smell-detector/YYYY-MM-DD-phase-N-<이름>/`. ADR은 같은 기능 디렉토리의 `decisions/`에 0016부터 이어 매긴다.
- C4. 단위 테스트 + 픽스처 + 스모크(Claude Code, Pi L0, Oh My Pi).
- C5. 0.2.0 (minor): CHANGELOG, README 명령 표, 튜토리얼 smell 단계, 주석 태그 `v0.2.0`.
- C6. 아카이브 이동분은 헌장 작성 전에 첫 커밋으로 묶는다.

# S0 작업 진행

@specs/features/add-ai-smell-detector/roadmap.md 에서 진행해야할 다음 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/features/add-ai-smell-detector/mission.md 와 @pecs/features/add-ai-smell-detector/tech_stack.md, @specs/features/add-ai-smell-detector/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.


## S0 결정사항

S0 명세: `specs/features/add-ai-smell-detector/2026-12-11-phase-0-audit/` (`requirements.md`, `plan.md`, `validation.md`). 브랜치 `feature/smell-phase-0-audit`는 `feature/add-ai-smell-detector` @ `7d1130a`에서 땄다.

- Q1: 추천안을 따른다. 브랜치는 `master`가 아니라 기준 브랜치 `feature/add-ai-smell-detector`에서 딴 현재 상태를 유지한다.
- Q2: 추천안을 따른다. README·README_KO·index.html의 헌장 링크는 아카이브 경로로만 바꾸고, 새 헌장 소개는 S5-T03에서 한다.
- Q3: 추천안을 따른다. 링크가 아닌 경로 언급 9곳(`port/`, `protocol/`, `hosts/`)은 그대로 두고 `specs/README.md`에 옛 경로 -> 새 경로 대응을 적는다.
- Q4: 추천안을 따른다. `docs-links.test.ts` 필수 대상은 `specs/README.md`, `specs/archive/2026-11-20-universal/roadmap.md`, `specs/features/add-ai-smell-detector/roadmap.md`로 바꾼다.
- Q5: 추천안을 따른다. 대응표는 `SKILL.md` 항목을 기본 행으로 두고, 디렉토리 행은 겹치면 통합, 겹치지 않으면 자기 행으로 둔다.
- Q6: 추천안을 따른다. 표본은 저장소 10화 + `~/novels/ns-sandbox/p4/*/episode/`(읽기만, sha256으로 중복 제거).
- Q7: 추천안을 따른다. 모델 편향은 기록만 하고 다른 모델 표본은 S6-T06에서 다룬다.
- Q8: 추천안을 따른다. polish 전 원고가 없으므로 `07_rule-checker_report_*` 인용으로 polish가 이미 잡는 항목을 표시한다.
- Q9: 추천안을 따른다. `count` 기준값은 화당 일치 줄 수(절대값)이고 화당 분량을 함께 기록한다.
- Q10: 추천안을 따른다. `CLEAN` 판정의 MINOR 화당 상한은 잠정 3건, S0-T04에서 표본으로 확정하고 S4 뒤 조정할 수 있다.
- Q11: 추천안을 따른다. 냄새 주입 원고는 항목별 합성 문단(양성 줄 + 근접 음성 줄)으로 새로 쓴다.
- Q12: 추천안을 따른다. 대조문은 사용자 문단을 주로 쓰고, 1962년까지 사망한 작가의 근대 소설 원문 표기본 발췌로 보조한다.
- Q13: 추천안을 따른다. S0 결과로 헌장 결정이 바뀌면 ADR-0021부터 쓰고 같은 커밋에서 헌장을 고친다.

## S0 착수

- 지시(2026-12-11): S0 작업을 진행하라. `plan.md` 순서대로 진행하고 중간 리뷰 시점(plan 그룹 4)에 보고하라.
- 지시(2026-12-11): 앞으로 작업에 관련한 지시사항이나 결정사항은 이 파일(`histories.md`)에 기록한다.
- 결정(2026-12-11, S0-T01): README·docs·examples의 링크 표시 문자열이 옛 경로 그대로인 곳(`[specs/audit/...]`, `[specs/mission.md]`)은 링크 대상과 함께 아카이브 경로로 바꿨다. README의 디렉토리 구조 설명(`specs/  charter ...`)은 링크가 아니므로 S5-T03에서 고친다.
- 결정(2026-12-11, S0-T01): `tools/test/render/fragments.test.ts`도 옛 ADR-0014 경로를 읽어 실패했다. 아카이브 경로로 바꾸고 S0 명세 D1·V6.2의 코드 변경 범위에 넣었다.
- 결정(2026-12-11, S0-T02·T03): 대응표 6장(S0 신규 후보)이 조사 문서의 수치를 링크하므로 두 작업을 한 커밋으로 묶었다.
- 결정(2026-12-11, S0-T03): 디렉토리 2.2절(코드 어휘) 행은 산문 항목이 아니라 `S-F03`(제외)으로 통합했다. 표본은 고유 원고 27화(파일 45개, sha256 중복 제거)다. 첫 패턴 중 장면 구분선(`---`, `***`)과 "반듯했다"를 잡은 패턴은 고쳐서 다시 셌다.

## S0 중간 리뷰 결정사항

- 결정(2026-12-11): 중간 보고의 리뷰 항목 1 ~ 3을 모두 추천안대로 진행한다.
  1. 대응표의 제외 판단(영어 은어·관용구 16개, 아첨·비서 말투 계열 제외)을 그대로 둔다.
  2. 근거가 약한 신규 후보 3개(N02 연속 문장부호 0건, N06 분위기 상투구 0건, N05 추측 종결 1건)는 S0-T04 카탈로그 명세에서 뺀다.
  3. 체언 종결 파편 연쇄(N08)와 말줄임표(N01)는 대사가 아닌 서술 줄에만 적용한다.
- 지시(2026-12-11): 결정사항은 `histories.md`에 기록하고 S0-T04를 진행한다.

## S0-T04 결정사항

- 결정(2026-12-11): 카탈로그 명세 `audit/smell-catalog-spec.md`를 확정했다. 항목 30개(A 10, B 8, C 6, D 6), 방식 count 9 / screen 12 / judge 9, 등급 MAJOR 6 / MINOR 24.
- 결정(2026-12-11): `CLEAN` 판정의 MINOR 화당 상한을 3으로 확정했다(Q10). 같은 MINOR 항목이 한 화에 3건 이상이면 MAJOR 1건으로 승격한다.
- 결정(2026-12-11, ADR-0021): 패턴 문법에서 대괄호 안 비ASCII 문자와 `.`에 붙인 `{m,n}`을 금지했다(`LC_ALL=C`에서 결과가 달라짐). 서술 줄 셈은 대사 패턴(`^(["']|“|‘).*(...)`) 일치 수를 빼는 방식으로 바꿨다. tech_stack 5.4·6.1·6.2·6.3을 함께 고쳤다.
- 결정(2026-12-11): 체언 종결 파편 연쇄(SM-B05)는 로캘 문제로 패턴을 버리고 judge로, 서술 줄표(SM-D01)는 인용·효과음 오탐 때문에 screen으로 바꿨다.

## S0-T05 진행

- 지시(2026-12-11): 근대 소설 후보부터 정리한다. 사용자 문단은 나중에 제공한다.
- 결정(2026-12-11): 저작권 판단 기준은 "1962년 12월 31일까지 사망한 저작자의 저작물은 보호기간 만료"로 한다(한국저작권보호원 C STORY 46호, 2011 개정 저작권법 부칙 제2조). 염상섭(1963년 사망)은 후보에서 뺐다.
- 결정(2026-12-11): 후보 10편을 위키문헌 판 ID로 고정하고 카탈로그를 시험 적용했다(`audit/fixture-sources.md`). 사람 문장에서 SM-A02(분위기 부사), SM-D06(서술 말줄임표)이 `count` 기준을 넘었고, 일부 전사본은 따옴표가 섞여 SM-D02에 걸렸다. 명세 수정 여부는 Q-F2로 사용자에게 묻는다.
- 미결(2026-12-11): Q-F1 판본(위키문헌 현대 표기 전사본 vs 원문 표기본), Q-F2 count 항목 오탐 처리, Q-F3 대조문 세트. 사용자 문단 대기.

## S0-T05 결정사항

- 결정(2026-12-11): Q-F1 ~ Q-F3 모두 추천안대로 한다.
  - Q-F1: 대조문 판본은 위키문헌 현대 표기 전사본을 판 ID로 고정해 쓴다.
  - Q-F2: SM-A02(분위기 부사), SM-D06(서술 말줄임표)을 `count`에서 `screen`으로 바꾼다. 카탈로그 명세 1·3·4·7장과 ADR-0021 결과 절(갱신 메모)을 고쳤다. 방식은 count 7 / screen 14 / judge 9가 되었다.
  - Q-F3: 대조문 세트는 「운수 좋은 날」, 「메밀꽃 필 무렵」, 「백치 아다다」(주) + 「동백꽃」(보조, 1인칭 구어체) + 사용자 문단. 네 작품은 Q-F2 반영 뒤 `count` 검출 0건이다.
- 미결(2026-12-11): 사용자 문단(1,500 ~ 3,000자, Apache-2.0 배포 동의)을 받으면 S0-T05 원천 승인을 마친다.

## S0 마무리

- 지시(2026-12-11): 사용자 문단은 나중에 제공한다. 우선 plan 그룹 7 마무리를 진행한다.
- 결정(2026-12-11): 사용자 대조문 문단은 S2-T06(패턴 픽스처 작성) 착수 전까지 받는다. roadmap의 S0-T05를 완료로 표시하고 S2-T06 의존에 "사용자 대조문 문단"을 더했다. validation V5.2·V5.3·V7.3은 부분 PASS로 기록했다.
- 결정(2026-12-11): validation V0.3(에이전트가 histories.md를 바꾸지 않음)은 사용자 지시로 기록을 덧붙였으므로 N/A로 처리했다.
- 결과(2026-12-11): `npm run verify` 통과(test 443/443, port --dry-run 재현성, check R1 ~ R9 PASS). 금지 영역(`core`, `port`, `protocol`, `hosts`, `templates`, `extensions`, `upstream`) 변경 0건. 머지 판정은 "머지 가능, 사용자 승인 대기"다. 병합(plan 7.6)은 사용자 승인 뒤 fast-forward로 한다.
- 지시(2026-12-11): 병합을 승인한다. `feature/add-ai-smell-detector`로 병합한다.
- 결정(2026-12-11): `feature/smell-phase-0-audit`를 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 7.6). 병합 전 마지막 커밋에 승인과 병합 기록을 넣었다. 다음 단계는 S1(`feature/smell-phase-1-extension-foundation`)이다.

# S1 작업 진행

- 지시(2026-12-11): roadmap에서 다음 단계를 확인하고 브랜치를 만든다.
- 결정(2026-12-11): 다음 단계는 S1(확장 정본 기반, S1-T01 ~ S1-T06)이다. S0 종료 조건을 만족했으므로(S0 validation V7) 기준 브랜치 `feature/add-ai-smell-detector` @ `4f57dd6`에서 `feature/smell-phase-1-extension-foundation`을 만들었다.
- 지시(2026-12-11): 기능 명세에 대해 궁금한 부분은 묻고, S1 `plan.md`, `requirements.md`, `validation.md`를 작성한다. 작업은 진행하지 않는다.
- 결정(2026-12-11): S1 명세를 `2026-12-11-phase-1-extension-foundation/`에 작성했다. 미결 사항 Q1 ~ Q12는 requirements.md 5장에 있다(리뷰 대기).

## S1 결정사항

- 결정(2026-12-11): S1 미결 사항 Q1 ~ Q12를 모두 추천안대로 한다.
  - Q1: 렌더러 `Sources`에 `extensionsDir`를 더하고 core와 확장 목록을 합쳐 같은 코드로 렌더링한다.
  - Q2: `extensions/registry.ts`에는 이름 목록(`EXTENSION_SKILLS`, `EXTENSION_AGENTS`)만 둔다. 명령 표 문구의 정본은 `AGENTS.block.md`다.
  - Q3: S1 골격은 frontmatter, 실제 호출 블록 2개, "S2 전 골격, 실행하지 않는다" 표시를 갖는다.
  - Q4: `install.json` 스키마는 바꾸지 않는다(`schema: 1`, 확장 파일도 `managed`).
  - Q5: 접두사 없는 확장 명령(`/smell`) 검사는 `port/`를 고치지 않고 `tools/lib/check/`에 같은 경계 규칙으로 만들어 R10과 I6에서 쓴다.
  - Q6: 설치 기록에 확장이 없으면 I3의 확장 누락은 경고로 처리한다.
  - Q7: 0.1.0 설치본 업데이트는 확장 없는 `Sources`로 단위 테스트하고, 실제 `v0.1.0` 태그로 한 번 수동 확인한다.
  - Q8: R4 ~ R8은 대상만 넓히고 새 검사는 R10 `extensions-registry` 하나다.
  - Q9: `AGENTS.block.md` 명령 표에 `/ns-smell` 행, 권장 순서에 create -> smell(선택) -> polish.
  - Q10: `NOTICE`에 llm-smells 절과 MIT 허가 문구 전문을 더한다.
  - Q11: S1 동안 포크 버전은 `0.1.0` 그대로 둔다. `0.2.0`은 S5-T04.
  - Q12: tech_stack 9장의 "`core/PORTED_FROM.md`는 바뀌지 않는다"를 사실대로 정정했다(포크 버전 행과 lock은 `ns port`가 다시 쓰고, core 본문은 바뀌지 않음). ADR 없이 정정만 했다.
- 지시(2026-12-11): 결정사항을 기록하고 문서를 커밋한다.

## S1 착수

- 지시(2026-12-11): S1 작업을 진행한다. `plan.md` 순서대로 진행하고 결정사항은 `histories.md`에 기록한다.
- 결정(2026-12-11, S1-T02·T03): 렌더러의 단계 4(스텁·명령 파일)가 그룹 2의 합친 스킬 목록을 그대로 쓰므로 두 그룹의 코드와 테스트를 한 커밋으로 묶었다.
- 결정(2026-12-11, S1-T03): 노출 이름 검사(`checkExposure`)는 트리에 `.novel-studio/skills/<확장>/SKILL.md`가 있는 확장만 노출을 기대한다(`installedExtensions`). 확장 없는 렌더링(D8)과 확장 없이 설치한 기존 설치본(Q6)이 같은 규칙으로 통과한다.
- 결정(2026-12-11, S1-T03): 명령 표에 레지스트리에도 `port/commands.ts`에도 없는 `/ns-*` 행이 있으면 렌더링 오류로 한다(D6 보강).
- 정정(2026-12-11, S1-T02): smell 스킬도 L0에서는 core 스킬과 같은 L0 알림이 나온다(렌더러 규칙: L0은 그룹 모드와 관계없이 알림). tech_stack 5.3의 "저하 알림은 없다"와 ADR-0018 근거 문구를 "L1 알림이 없다"로 정정했다. 결정은 바뀌지 않는다.
- 결정(2026-12-11, S1-T04): 설치기(`tools/lib/install/`)는 고치지 않았다. 확장 파일은 기존 managed 규칙으로 기록·갱신·제거·호스트 전환된다. 사용자가 고친 관리 파일은 렌더링이 바뀌지 않아도 기존 D19 규칙대로 `.new`가 생긴다(확장과 무관한 기존 동작).
- 확인(2026-12-11, S1-T04 Q7): 실제 `v0.1.0` 태그 사본으로 Pi 설치 → 이 브랜치 `update`: 새로 만듦 5, 갱신 1(AGENTS.md), .new 0, `check --target` PASS 8.
- 결정(2026-12-11, S1-T05): R5 ~ R7은 core와 확장 문서를 설치 배치(`skills/…`, `agents/…`)로 합쳐 한 번에 검사하고 오류 위치만 `core/…`·`extensions/…`로 되돌려 쓴다. 확장 스킬이 core 역할을, core 문서가 확장 경로를 가리키는 경우가 설치 결과와 같은 기준으로 판정된다.
- 결정(2026-12-11, S1-T05): 접두사 없는 확장 명령 패턴(`unprefixedExtensionPattern`)은 S1에서 `port/`를 고치지 않으므로 `tools/lib/render/extensions.ts`에 같은 경계 조건으로 두고 같은 경계 사례로 테스트한다. 설치 모드 I6은 `installTokenRules()`(금지 토큰 + 확장 패턴)를 줄 출처 판정과 함께 쓴다.
- 결정(2026-12-11, S1-T05): `extensions/`가 없는 저장소 사본에서 R10은 SKIP이다(D8).
- 결정(2026-12-11, S1-T06): 문서 링크 테스트(`docs-links.test.ts`) 대상에 `extensions/` 문서를 더해 `PROVENANCE.md`의 저장소 상대 링크를 검사한다. NOTICE의 llm-smells 절은 영어 원문을 재배포하지 않고 한국어 카탈로그로 다시 썼다는 사실과 MIT 허가 문구 전문을 적는다.
- 결과(2026-12-11, S1 마무리): `npm run verify` 통과(test 458/458, port --dry-run 재현성, check R1 ~ R10 PASS 10). 5개 호스트 `install` 후 `check --target` 모두 PASS 8, ns-smell 노출 파일이 tech_stack 4장 표와 같다. 금지 영역(`core`, `port`, `upstream`, `protocol`, `hosts`) 변경 0건, 버전 0.1.0 유지. 머지 판정은 "머지 가능, 사용자 승인 대기"다.

## S1 병합

- 지시(2026-12-11): "승인합니다. 병합하고 S2 진행을 준비하라."
- 결과(2026-12-11): `feature/smell-phase-1-extension-foundation`을 `feature/add-ai-smell-detector`로 fast-forward 병합했다(`dbe913f`). S1 requirements 상태, validation 머지 판정, plan 7.6을 갱신했다.

## S2 준비

- 결과(2026-12-11): 기준 `dbe913f`에서 `feature/smell-phase-2-smell-skill` 브랜치를 만들고 S2 명세(`2026-12-11-phase-2-smell-skill/` requirements·plan·validation)를 썼다. 미결 사항 Q1 ~ Q11을 사용자 결정으로 올렸다.
- 발견(2026-12-11): roadmap S2-T01 DoD·tech_stack 8.1 R11은 "출처 ID가 `PROVENANCE.md` 대응표에 있다"를 요구하지만 S1-T06의 `PROVENANCE.md`에는 ID 표가 없다(Q4). tech_stack 6.1 예시의 출처 필드는 서술형인데 명세는 원천 ID를 쓴다(Q3). 패턴이 둘인 항목(SM-D02, SM-D03)은 6.1 형식에 맞는 표기가 없다(Q2).

## S2 결정사항

- 지시(2026-12-11): Q1 ~ Q8, Q10, Q11은 모두 추천안. "~/doc/novel/sample.md 파일을 사용자 대조문 문단으로 사용하라." 결정을 기록하고 바로 S2 착수.
- 결정(2026-12-11, Q9): 사용자 대조문은 `~/doc/novel/sample.md`(243줄, 5,934자) 전문. 사용자가 전문 커밋과 Apache-2.0 배포에 동의했다. 저작자 표기 "Yeonho jang <siabard@gmail.com>". 명세 범위(1,500 ~ 3,000자)보다 긴 것은 사용자 지시로 받아들인다. `audit/fixture-sources.md` 원천 승인 완료로 고쳤다.
- 정정(2026-12-11, Q3): tech_stack 6.1 예시의 출처 필드를 원천 ID 형식(`S-B1 (… 통합)`)으로 고쳤다.
- 정정(2026-12-11, S2-T01): 카탈로그 명세 7장 SM-A03의 출처 "S-A08, S-A10"을 "S-A08 (S-A10 통합)"으로 고쳤다. 대응표에서 S-A10은 S-A08로 통합된 행이라 역참조 표(명세 8장)에 없고, R11은 괄호 밖 원천 ID만 역참조 표와 대조한다.
- 결정(2026-12-11, S2-T01): 카탈로그 항목은 명세 7장 표에서 필드를 그대로 옮기고(이름, 등급, 방식, 패턴, 기준, 출처, 대응 축, 충돌, 판정 기준, 교정 방향), "표본" 열은 옮기지 않았다(감사 근거라 실행에 필요 없음). tech_stack 6.1에 없던 "충돌" 필드를 선택 필드로 두어 에이전트가 polish 축 충돌 처리를 항목에서 바로 보게 했다. 대사 패턴이 있으면 서술 전용 항목이다.
- 결정(2026-12-11, S2-T01): 교정 예시 검사(Q6)의 "한 줄이라도"는 줄 수 기준을 1로 낮춘 판정이다. 패턴이 둘인 SM-D02는 기준 "둘 다"를 따라 두 패턴이 모두 걸릴 때만 검출로 본다(곡선 따옴표만 쓴 교정 예시는 걸리지 않는다). 예시가 공허하지 않도록 count 항목의 교정 전 문장은 그 항목에 걸리는지도 확인한다.
- 결정(2026-12-11, S2-T01): 렌더 불변식 테스트의 references 파일 수(10)는 core와 확장의 references를 세어 쓰도록 바꿨다.
- 결정(2026-12-11, S2-T03): 카탈로그 패턴은 확장 정규식이므로 역할 정의는 `protocol/capabilities.md` 4.4·4.5의 단일 명령을 `grep -nE`·`grep -cE`로 쓰게 했다(단일 명령이라 스크립트 금지에 걸리지 않는다). 셸 작은따옴표 안의 `'`는 `'"'"'`로 쓴다고 예를 들었다.
- 결정(2026-12-11, S2-T03): smell-rewriter는 침묵 표현 줄 수를 polish rule-checker의 SILENCE 키워드(대답하지 않았다, 아무 말, 침묵, 고개를 끄덕, 말 없이, 입을 다물)로 교정 전후에 세어 늘지 않았는지 확인한다(명세 6장 SILENCE).
- 정정(2026-12-11, S2-T04, Q5): 파일 대상 번호는 대문자 `F01`이 아니라 소문자 `f01`로 쓴다. 그룹 ID는 변수를 채운 뒤 소문자·숫자·하이픈만 남아야 하기 때문이다(`protocol/invocation.md` 4.1). 산출물은 `_workspace/smell/epf01/`이다.
- 정정(2026-12-11, S2-T04): tech_stack 5.3의 "`{A}`는 그룹 상태 파일의 attempt와 같다"를 고쳤다. `{A}`는 오케스트레이터가 `ep{NNN}/`의 보고서 파일로 정하는 진단·교정 시도 번호이고, 출력 확인 실패로 같은 시도를 다시 실행하면 상태 파일의 attempt만 는다. 응답 파일 첫 줄은 프로토콜대로 상태 파일의 attempt를 쓴다.
- 결정(2026-12-11, S2-T04): 카탈로그·교정 지침·진단 보고서는 호출 블록의 `reads`로 넘기고, 작품별 규칙 파일(`WRITING_RULES.md`, character_detail, 직전 화)은 있을 때만 읽도록 프롬프트에 적었다. 재개는 `ep{NNN}/`의 `report-k`·`changes-k` 유무로 다음 단계를 정한다(SKILL.md 1.1).
- 결정(2026-12-11, S2-T04): 이미 끝낸(`[x]`) 대상을 인자로 다시 지정하면 진단 시도 1부터 다시 한다. 재진단에서 검출이 늘어도 원고를 백업으로 자동으로 되돌리지 않고 요약에만 적는다(되돌릴지는 작가가 정한다).
- 결정(2026-12-11, S2-T05): `templates/WRITING_RULES.md`의 AI 냄새 절은 비언어 태그표 다음에 두었다. 형식 안내 세 줄(`<…>`)은 규칙으로 읽지 않는다고 절과 smell-detector에 적었다. 카탈로그 경로(`{{NS_ROOT}}/…`)는 적지 않는다: 확장 없이 렌더링하면 R6 링크 검사가 실패하기 때문이다(S1 D8).
- 결정(2026-12-11, S2-T06): 기대 목록은 S2 Q10 문구의 `expected.json`이 아니라 S0 `fixture-sources.md` 7장(Q11 결정)대로 `expected.md` 표로 두었다. 1장은 파일·줄·항목(이름표)·구분(후보, 대사, 비후보), 2장은 파일별 `count` 검출이다. 다른 항목 패턴에 걸리는 줄(예: 곡선 따옴표 대사 줄의 SM-D02 곡선)도 모두 적는다.
- 결정(2026-12-11, S2-T06): 대조문은 근대 소설 4편 발췌(각 59 ~ 60줄, 빈 줄 포함)와 사용자 문단 전문이다. 출처는 각 파일 머리 주석과 픽스처 `README.md`에 적고, 테스트는 머리 주석을 셈에서 뺀다. `judge` 항목 예시 문단은 패턴 대상이 아니므로 넣지 않았다(스모크는 S4).
- 확인(2026-12-11, S2-T06): 픽스처 9개 × 패턴·대사 패턴을 `/usr/bin/grep -cE`(BSD 2.6.0, `LC_ALL=en_US.UTF-8`·`C`)와 `countLines`로 비교 720건, 차이 0. 대조문 5개 모두 `count` 검출 0건.
- 결과(2026-12-11, S2 마무리): `npm run verify` 통과(test 470/470, port --dry-run 재현성, check R1 ~ R11 PASS 11). 5개 호스트 `install` 후 `check --target` 모두 PASS 8. 금지 영역(`core`, `port`, `upstream`, `protocol`, `hosts`) 변경 0건, 버전 0.1.0 유지. 머지 판정은 "머지 가능, 사용자 승인 대기"다.

## S2 병합

- 지시(2026-12-11): "승인합니다. 병합하고 S3 진행을 준비하라."
- 결과(2026-12-11): `feature/smell-phase-2-smell-skill`을 `feature/add-ai-smell-detector`로 fast-forward 병합했다(`4ae9d69`). S2 requirements 상태, validation 머지 판정, plan 7.6을 갱신했다.

## S3 준비

- 결과(2026-12-11): 기준 `4ae9d69`에서 `feature/smell-phase-3-host-exposure` 브랜치를 만들고 S3 명세(`2026-12-11-phase-3-host-exposure/` requirements·plan·validation)를 썼다. 미결 사항 Q1 ~ Q9를 사용자 결정으로 올렸다.
- 확인(2026-12-11): 개발 머신에 `claude` 2.1.345, `pi` 1.7.0, `omp` 19.4.11이 있고 Antigravity CLI(`agy`)는 없다. 실측 방법은 이전 기능의 `p3-host-load.md`(도구를 끈 print 실행의 이벤트로 판정)를 따른다.

## S3 결정사항

- 지시(2026-12-11): Q1 ~ Q9 모두 추천안. 결정을 기록하고 호스트 CLI 실행을 포함해 바로 S3 착수.
- 결과(2026-12-11, S3-T01): 26개 조합 렌더 검토. 자리표시자 0건, `check --target` 모두 PASS 8, `ns-smell` 노출 파일은 `ns-polish`와 이름·description·본문 경로만 다르다(`audit/smell-render-review.md`).
- 결과(2026-12-11, S3-T02): 세 호스트 모두 `/ns-smell` 확장·인자 전달·스킬 목록 확인, 자연어 요청 6회 모두 smell 선택, `--report` 실행 시작 확인(`audit/smell-host-load.md`).
- 발견·수정(2026-12-11, S3-T02, Q9): Claude Code 2.1.345는 서브에이전트가 `report`로 시작하는 파일을 쓰지 못하게 막는다("Subagents should return findings as text, not write report files"). smell 진단 보고서 `report-{A}.md`가 걸려 L2 실행이 실패했다. 진단 보고서 파일명을 `diagnosis-{A}.md`로 바꾸고(extensions, tech_stack 5.3·5.4, ADR-0018 정정) 다시 실행해 통과했다. core 출력(`07_<role>_report_…`)은 이 규칙에 걸리지 않음을 확인했다.
- 결정(2026-12-11, S3-T02, Q6): Claude Code TUI 자동완성은 폴더 신뢰 승인이 사용자 전역 상태를 바꾸므로 확인하지 않고 사용자 확인 항목으로 넘겼다(D3). Pi·Oh My Pi는 PTY 화면으로 확인했다(Oh My Pi는 `ns-smell`이 한 번만 보인다).
- 관찰(2026-12-11, S3-T02): Pi L0 실행이 스킬 헤더의 L0 `[알림]` 문장을 출력하지 않았다. S4 스모크 체크 항목으로 넘긴다.
- 기록(2026-12-11): 커밋 `1a3738a`(fix(S3-T02))에 S3-T02 실측 기록(`audit/smell-host-load.md`, plan·validation·histories 갱신)도 함께 들어갔다. 커밋을 둘로 나누려 했으나 선택 범위를 잘못 지정했다.
- 결과(2026-12-11, S3 마무리): `npm run verify` 통과(test 470/470, check R1 ~ R11 PASS 11). 5개 호스트 `install` 후 `check --target` 모두 PASS 8. 금지 영역 변경 0건, 버전 0.1.0 유지. 머지 판정은 "머지 가능, 사용자 승인 대기". 사용자 확인 항목: Claude Code TUI `/ns-sm` 자동완성.
- 지시(2026-12-11): S3 plan 최종 점검에서 나온 빠진 부분 1 ~ 6을 모두 진행하고 커밋.
- 결과(2026-12-11, S3 최종 점검): plan 1.5·5.4 체크(5.4는 `1a3738a`에 합쳐짐). S3 이월 항목을 roadmap S4에 등록했다(S4-T02 기대 관찰에 `diagnosis-{A}.md`와 이월 항목, S4-T03 Claude Code TUI 자동완성 사용자 확인, S4-T04 Pi L0 `[알림]`). validation V4.1에 Pi·Oh My Pi는 수정 전 이름으로 실행했다는 근거를 보탰다. 출력 이름 규칙을 `validateInvoke`에 넣어 R7이 검사하게 했다(core·protocol 예시에는 걸리는 출력이 없다, V4.4).

## S3 병합

- 지시(2026-12-11): "승인과 병합을 하라."
- 결과(2026-12-11): `feature/smell-phase-3-host-exposure`를 `feature/add-ai-smell-detector`로 fast-forward 병합했다(`d036798`). S3 requirements 상태, validation 머지 판정, plan 7.6은 S4 명세 커밋에서 갱신했다.


# S4 작업 진행

@specs/features/add-ai-smell-detector/roadmap.md 에서 진행해야할 다음 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


feature/add-ai-smell-detector 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/features/add-ai-smell-detector/mission.md 와 @pecs/features/add-ai-smell-detector/tech_stack.md, @specs/features/add-ai-smell-detector/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

결정사항에 대해서는 @specs/features/add-ai-smell-detector/histories.md 파일에 기록하라.

## S4 준비

- 결정(2026-12-11): 다음 단계는 S4(검증, S4-T01 ~ S4-T07)다. S3 종료 조건을 만족하고 병합했으므로 기준 `feature/add-ai-smell-detector` @ `d036798`에서 `feature/smell-phase-4-validation`을 만들었다.
- 결과(2026-12-11): S4 명세(`2026-12-11-phase-4-validation/` requirements·plan·validation)를 썼다. 작업은 진행하지 않았다. 미결 사항 Q1 ~ Q13을 사용자 결정으로 올렸다(requirements.md 5장).
- 확인(2026-12-11): `claude` 2.1.345, `pi` 1.7.0, `omp` 19.4.11. P4 샌드박스(`~/novels/ns-sandbox/p4/claude-code-L2` 등)가 남아 있고, Claude Code L2 샌드박스는 5화 완주·`verify-project` PASS 22 상태다. Oh My Pi P4 샌드박스는 EP001만 있다.
- 발견(2026-12-11): smell 진행 기록 형식이 tech_stack 5.4 예시와 SKILL.md(괄호 안 `backup …`, 파일 대상 `EPf01`)에서 다르고, 기존 `parsePlan`은 `EPf01`을 읽지 못한다(Q13, plan 1.1). S3 샌드박스에는 기획·집필 산출물과 상태 파일이 없어 `verify-project` 전 항목을 판정할 수 없다(Q5).

## S4 결정사항

- 지시(2026-12-11): "Q1 ~ Q13 모두 추천안으로 진행하라. 결정사항을 기록하고 S4 작업을 시작하라."
- 결정(2026-12-11): S4 미결 사항 Q1 ~ Q13을 모두 추천안대로 한다.
  - Q1: `verify-project` smell 규칙은 `V-X1` 진행 기록, `V-X2` 진단 보고서, `V-X3` 교정 산출물 세 개다.
  - Q2: 검사 대상은 `smell_plan.md`의 모든 대상(파일 대상 포함)이고 `--episodes`와 무관하다.
  - Q3: 구조 위반만 FAIL, `RESIDUAL`과 미완료 `[ ]`는 WARN, `--report` 기록은 진단 1을 확인하고 PASS.
  - Q4: 파일 존재, 첫 줄, `판정:` 줄만 본다. 내용 검토는 S4-T06.
  - Q5: P4 Claude Code L2 샌드박스 프로젝트에서 polish 산출물을 지운 공통 시드를 세 호스트가 쓴다.
  - Q6: `--report` → 본 실행 → 인자 없는 재실행 → `/ns-polish EP001-EP005`, 세 호스트 모두 5화.
  - Q7: 강제 중단·재개는 Claude Code에서 1회.
  - Q8: 에이전트가 print 모드로 실행, 호스트 기본 모델. 대화형 확인만 사용자가 한다.
  - Q9: 저장소 사본은 smell 산출물, 원고 2벌(smell 후·polish 후), 검사 출력, MANIFEST. 시드는 출처와 sha256만.
  - Q10: 원고 diff 전수 검토, 기계 후보 추출, 호스트마다 EP001 사용자 표본 검토.
  - Q11: 결함이 난 호스트·화만 재실행, 카탈로그·교정 지침을 고쳤으면 세 호스트 EP001 재실행.
  - Q12: 알려진 제약은 `audit/smell-smoke-results.md`에 모으고 S5-T02로 넘긴다.
  - Q13: tech_stack 5.4 진행 기록 예시를 SKILL.md 형식으로 정정한다.

## S4 착수

- 결과(2026-12-11, S4-T01): `verify-project`에 V-X1(진행 기록), V-X2(진단 보고서), V-X3(교정 산출물)을 더했다. `ported`만, `{W}_workspace/smell/`이 없으면 N/A. 진행 기록 파서는 SKILL.md Step 0.3 형식(괄호 안 `attempt`·`backup`·`report`, 파일 대상 `EPf01`)을 읽는다. `expected.md` 1·3장, 4.4절, tech_stack 5.4 예시(Q13)·8.2를 고쳤다. 기존 P4 샌드박스는 PASS 22에 V-X N/A 3.
- 결정(2026-12-11, S4-T01): 진행 기록의 `[x]` 대상은 마지막 진단 앞의 진단이 모두 `SMELLY`여야 한다(교정은 SMELLY일 때만 하므로). 재지정으로 덮어쓴 대상의 남은 옛 파일(attempt보다 큰 번호)은 형식만 보고 필수로 보지 않는다.
- 결과(2026-12-11, S4-T02): `docs/smoke/claude-code.md` 8장에 세 호스트 공통 smell 절차(시드, 단계 S1 ~ S6, 재개, 사본, 사용자 확인 U-S1), `pi.md` 8장·`oh-my-pi.md` 5장에 호스트 차이를 더했다. 기존 P4 절은 바꾸지 않았다.
- 결정(2026-12-11, S4-T02): 마무리 검사(`verify-project`, 사본)는 polish 직후(S5)에 하고, polish 후 `--report` 진단(S6)은 그 뒤에 기록용으로만 한다. S6은 `[x]` 대상을 다시 지정해 `diagnosis-1`을 덮어쓰기 때문이다.
- 결과(2026-12-11, plan 3): 공통 시드 `~/novels/ns-sandbox/s4/_seed/`(80개 파일)를 만들었다. polish 산출물은 `fix_plan.md`, `learnings.md`, `alive-tracker.md`, `07_*` 보고서, `polish-p*` 상태·응답 파일이다(`.design-hashes`는 create가 만들므로 남김). 임시 설치 검사에서 polish 규칙만 FAIL. 기록: `audit/smell-smoke-results.md` 1장.
- 관찰(2026-12-11, S4-T03 ~ T05): 18:12에 세 호스트 실행(Claude Code polish, Pi polish, Oh My Pi smell 본 실행)이 외부 SIGTERM으로 함께 끊겼다. 같은 명령으로 다시 실행했다.
- 발견(2026-12-11, S4-T05): Oh My Pi는 EP001 ~ EP004가 `[x]`, EP005 교정 1 직후에 끊겼고, 같은 명령 `/ns-smell EP001-EP005`가 SKILL.md Step 0.4대로 끝난 네 화를 진단 1부터 다시 했다. tech_stack 5.2 "중단 후 다시 실행하면 미완료 화부터 이어 간다"와 어긋나고, EP001은 이미 교정한 원고로 새 백업(`ep001.r2.md`)이 생겼고, EP003은 이전 `changes-1.md`가 남은 채 백업 없는 `CLEAN (attempt 1)`이 되어 `verify-project` V-X3이 FAIL이다. 증거: `~/novels/ns-sandbox/s4/oh-my-pi-L2` 커밋 `2b9651d`.
- 지시(2026-12-11): 수정 방향 (a). 인자로 준 대상 중 `[x]`는 건너뛰고 알린다(같은 명령이 재개다). 끝난 화를 다시 하려면 새 옵션 `--redo`. `--redo`로 다시 시작할 때 이전 `ep{NNN}/` 보고서는 `ep{NNN}/prev-{K}/`로 옮기고 이전 백업을 진행 기록에 남긴다. tech_stack 5.1·5.2, ADR-0018 정정. 스모크 S6은 `--report --redo`. Oh My Pi는 S1 커밋(`ce39708`)으로 되돌린 새 샌드박스에서 S2부터 다시 한다.
- 수정(2026-12-11, S4-T07): SKILL.md Step 0.4를 고쳤다. 인자로 준 대상 중 `[x]`는 건너뛰고 알린다. `--redo`는 지정한 대상의 `diagnosis-*`, `changes-*`, smell 그룹 상태·응답 파일을 `ep{NNN}/prev-{K}/`로 옮기고 처음 백업을 유지한 채 진단 1부터 다시 한다. description에 `/ns-smell EP001 --redo`를 더했다. tech_stack 5.1·5.2·5.4, ADR-0018 정정 메모, 스모크 S6(`--report --redo`)과 8.6 기대 관찰을 고쳤다. 렌더 스냅샷(Pi L0 ~ L2)을 갱신했다.
- 수정(2026-12-11, S4-T02): 커밋 `5b20829`의 스모크 문서가 문서 검사 두 개를 깨뜨렸다(그때 `docs-links.test.ts`만 돌렸다). `pi.md`가 L0 알림 문장 일부를 `…`로 줄여 적어 고정 문구 검사에 걸렸고, `user-docs.test.ts`의 `/ns-*` 이름 검사가 확장 명령(`ns-smell`)을 몰랐다. 알림은 "글자 그대로"라는 설명으로 바꾸고, 이름 검사의 기대 집합에 `EXTENSION_SKILLS`를 더했다(노출 이름 검사와 같은 집합). 자동완성 입력 `/ns-sm`은 명령 이름으로 읽히지 않게 고쳐 적었다.
- 확인(2026-12-11, S4-T07): 수정 뒤 Oh My Pi 재검증 사본(`~/novels/ns-sandbox/s4/oh-my-pi-L2-r2`, S1 커밋 `ce39708`에서 `ns update`)에서 S2를 EP002가 `[x]`가 된 직후 강제로 끊고 같은 명령을 다시 보냈다. EP001·EP002는 "건너뜀(이미 끝남)"으로 그대로 두고 EP003(백업 `ep003.r1.md` 재사용)부터 이어 갔다. `verify-project` V-X1 ~ V-X3 PASS. 인자 없는 재실행은 할 일 없음.
- 지시(2026-12-11): "원본 자체가 Claude이므로 Claude 관련 스모크 테스트는 필요 없다. 해당 작업을 멈추고 Pi와 OMP에 대한 작업만 진행하라."
- 결정(2026-12-11): Claude Code smell 스모크(S4-T03)를 뺐다. 윤문 EP005 진행 중이던 실행을 멈추고 샌드박스 상태를 커밋했다(`1b435a5`). 그때까지의 관찰(S1 ~ S3, 강제 중단 뒤 재개, 교정 diff)은 기록만 남긴다. mission 4장 표·G6, roadmap S4-T03·S4-T06 의존·Exit, S4 plan 그룹 4, validation V3 Claude Code 열을 고쳤다. Q7의 강제 중단·재개 확인은 Oh My Pi 재검증으로 대신한다. Claude Code TUI 자동완성 사용자 확인(U-S1)도 함께 빠진다.
- 결과(2026-12-11, S4-T04·T05): Pi L0와 Oh My Pi L2(재검증 사본) 스모크 PASS. Pi는 `verify-project` FAIL 0, WARN 1(V-J4: polish EP005 최종 REVISE, polish 규칙대로 종료). Oh My Pi는 PASS 25. 두 호스트 모두 원고 밖 파일 변경 0. polish 후 `--report --redo`(기록만)에서 Pi 1화, Oh My Pi 3화가 다시 SMELLY(주로 SM-B04)였다. 사본: `examples/mini-novel/_smoke/pi-L0-smell/`, `oh-my-pi-L2-smell/`. 기록: `audit/smell-smoke-results.md`.
- 결과(2026-12-11, S4-T06): 바뀐 문단 Pi 15, Oh My Pi 19를 모두 판정했다. 보존 위반·바꿔치기·`MOBILE` 위반·사람 흉내 모두 0, 확인 권장 3건. 사용자가 두 호스트 EP001 판정에 동의했다. 중단한 Claude Code 교정(바뀐 문단 60)은 판정하지 않고 보존 위반 후보 3건만 참고로 적었다. 기록: `audit/smell-quality-review.md`.
- 결과(2026-12-11, S4-T07): 결함 2건(F-1 `--redo`, F-2 스모크 문서 검사)을 고쳤다. 알려진 제약 4건(K-1 Pi L0 알림 미출력, K-2 Pi L0 역할 선언·재읽기 일부 누락, K-3 polish가 경구 마무리를 다시 만듦, K-4 Claude Code 백업 일괄 생성)을 S5-T02로 넘긴다. 카탈로그·교정 지침은 고치지 않았다.
- 결과(2026-12-11, S4 마무리): `npm run verify` 통과(test 473/473, check R1 ~ R11 PASS 11). 5개 호스트 `install` 후 `check --target` 모두 PASS 8. 금지 영역 변경 0건, 버전 0.1.0 유지. 머지 판정은 "머지 가능, 사용자 승인 대기"다.

## S4 병합

- 지시(2026-12-11): "승인합니다. 병합하고 S5 진행을 준비하라."
- 결과(2026-12-11): `feature/smell-phase-4-validation`을 `feature/add-ai-smell-detector`로 fast-forward 병합했다(`4d0e4e9`). S4 requirements 상태, validation 머지 판정, plan 9.7은 S5 명세 커밋에서 갱신했다.

## S5 준비

- 결정(2026-12-11): 다음 단계는 S5(문서와 릴리스, S5-T01 ~ S5-T04)다. 기준 `feature/add-ai-smell-detector` @ `4d0e4e9`에서 `feature/smell-phase-5-docs-release`를 만들었다.
- 결과(2026-12-11): S5 명세(`2026-12-11-phase-5-docs-release/` requirements·plan·validation)를 썼다. 작업은 진행하지 않았다. 미결 사항 Q1 ~ Q12를 사용자 결정으로 올렸다(requirements.md 5장).
- 확인(2026-12-11): `master`는 기준 브랜치의 조상이다(fast-forward 가능, 42커밋 차이). 설치본의 명령 파일은 Pi·Oh My Pi 13개(스킬 11개), Claude Code는 스킬 11개와 별칭 명령 2개다. 사용자 문서의 "12개" 표기 7곳과 `index.html`의 명령 수 문구를 S5에서 고친다.
- 발견(2026-12-11): README 두 벌의 "원본 명령 ↔ ns 명령" 표는 테스트가 모든 행에 원본 명령을 요구해 `/ns-smell` 행을 넣을 수 없다(Q2). 버전을 올리면 `npm run port`가 `core/PORTED_FROM.md`와 `port/upstream.lock.json`의 포크 버전을 다시 쓰므로 S5만 D1 예외로 둔다(Q10, tech_stack 9장).

## S5 결정사항

- 지시(2026-12-11): "Q5에서 Claude Code 지원은 빼라. Oh my pi는 L0로 올린다. 그 외에는 모두 추천을 따른다."
- 확인(2026-12-11): 두 지시의 뜻을 질문으로 확인했다. 답: Claude Code는 "문서에서 smell 지원 호스트로 적지 않는다(설치되지만 검증하지 않았고 지원 대상 아님). 설치·렌더는 그대로", Oh My Pi는 "어댑터의 기본 능력 수준을 L2에서 L0로 바꾼다(`hosts/oh-my-pi/host.json`, L0 재스모크 필요)".
- 결정(2026-12-11): Q1 ~ Q4, Q6 ~ Q12는 추천안. Q5는 D6(Claude Code smell 지원 대상 아님, `SMK-2`는 사용자 문서에 싣지 않음). 새 결정 D5와 ADR-0022(Oh My Pi 기본 L0, `maxLevel` L2 유지, 기존 설치본은 설치 기록 수준 유지)와 로드맵 S5-T05(어댑터 변경, 테스트·스냅샷, Oh My Pi L0 smell 스모크와 품질 검토)를 더했다. D1 예외에 `hosts/oh-my-pi/host.json` `defaultLevel` 한 필드를 넣었다. S5-T04 DoD는 "Pi L0·Oh My Pi L0 스모크 PASS"로 바꿨다. mission 4장 표의 Claude Code·Oh My Pi 행을 고쳤다.
- 결정(2026-12-11): S5 plan에 그룹 1(S5-T05)을 문서 작업 앞에 넣고 뒤 그룹 번호를 하나씩 밀었다. 문서가 Oh My Pi L0 결과를 인용하기 때문이다. validation에 V6(S5-T05)과 V3.6(지원 범위 표기)을 더했다.

## S5 착수

- 지시(2026-12-12): S5 `plan.md`를 이어 진행한다. 결정사항은 `histories.md`에 기록한다.
- 확인(2026-12-12): 작업 사본에 `upstream/awesome-novel-studio` 서브모듈과 `node_modules`가 없어 테스트·`tsc`가 실패했다. `git submodule update --init`(lock 커밋 `bb72065`)과 `npm ci`로 환경만 맞췄다. 저장소 파일 변경은 없다.
- 결과(2026-12-12, S5-T05 1.1 ~ 1.5): `hosts/oh-my-pi/host.json` `defaultLevel`을 `L0`로 바꿨다(한 필드). 기대값을 고친 테스트는 `render/hosts.test.ts`, `render/build-cli.test.ts`(`ns hosts` 표), 사용자 문서 호스트 표 세 곳(`README.md`, `README_KO.md`, `docs/hosts/README.md`의 기본 수준 칸, `user-docs.test.ts`가 코드와 대조)이다. `install.test.ts`의 Oh My Pi 옵션 없는 설치는 build 출력과 비교하므로 기대값이 바뀌지 않았다.
- 결정(2026-12-12, S5-T05): `host-oh-my-pi.test.ts`에 기본 L0·최대 L2와 L0 렌더링(알림, `task` 없음, AGENTS 블록 수준) 테스트를 더하고, 대표 블록 스냅샷은 L0(`oh-my-pi.L0.md` 새로)·L2(기존, `--level L2` 렌더링) 두 벌로 둔다. 기존 L2 설치본 유지는 `lifecycle.test.ts`에서 픽스처 어댑터를 기본 L2로 설치한 뒤 기본 L0로 바꾸고 `update`해 L2·변경 0을 확인한다. tech_stack 4장에 ADR-0022 비고를 더했다. 결과: `npm run verify` 통과(test 476/476, R1 ~ R11 PASS 11).
- 발견(2026-12-12, S5-T05 1.6): 이 작업 사본에는 `~/novels/ns-sandbox/`가 없다(S4 공통 시드 `s4/_seed/`와 원천 P4 샌드박스 모두). 호스트 버전도 `omp` 19.5.1, `pi` 1.10.0으로 S4(19.4.11, 1.7.0)와 다르다. 저장소의 사본(`_smoke/pi-L0-smell/` 백업 4개 + smell 뒤 EP002)으로 S4 시드 원고 5화는 sha256까지 되살릴 수 있지만, 설계 문서와 집필 산출물이 저장소에 없어 `verify-project`와 polish를 같은 조건으로 돌릴 수 없다.
- 결정(2026-12-12, S5-T05): Oh My Pi L0 스모크 시드는 저장소 안 완주 프로젝트 `examples/mini-novel/tutorial-pi-L0/`에서 새로 만든다(`~/novels/ns-sandbox/s5/_seed/`, 77개 파일, 목록 `_seed.sha256`의 sha256 `cb7dbcb9…`). 만드는 법은 S4 체크리스트 8.2와 같고(polish 기록·보고서·블랙보드 삭제), 저장소 메타 파일(`MANIFEST.md`, `README.md`)과 `WRITING_RULES.md`(새 템플릿 사용)를 뺐다. 임시 설치 검사 결과는 S4 시드와 같은 모양(PASS 16, FAIL 6 모두 polish 기록, N/A 3)이다. 원고가 S4와 달라(화당 약 5,000자, Pi L0 튜토리얼 실행의 polish 후 원고) S4 L2 결과와 화별 수치를 직접 비교하지 않는다. 절차는 `docs/smoke/oh-my-pi.md` 6장에 적었다.
- 결과(2026-12-12, S5-T05 1.6 ~ 1.9): Oh My Pi L0(19.5.1, 기본 설치 `level: L0`) smell 스모크 PASS. S1 `--report` 5화 SMELLY → S2 5화 교정 1회 뒤 CLEAN(바뀐 문단 44, 보존 위반 0) → S3 할 일 없음 → S4 polish 5화 PASS → `verify-project` PASS 25, `check --target` PASS 8, 원고 밖 파일 변경 0 → S6 `--report --redo`에서 4화가 다시 SMELLY(SM-C03, SM-B04, SM-B03). L0 알림 0/4, S2 역할 시작 선언 8/10, 역할 파일 읽기 10/10. 사본 `examples/mini-novel/_smoke/oh-my-pi-L0-smell/`, 기록 `audit/smell-smoke-results.md` 7장, `audit/smell-quality-review.md` 6장.
- 확인(2026-12-12, S5-T05 1.8): 사용자가 Oh My Pi L0 EP001 판정표(6개 문단, 모두 문제 없음)에 동의했다. 확인 권장 4건(셔터 묘사 축소, 계단 "세 번째 칸" 장치 삭제, 김순례 문단 삭제, 아버지 전환점 해설 삭제)은 보존 위반이 아니라고 판정하고 기록만 했다. 카탈로그·교정 지침은 고치지 않았다.
- 발견(2026-12-12, S5-T05): smell 교정이 대부분 삭제라 원고가 화당 2 ~ 10% 짧아졌다(5화 중 4화가 5,000자 아래, polish 뒤에도 3화). smell은 분량을 판정하지 않으므로 사용자 문서(`docs/smell.md` 3장, 튜토리얼 11장, Oh My Pi 가이드 9장)에 사실로만 적었다. `SMK-1` 설명은 S5 결과(재진술 SM-C03, 3연타 SM-B03도 돌아옴)로 넓혔다.
- 결정(2026-12-12, S5-T02): `ns hosts`가 명령 파일 수를 `12개`로 고정 출력하던 것을 원본 명령 + 별칭 + 확장 수(13)로 고쳤다(`tools/lib/commands/hosts.ts`, `extensions/`가 없는 사본은 12). 사용자 문서의 설치 수 갱신과 같은 결함이라 S5-T02 커밋에 넣었다.
- 결과(2026-12-12, S5-T01 ~ T03): 커밋 `5cdd1a3`(사용 가이드), `96452d2`(튜토리얼·호스트 가이드·`ns hosts`), `75b8b27`(README·랜딩·확장 명령 표 검사). Oh My Pi L0 기록은 `7467c05`(사본 파일 포함), 어댑터 변경은 `e05b5a9`.
- 결과(2026-12-12, S5-T04): CHANGELOG `[0.2.0] - 2026-12-12`(Q9 구성). `npm version --no-git-tag-version 0.2.0`으로 `package.json`·`package-lock.json`을 올리고 `npm run port`가 `core/PORTED_FROM.md` 포크 버전 행과 `port/upstream.lock.json` `fork.version`을 다시 썼다(갱신 2개 파일). `npm run verify` 통과(test 476/476, port dry-run 재현성, R1 ~ R11 PASS 11, R3 PASS).
- 결정(2026-12-12, S5-T02·T03): 호스트 표 세 곳(README 두 벌, `docs/hosts/README.md`)과 랜딩 페이지 호스트 표에 "AI 냄새 제거" 열을 더해 지원 범위(Pi, Oh My Pi 지원 / Claude Code 지원 대상 아님 / Antigravity·Generic 미검증)를 적었다. 호스트 표 검사는 등급·기본·최대 열 이름으로 찾으므로 영향이 없다. Oh My Pi 가이드에는 L0 관찰로 P3-3·PL0-2 행을 더했다(S5 Q7 조건: L0에서 같은 현상이 보이면 Oh My Pi 가이드에도 적는다).
- 결과(2026-12-12, S5 Exit 6.1 ~ 6.4): `npm run verify` 통과(test 476/476, R1 ~ R11 PASS 11). 5개 호스트 `install` 후 `check --target` 모두 PASS 8, `install.json` 포크 버전 0.2.0(Oh My Pi 기본 L0). 금지 영역 diff는 `core/PORTED_FROM.md`, `port/upstream.lock.json`, `hosts/oh-my-pi/host.json` 각 1줄(D1 예외). roadmap S5-T01·T02·T03·T05 체크, T04는 병합·태그 뒤 체크. 머지 판정은 "머지 가능, 사용자 승인 대기"다.
- 확인(2026-12-12): 이 작업 사본에는 로컬 `feature/add-ai-smell-detector` 브랜치가 없고 `origin/feature/add-ai-smell-detector`가 `4d0e4e9`(S5 기준)를 가리킨다. 로컬 `master`(= `origin/master`, `f504427`)는 기준 브랜치의 조상이라 fast-forward가 된다. 로컬·원격 모두 태그가 없다(`v0.1.0` 태그는 이전 작업 사본에만 있었다). 병합(plan 7.2)은 `origin/feature/add-ai-smell-detector`에서 로컬 기준 브랜치를 만든 뒤 fast-forward로 한다.

## S5 병합

- 지시(2026-12-12): 병합과 태그를 승인한다(plan 7.1).
- 결과(2026-12-12): 로컬 `feature/add-ai-smell-detector`를 `origin/feature/add-ai-smell-detector`(`4d0e4e9`)에서 만들고 `feature/smell-phase-5-docs-release`를 fast-forward 병합했다(`adab2ca`). 이어 `master`를 `f504427`에서 `adab2ca`로 fast-forward했다. `master`에서 `npm run verify` 종료 코드 0(test 476/476, R1 ~ R11 PASS 11), 5개 호스트 `check --target` PASS 8, 서브모듈 `bb72065`. 주석 태그 `v0.2.0`을 `adab2ca`에 만들었다(메시지: 요약, 원본 기준, 추가·변경, smell 지원 호스트). push는 하지 않았다. 이 기록은 `master` 위 커밋으로 남긴다(v0.1.0의 `4c74147`과 같은 방식).

# 보관

- 지시(2026-12-12): roadmap의 모든 작업이 끝났으면 `specs/features/add-ai-smell-detector/`를 `specs/archive/`로 옮긴다.
- 확인(2026-12-12): S0 ~ S5의 작업과 Exit Criteria가 모두 체크되어 있다(S4-T03은 사용자 결정으로 뺌, 기록됨). S6은 범위 밖 백로그라 완료 대상이 아니다.
- 결정(2026-12-12): 이전 헌장(`archive/2026-11-20-universal/`)처럼 헌장 시작일을 붙여 `specs/archive/2026-12-11-add-ai-smell-detector/`로 옮겼다(`git mv`). 빈 `specs/features/`는 지웠다. S0-T01과 같은 원칙으로 보관한 문서의 본문은 바꾸지 않았다. 문서 안의 `specs/features/add-ai-smell-detector/` 문자열은 `specs/README.md`의 안내대로 새 경로로 읽는다. 디렉토리 깊이가 같아 보관 문서 안의 상대 링크는 그대로 유효하다. 밖에서 이 헌장을 가리키는 링크와 경로(README 두 벌, `index.html`, CHANGELOG, `docs/`, `extensions/PROVENANCE.md`, 테스트와 smell 픽스처 머리 주석, `specs/README.md`)는 새 경로로 고쳤다.
