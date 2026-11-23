// ns check 설치 모드 (P4-T01). plan 그룹 2에서 구현한다.
import { UsageError } from '../cli.ts';
import type { CheckResult } from './result.ts';
export interface TargetCheckOptions {
  root: string;
  target: string;
  strict: boolean;
}
export function runTargetChecks(_opts: TargetCheckOptions): CheckResult[] {
  throw new UsageError('check --target은 아직 구현되지 않음 (P4 plan 그룹 2)');
}
