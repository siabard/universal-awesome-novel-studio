---
name: smell
description: "윤문 전 AI 냄새 제거 스킬. 한국어 웹소설 원고에서 AI가 쓴 글의 어휘·문장 구조·톤·구두점 습관을 진단하고 걷어 낸다. '/ns-smell', '/ns-smell EP001', '/ns-smell EP001-EP005', '/ns-smell {파일 경로}', '/ns-smell ... --report'로 실행. 'AI냄새제거', 'AI 냄새', '탈AI', '디슬롭', 'de-slop', 'smell' 모두 이 스킬을 트리거한다."
---

# Smell — AI 냄새 진단·제거 오케스트레이터

> **실행 전 안내** (이 설치의 능력 수준: L1)
>
> - 아래의 "역할 호출" 구간은 능력 수준 L1에 맞게 렌더링되어 있다. 호출 규약: `.novel-studio/protocol/invocation.md`, 블랙보드: `.novel-studio/protocol/blackboard.md`.

> S2에서 본문을 쓰기 전의 골격이다. 이 스킬을 실행하지 않는다. 사용자가 실행을 요청하면 아직 준비되지 않았다고 알리고 멈춘다.

## 호출 그룹

### 진단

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

**역할 1. `smell-detector`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/smell-detect-ep{NNN}/smell-detector.md`, 출력: `{WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/smell-detector.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

(S2에서 작성) EP{NNN} 원고를 카탈로그에 따라 진단하고 보고서를 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md
```
<!-- /ns-invoke -->

### 교정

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

(S2에서 작성) 진단 보고서의 검출 위치를 교정하고 변경 보고서를 쓴다.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md
- {WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md
[응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# smell-rewriter 응답 (smell-rewrite-ep{NNN}, attempt <N>)"로 쓰고,
그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.
```
<!-- /ns-invoke -->
