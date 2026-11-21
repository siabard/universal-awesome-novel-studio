// 사용자에게 노출하는 명령 이름 (ADR-0011). command-prefix 규칙, 금지 토큰, AGENTS.md 템플릿 검사가 함께 쓴다.

/** 명령 10개 */
export const COMMANDS = [
  'propose',
  'design',
  'design-big',
  'design-small',
  'bootstrap',
  'character',
  'plot-hook',
  'create',
  'polish',
  'rewrite',
] as const;

/** 별칭 2개 (polish의 lint, rewrite의 revise) */
export const ALIASES = ['lint', 'revise'] as const;

export const PREFIX = 'ns-';

/** 긴 이름이 먼저 맞도록 길이 내림차순 */
const NAMES = [...COMMANDS, ...ALIASES].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));

/**
 * 접두사 없는 명령 표기 `/name`.
 * 경계 조건은 감사 정규식(claude-dependencies.md 2.1 `command`)과 같고, 앞 글자 조건에 모든 문자(\p{L})·숫자(\p{N})를
 * 더해 "윤문/rewrite" 같은 일반 표기를 제외한다.
 *   앞: 문자·숫자·`_./{}$-`가 아님 (경로 `skills/create/`, `./create`, `{{NS_ROOT}}/...`, URL 제외)
 *   뒤: 영숫자·`_/-`가 아님 (`/creates`, `/create-x`, `/create/` 제외)
 * 캡처 그룹 1은 명령 이름이다.
 */
export function unprefixedCommandPattern(): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}_./{}$-])/(${NAMES.join('|')})(?![A-Za-z0-9_/-])`, 'gu');
}
