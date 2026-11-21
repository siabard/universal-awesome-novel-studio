// 저장소의 변환 정의(port/)를 모아 포팅 설정을 만든다.

import fs from 'node:fs';
import path from 'node:path';
import { rules } from '../../../port/rules/index.ts';
import type { Postcheck, Rule } from './types.ts';

export interface RepoConfig {
  rules: readonly Rule[];
  postchecks: readonly Postcheck[];
  forkVersion: string;
}

export function loadRepoConfig(root: string): RepoConfig {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version?: unknown };
  if (typeof pkg.version !== 'string') throw new Error('package.json에 version이 없다');
  return { rules, postchecks: [], forkVersion: pkg.version };
}
