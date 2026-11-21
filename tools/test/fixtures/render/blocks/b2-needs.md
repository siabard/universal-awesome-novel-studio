```ns-invoke
group: fx-research
mode: sequential
needs: [web.search]
roles:
  - role: domain-researcher
    outputs: ["_workspace/00_research/R1_장르DNA.md", "_workspace/00_research/R2_플랫폼전략.md"]
    prompt: |
      당신은 domain-researcher 서브에이전트입니다.
      1. R1 장르 DNA 분석: 장르 {장르}
         - `{{NS_ROOT}}/skills/design/references/genre-dna-framework.md`를 읽고 프레임워크 숙지
      2. R2 플랫폼 전략 분석: 플랫폼 {플랫폼}
```
