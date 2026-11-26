#!/usr/bin/env node
// ns CLI 진입점 (tech_stack 7장). 사용법: node tools/ns.ts <command> [options]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  CheckError,
  EXIT_FAIL,
  EXIT_OK,
  EXIT_USAGE,
  stdio,
  UsageError,
  type CommandContext,
  type ExitCode,
  type Output,
} from './lib/cli.ts';

/** 저장소 루트 (tools/의 부모) */
export const REPO_ROOT = path.resolve(import.meta.dirname, '..');

interface Command {
  /** 공백으로 구분된 명령 이름 (예: "upstream status") */
  name: string;
  usage: string;
  summary: string;
  /** 미구현 명령이면 예정 Phase */
  plannedPhase?: string;
  run?: (ctx: CommandContext) => Promise<ExitCode>;
}

const COMMANDS: Command[] = [
  {
    name: 'upstream status',
    usage: 'upstream status',
    summary: '원본 서브모듈의 커밋·버전, 작업 트리 상태, lock 파일과의 일치 여부를 출력한다',
    run: async (ctx) => (await import('./lib/commands/upstream-status.ts')).run(ctx),
  },
  {
    name: 'port',
    usage: 'port [--dry-run | --accept <OV-id> | --accept-files]',
    summary: '원본을 core/로 변환한다. --dry-run은 쓰지 않고 커밋된 결과와 비교한다. --accept는 오버레이의 원본 구간 해시를 갱신한다. --accept-files는 원본 파일 목록의 변화(추가·삭제)를 받아들인다',
    run: async (ctx) => (await import('./lib/commands/port.ts')).run(ctx),
  },
  {
    name: 'build',
    usage: 'build --host <h> [--level Lx] [--mode stub|copy] [--model m] [--thinking t] [--out dist/<h>]',
    summary: '호스트별 렌더링 결과를 디렉토리로 출력한다 (빈 디렉토리에 설치한 결과와 같다)',
    run: async (ctx) => (await import('./lib/commands/build.ts')).run(ctx),
  },
  {
    name: 'install',
    usage: 'install --host <h> --target <dir> [--level Lx] [--mode stub|copy] [--model m] [--thinking t] [--switch-host]',
    summary: '소설 디렉토리에 설치한다 (같은 호스트면 업데이트 규칙으로 다시 설치, 다른 호스트면 --switch-host 필요)',
    run: async (ctx) => (await import('./lib/commands/install.ts')).runInstall(ctx),
  },
  {
    name: 'update',
    usage: 'update --target <dir>',
    summary: 'install.json 기준으로 다시 설치한다 (사용자 수정 보호)',
    run: async (ctx) => (await import('./lib/commands/install.ts')).runUpdate(ctx),
  },
  {
    name: 'uninstall',
    usage: 'uninstall --target <dir>',
    summary: '설치 파일을 제거한다 (소설 산출물은 건드리지 않음)',
    run: async (ctx) => (await import('./lib/commands/install.ts')).runUninstall(ctx),
  },
  {
    name: 'check',
    usage: 'check [--target <dir>] [--strict]',
    summary: '저장소 또는 설치 결과를 정적 검사한다 (쓰지 않는다. --strict는 설치본의 사용자 수정도 실패로 본다)',
    run: async (ctx) => (await import('./lib/commands/check.ts')).run(ctx),
  },
  {
    name: 'verify-project',
    usage: 'verify-project <dir> [--episodes N] [--profile upstream|ported]',
    summary: '골든 기준(examples/mini-novel/expected.md)으로 소설 디렉토리의 산출물 구조와 판정 기록을 검사한다',
    run: async (ctx) => (await import('./lib/commands/verify-project.ts')).run(ctx),
  },
  {
    name: 'hosts',
    usage: 'hosts',
    summary: '지원 호스트와 기본 능력 수준을 출력한다',
    run: async (ctx) => (await import('./lib/commands/hosts.ts')).run(ctx),
  },
];

function helpText(): string {
  const lines = [
    'ns - awesome-novel-studio 호스트 중립 포팅·설치 도구',
    '',
    '사용법: node tools/ns.ts <명령> [옵션]',
    '',
    '명령:',
  ];
  for (const c of COMMANDS) {
    const note = c.plannedPhase ? ` (${c.plannedPhase} 예정)` : '';
    lines.push(`  ${c.usage}${note}`, `      ${c.summary}`);
  }
  lines.push(
    '',
    '공통 옵션:',
    '  -h, --help  이 도움말을 출력한다',
    '',
    '종료 코드: 0 성공, 1 검사 실패, 2 사용법 오류',
  );
  return lines.join('\n');
}

/** argv에서 명령을 찾는다. 두 단어 명령(upstream status)을 먼저 맞춘다. */
function resolveCommand(argv: string[]): { command: Command; rest: string[] } | undefined {
  const sorted = [...COMMANDS].sort(
    (a, b) => b.name.split(' ').length - a.name.split(' ').length,
  );
  for (const command of sorted) {
    const words = command.name.split(' ');
    if (words.every((w, i) => argv[i] === w)) {
      return { command, rest: argv.slice(words.length) };
    }
  }
  return undefined;
}

export async function main(argv: string[], io: Output = stdio, root = REPO_ROOT): Promise<ExitCode> {
  try {
    if (argv.length === 0) {
      io.out(helpText());
      return EXIT_OK;
    }
    if (argv[0] === '-h' || argv[0] === '--help') {
      // 최상위 옵션은 도움말 하나뿐이다
      parseArgs({ args: argv, options: { help: { type: 'boolean', short: 'h' } }, strict: true });
      io.out(helpText());
      return EXIT_OK;
    }
    const resolved = resolveCommand(argv);
    if (!resolved) {
      const group = COMMANDS.filter((c) => c.name.split(' ')[0] === argv[0]);
      if (group.length > 0 && group.every((c) => c.name.includes(' '))) {
        throw new UsageError(
          `하위 명령이 필요하다: ${group.map((c) => c.name).join(', ')}`,
        );
      }
      throw new UsageError(`알 수 없는 명령: ${argv[0]}`);
    }
    const { command, rest } = resolved;
    if (rest.includes('-h') || rest.includes('--help')) {
      io.out(`사용법: node tools/ns.ts ${command.usage}`);
      io.out(`  ${command.summary}`);
      return EXIT_OK;
    }
    if (!command.run) {
      io.err(`아직 구현되지 않음: ${command.name} (${command.plannedPhase ?? '추후'} 예정)`);
      return EXIT_USAGE;
    }
    return await command.run({ args: rest, io, root });
  } catch (error) {
    if (error instanceof UsageError) {
      io.err(`사용법 오류: ${error.message}`);
      io.err('도움말: node tools/ns.ts --help');
      return EXIT_USAGE;
    }
    if (error instanceof CheckError) {
      io.err(`실패: ${error.message}`);
      for (const d of error.details) io.err(`  ${d}`);
      return EXIT_FAIL;
    }
    if (isParseArgsError(error)) {
      io.err(`사용법 오류: ${(error as Error).message}`);
      io.err('도움말: node tools/ns.ts --help');
      return EXIT_USAGE;
    }
    throw error;
  }
}

function isParseArgsError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' && code.startsWith('ERR_PARSE_ARGS_');
}

// import.meta.main은 Node 24부터라 22.18 호환을 위해 직접 비교한다.
// 실행 경로가 심볼릭 링크를 지나면(macOS의 /tmp -> /private/tmp, 링크한 하네스 디렉토리 등) import.meta.url은 실제 경로라
// 그대로 비교하면 아무것도 하지 않고 0으로 끝난다. 양쪽 모두 실제 경로로 바꿔 비교한다 (Phase 5 튜토리얼 사전 확인에서 발견).
function realPath(p: string): string {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}
const isEntry = process.argv[1] !== undefined && realPath(process.argv[1]) === realPath(fileURLToPath(import.meta.url));
if (isEntry) {
  process.exitCode = await main(process.argv.slice(2));
}
