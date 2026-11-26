<!-- protocol/research-fallback.md 3.2의 {{MCP_INSTALL_GUIDE}} 자리에 설치 시 들어가는 호스트별 안내다 (P3 렌더러가 채운다, Phase 2 Q10). 특정 검색 서버는 쓰지 않는다 (Q9). 추천 서버는 없다. P4에서 시험한 서버와 결과는 호스트 가이드 docs/hosts/pi.md 5.2에 기록으로만 둔다 (Phase 5 D32). -->

**웹 검색 MCP 서버 등록 (Pi)**

Pi에는 내장 웹 검색 도구가 없다(1.5.2 실측). 웹 검색 도구를 제공하는 MCP 서버를 하나 골라 등록한다.

- 원격(HTTP) 서버: `pi mcp add <이름> --url <URL>` (인증: `--header <KEY>=<VALUE>` 또는 `--bearer-token-env-var <환경 변수 이름>`, OAuth 서버는 등록 후 `pi mcp login <이름>`)
- 로컬(stdio) 서버: `pi mcp add <이름> --env <KEY>=<VALUE> -- <실행 명령> [인자...]`
- 범위: 기본은 사용자 전역(`~/.pi/agent/mcp.json`). `-l`을 붙이면 이 프로젝트의 `.pi/mcp.json`에 쓴다(프로젝트 신뢰 승인이 필요하다)
- 확인: `pi mcp list` (도구 목록과 오류를 보여 준다. 실패하면 종료 코드 1)
- 등록한 뒤 세션을 다시 시작하고 같은 명령을 다시 실행한다.

근거: `pi mcp --help` (Pi 1.5.2, 2026-11-21 확인).
