# Phase 4 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다. 호스트 실측은 저장소 밖 `~/novels/ns-sandbox/p4/`에서 한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).
> 기대 결과는 2026-11-23 확정된 결정 기준이다: Q1 ~ Q12 추천안(Q4는 MCP 서버 안내와 Pi 프로젝트 범위 등록 포함, Q10은 네트워크 접근 절차 포함). Q4-1은 `duckduckgo-mcp-server`(로컬 stdio, `uvx`, 버전 고정).
> 표기: `dist/<h>`는 `node tools/ns.ts build --host <h>`의 기본 출력이다. `<run>`은 스모크 실행 디렉토리(`~/novels/ns-sandbox/p4/<host>-<level>/`)다.

## V0. 사전 작업 (plan 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 미결 사항 답변 | requirements.md 5장 | Q1 ~ Q12, Q4-1 모두 결정이 적혀 있음. 조건이 붙은 답(Q4, Q6, Q10)은 D 항목·plan·validation에 반영됨 | PASS (2026-11-23). Q1 ~ Q12, Q4-1(`duckduckgo-mcp-server`) 반영 |
| V0.1a | 문서 리뷰 | plan 0.3b | 리뷰 지적 사항이 모두 반영되었거나 보류 사유와 사용자 동의가 기록됨 | PASS (2026-11-23). 사용자 승인, 지적 사항 없음 |
| V0.2 | 헌장 반영 | tech_stack 3·4·7·9장, roadmap P4 | plan 0.4의 항목이 모두 반영됨. mission 무변경 | PASS (2026-11-23). tech_stack 3·4.4·4.7·7·9장, roadmap P6-T08. Q9 문장은 그룹 6.1에서 넣는다. mission 무변경 |

## V1. `ns check` 저장소 모드 (P4-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 실제 저장소 통과 | `node tools/ns.ts check; echo $?` | R1 ~ R9 모두 PASS, 종료 코드 `0` | PASS (2026-11-23). R1 ~ R9 PASS, 종료 코드 0, 약 0.3초 |
| V1.2 | 위반 픽스처 (roadmap DoD) | `node --test tools/test/check-repo.test.ts` | plan 1.4의 위반마다 해당 항목만 FAIL, 종료 코드 `1`, 상세 줄에 파일:줄 | PASS (2026-11-23). `check-repo.test.ts` 12개. R1 ~ R9 위반 각각. 연쇄 실패는 원인이 같은 경우만(lock 커밋 변조 -> R1·R3, core/ 금지 토큰 -> R2·R4, name 변경 -> R5·R8 복사 모드 렌더링) |
| V1.3 | `core/` 직접 수정 감지 (roadmap DoD) | 같은 테스트 | `core/` 파일 한 줄 수정·추가·삭제가 각각 R2 FAIL로 보고됨(파일 경로, 기대·실제 해시) | PASS (2026-11-23). 수정(기대·실제 해시), 추가, 삭제 각각 R2 FAIL |
| V1.4 | 서브모듈 무변경 감지 (roadmap DoD) | 같은 테스트 | 서브모듈 작업 트리 변경, lock과 다른 커밋이 각각 R1 FAIL | PASS (2026-11-23). 임시 git 사본: 다른 커밋, 작업 트리 변경 |
| V1.5 | 검사 함수 재사용 (D2) | `tools/lib/check/` 열람 | 금지 토큰·frontmatter·링크·`ns-invoke`·서브모듈 무결성 판정 로직을 새로 쓰지 않고 기존 함수를 호출함 | PASS (2026-11-23). `checkIntegrity`, `scanTokens`, `frontmatterCheck`, `nsRootLinkCheck`, `invokeCheck`, `postcheckTree` 호출 |
| V1.6 | 쓰기 없음 | 테스트: `check` 전후 저장소 파일 해시 | 변화 없음 | PASS (2026-11-23). 전후 파일 목록·크기·mtime 같음 |
| V1.7 | `capabilities.md` 처리 (Q8) | Q8 (A): `grep -n "Claude Code\|WebSearch\|Bash" protocol/capabilities.md`, `dist/<h>/.novel-studio/protocol/capabilities.md` 열람. Q8 (B): R4 설정과 테스트 | (A) 정본 출력 없음. 설치본에는 해당 호스트의 매핑만 있고 `{{HOST_CAPABILITIES}}`가 채워짐. `protocol.test.ts`에 `capabilities.md` 제외가 없음. (B) 예외가 `## 3. 호스트 매핑` 구간으로 한정되고 구간 밖 토큰은 FAIL | PASS (2026-11-23). 정본 `capabilities.md`에 호스트 도구 이름 없음, `protocol.test.ts`에서 제외 삭제, 호스트별 매핑이 능력 ID 9개를 모두 덮음(테스트). 설치본에 그 호스트 매핑만 들어감 |
| V1.8 | 프로토콜 렌더링 회귀 (Q8 (A)) | `npm test` (Phase 3 `core-invariants`, `fragments`, 호스트 테스트) | 통과. 스냅샷 변경은 `capabilities.md` 관련 부분뿐 | PASS (2026-11-23). `npm test` 398개 통과, 스냅샷 변경 없음 |

## V2. `ns check` 설치 모드와 `verify` 통합 (P4-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 모든 빌드 통과 | `node --test tools/test/check-target.test.ts` (5개 호스트 × 지원 수준 × stub/copy) | 모두 PASS (I1 ~ I8) | PASS (2026-11-23). 26조합(Pi L1/L2는 모델 지정) 모두 I1 ~ I8 PASS |
| V2.2 | 위반 픽스처 (roadmap DoD) | 같은 테스트 | plan 2.4의 위반마다 기대 결과(FAIL/WARN/SKIP)가 해당 항목에만 나옴 | PASS (2026-11-23). `check-target.test.ts` 9개. 삭제(I2·I3 FAIL), 수정(WARN), 자리표시자(I4), 미렌더링 펜스·짝·첫 문단·그룹 목록(I5), 줄 출처(I6), 마커(I7), 접두사 없는 스킬(I3), 등록 파일(I8), 버전 차이(SKIP) |
| V2.3 | 노출 이름 재사용 (roadmap DoD) | `tools/lib/check/target.ts` 열람 | I3·I8이 `checkExposure`·`postcheckTree`를 호출함 | PASS (2026-11-23). I3은 `checkExposure`, I4·I5·I8은 `postcheckTree` 결과를 나눠 쓴다 |
| V2.4 | 금지 토큰 허용 기준 (roadmap DoD, D4) | 같은 테스트 | 호스트 조각 줄의 호스트 도구 이름은 PASS, 같은 토큰이 `templates/render/`·정본 유래 줄에 있으면 FAIL. `{{HOST}}` 값은 허용 | PASS (2026-11-23). 정본 줄·`templates/render/output.md` 유래 줄의 토큰 FAIL, `run-L2.md` 유래 줄 PASS, `{{HOST}}` 값 허용 |
| V2.5 | 표지 주석 (roadmap DoD) | 같은 테스트 | 그룹을 표지 주석으로 찾음. 짝 깨짐과 역할 펜스 첫 문단 변조가 I5 FAIL | PASS (2026-11-23) |
| V2.6 | 사용자 수정 | 같은 테스트 | 해시 다른 `managed` 파일은 WARN과 종료 코드 `0`, `--strict`면 FAIL과 `1` | PASS (2026-11-23). WARN·종료 코드 0, `--strict` FAIL·종료 코드 1 |
| V2.7 | 버전 다른 설치본 (D5) | 같은 테스트 | 경고 + 정본 대조 항목 SKIP, 구조 항목은 검사 | PASS (2026-11-23). I1 WARN, I5 WARN(그룹 대조 생략), I6 SKIP |
| V2.8 | 사용법 오류 | `node tools/ns.ts check --target /nonexistent; echo $?`, `install.json` 없는 디렉토리 | 종료 코드 `2`, 한국어 메시지 | PASS (2026-11-23). 없는 디렉토리, `install.json` 없음, 빈 값 모두 종료 코드 2 |
| V2.9 | `verify` 통합 | `package.json`, `npm run verify; echo $?` | `check` 스크립트가 있고 `verify`가 typecheck + test + `port:dry` + `check`를 실행, 종료 코드 `0` | PASS (2026-11-23). `check` 스크립트, `verify` = typecheck + test + `port:dry` + `check`, 종료 코드 0 (테스트 407개) |

## V3. 골든 프로젝트 정의 (P4-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 산출물 (roadmap) | `ls examples/mini-novel/` | `README.md`, `scenario.md`, `novel-config.example.md`, `expected.md`, `_baseline/claude-code/` | PASS (2026-11-23). README, scenario, novel-config.example, expected, `_baseline/claude-code/`. `_smoke/`는 스모크 때 생긴다 |
| V3.2 | 같은 입력 (roadmap DoD) | `scenario.md`와 기준선 RUNBOOK 1장·RUN_LOG 대조 | 장르·플랫폼·컨셉·경로·기획안 선택(1번)이 같음 | PASS (2026-11-23). `scenario.md` 1 ~ 3장 == RUNBOOK 1·3장(명령만 `/ns-*`), 기획안 1번 |
| V3.3 | P0-T05 반영 (roadmap DoD) | `expected.md`, `scenario.md`와 mini-scale-analysis 대조 | S-1(작은 설계 EP001-EP025 포함), S-13, S-15, 5장 검토 포인트 3개가 반영됨 | PASS (2026-11-23). S-1(2단계 4번), S-13(3장), S-15(2장), 검토 포인트(4장) |
| V3.4 | 기대 경로의 근거 (D9) | `expected.md` 근거 열 | 필수 경로마다 `core/` 스킬 파일:줄 근거가 있음. 기준선에만 있는 파일은 "관찰된 추가 파일"에만 있음 | PASS (2026-11-23). `expected.md` 3장 근거 열, 7장 추가 파일 |
| V3.5 | 예시 설정 | `novel-config.example.md` | 기준선과 구조가 같고 `writing_rules`만 `WRITING_RULES.md`. 예시 주석 있음 | PASS (2026-11-23). diff는 맨 앞 주석과 `writing_rules` 행(정본 `design-big/SKILL.md:324` 문구)뿐 |
| V3.6 | 기준선 무변경 | `git diff master -- examples/mini-novel/_baseline` | 출력 없음 | PASS (2026-11-23) |

## V4. `ns verify-project` (P4-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 단위 테스트 | `node --test tools/test/verify-project.test.ts` | 통과. plan 4.5의 위반마다 해당 항목만 FAIL(또는 WARN) | PASS (2026-11-23). `verify-project.test.ts` 14개. 위반마다 해당 항목(연쇄는 같은 원인만: 원고 누락 -> V-S5·V-E1, 세부 플롯 가이드 누락 -> V-S3·V-C4, 응답 파일 누락 -> V-J4·V-B3) |
| V4.2 | 기준선 통과 (roadmap DoD) | `node tools/ns.ts verify-project examples/mini-novel/_baseline/claude-code; echo $?` | 프로필 `upstream`(자동), FAIL 0, V-C5·V-B1 ~ V-B4 N/A, 종료 코드 `0` | PASS (2026-11-23). upstream 자동, PASS 17, FAIL 0, N/A 5, 종료 코드 0 |
| V4.3 | 검사 범위 (roadmap DoD) | 출력 열람 | 파일 존재·명명(V-S), `novel-config.md` 필수 필드(V-C), 에피소드 수(V-E), 판정 기록(V-J), 블랙보드 상태(V-B)가 모두 항목으로 나옴 | PASS (2026-11-23). V-S1 ~ V-S8, V-C1 ~ V-C5, V-E1, V-J1 ~ V-J4, V-B1 ~ V-B4 |
| V4.4 | 프로필 강제 | `... --profile ported` (기준선) | V-B2 ~ V-B4·V-C5가 FAIL(상태 파일이 없어 V-B1은 볼 것이 없다), 종료 코드 `1` | PASS (2026-11-23). V-B2 ~ V-B4·V-C5 FAIL, 종료 코드 1 |
| V4.5 | 명세 일치 (D10) | 같은 테스트 | `expected.md` 검사 표 == `rules.ts` | PASS (2026-11-23). 3장 표 == `RULES`, 6장 == `GOLDEN_GROUPS` == 정본 블록 15개 |
| V4.6 | 사용법 오류 | 없는 디렉토리, `--episodes 0`, `--profile x` | 종료 코드 `2` | PASS (2026-11-23). 없는 디렉토리, 인자 0개·2개, `--episodes 0`, `--profile x` 모두 종료 코드 2 |
| V4.7 | 의존 없음 | `package.json` `dependencies`, `tools/lib/verify/` import | 런타임 의존 없음, YAML 라이브러리 없음 | PASS (2026-11-23). `dependencies` 없음, import는 `node:fs`, `node:path`와 저장소 모듈뿐 |

## V5. 중간 리뷰 1 (검사 도구)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 보고 | plan 5.1 | 사용자에게 전달됨 | PASS (2026-11-24). 사용자: 리뷰 모두 완료 |
| V5.2 | 반영 | 지적 사항 목록 | 모두 반영되었거나 보류 사유와 사용자 동의가 기록됨. 기준이 바뀌었으면 V1 ~ V4 재수행 | PASS (2026-11-24). 지적 사항 없음. 검사 기준 변경은 CC-1(파서, 결함 수정)뿐이며 V4 테스트로 재확인 |

## V6. 원본 업데이트 리허설 (P4-T08)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 새 원본 파일 감지 (Q9 (A)) | 단위 테스트 | 원본 파일 추가·삭제가 `port` 실패로 보고되고, 새 스킬이면 등록할 곳이 메시지에 있음 | PASS (2026-11-23). `port-engine.test.ts` 2개 추가: 새 파일 실패·쓰기 없음·`--accept-files`, 출력 파일 삭제는 diff로만 보고, 스킬 등록 누락·초과 |
| V6.2 | 시나리오별 실패 보고 (roadmap DoD) | `node --test tools/test/upstream-next.test.ts` | `overlay-drift` -> 낡은 오버레이(ID, 대상, 앵커, 기대·실제 해시, 구간 diff), `new-agent-call` -> 변환 불가 호출 또는 호출 지점 표 불일치(파일:줄), `new-plugin-root` -> 남은 금지 토큰 또는 링크 실패(파일:줄), `new-skill` -> 새 원본 파일(경로). `combined`는 네 원인을 모두 보고 | PASS (2026-11-23). `upstream-next.test.ts` 5개. combined는 오류 6건(새 파일, 안내, 미등록, 새 호출, OV-03, 링크) |
| V6.3 | 픽스처 크기 | `du -sh tools/test/fixtures/upstream-next` | 바뀐 파일만 있음(원본 전체 사본 없음) | PASS (2026-11-23). 64K, 바뀐 파일 4개와 README |
| V6.4 | 절차로 성공 복귀 (roadmap DoD) | `specs/audit/upstream-rehearsal.md` | 임시 복제본(서브모듈은 로컬 경로, 네트워크 미사용)에서 초안 절차만으로 `port`와 `npm run verify`가 성공. 단계별 명령·출력 요지·고친 파일·소요 시간 기록. 절차 밖 행동이 있었으면 초안을 고친 기록 | PASS (2026-11-23). `/tmp/ns-p4-rehearsal/` 13단계, 약 262초. 절차 밖 행동 2건(블록 경계, 감시값 목록)을 초안에 반영 |
| V6.5 | 절차 문서 초안 | `docs/upstream-sync.md` | 실패 유형 4종별 대응, `--accept`, 커밋 묶음 규칙, 커밋 전 `npm run verify` 규칙이 있음 | PASS (2026-11-23). 2장 실패 유형 표(9행), `--accept`, 5장 커밋, 4장 `npm run verify` |
| V6.6 | 실제 원본 (Q10) | 같은 기록 문서, `git submodule status` | fetch 전 사용자 확인이 기록됨(requirements 5.2). 새 커밋이 있으면 그 리허설 절, 없으면 확인 날짜와 원격 HEAD. fetch 뒤에도 서브모듈 체크아웃 `bb72065`와 `git status` 무변경 | PASS (2026-11-23). 사용자 확인 후 fetch, 원격 HEAD `bb72065` == 고정 커밋, 새 커밋 0개. 체크아웃·`git status` 무변경 |
| V6.7 | 저장소 무오염 (D34) | `git submodule status`, `git diff master -- upstream port/overlays port/transforms/call-sites.ts` | 서브모듈 `bb72065` 그대로. 리허설용 오버레이·호출 지점 변경 없음 | PASS (2026-11-23). 서브모듈 `bb72065`, 리허설용 `port/` 변경은 복제본에만 있음 |

## V7. 스모크 체크리스트 (P4-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 산출물 (roadmap) | `ls docs/smoke/` | `claude-code.md`, `pi.md`, `oh-my-pi.md`, `antigravity.md` | PASS (2026-11-23). 4개 |
| V7.2 | 단계와 기대 관찰 (roadmap DoD) | 열람 | 설치부터 완주(Tier 2는 Q6 범위)까지 단계별 확인 항목과 기대 관찰 결과가 있음. 저하 알림·리서치 문구 포함 | PASS (2026-11-23). 준비·실행·단계별 기대 관찰·마무리. Tier 2는 Q6 축약 범위 |
| V7.3 | 고정 문구 일치 | `node --test tools/test/smoke-docs.test.ts` | 체크리스트의 고정 문구 == `templates/render/`·`protocol/`의 현재 문구 | PASS (2026-11-23). `smoke-docs.test.ts`. 문구 하나를 바꾸면 실패함을 확인 |
| V7.4 | 대화형 항목 | 열람 | U1(Claude Code), U2·U3(Pi), Antigravity IDE, Oh My Pi 자동완성 중복 표시가 "사용자 확인" 절에 있음 | PASS (2026-11-23). U1, U2·U3, O1, A1 ~ A3 (테스트가 확인) |
| V7.5 | 기록 양식 | `specs/audit/smoke-results.md` | D21 ~ D23의 표가 있음 | PASS (2026-11-23). 실행 절 양식 N.1 ~ N.6, 실행 목록, 결함 목록 |

## V8. 중간 리뷰 2 (스모크 착수 승인)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V8.1 | 보고와 승인 | plan 8.1 | 사용자 승인이 기록됨. 지적 사항은 반영 또는 보류 사유와 동의 | PASS (2026-11-23). 사용자 리뷰 완료, 지적 사항 없음, 착수 승인 |

## V9. Claude Code 스모크 (P4-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V9.1 | 설치와 정적 검사 | `ns install`, `ns check --target <run>` | 종료 코드 `0`, FAIL 0 | PASS (2026-11-23). install 종료 코드 0(새로 만듦 58), check PASS 8 (설치 직후·마무리) |
| V9.2 | 5화 완주 (roadmap DoD) | `smoke-results.md` Claude Code 절 | 5단계 모두 완료, EP001 ~ EP005 존재 | PASS (2026-11-23). 5단계 완료, 4시간 46분. 큰 설계 2턴 원자료 로그는 실행 스크립트 실수로 잃어 세션 기록에서 재구성(smoke-results 1.2) |
| V9.3 | 구조 검사 (roadmap DoD) | `node tools/ns.ts verify-project <run>` | 프로필 `ported`, FAIL 0 | PASS (2026-11-24, 재검사). 처음(11-23) PASS 4, FAIL 18: 원본 design-big 템플릿의 펜스 없는 `project:` 블록을 파서가 못 읽음(CC-1, 도구 결함). 파서 수정 뒤 같은 샌드박스 PASS 22, FAIL 0 |
| V9.4 | 기준선 비교 (roadmap DoD, D22) | 비교 표 | (1)(2)(4) 일치. (3)(5)의 차이는 기록됨 | PASS (2026-11-24). (1) CC-1 수정 뒤 FAIL 0, (2) 일치, (4) 6,736 ~ 8,000자 범위 안. (3) REWRITE 3회(기준선 1), REVISE 0 같음. (5) 있음 |
| V9.5 | 역할 정의 전달 비교 (roadmap DoD) | 관찰 표 | render-equivalence 1 ~ 3번(Q5 (A)이면 4 ~ 6번도)의 역할 파일 읽기 횟수와 판정이 기준선과 나란히 기록됨. 기준선보다 나쁜 근거가 있으면 ADR-0014 재검토 항목으로 결함 목록에 있음 | PASS (2026-11-23). polish 30/30 역할 파일 읽기, 판정 기준선과 같음. rewrite 비교(smoke-results 1.7): 포트 6/6 읽기, 원본 PASS·포트 REWRITE 1 뒤 PASS, 두 쪽 모두 변경 반영. 기준선보다 나쁜 근거 없음 -> ADR-0014 재검토 불필요 |
| V9.6 | p3-exit #4·#5 (roadmap DoD) | 관찰 표 | 작업 지시에 줄을 더한 횟수, 세션 기록을 읽은 횟수가 숫자로 있음 | PASS (2026-11-23). #4: 67/68 호출(재발), #5: 0회(`tool-results` 접근 32회는 자기 출력) |
| V9.7 | 스텁 판정 근거 (D25) | 관찰 표 | 단계마다 첫 동작이 본문 읽기였는지 기록 | PASS (2026-11-23). 6/6 단계(rewrite 포함) 첫 도구가 본문 읽기 -> D25 기준 `stub` 유지 근거 |
| V9.8 | 사용자 확인 U1 | 체크리스트 결과 | 자동완성 12개 확인 결과 기록(또는 N/A와 사유) | PASS (2026-11-24). 사용자 확인: 12개 |
| V9.9 | 산출물 보존 (Q7) | `examples/mini-novel/_smoke/claude-code-L2/` | Q7 범위의 파일만 있고 MANIFEST 해시가 샌드박스와 같음 | PASS (2026-11-23). 사본 42개(설정, 기록 2, 상태 39) 해시 일치, 두 명령 출력 |

## V10. Pi 스모크 (P4-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V10.1 | L0 완주 (roadmap DoD, MUST) | `smoke-results.md` Pi L0 절, `verify-project <run>` | 5화 완주, FAIL 0 | PASS (2026-11-23). 5화 완주, `verify-project` PASS 22, FAIL 0. 단 D22 (4) 글자수는 EP004 4,969자로 범위 밖(PL0-1) |
| V10.2 | L2 완주 (roadmap DoD, Q2) | Pi L2 절, `verify-project <run>` | Q2 범위 완주, FAIL 0. 자식 프로세스 `_tasks/`·`.log`·`.exit` 기록 | PASS (2026-11-24). 5화 완주, PASS 22. `_tasks/` 작업 지시·`.log`·`.exit`(모두 0) 기록. 무효 시도 2회의 사유 기록(smoke-results 3.2) |
| V10.3 | 리서치 폴백과 MCP 질문 흐름 (roadmap DoD) | 두 실행의 기록, `_workspace/00_research/_status.md` | L0: 사전 점검 -> 질문 1회 -> `manual` 기록 -> 투입한 자료로 진행. L2: `duckduckgo-mcp-server` 등록 후 사전 점검이 질문 없이 `mcp`로 정하고 자동 실행(조회 도구가 없으면 3.4 알림 1회). 차단·속도 제한 응답 횟수와 그때의 처리가 기록됨. 등록에 실패했으면 질문에서 1번 선택 -> 중단 안내 -> `_status.md` 미기록을 확인하고 사유를 기록 | PASS (2026-11-24). L0: 질문 1회 -> 2번 -> `manual`, 안내 3회 글자 그대로. L2: 질문 없이 `mcp`(조회 도구 있어 알림 없음). 차단: 시험 7회 중 성공 1, 실행 중에는 `fetch_content`로 우회(역할 기록이 없어 횟수는 셀 수 없음, 보고서 9개가 차단을 기록) |
| V10.4 | 고정 문구 횟수 (roadmap DoD) | 관찰 표 | L0 알림·리서치 고정 문구의 출력 횟수와 그중 글자 그대로인 횟수 | PASS (2026-11-24). L0: L0 알림 기대 5 / 글자 그대로 1, 바꿔 말함 1, 없음 3. 리서치 문구 6/6. L2: 저하 알림 없음(기대대로), `[진행]` 그룹마다 |
| V10.5 | 정적 검사 | `ns check --target <run>` (두 실행) | FAIL 0 | PASS (2026-11-24). L0·L2 모두 PASS 8 |
| V10.6 | L0·L2 비교 (Q12) | 비교 표 | Q12 기준 항목이 모두 채워짐 | PASS (2026-11-24). smoke-results 3.7 |
| V10.7 | 사용자 확인 U2·U3 | 체크리스트 결과 | 기록됨(또는 N/A와 사유) | PASS (2026-11-24, 사용자 확인). U2: 승인 후 12개, 영구 신뢰. U3: 승인 권유 없이 진행(기대와 다름, PL2-2) |
| V10.8 | 사용자 환경 | 실행 기록, `ls ~/.pi/agent/mcp.json` | MCP 등록이 프로젝트 범위였고 전역 `mcp.json`이 생기지 않음. 전역에 남은 상태(trust 등) 기록 | PASS (2026-11-24). `.pi/mcp.json`만, 전역 `mcp.json` 없음. 전역에 남은 것: `~/.pi/agent/trust.json`의 pi-L2 경로, uv 캐시의 `duckduckgo-mcp-server[browser]` 0.7.0 |
| V10.9 | MCP 준비 (Q4, Q4-1, D37) | `pi mcp list` (샌드박스 `pi-L2/`), `.pi/mcp.json` 열람, `docs/smoke/pi.md` MCP 준비 절 | 종료 코드 `0`, 검색 도구 표시, 시험 검색 1회 성공. `.pi/mcp.json`의 명령이 `uvx duckduckgo-mcp-server==<버전>`(버전 고정). 안내 절에 버전·출처·도구 이름·등록·확인·제거 명령이 있음 | 부분 (2026-11-24). `pi mcp list` 종료 코드 0, 도구 3개. 시험 검색은 `[browser]` 의존을 더한 뒤 7회 중 1회 성공. 명령은 `uvx --from 'duckduckgo-mcp-server[browser]==0.7.0' duckduckgo-mcp-server`(버전 고정, 기대한 명령 모양과 다름). `docs/smoke/pi.md` 4장 표를 채움. 사용자 수용(2026-11-24) |

## V11. Tier 2 스모크 (P4-T07)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V11.1 | Oh My Pi L2 기능 실측 (roadmap DoD) | Oh My Pi 절 | 공급자(Claude)와 모델 기록. `parallel` 그룹이 `task`로 병렬 실행됨(구간 겹침), `verify-project --episodes 1` FAIL 0. 실행 불가면 N/A와 사유 | PASS (2026-11-24). anthropic/claude-opus-5-5, create-p1 tasks 2·polish-p1 tasks 4 겹침, PASS 22 |
| V11.2 | Antigravity | Antigravity 절 | CLI Q6 범위 실행, `invoke_subagent` 병렬, `verify-project --episodes 1` FAIL 0 | FAIL (2026-11-24). Q6 범위 실행, `invoke_subagent` 병렬 확인. `verify-project --episodes 1` PASS 21, FAIL 1(V-S8, `.design-hashes` 위치·형식, AG-1). 알려진 제약으로 사용자 수용(2026-11-24) |
| V11.3 | 대화형 항목 (roadmap DoD) | 사용자 확인 결과 | Oh My Pi `/` 자동완성 중복 표시, Antigravity IDE 체크리스트 결과 기록(또는 N/A와 사유) | PASS (2026-11-24, 사용자 확인). O1: 12개, 중복 없음. A1: 12개. A2: 윤문 4역할 실행(별칭과 본문이 같아 선택된 이름은 가릴 수 없음, 방해 없음으로 판단). A3: 4역할 동시 진행 |

## V12. 결함 수정 루프 (P4-T09)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V12.1 | 결함 목록 완결 (roadmap DoD) | `smoke-results.md` 결함 목록 | 스모크·리허설 이상 사항과 p3-exit #3·#4·#5가 모두 있고, 각 항목이 "수정(커밋)" 또는 "알려진 제약(사유, 영향, 대응)" 또는 "결함 아님"으로 닫힘 | PASS (2026-11-24). 16개 항목 모두 닫힘(수정 3, 수정 시도·부분 완화 + 알려진 제약 3, 알려진 제약 4, 원본 방법론 2, 안내 수정 1, 결함 아님 1, 리허설 2) |
| V12.2 | 수정 커밋 | `git log master..` | 수정마다 테스트가 함께 있음. 공통 조각 변경은 사용자 확인 기록이 있음 | PASS (2026-11-24). CC-1 테스트 추가, 렌더링 수정 3건은 스냅샷 갱신이 같은 커밋, CC-2·AG-2는 문서·매핑(검사 `npm run verify`). 공통 조각 변경은 사용자 확인(2026-11-24, "추천대로") |
| V12.3 | Tier 1 재검증 (roadmap DoD) | 재검증 절 | Q11 범위 재실행과 `verify-project` PASS | PASS (2026-11-24). Claude Code PASS 20·WARN 2(원본 규칙의 부분통과)·FAIL 0, Pi L0 PASS 22. 작은 설계 재검증 별도. smoke-results 6장 |
| V12.4 | 포팅 결함 처리 (D35) | `npm run port:dry`, `node tools/ns.ts check` | `core/`가 바뀌었다면 `ns port` 재생성 결과와 같고 R2 PASS | PASS (2026-11-24). 이 Phase 결함 수정은 `core/`·`port/`를 바꾸지 않았다(포팅 결함 0건). `port:dry` 0, check R2 PASS |

## V13. 기본값 결정 (ADR-0015)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V13.1 | ADR | `specs/decisions/0015-*.md` | 상태·맥락·결정·근거·결과·검토한 대안 절. 호스트별 기본 모드와 Pi 기본 수준, 근거 실행 기록 링크 | PASS (2026-11-24). 6개 절, 호스트별 `stub` 근거 표, Pi Q12 비교 표, smoke-results 링크 |
| V13.2 | 구현 일치 | `node tools/ns.ts hosts`, `hosts/*/host.json` | ADR과 같은 기본값 | PASS (2026-11-24). `ns hosts`: Pi 기본 L0, 나머지 기존값. `host.json`은 Pi `levelReason` 설명 문구만 갱신(기본값 무변경) |
| V13.3 | 기존 ADR | ADR-0005·0012 diff | 기본값이 바뀐 경우에만 상태 줄 1줄 변경, 본문 무변경 | PASS (2026-11-24). 기본값이 바뀌지 않아 ADR-0005·0012 변경 없음 |
| V13.4 | 재검증 | 해당 실행 절 | 기본값이 바뀐 호스트의 Q11 범위 재검증 PASS | N/A (2026-11-24). 기본값이 바뀐 호스트가 없음(사용자 승인) |

## V14. Phase 종료 검사 (roadmap P4 Exit Criteria)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V14.1 | `npm run verify` (Exit) | `npm run verify; echo $?` | 종료 코드 `0` (check 포함) | PASS (2026-11-24). 종료 코드 0, 테스트 431, check R1 ~ R9 PASS |
| V14.2 | Tier 1 스모크 PASS (Exit) | `smoke-results.md` | Claude Code, Pi(L0, Q2 범위의 L2) 판정 PASS(V9.3, V10.1, V10.2, 재검증 포함) | PASS (2026-11-24). Claude Code PASS 22(CC-1 수정 뒤), Pi L0·L2 PASS 22, 재검증 Claude Code FAIL 0(WARN 2)·Pi L0 PASS 22. 기록 사항: Pi L0 EP004 글자수 하한 미달은 원본 방법론(PL0-1)으로 실패로 보지 않음(사용자 결정) |
| V14.3 | 리허설 성공 (Exit) | V6.2, V6.4 | PASS | PASS (2026-11-23). V6.2, V6.4 |
| V14.4 | 재현성 (깨끗한 clone) | `git clone <저장소> /tmp/ns-p4-clone`, 서브모듈은 로컬 경로로 초기화, `npm ci --prefer-offline && npm run verify`, 5개 호스트 `build` + `check --target dist/<h>` | 종료 코드 `0`, `git status --short` 출력 없음 | PASS (2026-11-24). `/tmp/ns-p4-clone`, 서브모듈은 `git -c protocol.file.allow=always submodule update --init`(로컬 경로 복제에 필요), `npm ci --prefer-offline --offline`(네트워크 없음), verify 0, 5개 호스트 build 0·check PASS 8, `git status --short` 없음 |
| V14.5 | 서브모듈 불변 | `git diff master -- upstream`, `git submodule status` | 출력 없음, `bb72065` | PASS (2026-11-24). diff 없음, `bb72065` |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain`, `git submodule status` | 출력 없음, 커밋 `bb72065` 그대로 (접두 문자 없음) |
| C2 | 문서 링크 | `specs/`, `protocol/`, `templates/`, `hosts/`, `docs/`, `examples/`의 `.md` 상대 링크 실존 확인 | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서·코드·조각에 유니코드 그림문자가 없는지 확인 (`core/`·기준선·스모크 산출물 사본의 원본 유래 기호는 제외) | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |
| C5 | 정본 일치 | `npm run port:dry`, `node tools/ns.ts check` (그룹 1 이후) | 종료 코드 `0`. `core/`·`port/` 변경은 D35의 결함 수정뿐 |
| C6 | 테스트와 타입 | `npm test`, `npm run typecheck` | 통과 |
| C7 | 산출물 미커밋 | `git status --short`, `git ls-files dist` | `dist/`, 샌드박스, 원자료 로그(`_logs/*.jsonl`)가 추적되지 않음. 저장소 안에 `.pi/`, `.omp/`, `.agent/`, `.agents/`, `.claude/skills/`, `.claude/agents/`, `.novel-studio/`가 생기지 않음 |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [x] M1. V0 ~ V14의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다 (Tier 2 실행 불가, 사용자 체크리스트 미수행 포함)
- [x] M2. 공통 검증 C1 ~ C7을 통과했다 (2026-11-24: 서브모듈 `bb72065` 무변경, 링크·문자 규칙, `histories.md`는 사용자 편집분만 미커밋, verify 0, 샌드박스·원자료 로그·호스트 디렉토리 미추적)
- [x] M3. roadmap.md P4 Exit Criteria를 충족한다 (V14.1 ~ V14.3)
  - `npm run verify`가 통과한다 (V14.1)
  - Tier 1 두 호스트의 스모크 결과가 PASS다 (V14.2)
  - 원본 업데이트 리허설이 성공했다 (V14.3)
- [x] M4. 방법론 보존 (`core/`·`port/` 무변경, 원본 방법론 결함 2건은 P6-T05 후보로 기록): 결함 수정이 원본 프롬프트·판정 게이트·재시도 산문을 바꾸지 않았다(Phase 3 불변식 테스트 통과). 원본 방법론 결함은 고치지 않고 P6-T05 후보로 기록했다
- [x] M5. 결과 동등성 근거 (smoke-results 1.4·1.7·2.4·3.4, ADR-0014 재검토 불필요 판단은 1.7): 기준선과 Tier 1 실행의 비교 표(D22)와 역할 정의 전달 관찰(V9.5)이 기록되어 있고, ADR-0014 재검토가 필요한지 판단이 적혀 있다
- [x] M6. 헌장(mission, tech_stack, roadmap)이나 ADR이 바뀌었다면 사용자 리뷰를 받았다 (plan 0.4, 13.2, 14.3, 14.4)
- [x] M7. requirements.md 5장의 미결 사항(Q1 ~ Q12, Q4-1)이 모두 답변되어 반영되었다
- [x] M8. 중간 리뷰 두 번(V5, V8)이 끝났다
- [x] M9. roadmap.md의 P4-T01 ~ P4-T09가 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다
- [x] M10. 사용자의 최종 승인을 받았다 (2026-11-24 "master 병합하라")

병합 방식: `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-24 | 보류 (사용자 확인 대기) | M2 ~ M5, M7 충족. M1: V5(중간 리뷰 1) 결과 칸이 비어 있고, V10.9(부분)·V11.2(FAIL, 알려진 제약 AG-1)의 수용 여부가 사용자 승인 대상. M6: 헌장(tech_stack, roadmap)과 ADR-0015 변경 리뷰. M8: V5. M9: plan 5.x. M10: 최종 승인 |
| 2026-11-24 | M1 ~ M9 충족 | 사용자: 중간 리뷰 1·2 완료, V10.9(부분)·V11.2(FAIL, AG-1) 수용, 헌장(tech_stack, roadmap)과 ADR-0015 승인. M10(병합 승인) 대기 |
| 2026-11-24 | 병합 | 사용자 승인 후 `master`에 fast-forward 병합(`e17eb6b`). 병합 후 `git submodule status` `bb72065`, `npm run verify` 종료 코드 0(테스트 431, check PASS 9) |
