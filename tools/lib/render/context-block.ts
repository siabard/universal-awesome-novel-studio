// 컨텍스트 파일(AGENTS.md, CLAUDE.md)의 마커 블록 (tech_stack 6장, Phase 3 D15, ADR-0013)
// 설치기(P3-T07)도 이 함수를 쓴다.

export const BLOCK_BEGIN = '<!-- novel-studio:begin -->';
export const BLOCK_END = '<!-- novel-studio:end -->';

export class BlockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BlockError';
  }
}

export interface BlockSpan {
  /** 여는 마커 줄의 시작 오프셋 */
  start: number;
  /** 닫는 마커 줄 끝(줄바꿈 포함) 오프셋 */
  end: number;
  /** start ~ end 구간 문자열 */
  text: string;
}

function markerLines(content: string, marker: string): number[] {
  const out: number[] = [];
  let offset = 0;
  for (const line of content.split('\n')) {
    if (line.trimEnd() === marker) out.push(offset);
    offset += line.length + 1;
  }
  return out;
}

/**
 * 마커 블록을 찾는다. 마커가 없으면 undefined.
 * 마커가 한쪽만 있거나, 여러 쌍이거나, 순서가 뒤집혔으면 BlockError (D15: 쓰지 않고 실패).
 */
export function findBlock(content: string, file: string): BlockSpan | undefined {
  const begins = markerLines(content, BLOCK_BEGIN);
  const ends = markerLines(content, BLOCK_END);
  if (begins.length === 0 && ends.length === 0) return undefined;
  if (begins.length !== 1 || ends.length !== 1) {
    throw new BlockError(
      `${file}: novel-studio 마커가 손상되었다 (begin ${begins.length}개, end ${ends.length}개). 마커를 한 쌍으로 고친 뒤 다시 실행한다`,
    );
  }
  const start = begins[0]!;
  const endLine = ends[0]!;
  if (endLine < start) throw new BlockError(`${file}: novel-studio:end 마커가 begin 마커보다 앞에 있다`);
  const nl = content.indexOf('\n', endLine);
  const end = nl === -1 ? content.length : nl + 1;
  return { start, end, text: content.slice(start, end) };
}

/**
 * 블록을 넣거나 바꾼다. 블록 밖의 바이트는 그대로 둔다.
 * 기존 블록이 없으면 파일 끝에 빈 줄 하나를 두고 덧붙인다(파일이 비어 있으면 블록만).
 */
export function upsertBlock(content: string | undefined, block: string, file: string): string {
  if (!block.startsWith(`${BLOCK_BEGIN}\n`) || !block.endsWith(`${BLOCK_END}\n`)) {
    throw new BlockError(`${file}: 블록은 마커로 시작하고 끝나야 한다`);
  }
  if (content === undefined || content.trim() === '') return block;
  const span = findBlock(content, file);
  if (span) {
    // 닫는 마커가 파일 끝에서 줄바꿈 없이 끝났으면 원래 모양을 유지한다
    const tail = span.text.endsWith('\n') ? block : block.replace(/\n$/, '');
    return content.slice(0, span.start) + tail + content.slice(span.end);
  }
  const sep = content.endsWith('\n\n') ? '' : content.endsWith('\n') ? '\n' : '\n\n';
  return content + sep + block;
}

/** 블록 밖의 내용 (블록을 지운 결과) */
export function outsideBlock(content: string, file: string): string {
  const span = findBlock(content, file);
  return span ? content.slice(0, span.start) + content.slice(span.end) : content;
}
