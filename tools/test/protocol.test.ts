// 프로토콜 문서 정적 검사 (Phase 2 D17, plan 3.2)
// - 새 프로토콜 문서에는 금지 토큰이 없어야 한다 (capabilities.md의 호스트 매핑 표는 대상 밖, P4-T01에서 정한다)
// - 보강 예정 토큰(D16-2)도 미리 막는다
// - 상대 링크와 제목 앵커가 실존한다
// - invocation.md의 예시 ns-invoke 블록은 모두 파싱되고 스키마 검사를 통과한다 (V6.7)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { forbiddenTokens } from '../../port/forbidden-tokens.ts';
import { findInvokeBlocks, parseCapabilityIds, parseInvoke, validateInvoke } from '../lib/invoke.ts';
import { scanTokens } from '../lib/port/postcheck.ts';
import { REPO_ROOT } from './helpers.ts';

const PROTOCOL = path.join(REPO_ROOT, 'protocol');

/** 호스트 중립이어야 하는 프로토콜 문서 (research-fallback.md는 P2-T09에서 더한다) */
const NEUTRAL_DOCS = ['capability-levels.md', 'invocation.md', 'blackboard.md'];

const read = (name: string) => fs.readFileSync(path.join(PROTOCOL, name), 'utf8');

/** D16-2 보강 예정 토큰. port/forbidden-tokens.ts에 들어가기 전에도 프로토콜 문서에는 쓰지 않는다 */
const PLANNED_TOKENS = [
  { id: 'agent-heading', pattern: /\*\*Agent [0-9]+:/g, description: '' },
  { id: 'subagent-heading', pattern: /\*\*서브에이전트:/g, description: '' },
  { id: 'background-agent', pattern: /배경 (?:실행|에이전트)/g, description: '' },
  { id: 'agent-n-call', pattern: /Agent [0-9]+(?:회|개)/g, description: '' },
];

for (const name of NEUTRAL_DOCS) {
  test(`${name}: 금지 토큰 0건 (D17)`, () => {
    const found = scanTokens([{ path: `protocol/${name}`, content: read(name) }], forbiddenTokens);
    assert.deepEqual(
      found.map((o) => `${o.token} ${o.line}:${o.col}`),
      [],
    );
  });

  test(`${name}: 보강 예정 토큰 0건 (D16-2)`, () => {
    const found = scanTokens([{ path: `protocol/${name}`, content: read(name) }], PLANNED_TOKENS);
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
