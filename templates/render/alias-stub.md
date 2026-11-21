<!-- 명령 파일 체계가 없는 호스트의 별칭 스킬 스텁 (Q5). 변수: EXPOSED_NAME, TARGET_EXPOSED, SKILL, ARGS_LINE, PREFIX_NOTE -->
---
name: {{EXPOSED_NAME}}
description: "`{{TARGET_EXPOSED}}`의 별칭이다. 사용자가 이 이름으로 실행을 요청했을 때만 쓴다."
---

프로젝트 루트(작업 디렉토리)의 `{{NS_ROOT}}/skills/{{SKILL}}/SKILL.md`를 읽고 그 절차를 따른다. 이 스킬은 `{{TARGET_EXPOSED}}`의 별칭이다.
{{ARGS_LINE}}

{{PREFIX_NOTE}}
