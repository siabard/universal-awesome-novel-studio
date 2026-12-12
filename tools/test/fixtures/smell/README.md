# AI 냄새 패턴 픽스처

S2-T06. 카탈로그(`extensions/skills/smell/references/smell-catalog.md`)의 `count`·`screen` 패턴을 고정한다. 원칙은 [픽스처 원천](../../../../specs/archive/2026-12-11-add-ai-smell-detector/audit/fixture-sources.md) 7장이다.

## 파일

| 파일 | 내용 |
|---|---|
| `inject-A.md` ~ `inject-D.md` | 냄새 주입 원고. 범주마다 하나. 이 저장소에서 새로 썼다. 한 줄이 한 문단이다 |
| `control-unsu.md` | 대조문: 현진건 「운수 좋은 날」 발췌 |
| `control-memil.md` | 대조문: 이효석 「메밀꽃 필 무렵」 발췌 |
| `control-adada.md` | 대조문: 계용묵 「백치 아다다」 발췌 |
| `control-dongbaek.md` | 보조 대조문(1인칭 구어체): 김유정 「동백꽃」 발췌 |
| `control-user.md` | 사용자 대조문(웹소설 문체): Yeonho jang 제공, 전문 |
| `expected.md` | 패턴 일치 줄과 `count` 검출 기대 목록 |

## 주입 원고 구성

- `count` 항목: 기준 줄 수만큼 서술 양성 줄, 같은 표현을 담은 대사 줄 2줄(서술 셈에서 빠지는지 확인).
- `screen` 항목: 서술 후보 2줄, 대사 줄 2줄 또는 비슷하지만 패턴이 일치하지 않는 근접 음성 줄.
- `judge` 항목은 패턴이 없으므로 넣지 않는다.
- 다른 항목 패턴에 걸리는 줄도 `expected.md`에 모두 적는다(예: 곡선 따옴표 대사 줄은 SM-D02 곡선 패턴의 후보다).

## 대조문 출처와 라이선스

| 파일 | 작가 (생몰) | 판본 | 라이선스 |
|---|---|---|---|
| `control-unsu.md` | 현진건 (1900–1943) | 위키문헌 `oldid=468924` 현대 표기 전사본, 본문 3 ~ 61줄 | 보호기간 만료, `PD-old-50` |
| `control-memil.md` | 이효석 (1907–1942) | 위키문헌 `oldid=426852`, 본문 1 ~ 59줄 | 보호기간 만료, `PD-old-70` |
| `control-adada.md` | 계용묵 (1904–1961) | 위키문헌 `oldid=290982`, 본문 1 ~ 60줄 | 보호기간 만료, `PD-old-50` |
| `control-dongbaek.md` | 김유정 (1908–1937) | 위키문헌 `oldid=465103`, 본문 1 ~ 60줄 | 보호기간 만료, `PD-old-70` |
| `control-user.md` | Yeonho jang <siabard@gmail.com> | 사용자 제공 `sample.md` 전문 (2026-12-11) | 저작자가 이 저장소의 Apache-2.0 라이선스로 배포하는 데 동의 |

- 대조문은 발췌한 문장을 고치지 않았다. 파일 머리 주석에 출처를 적었다. 테스트는 머리 주석을 셈에서 뺀다.
- 저작권 판단 근거는 [픽스처 원천](../../../../specs/archive/2026-12-11-add-ai-smell-detector/audit/fixture-sources.md) 1 ~ 2장이다.
