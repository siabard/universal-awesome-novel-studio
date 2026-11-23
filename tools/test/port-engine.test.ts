import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { readLock } from '../lib/port/lock.ts';
import { listAllFiles } from '../lib/port/output.ts';
import { PORTED_FROM, sha256 } from '../lib/port/ported-from.ts';
import { runPort, type PortOptions } from '../lib/port/run.ts';
import type { Postcheck, Rule } from '../lib/port/types.ts';
import { UPSTREAM_PATH } from '../lib/upstream.ts';
import { FIXTURES, git, makeRoot, tmpDir } from './helpers.ts';

const MINI = path.join(FIXTURES, 'upstream-mini');
const MINI_TARGETS = [
  'agents/reviewer.md',
  'agents/writer.md',
  'skills/alpha/SKILL.md',
  'skills/alpha/references/guide.md',
  'skills/beta/SKILL.md',
];

function miniFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const rel of listAllFiles(MINI)) files[rel] = fs.readFileSync(path.join(MINI, rel), 'utf8');
  return files;
}

function setup(overrides: Partial<PortOptions> = {}) {
  const { root, upstream, commit } = makeRoot(miniFiles());
  const out = path.join(root, 'core');
  const opts: PortOptions = {
    upstreamDir: upstream,
    upstreamPath: UPSTREAM_PATH,
    target: { outDir: out, outLabel: 'core', lockFile: path.join(root, 'port', 'upstream.lock.json'), lockLabel: 'port/upstream.lock.json' },
    forkVersion: '0.0.0',
    rules: [],
    postchecks: [],
    dryRun: false,
    ...overrides,
  };
  return { root, upstream, commit, out, opts };
}

function readTree(dir: string): Record<string, string> {
  const t: Record<string, string> = {};
  for (const rel of listAllFiles(dir)) t[rel] = fs.readFileSync(path.join(dir, rel), 'utf8');
  return t;
}

test('규칙 0개: 대상 파일만 바이트 단위로 복사하고 PORTED_FROM과 lock을 쓴다', () => {
  const { out, opts, commit } = setup();
  const r = runPort(opts);
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.deepEqual(listAllFiles(out), [...MINI_TARGETS, PORTED_FROM].sort());
  for (const rel of MINI_TARGETS) {
    assert.ok(fs.readFileSync(path.join(out, rel)).equals(fs.readFileSync(path.join(MINI, rel))), rel);
  }
  const lock = readLock(opts.target.lockFile);
  assert.deepEqual(lock, {
    deferred: { byTask: {}, total: 0 },
    fork: { version: '0.0.0' },
    overlays: {},
    rules: {},
    upstream: { commit, committedAt: '2026-01-02T03:04:05+09:00', path: UPSTREAM_PATH, version: '9.8.7' },
  });
  const lockText = fs.readFileSync(opts.target.lockFile, 'utf8');
  assert.ok(lockText.endsWith('}\n') && !lockText.endsWith('\n\n'));
  assert.ok(lockText.indexOf('"deferred"') < lockText.indexOf('"fork"'));
  assert.ok(lockText.indexOf('"byTask"') < lockText.indexOf('"total"'));

  const pf = fs.readFileSync(path.join(out, PORTED_FROM), 'utf8');
  assert.match(pf, /직접 편집하지 않는다/);
  assert.ok(pf.includes(`| 커밋 | \`${commit}\` |`));
  assert.ok(pf.includes('| 원본 버전 | 9.8.7 |'));
  assert.ok(pf.includes('| 포크 버전 | 0.0.0 |'));
  for (const rel of MINI_TARGETS) {
    assert.ok(pf.includes(`| \`${rel}\` | \`${sha256(fs.readFileSync(path.join(MINI, rel), 'utf8'))}\` |`), rel);
  }
  assert.doesNotMatch(pf, /생성 시각|\/tmp|\/var\/folders/);
});

test('재현성: 같은 입력으로 두 번 실행하면 출력 전체가 바이트 단위로 같다', () => {
  const a = setup();
  runPort(a.opts);
  const other = path.join(tmpDir(), 'core');
  const lock2 = path.join(path.dirname(other), 'lock.json');
  const r = runPort({ ...a.opts, target: { ...a.opts.target, outDir: other, lockFile: lock2 } });
  assert.equal(r.ok, true);
  assert.deepEqual(readTree(other), readTree(a.out));
  assert.equal(fs.readFileSync(lock2, 'utf8'), fs.readFileSync(a.opts.target.lockFile, 'utf8'));
  // 같은 위치에 다시 실행하면 바뀌는 파일이 없다
  const again = runPort(a.opts);
  assert.deepEqual(again.diffs, []);
});

test('dry-run: 일치하면 성공, 출력 파일을 고치면 파일과 첫 차이 줄을 보고하고 실패한다', () => {
  const { out, opts } = setup();
  runPort(opts);
  const before = readTree(out);
  assert.equal(runPort({ ...opts, dryRun: true }).ok, true);

  const target = path.join(out, 'skills/alpha/SKILL.md');
  const lines = fs.readFileSync(target, 'utf8').split('\n');
  lines[6] = '변조된 줄';
  fs.writeFileSync(target, lines.join('\n'));
  fs.writeFileSync(path.join(out, 'stray.md'), 'x\n');
  fs.rmSync(path.join(out, 'agents/reviewer.md'));
  const r = runPort({ ...opts, dryRun: true });
  assert.equal(r.ok, false);
  assert.deepEqual(r.diffs, [
    { path: 'core/agents/reviewer.md', kind: 'missing' },
    { path: 'core/skills/alpha/SKILL.md', kind: 'changed', line: 7 },
    { path: 'core/stray.md', kind: 'extra' },
  ]);
  // dry-run은 아무것도 쓰지 않는다
  assert.equal(fs.existsSync(path.join(out, 'agents/reviewer.md')), false);
  assert.notDeepEqual(readTree(out), before);
});

test('dry-run: lock이 다르면 실패한다', () => {
  const { opts } = setup();
  runPort(opts);
  fs.writeFileSync(opts.target.lockFile, fs.readFileSync(opts.target.lockFile, 'utf8').replace('0.0.0', '0.0.1'));
  const r = runPort({ ...opts, dryRun: true });
  assert.equal(r.ok, false);
  assert.deepEqual(r.diffs, [{ path: 'port/upstream.lock.json', kind: 'changed', line: 7 }]);
});

test('정리: 원본에서 지운 파일과 출력 디렉토리의 낯선 파일이 사라진다', () => {
  const { upstream, out, opts } = setup();
  runPort(opts);
  fs.writeFileSync(path.join(out, 'skills/beta/extra.md'), 'x\n');
  git(upstream, 'rm', '-q', '-r', 'skills/beta');
  git(upstream, 'commit', '-q', '-m', 'drop beta');
  // 원본 파일 목록 변화는 실패다 (Phase 4 Q9). --accept-files로 받아들이면 정리된다
  const denied = runPort(opts);
  assert.equal(denied.ok, false);
  assert.ok(denied.errors.some((e) => e.endsWith('skills/beta/SKILL.md: 원본에서 파일이 사라졌다 (직전 core/에 있음)')), denied.errors.join('\n'));
  assert.ok(fs.existsSync(path.join(out, 'skills/beta/SKILL.md')));
  const r = runPort({ ...opts, acceptFileChanges: true });
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.ok(r.warnings.includes('원본에서 파일이 사라졌다: skills/beta/SKILL.md'));
  assert.equal(fs.existsSync(path.join(out, 'skills/beta')), false);
  assert.ok(!listAllFiles(out).some((f) => f.startsWith('skills/beta')));
});

test('원본 작업 트리 변경이 있으면 실패하고 아무것도 쓰지 않는다', () => {
  const { upstream, out, opts } = setup();
  fs.appendFileSync(path.join(upstream, 'agents/writer.md'), 'x\n');
  const r = runPort(opts);
  assert.equal(r.ok, false);
  assert.match(r.errors[0]!, /작업 트리에 변경/);
  assert.equal(fs.existsSync(out), false);
  assert.equal(fs.existsSync(opts.target.lockFile), false);
});

const failing: Postcheck = {
  id: 'always-fail',
  description: '테스트용',
  run: (files) => ({ errors: [{ file: files[0]!.path, line: 1, id: 'always-fail', message: '일부러 실패' }] }),
};

test('사후 검사 실패: 기존 출력과 lock을 바꾸지 않는다 (D4)', () => {
  const { upstream, out, opts } = setup();
  runPort(opts);
  const before = readTree(out);
  const lockBefore = fs.readFileSync(opts.target.lockFile, 'utf8');
  fs.appendFileSync(path.join(upstream, 'agents/writer.md'), '새 줄\n');
  git(upstream, 'commit', '-q', '-am', 'change');
  const r = runPort({ ...opts, postchecks: [failing] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.errors, ['agents/reviewer.md:1 [always-fail] 일부러 실패']);
  assert.deepEqual(readTree(out), before);
  assert.equal(fs.readFileSync(opts.target.lockFile, 'utf8'), lockBefore);
});

const upper: Rule = {
  id: 'upper-skill',
  description: '테스트용: alpha를 ALPHA로',
  apply(file) {
    let count = 0;
    const content = file.content.replace(/alpha/g, () => {
      count++;
      return 'ALPHA';
    });
    return { content, count };
  },
};

test('규칙: 적용 결과·횟수를 lock과 PORTED_FROM에 기록하고 횟수가 바뀌면 경고한다', () => {
  const { upstream, out, opts } = setup({ rules: [upper] });
  const first = runPort(opts);
  assert.equal(first.ok, true);
  assert.deepEqual(first.warnings, []);
  assert.ok(fs.readFileSync(path.join(out, 'skills/alpha/SKILL.md'), 'utf8').includes('name: ALPHA'));
  assert.deepEqual(readLock(opts.target.lockFile)?.rules, { 'upper-skill': 4 });
  assert.match(fs.readFileSync(path.join(out, PORTED_FROM), 'utf8'), /\| 1 \| `upper-skill` \| 테스트용: alpha를 ALPHA로 \| 4 \|/);

  fs.appendFileSync(path.join(upstream, 'skills/beta/SKILL.md'), 'alpha\n');
  git(upstream, 'commit', '-q', '-am', 'more alpha');
  const second = runPort(opts);
  assert.equal(second.ok, true);
  assert.ok(second.warnings.includes('규칙 upper-skill: 적용 횟수 변경 4 -> 5'), second.warnings.join('\n'));
});

test('규칙 오류는 port를 실패시킨다', () => {
  const bad: Rule = {
    id: 'bad',
    description: '테스트용',
    apply: (file) => ({ content: file.content, count: 0, errors: file.path === 'agents/writer.md' ? [{ line: 3, id: 'bad', message: '변환 불가' }] : [] }),
  };
  const { opts, out } = setup({ rules: [bad] });
  const r = runPort(opts);
  assert.equal(r.ok, false);
  assert.deepEqual(r.errors, ['agents/writer.md:3 [bad] 변환 불가']);
  assert.equal(fs.existsSync(out), false);
});

test('원본 파일 목록 변화: 새 파일은 실패하고 아무것도 쓰지 않는다. --accept-files로 받아들인다 (Phase 4 Q9)', () => {
  const { upstream, out, opts } = setup();
  runPort(opts);
  const before = readTree(out);
  fs.writeFileSync(path.join(upstream, 'agents', 'newbie.md'), '---\nname: newbie\ndescription: "x"\n---\n본문\n');
  git(upstream, 'add', '-A');
  git(upstream, 'commit', '-q', '-m', 'add agent');
  const r = runPort(opts);
  assert.equal(r.ok, false);
  assert.equal(r.errors[0], 'upstream/awesome-novel-studio/agents/newbie.md: 원본에 새 파일이 있다 (직전 core/에 없음)');
  assert.match(r.errors.at(-1)!, /port --accept-files'로 받아들인다/);
  assert.deepEqual(readTree(out), before);
  // core/ 출력 파일을 지워도 파일 목록 기준(PORTED_FROM.md)은 흔들리지 않는다
  const ok = runPort({ ...opts, acceptFileChanges: true });
  assert.equal(ok.ok, true, ok.errors.join('\n'));
  assert.ok(fs.existsSync(path.join(out, 'agents', 'newbie.md')));
  fs.rmSync(path.join(out, 'agents', 'newbie.md'));
  const dry = runPort({ ...opts, dryRun: true });
  assert.deepEqual(dry.diffs, [{ path: 'core/agents/newbie.md', kind: 'missing' }]);
});

test('스킬 등록: 원본 스킬과 등록 목록이 1:1이 아니면 실패하고 등록할 곳을 알린다 (Phase 4 Q9)', () => {
  const { opts } = setup();
  const missing = runPort({ ...opts, registeredSkills: ['alpha'] });
  assert.equal(missing.ok, false);
  assert.match(missing.errors[0]!, /^upstream\/awesome-novel-studio\/skills\/beta\/SKILL\.md: 스킬 beta가 노출 명령으로 등록되어 있지 않다\. 등록할 곳: port\/commands\.ts의 COMMANDS, templates\/AGENTS\.block\.md의 명령 표\(\/ns-beta\)/);
  // 첫 포팅이라 파일 목록 기준이 없어도 등록 검사는 한다. --accept-files로도 넘어가지 않는다
  assert.equal(runPort({ ...opts, registeredSkills: ['alpha'], acceptFileChanges: true }).ok, false);
  const extra = runPort({ ...opts, registeredSkills: ['alpha', 'beta', 'gamma'] });
  assert.deepEqual(extra.errors, ['port/commands.ts: 등록된 스킬 gamma가 원본에 없다. COMMANDS와 templates/AGENTS.block.md 명령 표에서 지운다']);
  assert.equal(runPort({ ...opts, registeredSkills: ['alpha', 'beta'] }).ok, true);
});
