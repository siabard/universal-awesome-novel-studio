# 스냅샷: Pi L2 대표 블록 (실제 core/)

## polish / polish-p1-ep{NNN}

<!-- ns-invoke group=polish-p1-ep{NNN} mode=parallel level=L2 -->
**역할 호출 `polish-p1-ep{NNN}`** (mode `parallel`, 역할 4개: `rule-checker`, `story-analyst`, `platform-optimizer`, `alive-enhancer`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/polish-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 역할마다 아래 작업 지시 전체를 그 역할의 작업 지시 파일에 쓴다(1단계에서 채운 값으로). 모두 쓴 뒤 사용자에게 `[진행] 역할 4개를 병렬 실행 중이다. 끝날 때까지 출력이 없다.`를 출력하고, 아래 명령을 bash 도구 한 번으로 실행한다. 명령 안의 경로도 1단계에서 채운 값으로 바꾼다. 명령은 모든 역할이 끝나야 돌아온다. 기다리는 동안 다른 명령으로 파일을 반복 확인하지 않는다.

   ```bash
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/rule-checker.md" > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/rule-checker.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/rule-checker.exit" ) &
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/story-analyst.md" > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/story-analyst.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/story-analyst.exit" ) &
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/platform-optimizer.md" > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/platform-optimizer.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/platform-optimizer.exit" ) &
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/alive-enhancer.md" > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/alive-enhancer.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/alive-enhancer.exit" ) &
   wait
   ```

   역할마다 실행 기록은 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/<role>.log`, 종료 코드는 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/<role>.exit`에 남는다.
4. **완료 확인.** 명령이 끝나면 역할마다 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 출력 파일이 모두 있고 비어 있지 않으며 `.exit`의 값이 `0`이면 `done`, 아니면 `failed`로 상태를 고친다. `failed`이면 종료 코드와 `.log`의 마지막 몇 줄을 사유로 `updated:` 줄에 적는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `rule-checker`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/rule-checker.md`, 출력: `{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 5축 진단 수행.
직전 2화({EPISODE_DIR}/ep{NNN-2}.md, {EPISODE_DIR}/ep{NNN-1}.md)도 전문 정독하여
호칭·금지표현·침묵 패턴이 직전 화와 겹치거나 충돌하는지 확인.

★ 설정문서 로드 (novel-config.md 기준):
- {CHAR_DETAIL} — 보이스표(종결어미·길이·패턴), 호칭 규칙표(화자×청자)
- {CHAR_CORE} — 주인공 감정 표현 규칙 (크랙 문법 등)

침묵 패턴 예외 캐릭터: {SILENCE_EXCEPT}

에이전트 정의(rule-checker.md)의 축별 체크리스트와 등급 기준을 따라
.novel-studio/skills/polish/references/12-axes.md 축1~5 참조하여 진단.
각 축의 grep 패턴으로 기계적 검출 후 정독으로 오탐 제거.
VOICE는 설정문서 보이스표, TITLE은 호칭 규칙표와 1:1 대조.
Rule Check Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md
```

**역할 2. `story-analyst`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/story-analyst.md`, 출력: `{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/story-analyst.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 SCENE + LOGIC + UNIFORM 3축 진단 수행.
.novel-studio/skills/polish/references/12-axes.md 축6·7·9 기준 참조.
직전 2화({EPISODE_DIR}/ep{NNN-2}.md, {EPISODE_DIR}/ep{NNN-1}.md)도 전문 정독.

★ 설정문서 로드 (novel-config.md 기준 — 수치·시간·설정 정본):
- {PLOT_DOC} — 해당 EP의 확정 수치 (면적·자금·수확량·인원·시간대)
- {BOOTSTRAP} — 매크로 수치 정본
- {CHAR_CORE} — 캐릭터 나이(생년 기준), 고유 설정 정본
- {VERIFY} — 검증 완료 수치 (있을 경우)

★★★ LOGIC 축은 반드시 서브카테고리를 독립 수행 ★★★

[TIMELINE] 시간 정합성 — 3단계 프로토콜 (생략 불가):
  1단계: 대상 EP + 직전 2화에서 모든 시간 마커 추출. 상대 시간은 절대 날짜로 변환.
  2단계: 같은 사건/약속에 대한 시간 참조가 EP 간 모순되는지 확인.
  3단계: 추출 결과를 표로 출력. '문제 없음'이라도 표는 반드시 출력.

[NUMBER] 수치 정합성:
  대상 EP에서 모든 숫자+단위 추출 → 직전 2화에서 같은 대상 grep 대조.
  EP 내 산술(나눗셈·곱셈·합산) 직접 계산 검증.
  추출 결과를 표로 출력.

[PLAUSIBILITY] 개연성:
  캐릭터 반응 모순, 비용 누락, 시대 고증 위반 검출.

{CUSTOM_AXES_PROMPT}

에이전트 정의(story-analyst.md)의 출력 형식을 정확히 따라
TIMELINE 추출 표, NUMBER 추출 표, 교차대조 결과를 반드시 포함한
Story Analysis Report를 출력하라.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md
```

**역할 3. `platform-optimizer`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/platform-optimizer.md`, 출력: `{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/platform-optimizer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 플랫폼 최적화 4축+특화 진단 수행.
직전 2화({EPISODE_DIR}/ep{NNN-2}.md, {EPISODE_DIR}/ep{NNN-1}.md)도 읽기.
직전 EP 마지막 500자 → 현재 EP 첫 1,000자 연결 자연스러움 확인.

★ 설정문서 로드 (novel-config.md 기준):
- {PLOT_DOC} — 해당 EP의 훅 유형·감정강도·비트 구조
- {PLOT_MACRO} — 핵심 전환 포인트 (있을 경우)
- {GUIDE} — 모바일 최적화 원칙 (있을 경우)

★ 플랫폼별 기준:
- novel-config.md의 target_platform은 문피아, 네이버시리즈, 카카오페이지, 리디, 조아라, 노벨피아 중 하나여야 함
- novel-config.md의 target_platform에 해당하는 플랫폼 가이드 참조
- _workspace/platform-guide-{platform}.md가 있으면 해당 파일의 기준 적용

에이전트 정의(platform-optimizer.md)의 축별 체크리스트를 따라
.novel-studio/skills/polish/references/12-axes.md 축8·10·11·12 참조하여 진단.
HOOK·OPENING·MOBILE·SUMMARY 각각 정량 측정(훅 강도, 대화 비율 등).
HOOK 유형은 설정문서의 해당 EP 훅 유형과 대조하여 평가.
핵심 전환 포인트 해당 시 훅 강도 4+ 필수.
Platform Optimization Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md
```

**역할 4. `alive-enhancer`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/alive-enhancer.md`, 출력: `{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/alive-enhancer.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 캐릭터 생동감 4축 진단 수행.
직전 2화({EPISODE_DIR}/ep{NNN-2}.md, {EPISODE_DIR}/ep{NNN-1}.md)도 읽어
동일 비언어 표현이 직전 화에서 반복 사용되는지 확인.

★ 설정문서 로드 (novel-config.md 기준):
- {CHAR_CORE} — 조연별 고유 긴장점, 주요 관계 곡선
- {CHAR_DETAIL} — 비언어 태그 팔레트, 호칭 규칙, 관계 변화표

alive-tracker.md에서 조연별 마지막 관계 이벤트 확인.
Alive Enhancement Report 형식으로 출력.

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md
```
<!-- /ns-invoke -->

## create / create-p1-ep{NNN}

<!-- ns-invoke group=create-p1-ep{NNN} mode=parallel level=L2 -->
**역할 호출 `create-p1-ep{NNN}`** (mode `parallel`, 역할 2개: `episode-architect`, `continuity-bridge`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/create-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 역할마다 아래 작업 지시 전체를 그 역할의 작업 지시 파일에 쓴다(1단계에서 채운 값으로). 모두 쓴 뒤 사용자에게 `[진행] 역할 2개를 병렬 실행 중이다. 끝날 때까지 출력이 없다.`를 출력하고, 아래 명령을 bash 도구 한 번으로 실행한다. 명령 안의 경로도 1단계에서 채운 값으로 바꾼다. 명령은 모든 역할이 끝나야 돌아온다. 기다리는 동안 다른 명령으로 파일을 반복 확인하지 않는다.

   ```bash
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/episode-architect.md" > "{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/episode-architect.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/episode-architect.exit" ) &
   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/continuity-bridge.md" > "{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/continuity-bridge.log" 2>&1; echo $? > "{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/continuity-bridge.exit" ) &
   wait
   ```

   역할마다 실행 기록은 `{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/<role>.log`, 종료 코드는 `{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/<role>.exit`에 남는다.
4. **완료 확인.** 명령이 끝나면 역할마다 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 출력 파일이 모두 있고 비어 있지 않으며 `.exit`의 값이 `0`이면 `done`, 아니면 `failed`로 상태를 고친다. `failed`이면 종료 코드와 `.log`의 마지막 몇 줄을 사유로 `updated:` 줄에 적는다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `episode-architect`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/episode-architect.md`, 출력: `{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md`

작업 지시는 아래 명세로 조립한다(`.novel-studio/protocol/invocation.md` 7.2). 명세에 적힌 항목을 모두 담는다. 명세가 "반드시 포함"이라고 한 블록은 글자 그대로 넣는다. 명세에 없는 지시를 더하지 않는다. 작업 지시는 역할 정의 문단, 조립한 프롬프트, 출력 지시 문단을 이 순서로, 사이에 빈 줄을 두고 이어 붙인 것이다.

역할 정의 문단:

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/episode-architect.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.
```

조립 명세:

````text
- 에이전트 정의 파일 경로 → 읽으라고 지시
- EP 번호
- 읽을 설정문서 경로 (novel-config.md에 정의된 경로를 사용):
  - 부트스트랩: `{CONFIG.bootstrap}` (novel-config.md의 bootstrap 경로)
  - 플롯가이드: `{PLOT_DOC}` (Step 0.4에서 ep_range_table로 결정된 경로)
  - 캐릭터시트 core: `{CONFIG.character_core}` (novel-config.md의 character_core 경로)
  - 캐릭터시트 detail: `{CHAR_DETAIL_EP}` (ep_range_table 세부 캐릭터 시트 우선, 없으면 공통 character_detail)
- novel-config.md의 가드레일, 커스텀 축
- **목표 분량 명시** (반드시 포함):
  ```
  blueprint 헤더의 '목표 분량' 항목은 반드시 아래 값을 사용한다:
  - 초안 목표(draft_chars): {CREATE_CFG.draft_chars}자
  플랫폼 상식(문피아 3,000~4,000자 등) 기반의 자체 추론을 절대 사용하지 말 것.
  novel-config.md의 [create] 섹션 값이 없을 경우 기본값 8,000~10,000자 사용.
  ```
- 경로 제한 지시 (위 공통 지시 포함)
- **허용 경로 화이트리스트** (프롬프트에 반드시 포함):
  ```
  이 작업에서 읽을 수 있는 파일은 아래 목록이 전부다.
  목록에 없는 파일은 어떤 이유로든 읽지 마라:
  0. .novel-studio/agents/episode-architect.md (자신의 에이전트 정의)
  1. {CONFIG.bootstrap}
  2. {PLOT_DOC}
  3. {CONFIG.character_core}
  4. {CHAR_DETAIL_EP}
  5. novel-config.md
  위 6개 파일 외의 읽기 시도는 경로 제한 위반이다.
  ```
- 출력 경로: `{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md`
````

출력 지시 문단:

```text
[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md
```

**역할 2. `continuity-bridge`** -> 작업 지시 파일 `{WORK_DIR}/_workspace/_tasks/create-p1-ep{NNN}/continuity-bridge.md`, 출력: `{WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md`

작업 지시는 아래 명세로 조립한다(`.novel-studio/protocol/invocation.md` 7.2). 명세에 적힌 항목을 모두 담는다. 명세가 "반드시 포함"이라고 한 블록은 글자 그대로 넣는다. 명세에 없는 지시를 더하지 않는다. 작업 지시는 역할 정의 문단, 조립한 프롬프트, 출력 지시 문단을 이 순서로, 사이에 빈 줄을 두고 이어 붙인 것이다.

역할 정의 문단:

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/continuity-bridge.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.
```

조립 명세:

```text
- 에이전트 정의 파일 경로 → 읽으라고 지시
- EP 번호
- 읽을 문서 경로:
  - 이전 N화: `{EPISODE_DIR}/ep{N-2}.md`, `{EPISODE_DIR}/ep{N-1}.md`
  - alive-tracker: `{WORK_DIR}/alive-tracker.md` (존재 시)
  - delta-tracker: `{DESIGN_DIR}/delta_tracker_*.md` (존재 시)
  - verification: `{DESIGN_DIR}/verification_*.md` (존재 시)
- EP001 창작 시: 이전 에피소드 대신 부트스트랩 초기 상태를 요약하라고 지시
- 경로 제한 지시 (위 공통 지시 포함)
- 출력 경로: `{WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md`
```

출력 지시 문단:

```text
[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- {WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md
```
<!-- /ns-invoke -->

## propose / propose-research

**리서치 사전 점검** (`needs: web.search`): 아래 역할 호출 전에 `.novel-studio/protocol/research-fallback.md` 3.1의 사전 점검을 한다. 리서치 모드가 `manual`이면 같은 문서 3.5, `skipped`이면 3.6을 따르고 아래 역할 호출은 실행하지 않는다. 모드를 정한 뒤 사용자에게 아래 문구 중 해당하는 것을 그대로 한 번 출력한다(`web`이면 출력하지 않는다).

- `search-only`, 또는 웹 조회 도구가 없는 `mcp`: `[알림] 이 호스트는 웹 검색은 되지만 웹 페이지 조회가 안 된다. 리서치는 검색 결과의 스니펫만으로 진행하므로 상세도가 낮을 수 있다.`
- `skipped`: `[경고] 웹 리서치를 생략했다. 설계는 장르 DNA 프레임워크와 입력 정보만으로 진행하며, 전문 분야 고증이 약할 수 있다. 산출물 보고서에 리서치 미반영이 표시된다.`

<!-- ns-invoke group=propose-research mode=sequential level=L2 -->
**역할 호출 `propose-research`** (mode `sequential`, 역할 1개: `domain-researcher`. 능력 수준 L2)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `_workspace/_status/propose-research.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 실행.** 아래 역할을 선언 순서대로 하나씩 실행한다. 역할마다 작업 지시 전체를 그 역할의 작업 지시 파일에 쓰고(1단계에서 채운 값으로), 아래 명령 중 그 역할의 줄을 bash 도구로 실행한다. 명령 안의 경로도 1단계에서 채운 값으로 바꾼다. 실행 전에 사용자에게 `[진행] <role> 실행 중이다. 끝날 때까지 출력이 없다.`를 출력한다.

   ```bash
   pi -p --no-session --model anthropic/claude-x --thinking medium @"_workspace/_tasks/propose-research/domain-researcher.md" > "_workspace/_tasks/propose-research/domain-researcher.log" 2>&1; echo $? > "_workspace/_tasks/propose-research/domain-researcher.exit"
   ```

   실행 기록은 `_workspace/_tasks/propose-research/<role>.log`, 종료 코드는 `_workspace/_tasks/propose-research/<role>.exit`에 남는다.
4. **완료 확인.** 역할 명령이 끝날 때마다 `.novel-studio/protocol/blackboard.md` 4장 기준으로 확인한다. 출력 파일이 모두 있고 비어 있지 않으며 `.exit`의 값이 `0`이면 `done`, 아니면 `failed`로 상태를 고친다. `failed`이면 종료 코드와 `.log`의 마지막 몇 줄을 사유로 `updated:` 줄에 적는다. 그다음 역할로 간다.
5. **그룹 마감.** 모든 역할이 `done`이면 상태 파일의 `updated:` 줄에 완료를 적고 다음 단계로 간다. `failed`가 있으면 이 스킬의 에러 처리를 따른다(`.novel-studio/protocol/blackboard.md` 4.2).

**역할 1. `domain-researcher`** -> 작업 지시 파일 `_workspace/_tasks/propose-research/domain-researcher.md`, 출력: `_workspace/00_research/R1_장르DNA.md`, `_workspace/00_research/R2_플랫폼전략.md`, `_workspace/00_research/R5_기존작분석.md`

작업 지시 (펜스 내용 전체):

```text
[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/domain-researcher.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.

당신은 domain-researcher 서브에이전트입니다.
다음 리서치를 수행하세요:

1. R1 장르 DNA 분석:
   - 장르: {장르}
   - 분석 항목: 필수 서사 공식, 독자 기대 패턴, 성공작의 공통 요소, 차별화 가능 지점
   - `.novel-studio/skills/design/references/genre-dna-framework.md`를 읽고 프레임워크 숙지

2. R2 플랫폼 전략 분석:
   - 플랫폼: {플랫폼}
   - 분석 항목: 유료 전환 구조, 독자 성향, 인기 장르 분포, 무료/유료 구간 전략

3. R5 기존작 분석:
   - 장르: {장르}, 소재: {컨셉}
   - 분석 항목: 유사 소재 기존작 상위 10개, 각 작품의 셀링포인트와 구조, 독자 반응(칭찬/불만), 공통 클리셰, 차별화 성공 사례, 미개척 영역
   - 3개 안의 차별화를 위해 기존작과의 빈틈(gap)을 명확히 도출할 것

출력:
- _workspace/00_research/R1_장르DNA.md
- _workspace/00_research/R2_플랫폼전략.md
- _workspace/00_research/R5_기존작분석.md

[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.
- _workspace/00_research/R1_장르DNA.md
- _workspace/00_research/R2_플랫폼전략.md
- _workspace/00_research/R5_기존작분석.md
[리서치 모드] 작업을 시작하기 전에 _workspace/00_research/_status.md의 mode를 확인하고 .novel-studio/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).
```
<!-- /ns-invoke -->
