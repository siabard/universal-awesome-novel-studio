# S5 Plan — 문서와 릴리스 (Docs & Release)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S5](../roadmap.md#s5-문서와-릴리스)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `docs(S5-T01): smell user guide`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다. 표시한 선택지는 추천안 기준이며, 답이 다르면 착수 전에 고친다.

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 Oh My Pi L0 T05]
  G1 --> G2[2 사용 가이드 T01]
  G2 --> G3[3 튜토리얼·호스트 가이드 T02]
  G2 --> G4[4 README·랜딩 T03]
  G3 --> G5[5 CHANGELOG·버전 T04]
  G4 --> G5
  G5 --> G6[6 Exit 확인]
  G6 --> G7[7 병합·태그 T04]
```

## 0. 사전 작업

- [x] 0.1 requirements.md 5장 Q1 ~ Q12의 답을 받아 `histories.md`에 기록하고, 답이 추천안과 다르면 이 plan과 validation을 고친다
- [x] 0.2 커밋: `docs(S5): record Q1-Q12 decisions`

## 1. Oh My Pi 기본 수준 L0와 L0 스모크 (S5-T05, D5, ADR-0022)

- [x] 1.1 `hosts/oh-my-pi/host.json` `defaultLevel`을 `"L0"`로 바꾼다(이 한 필드만, D1 예외)
- [x] 1.2 기대값이 바뀌는 테스트(`hosts.test.ts`, `build-cli.test.ts`, `host-oh-my-pi.test.ts` 스냅샷, 설치 수명주기 테스트 중 Oh My Pi 기본 수준을 쓰는 것)를 고치고, L0 렌더링 스냅샷을 더한다. L2 스냅샷은 `--level L2` 렌더링으로 남긴다
- [x] 1.3 기존 L2 설치본 `update`가 L2를 유지하는지 테스트로 확인(설치 기록 수준 우선, 기존 규칙)
- [x] 1.4 tech_stack 4장 비고, mission 4장 표(이미 갱신), 이전 헌장 호스트 표를 가리키는 문장이 있으면 ADR-0022 링크
- [x] 1.5 `npm run verify` 통과. 커밋: `feat(S5-T05): Oh My Pi default capability level L0`
- [x] 1.6 L0 smell 스모크: 공통 시드(`~/novels/ns-sandbox/s4/_seed/`)를 `~/novels/ns-sandbox/s5/oh-my-pi-L0/`에 복사(2026-12-12 정정: 이 작업 사본에 S4 시드가 없어 `examples/mini-novel/tutorial-pi-L0/`로 S5 시드 `~/novels/ns-sandbox/s5/_seed/`를 만들어 썼다. histories "S5 착수", `docs/smoke/oh-my-pi.md` 6장), 기본 설치(`install --host oh-my-pi`, `install.json` `level: L0` 확인), `docs/smoke/claude-code.md` 8장 단계 S1 ~ S6. L0 관찰(저하 알림, 역할 전환 선언, 역할 파일 재읽기)은 `docs/smoke/pi.md` 8장 항목으로 기록
- [x] 1.7 S5 검사(`verify-project` FAIL 0, `check --target`, 원고 밖 파일 무변경)와 사본 `examples/mini-novel/_smoke/oh-my-pi-L0-smell/`
- [x] 1.8 품질 검토(S4 Q10 방법): `audit/smell-quality-review.md`에 Oh My Pi L0 절, 사용자 EP001 표본 확인. 보존 위반이 있으면 S4-T07처럼 고치고 다시 확인
- [x] 1.9 `audit/smell-smoke-results.md`에 Oh My Pi L0 절, `docs/smoke/oh-my-pi.md` 5장에 L0 기본·L2 선택 표기
- [x] 1.10 커밋: `docs(S5-T05): record Oh My Pi L0 smell smoke`

## 2. 사용 가이드 `docs/smell.md` (S5-T01, Q1, Q7)

- [x] 2.1 절 구성: 언제 쓰는지(create 뒤, polish 전, 단독 사용), 실행 방법(인자 표: 화·범위·파일·프로젝트·`--report`·`--redo`, 같은 명령 재실행은 이어 가기), 진행 흐름(진단 → 백업 → 교정 → 재진단, 교정 최대 2회, RESIDUAL)
- [x] 2.2 산출물 읽는 법: `smell_plan.md` 줄 형식, 진단 보고서(판정, 집계, 검출 표, 패턴 집계), 변경 보고서, `prev-{K}/`
- [x] 2.3 되돌리기: `backup/ep{NNN}.r{K}.md`로 원고를 되돌리는 명령과, 되돌린 뒤 `--redo`로 다시 하는 법
- [x] 2.4 "AI 냄새 예외·추가 규칙" 작성 예(`허용:`, `추가:`, `등급:` 각 한 줄 이상, 캐릭터 말버릇은 적지 않아도 됨), 절이 없는 기존 설치본에 붙이는 법
- [x] 2.5 카탈로그 범주 요약 표(Q1)와 정본 링크, 원본 `TRANS` 축(5B `AITONE`, 5C `SEMANTIC`)과의 관계, polish와의 관계와 `SMK-1`(polish 뒤 `--report --redo`로 확인)
- [x] 2.6 출처: llm-smells(MIT), `extensions/PROVENANCE.md`, `NOTICE`. 지원 호스트: Pi(L0), Oh My Pi(L0 기본, L2 선택). Claude Code·Antigravity·Generic은 설치되지만 지원 대상이 아니거나 검증하지 않았다고 적는다(D6)
- [x] 2.7 `USER_DOCS`에 `docs/smell.md`를 더하고 문서 검사 통과
- [x] 2.8 커밋: `docs(S5-T01): smell user guide`

## 3. 튜토리얼과 호스트 가이드 (S5-T02, Q3, Q4, Q5, Q7)

- [x] 3.1 튜토리얼: 집필 다음에 "(선택) AI 냄새 제거" 장을 넣고 뒤 장 번호를 민다. 명령, 기대 관찰(S4 Pi L0: 진단·교정 흐름, 진행 기록 줄, 걸린 시간), 예시 산출물 링크(`_smoke/pi-L0-smell/`), `docs/smell.md` 링크. 0장 목차·13장 다음 단계·FAQ의 관련 문장, `/ns-` 자동완성 수 갱신
- [x] 3.2 `docs/hosts/pi.md`: smell 절(L0 실측 범위), 명령 수 13, P3-3·PL0-2 행에 smell 관찰 덧붙임, `SMK-1`
- [x] 3.3 `docs/hosts/oh-my-pi.md`: 기본 수준 L0로 4장 재구성(L0 기본, L2 선택은 `--level L2`와 v0.1.0·S4 실측), smell 절(L0 실측 범위, L2는 S4), 명령 수 13, `SMK-1`, L0에서 보인 제약(그룹 1 결과)
- [x] 3.4 `docs/hosts/claude-code.md`: 스킬 수 11·자동완성 13, "`/ns-smell`은 설치되지만 이 하네스의 smell 지원 대상이 아니다(원본이 Claude Code용)" 문단(D6). `SMK-2`는 싣지 않는다
- [x] 3.5 `docs/hosts/README.md`: 비교 표의 Oh My Pi 기본 수준 L0, 명령 수, 검증 범위에 smell 실측 범위(Pi L0, Oh My Pi L0·L2), Claude Code·Antigravity·Generic은 "smell 지원 대상 아님/미검증"
- [x] 3.6 `KNOWN_LIMITATIONS`에 `SMK-1`을 배정 문서와 함께 더하고 문서 검사 통과
- [x] 3.7 커밋: `docs(S5-T02): tutorial smell step and host guides`

## 4. README와 랜딩 페이지 (S5-T03, Q2, Q5, Q6, Q8, Q12)

- [x] 4.1 `README.md`·`README_KO.md`: 소개 목록에 AI 냄새 제거 한 줄, 명령 표 아래 "확장 명령" 표(Q2), 권장 순서에 `/ns-smell`, 지원 호스트 표의 Oh My Pi 기본 수준 L0와 smell 지원 범위(Pi, Oh My Pi만. Claude Code는 지원 대상 아님, D6), 저장소 구조의 `extensions/`·`specs/` 설명, 문서 표(Q8), 출처 절에 llm-smells
- [x] 4.2 `user-docs.test.ts`: 확장 명령 표 검사(행 집합 == `EXTENSION_SKILLS`, 원본 명령 칸 없음)를 더한다
- [x] 4.3 `index.html`: 명령 표 행, 명령 수 문구, 기능 카드, 출처(한국어·영어)
- [x] 4.4 문서 검사 통과
- [x] 4.5 커밋: `docs(S5-T03): README and landing page for /ns-smell`

## 5. CHANGELOG와 버전 (S5-T04, Q9, Q10)

- [x] 5.1 `CHANGELOG.md` `[0.2.0] - <날짜>` 절(Q9)과 링크 정의
- [x] 5.2 `package.json`·`package-lock.json` `0.2.0`, `npm run port`, 바뀐 파일이 D1 예외 4곳(+ `package-lock.json`)뿐인지 `git diff --stat`으로 확인
- [x] 5.3 `npm run verify` 통과(R3 포함)
- [x] 5.4 커밋: `chore(S5-T04): release 0.2.0`

## 6. Exit 확인

- [x] 6.1 `npm run verify` 통과
- [x] 6.2 5개 호스트 `install` 후 `check --target` 통과, 설치 기록의 포크 버전 `0.2.0`
- [x] 6.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 D1 예외 세 파일(`core/PORTED_FROM.md`, `port/upstream.lock.json`, `hosts/oh-my-pi/host.json`)뿐이다
- [x] 6.4 roadmap.md S5 체크, requirements 상태, validation 결과·머지 판정, `histories.md` 갱신
- [x] 6.5 커밋: `docs(S5): mark S5 done and record exit checks`

## 7. 병합과 태그 (S5-T04, Q11, D4)

- [x] 7.1 사용자 승인 (2026-12-12)
- [x] 7.2 `feature/smell-phase-5-docs-release` → `feature/add-ai-smell-detector` fast-forward (`adab2ca`. 로컬 기준 브랜치는 `origin/feature/add-ai-smell-detector`에서 만듦)
- [x] 7.3 `feature/add-ai-smell-detector` → `master` fast-forward, `master`에서 `npm run verify` (`f504427` → `adab2ca`, verify 0)
- [x] 7.4 `master`에 주석 태그 `v0.2.0`. push 없음 (태그 대상 `adab2ca`)
- [x] 7.5 병합·태그 기록(`histories.md`, roadmap S5 Exit)을 `master` 위 커밋으로 남긴다(v0.1.0의 `4c74147`과 같은 방식)
