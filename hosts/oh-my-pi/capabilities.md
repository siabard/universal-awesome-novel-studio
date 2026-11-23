<!-- protocol/capabilities.md 3장의 {{HOST_CAPABILITIES}} 자리에 설치 시 들어가는 이 호스트의 매핑이다 (Phase 4 Q8). 근거: specs/audit/host-capabilities.md 1장 (2026-11-20 실측). -->

| 능력 | 도구 |
|---|---|
| `read` | `read` (문서) |
| `write` | `write` (문서) |
| `edit` | `edit` (문서) |
| `find` | `glob` (실측) |
| `search` | `grep` (실측) |
| `search.count` | `grep`의 카운트 모드 또는 셸 단일 `grep -c` (실측) |
| `shell` | `bash` (실측) |
| `web.search` | `web_search` (실측) |
| `web.fetch` | `read`에 URL 지정 (문서, 미실측) |
