# Phase 1 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).
> 기대 결과는 2026-11-21 확정된 Q1 ~ Q9 결정(모두 추천안) 기준이다.

## V1. 툴체인 골격 (P1-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 도움말 | `node tools/ns.ts --help; echo $?` | 한국어 명령 목록 출력, 종료 코드 `0` | PASS 2026-11-21: 한국어 명령 목록, 종료 코드 0 |
| V1.2 | 타입 검사 | `npm run typecheck` | 오류 없음 | PASS 2026-11-21: `tsc --noEmit` 오류 없음 (TypeScript 7.0.2) |
| V1.3 | 테스트 | `npm test` | 모든 테스트 통과 | PASS 2026-11-21: 7개 통과 |
| V1.4 | 런타임 의존 0 | `node -e "const p=require('./package.json');console.log(Object.keys(p.dependencies??{}).length, Object.keys(p.devDependencies).sort().join(','))"` | `0 @types/node,typescript` | PASS 2026-11-21: `0 @types/node,typescript` |
| V1.5 | tsconfig 제약 | `tsconfig.json` 열람 | `noEmit`, `allowImportingTsExtensions`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `strict`가 모두 `true` | PASS 2026-11-21: 다섯 옵션 모두 `true` |
| V1.6 | 금지 문법 | `grep -rnwE 'enum\|namespace' --include='*.ts' tools port` | 출력 없음 (`erasableSyntaxOnly`가 타입 검사에서도 막는지 V1.2로 함께 확인) | PASS 2026-11-21: 출력 없음 |
| V1.7 | 종료 코드 규약 | `node tools/ns.ts nope; echo $?`, `node tools/ns.ts build; echo $?` | 둘 다 `2`, 미구현 명령은 "아직 구현되지 않음"과 예정 Phase 표시 | PASS 2026-11-21: 둘 다 2, `아직 구현되지 않음: build (P3 예정)` |
| V1.8 | 추적 파일 | `git ls-files package.json package-lock.json tsconfig.json`, `git status --short node_modules` | 세 파일이 추적되고 `node_modules/`는 추적되지 않음 | PASS 2026-11-21: 세 파일 추적, `node_modules/` 무시됨 |

## V2. frontmatter 파서와 원본 로더 (P1-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 파서 단위 테스트 | `node --test tools/test/frontmatter.test.ts` | 통과. plan 2.2의 사례가 모두 있음 | PASS 2026-11-21: 10개 사례 통과 (정상, 따옴표 안 콜론·`#`, 이스케이프, 리스트 두 형식, frontmatter 없음, 닫는 구분자 없음, 지원하지 않는 문법 13종) |
| V2.2 | 원본 로드 | `node tools/ns.ts upstream status` | 커밋 `bb72065`, 버전 `1.1.0`, 대상 파일 38개, frontmatter 28개, 작업 트리 깨끗함, 종료 코드 `0` | PASS 2026-11-21: `bb72065`, `1.1.0`, 38개, frontmatter 28개, 깨끗함, lock 없음("아직 port 안 함"), 종료 코드 0 |
| V2.3 | 전수 파싱 | `node --test tools/test/upstream.test.ts` | 28개 파일의 frontmatter가 모두 파싱되고 키가 `name`, `description`뿐 | PASS 2026-11-21: 28개 파싱, 키 `description`, `name`뿐, references 10개는 frontmatter 없음 |
| V2.4 | 변경 감지 | 같은 테스트의 임시 저장소 사례 | 작업 트리 변경이 있으면 오류와 종료 코드 `1` | PASS 2026-11-21: 임시 git 저장소에서 수정·추가 파일 감지, `upstream status` 종료 코드 1 |
| V2.5 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain` | 출력 없음 (테스트가 실제 서브모듈을 건드리지 않았음) | PASS 2026-11-21: 출력 없음 |
| V2.6 | 원격 접근 없음 (Q8-A) | 네트워크를 끊거나 `GIT_TERMINAL_PROMPT=0`으로 `upstream status` 실행 | 정상 출력 | PASS 2026-11-21: `GIT_TERMINAL_PROMPT=0`에서 정상 출력(종료 코드 0). 코드에 fetch·원격 조회 없음 |

## V3. 포팅 엔진 골격 (P1-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 순수 복사 | 그룹 3 커밋에서 `diff -r upstream/awesome-novel-studio/agents core/agents && diff -r upstream/awesome-novel-studio/skills core/skills` | 차이 없음 | PASS 2026-11-21: `diff -r` 차이 없음 |
| V3.2 | 대상 범위 (Q1-A) | `find core -type f \| sort` | `core/PORTED_FROM.md`와 마크다운 38개뿐 | PASS 2026-11-21: `core/PORTED_FROM.md`와 마크다운 38개, 총 39개 |
| V3.3 | 재현성 | `npm run port:dry; echo $?` | 차이 없음, 종료 코드 `0` | PASS 2026-11-21: 종료 코드 0, "재현성 확인" |
| V3.4 | 재현성 테스트 | `node --test tools/test/port-engine.test.ts` | 두 번 실행한 출력이 바이트 단위로 같음. dry-run 차이 감지, 지운 파일 정리 사례 통과 | PASS 2026-11-21: 9개 사례 통과 (바이트 복사, 두 번 실행 동일, dry-run 차이 보고(변경·누락·추가 파일, lock), 정리, 원본 변경 시 무변경, 규칙 횟수 경고) |
| V3.5 | lock 내용 | `port/upstream.lock.json` 열람 | 원본 경로·커밋·커밋 시각·버전, 포크 버전 `0.0.0`, 규칙(빈 객체), 오버레이(빈 객체), 유예 요약이 있고 키가 사전순 | PASS 2026-11-21: 경로·커밋·커밋 시각·버전 `1.1.0`, 포크 `0.0.0`, `rules`·`overlays` 빈 객체, 유예 요약 `{byTask:{}, total:0}`, 키 사전순 |
| V3.6 | PORTED_FROM | `core/PORTED_FROM.md` 열람 | 직접 편집 금지 안내, 원본 URL·커밋·버전, 규칙·오버레이·유예 표, 파일 38개의 sha256 표. 생성 시각 없음 (Q3-A) | PASS 2026-11-21: 편집 금지 안내, 원본 URL·커밋·커밋 시각·버전, 규칙·오버레이·유예 절(모두 "없음"), sha256 표 38행. 생성 시각 없음 |
| V3.7 | 해시 일치 | `PORTED_FROM.md`의 해시 표와 `shasum -a 256` 재계산 비교 | 38개 모두 일치 | PASS 2026-11-21: 표에서 뽑은 38개를 `shasum -a 256 -c`로 확인, 모두 일치 |
| V3.8 | 실패 시 무변경 | 테스트 또는 수동: 사후 검사를 일부러 실패시킨 뒤 `git status --short core port` | `core/`, lock에 변경 없음 (D4) | PASS 2026-11-21: 테스트 "사후 검사 실패: 기존 출력과 lock을 바꾸지 않는다"와 "규칙 오류는 port를 실패시킨다"로 확인 |

## V4. 사후 검사: 금지 토큰과 frontmatter 규격 (P1-T04, P1-T09)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 단위 테스트 | `node --test tools/test/postcheck.test.ts` | 통과. plan 4.6 사례가 모두 있음 | PASS 2026-11-21: 금지 토큰 양성 26종·음성 16종, 유예 목록 초과·미달·누락·형식 오류(작업 ID, 토큰 ID, 개수, 정렬, 중복), 빈 유예 목록 픽스처 실패, 링크 실존·부재 통과. frontmatter 사례는 V4.6 |
| V4.2 | 유예 없이 실패 | 유예 목록을 빈 배열로 바꾼 사본으로 `port --dry-run` (테스트로 자동화) | 종료 코드 `1`, `파일:줄:열 [토큰 ID]` 형식 보고 | PASS 2026-11-21: 빈 유예 목록으로 `port --dry-run` 종료 코드 1, 위반 300건 `파일:줄:열 [토큰 ID] 발췌` 형식. 테스트 "실제 원본: 빈 유예 목록이면 실패하고 ..."로 자동화 |
| V4.3 | 감사 대조 | `specs/audit/forbidden-token-reconciliation.md` 열람 | 토큰 ID별 출현 수가 감사 2.1 집계와 같거나, 다른 항목마다 원인(패턴 범위 차이)이 적혀 있음. 감사 유형 중 토큰으로 잡히지 않는 표기의 추적 방법이 적혀 있음 | PASS 2026-11-21: 토큰 ID별 출현이 감사와 같거나, 차이(토큰 아닌 유형 23건, 토큰 아닌 표기 13건, `agent-team` +2)마다 원인 기록. 토큰 아닌 표기 11행의 추적 수단 기록 (대조 문서 2, 3장) |
| V4.4 | 유예 목록 정합성 | `port/deferred-tokens.json`의 작업별 합계와 감사 문서 2.3의 작업별 행 수를 대조 | 차이가 있으면 대조 문서에 이유가 있음 (행 수와 출현 수의 차이, 한 줄 여러 토큰 등) | PASS 2026-11-21: 작업별 합계 P1-T05 31, P1-T06 69, P1-T08 49, P2-T06 31, P2-T07 53, P2-T08 58, P2-T09 9 (합 300). 감사 행 수와의 차이 이유를 대조 문서 4장에 기록 |
| V4.5 | 유예 반영 후 성공 | `npm run port:dry; echo $?` | 종료 코드 `0`, `core/`는 여전히 원본 복사본 | PASS 2026-11-21: 종료 코드 0, `diff -r`로 `core/`가 원본 복사본임을 확인 |
| V4.6 | frontmatter 규격 | `npm run port:dry` 보고, 위반 픽스처 테스트 | 원본 `SKILL.md` 10개, 에이전트 18개 위반 0건. 픽스처의 대문자 name, 디렉토리명 불일치, 1025자 description, frontmatter 없음이 각각 실패로 보고됨 | PASS 2026-11-21: 원본 `SKILL.md` 10개·에이전트 18개 위반 0건 (description 최장 359자, 문자 단위). 픽스처의 대문자 name, 디렉토리명 불일치, 1025자 description, frontmatter 없음, 하이픈 규칙 4종, 65자 name, 에이전트 파일명 불일치가 각각 실패로 보고됨 |
| V4.7 | 에이전트 팀 토큰 (Q7-A) | `grep -rn '에이전트 팀' core` 와 유예 목록 대조 | 2건, 담당 P2-T07, P2-T08 | PASS 2026-11-21: 2건 (`design-big`:10, `design-small`:10), 유예 목록 담당 P2-T07, P2-T08 |

## V5. 규칙 `ns-root`, `cross-skill-ref` (P1-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 경로 변수 0건 | `grep -rc 'CLAUDE_PLUGIN_ROOT' core \| grep -v ':0$'` | 출력 없음 (roadmap DoD) | PASS 2026-11-21: 출력 없음 (`PORTED_FROM.md`의 규칙 설명에 남던 1건은 설명 문구를 고쳐 해소. 규칙 설명 금지 토큰 테스트 추가) |
| V5.2 | 상대참조 형식 | `grep -rnE "[\`'\"( ]references/" core/skills` | 출력 없음 (Q5: 상대참조 5곳 모두 `{{NS_ROOT}}` 경로) | PASS 2026-11-21: 출력 없음 |
| V5.3 | 링크 실존 | `port` 사후 검사(D13) 보고 | `{{NS_ROOT}}` 링크 깨짐 0건 | PASS 2026-11-21: `ns-root-links` 통과 (링크 깨짐 0건) |
| V5.4 | 깨진 참조 해소 | `grep -n 'genre-dna-framework' core/skills/{bootstrap,character,plot-hook}/SKILL.md` | 세 곳 모두 `{{NS_ROOT}}/skills/design/references/genre-dna-framework.md` | PASS 2026-11-21: 세 곳 모두 `{{NS_ROOT}}/skills/design/references/genre-dna-framework.md` |
| V5.5 | 적용 횟수 | lock의 `rules` | `ns-root` 51, `cross-skill-ref` 5 | PASS(차이 있음) 2026-11-21: `ns-root` 51, `cross-skill-ref` **6**. 기대값 5는 감사가 백틱 없는 상대참조 `skills/polish/SKILL.md:93`(`references/project-config-template.md`, 같은 스킬 실존)을 놓친 값이다. Q5-A(상대참조 모두 고정 경로)와 V5.2에 따라 6곳 모두 바꾼다 |
| V5.6 | diff 범위 | `git diff --stat <그룹 4 커밋> -- core/agents core/skills`와 `git diff` 전수 검토 | 바뀐 줄이 경로 변수 줄과 상대참조 줄뿐 | PASS 2026-11-21: 22개 파일 57줄 변경 = 경로 변수 51줄 + 상대참조 6줄. 그 밖의 변경 없음 |
| V5.7 | 단위 테스트 | `node --test tools/test/rules/` | 통과 | PASS 2026-11-21: 규칙 테스트 10개 통과 (ns-root 2, cross-skill-ref 6, 레지스트리 2) |

## V6. 규칙 `tool-names`와 능력 용어집 (P1-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | P1-T06 담당분 처리 | 유예 목록에서 `task == "P1-T06"` 항목 수 | `0` | PASS 2026-11-21: 0건 (P1-T06 항목 10개 제거) |
| V6.2 | 남은 도구 이름 | `port` 사후 검사 보고의 `tool-name`, `claude-code` 출현 위치 | 모두 감사 문서상 담당이 P2인 구간(OV-xx, P2-T09 행) 안에 있음 | PASS 2026-11-21: 남은 `tool-name` 34건은 P2-T07 7, P2-T08 18, P2-T09 9 항목과 정확히 일치. `claude-code` 0건 |
| V6.3 | 구문 표 기대 횟수 | `node --test tools/test/rules/tool-names.test.ts`와 lock의 `tool-names` 횟수 | 통과. 구문별 기대 횟수와 실제 횟수가 같음 | PASS 2026-11-21: 테스트 7개 통과. 구문 40개 모두 기대 횟수와 일치(불일치 시 port 실패), lock `tool-names` 53 (구문 적용 횟수 합. 토큰 기준 `tool-name` 66 + `claude-code` 3 처리) |
| V6.4 | 용어집 완결성 | `protocol/capabilities.md` 열람 | 능력 ID 9개(read, write, edit, find, search, search.count, shell, web.search, web.fetch) 각각에 정의, 정본 표기, Claude Code / Pi / Oh My Pi / Antigravity 매핑, 부재 시 동작이 있음 | PASS 2026-11-21: 능력 ID 9개 각각 정의(2장·4장), 정본 표기(2장), 4개 호스트 매핑(3장), 능력이 없을 때(4장) |
| V6.5 | 매핑 근거 | 용어집 매핑과 `specs/audit/host-capabilities.md` 1장 대조 | 모든 매핑이 실측값과 같음 (예: Claude Code에 `Grep`, `Glob`, `WebFetch` 없음) | PASS 2026-11-21: 실측값과 일치 (Claude Code `Grep`·`Glob`·`WebFetch` 없음, Pi 검색·웹 없음, Oh My Pi `grep`·`glob`·`web_search`, Antigravity `run_command`·`search_web`). 실측 밖의 값(Pi·Oh My Pi read/write/edit, Oh My Pi web.fetch)은 "문서"로, Antigravity web.fetch는 "미확인"으로 표시 |
| V6.6 | F-03 중립화 | `core/agents/episode-creator.md`, `core/agents/quality-verifier.md`의 카운트 절차 열람 | "검색 카운트(search.count)" 표현, 스크립트 금지 유지, 단일 `grep -c` 허용 명시. 카운트 패턴(`있었다`, `고 있었다`, `것이었다`)과 상한(5, 3, 1)이 원본과 같음 | PASS 2026-11-21: 두 파일 모두 "검색 카운트(search.count)", 스크립트 금지 유지, 단일 `grep -c` 허용 명시, `capabilities.md` 링크. 패턴 `있었다`·`고 있었다`·`것이었다`, 상한 5·3·1 그대로 |
| V6.7 | F-04 셸 | `core/skills/create/SKILL.md`의 `wc -m`, `rm -f`, sleep 폴링 금지 줄 열람 | 셸 실행(shell) 능력 표현, 명령과 금지 의도 보존 | PASS 2026-11-21: `wc -m`(253, 333행), `rm -f`(372행)는 "셸 실행(shell)", 161행은 "셸 실행(shell)으로 sleep 폴링" 금지 유지 |
| V6.8 | 문장 검토 | `git diff <그룹 5 커밋> -- core` 전수 열람 | 조사·어미가 자연스럽고 의미 변화 없음. 검토 결과를 커밋 메시지 본문에 요약 | PASS 2026-11-21: 8개 파일 56줄 전수 검토. 조사·어미 자연스러움, 의미 변화 없음 (커밋 메시지 본문에 요약) |

## V7. 규칙 `writing-rules`와 템플릿 (P1-T07)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 폴백 문맥만 남음 | `grep -rn 'CLAUDE\.md' core` | 모든 출현이 기본값 정의 줄 5곳의 폴백 문구 안에 있음 (roadmap DoD) | PASS 2026-11-21: 5줄 (`design-big`:313, `project-config-template.md`:36, `rewrite`:227, `rewrite/references/design-document-map.md`:20, 22), 모두 폴백 문구 안. `PORTED_FROM.md`에는 없음 |
| V7.2 | 정본 의미 보존 | `core/skills/polish/references/12-axes.md` 33·55행 부근 열람 | "WRITING_RULES.md의 보이스표가 정본", "WRITING_RULES.md 호칭표" (roadmap DoD) | PASS 2026-11-21: 33행 "WRITING_RULES.md의 보이스표가 정본.", 55행 "WRITING_RULES.md 호칭표와 일치하는가?" |
| V7.3 | 기본값 | `grep -rn 'writing_rules' core` | 기본값이 모두 `WRITING_RULES.md` | PASS 2026-11-21: 기본값 표기 4곳(`design-big`:313, `project-config-template.md`:36, `rewrite`:196·227, `design-document-map.md`:20)이 모두 `WRITING_RULES.md` |
| V7.4 | 템플릿 (Q6-A) | `templates/WRITING_RULES.md` 열람 | 용도·폴백 안내, Q6 목록의 항목 제목과 한 줄 안내. 내용 예시 없음. 장르 한정 항목 표시 | PASS 2026-11-21: 용도·`writing_rules`·`CLAUDE.md` 이전·폴백 안내(주석), Q6 항목 11개 + 장르 한정 3개 제목과 한 줄 안내. 내용 예시 없음 |
| V7.5 | 적용 횟수와 테스트 | lock의 `writing-rules`, `node --test tools/test/rules/writing-rules.test.ts` | 횟수 20 (감사 19줄 20회), 테스트 통과 | PASS 2026-11-21: lock `writing-rules` 20, 테스트 5개 통과 |

## V8. 규칙 `command-prefix` (P1-T08)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V8.1 | 접두사 없는 명령 0건 | 감사 문서의 `command` 재현 명령을 `core`에 실행 | `project-config-template.md:272`("윤문/rewrite") 1줄 외 출력 없음 | PASS 2026-11-21: `project-config-template.md:272`("윤문/rewrite") 1줄 외 출력 없음 |
| V8.2 | `/ns-*` 표기 | `grep -rnoE '/ns-[a-z-]+' core \| sort \| uniq -c` | 원본에 나온 명령·별칭만 있음. 총 출현이 감사 값(49)과 같음 | PASS 2026-11-21: `/ns-create` 13, `/ns-polish` 18, `/ns-rewrite` 16, `/ns-lint` 1, `/ns-revise` 1, 합계 49 |
| V8.3 | 경로 보존 | `grep -rn 'skills/ns-' core` | 출력 없음 | PASS 2026-11-21: 출력 없음 |
| V8.4 | frontmatter | `create`, `polish`, `rewrite` `SKILL.md`의 description | `/ns-create`, `/ns-polish`, `/ns-lint`, `/ns-rewrite`, `/ns-revise` 표기. 1024자 이하 (V4.6 재확인) | PASS 2026-11-21: create `/ns-create`, polish `/ns-polish`·`/ns-lint`, rewrite `/ns-rewrite`·`/ns-revise`. frontmatter 검사 통과(1024자 이하) |
| V8.5 | 경계 사례 테스트 | `node --test tools/test/rules/command-prefix.test.ts` | plan 8.2의 바꿈·바꾸지 않음 사례 모두 통과 | PASS 2026-11-21: 4개 테스트 통과 (바꿈 12종, 바꾸지 않음 9종, 명령·별칭 12개, 멱등) |
| V8.6 | 적용 횟수 | lock의 `command-prefix` | `49` | PASS 2026-11-21: `49` (감사 33줄 49회와 같음) |

## V9. 중간 리뷰

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V9.1 | 보고 | plan 9.1 보고 내용 | 사용자에게 전달됨 | PASS 2026-11-21: 규칙별 횟수, 파일별 diff, 대표 치환 예시, 남은 유예 목록, 검토 요청 사항을 사용자에게 보고 |
| V9.2 | 반영 | 리뷰 지적 사항 목록 | 모두 반영되었거나, 보류 사유와 사용자 동의가 기록됨 | PASS 2026-11-21: 사용자 승인("승인한다"). 지적 사항 없음, 보고한 판단 4건(상대참조 6곳, 명령 경계 정규식, tool-names 범위, 매핑 출처 표시) 그대로 확정 |

## V10. `AGENTS.md` 진입점 템플릿 (P1-T10)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V10.1 | 템플릿 테스트 | `node --test tools/test/templates.test.ts` | 마커 한 쌍, 자리표시자 4종, 명령 12개, 금지 토큰 0건 | PASS 2026-11-21: 7개 테스트 통과 (마커 한 쌍, 자리표시자 4종, 명령 12개, 금지 토큰 0건, 순서·프로토콜·폴백, 능력 용어 일치, WRITING_RULES 제목) |
| V10.2 | 자족성 | 템플릿만 열람 (roadmap DoD) | 명령, 순서, 프로토콜 읽기 지시, 집필 규칙 폴백, 능력 수준 표시 자리가 있어 다른 문서 없이 사용 순서를 알 수 있음 | PASS 2026-11-21: 템플릿만으로 명령 12개와 스킬 파일 위치, 권장 순서, `.novel-studio/protocol/` 읽기 지시, 능력 수준 뜻과 표시 자리, 집필 규칙 폴백을 알 수 있음 |
| V10.3 | 표기 일치 | 템플릿의 명령·능력 용어를 `core/`, `protocol/capabilities.md`와 대조 | 같은 표기 | PASS 2026-11-21: 명령 표기는 `port/commands.ts`·`core/`의 `/ns-*`와 같고, 능력 용어 "파일 읽기(read)", "검색 카운트(search.count)"는 `capabilities.md`와 같음 (테스트로 확인) |

## V11. Phase 종료 검사 (roadmap P1 Exit Criteria)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V11.1 | 전체 검증 | `npm run verify; echo $?` | 종료 코드 `0` | PASS 2026-11-21: 종료 코드 0 (테스트 82개, 재현성 확인) |
| V11.2 | 남은 토큰은 P2 몫뿐 | `port/deferred-tokens.json`에서 `task`가 `P1-`로 시작하는 항목 수 | `0` | PASS 2026-11-21: `0` |
| V11.3 | 남은 토큰 분류 | 유예 목록의 토큰 ID 집합 | 오케스트레이션 문법(`team-*`, `send-message`, `task-*`, `subagent-type`, `agent-type`, `general-purpose`, `run-in-background`, `agent-call`, `agent-tool`, `read-permission`, `dot-claude`, `agent-team`)과 P2 구간 안의 `tool-name`뿐. `claude-plugin-root`, `command-unprefixed`, `claude-code` 0건 | PASS 2026-11-21: 토큰 ID 16종 = 오케스트레이션 문법 15종 + `tool-name`(P2-T07 7, P2-T08 18, P2-T09 9). `claude-plugin-root`, `command-unprefixed`, `claude-code` 0건 |
| V11.4 | 재현성 | 깨끗한 clone(`git clone --recurse-submodules <저장소> /tmp/ns-p1-clone`)에서 `npm ci && npm run verify` | 종료 코드 `0`, `git status --short` 출력 없음 | PASS 2026-11-21: 로컬 clone(`/tmp/ns-p1-clone`, 서브모듈 URL을 로컬 원본으로 바꿔 네트워크 없이 초기화)에서 `npm ci && npm run verify` 종료 코드 0, `git status --short` 출력 없음 |
| V11.5 | 최소 Node 버전 (가능하면) | Node 22.18 이상 최소 버전에서 `npm test` | 통과. 해당 버전이 없으면 N/A와 사유 | N/A 2026-11-21: 설치된 Node 22는 22.14.0(최소 22.18 미만, type stripping 기본 비활성)뿐이다. Node 26.13.0에서만 확인. 사용자 승인(2026-11-21) |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain`, `git submodule status` | 출력 없음, 커밋 `bb72065` 그대로 (접두 문자 없음) |
| C2 | 문서 링크 | `specs/`, `protocol/`, `templates/`의 `.md` 상대 링크 실존 확인 | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서·코드에 유니코드 그림문자가 없는지 확인 (`core/`의 원본 유래 기호는 제외) | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |
| C5 | `core/` 직접 편집 금지 | 커밋 직전 `npm run port:dry` | 종료 코드 `0` (커밋되는 `core/`가 `port` 결과와 같음) |
| C6 | 테스트 | `npm test` (그룹 1 이후) | 통과 |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [x] M1. V1 ~ V11의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다 (V11.5 N/A, 2026-11-21 사용자 승인. V5.5는 기대값과 다른 PASS, 사유 기록)
- [x] M2. 공통 검증 C1 ~ C6을 통과했다 (2026-11-21: 서브모듈 `bb72065` 무변경, 링크 91개 깨짐 0, 새 파일 그림문자 0건, `histories.md`는 사용자 편집분만, 커밋마다 `port:dry` 0, `npm test` 통과)
- [x] M3. roadmap.md P1 Exit Criteria를 충족한다 (V11.2, V11.3, V3.3, V11.4)
  - `ns port` 실행 시 남은 금지 토큰이 오케스트레이션 문법(P2 대상)뿐이다 (V11.2, V11.3)
  - `port --dry-run`이 재현성을 확인한다 (V3.3, V11.4)
- [x] M4. roadmap.md의 P1-T01 ~ P1-T10이 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다 (11.7 병합만 남음)
- [x] M5. requirements.md 5장의 미결 사항(Q1 ~ Q9)이 모두 답변되어 반영되었다 (2026-11-21: 모두 추천안)
- [x] M6. 헌장(mission, tech_stack, roadmap)이나 ADR이 바뀌었다면 사용자 리뷰를 받았다 (2026-11-21 승인). 변경: tech_stack 3장(Q3), 4.7(Q2, Q7), 7장(Q8)은 plan 0.4에서 반영(2026-11-21, 리뷰 대상). 반영 완료(커밋 `38b6c71`): tech_stack 9장(npm scripts), roadmap P1 체크와 P2-T05 ~ T09·P2 Exit DoD(Q2 유예 목록)
- [x] M7. 중간 리뷰(V9)가 끝났다 (2026-11-21 승인)
- [x] M8. 사용자의 최종 승인을 받았다 (2026-11-21)

병합 방식: `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 후 `git submodule status`와 `npm run verify`를 다시 실행한다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-21 | 병합 대기 | M1(V11.5 N/A 승인), M6, M8 사용자 확인 대기. 그 밖의 항목 충족 |
| 2026-11-21 | 병합 가능 | 사용자가 V11.5 N/A, 헌장 변경, 최종 병합을 승인. M1 ~ M8 충족. `master`에 fast-forward 병합 |
