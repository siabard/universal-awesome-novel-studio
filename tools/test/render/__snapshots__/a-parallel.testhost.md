# 스냅샷: a-parallel (호스트 testhost)

## L0

<!-- ns-invoke group=fx-p1-ep{NNN} mode=parallel level=L0 -->
**역할 호출 `fx-p1-ep{NNN}`** (mode `parallel`, 역할 4개: `rule-checker`, `story-analyst`, `platform-optimizer`, `alive-enhancer`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/fx-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 fx-p1-ep{NNN}, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
   2. 작업 지시의 첫 문단(`[역할 정의]`)대로 역할 파일을 읽는다. 이 대화에서 같은 역할 파일을 앞서 읽었어도 역할을 시작할 때마다 다시 읽는다. 지금부터 종료 선언까지는 그 역할의 지침과 작업 지시만 따른다.
   3. 작업 지시를 수행한다. 작업 지시와 `[읽을 파일]`이 지정한 파일만 읽는다. 이 대화에서 앞서 읽은 내용이나 다른 역할로서 내린 판단을 근거로 쓰지 않는다.
   4. `[출력]`의 파일을 모두 쓴다.
   5. `[역할 종료] <role> -> <출력 경로 목록>`을 출력한다.
   원본에서 동시에 실행하던 역할들이다. 앞 역할의 출력 파일이 이미 있어도 뒤 역할은 그 파일을 읽지 않는다.
4. **완료 확인.** 역할 종료 선언 뒤 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 그다음 역할은 블랙보드 파일만 근거로 삼는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `rule-checker`** -> 출력: `{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 진단 수행.
직전 화({EPISODE_DIR}/ep{NNN-1}.md)도 읽는다.

Rule Check Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md
```

**역할 2. `story-analyst`** -> 출력: `{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/story-analyst.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 SCENE 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md
```

**역할 3. `platform-optimizer`** -> 출력: `{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/platform-optimizer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 플랫폼 최적화 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md
```

**역할 4. `alive-enhancer`** -> 출력: `{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/alive-enhancer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 캐릭터 생동감 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md
```
<!-- /ns-invoke -->

## L1

<!-- ns-invoke group=fx-p1-ep{NNN} mode=parallel level=L1 -->
**역할 호출 `fx-p1-ep{NNN}`** (mode `parallel`, 역할 4개: `rule-checker`, `story-analyst`, `platform-optimizer`, `alive-enhancer`. 능력 수준 L1)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/fx-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 서브에이전트 도구 `spawn_test`로 하나씩 호출한다. 각 호출의 프롬프트는 그 역할의 작업 지시 전체다.
   원본에서 동시에 실행하던 역할들이다. 순서대로 실행하지만 앞 역할의 결과를 뒤 역할의 작업 지시에 더하지 않는다.
4. **완료 확인.** 호출이 끝날 때마다 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친 뒤 다음 역할을 호출한다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `rule-checker`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 진단 수행.
직전 화({EPISODE_DIR}/ep{NNN-1}.md)도 읽는다.

Rule Check Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md
```

**역할 2. `story-analyst`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/story-analyst.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 SCENE 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md
```

**역할 3. `platform-optimizer`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/platform-optimizer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 플랫폼 최적화 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md
```

**역할 4. `alive-enhancer`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/alive-enhancer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 캐릭터 생동감 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md
```
<!-- /ns-invoke -->

## L2

<!-- ns-invoke group=fx-p1-ep{NNN} mode=parallel level=L2 -->
**역할 호출 `fx-p1-ep{NNN}`** (mode `parallel`, 역할 4개: `rule-checker`, `story-analyst`, `platform-optimizer`, `alive-enhancer`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/fx-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 4개 역할을 서브에이전트 도구 `spawn_test`로 **한 응답에서 동시에** 호출하고, 모두 끝날 때까지 기다린다. 기다리는 동안 셸로 잠자며 파일을 반복 확인하지 않는다. 각 호출의 프롬프트는 그 역할의 작업 지시 전체다.
4. **완료 확인.** 모든 호출이 끝나면 역할마다 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `rule-checker`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 진단 수행.
직전 화({EPISODE_DIR}/ep{NNN-1}.md)도 읽는다.

Rule Check Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md
```

**역할 2. `story-analyst`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/story-analyst.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 SCENE 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md
```

**역할 3. `platform-optimizer`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/platform-optimizer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 플랫폼 최적화 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md
```

**역할 4. `alive-enhancer`** (서브에이전트 종류: 범용) -> 출력: `{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/alive-enhancer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN}에 대해 캐릭터 생동감 진단 수행.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md
```
<!-- /ns-invoke -->
