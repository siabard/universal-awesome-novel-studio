// ns update / uninstall (P3-T08, Phase 3 D19, D20, validation V10)

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import { main } from '../ns.ts';
import { tmpDir, writeFiles } from './helpers.ts';
import { fixtureRoot, readTreeDir } from './render/helpers.ts';

async function ns(root: string, ...args: string[]) {
  const io = bufferOutput();
  const code = await main(args, io, root);
  return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n') };
}

const NOVEL = {
  'design/bootstrap.md': '# 부트스트랩\n',
  'design/character.md': '# 캐릭터\n',
  'episode/ep001.md': '1화 본문\n',
  'revision/log.md': '기록\n',
  '_workspace/_status/polish-p1-ep001.md': '# polish-p1-ep001\n- rule-checker: done (attempt 1)\nupdated: 완료\n',
  '_workspace/_handoff/concept-builder__character-architect.md': '# 핸드오프\n',
  '_workspace/_replies/polish-p3-ep001/revision-reviewer.md': '# revision-reviewer 응답 (polish-p3-ep001, attempt 1)\nPASS\n',
  '_workspace/_tasks/polish-p1-ep001/rule-checker.md': '작업 지시\n',
  '_workspace/00_research/_status.md': 'mode: skipped\n',
  'novel-config.md': 'writing_rules: WRITING_RULES.md\n',
};

const hash = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const read = (t: string, p: string) => fs.readFileSync(path.join(t, p), 'utf8');

async function installed(host = 'pi', extra: string[] = []) {
  const root = fixtureRoot();
  const target = tmpDir();
  writeFiles(target, NOVEL);
  const r = await ns(root, 'install', '--host', host, ...extra, '--target', target);
  assert.equal(r.code, 0, r.err);
  return { root, target };
}

test('update: 사용자 수정 파일은 바이트 그대로, <path>.new 생성, 종료 코드 0 (D19, V10.2)', async () => {
  const { root, target } = await installed();
  const p = '.novel-studio/agents/rule-checker.md';
  const mine = `${read(target, p)}\n사용자 메모\n`;
  fs.writeFileSync(path.join(target, p), mine);
  // 새 렌더링이 달라지도록 정본을 바꾼다
  fs.appendFileSync(path.join(root, 'core', 'agents', 'rule-checker.md'), '\n정본 변경\n');
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.equal(read(target, p), mine);
  assert.ok(read(target, `${p}.new`).endsWith('\n정본 변경\n'));
  assert.match(r.out, /보호\(\.new\) 1/);
  assert.ok(r.out.includes(`- ${p} (-> ${p}.new)`));
  // 다시 update해도 같은 .new, 사용자 파일 그대로
  const again = await ns(root, 'update', '--target', target);
  assert.equal(again.code, 0);
  assert.equal(read(target, p), mine);
});

test('update: 고치지 않은 파일은 새 내용으로, 사용자 수정이 새 내용과 같으면 .new 없음 (D19)', async () => {
  const { root, target } = await installed();
  const a = '.novel-studio/agents/story-analyst.md';
  const b = '.novel-studio/agents/alive-enhancer.md';
  fs.appendFileSync(path.join(root, 'core', 'agents', 'story-analyst.md'), '\n변경 A\n');
  fs.appendFileSync(path.join(root, 'core', 'agents', 'alive-enhancer.md'), '\n변경 B\n');
  // 사용자가 b를 정본 변경과 같게 미리 고쳤다
  fs.writeFileSync(path.join(target, b), `${read(target, b)}\n변경 B\n`);
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.ok(read(target, a).endsWith('\n변경 A\n'));
  assert.ok(!fs.existsSync(path.join(target, `${b}.new`)));
  const ij = JSON.parse(read(target, '.novel-studio/install.json'));
  assert.equal(ij.files[b].sha256, hash(read(target, b)));
  assert.match(r.out, /갱신 1/);
});

test('update: 사용자가 지운 파일은 다시 만들고 알린다 (D19)', async () => {
  const { root, target } = await installed();
  const p = '.pi/prompts/ns-create.md';
  const orig = read(target, p);
  fs.rmSync(path.join(target, p));
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0);
  assert.equal(read(target, p), orig);
  assert.match(r.out, /재생성 1/);
  assert.ok(r.out.includes(`- ${p}`));
});

test('update: 새 렌더링에서 빠진 파일은 고치지 않았으면 지우고, 고쳤으면 남긴다 (D19)', async () => {
  const { root, target } = await installed();
  const a = '.novel-studio/skills/polish/references/12-axes.md';
  const b = '.novel-studio/skills/rewrite/references/rewrite-quality-criteria.md';
  fs.appendFileSync(path.join(target, b), '\n내 메모\n');
  fs.rmSync(path.join(root, 'core', 'skills', 'polish', 'references', '12-axes.md'));
  fs.rmSync(path.join(root, 'core', 'skills', 'rewrite', 'references', 'rewrite-quality-criteria.md'));
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.ok(!fs.existsSync(path.join(target, a)));
  assert.ok(fs.existsSync(path.join(target, b)));
  assert.match(r.out, /제거 1, 남김 1/);
  const ij = JSON.parse(read(target, '.novel-studio/install.json'));
  assert.ok(!(a in ij.files) && !(b in ij.files));
});

test('update: 확장 없이 설치한 대상에 확장을 더하고, 사용자 수정·소설 산출물은 그대로, uninstall은 확장도 지운다 (S1-T04, Q7)', async () => {
  const root = fixtureRoot();
  const ext = tmpDir();
  fs.renameSync(path.join(root, 'extensions'), path.join(ext, 'extensions'));
  const target = tmpDir();
  writeFiles(target, NOVEL);
  assert.equal((await ns(root, 'install', '--host', 'pi', '--target', target)).code, 0);
  const smellFiles = [
    '.novel-studio/agents/smell-detector.md',
    '.novel-studio/agents/smell-rewriter.md',
    '.novel-studio/skills/smell/SKILL.md',
    '.novel-studio/skills/smell/references/rewrite-guide.md',
    '.novel-studio/skills/smell/references/smell-catalog.md',
    '.pi/prompts/ns-smell.md',
    '.pi/skills/ns-smell/SKILL.md',
  ];
  for (const p of smellFiles) assert.ok(!fs.existsSync(path.join(target, p)), p);
  const mine = '.novel-studio/agents/rule-checker.md';
  const original = read(target, mine);
  const mineContent = `${original}\n사용자 메모\n`;
  fs.writeFileSync(path.join(target, mine), mineContent);
  const novelHashes = Object.keys(NOVEL).map((p) => hash(read(target, p)));
  // 확장 이전 설치본의 WRITING_RULES.md(seed)에는 AI 냄새 절이 없다. update는 seed를 건드리지 않는다 (S2-T05)
  const oldRules = read(target, 'WRITING_RULES.md').replace(/\n## AI 냄새 예외·추가 규칙\n[\s\S]*?(?=\n## )/, '');
  fs.writeFileSync(path.join(target, 'WRITING_RULES.md'), oldRules);

  fs.renameSync(path.join(ext, 'extensions'), path.join(root, 'extensions'));
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, new RegExp(`새로 만듦 ${smellFiles.length}, 갱신 0,`));
  for (const p of smellFiles) assert.ok(fs.existsSync(path.join(target, p)), p);
  // 고친 관리 파일은 바이트 그대로, 새 렌더링은 기존 규칙(D19)대로 .new에
  assert.equal(read(target, mine), mineContent);
  assert.equal(read(target, `${mine}.new`), original);
  assert.deepEqual(Object.keys(NOVEL).map((p) => hash(read(target, p))), novelHashes);
  assert.equal(read(target, 'WRITING_RULES.md'), oldRules);
  assert.ok(!oldRules.includes('AI 냄새') && !fs.existsSync(path.join(target, 'WRITING_RULES.md.new')));
  const ij = JSON.parse(read(target, '.novel-studio/install.json'));
  for (const p of smellFiles) assert.equal(ij.files[p].sha256, hash(read(target, p)), p);

  assert.equal((await ns(root, 'uninstall', '--target', target)).code, 0);
  for (const p of smellFiles) assert.ok(!fs.existsSync(path.join(target, p)), p);
  assert.deepEqual(Object.keys(NOVEL).map((p) => hash(read(target, p))), novelHashes);
});

test('install: 확장 파일은 managed로 기록되고, 두 번째 설치는 바꾸지 않으며, 기록 밖 같은 경로는 .new, 호스트 전환은 이전 노출을 지운다 (S1-T04)', async () => {
  const root = fixtureRoot();
  const target = tmpDir();
  writeFiles(target, { ...NOVEL, '.pi/prompts/ns-smell.md': '내가 만든 명령\n', '_workspace/smell/ep001/diagnosis-A.md': '# 보고서\n' });
  const first = await ns(root, 'install', '--host', 'pi', '--target', target);
  assert.equal(first.code, 0, first.err);
  assert.equal(read(target, '.pi/prompts/ns-smell.md'), '내가 만든 명령\n');
  assert.ok(read(target, '.pi/prompts/ns-smell.md.new').includes('`.novel-studio/skills/smell/SKILL.md`를 읽고'));
  const ij = JSON.parse(read(target, '.novel-studio/install.json'));
  assert.equal(ij.schema, 1);
  for (const p of ['.novel-studio/agents/smell-detector.md', '.novel-studio/skills/smell/SKILL.md', '.pi/skills/ns-smell/SKILL.md']) {
    assert.equal(ij.files[p].kind, 'managed', p);
  }
  const before = readTreeDir(target);
  const again = await ns(root, 'install', '--host', 'pi', '--target', target);
  assert.equal(again.code, 0, again.err);
  assert.match(again.out, /새로 만듦 0, 갱신 0,/);
  assert.deepEqual(readTreeDir(target), before);

  fs.rmSync(path.join(target, '.pi/prompts/ns-smell.md.new'));
  fs.rmSync(path.join(target, '.pi/prompts/ns-smell.md'));
  const sw = await ns(root, 'install', '--host', 'claude-code', '--switch-host', '--target', target);
  assert.equal(sw.code, 0, sw.err);
  assert.ok(!fs.existsSync(path.join(target, '.pi/skills/ns-smell')));
  assert.ok(fs.existsSync(path.join(target, '.claude/skills/ns-smell/SKILL.md')));
  assert.equal(read(target, '_workspace/smell/ep001/diagnosis-A.md'), '# 보고서\n');

  assert.equal((await ns(root, 'uninstall', '--target', target)).code, 0);
  assert.ok(!fs.existsSync(path.join(target, '.novel-studio/skills/smell')));
  assert.ok(!fs.existsSync(path.join(target, '.claude/skills/ns-smell')));
  assert.equal(read(target, '_workspace/smell/ep001/diagnosis-A.md'), '# 보고서\n');
});

test('update: 설치 기록의 수준·모델을 그대로 쓴다', async () => {
  const { root, target } = await installed('pi', ['--level', 'L2', '--model', 'm1']);
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /\[update\] 호스트 pi, 능력 수준 L2/);
  assert.match(r.out, /새로 만듦 0, 갱신 0/);
  assert.ok(read(target, '.novel-studio/skills/polish/SKILL.md').includes('pi -p --no-session --model m1 @"'));
});

test('update: 기본 수준이 바뀌어도 설치 기록의 수준을 유지한다 (Oh My Pi L2 → 기본 L0, S5-T05, ADR-0022)', async () => {
  const root = fixtureRoot();
  const hostFile = path.join(root, 'hosts', 'oh-my-pi', 'host.json');
  const h = JSON.parse(fs.readFileSync(hostFile, 'utf8'));
  // 0.1.0 어댑터(기본 L2)로 옵션 없이 설치한 대상
  fs.writeFileSync(hostFile, JSON.stringify({ ...h, defaultLevel: 'L2' }));
  const target = tmpDir();
  writeFiles(target, NOVEL);
  assert.equal((await ns(root, 'install', '--host', 'oh-my-pi', '--target', target)).code, 0);
  fs.writeFileSync(hostFile, JSON.stringify({ ...h, defaultLevel: 'L0' }));
  const r = await ns(root, 'update', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /\[update\] 호스트 oh-my-pi, 능력 수준 L2/);
  assert.match(r.out, /새로 만듦 0, 갱신 0/);
  assert.equal(JSON.parse(read(target, '.novel-studio/install.json')).level, 'L2');
  // 새 설치는 기본 L0
  const fresh = tmpDir();
  assert.equal((await ns(root, 'install', '--host', 'oh-my-pi', '--target', fresh)).code, 0);
  assert.equal(JSON.parse(read(fresh, '.novel-studio/install.json')).level, 'L0');
});

test('uninstall: 소설 산출물 해시 무변경, 고친 관리 파일과 seed는 남고, 블록만 지운다 (D20, V10.3 ~ V10.5)', async () => {
  const { root, target } = await installed('claude-code');
  // 사용자 내용이 있는 AGENTS.md (블록 밖 보존), 블록뿐인 CLAUDE.md (파일 삭제)
  const agents = read(target, 'AGENTS.md');
  fs.writeFileSync(path.join(target, 'AGENTS.md'), `# 내 메모\n\n${agents}\n## 끝\n`);
  const modified = '.novel-studio/protocol/blackboard.md';
  fs.appendFileSync(path.join(target, modified), '\n내 주석\n');
  writeFiles(target, { '.claude/settings.local.json': '{}\n', '.claude/skills/my-own/SKILL.md': '---\nname: my-own\n---\n' });
  const novelPaths = [...Object.keys(NOVEL), 'WRITING_RULES.md'];
  const before = new Map(novelPaths.map((p) => [p, hash(read(target, p))]));

  const r = await ns(root, 'uninstall', '--target', target);
  assert.equal(r.code, 0, r.err);
  for (const [p, h] of before) assert.equal(hash(read(target, p)), h, p);
  assert.equal(read(target, 'AGENTS.md'), '# 내 메모\n\n\n## 끝\n');
  assert.ok(!fs.existsSync(path.join(target, 'CLAUDE.md')));
  assert.ok(fs.existsSync(path.join(target, modified)));
  assert.ok(r.out.includes(`- ${modified}`));
  assert.ok(!fs.existsSync(path.join(target, '.novel-studio', 'install.json')));
  // 기록에 없는 파일은 그대로, 비게 된 디렉토리만 정리
  assert.equal(read(target, '.claude/settings.local.json'), '{}\n');
  assert.ok(fs.existsSync(path.join(target, '.claude', 'skills', 'my-own', 'SKILL.md')));
  assert.ok(!fs.existsSync(path.join(target, '.claude', 'skills', 'ns-propose')));
  assert.ok(!fs.existsSync(path.join(target, '.claude', 'commands')));
  assert.ok(!fs.existsSync(path.join(target, '.novel-studio', 'agents')));
  const left = [...readTreeDir(target).keys()].sort();
  assert.deepEqual(
    left,
    [...novelPaths, 'AGENTS.md', '.claude/settings.local.json', '.claude/skills/my-own/SKILL.md', modified].sort(),
  );
});

test('uninstall: 블록뿐인 AGENTS.md는 지우고 빈 .novel-studio도 정리한다', async () => {
  const root = fixtureRoot();
  const target = tmpDir();
  assert.equal((await ns(root, 'install', '--host', 'generic', '--target', target)).code, 0);
  assert.equal((await ns(root, 'uninstall', '--target', target)).code, 0);
  assert.deepEqual([...readTreeDir(target).keys()], ['WRITING_RULES.md']);
  assert.ok(!fs.existsSync(path.join(target, '.novel-studio')));
  assert.ok(!fs.existsSync(path.join(target, '.agents')));
});

test('install.json이 없으면 update·uninstall은 종료 코드 2 (V10.6)', async () => {
  const root = fixtureRoot();
  const target = tmpDir();
  writeFiles(target, NOVEL);
  for (const cmd of ['update', 'uninstall']) {
    const r = await ns(root, cmd, '--target', target);
    assert.equal(r.code, 2, cmd);
    assert.match(r.err, /설치 기록이 없다/);
  }
  assert.equal((await ns(root, 'update', '--target', path.join(target, 'nope'))).code, 2);
});
