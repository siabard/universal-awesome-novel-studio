// ns-invoke 파서·직렬화기 테스트 (P2-T05, validation V6.1)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  fenceFor,
  findInvokeBlocks,
  InvokeError,
  parseCapabilityIds,
  parseInvoke,
  renderInvoke,
  serializeInvoke,
  validateInvoke,
  type InvokeBlock,
} from '../lib/invoke.ts';

const tricky = [
  'EP{NNN} ({EPISODE_DIR}/ep{NNN}.md)에 대해 "따옴표"와 콜론: 값, # 샵, `백틱`, ★ 기호',
  '',
  '   들여쓴 줄',
  '      더 들여쓴 줄',
  '- 목록처럼 보이는 줄',
  'key: value처럼 보이는 줄',
  '   ',
  '마지막 줄',
].join('\n');

const sample: InvokeBlock = {
  group: 'polish-p1-ep{NNN}',
  mode: 'parallel',
  needs: ['web.search'],
  roles: [
    {
      role: 'rule-checker',
      note: 'CREATE "모드"',
      reads: ['{WORK_DIR}/_workspace/_handoff/a__b.md'],
      outputs: ['{WORK_DIR}/_workspace/07_rule-checker_report_ep{NNN}.md', 'b "q".md'],
      prompt: tricky,
    },
    { role: 'story-analyst', outputs: ['x.md'], brief: '- 항목\n  ```\n  코드\n  ```' },
  ],
  doneWhen: 'all_outputs_exist',
};

test('왕복: parse(serialize(x)) == x', () => {
  assert.deepEqual(parseInvoke(serializeInvoke(sample)), sample);
  const minimal: InvokeBlock = { group: 'g', mode: 'sequential', roles: [{ role: 'r', outputs: ['o.md'], prompt: 'p' }] };
  assert.deepEqual(parseInvoke(serializeInvoke(minimal)), minimal);
});

test('직렬화 형식: 키 순서, 6칸 리터럴, 빈 줄은 공백 없이', () => {
  const text = serializeInvoke(sample);
  const keys = text.split('\n').filter((l) => /^ {0,4}(?:- )?[a-z_]+:/.test(l)).map((l) => l.trim().replace(/^- /, '').split(':')[0]);
  assert.deepEqual(keys, ['group', 'mode', 'needs', 'roles', 'role', 'note', 'reads', 'outputs', 'prompt', 'role', 'outputs', 'brief', 'done_when']);
  assert.ok(text.includes('needs: [web.search]\n'));
  assert.ok(text.includes('    note: "CREATE \\"모드\\""\n'));
  assert.ok(text.includes('      EP{NNN} ({EPISODE_DIR}'));
  assert.ok(text.includes('\n\n         들여쓴 줄\n'));
  assert.ok(!/ +\n/.test(text.replace('      ' + '   ' + '\n', '')), '빈 줄에 공백이 없어야 한다 (공백만 있는 값 줄 제외)');
});

test('펜스 길이: 본문에 ``` 가 있으면 백틱 4개, ```` 는 오류', () => {
  assert.equal(fenceFor(sample), '````');
  assert.ok(renderInvoke(sample).startsWith('````ns-invoke\n') && renderInvoke(sample).endsWith('\n````\n'));
  const plain: InvokeBlock = { group: 'g', mode: 'sequential', roles: [{ role: 'r', outputs: ['o'], prompt: 'p' }] };
  assert.equal(fenceFor(plain), '```');
  assert.throws(() => fenceFor({ ...plain, roles: [{ role: 'r', outputs: ['o'], prompt: '````x' }] }), /4개/);
});

test('지원하지 않는 문법은 파일 줄 번호와 함께 실패한다', () => {
  const cases: [string, RegExp, number][] = [
    ['group: g\nmode: x\nroles:\n  - role: r\n    outputs: ["o"]\n    prompt: |\n      p\n', /mode는/, 11],
    ['mode: sequential\ngroup: g\n', /키 순서/, 11],
    ['group: g\ngroup: h\n', /중복/, 11],
    ['group: g\nmode: sequential\nfoo: 1\n', /모르는 키/, 12],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: ["o"]\n    prompt: >\n      p\n', /리터럴/, 15],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: ["o"]\n    prompt: |-\n      p\n', /리터럴/, 15],
    ['group: &a g\n', /지원하지 않는 문법/, 10],
    ['group: \'g\'\n', /홑따옴표/, 10],
    ['---\n', /구분선/, 10],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs:\n      - o\n', /값이 없다/, 14],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: []\n', /빈 목록/, 14],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: ["o"]\n', /prompt 또는 brief/, 13],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: ["o"]\n    prompt: |\n      p\n    brief: |\n      b\n', /함께/, 13],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n   outputs: ["o"]\n', /들여쓰기/, 14],
    ['group: g\nmode: sequential\nroles:\n\t- role: r\n', /탭/, 13],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: [a b]\n', /따옴표 없는/, 14],
    ['group: g\nmode: sequential\nroles:\n  - role: r\n    outputs: ["o"]\n    prompt: |\n', /비어/, 15],
    ['group: g\nmode: sequential\n', /roles/, 10],
  ];
  for (const [src, re, line] of cases) {
    assert.throws(
      () => parseInvoke(src, 10),
      (e: unknown) => e instanceof InvokeError && re.test(e.message) && e.line === line,
      `${JSON.stringify(src)} -> ${re} @${line}`,
    );
  }
});

test('리터럴 값: 끝 빈 줄 제거, 6칸 이하 공백 줄은 빈 줄, 들여쓰기 6 미만에서 끝', () => {
  const b = parseInvoke(
    ['group: g', 'mode: sequential', 'roles:', '  - role: r', '    outputs: ["o"]', '    prompt: |', '      a', '   ', '        b', '', '', 'done_when: all_outputs_exist'].join('\n'),
  );
  assert.equal(b.roles[0]!.prompt, 'a\n\n  b');
  assert.equal(b.doneWhen, 'all_outputs_exist');
});

test('findInvokeBlocks: 펜스 상태를 따라가며 ns-invoke만 찾는다', () => {
  const doc = [
    '````',
    '```ns-invoke',
    'group: fake',
    '```',
    '````',
    '',
    '```ns-invoke',
    'group: a',
    '```',
    '',
    '````ns-invoke',
    'group: b',
    '```',
    '안의 펜스',
    '```',
    '````',
    '',
  ].join('\n');
  const found = findInvokeBlocks(doc);
  assert.deepEqual(found.map((f) => [f.line, f.fence, f.body]), [
    [7, '```', 'group: a\n'],
    [11, '````', 'group: b\n```\n안의 펜스\n```\n'],
  ]);
  assert.equal(doc.slice(found[0]!.start, found[0]!.end), '```ns-invoke\ngroup: a\n```\n');
  assert.throws(() => findInvokeBlocks('```ns-invoke\ngroup: a\n'), /닫히지/);
});

test('validateInvoke: 스키마 의미 검사', () => {
  const ctx = { roleExists: (r: string) => r !== 'ghost', capabilityIds: new Set(['web.search']) };
  assert.deepEqual(validateInvoke(sample, ctx), []);
  const bad: InvokeBlock = {
    group: 'Bad_Group',
    mode: 'parallel',
    needs: ['web.magic'],
    roles: [{ role: 'ghost', outputs: [' '], prompt: 'p' }],
    doneWhen: 'whenever',
  };
  const msgs = validateInvoke(bad, ctx).join('\n');
  for (const want of ['group은', 'parallel 그룹은', '모르는 done_when', '모르는 능력 ID: web.magic', 'agents/ghost.md', '빈 출력 경로']) {
    assert.ok(msgs.includes(want), want);
  }
  const dup: InvokeBlock = { group: 'g', mode: 'parallel', roles: [{ role: 'a', outputs: ['o'], prompt: 'p' }, { role: 'a', outputs: ['o'], prompt: 'p' }] };
  assert.match(validateInvoke(dup, ctx).join('\n'), /두 번/);
  const reportOut: InvokeBlock = { group: 'g', mode: 'sequential', roles: [{ role: 'a', outputs: ['{WORK_DIR}/x/report-{A}.md', 'reports/ok.md', 'ep001-report.md'], prompt: 'p' }] };
  assert.deepEqual(validateInvoke(reportOut, ctx), ['a: 출력 파일 이름이 report로 시작한다: {WORK_DIR}/x/report-{A}.md']);
});

test('parseCapabilityIds: capabilities.md 2장 표의 ID', () => {
  const md = '## 1. 읽는 법\n| `x` | y |\n## 2. 능력 목록\n| ID | a | b |\n|---|---|---|\n| `read` | a | b |\n| `web.search` | a | b |\n## 3. 호스트 매핑\n| `shell` | a |\n';
  assert.deepEqual([...parseCapabilityIds(md)].sort(), ['read', 'web.search']);
});
