// 규칙 cross-skill-ref (D12, Q5-A)
// 스킬 파일 안의 상대참조 `references/<file>.md`를 고정 경로 `{{NS_ROOT}}/skills/<skill>/references/<file>.md`로 바꾼다.
//   - 같은 스킬에 실존하면 자기 스킬 경로로 바꾼다
//   - 없으면 다른 스킬에서 같은 파일명을 찾아, 유일할 때만 그 스킬 경로로 바꾼다 (원본 결함 보정)
//   - 없거나 여럿이면 실패시킨다. 추측하지 않는다
// 앞 글자가 경로 문자(`/`, 영숫자, `_.-{}$`)이면 상대참조가 아니므로 건드리지 않는다.
// 에이전트 정의(agents/)에는 적용하지 않는다.

import { lineCol, type Issue, type Rule } from '../../tools/lib/port/types.ts';
import { NS_ROOT } from './ns-root.ts';

const SKILL_FILE = /^skills\/([^/]+)\//;
const REF = /(?<![/A-Za-z0-9_.{}$-])references\/([A-Za-z0-9_.-]+\.md)(?![A-Za-z0-9_-])/g;

export const crossSkillRef: Rule = {
  id: 'cross-skill-ref',
  description: '스킬 안의 상대참조 `references/<file>`를 `{{NS_ROOT}}/skills/<skill>/references/<file>`로 바꾼다',
  apply(file, ctx) {
    const skill = SKILL_FILE.exec(file.path)?.[1];
    if (!skill) return { content: file.content, count: 0 };
    let count = 0;
    const errors: Issue[] = [];
    const content = file.content.replace(REF, (whole: string, name: string, offset: number) => {
      const own = `skills/${skill}/references/${name}`;
      let target: string | undefined;
      if (ctx.paths.includes(own)) {
        target = own;
      } else {
        const found = ctx.paths.filter((p) => /^skills\/[^/]+\/references\//.test(p) && p.endsWith(`/references/${name}`));
        if (found.length === 1) target = found[0];
        else {
          const { line, col } = lineCol(file.content, offset);
          errors.push({
            line,
            col,
            id: 'cross-skill-ref',
            message:
              found.length === 0
                ? `참조 대상이 어느 스킬에도 없다: ${whole}`
                : `참조 대상이 여러 스킬에 있어 정할 수 없다: ${whole} (${found.join(', ')})`,
          });
          return whole;
        }
      }
      count++;
      return `${NS_ROOT}/${target}`;
    });
    return { content, count, errors };
  },
};
