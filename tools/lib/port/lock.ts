// port/upstream.lock.json 읽기·쓰기 (D6, D7)

import fs from 'node:fs';
import type { OverlayRecord } from './overlay.ts';

/** lock에 남기는 오버레이 기록. 사유는 PORTED_FROM.md에만 둔다 */
export type LockOverlay = Omit<OverlayRecord, 'reason' | 'lines'>;

export const LOCK_PATH = 'port/upstream.lock.json';

export interface Lock {
  deferred: { total: number; byTask: Record<string, number> };
  fork: { version: string };
  /** 오버레이 ID -> 대상, 앵커, 원본 구간 sha256, 작업 (P2-T04, D15) */
  overlays: Record<string, LockOverlay>;
  /** 규칙 ID -> 적용 횟수 */
  rules: Record<string, number>;
  /** 구조 변환 ID -> 적용 횟수 (D15). 모두 0이면 생략한다 */
  transforms?: Record<string, number>;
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
    overlays: (data.overlays ?? {}) as Record<string, LockOverlay>,
    rules: data.rules ?? {},
    ...(data.transforms ? { transforms: data.transforms } : {}),
    upstream: u,
  };
}

/** 이전 lock과 오버레이 목록·해시가 다르면 경고 문구를 돌려준다 (D15) */
export function diffOverlays(prev: Lock | undefined, next: Record<string, LockOverlay>): string[] {
  if (!prev) return [];
  const warnings: string[] = [];
  const ids = [...new Set([...Object.keys(prev.overlays), ...Object.keys(next)])].sort();
  for (const id of ids) {
    const a = prev.overlays[id];
    const b = next[id];
    if (a === undefined) warnings.push(`오버레이 ${id}: 새 오버레이 (${b!.target})`);
    else if (b === undefined) warnings.push(`오버레이 ${id}: 제거됨 (${a.target})`);
    else if (stableJson(a) !== stableJson(b)) warnings.push(`오버레이 ${id}: 기록 변경 (대상, 구간, 해시 또는 작업)`);
  }
  return warnings;
}

/** 이전 lock과 규칙(또는 구조 변환) 적용 횟수가 다르면 경고 문구를 돌려준다 (D8: 다르면 항상) */
export function diffRuleCounts(
  prev: Lock | undefined,
  next: Record<string, number>,
  kind: 'rules' | 'transforms' = 'rules',
): string[] {
  if (!prev) return [];
  const warnings: string[] = [];
  const before = (kind === 'rules' ? prev.rules : prev.transforms) ?? {};
  const label = kind === 'rules' ? '규칙' : '구조 변환';
  const ids = [...new Set([...Object.keys(before), ...Object.keys(next)])].sort();
  for (const id of ids) {
    const a = before[id];
    const b = next[id];
    if (a === b) continue;
    if (a === undefined) warnings.push(`${label} ${id}: 새 항목 (적용 ${b}회)`);
    else if (b === undefined) warnings.push(`${label} ${id}: 제거됨 (이전 ${a}회)`);
    else warnings.push(`${label} ${id}: 적용 횟수 변경 ${a} -> ${b}`);
  }
  return warnings;
}
