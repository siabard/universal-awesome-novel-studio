# S3 Requirements — 호스트 노출과 트리거 (Host Exposure)

> 대상 로드맵: [roadmap.md S3](../roadmap.md#s3-호스트-노출과-트리거) (S3-T01, S3-T02)
> 작업 브랜치: `feature/smell-phase-3-host-exposure` (기준: `feature/add-ai-smell-detector` @ `4ae9d69`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) 4장 · [ADR-0016](../decisions/0016-extensions-canonical-source.md), [ADR-0018](../decisions/0018-smell-run-model.md)
> 이전 실측 방법: [p3-host-load.md](../../../archive/2026-11-20-universal/audit/p3-host-load.md) (이전 기능 Phase 3 호스트 로드 실측)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **완료, 병합함** (2026-12-11, 사용자 승인 후 `feature/add-ai-smell-detector`로 fast-forward `d036798`). Q1 ~ Q9 모두 추천안으로 확정. 머지 판정: [validation.md](validation.md) V5.

## 1. 목적

S2까지 만든 smell 스킬이 실제 호스트에서 불리는지 확인한다.

1. 5개 호스트 × 지원 수준 × 모드의 렌더 결과에서 smell 관련 파일을 검토하고 기록한다(S3-T01).
2. Claude Code, Pi, Oh My Pi에서 `/ns-smell`이 로드·확장되고 인자가 전달되는지, 자연어 요청에 smell 스킬이 선택되는지 실측하고 기록한다(S3-T02).

실측에서 결함이 나오면 확장 정본(`extensions/`)을 고친다. `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다. 포크 버전은 `0.1.0` 그대로다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| S3-T01 | 렌더 결과 검토 | `audit/smell-render-review.md`: 호스트·수준·모드별 smell 파일 목록, 인자 토큰 전달 방식, 남은 자리표시자 0건, 기존 명령과의 대조 |
| S3-T02 | 호스트 로드·트리거 실측 | `audit/smell-host-load.md`: Claude Code·Pi·Oh My Pi의 스킬 목록, 명령 확장과 인자, 자연어 트리거, 실행 시작, 자동완성. 결함이 있으면 `extensions/` 수정 |

### 2.2 범위 밖

- smell → polish 완주, `verify-project` 검사, 스모크 체크리스트: S4
- Antigravity·Generic의 실제 실행(호스트 CLI가 이 개발 머신에 없다. 3.3)
- 문서(README, 호스트 가이드): S5

## 3. 컨텍스트 (현재 상태)

### 3.1 S2 결과

- smell 스킬 본문, 역할 2개, 카탈로그·교정 지침, `WRITING_RULES.md` 절이 있다. `ns check` R1 ~ R11, 5개 호스트 설치 검사 I1 ~ I8이 통과한다.
- 노출 파일(tech_stack 4장): Claude Code `.claude/skills/ns-smell/SKILL.md`, Pi `.pi/skills/ns-smell/SKILL.md` + `.pi/prompts/ns-smell.md`, Oh My Pi `.omp/skills/ns-smell/SKILL.md` + `.omp/prompts/ns-smell.md`, Antigravity `.agent/skills/ns-smell/SKILL.md`, Generic `.agents/skills/ns-smell/SKILL.md`.
- 스킬 description에 트리거 문구(AI냄새제거, AI 냄새, 탈AI, 디슬롭, de-slop, smell)가 있다.

### 3.2 이전 실측 방법 (p3-host-load.md)

- Pi·Oh My Pi: `-p --no-session --mode json`과 도구 끔(`-nt`, `--no-tools`)으로 첫 user 메시지를 보면 명령 확장 결과를 모델 답과 무관하게 판정할 수 있다. Pi 스킬 `/skill:<name>`은 인자를 스킬 블록 뒤에 붙인다(`skillArgsToken: null`).
- Claude Code: `claude -p --tools "" --output-format stream-json --verbose`의 `system/init`에 `skills`·`slash_commands`가 나오고, 세션 기록의 `isMeta` user 메시지가 확장된 스킬 본문이다.
- 자동완성은 print 모드로 확인할 수 없어 이전에는 사용자 체크리스트로 넘겼다.
- 샌드박스는 저장소 밖(`~/novels/ns-sandbox/…`)에 두고 `git init` 후 커밋했다. Claude Code print 실행은 `~/.claude/projects/…`에 세션 기록을 남긴다.

### 3.3 개발 머신의 호스트 (2026-12-11 확인)

| 호스트 | CLI | 버전 |
|---|---|---|
| Claude Code | `claude` | 2.1.345 |
| Pi | `pi` | 1.7.0 |
| Oh My Pi | `omp` | 19.4.11 |
| Antigravity | 없음 | — |

이전 실측 때 Oh My Pi는 기본 모델 공급자 한도(429)로 기능 실측을 못 했다.

## 4. 결정 사항 (Decisions)

| ID | 결정 | 근거 |
|---|---|---|
| D1 | `core/`, `port/`, `upstream/`, `protocol/`, `hosts/*/host.json`은 바꾸지 않는다. 고칠 것이 있으면 `extensions/`만 고친다 | G4, ADR-0016 |
| D2 | 명령 확장·스킬 목록 판정은 도구를 끈 실행의 이벤트로 한다(모델 답이 아니라 호스트가 넣은 내용) | p3-host-load.md 방법 |
| D3 | 실측은 저장소 밖 샌드박스에서 하고, 사용자 전역 설정·신뢰 상태를 바꾸지 않는다(실행 단위 옵션만 쓴다) | 이전 실측 원칙 |
| D4 | 자연어 트리거가 동작하지 않는 호스트는 결함이 아니라 알려진 제약으로 기록한다(roadmap DoD). description 문구를 고쳐 나아지면 고친다 | roadmap S3-T02 |

## 5. 미결 사항 (사용자 결정 필요)

> 2026-12-11 사용자 결정: Q1 ~ Q9 모두 "추천" 열의 안. 호스트 CLI 실행을 포함해 바로 착수. 기록: [histories.md](../histories.md) "S3 결정사항".

| ID | 질문 | 선택지 | 추천 |
|---|---|---|---|
| Q1 | 렌더 검토 방법 (S3-T01) | (a) `ns build`로 5개 호스트 × 지원 수준 × stub/copy를 만들고, smell 파일 목록·인자 줄·자리표시자를 표로 기록한다. 호스트마다 대표 조합(기본 수준 stub) 하나는 smell 스텁·명령 파일을 읽어 기존 명령(`ns-polish`)과 줄 단위로 대조한다 (b) 자동 검사 결과(R8, I1 ~ I8)만 인용한다 | (a) |
| Q2 | 실측 샌드박스 | (a) 저장소 밖 `~/novels/ns-sandbox/s3/<host>`: `install --host <h>`한 빈 소설 디렉토리에 mini-novel 기준 원고(`examples/mini-novel/_baseline/claude-code/episode/`)와 `novel-config.md`를 복사하고 `git init` 후 커밋 (b) `/tmp` | (a). 이전 실측과 같은 위치·방식이고 재실행할 수 있다 |
| Q3 | 명령 확장·인자 확인 | (a) 도구를 끈 print 실행으로 `/ns-smell EP001-EP005 --report`가 확장되어 인자가 그대로 들어가는지 이벤트로 판정한다(Claude Code 세션 기록, Pi·Oh My Pi JSON 이벤트). Pi는 `/skill:ns-smell …`도 본다 (b) 도구를 켜고 모델 답으로 판정 | (a). 결정적이고 비용이 작다 |
| Q4 | 자연어 트리거 확인 | (a) "이 화 AI 냄새 빼 줘 (episode/ep001.md)", "AI냄새제거 EP001" 두 요청을 호스트마다 print 모드로 보내고, 스킬을 불러오는 도구 호출(Claude Code `Skill`, Pi·Oh My Pi는 `.…/skills/ns-smell/SKILL.md` 또는 `.novel-studio/skills/smell/SKILL.md` 읽기)이 나오는지 이벤트로 판정한다. 첫 도구 호출을 확인하면 실행을 멈춘다(최대 턴 제한) (b) 모델에게 "어떤 스킬을 쓰겠느냐"고 묻는다 | (a). 실제 선택 행동을 본다 |
| Q5 | "실행 시작" 확인 (S3 Exit) | (a) 도구를 켜고 `/ns-smell EP001 --report`를 보내, 오케스트레이터가 `.novel-studio/skills/smell/SKILL.md`를 읽고 진단 역할 호출(작업 지시 파일 또는 서브에이전트 호출, L0는 `[역할 시작] smell-detector`)에 들어가는지까지 본다. 턴 수를 제한해 완주는 하지 않는다(S4) (b) 완주까지 본다 | (a). 완주와 산출물 검사는 S4 스모크 범위다 |
| Q6 | 자동완성 확인 | (a) 내가 PTY에서 각 호스트 TUI를 띄워 `/ns-sm`을 입력하고 화면의 자동완성 목록을 기록한다. 화면을 읽을 수 없는 호스트는 사용자 확인으로 넘긴다 (b) 처음부터 사용자 체크리스트로 넘긴다 | (a) |
| Q7 | Antigravity·Generic | (a) S3-T01 렌더 검토와 설치 검사만 하고, 실행 실측은 CLI가 없어 하지 않았다고 기록한다 (b) Antigravity를 설치해 실측한다 | (a). roadmap S3-T02 대상이 세 호스트다 |
| Q8 | 모델·비용 | (a) 각 호스트의 기본 모델을 쓴다. 공급자 오류(한도, 인증)로 실행하지 못하면 재시도하지 않고 오류를 기록한다 (b) 특정 모델을 지정한다 | (a) |
| Q9 | 실측에서 결함이 나올 때 | (a) `extensions/`(스킬 description, 스텁에 영향을 주는 frontmatter, 본문 문구)를 고치고 같은 실측을 다시 한다. 호스트 어댑터 쪽 결함이면 고치지 않고 기록한 뒤 사용자에게 알린다(D1) (b) 기록만 한다 | (a) |

## 6. 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 자연어 트리거가 모델 판단에 달림 | 실행마다 결과가 다를 수 있음 | 요청 두 개 × 호스트를 기록하고, 결과가 갈리면 한 번 더 실행해 둘 다 적는다 |
| 공급자 한도·인증 오류 | 실측 불가 | Q8. 오류를 그대로 기록하고 남은 확인을 S4로 넘긴다 |
| print 실행이 사용자 환경에 기록을 남김 | 세션 기록 누적 | 남은 경로를 실측 기록에 적는다(이전 실측 2.3 방식) |
| 도구를 켠 실행이 원고를 고침 | 샌드박스 원고 변경 | `--report`만 쓰고, 샌드박스가 git 저장소라 `git status`로 확인한다 |
