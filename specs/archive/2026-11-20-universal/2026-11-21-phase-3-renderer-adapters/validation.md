# Phase 3 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다. 호스트 실측은 저장소 밖 `~/novels/ns-sandbox/p3/`에서 한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).
> 기대 결과는 2026-11-21 확정된 결정 기준이다: Q1 ~ Q3, Q5 ~ Q8 추천안, Q4 B', Q4-1 (a).
> 표기: `<G1>`처럼 쓴 것은 "plan 그룹 1을 마친 커밋"이다. `dist/<h>`는 `node tools/ns.ts build --host <h>`의 기본 출력이다.

## V0. 사전 작업 (plan 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 미결 사항 답변 | requirements.md 5장 | Q1 ~ Q8, Q4-1 모두 결정이 적혀 있음 | PASS (2026-11-21) |
| V0.2 | 헌장·ADR 반영 | ADR-0013, ADR-0014, ADR-0012 상태 줄, `decisions/README.md`, tech_stack 1·3·4.5·5·6·7장, roadmap P3-T09 | plan 0.4의 항목이 모두 반영됨. 새 ADR은 상태·맥락·결정·근거·결과·검토한 대안 절을 갖춤. ADR-0012는 상태 줄 외에 바뀌지 않음 | PASS (2026-11-21). ADR-0012 diff는 상태 줄 1줄. 0013·0014 모두 6개 절 |

## V1. 렌더러 코어 (P3-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 레벨별 스냅샷 (roadmap DoD) | `node --test tools/test/render/invoke.test.ts` | 같은 픽스처 블록 5종(형식 A `parallel`, B1 `brief` 백틱 4개, B2 + `needs`, `reads`, `_replies/`)의 L0/L1/L2 스냅샷이 있고 통과 | PASS (2026-11-21). `tools/test/render/__snapshots__/` 블록 5종 × L0/L1/L2 (testhost) + `a-parallel`, `replies` (testproc, 모델 지정) |
| V1.2 | 자리표시자 0건 (roadmap DoD) | `node --test tools/test/render/core-invariants.test.ts`와 `grep -rnE '\{\{[A-Z_]+\}\}' dist/` (모든 호스트·수준 빌드 후) | 출력 없음. 허용 집합 밖 `{{X}}` 입력은 파일:줄과 함께 실패 | PASS (2026-11-21, 픽스처 호스트 testhost·testproc × L0/L1/L2). 실제 5개 호스트의 `dist/` grep은 `notes.md`·L1/L2 조각이 생기는 각 어댑터 검증(V3, V4, V6 ~ V8)에서 한다. 허용 집합 밖 입력은 `placeholders.test.ts` |
| V1.3 | 프롬프트 보존 (D6) | 같은 불변식 테스트 | 18블록 × L0/L1/L2 모두 렌더링된 펜스에서 앞의 역할 정의 문단과 뒤의 출력 지시 문단을 뗀 값 == 블록 `prompt`/`brief` (바이트 단위) | PASS (2026-11-21). 18블록(역할 23개) × L0/L1/L2 × 호스트 2개 + 모델 지정 + copy. brief는 명세 펜스 == `brief` |
| V1.3a | 역할 정의 전달 규칙 하나 (D12, ADR-0014) | 불변식 테스트: 모든 호스트·수준 빌드 | 모든 역할 작업 지시의 첫 문단이 `templates/render/role-definition.md`에서 온 같은 문단(역할 이름만 다름). 어떤 빌드에도 호스트 에이전트 등록 파일(`.claude/agents/` 등)과 `--append-system-prompt`가 없음 | PASS (2026-11-21). 모든 작업 지시 펜스의 첫 문단이 역할 정의 문단. 사후 검사가 에이전트 등록 경로와 `--append-system-prompt`를 거부(`exposure.test.ts`) |
| V1.3b | 프로토콜 정합 (D12) | `protocol/invocation.md` 7.1·7.2, `templates/AGENTS.block.md` 열람 | "등록해 두지 않았다면" 조건이 없어지고, 작업 지시가 역할 정의 문단으로 시작한다는 규칙과 렌더러 동작이 같음 | PASS (2026-11-21). invocation.md 7.1 5번, 7.2, 5장 표, AGENTS.block.md 작업 규칙. `protocol.test.ts`가 대조 |
| V1.4 | 블록 교체 | 같은 테스트 | 렌더링된 스킬에 `ns-invoke` 펜스 0개, 표지 주석 18쌍(스킬별 개수: propose 2, design-big 4, design-small 3, create 3, polish 3, rewrite 3) | PASS (2026-11-21) |
| V1.5 | 출력 지시 문단 (D6) | 스냅샷 열람 | 문구가 invocation.md 6장과 같음. `[읽을 파일]`은 `reads`가 있을 때만, `[응답 파일]`은 `_replies/` 출력이 있을 때만 | PASS (2026-11-21). `fragments.test.ts`가 6장 문구와 대조, `invoke.test.ts`가 조건 확인 |
| V1.6 | `brief` 렌더링 (D7) | `create-p1` 스냅샷 | 조립 지시(항목 전부, "반드시 포함" 글자 그대로, 지시 추가 금지) + 명세 원문 + 출력 지시 문단 | PASS (2026-11-21). 스냅샷 `b1-brief.testhost.md` (실제 `create-p1`은 불변식 테스트) |
| V1.7 | 상태 파일 경로 (D8) | 불변식 테스트 | 18블록의 상태 파일 경로가 기대값과 같음(예: `{WORK_DIR}/_workspace/_status/polish-p1-ep{NNN}.md`, `_workspace/_status/propose-research.md`, `{REWRITE_WORK_DIR}/_workspace/_status/rewrite-p1-ep{NNN}.md`). 기준 없는 픽스처 블록은 실패 | PASS (2026-11-21). 18개 기대값 표와 대조. 기준 없는 픽스처는 실패 |
| V1.8 | 스킬 헤더 (D9) | 불변식 테스트와 스냅샷 | L1: `parallel` 그룹이 있는 스킬 3개(polish, rewrite, create)에만 L1 알림. L0: 그룹이 있는 스킬 6개에 L0 알림. L2: 알림 없음. 그룹 없는 스킬 4개는 렌더링 전후가 변수 치환 외에 같음 | PASS (2026-11-21) |
| V1.9 | 리서치 사전 점검 (D10) | 불변식 테스트 | `needs: [web.search]` 블록 3개 앞에만 사전 점검 문단. 모르는 능력 ID 픽스처는 실패 | PASS (2026-11-21). 모르는 능력 ID(`web.fetch`) 픽스처는 실패 |
| V1.10 | 프로토콜 렌더링 | `dist/<h>/.novel-studio/protocol/` 열람 | 5개 문서. `{{LEVEL}}`이 설치 수준, `{{MCP_INSTALL_GUIDE}}`가 호스트 안내(유지보수자 주석 제거됨)로 채워짐. invocation.md 5장 표가 뜻이 통함(D2) | PASS (2026-11-21, testhost: `mcp-install.md`가 없어 공통 문구). 호스트별 `mcp-install.md` 반영은 각 어댑터 검증에서 다시 본다 |
| V1.11 | 공통 조각 중립성 (D4) | `node --test tools/test/render/` 안의 조각 검사 | `templates/render/`의 금지 토큰 0건 | PASS (2026-11-21). 조각 28개 |
| V1.12 | 결정성 | 테스트: 같은 입력으로 `build` 두 번 | 출력 트리 바이트 동일 | PASS (2026-11-21). 메모리 트리 비교 + `ns build` 두 번 출력 비교 |
| V1.13 | CLI | `node tools/ns.ts build --host nope; echo $?`, `--level L3`, Generic에 `--level L1`, Claude Code에 `--model x` | 각각 종료 코드 `2`와 한국어 메시지. `node tools/ns.ts hosts`가 5개 호스트 표 출력 | PASS (2026-11-21) |
| V1.14 | 출력 디렉토리 규칙 (D21) | 테스트: `dist/` 밖의 비어 있지 않은 디렉토리로 `--out` | 종료 코드 `2`, 디렉토리 무변경 | PASS (2026-11-21) |
| V1.15 | 런타임 의존 | `package.json` `dependencies` | 없음 | PASS (2026-11-21). `dependencies` 없음 |

## V2. 중간 리뷰 1 (렌더링 문구)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 보고 | plan 2.1 보고 내용 | 사용자에게 전달됨 | PASS (2026-11-21). `dist/review-1/`의 렌더링 결과로 보고 |
| V2.2 | 반영 | 리뷰 지적 사항 목록 | 모두 반영되었거나 보류 사유와 사용자 동의가 기록됨. 문구가 바뀌었으면 스냅샷 갱신과 V1 재수행 | PASS (2026-11-21). 지적 1건(용어 "스킬 헤더") 반영. 설치본 문구 변경 없음, `npm test` 재수행 통과 |

## V3. Pi 어댑터 (P3-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 산출물 구조 | `find dist/pi -type f` | `.novel-studio/`(agents 18, skills 10 + references, protocol 5), `.pi/skills/ns-<name>/SKILL.md` 10개, `.pi/prompts/ns-<name>.md` 12개, `AGENTS.md`, `WRITING_RULES.md`, `.novel-studio/install.json` | PASS (2026-11-21). 68개 파일(install.json 포함): agents 18, skills 10 + references 10, protocol 5, `.pi/skills` 10, `.pi/prompts` 12, `AGENTS.md`, `WRITING_RULES.md` (`host-pi.test.ts`) |
| V3.2 | 스텁 (D13) | 테스트 | `name` == 디렉토리 이름(`ns-` 접두사), description == 원본 frontmatter, 본문이 `.novel-studio/skills/<name>/SKILL.md`를 가리키고 `$ARGUMENTS` 포함 | PASS (2026-11-21). 단 Pi 스킬 스텁에는 `$ARGUMENTS`를 넣지 않는다(Pi 스킬은 인자를 치환하지 않고 뒤에 붙임, `p3-host-load.md` 1.3). 명령 파일 12개는 `$ARGUMENTS` 포함 |
| V3.3 | L2 명령 템플릿 (D23, ADR-0012, ADR-0014) | `polish-p1` L2 스냅샷 | 역할 4개의 작업 지시 파일 경로, `--append-system-prompt` 없음, 작업 지시 파일 첫 문단이 역할 정의 문단, `@<task>`, `.log`·`.exit`, `&`와 `wait`, 병렬 실행 안내. `install.json`에 모델이 있을 때만 `--model`/`--thinking` | PASS (2026-11-21). 스냅샷 `pi.L2.md`, `host-pi.test.ts`. sequential 그룹은 `&` 없이 한 줄씩 |
| V3.4 | L0 기본 | `dist/pi/.novel-studio/install.json`, 렌더링 스킬 | `level: L0`, L0 알림과 역할 연기 지시 | PASS (2026-11-21) |
| V3.5 | trust 안내 (H-07) | `dist/pi/AGENTS.md` | 승인 전에는 명령·스킬이 동작하지 않는다는 안내가 있음 | PASS (2026-11-21) |
| V3.6 | 로드 실측 (roadmap DoD) | plan 3.7, `specs/audit/p3-host-load.md` | trust 승인 후 스킬 10개·명령 12개 인식, 경고 없음. `-nt`에서 `/ns-propose` 확장 확인. L2 빌드도 로드 경고 없음 | PASS (2026-11-21). `specs/audit/p3-host-load.md` 1장. trust 승인(`-a`) 후 스킬 10개(system sections), 명령 12개 확장, stderr 없음, L2 빌드 같음 |
| V3.7 | 노출 이름 | 노출 이름 검사 | 위반 0건 | PASS (2026-11-21). L0/L1/L2, 모델 있음·없음 모두 0건 |

## V4. Claude Code 어댑터 (P3-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 산출물 구조 | `find dist/claude-code -type f` | `.claude/skills/ns-<name>/SKILL.md` 10개, `.claude/commands/ns-lint.md`·`ns-revise.md`, `CLAUDE.md`, `AGENTS.md`, `.novel-studio/`. `.claude/agents/` 없음 | PASS (2026-11-21). `.claude/` 12개(스킬 10, 명령 2), `AGENTS.md`, `CLAUDE.md`, `WRITING_RULES.md`, `.novel-studio/`. `.claude/agents/` 없음 (`host-claude-code.test.ts`) |
| V4.2 | `CLAUDE.md` 블록 (D15) | 열람 | 마커 블록 안에 `@AGENTS.md`. 블록 밖 내용 없음(새 파일) | PASS (2026-11-21) |
| V4.3 | 역할 정의 전달 (Q4 B') | 스냅샷 | 모든 호출의 prompt가 역할 정의 문단으로 시작하고 `.novel-studio/agents/<role>.md`를 가리킴 | PASS (2026-11-21). 실제 호스트 L0/L1/L2 불변식 + 펜스 첫 줄 검사 |
| V4.4 | L2 지시 (D28) | `polish-p1`, `create-p1` 스냅샷 | 한 응답에서 N개 서브에이전트 호출, `subagent_type: general-purpose`, 모두 끝날 때까지 대기, 상태 파일 갱신 시점 | PASS (2026-11-21). 스냅샷 `claude-code.L2.md`. 상태 파일 갱신 시점은 1·2·4·5단계 |
| V4.5 | 의미 대조 (roadmap DoD) | `specs/audit/render-equivalence-claude-code.md` | 원본 호출 지점 13곳과 팀 구간 2곳 모두 행이 있고, 다른 점마다 근거(ADR·D 번호)가 있음. 결정으로 받아들인 차이(블랙보드, ADR-0014 역할 정의 전달) 외에 의미가 다른 행 0건. `polish`·`rewrite`의 역할 정의 전달 차이는 P4-T05 관찰 대상으로 표시됨 | PASS (2026-11-21). `specs/audit/render-equivalence-claude-code.md`: 13곳 + 팀 구간 2곳. 결정으로 받아들인 차이 외 0건. 1 ~ 6번 역할 정의 전달을 P4-T05 관찰로 표시 |
| V4.6 | 블록 밖 보존 | 테스트: 렌더링 스킬에서 표지 주석 구간과 스킬 헤더·사전 점검 문단을 뺀 나머지 == `core/` 스킬에 변수 치환만 한 결과 | 같음. 판정 게이트·재시도 산문 무변경 | PASS (2026-11-21). `core-invariants.test.ts` (Claude Code·Pi·픽스처 × L0/L1/L2) |
| V4.7 | 로드 실측 | plan 4.6 | 스킬 10개, 별칭 2개 인식. `ns-` 서브에이전트 정의 없음. `CLAUDE.md`를 거쳐 `AGENTS.md` 내용이 보임. `/ns-propose`가 스킬로 확장 | PASS (2026-11-21). `p3-host-load.md` 2장: 스킬 10, 명령 12(별칭 포함) 확장과 인자, `ns-` 서브에이전트 없음, `@AGENTS.md` import 확인 |
| V4.8 | 노출 이름 | 노출 이름 검사 | 위반 0건 | PASS (2026-11-21). L0/L1/L2 모두 0건 |

## V5. 중간 리뷰 2 (Tier 1 산출물)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 보고 | plan 5.1 보고 내용 | 사용자에게 전달됨 | PASS (2026-11-21) |
| V5.2 | 반영 | 리뷰 지적 사항 목록 | 모두 반영되었거나 보류 사유와 사용자 동의가 기록됨. 공통 조각이 바뀌었으면 V1, V3, V4 재수행 | PASS (2026-11-21). 지적 0건, 승인 |

## V6. Oh My Pi 어댑터 (P3-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 조사 기록 | `specs/audit/p3-host-load.md` Oh My Pi 절 | `task` 인자(범용 서브에이전트에 프롬프트 전달), 병렬 호출·대기 방법, 명령 이름 중복 표시 결과가 근거(명령, 버전)와 함께 있음 | PASS (2026-11-21). `p3-host-load.md` 3.1 (omp 19.0.1 도구 정의), 3.2 (명령 이름 중복: 명령 파일로 확장) |
| V6.2 | 산출물 구조 | `find dist/oh-my-pi -type f` | `.omp/skills/ns-<name>/` 10개, 6.1 결과에 따른 `.omp/prompts/` 명령, `.pi/` 없음 (H-01) | PASS (2026-11-21). `.omp/skills` 10, `.omp/prompts` 12, `.pi/`·`.agents/`·`.claude/` 없음 |
| V6.3 | L2 렌더링 | 스냅샷 | `task` 도구 기반 병렬 지시. 확정하지 못했다면 기본 수준을 낮춘 사유가 `host.json`과 기록에 있음 | PASS (2026-11-21, 렌더링). 기능 실측은 공급자 429로 못 함. 기본 L2 유지 근거(도구 정의, P0-T02 병렬 실측)와 미확인 사항을 `p3-host-load.md` 3.3에 기록. 실행 확인은 P4-T07 |
| V6.4 | 로드 실측과 노출 이름 | plan 6.4 | 스킬·명령 인식, 위반 0건 | PASS (2026-11-21). 스킬 10, 명령 12 확장·인자, 경고 없음, 위반 0건 |

## V7. Antigravity 어댑터 (P3-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 조사 기록 | `specs/audit/p3-host-load.md` Antigravity 절 | `invoke_subagent`·`manage_subagents` 인자와 비동기 대기 방법, CLI 1.5.13에서 스킬 위치·스킬 이름 명령 재확인 결과 | PASS (2026-11-21). `p3-host-load.md` 4.1 (도구 정의, `TypeName` 종류, 병렬 기능 실측), 4.2 (`.agent/skills/`, 스킬 이름 명령) |
| V7.2 | 산출물 구조 | `find dist/antigravity -type f` | `.agent/skills/ns-<name>/` 10개 + 별칭 스킬 2개, `AGENTS.md`, `GEMINI.md` 없음 | PASS (2026-11-21). `.agent/skills` 12개(10 + 별칭 2), `AGENTS.md`, `GEMINI.md` 없음 |
| V7.3 | 별칭 스킬 (Q5) | 열람 | `ns-lint`, `ns-revise`의 description이 대상 스킬의 별칭임을 밝히고 대상 스킬 본문을 가리킴 | PASS (2026-11-21) |
| V7.4 | L2 렌더링 | 스냅샷 | 비동기 서브에이전트 호출과 모두 끝날 때까지 대기 지시(셸 폴링 없음) | PASS (2026-11-21). 스냅샷 `antigravity.L2.md` |
| V7.5 | CLI 로드 실측과 노출 이름 | plan 7.4 | 스킬 12개 인식, 위반 0건. IDE 항목은 체크리스트로 남김 | PASS (2026-11-21). 12개 확장, 위반 0건. IDE 항목은 4.3 체크리스트로 P4-T07에 넘김 |

## V8. Generic 어댑터 (P3-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V8.1 | 산출물 구조 | `find dist/generic -type f` | `.agents/skills/ns-<name>/` 10개, `AGENTS.md`, 명령 파일 없음 | PASS (2026-11-21). `.agents/skills` 10, 명령 파일 없음 |
| V8.2 | L0 전용 | `node tools/ns.ts build --host generic --level L1; echo $?` | 종료 코드 `2` | PASS (2026-11-21) |
| V8.3 | 자연어 호출 안내 | `dist/generic/AGENTS.md` | 명령 대신 스킬 이름으로 요청하는 방법이 있음 | PASS (2026-11-21). `hosts/generic/notes.md`. OpenCode 2.2.7 참고 실측은 `p3-host-load.md` 5장 |
| V8.4 | MCP 안내 | `dist/generic/.novel-studio/protocol/research-fallback.md` | 공통 문구로 채워짐, 자리표시자 없음 | PASS (2026-11-21) |

## V9. `install` (P3-T07)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V9.1 | 단위 테스트 | `node --test tools/test/install.test.ts` | 통과. plan 9.4의 사례가 모두 있음 | PASS (2026-11-21). 9개 테스트, plan 9.4 사례 모두 |
| V9.2 | build와 동일 (D1) | 같은 테스트 | 빈 디렉토리 설치 결과 == `build` 출력 (5개 호스트) | PASS (2026-11-21). 5개 호스트 + Pi L2 모델 지정 + 픽스처 copy 모드 |
| V9.3 | 멱등 (roadmap DoD) | 같은 테스트 | 두 번째 설치에서 바뀐 파일 0개 (`install.json` 포함) | PASS (2026-11-21). 내용과 mtime 모두 무변경 |
| V9.4 | `AGENTS.md` 블록만 갱신 (roadmap DoD) | 같은 테스트 | 블록 밖 바이트 보존, 마커 손상 시 실패하고 파일 무변경 | PASS (2026-11-21) |
| V9.5 | `WRITING_RULES.md` (roadmap DoD, Q8) | 같은 테스트 | 없을 때만 생성. 기존 `CLAUDE.md`에 사용자 내용이 있으면 생성하지 않고 안내 | PASS (2026-11-21) |
| V9.6 | `install.json` (D16) | 열람 | 호스트, 수준, 모드, 원본 버전·커밋(lock과 같음), 포크 버전, 파일 해시. 시각 없음 | PASS (2026-11-21). `install.json` 필드는 V1 `core-invariants.test.ts`와 같은 생성기. 시각 없음 |
| V9.7 | 호스트 전환 (Q2) | 같은 테스트 | 옵션 없이 다른 호스트 설치 시 종료 코드 `2`. `--switch-host` 시 이전 호스트 디렉토리 제거, 소설 산출물 해시 무변경 | PASS (2026-11-21) |
| V9.8 | ADR (roadmap DoD) | `specs/decisions/0013-*.md` | `.agents/skills/` 결정과 다중 호스트 처리(H-03)가 구현과 일치, 상태 `채택` | PASS (2026-11-21). ADR-0013 결과 절에 구현 대조 한 줄 추가, 상태 `채택` |

## V10. `update` / `uninstall` (P3-T08)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V10.1 | 단위 테스트 (roadmap DoD) | `node --test tools/test/lifecycle.test.ts` | 통과. plan 10.3의 사례가 모두 있음 | PASS (2026-11-21). `lifecycle.test.ts` 8개, plan 10.3 사례 모두 |
| V10.2 | 사용자 수정 보호 | 같은 테스트 | 고친 파일 바이트 그대로, `<path>.new` 생성, 경고 목록 출력, 종료 코드 `0` | PASS (2026-11-21) |
| V10.3 | 소설 산출물 보호 (roadmap DoD, MUST) | 같은 테스트 | `uninstall` 전후로 `design/`, `episode/`, `revision/`, `_workspace/`(새 경로 포함), `novel-config.md`, `WRITING_RULES.md`의 해시 동일 | PASS (2026-11-21). `_status/`, `_handoff/`, `_replies/`, `_tasks/`, `00_research/_status.md` 포함 |
| V10.4 | 블록 제거 | 같은 테스트 | `AGENTS.md`·`CLAUDE.md`의 블록만 제거, 블록뿐이던 파일 삭제 | PASS (2026-11-21) |
| V10.5 | 정리 | 같은 테스트 | 설치가 만든 빈 디렉토리와 `install.json` 삭제. 고친 관리 파일은 남고 목록에 나옴 | PASS (2026-11-21). 기록에 없는 `.claude/settings.local.json`, 사용자 스킬은 그대로 |
| V10.6 | 사용법 오류 | 테스트 | `install.json` 없는 디렉토리에서 `update`·`uninstall`은 종료 코드 `2` | PASS (2026-11-21) |

## V11. `ns-` 슬래시 커맨드 (P3-T09)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V11.1 | 명령 생성 (roadmap DoD) | 노출 이름 검사 테스트 | Tier 1(Claude Code, Pi)에서 `/ns-propose`, `/ns-design`, `/ns-design-big`, `/ns-design-small`, `/ns-bootstrap`, `/ns-character`, `/ns-plot-hook`, `/ns-create`, `/ns-polish`, `/ns-rewrite`, `/ns-lint`, `/ns-revise`가 모두 생성됨. Tier 2도 Q5 방식대로 생성됨 | PASS (2026-11-21). Tier 1·2 모두 12개 노출(방식은 Q5 표). `exposure.test.ts`, `templates.test.ts` |
| V11.2 | 접두사 없는 노출 이름 0건 (roadmap DoD, Q6) | 노출 이름 검사, 5개 호스트 × 지원 수준 | 위반 0건. 위반 픽스처 3종은 각각 실패 | PASS (2026-11-21). 5개 호스트 × 지원 수준 × stub/copy 26조합 0건. 위반 픽스처 3종은 각각 실패 |
| V11.3 | 인자 전달 (roadmap DoD) | plan 11.2, `specs/audit/p3-host-load.md` | Claude Code와 Pi에서 `/ns-create EP001-EP005`의 `EP001-EP005`가 스킬에 전달됨 | PASS (2026-11-21). `p3-host-load.md` 6장. Tier 2도 확인 |
| V11.4 | 명령 표 일치 | `node --test tools/test/templates.test.ts` | `AGENTS.md` 블록 표 == 생성된 명령 목록 | PASS (2026-11-21) |

## V12. Phase 종료 검사 (roadmap P3 Exit Criteria)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V12.1 | Tier 1 설치 성공 | plan 12.2 ~ 12.4, `specs/audit/p3-exit-run.md` | Claude Code(L2), Pi(L0, L2) `install` 종료 코드 `0` | PASS (2026-11-21). 세 설치 모두 종료 코드 0 (`p3-exit-run.md` 1장) |
| V12.2 | `/ns-propose` 실행 (Exit) | 같은 기록 | 세 실행 모두 스텁 -> 본문 읽기, `_workspace/01_proposals.md`, `{작품가제}_제안서.md` 저장까지 진행 | PASS (2026-11-21). 1차·2차 모두 세 실행이 `_workspace/01_proposals.md`, `회귀한 약사가 동네 약국을 살림_제안서.md`까지 진행 |
| V12.3 | 렌더링 지시 준수 | 같은 기록 | Pi L0: L0 알림 1회, 역할 시작·종료 선언, 상태 파일. Pi 리서치: 사전 점검, 질문 1회, `_status.md`에 `skipped`. Claude Code: 실제 도구에 맞는 리서치 모드 기록(2.1.322 실측 기준이면 `search-only`와 알림 1회), 범용 서브에이전트 호출. 모든 실행에서 역할(서브에이전트, 자식 프로세스, L0 역할 연기)이 첫 단계로 역할 파일을 읽음. Pi L2: 작업 지시·`.log`·`.exit` 파일과 출력 파일 | PASS (2026-11-21, 2차). Pi L0 알림 1회·역할 선언·상태 파일, 리서치 질문 1회·`skipped`, Claude Code `search-only` 알림 1회·범용 서브에이전트, Pi L2 `_tasks/` 3종. 모든 역할이 첫 단계로 역할 파일을 읽음(Pi 자식은 재현으로 확인). Pi L0의 고정 문구 바꿔 쓰기는 P4-T09로 넘김(3장 #3) |
| V12.4 | 사용자 체크리스트 | 같은 기록의 체크리스트 | `/ns-` 자동완성 목록과 Pi trust 화면 결과가 기록됨 | N/A (2026-11-21). 사용자가 체크리스트 결과 없이 최종 승인했다. 대화형 항목(U1 ~ U3)은 P4-T04 스모크 체크리스트와 P4-T05·P4-T06에서 확인한다 |
| V12.5 | 결함 분류 | 같은 기록 | 모든 이상 사항이 "이 Phase에서 수정(커밋)" 또는 "P4-T09로 넘김(사유)"으로 분류됨 | PASS (2026-11-21). 6건 모두 분류(`p3-exit-run.md` 3장) |
| V12.6 | 전체 검증 | `npm run verify; echo $?` | 종료 코드 `0` | PASS (2026-11-21). 종료 코드 0, 테스트 383개 |
| V12.7 | 재현성 (깨끗한 clone) | `git clone --recurse-submodules <저장소> /tmp/ns-p3-clone` 후 `npm ci && npm run verify`, 그리고 5개 호스트 `build` (서브모듈 URL은 로컬 원본으로 바꿔도 됨) | 종료 코드 `0`, `git status --short` 출력 없음 | PASS (2026-11-21). `/tmp/ns-p3-clone` (로컬 clone, 서브모듈은 로컬 원본을 reference로): `npm ci`, `npm run verify` 0, 5개 호스트 `build` 0, `git status --short` 출력 없음 |
| V12.8 | 정본 불변 (D27) | `git diff master -- core port upstream` | 출력 없음 | PASS (2026-11-21). 출력 없음 |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain`, `git submodule status` | 출력 없음, 커밋 `bb72065` 그대로 (접두 문자 없음) |
| C2 | 문서 링크 | `specs/`, `protocol/`, `templates/`, `hosts/`의 `.md` 상대 링크 실존 확인 | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서·코드·조각에 유니코드 그림문자가 없는지 확인 (`core/`의 원본 유래 기호는 제외) | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |
| C5 | 정본 불변 | `npm run port:dry`와 `git diff master -- core port` | 종료 코드 `0`, diff 없음 |
| C6 | 테스트와 타입 | `npm test`, `npm run typecheck` | 통과 |
| C7 | 산출물 미커밋 | `git status --short`와 `git ls-files dist` | `dist/`와 샌드박스 산출물이 추적되지 않음. 저장소 안에 `.pi/`, `.omp/`, `.agent/`, `.agents/`, `.claude/skills/`, `.claude/agents/`가 생기지 않음 |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [x] M1. V0 ~ V12의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다 (Tier 2 항목을 낮춘 수준으로 마친 경우 포함)
- [x] M2. 공통 검증 C1 ~ C7을 통과했다 (2026-11-21: 서브모듈 `bb72065` 무변경, `specs/histories.md`는 사용자 편집분만, `dist/`·샌드박스 미추적, 저장소 안 호스트 디렉토리 없음)
- [x] M3. roadmap.md P3 Exit Criteria를 충족한다 (V12.1, V12.2)
  - Tier 1 호스트 두 곳(Claude Code, Pi)에 `install`이 성공한다 (V12.1)
  - 각 호스트에서 `/ns-propose`를 실행할 수 있다 (V12.2)
- [x] M4. 방법론 보존: 프롬프트 본문(V1.3), 블록 밖 산문과 판정 게이트(V4.6), 원본 호출 의미(V4.5)가 보존되었다. 역할 정의 전달이 모든 호스트·수준에서 하나다(V1.3a). `core/`와 `port/`가 바뀌지 않았다 (V12.8)
- [x] M5. 사용자 보호: 멱등(V9.3), 사용자 수정 보호(V10.2), 소설 산출물 보호(V10.3)가 테스트로 확인되었다
- [x] M6. 헌장(mission, tech_stack, roadmap)이나 ADR이 바뀌었다면 사용자 리뷰를 받았다 (plan 0.4, 13.2 ~ 13.4)
- [x] M7. requirements.md 5장의 미결 사항(Q1 ~ Q8)이 모두 답변되어 반영되었다
- [x] M8. 중간 리뷰 두 번(V2, V5)이 끝났다
- [x] M9. roadmap.md의 P3-T01 ~ P3-T09가 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다 (남은 것: plan 12.5 사용자 체크리스트, 13.7 병합)
- [x] M10. 사용자의 최종 승인을 받았다

병합 방식: `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-21 | 보류 (사용자 확인 대기) | M2 ~ M5, M7 ~ M9 충족. M1: V12.4(사용자 체크리스트) 결과 대기, 그 밖의 V 항목 PASS. V6.3(Oh My Pi L2 기능 실측)은 렌더링 PASS, 실행 확인을 P4-T07로 넘김. M6: 이 Phase 후반의 헌장·ADR 변경(tech_stack 4.5·5·6장, roadmap P3 체크와 P4 DoD·P6-T07, ADR-0013 결과 절, invocation.md 6장·research-fallback.md 5장) 리뷰 대기. M10: 최종 승인 대기 |
| 2026-11-21 | 병합 승인 | 사용자 최종 승인(M6 헌장·ADR 변경 리뷰 포함, M10). M1의 N/A: V12.4(체크리스트 결과 없이 승인, P4로 넘김), V6.3의 실행 확인(P4-T07). `master`에 fast-forward 병합 |
