// 공통 렌더 조각 검사 (Phase 3 D4, D6, D9, D12, validation V1.11)
// - templates/render/는 금지 토큰 0건, 그림문자 없음
// - 알림·출력 지시·역할 정의 문구가 프로토콜 문서와 같다

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { scanTokens } from '../../lib/port/postcheck.ts';
import { Fragments } from '../../lib/render/fragments.ts';
import { REPO_ROOT } from '../helpers.ts';

const DIR = path.join(REPO_ROOT, 'templates', 'render');
const names = fs.readdirSync(DIR).filter((n) => n.endsWith('.md')).sort();
const frags = new Fragments([{ dir: DIR, display: 'templates/render' }]);
const protocol = (n: string) => fs.readFileSync(path.join(REPO_ROOT, 'protocol', n), 'utf8');

test('templates/render/: 금지 토큰 0건 (D4, tech_stack 4.7)', () => {
  const files = names.map((n) => ({ path: `templates/render/${n}`, content: fs.readFileSync(path.join(DIR, n), 'utf8') }));
  assert.ok(files.length >= 20);
  assert.deepEqual(scanTokens(files, forbiddenTokens).map((o) => `${o.file}:${o.line} ${o.token}`), []);
});

test('templates/render/: 그림문자 없음, 맨 앞 주석은 닫혀 있다 (C3)', () => {
  for (const n of names) {
    const text = fs.readFileSync(path.join(DIR, n), 'utf8');
    assert.doesNotMatch(text, /\p{Extended_Pictographic}/u, n);
    assert.doesNotThrow(() => frags.get(n), n);
  }
});

test('저하 알림 문구가 capability-levels.md 3.3과 같다 (D9)', () => {
  const doc = protocol('capability-levels.md');
  for (const l of ['L0', 'L1']) {
    const text = frags.get(`notice-${l}.md`).text;
    assert.ok(doc.includes(`  > ${text}\n`), l);
  }
});

test('출력 지시 문단 문구가 invocation.md 6장과 같다 (D6)', () => {
  const doc = protocol('invocation.md');
  const firstLine = (n: string) => frags.get(n).text.split('\n')[0]!;
  assert.ok(doc.includes(`  ${firstLine('output.md')}\n`));
  assert.ok(doc.includes(`  ${firstLine('reads.md')}`));
  const replies = frags.get('replies.md').text.replace('{{ROLE}}', '<role>').replace('{{GROUP}}', '<group>').split('\n');
  assert.ok(doc.includes(`  ${replies[0]}`));
  assert.ok(doc.includes(`  ${replies[1]}`));
  const rm = frags.get('research-mode.md').text.replace('{{RESEARCH_STATUS}}', '<_workspace>/00_research/_status.md');
  assert.ok(doc.includes(`  ${rm}   (needs에 web.search가 있을 때만)`));
});

test('역할 정의 문단이 invocation.md 7.2, ADR-0014와 같다 (D12)', () => {
  const text = frags.get('role-definition.md').text;
  assert.equal(text, '[역할 정의] 작업을 시작하기 전에 {{NS_ROOT}}/agents/{{ROLE}}.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.');
  assert.ok(protocol('invocation.md').includes(`\n${text.replace('{{ROLE}}', '<role>')}\n`));
  const adr = fs.readFileSync(path.join(REPO_ROOT, 'specs', 'archive', '2026-11-20-universal', 'decisions', '0014-role-definition-delivery.md'), 'utf8');
  assert.ok(adr.includes('[역할 정의] 작업을 시작하기 전에 `.novel-studio/agents/<role>.md`를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.'));
});

test('리서치 사전 점검의 알림·경고 문구가 research-fallback.md 3.4, 3.6과 같다', () => {
  const doc = protocol('research-fallback.md');
  const text = frags.get('research-precheck.md').text;
  const quoted = [...text.matchAll(/: `(\[(?:알림|경고)\][^`]+)`$/gm)].map((m) => m[1]!);
  assert.equal(quoted.length, 2);
  for (const q of quoted) assert.ok(doc.includes(`  > ${q}\n`), q);
});
