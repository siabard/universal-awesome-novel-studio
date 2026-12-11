# S4 Requirements — 검증 (Validation)

> 대상 로드맵: [roadmap.md S4](../roadmap.md#s4-검증) (S4-T01 ~ S4-T07)
> 작업 브랜치: `feature/smell-phase-4-validation` (기준: `feature/add-ai-smell-detector` @ `d036798`)
> 가이드 문서: [mission.md](../mission.md) G3·G6 · [tech_stack.md](../tech_stack.md) 5장·8.2 · [ADR-0018](../decisions/0018-smell-run-model.md), [ADR-0019](../decisions/0019-detection-catalog-and-search-count.md), [ADR-0020](../decisions/0020-independent-from-polish-and-project-rules.md)
> 이전 스모크 방법: [docs/smoke/](../../../../docs/smoke/claude-code.md) (이전 기능 P4) · [smoke-results.md](../../../archive/2026-11-20-universal/audit/smoke-results.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료, 병합함** (2026-12-11, 사용자 승인 후 `feature/add-ai-smell-detector`로 fast-forward `4d0e4e9`). Claude Code 스모크(S4-T03)는 사용자 결정으로 뺐다. 머지 판정: [validation.md](validation.md) V6. Q1 ~ Q13 모두 추천안으로 확정(histories "S4 결정사항").

## 1. 목적

S3까지 만든 `/ns-smell`을 실제 호스트에서 끝까지 돌려 보고, 산출물 구조를 기계로 검사할 수 있게 하고, 교정이 원고를 해치지 않는지 확인한다.

1. `ns verify-project`가 `_workspace/smell/` 산출물 구조를 검사한다(S4-T01).
2. Claude Code(L2), Pi(L0), Oh My Pi(L2)에서 `/ns-smell EP001-EP005 --report` → `/ns-smell EP001-EP005` → `/ns-polish`를 완주하는 스모크 체크리스트를 쓰고 실행한다(S4-T02 ~ T05).
3. 세 호스트의 교정 결과에서 보존 위반, 바꿔치기형 교정, `MOBILE` 상한 위반, 사람 흉내를 세고(S4-T06), 결함을 고치거나 알려진 제약으로 기록한다(S4-T07).

`core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다. 포크 버전은 `0.1.0` 그대로다(0.2.0은 S5-T04).

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| S4-T01 | `verify-project` smell 검사 | `tools/lib/verify/`의 smell 진행 기록 파서와 검사 규칙, `examples/mini-novel/expected.md` 3·4장 갱신, 위반 픽스처 테스트 |
| S4-T02 | 스모크 체크리스트 | `docs/smoke/{claude-code,pi,oh-my-pi}.md`의 smell 절(공통 시드 준비, 단계별 기대 관찰, S3 이월 항목) |
| S4-T03 ~ T05 | 스모크 실행 | `audit/smell-smoke-results.md`, `examples/mini-novel/_smoke/<host>-<level>-smell/` |
| S4-T06 | 교정 품질 검토 | `audit/smell-quality-review.md` (네 분류의 건수, 근거 줄, 원인) |
| S4-T07 | 결함 수정 | `extensions/`·`tools/` 수정과 재검증 기록, 고치지 않은 것은 알려진 제약 목록 |

### 2.2 범위 밖

- 사용 가이드, 튜토리얼, 호스트 가이드의 알려진 제약 문서화: S5 (S4는 제약 목록만 만든다)
- Antigravity, Generic 스모크: S6-T05
- 버전 0.2.0, CHANGELOG: S5-T04
- `/ns-polish` 본문이나 판정 게이트 수정(mission G4, ADR-0020)

## 3. 컨텍스트 (현재 상태)

### 3.1 S3 결과와 이월 항목

- 세 호스트에서 `/ns-smell`이 로드·확장되고, 자연어 요청 6회 모두 smell 스킬을 골랐고, `--report` 실행이 진단 역할 호출까지 들어갔다([smell-host-load.md](../audit/smell-host-load.md)).
- 진단 보고서 파일명은 `diagnosis-{A}.md`다. Claude Code 2.1.345가 서브에이전트의 `report*` 파일 쓰기를 막아서 S3에서 바꿨다. R7이 이 규칙을 검사한다. Pi·Oh My Pi는 바꾼 뒤의 이름으로 아직 실행하지 않았다(S3 V4.1).
- 이월 항목: Claude Code TUI `/ns-sm` 자동완성(사용자 확인, 폴더 신뢰 필요), Pi L0 스킬 헤더 `[알림]` 문장 미출력.
- S3 샌드박스 `~/novels/ns-sandbox/s3/{claude-code,pi,oh-my-pi}`에는 원고·설계·`novel-config.md`만 있다. `verify-project`가 요구하는 기획·리서치·집필 산출물과 블랙보드 상태 파일이 없다.

### 3.2 `verify-project` 현재 구조

- 규칙 정본은 `tools/lib/verify/rules.ts`의 `RULES`(22개: V-S1 ~ V-S8, V-C1 ~ V-C5, V-E1, V-J1 ~ V-J4, V-B1 ~ V-B4)다. `examples/mini-novel/expected.md` 3장 표가 이 목록과 같은지 `verify-project.test.ts`가 대조한다.
- 프로필은 `upstream`(원본 하네스)과 `ported`(`.novel-studio/install.json`이 있음) 두 가지다. 원본에 없는 기록(V-C5, V-B*)은 `upstream`에서 N/A다.
- 진행 기록 파서 `parsePlan`은 `EP\d{3,4}`만 읽는다. smell 진행 기록의 파일 대상(`EPf01`)과 괄호 안 정보(`attempt`, `backup`, `report`)는 읽지 못한다.
- V-B1은 `_status/`의 모든 상태 파일 형식을 본다. smell 그룹(`smell-detect-ep{NNN}`, `smell-rewrite-ep{NNN}`) 상태 파일도 형식 검사는 이미 받는다. V-B2의 기대 그룹 목록(`GOLDEN_GROUPS`)에는 smell 그룹이 없다.

### 3.3 smell 산출물 규약 (검사 대상)

`{WORK_DIR}` = `novel-config.md`의 `project.work_dir`. 정본은 `extensions/skills/smell/SKILL.md`, 역할 정의 2개, tech_stack 5.4다.

| 파일 | 규약 |
|---|---|
| `{W}_workspace/smell/smell_plan.md` | `## 대상` 아래 `- [x] EP{NNN} CLEAN (attempt A, backup ep{NNN}.rK.md)`, `- [x] EP{NNN} RESIDUAL N (attempt 3, backup …)`, `- [ ] EP{NNN} (report <판정>, attempt 1)`, `- [ ] EP{NNN} (backup …)`, `- [ ] EP{NNN}`. `## 파일 대상` 표(`f01` → 경로) |
| `ep{NNN}/diagnosis-{A}.md` (A = 1 ~ 3) | 첫 줄 `# smell-detector 진단 EP{NNN} (attempt {A})`, 다음에 `판정: CLEAN` 또는 `판정: SMELLY` |
| `ep{NNN}/changes-{A}.md` (A = 1 ~ 2) | 첫 줄 `# smell-rewriter 변경 EP{NNN} (attempt {A})` |
| `backup/ep{NNN}.r{K}.md` | 첫 교정 직전 원고 사본. 진행 기록 줄에 파일명이 적힌다 |
| `{W}_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md` | 첫 줄 `# smell-rewriter 응답 (smell-rewrite-ep{NNN}, attempt <N>)`, `<N>`은 상태 파일의 attempt |
| `{W}_workspace/_status/smell-{detect,rewrite}-ep{NNN}.md` | 블랙보드 상태 파일(V-B1 형식) |

- tech_stack 5.4의 진행 기록 예시(`- [x] EP001 CLEAN (attempt 2)`, `- [x] EP002 RESIDUAL 3`)는 SKILL.md의 형식(괄호 안 `backup …`)보다 간략하다. 검사는 SKILL.md 형식을 따른다(Q13).

### 3.4 스모크 입력 후보

| 후보 | 내용 | `verify-project` |
|---|---|---|
| P4 Claude Code L2 샌드박스 `~/novels/ns-sandbox/p4/claude-code-L2/` | 0.1.0 설치본에서 기획 → 설계 → 집필 5화 → 윤문 5화를 완주한 프로젝트. 블랙보드 상태 파일·응답 파일 포함, `verify-project` PASS 22 | polish 산출물을 지우고 다시 polish하면 전 항목을 판정할 수 있다 |
| S3 샌드박스 | 원고 5화·설계·`novel-config.md`만 | V-S1·S4·S6, V-J1·J2, V-B2·B4가 FAIL |
| `examples/mini-novel/_baseline/claude-code/` | 원본 하네스(upstream) 실행. polish 전 원고(`revision/_workspace/ep00N_before_polish.md`)가 있다 | `ported` 상태 파일이 없어 V-B*가 FAIL |

- P4 원고는 polish를 한 번 거친 글이다. S0 표본 조사(`audit/smell-corpus-survey.md`)는 P4 스모크 원고를 표본으로 썼고, 거기서도 카탈로그 항목이 검출되었다.
- P4 Oh My Pi 스모크는 1화 축약이었다(`~/novels/ns-sandbox/p4/oh-my-pi-L2`, EP001만).

### 3.5 개발 머신의 호스트 (2026-12-11 확인)

| 호스트 | CLI | 버전 | 이 Phase의 수준 |
|---|---|---|---|
| Claude Code | `claude` | 2.1.345 | L2 (기본) |
| Pi | `pi` | 1.7.0 | L0 (기본) |
| Oh My Pi | `omp` | 19.4.11 | L2 (기본) |

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다. 고칠 곳은 `extensions/`, `tools/`, `templates/`, `docs/smoke/`, `examples/mini-novel/`, 이 기능의 `specs/`다 | mission 원칙 1, G4 |
| D2 | smell 검사 규칙은 `ported` 프로필에서만 판정한다. `upstream`에서는 N/A다(원본 하네스에 없는 기록) | 3.2 V-C5·V-B* 선례 |
| D3 | `{W}_workspace/smell/`이 없으면 smell 규칙은 모두 N/A다. smell은 선택 단계다 | roadmap S4-T01 DoD, ADR-0020 |
| D4 | 스모크 PASS는 다음을 모두 만족할 때다: 체크리스트 단계 완주, `verify-project` FAIL 0(WARN은 사유 기록), `check --target` FAIL 0, 원고 밖 파일(`WRITING_RULES.md`, `novel-config.md`, 설계 문서) 무변경, S4-T06 보존 위반 0건 | roadmap S4 Exit, mission G3·G6 |
| D5 | 스모크는 저장소 밖 `~/novels/ns-sandbox/s4/<host>-<level>/`에서 하고, 샌드박스는 git 저장소로 단계마다 커밋한다. 사용자 전역 설정·신뢰 상태는 에이전트가 바꾸지 않는다(사용자 확인 항목은 사용자가 한다) | S3 D3, P4 방식 |
| D6 | `docs/smoke/*.md`의 기존 P4 내용은 고치지 않고 smell 절만 더한다 | 기존 기록 보존 |
| D7 | 결함은 확장 정본과 도구에서 고친다. 원인이 core·protocol·호스트 어댑터에 있으면 고치지 않고 알려진 제약으로 기록한 뒤 사용자에게 알린다 | D1, roadmap S4-T07 |
| D8 | 카탈로그(`smell-catalog.md`)를 고치면 R11과 패턴 픽스처 테스트(`smell-fixtures.test.ts`)를 다시 통과해야 하고, 기준값을 바꾸면 근거 수치를 `audit/`에 남긴다 | roadmap S4-T07, ADR-0019 |

## 5. 미결 사항 (사용자 결정 필요)

> 2026-12-11 사용자 결정: Q1 ~ Q13 모두 "추천" 열의 안. 기록: [histories.md](../histories.md) "S4 결정사항".

### 5.1 `verify-project` (S4-T01)

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | 규칙 구성과 ID | (a) 세 규칙: `V-X1` smell 진행 기록(형식, 대상 줄 파싱, 파일 대상 표), `V-X2` 진단 보고서(시도마다 파일, 첫 줄, `판정:` 줄, 진행 기록의 판정과 마지막 보고서 판정 일치), `V-X3` 교정 산출물(백업, 변경 보고서, 응답 파일 첫 줄·attempt, smell 그룹 상태 파일 `done`). `X`는 확장(Extension) 규칙 묶음이다 (b) 한 규칙 `V-X1`에 모두 넣는다 | (a). 실패 원인을 항목 이름만으로 구분할 수 있고, 기존 규칙(V-S/V-J/V-B)처럼 대상 파일 단위로 나뉜다 |
| Q2 | 검사 대상 범위 | (a) `smell_plan.md`에 있는 모든 대상(파일 대상 `f01` 포함). `--episodes`와 무관 (b) `--episodes` 범위의 EP만 | (a). smell은 화 범위를 따로 고르고 파일 대상도 있다 |
| Q3 | 판정 수준 | (a) `[x] … CLEAN` PASS, `[x] … RESIDUAL N` WARN, `[ ] (report …)`는 진단 1을 확인하고 PASS, 괄호 정보 없는 `[ ]`(미완료)는 WARN. 파일 누락, 첫 줄 형식 오류, 백업 누락, 판정 불일치는 FAIL (b) RESIDUAL·미완료도 FAIL | (a). RESIDUAL은 스킬이 정한 정상 종료 상태이고(ADR-0018), 미완료는 중단 상태다. 구조 위반만 FAIL |
| Q4 | 내용 검사 깊이 | (a) 파일 존재, 첫 줄, `판정:` 줄만 본다. 백업과 원고 내용 비교, 변경 보고서 행 검증은 하지 않는다 (b) 백업이 현재 원고와 다른지(교정이 실제로 반영되었는지)도 본다 | (a). tech_stack 8.2의 구조 검사 범위다. 내용 검토는 S4-T06이 맡는다 |

### 5.2 스모크 준비와 실행 (S4-T02 ~ T05)

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q5 | 스모크 입력 | (a) P4 Claude Code L2 샌드박스의 프로젝트 파일(설치 파일, `.git`, `_logs` 제외)을 세 호스트 공통 시드로 복사하고, polish 산출물(`fix_plan.md`, `alive-tracker.md`, `learnings.md`, `07_*`·`08_*`·`09_*` 보고서, `polish-p*` 상태·응답 파일)을 지워 polish 전 상태로 만든다. 호스트마다 새로 `install`한다 (b) S3처럼 원고·설계·`novel-config.md`만 두고, `verify-project`는 smell 규칙과 polish 규칙만 판정한다(나머지 FAIL은 입력 탓으로 기록. roadmap DoD 축소) (c) 호스트마다 자기 P4 샌드박스를 쓴다 | (a). 세 호스트가 같은 원고로 시작해 S4-T06에서 비교할 수 있고, roadmap DoD(`verify-project` 통과)를 줄이지 않는다. (c)는 Oh My Pi가 1화뿐이다 |
| Q6 | 단계와 범위 | (a) 호스트마다 `/ns-smell EP001-EP005 --report` → `/ns-smell EP001-EP005` → 인자 없는 `/ns-smell`(할 일 없음 확인) → `/ns-polish EP001-EP005` (b) (a)와 같되 Oh My Pi는 polish를 EP001만(P4 축약과 같게) | (a). mission G6이 세 호스트 스모크 PASS를 요구하고, 비교 조건이 같아진다 |
| Q7 | 중단 후 재개 확인 | (a) `--report` → 본 실행 전환(진단 1 재사용, SKILL.md 1.1 표)과 인자 없는 재실행은 세 호스트 모두. 강제 중단은 Claude Code에서 한 번: EP003 교정 중 프로세스를 끊고 같은 명령을 다시 보내 `diagnosis-k`·`changes-k` 상태에서 이어 가는지 본다 (b) 강제 중단 없이 (a)의 앞부분만 (c) 세 호스트 모두 강제 중단 | (a). 상태 표의 중간 상태를 한 번은 실측하고 비용은 한 호스트로 제한한다 |
| Q8 | 실행 방식과 모델 | (a) 에이전트가 print 모드로 실행한다(P4 방식: Claude Code `-p --permission-mode bypassPermissions --output-format stream-json`, Pi `-p -a --mode json`, Oh My Pi `-p --mode json`). 호스트 기본 모델(Claude Opus 5.5). 공급자 오류는 한 번 재시도하고 그래도 실패하면 기록한다. 대화형 확인(Claude Code TUI 자동완성)만 사용자가 한다 (b) 사용자가 TUI에서 직접 실행한다 | (a) |
| Q9 | 저장소 사본 범위 | (a) `examples/mini-novel/_smoke/<host>-<level>-smell/`에 `_workspace/smell/` 전체, smell 그룹 상태·응답 파일, smell 직후 원고 5화, polish 후 원고 5화, `verify-project`·`check --target` 출력, `MANIFEST.md`(sha256). 공통 시드는 출처와 sha256만 기록하고 복사하지 않는다 (b) 프로젝트 전체 사본 | (a). 시드는 P4 사본(`_smoke/claude-code-L2/`)과 겹치고 크다 |

### 5.3 품질 검토와 결함 수정 (S4-T06, T07)

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q10 | 교정 품질 검토 방법 | (a) 샌드박스 git으로 smell 직전 커밋과 smell 직후 커밋의 원고 diff를 전부 본다. 수치·고유명사·호칭·대사 화자 변화는 diff에서 기계적으로 뽑아 후보를 만들고 에이전트가 판정한다. `MOBILE`은 바뀐 문단의 줄 수(3줄)와 문장 길이(40자)를 센다. 바꿔치기·사람 흉내는 변경 보고서 행을 모두 읽고 판정한다. 사용자는 호스트마다 EP001 판정을 표본 검토한다 (b) 에이전트 검토만 (c) 표본(화당 10행)만 | (a). 보존 위반 0건이 Exit 조건이라 전수가 필요하고, 사람 눈으로 기준을 한 번 맞춘다 |
| Q11 | 결함 수정 뒤 재검증 범위 | (a) 결함이 난 호스트·화만 같은 절차로 다시 돌린다(새 샌드박스 사본에서). 카탈로그·교정 지침을 고쳤으면 세 호스트 모두 EP001 하나를 다시 돌린다 (b) 고칠 때마다 세 호스트 전체 재스모크 | (a). 전체 재스모크는 화당 최대 5회 호출 × 5화 × 3호스트에 polish까지라 비용이 크다 |
| Q12 | 알려진 제약 기록 위치 | (a) S4에서는 `audit/smell-smoke-results.md`의 "알려진 제약" 절에 모으고, S5-T02가 `docs/hosts/*.md`로 옮긴다 (b) S4에서 바로 `docs/hosts/*.md`에 쓴다 | (a). 사용자 문서는 S5 범위다 |
| Q13 | tech_stack 5.4 진행 기록 예시 | (a) S4-T01에서 SKILL.md 형식으로 정정한다(ADR 없이 정정 메모) (b) 그대로 둔다 | (a). 검사기와 문서가 다른 형식을 가리키지 않게 한다 |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 실행 비용과 시간 (화당 smell 최대 5회 호출 + polish 3그룹 × 5화 × 3호스트) | 스모크가 길어지고 공급자 한도에 걸림 | 단계마다 백그라운드 실행과 로그 확인(P4 D24), 단계 커밋으로 중간에 끊겨도 이어 감, Q11 재검증 범위 제한 |
| 이미 polish한 원고라 검출이 적음 | 교정 경로(백업·교정·재진단)를 못 볼 수 있음 | `--report` 결과에서 SMELLY인 화가 없으면 사용자에게 알리고, 냄새 주입 픽스처 원고 1화를 파일 대상(`/ns-smell <경로>`)으로 추가 실행할지 묻는다 |
| 교정이 보존 대상을 바꿈 | Exit 불충족 | S4-T06 전수 검토, 원인이 지침이면 S4-T07에서 `rewrite-guide.md`·역할 정의를 고치고 재검증 |
| polish가 smell 교정을 되돌리거나 다시 냄새를 넣음 | 두 명령의 관계가 사용자에게 혼란 | polish 후 원고를 `--report`로 한 번 더 진단해 기록만 한다(판정에 쓰지 않음, S6-T03 근거 자료) |
| Claude Code 서브에이전트 쓰기 제한 같은 호스트 정책 변화 | 실행 중단 | S3처럼 원인을 실측으로 좁히고 확장 쪽 회피가 가능하면 고친다(D7) |
| Pi L0 한 세션에 5화 × 5회 역할 연기 | 맥락이 길어져 역할 격리가 흐려짐 | 세션 분할 여부를 체크리스트에 적고(이전 L0 안내와 같게), 판정 역할이 출력 파일을 다시 읽는지 관찰 |
