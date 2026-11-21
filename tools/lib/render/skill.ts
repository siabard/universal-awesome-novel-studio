// 스킬 문서 렌더링 (Phase 3 D5, D9, D10)
//
// 1. 설치 시점 변수를 채운다.
// 2. ns-invoke 블록이 있으면 첫 H1(펜스 밖) 바로 뒤에 머리 안내를 넣는다 (D9).
// 3. 블록마다 수준별 실행 지시로 바꾼다 (D5). 블록 밖 텍스트는 1번 외에 바뀌지 않는다.

import { findInvokeBlocks, InvokeError, parseInvoke, type InvokeBlock } from '../invoke.ts';
import { scanHeadings } from '../port/sections.ts';
import { fillFragment } from './fragments.ts';
import { renderInvokeBlock, RenderError, type InvokeContext } from './invoke.ts';
import { fill } from './placeholders.ts';

export interface SkillRender {
  content: string;
  blocks: InvokeBlock[];
  /** 머리 안내에 넣은 저하 알림 수준 (없으면 undefined) */
  notice?: 'L0' | 'L1';
}

function parseBlocks(content: string, file: string): { block: InvokeBlock; start: number; end: number }[] {
  return findInvokeBlocks(content).map((f) => {
    try {
      return { block: parseInvoke(f.body, f.line + 1), start: f.start, end: f.end };
    } catch (e) {
      if (e instanceof InvokeError) throw new RenderError(`${file}:${e.message}`);
      throw e;
    }
  });
}

/** 머리 안내 (D9). 넣을 것이 없으면 undefined */
export function skillHeader(blocks: readonly InvokeBlock[], ctx: InvokeContext): { text: string; notice?: 'L0' | 'L1' } | undefined {
  if (blocks.length === 0) return undefined;
  const items: string[] = [];
  let notice: 'L0' | 'L1' | undefined;
  if (ctx.level === 'L0') notice = 'L0';
  else if (ctx.level === 'L1' && blocks.some((b) => b.mode === 'parallel')) notice = 'L1';
  if (notice) {
    const text = fillFragment(ctx.frags.get(`notice-${notice}.md`), ctx.install);
    items.push(fillFragment(ctx.frags.get('header-notice.md'), { ...ctx.install, NOTICE: text }));
  }
  if (ctx.host.childModelOptions && ctx.level !== 'L0' && !ctx.model) {
    items.push(fillFragment(ctx.frags.get('notice-no-model.md'), ctx.install));
  }
  items.push(fillFragment(ctx.frags.get('header-protocol.md'), ctx.install));
  const text = fillFragment(ctx.frags.get('skill-header.md'), { ...ctx.install, ITEMS: items.join('\n') });
  return notice ? { text, notice } : { text };
}

/** 스킬 문서 하나를 렌더링한다 */
export function renderSkill(source: string, file: string, ctx: InvokeContext): SkillRender {
  let content = fill(source, ctx.install, file);
  const blocks = parseBlocks(content, file).map((b) => b.block);
  const header = skillHeader(blocks, ctx);
  if (header) {
    const h1 = scanHeadings(content).find((h) => h.level === 1);
    if (!h1) throw new RenderError(`${file}: ns-invoke 블록이 있는데 머리 안내를 넣을 H1 제목이 없다 (D9)`);
    const nl = content.indexOf('\n', h1.offset);
    const at = nl === -1 ? content.length : nl + 1;
    content = `${content.slice(0, at)}\n${header.text}\n${content.slice(at)}`;
  }
  // 뒤에서부터 바꿔 앞 블록의 오프셋을 유지한다
  const found = parseBlocks(content, file);
  for (let i = found.length - 1; i >= 0; i--) {
    const f = found[i]!;
    let rendered: string;
    try {
      rendered = renderInvokeBlock(f.block, ctx);
    } catch (e) {
      if (e instanceof RenderError) throw new RenderError(`${file}: ${e.message}`);
      throw e;
    }
    content = content.slice(0, f.start) + rendered + content.slice(f.end);
  }
  const out: SkillRender = { content, blocks };
  if (header?.notice) out.notice = header.notice;
  return out;
}
