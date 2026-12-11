# S5 Plan — 문서와 릴리스 (Docs & Release)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S5](../roadmap.md#s5-문서와-릴리스)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `docs(S5-T01): smell user guide`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다. 표시한 선택지는 추천안 기준이며, 답이 다르면 착수 전에 고친다.

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 사용 가이드 T01]
  G1 --> G2[2 튜토리얼·호스트 가이드 T02]
  G1 --> G3[3 README·랜딩 T03]
  G2 --> G4[4 CHANGELOG·버전 T04]
  G3 --> G4
  G4 --> G5[5 Exit 확인]
  G5 --> G6[6 병합·태그 T04]
```

## 0. 사전 작업

- [ ] 0.1 requirements.md 5장 Q1 ~ Q12의 답을 받아 `histories.md`에 기록하고, 답이 추천안과 다르면 이 plan과 validation을 고친다
- [ ] 0.2 커밋: `docs(S5): record Q1-Q12 decisions`

## 1. 사용 가이드 `docs/smell.md` (S5-T01, Q1, Q7)

- [ ] 1.1 절 구성: 언제 쓰는지(create 뒤, polish 전, 단독 사용), 실행 방법(인자 표: 화·범위·파일·프로젝트·`--report`·`--redo`, 같은 명령 재실행은 이어 가기), 진행 흐름(진단 → 백업 → 교정 → 재진단, 교정 최대 2회, RESIDUAL)
- [ ] 1.2 산출물 읽는 법: `smell_plan.md` 줄 형식, 진단 보고서(판정, 집계, 검출 표, 패턴 집계), 변경 보고서, `prev-{K}/`
- [ ] 1.3 되돌리기: `backup/ep{NNN}.r{K}.md`로 원고를 되돌리는 명령과, 되돌린 뒤 `--redo`로 다시 하는 법
- [ ] 1.4 "AI 냄새 예외·추가 규칙" 작성 예(`허용:`, `추가:`, `등급:` 각 한 줄 이상, 캐릭터 말버릇은 적지 않아도 됨), 절이 없는 기존 설치본에 붙이는 법
- [ ] 1.5 카탈로그 범주 요약 표(Q1)와 정본 링크, 원본 `TRANS` 축(5B `AITONE`, 5C `SEMANTIC`)과의 관계, polish와의 관계와 `SMK-1`(polish 뒤 `--report --redo`로 확인)
- [ ] 1.6 출처: llm-smells(MIT), `extensions/PROVENANCE.md`, `NOTICE`
- [ ] 1.7 `USER_DOCS`에 `docs/smell.md`를 더하고 문서 검사 통과
- [ ] 1.8 커밋: `docs(S5-T01): smell user guide`

## 2. 튜토리얼과 호스트 가이드 (S5-T02, Q3, Q4, Q5, Q7)

- [ ] 2.1 튜토리얼: 집필 다음에 "(선택) AI 냄새 제거" 장을 넣고 뒤 장 번호를 민다. 명령, 기대 관찰(S4 Pi L0: 진단·교정 흐름, 진행 기록 줄, 걸린 시간), 예시 산출물 링크(`_smoke/pi-L0-smell/`), `docs/smell.md` 링크. 0장 목차·13장 다음 단계·FAQ의 관련 문장, `/ns-` 자동완성 수 갱신
- [ ] 2.2 `docs/hosts/pi.md`: smell 절(L0 실측 범위), 명령 수 13, P3-3·PL0-2 행에 smell 관찰 덧붙임, `SMK-1`
- [ ] 2.3 `docs/hosts/oh-my-pi.md`: smell 절(L2 실측 범위, `task` 작업 1개씩), 명령 수 13, `SMK-1`
- [ ] 2.4 `docs/hosts/claude-code.md`: smell 문단(S3 로드·트리거 확인, 완주 스모크 안 함, 서브에이전트의 `report*` 쓰기 차단과 `diagnosis-{A}.md`), 스킬 수 11, `SMK-2`
- [ ] 2.5 `docs/hosts/README.md`: 비교 표 명령 수, 검증 범위에 smell 실측 범위, Antigravity·Generic 절에 "smell은 설치·렌더 검사만"
- [ ] 2.6 `KNOWN_LIMITATIONS`에 `SMK-1`, `SMK-2`를 배정 문서와 함께 더하고 문서 검사 통과
- [ ] 2.7 커밋: `docs(S5-T02): tutorial smell step and host guides`

## 3. README와 랜딩 페이지 (S5-T03, Q2, Q5, Q6, Q8, Q12)

- [ ] 3.1 `README.md`·`README_KO.md`: 소개 목록에 AI 냄새 제거 한 줄, 명령 표 아래 "확장 명령" 표(Q2), 권장 순서에 `/ns-smell`, 지원 호스트 절에 smell 검증 범위(Q5), 저장소 구조의 `extensions/`·`specs/` 설명, 문서 표(Q8), 출처 절에 llm-smells
- [ ] 3.2 `user-docs.test.ts`: 확장 명령 표 검사(행 집합 == `EXTENSION_SKILLS`, 원본 명령 칸 없음)를 더한다
- [ ] 3.3 `index.html`: 명령 표 행, 명령 수 문구, 기능 카드, 출처(한국어·영어)
- [ ] 3.4 문서 검사 통과
- [ ] 3.5 커밋: `docs(S5-T03): README and landing page for /ns-smell`

## 4. CHANGELOG와 버전 (S5-T04, Q9, Q10)

- [ ] 4.1 `CHANGELOG.md` `[0.2.0] - <날짜>` 절(Q9)과 링크 정의
- [ ] 4.2 `package.json`·`package-lock.json` `0.2.0`, `npm run port`, 바뀐 파일이 D1 예외 4곳(+ `package-lock.json`)뿐인지 `git diff --stat`으로 확인
- [ ] 4.3 `npm run verify` 통과(R3 포함)
- [ ] 4.4 커밋: `chore(S5-T04): release 0.2.0`

## 5. Exit 확인

- [ ] 5.1 `npm run verify` 통과
- [ ] 5.2 5개 호스트 `install` 후 `check --target` 통과, 설치 기록의 포크 버전 `0.2.0`
- [ ] 5.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 D1 예외 두 파일뿐이다
- [ ] 5.4 roadmap.md S5 체크, requirements 상태, validation 결과·머지 판정, `histories.md` 갱신
- [ ] 5.5 커밋: `docs(S5): mark S5 done and record exit checks`

## 6. 병합과 태그 (S5-T04, Q11, D4)

- [ ] 6.1 사용자 승인
- [ ] 6.2 `feature/smell-phase-5-docs-release` → `feature/add-ai-smell-detector` fast-forward
- [ ] 6.3 `feature/add-ai-smell-detector` → `master` fast-forward, `master`에서 `npm run verify`
- [ ] 6.4 `master`에 주석 태그 `v0.2.0`. push 없음
- [ ] 6.5 병합·태그 기록(`histories.md`, roadmap S5 Exit)을 `master` 위 커밋으로 남긴다(v0.1.0의 `4c74147`과 같은 방식)
