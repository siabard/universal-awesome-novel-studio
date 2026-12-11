// smell 테스트 공용 도우미: 저장소 카탈로그와 count 항목 판정

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CATALOG_PATH, countLines, narrativeCount, parseCatalog, type CatalogItem } from '../lib/smell/catalog.ts';
import { REPO_ROOT } from './helpers.ts';

export const catalogText = fs.readFileSync(path.join(REPO_ROOT, CATALOG_PATH), 'utf8');
export const catalogItems = parseCatalog(catalogText);

export const field = (it: CatalogItem, k: string): string => it.fields.get(k)?.value ?? '';

/** 패턴별 셈. 서술 전용 항목은 서술 셈(전체 − 대사) */
export function patternCounts(it: CatalogItem, text: string): number[] {
  return it.patterns.map((p) => (it.dialoguePatterns.length > 0 ? narrativeCount(text, p.source) : countLines(text, p.source)));
}

/**
 * count 항목 가운데 text에 걸리는 항목 ID (S2 Q6). 줄 수 기준과 관계없이 한 줄이라도 걸리면 검출로 본다.
 * 패턴이 둘인 항목은 기준 문구를 따른다("둘 다"면 모두, 아니면 하나).
 */
export function countHits(text: string): string[] {
  return catalogItems
    .filter((it) => field(it, '방식') === 'count')
    .filter((it) => {
      const matched = patternCounts(it, text).map((n) => n > 0);
      return field(it, '기준').startsWith('둘 다') ? matched.every(Boolean) : matched.some(Boolean);
    })
    .map((it) => it.id);
}

/** `- 예: "전" -> "후"`의 후 (` / `는 문단 경계라 줄로 나눈다) */
export function exampleAfter(it: CatalogItem): string {
  const m = /^"(.*)" -> "(.*)"$/.exec(field(it, '예'));
  assert.ok(m, `${it.id} 예 형식`);
  return m[2]!.split(' / ').join('\n');
}
