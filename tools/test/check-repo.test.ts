// ns check 저장소 모드 (P4-T01, Phase 4 D1, D7, validation V1)
// 실제 저장소는 모든 항목 PASS. 임시 복사본에 위반을 하나씩 넣으면 그 항목만 FAIL이다.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import { runRepoChecks } from '../lib/check/repo.ts';
import type { CheckResult } from '../lib/check/result.ts';
import { UPSTREAM_PATH } from '../lib/upstream.ts';
import { main } from '../ns.ts';
import { copyDir, git, initGitRepo, REPO_ROOT, tmpDir } from './helpers.ts';

const REAL_UPSTREAM = path.join(REPO_ROOT, UPSTREAM_PATH);

/** 저장소 정본 부분의 임시 복사본 (서브모듈은 실제 경로를 읽기만 한다) */
function copyRepo(): string {
  const root = tmpDir('ns-check-');
  for (const d of ['core', 'protocol', 'templates', 'hosts', 'port', 'extensions']) copyDir(path.join(REPO_ROOT, d), path.join(root, d));
  fs.copyFileSync(path.join(REPO_ROOT, 'package.json'), path.join(root, 'package.json'));
  return root;
}

function statuses(results: readonly CheckResult[]): Record<string, string> {
  return Object.fromEntries(results.map((r) => [r.id, r.status]));
}

const ALL_PASS = { R1: 'PASS', R2: 'PASS', R3: 'PASS', R4: 'PASS', R5: 'PASS', R6: 'PASS', R7: 'PASS', R8: 'PASS', R9: 'PASS', R10: 'PASS', R11: 'PASS' };

/** 하나만 FAIL이고 나머지는 PASS인지 */
function onlyFails(results: readonly CheckResult[], id: string, detail: RegExp): void {
  assert.deepEqual(statuses(results), { ...ALL_PASS, [id]: 'FAIL' });
  const r = results.find((x) => x.id === id)!;
  assert.ok(r.details.some((d) => detail.test(d)), `${id} 상세: ${r.details.join(' | ')}`);
}

function edit(root: string, rel: string, f: (s: string) => string): void {
  const p = path.join(root, rel);
  fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8')));
}

const run = (root: string, upstreamDir = REAL_UPSTREAM) => runRepoChecks({ root, upstreamDir });

test('실제 저장소: R1 ~ R11 모두 PASS, ns check 종료 코드 0 (V1.1)', async () => {
  assert.deepEqual(statuses(runRepoChecks({ root: REPO_ROOT })), ALL_PASS);
  const io = bufferOutput();
  assert.equal(await main(['check'], io), 0);
  assert.match(io.stdout.at(-1)!, /^합계: PASS 11, FAIL 0, WARN 0, SKIP 0$/);
});

test('임시 복사본은 그대로면 모두 PASS이고 check는 아무것도 쓰지 않는다 (V1.6)', () => {
  const root = copyRepo();
  const before = snapshot(root);
  assert.deepEqual(statuses(run(root)), ALL_PASS);
  assert.deepEqual(snapshot(root), before);
});

function snapshot(dir: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((p) => fs.statSync(path.join(dir, p)).isFile())
    .sort()
    .map((p) => `${p} ${fs.readFileSync(path.join(dir, p)).toString('base64').length} ${fs.statSync(path.join(dir, p)).mtimeMs}`);
}

test('R1: 서브모듈 작업 트리 변경과 lock과 다른 커밋 (V1.4)', () => {
  const root = copyRepo();
  // 원본 사본을 임시 git 저장소로 (lock의 커밋과 다르다)
  const up = tmpDir('ns-check-up-');
  for (const d of ['agents', 'skills', '.claude-plugin']) copyDir(path.join(REAL_UPSTREAM, d), path.join(up, d));
  initGitRepo(up);
  onlyFails(run(root, up), 'R1', /원본 커밋 [0-9a-f]+가 port\/upstream\.lock\.json의 커밋/);
  // 작업 트리 변경
  fs.appendFileSync(path.join(up, 'agents', 'rule-checker.md'), '\n변경\n');
  onlyFails(run(root, up), 'R1', /원본 작업 트리에 변경이 있다/);
  git(up, 'checkout', '--', '.');
});

test('R2: core/ 파일 수정·추가·삭제 (V1.3)', () => {
  const a = copyRepo();
  edit(a, 'core/agents/rule-checker.md', (s) => `${s}\n한 줄\n`);
  onlyFails(run(a), 'R2', /^core\/agents\/rule-checker\.md: 해시가 다르다 \(직접 수정\)\. 기대 [0-9a-f]{64}, 실제 [0-9a-f]{64}$/);

  const b = copyRepo();
  fs.writeFileSync(path.join(b, 'core', 'agents', 'extra.md'), '---\nname: extra\ndescription: "x"\n---\n');
  const rb = run(b);
  assert.equal(statuses(rb)['R2'], 'FAIL');
  assert.ok(rb.find((r) => r.id === 'R2')!.details.some((d) => d === 'core/agents/extra.md: PORTED_FROM.md에 없는 파일이다 (직접 추가)'));

  const c = copyRepo();
  fs.rmSync(path.join(c, 'core', 'skills', 'polish', 'references', fs.readdirSync(path.join(c, 'core', 'skills', 'polish', 'references'))[0]!));
  const rc = run(c);
  assert.equal(statuses(rc)['R2'], 'FAIL');
  assert.ok(rc.find((r) => r.id === 'R2')!.details.some((d) => /^core\/skills\/polish\/references\/.+: 파일이 없다 \(직접 삭제\)$/.test(d)));
});

test('R3: lock 커밋 변조와 package.json 버전 불일치', () => {
  const a = copyRepo();
  edit(a, 'port/upstream.lock.json', (s) => s.replace(/"commit": "[0-9a-f]{40}"/, `"commit": "${'0'.repeat(40)}"`));
  const ra = run(a);
  // lock 커밋이 바뀌면 서브모듈 대조(R1)도 실패한다
  assert.equal(statuses(ra)['R3'], 'FAIL');
  assert.equal(statuses(ra)['R1'], 'FAIL');
  assert.ok(ra.find((r) => r.id === 'R3')!.details.some((d) => /^커밋: core\/PORTED_FROM\.md [0-9a-f]{40} != port\/upstream\.lock\.json 0{40}$/.test(d)));

  const b = copyRepo();
  edit(b, 'package.json', (s) => s.replace(/"version": "[^"]+"/, '"version": "9.9.9"'));
  onlyFails(run(b), 'R3', /^포크 버전: package\.json 9\.9\.9 != port\/upstream\.lock\.json /);
});

test('R4: core/·protocol/·templates/render/의 금지 토큰', () => {
  for (const rel of ['protocol/blackboard.md', 'templates/render/output.md', 'templates/AGENTS.block.md']) {
    const root = copyRepo();
    // 첫 줄 뒤에 넣는다 (AGENTS.block.md는 마커 블록 안)
    edit(root, rel, (s) => s.replace('\n', '\nClaude Code 전용 문장\n'));
    onlyFails(run(root), 'R4', new RegExp(`^${rel.replace(/[./]/g, '\\$&')}:\\d+:\\d+ \\[claude-code\\]`));
  }
  // core/는 R2(해시)도 함께 실패한다
  const root = copyRepo();
  edit(root, 'core/agents/rule-checker.md', (s) => `${s}\nTeamCreate\n`);
  const r = run(root);
  assert.equal(statuses(r)['R4'], 'FAIL');
  assert.equal(statuses(r)['R2'], 'FAIL');
  assert.ok(r.find((x) => x.id === 'R4')!.details.some((d) => /^core\/agents\/rule-checker\.md:\d+:1 \[team-create\]/.test(d)));
});

/** core/ 파일을 고치고 PORTED_FROM.md 해시도 맞춰 R2가 다른 항목을 가리지 않게 한다 */
function editCore(root: string, rel: string, f: (s: string) => string): void {
  const p = path.join(root, 'core', rel);
  const before = fs.readFileSync(p, 'utf8');
  const after = f(before);
  fs.writeFileSync(p, after);
  edit(root, 'core/PORTED_FROM.md', (s) => s.replace(`| \`${rel}\` | \`${hash(before)}\` |`, `| \`${rel}\` | \`${hash(after)}\` |`));
}

function hash(s: string): string {
  return createHash('sha256').update(s, 'utf8').digest('hex');
}

test('R5: frontmatter name 불일치', () => {
  const root = copyRepo();
  editCore(root, 'skills/polish/SKILL.md', (s) => s.replace(/^name: polish$/m, 'name: polish2'));
  const r = run(root);
  // 복사 모드 렌더링도 name을 확인하므로 R8이 함께 실패한다
  assert.deepEqual(statuses(r), { ...ALL_PASS, R5: 'FAIL', R8: 'FAIL' });
  assert.ok(r.find((x) => x.id === 'R5')!.details.some((d) => /skills\/polish\/SKILL\.md:\d+ \[frontmatter\] name\(polish2\)이 디렉토리명\(polish\)과 다르다/.test(d)));
});

test('R6: 없는 {{NS_ROOT}} 링크 (core/, protocol/)', () => {
  const a = copyRepo();
  editCore(a, 'agents/rule-checker.md', (s) => `${s}\n{{NS_ROOT}}/skills/nope/SKILL.md를 읽는다\n`);
  onlyFails(run(a), 'R6', /^core\/agents\/rule-checker\.md:\d+:\d+ \[ns-root-links\] 가리키는 파일이 없다/);

  const b = copyRepo();
  edit(b, 'protocol/blackboard.md', (s) => `${s}\n{{NS_ROOT}}/protocol/nope.md\n`);
  onlyFails(run(b), 'R6', /^protocol\/blackboard\.md:\d+:\d+ \[ns-root-links\]/);
});

test('R7: 깨진 ns-invoke 블록', () => {
  const root = copyRepo();
  editCore(root, 'skills/polish/SKILL.md', (s) => s.replace('role: rule-checker', 'role: no-such-role'));
  onlyFails(run(root), 'R7', /^core\/skills\/polish\/SKILL\.md:\d+ \[ns-invoke\] .*no-such-role/);
});

test('R8: 허용 집합 밖의 설치 시점 변수, 깨진 host.json, 렌더링 실패', () => {
  const a = copyRepo();
  edit(a, 'protocol/invocation.md', (s) => `${s}\n{{UNKNOWN_VAR}}\n`);
  const ra = run(a);
  assert.equal(statuses(ra)['R8'], 'FAIL');
  assert.ok(ra.find((r) => r.id === 'R8')!.details.some((d) => /^protocol\/invocation\.md:\d+: 허용 집합 밖의 설치 시점 변수 \{\{UNKNOWN_VAR\}\}$/.test(d)));

  const b = copyRepo();
  edit(b, 'hosts/pi/host.json', (s) => s.replace('"defaultLevel": "L0"', '"defaultLevel": "L9"'));
  onlyFails(run(b), 'R8', /hosts\/pi\/host\.json/);

  const c = copyRepo();
  edit(c, 'templates/render/output.md', (s) => `${s}\n{{NO_SUCH_FRAGMENT_VAR}}\n`);
  onlyFails(run(c), 'R8', /렌더링 실패: .*NO_SUCH_FRAGMENT_VAR/);
});

test('R4 ~ R7: extensions/ 문서의 금지 토큰, frontmatter, {{NS_ROOT}} 링크, ns-invoke (S1-T05, Q8)', () => {
  const a = copyRepo();
  edit(a, 'extensions/agents/smell-detector.md', (s) => `${s}\nClaude Code 전용 문장\n`);
  onlyFails(run(a), 'R4', /^extensions\/agents\/smell-detector\.md:\d+:\d+ \[claude-code\]/);

  const b = copyRepo();
  edit(b, 'extensions/agents/smell-rewriter.md', (s) => s.replace(/^name: smell-rewriter$/m, 'name: smell-fixer'));
  const rb = run(b);
  assert.equal(statuses(rb)['R5'], 'FAIL');
  assert.ok(rb.find((x) => x.id === 'R5')!.details.some((d) => /^extensions\/agents\/smell-rewriter\.md:\d+ \[frontmatter\] name\(smell-fixer\)이 파일명\(smell-rewriter\)과 다르다/.test(d)));

  const c = copyRepo();
  edit(c, 'extensions/skills/smell/SKILL.md', (s) => `${s}\n{{NS_ROOT}}/skills/nope/SKILL.md를 읽는다\n`);
  onlyFails(run(c), 'R6', /^extensions\/skills\/smell\/SKILL\.md:\d+:\d+ \[ns-root-links\] 가리키는 파일이 없다/);
  // protocol·templates가 확장 경로를 가리키는 것은 허용한다
  const c2 = copyRepo();
  edit(c2, 'protocol/blackboard.md', (s) => `${s}\n{{NS_ROOT}}/agents/smell-detector.md\n`);
  assert.deepEqual(statuses(run(c2)), ALL_PASS);

  const d = copyRepo();
  edit(d, 'extensions/skills/smell/SKILL.md', (s) => s.replace('role: smell-detector', 'role: no-such-role'));
  const rd = run(d);
  assert.equal(statuses(rd)['R7'], 'FAIL');
  assert.ok(rd.find((x) => x.id === 'R7')!.details.some((x) => /^extensions\/skills\/smell\/SKILL\.md:\d+ \[ns-invoke\] .*no-such-role/.test(x)));

  // 출력 파일 이름이 report로 시작하면 Claude Code 서브에이전트가 쓰지 못한다 (S3-T02)
  const e = copyRepo();
  edit(e, 'extensions/skills/smell/SKILL.md', (s) => s.replace('outputs: ["{WORK_DIR}/_workspace/smell/ep{NNN}/diagnosis-{A}.md"]', 'outputs: ["{WORK_DIR}/_workspace/smell/ep{NNN}/report-{A}.md"]'));
  onlyFails(run(e), 'R7', /^extensions\/skills\/smell\/SKILL\.md:\d+ \[ns-invoke\] smell-detector: 출력 파일 이름이 report로 시작한다/);
});

test('R10: 레지스트리 밖 디렉토리, core 이름 충돌, 명령 표 누락, 접두사 없는 /smell (S1-T05, Q5)', () => {
  const a = copyRepo();
  fs.mkdirSync(path.join(a, 'extensions', 'skills', 'stray'));
  const ra = run(a);
  assert.equal(statuses(ra)['R10'], 'FAIL');
  assert.ok(ra.find((x) => x.id === 'R10')!.details.some((d) => /extensions\/skills\/stray\/: .*EXTENSION_SKILLS에 등록되지 않았다/.test(d)));

  const b = copyRepo();
  fs.copyFileSync(path.join(b, 'core', 'agents', 'rule-checker.md'), path.join(b, 'core', 'agents', 'smell-detector.md'));
  const rb = run(b);
  assert.equal(statuses(rb)['R10'], 'FAIL');
  assert.ok(rb.find((x) => x.id === 'R10')!.details.some((d) => /확장 역할 smell-detector가 core 역할과 이름이 같다/.test(d)));

  const c = copyRepo();
  edit(c, 'templates/AGENTS.block.md', (s) => s.replace(/^\| `\/ns-smell` .*\n/m, ''));
  const rc = run(c);
  assert.equal(statuses(rc)['R10'], 'FAIL');
  assert.ok(rc.find((x) => x.id === 'R10')!.details.some((d) => /명령 표에 \/ns-smell가 없다/.test(d)));

  for (const rel of ['templates/AGENTS.block.md', 'extensions/skills/smell/SKILL.md']) {
    const d = copyRepo();
    // AGENTS.block.md는 마커 블록 안(첫 줄 뒤), SKILL.md는 frontmatter 뒤(끝)에 넣는다
    const line = '원고를 다 쓰면 /smell 을 실행한다';
    edit(d, rel, (s) => (rel.startsWith('templates/') ? s.replace('\n', `\n${line}\n`) : `${s}\n${line}\n`));
    onlyFails(run(d), 'R10', new RegExp(`^${rel.replace(/[./]/g, '\\$&')}:\\d+:\\d+ \\[extension-unprefixed\\] 접두사 없는 확장 명령`));
  }
});

test('R10·R11: extensions/가 없으면 SKIP이고 나머지는 PASS (S1 D8)', () => {
  const root = copyRepo();
  fs.rmSync(path.join(root, 'extensions'), { recursive: true });
  assert.deepEqual(statuses(run(root)), { ...ALL_PASS, R10: 'SKIP', R11: 'SKIP' });
});

test('R11: 카탈로그 금지 문법, 역참조 표에 없는 출처는 R11만 실패 (S2-T01, V1.5)', () => {
  const catalog = 'extensions/skills/smell/references/smell-catalog.md';
  const a = copyRepo();
  edit(a, catalog, (s) => s.replace('- 패턴: `(결국|어쩌면|에 있어서|라는 점에서)`', '- 패턴: `\\b(결국|어쩌면|에 있어서|라는 점에서)`'));
  onlyFails(run(a), 'R11', /^extensions\/skills\/smell\/references\/smell-catalog\.md:\d+: SM-A07: 패턴 .*이스케이프 \\b/);

  const b = copyRepo();
  edit(b, 'extensions/PROVENANCE.md', (s) => s.replace('| S-A15 | 변형 | SM-A04 |\n', ''));
  onlyFails(run(b), 'R11', /SM-A04: 출처 S-A15가 extensions\/PROVENANCE\.md 역참조 표에 없다/);
});

test('R9: 유예 목록 파일이 있으면 실패', () => {
  const root = copyRepo();
  fs.writeFileSync(path.join(root, 'port', 'deferred-tokens.json'), '[]\n');
  onlyFails(run(root), 'R9', /port\/deferred-tokens\.json가 있다/);
});

test('ns check 사용법: --strict는 --target과 함께, 실패하면 종료 코드 1', async () => {
  const io = bufferOutput();
  assert.equal(await main(['check', '--strict'], io), 2);
  const root = copyRepo();
  fs.writeFileSync(path.join(root, 'port', 'deferred-tokens.json'), '[]\n');
  fs.mkdirSync(path.join(root, 'upstream'), { recursive: true });
  fs.symlinkSync(REAL_UPSTREAM, path.join(root, UPSTREAM_PATH));
  const io2 = bufferOutput();
  assert.equal(await main(['check'], io2, root), 1);
  assert.ok(io2.stderr.includes('FAIL R9 no-deferred 금지 토큰 유예 목록 없음'));
});
