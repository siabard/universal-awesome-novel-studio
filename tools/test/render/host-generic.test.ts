// Generic 어댑터 (P3-T06, Phase 3 D11, validation V8)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bufferOutput } from '../../lib/cli.ts';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost } from '../../lib/render/hosts.ts';
import { renderTree, repoSources } from '../../lib/render/tree.ts';
import { main } from '../../ns.ts';
import { N_SKILLS, REPO_ROOT } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const host = loadHost(src.hostsDir, 'generic');
const r = renderTree(src, { host, level: 'L0', mode: 'stub' });

test('Generic: 산출물 구조, 명령 파일 없음 (V8.1)', () => {
  assert.deepEqual(postcheckTree(r.tree, host, r.installJson), []);
  assert.deepEqual(checkExposure(r.tree, host), []);
  const paths = [...r.tree.keys()];
  assert.equal(paths.filter((p) => /^\.agents\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
  assert.equal(paths.filter((p) => p.startsWith('.') && !p.startsWith('.novel-studio/')).length, N_SKILLS);
  assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'WRITING_RULES.md']);
  assert.ok(!r.tree.get('.agents/skills/ns-create/SKILL.md')!.content.includes('$ARGUMENTS'));
});

test('Generic: --level L1은 종료 코드 2 (V8.2)', async () => {
  const io = bufferOutput();
  assert.equal(await main(['build', '--host', 'generic', '--level', 'L1'], io, REPO_ROOT), 2);
  assert.match(io.stderr.join('\n'), /generic의 최대 능력 수준은 L0이다/);
});

test('Generic: 자연어 호출 안내와 MCP 공통 문구 (V8.3, V8.4)', () => {
  const a = r.tree.get('AGENTS.md')!.content;
  assert.ok(a.includes('"ns-create 스킬을 EP001-EP005로 실행해 줘"처럼 스킬 이름으로 요청한다'));
  const rf = r.tree.get('.novel-studio/protocol/research-fallback.md')!.content;
  assert.ok(rf.includes('**웹 검색 MCP 서버 등록**\n\n이 호스트의 문서에서 MCP 서버를 등록하는 방법을 찾아'));
  assert.doesNotMatch(rf, /\{\{[A-Z_]+\}\}/);
});

test('Generic: L0 스냅샷 (polish-p1)', () => {
  const c = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const m = /<!-- ns-invoke group=polish-p1-ep\{NNN\} [\s\S]*?<!-- \/ns-invoke -->\n/.exec(c);
  assert.ok(m);
  matchSnapshot('generic.L0.md', `# 스냅샷: Generic L0 polish-p1 (실제 core/)\n\n${m[0]}`);
});
