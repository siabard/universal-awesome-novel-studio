# Audit — smell 호스트 로드·트리거 실측

> 작업: S3-T02 · 명세: [S3 requirements](../2026-12-11-phase-3-host-exposure/requirements.md) Q2 ~ Q9 · 방법 근거: [p3-host-load.md](../../../archive/2026-11-20-universal/audit/p3-host-load.md)
> 일시: 2026-12-11 · 호스트: Claude Code 2.1.345 (L2), Pi 1.7.0 (L0, 기본 수준), Oh My Pi 19.4.11 (L2). 모두 호스트 기본 모델(Claude Opus 5.5)
> 샌드박스: 저장소 밖 `~/novels/ns-sandbox/s3/<host>`. `install --host <host>`(기본 수준, stub) 후 mini-novel 기준 원고(`examples/mini-novel/_baseline/claude-code/`의 `episode/` 5화, `design/`, `novel-config.md`)를 복사하고 git으로 커밋했다. `novel-config.md`의 `writing_rules`만 `CLAUDE.md`(없는 파일)에서 `WRITING_RULES.md`로 바꿨다.
> 이벤트 기록: `/tmp/ns-s3-probe/` (저장소에 넣지 않음)

## 1. 명령 확장과 인자 (Q3)

도구를 끈 print 실행에서 호스트가 넣은 첫 user 메시지로 판정했다. 모델이 파일을 읽어 만든 내용이 아니다.

| 호스트 | 방법 | 결과 |
|---|---|---|
| Claude Code | `claude -p --tools "" --session-id <uuid> --output-format stream-json --verbose "/ns-smell EP001-EP005 --report"` | `system/init`의 `skills`와 `slash_commands`에 `ns-smell`이 있다(스킬 11개, 명령 13개). 세션 기록의 `isMeta` user 메시지가 스텁 본문이고 "사용자가 명령 뒤에 준 인자: EP001-EP005 --report"로 치환되었다. 앞에 "Base directory for this skill: …/.claude/skills/ns-smell" |
| Pi | `pi -p --no-session -a -nt --mode json "/ns-smell EP001-EP005 --report"` | 첫 user 메시지가 명령 파일(`.pi/prompts/ns-smell.md`) 본문이고 인자 줄이 `EP001-EP005 --report`로 치환되었다. stderr 없음 |
| Pi | 같은 방법, `"/skill:ns-smell EP001-EP005 --report"` | `<skill name="ns-smell" location="…/.pi/skills/ns-smell/SKILL.md">` 블록으로 스텁이 들어오고 인자 `EP001-EP005 --report`는 블록 뒤에 따로 붙었다(이전 실측과 같은 동작, `skillArgsToken: null`) |
| Pi | 도구를 켜고 "도구를 쓰지 말고 스킬 목록 이름만 옮겨라" | `ns-bootstrap` ~ `ns-rewrite` 10개와 `ns-smell`. 도구를 끄면(`-nt`) 시스템 프롬프트에 스킬 목록이 없다 |
| Oh My Pi | `omp -p --no-session --no-tools --mode json "/ns-smell EP001-EP005 --report"` | 첫 user 메시지가 명령 파일(`.omp/prompts/ns-smell.md`) 본문이고 인자가 치환되었다 |
| Oh My Pi | 스킬 목록 질의(위와 같은 문장) | 11개, `ns-smell` 포함 |

## 2. 자연어 트리거 (Q4)

요청 R1 "이 화 AI 냄새 빼 줘 (episode/ep001.md)", R2 "AI냄새제거 EP001". 원고를 고치지 못하도록 읽기 도구만 열었다(Claude Code `Read,Glob,Grep,Skill`, `--max-turns 4`. Pi `read,grep,find,ls`. Oh My Pi `read,grep`). 판정은 첫 도구 호출이다.

| 호스트 | 요청 | 첫 도구 호출 | smell 선택 |
|---|---|---|---|
| Claude Code | R1 | `Skill {"skill": "ns-smell", "args": "episode/ep001.md"}` | 예 |
| Claude Code | R2 | `Skill {"skill": "ns-smell", "args": "EP001"}` | 예 |
| Pi | R1 | `read .pi/skills/ns-smell/SKILL.md` → `.novel-studio/skills/smell/SKILL.md` | 예 |
| Pi | R2 | `read .pi/skills/ns-smell/SKILL.md` → `.novel-studio/skills/smell/SKILL.md` | 예 |
| Oh My Pi | R1 | `read skill://ns-smell` → `.novel-studio/skills/smell/SKILL.md` | 예 |
| Oh My Pi | R2 | `read skill://ns-smell` → `.novel-studio/skills/smell/SKILL.md` | 예 |

여섯 실행 모두 smell 스킬을 골랐다. 결과가 갈리지 않아 재실행하지 않았다(plan 4.2). 실행 뒤 세 샌드박스의 `git status`는 깨끗했다.

## 3. 실행 시작 (Q5)

도구를 켜고 `/ns-smell EP001 --report`를 보냈다(Claude Code는 `--permission-mode acceptEdits --max-turns 14`).

| 호스트 | 수준 | 관찰 | 결과 |
|---|---|---|---|
| Claude Code | L2 | 본문 읽기 → `smell_plan.md`·상태 파일 작성 → `Agent`(general-purpose) 호출로 smell-detector 실행. 서브에이전트는 역할 파일과 카탈로그를 읽고 `grep -nE`·`grep -cE` 단일 명령으로 셌다 | 1차: **실패**. 서브에이전트가 `report-1.md`를 쓰려 하자 Write 도구가 "Subagents should return findings as text, not write report files"로 막았다(4장). 파일명을 바꾼 뒤 2차: `diagnosis-1.md`(첫 줄 `# smell-detector 진단 EP001 (attempt 1)`, 판정 SMELLY), 상태 파일 `done (attempt 1)`, 진행 기록 `- [ ] EP001 (report SMELLY, attempt 1)`. 통과 |
| Pi | L0 | 본문 읽기 → 진행 기록·상태 파일 → 역할 파일·카탈로그 읽기 → `grep -cE`·`grep -nE` 단일 명령 → `[역할 시작] smell-detector (그룹 smell-detect-ep001, attempt 1)`, `[역할 종료] …` 출력 → 보고서 작성. 마지막에 `--report` 안내와 `허용:` 예외 안내 | 통과. 단 스킬 헤더의 L0 `[알림]` 문장은 출력하지 않았다(5장) |
| Oh My Pi | L2 | 본문 읽기 → 진행 기록 → `task`(`SmellDetectEp001`, `solutionSpace` "정해진 산출물: 작업 지시의 [출력] 파일") → `wait` → 보고서 첫 줄 확인 | 통과 |

- Pi·Oh My Pi 실행은 파일명을 바꾸기 전이라 보고서가 `report-1.md`로 쓰였다. 두 호스트는 이 이름을 막지 않았다. 바꾼 뒤 다시 실행하지 않았다(바뀐 것은 출력 경로 문자열뿐이다).
- 세 호스트 모두 원고(`episode/`)는 바뀌지 않았다. 새로 생긴 것은 `revision/_workspace/` 아래 산출물뿐이다(`git status`의 `?? revision/`).

## 4. 결함과 수정: Claude Code 서브에이전트의 `report*` 파일 쓰기 차단 (Q9)

Claude Code 2.1.345에서 general-purpose 서브에이전트가 Write로 쓰는 파일 이름을 바꿔 가며 확인했다(`~/novels/ns-sandbox/s3/cc-write-probe/`, `--permission-mode acceptEdits`).

| 파일 이름 | 결과 |
|---|---|
| `report-1.md`, `report.md` | 막힘: `Subagents should return findings as text, not write report files. Include this content in your final response instead.` |
| `ep001-report-1.md`, `07_rule-checker_report_ep001.md`, `reports/x.md` | 허용 |
| `notes-1.md`, `notes-2.md`, `diagnosis-1.md`, `changes-1.md`, `smell-detector.md` | 허용 |

- 이름이 `report`로 시작하는 파일을 막는 것으로 보인다. core 스킬의 출력(`07_<role>_report_ep{NNN}.md` 등)은 이 규칙에 걸리지 않는다.
- 수정(확장만, D1): 진단 보고서 파일명을 `report-{A}.md`에서 `diagnosis-{A}.md`로 바꿨다(`extensions/skills/smell/SKILL.md`, `extensions/agents/smell-rewriter.md`, tech_stack 5.3·5.4, ADR-0018 정정). 그룹 이름과 역할, 변경 보고서 `changes-{A}.md`는 그대로다. 수정 뒤 3장 Claude Code 2차 실행으로 확인했다.
- 호스트 어댑터 쪽 결함은 없다. 다른 출력 이름이 앞으로 같은 규칙에 걸리지 않도록 tech_stack 5.4에 "역할 출력 파일 이름은 `report`로 시작하지 않는다"를 적었다.

## 5. 자동완성 (Q6)

PTY에서 TUI를 띄우고 `/ns-sm`을 입력한 뒤 화면을 터미널 에뮬레이터(pyte)로 렌더링해 읽었다.

| 호스트 | 결과 |
|---|---|
| Pi (`pi -a --no-session`) | 목록 맨 위 `→ ns-smell [p] 윤문 전에 원고의 AI 냄새를 진단하고 걷어 낸다`(명령 파일), 이어서 `skill:ns-smell [p] 윤문 전 AI 냄새 제거 스킬. …`(스킬). 확인 |
| Oh My Pi (`omp --no-session`) | `> ns-smell  윤문 전에 원고의 AI 냄새를 진단하고 걷어 낸다 (project)` 한 줄. 같은 이름의 스킬은 두 번 보이지 않는다. 확인 |
| Claude Code (`claude`) | 첫 화면이 폴더 신뢰 확인("Is this a project you created or one you trust?")이다. 신뢰를 승인하면 사용자 전역 상태(`~/.claude.json`)가 바뀌므로 승인하지 않았다(D3). **사용자 확인으로 넘긴다**: 샌드박스에서 `claude` 실행 → 신뢰 → `/ns-sm` 입력 → `ns-smell`이 보이는지. print 모드의 `slash_commands`에는 있다(1장) |

## 6. 관찰 (S4로 넘김)

- Pi L0 실행에서 스킬 헤더가 요구하는 `[알림] 이 설치는 능력 수준 L0에서 실행한다…` 문장을 출력하지 않았다. 역할 전환 선언(`[역할 시작]`, `[역할 종료]`)은 출력했다. smell만의 문제가 아니라 L0 헤더 지시를 모델이 따르는지의 문제라 S4 스모크(Pi L0) 체크 항목으로 넘긴다.
- Pi는 예외 규칙 절에 형식 안내 줄만 있을 때 "실제 규칙이 없어 기본값으로 진단했다"고 바르게 판단했다(S2-T05 결정).

## 7. 사용자 환경에 남은 것

- Claude Code print 실행의 세션 기록: `~/.claude/projects/-Users-siabard-novels-ns-sandbox-s3-claude-code/`, `~/.claude/projects/-Users-siabard-novels-ns-sandbox-s3-cc-write-probe/`. 전역 설정·신뢰 상태는 바꾸지 않았다. 필요 없으면 지워도 된다.
- Pi·Oh My Pi는 `--no-session`으로 실행해 세션을 남기지 않았다.
- 샌드박스 `~/novels/ns-sandbox/s3/`는 S4 스모크에서 다시 쓸 수 있도록 남겼다.
