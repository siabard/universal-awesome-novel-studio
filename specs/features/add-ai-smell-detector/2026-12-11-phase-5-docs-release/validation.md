# S5 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor 4d0e4e9 HEAD && echo ok` | `ok` | |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q12에 답과 날짜가 있음 | |

## V1. 사용 가이드 (S5-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 내용 | `docs/smell.md` | roadmap S5-T01의 항목(언제 쓰는지, 인자, 산출물 읽는 법, 백업에서 되돌리기, 예외·추가 규칙 작성 예, 카탈로그 범주 요약, `TRANS` 축과의 관계)과 `--redo`, polish와의 관계(`SMK-1`)가 있음 | |
| V1.2 | 정본과 일치 | 대조: `extensions/skills/smell/SKILL.md`, `smell-catalog.md`, `templates/WRITING_RULES.md` | 인자, 산출물 경로, 진행 기록 줄 형식, 범주별 항목 수, 예외 규칙 형식이 정본과 같음 | |
| V1.3 | 문서 검사 | `node --test tools/test/docs-links.test.ts tools/test/user-docs.test.ts tools/test/smoke-docs.test.ts` | 통과, `docs/smell.md`가 `USER_DOCS`에 있음 | |

## V2. 튜토리얼과 호스트 가이드 (S5-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 튜토리얼 | `docs/tutorial/mini-novel-5ep.md` | 집필과 윤문 사이에 smell 장, 기대 관찰이 S4 Pi L0 기록과 같음, 앵커 링크 유효 | |
| V2.2 | 호스트 가이드 | `docs/hosts/*.md` | Pi·Oh My Pi smell 절, Claude Code 문단(Q5), 명령·스킬 수가 실제 설치와 같음(`install` 후 파일 수로 확인) | |
| V2.3 | 알려진 제약 | `user-docs.test.ts` `KNOWN_LIMITATIONS` | `SMK-1`, `SMK-2`가 배정 문서에 있음, P3-3·PL0-2 행에 smell 관찰 | |
| V2.4 | 문서 검사 | V1.3과 같음 | 통과 | |

## V3. README와 랜딩 페이지 (S5-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 명령 표 | `user-docs.test.ts` | 원본 대응표는 그대로 통과, 확장 명령 표의 행 집합 == `EXTENSION_SKILLS` | |
| V3.2 | 두 언어 일치 | `README.md`·`README_KO.md`, `index.html` 한국어·영어 | 같은 절·같은 사실 | |
| V3.3 | 출처 | README 두 벌, `index.html` | llm-smells(MIT) 출처와 `NOTICE` 링크 | |
| V3.4 | 헌장 링크 (S0 이월) | README "Repository layout", "Documents" | `specs/features/`·`specs/archive/` 설명, 이 기능 헌장 링크 | |
| V3.5 | 문서 검사 | `npm test` | 통과 | |

## V4. CHANGELOG와 버전 (S5-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | CHANGELOG | `CHANGELOG.md` | `[0.2.0] - <날짜>` 절이 Q9 구성을 갖고, 검증 범위 표가 S3·S4 기록과 같음 | |
| V4.2 | 버전 일치 | `npm run check` R3 | `package.json`, `core/PORTED_FROM.md`, `port/upstream.lock.json`이 `0.2.0` | |
| V4.3 | 버전 커밋 범위 | `git show --stat <release 커밋>` | `package.json`, `package-lock.json`, `core/PORTED_FROM.md`, `port/upstream.lock.json`, (CHANGELOG·명세) 외 변경 없음 | |

## V5. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 전체 검증 | `npm run verify` | 통과 | |
| V5.2 | 설치 검사 | 5개 호스트 `install` 후 `check --target` | 5개 모두 PASS, `install.json` 포크 버전 `0.2.0` | |
| V5.3 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | `core/PORTED_FROM.md`, `port/upstream.lock.json`만 (D1 예외) | |
| V5.4 | 로드맵 | roadmap.md S5 | S5-T01 ~ S5-T04 `- [x]` | |
| V5.5 | 병합과 태그 | `git log master`, `git tag -n v0.2.0` | `master`가 기준 브랜치와 같은 커밋을 포함, `v0.2.0` 주석 태그. push 없음 | |

**머지 가능 조건**: V0 ~ V5.4가 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 plan 6장 순서로 병합하고 태그를 만든 뒤 V5.5를 기록한다.

| 판정 | 날짜 | 메모 |
|---|---|---|
| | | |
