// AI 냄새 패턴 픽스처 (S2-T06, validation V6): 주입 원고의 일치 줄, 대조문의 count 검출 0건

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { isDialogueLine, matchingLines, type CatalogItem } from '../lib/smell/catalog.ts';
import { FIXTURES } from './helpers.ts';
import { catalogItems, field, patternCounts } from './smell-helpers.ts';

const DIR = path.join(FIXTURES, 'smell');
const expected = fs.readFileSync(path.join(DIR, 'expected.md'), 'utf8');
const files = fs.readdirSync(DIR).filter((f) => /^(inject|control)-.+\.md$/.test(f)).sort();

/** 대조문 머리 주석(`<!-- … -->`)을 뺀 본문 */
function body(file: string): string {
  return fs.readFileSync(path.join(DIR, file), 'utf8').replace(/^<!--[\s\S]*?-->\n/, '');
}

/** 패턴 이름: 이름표가 있으면 `SM-D02 (곧은)` */
function patternNames(it: CatalogItem): string[] {
  return it.patterns.map((p) => (p.label ? `${it.id} (${p.label})` : it.id));
}

const withPatterns = catalogItems.filter((it) => it.patterns.length > 0);

test('주입 원고: count·screen 패턴의 일치 줄과 대사 구분이 기대 목록과 같다 (V6.1)', () => {
  const rows = [...expected.matchAll(/^\| (inject-[A-D]\.md) \| ([0-9]+) \| (SM-[^|]+?) \| (후보|대사|비후보) \|$/gm)].map((m) => ({
    file: m[1]!,
    line: Number(m[2]),
    name: m[3]!,
    kind: m[4]!,
  }));
  assert.ok(rows.length > 100, `기대 행 수 ${rows.length}`);
  const injects = files.filter((f) => f.startsWith('inject-'));
  assert.deepEqual(injects, ['inject-A.md', 'inject-B.md', 'inject-C.md', 'inject-D.md']);
  const actual: string[] = [];
  for (const file of injects) {
    const text = body(file);
    const lines = text.split('\n');
    for (const it of withPatterns) {
      const names = patternNames(it);
      it.patterns.forEach((p, i) => {
        for (const n of matchingLines(text, p.source)) {
          const kind = it.dialoguePatterns.length > 0 && isDialogueLine(lines[n - 1]!) ? '대사' : '후보';
          actual.push(`${file} ${n} ${names[i]} ${kind}`);
        }
      });
    }
  }
  const want = rows.filter((r) => r.kind !== '비후보').map((r) => `${r.file} ${r.line} ${r.name} ${r.kind}`);
  assert.deepEqual(actual.sort(), want.sort());
  // 근접 음성 줄은 어떤 구분으로도 일치하지 않는다
  for (const r of rows.filter((x) => x.kind === '비후보')) {
    assert.ok(!actual.some((a) => a.startsWith(`${r.file} ${r.line} ${r.name} `)), `${r.file}:${r.line} ${r.name}`);
  }
  // 모든 패턴 항목에 주입 원고의 서술 후보가 하나 이상 있다
  for (const it of withPatterns) for (const n of patternNames(it)) assert.ok(want.some((w) => w.includes(` ${n} 후보`)), n);
});

/** count 항목의 기준(줄 수)을 적용한 검출 */
function countDetections(text: string): string[] {
  return catalogItems
    .filter((it) => field(it, '방식') === 'count')
    .filter((it) => {
      const crit = field(it, '기준');
      const threshold = Number(/([0-9]+) 이상/.exec(crit)![1]);
      const met = patternCounts(it, text).map((n) => n >= threshold);
      return crit.startsWith('둘 다') ? met.every(Boolean) : met.some(Boolean);
    })
    .map((it) => it.id);
}

test('count 검출: 주입 원고는 기대대로, 대조문(근대 소설 4편, 사용자 문단)은 0건 (V6.1, V6.2)', () => {
  const table = new Map([...expected.matchAll(/^\| ((?:inject|control)-[^|]+\.md) \| ([^|]+) \|$/gm)].map((m) => [m[1]!, m[2]!.trim()]));
  assert.deepEqual([...table.keys()].sort(), files);
  for (const f of files) {
    const got = countDetections(body(f));
    assert.equal(got.length > 0 ? got.join(', ') : '없음', table.get(f), f);
    if (f.startsWith('control-')) assert.deepEqual(got, [], f);
  }
  assert.ok(files.includes('control-user.md'));
});
