# S1 Plan — 확장 정본 기반 (Extension Foundation)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S1](../roadmap.md#s1-확장-정본-기반-extension-foundation)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `feat(S1-T02): render extensions with core`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다 (2026-12-11 모두 추천안으로 확정).

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 레이아웃·골격 T01]
  G0 --> G6[6 출처·라이선스 T06]
  G1 --> G2[2 정본 로더 T02]
  G2 --> G3[3 노출 이름·명령 T03]
  G2 --> G5[5 ns check T05]
  G3 --> G4[4 설치 수명주기 T04]
  G3 --> G5
  G4 --> G7[7 마무리]
  G5 --> G7
  G6 --> G7
```

그룹 6은 다른 그룹과 독립이라 언제 해도 된다. 그룹 5는 노출 이름(그룹 3)을 R8·I3가 쓰므로 그룹 3 뒤에 끝낸다.

---

## 0. 사전 작업

- [x] 0.1 `feature/add-ai-smell-detector`(`4f57dd6`)에서 `feature/smell-phase-1-extension-foundation` 브랜치를 만든다 (`f8657ac`에 기록)
- [x] 0.2 `specs/features/add-ai-smell-detector/2026-12-11-phase-1-extension-foundation/`에 `requirements.md`, `plan.md`, `validation.md`를 작성한다
- [x] 0.3 사용자 리뷰를 받고 Q1 ~ Q12의 답을 requirements.md와 `histories.md`에 반영한다
- [x] 0.4 Q12가 (a)면 tech_stack 9장 문구를 고친다(같은 커밋)
- [x] 0.5 사용자의 착수 지시를 받는다 (2026-12-11)

## 1. 레이아웃·레지스트리·골격 (S1-T01)

- [x] 1.1 `extensions/registry.ts`를 쓴다 (Q2)
  - `export const EXTENSION_SKILLS = ['smell'] as const;`, `export const EXTENSION_AGENTS = ['smell-detector', 'smell-rewriter'] as const;`
  - 런타임 의존 없음, 지울 수 있는 문법만(tech_stack 2장 TypeScript 제약)
  - `tsconfig.json`의 `include`(지금 `tools/**/*.ts`, `port/**/*.ts`)에 `extensions/**/*.ts`를 더한다
- [x] 1.2 `extensions/skills/smell/SKILL.md` 골격 (Q3)
  - frontmatter: `name: smell`, description(트리거 문구 "AI냄새제거", "AI 냄새", "탈AI", "디슬롭", "de-slop", "smell"과 `/ns-smell` 사용 예, 1024자 이하)
  - 첫 단락: "S2에서 본문을 쓰기 전의 골격이다. 이 스킬을 실행하지 않는다"
  - tech_stack 5.3대로 `smell-detect-ep{NNN}`(역할 smell-detector, 출력 `{WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md`), `smell-rewrite-ep{NNN}`(역할 smell-rewriter, 출력 `changes-{A}.md`와 `_replies/smell-rewrite-ep{NNN}/smell-rewriter.md`) 두 `ns-invoke` 블록. `prompt`는 한 줄 자리 문장
- [x] 1.3 `extensions/agents/smell-detector.md`, `smell-rewriter.md` 골격: core 역할 정의와 같은 frontmatter 키, 한 줄 역할 설명, "S2에서 작성" 표시
- [x] 1.4 골격이 tech_stack 3장 규약을 지키는지 기존 사후 검사 함수(`frontmatterCheck`, `scanTokens`, `nsRootLinkCheck`, `invokeCheck`)로 한 번 돌려 본다(그룹 5의 R4 ~ R7 확장 전 임시 확인, 스크립트는 `/tmp`)
- [x] 1.5 `npm run port:dry`가 바뀌지 않음을 확인한다
- [x] 1.6 커밋: `feat(S1-T01): add extensions registry and smell skeleton`

## 2. 정본 로더 (S1-T02)

- [x] 2.1 확장 정본 읽기 모듈 `tools/lib/render/extensions.ts`(가칭)를 만든다 (Q1, D4, D5, D7)
  - 입력: 확장 디렉토리, core 디렉토리. 출력: 확장 스킬·역할 목록
  - 검사: 레지스트리 ↔ `extensions/skills/*/`, `extensions/agents/*.md` 1:1. 이름이 core 스킬·역할, `COMMANDS`·`ALIASES`와 겹치지 않음. 어기면 파일 경로와 고칠 곳을 담은 오류
  - 렌더러와 R10이 이 모듈을 함께 쓴다
- [x] 2.2 `Sources`에 `extensionsDir?: string`을 더하고 `repoSources`가 `extensions/`로 채운다. 디렉토리가 없거나 값이 없으면 확장 없음(D8)
- [x] 2.3 `renderTree` 1·2단계(역할 정의, 스킬 본문)에서 core 목록과 확장 목록을 합쳐 같은 코드로 렌더링한다. 표시 경로(`rel`)는 `extensions/...`로 나온다
- [x] 2.4 스냅샷 테스트를 더한다: 확장 `SKILL.md`의 두 호출 블록이 L0 / L1 / L2에서 core와 같은 표지 주석·역할 정의 문단·출력 지시 문단으로 렌더링되고, 출력 경로가 수준과 관계없이 같다
- [x] 2.5 위반 픽스처 테스트: 레지스트리에만 있는 이름, 디렉토리에만 있는 이름, core와 같은 이름 → 각각 렌더링 오류
- [x] 2.6 확장 없는 `Sources`의 렌더링 결과가 바뀌지 않음을 기존 테스트로 확인한다(D8)
- [x] 2.7 커밋: `feat(S1-T02): render extensions with core sources`

## 3. 노출 이름과 명령 파일 (S1-T03)

- [x] 3.1 `templates/AGENTS.block.md`를 고친다 (Q9): 명령 표 `/ns-smell` 행, 권장 순서에 smell 단계
- [x] 3.2 `commandTable`이 `COMMANDS`, 확장 스킬, `ALIASES` 순서로 표를 읽게 한다. 확장 스킬의 행이 없거나 스킬 칸이 다르면 오류(D6)
- [x] 3.3 `renderTree` 4단계(스텁·명령 파일)가 확장 스킬에도 돈다(그룹 2에서 합친 목록과 3.2의 표를 쓴다)
- [x] 3.4 `checkExposure`의 기대 집합과 "스텁·명령 노출" 검사에 확장 스킬을 더한다. I3용 선택 인자(설치 기록에 확장이 없으면 확장 기대를 경고로 낮춤, Q6)는 그룹 5에서 쓴다
- [x] 3.5 테스트 갱신
  - `templates.test.ts`: 명령 표에 `/ns-smell`, 권장 순서 propose -> design-big -> design-small -> create -> smell -> polish
  - `render/exposure.test.ts`, 호스트별 테스트(`host-*.test.ts`): 5개 호스트의 노출 파일이 requirements 3.3 표와 같다
  - 위반 픽스처: 명령 표에서 `/ns-smell` 행을 지우거나 스킬 칸을 바꾸면 렌더링 실패
  - 스냅샷: 갱신이 필요한 파일은 차이가 확장 관련 줄뿐인지 확인하고 갱신한다
- [x] 3.6 `node tools/ns.ts build --host <h>`를 5개 호스트에 돌려 `dist/<h>`에 `ns-smell`이 들어가는지 본다
- [x] 3.7 커밋: `feat(S1-T03): expose ns-smell on all hosts`

## 4. 설치 수명주기 (S1-T04)

- [x] 4.1 `tools/test/lifecycle.test.ts`(또는 새 테스트 파일)에 확장 시나리오를 더한다
  - 새 설치: 확장 파일이 `install.json`에 `managed`로 기록된다 (Q4)
  - 업데이트: 확장 없는 `Sources`로 설치한 디렉토리에 확장 있는 `Sources`로 `update` → 확장 파일이 더해지고, 사용자가 고친 core 파일은 `.new`로 보호된다 (Q7)
  - 기록에 없는 경로에 사용자가 같은 이름의 파일을 만들어 둔 경우 → `.new`
  - 제거: 확장 파일이 지워지고, `_workspace/smell/`과 소설 산출물은 남는다
  - 멱등: 같은 인자로 두 번 설치하면 두 번째는 파일을 바꾸지 않는다
- [x] 4.2 테스트가 실패하는 곳만 `tools/lib/install/apply.ts`를 고친다. 고칠 것이 없으면 그렇게 기록한다
- [x] 4.3 `ns-smell`이 `--switch-host`로 다른 호스트에 옮겨질 때 이전 호스트의 `ns-smell` 파일이 지워지는지 테스트한다
- [x] 4.4 `uninstall`이 `.novel-studio/skills/smell/`과 `.novel-studio/agents/smell-*.md`를 지우는지 확인한다
- [x] 4.5 실제 `v0.1.0` 설치본 업데이트 수동 확인 (Q7)
  - `git archive v0.1.0 | tar -x -C /tmp/ns-v010` → 그 사본으로 `/tmp/ns-novel-v010`에 `install --host pi`
  - 이 브랜치의 `node tools/ns.ts update --target /tmp/ns-novel-v010` → 확장 파일 추가, `.new` 없음, `check --target` 결과를 validation에 기록
- [x] 4.6 커밋: `test(S1-T04): cover extension files in install lifecycle`

## 5. `ns check` 확장 (S1-T05)

- [x] 5.1 R4 ~ R7의 대상에 `extensions/` 아래 `.md`를 더한다 (Q8)
  - R4: 금지 토큰. `PROVENANCE.md` 포함
  - R5: `extensions/skills/<s>/SKILL.md`, `extensions/agents/<r>.md`를 `skills/...`, `agents/...` 상대 경로로 넘겨 `frontmatterCheck` 재사용
  - R6: 알려진 경로 = core 역할·스킬 + 확장 역할·스킬 + protocol. core 문서와 확장 문서 모두 이 목록으로 검사
  - R7: 확장 `SKILL.md`의 `ns-invoke` 스키마. `roles[].role`이 core 또는 확장 역할에 있는지
  - 결과 이름의 대상 표기를 고친다(예: "금지 토큰 (core/, protocol/, templates/, extensions/)")
- [x] 5.2 R8: 렌더링에 확장이 들어가므로 바꿀 코드는 없을 것으로 본다. 확장 파일의 설치 시점 변수도 허용 집합 검사 대상에 넣는다
- [x] 5.3 R10 `extensions-registry`: 그룹 2의 모듈로 레지스트리 1:1, 이름 충돌, 명령 표 일치를 보고, 확장 정본·`templates/`에서 접두사 없는 확장 명령(`/smell`)을 찾는다 (Q5)
  - 접두사 없는 확장 명령 패턴은 `port/commands.ts`와 같은 경계 조건으로 만들고 같은 경계 사례로 테스트한다
- [x] 5.4 설치 모드
  - I3: 기대 집합에 확장 스킬. 설치 기록에 `.novel-studio/skills/<확장>/`이 없으면 확장 누락은 경고(Q6)
  - I5: 정본 그룹 대조에 확장 스킬을 더한다
  - I6: 접두사 없는 확장 명령도 줄 출처 판정에 넣는다
- [x] 5.5 위반 픽스처 테스트(`check-repo.test.ts`, `check-target.test.ts`): 레지스트리 누락, core 이름 충돌, 확장 문서의 금지 토큰, 깨진 `{{NS_ROOT}}` 링크, 잘못된 `ns-invoke`, 접두사 없는 `/smell`, 확장 없는 `0.1.0` 설치본(경고만)
- [x] 5.6 커밋: `feat(S1-T05): extend ns check to extensions`

## 6. 출처와 라이선스 (S1-T06)

- [x] 6.1 `extensions/PROVENANCE.md`를 쓴다: 저장소 URL, 기준 커밋 `a3c4da34f1f22f954d08317662a9df178d30c50a`, 원천 파일 sha256(대응표 머리와 같은 값), 라이선스(MIT), 이 저장소의 수용 방식(ADR-0017), 대응표 요약(범주별 처리 건수)과 [`audit/llm-smells-mapping.md`](../audit/llm-smells-mapping.md) 링크. 저장소 상대 링크로 쓴다(설치하지 않는 파일)
- [x] 6.2 `NOTICE`에 llm-smells 절을 더한다 (Q10): 원본 출처 절과 같은 형식, `Copyright (c) 2026 shitijkarsolia`, MIT 허가 문구 전문
- [x] 6.3 R4(금지 토큰)와 문서 링크 테스트가 `PROVENANCE.md`를 통과하는지 본다
- [x] 6.4 커밋: `docs(S1-T06): add llm-smells provenance and NOTICE`

## 7. 마무리

- [x] 7.1 `npm run verify` 통과
- [x] 7.2 5개 호스트 `ns build` 결과에 `ns-smell` 노출 파일이 requirements 3.3 표대로 있고, 각 결과에 `ns check --target`이 통과한다 (S1 Exit)
- [x] 7.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 비어 있다 (D1)
- [x] 7.4 roadmap.md S1의 S1-T01 ~ S1-T06을 `- [x]`로 바꾸고, requirements.md 상태, validation.md 결과·머지 판정, `histories.md`를 갱신한다
- [x] 7.5 커밋: `docs(S1): mark S1 done and record exit checks`
- [x] 7.6 사용자 승인 뒤 `feature/add-ai-smell-detector`로 fast-forward 병합한다
