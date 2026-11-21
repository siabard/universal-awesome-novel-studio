import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { rules } from '../../../port/rules/index.ts';
import { scanTokens } from '../../lib/port/postcheck.ts';

test('규칙 순서는 D2에 고정된 순서를 따른다', () => {
  const order = ['ns-root', 'cross-skill-ref', 'tool-names', 'writing-rules', 'command-prefix'];
  const ids = rules.map((r) => r.id);
  assert.deepEqual(ids, order.filter((id) => ids.includes(id)));
  assert.equal(new Set(ids).size, ids.length);
});

test('규칙 설명(PORTED_FROM.md에 실림)에 금지 토큰이 없다', () => {
  const occ = scanTokens(rules.map((r) => ({ path: r.id, content: r.description })), forbiddenTokens);
  assert.deepEqual(occ, []);
});
