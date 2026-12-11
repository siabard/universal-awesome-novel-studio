// ns install (P3-T07, Phase 3 D1, D15 ~ D18, Q2, Q8, ADR-0013, validation V9)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import { main } from '../ns.ts';
import { tmpDir, writeFiles } from './helpers.ts';
import { fixtureRoot, readTreeDir } from './render/helpers.ts';

const root = fixtureRoot();

async function ns(...args: string[]) {
  const io = bufferOutput();
  const code = await main(args, io, root);
  return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n') };
}

const NOVEL = {
  'design/bootstrap.md': '# 부트스트랩\n',
  'episode/ep001.md': '1화 본문\n',
  'revision/log.md': '기록\n',
  '_workspace/_status/polish-p1-ep001.md': '# polish-p1-ep001\n- rule-checker: done (attempt 1)\nupdated: 완료\n',
  '_workspace/_handoff/a__b.md': '# 핸드오프\n',
  '_workspace/_replies/polish-p3-ep001/revision-reviewer.md': '# revision-reviewer 응답\n',
  'novel-config.md': 'writing_rules: WRITING_RULES.md\n',
};

function snapshot(dir: string): Map<string, string> {
  return readTreeDir(dir);
}

test('빈 디렉토리 설치 결과 == build 출력 (D1, V9.2): 5개 호스트 + 픽스처 호스트', async () => {
  for (const [host, extra] of [
    ['claude-code', []],
    ['pi', []],
    ['pi', ['--level', 'L2', '--model', 'm1', '--thinking', 'low']],
    ['oh-my-pi', []],
    ['antigravity', []],
    ['generic', []],
    ['testproc', ['--mode', 'copy']],
  ] as [string, string[]][]) {
    const out = path.join(tmpDir(), 'build');
    const target = path.join(tmpDir(), 'novel');
    assert.equal((await ns('build', '--host', host, ...extra, '--out', out)).code, 0, host);
    const r = await ns('install', '--host', host, ...extra, '--target', target);
    assert.equal(r.code, 0, `${host}: ${r.err}`);
    assert.match(r.out, /대상 디렉토리를 만들었다/);
    assert.deepEqual(snapshot(target), snapshot(out), host);
  }
});

test('멱등: 두 번째 설치는 파일을 하나도 바꾸지 않는다 (D18, V9.3)', async () => {
  const target = tmpDir();
  writeFiles(target, NOVEL);
  assert.equal((await ns('install', '--host', 'claude-code', '--target', target)).code, 0);
  const before = snapshot(target);
  const mtimes = new Map([...before.keys()].map((p) => [p, fs.statSync(path.join(target, p)).mtimeMs]));
  const r = await ns('install', '--host', 'claude-code', '--target', target);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /\[결과\] 새로 만듦 0, 갱신 0, 그대로 \d+, 보호\(\.new\) 0, 재생성 0, 제거 0, 남김 0/);
  assert.deepEqual(snapshot(target), before);
  for (const [p, m] of mtimes) assert.equal(fs.statSync(path.join(target, p)).mtimeMs, m, p);
});

test('기존 AGENTS.md: 블록 밖 바이트 보존, 블록 추가·갱신 (D15, V9.4)', async () => {
  const target = tmpDir();
  const user = '# 내 프로젝트 메모\n\n여기는 사용자 내용이다.\n';
  writeFiles(target, { 'AGENTS.md': user });
  assert.equal((await ns('install', '--host', 'pi', '--target', target)).code, 0);
  const a1 = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
  assert.ok(a1.startsWith(`${user}\n<!-- novel-studio:begin -->\n`));
  assert.ok(a1.includes('능력 수준: L0'));
  // 블록 뒤에도 사용자 내용을 더하고, 수준을 바꿔 다시 설치
  fs.writeFileSync(path.join(target, 'AGENTS.md'), `${a1}\n## 뒤 메모\n`);
  assert.equal((await ns('install', '--host', 'pi', '--level', 'L2', '--target', target)).code, 0);
  const a2 = fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
  assert.ok(a2.startsWith(`${user}\n<!-- novel-studio:begin -->\n`));
  assert.ok(a2.endsWith('<!-- novel-studio:end -->\n\n## 뒤 메모\n'));
  assert.ok(a2.includes('능력 수준: L2'));
  const ij = JSON.parse(fs.readFileSync(path.join(target, '.novel-studio', 'install.json'), 'utf8'));
  assert.equal(ij.files['AGENTS.md'].kind, 'block');
});

test('마커 손상: 실패(종료 코드 1)하고 아무것도 쓰지 않는다 (D15, V9.4)', async () => {
  const target = tmpDir();
  const broken = '메모\n<!-- novel-studio:begin -->\n반쪽\n';
  writeFiles(target, { 'AGENTS.md': broken });
  const r = await ns('install', '--host', 'generic', '--target', target);
  assert.equal(r.code, 1);
  assert.match(r.err, /AGENTS\.md: novel-studio 마커가 손상되었다/);
  assert.deepEqual([...snapshot(target)], [['AGENTS.md', broken]]);
});

test('WRITING_RULES.md 생성 조건 (Q8, ADR-0013, V9.5)', async () => {
  // CLAUDE.md에 사용자 내용 -> 만들지 않고 안내
  const t1 = tmpDir();
  writeFiles(t1, { 'CLAUDE.md': '# 집필 규칙\n- 3인칭\n' });
  const r1 = await ns('install', '--host', 'claude-code', '--target', t1);
  assert.equal(r1.code, 0, r1.err);
  assert.ok(!fs.existsSync(path.join(t1, 'WRITING_RULES.md')));
  assert.match(r1.out, /\[안내\] WRITING_RULES\.md를 만들지 않았다: CLAUDE\.md에 집필 규칙으로 보이는 내용이 있다/);
  const c1 = fs.readFileSync(path.join(t1, 'CLAUDE.md'), 'utf8');
  assert.ok(c1.startsWith('# 집필 규칙\n- 3인칭\n\n<!-- novel-studio:begin -->'));
  assert.ok(!('WRITING_RULES.md' in JSON.parse(fs.readFileSync(path.join(t1, '.novel-studio', 'install.json'), 'utf8')).files));
  // 다시 설치해도 CLAUDE.md의 사용자 내용 때문에 여전히 만들지 않는다
  assert.equal((await ns('install', '--host', 'claude-code', '--target', t1)).code, 0);
  assert.ok(!fs.existsSync(path.join(t1, 'WRITING_RULES.md')));
  // CLAUDE.md 없음 -> 만든다 (seed)
  const t2 = tmpDir();
  assert.equal((await ns('install', '--host', 'claude-code', '--target', t2)).code, 0);
  assert.ok(fs.existsSync(path.join(t2, 'WRITING_RULES.md')));
  // 이미 있음 -> 건드리지 않는다
  const t3 = tmpDir();
  writeFiles(t3, { 'WRITING_RULES.md': '내 규칙\n' });
  assert.equal((await ns('install', '--host', 'pi', '--target', t3)).code, 0);
  assert.equal(fs.readFileSync(path.join(t3, 'WRITING_RULES.md'), 'utf8'), '내 규칙\n');
  assert.ok(!fs.existsSync(path.join(t3, 'WRITING_RULES.md.new')));
});

test('다른 호스트 위 install: 옵션 없으면 2, --switch-host면 전환하고 산출물은 그대로 (Q2, V9.7)', async () => {
  const target = tmpDir();
  writeFiles(target, NOVEL);
  assert.equal((await ns('install', '--host', 'claude-code', '--target', target)).code, 0);
  const novelBefore = new Map([...snapshot(target)].filter(([p]) => p in NOVEL || p === 'WRITING_RULES.md'));
  const r = await ns('install', '--host', 'pi', '--target', target);
  assert.equal(r.code, 2);
  assert.match(r.err, /다른 호스트\(claude-code\)가 설치되어 있다.*--switch-host/);
  assert.ok(fs.existsSync(path.join(target, '.claude', 'skills', 'ns-propose', 'SKILL.md')));
  const s = await ns('install', '--host', 'pi', '--switch-host', '--target', target);
  assert.equal(s.code, 0, s.err);
  assert.match(s.out, /호스트 전환: claude-code -> pi/);
  const after = snapshot(target);
  assert.ok(![...after.keys()].some((p) => p.startsWith('.claude/') || p === 'CLAUDE.md'));
  assert.ok(after.has('.pi/prompts/ns-propose.md'));
  for (const [p, c] of novelBefore) assert.equal(after.get(p), c, p);
  assert.equal(JSON.parse(after.get('.novel-studio/install.json')!).host, 'pi');
});

test('수준 변경 재설치(L0 -> L2): 렌더링이 바뀌는 파일만 바뀐다', async () => {
  const target = tmpDir();
  assert.equal((await ns('install', '--host', 'pi', '--target', target)).code, 0);
  const before = snapshot(target);
  const r = await ns('install', '--host', 'pi', '--level', 'L2', '--target', target);
  assert.equal(r.code, 0, r.err);
  const after = snapshot(target);
  assert.deepEqual([...after.keys()], [...before.keys()]);
  const changed = [...after.keys()].filter((p) => after.get(p) !== before.get(p)).sort();
  const skillsWithGroups = ['create', 'design-big', 'design-small', 'polish', 'propose', 'rewrite', 'smell'].map((s) => `.novel-studio/skills/${s}/SKILL.md`);
  assert.deepEqual(changed, ['.novel-studio/install.json', '.novel-studio/protocol/capability-levels.md', ...skillsWithGroups, 'AGENTS.md'].sort());
});

test('저장소 안 대상은 거부한다 (D17)', async () => {
  const r = await ns('install', '--host', 'pi', '--target', path.join(root, 'novel'));
  assert.equal(r.code, 2);
  assert.match(r.err, /대상이 이 하네스 저장소 안에 있다/);
  assert.ok(!fs.existsSync(path.join(root, 'novel')));
  assert.equal((await ns('install', '--host', 'pi', '--target', root)).code, 2);
});

test('사용법 오류: --target 없음, 모르는 호스트', async () => {
  assert.equal((await ns('install', '--host', 'pi')).code, 2);
  assert.equal((await ns('install', '--host', 'nope', '--target', tmpDir())).code, 2);
  assert.equal((await ns('install', '--host', 'claude-code', '--model', 'x', '--target', tmpDir())).code, 2);
});
