// 2계층 구조 변환: 원본 역할 호출 -> ns-invoke 블록 (tech_stack 4.2, Phase 2 D4 ~ D6, Q1, Q2, Q4)
//
// 형식 A: 펜스 안 `Agent("<role>"):` + `  prompt: "..."`. 병렬 표지 `[동시 호출 — ... N개 ...]` (D5)
// 형식 B1: `**Agent N: <role>**` 아래 목록의 "- 프롬프트에 포함할 정보:" 항목 -> brief
// 형식 B2: `**서브에이전트: <role>**` 아래 목록의 "- 프롬프트:" 다음 펜스 -> prompt
// 판단할 수 없으면 실패한다. 추측하지 않는다.
//
// 호출 문구 표: 호출 블록 주변의 한 줄 지시(원문, 대체문, 기대 횟수). 기대 횟수가 다르면 실패한다 (Q4).

import { renderInvoke, type InvokeBlock, type InvokeRole } from '../../tools/lib/invoke.ts';
import type { Issue, PortFile, Rule, RuleContext, RuleResult } from '../../tools/lib/port/types.ts';
import type { CallSite } from './call-sites.ts';

export type CallForm = 'A' | 'B1' | 'B2';

export interface FoundCall {
  form: CallForm;
  role: string;
  note?: string;
  /** prompt(A, B2) 또는 brief(B1) 원문 (D4: 공통 들여쓰기 제거) */
  value: string;
  /** 1부터 시작하는 호출 시작 줄 */
  line: number;
  /** 형식 B의 비동기 실행 지정 */
  background?: boolean;
}

export interface FoundGroup {
  mode: 'parallel' | 'sequential';
  calls: FoundCall[];
  /** 바꿀 범위 (오프셋, 끝은 마지막 줄의 줄바꿈 다음) */
  start: number;
  end: number;
  /** 블록 앞에 남길 원본 설명 목록 (B2). 없으면 빈 문자열 */
  keep: string;
}

interface Line {
  text: string;
  start: number;
  next: number;
}

function splitLines(content: string): Line[] {
  const out: Line[] = [];
  let pos = 0;
  while (pos < content.length) {
    const nl = content.indexOf('\n', pos);
    const end = nl === -1 ? content.length : nl;
    out.push({ text: content.slice(pos, end), start: pos, next: nl === -1 ? end : nl + 1 });
    pos = nl === -1 ? content.length : nl + 1;
  }
  return out;
}

const FENCE_RE = /^([ \t]*)(`{3,}|~{3,})(.*)$/;
const A_CALL_RE = /^Agent\("([^"]+)"\):\s*$/;
const A_PROMPT_RE = /^([ \t]+)prompt: "(.*)$/;
const A_MARKER_RE = /^\[동시 호출 — .*?([0-9]+)개.*\]\s*$/;
const B_AGENT_RE = /^\*\*Agent ([0-9]+): ([a-z][a-z0-9-]*)\*\*(?: \((.+)\))?\s*$/;
const B_SUB_RE = /^\*\*서브에이전트: ([a-z][a-z0-9-]*)\*\*\s*$/;
const B_LOOSE_RE = /^\*\*(?:Agent [0-9]|서브에이전트:)/;
const MECH_TYPE_RE = /^- subagent_type: .+$/;
const MECH_BG_RE = /^- `run_in_background: true`\s*$/;
const BRIEF_RE = /^- 프롬프트에 포함할 정보:\s*$/;
const PROMPT_RE = /^- 프롬프트:\s*$/;
const HEADING_RE = /^#{1,6}[ \t]+\S/;

/** 공통 들여쓰기를 걷어 낸다. 빈 줄(공백만 있는 줄 포함)은 빈 줄로 둔다 */
function dedent(lines: readonly string[]): string[] {
  const indents = lines.filter((l) => l.trim() !== '').map((l) => l.length - l.trimStart().length);
  const min = indents.length === 0 ? 0 : Math.min(...indents);
  return lines.map((l) => (l.trim() === '' ? '' : l.slice(min)));
}

function err(issues: Issue[], line: number, message: string) {
  issues.push({ line, id: 'agent-call', message });
}

/** 형식 A 펜스 하나의 내용(여는·닫는 줄 제외)을 읽는다 */
function parseFormA(body: Line[], fenceLine: number, issues: Issue[]): { calls: FoundCall[]; marker?: number } | undefined {
  const calls: FoundCall[] = [];
  let marker: number | undefined;
  const before = issues.length;
  for (let i = 0; i < body.length; i++) {
    const text = body[i]!.text;
    const n = fenceLine + 1 + i;
    if (text.trim() === '') continue;
    const mk = A_MARKER_RE.exec(text);
    if (mk) {
      if (calls.length > 0 || marker !== undefined) err(issues, n, '병렬 표지는 첫 호출 앞에 한 번만 온다');
      marker = Number(mk[1]);
      continue;
    }
    const call = A_CALL_RE.exec(text);
    if (!call) {
      err(issues, n, `호출 펜스 안에서 인식할 수 없는 줄: ${JSON.stringify(text)}`);
      continue;
    }
    const p = A_PROMPT_RE.exec(body[i + 1]?.text ?? '');
    if (!p) {
      err(issues, n + 1, `${call[1]}: 호출 다음 줄에 prompt: "..."가 없다`);
      continue;
    }
    // 끝: 큰따옴표로 끝나고, 다음 공백 아닌 줄이 다음 호출이거나 펜스 끝인 줄
    let end = -1;
    for (let j = i + 1; j < body.length; j++) {
      const t = body[j]!.text.trimEnd();
      const first = j === i + 1 ? p[2]! : t;
      if (!first.trimEnd().endsWith('"') || (j === i + 1 && first.trimEnd() === '')) continue;
      let k = j + 1;
      while (k < body.length && body[k]!.text.trim() === '') k++;
      if (k === body.length || A_CALL_RE.test(body[k]!.text)) {
        end = j;
        break;
      }
    }
    if (end === -1) {
      err(issues, n + 1, `${call[1]}: 프롬프트를 닫는 큰따옴표를 찾을 수 없다`);
      break;
    }
    const rest = body.slice(i + 2, end + 1).map((l) => l.text);
    const lines = end === i + 1 ? [p[2]!.trimEnd()] : [p[2]!, ...dedent(rest)];
    const last = lines.length - 1;
    lines[last] = lines[last]!.trimEnd().replace(/"$/, '');
    if (lines[0]!.trim() === '') err(issues, n + 1, `${call[1]}: 프롬프트 첫 줄이 비어 있다`);
    calls.push({ form: 'A', role: call[1]!, value: lines.join('\n'), line: n });
    i = end;
  }
  if (issues.length > before) return undefined;
  return marker === undefined ? { calls } : { calls, marker };
}

interface BItem {
  call: FoundCall;
  start: number;
  end: number;
  /** 다음 탐색을 시작할 줄 인덱스 */
  nextIndex: number;
  keep: string;
}

/** 형식 B 항목 하나 (제목 줄 h부터) */
function parseFormB(lines: Line[], h: number, issues: Issue[]): BItem | undefined {
  const head = lines[h]!.text;
  const a = B_AGENT_RE.exec(head);
  const s = B_SUB_RE.exec(head);
  const role = a ? a[2]! : s![1]!;
  const note = a?.[3];
  const n = h + 1;
  let mech = false;
  let background = false;
  const keep: string[] = [];
  let value: string | undefined;
  let form: CallForm | undefined;
  let endIndex = h;
  const isCont = (i: number) => {
    // 항목의 이어지는 줄: 들여쓴 줄, 또는 뒤에 들여쓴 줄이 이어지는 빈 줄
    const t = lines[i]?.text;
    if (t === undefined) return false;
    if (t.trim() === '') {
      let k = i + 1;
      while (k < lines.length && lines[k]!.text.trim() === '') k++;
      return k < lines.length && /^[ \t]+\S/.test(lines[k]!.text);
    }
    return /^[ \t]+\S/.test(t);
  };
  let i = h + 1;
  while (i < lines.length) {
    const t = lines[i]!.text;
    if (t.trim() === '') {
      let k = i + 1;
      while (k < lines.length && lines[k]!.text.trim() === '') k++;
      if (k < lines.length && lines[k]!.text.startsWith('- ')) {
        i = k;
        continue;
      }
      break;
    }
    if (!t.startsWith('- ')) {
      err(issues, i + 1, `${role}: 호출 명세 목록에서 인식할 수 없는 줄: ${JSON.stringify(t)}`);
      return undefined;
    }
    if (MECH_TYPE_RE.test(t)) {
      mech = true;
      endIndex = i;
      i++;
      continue;
    }
    if (MECH_BG_RE.test(t)) {
      background = true;
      endIndex = i;
      i++;
      continue;
    }
    if (BRIEF_RE.test(t)) {
      let j = i + 1;
      while (isCont(j)) j++;
      const body = lines.slice(i + 1, j).map((l) => l.text);
      while (body.length > 0 && body[body.length - 1]!.trim() === '') body.pop();
      if (body.length === 0) {
        err(issues, i + 1, `${role}: "프롬프트에 포함할 정보" 아래 목록이 없다`);
        return undefined;
      }
      value = dedent(body).join('\n');
      form = 'B1';
      endIndex = i + body.length;
      break;
    }
    if (PROMPT_RE.test(t)) {
      const open = FENCE_RE.exec(lines[i + 1]?.text ?? '');
      if (!open || open[1] !== '' || open[3]!.trim() !== '') {
        err(issues, i + 2, `${role}: "- 프롬프트:" 다음 줄에 정보 문자열 없는 펜스가 없다`);
        return undefined;
      }
      let j = i + 2;
      while (j < lines.length) {
        const c = FENCE_RE.exec(lines[j]!.text);
        if (c && c[2]![0] === open[2]![0] && c[2]!.length >= open[2]!.length && c[3]!.trim() === '') break;
        j++;
      }
      if (j === lines.length) {
        err(issues, i + 2, `${role}: 프롬프트 펜스가 닫히지 않았다`);
        return undefined;
      }
      const body = dedent(lines.slice(i + 2, j).map((l) => l.text));
      while (body.length > 0 && body[body.length - 1] === '') body.pop();
      value = body.join('\n');
      form = 'B2';
      endIndex = j;
      break;
    }
    // 설명 항목 (B2의 리서치 항목 등): 블록 앞에 그대로 남긴다
    let j = i + 1;
    while (isCont(j)) j++;
    if (keep.length > 0 && lines[i - 1]!.text.trim() === '') keep.push('');
    keep.push(...lines.slice(i, j).map((l) => l.text));
    endIndex = j - 1;
    i = j;
  }
  if (value === undefined || form === undefined) {
    err(issues, n, `${role}: 프롬프트 명세("- 프롬프트에 포함할 정보:" 또는 "- 프롬프트:")가 없다`);
    return undefined;
  }
  if (!mech) {
    err(issues, n, `${role}: 서브에이전트 종류 지정 줄이 없다 (형식 B로 인식할 수 없다)`);
    return undefined;
  }
  if (form === 'B2' && background) {
    err(issues, n, `${role}: 프롬프트 원문 형식(B2)의 비동기 실행은 다루지 않는다`);
    return undefined;
  }
  while (keep.length > 0 && keep[keep.length - 1]!.trim() === '') keep.pop();
  return {
    call: { form, role, ...(note !== undefined ? { note } : {}), value, line: n, ...(background ? { background } : {}) },
    start: lines[h]!.start,
    end: lines[endIndex]!.next,
    nextIndex: endIndex + 1,
    keep: keep.length === 0 ? '' : keep.join('\n') + '\n',
  };
}

/** 파일에서 원본 호출을 모두 찾는다 (문서 순서) */
export function findCalls(content: string): { groups: FoundGroup[]; issues: Issue[] } {
  const issues: Issue[] = [];
  const groups: FoundGroup[] = [];
  const lines = splitLines(content);
  const bItems: { item: BItem; lineIndex: number }[] = [];
  let lastHeading = 0;
  const headingBefore = new Map<number, number>();

  for (let i = 0; i < lines.length; i++) {
    const t = lines[i]!.text;
    const f = FENCE_RE.exec(t);
    if (f) {
      // 펜스 끝 찾기
      let j = i + 1;
      while (j < lines.length) {
        const c = FENCE_RE.exec(lines[j]!.text);
        if (c && c[2]![0] === f[2]![0] && c[2]!.length >= f[2]!.length && c[3]!.trim() === '') break;
        j++;
      }
      const body = lines.slice(i + 1, j);
      if (body.some((l) => A_CALL_RE.test(l.text)) && f[3]!.trim() !== 'ns-invoke') {
        if (f[1] !== '' || f[3]!.trim() !== '') {
          err(issues, i + 1, '형식 A 호출 펜스는 0열에서 정보 문자열 없이 열려야 한다');
        } else if (j === lines.length) {
          err(issues, i + 1, '형식 A 호출 펜스가 닫히지 않았다');
        } else {
          const parsed = parseFormA(body, i + 1, issues);
          if (parsed) {
            const count = parsed.calls.length;
            let mode: 'parallel' | 'sequential' | undefined;
            if (count === 1 && parsed.marker === undefined) mode = 'sequential';
            else if (count > 1 && parsed.marker === count) mode = 'parallel';
            else if (count > 1 && parsed.marker === undefined) err(issues, i + 1, `호출 ${count}개가 한 펜스에 있지만 병렬 표지가 없다`);
            else err(issues, i + 1, `병렬 표지의 개수(${parsed.marker})와 호출 수(${count})가 다르다`);
            if (mode) groups.push({ mode, calls: parsed.calls, start: lines[i]!.start, end: lines[j]!.next, keep: '' });
          }
        }
      } else if (body.some((l) => /Agent\(/.test(l.text)) && f[3]!.trim() !== 'ns-invoke') {
        const k = body.findIndex((l) => /Agent\(/.test(l.text));
        err(issues, i + 2 + k, `인식할 수 없는 호출 표기: ${JSON.stringify(body[k]!.text)}`);
      }
      i = j;
      continue;
    }
    if (HEADING_RE.test(t)) {
      lastHeading = i;
      continue;
    }
    if (B_AGENT_RE.test(t) || B_SUB_RE.test(t)) {
      const item = parseFormB(lines, i, issues);
      if (item) {
        bItems.push({ item, lineIndex: i });
        headingBefore.set(i, lastHeading);
        i = item.nextIndex - 1;
      }
      continue;
    }
    if (B_LOOSE_RE.test(t)) err(issues, i + 1, `인식할 수 없는 호출 제목: ${JSON.stringify(t)}`);
  }

  // 형식 B 병렬 판정 (D5): 연속한 비동기 항목 + 앞 산문의 **병렬로**
  for (let k = 0; k < bItems.length; k++) {
    const first = bItems[k]!;
    if (!first.item.call.background) {
      groups.push({ mode: 'sequential', calls: [first.item.call], start: first.item.start, end: first.item.end, keep: first.item.keep });
      continue;
    }
    let last = k;
    while (
      last + 1 < bItems.length &&
      bItems[last + 1]!.item.call.background &&
      content.slice(bItems[last]!.item.end, bItems[last + 1]!.item.start).trim() === ''
    ) {
      last++;
    }
    const members = bItems.slice(k, last + 1);
    const prose = content.slice(lines[headingBefore.get(first.lineIndex)!]!.start, first.item.start);
    if (members.length < 2) {
      err(issues, first.lineIndex + 1, `${first.item.call.role}: 비동기 실행 항목이 하나뿐이라 병렬 여부를 판단할 수 없다`);
    } else if (!prose.includes('**병렬로**')) {
      err(issues, first.lineIndex + 1, '비동기 실행 항목이 이어지지만 앞 산문에 **병렬로** 표지가 없다');
    } else if (members.some((m) => m.item.keep !== '')) {
      err(issues, first.lineIndex + 1, '병렬 항목에 설명 목록이 있어 한 블록으로 합칠 수 없다');
    } else {
      groups.push({
        mode: 'parallel',
        calls: members.map((m) => m.item.call),
        start: members[0]!.item.start,
        end: members[members.length - 1]!.item.end,
        keep: '',
      });
    }
    k = last;
  }
  groups.sort((x, y) => x.start - y.start);
  return { groups, issues };
}

/** 호출 지점 표를 적용하는 구조 변환 */
export function agentCallTransform(sites: readonly CallSite[], enabled: ReadonlySet<string>): Rule {
  return {
    id: 'agent-call',
    description: '원본 역할 호출(형식 A, B1, B2)을 ns-invoke 블록으로 바꾼다. 수는 바꾼 역할 수',
    apply(file: PortFile, ctx: RuleContext): RuleResult {
      const errors: Issue[] = [];
      const mine = sites.filter((s) => s.file === file.path);
      const { groups, issues } = findCalls(file.content);
      errors.push(...issues);
      if (groups.length === 0 && mine.length === 0) return { content: file.content, count: 0, ...(errors.length ? { errors } : {}) };

      const seen = new Map<string, number>();
      const used = new Set<CallSite>();
      const plans: { g: FoundGroup; block: InvokeBlock; on: boolean }[] = [];
      for (const g of groups) {
        const roles: InvokeRole[] = [];
        const siteList: CallSite[] = [];
        for (const c of g.calls) {
          const n = (seen.get(c.role) ?? 0) + 1;
          seen.set(c.role, n);
          const site = mine.find((s) => s.role === c.role && s.n === n);
          if (!site) {
            err(errors, c.line, `호출 지점 표에 없는 호출: ${c.role} #${n} (port/transforms/call-sites.ts)`);
            continue;
          }
          used.add(site);
          siteList.push(site);
          if (!ctx.paths.includes(`agents/${c.role}.md`)) err(errors, c.line, `역할 정의가 없다: agents/${c.role}.md`);
          roles.push({
            role: c.role,
            ...(c.note !== undefined ? { note: c.note } : {}),
            ...(site.reads ? { reads: [...site.reads] } : {}),
            outputs: [...site.outputs],
            ...(c.form === 'B1' ? { brief: c.value } : { prompt: c.value }),
          });
        }
        if (siteList.length !== g.calls.length) continue;
        const ids = new Set(siteList.map((s) => s.group));
        if (ids.size !== 1) {
          err(errors, g.calls[0]!.line, `한 그룹의 호출에 서로 다른 group이 적혀 있다: ${[...ids].join(', ')}`);
          continue;
        }
        const tasks = new Set(siteList.map((s) => s.task));
        const on = siteList.every((s) => enabled.has(s.task));
        if (!on && siteList.some((s) => enabled.has(s.task))) {
          err(errors, g.calls[0]!.line, `한 그룹의 호출에 켜진 작업과 꺼진 작업이 섞여 있다: ${[...tasks].join(', ')}`);
          continue;
        }
        const needs = [...new Set(siteList.flatMap((s) => s.needs ?? []))];
        const block: InvokeBlock = { group: siteList[0]!.group, mode: g.mode, ...(needs.length ? { needs } : {}), roles };
        try {
          renderInvoke(block);
        } catch (e) {
          err(errors, g.calls[0]!.line, (e as Error).message);
          continue;
        }
        plans.push({ g, block, on });
      }
      for (const s of mine) {
        if (!used.has(s)) errors.push({ id: 'agent-call', message: `호출 지점 표에만 있는 항목: ${s.role} #${s.n} (원본에 해당 호출이 없다)` });
      }
      const groupIds = plans.map((p) => p.block.group);
      const dup = groupIds.filter((id, i) => groupIds.indexOf(id) !== i);
      if (dup.length > 0) errors.push({ id: 'agent-call', message: `한 파일에서 group이 중복되었다: ${[...new Set(dup)].join(', ')}` });
      if (errors.length > 0) return { content: file.content, count: 0, errors };

      let content = file.content;
      let count = 0;
      for (const { g, block, on } of [...plans].reverse()) {
        if (!on) continue;
        const replacement = (g.keep === '' ? '' : `${g.keep}\n`) + renderInvoke(block);
        content = content.slice(0, g.start) + replacement + content.slice(g.end);
        count += block.roles.length;
      }
      return { content, count };
    },
    finish(counts) {
      const files = new Set(counts.keys());
      return [...new Set(sites.map((s) => s.file))]
        .filter((f) => !files.has(f))
        .map((f) => ({ id: 'agent-call', message: `호출 지점 표의 파일이 원본에 없다: ${f}` }));
    },
  };
}

// --- 호출 문구 표 (Q4) ---

export interface CallPhrase {
  file: string;
  from: string;
  to: string;
  /** 파일 안 기대 출현 횟수 */
  expected: number;
  task: string;
}

const INVOCATION = '`{{NS_ROOT}}/protocol/invocation.md`';

export const callPhrases: readonly CallPhrase[] = [
  // polish/SKILL.md:19 (팀 구성 그림)
  {
    file: 'skills/polish/SKILL.md',
    from: 'Phase 1 (병렬 진단 — Agent 도구로 4개 동시 호출)',
    to: 'Phase 1 (병렬 진단 — 4개 역할 동시 호출)',
    expected: 1,
    task: 'P2-T06',
  },
  // polish/SKILL.md:219
  {
    file: 'skills/polish/SKILL.md',
    from: '**Agent 도구를 사용하여 4개 에이전트를 한 번의 메시지에 동시 호출한다.**',
    to: `**4개 역할을 동시에 호출한다.** (호출 방식은 아래 블록과 ${INVOCATION}를 따른다)`,
    expected: 1,
    task: 'P2-T06',
  },
  // rewrite/SKILL.md:20 (팀 구조 그림)
  {
    file: 'skills/rewrite/SKILL.md',
    from: 'Phase 1 (분석 — Agent 2개 병렬 호출)',
    to: 'Phase 1 (분석 — 2개 역할 병렬 호출)',
    expected: 1,
    task: 'P2-T06',
  },
  // rewrite/SKILL.md:242
  {
    file: 'skills/rewrite/SKILL.md',
    from: '**Agent 도구를 사용하여 2개 에이전트를 한 번의 메시지에 동시 호출한다.**',
    to: `**2개 역할을 동시에 호출한다.** (호출 방식은 아래 블록과 ${INVOCATION}를 따른다)`,
    expected: 1,
    task: 'P2-T06',
  },
];

export function callPhraseTransform(phrases: readonly CallPhrase[], enabled: ReadonlySet<string>): Rule {
  return {
    id: 'call-phrase',
    description: '호출 블록 주변의 호출 방식 문구를 중립 문구로 바꾼다 (호출 문구 표)',
    apply(file: PortFile): RuleResult {
      const errors: Issue[] = [];
      let content = file.content;
      let count = 0;
      for (const p of phrases.filter((x) => x.file === file.path)) {
        const n = content.split(p.from).length - 1;
        if (n !== p.expected) {
          errors.push({ id: 'call-phrase', message: `호출 문구 출현 횟수가 다르다: 기대 ${p.expected}, 실제 ${n}: ${JSON.stringify(p.from)}` });
          continue;
        }
        if (!enabled.has(p.task)) continue;
        content = content.replaceAll(p.from, p.to);
        count += n;
      }
      return errors.length > 0 ? { content: file.content, count: 0, errors } : { content, count };
    },
    finish(counts) {
      const files = new Set(counts.keys());
      return [...new Set(phrases.map((p) => p.file))]
        .filter((f) => !files.has(f))
        .map((f) => ({ id: 'call-phrase', message: `호출 문구 표의 파일이 원본에 없다: ${f}` }));
    },
  };
}
