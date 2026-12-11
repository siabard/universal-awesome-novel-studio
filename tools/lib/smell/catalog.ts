// AI 냄새 카탈로그 파서, 패턴 문법 검사, 줄 셈 (S2-T01, ADR-0019, ADR-0021, tech_stack 6장)
//
// 카탈로그(extensions/skills/smell/references/smell-catalog.md)는 사람이 읽는 문서이면서 이 모듈이 파싱하는 입력이다.
// ns check R11, 명세 비교 테스트, 교정 예시 테스트, 패턴 픽스처 테스트가 이 모듈을 함께 쓴다(S2 Q1).

export const CATALOG_PATH = 'extensions/skills/smell/references/smell-catalog.md';

export const CATEGORIES: Readonly<Record<string, string>> = {
  A: 'A 어휘·상투구',
  B: 'B 문장·구조',
  C: 'C 톤·목소리',
  D: 'D 구두점·타이포',
};
export const GRADES = ['CRITICAL', 'MAJOR', 'MINOR'] as const;
export const METHODS = ['count', 'screen', 'judge'] as const;
export type Method = (typeof METHODS)[number];

export interface CatalogPattern {
  /** 정규식 원문 (grep -E와 JavaScript RegExp 공통 부분집합) */
  source: string;
  /** 패턴이 둘 이상일 때 붙이는 이름표 (예: 곧은, 곡선) */
  label?: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  /** `### SM-…` 제목 줄 번호 (1부터) */
  line: number;
  /** 필드 이름 -> 값. 패턴·대사 패턴은 patterns·dialoguePatterns에 따로 */
  fields: Map<string, { value: string; line: number }>;
  patterns: CatalogPattern[];
  dialoguePatterns: CatalogPattern[];
}

const ITEM_RE = /^### (SM-[A-Z0-9]+) (.+)$/;
const FIELD_RE = /^- ([^:]+): (.*)$/;
/** `` `패턴` `` 뒤에 선택적으로 ` (이름표)` */
const PATTERN_VALUE_RE = /^`(.+)`(?: \(([^)]+)\))?$/;

/** 카탈로그 문서를 항목 목록으로 */
export function parseCatalog(text: string): CatalogItem[] {
  const items: CatalogItem[] = [];
  let current: CatalogItem | undefined;
  let inFence = false;
  text.split('\n').forEach((raw, i) => {
    const line = i + 1;
    if (raw.startsWith('```')) inFence = !inFence;
    if (inFence) return;
    const head = ITEM_RE.exec(raw);
    if (head) {
      current = { id: head[1]!, name: head[2]!.trim(), line, fields: new Map(), patterns: [], dialoguePatterns: [] };
      items.push(current);
      return;
    }
    if (/^#{1,3} /.test(raw)) {
      current = undefined;
      return;
    }
    if (!current) return;
    const f = FIELD_RE.exec(raw);
    if (!f) return;
    const key = f[1]!.trim();
    const value = f[2]!.trim();
    if (key === '패턴' || key === '대사 패턴') {
      const m = PATTERN_VALUE_RE.exec(value);
      const p: CatalogPattern = m ? { source: m[1]!, ...(m[2] ? { label: m[2] } : {}) } : { source: value };
      (key === '패턴' ? current.patterns : current.dialoguePatterns).push(p);
      return;
    }
    current.fields.set(key, { value, line });
  });
  return items;
}

/** 서술 줄 셈에 쓰는 대사 패턴 (ADR-0021) */
export function dialoguePattern(source: string): string {
  return `^(["']|“|‘).*(${source})`;
}

/** 대사 줄: 곧은·곡선 따옴표로 시작하는 줄 (tech_stack 6.2) */
export function isDialogueLine(line: string): boolean {
  return /^(["']|“|‘)/.test(line);
}

/**
 * 패턴 문법 위반 목록 (tech_stack 6.2, ADR-0021). 빈 배열이면 통과.
 * BSD·GNU `grep -E`와 JavaScript `RegExp(p, 'u')`가 같은 줄을 고르는 부분집합만 허용한다.
 */
export function patternIssues(source: string): string[] {
  const issues: string[] = [];
  const chars = [...source];
  let inClass = false;
  /** 직전 원자의 종류 (수량자 대상 판정용) */
  let prev: 'ascii' | 'nonascii' | 'dot' | 'group' | 'class' | 'none' = 'none';
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]!;
    const ascii = c.charCodeAt(0) < 0x80;
    if (inClass) {
      if (c === '[' && chars[i + 1] === ':') issues.push('POSIX 문자 클래스(`[[:…:]]`)는 쓸 수 없다');
      if (!ascii) issues.push(`대괄호 안에 비ASCII 문자 '${c}'를 쓸 수 없다 (ADR-0021)`);
      if (c === '\\') {
        const n = chars[i + 1];
        if (n !== undefined && /[A-Za-z0-9]/.test(n)) issues.push(`문자 클래스 이스케이프 \\${n}는 쓸 수 없다`);
        i++;
        continue;
      }
      if (c === ']' && !(chars[i - 1] === '[' || (chars[i - 1] === '^' && chars[i - 2] === '['))) {
        inClass = false;
        prev = 'class';
      }
      continue;
    }
    switch (c) {
      case '\\': {
        const n = chars[i + 1];
        if (n === undefined) issues.push('패턴이 역슬래시로 끝난다');
        else if (/[A-Za-z]/.test(n)) issues.push(`이스케이프 \\${n}(\\b, \\d, \\s, \\w 등)는 쓸 수 없다`);
        else if (/[0-9]/.test(n)) issues.push(`역참조 \\${n}는 쓸 수 없다`);
        i++;
        prev = 'ascii';
        break;
      }
      case '[':
        inClass = true;
        break;
      case '(':
        if (chars[i + 1] === '?') issues.push('`(?`로 시작하는 그룹(탐색, 비캡처, 플래그)은 쓸 수 없다');
        prev = 'none';
        break;
      case ')':
        prev = 'group';
        break;
      case '*':
      case '+':
      case '?':
        if (chars[i + 1] === '?') issues.push(`비탐욕 수량자 ${c}?는 쓸 수 없다`);
        prev = 'none';
        break;
      case '{': {
        const m = /^\{[0-9]+(,[0-9]*)?\}/.exec(chars.slice(i).join(''));
        if (!m) {
          issues.push('`{`는 `{m,n}` 수량자로만 쓴다 (리터럴은 `\\{`)');
          break;
        }
        if (prev === 'dot') issues.push('`.`에 `{m,n}`을 붙일 수 없다 (ADR-0021)');
        else if (prev === 'nonascii') issues.push('비ASCII 문자에 `{m,n}`을 붙일 수 없다 (ADR-0021)');
        else if (prev === 'none') issues.push('`{m,n}` 앞에 대상이 없다');
        if (chars[i + m[0].length] === '?') issues.push('비탐욕 수량자는 쓸 수 없다');
        i += m[0].length - 1;
        prev = 'none';
        break;
      }
      case '.':
        prev = 'dot';
        break;
      case '|':
      case '^':
      case '$':
        prev = 'none';
        break;
      default:
        prev = ascii ? 'ascii' : 'nonascii';
    }
  }
  if (inClass) issues.push('닫히지 않은 `[`');
  try {
    new RegExp(source, 'u');
  } catch (e) {
    issues.push(`JavaScript RegExp(u)로 컴파일되지 않는다: ${(e as Error).message}`);
  }
  return issues;
}

/** 줄 목록 (grep처럼 마지막 개행 뒤의 빈 줄은 줄로 세지 않는다) */
export function linesOf(text: string): string[] {
  const lines = text.split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

/** 패턴이 일치하는 줄 번호(1부터). `grep -nE`와 같은 의미 */
export function matchingLines(text: string, source: string): number[] {
  const re = new RegExp(source, 'u');
  const out: number[] = [];
  linesOf(text).forEach((l, i) => {
    if (re.test(l)) out.push(i + 1);
  });
  return out;
}

/** 일치 줄 수. `grep -cE`와 같은 의미 */
export function countLines(text: string, source: string): number {
  return matchingLines(text, source).length;
}

/** 서술 일치 줄 수 = 전체 − 대사 (ADR-0021) */
export function narrativeCount(text: string, source: string): number {
  return countLines(text, source) - countLines(text, dialoguePattern(source));
}

/** 항목이 서술 줄만 다루는가 (대사 패턴이 있으면 서술 전용) */
export function isNarrativeOnly(item: CatalogItem): boolean {
  return item.dialoguePatterns.length > 0;
}

/** 출처 필드의 주 원천 ID (괄호 안 통합 행은 빼고) */
export function primarySourceIds(source: string): string[] {
  const outside = source.replace(/\([^)]*\)/g, ' ');
  return [...outside.matchAll(/\b(S-[A-G][0-9]{1,2}|D-[0-9]+(?:\.[0-9]+)?-[0-9]+|N[0-9]{2})\b/g)].map((m) => m[1]!);
}

/** `PROVENANCE.md`의 역참조 표 (원천 ID -> 항목 ID). 항목이 없는(제외) 행은 넣지 않는다 */
export function parseProvenanceMap(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of text.matchAll(/^\| `?([A-Z][A-Z0-9.-]*)`? \| [^|]+ \| `?(SM-[A-Z][0-9]{2})`? \|/gm)) out.set(m[1]!, m[2]!);
  return out;
}

/** 카탈로그 형식 위반 목록 (R11). provenance는 PROVENANCE.md 역참조 표 */
export function catalogIssues(text: string, provenance: ReadonlyMap<string, string>, file = CATALOG_PATH): string[] {
  const issues: string[] = [];
  const items = parseCatalog(text);
  if (items.length === 0) return [`${file}: 항목(\`### SM-…\`)이 없다`];
  const seen = new Map<string, number>();
  for (const it of items) {
    const at = (line: number) => `${file}:${line}: ${it.id}`;
    if (!/^SM-[A-D][0-9]{2}$/.test(it.id)) issues.push(`${at(it.line)}: ID 형식이 SM-{A~D}{두 자리}가 아니다`);
    const dup = seen.get(it.id);
    if (dup !== undefined) issues.push(`${at(it.line)}: ID가 중복되었다 (줄 ${dup})`);
    else seen.set(it.id, it.line);
    for (const k of ['범주', '등급', '방식', '판정 기준', '교정 방향', '출처']) {
      if (!it.fields.get(k)?.value) issues.push(`${at(it.line)}: 필수 필드 "${k}"가 없다`);
    }
    const cat = it.fields.get('범주');
    if (cat && cat.value !== CATEGORIES[it.id.charAt(3)]) issues.push(`${at(cat.line)}: 범주 "${cat.value}"가 ID와 맞지 않는다 (기대 "${CATEGORIES[it.id.charAt(3)] ?? '?'}")`);
    const grade = it.fields.get('등급');
    if (grade && !(GRADES as readonly string[]).includes(grade.value)) issues.push(`${at(grade.line)}: 등급은 ${GRADES.join(' | ')} 중 하나다`);
    const method = it.fields.get('방식');
    if (method && !(METHODS as readonly string[]).includes(method.value)) issues.push(`${at(method.line)}: 방식은 ${METHODS.join(' | ')} 중 하나다`);
    if (method?.value === 'count' || method?.value === 'screen') {
      if (it.patterns.length === 0) issues.push(`${at(it.line)}: ${method.value} 항목은 패턴이 필요하다`);
      if (!it.fields.get('기준')?.value) issues.push(`${at(it.line)}: ${method.value} 항목은 기준이 필요하다`);
    }
    if (method?.value === 'judge' && it.patterns.length > 0) issues.push(`${at(it.line)}: judge 항목은 패턴을 두지 않는다`);
    if (it.patterns.length > 1 && it.patterns.some((p) => !p.label)) issues.push(`${at(it.line)}: 패턴이 둘 이상이면 각 패턴에 이름표 (…)를 단다`);
    for (const p of it.patterns) for (const e of patternIssues(p.source)) issues.push(`${at(it.line)}: 패턴 \`${p.source}\`: ${e}`);
    if (it.dialoguePatterns.length > 0) {
      const expected = it.patterns.map((p) => dialoguePattern(p.source));
      const actual = it.dialoguePatterns.map((p) => p.source);
      if (expected.join('\n') !== actual.join('\n')) {
        issues.push(`${at(it.line)}: 대사 패턴이 패턴에서 만든 값과 다르다. 기대 ${expected.map((s) => `\`${s}\``).join(', ')}`);
      }
    }
    const src = it.fields.get('출처');
    if (src) {
      const ids = primarySourceIds(src.value);
      if (ids.length === 0) issues.push(`${at(src.line)}: 출처에 원천 ID(S-…, D-…, N..)가 없다`);
      for (const id of ids) {
        const mapped = provenance.get(id);
        if (mapped === undefined) issues.push(`${at(src.line)}: 출처 ${id}가 extensions/PROVENANCE.md 역참조 표에 없다`);
        else if (mapped !== it.id) issues.push(`${at(src.line)}: 출처 ${id}는 역참조 표에서 ${mapped}에 대응한다`);
      }
    }
  }
  for (const [src, id] of provenance) {
    if (!seen.has(id)) issues.push(`extensions/PROVENANCE.md: 역참조 표의 ${src} -> ${id}가 카탈로그에 없다`);
  }
  return issues;
}
