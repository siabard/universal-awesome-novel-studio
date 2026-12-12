// 문서 링크 검사 (Phase 5 D3, plan 2.1·2.5, validation V2.1·V2.2)
// 사용자 문서·명세·프로토콜·템플릿의 상대 링크가 가리키는 파일과 제목 앵커가 실제로 있어야 한다.
// 외부 URL은 네트워크가 필요해 검사하지 않는다. core/는 ns check R6이, 모델 출력 사본은 검사 대상이 아니다.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { anchorsOf, checkLinks, markdownLinks, slugify, walk } from './doc-lint.ts';
import { REPO_ROOT, tmpDir, writeFiles } from './helpers.ts';

const md = (rel: string) => rel.endsWith('.md');

/** 링크 검사 대상 (D3). 모델 출력 사본(_baseline/, _smoke/, tutorial-pi-L0/의 산출물)은 넣지 않는다 */
export function linkTargets(root = REPO_ROOT): string[] {
  const top = ['README.md', 'README_KO.md', 'CHANGELOG.md', 'index.html']
    .map((f) => path.join(root, f))
    .filter((f) => fs.existsSync(f));
  return [
    ...top,
    ...walk(path.join(root, 'docs'), md),
    ...walk(path.join(root, 'specs'), md),
    ...walk(path.join(root, 'examples', 'mini-novel'), (r) => md(r) && (!r.includes(path.sep) || /^tutorial-pi-L0[\\/](README|MANIFEST)\.md$/.test(r))),
    ...walk(path.join(root, 'protocol'), md),
    ...walk(path.join(root, 'templates'), md),
    ...walk(path.join(root, 'hosts'), md),
    ...walk(path.join(root, 'extensions'), md),
  ];
}

test('문서의 상대 링크와 앵커가 모두 실존한다 (D3, V2.1)', () => {
  const files = linkTargets();
  assert.ok(files.length >= 100, `검사 파일 수: ${files.length}`);
  for (const must of [
    'docs/upstream-sync.md',
    'specs/README.md',
    'specs/archive/2026-11-20-universal/roadmap.md',
    'specs/archive/2026-12-11-add-ai-smell-detector/roadmap.md',
    'examples/mini-novel/tutorial-pi-L0/README.md',
    'extensions/PROVENANCE.md',
  ]) {
    assert.ok(files.includes(path.join(REPO_ROOT, must)), `대상에 ${must}가 없다`);
  }
  for (const not of ['_baseline', '_smoke', path.join('tutorial-pi-L0', 'design')]) {
    assert.ok(!files.some((f) => f.includes(path.sep + not)), `모델 출력 사본(${not})은 대상이 아니다`);
  }
  assert.deepEqual(checkLinks(REPO_ROOT, files), []);
});

test('슬러그는 GitHub 방식이다', () => {
  assert.equal(slugify('P5. 문서, 튜토리얼, 릴리스 (Docs & Release)'), 'p5-문서-튜토리얼-릴리스-docs--release');
  assert.equal(slugify('4.3 3계층: 오버레이 (Overlays)'), '43-3계층-오버레이-overlays');
  assert.equal(slugify('`ns check` 사용법'), 'ns-check-사용법');
  assert.deepEqual([...anchorsOf('# A\n## A\n```\n# 펜스 안\n```\n<a id="x"></a>\n')], ['a', 'a-1', 'x']);
});

test('위반 픽스처: 깨진 파일·앵커는 실패하고 펜스·인라인 코드·외부 URL·자리표시자는 무시한다 (V2.2)', () => {
  const d = tmpDir('ns-doclinks-');
  writeFiles(d, {
    'a.md': [
      '# 제목',
      '[ok](b.md) [ok2](b.md#둘째-절) [self](#제목) [dir](sub/)',
      '[broken](nope.md)',
      '[badanchor](b.md#없는-절)',
      '`[code](nope.md)`',
      '```',
      '[fence](nope.md)',
      '```',
      '[ext](https://example.com/x) [mail](mailto:a@b.c) [var]({{NS_ROOT}}/skills/x.md)',
      '[ref]: missing.md',
    ].join('\n'),
    'b.md': '# 첫째\n## 둘째 절\n',
    'sub/c.md': 'x',
    'p.html': '<a href="a.md#제목">a</a> <a href="gone.html">g</a> <a href="#top">t</a><div id="top"></div>',
  });
  const bad = checkLinks(d, [path.join(d, 'a.md'), path.join(d, 'p.html')]);
  assert.deepEqual(bad, [
    'a.md:3 nope.md -> 파일이 없다',
    'a.md:4 b.md#없는-절 -> 앵커가 없다: #없는-절',
    'a.md:10 missing.md -> 파일이 없다',
    'p.html:1 gone.html -> 파일이 없다',
  ]);
  assert.equal(markdownLinks('`[x](y)` [a](<b c.md>)')[0]!.target, 'b c.md');
});

test('랜딩 페이지는 외부 자원을 불러오지 않는다 (Phase 5 D23, plan 9.3, V9.3)', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8');
  const bad: string[] = [];
  html.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/<(\w+)\b[^>]*\b(src|href)\s*=\s*"([^"]*)"/g)) {
      const [, tag, attr, url] = m;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url!) && !(tag === 'a' && attr === 'href')) bad.push(`${i + 1}: <${tag} ${attr}="${url}">`);
    }
    if (/@import|url\(\s*['"]?(?:https?:)?\/\//i.test(l)) bad.push(`${i + 1}: ${l.trim()}`);
  });
  assert.deepEqual(bad, []);
  assert.ok(!/<link\b/i.test(html), '<link> 요소가 없어야 한다');
  assert.ok(!/<script\b[^>]*\bsrc=/i.test(html), '외부 스크립트가 없어야 한다');
  // 원본 랜딩의 성과 주장·OG 메타를 옮기지 않았다 (D24)
  for (const s of ['og:url', 'MJbae.github.io', 'publishing deal', '연재 계약', 'fonts.googleapis']) assert.ok(!html.includes(s), s);
});
