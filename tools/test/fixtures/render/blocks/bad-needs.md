```ns-invoke
group: fx-bad-needs
mode: sequential
needs: [web.fetch]
roles:
  - role: domain-researcher
    outputs: ["_workspace/00_research/R1.md"]
    prompt: |
      조사한다.
```
