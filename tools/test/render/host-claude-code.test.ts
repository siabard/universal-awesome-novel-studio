// Claude Code 어댑터 (P3-T03, Phase 3 D12, D15, D28, Q4 B', validation V4)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import { renderTree, repoSources } from '../../lib/render/tree.ts';
import { N_SKILLS, REPO_ROOT } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const host = loadHost(src.hostsDir, 'claude-code');
const render = (level: Level) => renderTree(src, { host, level, mode: 'stub' });

function section(content: string, group: string): string {
  const esc = group.replace(/[{}]/g, '\\$&');
  const m = new RegExp(`(?:\\*\\*리서치 사전 점검\\*\\*[^\\n]*\\n\\n(?:- [^\\n]*\\n)+\\n)?<!-- ns-invoke group=${esc} [\\s\\S]*?<!-- /ns-invoke -->\\n`).exec(content);
  assert.ok(m, group);
  return m[0];
}

test('Claude Code: 산출물 구조, 에이전트 등록 없음 (V4.1, V4.8)', () => {
  for (const level of ['L0', 'L1', 'L2'] as const) {
    const r = render(level);
    assert.deepEqual(postcheckTree(r.tree, host, r.installJson), [], level);
    assert.deepEqual(checkExposure(r.tree, host), [], level);
    const paths = [...r.tree.keys()];
    assert.equal(paths.filter((p) => /^\.claude\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
    assert.deepEqual(paths.filter((p) => p.startsWith('.claude/commands/')), ['.claude/commands/ns-lint.md', '.claude/commands/ns-revise.md']);
    assert.equal(paths.filter((p) => p.startsWith('.claude/')).length, N_SKILLS + 2);
    assert.ok(!paths.some((p) => p.startsWith('.claude/agents/')));
    assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'CLAUDE.md', 'WRITING_RULES.md']);
  }
  assert.equal(JSON.parse(render('L2').installJson).level, 'L2');
});

test('Claude Code: CLAUDE.md 블록은 @AGENTS.md를 담고 블록뿐이다 (V4.2, D15)', () => {
  const r = render('L2');
  const c = r.tree.get('CLAUDE.md')!;
  assert.equal(c.kind, 'block');
  assert.ok(c.content.startsWith('<!-- novel-studio:begin -->\n'));
  assert.ok(c.content.endsWith('\n@AGENTS.md\n<!-- novel-studio:end -->\n'));
  assert.equal(c.content.split('<!-- novel-studio:begin -->').length, 2);
  const a = r.tree.get('AGENTS.md')!.content;
  assert.ok(a.includes('- 호스트: Claude Code'));
  assert.ok(a.includes('`CLAUDE.md` 블록의 `@AGENTS.md` 줄로 불러온다'));
});

test('Claude Code: 모든 호출이 범용 서브에이전트 + 역할 정의 문단 (V4.3, V4.4, D28)', () => {
  const r = render('L2');
  const polish = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const p1 = section(polish, 'polish-p1-ep{NNN}');
  assert.ok(p1.includes('Agent 도구로 아래 4개 서브에이전트를 **한 응답에서 동시에** 호출하고, 모두 끝날 때까지 기다린다.'));
  assert.ok(p1.includes('`run_in_background`는 쓰지 않는다'));
  assert.equal(p1.match(/\(Agent 도구, `subagent_type: "general-purpose"`\)/g)?.length, 4);
  const create = r.tree.get('.novel-studio/skills/create/SKILL.md')!.content;
  const c1 = section(create, 'create-p1-ep{NNN}');
  assert.ok(c1.includes('Agent 도구로 아래 2개 서브에이전트를 **한 응답에서 동시에** 호출하고, 모두 끝날 때까지 기다린다.'));
  assert.ok(c1.includes('```text\n[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/episode-architect.md를 읽고'));
  // sequential 그룹은 하나씩
  assert.ok(section(polish, 'polish-p2-ep{NNN}').includes('Agent 도구로 아래 역할을 선언 순서대로 하나씩 호출한다.'));
  // 모든 작업 지시 펜스가 역할 정의 문단으로 시작한다 (불변식 테스트와 같은 규칙, 실제 호스트)
  for (const [p, f] of r.tree) {
    if (!p.startsWith('.novel-studio/skills/') || !p.endsWith('SKILL.md')) continue;
    for (const m of f.content.matchAll(/작업 지시 \(펜스 내용 전체\):\n\n`{3,}text\n([^\n]*)/g)) {
      assert.match(m[1]!, /^\[역할 정의\] 작업을 시작하기 전에 \.novel-studio\/agents\/[a-z-]+\.md를 읽고/, p);
    }
  }
});

test('Claude Code: L1은 하나씩, L1 알림 (parallel 그룹이 있는 스킬)', () => {
  const r = render('L1');
  const polish = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const p1 = section(polish, 'polish-p1-ep{NNN}');
  assert.ok(p1.includes('한 응답에서 여러 서브에이전트를 호출하지 않는다.'));
  assert.ok(p1.includes('원본에서 동시에 실행하던 역할들이다.'));
  assert.ok(polish.includes('[알림] 이 설치는 능력 수준 L1에서 실행한다.'));
  assert.ok(!r.tree.get('.novel-studio/skills/propose/SKILL.md')!.content.includes('[알림] 이 설치는'));
});

for (const level of ['L1', 'L2'] as const) {
  test(`Claude Code: 대표 블록 스냅샷 ${level}`, () => {
    const r = render(level);
    const parts = [`# 스냅샷: Claude Code ${level} 대표 블록 (실제 core/)`, ''];
    for (const [skill, group] of [
      ['polish', 'polish-p1-ep{NNN}'],
      ['create', 'create-p1-ep{NNN}'],
      ['propose', 'propose-research'],
    ] as const) {
      parts.push(`## ${skill} / ${group}`, '', section(r.tree.get(`.novel-studio/skills/${skill}/SKILL.md`)!.content, group));
    }
    matchSnapshot(`claude-code.${level}.md`, parts.join('\n'));
  });
}
