// 노출 이름 검사 (Phase 3 D25, Q6, ADR-0011) 와 컨텍스트 파일 블록 함수 (D15)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBlock, outsideBlock, upsertBlock } from '../../lib/render/context-block.ts';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost } from '../../lib/render/hosts.ts';
import { renderTree, type Tree } from '../../lib/render/tree.ts';
import { fixtureSources } from './helpers.ts';

const src = fixtureSources();
const testhost = loadHost(src.hostsDir, 'testhost');
const testproc = loadHost(src.hostsDir, 'testproc');
const base = renderTree(src, { host: testhost, level: 'L2', mode: 'stub' });
const clone = (): Tree => new Map([...base.tree].map(([p, f]) => [p, { ...f }]));

test('정상 트리는 위반 0건', () => {
  assert.deepEqual(checkExposure(base.tree, testhost), []);
  const proc = renderTree(src, { host: testproc, level: 'L0', mode: 'stub' });
  assert.deepEqual(checkExposure(proc.tree, testproc), []);
});

test('위반 픽스처 1: 접두사 없는 스킬', () => {
  const t = clone();
  t.set('.testhost/skills/foo/SKILL.md', { content: '---\nname: foo\ndescription: x\n---\n', kind: 'managed' });
  const errs = checkExposure(t, testhost);
  assert.ok(errs.some((e) => e.includes('.testhost/skills/foo: 노출 스킬 이름에 ns- 접두사가 없다')), errs.join('\n'));
});

test('위반 픽스처 2: name과 디렉토리 불일치', () => {
  const t = clone();
  const p = '.testhost/skills/ns-propose/SKILL.md';
  t.set(p, { content: t.get(p)!.content.replace('name: ns-propose', 'name: propose'), kind: 'managed' });
  assert.ok(checkExposure(t, testhost).some((e) => e.includes('name(propose)이 디렉토리 이름(ns-propose)과 다르다')));
});

test('위반 픽스처 3: 별칭 누락', () => {
  const t = clone();
  t.delete('.testhost/commands/ns-lint.md');
  assert.deepEqual(checkExposure(t, testhost), ['/ns-lint: 별칭이 노출되지 않는다']);
});

test('명령 파일 이름 접두사, 명령 파일 누락, 별칭 스킬 금지', () => {
  const t = renderTree(src, { host: testproc, level: 'L0', mode: 'stub' }).tree;
  t.set('.testproc/prompts/create.md', { content: 'x', kind: 'managed' });
  t.delete('.testproc/prompts/ns-polish.md');
  t.set('.testproc/skills/ns-lint/SKILL.md', { content: '---\nname: ns-lint\ndescription: x\n---\n', kind: 'managed' });
  const errs = checkExposure(t, testproc);
  assert.ok(errs.includes('.testproc/prompts/create.md: 명령 이름에 ns- 접두사가 없다'), errs.join('\n'));
  assert.ok(errs.includes('/ns-polish: 명령이 노출되지 않는다'));
  assert.ok(errs.includes('.testproc/skills/ns-lint: 별칭을 스킬로 만들지 않는 호스트다 (Q5)'));
});

test('사후 검사: 남은 변수, 에이전트 등록 파일, 시스템 프롬프트 주입 (D2, D12)', () => {
  const t = clone();
  t.set('.claude/agents/ns-rule-checker.md', { content: 'x', kind: 'managed' });
  t.set('.novel-studio/agents/x.md', { content: '{{LEVEL}} --append-system-prompt', kind: 'managed' });
  const errs = postcheckTree(t, testhost, base.installJson);
  assert.ok(errs.includes('.claude/agents/ns-rule-checker.md: 호스트 에이전트 등록 파일은 만들지 않는다 (ADR-0014)'));
  assert.ok(errs.includes('남은 설치 시점 변수: .novel-studio/agents/x.md:1: {{LEVEL}}'));
  assert.ok(errs.includes('.novel-studio/agents/x.md: --append-system-prompt는 쓰지 않는다 (ADR-0014)'));
});

const BLOCK = '<!-- novel-studio:begin -->\nnew\n<!-- novel-studio:end -->\n';

test('컨텍스트 블록: 없으면 블록만, 있으면 블록만 교체하고 밖은 보존 (D15)', () => {
  assert.equal(upsertBlock(undefined, BLOCK, 'A'), BLOCK);
  assert.equal(upsertBlock('  \n', BLOCK, 'A'), BLOCK);
  assert.equal(upsertBlock('# 내 규칙\n', BLOCK, 'A'), `# 내 규칙\n\n${BLOCK}`);
  assert.equal(upsertBlock('# 내 규칙', BLOCK, 'A'), `# 내 규칙\n\n${BLOCK}`);
  const old = `앞\n<!-- novel-studio:begin -->\nold\n<!-- novel-studio:end -->\n뒤\n`;
  assert.equal(upsertBlock(old, BLOCK, 'A'), `앞\n${BLOCK}뒤\n`);
  assert.equal(outsideBlock(old, 'A'), '앞\n뒤\n');
  assert.equal(findBlock('x', 'A'), undefined);
});

test('컨텍스트 블록: 마커 손상은 실패 (D15)', () => {
  assert.throws(() => upsertBlock('<!-- novel-studio:begin -->\nx\n', BLOCK, 'AGENTS.md'), /AGENTS\.md: novel-studio 마커가 손상되었다 \(begin 1개, end 0개\)/);
  assert.throws(() => upsertBlock(`${BLOCK}${BLOCK}`, BLOCK, 'A'), /begin 2개, end 2개/);
  assert.throws(() => upsertBlock('<!-- novel-studio:end -->\n<!-- novel-studio:begin -->\n', BLOCK, 'A'), /end 마커가 begin 마커보다 앞/);
});

test('노출 이름 검사: 실제 호스트 5개 × 지원 수준 × stub/copy 모두 위반 0건 (V11.1, V11.2)', async () => {
  const { LEVELS, levelRank, loadHosts } = await import('../../lib/render/hosts.ts');
  const { repoSources } = await import('../../lib/render/tree.ts');
  const { REPO_ROOT } = await import('../helpers.ts');
  const repo = repoSources(REPO_ROOT);
  const hosts = loadHosts(repo.hostsDir);
  assert.deepEqual(hosts.map((h) => h.id), ['antigravity', 'claude-code', 'generic', 'oh-my-pi', 'pi']);
  let n = 0;
  for (const h of hosts) {
    for (const level of LEVELS.filter((l) => levelRank(l) <= levelRank(h.maxLevel))) {
      for (const mode of ['stub', 'copy'] as const) {
        const r = renderTree(repo, { host: h, level, mode });
        assert.deepEqual(checkExposure(r.tree, h), [], `${h.id} ${level} ${mode}`);
        n++;
      }
    }
  }
  assert.equal(n, 2 * (3 + 3 + 1 + 3 + 3));
});
