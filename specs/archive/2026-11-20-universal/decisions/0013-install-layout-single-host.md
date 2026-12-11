# ADR-0013 설치 레이아웃: 호스트 전용 위치, 한 디렉토리 한 호스트, 집필 규칙 파일 생성 조건

- 상태: 채택
- 관련: [ADR-0005](0005-install-model.md) (설치 모델), [ADR-0007](0007-writing-rules-file.md) (집필 규칙 파일), [ADR-0011](0011-slash-command-ns-prefix.md) (`ns-` 접두사), [audit/host-capabilities.md](../audit/host-capabilities.md) H-01 ~ H-03, [Phase 3 requirements](../2026-11-21-phase-3-renderer-adapters/requirements.md) Q2, Q3, Q5, Q8

## 맥락
ADR-0005는 하네스를 소설 디렉토리의 `.novel-studio/`에 설치하고, 호스트 스킬 디렉토리에는 스텁을 둔다고 정했다. 다음 세 가지는 정하지 않았다.

- **스킬 위치.** `.agents/skills/`는 Claude Code를 뺀 모든 실측 호스트(Pi, Oh My Pi, Antigravity, OpenCode)가 읽는다(H-03). 하지만 호스트마다 전용 위치도 있다(`.pi/skills/`, `.omp/skills/`, `.agent/skills/`). Oh My Pi는 `.claude/skills/`와 `.agent/skills/`도 읽는다.
- **여러 호스트.** 렌더링 결과는 호스트와 능력 수준마다 다르다. 예를 들어 Claude Code L2는 서브에이전트 도구 호출이고 Pi L0는 역할 연기다. 같은 디렉토리에 두 호스트를 설치하면 `.novel-studio/`의 내용이 충돌한다.
- **기존 `CLAUDE.md`.** 원본 사용자는 집필 규칙을 `CLAUDE.md`에 적어 두었다. 스킬은 `WRITING_RULES.md`가 있으면 그 파일을 읽고, 없을 때만 `CLAUDE.md`로 폴백한다(ADR-0007). 설치기가 빈 `WRITING_RULES.md` 템플릿을 만들면 기존 규칙이 가려진다.

## 결정
1. **호스트 전용 위치**에 설치한다.

   | 호스트 | 스킬 | 명령 | 컨텍스트 파일 |
   |---|---|---|---|
   | Claude Code | `.claude/skills/ns-<name>/` (스킬 이름이 곧 명령) | 별칭 2개만 `.claude/commands/ns-<alias>.md` | `CLAUDE.md` 블록(`@AGENTS.md`) + `AGENTS.md` 블록 |
   | Pi | `.pi/skills/ns-<name>/` | `.pi/prompts/ns-<name>.md` 12개(별칭 포함) | `AGENTS.md` 블록 |
   | Oh My Pi | `.omp/skills/ns-<name>/` | `.omp/prompts/ns-<name>.md`. 스킬 이름 명령과 중복 표시되면 별칭 2개만 | `AGENTS.md` 블록 |
   | Antigravity | `.agent/skills/ns-<name>/` + 별칭 스킬 2개 | 없음 (스킬 이름이 명령) | `AGENTS.md` 블록 |
   | Generic | `.agents/skills/ns-<name>/` | 없음 (`AGENTS.md`에 자연어 호출법) | `AGENTS.md` 블록 |

   `.agents/skills/`는 Generic만 쓴다.
2. **한 소설 디렉토리에는 한 호스트만** 설치한다. `install.json`에는 호스트가 하나만 기록된다.
   - 같은 호스트로 다시 `install`하면 업데이트 규칙으로 다시 설치하고, 바뀐 `--level`·`--mode`를 반영한다.
   - 다른 호스트가 설치된 디렉토리에 `install --host <다른 호스트>`를 실행하면 사용법 오류로 멈춘다. `--switch-host`를 주면 기존 호스트의 설치 파일을 `uninstall` 규칙으로 지운 뒤 새 호스트를 설치한다.
   - 소설 산출물과 `_workspace/`는 어느 경우에도 그대로다.
3. **`WRITING_RULES.md`는 다음 두 조건을 모두 만족할 때만** 템플릿으로 만든다.
   - `WRITING_RULES.md`가 없다.
   - `CLAUDE.md`가 없거나, 있더라도 설치기의 마커 블록 밖에 내용이 없다.

   마커 블록 밖에 내용이 있는 `CLAUDE.md`가 있으면 만들지 않고, 집필 규칙을 `WRITING_RULES.md`로 옮기기를 권하는 안내를 출력한다. 만든 `WRITING_RULES.md`는 `seed`로 기록하며, 이후 업데이트와 제거의 대상이 아니다.
4. 컨텍스트 파일(`AGENTS.md`, `CLAUDE.md`)은 마커 블록 `<!-- novel-studio:begin/end -->`만 관리한다.
   - 블록은 설치·업데이트 때 항상 덮어쓰고, 블록 밖은 바이트 그대로 둔다.
   - 마커가 손상되어 있으면(한쪽만 있거나 여러 쌍) 파일을 쓰지 않고 실패한다.

## 근거
- 전용 위치는 그 호스트만 읽는다. 사용자가 같은 디렉토리에서 다른 도구를 열어도 이 하네스의 스킬이 그 도구에 보이지 않는다. 다른 호스트용으로 렌더링된 지시를 엉뚱한 호스트가 따르는 일이 생기지 않는다.
- 호스트 전환 때 지울 범위가 그 호스트의 디렉토리로 명확하다.
- 블랙보드가 파일이므로(ADR-0003) 호스트를 바꿔도 작업은 이어진다. 동시 설치를 지원하려면 `{{NS_ROOT}}`를 호스트별로 나누고 `AGENTS.md` 블록이 호스트마다 다른 경로를 가리켜야 한다. 여러 호스트가 같은 `AGENTS.md`를 읽기 때문에 지시가 섞인다. 비용에 비해 필요가 크지 않다.
- 3번은 ADR-0007의 근거("원본 사용자의 기존 소설 프로젝트도 그대로 동작해야 한다", G4)를 지키는 설치 조건이다. ADR-0007의 결정(`WRITING_RULES.md`를 정본으로, `CLAUDE.md`는 읽기 전용 폴백)은 바꾸지 않는다.
- 별칭을 스킬로 만들면 description이 본 스킬과 겹쳐, 모델이 자동으로 스킬을 고를 때 후보가 둘이 된다. 그래서 명령 파일 체계가 있는 호스트는 별칭을 명령 파일로 만든다. Antigravity는 명령 파일이 IDE 전용(`.agent/workflows/`)이라 스킬로 만든다(H-02).

## 결과
- 같은 소설을 두 호스트에서 번갈아 쓰려면 `--switch-host`로 전환해야 한다. 동시 설치는 P6 백로그로 남긴다.
- Oh My Pi는 `.claude/skills/`도 읽으므로, Claude Code 설치가 남은 디렉토리에서 Oh My Pi를 열면 Claude Code용 스킬이 보인다. 한 디렉토리 한 호스트 규칙과 `--switch-host`로 이 상황을 막는다. 사용자가 손으로 만든 파일은 막지 못하므로 호스트 가이드(P5-T02)에서 안내한다.
- `install.json`의 `files`는 `managed`, `block`, `seed` 세 종류로 기록한다.
- 구현 대조(2026-11-21, P3-T07): 결정 1 ~ 4가 `tools/lib/install/apply.ts`와 `hosts/*/host.json`에 그대로 구현되었다. Oh My Pi는 스킬 이름 명령이 도구 없이 확장되지 않아(모델이 읽어 수행) 명령 파일 12개를 유지했다(대화형 자동완성의 중복 표시는 P4-T07에서 확인, [p3-host-load.md](../audit/p3-host-load.md) 3장). `--switch-host`로 지운 뒤 남은 사용자 수정 파일 위에는 새 호스트 설치가 덮어쓰지 않고 `.new`를 쓴다.

## 검토한 대안
- **공통 위치 `.agents/skills/`**: 레이아웃이 하나로 줄어든다. 하지만 여러 호스트가 같은 위치를 읽으므로, Pi용 L2 지시(서브프로세스 명령)가 Oh My Pi나 OpenCode에서도 보인다.
- **다중 호스트 동시 설치**(`.novel-studio/<host>/`): 위 근거의 비용이 든다.
- **`WRITING_RULES.md`를 항상 생성**(ADR-0007 문구 그대로): 기존 `CLAUDE.md` 규칙이 빈 템플릿에 가려진다.
- **`CLAUDE.md` 내용을 `WRITING_RULES.md`로 복사**: 사용자 파일을 설치기가 해석하고 옮기게 된다. 어떤 부분이 집필 규칙인지 기계적으로 알 수 없다.
