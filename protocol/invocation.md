# 호출 블록 (`ns-invoke`)

> 이 문서는 설치 후 `.novel-studio/protocol/invocation.md`에 놓인다. 스킬 문서의 역할 호출을 읽는 법과 실행하는 법을 정한다.
> 관련: [capability-levels.md](capability-levels.md) (L0/L1/L2) · [blackboard.md](blackboard.md) (상태·핸드오프·응답 파일) · [capabilities.md](capabilities.md) (능력 ID)
> 근거: ADR-0003, ADR-0014 (역할 정의 전달), tech_stack 4.2, 4.5, Phase 2 requirements D1 ~ D8

## 1. 목적

정본(`core/`)의 스킬 문서는 역할 호출을 ` ```ns-invoke ` 펜스 블록으로만 적는다. 블록은 **누구를(역할), 무엇으로(프롬프트), 무엇을 남기게(출력 파일)** 호출하는지를 호스트와 상관없이 기술한다. 어떻게 호출하는지(동시/순차/역할 연기)는 능력 수준이 정하며, 설치할 때 렌더러가 블록을 그 수준의 실행 지시로 바꾼다.

- 블록 하나는 **호출 1회**만 기술한다. 재시도, 판정 분기(PASS/REVISE/REWRITE), 재호출 조건은 블록 밖의 원본 산문에 그대로 있다(8장).
- 프롬프트 본문은 원본과 바이트 단위로 같다. 블록으로 옮기면서 문구를 고치지 않는다.

## 2. 블록 형식

````
```ns-invoke
group: polish-p3-ep{NNN}
mode: sequential
roles:
  - role: revision-reviewer
    outputs: ["{WORK_DIR}/_workspace/_replies/polish-p3-ep{NNN}/revision-reviewer.md"]
    prompt: |
      EP{NNN}의 교정 결과를 검증하라.
      ...
```
````

- 펜스의 정보 문자열은 정확히 `ns-invoke`다.
- 블록 본문에 백틱 3개 펜스(```` ``` ````)가 들어 있으면 바깥 펜스는 **백틱 4개**(```` ````ns-invoke ````)로 쓰고 백틱 4개로 닫는다.
- 본문에 백틱 4개 이상의 펜스가 들어 있으면 오류다(바깥 펜스를 닫아 버리기 때문이다).

## 3. 문법

YAML과 비슷한 **제한된 부분집합**이다. 전용 파서로 읽으며, 일반 YAML 파서와 결과가 같다고 보장하지 않는다.

### 3.1 허용하는 것

| 구성 | 형식 | 비고 |
|---|---|---|
| 최상위 키 | 0열에서 `key: value` 또는 `key:`(`roles`만) | 키는 4장 표의 순서대로 쓴다 |
| 평문 스칼라 | `group: polish-p1-ep{NNN}` | 한 줄. `"`, `[`, `|`로 시작하지 않는다. 앞뒤 공백은 버린다 |
| 따옴표 스칼라 | `note: "CREATE 모드"` | 큰따옴표만. 이스케이프는 `\"`와 `\\` 두 가지뿐 |
| 흐름 목록 | `outputs: ["a.md", "b.md"]` | 한 줄. 항목은 따옴표 스칼라. 능력 ID처럼 `[A-Za-z0-9._-]`로만 된 항목은 따옴표를 생략할 수 있다(`needs: [web.search]`). 빈 목록 `[]`은 허용하지 않는다 |
| 역할 목록 | `roles:` 다음 줄부터 `  - role: <이름>`(2칸 들여쓰기), 같은 항목의 나머지 키는 4칸 들여쓰기 | 항목 순서가 선언 순서다 |
| 리터럴 블록 | `    prompt: |` 또는 `    brief: |` 다음 줄부터 6칸 들여쓰기 | 4.3 참조 |
| 주석 | 리터럴 블록 밖에서 첫 공백이 아닌 글자가 `#`인 줄 | 줄 끝 주석은 없다 |
| 빈 줄 | 리터럴 블록 밖의 빈 줄은 무시한다 | |

### 3.2 리터럴 블록 값

- 값은 키 다음 줄부터, **공백이 아닌 글자가 있으면서 들여쓰기가 6칸보다 작은 첫 줄** 직전까지다.
- 각 줄에서 앞 6칸을 걷어 낸 것이 값의 줄이다. 공백만 있고 6칸 이하인 줄은 빈 줄이다.
- 끝에 붙은 빈 줄들은 값에 넣지 않는다. 값의 끝에는 줄바꿈이 없다.
- 줄 안의 글자는 해석하지 않는다. `:`, `"`, `#`, `{`, 백틱, `★` 등이 그대로 값이다. 이스케이프가 없다.
- 직렬화기는 값의 빈 줄을 빈 줄(공백 없음)로, 나머지 줄을 6칸 + 원래 줄로 쓴다. 따라서 `parse(serialize(x)) == x`다.

### 3.3 허용하지 않는 것 (오류)

앵커·별칭(`&`, `*`), 태그(`!`), 문서 구분선(`---`), 여러 줄 흐름 목록, 블록 목록(`- a` 형태의 값 목록, `roles` 항목 제외), 4장에 없는 키, 중복 키, `roles` 밖의 중첩 맵, 접는 블록(`>`), 리터럴 블록 지시자 변형(`|-`, `|+`, `|2`), 탭 들여쓰기, 홑따옴표 스칼라.

오류는 블록 시작 줄 기준이 아니라 **파일의 줄 번호**와 함께 보고한다.

## 4. 필드

### 4.1 최상위

| 키 | 필수 | 타입 | 의미 | 예 |
|---|---|---|---|---|
| `group` | 필수 | 평문 스칼라 | 그룹 ID. 상태 파일 이름이 된다. 실행 시점 변수를 넣을 수 있다. 변수를 채운 뒤 소문자·숫자·하이픈만 남아야 한다. 한 스킬 문서 안에서 서로 달라야 한다 | `polish-p1-ep{NNN}` |
| `mode` | 필수 | `parallel` \| `sequential` | 원본 의도. `parallel`은 원본이 역할들을 동시에 실행했다는 뜻이고, 역할이 2개 이상이어야 한다. `sequential`은 선언 순서대로 실행한다 | `parallel` |
| `needs` | 선택 | 흐름 목록 | 이 그룹이 필요로 하는 능력 ID([capabilities.md](capabilities.md) 2장). 있으면 그룹 실행 전에 사전 점검을 한다(9장) | `[web.search]` |
| `roles` | 필수 | 역할 목록 | 1개 이상. 같은 역할이 한 그룹에 두 번 나오면 오류 | |
| `done_when` | 선택 | 평문 스칼라 | 완료 조건. 지금은 `all_outputs_exist` 하나뿐이고 생략하면 이 값이다([blackboard.md 4장](blackboard.md#4-완료-판정)) | `all_outputs_exist` |

### 4.2 역할 항목

| 키 | 필수 | 타입 | 의미 | 예 |
|---|---|---|---|---|
| `role` | 필수 | 평문 스칼라 | 역할 이름. `{{NS_ROOT}}/agents/<role>.md`가 있어야 한다 | `rule-checker` |
| `note` | 선택 | 따옴표 스칼라 | 원본 호출 제목에 붙어 있던 부가 문구. 실행에는 쓰지 않고 읽는 사람을 위한 표시다 | `"CREATE 모드"` |
| `reads` | 선택 | 흐름 목록 | 프롬프트 본문이 언급하지 않지만 역할이 읽어야 하는 블랙보드 파일(핸드오프 파일, 컨텍스트 파일 등). L0에서 역할이 읽어도 되는 파일은 `reads`와 프롬프트가 지정한 파일이다 | `["{WORK_DIR}/_workspace/_handoff/concept-builder__character-architect.md"]` |
| `outputs` | 필수 | 흐름 목록 | 역할이 호출을 마칠 때 써 두어야 하는 파일. 1개 이상. 완료 판정의 근거다 | `["{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md"]` |
| `prompt` | 둘 중 하나 | 리터럴 블록 | 원본 프롬프트 원문(형식 A, B2). 변수만 채워 그대로 역할에게 준다 | |
| `brief` | 둘 중 하나 | 리터럴 블록 | 원본의 "프롬프트에 포함할 정보" 명세 원문(형식 B1). 오케스트레이터가 이 명세대로 프롬프트를 조립한다(7.2) | |

- `prompt`와 `brief`는 정확히 하나만 있어야 한다.
- 키 순서: 최상위는 `group`, `mode`, `needs`, `roles`, `done_when`. 역할 항목은 `role`, `note`, `reads`, `outputs`, `prompt`/`brief`. 직렬화기가 이 순서로 쓰고, 파서는 순서가 다르면 오류로 본다.

### 4.3 원본 표기와의 대응

원본은 역할 호출을 두 형식으로 적는다(audit F-01).

| 원본 형식 | 모양 | 블록 필드 |
|---|---|---|
| A | 코드 블록 안에 역할 이름과 `prompt:` 다음 큰따옴표 문자열 | `prompt` = 따옴표 안 문자열에서 이어지는 줄의 공통 들여쓰기를 걷어 낸 값 |
| B1 | 번호가 붙은 굵은 제목(역할 이름) 아래 목록. "프롬프트에 포함할 정보" 항목이 있다 | `brief` = 그 항목 아래 목록에서 공통 들여쓰기를 걷어 낸 값. 제목 뒤 괄호 문구는 `note` |
| B2 | 같은 제목 아래 목록과 "프롬프트:" 다음 코드 블록 | `prompt` = 그 코드 블록의 내용 |

- 원본의 호출 메커니즘 줄(서브에이전트 종류 지정, 비동기 실행 지정)은 블록에 옮기지 않는다. 동시 실행 의도는 `mode: parallel`이 담는다.
- B2의 설명 목록(예: 리서치 항목, 저장 위치 안내)은 블록 앞 산문으로 남는다.
- 원본 문서에 없는 값(`group`, `outputs`, `reads`, `needs`)은 포팅 저장소의 호출 지점 표가 정한다. 출력 경로는 원본 문서에 적힌 경로를 그대로 쓴다.

## 5. 변수

| 표기 | 채우는 때 | 채우는 주체 | 예 |
|---|---|---|---|
| 이중 중괄호로 감싼 대문자 이름 | 설치 시점 | 렌더러 | 하네스 루트 경로(`.novel-studio`), 설치 능력 수준. 설치된 문서에는 이미 값이 채워져 있다 |
| `{NAME}` | 실행 시점 | 오케스트레이터 | `{NNN}`, `{NNN-1}`, `{EPISODE_DIR}`, `{WORK_DIR}`, `{CONFIG.bootstrap}`, `{장르}` |

- 렌더러는 `{NAME}`을 건드리지 않는다. 설치된 문서에 남은 `{...}`는 모두 실행 시점 변수다.
- 오케스트레이터는 스킬 앞 단계(초기화, 설정 로드, 대상 회차 결정)에서 정한 값으로 `group`, `reads`, `outputs`, `prompt`의 변수를 채운다. `brief`의 변수는 조립하면서 채운다.
- 값이 없는 변수(원본이 "있을 경우"로 표시한 값 등)의 처리는 원본 스킬 문서의 지시를 따른다. 지시가 없는데 값을 정할 수 없으면 추측하지 말고 사용자에게 알린다.
- `{<역할> 출력}`, `{<역할> 출력 요약}`처럼 **다른 역할의 결과**를 가리키는 자리는 그 역할의 출력 파일을 읽어 채운다. 그 역할에 응답 파일([blackboard.md 6장](blackboard.md#6-응답-파일))이 있으면 응답 파일을, 없으면 보고서 파일을 읽는다. "요약"이면 판정·등급·수정 지시가 빠지지 않게 요약하고, 그 밖에는 내용을 그대로 넣는다. 대화 중에 기억한 내용으로 채우지 않는다.

## 6. 출력 책임

- 역할(서브에이전트, 또는 L0에서 역할을 연기하는 오케스트레이터)이 자기 `outputs` 파일을 **직접 쓴다**. 오케스트레이터는 역할 대신 출력 파일을 쓰지 않는다.
- 오케스트레이터는 그룹 상태 파일을 쓰고, 호출이 끝나면 출력 파일을 확인한다([blackboard.md](blackboard.md) 3, 4장).
- 렌더러는 프롬프트(또는 조립한 프롬프트) **뒤에 별도 문단**으로 다음 지시를 붙인다. 프롬프트 본문은 고치지 않는다.

  ```
  [출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
  - <outputs의 각 경로>
  [읽을 파일] 작업을 시작하기 전에 아래 파일을 읽는다.        (reads가 있을 때만)
  - <reads의 각 경로>
  [응답 파일] 위 출력 중 _replies/ 아래 파일은 첫 줄을 "# <role> 응답 (<group>, attempt <N>)"로 쓰고,
  그 아래에 이 작업의 보고(판정, 실행 보고서 등)를 적는다.                 (응답 파일이 있을 때만)
  [리서치 모드] 작업을 시작하기 전에 <_workspace>/00_research/_status.md의 mode를 확인하고 {{NS_ROOT}}/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).   (needs에 web.search가 있을 때만)
  ```

- 역할이 호출 결과로 돌려준 메시지는 진행 확인용이다. 다음 단계의 판단 근거는 블랙보드 파일이다. 수준에 따라 돌려받는 메시지가 다를 수 있지만 파일은 같기 때문이다.

## 7. 실행 의미론

### 7.1 그룹 실행 단계 (공통)

1. **사전 점검.** `needs`가 있으면 9장의 점검을 먼저 한다. 사용자에게 물어야 하는 결정은 여기서 끝낸다.
2. **변수 채우기.** 5장에 따라 `group`, `reads`, `outputs`, `prompt`의 실행 시점 변수를 채운다.
3. **상태 확인.** `_workspace/_status/<group>.md`가 있으면 [blackboard.md 5장](blackboard.md#5-재개)에 따라 재개인지 새 실행인지 정한다.
4. **상태 기록.** 실행할 역할마다 `pending (attempt N)`을 쓴다.
5. **역할 실행.** 수준에 따라 7.3의 순서로 실행한다. 역할마다 역할 정의(`{{NS_ROOT}}/agents/<role>.md`)가 적용되어야 한다. 모든 수준에서 역할에게 주는 작업 지시는 역할 정의 문단(7.2)으로 시작하며, 역할은 작업의 첫 단계로 그 파일을 읽는다. 호스트 고유의 에이전트 등록이나 시스템 프롬프트 주입은 쓰지 않는다.
6. **완료 확인.** 역할이 끝날 때마다 [blackboard.md 4장](blackboard.md#4-완료-판정)의 기준으로 확인하고 상태를 `done` 또는 `failed`로 고친다.
7. **그룹 마감.** 모든 역할이 `done`이면 `updated:` 줄에 완료를 적고 스킬의 다음 단계로 간다. `failed`가 있으면 원본 스킬의 에러 처리를 따른다([blackboard.md 4.2](blackboard.md#42-실패와-재시도)).

### 7.2 프롬프트 만들기

역할에게 주는 작업 지시는 모든 수준에서 다음 역할 정의 문단으로 시작한다. `<role>`은 역할 이름이다.

```
[역할 정의] 작업을 시작하기 전에 {{NS_ROOT}}/agents/<role>.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.
```

- `prompt`: 역할 정의 문단 + 변수를 채운 값 + 6장의 출력 지시 문단. 그 밖의 말을 덧붙이지 않는다.
- `brief`: 명세에 적힌 항목을 **모두** 담아 프롬프트를 조립한다. 명세가 "반드시 포함"이라고 한 문구(코드 블록으로 적힌 지시 등)는 글자 그대로 넣는다. 명세에 없는 지시를 더하지 않는다. 앞에 역할 정의 문단을, 끝에 6장의 출력 지시 문단을 붙인다.
- 설치된 스킬 문서에서는 렌더러가 이 순서대로 "보낼 내용"을 미리 만들어 두었다. 오케스트레이터는 그 안의 실행 시점 변수만 채운다.

### 7.3 수준별 실행 순서

같은 블록(예: 10.1의 4역할 `parallel` 그룹)을 수준별로 실행하면 다음과 같다.

**L2**

1. 7.1의 1 ~ 4단계.
2. `parallel`: 네 역할을 **한 단계에서 동시에** 호출한다. 모두 끝날 때까지 기다린다. 기다리는 동안 셸로 잠자며 파일을 반복 확인하지 않는다.
   `sequential`: 역할 하나를 호출하고 끝나면 다음 역할을 호출한다.
3. 끝난 역할마다 완료 확인, 상태 갱신(`parallel`은 모두 끝난 뒤 한 번에 갱신해도 된다).
4. 7.1의 7단계.

**L1**

1. 7.1의 1 ~ 4단계.
2. 선언 순서대로 역할 하나를 호출하고, 끝나면 완료 확인과 상태 갱신을 한 뒤 다음 역할을 호출한다. `parallel` 그룹도 같다. 이때 뒤 역할은 앞 역할의 출력을 읽지 않는다([capability-levels.md 3.2](capability-levels.md#32-저하-규칙)).
3. 7.1의 7단계.

**L0**

1. 7.1의 1 ~ 4단계.
2. 선언 순서대로 역할 하나를 [capability-levels.md 4장](capability-levels.md#4-l0-역할-연기와-맥락-격리) 절차(시작 선언 -> 역할 파일 -> 허용 파일만 읽기 -> 출력 쓰기 -> 종료 선언)로 연기한다. 종료 선언 뒤 완료 확인과 상태 갱신을 하고 다음 역할로 간다.
3. 7.1의 7단계. 다음 단계의 판단은 블랙보드 파일만 근거로 한다.

## 8. 제어 흐름: 재호출과 재시도

- 판정 분기와 재시도 횟수는 원본 산문에 있다. 예: "PASS -> Step 5로 / REVISE -> 수정 지시를 포함하여 Step 3 재실행 (최대 1회)".
- 산문이 어떤 단계의 재실행을 지시하면, 그 단계의 블록을 **같은 그룹 ID로 다시 실행**한다. 상태 파일에서 그 그룹의 모든 역할이 이미 `done`이면 새 실행이므로 `attempt`를 1 올린다([blackboard.md 5장](blackboard.md#5-재개)).
- 재시도 횟수의 상한은 산문이 정한다. 프로토콜은 상한을 더하거나 바꾸지 않는다. 상태 파일의 `attempt`는 기록이며, 원본이 "누적 횟수 확인"을 지시하는 곳에서는 이 값을 근거로 써도 된다.
- "수정 지시를 포함하여"처럼 재실행 때 덧붙일 내용은 원본 산문이 정한 대로 프롬프트 뒤에 덧붙인다(원본의 "재작성 모드" 추가 프롬프트 등). 원본 프롬프트 본문은 바꾸지 않는다.

## 9. `needs`와 사전 점검

> 상세 절차는 [research-fallback.md](research-fallback.md)에 있다. 여기서는 연결 규칙만 정한다.

- `needs`에 능력 ID가 있는 그룹은 실행 전에 오케스트레이터가 그 능력을 쓸 수 있는지 점검한다. 역할은 사용자에게 질문할 수 없으므로 점검과 질문은 오케스트레이터가 한다.
- `web.search`의 점검 결과와 사용자 결정은 `_workspace/00_research/_status.md`에 기록하고, 같은 프로젝트의 다음 스킬은 이 기록을 다시 쓴다([research-fallback.md 3.1, 4장](research-fallback.md#31-사전-점검-오케스트레이터-그룹-실행-전)).
- 리서치 모드가 `manual`이나 `skipped`이면 그 그룹은 실행하지 않는다. 결과 처리는 research-fallback.md 3.5, 3.6을 따른다.

## 10. 원본 호출 패턴별 예시

아래 예시의 프롬프트는 길이 때문에 중간을 `(...)`로 줄였다. 실제 스킬 문서의 블록에는 원본 원문 전체가 들어 있다.

### 10.1 병렬 fan-out (형식 A): `polish` Step 2

원본은 네 진단 역할을 한 응답에서 동시에 호출하고, 보고서를 `_workspace/`에 저장하게 한다.

```ns-invoke
group: polish-p1-ep{NNN}
mode: parallel
roles:
  - role: rule-checker
    outputs: ["{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md"]
    prompt: |
      EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 5축 진단 수행.
      직전 2화({EPISODE_DIR}/ep{NNN-2}.md, {EPISODE_DIR}/ep{NNN-1}.md)도 전문 정독하여
      호칭·금지표현·침묵 패턴이 직전 화와 겹치거나 충돌하는지 확인.
      (...)
      Rule Check Report 형식으로 출력.
  - role: story-analyst
    outputs: ["{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md"]
    prompt: |
      EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 SCENE + LOGIC + UNIFORM 3축 진단 수행.
      (...)
  - role: platform-optimizer
    outputs: ["{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md"]
    prompt: |
      EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 플랫폼 최적화 4축+특화 진단 수행.
      (...)
  - role: alive-enhancer
    outputs: ["{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md"]
    prompt: |
      EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 캐릭터 생동감 4축 진단 수행.
      (...)
```

실행 시 `{NNN}`이 `051`이면 그룹 ID는 `polish-p1-ep051`, 상태 파일은 `_workspace/_status/polish-p1-ep051.md`다.

### 10.2 순차 (형식 A): `polish` Step 3

네 보고서를 읽어 교정하는 단일 역할이다. 원본 프롬프트의 `{rule-checker 출력 요약}` 등은 10.1의 보고서 파일을 읽어 채운다(5장). 이 역할의 실행 보고서는 다음 단계(`{revision-executor 출력}`)가 쓰므로 응답 파일에 남긴다.

```ns-invoke
group: polish-p2-ep{NNN}
mode: sequential
roles:
  - role: revision-executor
    outputs: ["{EPISODE_DIR}/ep{NNN}.md", "{WORK_DIR}/fix_plan.md", "{WORK_DIR}/_workspace/_replies/polish-p2-ep{NNN}/revision-executor.md"]
    prompt: |
      아래 4개 진단 보고서를 통합하여 {EPISODE_DIR}/ep{NNN}.md를 교정.
      교정 전 직전 2화를 반드시 읽어 중복 내용 제거 및 연속성 보장을 확인하라.
      (...)
      [Rule Check Report — 위 파일 참조]
      {rule-checker 출력 요약}
      (...)
      교정 후 fix_plan.md를 업데이트하라.
```

### 10.3 REWRITE 재시도 루프 (형식 A): `rewrite` Step 3 ~ 4

블록은 각 단계의 호출 1회만 적는다. 루프는 블록 아래의 원본 산문이 정한다.

```ns-invoke
group: rewrite-p2-ep{NNN}
mode: sequential
roles:
  - role: episode-rewriter
    outputs: ["{EPISODE_DIR}/ep{NNN}.md", "{REWRITE_WORK_DIR}/_workspace/_replies/rewrite-p2-ep{NNN}/episode-rewriter.md"]
    prompt: |
      (...)
      재작성 결과를 {EPISODE_DIR}/ep{NNN}.md에 저장.
      Rewrite Execution Report 형식으로 출력.
```

```ns-invoke
group: rewrite-p3-ep{NNN}
mode: sequential
roles:
  - role: quality-verifier
    note: "REWRITE 모드"
    outputs: ["{REWRITE_WORK_DIR}/_workspace/_replies/rewrite-p3-ep{NNN}/quality-verifier.md"]
    prompt: |
      EP{NNN}의 재작성 결과를 검증하라. (REWRITE 모드)
      (...)
      [Rewrite Execution Report]
      {episode-rewriter 출력}
      (...)
      Verification Report 형식으로 PASS/REWRITE 판정.
```

원본 산문(그대로 남는다):

> - **PASS** -> Step 5로
> - **REWRITE** -> 수정 지시를 포함하여 Phase 2 재실행 (최대 2회)

EP052에서 REWRITE가 두 번 나온 경우의 진행:

| 순서 | 실행 | `rewrite-p2-ep052` 상태 | `rewrite-p3-ep052` 상태 |
|---|---|---|---|
| 1 | 재작성 | `episode-rewriter: done (attempt 1)` | (없음) |
| 2 | 검증 -> REWRITE | | `quality-verifier: done (attempt 1)` |
| 3 | 수정 지시를 붙여 재작성 (1차 재시도) | `episode-rewriter: done (attempt 2)` | |
| 4 | 검증 -> REWRITE | | `quality-verifier: done (attempt 2)` |
| 5 | 재작성 (2차 재시도, 상한) | `episode-rewriter: done (attempt 3)` | |
| 6 | 검증 -> 판정에 따라 원본 산문대로 진행 | | `quality-verifier: done (attempt 3)` |

재시도 상한 "최대 2회"는 산문의 규칙이고, `attempt`는 실행 기록이다. 판정 결과는 응답 파일에서 읽는다.

### 10.4 비동기 병렬 (형식 B1): `create` Step 1

원본은 두 설계 역할을 동시에, 오케스트레이터와 비동기로 실행하고 두 역할이 모두 끝난 뒤 다음 단계로 간다. 블록에서는 `mode: parallel`이 이 의도를 담는다. 끝날 때까지 기다리는 방법은 수준별 실행 순서(7.3)가 정한다. `brief` 안에 코드 블록이 있으므로 바깥 펜스가 백틱 4개다.

````ns-invoke
group: create-p1-ep{NNN}
mode: parallel
roles:
  - role: episode-architect
    outputs: ["{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md"]
    brief: |
      - 에이전트 정의 파일 경로 → 읽으라고 지시
      - EP 번호
      (...)
      - **목표 분량 명시** (반드시 포함):
        ```
        blueprint 헤더의 '목표 분량' 항목은 반드시 아래 값을 사용한다:
        - 초안 목표(draft_chars): {CREATE_CFG.draft_chars}자
        (...)
        ```
      - 경로 제한 지시 (위 공통 지시 포함)
      (...)
      - 출력 경로: `{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md`
  - role: continuity-bridge
    outputs: ["{WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md"]
    brief: |
      - 에이전트 정의 파일 경로 → 읽으라고 지시
      - EP 번호
      (...)
      - 출력 경로: `{WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md`
````

### 10.5 사전 점검이 필요한 단일 호출 (형식 B2): `propose` Phase 2

```ns-invoke
group: propose-research
mode: sequential
needs: [web.search]
roles:
  - role: domain-researcher
    outputs: ["_workspace/00_research/R1_장르DNA.md", "_workspace/00_research/R2_플랫폼전략.md", "_workspace/00_research/R5_기존작분석.md"]
    prompt: |
      당신은 domain-researcher 서브에이전트입니다.
      다음 리서치를 수행하세요:

      1. R1 장르 DNA 분석:
         - 장르: {장르}
      (...)
      출력:
      - _workspace/00_research/R1_장르DNA.md
      - _workspace/00_research/R2_플랫폼전략.md
      - _workspace/00_research/R5_기존작분석.md
```

### 10.6 의존 순서가 있는 순차 그룹과 핸드오프: `design-big` Phase 2 ~ 3

원본은 세 설계 역할을 한 팀으로 묶고 메시지로 핵심 설정을 넘겼다. 정본은 이를 의존 순서대로 **그룹 3개**로 나눈다. 앞 역할이 핸드오프 파일을 `outputs`로 쓰고, 뒤 역할의 프롬프트가 그 파일을 먼저 읽게 한다([blackboard.md 7장](blackboard.md#7-핸드오프-파일)). 프롬프트가 핸드오프 파일을 직접 가리키므로 `reads`는 쓰지 않았다.

```ns-invoke
group: design-big-concept
mode: sequential
roles:
  - role: concept-builder
    outputs: ["_workspace/01_concept-builder_bootstrap.md", "_workspace/_handoff/concept-builder__character-architect.md", "_workspace/_handoff/concept-builder__plot-hook-engineer.md"]
    prompt: |
      당신은 concept-builder 에이전트입니다.
      (...)
      작성 완료 후 다음 정보를 핸드오프 파일에 쓰세요:
      - character-architect에게 (_workspace/_handoff/concept-builder__character-architect.md): (1)주인공 핵심 설정 (2)전문 분야 특성 (3)서사 기점 (4)세계관의 사회 구조
      (...)
```

```ns-invoke
group: design-big-character
mode: sequential
roles:
  - role: character-architect
    outputs: ["_workspace/02_character-architect_sheet.md", "_workspace/_handoff/character-architect__plot-hook-engineer.md"]
    prompt: |
      당신은 character-architect 에이전트입니다.
      (...)
      concept-builder의 핸드오프 파일(_workspace/_handoff/concept-builder__character-architect.md)을 읽고,
      _workspace/01_concept-builder_bootstrap.md를 읽어 전체 부트스트랩을 숙지한 뒤
      큰 설계 캐릭터 시트를 작성하세요.
      (...)
```

그다음 `design-big-plot` 그룹(`plot-hook-engineer`, 두 핸드오프 파일을 읽은 뒤 작성)이 이어진다.

`reads`를 쓰는 경우의 예 (프롬프트가 파일을 가리키지 않을 때. 렌더러가 `[읽을 파일]` 문단을 붙인다):

```ns-invoke
group: example-with-reads
mode: sequential
roles:
  - role: plot-hook-engineer
    reads: ["_workspace/_handoff/orchestrator__plot-hook-engineer.md"]
    outputs: ["_workspace/03_plot-hook-engineer_guide.md"]
    prompt: |
      (...)
```
