# Phase 0 Validation — 검증 방법과 머지 판정

> 관련 문서: [requirements.md](requirements.md) · [plan.md](plan.md)
> 모든 검증은 로컬에서 수행한다(ADR-0008). 명령은 저장소 루트에서 실행한다고 가정한다.
> 결과는 각 항목의 "결과" 칸에 날짜와 함께 기록한다 (PASS / FAIL / N/A + 메모).

## V0. 사전 작업 (plan 그룹 0)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V0.1 | 원본 잔여물이 추적되지 않음 | `git ls-files agents skills .claude-plugin .claude index.html .nojekyll README_KO.md` | 출력 없음 | PASS 2026-11-20 |
| V0.2 | 남긴 파일 | `git ls-files -- ':!specs'` | `.gitignore`, `LICENSE`만 출력 (P0-T01 전 기준) | N/A 2026-11-20: P0-T01 전 기준 항목. T01 후에는 V1.6으로 대체 |
| V0.3 | 삭제분 복원 가능 | `git show c1ea295 --stat` | 스냅샷 파일 목록이 보인다 | PASS 2026-11-20 |

## V1. 원본 서브모듈 (P0-T01)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V1.1 | 서브모듈 등록 | `git config -f .gitmodules --get-regexp 'submodule\..*'` | `path = upstream/awesome-novel-studio`, `url = https://github.com/MJbae/awesome-novel-studio`, `branch = main` | PASS 2026-11-20 |
| V1.2 | 고정 커밋 | `git submodule status` | 접두 문자(`-`, `+`, `U`) 없이 `snapshot-vs-upstream.md`에 기록한 커밋이 출력됨 | PASS 2026-11-20: `bb72065` |
| V1.3 | 서브모듈 무변경 | `git -C upstream/awesome-novel-studio status --porcelain` | 출력 없음 | PASS 2026-11-20 |
| V1.4 | 스냅샷 대조 | `git archive c1ea295 \| tar -x -C /tmp/ns-snap` 후 `diff -r -x .git -x specs /tmp/ns-snap upstream/awesome-novel-studio` | 차이 없음. 차이가 있으면 그 내용이 `snapshot-vs-upstream.md`에 모두 기록되어 있음 | PASS 2026-11-20: 차이 없음 |
| V1.5 | 새 clone 재현 | `git clone --recurse-submodules <저장소 경로> /tmp/ns-clone-test` 후 `ls /tmp/ns-clone-test/upstream/awesome-novel-studio/skills` | 스킬 10개 디렉토리가 보임 | PASS 2026-11-20: 커밋 `2ca1b88` 기준, 서브모듈 `bb72065` 체크아웃 확인 |
| V1.6 | 루트에 원본 파일 없음 | `git ls-files \| grep -E '^(agents\|skills\|\.claude-plugin)/'` | 출력 없음 | PASS 2026-11-20 |
| V1.7 | 라이선스 고지 | `NOTICE` 열람 | 원본 이름, URL, Apache-2.0, 원본 저작권 표기가 있음 | PASS 2026-11-20 |
| V1.8 | `.gitignore` | 열람 | `dist/`, `node_modules/`이 있고, 원본에서 남긴 항목마다 이유 주석이 있음 | PASS 2026-11-20 |

## V2. 호스트 능력 실측 (P0-T02)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V2.1 | 미검증 표기 제거 | `grep -c "(검증)" specs/tech_stack.md` | `0`. 또는 남은 항목이 "미검증(사유)"로 바뀌고 사용자 승인 기록이 있음 |  PASS 2026-11-20: 0건 |
| V2.2 | 근거 기록 | `host-capabilities.md` 열람 | 모든 셀에 확인 방법(명령 또는 조작)과 관찰 결과가 있음. 문서로만 확인한 항목은 그렇다고 표시됨 |  PASS 2026-11-20: 확인/문서/미확인 구분 표기 |
| V2.3 | `ns-` 이름 사용 가능성 | `host-capabilities.md` | Tier 1 호스트에서 `ns-probe` 스킬과 명령이 실제로 호출되었음 |  PASS 2026-11-20: Claude Code `/ns-probe-claude`, Pi `/skill:ns-probe-pi`·`/ns-cmd-pi` 네이티브 확장 |
| V2.4 | 버전 기록 | `host-capabilities.md` | 호스트별 버전과 실측 날짜가 있음 |  PASS 2026-11-20 |
| V2.5 | 실측 주체 기록 | `host-capabilities.md` | Antigravity 열은 사용자 실측 결과임이 표시되고 `antigravity-checklist.md`와 연결됨. OpenCode는 참고용(Tier 3)으로 표시됨 | PASS 2026-11-20: CLI 에이전트 실측, IDE 사용자 실측(host-capabilities 2.1). OpenCode 참고용 표시 |

## V3. Pi 서브에이전트 평가 (P0-T03)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V3.1 | 두 후보 실험 | `pi-subagent-options.md` | (a), (b) 각각 실행 명령, 관찰 결과, 평가 항목 점수가 있음 |  PASS 2026-11-20: (a) 19.6초, (b) 21.2초, 둘 다 병렬 |
| V3.2 | ADR | `ls specs/decisions/0012-*.md`, `decisions/README.md` 목록 | ADR-0012가 있고 목록에 등록됨. 상태가 `채택`임 |  PASS 2026-11-20: ADR-0012 채택, 목록 등록 |
| V3.3 | 원칙 준수 | ADR-0012 본문 | 채택 시 L0 폴백 유지와 런타임 의존 영향이 명시되어 있음 |  PASS 2026-11-20: L0 기본 유지, CLI 공개 옵션만 의존 명시 |
| V3.4 | 사용자 환경 무변경 | 실험 전후로 `ls -la ~/.pi/agent/extensions` 출력과 `shasum ~/.pi/agent/settings.json` 값을 비교 | 사용자 전역 Pi 설정에 변화 없음 (Q7 (a) 채택 시) |  PASS 2026-11-20: `~/.pi/agent/extensions`, `agents` 없음 유지, settings.json 해시 935d35d 동일 |

## V4. Claude 종속성 감사 (P0-T04)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V4.1 | 재현성 | 문서에 적힌 grep 명령을 다시 실행 | 유형별 건수가 문서 집계표와 같음 (정독으로 제거한 오탐 수는 따로 표기) |  PASS 2026-11-20: 유형 11종 줄 수 일치 (명령 표기는 오탐 1줄 제외 명시) |
| V4.2 | 누락 없음 | `grep -rnoE 'CLAUDE_PLUGIN_ROOT\|TeamCreate\|TeamDelete\|SendMessage\|TaskCreate\|TaskGet\|subagent_type\|run_in_background\|Agent\(' upstream/awesome-novel-studio --include=*.md \| wc -l` | 문서의 해당 유형 항목 수 이상. 모든 일치 위치가 문서에 있음 |  PASS 2026-11-20: 출현 120건, 119줄 모두 목록에 있음 |
| V4.3 | 배정 완료 | 표에서 처리 계층 또는 담당 작업 열이 빈 행 수 | `0` |  PASS 2026-11-20: 286행 중 빈 칸 0 |
| V4.4 | 작업 ID 유효성 | 담당 작업 열의 ID가 roadmap.md에 존재 | 모두 존재 |  PASS 2026-11-20: 8개 작업 ID 모두 존재 |
| V4.5 | 깨진 상대참조 | 문서 열람 | `bootstrap`, `character`, `plot-hook`의 `references/genre-dna-framework.md` 항목이 있음 |  PASS 2026-11-20: D-063, D-064, D-222 |

## V5. 소규모 적합성 (P0-T05)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V5.1 | 규칙별 판정 | `mini-scale-analysis.md` | 모든 규칙에 영향 판정과 처리 방침이 있음 |  PASS 2026-11-20: 규칙 18개 모두 판정·방침 기재 |
| V5.2 | 오버레이 최소화 | 같은 문서 | 오버레이로 처리하는 항목마다 사용자 승인 기록이 있음 |  PASS 2026-11-20: 오버레이 0건 (승인 대상 없음) |
| V5.3 | 입력 확정 | 같은 문서 | 골든 시나리오 입력(Q5: 회귀 + 전문가물 / 문피아 / 회귀한 지방 소도시 약사가 동네 약국을 살린다)과 5화용 `novel-config.md` 초안이 있음 |  PASS 2026-11-20: 4장 입력, 5장 초안. 작은 설계 포함 여부(S-1)는 사용자 결정 대기 |

## V6. 회귀 기준선 (P0-T06)

| ID | 확인 내용 | 방법 | 기대 결과 | 결과 |
|---|---|---|---|---|
| V6.1 | 산출물 구조 | `ls examples/mini-novel/_baseline/claude-code/{novel-config.md,design,episode,revision}` | 모두 존재 | PASS 2026-11-21 |
| V6.2 | 에피소드 수 | `ls examples/mini-novel/_baseline/claude-code/episode/ep00[1-5].md \| wc -l` | `5` | PASS 2026-11-21: 5 |
| V6.3 | 설계 문서 | `design/` 열람, `novel-config.md`의 EP 범위 표 | 부트스트랩, 캐릭터시트, 플롯훅가이드와 작은 설계(EP001-EP025) 산출물이 있고, EP 범위 표에 세부 플롯 가이드 경로가 들어 있음 (Q9) | PASS 2026-11-21: 큰 설계 3종 + 세부 2종, EP001~EP025 행에 세부 경로 |
| V6.4 | 판정 기록 | `revision/fix_plan.md`와 `RUN_LOG.md` | 5화 모두 윤문 판정 기록이 있고, create 단계의 PASS/REWRITE 결과가 로그에 있음 | PASS 2026-11-21: fix_plan 5/5 [x], create·polish 판정 RUN_LOG 기록 |
| V6.5 | 환경 기록 | `RUN_LOG.md` | Claude Code 버전, 모델 `claude-opus-5-5`, effort medium, 원본 커밋(V1.2와 같음), 실험 플래그, 실행 날짜, `TeamCreate` 사전 점검 결과와 팀 대체 경로(Q10)가 있음 | PASS 2026-11-21: 사전 점검 TeamCreate 없음, 대체 경로 기록 (종료 시각은 보충 기록) |
| V6.6 | 무결성 목록 | `MANIFEST.md` | 모든 파일의 해시가 있고, `shasum -a 256`으로 다시 계산한 값과 같음 | PASS 2026-11-21: 91개 해시 일치 |
| V6.7 | 샌드박스 분리 | `git status --short` | 저장소에 `examples/` 외의 생성물(예: `AGENTS.md`, `.pi/`, `_workspace/`)이 없음 | PASS 2026-11-21: 생성물은 `examples/` 안에만 있음 |

## 공통 검증 (모든 커밋 전)

| ID | 확인 내용 | 방법 | 기대 결과 |
|---|---|---|---|
| C1 | 서브모듈 무변경 | V1.3 | 출력 없음 |
| C2 | 문서 링크 | `specs/` 아래 모든 `.md`의 상대 링크가 실존하는지 확인 (스크립트 또는 수동) | 깨진 링크 0 |
| C3 | 문자 규칙 | 새로 쓴 문서에 유니코드 그림문자가 없는지 확인 | 0건 |
| C4 | 사용자 파일 보호 | `git diff --stat specs/histories.md` | 에이전트가 만든 변경 없음 (사용자 편집분만 존재) |

## 머지 판정 (`master` 병합 가능 여부)

다음을 **모두** 만족하면 병합할 수 있다.

- [ ] M1. V0 ~ V6의 모든 항목이 PASS다. N/A 항목은 사유와 사용자 승인이 기록되어 있다 (2026-11-21: V0.2만 N/A, 사유 기재. 사용자 승인 대기)
- [x] M2. 공통 검증 C1 ~ C4를 통과했다 (2026-11-21. C3 예외: `RUN_LOG.md` 68줄의 화살표는 사용자 기록에 옮긴 Claude 출력이라 수정하지 않음)
- [x] M3. roadmap.md P0 Exit Criteria를 충족한다 (2026-11-21)
  - 원본이 서브모듈로 분리되어 있다
  - 호스트 매트릭스에 `(검증)` 항목이 없다
  - 종속성 목록의 모든 항목에 처리 계층과 작업 ID가 배정되어 있다
  - 기준선 스냅샷이 있다
- [x] M4. roadmap.md의 P0-T01 ~ P0-T06이 `- [x]`이고, 이 디렉토리의 plan.md 체크박스가 실제 상태와 같다 (2026-11-21)
- [x] M5. requirements.md 5장의 미결 사항(Q1 ~ Q8)이 모두 답변되어 반영되었다 (2026-11-20)
- [x] M6. 헌장(mission, tech_stack)이나 ADR이 바뀌었다면 사용자 리뷰를 받았다. 변경 예: 매트릭스 갱신, ADR-0012 추가 (2026-11-21: Q11 승인, ADR-0012와 매트릭스 갱신은 중간 리뷰 보고)
- [ ] M7. 사용자의 최종 승인을 받았다

병합 방식: `master`가 이 브랜치의 조상이면 fast-forward, 아니면 `--no-ff` 병합 커밋을 쓴다. 병합 후 `git submodule status`로 서브모듈 상태를 다시 확인한다.

판정 기록:

| 날짜 | 판정 | 메모 |
|---|---|---|
| 2026-11-21 | M2~M6 충족. M1(V0.2 N/A 승인), M7(최종 승인) 대기 | V0.2는 N/A(P0-T01 이전 기준 항목, V1.6으로 대체). 3단계 대화 저장 누락은 기준선 판정에 영향 없음(결과는 RUN_LOG에 기록) |
