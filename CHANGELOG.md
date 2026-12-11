# Changelog

이 프로젝트의 릴리스 기록이다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를 따르고, 버전은 [SemVer](https://semver.org/lang/ko/)를 따른다.

- 포크 버전의 단일 출처는 `package.json`의 `version`이다. 설치본의 `.novel-studio/install.json`과 `core/PORTED_FROM.md`에 같은 값이 기록된다.
- 원본(upstream) 버전을 올려 포팅하면 포크 버전은 최소 minor를 올린다([tech_stack.md 10장](specs/archive/2026-11-20-universal/tech_stack.md#10-버전-정책)).
- 날짜는 로컬 저장소에서 릴리스를 준비한 날이다.

## [Unreleased]

## [0.1.0] - 2026-11-26

첫 릴리스. 원본 하네스를 Claude Code 밖의 에이전트 호스트에서도 같은 결과로 쓰게 하는 변환기의 첫 버전이다.

### 원본 기준

- [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio) v1.1.0, 커밋 `bb72065` (서브모듈 `upstream/awesome-novel-studio/`, 읽기 전용). 2026-11-23 확인 때 원본에 새 커밋이 없었다.

### 추가됨

- **변환 파이프라인 `ns port`**: 원본을 호스트 중립 정본 `core/`로 바꾼다. 1계층 규칙 5종(`ns-root`, `cross-skill-ref`, `tool-names`, `writing-rules`, `command-prefix`), 2계층 구조 변환(서브에이전트 호출 -> `ns-invoke` 블록), 3계층 오버레이 23개(팀 오케스트레이션, 리서치 지시 등). 금지 토큰 0건, 재현성(`--dry-run`), 원본 구간 해시와 파일 목록 변화 감지, 원본 변경을 놓치면 실패
- **호스트 중립 프로토콜** `protocol/`: 능력 수준 L0·L1·L2와 저하 알림, 호출 블록, 블랙보드(`_workspace/_status/`, `_handoff/`, `_replies/`), 웹 리서치 폴백(호스트 검색 -> MCP -> 질문 -> 수동 리서치·생략), 능력 용어집
- **호스트 어댑터 5개**: Claude Code(L2), Pi(L0 기본, L1·L2는 `pi -p` 자식 프로세스), Oh My Pi(L2, `task`), Antigravity(L2, `invoke_subagent`), Generic(L0). 모든 명령·노출 이름에 `ns-` 접두사(명령 10개 + 별칭 2개)
- **설치 수명주기**: `ns build`, `install`(멱등, 마커 블록, `WRITING_RULES.md` 생성 조건, `--switch-host`), `update`(사용자 수정 보호 `.new`), `uninstall`(소설 산출물 무접촉). 설치에는 서브모듈과 `npm install`이 필요 없다
- **검사 도구**: `ns check`(저장소 R1 ~ R9, 설치본 I1 ~ I8), `ns verify-project`(골든 기준 구조·판정 기록), `npm run verify`
- **골든 프로젝트** `examples/mini-novel/`: 시나리오, 기대 산출물 명세, 원본 하네스 기준선(Claude Code), 스모크 판정 기록, 튜토리얼 예시(Pi L0 산출물 전체)
- **문서**: [README](README.md)·[README_KO](README_KO.md), [5화 미니 소설 튜토리얼(Pi)](docs/tutorial/mini-novel-5ep.md), [호스트 가이드](docs/hosts/README.md)(Claude Code, Pi, Oh My Pi), [원본 업데이트 절차](docs/upstream-sync.md), 스모크 체크리스트, 랜딩 페이지 `index.html`. 문서 링크·명령·고정 문구·명령표는 테스트가 코드와 대조한다

### 검증 범위

| 호스트 | 범위 | 결과 |
|---|---|---|
| Claude Code 2.1.330 (L2) | 골든 경로 5화 완주, 원본 하네스 기준선과 비교, `rewrite` 비교 | `verify-project` PASS |
| Pi 1.5.2 (L0, L2) | 수준마다 5화 완주. L2는 웹 검색 MCP 포함 | PASS |
| Pi 1.6.1 (L0) | 사용자가 튜토리얼만 보고 5화 완주 | PASS |
| Oh My Pi 19.1.1 (L2) | 축약: 기획 + 1화 집필·윤문, 병렬 실행 확인 | PASS |
| Antigravity CLI 1.5.14 (L2) | 축약 | 알려진 제약 AG-1 하나(`.design-hashes` 위치) |
| Generic | 실측 없음 (Tier 3, 동작 보장 없음) | - |

기록: [specs/archive/2026-11-20-universal/audit/smoke-results.md](specs/archive/2026-11-20-universal/audit/smoke-results.md), [specs/archive/2026-11-20-universal/audit/tutorial-run.md](specs/archive/2026-11-20-universal/audit/tutorial-run.md)

### 알려진 제약

- 호스트별 제약은 호스트 가이드의 "알려진 제약" 절에 있다: [Pi](docs/hosts/pi.md#7-알려진-제약)(L0 알림 생략 P3-3, L0 역할 격리 PL0-2, L2 모델 지정 PL2-1, 신뢰 전 입력 PL2-2, 검색 MCP 차단 PL2-3, L2 확인 질문 생략 PL2-4), [Claude Code](docs/hosts/claude-code.md#8-알려진-제약)(리서치 알림 생략 CC-2), [Antigravity·Generic](docs/hosts/README.md#가이드가-없는-호스트)(AG-1).
- Antigravity와 Generic은 이 릴리스에서 호스트 가이드가 없다.
- 유지보수: 조건부 골든 그룹(R-10), 블록 오버레이 경계 줄(R-11). [docs/upstream-sync.md 4장](docs/upstream-sync.md#4-알려진-제약)

### 원본 방법론 결함 후보 (고치지 않음)

이 프로젝트는 원본 방법론을 바꾸지 않는다. 다음은 원본에 기여할 후보로 남긴다(로드맵 P6-T05).

- PL0-1: 윤문의 분량 기준이 상대 변화(±15%)뿐이라 최종 글자수가 집필 하한 5,000자 아래로 내려갈 수 있다
- PL0-3: `create`의 REWRITE 절차(판정 파일 삭제)와 재작성 모드(판정 파일 읽기)의 순서가 엇갈린다
- 원본 스킬 3개(`bootstrap`, `character`, `plot-hook`)의 깨진 상대참조(`references/genre-dna-framework.md`)는 변환 규칙 `cross-skill-ref`가 고쳐 정본에 반영한다

[Unreleased]: #unreleased
[0.1.0]: #010---2026-11-26
