// 저장소의 변환 정의(port/)를 모아 포팅 설정을 만든다.

import fs from 'node:fs';
import path from 'node:path';
import { COMMANDS } from '../../../port/commands.ts';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { rules } from '../../../port/rules/index.ts';
import { transforms } from '../../../port/transforms/index.ts';
import { parseCapabilityIds } from '../invoke.ts';
import { listAllFiles } from './output.ts';
import { loadOverlays, type Overlay } from './overlay.ts';
import {
  forbiddenTokenCheck,
  frontmatterCheck,
  invokeCheck,
  nsRootLinkCheck,
  type DeferredEntry,
} from './postcheck.ts';
import type { Issue, Postcheck, Rule } from './types.ts';

export const DEFERRED_PATH = 'port/deferred-tokens.json';

export interface RepoConfig {
  rules: readonly Rule[];
  transforms: readonly Rule[];
  postchecks: readonly Postcheck[];
  overlays: readonly Overlay[];
  overlayErrors: readonly Issue[];
  forkVersion: string;
  /** 호스트에 노출하는 스킬 (Phase 4 Q9) */
  registeredSkills: readonly string[];
}

/** 유예 목록을 읽는다. 파일이 없으면 빈 목록 (P2 Exit에서 삭제된 뒤) */
export function readDeferred(file: string): DeferredEntry[] {
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e;
  }
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error(`${DEFERRED_PATH}는 배열이어야 한다`);
  return data as DeferredEntry[];
}

export interface PostcheckOptions {
  deferred: readonly DeferredEntry[];
  /** core/ 밖에서 {{NS_ROOT}} 아래에 설치되는 파일 */
  extraPaths?: readonly string[];
  /** ns-invoke needs 검사용 능력 ID. 생략하면 ns-invoke 검사를 하지 않는다 */
  capabilityIds?: ReadonlySet<string>;
}

/** 사후 검사 순서: 금지 토큰 -> frontmatter 규격 -> 링크 실존 -> ns-invoke 스키마 */
export function buildPostchecks(opts: PostcheckOptions): Postcheck[] {
  return [
    forbiddenTokenCheck(forbiddenTokens, opts.deferred),
    frontmatterCheck(),
    nsRootLinkCheck(opts.extraPaths),
    ...(opts.capabilityIds ? [invokeCheck(opts.capabilityIds)] : []),
  ];
}

export function loadRepoConfig(root: string): RepoConfig {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version?: unknown };
  if (typeof pkg.version !== 'string') throw new Error('package.json에 version이 없다');
  const deferred = readDeferred(path.join(root, DEFERRED_PATH));
  // 설치 시 {{NS_ROOT}}(.novel-studio/) 아래에는 agents/, skills/(core/)와 protocol/이 놓인다
  const extraPaths = listAllFiles(path.join(root, 'protocol')).map((p) => `protocol/${p}`);
  const { overlays, errors: overlayErrors } = loadOverlays(root);
  const capabilityIds = parseCapabilityIds(fs.readFileSync(path.join(root, 'protocol', 'capabilities.md'), 'utf8'));
  return {
    rules,
    transforms,
    postchecks: buildPostchecks({ deferred, extraPaths, capabilityIds }),
    overlays,
    overlayErrors,
    forkVersion: pkg.version,
    registeredSkills: COMMANDS,
  };
}
