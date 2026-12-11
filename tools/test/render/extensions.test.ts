// 확장 정본 렌더링 (S1-T02, S1-T03, ADR-0016, S1 D4 ~ D8)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { EXTENSION_AGENTS, EXTENSION_SKILLS } from '../../../extensions/registry.ts';
import { extensionIssues, unprefixedExtensionPattern } from '../../lib/render/extensions.ts';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { LEVELS, levelRank, listHostIds, loadHost, type Level } from '../../lib/render/hosts.ts';
import { RenderError } from '../../lib/render/invoke.ts';
import { commandTable, renderTree, repoSources, type Sources } from '../../lib/render/tree.ts';
import { copyDir, REPO_ROOT, tmpDir } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const block = fs.readFileSync(path.join(REPO_ROOT, 'templates', 'AGENTS.block.md'), 'utf8');

/** tech_stack 4장 표: 호스트별 ns-smell 노출 파일 */
const EXPOSED: Record<string, string[]> = {
  'claude-code': ['.claude/skills/ns-smell/SKILL.md'],
  pi: ['.pi/prompts/ns-smell.md', '.pi/skills/ns-smell/SKILL.md'],
  'oh-my-pi': ['.omp/prompts/ns-smell.md', '.omp/skills/ns-smell/SKILL.md'],
  antigravity: ['.agent/skills/ns-smell/SKILL.md'],
  generic: ['.agents/skills/ns-smell/SKILL.md'],
};

test('레지스트리와 확장 디렉토리가 1:1이고 core와 이름이 겹치지 않는다', () => {
  assert.deepEqual(extensionIssues(src.extensionsDir, src.coreDir), []);
  assert.deepEqual([...EXTENSION_SKILLS], ['smell']);
  assert.deepEqual([...EXTENSION_AGENTS], ['smell-detector', 'smell-rewriter']);
});

test('접두사 없는 확장 명령: port/commands.ts와 같은 경계 사례 (Q5)', () => {
  const hits = (s: string) => [...s.matchAll(unprefixedExtensionPattern()!)].map((m) => m[1]);
  for (const s of ['/smell', '원고를 다 쓰면 /smell 을 실행', '(/smell)', '`/smell EP001`', '/smell.']) assert.deepEqual(hits(s), ['smell'], s);
  for (const s of [
    'skills/smell/SKILL.md',
    '{{NS_ROOT}}/skills/smell/SKILL.md',
    '{WORK_DIR}/_workspace/smell/ep{NNN}',
    './smell',
    '진단/smell 작업',
    '/smells, /smell-x, /smell_x, /smell/',
    '/ns-smell, /ns-smell EP001',
    'https://example.com/smell',
    'ep{N}/smell',
    '$/smell',
  ]) {
    assert.deepEqual(hits(s), [], s);
  }
  assert.equal(unprefixedExtensionPattern([]), undefined);
});

test('확장 스킬·역할이 .novel-studio/에 렌더링된다 (V2.1)', () => {
  const r = renderTree(src, { host: loadHost(src.hostsDir, 'pi'), level: 'L0', mode: 'stub' });
  for (const p of ['.novel-studio/skills/smell/SKILL.md', '.novel-studio/agents/smell-detector.md', '.novel-studio/agents/smell-rewriter.md']) {
    assert.ok(r.tree.has(p), p);
    assert.equal(r.tree.get(p)!.kind, 'managed', p);
  }
  for (const p of r.tree.keys()) assert.ok(!/PROVENANCE\.md$|registry\.ts$/.test(p), p);
});

test('확장 호출 블록이 수준마다 core와 같은 방식으로 렌더링되고 출력 경로가 같다 (V2.2)', () => {
  const host = loadHost(src.hostsDir, 'pi');
  const outputs = new Set<string>();
  for (const level of ['L0', 'L1', 'L2'] as Level[]) {
    const r = renderTree(src, { host, level, mode: 'stub', model: 'anthropic/test-model' });
    const c = r.tree.get('.novel-studio/skills/smell/SKILL.md')!.content;
    matchSnapshot(`ext-smell.pi.${level}.md`, c);
    for (const g of ['smell-detect-ep{NNN}', 'smell-rewrite-ep{NNN}']) {
      assert.ok(c.includes(`<!-- ns-invoke group=${g} mode=sequential level=${level} -->`), `${level} ${g}`);
    }
    assert.equal(c.match(/<!-- \/ns-invoke -->/g)?.length, 2, level);
    assert.ok(c.includes('.novel-studio/agents/smell-detector.md'), level);
    assert.ok(c.includes('.novel-studio/agents/smell-rewriter.md'), level);
    assert.ok(!c.includes('```ns-invoke'), level);
    const paths = [...c.matchAll(/\{WORK_DIR\}\/_workspace\/(?:smell|_replies)\/[^\s`"]+/g)].map((m) => m[0]).sort();
    outputs.add(JSON.stringify([...new Set(paths)]));
  }
  assert.equal(outputs.size, 1, [...outputs].join('\n'));
  assert.ok([...outputs][0]!.includes('{WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md'));
});

test('5개 호스트의 ns-smell 노출 파일이 tech_stack 4장 표와 같다 (V3.1)', () => {
  assert.deepEqual(listHostIds(src.hostsDir).sort(), Object.keys(EXPOSED).sort());
  for (const id of Object.keys(EXPOSED)) {
    const host = loadHost(src.hostsDir, id);
    for (const level of LEVELS.filter((l) => levelRank(l) <= levelRank(host.maxLevel))) {
      for (const mode of ['stub', 'copy'] as const) {
        const r = renderTree(src, { host, level, mode });
        const got = [...r.tree.keys()].filter((p) => p.includes('ns-smell')).sort();
        assert.deepEqual(got, EXPOSED[id], `${id} ${level} ${mode}`);
        assert.deepEqual(postcheckTree(r.tree, host, r.installJson), [], `${id} ${level} ${mode}`);
      }
    }
  }
});

test('ns-smell 스텁과 명령 파일은 확장 스킬 본문을 가리킨다 (V3.5)', () => {
  const pi = renderTree(src, { host: loadHost(src.hostsDir, 'pi'), level: 'L0', mode: 'stub' }).tree;
  const cmd = pi.get('.pi/prompts/ns-smell.md')!.content;
  assert.match(cmd, /^---\ndescription: "윤문 전에 원고의 AI 냄새를 진단하고 걷어 낸다"\n---\n/);
  assert.ok(cmd.includes('`.novel-studio/skills/smell/SKILL.md`를 읽고') && cmd.includes('$ARGUMENTS'));
  const stub = pi.get('.pi/skills/ns-smell/SKILL.md')!.content;
  assert.ok(stub.startsWith('---\nname: ns-smell\ndescription: "윤문 전 AI 냄새 제거 스킬.'));
  const cc = renderTree(src, { host: loadHost(src.hostsDir, 'claude-code'), level: 'L2', mode: 'stub' }).tree;
  assert.ok(cc.get('.claude/skills/ns-smell/SKILL.md')!.content.includes('$ARGUMENTS'));
});

test('명령 표: /ns-smell 행이 없거나 스킬이 다르거나 모르는 행이 있으면 오류 (V3.3, D6)', () => {
  const ok = commandTable(block, ['smell'], ['smell']);
  assert.deepEqual(ok.map((e) => e.exposed).slice(10, 11), ['ns-smell']);
  const smellRow = /^\| `\/ns-smell` .*\n/m;
  assert.throws(() => commandTable(block.replace(smellRow, ''), ['smell'], ['smell']), /명령 표에 \/ns-smell가 없다/);
  assert.throws(() => commandTable(block.replace('| `/ns-smell` | `smell` |', '| `/ns-smell` | `polish` |'), ['smell'], ['smell']), /\/ns-smell의 스킬이 smell가 아니다/);
  assert.throws(() => commandTable(block, [], []), /명령 표의 \/ns-smell가 port\/commands\.ts에도 extensions\/registry\.ts에도 없다/);
});

/** 저장소 모양의 임시 루트와 그 Sources (확장 정본을 바꿔 가며 시험한다) */
function tempSources(edit: (extDir: string) => void): Sources {
  const root = tmpDir('ns-ext-');
  for (const d of ['core', 'protocol', 'templates', 'hosts', 'extensions']) copyDir(path.join(REPO_ROOT, d), path.join(root, d));
  fs.mkdirSync(path.join(root, 'port'));
  fs.copyFileSync(path.join(REPO_ROOT, 'port', 'upstream.lock.json'), path.join(root, 'port', 'upstream.lock.json'));
  fs.copyFileSync(path.join(REPO_ROOT, 'package.json'), path.join(root, 'package.json'));
  edit(path.join(root, 'extensions'));
  return repoSources(root);
}

test('위반: 레지스트리만 있는 이름, 디렉토리만 있는 이름, core·명령과 같은 이름은 렌더링 오류 (V2.3, D4, D5)', () => {
  const host = loadHost(src.hostsDir, 'pi');
  const cases: [string, (s: Sources) => Sources, RegExp][] = [
    ['레지스트리만', (s) => ({ ...s, extensionRegistry: { skills: ['smell', 'ghost'], agents: [...EXTENSION_AGENTS] } }), /확장 스킬 ghost의 디렉토리 extensions\/skills\/ghost\/가 없다/],
    ['역할 파일 없음', (s) => ({ ...s, extensionRegistry: { skills: ['smell'], agents: ['smell-detector'] } }), /extensions\/agents\/smell-rewriter\.md: .*EXTENSION_AGENTS에 등록되지 않았다/],
  ];
  for (const [label, f, re] of cases) {
    assert.throws(() => renderTree(f(src), { host, level: 'L0', mode: 'stub' }), (e: unknown) => e instanceof RenderError && re.test(e.message), label);
  }
  const extraDir = tempSources((d) => fs.mkdirSync(path.join(d, 'skills', 'stray')));
  assert.throws(() => renderTree(extraDir, { host, level: 'L0', mode: 'stub' }), /extensions\/skills\/stray\/: .*EXTENSION_SKILLS에 등록되지 않았다/);
  const clash = tempSources((d) => {
    fs.cpSync(path.join(d, 'skills', 'smell'), path.join(d, 'skills', 'polish'), { recursive: true });
    fs.copyFileSync(path.join(d, 'agents', 'smell-detector.md'), path.join(d, 'agents', 'rule-checker.md'));
  });
  const issues = extensionIssues(clash.extensionsDir, clash.coreDir, { skills: ['smell', 'polish'], agents: [...EXTENSION_AGENTS, 'rule-checker'] });
  assert.ok(issues.some((i) => /확장 스킬 polish가 core 스킬과 이름이 같다/.test(i)), issues.join('\n'));
  assert.ok(issues.some((i) => /확장 스킬 polish가 노출 명령\(port\/commands\.ts\)과 이름이 같다/.test(i)), issues.join('\n'));
  assert.ok(issues.some((i) => /확장 역할 rule-checker가 core 역할과 이름이 같다/.test(i)), issues.join('\n'));
});

test('확장 디렉토리가 없으면 확장 없이 렌더링하고 노출 검사도 통과한다 (V2.4, D8, Q6)', () => {
  const noExt = tempSources((d) => fs.rmSync(d, { recursive: true }));
  for (const id of Object.keys(EXPOSED)) {
    const host = loadHost(noExt.hostsDir, id);
    const r = renderTree(noExt, { host, level: host.defaultLevel, mode: 'stub' });
    assert.ok(![...r.tree.keys()].some((p) => p.includes('smell')), id);
    assert.deepEqual(checkExposure(r.tree, host), [], id);
  }
});
