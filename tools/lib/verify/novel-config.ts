// novel-config.md 최소 파서 (P4-T03, Phase 4 D14, examples/mini-novel/expected.md 4.1)
//
// design-big Phase 5가 만드는 형식의 세 부분만 읽는다. YAML 라이브러리는 쓰지 않는다(tech_stack 2장).
//   1. "## 프로젝트 기본 정보" 아래 첫 yaml 펜스의 project: 하위 key: value
//   2. "### 공통 문서" 아래 표
//   3. "### EP 범위별 설정문서" 아래 표

export interface EpRange {
  start: number;
  end: number;
  label: string;
  plot: string;
  detailPlot: string;
  detailChar: string;
  /** 파일 안 줄 번호 (1부터) */
  line: number;
}

export interface NovelConfig {
  project: Record<string, string>;
  /** 문서 키 -> 경로 */
  common: Map<string, string>;
  ranges: EpRange[];
  /** 찾지 못한 부분과 읽지 못한 줄 */
  errors: string[];
}

function unquote(v: string): string {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1);
  return t.replace(/\s+#.*$/, '');
}

/** 제목 줄(정확히 그 텍스트)부터 같은 수준 이하의 다음 제목 전까지 */
function section(lines: readonly string[], heading: RegExp): { start: number; end: number } | undefined {
  const i = lines.findIndex((l) => heading.test(l.trim()));
  if (i === -1) return undefined;
  const level = /^#+/.exec(lines[i]!.trim())![0].length;
  let end = lines.length;
  for (let j = i + 1; j < lines.length; j++) {
    const m = /^(#+) /.exec(lines[j]!);
    if (m && m[1]!.length <= level) {
      end = j;
      break;
    }
  }
  return { start: i + 1, end };
}

function tableRows(lines: readonly string[], from: number, to: number): { cells: string[]; line: number }[] {
  const rows: { cells: string[]; line: number }[] = [];
  let seenHeader = false;
  for (let i = from; i < to; i++) {
    const l = lines[i]!.trim();
    if (!l.startsWith('|')) {
      if (seenHeader && rows.length > 0) break;
      continue;
    }
    const cells = l
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
    if (cells.every((c) => /^:?-{3,}:?$/.test(c))) {
      seenHeader = true;
      continue;
    }
    if (!seenHeader) continue; // 머리 행
    rows.push({ cells, line: i + 1 });
  }
  return rows;
}

const RANGE_RE = /^EP(\d{3,4})\s*[~\-–]\s*EP(\d{3,4})$/;

export function parseNovelConfig(content: string): NovelConfig {
  const lines = content.split('\n');
  const errors: string[] = [];
  const project: Record<string, string> = {};

  const basic = section(lines, /^## 프로젝트 기본 정보$/);
  if (!basic) errors.push('"## 프로젝트 기본 정보" 절이 없다');
  else {
    const open = lines.slice(basic.start, basic.end).findIndex((l) => /^```ya?ml\s*$/.test(l.trim()));
    if (open === -1) errors.push('"## 프로젝트 기본 정보" 절에 yaml 펜스가 없다');
    else {
      let inProject = false;
      for (let i = basic.start + open + 1; i < basic.end; i++) {
        const l = lines[i]!;
        if (l.trim().startsWith('```')) break;
        if (/^project:\s*$/.test(l)) {
          inProject = true;
          continue;
        }
        if (/^\S/.test(l)) inProject = false;
        const m = /^\s+([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/.exec(l);
        if (inProject && m) project[m[1]!] = unquote(m[2]!);
      }
      if (Object.keys(project).length === 0) errors.push('yaml 펜스에 project: 항목이 없다');
    }
  }

  const common = new Map<string, string>();
  const commonSec = section(lines, /^### 공통 문서$/);
  if (!commonSec) errors.push('"### 공통 문서" 절이 없다');
  else {
    for (const r of tableRows(lines, commonSec.start, commonSec.end)) {
      if (r.cells.length >= 2 && r.cells[0]) common.set(r.cells[0], r.cells[1]!);
    }
    if (common.size === 0) errors.push('"### 공통 문서" 표가 비어 있다');
  }

  const ranges: EpRange[] = [];
  const rangeSec = section(lines, /^### EP 범위별 설정문서$/);
  if (!rangeSec) errors.push('"### EP 범위별 설정문서" 절이 없다');
  else {
    for (const r of tableRows(lines, rangeSec.start, rangeSec.end)) {
      const m = RANGE_RE.exec(r.cells[0] ?? '');
      if (!m) {
        if ((r.cells[0] ?? '').replace(/\.+/g, '').trim() !== '') errors.push(`${r.line}행: EP 범위를 읽을 수 없다: ${r.cells[0]}`);
        continue;
      }
      ranges.push({
        start: Number(m[1]),
        end: Number(m[2]),
        label: r.cells[1] ?? '',
        plot: r.cells[2] ?? '',
        detailPlot: r.cells[3] ?? '',
        detailChar: r.cells[4] ?? '',
        line: r.line,
      });
    }
  }
  return { project, common, ranges, errors };
}
