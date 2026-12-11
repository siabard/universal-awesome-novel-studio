# 패턴 픽스처 기대 목록

`tools/test/smell-fixtures.test.ts`가 읽는다. 생성 방법과 원칙은 [README.md](README.md).

## 1. 패턴 일치 줄

파일마다 카탈로그 `count`·`screen` 패턴(패턴이 둘인 항목은 이름표마다)이 일치하는 줄을 모두 적는다. 구분: `후보`는 서술 셈(대사 패턴이 없는 항목은 전체 셈)에 들어가는 줄, `대사`는 서술 전용 항목에서 대사 패턴으로 빼는 줄, `비후보`는 비슷하지만 패턴이 일치하지 않아야 하는 근접 음성 줄이다.

| 파일 | 줄 | 항목 | 구분 |
|---|---|---|---|
| inject-A.md | 1 | SM-A01 | 후보 |
| inject-A.md | 2 | SM-A01 | 후보 |
| inject-A.md | 3 | SM-A01 | 대사 |
| inject-A.md | 3 | SM-D02 (곡선) | 후보 |
| inject-A.md | 4 | SM-A01 | 대사 |
| inject-A.md | 4 | SM-D02 (곡선) | 후보 |
| inject-A.md | 5 | SM-A01 | 비후보 |
| inject-A.md | 6 | SM-A02 | 후보 |
| inject-A.md | 7 | SM-A02 | 후보 |
| inject-A.md | 8 | SM-A02 | 대사 |
| inject-A.md | 8 | SM-D02 (곡선) | 후보 |
| inject-A.md | 9 | SM-A02 | 대사 |
| inject-A.md | 9 | SM-D02 (곡선) | 후보 |
| inject-A.md | 10 | SM-A02 | 비후보 |
| inject-A.md | 11 | SM-A03 | 후보 |
| inject-A.md | 12 | SM-A03 | 후보 |
| inject-A.md | 13 | SM-A03 | 후보 |
| inject-A.md | 13 | SM-D02 (곡선) | 후보 |
| inject-A.md | 14 | SM-A03 | 비후보 |
| inject-A.md | 15 | SM-A04 | 후보 |
| inject-A.md | 16 | SM-A04 | 후보 |
| inject-A.md | 17 | SM-A04 | 대사 |
| inject-A.md | 17 | SM-D02 (곡선) | 후보 |
| inject-A.md | 18 | SM-A04 | 대사 |
| inject-A.md | 18 | SM-D02 (곡선) | 후보 |
| inject-A.md | 19 | SM-A05 | 후보 |
| inject-A.md | 20 | SM-A05 | 비후보 |
| inject-A.md | 20 | SM-D02 (곡선) | 후보 |
| inject-A.md | 21 | SM-A05 | 비후보 |
| inject-A.md | 22 | SM-A06 | 후보 |
| inject-A.md | 23 | SM-A06 | 후보 |
| inject-A.md | 24 | SM-A06 | 비후보 |
| inject-A.md | 24 | SM-D02 (곡선) | 후보 |
| inject-A.md | 25 | SM-A06 | 대사 |
| inject-A.md | 25 | SM-D02 (곡선) | 후보 |
| inject-A.md | 26 | SM-A07 | 후보 |
| inject-A.md | 27 | SM-A07 | 후보 |
| inject-A.md | 28 | SM-A07 | 후보 |
| inject-A.md | 29 | SM-A07 | 후보 |
| inject-A.md | 30 | SM-A07 | 대사 |
| inject-A.md | 30 | SM-D02 (곡선) | 후보 |
| inject-A.md | 31 | SM-A07 | 대사 |
| inject-A.md | 31 | SM-D02 (곡선) | 후보 |
| inject-A.md | 32 | SM-A08 | 후보 |
| inject-A.md | 33 | SM-A08 | 후보 |
| inject-A.md | 34 | SM-A08 | 대사 |
| inject-A.md | 34 | SM-D02 (곡선) | 후보 |
| inject-A.md | 35 | SM-A08 | 대사 |
| inject-A.md | 35 | SM-D02 (곡선) | 후보 |
| inject-A.md | 36 | SM-A09 | 후보 |
| inject-A.md | 37 | SM-A09 | 후보 |
| inject-A.md | 38 | SM-A09 | 후보 |
| inject-A.md | 39 | SM-A09 | 대사 |
| inject-A.md | 39 | SM-D02 (곡선) | 후보 |
| inject-A.md | 40 | SM-A09 | 대사 |
| inject-A.md | 40 | SM-D02 (곡선) | 후보 |
| inject-A.md | 41 | SM-A10 | 후보 |
| inject-A.md | 42 | SM-A10 | 후보 |
| inject-A.md | 43 | SM-A10 | 후보 |
| inject-A.md | 44 | SM-A10 | 대사 |
| inject-A.md | 44 | SM-D02 (곡선) | 후보 |
| inject-A.md | 45 | SM-A10 | 대사 |
| inject-A.md | 45 | SM-D02 (곡선) | 후보 |
| inject-B.md | 1 | SM-B01 | 후보 |
| inject-B.md | 2 | SM-B01 | 후보 |
| inject-B.md | 3 | SM-B01 | 대사 |
| inject-B.md | 3 | SM-D02 (곡선) | 후보 |
| inject-B.md | 4 | SM-B01 | 대사 |
| inject-B.md | 4 | SM-D02 (곡선) | 후보 |
| inject-B.md | 5 | SM-B01 | 비후보 |
| inject-B.md | 6 | SM-B02 | 후보 |
| inject-B.md | 7 | SM-B02 | 후보 |
| inject-B.md | 8 | SM-B02 | 비후보 |
| inject-B.md | 8 | SM-D02 (곡선) | 후보 |
| inject-B.md | 9 | SM-B02 | 비후보 |
| inject-B.md | 10 | SM-B06 | 후보 |
| inject-B.md | 11 | SM-B06 | 후보 |
| inject-B.md | 12 | SM-B06 | 대사 |
| inject-B.md | 12 | SM-D02 (곡선) | 후보 |
| inject-B.md | 13 | SM-B06 | 비후보 |
| inject-B.md | 13 | SM-D02 (곡선) | 후보 |
| inject-B.md | 14 | SM-B08 | 후보 |
| inject-B.md | 15 | SM-B08 | 후보 |
| inject-B.md | 16 | SM-B08 | 대사 |
| inject-B.md | 16 | SM-D02 (곡선) | 후보 |
| inject-B.md | 17 | SM-B08 | 비후보 |
| inject-C.md | 1 | SM-C01 | 후보 |
| inject-C.md | 2 | SM-C01 | 후보 |
| inject-C.md | 3 | SM-C01 | 대사 |
| inject-C.md | 3 | SM-D02 (곡선) | 후보 |
| inject-C.md | 4 | SM-C01 | 대사 |
| inject-C.md | 4 | SM-D02 (곡선) | 후보 |
| inject-C.md | 5 | SM-C01 | 비후보 |
| inject-C.md | 6 | SM-C03 | 후보 |
| inject-C.md | 7 | SM-C03 | 후보 |
| inject-C.md | 8 | SM-C03 | 대사 |
| inject-C.md | 8 | SM-D02 (곡선) | 후보 |
| inject-C.md | 9 | SM-C03 | 대사 |
| inject-C.md | 9 | SM-D02 (곡선) | 후보 |
| inject-C.md | 10 | SM-C03 | 비후보 |
| inject-D.md | 1 | SM-D01 | 후보 |
| inject-D.md | 2 | SM-D01 | 후보 |
| inject-D.md | 3 | SM-D01 | 대사 |
| inject-D.md | 3 | SM-D02 (곡선) | 후보 |
| inject-D.md | 4 | SM-D01 | 대사 |
| inject-D.md | 4 | SM-D02 (곡선) | 후보 |
| inject-D.md | 5 | SM-D01 | 비후보 |
| inject-D.md | 6 | SM-D02 (곧은) | 후보 |
| inject-D.md | 7 | SM-D02 (곡선) | 후보 |
| inject-D.md | 8 | SM-D03 (굵게) | 후보 |
| inject-D.md | 9 | SM-D03 (기울임) | 후보 |
| inject-D.md | 10 | SM-D03 (굵게) | 비후보 |
| inject-D.md | 10 | SM-D03 (기울임) | 비후보 |
| inject-D.md | 11 | SM-D03 (굵게) | 비후보 |
| inject-D.md | 11 | SM-D03 (기울임) | 비후보 |
| inject-D.md | 12 | SM-D05 | 후보 |
| inject-D.md | 13 | SM-D05 | 후보 |
| inject-D.md | 14 | SM-D02 (곡선) | 후보 |
| inject-D.md | 14 | SM-D05 | 대사 |
| inject-D.md | 15 | SM-D02 (곡선) | 후보 |
| inject-D.md | 15 | SM-D05 | 대사 |
| inject-D.md | 16 | SM-D05 | 비후보 |
| inject-D.md | 17 | SM-D06 | 후보 |
| inject-D.md | 18 | SM-D06 | 후보 |
| inject-D.md | 19 | SM-D02 (곡선) | 후보 |
| inject-D.md | 19 | SM-D06 | 대사 |
| inject-D.md | 20 | SM-D02 (곡선) | 후보 |
| inject-D.md | 20 | SM-D06 | 대사 |
| inject-D.md | 21 | SM-D06 | 비후보 |

## 2. count 검출

카탈로그 기준(줄 수)을 적용했을 때 그 파일에서 검출되는 `count` 항목이다. 대조문(`control-*.md`)은 모두 "없음"이어야 한다. 대조문의 머리 주석(`<!-- … -->`)은 셈에서 뺀다.

| 파일 | 검출 |
|---|---|
| control-adada.md | 없음 |
| control-dongbaek.md | 없음 |
| control-memil.md | 없음 |
| control-unsu.md | 없음 |
| control-user.md | 없음 |
| inject-A.md | SM-A05, SM-A07, SM-A08, SM-A09, SM-A10 |
| inject-B.md | 없음 |
| inject-C.md | 없음 |
| inject-D.md | SM-D02, SM-D03 |
