# 헌법만들기

이 프로젝트는 `https://github.com/MJbae/awesome-novel-studio` 을 분석하여 새롭게 재구성하는 프로젝트이다.

해당 프로젝트는 AI 웹소설 창작 하네스(AI Web Novel Creation Harness)로, 한국어와 영어를 모두 지원하며 에피소드 중심의 장편 웹소설 제작 전 과정을 자동화·체계화한 프로젝트이다.

8개 전문 에이전트 + 10개 스킬이 있으며, 단일 프롬프트로 소설을 한 번에 생성할 때 발생하는 설정 붕괴, 문체 단조로움, 장편 맥락 유실 문제(저장소 문서에서 정의한 The Three Walls of Long-Form AI Fiction)를 해결하기 위해 18개의 전문 에이전트(Specialist Agents)와 10개의 워크플로우 스킬(Skills)을 결합했다고 한다.

플러그인 매니페스트(.claude-plugin/), 슬래시 커맨드(commands/), 그리고 서브에이전트 호출 문법(Task 툴 등)이 Claude Code 규격으로 패키징되어 있는 해당 프로젝트를 Pi(pi-coding-agent)나 OpenCode, Codex CLI, Cursor 등 어떤 에이전트 환경에서도 동일하게 동작하는 중립적(Agent-Agnostic) 구조로 재편집하고자한다.

`master` 브랜치를 기반으로 `feature/universal-agent-support` 라는 브랜치를 구성하고, 이 브랜치를 기준으로 작업을 하도록 하라.

해당 프로젝트를 읽고  `specs` 디렉토리에 헌장을 구성하라.

- `specs/mission.md` : 프로젝트의 목적과 목표를 정의한다.
- `specs/tech_stack.md` : 어떤 기술을 사용할 것인지 정의한다.
- `specs/roadmap.md` : 단계별로 구축전략과 task 를 정의한다.

문서를 즉시 만들지말고, 일단 나와 톤, 테크스택에 대한 의사결정, 로드맵의 상세 사항에 대해 인터뷰하도록 하라.

## 헌법 관련 인터뷰 


### A. 톤과 미션

A1.한국어 본문에 기술 용어는 영어 병기

A2. (a) 규범형: RFC 2119의 MUST/SHOULD로 결정 사항을 못 박고 근거는 짧게 적습니다. 다만 근거가 필요한 경우라면 별도의 문서를 만들어 해당 내용을 설명하고 이를 연결시키도록 하라.

A3. (a)

A4. (a)

A5. ★ 이번 범위에서는 빼고 로드맵의 후속 단계로 둔다.
 
 
### B. 기술 스택

B1. ★ 1순위는 Claude Code(회귀 방지용)와 PI(실제 사용목적). 2 순위는 Oh my pi 와 ANtigravity 이다.

B2. (a)
B3. (a) PI 생태계에 맞추어 TypeScript 로 하라.
B4. 추천한 방향에 동의한다.

B5. 추천안을 따른다.
B6. 추천안을 따른다. 다만 사용자에게 MCP 설치를 하겠느냐정도는 묻도록 하라.
B7. 추천안을 따른다.
B8. (b) 안을 쓴다. 소설을 쓸 때는 변환된 결과물을 소설 디렉토리에 올려놓고 PI 등 다른 에이전트들을 실행시켜서 사용하는 식이 될 것이다.
B9. 추천안을 쓴다. github actions 는 뺀다. 소설의 작성은 무조건 로컬에서만 한다.
 
 
### C. 로드맵

C1. 초안 순서는 괜찮다. 필요하다면 더 잘게 각 Phase를 나누어도 된다.
C2. 추천안을 따른다. 체크박스는 유니코드말고 markdown의 체크박스 형식을 사용하라. (unicode 그림문자는 가급적 쓰지마라.)
C3. 1인 작업 기준이다. 일정이나 마감을 넣을 필요는 없으며 순서만 정하라.
C4. 넣도록 하라. 
C5. 가급적 런타임 의존이 적도록 하라. 원본과 비슷한 슬래시코드가 지원되면 좋겠다(필수는 아니지만 있으면 좋다. OpenSpec처럼 명령어들이 지원되는 것이 편리하기 때문). 또한 간단한 5화 분량의 미니 소설을 만드는 튜토리얼 문서를 넣어 처음 사용하는 사람들이 헤메지 않도록 도와줬으면 좋겠다.


## 헌법 2차 결정사항

원본 이력과 미연결 부분을 해결하기위해서 서브 디렉토리로 awesome-novel-studio 를 두고, 원본 github 프로젝트를 여기에 sub module로 넣는 방법을 고려하라. 즉, 지금처럼 프로젝트 최상단에 awesome-novel-studio를 두고 작업하는 것이 아니라 실질적으로 분리하여 버전업에 대한 문제를 해결하고자한다.

이를 통해서 해당 프로젝트가 업데이트되면 일련의 변환과정을 따라 범용 에이전트 식으로 포팅되면 된다.

또한 슬래시 커맨드는 ns- 접두사를 모두 붙이는 방식으로 전환하도록 하라.

위의 내용을 반영하도록 하라.


# Phase 0


@specs/roadmap.md 에서 진행해야할 다음 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

사전 작업으로 루트에 남은 이전의 MJbae/awesome-novel-studio 스냅샷 찌꺼기들을 삭제하도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 0 문의사항 


- Q1: 추천안을 반영한다.
- Q2: 추천안을 반영한다.
- Q3: Oh My Pi, Antigravity, claude code, opencode 가 이미 설치되어있다.
- Q4. 추천안을 반영한다. 나중에 회귀 기준선 진행시 관련한 자세한 방법을 설명하도록 하라.
- Q5. 제안안을 반영한다.
- Q6. 기준선 모델을 claude의 opus 5.5 의 medium 이다.
- Q7. 추천안을 반영한다.
- Q8. 추천안을 반영한다.

## Phase 0 진행 문의


1. 추천안을 따른다.
2. 추천안을 따른다.
3. 반영하라.
4. 아래와 같이 결과가 나온다.
  4-1 : ns-cmd-agent, ns-probe-agent, ns-probe-agents
  4-2 : NSPROBE-CMD-AGENTWF EP001-EP005 (보였다)
  4-3 : NSPROBE-SKILL-AGENT (보였다)
  4-4 : NSPROBE-SKILL-AGENTS (보였다)
  4-5 : 
  ```
  
  {
  "ctx_markers": [
    "NSPROBE-CTX-AGENTS",
    "NSPROBE-CTX-GEMINI"
  ],
  "skills": [
    "ns-probe-agent",
    "ns-probe-agents"
  ],
  "tools": [
    "run_command",
    "manage_task",
    "read_file",
    "write_file",
    "edit_file",
    "search_web",
    "define_subagent",
    "invoke_subagent",
    "send_message",
    "manage_subagents",
    "ask_question",
    "search_marketplace",
    "list_plugin_accounts",
    "schedule",
    "run_workflow",
    "swarm"
  ]
}
```
  4-6 : 맥인데 그런 설정메뉴는 보이지 않는다.
  4-7 : 맥인데 그런 설정메뉴는 보이지 않는다.
  
4번 설정 부분에 대해서 추가로 확인해야할 부분이 있다면 추가질의를 해달라.


## Baseline

 ```sh
   mkdir -p ~/novels/ns-sandbox/baseline-claude/_logs
   cd ~/novels/ns-sandbox/baseline-claude
   claude --version        # RUN_LOG에 기록 2.1.322 (Claude Code)

   CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude \
     --plugin-dir /Users/siabard/project/novel_writing/awesome-novel-studio/upstream/awesome-novel-studio \
     --model claude-opus-5-5 \
     --effort medium
 ```

 - 실험 플래그를 켜는 이유는 원본이 에이전트 팀 기능을 전제로 만들어졌기 때문입니다.
 - 폴더 신뢰를 물으면 신뢰를 선택하세요.
 - 승인 요청이 자주 뜨니 "이 세션 동안 항상 허용"을 고르시면 편합니다.


# Phase 1 


@specs/roadmap.md 에서 진행해야할 다음 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 1 결정사항 


# Phase 2


@specs/roadmap.md 에서 진행해야할 Phase 2 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 2 질의 


- Q1: 추천안을 따른다.
- Q2: 추천안을 따른다.
- Q3: 추천안을 따른다.
- Q4: 추천안을 따른다.
- Q5: 추천안을 따른다.
- Q6: 추천안을 따른다.
- Q7: 추천안을 따른다.
- Q8: 추천안을 따른다.
- Q9: 추천안을 따른다.
- Q10: 추천안을 따른다.
- Q11: 추천안을 따른다.
- Q12: 추천안을 따른다.

# Phase 3


@specs/roadmap.md 에서 진행해야할 Phase 3 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* 를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 3 Question.

- Q1: 추천안을 따른다.
- Q2: 추천안을 따른다.
- Q3: 추천안을 따른다.
- Q5: 추천안을 따른다.
- Q6: 추천안을 따른다.
- Q7: 추천안을 따른다.
- Q8: 추천아을 따른다.

Q4에 대한 추가적인 질문이 있다. 왜 Claude Code subagent로 설치하겠다고 하는가? 현재 프로젝트는 코드 에이전트의 종류에 상관없이 실행가능한 설정을 만드는 것인데, 특정 코드 에이전트를 위한 기법으로 중요한 개념(role)을 구성하는 이유는 무엇인가?

# Phase 4


@specs/roadmap.md 에서 진행해야할 다음 단계를 확인하고 브랜치를 만들어라. 
기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.

또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* , @specs/audit/* 내 문서를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 4 결정사항..

- Q1: 추천안을 따른다.
- Q2: 추천안을 따른다.
- Q3: 추천안을 따른다.
- Q4: 추천안을 따른다. 단 필요한 MCP 서버가 있는지 먼저 알려주고, 필요하다면 MCP 서버를 설치할 방법을 가이드해야한다. 지금 단계에서 Pi에 MCP를 설치해도 된다면 해당 작업을 이번 작업에 포함시키도록 하라.
- Q5: 추천안을 따른다.
- Q6: 추천안을 따른다. Oh My Pi는 이제 Claude에 연결되어있어 공급자 한도 문제를 겪지않는다.
- Q7: 추천안을 따른다.
- Q8: 추천안을 따른다.
- Q9: 추천안을 따른다.
- Q10: 추천안을 따른다. 네트워크 접근허가가 필요하다면 관련 절차를 설명하도록 하라.
- Q11: 추천안을 따른다.
- Q12: 추천안을 따른다.

일단 문서를 고치기만하고 작업진행은 하지마라. 아직 md 파일에 대한 리뷰가 끝나지않았다.

## Phase 4 중간 진행 


1. 12개가 나온다.

2. 신뢰 승인없이 웹소설 제안을 받는다. 신뢰를 승인하고 나면 12개의 /ns- 코맨드가 나온다. 또한 영구 신뢰로 남는 것을 확인했다.

3. 네트워크를 사용해도 좋다.

4. CC-1에 대해서는 추천안을 사용하라. PL0-1 관련해서도 추천안대로 이용하라. 

## Phase 4 2차 

- O1: /ns- 로 시작하는 명령어는 총 12개로 중복없이 한 번씩만 나온다.
- A1: /ns- 로 12개가 나온다.
- A2: rule-checker, story-analyst, platform-optimizer, alive-enhancer 4개 서브 에이전트가 돌았다. 이것이 ns-polish 인지는 모르겠다. 이 부분에 대해서는 판단하라.
- A3: 역할 4개가 나온다. A2와 동일한 것으로 보아 ns-polilsh 가 정상적을 골라진 것 같다.


 그룹 12 처리 방향은 추천대로 해도 된다.
 
Pi L0 글자수 판정역시 권고안을 따른다.

# Phase 5

@specs/roadmap.md 에서 진행해야할 Phase 5 단계를 확인하고 브랜치를 만들어라.

기능 명세에 대해 궁금한 부분은 나에게 묻도록하라.
또한 아래와 같이 specs 하위에 기능 명세의 세부내용을 작성하라.

- 이번 작업에 대해 specs 디렉토리 아래에 YYYY-MM-DD-phase-n-feature-name 디렉토리를 생성하라.
- 해당 디렉토리에는 아래 파일들을 생성시키도록 하라.
  - `plan.md` : 번호가 매겨진 일련의 작업 그룹.
  - `requirements.md` : 진행 영역, 의사결정내용, 컨텍스트.
  - `validation.md` : 작업이 잘 진행된 것을 확인하는 방법과 머지 가능 여부.


master 브랜치를 기준으로 새로운 브랜치를 만들도록 하라.

@specs/mission.md 와 @specs/tech_stack.md, @specs/decisions/* , @specs/audit/* 내 문서를 가이드삼고, 문서만 먼저 생성하고 실제 리뷰후 진행할 것이므로 작업은 진행하지 않도록 하라.

## Phase 5 


- Q1: 튜토리얼은 별도의 세션에서 직접 진행할 것이다.
- Q2: 추천안에 따른다.
- Q3: 추천안에 따른다.
- Q4: 추천안에 따른다.
- Q5: clone 이 필요한가? 이 프로젝트의 publish 는 수동으로 할 것이다.
- Q6: 추천안을 따른다.
- Q7: 티어 2 테스트는 시간 관계상 Oh My Pi 에 대해서만 가이드한다.
- Q8: 추천안을 따른다.
- Q9: git remote 에 대한 부분은 프로젝트의 스코프가 아니다. 로컬에 대한 git 처리만 하라.
- Q10: 추천안을 따른다.

관련한 phase 5 의 spec 문서를 작성하고 해당 문서에 대한 리뷰가 끝날 때까지 실제 작업은 보류하라.
