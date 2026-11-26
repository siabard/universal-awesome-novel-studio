# Phase 5 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다. 설치 확인은 저장소 밖 임시 디렉토리(`/tmp/ns-p5-*`)에서 한다. 튜토리얼 따라 하기는 사용자가 별도 세션에서 한다(Q1).
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).
> 기대 결과는 2026-11-26 사용자 결정(Q1 ~ Q10) 기준이다. git은 로컬에서만 다룬다(Q9).
> 검증 ID 번호는 plan 그룹 번호와 같다(V1 = plan 1).

## V0. 사전 작업 (plan 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 사용자 결정 반영 | requirements.md 5장 | Q1 ~ Q10 결정과 반영 위치가 적혀 있음. Q5 답의 해석(D30)이 리뷰를 받음 | PASS (2026-11-26) |
| V0.2 | 문서 리뷰 | plan 0.4 | 지적 사항이 모두 반영되었거나 보류 사유와 사용자 동의가 기록됨 | PASS (2026-11-26). 지적 사항 없음 |
| V0.3 | 헌장 반영 | roadmap P5, tech_stack 1·3·6·9장 | plan 0.5의 항목이 반영됨(tech_stack 1·6장의 서브모듈 문장은 V1.4 뒤). mission·ADR 무변경 | PASS (2026-11-26, 1·6장은 V1.4 뒤) |

## V1. 사실 확인 (plan 1)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 고정 문구 원문 | plan 1.1 메모와 `templates/render/`·`protocol/` 대조 | 튜토리얼·가이드에 쓸 문구가 현재 원문과 글자 단위로 같음 || PASS (2026-11-26). L0·L1 알림(`notice-L*.md`), 역할 선언(`run-L0.md`), `[진행]`(`hosts/pi/render/run-L*.md`), 모델 미지정 알림, 리서치 질문·안내·알림·경고(`research-fallback.md` 3장)를 원문으로 모았다. 문서 대조는 D5 테스트가 한다 |
| V1.2 | 호스트 버전·명령 | plan 1.3 기록 | Claude Code, Pi, Oh My Pi의 버전과 문서에 쓸 서브커맨드 `--help` 확인 결과가 기록됨. P4와 다른 버전은 표시됨 || 부분 (2026-11-26). Claude Code 2.1.331(P4 2.1.330), Pi 1.5.2, Oh My Pi 19.1.1. `pi auth`, `pi mcp add`, `pi --list-models`, `--thinking` 값, `claude mcp add`, `omp` 명령 목록 확인. Oh My Pi MCP 등록 명령은 그룹 4에서 확인 |
| V1.3 | 외부 URL | plan 1.3 기록 | 문서에 쓸 공식 안내 URL은 사용자 확인 후 접속해 확인한 것만 있음. 확인하지 못한 것은 목록에 사유와 함께 남음 || 대기 (네트워크 사용 확인 요청 중). 확인 전에는 URL 없이 호스트 이름만 쓴다 |
| V1.4 | 서브모듈·의존 없는 설치 (D30, D7) | plan 1.4: `/tmp/ns-p5-nosub/`에서 `ls upstream/awesome-novel-studio`(비어 있음), `ls node_modules`(없음) 후 `install --host pi`, `check --target`, `verify-project`(기준선), `build --host <h>` 5개 | 모두 종료 코드 `0`. `port --dry-run`·`check`(저장소 모드)는 서브모듈이 없다는 이유로 실패하고 메시지가 그 사실을 알림. 결과가 다르면 D30 재리뷰 기록 || PASS (2026-11-26). `/tmp/ns-p5-nosub/`(서브모듈 빈 디렉토리, `node_modules` 없음): install 0(새로 만듦 67), check --target PASS 8, verify-project 기준선 PASS 17·N/A 5, build 5개 0. `port --dry-run`·`check`는 종료 코드 1, "원본이 초기화되지 않았다 ... 'git submodule update --init'을 실행한다" |
| V1.5 | 튜토리얼 예시 사본 (Q2) | `examples/mini-novel/tutorial-pi-L0/MANIFEST.md`와 샌드박스 해시 대조, `du -sh` | 해시 일치, `_logs/`·`.novel-studio/`·`.pi/`·`AGENTS.md` 없음, 크기 약 1.5MB, README에 출처(샌드박스, 하네스 `ef2286f`, 2026-11-23), "한 번 실행한 결과", 리서치 자료 출처, 빈 `WRITING_RULES.md` 안내가 있음 || PASS (2026-11-26). 126개(P4 MANIFEST 125행 해시 일치 + `WRITING_RULES.md`), 1.5MB, 설치 파일·`_logs/` 없음. README에 출처·주의 사항. `AGENTS.md`는 뺐다(구현 메모) |
| V1.6 | 사본의 판정 기록 | `node tools/ns.ts verify-project examples/mini-novel/tutorial-pi-L0 --profile ported` | FAIL 0 (P4 샌드박스 결과와 같은 PASS 22). 설치 파일을 뺐으므로 자동 판별은 `upstream`이 되어 프로필을 강제한다 || PASS (2026-11-26). `--profile ported`: PASS 22, FAIL 0. 자동 판별(upstream)은 V-J4 FAIL이라 README에 프로필을 적었다 |

## V2. 문서 검사 테스트 (plan 2)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 링크 검사 (D3) | `node --test tools/test/docs-links.test.ts` | 통과. 대상 경로와 제외 경로가 D3과 같음 || PASS (2026-11-26). 146개 파일, 깨진 링크 0. 대상에 `docs/`, `specs/`, `examples/mini-novel/*.md`와 예시 사본 README·MANIFEST, `protocol/`·`templates/`·`hosts/`. `_baseline`·`_smoke`·예시 산출물 제외를 테스트가 확인 |
| V2.2 | 위반 픽스처 | 같은 테스트 | 깨진 파일 링크, 없는 앵커가 실패하고, 코드 펜스 안 링크와 외부 URL은 무시됨. 실패 메시지에 파일:줄 || PASS (2026-11-26). 깨진 파일·앵커·참조 정의·HTML href 실패, 인라인 코드·펜스·외부 URL·mailto·`{{NS_ROOT}}` 무시. 메시지 `파일:줄 링크 -> 이유` |
| V2.3 | 명령 표기 (D4) | 같은 테스트 또는 `user-docs.test.ts` | 모르는 `ns` 명령·옵션, 접두사 없는 명령, 모르는 `/ns-*` 이름이 실패함 || PASS (2026-11-26). 모르는 명령(`deploy`), 없는 옵션(`update --host`), 모르는 `/ns-publish` 검출. 경로 속 `prompts/ns-create.md`, 자리표시자 `/ns-<이름>` 무시 |
| V2.4 | 대응표·호스트 표 (D6) | 같은 테스트 | 행 누락·값 불일치가 실패함 || PASS (2026-11-26). 대응표 행 누락·원본 명령 불일치, 호스트 표 값 불일치·행 누락 검출(픽스처). 실제 문서 대상은 그룹 4·8에서 더한다 |
| V2.5 | 기존 문서 정리 (plan 2.3) | `git diff master --stat -- specs` | 이전 Phase 문서의 변경이 링크 대상 수정뿐(내용 변경 없음). 제외 목록 항목마다 사유가 있음 || PASS (2026-11-26). 고칠 링크 없음, `specs/` 이전 Phase 문서 무변경 |
| V2.6 | `verify` 포함 | `npm run verify; echo $?` | 종료 코드 `0`, 새 테스트가 실행됨 || PASS (2026-11-26). 종료 코드 0, 테스트 440(431 + 9) |

## V3. 원본 업데이트 가이드 (P5-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 산출물과 실패 유형 (roadmap) | `docs/upstream-sync.md` 열람 | 상태 "확정". 낡은 오버레이 / 남은 금지 토큰 / 변환 불가 패턴 / 새 스킬·에이전트 절이 각각 있고, 절마다 보고 예·원인·처리 순서·명령이 있음 || PASS (2026-11-26). 상태 "확정", 2.1 ~ 2.4 유형 절마다 보고 예·원인·처리·명령·리허설 단계 |
| V3.2 | 리허설 기록 반영 (roadmap DoD) | 같은 문서와 upstream-rehearsal 대조 | 13단계 기록 링크(또는 요약), R-10·R-11 알려진 제약 절, 실제 원본 확인(2026-11-23, 새 커밋 없음), 로컬 경로 서브모듈의 `git -c protocol.file.allow=always submodule update --init`가 있음 || PASS (2026-11-26). 부록 A(13단계 링크, 실제 원본 확인), 4장 R-10·R-11, 0.1·0.2의 `protocol.file.allow` |
| V3.3 | 보고 예 일치 | `upstream-next.test.ts`의 기대 메시지와 대조 | 문서의 보고 예가 현재 `ns port` 출력 형식과 같음 || PASS (2026-11-26). 보고 예가 `upstream-next.test.ts` 기대 메시지, `run.ts`·`postcheck.ts` 형식과 같다 |
| V3.4 | 요약 일치 (D20) | tech_stack 8장과 대조 | 단계 순서·명령이 어긋나지 않음. 고쳤다면 M6 기록 || PASS (2026-11-26). 단계 순서 같음. 8장 머리·2·5번 보강(M6 대상) |
| V3.5 | 절차 내용 보존 | `git diff master -- docs/upstream-sync.md` | 구조 변경과 추가뿐이며 리허설로 검증된 처리 방법(명령, 순서)이 바뀌지 않음 || PASS (2026-11-26). 명령·처리 순서는 초안 그대로. 구조 재배치와 추가뿐 |

## V4. 호스트 가이드 (P5-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 산출물 (roadmap, Q7) | `ls docs/hosts/` | `README.md`, `claude-code.md`, `pi.md`, `oh-my-pi.md`만 있음 || PASS (2026-11-26). `README.md`, `claude-code.md`, `pi.md`, `oh-my-pi.md` 4개만 |
| V4.2 | 공통 목차 (D16) | 열람 | 세 가이드에 설치, 능력 수준, 저하 동작, MCP 검색 서버 안내, 알려진 제약 절이 있음. 실측 버전과 날짜가 있음 || PASS (2026-11-26). 세 가이드 모두 설치·처음 실행·능력 수준과 저하 동작·웹 리서치(MCP)·업데이트·알려진 제약·문제 해결 절, 실측 버전·날짜 |
| V4.3 | 알려진 제약 이관 (roadmap DoD) | 부록 A ID 대조 테스트(plan 4.6) | P3-3, CC-2, PL0-2, PL2-1 ~ PL2-4, 1.6 #7이 배정 문서에 있고 출처가 링크됨. AG-1은 `docs/hosts/README.md`의 Antigravity 행에서 링크됨. 그 밖의 부록 A 항목도 배정대로 있음 || PASS (2026-11-26). `user-docs.test.ts` `KNOWN_LIMITATIONS` 18개 ID 대조 통과. AG-1은 `docs/hosts/README.md` |
| V4.4 | Pi L2 전제 (roadmap DoD, ADR-0015) | `pi.md` L2 절 | 영구 신뢰, `--model <provider>/<id>`, 웹 검색 MCP와 차단 제약, 실행 중단 방법(pid·`lsof -d cwd`)이 있음 || PASS (2026-11-26). `pi.md` 4.2(전제 표: PATH, 영구 신뢰, `<provider>/<id>`, `--thinking` 값), 5.2(MCP·PL2-3), 8장(pid·`lsof -d cwd`) |
| V4.5 | MCP 안내 (D32) | `pi.md` 웹 리서치 절, `hosts/pi/mcp-install.md` | 등록 CLI가 로컬 `--help`와 같음. 시험 기록은 추천 없이 사실로만 있고 P6-T08 링크. 주석이 고쳐졌고, 설치본이 바뀌었다면 D25 절차 기록 || PASS (2026-11-26). CLI는 `pi mcp --help`(1.5.2) 그대로. 시험 기록은 "추천 아님"으로만, P6-T08 링크. 주석 3개 수정, 설치본 무변경(주석은 렌더링에서 지워짐) |
| V4.6 | Oh My Pi 검증 범위 (D16) | `oh-my-pi.md` 머리 | 축약 스모크 범위가 맨 앞에 있고 5화 완주 보장 문구가 없음 || PASS (2026-11-26). 머리 줄에 축약 범위, 7장에 미실행 범위 |
| V4.7 | 가이드 없는 호스트 안내 (D15) | `docs/hosts/README.md` | Antigravity·Generic 행에 "가이드 없음", 설치 명령, 실측 기록 링크(Antigravity), Tier 3 동작 보장 없음(Generic)이 있음 || PASS (2026-11-26). Antigravity 행·절(설치 명령, smoke-results 5장, AG-1·AG-2·A2), Generic 절(Tier 3, 동작 보장 없음) |
| V4.8 | 표·명령·문구 대조 | `npm test` | D4 ~ D6 대상에 가이드가 들어가 통과 || PASS (2026-11-26). USER_DOCS·HOST_TABLE_DOCS·PHRASE_DOC_DIRS에 들어가 통과 |

## V5. 튜토리얼 (P5-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 산출물과 내용 순서 (roadmap) | `docs/tutorial/mini-novel-5ep.md` 목차 | 사전 준비 -> 하네스 위치 확인(D30) -> `ns install --host pi --target` -> 신뢰 승인 -> `/ns-propose` -> 기획안 선택 -> `/ns-design-big` -> `novel-config.md` 검토 -> `WRITING_RULES.md` -> `/ns-design-small`(필수, Q3) -> `/ns-create EP001-EP005` -> `/ns-polish` -> 결과 확인 -> FAQ 순서 || PASS (2026-11-26). 0 ~ 14장 순서가 기대와 같음(작은 설계는 9장 필수 단계) |
| V5.2 | 주소·clone 없음 (D30) | `grep -n "git clone\|github.com" docs/tutorial/*.md` | 이 저장소의 주소와 clone 명령이 없음(원본 저장소 출처 링크는 허용) || PASS (2026-11-26). `git clone`·이 저장소 주소 없음. github.com 없음 |
| V5.3 | Phase 4에서 넘어온 내용 (roadmap DoD) | 열람 | 리서치 질문(`[질문] ...`), 수동 리서치 안내(`[안내] ...`), 역할 시작·종료 선언이 글자 그대로 있음. 수동 리서치 자료는 그 작품용으로 준비하라는 주의, 설계 직후 `WRITING_RULES.md` 채우기 안내가 있음 || PASS (2026-11-26). `[질문]` 4줄, `[안내]`, `[역할 시작]`·`[역할 종료]` 형식, 5.2 작품용 자료 주의, 8장 `WRITING_RULES.md` |
| V5.4 | 예시 연결 (roadmap DoD) | 단계별 링크 | 단계마다 생기는 파일이 `examples/mini-novel/tutorial-pi-L0/`에 연결됨. 링크 검사 통과 || PASS (2026-11-26). 단계마다 `tutorial-pi-L0/`의 같은 경로 링크(제안서·설계·config·에피소드·판정·fix_plan), 링크 검사 통과 |
| V5.5 | 고정 문구 대조 (D5) | `npm test` | 튜토리얼의 고정 문구가 `templates/render/`·`protocol/`과 같음 || PASS (2026-11-26). `smoke-docs.test.ts`가 `docs/tutorial/` 대조 통과 |
| V5.6 | FAQ (D12) | 열람 | D12의 항목이 모두 있음(대화형 중단 키는 따라 하기 결과로 채울 자리 표시 허용) || PASS (2026-11-26). FAQ 11개(D12 항목 모두). FAQ 3 중단 방법은 따라 하기 결과로 채울 자리 |
| V5.7 | 명령 사전 확인 (D13 (1)) | `tutorial-run.md` 사전 확인 절 | 튜토리얼의 LLM 없는 명령이 문서대로 실행되어 종료 코드와 출력이 기대와 같음. 다르면 문서를 고친 기록 || PASS (2026-11-26). `tutorial-run.md` 1장. 결함 T-1(심볼릭 링크 경로에서 ns가 조용히 아무것도 안 함) 발견·수정 후 모든 명령이 문서의 기대와 같음 |
| V5.8 | 기록 양식 (D13 (2), D14) | `specs/audit/tutorial-run.md` | 권장 환경, 환경 칸, 단계별 표, 검사 출력 자리, "메모와 경로만 전해도 된다"는 안내가 있음 || PASS (2026-11-26). `tutorial-run.md` 2 ~ 6장 |

## V6. 중간 리뷰 1

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 보고와 반영 | plan 6 | 사용자 리뷰 완료. 지적 사항은 반영 또는 보류 사유와 동의 || PASS (2026-11-26). 사용자 "확인했다", 지적 사항 없음 |

## V7. 튜토리얼 인계

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 인계 정보 | plan 7.1 | 따라 하기용 커밋 해시, 튜토리얼·양식 경로, 결과 전달 방법을 사용자에게 알린 기록 || PASS (2026-11-26). 인계 커밋·경로·전달 방법을 사용자에게 알림(이 커밋 보고) |

## V8. README (P5-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V8.1 | 산출물과 언어 (Q4) | `ls README*.md`, 열람 | `README.md` 영어, `README_KO.md` 한국어, 같은 절 구성 || PASS (2026-11-26). `README.md` 영어, `README_KO.md` 한국어, 같은 절 구성(11절) |
| V8.2 | DoD 항목 (roadmap, 0.5에서 고친 문구) | 열람 | 변환기 소개, 저장소 구조(서브모듈, `port/`, `core/`), 설치 방법(하네스 사본 + `ns install`, 서브모듈은 개발·원본 갱신에만), 지원 호스트 표, 원본 명령 -> `ns-` 명령 대응표, 튜토리얼 링크, 원본 출처와 라이선스(`NOTICE`)가 두 파일에 모두 있음 || PASS (2026-11-26). 두 파일 모두 소개, 저장소 구조, 빠른 시작(사본 + `ns install`, 서브모듈 불필요), 지원 호스트 표, 명령 대응표, 튜토리얼 링크, 출처·라이선스·NOTICE |
| V8.3 | 이전 안내 (ADR-0005) | 열람 | 원본 플러그인 사용자의 이전 방법(설치 방식, 명령 이름, 기존 `CLAUDE.md`)이 있음 || PASS (2026-11-26). "원본(Claude 플러그인) 사용자의 이전" 절: 설치 방식, 명령 이름, 기존 `CLAUDE.md`, 산출물 |
| V8.4 | 오인 방지 (D22) | 열람 | 제목·첫 문단에 비공식 표기와 원본 링크. 원본 성과 주장·마케팅 문구 없음 || PASS (2026-11-26). 제목 "비공식 포팅"/"unofficial port", 첫 문단 원본 링크와 "원본 저자의 프로젝트가 아니다". 출간 계약 등 원본 주장 없음 |
| V8.5 | 표 대조 (D6) | `npm test` | 명령 대응표 == `port/commands.ts`, 호스트 표 == `hosts/*/host.json` (두 파일 모두) || PASS (2026-11-26). `user-docs.test.ts`가 두 README의 대응표 12행·호스트 표 5행 대조 통과 |
| V8.6 | 주소·clone 없음 (D30) | `grep -n "git clone" README*.md` | 이 저장소의 주소가 든 clone 명령이 없음 || PASS (2026-11-26). `git clone` 없음(개발 절의 `git submodule update --init`만) |

## V9. 랜딩 페이지 (P5-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V9.1 | 내용 (roadmap DoD) | 열람 | 호스트 중립 메시지, 지원 호스트, 설치 방법(D30 방식), 원본 출처가 있음 || PASS (2026-11-26). 소개(호스트 중립), 지원 호스트 표, 설치 3단계(주소 없음), 명령 대응, 문서, 원본 출처 |
| V9.2 | 오인 방지 (D24) | 열람, 원본 `index.html`과 대조 | 비공식 표기, 강조색·제목이 원본과 다름, 원본 문구·성과 주장·OG 메타 없음. 원본 CSS를 썼으면 머리 주석과 `NOTICE` 변경 고지 || PASS (2026-11-26). 비공식 표기, 강조색 청록(원본 호박색), 원본 문구·성과 주장·OG 메타 없음(테스트). CSS 새로 작성이라 NOTICE 무변경, 머리 주석에 참고 사실 |
| V9.3 | 외부 자원 (D23) | 테스트(plan 9.3) | 외부 글꼴·스크립트·이미지 요청 0. 외부 주소는 `<a href>` 링크뿐 || PASS (2026-11-26). `<link>`·외부 `src`·`@import`·외부 `url(` 0, 외부 주소는 원본 저장소 `<a href>`뿐(테스트) |
| V9.4 | 링크·앵커 | `npm test` | 상대 링크와 페이지 내 앵커가 모두 실존 || PASS (2026-11-26). 링크 검사 대상에 `index.html` 포함, 상대 링크·`#start` 등 앵커 실존 |
| V9.5 | 공개 설정 없음 (D23) | `ls -a` 루트 | `.nojekyll` 등 공개용 파일을 만들지 않음 || PASS (2026-11-26). `.nojekyll` 없음 |
| V9.6 | 사용자 확인 | plan 9.4 | 브라우저 표시, 언어 전환, 좁은 화면 확인 결과가 기록됨(또는 N/A와 사유) || PASS (2026-11-26). 사용자 확인 완료(중간 리뷰 2) |

## V10. 따라 하기 결과 반영 (P5-T01 DoD)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V10.1 | 문서만 보고 5화 완성 (roadmap DoD) | `tutorial-run.md` | 사용자가 별도 세션에서 튜토리얼만 보고 5단계를 완주했고(Q1), EP001 ~ EP005가 있다는 기록. 문서 밖 도움이 필요했던 곳은 모두 문서를 고쳤음 || PASS (2026-11-26). 사용자가 별도 세션에서 튜토리얼만 보고 5단계 완주, EP001 ~ EP005. 세션 기록상 입력은 모두 튜토리얼의 명령과 질문 답(문서 밖 도움 없음). `tutorial-run.md` 4장 |
| V10.2 | 환경 (D14) | 같은 기록 환경 절 | 호스트·모델·하네스 커밋·문서 커밋이 있고, 권장 환경과 다른 점(재현하지 못한 조건 포함)이 적혀 있음 || PASS (2026-11-26). Pi 1.6.1(자동 업데이트), `claude-opus-5-5` medium, 하네스 원본 `bb72065`·포크 0.0.0, 새 디렉토리. 다른 점 2개(기준선 리서치 자료, 세션 2개) 기록 |
| V10.3 | 정적 검사와 구조 검사 | 기록의 `check --target`, `verify-project` 출력 | 둘 다 종료 코드 `0` (`verify-project` FAIL 0). 경로를 받지 못했으면 사용자가 붙인 출력 || PASS (2026-11-26). `check --target` PASS 8, `verify-project` PASS 22·FAIL 0 (에이전트 읽기 전용 실행) |
| V10.4 | 결함 처리 (D25, D26) | `tutorial-run.md` 결함 목록 | 모든 항목이 문서 수정 / 결함 수정(커밋) / 알려진 제약 / 결함 아님으로 닫힘. 렌더링 변경이 있었으면 사용자 확인과 Q11 (A) 재검증 기록 || PASS (2026-11-26). T-1 ~ T-7 모두 닫힘. 렌더링 변경 없음 |
| V10.5 | 기대 화면 보정 | `git log -p -- docs/tutorial` | 실제 결과로 보정됨. 고정 문구 인용은 원문 그대로(V5.5 재통과). README·랜딩 페이지의 같은 사실도 맞춰짐 || PASS (2026-11-26). 튜토리얼 1·4·5.1·5.2·5.3·6장, FAQ 3, 부록 시간 표, Pi 가이드 머리·5.1·8장 보정. 고정 문구 대조 재통과 |
| V10.6 | 재확인 (plan 10.5) | 같은 기록 | 다시 따라 하기가 필요했으면 사용자 결정과 결과, 필요 없었으면 그 판단 || PASS (2026-11-26). 문서 보완뿐이라 다시 따라 하기 불필요로 판단(`tutorial-run.md` 6장 끝) |

## V11. 중간 리뷰 2

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V11.1 | 보고와 반영 | plan 11 | 사용자 리뷰 완료, 지적 사항 반영 또는 보류 동의 || PASS (2026-11-26). 사용자 "확인완료했다", 지적 사항 없음 |

## V12. 릴리스 준비 (P5-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V12.1 | `CHANGELOG.md` (D28) | 열람 | `[Unreleased]`, `[0.1.0] - <날짜>`, 원본 기준(v1.1.0, `bb72065`), 추가됨, 지원 호스트·검증 범위, 알려진 제약 링크, P6-T05 후보. 원격 비교 링크 없음 || PASS (2026-11-26). `[Unreleased]`, `[0.1.0] - 2026-11-26`, 원본 기준, 추가됨, 검증 범위 표, 알려진 제약 링크, P6-T05 후보. 원격 비교 링크 없음(문서 내 앵커만) |
| V12.2 | 버전 (D27) | `node -p "require('./package.json').version"`, 버전 올림 커밋의 `git show --stat` | `0.1.0`. 변경 파일이 `package.json`, `package-lock.json`, `port/upstream.lock.json`, `core/PORTED_FROM.md`뿐이고 `core/`의 변경은 포크 버전 행뿐 || PASS (2026-11-26). `0.1.0`. 변경은 `package.json`, `package-lock.json`(2줄), `port/upstream.lock.json`, `core/PORTED_FROM.md`(포크 버전 행)뿐 |
| V12.3 | 버전 일치 | `node tools/ns.ts check` | R3 PASS (`package.json` == lock == `PORTED_FROM.md`) || PASS (2026-11-26). R3 PASS |
| V12.4 | `verify` (roadmap DoD) | `npm run verify; echo $?` | 종료 코드 `0` || PASS (2026-11-26). 종료 코드 0, 테스트 443 |
| V12.5 | Tier 1 스모크 근거 (roadmap DoD, Q10) | plan 12.3 기록 | 렌더링 무변경이면: 5개 호스트 `build` + `check --target` PASS, P4 Tier 1 PASS와 따라 하기 PASS(V10.3) 인용. 렌더링 변경이면: Phase 4 Q11 (A) 재검증 PASS || PASS (2026-11-26). 렌더링 무변경(master와 5개 호스트 빌드 비교, 차이는 포크 버전 값뿐), 5개 `check --target` PASS 8. P4 Tier 1 PASS(smoke-results 1 ~ 3, 6장)와 따라 하기 PASS 22(V10.3) 인용 |
| V12.6 | 문서 링크 (roadmap DoD) | `npm test`의 링크 검사 | 깨진 링크 0 || PASS (2026-11-26). 링크 검사 깨진 링크 0 (`CHANGELOG.md` 포함) |

## V13. Phase 종료 검사 (roadmap P5 Exit Criteria)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V13.1 | `npm run verify` | `npm run verify; echo $?` | 종료 코드 `0` || PASS (2026-11-26). 종료 코드 0, 테스트 443, check PASS 9 |
| V13.2 | 재현성 (깨끗한 사본) | `git clone <이 작업 디렉토리> /tmp/ns-p5-clone`, `git -c protocol.file.allow=always submodule update --init`, `npm ci --prefer-offline && npm run verify`, 5개 호스트 `build` + `check --target dist/<h>` | 종료 코드 `0`, `git status --short` 출력 없음 || PASS (2026-11-26). `/tmp/ns-p5-clone`(로컬 경로 복제, `protocol.file.allow=always`로 서브모듈 `bb72065`), `npm ci --prefer-offline --offline`, verify 0(테스트 443), 5개 build + check PASS 8, `git status --short` 없음 |
| V13.3 | 서브모듈 불변 | `git diff master -- upstream`, `git submodule status` | 출력 없음, `bb72065` || PASS (2026-11-26). diff 없음, `bb72065` |
| V13.4 | 정본 경계 (D25) | `git diff master --stat -- core port hosts templates protocol tools/lib` | `core/`·`port/`는 버전 행뿐. `hosts/`·`templates/`·`protocol/`·`tools/lib/`는 D32 주석, 결함 수정(사용자 확인 기록 있음)뿐 || PASS (2026-11-26). `core/PORTED_FROM.md`·`port/upstream.lock.json`은 포크 버전 행 각 1줄, `hosts/`는 `mcp-install.md` 주석 3줄(설치본에서 지워짐), `templates/`·`protocol/`·`tools/lib/` 무변경. 도구 수정 T-1은 `tools/ns.ts`(진입점 판정, 렌더링 무관) |
| V13.5 | 로드맵 | roadmap.md P5 | P5-T01 ~ P5-T06이 `- [x]` || PASS (2026-11-26). P5-T01 ~ P5-T06 `- [x]`, 백로그 P6-T09 추가 |
| V13.6 | 로컬 git만 (Q9) | `git remote -v`, 작업 기록 | 원격이 추가되지 않음(출력 없음). push·PR 없음 || PASS (2026-11-26). `git remote -v` 출력 없음, push·PR 없음 |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain`, `git submodule status` | 출력 없음, 커밋 `bb72065` 그대로 (접두 문자 없음) |
| C2 | 문서 링크 | `node --test tools/test/docs-links.test.ts` (그룹 2 이후), 그 전에는 손으로 확인 | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서·코드·HTML에 유니코드 그림문자가 없는지 확인 (`core/`·기준선·스모크·튜토리얼 예시 사본의 모델 출력은 제외) | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |
| C5 | 정본 일치 | `npm run port:dry`, `node tools/ns.ts check` | 종료 코드 `0`. `core/`·`port/` 변경은 D27의 버전 행뿐 |
| C6 | 테스트와 타입 | `npm test`, `npm run typecheck` | 통과 |
| C7 | 산출물 미커밋 | `git status --short`, `git ls-files dist` | `dist/`, 임시 설치 디렉토리, 사용자의 따라 하기 소설 디렉토리가 추적되지 않음. 저장소 안에 `.pi/`, `.omp/`, `.agent/`, `.agents/`, `.claude/skills/`, `.claude/agents/`, `.novel-studio/`가 생기지 않음 (튜토리얼 예시 사본은 설치 파일을 빼고 둔다, V1.5) |
| C8 | 로컬 git만 | `git remote -v` | 출력 없음. 에이전트가 원격 추가·push·PR을 하지 않음 (Q9) |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [x] M1. V0 ~ V13의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다
- [x] M2. 공통 검증 C1 ~ C8을 통과했다
- [x] M3. roadmap.md P5 Exit Criteria("P5 작업 브랜치를 `master`에 병합할 준비가 끝났다")를 충족한다: P5-T01 ~ P5-T06의 DoD가 모두 확인되었다 (V3, V4, V5, V8, V9, V10, V12)
  - 사용자가 튜토리얼을 문서만 보고 Pi로 따라 해 5화를 완성했다 (V10.1, V10.3)
  - `npm run verify`가 통과하고 Tier 1 스모크 PASS 근거가 있다 (V12.4, V12.5)
  - 모든 문서 링크가 유효하다 (V12.6)
- [x] M4. 방법론과 정본 보존: `upstream/` 무변경, `core/`·`port/`는 버전 행뿐, 렌더링 변경은 사용자 확인과 재검증 기록이 있다 (V13.3, V13.4)
- [x] M5. 원본 출처와 변경 고지: README 두 벌·랜딩 페이지·`NOTICE`가 원본 출처와 라이선스를 밝히고, 원본으로 오인될 표현이 없다 (V8.4, V9.2)
- [x] M6. 헌장(roadmap, tech_stack)이 바뀌었다면 사용자 리뷰를 받았다 (plan 0.5, 3.3, 13.3, 13.4)
- [x] M7. requirements.md 5장의 사용자 결정(Q1 ~ Q10)이 모두 반영되었다
- [x] M8. 중간 리뷰 두 번(V6, V11)이 끝났다
- [x] M9. roadmap.md의 P5-T01 ~ P5-T06이 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다
- [x] M10. 사용자의 최종 승인을 받았다

병합 방식 (D33, 로컬만): `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 결과 커밋에 주석 태그 `v0.1.0`을 만든다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다. 원격 작업은 하지 않는다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-26 | M1 ~ M9 충족, M10(병합 승인) 대기 | V0 ~ V13 PASS(V1.2는 로컬 확인만 한 "부분", V1.3 외부 URL은 네트워크 확인 답이 없어 하지 않음 -> 문서는 URL 없이 호스트 이름만. 두 항목은 아래 확인 요청). 공통 검증 C1 ~ C8 통과. 헌장 변경(roadmap P5·P6-T09, tech_stack 1·3·5·6·8·9장)은 plan 0.5·3.3·13.3·13.4에서 했고 사용자 리뷰 대상 |
| 2026-11-26 | 병합 승인 | 사용자 "승인. 못다한 것은 백로그에 넣어라." V1.2 부분·V1.3 미수행을 백로그로 넘김: P6-T09(Claude Code 2.1.331·Oh My Pi MCP CLI·승인 화면 재실측을 기존 항목에 더함), P6-T10(공식 설치 안내 URL). M10 충족 |
| 2026-11-26 | 병합 | `master`에 fast-forward 병합(`058917e`), 주석 태그 `v0.1.0`(로컬). 병합 후 `git submodule status` `bb72065`, `npm run verify` 종료 코드 0(테스트 443, check PASS 9). 원격 없음 |
