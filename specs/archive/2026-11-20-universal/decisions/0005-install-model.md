# ADR-0005 설치 모델: 소설 디렉토리 `.novel-studio/` + 스텁 스킬

- 상태: 채택 (`.claude-plugin/` 유지 조항은 [0010](0010-upstream-submodule-port-pipeline.md)으로 대체)

## 맥락
원본은 Claude 플러그인 마켓플레이스로 배포되고 `${CLAUDE_PLUGIN_ROOT}`로 자기 파일을 찾는다. 사용자는 변환된 결과물을 소설 디렉토리에 두고, 그 디렉토리에서 Pi 등을 실행하는 방식을 원한다. 배포는 `git clone` + 스크립트로만 한다.

## 결정
- `node tools/ns.ts install --host <h> --target <novel-dir>`가 렌더링 결과를 `<novel-dir>/.novel-studio/`에 복사한다. 모든 내부 참조는 이 고정 상대경로를 쓴다.
- 호스트 스킬 디렉토리(`.pi/skills/` 등)에는 frontmatter와 "본문은 `.novel-studio/skills/<name>/SKILL.md`를 읽어라"는 지시만 담은 스텁을 둔다. `--mode copy`로 본문 전체를 복사할 수도 있다.
- `install.json`에 파일 해시를 기록해 `update`가 사용자 수정을 보호하게 한다.
- `.claude-plugin/`은 병합 충돌을 줄이기 위해 파일로 남겨 두지만, 이 포크의 지원 배포 경로가 아니다. README에서 안내하지 않는다. Claude Code도 같은 `install`로 프로젝트 스코프(`.claude/skills/`)에 설치한다.

## 근거
- 하네스 버전을 소설 프로젝트 안에 고정하면 장편 연재 도중 하네스가 업데이트되어 기준이 흔들리는 일을 막을 수 있다. 소설 디렉토리를 그대로 옮겨도 재현된다.
- 고정 상대경로는 호스트가 환경변수를 전달하는지와 관계없이 동작한다.
- 스텁을 쓰면 본문 정본이 `.novel-studio/` 한 곳에만 있다. 스킬 간 교차 참조(예: rewrite가 polish의 references를 참조)가 한 트리 안에서 풀린다.

## 결과
- 호스트가 스텁의 간접 지시를 따르지 않으면 `--mode copy`로 대응한다. P4 스모크에서 호스트별 기본 모드를 확정한다.
- 원본의 마켓플레이스 사용자는 이 포크에서는 설치 방식을 바꿔야 한다. README에 이전(migration) 안내를 넣는다(P5-T03).

## 검토한 대안
- **환경변수 `NOVEL_STUDIO_ROOT`**: 호스트마다 환경변수 전달과 확장 방식이 달라서 신뢰할 수 없다.
- **전역 설치(`~/.pi/agent/skills`)**: 소설별로 버전을 고정할 수 없고, 다른 프로젝트 컨텍스트를 오염시킨다.
- **npm 패키지(`npx`)**: 배포 방식 결정(git clone + 스크립트)에 따라 제외했다.
