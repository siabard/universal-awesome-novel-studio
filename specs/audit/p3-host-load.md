# Audit — Phase 3 호스트 로드 실측

> 작업: P3-T02 ~ P3-T06 (plan 3.7, 4.6, 6.1, 6.4, 7.1, 7.4, 8.3), P3-T09 (plan 11.2)
> 위치: 저장소 밖 `~/novels/ns-sandbox/p3/` (`ns build` 출력을 복사하고 git 저장소로 초기화)
> 관련: [host-capabilities.md](host-capabilities.md) (P0-T02 실측 방법 3.2) · [Phase 3 validation](../2026-11-21-phase-3-renderer-adapters/validation.md) V3.6, V4.7, V6.1, V7.1, V11.3

## 1. Pi (P3-T02, 2026-11-21, Pi 1.5.2)

### 1.1 방법

- 픽스처: `node tools/ns.ts build --host pi --out ~/novels/ns-sandbox/p3/pi-load` (L0), 같은 방식으로 `pi-load-l2` (`--level L2`, 모델 없음). 각각 `git init` 후 한 번 커밋했다.
- 판정은 모델의 답이 아니라 Pi의 JSON 이벤트로 한다. `pi -p --no-session --mode json ...`의 첫 `user` 메시지(`message_end`)가 명령·스킬 확장 결과이고, `system` 메시지의 `sections`가 시스템 프롬프트(스킬 목록, 컨텍스트 파일)다. 도구를 끈 상태(`-nt`)에서 확장된 내용이 보이면 Pi가 직접 확장한 것이다(모델이 파일을 읽은 결과가 아니다).
- 스크립트: 저장소 밖 `/tmp/nsprobe/pi-expand.py` (명령 하나를 실행하고 첫 user 메시지, 종료 코드, stderr를 JSON으로 출력한다).
- trust는 실행 단위 옵션 `-a`(이번 실행만 신뢰)와 `-na`(프로젝트 파일 무시)로만 바꿨다. 전역 신뢰 상태는 바꾸지 않았다.

### 1.2 결과

| 항목 | 명령 | 결과 |
|---|---|---|
| 시스템 프롬프트의 스킬 목록 | `pi -p -a --mode json "OK..."` | `sections.skills`에 `ns-bootstrap` ~ `ns-rewrite` 10개. description은 원본 원문. L0, L2 빌드 모두 같음 |
| 컨텍스트 파일 | 같은 실행 | `sections.project_context`에 `AGENTS.md`의 마커 블록 전체. L2 빌드는 "능력 수준: L2 — 역할을 `pi -p` 자식 프로세스로 실행하고..." |
| 명령 12개 확장 | `pi -p -a -nt --mode json "/ns-<name> EP001-EP005"` | 12개 모두 종료 코드 0, stderr 없음. 첫 user 메시지가 명령 파일 본문이고 `$ARGUMENTS`가 `EP001-EP005`로 바뀜. `ns-lint` -> `polish`, `ns-revise` -> `rewrite` 본문 |
| 같은 이름의 스킬과 명령 | 위 실행들 | `ns-create` 스킬(`.pi/skills/`)과 `ns-create` 명령(`.pi/prompts/`)이 함께 있어도 경고 없음. `/ns-create`는 명령으로 확장된다 |
| 스킬 명시 호출 | `pi -p -a -nt --mode json "/skill:ns-create EP001-EP005"` | `<skill name="ns-create" location="...">` 블록으로 스텁 본문이 들어오고, **인자는 스킬 블록 뒤에 따로 붙는다**. 스킬 본문의 `$ARGUMENTS`는 치환되지 않는다 |
| 스킬 경로 안내 | 같은 실행 | Pi가 스킬 블록 앞에 "References are relative to `<.pi/skills/ns-create>`"를 넣는다 |
| trust 없음 | `pi -p -na -nt --mode json "/ns-propose EP001"` | 확장되지 않고 `/ns-propose EP001`이 그대로 전달됨. `AGENTS.md`는 로드됨(H-07과 같음) |
| 경고 | 모든 실행 | stderr 출력 없음 |

### 1.3 결과로 고친 것

- **스킬 스텁의 인자 줄** (1.2의 스킬 명시 호출): Pi 스킬은 `$ARGUMENTS`를 치환하지 않으므로, 스텁에 "사용자가 명령 뒤에 준 인자: $ARGUMENTS"를 넣으면 글자 그대로 남는다. `host.json`에 스킬용 인자 자리표시자 `skillArgsToken`을 따로 두고(명령 파일용 `argsToken`과 구분), Pi는 `null`로 했다. Pi 스킬 스텁에는 인자 줄이 없고, 인자는 Pi가 스킬 뒤에 붙인 것을 모델이 본다. Claude Code·Oh My Pi는 `$ARGUMENTS`로 두고 각 어댑터 실측에서 확인한다.
- **스텁·명령의 본문 경로** (1.2의 스킬 경로 안내): Pi가 "참조는 스킬 디렉토리 기준"이라고 알리므로 `.novel-studio/skills/<name>/SKILL.md`가 `.pi/skills/ns-<name>/` 아래로 해석될 수 있다. 공통 조각(`skill-stub.md`, `alias-stub.md`, `command.md`)의 문구를 "프로젝트 루트(작업 디렉토리)의 `.novel-studio/...`"로 고쳤다. 모든 호스트에 같은 문구다.

### 1.4 남은 확인 (그룹 12)

- trust 승인 화면과 `/ns-` 자동완성 (대화형, 사용자 체크리스트)
- 도구를 켠 실행에서 스텁 -> 본문 읽기, L0 역할 연기, L2 자식 프로세스 실행과 역할 파일 읽기
- `--mode copy` 설치본: 복사된 본문의 `.novel-studio/...` 참조도 스킬 디렉토리 기준으로 해석될 수 있다. 기본값은 `stub`이고, 복사 모드 호스트별 기본값은 P4에서 정한다(ADR-0005)
