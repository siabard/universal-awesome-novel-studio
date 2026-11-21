// build·install 공용 옵션 해석 (Phase 3 D11, D24)

import { UsageError } from '../cli.ts';
import { HostConfigError, isLevel, levelRank, listHostIds, loadHost, type Level } from './hosts.ts';
import type { InstallMode, RenderOptions } from './tree.ts';

export interface RawRenderOptions {
  host?: string | undefined;
  level?: string | undefined;
  mode?: string | undefined;
  model?: string | undefined;
  thinking?: string | undefined;
}

/** 셸 명령에 그대로 들어가므로 안전한 글자만 받는다 (D23) */
const CHILD_VALUE_RE = /^[A-Za-z0-9._:/@+-]+$/;

/** 옵션을 검사해 RenderOptions를 만든다. 사용법 오류는 UsageError, 경고는 warnings */
export function resolveRenderOptions(hostsDir: string, raw: RawRenderOptions): { opts: RenderOptions; warnings: string[] } {
  const warnings: string[] = [];
  if (!raw.host) throw new UsageError('--host가 필요하다');
  const ids = listHostIds(hostsDir);
  if (!ids.includes(raw.host)) throw new UsageError(`모르는 호스트: ${raw.host} (지원: ${ids.join(', ')})`);
  let host;
  try {
    host = loadHost(hostsDir, raw.host);
  } catch (e) {
    if (e instanceof HostConfigError) throw new UsageError(e.message);
    throw e;
  }
  let level: Level = host.defaultLevel;
  if (raw.level !== undefined) {
    if (!isLevel(raw.level)) throw new UsageError(`--level은 L0, L1, L2 중 하나다: ${raw.level}`);
    if (levelRank(raw.level) > levelRank(host.maxLevel)) {
      throw new UsageError(`${host.id}의 최대 능력 수준은 ${host.maxLevel}이다. --level ${raw.level}은 쓸 수 없다`);
    }
    level = raw.level;
  }
  let mode: InstallMode = 'stub';
  if (raw.mode !== undefined) {
    if (raw.mode !== 'stub' && raw.mode !== 'copy') throw new UsageError(`--mode는 stub 또는 copy다: ${raw.mode}`);
    mode = raw.mode;
  }
  const opts: RenderOptions = { host, level, mode };
  for (const key of ['model', 'thinking'] as const) {
    const v = raw[key];
    if (v === undefined) continue;
    if (!host.childModelOptions) {
      throw new UsageError(`--${key}은 자식 프로세스 모델을 지정하는 호스트에서만 쓴다. ${host.id}에서는 쓸 수 없다`);
    }
    if (!CHILD_VALUE_RE.test(v)) throw new UsageError(`--${key} 값에 쓸 수 없는 글자가 있다: ${v}`);
    opts[key] = v;
  }
  if (level === 'L0' && (opts.model !== undefined || opts.thinking !== undefined)) {
    warnings.push('능력 수준 L0에서는 자식 프로세스를 띄우지 않으므로 --model·--thinking을 쓰지 않는다. install.json에 기록만 한다');
  }
  return { opts, warnings };
}
