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

## 오버레이

없음

## 금지 토큰 유예 현황

아직 변환하지 않은 금지 토큰의 담당 작업별 개수다 (`port/deferred-tokens.json`).

| 담당 작업 | 개수 |
|---|---|
| P1-T06 | 69 |
| P1-T08 | 49 |
| P2-T06 | 31 |
| P2-T07 | 41 |
| P2-T08 | 50 |
| P2-T09 | 9 |
| 합계 | 249 |

## 파일 해시 (sha256)

파일 38개.

| 파일 | sha256 |
|---|---|
| `agents/alive-enhancer.md` | `47d2a03444d0058c5ef667190d9fad18237de5f130c53ea65fe0f8a26e4b56ae` |
| `agents/character-architect.md` | `0c9047c59445f08fda6c2da3c6700e51bac4a563c70dbadf65bd74e0366a38f1` |
| `agents/character-sculptor.md` | `571cc48529fb673aa14fc77196e23730dd2f23bd7ec59895f4c7fab17e234492` |
| `agents/concept-builder.md` | `b79897c29f5b1f7b0ec39f7e20facfc1dd2ba74829275aec07546abd2ea59c52` |
| `agents/continuity-bridge.md` | `35d3c066ce749d7fae3d037b907908ed3b150f6c42790373ea822f9bf266a2eb` |
| `agents/domain-researcher.md` | `f409e24392adf2127242e45fd415405cf07ee23cddd81fa6fab41c2260c4bda6` |
| `agents/episode-architect.md` | `afb5f9e29f12b60688cfa063623f77a3ca736900a1548b02a249fb2e3339cf7e` |
| `agents/episode-creator.md` | `e6e52e2358e81e2096d4d09b5be2fdcf6ea87a05989c30f6012214e17d88c6b8` |
| `agents/episode-rewriter.md` | `95e3ddc7f8faa4ac317d5680770d04d1bd3052a1e7a022a85d81c4d8417c2194` |
| `agents/platform-optimizer.md` | `2b0b99265ff0a1174e067d89445ea9e2aec695f8626ed1398c064deff2f2f2eb` |
| `agents/plot-hook-engineer.md` | `2a3f0e6f37af9762361150901455177d023ec641f60f7e290e76eacc2235f05d` |
| `agents/proposal-generator.md` | `fb78800352f4890a68d6929eebc2477a879603a7c4fb44279d0c0ca6b59f3ca1` |
| `agents/quality-verifier.md` | `8f24f85d34a2ddc3f821fbb7b35bce934986ce4bc5de1643cfd7c7e8248c5add` |
| `agents/revision-analyst.md` | `53e4b1346e81e5f1f8d265a3763153417000b66dbad7b40402c6ec704c93d6b4` |
| `agents/revision-executor.md` | `3d9098143eee39aa7bdcbe655fcf57c51e928b02b2e3f7e7ef47e66d6924e67f` |
| `agents/revision-reviewer.md` | `4667c1e7ae9fc390d33cce77b1f5350ed563d682fead517305a3388c3e748a47` |
| `agents/rule-checker.md` | `79986a20a05656af7e31dc797b35430642cb9a7430958cc1587a64731eabd14e` |
| `agents/story-analyst.md` | `6d45df7f5ab1ca59b450646d1a451fb2aaae413595a518559e660e8c12e6cac1` |
| `skills/bootstrap/SKILL.md` | `32a4c18e984ea8e26e4651c442abe6fbe30f6aceeb1abd6aaaf9c0a2c272ffd7` |
| `skills/character/SKILL.md` | `c0ad0008ea5c85a218e87d90b6e84c539c6e578887e8eaea3e05f2ab1a9fe275` |
| `skills/create/SKILL.md` | `29d0aa7f84fe2e652d4a56d3cc1f31715115381e3b6e30e04968197b2f888080` |
| `skills/create/references/creation-principles.md` | `b878c8a84df0ae6be9f7f294e3398955783c7c07724e0e40f444631674d2a092` |
| `skills/design-big/SKILL.md` | `2c54a4893d60f6bbd9cc2b70fade504743accb0570525acc7f57021dbb39d17b` |
| `skills/design-small/SKILL.md` | `c7fba75a5b5908c81285a54cc869eeec6633dae9b42a462aa39ffdb668e3ba5c` |
| `skills/design/SKILL.md` | `232f3acdeace9920193d92bd91d39e5563ae122a4df0752723d73c16ee179dcf` |
| `skills/design/references/genre-dna-framework.md` | `706713711634b05d7dd7a08071979e8cb483cd35bad21577edb6f389276286de` |
| `skills/plot-hook/SKILL.md` | `359efb51bb3924021a0447d9dbc133f111a13ae1c5d06e7463e4bc30d7c0740b` |
| `skills/polish/SKILL.md` | `46f63ac2d79d6129b27a508f12c2b94e855120e7e67f5bd871691f3c3648ce44` |
| `skills/polish/references/12-axes.md` | `44f696832950ffcd26ed54c58506c9c4f7358354ac85ddfa8d178c32eb0da488` |
| `skills/polish/references/design-document-map.md` | `c4f17c30d7928ab4766a532face86afdefb786f7978d3176da12afcd3658201e` |
| `skills/polish/references/numeric-source-priority.md` | `e1e11f1b8b9a2e52baee3e0c395a7db6fdaf285d85ff27bb5c7fdcf5fc60eb18` |
| `skills/polish/references/project-config-template.md` | `bad54ec5174ec5ecc18e40150a16e09d2d0743681b7b2b5a4f76f27ab8d2423f` |
| `skills/propose/SKILL.md` | `675deb6d3715675fdeed454650823a0184b146eaef94d61ee6bff1eddb6e8d68` |
| `skills/rewrite/SKILL.md` | `07ff456c6232ce4a9c0503d3280ab1525e89da100904839f4c672e67763be36b` |
| `skills/rewrite/references/character-dialogue-dna.md` | `dca2b96d815fcee3c18034dc65859a4023e0787b00441dc17b42db08f4b5fabe` |
| `skills/rewrite/references/character-embodiment-rubric.md` | `3b8d968616b1002518fe5726dd01da2a331ea3faf3f7599fb9e5208b2255c491` |
| `skills/rewrite/references/design-document-map.md` | `188ab52b4d72316ab3f65f0cf5bd01fcbf01429b46daf4841f54949415ad3713` |
| `skills/rewrite/references/rewrite-quality-criteria.md` | `b70560cda38a9d6219672efa0b87d9190be12179c5ea75650ecb6be97e3a77b1` |
