# Tech Stack — 기술 결정

> 규범 표현은 RFC 2119를 따른다. 결정 근거는 `specs/decisions/`의 ADR에 있다.
> 관련 문서: [mission.md](mission.md) · [roadmap.md](roadmap.md) · [decisions/](decisions/README.md)

## 1. 결정 요약

| 영역 | 결정 | ADR |
|---|---|---|
| 원본 관리 | git 서브모듈 `upstream/awesome-novel-studio/`(읽기 전용) + 변환 파이프라인(`port`) | [0010](decisions/0010-upstream-submodule-port-pipeline.md) |
| 정본 형식 | Agent Skills 규격(`SKILL.md`) + `AGENTS.md` 진입점 | [0002](decisions/0002-agent-skills-canonical.md) |
| 오케스트레이션 | 능력 수준 L0/L1/L2 + 파일 블랙보드. 팀 기능은 모든 호스트에서 블랙보드로 대체 | [0003](decisions/0003-capability-levels-blackboard.md) |
| 빌드 | TypeScript 생성기가 포팅과 렌더링을 맡는다. 런타임 의존성 0 | [0004](decisions/0004-build-time-rendering-typescript.md) |
| 설치·배포 | 이 저장소의 사본 + `node tools/ns.ts install`로 소설 디렉토리의 `.novel-studio/`에 설치. 설치에는 서브모듈이 필요 없다(원본 갱신·검사에만 필요) | [0005](decisions/0005-install-model.md) |
| 웹 리서치 | 호스트 웹 검색 -> MCP -> MCP 설치 제안 -> 수동 리서치 순서로 폴백 | [0006](decisions/0006-research-fallback-mcp.md) |
| 집필 규칙 파일 | `CLAUDE.md` 대신 `WRITING_RULES.md`. `CLAUDE.md`는 읽기 전용 폴백 | [0007](decisions/0007-writing-rules-file.md) |
| 검증 | 로컬 전용: 정적 검사 + 단위 테스트 + 골든 프로젝트 스모크. CI 없음 | [0008](decisions/0008-local-only-validation.md) |
| 명령·노출 이름 | 모든 슬래시 커맨드와 호스트 스킬 이름에 `ns-` 접두사 | [0011](decisions/0011-slash-command-ns-prefix.md) |
| 설치 레이아웃 | 호스트 전용 위치(`.agents/skills/`는 Generic만), 한 소설 디렉토리에 한 호스트, 기존 `CLAUDE.md` 규칙이 있으면 `WRITING_RULES.md`를 만들지 않음 | [0013](decisions/0013-install-layout-single-host.md) |
| 역할 정의 전달 | 모든 호스트·수준에서 작업 지시 첫 단계에 `.novel-studio/agents/<role>.md`를 읽게 한다. 호스트 에이전트 등록·시스템 프롬프트 주입은 쓰지 않음 | [0014](decisions/0014-role-definition-delivery.md) |
| 호스트 기본값 | 설치 모드는 모든 호스트 `stub`, Pi 기본 능력 수준은 L0 (L2는 선택). P4 스모크 결과로 확정 | [0015](decisions/0015-host-defaults-from-p4-smoke.md) |

## 2. 런타임과 언어

| 항목 | 결정 |
|---|---|
| 실행 런타임 | Node.js **>= 22.18** (type stripping 기본 활성 버전). 개발 기준은 Node 26 |
| 언어 | TypeScript. `.ts` 파일을 Node가 직접 실행하며 트랜스파일 단계가 없다 |
| 런타임 의존성 | **0개** (MUST). `node:fs`, `node:path`, `node:util`(`parseArgs`), `node:crypto`, `node:child_process`(git 조회 전용), `node:test`만 사용 |
| 개발 의존성 | `typescript`, `@types/node`만 허용 (타입 검사 `tsc --noEmit` 용도) |
| 외부 도구 | `git` (서브모듈 관리, 원본 커밋 조회) |
| 패키지 매니저 | npm (Node 동봉) |
| 모듈 | ESM (`"type": "module"`). 상대 import는 `.ts` 확장자를 명시한다 |

TypeScript 제약 (MUST):
- `tsconfig.json`: `"noEmit": true`, `"allowImportingTsExtensions": true`, `"erasableSyntaxOnly": true`, `"verbatimModuleSyntax": true`, `"strict": true`
- 지워지지 않는 문법(`enum`, `namespace`, parameter properties)은 쓰지 않는다. type stripping이 처리할 수 없기 때문이다.
- YAML frontmatter는 자체 최소 파서로 읽는다. 지원 범위는 `key: value`, 따옴표 문자열, 단순 리스트다. 외부 YAML 라이브러리는 쓰지 않는다(MUST NOT).

## 3. 저장소 레이아웃

```
/
├── upstream/
│   └── awesome-novel-studio/   # [서브모듈, 읽기 전용] MJbae/awesome-novel-studio
├── port/                       # [수작성] 변환 정의
│   ├── rules/                  #   1계층: 기계적 치환 규칙 (TS 모듈)
│   ├── transforms/             #   2계층: 구조 변환 (Agent 호출 -> ns-invoke 등)
│   │   ├── index.ts            #     구조 변환 목록 (적용 순서)
│   │   ├── agent-call.ts       #     호출 패턴(형식 A·B) 파싱·변환, 호출 문구 표
│   │   └── call-sites.ts       #     호출 지점 표 (group, outputs, reads, needs)
│   ├── overlays/               #   3계층: 구간 대체 오버레이 (<대상 슬러그>/<OV-id>.md, 앵커와 해시 frontmatter)
│   └── upstream.lock.json      #   마지막 포팅 원본 커밋·버전, 규칙·변환 적용 횟수, 오버레이 해시
├── core/                       # [생성물, 커밋함] 호스트 중립 정본. 직접 편집 금지
│   ├── agents/                 #   18개 에이전트 (변환 결과)
│   ├── skills/                 #   10개 스킬 + references (변환 결과)
│   └── PORTED_FROM.md          #   원본 커밋·커밋 시각, 적용된 규칙/오버레이 목록, 파일 해시 (재현성을 위해 생성 시각은 기록하지 않음)
├── protocol/                   # [수작성] 호스트 중립 프로토콜. 설치 후 에이전트가 런타임에 읽음
│   ├── capability-levels.md    #   L0/L1/L2 정의와 저하 규칙
│   ├── invocation.md           #   ns-invoke 블록 의미론
│   ├── blackboard.md           #   _workspace 규약, 상태/핸드오프 파일
│   ├── capabilities.md         #   중립 도구 용어집 (파일 읽기, 검색, 웹 검색 ...). 호스트 매핑 표는 설치 시 {{HOST_CAPABILITIES}}로 채운다
│   └── research-fallback.md    #   웹 리서치 폴백 절차
├── hosts/                      # [수작성] 호스트 어댑터
│   ├── claude-code/            #   host.json + render/ (L1·L2 렌더 조각) + notes.md (AGENTS.md 블록의 호스트 안내) + mcp-install.md (MCP 검색 서버 설치 안내) + capabilities.md (능력 -> 이 호스트 도구 매핑, Phase 4 Q8)
│   ├── pi/
│   ├── oh-my-pi/
│   ├── antigravity/
│   └── generic/
├── templates/                  # 설치 템플릿 (AGENTS.md 블록, WRITING_RULES.md 등)
│   └── render/                 #   호스트 공통 렌더 조각 (역할 정의 문단, 출력 지시 문단, L0 역할 연기, 저하 알림, 리서치 사전 점검, 스텁, 명령 파일). 금지 토큰 0건
├── tools/                      # TypeScript 생성기 (ns CLI)
│   ├── ns.ts                   #   진입점
│   ├── lib/                    #   frontmatter, invoke(ns-invoke 파서), port/, render/, install/, check/(ns check), verify/(ns verify-project) ...
│   └── test/                   #   node:test 단위 테스트 + 픽스처
├── examples/mini-novel/        # 5화 골든 프로젝트: README, scenario.md(입력·답변 원칙), novel-config.example.md, expected.md(기대 산출물 명세),
│                               #   _baseline/claude-code/(P0-T06 기준선), _smoke/<host>-<level>/(스모크 판정 기록 사본)
│                               #   tutorial-pi-L0/(튜토리얼 예시: P4 Pi L0 산출물 전체 사본, 설치 파일 제외)
├── docs/                       # smoke/<host>.md(스모크 체크리스트), upstream-sync.md(원본 업데이트 절차), tutorial/(튜토리얼), hosts/(호스트 가이드: README, claude-code, pi, oh-my-pi)
├── specs/                      # 헌장 + decisions/ (ADR) + audit/
├── dist/                       # 빌드 산출물 (gitignore)
├── index.html                  # 이 프로젝트의 랜딩 페이지 (새로 작성)
├── package.json  tsconfig.json  .gitmodules
├── LICENSE  NOTICE             # Apache-2.0, 원본 출처 표기
├── CHANGELOG.md                # 릴리스 기록 (0.1.0부터)
└── README.md  README_KO.md     # 이 프로젝트의 문서 (README.md 영어, README_KO.md 한국어)
```

- `upstream/awesome-novel-studio/` 안에서는 파일을 고치거나 커밋하면 안 된다(MUST NOT). `ns check`는 서브모듈 작업 트리에 변경이 있으면 실패한다.
- `core/`는 `ns port`로만 갱신한다(MUST). 직접 고친 흔적은 `ns check`가 `PORTED_FROM.md`의 해시와 비교해 잡아낸다.

## 4. 변환(Port) 파이프라인

```
upstream/awesome-novel-studio  (서브모듈 커밋 고정)
        |
        v  ns port
  [1] 원본 로드        frontmatter 파싱, 원본 커밋·버전 확인
  [2] 규칙 (Rules)     기계적 치환
  [3] 구조 변환        Agent(...) 호출 -> ns-invoke 블록
  [4] 오버레이         앵커 구간 교체 (원본 구간 해시 검증)
  [5] 사후 검사        금지 토큰 0건, 링크 실존, frontmatter 규격
        |
        v
      core/  +  port/upstream.lock.json 갱신  +  core/PORTED_FROM.md
        |
        v  ns build / ns install --host <h>
  호스트별 렌더링 (protocol/ + hosts/<h>/ + templates/)
```

- **원본 파일 목록**(Phase 4 Q9, G5): 원본 대상 파일 목록이 직전 포팅(`core/PORTED_FROM.md` 해시 표)과 다르면 `port`는 실패한다. 유지보수자가 새 파일의 호출·호스트 표현을 확인해 변환 정의를 고친 뒤 `port --accept-files`로 받아들인다. 원본 스킬 디렉토리와 노출 명령 목록(`port/commands.ts`의 `COMMANDS`)은 1:1이어야 하며, 다르면 `--accept-files`로도 넘어가지 않는다(새 스킬은 등록해야 호스트에 노출된다).

### 4.1 1계층: 규칙 (Rules)

| 규칙 | 내용 |
|---|---|
| `ns-root` | `${CLAUDE_PLUGIN_ROOT}`를 `{{NS_ROOT}}`로 바꾼다 |
| `cross-skill-ref` | 다른 스킬의 파일을 가리키는 상대참조를 `{{NS_ROOT}}/skills/<skill>/...`로 바꾼다 (원본 결함 예: `bootstrap`의 `references/genre-dna-framework.md`) |
| `tool-names` | 도구 이름 지시어(`Glob으로`, `WebSearch/WebFetch로` 등)를 능력 용어로 바꾼다 (4.4 참조) |
| `writing-rules` | 집필 규칙 기본값 `CLAUDE.md`를 `WRITING_RULES.md`로 바꾸고 폴백 문구를 넣는다 (ADR-0007) |
| `command-prefix` | 사용자에게 보여 주는 명령 표기 `/create` 등을 `/ns-create` 등으로 바꾼다. 경로(`skills/create/`)는 건드리지 않는다 (ADR-0011) |

- 규칙은 `port/rules/*.ts` 모듈로 작성하고, 입력과 출력 예시 단위 테스트를 둔다(MUST).
- 규칙은 적용된 횟수를 보고한다. 원본 업데이트 뒤 적용 횟수가 크게 달라지면 경고한다.

### 4.2 2계층: 구조 변환 (Transforms)
- 원본의 정형 호출 패턴을 파싱해 `ns-invoke` 블록으로 바꾼다. 프롬프트 본문은 그대로 보존한다(MUST). 대상 패턴은 두 형식이다(audit F-01, Phase 2 Q1).
  - 형식 A: 코드 블록 안 `Agent("<role>"):` 다음에 `prompt: "..."` (프롬프트 원문 -> `prompt`)
  - 형식 B: `**Agent N: <role>**` 또는 `**서브에이전트: <role>**` 아래 목록. "프롬프트에 포함할 정보" 명세(B1 -> `brief`)이거나 `- 프롬프트:` 아래 원문 펜스(B2 -> `prompt`)
- 병렬 여부(한 메시지에 동시 호출, `run_in_background`)는 주변 문맥 표지로 판단해 `mode`에 담는다. 판단할 수 없으면 실패시키고 오버레이로 처리한다(MUST). 추측해서 넘어가지 않는다.
- 원본 문서에서 읽을 수 없는 `group`, `outputs`, `reads`, `needs`는 **호출 지점 표** `port/transforms/call-sites.ts`에 손으로 적는다. 원본의 호출과 표가 1:1이 아니면 `port`는 실패한다(MUST) (Phase 2 Q2).
- 호출 블록 주변의 한 줄짜리 호스트 표현("Agent 도구를 사용하여 N개 에이전트를 동시 호출" 등)은 **호출 문구 표**(원문, 대체문, 기대 횟수)로 바꾼다. 기대 횟수가 다르면 실패한다 (Phase 2 Q4).
- 재시도 루프와 판정 분기는 변환하지 않는다. 원본 산문에 그대로 둔다 (Phase 2 Q3).

### 4.3 3계층: 오버레이 (Overlays)
- 대상: 자동 변환이 불가능한 구간. design-big·small의 팀 오케스트레이션(`TeamCreate`/`SendMessage`/`TaskCreate`/`TeamDelete`), 리서치 자동 수행 지시 등
- 형식: `port/overlays/<skill-or-agent>/<id>.md`

```markdown
---
id: OV-03                              # 감사 문서(audit/claude-dependencies.md 4장)의 OV 번호
target: skills/design-big/SKILL.md
anchor: "### Phase 2: 팀 구성"        # 원본 제목 앵커 (해당 제목부터 같은 수준 이하의 다음 제목 전까지)
upstream_sha256: "<원본 구간 해시>"
task: P2-T07
reason: "TeamCreate/SendMessage를 블랙보드 핸드오프로 대체 (ADR-0003)"
---
(대체 본문)
```

- 파일 위치: `port/overlays/<대상 슬러그>/<OV-id>.md` (예: `skills-design-big/OV-03.md`, `agents-concept-builder/OV-16.md`).
- 제목은 코드 펜스 밖의 ATX 제목만 인정한다. 앵커는 대상 파일에서 정확히 한 번 나와야 한다(MUST).
- **블록 앵커**: 제목 구간 전체가 아니라 그 안의 일부만 바꿔야 할 때는 `block_start`, `block_end`(구간 안의 정확한 줄 전체 문자열, 양끝 포함)를 더한다. 각각 정확히 한 번 나와야 한다. 같은 구간의 구조 변환 대상까지 손으로 쓰지 않기 위해서다(audit F-05, OV-23, Phase 2 Q4).
- 해시는 **서브모듈 원본**에서 추출한 구간 바이트의 sha256이다. 교체는 규칙·구조 변환을 거친 내용에서 같은 앵커로 찾은 구간에 적용한다. 원본 변경 감지가 규칙 변경과 섞이지 않게 하기 위해서다.
- 오버레이 본문은 이미 중립화된 텍스트로 쓴다(`{{NS_ROOT}}`, `/ns-*`, 능력 용어). 규칙·구조 변환은 오버레이 본문에 적용하지 않고, 사후 검사는 적용한다. 본문에 `ns-invoke` 블록을 쓸 수 있다.
- `port`는 원본 구간 해시가 `upstream_sha256`과 다르면 실패한다(MUST). 실패 메시지에는 오버레이 ID, 대상, 앵커, 기대·실제 해시, lock에 기록된 원본 커밋의 구간과 현재 구간의 diff를 넣는다. 유지보수자는 원본 변경분을 검토해 오버레이를 고친 뒤 해시를 갱신한다(`ns port --accept <OV-id>`, 해시 줄만 바꾼다).
- 오버레이는 가능한 한 작게(제목 단위, 필요하면 블록 단위로) 유지한다(SHOULD).
- 적용한 오버레이 목록(ID, 대상, 앵커, 해시, 작업, 사유)은 lock과 `core/PORTED_FROM.md`에 기록한다.

### 4.4 중립 도구 용어
`protocol/capabilities.md`에 정의한다. 정본에는 능력 용어만 남긴다.

| 능력 용어 | Claude Code | Pi |
|---|---|---|
| 파일 읽기 (read) | Read | read |
| 파일 쓰기/수정 (write/edit) | Write / Edit | write / edit |
| 파일 탐색 (find) | Bash (`find`/`ls`) | bash (`find`/`ls`) |
| 내용 검색 (search) | Bash (`grep`/`rg`) | bash (`grep`/`rg`) |
| 검색 카운트 (search.count) | Bash 단일 `grep -c` | bash 단일 `grep -c` |
| 셸 실행 (shell) | Bash | bash |
| 웹 검색 (web.search) | WebSearch | 없음 -> MCP 또는 폴백 (ADR-0006) |
| 웹 조회 (web.fetch) | 없음 -> 검색 스니펫으로 진행 | 없음 -> MCP 또는 폴백 (ADR-0006) |

- 위 매핑은 2026-11-20 실측 기준이다(Claude Code 2.1.322에는 `Grep`, `Glob`, `WebFetch` 도구가 없다). 전체 호스트 매핑은 P1-T06에서 `protocol/capabilities.md`로 확정했다.
- 호스트 도구 이름이 들어가는 매핑 표는 `hosts/<host>/capabilities.md`(그 호스트 한 열)에 두고, 설치할 때 `protocol/capabilities.md`의 `{{HOST_CAPABILITIES}}` 자리에 채운다. Generic은 공통 문구(`templates/render/capabilities-generic.md`)를 쓴다. 정본 `protocol/`에는 호스트 도구 이름이 없다(G1, Phase 4 Q8).
- 원본의 "Claude Code 내장 Grep 도구만 사용하고 Bash는 금지" 지시는 "검색 카운트(search.count) 능력으로 센다. 스크립트 작성·실행은 금지하되 단일 `grep -c` 명령은 허용"으로 중립화한다. 원 의도인 정확한 카운트와 임의 스크립트 금지를 보존하기 위해서다([audit/claude-dependencies.md](audit/claude-dependencies.md) F-03).

### 4.5 호출 블록 (Invocation Block)
- `core/`에서 서브에이전트 호출은 ` ```ns-invoke ` 펜스 블록으로만 표현한다(MUST). 본문에 ```` ``` ````가 들어 있으면 바깥 펜스는 백틱 4개로 쓴다.
- 스키마 (Phase 2 확정, 상세는 `protocol/invocation.md`):

```yaml
# ns-invoke
group: polish-p1-ep{NNN}      # 호출 그룹 ID (실행 시점 변수 가능)
mode: parallel                # parallel | sequential
needs: [web.search]           # (선택) 필요한 능력 ID. 있으면 실행 전 사전 점검 (protocol/research-fallback.md)
roles:
  - role: rule-checker        # agents/<role>.md
    note: "..."               # (선택) 원본 제목의 부가 문구 (예: CREATE 모드)
    reads: ["{EPISODE_DIR}/ep{NNN}.md", "{CHAR_DETAIL}"]   # (선택)
    outputs: ["{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md"]   # 1개 이상
    prompt: |                 # 형식 A·B2: 프롬프트 원문. 형식 B1은 brief: | (조립 명세 원문). 둘 중 정확히 하나
      (원본 프롬프트 본문 그대로)
done_when: all_outputs_exist  # 블랙보드 완료 조건 (기본값)
```

- 문법은 YAML의 제한된 부분집합이다: `key: value`, 따옴표 문자열, 흐름 목록 `[a, b]`, `roles:` 아래의 맵 목록, 리터럴 블록 `|`. 전용 파서(`tools/lib/invoke.ts`)로 읽는다. 외부 YAML 라이브러리는 쓰지 않는다.
- 변수 표기: `{{NAME}}`은 설치 시점에 렌더러가 채우고(`{{NS_ROOT}}` 등), `{NAME}`(원본의 `{NNN}`, `{WORK_DIR}` 등)은 실행 시점에 오케스트레이터가 채운다. 렌더러는 `{NAME}`을 건드리지 않는다.
- 역할이 자기 `outputs` 파일을 직접 쓴다. 렌더러는 "출력을 이 경로에 저장하라"는 지시를 프롬프트 **뒤에 별도 문단으로** 붙인다(프롬프트 본문은 고치지 않는다). `needs: [web.search]` 그룹의 역할에는 리서치 모드를 확인하라는 `[리서치 모드]` 문단도 붙인다(Phase 3 Exit 실행에서 발견, `protocol/invocation.md` 6장). 원본 프롬프트의 `{<역할> 출력 요약}` 자리는 출력 파일을 읽어 채운다.
- 블록은 호출 1회만 기술한다. 재시도·판정 분기는 원본 산문에 두고, 산문이 재호출을 지시하면 같은 그룹을 다시 실행하고 상태 파일의 `attempt`를 올린다.
- 생성기는 호출 블록을 대상 호스트의 능력 수준에 맞는 자연어 실행 지시로 렌더링한다.
  - **L2**: 호스트의 서브에이전트 도구로 한 번에 병렬 호출 (Claude Code: Agent 도구, `subagent_type: general-purpose`)
  - **L1**: 서브에이전트를 순서대로 호출
  - **L0**: 단일 에이전트가 역할 파일을 읽고 역할을 수행한 뒤 `outputs`에 결과를 쓴다. 다음 역할로 넘어가기 전에 이전 역할의 작업 맥락을 버리고 블랙보드 파일만 근거로 삼는다
  - 실제 레벨이 원본 의도(병렬)보다 낮으면 스킬 시작 시 한 번 저하를 알린다 (`protocol/capability-levels.md`)
- **역할 정의 전달**([ADR-0014](decisions/0014-role-definition-delivery.md)): 모든 호스트·수준에서 역할에게 주는 작업 지시는 `[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/<role>.md를 읽고 ... 따른다` 문단으로 시작한다. 그다음 원본 프롬프트(본문 그대로), 출력 지시 문단이 온다. 서브에이전트는 호스트의 범용 종류로 띄우고, 호스트 에이전트 등록(`.claude/agents/` 등)과 시스템 프롬프트 주입은 쓰지 않는다.
- 설치본에서 블록은 표지 주석 `<!-- ns-invoke group=... -->` ~ `<!-- /ns-invoke -->` 안의 수준별 실행 지시와 역할별 "보낼 내용" 펜스로 바뀐다. 모델이 YAML을 해석하지 않는다 (Phase 3 Q1, D5).

### 4.6 블랙보드 (Blackboard)
- 에이전트 간 정보 전달은 모두 `_workspace/` 하위 파일로 한다(MUST). 원본 경로 규약(`_workspace/00_research/`, `07_*_report_ep{NNN}.md` 등)은 그대로 둔다.
- 신규 규약: 그룹 상태 파일 `_workspace/_status/<group>.md` (역할별 `pending|done|failed`)와 핸드오프 파일 `_workspace/_handoff/<from>__<to>.md`. 이 둘이 `SendMessage`를 대체한다.
- 상태 파일 형식(Phase 2 Q11): 고정 형식 마크다운. 머리 줄 `# <group>`, 그다음 `- <role>: <pending|done|failed> (attempt N)` 목록, 마지막 `updated: <단계 설명>`. 쓰는 주체는 오케스트레이터다.
- 완료 판정 `all_outputs_exist`: 모든 역할의 `outputs` 파일이 있고 비어 있지 않다. 상태와 파일이 어긋나면 파일을 따른다.
- 재시도는 원본 스킬의 에러 핸들링을 따르고, 프로토콜이 재시도 정책을 추가하지 않는다. 같은 그룹의 상태 파일이 있으면 완료된 역할은 건너뛰고 나머지만 실행한다(재개). 이 사실을 사용자에게 한 줄로 알린다.
- 핸드오프(Phase 2 Q5, Q6): 보내는 역할(또는 오케스트레이터)이 원본이 지정한 전달 항목을 핸드오프 파일에 쓰고, 받는 역할은 자기 작업 전에 읽는다. 뒤 역할이 앞 역할에게 보내는 조정 요청은 같은 파일의 `## 조정 요청` 절에 쓰고, 오케스트레이터가 통합 검증 단계에서 처리한다(역할 재호출 없음).
- 컨텍스트 파일(Phase 2 Q7): `design-small`의 리더 사전 로드(R7·R8 리서치, 큰 설계 요약)는 프롬프트에 붙여 넣지 않고 오케스트레이터가 `_workspace/00_design-small_context_{N}~{M}화.md`에 쓴다. 역할은 이 파일을 읽는다.
- Pi의 L1/L2 작업 지시 파일 `_workspace/_tasks/<group>/<role>.md`(ADR-0012)도 블랙보드의 일부다. 새 경로는 `_status/`, `_handoff/`, `_tasks/`, `_replies/`, `00_design-small_context_*`로 한정한다.
- 응답 파일(Phase 2 D27): 원본에서 역할이 대답으로만 돌려주던 판정·실행 보고서는 역할이 `_workspace/_replies/<group>/<role>.md`에 쓴다. 첫 줄은 `# <role> 응답 (<group>, attempt N)`이고 해당 역할의 `outputs`에 명시한다. 출력이 모두 호출 전부터 있던 파일인 역할은 반드시 둔다. 완료 판정은 첫 줄의 `attempt`도 확인한다.

### 4.7 금지 토큰 (`core/` 대상, `port` 사후 검사와 `ns check`)
`CLAUDE_PLUGIN_ROOT`, `TeamCreate`, `TeamDelete`, `SendMessage`, `TaskCreate`, `TaskGet`, `TaskOutput`, `subagent_type`, `agent_type`, `general-purpose`, `run_in_background`, `Agent(`, `Agent 도구`, `Read(//**)`, `.claude/`, `Claude Code`, 도구 이름 지시어, 접두사 없는 명령 표기(`/create` 등). 예외는 `hosts/*/` 렌더 템플릿뿐이다. 목록은 `port/forbidden-tokens.ts` 한 곳에서 관리한다. `에이전트 팀` 문구도 포함한다(audit F-06). Phase 2에서 원본 호출 표기 4종을 더했다(D16-2): `**Agent N:` 제목, `**서브에이전트:` 제목, `배경 실행`·`배경 에이전트`, `Agent N회 호출`·`Agent N개`. 대상은 `core/` 전체이며 생성 파일 `core/PORTED_FROM.md`도 포함한다.

- 설치본(`ns check --target`)의 금지 토큰은 **줄 출처**로 판정한다. 호스트 조각(`hosts/<h>/render/*.md`, `notes.md`, `mcp-install.md`, `capabilities.md`, `CLAUDE.block.md`)의 줄 패턴(`{{VAR}}` 자리는 임의 문자열)에 맞는 줄의 출현만 허용하고, `templates/`·`core/`·`protocol/`에서 온 줄의 출현은 실패다. `{{HOST}}` 자리에 들어간 `host.json`의 `name` 값은 허용한다(Phase 4 D4).
- P2가 끝날 때까지 아직 변환하지 않은 토큰은 유예 목록 `port/deferred-tokens.json`(파일, 토큰, 담당 작업, 개수)으로 관리한다. 사후 검사는 파일·토큰별 실제 출현 수가 목록 합계와 정확히 같을 때만 통과시킨다(많아도 적어도 실패). 담당 작업이 항목을 지우고, P2 Exit에서 파일을 삭제한다(Phase 1 requirements Q2).

## 5. 호스트 매트릭스

2026-11-20 실측 결과다. 근거와 원자료는 [specs/audit/host-capabilities.md](audit/host-capabilities.md)에 있다. Antigravity 열은 CLI(`agy`)를 에이전트가, IDE(Antigravity.app)를 사용자가 실측한 값이다([체크리스트](audit/antigravity-checklist.md)).

| 항목 | Claude Code | Pi | Oh My Pi | Antigravity | Generic |
|---|---|---|---|---|---|
| 등급 | Tier 1 | Tier 1 | Tier 2 | Tier 2 | Tier 3 |
| 실측 버전 | 2.1.322 | 1.5.2 | 19.0.1 | CLI 1.4.12 | (OpenCode 2.2.7 참고) |
| 컨텍스트 파일 | `CLAUDE.md` (`AGENTS.md`는 읽지 않음, `@AGENTS.md` import 동작) | `AGENTS.md` | `AGENTS.md` | `AGENTS.md`, `GEMINI.md` | `AGENTS.md` |
| 스킬 위치 | `.claude/skills/ns-<name>/` | `.pi/skills/ns-<name>/` 또는 `.agents/skills/` | `.omp/skills/` 또는 `.agents/skills/` (`.pi/`는 읽지 않음) | `.agent/skills/` 또는 `.agents/skills/` | `.agents/skills/ns-<name>/` |
| 슬래시 커맨드 | 스킬 이름 `/ns-create` | `.pi/prompts/ns-create.md` -> `/ns-create` | `.omp/prompts/ns-create.md` -> `/ns-create` | 스킬 이름 `/ns-create` (CLI·IDE 공통). `.agent/workflows/ns-create.md`는 IDE에서만 `/` 자동완성에 나타나고 CLI print 모드에서는 확장되지 않음 | 없음 (자연어 호출) |
| 기본 능력 수준 | L2 | L0 기본. `--level L1/L2`로 `pi -p` 서브프로세스 경로 사용 ([ADR-0012](decisions/0012-pi-subagent-path.md)) | L2 (`task`) | L2 (`invoke_subagent`, 비동기) | L0 |
| 웹 검색 / 조회 | `WebSearch` / 없음 | 없음 / 없음 | `web_search` / 미확인 | `search_web` / 미확인 | 미정 |
| 내용 검색 도구 | 없음 (Bash) | 없음 (bash) | `grep`, `glob` | 없음 (`run_command`) | 미정 |
| MCP | 지원 (`claude mcp`) | 내장 (`pi mcp`, `.pi/mcp.json`) | 지원 (프로젝트 설정 허용, 파일명 확인 필요) | 지원 (`agy mcp add`, 사용자 전역 설정만 있음. 프로젝트 범위 옵션 없음) | 미정 |
| 특이사항 | 에이전트 팀 도구(`TeamCreate` 등)가 실험 플래그를 켜도 없음 (print 모드) | 프로젝트 스킬·명령은 project trust 승인 필요 (`AGENTS.md`는 승인 없이 로드) | Pi와 설정 디렉토리가 다름 (`.omp/`) | CLI와 IDE가 별도 표면 (설정 디렉토리 `~/.gemini/antigravity-cli/`와 `~/.gemini/antigravity/`). 규칙 파일(`.agent/rules/`)은 frontmatter `trigger: always_on`이 있어야 로드 | 동작 보장 없음 |

- Phase 3 재실측(2026-11-21, Claude Code 2.1.330, Pi 1.5.2, Oh My Pi 19.0.1, Antigravity CLI 1.5.13, [audit/p3-host-load.md](audit/p3-host-load.md)): 스킬 본문의 `$ARGUMENTS`를 치환하는 호스트는 Claude Code뿐이다(Pi `/skill:`, Antigravity는 인자를 뒤에 붙이고, Oh My Pi는 스킬 이름을 도구 없이 확장하지 않는다). 그래서 `host.json`은 명령 파일용 `argsToken`과 스킬용 `skillArgsToken`을 따로 둔다. Antigravity의 범용 서브에이전트는 `invoke_subagent`의 `TypeName: "self"`, Oh My Pi는 `task`의 기본 에이전트(`agent` 생략)다.
- Phase 4 스모크 재실측(2026-11-23 ~ 24, Claude Code 2.1.330, Pi 1.5.2, Oh My Pi 19.1.1, Antigravity CLI 1.5.14, [audit/smoke-results.md](audit/smoke-results.md)): Antigravity의 웹 조회는 `read_url_content`다(위 표의 "미확인"을 대체, `hosts/antigravity/capabilities.md`). Oh My Pi 19.1.1의 `/ns-` 자동완성은 12개로 중복 표시가 없다. Pi에 provider가 여럿 인증되어 있으면 `--model`은 `<provider>/<id>` 형식이어야 한다. Claude Code 2.1.330은 한 응답의 Agent 여러 개를 `run_in_background` 지정 없이 부르면 호스트가 백그라운드로 돌리고 완료 알림으로 이어 간다(결과는 같다).
- Phase 5 확인(2026-11-26, [audit/tutorial-run.md](audit/tutorial-run.md)): Pi가 스스로 1.6.1로 업데이트했고, 1.6.1에서 사용자가 튜토리얼만 보고 L0 5화를 완주했다(`verify-project` PASS 22). 문서에 쓰는 Pi 명령(`pi auth`, `pi mcp add`, `-a`, `--thinking`, `--list-models`)은 1.5.2와 같다. 대화형 작업 중단은 `Escape`(Pi 1.6.1 `docs/usage.md`). Pi L2·MCP는 1.5.2에서만 실측했다(재실측은 P6-T09). Claude Code는 2.1.331을 확인만 하고 다시 실측하지 않았다.
- `.agents/skills/`는 Claude Code를 제외한 모든 실측 호스트가 읽는다(host-capabilities H-03). 설치는 호스트 전용 위치(`.pi/skills/`, `.omp/skills/`, `.agent/skills/`)를 쓰고, `.agents/skills/`는 Generic만 쓴다([ADR-0013](decisions/0013-install-layout-single-host.md)).
- 명령 생성 방식([ADR-0013](decisions/0013-install-layout-single-host.md)): Claude Code는 스킬 이름이 명령이고 별칭 2개만 `.claude/commands/`. Pi와 Oh My Pi는 `prompts/` 명령 파일(Oh My Pi는 스킬 이름 명령과 중복 표시되면 별칭만). Antigravity는 별칭도 스킬. Generic은 명령 없음.
- 능력 수준은 `host.json`의 기본값을 쓰고, 설치 시 `--level`로 낮출 수 있다(MAY). 호스트 능력보다 높게 설정하면 안 된다(MUST NOT).
- Pi의 L1/L2는 bash로 `pi -p` 서브프로세스를 띄우는 방식으로 렌더링한다([ADR-0012](decisions/0012-pi-subagent-path.md), 평가: [audit/pi-subagent-options.md](audit/pi-subagent-options.md)). 이 경로는 **선택 사항**이며, 기본값 L0로도 완주해야 한다(MUST). P4 스모크 결과로 기본값 L0를 유지한다([ADR-0015](decisions/0015-host-defaults-from-p4-smoke.md)). L2를 쓸 때는 `--model <provider>/<id>` 형식(인증된 provider가 여럿이면 필수)과 프로젝트 영구 신뢰가 필요하다. 자식 명령은 `--append-system-prompt`를 쓰지 않고, 작업 지시 파일이 역할 정의 문단으로 시작한다([ADR-0014](decisions/0014-role-definition-delivery.md)).
- 설치 옵션 `--model`, `--thinking`은 자식 프로세스 모델을 지정하는 호스트(Pi)에서만 받는다. 다른 호스트에 주면 사용법 오류다.

## 6. 설치 산출물 레이아웃 (소설 디렉토리)

```
<novel-dir>/
├── AGENTS.md                    # 마커 블록 <!-- novel-studio:begin/end -->으로 삽입 (기존 내용 보존)
├── CLAUDE.md                    # Claude Code만: 마커 블록 안에 @AGENTS.md
├── WRITING_RULES.md             # 없을 때만 템플릿으로 생성 (기존 CLAUDE.md에 사용자 내용이 있으면 만들지 않음, ADR-0013)
├── novel-config.md              # /ns-design-big이 생성 (원본 동일)
├── design/ episode/ revision/ _workspace/   # 원본 동일
├── .novel-studio/
│   ├── install.json             # schema, host, level, mode, 원본 커밋·버전, 포크 버전, (Pi) model·thinking, 파일 해시와 종류(managed/block/seed). 시각은 기록하지 않음
│   ├── agents/                  # 렌더링된 에이전트 정의 (원본 이름 유지)
│   ├── skills/                  # 렌더링된 스킬 본문 + references (원본 이름 유지)
│   └── protocol/                # 렌더링된 프로토콜 문서
└── <host 디렉토리>              # 호스트 하나만 (ADR-0013). 예: .pi/skills/ns-<name>/SKILL.md (스텁), .pi/prompts/ns-<name>.md
```

| 호스트 | 호스트 디렉토리 |
|---|---|
| Claude Code | `.claude/skills/ns-<name>/` 10개, `.claude/commands/ns-lint.md`·`ns-revise.md` |
| Pi | `.pi/skills/ns-<name>/` 10개, `.pi/prompts/ns-<name>.md` 12개 |
| Oh My Pi | `.omp/skills/ns-<name>/` 10개, `.omp/prompts/` (P3-T04 실측으로 확정) |
| Antigravity | `.agent/skills/ns-<name>/` 10개 + 별칭 스킬 2개 |
| Generic | `.agents/skills/ns-<name>/` 10개 |

- 역할 정의는 `.novel-studio/agents/`에만 있다. 호스트 에이전트 등록 디렉토리(`.claude/agents/` 등)는 만들지 않는다([ADR-0014](decisions/0014-role-definition-delivery.md)).
- 한 소설 디렉토리에는 한 호스트만 설치한다. 다른 호스트로 바꾸려면 `install --switch-host`를 쓴다. 소설 산출물과 `_workspace/`는 그대로다([ADR-0013](decisions/0013-install-layout-single-host.md)).
- 컨텍스트 파일(`AGENTS.md`, `CLAUDE.md`)의 마커 블록은 설치·업데이트 때 항상 덮어쓰고 블록 밖은 바이트 그대로 둔다. 마커가 손상되어 있으면 쓰지 않고 실패한다.
- `ns build` 출력은 빈 디렉토리에 새로 설치한 결과와 같다(`install.json` 포함).
- `install`·`build`·`check --target`·`verify-project`는 서브모듈과 `node_modules` 없이 동작한다. 렌더링 입력은 `core/`, `protocol/`, `templates/`, `hosts/`, `port/upstream.lock.json`, `package.json`뿐이다. 서브모듈은 `port`, `upstream status`, `check`(저장소 모드 R1), `npm run verify`에만 필요하고, 없으면 이 명령들이 `git submodule update --init`을 안내하며 실패한다(Phase 5 plan 1.4 실측).

- 호스트 스킬 디렉토리에는 **스텁(stub) SKILL.md**를 둔다. `name: ns-<name>`, 원본 description, "`.novel-studio/skills/<name>/SKILL.md`를 읽고 따르라"는 지시만 담는다(SHOULD). `--mode copy`를 주면 본문 전체를 복사한다(MAY). P4 스모크에서 5개 호스트 모두 단계 첫 동작으로 스텁이 가리키는 본문을 읽어 기본값 `stub`을 유지한다([ADR-0015](decisions/0015-host-defaults-from-p4-smoke.md)).
- `update`는 `install.json`의 해시와 비교해 사용자가 고친 파일을 덮어쓰지 않는다(MUST). 충돌이 나면 `.new` 파일로 남기고 알린다. `install`도 같은 규칙을 쓴다. 기록에 없는 경로에 이미 다른 내용의 파일이 있으면(호스트 전환 뒤 남은 수정 파일 등) 덮어쓰지 않고 `.new`를 쓴다.
- 같은 인자로 `install`을 두 번 실행하면 두 번째 실행은 파일을 하나도 바꾸지 않는다(멱등).
- `uninstall`은 `install.json`에 기록되고 해시가 같은 파일만 지운다. 고친 파일은 남기고 알린다. `WRITING_RULES.md`(seed)와 기록에 없는 경로는 건드리지 않는다.

## 7. CLI 명세 (`node tools/ns.ts <command>`)

| 명령 | 설명 |
|---|---|
| `upstream status` | 서브모듈 커밋·버전, 작업 트리 변경 여부, lock 파일과의 일치 여부 출력. 네트워크에 접근하지 않는다. 원본 최신 커밋과의 비교는 P6-T06에서 추가한다 |
| `port [--dry-run] [--accept <overlay>] [--accept-files]` | 원본을 `core/`로 변환. 실패 사유(낡은 오버레이, 남은 금지 토큰, 변환 불가 패턴, 원본 파일 목록 변화, 스킬 등록 불일치)를 파일:줄로 보고. `--accept-files`는 원본 파일 추가·삭제를 받아들인다 |
| `build --host <h> [--level Lx] [--mode stub\|copy] [--model m] [--thinking t] [--out dist/<h>]` | 렌더링 결과를 디렉토리로 출력 (검토용, 빈 디렉토리 설치 결과와 같음). 출력이 `dist/` 아래면 비우고 쓰고, `dist/` 밖이면 없거나 빈 디렉토리에만 쓴다 |
| `install --host <h> --target <dir> [--level Lx] [--mode stub\|copy] [--model m] [--thinking t] [--switch-host]` | 소설 디렉토리에 설치. 같은 호스트면 업데이트 규칙으로 다시 설치. 다른 호스트가 있으면 `--switch-host`가 있어야 한다. `--model`·`--thinking`은 Pi만. 대상이 이 저장소 안이면 거부 |
| `update --target <dir>` | `install.json` 기준 재설치. 사용자 수정 보호 |
| `uninstall --target <dir>` | 설치 파일 제거. 소설 산출물(`design/`, `episode/` 등)은 절대 건드리지 않음 (MUST) |
| `check [--target <dir>] [--strict]` | 정적 검사. 쓰지 않고 재생성하지 않는다. 인자가 없으면 저장소(R1 ~ R9: 서브모듈 무결성, `core/` 해시, lock 일치, 금지 토큰, frontmatter, 링크, `ns-invoke`, `hosts/`, 유예 목록 부재), `--target`이면 설치 결과(I1 ~ I8). 설치본의 사용자 수정은 경고이고 `--strict`면 실패 |
| `verify-project <dir> [--episodes N] [--profile upstream\|ported]` | 결과 동등성 구조 검사 (골든 기준, `examples/mini-novel/expected.md`). 기본 5화. 프로필은 `.novel-studio/install.json` 유무로 자동 판별(원본 하네스 산출물은 `upstream`: 블랙보드·`WRITING_RULES.md` 검사 N/A) |
| `hosts` | 지원 호스트와 기본 능력 수준 출력 |

종료 코드: 성공 `0`, 검사 실패 `1`, 사용법 오류 `2`. 메시지는 한국어로 출력한다.

## 8. 원본 업데이트 절차 (요약)

상세 절차는 [`docs/upstream-sync.md`](../../../docs/upstream-sync.md)에 있다(P5-T03 확정). 0단계로 서브모듈을 채우고(`git submodule update --init`) 시작 상태가 `npm run verify`를 통과하는지 확인한다.

1. `git -C upstream/awesome-novel-studio fetch` 후 대상 커밋이나 태그로 `checkout`
2. `node tools/ns.ts port` 실행. 실패하면 보고된 오버레이·규칙·구조 변환을 고치고, 성공할 때까지 반복. 원본 파일이 늘거나 줄었으면 확인 후 `port --accept-files`, 새 스킬은 `port/commands.ts`와 `templates/AGENTS.block.md`(그리고 README 명령 대응표)에 등록
3. `core/`의 diff를 검토해 의도하지 않은 변화가 없는지 확인
4. `npm run verify`를 실행하고 Tier 1 스모크를 수행
5. 서브모듈 포인터, `port/`, `core/`, `port/upstream.lock.json`(과 관련 템플릿·문서·테스트)을 한 커밋으로 묶는다 (메시지 예: `chore(upstream): port v1.2.0 (<short-sha>)`)

## 9. 검증 스택

| 계층 | 도구 | 대상 |
|---|---|---|
| 타입 | `tsc --noEmit` | `tools/`, `port/` |
| 단위 테스트 | `node --test` | frontmatter 파서, 규칙, 구조 변환, 오버레이 적용, 렌더러, 설치·업데이트 로직 |
| 포팅 검사 | `ns port --dry-run` | 원본에서 `core/`를 재생성한 결과와 커밋된 `core/`가 같은지 (재현성) |
| 정적 검사 | `ns check` | frontmatter 규격(name은 소문자·숫자·하이픈 64자 이하이고 디렉토리명과 같을 것, description 1024자 이하), `{{NS_ROOT}}` 링크 실존, 금지 토큰(`core/`, `protocol/`, `templates/`), `ns-invoke` 스키마, 서브모듈 무변경, `core/` 직접 수정(`PORTED_FROM.md` 해시). `--target`: 설치 기록, 노출 이름, 자리표시자, 표지 주석, 줄 출처 금지 토큰, 컨텍스트 블록 |
| 구조 검사 | `ns verify-project` | 골든 프로젝트 산출물, `novel-config.md` 필수 필드, 판정 기록 |
| 스모크 | 수동 체크리스트 `docs/smoke/<host>.md` | 호스트별 5화 완주. 결과는 `specs/audit/smoke-results.md`에 기록 |

npm scripts (`package.json`): `port`, `typecheck`, `test`, `check`, `verify` (= typecheck + test + `port --dry-run` + check).

- 사용자 문서(README, `docs/`, `examples/mini-novel/`, `specs/`)의 상대 링크·앵커, 문서 속 `ns` 명령·옵션과 `/ns-*` 이름, 인용한 고정 문구, 명령 대응표·호스트 표는 `npm test`의 문서 검사 테스트가 코드와 대조한다(Phase 5 D3 ~ D6).

- `check`는 P4-T01에서 추가해 `verify`에 넣었다(Phase 1 requirements D19). `port --dry-run`은 재생성 비교, `check`는 재생성 없는 정적 검사로 역할이 나뉜다.

## 10. 버전 정책
- `install.json`과 `core/PORTED_FROM.md`에 원본 버전(`upstream: 1.1.0`), 원본 커밋 해시, 포크 버전(`fork: 0.x.y`, SemVer)을 기록한다.
- 포크 버전은 `package.json`의 `version`을 단일 출처로 삼는다. 원본 버전을 올려 포팅하면 포크는 최소 minor 버전을 올린다.
