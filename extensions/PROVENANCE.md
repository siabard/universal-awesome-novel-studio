# 확장 출처 (Provenance)

이 파일은 저장소 전용이다. 설치하지 않는다(`extensions/registry.ts`와 같다).

## smell (AI 냄새 진단·제거)

| 항목 | 값 |
|---|---|
| 원천 저장소 | <https://github.com/shitijkarsolia/llm-smells> |
| 기준 커밋 | `a3c4da34f1f22f954d08317662a9df178d30c50a` |
| 라이선스 | MIT, Copyright (c) 2026 shitijkarsolia. 전문은 [`NOTICE`](../NOTICE) |
| 원천 파일 sha256 | `SKILL.md` `8a4e471c0d8cddde72abcb5e71c0620907d8017e99595631548952bfd4455439` |
| | `archived/LLM_SMELLS_DIRECTORY.md` `6055cca43974a42b065afcf3a7a2321d0db10416c042e00907a90156c39c7107` |
| 내려받은 날 | 2026-12-11 |

### 수용 방식

[ADR-0017](../specs/archive/2026-12-11-add-ai-smell-detector/decisions/0017-llm-smells-korean-catalog.md)을 따른다.

- 영어 원문을 저장소에 넣지 않는다. 원천 항목을 한국어 웹소설 원고 기준으로 다시 판정해 한국어 카탈로그를 직접 쓴다.
- 원천 항목과 카탈로그 항목의 대응은 [`llm-smells-mapping.md`](../specs/archive/2026-12-11-add-ai-smell-detector/audit/llm-smells-mapping.md)에 고정한다. 기준 커밋을 바꾸면 대응표를 다시 만든다.
- 카탈로그 명세는 [`smell-catalog-spec.md`](../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-catalog-spec.md)에 있다.

### 대응표 요약

원천 `SKILL.md` 70개 항목 (범주별):

| 범주 | 채택 | 변형 | 통합 | 제외 | 합계 |
|---|---|---|---|---|---|
| A | 0 | 9 | 7 | 14 | 30 |
| B | 6 | 2 | 0 | 1 | 9 |
| C | 4 | 1 | 0 | 1 | 6 |
| D | 1 | 4 | 1 | 0 | 6 |
| E | 0 | 0 | 0 | 6 | 6 |
| F | 0 | 0 | 0 | 5 | 5 |
| G | 0 | 0 | 0 | 8 | 8 |
| 합계 | 11 | 16 | 8 | 35 | 70 |

원천 디렉토리 121행: 변형 1, 통합 94, 제외 26.

### 원천 ID → 카탈로그 항목

카탈로그(`skills/smell/references/smell-catalog.md`) 항목의 "출처" 필드에서 괄호 밖 원천 ID가 이 표에 있어야 하고, 표의 항목 ID는 카탈로그에 있어야 한다(`ns check` R11). 통합 행(괄호 안)은 대상 행을 따른다. `S-…`는 원천 `SKILL.md` 체크리스트, `D-…`는 원천 디렉토리 표 행, `N..`은 이 저장소가 S0 감사에서 더한 후보(원천에 없음)다. 원천 ID 규칙은 [대응표](../specs/archive/2026-12-11-add-ai-smell-detector/audit/llm-smells-mapping.md) 1장, 이 표의 근거는 [카탈로그 명세](../specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-catalog-spec.md) 8장이다.

| 원천 ID | 처리 | 항목 |
|---|---|---|
| S-A01 | 변형 | SM-A01 |
| S-A02 | 변형 | SM-A01 |
| S-A03 | 변형 | SM-A02 |
| S-A08 | 변형 | SM-A03 |
| S-A15 | 변형 | SM-A04 |
| S-A21 | 변형 | SM-A05 |
| S-A25 | 변형 | SM-A06 |
| S-A29 | 변형 | SM-A07 |
| S-A30 | 변형 | SM-A08 |
| S-B1 | 채택 | SM-B01 |
| S-B2 | 채택 | SM-B02 |
| S-B3 | 채택 | SM-B03 |
| S-B4 | 채택 | SM-B04 |
| S-B5 | 채택 | SM-B05 |
| S-B6 | 채택 | SM-B06 |
| S-B7 | 변형 | SM-B07 |
| S-B8 | 변형 | SM-B05 |
| S-C02 | 채택 | SM-C01 |
| S-C03 | 변형 | SM-C02 |
| S-C04 | 채택 | SM-C03 |
| S-C05 | 채택 | SM-C04 |
| S-C06 | 채택 | SM-C05 |
| S-D01 | 변형 | SM-D01 |
| S-D02 | 변형 | SM-D02 |
| S-D04 | 변형 | SM-D03 |
| S-D05 | 채택 | SM-D04 |
| S-D06 | 변형 | SM-D05 |
| D-1.4-06 | 변형 | SM-C06 |
| N01 | S0 신규 | SM-D06 |
| N02 | S0 신규 | — (제외: 표본 0건, 원천 근거 없음) |
| N03 | S0 신규 | SM-A09 |
| N04 | S0 신규 | SM-A10 |
| N05 | S0 신규 | — (제외: 표본 1건) |
| N06 | S0 신규 | — (제외: 표본 0건, SILENCE와 겹침) |
| N07 | S0 신규 | SM-B08 |
| N08 | S0 신규 | SM-B05 |
