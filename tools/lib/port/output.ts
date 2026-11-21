// 포팅 결과 쓰기와 비교 (D4, D5)

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compareStrings } from '../upstream.ts';

/** 쓰기 대상: 출력 디렉토리 기준 상대 경로 -> 내용 */
export type OutputTree = ReadonlyMap<string, string>;

export interface OutputDiff {
  /** 표시용 경로 */
  path: string;
  kind: 'changed' | 'missing' | 'extra';
  /** changed일 때 처음 다른 줄 (1부터) */
  line?: number;
}

/** dir 아래 모든 파일의 상대 경로 (구분자 `/`, 사전순). 없으면 빈 목록 */
export function listAllFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const rel of fs.readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
    if (fs.statSync(path.join(dir, rel)).isFile()) out.push(rel.split(path.sep).join('/'));
  }
  return out.sort(compareStrings);
}

/** 두 문자열에서 처음 다른 줄 번호 (1부터) */
export function firstDiffLine(a: string, b: string): number {
  const la = a.split('\n');
  const lb = b.split('\n');
  const n = Math.max(la.length, lb.length);
  for (let i = 0; i < n; i++) if (la[i] !== lb[i]) return i + 1;
  return n;
}

function readOrUndefined(file: string): string | undefined {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw e;
  }
}

export interface Target {
  /** 출력 디렉토리 (core/) */
  outDir: string;
  /** 출력 디렉토리 표시 이름 (예: "core") */
  outLabel: string;
  /** lock 파일 경로와 표시 이름 */
  lockFile: string;
  lockLabel: string;
}

/** 생성 결과와 디스크 내용을 바이트 단위로 비교한다 (D5) */
export function compareOutput(tree: OutputTree, lockText: string, t: Target): OutputDiff[] {
  const diffs: OutputDiff[] = [];
  const existing = new Set(listAllFiles(t.outDir));
  const paths = [...new Set([...tree.keys(), ...existing])].sort(compareStrings);
  for (const rel of paths) {
    const label = `${t.outLabel}/${rel}`;
    const want = tree.get(rel);
    const have = existing.has(rel) ? fs.readFileSync(path.join(t.outDir, rel), 'utf8') : undefined;
    if (want === undefined) diffs.push({ path: label, kind: 'extra' });
    else if (have === undefined) diffs.push({ path: label, kind: 'missing' });
    else if (want !== have) diffs.push({ path: label, kind: 'changed', line: firstDiffLine(have, want) });
  }
  const haveLock = readOrUndefined(t.lockFile);
  if (haveLock === undefined) diffs.push({ path: t.lockLabel, kind: 'missing' });
  else if (haveLock !== lockText) diffs.push({ path: t.lockLabel, kind: 'changed', line: firstDiffLine(haveLock, lockText) });
  return diffs;
}

export function formatDiff(d: OutputDiff): string {
  switch (d.kind) {
    case 'changed':
      return `${d.path}:${d.line} 내용이 다르다 (처음 다른 줄 ${d.line})`;
    case 'missing':
      return `${d.path} 생성 결과에는 있지만 디스크에 없다`;
    case 'extra':
      return `${d.path} 디스크에 있지만 생성 결과에 없다`;
  }
}

/**
 * 결과를 임시 디렉토리에 먼저 쓰고, 그 내용으로 출력 디렉토리를 맞춘다 (D4).
 * 생성 결과에 없는 파일은 지운다. 호출 전에 사후 검사를 통과해 있어야 한다.
 * @returns 실제로 바뀐 경로 목록
 */
export function writeOutput(tree: OutputTree, lockText: string, t: Target): OutputDiff[] {
  const diffs = compareOutput(tree, lockText, t);
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'ns-port-'));
  try {
    for (const [rel, content] of tree) {
      const p = path.join(stage, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, content);
    }
    for (const rel of listAllFiles(t.outDir)) {
      if (!tree.has(rel)) fs.rmSync(path.join(t.outDir, rel));
    }
    for (const rel of listAllFiles(stage)) {
      const dest = path.join(t.outDir, rel);
      const content = fs.readFileSync(path.join(stage, rel), 'utf8');
      if (readOrUndefined(dest) === content) continue;
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(stage, rel), dest);
    }
    removeEmptyDirs(t.outDir);
    if (readOrUndefined(t.lockFile) !== lockText) {
      fs.mkdirSync(path.dirname(t.lockFile), { recursive: true });
      fs.writeFileSync(t.lockFile, lockText);
    }
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
  return diffs;
}

function removeEmptyDirs(dir: string): void {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) {
      removeEmptyDirs(p);
      if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
    }
  }
}
