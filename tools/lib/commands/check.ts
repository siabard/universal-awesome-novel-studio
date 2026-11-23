// ns check [--target <dir>] [--strict] (P4-T01, Phase 4 D1 ~ D6)
// 인자가 없으면 저장소, --target이면 설치 결과를 검사한다. 쓰지 않는다.

import path from 'node:path';
import { parseArgs } from 'node:util';
import { UsageError, type CommandContext, type ExitCode } from '../cli.ts';
import { runRepoChecks } from '../check/repo.ts';
import { printResults } from '../check/result.ts';

export async function run({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({
    args,
    options: { target: { type: 'string' }, strict: { type: 'boolean', default: false } },
    strict: true,
    allowPositionals: false,
  });
  if (values.target === undefined) {
    if (values.strict) throw new UsageError('--strict는 --target과 함께 쓴다');
    return printResults(io, '[check] 저장소', runRepoChecks({ root }));
  }
  if (values.target === '') throw new UsageError('--target에 설치 디렉토리가 필요하다');
  const { runTargetChecks } = await import('../check/target.ts');
  const target = path.resolve(values.target);
  return printResults(io, `[check] 설치 결과 ${target}`, runTargetChecks({ root, target, strict: values.strict === true }));
}
