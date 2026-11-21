# Phase 2 Plan — 오케스트레이션 프로토콜 (Orchestration Protocol)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P2](../roadmap.md#p2-오케스트레이션-프로토콜-orchestration-protocol)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(P2-T05): add agent-call transform`).
> `Dn`은 requirements.md 4.2의 결정, `Qn`은 5장의 사용자 결정 사항이다. Q1 ~ Q12는 2026-11-21 모두 추천안으로 확정되었고 이 계획에 반영되어 있다.

## 실행 순서와 의존 관계

```
0 사전 작업
1 능력 수준 (T01) -> 2 호출 블록 (T02) -> 3 블랙보드 (T03) -> 4 중간 리뷰 1 (규약)
                                                                    |
                         +------------------------------------------+
                         v                                          v
                 5 오버레이 엔진 (T04)                       6 구조 변환 (T05)
                         |                                          |
                         +-------------------+----------------------+
                                             v
                              7 파이프라인형 스킬 (T06)
                                             |
                                             v
                   8 design-big (T07) -> 9 design-small (T08) -> 10 리서치 폴백 (T09)
                                                                    |
                                       11 중간 리뷰 2 (core diff) <-+
                                                 |
                                                 v
                                            12 마무리 (Exit)
```

- 규약 문서(T01 ~ T03)를 먼저 확정한다. 엔진과 오버레이가 규약의 스키마·파일 형식을 그대로 쓰기 때문이다 (Q12 리뷰 1).
- T04와 T05는 서로 독립이다. 둘 다 끝나야 T06을 시작한다. 순서는 T04 -> T05로 진행한다.
- T09는 의존상 T04 뒤 어디든 될 수 있지만 로드맵 순서대로 마지막에 둔다. `ns-invoke`의 `needs: [web.search]`는 T05/T06에서 호출 지점 표에 적고, 그 의미를 정의하는 `research-fallback.md`는 T09에서 쓴다. 그동안 `invocation.md`의 해당 절은 "P2-T09에서 작성"으로 표시하고, T09에서 링크를 건다.
- 유예 목록: 각 작업은 자기 담당 항목을 지운다. 구조 변환·오버레이가 다른 작업 담당 토큰의 개수를 바꾸면 그 항목을 실제 값으로 고치고 커밋 메시지 본문에 적는다 (roadmap P2-T05).

---

## 0. 사전 작업

- [x] 0.1 `master`(`a8c4ba8`)에서 `feature/phase-2-orchestration-protocol` 브랜치를 만든다
- [x] 0.2 `specs/2026-11-21-phase-2-orchestration-protocol/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 사용자 리뷰를 받고 미결 사항 Q1 ~ Q12의 답을 requirements.md 5장에 반영한다 (2026-11-21: 모두 추천안)
- [x] 0.4 헌장 문구를 고친다. 헌장 변경이므로 머지 판정 M6 대상이다 (2026-11-21 반영, 리뷰 대상)
  - tech_stack 4.2: 형식 A·B 모두 변환, 호출 지점 표, 호출 문구 표 (Q1, Q2, Q4)
  - tech_stack 4.3: 블록 앵커 오버레이(`block_start`, `block_end`), 오버레이 `id`·`task` 필드, 해시는 원본 구간 기준(D10, D12, Q4)
  - tech_stack 4.5: `ns-invoke` 확정 스키마(`outputs` 목록, `brief`, `needs`, `note`), 변수 표기 두 종류, 제어 흐름은 산문(D1 ~ D3, D8, Q3)
  - tech_stack 4.6: 상태 파일 형식(Q11), 컨텍스트 파일(Q7), 핸드오프 사용 규칙(Q5, Q6)
  - tech_stack 3장 레이아웃: `port/transforms/`의 `agent-call.ts`, `call-sites.ts`(Q2), `port/overlays/<대상>/<OV-id>.md`, `hosts/<host>/mcp-install.md`(Q10)
- [x] 0.5 사용자의 착수 지시를 받는다 (2026-11-21)

## 1. 능력 수준 규약 (P2-T01)

- [x] 1.1 `protocol/capability-levels.md` 작성
  - L2 / L1 / L0 정의: 무엇을 할 수 있는 호스트인가, `ns-invoke` 그룹을 어떤 순서로 실행하는가
  - 레벨 결정: 설치 시 `host.json` 기본값과 `--level`(낮추기만 허용, tech_stack 5장). 실행 중에는 레벨을 바꾸지 않는다
  - 저하 규칙: `parallel` 그룹은 L1에서 선언 순서대로 순차, L0에서 역할 연기. `sequential` 그룹은 레벨과 무관하게 같은 순서
  - 저하 알림 문구(D21): 스킬 시작 시 1회. L1용, L0용 두 문구
  - L0 역할 전환 절차(D20): 시작 선언 문구, 역할 파일 읽기, 허용 파일만 읽기, 출력 쓰기, 종료 선언 문구, 다음 역할은 블랙보드만 근거
  - L0 권장 사항: 회차 단위 진행, 긴 파이프라인의 세션 분할 권장(ADR-0003 결과)
  - 호스트 이름·도구 이름을 쓰지 않는다(D17). 호스트별 레벨 표는 `capabilities.md`·`hosts/`(P3)를 가리킨다
- [x] 1.2 검증 V1을 수행하고 커밋한다 (`docs(P2-T01): ...`)

## 2. 호출 블록 규약 (P2-T02)

- [x] 2.1 `protocol/invocation.md` 작성
  - 블록 형식: 펜스 정보 문자열 `ns-invoke`, 본문이 ```` ``` ````를 포함하면 백틱 4개 펜스(D3)
  - 문법: 허용하는 YAML 부분집합(D3)과 금지 사항(앵커·별칭, 여러 문서, 중첩 맵 등)
  - 필드 표(D2): 이름, 필수 여부, 타입, 의미, 예. `prompt`와 `brief`의 차이(F-01 형식 A/B1/B2)
  - 변수 표기(D1): `{{NAME}}` 설치 시점, `{NAME}` 실행 시점. 실행 시점 변수 채우기 규칙(오케스트레이터가 스킬 앞 단계에서 정한 값으로 채운다)
  - 출력 책임(D7): 역할이 `outputs`를 쓴다. 렌더러가 붙이는 출력 지시 문단. 원본의 `{<역할> 출력 요약}` 자리는 출력 파일을 읽어 채운다
  - 레벨별 의미론: 같은 블록 하나를 L2/L1/L0에서 실행하는 순서를 단계 목록으로 적는다. 상태 파일 갱신 시점(D18)을 포함한다
  - 제어 흐름(D8, Q3): 블록은 호출 1회만 기술한다. 산문의 재호출 지시는 같은 그룹 재실행 + `attempt` 증가
  - 원본 호출 패턴 대응 예시 4종(roadmap DoD): 병렬 fan-out(`polish` Phase 1), 순차(`polish` Phase 2), REWRITE 재시도 루프(`rewrite` Phase 2 ~ 3), 배경 실행(`create` Phase 1 -> `parallel`). 형식 A, B1, B2 예시를 하나씩 포함한다
  - `needs`(D2, Q8): 선언된 능력이 필요한 그룹은 실행 전에 사전 점검을 한다. 상세는 "P2-T09에서 작성"으로 두고 T09에서 `research-fallback.md` 링크를 건다
- [x] 2.2 검증 V2를 수행하고 커밋한다

## 3. 블랙보드 규약 (P2-T03)

- [x] 3.1 `protocol/blackboard.md` 작성
  - `_workspace/` 디렉토리 목록: 원본 경로(`00_research/`, `0N_<role>_*.md` 등)는 그대로이고 새로 추가하는 것은 `_status/`, `_handoff/`, `_tasks/`(ADR-0012, Pi L1/L2), `_replies/`(D27, 리뷰 1 승인), `00_design-small_context_{N}~{M}화.md`(Q7)뿐이다
  - 상태 파일(Q11): 경로 `_workspace/_status/<group>.md`(실행 시점 변수를 채운 그룹 ID), 형식, 예시. 쓰는 주체는 오케스트레이터(D18)
  - 완료 판정: `done_when: all_outputs_exist` = 모든 역할의 `outputs` 파일이 있고 비어 있지 않음. 상태가 `done`이어도 파일이 없으면 미완료
  - 재시도와 실패(D18): 프로토콜은 재시도 정책을 추가하지 않는다. 원본 스킬의 에러 핸들링 표를 따른다. 실패한 역할은 `failed`, 재시도 시 `attempt` 증가
  - 재개(D19): 같은 그룹 상태 파일이 있을 때의 처리, 사용자 알림 한 줄
  - 핸드오프 파일(Q5, Q6, D23): 경로 `_workspace/_handoff/<from>__<to>.md`, 쓰는 주체(보내는 역할 또는 오케스트레이터), 내용(원본이 지정한 전달 항목), 읽는 시점(받는 역할이 자기 작업 전에). 조정 요청은 같은 형식에 `## 조정 요청` 절로 쓰고 오케스트레이터가 통합 검증 단계에서 처리
  - 대체 표(roadmap DoD): 원본의 `SendMessage`, `TaskCreate`, `TaskGet`, `TeamCreate`, `TeamDelete`, 유휴 알림 사용처마다 대체 방식(파일, 상태 확인, 그룹 실행, 상태 마감). 사용처 목록은 감사 문서의 행 ID로 근거를 단다
- [x] 3.2 프로토콜 문서 정적 테스트 `tools/test/protocol.test.ts` (D17)
  - `capability-levels.md`, `invocation.md`, `blackboard.md`(이후 `research-fallback.md`)에 금지 토큰 0건
  - `invocation.md`의 예시 `ns-invoke` 블록은 이 시점에는 파싱하지 않는다. 파서가 생기는 그룹 6에서 같은 테스트에 파싱 검사를 더한다
- [x] 3.3 검증 V3을 수행하고 커밋한다

## 4. 중간 리뷰 1: 규약 (Q12)

- [x] 4.1 사용자에게 보고: 규약 3종 요약, `ns-invoke` 예시(형식 A/B1/B2, 병렬·순차), 같은 그룹의 L2/L1/L0 실행 단계 비교, 상태 파일과 핸드오프 파일 예시, `design-big` 재구성 개요(D22)
- [x] 4.2 리뷰 결과를 반영한다. 스키마나 파일 형식이 바뀌면 requirements.md D 항목과 tech_stack 0.4 변경분도 함께 고친다

## 5. 오버레이 엔진 (P2-T04)

- [x] 5.1 `tools/lib/port/sections.ts`: 마크다운 섹션 추출 (D9)
  - 코드 펜스(백틱 3개 이상, 물결표 포함) 안의 줄은 제목으로 보지 않는다. 펜스 길이 일치 규칙을 지킨다
  - `findSection(content, anchor)`: 정확히 한 번 나오는 제목 줄을 찾고 구간의 시작·끝 오프셋을 돌려준다. 0회·2회 이상이면 오류
  - `findBlock(section, start, end)`: 구간 안에서 `block_start` 줄과 그 뒤 첫 `block_end` 줄을 찾는다(양끝 포함). 각각 정확히 한 번이어야 한다
- [x] 5.2 `tools/lib/port/overlay.ts`
  - 오버레이 로더: `port/overlays/**/*.md`를 경로 사전순으로 읽고 frontmatter(D12)를 Phase 1의 파서로 읽는다. `id` 중복, 같은 구간을 겹쳐 덮는 오버레이, `task` 형식 오류는 실패
  - 해시 검증(D10): 서브모듈 원본 파일에서 구간을 추출해 sha256 비교. 불일치면 실패 보고(D14)
  - 적용: 변환된 내용에서 같은 앵커로 구간을 찾아 오버레이 본문으로 바꾼다. 한 파일에 여러 오버레이가 있으면 뒤쪽 구간부터 적용한다
  - 본문 규칙: 제목 오버레이의 본문은 앵커 제목 줄로 시작해야 한다(제목을 바꾸려면 원본 제목과 다른 제목을 쓰되 그 사실을 `reason`에 적는다). 본문 끝 줄바꿈 정규화 규칙을 정해 바이트 결과가 결정적이게 한다
  - 적용 결과 요약(D15): 오버레이별 대상, 앵커, 해시, 작업, 사유
- [x] 5.3 파이프라인 연결: `[4] 오버레이` 단계에서 실행. 단계 보고에 적용 수, 실패를 남긴다. lock의 `overlays`와 `PORTED_FROM.md` 오버레이 표를 채운다
- [x] 5.4 `ns port --accept <OV-id>` (D13)
  - 대상 오버레이가 없으면 사용법 오류(종료 코드 2)
  - lock 커밋의 구간과 현재 구간의 diff를 줄 단위로 출력한 뒤 `upstream_sha256` 줄만 바꾼다. 다른 바이트는 그대로
  - `--accept`와 `--dry-run`을 함께 주면 사용법 오류
  - diff는 외부 도구 없이 자체 구현한다(최소 줄 단위 LCS). 런타임 의존 0
- [x] 5.5 테스트 (`tools/test/overlay.test.ts`. 픽스처는 `upstream-mini`를 고치지 않고 테스트 안에 원본 파일을 두어 임시 git 저장소로 만든다. `port-engine.test.ts`의 파일 목록 기대값을 건드리지 않기 위해서다)
  - 섹션 추출: 같은 수준·상위 수준 종료, 파일 끝 종료, 펜스 안 가짜 제목 무시, 앵커 0회·2회 실패
  - 블록 추출: 정상, 시작·끝 줄 없음, 중복
  - 해시 불일치: 원본 픽스처 구간을 바꾼 사본으로 `port`가 실패하고 메시지에 오버레이 ID와 diff가 있음
  - `--accept`: 해시 줄만 바뀌고 이후 `port`가 성공
  - 적용 순서와 결정성: 같은 입력 두 번 실행 결과가 같음
  - 실패 시 무변경: 오버레이 실패 시 `core/`와 lock이 바뀌지 않음(Phase 1 D4)
- [x] 5.6 F-05 결정 기록(roadmap DoD): 블록 앵커 지원 여부와 이유를 tech_stack 4.3(0.4에서 고침)과 이 계획의 커밋 메시지에 적는다
- [x] 5.7 검증 V5를 수행하고 커밋한다. 이 시점에는 실제 오버레이가 0개이므로 `core/`는 바뀌지 않아야 한다

## 6. 구조 변환 `agent-call -> ns-invoke` (P2-T05)

- [x] 6.1 `tools/lib/invoke.ts`: `ns-invoke` 파서와 직렬화기 (D2, D3)
  - 파서: 블록 본문 -> 구조체. 지원하지 않는 문법은 줄 번호와 함께 오류
  - 직렬화기: 구조체 -> 블록 본문. 키 순서 고정(`group`, `mode`, `needs`, `roles`, `done_when`; 역할 안 `role`, `note`, `reads`, `outputs`, `prompt`/`brief`), 리터럴 블록 들여쓰기 고정. `parse(serialize(x)) == x` 왕복 테스트
  - 펜스 길이 선택(D3)
- [x] 6.2 `port/transforms/call-sites.ts`: 호출 지점 표 (Q2)
  - 키: (파일, 역할, 그 파일 안에서 같은 역할의 순번). 값: `group`, `outputs`, `reads`(선택), `needs`(선택)
  - 13개 그룹, 18개 역할을 requirements 3.3 표에서 옮긴다. 출력 경로는 원본 문서(보고서 저장 표, "출력:" 줄, 출력 경로 목록)에서 그대로 가져오고, 항목마다 근거 원본 줄 번호를 주석으로 단다
  - `domain-researcher` 호출 3곳(`propose`, `design-big`, `design-small`)에는 `needs: [web.search]`를 단다 (Q8). 2026-11-21 정정: 3.3 표 기준 3곳이다
- [x] 6.3 `port/transforms/agent-call.ts`
  - 형식 A 인식: 펜스 안 `Agent("<role>"):` + `  prompt: "..."`, 병렬 표지(D5)
  - 형식 B1·B2 인식(Q1): `**Agent N: <role>**`(뒤 부가 문구는 `note`), `**서브에이전트: <role>**`, 항목 목록의 끝, B2의 `- 프롬프트:` 다음 펜스
  - 교체 범위(D6), 메커니즘 줄 삭제, 설명 목록 보존
  - 호출 문구 표(Q4): 원문, 대체문, 기대 횟수. 대상은 `polish` 19·219행, `rewrite` 20·242행 같은 한 줄 지시와 그림 안 표기. 기대 횟수 불일치는 실패
  - 실패 조건: 호출 지점 표와 원본 호출이 1:1이 아님, 병렬 판정 불가(D5), 펜스 안 인식 불가 줄(D4), 역할 파일 없음
  - 변환 인터페이스: 규칙과 같은 `{ id, description, apply, finish }` 형태로 두고 파이프라인 `[3] 구조 변환` 단계에서 실행한다. 적용 횟수는 lock `transforms`에 기록(D15)
- [x] 6.4 `ns-invoke` 스키마 사후 검사 (D16-1): `core/`의 모든 `ns-invoke` 블록을 파싱하고 필수 필드, `role` 실존(`agents/<role>.md`), `outputs` 비어 있지 않음, `needs`가 `capabilities.md` 능력 ID인지 검사. `tools/test/protocol.test.ts`에 `invocation.md` 예시 블록 파싱을 더한다
- [x] 6.5 테스트 (`tools/test/transforms/agent-call.test.ts`)
  - 형식 A 병렬·단일, 형식 B1 병렬(배경 실행)·단일, 형식 B2
  - 프롬프트 보존(D4): **실제 원본의 모든 호출 지점**에 대해 원본에서 꺼낸 문자열과 변환 결과 블록을 파싱한 문자열이 바이트 단위로 같음
  - 실패: 표에 없는 호출, 표에만 있는 호출, 표지 없는 다중 호출, 표지 개수 불일치, 인식 불가 줄, 백틱 4개 펜스 충돌
  - 호출 문구 표: 바꿈 사례, 기대 횟수 불일치
- [x] 6.6 이 시점에는 `port/transforms/index.ts`에 변환을 등록하되 대상 파일을 아직 켜지 않는다. 파일별 적용은 그룹 7 ~ 10에서 작업 단위로 켠다(D26: 커밋마다 `core/` diff가 그 작업의 효과만 보이게). 켜는 방법은 호출 지점 표 항목의 `task` 필드로 하고, 모든 작업이 끝나면 필드를 지운다
- [x] 6.7 검증 V6을 수행하고 커밋한다 (`feat(P2-T05): ...`)

## 7. 파이프라인형 스킬: `polish`, `create`, `rewrite`, `propose` (P2-T06)

- [x] 7.1 호출 지점 표의 P2-T06 항목(11개 그룹, 16개 역할)을 켠다. `npm run port`로 `core/`를 재생성한다
- [x] 7.2 OV-23 블록 오버레이 (`port/overlays/skills-create/OV-23.md`)
  - 대상: `create` Step 1의 157 ~ 162행(병렬·배경 실행 문장과 대기 방법 인용 블록)
  - 대체 의도: "두 역할을 아래 블록대로 실행한다(병렬 여부는 능력 수준을 따른다). 두 역할의 출력 파일이 모두 생기고 그룹 상태가 완료가 된 뒤 Phase 2로 진행한다." 원본의 금지 사항 중 호스트와 무관한 것("셸 실행(shell)으로 sleep 폴링 금지 — 불필요한 대기 + 승인 요청 유발")은 보존한다
  - `reason`, `task: P2-T06`
- [x] 7.3 유예 목록에서 담당이 `P2-T06`인 항목을 모두 지운다
- [x] 7.4 금지 토큰 보강(D16-2) 1차: `agent-heading`, `background-agent`, `agent-n-call`을 `port/forbidden-tokens.ts`에 넣는다(이 시점 `core/` 출현 0건 확인). `subagent-heading`은 `design-big`·`design-small` Phase 1.5가 남아 있으므로 그룹 9 이후에 넣는다
- [x] 7.5 `core/` diff 전수 검토 (`git diff <그룹 6 커밋> -- core`)
  - 판정 게이트와 재시도 조건이 원본과 같다: `polish` PASS/REVISE(최대 1회), `create` PASS/REWRITE(누적 횟수, verdict 삭제 절차), `rewrite` PASS/REWRITE(최대 2회), `create` 트리밍 재시도 횟수(상한 1회, 하한 2회)
  - 산출물 경로가 원본과 같다(호출 지점 표의 `outputs`와 원본 줄 대조)
  - 바뀐 줄이 호출 블록, 호출 문구 표 대상 줄, OV-23 구간뿐이다
  - 결과를 커밋 메시지 본문에 요약한다
- [x] 7.6 검증 V7을 수행하고 커밋한다 (`feat(P2-T06): ...`)

## 8. 팀형 스킬 `design-big`과 에이전트 정의 4개 (P2-T07)

- [x] 8.1 호출 지점 표의 `design-big` Phase 1.5 항목(domain-researcher, `needs: [web.search]`)을 켠다
- [x] 8.2 오버레이 작성 (`port/overlays/skills-design-big/`) — D22
  - OV-01 `## 실행 모드: 에이전트 팀` -> 실행 모드를 "서브에이전트 순차 실행 + 블랙보드"로 바꾸고 `protocol/capability-levels.md` 참조
  - OV-02 `## 에이전트 구성` -> "팀원" 표현을 "역할"로, `TeamCreate` 언급을 "Phase 2 전에"로. 표의 에이전트 파일 경로와 출력은 그대로
  - OV-03 `### Phase 2: 팀 구성` -> 리서치 파일 확인(파일 탐색 능력), 순차 `ns-invoke` 그룹 3개. 각 역할 `prompt`는 원본 팀원 프롬프트에서 통신 지시만 바꾼 것: "SendMessage하세요" -> "`_workspace/_handoff/<from>__<to>.md`에 쓰세요"(Q5), "SendMessage를 수신하면" -> "핸드오프 파일과 산출물을 읽고". `Read` 표기는 능력 용어로. `TaskCreate` 블록은 그룹 순서 설명으로 대체
  - OV-04 `### Phase 3: 큰 설계 수행` -> 실행 순서 5단계를 그룹 실행·핸드오프 파일 기준으로. 조정 요청은 핸드오프 파일의 `## 조정 요청`(Q6). 리더 모니터링 -> 그룹 상태 파일 확인
  - OV-05 `### Phase 4: 통합 검증 및 정리` -> 1번(대기)과 5·6번(종료 요청, TeamDelete)만 바꾼다: 그룹 상태 확인, 조정 요청 처리(Q6), 상태 파일 마감. 일관성 체크리스트, 복사 표, 경로 일관성 원칙, 7·8번은 원본 그대로
  - OV-06 `## 데이터 흐름` -> 흐름도의 `TeamCreate(...)` 줄만 바꾼다
  - OV-07 `### 에러 흐름` -> 5번 "유휴 알림 수신 -> SendMessage로 상태 확인 -> 1회 재시도"를 "출력 파일 없음/역할 실패 확인 -> 1회 재시도"로
- [x] 8.3 에이전트 정의 오버레이 (`port/overlays/agents-*/`) — D23
  - OV-16 `concept-builder` `## 팀 통신 프로토콜`, OV-17 `character-architect`, OV-18 `plot-hook-engineer`: 항목(누구에게 무엇을)은 그대로, 수단은 핸드오프 파일. "브로드캐스트", "알림"은 "관련 역할 앞으로 핸드오프 파일 작성"
  - OV-19 `domain-researcher` `## 협업`: 마지막 줄("SendMessage로 리서치를 요청하면")을 "오케스트레이터가 `ns-invoke`로 카테고리를 지정해 호출하면"으로
- [x] 8.4 원본 대조 검토표 작성: OV-03의 팀원 프롬프트 3개를 원본과 줄 단위로 대조해, 바뀐 줄이 통신·도구 지시뿐인지 표로 남긴다 (`specs/audit/overlay-review-design.md`, 그룹 9와 공용)
- [x] 8.5 유예 목록에서 `P2-T07` 항목을 모두 지운다
- [x] 8.6 `core/` diff 검토: 최종 산출물 경로(`_workspace/01 ~ 03_*`, `{DESIGN_DIR}/{작품가제}_*.md`), `novel-config.md` 초안 생성(Phase 5), 에러 핸들링 표가 원본과 같음
- [x] 8.7 검증 V8을 수행하고 커밋한다 (`feat(P2-T07): ...`)

## 9. 팀형 스킬 `design-small` (P2-T08)

- [x] 9.1 호출 지점 표의 `design-small` Phase 1.5 항목을 켠다
- [x] 9.2 오버레이 작성 (`port/overlays/skills-design-small/`) — D22, D24
  - OV-08 실행 모드, OV-09 에이전트 구성: OV-01, OV-02와 같은 방식
  - OV-10 `## 권한 안내`: D24 문구
  - OV-11 `### Phase 2: 팀 구성`: `TeamDelete` 안전 점검 -> 재개 규칙(D19) 점검: `_workspace/_status/design-small-*` 상태 확인, 미완료 그룹은 이어서 실행
  - OV-12 `### Phase 2 시작: 사전 로드 (TeamCreate 전)`: 사전 로드 항목을 컨텍스트 파일에 쓰는 절차(Q7). R7·R8 미완료 시 "(리서치 미완료)" 기록 규칙 보존. 순차 `ns-invoke` 그룹 2개(character-architect, plot-hook-engineer). 프롬프트는 "Read 불필요 — 리더가 사전 로드"를 "컨텍스트 파일 `_workspace/00_design-small_context_{N}~{M}화.md`를 읽는다"로, 완료 보고 SendMessage를 상태 파일·출력 파일로 바꾼 것 외에는 원본 그대로. `TaskCreate` 블록은 그룹 순서 설명으로 대체
  - OV-13 `### Phase 3: 작은 설계 수행`: Step 3-1/3-3의 "60초 대기 후 재확인(최대 5회)" 폴링 -> 그룹 완료 판정(출력 파일 존재). Step 3-2 리더 핸드오프 -> 오케스트레이터가 `_handoff/orchestrator__plot-hook-engineer.md`에 핵심 요약 3항목을 쓴 뒤 plot-hook-engineer 그룹 실행. "모순 발견 시" 절과 산출물 표는 원본 그대로
  - OV-14 `### Phase 4: 통합 검증 및 정리`: 5번(종료 SendMessage)과 6번(TeamDelete와 실패 처리) -> 상태 파일 마감. `Read` 표기는 능력 용어로. 체크리스트, 복사 표, `novel-config.md` 자동 업데이트 절차(a ~ c), 7·8번은 원본 그대로
  - OV-15 `## 데이터 흐름`: 흐름도의 `TeamCreate(...)` 줄만
- [x] 9.3 원본 대조 검토표(`specs/audit/overlay-review-design.md`)에 OV-12 프롬프트 2개를 더한다
- [x] 9.4 유예 목록에서 `P2-T08` 항목을 모두 지운다. 금지 토큰 보강 2차: `subagent-heading`을 넣는다(출현 0건 확인)
- [x] 9.5 `core/` diff 검토: 산출물 경로(`_workspace/04 ~ 06_*`, 세부 문서 경로), `novel-config.md` 갱신 항목, 에러 핸들링 표가 원본과 같음
- [x] 9.6 검증 V9를 수행하고 커밋한다 (`feat(P2-T08): ...`)

## 10. 웹 리서치 폴백 (P2-T09)

- [x] 10.1 `protocol/research-fallback.md` 작성 (ADR-0006, Q8 ~ Q10)
  - 사전 점검(Q8): 누가(오케스트레이터), 언제(`needs: [web.search]` 그룹 실행 전), 무엇을(지금 호출할 수 있는 도구 중 웹 검색·웹 조회를 하는 도구 확인). 결과 모드: `web`(검색+조회), `search-only`(검색만, 스니펫으로 진행, H-06), `mcp`, `manual`, `skipped`
  - 순서: (1) 호스트 웹 검색 (2) 설정된 MCP 검색 도구 (3) 사용자에게 MCP 설치 여부 질문(`{{MCP_INSTALL_GUIDE}}`, Q9·Q10) (4) 수동 리서치(`_workspace/00_research/`에 자료 투입) 또는 생략 경고
  - 질문 문구, 수동 리서치 안내 문구(어떤 카테고리 파일을 어떤 이름으로 넣는가: 원본 출력 파일명 그대로), 생략 경고 문구
  - `_workspace/00_research/_status.md` 형식: 모드, 판단 근거, 날짜, 카테고리별 상태. 이후 스킬의 재사용 규칙과 초기화 방법(파일 삭제)
  - 자동 실행 유지 조건: (1)(2)가 가능하면 질문 없이 원본처럼 진행
  - 역할 쪽 규칙: `domain-researcher`는 `_status.md`의 모드를 따른다. 역할은 사용자에게 묻지 않는다
  - 설계 역할의 고증 리스크 경고: 리서치가 `skipped`이면 원본의 "리서치 자료 미반영: [카테고리명]" 보고 규칙으로 이어진다 (원본 문구 재사용)
- [x] 10.2 `hosts/<host>/mcp-install.md` 초안 4개(claude-code, pi, oh-my-pi, antigravity) (Q10): 호스트 CLI 명령 형식(`claude mcp add`, `pi mcp add`, `omp` 해당 명령, `agy mcp add`)과 범위(프로젝트/사용자), 근거는 host-capabilities.md. 특정 서버는 쓰지 않는다(Q9). 확인되지 않은 항목은 "미확인"으로 표시
- [x] 10.3 오버레이 (`port/overlays/agents-domain-researcher/`, `port/overlays/skills-design-references/`)
  - OV-20 `## 리서치 프로세스`: 2·3단계를 "리서치 모드에 따라 웹 검색(web.search)으로 핵심 키워드 5 ~ 10개를 검색 / 웹 조회(web.fetch)가 가능하면 상세 수집, 아니면 스니펫으로" + `research-fallback.md` 참조. 4 ~ 6단계 그대로
  - OV-21 `## 에러 핸들링`: "WebFetch 실패 시" 줄만 능력 용어로. 나머지 그대로
  - OV-22 `### 리서치 프로세스`(`genre-dna-framework.md`): 1단계를 "웹 검색(web.search) 능력으로(리서치 모드는 `research-fallback.md`)"로. 2 ~ 5단계 그대로
- [x] 10.4 `tool-names` 구문 표에 P2-T09 항목 추가 (D25): `concept-builder` 42행 "WebSearch로 보충 조사", `domain-researcher` description과 8행 "WebSearch/WebFetch", 8행 "사용자 체크포인트 없이 완전 자동으로 실행한다" -> "웹 검색이 가능하면 사용자 체크포인트 없이 자동으로 실행한다(리서치 모드는 `{{NS_ROOT}}/protocol/research-fallback.md`)". description 길이 재확인(1024자)
- [x] 10.5 `invocation.md`의 `needs` 절을 완성하고 `research-fallback.md` 링크를 건다. `tools/test/protocol.test.ts` 대상에 `research-fallback.md`를 더한다
- [x] 10.6 유예 목록에서 `P2-T09` 항목을 모두 지운다. 이제 유예 목록이 비어야 한다
- [x] 10.7 검증 V10을 수행하고 커밋한다 (`feat(P2-T09): ...`)

## 11. 중간 리뷰 2: `core/` diff (Q12)

- [x] 11.1 사용자에게 보고: 작업별 `core/` 변경 요약(파일별 바뀐 줄 수), 대표 `ns-invoke` 블록 3개(형식 A, B1, B2), 오버레이 목록(ID, 줄 수, 사유), 원본 대조 검토표, 판정 게이트·재시도 조건 대조 결과, 금지 토큰 0건 확인
- [x] 11.2 리뷰 결과를 반영한다. 오버레이나 표를 고치면 재생성하고 해당 검증 항목을 다시 수행한다

## 12. 마무리 (Exit)

- [x] 12.1 `port/deferred-tokens.json`을 삭제한다. lock의 `deferred` 요약과 `PORTED_FROM.md` 유예 절의 표기를 "유예 없음"으로 정리한다(Phase 1 Q2)
- [x] 12.2 호출 지점 표의 `task` 켜기 필드(6.6)를 지운다
- [x] 12.3 `specs/audit/forbidden-token-reconciliation.md`에 P2 결과 절을 추가한다: 토큰 아닌 표기 11행의 처리 결과(어느 변환·오버레이가 지웠는가), 보강 토큰(D16-2) 목록
- [x] 12.4 `npm run verify`가 통과하는지 확인한다
- [x] 12.5 roadmap.md에서 P2-T01 ~ P2-T09를 `- [x]`로 바꾼다. P3-T01(렌더러)의 DoD에 이번 결정에서 넘어온 사항을 적는다: 출력 지시 문단(D7), 저하 알림(D21), 리서치 사전 점검 렌더링(Q8), `{{MCP_INSTALL_GUIDE}}` 채우기(Q10)
- [x] 12.6 tech_stack.md에 0.4의 변경이 그대로 있는지 확인한다. 4.7 금지 토큰 목록에 D16-2 보강 토큰을 더한다
- [x] 12.7 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 12.8 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 12.9 사용자 승인 후 `master`에 병합한다 (2026-11-21)
