// 1계층 규칙 레지스트리 (D2). 배열 순서가 적용 순서다:
//   ns-root -> cross-skill-ref -> tool-names -> writing-rules -> command-prefix

import type { Rule } from '../../tools/lib/port/types.ts';
import { commandPrefix } from './command-prefix.ts';
import { crossSkillRef } from './cross-skill-ref.ts';
import { nsRoot } from './ns-root.ts';
import { toolNames } from './tool-names.ts';
import { writingRules } from './writing-rules.ts';

export const rules: readonly Rule[] = [nsRoot, crossSkillRef, toolNames, writingRules, commandPrefix];
