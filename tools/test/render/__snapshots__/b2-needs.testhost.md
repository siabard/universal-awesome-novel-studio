# 스냅샷: b2-needs (호스트 testhost)

## L0

**리서치 사전 점검** (`needs: web.search`): 아래 역할 호출 전에 `.novel-studio/protocol/research-fallback.md` 3.1의 사전 점검을 한다. 리서치 모드가 `manual`이면 같은 문서 3.5, `skipped`이면 3.6을 따르고 아래 역할 호출은 실행하지 않는다. 모드를 정한 뒤 사용자에게 아래 문구 중 해당하는 것을 그대로 한 번 출력한다(`web`이면 출력하지 않는다).

- `search-only`, 또는 웹 조회 도구가 없는 `mcp`: `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.`
- `skipped`: `[경고] 웹 리서치를 생략했다. 설계는 장르 DNA 프레임워크와 입력 정보만으로 진행하며, 전문 분야 고증이 약할 수 있다. 산출물 보고서에 리서치 미반영이 표시된다.`

<!-- ns-invoke group=fx-research mode=sequential level=L0 -->
**역할 호출 `fx-research`** (mode `sequential`, 역할 1개: `domain-researcher`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `_workspace/_status/fx-research.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 fx-research, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
   2. 작업 지시의 첫 문단(`[역할 정의]`)대로 역할 파일을 읽는다. 이 대화에서 같은 역할 파일을 앞서 읽었어도 역할을 시작할 때마다 다시 읽는다. 지금부터 종료 선언까지는 그 역할의 지침과 작업 지시만 따른다.
   3. 작업 지시를 수행한다. 작업 지시와 `[읽을 파일]`이 지정한 파일만 읽는다. 이 대화에서 앞서 읽은 내용이나 다른 역할로서 내린 판단을 근거로 쓰지 않는다.
   4. `[출력]`의 파일을 모두 쓴다.
   5. `[역할 종료] <role> -> <출력 경로 목록>`을 출력한다.
4. **완료 확인.** 역할 종료 선언 뒤 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 그다음 역할은 블랙보드 파일만 근거로 삼는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `domain-researcher`** -> 출력: `_workspace/00_research/R1_장르DNA.md`, `_workspace/00_research/R2_플랫폼전략.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/domain-researcher.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

당신은 domain-researcher 서브에이전트입니다.
1. R1 장르 DNA 분석: 장르 {장르}
   - `.novel-studio/skills/design/references/genre-dna-framework.md`를 읽고 프레임워크 숙지
2. R2 플랫폼 전략 분석: 플랫폼 {플랫폼}

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- _workspace/00_research/R1_장르DNA.md
- _workspace/00_research/R2_플랫폼전략.md
[리서치 모드] 작업을 시작하기 전에 _workspace/00_research/_status.md의 mode를 확인하고 .novel-studio/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).
```
<!-- /ns-invoke -->

## L1

**리서치 사전 점검** (`needs: web.search`): 아래 역할 호출 전에 `.novel-studio/protocol/research-fallback.md` 3.1의 사전 점검을 한다. 리서치 모드가 `manual`이면 같은 문서 3.5, `skipped`이면 3.6을 따르고 아래 역할 호출은 실행하지 않는다. 모드를 정한 뒤 사용자에게 아래 문구 중 해당하는 것을 그대로 한 번 출력한다(`web`이면 출력하지 않는다).

- `search-only`, 또는 웹 조회 도구가 없는 `mcp`: `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.`
- `skipped`: `[경고] 웹 리서치를 생략했다. 설계는 장르 DNA 프레임워크와 입력 정보만으로 진행하며, 전문 분야 고증이 약할 수 있다. 산출물 보고서에 리서치 미반영이 표시된다.`

<!-- ns-invoke group=fx-research mode=sequential level=L1 -->
**역할 호출 `fx-research`** (mode `sequential`, 역할 1개: `domain-researcher`. 능력 수준 L1)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `_workspace/_status/fx-research.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 서브에이전트 도구 `spawn_test`로 하나씩 호출한다. 각 호출의 프롬프트는 그 역할의 작업 지시 전체다.
4. **완료 확인.** 호출이 끝날 때마다 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친 뒤 다음 역할을 호출한다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `domain-researcher`** (서브에이전트 종류: 범용) -> 출력: `_workspace/00_research/R1_장르DNA.md`, `_workspace/00_research/R2_플랫폼전략.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/domain-researcher.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

당신은 domain-researcher 서브에이전트입니다.
1. R1 장르 DNA 분석: 장르 {장르}
   - `.novel-studio/skills/design/references/genre-dna-framework.md`를 읽고 프레임워크 숙지
2. R2 플랫폼 전략 분석: 플랫폼 {플랫폼}

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- _workspace/00_research/R1_장르DNA.md
- _workspace/00_research/R2_플랫폼전략.md
[리서치 모드] 작업을 시작하기 전에 _workspace/00_research/_status.md의 mode를 확인하고 .novel-studio/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).
```
<!-- /ns-invoke -->

## L2

**리서치 사전 점검** (`needs: web.search`): 아래 역할 호출 전에 `.novel-studio/protocol/research-fallback.md` 3.1의 사전 점검을 한다. 리서치 모드가 `manual`이면 같은 문서 3.5, `skipped`이면 3.6을 따르고 아래 역할 호출은 실행하지 않는다. 모드를 정한 뒤 사용자에게 아래 문구 중 해당하는 것을 그대로 한 번 출력한다(`web`이면 출력하지 않는다).

- `search-only`, 또는 웹 조회 도구가 없는 `mcp`: `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.`
- `skipped`: `[경고] 웹 리서치를 생략했다. 설계는 장르 DNA 프레임워크와 입력 정보만으로 진행하며, 전문 분야 고증이 약할 수 있다. 산출물 보고서에 리서치 미반영이 표시된다.`

<!-- ns-invoke group=fx-research mode=sequential level=L2 -->
**역할 호출 `fx-research`** (mode `sequential`, 역할 1개: `domain-researcher`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `_workspace/_status/fx-research.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 서브에이전트 도구 `spawn_test`로 하나씩 호출한다. 각 호출의 프롬프트는 그 역할의 작업 지시 전체다.
4. **완료 확인.** 호출이 끝날 때마다 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친 뒤 다음 역할을 호출한다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `domain-researcher`** (서브에이전트 종류: 범용) -> 출력: `_workspace/00_research/R1_장르DNA.md`, `_workspace/00_research/R2_플랫폼전략.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/domain-researcher.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

당신은 domain-researcher 서브에이전트입니다.
1. R1 장르 DNA 분석: 장르 {장르}
   - `.novel-studio/skills/design/references/genre-dna-framework.md`를 읽고 프레임워크 숙지
2. R2 플랫폼 전략 분석: 플랫폼 {플랫폼}

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- _workspace/00_research/R1_장르DNA.md
- _workspace/00_research/R2_플랫폼전략.md
[리서치 모드] 작업을 시작하기 전에 _workspace/00_research/_status.md의 mode를 확인하고 .novel-studio/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).
```
<!-- /ns-invoke -->
