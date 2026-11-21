<!-- protocol/research-fallback.md 3.2의 {{MCP_INSTALL_GUIDE}} 자리에 설치 시 들어가는 호스트별 안내다 (P3 렌더러가 채운다, Phase 2 Q10). 특정 검색 서버는 쓰지 않는다 (Q9). 검증된 서버 목록은 호스트 가이드(P5-T02)에서 정한다. -->

**웹 검색 MCP 서버 등록 (Antigravity)**

Antigravity CLI에는 내장 웹 검색 도구(`search_web`)가 있다(CLI 1.4.12 실측). 보통은 이 안내가 나오지 않는다.

- 원격(HTTP) 서버: `agy mcp add <이름> <URL>` (인증 헤더: `--header "<헤더>: <값>"`)
- 로컬(stdio) 서버: `agy mcp add --env <KEY>=<값> <이름> <실행 명령> [인자...]` (옵션은 반드시 `<이름>` 앞에 쓴다. 명령이나 인자가 `-`로 시작하면 앞에 `--`를 둔다)
- 범위: 사용자 전역 설정만 있다(프로젝트 범위 옵션 없음)
- 확인: `agy mcp list`
- IDE(Antigravity.app)가 CLI와 같은 MCP 설정을 쓰는지는 **미확인**이다.

근거: `agy mcp add --help` (CLI 1.5.13, 2026-11-21 확인), host-capabilities.md 1장.
