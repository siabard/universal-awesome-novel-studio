// ns port 실행 흐름: 무결성 검사 -> 로드 -> 파이프라인 -> (dry-run 비교 | 쓰기)
// 모든 경로를 인자로 받아 테스트가 실제 core/를 건드리지 않게 한다.

import fs from 'node:fs';
import path from 'node:path';
import { loadUpstream, checkIntegrity, listTargetFiles, readAtCommit, readUpstreamInfo } from '../upstream.ts';
import { diffOverlays, diffRuleCounts, readLock, serializeLock, type Lock, type LockOverlay } from './lock.ts';
import type { Overlay } from './overlay.ts';
import { compareOutput, writeOutput, type OutputDiff, type Target } from './output.ts';
import { runPipeline, type PipelineResult } from './pipeline.ts';
import { parsePortedFromHashes, PORTED_FROM, renderPortedFrom } from './ported-from.ts';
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
  /**
   * 호스트에 노출하도록 등록된 스킬 (port/commands.ts의 COMMANDS). 주면 원본 스킬 디렉토리와 1:1이어야 한다 (Phase 4 Q9).
   * 생략하면 검사하지 않는다 (픽스처 테스트)
   */
  registeredSkills?: readonly string[];
  /** 원본 파일 목록의 변화(직전 core/ 대비 추가·삭제)를 받아들인다 (`port --accept-files`, Phase 4 Q9) */
  acceptFileChanges?: boolean;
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
  // 직전 포팅의 원본 파일 목록: core/PORTED_FROM.md 해시 표 (출력 파일을 지우거나 더해도 흔들리지 않는다, Phase 4 Q9)
  const previous = previousFileSet(opts.target.outDir);
  const integrity = checkIntegrity(opts.upstreamDir, previous, opts.upstreamPath);
  if (integrity.errors.length > 0) {
    return { ok: false, errors: integrity.errors, warnings: [...warnings, ...integrity.warnings], diffs: [] };
  }
  // 원본 파일 목록 변화는 실패다 (Phase 4 Q9, G5). 변환 정의를 확인한 뒤 --accept-files로 받아들인다
  // 파이프라인은 계속 돌려 다른 원인도 함께 보고한다
  const setErrors = fileSetIssues(opts, integrity.added, integrity.removed);
  if (setErrors.length === 0) warnings.push(...integrity.warnings);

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

  if (setErrors.length > 0 || result.errors.length > 0) {
    return { ok: false, errors: [...setErrors, ...result.errors.map(formatIssue)], warnings, result, lock, diffs: [] };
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

/** 원본 파일 목록 변화와 스킬 등록 불일치 (Phase 4 Q9). 오류 메시지 목록 */
export function fileSetIssues(opts: Pick<PortOptions, 'upstreamDir' | 'upstreamPath' | 'registeredSkills' | 'acceptFileChanges'>, added: readonly string[], removed: readonly string[]): string[] {
  const errors: string[] = [];
  if (!opts.acceptFileChanges) {
    for (const f of added) errors.push(`${opts.upstreamPath}/${f}: 원본에 새 파일이 있다 (직전 core/에 없음)`);
    for (const f of removed) errors.push(`${opts.upstreamPath}/${f}: 원본에서 파일이 사라졌다 (직전 core/에 있음)`);
    if (errors.length > 0) {
      errors.push(
        "원본 파일 목록이 바뀌었다. 새 파일에 호출(Agent 호출, 팀 통신)·호스트 전용 표현이 있는지 보고 변환 정의(port/)를 고친 뒤 'node tools/ns.ts port --accept-files'로 받아들인다 (docs/upstream-sync.md)",
      );
    }
  }
  if (opts.registeredSkills) {
    const skills = new Set(
      listTargetFiles(opts.upstreamDir).flatMap((f) => {
        const m = /^skills\/([^/]+)\/SKILL\.md$/.exec(f);
        return m ? [m[1]!] : [];
      }),
    );
    const registered = new Set(opts.registeredSkills);
    for (const s of [...skills].sort()) {
      if (!registered.has(s)) {
        errors.push(
          `${opts.upstreamPath}/skills/${s}/SKILL.md: 스킬 ${s}가 노출 명령으로 등록되어 있지 않다. 등록할 곳: port/commands.ts의 COMMANDS, templates/AGENTS.block.md의 명령 표(/ns-${s}). 원본 Agent 호출이 있으면 port/transforms/call-sites.ts에도 적는다. 호스트 스텁과 명령 파일은 hosts/<h>/host.json 방식대로 생성된다`,
        );
      }
    }
    for (const s of [...registered].sort()) {
      if (!skills.has(s)) errors.push(`port/commands.ts: 등록된 스킬 ${s}가 원본에 없다. COMMANDS와 templates/AGENTS.block.md 명령 표에서 지운다`);
    }
  }
  return errors;
}

/** 직전 포팅의 원본 파일 목록 (PORTED_FROM.md가 없으면 undefined: 첫 포팅) */
function previousFileSet(outDir: string): string[] | undefined {
  const p = path.join(outDir, PORTED_FROM);
  if (!fs.existsSync(p)) return undefined;
  const hashes = parsePortedFromHashes(fs.readFileSync(p, 'utf8'));
  return hashes ? [...hashes.keys()] : undefined;
}
