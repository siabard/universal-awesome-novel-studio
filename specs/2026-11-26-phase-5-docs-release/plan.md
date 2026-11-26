# Phase 5 Plan — 문서, 튜토리얼, 릴리스 (Docs & Release)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P5](../roadmap.md#p5-문서-튜토리얼-릴리스-docs--release)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `docs(P5-T02): add Pi host guide`).
> `Dn`은 requirements.md 4.2의 결정, `Qn`은 5장의 사용자 결정이다. 2026-11-26 답변(Q1 ~ Q10)을 반영했다. D30 ~ D33은 답변에서 나온 결정이다.

## 실행 순서와 의존 관계

```
0 사전 작업 (답변 반영, 리뷰, 헌장 반영, 착수 지시)
        |
        v
1 사실 확인 (호스트 버전·명령, 서브모듈 없는 설치, 튜토리얼 예시 사본)
        |
        v
2 문서 검사 테스트 (D3 ~ D6, 기존 문서 링크 정리)
        |
        +------------------------+------------------------+
        v                        v                        v
3 원본 업데이트 가이드      4 호스트 가이드 (T02)     5 튜토리얼 (T01)
  확정 (T03)                     |                        |
        |                        +-----------+------------+
        |                                    v
        |                        6 중간 리뷰 1 (문서 확정)
        |                                    |
        |                                    v
        |                        7 튜토리얼 인계 -----------> [사용자: 별도 세션에서 따라 하기]
        |                                    |                              |
        |                                    v                              |
        |                        8 README (T04) -> 9 랜딩 페이지 (T05)      |
        |                                    |                              |
        |                                    v                              v
        +----------------------> 10 따라 하기 결과 반영과 수정 루프 (T01) <--+
                                             |
                                             v
                                 11 중간 리뷰 2 (README, 랜딩, 튜토리얼 최종)
                                             |
                                             v
                                 12 릴리스 준비 (T06: CHANGELOG, 0.1.0)
                                             |
                                             v
                                 13 마무리 (Exit, 로컬 병합, 태그)
```

- 문서 검사 테스트(2)를 먼저 만든다. 이후 쓰는 모든 문서가 처음부터 `npm run verify`의 검사를 받는다.
- 원본 업데이트 가이드(3)는 다른 문서와 독립이다.
- 튜토리얼과 호스트 가이드는 서로 링크하므로 함께 쓰고 중간 리뷰 1에서 함께 확정한다. 확정한 튜토리얼을 사용자에게 넘긴다(7). 사용자의 따라 하기는 에이전트 작업과 별개로 진행된다(Q1, D31).
- 따라 하기 결과를 기다리는 동안 README와 랜딩 페이지(8, 9)를 진행한다. 결과가 오면 10에서 반영한다. 8·9가 끝나기 전에 결과가 오면 10을 먼저 해도 된다.
- 릴리스 준비(12)는 따라 하기 결과 반영(10)과 중간 리뷰 2(11)가 끝난 뒤에만 한다. 버전 올림은 `ns port`를 다시 돌려야 하므로 다른 변경과 섞지 않는다.
- git은 로컬에서만 다룬다(Q9). 원격 추가, push, PR은 하지 않는다.

## 0. 사전 작업

- [x] 0.1 `master`(`04e4da6`)에서 `feature/phase-5-docs-release` 브랜치를 만든다
- [x] 0.2 `specs/2026-11-26-phase-5-docs-release/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 Q1 ~ Q10의 답을 requirements.md 5장에 반영하고 D 항목, 이 계획, validation을 고친다 (2026-11-26. Q1·Q5·Q7·Q9가 추천안과 달라 D13·D14·D15·D16·D21·D23·D28과 부록 A·B를 고치고 D30 ~ D33을 더했다)
- [x] 0.4 문서(requirements, plan, validation) 리뷰를 마치고 지적 사항을 반영한다. 특히 D30(Q5 답의 해석: 문서에 clone·주소 없음, 서브모듈은 설치에 불필요) (2026-11-26 사용자 "다음 단계로 이행하라", 지적 사항 없음)
- [x] 0.5 헌장을 고친다. 헌장 변경이므로 머지 판정 M6 대상이다
  - roadmap P5-T01 내용: "`git clone --recurse-submodules`"를 "하네스 저장소 사본 위치 확인(D30)"으로, "(선택) `/ns-design-small`"을 "`/ns-design-small EP001-EP025`(원본 권장, 건너뛰면 품질 저하 경고)"로(Q3). DoD의 "직접 따라 해서 확인"에 "사용자가 별도 세션에서"를 더한다(Q1)
  - roadmap P5-T02: 산출물을 `docs/hosts/{README,claude-code,pi,oh-my-pi}.md`로, Antigravity·Generic은 비교 표 안내만(Q7). DoD의 AG-1은 비교 표의 Antigravity 행 링크로
  - roadmap P5-T04 DoD: "설치 방법(`git clone --recurse-submodules` + `ns install`)"을 "설치 방법(하네스 저장소 사본 + `ns install`, 서브모듈은 개발·원본 갱신에만)"으로(D30). 언어 배분(Q4)
  - roadmap P5-T05 DoD: 한국어·영어 전환, 외부 자원 없음, 공개는 범위 밖(Q6)
  - roadmap P5-T06 산출물: "`master` 병합 PR 설명"을 "로컬 병합과 주석 태그 `v0.1.0`"으로(Q9, D33)
  - tech_stack 1장 설치·배포 행과 6장: 설치에는 서브모듈이 필요 없다는 문장(plan 1.4 확인 뒤 확정, 그룹 1에서 반영)
  - tech_stack 3장 레이아웃: `docs/`의 구성(`tutorial/`, `hosts/`, `smoke/`, `upstream-sync.md`), `CHANGELOG.md`, `examples/mini-novel/tutorial-pi-L0/`
  - tech_stack 9장: 문서 검사 테스트(D3 ~ D6)가 `npm test`에 들어간다는 문장
  - mission과 ADR은 바꾸지 않는다. mission 6장 "배포는 `git clone` + 설치 스크립트만 지원한다"는 배포 모델(git 저장소)을 말하므로 D30과 충돌하지 않는다. ADR-0005의 "README 이전 안내(P5-T03)" 표기는 상태 줄 외에는 고치지 않는 규칙에 따라 그대로 두고 requirements 3.2에 담당 변경을 적어 두었다
- [x] 0.6 사용자의 착수 지시를 받는다 (2026-11-26 "다음 단계로 이행하라")
  - 0.5 반영 (2026-11-26): roadmap P5-T01 ~ T06 문구(D30, Q1, Q3, Q4, Q6, Q7, Q9), tech_stack 3장(`docs/`, `tutorial-pi-L0/`, `CHANGELOG.md`, README 언어), 9장(문서 검사 테스트). 1·6장 서브모듈 문장은 그룹 1

## 1. 사실 확인

- [x] 1.1 실측 자료 정리: smoke-results 2장(Pi L0)·4장(Oh My Pi)·결함 목록, `docs/smoke/{pi,claude-code,oh-my-pi}.md`, ADR-0015에서 튜토리얼·가이드에 쓸 사실을 requirements 3.3과 부록 A 기준으로 추린다. 고정 문구는 `templates/render/`·`protocol/`의 현재 원문을 그대로 모은다(L0 알림, 역할 시작·종료 선언, `[진행]` 안내, 리서치 질문·안내·알림, 모델 미지정 알림)
- [x] 1.2 하네스 명령 확인: `node tools/ns.ts --help`와 각 명령의 옵션, `ns hosts` 출력. 문서에 쓸 명령 예를 모은다
- [x] 1.3 호스트 확인 (로컬, 가이드 대상 3개): `claude --version`, `pi --version`, `omp --version`과 이 하네스가 쓰는 서브커맨드의 `--help`(`pi auth`, `pi mcp add`, `pi --list-models`, `claude mcp add`, Oh My Pi의 MCP 관련 명령). P4와 버전이 다르면 기록한다. 공식 설치 안내 URL은 requirements 6장 절차로 확인을 받고 읽기만 한다. 확인하지 못한 URL은 쓰지 않는다(D2)
- [x] 1.4 서브모듈·의존 없는 설치 확인 (D30, D7): 이 저장소를 로컬 경로에서 서브모듈 없이 복제(`git clone <이 작업 디렉토리> /tmp/ns-p5-nosub`, `git submodule update`를 하지 않음)하고 `upstream/awesome-novel-studio/`가 비어 있음과 `node_modules`가 없음을 확인한다. 그 사본으로 `install --host pi --target /tmp/ns-p5-nosub-novel`, `check --target`, `verify-project examples/mini-novel/_baseline/claude-code`, `build --host <h>` 5개를 실행한다. 같은 사본에서 `ns port --dry-run`·`ns check`가 서브모듈이 없다고 알리는지도 본다(유지보수 명령은 서브모듈이 필요하다는 문서 문장의 근거). 결과가 3.1과 다르면 D30을 고쳐 다시 리뷰를 받는다
- [x] 1.5 튜토리얼 예시 사본 (Q2): `~/novels/ns-sandbox/p4/pi-L0/`에서 `_logs/`와 설치 파일(`.novel-studio/`, `.pi/`, `AGENTS.md`)을 빼고 `examples/mini-novel/tutorial-pi-L0/`로 복사한다. 설치가 만든 `AGENTS.md`·`WRITING_RULES.md`는 두되 README에 설치 파일이라고 적는다. `MANIFEST.md`(경로·크기·sha256, 원본 샌드박스·하네스 커밋 `ef2286f`·실행 날짜 2026-11-23)와 `README.md`("한 번 실행한 결과이며 비교 기준은 구조와 판정 기록", "리서치 파일은 기준선 작품용 자료를 넣은 것") 를 둔다. 사본이 샌드박스와 해시가 같은지 확인한다. `examples/mini-novel/README.md` 구성 표에 행을 더한다
- [x] 1.6 검증 V1을 수행하고 커밋한다 (`docs(P5-T01): add Pi L0 tutorial example outputs`)
  - 구현 메모 (2026-11-26): (1) 1.3은 로컬 확인만 했다(Claude Code 2.1.331로 P4 2.1.330에서 바뀜, Pi 1.5.2, Oh My Pi 19.1.1 같음. `pi auth`, `pi mcp add`, `pi --list-models`, `pi --thinking` 값, `claude mcp add`, `omp` 서브커맨드 확인). 공식 설치 안내 URL 확인(네트워크)은 확인 요청에 답이 없어 하지 않았고, 문서는 URL 없이 호스트 이름만 둔다(V1.3) (2) 1.4: 서브모듈·`node_modules` 없는 사본에서 `install`·`check --target`(PASS 8)·`verify-project`(기준선 PASS 17)·`build` 5개 모두 0. `port --dry-run`·`check`는 "원본이 초기화되지 않았다 ... 'git submodule update --init'"로 실패. tech_stack 1·6장에 반영 (3) 1.5: `AGENTS.md`(설치 블록)는 빼고 `WRITING_RULES.md`(빈 템플릿)는 넣었다. 빼면 V-C5가 FAIL이고, 사용자가 채우는 파일이라 예시에 있어야 한다. 사본 126개, 1.5MB. 설치 파일이 없어 자동 판별은 `upstream`(V-J4 FAIL)이므로 README에 `--profile ported`를 적었다 (4) 튜토리얼 링크는 문서가 생기는 그룹 5에서 건다

## 2. 문서 검사 테스트 (공통)

- [x] 2.1 `tools/test/docs-links.test.ts` (D3): 마크다운·HTML 상대 링크 추출(코드 펜스·인라인 코드 제외), 파일 존재, 제목 앵커(GitHub 방식 슬러그: 소문자, 문장부호 제거, 공백 -> `-`, 같은 제목은 `-1` 접미), 제외 경로. 실패 메시지는 `파일:줄 링크 -> 이유`
- [x] 2.2 같은 파일 또는 `tools/test/user-docs.test.ts`에 명령 표기 검사(D4), 명령 대응표·호스트 표 대조(D6)를 둔다. 대상 문서 목록은 각 문서를 만드는 그룹에서 더한다. 목록에 있는 문서가 없으면 실패한다(문서를 빼먹지 않게)
- [x] 2.3 기존 문서 링크 정리: 2.1을 지금 저장소에 돌려 깨진 링크를 고친다. `specs/` 이전 Phase 문서는 링크 대상만 고치고 내용은 바꾸지 않는다. 고칠 수 없는 경우(삭제된 파일을 가리키는 역사적 기록)는 제외 목록에 사유와 함께 넣는다
- [x] 2.4 고정 문구 대조(D5): `tools/test/smoke-docs.test.ts`의 대조 대상에 사용자 문서를 더할 수 있게 구조를 정리한다(대상 목록과 문구 블록 이름). 실제 대상 추가는 4·5에서 한다
- [x] 2.5 위반 픽스처 테스트: 깨진 파일 링크, 없는 앵커, 모르는 `ns` 명령·옵션, 접두사 없는 명령, 대응표 행 누락이 각각 실패하는지 임시 디렉토리로 확인한다
- [x] 2.6 검증 V2를 수행하고 커밋한다 (`test(P5-T06): add document link and command checks`)
  - 구현 메모 (2026-11-26): (1) 검사 함수는 `tools/test/doc-lint.ts`(테스트 전용), 테스트는 `docs-links.test.ts`(링크·앵커, 146개 파일)와 `user-docs.test.ts`(ns 명령·옵션, `/ns-*` 이름, 명령 대응표·호스트 표). CLI 명령·옵션은 `main(['--help'])` 출력에서 읽어 `tools/ns.ts`를 고치지 않았다 (2) 2.3: 기존 문서에 깨진 링크가 없어(이전 Phase의 C2 손 확인) 고친 곳·제외 목록 없음 (3) 2.4: `smoke-docs.test.ts`에 대상 목록 `PHRASE_DOC_DIRS`(`docs/smoke`, `docs/tutorial`, `docs/hosts`)와 `PHRASE_DOC_FILES`를 두었다 (4) 표 대조 대상 목록(`COMMAND_TABLE_DOCS`, `HOST_TABLE_DOCS`)은 비어 있고 그룹 4·8에서 더한다

## 3. 원본 업데이트 가이드 확정 (P5-T03)

- [x] 3.1 `docs/upstream-sync.md`를 D19 구성으로 고친다: 상태 줄 "확정", 0장에 서브모듈 초기화 절(사본에 서브모듈이 비어 있으면 `git submodule update --init`, 로컬 경로 원본이면 `git -c protocol.file.allow=always submodule update --init`, `npm ci`), 2장을 실패 유형 4종 절 + "그 밖의 보고" 절로 재구성(보고 예, 원인, 처리 순서, 명령, 리허설 단계 링크), "알려진 제약" 절(R-10, R-11), 부록(리허설 13단계 요약 링크, 실제 원본 확인 2026-11-23 새 커밋 없음). 1장의 원본 `fetch`는 서브모듈(원본 저장소)의 원격이므로 그대로 둔다
- [x] 3.2 보고 예 문구가 현재 `ns port` 출력과 같은지 확인한다: 리허설 픽스처 테스트(`upstream-next.test.ts`)의 기대 메시지와 대조한다
- [x] 3.3 tech_stack 8장 요약과 단계가 어긋나지 않는지 대조한다(D20). 어긋나면 8장을 고치고 M6에 기록한다
- [x] 3.4 문서 검사 대상에 넣는다(D4)
- [x] 3.5 검증 V3을 수행하고 커밋한다 (`docs(P5-T03): finalize upstream sync guide`)
  - 구현 메모 (2026-11-26): (1) 2장을 네 유형 절(2.1 새 스킬·에이전트, 2.2 변환 불가 패턴, 2.3 낡은 오버레이, 2.4 남은 금지 토큰)과 2.5 그 밖의 보고로 나누고, 리허설에서 편했던 처리 순서를 머리에 적었다 (2) 보고 예는 `upstream-next.test.ts`의 기대 메시지(`OVERLAY_DRIFT`, `NEW_CALL`, `NEW_ROOT`, `NEW_FILE`, `UNREGISTERED`)와 `postcheck.ts`의 금지 토큰 형식에서 옮겼다 (3) 새로 더한 것: 0.1 서브모듈·개발 의존 절(plan 1.4 실측 문구), 4장 알려진 제약(R-10, R-11), 부록 A, 감시값 표의 `user-docs.test.ts` 행, 6장의 README·`npm version`·CHANGELOG (4) tech_stack 8장 머리와 2·5번에 0단계, README 대응표, 함께 묶을 파일을 더했다 (M6)

## 4. 호스트 가이드 (P5-T02)

- [x] 4.1 `docs/hosts/pi.md` (D16, D18, D32): 요약 표, 설치(L0 기본, L2 선택), 처음 실행(신뢰 화면, `pi -a`, PL2-2), 능력 수준과 저하 동작(L0 알림 원문, 역할 선언, P3-3·PL0-2, 회차 단위 세션), L2 절(전제, PL2-1, PL2-4, `/tmp` 스크립트, 중단 방법), 웹 리서치(질문 원문과 세 선택지, 수동 리서치 자료 넣는 법, MCP 등록 CLI, 시험 기록과 PL2-3), 업데이트·제거·전환, 알려진 제약 표, 문제 해결
- [x] 4.2 `docs/hosts/claude-code.md`: 설치(`CLAUDE.md` 블록과 `@AGENTS.md`, 기존 `CLAUDE.md` 규칙이 있으면 `WRITING_RULES.md`를 만들지 않음 ADR-0013), 명령(스킬 이름 + 별칭 명령 파일), L2 실행 방식(범용 서브에이전트 + 역할 파일, ADR-0014)과 1.6 #7 자동 백그라운드, 웹 리서치(`search-only`, CC-2, 모드 확인 `_status.md`), MCP 등록(`claude mcp add`), 알려진 제약(1.6 #6 포함)
- [x] 4.3 `docs/hosts/oh-my-pi.md` (D16): 검증 범위(축약 스모크: 기획 + 1화 집필·윤문, smoke-results 4장)를 맨 앞에. `.omp/`(`.pi/`를 읽지 않음), 명령 파일 `.omp/prompts/`, `task` 병렬(기본 에이전트, `agent` 생략), 내장 `web_search`(MCP 불필요), O1(`/ns-` 12개, 중복 없음), 실행 방식(P4: Claude 공급자, `--auto-approve`)
- [x] 4.4 `docs/hosts/README.md` (D15): 호스트 선택 안내(처음이면 Pi L0 또는 Claude Code), 비교 표(D6 대조, "가이드" 열), 가이드 링크 3개. Antigravity 행: 가이드 없음, `ns install --host antigravity`로 설치 가능, 실측 기록(smoke-results 5장, `docs/smoke/antigravity.md`), AG-1 링크. Generic 행: 가이드 없음, Tier 3 동작 보장 없음, `.agents/skills/`, 자연어 요청
- [x] 4.5 `hosts/pi/mcp-install.md` 머리 주석을 고친다(D32). `ns build --host pi`로 주석이 설치본에 들어가는지 확인하고, 들어가면 D25 절차(사용자 확인, 재검증 판단)를 따른다. 렌더링 스냅샷이 바뀌면 같은 커밋에서 갱신한다
- [x] 4.6 부록 A의 모든 ID가 배정된 문서에 있는지 확인한다(테스트로 고정: ID 목록과 문서 본문 대조)
- [x] 4.7 문서 검사 대상(D4 ~ D6)에 넣는다
- [x] 4.8 검증 V4를 수행하고 커밋한다 (`docs(P5-T02): add host guides`)
  - 구현 메모 (2026-11-26): (1) 4.5: `mcp-install.md` 머리 주석은 렌더링에서 지워져 설치본에 들어가지 않는다(`ns build --host pi`로 확인). 같은 낡은 문장이 있던 Claude Code·Oh My Pi 조각의 주석도 함께 고쳤다. 설치본 무변경이라 D25 확인 대상 아님 (2) Claude Code `uninstall`이 `CLAUDE.md`에서 블록만 지우고 블록뿐인 파일은 지우는 것을 임시 디렉토리에서 확인해 가이드에 적었다 (3) Oh My Pi의 MCP CLI 등록은 19.1.1에서도 미확인(`omp --help`에 `mcp` 없음). 가이드에 미확인으로 적었다 (4) 4.6 ID 대조는 `user-docs.test.ts`의 `KNOWN_LIMITATIONS` (5) 그룹 4와 5는 서로 링크하므로 두 그룹을 다 쓴 상태에서 `npm run verify`를 돌리고 연달아 커밋했다

## 5. 튜토리얼 (P5-T01)

- [x] 5.1 `docs/tutorial/mini-novel-5ep.md`를 부록 B 목차와 D8 단계 형식으로 쓴다. 하네스 위치는 `NS` 변수(D30), 입력은 골든 시나리오(D9), 리서치는 2번(D10), 모델·비용 안내(D11), 작은 설계는 필수 단계(Q3)
- [x] 5.2 리서치 자료 준비 절: 안내 문구의 카테고리별 파일 이름, 단계별로 필요한 카테고리(기획 R1·R2·R5, 큰 설계 R3·R4·R5·R6, 작은 설계 R7·R8, scenario.md 5장), 카테고리마다 적을 내용은 `.novel-studio/agents/domain-researcher.md`의 정의를 보라고 안내. 다른 작품 자료를 쓰지 말라는 주의(smoke-results 2.6 #3). 형식 예시로 기준선 `_baseline/claude-code/_workspace/00_research/`(원본 하네스가 웹 리서치로 만든 자료. P4 Pi L0 실행과 예시 사본의 리서치 파일도 이 자료다)를 링크하되 "다른 작품용 자료이므로 그대로 쓰지 말고 형식만 참고"라고 적는다
- [x] 5.3 `WRITING_RULES.md` 절: 템플릿(`templates/WRITING_RULES.md`)의 항목별로 무엇을 적는지, 비워 두면 집필·윤문 역할이 반복해 알린다는 점(smoke-results 1.6 #5)
- [x] 5.4 FAQ(D12)와 부록(실측 시간·비용 표, 고정 문구 모음)
- [x] 5.5 산출물 예시 링크(Q2): 단계마다 생기는 파일을 `examples/mini-novel/tutorial-pi-L0/`의 같은 경로에 연결한다
- [x] 5.6 문서 검사 대상(D4 ~ D6)과 고정 문구 대조(D5)에 넣는다
- [x] 5.7 명령 사전 확인 (D13 (1)): 튜토리얼 2 ~ 4장과 12장의 LLM을 쓰지 않는 명령(`--help`, `install`, `check --target`, `verify-project`)을 임시 디렉토리(`/tmp/ns-p5-tutorial-precheck/`)에서 문서에 적힌 그대로 실행해 종료 코드와 출력이 문서의 기대와 같은지 확인한다. `verify-project`는 예시 사본으로 확인한다. 결과를 기록 양식의 "사전 확인" 절에 적는다
- [x] 5.8 따라 하기 기록 양식 `specs/audit/tutorial-run.md` (D13 (2), D14): 권장 환경, 환경 기록 칸(호스트·모델·하네스 커밋·문서 커밋), 단계별 표(문서대로 했나 / 문서와 다른 화면 / 막힌 곳 / 걸린 시간), 검사 출력 붙일 자리, 메모. 사용자가 양식 없이 메모와 소설 디렉토리 경로만 전해도 된다고 적는다
- [x] 5.9 검증 V5를 수행하고 커밋한다 (`docs(P5-T01): add 5-episode tutorial`)
  - 구현 메모 (2026-11-26): (1) 5.7 사전 확인에서 도구 결함 T-1(하네스 경로가 심볼릭 링크를 지나면 `ns`가 아무것도 하지 않고 0으로 끝남)을 찾아 `tools/ns.ts`를 고쳤다(`fix(P5-T01)`, 테스트 포함, 렌더링 무변경). 기록: `specs/audit/tutorial-run.md` 1.1 (2) FAQ 3(대화형 중단 방법)은 따라 하기 결과로 채울 자리로 두었다 (3) 튜토리얼 예시 README의 튜토리얼 링크를 이때 걸었다

## 6. 중간 리뷰 1: 문서 확정

- [x] 6.1 사용자에게 보고: 튜토리얼, 호스트 가이드 3개 + 비교 표, 확정한 원본 업데이트 가이드, 명령 사전 확인 결과, 따라 하기 기록 양식, 참고 시간·비용(P4 실측)
- [x] 6.2 리뷰 결과를 반영한다 (2026-11-26 사용자 "확인했다", 지적 사항 없음. 공식 설치 안내 URL 확인(네트워크)은 답이 없어 하지 않았다. 문서는 URL 없이 호스트 이름만 둔다)

## 7. 튜토리얼 인계

- [x] 7.1 따라 하기에 쓸 튜토리얼 커밋을 정해 사용자에게 알린다(커밋 해시, 튜토리얼 경로, 기록 양식 경로, 결과를 전하는 방법: 채운 양식 또는 메모 + 소설 디렉토리 경로)
- [x] 7.2 사용자가 별도 세션에서 따라 하기를 진행한다(Q1). 에이전트는 참여하지 않고 8·9를 진행한다

## 8. README (P5-T04)

- [x] 8.1 `README_KO.md`를 D21 구성으로 쓴다(지원 호스트 표, 명령 대응표, 빠른 시작, 이전 안내, 저장소 구조, 원본 추종, 개발, 문서 목록, 출처와 라이선스). 빠른 시작은 D30 방식(저장소 주소·clone 명령 없음)
- [x] 8.2 `README.md`를 같은 절 구성의 영어판으로 쓴다(Q4). 사용 문서와 하네스 본문이 한국어라는 안내를 넣는다
- [x] 8.3 원본으로 오인되지 않게(D22): 제목·첫 문단의 비공식 표기와 원본 링크, 원본 성과 주장 미포함을 확인한다
- [x] 8.4 `NOTICE`가 README의 출처 표기와 맞는지 확인한다(내용 변경은 D24 랜딩 페이지에서 필요할 때만)
- [x] 8.5 문서 검사 대상(D4, D6)에 넣는다
- [x] 8.6 검증 V8을 수행하고 커밋한다 (`docs(P5-T04): rewrite README as port project overview`)
  - 구현 메모 (2026-11-26): (1) 윤문 축 수는 원본 README·mission의 "16축"(12축 진단 + ALIVE 4축, `core/skills/polish/SKILL.md`)으로 썼고 튜토리얼 11장의 "12축 진단"도 같은 표현으로 고쳤다 (2) 문서 표의 `CHANGELOG.md` 행은 파일이 생기는 그룹 12에서 더한다 (3) 명령 대응표·호스트 표는 두 README 모두 `user-docs.test.ts` 대조 대상 (4) `NOTICE`는 README 출처 표기와 같아 바꾸지 않았다

## 9. 랜딩 페이지 (P5-T05)

- [x] 9.1 `index.html`을 D23·D24로 쓴다: 소개(비공식 포팅), 원본 방법론 보존 요약, 지원 호스트, 설치 3단계(D30 방식), 명령 대응 일부, 문서 링크, 원본 출처와 라이선스. 한국어·영어 전환은 인라인 스크립트로 최소한만 쓴다
- [x] 9.2 원본 디자인 참고 범위 확인(D24): 강조색·제목 표기 변경, 원본 문구·성과 주장·OG 메타 미포함. 원본 CSS를 옮겨 썼으면 파일 머리 주석과 `NOTICE`에 변경 고지를 더한다
- [x] 9.3 외부 자원 검사(D23): `index.html`의 `src`·`href`·`@import`·`url(` 중 외부 주소는 원본 저장소 링크 같은 `<a href>`뿐이다. 테스트로 고정한다(D3 테스트에 더한다)
- [x] 9.4 로컬 확인: 브라우저로 파일을 직접 열어 보는 확인은 사용자에게 요청한다(레이아웃, 언어 전환, 좁은 화면). 에이전트는 링크·앵커·외부 자원 검사만 자동으로 한다
- [x] 9.5 검증 V9를 수행하고 커밋한다 (`docs(P5-T05): add landing page`)
  - 구현 메모 (2026-11-26): (1) CSS는 새로 썼다(원본 CSS를 옮기지 않음). 원본 랜딩의 구성(어두운 바탕, 섹션 태그, 카드)을 참고했다는 사실은 파일 머리 주석에 적었고, CSS를 옮기지 않았으므로 `NOTICE`는 바꾸지 않았다(D24) (2) 강조색은 청록(`#2dd4bf`, 원본은 호박색), 제목에 "비공식 포팅", 첫 화면에 원본 저자의 프로젝트가 아니라는 안내 (3) 언어 전환은 `data-lang` 속성과 인라인 스크립트(브라우저 언어 기본, 선택은 localStorage). 스크립트 없이도 한국어로 보인다 (4) 외부 자원 검사와 원본 주장·OG 메타 부재를 `docs-links.test.ts`에 고정 (5) 9.4 브라우저 확인은 중간 리뷰 2에서 요청

## 10. 따라 하기 결과 반영과 수정 루프 (P5-T01)

- [x] 10.1 사용자에게서 결과(채운 기록 양식 또는 메모, 소설 디렉토리 경로)를 받는다
- [x] 10.2 기록 정리: `specs/audit/tutorial-run.md`에 사용자의 결과를 정리한다. 소설 디렉토리 경로를 받았으면 `node tools/ns.ts check --target <dir>`, `node tools/ns.ts verify-project <dir>`를 읽기 전용 검사로 실행해 출력을 붙인다(그 디렉토리에 쓰지 않는다)
- [x] 10.3 결함 분류와 수정(D26): 문서 결함은 고치고 해당 단계 기록에 "고친 문서 줄"을 적는다. 렌더링 결함이면 D25 절차(사용자 확인 -> 수정 -> Phase 4 Q11 (A) 재검증). 호스트·모델 행동은 Pi 가이드 알려진 제약으로 옮긴다
- [x] 10.4 기대 화면과 시간을 실제 결과로 보정한다(화면 배치, 질문 순서, 대화형 중단 키, 걸린 시간). 고정 문구 인용은 바꾸지 않는다(D5). README·랜딩 페이지에 같은 사실이 있으면 함께 고친다(D31)
- [x] 10.5 문서를 크게 고쳐 다시 따라 해 볼 필요가 있으면 사용자에게 범위(고친 단계부터)를 제안하고 결정을 받는다. 다시 하면 그 결과도 같은 기록에 더한다
- [x] 10.6 검증 V10을 수행하고 커밋한다 (`docs(P5-T01): record tutorial run and fix tutorial`)
  - 구현 메모 (2026-11-26): (1) 결과는 경로 없이 "모두 돌렸다"로 받아, 설치 기록이 있는 새 디렉토리(`~/tmp/tutorial`)를 찾아 읽기 전용으로 검사했다. 화면·시간은 사용자 허락("3-5는 알아서 채워라")으로 Pi 세션 기록에서 채웠다 (2) Pi가 따라 하기 직전에 1.6.1로 스스로 업데이트했다(T-6). 문서의 명령은 1.6.1 `--help`로 다시 확인했다 (3) 결함 7건: 도구 1(T-1, 이미 수정), 문서 4(T-2 ~ T-5), 호스트 1(T-6), 기존 제약 1(T-7). 렌더링 변경 없음 -> D25 확인·재검증 불필요, 다시 따라 하기 불필요 (4) README·랜딩에는 고칠 같은 사실이 없었다

## 11. 중간 리뷰 2: README, 랜딩 페이지, 튜토리얼 최종

- [x] 11.1 사용자에게 보고: README 두 벌, `index.html`(로컬에서 여는 방법), `NOTICE` 변경 여부, 따라 하기 결과 반영 내용
- [x] 11.2 리뷰 결과를 반영한다 (2026-11-26 사용자 "확인완료했다": README 두 벌, 랜딩 페이지 브라우저 확인(9.4), 튜토리얼 보정. 지적 사항 없음)

## 12. 릴리스 준비 (P5-T06)

- [x] 12.1 `CHANGELOG.md` (D28): `[Unreleased]`, `[0.1.0] - <날짜>`. 원본 기준, 추가됨, 지원 호스트와 검증 범위, 알려진 제약(호스트 가이드 링크), 원본 방법론 결함 후보(PL0-1, PL0-3 -> P6-T05)
- [x] 12.2 버전 올림 (D27): `npm version 0.1.0 --no-git-tag-version` -> `node tools/ns.ts port` -> `git diff`가 `package.json`, `package-lock.json`, `port/upstream.lock.json`, `core/PORTED_FROM.md`의 버전 줄뿐인지 확인 -> `npm run verify`
- [x] 12.3 Tier 1 스모크 판정 근거 (Q10): 이 Phase에서 렌더링이 바뀌었는지(`git diff master -- hosts templates protocol tools/lib/render`와 5개 호스트 `build` 결과 비교) 확인한다. 바뀌지 않았으면 5개 호스트 `build` + `check --target`, P4 Tier 1 결과, 따라 하기 결과(Pi)를 근거로 적는다. 바뀌었으면 Phase 4 Q11 (A) 재검증 결과를 적는다
- [x] 12.4 검증 V12를 수행하고 커밋한다 (`chore(P5-T06): release 0.1.0`)
  - 구현 메모 (2026-11-26): (1) `CHANGELOG.md`는 따로 커밋(`5cb6ce5`)하고 두 README 문서 표에 행을 더했다 (2) 버전 올림의 diff는 네 파일의 버전 줄 5줄뿐 (3) 12.3: 이 Phase의 `hosts/`·`templates/`·`protocol/`·`tools/lib/` 변경은 `mcp-install.md` 주석 3줄뿐이다. `master`(임시 worktree)와 이 브랜치로 5개 호스트를 빌드해 비교하니 차이는 `install.json`의 포크 버전 값뿐이었다 -> 렌더링 무변경. 5개 빌드 `check --target` PASS 8. Tier 1 근거는 P4 결과(Claude Code L2, Pi L0·L2, 재검증)와 사용자 따라 하기(Pi 1.6.1 L0, PASS 22)

## 13. 마무리

- [x] 13.1 `npm run verify`가 통과하는지 확인한다(문서 검사 포함)
- [x] 13.2 깨끗한 사본(로컬 경로 복제, 서브모듈은 `git -c protocol.file.allow=always submodule update --init`)에서 `npm ci --prefer-offline && npm run verify`와 5개 호스트 `build` + `check --target`을 확인한다
- [x] 13.3 roadmap.md에서 P5-T01 ~ P5-T06을 `- [x]`로 바꾼다. P6 백로그에 이번 Phase에서 나온 항목(예: Antigravity·Generic 가이드)이 있으면 더한다
- [x] 13.4 tech_stack.md에 0.5의 변경과 작업 중 바뀐 점이 반영되었는지 확인한다
- [x] 13.5 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 13.6 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 13.7 사용자 승인 후 로컬에서 `master`에 병합하고(D33), 병합 결과 커밋에 주석 태그 `v0.1.0`을 만든다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다. 원격 작업은 하지 않는다 (2026-11-26 사용자 승인, fast-forward `058917e`, 주석 태그 `v0.1.0`, 병합 후 `bb72065`·verify 0)
