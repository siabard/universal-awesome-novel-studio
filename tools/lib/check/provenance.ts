// 설치본 금지 토큰의 줄 출처 판정 (P4-T01, Phase 4 D4, tech_stack 4.7)
//
// 설치본의 금지 토큰은 그 줄이 호스트 조각(hosts/<h>/render/*.md, notes.md, mcp-install.md, capabilities.md,
// *.block.md)의 한 줄에서 왔을 때만 허용한다. 판정:
//   1. 조각 줄을 정규식으로 바꾼다. {{VAR}} 자리는 임의 문자열, 나머지는 글자 그대로. 앞뒤 공백은 무시한다
//      (조각이 목록 안에 들여 써서 들어가는 경우).
//   2. 설치본 줄이 어떤 조각 줄 패턴을 포함하고(조각이 템플릿 줄 안에 끼워 들어가는 경우가 있다, 예: LEVEL_NOTE), 토큰별 출현 수가 그 조각 줄의 글자 부분(자리표시자 밖)의
//      출현 수 이하이면 허용한다. 자리표시자 값(정본에서 온 문장)에 들어간 토큰은 허용하지 않는다.
//   3. 예외: {{HOST}} 자리에 들어간 host.json의 name(예: "Claude Code")은 허용한다. {{HOST}}가 있는 줄
//      (조각, templates/, protocol/) 패턴에 맞는 줄에서는 호스트 이름을 지운 뒤 다시 센다.
// 자리표시자만 있는 줄(예: "{{TASK}}")은 패턴으로 쓰지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { scanTokens, type ForbiddenTokenDef } from '../port/postcheck.ts';
import { unprefixedExtensionPattern } from '../render/extensions.ts';
import type { HostConfig } from '../render/hosts.ts';
import { PLACEHOLDER_RE, stripLeadingComment } from '../render/placeholders.ts';

interface FragmentLine {
  re: RegExp;
  /** 글자 부분의 토큰 ID별 출현 수 */
  tokens: Map<string, number>;
}

export interface LinePatterns {
  hostName: string;
  /** 토큰을 글자 부분에 가진 호스트 조각 줄 */
  fragment: FragmentLine[];
  /** {{HOST}}가 있는 줄 (조각, templates/, protocol/) */
  hostLines: RegExp[];
}

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** @param anchored 줄 전체가 맞아야 하는가 */
function toRegex(line: string, anchored: boolean): RegExp {
  const parts = line.trim().split(PLACEHOLDER_RE);
  // split은 캡처 그룹(변수 이름)을 홀수 위치에 넣는다
  const body = parts.map((p, i) => (i % 2 === 1 ? '.*' : escape(p))).join('');
  return new RegExp(anchored ? `^${body}$` : body);
}

/** 설치본 금지 토큰: port/forbidden-tokens.ts + 접두사 없는 확장 명령 (S1 Q5) */
export function installTokenRules(): ForbiddenTokenDef[] {
  const ext = unprefixedExtensionPattern();
  return [...forbiddenTokens, ...(ext ? [{ id: 'extension-unprefixed', pattern: ext, description: '접두사 없는 확장 명령. /ns-<name>을 쓴다' }] : [])];
}

function countTokens(text: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const o of scanTokens([{ path: '', content: text }], installTokenRules())) out.set(o.token, (out.get(o.token) ?? 0) + 1);
  return out;
}

function mdFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.md'))
    .map((f) => path.join(dir, f))
    .filter((f) => fs.statSync(f).isFile());
}

function fragmentFiles(root: string, host: HostConfig): string[] {
  const dir = path.join(root, 'hosts', host.id);
  const own = ['notes.md', 'mcp-install.md', 'capabilities.md', ...host.contextFiles.map((c) => `${c.replace(/\.md$/, '')}.block.md`)]
    .map((f) => path.join(dir, f))
    .filter((f) => fs.existsSync(f));
  return [...mdFiles(path.join(dir, 'render')), ...own];
}

export function hostLinePatterns(root: string, host: HostConfig): LinePatterns {
  const fragment: FragmentLine[] = [];
  const hostLines: RegExp[] = [];
  const addHostLines = (text: string) => {
    for (const l of text.split('\n')) if (l.includes('{{HOST}}')) hostLines.push(toRegex(l, true));
  };
  for (const f of fragmentFiles(root, host)) {
    const text = stripLeadingComment(fs.readFileSync(f, 'utf8'), f);
    addHostLines(text);
    for (const l of text.split('\n')) {
      const literal = l.replace(PLACEHOLDER_RE, '\u0000');
      if (literal.replace(/\u0000/g, '').trim() === '') continue;
      const tokens = countTokens(literal);
      if (tokens.size > 0) fragment.push({ re: toRegex(l, false), tokens });
    }
  }
  for (const d of ['templates', 'protocol']) for (const f of mdFiles(path.join(root, d))) addHostLines(fs.readFileSync(f, 'utf8'));
  return { hostName: host.name, fragment, hostLines };
}

/** 금지 토큰이 있는 설치본 줄 하나가 허용되는가 */
export function isAllowedLine(p: LinePatterns, line: string): boolean {
  let text = line.trim();
  if (p.hostLines.some((re) => re.test(text))) text = text.split(p.hostName).join('\u0000');
  const counts = countTokens(text);
  if (counts.size === 0) return true;
  return p.fragment.some((f) => f.re.test(text.replace(/\u0000/g, p.hostName)) && [...counts].every(([id, n]) => (f.tokens.get(id) ?? 0) >= n));
}
