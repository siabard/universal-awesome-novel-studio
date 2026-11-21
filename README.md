# Awesome Novel Studio - Universal Agent Edition

AI 웹소설 창작 하네스 [MJbae/awesome-novel-studio](https://github.com/MJbae/awesome-novel-studio)를 Claude Code 외의 여러 에이전트 호스트(Pi, Oh My Pi, Antigravity 등)에서도 같은 결과로 동작하도록 변환하는 프로젝트입니다.

> **재구성 중입니다.** 현재는 Phase 1(포팅 기반) 단계로, 원본에서 호스트 중립 정본 `core/`를 생성하는 도구까지 만들어져 있습니다. 아직 소설 디렉토리에 설치하는 기능은 없습니다.

## 받기

원본은 git 서브모듈(`upstream/awesome-novel-studio/`)로 포함되어 있으므로 서브모듈과 함께 받아야 합니다.

```sh
git clone --recurse-submodules <이 저장소 URL>
# 이미 받았다면
git submodule update --init
```

## 개발

Node.js 22.18 이상과 git이 필요합니다. 런타임 의존성은 없고, 개발 의존성(`typescript`, `@types/node`)은 타입 검사에만 씁니다.

```sh
npm install                      # 개발 의존성 설치
npm run verify                   # 타입 검사 + 테스트 + core/ 재현성 검사 (port --dry-run)
node tools/ns.ts --help          # ns 명령 목록
node tools/ns.ts upstream status # 원본 서브모듈 상태
npm run port                     # 원본에서 core/를 다시 생성 (core/는 직접 고치지 않습니다)
node tools/ns.ts port --accept OV-03  # 원본 구간이 바뀐 오버레이의 해시 갱신 (구간 diff를 보여 줍니다)
```

## 문서

- [specs/mission.md](specs/mission.md) - 목적과 목표
- [specs/tech_stack.md](specs/tech_stack.md) - 기술 결정
- [specs/roadmap.md](specs/roadmap.md) - 단계별 계획
- [specs/decisions/](specs/decisions/README.md) - 결정 근거(ADR)

## 라이선스

Apache License 2.0. 원본 출처와 고지는 [NOTICE](NOTICE)를 참고하세요.
