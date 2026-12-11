# Audit — smell 스모크 결과 (S4)

> 작업: S4-T03 ~ S4-T05, S4-T07 · 명세: [S4 requirements](../2026-12-11-phase-4-validation/requirements.md) · 체크리스트: [docs/smoke/claude-code.md](../../../../docs/smoke/claude-code.md) 8장, [pi.md](../../../../docs/smoke/pi.md) 8장, [oh-my-pi.md](../../../../docs/smoke/oh-my-pi.md) 5장
> 샌드박스: 저장소 밖 `~/novels/ns-sandbox/s4/<host>-<level>/` · 저장소 사본: `examples/mini-novel/_smoke/<host>-<level>-smell/`

## 1. 공통 시드

| 항목 | 값 |
|---|---|
| 원천 | `~/novels/ns-sandbox/p4/claude-code-L2/` (0.1.0 설치, P4 스모크 완주. 커밋 `9d76b55`는 설치 시점이고 산출물은 커밋되지 않은 채 남아 있다. 읽기만 함) |
| 위치 | `~/novels/ns-sandbox/s4/_seed/` (2026-12-11 생성) |
| 뺀 것 | 설치 파일, `.git/`, `_logs/`, polish 기록·보고서·블랙보드 (체크리스트 8.2) |
| 파일 | 80개: `_workspace/` 31, `design/` 5, `episode/` 5, `revision/` 37, `novel-config.md`, 제안서 |
| 목록 | `~/novels/ns-sandbox/s4/_seed.sha256` (sha256 `4cd1129b3d96de62aaf0ed46681a7194a60632cf3628d58b6fb4e06f0648e65b`) |
| 시드 확인 | 임시 사본에 Claude Code 설치 후 `verify-project`: PASS 16, FAIL 6(V-S7, V-S8, V-J3, V-J4, V-B2, V-B3 — 모두 polish 기록), N/A 3(V-X1 ~ V-X3) |
| `WRITING_RULES.md` | P4 설치본은 0.1.0 템플릿 그대로였다(차이 0). 새 설치본 템플릿(AI 냄새 절 포함)을 쓴다 |

원고 (P4에서 polish를 한 번 거친 글):

| 화 | sha256 | 글자수 (`wc -m`) |
|---|---|---|
| ep001 | `cc53f6cd1d0c46d277d7a29648280408f8bfe74f7150c809fd254b2438287e10` | 6,736 |
| ep002 | `9cb5da71b4d8a7b08302b392bc4ed95c37e3576f4321bbf4c33f61829b4b2050` | 7,692 |
| ep003 | `51323536870bcbfaa93472c94d7e146fcdabc1c129992162fc63276b1d06d03b` | 7,773 |
| ep004 | `1f0615771260dae9c8693013cc02c398d2b1a172318e8c208c03b41a0c0f6b92` | 8,000 |
| ep005 | `e7bfee990de6cabdd0db5dbca289dcbef0bd1c393ee79d7ee930fbaf0116899c` | 7,706 |
