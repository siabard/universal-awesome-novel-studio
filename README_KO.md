# Awesome Novel Studio — Universal Agent Edition (비공식 포팅)

[English](README.md) | 한국어

AI 웹소설 창작 하네스 [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio)(v1.1.0, Apache-2.0)를 **Claude Code 밖의 에이전트 호스트(Pi, Oh My Pi 등)에서도 같은 결과로 쓰게 해 주는 변환기**다. 원본 저자의 프로젝트가 아니며, 원본을 고치지 않고 변환 규칙으로 호스트 중립 정본을 만들어 소설 디렉토리에 설치한다.

## 무엇을 하는가

- **원본 방법론을 그대로 보존한다.** 18개 전문 에이전트, 10개 스킬, 16축 윤문(12축 진단 + ALIVE 4축), 판정 게이트(PASS / REWRITE / REVISE), 산출물 구조(`design/`, `episode/`, `revision/`, `novel-config.md`)는 원본과 같다. 바꾸는 것은 Claude Code에 묶인 표현(플러그인 경로 변수, 서브에이전트·팀 도구 호출, 도구 이름)뿐이다.
- **호스트 능력에 맞춰 실행 방식만 바꾼다.** 서브에이전트를 병렬로 부를 수 있으면 L2, 순서대로만 부를 수 있으면 L1, 서브에이전트가 없으면 한 에이전트가 역할을 차례로 수행하는 L0로 렌더링한다. 역할 사이의 정보는 모든 수준에서 `_workspace/` 파일로 넘긴다. 수준이 낮아지면 실행 시점에 알린다.
- **명령은 `ns-` 접두사로 통일한다.** `/ns-propose`, `/ns-create EP001-EP005`, `/ns-polish` 등.
- **원본 업데이트를 따라간다.** 원본은 git 서브모듈로 읽기 전용으로 두고, 업데이트되면 변환(`ns port`)을 다시 돌린다. 변환이 원본 변경을 놓치면 `ns port`가 실패로 알린다.
- **윤문 전 AI 냄새 제거(`/ns-smell`, 0.2.0 확장).** 원고에서 AI가 쓴 글의 습관(어휘·상투구, 문장 구조, 톤, 구두점) 30개 항목을 진단하고 걷어 낸다. 원본에 없는 명령이라 원본 명령의 동작은 바꾸지 않는다. 지원 호스트는 Pi와 Oh My Pi다. [AI 냄새 제거 가이드](docs/smell.md)

## 지원 호스트

| 호스트 | 등급 | 기본 수준 | 최대 수준 | 검증 범위 | AI 냄새 제거 (`/ns-smell`) | 가이드 |
|---|---|---|---|---|---|---|
| Claude Code (`claude-code`) | Tier 1 | L2 | L2 | 5화 완주, 원본 하네스와 비교 | 지원 대상 아님 (설치만 됨) | [claude-code.md](docs/hosts/claude-code.md) |
| Pi (`pi`) | Tier 1 | L0 | L2 | L0·L2 각각 5화 완주 | 지원: L0 5화 완주 | [pi.md](docs/hosts/pi.md) |
| Oh My Pi (`oh-my-pi`) | Tier 2 | L0 | L2 | 축약(기획 + 1화 집필·윤문) | 지원: L0·L2 각각 5화 완주 | [oh-my-pi.md](docs/hosts/oh-my-pi.md) |
| Antigravity (`antigravity`) | Tier 2 | L2 | L2 | 축약 | 미검증 (설치만 됨) | 없음 ([호스트 비교](docs/hosts/README.md)) |
| Generic (`generic`) | Tier 3 | L0 | L0 | 동작 보장 없음 | 미검증 (설치만 됨) | 없음 ([호스트 비교](docs/hosts/README.md)) |

Generic은 `AGENTS.md`와 `.agents/skills/`를 읽는 다른 에이전트(OpenCode 등)용 범용 설치다. Oh My Pi의 기본 수준은 0.2.0부터 L0다(0.1.0은 L2. `--level L2`로 고를 수 있고, 기존 설치본은 `update`해도 설치 때 수준을 유지한다). 실측 기록은 [v0.1.0 스모크 결과](specs/archive/2026-11-20-universal/audit/smoke-results.md)와 [smell 스모크 결과](specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-smoke-results.md)에 있다.

## 빠른 시작

필요한 것: Node.js 22.18 이상, 쓰려는 호스트(예: Pi), 그리고 **이 저장소의 사본**(받는 방법은 배포한 곳의 안내를 따른다). `npm install`과 서브모듈은 설치에 필요 없다.

```sh
NS=~/tools/awesome-novel-studio                  # 이 저장소 사본의 경로
D=~/novels/my-novel                              # 소설 디렉토리 (이 저장소 밖)
mkdir -p "$D"
node "$NS/tools/ns.ts" install --host pi --target "$D"
node "$NS/tools/ns.ts" check --target "$D"       # 합계: PASS 8, FAIL 0
cd "$D" && pi                                    # 프로젝트 신뢰를 승인하고 /ns-propose 부터
```

처음이라면 [5화 미니 소설 튜토리얼 (Pi)](docs/tutorial/mini-novel-5ep.md)을 따라 한다. 설치 뒤의 업데이트·제거·호스트 전환:

```sh
node "$NS/tools/ns.ts" update --target "$D"        # 사용자가 고친 파일은 .new로 남긴다
node "$NS/tools/ns.ts" uninstall --target "$D"     # 설치 파일만 지운다. 원고는 건드리지 않는다
node "$NS/tools/ns.ts" install --host claude-code --target "$D" --switch-host
node "$NS/tools/ns.ts" hosts                       # 지원 호스트와 기본 능력 수준
```

0.1.0으로 설치한 작품을 0.2.0으로 올리려면 [업그레이드 가이드](docs/upgrade.md)를 본다.

## 원본 명령과 `ns-` 명령

| 원본 명령 | 이 하네스 | 하는 일 |
|---|---|---|
| `/propose` | `/ns-propose` | 장르·플랫폼·컨셉으로 기획안 3개를 만들고 하나로 제안서를 쓴다 |
| `/design` | `/ns-design` | 큰 설계와 작은 설계를 함께 하거나 알맞은 설계 스킬로 안내한다 |
| `/design-big` | `/ns-design-big` | 큰 설계: 부트스트랩, 캐릭터시트, 플롯훅가이드, `novel-config.md` |
| `/design-small` | `/ns-design-small` | 작은 설계: 25화 단위 세부 캐릭터시트·세부 플롯훅가이드 |
| `/bootstrap` | `/ns-bootstrap` | 부트스트랩만 |
| `/character` | `/ns-character` | 캐릭터시트만 |
| `/plot-hook` | `/ns-plot-hook` | 플롯훅가이드만 |
| `/create` | `/ns-create` | 에피소드 집필 (`/ns-create EP001-EP005`) |
| `/polish` | `/ns-polish` | 16축 윤문 (`/ns-polish start`, `/ns-polish EP003`) |
| `/rewrite` | `/ns-rewrite` | 설정 변경에 맞춘 재작성 |
| `/lint` | `/ns-lint` | `/ns-polish`의 별칭 |
| `/revise` | `/ns-revise` | `/ns-rewrite`의 별칭 |

원본 플러그인에서는 `/novel-studio:propose` 형식으로도 불렀다.

### 확장 명령 (원본에 없음)

| 이 하네스 | 하는 일 |
|---|---|
| `/ns-smell` | 윤문 전 AI 냄새 진단·교정 (`/ns-smell EP001-EP005`, 진단만 `--report`, 끝낸 화 다시 `--redo`). 지원 호스트: Pi, Oh My Pi. [가이드](docs/smell.md) |

권장 순서는 `/ns-propose` -> `/ns-design-big` -> (`novel-config.md`·`WRITING_RULES.md` 검토) -> `/ns-design-small` -> `/ns-create` -> (선택) `/ns-smell` -> `/ns-polish`다.

## 원본(Claude 플러그인) 사용자의 이전

- **설치 방식**: 플러그인 마켓플레이스 대신 소설 디렉토리마다 `node "$NS/tools/ns.ts" install --host claude-code --target <소설 디렉토리>`로 설치한다. 하네스 버전이 소설 디렉토리에 고정되어 연재 도중 하네스가 바뀌지 않는다.
- **명령 이름**: 위 표처럼 `ns-`가 붙는다.
- **집필 규칙**: 새 작품은 `WRITING_RULES.md`에 적는다. 기존 `CLAUDE.md`에 집필 규칙이 있으면 설치가 `WRITING_RULES.md`를 만들지 않고 `CLAUDE.md`를 읽기 전용으로 쓴다(마커 블록만 더한다).
- **산출물**: 원본과 같은 경로·형식이라 이어서 쓸 수 있다. 이 하네스는 역할 사이의 기록(`_workspace/_status/`, `_handoff/`, `_replies/`)을 더 만든다.
- 자세한 내용: [Claude Code 가이드 7장](docs/hosts/claude-code.md#7-원본-하네스claude-플러그인에서-옮겨-올-때)

## 저장소 구조

```
upstream/awesome-novel-studio/   원본 (git 서브모듈, 읽기 전용. 고치지 않는다)
port/                            변환 정의: 규칙(rules/), 구조 변환(transforms/), 오버레이(overlays/), 명령 목록, lock
core/                            변환 결과 = 호스트 중립 정본 (agents/, skills/). ns port로만 만든다
protocol/                        호스트 중립 실행 규약 (능력 수준, 호출 블록, 블랙보드, 리서치 폴백)
hosts/                           호스트 어댑터 (claude-code, pi, oh-my-pi, antigravity, generic)
extensions/                      원본에 없는 확장 정본 (smell 스킬·역할 2개·AI 냄새 카탈로그, 레지스트리, 출처 PROVENANCE.md). 수작성, ns port 대상 아님
templates/                       설치 템플릿 (AGENTS.md 블록, WRITING_RULES.md, 렌더 조각)
tools/                           ns CLI (TypeScript, 런타임 의존 0) 와 테스트
examples/mini-novel/             5화 골든 프로젝트, 기준선, 튜토리얼 예시
docs/                            튜토리얼, 호스트 가이드, 원본 업데이트 절차, 스모크 체크리스트
specs/                           헌장(mission, tech_stack, roadmap, ADR, Phase 명세, 감사 기록): 진행 중인 기능은 features/<기능>/, 끝난 기능은 archive/
```

데이터 흐름: `upstream/` --(`ns port`)--> `core/` --(`ns install --host <h>`, `extensions/`와 함께)--> `<소설 디렉토리>/.novel-studio/`

## 원본 업데이트를 따라가는 방식

원본이 업데이트되면 유지보수자가 서브모듈을 새 커밋으로 옮기고 `ns port`를 다시 실행한다. 바뀐 원본 구간이 오버레이와 맞지 않거나, 새 서브에이전트 호출·호스트 종속 표현·스킬이 생기면 `ns port`가 파일:줄과 원인을 보고하며 실패한다. 유지보수자는 변환 정의를 고쳐 다시 성공시킨다. 절차: [docs/upstream-sync.md](docs/upstream-sync.md)

## 개발

```sh
git submodule update --init      # 원본 서브모듈 (변환·검사에 필요)
npm ci                           # 개발 의존: typescript, @types/node (타입 검사용)
npm run verify                   # 타입 검사 + 테스트 + core/ 재현성(port --dry-run) + 정적 검사(check)
node tools/ns.ts --help
```

- `core/`는 직접 고치지 않는다. 변환 정의(`port/`)를 고치고 `npm run port`로 다시 만든다.
- 검증은 모두 로컬에서 한다(원격 CI 없음).

## 문서

| 문서 | 내용 |
|---|---|
| [튜토리얼](docs/tutorial/mini-novel-5ep.md) | Pi로 5화 미니 소설 만들기 |
| [AI 냄새 제거 가이드](docs/smell.md) | `/ns-smell` 사용법, 산출물, 되돌리기, 작품별 예외 규칙, 카탈로그 |
| [호스트 가이드](docs/hosts/README.md) | 호스트별 설치, 능력 수준, 웹 리서치, 알려진 제약 |
| [원본 업데이트 절차](docs/upstream-sync.md) | 유지보수자용 |
| [CHANGELOG.md](CHANGELOG.md) | 릴리스 기록 |
| [업그레이드 가이드](docs/upgrade.md) | 0.1.0 설치본을 0.2.0으로 올리는 방법 |
| [extensions/PROVENANCE.md](extensions/PROVENANCE.md) | AI 냄새 카탈로그의 출처(llm-smells)와 항목 대응 |
| [specs/archive/2026-12-11-add-ai-smell-detector/mission.md](specs/archive/2026-12-11-add-ai-smell-detector/mission.md), [tech_stack.md](specs/archive/2026-12-11-add-ai-smell-detector/tech_stack.md), [roadmap.md](specs/archive/2026-12-11-add-ai-smell-detector/roadmap.md), [decisions/](specs/archive/2026-12-11-add-ai-smell-detector/decisions/README.md) | AI 냄새 제거 기능(0.2.0) 헌장: 목적, 기술 결정, 단계별 계획, 결정 근거(ADR-0016 ~ 0022) |
| [specs/archive/2026-11-20-universal/mission.md](specs/archive/2026-11-20-universal/mission.md), [tech_stack.md](specs/archive/2026-11-20-universal/tech_stack.md), [roadmap.md](specs/archive/2026-11-20-universal/roadmap.md), [decisions/](specs/archive/2026-11-20-universal/decisions/README.md) | v0.1.0 헌장: 호스트 중립 포팅의 목적, 기술 결정, 단계별 계획, 결정 근거(ADR-0001 ~ 0015) |

## 출처와 라이선스

- 원본: [Awesome Novel Studio (novel-studio)](https://github.com/MJbae/awesome-novel-studio), Copyright 2026 baemanjin, Apache License 2.0. 창작 방법론(에이전트 역할, 윤문 축, 판정 게이트, 프롬프트)은 모두 원본의 것이다.
- 이 프로젝트: Apache License 2.0 ([LICENSE](LICENSE)). 원본을 수정하지 않은 서브모듈로 포함하고, 이 프로젝트의 변환 도구가 수정한 파생 파일(`core/`와 설치 결과)을 배포한다. 고지: [NOTICE](NOTICE)
- AI 냄새 카탈로그: [llm-smells](https://github.com/shitijkarsolia/llm-smells), Copyright (c) 2026 shitijkarsolia, MIT License. A ~ D 범주(어휘·상투구, 문장·구조, 톤·목소리, 구두점·타이포)를 분석해 한국어 웹소설용으로 새로 썼다. 영어 원문은 싣지 않는다. 항목 대응: [extensions/PROVENANCE.md](extensions/PROVENANCE.md), MIT 허가 문구: [NOTICE](NOTICE)
- 원본 방법론의 개선은 이 프로젝트에서 하지 않고 원본에 기여하는 것으로 한다.
