# S1 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 한다. 명령은 저장소 루트에서 실행한다고 가정한다. `BASE`는 `feature/add-ai-smell-detector`다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업 (plan 그룹 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 브랜치 기준 | `git merge-base --is-ancestor 4f57dd6 HEAD && echo ok` | `ok` | PASS 2026-12-11 |
| V0.2 | 미결 사항 답 | requirements.md 5장, `histories.md` | Q1 ~ Q12에 답과 날짜가 있음 | PASS 2026-12-11: 모두 추천안 |
| V0.3 | 헌장 정정 | tech_stack 9장 열람 | Q12 (a)면 포크 버전 갱신 시 `PORTED_FROM.md`의 포크 버전 행과 lock이 바뀐다는 문구로 고쳐져 있음 | PASS 2026-12-11 |

## V1. 레이아웃·골격 (S1-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 레이아웃 | `find extensions -type f \| sort` | `extensions/registry.ts`, `extensions/skills/smell/SKILL.md`, `extensions/agents/smell-detector.md`, `extensions/agents/smell-rewriter.md` (그룹 6 뒤 `PROVENANCE.md` 추가) | PASS 2026-12-11 |
| V1.2 | 타입 검사 대상 | `npm run typecheck`, `tsconfig.json` 열람 | `extensions/**/*.ts`가 `include`에 있고 통과 | PASS 2026-12-11 |
| V1.3 | 골격 규약 | 그룹 5 뒤 `node tools/ns.ts check`의 R4 ~ R7 | 확장 파일에서 실패 0건 | PASS 2026-12-11: R4 ~ R7 PASS |
| V1.4 | 골격 표시 | `extensions/skills/smell/SKILL.md` 열람 | 첫 단락에 "S2 전 골격, 실행하지 않는다"가 있고, 호출 블록 2개의 그룹·역할·출력 경로가 tech_stack 5.3과 같음 | PASS 2026-12-11 |
| V1.5 | port 재현성 | `npm run port:dry` | "재현성 확인: 생성 결과가 커밋된 core/와 lock에 일치한다" | PASS 2026-12-11 (그룹 1 뒤) |

## V2. 정본 로더 (S1-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 확장 렌더링 | `node tools/ns.ts build --host pi --out dist/pi` 후 `ls dist/pi/.novel-studio/skills/smell dist/pi/.novel-studio/agents/smell-*` | `SKILL.md`와 역할 2개가 있음 | PASS 2026-12-11 |
| V2.2 | core와 같은 렌더링 | S1-T02 스냅샷 테스트 | L0 / L1 / L2마다 확장 호출 블록이 표지 주석, `[역할 정의]` 문단, 출력 지시 문단으로 렌더링되고, 출력 경로가 세 수준에서 같음 | PASS 2026-12-11: extensions.test.ts, 스냅샷 ext-smell.pi.L0~L2 |
| V2.3 | 위반 픽스처 | S1-T02 테스트 | 레지스트리만 있는 이름, 디렉토리만 있는 이름, core와 같은 이름이 각각 렌더링 오류(파일 경로 포함) | PASS 2026-12-11 |
| V2.4 | 확장 없는 렌더링 불변 | 기존 렌더 테스트, 스냅샷 diff | 확장 없는 `Sources`의 결과가 바뀌지 않음. 갱신한 스냅샷의 차이는 확장 관련 줄뿐 | PASS 2026-12-11: 기존 스냅샷 갱신 0개. 확장 없는 Sources는 확장 파일 없이 렌더링되고 노출 검사 통과 |

## V3. 노출 이름과 명령 파일 (S1-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 호스트별 노출 | 5개 호스트 `node tools/ns.ts build --host <h> --out dist/<h>` 후 `find dist/<h> -path '*ns-smell*'` | requirements 3.3 표와 같음 (Claude Code 스킬만, Pi·Oh My Pi 스킬+명령 파일, Antigravity·Generic 스킬만) | PASS 2026-12-11: 5개 호스트 build 확인 |
| V3.2 | 명령 표 | `templates/AGENTS.block.md` 열람, `templates.test.ts` | `/ns-smell` 행이 `/ns-rewrite`와 별칭 사이에 있고, 권장 순서가 create -> smell -> polish | PASS 2026-12-11 |
| V3.3 | 표 불일치 실패 | S1-T03 위반 픽스처 테스트 | `/ns-smell` 행이 없거나 스킬 칸이 다르면 렌더링 실패 | PASS 2026-12-11: 모르는 행도 실패 |
| V3.4 | 노출 검사 | `render/exposure.test.ts` | `ns-smell`이 기대 집합에 있고, 접두사 없는 확장 스킬은 실패 | PASS 2026-12-11: 설치된 확장만 기대(installedExtensions) |
| V3.5 | 인자 줄 | `dist/pi/.pi/prompts/ns-smell.md`, `dist/claude-code/.claude/skills/ns-smell/SKILL.md` 열람 | 기존 명령과 같은 인자 전달 줄(`argsToken`, `skillArgsToken`)이 있음 | PASS 2026-12-11 |

## V4. 설치 수명주기 (S1-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 새 설치 기록 | 수명주기 테스트 | 확장 파일이 `install.json` `files`에 `managed`로 있음. `schema`는 1 (Q4) | PASS 2026-12-11 |
| V4.2 | 확장 없는 설치본 업데이트 | 수명주기 테스트 | 확장 파일이 더해지고, 사용자 수정 파일은 `.new`로 보호됨 | PASS 2026-12-11: 새로 만듦 5, 갱신 0, 고친 파일 바이트 그대로 |
| V4.3 | 기록 밖 파일 보호 | 수명주기 테스트 | 사용자가 만든 같은 경로 파일이 있으면 `.new` | PASS 2026-12-11 |
| V4.4 | 제거 | 수명주기 테스트 | 확장 파일 삭제, `_workspace/smell/`과 소설 산출물 보존 | PASS 2026-12-11 |
| V4.5 | 멱등 | 수명주기 테스트 | 두 번째 설치에서 바뀐 파일 0개 | PASS 2026-12-11 |
| V4.6 | 호스트 전환 | 수명주기 테스트 | `--switch-host` 뒤 이전 호스트의 `ns-smell` 노출 파일이 없음 | PASS 2026-12-11 |
| V4.7 | 실제 `v0.1.0` 설치본 | plan 4.5 수동 확인 | `update` 뒤 확장 파일 추가, `.new` 0개, `check --target` PASS. 명령과 출력 요약을 이 칸에 기록 | PASS 2026-12-11: `git archive v0.1.0`의 사본으로 `install --host pi` (새로 만듦 67) → 이 브랜치 `update` → 새로 만듦 5, 갱신 1(AGENTS.md), 그대로 66, .new 0. `check --target` PASS 8, WARN 0 |
| V4.8 | 설치기 변경 범위 | `git diff --stat BASE -- tools/lib/install` | 테스트가 요구한 수정만 있음. 없으면 출력 없음 | PASS 2026-12-11: 출력 없음 (설치기 수정 0) |

## V5. `ns check` (S1-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 저장소 검사 | `node tools/ns.ts check` | R1 ~ R10 PASS. R4 ~ R7 이름에 `extensions/`가 들어감 | PASS 2026-12-11: PASS 10. 이름에 대상 디렉토리를 적는 R4만 표기를 고쳤다(R5 ~ R7 이름에는 원래 대상 표기가 없다). 위치는 `extensions/…`로 보고한다 |
| V5.2 | 위반 픽스처 | `node --test tools/test/check-repo.test.ts` | 레지스트리 누락(R10), core 이름 충돌(R10), 확장 금지 토큰(R4), 깨진 링크(R6), 잘못된 `ns-invoke`(R7), 접두사 없는 `/smell`(R10)이 각각 해당 검사만 실패 | PASS 2026-12-11: 금지 토큰(R4)·링크(R6)·접두사 없는 `/smell`(R10)은 해당 검사만 실패. 등록 안 된 디렉토리·명령 표 누락은 렌더링도 실패하므로 R8이 함께, core 이름 충돌은 core 수정이라 R2가 함께 실패한다(기존 R5 테스트와 같은 방식). `extensions/` 없으면 R10 SKIP |
| V5.3 | 경계 규칙 일치 | R10 접두사 패턴 테스트 | `port/commands.ts` 경계 사례와 같은 입력에서 같은 판정 | PASS 2026-12-11: extensions.test.ts |
| V5.4 | 설치 모드 | `node --test tools/test/check-target.test.ts` | I3·I5가 확장을 대조. 확장 없는 설치본은 I3 경고만(Q6) | PASS 2026-12-11: I6도 접두사 없는 `/smell`을 줄 출처 기준으로 본다 |

## V6. 출처와 라이선스 (S1-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 출처 파일 | `extensions/PROVENANCE.md` 열람 | 저장소 URL, 커밋 `a3c4da34f1f22f954d08317662a9df178d30c50a`, 원천 sha256, MIT, 수용 방식, 대응표 요약과 링크 | PASS 2026-12-11: 문서 링크 테스트 대상에 `extensions/`를 더했다 |
| V6.2 | NOTICE | `grep -n 'shitijkarsolia' NOTICE`, 열람 | `Copyright (c) 2026 shitijkarsolia`와 MIT 허가 문구 전문 | PASS 2026-12-11 |
| V6.3 | 설치 제외 | `find dist -name PROVENANCE.md -o -name registry.ts` | 출력 없음 (D3) | PASS 2026-12-11: 5개 호스트 build 뒤 출력 없음 |

## V7. Exit Criteria와 머지 판정

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V7.1 | 전체 검증 | `npm run verify` | 통과 | PASS 2026-12-11: typecheck, test 458/458, port --dry-run 재현성, check R1 ~ R10 PASS 10 |
| V7.2 | 5개 호스트 빌드와 설치 검사 | 호스트마다 빈 디렉토리에 `install --host <h> --target /tmp/ns-s1-<h>` 후 `check --target` | 5개 모두 PASS, 노출 파일이 V3.1과 같음 | PASS 2026-12-11: 5개 호스트 모두 I1 ~ I8 PASS 8. 노출 파일 claude-code `.claude/skills/ns-smell/SKILL.md`, pi `.pi/skills/…`+`.pi/prompts/ns-smell.md`, oh-my-pi `.omp/skills/…`+`.omp/prompts/ns-smell.md`, antigravity `.agent/skills/…`, generic `.agents/skills/…` |
| V7.3 | 금지 영역 | `git diff --stat BASE -- core port upstream protocol hosts` | 출력 없음 | PASS 2026-12-11 |
| V7.4 | 로드맵 | roadmap.md S1 | S1-T01 ~ S1-T06 `- [x]` | PASS 2026-12-11 |
| V7.5 | 커밋 메시지 | `git log --oneline BASE..HEAD` | 작업 커밋마다 `S1` 또는 `S1-Tnn` | PASS 2026-12-11: 7개 커밋 모두 표기. T02·T03은 한 커밋(histories 기록) |

**머지 가능 조건**: V0 ~ V7이 모두 PASS 또는 사유가 적힌 N/A이고, 사용자가 승인했다. 조건을 만족하면 `feature/smell-phase-1-extension-foundation`을 `feature/add-ai-smell-detector`로 fast-forward 병합한다(plan 7.6).

| 판정 | 날짜 | 메모 |
|---|---|---|
| 머지 가능 → 사용자 승인, fast-forward 병합함 (`dbe913f`) | 2026-12-11 | V0 ~ V7 PASS. 정정 1건(tech_stack 5.3·ADR-0018의 L0 알림 문구), T02·T03 커밋 통합, 설치기 수정 0 |
