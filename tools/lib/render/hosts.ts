// hosts/<h>/host.json 로더와 검사 (Phase 3 D3, D11, D24)
// 호스트 차이를 데이터로 모은다. 렌더러 코드는 이 값만 보고 호스트 디렉토리 파일을 만든다.

import fs from 'node:fs';
import path from 'node:path';
import { compareStrings } from '../upstream.ts';

export type Level = 'L0' | 'L1' | 'L2';
export const LEVELS: readonly Level[] = ['L0', 'L1', 'L2'];

export interface HostCommands {
  /** 스킬 이름이 곧 명령인가 (`/ns-<name>`으로 스킬이 실행됨) */
  skillNames: boolean;
  /** 명령 파일 디렉토리. 없으면 null */
  filesDir: string | null;
  /** 명령 파일로 만드는 이름: all = 명령 10 + 별칭 2, aliases = 별칭 2, none = 없음 */
  files: 'all' | 'aliases' | 'none';
  /** 별칭을 스킬 스텁으로 만든다 (명령 파일 체계가 없는 호스트, Q5) */
  aliasSkills: boolean;
}

export interface HostConfig {
  id: string;
  name: string;
  tier: 1 | 2 | 3;
  defaultLevel: Level;
  maxLevel: Level;
  /** 기본·최대 수준을 정한 사유 (선택) */
  levelReason?: string;
  skillsDir: string;
  commands: HostCommands;
  /** 명령 파일의 인자 자리표시자 (`$ARGUMENTS`). 없으면 null */
  argsToken: string | null;
  /** 스킬 본문에서 치환되는 인자 자리표시자. 호스트가 스킬에서 치환하지 않으면 null (스텁에 인자 줄을 넣지 않는다) */
  skillArgsToken: string | null;
  /** 마커 블록을 넣는 컨텍스트 파일. AGENTS.md는 필수 */
  contextFiles: string[];
  /** 자식 프로세스 모델 옵션(--model, --thinking)을 받는가 */
  childModelOptions: boolean;
}

export class HostConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HostConfigError';
  }
}

const KEYS = [
  'id',
  'name',
  'tier',
  'defaultLevel',
  'maxLevel',
  'levelReason',
  'skillsDir',
  'commands',
  'argsToken',
  'skillArgsToken',
  'contextFiles',
  'childModelOptions',
] as const;
const OPTIONAL = new Set(['levelReason']);
const COMMAND_KEYS = ['skillNames', 'filesDir', 'files', 'aliasSkills'] as const;
const ID_RE = /^[a-z][a-z0-9-]*$/;
/** 설치 대상 안의 상대 디렉토리: 점으로 시작하는 이름 하나 이상, `..`과 절대 경로 금지 */
const REL_DIR_RE = /^\.[a-z][a-z0-9_-]*(\/[a-z][a-z0-9_-]*)*$/;
const CONTEXT_FILE_RE = /^[A-Z][A-Z0-9_]*\.md$/;

export function levelRank(level: Level): number {
  return LEVELS.indexOf(level);
}

export function isLevel(v: unknown): v is Level {
  return typeof v === 'string' && (LEVELS as readonly string[]).includes(v);
}

/** JSON 값 하나를 검사해 HostConfig로 만든다. 오류는 파일 경로와 키를 적는다 */
export function validateHostConfig(data: unknown, file: string, dirName: string): HostConfig {
  const fail = (key: string, msg: string): never => {
    throw new HostConfigError(`${file}: ${key}: ${msg}`);
  };
  if (data === null || typeof data !== 'object' || Array.isArray(data)) fail('(최상위)', '객체여야 한다');
  const o = data as Record<string, unknown>;
  for (const k of Object.keys(o)) {
    if (!(KEYS as readonly string[]).includes(k)) fail(k, '모르는 키');
  }
  for (const k of KEYS) {
    if (!OPTIONAL.has(k) && !Object.hasOwn(o, k)) fail(k, '필수 키가 없다');
  }
  const str = (k: string): string => {
    const v = o[k];
    if (typeof v !== 'string' || v.trim() === '') fail(k, '비어 있지 않은 문자열이어야 한다');
    return v as string;
  };

  const id = str('id');
  if (!ID_RE.test(id)) fail('id', `소문자·숫자·하이픈만 쓴다: ${id}`);
  if (id !== dirName) fail('id', `디렉토리 이름(${dirName})과 같아야 한다: ${id}`);
  const name = str('name');
  const tier = o['tier'];
  if (tier !== 1 && tier !== 2 && tier !== 3) fail('tier', `1, 2, 3 중 하나여야 한다: ${JSON.stringify(tier)}`);
  const defaultLevel = o['defaultLevel'];
  const maxLevel = o['maxLevel'];
  if (!isLevel(defaultLevel)) fail('defaultLevel', `L0, L1, L2 중 하나여야 한다: ${JSON.stringify(defaultLevel)}`);
  if (!isLevel(maxLevel)) fail('maxLevel', `L0, L1, L2 중 하나여야 한다: ${JSON.stringify(maxLevel)}`);
  if (levelRank(defaultLevel as Level) > levelRank(maxLevel as Level)) {
    fail('defaultLevel', `maxLevel(${maxLevel as string})보다 높을 수 없다: ${defaultLevel as string}`);
  }
  let levelReason: string | undefined;
  if (Object.hasOwn(o, 'levelReason')) levelReason = str('levelReason');

  const skillsDir = str('skillsDir');
  if (!REL_DIR_RE.test(skillsDir)) fail('skillsDir', `점으로 시작하는 상대 디렉토리여야 한다: ${skillsDir}`);
  if (skillsDir.startsWith('.novel-studio')) fail('skillsDir', '.novel-studio 안을 가리킬 수 없다');

  const c = o['commands'];
  if (c === null || typeof c !== 'object' || Array.isArray(c)) fail('commands', '객체여야 한다');
  const co = c as Record<string, unknown>;
  for (const k of Object.keys(co)) {
    if (!(COMMAND_KEYS as readonly string[]).includes(k)) fail(`commands.${k}`, '모르는 키');
  }
  for (const k of COMMAND_KEYS) if (!Object.hasOwn(co, k)) fail(`commands.${k}`, '필수 키가 없다');
  if (typeof co['skillNames'] !== 'boolean') fail('commands.skillNames', 'true 또는 false');
  if (typeof co['aliasSkills'] !== 'boolean') fail('commands.aliasSkills', 'true 또는 false');
  const files = co['files'];
  if (files !== 'all' && files !== 'aliases' && files !== 'none') fail('commands.files', `all, aliases, none 중 하나: ${JSON.stringify(files)}`);
  const filesDir = co['filesDir'];
  if (filesDir !== null && (typeof filesDir !== 'string' || !REL_DIR_RE.test(filesDir))) {
    fail('commands.filesDir', `null 또는 점으로 시작하는 상대 디렉토리여야 한다: ${JSON.stringify(filesDir)}`);
  }
  if (files === 'none' && filesDir !== null) fail('commands.filesDir', 'files가 none이면 null이어야 한다');
  if (files !== 'none' && filesDir === null) fail('commands.filesDir', `files가 ${files as string}이면 디렉토리가 필요하다`);
  if (files === 'aliases' && co['skillNames'] !== true) fail('commands.files', 'aliases는 스킬 이름이 명령인 호스트(skillNames: true)에서만 쓴다');
  if (co['aliasSkills'] === true && (co['skillNames'] !== true || files !== 'none')) {
    fail('commands.aliasSkills', '스킬 이름이 명령이고 명령 파일이 없는 호스트에서만 쓴다');
  }
  const commands: HostCommands = {
    skillNames: co['skillNames'] as boolean,
    filesDir: filesDir as string | null,
    files: files as HostCommands['files'],
    aliasSkills: co['aliasSkills'] as boolean,
  };

  const argsToken = o['argsToken'];
  if (argsToken !== null && (typeof argsToken !== 'string' || !/^\$[A-Z_]+$/.test(argsToken))) {
    fail('argsToken', `null 또는 $로 시작하는 대문자 이름: ${JSON.stringify(argsToken)}`);
  }
  if (commands.filesDir !== null && argsToken === null) fail('argsToken', '명령 파일을 만드는 호스트는 인자 자리표시자가 필요하다');
  const skillArgsToken = o['skillArgsToken'];
  if (skillArgsToken !== null && (typeof skillArgsToken !== 'string' || !/^\$[A-Z_]+$/.test(skillArgsToken))) {
    fail('skillArgsToken', `null 또는 $로 시작하는 대문자 이름: ${JSON.stringify(skillArgsToken)}`);
  }

  const contextFiles = o['contextFiles'];
  if (!Array.isArray(contextFiles) || contextFiles.length === 0) fail('contextFiles', '비어 있지 않은 배열이어야 한다');
  const cf = contextFiles as unknown[];
  for (const f of cf) {
    if (typeof f !== 'string' || !CONTEXT_FILE_RE.test(f)) fail('contextFiles', `대문자 이름의 .md 파일이어야 한다: ${JSON.stringify(f)}`);
  }
  if (!cf.includes('AGENTS.md')) fail('contextFiles', 'AGENTS.md가 있어야 한다 (D15)');
  if (new Set(cf).size !== cf.length) fail('contextFiles', '중복된 항목이 있다');

  const childModelOptions = o['childModelOptions'];
  if (typeof childModelOptions !== 'boolean') fail('childModelOptions', 'true 또는 false');

  const out: HostConfig = {
    id,
    name,
    tier: tier as HostConfig['tier'],
    defaultLevel: defaultLevel as Level,
    maxLevel: maxLevel as Level,
    skillsDir,
    commands,
    argsToken: argsToken as string | null,
    skillArgsToken: skillArgsToken as string | null,
    contextFiles: cf as string[],
    childModelOptions: childModelOptions as boolean,
  };
  if (levelReason !== undefined) out.levelReason = levelReason;
  return out;
}

/** hosts/<id>/host.json을 읽는다 */
export function loadHost(hostsDir: string, id: string, displayRoot = path.dirname(hostsDir)): HostConfig {
  const file = path.join(hostsDir, id, 'host.json');
  const display = path.relative(displayRoot, file).split(path.sep).join('/');
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') throw new HostConfigError(`${display}: 파일이 없다`);
    throw e;
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new HostConfigError(`${display}: JSON 형식 오류: ${(e as Error).message}`);
  }
  return validateHostConfig(data, display, id);
}

/** host.json이 있는 호스트 ID 목록 (사전순) */
export function listHostIds(hostsDir: string): string[] {
  if (!fs.existsSync(hostsDir)) return [];
  return fs
    .readdirSync(hostsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(hostsDir, d.name, 'host.json')))
    .map((d) => d.name)
    .sort(compareStrings);
}

export function loadHosts(hostsDir: string): HostConfig[] {
  return listHostIds(hostsDir).map((id) => loadHost(hostsDir, id));
}
