// ns verify-project (P4-T03, Phase 4 D10 ~ D17, validation V4)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import { findInvokeBlocks, parseInvoke } from '../lib/invoke.ts';
import { workspaceBase } from '../lib/render/invoke.ts';
import { GOLDEN_GROUPS, RULES, verifyProject, type Profile, type VerifyReport } from '../lib/verify/rules.ts';
import { parseNovelConfig } from '../lib/verify/novel-config.ts';
import { parsePlan, parseStatusFile, parseVerdict } from '../lib/verify/records.ts';
import { main } from '../ns.ts';
import { REPO_ROOT, tmpDir } from './helpers.ts';
import { makeProject, TITLE } from './verify-fixture.ts';

const BASELINE = path.join(REPO_ROOT, 'examples', 'mini-novel', '_baseline', 'claude-code');
const EXPECTED_MD = path.join(REPO_ROOT, 'examples', 'mini-novel', 'expected.md');

function statuses(r: VerifyReport): Record<string, string> {
  return Object.fromEntries(r.items.map((i) => [i.id, i.status]));
}

const BLACKBOARD = ['V-C5', 'V-B1', 'V-B2', 'V-B3', 'V-B4'];

function allPass(profile: Profile): Record<string, string> {
  return Object.fromEntries(RULES.map((r) => [r.id, profile === 'upstream' && BLACKBOARD.includes(r.id) ? 'N/A' : 'PASS']));
}

function detailsOf(r: VerifyReport, id: string): string[] {
  return r.items.find((i) => i.id === id)!.details;
}

function edit(dir: string, rel: string, f: (s: string) => string): void {
  const p = path.join(dir, ...rel.split('/'));
  fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8')));
}

const verify = (dir: string, profile?: Profile, episodes = 5) => verifyProject({ dir, episodes, ...(profile ? { profile } : {}) });

test('합성 픽스처: upstream·ported 모두 FAIL 없음, 프로필 자동 판별 (V4.1)', () => {
  for (const profile of ['upstream', 'ported'] as const) {
    const r = verify(makeProject(profile));
    assert.equal(r.profile, profile);
    assert.equal(r.profileAuto, true);
    assert.deepEqual(statuses(r), allPass(profile), r.items.flatMap((i) => i.details).join(' | '));
  }
});

test('실제 기준선: upstream 자동 판별, FAIL 0, 블랙보드·집필 규칙 N/A, 종료 코드 0 (V4.2)', async () => {
  const r = verify(BASELINE);
  assert.equal(r.profile, 'upstream');
  assert.deepEqual(statuses(r), allPass('upstream'), r.items.flatMap((i) => i.details).join(' | '));
  const io = bufferOutput();
  assert.equal(await main(['verify-project', BASELINE], io), 0);
  assert.match(io.stdout[1]!, /^프로필: upstream \(자동 판별\), 화수: EP001 ~ EP005$/);
  assert.equal(io.stdout.at(-1), '합계: PASS 17, FAIL 0, WARN 0, N/A 5');
});

test('--profile ported로 기준선을 강제하면 블랙보드·집필 규칙이 FAIL (V4.4)', async () => {
  const r = verify(BASELINE, 'ported');
  // 상태 파일이 하나도 없으면 형식 검사(V-B1)는 볼 것이 없고, 없다는 사실은 V-B2가 알린다
  for (const id of BLACKBOARD) assert.equal(statuses(r)[id], id === 'V-B1' ? 'PASS' : 'FAIL', id);
  const io = bufferOutput();
  assert.equal(await main(['verify-project', BASELINE, '--profile', 'ported'], io), 1);
});

test('구조 위반: 원고 누락, 설계 문서 누락, 작업 파일 누락', () => {
  const a = makeProject('ported');
  fs.rmSync(path.join(a, 'episode', 'ep003.md'));
  const ra = verify(a);
  assert.deepEqual(statuses(ra), { ...allPass('ported'), 'V-S5': 'FAIL', 'V-E1': 'FAIL' });
  assert.ok(detailsOf(ra, 'V-E1').includes('EP003가 없다: episode/ep003.md'));

  const b = makeProject('upstream');
  fs.rmSync(path.join(b, 'design', `${TITLE}_세부플롯훅가이드_1~25화.md`));
  // 세부 플롯 가이드는 EP 범위 표에도 있으므로 V-C4도 실패한다
  assert.deepEqual(statuses(verify(b)), { ...allPass('upstream'), 'V-S3': 'FAIL', 'V-C4': 'FAIL' });

  const c = makeProject('ported');
  fs.rmSync(path.join(c, 'revision', '_workspace', '07_alive-enhancer_report_ep005.md'));
  assert.deepEqual(statuses(verify(c)), { ...allPass('ported'), 'V-S7': 'FAIL' });

  const d = makeProject('upstream');
  fs.writeFileSync(path.join(d, `${TITLE}_제안서.md`), '  \n');
  assert.deepEqual(statuses(verify(d)), { ...allPass('upstream'), 'V-S1': 'FAIL' });
});

test('novel-config.md 위반: 필수 필드 누락, 허용 밖 플랫폼, 골든 밖 플랫폼, EP 범위 중첩, 형식', () => {
  const a = makeProject('upstream');
  edit(a, 'novel-config.md', (s) => s.replace(/\n\| bootstrap \|[^\n]*/, ''));
  const ra = verify(a);
  assert.deepEqual(statuses(ra), { ...allPass('upstream'), 'V-C2': 'FAIL' });
  assert.ok(detailsOf(ra, 'V-C2').includes('공통 문서 bootstrap가 없다'));

  const b = makeProject('upstream');
  edit(b, 'novel-config.md', (s) => s.replace('target_platform: "문피아"', 'target_platform: "royalroad"'));
  assert.deepEqual(statuses(verify(b)), { ...allPass('upstream'), 'V-C3': 'FAIL' });
  const c = makeProject('upstream');
  edit(c, 'novel-config.md', (s) => s.replace('target_platform: "문피아"', 'target_platform: "노벨피아"'));
  assert.ok(detailsOf(verify(c), 'V-C3').includes('골든 시나리오의 플랫폼은 문피아이다: 노벨피아'));

  const d = makeProject('ported');
  edit(d, 'novel-config.md', (s) => s.replace('| EP026~EP050 |', '| EP020~EP050 |'));
  const rd = verify(d);
  assert.deepEqual(statuses(rd), { ...allPass('ported'), 'V-C4': 'FAIL' });
  assert.match(detailsOf(rd, 'V-C4')[0]!, /^EP 범위가 겹친다: \d+행 EP001~EP025, \d+행 EP020~EP050$/);

  const e = makeProject('upstream');
  edit(e, 'novel-config.md', (s) => s.replace('## 프로젝트 기본 정보', '## 기본'));
  const re = verify(e);
  assert.equal(statuses(re)['V-C1'], 'FAIL');
  assert.ok(detailsOf(re, 'V-C1').includes('novel-config.md: "## 프로젝트 기본 정보" 절이 없다'));
});

test('novel-config: project 블록은 yaml 펜스가 없어도 읽는다 (design-big Phase 5 템플릿 모양)', () => {
  const a = makeProject('ported');
  edit(a, 'novel-config.md', (s) => s.replace('## 프로젝트 기본 정보\n```yaml\n', '## 프로젝트 기본 정보\n').replace('  design_dir: "design/"\n```\n', '  design_dir: "design/"\n'));
  assert.ok(!fs.readFileSync(path.join(a, 'novel-config.md'), 'utf8').includes('```yaml'));
  assert.deepEqual(statuses(verify(a)), allPass('ported'));

  const b = makeProject('ported');
  edit(b, 'novel-config.md', (s) => s.replace(/\nproject:\n(  .*\n)+/, '\n'));
  const rb = verify(b);
  assert.equal(statuses(rb)['V-C1'], 'FAIL');
  assert.ok(detailsOf(rb, 'V-C1').some((d) => d.includes('project: 블록이 없다')));
});

test('판정 위반: [ ] 남음, [△]는 WARN, verdict 판정 없음, REWRITE는 WARN, polish 응답 없음', () => {
  const a = makeProject('ported');
  edit(a, 'revision/fix_plan.md', (s) => s.replace('- [x] EP004', '- [ ] EP004'));
  const ra = verify(a);
  assert.deepEqual(statuses(ra), { ...allPass('ported'), 'V-J3': 'FAIL' });

  const b = makeProject('upstream');
  edit(b, 'revision/create-plan.md', (s) => s.replace('- [x] EP002 — PASS', '- [△] EP002 — 부분통과'));
  assert.deepEqual(statuses(verify(b)), { ...allPass('upstream'), 'V-J1': 'WARN' });

  const c = makeProject('upstream');
  edit(c, 'revision/_workspace/04_quality-verifier_verdict_EP001.md', () => '# 보고서\n결과 없음\n');
  assert.deepEqual(statuses(verify(c)), { ...allPass('upstream'), 'V-J2': 'FAIL' });
  edit(c, 'revision/_workspace/04_quality-verifier_verdict_EP001.md', () => '# 보고서\n## 판정: REWRITE\n');
  assert.deepEqual(statuses(verify(c)), { ...allPass('upstream'), 'V-J2': 'WARN' });

  const d = makeProject('upstream');
  edit(d, 'revision/fix_plan.md', (s) => s.replace('- [x] EP005 — PASS (REVISE 0)', '- [x] EP005 — 교정 30건'));
  assert.deepEqual(statuses(verify(d)), { ...allPass('upstream'), 'V-J4': 'FAIL' });

  const e = makeProject('ported');
  fs.rmSync(path.join(e, 'revision', '_workspace', '_replies', 'polish-p3-ep002', 'revision-reviewer.md'));
  const re = verify(e);
  assert.deepEqual(statuses(re), { ...allPass('ported'), 'V-J4': 'FAIL', 'V-B3': 'FAIL' });
});

test('블랙보드 위반: 상태 형식, pending 남음, 상태 파일 없음, 응답 attempt 불일치, 리서치 기록 없음', () => {
  const a = makeProject('ported');
  edit(a, '_workspace/_status/design-big-plot.md', (s) => s.replace('updated: ', 'note: '));
  const ra = verify(a);
  assert.equal(statuses(ra)['V-B1'], 'FAIL');
  assert.ok(detailsOf(ra, 'V-B1').some((d) => d.startsWith('_workspace/_status/design-big-plot.md: 마지막 줄이')));

  const b = makeProject('ported');
  edit(b, 'revision/_workspace/_status/polish-p1-ep003.md', (s) => s.replace('- story-analyst: done', '- story-analyst: pending'));
  const rb = verify(b);
  assert.deepEqual(statuses(rb), { ...allPass('ported'), 'V-B2': 'FAIL' });
  assert.deepEqual(detailsOf(rb, 'V-B2'), ['revision/_workspace/_status/polish-p1-ep003.md: story-analyst가 pending (attempt 1)']);

  const c = makeProject('ported');
  fs.rmSync(path.join(c, 'revision', '_workspace', '_status', 'create-p3-ep005.md'));
  assert.deepEqual(statuses(verify(c)), { ...allPass('ported'), 'V-B2': 'FAIL' });

  const d = makeProject('ported');
  edit(d, 'revision/_workspace/_status/create-p2-ep001.md', (s) => s.replace('(attempt 1)', '(attempt 2)'));
  const rd = verify(d);
  assert.deepEqual(statuses(rd), { ...allPass('ported'), 'V-B3': 'FAIL' });
  assert.match(detailsOf(rd, 'V-B3')[0]!, /attempt 1가 상태 파일의 attempt 2와 다르다$/);

  const e = makeProject('ported');
  fs.rmSync(path.join(e, '_workspace', '00_research', '_status.md'));
  // 리서치 모드를 모르면 리서치 그룹을 기대하지 않는다
  assert.deepEqual(statuses(verify(e)), { ...allPass('ported'), 'V-B4': 'FAIL' });
});

test('리서치 생략(skipped): 리서치 파일 없음은 WARN이고 리서치 그룹은 기대하지 않는다', () => {
  const dir = makeProject('ported');
  edit(dir, '_workspace/00_research/_status.md', () => '# research\nmode: skipped\nchecked: 2026-11-23\nbasis: 사용자 답변 3\n- R1: skipped\n');
  for (const r of fs.readdirSync(path.join(dir, '_workspace', '00_research'))) {
    if (r.startsWith('R')) fs.rmSync(path.join(dir, '_workspace', '00_research', r));
  }
  for (const g of ['propose-research', 'design-big-research', 'design-small-research-1-25']) fs.rmSync(path.join(dir, '_workspace', '_status', `${g}.md`));
  assert.deepEqual(statuses(verify(dir)), { ...allPass('ported'), 'V-S4': 'WARN' });
});

test('WRITING_RULES.md 없음과 writing_rules가 CLAUDE.md이면 V-C5 FAIL (ported)', () => {
  const a = makeProject('ported');
  fs.rmSync(path.join(a, 'WRITING_RULES.md'));
  assert.deepEqual(statuses(verify(a)), { ...allPass('ported'), 'V-C5': 'FAIL' });
  const b = makeProject('ported');
  edit(b, 'novel-config.md', (s) => s.replace('| writing_rules | WRITING_RULES.md |', '| writing_rules | CLAUDE.md |'));
  assert.deepEqual(statuses(verify(b)), { ...allPass('ported'), 'V-C5': 'FAIL' });
});

test('--episodes 1: 1화만 본다. 더 있는 원고는 WARN', () => {
  const dir = makeProject('ported', 1);
  assert.deepEqual(statuses(verify(dir, undefined, 1)), allPass('ported'));
  const five = makeProject('ported');
  assert.deepEqual(statuses(verify(five, undefined, 1)), { ...allPass('ported'), 'V-E1': 'WARN' });
});

test('expected.md 3장 표 == rules.ts의 RULES (ID, 대상, U/P, D10, V4.5)', () => {
  const md = fs.readFileSync(EXPECTED_MD, 'utf8');
  const sec = md.slice(md.indexOf('## 3. 검사 항목'), md.indexOf('## 4.'));
  const rows = [...sec.matchAll(/^\| (V-[A-Z]\d) \| [^|]+ \| (.+?) \| (O|N\/A) \| (O|N\/A) \|/gm)].map((m) => ({
    id: m[1]!,
    targets: [...m[2]!.matchAll(/`([^`]+)`/g)].map((x) => x[1]!),
    upstream: m[3] === 'O',
    ported: m[4] === 'O',
  }));
  assert.deepEqual(
    rows,
    RULES.map((r) => ({ id: r.id, targets: [...r.targets], upstream: r.upstream, ported: r.ported })),
  );
});

test('GOLDEN_GROUPS == 정본 ns-invoke 블록 (그룹, 역할, 상태 파일 위치, 응답 역할, 리서치), expected.md 6장에 모두 있음', () => {
  const fromCore: unknown[] = [];
  for (const skill of ['propose', 'design-big', 'design-small', 'create', 'polish']) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'core', 'skills', skill, 'SKILL.md'), 'utf8');
    for (const b of findInvokeBlocks(content)) {
      const block = parseInvoke(b.body, b.line + 1);
      fromCore.push({
        skill,
        group: block.group.replace('{N}-{M}', '1-25'),
        base: workspaceBase(block) === '_workspace/' ? 'root' : 'work',
        roles: block.roles.map((r) => r.role),
        replies: block.roles.filter((r) => r.outputs.some((o) => o.includes('/_replies/'))).map((r) => r.role),
        research: block.needs?.includes('web.search') === true,
      });
    }
  }
  assert.deepEqual(GOLDEN_GROUPS.map((g) => ({ ...g, roles: [...g.roles], replies: [...g.replies] })), fromCore);
  const md = fs.readFileSync(EXPECTED_MD, 'utf8');
  const sec = md.slice(md.indexOf('## 6.'), md.indexOf('## 7.'));
  for (const g of GOLDEN_GROUPS) assert.ok(sec.includes(`\`${g.group}\``), g.group);
});

test('파서: novel-config 범위 표기, 진행 기록 구분자, 판정, 상태 파일', () => {
  const cfg = parseNovelConfig(fs.readFileSync(path.join(BASELINE, 'novel-config.md'), 'utf8'));
  assert.deepEqual(cfg.errors, []);
  assert.equal(cfg.project['name'], '회귀한 약사가 동네약국을 살림');
  assert.deepEqual(cfg.ranges.map((r) => [r.start, r.end]).slice(0, 2), [[1, 25], [26, 50]]);
  const plan = parsePlan('- [x] EP001 — PASS\n- [x] EP002 - PASS\n* [X] EP003: PASS\n- [△] EP004 부분\n- [ ] EP005\n');
  assert.deepEqual([...plan].map(([n, e]) => [n, e.mark]), [[1, 'x'], [2, 'x'], [3, 'x'], [4, '△'], [5, ' ']]);
  assert.equal(parseVerdict('# 보고서 (REWRITE 후 재검증)\n\n## 판정: PASS\n'), 'PASS');
  assert.equal(parseVerdict('판정: **REVISE**'), 'REVISE');
  assert.equal(parseVerdict('결과 없음'), undefined);
  assert.equal(typeof parseStatusFile('# g\n- a: done (attempt 1)\nupdated: x\n'), 'object');
  assert.equal(typeof parseStatusFile('# g\n- a: ok\nupdated: x\n'), 'string');
});

test('사용법 오류: 디렉토리 없음, 인자 없음, --episodes 0, --profile x (V4.6)', async () => {
  for (const args of [[path.join(tmpDir(), 'none')], [], [BASELINE, '--episodes', '0'], [BASELINE, '--profile', 'x'], [BASELINE, BASELINE]]) {
    const io = bufferOutput();
    assert.equal(await main(['verify-project', ...args], io), 2, args.join(' '));
  }
});
