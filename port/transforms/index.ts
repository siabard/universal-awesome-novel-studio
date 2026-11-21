// 2계층 구조 변환 목록 (tech_stack 4.2). 규칙 다음, 오버레이 앞에 선언 순서대로 적용한다.

import type { Rule } from '../../tools/lib/port/types.ts';
import { agentCallTransform, callPhrases, callPhraseTransform } from './agent-call.ts';
import { callSites } from './call-sites.ts';

export const transforms: readonly Rule[] = [agentCallTransform(callSites), callPhraseTransform(callPhrases)];
