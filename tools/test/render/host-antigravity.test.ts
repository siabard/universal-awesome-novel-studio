// Antigravity 어댑터 (P3-T05, Phase 3 D12, Q5, validation V7)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import { renderTree, repoSources } from '../../lib/render/tree.ts';
import { N_EXPOSED, REPO_ROOT } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const host = loadHost(src.hostsDir, 'antigravity');
const render = (level: Level) => renderTree(src, { host, level, mode: 'stub' });

function section(content: string, group: string): string {
  const esc = group.replace(/[{}]/g, '\\$&');
  const m = new RegExp(`(?:\\*\\*리서치 사전 점검\\*\\*[^\\n]*\\n\\n(?:- [^\\n]*\\n)+\\n)?<!-- ns-invoke group=${esc} [\\s\\S]*?<!-- /ns-invoke -->\\n`).exec(content);
  assert.ok(m, group);
  return m[0];
}

test('Antigravity: 산출물 구조, 별칭 스킬 2개, GEMINI.md 없음 (V7.2, V7.5)', () => {
  for (const level of ['L0', 'L1', 'L2'] as const) {
    const r = render(level);
    assert.deepEqual(postcheckTree(r.tree, host, r.installJson), [], level);
    assert.deepEqual(checkExposure(r.tree, host), [], level);
    const paths = [...r.tree.keys()];
    assert.equal(paths.filter((p) => /^\.agent\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_EXPOSED);
    assert.equal(paths.filter((p) => p.startsWith('.agent/')).length, N_EXPOSED);
    assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'WRITING_RULES.md']);
    assert.ok(!paths.includes('GEMINI.md'));
  }
});

test('Antigravity: 별칭 스킬은 대상 스킬의 별칭임을 밝히고 대상 본문을 가리킨다 (V7.3)', () => {
  const r = render('L2');
  const pairs: [string, string][] = [['lint', 'polish'], ['revise', 'rewrite']];
  for (const [alias, target] of pairs) {
    const c = r.tree.get(`.agent/skills/ns-${alias}/SKILL.md`)!.content;
    assert.ok(c.startsWith(`---\nname: ns-${alias}\ndescription: "\`ns-${target}\`의 별칭이다. 사용자가 이 이름으로 실행을 요청했을 때만 쓴다."\n---\n`), alias);
    assert.ok(c.includes(`\`.novel-studio/skills/${target}/SKILL.md\`를 읽고 그 절차를 따른다. 이 스킬은 \`ns-${target}\`의 별칭이다.`), alias);
    // Antigravity 스킬은 $ARGUMENTS를 치환하지 않는다 (실측)
    assert.ok(!c.includes('$ARGUMENTS'), alias);
  }
});

test('Antigravity: L2는 한 응답 invoke_subagent N회, 완료 메시지 대기, 셸 폴링 없음 (V7.4)', () => {
  const r = render('L2');
  const p1 = section(r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content, 'polish-p1-ep{NNN}');
  assert.ok(p1.includes('`invoke_subagent` 도구를 **한 응답에서 4번** 호출해 아래 역할을 동시에 시작한다.'));
  assert.ok(p1.includes('`TypeName`은 `"self"`'));
  assert.ok(p1.includes('셸로 파일을 반복 확인하지 말고 4개의 완료 메시지를 모두 받을 때까지 기다린다.'));
  assert.equal(p1.match(/\(`invoke_subagent`, `TypeName: "self"`\)/g)?.length, 4);
  assert.doesNotMatch(p1, /define_subagent/);
  const l1 = section(render('L1').tree.get('.novel-studio/skills/polish/SKILL.md')!.content, 'polish-p1-ep{NNN}');
  assert.ok(l1.includes('한 응답에서 여러 서브에이전트를 시작하지 않는다.'));
  assert.ok(r.tree.get('AGENTS.md')!.content.includes('`define_subagent`로 역할을 등록하지 않는다.'));
});

test('Antigravity: 대표 블록 스냅샷 L2', () => {
  const r = render('L2');
  const parts = ['# 스냅샷: Antigravity L2 대표 블록 (실제 core/)', ''];
  for (const [skill, group] of [
    ['polish', 'polish-p1-ep{NNN}'],
    ['create', 'create-p1-ep{NNN}'],
    ['propose', 'propose-research'],
  ] as const) {
    parts.push(`## ${skill} / ${group}`, '', section(r.tree.get(`.novel-studio/skills/${skill}/SKILL.md`)!.content, group));
  }
  matchSnapshot('antigravity.L2.md', parts.join('\n'));
});
