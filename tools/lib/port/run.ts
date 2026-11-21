// ns port 실행 흐름: 무결성 검사 -> 로드 -> 파이프라인 -> (dry-run 비교 | 쓰기)
// 모든 경로를 인자로 받아 테스트가 실제 core/를 건드리지 않게 한다.

import { loadUpstream, checkIntegrity, listTargetFiles, readAtCommit, readUpstreamInfo } from '../upstream.ts';
import { diffOverlays, diffRuleCounts, readLock, serializeLock, type Lock, type LockOverlay } from './lock.ts';
import type { Overlay } from './overlay.ts';
import { compareOutput, writeOutput, type OutputDiff, type Target } from './output.ts';
import { runPipeline, type PipelineResult } from './pipeline.ts';
import { PORTED_FROM, renderPortedFrom } from './ported-from.ts';
import { scanTokens, type ForbiddenTokenDef } from './postcheck.ts';
import { formatIssue, type Issue, type Postcheck, type Rule } from './types.ts';

export interface PortOptions {
  upstreamDir: string;
  /** lock에 기록할 원본 경로 (저장소 루트 기준) */
  upstreamPath: string;
  target: Target;
  forkVersion: string;
  rules: readonly Rule[];
  /** 2계층 구조 변환 (생략하면 없음) */
  transforms?: readonly Rule[];
  postchecks: readonly Postcheck[];
  /** 3계층 오버레이 (생략하면 없음) */
  overlays?: readonly Overlay[];
  /** 오버레이 파일 읽기 오류 */
  overlayErrors?: readonly Issue[];
  /** PORTED_FROM.md에도 금지 토큰이 없어야 한다 (core/ 전체 대상, tech_stack 4.7). 생략하면 검사하지 않는다 */
  portedFromTokens?: readonly ForbiddenTokenDef[];
  dryRun: boolean;
}

export interface PortOutcome {
  ok: boolean;
  errors: string[];
  warnings: string[];
  result?: PipelineResult;
  lock?: Lock;
  /** dry-run: 디스크와 다른 파일. 쓰기: 바뀐 파일 */
  diffs: OutputDiff[];
}

export interface DeferredSummary {
  total: number;
  byTask: Record<string, number>;
}

export function runPort(opts: PortOptions): PortOutcome {
  const warnings: string[] = [];
  const previous = listTargetFiles(opts.target.outDir);
  const integrity = checkIntegrity(opts.upstreamDir, previous.length > 0 ? previous : undefined, opts.upstreamPath);
  warnings.push(...integrity.warnings);
  if (integrity.errors.length > 0) {
    return { ok: false, errors: integrity.errors, warnings, diffs: [] };
  }

  const info = readUpstreamInfo(opts.upstreamDir);
  let files;
  try {
    files = loadUpstream(opts.upstreamDir);
  } catch (e) {
    return { ok: false, errors: [`원본 로드 실패: ${(e as Error).message}`], warnings, diffs: [] };
  }

  let prevLock: Lock | undefined;
  try {
    prevLock = readLock(opts.target.lockFile);
  } catch (e) {
    warnings.push(`이전 lock을 읽지 못했다: ${(e as Error).message}`);
  }
  const prevCommit = prevLock?.upstream.commit;

  const result = runPipeline({
    files,
    rules: opts.rules,
    transforms: opts.transforms ?? [],
    postchecks: opts.postchecks,
    overlays: opts.overlays ?? [],
    overlayErrors: opts.overlayErrors ?? [],
    ...(prevCommit
      ? {
          previous: (rel: string) => readAtCommit(opts.upstreamDir, prevCommit, rel),
          previousLabel: `lock 커밋 ${prevCommit.slice(0, 7)}`,
        }
      : {}),
  });
  warnings.push(...result.warnings.map(formatIssue));

  const deferred: DeferredSummary = { total: 0, byTask: {} };
  for (const s of Object.values(result.summaries)) {
    const d = s['deferred'] as DeferredSummary | undefined;
    if (!d) continue;
    deferred.total += d.total;
    for (const [task, n] of Object.entries(d.byTask)) deferred.byTask[task] = (deferred.byTask[task] ?? 0) + n;
  }

  const lock: Lock = {
    deferred,
    fork: { version: opts.forkVersion },
    overlays: Object.fromEntries(
      Object.entries(result.overlays).map(([id, { reason: _reason, lines: _lines, ...rest }]): [string, LockOverlay] => [id, rest]),
    ),
    rules: Object.fromEntries(result.ruleCounts.map((r) => [r.id, r.count])),
    ...(result.transformCounts.some((t) => t.count > 0)
      ? { transforms: Object.fromEntries(result.transformCounts.map((t) => [t.id, t.count])) }
      : {}),
    upstream: {
      commit: info.commit,
      committedAt: info.committedAt,
      path: opts.upstreamPath,
      version: info.version,
    },
  };

  if (result.errors.length > 0) {
    return { ok: false, errors: result.errors.map(formatIssue), warnings, result, lock, diffs: [] };
  }

  warnings.push(...diffRuleCounts(prevLock, lock.rules));
  warnings.push(...diffRuleCounts(prevLock, lock.transforms ?? {}, 'transforms'));
  warnings.push(...diffOverlays(prevLock, lock.overlays));

  const tree = new Map<string, string>();
  for (const f of result.files) tree.set(f.path, f.content);
  tree.set(PORTED_FROM, renderPortedFrom({
    lock,
    ruleCounts: result.ruleCounts,
    transformCounts: result.transformCounts,
    invoke: result.summaries['ns-invoke'] as { blocks: number; roles: number } | undefined,
    overlays: result.overlays,
    files: result.files,
  }));
  const lockText = serializeLock(lock);
  const pfHits = scanTokens([{ path: PORTED_FROM, content: tree.get(PORTED_FROM)! }], opts.portedFromTokens ?? []);
  if (pfHits.length > 0) {
    return {
      ok: false,
      errors: pfHits.map((h) => `${PORTED_FROM}:${h.line}:${h.col} [${h.token}] 생성한 PORTED_FROM.md에 금지 토큰이 있다: ${h.excerpt}`),
      warnings,
      result,
      lock,
      diffs: [],
    };
  }

  if (opts.dryRun) {
    const diffs = compareOutput(tree, lockText, opts.target);
    return {
      ok: diffs.length === 0,
      errors: diffs.length === 0 ? [] : [`생성 결과가 커밋된 내용과 다르다 (${diffs.length}개 파일)`],
      warnings,
      result,
      lock,
      diffs,
    };
  }
  const diffs = writeOutput(tree, lockText, opts.target);
  return { ok: true, errors: [], warnings, result, lock, diffs };
}
