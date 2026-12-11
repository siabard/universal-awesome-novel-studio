// 확장 정본 읽기 (ADR-0016, S1 D4 ~ D7)
//
// extensions/skills/<s>/, extensions/agents/<r>.md를 레지스트리(extensions/registry.ts)와 대조해 목록을 돌려준다.
// 렌더러와 ns check(R10)가 같은 함수를 쓴다. 확장 디렉토리가 없으면 확장이 없는 것으로 본다(S1 D8).

import fs from 'node:fs';
import path from 'node:path';
import { EXTENSION_AGENTS, EXTENSION_SKILLS } from '../../../extensions/registry.ts';
import { ALIASES, COMMANDS } from '../../../port/commands.ts';
import { compareStrings } from '../upstream.ts';
import { RenderError } from './invoke.ts';

export interface ExtensionRegistry {
  skills: readonly string[];
  agents: readonly string[];
}

export const REPO_REGISTRY: ExtensionRegistry = { skills: EXTENSION_SKILLS, agents: EXTENSION_AGENTS };

export interface Extensions {
  /** 확장 정본 디렉토리 (없으면 확장 없음) */
  dir: string | undefined;
  /** 확장 스킬 이름 (레지스트리 순서) */
  skills: readonly string[];
  /** 확장 역할 이름 (레지스트리 순서) */
  agents: readonly string[];
}

export const NO_EXTENSIONS: Extensions = { dir: undefined, skills: [], agents: [] };

function listDirs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(compareStrings);
}

function listAgents(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.md'))
    .map((d) => d.name.slice(0, -3))
    .sort(compareStrings);
}

/**
 * 확장 정본의 문제 목록. 빈 배열이면 통과.
 * 레지스트리 ↔ 디렉토리 1:1, 확장 이름이 core 스킬·역할, 노출 명령(COMMANDS·ALIASES)과 겹치지 않음.
 */
export function extensionIssues(extensionsDir: string | undefined, coreDir: string, registry: ExtensionRegistry = REPO_REGISTRY): string[] {
  if (!extensionsDir || !fs.existsSync(extensionsDir)) return [];
  const issues: string[] = [];
  const skillDirs = listDirs(path.join(extensionsDir, 'skills'));
  const agentFiles = listAgents(path.join(extensionsDir, 'agents'));
  const where = 'extensions/registry.ts';
  for (const s of registry.skills) {
    if (!skillDirs.includes(s)) issues.push(`${where}: 확장 스킬 ${s}의 디렉토리 extensions/skills/${s}/가 없다`);
    else if (!fs.existsSync(path.join(extensionsDir, 'skills', s, 'SKILL.md'))) issues.push(`extensions/skills/${s}/SKILL.md가 없다`);
  }
  for (const s of skillDirs) {
    if (!registry.skills.includes(s)) issues.push(`extensions/skills/${s}/: ${where}의 EXTENSION_SKILLS에 등록되지 않았다`);
  }
  for (const a of registry.agents) {
    if (!agentFiles.includes(a)) issues.push(`${where}: 확장 역할 ${a}의 파일 extensions/agents/${a}.md가 없다`);
  }
  for (const a of agentFiles) {
    if (!registry.agents.includes(a)) issues.push(`extensions/agents/${a}.md: ${where}의 EXTENSION_AGENTS에 등록되지 않았다`);
  }
  const coreSkills = listDirs(path.join(coreDir, 'skills'));
  const coreAgents = listAgents(path.join(coreDir, 'agents'));
  const commandNames: readonly string[] = [...COMMANDS, ...ALIASES];
  for (const s of registry.skills) {
    if (coreSkills.includes(s)) issues.push(`${where}: 확장 스킬 ${s}가 core 스킬과 이름이 같다`);
    if (commandNames.includes(s)) issues.push(`${where}: 확장 스킬 ${s}가 노출 명령(port/commands.ts)과 이름이 같다`);
  }
  for (const a of registry.agents) {
    if (coreAgents.includes(a)) issues.push(`${where}: 확장 역할 ${a}가 core 역할과 이름이 같다`);
  }
  return issues;
}

/** 확장 목록. 문제가 있으면 RenderError를 던진다 */
export function loadExtensions(extensionsDir: string | undefined, coreDir: string, registry: ExtensionRegistry = REPO_REGISTRY): Extensions {
  if (!extensionsDir || !fs.existsSync(extensionsDir)) return NO_EXTENSIONS;
  const issues = extensionIssues(extensionsDir, coreDir, registry);
  if (issues.length > 0) throw new RenderError(`확장 정본 오류:\n${issues.map((i) => `  ${i}`).join('\n')}`);
  return { dir: extensionsDir, skills: [...registry.skills], agents: [...registry.agents] };
}

/**
 * 접두사 없는 확장 명령 표기 `/smell`. 경계 조건은 port/commands.ts의 unprefixedCommandPattern과 같다
 * (S1 Q5. S1은 port/를 고치지 않으므로 같은 조건을 여기에 둔다). 캡처 그룹 1은 확장 이름이다.
 */
export function unprefixedExtensionPattern(names: readonly string[] = REPO_REGISTRY.skills): RegExp | undefined {
  if (names.length === 0) return undefined;
  const sorted = [...names].sort((a, b) => b.length - a.length || compareStrings(a, b));
  return new RegExp(`(?<![\\p{L}\\p{N}_./{}$-])/(${sorted.join('|')})(?![A-Za-z0-9_/-])`, 'gu');
}
