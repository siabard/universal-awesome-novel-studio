// 확장 정본 레지스트리 (ADR-0016). 확장 스킬·역할 이름의 단일 출처다.
// 렌더러와 ns check(R10)가 extensions/skills/*/, extensions/agents/*.md와 1:1인지 검사한다.

/** 확장 스킬. 호스트에는 ns-<이름>으로 노출된다 */
export const EXTENSION_SKILLS = ['smell'] as const;

/** 확장 역할. .novel-studio/agents/<이름>.md로 설치된다 */
export const EXTENSION_AGENTS = ['smell-detector', 'smell-rewriter'] as const;
