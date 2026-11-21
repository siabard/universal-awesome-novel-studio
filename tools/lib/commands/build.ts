// ns build (P3-T01, Phase 3 D1, D21, D24, D25)
// 렌더링 트리를 출력 디렉토리에 쓴다. 출력은 빈 디렉토리에 새로 설치한 결과와 같다(install.json 포함).

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CheckError, EXIT_OK, UsageError, type CommandContext, type ExitCode } from '../cli.ts';
import { FragmentError } from '../render/fragments.ts';
import { postcheckTree } from '../render/exposure.ts';
import { RenderError } from '../render/invoke.ts';
import { resolveRenderOptions } from '../render/options.ts';
import { PlaceholderError } from '../render/placeholders.ts';
import { INSTALL_JSON, renderTree, repoSources, type RenderResult, type Sources } from '../render/tree.ts';

export function isInside(parent: string, child: string): boolean {
  const r = path.relative(parent, child);
  return r !== '' && !r.startsWith('..') && !path.isAbsolute(r);
}

/** 렌더링 오류를 검사 실패로 바꿔 렌더링한다 */
export function renderOrFail(src: Sources, opts: Parameters<typeof renderTree>[1]): RenderResult {
  try {
    return renderTree(src, opts);
  } catch (e) {
    if (e instanceof RenderError || e instanceof FragmentError || e instanceof PlaceholderError) {
      throw new CheckError('렌더링 실패', e.message.split('\n'));
    }
    throw e;
  }
}

/** 트리를 디렉토리에 쓴다 (경로 사전순). install.json은 마지막에 쓴다 */
export function writeTree(dir: string, result: RenderResult): void {
  for (const [p, f] of result.tree) {
    const abs = path.join(dir, ...p.split('/'));
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, f.content);
  }
  const ij = path.join(dir, ...INSTALL_JSON.split('/'));
  fs.mkdirSync(path.dirname(ij), { recursive: true });
  fs.writeFileSync(ij, result.installJson);
}

export async function run({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({
    args,
    options: {
      host: { type: 'string' },
      level: { type: 'string' },
      mode: { type: 'string' },
      model: { type: 'string' },
      thinking: { type: 'string' },
      out: { type: 'string' },
    },
    strict: true,
    allowPositionals: false,
  });
  const src = repoSources(root);
  const { opts, warnings } = resolveRenderOptions(src.hostsDir, values);

  const dist = path.join(root, 'dist');
  const out = values.out !== undefined ? path.resolve(values.out) : path.join(dist, opts.host.id);
  const underDist = isInside(dist, out);
  if (!underDist && fs.existsSync(out)) {
    const st = fs.statSync(out);
    if (!st.isDirectory() || fs.readdirSync(out).length > 0) {
      throw new UsageError(`출력 디렉토리가 dist/ 밖에 있고 비어 있지 않다: ${out} (D21)`);
    }
  }
  if (path.resolve(out) === path.resolve(dist) || isInside(out, root) || path.resolve(out) === path.resolve(root)) {
    throw new UsageError(`출력 디렉토리로 쓸 수 없다: ${out}`);
  }

  const result = renderOrFail(src, opts);
  const problems = postcheckTree(result.tree, opts.host, result.installJson);
  if (problems.length > 0) throw new CheckError(`사후 검사 실패 (${problems.length}건)`, problems);

  if (underDist) fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  writeTree(out, result);

  for (const w of warnings) io.err(`경고: ${w}`);
  const relOut = path.relative(process.cwd(), out);
  const shown = relOut === '' ? '.' : relOut.startsWith('..') ? out : relOut;
  io.out(`[build] 호스트 ${opts.host.id} (${opts.host.name}), 능력 수준 ${opts.level}, 모드 ${opts.mode}`);
  io.out(`[build] 파일 ${result.tree.size + 1}개 -> ${shown}`);
  io.out('[사후 검사] 설치 시점 변수 0건, 노출 이름 위반 0건');
  return EXIT_OK;
}
