# 원본 업데이트 반영 절차 (초안)

> 상태: **초안** (P4-T08 리허설로 검증, 확정판은 P5-T03). 요약: [tech_stack.md 8장](../specs/tech_stack.md#8-원본-업데이트-절차-요약)
> 리허설 기록: [specs/audit/upstream-rehearsal.md](../specs/audit/upstream-rehearsal.md)
> 원칙: 원본(서브모듈) 안의 파일은 고치지 않는다. 모든 변경은 `port/`의 변환 정의(규칙, 구조 변환, 오버레이, 명령 목록)로 표현하고, `core/`는 `ns port`로만 바꾼다(mission 원칙 2, ADR-0010).

## 0. 준비

- 작업 브랜치를 만든다: `git switch -c chore/upstream-<버전>`
- 작업 트리가 깨끗한지 확인한다: `git status --short`, `node tools/ns.ts upstream status`
- 지금 상태가 통과하는지 확인한다: `npm run verify`

## 1. 서브모듈 갱신

> 리허설이나 시험 반영은 저장소의 복제본에서 한다. 복제본의 서브모듈은 로컬 원본을 가리키게 하면 네트워크를 쓰지 않는다:
> `git clone <저장소> <복제본>`, `git -C <복제본> submodule set-url upstream/awesome-novel-studio <저장소>/upstream/awesome-novel-studio`, `git -C <복제본> -c protocol.file.allow=always submodule update --init`, `npm ci --offline`

```sh
git -C upstream/awesome-novel-studio fetch origin          # 네트워크 사용 (원격 추적 참조만 갱신)
git -C upstream/awesome-novel-studio log --oneline HEAD..origin/main
git -C upstream/awesome-novel-studio checkout <커밋 또는 태그>
node tools/ns.ts upstream status                           # 커밋·버전, lock과 다름 표시
```

원본의 바뀐 파일을 먼저 훑어 둔다: `git -C upstream/awesome-novel-studio diff --stat <이전 커밋>..HEAD -- agents skills`. 이전 커밋은 `port/upstream.lock.json`의 `upstream.commit`이다.

## 2. `ns port` 실행과 실패 처리

```sh
node tools/ns.ts port
```

실패하면 보고된 원인을 아래 표대로 처리하고 다시 실행한다. 한 번에 모든 원인이 보고된다. 다만 앞 단계(구조 변환, 오버레이)가 실패한 파일의 사후 검사 위반은 "앞 단계 실패로 ... N건을 보고하지 않았다" 경고로 개수만 나오므로, 그 파일은 앞 단계를 고친 뒤 다시 본다.

| 보고 형태 | 원인 | 처리 |
|---|---|---|
| `<원본 경로>: 원본에 새 파일이 있다` / `원본에서 파일이 사라졌다` | 원본 대상 파일 목록 변화 (4장 머리, Phase 4 Q9) | 새 파일을 읽고 아래 다른 원인(호출, 금지 토큰, 링크)이 있는지 본다. 새 스킬이면 다음 줄. 확인이 끝나면 `node tools/ns.ts port --accept-files` (`--dry-run`과 함께 못 쓴다) |
| `스킬 <이름>가 노출 명령으로 등록되어 있지 않다` / `등록된 스킬 <이름>가 원본에 없다` | 새 스킬·지운 스킬 (ADR-0011) | `port/commands.ts`의 `COMMANDS`와 `templates/AGENTS.block.md` 명령 표에 `/ns-<이름>` 행을 더하거나 지운다. 호스트 스텁·명령 파일은 `host.json` 방식대로 자동 생성된다. 별칭이 필요하면 `ALIASES`도 |
| `<파일>.md [OV-xx] 원본 구간이 바뀌었다` + 기대·실제 sha256 + 구간 diff | 낡은 오버레이 (tech_stack 4.3) | diff를 읽고 원본 변경을 오버레이 본문(`port/overlays/<대상>/OV-xx.md`)에 같은 뜻으로 옮긴다(중립화된 표현으로). 그다음 `node tools/ns.ts port --accept OV-xx`로 해시 줄만 갱신한다. 앵커 제목이 바뀌었으면 frontmatter의 `anchor`도 고친다 |
| `<파일>:<줄> [agent-call] 호출 지점 표에 없는 호출: <역할> #n` | 새 서브에이전트 호출 (tech_stack 4.2) | `port/transforms/call-sites.ts`에 (파일, 역할, 순번) 항목을 더한다: `group`(스킬 안에서 유일), `outputs`(원본 문서의 저장 경로, 대답으로만 돌려주면 `_replies/<group>/<role>.md`), 필요하면 `reads`, `needs`. 원본 근거 줄을 주석으로 적는다. 패턴을 파싱할 수 없거나 병렬 여부를 판단할 수 없으면 오버레이로 처리한다 |
| `<파일>:<줄>:<열> [<토큰>] ...` (사후 검사 forbidden-tokens) | 남은 금지 토큰 (tech_stack 4.7) | 기계적으로 바꿀 수 있으면 규칙의 구문 표(예: `port/rules/tool-names.ts`의 `phrases`, `port/transforms/agent-call.ts`의 호출 문구 표)에 원문·대체문·기대 횟수를 더한다. 문맥이 필요하면 오버레이 |
| `<파일>:<줄>:<열> [ns-root-links] 가리키는 파일이 없다` | 원본이 없는 파일을 참조 (원본 결함일 수 있다) | 원본에 그 파일이 정말 없으면 원본 결함이다. 참조 줄만 블록 오버레이(`block_start`, `block_end`)로 대체하고 사유에 "원본 결함"을 적는다. 원본 기여 후보(P6-T05)로 기록한다. 원본 다른 스킬의 파일이면 `cross-skill-ref` 규칙이 처리하는지 확인한다 |
| `[frontmatter] ...` | 스킬 이름·설명 규격 위반 (ADR-0002) | description이 1024자를 넘는 등 원본 문제면 오버레이 |
| `[ns-invoke] ...` | 구조 변환 결과의 스키마 오류 | 호출 지점 표 항목(역할 이름, outputs)을 고친다 |
| `경고: 규칙 <id> 적용 횟수가 크게 달라졌다` | 원본 문구 변화 | 실패는 아니다. `core/` diff에서 의도한 변화인지 본다 |

블록 오버레이의 `block_start`·`block_end` 줄은 원본과 규칙·구조 변환을 거친 내용 양쪽에서 찾는다. 그래서 규칙이 바꾸는 줄(예: 원본 경로 변수가 든 줄)은 블록 경계로 쓸 수 없다. 그 줄의 앞뒤에 있는, 규칙이 바꾸지 않는 줄(제목 줄 등)을 경계로 잡고 본문에 그 줄들을 함께 쓴다(리허설 기록 2장 6번).

오버레이를 새로 쓸 때는 [tech_stack.md 4.3](../specs/tech_stack.md#43-3계층-오버레이-overlays)의 형식을 따르고, 해시는 `port --accept`로 채운다(새 오버레이 파일의 `upstream_sha256`에는 0을 64개 적어 두고 `node tools/ns.ts port --accept OV-xx`를 실행한다).

## 3. 결과 검토

- `git diff -- core/`를 읽고 의도하지 않은 변화가 없는지 본다. 특히 원본 프롬프트 본문이 원본 변경 외에 바뀌지 않았는지.
- `core/PORTED_FROM.md`의 오버레이 표와 규칙 적용 횟수 변화를 본다.
- 원본 감시값 테스트가 실패하면, 원본 변화가 의도한 것인지 확인한 뒤 기대값을 고친다. 아래는 원본이 바뀌면 의도적으로 실패하도록 둔 기대값이다(리허설 기록 3장). 노출 명령 수(스킬 + 별칭)는 `port/commands.ts`에서 계산하므로 고치지 않아도 된다.

  | 테스트 | 기대값 | 바뀌는 때 |
  |---|---|---|
  | `tools/test/upstream.test.ts` "실제 원본" | 원본 대상 파일 수, 에이전트·스킬·references 수, frontmatter 수 | 원본 파일 추가·삭제 |
  | `tools/test/transforms/agent-call.test.ts` V6.5·V6.2 | 호출 지점 수, 그룹 수, 형식별(A·B1·B2) 분포, 병렬 그룹, 변환 적용 횟수 | 원본 서브에이전트 호출 변화 |
  | `tools/test/render/core-invariants.test.ts` | 스킬별 그룹 수(`GROUP_COUNT`), 블록·역할 총수, 상태 파일 경로 표(`STATUS`) | 호출 블록 변화 |
  | `tools/test/rules/command-prefix.test.ts` | `COMMANDS` 개수 | 스킬 추가·삭제 |
  | `tools/lib/verify/rules.ts`의 `GOLDEN_GROUPS`, `examples/mini-novel/expected.md` 3·6장 | 골든 경로 스킬(`propose`, `design-*`, `create`, `polish`)의 그룹과 기대 경로 | 골든 경로 스킬의 호출·출력 변화. 조건부 그룹(예: 50화마다)은 지금 표현할 수 없다. 생기면 `verify-project`를 고친다 |
  | `tools/test/upstream-next.test.ts` | 리허설 픽스처(원본 `bb72065` 기준) | lock 커밋이 바뀌면 자동으로 건너뛴다. 새 원본으로 `tools/test/fixtures/upstream-next/`를 다시 만든다 |

## 4. 검증

```sh
npm run verify          # typecheck + test + port --dry-run + check (커밋 전에 반드시, ADR-0008)
```

- 렌더링에 영향이 있으면 5개 호스트를 빌드해 설치본도 본다: `node tools/ns.ts build --host <h>` 후 `node tools/ns.ts check --target dist/<h>`.
- Tier 1 스모크(`docs/smoke/claude-code.md`, `docs/smoke/pi.md`)를 한다. 변화가 작은 스킬에만 있으면 그 스킬 단계만 다시 해도 된다.

## 5. 커밋

서브모듈 포인터, `port/`(규칙·변환·오버레이·명령 목록·lock), `core/`, 관련 템플릿과 테스트를 **한 커밋**으로 묶는다.

```sh
git add upstream/awesome-novel-studio port core templates tools
git commit -m "chore(upstream): port v<버전> (<짧은 커밋>)"
```

- 원본 버전을 올려 포팅하면 포크 버전(`package.json`)의 minor를 올린다(tech_stack 10장). 버전을 바꾸면 `ns port`를 한 번 더 실행해 lock과 `PORTED_FROM.md`에 반영한다.
