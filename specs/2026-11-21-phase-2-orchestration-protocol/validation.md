# Phase 2 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).
> 기대 결과는 2026-11-21 확정된 Q1 ~ Q12 결정(모두 추천안) 기준이다.
> 표기: `<G6>`처럼 쓴 것은 "plan 그룹 6을 마친 커밋"이다.

## V1. 능력 수준 규약 (P2-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 정의 | `protocol/capability-levels.md` 열람 | L0/L1/L2 각각의 정의와 `parallel`·`sequential` 그룹 실행 순서가 있음 || PASS 2026-11-21. 2장 표(조건, parallel·sequential 실행 순서, 맥락) |
| V1.2 | 저하 규칙과 알림 | 같은 문서 | 레벨 결정 규칙(설치 기본값, `--level`은 낮추기만), 저하 규칙, L1·L0 알림 문구(D21), 알림 시점(스킬 시작 1회) || PASS 2026-11-21. 3.1(설치 기본값, --level 낮추기만, 실행 중 불변), 3.2 저하 표, 3.3 L1·L0 문구와 시점(스킬 시작 1회) |
| V1.3 | L0 맥락 격리 절차 | 같은 문서 | 역할 시작 선언 -> 역할 파일 읽기 -> 허용 파일만 읽기 -> 출력 쓰기 -> 역할 종료 선언 -> 다음 역할은 블랙보드만 근거 (roadmap DoD, D20). 선언 문구 예시 포함 || PASS 2026-11-21. 4장 6단계, 시작·종료 선언 문구 포함, 4.1 권장 사항 |
| V1.4 | 중립성 | `node --test tools/test/protocol.test.ts` | 금지 토큰 0건 (D17) || PASS 2026-11-21. protocol.test.ts(T03 커밋에서 추가) 금지 토큰·보강 예정 토큰 0건 |

## V2. 호출 블록 규약 (P2-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 스키마 | `protocol/invocation.md` 필드 표 | D2의 필드 전부(이름, 필수 여부, 타입, 의미, 예). `prompt`/`brief` 중 정확히 하나 규칙 || PASS 2026-11-21. 4.1·4.2 필드 표(필수, 타입, 의미, 예), prompt/brief 정확히 하나 |
| V2.2 | 문법과 펜스 | 같은 문서 | 허용 YAML 부분집합과 금지 문법, 백틱 4개 펜스 규칙(D3) || PASS 2026-11-21. 3장 허용·금지 문법, 리터럴 값 규칙, 2장 백틱 4개 펜스 |
| V2.3 | 변수 표기 | 같은 문서 | `{{NAME}}`(설치 시점)과 `{NAME}`(실행 시점)의 구분과 채우는 주체(D1) || PASS 2026-11-21. 5장 표 |
| V2.4 | 원본 패턴 표현 (roadmap DoD) | 같은 문서의 예시 | 병렬 fan-out, 순차, REWRITE 재시도 루프, 배경 실행 4종이 모두 예시로 있고, 형식 A·B1·B2 예시가 각각 하나 이상 있음 (F-01) || PASS 2026-11-21. 10.1 병렬(A), 10.2 순차(A), 10.3 REWRITE 루프(A, attempt 추적 표), 10.4 비동기 병렬(B1, 4백틱), 10.5 B2+needs, 10.6 핸드오프 순차 |
| V2.5 | 레벨별 의미론 | 같은 문서 | 같은 블록을 L2/L1/L0에서 실행하는 단계 목록과 상태 파일 갱신 시점 || PASS 2026-11-21. 7.1 공통 단계, 7.3 L2/L1/L0 순서, 상태 갱신 시점 |
| V2.6 | 출력 책임과 제어 흐름 | 같은 문서 | 역할이 `outputs`를 쓴다(D7), 렌더러가 출력 지시 문단을 덧붙인다, 재호출은 같은 그룹 재실행 + `attempt`(D8) || PASS 2026-11-21. 6장 출력 책임과 출력 지시 문단, 8장 같은 그룹 재실행 + attempt |
| V2.7 | 중립성 | `node --test tools/test/protocol.test.ts` | 금지 토큰 0건 || PASS 2026-11-21. protocol.test.ts 0건 |

## V3. 블랙보드 규약 (P2-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 파일 목록 | `protocol/blackboard.md` | 새 경로가 `_status/`, `_handoff/`, `_tasks/`, `00_design-small_context_*`, `_replies/`(D27)뿐이고 원본 경로는 바뀌지 않음 || PASS 2026-11-21. 2.2 새 경로 5개(_replies/는 D27, 리뷰 1 승인), 2.1 원본 경로 그대로 |
| V3.2 | 상태 파일 | 같은 문서 | 경로, 형식(Q11), 예시, 쓰는 주체(오케스트레이터, D18), 상태 값 `pending`/`done`/`failed`와 `attempt` || PASS 2026-11-21. 3장 경로, 고정 형식과 정규식, 예시, 오케스트레이터만 씀, 상태 값과 attempt |
| V3.3 | 완료 판정 | 같은 문서 | `all_outputs_exist` 정의(파일 존재 + 비어 있지 않음), 상태와 파일이 어긋날 때 파일 우선 || PASS 2026-11-21. 4.1 조건 3개, 파일 우선, 판정 한계 명시 |
| V3.4 | 재시도·재개 | 같은 문서 | 재시도는 원본 에러 핸들링을 따른다(D18). 재개 규칙과 사용자 알림(D19) || PASS 2026-11-21. 4.2 원본 에러 처리 따름, 5장 재개 표와 알림 문구 |
| V3.5 | 대체 표 (roadmap DoD) | 같은 문서의 대체 표와 `claude-dependencies.md` 5장 | 원본의 `SendMessage`, `TaskCreate`, `TaskGet`, `TeamCreate`, `TeamDelete`, 유휴 알림 사용처 **모두**에 대체 방식이 있음. 사용처를 감사 행 ID(D-xxx)로 대조해 누락 0 || PASS 2026-11-21. 10장 표 14행. 감사 5장 팀 기능 48행과 D-ID 대조: 누락 0, 중복 0 (스크립트 대조) |
| V3.6 | 핸드오프 | 같은 문서 | 경로, 쓰는 주체, 내용(원본 전달 항목), 읽는 시점, `## 조정 요청` 절과 처리 시점(Q5, Q6) || PASS 2026-11-21. 7장 경로·형식·쓰는 때·읽는 때, 7.3 조정 요청과 처리 결과 절 |
| V3.7 | 중립성 | `node --test tools/test/protocol.test.ts` | 금지 토큰 0건 || PASS 2026-11-21. node --test tools/test/protocol.test.ts 10/10 |

## V4. 중간 리뷰 1 (규약)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 보고 | plan 4.1 보고 내용 | 사용자에게 전달됨 || PASS 2026-11-21. 규약 요약, 예시, 수준별 단계, D27 제안을 보고 |
| V4.2 | 반영 | 리뷰 지적 사항 목록 | 모두 반영되었거나, 보류 사유와 사용자 동의가 기록됨. 스키마가 바뀌었으면 requirements D 항목과 tech_stack도 고쳐짐 || PASS 2026-11-21. 지적 사항: D27 승인. requirements D27, tech_stack 4.6, plan 3.1, validation V3.1 반영. 스키마 변경 없음 |

## V5. 오버레이 엔진 (P2-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 단위 테스트 | `node --test tools/test/overlay.test.ts` | 통과. plan 5.5의 사례가 모두 있음 || PASS 2026-11-21. overlay.test.ts 20/20 (섹션·블록·diff·형식 오류·적용 순서·겹침·해시 불일치·accept·결정성·실패 시 무변경) |
| V5.2 | 펜스 안 가짜 제목 | 테스트 + 실제 원본으로 `findSection(core/skills/design-big/SKILL.md, "### Phase 5: novel-config.md 초안 자동 생성")` (2026-11-21 정정: 가짜 제목은 `## 데이터 흐름`이 아니라 Phase 5와 완료 안내의 펜스 안에 있다) | 펜스 안 `# novel-config.md`가 구간을 끊지 않음 || PASS 2026-11-21. Phase 5와 완료 안내 구간이 펜스 안 가짜 제목을 포함하고 다음 실제 제목에서 끝남 |
| V5.3 | 해시 불일치 실패 (roadmap DoD) | 테스트: 원본 픽스처 구간을 고친 사본으로 `port` | 종료 코드 `1`, 메시지에 오버레이 ID, 대상, 앵커, 기대·실제 해시, 구간 diff || PASS 2026-11-21. 테스트에서 port 실패, 메시지에 [OV-02], 대상, 앵커, 기대·실제 sha256, -/+ diff, --accept 안내. core/와 lock 무변경 |
| V5.4 | `--accept` | 테스트 | `upstream_sha256` 줄만 바뀌고(파일의 다른 바이트 동일), 이후 `port` 성공. 없는 ID는 종료 코드 `2` || PASS 2026-11-21. 해시 값만 바뀜(나머지 바이트 동일), 이후 port 성공. 없는 ID·--dry-run 동시·값 없음은 종료 코드 2 |
| V5.5 | 블록 앵커 결정 (F-05) | tech_stack 4.3, 커밋 메시지 | 블록 앵커 지원 여부와 이유가 기록됨 || PASS 2026-11-21. 블록 앵커 지원(block_start/block_end). tech_stack 4.3(0.4에서 기록)과 P2-T04 커밋 메시지 |
| V5.6 | 무변경 | `<G5>`에서 `npm run port:dry; echo $?`와 `git diff <G4> -- core` | 종료 코드 `0`, `core/` 변경 없음 (오버레이 0개) || PASS 2026-11-21. port:dry 종료 코드 0, git diff -- core 없음 (오버레이 0개) |
| V5.7 | 런타임 의존 | `package.json` `dependencies` | 없음 (diff 자체 구현) || PASS 2026-11-21. dependencies 없음. diff는 tools/lib/port/diff.ts 자체 구현(LCS) |

## V6. 구조 변환 (P2-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 파서 왕복 | `node --test tools/test/invoke.test.ts` | `parse(serialize(x)) == x`, 지원하지 않는 문법은 줄 번호와 함께 오류 || PASS 2026-11-21. invoke.test.ts 8/8 (왕복, 직렬화 형식, 펜스 길이, 오류 18종 줄 번호) |
| V6.2 | 프롬프트 보존 (roadmap DoD) | `node --test tools/test/transforms/agent-call.test.ts`의 실제 원본 사례 | 18개 역할 모두 "원본에서 꺼낸 값 == 변환 블록을 파싱한 값"(바이트 단위, D4) || PASS 2026-11-21. 실제 원본 18개 역할 모두 규칙 적용 후 값 == 블록 재파싱 값. 형식 A 10, B1 4, B2 4. 병렬 그룹 3개(polish, rewrite, create) |
| V6.3 | 병렬 판정 실패 (roadmap DoD) | 같은 테스트 | 표지 없는 다중 호출, 표지 개수 불일치가 실패로 보고됨 (추측하지 않음) || PASS 2026-11-21. 표지 없는 다중 호출, 표지 개수 불일치, 비동기 항목 하나, **병렬로** 없음이 실패 |
| V6.4 | 호출 지점 표 1:1 | 같은 테스트 | 표에 없는 호출, 표에만 있는 호출이 각각 실패 || PASS 2026-11-21. 표에 없는 호출, 표에만 있는 항목, 그룹 불일치·중복, 켜기 혼합이 각각 실패 |
| V6.5 | 호출 지점 표 근거 | `port/transforms/call-sites.ts` 열람 | 13개 그룹 18개 역할, 항목마다 `outputs` 근거 원본 줄 주석. `domain-researcher` 3곳에 `needs: [web.search]` (2026-11-21 정정: 4곳 -> 3곳) || PASS 2026-11-21. 13개 그룹 18개 역할, 출력 근거 줄 주석, domain-researcher 3곳 needs (4곳은 명세 오기, 정정) |
| V6.6 | 스키마 사후 검사 | `node --test tools/test/postcheck.test.ts` | `ns-invoke` 위반 사례(필드 누락, 없는 역할, 빈 `outputs`, 모르는 `needs`, `prompt`·`brief` 동시)가 각각 실패 || PASS 2026-11-21. postcheck.test.ts: mode 누락, 없는 역할, 빈 outputs, outputs 누락, 모르는 needs, prompt+brief, group 중복, 닫히지 않은 블록 |
| V6.7 | 프로토콜 예시 | `node --test tools/test/protocol.test.ts` | `invocation.md`의 예시 블록이 모두 파싱되고 스키마 검사를 통과 || PASS 2026-11-21. invocation.md 예시 블록 10개 파싱·스키마 통과(prompt, brief, 4백틱 포함) |
| V6.8 | 무변경 | `<G6>`에서 `git diff <G5> -- core` | 변경 없음 (적용은 그룹 7 ~ 10에서 켠다, plan 6.6) || PASS 2026-11-21. 변환 등록, ENABLED_TASKS 비어 있음. git diff -- core, lock 없음. port:dry 0 |

## V7. 파이프라인형 스킬 (P2-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 호출 블록 | ``grep -cE '^`{3,4}ns-invoke' core/skills/{polish,create,rewrite,propose}/SKILL.md`` | `polish` 3, `create` 3, `rewrite` 3, `propose` 2 || PASS 2026-11-21. polish 3, create 3, rewrite 3, propose 2 |
| V7.2 | 유예 항목 | `port/deferred-tokens.json`에서 `task == "P2-T06"` | 0건 || PASS 2026-11-21. P2-T06 항목 0건 (10개 항목, 토큰 31개 삭제) |
| V7.3 | 토큰 아닌 표기 | `grep -nE '\*\*Agent [0-9]+:\|배경 (실행\|에이전트)\|Agent [0-9]+(회\|개)' core/skills` | 출력 없음. 보강 토큰 `agent-heading`, `background-agent`, `agent-n-call`이 `port/forbidden-tokens.ts`에 있음 || PASS 2026-11-21. grep 출력 없음. agent-heading, background-agent, agent-n-call 추가(양성·음성 테스트) |
| V7.4 | 판정 게이트·재시도 (roadmap DoD) | `git diff <G6> -- core/skills` 정독 | `polish` REVISE 최대 1회, `create` REWRITE 절차(누적 횟수, verdict 삭제), `rewrite` REWRITE 최대 2회, 트리밍 재시도(상한 1회, 하한 2회) 문구가 원본과 같음 || PASS 2026-11-21. REVISE 최대 1회, REWRITE 최대 2회, create 누적 횟수·verdict 삭제, 트리밍 1회·보정 2회 문구가 원본과 같음. 판정 키워드 줄 대조 결과 차이는 블록 안 들여쓰기와 P1 writing-rules뿐 |
| V7.5 | 산출물 경로 | 호출 지점 표 `outputs`와 원본 줄 대조 | 모든 경로가 원본과 같음 || PASS 2026-11-21. call-sites.ts 출력 경로가 원본 줄(주석)과 같음. agent-call.test V6.2에서 블록 outputs == 표 |
| V7.6 | diff 범위 | `git diff --stat <G6> -- core`와 전수 정독 | 바뀐 곳이 호출 블록, 호출 문구 표 대상 줄, OV-23 구간뿐 || PASS 2026-11-21. 4개 스킬과 PORTED_FROM.md만 바뀜. 바뀐 곳은 호출 블록, 호출 문구 4줄, OV-23 구간 |
| V7.7 | OV-23 | `core/skills/create/SKILL.md` Step 1 열람 | 배경 실행·`TaskOutput`·자동 완료 알림 표현 없음. "sleep 폴링 금지"와 그 이유 보존. 다음 단계 진행 조건이 "두 출력 파일 존재 + 그룹 완료" || PASS 2026-11-21. 비동기 실행·출력 조회 도구·자동 알림 표현 없음, sleep 폴링 금지와 이유 보존, 진행 조건은 두 출력 파일 + 그룹 완료 |
| V7.8 | 재현성 | `npm run port:dry; echo $?` | 종료 코드 `0` || PASS 2026-11-21. port:dry 종료 코드 0 |

## V8. `design-big`과 에이전트 정의 (P2-T07)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V8.1 | 유예 항목 | `task == "P2-T07"` | 0건 || PASS 2026-11-21. P2-T07 항목 0건 (14개 항목, 토큰 41개 삭제) |
| V8.2 | 팀 표현 0건 | `grep -nE 'TeamCreate\|TeamDelete\|SendMessage\|TaskCreate\|TaskGet\|에이전트 팀\|유휴' core/skills/design-big core/agents/{concept-builder,character-architect,plot-hook-engineer,domain-researcher}.md` | 출력 없음 || PASS 2026-11-21. grep 출력 없음 |
| V8.3 | 핸드오프 순서 (roadmap DoD) | `core/skills/design-big/SKILL.md` Phase 2 ~ 3 | 순차 `ns-invoke` 그룹 3개가 concept-builder -> character-architect -> plot-hook-engineer 순서. 핸드오프 파일 경로가 `blackboard.md` 규약과 같음. 전달 항목이 원본 SendMessage 항목과 같음 || PASS 2026-11-21. design-big-concept -> design-big-character -> design-big-plot. 핸드오프 경로 _workspace/_handoff/<from>__<to>.md. 전달 항목은 원본 메시지 항목 그대로(검토표) |
| V8.4 | 프롬프트 보존 | `specs/audit/overlay-review-design.md` | OV-03 팀원 프롬프트 3개의 바뀐 줄이 통신·도구 지시뿐이고, 나머지 줄은 바이트 단위로 같음 || PASS 2026-11-21. specs/audit/overlay-review-design.md: 프롬프트 3개 48줄 중 바뀐 20줄이 경로 변수 9, 도구 표기 6, 통신 지시 5. 나머지 28줄 바이트 동일 |
| V8.5 | 정리 절차 대체 (roadmap DoD) | Phase 4 열람 | 종료 요청과 `TeamDelete`가 상태 파일 마감으로 대체됨. 일관성 체크리스트 10항목, 복사 표, 경로 일관성 원칙이 원본과 같음 || PASS 2026-11-21. 1·5·6번만 상태 확인·상태 파일 마감으로, 2번은 도구 표기만. 체크리스트 10항목·복사 표·경로 일관성 원칙·7·8번 동일(조정 요청 처리 한 줄 추가, Q6) |
| V8.6 | 최종 산출물 (roadmap DoD, 정적) | Phase 4 ~ 5와 원본 대조 | 산출물 3종 경로(`{DESIGN_DIR}/{작품가제}_부트스트랩.md` 등)와 `novel-config.md` 초안 템플릿이 원본과 같음. 실행 결과 비교는 P4 (Q12) || PASS 2026-11-21. Phase 5, 완료 안내, 에러 핸들링 표는 원본 대비 P1 규칙 치환만 다름. 산출물 경로 _workspace/01~03_*와 복사 표 동일 |
| V8.7 | 에이전트 정의 (F-02) | OV-16 ~ OV-19 적용 결과 | 전달 항목(누구에게 무엇을)이 원본과 같고 수단만 핸드오프 파일. `{{NS_ROOT}}/protocol/blackboard.md` 참조 있음, 링크 검사 통과 || PASS 2026-11-21. OV-16~19 전달 항목 동일, 수단만 핸드오프 파일. blackboard.md 참조, ns-root-links 통과 |
| V8.8 | 오버레이 기록 | `core/PORTED_FROM.md` 오버레이 표 | OV-01 ~ OV-07, OV-16 ~ OV-19가 대상, 앵커, 해시, 작업, 사유와 함께 있음 || PASS 2026-11-21. PORTED_FROM.md 오버레이 표에 OV-01~07, OV-16~19 (구간 줄 범위, 작업, 해시, 사유) |

## V9. `design-small` (P2-T08)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V9.1 | 유예 항목 | `task == "P2-T08"` | 0건 || PASS 2026-11-21. P2-T08 항목 0건 (11개 항목, 토큰 50개 삭제) |
| V9.2 | 팀·권한 표현 0건 | `grep -nE 'TeamCreate\|TeamDelete\|SendMessage\|TaskCreate\|에이전트 팀\|\.claude/\|Read\(//' core/skills/design-small` | 출력 없음 || PASS 2026-11-21. grep 출력 없음 |
| V9.3 | 안전 점검 대체 (roadmap DoD) | Phase 2 열람 | `TeamDelete` 안전 점검이 상태 파일 점검(D19)으로 바뀜 || PASS 2026-11-21. OV-11: 팀 해산 안전 점검 -> 그룹 상태 파일 점검과 재개 규칙(blackboard 5장) |
| V9.4 | 리더 중계 핸드오프 (roadmap DoD) | Phase 3 열람, 검토표 | 핵심 요약 3항목(감정 곡선, 신규 캐릭터, 적대자 타임라인)이 핸드오프 파일로 전달됨. 60초 폴링이 완료 판정으로 바뀜. OV-12 프롬프트 2개의 바뀐 줄이 통신·사전 로드 표현뿐 || PASS 2026-11-21. 핵심 요약 3항목을 orchestrator__plot-hook-engineer.md로. 60초 폴링 -> 호출 후 출력 파일 확인. 검토표: OV-12 프롬프트 2개 66줄 중 바뀐 36줄이 경로 변수 6, 도구 표기 4, 사전 로드 표현 22, 통신 지시 4 |
| V9.5 | 컨텍스트 파일 (Q7) | Phase 2 시작 열람 | 사전 로드 항목과 "(리서치 미완료)" 규칙이 원본과 같고, 전달 수단만 `_workspace/00_design-small_context_{N}~{M}화.md` || PASS 2026-11-21. Step 2-0a·2-0b 항목과 (R7/R8 리서치 미완료) 규칙 그대로, Step 2-0c에서 컨텍스트 파일에 씀 |
| V9.6 | 갱신 절차 보존 | Phase 4 열람 | `novel-config.md` 자동 업데이트 a ~ c, 체크리스트 7항목, 복사 표, 다음 구간 안내가 원본과 같음 || PASS 2026-11-21. novel-config.md 자동 업데이트 a ~ c, 체크리스트 7항목, 복사 표, 다음 구간 안내 동일(읽기 표기 2곳만 도구 표기, 조정 요청 처리 한 줄 추가) |
| V9.7 | 보강 토큰 2차 | `port/forbidden-tokens.ts` | `subagent-heading` 있음, `core/` 출현 0건 || PASS 2026-11-21. subagent-heading 추가(양성·음성 테스트), core/ 0건 |

## V10. 웹 리서치 폴백 (P2-T09)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V10.1 | 절차 순서 (roadmap DoD) | `protocol/research-fallback.md` | (1) 호스트 웹 검색 (2) 설정된 MCP (3) MCP 설치 질문 (4) 수동 리서치 또는 생략 경고, 순서대로 || PASS 2026-11-21. 3.1: (1) 호스트 웹 검색 (2) 설정된 MCP (3) 설치 여부 질문 (4) 수동 또는 생략, 순서대로 |
| V10.2 | 검색만 가능한 호스트 (H-06) | 같은 문서 | `search-only` 모드: 스니펫만으로 진행하는 단계가 있음 || PASS 2026-11-21. search-only 모드, 3.4 스니펫 진행(원본 조회 실패 규칙을 모든 출처에 적용) |
| V10.3 | 사전 점검 (Q8) | 같은 문서 | 오케스트레이터가 `needs` 그룹 전에 1회 수행, 결과를 `_workspace/00_research/_status.md`에 기록, 이후 스킬 재사용, 초기화 방법. 역할은 사용자에게 묻지 않음 || PASS 2026-11-21. 3.1 오케스트레이터 1회 점검, 4장 _status.md 형식·재사용·초기화(파일 삭제), 5장 역할은 묻지 않음 |
| V10.4 | 자동 실행 유지 | 같은 문서 | (1)(2)가 가능하면 질문 없이 진행 || PASS 2026-11-21. 3.1 4번, 3.3: (1)(2)면 질문 없이 자동 실행 |
| V10.5 | MCP 안내 (Q9, Q10) | 같은 문서와 `hosts/*/mcp-install.md` | 프로토콜에는 `{{MCP_INSTALL_GUIDE}}` 자리표시자만, 호스트별 파일 4개에 CLI 명령 형식. 특정 서버 이름 없음. 미확인 항목 표시 || PASS 2026-11-21. 자리표시자 {{MCP_INSTALL_GUIDE}}만(테스트). hosts/{claude-code,pi,oh-my-pi,antigravity}/mcp-install.md, CLI --help로 확인한 명령 형식, 서버 이름 없음, Oh My Pi의 mcp 명령·설정 파일 이름과 Antigravity IDE 공유는 미확인 표시 |
| V10.6 | 유예 목록 비움 | `node -e "console.log(require('./port/deferred-tokens.json').length)"` | `0` || PASS 2026-11-21. 0 (P2-T09 항목 3개, 토큰 9개 삭제) |
| V10.7 | 리서치 지시 치환 | `grep -nE 'WebSearch\|WebFetch' core` | 출력 없음. `domain-researcher` description 1024자 이하 (frontmatter 검사 통과) || PASS 2026-11-21. grep 출력 없음. domain-researcher description 166자, frontmatter 검사 통과. tool-names 53 -> 56 (D25, 의도된 변경) |
| V10.8 | 원본 보존 | OV-20 ~ OV-22 적용 결과 | 리서치 프로세스의 범위 확정·교차 검증·구조화·저장 단계, 품질 기준, 카테고리 정의가 원본과 같음 || PASS 2026-11-21. OV-20은 2·3단계만, OV-21은 조회 실패 줄만, OV-22는 1단계만 바뀜. 품질 기준·카테고리 정의는 오버레이 밖이라 그대로 |
| V10.9 | 중립성 | `node --test tools/test/protocol.test.ts` | `research-fallback.md` 포함 4종 금지 토큰 0건 || PASS 2026-11-21. protocol.test.ts 4종 금지 토큰 0건 |

## V11. 중간 리뷰 2 (`core/` diff)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V11.1 | 보고 | plan 11.1 보고 내용 | 사용자에게 전달됨 || PASS 2026-11-21. 작업별 core/ 변경, 오버레이 23개, 검토표, 게이트 대조, 금지 토큰 0건, 정정·결정 사항 6건 보고 |
| V11.2 | 반영 | 리뷰 지적 사항 목록 | 모두 반영되었거나, 보류 사유와 사용자 동의가 기록됨. 고친 항목의 검증(V7 ~ V10)을 다시 수행 || PASS 2026-11-21. 결정: 오버레이 밖 '리더' 표현(에러 표 2줄)은 추천안대로 그대로 둔다(OV-24 만들지 않음). 고친 항목 없음, V7 ~ V10 재수행 불필요 |

## V12. Phase 종료 검사 (roadmap P2 Exit Criteria)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V12.1 | `port` 성공, 금지 토큰 0건 | `npm run port; echo $?`와 사후 검사 보고 | 종료 코드 `0`, 금지 토큰 위반 0건, 유예 0건 || PASS 2026-11-21. npm run port 종료 코드 0, 금지 토큰 위반 0, 유예 0 |
| V12.2 | 유예 목록 삭제 | `test ! -e port/deferred-tokens.json && echo deleted` | `deleted`. lock `deferred` 요약과 `PORTED_FROM.md` 유예 절이 "유예 없음" || PASS 2026-11-21. deleted. lock deferred {byTask:{}, total:0}, PORTED_FROM.md 유예 절 '유예 없음' |
| V12.3 | 오버레이 기록 | `core/PORTED_FROM.md` | OV-01 ~ OV-23 23개가 모두 사유와 함께 있음. lock `overlays` 23개, 해시가 원본 구간 재계산 값과 같음 || PASS 2026-11-21. PORTED_FROM.md 표 23행(사유 포함), lock overlays 23개. port가 매 실행 원본 구간 해시를 재계산해 대조(불일치면 실패) |
| V12.4 | 전체 검증 | `npm run verify; echo $?` | 종료 코드 `0` || PASS 2026-11-21. npm run verify 종료 코드 0 (테스트 135개) |
| V12.5 | 재현성 (깨끗한 clone) | `git clone --recurse-submodules <저장소> /tmp/ns-p2-clone` 후 `npm ci && npm run verify` (서브모듈 URL은 로컬 원본으로 바꿔도 됨) | 종료 코드 `0`, `git status --short` 출력 없음 || PASS 2026-11-21. /tmp/ns-p2-clone (a6ade37, 서브모듈 URL만 로컬 원본으로 바꿈): npm ci 0, npm run verify 0 (테스트 135개), git status --short 출력 없음 |
| V12.6 | 원본 대비 전체 diff 요약 | `diff -r upstream/awesome-novel-studio/skills core/skills` 등으로 파일별 바뀐 줄 수 집계 | 바뀐 줄이 모두 규칙(P1)·구조 변환·오버레이 중 하나로 설명됨. 집계를 커밋 메시지 또는 `PORTED_FROM.md`로 남김 || PASS 2026-11-21. diff -r 집계: 32개 파일, 바뀐 줄 1691(diff 기준). 계층별(자체 LCS, 단계 간 겹침 포함): 규칙 336, 구조 변환 924, 오버레이 475. core/는 port 출력과 같으므로(port:dry) 모든 변경이 세 계층 중 하나에서 나온다. P2 Exit 커밋 메시지에 기록 |
| V12.7 | 감사 대조 | `specs/audit/forbidden-token-reconciliation.md` P2 절 | 토큰 아닌 표기 11행의 처리 결과와 보강 토큰 목록이 있음 || PASS 2026-11-21. forbidden-token-reconciliation.md 7장 (11행 처리, 보강 토큰 4개, 작업별 삭제 수) |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain`, `git submodule status` | 출력 없음, 커밋 `bb72065` 그대로 (접두 문자 없음) |
| C2 | 문서 링크 | `specs/`, `protocol/`, `templates/`, `hosts/`의 `.md` 상대 링크 실존 확인 | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서·코드·오버레이에 유니코드 그림문자가 없는지 확인 (`core/`의 원본 유래 기호는 제외) | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |
| C5 | `core/` 직접 편집 금지 | 커밋 직전 `npm run port:dry` | 종료 코드 `0` (커밋되는 `core/`가 `port` 결과와 같음) |
| C6 | 테스트와 타입 | `npm test`, `npm run typecheck` | 통과 |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [x] M1. V1 ~ V12의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다
- [x] M2. 공통 검증 C1 ~ C6을 통과했다
- [x] M3. roadmap.md P2 Exit Criteria를 충족한다
  - `ns port`가 성공한다(남은 금지 토큰 0건) (V12.1)
  - 유예 목록 `port/deferred-tokens.json`이 비어 있고 파일을 삭제했다 (V10.6, V12.2)
  - 오버레이 목록과 각 오버레이의 사유가 `core/PORTED_FROM.md`에 기록되어 있다 (V12.3)
- [x] M4. 방법론 보존: 판정 게이트·재시도 조건(V7.4), 산출물 경로(V7.5, V8.6, V9.6), 프롬프트 본문(V6.2, V8.4, V9.4)이 원본과 같다
- [x] M5. roadmap.md의 P2-T01 ~ P2-T09가 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다
- [x] M6. 헌장(mission, tech_stack, roadmap)이나 ADR이 바뀌었다면 사용자 리뷰를 받았다 (plan 0.4, 12.5, 12.6)
- [x] M7. requirements.md 5장의 미결 사항(Q1 ~ Q12)이 모두 답변되어 반영되었다 (2026-11-21: 모두 추천안)
- [x] M8. 중간 리뷰 두 번(V4, V11)이 끝났다
- [x] M9. 사용자의 최종 승인을 받았다

병합 방식: `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-21 | 병합 가능 (M6, M9 대기) | V1 ~ V12 모두 PASS, N/A 없음. C1 ~ C6 통과(C2: 삭제된 유예 목록 링크 1건 고침. C3: 새 파일의 기호는 원본에서 그대로 옮긴 줄과 테스트 문자열뿐). 깨끗한 clone에서 verify 0. 헌장 변경(tech_stack 3·4.2·4.3·4.5·4.6·4.7, roadmap P2 체크와 P3-T01 DoD)은 최종 승인 때 함께 리뷰 받는다 |
| 2026-11-21 | 승인, 병합 | 사용자 최종 승인(헌장 변경 리뷰 포함). `master`에 fast-forward 병합 |
