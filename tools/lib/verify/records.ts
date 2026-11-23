// 소설 디렉토리의 기록 파일 파서 (P4-T03, examples/mini-novel/expected.md 4장)
//   진행 기록(create-plan.md, fix_plan.md), 판정(verdict 파일, 응답 파일), 그룹 상태 파일(blackboard.md 3.1),
//   응답 파일 첫 줄(blackboard.md 6장), 리서치 상태(research-fallback.md 4장)

export type PlanMark = 'x' | '△' | ' ';

export interface PlanEntry {
  mark: PlanMark;
  text: string;
  line: number;
}

const PLAN_RE = /^\s*[-*]\s*\[( |x|X|△)\]\s*EP(\d{3,4})(?![0-9])(.*)$/;

/** EP 번호 -> 항목. 같은 EP가 여러 번이면 마지막 줄 */
export function parsePlan(content: string): Map<number, PlanEntry> {
  const out = new Map<number, PlanEntry>();
  content.split('\n').forEach((l, i) => {
    const m = PLAN_RE.exec(l);
    if (!m) return;
    const mark = (m[1] === 'X' ? 'x' : m[1]) as PlanMark;
    out.set(Number(m[2]), { mark, text: m[3]!.replace(/^\s*[—–:\-]?\s*/, ''), line: i + 1 });
  });
  return out;
}

/** 미완료 `[ ]` 항목 줄 번호 */
export function openItems(content: string): number[] {
  return content.split('\n').flatMap((l, i) => (/^\s*[-*]\s*\[ \]/.test(l) ? [i + 1] : []));
}

export type Verdict = 'PASS' | 'REWRITE' | 'REVISE';

/** 판정 단어 (expected.md 4.3). 없으면 undefined */
export function parseVerdict(content: string): Verdict | undefined {
  const m = /판정[^\n:：]{0,10}[:：]\s*[*_`\s]*(PASS|REWRITE|REVISE)/.exec(content);
  if (m) return m[1] as Verdict;
  const has = (w: string) => new RegExp(`(?<![A-Za-z])${w}(?![A-Za-z])`).test(content);
  if (has('PASS') && !has('REWRITE') && !has('REVISE')) return 'PASS';
  return undefined;
}

/** 진행 기록 한 줄의 판정 단어 */
export function verdictInText(text: string): Verdict | undefined {
  for (const w of ['PASS', 'REWRITE', 'REVISE'] as const) if (new RegExp(`(?<![A-Za-z])${w}(?![A-Za-z])`).test(text)) return w;
  return undefined;
}

export interface StatusRole {
  role: string;
  status: 'pending' | 'done' | 'failed';
  attempt: number;
}

export interface StatusFile {
  group: string;
  roles: StatusRole[];
  updated: string;
}

const STATUS_ROLE_RE = /^- ([a-z0-9-]+): (pending|done|failed) \(attempt ([1-9][0-9]*)\)$/;

/** 그룹 상태 파일 (blackboard.md 3.1). 형식이 틀리면 오류 문자열 */
export function parseStatusFile(content: string): StatusFile | string {
  const lines = content.replace(/\s+$/, '').split('\n').map((l) => l.replace(/\s+$/, ''));
  const head = /^# (\S+)$/.exec(lines[0] ?? '');
  if (!head) return `첫 줄이 "# <group>"이 아니다: ${lines[0] ?? '(빈 파일)'}`;
  const last = lines.at(-1) ?? '';
  if (lines.length < 3 || !last.startsWith('updated: ')) return '마지막 줄이 "updated: <단계 설명>"이 아니다';
  const roles: StatusRole[] = [];
  for (let i = 1; i < lines.length - 1; i++) {
    const m = STATUS_ROLE_RE.exec(lines[i]!);
    if (!m) return `${i + 1}행이 역할 줄 형식이 아니다: ${lines[i]}`;
    roles.push({ role: m[1]!, status: m[2] as StatusRole['status'], attempt: Number(m[3]) });
  }
  return { group: head[1]!, roles, updated: last.slice('updated: '.length) };
}

export interface ReplyHeader {
  role: string;
  group: string;
  attempt: number;
}

/** 응답 파일 첫 줄 `# <role> 응답 (<group>, attempt <N>)` */
export function parseReplyHeader(content: string): ReplyHeader | undefined {
  const m = /^# ([a-z0-9-]+) 응답 \(([^,()]+), attempt ([1-9][0-9]*)\)\s*$/.exec(content.split('\n')[0] ?? '');
  return m ? { role: m[1]!, group: m[2]!.trim(), attempt: Number(m[3]) } : undefined;
}

export const RESEARCH_MODES = ['web', 'search-only', 'mcp', 'manual', 'skipped'] as const;
export type ResearchMode = (typeof RESEARCH_MODES)[number];

export interface ResearchStatus {
  mode: ResearchMode;
  /** 카테고리(R1 등) -> 상태 */
  categories: Map<string, string>;
}

/** _workspace/00_research/_status.md. 형식이 틀리면 오류 문자열 */
export function parseResearchStatus(content: string): ResearchStatus | string {
  const lines = content.split('\n').map((l) => l.trim());
  if (lines[0] !== '# research') return `첫 줄이 "# research"가 아니다: ${lines[0] ?? ''}`;
  const modeLine = lines.find((l) => l.startsWith('mode:'));
  const mode = modeLine?.slice('mode:'.length).trim();
  if (!mode || !(RESEARCH_MODES as readonly string[]).includes(mode)) return `mode가 ${RESEARCH_MODES.join('|')} 중 하나가 아니다: ${mode ?? '(없음)'}`;
  const categories = new Map<string, string>();
  for (const l of lines) {
    const m = /^- (R\d+): (\S+)$/.exec(l);
    if (m) categories.set(m[1]!, m[2]!);
  }
  return { mode: mode as ResearchMode, categories };
}
