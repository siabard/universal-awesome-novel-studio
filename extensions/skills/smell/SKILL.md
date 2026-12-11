---
name: smell
description: "윤문 전 AI 냄새 제거 스킬. 한국어 웹소설 원고에서 AI가 쓴 글의 어휘·문장 구조·톤·구두점 습관을 진단하고 걷어 낸다. '/ns-smell', '/ns-smell EP001', '/ns-smell EP001-EP005', '/ns-smell {파일 경로}', '/ns-smell ... --report'로 실행. 'AI냄새제거', 'AI 냄새', '탈AI', '디슬롭', 'de-slop', 'smell' 모두 이 스킬을 트리거한다."
---

# Smell — AI 냄새 진단·제거 오케스트레이터

> S2에서 본문을 쓰기 전의 골격이다. 이 스킬을 실행하지 않는다. 사용자가 실행을 요청하면 아직 준비되지 않았다고 알리고 멈춘다.

## 호출 그룹

### 진단

```ns-invoke
group: smell-detect-ep{NNN}
mode: sequential
roles:
  - role: smell-detector
    outputs: ["{WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md"]
    prompt: |
      (S2에서 작성) EP{NNN} 원고를 카탈로그에 따라 진단하고 보고서를 쓴다.
```

### 교정

```ns-invoke
group: smell-rewrite-ep{NNN}
mode: sequential
roles:
  - role: smell-rewriter
    outputs: ["{WORK_DIR}/_workspace/smell/ep{NNN}/changes-{A}.md", "{WORK_DIR}/_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md"]
    prompt: |
      (S2에서 작성) 진단 보고서의 검출 위치를 교정하고 변경 보고서를 쓴다.
```
