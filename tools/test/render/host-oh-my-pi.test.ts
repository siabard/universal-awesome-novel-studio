// Oh My Pi 어댑터 (P3-T04, Phase 3 D12, Q5, H-01, validation V6)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkExposure, postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import { renderTree, repoSources } from '../../lib/render/tree.ts';
import { N_EXPOSED, N_SKILLS, REPO_ROOT } from '../helpers.ts';
import { matchSnapshot } from './helpers.ts';

const src = repoSources(REPO_ROOT);
const host = loadHost(src.hostsDir, 'oh-my-pi');
const render = (level: Level) => renderTree(src, { host, level, mode: 'stub' });

function section(content: string, group: string): string {
  const esc = group.replace(/[{}]/g, '\\$&');
  const m = new RegExp(`(?:\\*\\*리서치 사전 점검\\*\\*[^\\n]*\\n\\n(?:- [^\\n]*\\n)+\\n)?<!-- ns-invoke group=${esc} [\\s\\S]*?<!-- /ns-invoke -->\\n`).exec(content);
  assert.ok(m, group);
  return m[0];
}

test('Oh My Pi: 산출물 구조, .pi/ 없음 (V6.2, V6.4)', () => {
  for (const level of ['L0', 'L1', 'L2'] as const) {
    const r = render(level);
    assert.deepEqual(postcheckTree(r.tree, host, r.installJson), [], level);
    assert.deepEqual(checkExposure(r.tree, host), [], level);
    const paths = [...r.tree.keys()];
    assert.equal(paths.filter((p) => /^\.omp\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
    assert.equal(paths.filter((p) => /^\.omp\/prompts\/ns-[a-z-]+\.md$/.test(p)).length, N_EXPOSED);
    assert.ok(!paths.some((p) => p.startsWith('.pi/') || p.startsWith('.agents/') || p.startsWith('.claude/')));
    assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'WRITING_RULES.md']);
  }
  // 스킬 이름은 도구 없이 확장되지 않으므로 스텁에 인자 줄이 없다 (p3-host-load.md 3장)
  const r = render('L2');
  assert.ok(!r.tree.get('.omp/skills/ns-create/SKILL.md')!.content.includes('$ARGUMENTS'));
  assert.ok(r.tree.get('.omp/prompts/ns-create.md')!.content.includes('사용자가 명령 뒤에 준 인자: $ARGUMENTS'));
  const rf = r.tree.get('.novel-studio/protocol/research-fallback.md')!.content;
  assert.ok(!rf.includes('<!--'));
});

test('Oh My Pi: L2는 task 한 번 호출에 tasks N개, 기본 에이전트 (V6.3)', () => {
  const r = render('L2');
  const polish = r.tree.get('.novel-studio/skills/polish/SKILL.md')!.content;
  const p1 = section(polish, 'polish-p1-ep{NNN}');
  assert.ok(p1.includes('`task` 도구를 **한 번** 호출해 아래 4개 역할을 `tasks` 배열에 선언 순서대로 넣는다.'));
  assert.ok(p1.includes('`agent`는 쓰지 않는다(기본 범용 서브에이전트)'));
  assert.ok(p1.includes('기다릴 것만 남으면 `wait`를 호출한다'));
  assert.equal(p1.match(/\(`task` 도구, 기본 에이전트\)/g)?.length, 4);
  const p2 = section(polish, 'polish-p2-ep{NNN}');
  assert.ok(p2.includes('`tasks`에는 그 역할 하나만 넣는다'));
  const l1 = section(render('L1').tree.get('.novel-studio/skills/polish/SKILL.md')!.content, 'polish-p1-ep{NNN}');
  assert.ok(l1.includes('한 번의 호출에 여러 역할을 넣지 않는다.'));
});

test('Oh My Pi: 기본 수준은 L0, L2는 --level L2로 고른다 (S5-T05, ADR-0022)', () => {
  assert.equal(host.defaultLevel, 'L0');
  assert.equal(host.maxLevel, 'L2');
  const l0 = render('L0').tree;
  const polish = l0.get('.novel-studio/skills/polish/SKILL.md')!.content;
  assert.ok(polish.includes('[알림] 이 설치는 능력 수준 L0에서 실행한다.'));
  assert.ok(!section(polish, 'polish-p1-ep{NNN}').includes('`task` 도구'));
  assert.ok(l0.get('AGENTS.md')!.content.includes('능력 수준: L0'));
});

// L2 스냅샷은 --level L2 렌더링으로 남긴다 (S5-T05)
for (const level of ['L0', 'L2'] as const) {
  test(`Oh My Pi: 대표 블록 스냅샷 ${level}`, () => {
    const r = render(level);
    const parts = [`# 스냅샷: Oh My Pi ${level} 대표 블록 (실제 core/)`, ''];
    for (const [skill, group] of [
      ['polish', 'polish-p1-ep{NNN}'],
      ['create', 'create-p1-ep{NNN}'],
      ['propose', 'propose-research'],
    ] as const) {
      parts.push(`## ${skill} / ${group}`, '', section(r.tree.get(`.novel-studio/skills/${skill}/SKILL.md`)!.content, group));
    }
    matchSnapshot(`oh-my-pi.${level}.md`, parts.join('\n'));
  });
}
