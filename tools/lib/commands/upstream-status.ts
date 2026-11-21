// ns upstream status (P1-T02, Q8-A: 로컬 정보만, 네트워크 접근 없음)

import path from 'node:path';
import { parseArgs } from 'node:util';
import { EXIT_FAIL, EXIT_OK, type CommandContext, type ExitCode } from '../cli.ts';
import { LOCK_PATH, readLock } from '../port/lock.ts';
import {
  checkIntegrity,
  isInitialized,
  listTargetFiles,
  loadUpstream,
  readUpstreamInfo,
  UPSTREAM_PATH,
} from '../upstream.ts';

export async function run({ args, io, root }: CommandContext): Promise<ExitCode> {
  parseArgs({ args, options: {}, strict: true, allowPositionals: false });

  const dir = path.join(root, UPSTREAM_PATH);
  const coreDir = path.join(root, 'core');
  const coreFiles = listTargetFiles(coreDir);
  const integrity = checkIntegrity(dir, coreFiles.length > 0 ? coreFiles : undefined, UPSTREAM_PATH);

  io.out(`원본 경로: ${UPSTREAM_PATH}`);
  if (!isInitialized(dir)) {
    for (const e of integrity.errors) io.err(`오류: ${e}`);
    return EXIT_FAIL;
  }

  const info = readUpstreamInfo(dir);
  io.out(`커밋: ${info.commit.slice(0, 7)} (${info.commit})`);
  io.out(`커밋 시각: ${info.committedAt}`);
  io.out(`버전: ${info.version}`);
  io.out(`작업 트리: ${integrity.errors.some((e) => e.startsWith('원본 작업 트리')) ? '변경 있음' : '깨끗함'}`);

  const errors = [...integrity.errors];
  try {
    const files = loadUpstream(dir);
    const withFm = files.filter((f) => f.frontmatter).length;
    io.out(`대상 파일: ${files.length}개 (frontmatter 있음 ${withFm}개)`);
  } catch (e) {
    errors.push(`frontmatter 파싱 실패: ${(e as Error).message}`);
  }

  const lock = readLock(path.join(root, LOCK_PATH));
  if (!lock) {
    io.out('lock: 아직 port 안 함');
  } else {
    const commitOk = lock.upstream.commit === info.commit;
    const versionOk = lock.upstream.version === info.version;
    io.out(
      `lock: 커밋 ${commitOk ? '일치' : `불일치 (lock ${lock.upstream.commit.slice(0, 7)})`}, ` +
        `버전 ${versionOk ? '일치' : `불일치 (lock ${lock.upstream.version})`}`,
    );
    if (!commitOk || !versionOk) io.out('  원본이 바뀌었다. node tools/ns.ts port로 다시 포팅한다');
  }

  for (const w of integrity.warnings) io.err(`경고: ${w}`);
  for (const e of errors) io.err(`오류: ${e}`);
  return errors.length > 0 ? EXIT_FAIL : EXIT_OK;
}
