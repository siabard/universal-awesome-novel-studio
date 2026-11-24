<!-- protocol/capabilities.md 3장의 {{HOST_CAPABILITIES}} 자리에 설치 시 들어가는 이 호스트의 매핑이다 (Phase 4 Q8). 근거: specs/audit/host-capabilities.md 1장 (2026-11-20 실측). -->

| 능력 | 도구 |
|---|---|
| `read` | `read_file` (실측) |
| `write` | `write_file` (실측) |
| `edit` | `edit_file` (실측) |
| `find` | 셸 `find`/`ls` via `run_command` (실측) |
| `search` | 셸 `grep -n` via `run_command` (실측) |
| `search.count` | 셸 단일 `grep -c` via `run_command` (실측) |
| `shell` | `run_command` (실측) |
| `web.search` | `search_web` (실측) |
| `web.fetch` | `read_url_content` (실측: agy 1.5.14 `init.tools`, 2026-11-24 P4 스모크. 1.5.13 기준 기록은 "조회 도구 없음"이었다) |
