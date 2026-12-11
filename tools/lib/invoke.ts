// ns-invoke 블록 파서·직렬화기·스키마 검사 (protocol/invocation.md 2 ~ 4장, Phase 2 D2, D3)
// YAML 라이브러리를 쓰지 않는다. 문법은 invocation.md 3장의 부분집합만 받는다.

export type InvokeMode = 'parallel' | 'sequential';

export interface InvokeRole {
  role: string;
  note?: string;
  reads?: string[];
  outputs: string[];
  /** prompt와 brief 중 정확히 하나 */
  prompt?: string;
  brief?: string;
}

export interface InvokeBlock {
  group: string;
  mode: InvokeMode;
  needs?: string[];
  roles: InvokeRole[];
  doneWhen?: string;
}

export class InvokeError extends Error {
  readonly line: number;
  constructor(line: number, message: string) {
    super(`${line}: ${message}`);
    this.name = 'InvokeError';
    this.line = line;
  }
}

const TOP_KEYS = ['group', 'mode', 'needs', 'roles', 'done_when'] as const;
const ROLE_KEYS = ['role', 'note', 'reads', 'outputs', 'prompt', 'brief'] as const;
const LITERAL_INDENT = 6;
const BARE_ITEM_RE = /^[A-Za-z0-9._-]+$/;

// --- 스칼라 ---

function readQuoted(s: string, line: number): { text: string; end: number } {
  let text = '';
  for (let i = 1; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '\\') {
      const next = s[i + 1];
      if (next === '"' || next === '\\') {
        text += next;
        i++;
        continue;
      }
      throw new InvokeError(line, `지원하지 않는 이스케이프: \\${next ?? ''}`);
    }
    if (ch === '"') return { text, end: i + 1 };
    text += ch;
  }
  throw new InvokeError(line, '닫는 큰따옴표가 없다');
}

function parseScalar(raw: string, line: number): string {
  const v = raw.trim();
  if (v === '') throw new InvokeError(line, '값이 비어 있다');
  if (v.startsWith('"')) {
    const { text, end } = readQuoted(v, line);
    if (v.slice(end).trim() !== '') throw new InvokeError(line, '닫는 큰따옴표 뒤에 다른 문자가 있다');
    return text;
  }
  if (v.startsWith("'")) throw new InvokeError(line, '홑따옴표 스칼라는 쓰지 않는다');
  if (/^[[|>&*!{]/.test(v)) throw new InvokeError(line, `지원하지 않는 문법: ${v[0]}`);
  return v;
}

function parseFlowList(raw: string, line: number): string[] {
  const v = raw.trim();
  if (!v.startsWith('[') || !v.endsWith(']')) throw new InvokeError(line, '목록은 한 줄 흐름 목록 [a, b]로 쓴다');
  const items: string[] = [];
  let i = 1;
  const end = v.length - 1;
  const ws = () => {
    while (i < end && v[i] === ' ') i++;
  };
  ws();
  if (i === end) throw new InvokeError(line, '빈 목록 []은 쓰지 않는다');
  for (;;) {
    ws();
    if (v[i] === '"') {
      const r = readQuoted(v.slice(i), line);
      items.push(r.text);
      i += r.end;
    } else {
      let j = i;
      while (j < end && v[j] !== ',') j++;
      const item = v.slice(i, j).trim();
      if (!BARE_ITEM_RE.test(item)) throw new InvokeError(line, `따옴표 없는 목록 항목은 [A-Za-z0-9._-]만 쓴다: ${item}`);
      items.push(item);
      i = j;
    }
    ws();
    if (i === end) break;
    if (v[i] !== ',') throw new InvokeError(line, '목록 항목 사이에 `,`가 없다');
    i++;
  }
  return items;
}

// --- 파서 ---

interface KV {
  key: string;
  value: string;
}

function splitKey(text: string, line: number): KV {
  const m = /^([a-z_]+):(?: (.*))?$/.exec(text);
  if (!m) throw new InvokeError(line, `해석할 수 없는 줄: ${JSON.stringify(text)}`);
  return { key: m[1]!, value: m[2] ?? '' };
}

/**
 * 블록 본문(펜스 안의 줄들)을 읽는다.
 * @param firstLine 본문 첫 줄의 파일 기준 줄 번호 (오류 보고용)
 */
export function parseInvoke(body: string, firstLine = 1): InvokeBlock {
  const lines = body.replace(/\n$/, '').split('\n');
  const top: Record<string, { value: string; line: number }> = {};
  const roles: { fields: Record<string, { value: string; line: number; literal?: boolean }>; line: number }[] = [];
  let inRoles = false;
  let roleIndex = -1;

  const checkOrder = (keys: readonly string[], seen: string[], key: string, line: number) => {
    const k = keys.indexOf(key);
    if (k === -1) throw new InvokeError(line, `모르는 키: ${key}`);
    if (seen.includes(key)) throw new InvokeError(line, `중복된 키: ${key}`);
    const last = seen.length === 0 ? -1 : keys.indexOf(seen[seen.length - 1]!);
    if (k < last) throw new InvokeError(line, `키 순서가 틀렸다: ${key}는 ${seen[seen.length - 1]}보다 앞에 온다`);
    seen.push(key);
  };
  const topSeen: string[] = [];
  let roleSeen: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]!;
    const n = firstLine + i;
    if (raw.includes('\t')) throw new InvokeError(n, '탭은 쓰지 않는다');
    if (raw.trim() === '' || raw.trimStart().startsWith('#')) continue;
    if (raw.trim() === '---') throw new InvokeError(n, '문서 구분선은 쓰지 않는다');
    const indent = raw.length - raw.trimStart().length;

    if (indent === 0) {
      const { key, value } = splitKey(raw, n);
      checkOrder(TOP_KEYS, topSeen, key, n);
      inRoles = key === 'roles';
      if (inRoles) {
        if (value !== '') throw new InvokeError(n, 'roles: 뒤에는 값을 쓰지 않는다. 다음 줄부터 "  - role:" 항목을 쓴다');
      } else {
        if (value === '') throw new InvokeError(n, `${key}의 값이 없다`);
        top[key] = { value, line: n };
      }
      continue;
    }
    if (!inRoles) throw new InvokeError(n, '들여쓴 줄은 roles 항목 안에서만 쓴다');
    if (indent === 2 && raw.startsWith('  - ')) {
      const { key, value } = splitKey(raw.slice(4), n);
      if (key !== 'role') throw new InvokeError(n, '역할 항목은 "- role:"로 시작한다');
      roleSeen = [];
      checkOrder(ROLE_KEYS, roleSeen, key, n);
      roles.push({ fields: { role: { value, line: n } }, line: n });
      roleIndex = roles.length - 1;
      continue;
    }
    if (indent === 4 && roleIndex >= 0) {
      const { key, value } = splitKey(raw.slice(4), n);
      checkOrder(ROLE_KEYS, roleSeen, key, n);
      const fields = roles[roleIndex]!.fields;
      if (key === 'prompt' || key === 'brief') {
        if (value !== '|') throw new InvokeError(n, `${key}는 리터럴 블록 "|"로 쓴다`);
        // 리터럴 값: 공백이 아닌 글자가 있으면서 들여쓰기가 6칸보다 작은 첫 줄 직전까지
        const out: string[] = [];
        let j = i + 1;
        for (; j < lines.length; j++) {
          const l = lines[j]!;
          if (l.includes('\t')) throw new InvokeError(firstLine + j, '탭은 쓰지 않는다');
          if (l.trim() === '') {
            out.push(l.length > LITERAL_INDENT ? l.slice(LITERAL_INDENT) : '');
            continue;
          }
          const ind = l.length - l.trimStart().length;
          if (ind < LITERAL_INDENT) break;
          out.push(l.slice(LITERAL_INDENT));
        }
        while (out.length > 0 && out[out.length - 1] === '') out.pop();
        if (out.length === 0) throw new InvokeError(n, `${key} 값이 비어 있다`);
        fields[key] = { value: out.join('\n'), line: n, literal: true };
        i = j - 1;
        continue;
      }
      if (value === '') throw new InvokeError(n, `${key}의 값이 없다`);
      fields[key] = { value, line: n };
      continue;
    }
    throw new InvokeError(n, `들여쓰기가 틀렸다 (${indent}칸)`);
  }

  const need = (key: string) => {
    const v = top[key];
    if (!v && key !== 'roles') throw new InvokeError(firstLine, `필수 키가 없다: ${key}`);
    return v;
  };
  const group = parseScalar(need('group')!.value, need('group')!.line);
  const modeRaw = parseScalar(need('mode')!.value, need('mode')!.line);
  if (modeRaw !== 'parallel' && modeRaw !== 'sequential') {
    throw new InvokeError(top['mode']!.line, `mode는 parallel 또는 sequential이다: ${modeRaw}`);
  }
  if (!topSeen.includes('roles')) throw new InvokeError(firstLine, '필수 키가 없다: roles');
  if (roles.length === 0) throw new InvokeError(firstLine, 'roles에 항목이 없다');

  const block: InvokeBlock = { group, mode: modeRaw, roles: [] };
  if (top['needs']) block.needs = parseFlowList(top['needs'].value, top['needs'].line);
  for (const r of roles) {
    const f = r.fields;
    const role: InvokeRole = { role: parseScalar(f['role']!.value, f['role']!.line), outputs: [] };
    if (f['note']) role.note = parseScalar(f['note'].value, f['note'].line);
    if (f['reads']) role.reads = parseFlowList(f['reads'].value, f['reads'].line);
    if (!f['outputs']) throw new InvokeError(r.line, `${role.role}: 필수 키가 없다: outputs`);
    role.outputs = parseFlowList(f['outputs'].value, f['outputs'].line);
    if (f['prompt'] && f['brief']) throw new InvokeError(r.line, `${role.role}: prompt와 brief를 함께 쓸 수 없다`);
    if (!f['prompt'] && !f['brief']) throw new InvokeError(r.line, `${role.role}: prompt 또는 brief가 필요하다`);
    if (f['prompt']) role.prompt = f['prompt'].value;
    if (f['brief']) role.brief = f['brief'].value;
    block.roles.push(role);
  }
  if (top['done_when']) block.doneWhen = parseScalar(top['done_when'].value, top['done_when'].line);
  return block;
}

// --- 직렬화 ---

function quote(s: string): string {
  return `"${s.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

function flow(items: readonly string[], bareOk: boolean): string {
  return `[${items.map((x) => (bareOk && BARE_ITEM_RE.test(x) ? x : quote(x))).join(', ')}]`;
}

function plainOk(s: string): boolean {
  return s === s.trim() && s !== '' && !/^["'[|>&*!{#]/.test(s) && !s.includes('\n');
}

function literal(key: string, value: string): string[] {
  return [`    ${key}: |`, ...value.split('\n').map((l) => (l === '' ? '' : `${' '.repeat(LITERAL_INDENT)}${l}`))];
}

/** 블록 본문 (펜스 제외, 끝 줄바꿈 포함) */
export function serializeInvoke(b: InvokeBlock): string {
  const out: string[] = [];
  out.push(`group: ${plainOk(b.group) ? b.group : quote(b.group)}`);
  out.push(`mode: ${b.mode}`);
  if (b.needs) out.push(`needs: ${flow(b.needs, true)}`);
  out.push('roles:');
  for (const r of b.roles) {
    out.push(`  - role: ${r.role}`);
    if (r.note !== undefined) out.push(`    note: ${quote(r.note)}`);
    if (r.reads) out.push(`    reads: ${flow(r.reads, false)}`);
    out.push(`    outputs: ${flow(r.outputs, false)}`);
    if (r.prompt !== undefined) out.push(...literal('prompt', r.prompt));
    if (r.brief !== undefined) out.push(...literal('brief', r.brief));
  }
  if (b.doneWhen !== undefined) out.push(`done_when: ${b.doneWhen}`);
  return out.join('\n') + '\n';
}

/** 본문에 맞는 펜스 길이: 백틱 3개 펜스가 있으면 4. 4개 이상이 있으면 오류 */
export function fenceFor(b: InvokeBlock): string {
  const texts = b.roles.flatMap((r) => [r.prompt ?? '', r.brief ?? '']);
  if (texts.some((t) => /````/.test(t))) throw new Error(`${b.group}: 본문에 백틱 4개 이상의 펜스가 있다`);
  return texts.some((t) => /```/.test(t)) ? '````' : '```';
}

/** 펜스까지 포함한 블록 문자열 (끝 줄바꿈 포함) */
export function renderInvoke(b: InvokeBlock): string {
  const fence = fenceFor(b);
  return `${fence}ns-invoke\n${serializeInvoke(b)}${fence}\n`;
}

// --- 문서에서 블록 찾기 ---

export interface FoundBlock {
  /** 여는 펜스 줄 번호 (1부터) */
  line: number;
  fence: string;
  body: string;
  /** 여는 펜스 줄 시작 ~ 닫는 펜스 줄 끝(줄바꿈 포함) 오프셋 */
  start: number;
  end: number;
}

/** 펜스 상태를 따라가며 정보 문자열이 ns-invoke인 펜스를 찾는다. 닫히지 않은 블록은 오류 */
export function findInvokeBlocks(content: string): FoundBlock[] {
  const out: FoundBlock[] = [];
  const lines = content.split('\n');
  let offset = 0;
  let open: { marker: string; info: string; line: number; start: number; bodyStart: number } | null = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    const next = offset + l.length + 1;
    const m = /^[ \t]*(`{3,}|~{3,})(.*)$/.exec(l);
    if (open === null) {
      if (m) open = { marker: m[1]!, info: m[2]!.trim(), line: i + 1, start: offset, bodyStart: next };
    } else if (m && m[1]![0] === open.marker[0] && m[1]!.length >= open.marker.length && m[2]!.trim() === '') {
      if (open.info === 'ns-invoke') {
        out.push({
          line: open.line,
          fence: open.marker,
          body: content.slice(open.bodyStart, offset),
          start: open.start,
          end: Math.min(next, content.length),
        });
      }
      open = null;
    }
    offset = next;
  }
  if (open !== null && open.info === 'ns-invoke') throw new InvokeError(open.line, 'ns-invoke 블록이 닫히지 않았다');
  return out;
}

// --- 스키마 검사 ---

export interface SchemaContext {
  roleExists: (role: string) => boolean;
  capabilityIds: ReadonlySet<string>;
}

/** 파싱된 블록의 의미 검사 (D16-1). 오류 메시지 목록 */
export function validateInvoke(b: InvokeBlock, ctx: SchemaContext): string[] {
  const errors: string[] = [];
  const filled = b.group.replace(/\{[^{}]+\}/g, 'x');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(filled)) errors.push(`group은 소문자·숫자·하이픈과 실행 시점 변수만 쓴다: ${b.group}`);
  if (b.mode === 'parallel' && b.roles.length < 2) errors.push('parallel 그룹은 역할이 2개 이상이어야 한다');
  if (b.doneWhen !== undefined && b.doneWhen !== 'all_outputs_exist') errors.push(`모르는 done_when: ${b.doneWhen}`);
  for (const n of b.needs ?? []) if (!ctx.capabilityIds.has(n)) errors.push(`모르는 능력 ID: ${n}`);
  const seen = new Set<string>();
  for (const r of b.roles) {
    if (seen.has(r.role)) errors.push(`역할이 그룹에 두 번 나온다: ${r.role}`);
    seen.add(r.role);
    if (!ctx.roleExists(r.role)) errors.push(`역할 정의가 없다: agents/${r.role}.md`);
    if (r.outputs.length === 0) errors.push(`${r.role}: outputs가 비어 있다`);
    for (const o of r.outputs) {
      if (o.trim() === '') errors.push(`${r.role}: 빈 출력 경로`);
      // Claude Code 2.1.345는 서브에이전트가 이름이 report로 시작하는 파일을 쓰지 못하게 막는다 (S3-T02 실측)
      else if (/^report/i.test(o.slice(o.lastIndexOf('/') + 1))) errors.push(`${r.role}: 출력 파일 이름이 report로 시작한다: ${o}`);
    }
  }
  return errors;
}

/** protocol/capabilities.md 2장 표의 능력 ID */
export function parseCapabilityIds(capabilitiesMd: string): Set<string> {
  const ids = new Set<string>();
  const sec = capabilitiesMd.split(/^## /m).find((s) => s.startsWith('2. 능력 목록'));
  for (const m of (sec ?? '').matchAll(/^\| `([a-z.]+)` \|/gm)) ids.add(m[1]!);
  return ids;
}
