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
