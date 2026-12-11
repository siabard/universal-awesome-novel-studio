# S0 Plan — 감사와 카탈로그 설계

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S0](../roadmap.md#s0-감사와-카탈로그-설계)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `docs(S0-T02): add llm-smells mapping`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다 (2026-12-11 모두 추천안으로 확정).

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 링크·테스트 정리 T01]
  G0 --> G2[2 대응표 T02]
  G2 --> G3[3 표본 조사 T03]
  G3 --> G4[4 중간 커밋·리뷰]
  G4 --> G5[5 카탈로그 명세 T04]
  G5 --> G6[6 픽스처 원천 T05]
  G1 --> G7[7 마무리]
  G6 --> G7
```

그룹 1과 2는 서로 독립이라 순서를 바꿀 수 있다. 그룹 1을 먼저 끝내면 이후 커밋마다 `npm test`로 문서 링크를 확인할 수 있다.

---

## 0. 사전 작업

- [x] 0.1 `feature/add-ai-smell-detector`(`7d1130a`)에서 `feature/smell-phase-0-audit` 브랜치를 만든다 (Q1)
- [x] 0.2 `specs/features/add-ai-smell-detector/2026-12-11-phase-0-audit/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 사용자 리뷰를 받고 미결 사항 Q1 ~ Q13의 답을 requirements.md에 반영한다. Q1이 (b)면 `master`에서 브랜치를 다시 따고 `d1c0158`, `7d1130a`, 이 명세 커밋을 옮긴다
- [x] 0.4 사용자의 착수 지시를 받는다 (2026-12-11)

## 1. 아카이브 이동 뒤 링크·테스트 정리 (S0-T01)

- [x] 1.1 깨진 링크 목록을 다시 뽑는다 (2026-12-11: 72건, requirements 3.2와 같음)
  - `tools/test/doc-lint.ts`의 `checkLinks`와 `docs-links.test.ts`의 `linkTargets`를 쓰는 일회용 스크립트를 `/tmp`에 두고 실행한다(저장소에 남기지 않는다)
  - 결과가 requirements 3.2의 72건과 다르면 차이를 기록한다
- [x] 1.2 최상위 문서 14건: `README.md`, `README_KO.md`, `CHANGELOG.md`, `index.html`의 `specs/...` 링크를 `specs/archive/2026-11-20-universal/...`로 바꾼다 (Q2)
- [x] 1.3 `docs/` 28건: `docs/hosts/{README,claude-code,oh-my-pi,pi}.md`, `docs/tutorial/mini-novel-5ep.md`, `docs/upstream-sync.md`의 링크 경로에 `archive/2026-11-20-universal/`를 넣는다
- [x] 1.4 `examples/mini-novel/` 7건: `README.md`, `scenario.md`, `tutorial-pi-L0/README.md`, `tutorial-pi-L0/MANIFEST.md`
  - `tutorial-pi-L0/MANIFEST.md`의 해시 표는 복사한 산출물만 다루고 `README.md`·`MANIFEST.md` 자신은 넣지 않는다(2026-12-11 확인). 링크를 고쳐도 해시 표는 바뀌지 않는다
- [x] 1.5 아카이브 내부 23건: `specs/archive/2026-11-20-universal/**`에서 저장소 루트 쪽을 가리키는 상대 경로에 `../../`를 더한다. 링크 대상 경로 외에는 바꾸지 않는다 (D2)
- [x] 1.6 `tools/test/docs-links.test.ts`의 필수 대상 목록에서 `specs/roadmap.md`를 빼고 Q4 결정대로 바꾼다
  - 실행 중 발견(2026-12-11): `tools/test/render/fragments.test.ts`가 `specs/decisions/0014-role-definition-delivery.md`를 경로 조각(`'specs', 'decisions'`)으로 읽어 실패했다. 아카이브 경로로 바꿨다(D1 갱신)
- [x] 1.7 `specs/README.md`를 쓴다
  - 헌장 위치: 기능별 `features/<기능>/`, 이전 헌장 `archive/2026-11-20-universal/`
  - 현재 진행 중인 기능과 그 헌장 링크
  - 옛 경로 -> 새 경로 대응 (`specs/mission.md` -> `specs/archive/2026-11-20-universal/mission.md` 등). 링크가 아닌 경로 언급 9곳(requirements 3.2)이 이 표로 해석된다는 안내 (Q3)
- [x] 1.8 `npm test`를 실행해 통과를 확인한다(V1)
- [x] 1.9 커밋: `docs(S0-T01): repair links after charter archive move`

## 2. llm-smells 항목 대응표 (S0-T02)

- [x] 2.1 기준 커밋 `a3c4da3`의 `SKILL.md`, `archived/LLM_SMELLS_DIRECTORY.md`, `LICENSE`를 `/tmp/llm-smells-a3c4da3/`에 내려받는다. 저장소에는 넣지 않는다(ADR-0017)
- [x] 2.2 원천 항목을 나열하고 ID를 붙인다 (D3)
  - `SKILL.md`: Checklist A ~ G의 글머리표, B는 `B1` ~ `B9`. 예상 70개
  - 디렉토리: 1 ~ 6장 표의 데이터 행. 예상 121개
  - 측정 방법과 실제 개수를 문서 머리에 적는다. requirements 3.3의 예상과 다르면 차이를 설명한다
- [x] 2.3 `audit/llm-smells-mapping.md`를 쓴다. 행마다 다음 칸을 채운다
  - 원천 ID, 원문 요지(영어 원문을 길게 옮기지 않고 한 줄로 요약), 범주(A ~ G)
  - 처리: 채택 / 변형 / 제외 / 통합(-> S-xx, Q5)
  - 한국어 대응 표현(채택·변형만). 예: contrastive negation -> "X가 아니었다. Y였다", em-dash -> 대시(—)·줄표 남용
  - 대응 원본 축(BANNED, TRANS-5A/5B/5C, SUMMARY, UNIFORM, MOBILE, VOICE, SILENCE, HOOK 등). 없으면 비움
  - 충돌 표시: 원본 축과 판정이 어긋날 수 있으면 `충돌:<축>`과 한 줄 설명(짧은 문장 vs MOBILE, 감정 대사 vs VOICE 등)
  - 제외 사유: 제외한 행 전부. E ~ G와 영어 전용 항목(곡선 따옴표의 영어 규칙, "The" 제목 B9, 영어 어휘 목록 등)
- [x] 2.4 한국어에만 있는 후보를 따로 모은다
  - 원본 `TRANS 5B`·`5C`에 없는 한국어 AI 습관 후보(예: "~의 무게", "숨을 삼켰다", "입꼬리가 올라갔다" 같은 반복 신체 반응, "그 순간", 말줄임표 연타)를 "신규 후보" 절에 적는다. 출처는 "S0 신규"로 표시하고, 근거는 그룹 3의 표본 수치로 채운다
- [x] 2.5 요약 표를 문서 머리에 둔다: 범주별 채택·변형·제외·통합 건수, 충돌 표시 건수
- [x] 2.6 커밋: 대응표 6장이 조사 문서를 링크하므로 그룹 3과 한 커밋으로 묶었다(`docs(S0-T02, S0-T03): ...`, histories 기록)

## 3. 실제 AI 원고 표본 조사 (S0-T03)

- [x] 3.1 표본 목록을 만든다 (Q6, D4)
  - 저장소: `examples/mini-novel/_baseline/claude-code/episode/ep00{1..5}.md`, `examples/mini-novel/tutorial-pi-L0/episode/ep00{1..5}.md`
  - Q6 (b)면 `~/novels/ns-sandbox/p4/*/episode/*.md`, `~/novels/ns-sandbox/baseline-claude/episode/*.md`
  - 파일마다 경로, 바이트 수, 글자 수(`wc -m`), sha256, 실행(호스트·수준·모델)을 표로 적는다. sha256이 같은 파일은 하나만 센다
  - 모델은 각 실행의 `RUN_LOG.md`, `MANIFEST.md`, 스모크 기록(`specs/archive/2026-11-20-universal/audit/smoke-results.md`)에서 확인한다. 확인하지 못하면 "미확인"으로 적는다 (Q7)
- [x] 3.2 그룹 2의 채택·변형·신규 후보 가운데 패턴으로 셀 수 있는 항목마다 시험 패턴을 쓴다
  - tech_stack 6.2 부분집합만 쓴다. 쓴 패턴은 그대로 survey 문서에 남긴다
- [x] 3.3 표본마다 `LC_ALL=en_US.UTF-8 /usr/bin/grep -cE '<패턴>' <파일>`로 센다 (D5)
  - 후보별 화당 최소·최대·중앙값, 실행별(호스트·수준) 평균을 표로 적는다
  - 카운트 명령은 한 줄짜리 `grep -cE`만 쓰고, 반복은 셸 루프로 돌린다. 원고는 읽기만 한다
- [x] 3.4 검출 줄을 표본으로 몇 개씩 읽어 오탐 비율을 대략 적는다(후보당 최대 10줄). 대사 안의 일치와 서술의 일치를 나눠 센다
- [x] 3.5 polish가 이미 잡는 항목을 표시한다 (Q8)
  - `revision/_workspace/07_rule-checker_report_ep*.md`(기준선, tutorial-pi-L0, 사용 가능한 sandbox 실행)에서 `BANNED`·`TRANS` 검출 인용을 모아 후보와 대응시킨다
- [x] 3.6 표본의 화당 분량(글자 수) 분포를 적는다. 기준값 단위(Q9) 판단 근거다
- [x] 3.7 `audit/smell-corpus-survey.md`를 쓴다: 표본 목록, 패턴, 집계 표, 오탐 관찰, polish 대응, 모델 편향, 측정 환경(OS, grep 버전, 로캘)
- [x] 3.8 커밋: 그룹 2와 한 커밋 (`docs(S0-T02, S0-T03): add llm-smells mapping and corpus survey`)

## 4. 중간 커밋·리뷰

- [x] 4.1 그룹 2, 3의 결과를 사용자에게 요약해 보고한다: 범주별 채택 건수, 충돌 표시 항목, 표본에서 많이 나온 후보 상위 10개, 신규 후보
- [x] 4.2 사용자 의견으로 대응표·조사를 고칠 것이 있으면 고친 뒤 커밋한다 (2026-12-11: 고칠 것 없음, 추천안 1 ~ 3 확정. histories "S0 중간 리뷰 결정사항")

## 5. 카탈로그 명세 확정 (S0-T04)

- [x] 5.1 항목을 확정한다
  - 채택·변형·신규 후보 가운데 표본 근거나 원천 근거가 있는 것만 남긴다
  - 항목마다 ID(`SM-{A~D}{두 자리}`), 이름, 범주, 등급(CRITICAL / MAJOR / MINOR), 방식(`count` / `screen` / `judge`), 패턴, 기준값, 출처 ID, 대응 축, 판정 기준, 교정 방향 한 줄을 정한다
- [x] 5.2 기준값을 정한다 (Q9)
  - `count` 항목: 표본 화당 분포와 오탐 관찰로 기준값을 정하고, 그 근거(예: "중앙값 1, 최대 6, 서술 일치만 냄새로 판정 -> 3 이상 검출")를 칸에 적는다
  - `CLEAN` 판정의 MINOR 화당 상한을 정한다 (Q10)
- [x] 5.3 판정 규칙을 정한다
  - 대사·서술 구분: 어떤 항목이 대사에서 제외되는지, 보이스표 말버릇 자동 허용의 범위
  - 원본 축 충돌 처리: `MOBILE`(짧은 문장 항목은 리듬만 판정, 교정 결과가 40자·3줄 상한 안), `VOICE`(감정적 캐릭터 대사 허용), `SILENCE`(교정으로 침묵 표현을 늘리지 않음), 그 밖에 그룹 2에서 `충돌:` 표시한 항목 전부
  - 겹치는 항목(D6): 원본 축과 판정 방향이 같은지 확인하고 대응 축을 적는다
- [x] 5.4 패턴을 검사한다 (D8)
  - 부분집합 위반 검사: `\b`, `\d`, `\s`, `\w`, `(?`, `[[:`, 역참조(`\1` ~ `\9`), 비탐욕 수량자(`*?`, `+?`, `??`)가 없다
  - 일치 비교: 일회용 Node 스크립트(`/tmp`)로 모든 표본에서 JavaScript `RegExp`(`u`)의 일치 줄 수를 세고 `grep -cE` 결과와 비교한다
  - 로캘 비교: 같은 비교를 `LC_ALL=C`로 한 번 더 한다. 다르면 패턴을 고치거나 `screen`으로 바꾼다
  - GNU grep은 개발 머신에 없다(2026-12-11 확인). 미확인으로 기록하고 S4 스모크 실행 환경에서 확인한다
- [x] 5.5 `audit/smell-catalog-spec.md`를 쓴다: 확정 항목 표, 기준값 근거, `CLEAN` 판정 규칙, 대사·서술 규칙, 충돌 처리 규칙, 패턴 검사 결과, 대응표의 각 채택·변형 행이 어느 `SM-` 항목이 되었는지 역참조
- [x] 5.6 헌장 결정이 바뀌면 ADR-0021부터 쓰고 `tech_stack.md`, `decisions/README.md`를 같은 커밋에서 고친다 (Q13, D7)
- [x] 5.7 커밋: `docs(S0-T04): finalize smell catalog spec`

## 6. 픽스처 원천 결정 (S0-T05)

- [x] 6.1 냄새 주입 원고 작성 방식을 문서로 정한다 (Q11)
  - (a)면: `count`·`screen` 항목마다 양성 줄과 근접 음성 줄을 몇 줄씩 둘지, 기대 검출 목록의 형식(항목 ID, 줄 번호), 파일 하나로 둘지 범주별로 나눌지
- [x] 6.2 대조문 출처를 정한다 (Q12) — 근대 소설 4편 확정(2026-12-11, `audit/fixture-sources.md` 5.1). 사용자 문단은 S2-T06 전으로 이월
  - 사용자 문단: 분량, 저장소 커밋과 MIT·Apache 라이선스 아래 배포 동의 방식
  - 근대 소설: 후보 작품과 작가 사망 연도(1962년까지 사망한 작가), 원문 판본과 출처(위키문헌 등), 현대어 교정본을 쓰지 않는 이유(편집자 권리 문제 회피)
- [x] 6.3 `audit/fixture-sources.md`를 쓰고 사용자 승인을 받는다. 승인 날짜와 범위를 requirements.md 5장에 기록한다
  - 이 그룹에서 픽스처 파일 자체는 만들지 않는다(S2-T06)
- [x] 6.4 커밋: `docs(S0-T05): decide fixture sources`

## 7. 마무리

- [x] 7.1 `npm run verify`를 실행해 통과를 확인한다
- [x] 7.2 `git diff --stat feature/add-ai-smell-detector -- core port protocol hosts templates extensions upstream`가 비어 있음을 확인한다. `tools/`의 변경은 `tools/test/docs-links.test.ts`, `tools/test/render/fragments.test.ts` 두 개뿐이다(D1)
- [x] 7.3 roadmap.md S0의 S0-T01 ~ S0-T05를 `- [x]`로 바꾸고 requirements.md 상태를 갱신한다
- [x] 7.4 validation.md의 결과 칸을 채우고 머지 판정(V7)을 기록한다
- [x] 7.5 커밋: `docs(S0): mark S0 done and record exit checks`
- [x] 7.6 사용자 승인 뒤 `feature/add-ai-smell-detector`로 병합한다. 이전 Phase처럼 fast-forward(`git merge --ff-only`)로 이력을 직선으로 유지한다
