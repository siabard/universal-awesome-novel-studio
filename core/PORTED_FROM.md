<!-- 생성 파일이다. 직접 편집하지 않는다. 저장소 루트에서 `node tools/ns.ts port`로 다시 만든다. -->

# PORTED_FROM

`core/`는 원본 서브모듈에서 `node tools/ns.ts port`로 생성한 호스트 중립 정본이다.
이 디렉토리의 파일을 직접 고치면 아래 해시와 달라져 검사(`port --dry-run`, `ns check`)에서 실패한다.

## 원본

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/MJbae/awesome-novel-studio |
| 경로 | `upstream/awesome-novel-studio` |
| 커밋 | `bb720652a3ef0aadebe731309a4bc8d21a686aa4` |
| 커밋 시각 | 2026-04-14T19:14:32+09:00 |
| 원본 버전 | 1.1.0 |
| 포크 버전 | 0.2.0 |

## 적용 규칙

| 순서 | 규칙 | 설명 | 적용 횟수 |
|---|---|---|---|
| 1 | `ns-root` | 원본 플러그인 경로 변수를 `{{NS_ROOT}}`로 바꾼다 | 51 |
| 2 | `cross-skill-ref` | 스킬 안의 상대참조 `references/<file>`를 `{{NS_ROOT}}/skills/<skill>/references/<file>`로 바꾼다 | 6 |
| 3 | `tool-names` | 호스트 도구 이름 지시어를 능력 용어(protocol/capabilities.md)로 바꾼다 (구문 표) | 56 |
| 4 | `writing-rules` | 집필 규칙 파일 기본값을 `WRITING_RULES.md`로 바꾸고 기본값 정의 줄에 폴백 문구를 넣는다 (ADR-0007) | 20 |
| 5 | `command-prefix` | 명령 표기에 `ns-` 접두사를 붙인다 (경로와 일반 텍스트 제외) | 49 |

## 구조 변환

`ns-invoke` 블록 18개, 역할 호출 23개.

| 순서 | 변환 | 설명 | 적용 횟수 |
|---|---|---|---|
| 1 | `agent-call` | 원본 역할 호출(형식 A, B1, B2)을 ns-invoke 블록으로 바꾼다. 수는 바꾼 역할 수 | 18 |
| 2 | `call-phrase` | 호출 블록 주변의 호출 방식 문구를 중립 문구로 바꾼다 (호출 문구 표) | 4 |

## 오버레이

원본 구간을 손으로 쓴 본문으로 바꾼 곳이다. 앵커와 본문은 `port/overlays/<대상>/<ID>.md`, 해시는 원본(서브모듈) 구간의 sha256이다.
구간은 원본 파일의 줄 범위다 (앵커 원문은 이 파일에 옮기지 않는다. 원본 표현이 금지 토큰을 포함할 수 있기 때문이다).

| 오버레이 | 대상 | 구간 | 작업 | 원본 구간 sha256 | 사유 |
|---|---|---|---|---|---|
| `OV-01` | `skills/design-big/SKILL.md` | 제목 구간 원본 10 ~ 10행 | P2-T07 | `2177b49e167d7e6b97daa2289b2b2f5d24205179f8896ce82bd0368c5fa10dac` | 팀 실행 모드 선언을 서브에이전트 순차 실행과 파일 블랙보드로 바꾼다. 팀 기능은 모든 호스트에서 쓰지 않는다 (ADR-0003). 제목도 바꾼다 |
| `OV-02` | `skills/design-big/SKILL.md` | 제목 구간 원본 12 ~ 20행 | P2-T07 | `ddde2766b19903bc0981b80fa30bc42c4abd6de0ff4c75048cb69e3a275a5bb6` | 표의 팀원 열 이름을 에이전트로, 팀 구성 언급을 설계 역할 호출로 바꾼다. 에이전트 파일 경로와 출력은 그대로 |
| `OV-03` | `skills/design-big/SKILL.md` | 제목 구간 원본 131 ~ 212행 | P2-T07 | `5039d9ecd5626b719bb9c91e6439a239663c05df3897165e1e2200d19e7aebd3` | 팀 생성과 작업 등록을 의존 순서의 순차 ns-invoke 그룹 3개로 바꾼다. 팀원 프롬프트는 통신 지시(메시지 전송·수신 -> 핸드오프 파일 쓰기·읽기)와 도구 표기만 바꾸고 나머지 줄은 그대로 옮긴다 (Q5, specs/audit/overlay-review-design.md). 제목도 바꾼다 |
| `OV-04` | `skills/design-big/SKILL.md` | 제목 구간 원본 214 ~ 241행 | P2-T07 | `14e8d6476bec9f71e7cb4380d17dcd8d2a0a7c4b48566867feef2275fc114492` | 메시지 핸드오프와 작업 조회·유휴 알림 모니터링을 핸드오프 파일과 그룹 상태 파일로 바꾼다. 조정 요청은 핸드오프 파일의 조정 요청 절로 남기고 Phase 4에서 처리한다 (Q6) |
| `OV-05` | `skills/design-big/SKILL.md` | 제목 구간 원본 243 ~ 276행 | P2-T07 | `fba2aa4bc7e2af9f42bb7080d09ab319f9a50fbaffa5a7e3ee8e61ebc5e7f148` | 작업 조회 대기, 종료 메시지, 팀 해산(1, 5, 6번)을 그룹 상태 확인과 상태 파일 마감으로 바꾸고 조정 요청 처리를 더한다 (Q6). 2번은 도구 표기만 바꾼다. 일관성 체크리스트, 복사 표, 경로 일관성 원칙, 7·8번은 그대로 |
| `OV-06` | `skills/design-big/SKILL.md` | 블록 원본 383 ~ 383행 | P2-T07 | `2e71e6fc5edd7fcbcdd3108f27f67f16a41aeb59296c8e2f6d4a4a560f51a50f` | 흐름도의 팀 생성 줄만 설계 그룹 순차 실행으로 바꾼다 |
| `OV-07` | `skills/design-big/SKILL.md` | 블록 원본 413 ~ 413행 | P2-T07 | `5eee0c8337cf7267036eeb3963cefdecf633d661ac31ff36ba84971fa1743722` | 유휴 알림과 메시지 상태 확인을 출력 파일 확인으로 바꾼다. 재시도 횟수(1회)는 그대로 |
| `OV-08` | `skills/design-small/SKILL.md` | 제목 구간 원본 10 ~ 10행 | P2-T08 | `2177b49e167d7e6b97daa2289b2b2f5d24205179f8896ce82bd0368c5fa10dac` | 팀 실행 모드 선언을 서브에이전트 순차 실행과 파일 블랙보드로 바꾼다 (ADR-0003). 제목도 바꾼다 |
| `OV-09` | `skills/design-small/SKILL.md` | 제목 구간 원본 12 ~ 19행 | P2-T08 | `c0b7af8ea469da24fcebf5c6922da7d9fdb2c434654ff4ff61261d0e9d9161f9` | 표의 팀원 열 이름을 에이전트로, 팀 구성 언급을 설계 역할 호출로 바꾼다. 에이전트 파일 경로와 출력은 그대로 |
| `OV-10` | `skills/design-small/SKILL.md` | 제목 구간 원본 32 ~ 35행 | P2-T08 | `b87d1846d9c56a4b9cac3b119cdfab390a1e897affba3d2c09edfc2455884a4f` | 특정 호스트의 설정 디렉토리와 권한 규칙 문법을 뺀 중립 안내로 바꾼다. 반복 승인 방지라는 원 의도는 보존하고 호스트별 설정은 호스트 가이드로 넘긴다 (D24) |
| `OV-11` | `skills/design-small/SKILL.md` | 제목 구간 원본 91 ~ 97행 | P2-T08 | `151259093da49d3dd7a63ab2b72f079fea6ca1add47d9ba45d31e7e23ece37d7` | 팀 생성 전 안전 점검(남은 팀 해산)을 그룹 상태 파일 점검과 재개 규칙으로 바꾼다 (D19). 제목도 바꾼다 |
| `OV-12` | `skills/design-small/SKILL.md` | 제목 구간 원본 99 ~ 203행 | P2-T08 | `e9f78d579aa6837a60c78f472082f17b17a9565f78d893ef32a2e01c9ebaaa9c` | 리더 사전 로드(프롬프트에 붙여 넣기)를 컨텍스트 파일로 바꾸고(Q7), 팀 생성과 작업 등록을 순차 ns-invoke 그룹 2개와 실행 순서 표로 바꾼다. 팀원 프롬프트는 사전 로드 표현, 완료 보고·핸드오프 수신 지시, 도구 표기만 바꾸고 나머지 줄은 그대로 옮긴다 (specs/audit/overlay-review-design.md). 사전 로드 항목과 리서치 미완료 표시 규칙은 그대로. 제목도 바꾼다 |
| `OV-13` | `skills/design-small/SKILL.md` | 제목 구간 원본 205 ~ 242행 | P2-T08 | `43960a7b89c30e7e297a810fd36ea26e41559d515aacff9c16e84eff752862ea` | 60초 대기 폴링과 리더 메시지 중계를 그룹 완료 판정과 오케스트레이터 핸드오프 파일로 바꾼다. 핵심 요약 3항목, 모순 발견 시 절, 산출물 표는 그대로 |
| `OV-14` | `skills/design-small/SKILL.md` | 제목 구간 원본 244 ~ 315행 | P2-T08 | `8456b36a85f086a43d18ebd499bf61ecfaabec69ffdc82849c15082faca51abf` | 종료 메시지와 팀 해산·해산 실패 처리(5, 6번)를 그룹 상태 파일 마감으로 바꾸고 조정 요청 처리를 더한다 (Q6). 1번과 4번의 읽기는 도구 표기만 바꾼다. 체크리스트, 복사 표, novel-config.md 자동 업데이트 a ~ c, 7·8번은 그대로 |
| `OV-15` | `skills/design-small/SKILL.md` | 블록 원본 360 ~ 360행 | P2-T08 | `20b57eb3632b5e39de77bc26047374188f901b62c1ebd1851384844e8dfc79c1` | 흐름도의 팀 생성 줄만 컨텍스트 파일과 설계 그룹 순차 실행으로 바꾼다 |
| `OV-16` | `agents/concept-builder.md` | 제목 구간 원본 34 ~ 37행 | P2-T07 | `33e66569f9997bf06ab7531a4e6227dad553c10e788529f32b17684f31df27a5` | 넘길 항목(누구에게 무엇을)은 그대로 두고 전달 수단만 메시지에서 핸드오프 파일로 바꾼다 (D23, audit F-02). 제목도 바꾼다 |
| `OV-17` | `agents/character-architect.md` | 제목 구간 원본 36 ~ 40행 | P2-T07 | `faad82da78ba8b959c29f77f13fc5ffe851238e27abc62193b7b67d0405565c7` | 넘길 항목(누구에게 무엇을)은 그대로 두고 전달 수단만 메시지에서 핸드오프 파일로 바꾼다 (D23, audit F-02). 제목도 바꾼다. 브로드캐스트는 관련 역할 앞 핸드오프 파일 작성으로 바꾼다 |
| `OV-18` | `agents/plot-hook-engineer.md` | 제목 구간 원본 38 ~ 42행 | P2-T07 | `e15475830e5dac847a89b2ce9940e735e675c2695e5deaf3c4ba82fd53142ae7` | 넘길 항목(누구에게 무엇을)은 그대로 두고 전달 수단만 메시지에서 핸드오프 파일로 바꾼다 (D23, audit F-02). 제목도 바꾼다. 알림은 관련 역할 앞 핸드오프 파일 작성으로 바꾼다 |
| `OV-19` | `agents/domain-researcher.md` | 제목 구간 원본 206 ~ 212행 | P2-T07 | `b23612ffe372b5b626d48bfecbf2c4a922376f3e4cbe7dd062b7fffbb1313b51` | 리서치 요청 수단을 메시지에서 오케스트레이터의 ns-invoke 호출로 바꾼다. 결과 제공 대상 목록은 그대로 |
| `OV-20` | `agents/domain-researcher.md` | 제목 구간 원본 185 ~ 192행 | P2-T09 | `9f75156803d9cd8555f6292e7a14a40ee0ec9d0811755576e8a7459ab87fc216` | 검색·조회 도구 이름을 능력 용어로 바꾸고 리서치 모드(웹 조회가 없는 호스트의 스니펫 진행)를 연결한다 (ADR-0006, H-06). 범위 확정·교차 검증·구조화·저장 단계는 그대로 |
| `OV-21` | `agents/domain-researcher.md` | 제목 구간 원본 199 ~ 204행 | P2-T09 | `22c6dbbe911d74bd8436cf574d9c64b2d6f8a61fa333ec9170b9eead33cda35b` | 조회 실패 줄의 도구 이름만 능력 용어로 바꾼다. 나머지 줄은 그대로 |
| `OV-22` | `skills/design/references/genre-dna-framework.md` | 제목 구간 원본 268 ~ 273행 | P2-T09 | `6f263a9176b38149a4993262b1d8666b7321af14d5efff3ae269bf6d70da1bd6` | 검색 도구 이름을 능력 용어로 바꾸고 리서치 폴백 절차를 연결한다 (ADR-0006). 2 ~ 5단계는 그대로 |
| `OV-23` | `skills/create/SKILL.md` | 블록 원본 157 ~ 162행 | P2-T06 | `68d92fa4cc064d5a3e5ae200b650c80febd5aa8bfb7fc06024f24ffbbc0ffac9` | 비동기 실행과 완료 알림 대기, 출력 조회 도구 금지는 특정 호스트의 호출 방식이다. 병렬 의도는 아래 ns-invoke 블록의 mode: parallel이 담고, 다음 단계 진행 조건을 출력 파일과 그룹 상태로 바꾼다. 호스트와 무관한 sleep 폴링 금지와 그 이유는 보존한다 (audit F-05, D-072 ~ D-076) |

## 금지 토큰 유예 현황

아직 변환하지 않은 금지 토큰의 담당 작업별 개수다 (`port/deferred-tokens.json`).

유예 없음. 남은 금지 토큰이 없으면 유예 목록 파일을 두지 않는다 (P2 Exit에서 삭제).

## 파일 해시 (sha256)

파일 38개.

| 파일 | sha256 |
|---|---|
| `agents/alive-enhancer.md` | `904bee2ef5257d4b0610f9266aa94ba3a15c271d90e1f9d25f0fee46740b8d81` |
| `agents/character-architect.md` | `59507625ef13e9eb35b50c18183d0bc07f3e7c2b46fe808e1eff0bf8dd1d159a` |
| `agents/character-sculptor.md` | `571cc48529fb673aa14fc77196e23730dd2f23bd7ec59895f4c7fab17e234492` |
| `agents/concept-builder.md` | `19f512b1402a078ab238676a852704026914222d15096cf41fb02e80a6c6f09e` |
| `agents/continuity-bridge.md` | `35d3c066ce749d7fae3d037b907908ed3b150f6c42790373ea822f9bf266a2eb` |
| `agents/domain-researcher.md` | `3dc088d3fba6f6ff28ce8bcb7fbef358376ca571d9aa8e8c8e481e9ac245d1c4` |
| `agents/episode-architect.md` | `1aeae63d76244dec222bdb5d77a39a0735d7dbed0d1863c6e441ba41ceb69810` |
| `agents/episode-creator.md` | `31dbbc8c58f43d89cd52dc371255b9594b6033106b0e07c5325a19c594527b3b` |
| `agents/episode-rewriter.md` | `574c1abfe0b10cdb442123409857dd0964c4eb5cad2cf616ee34c8831917b950` |
| `agents/platform-optimizer.md` | `2b0b99265ff0a1174e067d89445ea9e2aec695f8626ed1398c064deff2f2f2eb` |
| `agents/plot-hook-engineer.md` | `df676eb90308120e22d3f3b7710da290425eae590b6a1f475e4894644bad30d0` |
| `agents/proposal-generator.md` | `fb78800352f4890a68d6929eebc2477a879603a7c4fb44279d0c0ca6b59f3ca1` |
| `agents/quality-verifier.md` | `e0ab6e30f38c2fb82aa24e174c78dfd92ece4c231f81b4c4b8862753f9297470` |
| `agents/revision-analyst.md` | `07af0383a86e9d759d35854107da6ae01046154f1b09030dbd3a26d8f4918b76` |
| `agents/revision-executor.md` | `4fe5e005aea530883b8974acdbf44a0cc86b8cdfcda5bae7fdddd9adca610fdf` |
| `agents/revision-reviewer.md` | `4667c1e7ae9fc390d33cce77b1f5350ed563d682fead517305a3388c3e748a47` |
| `agents/rule-checker.md` | `58a021921ece13ef7f971ff51ee18dd0614865d875539680874c707ad0a08171` |
| `agents/story-analyst.md` | `c2aaccee52e83d46d5cf88aedcbb6ccea4f0b331609d9c6eeee414c3e683a653` |
| `skills/bootstrap/SKILL.md` | `32a4c18e984ea8e26e4651c442abe6fbe30f6aceeb1abd6aaaf9c0a2c272ffd7` |
| `skills/character/SKILL.md` | `c0ad0008ea5c85a218e87d90b6e84c539c6e578887e8eaea3e05f2ab1a9fe275` |
| `skills/create/SKILL.md` | `c200e09f28110e724ab36ae1c59e822c74c3dce77a69772d0595ff2c6178d37d` |
| `skills/create/references/creation-principles.md` | `b878c8a84df0ae6be9f7f294e3398955783c7c07724e0e40f444631674d2a092` |
| `skills/design-big/SKILL.md` | `d847c19c8910c60ad0f0a4bb7433d7e476a4af7f46ce093d9c3b04f52f14c641` |
| `skills/design-small/SKILL.md` | `405a429969aba075ce13d81bc647e30530c253feeb2779e3b1dec8f02d4c4449` |
| `skills/design/SKILL.md` | `232f3acdeace9920193d92bd91d39e5563ae122a4df0752723d73c16ee179dcf` |
| `skills/design/references/genre-dna-framework.md` | `cd056a9a5ba27bf85315bcba500086a39b35ebde185a71b25d68460d3ad15320` |
| `skills/plot-hook/SKILL.md` | `359efb51bb3924021a0447d9dbc133f111a13ae1c5d06e7463e4bc30d7c0740b` |
| `skills/polish/SKILL.md` | `883ef70296185c1d773e626a56dcb2a649fb353c38e012593ffd6e53bc41a818` |
| `skills/polish/references/12-axes.md` | `c97df61dd9d088d6e65f069da3b5dec5188a3f0bcf614b9f78e689a2a73ab9f8` |
| `skills/polish/references/design-document-map.md` | `fd8e8550f68ceb03b60d05ccd78ce849c9122617641c2597c9ab025bc132003c` |
| `skills/polish/references/numeric-source-priority.md` | `e1e11f1b8b9a2e52baee3e0c395a7db6fdaf285d85ff27bb5c7fdcf5fc60eb18` |
| `skills/polish/references/project-config-template.md` | `c4e6077d4a7dfd920cecac546c190b11d03f7e26e0bb90b19dbc8e7c72d9ab9b` |
| `skills/propose/SKILL.md` | `1c4bb921bc729dbd04cfe05938fb9d378487438abbc274d991995e5d3a2133ce` |
| `skills/rewrite/SKILL.md` | `215fb433d06d2e872235631aaff1ef46a397702946ad1b0ada73aea26836a904` |
| `skills/rewrite/references/character-dialogue-dna.md` | `dca2b96d815fcee3c18034dc65859a4023e0787b00441dc17b42db08f4b5fabe` |
| `skills/rewrite/references/character-embodiment-rubric.md` | `3b8d968616b1002518fe5726dd01da2a331ea3faf3f7599fb9e5208b2255c491` |
| `skills/rewrite/references/design-document-map.md` | `c8dfe5daec887e85512e8e694446dc623c9af42ae20400ee0f61b6f32efaad8c` |
| `skills/rewrite/references/rewrite-quality-criteria.md` | `b70560cda38a9d6219672efa0b87d9190be12179c5ea75650ecb6be97e3a77b1` |
