// 줄 단위 diff (최장 공통 부분열). 외부 도구를 쓰지 않는다 (Phase 2 D13, plan 5.4).

export type DiffLine = { kind: ' ' | '-' | '+'; text: string };

/** a -> b 줄 diff. 같은 입력이면 같은 결과 (결정적) */
export function diffLines(a: string, b: string): DiffLine[] {
  const x = a === '' ? [] : a.replace(/\n$/, '').split('\n');
  const y = b === '' ? [] : b.replace(/\n$/, '').split('\n');
  const n = x.length;
  const m = y.length;
  // lcs[i][j] = x[i..], y[j..]의 LCS 길이
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] = x[i] === y[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) {
      out.push({ kind: ' ', text: x[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) {
      out.push({ kind: '-', text: x[i++]! });
    } else {
      out.push({ kind: '+', text: y[j++]! });
    }
  }
  while (i < n) out.push({ kind: '-', text: x[i++]! });
  while (j < m) out.push({ kind: '+', text: y[j++]! });
  return out;
}

/** 바뀐 줄 앞뒤 context줄만 남긴 표시용 문자열 목록. 바뀐 줄이 없으면 빈 목록 */
export function formatDiff(lines: readonly DiffLine[], context = 2): string[] {
  const changed = lines.map((l) => l.kind !== ' ');
  if (!changed.includes(true)) return [];
  const keep = lines.map((_, i) => {
    for (let k = Math.max(0, i - context); k <= Math.min(lines.length - 1, i + context); k++) if (changed[k]) return true;
    return false;
  });
  const out: string[] = [];
  let skipped = false;
  lines.forEach((l, i) => {
    if (!keep[i]) {
      skipped = true;
      return;
    }
    if (skipped) out.push('  ...');
    skipped = false;
    out.push(`${l.kind} ${l.text}`);
  });
  if (skipped) out.push('  ...');
  return out;
}
