# ADR-0022 Oh My Pi 기본 능력 수준을 L0로 바꾼다

- 상태: 채택 (2026-12-11, 사용자 결정)
- 관련: 이전 헌장 [ADR-0003](../../../archive/2026-11-20-universal/decisions/0003-capability-levels-blackboard.md) (능력 수준과 블랙보드), [S5 requirements](../2026-12-11-phase-5-docs-release/requirements.md) D5

## 맥락
v0.1.0의 Oh My Pi 어댑터(`hosts/oh-my-pi/host.json`)는 기본 수준이 L2(`task` 서브에이전트)다. S4 smell 스모크도 L2로 했다. S5 결정 사항을 정할 때 사용자가 Oh My Pi를 L0로 올리기로 했고, 질문으로 뜻을 확인해 "어댑터의 기본 수준을 L0로 바꾼다"로 확정했다.

## 결정
- `hosts/oh-my-pi/host.json`의 `defaultLevel`을 `"L2"`에서 `"L0"`로 바꾼다. `maxLevel`은 L2 그대로다. `install --level L2`로 L2를 고를 수 있다.
- 이 기능의 금지 영역(`hosts/*/host.json`, mission 원칙 1, 각 Phase D1)에 대한 예외다. 바꾸는 값은 이 한 필드뿐이다.
- 기존 설치본의 `update`는 설치 기록(`install.json`)의 수준을 그대로 쓰므로 L2 설치본은 L2로 남는다.
- L0 기본값으로 smell 스모크를 다시 한다(S5-T05). L2 결과(S4)는 기록으로 남긴다.

## 근거
- 사용자 결정. L0는 서브에이전트 없이 한 대화가 역할을 차례로 수행하므로 호스트의 `task` 동작에 덜 기댄다.

## 결과
- Oh My Pi 기본 설치는 Pi와 같은 L0 동작(저하 알림, 역할 전환 선언, 블랙보드만으로 이어 가기)을 하고, Pi L0의 알려진 제약(P3-3, PL0-2)이 Oh My Pi에도 생길 수 있다. S5-T05 스모크에서 확인한다.
- 렌더·호스트 테스트의 기대값과 스냅샷, 사용자 문서의 Oh My Pi 수준 설명(호스트 비교 표, `docs/hosts/oh-my-pi.md`)이 바뀐다.
- 이전 v0.1.0 스모크(P4, L2 병렬 실행 확인)는 L2 선택 시의 근거로 남는다.

## 검토한 대안
- **문서에서 Oh My Pi 검증 수준만 올려 적기**: 사용자가 기본 수준 변경으로 확인했다.
- **기본 L2 유지, L0 스모크만 추가**: 위와 같음.
