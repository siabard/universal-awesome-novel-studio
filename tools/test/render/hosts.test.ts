// host.json 로더와 검사 (Phase 3 D3, D11)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { HostConfigError, listHostIds, loadHost, loadHosts, validateHostConfig } from '../../lib/render/hosts.ts';
import { REPO_ROOT, tmpDir, writeFiles } from '../helpers.ts';

const HOSTS = path.join(REPO_ROOT, 'hosts');

test('저장소 host.json 5개: 기본·최대 수준과 위치 (D11, ADR-0013)', () => {
  const hosts = loadHosts(HOSTS);
  const got = Object.fromEntries(hosts.map((h) => [h.id, [h.tier, h.defaultLevel, h.maxLevel, h.skillsDir, h.childModelOptions]]));
  assert.deepEqual(got, {
    antigravity: [2, 'L2', 'L2', '.agent/skills', false],
    'claude-code': [1, 'L2', 'L2', '.claude/skills', false],
    generic: [3, 'L0', 'L0', '.agents/skills', false],
    'oh-my-pi': [2, 'L2', 'L2', '.omp/skills', false],
    pi: [1, 'L0', 'L2', '.pi/skills', true],
  });
  const by = Object.fromEntries(hosts.map((h) => [h.id, h]));
  assert.deepEqual(by['claude-code']!.contextFiles, ['AGENTS.md', 'CLAUDE.md']);
  assert.deepEqual(by['claude-code']!.commands, { skillNames: true, filesDir: '.claude/commands', files: 'aliases', aliasSkills: false });
  assert.deepEqual(by['pi']!.commands, { skillNames: false, filesDir: '.pi/prompts', files: 'all', aliasSkills: false });
  assert.deepEqual(by['antigravity']!.commands, { skillNames: true, filesDir: null, files: 'none', aliasSkills: true });
  assert.deepEqual(Object.fromEntries(hosts.map((h) => [h.id, h.skillArgsToken])), {
    antigravity: null,
    'claude-code': '$ARGUMENTS',
    generic: null,
    'oh-my-pi': '$ARGUMENTS',
    pi: null,
  });
  assert.deepEqual(by['generic']!.commands, { skillNames: false, filesDir: null, files: 'none', aliasSkills: false });
  // .agents/skills/는 Generic만 (ADR-0013)
  assert.deepEqual(hosts.filter((h) => h.skillsDir === '.agents/skills').map((h) => h.id), ['generic']);
});

const valid = () => JSON.parse(fs.readFileSync(path.join(HOSTS, 'pi', 'host.json'), 'utf8')) as Record<string, unknown>;

test('검사 오류는 파일 경로와 키를 적는다', () => {
  const cases: [string, (o: Record<string, unknown>) => void, RegExp][] = [
    ['필수 키 없음', (o) => delete o['skillsDir'], /x\/host\.json: skillsDir: 필수 키가 없다/],
    ['모르는 키', (o) => (o['extra'] = 1), /extra: 모르는 키/],
    ['수준 범위', (o) => (o['maxLevel'] = 'L3'), /maxLevel: L0, L1, L2 중 하나/],
    ['기본 > 최대', (o) => ((o['defaultLevel'] = 'L2'), (o['maxLevel'] = 'L1')), /defaultLevel: maxLevel\(L1\)보다 높을 수 없다/],
    ['id 불일치', (o) => (o['id'] = 'other'), /id: 디렉토리 이름\(pi\)과 같아야 한다/],
    ['id 형식', (o) => (o['id'] = 'Pi'), /id: 소문자/],
    ['tier', (o) => (o['tier'] = 4), /tier: 1, 2, 3 중 하나/],
    ['skillsDir 형식', (o) => (o['skillsDir'] = '../x'), /skillsDir: 점으로 시작하는 상대 디렉토리/],
    ['commands 키', (o) => delete (o['commands'] as Record<string, unknown>)['files'], /commands\.files: 필수 키가 없다/],
    ['aliases는 skillNames 필요', (o) => ((o['commands'] as Record<string, unknown>)['files'] = 'aliases'), /commands\.files: aliases는/],
    ['files none이면 dir null', (o) => ((o['commands'] as Record<string, unknown>)['files'] = 'none'), /commands\.filesDir: files가 none이면/],
    ['aliasSkills 조건', (o) => ((o['commands'] as Record<string, unknown>)['aliasSkills'] = true), /commands\.aliasSkills/],
    ['명령 파일에는 argsToken', (o) => (o['argsToken'] = null), /argsToken: 명령 파일을 만드는 호스트는/],
    ['AGENTS.md 필수', (o) => (o['contextFiles'] = ['CLAUDE.md']), /contextFiles: AGENTS\.md가 있어야 한다/],
    ['skillArgsToken 형식', (o) => (o['skillArgsToken'] = 'ARGS'), /skillArgsToken: null 또는/],
    ['childModelOptions 타입', (o) => (o['childModelOptions'] = 'yes'), /childModelOptions: true 또는 false/],
  ];
  for (const [label, mutate, re] of cases) {
    const o = valid();
    mutate(o);
    assert.throws(() => validateHostConfig(o, 'x/host.json', 'pi'), (e: unknown) => e instanceof HostConfigError && re.test(e.message), label);
  }
});

test('파일 없음, JSON 오류, 목록', () => {
  const dir = tmpDir();
  writeFiles(dir, { 'hosts/bad/host.json': '{ nope', 'hosts/empty/README.md': 'x' });
  const hosts = path.join(dir, 'hosts');
  assert.deepEqual(listHostIds(hosts), ['bad']);
  assert.throws(() => loadHost(hosts, 'bad'), /hosts\/bad\/host\.json: JSON 형식 오류/);
  assert.throws(() => loadHost(hosts, 'none'), /hosts\/none\/host\.json: 파일이 없다/);
});
