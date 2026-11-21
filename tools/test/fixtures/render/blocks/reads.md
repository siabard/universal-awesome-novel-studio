```ns-invoke
group: fx-plot
mode: sequential
roles:
  - role: plot-hook-engineer
    note: "작은 설계 모드"
    reads: ["_workspace/_handoff/orchestrator__plot-hook-engineer.md", "_workspace/00_design-small_context_{N}~{M}화.md"]
    outputs: ["_workspace/03_plot-hook-engineer_guide.md"]
    prompt: |
      플롯 훅 가이드를 작성하세요.
```
