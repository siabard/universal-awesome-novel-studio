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
| `web.fetch` | 미확인 (실측 도구 목록에 조회 도구 없음) |
