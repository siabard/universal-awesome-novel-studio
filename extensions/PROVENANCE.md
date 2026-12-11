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

[ADR-0017](../specs/features/add-ai-smell-detector/decisions/0017-llm-smells-korean-catalog.md)을 따른다.

- 영어 원문을 저장소에 넣지 않는다. 원천 항목을 한국어 웹소설 원고 기준으로 다시 판정해 한국어 카탈로그를 직접 쓴다.
- 원천 항목과 카탈로그 항목의 대응은 [`llm-smells-mapping.md`](../specs/features/add-ai-smell-detector/audit/llm-smells-mapping.md)에 고정한다. 기준 커밋을 바꾸면 대응표를 다시 만든다.
- 카탈로그 명세는 [`smell-catalog-spec.md`](../specs/features/add-ai-smell-detector/audit/smell-catalog-spec.md)에 있다.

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
