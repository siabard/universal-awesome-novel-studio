# Phase 4 Plan — 검증과 원본 업데이트 리허설 (Validation)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P4](../roadmap.md#p4-검증과-원본-업데이트-리허설-validation)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(P4-T01): add ns check repository mode`).
> `Dn`은 requirements.md 4.2의 결정, `Qn`은 5장의 사용자 결정 사항이다. 2026-11-23 확정: Q1 ~ Q12 모두 추천안(Q4는 MCP 서버 안내와 Pi 프로젝트 범위 등록을 이번 작업에 포함, Q6은 Oh My Pi가 Claude 공급자 사용, Q10은 네트워크 접근 절차 포함). Q4-1은 `duckduckgo-mcp-server`(로컬 stdio, `uvx`, 버전 고정, API 키 없음). 이 계획에 반영되어 있다.

## 실행 순서와 의존 관계

```
0 사전 작업 (리뷰, 헌장·ADR 반영)
        |
        v
1 ns check 저장소 모드 (T01) -> 2 ns check 설치 모드, verify 통합 (T01)
        |
        v
3 골든 프로젝트 정의 (T02) -> 4 ns verify-project (T03) -> 5 중간 리뷰 1
                                                                |
                              +---------------------------------+
                              v                                 v
                6 원본 업데이트 리허설 (T08)          7 스모크 체크리스트 (T04)
                              |                                 |
                              |                                 v
                              |                       8 중간 리뷰 2 (실행 착수 승인)
                              |                                 |
                              |               +-----------------+-----------------+
                              |               v                 v                 v
                              |     9 Claude Code (T05)   10 Pi L0·L2 (T06)   11 Tier 2 (T07)
                              |               |                 |                 |
                              +---------------+--------+--------+-----------------+
                                                       v
                                   12 결함 수정 루프와 Tier 1 재검증 (T09)
                                                       |
                                                       v
                                   13 기본값 결정 (ADR-0015) -> 14 마무리 (Exit)
```

- 도구(`check`, `verify-project`)를 먼저 만든다. 스모크 결과를 이 도구로 판정하기 때문이다.
- 리허설(6)은 스모크와 독립이다. 비용이 큰 스모크 전에 끝내 `port` 결함(Q9)을 먼저 고친다.
- 스모크(9 ~ 11)는 체크리스트가 중간 리뷰 2에서 확정된 뒤에만 시작한다. 체크리스트가 바뀌면 이미 한 실행의 비교가 흔들린다.
- 9와 10은 서로 독립이다. 11의 축약 스모크는 9의 설계 산출물 사본을 쓰므로(Q6) 9 뒤에 한다.
- 호스트 실측은 모두 저장소 밖 `~/novels/ns-sandbox/p4/` 아래에서 한다(D19).

---

## 0. 사전 작업

- [x] 0.1 `master`(`1fcc79f`)에서 `feature/phase-4-validation` 브랜치를 만든다
- [x] 0.2 `specs/2026-11-23-phase-4-validation/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 Q1 ~ Q12의 답을 requirements.md 5장에 반영한다 (2026-11-23. 모두 추천안이다. Q4·Q6·Q10의 조건으로 3.4·3.5·5.1·5.2·6장, D33(복제 시 네트워크 미사용), D37(신규: Pi MCP 등록 규칙), 이 계획의 6.5·6.6·7.2·8.1·10.3·11.1, validation V6·V10·V11을 고쳤다)
- [x] 0.3a Q4-1의 답을 반영한다 (2026-11-23: `duckduckgo-mcp-server`. requirements 3.5·5.1·5.2·6장, D37, Q4-1, 이 계획의 7.2·8.1·10.3, validation V10.3·V10.9를 고쳤다)
- [x] 0.3b 문서(requirements, plan, validation) 리뷰를 마치고 지적 사항을 반영한다 (2026-11-23 사용자 승인, 지적 사항 없음)
- [x] 0.4 헌장과 ADR을 고친다. 헌장 변경이므로 머지 판정 M6 대상이다 (2026-11-23 tech_stack 3·4.4·4.7·7·9장 반영. Q9의 `port` 실패 규칙 문장은 구현 방식이 정해지는 그룹 6.1에서 4장·8장에 넣는다)
  - tech_stack 3장 레이아웃: `tools/lib/check/`, `tools/lib/verify/`, `examples/mini-novel/` 구성(D8), `docs/smoke/`, `docs/upstream-sync.md`. Q8 (A)이면 `hosts/<host>/capabilities.md`
  - tech_stack 4.5 또는 4.7: Q8 결과(`{{HOST_CAPABILITIES}}` 또는 구간 예외), 설치본 금지 토큰 허용 기준(D4)
  - tech_stack 4장 [5] 또는 8장: Q9 (A)이면 원본 파일 목록 변화가 `port` 실패 사유라는 점
  - tech_stack 7장 CLI: `check [--target <dir>] [--strict]`, `verify-project <dir> [--episodes N] [--profile upstream|ported]`
  - tech_stack 9장: `verify`에 `check`가 들어갔다는 문장(9장 마지막 문단의 P1 시점 scripts 설명 정리), `ns check` 항목 ID(D1, D3)
  - roadmap P4: 이 Phase에서 확정한 DoD 문구 보정이 필요하면(예: P4-T05의 `rewrite` 비교 방식, Q5) 고친다
  - roadmap P6: 백로그 P6-T08 "웹 검색 MCP 구현 조사와 대안 검토"를 더한다 (2026-11-23 사용자 지시, 반영함)
  - ADR-0015는 그룹 13에서 쓴다(결과가 필요하다). mission은 바꾸지 않는다
- [x] 0.5 사용자의 착수 지시를 받는다 (2026-11-23)

## 1. `ns check` 저장소 모드 (P4-T01)

- [x] 1.1 `tools/lib/check/repo.ts`: 검사 목록 R1 ~ R9 (D1). 각 항목은 `{ id, name, run(): CheckResult }`. 결과는 `PASS|FAIL|WARN|SKIP`와 상세 줄(`파일:줄 내용`)
  - R1: `checkIntegrity` + 서브모듈 HEAD == lock 커밋
  - R2: `core/` 실제 파일 목록·sha256 vs `core/PORTED_FROM.md` "파일 해시" 표 (표 파서는 `tools/lib/port/ported-from.ts` 옆에 둔다)
  - R3: lock, `PORTED_FROM.md`, `package.json` 버전 대조
  - R4 ~ R7: `tools/lib/port/postcheck.ts` 함수 호출(D2). R4 대상은 `core/`, `protocol/`, `templates/`
  - R8: `loadHosts`와 자리표시자 허용 집합 검사(`tools/lib/render/placeholders.ts`)를 `hosts/`, `protocol/`, `templates/` 문서에 적용
  - R9: `port/deferred-tokens.json` 부재
- [x] 1.2 Q8 (A)이면: `protocol/capabilities.md` 3장 표를 `hosts/<h>/capabilities.md` 4개로 나누고 `{{HOST_CAPABILITIES}}`를 둔다. Generic은 `templates/render/capabilities-generic.md`. 렌더러 변수 집합(Phase 3 D2)에 더하고 `tools/test/protocol.test.ts`의 `capabilities.md` 제외를 없앤다. 표의 근거 열과 주석은 조각으로 옮긴다(뜻은 바꾸지 않는다). Q8 (B)이면 구간 예외 규칙을 R4 설정에 두고 테스트로 고정한다
- [x] 1.3 출력 형식(D6)과 `tools/lib/commands/check.ts`, `tools/ns.ts`의 `check` 등록(`plannedPhase` 제거)
- [x] 1.4 테스트 `tools/test/check-repo.test.ts` (D7)
  - 실제 저장소: 모든 항목 PASS
  - 위반 픽스처(임시 복사본): R1 서브모듈 파일 수정·커밋 불일치, R2 `core/` 파일 한 줄 수정·파일 추가·삭제, R3 lock 커밋 변조, R4 `core/`·`protocol/`·`templates/render/`에 금지 토큰, R5 `name` 불일치, R6 없는 `{{NS_ROOT}}` 링크, R7 깨진 `ns-invoke` 블록, R8 모르는 `{{X}}`, R9 유예 목록 파일 존재. 각각 그 항목만 FAIL
  - 구현 메모 (2026-11-23): R6은 `core/`뿐 아니라 `protocol/`·`templates/`의 `{{NS_ROOT}}` 링크도 본다. R7은 `ns-invoke` 스키마만 본다(원본 호출과 호출 지점 표의 1:1 대조는 원본 재변환이 필요하므로 `port --dry-run`의 몫). R8은 정본 문서의 변수 집합 검사에 더해 5개 호스트 × 지원 수준 × stub/copy 26조합을 메모리에서 렌더링하고 `postcheckTree`를 돌린다(약 0.2초). Q8 (A): `protocol/capabilities.md` 머리말의 도구 이름 예시(`Read`, `Grep`)도 지웠다. 표의 주석 "tech_stack 4.4 표 기준"은 설치본에서 뜻이 없으므로 "실측 목록이 아니라 기존 문서 기준"으로 옮겼다
- [x] 1.5 검증 V1을 수행하고 커밋한다 (`feat(P4-T01): add ns check repository mode`)

## 2. `ns check` 설치 모드와 `verify` 통합 (P4-T01)

- [x] 2.1 `tools/lib/check/target.ts`: 검사 목록 I1 ~ I8 (D3). `checkExposure`, `postcheckTree`, `findBlock`(컨텍스트 블록), `readRecord` 재사용
- [x] 2.2 `tools/lib/check/provenance.ts`: 줄 출처 허용 기준(D4). 호스트 조각 줄 -> 정규식 변환, `{{HOST}}` 값 예외. 버전이 다른 설치본은 SKIP(D5)
- [x] 2.3 `--strict`(I2의 사용자 수정을 실패로), 사용법 오류(대상 없음, `install.json` 없음 -> 종료 코드 2)
- [x] 2.4 테스트 `tools/test/check-target.test.ts` (D7)
  - 5개 호스트 × 지원 수준 × stub/copy `ns build` 출력: 모두 PASS
  - 위반: 기록 파일 삭제(FAIL), 사용자 수정(WARN, `--strict`면 FAIL), `{{X}}` 잔존, 렌더링 안 된 `ns-invoke` 펜스, 표지 주석 짝 깨짐, 역할 펜스 첫 문단 변조, `templates/render/` 유래 줄에 금지 토큰(FAIL)과 호스트 조각 줄의 같은 토큰(PASS), 마커 손상, 접두사 없는 스킬, `.claude/agents/` 파일 추가, `install.json`의 원본 커밋 변조(WARN + SKIP)
- [x] 2.5 `package.json`: `"check": "node tools/ns.ts check"`, `verify` = typecheck + test + `port:dry` + `check`
  - 구현 메모 (2026-11-23): 검사 대상은 `install.json`에 기록된 파일뿐이다(블록 파일은 블록 안, seed는 내용 제외). 사용자가 둔 다른 스킬·에이전트는 보지 않되, `ns-`로 시작하는 호스트 에이전트 등록 파일은 기록 밖이어도 I8로 알린다. 줄 출처(D4)는 조각 줄이 템플릿 줄 안에 끼워 들어가는 경우(`LEVEL_NOTE`)가 있어 "줄 전체 일치"가 아니라 "조각 줄 패턴을 포함하고, 토큰 수가 조각 줄의 글자 부분 이하"로 판정한다. 렌더링 조합은 5개 호스트 × 지원 수준 × stub/copy 26개다
- [x] 2.6 검증 V2를 수행하고 커밋한다 (`feat(P4-T01): add ns check target mode and include check in verify`)

## 3. 골든 프로젝트 정의 (P4-T02)

- [x] 3.1 `examples/mini-novel/README.md`: 골든 프로젝트의 목적(G2 판정 기준), 디렉토리 안내, 기준선·스모크 기록 위치, `verify-project` 사용법
- [x] 3.2 `examples/mini-novel/scenario.md`: 입력 3종, 경로 5단계와 명령(`/ns-propose`, `/ns-design-big`, `/ns-design-small EP001-EP025`, `/ns-create EP001-EP005`, `/ns-polish start`), 기획안 선택 규칙(1번), 질문 답변 원칙(D20), 리서치 답(Q4), `rewrite` 비교용 설정 변경 문구(Q5 (A)이면), mini-scale-analysis 5장의 `novel-config.md` 검토 포인트 3개
- [x] 3.3 `examples/mini-novel/novel-config.example.md` (D8): 기준선 `novel-config.md` 기반, `writing_rules` -> `WRITING_RULES.md`, 맨 앞 예시 주석
- [x] 3.4 `examples/mini-novel/expected.md` (D9 ~ D11): 부록 A의 검사 표(ID, 검사, 경로 패턴, 프로필), 판정 기록 형식(D15), 블랙보드 기대 그룹 목록(화마다 펼친 그룹 ID), "관찰된 추가 파일(필수 아님)" 절, 기준선 비교 항목(D22)
- [x] 3.5 대조: `expected.md`의 경로 패턴이 `core/` 스킬이 지정한 출력 경로에서 나왔는지 표에 근거(스킬 파일:줄)를 적는다. P0-T05 결정(S-1 작은 설계 포함, S-13 25화 단위, S-15 범위 지정)이 반영되었는지 확인한다
  - 구현 메모 (2026-11-23): (1) 판정 항목을 넷으로 나눴다(V-J1 create 진행, V-J2 create 판정 = verdict 파일, V-J3 polish 진행, V-J4 polish 판정). 원본은 `fix_plan.md`·`create-plan.md` 항목 줄에 판정 단어를 쓰라고 정하지 않았으므로 판정의 근거 파일은 verdict 파일과 응답 파일이다(upstream 프로필의 polish만 `fix_plan.md` 줄) (2) `rewrite` 비교(Q5)는 기준선 사본 두 벌에 원본 하네스와 이 하네스를 각각 두고 실행하도록 정했다(`scenario.md` 6장). 포트 실행 산출물을 쓰면 설계·원고가 달라 하네스 외의 변수가 생긴다. plan 9.5를 같이 고쳤다 (3) `_workspace/06_bootstrap_amendments.md`는 원본이 정한 파일이지만 조건부라 필수에서 뺐다
- [x] 3.6 검증 V3을 수행하고 커밋한다 (`docs(P4-T02): define mini-novel golden project`)

## 4. `ns verify-project` (P4-T03)

- [x] 4.1 `tools/lib/verify/novel-config.ts`: 최소 파서(D14). 실패 시 찾지 못한 부분을 이름으로 보고
- [x] 4.2 `tools/lib/verify/records.ts`: `create-plan.md`, `fix_plan.md` 항목 파서(D15), 상태 파일 파서(blackboard.md 3.1), 응답 파일 첫 줄 파서(6장), `_status.md` 모드 파서(research-fallback.md 4장)
- [x] 4.3 `tools/lib/verify/rules.ts`: 부록 A 항목, 프로필(D12), `--episodes`(D13). 그룹 기대 목록은 골든 경로 기준으로 화 번호를 펼쳐 만든다
- [x] 4.4 `tools/lib/commands/verify-project.ts`와 `tools/ns.ts` 등록. 출력(D16), 사용법 오류(디렉토리 없음, `--episodes` 범위, 모르는 프로필)
- [x] 4.5 테스트 `tools/test/verify-project.test.ts` (D17)
  - 합성 픽스처 `tools/test/fixtures/verify/{upstream,ported}/`: 그대로 PASS, 위반마다 해당 항목만 FAIL(에피소드 누락, 설계 문서 누락, 필수 필드 누락, 허용 밖 플랫폼, EP 범위 중첩, `[ ]` 남음, `[△]` -> WARN, 상태 `pending` 남음, 응답 파일 `attempt` 불일치, `WRITING_RULES.md` 없음)
  - 실제 기준선 `examples/mini-novel/_baseline/claude-code/`: 자동 판별 `upstream`, FAIL 0, V-C5·V-B* N/A
  - `--profile ported`로 기준선을 검사하면 V-B*가 FAIL(프로필 강제가 동작함)
  - `expected.md` 표 == `rules.ts` 규칙(D10)
  - 구현 메모 (2026-11-23): (1) 합성 픽스처는 파일로 커밋하지 않고 `tools/test/verify-fixture.ts`가 임시 디렉토리에 만든다(화마다 파일이 수십 개라 생성기가 읽기 쉽다). (2) 판정 항목은 V-J1 ~ V-J4 넷이다(plan 3 구현 메모). (3) 상태 파일이 없을 때도 응답 파일 존재는 따로 본다(V-B3). 상태 파일이 하나도 없는 디렉토리를 `ported`로 강제하면 V-B1은 볼 것이 없어 PASS, 없다는 사실은 V-B2가 FAIL로 알린다. (4) 기준선: PASS 17, N/A 5
- [x] 4.6 검증 V4를 수행하고 커밋한다 (`feat(P4-T03): add ns verify-project`)

## 5. 중간 리뷰 1: 검사 도구

- [x] 5.1 사용자에게 보고: `ns check`(저장소, 설치본 1개) 출력 예, 기준선 `verify-project` 출력, `expected.md`, Q8 처리 결과(설치된 `capabilities.md` 예)
- [x] 5.2 리뷰 결과를 반영한다. 검사 기준이 바뀌면 V1 ~ V4를 다시 수행한다 (2026-11-24 사용자: 리뷰 완료, 지적 사항 없음)

## 6. 원본 업데이트 리허설 (P4-T08)

- [x] 6.1 Q9 (A)이면 먼저 `port` 결함을 고친다: 원본 파일 목록과 `port/upstream.lock.json`의 파일 목록이 다르면 실패하고, 새 스킬이면 등록할 곳(`hosts/*/host.json` 명령 목록, `templates/AGENTS.block.md` 표, `port/commands.ts`, `port/transforms/call-sites.ts`)을 알린다. 테스트를 더하고 커밋한다 (`fix(P4-T08): fail port on upstream file set changes`)
  - 구현 메모 (2026-11-23): 직전 파일 목록의 기준은 `core/` 출력 목록이 아니라 `core/PORTED_FROM.md` 해시 표다(출력 파일을 지우면 원본 새 파일로 오인하던 문제를 피한다). 받아들이는 방법은 `ns port --accept-files`(쓰기 실행 전용, `--dry-run`·`--accept`와 함께 못 씀). 스킬 등록은 원본 스킬 디렉토리 == `port/commands.ts`의 `COMMANDS`(1:1)로 검사하고 `--accept-files`로 넘어가지 않는다. lock 형식은 바꾸지 않았다. tech_stack 4장 머리, 7장 `port`, 8장 2번에 반영
- [x] 6.2 픽스처 `tools/test/fixtures/upstream-next/` (D31): `overlay-drift`, `new-agent-call`, `new-plugin-root`, `new-skill`, `combined`. 각 시나리오의 `README.md`에 바꾼 내용과 기대 실패를 적는다
- [x] 6.3 테스트 `tools/test/upstream-next.test.ts` (D32): 임시 git 저장소 두 커밋 -> `runPort` -> 원인 유형과 파일:줄 확인. `overlay-drift`는 해시·diff 내용까지
- [x] 6.4 `docs/upstream-sync.md` 초안: tech_stack 8장 절차의 상세판. 실패 유형별 대응 4종(낡은 오버레이 / 남은 금지 토큰 / 변환 불가 패턴 / 새 스킬·에이전트), `ns port --accept`, 커밋 묶음 규칙, 커밋 전 `npm run verify` 규칙(ADR-0008 결과)
- [x] 6.5 절차 리허설 (D33, D34): `/tmp/ns-p4-rehearsal/`에 저장소를 복제하고 서브모듈 URL을 로컬 서브모듈 경로로 바꿔 초기화한다(네트워크 없음), 서브모듈에 `combined` 변경 커밋, 초안 절차대로 처리해 `port`·`npm run verify` 성공까지. 단계 기록을 `specs/audit/upstream-rehearsal.md`에 쓴다. 절차 문서에 없는 행동이 필요했으면 초안을 고친다
  - 구현 메모 (2026-11-23): 리허설이 드러낸 결함 9건을 저장소에서 고쳤다(`specs/audit/upstream-rehearsal.md` 3장: 실패한 오버레이만 빼고 적용, 앞 단계 실패 파일의 사후 검사 위반은 개수만 경고, 파일 목록 오류와 다른 원인을 한 번에 보고, 노출 명령 수를 `port/commands.ts`에서 계산 등). 고치지 않은 2건(조건부 골든 그룹, 블록 경계 줄 제약)은 절차 문서에 알려진 제약으로 적었다. `combined` 시나리오는 디렉토리 없이 테스트가 네 시나리오를 합친다
- [x] 6.6 실제 원본 확인 (Q10, requirements 5.2): 실행 직전에 명령과 영향을 알리고 사용자 확인을 받는다. 승인되면 `git -C upstream/awesome-novel-studio fetch origin` 후 `origin/main`에 새 커밋이 있는지 본다. 에이전트 환경에서 네트워크가 막히면 사용자가 직접 실행한 출력을 받는다. 있으면 임시 복제본에서 그 커밋으로 리허설하고 같은 기록 문서에 절을 더한다. 없으면 "새 커밋 없음(날짜, 원격 HEAD)"만 적는다. 저장소의 서브모듈 체크아웃은 바꾸지 않는다
  - 결과 (2026-11-23): 사용자 승인 후 fetch. 원격 `origin/main`이 고정 커밋 `bb72065`와 같아 새 커밋 없음
- [x] 6.7 검증 V6을 수행하고 커밋한다 (`test(P4-T08): add upstream update rehearsal fixtures and sync guide draft`)

## 7. 스모크 체크리스트 (P4-T04)

- [x] 7.1 `docs/smoke/claude-code.md`: 고정 조건(L2, stub, `claude-opus-5-5` medium), 준비, 단계별 표(D18), 리서치 `search-only` 알림 문구(글자 그대로), U1(자동완성 12개), Q5의 `rewrite` 비교 절, 마무리 명령
- [x] 7.2 `docs/smoke/pi.md`: L0와 L2 두 절. L0 알림 문구, 역할 시작·종료 선언 형식, 리서치 질문 문구와 답(Q4), L0 수동 리서치 자료 투입 시점과 파일 목록, "MCP 준비" 절(requirements 5.1의 확정판: `duckduckgo-mcp-server`의 고정 버전·도구 이름·속도 제한, `uvx` 전제, `pi mcp add -l ddg-search -- uvx duckduckgo-mcp-server==<버전>`, `pi mcp list`, 제거 방법), L2 `_tasks/`·`.log`·`.exit`, 모델 지정(Q3), U2·U3(trust 화면, 승인 전 안내)
- [x] 7.3 `docs/smoke/oh-my-pi.md`, `docs/smoke/antigravity.md`: Q6 범위. Oh My Pi `task` 병렬 관찰 방법(도구 호출 구간 겹침), 대화형 `/` 자동완성 중복 표시. Antigravity CLI 절과 IDE 사용자 절(p3-host-load 4.3)
- [x] 7.4 `specs/audit/smoke-results.md` 양식 (D21 ~ D23): 실행별 절의 빈 표, 기준선 비교 표, 관찰 항목 표, 이상 사항 표
- [x] 7.5 체크리스트의 고정 문구가 `templates/render/`·`protocol/`의 현재 문구와 같은지 테스트로 고정한다(`tools/test/smoke-docs.test.ts`: 문구 블록을 조각 파일에서 읽어 대조)
  - 구현 메모 (2026-11-23): (1) Pi L2의 역할 프로세스(`pi -p --no-session`)는 `-a`가 없어 프로젝트 범위 `.pi/mcp.json`을 읽으려면 샌드박스를 **영구 신뢰**해야 한다. 그래서 U2·U3(신뢰 화면)을 L2 샌드박스에서 실행 전에 사용자가 하고, 그 승인을 영구 신뢰로 쓴다(`docs/smoke/pi.md` 3·7장). 사용자 전역 `~/.pi/agent/trust.json`에 경로가 남으므로 V10.8에 기록한다. MCP 등록은 그 뒤에 한다 (2) Tier 2 사용자 확인 항목에 ID를 붙였다(Oh My Pi O1, Antigravity A1 ~ A3) (3) `smoke-results.md`에 결함 목록 절을 두고 P3 이월 3건과 리허설 알려진 제약 2건을 먼저 적었다
- [x] 7.6 검증 V7을 수행하고 커밋한다 (`docs(P4-T04): add host smoke checklists`)

## 8. 중간 리뷰 2: 스모크 착수 승인

- [x] 8.1 사용자에게 보고: 체크리스트 4개, 기록 양식, 실행 순서와 예상 시간, 사용자 확인이 필요한 항목과 시점(U1 ~ U3, Antigravity IDE, Oh My Pi 자동완성), MCP 서버(`duckduckgo-mcp-server`)의 고정 버전과 도구 이름 확인 결과, 네트워크 사용 목록(requirements 5.2)
- [x] 8.2 리뷰 결과를 반영하고 착수 승인을 받는다 (2026-11-23 사용자: 리뷰 완료, 지적 사항 없음, 그룹 9 ~ 착수 승인)

## 9. Claude Code 스모크 (P4-T05)

- [x] 9.1 `~/novels/ns-sandbox/p4/claude-code-L2/`에 `ns install --host claude-code`, git 초기화, `ns check --target` PASS 확인
- [x] 9.2 체크리스트대로 5단계를 실행한다(Q1 방식). 단계마다 산출물과 `_logs/`를 확인하고 기록 양식을 채운다
- [x] 9.3 마무리: `ns check --target`, `verify-project`(자동 판별 `ported`) 실행과 기록
- [x] 9.4 기준선 비교(D22)와 관찰 항목(D23) 작성. render-equivalence 1 ~ 3번(`polish`)의 역할 파일 읽기와 판정을 기준선과 나란히 적는다. p3-exit #4·#5 반복 횟수
- [x] 9.5 `rewrite` 비교 (Q5, `examples/mini-novel/scenario.md` 6장): 기준선 사본 두 벌(`~/novels/ns-sandbox/p4/rewrite-upstream/`, `.../rewrite-ported/`, 포트 쪽에는 `ns install --host claude-code`)에 같은 설정 변경을 넣고, 원본 하네스(`--plugin-dir upstream/awesome-novel-studio`) `/rewrite EP001`과 포트 `/ns-rewrite EP001`을 실행한다. render-equivalence 4 ~ 6번 관찰과 판정 비교를 기록한다
- [x] 9.6 스텁 동작 판정(D25) 근거를 기록한다
- [x] 9.7 사용자 확인 U1 결과를 받는다(대화형 `/ns-` 자동완성)
  - 구현 메모 (2026-11-23 ~ 24): (1) 실행 결과: 5단계 완주, `check --target` PASS, `verify-project` FAIL 18(원인은 `novel-config.md` `yaml` 펜스 누락 하나, 결함 CC-1). p3-exit #4 67/68 재발, #5 0회. 큰 설계 알림 누락(CC-2) (2) 9.5 `rewrite` 비교는 집필 단계와 같은 시간대에 병렬로 돌렸다(샌드박스가 달라 서로 영향 없음). 두 쪽 모두 기준선과 같게 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` (3) 그룹 10 Pi L0도 같은 시간대에 병렬로 돌렸고, 기록을 Claude Code와 한 커밋으로 묶는다(D36에서 벗어남, 같은 파일 `smoke-results.md`의 두 절) (4) 큰 설계 2턴 원자료 로그 손실과 재구성(smoke-results 1.2)
- [x] 9.8 검증 V9를 수행하고 커밋한다 (`docs(P4-T05): record Claude Code smoke run`). Q7 범위의 산출물 사본 포함

## 10. Pi 스모크 (P4-T06)

- [x] 10.1 L0: `~/novels/ns-sandbox/p4/pi-L0/`에 설치, git 초기화, `ns check --target`. 리서치 질문에는 Q4의 답. 수동 리서치면 해당 단계 전에 기준선 R 파일을 넣는다
- [x] 10.2 L0 5화 완주와 기록. L0 알림·리서치 고정 문구의 글자 그대로 출력 횟수(p3-exit #3), 역할 시작·종료 선언, 상태 파일
- [x] 10.3 L2 설치와 MCP 등록 (Q3, Q4, D37, requirements 5.1)
  - `~/novels/ns-sandbox/p4/pi-L2/`에 `--level L2 --model claude-opus-5-5 --thinking <medium 상당 값>` 설치, git 초기화, 프로젝트 신뢰, `ns check --target`
  - 패키지 문서로 버전·도구 이름·속도 제한을 확인하고 버전을 고정한다(네트워크 사용, 5.2 절차)
  - `pi mcp add -l ddg-search -- uvx duckduckgo-mcp-server==<버전>`으로 등록한다(첫 실행에 PyPI 다운로드, 5.2 절차)
  - `pi mcp list` 종료 코드 `0`, 검색 도구 표시, `~/.pi/agent/mcp.json` 미생성, 시험 검색 1회 성공을 확인한다
  - 등록이 실패하면 L2도 수동 리서치로 하고, MCP 경로는 질문 흐름(1번 선택 -> 중단 안내)만 확인해 사유를 기록한다. 실행 중 차단·속도 제한이 나오면 횟수를 기록하고 그 단계는 수동 리서치로 이어 간다
- [x] 10.4 L2 완주(Q2 범위)와 기록. 자식 프로세스의 역할 파일 읽기(`.log` 또는 재현), `.exit` 값, 병렬 구간
- [x] 10.5 두 실행의 `check --target`, `verify-project`, 기준선 비교, 관찰 항목. L0·L2 비교 표(Q12 기준 항목)
- [x] 10.6 사용자 확인 U2·U3 결과를 받는다(trust 화면, 승인 전 안내)
  - 구현 메모 (2026-11-24): (1) L2 유효 실행은 세 번째 시도다. 1차는 `--model claude-opus-5-5`가 provider 여럿에 걸쳐 모호해 역할 프로세스가 실패했고, 2차는 1차 오케스트레이터가 남아 파일을 써서 무효로 했다(smoke-results 3.2). 설치 명령을 `--model anthropic/claude-opus-5-5`로 바꾸고 `docs/smoke/pi.md`에 주의를 적었다 (2) MCP는 기본 설치가 봇 차단으로 검색을 못 해 패키지 안내대로 `[browser]` 추가 의존으로 등록했다. 그래도 검색은 대부분 차단됐고 리서치는 `fetch_content`로 진행됐다 (3) U3는 기대와 달랐다(PL2-2) (4) Q12 기준으로는 L0 유지가 결론(smoke-results 3.7), 확정은 그룹 13
- [x] 10.7 검증 V10을 수행하고 커밋한다 (`docs(P4-T06): record Pi L0 and L2 smoke runs`)

## 11. Tier 2 스모크 (P4-T07)

- [x] 11.1 Oh My Pi: Claude 공급자 연결(Q6)과 사용 모델을 기록하고(가능하면 `claude-opus-5-5`) `~/novels/ns-sandbox/p4/oh-my-pi-L2/`에 설치. Q6 범위 실행. `task`의 렌더링 형식(`agent` 생략, `solutionSpace`, `context`)으로 병렬 실행되는지 확인. 실행할 수 없으면 사유를 기록하고 N/A
- [x] 11.2 Antigravity CLI: `~/novels/ns-sandbox/p4/antigravity-L2/`에서 Q6 범위 실행. `invoke_subagent` 병렬, 별칭 스킬의 자동 선택 간섭 여부
- [x] 11.3 사용자 확인: Antigravity IDE 체크리스트(p3-host-load 4.3), Oh My Pi 대화형 `/` 자동완성 중복 표시
- [x] 11.4 `verify-project --episodes 1`과 `check --target` 기록, 이상 사항 분류
- [x] 11.5 검증 V11을 수행하고 커밋한다 (`docs(P4-T07): record Tier 2 smoke runs`)

## 12. 결함 수정 루프와 Tier 1 재검증 (P4-T09)

- [x] 12.1 결함 목록을 만든다: 스모크(9 ~ 11)와 리허설(6)의 이상 사항 + p3-exit #3·#4·#5. `smoke-results.md`에 "결함 목록" 절로 두고 항목마다 분류(D28)와 처리 계획을 적는다
- [x] 12.2 수정: 결함마다 원인, 수정 파일, 테스트를 한 커밋으로 (`fix(P4-T09): ...`). 공통 조각(`templates/render/`)이나 역할 정의 문단을 바꾸는 수정(D30 포함)은 커밋 전에 사용자 확인을 받는다. 포팅 결함은 `port/`를 고치고 `ns port`로 재생성한다(D35)
- [x] 12.3 알려진 제약: 고치지 않는 항목은 사유, 영향, 사용자 대응 방법을 적는다. P5-T02 호스트 가이드로 넘길 항목에 표시한다. 검색 MCP 관련 관찰(`duckduckgo-mcp-server`의 차단·속도 제한, 결과 품질)은 P6-T08의 입력으로 표시한다
  - 구현 메모 (2026-11-24): 사용자 승인(추천안 그대로). 수정 6건(CC-1 도구, CC-2 프로토콜, P3-3·PL0-2 공통 조각, P3-4 Claude Code 조각, AG-2 호스트 매핑), 알려진 제약 4건(PL2-2, PL2-3, PL2-4, AG-1, P5-T02로), 원본 방법론 2건(PL0-1, PL0-3, P6-T05로), 안내 수정 1건(PL2-1), 결함 아님 1건(P3-5)
- [x] 12.4 Tier 1 재검증(Q11 범위): 재실행 기록을 `smoke-results.md`의 해당 실행 절에 "재검증" 하위 절로 더한다. `verify-project` PASS 확인
- [x] 12.5 검증 V12를 수행한다

## 13. 기본값 결정 (ADR-0015)

- [x] 13.1 결과 정리: 호스트별 스텁 동작(D25), Pi L0·L2 비교(Q12 기준)를 표로 만들어 사용자에게 보고한다
- [x] 13.2 사용자 결정을 받아 ADR-0015 "P4 스모크 결과에 따른 호스트 기본값"을 쓴다(D27). 바뀐 기본값이 있으면 `hosts/<h>/host.json`을 고치고 테스트·스냅샷을 갱신한다. ADR-0005·0012 상태 줄, `decisions/README.md`, tech_stack 1·5장을 갱신한다
- [x] 13.3 기본값이 바뀌었으면 해당 호스트에서 Q11 범위의 재검증을 한다
- [x] 13.4 검증 V13을 수행하고 커밋한다 (`docs(P4-T09): decide host defaults from smoke results (ADR-0015)`)
  - 구현 메모 (2026-11-24): 사용자 승인. 기본값은 바뀌지 않는다(5개 호스트 `stub`, Pi L0). `host.json`·스냅샷·ADR-0005·0012 상태 줄 변경 없음, 13.3 재검증 불필요. ADR-0015, decisions/README, tech_stack 1·5장 갱신

## 14. 마무리

- [x] 14.1 `npm run verify`(check 포함)가 통과하는지 확인한다
- [x] 14.2 깨끗한 clone(서브모듈은 로컬 경로)에서 `npm ci --prefer-offline && npm run verify`와 5개 호스트 `build` + `check --target`를 확인한다. npm 캐시가 없어 네트워크가 필요하면 requirements 5.2 절차를 따른다
- [x] 14.3 roadmap.md에서 P4-T01 ~ P4-T09를 `- [x]`로 바꾼다. P5 작업의 DoD에 이번 결과에서 넘어온 사항을 적는다: P5-T01 튜토리얼에 Pi 실행 결과의 기대 화면·문구, P5-T02 호스트 가이드에 알려진 제약 목록, P5-T03에 리허설 기록
- [x] 14.4 tech_stack.md에 0.4의 변경과 구현 중 바뀐 점이 반영되었는지, ADR-0015가 구현과 맞는지 확인한다
- [x] 14.5 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 14.6 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 14.7 사용자 승인 후 `master`에 병합한다 (2026-11-24, fast-forward, 병합 후 verify 0)
