// ns check 저장소 모드 (P4-T01, Phase 4 D1, D2)
//
// R1 upstream-clean     서브모듈 초기화·작업 트리 무변경·커밋이 lock과 같음
// R2 core-hash          core/ 파일 목록과 sha256이 core/PORTED_FROM.md 해시 표와 같음 (직접 수정 감지)
// R3 lock-consistency   lock, PORTED_FROM.md, package.json의 원본 커밋·버전·포크 버전이 같음
// R4 forbidden-tokens   core/(PORTED_FROM 포함), protocol/, templates/의 금지 토큰 0건
// R5 frontmatter        core/의 Agent Skills 규격 (port 사후 검사 함수)
// R6 ns-root-links      core/, protocol/, templates/의 {{NS_ROOT}} 링크 실존 (port 사후 검사 함수)
// R7 invoke-schema      core/의 ns-invoke 블록 스키마 (port 사후 검사 함수)
// R8 hosts              hosts/*/host.json, 정본 문서의 설치 시점 변수 집합, 모든 호스트·수준 렌더링과 사후 검사
// R9 no-deferred        port/deferred-tokens.json이 없음 (P2 Exit 조건)
//
// 쓰지 않고 재생성하지 않는다. 재생성 비교는 `port --dry-run`의 몫이다.
// 검사 규칙은 다시 쓰지 않고 port·render의 함수를 호출한다 (D2).

import fs from 'node:fs';
import path from 'node:path';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { parseCapabilityIds } from '../invoke.ts';
import { DEFERRED_PATH } from '../port/config.ts';
import { LOCK_PATH, readLock, type Lock } from '../port/lock.ts';
import { listAllFiles } from '../port/output.ts';
import { PORTED_FROM, sha256 } from '../port/ported-from.ts';
import { frontmatterCheck, invokeCheck, nsRootLinkCheck, scanTokens } from '../port/postcheck.ts';
import { formatIssue, type PortFile, type Postcheck } from '../port/types.ts';
import { postcheckTree } from '../render/exposure.ts';
import { HostConfigError, LEVELS, levelRank, listHostIds, loadHost, type HostConfig } from '../render/hosts.ts';
import { INSTALL_VARS, PLACEHOLDER_RE } from '../render/placeholders.ts';
import { renderTree, repoSources, type InstallMode } from '../render/tree.ts';
import { checkIntegrity, readUpstreamInfo, UPSTREAM_PATH } from '../upstream.ts';
import { resultOf, skipped, type CheckResult } from './result.ts';

export interface RepoCheckOptions {
  /** 저장소 루트 (core/, protocol/, templates/, hosts/, port/, package.json) */
  root: string;
  /** 원본 서브모듈 경로. 생략하면 root/upstream/awesome-novel-studio */
  upstreamDir?: string;
}

function read(p: string): string {
  return fs.readFileSync(p, 'utf8');
}

/** dir 아래 파일을 PortFile로 (경로는 prefix + 상대 경로) */
function filesUnder(dir: string, prefix: string, filter: (rel: string) => boolean = () => true): PortFile[] {
  return listAllFiles(dir)
    .filter(filter)
    .map((rel) => ({ path: `${prefix}${rel}`, content: read(path.join(dir, rel)) }));
}

/** core/PORTED_FROM.md "원본" 표의 값 */
export function parsePortedFromHeader(content: string): Record<string, string> {
  const out: Record<string, string> = {};
  const start = content.indexOf('\n## 원본\n');
  if (start === -1) return out;
  const end = content.indexOf('\n## ', start + 1);
  for (const m of content.slice(start, end === -1 ? undefined : end).matchAll(/^\| ([^|]+) \| ([^|]+) \|$/gm)) {
    out[m[1]!.trim()] = m[2]!.trim().replace(/^`|`$/g, '');
  }
  return out;
}

/** core/PORTED_FROM.md "파일 해시" 표: core/ 기준 경로 -> sha256 */
export function parsePortedFromHashes(content: string): Map<string, string> | undefined {
  const start = content.indexOf('\n## 파일 해시 (sha256)\n');
  if (start === -1) return undefined;
  const out = new Map<string, string>();
  for (const m of content.slice(start).matchAll(/^\| `([^`]+)` \| `([0-9a-f]{64})` \|$/gm)) out.set(m[1]!, m[2]!);
  return out;
}

function postcheckErrors(check: Postcheck, files: readonly PortFile[]): string[] {
  return check.run(files).errors.map(formatIssue);
}

export function runRepoChecks(opts: RepoCheckOptions): CheckResult[] {
  const { root } = opts;
  const upstreamDir = opts.upstreamDir ?? path.join(root, UPSTREAM_PATH);
  const coreDir = path.join(root, 'core');
  const results: CheckResult[] = [];

  let lock: Lock | undefined;
  let lockError: string | undefined;
  try {
    lock = readLock(path.join(root, LOCK_PATH));
    if (!lock) lockError = `${LOCK_PATH}가 없다`;
  } catch (e) {
    lockError = (e as Error).message;
  }

  // R1 ----------------------------------------------------------------------
  {
    const integrity = checkIntegrity(upstreamDir, undefined, UPSTREAM_PATH);
    const errors = [...integrity.errors];
    if (errors.length === 0) {
      if (!lock) errors.push(`lock을 읽을 수 없어 커밋을 대조하지 못했다: ${lockError}`);
      else {
        const head = readUpstreamInfo(upstreamDir).commit;
        if (head !== lock.upstream.commit) {
          errors.push(`원본 커밋 ${head}가 ${LOCK_PATH}의 커밋 ${lock.upstream.commit}과 다르다. 'node tools/ns.ts port'를 실행하거나 서브모듈을 되돌린다`);
        }
      }
    }
    results.push(resultOf('R1', 'upstream-clean 원본 서브모듈 무결성', errors, integrity.warnings));
  }

  // core/ 파일 (PORTED_FROM.md 제외: port 사후 검사의 입력과 같다)
  const coreFiles = filesUnder(coreDir, '', (rel) => rel !== PORTED_FROM);
  const portedFromPath = path.join(coreDir, PORTED_FROM);
  const portedFrom = fs.existsSync(portedFromPath) ? read(portedFromPath) : undefined;

  // R2 ----------------------------------------------------------------------
  {
    const errors: string[] = [];
    const hashes = portedFrom ? parsePortedFromHashes(portedFrom) : undefined;
    if (!portedFrom) errors.push(`core/${PORTED_FROM}가 없다`);
    else if (!hashes) errors.push(`core/${PORTED_FROM}에 "파일 해시 (sha256)" 표가 없다`);
    else {
      const actual = new Map(coreFiles.map((f) => [f.path, sha256(f.content)]));
      for (const [p, h] of actual) {
        const expected = hashes.get(p);
        if (expected === undefined) errors.push(`core/${p}: ${PORTED_FROM}에 없는 파일이다 (직접 추가)`);
        else if (expected !== h) errors.push(`core/${p}: 해시가 다르다 (직접 수정). 기대 ${expected}, 실제 ${h}`);
      }
      for (const p of hashes.keys()) if (!actual.has(p)) errors.push(`core/${p}: 파일이 없다 (직접 삭제)`);
      if (errors.length > 0) errors.push("core/는 'node tools/ns.ts port'로만 바꾼다 (tech_stack 3장)");
    }
    results.push(resultOf('R2', 'core-hash core/ 직접 수정 감지', errors));
  }

  // R3 ----------------------------------------------------------------------
  {
    const errors: string[] = [];
    let forkVersion: string | undefined;
    try {
      const v = (JSON.parse(read(path.join(root, 'package.json'))) as { version?: unknown }).version;
      if (typeof v === 'string') forkVersion = v;
      else errors.push('package.json에 version이 없다');
    } catch (e) {
      errors.push(`package.json을 읽을 수 없다: ${(e as Error).message}`);
    }
    if (!lock) errors.push(`lock을 읽을 수 없다: ${lockError}`);
    if (!portedFrom) errors.push(`core/${PORTED_FROM}가 없다`);
    if (lock && portedFrom) {
      const h = parsePortedFromHeader(portedFrom);
      const pairs: [string, string | undefined, string][] = [
        ['커밋', h['커밋'], lock.upstream.commit],
        ['원본 버전', h['원본 버전'], lock.upstream.version],
        ['포크 버전', h['포크 버전'], lock.fork.version],
      ];
      for (const [label, inPf, inLock] of pairs) {
        if (inPf !== inLock) errors.push(`${label}: core/${PORTED_FROM} ${inPf ?? '(없음)'} != ${LOCK_PATH} ${inLock}`);
      }
      if (forkVersion !== undefined && forkVersion !== lock.fork.version) {
        errors.push(`포크 버전: package.json ${forkVersion} != ${LOCK_PATH} ${lock.fork.version}. 'node tools/ns.ts port'를 다시 실행한다`);
      }
    }
    results.push(resultOf('R3', 'lock-consistency lock·PORTED_FROM·package.json 일치', errors));
  }

  // R4 ----------------------------------------------------------------------
  const protocolFiles = filesUnder(path.join(root, 'protocol'), 'protocol/', (rel) => rel.endsWith('.md'));
  const templateFiles = filesUnder(path.join(root, 'templates'), 'templates/', (rel) => rel.endsWith('.md'));
  {
    const scanned: PortFile[] = [
      ...coreFiles.map((f) => ({ ...f, path: `core/${f.path}` })),
      ...(portedFrom !== undefined ? [{ path: `core/${PORTED_FROM}`, content: portedFrom }] : []),
      ...protocolFiles,
      ...templateFiles,
    ];
    const errors = scanTokens(scanned, forbiddenTokens).map((o) => `${o.file}:${o.line}:${o.col} [${o.token}] ${o.excerpt}`);
    results.push(resultOf('R4', 'forbidden-tokens 금지 토큰 (core/, protocol/, templates/)', errors));
  }

  // R5 ~ R7 -----------------------------------------------------------------
  results.push(resultOf('R5', 'frontmatter Agent Skills 규격', postcheckErrors(frontmatterCheck(), coreFiles)));
  {
    // 설치 시 {{NS_ROOT}} 아래에는 core/의 agents·skills와 protocol/이 놓인다
    const known = [...protocolFiles.map((f) => f.path)];
    const errors = [
      ...postcheckErrors(nsRootLinkCheck(known), coreFiles).map((e) => `core/${e}`),
      ...postcheckErrors(nsRootLinkCheck([...coreFiles.map((f) => f.path), ...known]), [...protocolFiles, ...templateFiles]),
    ];
    results.push(resultOf('R6', 'ns-root-links {{NS_ROOT}} 링크 실존', errors));
  }
  {
    let errors: string[];
    try {
      const ids = parseCapabilityIds(read(path.join(root, 'protocol', 'capabilities.md')));
      errors = postcheckErrors(invokeCheck(ids), coreFiles).map((e) => `core/${e}`);
    } catch (e) {
      errors = [`protocol/capabilities.md를 읽을 수 없다: ${(e as Error).message}`];
    }
    results.push(resultOf('R7', 'invoke-schema ns-invoke 블록 스키마', errors));
  }

  // R8 ----------------------------------------------------------------------
  results.push(checkHosts(root, [...coreFiles.map((f) => ({ ...f, path: `core/${f.path}` })), ...protocolFiles, ...templateFiles]));

  // R9 ----------------------------------------------------------------------
  results.push(
    resultOf(
      'R9',
      'no-deferred 금지 토큰 유예 목록 없음',
      fs.existsSync(path.join(root, DEFERRED_PATH)) ? [`${DEFERRED_PATH}가 있다. 유예 목록은 P2 Exit에서 삭제했다`] : [],
    ),
  );
  return results;
}

/** R8: 정본 문서의 설치 시점 변수 집합 + 모든 호스트 × 지원 수준 × 모드 렌더링과 사후 검사 */
function checkHosts(root: string, canonical: readonly PortFile[]): CheckResult {
  const id = 'R8';
  const name = 'hosts 호스트 어댑터와 설치 시점 변수';
  const errors: string[] = [];
  // templates/render/와 hosts/*/는 조각 전용 변수를 쓰므로 렌더링으로 검사한다
  for (const f of canonical) {
    if (f.path.startsWith('templates/render/')) continue;
    for (const m of f.content.matchAll(PLACEHOLDER_RE)) {
      if (!(INSTALL_VARS as readonly string[]).includes(m[1]!)) {
        const line = f.content.slice(0, m.index).split('\n').length;
        errors.push(`${f.path}:${line}: 허용 집합 밖의 설치 시점 변수 ${m[0]}`);
      }
    }
  }
  const hostsDir = path.join(root, 'hosts');
  if (!fs.existsSync(hostsDir)) return resultOf(id, name, [...errors, 'hosts/가 없다']);
  const src = repoSources(root);
  let renders = 0;
  for (const hostId of listHostIds(hostsDir)) {
    let host: HostConfig;
    try {
      host = loadHost(hostsDir, hostId, root);
    } catch (e) {
      if (e instanceof HostConfigError) {
        errors.push(e.message);
        continue;
      }
      throw e;
    }
    for (const level of LEVELS.filter((l) => levelRank(l) <= levelRank(host.maxLevel))) {
      for (const mode of ['stub', 'copy'] as InstallMode[]) {
        const label = `${hostId} ${level} ${mode}`;
        try {
          const r = renderTree(src, { host, level, mode });
          renders++;
          for (const e of postcheckTree(r.tree, host, r.installJson)) errors.push(`${label}: ${e}`);
        } catch (e) {
          errors.push(`${label}: 렌더링 실패: ${(e as Error).message.replace(/\n\s*/g, ' ')}`);
        }
      }
    }
  }
  if (renders === 0 && errors.length === 0) return skipped(id, name, '렌더링할 호스트가 없다');
  return resultOf(id, name, errors);
}
