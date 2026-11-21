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
| 포크 버전 | 0.0.0 |

## 적용 규칙

| 순서 | 규칙 | 설명 | 적용 횟수 |
|---|---|---|---|
| 1 | `ns-root` | 원본 플러그인 경로 변수를 `{{NS_ROOT}}`로 바꾼다 | 51 |
| 2 | `cross-skill-ref` | 스킬 안의 상대참조 `references/<file>`를 `{{NS_ROOT}}/skills/<skill>/references/<file>`로 바꾼다 | 6 |
| 3 | `tool-names` | 호스트 도구 이름 지시어를 능력 용어(protocol/capabilities.md)로 바꾼다 (구문 표) | 53 |
| 4 | `writing-rules` | 집필 규칙 파일 기본값을 `WRITING_RULES.md`로 바꾸고 기본값 정의 줄에 폴백 문구를 넣는다 (ADR-0007) | 20 |
| 5 | `command-prefix` | 명령 표기에 `ns-` 접두사를 붙인다 (경로와 일반 텍스트 제외) | 49 |

## 구조 변환

`ns-invoke` 블록 11개, 역할 호출 16개.

| 순서 | 변환 | 설명 | 적용 횟수 |
|---|---|---|---|
| 1 | `agent-call` | 원본 역할 호출(형식 A, B1, B2)을 ns-invoke 블록으로 바꾼다. 수는 바꾼 역할 수 | 16 |
| 2 | `call-phrase` | 호출 블록 주변의 호출 방식 문구를 중립 문구로 바꾼다 (호출 문구 표) | 4 |

## 오버레이

원본 구간을 손으로 쓴 본문으로 바꾼 곳이다. 앵커와 본문은 `port/overlays/<대상>/<ID>.md`, 해시는 원본(서브모듈) 구간의 sha256이다.
구간은 원본 파일의 줄 범위다 (앵커 원문은 이 파일에 옮기지 않는다. 원본 표현이 금지 토큰을 포함할 수 있기 때문이다).

| 오버레이 | 대상 | 구간 | 작업 | 원본 구간 sha256 | 사유 |
|---|---|---|---|---|---|
| `OV-23` | `skills/create/SKILL.md` | 블록 원본 157 ~ 162행 | P2-T06 | `68d92fa4cc064d5a3e5ae200b650c80febd5aa8bfb7fc06024f24ffbbc0ffac9` | 비동기 실행과 완료 알림 대기, 출력 조회 도구 금지는 특정 호스트의 호출 방식이다. 병렬 의도는 아래 ns-invoke 블록의 mode: parallel이 담고, 다음 단계 진행 조건을 출력 파일과 그룹 상태로 바꾼다. 호스트와 무관한 sleep 폴링 금지와 그 이유는 보존한다 (audit F-05, D-072 ~ D-076) |

## 금지 토큰 유예 현황

아직 변환하지 않은 금지 토큰의 담당 작업별 개수다 (`port/deferred-tokens.json`).

| 담당 작업 | 개수 |
|---|---|
| P2-T07 | 41 |
| P2-T08 | 50 |
| P2-T09 | 9 |
| 합계 | 100 |

## 파일 해시 (sha256)

파일 38개.

| 파일 | sha256 |
|---|---|
| `agents/alive-enhancer.md` | `904bee2ef5257d4b0610f9266aa94ba3a15c271d90e1f9d25f0fee46740b8d81` |
| `agents/character-architect.md` | `0c9047c59445f08fda6c2da3c6700e51bac4a563c70dbadf65bd74e0366a38f1` |
| `agents/character-sculptor.md` | `571cc48529fb673aa14fc77196e23730dd2f23bd7ec59895f4c7fab17e234492` |
| `agents/concept-builder.md` | `b79897c29f5b1f7b0ec39f7e20facfc1dd2ba74829275aec07546abd2ea59c52` |
| `agents/continuity-bridge.md` | `35d3c066ce749d7fae3d037b907908ed3b150f6c42790373ea822f9bf266a2eb` |
| `agents/domain-researcher.md` | `f409e24392adf2127242e45fd415405cf07ee23cddd81fa6fab41c2260c4bda6` |
| `agents/episode-architect.md` | `1aeae63d76244dec222bdb5d77a39a0735d7dbed0d1863c6e441ba41ceb69810` |
| `agents/episode-creator.md` | `31dbbc8c58f43d89cd52dc371255b9594b6033106b0e07c5325a19c594527b3b` |
| `agents/episode-rewriter.md` | `574c1abfe0b10cdb442123409857dd0964c4eb5cad2cf616ee34c8831917b950` |
| `agents/platform-optimizer.md` | `2b0b99265ff0a1174e067d89445ea9e2aec695f8626ed1398c064deff2f2f2eb` |
| `agents/plot-hook-engineer.md` | `2a3f0e6f37af9762361150901455177d023ec641f60f7e290e76eacc2235f05d` |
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
| `skills/design-big/SKILL.md` | `c1471003998e47ca744792719af0b987ca2861bb85d42ff8b8ac87d8106a54ae` |
| `skills/design-small/SKILL.md` | `cca3b8210e874fef32dd8deeba40cf905615ad2737eba6bae9fb5dad084ceee4` |
| `skills/design/SKILL.md` | `232f3acdeace9920193d92bd91d39e5563ae122a4df0752723d73c16ee179dcf` |
| `skills/design/references/genre-dna-framework.md` | `706713711634b05d7dd7a08071979e8cb483cd35bad21577edb6f389276286de` |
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
