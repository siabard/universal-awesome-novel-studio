# S0 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 한다. 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다.
> grep 측정은 `/usr/bin/grep`(BSD grep)을 경로로 지정해 실행한다(requirements 3.6).
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업 (plan 그룹 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor 7d1130a HEAD && echo ok` | `ok` (Q1 (a)). Q1이 (b)면 `master`가 조상이고 아카이브 이동·헌장 커밋이 옮겨져 있음 | PASS 2026-12-11: `ok`, Q1 (a) 확정 |
| V0.2 | 미결 사항 답 | requirements.md 5장 열람 | Q1 ~ Q13에 답과 날짜가 있음 | PASS 2026-12-11: 모두 추천안 |
| V0.3 | 사용자 파일 보존 | `git diff BASE -- specs/features/add-ai-smell-detector/histories.md` | 에이전트 커밋이 이 파일을 바꾸지 않음 (사용자 커밋만) || N/A 2026-12-11: 사용자 지시("결정사항은 histories.md에 기록하라", S0 착수)로 에이전트가 이 파일에 기록을 덧붙였다. 사용자가 쓴 줄은 바꾸지 않았다 |

## V1. 링크·테스트 정리 (S0-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 링크 검사 | `node --test tools/test/docs-links.test.ts` | 모든 테스트 통과 | PASS 2026-12-11: 4/4 |
| V1.2 | 전체 테스트 | `npm test` | 통과 | PASS 2026-12-11: 443/443. 첫 실행에서 `render/fragments.test.ts`가 옛 ADR 경로로 실패해 고침(plan 1.6) |
| V1.3 | 아카이브는 링크만 바뀜 | `git diff -U0 BASE -- specs/archive \| grep -E '^[-+][^-+]' \| grep -vc ']('` | `0` (바뀐 줄이 모두 링크를 포함) | PASS 2026-12-11: 0 |
| V1.4 | 아카이브 줄 수 불변 | `git diff --numstat BASE -- specs/archive` | 파일마다 추가 줄 수와 삭제 줄 수가 같음 | PASS 2026-12-11: 11개 파일 모두 같음 |
| V1.5 | 필수 대상 목록 | `docs-links.test.ts` 열람 | `specs/roadmap.md`가 없고 Q4 결정대로의 경로가 있음 | PASS 2026-12-11 |
| V1.6 | 경로 안내 | `specs/README.md` 열람 | 헌장 위치, 진행 중인 기능, 옛 경로 -> 새 경로 대응이 있고, 링크가 아닌 경로 언급 9곳의 해석 안내가 있음 (Q3) | PASS 2026-12-11 |
| V1.7 | 링크 아닌 언급은 그대로 | `git diff --stat BASE -- port protocol hosts` | 출력 없음 (Q3 (a)) | PASS 2026-12-11 |

## V2. llm-smells 대응표 (S0-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 원천 고정 | `audit/llm-smells-mapping.md` 머리 | 저장소 URL, 커밋 `a3c4da34f1f22f954d08317662a9df178d30c50a`, 측정 방법, 실제 항목 수가 있음 | PASS 2026-12-11: 원천 파일 sha256도 기록 |
| V2.2 | 누락 없음 | 문서의 `S-` 행 수와 `D-` 행 수를 센다: `/usr/bin/grep -cE '^\| S-' audit/llm-smells-mapping.md`, `/usr/bin/grep -cE '^\| D-' audit/llm-smells-mapping.md` | V2.1에 적은 실제 항목 수와 같음 (예상 70, 121) | PASS 2026-12-11: 70, 121 |
| V2.3 | 처리 값 | 모든 행의 처리 칸 | 채택 / 변형 / 제외 / 통합(-> S-xx) 중 하나. 통합 대상 ID가 실존 | PASS 2026-12-11: 형식 위반 0, 없는 대상 0 |
| V2.4 | 제외 사유 | 제외 행 전부 | 사유 칸이 비어 있지 않음. E ~ G 범주 행은 모두 제외이고 사유가 있음 | PASS 2026-12-11: 빈 사유 0. 디렉토리 2 ~ 4장 행은 제외이거나 E ~ G(제외) 항목으로 통합 |
| V2.5 | 충돌 표시 | `/usr/bin/grep -cE '충돌:MOBILE' ...`, `'충돌:VOICE'` | 각각 1건 이상. 짧은 문장 연쇄(B5)와 감정 과잉 계열 행에 표시됨 | PASS 2026-12-11: 충돌 표시 13건(MOBILE 4, VOICE 8, HOOK 1). S-B5 충돌:MOBILE, S-C02 충돌:VOICE |
| V2.6 | 원문 과다 인용 없음 | 열람 | 원문 요지 칸이 한 줄 요약이다. llm-smells 원문 단락을 통째로 옮기지 않음(ADR-0017) | PASS 2026-12-11 |
| V2.7 | 신규 후보 | "신규 후보" 절 | 후보마다 출처 "S0 신규"와 표본 근거(그룹 3 링크)가 있음 | PASS 2026-12-11: N01 ~ N08 |
| V2.8 | 요약 표 | 문서 머리 | 범주별 채택·변형·제외·통합 건수의 합이 V2.2 행 수와 같음 | PASS 2026-12-11: 70, 121 |

## V3. 표본 조사 (S0-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 표본 목록 | `audit/smell-corpus-survey.md` | 파일마다 경로, 바이트, 글자 수, sha256, 실행, 모델(또는 "미확인")이 있음. 중복 sha256이 한 번만 집계됨 | PASS 2026-12-11: 45개 중 고유 27 |
| V3.2 | 해시 재현 | 저장소 안 표본: `shasum -a 256 examples/mini-novel/_baseline/claude-code/episode/*.md examples/mini-novel/tutorial-pi-L0/episode/*.md` | 문서의 해시와 같음 | PASS 2026-12-11: 10개 모두 일치 |
| V3.3 | 원고 무변경 | `git status --porcelain examples/` | 출력 없음 | PASS 2026-12-11 |
| V3.4 | 집계 | 열람 | 셀 수 있는 후보마다 패턴, 화당 최소·최대·중앙값, 실행별 평균이 있음 | PASS 2026-12-11: 38개 패턴, 실행 묶음 평균은 주요 10개 |
| V3.5 | 셈 재현 | 집계 표에서 후보 3개를 골라 `LC_ALL=en_US.UTF-8 /usr/bin/grep -cE '<패턴>' <파일>`을 다시 실행 | 문서 값과 같음 | PASS 2026-12-11: C-B1 34, C-N10 14, C-D01b 31을 셸 루프로 재현 |
| V3.6 | 셈 방식 | 문서의 측정 방법 절 | `grep -cE` 일치 줄 수만 썼다는 기록과 OS, grep 버전, 로캘이 있음 (D5) | PASS 2026-12-11 |
| V3.7 | polish 대응 | 열람 | `07_rule-checker_report_*`에서 모은 인용이 후보와 대응되어 있음 (Q8) | PASS 2026-12-11: 고유 보고서 24개, AITONE 줄 79 |
| V3.8 | 편향 기록 | 열람 | 모델·호스트 분포와 편향 설명이 있음 (Q7) | PASS 2026-12-11 |

## V4. 카탈로그 명세 (S0-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 필수 칸 | `audit/smell-catalog-spec.md` 항목 표 | 모든 항목에 ID, 이름, 범주, 등급, 방식, 출처, 판정 기준, 교정 방향이 있음. `count`·`screen`은 패턴과 기준값도 있음 | PASS 2026-12-11: 30개 |
| V4.2 | ID 형식과 유일성 | `/usr/bin/grep -oE 'SM-[A-D][0-9]{2}' audit/smell-catalog-spec.md \| sort \| uniq -d` 를 항목 표 범위에서 실행 | 항목 표 안에서 중복 출력 없음. 범주는 A ~ D뿐 | PASS 2026-12-11 |
| V4.3 | 기준값 근거 | `count` 항목 전부 | 기준값 칸에 survey 수치(중앙값·최대 등) 근거가 있음 | PASS 2026-12-11: 표본 열과 판정 기준 칸 |
| V4.4 | 패턴 부분집합 | 패턴 열에서 `\b`, `\d`, `\s`, `\w`, `(?`, `[[:`, `\1` ~ `\9`, `*?`, `+?`, `??` 검색 | 0건 | PASS 2026-12-11: 40개 패턴(대사 패턴 포함). 대괄호 안 비ASCII, `.{m,n}`도 0건 |
| V4.5 | grep과 JavaScript 일치 | 일회용 비교 스크립트 결과(문서에 표로 기록) | 모든 패턴 × 모든 표본에서 `/usr/bin/grep -cE`와 `RegExp`(`u`)의 일치 줄 수가 같음 | PASS 2026-12-11: 명세 4장 |
| V4.6 | 로캘 비교 | 같은 비교를 `LC_ALL=C`로 | 같음. 다른 패턴은 고쳤거나 `screen`으로 바꾼 기록이 있음 | PASS 2026-12-11: 서술 접두 패턴·SM-B05 처리 기록(명세 4장) |
| V4.7 | GNU grep | 문서의 패턴 검사 절 | "미확인(개발 머신에 GNU grep 없음), S4에서 확인"이 기록됨 | PASS 2026-12-11 |
| V4.8 | 원본 축 모순 없음 | 충돌 처리 절과 대응표의 `충돌:` 행 대조 | 대응표의 모든 `충돌:` 행에 처리 규칙이 있음. `MOBILE` 40자·3줄, `VOICE` 보이스표 우선, `SILENCE` 상한을 어기는 교정 방향이 없음 (D6) | PASS 2026-12-11: 명세 6장 |
| V4.9 | 판정 규칙 | 열람 | `CLEAN` 판정의 MINOR 화당 상한 값(Q10), 대사·서술 구분 규칙, 보이스표 말버릇 자동 허용 범위가 있음 | PASS 2026-12-11: MINOR 3, 명세 3·5장 |
| V4.10 | 역참조 | 열람 | 대응표의 채택·변형 행마다 대응하는 `SM-` ID 또는 "명세에서 제외(사유)"가 있음 | PASS 2026-12-11: 명세 8장 |
| V4.11 | 헌장 정합 | ADR 목록과 헌장 열람 | 헌장 결정이 바뀌었으면 ADR(0021~)과 헌장·`decisions/README.md` 수정이 같은 커밋에 있음. 바뀌지 않았으면 N/A (Q13) | PASS 2026-12-11: ADR-0021, tech_stack 5.4·6.1·6.2·6.3 |

## V5. 픽스처 원천 (S0-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 주입 원고 방식 | `audit/fixture-sources.md` | Q11 결정대로 양성·근접 음성 줄 수, 기대 검출 목록 형식, 파일 구성이 정해져 있음 | PASS 2026-12-11: fixture-sources 7장 |
| V5.2 | 대조문 저작권 | 같은 문서 | 출처마다 작가·작품·사망 연도(1962년까지), 원문 판본과 출처, 판단 근거가 있음. 사용자 문단이면 배포 동의 기록이 있음 || 부분 PASS 2026-12-11: 근대 소설 4편은 작가·사망 연도·판 ID·라이선스 틀·판단 근거 기록. 사용자 문단의 배포 동의는 문단을 받을 때 기록(S2-T06 전, histories "S0 마무리") |
| V5.3 | 사용자 승인 | requirements.md 5장 | 승인 날짜와 승인 범위가 기록됨 || 부분 PASS 2026-12-11: Q-F1 ~ Q-F3 승인과 근대 소설 4편 승인 기록. 사용자 문단 승인은 이월 |
| V5.4 | 픽스처 미작성 | `git diff --stat BASE -- tools/test/fixtures` | 출력 없음 (S2-T06에서 작성) || PASS 2026-12-11: 출력 없음 |

## V6. 범위 준수

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 금지 영역 무변경 | `git diff --stat BASE -- core port protocol hosts templates extensions upstream` | 출력 없음 || PASS 2026-12-11: 출력 없음 |
| V6.2 | 도구 변경 범위 | `git diff --name-only BASE -- tools` | `tools/test/docs-links.test.ts`, `tools/test/render/fragments.test.ts`만 (D1) || PASS 2026-12-11: docs-links.test.ts, render/fragments.test.ts |
| V6.3 | 서브모듈 무변경 | `git submodule status` | `bb720652a3ef0aadebe731309a4bc8d21a686aa4`, 접두 문자 없음 || PASS 2026-12-11: `bb72065` |
| V6.4 | 원문 미커밋 | `git diff --name-only BASE \| /usr/bin/grep -iE 'llm-smells\|LLM_SMELLS'` | `audit/llm-smells-mapping.md`만 (원문 사본 없음) || PASS 2026-12-11: llm-smells-mapping.md만 |

## V7. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 전체 검증 | `npm run verify` | 통과 (typecheck, test, `port --dry-run`, check) || PASS 2026-12-11: typecheck, test 443/443, port --dry-run 재현성, check R1 ~ R9 PASS |
| V7.2 | 대응표·명세 | V2, V4 | 모두 PASS. 원본 축과의 모순 0건 || PASS 2026-12-11: V2, V4 모두 PASS |
| V7.3 | 픽스처 원천 | V5 | 모두 PASS || 부분 PASS 2026-12-11: V5.1·V5.4 PASS, V5.2·V5.3 사용자 문단만 이월 |
| V7.4 | 로드맵 갱신 | roadmap.md S0 | S0-T01 ~ S0-T05가 `- [x]` || PASS 2026-12-11: S0-T01 ~ S0-T05 `- [x]` (T05는 사용자 문단 이월 메모) |
| V7.5 | 커밋 메시지 | `git log --oneline BASE..HEAD` | 작업 커밋마다 `S0-Tnn` 또는 `S0` 표기 || PASS 2026-12-11: 작업 커밋 6개 모두 S0 또는 S0-Tnn 표기 |

**머지 가능 조건**: V0 ~ V7의 모든 항목이 PASS 또는 사유가 적힌 N/A이고, 사용자가 대응표·카탈로그 명세·픽스처 원천을 승인했다. 조건을 만족하면 `feature/smell-phase-0-audit`를 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 7.6). `master` 병합은 S5에서 한다.

| 판정 | 날짜 | 메모 |
|---|---|---|
| 머지 가능, 사용자 승인 (2026-12-11), `feature/add-ai-smell-detector`로 fast-forward 병합 | 2026-12-11 | V0 ~ V7 모두 PASS 또는 사유 있는 N/A·부분 PASS. 부분 PASS는 사용자 문단 하나(S2-T06 전까지 받기로 이월, histories "S0 마무리"). 병합은 사용자 승인 뒤 plan 7.6 |
