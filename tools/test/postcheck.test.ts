import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { forbiddenTokens } from '../../port/forbidden-tokens.ts';
import { rules } from '../../port/rules/index.ts';
import { buildPostchecks, DEFERRED_PATH, readDeferred } from '../lib/port/config.ts';
import { runPipeline } from '../lib/port/pipeline.ts';
import {
  forbiddenTokenCheck,
  nsRootLinkCheck,
  scanTokens,
  type DeferredEntry,
} from '../lib/port/postcheck.ts';
import { formatIssue, type PortFile } from '../lib/port/types.ts';
import { loadUpstream, UPSTREAM_PATH } from '../lib/upstream.ts';
import { FIXTURES, REPO_ROOT } from './helpers.ts';

const f = (p: string, content: string): PortFile => ({ path: p, content });
const ids = (content: string) => scanTokens([f('a.md', content)], forbiddenTokens).map((o) => o.token);

// --- 금지 토큰: 양성·음성 ---

test('금지 토큰: 토큰별 양성 사례', () => {
  const cases: [string, string[]][] = [
    ['${CLAUDE_PLUGIN_ROOT}/agents/x.md', ['claude-plugin-root']],
    ['TeamCreate( 와 TeamDelete("t")', ['team-create', 'team-delete']],
    ['SendMessage하세요', ['send-message']],
    ['TaskCreate(tasks: [', ['task-create']],
    ['TaskGet으로 확인', ['task-get']],
    ['TaskOutput 사용 금지', ['task-output']],
    ["- subagent_type: 'general-purpose'", ['general-purpose', 'subagent-type']],
    ['agent_type: "general-purpose",', ['agent-type', 'general-purpose']],
    ["'run_in_background: true'", ['run-in-background']],
    ['Agent("rule-checker"):', ['agent-call']],
    ['Agent 도구로 4개 동시 호출', ['agent-tool']],
    ["'Read(//**)' 권한", ['read-permission', 'tool-name']],
    ["'.claude/' 하위 파일", ['dot-claude']],
    ['Claude Code 내장', ['claude-code']],
    ['Read한다', ['tool-name']],
    ['WebSearch/WebFetch로', ['tool-name', 'tool-name']],
    ['Write/Edit으로 저장', ['tool-name', 'tool-name']],
    ['Bash 금지, Glob으로, Grep 도구', ['tool-name', 'tool-name', 'tool-name']],
    ["'/create EP051'", ['command-unprefixed']],
    ['/polish                <- 기본', ['command-unprefixed']],
    ["| '/create' | x |", ['command-unprefixed']],
    ["'/rewrite' -> '/polish'", ['command-unprefixed', 'command-unprefixed']],
    ['(예: /polish 36억평)', ['command-unprefixed']],
    ['/design-big 실행 후 /design-small', ['command-unprefixed', 'command-unprefixed']],
    ["'/lint', '/revise'로 실행", ['command-unprefixed', 'command-unprefixed']],
    ['## 실행 모드: 에이전트 팀', ['agent-team']],
  ];
  for (const [src, want] of cases) assert.deepEqual(ids(src).sort(), want.sort(), src);
});

test('금지 토큰: 음성 사례', () => {
  for (const src of [
    '{{NS_ROOT}}/agents/x.md',
    'README.md, Readme, Reader, Reading, Editor, Bashful, GrepX, WebSearching',
    'read, write, grep -c, bash',
    'skills/create/SKILL.md',
    '{{NS_ROOT}}/skills/polish/references/12-axes.md',
    './create',
    '윤문/rewrite 작업',
    '/creates, /create-x, /create_x, /create/',
    '/ns-create, /ns-design-big',
    'https://example.com/polish',
    'ep{N}/polish',
    '$/create',
    'Agent 1: episode-architect',
    '팀원, 리더, 에이전트 구성',
    '.claude-plugin/plugin.json',
    'my_agent_type',
  ]) {
    assert.deepEqual(ids(src), [], src);
  }
});

test('금지 토큰: 위치는 파일:줄:열, 결과는 파일·줄·열 순', () => {
  const occ = scanTokens([f('b.md', 'x\n  SendMessage\n'), f('a.md', '가나 Read\n')], forbiddenTokens);
  assert.deepEqual(
    occ.map((o) => `${o.file}:${o.line}:${o.col} ${o.token} ${o.excerpt}`),
    ['a.md:1:4 tool-name 가나 Read', 'b.md:2:3 send-message SendMessage'],
  );
});

// --- 유예 목록 ---

const FILES = [f('a.md', 'SendMessage\nSendMessage\nRead\n'), f('b.md', 'clean\n')];
const run = (deferred: DeferredEntry[]) => forbiddenTokenCheck(forbiddenTokens, deferred).run(FILES);
const OK: DeferredEntry[] = [
  { file: 'a.md', token: 'send-message', task: 'P2-T07', count: 2 },
  { file: 'a.md', token: 'tool-name', task: 'P1-T06', count: 1 },
];

test('유예 목록: 정확히 같으면 통과하고 작업별 합계를 요약한다', () => {
  const r = run(OK);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.summary, { deferred: { byTask: { 'P1-T06': 1, 'P2-T07': 2 }, total: 3 } });
});

test('유예 목록: 한 파일·토큰을 여러 작업에 나눠도 합계로 비교한다', () => {
  const r = run([
    { file: 'a.md', token: 'send-message', task: 'P2-T06', count: 1 },
    { file: 'a.md', token: 'send-message', task: 'P2-T07', count: 1 },
    { file: 'a.md', token: 'tool-name', task: 'P1-T06', count: 1 },
  ]);
  assert.deepEqual(r.errors, []);
});

test('유예 목록: 초과(실제가 많음)는 실패하고 모든 출현 위치를 보고한다', () => {
  const r = run([{ ...OK[0]!, count: 1 }, OK[1]!]);
  assert.deepEqual(r.errors.map(formatIssue), [
    'a.md [send-message] 유예 목록 합계 1보다 많다 (실제 2). 출현 위치:',
    'a.md:1:1 [send-message] SendMessage',
    'a.md:2:1 [send-message] SendMessage',
  ]);
});

test('유예 목록: 미달(실제가 적음)은 실패한다', () => {
  const r = run([{ ...OK[0]!, count: 3 }, OK[1]!, { file: 'b.md', token: 'tool-name', task: 'P1-T06', count: 1 }]);
  assert.deepEqual(r.errors.map(formatIssue), [
    'a.md [send-message] 유예 목록 합계 3보다 적다 (실제 2). port/deferred-tokens.json의 개수를 실제 값으로 고친다',
    'b.md [tool-name] 유예 목록 합계 1보다 적다 (실제 0). port/deferred-tokens.json의 개수를 실제 값으로 고친다',
  ]);
});

test('유예 목록: 누락(목록에 없는 출현)은 파일:줄:열로 보고한다', () => {
  const r = run([OK[0]!]);
  assert.deepEqual(r.errors.map(formatIssue), ['a.md:3:1 [tool-name] Read']);
});

test('유예 목록: 형식 오류 (작업 ID, 토큰 ID, 개수, 정렬, 중복)', () => {
  const r = run([
    { file: 'a.md', token: 'send-message', task: 'P2-T7', count: 2 },
    { file: 'a.md', token: 'tool-name', task: 'P1-T06', count: 1 },
    { file: 'a.md', token: 'tool-name', task: 'P1-T06', count: 0 },
    { file: 'a.md', token: 'nope', task: 'P1-T06', count: 1 },
  ]);
  const msgs = r.errors.map((e) => e.message);
  assert.ok(msgs.some((m) => m.includes('항목 1: 작업 ID 형식이 아니다 (P<n>-T<nn>): P2-T7')), msgs.join('\n'));
  assert.ok(msgs.some((m) => m.includes('항목 3: count는 양의 정수')));
  assert.ok(msgs.some((m) => m.includes('항목 3: 중복 항목')));
  assert.ok(msgs.some((m) => m.includes('항목 4: 알 수 없는 토큰 ID nope')));
  assert.ok(msgs.some((m) => m.includes('항목 4: 파일·토큰·작업 사전순이 아니다')));
});

test('빈 유예 목록이면 원본 그대로의 픽스처에서 실패한다', () => {
  const dir = path.join(FIXTURES, 'upstream-mini');
  const files = ['agents/writer.md', 'agents/reviewer.md', 'skills/alpha/SKILL.md'].map((p) =>
    f(p, fs.readFileSync(path.join(dir, p), 'utf8')),
  );
  const r = forbiddenTokenCheck(forbiddenTokens, []).run(files);
  assert.deepEqual(
    r.errors.map((e) => `${e.file}:${e.line} ${e.id}`),
    [
      'agents/reviewer.md:8 send-message',
      'agents/writer.md:8 claude-plugin-root',
      'skills/alpha/SKILL.md:3 command-unprefixed',
      'skills/alpha/SKILL.md:9 command-unprefixed',
    ],
  );
});

test('실제 원본: 빈 유예 목록이면 실패하고, 출현 수는 저장소 유예 목록 합계와 같다 (P1-T04 DoD)', () => {
  const files = loadUpstream(path.join(REPO_ROOT, UPSTREAM_PATH));
  const deferred = readDeferred(path.join(REPO_ROOT, DEFERRED_PATH));
  const total = deferred.reduce((n, e) => n + e.count, 0);
  const empty = runPipeline({ files, rules, postchecks: buildPostchecks({ deferred: [] }) });
  const tokenErrors = empty.errors.filter((e) => forbiddenTokens.some((t) => t.id === e.id));
  assert.equal(tokenErrors.length, total);
  assert.ok(tokenErrors.every((e) => /^[a-z/A-Z0-9_.-]+:\d+:\d+ \[[a-z-]+\] /.test(formatIssue(e))));
  const withList = runPipeline({ files, rules, postchecks: buildPostchecks({ deferred }) });
  assert.deepEqual(withList.errors.filter((e) => e.id !== 'ns-root-links').map(formatIssue), []);
});

// --- {{NS_ROOT}} 링크 ---

test('링크 실존: 파일·디렉토리·설치 경로는 통과, 없는 경로는 실패', () => {
  const files = [
    f('agents/a.md', "'{{NS_ROOT}}/skills/s/references/r.md'를 읽는다.\n{{NS_ROOT}}/agents/a.md를 읽고\n(`{{NS_ROOT}}/skills/s/`) {{NS_ROOT}}/protocol/capabilities.md.\n"),
    f('skills/s/references/r.md', '{{NS_ROOT}}/skills/s/references/none.md\n{{NS_ROOT}}/skills/{name}/SKILL.md\n'),
  ];
  const r = nsRootLinkCheck(['protocol/capabilities.md']).run(files);
  assert.deepEqual(r.errors.map(formatIssue), ['skills/s/references/r.md:1:1 [ns-root-links] 가리키는 파일이 없다: {{NS_ROOT}}/skills/s/references/none.md']);
  assert.deepEqual(r.summary, { links: 6 });
  // 대상 파일이 없으면 파일·디렉토리·설치 경로 모두 실패
  assert.equal(nsRootLinkCheck().run([files[0]!]).errors.length, 3);
});
