// 규칙 ns-root (tech_stack 4.1): ${CLAUDE_PLUGIN_ROOT} -> {{NS_ROOT}}
// {{NS_ROOT}}는 설치 시 렌더러(P3)가 .novel-studio/ 경로로 바꾼다.

import type { Rule } from '../../tools/lib/port/types.ts';

const PATTERN = /\$\{CLAUDE_PLUGIN_ROOT\}/g;
export const NS_ROOT = '{{NS_ROOT}}';

export const nsRoot: Rule = {
  id: 'ns-root',
  description: '원본 플러그인 경로 변수를 `{{NS_ROOT}}`로 바꾼다',
  apply(file) {
    let count = 0;
    const content = file.content.replace(PATTERN, () => {
      count++;
      return NS_ROOT;
    });
    return { content, count };
  },
};
