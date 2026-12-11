---
name: smell
description: "윤문 전 AI 냄새 제거 스킬. 한국어 웹소설 원고에서 AI가 쓴 글의 어휘·문장 구조·톤·구두점 습관을 진단하고 걷어 낸다. '/ns-smell', '/ns-smell EP001', '/ns-smell EP001-EP005', '/ns-smell {파일 경로}', '/ns-smell ... --report', '/ns-smell EP001 --redo'로 실행. 'AI냄새제거', 'AI 냄새', '탈AI', '디슬롭', 'de-slop', 'smell' 모두 이 스킬을 트리거한다."
---

# Smell — AI 냄새 진단·제거 오케스트레이터

> **실행 전 안내** (이 설치의 능력 수준: L1)
>
> - 아래의 "역할 호출" 구간은 능력 수준 L1에 맞게 렌더링되어 있다. 호출 규약: `.novel-studio/protocol/invocation.md`, 블랙보드: `.novel-studio/protocol/blackboard.md`.

원고 한 화마다 **진단 → 교정 → 재진단**을 돌려 AI가 쓴 글의 습관을 걷어 낸다. 진단은 smell-detector, 교정은 smell-rewriter가 맡는다. 무엇을 검출하는지는 카탈로그(`.novel-studio/skills/smell/references/smell-catalog.md`), 어떻게 고치는지는 교정 지침(`.novel-studio/skills/smell/references/rewrite-guide.md`)이 정한다.

`/ns-polish` 전에 쓰는 선택 단계다. polish와 따로 돈다. `novel-config.md`가 없어도, 설계 없이 쓴 원고에도 쓸 수 있다.

## 실행 방법

```
/ns-smell                          ← 진행 기록에서 아직 끝나지 않은 에피소드 전부
/ns-smell EP001                    ← 한 화
/ns-smell EP001-EP005              ← 범위
/ns-smell <파일 경로>              ← 하네스 산출물이 아닌 원고 파일 하나
/ns-smell {프로젝트명} EP001       ← 프로젝트 지정
/ns-smell ... --report             ← 진단만 하고 원고는 고치지 않는다
/ns-smell EP001 --redo             ← 이미 끝낸 대상을 처음부터 다시 한다 (--report와 함께 쓸 수 있다)
```

같은 명령을 다시 보내면 끊긴 곳부터 이어 간다. 이미 끝낸(`[x]`) 대상은 `--redo` 없이는 다시 하지 않는다.

## 산출물

```
{WORK_DIR}/_workspace/smell/
├── smell_plan.md            # 진행 기록
├── backup/ep{NNN}.r{K}.md   # 교정 전 원고
└── ep{NNN}/
    ├── diagnosis-{A}.md     # 진단 보고서 (A = 진단 시도 번호 1 ~ 3)
    ├── changes-{A}.md       # 변경 보고서 (A = 교정 시도 번호 1 ~ 2)
    └── prev-{K}/            # --redo 전의 보고서와 그룹 기록 (K = 1, 2, …)
```

## Step 0: 초기화

1. **프로젝트와 경로**
   - 인자에 프로젝트명이 있으면 그 디렉토리를, 없으면 현재 디렉토리를 프로젝트 디렉토리로 한다.
   - 프로젝트 디렉토리에 `novel-config.md`가 있으면 읽는다.
     - `{EPISODE_DIR}` = `project.episode_dir`, `{WORK_DIR}` = `project.work_dir`
     - `{WRITING_RULES}` = 설정문서 매핑의 `writing_rules` (기본값 `WRITING_RULES.md`. 없고 `CLAUDE.md`만 있으면 `CLAUDE.md`를 읽기 전용으로 쓴다)
     - `{CHAR_DETAIL}` = 설정문서 매핑의 `character_detail` (있으면. 보이스표·호칭표)
     - `{GUARDRAILS}` = "보존 가드레일" 절 (있으면)
   - `novel-config.md`가 없으면 `{WORK_DIR}`는 프로젝트 디렉토리, `{WRITING_RULES}`는 `WRITING_RULES.md`(있으면)이고, 에피소드 인자(`EP001`)는 받지 않는다. 파일 경로 인자만 받는다. 에피소드 인자가 오면 "novel-config.md가 없어 에피소드 번호로 원고를 찾을 수 없다. 원고 파일 경로를 주면 진단한다"고 알리고 멈춘다.
   - `novel-config.md` 필수 필드 검증은 하지 않는다.
2. **작품별 규칙 확인**
   - `{WRITING_RULES}`에 `## AI 냄새 예외·추가 규칙` 절이 있는지 본다.
   - 없으면 카탈로그 기본값으로 진행하고, 사용자에게 한 번만 이렇게 알린다. 파일은 고치지 않는다.

     ```
     [안내] WRITING_RULES.md에 "AI 냄새 예외·추가 규칙" 절이 없어 카탈로그 기본값으로 진단한다.
     작품에서 일부러 쓰는 표현을 검출에서 빼려면 아래 절을 WRITING_RULES.md에 붙여 넣고 채운다.

     ## AI 냄새 예외·추가 규칙

     /ns-smell이 쓰는 규칙이다. 한 줄에 하나씩 적는다.

     - 허용: <항목 ID 또는 표현> | <범위: 서술, 대사, 전체, 캐릭터 이름> | <이유>
     - 추가: <표현 또는 패턴> | <등급> | <교정 방향>
     - 등급: <항목 ID> | <새 등급>
     ```

3. **진행 기록** `{WORK_DIR}/_workspace/smell/smell_plan.md`를 읽는다. 없으면 만든다.

   ```markdown
   # smell 진행 기록

   ## 대상

   - [x] EP001 CLEAN (attempt 2, backup ep001.r1.md)
   - [x] EP002 RESIDUAL 3 (attempt 3, backup ep002.r1.md)
   - [ ] EP003 (backup ep003.r1.md)
   - [ ] EP004 (report SMELLY, attempt 1)
   - [ ] EPf01

   ## 파일 대상

   | 번호 | 경로 |
   |---|---|
   | f01 | drafts/외전-1.md |
   ```

   - `[x]`는 이 스킬이 끝낸 대상이다. `CLEAN`이면 판정과 마지막 진단 시도, `RESIDUAL N`이면 세 번째 진단에도 남은 검출 수를 적는다.
   - 백업을 만들면 그 파일명을 괄호 안에 적는다. `--report`로 진단만 했으면 `[ ]`로 두고 `report <판정>`을 적는다.
4. **대상 결정**
   - `EP{NNN}`, `EP{NNN}-EP{MMM}`: 그 화들. 원고는 `{EPISODE_DIR}/ep{NNN}.md`다. 없는 화는 건너뛰고 알린다.
   - `<파일 경로>`: "파일 대상" 표에 같은 경로가 있으면 그 번호를, 없으면 `f01`, `f02`… 중 쓰지 않은 가장 작은 번호를 붙여 표에 더한다. 이 대상의 `{NNN}`은 그 번호(`f01`)이고 원고는 그 경로다.
   - 인자 없음: 진행 기록의 `[ ]` 대상 전부. 진행 기록이 비어 있으면 `{EPISODE_DIR}`의 `ep*.md` 전부를 번호 순으로 진행 기록에 넣는다(`novel-config.md`가 없으면 파일 경로를 달라고 알리고 멈춘다).
   - 이미 `[x]`인 대상을 인자로 지정했는데 `--redo`가 없으면 그 대상은 건너뛰고 "EP{NNN}은 이미 끝났다({판정}). 다시 하려면 `--redo`를 붙인다"고 알린다. 중단 뒤 같은 명령을 다시 보내면 끝낸 대상은 그대로 두고 남은 대상부터 이어 간다.
   - `--redo`는 인자로 지정한 대상에만 쓴다(인자 없이 `--redo`만 오면 대상을 달라고 알리고 멈춘다). 지정한 대상이 진행 기록에 있으면 처음부터(진단 시도 1) 다시 하기 전에 다음을 한다.
     1. `{WORK_DIR}/_workspace/smell/ep{NNN}/`의 `diagnosis-*.md`, `changes-*.md`와 그룹 기록(`{WORK_DIR}/_workspace/_status/smell-detect-ep{NNN}.md`, `{WORK_DIR}/_workspace/_status/smell-rewrite-ep{NNN}.md`, `{WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`)을 `ep{NNN}/prev-{K}/`로 옮긴다. `K`는 쓰이지 않은 가장 작은 양의 정수다. 지우지 않는다.
     2. 진행 기록의 그 줄을 `[ ]`로 되돌린다. 적혀 있던 백업은 그대로 남긴다(`- [ ] EP{NNN} (backup ep{NNN}.r1.md)`). 그 백업이 이 스킬이 처음 고치기 전 원고이므로 새 백업을 만들지 않는다(1.3).
   - 진행 기록에 없는 대상은 `[ ]`로 더한다.
   - 대상마다 `{MANUSCRIPT}` = 원고 경로로 정한다.

## Step 1: 에피소드 루프

대상을 진행 기록 순서대로 하나씩 처리한다. 한 대상을 마치면 사용자 입력을 기다리지 않고 다음 대상으로 간다.

### 1.1 상태 판단 (매 대상, 재개 포함)

`{WORK_DIR}/_workspace/smell/ep{NNN}/`의 파일로 어디서 이어 갈지 정한다. 그룹 상태 파일(`_workspace/_status/`)이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙도 따른다.

| 있는 파일 | 다음 단계 |
|---|---|
| 없음 | 진단 시도 1 |
| `diagnosis-k`까지, `changes-(k-1)`까지 | 마지막 보고서의 판정이 `CLEAN`이거나 k = 3이면 1.5 기록. 아니면 1.3 교정 시도 k |
| `diagnosis-k`까지, `changes-k`까지 | 진단 시도 k+1 |

`--report`면 진단 시도 1만 하고 1.5로 간다.

### 1.2 진단

`{A}` = 진단 시도 번호(1 ~ 3), `{PREV_EPISODE}` = `{EPISODE_DIR}/ep{NNN-1}.md`(에피소드 대상이고 파일이 있을 때만. 없으면 "없음")로 채운다.

<!-- ns-invoke group=smell-detect-ep{NNN} mode=sequential level=L1 -->
**역할 호출 `smell-detect-ep{NNN}`** (mode `sequential`, 역할 1개: `smell-detector`. 능력 수준 L1)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/smell-detect-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 하나씩 실행한다. 역할마다 작업 지시 전체를 그 역할의 작업 지시 파일에 쓰고(1단계에서 채운 값으로), 아래 명령 중 그 역할의 줄을 bash 도구로 실행한다. 명령 안의 경로도 1단계에서 채운 값으로 바꾼다. 실행 전에 사용자에게 `[진행] <role> 실행 중이다. 끝날 때까지 출력이 없다.`를 출력한다.

   ```bash
   pi -p --no-session --model anthropic/test-model @"{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/smell-detector.md" > "{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/smell-detector.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/smell-detector.exit"
   ```

   실행 기록은 `{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/<role>.log`, 종료 코드는 `{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/<role>.exit`에 남는다.
4. **완료 확인.** 역할 명령이 끝날 때마다 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 출력 파일이 모두 있고 비어 있지 않으며 `.exit`의 값이 `0`이면 `done`, 아니면 `failed`로 상태를 고친다. `failed`이면 종료 코드와 `.log`의 마지막 몇 줄을 사유로 `updated:` 줄에 적는다. 그다음 역할로 간다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `smell-detector`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/smell-detector.md`, 출력: `{WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/smell-detector.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

원고 {MANUSCRIPT}(EP{NNN})를 AI 냄새 카탈로그에 따라 진단한다. 진단 시도 {A}회차다.
원고를 고치지 않는다.

작품별 규칙 (있는 파일만 읽는다):
- {WRITING_RULES} — "AI 냄새 예외·추가 규칙" 절, "캐릭터 보이스표" 절
- {CHAR_DETAIL} — 캐릭터 보이스표 (지정되었을 때)
- 보존 가드레일: {GUARDRAILS}
- 직전 화(SM-C06 판정용): {PREV_EPISODE}

역할 정의의 절차대로 count 항목은 검색 카운트, screen 항목은 내용 검색으로 후보를 얻고,
judge 항목은 원고를 읽고 판정한다. 첫 줄이 "# smell-detector 진단 EP{NNN} (attempt {A})"인 보고서를 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md
[읽을 파일] 작업을 시작하기 전에 아래 파일을 읽는다.
- .novel-studio/skills/smell/references/smell-catalog.md
```
<!-- /ns-invoke -->

### 1.3 교정

진단 보고서의 판정이 `SMELLY`이고 `--report`가 아닐 때만 한다. `{A}` = 교정 시도 번호(1 ~ 2)이고, 직전 진단 시도 번호와 같다.

1. **백업 (교정 시도 1 직전에 한 번).** 진행 기록의 이 대상 줄에 백업이 적혀 있지 않으면 `{MANUSCRIPT}`를 `{WORK_DIR}/_workspace/smell/backup/ep{NNN}.r{K}.md`로 그대로 복사하고(파일 읽기 후 파일 쓰기. 내용을 한 글자도 바꾸지 않는다) 진행 기록에 적는다. `K`는 그 디렉토리에서 쓰이지 않은 가장 작은 양의 정수다. 이미 있는 백업 파일은 덮어쓰지 않는다.
2. 교정 그룹을 실행한다.

<!-- ns-invoke group=smell-rewrite-ep{NNN} mode=sequential level=L1 -->
**역할 호출 `smell-rewrite-ep{NNN}`** (mode `sequential`, 역할 1개: `smell-rewriter`. 능력 수준 L1)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/smell-rewrite-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 하나씩 실행한다. 역할마다 작업 지시 전체를 그 역할의 작업 지시 파일에 쓰고(1단계에서 채운 값으로), 아래 명령 중 그 역할의 줄을 bash 도구로 실행한다. 명령 안의 경로도 1단계에서 채운 값으로 바꾼다. 실행 전에 사용자에게 `[진행] <role> 실행 중이다. 끝날 때까지 출력이 없다.`를 출력한다.

   ```bash
   pi -p --no-session --model anthropic/test-model @"{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/smell-rewriter.md" > "{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/smell-rewriter.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/smell-rewriter.exit"
   ```

   실행 기록은 `{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/<role>.log`, 종료 코드는 `{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/<role>.exit`에 남는다.
4. **완료 확인.** 역할 명령이 끝날 때마다 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 출력 파일이 모두 있고 비어 있지 않으며 `.exit`의 값이 `0`이면 `done`, 아니면 `failed`로 상태를 고친다. `failed`이면 종료 코드와 `.log`의 마지막 몇 줄을 사유로 `updated:` 줄에 적는다. 그다음 역할로 간다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `smell-rewriter`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/smell-rewrite-ep{NNN}/smell-rewriter.md`, 출력: `{WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md`, `{WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/smell-rewriter.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

진단 보고서 {WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md의 검출 위치만
원고 {MANUSCRIPT}(EP{NNN})에서 교정 지침에 따라 고친다. 교정 시도 {A}회차다.
원고는 파일 수정 능력으로 해당 줄만 고치고, 원고 밖의 파일은 고치지 않는다.

작품별 규칙 (있는 파일만 읽는다):
- {WRITING_RULES} — 캐릭터 보이스표, 호칭표, 비언어 태그표
- {CHAR_DETAIL} — 보이스표·호칭표 (지정되었을 때)
- 보존 가드레일: {GUARDRAILS}

변경 보고서(첫 줄 "# smell-rewriter 변경 EP{NNN} (attempt {A})")와 응답 파일을 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md
- {WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md
[읽을 파일] 작업을 시작하기 전에 아래 파일을 읽는다.
- .novel-studio/skills/smell/references/rewrite-guide.md
- .novel-studio/skills/smell/references/smell-catalog.md
- {WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# smell-rewriter 응답 (smell-rewrite-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->

3. 응답 파일과 변경 보고서를 확인한 뒤 1.2 진단으로 돌아간다(진단 시도 `{A}+1`).

### 1.4 반복 한도

- 교정은 대상마다 최대 2회다. 진단 시도 3의 판정이 `SMELLY`여도 더 고치지 않는다. 남은 검출은 잔여(RESIDUAL)로 기록한다.
- 진단 시도 2나 3의 검출이 직전 진단보다 늘었으면 그 사실을 1.5의 요약에 적는다. 원고를 백업으로 되돌리지는 않는다(되돌릴지는 작가가 정한다).

### 1.5 기록

진행 기록의 이 대상 줄을 고친다.

- `CLEAN`: `- [x] EP{NNN} CLEAN (attempt {A}, backup …)` (교정이 없었으면 backup을 적지 않는다)
- 진단 시도 3이 `SMELLY`: `- [x] EP{NNN} RESIDUAL {MAJOR+MINOR 건수} (attempt 3, backup …)`
- `--report`: `- [ ] EP{NNN} (report {판정}, attempt 1)`

그리고 대상 하나의 결과를 한 줄로 알린다: 대상, 판정, 진단 시도 수, 교정 건수, 백업 파일.

## Step 2: 마무리

모든 대상을 마치면 결과 표(대상, 판정, 남은 검출, 백업)를 보여 주고 다음을 안내한다. 이미 끝나 건너뛴 대상도 표에 "건너뜀(이미 끝남)"으로 적는다.

- 교정을 했으면: "AI 냄새 제거를 마쳤다. 다음 단계는 `/ns-polish`다. 교정 전 원고는 `_workspace/smell/backup/`에 있다."
- `--report`였으면: "진단만 했다. 원고를 고치려면 `--report` 없이 다시 실행한다."
- `RESIDUAL`이 있으면: 남은 검출은 진단 보고서에 있고, 작품에서 일부러 쓰는 표현이면 `WRITING_RULES.md`의 예외 규칙 절에 `허용:`으로 적으면 다음 진단에서 빠진다고 알린다.

## 에러 처리

- 역할의 출력 파일이 없거나 첫 줄 형식이 다르면 `.novel-studio/protocol/blackboard.md` 4.2를 따라 그 그룹을 한 번 다시 실행한다. 또 실패하면 그 대상을 `[ ]`로 두고 이유를 알린 뒤 다음 대상으로 간다.
- 원고 파일이 없으면 그 대상을 건너뛰고 알린다.

## 하지 않는 일

- 원고 밖의 파일(`WRITING_RULES.md`, `novel-config.md`, 설정 문서)을 고치지 않는다.
- 백업을 지우거나 덮어쓰지 않는다.
- polish의 진행 기록(`fix_plan.md`)과 산출물을 건드리지 않는다.
