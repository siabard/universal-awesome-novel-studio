import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWritingRulesRule, defaultLines, writingRules } from '../../../port/rules/writing-rules.ts';
import { formatIssue } from '../../lib/port/types.ts';

const ctx = { paths: [] };
const apply = (content: string, path = 'agents/a.md') => createWritingRulesRule(defaultLines).apply({ path, content }, ctx);

test('writing-rules: 일반 출현은 WRITING_RULES.md로 바꾼다 (조사·서식·표 셀·frontmatter)', () => {
  const r = apply(
    [
      '---',
      'description: "보고서를 통합하여 에피소드를 CLAUDE.md 집필 규칙에 따라 재작성."',
      '---',
      '1. CLAUDE.md에서 금지 표현 목록 로드',
      '- **CLAUDE.md** — 집필 규칙',
      '캐릭터 보이스표와 1:1 대조한다. CLAUDE.md의 보이스표가 정본.',
      '| x | 설정문서·CLAUDE.md 규칙과 대조 |',
      '경로: ./CLAUDE.md, `CLAUDE.md`. 끝은 CLAUDE.md.',
      '',
    ].join('\n'),
  );
  assert.equal(
    r.content,
    [
      '---',
      'description: "보고서를 통합하여 에피소드를 WRITING_RULES.md 집필 규칙에 따라 재작성."',
      '---',
      '1. WRITING_RULES.md에서 금지 표현 목록 로드',
      '- **WRITING_RULES.md** — 집필 규칙',
      '캐릭터 보이스표와 1:1 대조한다. WRITING_RULES.md의 보이스표가 정본.',
      '| x | 설정문서·WRITING_RULES.md 규칙과 대조 |',
      '경로: ./WRITING_RULES.md, `WRITING_RULES.md`. 끝은 WRITING_RULES.md.',
      '',
    ].join('\n'),
  );
  assert.equal(r.count, 8);
});

test('writing-rules: 파일명의 일부는 바꾸지 않는다', () => {
  const src = 'MYCLAUDE.md, CLAUDE.md.bak, CLAUDE.mdx, CLAUDE_md, claude.md, MY-CLAUDE.md\n';
  const r = apply(src);
  assert.equal(r.content, src);
  assert.equal(r.count, 0);
});

test('writing-rules: 기본값 정의 줄 5종은 폴백 문구를 붙인 대체문으로 바꾼다', () => {
  assert.equal(defaultLines.length, 5);
  for (const d of defaultLines) {
    const rule = createWritingRulesRule([d]);
    const r = rule.apply({ path: d.file, content: `앞 줄 CLAUDE.md\n${d.from}\n` }, ctx);
    assert.equal(r.content, `앞 줄 WRITING_RULES.md\n${d.to}\n`);
    assert.equal(r.count, 1 + [...d.from.matchAll(/CLAUDE\.md/g)].length);
    assert.match(d.to, /WRITING_RULES\.md/);
    assert.match(d.to, /`CLAUDE\.md`를 읽기 전용 폴백으로 사용/);
    assert.deepEqual(rule.finish?.(new Map()), []);
  }
});

test('writing-rules: 기본값 정의 줄은 대상 파일에서 줄 전체가 같을 때만 쓴다', () => {
  const d = defaultLines[0]!;
  const rule = createWritingRulesRule([d]);
  // 다른 파일이거나 줄 일부만 같으면 일반 치환을 한다
  assert.equal(rule.apply({ path: 'skills/x/SKILL.md', content: `${d.from}\n` }, ctx).content, `${d.from.replace('CLAUDE.md', 'WRITING_RULES.md')}\n`);
  assert.equal(rule.apply({ path: d.file, content: ` ${d.from}\n` }, ctx).content, ` ${d.from.replace('CLAUDE.md', 'WRITING_RULES.md')}\n`);
  assert.deepEqual(rule.finish?.(new Map()).map(formatIssue), [
    `${d.file} [writing-rules] 기본값 정의 줄이 0번 나왔다 (기대 1): ${d.from.slice(0, 50)}. 원본이 바뀌었는지 확인하고 표를 고친다`,
  ]);
});

test('writing-rules: 규칙 설명에 CLAUDE.md가 없다 (PORTED_FROM.md 검사 V7.1)', () => {
  assert.doesNotMatch(writingRules.description, /CLAUDE\.md/);
});
