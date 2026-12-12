// ns hosts (P3-T01, Phase 3 D26): host.json을 읽어 지원 호스트를 표로 출력한다

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { EXTENSION_SKILLS } from '../../../extensions/registry.ts';
import { ALIASES, COMMANDS } from '../../../port/commands.ts';
import { CheckError, EXIT_OK, type CommandContext, type ExitCode } from '../cli.ts';
import { HostConfigError, loadHosts, type HostConfig } from '../render/hosts.ts';

/** extensionCount: 설치되는 확장 명령 수 (extensions/가 없는 사본은 0, S1 D8) */
export function commandSummary(h: HostConfig, extensionCount: number): string {
  const c = h.commands;
  const parts: string[] = [];
  if (c.skillNames) parts.push('스킬 이름');
  if (c.files === 'all') parts.push(`명령 파일 ${c.filesDir}/ (${COMMANDS.length + ALIASES.length + extensionCount}개)`);
  if (c.files === 'aliases') parts.push(`별칭 명령 파일 ${c.filesDir}/ (2개)`);
  if (c.aliasSkills) parts.push('별칭 스킬 2개');
  return parts.length > 0 ? parts.join(' + ') : '없음 (자연어로 스킬 실행 요청)';
}

/** 표시 폭: 한글 음절은 두 칸 */
function width(s: string): number {
  let w = 0;
  for (const ch of s) w += /[가-힯]/.test(ch) ? 2 : 1;
  return w;
}

function pad(s: string, w: number): string {
  return s + ' '.repeat(Math.max(0, w - width(s)));
}

export async function run({ args, io, root }: CommandContext): Promise<ExitCode> {
  parseArgs({ args, options: {}, strict: true, allowPositionals: false });
  let hosts: HostConfig[];
  try {
    hosts = loadHosts(path.join(root, 'hosts'));
  } catch (e) {
    if (e instanceof HostConfigError) throw new CheckError('host.json 오류', [e.message]);
    throw e;
  }
  const extensionCount = fs.existsSync(path.join(root, 'extensions')) ? EXTENSION_SKILLS.length : 0;
  const header = ['호스트', '이름', '등급', '기본', '최대', '스킬 위치', '명령'];
  const rows = hosts.map((h) => [
    h.id,
    h.name,
    `Tier ${h.tier}`,
    h.defaultLevel,
    h.maxLevel,
    `${h.skillsDir}/`,
    commandSummary(h, extensionCount),
  ]);
  const widths = header.map((_, i) => Math.max(...[header, ...rows].map((r) => width(r[i]!))));
  const line = (r: string[]) => r.map((c, i) => (i === r.length - 1 ? c : pad(c, widths[i]!))).join('  ');
  io.out(line(header));
  for (const r of rows) io.out(line(r));
  for (const h of hosts) if (h.levelReason) io.out(`- ${h.id}: ${h.levelReason}`);
  return EXIT_OK;
}
