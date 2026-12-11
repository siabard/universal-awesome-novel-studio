// ns check 설치 모드 (P4-T01, Phase 4 D3 ~ D5, D7, validation V2)
// 모든 호스트 × 지원 수준 × stub/copy 빌드 출력은 PASS. 위반을 하나씩 넣으면 해당 항목만 기대한 결과가 된다.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { bufferOutput } from '../lib/cli.ts';
import { runTargetChecks } from '../lib/check/target.ts';
import type { CheckResult } from '../lib/check/result.ts';
import { LEVELS, levelRank, listHostIds, loadHost } from '../lib/render/hosts.ts';
import { main } from '../ns.ts';
import { REPO_ROOT, tmpDir } from './helpers.ts';
import { fixtureRoot } from './render/helpers.ts';

const ALL_PASS = { I1: 'PASS', I2: 'PASS', I3: 'PASS', I4: 'PASS', I5: 'PASS', I6: 'PASS', I7: 'PASS', I8: 'PASS' };

async function build(host: string, ...extra: string[]): Promise<string> {
  const out = path.join(tmpDir('ns-check-target-'), 'novel');
  const io = bufferOutput();
  const code = await main(['build', '--host', host, '--out', out, ...extra], io);
  assert.equal(code, 0, io.stderr.join('\n'));
  return out;
}

function statuses(results: readonly CheckResult[]): Record<string, string> {
  return Object.fromEntries(results.map((r) => [r.id, r.status]));
}

function details(results: readonly CheckResult[], id: string): string[] {
  return results.find((r) => r.id === id)!.details;
}

const check = (target: string, strict = false) => runTargetChecks({ root: REPO_ROOT, target, strict });

function edit(dir: string, rel: string, f: (s: string) => string): void {
  const p = path.join(dir, ...rel.split('/'));
  fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8')));
}

const sha = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex');

test('모든 호스트 × 지원 수준 × stub/copy 빌드 출력은 I1 ~ I8 PASS (V2.1)', async () => {
  let n = 0;
  for (const id of listHostIds(path.join(REPO_ROOT, 'hosts'))) {
    const host = loadHost(path.join(REPO_ROOT, 'hosts'), id);
    for (const level of LEVELS.filter((l) => levelRank(l) <= levelRank(host.maxLevel))) {
      for (const mode of ['stub', 'copy']) {
        const extra = host.childModelOptions && level !== 'L0' ? ['--model', 'm1', '--thinking', 'medium'] : [];
        const dir = await build(id, '--level', level, '--mode', mode, ...extra);
        const r = check(dir);
        assert.deepEqual(statuses(r), ALL_PASS, `${id} ${level} ${mode}: ${r.flatMap((x) => x.details).join(' | ')}`);
        n++;
      }
    }
  }
  assert.equal(n, 26);
});

test('I2: 기록 파일 삭제는 FAIL, 사용자 수정은 WARN(--strict면 FAIL), seed 삭제는 WARN (V2.2, V2.6)', async () => {
  const a = await build('pi');
  fs.rmSync(path.join(a, '.pi', 'prompts', 'ns-create.md'));
  const ra = check(a);
  assert.deepEqual(statuses(ra), { ...ALL_PASS, I2: 'FAIL', I3: 'FAIL' });
  assert.ok(details(ra, 'I2').includes(".pi/prompts/ns-create.md: 기록된 파일이 없다. 'node tools/ns.ts update --target ...'로 다시 만든다"));

  const b = await build('pi');
  edit(b, '.novel-studio/agents/rule-checker.md', (s) => `${s}\n작가 메모\n`);
  assert.deepEqual(statuses(check(b)), { ...ALL_PASS, I2: 'WARN' });
  assert.deepEqual(statuses(check(b, true)), { ...ALL_PASS, I2: 'FAIL' });
  const io = bufferOutput();
  assert.equal(await main(['check', '--target', b], io), 0);
  const io2 = bufferOutput();
  assert.equal(await main(['check', '--target', b, '--strict'], io2), 1);

  const c = await build('pi');
  fs.rmSync(path.join(c, 'WRITING_RULES.md'));
  assert.deepEqual(statuses(check(c)), { ...ALL_PASS, I2: 'WARN' });
});

test('I4: 남은 설치 시점 자리표시자', async () => {
  const dir = await build('claude-code');
  edit(dir, '.novel-studio/skills/polish/SKILL.md', (s) => s.replace('\n', '\n{{NS_ROOT}}\n'));
  const r = check(dir);
  assert.deepEqual(statuses(r), { ...ALL_PASS, I2: 'WARN', I4: 'FAIL' });
  assert.ok(details(r, 'I4').some((d) => /\.novel-studio\/skills\/polish\/SKILL\.md:2: \{\{NS_ROOT\}\}/.test(d)));
});

test('I5: 렌더링되지 않은 ns-invoke 펜스, 표지 짝 깨짐, 역할 작업 지시 첫 문단 변조, 그룹 목록 (V2.5)', async () => {
  const a = await build('claude-code');
  edit(a, '.novel-studio/skills/create/SKILL.md', (s) => `${s}\n\`\`\`ns-invoke\ngroup: x\n\`\`\`\n`);
  const ra = check(a);
  assert.deepEqual(statuses(ra), { ...ALL_PASS, I2: 'WARN', I5: 'FAIL' });
  assert.ok(details(ra, 'I5').some((d) => d.includes('렌더링되지 않은 ns-invoke 펜스')));

  const b = await build('claude-code');
  edit(b, '.novel-studio/skills/polish/SKILL.md', (s) => s.replace('<!-- /ns-invoke -->\n', ''));
  const rb = check(b);
  assert.equal(statuses(rb)['I5'], 'FAIL');
  assert.ok(details(rb, 'I5').some((d) => d.includes('표지 주석이 닫히기 전에 다시 열렸다')));

  const c = await build('pi', '--level', 'L2');
  edit(c, '.novel-studio/skills/polish/SKILL.md', (s) =>
    s.replace('[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/story-analyst.md를', '[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를'),
  );
  const rc = check(c);
  assert.deepEqual(statuses(rc), { ...ALL_PASS, I2: 'WARN', I5: 'FAIL' });
  assert.ok(details(rc, 'I5').some((d) => /역할 story-analyst\(줄 \d+\)의 작업 지시가 역할 정의 문단으로 시작하지 않는다/.test(d)));

  // 블록 하나를 통째로 지우면 짝은 맞지만 정본과 그룹 목록이 다르다
  const d = await build('generic');
  edit(d, '.novel-studio/skills/propose/SKILL.md', (s) => s.replace(/<!-- ns-invoke group=propose-proposals [\s\S]*?<!-- \/ns-invoke -->\n/, ''));
  const rd = check(d);
  assert.deepEqual(statuses(rd), { ...ALL_PASS, I2: 'WARN', I5: 'FAIL' });
  assert.ok(details(rd, 'I5').some((x) => x.includes('호출 블록이 정본과 다르다')));
});

test('I6: 정본·공통 조각에서 온 줄의 금지 토큰은 FAIL, 호스트 조각 줄의 같은 토큰은 PASS (V2.4)', async () => {
  const dir = await build('claude-code');
  const skill = fs.readFileSync(path.join(dir, '.novel-studio', 'skills', 'polish', 'SKILL.md'), 'utf8');
  // 호스트 조각(run-L2.md)에서 온 줄에는 원래 호스트 도구 이름이 있다
  assert.match(skill, /Agent 도구로 아래 4개 서브에이전트를/);
  // 정본에서 온 줄(원본 프롬프트)에 같은 토큰을 넣는다
  edit(dir, '.novel-studio/skills/polish/SKILL.md', (s) => s.replace('Rule Check Report 형식으로 출력.', 'Rule Check Report 형식으로 Agent 도구로 출력.'));
  // 공통 조각(templates/render/output.md)에서 온 줄에도 넣는다
  edit(dir, '.novel-studio/skills/create/SKILL.md', (s) => s.replace('[출력] 이 작업의 결과는', '[출력] subagent_type 이 작업의 결과는'));
  const r = check(dir);
  assert.deepEqual(statuses(r), { ...ALL_PASS, I2: 'WARN', I6: 'FAIL' });
  const d = details(r, 'I6');
  assert.ok(d.some((x) => /^\.novel-studio\/skills\/polish\/SKILL\.md:\d+:\d+ \[agent-tool\] /.test(x)), d.join(' | '));
  assert.ok(d.some((x) => /^\.novel-studio\/skills\/create\/SKILL\.md:\d+:\d+ \[subagent-type\] /.test(x)), d.join(' | '));
  // {{HOST}} 자리의 호스트 이름은 허용한다 (protocol/capabilities.md 3장, AGENTS.md 블록)
  const caps = fs.readFileSync(path.join(dir, '.novel-studio', 'protocol', 'capabilities.md'), 'utf8');
  assert.match(caps, /이 설치의 호스트\(Claude Code\)/);
});

test('I7: 컨텍스트 파일 마커 손상', async () => {
  const dir = await build('claude-code');
  edit(dir, 'CLAUDE.md', (s) => s.replace('<!-- novel-studio:end -->', ''));
  const r = check(dir);
  assert.deepEqual(statuses(r), { ...ALL_PASS, I7: 'FAIL' });
  assert.ok(details(r, 'I7').some((d) => d.includes('CLAUDE.md: novel-studio 마커가 손상되었다')));
});

test('I3·I8: 접두사 없는 노출 스킬(기록됨), 호스트 에이전트 등록 파일', async () => {
  const a = await build('claude-code');
  const stub = '---\nname: create\ndescription: "x"\n---\n';
  fs.mkdirSync(path.join(a, '.claude', 'skills', 'create'), { recursive: true });
  fs.writeFileSync(path.join(a, '.claude', 'skills', 'create', 'SKILL.md'), stub);
  edit(a, '.novel-studio/install.json', (s) => {
    const j = JSON.parse(s) as { files: Record<string, unknown> };
    j.files['.claude/skills/create/SKILL.md'] = { kind: 'managed', sha256: sha(stub) };
    return JSON.stringify(j, null, 2) + '\n';
  });
  const ra = check(a);
  assert.deepEqual(statuses(ra), { ...ALL_PASS, I3: 'FAIL' });
  assert.ok(details(ra, 'I3').some((d) => d.includes('.claude/skills/create: 노출 스킬 이름에 ns- 접두사가 없다')));

  const b = await build('claude-code');
  fs.mkdirSync(path.join(b, '.claude', 'agents'), { recursive: true });
  fs.writeFileSync(path.join(b, '.claude', 'agents', 'ns-rule-checker.md'), '---\nname: ns-rule-checker\n---\n');
  fs.writeFileSync(path.join(b, '.claude', 'agents', 'my-own-agent.md'), '---\nname: my-own-agent\n---\n');
  const rb = check(b);
  assert.deepEqual(statuses(rb), { ...ALL_PASS, I8: 'FAIL' });
  assert.deepEqual(details(rb, 'I8'), ['.claude/agents/ns-rule-checker.md: 호스트 에이전트 등록 파일은 만들지 않는다 (ADR-0014)']);
});

test('확장: 확장 이전 설치본은 I3 경고만, 확장 그룹 변조는 I5, 접두사 없는 /smell은 I6 (S1-T05, Q6)', async () => {
  const root = fixtureRoot();
  fs.rmSync(path.join(root, 'extensions'), { recursive: true });
  const old = path.join(tmpDir('ns-check-target-'), 'novel');
  const io = bufferOutput();
  assert.equal(await main(['build', '--host', 'pi', '--out', old], io, root), 0, io.stderr.join('\n'));
  const ro = check(old);
  assert.deepEqual(statuses(ro), { ...ALL_PASS, I3: 'WARN' });
  assert.ok(details(ro, 'I3').some((d) => /^확장 smell가 설치되어 있지 않다/.test(d)));

  const a = await build('pi');
  edit(a, '.novel-studio/skills/smell/SKILL.md', (s) => s.replaceAll('smell-rewrite-ep{NNN}', 'smell-fix-ep{NNN}'));
  const ra = check(a);
  assert.deepEqual(statuses(ra), { ...ALL_PASS, I2: 'WARN', I5: 'FAIL' });
  assert.ok(details(ra, 'I5').some((d) => /^\.novel-studio\/skills\/smell\/SKILL\.md: 호출 블록이 정본과 다르다/.test(d)));

  const b = await build('pi');
  edit(b, '.novel-studio/skills/smell/SKILL.md', (s) => `${s}\n다 쓰면 /smell 을 실행한다\n`);
  const rb = check(b);
  assert.deepEqual(statuses(rb), { ...ALL_PASS, I2: 'WARN', I6: 'FAIL' });
  assert.ok(details(rb, 'I6').some((d) => /^\.novel-studio\/skills\/smell\/SKILL\.md:\d+:\d+ \[extension-unprefixed\]/.test(d)));
});

test('I1: 저장소와 버전이 다르면 경고하고 정본 대조 항목은 건너뛴다 (D5, V2.7)', async () => {
  const dir = await build('pi');
  edit(dir, '.novel-studio/install.json', (s) => s.replace(/"commit": "[0-9a-f]{40}"/, `"commit": "${'1'.repeat(40)}"`));
  const r = check(dir);
  assert.deepEqual(statuses(r), { ...ALL_PASS, I1: 'WARN', I5: 'WARN', I6: 'SKIP' });
  const io = bufferOutput();
  assert.equal(await main(['check', '--target', dir], io), 0);
  assert.ok(io.stdout.some((l) => l === 'SKIP I6 forbidden-tokens 금지 토큰 (줄 출처)'));

  const bad = await build('pi');
  edit(bad, '.novel-studio/install.json', (s) => s.replace('"schema": 1', '"schema": 7'));
  const rb = check(bad);
  assert.equal(statuses(rb)['I1'], 'FAIL');
  assert.ok(rb.slice(1).every((x) => x.status === 'SKIP'));
});

test('사용법 오류: 없는 디렉토리, install.json이 없는 디렉토리, 빈 --target (V2.8)', async () => {
  for (const args of [['--target', path.join(tmpDir(), 'none')], ['--target', tmpDir()], ['--target', '']]) {
    const io = bufferOutput();
    assert.equal(await main(['check', ...args], io), 2, args.join(' '));
    assert.ok(io.stderr.some((l) => l.startsWith('사용법 오류:')));
  }
});
