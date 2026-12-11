# S4 Plan — 검증 (Validation)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S4](../roadmap.md#s4-검증)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(S4-T01): verify smell artifacts`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다. 표시한 선택지는 추천안 기준이며, 답이 다르면 착수 전에 고친다.

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 verify-project T01]
  G1 --> G2[2 체크리스트 T02]
  G2 --> G3[3 공통 시드]
  G3 --> G4[4 Claude Code T03]
  G3 --> G5[5 Pi L0 T04]
  G3 --> G6[6 Oh My Pi T05]
  G4 --> G7[7 품질 검토 T06]
  G5 --> G7
  G6 --> G7
  G7 --> G8[8 결함 수정 T07]
  G8 --> G9[9 마무리]
```

그룹 4 ~ 6은 서로 독립이지만, 호스트 공급자 한도와 관찰 부담을 줄이려고 차례로 실행한다. 한 호스트에서 확장 결함이 나오면 다음 호스트로 넘어가기 전에 사용자에게 알린다(같은 결함을 세 번 보지 않도록).

## 0. 사전 작업

- [x] 0.1 requirements.md 5장 Q1 ~ Q13의 답을 받아 `histories.md`에 기록하고, 답이 추천안과 다르면 이 plan과 validation을 고친다
- [x] 0.2 커밋: `docs(S4): record Q1-Q13 decisions`

## 1. `verify-project` smell 검사 (S4-T01, Q1 ~ Q4, Q13)

- [x] 1.1 `tools/lib/verify/records.ts`에 smell 진행 기록 파서를 더한다: `## 대상`의 줄(`[x]`/`[ ]`, `EP{NNN}`·`EPf{NN}`, `CLEAN`/`RESIDUAL N`, 괄호 안 `attempt`·`backup`·`report <판정>`)과 `## 파일 대상` 표. 형식이 틀린 줄은 줄 번호와 함께 오류로 돌려준다
- [x] 1.2 진단 보고서 첫 줄·`판정:` 줄, 변경 보고서 첫 줄 파서를 더한다(응답 파일은 기존 `parseReplyHeader`)
- [x] 1.3 `rules.ts`에 `V-X1` 진행 기록, `V-X2` 진단 보고서, `V-X3` 교정 산출물을 더한다. `ported`만(D2), `{W}_workspace/smell/`이 없으면 N/A(D3), 대상은 진행 기록의 모든 줄(Q2), 판정 수준은 Q3
  - V-X1: `smell_plan.md`가 있고 읽힌다, 대상 줄이 하나 이상, 파일 대상 번호가 표에 있다. RESIDUAL·미완료 `[ ]`는 WARN
  - V-X2: 대상마다 `diagnosis-1` ~ `diagnosis-A`(A = 진행 기록의 attempt)가 있고 첫 줄의 EP·attempt가 맞고 `판정:` 줄이 있다. `[x] CLEAN`이면 마지막 보고서가 CLEAN, `RESIDUAL`이면 attempt 3이고 SMELLY, `report <판정>`이면 진단 1의 판정과 같다
  - V-X3: attempt ≥ 2인 대상은 `changes-1` ~ `changes-(A-1)`(첫 줄 형식), 진행 기록에 적힌 백업 파일, 응답 파일 `_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`(첫 줄, 상태 파일 attempt와 같음)이 있다. `smell-detect-ep{NNN}`·`smell-rewrite-ep{NNN}` 상태 파일이 있으면 역할이 `done`이다. 교정 기록(`changes-*`)이 있는데 백업이 진행 기록에 없으면 FAIL
- [x] 1.4 `examples/mini-novel/expected.md` 3장 표에 V-X1 ~ V-X3 행을, 4장에 smell 진행 기록 읽는 법을 더한다(표와 `RULES` 대조 테스트 통과)
- [x] 1.5 테스트: `verify-fixture.ts`에 smell 산출물을 만드는 도우미를 더하고, `verify-project.test.ts`에 정상(CLEAN, RESIDUAL, report, 파일 대상) 1건과 위반 픽스처(보고서 누락, 첫 줄 형식 오류, 백업 누락, 판정 불일치, 응답 파일 attempt 불일치, 진행 기록 형식 오류)마다 해당 규칙만 FAIL인지, smell 디렉토리 없음·`upstream` 프로필이면 N/A인지 본다
- [x] 1.6 tech_stack 5.4 진행 기록 예시를 SKILL.md 형식으로 정정하고 8.2 구조 검사 행에 규칙 ID를 적는다(Q13)
- [x] 1.7 `npm run verify` 통과
- [x] 1.8 커밋: `feat(S4-T01): verify smell artifacts in verify-project`

## 2. 스모크 체크리스트 (S4-T02, Q5 ~ Q8)

- [x] 2.1 `docs/smoke/claude-code.md`에 "smell 스모크" 절을 더한다(D6). 공통 부분(시드 준비, 단계표, 기대 관찰)은 이 절에 두고 Pi·Oh My Pi 절에서 링크한다
  - 고정 조건: 호스트 버전, 모델, 수준, 샌드박스 `~/novels/ns-sandbox/s4/<host>-<level>/`
  - 준비: 시드 복사, `install --host`, `check --target`, git 커밋
  - 단계표(Q6): `--report` → 본 실행 → 인자 없는 재실행 → `/ns-polish EP001-EP005` → polish 후 `--report`(기록만, 위험 4) → `verify-project`
  - 단계별 기대 관찰: 진단 보고서 첫 줄과 파일명 `diagnosis-{A}.md`, `smell_plan.md` 줄 상태, 백업 파일명 `ep{NNN}.r1.md`, 변경 보고서·응답 파일, 상태 파일, 원고 밖 파일 무변경(`git status`), 완료 안내 문구(`/ns-polish` 안내)
  - 재개(Q7): `--report` → 본 실행에서 진단 1 재사용, Claude Code 강제 중단 절차
  - 사용자 확인: TUI `/ns-sm` 자동완성(S3 이월)
- [x] 2.2 `docs/smoke/pi.md`에 L0 smell 절: 공통 절 링크, L0 `[알림]` 문장 출력 여부(S3 이월), `[역할 시작]`/`[역할 종료]` 선언, detector → rewriter → detector 전환에서 판정 역할이 출력 파일을 다시 읽는지, 세션 분할 여부
- [x] 2.3 `docs/smoke/oh-my-pi.md`에 smell 절: 공통 절 링크, `task` 호출(`smell-detect`·`smell-rewrite`는 순차라 작업 1개씩), `wait`
- [x] 2.4 문서 검사 테스트(`docs-links.test.ts` 등) 통과
- [x] 2.5 커밋: `docs(S4-T02): smell smoke checklists`

## 3. 공통 시드 (Q5)

- [x] 3.1 `~/novels/ns-sandbox/s4/_seed/`: P4 Claude Code L2 샌드박스에서 설치 파일(`.claude/`, `.novel-studio/`, `AGENTS.md`, `CLAUDE.md`, `WRITING_RULES.md`), `.git/`, `_logs/`를 뺀 프로젝트 파일을 복사한다. P4 샌드박스는 읽기만 한다
- [x] 3.2 polish 산출물을 지운다(Q5 목록). 지울 목록은 `core/skills/polish/SKILL.md`의 출력과 P4 `smoke-results.md`의 polish 산출물로 확정해 체크리스트에 적는다
- [x] 3.3 시드 검사: 임시로 `install --host claude-code` 후 `verify-project`에서 polish 규칙(V-S7, V-J3, V-J4, polish 그룹 V-B2·V-B3)만 FAIL이고 나머지가 PASS인지 확인한 뒤 설치 파일을 지운다. 시드 파일 목록과 sha256을 `audit/smell-smoke-results.md` 1장에 적는다

## 4. 스모크: Claude Code L2 (S4-T03) — 뺌 (2026-12-11 사용자 결정)

원본 하네스가 Claude Code용이므로 smell 스모크를 하지 않는다. S1 ~ S3(진단, 본 실행, 강제 중단 뒤 재개, 재실행)까지 한 관찰과 중단한 윤문은 `audit/smell-smoke-results.md` 2장에 기록만 남긴다.

- [-] 4.1 시드 복사 → 설치 → 커밋. 체크리스트 단계를 차례로 실행하고 단계마다 샌드박스를 커밋한다(smell 직전, `--report` 후, smell 후, polish 후)
- [-] 4.2 강제 중단·재개 1회(Q7)
- [-] 4.3 `verify-project`(FAIL 0), `check --target`(FAIL 0), 원고 밖 파일 무변경
- [-] 4.4 사용자 확인: TUI `/ns-sm` 자동완성 (사용자에게 요청하고 결과를 기록)
- [-] 4.5 `audit/smell-smoke-results.md` Claude Code 절, `examples/mini-novel/_smoke/claude-code-L2-smell/` 사본(Q9)
- [-] 4.6 커밋: `docs(S4-T03): record Claude Code L2 smell smoke`

## 5. 스모크: Pi L0 (S4-T04)

- [ ] 5.1 그룹 4.1과 같은 절차(Pi `install` 기본 L0, 실행마다 `-a`)
- [ ] 5.2 L0 관찰: `[알림]` 문장, 역할 전환 선언, detector → rewriter → detector가 블랙보드 파일만으로 이어지는지
- [ ] 5.3 `verify-project`, `check --target`, 원고 밖 파일 무변경
- [ ] 5.4 결과 기록과 `_smoke/pi-L0-smell/` 사본
- [ ] 5.5 커밋: `docs(S4-T04): record Pi L0 smell smoke`

## 6. 스모크: Oh My Pi L2 (S4-T05)

- [ ] 6.1 그룹 4.1과 같은 절차
- [ ] 6.2 L2 관찰: `task` 호출, 작업 지시 파일, `wait`
- [ ] 6.3 `verify-project`, `check --target`, 원고 밖 파일 무변경
- [ ] 6.4 결과 기록과 `_smoke/oh-my-pi-L2-smell/` 사본
- [ ] 6.5 커밋: `docs(S4-T05): record Oh My Pi L2 smell smoke`

## 7. 교정 품질 검토 (S4-T06, Q10)

- [ ] 7.1 호스트·화마다 smell 직전 커밋과 smell 직후 커밋의 원고 diff를 모은다
- [ ] 7.2 기계 후보 추출: 바뀐 줄에서 숫자, 고유명사·호칭(설계 문서의 캐릭터 시트·호칭표), 대사 따옴표 줄의 화자 표지 변화를 뽑는다. `MOBILE`은 바뀐 문단의 줄 수와 문장 길이를 센다. 도구는 저장소 밖 임시 스크립트로 하고 결과만 기록한다
- [ ] 7.3 에이전트 판정: 보존 위반(사건·수치·호칭·보이스), 바꿔치기형 교정(단어만 바꿈), `MOBILE` 상한 위반, 사람 흉내(일부러 넣은 비문)를 변경 보고서 행 전부에 대해 판정한다
- [ ] 7.4 사용자 표본 검토: 호스트마다 EP001 판정표를 보여 주고 기준을 맞춘다
- [ ] 7.5 `audit/smell-quality-review.md`: 호스트·화별 건수, 근거 줄, 원인 추정. 보존 위반이 있으면 그룹 8로 넘긴다
- [ ] 7.6 커밋: `docs(S4-T06): smell rewrite quality review`

## 8. 결함 수정 루프 (S4-T07, Q11, Q12)

- [ ] 8.1 그룹 4 ~ 7의 결함 목록을 만든다: 확장 결함(고침), 도구 결함(고침), core·protocol·어댑터 원인(알려진 제약, D7)
- [ ] 8.2 고친다. 카탈로그를 고쳤으면 R11과 패턴 픽스처 테스트를 다시 통과하고 근거 수치를 남긴다(D8)
- [ ] 8.3 재검증(Q11): 결함이 난 호스트·화를 새 샌드박스 사본에서 다시 돌리고, 카탈로그·교정 지침을 고쳤으면 세 호스트 EP001을 다시 돌린다. 품질 검토(그룹 7)도 해당 범위만 다시 한다
- [ ] 8.4 알려진 제약을 `audit/smell-smoke-results.md` "알려진 제약" 절에 모은다(Q12)
- [ ] 8.5 커밋: 수정마다 `fix(S4-T07): …`, 기록은 `docs(S4-T07): …`

## 9. 마무리

- [ ] 9.1 `npm run verify` 통과
- [ ] 9.2 5개 호스트 `install` 후 `check --target` 통과
- [ ] 9.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 비어 있다 (D1)
- [ ] 9.4 `package.json` 버전이 `0.1.0`이다
- [ ] 9.5 roadmap.md S4 체크, requirements 상태, validation 결과·머지 판정, `histories.md` 갱신
- [ ] 9.6 커밋: `docs(S4): mark S4 done and record exit checks`
- [ ] 9.7 사용자 승인 뒤 `feature/add-ai-smell-detector`로 fast-forward 병합한다
