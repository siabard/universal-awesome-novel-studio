# Audit — 금지 토큰 사후 검사와 P0-T04 감사 목록 대조

> 작업: P1-T04 (Phase 1 plan 4.7, 4.8) · 대조일: 2026-11-21
> 대상: 규칙 0개 상태의 `core/`(원본 `bb72065`의 순수 복사본, P1-T03 커밋 `a5bcca8`)
> 비교 기준: [claude-dependencies.md](claude-dependencies.md) 2.1(유형별 집계), 2.3(담당 작업별), 5장(전수 목록)
> 관련: [port/forbidden-tokens.ts](../../port/forbidden-tokens.ts) · [port/deferred-tokens.json](../../port/deferred-tokens.json) · [Phase 1 requirements Q2, Q7](../2026-11-21-phase-1-port-foundation/requirements.md)

## 1. 방법

1. 유예 목록을 빈 배열(`[]`)로 두고 `node tools/ns.ts port --dry-run`을 실행했다. 종료 코드 `1`, 금지 토큰 위반 **300건**이 `파일:줄:열 [토큰 ID] 발췌` 형식으로 보고되었고, `core/`와 lock은 바뀌지 않았다. 같은 확인을 테스트 `postcheck.test.ts`의 "실제 원본: 빈 유예 목록이면 실패하고 ..."가 매번 자동으로 수행한다.
2. 보고된 출현 300건을 토큰 ID별·파일별로 세어 감사 2.1, 2.4와 비교했다 (2장, 4장).
3. 출현마다 감사 5장에서 **같은 파일·같은 줄·대응 유형**의 행을 찾아 담당 작업을 정했다. 300건 모두 한 담당 작업으로 정해졌고, 감사로 담당을 알 수 없는 출현은 없었다. `agent-team`은 감사 유형이 없으므로 오버레이 ID(OV-01, OV-08)의 담당을 따랐다.
4. 결과를 파일·토큰·작업별 개수로 묶어 `port/deferred-tokens.json`(73항목)에 등록했다. 등록 후 `port`가 성공했고 `core/`는 여전히 원본 복사본이다.

토큰 ID와 감사 유형의 대응: `claude-plugin-root` = 경로 변수, `tool-name` = 도구 이름, `claude-code` = Claude Code 언급, `command-unprefixed` = 명령 표기, `agent-call`·`agent-tool` = 서브에이전트 호출, `subagent-type`·`agent-type`·`general-purpose` = 에이전트 타입, `run-in-background`·`task-output` = 배경 실행, `team-create`·`team-delete`·`send-message`·`task-create`·`task-get` = 팀 기능, `read-permission`·`dot-claude` = 권한/경로.

## 2. 토큰 ID별 대조

| 감사 유형 (2.1) | 감사 줄 / 출현 | 토큰 ID: 출현 | 토큰 출현 합 | 차이 | 이유 |
|---|---|---|---|---|---|
| 경로 변수 | 51 / 51 | `claude-plugin-root` 51 | 51 | 0 | |
| 깨진 상대참조 | 3 / 3 | (토큰 없음) | 0 | -3 | 금지 토큰이 아니다. `cross-skill-ref` 규칙과 링크 실존 검사(D13)가 처리한다 |
| 도구 이름 | 85 / 100 | `tool-name` 100 | 100 | 0 | 같은 정규식 |
| Claude Code 언급 | 3 / 3 | `claude-code` 3 | 3 | 0 | |
| CLAUDE.md | 19 / 20 | (토큰 없음) | 0 | -20 | 금지 토큰이 아니다. `writing-rules` 규칙 뒤 폴백 문구 안에 남는 것이 정상이며 validation V7.1로 확인한다 |
| 명령 표기 | 33 / 49 | `command-unprefixed` 49 | 49 | 0 | 감사 정규식의 앞 글자 조건에 모든 문자·숫자(`\p{L}`, `\p{N}`)를 더했다. 감사가 수동으로 제외한 오탐 1줄(`project-config-template.md:272` "윤문/rewrite")이 패턴에서 빠지므로 감사 확정값과 같다 |
| 서브에이전트 호출 | 24 / 24 | `agent-call` 10, `agent-tool` 5 | 15 | -9 | 감사 패턴의 `Agent [0-9]회 호출`(1), `**Agent N: role**`(4), `**서브에이전트: role**`(4)는 금지 토큰이 아니다. 3장 참조 |
| 에이전트 타입 | 13 / 26 | `subagent-type` 8, `agent-type` 5, `general-purpose` 13 | 26 | 0 | `agent-type`은 앞이 영숫자·`_`가 아닐 때만 맞춰 `subagent_type`을 두 번 세지 않는다 |
| 배경 실행 | 5 / 6 | `run-in-background` 3, `task-output` 1 | 4 | -2 | `배경 실행`(1), `배경 에이전트`(1)는 금지 토큰이 아니다. 3장 참조 |
| 팀 기능 | 48 / 50 | `team-create` 14, `team-delete` 5, `send-message` 25, `task-create` 2, `task-get` 2 | 48 | -2 | `유휴`(2)는 금지 토큰이 아니다. 3장 참조 |
| 권한/경로 | 2 / 2 | `read-permission` 1, `dot-claude` 1 | 2 | 0 | |
| (없음, F-06) | - | `agent-team` 2 | 2 | +2 | Q7-A로 새로 추가한 토큰. `design-big`, `design-small`의 `## 실행 모드: 에이전트 팀` |
| **합계** | 286 / 334 | | **300** | | 334 - 23(토큰 아닌 유형) - 13(토큰 아닌 표기) + 2(`agent-team`) = 300 |

## 3. 금지 토큰으로 잡히지 않는 감사 대상 표기

아래 감사 행은 출현 위치에 금지 토큰이 없다. 사후 검사로 추적하지 않고, **P2 구조 변환·오버레이 목록**으로 추적한다. 해당 구간이 변환되면 표기도 함께 사라지는지 각 P2 작업의 DoD에서 확인한다.

| 감사 ID | 위치 | 표기 | 담당 | 추적 수단 |
|---|---|---|---|---|
| D-072 | `skills/create/SKILL.md:157` | `Agent 2회 호출` | P2-T06 | OV-23 (블록 단위 오버레이, F-05) |
| D-076 | `skills/create/SKILL.md:162` | `배경 에이전트` | P2-T06 | OV-23 |
| D-078 | `skills/create/SKILL.md:169` | `**Agent 1: episode-architect**` | P2-T06 | 형식 B 구조 변환 (F-01) |
| D-085 | `skills/create/SKILL.md:203` | `**Agent 2: continuity-bridge**` | P2-T06 | 형식 B 구조 변환 |
| D-088 | `skills/create/SKILL.md:222` | `**Agent 3: episode-creator**` | P2-T06 | 형식 B 구조 변환 |
| D-092 | `skills/create/SKILL.md:291` | `**Agent 4: quality-verifier**` | P2-T06 | 형식 B 구조 변환 |
| D-119 | `skills/design-big/SKILL.md:92` | `**서브에이전트: domain-researcher**` | P2-T07 | 형식 B 구조 변환 |
| D-152 | `skills/design-big/SKILL.md:240` | `유휴` | P2-T07 | OV-04 |
| D-172 | `skills/design-small/SKILL.md:59` | `**서브에이전트: domain-researcher**` | P2-T08 | 형식 B 구조 변환 |
| D-251 | `skills/propose/SKILL.md:73` | `**서브에이전트: domain-researcher**` | P2-T06 | 형식 B 구조 변환 |
| D-254 | `skills/propose/SKILL.md:109` | `**서브에이전트: proposal-generator**` | P2-T06 | 형식 B 구조 변환 |

- 같은 줄에 금지 토큰이 함께 있는 표기(D-073 `배경 실행`은 `run_in_background`와 같은 줄, D-163 `유휴`는 `SendMessage`와 같은 줄)는 그 토큰의 유예 항목으로 함께 추적된다.
- **F-06 결정 (Q7-A, 2026-11-21)**: `에이전트 팀`은 금지 토큰 `agent-team`으로 추가했다. 원본 업데이트로 같은 표현이 새 위치에 들어오면 `port`가 실패한다. "팀원", "리더"는 일반 명사로도 쓰여 오탐이 많으므로 토큰으로 넣지 않고 오버레이 목록(OV-02, OV-09 등)으로 관리한다.
- 금지 토큰이 아닌 표기를 토큰으로 바꾸지 않은 이유: `**Agent N: role**` 같은 형식 B 제목은 구조 변환 입력이라 P2-T05/T06이 그 패턴을 직접 파싱한다. 토큰으로 넣으면 구조 변환 실패와 같은 지점을 두 번 보고하게 된다.

## 4. 담당 작업별 대조 (validation V4.4)

유예 목록의 작업별 합계(출현 수)와 감사 2.3의 작업별 행 수를 비교한다. 감사의 행은 "줄 x 유형"이고 유예 목록의 단위는 출현이므로, 한 줄에 같은 토큰이 여러 번 나오면 출현이 더 많다.

| 담당 작업 | 감사 행 | 유예 출현 | 토큰 구성 | 차이 이유 |
|---|---|---|---|---|
| P1-T05 | 34 | 31 | `claude-plugin-root` 31 | 깨진 상대참조 3행은 토큰이 아니다. 오버레이 구간 안의 경로 변수 20건은 P2-T07(12), P2-T08(8)에 있다 |
| P1-T06 | 56 | 69 | `tool-name` 66, `claude-code` 3 | 도구 이름 53행에 출현 66건 (한 줄에 `Bash`, `Grep`, `Read` 등이 여러 번 나옴. 예: `quality-verifier.md:60` 3건) |
| P1-T07 | 19 | 0 | 없음 | `CLAUDE.md`는 금지 토큰이 아니다 (V7.1로 확인) |
| P1-T08 | 33 | 49 | `command-unprefixed` 49 | 33줄에 49회 (예: `'/rewrite' -> '/polish'`) |
| P2-T06 | 33 | 31 | `agent-call` 10, `agent-tool` 5, `subagent-type` 6, `general-purpose` 6, `run-in-background` 3, `task-output` 1 | 토큰 아닌 표기 8행(3장) 제외. 에이전트 타입 6행에 출현 12건 (`subagent_type: 'general-purpose'`) |
| P2-T07 | 50 | 53 | `send-message` 17, `claude-plugin-root` 12, `tool-name` 7, `team-create` 4, `general-purpose` 4, `agent-type` 3, `task-get` 2, `task-create` 1, `team-delete` 1, `subagent-type` 1, `agent-team` 1 | 토큰 아닌 표기 2행 제외, `agent-team` 1건 추가, 한 줄 여러 토큰 |
| P2-T08 | 54 | 58 | `tool-name` 18, `team-create` 10, `claude-plugin-root` 8, `send-message` 8, `team-delete` 4, `general-purpose` 3, `agent-type` 2, `task-create` 1, `subagent-type` 1, `dot-claude` 1, `read-permission` 1, `agent-team` 1 | 토큰 아닌 표기 1행 제외, `agent-team` 1건 추가, 한 줄 여러 토큰 |
| P2-T09 | 7 | 9 | `tool-name` 9 | `WebSearch와 WebFetch`가 한 줄에 함께 나오는 2행 |
| **합계** | 286 | **300** | | |

한 파일·토큰이 여러 작업에 나뉜 예: `skills/design-big/SKILL.md`의 `tool-name`은 P1-T06(4건: 32, 53, 54, 368행)과 P2-T07(7건, 오버레이 구간 안)로, `skills/design-small/SKILL.md`의 `tool-name`은 P1-T06(2건: 348, 349행)과 P2-T08(18건)로 나뉜다.

## 5. 파일별 대조

감사 2.4의 파일별 행 수와 사후 검사의 파일별 출현 수다. 출현 0인 파일은 대상 행이 모두 토큰 아닌 유형(`CLAUDE.md`, 깨진 상대참조)이다.

| 파일 | 감사 행 | 출현 | 출현 줄 |
|---|---|---|---|
| `agents/alive-enhancer.md` | 1 | 0 | 0 |
| `agents/character-architect.md` | 1 | 1 | 1 |
| `agents/character-sculptor.md` | 1 | 1 | 1 |
| `agents/concept-builder.md` | 3 | 3 | 3 |
| `agents/domain-researcher.md` | 7 | 9 | 7 |
| `agents/episode-architect.md` | 2 | 2 | 2 |
| `agents/episode-creator.md` | 13 | 16 | 12 |
| `agents/episode-rewriter.md` | 4 | 1 | 1 |
| `agents/platform-optimizer.md` | 1 | 1 | 1 |
| `agents/plot-hook-engineer.md` | 1 | 1 | 1 |
| `agents/quality-verifier.md` | 16 | 24 | 14 |
| `agents/revision-analyst.md` | 2 | 0 | 0 |
| `agents/revision-executor.md` | 2 | 2 | 2 |
| `agents/revision-reviewer.md` | 1 | 1 | 1 |
| `agents/rule-checker.md` | 3 | 2 | 2 |
| `agents/story-analyst.md` | 4 | 2 | 2 |
| `skills/bootstrap/SKILL.md` | 1 | 0 | 0 |
| `skills/character/SKILL.md` | 1 | 0 | 0 |
| `skills/create/SKILL.md` | 45 | 49 | 39 |
| `skills/design-big/SKILL.md` | 54 | 56 | 51 |
| `skills/design-small/SKILL.md` | 57 | 61 | 54 |
| `skills/design/references/genre-dna-framework.md` | 1 | 1 | 1 |
| `skills/plot-hook/SKILL.md` | 1 | 0 | 0 |
| `skills/polish/SKILL.md` | 23 | 30 | 23 |
| `skills/polish/references/12-axes.md` | 2 | 0 | 0 |
| `skills/polish/references/design-document-map.md` | 2 | 2 | 2 |
| `skills/polish/references/project-config-template.md` | 1 | 0 | 0 |
| `skills/propose/SKILL.md` | 7 | 7 | 5 |
| `skills/rewrite/SKILL.md` | 24 | 25 | 20 |
| `skills/rewrite/references/design-document-map.md` | 4 | 2 | 2 |
| `skills/rewrite/references/rewrite-quality-criteria.md` | 1 | 1 | 1 |
| **합계** | 286 | 300 | 248 |

## 6. 유예 목록 운용

- 형식: `{ "file", "token", "task", "count" }` 배열, 파일·토큰·작업 사전순, 한 줄에 한 항목. `task`는 `P<n>-T<nn>` 형식이어야 한다.
- 검사: 파일·토큰별 실제 출현 수가 해당 항목들의 `count` 합과 정확히 같아야 한다. 목록에 없는 출현, 합계 초과, 합계 미달 모두 `port` 실패다.
- 각 규칙 작업(P1-T05, T06, T08)은 자기 담당 항목을 지운다. 규칙이 P2 담당 구간의 개수도 바꾸면(예: `ns-root`는 오버레이 구간 안의 `CLAUDE_PLUGIN_ROOT` 20건도 바꾼다) 해당 P2 항목을 실제 값으로 고치고 커밋 메시지 본문에 적는다.
- P1 종료 시 `P1-*` 항목은 0건이어야 한다(validation V11.2). P2 Exit에서 파일을 삭제한다.

## 7. P2 결과 (2026-11-21, validation V12.7)

### 7.1 유예 목록 정리

| 담당 | 지운 항목 | 지운 토큰 수 | 처리 | 커밋 |
|---|---|---|---|---|
| P2-T06 | 10 | 31 | 구조 변환(형식 A·B1·B2) 11개 그룹 16개 역할, 호출 문구 표 4줄, OV-23 | `9761c00` |
| P2-T07 | 14 | 41 | `design-big` Phase 1.5 구조 변환, OV-01 ~ OV-07, OV-16 ~ OV-19 | `dbc8d31` |
| P2-T08 | 11 | 50 | `design-small` Phase 1.5 구조 변환, OV-08 ~ OV-15 | `1a305bb` |
| P2-T09 | 3 | 9 | `tool-names` 구문 표 3줄(D25), OV-20 ~ OV-22 | `2c91e6c` |
| 합계 | 38 | 131 | | |

P2 Exit에서 `port/deferred-tokens.json`을 삭제했다. 이후 `core/`에 금지 토큰이 하나라도 생기면 `port`가 실패한다. `core/PORTED_FROM.md` 자체도 금지 토큰 검사를 받는다(P2-T06에서 추가).

### 7.2 3장 "토큰 아닌 표기" 11행의 처리

| 감사 ID | 표기 | 처리 |
|---|---|---|
| D-072 | `Agent 2회 호출` | OV-23 (블록 오버레이) |
| D-076 | `배경 에이전트` | OV-23 |
| D-078 | `**Agent 1: episode-architect**` | 구조 변환 형식 B1 (`create-p1-ep{NNN}` 병렬 그룹) |
| D-085 | `**Agent 2: continuity-bridge**` | 구조 변환 형식 B1 (같은 그룹) |
| D-088 | `**Agent 3: episode-creator**` | 구조 변환 형식 B1 (`create-p2-ep{NNN}`) |
| D-092 | `**Agent 4: quality-verifier**` | 구조 변환 형식 B1 (`create-p3-ep{NNN}`, `note: "CREATE 모드"`) |
| D-119 | `**서브에이전트: domain-researcher**` (design-big) | 구조 변환 형식 B2 (`design-big-research`) |
| D-152 | `유휴` | OV-04 |
| D-172 | `**서브에이전트: domain-researcher**` (design-small) | 구조 변환 형식 B2 (`design-small-research-{N}-{M}`) |
| D-251 | `**서브에이전트: domain-researcher**` (propose) | 구조 변환 형식 B2 (`propose-research`) |
| D-254 | `**서브에이전트: proposal-generator**` | 구조 변환 형식 B2 (`propose-proposals`) |

같은 줄의 토큰으로 추적하던 D-073 `배경 실행`은 OV-23, D-163 `유휴`는 OV-07이 지웠다. 표 밖에서 발견한 `rewrite/SKILL.md:20`의 `Agent 2개 병렬 호출`은 호출 문구 표가 지웠다.

### 7.3 보강 토큰 (D16-2)

| 토큰 ID | 패턴 | 추가한 작업 | 넣을 때 `core/` 출현 |
|---|---|---|---|
| `agent-heading` | `\*\*Agent [0-9]+:` | P2-T06 | 0 |
| `background-agent` | `배경 (실행\|에이전트)` | P2-T06 | 0 |
| `agent-n-call` | `Agent [0-9]+(회\|개)` | P2-T06 | 0 |
| `subagent-heading` | `\*\*서브에이전트:` | P2-T08 | 0 |

`유휴`는 일반 명사로 쓰일 수 있어 넣지 않았다(D16). 양성·음성 사례는 `tools/test/postcheck.test.ts`에 있다.
