# Phase 4 Requirements — 검증과 원본 업데이트 리허설 (Validation)

> 대상 로드맵: [roadmap.md P4](../roadmap.md#p4-검증과-원본-업데이트-리허설-validation) (P4-T01 ~ P4-T09)
> 작업 브랜치: `feature/phase-4-validation` (기준: `master` @ `1fcc79f`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 입력 문서: [mini-scale-analysis.md](../audit/mini-scale-analysis.md) (골든 경로, S-1) · [기준선 RUN_LOG](../../../../examples/mini-novel/_baseline/claude-code/RUN_LOG.md)·[MANIFEST](../../../../examples/mini-novel/_baseline/claude-code/MANIFEST.md) · [render-equivalence-claude-code.md](../audit/render-equivalence-claude-code.md) (P4-T05 관찰 대상) · [p3-exit-run.md](../audit/p3-exit-run.md) 3·4장 (#3 ~ #5, U1 ~ U3) · [p3-host-load.md](../audit/p3-host-load.md) 3.3, 4.3 · [host-capabilities.md](../audit/host-capabilities.md) · [Phase 3 requirements](../2026-11-21-phase-3-renderer-adapters/requirements.md) (Q6, D25, 6장 위험)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **초안 (문서 리뷰 중)**. Q1 ~ Q12는 확정되었다(2026-11-23 사용자 답변, 모두 추천안. Q4·Q6·Q10에는 조건과 추가 사실이 붙었다). Q4-1(Pi에 등록할 웹 검색 MCP 서버)은 `duckduckgo-mcp-server`로 정했다(2026-11-23). 검색 MCP 구현 조사와 대안 검토는 백로그 P6-T08로 넘겼다. 문서 리뷰가 끝나고 착수 지시를 받기 전에는 구현을 시작하지 않는다.

## 1. 목적

결과 동등성(G2)과 Claude Code 회귀 방지(G4)를 **로컬에서 반복 검증할 수 있게** 만들고, 원본 업데이트 절차(G5)가 실제로 작동함을 보인다 (ADR-0008).

1. `ns check`: 저장소(`core/`, `protocol/`, `templates/`, `hosts/`, 서브모듈)와 설치 결과를 정적으로 검사한다. `npm run verify`에 넣는다.
2. 골든 프로젝트 `examples/mini-novel/`를 정의하고, `ns verify-project`가 산출물 구조·필수 필드·판정 기록·블랙보드 상태를 검사한다. P0-T06 기준선이 통과해야 한다.
3. 호스트별 스모크 체크리스트를 만들고, Tier 1(Claude Code, Pi)에서 5화를 완주한다. Tier 2(Oh My Pi, Antigravity)는 범위를 정해 실행한다.
4. 합성 원본 변경으로 `ns port`가 변경을 빠짐없이 실패로 알리는지, 정해진 절차로 다시 성공하는지 리허설한다.
5. 발견한 결함을 고치거나 알려진 제약으로 문서화하고, P3·P4에서 미뤄 둔 기본값(스텁/복사 모드, Pi 능력 수준)을 정한다.

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| P4-T01 | `ns check` | `tools/lib/check/` (저장소 모드, 설치 모드), `ns check [--target <dir>]`, 위반 픽스처 테스트, `package.json` `check` 스크립트와 `verify` 갱신 |
| P4-T02 | 골든 프로젝트 정의 | `examples/mini-novel/README.md`, `scenario.md`(입력과 답변 원칙), `novel-config.example.md`(5화용 예시), `expected.md`(기대 산출물 명세) |
| P4-T03 | `ns verify-project` | `tools/lib/verify/`, `ns verify-project <dir> [--episodes N] [--profile upstream\|ported]`, 합성 픽스처 테스트, 기준선 통과 테스트 |
| P4-T04 | 스모크 체크리스트 | `docs/smoke/{claude-code,pi,oh-my-pi,antigravity}.md`, 실행 기록 양식 `specs/audit/smoke-results.md` |
| P4-T05 | Claude Code 스모크 (회귀) | 5화 완주 기록, 기준선 비교, 역할 정의 전달 관찰(render-equivalence 1 ~ 6번), p3-exit #4·#5 반복 여부 |
| P4-T06 | Pi 스모크 | 웹 검색 MCP 서버 안내와 샌드박스 프로젝트 범위 등록(Q4, D37), L0·L2 5화 완주 기록(Q2), 리서치 폴백과 MCP 질문 흐름, 고정 문구 출력 횟수(p3-exit #3) |
| P4-T07 | Tier 2 스모크 | Oh My Pi L2 `task` 기능 실측, Antigravity CLI 실행과 IDE 체크리스트, 대화형 자동완성 중복 표시 (Q6 범위) |
| P4-T08 | 원본 업데이트 리허설 | `tools/test/fixtures/upstream-next/`, 리허설 테스트, `docs/upstream-sync.md` 초안, `specs/audit/upstream-rehearsal.md` |
| P4-T09 | 결함 수정 루프 | 결함 목록과 처리(수정 커밋 또는 알려진 제약), Tier 1 재검증 기록, 기본값 결정 ADR-0015 |
| Exit | 종료 검사 | `npm run verify`(check 포함) 통과, Tier 1 스모크 PASS, 리허설 성공, 헌장 갱신 |

### 2.2 범위 밖

- 튜토리얼(`docs/tutorial/`), 호스트별 사용자 가이드(`docs/hosts/`), README, 랜딩 페이지 -> P5. P4의 스모크 체크리스트는 검증용 문서이며 튜토리얼을 대신하지 않는다
- `docs/upstream-sync.md`의 확정판 -> P5-T03. P4는 리허설로 검증한 초안까지 쓴다
- 서브모듈 포인터 이동(실제 원본 새 버전 반영). 리허설은 임시 복제본에서만 한다 (Q10)
- 본문 품질의 자동 비교. 사람이 관찰한 결과만 기록한다 (ADR-0008)
- 원본 방법론(축 정의, 판정 기준, 프롬프트 문구)의 개선 (mission 6장)
- Tier 3 호스트 검증 (P6-T03), 한 디렉토리 다중 호스트 설치 (P6-T07)
- 포크 버전 올리기 (`0.1.0`은 P5-T06)
- 웹 검색 MCP 구현 조사와 다른 방식 검토(공식 검색 API 기반 서버, 자체 호스팅 검색, 하네스가 제공하는 방법 등) -> P6-T08. P4는 `duckduckgo-mcp-server`로 스모크만 한다(Q4-1)

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소
- `master`(`1fcc79f`)에 Phase 3이 병합되어 있다. `npm run verify`(typecheck + test + `port --dry-run`)는 테스트 383개로 통과한다. `ns port`는 금지 토큰 0건, 유예 목록 없음, 오버레이 23개다.
- `tools/ns.ts`에 `check`, `verify-project`가 "P4 예정"으로 등록되어 있다. `package.json`에 `check` 스크립트가 없다(Phase 1 D19).
- 다시 쓸 수 있는 검사 함수가 이미 있다: `port` 사후 검사(`tools/lib/port/postcheck.ts`의 `scanTokens`, `forbiddenTokenCheck`, `frontmatterCheck`, `nsRootLinkCheck`, `invokeCheck`), 서브모듈 무결성(`tools/lib/upstream.ts`의 `checkIntegrity`), 노출 이름(`tools/lib/render/exposure.ts`의 `checkExposure`, `postcheckTree`), 컨텍스트 블록(`tools/lib/render/context-block.ts`), 설치 기록(`tools/lib/install/record.ts`).
- `core/PORTED_FROM.md` 마지막 절에 `core/` 파일별 sha256 표가 있다. `ns check`의 직접 수정 감지 근거다.
- `protocol/capabilities.md` 3장(호스트 매핑 표)에 호스트 도구 이름(`Claude Code`, `Bash`, `WebSearch` 등) 4줄이 있다. `tools/test/protocol.test.ts`는 이 문서를 금지 토큰 검사에서 빼 두었고 "P4-T01에서 정한다"고 적었다 (Q8).
- `port`는 원본에 새 파일이 생기거나 파일이 사라지면 **경고만** 한다(`checkIntegrity`). 호스트 노출 명령 10개 + 별칭 2개는 `host.json`·`templates/AGENTS.block.md` 표에 고정되어 있다 (Q9).
- `docs/` 디렉토리가 아직 없다. `examples/mini-novel/`에는 `_baseline/claude-code/`만 있다.
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 회귀 기준선 (P0-T06)

| 항목 | 값 |
|---|---|
| 위치 | `examples/mini-novel/_baseline/claude-code/` (91개 파일, MANIFEST 해시 고정) |
| 실행 | 원본 하네스(서브모듈 `bb72065`, v1.1.0), Claude Code 2.1.322, `claude-opus-5-5` effort medium, 사용자 대화형 |
| 경로 | `propose` -> `design-big` -> `design-small EP001-EP025` -> `create EP001-EP005` -> `polish start` |
| 판정 | create: EP001 REWRITE 1회, 나머지 PASS. polish: 5화 모두 PASS, REVISE 0 |
| 최종 글자수 | 6,324 ~ 7,331자 (`wc -m`) |
| 특이점 | `novel-config.md`의 `writing_rules`가 없는 `CLAUDE.md`를 가리킴(A-01). 원본 하네스라 `_status/`, `_replies/`, `_handoff/`가 없다. polish 단계에서 모델이 원본이 정하지 않은 파일(`08_revision-executor_report_*`, `09_revision-reviewer_verdict_*`, `ep*_before_polish.md`)을 더 만들었다 |

### 3.3 이전 Phase에서 넘어온 사항

| 출처 | 내용 | 담당 |
|---|---|---|
| roadmap P4-T01 (Phase 3 Q6) | 설치 모드는 `checkExposure`, `postcheckTree`를 다시 쓴다. 설치본 금지 토큰 허용 기준을 정한다. 표지 주석으로 그룹을 찾는다 | T01 (D3 ~ D6) |
| roadmap P4-T05 | 역할 정의 전달 차이(render-equivalence 1 ~ 6번, `polish`·`rewrite`) 비교, 스텁/복사 기본값(ADR-0005), p3-exit #4·#5 반복 여부 | T05 (Q5, D25, D27) |
| roadmap P4-T06 | Pi 기본 능력 수준과 스텁/복사 기본값 재결정(ADR-0012, ADR-0005), L0 고정 문구 글자 그대로 출력 횟수(p3-exit #3) | T06 (Q2, Q12, D26) |
| roadmap P4-T07 | Oh My Pi L2 `task` 기능 실측(P3에서 공급자 429), 대화형 `/` 자동완성 중복 표시, Antigravity IDE 체크리스트 | T07 (Q6) |
| roadmap P4-T09 | p3-exit-run 3장의 P4-T09 분류 3건(#3, #4, #5) | T09 |
| p3-exit-run 4장 | 사용자 체크리스트 U1 ~ U3 (Claude Code `/ns-` 자동완성, Pi trust 화면과 승인 전 안내) | T04 체크리스트에 넣고 T05·T06에서 확인 |
| ADR-0008 결과 | 커밋 전 `npm run verify` 규칙을 `docs/`에 명시 | T08 `docs/upstream-sync.md` 초안에 넣고 P5에서 확정 |
| 기준선 A-01 | `verify-project`는 `WRITING_RULES.md` 존재를 검사 항목으로 넣는다 | T03 (D12) |

### 3.4 호스트 현황 (2026-11-23 확인)

| 호스트 | 설치 버전 | P4에 영향 |
|---|---|---|
| Claude Code | 2.1.330 (기준선 2.1.322) | 버전 차이를 스모크 기록에 적는다. `WebSearch` 있음, 조회 도구 없음 -> 리서치 `search-only` 예상 |
| Pi | 1.5.2 | 웹 검색 없음 -> 리서치 질문이 반드시 나온다. 등록된 MCP 서버 없음(3.5). trust 필요(H-07). P3 Exit에서 Pi 기본 모델은 `claude-opus-5-5`(`pi-claude-agent-sdk`)로 관찰됨 |
| Oh My Pi | 19.0.1 | P3에서는 기본 공급자 월 지출 한도(429)로 L2 기능 실측 실패. 지금은 Claude 공급자에 연결되어 한도 문제가 없다(2026-11-23 사용자 확인, Q6). 내장 `web_search`가 있어 MCP가 필요 없다 |
| Antigravity CLI | 1.5.14 (P3 실측 1.5.13) | IDE 항목은 사용자 확인 필요 |

### 3.5 웹 검색 MCP 서버 현황 (Q4, 2026-11-23 확인)

| 확인 | 결과 |
|---|---|
| Pi 사용자 전역 MCP 설정 (`~/.pi/agent/mcp.json`) | 파일 없음. 등록된 서버 없음 |
| Claude Code에 등록된 MCP 서버 (`~/.claude.json`의 `mcpServers`, 프로젝트별 포함) | 없음 |
| Pi MCP 명령 (`pi mcp --help`, 1.5.2) | `pi mcp add <이름> [옵션] -- <명령>`(로컬 stdio) 또는 `--url <URL>`(원격 Streamable HTTP). 인증은 `--env KEY=VALUE`, `--header KEY=VALUE`, `--bearer-token-env-var <변수 이름>`, OAuth(`pi mcp login`). `-l`이면 현재 프로젝트의 `.pi/mcp.json`(trust된 프로젝트만 읽음). 확인은 `pi mcp list`(실패 시 종료 코드 1) |

- **필요한 곳은 Pi L2 실행 하나뿐이다.** Claude Code(`WebSearch`), Oh My Pi(`web_search`), Antigravity(`search_web`)는 내장 웹 검색이 있어 MCP가 필요 없다. Pi L0는 Q4에 따라 수동 리서치를 쓴다.
- 지금은 쓸 수 있는 서버가 없으므로 이번 검증용으로 **`duckduckgo-mcp-server`**(로컬 stdio, `uvx`로 실행, API 키 없음)를 쓴다(Q4-1). 하네스 문서(`research-fallback.md` 3.2)는 특정 제품을 추천하지 않으므로 이 선택은 스모크 환경에만 적용하고 하네스 문서에는 넣지 않는다.
- 실행 환경 확인(2026-11-23): `uv` 0.9.21, `uvx`, Python 3.13.7이 있다. 패키지는 아직 받지 않았다. 패키지의 도구 이름(검색 `search`, 본문 조회 `fetch_content`로 알려져 있음), 속도 제한, 버전은 등록 전에 패키지 문서로 확인한다.
- 설치 방법 안내(사용자용)는 `docs/smoke/pi.md`의 "MCP 준비" 절에 쓰고(plan 7.2), 등록은 샌드박스 `pi-L2/` 디렉토리에서 프로젝트 범위로 한다(D37, plan 10.3).

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)

| 결정 | 근거 |
|---|---|
| 결과 동등성은 구조와 판정으로 판단한다(파일 구조·명명, `novel-config.md` 필수 필드, 화수 완주, 판정 게이트 기록, 블랙보드 완료). 본문 품질은 자동 비교하지 않는다 | ADR-0008, mission 원칙 3 |
| 원격 CI 없음. 모든 검증은 로컬 `npm run verify`와 수동 스모크 | ADR-0008, mission 원칙 6 |
| `ns check`: 인자가 없으면 저장소, `--target`이면 설치 결과. 검사 항목은 tech_stack 9장(frontmatter 규격, `{{NS_ROOT}}` 링크, 금지 토큰, `ns-invoke` 스키마, 서브모듈 무변경)과 `core/` 직접 수정 감지 | tech_stack 3·7·9장, roadmap P4-T01 |
| `npm run verify` = typecheck + test + `port --dry-run` + check | tech_stack 9장 |
| 종료 코드 `0` 성공, `1` 검사 실패, `2` 사용법 오류. 메시지는 한국어 | tech_stack 7장 |
| 골든 경로: `propose` -> `design-big` -> `design-small EP001-EP025` -> `create EP001-EP005` -> `polish`. 입력: 장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다". "장편으로 설계하고 처음 5화만 집필" | mini-scale-analysis 1·4장, S-1 |
| 스모크 결과는 `specs/audit/smoke-results.md`, 체크리스트는 `docs/smoke/<host>.md` | tech_stack 9장, roadmap P4-T04·T05 |
| Pi의 L1/L2는 선택 사항이고 기본값 L0로도 완주해야 한다(MUST). 기본값은 P4-T06 결과로 다시 정하고, 바꾸면 새 ADR | ADR-0012, tech_stack 5장 |
| 스텁/복사 기본 모드는 P4 스모크 결과로 정한다 | ADR-0005 |
| 역할 정의는 모든 호스트·수준에서 작업 지시 첫 단계에 역할 파일을 읽는 방식. P4-T05에서 기준선보다 나빠진 근거가 있으면 새 ADR로 다시 검토 | ADR-0014, Phase 3 Q4 |
| 서브모듈 안의 원본은 고치지 않는다. `core/`는 `ns port`로만 바꾼다 | mission 원칙 2, ADR-0010 |

### 4.2 이번 Phase에서 정하는 사항 (리뷰 대상)

**`ns check` (P4-T01)**

| ID | 결정 | 이유 |
|---|---|---|
| D1 | **저장소 모드 검사 항목** (각 항목은 ID를 갖고 결과를 PASS/FAIL로 출력): `R1 upstream-clean` 서브모듈 초기화·작업 트리 무변경·커밋이 `port/upstream.lock.json`과 같음 / `R2 core-hash` `core/`의 파일 목록과 sha256이 `core/PORTED_FROM.md` 해시 표와 정확히 같음(추가·누락·변경 모두 실패) / `R3 lock-consistency` lock과 `PORTED_FROM.md`의 원본 커밋·버전·포크 버전이 같음 / `R4 forbidden-tokens` `core/`(PORTED_FROM 포함), `protocol/`, `templates/` 전체 금지 토큰 0건(예외는 Q8로 정함) / `R5 frontmatter` / `R6 ns-root-links` / `R7 invoke-schema` (`core/`의 `ns-invoke` 블록과 호출 지점 표) / `R8 hosts` 모든 `hosts/*/host.json` 검사와 조각·프로토콜·템플릿의 `{{X}}`가 허용 집합 안 / `R9 no-deferred` `port/deferred-tokens.json`이 없음(P2 Exit 조건 유지) | tech_stack 9장의 항목을 모두 포함한다. `check`는 **재생성하지 않는다**(쓰기 없음, 수 초 안). 재생성 비교는 `port --dry-run`이 맡아 두 검사의 역할이 겹치지 않는다 |
| D2 | **검사 함수는 다시 쓰지 않는다.** R4 ~ R7은 `port` 사후 검사 함수를 그대로 호출하고, R1은 `checkIntegrity`, 설치 모드의 노출 이름은 `checkExposure`·`postcheckTree`를 호출한다. `tools/lib/check/`에는 검사 목록, 입력 수집, 결과 출력만 둔다 | 같은 규칙이 두 곳에서 따로 진화하지 않게 한다 (roadmap P4-T01 DoD) |
| D3 | **설치 모드 검사 항목**: `I1 install-record` `install.json` 스키마 1, 알려진 호스트·수준 / `I2 files` 기록된 파일이 모두 있음(없으면 실패). 해시가 다른 `managed` 파일은 사용자 수정으로 보고 **경고**(종료 코드 0), `--strict`이면 실패 / `I3 exposure` 노출 이름(`checkExposure`) / `I4 placeholders` 설치 시점 자리표시자 0건 / `I5 invoke-markers` 렌더링되지 않은 `ns-invoke` 펜스 0건, 표지 주석 `<!-- ns-invoke group=... -->` ~ `<!-- /ns-invoke -->` 짝이 맞음, 각 역할 "보낼 내용" 펜스 첫 문단이 역할 정의 문단 / `I6 forbidden-tokens` 줄 출처 허용 기준(D4) / `I7 context-blocks` `AGENTS.md`(Claude Code는 `CLAUDE.md`도)의 마커 블록이 한 쌍 / `I8 host-registration` 호스트 에이전트 등록 경로·`--append-system-prompt` 없음(`postcheckTree`) | 설치본은 사용자가 고칠 수 있는 파일이라 수정 자체는 오류가 아니다(ADR-0005). 다만 기록된 파일이 사라지면 명령이 깨지므로 실패로 본다 |
| D4 | **설치본 금지 토큰 허용 기준 (줄 출처)**: 설치본의 금지 토큰 출현은 그 줄이 **호스트 조각 줄 패턴**에 맞을 때만 허용한다. 호스트 조각 = `hosts/<h>/render/*.md`, `notes.md`, `mcp-install.md`, `CLAUDE.block.md`(앞 유지보수자 주석 제거). 줄 패턴 = 조각의 각 줄에서 `{{VAR}}` 자리를 임의 문자열로 바꾼 정규식. `templates/render/`·`templates/AGENTS.block.md`·`core/`·`protocol/`에서 온 줄에 나오면 실패다. 예외 하나: `{{HOST}}` 자리에 들어간 `host.json`의 `name` 값(예: "Claude Code")은 허용한다 | roadmap P4-T01 DoD("`hosts/*/` 조각에서 온 호스트 도구 이름은 허용, `templates/render/`·정본에서 온 문장은 금지"). 설치본에는 출처 표시가 없으므로 조각 원문과의 줄 대조가 가장 단순하고 재현 가능한 판정이다 |
| D5 | **버전이 다른 설치본.** `install.json`의 원본 커밋이나 포크 버전이 저장소와 다르면 경고를 내고, 저장소 정본에 기대는 비교(그룹 집합 비교, D4의 조각 대조)는 "버전 다름"으로 건너뛴다. 구조 검사(I1 ~ I3, I5 짝, I7, I8)는 그대로 한다 | 오래된 설치본을 새 저장소로 검사할 수 있어야 한다. 대조 기준이 없는 비교로 거짓 실패를 내지 않는다 |
| D6 | **출력 형식**: 항목마다 `PASS|FAIL|WARN|SKIP <ID> <이름>` 한 줄, 실패·경고는 아래에 `파일:줄 내용`. 마지막 줄에 합계. 실패가 하나라도 있으면 종료 코드 1 | `port` 출력 규칙과 같은 모양으로 맞춘다 |
| D7 | **위반 픽스처 테스트.** 저장소 모드는 임시 디렉토리에 저장소 일부(서브모듈은 임시 git 저장소)를 복사하고 항목마다 위반을 하나 넣어 그 항목만 FAIL인지 본다. 설치 모드는 `ns build` 출력에 위반을 넣는다(파일 삭제, 사용자 수정, `{{X}}` 잔존, `ns-invoke` 펜스 잔존, 표지 짝 깨짐, 템플릿 유래 줄의 금지 토큰, 마커 손상, 접두사 없는 스킬). 실제 저장소와 5개 호스트 × 지원 수준 빌드는 PASS여야 한다 | roadmap P4-T01 DoD("일부러 위반을 넣은 픽스처로 각 검사가 실패하는지") |

**골든 프로젝트와 `ns verify-project` (P4-T02, P4-T03)**

| ID | 결정 | 이유 |
|---|---|---|
| D8 | **`examples/mini-novel/` 구성**: `README.md`(무엇이고 어떻게 쓰는가), `scenario.md`(입력 3종, 경로, 기획안 선택 규칙, 질문 답변 원칙. 기준선 RUNBOOK과 p3-exit-run 0장의 원칙을 합친다), `novel-config.example.md`(기준선 `novel-config.md`에서 `writing_rules`만 `WRITING_RULES.md`로 바꾼 예시, 맨 앞에 "예시이며 값이 아니라 구조를 본다" 주석), `expected.md`(기대 산출물 명세), `_baseline/claude-code/`(무변경), 스모크 기록 위치(Q7) | P4-T02 산출물. 같은 입력을 쓰는 근거(scenario)와 기대(expected)를 나눠 둔다 |
| D9 | **기대 산출물은 원본 스킬이 정한 출력에서 도출한다.** 기준선에만 있는 파일(3.2 특이점)은 필수 항목에 넣지 않고 `expected.md`에 "관찰된 추가 파일(필수 아님)"으로 적는다 | 모델이 임의로 만든 파일을 필수로 두면 다른 호스트가 같은 파일을 만들지 않았다는 이유로 실패한다 |
| D10 | **검사 규칙의 정본은 코드**(`tools/lib/verify/rules.ts`)이고 `expected.md`는 사람이 읽는 명세다. 테스트가 `expected.md`의 검사 표(ID, 경로 패턴)와 코드 규칙이 같은지 대조한다 | Phase 3의 `AGENTS.md` 명령 표 테스트와 같은 방식이다. 명세와 검사가 어긋나지 않는다 |
| D11 | **검사 항목** (부록 A): 구조(V-S), `novel-config.md`(V-C), 화수(V-E), 판정 기록(V-J), 블랙보드(V-B). 경로 패턴은 `novel-config.md`의 `project.name`, `design_dir`, `episode_dir`, `work_dir`로 채운다 | ADR-0008의 다섯 기준을 그대로 항목으로 옮긴다 |
| D12 | **프로필.** `upstream`(원본 하네스 산출물)과 `ported`(이 하네스 산출물). 기본은 자동 판별: 대상에 `.novel-studio/install.json`이 있으면 `ported`, 없으면 `upstream`. `--profile`로 강제할 수 있다. `upstream`에서는 블랙보드(V-B)와 `WRITING_RULES.md`(V-C5)를 `N/A`로 표시한다. `ported`에서는 모두 검사한다 | DoD는 "P0-T06 기준선에 대해 통과"다. 기준선은 원본 하네스라 블랙보드 파일과 `WRITING_RULES.md`가 없다(3.2, A-01). 같은 명령으로 두 산출물을 같은 기준(구조·판정)으로 비교할 수 있어야 한다 |
| D13 | **`--episodes N`** 기본값 5. EP001 ~ EP{N}을 검사한다. `--episodes 1`은 Tier 2 축약 스모크(Q6)에 쓴다 | tech_stack 7장 |
| D14 | **`novel-config.md` 읽기**: 자체 최소 파서. "## 프로젝트 기본 정보" 아래 첫 `yaml` 펜스의 `project:` 하위 `key: value`(따옴표 허용), "### 공통 문서" 표, "### EP 범위별 설정문서" 표만 읽는다. 이 모양이 아니면 어떤 부분을 찾지 못했는지 적고 V-C1 실패. YAML 라이브러리는 쓰지 않는다 | tech_stack 2장(외부 YAML 금지). `design-big` Phase 5가 이 형식으로 만든다(기준선 확인) |
| D15 | **판정 기록 읽기**: `create-plan.md`와 `fix_plan.md`의 체크 항목 줄 `- [x] EP{NNN} <구분자> <판정> ...`. 구분자는 `—`, `–`, `-` 모두 허용. create는 `[x]`이고 판정 `PASS`면 통과, `[△]`(원본의 부분통과)는 **WARN**(게이트가 실행·기록되었으므로 실패는 아님), `[ ]` 또는 줄 없음은 실패. polish는 `[x]`와 `PASS`가 있어야 통과 | 원본이 정한 형식(`create` Step 0의 6번, Step 4·5, `polish` 종료 조건)을 따르되, 모델이 구분자를 바꿔 쓰는 정도는 허용한다. 부분통과는 원본의 정상 결과다 |
| D16 | **출력**: 항목별 `PASS|FAIL|WARN|N/A`, 대상 경로, 실패 사유. 마지막에 프로필과 합계. FAIL이 있으면 종료 코드 1. `--json`은 만들지 않는다(스모크 기록에는 텍스트 출력을 붙인다) | `ns check`와 같은 형식(D6) |
| D17 | **테스트**: 합성 픽스처(`tools/test/fixtures/verify/`, 수 KB 크기의 작은 파일로 구성한 `upstream`·`ported` 각 1벌)에 위반을 하나씩 넣어 해당 항목만 실패하는지 본다. 실제 기준선(`examples/mini-novel/_baseline/claude-code/`)은 `upstream` 프로필로 PASS(N/A 제외)여야 한다 | roadmap P4-T03 DoD |

**스모크 (P4-T04 ~ P4-T07)**

| ID | 결정 | 이유 |
|---|---|---|
| D18 | **체크리스트 형식** (`docs/smoke/<host>.md`): 고정 조건(호스트 버전, 모델, 수준, 모드, 입력) -> 준비(샌드박스, `ns install`, git 초기화, Pi는 trust) -> 단계별 표(명령, 답변 원칙, 기대 관찰, 확인 칸) -> 마무리(`ns check --target`, `verify-project`, 기준선 비교). 기대 관찰에는 저하 알림·리서치 문구를 `templates/render/`의 글자 그대로 적는다. 대화형 전용 항목(U1 ~ U3, Antigravity IDE)은 "사용자 확인" 절로 따로 둔다 | roadmap P4-T04 DoD("설치부터 5화 완주까지 단계별 확인 항목과 기대 관찰 결과(저하 알림 문구 포함)") |
| D19 | **실행 위치**: 저장소 밖 `~/novels/ns-sandbox/p4/<host>-<level>/`. `ns install`로 설치하고 git 저장소로 초기화한다. 저장소 안에 소설 디렉토리나 호스트 디렉토리를 만들지 않는다 | Phase 3과 같은 규칙. 사용자 환경 오염 방지 |
| D20 | **입력과 답변은 고정한다**: `scenario.md`의 입력, 작품 가제 확인은 "그대로 진행", 기획안은 1번(기준선과 같은 선택), 그 밖의 질문은 원본 기본값·추천안. 설계 단계의 조정 제안(S-13)이 나오면 원본 제안을 따르고 기록한다. 리서치 질문의 답은 Q4 | 호스트 간 비교에서 사용자 선택이 변수가 되지 않게 한다 |
| D21 | **기록 양식** (`specs/audit/smoke-results.md`): 실행마다 환경(호스트 버전, 모델·effort/thinking, 수준, 모드, 하네스 커밋), 단계별 시각·턴 수·질문과 답·판정, `ns check --target`과 `verify-project` 출력, 기준선 비교 표(D22), 관찰 항목(D23), 이상 사항과 분류(이 Phase 수정 / 알려진 제약 / 결함 아님) | P3 `p3-exit-run.md`와 같은 구조로 비교하기 쉽게 한다 |
| D22 | **기준선 비교 항목**: (1) 두 산출물 모두 `verify-project` PASS (2) 필수 경로 집합 동일(작품 가제는 `{제목}`으로 정규화, D9의 추가 파일 제외) (3) 화별 create 판정과 REWRITE 횟수, polish 판정과 REVISE 횟수 (4) 최종 글자수가 원본 기준 범위(5,000 ~ 8,000자) 안 (5) `novel-config.md`의 EP 범위 표에 EP001 ~ EP025 세부 경로 존재. 판정·횟수는 비결정적이므로 **차이 자체는 실패가 아니고 기록 대상**이다. 실패는 (1), (2), (4)가 어긋날 때다 | ADR-0008. 판정이 같아야 한다고 정하면 LLM 비결정성 때문에 재현할 수 없는 기준이 된다 |
| D23 | **관찰 항목** (전 실행 공통): 스텁 -> 본문 읽기(매 단계 첫 동작), 역할이 첫 단계로 역할 파일을 읽는지(역할별 횟수), 저하 알림·리서치 고정 문구의 글자 그대로 출력 횟수, 그룹 상태 파일과 응답 파일, 작업 지시에 오케스트레이터가 줄을 더한 횟수(p3-exit #4), 서브에이전트가 세션 기록을 읽은 횟수(p3-exit #5), 사용자에게 묻지 않아야 할 곳에서 물은 횟수, 단계별 소요 시간 | P3에서 넘어온 관찰 대상을 숫자로 남겨 P4-T09 판단 근거로 쓴다 |
| D24 | **실행 방식**: Q1에 따른다. 에이전트가 실행하면 print 모드와 세션 이어 가기를 쓰고, 긴 단계는 백그라운드로 띄워 로그(`_logs/turn<N>.jsonl`)를 주기적으로 확인한다. 권한은 샌드박스 전용 세션으로 모두 허용한다(P3 Exit와 같음) | 5화 완주는 기준선 기준 단계당 약 15분 ~ 70분, 합계 약 4시간이 걸렸다(RUN_LOG 시각 기준). 도구 호출 시간 제한에 걸리지 않게 한다 |

**기본값 결정과 결함 루프 (P4-T05, P4-T06, P4-T09)**

| ID | 결정 | 이유 |
|---|---|---|
| D25 | **스텁/복사 기본 모드 판정 기준**: 호스트의 스모크에서 모든 단계가 스텁 -> 본문 읽기로 시작했으면 그 호스트의 기본은 `stub` 유지. 본문을 읽지 않고 진행한 단계가 한 번이라도 있으면 원인을 기록하고, 렌더링 문구로 고칠 수 없으면 그 호스트의 `host.json` 기본을 `copy`로 바꾼다 | ADR-0005 결과("호스트가 스텁의 간접 지시를 따르지 않으면 `--mode copy`로 대응") |
| D26 | **Pi 기본 능력 수준 판정 기준**: Q12에서 정한다. 결정 결과는 바뀌든 안 바뀌든 ADR-0015에 기록한다 | ADR-0012가 P4-T06 결과로 다시 정한다고 했다 |
| D27 | **ADR-0015 "P4 스모크 결과에 따른 호스트 기본값"**: 호스트별 기본 모드(D25)와 Pi 기본 수준(D26)을 한 ADR에 담는다. 기본값이 바뀌면 ADR-0005·0012의 상태 줄을 "채택 (기본값 부분은 0015로 대체)"로 바꾼다(본문은 고치지 않는다) | ADR 규칙(decisions/README.md). 두 ADR 모두 "P4에서 정한다"고 미뤄 둔 같은 종류의 결정이다 |
| D28 | **결함 분류**: 스모크·리허설에서 나온 이상 사항은 (a) 렌더링·프로토콜·도구 결함 -> 이 Phase에서 수정 (b) 포팅 결함 -> `port/` 정의를 고치고 `ns port`로 `core/` 재생성(사유를 커밋에 적는다) (c) 호스트 동작·모델 행동 -> 렌더링으로 완화할 수 있으면 수정, 아니면 알려진 제약으로 `smoke-results.md`에 기록하고 P5-T02 호스트 가이드로 넘김 (d) 원본 방법론 결함 -> 고치지 않고 P6-T05 후보로 기록 | mission 원칙 1·2. 원본 방법론은 이 프로젝트에서 바꾸지 않는다 |
| D29 | **재검증 범위**: Q11에서 정한다 | 5화 완주 재실행은 비용이 크다 |
| D30 | **p3-exit #5(서브에이전트의 세션 기록 읽기)** 처리 기준: T05에서 1회 이상 다시 나오면 역할 정의 문단에 "부모 세션 기록 파일을 읽지 않는다" 한 줄을 더하는 안을 결함 루프에서 검토한다(공통 조각 변경이므로 사용자 확인 후). 나오지 않으면 결함 아님으로 닫는다 | p3-exit-run 3장 #5 사유·조치 |

**원본 업데이트 리허설 (P4-T08)**

| ID | 결정 | 이유 |
|---|---|---|
| D31 | **픽스처 형식**: `tools/test/fixtures/upstream-next/<시나리오>/`에 **바뀐 파일만** 원본 상대경로로 둔다(새 파일 포함, 삭제는 `_deleted.txt`). 테스트는 서브모듈 트리를 임시 git 저장소로 복사해 커밋하고, 시나리오 파일을 덮어써 두 번째 커밋을 만든 뒤 `runPort`를 임시 `core/` 대상으로 돌린다. 시나리오: `overlay-drift`(오버레이 대상 구간 수정), `new-agent-call`(새 `Agent(` 호출), `new-plugin-root`(새 `${CLAUDE_PLUGIN_ROOT}` 참조), `new-skill`(새 스킬 디렉토리), `combined`(넷 모두) | 원본 38개 파일 사본을 저장소에 두지 않는다. 실제 업데이트처럼 커밋이 바뀐 원본에서 port를 돌려야 lock 대비 diff 보고(오버레이 낡음)까지 검증된다 |
| D32 | **기대 실패 보고**: 시나리오마다 원인 유형(낡은 오버레이 / 남은 금지 토큰 / 변환 불가 호출 / 새 원본 파일)과 파일:줄을 테스트가 확인한다. `overlay-drift`는 오버레이 ID, 기대·실제 해시, lock 커밋 구간과 현재 구간의 diff까지 본다 | roadmap P4-T08 DoD("각 변경을 정확한 파일:줄과 원인으로 보고하며 실패") |
| D33 | **절차 리허설**: 저장소의 임시 복제본(`/tmp/ns-p4-rehearsal/`)에서. 복제할 때 서브모듈 URL을 로컬 서브모듈 경로로 바꿔(`git clone` 후 `git submodule set-url` 또는 `--reference`, Phase 3 V12.7과 같은 방식) **네트워크를 쓰지 않는다**. 그 복제본의 서브모듈에 `combined` 변경을 커밋한 뒤 `docs/upstream-sync.md` 초안 절차만 보고 `port`가 성공할 때까지 처리한다. 단계마다 명령, 출력 요지, 고친 파일, 걸린 시간을 `specs/audit/upstream-rehearsal.md`에 적는다. 절차 문서에 없는 행동이 필요했으면 문서를 고치고 그 사실도 적는다 | roadmap P4-T08 DoD("초안 절차대로 처리하면 성공으로 돌아온다. 소요 단계를 기록") |
| D34 | **리허설에서 만든 `port/` 변경은 저장소에 들이지 않는다.** 임시 복제본 안에서만 고친다. 리허설로 드러난 `ns port`·`tools/` 결함(예: Q9)은 저장소에서 따로 고치고 테스트를 더한다 | 합성 원본 변경에 맞춘 오버레이·호출 지점 표가 실제 저장소에 들어가면 안 된다 |

**공통**

| ID | 결정 | 이유 |
|---|---|---|
| D35 | **정본 불변 원칙**: `git diff master -- upstream`은 비어 있어야 한다. `core/`와 `port/`는 D28 (b) 결함 수정일 때만 바뀌며, 그때는 `ns port`로 재생성하고 `port --dry-run`·`check`가 통과해야 한다 | Phase 3 D27과 같되, P4는 결함 수정 루프가 있어 포팅 정의 수정 가능성을 열어 둔다 |
| D36 | **커밋 단위**: 작업 ID마다 코드·픽스처·테스트·문서를 한 커밋으로. 스모크 실행 기록은 실행마다 한 커밋(`docs(P4-T05): ...`). 샌드박스 원자료(`_logs/*.jsonl`)는 커밋하지 않는다(Q7) | Phase 1 ~ 3과 같다 |
| D37 | **Pi MCP 등록 규칙** (Q4, Q4-1): 서버는 `duckduckgo-mcp-server`. 등록은 샌드박스 `~/novels/ns-sandbox/p4/pi-L2/`에서 `pi mcp add -l`(프로젝트 범위)로만 한다. 사용자 전역 `~/.pi/agent/mcp.json`은 만들지 않는다. 실행 명령은 **버전을 고정**한다(`uvx duckduckgo-mcp-server==<버전>`). 고른 버전, 패키지 출처(PyPI 이름, 저장소), 도구 이름을 등록 전에 패키지 문서로 확인해 `docs/smoke/pi.md`와 `smoke-results.md`에 적는다. 첫 실행의 패키지 다운로드는 네트워크를 쓰므로 5.2 절차로 확인을 받는다. 등록 확인은 `pi mcp list` 종료 코드 `0`과 검색 도구 표시. 리서치 중 차단·속도 제한 응답 횟수를 관찰 항목(D23)에 더한다. 스모크가 끝나면 샌드박스 설정은 그대로 두고(재검증용) 제거 방법(`pi mcp remove <이름> -l`, `uv cache clean duckduckgo-mcp-server`)을 기록한다 | 사용자 환경 오염 방지(6장 위험). 프로젝트 범위 설정은 trust된 프로젝트에서만 읽히므로 다른 소설 디렉토리에 영향이 없다. 버전 고정은 재검증 재현성과 외부 코드 실행 범위 제한을 위해서다. API 키가 없어 비밀 정보를 다루지 않는다 |

## 5. 미결 사항 (사용자 답변 필요)

| ID | 질문 | 선택지 | 추천 | 결정 |
|---|---|---|---|---|
| Q1 | 5화 완주 스모크(T05, T06)를 누가 어떻게 실행하는가 | (A) 에이전트가 print 모드 + 세션 이어 가기로 실행한다(P3 Exit 방식, D24). 답변은 D20으로 고정한다. 대화형 전용 항목(U1 ~ U3, Antigravity IDE)만 사용자가 체크리스트로 확인한다 (B) 사용자가 대화형으로 실행하고 기록한다(P0-T06 기준선 방식). 에이전트는 체크리스트와 사후 분석을 맡는다 (C) Claude Code는 사용자 대화형(기준선과 같은 조건), Pi는 에이전트 | **A**. 기록(`stream-json`, `--mode json`)이 남아 D23의 횟수를 셀 수 있고, 답변이 고정되어 호스트 간 비교가 깨끗하다. 단점은 기준선이 대화형이었다는 조건 차이(print 모드)다. 이 차이는 기록에 적는다. 비용: 실행당 기준선 기준 약 4시간(RUN_LOG 단계 시각 합계) | **A** (2026-11-23) |
| Q2 | Pi 스모크(T06)의 범위 | (A) L0와 L2를 각각 전체 경로로 5화 완주 (B) L0는 전체 경로, L2는 L0 실행의 설계 산출물 사본 위에서 `create EP001-EP005` -> `polish`만 (C) L0만 완주, L2는 `propose`까지만 | **A**. DoD가 L0와 L2를 모두 요구하고, Pi 기본 수준 재결정(ADR-0012)의 근거가 된다. 설계 단계도 L2에서는 자식 프로세스 + 핸드오프 파일로 돌아 L0와 격리 조건이 다르므로 따로 보아야 한다. 비용이 부담되면 B | **A** (2026-11-23) |
| Q3 | 스모크 모델 설정 | Claude Code: 기준선과 같은 `claude-opus-5-5` effort medium (확정 제안). Pi: (A) 오케스트레이터는 Pi 기본값(P3에서 `claude-opus-5-5`로 관찰), L2 자식은 `install --level L2 --model claude-opus-5-5 --thinking medium`으로 명시 (B) 둘 다 Pi 기본값(자식은 "모델 미지정" 알림) (C) 다른 모델 지정 | **A**. 기준선과 모델을 맞춰 비교 변수를 줄이고, 자식 모델을 명시해 "부모 설정을 상속하지 않는다"(ADR-0012)는 변수를 없앤다. Pi의 `--thinking` 값 이름은 실행 전에 `pi --help`로 확인한다. **Pi에서 쓸 모델이 다르면 알려 주기 바란다** | **A** (2026-11-23). Pi 모델은 `claude-opus-5-5`, thinking `medium` 상당 값(값 이름은 실행 전 `pi --help`로 확인) |
| Q4 | Pi(웹 검색 없음)의 리서치 질문에 어떻게 답하는가 | (A) L0: 수동 리서치(2번). 기준선 `_workspace/00_research/`의 R1 ~ R8을 해당 단계 전에 넣는다. L2: 웹 검색 MCP 서버를 프로젝트 범위(`pi mcp add -l`)로 등록해 `mcp` 경로를 확인한다 (B) 둘 다 수동 리서치(기준선 자료) (C) 둘 다 생략(3번, P3 Exit와 같음) | **A**. 폴백 경로 (2)MCP와 (4)수동을 각각 한 번씩 실제로 확인한다(DoD "리서치 폴백과 MCP 질문 흐름"). 기준선 자료를 쓰면 설계 결과가 리서치 차이 때문에 갈라지는 것을 줄인다. **MCP를 쓰려면 사용할 검색 MCP 서버(와 API 키)가 필요하다. 쓸 서버가 있는지 알려 주기 바란다.** 없으면 L2도 B로 한다 | **A** (2026-11-23). 조건: 필요한 MCP 서버를 먼저 알리고 설치 방법을 안내한다. 현재 등록된 MCP 서버는 없다(3.5). Pi 프로젝트 범위 MCP 등록은 이번 작업에 포함한다(D37, plan 10.3). 서버 선택은 Q4-1 |
| Q5 | 골든 경로에 `rewrite`가 없는데 T05 DoD는 `polish`·`rewrite`의 역할 정의 전달 차이 비교를 요구한다. `rewrite`를 어떻게 다룰까 | (A) T05 완주 뒤 정해진 설정 변경 하나(캐릭터시트 보이스표의 한 줄, 문구는 `scenario.md`에 고정)를 기준선 사본과 포트 산출물 사본에 똑같이 넣고, 원본 하네스 `/rewrite EP001`과 포트 `/ns-rewrite EP001`을 각각 1회 실행해 비교한다 (B) 포트 쪽만 `/ns-rewrite EP001`을 실행해 역할 파일 읽기와 판정 기록만 관찰한다(기준선 비교 없음) (C) `rewrite`는 이번 비교에서 빼고 알려진 제약으로 적는다 | **A**. render-equivalence 4 ~ 6번(등록 서브에이전트 -> 범용 + 역할 파일)을 실제 판정으로 비교할 유일한 방법이다. 비용은 1화 재작성 2회다. 원본 하네스 실행은 기준선과 같은 방식(`--plugin-dir`)으로 에이전트가 print 모드로 한다 | **A** (2026-11-23) |
| Q6 | Tier 2 스모크(T07)의 범위와 준비 | (A) 축약 스모크: 설치 -> `/ns-propose`(제안서 저장까지) -> Tier 1 Claude Code 실행의 설계 산출물 사본 위에서 `/ns-create EP001` -> `/ns-polish EP001`, `verify-project --episodes 1`. `parallel` 그룹(create-p1, polish-p1)이 L2로 실제 병렬 실행되는지를 본다 (B) 5화 완주 (C) 로드·명령 확인만(P3 수준) | **A**. Tier 2는 SHOULD이고 Exit 조건이 아니다. L2 병렬 실행이 P3에서 확인하지 못한 핵심이므로 parallel 그룹이 들어간 최소 경로를 고른다. **Oh My Pi는 기본 공급자 한도(429)가 풀렸는지, 다른 공급자를 쓸지 알려 주기 바란다.** Antigravity IDE 항목과 대화형 자동완성 중복 표시는 사용자가 확인한다 | **A** (2026-11-23). Oh My Pi는 Claude 공급자에 연결되어 공급자 한도 문제가 없다(사용자 확인). 사용 모델은 실행 기록에 적는다 |
| Q7 | 스모크 산출물을 저장소에 얼마나 남길까 | (A) `examples/mini-novel/_smoke/<host>-<level>/`에 MANIFEST(경로·크기·sha256), `verify-project`·`check --target` 출력, 판정 기록 파일(`novel-config.md`, `create-plan.md`, `fix_plan.md`), `_status/` 사본만 커밋. 원고·설계 전체와 원자료 로그는 샌드박스에 둔다 (B) 기준선처럼 산출물 전체를 커밋(실행당 약 2.5MB, 원자료 로그 제외) (C) `smoke-results.md` 기록만 | **A**. 비교와 재검증에 필요한 구조·판정 정보는 남기고 저장소 크기를 억제한다. 기준선은 비교의 고정점이라 전체를 둔 것이고, 스모크는 반복 실행물이다. 단, (B)를 고르면 튜토리얼(P5-T01)의 산출물 예시로 바로 쓸 수 있다는 장점이 있다 | **A** (2026-11-23) |
| Q8 | `protocol/capabilities.md` 3장 호스트 매핑 표의 호스트 도구 이름을 금지 토큰 검사에서 어떻게 다룰까 (G1: `protocol/`에 Claude Code 전용 토큰 0개) | (A) 표를 호스트별 조각 `hosts/<h>/capabilities.md`(해당 호스트 한 열)로 옮기고, `capabilities.md`에는 새 설치 시점 변수 `{{HOST_CAPABILITIES}}`를 둔다. 설치본에는 지금 호스트의 매핑만 들어간다. Generic은 공통 문구 (B) `ns check`에 "`capabilities.md`의 `## 3. 호스트 매핑` 구간은 예외" 규칙을 두고 표는 그대로 둔다 | **A**. 헌장(tech_stack 4.7)의 "예외는 `hosts/*/` 렌더 템플릿뿐"과 G1을 그대로 지킨다. 설치된 에이전트가 다른 호스트의 도구 이름을 볼 일도 없어진다. 비용은 렌더러의 자리표시자 1개 추가와 프로토콜 렌더링 테스트 갱신이다. (B)를 고르면 tech_stack 4.7에 예외를 더하는 헌장 변경이 필요하다 | **A** (2026-11-23) |
| Q9 | 원본에 새 스킬·에이전트 파일이 생기거나 사라지면 `port`가 어떻게 해야 하나 (지금은 경고만, 3.1) | (A) **실패**시킨다. 원본 파일 목록을 `port/upstream.lock.json`의 파일 목록과 비교해 다르면 실패하고, 새 파일이 스킬이면 호스트 노출 목록·명령 표·호출 지점 표에 등록해야 할 곳을 함께 알린다. 유지보수자가 등록하고 다시 port하면 lock이 갱신된다 (B) 지금처럼 경고만 하고 리허설 문서에서 확인 절차로 다룬다 | **A**. G5("변환이 원본 변경을 놓치면 `port`가 실패로 알린다"). 새 스킬은 금지 토큰이 없으면 조용히 `core/`에 들어가지만 호스트에는 노출되지 않아(명령 10개 고정) 사용자가 쓸 수 없다. 경고는 놓치기 쉽다 | **A** (2026-11-23) |
| Q10 | 실제 원본 최신 커밋으로도 리허설할까 (roadmap "가능하면") | (A) `git -C upstream/awesome-novel-studio fetch`로 원본 저장소(GitHub)에서 받아(읽기만, 네트워크 사용) 새 커밋이 있으면 임시 복제본에서만 리허설한다. 서브모듈 포인터는 옮기지 않는다 (B) 합성 픽스처만 쓴다 | **A**. 새 커밋이 있으면 실제 변경 유형을 볼 수 있다. 저장소 서브모듈의 체크아웃은 바뀌지 않는다(fetch는 원격 추적 참조만 갱신). 새 버전 반영(포인터 이동, minor 버전 올림)은 별도 결정으로 남긴다. **네트워크 접근을 허락하는지 알려 주기 바란다** | **A** (2026-11-23). 네트워크 접근 절차는 5.2절. 실행 직전에 사용자 확인을 한 번 더 받는다 |
| Q11 | 결함 수정 뒤 Tier 1 재검증(T09 DoD)의 범위 | (A) 수정이 영향을 주는 단계부터 다시 실행한다. 앞 단계 산출물은 첫 실행의 사본을 쓴다. 공통 조각(`templates/render/`)을 고쳤으면 Claude Code·Pi 각각 `propose`와 `create EP001` -> `polish EP001` 축약 재실행 + `verify-project --episodes 1`. 수정이 없으면 재실행하지 않는다 (B) 수정이 하나라도 있으면 Tier 1 전체 5화 재완주 | **A**. 결함은 대부분 특정 단계의 렌더링 문구라 그 단계를 다시 보면 확인된다. 전체 재완주는 실행당 수 시간이다. 영향 범위 판단 근거는 결함 기록에 적는다 | **A** (2026-11-23) |
| Q12 | Pi 기본 능력 수준을 L2로 바꾸는 기준 (D26, ADR-0012) | (A) L2가 다음을 모두 만족하면 기본을 L2로 바꾼다: `verify-project` PASS, L0보다 많은 결함 분류 항목 없음, 역할 격리 관찰(D23)에서 L0보다 나쁘지 않음, 설치 전제(PATH의 `pi`, bash 실행 승인)가 사용자에게 추가 설정을 요구하지 않음. 하나라도 아니면 L0 유지 (B) 결과와 상관없이 L0 유지(단순성 우선), L2는 문서로 안내 (C) 위 기준 대신 사용자가 결과를 보고 정한다 | **A로 기준을 정하고, 최종 확정은 C처럼 결과 보고 후 사용자 승인**으로 한다. 기준을 미리 적어 두면 결과 해석이 흔들리지 않는다. L2는 실행 중 진행 상황이 보이지 않는 단점(ADR-0012 결과)이 있어 시간 이득이 없으면 L0가 낫다 | **A** (2026-11-23). 기준은 A, 최종 확정은 결과 보고 후 사용자 승인 |
| Q4-1 | Pi L2 스모크에 등록할 웹 검색 MCP 서버 (3.5: 지금 등록된 서버 없음) | (A) **원격(HTTP) 검색 MCP 서비스** 하나에 가입해 API 키를 받고 `pi mcp add -l <이름> --url <URL> --bearer-token-env-var <변수>`로 등록한다. 후보: Tavily, Exa 같은 원격 MCP 엔드포인트를 제공하는 검색 서비스 (B) **로컬(stdio) 검색 MCP 서버**를 `npx`로 실행한다. 후보: Brave Search MCP 서버(Brave Search API 키 필요) (C) 사용자가 이미 쓰는 다른 검색 MCP 서버 (D) 서버를 준비하지 않는다. L2도 수동 리서치로 하고 MCP 경로는 질문 흐름까지만 본다 | **A**. 로컬에 패키지를 설치·실행하지 않고, 키를 환경 변수 참조로만 넘겨 `.pi/mcp.json`에 키가 남지 않는다(D37). (B)는 stdio 서버가 실행 셸의 환경 변수를 물려받지 않으면 `--env`가 키를 파일에 쓴다. 어느 서비스든 무료 등급·요금·엔드포인트 URL·인증 방식은 등록 전에 공식 문서로 확인한다(이 문서는 확인하지 않은 URL을 적지 않는다). 검색 도구와 함께 페이지 조회 도구를 주는 서비스면 리서치 모드가 `mcp`(조회 있음), 검색만 주면 `mcp` + 3.4 알림이 된다. **쓸 서비스를 골라 키를 발급해 주기 바란다**(키 값은 대화에 적지 않는다, 5.1절) | **C: `duckduckgo-mcp-server`** (2026-11-23 사용자 결정). 로컬 stdio, `uvx`로 버전 고정 실행, API 키 없음. 검색·본문 조회 도구가 함께 있으면 리서치 모드는 `mcp`(조회 있음). 공식 API가 아니라 검색 결과 페이지를 읽는 방식이라 차단·속도 제한 위험이 있다(6장). 검색 MCP 구현 조사와 다른 방식 검토는 백로그 P6-T08 |

Q1 ~ Q12는 모두 추천안으로 확정되었으므로 본문(D 항목, plan, validation)의 추천안 기준 내용이 그대로 결정이다. Q4의 조건(서버 안내와 등록 포함)은 3.5, D37, 5.1, plan 7.2·10.3에, Q6의 추가 사실은 3.4·6장·plan 11.1에, Q10의 절차는 5.2와 plan 6.6에 반영했다.

### 5.1 Pi에 웹 검색 MCP 서버를 등록하는 방법 (Q4 안내, Q4-1 `duckduckgo-mcp-server`)

등록은 이번 작업(plan 10.3)에 포함한다. API 키가 없으므로 사용자가 미리 준비할 것은 없다. 아래는 모두 에이전트가 하고, 네트워크를 쓰는 단계(2, 4)는 5.2 절차로 확인을 받는다. 확정판은 `docs/smoke/pi.md` "MCP 준비" 절에 쓴다(plan 7.2).

1. **실행 환경 확인.** `uvx --version`, `python3 --version` (2026-11-23: uv 0.9.21, Python 3.13.7).
2. **패키지 확인과 버전 고정 (네트워크).** 패키지 문서(PyPI 페이지, 저장소 README)로 최신 버전, 필요한 Python 버전, 도구 이름과 인자, 속도 제한, 라이선스를 확인하고 쓸 버전을 정한다.
3. **샌드박스 준비.** `~/novels/ns-sandbox/p4/pi-L2/`에 설치하고 프로젝트를 신뢰한다(`.pi/mcp.json`은 trust된 프로젝트에서만 읽힌다).
4. **등록 (네트워크: 첫 실행 때 PyPI에서 패키지를 받는다).** 그 디렉토리에서:
   - `pi mcp add -l ddg-search --description "web search (DuckDuckGo)" -- uvx duckduckgo-mcp-server==<버전>`
5. **확인.** `pi mcp list`가 종료 코드 `0`이고 검색 도구(와 조회 도구)가 보이는지, `~/.pi/agent/mcp.json`이 생기지 않았는지 본다. 검색 한 번을 시험해 결과가 오는지 본다.
6. **기록과 제거 방법.** 패키지 이름·버전, 등록 명령, 도구 이름, 시험 검색 결과(성공 여부)를 `smoke-results.md`에 적는다. 제거는 같은 디렉토리에서 `pi mcp remove ddg-search -l`, 받은 패키지 캐시는 `uv cache clean duckduckgo-mcp-server`다.

### 5.2 네트워크 접근 절차 (Q10)

| 항목 | 내용 |
|---|---|
| 명령 | `git -C upstream/awesome-novel-studio fetch origin` (plan 6.6). 새 커밋 확인은 `git -C upstream/awesome-novel-studio log --oneline HEAD..origin/main` |
| 접속 대상 | `https://github.com/MJbae/awesome-novel-studio` (공개 저장소, 인증 불필요). 보내는 것은 읽기 요청뿐이고 이 저장소의 내용이나 원고는 보내지 않는다 |
| 바뀌는 것 | `.git/modules/upstream/awesome-novel-studio/`의 객체와 원격 추적 참조(`refs/remotes/origin/*`)뿐이다. 서브모듈 작업 트리, 체크아웃 커밋(`bb72065`), 상위 저장소의 서브모듈 포인터, `git status`는 그대로다. 되돌릴 상태가 생기지 않는다 |
| 허가 절차 | (1) plan 6.6에 도달하면 에이전트가 실행할 명령과 위 영향을 다시 알리고 확인을 받는다 (2) 이 세션의 권한 모드에 따라 도구 실행 승인 창이 뜨면 사용자가 승인한다. 거절하면 다시 시도하지 않는다 (3) 에이전트 환경에서 네트워크가 막혀 있으면 사용자가 같은 명령을 터미널에서 직접 실행하고, 새 커밋 확인 명령의 출력만 전달한다. 그다음 단계는 로컬에 받은 객체만 쓴다 |
| 이후 단계 | 새 커밋이 있으면 임시 복제본(D33)의 서브모듈을 로컬 경로에서 그 커밋으로 체크아웃해 리허설한다. 추가 네트워크는 쓰지 않는다 |

이 Phase의 다른 네트워크 사용(같은 확인 절차를 따른다):

| 사용 | 시점 | 비고 |
|---|---|---|
| 호스트의 모델 API·내장 웹 검색 | 스모크 실행(plan 9 ~ 12) | 호스트 본래 동작. 중간 리뷰 2의 착수 승인으로 허가한다 |
| `duckduckgo-mcp-server` 패키지 문서 확인, PyPI 다운로드, MCP 검색(DuckDuckGo) | plan 10.3, Pi L2 실행 | 5.1. 다운로드는 첫 실행 1회(버전 고정). 검색어는 리서치 주제뿐이다 |
| `npm ci` (개발 의존 `typescript`, `@types/node`) | 깨끗한 clone 재현성 검사(V14.4) | npm 캐시가 있으면 `npm ci --prefer-offline`으로 네트워크를 피한다. 필요하면 같은 절차로 확인 |
| 없음 | 절차 리허설 복제(D33), 단위 테스트, `ns` 명령 | 로컬 경로만 쓴다 |

## 6. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 5화 완주 실행 시간과 비용 (기준선은 단계 합계 약 4시간, 실행 3 ~ 4회 + Tier 2 + 재검증) | 일정, 사용자 비용 | 체크리스트를 중간 리뷰 2에서 확정한 뒤 실행해 재실행을 줄인다. Q2·Q6·Q11에서 범위를 고른다. 단계별 산출물이 파일로 남으므로 중단 후 재개한다(blackboard.md 5장) |
| LLM 비결정성으로 판정·횟수가 기준선과 다름 | G2 판정 오해 | D22: 차이 자체는 기록 대상, 실패 조건은 구조·범위로 한정 |
| print 모드와 대화형의 조건 차이 (기준선은 대화형) | 회귀 비교 해석 | 기록에 조건을 적는다. 대화형에서만 보이는 항목은 사용자 체크리스트(U1 ~ U3) |
| 호스트 버전 변화 (Claude Code 2.1.322 -> 2.1.330, Antigravity 1.5.13 -> 1.5.14) | 기준선과의 차이 원인 구분 | 실행 전 버전을 기록하고, 차이가 호스트 동작에서 온 것으로 보이면 결함 분류 (c)로 적는다 |
| Tier 2 호스트를 실행할 수 없음 (공급자 한도는 해소됨, Q6) | T07 미완 | Tier 2는 Exit 조건이 아니다. 실행할 수 없으면 N/A와 사유를 기록하고 사용자 승인으로 넘긴다(Phase 3 V6.3과 같음). Oh My Pi가 Claude 공급자를 쓰므로 모델이 Tier 1과 다르면 그 사실을 기록한다 |
| `duckduckgo-mcp-server`의 검색이 차단되거나 속도 제한에 걸림 (공식 API가 아니라 검색 결과 페이지를 읽는 방식) | Pi L2 리서치가 일부만 수행됨, 설계 결과가 기준선과 더 갈라짐 | 차단·제한 응답 횟수와 리서치 파일 상태를 기록한다(D37). 리서치를 끝낼 수 없으면 그 단계는 수동 리서치(기준선 자료)로 이어 가고 사유를 적는다. 등록 자체가 실패하면 L2도 수동 리서치로 하고 MCP 경로는 질문 흐름(1번 선택 -> 중단 안내)까지만 확인한다. 결과는 P6-T08의 입력으로 넘긴다 |
| 외부 패키지를 로컬에서 실행함 (`uvx`가 PyPI에서 받음) | 공급망 위험, 재현성 | 버전을 고정하고 출처를 기록한다. 샌드박스 프로젝트 범위로만 등록한다. 하네스 런타임 의존이 아니라 스모크 환경의 도구다(mission 원칙 5와 무관) |
| MCP 서버가 외부 서비스로 검색어를 보냄 | 원고 외부 전송(mission 원칙 6)과의 관계 | 검색어는 리서치 주제(장르·업계 키워드)이고 원고가 아니다. 검색은 원본 하네스의 웹 리서치와 같은 성격이다(ADR-0006). 원고 파일을 MCP 도구 인자로 넘기는 지시가 없음을 관찰 항목에 넣는다 |
| 설치본 금지 토큰 줄 출처 판정(D4)이 호스트 조각을 고칠 때마다 함께 바뀜 | 거짓 실패·거짓 통과 | 판정이 저장소의 현재 조각을 기준으로 하므로, 버전이 같은 설치본만 대조한다(D5). 5개 호스트 × 수준 빌드 PASS를 테스트로 고정한다 |
| `verify-project`의 `novel-config.md` 파서가 모델이 만든 변형 형식을 못 읽음 | 거짓 실패 | 기준선과 P3 Exit 산출물 형식으로 시작하고, 스모크에서 못 읽은 변형이 나오면 원본 `design-big` Phase 5 형식 안에서만 허용 범위를 넓힌다. 원본 형식 밖이면 결함 분류 (c) |
| Q8 (A)가 프로토콜 렌더링을 바꿈 | P3 스냅샷·불변식 재검토 | T01 안에서 렌더러 변경과 테스트 갱신을 한 커밋으로 하고, Phase 3 V1.10에 해당하는 확인을 다시 한다 |
| 리허설이 실제 저장소의 서브모듈·`port/`를 건드림 | 원본 불변 위반 | D33·D34: 임시 복제본에서만. 공통 검증 C1·C5로 확인 |
| 스모크가 사용자 전역 설정을 바꿈 (Pi MCP 등록, trust) | 사용자 환경 오염 | MCP는 프로젝트 범위(`-l`)로 등록한다. 전역에 남는 동작은 실행 기록에 적는다 |
| 사용자 체크리스트 결과가 다시 비어 있음 (Phase 3 V12.4) | M1 판정 | 체크리스트를 스모크 실행과 같은 시점에 짧게(항목 3 ~ 5개) 요청한다. 결과 없이 승인하면 N/A로 기록하고 P5 튜토리얼 검증에서 다시 본다 |

## 부록 A. `verify-project` 검사 항목 초안 (D11)

경로의 `{T}`는 `project.name`, `{D}`·`{E}`·`{W}`는 `design_dir`·`episode_dir`·`work_dir`, `{NNN}`은 001 ~ N이다. 프로필 열: `U` = upstream, `P` = ported.

| ID | 검사 | 기준 | U | P |
|---|---|---|---|---|
| V-S1 | 제안서 | `{T}_제안서.md`(루트) 존재, 비어 있지 않음 | O | O |
| V-S2 | 큰 설계 3종 | `{D}{T}_부트스트랩.md`, `{D}{T}_캐릭터시트.md`, `{D}{T}_플롯훅가이드.md` | O | O |
| V-S3 | 작은 설계 | `{D}{T}_세부캐릭터시트_1~25화.md`, `{D}{T}_세부플롯훅가이드_1~25화.md` | O | O |
| V-S4 | 리서치 | `_workspace/00_research/`에 R1 ~ R8 파일. P 프로필은 `_status.md`의 모드가 `skipped`이면 N/A | O | O |
| V-S5 | 에피소드 | `{E}ep{NNN}.md` N개 존재, 비어 있지 않음 | O | O |
| V-S6 | create 작업 파일 | 화마다 `{W}_workspace/01_episode-architect_blueprint_EP{NNN}.md`, `02_continuity-bridge_report_EP{NNN}.md`, `04_quality-verifier_verdict_EP{NNN}.md` | O | O |
| V-S7 | polish 작업 파일 | 화마다 `{W}_workspace/07_{rule-checker,story-analyst,platform-optimizer,alive-enhancer}_report_ep{NNN}.md` | O | O |
| V-S8 | 기록 파일 | `{W}create-plan.md`, `{W}fix_plan.md`, `{W}learnings.md`, `{W}alive-tracker.md`, `{W}.design-hashes` | O | O |
| V-C1 | `novel-config.md` 형식 | D14의 세 부분을 읽을 수 있음 | O | O |
| V-C2 | 필수 필드 | `create` Step 0 게이트의 필드 8개(`project.target_platform`, `episode_dir`, `work_dir`, `design_dir`, `bootstrap`·`character_core`·`character_detail` 경로 존재, EP 범위 행 1개 이상과 플롯 가이드 존재) | O | O |
| V-C3 | 플랫폼 | `target_platform`이 원본 허용 집합(문피아, 네이버시리즈, 카카오페이지, 리디, 조아라, 노벨피아) 중 하나이고 골든 값 `문피아` | O | O |
| V-C4 | EP 범위 | EP001 ~ EP{N}을 포함하는 행이 있고 행끼리 겹치지 않음. EP001 ~ EP025 행에 세부 경로 두 개가 있고 파일이 존재 | O | O |
| V-C5 | 집필 규칙 | `writing_rules`가 `WRITING_RULES.md`를 가리키고 파일이 존재 | N/A | O |
| V-E1 | 화수 | `{E}`의 `ep*.md` 중 EP001 ~ EP{N}이 모두 있음(더 있으면 WARN) | O | O |
| V-J1 | create 판정 | `create-plan.md`에 EP001 ~ EP{N} 항목, `[x]` + `PASS`(D15, `[△]`는 WARN) | O | O |
| V-J2 | polish 판정 | `fix_plan.md`에 EP001 ~ EP{N} 항목, `[x]` + `PASS`, 미완료 `[ ]` 0개 | O | O |
| V-B1 | 상태 파일 형식 | `_workspace/_status/*.md`, `{W}_workspace/_status/*.md`가 blackboard.md 3.1 형식 | N/A | O |
| V-B2 | 그룹 완료 | 골든 경로의 그룹(propose 2, design-big 4, design-small 3, 화마다 create 3·polish 3)의 상태 파일이 있고 모든 역할 `done`. 리서치 그룹은 `_status.md`가 `skipped`·`manual`이면 상태 파일이 없어도 됨 | N/A | O |
| V-B3 | 응답 파일 | 상태가 `done`인 역할 중 `outputs`에 `_replies/`가 있는 역할의 응답 파일이 있고 첫 줄의 `attempt`가 상태 파일과 같음(blackboard.md 6장) | N/A | O |
| V-B4 | 리서치 모드 | `_workspace/00_research/_status.md`에 모드 기록(`web`·`search-only`·`mcp`·`manual`·`skipped`) | N/A | O |
