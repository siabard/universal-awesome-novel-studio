# Phase 1 Plan — 포팅 기반 (Port Foundation)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md P1](../roadmap.md#p1-포팅-기반-port-foundation)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(P1-T05): add ns-root and cross-skill-ref rules`).
> `Dn`은 requirements.md 4.2의 결정, `Qn`은 5장의 사용자 결정 사항이다. Q1 ~ Q9는 2026-11-21 모두 추천안으로 확정되었고 이 계획에 반영되어 있다.

## 실행 순서와 의존 관계

```
0 사전 작업
1 툴체인 (T01) -> 2 로더 (T02) -> 3 엔진 (T03) -> 4 사후 검사 (T04, T09)
                                                      |
            +-----------------------------------------+
            v
5 ns-root·cross-skill-ref (T05) -> 6 tool-names (T06) -> 7 writing-rules (T07) -> 8 command-prefix (T08)
                                                                                       |
                                              9 중간 리뷰 (Q9) <-----------------------+
                                                      |
                                                      v
                                     10 AGENTS 템플릿 (T10) -> 11 마무리
```

- 그룹 5 ~ 8의 규칙 작업은 서로 독립이지만, `core/` diff를 규칙별로 분리해 커밋하려고(D22) 순서대로 진행한다. 순서는 파이프라인 적용 순서(D2)와 같다.
- T09(frontmatter 규격 검사)는 로드맵상 규칙 묶음(P1-B)에 있지만 의존이 T03뿐이고 사후 검사 단계에 속하므로 그룹 4에서 T04와 함께 만든다.
- T10은 T06(능력 용어)과 T08(`/ns-*` 명령 표기)에 의존한다.

---

## 0. 사전 작업

- [x] 0.1 `master`(`e25c6fe`)에서 `feature/phase-1-port-foundation` 브랜치를 만든다
- [x] 0.2 `specs/2026-11-21-phase-1-port-foundation/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 사용자 리뷰를 받고 미결 사항 Q1 ~ Q9의 답을 requirements.md 5장에 반영한다 (2026-11-21: 모두 추천안)
- [x] 0.4 tech_stack.md 문구를 고친다. 헌장 변경이므로 머지 판정 M6 대상이다
  - 3장 `PORTED_FROM.md` 기록 항목: 생성 시각 대신 원본 커밋 시각, 파일 해시 (Q3)
  - 4.7 금지 토큰: `에이전트 팀` 문구 추가(Q7), 유예 목록 `port/deferred-tokens.json` 규약 (Q2)
  - 7장 `upstream status`: 로컨 정보만, 원격 비교는 P6-T06 (Q8)
- [x] 0.5 사용자의 착수 지시를 받는다 (2026-11-21)

## 1. 툴체인 골격 (P1-T01)

- [x] 1.1 `package.json` 작성 (D19, D20)
  - `"name": "awesome-novel-studio-universal"`(가칭), `"private": true`, `"type": "module"`, `"version": "0.0.0"`, `"engines": { "node": ">=22.18" }`
  - `dependencies` 없음. `devDependencies`: `typescript`, `@types/node`
  - scripts: `typecheck`(`tsc --noEmit`), `test`(`node --test "tools/test/**/*.test.ts"`), `port`(`node tools/ns.ts port`), `port:dry`(`node tools/ns.ts port --dry-run`), `verify`(`npm run typecheck && npm test && npm run port:dry`)
- [x] 1.2 `npm install`로 개발 의존성을 설치하고 `package-lock.json`을 커밋 대상에 넣는다
- [x] 1.3 `tsconfig.json` 작성 (tech_stack 2장 제약)
  - `"noEmit": true`, `"allowImportingTsExtensions": true`, `"erasableSyntaxOnly": true`, `"verbatimModuleSyntax": true`, `"strict": true`
  - `"module": "nodenext"`, `"target": "es2024"` 수준, `"types": ["node"]`
  - `include`: `tools/**/*.ts`, `port/**/*.ts`
- [x] 1.4 `tools/ns.ts` 작성 (D18)
  - `node:util` `parseArgs` 기반 서브커맨드 라우팅. 하위 명령 두 단어(`upstream status`)를 지원한다
  - `--help`/`-h`와 인자 없는 실행은 명령 목록을 한국어로 출력하고 종료 코드 0
  - 알 수 없는 명령, 잘못된 옵션은 종료 코드 2
  - 미구현 명령(`build`, `install`, `update`, `uninstall`, `check`, `verify-project`, `hosts`)은 "아직 구현되지 않음 (Pn 예정)"과 종료 코드 2
  - 공용 출력·종료 코드 유틸리티를 `tools/lib/cli.ts`에 둔다
- [x] 1.5 `tools/test/cli.test.ts`: `--help`, 미구현 명령, 알 수 없는 명령의 종료 코드와 출력 검사 (자식 프로세스로 실행)
- [x] 1.6 검증 V1을 수행하고 커밋한다 (`chore(P1-T01): ...`)

## 2. frontmatter 파서와 원본 로더 (P1-T02)

- [x] 2.1 `tools/lib/frontmatter.ts`
  - 파일 첫 줄이 `---`일 때만 frontmatter로 본다. 닫는 `---`까지를 파싱하고, 본문 시작 오프셋을 함께 돌려준다
  - 지원: `key: value`, 큰따옴표·작은따옴표 문자열(이스케이프 `\"`, `\\`), 단순 리스트(`- item`, `[a, b]`). 그 밖의 문법(중첩 맵, 여러 줄 스칼라 `|`/`>`)은 파일:줄과 함께 오류
  - 직렬화 함수는 만들지 않는다. 규칙은 원문 문자열을 다루고(D3), 파서는 검사용으로만 쓴다
- [x] 2.2 `tools/test/frontmatter.test.ts`: 정상 케이스, 따옴표 안의 콜론·`#`, 이스케이프, 리스트 두 형식, frontmatter 없음, 닫는 구분자 없음, 지원하지 않는 문법
- [x] 2.3 `tools/lib/upstream.ts`
  - 원본 경로 상수 `upstream/awesome-novel-studio`
  - `loadUpstream()`: `agents/*.md`, `skills/*/SKILL.md`, `skills/*/references/*.md`를 경로 사전순으로 읽는다. 결과는 `{ path, content, frontmatter? }` 목록. 대상은 이 마크다운 38개뿐이고, 원본 루트 파일(`README*`, `index.html`, `.claude-plugin/`, `.claude/`, `LICENSE` 등)은 `core/`에 넣지 않는다 (Q1). 버전 조회용 `plugin.json`만 읽는다
  - 원본 정보: 커밋(`git -C ... rev-parse HEAD`), 커밋 시각(`git log -1 --format=%cI`), 버전(`.claude-plugin/plugin.json`의 `version`)
  - 무결성 검사(D10): 서브모듈 미초기화, 작업 트리 변경(`git status --porcelain`), 기대 파일 집합과의 차이
  - `node:child_process`는 git 조회에만 쓴다(tech_stack 2장)
- [x] 2.4 `ns upstream status` (Q8: 로컬 정보만, 네트워크 접근 없음)
  - 출력: 원본 경로, 커밋(짧은 해시와 전체), 커밋 시각, 버전, 작업 트리 상태, 대상 파일 수(전체/frontmatter 있음), `port/upstream.lock.json`과의 커밋·버전 일치 여부(lock이 없으면 "아직 port 안 함")
  - 무결성 문제가 있으면 종료 코드 1
- [x] 2.5 `tools/test/upstream.test.ts`
  - 실제 서브모듈 통합 테스트(D21): 38개 로드, frontmatter 28개 파싱 성공, 키가 `name`, `description`뿐임
  - 작업 트리 변경 감지: 임시 git 저장소 픽스처에서 파일을 고쳐 오류가 나는지 확인 (실제 서브모듈은 건드리지 않는다)
- [x] 2.6 검증 V2를 수행하고 커밋한다

## 3. 포팅 엔진 골격 (P1-T03)

- [x] 3.1 `tools/lib/port/pipeline.ts`: 단계 파이프라인
  - 단계: 로드 -> 규칙 -> 구조 변환(P1에서는 빈 단계) -> 오버레이(빈 단계) -> 사후 검사(그룹 4에서 채움)
  - 단계마다 보고(적용 횟수, 경고, 오류)를 모은다. 오류가 하나라도 있으면 실패
  - 규칙 레지스트리는 `port/rules/index.ts`에서 읽는다 (D2). 이 시점에는 빈 배열
- [x] 3.2 출력 쓰기 (D4)
  - 결과를 임시 디렉토리(`os.tmpdir()` 아래)에 먼저 쓰고, 사후 검사 통과 시 `core/agents/`, `core/skills/`를 교체한다
  - `core/`에 원본에 없는 파일이 있으면 지운다(`core/PORTED_FROM.md` 제외)
- [x] 3.3 `tools/lib/port/lock.ts`: `port/upstream.lock.json` 읽기·쓰기 (D6, D7)
  - 형식 예시:
    ```json
    {
      "deferred": { "total": 0, "byTask": {} },
      "fork": { "version": "0.0.0" },
      "overlays": {},
      "rules": {},
      "upstream": { "commit": "bb72065...", "committedAt": "2026-04-14T19:14:32+09:00", "path": "upstream/awesome-novel-studio", "version": "1.1.0" }
    }
    ```
  - 키는 사전순 정렬. 규칙 적용 횟수가 이전 lock과 다르면 경고 (D8)
- [x] 3.4 `tools/lib/port/ported-from.ts`: `core/PORTED_FROM.md` 생성 (D9, Q3)
  - 머리말: 직접 편집 금지, `node tools/ns.ts port`로 재생성한다는 안내
  - 원본 URL, 커밋, 커밋 시각, 버전, 포크 버전
  - 적용 규칙 표(ID, 설명, 횟수), 오버레이 표(P1에서는 "없음"), 유예 현황 표(작업별 합계, Q2)
  - 출력 파일 sha256 표(경로 사전순)
- [x] 3.5 `ns port [--dry-run]` 연결 (D5)
  - `--dry-run`: 쓰지 않고 `core/`, `port/upstream.lock.json`과 비교. 다르면 다른 파일 목록과 각 파일의 첫 차이 줄 번호를 보고하고 종료 코드 1
  - `--accept <overlay>`는 P2-T04에서 구현한다. P1에서는 옵션을 받지 않는다
- [x] 3.6 테스트 (`tools/test/port-engine.test.ts`)
  - 합성 픽스처(`tools/test/fixtures/upstream-mini/`)를 임시 출력 디렉토리로 포팅: 규칙 0개면 바이트 단위 복사
  - 재현성: 같은 입력으로 두 번 실행한 출력 디렉토리 전체가 바이트 단위로 같다
  - dry-run: 출력 한 파일을 고치면 차이를 보고하고 실패한다
  - 정리: 원본에서 지운 파일이 출력에서도 사라진다
  - 엔진 함수는 원본 경로·출력 경로를 인자로 받게 만들어 테스트가 실제 `core/`를 건드리지 않게 한다
- [x] 3.7 실제 원본으로 `npm run port`를 실행해 최초 `core/`(원본 38개 파일의 순수 복사본), `PORTED_FROM.md`, lock을 만든다
- [x] 3.8 검증 V3을 수행하고 커밋한다. 이 커밋의 `core/`는 원본과 같아야 한다 (이후 규칙 커밋의 diff 기준점, D22)

## 4. 사후 검사: 금지 토큰과 frontmatter 규격 (P1-T04, P1-T09)

- [x] 4.1 `port/forbidden-tokens.ts` (D11, Q7)
  - 항목: `{ id, pattern, description }`. 대상 ID 예: `claude-plugin-root`, `team-create`, `team-delete`, `send-message`, `task-create`, `task-get`, `task-output`, `subagent-type`, `agent-type`, `general-purpose`, `run-in-background`, `agent-call`(`Agent(`), `agent-tool`(`Agent 도구`), `read-permission`(`Read(//**)`), `dot-claude`(`.claude/`), `claude-code`(`Claude Code`), `tool-name`(감사 정규식), `command-unprefixed`(감사 정규식), `agent-team`(`에이전트 팀`, Q7)
  - 예외는 `hosts/*/` 렌더 템플릿뿐이며 P1의 검사 대상(`core/`)에는 예외가 없다
- [x] 4.2 유예 목록 (Q2)
  - `port/deferred-tokens.json`: `[{ "file": "skills/design-big/SKILL.md", "token": "send-message", "task": "P2-T07", "count": 17 }, ...]` 형식, 파일·토큰·작업 사전순
  - 검사: 파일·토큰별 실제 출현 수가 목록의 해당 파일·토큰 항목 합계와 정확히 같아야 한다. 목록에 없는 출현, 합계 초과, 합계 미달 모두 실패. `task`는 roadmap의 작업 ID 형식(`P\d-T\d\d`)이어야 한다
  - 한 파일·토큰이 여러 작업에 나뉘면(예: `design-big`의 `tool-name`은 P1-T06과 P2-T07) 작업별 항목을 따로 둔다. 배정은 감사 문서의 담당 열을 따른다
  - 유예 현황(작업별 합계)을 lock(`deferred`)과 `PORTED_FROM.md`에 기록한다
- [x] 4.3 `tools/lib/port/postcheck.ts`: 금지 토큰 검사
  - 위반을 `파일:줄:열 [토큰 ID] 발췌` 형식으로 보고한다. 보고는 파일·줄 순으로 정렬한다
- [x] 4.4 frontmatter 규격 검사 (P1-T09)
  - 대상: `core/skills/*/SKILL.md`. 규칙: frontmatter 존재, `name`이 소문자·숫자·하이픈 64자 이하, 하이픈으로 시작·끝나지 않고 연속 하이픈 없음, `name` == 디렉토리명, `description` 존재, 1024자 이하
  - 에이전트 정의(`core/agents/*.md`)는 ADR-0002에 따라 `name`, `description` 존재와 `name` == 파일명(확장자 제외)만 검사한다
  - 위반은 `port` 실패로 보고한다
- [x] 4.5 `{{NS_ROOT}}` 링크 실존 검사 (D13). 이 시점에는 대상이 0건이지만 엔진 쪽 기능으로 여기서 만든다
- [x] 4.6 테스트 (`tools/test/postcheck.test.ts`): 토큰별 양성·음성 사례, 유예 목록의 초과·미달·누락·작업 ID 형식 오류, 빈 유예 목록이면 원본 그대로의 픽스처에서 실패, frontmatter 위반 사례(대문자, 디렉토리명 불일치, 1025자, frontmatter 없음), 링크 실존·부재
- [x] 4.7 감사 대조 (P1-T04 DoD "남은 토큰 수가 P0-T04 목록과 맞는다")
  - 규칙 0개 상태에서 사후 검사가 보고하는 토큰 ID별·파일별 출현 수를 `claude-dependencies.md` 2.1 집계와 대조한다
  - 결과를 `specs/audit/forbidden-token-reconciliation.md`에 표로 남긴다. 패턴 범위가 달라 생기는 차이(예: 감사의 `agent-call` 유형은 `**Agent N: role**` 표기까지 세지만 금지 토큰 `Agent(`는 세지 않음)는 항목마다 이유를 적는다
  - F-06 결정(Q7)과, 감사 유형 중 금지 토큰으로 잡히지 않는 표기(`**Agent N: role**`, `**서브에이전트: role**`, `배경 실행`, `유휴`)를 어떻게 추적하는지 기록한다. 이 표기들은 P2-T05/T06 구조 변환이 처리하며, 토큰이 아니라 오버레이·변환 목록으로 추적한다
- [x] 4.8 유예 목록 초기화
  - 먼저 유예 목록이 빈 상태로 `port --dry-run`을 실행해 실패하는지 확인한다(roadmap P1-T04 DoD "지금 시점에서는 실패하는 것이 정상"). 보고된 출현 수를 4.7 대조표에 쓴다
  - 그다음 현재 출현 전부를 감사 문서의 담당 작업별로 유예 목록에 등록한다(P1-T05 ~ P1-T08, P2-T06 ~ P2-T09). 이제 `port`가 성공하고 `core/`는 여전히 원본 복사본이다
  - 감사 문서에서 담당을 바로 알 수 없는 출현(감사 정규식과 금지 토큰 패턴의 범위 차이로 생긴 것)은 4.7 대조표에 적고 담당을 정한다. 판단이 어려우면 사용자에게 묻는다
  - 이후 각 규칙 그룹(5 ~ 8)은 자기 담당 항목을 지우고, 규칙 때문에 개수가 바뀐 P2 항목(예: 오버레이 구간 안의 `${CLAUDE_PLUGIN_ROOT}`는 `ns-root`가 지움)을 실제 값으로 고친다. 바뀐 항목은 커밋 메시지 본문에 적는다
- [x] 4.9 검증 V4를 수행하고 커밋한다 (`feat(P1-T04): ...`, `feat(P1-T09): ...`를 각각 커밋)

## 5. 규칙 `ns-root`, `cross-skill-ref` (P1-T05)

- [x] 5.1 `port/rules/ns-root.ts`: `${CLAUDE_PLUGIN_ROOT}`를 `{{NS_ROOT}}`로 바꾼다. 적용 횟수는 출현 수(감사 기준 51)
- [x] 5.2 `port/rules/cross-skill-ref.ts` (D12, Q5)
  - 대상: 스킬 파일 안의 `references/<file>.md` 상대참조(앞이 `/`나 영숫자가 아닌 경우만)
  - 같은 스킬에 실존하면 `{{NS_ROOT}}/skills/<자기 스킬>/references/<file>`로 바꾼다 (Q5, 대상 2곳)
  - 실존하지 않으면 다른 스킬에서 유일한 같은 파일명을 찾아 `{{NS_ROOT}}/skills/<그 스킬>/references/<file>`로 바꾼다. 없거나 여럿이면 실패
  - 규칙은 원본 파일 목록 전체를 알아야 하므로, 규칙 입력에 파일 목록 컨텍스트를 넘긴다 (D2 인터페이스 확장)
- [x] 5.3 단위 테스트 (`tools/test/rules/ns-root.test.ts`, `cross-skill-ref.test.ts`): 백틱·작은따옴표·괄호 안 경로, 이미 `{{NS_ROOT}}`인 경로 무변경, 실존 참조, 깨진 참조, 모호한 참조 실패, 다른 디렉토리(`agents/`)의 `references/` 문자열 무시
- [x] 5.4 `port/rules/index.ts`에 등록하고 `npm run port` 실행. 유예 목록에서 `claude-plugin-root` 항목을 모두 지운다
- [x] 5.5 `core/` diff 검토: 바뀐 줄이 경로 변수 51줄과 상대참조 5줄(Q5)뿐인지 확인 (실제 6줄: 감사가 놓친 `polish/SKILL.md:93` 포함, validation V5.5)
- [x] 5.6 검증 V5를 수행하고 커밋한다

## 6. 규칙 `tool-names`와 능력 용어집 (P1-T06)

- [x] 6.1 `protocol/capabilities.md` 작성 (D23, Q4)
  - 능력 ID: read, write, edit, find, search, search.count, shell, web.search, web.fetch
  - 정본 표기 규칙(Q4): 도구를 지정하는 의미가 있는 곳(도구 강제·금지 지시, 카운트 절차)은 "파일 읽기(read)"처럼 능력 용어에 괄호 ID를 붙이고, 단순 동사("Read한다")는 "읽는다"처럼 자연어로 쓴다
  - 각 능력: 정의, 정본 표기, Claude Code / Pi / Oh My Pi / Antigravity 매핑(host-capabilities.md 1장 실측값), 능력이 없을 때의 동작
  - search.count 절: "검색 카운트 능력으로 센다. 스크립트 작성·실행은 금지하되 단일 `grep -c '<패턴>' <파일>` 명령은 허용" (F-03, H-04). Oh My Pi처럼 전용 `grep` 도구가 있으면 그 도구의 카운트 모드를 써도 된다
  - shell 절: `wc -m`, `rm -f` 같은 단일 명령 실행, 스크립트 생성 금지 원칙과의 관계, "sleep 폴링 금지" 같은 원본 금지 사항이 셸 능력에 적용됨 (F-04)
  - web.search / web.fetch 절: 상세 절차는 `protocol/research-fallback.md`(P2-T09)로 넘긴다고 적는다
- [x] 6.2 구문 표 작성 (D14)
  - `claude-dependencies.md`에서 담당이 P1-T06인 56행의 원문을 모아 구문 단위로 묶는다 (예: "Glob으로 탐색하지 않는다" 3행, "Read한다", "Read 도구로 직접 읽는다" 2행, Grep 카운트 절차 블록)
  - 구문마다 대체 문구를 Q4 표기 규칙(6.1)로 정한다. F-03 대상 구간(`episode-creator` 셀프체크 146 ~ 168행, `quality-verifier` 60·160 ~ 183·244 ~ 267행, `create` 234행)은 검색 카운트 중립화 문구로 바꾸고, Grep 호출 형식(`pattern=..., output_mode="count"`)은 "`grep -c '<패턴>' <파일>` 단일 명령 또는 호스트의 검색 카운트 도구"로 바꾼다. 카운트 대상 패턴과 상한 숫자는 그대로 둔다
  - `Claude Code` 언급 3행(D-017, D-037, D-044)은 같은 문구 안에서 함께 처리한다
  - 담당이 P2인 행(오버레이 구간 안의 도구 이름, P2-T09 리서치 지시)은 표에 넣지 않는다. 같은 구문이 우연히 P2 구간에도 있으면 함께 바뀌어도 되며, 유예 목록 개수를 실제 값으로 고친다
- [x] 6.3 `port/rules/tool-names.ts`: 구문 표를 순서대로 적용하고 구문별 적용 횟수가 기대값과 다르면 실패한다(원본 변경 감지)
- [x] 6.4 단위 테스트: 구문마다 입력·출력 예시, 기대 횟수 불일치 실패, 영어 일반 단어(`README`, `Readme`, `Reader` 등) 무변경
- [x] 6.5 등록, `npm run port`, 유예 목록에서 P1-T06 담당분 제거. 남은 `tool-name`, `claude-code` 토큰이 모두 P2 담당 구간에만 있는지 확인
- [x] 6.6 `core/` diff 전수 검토: 문장이 문법적으로 자연스럽고, 카운트 대상·상한·금지 의도가 보존되었는지 확인
- [x] 6.7 검증 V6을 수행하고 커밋한다

## 7. 규칙 `writing-rules`와 템플릿 (P1-T07)

- [x] 7.1 `port/rules/writing-rules.ts` (D15)
  - 일반 출현: `CLAUDE.md` -> `WRITING_RULES.md`
  - 기본값 정의 줄 5곳(D-159, D-250, D-273, D-284, D-285)은 폴백 문구를 붙인 대체문으로 바꾼다. 줄 식별은 줄 번호가 아니라 원문 구문 일치로 한다
  - `12-axes.md`의 "CLAUDE.md의 보이스표가 정본"(D-246), "CLAUDE.md 호칭표"(D-247)는 일반 출현 치환으로 "WRITING_RULES.md의 보이스표가 정본"이 되어 의미(집필 규칙 파일이 정본)가 유지되는지 확인한다
- [x] 7.2 `templates/WRITING_RULES.md` 작성 (Q6)
  - 머리말: 파일 용도, `novel-config.md`의 `writing_rules`가 이 파일을 가리킨다는 사실, 이전 프로젝트의 `CLAUDE.md` 이전 안내
  - 항목 제목과 한 줄 작성 안내만 둔다. 내용 예시는 쓰지 않는다
  - 항목: 문체·시점·에피소드 구성, 에피소드 집필 프로세스, 금지 표현 목록, 침묵 상한, 영어 규칙, 캐릭터 보이스표, 호칭표, 비언어 태그표, 수치 추적 항목, 캐릭터 능력 매트릭스, 시대 고증 규칙. 원본 예시 작품 전용 항목(수확량 기준표, 면적 추적표, 재무 기준)은 "(장르에 해당할 때만)"으로 표시한다
- [x] 7.3 단위 테스트: 일반 출현, 기본값 정의 줄 5종, 파일명 일부(`MYCLAUDE.md`, `CLAUDE.md.bak`) 경계
- [x] 7.4 등록, `npm run port`, `core/`에서 `CLAUDE.md`가 폴백 문구 안에만 남았는지 grep으로 확인
- [x] 7.5 검증 V7을 수행하고 커밋한다

## 8. 규칙 `command-prefix` (P1-T08)

- [x] 8.1 `port/rules/command-prefix.ts` (D16)
  - 대상 이름: `design-big`, `design-small`, `plot-hook`, `propose`, `design`, `bootstrap`, `character`, `create`, `polish`, `lint`, `rewrite`, `revise` (긴 이름 우선)
  - `/name` -> `/ns-name`. 경계 조건은 감사 정규식과 같다
- [x] 8.2 경계 사례 단위 테스트
  - 바꿈: 줄 첫머리 `/polish`, 작은따옴표·백틱 안 `'/create EP051'`, 표 셀 `| '/create' |`, 코드 블록 안 `/rewrite EP042`, 화살표 앞 `'/rewrite' -> '/polish'`, frontmatter description 안 명령, `/polish {프로젝트명}`
  - 바꾸지 않음: `skills/create/`, `{{NS_ROOT}}/skills/polish/references/`, `./create`, `윤문/rewrite`(감사 오탐), `/creates`, `/create-x`, `/ns-create`(이미 접두사), URL 경로 `https://.../polish`
- [x] 8.3 등록, `npm run port`. 적용 횟수를 감사 값(33줄, 49회)과 대조하고 차이가 있으면 이유를 확인한다
- [x] 8.4 검증 V8을 수행하고 커밋한다

## 9. 중간 리뷰 (Q9)

- [x] 9.1 사용자에게 보고: 규칙별 적용 횟수, 그룹 3 커밋(순수 복사본) 대비 `core/` diff 요약(파일별 바뀐 줄 수), 대표 치환 예시, 남은 유예 목록(작업별 개수)
- [x] 9.2 리뷰 결과를 반영한다. 문구를 고치면 해당 규칙과 테스트를 고치고 재생성한다

## 10. `AGENTS.md` 진입점 템플릿 (P1-T10)

- [x] 10.1 `templates/AGENTS.block.md` 작성 (D17)
  - 마커 `<!-- novel-studio:begin -->` ... `<!-- novel-studio:end -->`
  - 내용: 하네스 한 줄 소개, 현재 호스트(`{{HOST}}`)와 능력 수준(`{{LEVEL}}`, `{{LEVEL_NOTE}}`), `/ns-*` 명령 10개와 별칭 2개 표(명령, 하는 일, 인자 예), 권장 파이프라인 순서(`/ns-propose` -> `/ns-design-big` -> `/ns-design-small` -> `/ns-create` -> `/ns-polish`, 설정 변경 시 `/ns-rewrite`), 작업 시작 전 `.novel-studio/protocol/`을 읽으라는 지시, 도구 용어는 `protocol/capabilities.md`를 따른다는 지시, 집필 규칙 파일과 `CLAUDE.md` 폴백 규칙(D15), 호스트별 안내 자리(`{{HOST_NOTES}}`)
  - 명령 표기는 `command-prefix` 결과와 같은 `/ns-*`, 능력 용어는 `capabilities.md`와 같은 ID를 쓴다
- [x] 10.2 템플릿 정적 테스트 (`tools/test/templates.test.ts`): 마커가 정확히 한 쌍, 자리표시자 집합이 정의된 4개뿐, 명령 12개가 모두 있음, 금지 토큰 검사 통과(접두사 없는 명령 0건)
- [x] 10.3 검증 V10을 수행하고 커밋한다

## 11. 마무리

- [x] 11.1 `npm run verify`가 통과하는지 확인한다
- [x] 11.2 roadmap.md에서 P1-T01 ~ P1-T10을 `- [x]`로 바꾼다. Q2 결정에 따라 P2 관련 작업(P2-T05 ~ P2-T09, P2 Exit Criteria)에 "유예 목록 항목 제거·파일 삭제"를 DoD로 추가한다
- [x] 11.3 tech_stack.md에 0.4의 변경(Q2, Q3, Q7, Q8)이 그대로 있는지 확인하고, 9장 npm scripts에 `check`는 P4-T01에서 추가된다는 사실(D19)을 적는다
- [x] 11.4 임시 `README.md`에 개발 명령(`npm install`, `npm run verify`, `node tools/ns.ts --help`)을 한 단락 추가한다
- [x] 11.5 이 디렉토리의 `plan.md` 체크박스를 실제 상태와 맞춘다
- [x] 11.6 validation.md의 머지 판정 체크리스트를 수행하고 결과를 기록한다
- [x] 11.7 사용자 승인 후 `master`에 병합한다 (2026-11-21, fast-forward)
