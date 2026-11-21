// 마크다운 구간 추출 (Phase 2 D9, D12). 오버레이 엔진이 쓴다.
//
// 제목: 코드 펜스 밖의 ATX 제목(`#` ~ `######` + 공백)만 인정한다.
// 펜스: 줄의 앞 공백을 뺀 시작이 백틱 3개 이상 또는 물결표 3개 이상이면 펜스 표시 줄이다(들여쓴 목록 안 펜스 포함).
//       닫는 줄은 같은 문자, 여는 길이 이상이고 그 뒤에 공백만 있어야 한다.
// 구간: 앵커 제목 줄부터 같은 수준 이하(#의 개수가 같거나 적은)의 다음 제목 직전까지.
//       교체·해시에 쓰는 "본 구간"은 끝의 빈 줄을 뺀 범위다.

export interface Heading {
  /** 0부터 시작하는 줄 번호 */
  index: number;
  level: number;
  /** 줄 원문 (끝 공백 제거) */
  line: string;
  /** 줄 시작 오프셋 */
  offset: number;
}

export interface Region {
  /** 시작 오프셋 (포함) */
  start: number;
  /** 끝 오프셋 (제외). 끝의 빈 줄은 들어 있지 않다. 마지막 줄의 줄바꿈은 들어 있다(파일 끝에 줄바꿈이 없으면 없음) */
  end: number;
  /** 1부터 시작하는 시작 줄 번호 */
  line: number;
}

export class SectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SectionError';
  }
}

interface Line {
  text: string;
  offset: number;
  /** 줄바꿈 포함 끝 오프셋 */
  next: number;
}

function splitLines(content: string): Line[] {
  const out: Line[] = [];
  let pos = 0;
  while (pos < content.length) {
    const nl = content.indexOf('\n', pos);
    const end = nl === -1 ? content.length : nl;
    out.push({ text: content.slice(pos, end), offset: pos, next: nl === -1 ? end : nl + 1 });
    pos = nl === -1 ? content.length : nl + 1;
  }
  return out;
}

const HEADING_RE = /^(#{1,6})[ \t]+\S/;
const FENCE_RE = /^[ \t]*(`{3,}|~{3,})/;

/** 펜스 밖 줄인지 표시한 배열 (true = 펜스 표시 줄이거나 펜스 안) */
function fenceMask(lines: readonly Line[]): boolean[] {
  const mask: boolean[] = [];
  let open: string | null = null;
  for (const l of lines) {
    const m = FENCE_RE.exec(l.text);
    if (open === null) {
      if (m) {
        open = m[1]!;
        mask.push(true);
      } else mask.push(false);
      continue;
    }
    mask.push(true);
    if (m) {
      const marker = m[1]!;
      const rest = l.text.trimStart().slice(marker.length);
      if (marker[0] === open[0] && marker.length >= open.length && rest.trim() === '') open = null;
    }
  }
  return mask;
}

export function scanHeadings(content: string): Heading[] {
  const lines = splitLines(content);
  const mask = fenceMask(lines);
  const out: Heading[] = [];
  lines.forEach((l, i) => {
    if (mask[i]) return;
    const m = HEADING_RE.exec(l.text);
    if (m) out.push({ index: i, level: m[1]!.length, line: l.text.trimEnd(), offset: l.offset });
  });
  return out;
}

/** 범위 끝의 빈 줄(공백만 있는 줄 포함)을 뺀다 */
function trimTrailingBlank(lines: readonly Line[], from: number, to: number): number {
  let last = to - 1;
  while (last > from && lines[last]!.text.trim() === '') last--;
  return last;
}

/** 앵커 제목 구간. 앵커는 펜스 밖 제목 줄로 정확히 한 번 나와야 한다 */
export function findSection(content: string, anchor: string): Region & { level: number } {
  const want = anchor.trimEnd();
  const headings = scanHeadings(content);
  const hits = headings.filter((h) => h.line === want);
  if (hits.length === 0) throw new SectionError(`앵커 제목이 없다: ${JSON.stringify(anchor)}`);
  if (hits.length > 1) {
    throw new SectionError(
      `앵커 제목이 ${hits.length}번 나온다: ${JSON.stringify(anchor)} (줄 ${hits.map((h) => h.index + 1).join(', ')})`,
    );
  }
  const h = hits[0]!;
  const lines = splitLines(content);
  const after = headings.find((x) => x.index > h.index && x.level <= h.level);
  const stop = after ? after.index : lines.length;
  const last = trimTrailingBlank(lines, h.index, stop);
  return { start: h.offset, end: lines[last]!.next, line: h.index + 1, level: h.level };
}

/**
 * 구간 안의 블록: `start` 줄부터 `end` 줄까지(양끝 포함). 두 줄은 줄 전체 문자열(끝 공백 제외)로 비교하며
 * 구간 안에서 각각 정확히 한 번 나와야 하고 `end`가 `start`보다 뒤에 있어야 한다.
 */
export function findBlock(content: string, section: Region, start: string, end: string): Region {
  const lines = splitLines(content).filter((l) => l.offset >= section.start && l.offset < section.end);
  const find = (want: string, label: string) => {
    const idx = lines.flatMap((l, i) => (l.text.trimEnd() === want.trimEnd() ? [i] : []));
    if (idx.length === 0) throw new SectionError(`${label} 줄이 구간 안에 없다: ${JSON.stringify(want)}`);
    if (idx.length > 1) throw new SectionError(`${label} 줄이 구간 안에 ${idx.length}번 나온다: ${JSON.stringify(want)}`);
    return idx[0]!;
  };
  const s = find(start, 'block_start');
  const e = find(end, 'block_end');
  if (e < s) throw new SectionError('block_end 줄이 block_start 줄보다 앞에 있다');
  const before = content.slice(0, lines[s]!.offset);
  return { start: lines[s]!.offset, end: lines[e]!.next, line: before.split('\n').length };
}
