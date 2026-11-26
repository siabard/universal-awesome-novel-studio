<!-- protocol/research-fallback.md 3.2의 {{MCP_INSTALL_GUIDE}} 자리에 설치 시 들어가는 호스트별 안내다 (P3 렌더러가 채운다, Phase 2 Q10). 특정 검색 서버는 쓰지 않는다 (Q9). 추천 서버는 없다. 호스트 가이드는 docs/hosts/claude-code.md 5장 (Phase 5 D32). -->

**웹 검색 MCP 서버 등록 (Claude Code)**

웹 검색 도구를 제공하는 MCP 서버를 하나 골라, 그 서버 문서에 있는 URL이나 실행 명령으로 등록한다.

- 원격(HTTP) 서버: `claude mcp add --transport http <이름> <URL>` (인증 헤더가 필요하면 `--header "<헤더>: <값>"`)
- 로컬(stdio) 서버: `claude mcp add <이름> -e <KEY>=<값> -- <실행 명령> [인자...]`
- 범위: `-s local`(기본값, 이 프로젝트에서 나만), `-s project`(이 저장소의 모든 사용자), `-s user`(내 모든 프로젝트)
- 확인: `claude mcp list`
- 등록한 뒤 세션을 다시 시작하고 같은 명령을 다시 실행한다.

근거: `claude mcp add --help` (Claude Code 2.1.330, 2026-11-21 확인). 참고로 2.1.322 실측에서 웹 검색 도구(`WebSearch`)는 있고 웹 조회 도구(`WebFetch`)는 없었다. 이 경우 리서치 모드는 `search-only`가 되어 이 안내가 나오지 않는다.
