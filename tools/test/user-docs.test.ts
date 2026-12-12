// 사용자 문서와 코드의 대조 (Phase 5 D4, D6, plan 2.2·2.5, validation V2.3·V2.4)
// - 문서의 `node tools/ns.ts <명령>`은 실제 명령·옵션이어야 한다
// - 문서의 `/ns-<이름>`은 노출 명령(port/commands.ts, extensions/registry.ts)이어야 한다
// - README·호스트 비교 표의 명령 대응표와 호스트 표는 port/commands.ts, hosts/*/host.json과 같아야 한다
// 대상 문서는 아래 목록에 이름으로 적는다. 목록에 있는데 파일이 없으면 실패한다(문서를 빼먹지 않게).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { EXTENSION_SKILLS } from '../../extensions/registry.ts';
import { ALIASES, COMMANDS } from '../../port/commands.ts';
import { main } from '../ns.ts';
import { checkNsCalls, nsCommandNames, parseHelp, stripCode, tableAfter, type CliSpec } from './doc-lint.ts';
import { REPO_ROOT } from './helpers.ts';

/** 명령·이름 검사 대상 (D4). 문서를 만드는 그룹에서 더한다 */
export const USER_DOCS = [
  'docs/upstream-sync.md',
  'docs/smoke/claude-code.md',
  'docs/smoke/pi.md',
  'docs/smoke/oh-my-pi.md',
  'docs/smoke/antigravity.md',
  'docs/hosts/README.md',
  'docs/hosts/claude-code.md',
  'docs/hosts/pi.md',
  'docs/hosts/oh-my-pi.md',
  'docs/tutorial/mini-novel-5ep.md',
  'docs/smell.md',
  'docs/upgrade.md',
  'README.md',
  'README_KO.md',
];

/** 명령 대응표(원본 명령 -> ns- 명령)를 가진 문서와 표 제목 (D6) */
export const COMMAND_TABLE_DOCS: { file: string; heading: RegExp }[] = [
  { file: 'README.md', heading: /Original commands/ },
  { file: 'README_KO.md', heading: /원본 명령과/ },
];

/** 확장 명령 표(원본에 없는 ns- 명령)를 가진 문서와 표 제목 (S5 Q2) */
export const EXTENSION_TABLE_DOCS: { file: string; heading: RegExp }[] = [
  { file: 'README.md', heading: /Extension commands/ },
  { file: 'README_KO.md', heading: /확장 명령/ },
];

/** 호스트 표를 가진 문서와 표 제목 (D6) */
export const HOST_TABLE_DOCS: { file: string; heading: RegExp }[] = [
  { file: 'docs/hosts/README.md', heading: /호스트 비교/ },
  { file: 'README.md', heading: /Supported hosts/ },
  { file: 'README_KO.md', heading: /지원 호스트/ },
];

async function cliSpec(): Promise<CliSpec> {
  let help = '';
  const code = await main(['--help'], { out: (s: string) => (help += s + '\n'), err: () => {} });
  assert.equal(code, 0);
  return parseHelp(help);
}

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

test('대상 문서가 모두 있다', () => {
  const all = [...USER_DOCS, ...COMMAND_TABLE_DOCS.map((x) => x.file), ...EXTENSION_TABLE_DOCS.map((x) => x.file), ...HOST_TABLE_DOCS.map((x) => x.file)];
  assert.deepEqual(all.filter((f) => !fs.existsSync(path.join(REPO_ROOT, f))), []);
});

test('도움말에서 명령과 옵션을 읽는다', async () => {
  const spec = await cliSpec();
  assert.deepEqual([...spec.commands.keys()].sort(), ['build', 'check', 'hosts', 'install', 'port', 'uninstall', 'update', 'upstream status', 'verify-project'].sort());
  assert.ok(spec.commands.get('install')!.has('switch-host'));
  assert.ok(spec.commands.get('verify-project')!.has('profile'));
  assert.ok(!spec.commands.get('update')!.has('host'));
});

test('문서의 ns 명령과 옵션은 CLI에 있다 (D4, V2.3)', async () => {
  const spec = await cliSpec();
  const bad: string[] = [];
  let calls = 0;
  for (const f of USER_DOCS) {
    const text = read(f);
    calls += (text.match(/tools\/ns\.ts/g) ?? []).length;
    for (const b of checkNsCalls(text, spec)) bad.push(`${f}:${b}`);
  }
  assert.deepEqual(bad, []);
  assert.ok(calls >= 10, `ns 호출 수: ${calls}`);
});

test('문서의 /ns-* 이름은 노출 명령이다 (D4, V2.3)', () => {
  // 노출 이름 검사(tools/lib/render/exposure.ts)와 같은 집합: core 명령, 별칭, 확장 스킬 (tech_stack 4장)
  const known = new Set<string>([...COMMANDS, ...ALIASES, ...EXTENSION_SKILLS]);
  const bad: string[] = [];
  for (const f of USER_DOCS) {
    for (const { line, name } of nsCommandNames(read(f))) if (!known.has(name)) bad.push(`${f}:${line} /ns-${name}`);
  }
  assert.deepEqual(bad, []);
});

// ---------------------------------------------------------------- 표 대조 (D6)

/** 명령 대응표: `/ns-<이름>` 셀이 있는 행마다 같은 행에 원본 `/<이름>`이 있어야 하고, 표 전체의 ns 명령 집합 == 노출 명령 */
export function commandTableProblems(rows: string[][]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of rows.slice(1)) {
    const ns = r.map(stripCode).find((c) => /^\/ns-[a-z-]+$/.test(c.split(/\s/)[0]!));
    if (!ns) continue;
    const name = ns.split(/\s/)[0]!.slice('/ns-'.length);
    seen.add(name);
    if (!r.some((c) => new RegExp(`(^|[\\s\`(])/${name}(?![\\w-])`).test(c))) out.push(`/ns-${name}: 원본 명령 /${name}이 같은 행에 없다`);
  }
  const want = [...COMMANDS, ...ALIASES];
  for (const n of want) if (!seen.has(n)) out.push(`/ns-${n} 행이 없다`);
  for (const n of seen) if (!(want as readonly string[]).includes(n)) out.push(`/ns-${n}는 노출 명령이 아니다`);
  return out;
}

/** 확장 명령 표: ns 명령 집합 == 확장 스킬, 원본 명령(`/<이름>`) 칸이 없다 */
export function extensionTableProblems(rows: string[][]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of rows.slice(1)) {
    const ns = r.map(stripCode).find((c) => /^\/ns-[a-z-]+$/.test(c.split(/\s/)[0]!));
    if (!ns) continue;
    const name = ns.split(/\s/)[0]!.slice('/ns-'.length);
    seen.add(name);
    if (r.some((c) => new RegExp(`(^|[\\s\`(])/${name}(?![\\w-])`).test(c))) out.push(`/ns-${name}: 원본 명령 칸이 있다(확장 명령은 원본에 없다)`);
  }
  for (const n of EXTENSION_SKILLS) if (!seen.has(n)) out.push(`/ns-${n} 행이 없다`);
  for (const n of seen) if (!(EXTENSION_SKILLS as readonly string[]).includes(n)) out.push(`/ns-${n}는 확장 명령이 아니다`);
  return out;
}

interface HostJson {
  id: string;
  tier: number;
  defaultLevel: string;
  maxLevel: string;
}

export function hostJsons(): HostJson[] {
  const dir = path.join(REPO_ROOT, 'hosts');
  return fs
    .readdirSync(dir)
    .filter((h) => fs.existsSync(path.join(dir, h, 'host.json')))
    .map((h) => JSON.parse(fs.readFileSync(path.join(dir, h, 'host.json'), 'utf8')) as HostJson);
}

/** 호스트 표: 머리 행의 열(등급/Tier, 기본/Default, 최대/Max)을 찾고, 호스트 ID(`pi` 등)가 든 행의 값을 host.json과 대조 */
export function hostTableProblems(rows: string[][], hosts: HostJson[]): string[] {
  const out: string[] = [];
  const head = rows[0]!.map((c) => c.toLowerCase());
  const col = (re: RegExp) => head.findIndex((c) => re.test(c));
  const ci = { tier: col(/등급|tier/), def: col(/기본|default/), max: col(/최대|max/) };
  for (const [k, v] of Object.entries(ci)) if (v < 0) out.push(`머리 행에 ${k} 열이 없다`);
  if (out.length > 0) return out;
  for (const h of hosts) {
    const row = rows.slice(1).find((r) => r.some((c) => new RegExp(`\`${h.id}\``).test(c)));
    if (!row) {
      out.push(`${h.id} 행이 없다`);
      continue;
    }
    if (!new RegExp(`Tier ${h.tier}\\b`).test(row[ci.tier]!)) out.push(`${h.id}: 등급 ${row[ci.tier]} != Tier ${h.tier}`);
    if (stripCode(row[ci.def]!) !== h.defaultLevel) out.push(`${h.id}: 기본 수준 ${row[ci.def]} != ${h.defaultLevel}`);
    if (stripCode(row[ci.max]!) !== h.maxLevel) out.push(`${h.id}: 최대 수준 ${row[ci.max]} != ${h.maxLevel}`);
  }
  return out;
}

test('README·호스트 비교 문서의 명령 대응표와 호스트 표가 코드와 같다 (D6, V2.4)', () => {
  const bad: string[] = [];
  for (const { file, heading } of COMMAND_TABLE_DOCS) {
    const rows = tableAfter(read(file), heading);
    if (!rows) bad.push(`${file}: 표를 찾지 못했다 (${heading})`);
    else for (const p of commandTableProblems(rows)) bad.push(`${file}: ${p}`);
  }
  for (const { file, heading } of EXTENSION_TABLE_DOCS) {
    const rows = tableAfter(read(file), heading);
    if (!rows) bad.push(`${file}: 표를 찾지 못했다 (${heading})`);
    else for (const p of extensionTableProblems(rows)) bad.push(`${file}: ${p}`);
  }
  for (const { file, heading } of HOST_TABLE_DOCS) {
    const rows = tableAfter(read(file), heading);
    if (!rows) bad.push(`${file}: 표를 찾지 못했다 (${heading})`);
    else for (const p of hostTableProblems(rows, hostJsons())) bad.push(`${file}: ${p}`);
  }
  assert.deepEqual(bad, []);
});

// ---------------------------------------------------------------- 위반 픽스처 (V2.3, V2.4)

test('위반 픽스처: 모르는 명령·옵션, 접두사 없는 이름, 표 누락·불일치를 잡는다', async () => {
  const spec = await cliSpec();
  const doc = [
    '```sh',
    'node tools/ns.ts install --host pi --target ~/novels/x   # 설치',
    'node "$NS/tools/ns.ts" check --target . --strict',
    'node tools/ns.ts deploy --host pi',
    'node tools/ns.ts update --target . --host pi',
    'node tools/ns.ts upstream status',
    '```',
    'node tools/ns.ts deploy (펜스 밖은 보지 않는다)',
  ].join('\n');
  assert.deepEqual(checkNsCalls(doc, spec), [
    '4: node tools/ns.ts deploy --host pi -> 모르는 명령 deploy',
    '5: node tools/ns.ts update --target . --host pi -> update에 없는 옵션 --host',
  ]);
  assert.deepEqual(
    nsCommandNames('`/ns-create EP001` /ns-publish `.pi/prompts/ns-create.md` /ns-<이름> /ns-').map((x) => x.name),
    ['create', 'publish'],
  );

  const full = [['원본', 'ns'], ...[...COMMANDS, ...ALIASES].map((n) => [`\`/${n}\``, `\`/ns-${n}\``])];
  assert.deepEqual(commandTableProblems(full), []);
  const missing = full.filter((r) => r[1] !== '`/ns-lint`');
  assert.deepEqual(commandTableProblems(missing), ['/ns-lint 행이 없다']);
  const wrong = full.map((r) => (r[1] === '`/ns-polish`' ? ['`/polsh`', r[1]!] : r));
  assert.deepEqual(commandTableProblems(wrong), ['/ns-polish: 원본 명령 /polish이 같은 행에 없다']);

  const hosts = hostJsons();
  const table = [['호스트', '등급', '기본 수준', '최대 수준'], ...hosts.map((h) => [`Pi (\`${h.id}\`)`, `Tier ${h.tier}`, `\`${h.defaultLevel}\``, h.maxLevel])];
  assert.deepEqual(hostTableProblems(table, hosts), []);
  const pi = hosts.find((h) => h.id === 'pi')!;
  const bad = table.map((r) => (r[0]!.includes('`pi`') ? [r[0]!, r[1]!, 'L2', r[3]!] : r));
  assert.deepEqual(hostTableProblems(bad, hosts), [`pi: 기본 수준 L2 != ${pi.defaultLevel}`]);
  assert.deepEqual(hostTableProblems(table.filter((r) => !r[0]!.includes('`generic`')), hosts), ['generic 행이 없다']);

  const ext = [['ns', '하는 일'], ...EXTENSION_SKILLS.map((n) => [`\`/ns-${n}\``, '설명'])];
  assert.deepEqual(extensionTableProblems(ext), []);
  assert.deepEqual(extensionTableProblems([ext[0]!]), EXTENSION_SKILLS.map((n) => `/ns-${n} 행이 없다`));
  assert.deepEqual(extensionTableProblems([...ext, ['`/ns-polish`', '윤문']]), ['/ns-polish는 확장 명령이 아니다']);
  assert.deepEqual(extensionTableProblems([['원본', 'ns'], ['`/smell`', '`/ns-smell`']]), ['/ns-smell: 원본 명령 칸이 있다(확장 명령은 원본에 없다)']);
});

// ---------------------------------------------------------------- 알려진 제약 이관 (Phase 5 D17, 부록 A, plan 4.6)

/** P4 결함 목록에서 사용자 문서로 옮긴 항목: ID -> 그 ID가 나와야 하는 문서 */
export const KNOWN_LIMITATIONS: Record<string, string[]> = {
  'P3-3': ['docs/hosts/pi.md'],
  'PL0-2': ['docs/hosts/pi.md'],
  'PL2-1': ['docs/hosts/pi.md'],
  'PL2-2': ['docs/hosts/pi.md'],
  'PL2-3': ['docs/hosts/pi.md'],
  'PL2-4': ['docs/hosts/pi.md'],
  'smoke 3.6 #5': ['docs/hosts/pi.md'],
  'smoke 3.6 #6': ['docs/hosts/pi.md'],
  'PL0-1': ['docs/hosts/pi.md'],
  'CC-2': ['docs/hosts/claude-code.md'],
  '1.6 #7': ['docs/hosts/claude-code.md'],
  '1.6 #6': ['docs/hosts/claude-code.md'],
  O1: ['docs/hosts/oh-my-pi.md'],
  'AG-1': ['docs/hosts/README.md'],
  'AG-2': ['docs/hosts/README.md'],
  A2: ['docs/hosts/README.md'],
  'R-10': ['docs/upstream-sync.md'],
  'R-11': ['docs/upstream-sync.md'],
  // S5-T02 (S4 K-3). K-1·K-2는 P3-3·PL0-2 행에 덧붙였고, K-4(SMK-2)는 사용자 문서에 싣지 않는다 (S5 D6)
  'SMK-1': ['docs/smell.md', 'docs/hosts/pi.md', 'docs/hosts/oh-my-pi.md'],
};

test('P4 알려진 제약이 배정된 문서에 모두 있다 (D17, V4.3)', () => {
  const bad: string[] = [];
  for (const [id, files] of Object.entries(KNOWN_LIMITATIONS)) {
    for (const f of files) if (!read(f).includes(id)) bad.push(`${f}: ${id}`);
  }
  assert.deepEqual(bad, []);
});
