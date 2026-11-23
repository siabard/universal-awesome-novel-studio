// ns verify-project <dir> [--episodes N] [--profile upstream|ported] (P4-T03, Phase 4 D11 ~ D16)
// 골든 기준(examples/mini-novel/expected.md)으로 소설 디렉토리의 산출물 구조와 판정 기록을 검사한다. 쓰지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { EXIT_FAIL, EXIT_OK, UsageError, type CommandContext, type ExitCode } from '../cli.ts';
import { verifyProject, type Profile, type VerifyStatus } from '../verify/rules.ts';

const MAX_DETAILS = 30;

export async function run({ args, io }: CommandContext): Promise<ExitCode> {
  const { values, positionals } = parseArgs({
    args,
    options: { episodes: { type: 'string' }, profile: { type: 'string' } },
    strict: true,
    allowPositionals: true,
  });
  if (positionals.length !== 1) throw new UsageError('소설 디렉토리 하나를 지정한다: verify-project <dir>');
  const dir = path.resolve(positionals[0]!);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new UsageError(`디렉토리가 없다: ${dir}`);
  let episodes = 5;
  if (values.episodes !== undefined) {
    if (!/^[1-9][0-9]{0,2}$/.test(values.episodes)) throw new UsageError(`--episodes는 1 ~ 999의 정수다: ${values.episodes}`);
    episodes = Number(values.episodes);
  }
  let profile: Profile | undefined;
  if (values.profile !== undefined) {
    if (values.profile !== 'upstream' && values.profile !== 'ported') throw new UsageError(`--profile은 upstream 또는 ported다: ${values.profile}`);
    profile = values.profile;
  }
  const report = verifyProject({ dir, episodes, ...(profile ? { profile } : {}) });
  io.out(`[verify-project] ${dir}`);
  io.out(`프로필: ${report.profile}${report.profileAuto ? ' (자동 판별)' : ''}, 화수: EP001 ~ EP${String(episodes).padStart(3, '0')}`);
  const counts: Record<VerifyStatus, number> = { PASS: 0, FAIL: 0, WARN: 0, 'N/A': 0 };
  for (const it of report.items) {
    counts[it.status]++;
    const sink = it.status === 'FAIL' ? io.err : io.out;
    sink(`${it.status} ${it.id} ${it.title}`);
    for (const d of it.details.slice(0, MAX_DETAILS)) sink(`  ${d}`);
    if (it.details.length > MAX_DETAILS) sink(`  ... 외 ${it.details.length - MAX_DETAILS}건`);
  }
  io.out(`합계: PASS ${counts.PASS}, FAIL ${counts.FAIL}, WARN ${counts.WARN}, N/A ${counts['N/A']}`);
  return counts.FAIL > 0 ? EXIT_FAIL : EXIT_OK;
}
