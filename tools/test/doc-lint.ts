// 문서 검사 도우미 (Phase 5 D3, D4, D6). 테스트 전용이다. 런타임 코드(tools/lib/)에서 쓰지 않는다.
//
// - 상대 링크와 제목 앵커 (D3)
// - 문서 속 `node tools/ns.ts <명령>`의 명령·옵션과 `/ns-*` 이름 (D4)
// - 마크다운 표 읽기 (D6 대조용)

import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------- 공통

/** 코드 펜스 안 줄을 빈 줄로 바꾼다 (줄 번호 유지). 바깥 펜스는 백틱·물결 3개 이상, 같은 문자·같거나 긴 길이로 닫는다 */
export function blankFences(text: string): string {
  const lines = text.split('\n');
  let fence: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i]!);
    if (fence === undefined) {
      if (m) {
        fence = m[1]!;
        lines[i] = '';
      }
    } else {
      if (m && m[1]![0] === fence[0] && m[1]!.length >= fence.length && lines[i]!.trim() === m[1]) fence = undefined;
      lines[i] = '';
    }
  }
  return lines.join('\n');
}

/** 코드 펜스 안의 줄만 (줄 번호와 함께) */
export function fencedLines(text: string): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  const lines = text.split('\n');
  let fence: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i]!);
    if (fence === undefined) {
      if (m) fence = m[1]!;
    } else if (m && m[1]![0] === fence[0] && m[1]!.length >= fence.length && lines[i]!.trim() === m[1]) {
      fence = undefined;
    } else {
      out.push({ line: i + 1, text: lines[i]! });
    }
  }
  return out;
}

/** 인라인 코드(`...`)를 같은 길이의 공백으로 바꾼다 */
export function blankInlineCode(line: string): string {
  return line.replace(/(`+)([\s\S]*?)\1/g, (m) => ' '.repeat(m.length));
}

// ---------------------------------------------------------------- 링크 (D3)

/** GitHub 방식 제목 슬러그: 소문자, 문자·숫자·공백·하이픈·밑줄 외 제거, 공백 -> `-` */
export function slugify(heading: string): string {
  const plain = heading
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLowerCase();
  return plain.replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
}

/** 마크다운 파일의 앵커 집합 (같은 제목은 -1, -2 접미). 명시적 `<a id="...">`/`<a name="...">`도 포함 */
export function anchorsOf(text: string): Set<string> {
  const out = new Set<string>();
  const seen = new Map<string, number>();
  for (const l of blankFences(text).split('\n')) {
    const m = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(l);
    if (m) {
      const base = slugify(m[1]!);
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      out.add(n === 0 ? base : `${base}-${n}`);
    }
    for (const a of l.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) out.add(a[1]!);
  }
  return out;
}

export interface Link {
  line: number;
  target: string;
}

/** 마크다운 링크·이미지·참조 정의의 대상 (코드 펜스·인라인 코드 제외) */
export function markdownLinks(text: string): Link[] {
  const out: Link[] = [];
  blankFences(text)
    .split('\n')
    .forEach((raw, i) => {
      const l = blankInlineCode(raw);
      for (const m of l.matchAll(/\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) {
        out.push({ line: i + 1, target: m[1]!.replace(/^<|>$/g, '') });
      }
      const ref = /^\s{0,3}\[[^\]]+\]:\s*(\S+)/.exec(l);
      if (ref) out.push({ line: i + 1, target: ref[1]! });
    });
  return out;
}

/** HTML의 href·src 대상 */
export function htmlLinks(text: string): Link[] {
  const out: Link[] = [];
  text.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/\b(?:href|src)\s*=\s*"([^"]*)"/g)) out.push({ line: i + 1, target: m[1]! });
  });
  return out;
}

export function isExternal(target: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//');
}

/** 상대 링크 하나를 검사한다. 문제가 없으면 undefined */
export function checkLink(fromFile: string, target: string, anchorCache = new Map<string, Set<string>>()): string | undefined {
  if (isExternal(target) || target.includes('{{')) return undefined;
  const [rawPath, rawAnchor] = splitAnchor(target);
  let file = fromFile;
  if (rawPath !== '') {
    let p: string;
    try {
      p = decodeURIComponent(rawPath);
    } catch {
      return `경로를 해석할 수 없다`;
    }
    file = path.resolve(path.dirname(fromFile), p);
    if (!fs.existsSync(file)) return '파일이 없다';
  }
  if (rawAnchor === undefined || rawAnchor === '') return undefined;
  if (fs.statSync(file).isDirectory()) return '디렉토리에는 앵커를 쓸 수 없다';
  const isMd = file.endsWith('.md');
  const isHtml = file.endsWith('.html');
  if (!isMd && !isHtml) return undefined;
  let anchors = anchorCache.get(file);
  if (!anchors) {
    const text = fs.readFileSync(file, 'utf8');
    anchors = isMd ? anchorsOf(text) : new Set([...text.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!));
    anchorCache.set(file, anchors);
  }
  let anchor: string;
  try {
    anchor = decodeURIComponent(rawAnchor);
  } catch {
    return '앵커를 해석할 수 없다';
  }
  return anchors.has(anchor) ? undefined : `앵커가 없다: #${anchor}`;
}

function splitAnchor(target: string): [string, string | undefined] {
  const i = target.indexOf('#');
  return i < 0 ? [target, undefined] : [target.slice(0, i), target.slice(i + 1)];
}

/** 파일 목록의 상대 링크를 모두 검사한다. 결과는 `파일:줄 링크 -> 이유` */
export function checkLinks(root: string, files: string[]): string[] {
  const cache = new Map<string, Set<string>>();
  const bad: string[] = [];
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    const links = f.endsWith('.html') ? htmlLinks(text) : markdownLinks(text);
    for (const l of links) {
      const why = checkLink(f, l.target, cache);
      if (why) bad.push(`${path.relative(root, f)}:${l.line} ${l.target} -> ${why}`);
    }
  }
  return bad;
}

export function walk(dir: string, filter: (rel: string) => boolean, base = dir): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(base, p);
    if (e.isDirectory()) out.push(...walk(p, filter, base));
    else if (filter(rel)) out.push(p);
  }
  return out.sort();
}

// ---------------------------------------------------------------- ns 명령 (D4)

export interface CliSpec {
  /** 명령 이름 -> 받는 옵션 이름 집합 */
  commands: Map<string, Set<string>>;
}

/** `node tools/ns.ts --help`의 사용법 줄로 명령과 옵션을 읽는다 */
export function parseHelp(help: string): CliSpec {
  const commands = new Map<string, Set<string>>();
  for (const l of help.split('\n')) {
    const m = /^ {2}([a-z][a-z-]*(?: [a-z][a-z-]*)?)(?=\s|$)(.*)$/.exec(l);
    if (!m || l.startsWith('      ')) continue;
    const name = m[1]!.split(' ').filter((w, i) => i === 0 || /^[a-z]+$/.test(w)).join(' ');
    const opts = new Set([...m[2]!.matchAll(/--([a-z][a-z-]*)/g)].map((x) => x[1]!));
    opts.add('help');
    commands.set(name.trim(), opts);
  }
  return { commands };
}

const NS_CALL = /\bnode\s+(?:"[^"]*tools\/ns\.ts"|'[^']*tools\/ns\.ts'|\S*tools\/ns\.ts)(?=\s|$)(.*)$/;

/** 코드 펜스 안의 ns 호출을 검사한다. 결과는 `줄: 내용 -> 이유` */
export function checkNsCalls(text: string, spec: CliSpec): string[] {
  const bad: string[] = [];
  for (const { line, text: l } of fencedLines(text)) {
    const m = NS_CALL.exec(l);
    if (!m) continue;
    const rest = m[1]!.replace(/\s[#|>].*$/, '').replace(/[;&].*$/, '').trim();
    if (rest === '' || rest === '--help' || rest === '-h') continue;
    const words = rest.split(/\s+/);
    const two = `${words[0]} ${words[1] ?? ''}`.trim();
    const name = spec.commands.has(two) ? two : words[0]!;
    const opts = spec.commands.get(name);
    if (!opts) {
      bad.push(`${line}: ${l.trim()} -> 모르는 명령 ${name}`);
      continue;
    }
    for (const o of rest.matchAll(/(?:^|\s)--([a-z][a-z-]*)/g)) {
      if (!opts.has(o[1]!)) bad.push(`${line}: ${l.trim()} -> ${name}에 없는 옵션 --${o[1]}`);
    }
  }
  return bad;
}

/** 문서에 나오는 `/ns-<이름>` (경로 안의 `prompts/ns-x.md` 같은 표기 제외, 자리표시자 `/ns-<이름>` 제외) */
export function nsCommandNames(text: string): { line: number; name: string }[] {
  const out: { line: number; name: string }[] = [];
  text.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/(?<![\p{L}\p{N}_./-])\/ns-([a-z][a-z0-9-]*)(?![\p{L}\p{N}_-])/gu)) out.push({ line: i + 1, name: m[1]! });
  });
  return out;
}

// ---------------------------------------------------------------- 표 (D6)

/** 제목 아래 첫 마크다운 표를 행 배열로 읽는다. 제목은 정규식으로 찾는다. 셀의 백틱은 지운다 */
export function tableAfter(text: string, heading: RegExp): string[][] | undefined {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && heading.test(l));
  if (start < 0) return undefined;
  const rows: string[][] = [];
  for (let i = start + 1; i < lines.length; i++) {
    const l = lines[i]!;
    if (/^#{1,6}\s/.test(l)) break;
    if (!l.startsWith('|')) {
      if (rows.length > 0) break;
      continue;
    }
    const cells = l
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    rows.push(cells);
  }
  return rows.length > 0 ? rows : undefined;
}

export function stripCode(cell: string): string {
  return cell.replace(/`/g, '').trim();
}
