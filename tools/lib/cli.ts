// 공용 CLI 유틸리티: 종료 코드, 사용법 오류, 출력 (tech_stack 7장)

export const EXIT_OK = 0;
export const EXIT_FAIL = 1;
export const EXIT_USAGE = 2;

export type ExitCode = typeof EXIT_OK | typeof EXIT_FAIL | typeof EXIT_USAGE;

/** 사용법 오류. 최상위에서 잡아 종료 코드 2로 끝낸다. */
export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsageError';
  }
}

/** 검사 실패. 최상위에서 잡아 종료 코드 1로 끝낸다. */
export class CheckError extends Error {
  readonly details: readonly string[];
  constructor(message: string, details: readonly string[] = []) {
    super(message);
    this.name = 'CheckError';
    this.details = details;
  }
}

export interface Output {
  out(line?: string): void;
  err(line?: string): void;
}

export const stdio: Output = {
  out(line = '') {
    process.stdout.write(line + '\n');
  },
  err(line = '') {
    process.stderr.write(line + '\n');
  },
};

/** 출력을 메모리에 모으는 Output (테스트용). */
export function bufferOutput(): Output & { stdout: string[]; stderr: string[] } {
  const stdout: string[] = [];
  const stderr: string[] = [];
  return {
    stdout,
    stderr,
    out(line = '') {
      stdout.push(line);
    },
    err(line = '') {
      stderr.push(line);
    },
  };
}

/** 명령 실행 컨텍스트 */
export interface CommandContext {
  /** 명령 이름 뒤의 인자 */
  args: string[];
  io: Output;
  /** 저장소 루트 */
  root: string;
}
