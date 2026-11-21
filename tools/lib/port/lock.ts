// port/upstream.lock.json 읽기·쓰기 (D6, D7)

import fs from 'node:fs';

export const LOCK_PATH = 'port/upstream.lock.json';

export interface Lock {
  deferred: { total: number; byTask: Record<string, number> };
  fork: { version: string };
  /** 오버레이 ID -> 원본 구간 sha256 (P2-T04에서 채움) */
  overlays: Record<string, string>;
  /** 규칙 ID -> 적용 횟수 */
  rules: Record<string, number>;
  upstream: { commit: string; committedAt: string; path: string; version: string };
}

/** 키를 재귀적으로 사전순 정렬한 2칸 들여쓰기 JSON, 끝 줄바꿈 1개 (D6) */
export function stableJson(value: unknown): string {
  return JSON.stringify(sortKeys(value), null, 2) + '\n';
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
      out[key] = sortKeys((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function serializeLock(lock: Lock): string {
  return stableJson(lock);
}

/** lock 파일을 읽는다. 없으면 undefined. 형식이 틀리면 예외. */
export function readLock(file: string): Lock | undefined {
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw e;
  }
  const data = JSON.parse(text) as Partial<Lock>;
  const u = data.upstream;
  if (
    !u ||
    typeof u.commit !== 'string' ||
    typeof u.version !== 'string' ||
    typeof u.committedAt !== 'string' ||
    typeof u.path !== 'string' ||
    typeof data.rules !== 'object' ||
    typeof data.fork?.version !== 'string'
  ) {
    throw new Error(`lock 파일 형식이 올바르지 않다: ${file}`);
  }
  return {
    deferred: data.deferred ?? { total: 0, byTask: {} },
    fork: data.fork,
    overlays: data.overlays ?? {},
    rules: data.rules ?? {},
    upstream: u,
  };
}

/** 이전 lock과 규칙 적용 횟수가 다르면 경고 문구를 돌려준다 (D8: 다르면 항상) */
export function diffRuleCounts(prev: Lock | undefined, next: Record<string, number>): string[] {
  if (!prev) return [];
  const warnings: string[] = [];
  const ids = [...new Set([...Object.keys(prev.rules), ...Object.keys(next)])].sort();
  for (const id of ids) {
    const a = prev.rules[id];
    const b = next[id];
    if (a === b) continue;
    if (a === undefined) warnings.push(`규칙 ${id}: 새 규칙 (적용 ${b}회)`);
    else if (b === undefined) warnings.push(`규칙 ${id}: 제거됨 (이전 ${a}회)`);
    else warnings.push(`규칙 ${id}: 적용 횟수 변경 ${a} -> ${b}`);
  }
  return warnings;
}
