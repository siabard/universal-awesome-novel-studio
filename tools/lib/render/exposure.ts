// 렌더링 트리 사후 검사 (Phase 3 D2, D5, D12, D25)
//
// 노출 이름 검사(D25, ADR-0011): 호스트에 노출되는 이름(스킬 디렉토리·name, 명령 파일)은 모두 ns- 접두사,
// 스킬 name == 디렉토리 이름, 명령 10개와 별칭 2개가 호스트 방식(host.json commands)대로 빠짐없이 노출.
// P4-T01의 `ns check --target`이 이 함수를 다시 쓴다.

import { EXTENSION_SKILLS } from '../../../extensions/registry.ts';
import { ALIASES, COMMANDS, PREFIX } from '../../../port/commands.ts';
import { parseFrontmatter } from '../frontmatter.ts';
import type { HostConfig } from './hosts.ts';
import { findPlaceholders } from './placeholders.ts';
import type { Tree } from './tree.ts';

/**
 * 트리에 본문이 들어간 확장 스킬(`.novel-studio/skills/<s>/SKILL.md`). 노출 기대는 이 확장에만 둔다.
 * 확장 없이 설치한 기존 설치본은 확장 노출을 요구하지 않는다(S1 Q6).
 */
export function installedExtensions(tree: ReadonlyMap<string, unknown>): string[] {
  return EXTENSION_SKILLS.filter((s) => tree.has(`.novel-studio/skills/${s}/SKILL.md`));
}

/** 노출 이름 위반 목록 (빈 배열이면 통과) */
export function checkExposure(tree: ReadonlyMap<string, { content: string }>, host: HostConfig): string[] {
  const errors: string[] = [];
  const skillPrefix = `${host.skillsDir}/`;
  const skills = new Set<string>();
  for (const [p, f] of tree) {
    if (!p.startsWith(skillPrefix)) continue;
    const parts = p.slice(skillPrefix.length).split('/');
    const dir = parts[0]!;
    if (parts.length === 1) {
      errors.push(`${p}: 스킬 디렉토리 밖의 파일`);
      continue;
    }
    if (!dir.startsWith(PREFIX)) errors.push(`${host.skillsDir}/${dir}: 노출 스킬 이름에 ${PREFIX} 접두사가 없다`);
    if (parts.length === 2 && parts[1] === 'SKILL.md') {
      skills.add(dir);
      let name: unknown;
      try {
        name = parseFrontmatter(f.content, p)?.data['name'];
      } catch (e) {
        errors.push(`${p}: frontmatter를 읽을 수 없다: ${(e as Error).message}`);
        continue;
      }
      if (name !== dir) errors.push(`${p}: name(${String(name)})이 디렉토리 이름(${dir})과 다르다`);
    }
  }
  for (const s of skills) {
    if (!tree.has(`${skillPrefix}${s}/SKILL.md`)) errors.push(`${skillPrefix}${s}: SKILL.md가 없다`);
  }

  const commandFiles = new Set<string>();
  const dir = host.commands.filesDir;
  if (dir) {
    for (const p of tree.keys()) {
      if (!p.startsWith(`${dir}/`)) continue;
      const name = p.slice(dir.length + 1);
      if (name.includes('/') || !name.endsWith('.md')) {
        errors.push(`${p}: 명령 디렉토리에는 <이름>.md 파일만 둔다`);
        continue;
      }
      const base = name.replace(/\.md$/, '');
      if (!base.startsWith(PREFIX)) errors.push(`${p}: 명령 이름에 ${PREFIX} 접두사가 없다`);
      commandFiles.add(base);
    }
  }

  const { skillNames, files, aliasSkills } = host.commands;
  const hasCommands = skillNames || files !== 'none';
  const exposedSkills = [...COMMANDS, ...installedExtensions(tree)];
  for (const c of exposedSkills) {
    const exposed = `${PREFIX}${c}`;
    if (!skills.has(exposed)) errors.push(`${skillPrefix}${exposed}/SKILL.md: 스킬 스텁이 없다`);
    if (!hasCommands) continue;
    const ok = (skillNames && skills.has(exposed)) || (files === 'all' && commandFiles.has(exposed));
    if (!ok) errors.push(`/${exposed}: 명령이 노출되지 않는다`);
    if (files === 'all' && !commandFiles.has(exposed)) errors.push(`${dir}/${exposed}.md: 명령 파일이 없다`);
  }
  for (const a of ALIASES) {
    const exposed = `${PREFIX}${a}`;
    if (!hasCommands) {
      if (skills.has(exposed) || commandFiles.has(exposed)) errors.push(`/${exposed}: 명령이 없는 호스트에 별칭이 있다`);
      continue;
    }
    const ok = (files !== 'none' && commandFiles.has(exposed)) || (aliasSkills && skills.has(exposed));
    if (!ok) errors.push(`/${exposed}: 별칭이 노출되지 않는다`);
    if (!aliasSkills && skills.has(exposed)) errors.push(`${skillPrefix}${exposed}: 별칭을 스킬로 만들지 않는 호스트다 (Q5)`);
  }
  const expectedSkills = new Set([...exposedSkills.map((c) => `${PREFIX}${c}`), ...(aliasSkills ? ALIASES.map((a) => `${PREFIX}${a}`) : [])]);
  for (const s of skills) if (!expectedSkills.has(s)) errors.push(`${skillPrefix}${s}: 예상하지 않은 노출 스킬`);
  return errors;
}

/** 호스트 에이전트 등록 디렉토리 (D12, ADR-0014: 만들지 않는다) */
const AGENT_REGISTRATION_DIRS = ['.claude/agents/', '.pi/agents/', '.omp/agents/', '.agent/agents/', '.agents/agents/'];

/** 렌더링 트리 전체 사후 검사. 노출 이름 검사를 포함한다 */
export function postcheckTree(tree: Tree, host: HostConfig, installJson: string): string[] {
  const errors: string[] = [];
  for (const [p, f] of tree) {
    errors.push(...findPlaceholders(f.content, p).map((x) => `남은 설치 시점 변수: ${x}`));
    // 프로토콜 문서(invocation.md)의 예시 블록은 설명이므로 대상 밖이다
    if (!p.startsWith('.novel-studio/protocol/') && /^[ \t]*`{3,}ns-invoke[ \t]*$/m.test(f.content)) errors.push(`${p}: 렌더링되지 않은 ns-invoke 펜스가 있다`);
    if (AGENT_REGISTRATION_DIRS.some((d) => p.startsWith(d))) errors.push(`${p}: 호스트 에이전트 등록 파일은 만들지 않는다 (ADR-0014)`);
    if (f.content.includes('--append-system-prompt')) errors.push(`${p}: --append-system-prompt는 쓰지 않는다 (ADR-0014)`);
  }
  errors.push(...findPlaceholders(installJson, 'install.json').map((x) => `남은 설치 시점 변수: ${x}`));
  errors.push(...checkExposure(tree, host));
  return errors;
}
