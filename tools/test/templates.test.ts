import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ALIASES, COMMANDS, PREFIX } from '../../port/commands.ts';
import { forbiddenTokens } from '../../port/forbidden-tokens.ts';
import { scanTokens } from '../lib/port/postcheck.ts';
import { N_EXPOSED, REPO_ROOT } from './helpers.ts';

const TEMPLATES = path.join(REPO_ROOT, 'templates');
const block = fs.readFileSync(path.join(TEMPLATES, 'AGENTS.block.md'), 'utf8');
const BEGIN = '<!-- novel-studio:begin -->';
const END = '<!-- novel-studio:end -->';

test('AGENTS.block.md: 마커가 정확히 한 쌍이고 블록이 파일 전체를 감싼다 (D17)', () => {
  assert.equal(block.split(BEGIN).length - 1, 1);
  assert.equal(block.split(END).length - 1, 1);
  assert.ok(block.startsWith(`${BEGIN}\n`));
  assert.ok(block.endsWith(`${END}\n`));
});

test('AGENTS.block.md: 자리표시자는 정의된 4개뿐이다', () => {
  const found = new Set([...block.matchAll(/\{\{([A-Z_]+)\}\}/g)].map((m) => m[1]));
  assert.deepEqual([...found].sort(), ['HOST', 'HOST_NOTES', 'LEVEL', 'LEVEL_NOTE']);
});

test('AGENTS.block.md: 명령 10개와 별칭 2개가 표에 모두 있고 스킬 경로와 맞는다', () => {
  for (const name of [...COMMANDS, ...ALIASES]) {
    assert.match(block, new RegExp(`^\\| \`/${PREFIX}${name}\` \\|`, 'm'), name);
  }
  for (const name of COMMANDS) {
    assert.ok(fs.existsSync(path.join(REPO_ROOT, 'core', 'skills', name, 'SKILL.md')), name);
  }
  assert.match(block, /^\| `\/ns-lint` \| `polish` \|/m);
  assert.match(block, /^\| `\/ns-revise` \| `rewrite` \|/m);
});

test('AGENTS.block.md: 금지 토큰이 없다 (접두사 없는 명령 0건 포함)', () => {
  assert.deepEqual(scanTokens([{ path: 'AGENTS.block.md', content: block }], forbiddenTokens), []);
});

test('AGENTS.block.md: 사용 순서, 프로토콜 읽기 지시, 능력 용어집, 집필 규칙 폴백이 있다', () => {
  const order = ['/ns-propose', '/ns-design-big', '/ns-design-small', '/ns-create', '/ns-smell', '/ns-polish'];
  const section = block.slice(block.indexOf('### 권장 순서'), block.indexOf('### 작업 규칙'));
  let last = -1;
  for (const cmd of order) {
    const at = section.indexOf(`\`${cmd}\``);
    assert.ok(at > last, cmd);
    last = at;
  }
  assert.ok(section.includes('`/ns-rewrite`'));
  assert.ok(block.includes('`.novel-studio/protocol/`'));
  assert.ok(block.includes('.novel-studio/protocol/capabilities.md'));
  assert.match(block, /`WRITING_RULES\.md`가 없고 `CLAUDE\.md`만 있으면 `CLAUDE\.md`를 집필 규칙으로 읽는다/);
});

test('AGENTS.block.md: 능력 용어 표기가 protocol/capabilities.md와 같다', () => {
  const caps = fs.readFileSync(path.join(REPO_ROOT, 'protocol', 'capabilities.md'), 'utf8');
  for (const term of block.match(/[가-힣 ]+\([a-z.]+\)/g) ?? []) {
    assert.ok(caps.includes(term.trim()), term);
  }
});

test('WRITING_RULES.md 템플릿: 에이전트가 찾는 항목 제목이 있다 (Q6-A)', () => {
  const wr = fs.readFileSync(path.join(TEMPLATES, 'WRITING_RULES.md'), 'utf8');
  for (const h of ['문체·시점·에피소드 구성', '에피소드 집필 프로세스', '금지 표현 목록', '침묵 상한', '영어 규칙', '캐릭터 보이스표', '호칭표', '비언어 태그표', 'AI 냄새 예외·추가 규칙', '수치 추적 항목', '캐릭터 능력 매트릭스', '시대 고증 규칙']) {
    assert.match(wr, new RegExp(`^## ${h}$`, 'm'), h);
  }
  for (const h of ['수확량 기준표', '면적 추적표', '재무 기준']) {
    assert.match(wr, new RegExp(`^## ${h} \\(장르에 해당할 때만\\)$`, 'm'), h);
  }
});

test('AGENTS.block.md: 역할 작업 지시를 받은 자식 프로세스는 그 지시만 따른다 (Phase 3 plan 3.5)', () => {
  assert.match(block, /^- `\[역할 정의\]` 문단으로 시작하는 역할 작업 지시를 받아 실행 중이면\(서브에이전트, 자식 프로세스\), 이 블록의 명령과 절차를 따르지 말고 그 작업 지시만 따른다\./m);
  assert.match(block, /작업 지시의 첫 단계로 `\.novel-studio\/agents\/<역할>\.md`를 읽게 한다/);
});

test('AGENTS.md 블록의 명령 표 == 호스트별로 생성된 명령 (Phase 3 plan 11.3, V11.4)', async () => {
  const { loadHosts } = await import('../lib/render/hosts.ts');
  const { renderTree, repoSources } = await import('../lib/render/tree.ts');
  const table = [...block.matchAll(/^\| `\/(ns-[a-z-]+)` \|/gm)].map((m) => m[1]!).sort();
  assert.equal(table.length, N_EXPOSED);
  const repo = repoSources(REPO_ROOT);
  for (const h of loadHosts(repo.hostsDir)) {
    const tree = renderTree(repo, { host: h, level: h.defaultLevel, mode: 'stub' }).tree;
    const exposed = new Set<string>();
    for (const p of tree.keys()) {
      const skill = new RegExp(`^${h.skillsDir.replace('.', '\\.')}/(ns-[a-z-]+)/SKILL\\.md$`).exec(p);
      if (skill && h.commands.skillNames) exposed.add(skill[1]!);
      const dir = h.commands.filesDir;
      if (dir && p.startsWith(`${dir}/`)) exposed.add(p.slice(dir.length + 1).replace(/\.md$/, ''));
    }
    if (h.id === 'generic') {
      assert.equal(exposed.size, 0, '명령이 없는 호스트');
      continue;
    }
    assert.deepEqual([...exposed].sort(), table, h.id);
  }
});
