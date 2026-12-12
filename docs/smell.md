# AI 냄새 제거: `/ns-smell`

`/ns-smell`은 한국어 웹소설 원고에서 AI가 쓴 글의 습관(어휘·상투구, 문장 구조, 톤, 구두점)을 진단하고 걷어 내는 확장 명령이다. 원본 하네스에는 없는 명령이고, 원본 명령의 동작은 바꾸지 않는다.

> 지원 호스트: **Pi**(L0), **Oh My Pi**(L0 기본, L2 선택). Claude Code·Antigravity·Generic에도 설치되지만 smell 지원 대상이 아니거나 검증하지 않았다(10장).
> 근거: [smell 스모크 결과](../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md), [품질 검토](../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-quality-review.md), 실행 모델 [ADR-0018](../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0018-smell-run-model.md), polish와의 관계 [ADR-0020](../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0020-independent-from-polish-and-project-rules.md).

## 1. 언제 쓰는가

| 때 | 명령 | 하는 일 |
|---|---|---|
| 집필(`/ns-create`) 뒤, 윤문(`/ns-polish`) 전 | `/ns-smell EP001-EP005` | 권장 위치. 진단 → 교정 → 재진단으로 원고를 고친다 |
| 원고 상태만 보고 싶을 때 | `/ns-smell EP001-EP005 --report` | 진단 보고서만 쓴다. 원고는 그대로다 |
| 하네스 밖에서 쓴 원고 | `/ns-smell drafts/외전-1.md` | `novel-config.md`나 설계 없이도 파일 하나를 진단·교정한다 |
| 윤문 뒤 냄새가 돌아왔는지 볼 때 | `/ns-smell EP001-EP005 --report --redo` | 끝낸 화를 다시 진단만 한다(8장, `SMK-1`) |

권장 순서는 `/ns-create` → `/ns-smell` → `/ns-polish`다. smell은 선택 단계이고 polish와 따로 돈다. 건너뛰어도 polish는 그대로 동작한다.

자연어로도 부를 수 있다. "AI냄새제거", "AI 냄새", "탈AI", "디슬롭", "de-slop", "smell"이 들어간 요청은 이 명령으로 이어진다.

## 2. 실행 방법

```
/ns-smell                          ← 진행 기록에서 아직 끝나지 않은 대상 전부
/ns-smell EP001                    ← 한 화
/ns-smell EP001-EP005              ← 범위
/ns-smell <파일 경로>              ← 하네스 산출물이 아닌 원고 파일 하나
/ns-smell {프로젝트명} EP001       ← 프로젝트 디렉토리 지정
/ns-smell ... --report             ← 진단만 하고 원고는 고치지 않는다
/ns-smell EP001 --redo             ← 이미 끝낸 대상을 처음부터 다시 한다
```

| 인자 | 뜻 |
|---|---|
| `EP{NNN}`, `EP{NNN}-EP{MMM}` | 화 번호. 원고는 `novel-config.md`의 `episode_dir` 아래 `ep{NNN}.md`다. 없는 화는 건너뛰고 알린다 |
| 파일 경로 | 진행 기록의 "파일 대상" 표에 `f01`, `f02`… 번호로 올리고 그 번호로 산출물을 만든다(`smell/epf01/`) |
| 인자 없음 | 진행 기록의 `[ ]` 대상 전부. 진행 기록이 비어 있으면 원고 디렉토리의 `ep*.md` 전부 |
| 프로젝트명 | 그 디렉토리를 프로젝트로 쓴다. 없으면 현재 디렉토리 |
| `--report` | 진단 시도 1만 하고 원고는 고치지 않는다 |
| `--redo` | 끝낸(`[x]`) 대상을 진단 시도 1부터 다시 한다. 인자로 대상을 줘야 한다. `--report`와 함께 쓸 수 있다 |

- **같은 명령을 다시 보내면 이어 간다.** 중간에 끊겨도 `/ns-smell EP001-EP005`를 그대로 다시 보내면 끝낸 화는 "이미 끝났다"고 알리고 건너뛰며, 끊긴 화는 남은 보고서 파일을 보고 이어 갈 단계를 정한다. 백업은 다시 만들지 않는다.
- `novel-config.md`가 없으면 화 번호를 받지 않는다. 파일 경로를 준다.
- 여러 화를 지정하면 화마다 묻지 않고 다음 화로 넘어간다.

## 3. 진행 흐름

화마다 아래를 돈다. 진단은 smell-detector, 교정은 smell-rewriter 역할이 한다.

```mermaid
flowchart LR
  D1[진단 1] -->|CLEAN| R[기록 CLEAN]
  D1 -->|SMELLY| B[백업] --> C1[교정 1] --> D2[진단 2]
  D2 -->|CLEAN| R
  D2 -->|SMELLY| C2[교정 2] --> D3[진단 3]
  D3 -->|CLEAN| R
  D3 -->|SMELLY| X[기록 RESIDUAL]
```

- **판정**: `CLEAN`은 CRITICAL 0건, MAJOR 0건, MINOR 화당 3건 이하다. 그 밖은 `SMELLY`다. 같은 MINOR 항목이 한 화에 3건 이상이면 MAJOR 1건으로 센다.
- **백업**: 첫 교정 직전에 원고를 그대로 복사해 둔다. 한 번만 만들고 덮어쓰지 않는다.
- **교정은 최대 2회**다. 세 번째 진단에도 `SMELLY`면 더 고치지 않고 남은 검출 수를 `RESIDUAL N`으로 기록한다. 남은 것은 진단 보고서에 있다.
- 재진단에서 검출이 늘면 그 사실을 끝 요약에 적는다. 원고를 자동으로 되돌리지는 않는다(되돌릴지는 작가가 정한다, 5장).
- 교정은 진단이 짚은 줄만 고친다. 대사는 캐릭터 보이스가 정본이라 고치지 않는다(대사에서 반복이 보이면 "VOICE 확인 권장"으로만 남긴다).
- 원고 밖의 파일(`WRITING_RULES.md`, `novel-config.md`, 설계 문서)과 polish 산출물(`fix_plan.md` 등)은 건드리지 않는다.

걸리는 시간(5화, 모델 `claude-opus-5-5`): Pi L0(S4, 화당 약 7,500자) 진단만 7분·본 실행 5분, Oh My Pi L0(S5, 화당 약 5,000자) 진단만 9분·본 실행 11분. 원고와 모델에 따라 다르다.

교정은 대부분 삭제(문단 끝 경구, 반복, 해설)라 원고가 조금 짧아진다. S5에서는 화당 2 ~ 10% 줄어 다섯 화 중 네 화가 5,000자 아래가 됐다. smell은 분량을 판정하지 않는다. 분량은 polish가 본다. 원고가 분량 하한에 가까우면 변경 보고서를 보고 polish로 넘긴다.

## 4. 산출물 읽는 법

`{작업 디렉토리}`는 `novel-config.md`의 `work_dir`(튜토리얼에서는 `revision/`)이다. `novel-config.md`가 없으면 프로젝트 디렉토리다.

```
{작업 디렉토리}/_workspace/smell/
├── smell_plan.md            # 진행 기록
├── backup/ep{NNN}.r{K}.md   # 교정 전 원고
└── ep{NNN}/
    ├── diagnosis-{A}.md     # 진단 보고서 (A = 진단 시도 1 ~ 3)
    ├── changes-{A}.md       # 변경 보고서 (A = 교정 시도 1 ~ 2)
    └── prev-{K}/            # --redo 전의 보고서와 그룹 기록
```

역할 실행 기록(`_workspace/_status/smell-detect-ep{NNN}.md`, `smell-rewrite-ep{NNN}.md`, `_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`)은 하네스가 이어 가기에 쓰는 파일이다. 읽지 않아도 된다.

### 4.1 진행 기록 `smell_plan.md`

```markdown
## 대상

- [x] EP001 CLEAN (attempt 2, backup ep001.r1.md)
- [x] EP002 RESIDUAL 3 (attempt 3, backup ep002.r1.md)
- [x] EP003 CLEAN (attempt 1)
- [ ] EP004 (report SMELLY, attempt 1)
- [ ] EP005 (backup ep005.r1.md)
```

| 줄 | 뜻 |
|---|---|
| `[x] … CLEAN (attempt A, backup …)` | 진단 A회 만에 깨끗해졌다. 교정을 했으면 백업 파일명이 붙는다 |
| `[x] … CLEAN (attempt 1)` | 처음부터 깨끗했다. 원고를 고치지 않았고 백업도 없다 |
| `[x] … RESIDUAL N (attempt 3, backup …)` | 교정 2회 뒤에도 N건 남았다 |
| `[ ] … (report 판정, attempt 1)` | `--report`로 진단만 했다 |
| `[ ] … (backup …)` | 교정 도중 끊겼거나 `--redo`로 되돌렸다. 다음 실행이 이어 간다 |

### 4.2 진단 보고서 `diagnosis-{A}.md`

첫 줄은 `# smell-detector 진단 EP{NNN} (attempt {A})`, 그다음 `판정: CLEAN` 또는 `판정: SMELLY`다.

| 절 | 내용 |
|---|---|
| 집계 | 등급별(CRITICAL, MAJOR, MINOR) 건수와 범주별(A ~ D) 건수 |
| 검출 | 항목 ID, 등급, 원고 줄 번호, 원문, 근거, 교정 방향. 교정은 이 표의 줄만 고친다 |
| 패턴 집계 | 셀 수 있는 항목 21개의 일치 줄 수(전체, 대사, 서술), 기준, 후보와 판정 수 |
| 적용한 예외 규칙 | `WRITING_RULES.md`의 `허용:` 규칙으로 뺀 검출 |
| VOICE 확인 권장 | 대사에서 보인 반복. 고치지 않는다. 작가가 판단한다 |

### 4.3 변경 보고서 `changes-{A}.md`

첫 줄은 `# smell-rewriter 변경 EP{NNN} (attempt {A})`다. 바꾼 줄마다 항목, 줄 번호(교정 전 원고 기준), 교정 전, 교정 후가 있다. 문장을 지웠으면 `(삭제)`다. "고치지 않은 검출"에는 보존 대상이라 두었거나 교정 범위 밖이라 둔 것과 그 이유가, "확인"에는 침묵 표현 줄 수(교정 전후)와 모바일 가독성 상한 위반 여부가 있다.

원고 diff를 보려면 백업과 비교한다.

```sh
diff revision/_workspace/smell/backup/ep001.r1.md episode/ep001.md
```

### 4.4 `prev-{K}/`

`--redo`로 다시 시작하면 그 화의 이전 진단·변경 보고서와 역할 실행 기록을 `ep{NNN}/prev-1/`(두 번째면 `prev-2/`)로 옮긴다. 지우지 않는다. 이전 결과와 비교할 때 본다.

## 5. 되돌리기

교정이 마음에 들지 않으면 백업으로 원고를 되돌린다. 화마다 백업은 하나(`r1`)이고, 이 명령이 처음 고치기 전의 원고다.

```sh
cp revision/_workspace/smell/backup/ep001.r1.md episode/ep001.md
```

- 되돌린 원고를 다시 교정하려면 `/ns-smell EP001 --redo`. 이전 보고서는 `prev-1/`로 옮겨지고, 백업은 새로 만들지 않고 처음 백업을 그대로 기록에 남긴다.
- 일부 문단만 되돌리려면 4.3의 `diff`를 보고 그 문단만 백업에서 옮긴다.
- 이미 polish를 했다면 되돌린 원고에는 polish 교정도 빠진다. polish 전에 되돌리는 것이 안전하다.

## 6. 작품별 예외·추가 규칙

카탈로그는 작품이 일부러 쓰는 문체를 모른다. `WRITING_RULES.md`의 `## AI 냄새 예외·추가 규칙` 절에 한 줄에 하나씩 적으면 카탈로그보다 먼저 적용된다. 이 하네스로 새로 설치하면 템플릿에 절과 형식 안내 세 줄(`<…>`)이 들어 있다. `<…>`가 남은 줄은 규칙으로 읽지 않는다.

| 형식 | 뜻 |
|---|---|
| `- 허용: <항목 ID 또는 표현> \| <범위: 서술, 대사, 전체, 캐릭터 이름> \| <이유>` | 검출에서 뺀다. 보고서 "적용한 예외 규칙"에 남는다 |
| `- 추가: <표현 또는 패턴> \| <등급> \| <교정 방향>` | 카탈로그 항목처럼 검출한다. 패턴이 카탈로그 패턴 문법을 벗어나면 읽고 판정하는 항목으로 다룬다 |
| `- 등급: <항목 ID> \| <새 등급>` | 그 항목의 등급을 바꾼다 |

작성 예 (튜토리얼 작품):

```markdown
## AI 냄새 예외·추가 규칙

/ns-smell이 쓰는 규칙이다. 한 줄에 하나씩 적는다.

- 허용: SM-D06 | 서술 | 회상 장면 끝에서 일부러 말을 흐린다
- 허용: 임대 문의 | 서술 | 폐업 거리를 보여 주는 반복 장치(SM-C06 제외)
- 추가: 심장이 내려앉았다 | MINOR | 손이나 물건의 움직임으로 바꾼다
- 추가: 은박 포장 | MINOR | 소화제 장치는 화당 한 번만 남긴다
- 등급: SM-A09 | MAJOR
- 등급: SM-B04 | MINOR
```

- 캐릭터 말버릇은 적지 않아도 된다. 대사는 처음부터 검출하지 않는다. `WRITING_RULES.md` 캐릭터 보이스표의 말버릇은 그 캐릭터의 대사에서 언제나 허용한다. 서술에도 나오는 말버릇(1인칭 화자 등)만 `허용:`으로 적는다.
- 항목 ID는 7장의 카탈로그에 있다.
- 남은 검출(`RESIDUAL`)이 작품에서 일부러 쓰는 표현이면 `허용:`으로 적는다. 다음 진단부터 빠진다.

**절이 없는 기존 설치본**: `WRITING_RULES.md`는 설치·업데이트가 덮어쓰지 않는 파일이라, 0.1.0으로 만든 작품을 `update`해도 이 절이 생기지 않는다. 절이 없으면 smell은 카탈로그 기본값으로 진행하고 붙여 넣을 절을 한 번 보여 준다. 그 절(위 예의 제목과 형식 줄)을 `WRITING_RULES.md` 끝에 붙여 넣고 채운다.

## 7. 카탈로그

검출 기준의 정본은 카탈로그 한 파일이다. 설치본: `.novel-studio/skills/smell/references/smell-catalog.md`, 저장소: [extensions/skills/smell/references/smell-catalog.md](../extensions/skills/smell/references/smell-catalog.md). 항목마다 등급, 검출 방식, 패턴, 판정 기준, 교정 방향, 교정 예가 있다.

| 범주 | 항목 수 | 대표 항목 (교정 전 → 교정 후) |
|---|---|---|
| A 어휘·상투구 | 10 | SM-A06 단언형 자기 정리 ("그는 문을 닫았다. 그게 다였다." → "그는 문을 닫았다."), SM-A09 신체 반응 상투구 ("그는 숨을 삼켰다. 주먹을 쥐었다." → "그는 영수증을 반으로 접었다."), SM-A08 AI 선호 묘사어 ("형언할 수 없는 감정이 밀려왔다." → "손에 쥔 표가 구겨졌다.") |
| B 문장·구조 | 8 | SM-B01 대비 부정 ("두려움이 아니었다. 그것은 각성이었다." → "손끝이 식었는데 머리는 맑았다."), SM-B04 경구형 문단 마무리 ("그는 펜을 내려놓았다. 숫자는 거짓말을 하지 않는다." → "그는 펜을 내려놓았다."), SM-B03 3연타 나열 |
| C 톤·목소리 | 6 | SM-C01 구체 없는 감정 과잉 ("가슴이 먹먹해졌다. 눈시울이 붉어졌다." → "그는 사진을 지갑 안쪽에 다시 꽂았다."), SM-C03 재진술·해설 ("그는 대답 대신 웃었다. 다시 말해, 거절이었다." → "그는 대답 대신 웃었다.") |
| D 구두점·타이포 | 6 | SM-D01 서술 줄표 ("그는 — 아주 잠깐 — 망설였다." → "그는 잠깐 망설였다."), SM-D02 따옴표 체계 혼용, SM-D06 서술 말줄임표 |

- 등급: MAJOR 6개(SM-B01 ~ B04, SM-C01, SM-C03), MINOR 24개. 기본 카탈로그에 CRITICAL은 없다(작품별 `추가:`·`등급:`으로만 생긴다).
- 검출 방식: `count` 7개(일치 줄 수가 기준 이상이면 검출), `screen` 14개(패턴으로 후보를 찾고 후보마다 판정), `judge` 9개(패턴 없이 읽고 판정). 셀 때는 단일 `grep` 명령을 쓰고 스크립트를 만들지 않는다.
- 짧은 문장·짧은 단락 자체는 검출하지 않는다(모바일 가독성은 polish의 `MOBILE` 축이 맡는다). 화 마지막 500자의 훅 문장은 SM-A06·SM-B04·SM-B07로 판정하지 않는다.

### 7.1 원본 polish의 `TRANS` 축과의 관계

원본 `/ns-polish`의 rule-checker도 AI 문체를 본다: `TRANS` 축의 5B `AITONE`(AI 생성 문체)과 5C `SEMANTIC`(의미적 직역체). 카탈로그 항목의 "대응 축" 필드가 겹치는 polish 축을 적는다. 30개 중 15개가 5B, 3개가 5C, 1개가 5A(종결어미 단조로움)와 겹치고, 나머지는 `BANNED`·`SUMMARY`·`UNIFORM`·`HOOK`과 겹치거나 polish에 대응 축이 없다(구두점·타이포 항목 등).

| | `/ns-smell` | `/ns-polish` `TRANS` 5B·5C |
|---|---|---|
| 범위 | AI 문체만, 30개 항목 | 규칙 5축 중 하나. 설정·연속성·플랫폼·생동감과 함께 본다 |
| 기준 | 카탈로그 한 파일(항목마다 판정 기준, 셀 수 있는 패턴) | rule-checker 역할 정의 |
| 교정 | 검출된 줄만, 교정 최대 2회, 백업 | polish 교정 단계(revision-executor)와 판정(revision-reviewer) |
| 작품별 규칙 | `WRITING_RULES.md` "AI 냄새 예외·추가 규칙" | `WRITING_RULES.md` 금지 표현 등 |

겹치는 항목은 smell이 먼저 걷어 내고 polish가 다시 확인하는 이중 점검이 된다. 원본 polish의 본문과 판정 기준은 바꾸지 않았다(ADR-0020).

## 8. polish와의 관계

- smell과 polish는 서로의 산출물을 읽지 않는다. polish는 smell 보고서를 참고하지 않는다.
- polish 진행 기록(`fix_plan.md`)과 smell 진행 기록(`smell_plan.md`)은 따로다. 한쪽을 다시 해도 다른 쪽 기록은 그대로다.
- **polish가 걷어 낸 습관을 일부 다시 만든다 (`SMK-1`)**: smell 뒤 polish를 하자 5화 중 Pi L0는 1화, Oh My Pi L2는 3화(S4), Oh My Pi L0는 4화(S5, 다른 원고)가 다시 `SMELLY`였다. 문단 끝 경구(SM-B04)가 가장 많고 재진술(SM-C03), 3연타(SM-B03)도 있었다. polish 교정문이 새 문장을 쓰기 때문이다. polish 뒤에 확인하려면:

  ```
  /ns-smell EP001-EP005 --report --redo
  ```

  진단만 하고 원고는 고치지 않는다. 고치고 싶은 화만 `/ns-smell EP00N --redo`로 다시 교정한다. 이때 백업은 처음 백업(polish 전 원고)이 그대로 남는다. 되돌리기(5장)는 polish 교정까지 지운다는 점에 주의한다.

## 9. 출처

카탈로그는 [llm-smells](https://github.com/shitijkarsolia/llm-smells)(MIT, Copyright (c) 2026 shitijkarsolia)의 A ~ D 범주를 분석해 한국어 웹소설용으로 새로 쓴 것이다. 영어 원문은 싣지 않았다. 참고한 원본 커밋, 원천 항목과 카탈로그 항목의 대응은 [extensions/PROVENANCE.md](../extensions/PROVENANCE.md)에, MIT 허가 문구는 [NOTICE](../NOTICE)에 있다.

## 10. 지원 호스트

| 호스트 | smell 지원 | 근거 |
|---|---|---|
| Pi | 지원. L0(기본) | S4: `--report` → 본 실행 → 재실행 → polish 5화 완주, 보존 위반 0 |
| Oh My Pi | 지원. L0(기본), L2(선택, `install --level L2`) | L0: S5. L2: S4. 둘 다 5화 완주 |
| Claude Code | 지원 대상 아님 | 설치되고 명령도 보이지만 검증하지 않았다. 원본 하네스가 Claude Code용이다 |
| Antigravity, Generic | 미검증 | 설치만 된다 |

호스트별 관찰과 제약은 [Pi 가이드](hosts/pi.md), [Oh My Pi 가이드](hosts/oh-my-pi.md)의 "AI 냄새 제거" 절에 있다.
