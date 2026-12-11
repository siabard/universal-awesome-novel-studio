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
import { parsePlan, parseSmellDiagnosis, parseSmellPlan, parseStatusFile, parseVerdict } from '../lib/verify/records.ts';
import { main } from '../ns.ts';
import { REPO_ROOT, tmpDir } from './helpers.ts';
import { addSmell, makeProject, TITLE } from './verify-fixture.ts';

const BASELINE = path.join(REPO_ROOT, 'examples', 'mini-novel', '_baseline', 'claude-code');
const EXPECTED_MD = path.join(REPO_ROOT, 'examples', 'mini-novel', 'expected.md');

function statuses(r: VerifyReport): Record<string, string> {
  return Object.fromEntries(r.items.map((i) => [i.id, i.status]));
}

const BLACKBOARD = ['V-C5', 'V-B1', 'V-B2', 'V-B3', 'V-B4'];
const SMELL = ['V-X1', 'V-X2', 'V-X3'];

/** smell을 실행하지 않은 프로젝트: smell 규칙은 두 프로필 모두 N/A (S4 D2, D3) */
function allPass(profile: Profile): Record<string, string> {
  return Object.fromEntries(RULES.map((r) => [r.id, SMELL.includes(r.id) || (profile === 'upstream' && BLACKBOARD.includes(r.id)) ? 'N/A' : 'PASS']));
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
  assert.equal(io.stdout.at(-1), '합계: PASS 17, FAIL 0, WARN 0, N/A 8');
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

/** smell 산출물을 더한 ported 프로젝트. RESIDUAL(EP002)과 report(EP003)가 있어 V-X1은 WARN이다 */
function smellProject(): string {
  const dir = makeProject('ported');
  addSmell(dir);
  return dir;
}
const SMELL_OK = { ...allPass('ported'), 'V-X1': 'WARN', 'V-X2': 'PASS', 'V-X3': 'PASS' };

test('smell 정상 산출물: CLEAN·RESIDUAL·report·파일 대상. RESIDUAL만 WARN이고 upstream이면 N/A (S4 V1.2, V1.4)', () => {
  const dir = smellProject();
  const r = verify(dir);
  assert.deepEqual(statuses(r), SMELL_OK, r.items.flatMap((i) => i.details).join(' | '));
  assert.deepEqual(detailsOf(r, 'V-X1'), ['EP002: 잔여 검출 4건으로 끝났다 (revision/_workspace/smell/smell_plan.md:6)']);
  // 미완료 [ ]도 WARN이고 구조 위반이 아니다
  edit(dir, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace('- [x] EPf01 CLEAN (attempt 1)', '- [x] EPf01 CLEAN (attempt 1)\n- [ ] EP004'));
  assert.deepEqual(statuses(verify(dir)), SMELL_OK);
  assert.ok(detailsOf(verify(dir), 'V-X1').some((d) => d.startsWith('EP004: 미완료 [ ]')));
  // --episodes와 무관하게 진행 기록의 모든 대상을 본다
  fs.rmSync(path.join(dir, 'revision', '_workspace', 'smell', 'ep002', 'diagnosis-3.md'));
  assert.equal(statuses(verify(dir, undefined, 1))['V-X2'], 'FAIL');
  assert.deepEqual(statuses(verify(smellProject(), 'upstream')), allPass('upstream'));
});

test('smell 위반: 보고서 누락, 첫 줄 형식, 판정 불일치, 백업 누락, 응답 attempt, 진행 기록 형식 — 해당 규칙만 FAIL (S4 V1.3)', () => {
  const cases: [string, (dir: string) => void, string, RegExp][] = [
    ['진단 보고서 누락', (d) => fs.rmSync(path.join(d, 'revision/_workspace/smell/ep001/diagnosis-2.md')), 'V-X2', /ep001\/diagnosis-2\.md가 없다/],
    ['진단 첫 줄 형식', (d) => edit(d, 'revision/_workspace/smell/ep002/diagnosis-1.md', (s) => s.replace('# smell-detector 진단', '# 진단')), 'V-X2', /ep002\/diagnosis-1\.md: 첫 줄이/],
    ['진단 첫 줄 attempt', (d) => edit(d, 'revision/_workspace/smell/ep002/diagnosis-2.md', (s) => s.replace('(attempt 2)', '(attempt 1)')), 'V-X2', /EP002, 2와 다르다/],
    ['판정 줄 없음', (d) => edit(d, 'revision/_workspace/smell/ep003/diagnosis-1.md', (s) => s.replace('판정: SMELLY', '')), 'V-X2', /"판정: CLEAN\|SMELLY" 줄이 없다/],
    ['CLEAN인데 마지막 판정 SMELLY', (d) => edit(d, 'revision/_workspace/smell/ep001/diagnosis-2.md', (s) => s.replace('CLEAN', 'SMELLY')), 'V-X2', /CLEAN인데 진단 2의 판정은 SMELLY/],
    ['report 판정 불일치', (d) => edit(d, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace('report SMELLY', 'report CLEAN')), 'V-X2', /report CLEAN인데 진단 1의 판정은 SMELLY/],
    ['변경 보고서 누락', (d) => fs.rmSync(path.join(d, 'revision/_workspace/smell/ep002/changes-2.md')), 'V-X3', /ep002\/changes-2\.md가 없다/],
    ['백업 파일 누락', (d) => fs.rmSync(path.join(d, 'revision/_workspace/smell/backup/ep001.r1.md')), 'V-X3', /backup\/ep001\.r1\.md가 없다/],
    ['진행 기록에 백업 없음', (d) => edit(d, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace(', backup ep001.r1.md', '')), 'V-X3', /EP001: 교정 기록이 있는데 진행 기록에 백업이 없다/],
    ['응답 attempt 불일치', (d) => edit(d, 'revision/_workspace/_status/smell-rewrite-ep001.md', (s) => s.replace('(attempt 1)', '(attempt 2)')), 'V-X3', /attempt 1가 상태 파일의 attempt 2와 다르다/],
    ['상태 파일 pending', (d) => edit(d, 'revision/_workspace/_status/smell-detect-ep003.md', (s) => s.replace(': done', ': pending')), 'V-X3', /smell-detect-ep003\.md: smell-detector가 pending/],
    ['진행 기록 형식', (d) => edit(d, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace('- [x] EPf01 CLEAN (attempt 1)', '- [x] EPf01 끝남')), 'V-X1', /smell_plan\.md:\d+행: 대상 줄 형식이 아니다/],
    ['완료인데 attempt 없음', (d) => edit(d, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace('EPf01 CLEAN (attempt 1)', 'EPf01 CLEAN')), 'V-X1', /완료 \[x\]인데 attempt가 없다/],
    ['파일 대상 표 누락', (d) => edit(d, 'revision/_workspace/smell/smell_plan.md', (s) => s.replace('| f01 | drafts/외전-1.md |', '')), 'V-X1', /파일 대상 f01가 "## 파일 대상" 표에 없다/],
  ];
  for (const [name, mutate, id, detail] of cases) {
    const dir = smellProject();
    mutate(dir);
    const r = verify(dir);
    const want = { ...SMELL_OK, [id]: 'FAIL' };
    assert.deepEqual(statuses(r), want, `${name}: ${r.items.flatMap((i) => i.details).join(' | ')}`);
    assert.ok(detailsOf(r, id).some((d) => detail.test(d)), `${name}: ${detailsOf(r, id).join(' | ')}`);
  }
  // smell 디렉토리는 있는데 진행 기록이 없으면 세 규칙 모두 FAIL
  const dir = smellProject();
  fs.rmSync(path.join(dir, 'revision/_workspace/smell/smell_plan.md'));
  assert.deepEqual(statuses(verify(dir)), { ...SMELL_OK, 'V-X1': 'FAIL', 'V-X2': 'FAIL', 'V-X3': 'FAIL' });
});

test('파서: smell 진행 기록과 진단 보고서', () => {
  const p = parseSmellPlan('# smell\n\n## 대상\n\n- [x] EP001 CLEAN (attempt 2, backup ep001.r1.md)\n- [x] EP012 RESIDUAL 3 (attempt 3, backup ep012.r2.md)\n- [ ] EP004 (report SMELLY, attempt 1)\n- [ ] EP005 (backup ep005.r1.md)\n- [ ] EPf01\n\n## 파일 대상\n\n| 번호 | 경로 |\n|---|---|\n| f01 | drafts/외전-1.md |\n');
  assert.deepEqual(p.errors, []);
  assert.deepEqual(
    p.entries.map(({ line: _, ...e }) => e),
    [
      { done: true, id: '001', outcome: 'CLEAN', attempt: 2, backup: 'ep001.r1.md' },
      { done: true, id: '012', outcome: 'RESIDUAL', residual: 3, attempt: 3, backup: 'ep012.r2.md' },
      { done: false, id: '004', report: 'SMELLY', attempt: 1 },
      { done: false, id: '005', backup: 'ep005.r1.md' },
      { done: false, id: 'f01' },
    ],
  );
  assert.deepEqual([...p.files], [['f01', 'drafts/외전-1.md']]);
  assert.equal(parseSmellPlan('## 대상\n- [ ] EP001 CLEAN\n- [x] EP002 (report CLEAN, attempt 1)\n').errors.length, 3);
  assert.deepEqual(parseSmellDiagnosis('# smell-detector 진단 EPf01 (attempt 2)\n\n**판정:** SMELLY\n'), { id: 'f01', attempt: 2, verdict: 'SMELLY' });
  assert.equal(parseSmellDiagnosis('# smell-detector 진단 EP001\n판정: CLEAN\n'), undefined);
});

test('사용법 오류: 디렉토리 없음, 인자 없음, --episodes 0, --profile x (V4.6)', async () => {
  for (const args of [[path.join(tmpDir(), 'none')], [], [BASELINE, '--episodes', '0'], [BASELINE, '--profile', 'x'], [BASELINE, BASELINE]]) {
    const io = bufferOutput();
    assert.equal(await main(['verify-project', ...args], io), 2, args.join(' '));
  }
});
