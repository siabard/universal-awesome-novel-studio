// Pi 어댑터 (P3-T02, Phase 3 D9, D13, D14, D23, H-07, validation V3)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import { renderTree, repoSources, type RenderOptions } from '../../lib/render/tree.ts';
import { N_AGENTS, N_EXPOSED, N_SKILLS, REPO_ROOT } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const host = loadHost(src.hostsDir, 'pi');
const render = (level: Level, extra: Partial<RenderOptions> = {}) => renderTree(src, { host, level, mode: 'stub', ...extra });
const SKILLS = fs.readdirSync(path.join(REPO_ROOT, 'core', 'skills')).sort();

function section(content: string, group: string): string {
  const esc = group.replace(/[{}]/g, '\\$&');
  const m = new RegExp(`(?:\\*\\*리서치 사전 점검\\*\\*[^\\n]*\\n\\n(?:- [^\\n]*\\n)+\\n)?<!-- ns-invoke group=${esc} [\\s\\S]*?<!-- /ns-invoke -->\\n`).exec(content);
  assert.ok(m, group);
  return m[0];
}

const REPRESENTATIVE: [string, string][] = [
  ['polish', 'polish-p1-ep{NNN}'],
  ['create', 'create-p1-ep{NNN}'],
  ['propose', 'propose-research'],
];

test('Pi: 모든 수준·모델 조합에서 사후 검사 통과 (V3.7)', () => {
  for (const [level, extra] of [
    ['L0', {}],
    ['L1', {}],
    ['L2', {}],
    ['L2', { model: 'anthropic/claude-x', thinking: 'medium' }],
  ] as const) {
    const r = render(level, extra);
    assert.deepEqual(postcheckTree(r.tree, host, r.installJson), [], `${level} ${JSON.stringify(extra)}`);
  }
});

test('Pi: 산출물 구조 (V3.1)', () => {
  const r = render('L0');
  const paths = [...r.tree.keys()];
  assert.equal(paths.filter((p) => /^\.pi\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
  assert.equal(paths.filter((p) => /^\.pi\/prompts\/ns-[a-z-]+\.md$/.test(p)).length, N_EXPOSED);
  assert.equal(paths.filter((p) => p.startsWith('.pi/')).length, N_SKILLS + N_EXPOSED);
  assert.equal(paths.filter((p) => p.startsWith('.novel-studio/agents/')).length, N_AGENTS);
  assert.equal(paths.filter((p) => p.startsWith('.novel-studio/protocol/')).length, 5);
  assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'WRITING_RULES.md']);
  assert.deepEqual(checkExposure(r.tree, host), []);
  const ij = JSON.parse(r.installJson);
  assert.equal(ij.host, 'pi');
  assert.equal(ij.level, 'L0');
});

test('Pi: 스텁 frontmatter와 본문, 명령 파일 12개 (V3.2)', () => {
  const r = render('L0');
  for (const s of SKILLS) {
    const stub = r.tree.get(`.pi/skills/ns-${s}/SKILL.md`)!.content;
    const core = fs.readFileSync(path.join(REPO_ROOT, 'core', 'skills', s, 'SKILL.md'), 'utf8');
    assert.ok(stub.startsWith(`---\nname: ns-${s}\n${core.split('\n').find((l) => l.startsWith('description: '))}\n---\n`), s);
    assert.ok(stub.includes(`\`.novel-studio/skills/${s}/SKILL.md\`를 읽고`), s);
    // Pi 스킬은 인자를 치환하지 않고 스킬 뒤에 붙인다(실측). 스텁에는 인자 줄이 없다
    assert.ok(!stub.includes('$ARGUMENTS'), s);
    const cmd = r.tree.get(`.pi/prompts/ns-${s}.md`)!.content;
    assert.match(cmd, /^---\ndescription: "[^"\n]+"\n---\n/, s);
    assert.ok(cmd.includes(`\`.novel-studio/skills/${s}/SKILL.md\`를 읽고`) && cmd.includes('$ARGUMENTS'), s);
  }
  assert.ok(r.tree.get('.pi/prompts/ns-lint.md')!.content.includes('`.novel-studio/skills/polish/SKILL.md`'));
  assert.ok(r.tree.get('.pi/prompts/ns-revise.md')!.content.includes('`.novel-studio/skills/rewrite/SKILL.md`'));
});

test('Pi: L0 기본과 알림, trust 안내 (V3.4, V3.5)', () => {
  const r = render('L0');
  const polish = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  assert.ok(polish.includes('[알림] 이 설치는 능력 수준 L0에서 실행한다.'));
  assert.ok(polish.includes('3. **역할 연기.**'));
  assert.doesNotMatch(polish, /pi -p/);
  const agents = r.tree.get('AGENTS.md')!.content;
  assert.ok(agents.includes('- 호스트: Pi'));
  assert.ok(agents.includes('- 능력 수준: L0 — 서브에이전트 없이'));
  assert.match(agents, /신뢰하기 전에는 프로젝트의 스킬\(`\.pi\/skills\/`\)과 명령\(`\.pi\/prompts\/`\)을 불러오지 않는다\. 그래서 승인 전에는 `\/ns-\*` 명령이 동작하지 않는다/);
  assert.ok(agents.includes('이 설치의 능력 수준은 L0이다.'));
  const rf = r.tree.get('.novel-studio/protocol/research-fallback.md')!.content;
  assert.ok(rf.includes('**웹 검색 MCP 서버 등록 (Pi)**'));
  assert.ok(rf.includes('pi mcp add <이름> --url <URL>'));
});

test('Pi: L2 명령 템플릿 (V3.3, D23, ADR-0014)', () => {
  const withModel = render('L2', { model: 'anthropic/claude-x', thinking: 'medium' });
  const plain = render('L2');
  const polish = withModel.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const p1 = section(polish, 'polish-p1-ep{NNN}');
  const dir = '{WORK_DIR}/_workspace/_tasks/polish-p1-ep{NNN}/';
  for (const role of ['rule-checker', 'story-analyst', 'platform-optimizer', 'alive-enhancer']) {
    assert.ok(
      p1.includes(`   ( pi -p --no-session --model anthropic/claude-x --thinking medium @"${dir}${role}.md" > "${dir}${role}.log" 2>&1; echo $? > "${dir}${role}.exit" ) &\n`),
      role,
    );
    assert.ok(p1.includes(`**역할 ${['rule-checker', 'story-analyst', 'platform-optimizer', 'alive-enhancer'].indexOf(role) + 1}. \`${role}\`** -> 작업 지시 파일 \`${dir}${role}.md\``), role);
  }
  assert.match(p1, /^ {3}wait$/m);
  assert.ok(p1.includes('[진행] 역할 4개를 병렬 실행 중이다. 끝날 때까지 출력이 없다.'));
  assert.ok(p1.includes('```text\n[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고'));
  // sequential 그룹은 & 없이 하나씩
  const p2 = section(polish, 'polish-p2-ep{NNN}');
  assert.match(p2, /^ {3}pi -p --no-session --model anthropic\/claude-x --thinking medium @"[^"]+revision-executor\.md" > "[^"]+\.log" 2>&1; echo \$\? > "[^"]+\.exit"$/m);
  assert.doesNotMatch(p2, /\) &$|^ {3}wait$/m);
  // 모델이 없으면 옵션이 없고, 스킬 헤더에 알림이 있다
  const plainPolish = plain.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  assert.doesNotMatch(plainPolish, /pi -p --no-session[^\n]*(--model|--thinking)/);
  assert.ok(plainPolish.includes('( pi -p --no-session @"'));
  assert.ok(plainPolish.includes('역할 프로세스(pi -p)는 Pi 기본 모델로 실행된다'));
  assert.ok(!polish.includes('Pi 기본 모델로 실행된다'));
  for (const r of [withModel, plain]) {
    for (const [, f] of r.tree) assert.ok(!f.content.includes('--append-system-prompt'));
  }
  assert.ok(plain.tree.get('AGENTS.md')!.content.includes('- 능력 수준: L2 — 역할을 `pi -p` 자식 프로세스로 실행하고'));
});

test('Pi: L1은 & 없이 역할마다 실행하고 L1 알림이 있다', () => {
  const r = render('L1', { model: 'm' });
  const polish = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const p1 = section(polish, 'polish-p1-ep{NNN}');
  assert.equal(p1.match(/^ {3}pi -p --no-session --model m @"/gm)?.length, 4);
  assert.doesNotMatch(p1, /\) &$|^ {3}wait$/m);
  assert.ok(p1.includes('원본에서 동시에 실행하던 역할들이다.'));
  assert.ok(polish.includes('[알림] 이 설치는 능력 수준 L1에서 실행한다.'));
});

for (const level of ['L0', 'L2'] as const) {
  test(`Pi: 대표 블록 스냅샷 ${level} (V3.3)`, () => {
    const r = render(level, level === 'L2' ? { model: 'anthropic/claude-x', thinking: 'medium' } : {});
    const parts = [`# 스냅샷: Pi ${level} 대표 블록 (실제 core/)`, ''];
    for (const [skill, group] of REPRESENTATIVE) {
      parts.push(`## ${skill} / ${group}`, '', section(r.tree.get(`.novel-studio/skills/${skill}/SKILL.md`)!.content, group));
    }
    matchSnapshot(`pi.${level}.md`, parts.join('\n'));
  });
}
