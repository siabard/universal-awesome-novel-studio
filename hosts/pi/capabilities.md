<!-- protocol/capabilities.md 3장의 {{HOST_CAPABILITIES}} 자리에 설치 시 들어가는 이 호스트의 매핑이다 (Phase 4 Q8). 근거: specs/audit/host-capabilities.md 1장 (2026-11-20 실측). -->

| 능력 | 도구 |
|---|---|
| `read` | `read` (문서) |
| `write` | `write` (문서) |
| `edit` | `edit` (문서) |
| `find` | 셸 `find`/`ls` (실측) |
| `search` | 셸 `grep -n` (실측) |
| `search.count` | 셸 단일 `grep -c` (실측) |
| `shell` | `bash` (실측) |
| `web.search` | 없음 (실측) |
| `web.fetch` | 없음 (실측) |
