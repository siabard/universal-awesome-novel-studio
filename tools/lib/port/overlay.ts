// 3계층 오버레이 (tech_stack 4.3, Phase 2 D9 ~ D15, Q4)
//
// 파일: port/overlays/<대상 슬러그>/<OV-id>.md. frontmatter + 본문.
//   id, target, anchor, upstream_sha256, reason, task (필수)
//   block_start, block_end (블록 오버레이일 때 둘 다)
// 해시: 원본(서브모듈) 파일에서 찾은 본 구간(끝 빈 줄 제외) 바이트의 sha256.
// 교체: 규칙·구조 변환을 거친 내용에서 같은 앵커로 찾은 본 구간을 본문으로 바꾼다. 뒤쪽 구간부터 적용한다.
// 본문: frontmatter 뒤의 앞쪽 빈 줄을 버리고, 끝 줄바꿈을 정확히 1개로 맞춘다.
//       제목 오버레이의 본문은 앵커와 같은 수준의 제목 줄로 시작해야 한다.
// 새 오버레이를 쓸 때는 upstream_sha256에 0을 64개 적고 `ns port --accept <OV-id>`로 실제 해시를 채운다.

import fs from 'node:fs';
import path from 'node:path';
import { FrontmatterError, parseFrontmatter } from '../frontmatter.ts';
import { compareStrings } from '../upstream.ts';
import { diffLines, formatDiff } from './diff.ts';
import { sha256 } from './ported-from.ts';
import { findBlock, findSection, scanHeadings, SectionError, type Region } from './sections.ts';
import { compareIssues, type Issue, type PortFile } from './types.ts';

export const OVERLAYS_DIR = 'port/overlays';

export interface Overlay {
  id: string;
  target: string;
  anchor: string;
  upstreamSha256: string;
  reason: string;
  task: string;
  blockStart?: string;
  blockEnd?: string;
  /** 정규화한 본문 */
  body: string;
  /** 저장소 루트 기준 오버레이 파일 경로 */
  file: string;
}

/** lock과 PORTED_FROM.md에 남기는 적용 기록 (D15) */
export interface OverlayRecord {
  anchor: string;
  /** 원본(서브모듈) 파일에서 바꾼 구간의 줄 범위 (예: "157-162"). PORTED_FROM.md 표시용, lock에는 쓰지 않는다 */
  lines: string;
  blockEnd?: string;
  blockStart?: string;
  reason: string;
  sha256: string;
  target: string;
  task: string;
}

const REQUIRED = ['id', 'target', 'anchor', 'upstream_sha256', 'reason', 'task'] as const;
const ALLOWED = new Set<string>([...REQUIRED, 'block_start', 'block_end']);
const ID_RE = /^OV-[0-9]{2,}$/;
const TASK_RE = /^P\d-T\d\d$/;
const SHA_RE = /^[0-9a-f]{64}$/;

function listMarkdown(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((rel) => rel.split(path.sep).join('/'))
    .filter((rel) => rel.endsWith('.md') && fs.statSync(path.join(dir, rel)).isFile())
    .sort(compareStrings);
}

function normalizeBody(raw: string): string {
  const body = raw.replace(/^(?:[ \t]*\n)+/, '').replace(/\s+$/, '');
  return body === '' ? '' : `${body}\n`;
}

/** 오버레이 파일 하나를 읽는다. 형식 오류는 Issue로 돌려준다 */
export function parseOverlay(content: string, file: string): { overlay?: Overlay; errors: Issue[] } {
  const errors: Issue[] = [];
  const err = (message: string, line?: number) => errors.push({ file, ...(line ? { line } : {}), id: 'overlay', message });
  let fm;
  try {
    fm = parseFrontmatter(content, file);
  } catch (e) {
    if (e instanceof FrontmatterError) {
      err(`frontmatter 오류: ${e.message}`, e.line);
      return { errors };
    }
    throw e;
  }
  if (!fm) {
    err('frontmatter가 없다');
    return { errors };
  }
  const get = (key: string): string | undefined => {
    const v = fm.data[key];
    if (v === undefined) return undefined;
    if (typeof v !== 'string') {
      err(`${key}는 문자열이어야 한다`, fm.lines[key]);
      return undefined;
    }
    return v;
  };
  for (const key of Object.keys(fm.data)) if (!ALLOWED.has(key)) err(`모르는 키: ${key}`, fm.lines[key]);
  for (const key of REQUIRED) if (fm.data[key] === undefined) err(`필수 키가 없다: ${key}`);
  const id = get('id') ?? '';
  const target = get('target') ?? '';
  const anchor = get('anchor') ?? '';
  const sha = get('upstream_sha256') ?? '';
  const reason = get('reason') ?? '';
  const task = get('task') ?? '';
  const blockStart = get('block_start');
  const blockEnd = get('block_end');
  if (id !== '' && !ID_RE.test(id)) err(`id 형식이 틀렸다: ${id} (예: OV-03)`, fm.lines['id']);
  if (id !== '' && path.posix.basename(file) !== `${id}.md`) err(`파일 이름이 id와 다르다: ${id}.md여야 한다`);
  if (task !== '' && !TASK_RE.test(task)) err(`task 형식이 틀렸다: ${task} (예: P2-T07)`, fm.lines['task']);
  if (fm.data['upstream_sha256'] !== undefined && !SHA_RE.test(sha)) {
    err('upstream_sha256은 소문자 16진수 64자여야 한다', fm.lines['upstream_sha256']);
  }
  if (fm.data['reason'] !== undefined && reason.trim() === '') err('reason이 비어 있다', fm.lines['reason']);
  if (!/^#{1,6}[ \t]+\S/.test(anchor) && fm.data['anchor'] !== undefined) err('anchor는 ATX 제목 줄이어야 한다', fm.lines['anchor']);
  if ((blockStart === undefined) !== (blockEnd === undefined)) err('block_start와 block_end는 함께 써야 한다');
  if (blockStart !== undefined && (blockStart.trim() === '' || (blockEnd ?? '').trim() === '')) {
    err('block_start, block_end가 비어 있다');
  }
  const body = normalizeBody(content.slice(fm.bodyOffset));
  if (body === '') err('본문이 비어 있다');
  if (body !== '' && blockStart === undefined && anchor !== '') {
    const want = (/^(#+)/.exec(anchor)?.[1] ?? '').length;
    const first = body.slice(0, body.indexOf('\n'));
    const h = scanHeadings(`${first}\n`)[0];
    if (!h || h.index !== 0 || h.level !== want) {
      err(`제목 오버레이의 본문은 앵커와 같은 수준(${'#'.repeat(want)})의 제목 줄로 시작해야 한다`);
    }
  }
  if (errors.length > 0) return { errors };
  return {
    overlay: {
      id,
      target,
      anchor,
      upstreamSha256: sha,
      reason,
      task,
      ...(blockStart !== undefined ? { blockStart, blockEnd: blockEnd! } : {}),
      body,
      file,
    },
    errors,
  };
}

/** port/overlays/**\/*.md를 경로 사전순으로 읽는다. id 중복은 오류 */
export function loadOverlays(root: string, dir = OVERLAYS_DIR): { overlays: Overlay[]; errors: Issue[] } {
  const overlays: Overlay[] = [];
  const errors: Issue[] = [];
  const seen = new Map<string, string>();
  for (const rel of listMarkdown(path.join(root, dir))) {
    const file = `${dir}/${rel}`;
    const r = parseOverlay(fs.readFileSync(path.join(root, dir, rel), 'utf8'), file);
    errors.push(...r.errors);
    if (!r.overlay) continue;
    const prev = seen.get(r.overlay.id);
    if (prev) {
      errors.push({ file, id: 'overlay', message: `id가 중복되었다: ${r.overlay.id} (${prev})` });
      continue;
    }
    seen.set(r.overlay.id, file);
    overlays.push(r.overlay);
  }
  return { overlays, errors };
}

/** 오버레이가 바꾸는 본 구간. 찾지 못하면 SectionError */
export function overlayRegion(content: string, ov: Pick<Overlay, 'anchor' | 'blockStart' | 'blockEnd'>): Region {
  const section = findSection(content, ov.anchor);
  if (ov.blockStart === undefined) return section;
  return findBlock(content, section, ov.blockStart, ov.blockEnd!);
}

function describe(ov: Overlay): string {
  return ov.blockStart === undefined
    ? `앵커 ${JSON.stringify(ov.anchor)}`
    : `앵커 ${JSON.stringify(ov.anchor)}, 블록 ${JSON.stringify(ov.blockStart)} ~ ${JSON.stringify(ov.blockEnd)}`;
}

/** 이전 원본(lock 커밋) 구간과 현재 원본 구간의 diff 설명 (D13, D14) */
export function regionDiff(
  ov: Overlay,
  current: string,
  previous: string | undefined,
  previousLabel: string,
): string[] {
  if (previous === undefined) {
    return [`이전 원본(${previousLabel})의 파일을 얻을 수 없어 현재 구간만 보인다:`, ...current.replace(/\n$/, '').split('\n').map((l) => `  ${l}`)];
  }
  let old: string;
  try {
    const r = overlayRegion(previous, ov);
    old = previous.slice(r.start, r.end);
  } catch (e) {
    if (!(e instanceof SectionError)) throw e;
    return [`이전 원본(${previousLabel})에서 구간을 찾을 수 없다: ${e.message}. 현재 구간:`, ...current.replace(/\n$/, '').split('\n').map((l) => `  ${l}`)];
  }
  const lines = formatDiff(diffLines(old, current));
  if (lines.length === 0) return [`이전 원본(${previousLabel})의 구간과 현재 구간이 같다. 오버레이에 기록된 해시가 잘못되었다`];
  return [`구간 diff (- 이전 원본 ${previousLabel}, + 현재 원본):`, ...lines];
}

export interface ApplyInput {
  /** 규칙·구조 변환을 거친 파일 */
  files: readonly PortFile[];
  /** 원본 파일 (경로 -> 내용) */
  originals: ReadonlyMap<string, string>;
  overlays: readonly Overlay[];
  /** lock에 기록된 이전 원본 커밋의 파일 (diff용). 없으면 undefined */
  previous?: (rel: string) => string | undefined;
  previousLabel?: string;
}

export interface ApplyResult {
  files: PortFile[];
  records: Record<string, OverlayRecord>;
  errors: Issue[];
}

export function applyOverlays(input: ApplyInput): ApplyResult {
  const errors: Issue[] = [];
  const records: Record<string, OverlayRecord> = {};
  const byTarget = new Map<string, { ov: Overlay; region: Region }[]>();
  const fileMap = new Map(input.files.map((f) => [f.path, f.content]));

  for (const ov of input.overlays) {
    const fail = (message: string) => errors.push({ file: ov.target, id: ov.id, message: `${message} (오버레이 ${ov.file})` });
    // 실패한 오버레이는 건너뛰고 나머지는 적용한다. 앞 단계 실패가 다른 구간의 금지 토큰으로 번지지 않게 한다 (Phase 4 P4-T08)
    const original = input.originals.get(ov.target);
    const transformed = fileMap.get(ov.target);
    if (original === undefined || transformed === undefined) {
      fail(`대상 파일이 원본에 없다: ${ov.target}`);
      continue;
    }
    let orig: Region;
    try {
      orig = overlayRegion(original, ov);
    } catch (e) {
      if (!(e instanceof SectionError)) throw e;
      fail(`원본에서 구간을 찾을 수 없다: ${e.message}`);
      continue;
    }
    const current = original.slice(orig.start, orig.end);
    const actual = sha256(current);
    if (actual !== ov.upstreamSha256) {
      const detail = regionDiff(ov, current, input.previous?.(ov.target), input.previousLabel ?? 'lock 커밋');
      fail(
        [
          `원본 구간이 바뀌었다. ${describe(ov)}`,
          `  기대 sha256: ${ov.upstreamSha256}`,
          `  실제 sha256: ${actual}`,
          ...detail.map((l) => `  ${l}`),
          `  원본 변경을 검토해 오버레이를 고친 뒤 'node tools/ns.ts port --accept ${ov.id}'로 해시를 갱신한다`,
        ].join('\n'),
      );
      continue;
    }
    let region: Region;
    try {
      region = overlayRegion(transformed, ov);
    } catch (e) {
      if (!(e instanceof SectionError)) throw e;
      fail(`변환된 내용에서 구간을 찾을 수 없다 (규칙이나 구조 변환이 앵커를 바꿨다): ${e.message}`);
      continue;
    }
    const list = byTarget.get(ov.target) ?? [];
    list.push({ ov, region });
    byTarget.set(ov.target, list);
    const lastLine = orig.line + current.replace(/\n$/, '').split('\n').length - 1;
    records[ov.id] = {
      anchor: ov.anchor,
      lines: `${orig.line}-${lastLine}`,
      ...(ov.blockStart !== undefined ? { blockStart: ov.blockStart, blockEnd: ov.blockEnd! } : {}),
      reason: ov.reason,
      sha256: actual,
      target: ov.target,
      task: ov.task,
    };
  }

  for (const [target, list] of byTarget) {
    list.sort((a, b) => a.region.start - b.region.start);
    const overlapping = new Set<Overlay>();
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1]!;
      const b = list[i]!;
      if (b.region.start < a.region.end) {
        errors.push({ file: target, id: b.ov.id, message: `${a.ov.id}와 구간이 겹친다` });
        overlapping.add(a.ov).add(b.ov);
      }
    }
    // 겹친 오버레이는 둘 다 적용하지 않는다
    const kept = list.filter((x) => !overlapping.has(x.ov));
    for (const x of list) if (overlapping.has(x.ov)) delete records[x.ov.id];
    byTarget.set(target, kept);
  }

  const files = input.files.map((f) => {
    const list = byTarget.get(f.path);
    if (!list) return f;
    let content = f.content;
    for (const { ov, region } of [...list].sort((a, b) => b.region.start - a.region.start)) {
      const old = content.slice(region.start, region.end);
      const body = old.endsWith('\n') ? ov.body : ov.body.replace(/\n$/, '');
      content = content.slice(0, region.start) + body + content.slice(region.end);
    }
    return { path: f.path, content };
  });
  return { files, records, errors: errors.sort(compareIssues) };
}

/** 오버레이 파일 내용에서 upstream_sha256 값만 바꾼다. 다른 바이트는 그대로 */
export function replaceHash(content: string, newHash: string): string {
  const fm = parseFrontmatter(content);
  if (!fm) throw new Error('frontmatter가 없다');
  const line = fm.lines['upstream_sha256'];
  if (line === undefined) throw new Error('upstream_sha256 키가 없다');
  const lines = content.split('\n');
  const old = lines[line - 1]!;
  const m = /^(upstream_sha256:[ \t]*)(["']?)([^"'#\s]*)(["']?)(.*)$/.exec(old);
  if (!m) throw new Error(`upstream_sha256 줄을 해석할 수 없다: ${old}`);
  // 값이 비어 있고 따옴표도 없으면 큰따옴표로 감싼다. 그 밖에는 원래 따옴표를 유지한다
  const empty = m[2] === '' && m[3] === '' && m[4] === '';
  const open = empty ? '"' : m[2]!;
  const close = empty ? '"' : m[4]!;
  lines[line - 1] = `${m[1]}${open}${newHash}${close}${m[5]}`;
  return lines.join('\n');
}
