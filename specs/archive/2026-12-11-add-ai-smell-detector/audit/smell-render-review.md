# Audit — smell 렌더 결과 검토

> 작업: S3-T01 · 명세: [S3 requirements](../2026-12-11-phase-3-host-exposure/requirements.md) Q1 · 기준 커밋: `69717c1`
> 방법: `node tools/ns.ts build --host <h> --level <L> --mode <stub|copy> --out /tmp/ns-s3-render/<h>-<L>-<mode>` (Pi L1·L2는 `--model m1 --thinking medium`). 출력마다 smell 파일 목록, 남은 설치 시점 자리표시자(`{{대문자}}`) 수, `node tools/ns.ts check --target` 결과를 모았다(2026-12-11).

## 1. 조합별 결과

5개 호스트 × 지원 수준 × stub/copy = 26개 조합.

| 호스트 | 수준 | 모드 | smell 파일 | 남은 자리표시자 | `check --target` |
|---|---|---|---|---|---|
| Antigravity | L0, L1, L2 | stub, copy | 6 | 0 | PASS 8 (6개 조합 모두) |
| Claude Code | L0, L1, L2 | stub, copy | 6 | 0 | PASS 8 (6개 조합 모두) |
| Generic | L0 | stub, copy | 6 | 0 | PASS 8 (2개 조합 모두) |
| Oh My Pi | L0, L1, L2 | stub, copy | 7 | 0 | PASS 8 (6개 조합 모두) |
| Pi | L0, L1, L2 | stub, copy | 7 | 0 | PASS 8 (6개 조합 모두) |

smell 파일은 모든 호스트에 공통인 5개(`.novel-studio/agents/smell-detector.md`, `.novel-studio/agents/smell-rewriter.md`, `.novel-studio/skills/smell/SKILL.md`, `.novel-studio/skills/smell/references/rewrite-guide.md`, `.novel-studio/skills/smell/references/smell-catalog.md`)와 호스트 노출 파일이다.

| 호스트 | 노출 파일 |
|---|---|
| Antigravity | `.agent/skills/ns-smell/SKILL.md` |
| Claude Code | `.claude/skills/ns-smell/SKILL.md` |
| Generic | `.agents/skills/ns-smell/SKILL.md` |
| Oh My Pi | `.omp/skills/ns-smell/SKILL.md`, `.omp/prompts/ns-smell.md` |
| Pi | `.pi/skills/ns-smell/SKILL.md`, `.pi/prompts/ns-smell.md` |

tech_stack 4장 표와 같다. 명령 파일 디렉토리가 없는 Claude Code(`files: aliases`)는 별칭만 명령 파일로 만들므로 `ns-smell` 명령 파일이 없다. 기존 명령(`ns-polish`)과 같은 규칙이다.

## 2. `ns-polish`와 대조 (호스트 기본 수준, stub)

호스트마다 `ns-smell` 노출 파일을 같은 호스트의 `ns-polish` 파일과 줄 단위로 비교했다. 다른 줄은 아래뿐이다.

| 파일 | 다른 줄 |
|---|---|
| 스킬 스텁 (5개 호스트) | frontmatter `name`, `description`(원본 description 원문), 본문 경로 줄(`.novel-studio/skills/smell/SKILL.md`) |
| 명령 파일 (Pi, Oh My Pi) | frontmatter `description`(`AGENTS.md` 블록 명령 표의 "하는 일"), 본문 경로 줄 |

인자 줄은 두 명령이 같다.

| 호스트 | 스킬 스텁 인자 줄 (`skillArgsToken`) | 명령 파일 인자 줄 (`argsToken`) |
|---|---|---|
| Claude Code | `사용자가 명령 뒤에 준 인자: $ARGUMENTS` | (명령 파일 없음) |
| Pi | 없음 (`null`. Pi는 스킬 뒤에 인자를 붙인다) | `사용자가 명령 뒤에 준 인자: $ARGUMENTS` |
| Oh My Pi | 없음 (`null`) | `사용자가 명령 뒤에 준 인자: $ARGUMENTS` |
| Antigravity | 없음 (`null`) | (명령 파일 없음) |
| Generic | 없음 (`null`) | (명령 파일 없음) |

`/ns-smell EP001-EP005 --report`의 인자는 기존 명령과 같은 경로로 전달된다. Claude Code·Pi·Oh My Pi에서 실제로 치환되는지는 S3-T02 실측([smell-host-load.md](smell-host-load.md))에서 본다.

## 3. copy 모드

copy 모드의 스킬 노출 파일은 `.novel-studio/skills/smell/SKILL.md` 본문(호출 블록 렌더링 포함)을 frontmatter 이름만 `ns-smell`로 바꿔 담는다(예: Claude Code L2 231줄). 남은 자리표시자 0건, 설치 검사 I5(호출 표지 대조)와 I6(줄 출처 금지 토큰)가 통과한다.

## 4. 결론

- 26개 조합 모두 자리표시자 0건, 설치 검사 통과.
- `ns-smell`의 노출 파일과 인자 전달 방식이 같은 호스트의 기존 명령과 같다. S3-T01 DoD를 만족한다.
