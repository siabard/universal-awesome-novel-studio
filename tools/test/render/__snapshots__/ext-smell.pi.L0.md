---
name: smell
description: "윤문 전 AI 냄새 제거 스킬. 한국어 웹소설 원고에서 AI가 쓴 글의 어휘·문장 구조·톤·구두점 습관을 진단하고 걷어 낸다. '/ns-smell', '/ns-smell EP001', '/ns-smell EP001-EP005', '/ns-smell {파일 경로}', '/ns-smell ... --report'로 실행. 'AI냄새제거', 'AI 냄새', '탈AI', '디슬롭', 'de-slop', 'smell' 모두 이 스킬을 트리거한다."
---

# Smell — AI 냄새 진단·제거 오케스트레이터

> **실행 전 안내** (이 설치의 능력 수준: L0)
>
> - 스킬을 시작할 때 사용자에게 아래 알림을 글자 그대로 한 번 출력한다. 바꿔 말하거나 줄이지 않는다. 역할 호출마다 반복하지 않는다.
>
>   [알림] 이 설치는 능력 수준 L0에서 실행한다. 원본에서 여러 에이전트가 나눠 맡던 역할을 한 에이전트가 차례로 수행하므로 시간이 더 걸리고, 한 대화에 작업 맥락이 쌓인다. 결과 파일과 판정 기준은 같다. 긴 작업은 회차 단위로 세션을 나누어 진행하기를 권한다.
>
> - 아래의 "역할 호출" 구간은 능력 수준 L0에 맞게 렌더링되어 있다. 호출 규약: `.novel-studio/protocol/invocation.md`, 블랙보드: `.novel-studio/protocol/blackboard.md`.

> S2에서 본문을 쓰기 전의 골격이다. 이 스킬을 실행하지 않는다. 사용자가 실행을 요청하면 아직 준비되지 않았다고 알리고 멈춘다.

## 호출 그룹

### 진단

<!-- ns-invoke group=smell-detect-ep{NNN} mode=sequential level=L0 -->
**역할 호출 `smell-detect-ep{NNN}`** (mode `sequential`, 역할 1개: `smell-detector`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/smell-detect-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 smell-detect-ep{NNN}, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
   2. 작업 지시의 첫 문단(`[역할 정의]`)대로 역할 파일을 읽는다. 이 대화에서 같은 역할 파일을 앞서 읽었어도 역할을 시작할 때마다 다시 읽는다. 지금부터 종료 선언까지는 그 역할의 지침과 작업 지시만 따른다.
   3. 작업 지시를 수행한다. 작업 지시와 `[읽을 파일]`이 지정한 파일만 읽는다. 이 대화에서 앞서 읽은 내용이나 다른 역할로서 내린 판단을 근거로 쓰지 않는다.
   4. `[출력]`의 파일을 모두 쓴다.
   5. `[역할 종료] <role> -> <출력 경로 목록>`을 출력한다.
4. **완료 확인.** 역할 종료 선언 뒤 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 그다음 역할은 블랙보드 파일만 근거로 삼는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `smell-detector`** -> 출력: `{WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/smell-detector.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

(S2에서 작성) EP{NNN} 원고를 카탈로그에 따라 진단하고 보고서를 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md
```
<!-- /ns-invoke -->

### 교정

<!-- ns-invoke group=smell-rewrite-ep{NNN} mode=sequential level=L0 -->
**역할 호출 `smell-rewrite-ep{NNN}`** (mode `sequential`, 역할 1개: `smell-rewriter`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/smell-rewrite-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 smell-rewrite-ep{NNN}, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
   2. 작업 지시의 첫 문단(`[역할 정의]`)대로 역할 파일을 읽는다. 이 대화에서 같은 역할 파일을 앞서 읽었어도 역할을 시작할 때마다 다시 읽는다. 지금부터 종료 선언까지는 그 역할의 지침과 작업 지시만 따른다.
   3. 작업 지시를 수행한다. 작업 지시와 `[읽을 파일]`이 지정한 파일만 읽는다. 이 대화에서 앞서 읽은 내용이나 다른 역할로서 내린 판단을 근거로 쓰지 않는다.
   4. `[출력]`의 파일을 모두 쓴다.
   5. `[역할 종료] <role> -> <출력 경로 목록>`을 출력한다.
4. **완료 확인.** 역할 종료 선언 뒤 그 역할의 출력 파일을 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다. 그다음 역할은 블랙보드 파일만 근거로 삼는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `smell-rewriter`** -> 출력: `{WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md`, `{WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/smell-rewriter.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

(S2에서 작성) 진단 보고서의 검출 위치를 교정하고 변경 보고서를 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md
- {WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# smell-rewriter 응답 (smell-rewrite-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->
