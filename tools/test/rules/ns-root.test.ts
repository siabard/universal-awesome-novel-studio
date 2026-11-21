import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nsRoot } from '../../../port/rules/ns-root.ts';

const apply = (content: string) => nsRoot.apply({ path: 'agents/a.md', content }, { paths: [] });

test('ns-root: 백틱·작은따옴표·괄호·줄 첫머리의 경로 변수를 바꾼다', () => {
  const r = apply("`${CLAUDE_PLUGIN_ROOT}/a.md` '${CLAUDE_PLUGIN_ROOT}/b.md' (${CLAUDE_PLUGIN_ROOT}/c)\n${CLAUDE_PLUGIN_ROOT}/agents/x.md를 읽고\n");
  assert.equal(r.content, "`{{NS_ROOT}}/a.md` '{{NS_ROOT}}/b.md' ({{NS_ROOT}}/c)\n{{NS_ROOT}}/agents/x.md를 읽고\n");
  assert.equal(r.count, 4);
});

test('ns-root: 이미 {{NS_ROOT}}이거나 중괄호 없는 변수는 그대로 둔다', () => {
  const src = '{{NS_ROOT}}/a.md, $CLAUDE_PLUGIN_ROOT, CLAUDE_PLUGIN_ROOT\n';
  const r = apply(src);
  assert.equal(r.content, src);
  assert.equal(r.count, 0);
});
