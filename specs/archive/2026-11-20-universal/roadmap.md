# Roadmap — 단계별 구축 전략

> 1인 작업 기준이다. 일정과 마감 없이 **순서와 의존 관계**만 정의한다.
> 작업 브랜치: Phase마다 `master`에서 `feature/phase-N-<이름>` 브랜치를 만들고, Phase 명세는 `specs/YYYY-MM-DD-phase-N-<이름>/`(plan, requirements, validation)에 둔다. 예: Phase 0은 `feature/phase-0-restructure-audit`, [명세](2026-11-20-phase-0-restructure-audit/requirements.md)
> 관련 문서: [mission.md](mission.md) · [tech_stack.md](tech_stack.md) · [decisions/](decisions/README.md)

## 표기 규칙

- 작업 ID: `P{phase}-T{번호}`. 하위 단계는 `P2-A`처럼 묶는다.
- 각 작업 항목에는 **산출물**, **완료 조건(DoD)**, **의존**을 적는다.
- 완료한 항목은 `- [x]`로 바꾸고, 커밋 메시지에 작업 ID를 적는다 (예: `feat(P3-T02): pi adapter`).
- 한 Phase의 작업이 모두 완료되면 Phase 종료 조건(Exit Criteria)을 확인한 뒤 다음 Phase로 넘어간다(MUST).

## 전체 흐름

```
P0 저장소 재구성·감사 -> P1 포팅 기반 -> P2 오케스트레이션 프로토콜 -> P3 렌더러·어댑터
   -> P4 검증·원본 업데이트 리허설 -> P5 문서·튜토리얼·릴리스 -> P6 후속(범위 외)
```

핵심 데이터 흐름 (tech_stack.md 4장):
`upstream/awesome-novel-studio` --(ns port)--> `core/` --(ns install --host)--> `<novel-dir>/.novel-studio/`

---

## P0. 저장소 재구성, 감사, 기준선

목표: 원본을 서브모듈로 분리하고, 변환 대상을 빠짐없이 파악하고, 회귀 비교에 쓸 기준선을 확보한다.

- [x] **P0-T01** 저장소 재구성과 원본 서브모듈 도입 (ADR-0010)
  - 산출물
    - `upstream/awesome-novel-studio/` 서브모듈 (`.gitmodules`)
    - 루트의 원본 스냅샷 제거: `agents/`, `skills/`, `.claude-plugin/`, `README.md`, `README_KO.md`, `index.html`, `.nojekyll`. `.claude/settings.json`은 원본 저장소에 있는 파일이면 제거하고, 로컬 설정이면 추적에서만 뺀다
    - `LICENSE`(Apache-2.0)는 유지하고 `NOTICE`(원본 출처와 저작권 표기)를 추가
    - `.gitignore` 정리 (`dist/` 추가)
    - 임시 `README.md` (재구성 사실과 `specs/` 안내)
  - DoD
    - 서브모듈이 가리키는 원본 커밋의 트리가 `master` 스냅샷(c1ea295)과 같다. 다르면 차이를 `specs/audit/snapshot-vs-upstream.md`에 기록하고, 고정할 커밋을 결정한다.
    - `git clone --recurse-submodules`로 새로 받았을 때 서브모듈이 채워진다.
    - 루트에 원본 파일이 남아 있지 않다.
  - 의존: 없음
- [x] **P0-T02** 호스트 능력 검증
  - 산출물: `specs/audit/host-capabilities.md`. tech_stack.md 5장의 `(검증)` 항목을 모두 확정한다.
  - DoD: Claude Code, Pi, Oh My Pi, Antigravity 각각에 대해 컨텍스트 파일, 스킬 위치, 슬래시 커맨드(`ns-` 이름 사용 가능 여부 포함), 서브에이전트, 웹 검색, MCP의 동작을 직접 실행해 확인하고 기록한다. tech_stack.md 매트릭스를 갱신한다.
  - 의존: 없음
- [x] **P0-T03** Pi 서브에이전트 경로 평가
  - 산출물: `specs/audit/pi-subagent-options.md`. 결론은 ADR로 남긴다 (ADR-0012 예정).
  - DoD: (a) `subagent` 예제 확장과 (b) bash `pi -p` 서브프로세스 방식을 비교한다. 병렬성, 컨텍스트 격리, 설치 부담, 런타임 의존을 평가하고 L1/L2 채택 여부를 결정한다.
  - 의존: P0-T02
- [x] **P0-T04** Claude 종속성 전수 목록과 변환 계층 배정
  - 산출물: `specs/audit/claude-dependencies.md` (원본 파일:줄, 토큰 유형, **처리 계층**: rule / transform / overlay, 담당 작업 ID)
  - DoD: tech_stack.md 4.7의 금지 토큰, 도구 이름 지시어, 명령 표기, 깨진 상대참조(`bootstrap`, `character`, `plot-hook`의 `references/genre-dna-framework.md`)가 모두 목록에 있고, 각 항목에 처리 계층과 작업 ID가 배정되어 있다.
  - 의존: P0-T01
- [x] **P0-T05** 소규모(5화) 적합성 분석
  - 산출물: `specs/audit/mini-scale-analysis.md`
  - DoD: 원본 프롬프트 중 25화 단위, 300화 규모를 전제한 규칙(예: 핵심 역량 모듈 10개 이상, 무료 구간 전략)을 찾아 정리하고, 5화 튜토리얼에서 각각을 어떻게 다룰지 결정한다. 선택지는 `novel-config.md` 설정으로 우회 / 튜토리얼에서 안내 / 오버레이(방법론 변경이므로 최후 수단)다.
  - 의존: P0-T04
- [x] **P0-T06** Claude Code 회귀 기준선 확보
  - 산출물: `examples/mini-novel/_baseline/claude-code/` (원본 하네스로 만든 5화 산출물 스냅샷)
  - DoD: 서브모듈의 원본을 Claude Code 로컬 플러그인(`--plugin-dir upstream/awesome-novel-studio`)으로 불러와 propose -> design-big -> create(EP001-EP005) -> polish를 완주한다. 산출물 파일 목록, `novel-config.md`, `fix_plan.md` 판정 기록을 보존한다.
  - 의존: P0-T01, P0-T05

**Exit Criteria**: 원본이 서브모듈로 분리되어 있다. 호스트 매트릭스에 `(검증)` 항목이 없다. 종속성 목록의 모든 항목에 처리 계층과 작업 ID가 배정되어 있다. 기준선 스냅샷이 있다.

---

## P1. 포팅 기반 (Port Foundation)

목표: `ns port`의 골격과 1계층 규칙을 완성해, 원본에서 `core/`를 재현 가능하게 생성한다. 오케스트레이션 변환은 P2에서 다룬다.

### P1-A. 툴체인과 엔진

- [x] **P1-T01** 툴체인 골격
  - 산출물: `package.json` (런타임 의존 0), `tsconfig.json` (tech_stack 2장 제약), `tools/ns.ts` (`node:util` `parseArgs` 기반 서브커맨드 라우팅), `tools/test/`
  - DoD: `node tools/ns.ts --help`가 동작하고 `npm run typecheck`와 `npm test`가 통과한다.
  - 의존: 없음
- [x] **P1-T02** frontmatter 파서와 원본 로더
  - 산출물: 서브모듈의 마크다운 38개(에이전트 18, `SKILL.md` 10, references 10)를 읽는 로더, 원본 커밋과 버전 조회(`git`, `plugin.json`), `ns upstream status`
  - DoD: frontmatter가 있는 28개 파일(에이전트 18, `SKILL.md` 10)의 frontmatter를 모두 파싱하고 단위 테스트가 있다. 서브모듈 작업 트리에 변경이 있으면 오류를 낸다.
  - 의존: P1-T01, P0-T01
- [x] **P1-T03** 포팅 엔진 골격
  - 산출물: 단계 파이프라인(로드 -> 규칙 -> 구조 변환 -> 오버레이 -> 사후 검사), `core/` 출력, `port/upstream.lock.json`, `core/PORTED_FROM.md`, `--dry-run`(재생성 결과를 커밋된 `core/`와 비교)
  - DoD: 규칙이 하나도 없어도 원본을 `core/`로 그대로 복사하고 lock 파일을 기록한다. 같은 입력이면 같은 출력이 나온다(재현성 테스트).
  - 의존: P1-T02
- [x] **P1-T04** 금지 토큰 목록과 사후 검사
  - 산출물: `port/forbidden-tokens.ts`, 사후 검사 단계
  - DoD: 남아 있는 금지 토큰을 파일:줄로 보고하고 `port`를 실패시킨다. 지금 시점에서는 실패하는 것이 정상이며, 남은 토큰 수가 P0-T04 목록과 맞는다. 목록에는 tech_stack 4.7의 보강 토큰(P0-T04 F-07)을 포함한다. 토큰이 없는 의미상 대상 구간(F-06, "에이전트 팀" 선언 등)은 오버레이 목록으로 관리하고, 문구 토큰으로 추가할지 이 작업에서 결정한다.
  - 의존: P1-T03, P0-T04

### P1-B. 1계층 규칙

- [x] **P1-T05** 규칙 `ns-root`, `cross-skill-ref`
  - DoD: `core/`에 `CLAUDE_PLUGIN_ROOT`가 0건이다. 모든 스킬 간 참조가 `{{NS_ROOT}}/skills/<skill>/...` 형태이고 실존한다. 규칙 단위 테스트가 있다.
  - 의존: P1-T03
- [x] **P1-T06** 규칙 `tool-names`와 능력 용어집
  - 산출물: `protocol/capabilities.md`, 규칙 모듈
  - DoD: 종속성 목록의 도구 이름 항목이 모두 처리되었다. 용어집에 Tier 1·2 호스트 매핑이 있다. 용어집은 셸 실행(shell)과 검색 카운트(search.count) 능력을 포함하고, 원본의 "Claude Code 내장 Grep 도구만 사용, Bash 금지" 지시는 "검색 카운트 능력으로 센다. 스크립트 작성·실행은 금지하되 단일 `grep -c` 명령은 허용"으로 중립화한다(P0-T04 F-03, F-04, P0-T02 H-04).
  - 의존: P1-T03, P0-T02
- [x] **P1-T07** 규칙 `writing-rules`와 템플릿
  - 산출물: 규칙 모듈, `templates/WRITING_RULES.md`
  - DoD: `core/`에서 `CLAUDE.md`가 폴백 설명 문맥에만 남아 있다. 원본에서 "CLAUDE.md의 보이스표/호칭표"를 정본으로 가리키던 부분(`12-axes.md`)의 의미가 바뀌지 않았다.
  - 의존: P1-T03
- [x] **P1-T08** 규칙 `command-prefix` (ADR-0011)
  - DoD: 사용자에게 보여 주는 명령 표기 10개와 별칭이 모두 `/ns-*`로 바뀐다. 경로(`skills/create/` 등)와 일반 텍스트는 바뀌지 않는다. 경계 사례 단위 테스트가 있다.
  - 의존: P1-T03
- [x] **P1-T09** frontmatter 규격 검사
  - DoD: `core/`의 모든 `SKILL.md`가 Agent Skills 규격(name 규칙, 디렉토리명 일치, description 1024자 이하)을 지킨다. 위반은 `port` 실패로 보고한다.
  - 의존: P1-T03
- [x] **P1-T10** `AGENTS.md` 진입점 템플릿
  - 산출물: `templates/AGENTS.block.md` (하네스 소개, `/ns-*` 명령 목록, 파이프라인 순서, `.novel-studio/protocol/` 읽기 지시, 능력 수준 표시 자리)
  - DoD: 템플릿만 읽어도 에이전트가 사용할 수 있는 명령과 순서를 알 수 있다. 마커 블록 형식을 지킨다.
  - 의존: P1-T06, P1-T08

**Exit Criteria**: `ns port` 실행 시 남은 금지 토큰이 오케스트레이션 문법(P2 대상)뿐이다. `port --dry-run`이 재현성을 확인한다.

---

## P2. 오케스트레이션 프로토콜 (Orchestration Protocol)

목표: 서브에이전트 호출과 팀 통신을 2계층 구조 변환과 3계층 오버레이로 호스트 중립 규약에 맞춘다.

### P2-A. 규약 정의

- [x] **P2-T01** 능력 수준 규약
  - 산출물: `protocol/capability-levels.md`
  - DoD: L0/L1/L2의 정의, 저하 규칙, 저하 시 사용자 알림 문구, L0에서 역할 전환 시 맥락 격리 절차(역할 시작 선언 -> 역할 파일 읽기 -> 출력 파일 쓰기 -> 역할 종료 선언 -> 다음 역할은 블랙보드 파일만 근거)가 명시되어 있다.
  - 의존: P0-T02
- [x] **P2-T02** 호출 블록 규약
  - 산출물: `protocol/invocation.md` (`ns-invoke` 스키마, 필드 의미, 변수 치환 규칙, 레벨별 렌더링 의미론)
  - DoD: 원본의 모든 호출 패턴(병렬 fan-out, 순차, REWRITE 재시도 루프, 백그라운드 실행)을 이 스키마로 표현할 수 있다. 원본의 두 호출 표기, 즉 형식 A(프롬프트 원문이 있는 `Agent("role"): prompt:`)와 형식 B(`**Agent N: role**` 아래 "프롬프트에 포함할 정보" 명세)를 모두 담는다(P0-T04 F-01).
  - 의존: P2-T01
- [x] **P2-T03** 블랙보드 규약
  - 산출물: `protocol/blackboard.md` (`_status/`, `_handoff/` 형식, 완료 판정, 재시도와 실패 처리, 세션 중단 후 재개 규칙)
  - DoD: 원본의 `SendMessage`, `TaskCreate`, `TaskGet` 사용처마다 대체 방식이 정의되어 있다.
  - 의존: P2-T01

### P2-B. 엔진 확장

- [x] **P2-T04** 오버레이 엔진
  - 산출물: 제목 앵커 구간 추출, `upstream_sha256` 검증, 구간 교체, `ns port --accept <overlay>`
  - DoD: 원본 구간이 바뀌면 `port`가 실패하고 해당 오버레이와 원본 diff를 보여 준다. 픽스처 기반 단위 테스트가 있다. 제목보다 작은 블록 단위 앵커(예: `create` Step 1의 배경 실행 대기 블록, OV-23)를 지원할지 결정하고 기록한다(P0-T04 F-05).
  - 의존: P1-T03
- [x] **P2-T05** 구조 변환 `agent-call -> ns-invoke`
  - DoD: 원본의 `Agent("<role>"): prompt: ...` 패턴을 파싱해 `ns-invoke`로 바꾸고, 프롬프트 본문을 한 글자도 바꾸지 않는다(테스트로 확인). 병렬 여부를 판단할 수 없는 패턴은 실패로 보고한다.
  - 유예 목록: 구조 변환이 지우는 토큰이 있으면 해당 작업(P2-T06 ~ P2-T08) 항목의 개수를 실제 값으로 고친다(Phase 1 Q2).
  - 의존: P2-T02, P1-T03

### P2-C. 스킬별 적용

- [x] **P2-T06** 파이프라인형 스킬: `polish`, `create`, `rewrite`, `propose`
  - DoD: 네 스킬의 서브에이전트 호출이 모두 `ns-invoke`로 바뀐다. 자동 변환이 안 되는 구간(`run_in_background` 문구, REWRITE 최대 2회 루프 설명 등)은 최소 범위의 오버레이로 처리한다. 재시도 조건과 판정 게이트가 원본과 같다.
  - 유예 목록: `port/deferred-tokens.json`에서 담당이 `P2-T06`인 항목을 모두 지운다(Phase 1 Q2).
  - 의존: P2-T04, P2-T05, P2-T03
- [x] **P2-T07** 팀형 스킬: `design-big`과 관련 에이전트 정의 오버레이
  - 범위: `skills/design-big/SKILL.md`와 에이전트 정의 4개의 팀 통신 섹션(`concept-builder`, `character-architect`, `plot-hook-engineer`의 `## 팀 통신 프로토콜`, `domain-researcher`의 `## 협업`)이다(P0-T04 F-02, OV-16 ~ OV-19). 에이전트 쪽은 핸드오프 파일 작성 규약(`protocol/blackboard.md`)을 가리키게 한다
  - DoD: `TeamCreate`와 `SendMessage` 흐름(concept-builder -> character-architect -> plot-hook-engineer의 의존 핸드오프)을 블랙보드 핸드오프와 순차·병렬 `ns-invoke`로 다시 구성한다. 팀 종료와 정리 절차를 제거하거나 대체한다. 최종 산출물(부트스트랩, 캐릭터시트, 플롯훅가이드, `novel-config.md`)이 원본과 같다.
  - 유예 목록: `port/deferred-tokens.json`에서 담당이 `P2-T07`인 항목을 모두 지운다(Phase 1 Q2).
  - 의존: P2-T04, P2-T03
- [x] **P2-T08** 팀형 스킬: `design-small` 오버레이
  - DoD: 리더 중계 핸드오프와 `TeamDelete` 안전 점검을 블랙보드 상태 파일 점검으로 대체한다.
  - 유예 목록: `port/deferred-tokens.json`에서 담당이 `P2-T08`인 항목을 모두 지운다(Phase 1 Q2).
  - 의존: P2-T07

### P2-D. 리서치 폴백

- [x] **P2-T09** 웹 리서치 폴백 (ADR-0006)
  - 산출물: `protocol/research-fallback.md`, `domain-researcher`와 `genre-dna-framework.md`의 웹 검색 지시를 이 절차 참조로 바꾸는 오버레이 또는 규칙
  - DoD: 절차 순서는 (1) 호스트 웹 검색 (2) 설정된 MCP 검색 도구 (3) 사용자에게 MCP 설치 여부 질문(호스트별 설치 안내 링크) (4) 수동 리서치 모드(`_workspace/00_research/`에 자료 투입) 또는 리서치 생략 경고다. 검색은 되지만 페이지 조회가 안 되는 호스트(Claude Code 2.1.322는 `WebFetch` 없음, P0-T02 H-06)에서는 검색 결과 스니펫만으로 진행하는 단계를 둔다. 호스트별 MCP 설치 안내는 설정 파일 경로 대신 각 호스트의 CLI 명령(`claude mcp add`, `pi mcp add`, `agy mcp add` 등)으로 쓴다. 사용자 체크포인트 없이 자동 실행하던 원본 동작은 (1)(2)가 가능한 경우에만 유지한다.
  - 유예 목록: `port/deferred-tokens.json`에서 담당이 `P2-T09`인 항목을 모두 지운다(Phase 1 Q2).
  - 의존: P2-T04, P0-T02

**Exit Criteria**: `ns port`가 성공한다(남은 금지 토큰 0건). 유예 목록 `port/deferred-tokens.json`이 비어 있고 파일을 삭제했다(Phase 1 Q2). 오버레이 목록과 각 오버레이의 사유가 `core/PORTED_FROM.md`에 기록되어 있다.

---

## P3. 렌더러와 호스트 어댑터 (Renderer & Adapters)

목표: `core/`와 `protocol/`을 호스트별 산출물로 렌더링해 소설 디렉토리에 설치한다.

### P3-A. 렌더러

- [x] **P3-T01** 렌더러 코어
  - 산출물: `{{NS_ROOT}}` 치환, `ns-invoke` 블록을 L0/L1/L2 지시문으로 렌더링, 호스트 템플릿 적용, `ns build`
  - DoD: 같은 블록에 대해 레벨별 스냅샷 테스트가 있다. 렌더링 결과에 플레이스홀더가 남지 않는다.
  - P2에서 넘어온 사항 (Phase 2 requirements):
    - 출력 지시 문단: 프롬프트 본문 뒤에 `[출력]`, `[읽을 파일]`(`reads`가 있을 때), `[응답 파일]`(`_replies/` 출력이 있을 때) 문단을 붙인다. 프롬프트 본문은 고치지 않는다 (D7, D27, `protocol/invocation.md` 6장)
    - `brief` 블록은 오케스트레이터가 명세대로 프롬프트를 조립하라는 지시로 렌더링한다 (invocation.md 7.2)
    - 저하 알림: L1·L0 설치에서 스킬 시작 시 1회 알림 문구를 넣는다 (D21, `protocol/capability-levels.md` 3.3). `{{LEVEL}}`을 채운다
    - 리서치 사전 점검: `needs: [web.search]` 블록 앞에 `protocol/research-fallback.md` 3.1의 점검 지시를 렌더링한다 (Q8)
    - `{{MCP_INSTALL_GUIDE}}`를 `hosts/<host>/mcp-install.md`로 채운다 (Q10). 프로토콜 문서도 렌더링 대상이다
    - 그룹 상태 파일 갱신 시점(invocation.md 7.1)과 역할 정의 적용(서브에이전트 정의 등록 또는 "먼저 역할 파일을 읽어라")을 레벨별 지시에 넣는다
  - 의존: P2-T02, P1-T03

### P3-B. 호스트 어댑터

- [x] **P3-T02** `hosts/pi/` 어댑터
  - 산출물: `.pi/skills/ns-<name>/` 스텁, `.pi/prompts/ns-<name>.md` 슬래시 커맨드, `AGENTS.md` 블록, project trust 안내 문구
  - DoD: `ns build --host pi` 결과를 Pi에서 불러오면 경고 없이 스킬과 커맨드가 로드된다.
  - 의존: P3-T01
- [x] **P3-T03** `hosts/claude-code/` 어댑터
  - 산출물: `.claude/skills/ns-<name>/`, `CLAUDE.md`(`@AGENTS.md` import), L2 렌더 템플릿(Agent 도구 병렬 호출)
  - DoD: 렌더링 결과의 호출 지시가 원본 Claude Code 호출 방식과 의미상 같다.
  - 의존: P3-T01
- [x] **P3-T04** `hosts/oh-my-pi/` 어댑터
  - 범위: Oh My Pi는 `.pi/`를 읽지 않으므로 Pi 어댑터를 재사용하지 않는다. `.omp/skills/`(또는 `.agents/skills/`)와 `.omp/prompts/`로 설치하고, L2는 `task` 도구로 렌더링한다(P0-T02 H-01)
  - 의존: P3-T01, P0-T02
- [x] **P3-T05** `hosts/antigravity/` 어댑터
  - 의존: P3-T01, P0-T02
- [x] **P3-T06** `hosts/generic/` 어댑터 (`.agents/skills/ns-<name>/` + `AGENTS.md`, L0)
  - 의존: P3-T01

### P3-C. 설치 수명주기와 명령

- [x] **P3-T07** `install`
  - DoD: `.novel-studio/`와 호스트 디렉토리를 만들고 `install.json`을 기록한다. 비 Claude 호스트의 스킬을 공통 위치 `.agents/skills/`에 둘지 호스트 전용 위치에 둘지 결정하고 ADR로 남긴다(P0-T02 H-03, 한 디렉토리에 여러 호스트를 설치할 때의 중복 인식 포함). 결정: 호스트 전용 위치, 한 디렉토리 한 호스트([ADR-0013](decisions/0013-install-layout-single-host.md)). 기존 `AGENTS.md`는 마커 블록만 갱신한다. `WRITING_RULES.md`는 없을 때만 만든다. 두 번 실행해도 결과가 같다(멱등).
  - 의존: P3-T02
- [x] **P3-T08** `update` / `uninstall`
  - DoD: 해시 비교로 사용자가 고친 파일을 보호한다(`.new` 생성). `uninstall`은 소설 산출물을 절대 건드리지 않는다. 두 동작 모두 테스트로 확인한다.
  - 의존: P3-T07
- [x] **P3-T09** `ns-` 슬래시 커맨드 생성 (ADR-0011)
  - DoD: `/ns-propose`, `/ns-design`, `/ns-design-big`, `/ns-design-small`, `/ns-bootstrap`, `/ns-character`, `/ns-plot-hook`, `/ns-create`, `/ns-polish`, `/ns-rewrite`와 별칭 `/ns-lint`, `/ns-revise`가 Tier 1 호스트에서 생성된다. 인자 전달(`/ns-create EP001-EP005`)이 동작한다. 호스트에 노출되는 이름 중 `ns-` 접두사가 없는 것이 0건이다. 이 검사는 `build`·`install`의 사후 검사(노출 이름 검사 함수)로 돌고, P4-T01에서 `ns check --target`으로 묶는다(Phase 3 Q6).
  - 의존: P3-T02, P3-T03

**Exit Criteria**: Tier 1 호스트 두 곳에 `install`이 성공하고, 각 호스트에서 `/ns-propose`를 실행할 수 있다.

---

## P4. 검증과 원본 업데이트 리허설 (Validation)

목표: 결과 동등성을 로컬에서 반복 검증할 수 있게 만들고, 원본 업데이트를 반영하는 절차가 실제로 작동함을 입증한다.

- [x] **P4-T01** `ns check` (저장소 모드와 설치 모드)
  - DoD: tech_stack.md 9장의 정적 검사 항목(서브모듈 무변경, `core/` 직접 수정 감지 포함)을 모두 구현한다. 일부러 위반을 넣은 픽스처로 각 검사가 실패하는지 테스트한다.
  - DoD (Phase 3에서 넘어옴): `--target` 설치 모드는 노출 이름 검사(`tools/lib/render/exposure.ts`의 `checkExposure`, `postcheckTree`)를 다시 쓴다. 설치본의 금지 토큰 허용 기준을 정한다(`hosts/*/` 조각에서 온 호스트 도구 이름은 허용, `templates/render/`·정본에서 온 문장은 금지). `ns-invoke` 표지 주석(`<!-- ns-invoke group=... -->`)으로 그룹을 찾아 설치본을 검사한다.
  - 의존: P3-T01
- [x] **P4-T02** 골든 프로젝트 정의
  - 산출물: `examples/mini-novel/` (입력 시나리오: 장르, 플랫폼, 컨셉 키워드; 5화용 `novel-config.md` 예시; 기대 산출물 명세 `expected.md`)
  - DoD: P0-T05 결정이 반영되어 있고, P0-T06 기준선과 같은 입력을 쓴다.
  - 의존: P0-T05, P0-T06
- [x] **P4-T03** `ns verify-project`
  - DoD: 산출물 파일 존재와 명명 규칙, `novel-config.md` 필수 필드, 에피소드 수, `fix_plan.md` 판정 기록, 블랙보드 상태 파일 완료 여부를 검사한다. P0-T06 기준선에 대해 통과한다.
  - 의존: P4-T02
- [x] **P4-T04** 호스트별 스모크 체크리스트
  - 산출물: `docs/smoke/{claude-code,pi,oh-my-pi,antigravity}.md`
  - DoD: 설치부터 5화 완주까지 단계별 확인 항목과 기대 관찰 결과(저하 알림 문구 포함)가 있다.
  - 의존: P4-T03
- [x] **P4-T05** Tier 1 스모크 실행: Claude Code (회귀)
  - DoD: 변환된 하네스로 5화를 완주하고 `verify-project`를 통과한다. 기준선과의 차이를 `specs/audit/smoke-results.md`에 기록한다.
  - DoD (Phase 3에서 넘어옴): `polish`·`rewrite`의 역할 정의 전달 차이(원본은 등록 서브에이전트, 포트는 범용 서브에이전트 + 역할 파일 읽기, ADR-0014)를 기준선과 판정·산출물로 비교한다([render-equivalence-claude-code.md](audit/render-equivalence-claude-code.md) 1 ~ 6번). 스텁/복사 모드 기본값을 정한다(ADR-0005). [p3-exit-run.md](audit/p3-exit-run.md) 3장 #4, #5(작업 지시에 줄 추가, 서브에이전트의 세션 기록 읽기)가 반복되는지 본다.
  - 의존: P4-T04, P3-T03
- [x] **P4-T06** Tier 1 스모크 실행: Pi
  - DoD: L0(그리고 P0-T03에서 채택했다면 L1/L2)로 5화를 완주하고 `verify-project`를 통과한다. 리서치 폴백과 MCP 질문 흐름을 확인한다.
  - DoD (Phase 3에서 넘어옴): Pi의 기본 능력 수준과 스텁/복사 모드 기본값을 다시 정한다(ADR-0012, ADR-0005). L0 오케스트레이터가 고정 문구(L0 알림, 리서치 경고)를 글자 그대로 출력하는 횟수를 센다([p3-exit-run.md](audit/p3-exit-run.md) 3장 #3).
  - 의존: P4-T04, P3-T02
- [x] **P4-T07** Tier 2 스모크 실행: Oh My Pi, Antigravity
  - DoD (Phase 3에서 넘어옴): Oh My Pi L2 `task` 형식의 기능 실측(P3에서는 공급자 429로 못 함)과 대화형 `/` 자동완성의 같은 이름 중복 표시, Antigravity IDE 체크리스트([p3-host-load.md](audit/p3-host-load.md) 3.3, 4.3).
  - 의존: P4-T04, P3-T04, P3-T05
- [x] **P4-T08** 원본 업데이트 리허설
  - 산출물: `tools/test/fixtures/upstream-next/` (원본에 변경을 가한 합성 픽스처: 오버레이 대상 구간 수정, 새 `Agent(` 호출 추가, 새 `${CLAUDE_PLUGIN_ROOT}` 참조, 새 스킬 추가). 가능하면 실제 원본의 최신 커밋으로도 수행한다.
  - DoD: `ns port`가 각 변경을 정확한 파일:줄과 원인으로 보고하며 실패한다. `docs/upstream-sync.md` 초안 절차대로 처리하면 성공으로 돌아온다. 소요 단계를 기록한다.
  - 의존: P2-T04, P2-T05, P1-T04
- [x] **P4-T09** 발견 결함 수정 루프
  - DoD: 스모크와 리허설에서 나온 결함을 모두 수정하거나 알려진 제약으로 문서화한다. Tier 1 재검증을 통과한다.
  - 입력 (Phase 3에서 넘어옴): [p3-exit-run.md](audit/p3-exit-run.md) 3장의 P4-T09 분류 항목 3건.
  - 의존: P4-T05, P4-T06, P4-T08

**Exit Criteria**: `npm run verify`가 통과한다. Tier 1 두 호스트의 스모크 결과가 PASS다. 원본 업데이트 리허설이 성공했다.

---

## P5. 문서, 튜토리얼, 릴리스 (Docs & Release)

- [x] **P5-T01** 5화 미니 소설 튜토리얼
  - 산출물: `docs/tutorial/mini-novel-5ep.md` (한국어)
  - 내용: 사전 준비(Node, 호스트 설치, 하네스 저장소 사본) -> 하네스 위치 확인(저장소 주소·clone 명령은 쓰지 않는다, [Phase 5 D30](2026-11-26-phase-5-docs-release/requirements.md)) -> `ns install --host pi --target <소설 디렉토리>` -> 프로젝트 신뢰 승인 -> `/ns-propose` -> 기획안 선택 -> `/ns-design-big` -> `novel-config.md` 검토 포인트 -> `WRITING_RULES.md` 채우기 -> `/ns-design-small EP001-EP025`(원본 권장, 건너뛰면 품질 저하 경고, Phase 5 Q3) -> `/ns-create EP001-EP005` -> `/ns-polish` -> 결과 확인 -> 자주 막히는 지점(FAQ)
  - DoD: 하네스를 처음 쓰는 상태에서 문서만 보고 Pi로 끝까지 따라 해 5화를 완성할 수 있다(사용자가 별도 세션에서 직접 따라 해서 확인, Phase 5 Q1). 각 단계의 기대 화면이나 산출물 예시가 `examples/mini-novel/`과 연결되어 있다.
  - DoD (Phase 4에서 넘어옴): Pi L0 실측(`specs/audit/smoke-results.md` 2장)의 기대 화면과 고정 문구를 넣는다: 리서치 질문(`[질문] ...`), 수동 리서치 안내(`[안내] ...`), 역할 시작·종료 선언. 수동 리서치 자료는 그 작품용으로 준비해야 한다는 점(다른 작품 자료를 넣으면 모델이 불일치를 지적한다, 2.6 #3). 설계 직후 `WRITING_RULES.md`를 채우라는 안내(1.6 #5). 산출물 예시는 `examples/mini-novel/_smoke/pi-L0/` 사본과 연결한다.
  - 의존: P4-T06
- [x] **P5-T02** 호스트별 가이드
  - 산출물: `docs/hosts/README.md`(호스트 비교 표), `docs/hosts/{claude-code,pi,oh-my-pi}.md` (설치, 능력 수준, 저하 동작, MCP 검색 서버 설치 안내, 알려진 제약). Antigravity·Generic은 가이드를 만들지 않고 비교 표에서 "가이드 없음"과 실측 기록 링크만 안내한다(Phase 5 Q7)
  - DoD (Phase 4에서 넘어옴): `specs/audit/smoke-results.md` 결함 목록의 "P5-T02로" 항목을 호스트별 알려진 제약으로 옮긴다(P3-3, CC-2, PL0-2, PL2-1 ~ PL2-4, AG-1(비교 표의 Antigravity 행에서 링크), Claude Code 2.1.330의 병렬 Agent 자동 백그라운드 1.6 #7). Pi L2 전제(영구 신뢰, `--model <provider>/<id>`, 웹 검색 MCP와 차단 제약), Pi 실행 중단 방법(`docs/smoke/pi.md` 4장 주의)을 넣는다(ADR-0015).
  - 의존: P4-T09
- [x] **P5-T03** 원본 업데이트 가이드 확정
  - 산출물: `docs/upstream-sync.md` (tech_stack.md 8장 절차의 상세판, 실패 유형별 대응: 낡은 오버레이 / 남은 금지 토큰 / 변환 불가 패턴 / 새 스킬·에이전트 추가)
  - DoD: P4-T08 리허설 기록이 반영되어 있다.
  - DoD (Phase 4에서 넘어옴): `specs/audit/upstream-rehearsal.md`의 13단계 기록, 알려진 제약 2건(R-10, R-11), 실제 원본 확인(2026-11-23 새 커밋 없음)을 반영한다. 깨끗한 clone에서 로컬 경로 서브모듈을 초기화할 때 `git -c protocol.file.allow=always submodule update --init`가 필요하다는 점을 적는다.
  - 의존: P4-T08
- [x] **P5-T04** README 새로 작성 (`README.md`, `README_KO.md`)
  - DoD: 이 프로젝트를 변환기로 소개한다. 저장소 구조(서브모듈, `port/`, `core/`), 설치 방법(하네스 저장소 사본 + `ns install`. 서브모듈은 개발·원본 갱신에만 필요, Phase 5 D30), 지원 호스트 표, 원본 명령과 `ns-` 명령 대응표, 튜토리얼 링크, 원본 출처와 라이선스(`NOTICE`)를 담는다. `README.md`는 영어, `README_KO.md`는 한국어다(Phase 5 Q4).
  - 의존: P5-T01, P5-T02, P5-T03
- [x] **P5-T05** `index.html` 랜딩 페이지 새로 작성
  - DoD: 호스트 중립 메시지, 지원 호스트, 설치 방법, 원본 출처를 반영한다. 원본 랜딩 페이지의 디자인 체계(Apache-2.0)를 참고하되 원본 프로젝트로 오인되지 않게 한다. 한국어·영어 전환, 외부 자원(글꼴·스크립트) 없음. 공개(GitHub Pages 등)는 범위 밖이다(Phase 5 Q6).
  - 의존: P5-T04
- [x] **P5-T06** 릴리스 준비
  - 산출물: `CHANGELOG.md`, `package.json` 버전 `0.1.0`, 로컬 `master` 병합과 주석 태그 `v0.1.0` (git 원격은 범위 밖, Phase 5 Q9)
  - DoD: `npm run verify`가 통과하고 Tier 1 스모크가 PASS다. 모든 문서 링크가 유효하다.
  - 의존: P5-T01 ~ P5-T05

**Exit Criteria**: P5 작업 브랜치를 `master`에 병합할 준비가 끝났다.

---

## P6. 후속 단계 (Out of Scope, Backlog)

이번 범위 밖이다. 순서는 정하지 않는다.

- [ ] **P6-T01** 에이전트·스킬 본문 영어화 (변환 파이프라인 위의 번역 레이어 방식 검토)
- [ ] **P6-T02** 해외 플랫폼(Royal Road, Webnovel 등) 지원. `target_platform` 허용 집합 확장
- [ ] **P6-T03** Tier 3 호스트(OpenCode, Codex CLI, Cursor) 검증과 전용 어댑터
- [ ] **P6-T04** Pi 전용 확장(Extension) 패키지: L2 병렬 실행과 진행률 UI (P0-T03 결과에 따라)
- [ ] **P6-T05** 원본(upstream)에 기여: 깨진 상대참조 수정 등 호스트와 무관한 결함
- [ ] **P6-T06** 원본 업데이트 감지 보조: `ns upstream status`에 원본 최신 릴리스 비교와 변경 파일 요약 추가
- [ ] **P6-T07** 한 소설 디렉토리에 여러 호스트 동시 설치 (Phase 3 Q2에서 한 디렉토리 한 호스트로 정함, [ADR-0013](decisions/0013-install-layout-single-host.md))
- [ ] **P6-T08** 웹 검색 MCP 구현 조사와 대안 검토. P4 스모크는 Pi에 `duckduckgo-mcp-server`(검색 결과 페이지를 읽는 방식, API 키 없음)를 썼다([Phase 4 requirements](2026-11-23-phase-4-validation/requirements.md) Q4-1). 웹 검색 MCP 서버의 구현 방식(공식 검색 API 기반, 검색 결과 페이지 기반, 자체 호스팅 메타 검색 등)을 조사해 안정성, 비용, 키 관리, 설치 부담, 런타임 의존(mission 원칙 5)을 비교한다. MCP가 아닌 다른 방법(호스트 확장, 하네스가 제공하는 검색 도구 등)도 검토한다. 입력: P4 Pi L2 스모크의 차단·속도 제한·결과 품질 관찰([smoke-results.md](audit/smoke-results.md)). 결론이 리서치 폴백 절차를 바꾸면 ADR-0006을 대체하는 새 ADR을 쓴다
- [ ] **P6-T09** 호스트 가이드 보강. P5에서 시간 관계로 가이드를 쓰지 않은 Antigravity(Tier 2)와 Generic(Tier 3)의 `docs/hosts/<host>.md`([Phase 5 Q7](2026-11-26-phase-5-docs-release/requirements.md)). Pi가 1.6.1로 스스로 업데이트되었으므로(P5 따라 하기 T-6, [tutorial-run.md](audit/tutorial-run.md)) Pi L2·웹 검색 MCP를 새 버전에서 다시 실측하고 가이드의 실측 버전을 갱신한다. 같은 작업에서 P5에 확인만 하고 다시 실측하지 않은 Claude Code 2.1.331, 미확인으로 남긴 Oh My Pi의 MCP 등록 CLI와 프로젝트 MCP 설정 파일 이름, 대화형 첫 실행의 승인 화면(19.1.1 `omp --help`에 `mcp` 없음, [docs/hosts/oh-my-pi.md](../../../docs/hosts/oh-my-pi.md) 5·7장)을 확인한다
- [ ] **P6-T10** 호스트 공식 설치 안내 링크. P5는 네트워크로 공식 안내 URL을 확인하지 않아(Phase 5 validation V1.3) 튜토리얼·호스트 가이드에 Pi, Claude Code, Oh My Pi, Node.js를 이름만 적었다. 사용자 확인을 받아 공식 페이지를 읽기만 해서 URL을 확인하고 튜토리얼 1장, 호스트 가이드 요약에 링크를 더한다(확인하지 못한 URL은 쓰지 않는다, Phase 5 D2)
