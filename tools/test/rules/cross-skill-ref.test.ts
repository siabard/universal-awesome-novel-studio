import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crossSkillRef } from '../../../port/rules/cross-skill-ref.ts';
import { formatIssue } from '../../../tools/lib/port/types.ts';

const PATHS = [
  'agents/a.md',
  'skills/create/SKILL.md',
  'skills/create/references/creation-principles.md',
  'skills/design/SKILL.md',
  'skills/design/references/genre-dna-framework.md',
  'skills/bootstrap/SKILL.md',
  'skills/polish/references/design-document-map.md',
  'skills/rewrite/references/design-document-map.md',
];
const apply = (path: string, content: string) => crossSkillRef.apply({ path, content }, { paths: PATHS });

test('cross-skill-ref: 같은 스킬에 실존하는 참조는 자기 스킬 경로로 바꾼다', () => {
  const r = apply('skills/create/SKILL.md', "- `references/creation-principles.md`를 읽으라고 지시\n");
  assert.equal(r.content, '- `{{NS_ROOT}}/skills/create/references/creation-principles.md`를 읽으라고 지시\n');
  assert.equal(r.count, 1);
  assert.deepEqual(r.errors, []);
});

test('cross-skill-ref: 깨진 참조는 유일한 다른 스킬의 같은 파일로 바꾼다 (백틱·작은따옴표·괄호·공백)', () => {
  const r = apply(
    'skills/bootstrap/SKILL.md',
    "1. `references/genre-dna-framework.md`를 읽어\n'references/genre-dna-framework.md' (references/genre-dna-framework.md) 없으면: references/genre-dna-framework.md 안내\n",
  );
  const p = '{{NS_ROOT}}/skills/design/references/genre-dna-framework.md';
  assert.equal(r.content, `1. \`${p}\`를 읽어\n'${p}' (${p}) 없으면: ${p} 안내\n`);
  assert.equal(r.count, 4);
});

test('cross-skill-ref: 이미 고정 경로이거나 다른 경로의 일부이면 그대로 둔다', () => {
  const src = [
    '{{NS_ROOT}}/skills/design/references/genre-dna-framework.md',
    'skills/design/references/genre-dna-framework.md',
    './references/genre-dna-framework.md',
    'myreferences/genre-dna-framework.md',
    'references/',
    'references/genre-dna-framework.mdx',
    '',
  ].join('\n');
  const r = apply('skills/bootstrap/SKILL.md', src);
  assert.equal(r.content, src);
  assert.equal(r.count, 0);
});

test('cross-skill-ref: 에이전트 정의의 references/ 문자열은 무시한다', () => {
  const src = '`references/genre-dna-framework.md`\n';
  const r = crossSkillRef.apply({ path: 'agents/a.md', content: src }, { paths: PATHS });
  assert.equal(r.content, src);
  assert.equal(r.count, 0);
});

test('cross-skill-ref: 어디에도 없거나 여럿이면 실패하고 원문을 남긴다', () => {
  const r = apply('skills/bootstrap/SKILL.md', 'x\n  `references/none.md` 그리고 `references/design-document-map.md`\n');
  assert.equal(r.count, 0);
  assert.equal(r.content, 'x\n  `references/none.md` 그리고 `references/design-document-map.md`\n');
  assert.deepEqual(r.errors?.map((e) => formatIssue({ file: 'f', ...e })), [
    'f:2:4 [cross-skill-ref] 참조 대상이 어느 스킬에도 없다: references/none.md',
    'f:2:29 [cross-skill-ref] 참조 대상이 여러 스킬에 있어 정할 수 없다: references/design-document-map.md (skills/polish/references/design-document-map.md, skills/rewrite/references/design-document-map.md)',
  ]);
});

test('cross-skill-ref: references 파일 안의 상대참조도 그 스킬 기준으로 푼다', () => {
  const r = apply('skills/design/references/genre-dna-framework.md', 'references/genre-dna-framework.md\n');
  assert.equal(r.content, '{{NS_ROOT}}/skills/design/references/genre-dna-framework.md\n');
});
