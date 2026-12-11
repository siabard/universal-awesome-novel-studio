// ns check 설치 모드 (P4-T01, Phase 4 D3 ~ D5)
//
// I1 install-record     install.json 스키마, 알려진 호스트·수준, 저장소와 같은 버전인지(다르면 경고, D5)
// I2 files              기록된 파일이 모두 있음. 해시가 다른 managed·block은 사용자 수정(경고, --strict면 실패)
// I3 exposure           노출 이름 (render/exposure.ts의 checkExposure). 설치되지 않은 확장은 경고 (S1 Q6)
// I4 placeholders       설치 시점 자리표시자 0건 (postcheckTree)
// I5 invoke-markers     렌더링되지 않은 ns-invoke 펜스 0건(postcheckTree), 표지 주석 짝, 역할 작업 지시의 첫 문단,
//                       저장소와 버전이 같으면 스킬별 그룹 목록이 정본(core/, extensions/)과 같음
// I6 forbidden-tokens   줄 출처 허용 기준 (D4), 접두사 없는 확장 명령 포함. 버전이 다르면 SKIP (D5)
// I7 context-blocks     컨텍스트 파일 마커 블록이 한 쌍
// I8 host-registration  호스트 에이전트 등록 경로·--append-system-prompt 없음 (postcheckTree)
//
// 대상은 install.json에 기록된 파일뿐이다. 블록 파일은 블록 안만, seed(WRITING_RULES.md)는 사용자 파일이라 내용을 보지 않는다.
// 쓰지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { CheckError, UsageError } from '../cli.ts';
import { findInvokeBlocks, parseInvoke } from '../invoke.ts';
import { LOCK_PATH, readLock } from '../port/lock.ts';
import { scanTokens } from '../port/postcheck.ts';
import { BlockError, findBlock } from '../render/context-block.ts';
import { checkExposure, installedExtensions, postcheckTree } from '../render/exposure.ts';
import { REPO_REGISTRY } from '../render/extensions.ts';
import { HostConfigError, levelRank, listHostIds, loadHost, type HostConfig } from '../render/hosts.ts';
import { INSTALL_JSON, sha256, type Tree } from '../render/tree.ts';
import { readRecord, recordPath, type InstallRecord } from '../install/record.ts';
import { hostLinePatterns, installTokenRules, isAllowedLine, type LinePatterns } from './provenance.ts';
import { resultOf, skipped, type CheckResult } from './result.ts';

export interface TargetCheckOptions {
  /** 저장소 루트 (hosts/, core/, templates/, protocol/, port/upstream.lock.json, package.json) */
  root: string;
  target: string;
  strict: boolean;
}

const OPEN_RE = /^<!-- ns-invoke group=(\S+) mode=(\S+) level=(\S+) -->$/;
const CLOSE = '<!-- /ns-invoke -->';
const ROLE_HEADING_RE = /^\*\*역할 \d+\. `([a-z0-9-]+)`\*\*/;

interface Installed {
  /** 기록 경로 -> 검사할 내용 (block은 블록 구간, seed는 제외) */
  files: Map<string, string>;
}

function readIf(p: string): string | undefined {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw e;
  }
}

export function runTargetChecks(opts: TargetCheckOptions): CheckResult[] {
  const { root, target } = opts;
  if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) throw new UsageError(`설치 디렉토리가 없다: ${target}`);
  if (!fs.existsSync(recordPath(target))) {
    throw new UsageError(`${INSTALL_JSON}이 없다: ${target}. 'node tools/ns.ts install'로 설치한 디렉토리를 지정한다`);
  }
  const results: CheckResult[] = [];

  // I1 ----------------------------------------------------------------------
  let record: InstallRecord | undefined;
  let host: HostConfig | undefined;
  let sameVersion = false;
  {
    const errors: string[] = [];
    const warnings: string[] = [];
    try {
      record = readRecord(target);
    } catch (e) {
      if (!(e instanceof CheckError)) throw e;
      errors.push(e.message, ...e.details);
    }
    if (record) {
      const hostsDir = path.join(root, 'hosts');
      if (!listHostIds(hostsDir).includes(record.host)) errors.push(`모르는 호스트: ${record.host}`);
      else {
        try {
          host = loadHost(hostsDir, record.host, root);
        } catch (e) {
          if (!(e instanceof HostConfigError)) throw e;
          errors.push(e.message);
        }
      }
      if (host && levelRank(record.level) > levelRank(host.maxLevel)) {
        errors.push(`level ${record.level}이 ${host.id}의 최대 수준 ${host.maxLevel}보다 높다`);
      }
      const lock = readLock(path.join(root, LOCK_PATH));
      const pkg = (JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version?: string }).version;
      sameVersion = lock !== undefined && record.upstream?.commit === lock.upstream.commit && record.fork?.version === pkg;
      if (!sameVersion) {
        warnings.push(
          `설치본의 버전(원본 ${record.upstream?.commit ?? '?'}, 포크 ${record.fork?.version ?? '?'})이 저장소(원본 ${lock?.upstream.commit ?? '?'}, 포크 ${pkg ?? '?'})와 다르다. 정본 대조 항목은 건너뛴다 (D5). 'node tools/ns.ts update --target ...'로 갱신할 수 있다`,
        );
      }
    }
    results.push(resultOf('I1', 'install-record 설치 기록', errors, warnings));
  }
  if (!record || !host) {
    for (const [id, name] of [
      ['I2', 'files 기록된 파일'],
      ['I3', 'exposure 노출 이름'],
      ['I4', 'placeholders 설치 시점 자리표시자'],
      ['I5', 'invoke-markers 호출 블록 표지'],
      ['I6', 'forbidden-tokens 금지 토큰 (줄 출처)'],
      ['I7', 'context-blocks 컨텍스트 파일 블록'],
      ['I8', 'host-registration 호스트 에이전트 등록 없음'],
    ] as const) {
      results.push(skipped(id, name, 'I1이 실패해 검사할 수 없다'));
    }
    return results;
  }

  // I2, I7: 파일 읽기 -------------------------------------------------------
  const installed: Installed = { files: new Map() };
  {
    const errors: string[] = [];
    const modified: string[] = [];
    const blockErrors: string[] = [];
    const seedNotes: string[] = [];
    for (const [p, rec] of Object.entries(record.files).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
      const content = readIf(path.join(target, ...p.split('/')));
      if (content === undefined) {
        if (rec.kind === 'seed') seedNotes.push(`${p}: 없다 (집필 규칙 seed, 스킬은 CLAUDE.md로 폴백한다)`);
        else errors.push(`${p}: 기록된 파일이 없다. 'node tools/ns.ts update --target ...'로 다시 만든다`);
        continue;
      }
      if (rec.kind === 'seed') continue;
      if (rec.kind === 'block') {
        let span;
        try {
          span = findBlock(content, p);
        } catch (e) {
          if (!(e instanceof BlockError)) throw e;
          blockErrors.push(e.message);
          continue;
        }
        if (!span) {
          blockErrors.push(`${p}: novel-studio 마커 블록이 없다`);
          continue;
        }
        if (sha256(span.text) !== rec.sha256) modified.push(`${p}: 마커 블록 안이 설치 때와 다르다 (사용자 수정, 블록은 update 때 덮어쓴다)`);
        installed.files.set(p, span.text);
        continue;
      }
      if (sha256(content) !== rec.sha256) modified.push(`${p}: 설치 때와 내용이 다르다 (사용자 수정)`);
      installed.files.set(p, content);
    }
    const warn = [...(opts.strict ? [] : modified), ...seedNotes];
    results.push(resultOf('I2', 'files 기록된 파일', [...errors, ...(opts.strict ? modified : [])], warn));
    results.push(resultOf('I7', 'context-blocks 컨텍스트 파일 블록', blockErrors));
  }

  // I3, I4, I8: 렌더러 사후 검사 재사용 ------------------------------------
  const tree: Tree = new Map([...installed.files].map(([p, c]) => [p, { content: c, kind: record.files[p]!.kind }]));
  const exposure = checkExposure(tree, host);
  const exposureSet = new Set(exposure);
  const installJsonText = fs.readFileSync(recordPath(target), 'utf8');
  const post = postcheckTree(tree, host, installJsonText).filter((m) => !exposureSet.has(m));
  const placeholders = post.filter((m) => m.startsWith('남은 설치 시점 변수'));
  const unrendered = post.filter((m) => m.includes('렌더링되지 않은 ns-invoke 펜스'));
  const registration = post.filter((m) => !placeholders.includes(m) && !unrendered.includes(m));
  // 기록 밖이라도 하네스가 쓰는 이름으로 호스트 에이전트 등록 파일이 있으면 알린다
  for (const dir of ['.claude/agents', '.pi/agents', '.omp/agents', '.agent/agents', '.agents/agents']) {
    const d = path.join(target, ...dir.split('/'));
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.startsWith('ns-')) registration.push(`${dir}/${f}: 호스트 에이전트 등록 파일은 만들지 않는다 (ADR-0014)`);
  }
  const installedExt = installedExtensions(tree);
  const missingExt = REPO_REGISTRY.skills
    .filter((s) => !installedExt.includes(s))
    .map((s) => `확장 ${s}가 설치되어 있지 않다 (확장 이전 설치본). 'node tools/ns.ts update --target ...'로 더한다`);
  results.push(resultOf('I3', 'exposure 노출 이름', exposure, missingExt));
  results.push(resultOf('I4', 'placeholders 설치 시점 자리표시자', placeholders));

  // I5 ----------------------------------------------------------------------
  {
    const errors = [...unrendered];
    const warnings: string[] = [];
    for (const [p, content] of installed.files) {
      if (!p.endsWith('.md')) continue;
      errors.push(...checkMarkers(p, content, record.level));
    }
    if (sameVersion) errors.push(...compareGroups(root, installed.files));
    else warnings.push('버전이 달라 스킬별 그룹 목록을 정본과 대조하지 않았다 (D5)');
    results.push(resultOf('I5', 'invoke-markers 호출 블록 표지', errors, warnings));
  }

  // I6 ----------------------------------------------------------------------
  if (!sameVersion) results.push(skipped('I6', 'forbidden-tokens 금지 토큰 (줄 출처)', '설치본과 저장소의 버전이 달라 호스트 조각과 대조할 수 없다 (D5)'));
  else results.push(resultOf('I6', 'forbidden-tokens 금지 토큰 (줄 출처)', checkTokens(hostLinePatterns(root, host), installed.files)));

  results.push(resultOf('I8', 'host-registration 호스트 에이전트 등록 없음', registration));
  return results;
}

/** 표지 주석 짝, 수준, 역할 작업 지시의 첫 문단 (I5) */
export function checkMarkers(file: string, content: string, level: string): string[] {
  const errors: string[] = [];
  const lines = content.split('\n');
  let open: { group: string; line: number } | undefined;
  let pendingRole: { role: string; line: number } | undefined;
  let inFence: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    const n = i + 1;
    const fenceMatch = /^[ \t]*(`{3,}|~{3,})/.exec(l);
    if (inFence) {
      if (fenceMatch && fenceMatch[1]![0] === inFence[0] && fenceMatch[1]!.length >= inFence.length && l.trim() === fenceMatch[1]) inFence = undefined;
      continue;
    }
    if (fenceMatch) {
      inFence = fenceMatch[1]!;
      if (pendingRole) {
        const first = lines[i + 1] ?? '';
        const expected = new RegExp(`^\\[역할 정의\\] .*\\.novel-studio/agents/${pendingRole.role}\\.md`);
        if (!expected.test(first)) {
          errors.push(`${file}:${n + 1}: 역할 ${pendingRole.role}(줄 ${pendingRole.line})의 작업 지시가 역할 정의 문단으로 시작하지 않는다`);
        }
        pendingRole = undefined;
      }
      continue;
    }
    const m = OPEN_RE.exec(l);
    if (m) {
      if (open) errors.push(`${file}:${n}: 표지 주석이 닫히기 전에 다시 열렸다 (줄 ${open.line}의 ${open.group})`);
      if (m[3] !== level) errors.push(`${file}:${n}: 표지 주석의 level=${m[3]}이 설치 수준 ${level}과 다르다`);
      open = { group: m[1]!, line: n };
      continue;
    }
    if (l === CLOSE) {
      if (!open) errors.push(`${file}:${n}: 여는 표지 주석 없이 닫는 표지 주석이 있다`);
      if (pendingRole) errors.push(`${file}:${pendingRole.line}: 역할 ${pendingRole.role}의 작업 지시 펜스가 없다`);
      open = undefined;
      pendingRole = undefined;
      continue;
    }
    const r = ROLE_HEADING_RE.exec(l);
    if (r && open) pendingRole = { role: r[1]!, line: n };
  }
  if (open) errors.push(`${file}:${open.line}: 표지 주석(${open.group})이 닫히지 않았다`);
  return errors;
}

/** 저장소 정본(core/skills/<s>/SKILL.md, extensions/skills/<s>/SKILL.md)의 그룹 목록과 설치본 스킬 본문의 표지 목록이 같은지 (I5) */
function compareGroups(root: string, files: ReadonlyMap<string, string>): string[] {
  const errors: string[] = [];
  const skillsDir = path.join(root, 'core', 'skills');
  const sources: [string, string][] = fs.readdirSync(skillsDir).sort().map((s) => [s, path.join(skillsDir, s, 'SKILL.md')]);
  for (const s of REPO_REGISTRY.skills) sources.push([s, path.join(root, 'extensions', 'skills', s, 'SKILL.md')]);
  for (const [skill, sourcePath] of sources) {
    const core = readIf(sourcePath);
    if (core === undefined) continue;
    const expected = findInvokeBlocks(core).map((b) => {
      const block = parseInvoke(b.body, b.line + 1);
      return `${block.group} ${block.roles.map((r) => r.role).join(',')}`;
    });
    const p = `.novel-studio/skills/${skill}/SKILL.md`;
    const content = files.get(p);
    if (content === undefined) continue; // I2가 보고한다
    const actual: string[] = [];
    let current: { group: string; roles: string[] } | undefined;
    for (const l of content.split('\n')) {
      const m = OPEN_RE.exec(l);
      if (m) current = { group: m[1]!, roles: [] };
      else if (l === CLOSE && current) {
        actual.push(`${current.group} ${current.roles.join(',')}`);
        current = undefined;
      } else if (current) {
        const r = ROLE_HEADING_RE.exec(l);
        if (r) current.roles.push(r[1]!);
      }
    }
    if (expected.join('\n') !== actual.join('\n')) {
      errors.push(`${p}: 호출 블록이 정본과 다르다. 정본 [${expected.join(' / ')}], 설치본 [${actual.join(' / ')}]`);
    }
  }
  return errors;
}

/** 줄 출처 기준 금지 토큰 (I6, D4). 접두사 없는 확장 명령(S1 Q5)도 같은 기준으로 본다 */
function checkTokens(patterns: LinePatterns, files: ReadonlyMap<string, string>): string[] {
  const errors: string[] = [];
  const rules = installTokenRules();
  for (const [p, content] of files) {
    const occ = scanTokens([{ path: p, content }], rules);
    if (occ.length === 0) continue;
    const lines = content.split('\n');
    const byLine = new Map<number, typeof occ>();
    for (const o of occ) byLine.set(o.line, [...(byLine.get(o.line) ?? []), o]);
    for (const [n, list] of byLine) {
      if (isAllowedLine(patterns, lines[n - 1]!)) continue;
      for (const o of list) errors.push(`${p}:${o.line}:${o.col} [${o.token}] ${o.excerpt}`);
    }
  }
  return errors;
}
