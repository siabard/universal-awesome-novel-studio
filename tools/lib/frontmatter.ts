// 최소 frontmatter 파서 (tech_stack 2장). YAML 라이브러리를 쓰지 않는다.
//
// 지원 범위:
//   key: value              (따옴표 없는 한 줄 스칼라, 끝의 ` # 주석` 제외)
//   key: "..."              (큰따옴표 문자열, 이스케이프 \" \\)
//   key: '...'              (작은따옴표 문자열, '' 은 작은따옴표 하나)
//   key: [a, "b", 'c']      (한 줄 리스트)
//   key:                    (다음 줄부터 `  - item` 리스트. 항목이 없으면 빈 문자열)
//     - item
// 빈 줄과 `#` 주석 줄은 건너뛴다. 그 밖의 문법(중첩 맵, 여러 줄 스칼라 | >, 흐름 맵 {}, 앵커 & *)은
// 파일:줄과 함께 오류를 낸다.
//
// 직렬화는 하지 않는다. 규칙은 원문 문자열을 다루고 이 파서는 검사용으로만 쓴다 (D3).

export type FrontmatterValue = string | string[];

export interface Frontmatter {
  data: Record<string, FrontmatterValue>;
  /** 여는 `---`와 닫는 `---` 사이의 원문 */
  raw: string;
  /** 닫는 `---` 줄 다음 바이트의 문자열 오프셋 (본문 시작) */
  bodyOffset: number;
  /** 닫는 `---`의 줄 번호 (1부터) */
  endLine: number;
  /** 키별 줄 번호 (1부터) */
  lines: Record<string, number>;
}

export class FrontmatterError extends Error {
  readonly file: string;
  readonly line: number;
  constructor(file: string, line: number, message: string) {
    super(`${file}:${line}: ${message}`);
    this.name = 'FrontmatterError';
    this.file = file;
    this.line = line;
  }
}

const KEY_RE = /^([A-Za-z_][A-Za-z0-9_-]*):(?:[ \t]+(.*))?$/;
const LIST_ITEM_RE = /^[ \t]+-(?:[ \t]+(.*))?$/;

/**
 * 파일 첫 줄이 `---`이면 frontmatter를 파싱한다. 첫 줄이 `---`가 아니면 undefined.
 * 닫는 `---`가 없거나 지원하지 않는 문법이면 FrontmatterError.
 */
export function parseFrontmatter(content: string, file = '<input>'): Frontmatter | undefined {
  const firstNl = content.indexOf('\n');
  const firstLine = firstNl === -1 ? content : content.slice(0, firstNl);
  if (firstLine !== '---') return undefined;

  // 줄 단위로 닫는 구분자를 찾는다
  const lines: string[] = [];
  let pos = firstNl + 1;
  let endLine = -1;
  let bodyOffset = -1;
  let lineNo = 1;
  while (firstNl !== -1 && pos <= content.length) {
    lineNo++;
    const nl = content.indexOf('\n', pos);
    const line = nl === -1 ? content.slice(pos) : content.slice(pos, nl);
    if (line === '---') {
      endLine = lineNo;
      bodyOffset = nl === -1 ? content.length : nl + 1;
      break;
    }
    lines.push(line);
    if (nl === -1) break;
    pos = nl + 1;
  }
  if (endLine === -1) {
    throw new FrontmatterError(file, 1, 'frontmatter를 닫는 `---`가 없다');
  }

  const data: Record<string, FrontmatterValue> = {};
  const keyLines: Record<string, number> = {};
  let listKey: string | undefined;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const n = i + 2; // 파일 기준 줄 번호
    if (line.trim() === '' || /^[ \t]*#/.test(line)) continue;

    const item = LIST_ITEM_RE.exec(line);
    if (item) {
      if (listKey === undefined) {
        throw new FrontmatterError(file, n, '리스트 항목 앞에 빈 값의 키가 없다');
      }
      const current = data[listKey];
      const list = Array.isArray(current) ? current : [];
      list.push(parseScalar(item[1] ?? '', file, n));
      data[listKey] = list;
      continue;
    }

    if (/^[ \t]/.test(line)) {
      throw new FrontmatterError(file, n, '지원하지 않는 문법: 들여쓴 줄(중첩 맵 또는 여러 줄 값)');
    }

    const kv = KEY_RE.exec(line);
    if (!kv) {
      throw new FrontmatterError(file, n, `지원하지 않는 문법: ${JSON.stringify(line)}`);
    }
    const key = kv[1] ?? '';
    if (Object.hasOwn(data, key)) {
      throw new FrontmatterError(file, n, `중복된 키: ${key}`);
    }
    keyLines[key] = n;
    const rawValue = stripComment(kv[2] ?? '').trim();
    if (rawValue === '') {
      data[key] = '';
      listKey = key;
      continue;
    }
    listKey = undefined;
    if (rawValue.startsWith('[')) {
      data[key] = parseFlowList(rawValue, file, n);
    } else {
      data[key] = parseScalar(rawValue, file, n);
    }
  }

  return {
    data,
    raw: lines.join('\n'),
    bodyOffset,
    endLine,
    lines: keyLines,
  };
}

/** 따옴표 밖의 ` #` 주석을 떼어 낸다. 따옴표 문자열 안의 `#`은 보존한다. */
function stripComment(value: string): string {
  let quote: '"' | "'" | undefined;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (quote === '"') {
      if (ch === '\\') i++;
      else if (ch === '"') quote = undefined;
    } else if (quote === "'") {
      if (ch === "'") {
        if (value[i + 1] === "'") i++;
        else quote = undefined;
      }
    } else if (ch === '"' || ch === "'") {
      // 값이나 리스트 항목의 시작 위치에서만 따옴표로 본다
      const prev = value.slice(0, i).trimEnd();
      if (prev === '' || prev.endsWith('[') || prev.endsWith(',')) quote = ch;
    } else if (ch === '#' && (i === 0 || value[i - 1] === ' ' || value[i - 1] === '\t')) {
      return value.slice(0, i);
    }
  }
  return value;
}

/** 한 줄 스칼라(따옴표 문자열 또는 일반 문자열)를 읽는다. */
function parseScalar(raw: string, file: string, line: number): string {
  const value = stripComment(raw).trim();
  if (value.startsWith('"')) {
    const { text, end } = readDoubleQuoted(value, 0, file, line);
    if (value.slice(end).trim() !== '') {
      throw new FrontmatterError(file, line, '닫는 큰따옴표 뒤에 다른 문자가 있다');
    }
    return text;
  }
  if (value.startsWith("'")) {
    const { text, end } = readSingleQuoted(value, 0, file, line);
    if (value.slice(end).trim() !== '') {
      throw new FrontmatterError(file, line, '닫는 작은따옴표 뒤에 다른 문자가 있다');
    }
    return text;
  }
  const first = value[0];
  if (first === '|' || first === '>') {
    throw new FrontmatterError(file, line, `지원하지 않는 문법: 여러 줄 스칼라(${first})`);
  }
  if (first === '{') {
    throw new FrontmatterError(file, line, '지원하지 않는 문법: 흐름 맵({})');
  }
  if (first === '&' || first === '*' || first === '!') {
    throw new FrontmatterError(file, line, `지원하지 않는 문법: 앵커·별칭·태그(${first})`);
  }
  return value;
}

function readDoubleQuoted(s: string, start: number, file: string, line: number): { text: string; end: number } {
  let text = '';
  for (let i = start + 1; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\') {
      const next = s[i + 1];
      if (next === '"' || next === '\\') {
        text += next;
        i++;
        continue;
      }
      throw new FrontmatterError(file, line, `지원하지 않는 이스케이프: \\${next ?? ''}`);
    }
    if (ch === '"') return { text, end: i + 1 };
    text += ch;
  }
  throw new FrontmatterError(file, line, '닫는 큰따옴표가 없다');
}

function readSingleQuoted(s: string, start: number, file: string, line: number): { text: string; end: number } {
  let text = '';
  for (let i = start + 1; i < s.length; i++) {
    const ch = s[i];
    if (ch === "'") {
      if (s[i + 1] === "'") {
        text += "'";
        i++;
        continue;
      }
      return { text, end: i + 1 };
    }
    text += ch;
  }
  throw new FrontmatterError(file, line, '닫는 작은따옴표가 없다');
}

function parseFlowList(value: string, file: string, line: number): string[] {
  if (!value.endsWith(']')) {
    throw new FrontmatterError(file, line, '한 줄 리스트를 닫는 `]`가 없다');
  }
  const items: string[] = [];
  let i = 1;
  const end = value.length - 1;
  const skipWs = () => {
    while (i < end && (value[i] === ' ' || value[i] === '\t')) i++;
  };
  skipWs();
  if (i === end) return items;
  while (i <= end) {
    skipWs();
    let item: string;
    const ch = value[i];
    if (ch === '"' || ch === "'") {
      const r = ch === '"' ? readDoubleQuoted(value, i, file, line) : readSingleQuoted(value, i, file, line);
      item = r.text;
      i = r.end;
      skipWs();
    } else {
      let j = i;
      while (j < end && value[j] !== ',') j++;
      item = value.slice(i, j).trim();
      if (item === '' || /^[[\]{}]/.test(item)) {
        throw new FrontmatterError(file, line, '지원하지 않는 리스트 항목');
      }
      i = j;
    }
    items.push(item);
    if (i === end) break;
    if (value[i] !== ',') {
      throw new FrontmatterError(file, line, '리스트 항목 사이에 `,`가 없다');
    }
    i++;
  }
  return items;
}
