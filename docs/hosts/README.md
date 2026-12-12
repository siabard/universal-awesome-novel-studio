# 호스트 가이드

이 하네스는 같은 소설 디렉토리 구조와 같은 판정 기준으로 여러 에이전트 호스트에서 동작한다. 호스트마다 실행 방식(능력 수준)과 웹 리서치 방법이 다르다. 실측 근거는 [smoke-results.md](../../specs/archive/2026-11-20-universal/audit/smoke-results.md)에 있다(2026-11-23 ~ 24).

## 어떤 호스트를 고를까

- **처음이면 Pi(L0) 또는 Claude Code.** 둘 다 골든 경로(기획 -> 큰 설계 -> 작은 설계 -> 5화 집필 -> 윤문)를 끝까지 실측했다. Pi로 처음부터 따라 하려면 [5화 미니 소설 튜토리얼](../tutorial/mini-novel-5ep.md)을 본다.
- Pi는 웹 검색 도구가 없어 리서치 자료를 직접 넣거나(수동 리서치) 검색 MCP 서버를 등록한다. Claude Code와 Oh My Pi는 내장 웹 검색이 있다.
- 서브에이전트를 병렬로 쓰는 L2가 기본인 호스트(Claude Code, Antigravity)는 역할마다 맥락이 분리된다. Pi와 Oh My Pi의 기본 L0는 한 대화가 역할을 차례로 수행한다(결과 파일과 판정 기준은 같다). Oh My Pi는 0.2.0부터 기본이 L0이고, `--level L2`로 `task` 서브에이전트를 쓸 수 있다([ADR-0022](../../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0022-oh-my-pi-default-level-l0.md)).
- **AI 냄새 제거(`/ns-smell`)를 쓰려면 Pi나 Oh My Pi.** 이 두 호스트만 smell 지원 대상이다([AI 냄새 제거 가이드](../smell.md)).

## 호스트 비교

| 호스트 | 등급 | 기본 수준 | 최대 수준 | 명령 | 웹 검색 | 검증 범위 | AI 냄새 제거 (`/ns-smell`) | 가이드 |
|---|---|---|---|---|---|---|---|---|
| Claude Code (`claude-code`) | Tier 1 | L2 | L2 | 스킬 이름 `/ns-*` 11개 + 별칭 명령 파일 2개 | `WebSearch` (조회 없음 -> `search-only`) | 5화 완주, 원본 기준선 비교 | 지원 대상 아님. 설치되고 로드·트리거만 확인(S3) | [claude-code.md](claude-code.md) |
| Pi (`pi`) | Tier 1 | L0 | L2 | 명령 파일 `.pi/prompts/` 13개 | 없음 -> 질문(수동 리서치 또는 MCP) | L0·L2 각각 5화 완주 | 지원. L0 5화 완주(S4) | [pi.md](pi.md) |
| Oh My Pi (`oh-my-pi`) | Tier 2 | L0 | L2 | 명령 파일 `.omp/prompts/` 13개 | `web_search` | 축약(기획 + 1화 집필·윤문, 0.1.0 L2) | 지원. L0 5화 완주(S5), L2 5화 완주(S4) | [oh-my-pi.md](oh-my-pi.md) |
| Antigravity (`antigravity`) | Tier 2 | L2 | L2 | 스킬 이름 + 별칭 스킬 (합계 13개) | `search_web` | 축약(기획 + 1화 집필·윤문) | 미검증. 설치만 된다 | 없음 (아래) |
| Generic (`generic`) | Tier 3 | L0 | L0 | 없음 (자연어로 요청, 스킬 11개) | 호스트에 따름 | 없음 (동작 보장 없음) | 미검증. 설치만 된다 | 없음 (아래) |

- 설치 명령은 모두 같다: `node "$NS/tools/ns.ts" install --host <호스트> --target <소설 디렉토리>`. `NS`는 하네스 저장소 사본의 경로다. 지원 호스트 목록은 `node "$NS/tools/ns.ts" hosts`.
- 한 소설 디렉토리에는 호스트 하나만 설치한다. 바꾸려면 `install --host <다른 호스트> --switch-host`. 원고·설계·`_workspace/`는 그대로다.

## 가이드가 없는 호스트

**Antigravity** (Tier 2): 설치와 렌더링은 지원하지만 이 릴리스에서는 가이드를 쓰지 않았다. `.agent/skills/ns-*`(별칭도 스킬), 역할은 `invoke_subagent`의 `self` 서브에이전트로 실행한다. CLI(`agy`)로 축약 스모크를, IDE로 사용자 확인을 했다. 실측 기록: [smoke-results.md 5장](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#5-antigravity-l2-tier-2-축약), 체크리스트: [docs/smoke/antigravity.md](../smoke/antigravity.md). 알려진 제약:

- **AG-1**: 집필 단계가 `.design-hashes`를 `revision/`이 아니라 프로젝트 루트에 다른 형식으로 쓰고 완료라고 보고했다(1회 관찰). 그러면 `/ns-rewrite`의 설정 변경 감지가 기준을 못 찾는다. `/ns-create` 뒤 `revision/.design-hashes`가 있는지 확인하고, 없으면 다시 요청한다.
- 웹 조회 도구 `read_url_content`를 매핑한 수정(AG-2)은 다시 실측하지 않았다. 별칭 스킬 `ns-lint`와 `ns-polish` 중 어느 이름이 골라지는지는 가릴 수 없었지만 결과는 같았다(A2).

**Generic** (Tier 3): `AGENTS.md`와 `.agents/skills/`를 읽는 다른 에이전트(OpenCode 등)용 범용 설치다. 동작을 보장하지 않는다. 슬래시 명령 파일이 없으므로 "ns-create 스킬을 EP001-EP005로 실행해 줘"처럼 스킬 이름으로 요청한다. 능력 수준은 L0뿐이며, L0의 성질과 제약은 [Pi 가이드 4.1](pi.md#41-l0-기본)과 같다.
