# Changelog

이 프로젝트의 릴리스 기록이다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를 따르고, 버전은 [SemVer](https://semver.org/lang/ko/)를 따른다.

- 포크 버전의 단일 출처는 `package.json`의 `version`이다. 설치본의 `.novel-studio/install.json`과 `core/PORTED_FROM.md`에 같은 값이 기록된다.
- 원본(upstream) 버전을 올려 포팅하면 포크 버전은 최소 minor를 올린다([tech_stack.md 10장](specs/archive/2026-11-20-universal/tech_stack.md#10-버전-정책)).
- 날짜는 로컬 저장소에서 릴리스를 준비한 날이다.

## [Unreleased]

## [0.2.0] - 2026-12-12

윤문 전 AI 냄새 제거 확장 명령 `/ns-smell`을 더한 릴리스다. 원본 명령과 원본 방법론은 바꾸지 않았다.

### 원본 기준

- 변경 없음: [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio) v1.1.0, 커밋 `bb72065`. `core/` 본문은 0.1.0과 같고 포크 버전 행만 바뀌었다.

### 추가됨

- **`/ns-smell` (AI 냄새 제거)**: 한국어 웹소설 원고에서 AI가 쓴 글의 습관을 진단하고 걷어 낸다. 화마다 진단 → 백업 → 교정 → 재진단, 교정 최대 2회, 남으면 `RESIDUAL`. 인자는 화·범위·파일 경로·프로젝트, `--report`(진단만), `--redo`(끝낸 화를 처음부터, 이전 보고서는 `prev-{K}/`로). 같은 명령을 다시 보내면 끊긴 곳부터 이어 가고 끝낸 화는 건너뛴다. 자연어 트리거: "AI냄새제거", "AI 냄새", "탈AI", "디슬롭", "de-slop", "smell". 산출물: `{작업 디렉토리}/_workspace/smell/`(진행 기록 `smell_plan.md`, 진단 보고서 `diagnosis-{A}.md`, 변경 보고서 `changes-{A}.md`, 백업 `backup/ep{NNN}.r{K}.md`)
- **AI 냄새 카탈로그 30항목**: A 어휘·상투구 10, B 문장·구조 8, C 톤·목소리 6, D 구두점·타이포 6. MAJOR 6 / MINOR 24, 방식 `count` 7 / `screen` 14 / `judge` 9. 셀 수 있는 패턴은 단일 `grep` 명령으로 센다. 원본 polish 축(`TRANS` 5B·5C, `MOBILE`, `VOICE`, `HOOK`, `SILENCE`)과의 대응·충돌 처리를 항목마다 적었다
- **역할 2개**: `smell-detector`(진단, 원고를 고치지 않음), `smell-rewriter`(진단이 짚은 줄만 교정, 대사는 고치지 않음)
- **확장 정본 `extensions/`**: 원본에 없는 스킬·역할의 수작성 정본과 레지스트리(`extensions/registry.ts`). `ns port` 대상이 아니고, 렌더러가 core와 같은 규칙으로 설치한다. 확장 없는 저장소 사본도 그대로 렌더링된다
- **`WRITING_RULES.md` "AI 냄새 예외·추가 규칙" 절**: `허용:`, `추가:`, `등급:` 한 줄 규칙. 새 설치본 템플릿에만 들어간다(기존 작품은 [가이드 6장](docs/smell.md#6-작품별-예외추가-규칙)대로 붙인다)
- **검사**: `ns check` R10 `extensions-registry`(레지스트리·명령 표·접두사 없는 확장 명령), R11 `smell-catalog`(카탈로그 문법·출처 역참조), R4 ~ R8 대상에 `extensions/` 포함, R7에 출력 파일 이름 규칙(`report`로 시작하는 서브에이전트 출력 금지). `ns verify-project` V-X1(진행 기록), V-X2(진단 보고서), V-X3(교정 산출물). 카탈로그 패턴 픽스처(양성·근접 음성·근대 소설과 사용자 대조문)
- **문서**: [AI 냄새 제거 가이드](docs/smell.md), 튜토리얼 11장 "(선택) AI 냄새 제거", Pi·Oh My Pi 가이드의 "AI 냄새 제거" 절, README 두 벌의 확장 명령 표

### 변경됨

- **Oh My Pi 기본 능력 수준 L2 → L0** ([ADR-0022](specs/archive/2026-12-11-add-ai-smell-detector/decisions/0022-oh-my-pi-default-level-l0.md)). 최대 수준은 L2 그대로이고 `install --level L2`로 고를 수 있다. 기존 설치본은 `update`해도 설치 기록의 수준을 유지한다
- 설치되는 명령: 원본 명령 10개 + 별칭 2개 + 확장 1개 = 13개(Pi·Oh My Pi 명령 파일 13개·스킬 11개, Claude Code 스킬 11개 + 별칭 명령 파일 2개, Antigravity 스킬 13개, Generic 스킬 11개). `AGENTS.md` 블록의 권장 순서에 `/ns-create` -> `/ns-smell` -> `/ns-polish`
- README·랜딩 페이지의 저장소 구조·문서 표: 기능별 헌장 `specs/features/`와 이전 헌장 `specs/archive/`

### 업그레이드

- 0.1.0 설치본은 하네스 저장소를 0.2.0으로 바꾼 뒤 `ns update --target <소설 디렉토리>`로 올린다. smell 파일이 더해지고, 직접 고친 설치 파일은 `.new`로 보호되며, 능력 수준은 설치 때 값을 유지한다(Oh My Pi 0.1.0 설치본은 L2). `WRITING_RULES.md`의 AI 냄새 절은 직접 붙인다. 절차: [업그레이드 가이드](docs/upgrade.md)

### 검증 범위 (`/ns-smell`)

| 호스트 | 범위 | 결과 |
|---|---|---|
| Pi 1.7.0 (L0) | S4: `--report` → 본 실행 → 재실행 → `/ns-polish` 5화 | PASS. `verify-project` FAIL 0(WARN 1: polish EP005 REVISE), 보존 위반 0 |
| Oh My Pi 19.4.11 (L2) | S4: 같은 단계 + 강제 중단·재개 | PASS. `verify-project` PASS 25, 보존 위반 0 |
| Oh My Pi 19.5.1 (L0, 기본) | S5: 같은 단계, 튜토리얼 예시에서 만든 원고 | PASS. `verify-project` PASS 25, 보존 위반 0 |
| Claude Code 2.1.345 | S3: 로드·인자·자연어 트리거·실행 시작만 | 지원 대상 아님(원본 하네스가 Claude Code용) |
| Antigravity, Generic | 렌더·설치 검사만 | 미검증 |

기록: [smell 스모크 결과](specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md), [품질 검토](specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-quality-review.md), [호스트 로드 확인](specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-host-load.md)

### 알려진 제약

- `SMK-1`: `/ns-polish`가 smell로 걷어 낸 습관(문단 끝 경구 SM-B04, 재진술 SM-C03 등)을 일부 다시 만든다(polish 뒤 다시 `SMELLY`: Pi L0 1화, Oh My Pi L2 3화, Oh My Pi L0 4화). polish 뒤 `/ns-smell … --report --redo`로 확인한다([가이드 8장](docs/smell.md#8-polish와의-관계)). 연동은 하지 않았다(원본 polish 무변경)
- L0에서 저하 알림과 역할 전환 선언이 빠질 수 있다(Pi P3-3·PL0-2와 같은 현상, smell에서도 관찰). [Pi 가이드 7장](docs/hosts/pi.md#7-알려진-제약), [Oh My Pi 가이드](docs/hosts/oh-my-pi.md)
- 카탈로그는 한국어 웹소설 전용이고, 표본은 Claude 계열 모델 원고다(다른 모델 원고는 후속 단계)

### 출처

- AI 냄새 카탈로그는 [llm-smells](https://github.com/shitijkarsolia/llm-smells)(MIT, Copyright (c) 2026 shitijkarsolia)의 A ~ D 범주를 분석해 한국어로 새로 썼다. 영어 원문은 싣지 않는다. 항목 대응: [extensions/PROVENANCE.md](extensions/PROVENANCE.md), MIT 허가 문구: [NOTICE](NOTICE)

## [0.1.0] - 2026-11-26

첫 릴리스. 원본 하네스를 Claude Code 밖의 에이전트 호스트에서도 같은 결과로 쓰게 하는 변환기의 첫 버전이다.

### 원본 기준

- [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio) v1.1.0, 커밋 `bb72065` (서브모듈 `upstream/awesome-novel-studio/`, 읽기 전용). 2026-11-23 확인 때 원본에 새 커밋이 없었다.

### 추가됨

- **변환 파이프라인 `ns port`**: 원본을 호스트 중립 정본 `core/`로 바꾼다. 1계층 규칙 5종(`ns-root`, `cross-skill-ref`, `tool-names`, `writing-rules`, `command-prefix`), 2계층 구조 변환(서브에이전트 호출 -> `ns-invoke` 블록), 3계층 오버레이 23개(팀 오케스트레이션, 리서치 지시 등). 금지 토큰 0건, 재현성(`--dry-run`), 원본 구간 해시와 파일 목록 변화 감지, 원본 변경을 놓치면 실패
- **호스트 중립 프로토콜** `protocol/`: 능력 수준 L0·L1·L2와 저하 알림, 호출 블록, 블랙보드(`_workspace/_status/`, `_handoff/`, `_replies/`), 웹 리서치 폴백(호스트 검색 -> MCP -> 질문 -> 수동 리서치·생략), 능력 용어집
- **호스트 어댑터 5개**: Claude Code(L2), Pi(L0 기본, L1·L2는 `pi -p` 자식 프로세스), Oh My Pi(L2, `task`), Antigravity(L2, `invoke_subagent`), Generic(L0). 모든 명령·노출 이름에 `ns-` 접두사(명령 10개 + 별칭 2개)
- **설치 수명주기**: `ns build`, `install`(멱등, 마커 블록, `WRITING_RULES.md` 생성 조건, `--switch-host`), `update`(사용자 수정 보호 `.new`), `uninstall`(소설 산출물 무접촉). 설치에는 서브모듈과 `npm install`이 필요 없다
- **검사 도구**: `ns check`(저장소 R1 ~ R9, 설치본 I1 ~ I8), `ns verify-project`(골든 기준 구조·판정 기록), `npm run verify`
- **골든 프로젝트** `examples/mini-novel/`: 시나리오, 기대 산출물 명세, 원본 하네스 기준선(Claude Code), 스모크 판정 기록, 튜토리얼 예시(Pi L0 산출물 전체)
- **문서**: [README](README.md)·[README_KO](README_KO.md), [5화 미니 소설 튜토리얼(Pi)](docs/tutorial/mini-novel-5ep.md), [호스트 가이드](docs/hosts/README.md)(Claude Code, Pi, Oh My Pi), [원본 업데이트 절차](docs/upstream-sync.md), 스모크 체크리스트, 랜딩 페이지 `index.html`. 문서 링크·명령·고정 문구·명령표는 테스트가 코드와 대조한다

### 검증 범위

| 호스트 | 범위 | 결과 |
|---|---|---|
| Claude Code 2.1.330 (L2) | 골든 경로 5화 완주, 원본 하네스 기준선과 비교, `rewrite` 비교 | `verify-project` PASS |
| Pi 1.5.2 (L0, L2) | 수준마다 5화 완주. L2는 웹 검색 MCP 포함 | PASS |
| Pi 1.6.1 (L0) | 사용자가 튜토리얼만 보고 5화 완주 | PASS |
| Oh My Pi 19.1.1 (L2) | 축약: 기획 + 1화 집필·윤문, 병렬 실행 확인 | PASS |
| Antigravity CLI 1.5.14 (L2) | 축약 | 알려진 제약 AG-1 하나(`.design-hashes` 위치) |
| Generic | 실측 없음 (Tier 3, 동작 보장 없음) | - |

기록: [specs/archive/2026-11-20-universal/audit/smoke-results.md](specs/archive/2026-11-20-universal/audit/smoke-results.md), [specs/archive/2026-11-20-universal/audit/tutorial-run.md](specs/archive/2026-11-20-universal/audit/tutorial-run.md)

### 알려진 제약

- 호스트별 제약은 호스트 가이드의 "알려진 제약" 절에 있다: [Pi](docs/hosts/pi.md#7-알려진-제약)(L0 알림 생략 P3-3, L0 역할 격리 PL0-2, L2 모델 지정 PL2-1, 신뢰 전 입력 PL2-2, 검색 MCP 차단 PL2-3, L2 확인 질문 생략 PL2-4), [Claude Code](docs/hosts/claude-code.md#8-알려진-제약)(리서치 알림 생략 CC-2), [Antigravity·Generic](docs/hosts/README.md#가이드가-없는-호스트)(AG-1).
- Antigravity와 Generic은 이 릴리스에서 호스트 가이드가 없다.
- 유지보수: 조건부 골든 그룹(R-10), 블록 오버레이 경계 줄(R-11). [docs/upstream-sync.md 4장](docs/upstream-sync.md#4-알려진-제약)

### 원본 방법론 결함 후보 (고치지 않음)

이 프로젝트는 원본 방법론을 바꾸지 않는다. 다음은 원본에 기여할 후보로 남긴다(로드맵 P6-T05).

- PL0-1: 윤문의 분량 기준이 상대 변화(±15%)뿐이라 최종 글자수가 집필 하한 5,000자 아래로 내려갈 수 있다
- PL0-3: `create`의 REWRITE 절차(판정 파일 삭제)와 재작성 모드(판정 파일 읽기)의 순서가 엇갈린다
- 원본 스킬 3개(`bootstrap`, `character`, `plot-hook`)의 깨진 상대참조(`references/genre-dna-framework.md`)는 변환 규칙 `cross-skill-ref`가 고쳐 정본에 반영한다

[Unreleased]: #unreleased
[0.2.0]: #020---2026-12-12
[0.1.0]: #010---2026-11-26
