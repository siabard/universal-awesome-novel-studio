# 골든 프로젝트: 5화 미니 소설

결과 동등성(mission G2)과 Claude Code 회귀(G4)를 판정하는 기준 프로젝트다. 호스트가 달라도 같은 입력으로 같은 산출물 구조와 같은 판정 게이트 기록이 나와야 한다([ADR-0008](../../specs/archive/2026-11-20-universal/decisions/0008-local-only-validation.md)). 본문 품질은 자동 비교하지 않는다.

> 작업: P4-T02 · 근거: [mini-scale-analysis.md](../../specs/archive/2026-11-20-universal/audit/mini-scale-analysis.md) (방침 "장편으로 설계하고 처음 5화만 집필", S-1) · [Phase 4 requirements](../../specs/archive/2026-11-20-universal/2026-11-23-phase-4-validation/requirements.md) D8 ~ D17

## 구성

| 경로 | 내용 |
|---|---|
| [scenario.md](scenario.md) | 입력(장르·플랫폼·컨셉), 경로 5단계와 명령, 질문 답변 원칙, 호스트별 리서치 답, `rewrite` 비교 절차 |
| [novel-config.example.md](novel-config.example.md) | 5화 골든 경로의 `novel-config.md` 예시 (기준선에서 `writing_rules`만 바꿈). 값이 아니라 구조를 본다 |
| [expected.md](expected.md) | 기대 산출물 명세. `ns verify-project`의 검사 항목과 같다 |
| [_baseline/claude-code/](_baseline/claude-code/) | P0-T06 회귀 기준선: 원본 하네스(v1.1.0)를 Claude Code에서 실행한 산출물 91개 ([MANIFEST](_baseline/claude-code/MANIFEST.md), [RUN_LOG](_baseline/claude-code/RUN_LOG.md)). 고치지 않는다 |
| [tutorial-pi-L0/](tutorial-pi-L0/README.md) | 튜토리얼 예시: P4 Pi L0 스모크 산출물 전체(설치 파일·원자료 로그 제외, 126개, [MANIFEST](tutorial-pi-L0/MANIFEST.md)). 튜토리얼 각 단계가 여기에 연결된다. 한 번 실행한 결과이며 리서치 파일은 기준선 작품용이다 (Phase 5 Q2) |
| `_smoke/<host>-<level>/` | P4 스모크 실행의 판정 기록 사본(MANIFEST, `verify-project`·`check --target` 출력, `novel-config.md`, `create-plan.md`, `fix_plan.md`, 상태 파일). 원고·설계 전체는 저장소 밖 샌드박스에 둔다 (Phase 4 Q7) |

## 검사

```sh
# 기준선 (원본 하네스 산출물이라 자동으로 upstream 프로필: 블랙보드·WRITING_RULES.md 검사는 N/A)
node tools/ns.ts verify-project examples/mini-novel/_baseline/claude-code

# 이 하네스로 만든 소설 디렉토리 (.novel-studio/install.json이 있어 ported 프로필)
node tools/ns.ts verify-project ~/novels/ns-sandbox/p4/pi-L0

# 축약 스모크 (1화만)
node tools/ns.ts verify-project <dir> --episodes 1
```

종료 코드: 모든 항목이 PASS·WARN·N/A이면 `0`, FAIL이 있으면 `1`, 사용법 오류 `2`.

## 기준선 비교

스모크 결과는 [specs/archive/2026-11-20-universal/audit/smoke-results.md](../../specs/archive/2026-11-20-universal/audit/smoke-results.md)에 적는다. 비교 항목은 [expected.md](expected.md) 5장이다. 판정 결과(PASS/REWRITE/REVISE 횟수)와 글자수의 차이는 LLM 출력이 비결정적이라 실패가 아니라 기록 대상이다.
