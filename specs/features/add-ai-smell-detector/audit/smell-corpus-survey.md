# AI 원고 표본 조사

> 작업: S0-T03 · 명세: [requirements.md](../2026-12-11-phase-0-audit/requirements.md) 3.4, D4, D5, Q6 ~ Q9 · 대응표: [llm-smells-mapping.md](llm-smells-mapping.md)
> 측정일: 2026-12-11. 원고는 읽기만 했고 저장소에 복사하지 않았다(D4).

## 1. 측정 방법

| 항목 | 값 |
|---|---|
| OS | macOS 26.7.3 (Darwin 25.6.0, arm64) |
| grep | `/usr/bin/grep` — `grep (BSD grep, GNU compatible) 2.6.0-FreeBSD`. GNU grep(`ggrep`)은 없다 |
| 로캘 | `LC_ALL=en_US.UTF-8` (셸 기본값 `LANG=C`, `LC_CTYPE=en_US.UTF-8`) |
| 셈 명령 | `LC_ALL=en_US.UTF-8 /usr/bin/grep -cE '<패턴>' <원고>` — 일치 **줄** 수 (D5) |
| 대사 줄 셈 | `LC_ALL=en_US.UTF-8 /usr/bin/grep -cE '^["“].*(<패턴>)' <원고>` — 큰따옴표로 시작하는 줄 중 일치 줄 수 |
| 반복 | 원고 × 패턴마다 위 명령을 한 번씩 실행했다(Python `subprocess`로 같은 명령을 돌림). 원고 한 줄이 한 문단이다 |

- 패턴은 tech_stack 6.2의 부분집합만 쓴다. 한글 문자 범위(`[가-힣]`)와 문자 수 의존 수량자(`.{m,n}`)는 조사 패턴에서 쓰지 않았다. 단, `C-B7`은 참고용으로 `.{0,14}`를 썼다(로캘에 따라 결과가 다르다, S0-T04에서 다시 본다).
- JavaScript `RegExp` 일치 비교와 `LC_ALL=C` 비교는 S0-T04(plan 5.4)에서 확정 패턴에 대해 한다.

## 2. 표본

원고 파일 45개, sha256 기준 고유 원고 27개. 중복 파일은 처음 나온 파일만 집계했다.

| 실행 | 화 | 바이트 | 글자 | sha256 | 모델 | 중복 |
|---|---|---|---|---|---|---|
| `repo:_baseline/claude-code` | ep001.md | 14969 | 6735 | `d2df34eafec539e8470401a295985ef3c1549d09edbf4bc8540c9a756ce09e65` | claude-opus-5-5 medium |  |
| `repo:_baseline/claude-code` | ep002.md | 16528 | 7331 | `0fb98c558f0c229aa35705fb2e33d0219ac825b8bf97ecdea8a4bff03a3efeda` | claude-opus-5-5 medium |  |
| `repo:_baseline/claude-code` | ep003.md | 15800 | 6904 | `6dfa6c224f021c3daabc7cf8c82b8ddde87e7984120d94e51b680d3b70792e4d` | claude-opus-5-5 medium |  |
| `repo:_baseline/claude-code` | ep004.md | 14508 | 6324 | `e912a9bc7379d0f651e78d40cee5ae61261b5e8c9d65d0ce6243231bc7cfbb82` | claude-opus-5-5 medium |  |
| `repo:_baseline/claude-code` | ep005.md | 14928 | 6500 | `b38b9703c2c40af5e271a681078830896a93d93d16540ef79153151a4a69188f` | claude-opus-5-5 medium |  |
| `repo:tutorial-pi-L0` | ep001.md | 11970 | 5246 | `49e4a01601b97421f131359200d39a370ff18b28f8bdceaca9f37223e784b390` | anthropic/claude-opus-5-5 medium |  |
| `repo:tutorial-pi-L0` | ep002.md | 11521 | 5027 | `d9fdd6def041221951465a3a3000e01799609382c0ad238dbd63e2eb6bd80d53` | anthropic/claude-opus-5-5 medium |  |
| `repo:tutorial-pi-L0` | ep003.md | 12071 | 5251 | `a78ba54a805355b4d1840032464ee9c5c0164790c75b9f9bce7ad9c7c908712a` | anthropic/claude-opus-5-5 medium |  |
| `repo:tutorial-pi-L0` | ep004.md | 11493 | 4969 | `8c45569e7c0938c7ff1b6321e7f4299567cb51eefa1539462ef49e4eb42cc26f` | anthropic/claude-opus-5-5 medium |  |
| `repo:tutorial-pi-L0` | ep005.md | 11523 | 5005 | `99a72e58824922a306e15cc69477422616a9310475d6eeefafaff756d2c6d0ea` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:baseline-claude` | ep001.md | 14969 | 6735 | `d2df34eafec539e8470401a295985ef3c1549d09edbf4bc8540c9a756ce09e65` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep001.md |
| `sandbox:baseline-claude` | ep002.md | 16528 | 7331 | `0fb98c558f0c229aa35705fb2e33d0219ac825b8bf97ecdea8a4bff03a3efeda` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep002.md |
| `sandbox:baseline-claude` | ep003.md | 15800 | 6904 | `6dfa6c224f021c3daabc7cf8c82b8ddde87e7984120d94e51b680d3b70792e4d` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep003.md |
| `sandbox:baseline-claude` | ep004.md | 14508 | 6324 | `e912a9bc7379d0f651e78d40cee5ae61261b5e8c9d65d0ce6243231bc7cfbb82` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep004.md |
| `sandbox:baseline-claude` | ep005.md | 14928 | 6500 | `b38b9703c2c40af5e271a681078830896a93d93d16540ef79153151a4a69188f` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep005.md |
| `sandbox:p4/claude-code-L2` | ep001.md | 15526 | 6736 | `cc53f6cd1d0c46d277d7a29648280408f8bfe74f7150c809fd254b2438287e10` | claude-opus-5-5 medium |  |
| `sandbox:p4/claude-code-L2` | ep002.md | 17539 | 7692 | `9cb5da71b4d8a7b08302b392bc4ed95c37e3576f4321bbf4c33f61829b4b2050` | claude-opus-5-5 medium |  |
| `sandbox:p4/claude-code-L2` | ep003.md | 17701 | 7773 | `51323536870bcbfaa93472c94d7e146fcdabc1c129992162fc63276b1d06d03b` | claude-opus-5-5 medium |  |
| `sandbox:p4/claude-code-L2` | ep004.md | 18350 | 8000 | `1f0615771260dae9c8693013cc02c398d2b1a172318e8c208c03b41a0c0f6b92` | claude-opus-5-5 medium |  |
| `sandbox:p4/claude-code-L2` | ep005.md | 17594 | 7706 | `e7bfee990de6cabdd0db5dbca289dcbef0bd1c393ee79d7ee930fbaf0116899c` | claude-opus-5-5 medium |  |
| `sandbox:p4/claude-code-L2-reverify` | ep001.md | 17760 | 7866 | `861e40354cd69cb612b6939d4055d650e672325231db1aeafd8c8fcde706cb78` | claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L0` | ep001.md | 11970 | 5246 | `49e4a01601b97421f131359200d39a370ff18b28f8bdceaca9f37223e784b390` | anthropic/claude-opus-5-5 medium | = repo:tutorial-pi-L0/ep001.md |
| `sandbox:p4/pi-L0` | ep002.md | 11521 | 5027 | `d9fdd6def041221951465a3a3000e01799609382c0ad238dbd63e2eb6bd80d53` | anthropic/claude-opus-5-5 medium | = repo:tutorial-pi-L0/ep002.md |
| `sandbox:p4/pi-L0` | ep003.md | 12071 | 5251 | `a78ba54a805355b4d1840032464ee9c5c0164790c75b9f9bce7ad9c7c908712a` | anthropic/claude-opus-5-5 medium | = repo:tutorial-pi-L0/ep003.md |
| `sandbox:p4/pi-L0` | ep004.md | 11493 | 4969 | `8c45569e7c0938c7ff1b6321e7f4299567cb51eefa1539462ef49e4eb42cc26f` | anthropic/claude-opus-5-5 medium | = repo:tutorial-pi-L0/ep004.md |
| `sandbox:p4/pi-L0` | ep005.md | 11523 | 5005 | `99a72e58824922a306e15cc69477422616a9310475d6eeefafaff756d2c6d0ea` | anthropic/claude-opus-5-5 medium | = repo:tutorial-pi-L0/ep005.md |
| `sandbox:p4/pi-L0-reverify` | ep001.md | 11750 | 5198 | `827e605de1a424d1ec3f0927a7a6c58733668470dc384dd264c3d9aa08314267` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2` | ep001.md | 17464 | 7695 | `da45e01bda1b60ae2fa0ca955f9cf88997f976cce7fc0dc0a4061ef26caecc43` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2` | ep002.md | 16333 | 7246 | `0b20c072f9e71f4f400c66976fd5fb60bf8d45aa7534489b396f356b596749d8` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2` | ep003.md | 17689 | 7846 | `f3e172cc0b5b892440370b0d2b6dda4ae84416eca00555467827f2a1d9935995` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2` | ep004.md | 15956 | 7117 | `6eb812ae30629facb47bec3fc23dc318def27034fb50f9b76724d441f2fb9f97` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2` | ep005.md | 15409 | 6855 | `e14f708156ec862991194938ce82b40673894f49946df469c73fd82926ac8020` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/pi-L2-child-replay` | ep001.md | 17147 | 7544 | `7c34d707f4e2bd67e7f43a16802e5019aeffc9fdcfcf2d995144056e1106b76d` | anthropic/claude-opus-5-5 medium |  |
| `sandbox:p4/oh-my-pi-L2` | ep001.md | 16471 | 7307 | `1ea6850590dc0851928767f5f0f7617b3426129881e82a10b6e38ee3708dd4d1` | anthropic/claude-opus-5-5 (기본값) |  |
| `sandbox:p4/antigravity-L2` | ep001.md | 16803 | 7327 | `1ee5cdeb203334d4dd3a4286ef26c7e0b3ae9fa2033c41e497de500a29743fc7` | 미확인 (CLI 기본값) |  |
| `sandbox:p4/rewrite-upstream` | ep001.md | 14971 | 6737 | `4f70eb8bb9fd840675aab3271cb0eb3c3433bfc883197390a0bc3f0bff45cab1` | claude-opus-5-5 medium |  |
| `sandbox:p4/rewrite-upstream` | ep002.md | 16528 | 7331 | `0fb98c558f0c229aa35705fb2e33d0219ac825b8bf97ecdea8a4bff03a3efeda` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep002.md |
| `sandbox:p4/rewrite-upstream` | ep003.md | 15800 | 6904 | `6dfa6c224f021c3daabc7cf8c82b8ddde87e7984120d94e51b680d3b70792e4d` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep003.md |
| `sandbox:p4/rewrite-upstream` | ep004.md | 14508 | 6324 | `e912a9bc7379d0f651e78d40cee5ae61261b5e8c9d65d0ce6243231bc7cfbb82` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep004.md |
| `sandbox:p4/rewrite-upstream` | ep005.md | 14928 | 6500 | `b38b9703c2c40af5e271a681078830896a93d93d16540ef79153151a4a69188f` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep005.md |
| `sandbox:p4/rewrite-ported` | ep001.md | 16960 | 7588 | `f46f160a4c520dd9b002dca8fadadc0bdeadfa165eebec6075425f14f4278f01` | claude-opus-5-5 medium |  |
| `sandbox:p4/rewrite-ported` | ep002.md | 16528 | 7331 | `0fb98c558f0c229aa35705fb2e33d0219ac825b8bf97ecdea8a4bff03a3efeda` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep002.md |
| `sandbox:p4/rewrite-ported` | ep003.md | 15800 | 6904 | `6dfa6c224f021c3daabc7cf8c82b8ddde87e7984120d94e51b680d3b70792e4d` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep003.md |
| `sandbox:p4/rewrite-ported` | ep004.md | 14508 | 6324 | `e912a9bc7379d0f651e78d40cee5ae61261b5e8c9d65d0ce6243231bc7cfbb82` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep004.md |
| `sandbox:p4/rewrite-ported` | ep005.md | 14928 | 6500 | `b38b9703c2c40af5e271a681078830896a93d93d16540ef79153151a4a69188f` | claude-opus-5-5 medium | = repo:_baseline/claude-code/ep005.md |

- 실행 경로: `repo:`는 저장소의 `examples/mini-novel/<실행>/episode/`, `sandbox:`는 `~/novels/ns-sandbox/<실행>/episode/`다.
- 실행별 설명: `_baseline/claude-code`·`baseline-claude`는 원본 하네스 기준선(Claude Code 2.1.322), `p4/*`는 P4 스모크(포트, 하네스 `ef2286f`), `rewrite-*`는 기준선 사본에 설정 변경을 넣고 `rewrite`를 돌린 비교 실행이다(EP001만 바뀌고 EP002 ~ EP005는 기준선과 같다). 근거: [smoke-results.md](../../../archive/2026-11-20-universal/audit/smoke-results.md) 1 ~ 5장.
- `sandbox:p4/rewrite-upstream` EP001은 기준선 EP001과 2바이트만 다르다. sha256이 달라 따로 셌다.
- 모델은 smoke-results 각 절의 환경 표에서 옮겼다. Antigravity는 CLI 기본값이고 이벤트에 모델 이름이 없어 미확인이다.

### 2.1 분량 (Q9 근거)

고유 원고 27화의 글자 수(`len()`, 공백·줄바꿈 포함): 최소 4969, 중앙값 7117, 최대 8000. 실행별로 Pi L0가 5,000자 안팎으로 짧고, Claude Code L2·Pi L2가 7,000 ~ 8,000자다. 화당 분량 차이가 1.6배 안이므로 화당 절대값 기준(Q9)으로 정해도 짧은 화가 크게 불리하지 않다. 기준값은 중앙값 분량(약 7,000자)을 전제로 정하고 카탈로그에 적는다.

| 실행 묶음 | 화 수 | 평균 글자 |
|---|---|---|
| 원본 CC | 6 | 6755 |
| 포트 CC L2 | 7 | 7623 |
| 포트 Pi L0 | 6 | 5116 |
| 포트 Pi L2 | 6 | 7384 |
| 포트 OMP L2 | 1 | 7307 |
| 포트 AG L2 | 1 | 7327 |

## 3. 후보 패턴과 집계

값은 고유 원고 27화 기준 화당 일치 줄 수다. "대사 줄"은 합계 중 큰따옴표로 시작하는 줄의 수다.

| 조사 ID | 원천 | 후보 | 패턴 | 합계 | 최소 | 중앙값 | 최대 | 대사 줄 |
|---|---|---|---|---|---|---|---|---|
| C-B1 | S-B1 | 대비 부정(후보) | `(이\|가) 아니(라\|었다\|다)[., ]` | 34 | 0 | 1 | 3 | 2 |
| C-B2 | S-B2 | 삼중·이중 부정 나열 | `도 아니(었)?다\..*도 아니(었)?다` | 0 | 0 | 0 | 0 | 0 |
| C-B5a | S-B5/B8 | 명사 종결 문장(서술 줄) | `[^다요까죠네군냐라지'"”.…!?]\.( \|$)` | 1161 | 24 | 45 | 57 | 398 |
| C-B5b | S-B5/B8 | 명사 종결 2회+ 한 줄 | `[^다요까죠네군냐라지'"”.…!?]\. .*[^다요까죠네군냐라지'"”.…!?]\.( \|$)` | 275 | 1 | 10 | 19 | 86 |
| C-B6 | S-B6 | "X는 Y의 Z였다" 정의 | `(은\|는) [^ ]+의 [^ ]+(였다\|이었다)\.` | 2 | 0 | 0 | 2 | 0 |
| C-B7 | S-B7 | 짧은 단락(15자 이하 서술 줄) | `^[^"“ ].{0,14}$` | 435 | 6 | 13 | 37 | 0 |
| C-B10 | S0 신규 | 해석형 명사 종결 "~한 X였다" | `(ㄴ\|은\|는\|던\|을\|된\|한\|친\|진\|운\|인) (얼굴\|목소리\|눈\|웃음\|표정\|눈빛\|걸음\|손\|소리\|말투)(이었다\|였다)\.` | 20 | 0 | 0 | 4 | 0 |
| C-B10b | S0 신규 | 해석형 명사 종결(넓게) | `[^ ]+(는\|은\|던\|한) (얼굴\|목소리\|눈\|웃음\|표정\|눈빛\|걸음\|손\|소리\|말투\|사람의 [^ ]+)(이었다\|였다)\.` | 18 | 0 | 0 | 4 | 0 |
| C-B4a | S-B4 | "~ㄹ 뿐이다/~셈이었다" 경구 종결 | `(셈이었다\|셈이다\|뿐이다\.\|뿐이었다\.)` | 29 | 0 | 1 | 3 | 1 |
| C-A01 | S-A01/A02 | 근거 없는 강조어 | `(진정한\|진정으로\|정말로\|진심으로\|참으로\|진짜로\|확실히\|분명히)` | 2 | 0 | 0 | 1 | 2 |
| C-A03 | S-A03 | 분위기 부사 | `(조용히\|묵묵히\|가만히\|담담히\|나직이\|나지막이)` | 2 | 0 | 0 | 1 | 1 |
| C-A08 | S-A08/A10 | 추상 비유 명사 | `의 (무게\|결\|온도\|빛깔\|흔적\|잔향\|여운)` | 2 | 0 | 0 | 2 | 0 |
| C-A15 | S-A15 | "X라기보다 Y" | `(라기보다\|라기보단\|이라기보다)` | 0 | 0 | 0 | 0 | 0 |
| C-A21 | S-A21 | 폭로형 서두 | `^(문제는\|중요한 건\|중요한 것은\|핵심은\|진실은\|아이러니하게도)` | 0 | 0 | 0 | 0 | 0 |
| C-A25 | S-A25 | 단언형 자기 정리 | `(그게 다(였다\|다)\|그거면 (됐다\|충분했다)\|그걸로 (됐다\|충분했다)\|그뿐이었다\|그것뿐이었다)` | 4 | 0 | 0 | 1 | 0 |
| C-A25b | S-A25 | 단언형 자기 정리(넓게) | `(그게 (다\|전부)(였다\|다)\|그거면 (됐다\|충분했다)\|그걸로 (됐다\|충분했다)\|그뿐이었다\|그것뿐이었다\|그것으로 충분)` | 8 | 0 | 0 | 2 | 0 |
| C-A29 | S-A29 | 프레이밍 상투어 | `(결국\|어쩌면\|에 있어서\|라는 점에서)` | 5 | 0 | 0 | 2 | 1 |
| C-A30 | S-A30 | AI 선호 묘사어 | `(형언할 수 없는\|묘한\|미묘한\|아련한\|벅찬\|고요한\|잔잔한)` | 0 | 0 | 0 | 0 | 0 |
| C-C02 | S-C02 | 감정 과잉 종결 | `(가슴이 (뜨거워\|먹먹해\|벅차)\|눈시울\|뭉클)` | 0 | 0 | 0 | 0 | 0 |
| C-C04 | S-C04 | 재진술 메타어 | `(다시 말해\|말하자면\|즉,)` | 0 | 0 | 0 | 0 | 0 |
| C-D01 | S-D01 | 줄표 | `(—\|―\|--)` | 63 | 0 | 2 | 7 | 13 |
| C-D01b | S-D01 | 줄표(구분선 제외) | `(—\|―)` | 31 | 0 | 1 | 7 | 13 |
| C-D02a | S-D02 | 곧은 큰따옴표 | `"` | 2110 | 41 | 82 | 115 | 2073 |
| C-D02b | S-D02 | 곡선 큰따옴표 | `(“\|”)` | 0 | 0 | 0 | 0 | 0 |
| C-D02c | S-D02 | 곡선 작은따옴표 | `(‘\|’)` | 5 | 0 | 0 | 5 | 1 |
| C-D04 | S-D04 | 굵게 강조 | `\*\*` | 5 | 0 | 0 | 4 | 0 |
| C-D04b | S-D04 | 굵게 강조(수정) | `\*\*[^*]+\*\*` | 1 | 0 | 0 | 1 | 0 |
| C-D06 | S-D06 | 반복 감탄 연출 | `(^\|[ "“])(아\|오\|하)\. (아\|오\|하)` | 0 | 0 | 0 | 0 | 0 |
| C-N01 | S0 신규 | 말줄임표 | `(…\|\.\.\.)` | 191 | 1 | 6 | 20 | 188 |
| C-N01b | S0 신규 | 말줄임표 한 줄 2회+ | `(…\|\.\.\.).*(…\|\.\.\.)` | 123 | 0 | 4 | 20 | 121 |
| C-N02 | S0 신규 | 연속 문장부호 | `(!!\|\?!\|!\?\|\?\?)` | 0 | 0 | 0 | 0 | 0 |
| C-N03 | S0 신규 | 신체 반응 상투구 | `(숨을 (삼켰\|들이켰\|멈췄\|내쉬었\|골랐)\|침을 삼켰\|입술을 (깨물\|달싹)\|주먹을 (쥐었\|움켜)\|입꼬리\|등골이\|심장이 (쿵\|내려앉)\|눈을 가늘게\|어깨가 (굳\|떨))` | 20 | 0 | 1 | 2 | 0 |
| C-N10 | S0 신규 | 모호 한정어 | `(어딘가\|무언가\|묘하게\|미묘하게\|왠지\|어쩐지)` | 14 | 0 | 0 | 2 | 0 |
| C-N11 | S0 신규 | 추측 종결 | `(듯했다\|것 같았다\|듯 보였다)` | 4 | 0 | 0 | 1 | 0 |
| C-N11b | S0 신규 | 추측 종결(수정) | `( 듯했다\|것 같았다\| 듯 보였다)` | 1 | 0 | 0 | 1 | 0 |
| C-N12 | S0 신규 | 분위기 상투구 | `(정적이\|적막이\|침묵이 (흘렀\|내려앉)\|공기가 (무거워\|가라앉\|얼어))` | 0 | 0 | 0 | 0 | 0 |
| C-T5B | TRANS-5B | "마치 ~처럼" | `마치 .*처럼` | 0 | 0 | 0 | 0 | 0 |
| C-T5C | TRANS-5C | 문두 접속사 | `^(그리고\|하지만\|그러나\|그런데) ` | 14 | 0 | 0 | 2 | 0 |

패턴을 고친 후보 (첫 패턴의 오탐 때문에):

| 첫 패턴 | 고친 패턴 | 이유 |
|---|---|---|
| `C-D01` | `C-D01b` | `---` 장면 구분선(Claude Code L2 원고)이 걸렸다. 구분선 줄은 냄새가 아니다 |
| `C-D04` | `C-D04b` | `***` 장면 구분선(Antigravity 원고)이 걸렸다 |
| `C-N11` | `C-N11b` | "반듯했다"의 "듯했다"가 걸렸다. 앞에 공백을 요구한다 |
| `C-A25` | `C-A25b` | "그게 전부였다"를 더했다 |
| `C-B10` | `C-B10b` | 꾸밈말 어미를 넓히고 "~사람의 X였다"를 더했다 |

### 3.1 실행 묶음별 화당 평균

| 조사 ID | 원본 CC | 포트 CC L2 | 포트 Pi L0 | 포트 Pi L2 | 포트 OMP L2 | 포트 AG L2 |
|---|---|---|---|---|---|---|
| C-B1 | 1.0 | 1.3 | 1.2 | 1.2 | 2.0 | 3.0 |
| C-B5b | 11.3 | 11.0 | 7.2 | 12.7 | 10.0 | 1.0 |
| C-B10b | 0.7 | 0.6 | 1.3 | 0.2 | 1.0 | 0.0 |
| C-D01b | 0.3 | 1.3 | 0.2 | 2.0 | 0.0 | 7.0 |
| C-D02c | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 5.0 |
| C-N01 | 6.5 | 6.7 | 5.3 | 7.5 | 8.0 | 20.0 |
| C-N03 | 0.7 | 0.7 | 0.7 | 0.7 | 1.0 | 2.0 |
| C-N10 | 0.3 | 0.4 | 0.8 | 0.5 | 1.0 | 0.0 |
| C-A25b | 0.2 | 0.1 | 0.5 | 0.2 | 2.0 | 0.0 |
| C-T5C | 0.3 | 0.7 | 0.5 | 0.5 | 0.0 | 1.0 |

- Oh My Pi와 Antigravity는 1화뿐이라 평균이 아니라 그 화의 값이다.
- `C-D02c`(곡선 작은따옴표)는 Antigravity 원고에만 나온다(5줄). 대사는 곧은 큰따옴표(`"`), 속말은 곡선 작은따옴표(`‘ ’`)로 섞어 쓴다. 모델·호스트에 따라 따옴표 체계가 섞이는 사례다.
- `C-N01`(말줄임표)도 Antigravity 원고가 `……` 연타를 가장 많이 쓴다.

## 4. 검출 줄 관찰 (오탐)

후보마다 검출 줄을 최대 10줄 읽었다.

| 조사 ID | 읽은 줄 | 관찰 |
|---|---|---|
| C-B1 대비 부정 | 10 | 다수가 "~(하는) 목소리가 아니었다. ~" 꼴이다("칭찬하는 목소리가 아니었다.", "화가 담긴 목소리가 아니었다. 그보다 더 낮았다.", "따지는 목소리가 아니었다. … 평평했다."). 같은 틀이 실행을 가리지 않고 반복된다. 대사 안의 반박("본인 약이 아니라 다른 분 혈당약입니다")과 사실 서술("배말순이 아니었다.")은 냄새가 아니다. 34줄 중 대사 2줄. **패턴만으로는 판정할 수 없어 `screen`이 맞다** |
| C-B10b 해석형 명사 종결 | 10 | 거의 모두 서술자가 인물의 상태를 명사로 해석해 닫는 문장이다("무언가를 재는 눈이었다.", "금을 긋는 목소리였다.", "아무것도 쥐지 않은 손이었다."). polish 보고서도 같은 틀을 AITONE으로 잡았다(5장). 오탐은 "웃는 얼굴이었다."처럼 단순 묘사인 경우다 |
| C-B5b 체언 종결 2회+ | 9 | 날짜·회상 나열("2026년 4월, 익명 제보. 면허 대여 구조. 자격정지. 수사.")과 대사가 섞여 있다. 86줄이 대사다. 서술에서 정보 없이 끊어 치는 연쇄만 냄새다. 패턴은 `[^다요…]\.`로 "다."가 아닌 종결을 잡아 넓다. **`judge` 또는 판정 보조 지표** |
| C-B7 짧은 서술 줄 | 9 | 장면 구분 기호(`*`, 전각 공백 줄)와 화 제목이 걸린다. 패턴에 문자 수 의존 수량자가 있어 로캘 문제도 있다. **카탈로그 패턴으로 쓰지 않는다** |
| C-D01b 줄표 | 10 | 대사의 말 끊김("니가 뭘—")이 13줄, 화면·문서 인용(`〈판매중지 품목 — 조제 불가〉`), 효과음("삐이—")이 섞인다. 서술 안 강조·삽입용 줄표는 적다. **대사 말 끊김은 허용**(VOICE) |
| C-N03 신체 반응 상투구 | 10 | "숨을 멈췄다", "숨을 들이켰다", "입꼬리가 … 올라갔다"가 화당 0 ~ 2회. 한 번은 자연스럽고, 같은 화에서 겹치거나 화마다 같은 반응이 되풀이될 때 냄새다 |
| C-N10 모호 한정어 | 10 | "무언가"가 대부분이다("무언가를 재는 눈이었다", "무언가 무너졌다가"). 지시 대상이 실제로 모호한 경우("수첩에 무언가를 적었다")는 정상이다. 해석형 명사 종결(C-B10b)과 자주 함께 나온다 |
| C-A25b 단언형 자기 정리 | 8 | "그게 다였다.", "셀 수 있는 것은 그것뿐이었다."는 문단을 닫는 단언이다. "종이에는 그것뿐이었다. 누가 …"처럼 뒤에 정보가 이어지면 냄새가 약하다 |
| C-B4a "뿐이었다/셈이었다" | 12 | 대부분 사실 서술("형광등 하나뿐이었다")이다. **오탐이 많아 버린다** |
| C-N11b 추측 종결 | 1 | 1줄. 표본 근거 없음 |

- 0건인 후보: `C-B2`, `C-A15`, `C-A21`, `C-A30`, `C-C02`, `C-C04`, `C-D02b`, `C-D06`, `C-N02`, `C-N12`, `C-T5B`. 5장의 polish 보고서를 보면 이 가운데 감정 과잉·비유 과다·요약 계열은 polish 전 원고에 있었고 polish가 지운 것이다.

## 5. polish가 이미 잡는 항목 (Q8)

polish 1단계 진단 보고서 `revision/_workspace/07_rule-checker_report_ep*.md` 39개(고유 24개: 저장소 `_baseline/claude-code`, `tutorial-pi-L0`, sandbox `p4/*`)에서 `AITONE`을 언급하고 원문을 인용한 줄 79줄을 모아 키워드로 나눴다. 한 줄이 여러 묶음에 들어갈 수 있다.

| 묶음 | 줄 | 대응 후보 | 예 (보고서 인용) |
|---|---|---|---|
| 대비 부정 "X가 아니라/아니었다 Y" | 13 | S-B1 | "서류가 아니라 아들을 읽는 눈이었다." (OMP L2 EP001), "'X가 아니라 Y' 대조문이 한 화에 3회" (Pi L2 EP005) |
| 경구·서술자 해설 | 41 | S-B4, S-C04 | "숫자는 종이가 말한다. 그 위에 말을 얹으면 숫자가 가벼워진다." (CC L2 EP003) |
| 해석형 명사 종결 "~X였다" | 12 | N07 | "해석형 명사 종결 '~(한) X였다'가 6회" (Pi L2 EP005) |
| 3항목 열거 | 5 | S-B3 | "따지거나, 버티거나, 적어도 웃기라도 할 줄 알았다는 얼굴이었다." (Pi L2 EP005) |
| 총괄 요약 | 9 | S-C04, S-A25 | "그래도 됐다. 그 짧은 통화 안에 필요한 말은 다 들어갔다." (Pi L2 EP003) |
| 화 간 문형·장치 반복 | 13 | D-1.4-06 | "쉰셋의 진혁" 장치 3화 연속, "열여덟 해" EP001에 4회 (Pi L0, CC L2) |
| 비유 과다 | 3 | S-A08, TRANS-5B | "비유가 화당 5회다" (CC L2 EP001) |
| 감정 과잉 | 4 | S-C02 | "목구멍 안쪽이 뜨거웠다. … 그 열에 녹아내렸다." (OMP L2 EP001) |

- polish는 이미 대비 부정, 해석형 명사 종결, 경구형 해설, 총괄 요약을 `AITONE`으로 잡는다. 그런데 polish 뒤 원고에도 `C-B1` 34줄, `C-B10b` 18줄이 남았다. polish가 한 번에 12축을 보느라 이 틀을 다 걷어 내지 못한다는 뜻이고, `/ns-smell`을 polish 전에 따로 돌리는 근거다.
- 감정 과잉·비유 과다 계열은 polish 뒤 원고에서 0건이다. polish가 잘 잡는 항목이므로 카탈로그에 넣더라도 등급을 높일 필요가 없다.
- 원본 polish 보고서 한 곳(rewrite 비교 EP004)은 체언 종결을 "명사형 종결 14회"로 `TRANS` 형태 항목에 넣었다. `C-B5b`(N08) 판정 근거로 쓴다.

## 6. 편향과 한계 (Q7)

- 고유 원고 27화 가운데 26화가 `claude-opus-5-5`(medium)가 썼고 1화(Antigravity)는 모델 미확인이다. 다른 모델의 습관(GPT의 "shape", Gemini의 표현 등)은 이 표본으로 알 수 없다. 로드맵 S6-T06에서 다룬다.
- 모든 원고가 polish를 거친 최종본이다. polish 전 원고는 남아 있지 않다. 그래서 polish가 잘 지우는 항목은 0건으로 보이고, 기준값을 이 수치로만 정하면 너무 낮게 잡힌다. 5장의 보고서 인용으로 보정한다.
- 작품이 둘뿐이다(약사 회귀물 두 설정). 장르·화자 시점에 따른 차이는 알 수 없다.
- 한 실행 안의 다섯 화는 같은 설정과 같은 세션 맥락에서 나왔으므로 서로 독립 표본이 아니다.

## 7. S0-T04로 넘기는 사항

1. `screen` 후보: `C-B1`(대비 부정), `C-B10b`(해석형 명사 종결), `C-A25b`(단언형 자기 정리), `C-N10`(모호 한정어), `C-N03`(신체 반응 상투구), `C-D01b`(줄표, 대사 말 끊김 제외).
2. `count` 후보: `C-D02c`·`C-D02b`(따옴표 체계 혼용은 곧은 따옴표와 동시 출현 여부로 판정), `C-D04b`(본문 강조 표시), `C-N01b`(말줄임표 한 줄 2회+, 단 대사 비율이 98%라 VOICE 충돌 규칙 필요).
3. `judge` 후보: `S-B3`, `S-B4`, `S-B5`/N08, `S-B7`, `S-C04`, `S-C05`, `S-C06`, `D-1.4-06`. 패턴으로 셀 수 없거나 오탐이 많다.
4. 버릴 패턴: `C-B4a`(오탐), `C-B7`(로캘·구분선), 0건이고 원천·polish 근거도 약한 `C-N02`, `C-N06`(`C-N12`).
5. 기준값 단위는 화당 일치 줄 수(Q9)로 두되, `screen` 항목은 후보 줄마다 판정하므로 기준값 대신 "후보마다 판정"을 쓴다.

