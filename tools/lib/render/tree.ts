// 렌더링 트리 조립 (Phase 3 D1, D13 ~ D16)
//
// 정본(core/, protocol/, templates/)과 호스트 어댑터(hosts/<h>/)를 읽어 메모리 트리(경로 -> 내용)를 만든다.
// `ns build`는 이 트리를 출력 디렉토리에, `ns install`은 대상 디렉토리에 쓴다. 렌더러는 정본을 읽기만 한다.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ALIASES, COMMANDS, PREFIX } from '../../../port/commands.ts';
import { parseFrontmatter } from '../frontmatter.ts';
import { stableJson } from '../port/lock.ts';
import { compareStrings } from '../upstream.ts';
import { adapterFor } from './adapters.ts';
import { BLOCK_BEGIN, BLOCK_END } from './context-block.ts';
import { fillFragment, Fragments, type Fragment } from './fragments.ts';
import type { HostConfig, Level } from './hosts.ts';
import { RenderError, type InvokeContext } from './invoke.ts';
import { fill, NS_ROOT, stripLeadingComment, type InstallValues } from './placeholders.ts';
import { loadExtensions, REPO_REGISTRY, type ExtensionRegistry } from './extensions.ts';
import { renderSkill } from './skill.ts';

export type FileKind = 'managed' | 'block' | 'seed';
export type InstallMode = 'stub' | 'copy';

export interface TreeFile {
  content: string;
  kind: FileKind;
}

/** 경로(설치 대상 기준, `/` 구분) -> 파일 */
export type Tree = Map<string, TreeFile>;

export interface Sources {
  /** 메시지의 표시 경로 기준 (저장소 루트) */
  root: string;
  coreDir: string;
  protocolDir: string;
  templatesDir: string;
  hostsDir: string;
  lockFile: string;
  packageFile: string;
  /** 확장 정본 디렉토리 (ADR-0016). 없거나 디렉토리가 없으면 확장 없음 (S1 D8) */
  extensionsDir?: string;
  /** 확장 레지스트리. 기본값은 extensions/registry.ts */
  extensionRegistry?: ExtensionRegistry;
}

export function repoSources(root: string): Sources {
  return {
    root,
    coreDir: path.join(root, 'core'),
    protocolDir: path.join(root, 'protocol'),
    templatesDir: path.join(root, 'templates'),
    hostsDir: path.join(root, 'hosts'),
    lockFile: path.join(root, 'port', 'upstream.lock.json'),
    packageFile: path.join(root, 'package.json'),
    extensionsDir: path.join(root, 'extensions'),
    extensionRegistry: REPO_REGISTRY,
  };
}

export interface RenderOptions {
  host: HostConfig;
  level: Level;
  mode: InstallMode;
  model?: string;
  thinking?: string;
}

export interface RenderResult {
  tree: Tree;
  /** `.novel-studio/install.json` 내용 */
  installJson: string;
  /** 스킬 헤더에 넣은 스킬별 저하 알림 (검사·보고용) */
  notices: Record<string, 'L0' | 'L1' | undefined>;
}

export const INSTALL_JSON = `${NS_ROOT}/install.json`;
export const INSTALL_SCHEMA = 1;

const PROTOCOL_DOCS = ['blackboard.md', 'capabilities.md', 'capability-levels.md', 'invocation.md', 'research-fallback.md'];

export function sha256(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function rel(src: Sources, p: string): string {
  return path.relative(src.root, p).split(path.sep).join('/');
}

function readText(p: string): string {
  return fs.readFileSync(p, 'utf8');
}

/** dir 아래 파일 상대 경로 (사전순, `/` 구분) */
function walk(dir: string, prefix = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => compareStrings(a.name, b.name))) {
    const r = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), r));
    else if (e.isFile()) out.push(r);
  }
  return out;
}

export function hostFragments(src: Sources, hostId: string): Fragments {
  return new Fragments([
    { dir: path.join(src.hostsDir, hostId, 'render'), display: rel(src, path.join(src.hostsDir, hostId, 'render')) },
    { dir: path.join(src.templatesDir, 'render'), display: rel(src, path.join(src.templatesDir, 'render')) },
  ]);
}

/** 호스트 디렉토리의 조각 하나 (render/ 밖, 예: notes.md, mcp-install.md) */
function hostFile(src: Sources, hostId: string, name: string): Fragment | undefined {
  const p = path.join(src.hostsDir, hostId, name);
  if (!fs.existsSync(p)) return undefined;
  const file = rel(src, p);
  return { text: stripLeadingComment(readText(p), file).replace(/\n+$/, ''), file };
}

/** 설치 시점 변수 값 (D2) */
export function installValues(src: Sources, opts: RenderOptions, frags: Fragments): InstallValues {
  const base = { NS_ROOT, LEVEL: opts.level, HOST: opts.host.name };
  const levelNote = fillFragment(frags.get(`level-note-${opts.level}.md`), base);
  const notes = hostFile(src, opts.host.id, 'notes.md');
  if (!notes) throw new RenderError(`${rel(src, path.join(src.hostsDir, opts.host.id, 'notes.md'))}: 호스트 안내 파일이 없다 (D15)`);
  const mcp = hostFile(src, opts.host.id, 'mcp-install.md') ?? frags.get('mcp-install-generic.md');
  // protocol/capabilities.md 3장의 호스트 매핑 (Phase 4 Q8). 호스트 도구 이름은 hosts/<h>/에만 둔다
  const caps = hostFile(src, opts.host.id, 'capabilities.md') ?? frags.get('capabilities-generic.md');
  const v2 = { ...base, LEVEL_NOTE: levelNote };
  return {
    ...v2,
    HOST_NOTES: fill(notes.text, v2, notes.file),
    MCP_INSTALL_GUIDE: fill(mcp.text, v2, mcp.file),
    HOST_CAPABILITIES: fill(caps.text, v2, caps.file),
  };
}

export interface CommandEntry {
  /** 노출 이름 (ns-<name>) */
  exposed: string;
  /** 대상 스킬 (원본 이름) */
  skill: string;
  /** AGENTS.md 블록 표의 "하는 일" */
  summary: string;
  alias: boolean;
}

/**
 * AGENTS.md 블록 템플릿의 명령 표 (명령 10 + 확장 + 별칭 2). 표와 port/commands.ts·확장 레지스트리가 다르면 오류.
 * extensionSkills는 이번 렌더링에 들어가는 확장, registeredExtensions는 표에 있어도 되는 확장 이름(레지스트리)이다.
 */
export function commandTable(
  blockTemplate: string,
  extensionSkills: readonly string[] = [],
  registeredExtensions: readonly string[] = extensionSkills,
): CommandEntry[] {
  const rows = new Map<string, { skill: string; summary: string }>();
  for (const m of blockTemplate.matchAll(/^\| `\/(ns-[a-z-]+)` \| `([a-z-]+)` \| ([^|]+) \|/gm)) {
    rows.set(m[1]!, { skill: m[2]!, summary: m[3]!.trim() });
  }
  const names: { name: string; alias: boolean }[] = [
    ...COMMANDS.map((name) => ({ name, alias: false })),
    ...extensionSkills.map((name) => ({ name, alias: false })),
    ...ALIASES.map((name) => ({ name, alias: true })),
  ];
  const known = new Set([...COMMANDS, ...ALIASES, ...registeredExtensions].map((n) => `${PREFIX}${n}`));
  for (const exposed of rows.keys()) {
    if (!known.has(exposed)) throw new RenderError(`templates/AGENTS.block.md: 명령 표의 /${exposed}가 port/commands.ts에도 extensions/registry.ts에도 없다`);
  }
  return names.map(({ name, alias }) => {
    const exposed = `${PREFIX}${name}`;
    const row = rows.get(exposed);
    if (!row) throw new RenderError(`templates/AGENTS.block.md: 명령 표에 /${exposed}가 없다`);
    if (!alias && row.skill !== name) throw new RenderError(`templates/AGENTS.block.md: /${exposed}의 스킬이 ${name}가 아니다`);
    return { exposed, skill: row.skill, summary: row.summary, alias };
  });
}

function yamlQuote(s: string): string {
  return `"${s.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
}

/** frontmatter의 description 값 원문 (따옴표 포함, 원본 그대로, D13) */
function rawDescription(content: string, file: string): string {
  const fm = parseFrontmatter(content, file);
  const line = fm?.lines['description'];
  if (!fm || line === undefined) throw new RenderError(`${file}: frontmatter에 description이 없다`);
  const text = content.split('\n')[line - 1]!;
  return text.replace(/^description:[ \t]*/, '');
}

/** 복사 모드: frontmatter의 name만 노출 이름으로 바꾼다 (D13) */
function renameFrontmatter(content: string, name: string, exposed: string, file: string): string {
  const fm = parseFrontmatter(content, file);
  const line = fm?.lines['name'];
  if (!fm || line === undefined || fm.data['name'] !== name) throw new RenderError(`${file}: frontmatter name이 ${name}가 아니다`);
  const lines = content.split('\n');
  lines[line - 1] = `name: ${exposed}`;
  return lines.join('\n');
}

function withNewline(s: string): string {
  return s.endsWith('\n') ? s : `${s}\n`;
}

/** 렌더링 트리를 만든다 */
export function renderTree(src: Sources, opts: RenderOptions): RenderResult {
  const { host, level, mode } = opts;
  const frags = hostFragments(src, host.id);
  const install = installValues(src, opts, frags);
  const ctx: InvokeContext = { host, level, frags, install };
  if (opts.model !== undefined) ctx.model = opts.model;
  if (opts.thinking !== undefined) ctx.thinking = opts.thinking;
  const tree: Tree = new Map();
  const put = (p: string, content: string, kind: FileKind = 'managed') => {
    if (tree.has(p)) throw new RenderError(`렌더링 트리에 같은 경로가 두 번 나온다: ${p}`);
    tree.set(p, { content, kind });
  };
  const notices: RenderResult['notices'] = {};

  const ext = loadExtensions(src.extensionsDir, src.coreDir, src.extensionRegistry);

  // 1. 역할 정의: core 18개 + 확장. 변수 치환만 (D12, ADR-0016)
  const agentsDir = path.join(src.coreDir, 'agents');
  const agentSources: [string, string][] = walk(agentsDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f, path.join(agentsDir, f)]);
  for (const a of ext.agents) agentSources.push([`${a}.md`, path.join(ext.dir!, 'agents', `${a}.md`)]);
  for (const [f, p] of agentSources) {
    put(`${NS_ROOT}/agents/${f}`, fill(readText(p), install, rel(src, p)));
  }

  // 2. 스킬 본문과 references: core + 확장 (같은 렌더링 규칙)
  const skillsDir = path.join(src.coreDir, 'skills');
  const coreSkillNames = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(compareStrings);
  const skillDirOf = new Map<string, string>(coreSkillNames.map((n) => [n, path.join(skillsDir, n)]));
  for (const s of ext.skills) skillDirOf.set(s, path.join(ext.dir!, 'skills', s));
  const skillNames = [...coreSkillNames, ...ext.skills];
  const rendered = new Map<string, { content: string; description: string }>();
  for (const [name, dir] of skillDirOf) {
    for (const f of walk(dir)) {
      const p = path.join(dir, f);
      const display = rel(src, p);
      if (f === 'SKILL.md') {
        const r = renderSkill(readText(p), display, ctx);
        notices[name] = r.notice;
        rendered.set(name, { content: r.content, description: rawDescription(r.content, display) });
        put(`${NS_ROOT}/skills/${name}/SKILL.md`, r.content);
      } else {
        put(`${NS_ROOT}/skills/${name}/${f}`, fill(readText(p), install, display));
      }
    }
  }

  // 3. 프로토콜 5개 (D2, P2 Q10)
  for (const f of PROTOCOL_DOCS) {
    const p = path.join(src.protocolDir, f);
    put(`${NS_ROOT}/protocol/${f}`, fill(readText(p), install, rel(src, p)));
  }

  // 4. 호스트 디렉토리: 스킬 스텁, 별칭 스킬, 명령 파일 (D13, D14, Q5)
  const blockTemplatePath = path.join(src.templatesDir, 'AGENTS.block.md');
  const blockTemplate = readText(blockTemplatePath);
  const table = commandTable(blockTemplate, ext.skills, (src.extensionRegistry ?? REPO_REGISTRY).skills);
  const prefixNote = fillFragment(frags.get('prefix-note.md'), install);
  const argsLineFor = (token: string | null) => (token ? fillFragment(frags.get('args.md'), { ...install, ARGS_TOKEN: token }) : '');
  const argsLine = argsLineFor(host.argsToken);
  const skillArgsLine = argsLineFor(host.skillArgsToken);
  for (const name of skillNames) {
    const exposed = `${PREFIX}${name}`;
    const r = rendered.get(name)!;
    const p = `${host.skillsDir}/${exposed}/SKILL.md`;
    if (mode === 'copy') {
      put(p, renameFrontmatter(r.content, name, exposed, `${NS_ROOT}/skills/${name}/SKILL.md`));
    } else {
      const stub = fillFragment(frags.get('skill-stub.md'), {
        ...install,
        EXPOSED_NAME: exposed,
        DESCRIPTION: r.description,
        SKILL: name,
        ARGS_LINE: skillArgsLine,
        PREFIX_NOTE: prefixNote,
      });
      put(p, withNewline(stub));
    }
  }
  for (const c of table) {
    const target = table.find((t) => !t.alias && t.skill === c.skill)!;
    if (c.alias && host.commands.aliasSkills) {
      const stub = fillFragment(frags.get('alias-stub.md'), {
        ...install,
        EXPOSED_NAME: c.exposed,
        TARGET_EXPOSED: target.exposed,
        SKILL: c.skill,
        ARGS_LINE: skillArgsLine,
        PREFIX_NOTE: prefixNote,
      });
      put(`${host.skillsDir}/${c.exposed}/SKILL.md`, withNewline(stub));
    }
    const wantFile = host.commands.files === 'all' || (host.commands.files === 'aliases' && c.alias);
    if (wantFile && host.commands.filesDir) {
      const aliasLine = c.alias ? fillFragment(frags.get('command-alias.md'), { ...install, TARGET_EXPOSED: target.exposed }) : '';
      const cmd = fillFragment(frags.get('command.md'), {
        ...install,
        DESCRIPTION: yamlQuote(c.summary),
        SKILL: c.skill,
        ALIAS_LINE: aliasLine,
        ARGS_LINE: argsLine,
        PREFIX_NOTE: prefixNote,
      });
      put(`${host.commands.filesDir}/${c.exposed}.md`, withNewline(cmd));
    }
  }

  // 5. 컨텍스트 파일 블록 (D15). AGENTS.md는 공통 템플릿, 그 밖은 hosts/<h>/<이름>.block.md
  for (const cf of host.contextFiles) {
    const tp =
      cf === 'AGENTS.md' ? blockTemplatePath : path.join(src.hostsDir, host.id, `${cf.replace(/\.md$/, '')}.block.md`);
    if (!fs.existsSync(tp)) throw new RenderError(`${rel(src, tp)}: 컨텍스트 파일 블록 템플릿이 없다 (D15)`);
    const block = fill(readText(tp), install, rel(src, tp));
    if (!block.startsWith(`${BLOCK_BEGIN}\n`) || !block.endsWith(`${BLOCK_END}\n`)) {
      throw new RenderError(`${rel(src, tp)}: 블록 템플릿은 마커로 시작하고 끝나야 한다`);
    }
    put(cf, block, 'block');
  }

  // 6. 집필 규칙 seed (ADR-0007, ADR-0013). 설치기가 생성 조건을 따진다
  const wr = path.join(src.templatesDir, 'WRITING_RULES.md');
  put('WRITING_RULES.md', fill(readText(wr), install, rel(src, wr)), 'seed');

  // 7. 호스트 어댑터가 더하는 파일 (역할 정의를 호스트에 등록하는 자리는 없다, D12)
  for (const [p, f] of Object.entries(adapterFor(host.id).extraFiles?.({ host, level, mode, install }) ?? {})) {
    put(p, f.content, f.kind);
  }

  const sorted: Tree = new Map([...tree.entries()].sort((a, b) => compareStrings(a[0], b[0])));
  return { tree: sorted, installJson: installJson(src, opts, sorted), notices };
}

export interface FileRecord {
  kind: FileKind;
  sha256: string;
}

/** 트리의 파일 기록 (경로 사전순). block은 블록 내용, 그 밖은 파일 내용의 해시다 */
export function treeRecords(tree: Tree): Record<string, FileRecord> {
  const files: Record<string, FileRecord> = {};
  for (const [p, f] of tree) files[p] = { kind: f.kind, sha256: sha256(f.content) };
  return files;
}

/** install.json (D16). 설치 시각은 기록하지 않는다 */
export function installJson(src: Sources, opts: RenderOptions, tree: Tree): string {
  return installJsonFor(src, opts, treeRecords(tree));
}

/** 파일 기록을 받아 install.json을 만든다 (설치기가 실제로 쓴 기록을 넘긴다) */
export function installJsonFor(src: Sources, opts: RenderOptions, files: Record<string, FileRecord>): string {
  const lock = JSON.parse(readText(src.lockFile)) as { upstream?: { version?: unknown; commit?: unknown } };
  const pkg = JSON.parse(readText(src.packageFile)) as { version?: unknown };
  const u = lock.upstream;
  if (!u || typeof u.version !== 'string' || typeof u.commit !== 'string') {
    throw new RenderError(`${rel(src, src.lockFile)}: upstream.version, upstream.commit이 없다`);
  }
  if (typeof pkg.version !== 'string') throw new RenderError(`${rel(src, src.packageFile)}: version이 없다`);
  const data: Record<string, unknown> = {
    schema: INSTALL_SCHEMA,
    host: opts.host.id,
    level: opts.level,
    mode: opts.mode,
    upstream: { version: u.version, commit: u.commit },
    fork: { version: pkg.version },
    files,
  };
  if (opts.host.childModelOptions) {
    if (opts.model !== undefined) data['model'] = opts.model;
    if (opts.thinking !== undefined) data['thinking'] = opts.thinking;
  }
  return stableJson(data);
}
