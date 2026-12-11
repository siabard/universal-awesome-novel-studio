# Audit — 원본 업데이트 리허설

> 작업: P4-T08 (plan 6.5, 6.6) · 2026-11-23 · 절차 문서: [docs/upstream-sync.md](../../../../docs/upstream-sync.md) (초안)
> 픽스처: [tools/test/fixtures/upstream-next/](../../../../tools/test/fixtures/upstream-next/README.md) · 자동 테스트: `tools/test/upstream-next.test.ts`
> 관련: [Phase 4 requirements](../2026-11-23-phase-4-validation/requirements.md) D31 ~ D34, Q9, Q10

## 1. 방법

- 위치: 저장소 복제본 `/tmp/ns-p4-rehearsal/` (저장소 커밋 `38df140`에서 복제). 서브모듈 URL은 로컬 원본으로 바꿔 초기화했다. 네트워크를 쓰지 않았다(`npm ci --offline`).
- 원본 변경: 복제본의 서브모듈에서 `bb72065` 위에 픽스처 네 시나리오(`overlay-drift`, `new-agent-call`, `new-plugin-root`, `new-skill`)의 파일을 덮어쓰고 커밋했다(`cb3f446`, `combined`).
- 처리: `docs/upstream-sync.md` 초안 2장 표만 보고 실패 원인을 하나씩 처리했다. 리허설용 변환 정의(`port/`) 변경은 복제본에만 두었다(D34).
- 시간: 서브모듈 변경 커밋부터 `npm run verify` 통과까지 약 4분 20초(262초). 중간에 리허설이 드러낸 저장소 쪽 결함을 고치고(3장) 테스트 파일을 복제본에 다시 맞춘 시간이 포함되어 있다.

## 2. 단계 기록

| # | 명령 | 출력 요지 | 처리 (고친 파일) |
|---|---|---|---|
| 0 | `npm run verify` (변경 전) | 종료 코드 0 | - |
| 1 | `node tools/ns.ts upstream status` | 커밋 불일치(lock `bb72065`), 대상 파일 39개, 새 파일 경고 | - |
| 2 | `node tools/ns.ts port` | 오류 6건이 한 번에 나옴: 새 파일, 파일 목록 변화 안내, 스킬 `inspect` 미등록, 호출 지점 표에 없는 호출(`polish/SKILL.md:426`), 낡은 오버레이 OV-03(해시·diff), 없는 링크(`agents/rule-checker.md:8:13`). 앞 단계가 실패한 두 파일(design-big, polish)의 사후 검사 위반은 개수만 경고(19건, 8건) | 표 2행: `port/commands.ts` `COMMANDS`에 `inspect`, `templates/AGENTS.block.md` 명령 표에 `/ns-inspect` 행 |
| 3 | `node tools/ns.ts port` | 등록 오류가 없어짐 | 표 4행: `port/transforms/call-sites.ts`에 `story-analyst` #2 (`polish-consistency-ep{NNN}`, 출력은 프롬프트의 저장 경로) |
| 4 | `node tools/ns.ts port` | polish 파일이 변환되어 경고가 사라짐 | 표 3행: `port/overlays/skills-design-big/OV-03.md`에 새 줄을 중립 표현으로 추가("리서치 결과 파일이 하나도 없으면 설계 역할을 호출하기 전에 사용자에게 알린다.") |
| 5 | `node tools/ns.ts port --accept OV-03` | 해시 갱신 (기존·새 sha256 표시) | - |
| 6 | `node tools/ns.ts port` | 남은 오류: 파일 목록 변화, 없는 링크 | 표 6행: 원본 결함으로 보고 블록 오버레이 `port/overlays/agents-rule-checker/OV-24.md`를 새로 씀(해시 0 x 64). 첫 시도는 `block_start`·`block_end`를 참조 줄 자체로 잡았다가 "변환된 내용에서 구간을 찾을 수 없다"로 실패했다(규칙 `ns-root`가 그 줄을 바꾼다). 앞뒤 줄(제목 줄, 다음 문단 첫 줄)을 경계로 다시 씀 -> 절차 문서에 주의 문단 추가 |
| 7 | `node tools/ns.ts port --accept OV-24` | 해시 채움 | - |
| 8 | `node tools/ns.ts port` | 남은 오류: 파일 목록 변화뿐 | 새 파일 `skills/inspect/SKILL.md`를 읽어 호출·호스트 표현이 없음을 확인 |
| 9 | `node tools/ns.ts port --accept-files` | 성공. 갱신 6개 파일(`core/` 5, lock). 경고: 규칙·변환 적용 횟수 변화(command-prefix 49->50, ns-root 51->52, agent-call 18->19), OV-03 기록 변경, OV-24 새 오버레이 | - |
| 10 | `npm run verify` | 실패: 원본 감시값 테스트(3장) | 기대값을 원본 변화에 맞춤(원본 파일 39개, 호출 지점 19·그룹 14, 형식 A 11, 블록 19·역할 24, `STATUS` 1행, `COMMANDS` 11개, `GOLDEN_GROUPS`·`expected.md` 6장 1행) |
| 11 | `npm run verify` | 종료 코드 0 (upstream-next 테스트 5개는 기준 커밋이 달라 건너뜀) | - |
| 12 | `node tools/ns.ts build --host <h>` + `check --target` (Claude Code, Pi) | PASS 8. `.claude/skills/ns-inspect/` 생성 | - |
| 13 | 절차 5장 커밋 | `chore(upstream): port rehearsal (cb3f446)`: 서브모듈 포인터, `port/`, `core/`, 템플릿, 테스트, `expected.md` (27개 파일) | - |

결과: **초안 절차대로 처리해 `port`와 `npm run verify`가 성공으로 돌아왔다.** 절차 문서에 없던 행동은 6번(블록 경계 선택)과 10번(감시값 목록)이었고, 둘 다 초안에 반영했다.

## 3. 리허설이 드러낸 결함과 처리

리허설 전후에 저장소에서 고친 것이다(복제본이 아니라 저장소 커밋).

| # | 발견 | 처리 | 커밋 |
|---|---|---|---|
| 1 | 원본 파일이 늘거나 줄어도 `port`는 경고만 했다. 새 스킬은 조용히 `core/`에 들어가지만 호스트에 노출되지 않는다(G5) | 파일 목록 변화는 실패, `--accept-files`로 받아들인다. 원본 스킬과 `COMMANDS`가 1:1이 아니면 실패 (Q9) | `cb19321` |
| 2 | 직전 파일 목록의 기준이 `core/` 출력 목록이라, 출력 파일을 지우면 원본 새 파일로 오인했다 | 기준을 `core/PORTED_FROM.md` 해시 표로 바꿨다 | `cb19321` |
| 3 | 오버레이 하나가 낡으면 모든 오버레이를 적용하지 않아, 다른 구간의 금지 토큰 수십 건이 원인을 가렸다(시나리오 `overlay-drift`에서 오류 20건 이상) | 실패한 오버레이만 빼고 적용한다. 앞 단계가 실패한 파일의 사후 검사 위반은 개수만 경고로 남긴다 | `38df140` |
| 4 | 구조 변환이 실패한 파일도 같은 이유로 금지 토큰이 쏟아졌다(`new-agent-call`) | 3번과 같은 처리 | `38df140` |
| 5 | 파일 목록 오류가 있으면 파이프라인을 돌리지 않아, 한 번에 한 원인만 보였다 | 파일 목록 오류를 모아 두고 파이프라인을 끝까지 돌려 모두 보고한다 | `38df140` |
| 6 | `port` 출력의 "오류 N건" 머리 줄이 파일 목록 오류를 세지 않았다 | 전체 오류 수를 센다 | `bdb1e52` |
| 7 | 노출 명령 수(10, 12, 22)가 테스트 여러 곳에 숫자로 박혀 있어, 스킬 하나에 테스트 9곳을 고쳐야 했다 | `tools/test/helpers.ts`의 `N_SKILLS`, `N_EXPOSED`(`port/commands.ts`에서 계산)로 바꿨다. 원본 감시값(원본 파일 수, 호출 지점 수 등)은 의도한 기대값이라 그대로 두고 절차 문서에 목록을 적었다 | `bdb1e52` |
| 8 | 호출 지점 테스트(V6.2)가 같은 파일·같은 역할의 두 번째 호출을 첫 번째 항목과 대조했다 | 순번(`n`)으로 찾는다 | `bdb1e52` |
| 9 | 리허설 픽스처는 원본 `bb72065` 기준이라 실제로 원본을 옮기면 낡는다 | lock 커밋이 픽스처 기준과 다르면 건너뛰고 다시 만들라고 알린다 | `bdb1e52` |
| 10 | `verify-project`의 골든 그룹 표는 "화마다"와 "한 번"만 표현한다. 원본에 "50화마다" 같은 조건부 그룹이 생기면 5화 골든에서 거짓 실패가 난다 | 고치지 않음(합성 시나리오에서만 생김). 절차 문서 3장 표에 알려진 제약으로 적었다 | - |
| 11 | 블록 오버레이 경계 줄은 규칙이 바꾸는 줄이면 안 된다 | 엔진은 그대로 두고 절차 문서에 주의 문단을 적었다 | - |

## 4. 실제 원본 최신 커밋 (Q10, plan 6.6)

- 2026-11-23 11:29 KST, 사용자 확인 뒤 `git -C upstream/awesome-novel-studio fetch origin` 실행(종료 코드 0, `requirements.md` 5.2 절차).
- 원격 브랜치는 `origin/main` 하나, 태그 없음. `origin/main` = `bb720652a3ef0aadebe731309a4bc8d21a686aa4`(커밋 시각 2026-04-14T19:14:32+09:00)로 고정 커밋과 같다. `HEAD..origin/main` 0개.
- **새 커밋이 없어 실제 원본 리허설은 하지 않았다.** 합성 시나리오(2장)가 이 작업의 근거다.
- fetch 뒤에도 서브모듈 체크아웃(`bb72065`)과 `git submodule status`, 저장소 `git status`는 바뀌지 않았다.
