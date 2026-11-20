# RUNBOOK — Claude Code 회귀 기준선 (P0-T06)

> 목적: **원본 하네스를 수정 없이** Claude Code에서 실행해, 이후 포팅 결과와 비교할 5화 기준선을 만든다.
> 근거: [Phase 0 plan 그룹 7](../../../../specs/2026-11-20-phase-0-restructure-audit/plan.md) · [mini-scale-analysis](../../../../specs/audit/mini-scale-analysis.md) · [host-capabilities H-05](../../../../specs/audit/host-capabilities.md)
> 실행자: 사용자 (Claude Code 대화형). 기록 양식: [RUN_LOG.md](RUN_LOG.md)

## 0. 한눈에 보기

```
[준비] 샌드박스 폴더 -> Claude Code 실행 (원본 플러그인, opus 5.5, effort medium)
[0단계] TeamCreate 사전 점검
[1단계] /novel-studio:propose       기획안 3개 -> 1개 선택
[2단계] /novel-studio:design-big    부트스트랩, 캐릭터시트, 플롯훅가이드, novel-config.md
[3단계] novel-config.md 검토        3개 항목 확인
[4단계] /novel-studio:design-small  EP001~EP025 세부 설계
[5단계] /novel-studio:create        EP001~EP005 집필
[6단계] /novel-studio:polish start  EP001~EP005 윤문
[마무리] 에이전트에게 완료를 알림 -> 에이전트가 산출물 수집과 해시 기록
```

- 단계마다 끝나면 `/export`로 대화를 저장하고 RUN_LOG.md에 관찰 내용을 적는다.
- 오래 걸린다. 단계 사이에 쉬어도 된다. 산출물은 모두 파일로 남으므로 중단 후 이어 할 수 있다.

## 1. 고정 조건

| 항목 | 값 |
|---|---|
| 원본 | `upstream/awesome-novel-studio` @ `bb720652a3ef0aadebe731309a4bc8d21a686aa4` (v1.1.0). 수정하지 않는다 |
| 호스트 | Claude Code 2.1.322 (다른 버전이면 RUN_LOG에 기록) |
| 모델 | `claude-opus-5-5`, effort `medium` |
| 실험 플래그 | `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` (원본 design-big·small이 에이전트 팀을 전제하므로 켠다) |
| 실행 폴더 | `~/novels/ns-sandbox/baseline-claude/` (저장소 밖) |
| 입력 | 장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다" |
| 경로 | propose -> design-big -> design-small(EP001-EP025) -> create(EP001-EP005) -> polish |

스킬 이름: 원본을 `--plugin-dir`로 불러오면 스킬에 `novel-studio:` 접두사가 붙는다(2026-11-20 확인). 아래 명령은 모두 이 이름을 쓴다. 자동완성에 `/propose`처럼 접두사 없는 이름이 보이면 그것을 써도 되며, 어느 쪽을 썼는지 RUN_LOG에 적는다.

## 2. 준비

터미널에서 아래를 그대로 실행한다.

```sh
# 1) 샌드박스 폴더 (이미 있으면 비어 있는지 확인)
mkdir -p ~/novels/ns-sandbox/baseline-claude
cd ~/novels/ns-sandbox/baseline-claude
ls -A                      # 아무것도 없어야 한다
mkdir -p _logs             # /export 저장용

# 2) 버전 기록용
claude --version

# 3) Claude Code 실행 (원본 플러그인, 모델, effort, 실험 플래그)
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude \
  --plugin-dir /Users/siabard/project/novel_writing/awesome-novel-studio/upstream/awesome-novel-studio \
  --model claude-opus-5-5 \
  --effort medium
```

- 폴더 신뢰 여부를 물으면 신뢰를 선택한다.
- 권한 승인: 파일 읽기·쓰기·검색 승인 요청이 자주 뜬다. 이 폴더에서만 쓰는 세션이므로, 승인 창에서 "이 세션 동안 항상 허용" 계열 선택지를 고르면 편하다. 승인 방식을 바꿨다면 RUN_LOG에 적는다.
- 세션을 다시 시작해야 할 때는 3)의 명령을 그대로 다시 쓴다(같은 폴더에서).

## 3. 단계별 절차

### 0단계. TeamCreate 사전 점검 (H-05, Q10)

Claude Code 프롬프트에 그대로 입력한다.

```
ToolSearch 도구만 사용해서 TeamCreate, SendMessage, TaskCreate, TaskGet, TeamDelete, WebSearch, WebFetch 도구가 각각 존재하는지 확인하고, 이름별로 있음/없음 표로만 답해 줘. 다른 도구는 쓰지 마.
```

- 응답 표를 RUN_LOG "0단계"에 옮긴다.
- **결과와 관계없이 다음 단계로 진행한다.** `TeamCreate`가 없으면 2단계와 4단계에서 Claude가 다른 방식(예: Agent 도구로 순차 실행)으로 진행할 것이다. 그 모습을 관찰해 기록하는 것이 이번 기준선의 일부다.
- 점검이 끝나면 `/clear`로 대화를 비운다.

### 1단계. 기획안 생성 (`/novel-studio:propose`)

입력:

```
/novel-studio:propose 장르는 회귀 + 전문가물, 타겟 플랫폼은 문피아, 컨셉 키워드는 "회귀한 지방 소도시 약사가 동네 약국을 살린다"입니다.
```

진행 중 질문이 오면 아래 원칙으로 답한다.
- 장르, 플랫폼, 컨셉을 다시 물으면 위 입력과 같은 값으로 답한다.
- 추가 취향(분위기, 주인공 성별·나이 등)을 물으면 "추천하는 대로 정해 주세요"라고 답한다. 직접 정했다면 그 내용을 RUN_LOG에 적는다.
- 자동 리서치(웹 검색)가 진행된다. 기다린다.

**기획안 선택 기준** (3개 안이 나오면):
1. 컨셉 키워드("회귀한 지방 소도시 약사가 동네 약국을 살린다")와 가장 직접적으로 일치하는 안을 고른다.
2. 판단이 어려우면 1번 안을 고른다.
3. 고른 안 번호, 제목, 고른 이유 한 줄을 RUN_LOG에 적는다.

작품 가제를 확인하면 제안된 가제를 그대로 승인한다(가제를 바꿨다면 RUN_LOG에 기록).

끝나면:
- 프로젝트 폴더에 `{작품가제}_제안서.md`가 생겼는지 확인한다 (`ls`는 Claude에게 시켜도 되고 터미널에서 해도 된다).
- `/export _logs/01-propose.md`
- 다음 단계로 큰 설계를 시작하겠냐고 물으면, **같은 대화에서 "예"라고 답해 2단계로 바로 넘어간다**(원본 흐름이 제안서 경로를 넘겨준다). 묻지 않으면 2단계 입력을 직접 쓴다.

### 2단계. 큰 설계 (`/novel-studio:design-big`)

1단계에서 이어지지 않았다면 입력:

```
/novel-studio:design-big 프로젝트 루트의 제안서({작품가제}_제안서.md)를 기반으로 큰 설계를 진행해 주세요.
```

- Phase 1에서 컨셉, 방향을 확인하면 제안서 내용대로 승인한다.
- 자동 리서치, 팀 구성(또는 대체 방식), 부트스트랩, 캐릭터시트, 플롯훅가이드 작성이 이어진다. 시간이 가장 오래 걸리는 단계다.
- **관찰 포인트 (RUN_LOG에 기록)**
  - 팀을 만들었는가 (`TeamCreate` 사용) 아니면 다른 방식으로 진행했는가
  - 오류 메시지나 재시도가 있었는가
  - 최종 안내에 생성 문서 목록과 `novel-config.md` 생성 안내가 나왔는가
- 끝나면 `/export _logs/02-design-big.md`, 그다음 `/clear`.

### 3단계. `novel-config.md` 검토

Claude에게 입력:

```
novel-config.md를 읽고 다음 세 가지만 확인해서 표로 답해 줘. 파일은 수정하지 마.
1) project.target_platform 값이 정확히 "문피아"인가
2) EP 범위별 설정문서 표에 EP001~EP005를 포함하는 행이 있고, 행끼리 범위가 겹치지 않는가
3) 공통 문서 표의 경로에 있는 파일이 실제로 존재하는가
```

- 셋 다 "예"면 다음 단계로 간다.
- 하나라도 "아니오"면 **수정하지 말고** 응답을 RUN_LOG에 기록한 뒤 에이전트(이 프로젝트 담당)에게 알린다. 원본이 만든 결과를 고칠지는 함께 정한다.
- `/clear`

### 4단계. 작은 설계 (`/novel-studio:design-small`)

입력:

```
/novel-studio:design-small 1~25화(EP001~EP025) 구간의 작은 설계를 진행해 주세요.
```

- 아크 경계와 맞지 않는다며 구간 조정을 제안하면 **제안을 받아들이고**, 제안 내용을 RUN_LOG에 적는다. 단 조정된 구간이 EP001~EP005를 포함해야 한다. 포함하지 않으면 EP001부터 시작하는 구간으로 해 달라고 답한다.
- 아크 개요 확인을 요청하면 승인한다.
- 관찰 포인트는 2단계와 같다 (팀 사용 여부, 오류).
- 끝나면 `novel-config.md`의 EP 범위 표에 세부 플롯 가이드 경로가 추가되었는지 Claude에게 확인시킨다(파일 수정 금지). 결과를 RUN_LOG에 적는다.
- `/export _logs/04-design-small.md`, `/clear`

### 5단계. 집필 (`/novel-studio:create`)

입력:

```
/novel-studio:create EP001-EP005
```

- 범위를 반드시 지정한다(지정하지 않으면 1화만 쓴다).
- 화마다 설계, 연속성 수집, 집필, 품질 검증(PASS/REWRITE, 최대 2회 재작성)이 반복된다.
- **관찰 포인트**: 화별 판정 결과(PASS 또는 REWRITE 횟수), 최종 글자수가 출력되면 그 값, 오류.
- 중간에 멈추면 `/novel-studio:create EP00N-EP005`(멈춘 화부터)로 이어 한다. 이어 했다면 RUN_LOG에 적는다.
- 끝나면 `episode/ep001.md` ~ `ep005.md`가 있는지 확인한다.
- `/export _logs/05-create.md`, `/clear`

### 6단계. 윤문 (`/novel-studio:polish`)

입력:

```
/novel-studio:polish start
```

- EP001부터 자동으로 이어서 윤문한다. `revision/fix_plan.md`의 모든 항목이 `[x]`가 되면 끝난다.
- **관찰 포인트**: 화별 리뷰 판정(PASS/REVISE), 오류, 중단 여부.
- 중간에 멈추면 `/novel-studio:polish`(인자 없이)로 다시 실행하면 미완료 화부터 이어간다.
- 끝나면 `/export _logs/06-polish.md`. 세션을 종료한다(`/exit`).

## 4. 마무리 (사용자 -> 에이전트)

1. RUN_LOG.md의 남은 칸을 채운다(종료 시각, 총평).
2. 이 프로젝트 담당 에이전트에게 "기준선 완료"라고 알린다.
3. 에이전트가 할 일 (사용자는 하지 않아도 된다):
   - `~/novels/ns-sandbox/baseline-claude/`에서 `novel-config.md`, `design/`, `episode/`, `revision/`, `_workspace/`, `_logs/`, 제안서를 이 디렉토리로 복사
   - `MANIFEST.md`(파일 목록, 크기, SHA-256) 생성
   - validation V6 검사와 커밋

## 5. 문제가 생겼을 때

| 증상 | 대처 |
|---|---|
| `/novel-studio:...` 명령이 없다고 나옴 | Claude Code를 2장 3)의 명령으로 다시 실행했는지 확인한다(`--plugin-dir` 경로). `/help`에서 `novel-studio` 항목을 찾는다 |
| 같은 승인 요청이 계속 뜸 | "항상 허용" 선택지를 고른다. 그래도 반복되면 RUN_LOG에 기록하고 진행한다 |
| 팀 생성 실패, "No task found" 등 팀 관련 오류 | 그대로 두고 Claude가 어떻게 이어 가는지 본다. 완전히 멈추면 오류 문구를 RUN_LOG에 복사하고 에이전트에게 알린다 (Q10) |
| 컨텍스트가 길어져 응답이 느려지거나 자동 압축 알림이 뜸 | 진행 중인 단계는 끝까지 둔다. 단계가 끝난 뒤 `/clear` |
| 웹 검색이 실패하거나 결과가 빈약함 | 그대로 진행한다. RUN_LOG에 "리서치 이상"으로 기록 |
| 설계 단계에서 질문이 너무 많음 | 1단계의 답변 원칙("추천하는 대로")을 따른다 |
| `/export _logs/...` 형식이 받아들여지지 않음 | `/export`만 입력하고 나오는 메뉴에서 파일로 저장을 고른 뒤, 파일명을 `_logs/0N-단계.md`로 지정한다. 그것도 안 되면 저장하지 않고 RUN_LOG에 "export 불가"로 적는다 |
| 원본을 고치고 싶어지는 결함 발견 | 고치지 않는다(기준선은 원본 그대로여야 함). RUN_LOG의 "이상 사항"에 적는다 |
