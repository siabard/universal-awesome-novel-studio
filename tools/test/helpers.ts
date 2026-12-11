// 테스트 공용 도우미: 임시 디렉토리와 임시 git 저장소 픽스처

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EXTENSION_AGENTS, EXTENSION_SKILLS } from '../../extensions/registry.ts';
import { ALIASES, COMMANDS } from '../../port/commands.ts';

export const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
export const FIXTURES = path.join(import.meta.dirname, 'fixtures');

/** 노출 스킬 수와 노출 명령 수(스킬 + 별칭). 원본에 스킬이 늘면 port/commands.ts 등록만으로, 확장이 늘면 extensions/registry.ts 등록만으로 따라간다 (P4-T08 리허설, ADR-0016) */
export const N_SKILLS = COMMANDS.length + EXTENSION_SKILLS.length;
export const N_EXPOSED = COMMANDS.length + EXTENSION_SKILLS.length + ALIASES.length;
/** 설치되는 역할 정의 수 (core 18 + 확장) */
export const N_AGENTS = 18 + EXTENSION_AGENTS.length;

const created: string[] = [];
process.on('exit', () => {
  for (const d of created) fs.rmSync(d, { recursive: true, force: true });
});

/** 임시 디렉토리. 테스트 프로세스가 끝나면 지운다 */
export function tmpDir(prefix = 'ns-test-'): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  created.push(d);
  return d;
}

export function writeFiles(dir: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
}

/** 디렉토리 전체를 복사한다 */
export function copyDir(src: string, dest: string): void {
  fs.cpSync(src, dest, { recursive: true });
}

const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'ns-test',
  GIT_AUTHOR_EMAIL: 'ns-test@example.invalid',
  GIT_COMMITTER_NAME: 'ns-test',
  GIT_COMMITTER_EMAIL: 'ns-test@example.invalid',
  GIT_AUTHOR_DATE: '2026-01-02T03:04:05+09:00',
  GIT_COMMITTER_DATE: '2026-01-02T03:04:05+09:00',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null',
};

export function git(dir: string, ...args: string[]): string {
  return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'] });
}

/** dir을 git 저장소로 만들고 현재 내용을 한 번 커밋한다 */
export function initGitRepo(dir: string): string {
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'fixture');
  return git(dir, 'rev-parse', 'HEAD').trim();
}

/** 저장소 루트 모양의 임시 디렉토리: <root>/upstream/awesome-novel-studio 에 원본 파일을 두고 git 커밋한다 */
export function makeRoot(upstreamFiles: Record<string, string>): { root: string; upstream: string; commit: string } {
  const root = tmpDir();
  const upstream = path.join(root, 'upstream', 'awesome-novel-studio');
  fs.mkdirSync(upstream, { recursive: true });
  writeFiles(upstream, upstreamFiles);
  const commit = initGitRepo(upstream);
  return { root, upstream, commit };
}
