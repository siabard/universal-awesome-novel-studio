import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FrontmatterError, parseFrontmatter } from '../lib/frontmatter.ts';

test('기본 key: value와 본문 오프셋', () => {
  const src = '---\nname: create\ndescription: 짧은 설명\n---\n# 본문\n';
  const fm = parseFrontmatter(src, 'a.md');
  assert.ok(fm);
  assert.deepEqual(fm.data, { name: 'create', description: '짧은 설명' });
  assert.equal(src.slice(fm.bodyOffset), '# 본문\n');
  assert.equal(fm.endLine, 4);
  assert.deepEqual(fm.lines, { name: 2, description: 3 });
  assert.equal(fm.raw, 'name: create\ndescription: 짧은 설명');
});

test('큰따옴표 안의 콜론과 #, 이스케이프', () => {
  const fm = parseFrontmatter('---\ndescription: "a: b # c \\"q\\" \\\\ d" # 주석\n---\n');
  assert.equal(fm?.data['description'], 'a: b # c "q" \\ d');
});

test("작은따옴표 문자열과 '' 이스케이프", () => {
  const fm = parseFrontmatter("---\nd: 'it''s: # ok'\n---\n");
  assert.equal(fm?.data['d'], "it's: # ok");
});

test('따옴표 없는 값의 끝 주석은 제거하고 # 붙은 문자는 보존', () => {
  const fm = parseFrontmatter('---\na: value # 주석\nb: C#언어\n---\n');
  assert.deepEqual(fm?.data, { a: 'value', b: 'C#언어' });
});

test('리스트 두 형식', () => {
  const fm = parseFrontmatter('---\ntags: [a, "b, c", \'d\']\nitems:\n  - x\n  - "y: z"\nempty: []\n---\n');
  assert.deepEqual(fm?.data, { tags: ['a', 'b, c', 'd'], items: ['x', 'y: z'], empty: [] });
});

test('빈 값은 빈 문자열, 빈 줄과 주석 줄은 무시', () => {
  const fm = parseFrontmatter('---\n# 주석\n\nk:\nm: 1\n---\n');
  assert.deepEqual(fm?.data, { k: '', m: '1' });
});

test('frontmatter 없음', () => {
  assert.equal(parseFrontmatter('# 제목\n---\n'), undefined);
  assert.equal(parseFrontmatter(''), undefined);
  assert.equal(parseFrontmatter(' ---\nname: x\n---\n'), undefined);
});

test('본문 없이 파일이 닫는 구분자로 끝남', () => {
  const src = '---\nname: x\n---';
  const fm = parseFrontmatter(src);
  assert.equal(fm?.bodyOffset, src.length);
});

test('닫는 구분자 없음', () => {
  assert.throws(() => parseFrontmatter('---\nname: x\n', 'f.md'), (e: unknown) => {
    assert.ok(e instanceof FrontmatterError);
    assert.equal(e.file, 'f.md');
    assert.equal(e.line, 1);
    return true;
  });
});

test('지원하지 않는 문법은 파일:줄과 함께 실패', () => {
  const cases: [string, number, RegExp][] = [
    ['---\na:\n  b: 1\n---\n', 3, /들여쓴 줄/],
    ['---\na: |\n  text\n---\n', 2, /여러 줄 스칼라/],
    ['---\na: >\n---\n', 2, /여러 줄 스칼라/],
    ['---\na: {b: 1}\n---\n', 2, /흐름 맵/],
    ['---\na: &x 1\n---\n', 2, /앵커/],
    ['---\njust text\n---\n', 2, /지원하지 않는 문법/],
    ['---\n- x\n---\n', 2, /지원하지 않는 문법/],
    ['---\na: "open\n---\n', 2, /닫는 큰따옴표/],
    ['---\na: "x" y\n---\n', 2, /뒤에 다른 문자/],
    ['---\na: "\\n"\n---\n', 2, /이스케이프/],
    ['---\na: [x, y\n---\n', 2, /닫는 `\]`/],
    ['---\na: 1\na: 2\n---\n', 3, /중복된 키/],
    ['---\na: 1\n  - x\n---\n', 3, /빈 값의 키/],
  ];
  for (const [src, line, re] of cases) {
    assert.throws(
      () => parseFrontmatter(src, 'x.md'),
      (e: unknown) => e instanceof FrontmatterError && e.line === line && re.test(e.message) && e.message.startsWith(`x.md:${line}: `),
      src,
    );
  }
});
