// 스모크 체크리스트의 고정 문구 == 렌더 조각·프로토콜의 현재 문구 (P4-T04, Phase 4 plan 7.5, validation V7.3)
// 체크리스트에 적은 [알림]·[경고]·[질문]·[진행]·[안내]·[역할 시작]·[역할 종료] 문구가 설치본에 실제로 들어가는
// 문구와 같아야 관찰 결과("글자 그대로 출력했는가")를 판정할 수 있다.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { REPO_ROOT } from './helpers.ts';

const MARKER = '\\[(?:알림|경고|질문|진행|안내|역할 시작|역할 종료)\\]';

/** 백틱 안이나 줄 맨 앞(인용 `> `, 목록 들여쓰기 허용)의 고정 문구 */
function phrases(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(new RegExp('`(' + MARKER + '[^`]*)`', 'g'))) out.add(m[1]!.trim());
  for (const l of text.split('\n')) {
    const m = new RegExp('^[\\s>]*(' + MARKER + '.*)$').exec(l);
    if (m && !m[1]!.includes('`')) out.add(m[1]!.trim());
  }
  return [...out];
}

function mdFiles(dir: string): string[] {
  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.md'))
    .map((f) => path.join(dir, f));
}

const SOURCES = [
  ...mdFiles(path.join(REPO_ROOT, 'templates', 'render')),
  ...fs.readdirSync(path.join(REPO_ROOT, 'hosts')).flatMap((h) => {
    const d = path.join(REPO_ROOT, 'hosts', h, 'render');
    return fs.existsSync(d) ? mdFiles(d) : [];
  }),
  ...mdFiles(path.join(REPO_ROOT, 'protocol')),
];

/** 원문 문구 -> 정규식. {{X}}와 <설명> 자리는 임의 문자열 */
function toRegex(src: string): RegExp {
  const parts = src.split(/(\{\{[A-Z_]+\}\}|<[^<>]+>)/);
  return new RegExp(`^${parts.map((p, i) => (i % 2 === 1 ? '.+?' : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('')}$`);
}

const patterns = SOURCES.flatMap((f) => phrases(fs.readFileSync(f, 'utf8')).map((p) => ({ re: toRegex(p), file: path.relative(REPO_ROOT, f) })));

/**
 * 고정 문구를 인용하는 사용자 문서 (Phase 5 D5). 디렉토리는 있으면 그 안의 .md 전부, 파일은 반드시 있어야 한다.
 * 튜토리얼·호스트 가이드를 만드는 그룹에서 더한다.
 */
export const PHRASE_DOC_DIRS = ['docs/smoke', 'docs/tutorial', 'docs/hosts'];
export const PHRASE_DOC_FILES: string[] = [];

function phraseDocs(): string[] {
  const out = PHRASE_DOC_DIRS.flatMap((d) => {
    const dir = path.join(REPO_ROOT, d);
    return fs.existsSync(dir) ? mdFiles(dir) : [];
  });
  for (const f of PHRASE_DOC_FILES) {
    const p = path.join(REPO_ROOT, f);
    assert.ok(fs.existsSync(p), `고정 문구 대조 대상이 없다: ${f}`);
    out.push(p);
  }
  return out;
}

test('스모크 체크리스트·사용자 문서의 고정 문구는 모두 렌더 조각·프로토콜 문구와 같다 (V7.3, Phase 5 D5)', () => {
  let checked = 0;
  const bad: string[] = [];
  for (const f of phraseDocs()) {
    for (const p of phrases(fs.readFileSync(f, 'utf8'))) {
      checked++;
      if (!patterns.some((x) => x.re.test(p))) bad.push(`${path.relative(REPO_ROOT, f)}: ${p}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.ok(checked >= 8, `검사한 문구 수: ${checked}`);
});

test('체크리스트 4개가 있고 사용자 확인 절이 있다 (V7.1, V7.4)', () => {
  for (const [host, ids] of [
    ['claude-code', ['U1']],
    ['pi', ['U2', 'U3']],
    ['oh-my-pi', ['O1']],
    ['antigravity', ['A1', 'A2', 'A3']],
  ] as const) {
    const text = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'smoke', `${host}.md`), 'utf8');
    assert.match(text, /## \d+\. 사용자 확인/, host);
    for (const id of ids) assert.match(text, new RegExp(`^\\| ${id} \\|`, 'm'), `${host} ${id}`);
  }
});
