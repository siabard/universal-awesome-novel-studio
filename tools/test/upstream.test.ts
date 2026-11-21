import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import {
  checkIntegrity,
  isInitialized,
  listTargetFiles,
  loadUpstream,
  readUpstreamInfo,
  UPSTREAM_PATH,
} from '../lib/upstream.ts';
import { main } from '../ns.ts';
import { copyDir, FIXTURES, git, makeRoot, REPO_ROOT, tmpDir } from './helpers.ts';

const REAL = path.join(REPO_ROOT, UPSTREAM_PATH);
const SUBMODULE_HINT = '서브모듈이 비어 있다. 저장소 루트에서 git submodule update --init을 실행한다';

function miniRoot() {
  const files: Record<string, string> = {};
  const src = path.join(FIXTURES, 'upstream-mini');
  for (const rel of fs.readdirSync(src, { recursive: true, encoding: 'utf8' })) {
    const p = path.join(src, rel);
    if (fs.statSync(p).isFile()) files[rel.split(path.sep).join('/')] = fs.readFileSync(p, 'utf8');
  }
  return makeRoot(files);
}

// --- 실제 서브모듈 통합 테스트 (D21). 서브모듈이 비어 있으면 실패한다 ---

test('실제 원본: 대상 38개, frontmatter 28개, 키는 name과 description뿐', () => {
  assert.ok(isInitialized(REAL), SUBMODULE_HINT);
  const files = loadUpstream(REAL);
  assert.equal(files.length, 38);
  assert.equal(files.filter((f) => f.path.startsWith('agents/')).length, 18);
  assert.equal(files.filter((f) => f.path.endsWith('/SKILL.md')).length, 10);
  assert.equal(files.filter((f) => f.path.includes('/references/')).length, 10);
  const withFm = files.filter((f) => f.frontmatter);
  assert.equal(withFm.length, 28);
  for (const f of withFm) {
    assert.deepEqual(Object.keys(f.frontmatter!.data).sort(), ['description', 'name'], f.path);
    assert.equal(typeof f.frontmatter!.data['description'], 'string');
  }
  for (const f of files.filter((x) => x.path.includes('/references/'))) {
    assert.equal(f.frontmatter, undefined, f.path);
  }
  // 경로 사전순
  const paths = files.map((f) => f.path);
  assert.deepEqual(paths, [...paths].sort());
});

test('실제 원본: 커밋·버전 조회와 무결성', () => {
  assert.ok(isInitialized(REAL), SUBMODULE_HINT);
  const info = readUpstreamInfo(REAL);
  assert.match(info.commit, /^[0-9a-f]{40}$/);
  assert.match(info.committedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/);
  assert.match(info.version, /^\d+\.\d+\.\d+/);
  assert.deepEqual(checkIntegrity(REAL).errors, []);
});

// --- 합성 픽스처 ---

test('픽스처: 대상 파일만 사전순으로 읽는다 (루트 파일·비대상 파일 제외)', () => {
  const { upstream } = miniRoot();
  assert.deepEqual(listTargetFiles(upstream), [
    'agents/reviewer.md',
    'agents/writer.md',
    'skills/alpha/SKILL.md',
    'skills/alpha/references/guide.md',
    'skills/beta/SKILL.md',
  ]);
  const info = readUpstreamInfo(upstream);
  assert.equal(info.version, '9.8.7');
  assert.equal(info.committedAt, '2026-01-02T03:04:05+09:00');
});

test('작업 트리 변경을 감지한다 (수정·추가 파일)', () => {
  const { upstream } = miniRoot();
  assert.deepEqual(checkIntegrity(upstream).errors, []);
  fs.appendFileSync(path.join(upstream, 'agents/writer.md'), '변경\n');
  fs.writeFileSync(path.join(upstream, 'untracked.md'), 'x\n');
  const r = checkIntegrity(upstream, undefined, 'U');
  assert.equal(r.errors.length, 3);
  assert.match(r.errors[0]!, /작업 트리에 변경이 있다 \(2건\)/);
  assert.ok(r.errors.some((e) => e.includes('U/agents/writer.md [M]')));
  assert.ok(r.errors.some((e) => e.includes('U/untracked.md [??]')));
});

test('upstream status: 깨끗하면 0, 작업 트리 변경이 있으면 1', async () => {
  const { root, upstream, commit } = miniRoot();
  let io = bufferOutput();
  assert.equal(await main(['upstream', 'status'], io, root), 0);
  const out = io.stdout.join('\n');
  assert.ok(out.includes(`커밋: ${commit.slice(0, 7)} (${commit})`));
  assert.ok(out.includes('버전: 9.8.7'));
  assert.ok(out.includes('작업 트리: 깨끗함'));
  assert.ok(out.includes('대상 파일: 5개 (frontmatter 있음 4개)'));
  assert.ok(out.includes('lock: 아직 port 안 함'));

  fs.appendFileSync(path.join(upstream, 'skills/beta/SKILL.md'), '변경\n');
  io = bufferOutput();
  assert.equal(await main(['upstream', 'status'], io, root), 1);
  assert.ok(io.stdout.includes('작업 트리: 변경 있음'));
  assert.ok(io.stderr.some((l) => l.includes('작업 트리에 변경이 있다')));
});

test('upstream status: lock과의 일치 여부', async () => {
  const { root, commit } = miniRoot();
  const lockFile = path.join(root, 'port', 'upstream.lock.json');
  fs.mkdirSync(path.dirname(lockFile), { recursive: true });
  const lock = (c: string, v: string) =>
    JSON.stringify({
      deferred: { byTask: {}, total: 0 },
      fork: { version: '0.0.0' },
      overlays: {},
      rules: {},
      upstream: { commit: c, committedAt: 'x', path: UPSTREAM_PATH, version: v },
    });
  fs.writeFileSync(lockFile, lock(commit, '9.8.7'));
  let io = bufferOutput();
  assert.equal(await main(['upstream', 'status'], io, root), 0);
  assert.ok(io.stdout.includes('lock: 커밋 일치, 버전 일치'));

  fs.writeFileSync(lockFile, lock('0'.repeat(40), '1.0.0'));
  io = bufferOutput();
  assert.equal(await main(['upstream', 'status'], io, root), 0);
  assert.ok(io.stdout.includes('lock: 커밋 불일치 (lock 0000000), 버전 불일치 (lock 1.0.0)'));
});

test('서브모듈 미초기화: 빈 디렉토리면 초기화 안내와 함께 1', async () => {
  const root = tmpDir();
  copyDir(path.join(FIXTURES, 'upstream-mini'), path.join(root, 'other'));
  git(root, 'init', '-q');
  fs.mkdirSync(path.join(root, UPSTREAM_PATH), { recursive: true });
  const io = bufferOutput();
  assert.equal(await main(['upstream', 'status'], io, root), 1);
  assert.ok(io.stderr.some((l) => l.includes('git submodule update --init')));
});

test('core/ 파일 집합과 다르면 경고한다 (추가·삭제)', () => {
  const { upstream } = miniRoot();
  const expected = ['agents/gone.md', 'agents/reviewer.md', 'agents/writer.md', 'skills/alpha/SKILL.md', 'skills/alpha/references/guide.md'];
  const r = checkIntegrity(upstream, expected);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, ['원본에 새 파일이 있다: skills/beta/SKILL.md', '원본에서 파일이 사라졌다: agents/gone.md']);
});
