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

// --- smell 확장 기록 (S4-T01, extensions/skills/smell/SKILL.md Step 0.3, tech_stack 5.4) ---

export type SmellVerdict = 'CLEAN' | 'SMELLY';

export interface SmellEntry {
  line: number;
  done: boolean;
  /** EP 뒤의 번호: `001` 또는 파일 대상 `f01` */
  id: string;
  outcome?: 'CLEAN' | 'RESIDUAL';
  residual?: number;
  attempt?: number;
  backup?: string;
  report?: SmellVerdict;
}

export interface SmellPlan {
  entries: SmellEntry[];
  /** 파일 대상 번호(`f01`) -> 경로 */
  files: Map<string, string>;
  /** 형식 오류 (줄 번호 포함) */
  errors: string[];
}

const SMELL_ITEM_RE = /^\s*[-*]\s*\[( |x|X)\]\s*(.*?)\s*$/;
const SMELL_TARGET_RE = /^EP(\d{3,4}|f\d{2,})(?:\s+(CLEAN|RESIDUAL\s+(\d+)))?(?:\s*\((.*)\))?$/;

/** `_workspace/smell/smell_plan.md`. `## 대상`의 항목 줄과 `## 파일 대상` 표를 읽는다 */
export function parseSmellPlan(content: string): SmellPlan {
  const entries: SmellEntry[] = [];
  const files = new Map<string, string>();
  const errors: string[] = [];
  let section = '';
  content.split('\n').forEach((raw, i) => {
    const line = i + 1;
    const h = /^##\s+(.+?)\s*$/.exec(raw);
    if (h) {
      section = h[1]!;
      return;
    }
    if (section === '대상') {
      const m = SMELL_ITEM_RE.exec(raw);
      if (!m) return;
      const t = SMELL_TARGET_RE.exec(m[2]!);
      if (!t) {
        errors.push(`${line}행: 대상 줄 형식이 아니다: ${raw.trim()}`);
        return;
      }
      const e: SmellEntry = { line, done: m[1] !== ' ', id: t[1]! };
      if (t[2]) {
        e.outcome = t[3] === undefined ? 'CLEAN' : 'RESIDUAL';
        if (t[3] !== undefined) e.residual = Number(t[3]);
      }
      for (const part of (t[4] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '')) {
        let p: RegExpExecArray | null;
        if ((p = /^attempt ([1-9][0-9]*)$/.exec(part))) e.attempt = Number(p[1]);
        else if ((p = /^backup (\S+\.md)$/.exec(part))) e.backup = p[1]!;
        else if ((p = /^report (CLEAN|SMELLY)$/.exec(part))) e.report = p[1] as SmellVerdict;
        else errors.push(`${line}행: 괄호 안 항목을 모른다: ${part}`);
      }
      if (e.done && e.outcome === undefined) errors.push(`${line}행: 완료 [x]인데 CLEAN 또는 RESIDUAL N이 없다`);
      if (e.done && e.attempt === undefined) errors.push(`${line}행: 완료 [x]인데 attempt가 없다`);
      if (!e.done && e.outcome !== undefined) errors.push(`${line}행: 미완료 [ ]인데 ${e.outcome}가 있다`);
      if (e.report !== undefined && (e.done || e.attempt !== 1)) errors.push(`${line}행: report 기록은 [ ]이고 attempt 1이어야 한다`);
      if (e.attempt !== undefined && e.attempt > 3) errors.push(`${line}행: attempt는 1 ~ 3이다: ${e.attempt}`);
      entries.push(e);
    } else if (section === '파일 대상') {
      const r = /^\|\s*(f\d{2,})\s*\|\s*(.+?)\s*\|\s*$/.exec(raw);
      if (r) files.set(r[1]!, r[2]!);
    }
  });
  return { entries, files, errors };
}

/** 진단 보고서: 첫 줄 `# smell-detector 진단 EP{id} (attempt A)`와 `판정:` 줄 */
export function parseSmellDiagnosis(content: string): { id: string; attempt: number; verdict?: SmellVerdict } | undefined {
  const m = /^# smell-detector 진단 EP(\S+) \(attempt ([1-9][0-9]*)\)\s*$/.exec(content.split('\n')[0] ?? '');
  if (!m) return undefined;
  const v = /^\s*[*_]*판정[*_]*\s*[:：]\s*[*_`]*\s*(CLEAN|SMELLY)(?![A-Za-z])/m.exec(content);
  return { id: m[1]!, attempt: Number(m[2]), ...(v ? { verdict: v[1] as SmellVerdict } : {}) };
}

/** 변경 보고서 첫 줄 `# smell-rewriter 변경 EP{id} (attempt A)` */
export function parseSmellChanges(content: string): { id: string; attempt: number } | undefined {
  const m = /^# smell-rewriter 변경 EP(\S+) \(attempt ([1-9][0-9]*)\)\s*$/.exec(content.split('\n')[0] ?? '');
  return m ? { id: m[1]!, attempt: Number(m[2]) } : undefined;
}
