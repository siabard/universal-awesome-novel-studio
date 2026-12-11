# 튜토리얼 예시: Pi L0로 만든 5화 미니 소설

[5화 미니 소설 튜토리얼](../../../docs/tutorial/mini-novel-5ep.md)의 각 단계에서 생기는 파일의 예시다. 이 하네스를 Pi(능력 수준 L0, 기본 설치)에 설치하고 골든 시나리오([scenario.md](../scenario.md))대로 한 번 실행한 결과를 그대로 복사했다.

| 항목 | 값 |
|---|---|
| 실행 | 2026-11-23, P4 Pi L0 스모크 ([smoke-results.md 2장](../../../specs/archive/2026-11-20-universal/audit/smoke-results.md#2-pi-l0)) |
| 호스트·모델 | Pi 1.5.2, `anthropic` / `claude-opus-5-5`, thinking `medium` |
| 하네스 | 커밋 `ef2286f` (설치 `node tools/ns.ts install --host pi --target <dir>`, L0, stub) |
| 입력 | 회귀 + 전문가물, 문피아, "회귀한 지방 소도시 약사가 동네 약국을 살린다". 기획안 1번 |
| 결과 | 5화 완주, `verify-project` PASS 22 |
| 파일 목록·해시 | [MANIFEST.md](MANIFEST.md) |

## 읽을 때 주의

- **한 번 실행한 결과다.** 모델 출력은 매번 다르다. 여러분의 결과와 비교할 기준은 파일 구조와 판정 기록(`node tools/ns.ts verify-project`)이지 문장이 아니다.
- **리서치 파일(`_workspace/00_research/R*.md`)은 이 작품용이 아니다.** 이 실행은 수동 리서치(질문에 2번)를 골랐고, 기준선 작품([`_baseline/claude-code/`](../_baseline/claude-code/))의 리서치 자료를 그대로 넣었다. 그래서 인물·지명이 이 작품과 맞지 않고, 모델도 그 사실을 알아채 참고로만 썼다(smoke-results 2.6 #3). 여러분은 자기 작품용 자료를 준비한다. 형식만 참고한다.
- **`WRITING_RULES.md`는 비어 있는 템플릿 그대로다.** 이 실행은 집필 규칙을 채우지 않았고, 집필·윤문 역할이 "집필 규칙이 비어 있다"고 알렸다. 튜토리얼은 설계 직후 이 파일을 채우라고 안내한다.
- **글자수**: 윤문 후 4,969 ~ 5,251자다. EP004(4,969자)는 원본 집필 기준의 하한 5,000자에 조금 못 미친다. 윤문의 분량 기준이 상대 변화(±15%)뿐이라 생긴 일로, 원본 방법론의 성질이다(PL0-1).
- **설치 파일은 없다.** `.novel-studio/`, `.pi/`, `AGENTS.md`는 빠져 있다. 그래서 이 디렉토리를 검사할 때는 프로필을 지정한다:

  ```sh
  node tools/ns.ts verify-project examples/mini-novel/tutorial-pi-L0 --profile ported
  ```

## 단계별 파일

| 단계 | 명령 | 생기는 파일 (예시) |
|---|---|---|
| 기획 | `/ns-propose` | [제안서](회귀한%20약사가%20동네%20약국을%20살림_제안서.md), `_workspace/01_proposals.md`, 리서치 R1·R2·R5, `_workspace/00_research/_status.md` |
| 큰 설계 | `/ns-design-big` | `design/`의 부트스트랩·캐릭터시트·플롯훅가이드, [novel-config.md](novel-config.md), `_workspace/_handoff/`, `_workspace/_status/design-big-*.md`, 리서치 R3 ~ R6 |
| 작은 설계 | `/ns-design-small` | `design/`의 세부캐릭터시트·세부플롯훅가이드 `_1~25화`, `_workspace/00_design-small_context_1~25화.md`, 리서치 R7·R8 |
| 집필 | `/ns-create EP001-EP005` | `episode/ep001.md` ~ `ep005.md`, `revision/create-plan.md`, `revision/_workspace/01_* 02_* 04_*`, `revision/.design-hashes` |
| 윤문 | `/ns-polish` | `revision/fix_plan.md`, `revision/_workspace/07_*_report_ep*.md`, `revision/_workspace/_replies/polish-*` |
