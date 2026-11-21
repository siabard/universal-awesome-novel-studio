// 구조 변환 agent-call, call-phrase 테스트 (P2-T05, plan 6.5, validation V6.2 ~ V6.5)

import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { agentCallTransform, callPhrases, callPhraseTransform, findCalls, type CallPhrase } from '../../../port/transforms/agent-call.ts';
import { callSites, type CallSite } from '../../../port/transforms/call-sites.ts';
import { rules } from '../../../port/rules/index.ts';
import { findInvokeBlocks, parseInvoke } from '../../lib/invoke.ts';
import { runPipeline } from '../../lib/port/pipeline.ts';
import type { PortFile, RuleContext } from '../../lib/port/types.ts';
import { loadUpstream } from '../../lib/upstream.ts';
import { REPO_ROOT } from '../helpers.ts';

const ctx: RuleContext = { paths: ['agents/a.md', 'agents/b.md', 'agents/c.md', 'x.md'] };
const site = (role: string, extra: Partial<CallSite> = {}): CallSite => ({
  file: 'x.md',
  role,
  n: 1,
  group: `g-${role}`,
  outputs: [`out/${role}.md`],
  task: 'T',
  ...extra,
});
const on = new Set(['T']);
const apply = (content: string, sites: CallSite[], enabled = on) =>
  agentCallTransform(sites, enabled).apply({ path: 'x.md', content }, ctx);
const blocks = (content: string) => findInvokeBlocks(content).map((b) => parseInvoke(b.body, b.line + 1));

// --- 형식 A ---

const A_PAR = [
  '앞 문단',
  '',
  '```',
  '[동시 호출 — 하나의 응답에 2개 Agent 도구 호출]',
  '',
  'Agent("a"):',
  '  prompt: "첫 줄 {NNN}.',
  '           둘째 줄 "인용" 포함',
  '',
  '             더 들여쓴 줄',
  '           끝 줄."',
  '',
  'Agent("b"):',
  '  prompt: "한 줄 프롬프트"',
  '```',
  '',
  '뒤 문단',
  '',
].join('\n');

test('형식 A 병렬: 표지와 호출 수가 같으면 parallel 블록 하나, 프롬프트는 공통 들여쓰기만 걷는다', () => {
  const r = apply(A_PAR, [site('a', { group: 'g1' }), site('b', { group: 'g1' })]);
  assert.deepEqual(r.errors, undefined);
  assert.equal(r.count, 2);
  const [b] = blocks(r.content);
  assert.equal(b!.mode, 'parallel');
  assert.equal(b!.group, 'g1');
  assert.equal(b!.roles[0]!.prompt, '첫 줄 {NNN}.\n둘째 줄 "인용" 포함\n\n  더 들여쓴 줄\n끝 줄.');
  assert.equal(b!.roles[1]!.prompt, '한 줄 프롬프트');
  assert.ok(r.content.startsWith('앞 문단\n\n```ns-invoke\n'));
  assert.ok(r.content.endsWith('```\n\n뒤 문단\n'));
  assert.ok(!r.content.includes('동시 호출 —'));
});

test('형식 A 단일: 표지가 없으면 sequential', () => {
  const src = '```\nAgent("a"):\n  prompt: "하나\n           둘"\n```\n';
  const r = apply(src, [site('a')]);
  assert.equal(blocks(r.content)[0]!.mode, 'sequential');
  assert.equal(blocks(r.content)[0]!.roles[0]!.prompt, '하나\n둘');
});

test('형식 A 실패: 표지 없는 다중 호출, 표지 개수 불일치, 인식할 수 없는 줄, 닫는 따옴표 없음', () => {
  const two = '```\nAgent("a"):\n  prompt: "x"\n\nAgent("b"):\n  prompt: "y"\n```\n';
  assert.match(apply(two, [site('a'), site('b')]).errors![0]!.message, /병렬 표지가 없다/);
  const mismatch = two.replace('```\n', '```\n[동시 호출 — 하나의 응답에 3개 Agent 도구 호출]\n');
  assert.match(apply(mismatch, [site('a'), site('b')]).errors![0]!.message, /개수\(3\)와 호출 수\(2\)/);
  const junk = '```\nAgent("a"):\n  prompt: "x"\n이상한 줄\n```\n';
  assert.match(apply(junk, [site('a')]).errors!.map((e) => e.message).join('\n'), /닫는 큰따옴표|인식할 수 없는 줄/);
  const open = '```\nAgent("a"):\n  prompt: "x\n           y\n```\n';
  assert.match(apply(open, [site('a')]).errors![0]!.message, /닫는 큰따옴표/);
  const indented = '- 목록\n  ```\n  Agent("a"):\n    prompt: "x"\n  ```\n';
  assert.match(apply(indented, [site('a')]).errors![0]!.message, /0열|인식할 수 없는 호출 표기/);
  const weird = '```\nAgent(rule-checker) 호출\n```\n';
  assert.match(apply(weird, []).errors![0]!.message, /인식할 수 없는 호출 표기/);
});

// --- 형식 B ---

const B1_PAR = [
  '### Step 1: 설계 (병렬)',
  '',
  '두 에이전트를 **병렬로** 실행한다.',
  '',
  '**Agent 1: a**',
  '- subagent_type: `general-purpose`',
  '- `run_in_background: true`',
  '- 프롬프트에 포함할 정보:',
  '  - 에이전트 정의 파일 경로',
  '  - **목표 분량 명시** (반드시 포함):',
  '    ```',
  '    목표: {X}자',
  '    ```',
  '',
  '  - 출력 경로: `out/a.md`',
  '',
  '**Agent 2: b**',
  '- subagent_type: `general-purpose`',
  '- `run_in_background: true`',
  '- 프롬프트에 포함할 정보:',
  '  - EP 번호',
  '',
  '### Step 2: 집필',
  '',
  '**Agent 3: c** (CREATE 모드)',
  '- subagent_type: `general-purpose`',
  '- 프롬프트에 포함할 정보:',
  '  - 읽을 문서',
  '',
  '**재작성 모드**:',
  '',
].join('\n');

test('형식 B1: 연속 비동기 항목 + **병렬로** -> parallel, 나머지는 sequential, brief와 note', () => {
  const r = apply(B1_PAR, [site('a', { group: 'p1' }), site('b', { group: 'p1' }), site('c')]);
  assert.deepEqual(r.errors, undefined);
  const [p, s] = blocks(r.content);
  assert.equal(p!.mode, 'parallel');
  assert.deepEqual(p!.roles.map((x) => x.role), ['a', 'b']);
  assert.equal(p!.roles[0]!.brief, '- 에이전트 정의 파일 경로\n- **목표 분량 명시** (반드시 포함):\n  ```\n  목표: {X}자\n  ```\n\n- 출력 경로: `out/a.md`');
  assert.equal(s!.mode, 'sequential');
  assert.equal(s!.roles[0]!.note, 'CREATE 모드');
  assert.ok(r.content.includes('````ns-invoke\n'), 'brief 안 펜스 때문에 백틱 4개');
  assert.ok(r.content.includes('두 에이전트를 **병렬로** 실행한다.\n\n````ns-invoke'));
  assert.ok(r.content.includes('```\n\n**재작성 모드**:'));
  assert.ok(!/subagent_type|run_in_background|\*\*Agent [0-9]/.test(r.content));
});

test('형식 B1 실패: 표지 없는 비동기 항목, 비동기 항목 하나', () => {
  const noMark = B1_PAR.replace('**병렬로**', '함께');
  assert.match(apply(noMark, [site('a', { group: 'p1' }), site('b', { group: 'p1' }), site('c')]).errors![0]!.message, /병렬로/);
  const single = B1_PAR.replace('- `run_in_background: true`\n- 프롬프트에 포함할 정보:\n  - EP 번호', '- 프롬프트에 포함할 정보:\n  - EP 번호');
  assert.match(apply(single, [site('a'), site('b'), site('c')]).errors![0]!.message, /하나뿐/);
});

const B2 = [
  '**서브에이전트: a**',
  '- subagent_type: `general-purpose`',
  '- 리서치 항목:',
  '  - **R1**: 설명',
  '',
  '- 프롬프트:',
  '```',
  '당신은 a입니다.',
  '',
  '출력:',
  '- _workspace/R1.md',
  '```',
  '',
  '- 리서치 결과는 `_workspace/`에 저장',
  '',
].join('\n');

test('형식 B2: 설명 목록은 블록 앞에 남고 프롬프트 펜스 내용이 prompt, needs 전달', () => {
  const r = apply(B2, [site('a', { needs: ['web.search'] })]);
  assert.deepEqual(r.errors, undefined);
  assert.equal(
    r.content,
    [
      '- 리서치 항목:',
      '  - **R1**: 설명',
      '',
      '```ns-invoke',
      'group: g-a',
      'mode: sequential',
      'needs: [web.search]',
      'roles:',
      '  - role: a',
      '    outputs: ["out/a.md"]',
      '    prompt: |',
      '      당신은 a입니다.',
      '',
      '      출력:',
      '      - _workspace/R1.md',
      '```',
      '',
      '- 리서치 결과는 `_workspace/`에 저장',
      '',
    ].join('\n'),
  );
});

test('형식 B 실패: 명세 없음, 종류 지정 줄 없음, 인식할 수 없는 줄, 인식할 수 없는 제목', () => {
  assert.match(apply('**서브에이전트: a**\n- subagent_type: x\n- 리서치 항목\n', [site('a')]).errors![0]!.message, /프롬프트 명세/);
  assert.match(apply('**서브에이전트: a**\n- 프롬프트:\n```\np\n```\n', [site('a')]).errors![0]!.message, /종류 지정/);
  assert.match(apply('**Agent 1: a**\n본문 줄\n', [site('a')]).errors![0]!.message, /인식할 수 없는 줄/);
  assert.match(apply('**Agent 1: Bad_Role**\n', []).errors![0]!.message, /호출 제목/);
});

// --- 호출 지점 표 1:1 (V6.4) ---

test('호출 지점 표: 표에 없는 호출, 표에만 있는 항목, 그룹 불일치, 그룹 중복, 켜기 혼합, 역할 정의 없음', () => {
  const one = '```\nAgent("a"):\n  prompt: "x"\n```\n';
  assert.match(apply(one, []).errors![0]!.message, /표에 없는 호출: a #1/);
  assert.match(apply(one, [site('a'), site('b')]).errors![0]!.message, /표에만 있는 항목: b #1/);
  const par = A_PAR;
  assert.match(apply(par, [site('a', { group: 'x' }), site('b', { group: 'y' })]).errors![0]!.message, /서로 다른 group/);
  const twoSeq = one + '\n' + one.replace('"a"', '"b"');
  assert.match(apply(twoSeq, [site('a', { group: 'same' }), site('b', { group: 'same' })]).errors![0]!.message, /중복/);
  assert.match(apply(par, [site('a', { group: 'g' }), site('b', { group: 'g', task: 'U' })]).errors![0]!.message, /섞여/);
  assert.match(apply(one.replace('"a"', '"zzz"'), [site('zzz')]).errors![0]!.message, /역할 정의가 없다/);
  const t = agentCallTransform([site('a', { file: 'missing.md' })], on);
  assert.match(t.finish!(new Map([['x.md', 0]]))[0]!.message, /원본에 없다: missing.md/);
});

test('꺼진 작업: 1:1 검사는 하되 바꾸지 않는다', () => {
  const one = '```\nAgent("a"):\n  prompt: "x"\n```\n';
  const r = apply(one, [site('a')], new Set());
  assert.equal(r.content, one);
  assert.equal(r.count, 0);
  assert.deepEqual(r.errors, undefined);
  assert.match(apply(one, [], new Set()).errors![0]!.message, /표에 없는/);
});

// --- 호출 문구 표 ---

test('호출 문구 표: 바꿈, 기대 횟수 불일치, 꺼진 작업', () => {
  const p: CallPhrase[] = [{ file: 'x.md', from: 'Agent 도구로 호출', to: '역할 호출', expected: 2, task: 'T' }];
  const f = (content: string): PortFile => ({ path: 'x.md', content });
  const r = callPhraseTransform(p, on).apply(f('Agent 도구로 호출, Agent 도구로 호출'), ctx);
  assert.equal(r.content, '역할 호출, 역할 호출');
  assert.equal(r.count, 2);
  assert.match(callPhraseTransform(p, on).apply(f('Agent 도구로 호출'), ctx).errors![0]!.message, /기대 2, 실제 1/);
  assert.equal(callPhraseTransform(p, new Set()).apply(f('Agent 도구로 호출, Agent 도구로 호출'), ctx).count, 0);
});

// --- 실제 원본 (V6.2, V6.5) ---

const upstream = loadUpstream(path.join(REPO_ROOT, 'upstream/awesome-novel-studio'));
const allTasks = new Set(callSites.map((s) => s.task));

function portAll() {
  return runPipeline({
    files: upstream,
    rules,
    transforms: [agentCallTransform(callSites, allTasks), callPhraseTransform(callPhrases, allTasks)],
    postchecks: [],
  });
}

test('V6.5: 호출 지점 표는 13개 그룹, 18개 역할이고 domain-researcher 3곳에 needs: [web.search]', () => {
  assert.equal(callSites.length, 18);
  assert.equal(new Set(callSites.map((s) => `${s.file}#${s.group}`)).size, 13);
  const dr = callSites.filter((s) => s.role === 'domain-researcher');
  assert.equal(dr.length, 3, 'propose, design-big, design-small Phase 1.5');
  for (const s of dr) assert.deepEqual(s.needs, ['web.search']);
  for (const s of callSites.filter((x) => x.role !== 'domain-researcher')) assert.equal(s.needs, undefined);
});

test('V6.2: 실제 원본의 모든 호출에서 원본 값 == 변환 블록을 다시 파싱한 값 (바이트 단위)', () => {
  // 규칙까지만 적용한 내용(구조 변환 입력)
  const ruled = runPipeline({ files: upstream, rules, postchecks: [] }).files;
  const out = portAll();
  assert.deepEqual(out.errors, []);
  let checked = 0;
  for (const file of [...new Set(callSites.map((s) => s.file))]) {
    const before = findCalls(ruled.find((f) => f.path === file)!.content);
    assert.deepEqual(before.issues, []);
    const after = blocks(out.files.find((f) => f.path === file)!.content);
    const want = before.groups.map((g) => ({ mode: g.mode, roles: g.calls.map((c) => [c.role, c.value]) }));
    const got = after.map((b) => ({ mode: b.mode, roles: b.roles.map((r) => [r.role, r.prompt ?? r.brief]) }));
    assert.deepEqual(got, want, file);
    for (const b of after) {
      for (const r of b.roles) {
        const s = callSites.find((x) => x.file === file && x.role === r.role)!;
        assert.equal(b.group, s.group);
        assert.deepEqual(r.outputs, s.outputs);
        checked++;
      }
    }
  }
  assert.equal(checked, 18);
  const counts = Object.fromEntries(out.transformCounts.map((t) => [t.id, t.count]));
  assert.deepEqual(counts, { 'agent-call': 18, 'call-phrase': 4 });
});

test('V6.2: 형식별 분포와 병렬 그룹 (원본 기준)', () => {
  const ruled = runPipeline({ files: upstream, rules, postchecks: [] }).files;
  const forms: Record<string, number> = {};
  const parallel: string[] = [];
  for (const f of ruled) {
    for (const g of findCalls(f.content).groups) {
      for (const c of g.calls) forms[c.form] = (forms[c.form] ?? 0) + 1;
      if (g.mode === 'parallel') parallel.push(`${f.path}:${g.calls.map((c) => c.role).join('+')}`);
    }
  }
  assert.deepEqual(forms, { A: 10, B1: 4, B2: 4 });
  assert.deepEqual(parallel.sort(), [
    'skills/create/SKILL.md:episode-architect+continuity-bridge',
    'skills/polish/SKILL.md:rule-checker+story-analyst+platform-optimizer+alive-enhancer',
    'skills/rewrite/SKILL.md:revision-analyst+character-sculptor',
  ]);
});
