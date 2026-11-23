// 원본(서브모듈) 로더와 무결성 검사 (P1-T02, D10)
//
// 대상: agents/*.md, skills/*/SKILL.md, skills/*/references/*.md (Q1-A).
// 원본 루트 파일(README*, index.html, .claude-plugin/, .claude/, LICENSE 등)은 읽지 않는다.
// 버전 조회용으로 .claude-plugin/plugin.json만 읽는다.
// node:child_process는 git 조회에만 쓴다 (tech_stack 2장).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, type Frontmatter } from './frontmatter.ts';

/** 저장소 루트 기준 원본 경로 */
export const UPSTREAM_PATH = 'upstream/awesome-novel-studio';
export const UPSTREAM_URL = 'https://github.com/MJbae/awesome-novel-studio';

export interface SourceFile {
  /** 원본 루트 기준 상대 경로 (구분자 `/`) */
  path: string;
  content: string;
  frontmatter?: Frontmatter;
}

export interface UpstreamInfo {
  commit: string;
  /** 커밋 시각 (ISO 8601, git `%cI`) */
  committedAt: string;
  /** .claude-plugin/plugin.json의 version */
  version: string;
}

export interface IntegrityReport {
  errors: string[];
  warnings: string[];
  /** expected에 없던 원본 파일 (expected를 준 경우만) */
  added: string[];
  /** expected에 있었지만 원본에서 사라진 파일 */
  removed: string[];
}

/** 결정적 정렬: UTF-16 코드 단위 사전순 (로캘 무관) */
export function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function git(dir: string, args: string[]): string {
  return execFileSync('git', ['-C', dir, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' },
  });
}

function isDir(p: string): boolean {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isFile(p: string): boolean {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function listDir(p: string): string[] {
  return isDir(p) ? fs.readdirSync(p).sort(compareStrings) : [];
}

/** 대상 마크다운 파일의 상대 경로 목록 (사전순) */
export function listTargetFiles(dir: string): string[] {
  const files: string[] = [];
  for (const name of listDir(path.join(dir, 'agents'))) {
    if (name.endsWith('.md') && isFile(path.join(dir, 'agents', name))) files.push(`agents/${name}`);
  }
  for (const skill of listDir(path.join(dir, 'skills'))) {
    const skillDir = path.join(dir, 'skills', skill);
    if (!isDir(skillDir)) continue;
    if (isFile(path.join(skillDir, 'SKILL.md'))) files.push(`skills/${skill}/SKILL.md`);
    for (const ref of listDir(path.join(skillDir, 'references'))) {
      if (ref.endsWith('.md') && isFile(path.join(skillDir, 'references', ref))) {
        files.push(`skills/${skill}/references/${ref}`);
      }
    }
  }
  return files.sort(compareStrings);
}

/** 대상 파일을 읽고 frontmatter를 파싱한다. frontmatter 문법 오류는 예외로 올린다. */
export function loadUpstream(dir: string): SourceFile[] {
  return listTargetFiles(dir).map((rel) => {
    const content = fs.readFileSync(path.join(dir, rel), 'utf8');
    const frontmatter = parseFrontmatter(content, rel);
    return frontmatter ? { path: rel, content, frontmatter } : { path: rel, content };
  });
}

/** 원본 커밋, 커밋 시각, 버전 */
export function readUpstreamInfo(dir: string): UpstreamInfo {
  const commit = git(dir, ['rev-parse', 'HEAD']).trim();
  const committedAt = git(dir, ['log', '-1', '--format=%cI', 'HEAD']).trim();
  const pluginJson = path.join(dir, '.claude-plugin', 'plugin.json');
  let version = '';
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(pluginJson, 'utf8'));
    const v = (parsed as { version?: unknown }).version;
    if (typeof v === 'string') version = v;
  } catch {
    // 아래에서 빈 버전으로 처리
  }
  if (version === '') {
    throw new Error(`원본 버전을 읽을 수 없다: ${pluginJson}의 version`);
  }
  return { commit, committedAt, version };
}

/** 원본이 초기화된 git 작업 트리인지 확인한다 (서브모듈 미초기화 감지). */
export function isInitialized(dir: string): boolean {
  if (!isDir(dir)) return false;
  try {
    const top = git(dir, ['rev-parse', '--show-toplevel']).trim();
    return fs.realpathSync(top) === fs.realpathSync(dir);
  } catch {
    return false;
  }
}

/**
 * 무결성 검사 (D10).
 * - 오류: 서브모듈 미초기화, 작업 트리 변경, 대상 파일 0개
 * - 경고: 기대 파일 집합(직전 port 결과)과의 차이 (추가·삭제)
 */
export function checkIntegrity(dir: string, expected?: readonly string[], displayPath = dir): IntegrityReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const added: string[] = [];
  const removed: string[] = [];
  if (!isInitialized(dir)) {
    errors.push(
      `원본이 초기화되지 않았다: ${displayPath}. 'git submodule update --init'을 실행한다`,
    );
    return { errors, warnings, added, removed };
  }
  const status = git(dir, ['status', '--porcelain', '--untracked-files=all']);
  const changed = status.split('\n').filter((l) => l !== '');
  if (changed.length > 0) {
    errors.push(
      `원본 작업 트리에 변경이 있다 (${changed.length}건). 서브모듈 안에서는 파일을 고치지 않는다:`,
      ...changed.map((l) => `  ${displayPath}/${l.slice(3)} [${l.slice(0, 2).trim()}]`),
    );
  }
  const actual = listTargetFiles(dir);
  if (actual.length === 0) {
    errors.push(`원본에 대상 파일이 없다: ${displayPath}/agents, ${displayPath}/skills`);
  }
  if (expected) {
    const exp = new Set(expected);
    const act = new Set(actual);
    for (const f of actual) if (!exp.has(f)) added.push(f);
    for (const f of expected) if (!act.has(f)) removed.push(f);
    for (const f of added) warnings.push(`원본에 새 파일이 있다: ${f}`);
    for (const f of removed) warnings.push(`원본에서 파일이 사라졌다: ${f}`);
  }
  return { errors, warnings, added, removed };
}

/** 원본의 특정 커밋에 있던 파일 내용. 커밋이나 파일을 얻을 수 없으면 undefined (Phase 2 D13) */
export function readAtCommit(dir: string, commit: string, rel: string): string | undefined {
  if (!/^[0-9a-f]{7,40}$/.test(commit)) return undefined;
  try {
    return git(dir, ['show', `${commit}:${rel}`]);
  } catch {
    return undefined;
  }
}
