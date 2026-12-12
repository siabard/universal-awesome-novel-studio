# S3 Plan — 호스트 노출과 트리거 (Host Exposure)

> 관련 문서: [requirements.md](requirements.md) · [validation.md](validation.md) · [roadmap.md S3](../roadmap.md#s3-호스트-노출과-트리거)
> 각 작업 그룹이 끝나면 [validation.md](validation.md)의 해당 항목을 확인하고, 그다음 커밋한다.
> 커밋 메시지에는 로드맵 작업 ID를 적는다 (예: `docs(S3-T01): record smell render review`).
> `Qn` 표시는 requirements.md 5장의 사용자 결정 사항이다. 표시한 선택지는 추천안 기준이며, 답이 다르면 착수 전에 고친다.

## 실행 순서와 의존 관계

```mermaid
flowchart LR
  G0[0 사전 작업] --> G1[1 렌더 검토 T01]
  G1 --> G2[2 샌드박스]
  G2 --> G3[3 명령 확장·인자 T02]
  G3 --> G4[4 자연어 트리거 T02]
  G4 --> G5[5 실행 시작·자동완성 T02]
  G5 --> G6[6 결함 수정]
  G6 --> G7[7 마무리]
```

## 0. 사전 작업

- [x] 0.1 requirements.md 5장 Q1 ~ Q9의 답을 받아 `histories.md`에 기록한다
- [x] 0.2 커밋: `docs(S3): record Q1-Q9 decisions`

## 1. 렌더 결과 검토 (S3-T01)

- [x] 1.1 `ns build`로 5개 호스트 × 지원 수준 × stub/copy를 저장소 밖에 만든다 (Q1)
- [x] 1.2 조합마다 smell 파일 목록(`.novel-studio/skills/smell/`, `agents/smell-*.md`, 호스트 노출 파일), 남은 설치 시점 자리표시자 수, `ns check --target` 결과를 표로 만든다
- [x] 1.3 호스트마다 기본 수준 stub의 `ns-smell` 스텁·명령 파일을 `ns-polish`와 줄 단위로 대조한다. 다른 줄이 이름·description·본문 경로뿐인지, 인자 줄(`argsToken`, `skillArgsToken`)이 같은 방식인지
- [x] 1.4 `audit/smell-render-review.md`를 쓴다
- [x] 1.5 커밋: `docs(S3-T01): record smell render review` (`9dda88f`)

## 2. 샌드박스 (Q2)

- [x] 2.1 `~/novels/ns-sandbox/s3/{claude-code,pi,oh-my-pi}`: 호스트별 `install`, mini-novel 기준 원고 5화와 `novel-config.md` 복사, `git init` 후 커밋
- [x] 2.2 원고·설정 경로가 `novel-config.md`와 맞는지 확인

## 3. 명령 확장과 인자 (S3-T02, Q3)

- [x] 3.1 Claude Code: `system/init`의 `skills`·`slash_commands`에 `ns-smell`이 있는지, `/ns-smell EP001-EP005 --report` 확장(세션 기록 `isMeta`)과 `$ARGUMENTS` 치환
- [x] 3.2 Pi: 시스템 프롬프트 스킬 목록, `/ns-smell EP001-EP005 --report` 명령 확장, `/skill:ns-smell EP001-EP005 --report`의 인자 위치
- [x] 3.3 Oh My Pi: 스킬 목록, 명령 파일 확장과 인자
- [x] 3.4 결과를 `audit/smell-host-load.md`에 기록

## 4. 자연어 트리거 (S3-T02, Q4)

- [x] 4.1 호스트마다 두 요청("이 화 AI 냄새 빼 줘 (episode/ep001.md)", "AI냄새제거 EP001")을 보내고 첫 도구 호출로 smell 스킬 선택 여부를 판정한다
- [x] 4.2 결과가 갈리면 한 번 더 실행해 둘 다 기록한다. 동작하지 않는 호스트는 알려진 제약으로 적는다 (D4)

## 5. 실행 시작과 자동완성 (S3-T02, Q5, Q6)

- [x] 5.1 호스트마다 `/ns-smell EP001 --report`를 도구를 켜고 보내, 본문 읽기와 진단 역할 호출 시작까지 확인한다(턴 제한). 샌드박스 `git status`로 원고가 바뀌지 않았는지 본다
- [x] 5.2 PTY에서 각 호스트 TUI의 `/ns-sm` 자동완성을 확인한다. 못 읽으면 사용자 확인 항목으로 남긴다
- [x] 5.3 사용자 환경에 남은 기록(세션 기록 경로)을 적는다
- [x] 5.4 커밋: `docs(S3-T02): record smell host load and trigger checks` (따로 만들지 않고 6.2 커밋 `1a3738a`에 함께 들어감. histories "S3 결정사항")

## 6. 결함 수정 (Q9)

- [x] 6.1 실측에서 나온 결함을 `extensions/`에서 고치고 해당 실측을 다시 한다. 어댑터 쪽 결함은 기록만 하고 알린다
- [x] 6.2 고친 것이 있으면 테스트·스냅샷을 갱신하고 커밋: `fix(S3-T02): …`

## 7. 마무리

- [x] 7.1 `npm run verify` 통과
- [x] 7.2 5개 호스트 `install` 후 `check --target` 통과
- [x] 7.3 `git diff --stat feature/add-ai-smell-detector -- core port upstream protocol hosts`가 비어 있다 (D1)
- [x] 7.4 roadmap.md S3 체크, requirements 상태, validation 결과·머지 판정, `histories.md` 갱신
- [x] 7.5 커밋: `docs(S3): mark S3 done and record exit checks`
- [x] 7.5a 최종 점검 보완: plan 체크 정리, S3 이월 항목(Claude Code TUI 자동완성, Pi L0 `[알림]`, `diagnosis-{A}.md` 기대 관찰)을 roadmap S4에 등록, V4.1 근거 보완, 출력 파일 이름 규칙을 R7 invoke-schema 검사로 강제(위반 픽스처 포함). 커밋: `fix(S3-T02): reject role outputs named report*`, `docs(S3): carry S3 leftovers into S4`
- [x] 7.6 사용자 승인 뒤 `feature/add-ai-smell-detector`로 fast-forward 병합한다
