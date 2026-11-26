<!-- protocol/research-fallback.md 3.2의 {{MCP_INSTALL_GUIDE}} 자리에 설치 시 들어가는 호스트별 안내다 (P3 렌더러가 채운다, Phase 2 Q10). 특정 검색 서버는 쓰지 않는다 (Q9). 추천 서버는 없다. 호스트 가이드는 docs/hosts/oh-my-pi.md 5장 (Phase 5 D32). -->

**웹 검색 MCP 서버 등록 (Oh My Pi)**

Oh My Pi에는 내장 웹 검색 도구(`web_search`)가 있다(19.0.1 실측). 보통은 이 안내가 나오지 않는다. 내장 도구가 꺼져 있다면 먼저 설정에서 켠다.

- MCP 서버를 추가하는 CLI 명령: **미확인**. `omp --help`(19.0.1)에 `mcp` 하위 명령이 없다.
- MCP 관련 설정은 `omp config list`의 `mcp.*` 항목으로 확인한다(`mcp.enableProjectConfig = true` 확인). 프로젝트 MCP 설정 파일의 이름은 **미확인**이다.
- 웹 검색 제공자 시험: `omp search` (사용법 **미확인**)

근거: `omp --help`, `omp config list` (Oh My Pi 19.0.1, 2026-11-21 확인). 미확인 항목은 P4 스모크 또는 P5-T02 호스트 가이드에서 채운다.
