````ns-invoke
group: fx-create-p1-ep{NNN}
mode: parallel
roles:
  - role: episode-architect
    outputs: ["{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md"]
    brief: |
      - 에이전트 정의 파일 경로 → 읽으라고 지시
      - EP 번호
      - **목표 분량 명시** (반드시 포함):
        ```
        초안 목표(draft_chars): {CREATE_CFG.draft_chars}자
        ```
      - 출력 경로: `{WORK_DIR}/_workspace/01_episode-architect_blueprint_EP{NNN}.md`
  - role: continuity-bridge
    outputs: ["{WORK_DIR}/_workspace/02_continuity-bridge_report_EP{NNN}.md"]
    brief: |
      - 에이전트 정의 파일 경로 → 읽으라고 지시
      - 이전 화: `{EPISODE_DIR}/ep{N-1}.md`
````
