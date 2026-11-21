import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forbiddenTokens } from '../../../port/forbidden-tokens.ts';
import { createToolNamesRule, phrases, type Phrase } from '../../../port/rules/tool-names.ts';
import { scanTokens } from '../../lib/port/postcheck.ts';
import { formatIssue } from '../../lib/port/types.ts';

const ctx = { paths: [] };
const TOOL_TOKENS = forbiddenTokens.filter((t) => t.id === 'tool-name' || t.id === 'claude-code');

test('구문 표: 모든 대체 문구에 도구 이름·호스트 이름이 없다', () => {
  for (const p of phrases) {
    assert.deepEqual(scanTokens([{ path: p.file, content: p.to }], TOOL_TOKENS), [], p.to);
  }
});

test('구문 표: 문자열 구문은 원문을 대체 문구로 바꾸고 다른 문자는 보존한다', () => {
  for (const p of phrases) {
    if (typeof p.from !== 'string') continue;
    const rule = createToolNamesRule([{ ...p, count: 1 }]);
    const r = rule.apply({ path: p.file, content: `앞 ${p.from} 뒤\n` }, ctx);
    assert.equal(r.content, `앞 ${p.to} 뒤\n`);
    assert.equal(r.count, 1);
    assert.deepEqual(rule.finish?.(new Map()), []);
  }
});

test('구문 예시: 단순 동사는 자연어, 도구 지정은 능력 용어 + 괄호 ID', () => {
  const cases: [string, string, string][] = [
    ['agents/episode-architect.md', '- 오케스트레이터 프롬프트에 **명시된 파일 경로만** Read한다', '- 오케스트레이터 프롬프트에 **명시된 파일 경로만** 읽는다'],
    ['agents/episode-architect.md', '- `design/` 디렉토리를 Glob으로 탐색하지 않는다', '- `design/` 디렉토리를 파일 탐색(find)으로 훑지 않는다'],
    ['agents/quality-verifier.md', '**Step 1 — 원문 수집**: 에피소드 파일을 Read 도구로 직접 읽는다.', '**Step 1 — 원문 수집**: 에피소드 파일을 파일 읽기(read) 능력으로 직접 읽는다.'],
    ['agents/revision-executor.md', '에피소드 파일을 Edit 도구로 직접 수정한다.', '에피소드 파일을 파일 수정(edit) 능력으로 직접 수정한다.'],
    ['skills/create/SKILL.md', '    이 작업에서 Read할 수 있는 파일은 아래 목록이 전부다.', '    이 작업에서 읽을 수 있는 파일은 아래 목록이 전부다.'],
    ['skills/create/SKILL.md', '1. **측정**: Bash `wc -m {EPISODE_DIR}/ep{NNN}.md` → 글자수 확인', '1. **측정**: 셸 실행(shell) `wc -m {EPISODE_DIR}/ep{NNN}.md` → 글자수 확인'],
  ];
  for (const [file, input, output] of cases) {
    const table = phrases.filter((p) => p.file === file).map((p) => ({ ...p, count: 0 }));
    const r = createToolNamesRule(table).apply({ path: file, content: input }, ctx);
    assert.equal(r.content, output);
  }
});

test('F-03: Grep 카운트 절차는 검색 카운트로 바꾸고 패턴·상한을 보존한다', () => {
  const file = 'agents/quality-verifier.md';
  const input = [
    '- Grep pattern="있었다", path={EPISODE_FILE}, output_mode="count" → 결과 N회',
    '- Grep pattern="고 있었다", path={EPISODE_FILE}, output_mode="count" → 결과 N회',
    '- Bash `grep -c` 명령을 실행하지 않는다 — 반드시 Grep 도구를 사용한다',
    "| '있었다' | 화당 5회 | 상태 동사 교체 |",
    '',
  ].join('\n');
  const table = phrases.filter((p) => p.file === file).map((p) => ({ ...p, count: 0 }));
  const r = createToolNamesRule(table).apply({ path: file, content: input }, ctx);
  assert.equal(
    r.content,
    [
      "- 검색 카운트 pattern=\"있었다\", path={EPISODE_FILE} (셸에서는 `grep -c '있었다' {EPISODE_FILE}`) → 결과 N회",
      "- 검색 카운트 pattern=\"고 있었다\", path={EPISODE_FILE} (셸에서는 `grep -c '고 있었다' {EPISODE_FILE}`) → 결과 N회",
      '- 스크립트로 세지 않는다 — 반드시 검색 카운트(search.count)를 사용한다 (단일 `grep -c` 명령은 허용)',
      "| '있었다' | 화당 5회 | 상태 동사 교체 |",
      '',
    ].join('\n'),
  );
  assert.equal(r.count, 3);

  const ec = 'agents/episode-creator.md';
  const r2 = createToolNamesRule(phrases.filter((p) => p.file === ec)).apply(
    { path: ec, content: "3. **'것이었다' 카운트**: Grep pattern=\"것이었다\", output_mode=\"count\"\n" },
    ctx,
  );
  assert.equal(r2.content, "3. **'것이었다' 카운트**: 검색 카운트 pattern=\"것이었다\" (셸에서는 `grep -c '것이었다' <저장한 파일>`)\n");
});

test('줄 첫머리 정규식 구문은 번호 목록에만 적용된다', () => {
  const file = 'skills/create/SKILL.md';
  const p = phrases.find((x) => x.file === file && x.from instanceof RegExp)!;
  const r = createToolNamesRule([{ ...p, count: 2 }]).apply(
    { path: file, content: '1. Grep `있었다` in `{F}` → 5회 이하 확인\n2. Grep `고 있었다` in `{F}`\n문장 중간 1. Grep `x`\n' },
    ctx,
  );
  assert.equal(r.content, '1. 검색 카운트 `있었다` in `{F}` → 5회 이하 확인\n2. 검색 카운트 `고 있었다` in `{F}`\n문장 중간 1. Grep `x`\n');
});

test('기대 횟수와 다르면 finish가 실패를 보고한다 (원본 변경 감지)', () => {
  const table: Phrase[] = [
    { file: 'a.md', from: 'Read한다', to: '읽는다', count: 2 },
    { file: 'a.md', from: /Glob으로/g, to: '파일 탐색(find)으로', count: 1 },
  ];
  const rule = createToolNamesRule(table);
  rule.apply({ path: 'a.md', content: 'Read한다\n' }, ctx);
  rule.apply({ path: 'b.md', content: 'Read한다\n' }, ctx);
  assert.deepEqual(rule.finish?.(new Map()).map(formatIssue), [
    'a.md [tool-names] 구문 "Read한다"의 적용 횟수가 기대값과 다르다 (기대 2, 실제 1). 원본이 바뀌었는지 확인하고 구문 표를 고친다',
    'a.md [tool-names] 구문 "Glob으로"의 적용 횟수가 기대값과 다르다 (기대 1, 실제 0). 원본이 바뀌었는지 확인하고 구문 표를 고친다',
  ]);
  // finish 뒤에는 횟수가 초기화되어 다음 실행에 섞이지 않는다
  rule.apply({ path: 'a.md', content: 'Read한다 Read한다 Glob으로\n' }, ctx);
  assert.deepEqual(rule.finish?.(new Map()), []);
});

test('표에 없는 파일과 영어 일반 단어는 바꾸지 않는다', () => {
  const rule = createToolNamesRule(phrases);
  const src = 'README, Readme, Reader, Reading, Editor, Bashful, Read한다\n';
  for (const file of ['agents/episode-architect.md', 'agents/unknown.md']) {
    const r = rule.apply({ path: file, content: src }, ctx);
    assert.equal(r.content, src);
    assert.equal(r.count, 0);
  }
});
