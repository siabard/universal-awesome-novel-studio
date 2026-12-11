# Phase 5 Requirements — 문서, 튜토리얼, 릴리스 (Docs & Release)

> 대상 로드맵: [roadmap.md P5](../roadmap.md#p5-문서-튜토리얼-릴리스-docs--release) (P5-T01 ~ P5-T06)
> 작업 브랜치: `feature/phase-5-docs-release` (기준: `master` @ `04e4da6`)
> 가이드 문서: [mission.md](../mission.md) · [tech_stack.md](../tech_stack.md) · [decisions/](../decisions/README.md)
> 입력 문서: [smoke-results.md](../audit/smoke-results.md) (Pi L0 기대 화면 2장, Oh My Pi 4장, 결함 목록) · [upstream-rehearsal.md](../audit/upstream-rehearsal.md) · [docs/upstream-sync.md](../../../../docs/upstream-sync.md) (초안) · [docs/smoke/](../../../../docs/smoke/) · [examples/mini-novel/](../../../../examples/mini-novel/README.md) · [mini-scale-analysis.md](../audit/mini-scale-analysis.md) (S-1 ~ S-18, 5장 검토 포인트) · [ADR-0005](../decisions/0005-install-model.md) (이전 안내) · [ADR-0015](../decisions/0015-host-defaults-from-p4-smoke.md) (호스트 가이드에 넣을 것) · [Phase 4 requirements](../2026-11-23-phase-4-validation/requirements.md)
> 관련 문서: [plan.md](plan.md) · [validation.md](validation.md)
> 상태: **확정 (2026-11-26 문서 리뷰 완료, 착수)**. Q1 ~ Q10은 2026-11-26 사용자 답변으로 정했다(5장). Q5의 질문("clone이 필요한가?")에는 D30으로 답하고 그 해석을 리뷰 대상으로 둔다. 2026-11-26 사용자 "다음 단계로 이행하라"로 리뷰를 마치고 착수했다.

## 1. 목적

P4까지 만든 변환기와 검증 결과를 **처음 쓰는 사용자와 유지보수자가 문서만 보고 쓸 수 있게** 정리하고, 첫 릴리스 `0.1.0`을 로컬에서 준비한다(mission G6, G5).

1. 5화 미니 소설 튜토리얼을 쓴다. "처음 쓰는 상태에서 문서만 보고 Pi로 5화를 완성할 수 있다"는 확인은 사용자가 별도 세션에서 직접 따라 해서 하고, 에이전트는 그 결과를 받아 문서를 고친다 (P5-T01, Q1).
2. 호스트 가이드에 설치, 능력 수준, 저하 동작, MCP 검색 서버 안내, P4에서 넘어온 알려진 제약을 정리한다. 대상은 Tier 1(Claude Code, Pi)과 Tier 2 중 Oh My Pi다 (P5-T02, Q7).
3. 원본 업데이트 절차 `docs/upstream-sync.md`를 리허설 기록을 반영한 확정판으로 만든다 (P5-T03).
4. 이 프로젝트를 변환기로 소개하는 README(영문·한국어)와 랜딩 페이지를 새로 쓴다 (P5-T04, P5-T05).
5. `CHANGELOG.md`, 버전 `0.1.0`을 준비하고 `npm run verify`와 문서 링크 유효성을 확인한 뒤, 로컬에서 `master`에 병합하고 태그를 만든다 (P5-T06, Q9).

## 2. 진행 영역 (Scope)

### 2.1 범위 안

| 작업 | 영역 | 주요 산출물 |
|---|---|---|
| P5-T01 | 튜토리얼 | `docs/tutorial/mini-novel-5ep.md`(한국어), 튜토리얼 예시 사본 `examples/mini-novel/tutorial-pi-L0/`(Q2), 따라 하기 기록 `specs/audit/tutorial-run.md`(양식은 에이전트, 내용은 사용자의 따라 하기 결과) |
| P5-T02 | 호스트 가이드 | `docs/hosts/README.md`(호스트 비교 표, 가이드가 없는 호스트 안내), `docs/hosts/claude-code.md`, `docs/hosts/pi.md`, `docs/hosts/oh-my-pi.md` (Q7) |
| P5-T03 | 원본 업데이트 가이드 확정 | `docs/upstream-sync.md` 확정판 (실패 유형 4종별 대응, 리허설 기록, 알려진 제약 R-10·R-11, 서브모듈 초기화 주의) |
| P5-T04 | README | `README.md`(영어), `README_KO.md`(한국어) (Q4) |
| P5-T05 | 랜딩 페이지 | `index.html` (단일 정적 파일, 한국어·영어 전환, 외부 자원 없음, Q6) |
| P5-T06 | 릴리스 준비 | `CHANGELOG.md`, `package.json`·`package-lock.json` 버전 `0.1.0`, `ns port` 재실행으로 lock·`PORTED_FROM.md` 버전 반영, 로컬 병합과 주석 태그 `v0.1.0` (Q9) |
| 공통 | 문서 검사 | 문서 링크·명령·고정 문구·명령 대응표를 확인하는 테스트(D3 ~ D6). `npm test`(따라서 `npm run verify`)에 들어간다 |
| Exit | 종료 검사 | `npm run verify` 통과, Tier 1 스모크 PASS 근거(Q10), 모든 문서 링크 유효, 헌장 갱신 |

### 2.2 범위 밖

- **git 원격(remote)에 관한 모든 것** (Q9): 원격 추가, push, PR, 원격 태그, 저장소 공개 위치 결정. 이 프로젝트의 공개(publish)는 사용자가 수동으로 한다(Q5). 문서에 이 저장소의 공개 주소를 쓰지 않는다(D30)
- 랜딩 페이지 공개(GitHub Pages 등). 파일만 만든다(Q6)
- Antigravity와 Generic 호스트 가이드 (Q7). 두 호스트의 설치·렌더링 기능은 그대로 두고, `docs/hosts/README.md` 표에서 "가이드 없음"과 실측 기록 링크만 안내한다(D15)
- Tier 2 호스트의 추가 테스트. 가이드는 P4 실측(smoke-results 4장)만 근거로 쓴다
- 에이전트·스킬 본문 영어화, 해외 플랫폼 지원 (P6-T01, P6-T02). README 영문판(Q4)은 프로젝트 소개 문서라 이 비목표에 해당하지 않는다
- npm 레지스트리·Claude 플러그인 마켓플레이스 배포 (mission 6장, ADR-0005)
- 원격 CI, GitHub Actions (ADR-0008)
- 원본 방법론(축 정의, 판정 기준, 프롬프트 문구)의 개선 (mission 6장). P4에서 원본 방법론 결함으로 분류한 PL0-1, PL0-3은 P6-T05 후보로 남는다
- Tier 3 호스트 검증 (P6-T03), 한 디렉토리 다중 호스트 (P6-T07), 웹 검색 MCP 조사 (P6-T08)
- 렌더링·프로토콜·도구의 기능 추가. 이 Phase에서 `hosts/`, `templates/`, `protocol/`, `tools/lib/`를 고치는 것은 튜토리얼 따라 하기에서 나온 결함 수정, Q8의 주석 한 줄, 문서 검사 테스트뿐이다(D25)

## 3. 컨텍스트 (현재 상태)

### 3.1 저장소

- `master`(`04e4da6`)에 Phase 4가 병합되어 있다. `npm run verify`(typecheck + test + `port --dry-run` + check)는 테스트 431개, check R1 ~ R9 PASS로 통과한다(Phase 4 V14.1).
- 서브모듈은 `bb72065`(원본 v1.1.0)다. 2026-11-23 확인 때 원본에 새 커밋이 없었다(upstream-rehearsal 4장).
- `package.json`의 `version`은 `0.0.0`이다. 포크 버전은 `port/upstream.lock.json`, `core/PORTED_FROM.md`, 설치본 `install.json`에 기록되고, `ns check` R3이 `package.json`과 lock·`PORTED_FROM.md`의 일치를 검사한다(`tools/lib/check/repo.ts`). 그래서 버전을 올리면 `ns port`를 다시 실행해야 한다(`docs/upstream-sync.md` 5장).
- 테스트의 `0.0.0`은 모두 임시 픽스처 안의 값이라 버전을 올려도 바뀌지 않는다(`overlay.test.ts`, `upstream.test.ts`, `port-engine.test.ts`). 렌더링 스냅샷에는 포크 버전이 없다.
- 루트 `README.md`는 Phase 1 시점 임시 문서다("재구성 중", "아직 설치 기능은 없다"). `README_KO.md`, `index.html`, `CHANGELOG.md`, `docs/tutorial/`, `docs/hosts/`는 없다.
- `docs/`에는 `upstream-sync.md`(초안)와 `smoke/`(검증용 체크리스트 4개)만 있다. 스모크 체크리스트는 검증용이며 튜토리얼을 대신하지 않는다(Phase 4 2.2).
- 문서 링크를 자동으로 검사하는 테스트는 없다. 지금까지는 각 Phase의 공통 검증 C2로 손으로 확인했다. `ns check` R6은 `core/`의 `{{NS_ROOT}}` 링크만 본다. 스모크 체크리스트의 고정 문구는 `tools/test/smoke-docs.test.ts`가 `templates/render/`·`protocol/`과 대조한다.
- 이 저장소에는 git 원격이 없다. 원격은 이 프로젝트의 범위가 아니다(Q9). 지금까지 Phase 병합은 모두 로컬 fast-forward였다.
- **하네스를 소설 디렉토리에 설치하는 데 서브모듈은 필요 없다 (코드 확인, 2026-11-26).** 렌더링 입력은 `core/`, `protocol/`, `templates/`, `hosts/`, `port/upstream.lock.json`, `package.json`뿐이다(`tools/lib/render/tree.ts`의 `repoSources`). 원본 커밋·버전도 lock에서 읽는다. 서브모듈은 `ns port`, `ns upstream status`, `ns check`(R1), `npm run verify`처럼 원본을 다시 변환하거나 검사할 때만 쓴다. 이 사실은 plan 1.4에서 서브모듈 없는 사본으로 실제로 확인한다(D30의 근거).
- `specs/histories.md`에는 사용자가 편집 중인 미커밋 변경이 있다. 에이전트는 이 파일을 건드리지 않는다.

### 3.2 이전 Phase에서 넘어온 사항

| 출처 | 내용 | 담당 |
|---|---|---|
| roadmap P5-T01 (Phase 4) | Pi L0 실측(smoke-results 2장)의 기대 화면과 고정 문구: 리서치 질문(`[질문] ...`), 수동 리서치 안내(`[안내] ...`), 역할 시작·종료 선언 | T01 (D8) |
| roadmap P5-T01, smoke-results 2.6 #3 | 수동 리서치 자료는 그 작품용으로 준비해야 한다(다른 작품 자료를 넣으면 모델이 불일치를 지적한다) | T01 (D10) |
| roadmap P5-T01, smoke-results 1.6 #5 | 설계 직후 `WRITING_RULES.md`를 채우라는 안내(빈 템플릿이면 집필·윤문 역할이 "집필 규칙이 비어 있다"고 반복 보고) | T01 (D7) |
| roadmap P5-T01 | 산출물 예시는 `examples/mini-novel/_smoke/pi-L0/` 사본과 연결한다. 이 사본에는 판정 기록만 있고 원고·설계가 없어(Phase 4 Q7) 전체 사본을 따로 둔다(Q2) | T01 (Q2) |
| roadmap P5-T02 (Phase 4), ADR-0015 결과 | 결함 목록의 "P5-T02로" 항목을 호스트별 알려진 제약으로: P3-3, CC-2, PL0-2, PL2-1 ~ PL2-4, AG-1, Claude Code 2.1.330의 병렬 Agent 자동 백그라운드(1.6 #7). Pi L2 전제(영구 신뢰, `--model <provider>/<id>`, 웹 검색 MCP와 차단 제약), Pi 실행 중단 방법(`docs/smoke/pi.md` 4장 주의), L0 회차 단위 세션 분리 권장. **AG-1은 Antigravity 가이드를 쓰지 않으므로(Q7) `docs/hosts/README.md`의 Antigravity 행에서 smoke-results 5장으로 링크한다** | T02 (부록 A) |
| smoke-results 3.6 #5 | Pi L2 오케스트레이터가 `/tmp/ns_*.sh` 스크립트를 만들어 씀(프로젝트 밖 쓰기). "P5-T02 호스트 가이드 참고" | T02 (부록 A) |
| roadmap P5-T03 (Phase 4) | upstream-rehearsal 13단계 기록, 알려진 제약 R-10·R-11, 실제 원본 확인(2026-11-23 새 커밋 없음), 깨끗한 clone에서 `git -c protocol.file.allow=always submodule update --init` | T03 (D19) |
| ADR-0005 결과 | "원본의 마켓플레이스 사용자는 설치 방식을 바꿔야 한다. README에 이전(migration) 안내를 넣는다(P5-T03)." 로드맵의 P5-T03은 upstream-sync 확정이므로 이 안내는 README(P5-T04)에 넣는다 | T04 (D21) |
| `hosts/pi/mcp-install.md` 1줄 주석 | "검증된 서버 목록은 호스트 가이드(P5-T02)에서 정한다" | T02 (Q8) |
| Phase 1 D20 | 버전 `0.1.0`은 P5-T06 릴리스에서 올린다 | T06 (D27) |
| tech_stack 3장 | `index.html`, `README.md`, `README_KO.md`는 "새로 작성"으로 레이아웃에 이미 있다 | T04, T05 |

### 3.3 튜토리얼에 쓸 실측 사실 (smoke-results 2장, Pi L0)

| 항목 | 값 |
|---|---|
| 호스트·모델 | Pi 1.5.2, `anthropic` / `claude-opus-5-5` / thinking `medium` |
| 단계별 시간 | 기획 8분(4턴), 큰 설계 21분(2턴), 작은 설계 19분(2턴), 집필 27분, 윤문 27분. 합계 1시간 42분 |
| 비용 | 약 40 USD (JSON 이벤트 합. 모델·요금제에 따라 다르다) |
| 사용자 입력이 필요한 곳 | 기획: 가제 확인 + 리서치 질문(한 턴), 수동 리서치 자료 투입 후 "완료", 기획안 선택. 큰 설계: 컨셉·가제 확인 + 자료 안내. 작은 설계: 아크 개요 확인 + 자료 안내 |
| 결과 | `verify-project` PASS 22. 최종 글자수 4,969 ~ 5,251자(EP004가 원본 하한 5,000자 아래, PL0-1, 원본 방법론) |
| 알려진 흔들림 | L0 알림은 5회 중 1회만 글자 그대로(P3-3). 역할 시작 선언이 일부 빠짐(PL0-2). 리서치 문구는 6/6 글자 그대로 |

- 이 실측은 에이전트가 print 모드(`pi -p -a --mode json`)로 실행한 것이다. 튜토리얼 독자는 대화형 `pi`를 쓰므로 프로젝트 신뢰 화면, 화면 표시, 중단·재개 방법이 다르다. 대화형 신뢰 화면은 U2(사용자 확인, 승인 후 `/ns-` 12개)로만 확인했다. 대화형 화면은 사용자의 따라 하기 결과(Q1)로 보정한다.
- 샌드박스 `~/novels/ns-sandbox/p4/pi-L0/`에 원고·설계 전체가 남아 있다(원자료 로그 `_logs/` 제외 약 1.5MB). 여기서 튜토리얼 예시 사본을 만든다(Q2). 이 실행의 리서치 파일은 기준선 작품용 자료를 넣은 것이다(scenario.md 5장, smoke-results 2.6 #3).

### 3.4 호스트 현황 (2026-11-26 확인, 로컬 명령만)

| 호스트 | 설치 경로 | 마지막 실측 버전 | 이 Phase의 가이드 |
|---|---|---|---|
| Claude Code | `~/.local/bin/claude` | 2.1.330 (P4) | 있음 |
| Pi | `~/.pi/agent/bin/pi` (Pi 관리형 설치 스크립트) | 1.5.2 (P4, 오늘도 같음) | 있음. `pi auth`(로그인), `pi mcp`(MCP 관리) 서브커맨드가 있다(`pi --help`) |
| Oh My Pi | `~/.local/bin/omp` | 19.1.1 (P4) | 있음 |
| Antigravity CLI | `~/.local/bin/agy` | 1.5.14 (P4) | 없음 (Q7) |
| Node.js | nvm | v26.13.0 (요구 >= 22.18) | - |

- 가이드를 쓰는 호스트의 버전은 쓰기 직전에 다시 확인해 "실측 버전"으로 적는다(plan 1.3). 버전이 P4와 다르면 가이드에 그 사실을 적고, 렌더링에 영향이 있는지는 따로 판단한다(D25).

## 4. 의사결정

### 4.1 헌장에서 이미 확정된 사항 (재논의하지 않음)

| 결정 | 근거 |
|---|---|
| 배포 모델은 git 저장소 + `node tools/ns.ts install`이다. npm·마켓플레이스 배포는 하지 않는다. 저장소를 어디에 공개할지는 이 프로젝트 범위가 아니다(Q5, Q9) | mission 6장, ADR-0005 |
| 설치 기본값: 모든 호스트 `stub`, Pi 기본 L0(L2는 선택) | ADR-0015 |
| 명령과 노출 이름은 모두 `ns-` 접두사. 명령 10개 + 별칭 2개 | ADR-0011, `port/commands.ts` |
| 골든 경로와 입력: `propose` -> `design-big` -> `design-small EP001-EP025` -> `create EP001-EP005` -> `polish`. 회귀 + 전문가물, 문피아, "회귀한 지방 소도시 약사가 동네 약국을 살린다" | mini-scale-analysis S-1, `examples/mini-novel/scenario.md` |
| 웹 검색 MCP 서버는 하네스 문서에서 특정 제품을 추천하지 않는다 | `protocol/research-fallback.md` 3.2, ADR-0006 |
| 집필 규칙 파일은 `WRITING_RULES.md`(설치가 없을 때만 템플릿 생성) | ADR-0007, ADR-0013 |
| 원본 방법론은 고치지 않는다. `upstream/`은 무변경, `core/`는 `ns port`로만 | mission 원칙 1·2, ADR-0010 |
| 로컬 전용 검증. 원격 CI 없음 | ADR-0008 |
| 포크 버전 단일 출처는 `package.json`. SemVer | tech_stack 10장 |
| 라이선스 Apache-2.0, 원본 출처는 `NOTICE` | P0-T01 |

### 4.2 이번 Phase에서 정하는 사항 (리뷰 대상)

**공통 (모든 사용자 문서)**

| ID | 결정 | 이유 |
|---|---|---|
| D1 | **문서 언어**: `docs/`(튜토리얼, 호스트 가이드, 원본 업데이트 가이드)와 `CHANGELOG.md`는 한국어로 쓴다. README는 영어(`README.md`)·한국어(`README_KO.md`) 두 벌, 랜딩 페이지는 한국어·영어 전환이다(Q4, Q6) | 1차 사용자와 원본 방법론 문서가 한국어다. 영어화는 P6-T01 |
| D2 | **사실 근거 원칙**: 문서에 적는 기대 화면·고정 문구·소요 시간·제약은 P4 실측 기록(`smoke-results.md`)이나 사용자의 따라 하기 기록(`tutorial-run.md`)에서 가져오고 출처 절을 링크한다. 실측하지 않은 동작은 "확인하지 않음"으로 적는다. 호스트 자체의 설치 방법(Pi, Claude Code 등을 컴퓨터에 설치하는 법)은 각 호스트의 공식 안내 링크와 실측 버전만 적고 명령을 옮겨 쓰지 않는다. 이 하네스가 쓰는 호스트 명령(`pi auth`, `pi mcp add`, `claude mcp add` 등)은 로컬 `--help`로 확인한 것만 적는다 | 호스트 설치 방법은 자주 바뀌고 이 프로젝트가 책임질 수 없다. 확인하지 않은 명령을 적으면 처음 쓰는 사용자가 막힌다(G6) |
| D3 | **문서 링크 검사 테스트** `tools/test/docs-links.test.ts`: 대상은 루트의 `README.md`·`README_KO.md`·`CHANGELOG.md`, `docs/**/*.md`, `examples/mini-novel/*.md`(튜토리얼 예시 사본의 `MANIFEST.md`·`README.md` 포함), `specs/**/*.md`, `protocol/`·`templates/`·`hosts/`의 `.md`(설치 시점 변수가 든 링크는 제외), `index.html`의 상대 링크. 파일 존재와 마크다운 제목 앵커(GitHub 방식 슬러그)를 확인한다. 제외: `upstream/`, `core/`(R6 담당), `examples/mini-novel/_baseline/`·`_smoke/`·튜토리얼 예시 사본의 모델 출력, 코드 펜스 안, 외부 URL(`http(s)://`). `npm test`에 들어가므로 `npm run verify`가 검사한다 | P5-T06 DoD("모든 문서 링크가 유효하다")를 사람 확인이 아니라 반복 가능한 검사로 만든다. 외부 URL은 네트워크가 필요해 검사하지 않는다(6장). 이미 있는 `specs/` 문서에서 깨진 링크가 나오면 링크 대상만 고친다(내용은 바꾸지 않는다, plan 2.3) |
| D4 | **명령 표기 검사**: 같은 테스트 파일에서 사용자 문서(`README*.md`, `docs/tutorial/`, `docs/hosts/`, `docs/upstream-sync.md`)의 코드 펜스에 있는 `node tools/ns.ts <명령>`(경로 변수 형태 `node "$NS/tools/ns.ts"` 포함)의 명령과 옵션이 `tools/ns.ts`의 명령 정의에 있는지 확인한다. `/ns-*` 표기가 `port/commands.ts`의 명령·별칭에 있는지 확인한다 | 문서와 CLI가 어긋나는 것을 막는다. 옵션 이름이 바뀌면 테스트가 알린다 |
| D5 | **고정 문구 대조**: 튜토리얼·호스트 가이드에 인용하는 고정 문구(L0 알림, 리서치 질문·안내·알림, 역할 시작·종료 선언 형식, `[진행]` 안내)는 `tools/test/smoke-docs.test.ts`와 같은 방식으로 `templates/render/`·`protocol/`의 현재 문구와 대조한다(같은 테스트에 대상 문서를 더한다) | 렌더링 문구를 고치면 사용자 문서도 함께 고치게 한다. P4에서 문구 수정이 세 번 있었다 |
| D6 | **명령 대응표·호스트 표 대조**: README의 원본 명령 -> `ns-` 명령 대응표는 `port/commands.ts`(`COMMANDS`, `ALIASES`)와, 지원 호스트 표는 `hosts/*/host.json`(등급, 기본·최대 수준, 스킬 위치)과 같은지 테스트로 확인한다. `docs/hosts/README.md`의 비교 표도 같다. 호스트 표는 설치를 지원하는 5개 호스트를 모두 싣고 "가이드" 열에 가이드 유무를 적는다 | Phase 3·4의 `AGENTS.block.md` 명령 표 테스트와 같은 방식. 새 스킬이 생기면(upstream-sync 2장) 문서가 낡았음을 알린다 |
| D30 | **하네스를 받는 방법과 저장소 주소 (Q5 답)**: 문서에 이 저장소의 공개 주소와 `git clone <URL>` 명령을 쓰지 않는다. 사용자 문서는 "하네스 저장소 사본이 로컬에 있다"에서 시작하고, 그 경로를 변수 `NS`(예: `NS=~/tools/awesome-novel-studio`)로 두고 `node "$NS/tools/ns.ts" ...`로 쓴다. 사본을 얻는 방법은 "배포한 사람이 안내한 방법(git 저장소면 `git clone`)"이라고만 적는다. 서브모듈은 **설치에는 필요 없고** 원본 갱신·검사(`ns port`, `npm run verify`)에만 필요하다고 적고, 그때만 `git submodule update --init`을 안내한다(유지보수자 문서: upstream-sync 0장, README 개발 절). 근거는 3.1의 코드 확인과 plan 1.4의 실측 | 사용자의 질문("clone이 필요한가?")에 대한 답: 설치에 필요한 것은 저장소 사본뿐이고 clone은 사본을 얻는 한 방법이다. 공개를 수동으로 하므로(Q5) 주소를 문서에 고정하면 공개 때마다 문서를 고쳐야 한다. 서브모듈까지 받으라고 하면 처음 쓰는 사용자에게 필요 없는 단계(원본 저장소 접근)가 하나 는다 |

**튜토리얼 (P5-T01)**

| ID | 결정 | 이유 |
|---|---|---|
| D7 | **목차** (부록 B): 이 튜토리얼로 만드는 것 -> 사전 준비(Node 22.18 이상, Pi 설치와 로그인, 하네스 저장소 사본) -> 하네스 위치 확인(`NS` 변수, `node "$NS/tools/ns.ts" --help`) -> 소설 디렉토리 만들기와 `ns install --host pi --target <소설 디렉토리>` -> 설치 확인(`ns check --target`) -> 프로젝트 신뢰 승인과 `/ns-` 확인 -> `/ns-propose`(리서치 질문, 자료 준비, 기획안 선택) -> `/ns-design-big` -> `novel-config.md` 검토 포인트 3개 -> `WRITING_RULES.md` 채우기 -> `/ns-design-small EP001-EP025`(Q3, 필수 단계) -> `/ns-create EP001-EP005` -> `/ns-polish` -> 결과 확인(`verify-project`, 파일 위치) -> 다음 단계(6화 이후, `/ns-rewrite`, 하네스 업데이트) -> 자주 막히는 지점(FAQ). 로드맵 내용 목록의 순서를 지키되 clone 단계는 D30에 따라 "하네스 위치 확인"으로 바꾸고, P4에서 넘어온 `WRITING_RULES.md` 안내를 설계 직후에 넣는다 | roadmap P5-T01 내용·DoD. git과 `npm install`은 하네스 사용에 필요 없으므로(런타임 의존 0, 서브모듈 불필요 3.1) 사전 준비에 넣지 않는다(plan 1.4에서 확인) |
| D8 | **단계 형식**: 단계마다 (1) 하는 일 한 문단 (2) 입력할 명령(복사할 수 있는 코드 블록) (3) 기대 화면: 고정 문구는 글자 그대로 인용하고, 모델이 같은 뜻을 다른 말로 하거나 생략할 수 있다고 적는다(P3-3, PL0-2) (4) 사용자가 답할 질문과 이 튜토리얼의 답 (5) 생기는 파일과 예시 링크(Q2) (6) 참고 소요 시간(3.3) (7) 막히면: FAQ 항목 링크 | DoD("각 단계의 기대 화면이나 산출물 예시가 `examples/mini-novel/`과 연결")와 P4에서 넘어온 고정 문구 |
| D9 | **입력은 골든 시나리오와 같다**: 장르·플랫폼·컨셉·범위는 `examples/mini-novel/scenario.md` 1·2장 값. 다른 작품을 쓰고 싶으면 바꿔도 된다고 적되, 튜토리얼 본문과 예시는 골든 입력 기준이다. 소설 디렉토리 예는 `~/novels/my-first-novel` | 기대 화면과 예시가 독자의 결과와 비교 가능해진다 |
| D10 | **리서치 안내**: Pi에는 웹 검색 도구가 없어 리서치 질문이 나온다고 미리 알린다. 세 선택지를 설명하고 튜토리얼은 **2번(수동 리서치)**을 따른다. 자료는 독자가 그 작품용으로 준비해야 하며(smoke-results 2.6 #3), 파일 이름·카테고리는 안내 문구의 목록을 따른다. 카테고리마다 적을 내용은 `.novel-studio/agents/domain-researcher.md`의 정의를 보라고 안내하고, 형식 예시로 기준선 리서치 파일을 링크한다(다른 작품용이라 그대로 쓰지 말 것). 1번(MCP)은 Pi 가이드로, 3번(생략)은 고증이 약해진다는 경고와 함께 소개만 한다 | Pi L0 기본 설치에서 실제로 나오는 흐름(P4 실측)이다. MCP 등록은 추가 설정이 필요하고 P4에서 검색이 대부분 차단됐다(PL2-3) |
| D11 | **모델과 비용 안내**: 튜토리얼은 특정 공급자를 요구하지 않는다. `pi auth`로 쓸 공급자에 로그인한다고 적고, 참고로 P4 실측 조건(`anthropic/claude-opus-5-5`, thinking medium, 1시간 42분, 약 40 USD)을 표로 둔다. 비용은 모델·요금제에 따라 다르다고 적는다. 사용자의 따라 하기 결과가 오면 그 조건과 시간도 더한다 | 비용은 처음 쓰는 사용자가 미리 알아야 하는 정보다. 공급자는 사용자마다 다르다 |
| D12 | **FAQ 항목** (최소): `/ns-` 명령이 안 보임(신뢰 미승인, PL2-2) / 신뢰하지 않고 한 번만 쓰기(`pi -a`) / 중간에 멈췄을 때 재개(같은 명령 다시 실행, `blackboard.md` 재개 규칙, `/ns-create`는 멈춘 화부터) / 실행 중단 방법(대화형 중단 키는 따라 하기 결과로 채운다) / "집필 규칙이 비어 있다" 보고(D7) / `/ns-create`에 범위를 안 주면 1화만 씀(S-15) / L0 알림·역할 선언이 안 보임(P3-3, PL0-2, 결과 파일로 확인) / 리서치 모드 다시 정하기(`_status.md` 삭제) / 글자수가 5,000자 아래(PL0-1, 원본 방법론) / `verify-project`가 FAIL일 때 보는 법 / 하네스 업데이트(`ns update`)와 제거(`ns uninstall`, 원고는 지우지 않음) | P4에서 실제로 막히거나 헷갈린 지점과 처음 쓰는 사용자가 물을 운영 질문 |
| D13 | **따라 하기 방식 (Q1)**: 사용자가 **별도 세션에서 직접** 튜토리얼만 보고 진행한다. 에이전트는 따라 하기에 참여하지 않는다. 에이전트가 하는 일: (1) 문서를 넘기기 전에 LLM을 쓰지 않는 명령(설치, 설치 확인, 결과 검사 명령)이 문서대로 동작하는지 임시 디렉토리에서 확인한다(문서 검증의 일부, plan 5.7) (2) 기록 양식 `specs/audit/tutorial-run.md`를 준비한다(환경, 단계별 "문서대로 했나 / 문서와 다른 화면 / 막힌 곳 / 걸린 시간", 검사 출력 붙일 자리, 메모) (3) 사용자가 전해 준 결과(채운 양식이나 메모, 소설 디렉토리 경로)를 기록으로 정리하고 문서를 고친다. 사용자가 소설 디렉토리 경로를 알려 주면 `check --target`·`verify-project`는 에이전트가 읽기만 하는 검사로 실행할 수 있다 | 사용자 결정. 튜토리얼 독자의 실제 조건(대화형, 신뢰 화면, 스스로 자료 준비)은 사용자만 재현할 수 있다 |
| D14 | **따라 하기 환경 (권장, 사용자 판단)**: 기록 양식에 권장 조건을 적는다: 저장소 밖 새 소설 디렉토리, 이 브랜치의 튜토리얼 확정 커밋, P4 샌드박스 미사용, 새 디렉토리라 신뢰 화면이 처음 나옴. 하네스 사본은 이 작업 디렉토리를 그대로 써도 되고(D30), 서브모듈 없는 사본을 써 보면 3.1의 사실도 함께 확인된다. 재현하지 못한 조건(사용자 전역 로그인 등)은 기록에 적는다 | "하네스를 처음 쓰는 상태"를 가능한 한 재현한다. 사용자가 진행하므로 강제하지 않고 권장으로 둔다 |
| D31 | **따라 하기와 다른 작업의 순서**: 따라 하기는 사용자 일정에 맞춰 진행되므로, 중간 리뷰 1에서 튜토리얼을 넘긴 뒤 에이전트는 README·랜딩 페이지(plan 8, 9)를 진행한다. 따라 하기 결과 반영(plan 10)은 결과를 받는 대로 하고, 릴리스 준비(plan 12)는 결과 반영이 끝난 뒤에만 한다. README·랜딩 페이지에 따라 하기 결과(시간 등)가 필요한 곳은 P4 실측으로 먼저 쓰고 결과 반영 때 함께 고친다 | 사용자 일정이 다른 문서 작업을 막지 않게 한다. DoD 확인(따라 하기 완주)은 릴리스 전에 반드시 끝나야 한다 |

**호스트 가이드 (P5-T02)**

| ID | 결정 | 이유 |
|---|---|---|
| D15 | **파일 (Q7)**: `docs/hosts/README.md`(호스트 선택 안내와 비교 표: 등급, 기본·최대 수준, 명령 방식, 웹 검색, 검증 범위, 가이드 유무) + `claude-code.md`, `pi.md`, `oh-my-pi.md`. Antigravity와 Generic은 가이드를 만들지 않는다. 비교 표의 두 행에 "가이드 없음"과 함께, 설치는 같은 `ns install --host <h>`로 할 수 있다는 점, Antigravity는 실측 기록(smoke-results 5장, `docs/smoke/antigravity.md`)과 알려진 제약 AG-1 링크, Generic은 "Tier 3, 동작 보장 없음"을 적는다 | 사용자 결정(시간 관계상 Tier 2는 Oh My Pi만). 설치 기능은 남아 있으므로 사용자가 두 호스트를 찾을 때 볼 최소 안내가 있어야 한다 |
| D16 | **가이드 공통 목차**: 요약 표(등급, 실측 버전, 기본·최대 수준, 스킬·명령 위치, 웹 검색·조회, 검증 범위) -> 설치(`ns install` 명령과 옵션, 생기는 파일) -> 처음 실행(신뢰 승인 등, 명령 목록 확인) -> 능력 수준과 저하 동작(수준별 실행 방식, 저하 알림 문구, 수준 바꾸기) -> 웹 리서치(이 호스트의 리서치 모드, MCP 서버 등록 CLI) -> 업데이트·제거·호스트 전환(`update`, `uninstall`, `install --switch-host`) -> 알려진 제약(ID, 증상, 원인, 영향, 대응, 출처 링크) -> 문제 해결. Oh My Pi 가이드는 같은 목차로 쓰되 검증 범위(축약 스모크: 기획 + 1화 집필·윤문)를 맨 앞에 밝히고 5화 완주를 보장한다고 쓰지 않는다 | roadmap P5-T02 산출물 항목(설치, 능력 수준, 저하 동작, MCP 검색 서버 설치 안내, 알려진 제약)을 모두 담고, 호스트 간 같은 위치에서 찾게 한다 |
| D17 | **알려진 제약 배정**: 부록 A 표대로 옮긴다. 각 항목은 smoke-results 결함 목록의 ID를 그대로 쓰고 출처를 링크한다. 유지보수자용(R-10, R-11)은 upstream-sync에 둔다 | DoD (Phase 4에서 넘어옴). ID를 유지하면 감사 기록과 사용자 문서를 오갈 수 있다 |
| D18 | **Pi 가이드의 L2 절**: L2를 켜는 설치 명령(`--level L2 --model <provider>/<id> --thinking <수준>`), 전제(PATH의 `pi`, 프로젝트 영구 신뢰, provider가 여럿이면 `<provider>/<id>`, 확인은 `pi --list-models <id>`), 작업 지시·로그 위치(`_tasks/`, `.log`, `.exit`), 진행 상황이 보이지 않는 점, 실행 중단 방법(pid·`lsof -d cwd`), P4 비교 결과(역할 격리는 L2가 낫고 설정 부담과 결함 수는 L0가 낫다, ADR-0015) | ADR-0015 결과, roadmap P5-T02 DoD |
| D32 | **Pi 가이드의 MCP 안내 (Q8)**: 등록 CLI(`pi mcp add`, `-l` 프로젝트 범위, `pi mcp list`)를 설명하고, P4에서 시험한 `duckduckgo-mcp-server`는 **추천 없이 시험 기록으로** 적는다(버전 고정 등록 명령, 검색 대부분 봇 차단, 조회 도구로 우회, PL2-3). 서버 선택은 사용자 몫이고 조사는 P6-T08이라고 쓴다. `hosts/pi/mcp-install.md`의 머리 주석을 "검증된 서버 목록은 P5-T02에서 정한다"에서 "추천 서버 없음, 시험 기록은 `docs/hosts/pi.md`"로 고친다. 이 주석이 설치본에 들어가는지 확인하고, 들어가면 D25 절차를 따른다 | 사용자 결정. 프로토콜의 "추천하지 않는다"와 충돌하지 않는다 |

**원본 업데이트 가이드 (P5-T03)**

| ID | 결정 | 이유 |
|---|---|---|
| D19 | **확정판 구성**: 상태 줄을 "확정"으로 바꾸고, 2장의 실패 표를 로드맵의 네 유형(낡은 오버레이 / 남은 금지 토큰 / 변환 불가 패턴 / 새 스킬·에이전트) 절로 나눈다. 나머지 원인(링크, frontmatter, `ns-invoke`, 적용 횟수 경고)은 "그 밖의 보고" 절로 둔다. 유형마다 보고 예, 원인, 처리 순서, 쓰는 명령, 리허설 단계 번호 링크를 둔다. 0장에 서브모듈 초기화 절(사본에 서브모듈이 비어 있으면 `git submodule update --init`, 로컬 경로 원본이면 `-c protocol.file.allow=always`, `npm ci`)을 더한다. 원격에서 원본을 받는 단계(`fetch`)는 원본 저장소(서브모듈 원격)에 관한 것이라 그대로 둔다(이 저장소의 원격과 무관). 부록으로 리허설 13단계 요약(upstream-rehearsal 2장)과 실제 원본 확인 기록(4장)을 링크한다. 알려진 제약 R-10·R-11은 "알려진 제약" 절로 모은다. 원본 감시값 표(3장)와 커밋 규칙(5장)은 그대로 둔다 | roadmap P5-T03 DoD. 초안은 리허설로 검증되었으므로 구조만 정리하고 절차 내용은 바꾸지 않는다 |
| D20 | **tech_stack 8장과의 관계**: 8장은 요약으로 남기고, 확정판과 단계가 어긋나지 않는지 대조한다(어긋나면 8장을 고친다, 헌장 변경 M6) | 같은 절차가 두 곳에 있으므로 한쪽만 바뀌는 것을 막는다 |

**README (P5-T04)**

| ID | 결정 | 이유 |
|---|---|---|
| D21 | **README 구성**: 한 줄 소개(원본을 여러 호스트에서 쓰게 하는 변환기, 비공식) -> 무엇을 하는가(원본 방법론 보존, `ns-` 명령, 능력 수준) -> 지원 호스트 표(D6) -> 빠른 시작(하네스 사본 준비 D30, `ns install`, 첫 명령, 튜토리얼 링크) -> 원본 명령과 `ns-` 명령 대응표(D6, 원본 표기는 `/propose`와 플러그인 형식 `/novel-studio:propose`) -> 원본(Claude 플러그인) 사용자의 이전 안내(ADR-0005: 플러그인 대신 `ns install --host claude-code`, 기존 `CLAUDE.md` 집필 규칙은 그대로 읽힘 ADR-0013, 명령 이름 변경) -> 저장소 구조(`upstream/`, `port/`, `core/`, `protocol/`, `hosts/`, `templates/`, `tools/`, `examples/`, `docs/`, `specs/`) -> 원본 업데이트를 따라가는 방식(한 문단 + upstream-sync 링크) -> 개발(Node 22.18 이상, `git submodule update --init`, `npm ci`, `npm run verify`) -> 문서 목록 -> 원본 출처와 라이선스(`NOTICE`, Apache-2.0, 원본 저작자 표기) | roadmap P5-T04 DoD 항목을 모두 담는다(설치 방법은 D30으로 바꿔 쓴다). 이전 안내는 ADR-0005 결과의 약속이다 |
| D22 | **원본으로 오인되지 않게**: 제목과 첫 문단에 "비공식 포팅(Universal Agent Edition)"과 원본 저장소 링크를 둔다. 원본의 성과 주장(출간 계약 등)과 원본 README의 마케팅 문구는 옮기지 않는다. 원본 저자·저장소 이름은 출처 표기에만 쓴다 | roadmap P5-T05의 "원본 프로젝트로 오인되지 않게"를 README에도 적용한다. Apache-2.0 4조(변경 사실 고지)와 맞다 |

**랜딩 페이지 (P5-T05)**

| ID | 결정 | 이유 |
|---|---|---|
| D23 | **형식 (Q6)**: 저장소 루트의 단일 정적 파일 `index.html`. 한국어·영어 전환(인라인 스크립트 최소한), 외부 자원 없음(시스템 글꼴, 외부 요청 0), 파일만 만들고 공개는 하지 않는다(`.nojekyll` 등 공개용 설정 파일도 두지 않는다). 내용은 README에서 가져온다(소개, 지원 호스트, 설치 3단계, 명령 대응, 문서 링크, 원본 출처와 라이선스). 설치 단계는 D30과 같은 방식(저장소 주소 없음)으로 쓴다 | tech_stack 3장 레이아웃, mission 원칙 5, 사용자 결정 |
| D24 | **원본 디자인 참고 범위**: 원본 `index.html`(Apache-2.0)의 디자인 체계(색 변수 구성, 섹션 구조, 카드·배지 같은 구성 요소)는 참고하되 강조색과 제목 표기를 바꿔 구별되게 한다. 원본 CSS를 옮겨 쓰면 파일 머리 주석과 `NOTICE`에 "원본 `index.html`의 스타일을 바탕으로 수정함"을 적는다. 원본의 문구, 성과 주장, 원본 URL(`MJbae.github.io`)의 OG 메타는 옮기지 않는다 | roadmap P5-T05 DoD. Apache-2.0 4조(b) 변경 고지 |

**릴리스 (P5-T06)와 변경 경계**

| ID | 결정 | 이유 |
|---|---|---|
| D25 | **변경 경계**: 이 Phase의 코드·정의 변경은 (1) 문서 검사 테스트(D3 ~ D6) (2) 버전 올림에 따른 `package.json`·`package-lock.json`·`port/upstream.lock.json`·`core/PORTED_FROM.md` (3) `hosts/pi/mcp-install.md` 주석(D32) (4) 따라 하기에서 나온 결함 수정뿐이다. (3)·(4)가 설치본의 렌더링 결과를 바꾸면 커밋 전에 사용자 확인을 받고, Phase 4 Q11 (A) 범위의 Tier 1 재검증을 한다. `upstream/`은 무변경, `core/`는 버전 행 외에는 무변경이어야 한다 | 문서 Phase가 정본·렌더링을 조용히 바꾸면 P4 검증 결과가 무효가 된다 |
| D26 | **결함 분류**: 따라 하기에서 나온 문제는 Phase 4 D28 분류를 쓴다. 추가로 (e) 문서 결함(설명 누락·오류) -> 문서를 고친다. (c) 호스트·모델 행동은 호스트 가이드의 알려진 제약으로 옮긴다 | Phase 4와 같은 기준으로 판단한다 |
| D27 | **버전 `0.1.0`**: `npm version 0.1.0 --no-git-tag-version`으로 `package.json`과 `package-lock.json`을 함께 바꾸고, `node tools/ns.ts port`로 lock·`PORTED_FROM.md`의 포크 버전을 갱신한 뒤 `npm run verify`(R3 포함)를 통과시킨다. 버전 올림은 릴리스 준비의 마지막 코드 변경으로, 다른 문서가 끝난 뒤 한 커밋으로 한다 | tech_stack 10장, Phase 1 D20, `docs/upstream-sync.md` 5장 |
| D28 | **`CHANGELOG.md` 형식**: Keep a Changelog 구조를 한국어로 쓴다. `## [Unreleased]`와 `## [0.1.0] - <날짜>`. 0.1.0 절은 원본 기준(v1.1.0, `bb72065`), 추가됨(변환 파이프라인, 호스트 어댑터 5개, 설치 수명주기, 검사 도구, 문서), 지원 호스트와 검증 범위(Tier 1 5화 완주, Oh My Pi·Antigravity 축약, 가이드 범위), 알려진 제약(호스트 가이드 링크), 원본 방법론 결함 후보(P6-T05) 순서. 이후 릴리스 규칙(원본 버전을 올려 포팅하면 minor 이상, tech_stack 10장)을 머리에 적는다. 비교 링크(원격 URL)는 두지 않는다 | 첫 릴리스라 P0 ~ P5 전체를 한 항목으로 요약한다. 원격은 범위 밖이다(Q9) |
| D29 | **커밋 단위**: 작업 ID마다 한 커밋 이상(`docs(P5-T02): ...`). 따라 하기 기록과 그로 인한 문서 수정은 `docs(P5-T01): ...`. 결함 수정은 `fix(P5-T01): ...`로 수정 파일·테스트와 함께 | Phase 1 ~ 4와 같다 |
| D33 | **로컬 병합과 태그 (Q9)**: 원격 PR과 PR 설명은 만들지 않는다. 사용자 승인 후 지금까지처럼 로컬에서 병합한다(`master`가 조상이면 fast-forward, 아니면 `--no-ff`). 병합 후 `master`의 병합 결과 커밋에 주석 태그 `v0.1.0`을 만든다(메시지: 버전, 원본 기준, `CHANGELOG.md` 0.1.0 절 요약). 릴리스 설명의 정본은 `CHANGELOG.md`다. roadmap P5-T06 산출물의 "`master` 병합 PR 설명"을 "로컬 병합과 태그 `v0.1.0`"으로 고친다(헌장 변경 M6) | 사용자 결정("로컬에 대한 git 처리만"). 태그는 `install.json`의 포크 버전과 저장소 커밋을 잇는 로컬 고정점이다 |

## 5. 사용자 결정 (2026-11-26)

| ID | 질문 | 결정 | 반영 |
|---|---|---|---|
| Q1 | 튜토리얼 따라 하기를 누가 어떻게 하는가 | 사용자가 별도 세션에서 직접 진행한다 | D13, D14, D31, plan 5.7·7·10 |
| Q2 | 튜토리얼 산출물 예시 | 추천안: P4 Pi L0 샌드박스 산출물 전체(설치 파일·원자료 로그 제외)를 `examples/mini-novel/tutorial-pi-L0/`에 사본으로 둔다 | 2.1, plan 1.5 |
| Q3 | `/ns-design-small`을 선택 단계로 둘까 | 추천안: 필수 단계로 안내하고 로드맵 문구를 고친다 | D7, plan 0.5 |
| Q4 | README 언어 배분 | 추천안: `README.md` 영어, `README_KO.md` 한국어 | D1, D21 |
| Q5 | clone 명령에 쓸 저장소 주소 | 사용자: "clone이 필요한가? 이 프로젝트의 publish는 수동으로 할 것이다." -> 답: 설치에는 저장소 사본만 필요하고 서브모듈도 필요 없다(3.1). 문서에 주소와 clone 명령을 쓰지 않고 하네스 경로 변수로 쓴다 | D30 (리뷰 대상), D7, D21, D23 |
| Q6 | 랜딩 페이지 | 추천안: 한국어·영어 전환, 외부 자원 없음, 파일만 만든다 | D23 |
| Q7 | Tier 2 가이드 범위 | 사용자: 시간 관계상 Tier 2는 Oh My Pi만 가이드한다 | D15, D16, 부록 A |
| Q8 | Pi 가이드의 MCP 서버 언급 | 추천안: 추천 없이 시험 기록으로 적고 주석을 고친다 | D32 |
| Q9 | 병합과 릴리스 표시 | 사용자: git 원격은 프로젝트 범위가 아니다. 로컬 git 처리만 한다 | D33, 2.2 |
| Q10 | 릴리스의 Tier 1 스모크 PASS 근거 | 추천안: P4 결과와 사용자의 따라 하기 결과로 판정하고, 렌더링이 바뀌면 Phase 4 Q11 (A) 재검증 | plan 12.3 |

## 6. 네트워크 사용

이 Phase의 기본 작업(문서 작성, 테스트, `ns` 명령, 로컬 사본)은 네트워크를 쓰지 않는다. 다음은 네트워크가 필요하며, Phase 4 requirements 5.2와 같은 절차(실행 직전 명령과 영향을 알리고 확인을 받는다)를 따른다.

| 사용 | 시점 | 비고 |
|---|---|---|
| 호스트 공식 설치 안내 URL 확인(Pi, Claude Code, Oh My Pi, Node.js) | plan 1.3 | 읽기만 한다. 확인하지 못한 URL은 문서에 쓰지 않고 호스트 이름만 적는다(D2) |
| `npm ci` | 깨끗한 사본 확인(V13.2) | 캐시가 있으면 `npm ci --prefer-offline --offline` |
| 튜토리얼 따라 하기의 모델 API 호출 | 사용자 세션 | 사용자가 실행한다(Q1). 에이전트는 호출하지 않는다 |
| 이 저장소의 원격 작업(push, PR, 원격 태그), 랜딩 페이지 공개 | - | 하지 않는다(2.2) |

## 7. 제약과 위험

| 위험 | 영향 | 대응 |
|---|---|---|
| 따라 하기 결과가 늦게 오거나 오지 않음 (사용자 세션, Q1) | 릴리스(DoD) 지연 | D31: README·랜딩 페이지를 먼저 진행한다. 릴리스 준비는 결과 반영 뒤에만 한다. 결과가 없으면 머지 판정 M3을 충족하지 못한 것으로 기록한다 |
| 따라 하기 결과가 문서 수정 근거로 부족함 (화면·시간 기록 누락) | 기대 화면 보정 불가 | 기록 양식을 짧게(단계당 4칸) 만들고, 소설 디렉토리 경로만 알려 주면 에이전트가 산출물과 검사 결과를 읽어 보완한다(D13) |
| 대화형과 print 모드의 차이 (P4 실측은 print 모드) | 기대 화면이 실제와 다름 | 기대 화면은 고정 문구와 생기는 파일 위주로 쓰고, 화면 배치는 따라 하기 결과로 보정한다 |
| 모델 출력의 비결정성 | 독자의 결과가 예시와 다름 | 예시는 "한 번 실행한 결과"라고 밝히고, 비교 기준은 파일 구조와 판정 기록(`verify-project`)이라고 적는다 |
| 서브모듈 없이 설치된다는 사실(3.1)이 실제와 다름 | D30의 문서가 틀림 | plan 1.4에서 서브모듈 없는 사본으로 `install`·`check --target`·`verify-project`를 실행해 확인한다. 실패하면 D30을 고쳐 다시 리뷰 받는다 |
| 호스트 버전이 바뀌어 가이드가 낡음 | 사용자 혼란 | 가이드마다 실측 버전과 날짜를 적는다 |
| 문서와 CLI·렌더링 문구의 어긋남 | 첫 단계에서 막힘(G6) | D3 ~ D6 테스트로 `npm run verify`가 잡는다 |
| 원본으로 오인 | 원본 저자와 사용자 혼란, 라이선스 고지 누락 | D22, D24. 출처 표기와 변경 고지를 README·랜딩·`NOTICE`에 둔다 |
| Antigravity·Generic 가이드가 없어 사용자가 정보를 못 찾음 (Q7) | 두 호스트 사용자의 혼란 | `docs/hosts/README.md` 표에서 실측 기록과 알려진 제약으로 링크한다(D15). 가이드 작성은 필요해지면 후속으로 한다 |
| 따라 하기 결함 수정이 렌더링을 바꿈 | P4 검증 무효 | D25: 사용자 확인 + Phase 4 Q11 (A) 재검증 |
| 버전 올림 후 기존 설치본(P4 샌드박스, `_smoke/`)의 `check --target`이 버전 차이 경고 | 혼동 | Phase 4 D5대로 WARN·SKIP이 정상이다 |

## 부록 A. 알려진 제약의 배정 (D17)

| ID | 출처 | 내용 요약 | 배정 |
|---|---|---|---|
| P3-3 | smoke-results 결함 목록 | Pi L0 오케스트레이터가 L0 알림을 자주 건너뛰거나 바꿔 말함 | `pi.md` 능력 수준·알려진 제약, 튜토리얼 FAQ |
| PL0-2 | 같음 | L0에서 회차가 거듭되면 역할 파일 재읽기·시작 선언 누락. 회차 단위 세션 분리 권장 | `pi.md`, 튜토리얼 FAQ |
| PL2-1 | 같음 | Pi L2: provider가 여럿이면 `--model <provider>/<id>` 필요 | `pi.md` L2 절 |
| PL2-2 | 같음 | 신뢰 전 `/ns-*` 입력이 평문으로 전달되어 하네스 밖에서 진행될 수 있음 | `pi.md` 처음 실행, 튜토리얼 FAQ |
| PL2-3 | 같음 | `duckduckgo-mcp-server` 검색 대부분 봇 차단, 조회 도구로 우회 | `pi.md` 웹 리서치 (D32) |
| PL2-4 | 같음 | Pi L2 오케스트레이터가 가제·컨셉 확인을 건너뜀 | `pi.md` L2 절 |
| smoke 3.6 #5 | smoke-results 3.6 | Pi L2 오케스트레이터가 `/tmp`에 보조 스크립트를 만듦 | `pi.md` L2 절 |
| smoke 3.6 #6 | smoke-results 3.6, `docs/smoke/pi.md` 4장 | Pi 프로세스 제목이 `pi`라 명령줄로 못 찾음. 중단은 pid·`lsof -d cwd` | `pi.md` L2 절·문제 해결 |
| CC-2 | 같음 | Claude Code가 리서치 `search-only` 알림을 자주 건너뜀. 모드 확인은 `_status.md` | `claude-code.md` 웹 리서치 |
| 1.6 #7 | smoke-results 1.6 | Claude Code 2.1.330은 병렬 Agent 호출을 자동 백그라운드로 돌리고 완료 알림으로 이어 감(결과 같음) | `claude-code.md` 능력 수준 |
| 1.6 #6 | smoke-results 1.6 | Claude Code 오케스트레이터 진행 문구가 영어로 바뀔 때가 있음 | `claude-code.md` 알려진 제약 (결함 아님, 참고) |
| O1 | smoke-results 4장 | Oh My Pi 19.1.1 `/ns-` 12개, 중복 없음 (P3 우려 해소) | `oh-my-pi.md` 처음 실행 |
| AG-1 | 같음 | Antigravity create가 `.design-hashes`를 루트에 다른 형식으로 씀 | `docs/hosts/README.md` Antigravity 행 링크 (가이드 없음, Q7) |
| AG-2, A2 | 같음, smoke-results 5장 | 웹 조회 매핑 수정(재검증 안 함), 별칭 스킬 선택 구별 불가(결과 같음) | 같은 행의 실측 기록 링크로 갈음 |
| PL0-1, PL0-3 | 같음 | 원본 방법론 결함 후보(윤문 분량 기준, REWRITE 절차 순서) | 호스트 무관: 튜토리얼 FAQ(PL0-1), `CHANGELOG.md` 알려진 제약. P6-T05 |
| R-10, R-11 | upstream-rehearsal 3장 | 조건부 골든 그룹, 블록 경계 줄 제약 | `docs/upstream-sync.md` 알려진 제약 (유지보수자용) |

## 부록 B. 튜토리얼 목차 초안 (D7)

```
# 5화 미니 소설 튜토리얼 (Pi)
0. 이 튜토리얼로 만드는 것 (결과물, 걸리는 시간·비용, 단계 지도)
1. 사전 준비 (Node.js 22.18+, Pi 설치·로그인 pi auth, 하네스 저장소 사본, 터미널 기초)
2. 하네스 위치 확인 (NS 변수, node "$NS/tools/ns.ts" --help)
3. 소설 디렉토리 만들고 설치 (ns install --host pi --target, 생기는 파일, ns check --target)
4. Pi 실행과 프로젝트 신뢰 (신뢰 화면, /ns- 12개 확인, 신뢰 없이 한 번만: pi -a)
5. 기획: /ns-propose (가제 확인, 리서치 질문 -> 2번, 자료 준비와 "완료", 기획안 선택, 제안서)
6. 큰 설계: /ns-design-big (컨셉 확인, 자료, L0 역할 선언 보는 법, design/ 3종, novel-config.md)
7. novel-config.md 검토 (검토 포인트 3개)
8. WRITING_RULES.md 채우기 (무엇을 적는가, 비워 두면 생기는 일)
9. 작은 설계: /ns-design-small (EP001~EP025, 아크 개요 확인, 세부 문서 2종)
10. 집필: /ns-create EP001-EP005 (범위 필수, 진행 보는 법, 판정 기록 create-plan.md)
11. 윤문: /ns-polish (fix_plan.md, 판정)
12. 결과 확인 (파일 지도, ns verify-project, 예시와 비교)
13. 다음 단계 (6화 이후 집필, 설정 변경과 /ns-rewrite, 하네스 업데이트·제거)
14. 자주 막히는 지점 (FAQ, D12)
부록: 단계별 실측 시간·비용, 고정 문구 모음
```
