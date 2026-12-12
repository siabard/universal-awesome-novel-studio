// ns build, ns hosts CLI (Phase 3 D1, D11, D21, D24, D26, validation V1.12 ~ V1.14)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../../lib/cli.ts';
import { main, REPO_ROOT } from '../../ns.ts';
import { tmpDir, writeFiles } from '../helpers.ts';
import { fixtureRoot, readTreeDir } from './helpers.ts';

async function ns(root: string, ...args: string[]) {
  const io = bufferOutput();
  const code = await main(args, io, root);
  return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n') };
}

test('build 사용법 오류는 종료 코드 2와 한국어 메시지 (V1.13)', async () => {
  const cases: [string[], RegExp][] = [
    [['build'], /--host가 필요하다/],
    [['build', '--host', 'nope'], /모르는 호스트: nope/],
    [['build', '--host', 'pi', '--level', 'L3'], /--level은 L0, L1, L2 중 하나다: L3/],
    [['build', '--host', 'generic', '--level', 'L1'], /generic의 최대 능력 수준은 L0이다/],
    [['build', '--host', 'claude-code', '--model', 'x'], /--model은 자식 프로세스 모델을 지정하는 호스트에서만 쓴다/],
    [['build', '--host', 'pi', '--mode', 'link'], /--mode는 stub 또는 copy다/],
    [['build', '--host', 'pi', '--model', 'a;rm'], /--model 값에 쓸 수 없는 글자/],
    [['build', '--host', 'pi', '--bogus'], /사용법 오류/],
  ];
  for (const [args, re] of cases) {
    const r = await ns(REPO_ROOT, ...args);
    assert.equal(r.code, 2, args.join(' '));
    assert.match(r.err, re, args.join(' '));
  }
});

test('hosts: 5개 호스트 표 (V1.13, D26)', async () => {
  const r = await ns(REPO_ROOT, 'hosts');
  assert.equal(r.code, 0);
  const lines = r.out.split('\n');
  assert.match(lines[0]!, /^호스트\s+이름\s+등급\s+기본\s+최대\s+스킬 위치\s+명령$/);
  const rows: [string, string][] = [['antigravity', 'L2 +L2'], ['claude-code', 'L2 +L2'], ['generic', 'L0 +L0'], ['oh-my-pi', 'L0 +L2'], ['pi', 'L0 +L2']];
  for (const [id, lv] of rows) {
    assert.ok(lines.some((l) => new RegExp(`^${id} .* ${lv} `).test(l)), id);
  }
  // 명령 파일 수 = 원본 명령 10 + 별칭 2 + 확장 1 (S5, 설치 결과와 같다)
  for (const id of ['pi', 'oh-my-pi']) assert.ok(lines.some((l) => l.startsWith(`${id} `) && l.endsWith('(13개)')), id);
});

test('build: 출력은 install.json 포함, 두 번 해도 바이트가 같다 (D1, V1.12)', async () => {
  const root = fixtureRoot();
  const a = path.join(tmpDir(), 'a');
  const b = path.join(tmpDir(), 'b');
  const r1 = await ns(root, 'build', '--host', 'testproc', '--level', 'L2', '--model', 'm1', '--out', a);
  assert.equal(r1.code, 0, r1.err);
  assert.match(r1.out, /\[build\] 호스트 testproc \(Test Proc\), 능력 수준 L2, 모드 stub/);
  assert.equal((await ns(root, 'build', '--host', 'testproc', '--level', 'L2', '--model', 'm1', '--out', b)).code, 0);
  const ta = readTreeDir(a);
  assert.deepEqual(ta, readTreeDir(b));
  const ij = JSON.parse(ta.get('.novel-studio/install.json')!);
  assert.equal(ij.host, 'testproc');
  assert.equal(ij.model, 'm1');
  const written = [...ta.keys()].filter((p) => p !== '.novel-studio/install.json').sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
  assert.deepEqual(Object.keys(ij.files), written);
});

test('build: L0에서 --model은 기록하고 경고한다 (D24)', async () => {
  const root = fixtureRoot();
  const out = path.join(tmpDir(), 'o');
  const r = await ns(root, 'build', '--host', 'testproc', '--model', 'm1', '--out', out);
  assert.equal(r.code, 0, r.err);
  assert.match(r.err, /경고: 능력 수준 L0에서는 자식 프로세스를 띄우지 않으므로/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, '.novel-studio', 'install.json'), 'utf8')).model, 'm1');
});

test('build: dist/ 밖의 비어 있지 않은 디렉토리는 종료 코드 2, 무변경 (D21, V1.14)', async () => {
  const root = fixtureRoot();
  const out = tmpDir();
  writeFiles(out, { 'keep.md': '사용자 파일\n' });
  const r = await ns(root, 'build', '--host', 'testhost', '--out', out);
  assert.equal(r.code, 2);
  assert.match(r.err, /dist\/ 밖에 있고 비어 있지 않다/);
  assert.deepEqual([...readTreeDir(out)], [['keep.md', '사용자 파일\n']]);
});

test('build: 기본 출력 dist/<h>는 비우고 쓴다 (D21)', async () => {
  const root = fixtureRoot();
  writeFiles(root, { 'dist/testhost/stale.md': 'old' });
  const r = await ns(root, 'build', '--host', 'testhost', '--level', 'L1');
  assert.equal(r.code, 0, r.err);
  const t = readTreeDir(path.join(root, 'dist', 'testhost'));
  assert.ok(!t.has('stale.md'));
  assert.ok(t.has('.testhost/skills/ns-propose/SKILL.md'));
  assert.equal(JSON.parse(t.get('.novel-studio/install.json')!).level, 'L1');
});

test('build: 렌더링 실패는 종료 코드 1 (조각 없는 수준)', async () => {
  const root = fixtureRoot();
  fs.rmSync(path.join(root, 'hosts', 'testhost', 'render', 'run-L1.md'));
  const r = await ns(root, 'build', '--host', 'testhost', '--level', 'L1', '--out', path.join(tmpDir(), 'x'));
  assert.equal(r.code, 1);
  assert.match(r.err, /능력 수준 L1의 렌더 조각이 없다: hosts\/testhost\/render\/run-L1\.md/);
});
