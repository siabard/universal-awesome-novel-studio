# S5 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor 4d0e4e9 HEAD && echo ok` | `ok` | PASS 2026-12-11 |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q12에 답과 날짜가 있음(Q5는 D6, 추가 결정 D5) | PASS 2026-12-11 |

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
| V2.2 | 호스트 가이드 | `docs/hosts/*.md` | Pi·Oh My Pi smell 절, Oh My Pi 기본 L0, Claude Code는 "smell 지원 대상 아님"(D6), 명령·스킬 수가 실제 설치와 같음(`install` 후 파일 수로 확인) | |
| V2.3 | 알려진 제약 | `user-docs.test.ts` `KNOWN_LIMITATIONS` | `SMK-1`이 배정 문서에 있음, P3-3·PL0-2 행에 smell 관찰, 사용자 문서에 `SMK-2` 없음(D6) | |
| V2.4 | 문서 검사 | V1.3과 같음 | 통과 | |

## V3. README와 랜딩 페이지 (S5-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 명령 표 | `user-docs.test.ts` | 원본 대응표는 그대로 통과, 확장 명령 표의 행 집합 == `EXTENSION_SKILLS` | |
| V3.6 | 지원 범위 표기 | README 두 벌, `index.html`, CHANGELOG, `docs/smell.md` | smell 지원 호스트가 Pi(L0), Oh My Pi(L0 기본, L2 선택)뿐이고 Claude Code를 지원으로 적지 않음(D6) | |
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

## V6. Oh My Pi 기본 수준 L0 (S5-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 어댑터 변경 | `git diff BASE -- hosts` | `hosts/oh-my-pi/host.json`의 `defaultLevel` 한 줄만 | |
| V6.2 | 렌더·설치 | `npm test` (호스트·렌더·수명주기), `node tools/ns.ts hosts` | 기본 L0, 최대 L2, L0·L2 스냅샷, 기존 L2 설치본 `update`는 L2 유지 | |
| V6.3 | L0 스모크 | `audit/smell-smoke-results.md` Oh My Pi L0 절 | S1 ~ S6 완주, `verify-project` FAIL 0, `check --target` PASS, 원고 밖 파일 변경 0 | |
| V6.4 | L0 관찰 | 같은 문서 | 저하 알림, 역할 전환 선언, 역할 파일 재읽기 횟수 기록 | |
| V6.5 | 품질 | `audit/smell-quality-review.md` Oh My Pi L0 절 | 보존 위반 0, 사용자 EP001 표본 확인 | |
| V6.6 | 사본 | `examples/mini-novel/_smoke/oh-my-pi-L0-smell/MANIFEST.md` | sha256이 사본과 같음 | |

## V5. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 전체 검증 | `npm run verify` | 통과 | |
| V5.2 | 설치 검사 | 5개 호스트 `install` 후 `check --target` | 5개 모두 PASS, `install.json` 포크 버전 `0.2.0` | |
| V5.3 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | `core/PORTED_FROM.md`, `port/upstream.lock.json`, `hosts/oh-my-pi/host.json`만 (D1 예외) | |
| V5.4 | 로드맵 | roadmap.md S5 | S5-T01 ~ S5-T05 `- [x]` | |
| V5.5 | 병합과 태그 | `git log master`, `git tag -n v0.2.0` | `master`가 기준 브랜치와 같은 커밋을 포함, `v0.2.0` 주석 태그. push 없음 | |

**머지 가능 조건**: V0 ~ V4, V6, V5.1 ~ V5.4가 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 plan 7장 순서로 병합하고 태그를 만든 뒤 V5.5를 기록한다.

| 판정 | 날짜 | 메모 |
|---|---|---|
| | | |
