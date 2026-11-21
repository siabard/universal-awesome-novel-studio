// .novel-studio/install.json 읽기와 검사 (Phase 3 D16)

import fs from 'node:fs';
import path from 'node:path';
import { CheckError } from '../cli.ts';
import { isLevel, type Level } from '../render/hosts.ts';
import { INSTALL_JSON, INSTALL_SCHEMA, type FileRecord, type InstallMode } from '../render/tree.ts';

export interface InstallRecord {
  schema: number;
  host: string;
  level: Level;
  mode: InstallMode;
  upstream: { version: string; commit: string };
  fork: { version: string };
  model?: string;
  thinking?: string;
  files: Record<string, FileRecord>;
}

export function recordPath(target: string): string {
  return path.join(target, ...INSTALL_JSON.split('/'));
}

/** 설치 기록을 읽는다. 없으면 undefined. 형식이 틀리면 검사 실패(종료 코드 1) */
export function readRecord(target: string): InstallRecord | undefined {
  const p = recordPath(target);
  if (!fs.existsSync(p)) return undefined;
  const fail = (msg: string): never => {
    throw new CheckError(`${INSTALL_JSON}을 읽을 수 없다`, [msg]);
  };
  let data: unknown;
  try {
    data = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    return fail(`JSON 형식 오류: ${(e as Error).message}`);
  }
  const o = data as Record<string, unknown>;
  if (o === null || typeof o !== 'object') fail('객체가 아니다');
  if (o['schema'] !== INSTALL_SCHEMA) fail(`지원하지 않는 schema: ${JSON.stringify(o['schema'])}`);
  if (typeof o['host'] !== 'string') fail('host가 없다');
  if (!isLevel(o['level'])) fail(`level이 틀렸다: ${JSON.stringify(o['level'])}`);
  if (o['mode'] !== 'stub' && o['mode'] !== 'copy') fail(`mode가 틀렸다: ${JSON.stringify(o['mode'])}`);
  const files = o['files'] as Record<string, unknown> | undefined;
  if (!files || typeof files !== 'object') fail('files가 없다');
  for (const [k, v] of Object.entries(files!)) {
    const r = v as Partial<FileRecord> | null;
    if (k.startsWith('/') || k.split('/').includes('..')) fail(`files에 대상 밖 경로가 있다: ${k}`);
    if (!r || (r.kind !== 'managed' && r.kind !== 'block' && r.kind !== 'seed') || typeof r.sha256 !== 'string') {
      fail(`files 항목이 틀렸다: ${k}`);
    }
  }
  return data as InstallRecord;
}
