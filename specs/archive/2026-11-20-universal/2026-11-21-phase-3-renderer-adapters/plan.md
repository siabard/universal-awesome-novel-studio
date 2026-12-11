# Phase 3 Plan — 렌더러와 호스트 어댑터 (Renderer & Adapters)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P3](../roadmap.md#p3-렌더러와-호스트-어댑터-renderer--adapters)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(P3-T01): add renderer core and ns build`).
> `Dn`은 requirements.md 4.2의 결정, `Qn`은 5장의 사용자 결정 사항이다. 2026-11-21 확정: Q1 ~ Q3, Q5 ~ Q8은 추천안, Q4는 B'(호스트 등록 없이 작업 지시 첫 단계에서 역할 파일을 읽는다), Q4-1은 (a). 이 계획에 반영되어 있다.

## 실행 순서와 의존 관계

```
0 사전 작업 (리뷰, 헌장·ADR-0013 반영)
        |
        v
1 렌더러 코어 (T01) -> 2 중간 리뷰 1 (렌더링 문구)
                              |
              +---------------+---------------+
              v                               v
        3 Pi 어댑터 (T02)            4 Claude Code 어댑터 (T03)
              |                               |
              +---------------+---------------+
                              v
                    5 중간 리뷰 2 (Tier 1 산출물)
                              |
        +---------------------+---------------------+
        v                     v                     v
6 Oh My Pi (T04)      7 Antigravity (T05)     8 Generic (T06)
        |                     |                     |
        +---------------------+---------------------+
                              v
        9 install (T07) -> 10 update/uninstall (T08) -> 11 슬래시 커맨드 (T09)
                                                              |
                                                              v
                                                  12 Tier 1 실설치 (Exit)
                                                              |
                                                              v
                                                         13 마무리
```

- 렌더링 문구(수준별 실행 지시)를 먼저 확정한다. 모든 어댑터가 같은 공통 조각(`templates/render/`)을 쓰므로, 문구가 나중에 바뀌면 스냅샷 전체를 다시 검토해야 한다 (중간 리뷰 1).
- T02와 T03은 서로 독립이다. 순서는 roadmap대로 T02 -> T03이다.
- 어댑터 작업(T02 ~ T06)은 `ns build` 출력(`dist/<host>`)으로 검증한다. `build` 출력이 빈 디렉토리에 설치한 결과와 같으므로(D1) 설치기 없이 호스트에서 열어 볼 수 있다. 설치 수명주기(T07, T08)는 어댑터가 모두 생긴 뒤에 한다.
- 슬래시 커맨드 파일은 각 어댑터 작업에서 만든다. T09는 노출 이름 검사, 별칭, 인자 전달 확인을 모아서 마무리한다.
- 호스트 실측은 모두 저장소 밖 `~/novels/ns-sandbox/p3/` 아래에서 한다. 저장소 안에 소설 디렉토리나 `.pi/`, `.claude/skills/` 같은 산출물을 만들지 않는다.

---

## 0. 사전 작업

- [x] 0.1 `master`(`e70b43c`)에서 `feature/phase-3-renderer-adapters` 브랜치를 만든다
- [x] 0.2 `specs/2026-11-21-phase-3-renderer-adapters/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 사용자 리뷰를 받고 Q1 ~ Q8, Q4-1의 답을 requirements.md 5장에 반영한다. Q4(B')가 바꾼 D3, D5, D6, D12, D23, D25와 이 계획, validation을 함께 고쳤다 (2026-11-21)
- [x] 0.4 헌장과 ADR을 고친다. 헌장 변경이므로 머지 판정 M6 대상이다 (2026-11-21 반영, 리뷰 대상)
  - ADR-0013 작성: "설치 레이아웃: 호스트 전용 위치, 한 디렉토리 한 호스트, 집필 규칙 파일 생성 조건". P3-T07의 산출물이지만 어댑터가 이 결정을 전제로 하므로 먼저 쓴다 (Q2, Q3, Q8). 사용자 결정이므로 상태는 `채택`. 구현 중 바뀌는 점은 이 Phase 안에서 고치고 그룹 9에서 대조한다
  - ADR-0014 작성: "역할 정의 전달: 호스트 등록 없이 작업 지시 첫 단계에서 읽기" (Q4 B', Q4-1 a). ADR-0012의 자식 명령 형식 중 `--append-system-prompt` 부분을 대체한다. ADR-0012의 상태 줄만 "채택 (역할 정의 전달 부분은 0014로 대체)"로 바꾼다(본문은 고치지 않는다)
  - `decisions/README.md` 목록 갱신, tech_stack 1장 결정 요약표에 두 ADR 추가
  - tech_stack 3장 레이아웃: `hosts/<host>/`의 `host.json`, `render/`, `notes.md`. `templates/render/`. `tools/lib/render/`, `tools/lib/install/`
  - tech_stack 5장: H-03 결정 반영(`.agents/skills/`는 Generic만), 호스트별 명령 방식(Q5)
  - tech_stack 4.5: 역할 정의 전달 규칙(D12). tech_stack 5장 Pi 경로 설명에 ADR-0014 링크
  - tech_stack 6장: 설치 레이아웃 그림에 호스트별 디렉토리(`.claude/commands/`, `.pi/prompts/` 등. 호스트 에이전트 등록 디렉토리는 없음), `install.json` 필드(D16), 컨텍스트 파일 블록 규칙(D15), `WRITING_RULES.md` 생성 조건(Q8)
  - tech_stack 7장 CLI: `install`의 `--switch-host`(Q2), `--model`/`--thinking`(D24), `build`의 출력 규칙(D21)
  - roadmap P3-T09 DoD: "`ns check --target`" -> "노출 이름 검사(`build`·`install` 사후 검사, P4-T01에서 `ns check --target`으로 묶음)" (Q6)
  - mission은 바꾸지 않는다
- [x] 0.5 사용자의 착수 지시를 받는다 (2026-11-21)

## 1. 렌더러 코어 (P3-T01)

- [x] 1.1 `tools/lib/render/hosts.ts`: `host.json` 로더와 검사 (D3, D11)
  - 필수 키, 값 범위(`L0`/`L1`/`L2`), `defaultLevel <= maxLevel`, 디렉토리 이름 규칙. 오류는 파일 경로와 키를 적는다
  - `hosts/<h>/host.json` 5개를 이 단계에서 값만 채워 만든다. 렌더 조각은 각 어댑터 작업에서 더한다
- [x] 1.2 `tools/lib/render/placeholders.ts`: 설치 시점 변수 치환 (D2)
  - 허용 집합 밖의 `{{X}}`는 오류(파일:줄). 치환 후 `\{\{[A-Z_]+\}\}` 0건 검사
  - 조각 파일 맨 앞 HTML 주석 제거 규칙
- [x] 1.3 프로토콜 문서와 템플릿을 고친다
  - `protocol/invocation.md` 7.1 5번과 7.2: "호스트가 역할 정의를 등록해 두지 않았다면" 조건을 없애고, 모든 수준에서 작업 지시가 역할 정의 문단으로 시작한다고 적는다. 7.2의 "`prompt`: 변수를 채운 값 + 출력 지시 문단"을 "역할 정의 문단 + 변수를 채운 값 + 출력 지시 문단"으로 (D12, ADR-0014)
  - `templates/AGENTS.block.md`의 "서브에이전트에게 역할을 맡길 때는 ... 역할 정의로 준다"를 같은 규칙(작업 지시 첫 단계에서 읽게 한다)으로 고친다
  - `protocol/invocation.md` 5장 표의 설명 문구에서 이중 중괄호 문자열을 없앤다 (D2). 뜻은 바꾸지 않는다("설치 시점 변수(이중 중괄호)는 설치할 때 이미 채워져 있다" 식). `tools/test/protocol.test.ts`에 "프로토콜 문서의 이중 중괄호는 허용 집합의 실제 자리표시자뿐" 검사를 더한다
- [x] 1.4 `templates/render/` 공통 조각 (D4 ~ D10)
  - `role-definition.md`(`[역할 정의]`, D12): 모든 호스트·수준의 작업 지시 첫 문단
  - `output.md`(`[출력]`), `reads.md`(`[읽을 파일]`), `replies.md`(`[응답 파일]`): invocation.md 6장 문구 그대로
  - `group-L0.md`, `role-L0.md`: capability-levels.md 4장 절차
  - `brief.md`: invocation.md 7.2
  - `skill-header.md`: 저하 알림(capability-levels.md 3.3의 L1·L0 문구), 규약 참조 한 줄 (D9)
  - `research-precheck.md` (D10)
  - `skill-stub.md`, `command.md` (D13, D14)
  - `mcp-install-generic.md`: `hosts/<h>/mcp-install.md`가 없는 호스트(Generic)의 `{{MCP_INSTALL_GUIDE}}` 공통 문구
  - 구현 메모 (2026-11-21): 그룹 실행 지시는 `group-head.md`(1 ~ 2단계) + `run-<L>.md`(3 ~ 4단계, L0는 공통, L1/L2는 `hosts/<h>/render/`) + `group-tail.md`(5단계)로 나누었다. `group-L0.md`/`role-L0.md`/`brief.md`는 `run-L0.md`, `mode-note-L0-parallel.md`, 공통 역할 항목 `role.md`(호스트가 `role-<L>.md`로 바꿀 수 있음), `task-prompt.md`, `task-brief.md`가 되었다. 그 밖에 `header-notice.md`, `notice-L0.md`, `notice-L1.md`, `header-protocol.md`, `prefix-note.md`, `args.md`, `alias-stub.md`, `command-alias.md`, `level-note-L<n>.md`, `mode-note-L1-parallel.md`. 호스트 조각에서 쓸 수 있는 선택 조각: `run-<L>-<mode>.md`, `exec-<L>.md`(자식 프로세스 명령 줄), `notice-no-model.md`(D9 (2))
- [x] 1.5 `tools/lib/render/invoke.ts`: 블록 하나를 수준별 텍스트로 (D5 ~ D8)
  - 입력: 파싱된 블록(`tools/lib/invoke.ts`), 호스트 조각 묶음, 수준, 설치 값
  - 상태 파일 기준 디렉토리 도출(D8), 펜스 길이 선택, 표지 주석, 역할 순서 = 선언 순서
  - L0는 공통 조각, L1/L2는 `hosts/<h>/render/` 조각. 조각이 없는 수준을 요청하면 오류
- [x] 1.6 `tools/lib/render/skill.ts`, `tools/lib/render/tree.ts`
  - 스킬: 블록 교체, 스킬 헤더 삽입(D9, 첫 H1 찾기는 `tools/lib/port/sections.ts`의 펜스 인식 규칙 재사용), 사전 점검 삽입(D10), 변수 치환
  - 에이전트 18개, 스킬 references, 프로토콜 5개(`{{LEVEL}}`, `{{MCP_INSTALL_GUIDE}}`) 렌더링 -> `.novel-studio/` 트리
  - `AGENTS.md` 블록(`{{HOST}}`, `{{LEVEL}}`, `{{LEVEL_NOTE}}`, `{{HOST_NOTES}}`), `WRITING_RULES.md` seed
  - 어댑터 인터페이스: 어댑터는 공통 트리에 호스트 디렉토리 파일(스텁, 명령, 추가 컨텍스트 파일)을 더한다. 역할 정의를 호스트에 등록하는 자리는 두지 않는다(D12). 이 단계에서는 인터페이스와 빈 구현만 둔다
  - 구현 메모 (2026-11-21): 스텁·별칭 스킬·명령 파일·컨텍스트 파일 블록은 `host.json` 값(D3)만으로 렌더러가 만든다(호스트 분기 코드 없음). `tools/lib/render/adapters.ts`의 `extraFiles`는 `host.json`으로 표현할 수 없는 파일이 생길 때만 쓰며 지금은 비어 있다. 실제 호스트 빌드에는 `hosts/<h>/notes.md`(D15)와 L1/L2 조각, Claude Code는 `hosts/claude-code/CLAUDE.block.md`가 필요하므로 각 어댑터 작업(그룹 3, 4, 6 ~ 8)에서 더한다. 그 전에는 `ns build --host <h>`가 "호스트 안내 파일이 없다"로 실패한다(종료 코드 1)
- [x] 1.7 `ns build --host <h> [--level Lx] [--mode stub|copy] [--out <dir>]` (D1, D21, D24)
  - 출력 디렉토리 규칙, 사용법 오류(모르는 호스트, 최대 수준 초과, 호스트에 맞지 않는 옵션)는 종료 코드 2
  - `install.json`도 쓴다(D1, D16). 원본 커밋·버전은 `port/upstream.lock.json`, 포크 버전은 `package.json`
  - 사후 검사: 자리표시자 0건, 노출 이름 검사(D25는 함수 틀만, 어댑터가 생기면 채움)
  - 구현 메모 (2026-11-21): 노출 이름 검사는 `host.json`의 `commands` 값으로 기대 목록을 정하므로 이 단계에서 완성했다(`tools/lib/render/exposure.ts`, 위반 픽스처 3종 포함). 사후 검사는 렌더링되지 않은 `ns-invoke` 펜스(스킬), 호스트 에이전트 등록 경로, `--append-system-prompt`도 본다. 그룹 11.1은 5개 호스트 × 지원 수준 통과 확인만 남는다
- [x] 1.8 `ns hosts` (D26). `tools/ns.ts`의 `plannedPhase` 표시를 구현된 명령에서 지운다
- [x] 1.9 테스트
  - `tools/test/render/placeholders.test.ts`, `hosts.test.ts`: 오류 사례 포함
  - `tools/test/render/invoke.test.ts`: 픽스처 블록(형식 A `parallel` 4역할, B1 `brief` `parallel` 2역할 백틱 4개 펜스, B2 + `needs`, `reads` 있는 블록, `_replies/` 있는 블록)을 테스트용 호스트로 L0/L1/L2 렌더링한 **스냅샷** (D22, roadmap DoD)
  - `tools/test/render/core-invariants.test.ts`: 실제 `core/`를 테스트용 호스트의 L0/L1/L2로 렌더링해 불변식(D22) 검사. 프롬프트 보존(D6)은 18블록 × 3수준
  - `tools/test/cli.test.ts`: `build`, `hosts`의 사용법 오류와 종료 코드
  - 결정성: 같은 입력으로 `build`를 두 번 하면 출력 트리가 바이트 단위로 같다
- [x] 1.10 `package.json` scripts에 `build`(`node tools/ns.ts build`)를 더한다. `verify`는 바꾸지 않는다(빌드 검사는 `npm test`가 한다)
- [x] 1.11 검증 V1을 수행하고 커밋한다 (`feat(P3-T01): ...`)

## 2. 중간 리뷰 1: 렌더링 문구

- [x] 2.1 사용자에게 보고: 같은 블록(`polish-p1`, `create-p1`의 `brief`, `propose-research`의 `needs`)의 L0/L1/L2 렌더링 결과, 스킬 헤더 문구, 스텁·명령 파일 본문, `AGENTS.md` 블록 렌더링 결과, `install.json` 예시
- [x] 2.2 리뷰 결과를 반영한다. 문구가 바뀌면 스냅샷을 갱신하고 V1을 다시 수행한다
  - 2026-11-21 리뷰: 용어 "스킬 머리 안내"를 "스킬 헤더"로 바꾼다(문서·주석·테스트 이름). 그 밖의 렌더링 문구는 승인. 설치본 문구("실행 전 안내")는 바뀌지 않아 스냅샷 갱신 없음

## 3. Pi 어댑터 (P3-T02)

- [x] 3.1 `hosts/pi/host.json`: 기본 L0, 최대 L2, `childModelOptions: true`, 스킬 `.pi/skills/`, 명령 `.pi/prompts/`, `$ARGUMENTS`
- [x] 3.2 `hosts/pi/render/`: L1·L2 조각 (D23)
  - 작업 지시 파일 쓰기 지시(`_tasks/<group>/<role>.md`, 펜스 내용 전체), 명령 템플릿(`--append-system-prompt` 없음, 작업 지시 파일이 역할 정의 문단으로 시작, ADR-0014. `--model`/`--thinking`은 `install.json` 값이 있을 때만), 병렬 실행 안내, `.exit`·`.log` 파일 위치, 완료 판정 지시
  - 셸 명령은 렌더러가 완성해서 넣는다. 오케스트레이터가 채울 것은 실행 시점 변수(`{NNN}` 등)뿐이다
  - 구현 메모 (2026-11-21): `run-L2.md`(parallel, `&` + `wait`), `run-L2-sequential.md`·`run-L1.md`(역할마다 하나씩), `exec-L2.md`·`exec-L2-sequential.md`·`exec-L1.md`(명령 한 줄, 경로는 큰따옴표), `role-L1.md`·`role-L2.md`(작업 지시 파일 경로 표시), `notice-no-model.md`, `level-note-L1.md`·`level-note-L2.md`
- [x] 3.3 어댑터: `.pi/skills/ns-<name>/SKILL.md` 스텁 10개, `.pi/prompts/ns-<name>.md` 12개(별칭 포함, Q5)
- [x] 3.4 `hosts/pi/notes.md`: project trust 안내(H-07: 승인 전에는 `/ns-*`와 스킬이 동작하지 않음, `AGENTS.md`는 로드됨), L1/L2 사용법(`install --level L2 --model ...`)
- [x] 3.5 `templates/AGENTS.block.md`에 역할 작업 지시를 받은 자식 프로세스용 한 줄을 더한다(requirements 6장 위험). `tools/test/templates.test.ts` 기대값 갱신
- [x] 3.6 테스트: `dist/pi` 트리 구조, 스텁 frontmatter(`name` = 디렉토리 이름, description = 원본), 명령 12개, L0/L2 스냅샷(대표 블록 3개), 명령 템플릿에 `--model`이 있는 경우와 없는 경우, 노출 이름 검사
- [x] 3.7 Pi 실측 (DoD "경고 없이 로드")
  - `node tools/ns.ts build --host pi --out dist/pi`를 `~/novels/ns-sandbox/p3/pi-load/`로 복사하고 git 저장소로 초기화한다
  - trust 승인 후(`-a`) print 모드로 인식 목록(P0-T02 3.2의 질의 1)을 확인: 스킬 `ns-*` 10개, 명령 12개. stderr에 경고가 없는지 본다
  - `-nt`로 `/ns-propose`가 명령 본문으로 확장되는지(도구 없이) 확인한다
  - L2 빌드(`--level L2`)도 같은 방식으로 로드만 확인한다. 실행은 그룹 12에서 한다
  - 결과를 `specs/audit/p3-host-load.md`에 기록한다(호스트별 절)
  - 구현 메모 (2026-11-21): 판정은 `--mode json`의 확장된 user 메시지와 system `sections`로 했다(모델 답에 기대지 않음). 명령 12개 확장·인자 전달, 스킬 10개, 경고 없음. 발견 2건으로 `host.json`에 `skillArgsToken`을 더하고(Pi 스킬은 `$ARGUMENTS`를 치환하지 않고 인자를 뒤에 붙인다), 스텁·명령 문구를 "프로젝트 루트(작업 디렉토리)의 `.novel-studio/...`"로 고쳤다(Pi가 스킬 참조를 스킬 디렉토리 기준이라고 알린다). 공통 조각 변경이므로 V1을 다시 수행했다(스냅샷 변경 없음)
- [x] 3.8 검증 V3을 수행하고 커밋한다 (`feat(P3-T02): ...`)

## 4. Claude Code 어댑터 (P3-T03)

- [x] 4.1 `hosts/claude-code/host.json`: 기본·최대 L2, 스킬 `.claude/skills/`, 별칭 명령 `.claude/commands/`, 컨텍스트 파일 `CLAUDE.md` 블록 + `AGENTS.md` 블록
- [x] 4.2 `hosts/claude-code/render/`: L2 조각(한 응답에서 N개 Agent 도구 호출, `subagent_type: general-purpose`, prompt는 역할 정의 문단으로 시작하는 펜스 내용 전체, D12, D28), L1 조각(하나씩 호출)
- [x] 4.3 어댑터: `.claude/skills/ns-<name>/SKILL.md` 10개, `.claude/commands/ns-lint.md`·`ns-revise.md`, `CLAUDE.md` 블록(`@AGENTS.md`)
- [x] 4.4 원본 호출 방식과의 의미 대조 (DoD): `specs/audit/render-equivalence-claude-code.md`
  - 원본 호출 지점 13곳 + 설계 스킬 팀 구간(OV-03, OV-12)마다: 원본의 호출 방식(역할 지정 방식, 동시성, 배경 실행, 결과 회수)과 렌더링된 L2 지시를 나란히 적고, 같은 점·다른 점·다른 이유(ADR-0003 블랙보드, ADR-0014 역할 정의 전달, D28 등)를 적는다. 특히 원본 `polish`·`rewrite`의 등록 서브에이전트 호출(역할 정의 = 시스템 프롬프트)과 렌더링된 범용 서브에이전트 + 역할 파일 읽기의 차이는 "P4-T05에서 관찰"로 표시한다
  - 판정 게이트·재시도 산문이 렌더링 뒤에도 그대로인지 확인한다(블록 밖 텍스트는 변수 치환 외에 바뀌지 않음)
  - 구현 메모 (2026-11-21): 실제 호스트(Pi, Claude Code)도 `core-invariants.test.ts`의 불변식(프롬프트 보존, 블록 밖 보존 등) 대상에 넣었다. 남은 어댑터도 생길 때마다 더한다. 확장 판정은 세션 기록의 `isMeta` 메시지로 했다(`p3-host-load.md` 2장)
- [x] 4.5 테스트: 트리 구조(`.claude/agents/` 없음), `CLAUDE.md` 블록, L2/L1 스냅샷, 노출 이름 검사
- [x] 4.6 Claude Code 실측: `dist/claude-code`를 `~/novels/ns-sandbox/p3/claude-load/`로 복사하고 print 모드로 인식 목록(스킬 `ns-*` 10개, 명령 별칭 2개, `CLAUDE.md` -> `AGENTS.md` import 표식)을 확인한다. `--tools ""`로 `/ns-propose`가 스킬 본문으로 확장되는지 본다. `specs/audit/p3-host-load.md`에 기록
- [x] 4.7 검증 V4를 수행하고 커밋한다 (`feat(P3-T03): ...`)

## 5. 중간 리뷰 2: Tier 1 산출물

- [x] 5.1 사용자에게 보고: `dist/pi`(L0, L2), `dist/claude-code`(L2) 트리 요약, 대표 렌더링 결과, 의미 대조표, 호스트 로드 실측 결과, 발견한 호스트 동작 차이
- [x] 5.2 리뷰 결과를 반영한다. 공통 조각이 바뀌면 V1, V3, V4를 다시 수행한다
  - 2026-11-21 리뷰: 지적 없이 승인. 실측으로 고친 2건(`skillArgsToken`, 스텁의 프로젝트 루트 경로 문구)도 승인 범위에 포함

## 6. Oh My Pi 어댑터 (P3-T04)

- [x] 6.1 조사: `omp --help`와 print 모드 실측으로 `task` 도구의 인자(범용 서브에이전트로 프롬프트를 전달하는 방법, 병렬 호출 방법, `wait`), 스킬 이름 명령과 `.omp/prompts/` 명령이 같은 이름일 때의 표시를 확인한다. 결과를 `specs/audit/p3-host-load.md`에 기록
- [x] 6.2 `hosts/oh-my-pi/host.json`, `render/` L1·L2 조각(`task`, 범용 서브에이전트, D12), `notes.md`
- [x] 6.3 어댑터: `.omp/skills/ns-<name>/` 10개, `.omp/prompts/` 명령(Q5. 6.1에서 중복 표시가 확인되면 별칭 2개만)
- [x] 6.4 테스트와 실측(`dist/oh-my-pi`를 샌드박스로 복사해 인식 목록 확인). L2 렌더링을 확정하지 못하면 기본 수준을 낮추고 사유를 기록한다(requirements 6장)
  - 구현 메모 (2026-11-21): 명령 파일 12개 유지(스킬 이름 명령은 도구 없이 확장되지 않음), `skillArgsToken: null`. L2 기능 실측은 omp 기본 공급자 429(월 지출 한도)로 못 했다. 도구 정의와 P0-T02 병렬 실측을 근거로 기본 L2 유지, 실행 확인은 P4-T07 (`p3-host-load.md` 3장)
- [x] 6.5 검증 V6을 수행하고 커밋한다 (`feat(P3-T04): ...`)

## 7. Antigravity 어댑터 (P3-T05)

- [x] 7.1 조사: `agy` CLI(1.5.13)로 `invoke_subagent`/`manage_subagents`의 인자(범용 서브에이전트에 프롬프트를 전달하는 방법)와 비동기 완료 대기 방법을 확인한다. 실측 버전이 1.4.12에서 바뀌었으므로 스킬 위치(`.agent/skills/`)와 스킬 이름 명령 동작을 다시 확인한다
- [x] 7.2 `hosts/antigravity/host.json`, `render/` L1·L2 조각, `notes.md`(IDE와 CLI 설정 디렉토리가 다름, MCP는 사용자 전역)
- [x] 7.3 어댑터: `.agent/skills/ns-<name>/` 10개 + 별칭 스킬 스텁 2개(Q5), `AGENTS.md` 블록. `GEMINI.md`는 만들지 않는다(`AGENTS.md`를 읽으므로)
- [x] 7.4 테스트와 CLI 실측. IDE 확인이 필요한 항목은 사용자 체크리스트로 남기고 P4-T07로 넘길 수 있다
  - 구현 메모 (2026-11-21): `TypeName: "self"`(범용), 병렬 기능 실측 통과. 스킬 12개 네이티브 확장(`init.expanded_commands`), 스킬 인자는 전달되나 `$ARGUMENTS` 미치환이라 `skillArgsToken: null`. IDE 항목은 P4-T07 체크리스트 (`p3-host-load.md` 4장)
- [x] 7.5 검증 V7을 수행하고 커밋한다 (`feat(P3-T05): ...`)

## 8. Generic 어댑터 (P3-T06)

- [x] 8.1 `hosts/generic/host.json`: L0 전용, 스킬 `.agents/skills/`, 명령 없음, `notes.md`(명령 대신 "ns-<name> 스킬을 실행해 줘" 같은 자연어 호출법)
- [x] 8.2 어댑터: `.agents/skills/ns-<name>/` 10개, `AGENTS.md` 블록. `mcp-install.md`가 없으므로 `{{MCP_INSTALL_GUIDE}}`는 공통 문구(`templates/render/mcp-install-generic.md`, 그룹 1.4: "호스트 문서의 MCP 서버 등록 방법을 따른다")로 채운다
- [x] 8.3 테스트(트리, L0 스냅샷, `--level L1` 사용법 오류). OpenCode(2.2.7)로 인식 목록만 참고 실측하고 기록한다(Tier 3, 보장 없음)
- [x] 8.4 검증 V8을 수행하고 커밋한다 (`feat(P3-T06): ...`)

## 9. `install` (P3-T07)

- [x] 9.1 ADR-0013이 0.4에서 쓴 내용과 구현이 맞는지 확인하고, 구현 중 바뀐 점이 있으면 고친다
- [x] 9.2 `tools/lib/install/`: 렌더링 트리를 대상에 쓰는 설치기
  - 대상 검사(D17): 저장소 안이면 사용법 오류, 없으면 만든다
  - 기존 설치 확인: 같은 호스트면 업데이트 규칙(그룹 10과 공유하는 함수), 다른 호스트면 Q2 처리(`--switch-host`)
  - 컨텍스트 파일 블록 병합(D15): 블록 밖 바이트 보존, 마커 손상 시 실패
  - `WRITING_RULES.md` 생성 조건(Q8)
  - `install.json` 기록(D16), 마지막에 쓴다
  - 사후 검사: 노출 이름 검사(D25)
- [x] 9.3 `ns install --host <h> --target <dir> [--level Lx] [--mode stub|copy] [--model m] [--thinking t] [--switch-host]`
- [x] 9.4 테스트 (`tools/test/install.test.ts`, 임시 디렉토리)
  - 빈 디렉토리 설치 결과 == `build` 출력 (D1)
  - 멱등: 두 번째 설치에서 바뀐 파일 0개(내용 기준) (D18)
  - 기존 `AGENTS.md`(사용자 내용 있음)의 블록 밖 바이트 보존, 블록 갱신, 마커 손상 실패
  - 기존 `CLAUDE.md`에 사용자 내용이 있을 때 `WRITING_RULES.md` 미생성과 안내, 없을 때 생성, 이미 있으면 건드리지 않음 (Q8)
  - 다른 호스트 설치 위 `install`: 옵션 없으면 종료 코드 2, `--switch-host`면 이전 호스트 파일 제거 후 설치, 소설 산출물 무변경 (Q2)
  - 수준 변경 재설치(`--level L0` -> `L2`): 렌더링된 스킬만 바뀜
  - 저장소 안 대상 거부
  - 구현 메모 (2026-11-21): 설치·업데이트·제거 공용 로직은 `tools/lib/install/apply.ts`(`applyRender`, `removeInstall`)와 `record.ts`. 기록에 없는 경로에 다른 내용의 파일이 있으면 덮어쓰지 않고 `.new`(tech_stack 6장에 추가). 마커 검사를 쓰기 전에 모두 끝낸다. `update`·`uninstall` 명령도 같은 파일(`tools/lib/commands/install.ts`)이라 이 커밋에 들어가고, 그룹 10 커밋은 수명주기 테스트와 기록이다
- [x] 9.5 검증 V9를 수행하고 커밋한다 (`feat(P3-T07): ...`)

## 10. `update` / `uninstall` (P3-T08)

- [x] 10.1 `ns update --target <dir>`: `install.json`의 호스트·수준·모드·모델로 다시 렌더링하고 D19 규칙으로 쓴다. 결과 요약(갱신 N, 보호 `.new` N, 재생성 N, 제거 N)
- [x] 10.2 `ns uninstall --target <dir>`: D20 규칙. 결과 요약과 남긴 파일 목록
- [x] 10.3 테스트 (`tools/test/lifecycle.test.ts`)
  - 사용자 수정 파일 -> `update`가 `.new`를 만들고 원래 파일은 바이트 그대로
  - 사용자 수정이 새 내용과 같음 -> `.new` 없음
  - 사용자가 지운 파일 -> 재생성과 알림
  - 새 렌더링에서 빠진 파일(픽스처로 스킬 하나 제거) -> 수정 안 했으면 삭제, 했으면 보존
  - `uninstall`: 소설 산출물 픽스처(`design/`, `episode/`, `revision/`, `_workspace/` 상태·핸드오프·응답 파일 포함, `novel-config.md`, `WRITING_RULES.md`)의 해시가 전후로 같음. 고친 관리 파일은 남음. 블록만 지워지고 블록 밖 바이트 보존. 블록뿐이던 파일은 삭제. 빈 디렉토리 정리. `install.json` 삭제
  - `install.json`이 없는 디렉토리에서 `update`·`uninstall`은 종료 코드 2
- [x] 10.4 검증 V10을 수행하고 커밋한다 (`feat(P3-T08): ...`)

## 11. `ns-` 슬래시 커맨드 (P3-T09)

- [x] 11.1 노출 이름 검사(D25)를 완성한다: 호스트별 기대 노출 목록(명령 10 + 별칭 2, 방식은 Q5 표)과 실제 트리 대조. 5개 호스트 × 지원 수준 전부에서 통과. 위반 픽스처(접두사 없는 스킬, `name`과 디렉토리 불일치, 별칭 누락)로 실패 확인
- [x] 11.2 인자 전달 실측 (Tier 1): `~/novels/ns-sandbox/p3/args-<host>/`에 설치하고 `/ns-create EP001-EP005`가 스킬에 인자를 전달하는지 확인한다. 방법은 P0-T02 3.2처럼 도구를 끈 상태에서 스텁 확장 결과에 인자가 들어 있는지 본다(Claude Code `--tools ""`, Pi `-nt`). Tier 2는 가능한 범위에서 같은 방법으로 확인하고 기록한다
- [x] 11.3 `AGENTS.md` 블록의 명령 표와 호스트별 생성 결과가 맞는지 테스트(`templates.test.ts` 확장)
  - 구현 메모 (2026-11-21): 11.2는 각 어댑터의 로드 실측(그룹 3, 4, 6, 7)에서 12개 명령 모두 `EP001-EP005`로 확인했다. 픽스처는 `ns build` 출력(빈 디렉토리 `install`과 같음, D1)이라 `args-<host>/` 설치를 따로 만들지 않았다(`p3-host-load.md` 6장)
- [x] 11.4 검증 V11을 수행하고 커밋한다 (`feat(P3-T09): ...`)

## 12. Tier 1 실설치 (P3 Exit, Q7)

- [x] 12.1 실행 기록 양식 `specs/audit/p3-exit-run.md`를 만든다: 호스트, 수준, 버전, 모델, 명령, 관찰 항목(스텁 -> 본문 읽기, 서브에이전트·자식 프로세스가 첫 단계로 역할 파일을 읽는지(D12), 저하 알림 문구와 횟수, 리서치 사전 점검과 `_status.md`, 그룹 상태 파일, L0 역할 시작·종료 선언, Pi L2 작업 지시·로그·`.exit` 파일, 산출물 파일), 이상 사항
- [x] 12.2 Claude Code L2: `~/novels/ns-sandbox/p3/exit-claude/`에 `install`하고 `/ns-propose`를 기준선 입력으로 실행한다. 세션 이어 가기로 질문(작품 가제 확인, 안 선택)에 답하며 `{작품가제}_제안서.md` 저장까지 진행한다
- [x] 12.3 Pi L0: `~/novels/ns-sandbox/p3/exit-pi-l0/`에 설치하고 같은 입력으로 실행한다. 리서치 질문에는 "생략"으로 답한다
- [x] 12.4 Pi L2: `~/novels/ns-sandbox/p3/exit-pi-l2/`에 `--level L2`(Q7에서 정한 모델·thinking)로 설치하고 같은 흐름을 실행한다. `proposal-generator`가 자식 프로세스로 실행되는지 확인한다
- [x] 12.5 (양식 작성. 결과 없이 최종 승인되어 P4-T04 ~ T06으로 넘김) 사용자 체크리스트(대화형 전용 항목): Claude Code와 Pi에서 `/ns-` 자동완성 목록, Pi trust 승인 화면. 양식은 `specs/audit/p3-exit-run.md` 안에 둔다
- [x] 12.6 발견한 결함을 분류한다 (2026-11-21: 수정 2건(`02214e8`) 후 세 실행을 다시 해 확인, P4-T09로 3건, 결함 아님 1건. `specs/audit/p3-exit-run.md` 3장): 렌더링 문구 결함은 이 Phase에서 고치고 해당 검증을 다시 한다. 호스트 동작 차이나 원본 방법론과 관련된 것은 기록하고 P4-T09로 넘긴다

## 13. 마무리

- [x] 13.1 `npm run verify`가 통과하는지 확인한다
- [x] 13.2 roadmap.md에서 P3-T01 ~ P3-T09를 `- [x]`로 바꾼다. P4 작업의 DoD에 이번 결정에서 넘어온 사항을 적는다: P4-T01 `ns check --target`(노출 이름 검사 함수 재사용, 설치본 금지 토큰 허용 기준, 표지 주석), P4-T05/T06 스텁·복사 기본값 결정, 그룹 12에서 넘긴 결함
- [x] 13.3 (P6-T07로 추가) Q2(A)이면 roadmap P6에 "한 소설 디렉토리 다중 호스트 동시 설치" 항목을 더한다
- [x] 13.4 tech_stack.md에 0.4의 변경이 그대로 있는지, 구현 중 바뀐 점이 반영되었는지 확인한다. ADR-0013, ADR-0014의 내용이 구현과 맞는지 확인한다
- [x] 13.5 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 13.6 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 13.7 사용자 승인 후 `master`에 병합한다 (2026-11-21)
