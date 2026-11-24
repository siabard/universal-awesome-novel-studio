# 스냅샷: replies (호스트 testproc)

## L0

<!-- ns-invoke group=fx-p3-ep{NNN} mode=sequential level=L0 -->
**역할 호출 `fx-p3-ep{NNN}`** (mode `sequential`, 역할 1개: `quality-verifier`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{REWRITE_WORK_DIR}/_workspace/_status/fx-p3-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 fx-p3-ep{NNN}, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
   2. 작업 지시의 첫 문단(`[역할 정의]`)대로 역할 파일을 읽는다. 이 대화에서 같은 역할 파일을 앞서 읽었어도 역할을 시작할 때마다 다시 읽는다. 지금부터 종료 선언까지는 그 역할의 지침과 작업 지시만 따른다.
   3. 작업 지시를 수행한다. 작업 지시와 `[읽을 파일]`이 지정한 파일만 읽는다. 이 대화에서 앞서 읽은 내용이나 다른 역할로서 내린 판단을 근거로 쓰지 않는다.
   4. `[출력]`의 파일을 모두 쓴다.
   5. `[역할 종료] <role> -> <출력 경로 목록>`을 출력한다.
4. **완료 확인.** 역할 종료 선언 뒤 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 그다음 역할은 블랙보드 파일만 근거로 삼는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `quality-verifier`** (REWRITE 모드) -> 출력: `{REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/quality-verifier.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}의 재작성 결과를 검증하라. (REWRITE 모드)
[Rewrite Execution Report]
{episode-rewriter 출력}
Verification Report 형식으로 PASS/REWRITE 판정.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# quality-verifier 응답 (fx-p3-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->

## L1

<!-- ns-invoke group=fx-p3-ep{NNN} mode=sequential level=L1 -->
**역할 호출 `fx-p3-ep{NNN}`** (mode `sequential`, 역할 1개: `quality-verifier`. 능력 수준 L1)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{REWRITE_WORK_DIR}/_workspace/_status/fx-p3-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 역할마다 선언 순서대로 작업 지시 전체를 작업 지시 파일에 쓴 뒤 아래 명령 중 그 역할의 줄을 셸 실행(shell)으로 실행한다. 한 역할이 끝난 뒤 다음 역할을 실행한다.
   ```bash
   testcli -p --model test/model-1 --thinking high @{REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.md > {REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.log 2>&1; echo $? > {REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.exit
   ```
4. **완료 확인.** 역할 명령이 끝날 때마다 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 고친다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `quality-verifier`** (REWRITE 모드) -> 작업 지시 파일 `{REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.md`, 출력: `{REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/quality-verifier.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}의 재작성 결과를 검증하라. (REWRITE 모드)
[Rewrite Execution Report]
{episode-rewriter 출력}
Verification Report 형식으로 PASS/REWRITE 판정.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# quality-verifier 응답 (fx-p3-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->

## L2

<!-- ns-invoke group=fx-p3-ep{NNN} mode=sequential level=L2 -->
**역할 호출 `fx-p3-ep{NNN}`** (mode `sequential`, 역할 1개: `quality-verifier`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{REWRITE_WORK_DIR}/_workspace/_status/fx-p3-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 역할마다 작업 지시 전체를 작업 지시 파일에 쓴 뒤, 아래 명령을 셸 실행(shell) 한 번으로 실행한다. 실행 전에 `[진행] 역할 1개를 실행 중이다. 끝날 때까지 출력이 없다`를 출력한다.
   ```bash
   ( testcli -p --model test/model-1 --thinking high @{REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.md > {REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.log 2>&1; echo $? > {REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.exit ) &
   wait
   ```
4. **완료 확인.** 명령이 끝나면 역할마다 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 종료 코드는 `{REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/<role>.exit`에 있다. 상태를 `done` 또는 `failed`로 고친다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `quality-verifier`** (REWRITE 모드) -> 작업 지시 파일 `{REWRITE_WORK_DIR}/_workspace/_tasks/fx-p3-ep{NNN}/quality-verifier.md`, 출력: `{REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/quality-verifier.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}의 재작성 결과를 검증하라. (REWRITE 모드)
[Rewrite Execution Report]
{episode-rewriter 출력}
Verification Report 형식으로 PASS/REWRITE 판정.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# quality-verifier 응답 (fx-p3-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->
