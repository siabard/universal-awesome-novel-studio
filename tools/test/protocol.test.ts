// 프로토콜 문서 정적 검사 (Phase 2 D17, plan 3.2)
// - 프로토콜 문서에는 금지 토큰이 없어야 한다 (capabilities.md 포함. 호스트 매핑은 hosts/<h>/capabilities.md, Phase 4 Q8)
// - 보강 토큰(D16-2)은 port/forbidden-tokens.ts에 모두 들어 있어 금지 토큰 검사에 포함된다
// - 상대 링크와 제목 앵커가 실존한다
// - invocation.md의 예시 ns-invoke 블록은 모두 파싱되고 스키마 검사를 통과한다 (V6.7)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { forbiddenTokens } from '../../port/forbidden-tokens.ts';
import { findInvokeBlocks, parseCapabilityIds, parseInvoke, validateInvoke } from '../lib/invoke.ts';
import { scanTokens } from '../lib/port/postcheck.ts';
import { INSTALL_VARS } from '../lib/render/placeholders.ts';
import { REPO_ROOT } from './helpers.ts';

const PROTOCOL = path.join(REPO_ROOT, 'protocol');

/** 호스트 중립이어야 하는 프로토콜 문서 (D17, Phase 4 Q8: capabilities.md 포함) */
const NEUTRAL_DOCS = ['capabilities.md', 'capability-levels.md', 'invocation.md', 'blackboard.md', 'research-fallback.md'];

const read = (name: string) => fs.readFileSync(path.join(PROTOCOL, name), 'utf8');

for (const name of NEUTRAL_DOCS) {
  test(`${name}: 금지 토큰 0건 (D17)`, () => {
    const found = scanTokens([{ path: `protocol/${name}`, content: read(name) }], forbiddenTokens);
    assert.deepEqual(
      found.map((o) => `${o.token} ${o.line}:${o.col}`),
      [],
    );
  });

  test(`${name}: 그림문자 없음 (C3)`, () => {
    const lines = read(name).split('\n');
    const bad = lines.flatMap((l, i) => (/\p{Extended_Pictographic}/u.test(l) ? [i + 1] : []));
    assert.deepEqual(bad, []);
  });
}

/** GitHub 방식 제목 앵커: 소문자, 문자·숫자·공백·하이픈·밑줄 외 제거, 공백 -> 하이픈 */
function slug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M} _-]/gu, '')
    .replace(/ /g, '-');
}

function anchors(content: string): Set<string> {
  const out = new Set<string>();
  let fence: string | null = null;
  for (const line of content.split('\n')) {
    const m = /^(`{3,}|~{3,})/.exec(line);
    if (m) {
      const marker = m[1]!;
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const h = /^#{1,6} (.+)$/.exec(line);
    if (h) out.add(slug(h[1]!));
  }
  return out;
}

test('프로토콜 문서: 상대 링크와 앵커가 실존한다 (C2)', () => {
  const problems: string[] = [];
  let checked = 0;
  for (const name of fs.readdirSync(PROTOCOL).filter((n) => n.endsWith('.md'))) {
    const content = read(name);
    for (const m of content.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1]!;
      if (/^[a-z]+:/.test(target)) continue;
      checked++;
      const [file, anchor] = target.split('#') as [string, string | undefined];
      const targetPath = file === '' ? path.join(PROTOCOL, name) : path.resolve(PROTOCOL, file);
      if (!fs.existsSync(targetPath)) {
        problems.push(`${name}: 없는 파일 ${target}`);
        continue;
      }
      if (anchor !== undefined && !anchors(fs.readFileSync(targetPath, 'utf8')).has(anchor)) {
        problems.push(`${name}: 없는 앵커 ${target}`);
      }
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 20, `검사한 링크 수가 너무 적다: ${checked}`);
});

test('invocation.md: 예시 ns-invoke 블록이 모두 파싱되고 스키마 검사를 통과한다 (V6.7)', () => {
  const doc = read('invocation.md');
  const found = findInvokeBlocks(doc);
  assert.ok(found.length >= 8, `예시 블록 수: ${found.length}`);
  const capabilityIds = parseCapabilityIds(read('capabilities.md'));
  const roleExists = (r: string) => fs.existsSync(path.join(REPO_ROOT, 'core', 'agents', `${r}.md`));
  const forms = new Set<string>();
  for (const b of found) {
    const block = parseInvoke(b.body, b.line + 1);
    assert.deepEqual(validateInvoke(block, { roleExists, capabilityIds }), [], `invocation.md:${b.line}`);
    for (const r of block.roles) forms.add(r.brief !== undefined ? 'brief' : 'prompt');
    if (b.fence === '````') forms.add('4-backtick');
  }
  assert.deepEqual([...forms].sort(), ['4-backtick', 'brief', 'prompt']);
});

test('research-fallback.md: MCP 안내는 자리표시자 하나뿐이고 호스트별 안내 파일 4개가 있다 (V10.5)', () => {
  const doc = read('research-fallback.md');
  assert.deepEqual([...doc.matchAll(/\{\{([A-Z_]+)\}\}/g)].map((m) => m[1]), ['MCP_INSTALL_GUIDE']);
  for (const host of ['claude-code', 'pi', 'oh-my-pi', 'antigravity']) {
    const p = path.join(REPO_ROOT, 'hosts', host, 'mcp-install.md');
    assert.ok(fs.existsSync(p), p);
    assert.doesNotMatch(fs.readFileSync(p, 'utf8'), /\p{Extended_Pictographic}/u, p);
  }
});

test('프로토콜 문서의 이중 중괄호는 허용 집합의 실제 자리표시자뿐이다 (Phase 3 D2)', () => {
  const bad: string[] = [];
  for (const name of fs.readdirSync(PROTOCOL).filter((n) => n.endsWith('.md'))) {
    for (const m of read(name).matchAll(/\{\{([^}]*)\}\}/g)) {
      if (!(INSTALL_VARS as readonly string[]).includes(m[1]!)) bad.push(`${name}: ${m[0]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('capabilities.md: 호스트 매핑은 자리표시자 하나이고 호스트별 매핑 파일이 능력 ID를 모두 덮는다 (Phase 4 Q8)', () => {
  const doc = read('capabilities.md');
  assert.equal([...doc.matchAll(/\{\{HOST_CAPABILITIES\}\}/g)].length, 1);
  const ids = [...parseCapabilityIds(doc)].sort();
  for (const host of ['claude-code', 'pi', 'oh-my-pi', 'antigravity']) {
    const p = path.join(REPO_ROOT, 'hosts', host, 'capabilities.md');
    const rows = [...fs.readFileSync(p, 'utf8').matchAll(/^\| `([a-z.]+)` \|/gm)].map((m) => m[1]!).sort();
    assert.deepEqual(rows, ids, p);
  }
});

test('invocation.md: 역할 정의 전달 규칙이 하나다 (Phase 3 D12, ADR-0014)', () => {
  const doc = read('invocation.md');
  assert.doesNotMatch(doc, /등록해 두지 않았다면/);
  assert.match(doc, /모든 수준에서 역할에게 주는 작업 지시는 역할 정의 문단\(7\.2\)으로 시작하며/);
  assert.match(doc, /- `prompt`: 역할 정의 문단 \+ 변수를 채운 값 \+ 6장의 출력 지시 문단/);
});
