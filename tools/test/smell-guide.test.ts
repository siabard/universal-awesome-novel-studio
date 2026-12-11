// AI 냄새 교정 지침 예시 (S2-T02, S2 Q6, validation V2)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { REPO_ROOT } from './helpers.ts';
import { catalogItems, countHits } from './smell-helpers.ts';

const guide = fs.readFileSync(path.join(REPO_ROOT, 'extensions/skills/smell/references/rewrite-guide.md'), 'utf8');

interface Example {
  category: string;
  id: string;
  before: string;
  after: string;
}

function examples(): Example[] {
  const out: Example[] = [];
  let category = '';
  for (const l of guide.split('\n')) {
    const h = /^### ([A-D]) /.exec(l);
    if (h) category = h[1]!;
    const m = /^- (SM-[A-Z][0-9]{2}): "(.*)" -> "(.*)"$/.exec(l);
    if (m) out.push({ category, id: m[1]!, before: m[2]!.split(' / ').join('\n'), after: m[3]!.split(' / ').join('\n') });
  }
  return out;
}

test('교정 지침: 범주 A ~ D마다 예시가 있고, 항목 ID는 카탈로그에 있으며 범주가 맞다 (V2.1)', () => {
  const list = examples();
  assert.deepEqual([...new Set(list.map((e) => e.category))].sort(), ['A', 'B', 'C', 'D']);
  const ids = new Set(catalogItems.map((it) => it.id));
  for (const e of list) {
    assert.ok(ids.has(e.id), e.id);
    assert.equal(e.id.charAt(3), e.category, e.id);
  }
});

test('교정 지침: 교정 후 문장은 count 항목에 걸리지 않고 침묵 표현을 쓰지 않는다 (V2.2, Q6)', () => {
  const silence = /(대답하지 않았다|입을 다물었다|고개를 끄덕였다|말이 없었다)/;
  for (const e of examples()) {
    assert.deepEqual(countHits(e.after), [], `${e.id}: ${e.after}`);
    assert.ok(!silence.test(e.after), `${e.id}: ${e.after}`);
  }
});
