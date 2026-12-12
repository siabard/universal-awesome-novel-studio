# S2 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 한다. 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업 (plan 그룹 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor dbe913f HEAD && echo ok` | `ok` | PASS 2026-12-11 |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q11에 답과 날짜가 있음 | PASS 2026-12-11 |
| V0.3 | 대조문 원천 | `audit/fixture-sources.md` | Q9 답에 맞게 사용자 문단의 승인 또는 이월이 적혀 있음 | PASS 2026-12-11: 승인(전문, Apache-2.0) |

## V1. 카탈로그와 R11 (S2-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 항목 수 | 카탈로그 파서 테스트 | 30개(A 10, B 8, C 6, D 6), `count` 7 / `screen` 14 / `judge` 9, MAJOR 6 / MINOR 24 | PASS 2026-12-11 |
| V1.2 | 명세 일치 | 명세 비교 테스트 (Q8) | ID·이름·등급·방식·패턴·기준이 명세 7장과 같음 | PASS 2026-12-11: 출처·대응 축·충돌·판정 기준·교정 방향과 서술 전용 여부까지 비교 |
| V1.3 | 문법 | R11, 문법 검사 단위 테스트 | 모든 패턴·대사 패턴이 6.2 부분집합이고 `RegExp(p, 'u')`로 컴파일됨. 금지 문법 사례마다 실패 | PASS 2026-12-11 |
| V1.4 | 출처 | R11 | 모든 출처 ID가 `PROVENANCE.md` 역참조 표에 있고, 표의 항목 ID가 카탈로그에 있음 | PASS 2026-12-11 |
| V1.5 | 위반 픽스처 | `check-repo.test.ts` | 필드 누락, ID 중복, 금지 문법, 없는 출처 ID가 각각 R11 실패 | PASS 2026-12-11: R11 규칙은 smell-catalog.test.ts(필드·ID·범주·문법·대사 패턴·judge 패턴·이름표·출처), 저장소 사본은 check-repo.test.ts(문법, 출처) |
| V1.6 | 저장소 검사 | `node tools/ns.ts check` | R1 ~ R11 PASS | PASS 2026-12-11 |

## V2. 교정 지침 (S2-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 범주별 예시 | 지침 테스트 | A ~ D 모두 전후 예시 하나 이상 | PASS 2026-12-11: 15개 |
| V2.2 | 예시 무검출 | 지침 테스트 (Q6) | 지침의 "후" 문장과 카탈로그 "예"의 교정 후 문장에서 `count` 패턴 7개 일치 0줄 | PASS 2026-12-11: 지침 예시는 침묵 표현 미사용도 확인 |
| V2.3 | 원칙 | 열람 | 바꿔치기 금지, 자르기 우선, 사람 흉내 금지, 보존 대상, MOBILE·SILENCE·HOOK 처리가 있음 | PASS 2026-12-11 |

## V3. 역할 정의 (S2-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | detector 절차 | 열람 | 카탈로그·예외 규칙·보이스표·가드레일을 읽고, `count`는 `search.count`, `screen`은 `search`(Q7), 스크립트 작성 금지, 보고서 형식이 tech_stack 5.4와 같음 | PASS 2026-12-11 |
| V3.2 | rewriter 절차 | 열람 | 검출 위치와 앞뒤 문장만 고침, 불변 대상, MOBILE·SILENCE 확인, 변경 보고서·응답 파일 형식 | PASS 2026-12-11: 침묵 표현 줄 수를 교정 전후로 세어 비교 |
| V3.3 | 고치지 않는 파일 | 열람 | 두 역할 모두 원고 밖 설정 문서를 고치지 않는다고 명시 | PASS 2026-12-11 |
| V3.4 | 저장소 검사 | `node tools/ns.ts check` | R4 ~ R7 PASS | PASS 2026-12-11 |

## V4. 오케스트레이터 (S2-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 골격 안내 제거 | `grep -n '골격' extensions/skills/smell/SKILL.md` | 출력 없음 | PASS 2026-12-11 |
| V4.2 | 흐름 | 열람 | 인자 6형식, 초기화, 진단 → 백업 → 교정 → 재진단, 교정 최대 2회, RESIDUAL, `smell_plan.md`, 재개, `--report`, `/ns-polish` 안내 | PASS 2026-12-11 |
| V4.3 | 렌더링 | `extensions.test.ts`, 스냅샷 | L0 / L1 / L2 출력 경로가 같음. 그룹·출력 경로가 S1과 같음 (D8) | PASS 2026-12-11: 스냅샷 ext-smell.pi.L0~L2 갱신. reads 추가 |
| V4.4 | 스키마 | R7, I5 | PASS | PASS 2026-12-11 |

## V5. `WRITING_RULES.md` 절 (S2-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 절 제목 | `templates.test.ts` | `## AI 냄새 예외·추가 규칙`이 있음 | PASS 2026-12-11 |
| V5.2 | seed 보존 | 수명주기 테스트 | `update`가 기존 `WRITING_RULES.md`를 바꾸지 않음 | PASS 2026-12-11: 절 없는 기존 seed로 lifecycle 테스트 |
| V5.3 | 안내 | `SKILL.md` 열람 | 절이 없을 때 기본값으로 진행하고 추가 방법을 안내함 (Q11) | PASS 2026-12-11 |

## V6. 패턴 픽스처 (S2-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 주입 원고 | 픽스처 테스트 | `count`·`screen` 패턴(서술 차감 포함)의 일치 줄이 `expected.json`과 같음 | PASS 2026-12-11: 기대 목록은 fixture-sources.md 7장대로 `expected.md`(일치 줄 109행, 근접 음성 20행) |
| V6.2 | 대조문 | 픽스처 테스트 | 대조문마다 `count` 항목 검출 0건 | PASS 2026-12-11: 근대 소설 4편 발췌와 사용자 문단 전문 |
| V6.3 | grep 일치 | plan 6.3 | `/usr/bin/grep -cE`와 테스트 셈이 같음. 명령과 결과 요약을 이 칸에 기록 | PASS 2026-12-11: 픽스처 9개 × 21개 항목의 패턴·대사 패턴을 `/usr/bin/grep -cE`(BSD grep 2.6.0, `LC_ALL=en_US.UTF-8`과 `C`)와 `countLines`로 비교 720건, 차이 0 |
| V6.4 | 출처 표기 | `tools/test/fixtures/smell/README.md` | 작품·판본·oldid·저작권 근거, 사용자 문단의 배포 동의 | PASS 2026-12-11 |

## V7. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 전체 검증 | `npm run verify` | 통과 | PASS 2026-12-11: typecheck, test 470/470, port --dry-run 재현성, check R1 ~ R11 PASS 11 |
| V7.2 | 설치 검사 | 5개 호스트 `install --host <h> --target /tmp/ns-s2-<h>` 후 `check --target` | 5개 모두 PASS | PASS 2026-12-11: 5개 호스트 모두 I1 ~ I8 PASS 8 (I5가 smell 그룹을 정본과 대조) |
| V7.3 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | 출력 없음 | PASS 2026-12-11 |
| V7.4 | 로드맵 | roadmap.md S2 | S2-T01 ~ S2-T06 `- [x]` | PASS 2026-12-11 |
| V7.5 | 커밋 메시지 | `git log --oneline BASE..HEAD` | 작업 커밋마다 `S2` 또는 `S2-Tnn` | PASS 2026-12-11 |

**머지 가능 조건**: V0 ~ V7이 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 `feature/smell-phase-2-smell-skill`을 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 7.6).

| 판정 | 날짜 | 메모 |
|---|---|---|
| 머지 가능 → 사용자 승인, fast-forward 병합함 (`4ae9d69`) | 2026-12-11 | V0 ~ V7 PASS. 정정 4건(SM-A03 출처 표기, 파일 대상 번호 소문자, tech_stack 5.3 `{A}`, 기대 목록 `expected.md`) |
