// ns port --accept <OV-id> (tech_stack 4.3, Phase 2 D13)
// 원본 구간 해시를 다시 계산해 오버레이 파일의 upstream_sha256 값만 고친다.
// 고치기 전에 lock 커밋의 구간과 현재 구간의 diff를 보여 준다.

import fs from 'node:fs';
import path from 'node:path';
import { UsageError } from '../cli.ts';
import { readAtCommit } from '../upstream.ts';
import { readLock } from './lock.ts';
import { loadOverlays, overlayRegion, regionDiff, replaceHash } from './overlay.ts';
import { sha256 } from './ported-from.ts';
import { SectionError } from './sections.ts';
import { formatIssue } from './types.ts';

export interface AcceptOptions {
  root: string;
  upstreamDir: string;
  lockFile: string;
  id: string;
}

export interface AcceptOutcome {
  ok: boolean;
  /** 표준 출력에 낼 줄 */
  lines: string[];
  errors: string[];
  /** 해시를 실제로 바꿨는가 */
  changed: boolean;
}

export function acceptOverlay(opts: AcceptOptions): AcceptOutcome {
  const { overlays, errors } = loadOverlays(opts.root);
  const ov = overlays.find((o) => o.id === opts.id);
  if (!ov) {
    const bad = errors.filter((e) => e.file?.endsWith(`/${opts.id}.md`));
    if (bad.length > 0) return { ok: false, lines: [], errors: bad.map(formatIssue), changed: false };
    throw new UsageError(`오버레이가 없다: ${opts.id} (port/overlays/**/${opts.id}.md)`);
  }
  const targetFile = path.join(opts.upstreamDir, ov.target);
  if (!fs.existsSync(targetFile)) {
    return { ok: false, lines: [], errors: [`[${ov.id}] 대상 파일이 원본에 없다: ${ov.target}`], changed: false };
  }
  const current = fs.readFileSync(targetFile, 'utf8');
  let region;
  try {
    region = overlayRegion(current, ov);
  } catch (e) {
    if (!(e instanceof SectionError)) throw e;
    return {
      ok: false,
      lines: [],
      errors: [`[${ov.id}] 현재 원본에서 구간을 찾을 수 없다: ${e.message}. 앵커를 고친 뒤 다시 실행한다`],
      changed: false,
    };
  }
  const text = current.slice(region.start, region.end);
  const hash = sha256(text);
  if (hash === ov.upstreamSha256) {
    return { ok: true, lines: [`${ov.id}: 해시가 이미 현재 원본 구간과 같다 (${hash})`], errors: [], changed: false };
  }

  let commit: string | undefined;
  try {
    commit = readLock(opts.lockFile)?.upstream.commit;
  } catch {
    commit = undefined;
  }
  const previous = commit ? readAtCommit(opts.upstreamDir, commit, ov.target) : undefined;
  const label = commit ? `lock 커밋 ${commit.slice(0, 7)}` : 'lock 없음';
  const placeholder = /^0{64}$/.test(ov.upstreamSha256);
  const lines = [
    `${ov.id} (${ov.file}): ${ov.target}`,
    ...(placeholder
      ? ['  새 오버레이: 원본 구간 해시를 처음 기록한다']
      : regionDiff(ov, text, previous, label).map((l) => `  ${l}`)),
    `  기존 sha256: ${ov.upstreamSha256}`,
    `  새 sha256:   ${hash}`,
  ];
  const file = path.join(opts.root, ov.file);
  fs.writeFileSync(file, replaceHash(fs.readFileSync(file, 'utf8'), hash));
  lines.push(`${ov.file}의 upstream_sha256을 갱신했다. 본문이 위 변경을 반영하는지 확인한 뒤 'node tools/ns.ts port'를 실행한다`);
  return { ok: true, lines, errors: [], changed: true };
}
