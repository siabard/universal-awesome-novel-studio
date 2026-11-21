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

없음

## 오버레이

없음

## 금지 토큰 유예 현황

아직 변환하지 않은 금지 토큰의 담당 작업별 개수다 (`port/deferred-tokens.json`).

| 담당 작업 | 개수 |
|---|---|
| P1-T05 | 31 |
| P1-T06 | 69 |
| P1-T08 | 49 |
| P2-T06 | 31 |
| P2-T07 | 53 |
| P2-T08 | 58 |
| P2-T09 | 9 |
| 합계 | 300 |

## 파일 해시 (sha256)

파일 38개.

| 파일 | sha256 |
|---|---|
| `agents/alive-enhancer.md` | `47d2a03444d0058c5ef667190d9fad18237de5f130c53ea65fe0f8a26e4b56ae` |
| `agents/character-architect.md` | `0c9047c59445f08fda6c2da3c6700e51bac4a563c70dbadf65bd74e0366a38f1` |
| `agents/character-sculptor.md` | `c2fbd7df2b772b56e0f5bc3e60f2f2b0060b3e1a09a4adc3f3868e77fefb5ae8` |
| `agents/concept-builder.md` | `b79897c29f5b1f7b0ec39f7e20facfc1dd2ba74829275aec07546abd2ea59c52` |
| `agents/continuity-bridge.md` | `35d3c066ce749d7fae3d037b907908ed3b150f6c42790373ea822f9bf266a2eb` |
| `agents/domain-researcher.md` | `8ce83286e3cb5ec68cefdf9b176c52b06170bae89f87c4b771ed2c29f62b6895` |
| `agents/episode-architect.md` | `afb5f9e29f12b60688cfa063623f77a3ca736900a1548b02a249fb2e3339cf7e` |
| `agents/episode-creator.md` | `e6e52e2358e81e2096d4d09b5be2fdcf6ea87a05989c30f6012214e17d88c6b8` |
| `agents/episode-rewriter.md` | `50c0bdbf9b95260d1deebcd149a8ff1581b914998ef5a2d57bb7056bf996c3bc` |
| `agents/platform-optimizer.md` | `51802dcc4def9e274bbd9829023e78cfbaf1a4c5843a8a4b439b164b17d14746` |
| `agents/plot-hook-engineer.md` | `2a3f0e6f37af9762361150901455177d023ec641f60f7e290e76eacc2235f05d` |
| `agents/proposal-generator.md` | `fb78800352f4890a68d6929eebc2477a879603a7c4fb44279d0c0ca6b59f3ca1` |
| `agents/quality-verifier.md` | `edeff38b4b07ad7b8bb450f3bd4b1b82843e0312267e17ee6a33e384c55c630f` |
| `agents/revision-analyst.md` | `53e4b1346e81e5f1f8d265a3763153417000b66dbad7b40402c6ec704c93d6b4` |
| `agents/revision-executor.md` | `c4069f32207a178efb002319220e3fca9b1180dc66e104a2949937ebdaf9200f` |
| `agents/revision-reviewer.md` | `b556c634ef340f8abe282635b584ed681de462d28bca53b34e26e77d68e06cf5` |
| `agents/rule-checker.md` | `a8ecd519be8e7a9fba2f7a57ddedb9fcb464a9045b82bcbd96d95e6e5361924e` |
| `agents/story-analyst.md` | `9aed2719e39a4adaef474fa63dda21b4940dd6e8333d645966309f124826298d` |
| `skills/bootstrap/SKILL.md` | `1bca7f0f0fbfad3b12cffb3f860902fd82e57240e5129b38adb01b3f17df4d97` |
| `skills/character/SKILL.md` | `0e7fe8caf463385f553bc0aad22abb4a917d949dd1eb30c5f968a15e19b57a3f` |
| `skills/create/SKILL.md` | `e8a9b37ccf6386ae656459b2f8a88b2e0cd0faa05d6521aba3a45deaef3bf972` |
| `skills/create/references/creation-principles.md` | `b878c8a84df0ae6be9f7f294e3398955783c7c07724e0e40f444631674d2a092` |
| `skills/design-big/SKILL.md` | `453d715cdc642cd442f2410c9b3b6cc4c32fcd054b13efb654e4dbd9899c6571` |
| `skills/design-small/SKILL.md` | `d55d5983fc3c8a289eca23c376fe07db2d5f082dd9f8ebc9cd2c10b8568c1714` |
| `skills/design/SKILL.md` | `0446c6f8a3f900b87375eb7ce6e6154dd9a6af124625d4e7e5e766ce8080fa91` |
| `skills/design/references/genre-dna-framework.md` | `706713711634b05d7dd7a08071979e8cb483cd35bad21577edb6f389276286de` |
| `skills/plot-hook/SKILL.md` | `b1654e699fd48d633feae2fd37917a0886daf272daee02454073249dfd509dc6` |
| `skills/polish/SKILL.md` | `a97b742dda17f5356b50f0ccb6efdbd82df39013138083ad956a38deb789384b` |
| `skills/polish/references/12-axes.md` | `44f696832950ffcd26ed54c58506c9c4f7358354ac85ddfa8d178c32eb0da488` |
| `skills/polish/references/design-document-map.md` | `2a1d843fa2de527b94cab277cad10a9af560bf619f9355720131e1b99f7a7280` |
| `skills/polish/references/numeric-source-priority.md` | `e1e11f1b8b9a2e52baee3e0c395a7db6fdaf285d85ff27bb5c7fdcf5fc60eb18` |
| `skills/polish/references/project-config-template.md` | `bad54ec5174ec5ecc18e40150a16e09d2d0743681b7b2b5a4f76f27ab8d2423f` |
| `skills/propose/SKILL.md` | `a39afdc50b548a10fbe77f73ff7fe9e409a9c6a63785e32bf2cabebd1a3d8c62` |
| `skills/rewrite/SKILL.md` | `e7c82d22433da0ea589dfa2c2b084e4a04fa25a1bf2a1c59fb5bbdeba5ad999b` |
| `skills/rewrite/references/character-dialogue-dna.md` | `dca2b96d815fcee3c18034dc65859a4023e0787b00441dc17b42db08f4b5fabe` |
| `skills/rewrite/references/character-embodiment-rubric.md` | `3b8d968616b1002518fe5726dd01da2a331ea3faf3f7599fb9e5208b2255c491` |
| `skills/rewrite/references/design-document-map.md` | `24008d54bfccd43b726874c4cfe0e428a0a7732bdafa7ee8d0b87ef1e20950c4` |
| `skills/rewrite/references/rewrite-quality-criteria.md` | `e3cada6fe2e1dcd07f5d991257626145c5a610d4be70fc9ef2d48bbe225af358` |
