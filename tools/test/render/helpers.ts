// 렌더러 테스트 도우미: 스냅샷, 픽스처 호스트, 렌더 컨텍스트 (Phase 3 D22)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { findInvokeBlocks, parseInvoke, type InvokeBlock } from '../../lib/invoke.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import type { InvokeContext } from '../../lib/render/invoke.ts';
import { fill, type InstallValues } from '../../lib/render/placeholders.ts';
import { hostFragments, repoSources, type Sources } from '../../lib/render/tree.ts';
import { copyDir, FIXTURES, REPO_ROOT, tmpDir } from '../helpers.ts';

export const RENDER_FIXTURES = path.join(FIXTURES, 'render');
export const FIXTURE_HOSTS = path.join(RENDER_FIXTURES, 'hosts');
const SNAPSHOTS = path.join(import.meta.dirname, '__snapshots__');

/** 실제 정본(core/, protocol/, templates/)과 픽스처 호스트 */
export function fixtureSources(): Sources {
  return { ...repoSources(REPO_ROOT), hostsDir: FIXTURE_HOSTS };
}

/** 블록 렌더링 테스트용 설치 값 */
export function testInstall(level: Level, host = 'Test Host'): InstallValues {
  return {
    NS_ROOT: '.novel-studio',
    LEVEL: level,
    LEVEL_NOTE: `(${level} 안내)`,
    HOST: host,
    HOST_NOTES: '',
    MCP_INSTALL_GUIDE: '',
    HOST_CAPABILITIES: '',
  };
}

export function testContext(hostId: string, level: Level, extra: Partial<InvokeContext> = {}): InvokeContext {
  const src = fixtureSources();
  const host = loadHost(src.hostsDir, hostId);
  return { host, level, frags: hostFragments(src, hostId), install: testInstall(level, host.name), ...extra };
}

/** 픽스처 블록 파일 하나를 읽어(설치 시점 변수를 채운 뒤) 파싱한다 */
export function fixtureBlock(name: string): InvokeBlock {
  const text = fill(fs.readFileSync(path.join(RENDER_FIXTURES, 'blocks', `${name}.md`), 'utf8'), testInstall('L0'), name);
  const found = findInvokeBlocks(text);
  assert.equal(found.length, 1, name);
  return parseInvoke(found[0]!.body, found[0]!.line + 1);
}

/** 스냅샷 비교. NS_UPDATE_SNAPSHOTS=1이면 파일을 쓴다 */
export function matchSnapshot(name: string, actual: string): void {
  const file = path.join(SNAPSHOTS, name);
  if (process.env['NS_UPDATE_SNAPSHOTS'] === '1') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, actual);
    return;
  }
  assert.ok(fs.existsSync(file), `스냅샷이 없다: ${path.relative(REPO_ROOT, file)} (NS_UPDATE_SNAPSHOTS=1 npm test로 만든다)`);
  assert.equal(actual, fs.readFileSync(file, 'utf8'), `스냅샷이 다르다: ${path.relative(REPO_ROOT, file)}`);
}

/** 저장소 모양의 임시 루트: 실제 정본 + 실제 호스트 5개 + 픽스처 호스트 (CLI·설치 테스트용) */
export function fixtureRoot(): string {
  const root = tmpDir('ns-render-root-');
  for (const d of ['core', 'protocol', 'templates', 'hosts', 'extensions']) copyDir(path.join(REPO_ROOT, d), path.join(root, d));
  copyDir(FIXTURE_HOSTS, path.join(root, 'hosts'));
  fs.mkdirSync(path.join(root, 'port'));
  fs.copyFileSync(path.join(REPO_ROOT, 'port', 'upstream.lock.json'), path.join(root, 'port', 'upstream.lock.json'));
  fs.copyFileSync(path.join(REPO_ROOT, 'package.json'), path.join(root, 'package.json'));
  return root;
}

/** 디렉토리의 모든 파일 (상대 경로 -> 내용) */
export function readTreeDir(dir: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (d: string, prefix: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else out.set(r, fs.readFileSync(path.join(d, e.name), 'utf8'));
    }
  };
  walk(dir, '');
  return out;
}
