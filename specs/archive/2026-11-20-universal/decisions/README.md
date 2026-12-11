# Decisions — ADR 목록

헌장(`mission.md`, `tech_stack.md`, `roadmap.md`)은 결정만 규범형으로 적는다. 결정의 근거는 이 디렉토리의 ADR(Architecture Decision Record)에 둔다.

## 작성 규칙
- 파일명: `NNNN-kebab-case-title.md` (번호는 순서대로 붙이고 재사용하지 않는다)
- 섹션: 상태 / 맥락 / 결정 / 근거 / 결과 / 검토한 대안
- 상태: `제안` | `채택` | `대체됨(-> NNNN)` | `폐기`
- 결정을 뒤집을 때는 기존 ADR을 고치지 않는다. 새 ADR을 쓰고 기존 ADR의 상태를 `대체됨`으로 바꾼다.

## 목록

| 번호 | 제목 | 상태 |
|---|---|---|
| [0001](0001-upstream-fork-minimal-edit.md) | 원본 동기화 가능한 포크와 최소 수정 원칙 | 대체됨(-> 0010) |
| [0002](0002-agent-skills-canonical.md) | 정본 형식: Agent Skills + AGENTS.md | 채택 |
| [0003](0003-capability-levels-blackboard.md) | 능력 수준(L0-L2)과 파일 블랙보드 오케스트레이션 | 채택 |
| [0004](0004-build-time-rendering-typescript.md) | 빌드 타임 렌더링: 런타임 의존 0인 TypeScript 생성기 | 채택 |
| [0005](0005-install-model.md) | 설치 모델: 소설 디렉토리 `.novel-studio/` + 스텁 스킬 | 채택 (일부 0010으로 대체) |
| [0006](0006-research-fallback-mcp.md) | 웹 리서치 폴백과 MCP 설치 제안 | 채택 |
| [0007](0007-writing-rules-file.md) | 집필 규칙 파일 `WRITING_RULES.md` | 채택 |
| [0008](0008-local-only-validation.md) | 로컬 전용 검증과 결과 동등성 기준 | 채택 |
| [0009](0009-slash-command-policy.md) | 슬래시 커맨드 정책 | 대체됨(-> 0011) |
| [0010](0010-upstream-submodule-port-pipeline.md) | 원본 서브모듈 분리와 변환(Port) 파이프라인 | 채택 |
| [0011](0011-slash-command-ns-prefix.md) | 슬래시 커맨드와 노출 이름에 `ns-` 접두사 일괄 적용 | 채택 |
| [0012](0012-pi-subagent-path.md) | Pi의 L1/L2 경로: `pi -p` 서브프로세스 | 채택 (일부 0014로 대체) |
| [0013](0013-install-layout-single-host.md) | 설치 레이아웃: 호스트 전용 위치, 한 디렉토리 한 호스트, 집필 규칙 파일 생성 조건 | 채택 |
| [0014](0014-role-definition-delivery.md) | 역할 정의 전달: 호스트 등록 없이 작업 지시 첫 단계에서 읽기 | 채택 |
| [0015](0015-host-defaults-from-p4-smoke.md) | P4 스모크 결과에 따른 호스트 기본값 (스텁 유지, Pi L0 유지) | 채택 |
