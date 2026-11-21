// ns install / update / uninstall (P3-T07, P3-T08, Phase 3 D17 ~ D20, D24, D25, Q2)

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CheckError, EXIT_OK, UsageError, type CommandContext, type ExitCode, type Output } from '../cli.ts';
import { applyRender, removeInstall, type ApplyReport, type RemoveReport } from '../install/apply.ts';
import { readRecord, type InstallRecord } from '../install/record.ts';
import { postcheckTree } from '../render/exposure.ts';
import { listHostIds } from '../render/hosts.ts';
import { resolveRenderOptions } from '../render/options.ts';
import { repoSources } from '../render/tree.ts';
import { isInside, renderOrFail } from './build.ts';

/** 대상 디렉토리 검사 (D17). 이 저장소 안이면 사용법 오류 */
export function resolveTarget(root: string, raw: string | undefined, create: boolean, io: Output): string {
  if (!raw) throw new UsageError('--target이 필요하다');
  let target = path.resolve(raw);
  const realRoot = fs.realpathSync(root);
  // 존재하는 가장 가까운 상위 디렉토리의 실제 경로로 비교한다 (심볼릭 링크 우회 방지)
  let probe = target;
  const tail: string[] = [];
  while (!fs.existsSync(probe)) {
    tail.unshift(path.basename(probe));
    probe = path.dirname(probe);
  }
  const real = path.join(fs.realpathSync(probe), ...tail);
  if (real === realRoot || isInside(realRoot, real)) {
    throw new UsageError(`대상이 이 하네스 저장소 안에 있다: ${target} (저장소 밖의 소설 디렉토리를 지정한다)`);
  }
  if (fs.existsSync(target)) {
    if (!fs.statSync(target).isDirectory()) throw new UsageError(`대상이 디렉토리가 아니다: ${target}`);
  } else if (create) {
    fs.mkdirSync(target, { recursive: true });
    io.out(`[install] 대상 디렉토리를 만들었다: ${target}`);
  } else {
    throw new UsageError(`대상 디렉토리가 없다: ${target}`);
  }
  target = real;
  return target;
}

function list(io: Output, title: string, items: readonly string[], always = false): void {
  if (items.length === 0 && !always) return;
  io.out(`  ${title} ${items.length}개`);
  for (const p of items) io.out(`    - ${p}`);
}

export function printApply(io: Output, r: ApplyReport): void {
  io.out(
    `[결과] 새로 만듦 ${r.created.length}, 갱신 ${r.updated.length}, 그대로 ${r.unchanged.length}, 보호(.new) ${r.protected.length}, 재생성 ${r.recreated.length}, 제거 ${r.removed.length}, 남김 ${r.kept.length}`,
  );
  if (r.protected.length > 0) {
    io.out('  사용자가 고친 파일은 그대로 두고 새 내용을 <파일>.new로 썼다. 비교해서 반영한 뒤 .new를 지운다:');
    for (const p of r.protected) io.out(`    - ${p} (-> ${p}.new)`);
  }
  if (r.recreated.length > 0) list(io, '없어져서 다시 만든 파일', r.recreated);
  if (r.kept.length > 0) {
    io.out('  새 버전에 없지만 사용자가 고쳐서 남긴 파일:');
    for (const p of r.kept) io.out(`    - ${p}`);
  }
  for (const n of r.notes) io.out(`  [안내] ${n}`);
}

export function printRemove(io: Output, r: RemoveReport): void {
  io.out(
    `[결과] 지움 ${r.removed.length}, 블록만 지움 ${r.blockRemoved.length}, 블록뿐이라 파일을 지움 ${r.blockFileRemoved.length}, 남김(사용자 수정) ${r.kept.length}, 빈 디렉토리 정리 ${r.removedDirs.length}`,
  );
  if (r.kept.length > 0) {
    io.out('  사용자가 고친 설치 파일은 지우지 않았다:');
    for (const p of r.kept) io.out(`    - ${p}`);
  }
  if (r.seeds.length > 0) io.out(`  남긴 파일(집필 규칙): ${r.seeds.join(', ')}`);
  io.out('  소설 산출물(design/, episode/, revision/, _workspace/, novel-config.md)과 설치 기록에 없는 파일은 건드리지 않았다.');
}

function requireRecord(target: string): InstallRecord {
  const rec = readRecord(target);
  if (!rec) throw new UsageError(`설치 기록이 없다: ${path.join(target, '.novel-studio', 'install.json')} (먼저 install을 실행한다)`);
  return rec;
}

export async function runInstall({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({
    args,
    options: {
      host: { type: 'string' },
      target: { type: 'string' },
      level: { type: 'string' },
      mode: { type: 'string' },
      model: { type: 'string' },
      thinking: { type: 'string' },
      'switch-host': { type: 'boolean' },
    },
    strict: true,
    allowPositionals: false,
  });
  const src = repoSources(root);
  const { opts, warnings } = resolveRenderOptions(src.hostsDir, values);
  const target = resolveTarget(root, values.target, true, io);
  let previous = readRecord(target);
  const result = renderOrFail(src, opts);
  const problems = postcheckTree(result.tree, opts.host, result.installJson);
  if (problems.length > 0) throw new CheckError(`사후 검사 실패 (${problems.length}건)`, problems);

  if (previous && previous.host !== opts.host.id) {
    if (!values['switch-host']) {
      throw new UsageError(
        `이 디렉토리에는 다른 호스트(${previous.host})가 설치되어 있다. 한 디렉토리에는 한 호스트만 설치한다. 바꾸려면 --switch-host를 준다 (소설 산출물은 그대로다)`,
      );
    }
    io.out(`[install] 호스트 전환: ${previous.host} -> ${opts.host.id}. 이전 호스트의 설치 파일을 지운다`);
    printRemove(io, removeInstall(target, previous));
    previous = undefined;
  } else if (previous) {
    io.out(`[install] 같은 호스트(${opts.host.id})가 설치되어 있다. 업데이트 규칙으로 다시 설치한다 (${previous.level} -> ${opts.level}, ${previous.mode} -> ${opts.mode})`);
  }
  for (const w of warnings) io.err(`경고: ${w}`);
  const report = applyRender(src, target, opts, result, previous);
  io.out(`[install] 호스트 ${opts.host.id} (${opts.host.name}), 능력 수준 ${opts.level}, 모드 ${opts.mode} -> ${target}`);
  printApply(io, report);
  io.out('[사후 검사] 설치 시점 변수 0건, 노출 이름 위반 0건');
  return EXIT_OK;
}

export async function runUpdate({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({ args, options: { target: { type: 'string' } }, strict: true, allowPositionals: false });
  const src = repoSources(root);
  const target = resolveTarget(root, values.target, false, io);
  const rec = requireRecord(target);
  if (!listHostIds(src.hostsDir).includes(rec.host)) throw new CheckError(`설치 기록의 호스트를 이 하네스가 모른다: ${rec.host}`);
  const { opts, warnings } = resolveRenderOptions(src.hostsDir, {
    host: rec.host,
    level: rec.level,
    mode: rec.mode,
    model: rec.model,
    thinking: rec.thinking,
  });
  const result = renderOrFail(src, opts);
  const problems = postcheckTree(result.tree, opts.host, result.installJson);
  if (problems.length > 0) throw new CheckError(`사후 검사 실패 (${problems.length}건)`, problems);
  for (const w of warnings) io.err(`경고: ${w}`);
  const report = applyRender(src, target, opts, result, rec);
  io.out(`[update] 호스트 ${opts.host.id}, 능력 수준 ${opts.level}, 모드 ${opts.mode} -> ${target}`);
  printApply(io, report);
  return EXIT_OK;
}

export async function runUninstall({ args, io, root }: CommandContext): Promise<ExitCode> {
  const { values } = parseArgs({ args, options: { target: { type: 'string' } }, strict: true, allowPositionals: false });
  const target = resolveTarget(root, values.target, false, io);
  const rec = requireRecord(target);
  const report = removeInstall(target, rec);
  io.out(`[uninstall] 호스트 ${rec.host} 설치를 지웠다 -> ${target}`);
  printRemove(io, report);
  return EXIT_OK;
}
