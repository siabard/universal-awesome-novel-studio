// AI 냄새 카탈로그: 파서, 패턴 문법, 명세 일치, R11 규칙, 교정 예시 (S2-T01, S2 Q1, Q2, Q6, Q8)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  catalogIssues,
  countLines,
  dialoguePattern,
  narrativeCount,
  parseProvenanceMap,
  patternIssues,
  type CatalogItem,
} from '../lib/smell/catalog.ts';
import { REPO_ROOT } from './helpers.ts';
import { catalogItems as items, catalogText, countHits, exampleAfter, field } from './smell-helpers.ts';

const provenance = parseProvenanceMap(fs.readFileSync(path.join(REPO_ROOT, 'extensions', 'PROVENANCE.md'), 'utf8'));

test('카탈로그: 30개 항목, 범주·방식·등급 수 (V1.1)', () => {
  const by = (f: (it: CatalogItem) => string) => items.reduce<Record<string, number>>((m, it) => ({ ...m, [f(it)]: (m[f(it)] ?? 0) + 1 }), {});
  assert.equal(items.length, 30);
  assert.deepEqual(by((it) => it.id.charAt(3)), { A: 10, B: 8, C: 6, D: 6 });
  assert.deepEqual(by((it) => field(it, '방식')), { count: 7, screen: 14, judge: 9 });
  assert.deepEqual(by((it) => field(it, '등급')), { MAJOR: 6, MINOR: 24 });
  assert.deepEqual(catalogIssues(catalogText, provenance), []);
});

/** 명세 7장 표의 행 (`\|`는 칸 안의 `|`) */
function specRows(): Record<string, string>[] {
  const spec = fs.readFileSync(path.join(REPO_ROOT, 'specs/archive/2026-12-11-add-ai-smell-detector/audit/smell-catalog-spec.md'), 'utf8');
  const sec = spec.split('## 7. 항목')[1]!.split('## 8.')[0]!;
  const keys = ['id', 'name', 'grade', 'method', 'pattern', 'crit', 'sample', 'source', 'axis', 'conflict', 'judge', 'fix'];
  return sec
    .split('\n')
    .filter((l) => l.startsWith('| SM-'))
    .map((l) => {
      const cells = l.replaceAll('\\|', '\u0000').trim().slice(1, -1).split('|').map((c) => c.trim().replaceAll('\u0000', '|'));
      assert.equal(cells.length, keys.length, l);
      return Object.fromEntries(keys.map((k, i) => [k, cells[i]!]));
    });
}

test('카탈로그가 명세 7장과 같다: ID·이름·등급·방식·패턴·서술 여부·기준·출처·축·판정·교정 (V1.2, Q8)', () => {
  const rows = specRows();
  assert.deepEqual(items.map((it) => it.id), rows.map((r) => r['id']));
  rows.forEach((r, i) => {
    const it = items[i]!;
    const id = r['id']!;
    assert.equal(it.name, r['name'], id);
    assert.equal(field(it, '등급'), r['grade'], id);
    assert.equal(field(it, '방식'), r['method'], id);
    const specPatterns = r['pattern'] === '—' ? [] : [...r['pattern']!.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    assert.deepEqual(it.patterns.map((p) => p.source), specPatterns, id);
    assert.equal(it.dialoguePatterns.length > 0, r['pattern']!.endsWith('(서술)'), `${id} 서술 전용 여부`);
    assert.equal(field(it, '기준'), r['crit'], id);
    assert.equal(field(it, '출처'), r['source'], id);
    assert.equal(field(it, '대응 축'), r['axis'], id);
    assert.equal(field(it, '충돌'), r['conflict'], id);
    assert.equal(field(it, '판정 기준'), r['judge'], id);
    assert.equal(field(it, '교정 방향'), r['fix'], id);
  });
});

test('패턴 문법: 허용 사례 (V1.3)', () => {
  for (const p of [
    '(이|가|은|는) 아니(라|었다|다)[., ]',
    '^(문제는|핵심은)',
    '["\']',
    '(“|”|‘|’)',
    '\\*\\*[^*]+\\*\\*',
    '(^|[^*])\\*[^* ][^*]*\\*([^*]|$)',
    '(—|―)',
    '(…|\\.\\.\\.)',
    'a{2,3}',
    '(아|오){2}',
    '[a-z]{1,4}',
    dialoguePattern('(결국|어쩌면)'),
  ]) {
    assert.deepEqual(patternIssues(p), [], p);
  }
});

test('패턴 문법: 금지 사례마다 위반 (V1.3, ADR-0021)', () => {
  const cases: [string, RegExp][] = [
    ['\\b결국', /이스케이프 \\b/],
    ['\\d+', /이스케이프 \\d/],
    ['\\s', /이스케이프 \\s/],
    ['\\w', /이스케이프 \\w/],
    ['(?=다)', /`\(\?`/],
    ['(?<!a)b', /`\(\?`/],
    ['(가)\\1', /역참조/],
    ['a*?', /비탐욕/],
    ['a+?', /비탐욕/],
    ['[[:space:]]', /POSIX/],
    ['[가-힣]', /대괄호 안에 비ASCII/],
    ['[^"“]', /대괄호 안에 비ASCII/],
    ['.{2,5}', /`\.`에 `\{m,n\}`/],
    ['가{2}', /비ASCII 문자에 `\{m,n\}`/],
    ['a{', /`\{m,n\}` 수량자로만/],
    ['[abc', /닫히지 않은/],
    ['\\-', /RegExp\(u\)/],
  ];
  for (const [p, re] of cases) {
    const issues = patternIssues(p);
    assert.ok(issues.some((i) => re.test(i)), `${p}: ${issues.join(' | ')}`);
  }
});

test('셈: 줄 수, 서술 = 전체 − 대사 (ADR-0021)', () => {
  const text = ['결국 그는 떠났다.', '"결국 너도 떠나는구나."', '“결국이라니.”', '‘결국…’', '그는 결국, 결국 돌아왔다.', "'결국'", ''].join('\n');
  assert.equal(countLines(text, '결국'), 6);
  assert.equal(countLines(text, dialoguePattern('결국')), 4);
  assert.equal(narrativeCount(text, '결국'), 2);
  assert.equal(countLines('a\nb\n', 'x|a|b'), 2);
});

/** 카탈로그 원문의 한 항목을 바꾼 사본 */
function mutate(id: string, f: (block: string) => string): string {
  const start = catalogText.indexOf(`### ${id} `);
  const end = catalogText.indexOf('\n### ', start + 1);
  return catalogText.slice(0, start) + f(catalogText.slice(start, end)) + catalogText.slice(end);
}

test('R11 규칙: 필드 누락, ID 중복·형식, 범주 불일치, 금지 문법, 대사 패턴 불일치, judge 패턴, 출처 (V1.5)', () => {
  const issues = (text: string, prov: ReadonlyMap<string, string> = provenance) => catalogIssues(text, prov);
  const has = (list: string[], re: RegExp) => assert.ok(list.some((i) => re.test(i)), list.join('\n'));
  has(issues(mutate('SM-A01', (b) => b.replace(/^- 교정 방향: .*\n/m, ''))), /SM-A01: 필수 필드 "교정 방향"가 없다/);
  has(issues(mutate('SM-A02', (b) => b.replace('### SM-A02', '### SM-A01'))), /SM-A01: ID가 중복되었다/);
  has(issues(mutate('SM-A02', (b) => b.replace('### SM-A02', '### SM-E01'))), /SM-E01: ID 형식이/);
  has(issues(mutate('SM-B01', (b) => b.replace('- 범주: B 문장·구조', '- 범주: A 어휘·상투구'))), /SM-B01: 범주 .*ID와 맞지 않는다/);
  has(issues(mutate('SM-A07', (b) => b.replace('`(결국|어쩌면|에 있어서|라는 점에서)`', '`\\b결국`'))), /SM-A07: 패턴 `\\b결국`: 이스케이프/);
  has(issues(mutate('SM-A07', (b) => b.replace(/^- 대사 패턴: .*$/m, '- 대사 패턴: `^"(결국)`'))), /SM-A07: 대사 패턴이 패턴에서 만든 값과 다르다/);
  has(issues(mutate('SM-B03', (b) => b.replace('- 기준: 판정', '- 패턴: `셋`\n- 기준: 판정'))), /SM-B03: judge 항목은 패턴을 두지 않는다/);
  has(issues(mutate('SM-A05', (b) => b.replace(/^- 패턴: .*\n/m, ''))), /SM-A05: count 항목은 패턴이 필요하다/);
  has(issues(mutate('SM-D02', (b) => b.replace(' (곡선)', ''))), /SM-D02: 패턴이 둘 이상이면/);
  has(issues(mutate('SM-A04', (b) => b.replace('- 출처: S-A15', '- 출처: S-A99'))), /SM-A04: 출처 S-A99가 extensions\/PROVENANCE\.md 역참조 표에 없다/);
  has(issues(mutate('SM-A04', (b) => b.replace('- 출처: S-A15', '- 출처: S-A03'))), /SM-A04: 출처 S-A03는 역참조 표에서 SM-A02에 대응한다/);
  has(issues(catalogText, new Map([...provenance, ['S-X1', 'SM-D09']])), /역참조 표의 S-X1 -> SM-D09가 카탈로그에 없다/);
});

test('카탈로그 "예"의 교정 후 문장은 count 항목에 걸리지 않고, count 항목의 교정 전 문장은 그 항목에 걸린다 (V2.2, Q6)', () => {
  for (const it of items) {
    assert.deepEqual(countHits(exampleAfter(it)), [], `${it.id}: ${exampleAfter(it)}`);
    const before = /^"(.*)" -> "/.exec(field(it, '예'))![1]!.split(' / ').join('\n');
    if (field(it, '방식') === 'count') assert.ok(countHits(before).includes(it.id), `${it.id}: ${before}`);
  }
});
