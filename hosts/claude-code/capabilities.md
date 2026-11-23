<!-- protocol/capabilities.md 3장의 {{HOST_CAPABILITIES}} 자리에 설치 시 들어가는 이 호스트의 매핑이다 (Phase 4 Q8). 근거: specs/audit/host-capabilities.md 1장 (2026-11-20 실측). -->

| 능력 | 도구 |
|---|---|
| `read` | `Read` |
| `write` | `Write` |
| `edit` | `Edit` |
| `find` | 셸 `find`/`ls` (`Glob` 없음, 실측) |
| `search` | 셸 `grep -n` (`Grep` 없음, 실측) |
| `search.count` | 셸 단일 `grep -c` (실측) |
| `shell` | `Bash` (실측) |
| `web.search` | `WebSearch` (실측) |
| `web.fetch` | 없음 (`WebFetch` 없음, 실측) |

- `Read`, `Write`, `Edit`는 실측 목록이 아니라 기존 문서 기준이다. 실측(2.1.322)에서 없다고 확인된 것은 `Grep`, `Glob`, `WebFetch`다.
