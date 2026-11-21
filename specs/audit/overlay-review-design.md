# 오버레이 원본 대조 검토표 (설계 스킬)

> 대상: 팀 프롬프트를 품은 오버레이 OV-03(`design-big`), OV-12(`design-small`, P2-T08에서 추가)
> 근거: Phase 2 requirements 6장 위험 대응, validation V8.4, V9.4
> 방법: 원본(서브모듈 `upstream/awesome-novel-studio`)의 팀원 프롬프트를 따옴표 안 문자열로 꺼내 공통 들여쓰기를 걷고, 오버레이의 `ns-invoke` 블록 `prompt` 값과 줄 단위로 비교했다(최장 공통 부분열). "원본 줄"은 원본 파일의 줄 번호다.
> 기준: 바뀐 줄은 통신 지시(메시지 -> 핸드오프 파일), 도구 표기(P1 규칙과 같은 뜻), 경로 변수(P1 규칙과 같은 치환)뿐이어야 한다. 그 밖의 줄은 바이트 단위로 같아야 한다.
> 기호: 표 안의 백틱은 작은따옴표로 바꿨다.

## OV-03 `design-big` Phase 2 설계 역할 프롬프트 (P2-T07)

- `concept-builder`: 원본 18줄, 오버레이 18줄, 바이트 단위로 같은 줄 11개, 바뀐 줄 7개
- `character-architect`: 원본 16줄, 오버레이 16줄, 바이트 단위로 같은 줄 9개, 바뀐 줄 7개
- `plot-hook-engineer`: 원본 14줄, 오버레이 14줄, 바이트 단위로 같은 줄 8개, 바뀐 줄 6개

| 역할 | 원본 줄 | 원본 | 오버레이 | 분류 |
|---|---|---|---|---|
| concept-builder | 143 | ${CLAUDE_PLUGIN_ROOT}/agents/concept-builder.md를 읽고 역할을 숙지하세요. | {{NS_ROOT}}/agents/concept-builder.md를 읽고 역할을 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| concept-builder | 144 | ${CLAUDE_PLUGIN_ROOT}/skills/bootstrap/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | {{NS_ROOT}}/skills/bootstrap/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| concept-builder | 145 | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | {{NS_ROOT}}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| concept-builder | 148 | ★ 자동 리서치 결과 (존재하는 파일만 Read): | ★ 자동 리서치 결과 (존재하는 파일만 읽기): | 도구 표기 (Read -> 읽기, P1 규칙 tool-names와 같은 뜻) |
| concept-builder | 157 | 작성 완료 후 다음 정보를 SendMessage하세요: | 작성 완료 후 다음 정보를 핸드오프 파일에 쓰세요: | 통신 지시 (메시지 -> 핸드오프 파일) |
| concept-builder | 158 | - character-architect에게: (1)주인공 핵심 설정 (2)전문 분야 특성 (3)서사 기점 (4)세계관의 사회 구조 | - character-architect에게 (_workspace/_handoff/concept-builder__character-architect.md): (1)주인공 핵심 설정 (2)전문 분야 특성 (3)서사 기점 (4)세계관의 사회 구조 | 통신 지시 (받는 쪽 핸드오프 파일 경로만 추가, 전달 항목 그대로) |
| concept-builder | 159 | - plot-hook-engineer에게: (1)핵심 역량 모듈 요약 (2)유료 전환 전략 (3)50화 단위 아크 골격 (4)스케일 확대 로드맵 | - plot-hook-engineer에게 (_workspace/_handoff/concept-builder__plot-hook-engineer.md): (1)핵심 역량 모듈 요약 (2)유료 전환 전략 (3)50화 단위 아크 골격 (4)스케일 확대 로드맵 | 통신 지시 (받는 쪽 핸드오프 파일 경로만 추가, 전달 항목 그대로) |
| character-architect | 165 | ${CLAUDE_PLUGIN_ROOT}/agents/character-architect.md를 읽고 역할을 숙지하세요. | {{NS_ROOT}}/agents/character-architect.md를 읽고 역할을 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| character-architect | 166 | ${CLAUDE_PLUGIN_ROOT}/skills/character/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | {{NS_ROOT}}/skills/character/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| character-architect | 167 | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | {{NS_ROOT}}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| character-architect | 169 | ★ 자동 리서치 결과 (존재하는 파일만 Read): | ★ 자동 리서치 결과 (존재하는 파일만 읽기): | 도구 표기 (Read -> 읽기, P1 규칙 tool-names와 같은 뜻) |
| character-architect | 174 | concept-builder로부터 SendMessage를 수신하면, | concept-builder의 핸드오프 파일(_workspace/_handoff/concept-builder__character-architect.md)을 읽고, | 통신 지시 (메시지 -> 핸드오프 파일) |
| character-architect | 175 | _workspace/01_concept-builder_bootstrap.md를 Read하여 전체 부트스트랩을 숙지한 뒤 | _workspace/01_concept-builder_bootstrap.md를 읽어 전체 부트스트랩을 숙지한 뒤 | 도구 표기 (Read -> 읽기, P1 규칙 tool-names와 같은 뜻) |
| character-architect | 178 | 작성 완료 후 plot-hook-engineer에게 다음을 SendMessage하세요: | 작성 완료 후 plot-hook-engineer에게 다음을 핸드오프 파일(_workspace/_handoff/character-architect__plot-hook-engineer.md)에 쓰세요: | 통신 지시 (메시지 -> 핸드오프 파일) |
| plot-hook-engineer | 185 | ${CLAUDE_PLUGIN_ROOT}/agents/plot-hook-engineer.md를 읽고 역할을 숙지하세요. | {{NS_ROOT}}/agents/plot-hook-engineer.md를 읽고 역할을 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| plot-hook-engineer | 186 | ${CLAUDE_PLUGIN_ROOT}/skills/plot-hook/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | {{NS_ROOT}}/skills/plot-hook/SKILL.md를 읽고 작업 절차와 출력 템플릿을 따르세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| plot-hook-engineer | 187 | ${CLAUDE_PLUGIN_ROOT}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | {{NS_ROOT}}/skills/design/references/genre-dna-framework.md를 읽고 장르 DNA 프레임워크를 숙지하세요. | 경로 변수 (P1 규칙 ns-root와 같은 치환) |
| plot-hook-engineer | 189 | ★ 자동 리서치 결과 (존재하는 파일만 Read): | ★ 자동 리서치 결과 (존재하는 파일만 읽기): | 도구 표기 (Read -> 읽기, P1 규칙 tool-names와 같은 뜻) |
| plot-hook-engineer | 194 | concept-builder와 character-architect 양쪽에서 SendMessage를 모두 수신하면, | concept-builder와 character-architect 양쪽의 핸드오프 파일(_workspace/_handoff/concept-builder__plot-hook-engineer.md, _workspace/_handoff/character-architect__plot-hook-engineer.md)을 모두 읽고, | 통신 지시 (메시지 -> 핸드오프 파일) |
| plot-hook-engineer | 196 | Read하여 전체 내용을 숙지한 뒤 큰 설계 플롯/훅 가이드를 작성하세요. | 읽어 전체 내용을 숙지한 뒤 큰 설계 플롯/훅 가이드를 작성하세요. | 도구 표기 (Read -> 읽기, P1 규칙 tool-names와 같은 뜻) |

판정 (2026-11-21): 통과. "검토 필요" 행 없음.
