# Phase 0 Plan — 저장소 재구성, 감사, 기준선

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P0](../roadmap.md#p0-저장소-재구성-감사-기준선)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `chore(P0-T01): add upstream submodule`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다 (2026-11-20 모두 확정).

## 실행 순서와 의존 관계

```
0 사전 작업(완료)
1 서브모듈 도입 (T01) ──> 3 종속성 감사 (T04) ──> 5 소규모 분석 (T05) ──┐
2 호스트 실측 (T02) ──> 4 Pi 서브에이전트 평가 (T03)                   ├──> 7 회귀 기준선 (T06) ──> 8 마무리
                                                    6 중간 커밋·리뷰 <─┘
```

그룹 1과 2는 서로 독립이라 순서를 바꿀 수 있다.

---

## 0. 사전 작업 (완료)

- [x] 0.1 `master`(`4cdc824`)에서 `feature/phase-0-restructure-audit` 브랜치를 만든다
- [x] 0.2 루트의 원본 스냅샷 잔여물을 `git rm`으로 삭제한다: `agents/`, `skills/`, `.claude-plugin/`, `.claude/settings.json`, `README.md`, `README_KO.md`, `index.html`, `.nojekyll`
- [x] 0.3 `specs/2026-11-20-phase-0-restructure-audit/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.4 사용자 리뷰를 받고 미결 사항 Q1~Q8의 답을 requirements.md에 반영한다
- [x] 0.5 사용자의 착수 지시를 받는다

## 1. 원본 서브모듈 도입 (P0-T01)

- [x] 1.1 서브모듈 고정 커밋 결정 (Q1: 스냅샷과 트리가 같은 원본 커밋. 없으면 가장 가까운 커밋)
  - 원본을 임시 위치(`/tmp/ns-upstream-probe/`)에 clone한다
  - 원본 커밋들 가운데 트리가 `c1ea295`와 같은 커밋을 찾는다
    - 비교 방법: `git archive c1ea295`와 각 원본 커밋의 `git archive` 파일 목록과 내용을 비교한다. 비교 대상에서 `specs/`는 제외한다
  - 결과를 `specs/audit/snapshot-vs-upstream.md`에 기록한다: 일치 커밋 또는 가장 가까운 커밋, 파일별 차이, 고정 커밋과 그 사유
  - 결과(2026-11-20): 원본 `main` HEAD `bb72065`와 완전히 일치. 이 커밋에 고정
- [x] 1.2 `git submodule add -b main https://github.com/MJbae/awesome-novel-studio upstream/awesome-novel-studio`를 실행하고 1.1에서 정한 커밋으로 `checkout`한다
- [x] 1.3 `NOTICE` 작성: 이 프로젝트가 MJbae/awesome-novel-studio(Apache-2.0)를 서브모듈로 포함하고 변환한다는 사실, 원본 저작권 표기, 원본 URL
- [x] 1.4 `.gitignore`를 이 프로젝트용으로 다시 쓴다
  - `dist/`, `node_modules/`, `.DS_Store`를 둔다
  - 원본 항목(`_workspace/`, `claudedocs/`, `.omx/`, `.claude/settings.local.json`) 중 필요한 것만 남기고, 남긴 이유를 주석으로 적는다
- [x] 1.5 임시 `README.md` 작성: 프로젝트 한 줄 소개, 저장소가 재구성 중이라는 사실, `git clone --recurse-submodules` 안내, `specs/` 링크
- [x] 1.6 검증: validation.md V1을 수행한다 (새 clone 테스트 포함)
- [x] 1.7 커밋 (Q2: 사전 작업 삭제분과 1.2~1.5를 한 커밋으로)

## 2. 호스트 능력 실측 (P0-T02)

- [x] 2.1 `specs/audit/host-capabilities.md` 양식 작성
  - 호스트별 표: 버전, 컨텍스트 파일, 스킬 위치, 슬래시 커맨드(`ns-` 하이픈 이름 사용 가능 여부), 서브에이전트(병렬 여부), 웹 검색, MCP, 프로젝트 신뢰 모델
  - 항목별로 확인 방법(실행한 명령 또는 조작)과 관찰 결과를 함께 적는다
- [x] 2.2 공통 실측 픽스처 준비 (`~/novels/ns-sandbox/host-probe/`)
  - 탐지용 더미 스킬 `ns-probe`, 더미 명령 `ns-probe`, `AGENTS.md` 표식 문장을 둔다
  - 호스트별 기대 위치에 배치한다
- [x] 2.3 Pi 실측: 문서로 확인한 사항(requirements 3.3)을 실제 실행으로 재확인한다. `/ns-probe` 명령, `/skill:ns-probe`, `AGENTS.md` 로드, `.pi/mcp.json` 인식을 확인한다
- [x] 2.4 Claude Code 실측: `.claude/skills/ns-probe/`가 `/ns-probe`로 호출되는지, `CLAUDE.md`의 `@AGENTS.md` import가 동작하는지, Agent 도구로 병렬 호출이 되는지, 에이전트 팀 실험 플래그가 필요한지 확인한다
- [x] 2.5 Oh My Pi 실측 (Q3: 에이전트가 CLI로 직접 실행). Pi와 다른 점(서브에이전트 도구, MCP, 스킬·명령 위치)을 중점적으로 확인한다
- [x] 2.6 Antigravity 실측 (Q3: 사용자가 실행한다)
  - 2026-11-20 진행 상황: Antigravity에 CLI(`agy` 1.4.12)가 있어 CLI 동작은 에이전트가 직접 실측했다. IDE 동작만 사용자 체크리스트로 확인한다 (체크리스트 전달, 결과 대기)
  - 에이전트가 `specs/audit/antigravity-checklist.md`를 작성한다. 내용은 픽스처 배치 위치, 조작 순서, 확인할 화면과 응답, 결과 기록 칸이다
  - 사용자가 실행하고 결과를 알려 주면 에이전트가 `host-capabilities.md`에 옮긴다
- [x] 2.6b OpenCode 참고 실측 (Q3: Tier 3, 에이전트가 CLI로 직접 실행). Exit Criteria에는 포함하지 않고 Generic 열과 P6-T03의 참고 자료로만 쓴다
- [x] 2.7 tech_stack.md 5장 매트릭스의 `(검증)` 표기를 실측 결과로 바꾼다. 결과가 기존 결정(예: 기본 능력 수준)과 다르면 해당 부분을 표시하고 사용자에게 보고한다
- [x] 2.8 검증 V2를 수행하고 커밋한다

## 3. Claude 종속성 전수 감사 (P0-T04)

- [x] 3.1 서브모듈 원본 전체에서 tech_stack.md 4.7의 금지 토큰, 도구 이름 지시어, 접두사 없는 명령 표기, 스킬 간 상대참조를 grep으로 추출한다. 사용한 grep 명령을 문서에 그대로 남긴다(재현용)
- [x] 3.2 추출 결과를 정독해 오탐(예: 일반 명사로 쓰인 "Read")을 제거하고, 놓친 표현(예: "Agent 도구를 사용하여", "한 메시지에 동시 호출")을 보강한다
- [x] 3.3 항목마다 처리 계층(rule / transform / overlay)과 담당 작업 ID(P1-T05 ~ P2-T09)를 배정한다
- [x] 3.4 오버레이 후보 구간은 제목 앵커 단위로 따로 정리한다 (P2-T04의 오버레이 설계 입력)
- [x] 3.5 문서 끝에 유형별, 계층별, 작업 ID별 집계표를 둔다
- [x] 3.6 검증 V4를 수행하고 커밋한다

## 4. Pi 서브에이전트 경로 평가 (P0-T03)

- [x] 4.1 후보 (a): Pi `subagent` 예제 확장을 `~/novels/ns-sandbox/pi-subagent/.pi/extensions/`에 프로젝트 로컬로 설치한다 (Q7: 전역 `~/.pi/agent/`는 바꾸지 않음). 병렬 2개 역할 호출, 결과 파일 쓰기, 컨텍스트 격리를 시험한다
- [x] 4.2 후보 (b): bash로 `pi -p --no-session` 서브프로세스 2개를 동시에 실행한다. 역할 파일 주입(`--append-system-prompt` 또는 `@file`), 결과 파일 쓰기, 종료 코드를 시험한다
- [x] 4.3 평가표 작성 (`specs/audit/pi-subagent-options.md`): 병렬성, 컨텍스트 격리, 설치 부담, 런타임 의존(ADR-0004 원칙 5), project trust 영향, 실패 처리, L1/L2 등급 판정
- [x] 4.4 `specs/decisions/0012-pi-subagent-path.md` 작성(채택이든 기각이든). `decisions/README.md` 목록을 갱신한다
- [x] 4.5 결론에 따라 tech_stack.md 5장의 Pi 기본 능력 수준 설명을 갱신한다
- [x] 4.6 검증 V3를 수행하고 커밋한다

## 5. 소규모(5화) 적합성 분석 (P0-T05)

- [x] 5.1 원본 프롬프트에서 규모를 전제한 규칙을 수집한다. 예: 25화 단위 설계, 핵심 역량 모듈 10개 이상, 무료 구간과 유료 전환, 50화 아크, `ep_range_table`
- [x] 5.2 규칙마다 5화 규모에서의 영향(무해 / 출력이 부자연스러움 / 실행 실패)을 판정한다
- [x] 5.3 규칙마다 처리 방침을 정한다: `novel-config.md` 설정으로 우회 / 튜토리얼에서 안내 / 오버레이(최후 수단, 방법론 변경이므로 사용자 승인 필요)
- [x] 5.4 골든 시나리오 입력과 5화용 `novel-config.md` 설정 초안을 문서에 넣는다 (Q5: 장르 "회귀 + 전문가물", 플랫폼 "문피아", 컨셉 "회귀한 지방 소도시 약사가 동네 약국을 살린다")
- [x] 5.5 검증 V5를 수행하고 커밋한다

## 6. 중간 커밋과 리뷰

- [x] 6.1 그룹 1~5의 결과를 커밋한 뒤 사용자에게 보고하고 리뷰를 받는다 (Q8)
- [x] 6.2 리뷰 결과를 반영한다. 특히 기준선 입력과 절차를 확정한다 (requirements 5.1: Q9 ~ Q12)

## 7. Claude Code 회귀 기준선 (P0-T06)

- [x] 7.1 기준선 실행 절차서 작성: `examples/mini-novel/_baseline/claude-code/RUNBOOK.md`
  - 환경 기록 항목: Claude Code 버전, 모델 Claude Opus 5.5 (`claude-opus-5-5`)와 effort medium (Q6), 원본 커밋, 실험 플래그
  - 실행 디렉토리: `~/novels/ns-sandbox/baseline-claude/` (D4)
  - 사전 점검: 대화형 세션에서 `TeamCreate` 도구가 있는지 확인하고 결과를 기록한다. 없어도 그대로 진행한다 (Q10)
  - 단계: `claude --plugin-dir <repo>/upstream/awesome-novel-studio` -> `/propose`(Q5 입력, 기획안 선택 기준 명시) -> `/design-big` -> `novel-config.md` 검토 포인트 확인(mini-scale 5장) -> `/design-small` EP001-EP025 (Q9) -> `/create EP001-EP005` -> `/polish`
  - 각 단계에서 관찰할 것: 판정 게이트 결과, 오류, 소요 시간
- [x] 7.2 기준선 실행 안내 (Q4: 사용자가 Claude Code 대화형으로 실행)
  - 실행 직전에 에이전트가 RUNBOOK을 바탕으로 사용자에게 자세히 설명한다. 설명할 내용은 사전 환경 설정(모델·effort 지정, 에이전트 팀 실험 플래그 등 환경 변수), 샌드박스 디렉토리 준비, 실행 명령, 단계별 입력 예문, 기획안 선택 기준, 각 단계에서 확인할 판정과 산출물, 중단·오류 시 대처, 산출물 수집 방법이다
- [x] 7.2b 사용자가 기준선을 실행하고, 에이전트는 사용자가 알려 준 관찰 결과를 `RUN_LOG.md`에 기록한다
- [x] 7.3 산출물을 `examples/mini-novel/_baseline/claude-code/`로 복사한다
  - 대상: `novel-config.md`, `design/`, `episode/`, `revision/`, `_workspace/`(보고서 파일)
  - `MANIFEST.md`(파일 목록, 크기, 해시)와 `RUN_LOG.md`(환경, 단계별 판정, 이상 사항)를 함께 둔다
- [x] 7.4 검증 V6을 수행하고 커밋한다

## 8. 마무리

- [x] 8.1 roadmap.md에서 P0-T01 ~ P0-T06을 `- [x]`로 바꾼다. 상단 작업 브랜치 표기를 Phase별 브랜치 운영으로 고친다 (D7)
- [x] 8.2 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 8.3 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 8.4 사용자 승인 후 `master`에 병합한다
