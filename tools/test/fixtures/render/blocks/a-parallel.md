```ns-invoke
group: fx-p1-ep{NNN}
mode: parallel
roles:
  - role: rule-checker
    outputs: ["{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md"]
    prompt: |
      EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 규칙 검증 진단 수행.
      직전 화({EPISODE_DIR}/ep{NNN-1}.md)도 읽는다.

      Rule Check Report 형식으로 출력.
  - role: story-analyst
    outputs: ["{WORK_DIR}/_workspace/07_story-analyst_report_ep{NNN}.md"]
    prompt: |
      EP{NNN}에 대해 SCENE 진단 수행.
  - role: platform-optimizer
    outputs: ["{WORK_DIR}/_workspace/07_platform-optimizer_report_ep{NNN}.md"]
    prompt: |
      EP{NNN}에 대해 플랫폼 최적화 진단 수행.
  - role: alive-enhancer
    outputs: ["{WORK_DIR}/_workspace/07_alive-enhancer_report_ep{NNN}.md"]
    prompt: |
      EP{NNN}에 대해 캐릭터 생동감 진단 수행.
```
