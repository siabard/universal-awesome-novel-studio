// 2계층 구조 변환 목록 (tech_stack 4.2). 규칙 다음, 오버레이 앞에 선언 순서대로 적용한다.
//
// ENABLED_TASKS: 호출 지점 표·호출 문구 표의 항목 중 실제로 바꿀 작업 (plan 6.6).
// 꺼진 항목도 1:1 대응과 기대 횟수는 검사한다. 모든 작업이 켜지면 P2 Exit에서 task 필드와 함께 지운다.

import type { Rule } from '../../tools/lib/port/types.ts';
import { agentCallTransform, callPhrases, callPhraseTransform } from './agent-call.ts';
import { callSites } from './call-sites.ts';

export const ENABLED_TASKS: ReadonlySet<string> = new Set<string>(['P2-T06', 'P2-T07', 'P2-T08']);

export const transforms: readonly Rule[] = [
  agentCallTransform(callSites, ENABLED_TASKS),
  callPhraseTransform(callPhrases, ENABLED_TASKS),
];
