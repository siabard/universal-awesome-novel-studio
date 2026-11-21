// 설치·업데이트·제거 (Phase 3 D15, D17 ~ D20, Q2, Q8, ADR-0013)
//
// 원칙
// - 지우거나 덮어쓰는 동작은 install.json에 기록된 경로이면서 해시가 기록과 같을 때만 한다.
// - install.json에 없는 경로는 기존 파일을 덮어쓰지 않는다(내용이 다르면 <path>.new).
// - 컨텍스트 파일은 마커 블록만 바꾼다. 마커가 손상되었으면 아무것도 쓰기 전에 실패한다.
// - install.json은 마지막에 쓰고(제거 때는 마지막에 지운다), 시각을 기록하지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { CheckError } from '../cli.ts';
import { BlockError, findBlock, outsideBlock, upsertBlock } from '../render/context-block.ts';
import {
  INSTALL_JSON,
  installJsonFor,
  sha256,
  type FileRecord,
  type RenderOptions,
  type RenderResult,
  type Sources,
} from '../render/tree.ts';
import { recordPath, type InstallRecord } from './record.ts';

export interface ApplyReport {
  created: string[];
  updated: string[];
  unchanged: string[];
  /** 사용자가 고쳐서 <path>.new를 쓴 파일 */
  protected: string[];
  /** 기록에 있었지만 없어져서 다시 만든 파일 */
  recreated: string[];
  /** 새 렌더링에 없어 지운 파일 */
  removed: string[];
  /** 새 렌더링에 없지만 사용자가 고쳐서 남긴 파일 */
  kept: string[];
  /** 안내 문구 */
  notes: string[];
}

export interface RemoveReport {
  removed: string[];
  /** 고친 관리 파일 (남김) */
  kept: string[];
  /** 블록만 지운 파일 */
  blockRemoved: string[];
  /** 블록뿐이라 지운 파일 */
  blockFileRemoved: string[];
  /** 남긴 seed 파일 */
  seeds: string[];
  removedDirs: string[];
}

const emptyApply = (): ApplyReport => ({
  created: [],
  updated: [],
  unchanged: [],
  protected: [],
  recreated: [],
  removed: [],
  kept: [],
  notes: [],
});

function abs(target: string, p: string): string {
  return path.join(target, ...p.split('/'));
}

function readIf(file: string): string | undefined {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw e;
  }
}

function writeFile(file: string, content: string): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/** 지운 파일들의 상위 디렉토리 중 비게 된 것을 아래에서부터 지운다 (대상 디렉토리는 지우지 않는다) */
function pruneDirs(target: string, removedPaths: readonly string[]): string[] {
  const dirs = new Set<string>();
  for (const p of removedPaths) {
    const parts = p.split('/');
    for (let i = parts.length - 1; i > 0; i--) dirs.add(parts.slice(0, i).join('/'));
  }
  const removed: string[] = [];
  for (const d of [...dirs].sort((a, b) => b.split('/').length - a.split('/').length || (a < b ? 1 : -1))) {
    const full = abs(target, d);
    try {
      if (fs.statSync(full).isDirectory() && fs.readdirSync(full).length === 0) {
        fs.rmdirSync(full);
        removed.push(d);
      }
    } catch {
      // 없는 디렉토리
    }
  }
  return removed.sort();
}

/** 블록 구간 문자열 (해시 대상) */
function blockText(content: string, file: string): string | undefined {
  return findBlock(content, file)?.text;
}

/**
 * 렌더링 결과를 대상에 쓴다 (install, update 공용, D17 ~ D19).
 * @param previous 같은 호스트의 기존 설치 기록 (새 설치면 undefined)
 */
export function applyRender(
  src: Sources,
  target: string,
  opts: RenderOptions,
  result: RenderResult,
  previous: InstallRecord | undefined,
): ApplyReport {
  const report = emptyApply();
  const prevFiles = previous?.files ?? {};

  // 1. 검사 먼저: 컨텍스트 파일 마커 (D15). 실패하면 아무것도 쓰지 않는다
  const blockPlans = new Map<string, { before: string | undefined; after: string }>();
  for (const [p, f] of result.tree) {
    if (f.kind !== 'block') continue;
    const before = readIf(abs(target, p));
    try {
      blockPlans.set(p, { before, after: upsertBlock(before, f.content, p) });
    } catch (e) {
      if (e instanceof BlockError) throw new CheckError('컨텍스트 파일을 쓸 수 없다', [e.message]);
      throw e;
    }
  }
  for (const [p, rec] of Object.entries(prevFiles)) {
    if (rec.kind === 'block' && !result.tree.has(p)) {
      const cur = readIf(abs(target, p));
      if (cur !== undefined) {
        try {
          findBlock(cur, p);
        } catch (e) {
          if (e instanceof BlockError) throw new CheckError('컨텍스트 파일을 쓸 수 없다', [e.message]);
          throw e;
        }
      }
    }
  }
  // Q8, ADR-0013 3번: 설치 전 CLAUDE.md에 블록 밖 사용자 내용이 있는가
  const claudeBefore = readIf(abs(target, 'CLAUDE.md'));
  const claudeHasUserContent = claudeBefore !== undefined && outsideBlock(claudeBefore, 'CLAUDE.md').trim() !== '';

  const files: Record<string, FileRecord> = {};

  // 2. 파일별 반영
  for (const [p, f] of result.tree) {
    const full = abs(target, p);
    const prev = prevFiles[p];
    if (f.kind === 'block') {
      const plan = blockPlans.get(p)!;
      if (plan.before === undefined) report.created.push(p);
      else if (plan.before === plan.after) report.unchanged.push(p);
      else report.updated.push(p);
      if (plan.before !== plan.after) writeFile(full, plan.after);
      files[p] = { kind: 'block', sha256: sha256(blockText(plan.after, p)!) };
      continue;
    }
    if (f.kind === 'seed') {
      const cur = readIf(full);
      if (cur !== undefined) {
        if (prev?.kind === 'seed') files[p] = prev;
        report.unchanged.push(p);
        continue;
      }
      if (claudeHasUserContent) {
        report.notes.push(
          `${p}를 만들지 않았다: CLAUDE.md에 집필 규칙으로 보이는 내용이 있다. 스킬은 ${p}가 없으면 CLAUDE.md를 집필 규칙으로 읽는다. 규칙을 ${p}로 옮기기를 권한다 (ADR-0013)`,
        );
        continue;
      }
      writeFile(full, f.content);
      files[p] = { kind: 'seed', sha256: sha256(f.content) };
      report.created.push(p);
      continue;
    }
    // managed
    const want = sha256(f.content);
    files[p] = { kind: 'managed', sha256: want };
    const cur = readIf(full);
    if (cur === undefined) {
      writeFile(full, f.content);
      (prev ? report.recreated : report.created).push(p);
      continue;
    }
    if (cur === f.content) {
      report.unchanged.push(p);
      continue;
    }
    if (prev && prev.kind === 'managed' && sha256(cur) === prev.sha256) {
      writeFile(full, f.content);
      report.updated.push(p);
      continue;
    }
    // 사용자가 고쳤거나 기록에 없는 파일: 두고 .new를 쓴다 (D19)
    const nf = `${full}.new`;
    if (readIf(nf) !== f.content) writeFile(nf, f.content);
    report.protected.push(p);
  }

  // 3. 새 렌더링에 없는 기록 (D19)
  const removedPaths: string[] = [];
  for (const [p, rec] of Object.entries(prevFiles)) {
    if (result.tree.has(p) || p === INSTALL_JSON) continue;
    const full = abs(target, p);
    const cur = readIf(full);
    if (cur === undefined) continue;
    if (rec.kind === 'seed') continue;
    if (rec.kind === 'block') {
      const rest = outsideBlock(cur, p);
      if (rest.trim() === '') {
        fs.rmSync(full);
        removedPaths.push(p);
      } else writeFile(full, rest);
      report.removed.push(p);
      continue;
    }
    if (sha256(cur) === rec.sha256) {
      fs.rmSync(full);
      removedPaths.push(p);
      report.removed.push(p);
    } else report.kept.push(p);
  }
  pruneDirs(target, removedPaths);

  // 4. install.json은 마지막에
  const sorted = Object.fromEntries(Object.entries(files).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
  const json = installJsonFor(src, opts, sorted);
  if (readIf(recordPath(target)) !== json) writeFile(recordPath(target), json);
  return report;
}

/** 설치 파일을 지운다 (D20). install.json에 없는 경로는 건드리지 않는다 */
export function removeInstall(target: string, record: InstallRecord): RemoveReport {
  const report: RemoveReport = { removed: [], kept: [], blockRemoved: [], blockFileRemoved: [], seeds: [], removedDirs: [] };
  // 검사 먼저: 마커
  for (const [p, rec] of Object.entries(record.files)) {
    if (rec.kind !== 'block') continue;
    const cur = readIf(abs(target, p));
    if (cur === undefined) continue;
    try {
      findBlock(cur, p);
    } catch (e) {
      if (e instanceof BlockError) throw new CheckError('컨텍스트 파일의 블록을 지울 수 없다', [e.message]);
      throw e;
    }
  }
  const removedPaths: string[] = [];
  for (const [p, rec] of Object.entries(record.files)) {
    const full = abs(target, p);
    const cur = readIf(full);
    if (cur === undefined) continue;
    if (rec.kind === 'seed') {
      report.seeds.push(p);
      continue;
    }
    if (rec.kind === 'block') {
      const rest = outsideBlock(cur, p);
      if (rest === cur) continue;
      if (rest.trim() === '') {
        fs.rmSync(full);
        removedPaths.push(p);
        report.blockFileRemoved.push(p);
      } else {
        writeFile(full, rest);
        report.blockRemoved.push(p);
      }
      continue;
    }
    if (sha256(cur) === rec.sha256) {
      fs.rmSync(full);
      removedPaths.push(p);
      report.removed.push(p);
    } else report.kept.push(p);
  }
  const rp = recordPath(target);
  if (fs.existsSync(rp)) {
    fs.rmSync(rp);
    removedPaths.push(INSTALL_JSON);
  }
  report.removedDirs = pruneDirs(target, removedPaths);
  return report;
}
