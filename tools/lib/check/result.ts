// ns check 공용 결과 형식 (Phase 4 D6)
//
// 항목마다 `PASS|FAIL|WARN|SKIP <ID> <이름>` 한 줄, 실패·경고·생략 사유는 그 아래에 들여 쓴 상세 줄.
// 마지막 줄은 합계. FAIL이 하나라도 있으면 종료 코드 1.

import { EXIT_FAIL, EXIT_OK, type ExitCode, type Output } from '../cli.ts';

export type CheckStatus = 'PASS' | 'FAIL' | 'WARN' | 'SKIP';

export interface CheckResult {
  id: string;
  name: string;
  status: CheckStatus;
  /** 상세 줄 (`파일:줄 내용` 등). PASS면 보통 비어 있다 */
  details: string[];
}

/** 상세 줄 목록으로 결과를 만든다. errors가 있으면 FAIL, 없고 warnings가 있으면 WARN */
export function resultOf(id: string, name: string, errors: readonly string[], warnings: readonly string[] = []): CheckResult {
  if (errors.length > 0) return { id, name, status: 'FAIL', details: [...errors, ...warnings] };
  if (warnings.length > 0) return { id, name, status: 'WARN', details: [...warnings] };
  return { id, name, status: 'PASS', details: [] };
}

export function skipped(id: string, name: string, reason: string): CheckResult {
  return { id, name, status: 'SKIP', details: [reason] };
}

/** 상세 줄이 너무 많으면 앞부분만 보이고 나머지 개수를 적는다 */
const MAX_DETAILS = 50;

export function printResults(io: Output, title: string, results: readonly CheckResult[]): ExitCode {
  io.out(title);
  const counts: Record<CheckStatus, number> = { PASS: 0, FAIL: 0, WARN: 0, SKIP: 0 };
  for (const r of results) {
    counts[r.status]++;
    const line = `${r.status} ${r.id} ${r.name}`;
    if (r.status === 'FAIL') io.err(line);
    else io.out(line);
    const shown = r.details.slice(0, MAX_DETAILS);
    for (const d of shown) (r.status === 'FAIL' ? io.err : io.out)(`  ${d}`);
    if (r.details.length > shown.length) {
      (r.status === 'FAIL' ? io.err : io.out)(`  ... 외 ${r.details.length - shown.length}건`);
    }
  }
  io.out(`합계: PASS ${counts.PASS}, FAIL ${counts.FAIL}, WARN ${counts.WARN}, SKIP ${counts.SKIP}`);
  return counts.FAIL > 0 ? EXIT_FAIL : EXIT_OK;
}
