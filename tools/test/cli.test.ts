import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const NS = path.resolve(import.meta.dirname, '..', 'ns.ts');

function ns(...args: string[]) {
  const r = spawnSync(process.execPath, [NS, ...args], { encoding: 'utf8' });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

test('--help는 한국어 명령 목록을 출력하고 0으로 끝난다', () => {
  for (const flag of ['--help', '-h']) {
    const r = ns(flag);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /사용법: node tools\/ns\.ts <명령>/);
    for (const name of ['upstream status', 'port', 'build', 'install', 'update', 'uninstall', 'check', 'verify-project', 'hosts']) {
      assert.ok(r.stdout.includes(`  ${name}`), `도움말에 ${name}이 없다`);
    }
  }
});

test('인자 없이 실행하면 도움말을 출력하고 0으로 끝난다', () => {
  const r = ns();
  assert.equal(r.code, 0);
  assert.match(r.stdout, /명령:/);
});

test('알 수 없는 명령은 종료 코드 2', () => {
  const r = ns('nope');
  assert.equal(r.code, 2);
  assert.match(r.stderr, /알 수 없는 명령: nope/);
});

test('하위 명령 없는 upstream은 종료 코드 2', () => {
  const r = ns('upstream');
  assert.equal(r.code, 2);
  assert.match(r.stderr, /하위 명령이 필요하다/);
});

test('모든 명령이 구현되어 도움말에 예정 표시가 없다 (P4)', () => {
  const help = ns('--help').stdout;
  assert.doesNotMatch(help, /예정\)$/m);
  for (const cmd of ['build', 'hosts', 'install', 'update', 'uninstall', 'check', 'verify-project']) assert.match(help, new RegExp(`^  ${cmd}( |$)`, 'm'), cmd);
});

test('잘못된 최상위 옵션은 종료 코드 2', () => {
  const r = ns('--help', '--bogus');
  assert.equal(r.code, 2);
  assert.match(r.stderr, /사용법 오류/);
});

test('명령별 --help는 사용법을 출력하고 0으로 끝난다', () => {
  const r = ns('build', '--help');
  assert.equal(r.code, 0);
  assert.match(r.stdout, /사용법: node tools\/ns\.ts build --host/);
});

test('심볼릭 링크를 지나는 경로로 실행해도 명령이 동작한다 (Phase 5 plan 5.7)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-cli-link-'));
  try {
    const link = path.join(dir, 'harness');
    fs.symlinkSync(path.resolve(import.meta.dirname, '..', '..'), link, 'dir');
    const r = spawnSync(process.execPath, [path.join(link, 'tools', 'ns.ts'), '--help'], { encoding: 'utf8' });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /사용법: node tools\/ns\.ts <명령>/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
