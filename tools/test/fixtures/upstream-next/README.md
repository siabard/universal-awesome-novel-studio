# 원본 업데이트 리허설 픽스처 (P4-T08, Phase 4 D31)

원본(서브모듈 `bb72065`)에 변경을 가한 합성 시나리오다. 시나리오 디렉토리마다 **바뀐 파일만** 원본 상대경로로 둔다(새 파일 포함, 지울 파일은 `_deleted.txt`에 한 줄에 하나).
테스트(`tools/test/upstream-next.test.ts`)는 서브모듈을 임시 디렉토리로 로컬 복제하고(네트워크 없음), 시나리오 파일을 덮어써 커밋한 뒤 `runPort`를 임시 `core/`에 돌린다. 저장소의 서브모듈·`core/`·`port/`는 건드리지 않는다.

| 시나리오 | 바꾼 것 | 기대 실패 (원인 유형) |
|---|---|---|
| `overlay-drift` | `skills/design-big/SKILL.md` "### Phase 2: 팀 구성"(OV-03 구간)에 한 줄 추가 | 낡은 오버레이: OV-03, 대상, 앵커, 기대·실제 해시, lock 커밋 구간과 현재 구간의 diff |
| `new-agent-call` | `skills/polish/SKILL.md`에 새 절 "Step 4.5"와 `Agent("story-analyst")` 호출 추가 | 변환 불가 호출: 호출 지점 표(`port/transforms/call-sites.ts`)에 없는 호출 (파일:줄) |
| `new-plugin-root` | `agents/rule-checker.md`에 `${CLAUDE_PLUGIN_ROOT}/skills/polish/references/voice-rules.md`(없는 파일) 참조 추가 | 링크 실패: `{{NS_ROOT}}`로 바뀐 경로가 가리키는 파일이 없다 (파일:줄) |
| `new-skill` | 새 스킬 `skills/inspect/SKILL.md` | 원본 파일 목록 변화(새 파일)와 스킬 등록 누락(`port/commands.ts`, `templates/AGENTS.block.md`) |
| `combined` | 위 네 시나리오의 파일을 모두 | 네 원인을 모두 보고 |

`combined`는 디렉토리를 따로 두지 않고 테스트가 네 시나리오를 합친다.
