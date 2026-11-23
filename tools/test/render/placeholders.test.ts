// 설치 시점 변수 치환과 조각 처리 (Phase 3 D2, D4)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fence, fillFragment } from '../../lib/render/fragments.ts';
import { fill, findPlaceholders, INSTALL_VARS, PlaceholderError, stripLeadingComment } from '../../lib/render/placeholders.ts';

test('허용 집합은 6개다 (D2)', () => {
  assert.deepEqual([...INSTALL_VARS], ['NS_ROOT', 'LEVEL', 'LEVEL_NOTE', 'HOST', 'HOST_NOTES', 'MCP_INSTALL_GUIDE', 'HOST_CAPABILITIES']);
});

test('fill: 변수를 채우고 실행 시점 변수 {NAME}은 건드리지 않는다', () => {
  assert.equal(fill('{{NS_ROOT}}/agents/{NNN}-{{LEVEL}}', { NS_ROOT: '.novel-studio', LEVEL: 'L1' }, 'f'), '.novel-studio/agents/{NNN}-L1');
});

test('fill: 집합 밖의 변수는 파일:줄과 함께 모두 보고한다', () => {
  assert.throws(
    () => fill('a\n{{NS_ROOT}} {{NAME}}\nb {{other}}', { NS_ROOT: 'x' }, 'core/skills/a/SKILL.md'),
    (e: unknown) =>
      e instanceof PlaceholderError &&
      e.message.includes('core/skills/a/SKILL.md:2: {{NAME}}') &&
      e.message.includes('core/skills/a/SKILL.md:3: {{other}}'),
  );
});

test('fill: 끼워 넣은 값은 다시 치환하지 않는다', () => {
  assert.equal(fill('{{A}}', { A: '{{B}}', B: 'no' }, 'f'), '{{B}}');
});

test('findPlaceholders: 남은 변수 위치', () => {
  assert.deepEqual(findPlaceholders('x\n{{LEVEL}}', 'p'), ['p:2: {{LEVEL}}']);
  assert.deepEqual(findPlaceholders('{NNN} { {X} }', 'p'), []);
});

test('stripLeadingComment: 맨 앞 주석과 뒤 빈 줄만 지운다', () => {
  assert.equal(stripLeadingComment('<!-- 안내 {{MCP_INSTALL_GUIDE}} -->\n\n본문\n<!-- 남김 -->\n', 'f'), '본문\n<!-- 남김 -->\n');
  assert.equal(stripLeadingComment('본문 <!-- x -->', 'f'), '본문 <!-- x -->');
  assert.throws(() => stripLeadingComment('<!-- 닫히지 않음', 'f'), /f:1: 맨 앞 HTML 주석이 닫히지 않았다/);
});

test('fillFragment: 변수 하나만 있는 줄의 값이 비면 줄을 지운다', () => {
  const f = { text: 'a\n{{X}}\nb {{X}}\n{{Y}}', file: 'frag.md' };
  assert.equal(fillFragment(f, { X: '', Y: 'y' }), 'a\nb \ny');
  assert.throws(() => fillFragment(f, { X: '' }), /frag\.md:4: \{\{Y\}\}/);
});

test('fence: 본문 안 백틱보다 길게, 최소 3개', () => {
  assert.equal(fence('a'), '```text\na\n```');
  assert.equal(fence('x\n```\ny\n```'), '````text\nx\n```\ny\n```\n````');
  assert.equal(fence('inline `code` ````', 'md'), '`````md\ninline `code` ````\n`````');
});
