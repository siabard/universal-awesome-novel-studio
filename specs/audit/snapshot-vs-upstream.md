# Audit — 스냅샷과 원본 커밋 대조

> 작업: P0-T01 (plan 1.1) · 조사일: 2026-11-20
> 결정 근거: [Phase 0 requirements Q1](../2026-11-20-phase-0-restructure-audit/requirements.md)

## 1. 대상

| 항목 | 값 |
|---|---|
| 스냅샷 | 이 저장소의 `c1ea295` ("import upstream MJbae/awesome-novel-studio snapshot (v1.1.0)") |
| 원본 | `https://github.com/MJbae/awesome-novel-studio`, 기본 브랜치 `main`, 커밋 40개 (첫 커밋 `26e9b78`, 2026-04-02) |
| 비교 제외 | `specs/` (이 저장소에서 추가한 디렉토리, 스냅샷 커밋에는 포함되지 않음) |

## 2. 방법

git 블롭 해시는 내용에 따라 정해지므로, 두 저장소의 트리 목록(경로, 모드, 블롭 해시)을 그대로 비교할 수 있다.

```sh
# 스냅샷 트리 목록
git ls-tree -r c1ea295 | grep -v $'\tspecs/' | sort -k4 > /tmp/ns-snap-tree.txt

# 원본의 모든 커밋과 비교
git clone https://github.com/MJbae/awesome-novel-studio /tmp/ns-upstream-probe
cd /tmp/ns-upstream-probe
for c in $(git rev-list HEAD); do
  git ls-tree -r "$c" | sort -k4 > /tmp/ns-up-tree.txt
  echo "$c $(diff /tmp/ns-snap-tree.txt /tmp/ns-up-tree.txt | grep -c '^[<>]')"
done
```

## 3. 결과

| 원본 커밋 | 날짜 | 차이 줄 수 | 비고 |
|---|---|---|---|
| `bb72065` | 2026-04-14 | **0** | 원본 `main` HEAD. 파일 47개가 모두 일치 |
| `53d5286` | 2026-04-14 | 2 | `index.html` 1개 파일 차이 |
| `e2d6c90`, `b8f96aa`, `ada3c11` | 2026-04-14 ~ 04-05 | 2 | `index.html` 1개 파일 차이 |
| `d74299c` 이전 | 2026-04-02 이전 | 17 이상 | 다수 파일 차이 |

- 스냅샷은 원본 `bb720652a3ef0aadebe731309a4bc8d21a686aa4`(작성자 MJbae, 2026-04-14 19:14:32 +0900, `plugin.json` 버전 1.1.0)와 **완전히 같다**.
- 파일별 차이는 없다.

## 4. 결정

- 서브모듈 고정 커밋: **`bb720652a3ef0aadebe731309a4bc8d21a686aa4`** (원본 v1.1.0, `main` HEAD)
- 사유: Q1 결정(스냅샷과 트리가 같은 원본 커밋에 고정)에 정확히 맞는 커밋이다.

## 5. 후속 영향

- Q1을 결정할 때는 "최신 커밋으로 올리는 작업을 P4-T08 실제 원본 업데이트 리허설로 쓴다"고 기대했다. 하지만 고정 커밋이 곧 원본 최신 커밋이라서, 조사일 기준으로는 올릴 대상이 없다.
- 따라서 P4-T08은 합성 픽스처(`tools/test/fixtures/upstream-next/`)로 수행한다. P4 시점에 원본에 새 커밋이 있으면 그 커밋으로도 수행한다. 로드맵의 P4-T08 문구("가능하면 실제 원본의 최신 커밋으로도 수행한다")와 이미 맞으므로 로드맵은 바꾸지 않는다.
