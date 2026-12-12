# 5화 미니 소설 튜토리얼 (Pi)

이 튜토리얼은 웹소설 창작 하네스를 처음 쓰는 사람이 **Pi**로 기획부터 5화 집필·윤문까지 한 번 끝까지 해 보는 안내다. 명령을 순서대로 입력하고, 하네스가 묻는 질문에 답하면 된다.

> 대상: Pi 기본 설치(능력 수준 L0). 다른 호스트는 [호스트 가이드](../hosts/README.md)를 본다.
> 예시: 이 튜토리얼과 같은 입력으로 한 번 실행한 결과가 [examples/mini-novel/tutorial-pi-L0/](../../examples/mini-novel/tutorial-pi-L0/README.md)에 있다. 각 단계의 "생기는 파일"은 그 예시에 연결된다.
> 근거: 기대 화면과 시간은 P4 Pi L0 실측([smoke-results.md 2장](../../specs/archive/2026-11-20-universal/audit/smoke-results.md#2-pi-l0))과 사용자 따라 하기(2026-11-26, Pi 1.6.1, [tutorial-run.md](../../specs/archive/2026-11-20-universal/audit/tutorial-run.md))에서 가져왔다.

## 0. 이 튜토리얼로 만드는 것

- 장편(300화 규모)으로 **설계**하고, 그중 **처음 5화만 집필**한다. 기획과 설계는 원본 하네스 그대로 장편 기준이다. 5화는 무료 구간의 첫머리(프롤로그와 첫 아크 도입부)에 해당한다.
- 결과물: 기획 제안서, 설계 문서 5종(부트스트랩, 캐릭터시트, 플롯훅가이드, 1~25화 세부 캐릭터시트·세부 플롯훅가이드), `novel-config.md`, 에피소드 5편(`episode/ep001.md` ~ `ep005.md`), 집필·윤문 판정 기록. 선택 단계(11장)를 하면 AI 냄새 진단·변경 보고서와 교정 전 원고 백업도 생긴다.
- 입력(이 튜토리얼의 예): 장르 **회귀 + 전문가물**, 플랫폼 **문피아**, 컨셉 **"회귀한 지방 소도시 약사가 동네 약국을 살린다"**. 다른 작품을 쓰고 싶으면 바꿔도 된다. 그러면 화면과 결과가 예시와 달라진다.

단계 지도:

| 단계 | 명령 | 참고 시간 (P4 실측) | 내가 할 일 |
|---|---|---|---|
| 준비 | `ns install`, Pi 실행·신뢰 | 몇 분 | 1 ~ 4장 |
| 기획 | `/ns-propose` | 8분 | 가제 확인, 리서치 방법 선택, 자료 넣기, 기획안 고르기 |
| 큰 설계 | `/ns-design-big` | 21분 | 컨셉 확인, 자료 넣기, `novel-config.md`·`WRITING_RULES.md` 확인 |
| 작은 설계 | `/ns-design-small` | 19분 | 아크 개요 확인, 자료 넣기 |
| 집필 | `/ns-create EP001-EP005` | 27분 | 기다린다 |
| (선택) AI 냄새 제거 | `/ns-smell EP001-EP005` | 5 ~ 7분 (S4 실측) | 기다린다. 교정 결과를 볼지 정한다 |
| 윤문 | `/ns-polish start` | 27분 | 기다린다 |

P4 실측은 모델 `anthropic/claude-opus-5-5`(thinking medium)로 합계 약 1시간 40분, 비용 약 40 USD였다(모델·요금제에 따라 다르다). 따라 하기도 약 2시간이 걸렸다(부록). 리서치 자료를 준비하는 시간은 따로 든다(5장).

## 1. 사전 준비

| 필요한 것 | 확인 |
|---|---|
| Node.js 22.18 이상 | `node --version` |
| Pi | Pi 공식 안내에 따라 설치한다. `pi --version` (이 튜토리얼은 1.5.2와 1.6.1로 확인했다. Pi는 스스로 새 버전으로 업데이트할 수 있다) |
| 모델 공급자 로그인 | `pi auth login <공급자>`로 로그인하고 `pi auth check --provider <공급자>`가 `ready`인지 본다 |
| 하네스 저장소 사본 | 이 저장소(awesome-novel-studio Universal Agent Edition)의 사본이 컴퓨터에 있어야 한다. 받는 방법은 배포한 곳의 안내를 따른다 |

- `npm install`은 필요 없다. 하네스는 Node.js만으로 동작한다.
- 하네스 저장소의 서브모듈(`upstream/`)은 비어 있어도 된다. 설치에는 쓰지 않는다.
- 이 튜토리얼의 명령은 macOS·Linux 셸(zsh, bash) 기준이다.

## 2. 하네스 위치 확인

하네스 저장소 사본의 경로를 변수 `NS`에 넣어 두면 이후 명령을 그대로 복사해 쓸 수 있다.

```sh
NS=~/tools/awesome-novel-studio      # 하네스 저장소 사본의 실제 경로로 바꾼다
node "$NS/tools/ns.ts" --help
```

`ns - awesome-novel-studio 호스트 중립 포팅·설치 도구`로 시작하는 도움말이 나오면 된다. 새 터미널을 열면 `NS`를 다시 정한다.

## 3. 소설 디렉토리 만들고 설치

소설마다 디렉토리 하나를 쓴다. 하네스 저장소 **밖**에 만든다.

```sh
D=~/novels/my-first-novel
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"
```

기대 출력:

- `install`: `[install] 호스트 pi (Pi), 능력 수준 L0, 모드 stub -> ...`, `[결과] 새로 만듦 67, ...`
- `check --target`: 마지막 줄 `합계: PASS 8, FAIL 0, WARN 0, SKIP 0`

생기는 파일:

| 경로 | 내용 |
|---|---|
| `.novel-studio/` | 하네스 본체(스킬, 에이전트 정의, 프로토콜). 고치지 않는다 |
| `.pi/skills/`, `.pi/prompts/` | Pi가 읽는 스킬과 `/ns-*` 명령 |
| `AGENTS.md` | Pi에게 주는 하네스 안내. 표시된 블록 밖에 메모를 써도 보존된다 |
| `WRITING_RULES.md` | 이 소설의 집필 규칙. 8장에서 채운다 |

## 4. Pi 실행과 프로젝트 신뢰

```sh
cd "$D"
pi
```

1. 처음 실행하면 이 디렉토리를 신뢰할지 묻는 화면이 나온다. **승인한다.** 신뢰하지 않으면 Pi가 하네스의 스킬과 명령을 불러오지 않는다.
2. 입력란에 `/ns-`를 입력한다. `/ns-propose`, `/ns-design-big`, `/ns-design-small`, `/ns-create`, `/ns-polish`, `/ns-smell` 등 **13개**가 보이면 준비가 끝났다(0.1.0은 12개).

- `/ns-` 명령이 안 보이면 [FAQ 1](#faq-1-ns--명령이-안-보인다)을 본다. 명령이 안 보이는 상태에서 `/ns-propose ...`를 입력하면 평문으로 처리되어 하네스 절차 없이 진행될 수 있다.
- 신뢰를 남기지 않고 이번 실행만 허용하려면 `pi -a`로 실행한다.

이 설치는 능력 수준 **L0**다. Pi 한 대화가 원본에서 여러 에이전트가 나눠 하던 역할을 차례로 수행한다. 각 스킬을 시작할 때 아래 알림이 나올 수 있다(모델이 생략하거나 다른 말로 할 때도 있다).

```
[알림] 이 설치는 능력 수준 L0에서 실행한다. 원본에서 여러 에이전트가 나눠 맡던 역할을 한 에이전트가 차례로 수행하므로 시간이 더 걸리고, 한 대화에 작업 맥락이 쌓인다. 결과 파일과 판정 기준은 같다. 긴 작업은 회차 단위로 세션을 나누어 진행하기를 권한다.
```

역할이 바뀔 때마다 아래 같은 선언이 나온다. 지금 어느 역할이 일하는지 보여 주는 표시다.

```
[역할 시작] <role> (그룹 <group>, attempt <N>)
[역할 종료] <role> -> <outputs 경로 목록>
```

각 단계(5, 6, 9, 10, 11, 12장)는 **새 세션**에서 시작하기를 권한다. Pi 입력란에 `/new`를 입력하거나(1.6.1), Pi를 끝내고 같은 디렉토리에서 다시 `pi`를 실행한다. 이전 단계의 결과는 파일로 남아 있다. 한 세션에서 여러 단계를 이어 해도 동작은 한다(따라 하기에서는 기획·큰 설계·작은 설계를 한 세션, 집필·윤문을 다른 세션에서 했다). 다만 맥락이 길어질수록 역할 격리가 약해진다.

## 5. 기획: `/ns-propose`

장르·플랫폼·컨셉을 받아 서로 다른 기획안 3개를 만들고, 고른 안으로 제안서를 쓴다.

```
/ns-propose 장르는 회귀 + 전문가물, 타겟 플랫폼은 문피아, 컨셉 키워드는 "회귀한 지방 소도시 약사가 동네 약국을 살린다"입니다.
```

### 5.1 가제 확인과 리서치 질문

작품 가제 후보((a) ~ (d), 직접 입력 포함)를 보여 주고 확인을 묻는다. 같은 턴에 리서치 방법도 묻는다. Pi에는 웹 검색 도구가 없기 때문이다. 질문 위에 4장의 L0 알림이 먼저 나올 수 있다.

```
[질문] 이 호스트에서 웹 검색 도구를 찾지 못했다. 자동 리서치(domain-researcher)를 어떻게 진행할까?
1. 웹 검색 MCP 서버를 설치한 뒤 다시 실행한다 (설치 방법은 아래)
2. 수동 리서치: 자료 파일을 직접 _workspace/00_research/에 넣는다
3. 리서치를 생략하고 진행한다 (전문 분야 고증이 약해질 수 있다)
```

이 튜토리얼은 **2번(수동 리서치)**으로 한다. 모델이 답 형식을 예로 보여 준다(예: `가제 a, 리서치 3`). 예시 답:

```
가제 a, 리서치 2
```

둘 중 하나만 답해도 된다. 빠진 것은 다음 턴에 다시 묻는다.

- 1번은 검색 MCP 서버를 등록해 자동 리서치를 하는 방법이다. 추가 설정이 필요하다([Pi 가이드 5.2](../hosts/pi.md#52-웹-검색-mcp-서버-등록)).
- 3번은 리서치 없이 진행한다. 전문 분야(이 예에서는 약국 업계) 고증이 약해진다.
- 고른 방법은 `_workspace/00_research/_status.md`에 기록되고, 다음 단계부터는 다시 묻지 않는다. 바꾸려면 [FAQ 7](#faq-7-리서치-방법을-바꾸고-싶다).

### 5.2 리서치 자료 넣기

2번을 고르면 넣을 파일 목록이 나온다:

```
[안내] 아래 이름으로 자료 파일을 넣은 뒤 "완료"라고 답한다. 넣지 않은 카테고리는 생략으로 처리한다.
```

기획 단계는 R1·R2·R5 세 파일이다(파일 이름은 안내 목록 그대로 쓴다).

| 파일 | 카테고리 | 적을 내용 |
|---|---|---|
| `_workspace/00_research/R1_장르DNA.md` | 장르 DNA | 이 장르의 인기작 구조, 독자가 기대하는 공식 |
| `_workspace/00_research/R2_플랫폼전략.md` | 플랫폼 전략 | 문피아의 독자층, 유료 전환, 노출 방식 |
| `_workspace/00_research/R5_기존작분석.md` | 기존작 분석 | 비슷한 작품들의 셀링포인트와 독자 반응, 아직 안 다뤄진 영역 |

- 카테고리마다 무엇을 얼마나 적는지는 `.novel-studio/agents/domain-researcher.md`의 R1 ~ R8 절과 "품질 기준" 표에 있다.
- **자료는 이 작품용으로 직접 준비한다.** 다른 작품의 자료를 넣으면 모델이 인물·설정이 맞지 않는다고 지적하고 참고로만 쓴다. 형식 예시로는 [기준선 리서치 자료](../../examples/mini-novel/_baseline/claude-code/_workspace/00_research/)를 볼 수 있다(원본 하네스가 웹 리서치로 만든, 다른 작품용 자료다. 그대로 쓰지 않는다).
- 파일을 넣지 않은 카테고리는 생략으로 처리된다. 일부만 넣어도 된다.
- **시간이 없을 때**: 자료를 준비할 시간이 없으면 다른 작품의 자료를 넣기보다 **질문에 3번(생략)**으로 답하는 편이 낫다. 다른 작품의 자료를 넣으면 모델이 그 자료의 설정(시대, 지명, 인물)과 제안서가 어긋난다고 알리고, 어느 쪽을 따를지 묻는다. 따라 하기에서 기준선 자료를 그대로 넣었더니 큰 설계의 concept-builder가 작업을 멈추고 "회귀 시점을 자료의 2019년으로 바꿀지, 제안서의 2011년을 지킬지"를 물었고, 자료 쪽을 고르자 설계가 그 자료의 설정을 따랐다(5화 완주와 검사는 통과). 그래도 시험 삼아 예시 자료로 끝까지 가 보려면, 그런 질문이 나올 때 원하는 쪽을 고르면 된다.

파일을 넣었으면 Pi에 답한다:

```
완료
```

### 5.3 기획안 고르기

기획안 3개(예시: [01_proposals.md](../../examples/mini-novel/tutorial-pi-L0/_workspace/01_proposals.md))를 비교 표로 보여 주고 하나를 고르라고 한다. 이 튜토리얼은 **1번**을 고른다. 표를 읽는 데 시간이 걸려도 된다(따라 하기에서는 30분쯤 읽고 골랐다).

```
1번
```

제안서를 저장한 뒤 "큰 설계를 시작하시겠습니까?"라고 물을 수 있다. 답하지 말고 6장의 명령(`/ns-design-big ...`)으로 시작한다.

생기는 파일: 루트의 `<작품 가제>_제안서.md`(예시: [제안서](<../../examples/mini-novel/tutorial-pi-L0/회귀한 약사가 동네 약국을 살림_제안서.md>)), `_workspace/01_proposals.md`, `_workspace/00_research/_status.md`, `_workspace/_status/propose-proposals.md`.

## 6. 큰 설계: `/ns-design-big`

제안서를 바탕으로 세계관(부트스트랩), 캐릭터, 플롯을 설계하고 `novel-config.md`를 만든다. 새 세션에서:

```
/ns-design-big 프로젝트 루트의 제안서(<작품 가제>_제안서.md)를 기반으로 큰 설계를 진행해 주세요.
```

- 컨셉과 가제를 확인하는 질문이 나오면 승인한다. 확인할 것이 여러 개면 번호·기호로 한꺼번에 묻는다(예: 가제 띄어쓰기 (a)/(b)). 각각 고르고 답한다.
- 리서치는 5장에서 고른 방법을 다시 쓴다. `[알림] 리서치 모드: manual (_workspace/00_research/_status.md). 다시 정하려면 이 파일을 지운다.` 다음에 R3·R4·R5·R6 파일 안내가 나온다(R5는 기획 때 넣었으면 그대로 둔다). 자료를 넣고 답한다. 예시 답: `컨셉은 그대로 승인합니다. 가제도 그대로 진행. 자료를 넣었습니다. 완료`
- 역할 3개(concept-builder -> character-architect -> plot-hook-engineer)가 차례로 일하고, 앞 역할이 뒤 역할에게 넘기는 내용은 `_workspace/_handoff/`에 파일로 남는다.
- 작은 설계로 이어 갈지 물으면 **"아니요"**라고 답한다. 7·8장을 먼저 한다.

생기는 파일:

| 파일 | 예시 |
|---|---|
| `design/<가제>_부트스트랩.md` | [부트스트랩](<../../examples/mini-novel/tutorial-pi-L0/design/회귀한 약사가 동네 약국을 살림_부트스트랩.md>) |
| `design/<가제>_캐릭터시트.md` | [캐릭터시트](<../../examples/mini-novel/tutorial-pi-L0/design/회귀한 약사가 동네 약국을 살림_캐릭터시트.md>) |
| `design/<가제>_플롯훅가이드.md` | [플롯훅가이드](<../../examples/mini-novel/tutorial-pi-L0/design/회귀한 약사가 동네 약국을 살림_플롯훅가이드.md>) |
| `novel-config.md` | [novel-config.md](../../examples/mini-novel/tutorial-pi-L0/novel-config.md) |
| `_workspace/_handoff/*.md`, `_workspace/_status/design-big-*.md` | [_handoff](../../examples/mini-novel/tutorial-pi-L0/_workspace/_handoff/) |

## 7. `novel-config.md` 검토

`novel-config.md`는 이후 모든 단계가 읽는 프로젝트 설정이다. 세 가지를 확인한다. 고칠 일이 있으면 직접 고친다.

1. `target_platform`이 정확히 `문피아`인가. 집필 단계가 허용된 플랫폼 이름만 받는다(문피아, 네이버시리즈, 카카오페이지, 리디, 조아라, 노벨피아).
2. "EP 범위별 설정문서" 표에 EP001 ~ EP005를 포함하는 행이 있고, 행끼리 범위가 겹치지 않는가.
3. "공통 문서" 표의 경로에 있는 파일이 실제로 있는가. `writing_rules`는 `WRITING_RULES.md`를 가리킨다.

예시의 EP 범위 표는 50화 단위(EP001-EP050 등)로 만들어졌다. 9장의 작은 설계가 이 행을 1~25화 단위로 나누고 세부 문서 경로를 채운다.

## 8. `WRITING_RULES.md` 채우기

집필·윤문 역할이 이 파일에서 문체, 금지 표현, 캐릭터 보이스, 호칭 같은 규칙을 찾는다. 설치 직후에는 제목과 안내 문장만 있는 빈 템플릿이다. **비워 두면 집필·윤문 역할이 "집필 규칙이 비어 있다"고 반복해 알리고, 설계 문서만으로 판단한다.**

방금 만든 설계 문서를 보며 채운다. 제목(`## ...`)은 바꾸지 않는다. 해당 없는 항목은 "해당 없음"이라고 적는다.

| 항목 | 적을 내용 (예) |
|---|---|
| 문체·시점·에피소드 구성 | 1인칭 주인공 시점, 과거형, 한 화 5,000 ~ 8,000자, 화 끝에 훅 |
| 금지 표현 목록 | 쓰지 않을 상투어, 비속어 기준 |
| 캐릭터 보이스표 | 캐릭터시트의 Dialogue DNA를 옮겨 적는다. 이 표가 보이스의 정본이다 |
| 호칭표 | 누가 누구를 어떻게 부르는가 |
| 수치 추적 항목 | 나이, 연도, 약값·매출 같은 수치 |
| 시대 고증 규칙 | 회귀 시점의 연도와 그때의 제도·물가 |

나머지 항목은 템플릿의 안내 문장을 따른다. "(장르에 해당할 때만)" 항목은 필요 없으면 지운다. 예시는 이 파일을 채우지 않은 채 진행했다([예시의 WRITING_RULES.md](../../examples/mini-novel/tutorial-pi-L0/WRITING_RULES.md)).

## 9. 작은 설계: `/ns-design-small`

집필할 구간의 화별 비트를 설계한다. 원본은 25화 단위를 권한다. 이 단계를 건너뛰면 에피소드별 플롯 비트가 없어 집필 품질이 크게 떨어진다고 원본이 경고한다. 새 세션에서:

```
/ns-design-small 1~25화(EP001~EP025) 구간의 작은 설계를 진행해 주세요.
```

- 아크 개요 확인이 나오면 승인한다. 구간을 아크 경계에 맞게 조정하자고 하면 받아들이되, EP001부터 시작하는 구간이어야 한다.
- 리서치 R7·R8 안내가 나온다. 1~25화에 나오는 전문 지식과 사건을 자료로 넣고 "완료"라고 답한다.

생기는 파일: `design/<가제>_세부캐릭터시트_1~25화.md`, `design/<가제>_세부플롯훅가이드_1~25화.md`(예시: [세부플롯훅가이드](<../../examples/mini-novel/tutorial-pi-L0/design/회귀한 약사가 동네 약국을 살림_세부플롯훅가이드_1~25화.md>)), `_workspace/00_design-small_context_1~25화.md`. `novel-config.md`의 EP 범위 표에 세부 문서 경로가 채워진다.

## 10. 집필: `/ns-create EP001-EP005`

설계에 따라 에피소드를 한 화씩 쓰고, 화마다 품질 검증을 거친다. 새 세션에서:

```
/ns-create EP001-EP005
```

- **범위를 반드시 준다.** 끝 화를 주지 않으면 1화만 쓴다.
- 화마다 설계(episode-architect) -> 직전 화와의 연속성 점검(continuity-bridge) -> 집필(episode-creator) -> 검증(quality-verifier)을 거친다. 검증이 REWRITE를 내면 다시 쓴다(원본 규칙대로 최대 2회). 글자수가 기준(최종 5,000 ~ 8,000자)에 못 미치면 보정한다.
- 묻는 질문은 없다. 끝날 때까지 기다린다. 다섯 화를 한 세션에 쓰면 맥락이 길어진다. 나누려면 `/ns-create EP001-EP002`로 한 세션, 새 세션에서 `/ns-create EP003-EP005`처럼 한다.

생기는 파일:

| 파일 | 예시 |
|---|---|
| `episode/ep001.md` ~ `ep005.md` | [ep001.md](../../examples/mini-novel/tutorial-pi-L0/episode/ep001.md) |
| `revision/create-plan.md` (화별 진행 기록) | [create-plan.md](../../examples/mini-novel/tutorial-pi-L0/revision/create-plan.md) |
| `revision/_workspace/04_quality-verifier_verdict_EP00N.md` (판정) | [EP001 판정](../../examples/mini-novel/tutorial-pi-L0/revision/_workspace/04_quality-verifier_verdict_EP001.md) |
| `revision/.design-hashes`, `learnings.md`, `alive-tracker.md` | 설정 변경 감지 기준, 집필 중 배운 점, 생동감 추적 |

## 11. (선택) AI 냄새 제거: `/ns-smell EP001-EP005`

윤문 전에 원고에서 AI가 쓴 글의 습관(근거 없는 강조어, 문단 끝 경구, "X가 아니었다. Y였다" 같은 대비 부정, 서술 줄표 등)을 진단하고 걷어 낸다. 원본 하네스에 없는 확장 명령이고, 건너뛰어도 윤문은 그대로 된다. 자세한 사용법은 [AI 냄새 제거 가이드](../smell.md)에 있다. 새 세션에서:

```
/ns-smell EP001-EP005 --report
```

먼저 진단만 한다(원고는 그대로다). 결과를 보고 고치기로 하면:

```
/ns-smell EP001-EP005
```

- 화마다 진단(smell-detector) -> 교정(smell-rewriter) -> 재진단을 돈다. 처음부터 깨끗한 화(`CLEAN`)는 고치지 않는다. 교정은 화당 최대 2회다.
- 앞에서 진단만 해 두었으면 그 진단을 다시 하지 않고 이어 쓴다. 중간에 끊겨도 같은 명령을 다시 보내면 끝낸 화는 건너뛴다.
- 대사는 고치지 않는다(캐릭터 보이스가 정본). 원고 밖의 파일(`WRITING_RULES.md`, 설계 문서)도 고치지 않는다.
- 묻는 질문은 없다. 화마다 판정 한 줄이 나오고, 끝에 결과 표(대상, 판정, 남은 검출, 백업)와 "다음 단계는 `/ns-polish`다" 안내가 나온다.

기대 관찰(S4 Pi L0 실측, 다른 5화 원고, [스모크 결과](../../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md#3-pi-l0)): 진단만 7분, 4화 `SMELLY`·1화 `CLEAN`. 본 실행 5분, `SMELLY` 4화를 교정 1회로 모두 `CLEAN`으로 바꿨고 바뀐 문단은 15개였다. 진행 기록 `revision/_workspace/smell/smell_plan.md`는 이렇게 끝난다:

```markdown
- [x] EP001 CLEAN (attempt 2, backup ep001.r1.md)
- [x] EP002 CLEAN (attempt 1)
- [x] EP003 CLEAN (attempt 2, backup ep003.r1.md)
```

이 튜토리얼 예시의 원고(0.1.0으로 윤문까지 마친 원고)로는 Oh My Pi L0에서 실행해 봤다(S5, [예시 산출물](../../examples/mini-novel/_smoke/oh-my-pi-L0-smell/MANIFEST.md)): 5화 모두 `SMELLY`, 교정 1회 뒤 모두 `CLEAN`, 바뀐 문단 44개(대부분 문단 끝 경구·반복·해설 삭제). 원고가 화당 2 ~ 10% 짧아져 네 화가 5,000자 아래가 됐다. 윤문이 분량을 보지만 새 장면을 쓰지는 않으므로, 분량이 하한에 가까우면 교정 결과(변경 보고서)를 먼저 본다.

생기는 파일 (예시는 S4 Pi L0 스모크 사본 [examples/mini-novel/_smoke/pi-L0-smell/](../../examples/mini-novel/_smoke/pi-L0-smell/MANIFEST.md)):

| 파일 | 예시 |
|---|---|
| `revision/_workspace/smell/smell_plan.md` (진행 기록) | [smell_plan.md](../../examples/mini-novel/_smoke/pi-L0-smell/revision/_workspace/smell/smell_plan.md) |
| `revision/_workspace/smell/ep00N/diagnosis-1.md` (진단 보고서) | [EP001 진단 1](../../examples/mini-novel/_smoke/pi-L0-smell/revision/_workspace/smell/ep001/diagnosis-1.md) |
| `revision/_workspace/smell/ep00N/changes-1.md` (변경 보고서) | [EP001 변경 1](../../examples/mini-novel/_smoke/pi-L0-smell/revision/_workspace/smell/ep001/changes-1.md) |
| `revision/_workspace/smell/backup/ep00N.r1.md` (교정 전 원고) | 되돌리기: [가이드 5장](../smell.md#5-되돌리기) |

교정이 마음에 들지 않으면 백업으로 되돌린다: `cp revision/_workspace/smell/backup/ep001.r1.md episode/ep001.md`. 윤문은 smell이 걷어 낸 습관을 일부 다시 만들 수 있다. 윤문 뒤에 확인하려면 `/ns-smell EP001-EP005 --report --redo`([가이드 8장](../smell.md#8-polish와의-관계)).

## 12. 윤문: `/ns-polish start`

16축(12축 진단 + ALIVE 4축)으로 문장을 다듬는다. 새 세션에서:

```
/ns-polish start
```

- `start`는 EP001부터 있는 화를 모두 대상으로 한다. 특정 화만 하려면 `/ns-polish EP003`.
- 화마다 진단 4역할(rule-checker, story-analyst, platform-optimizer, alive-enhancer) -> 교정(revision-executor) -> 검토(revision-reviewer)를 거친다. 검토가 REVISE를 내면 다시 교정한다.
- `revision/fix_plan.md`의 모든 항목이 `[x]`가 되면 끝난다.

생기는 파일: [fix_plan.md](../../examples/mini-novel/tutorial-pi-L0/revision/fix_plan.md), `revision/_workspace/07_*_report_ep00N.md`(진단 보고서), `revision/_workspace/_replies/polish-*/`(교정·검토 응답). 에피소드 파일은 윤문된 내용으로 바뀐다.

## 13. 결과 확인

Pi를 끝내고 터미널에서:

```sh
node "$NS/tools/ns.ts" verify-project "$D"
```

마지막 줄이 `합계: PASS 22, FAIL 0, WARN 0, N/A 3`이면 산출물 구조와 판정 기록이 기대와 같다. 11장(AI 냄새 제거)을 했으면 smell 규칙 3개(V-X1 ~ V-X3)도 검사해 `PASS 25`다. 하지 않았으면 그 3개가 `N/A`다. 이 검사는 파일 구조와 판정 기록을 보고, 문장 품질은 보지 않는다. FAIL이 있으면 [FAQ 10](#faq-10-verify-project가-fail이다).

파일 지도:

```
<소설 디렉토리>/
├── <가제>_제안서.md
├── novel-config.md, WRITING_RULES.md
├── design/        설계 문서 5종
├── episode/       ep001.md ~ ep005.md  <- 원고
├── revision/      create-plan.md, fix_plan.md, 판정·진단 보고서(_workspace/), AI 냄새 보고서·백업(_workspace/smell/)
└── _workspace/    리서치 자료, 역할 사이의 기록(_handoff/, _status/)
```

예시와 비교할 때는 같은 파일이 같은 자리에 있는지, `create-plan.md`·`fix_plan.md`의 판정이 모두 끝났는지를 본다. 문장과 줄거리는 실행마다 다르다.

## 14. 다음 단계

- **6화 이후 집필**: `/ns-create EP006-EP010`. 26화부터는 먼저 `/ns-design-small 26~50화(EP026~EP050) ...`으로 다음 구간을 설계한다.
- **설정을 바꿨을 때**: 설계 문서를 고친 뒤 `/ns-rewrite EP001-EP005`로 영향받은 화를 다시 쓰고, 그다음 `/ns-polish`.
- **새로 쓴 화의 AI 냄새 제거**: `/ns-create EP006-EP010` 다음 `/ns-smell EP006-EP010`, 그다음 `/ns-polish`. 작품에서 일부러 쓰는 표현은 `WRITING_RULES.md`의 "AI 냄새 예외·추가 규칙" 절에 적는다([가이드 6장](../smell.md#6-작품별-예외추가-규칙)).
- **하네스 업데이트**: 하네스 저장소 사본을 새 버전으로 바꾼 뒤 `node "$NS/tools/ns.ts" update --target "$D"`. 고친 설치 파일은 덮어쓰지 않고 `.new`로 남긴다. 연재 중이면 새 버전을 바로 쓰지 말고 변경 내용을 먼저 본다.
- **제거**: `node "$NS/tools/ns.ts" uninstall --target "$D"`. 설치 파일만 지우고 원고·설계·`WRITING_RULES.md`는 그대로 둔다.
- 능력 수준 L2(역할마다 별도 프로세스)로 바꾸는 방법과 전제는 [Pi 가이드 4.2](../hosts/pi.md#42-l2-선택-역할마다-자식-프로세스).

## 15. 자주 막히는 지점 (FAQ)

### FAQ 1. `/ns-` 명령이 안 보인다

디렉토리를 신뢰하지 않았을 가능성이 크다. Pi를 끝내고 소설 디렉토리에서 다시 `pi`를 실행해 신뢰를 승인한다(한 번만 허용: `pi -a`). 그래도 없으면 `node "$NS/tools/ns.ts" check --target "$D"`로 설치 파일을 확인하고, 문제가 있으면 `install`을 다시 실행한다.

### FAQ 2. 중간에 멈췄다 (오류, 네트워크, 창을 닫음)

같은 명령을 다시 실행한다. 끝난 역할과 화는 파일로 남아 있어 건너뛰고 이어 간다(그 사실을 한 줄로 알린다). `/ns-create`는 멈춘 화부터, `/ns-polish`는 인자 없이 실행해도 이어 간다. `/ns-smell`은 같은 명령을 다시 보내면 끝낸 화를 건너뛰고, 끝낸 화를 다시 하려면 `--redo`를 붙인다.

### FAQ 3. 실행을 멈추고 싶다

대화형 Pi에서 진행 중인 작업은 `Escape`로 멈춘다(Pi 1.6.1 문서 `docs/usage.md`의 "Stop the current task"). 작업 도중에 방향만 바꾸려면 멈추지 말고 메시지를 입력하고 `Enter`를 누른다. 다음 응답부터 반영된다. 멈춘 뒤에는 FAQ 2처럼 같은 명령을 다시 실행해 이어 간다. 멈춘 역할의 출력 파일이 반쯤 써졌을 수 있으므로, 이어 갈 때 그 화의 결과를 확인한다.

### FAQ 4. "집필 규칙이 비어 있다"는 보고가 계속 나온다

`WRITING_RULES.md`가 빈 템플릿이라서다. 8장대로 채운다. 이미 쓴 화에 반영하려면 해당 화를 다시 윤문한다(`/ns-polish EP00N`).

### FAQ 5. `/ns-create`가 1화만 썼다

범위를 주지 않았다. `/ns-create EP002-EP005`처럼 남은 범위를 준다.

### FAQ 6. L0 알림이나 역할 시작 선언이 안 보인다

모델이 고정 문구를 생략하거나 바꿔 말할 때가 있다(P4에서 L0 알림은 5회 중 1회만 그대로 나왔다). 결과에는 영향이 없다. 진행 상황은 `_workspace/_status/`(설계)와 `revision/_workspace/_status/`(집필·윤문)의 상태 파일, 그리고 결과 파일로 확인한다. 한 세션에서 여러 화를 이어 하면 역할 격리가 약해질 수 있으므로 회차 단위로 세션을 나누기를 권한다.

### FAQ 7. 리서치 방법을 바꾸고 싶다

`_workspace/00_research/_status.md`를 지운다. 다음 리서치 단계에서 다시 묻는다. 이미 넣은 자료 파일은 지우지 않아도 된다.

### FAQ 8. 리서치 자료를 무엇으로 채워야 할지 모르겠다

5.2의 표와 `.novel-studio/agents/domain-researcher.md`를 본다. 직접 찾아본 자료, 관련 업계 경험, 비슷한 작품을 읽은 메모를 카테고리별로 정리하면 된다. 넣지 않은 카테고리는 생략으로 처리되고 설계는 장르 지식과 입력만으로 진행된다.

### FAQ 9. 어떤 화의 글자수가 5,000자보다 조금 적다

윤문이 분량을 상대적으로만(원래 길이의 ±15%) 관리해서 생길 수 있다. 원본 방법론의 성질이며 이 하네스에서 바꾸지 않았다(P4에서 1회 관찰: 4,969자). 필요하면 그 화를 다시 다듬어 달라고 요청한다.

### FAQ 10. `verify-project`가 FAIL이다

FAIL 줄 아래에 어떤 파일·항목이 문제인지 나온다. 흔한 경우:

- 원고나 작업 파일이 없다: 그 단계가 끝나지 않았다. 같은 명령을 다시 실행한다(FAQ 2).
- `novel-config.md`를 읽지 못했다: 7장의 형식을 확인한다.
- 판정이 `[△]`(부분통과)로 WARN이다: 원본 규칙상 정상 결과다. 실패가 아니다.

검사 항목의 뜻은 [expected.md](../../examples/mini-novel/expected.md)에 있다.

### FAQ 11. 다른 호스트로 바꾸고 싶다

`node "$NS/tools/ns.ts" install --host claude-code --target "$D" --switch-host`. 원고·설계·`_workspace/`는 그대로이고 같은 산출물 위에서 이어 쓸 수 있다. [호스트 가이드](../hosts/README.md).

## 부록. 실측 시간·비용

| 단계 | P4 실측 (Pi 1.5.2, 2026-11-23) | 따라 하기 (Pi 1.6.1, 2026-11-26) | 사용자 입력 |
|---|---|---|---|
| 기획 | 8분 | 44분 (기획안 비교 표를 읽은 시간 약 30분 포함) | 명령, 가제·리서치 답, 자료 "완료", 기획안 |
| 큰 설계 | 21분 | 17분 | 명령, 확인 질문 답·자료 "완료", (충돌 질문 답) |
| 작은 설계 | 19분 | 11분 | 명령, 아크 개요 승인·자료 "완료" |
| 집필 (5화) | 27분 | 28분 | 명령 |
| 윤문 (5화) | 27분 | 14분 | 명령 |
| 합계 | 1시간 42분 | 약 1시간 54분 (단계 사이 작업 시간 제외) | |

두 실행 모두 모델 `claude-opus-5-5`, thinking medium. P4 실측의 비용은 약 40 USD였다(따라 하기의 비용은 기록하지 않았다). 리서치 자료 준비 시간은 포함하지 않았다. 결과:

- P4: 5화 모두 집필 PASS(EP003 REWRITE 1회), 윤문 PASS(EP005 REVISE 1회), `verify-project` PASS 22.
- 따라 하기: 5화 모두 집필 PASS(EP004 REWRITE 1회), 윤문 PASS(EP001 REVISE 1회), 최종 5,317 ~ 7,972자, `verify-project` PASS 22.
