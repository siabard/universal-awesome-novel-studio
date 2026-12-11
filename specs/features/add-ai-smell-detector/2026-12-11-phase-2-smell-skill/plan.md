# S2 Plan — smell 스킬 본문 (Smell Skill)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S2](../roadmap.md#s2-smell-스킬-본문)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(S2-T01): add smell catalog and R11`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다. 표시한 선택지는 추천안 기준이며, 답이 다르면 착수 전에 고친다.

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 카탈로그·R11 T01]
  G1 --> G2[2 교정 지침 T02]
  G1 --> G6[6 패턴 픽스처 T06]
  G2 --> G3[3 역할 정의 T03]
  G3 --> G4[4 오케스트레이터 T04]
  G4 --> G5[5 WRITING_RULES 절 T05]
  G5 --> G7[7 마무리]
  G6 --> G7
```

## 0. 사전 작업

- [x] 0.1 requirements.md 5장 Q1 ~ Q11의 답을 받아 `histories.md`에 기록한다
- [x] 0.2 Q3 (a)면 tech_stack 6.1 예시의 출처 필드를 원천 ID 형식으로 고친다
- [x] 0.3 Q9 (a)면 사용자 문단과 배포 동의 문장을 받아 `audit/fixture-sources.md`의 원천 승인을 마친다
- [x] 0.4 커밋: `docs(S2): record Q1-Q11 decisions`

## 1. 카탈로그와 R11 (S2-T01)

- [x] 1.1 `tools/lib/smell/catalog.ts`를 만든다 (Q1)
  - `parseCatalog(text)`: `### SM-…` 항목마다 필드(범주, 등급, 방식, 패턴[], 대사 패턴[], 기준, 출처, 대응 축, 판정 기준, 교정 방향, 예)를 읽는다. 위치(줄 번호)를 함께 돌려준다
  - `patternIssues(p)`: tech_stack 6.2 금지 목록(`\b`, `\d`, `\s`, `\w`, `(?`, 역참조, 비탐욕 수량자, POSIX 클래스, 대괄호 안 비ASCII, `.{m,n}`)과 `RegExp(p, 'u')` 컴파일
  - `dialoguePattern(p)`: `^(["']|“|‘).*(<p>)` (ADR-0021)
  - `countLines(text, p)`, `narrativeCount(text, p)` = 전체 − 대사 (D5)
- [x] 1.2 `extensions/skills/smell/references/smell-catalog.md`를 쓴다
  - 머리말: 읽는 법(방식, 셈, 대사·서술, 등급 승격, `CLEAN` 판정, 원본 축 충돌 처리 — 명세 2 ~ 3, 5 ~ 6장 요약)
  - 항목 30개: tech_stack 6.1 형식 + 대사 패턴. 패턴 둘은 Q2 형식. 출처는 Q3 형식. "예"는 교정 전 -> 후 한 쌍
- [x] 1.3 `extensions/PROVENANCE.md`에 역참조 표(원천 ID → 항목 ID)를 더한다 (Q4)
- [x] 1.4 `ns check` R11 `smell-catalog`: 필수 필드, ID 형식 `SM-[A-D][0-9]{2}`·유일, 범주와 ID 글자 일치, 등급·방식 값, `count`·`screen`의 패턴·기준, 서술 항목의 대사 패턴이 1.1 규칙으로 만든 것과 같음, 패턴 문법, 출처 ID ↔ `PROVENANCE.md` 표
- [x] 1.5 테스트: 파서·문법 검사 단위 테스트, 명세 7장과 카탈로그 비교(Q8), R11 위반 픽스처(필드 누락, ID 중복, 금지 문법, 없는 출처 ID)
- [ ] 1.6 커밋: `feat(S2-T01): add smell catalog and ns check R11`

## 2. 교정 지침 (S2-T02)

- [x] 2.1 `extensions/skills/smell/references/rewrite-guide.md`를 쓴다
  - 원칙: 바꿔치기 금지(다른 상투구로 갈아 끼우지 않는다), 자르기 우선, 사람 흉내 금지(일부러 비문·오타를 넣지 않는다), 보존 대상(사건, 설정, 수치, 호칭, 대사의 화자, 보존 가드레일, 보이스표)
  - 범주 A ~ D마다 교정 전후 예시 하나 이상
  - MOBILE 상한(문장 40자, 문단 3줄, 대화 비율) 안에서 고치는 방법, SILENCE 키워드를 늘리지 않는 방법, HOOK 구간(화 마지막 500자) 처리
- [x] 2.2 테스트: 모든 범주에 예시가 있음, 예시의 "후" 문장과 카탈로그 "예"의 교정 후 문장이 `count` 패턴 7개에 걸리지 않음 (Q6)
- [ ] 2.3 커밋: `feat(S2-T02): add smell rewrite guide`

## 3. 역할 정의 (S2-T03)

- [ ] 3.1 `smell-detector.md`
  - 읽을 파일: 원고, 카탈로그, `WRITING_RULES.md`의 예외·추가 규칙 절과 캐릭터 보이스표, `novel-config.md` 보존 가드레일(있으면), 직전 화(SM-C06, 원고 디렉토리에 있을 때만)
  - 절차: `count`는 `search.count`(서술 항목은 전체 − 대사), `screen`은 `search`로 후보 줄을 얻어 후보마다 판정(Q7), `judge`는 읽고 판정. 스크립트 작성 금지, 단일 검색 명령 허용
  - 예외 규칙 적용, 등급 승격, 판정 `CLEAN` | `SMELLY`
  - 보고서 형식: 첫 줄 `# smell-detector 진단 EP{NNN} (attempt A)`, 판정, 범주·등급 집계, 검출 목록(항목 ID, 등급, 줄 번호, 원문, 근거, 교정 방향), `count`·`screen` 집계(미판정 후보 수 포함), 적용한 예외 규칙, 대사 검출의 "VOICE 확인 권장"
  - 원고·설정 문서를 고치지 않는다
- [ ] 3.2 `smell-rewriter.md`
  - 읽을 파일: 진단 보고서, 원고, 교정 지침, 보존 가드레일
  - 검출 위치와 그 앞뒤 문장만 고친다. 사건·설정·수치·호칭·화자 불변. MOBILE 상한, SILENCE 키워드 수 비증가 확인
  - 변경 보고서 형식(행마다 항목 ID, 줄 번호, 전, 후. 지우면 `(삭제)`), 응답 파일(완료 판정용)
  - 원고 밖 파일을 고치지 않는다
- [ ] 3.3 R5(frontmatter), R4(금지 토큰), R6(링크) 통과 확인
- [ ] 3.4 커밋: `feat(S2-T03): write smell-detector and smell-rewriter roles`

## 4. 오케스트레이터 (S2-T04)

- [ ] 4.1 `SKILL.md` 본문을 쓴다. 골격 안내를 지운다
  - 인자 해석(tech_stack 5.1), 파일 대상 번호(Q5), `--report`
  - 초기화: `novel-config.md`(있으면 `episode_dir`, `work_dir`, 가드레일, `writing_rules`), 예외 규칙 절 확인과 안내(Q11), `smell_plan.md` 생성·재개
  - 에피소드 루프: 진단 → (SMELLY면) 백업 → 교정 → 재진단, 최대 2회 교정, RESIDUAL 기록(tech_stack 5.2 흐름)
  - 호출 블록 2개는 S1 그룹·출력 경로 유지(D8). 프롬프트에 원고 경로, 카탈로그·지침 경로, attempt, 직전 보고서 경로
  - 기록과 다음 화, 여러 화는 사용자 입력 없이 진행, 끝나면 `/ns-polish` 안내
- [ ] 4.2 렌더링 스냅샷 갱신(`ext-smell.pi.L0~L2`), 출력 경로가 세 수준에서 같음을 기존 테스트로 확인
- [ ] 4.3 R7(`ns-invoke` 스키마), I5(그룹 대조) 통과 확인
- [ ] 4.4 커밋: `feat(S2-T04): write smell orchestrator`

## 5. `WRITING_RULES.md` 절 (S2-T05)

- [ ] 5.1 `templates/WRITING_RULES.md`에 tech_stack 7장 절을 더한다(캐릭터 보이스표 다음 등 위치는 기존 절 순서를 보고 정한다)
- [ ] 5.2 템플릿 테스트가 절 제목을 확인한다. seed가 `update`에서 바뀌지 않는 기존 수명주기 테스트 통과
- [ ] 5.3 커밋: `feat(S2-T05): add smell exception section to WRITING_RULES template`

## 6. 패턴 픽스처 (S2-T06)

- [ ] 6.1 `tools/test/fixtures/smell/`: 주입 원고(Q10), `expected.json`, 대조문(근대 소설 4편 발췌 + 사용자 문단, Q9), 대조문 출처 표기(`README.md`: 작품, 판본, oldid, 저작권 근거)
- [ ] 6.2 테스트: `count`·`screen` 패턴(서술 차감 포함)의 일치 줄이 기대 목록과 같음, 대조문에서 `count` 항목 검출 0건
- [ ] 6.3 개발 머신 `/usr/bin/grep -cE`(BSD)와 테스트 셈이 픽스처에서 같은지 한 번 확인해 validation에 기록
- [ ] 6.4 커밋: `test(S2-T06): add smell pattern fixtures`

## 7. 마무리

- [ ] 7.1 `npm run verify` 통과
- [ ] 7.2 5개 호스트 `install` 후 `check --target` 통과
- [ ] 7.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 비어 있다 (D1)
- [ ] 7.4 roadmap.md S2 체크, requirements 상태, validation 결과·머지 판정, `histories.md` 갱신
- [ ] 7.5 커밋: `docs(S2): mark S2 done and record exit checks`
- [ ] 7.6 사용자 승인 뒤 `feature/add-ai-smell-detector`로 fast-forward 병합한다
