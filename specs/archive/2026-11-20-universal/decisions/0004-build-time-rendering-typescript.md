# ADR-0004 빌드 타임 렌더링: 런타임 의존 0인 TypeScript 생성기

- 상태: 채택

## 맥락
같은 정본을 호스트와 레벨별로 다르게 표현해야 한다. 사용자는 런타임 의존이 적기를 원하고, Pi 생태계는 TypeScript/Node를 쓴다.

## 결정
- 원본 한 벌을 설치 시점에 렌더링하는 생성기를 TypeScript로 작성한다.
- Node.js(>= 22.18)의 type stripping으로 `.ts`를 직접 실행한다. 빌드 단계와 런타임 npm 의존성이 없다.
- 개발 의존성은 `typescript`와 `@types/node`(타입 검사용)만 둔다.

## 근거
- 런타임에 프롬프트로 경로나 레벨을 추론하게 하면 호스트 모델마다 해석이 달라 결과 동등성을 보장할 수 없다. 렌더링 결과를 미리 확정해 두면 `build` 출력으로 검토와 테스트를 할 수 있다.
- Pi는 Node 기반이라 Tier 1 사용자 환경에는 Node가 이미 있다. Claude Code 사용자도 대개 Node가 있다.
- type stripping을 쓰면 `tsc` 빌드 산출물을 커밋하거나 배포할 필요가 없다.

## 결과
- 지워지지 않는 TS 문법(`enum`, `namespace`, parameter properties)은 쓸 수 없다. `erasableSyntaxOnly`로 강제한다.
- YAML 라이브러리 없이 최소 frontmatter 파서를 직접 유지한다. frontmatter 형식은 단순하게 유지한다.

## 검토한 대안
- **Python**: 의존 없이 작성할 수 있지만 Pi 생태계와 맞지 않고, 사용자에게 런타임을 하나 더 요구한다.
- **Bash**: 의존은 가장 적지만 블록 파싱, 해시 비교, 멱등 설치 같은 로직을 유지보수하기 어렵다.
- **Bun/Deno**: 추가 런타임 설치가 필요하다.
