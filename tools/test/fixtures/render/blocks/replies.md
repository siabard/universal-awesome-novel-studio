```ns-invoke
group: fx-p3-ep{NNN}
mode: sequential
roles:
  - role: quality-verifier
    note: "REWRITE 모드"
    outputs: ["{REWRITE_WORK_DIR}/_workspace/_replies/fx-p3-ep{NNN}/quality-verifier.md"]
    prompt: |
      EP{NNN}의 재작성 결과를 검증하라. (REWRITE 모드)
      [Rewrite Execution Report]
      {episode-rewriter 출력}
      Verification Report 형식으로 PASS/REWRITE 판정.
```
