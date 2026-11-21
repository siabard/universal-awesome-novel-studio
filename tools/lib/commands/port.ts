// ns port [--dry-run] (P1-T03, D4, D5)

import path from 'node:path';
import { parseArgs } from 'node:util';
import { EXIT_FAIL, EXIT_OK, type CommandContext, type ExitCode } from '../cli.ts';
import { loadRepoConfig } from '../port/config.ts';
import { LOCK_PATH } from '../port/lock.ts';
import { formatDiff } from '../port/output.ts';
import { runPort } from '../port/run.ts';
import { UPSTREAM_PATH } from '../upstream.ts';

export async function run({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({
    args,
    options: { 'dry-run': { type: 'boolean', default: false } },
    strict: true,
    allowPositionals: false,
  });
  const dryRun = values['dry-run'] === true;
  const config = loadRepoConfig(root);
  const outcome = runPort({
    upstreamDir: path.join(root, UPSTREAM_PATH),
    upstreamPath: UPSTREAM_PATH,
    target: {
      outDir: path.join(root, 'core'),
      outLabel: 'core',
      lockFile: path.join(root, LOCK_PATH),
      lockLabel: LOCK_PATH,
    },
    forkVersion: config.forkVersion,
    rules: config.rules,
    postchecks: config.postchecks,
    dryRun,
  });

  const r = outcome.result;
  if (r) {
    for (const s of r.stages) io.out(`[${s.stage}] ${s.summary}`);
  }
  for (const w of outcome.warnings) io.err(`경고: ${w}`);
  if (r && r.errors.length > 0) io.err(`오류 ${r.errors.length}건 (파일 경로는 core/ 기준):`);
  for (const e of outcome.errors) io.err(`오류: ${e}`);
  if (dryRun) {
    for (const d of outcome.diffs) io.err(`  ${formatDiff(d)}`);
  }
  if (!outcome.ok) {
    io.err(dryRun ? 'port --dry-run 실패' : 'port 실패: core/와 lock을 바꾸지 않았다');
    return EXIT_FAIL;
  }
  if (dryRun) {
    io.out('재현성 확인: 생성 결과가 커밋된 core/와 lock에 일치한다');
  } else {
    if (outcome.diffs.length === 0) {
      io.out('변경 없음: core/와 lock이 이미 최신이다');
    } else {
      io.out(`갱신: ${outcome.diffs.length}개 파일`);
      for (const d of outcome.diffs) io.out(`  ${d.path}`);
    }
  }
  return EXIT_OK;
}
