// 규칙 command-prefix (D16, ADR-0011)
// 사용자에게 보여 주는 명령 표기 `/create` 등을 `/ns-create` 등으로 바꾼다. 명령 10개와 별칭 2개(lint, revise).
// 경로(`skills/create/`, `{{NS_ROOT}}/skills/polish/...`)와 일반 텍스트("윤문/rewrite")는 경계 조건으로 제외한다
// (port/commands.ts). frontmatter description 안의 명령도 바꾼다 (F-08).

import { PREFIX, unprefixedCommandPattern } from '../commands.ts';
import type { Rule } from '../../tools/lib/port/types.ts';

export const commandPrefix: Rule = {
  id: 'command-prefix',
  description: '명령 표기에 `ns-` 접두사를 붙인다 (경로와 일반 텍스트 제외)',
  apply(file) {
    let count = 0;
    const content = file.content.replace(unprefixedCommandPattern(), (_m: string, name: string) => {
      count++;
      return `/${PREFIX}${name}`;
    });
    return { content, count };
  },
};
