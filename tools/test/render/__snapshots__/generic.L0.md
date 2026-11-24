# 스냅샷: Generic L0 polish-p1 (실제 core/)

<!-- ns-invoke group=polish-p1-ep{NNN} mode=parallel level=L0 -->
**역할 호출 `polish-p1-ep{NNN}`** (mode `parallel`, 역할 4개: `rule-checker`, `story-analyst`, `platform-optimizer`, `alive-enhancer`. 능력 수준 L0)

1. **변수 채우기.** 이 그룹의 실행 시점 변수(`{NNN}`, `{WORK_DIR}`처럼 중괄호 하나로 감싼 이름)를 스킬 앞 단계에서 정한 값으로 채운다. 아래의 경로와 펜스 안에도 같은 값을 쓴다(`.novel-studio/protocol/invocation.md` 5장). 펜스 안의 `attempt <N>`은 이번 실행 횟수로 채운다.
2. **상태 기록.** 상태 파일 `{WORK_DIR}/_workspace/_status/polish-p1-ep{NNN}.md`이 있으면 `.novel-studio/protocol/blackboard.md` 5장의 재개 규칙을 따른다. 실행할 역할마다 `pending (attempt N)`을 쓴다(형식은 같은 문서 3장).
3. **역할 연기.** 서브에이전트 없이 이 에이전트가 아래 역할을 선언 순서대로 하나씩 수행한다. 역할마다 `.novel-studio/protocol/capability-levels.md` 4장 절차를 따른다.
   1. `[역할 시작] <role> (그룹 polish-p1-ep{NNN}, attempt <N>)`을 출력한다. 재실행을 포함해 역할을 수행할 때마다 출력한다.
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

**역할 2. `story-analyst`** -> 출력: `{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md`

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

**역할 3. `platform-optimizer`** -> 출력: `{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md`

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

**역할 4. `alive-enhancer`** -> 출력: `{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md`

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
