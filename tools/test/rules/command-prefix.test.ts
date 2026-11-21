import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALIASES, COMMANDS } from '../../../port/commands.ts';
import { commandPrefix } from '../../../port/rules/command-prefix.ts';

const apply = (content: string) => commandPrefix.apply({ path: 'skills/x/SKILL.md', content }, { paths: [] });

test('command-prefix: 바꾸는 사례', () => {
  const cases: [string, string, number][] = [
    ['/polish                      <- 기본', '/ns-polish                      <- 기본', 1],
    ["'/create EP051'", "'/ns-create EP051'", 1],
    ['`/create EP051`', '`/ns-create EP051`', 1],
    ["| '/create' | 현재 디렉토리 |", "| '/ns-create' | 현재 디렉토리 |", 1],
    ['```\n/rewrite EP042              <- EP042부터\n```', '```\n/ns-rewrite EP042              <- EP042부터\n```', 1],
    ["'/rewrite' -> '/polish' 순서로", "'/ns-rewrite' -> '/ns-polish' 순서로", 2],
    ['/polish {프로젝트명}          <- (예: /polish 36억평)', '/ns-polish {프로젝트명}          <- (예: /ns-polish 36억평)', 2],
    [
      "---\ndescription: \"웹소설 윤문 스킬. '/polish', '/lint'로 실행\"\n---\n",
      "---\ndescription: \"웹소설 윤문 스킬. '/ns-polish', '/ns-lint'로 실행\"\n---\n",
      2,
    ],
    ["'/rewrite', '/revise' 으로 실행", "'/ns-rewrite', '/ns-revise' 으로 실행", 2],
    ['바로 `/create`를 실행하면', '바로 `/ns-create`를 실행하면', 1],
    ['/design-big 다음 /design-small, 그리고 /design', '/ns-design-big 다음 /ns-design-small, 그리고 /ns-design', 3],
    ['/plot-hook, /propose, /bootstrap, /character.', '/ns-plot-hook, /ns-propose, /ns-bootstrap, /ns-character.', 4],
  ];
  for (const [input, output, count] of cases) {
    const r = apply(input);
    assert.equal(r.content, output, input);
    assert.equal(r.count, count, input);
  }
});

test('command-prefix: 바꾸지 않는 사례', () => {
  for (const src of [
    'skills/create/SKILL.md',
    '{{NS_ROOT}}/skills/polish/references/12-axes.md',
    './create',
    '## 윤문/rewrite 스킬이 설정을 사용하는 방법',
    '/creates, /create-x, /create_x, /create/, /polishing',
    '/ns-create EP001, /ns-design-big',
    'https://example.com/polish',
    'ep{N}/polish, $/create, _/create, -/create, 1/create',
    '/unknown, /Create',
  ]) {
    const r = apply(src);
    assert.equal(r.content, src, src);
    assert.equal(r.count, 0, src);
  }
});

test('command-prefix: 명령 10개와 별칭 2개가 모두 대상이다', () => {
  assert.equal(COMMANDS.length, 10);
  assert.deepEqual([...ALIASES], ['lint', 'revise']);
  for (const name of [...COMMANDS, ...ALIASES]) {
    assert.equal(apply(`'/${name}'`).content, `'/ns-${name}'`, name);
  }
});

test('command-prefix: 두 번 적용해도 결과가 같다 (멱등)', () => {
  const once = apply("'/rewrite' -> '/polish'\n").content;
  assert.equal(apply(once).content, once);
  assert.equal(apply(once).count, 0);
});
