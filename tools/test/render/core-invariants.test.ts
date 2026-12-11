// 실제 정본 렌더링 불변식 (Phase 3 D2, D5, D6, D8 ~ D10, D12, D22, validation V1.2 ~ V1.10)
// 실제 core/는 스냅샷 대신 불변식으로 검사한다. 호스트는 픽스처(testhost, testproc)다.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { findInvokeBlocks, parseInvoke, type InvokeBlock } from '../../lib/invoke.ts';
import { postcheckTree } from '../../lib/render/exposure.ts';
import { loadHost, type Level } from '../../lib/render/hosts.ts';
import { fill } from '../../lib/render/placeholders.ts';
import { installValues, hostFragments, renderTree, repoSources, type RenderOptions, type RenderResult, type Sources } from '../../lib/render/tree.ts';
import { ALIASES, COMMANDS } from '../../../port/commands.ts';
import { N_AGENTS, N_EXPOSED, N_SKILLS, REPO_ROOT } from '../helpers.ts';
import { fixtureSources } from './helpers.ts';

const src = fixtureSources();
const LEVELS: Level[] = ['L0', 'L1', 'L2'];
const SKILLS = fs.readdirSync(path.join(REPO_ROOT, 'core', 'skills')).sort();
/** 스킬 references 파일 수: core 10 + 확장 */
const N_REFS = ['core', 'extensions'].reduce((n, d) => {
  const skills = path.join(REPO_ROOT, d, 'skills');
  return n + fs.readdirSync(skills).reduce((m, s) => {
    const refs = path.join(skills, s, 'references');
    return m + (fs.existsSync(refs) ? fs.readdirSync(refs, { recursive: true }).filter((f) => fs.statSync(path.join(refs, String(f))).isFile()).length : 0);
  }, 0);
}, 0);
const GROUP_COUNT: Record<string, number> = { propose: 2, 'design-big': 4, 'design-small': 3, create: 3, polish: 3, rewrite: 3 };
const PARALLEL_SKILLS = ['create', 'polish', 'rewrite'];

const STATUS: Record<string, string> = {
  'create-p1-ep{NNN}': '{WORK_DIR}/_workspace/_status/create-p1-ep{NNN}.md',
  'create-p2-ep{NNN}': '{WORK_DIR}/_workspace/_status/create-p2-ep{NNN}.md',
  'create-p3-ep{NNN}': '{WORK_DIR}/_workspace/_status/create-p3-ep{NNN}.md',
  'design-big-research': '_workspace/_status/design-big-research.md',
  'design-big-concept': '_workspace/_status/design-big-concept.md',
  'design-big-character': '_workspace/_status/design-big-character.md',
  'design-big-plot': '_workspace/_status/design-big-plot.md',
  'design-small-research-{N}-{M}': '_workspace/_status/design-small-research-{N}-{M}.md',
  'design-small-character-{N}-{M}': '_workspace/_status/design-small-character-{N}-{M}.md',
  'design-small-plot-{N}-{M}': '_workspace/_status/design-small-plot-{N}-{M}.md',
  'polish-p1-ep{NNN}': '{WORK_DIR}/_workspace/_status/polish-p1-ep{NNN}.md',
  'polish-p2-ep{NNN}': '{WORK_DIR}/_workspace/_status/polish-p2-ep{NNN}.md',
  'polish-p3-ep{NNN}': '{WORK_DIR}/_workspace/_status/polish-p3-ep{NNN}.md',
  'propose-research': '_workspace/_status/propose-research.md',
  'propose-proposals': '_workspace/_status/propose-proposals.md',
  'rewrite-p1-ep{NNN}': '{REWRITE_WORK_DIR}/_workspace/_status/rewrite-p1-ep{NNN}.md',
  'rewrite-p2-ep{NNN}': '{REWRITE_WORK_DIR}/_workspace/_status/rewrite-p2-ep{NNN}.md',
  'rewrite-p3-ep{NNN}': '{REWRITE_WORK_DIR}/_workspace/_status/rewrite-p3-ep{NNN}.md',
};
const RESEARCH_GROUPS = ['design-big-research', 'design-small-research-{N}-{M}', 'propose-research'];

interface Variant {
  label: string;
  opts: RenderOptions;
  /** 기본은 픽스처 호스트 소스 */
  src?: Sources;
}

const variants: Variant[] = [];
for (const hostId of ['testhost', 'testproc']) {
  const host = loadHost(src.hostsDir, hostId);
  for (const level of LEVELS) {
    variants.push({ label: `${hostId} ${level}`, opts: { host, level, mode: 'stub' } });
  }
}
// 어댑터가 생긴 실제 호스트 (그룹 3, 4, 6 ~ 8에서 하나씩 더한다)
const repo = repoSources(REPO_ROOT);
for (const hostId of ['pi', 'claude-code', 'oh-my-pi', 'antigravity', 'generic']) {
  const host = loadHost(repo.hostsDir, hostId);
  for (const level of LEVELS.filter((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(host.maxLevel))) {
    variants.push({ label: `${hostId} ${level}`, opts: { host, level, mode: 'stub' }, src: repo });
  }
}
variants.push({
  label: 'testproc L2 모델 지정',
  opts: { host: loadHost(src.hostsDir, 'testproc'), level: 'L2', mode: 'stub', model: 'm1', thinking: 'high' },
});
variants.push({ label: 'testhost L2 copy', opts: { host: loadHost(src.hostsDir, 'testhost'), level: 'L2', mode: 'copy' } });

const cache = new Map<string, RenderResult>();
function render(v: Variant): RenderResult {
  let r = cache.get(v.label);
  if (!r) {
    r = renderTree(v.src ?? src, v.opts);
    cache.set(v.label, r);
  }
  return r;
}

/** 정본 스킬에 설치 시점 변수만 채운 내용 */
function substituted(v: Variant, skill: string): string {
  const p = path.join(REPO_ROOT, 'core', 'skills', skill, 'SKILL.md');
  const vs = v.src ?? src;
  const install = installValues(vs, v.opts, hostFragments(vs, v.opts.host.id));
  return fill(fs.readFileSync(p, 'utf8'), install, p);
}

function blocksOf(content: string): InvokeBlock[] {
  return findInvokeBlocks(content).map((f) => parseInvoke(f.body, f.line + 1));
}

/** 표지 주석 구간 목록 */
function markedSections(content: string): { group: string; text: string }[] {
  return [...content.matchAll(/<!-- ns-invoke group=(\S+) mode=\S+ level=L[012] -->\n([\s\S]*?)<!-- \/ns-invoke -->\n/g)].map((m) => ({
    group: m[1]!,
    text: m[2]!,
  }));
}

/** 구간 안의 text 펜스 내용 (순서대로) */
function textFences(section: string): string[] {
  const out: string[] = [];
  const lines = section.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = /^(`{3,})text$/.exec(lines[i]!);
    if (!m) continue;
    const body: string[] = [];
    let j = i + 1;
    for (; j < lines.length && lines[j] !== m[1]; j++) body.push(lines[j]!);
    out.push(body.join('\n'));
    i = j;
  }
  return out;
}

const roleDef = (role: string) =>
  `[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/${role}.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.`;

for (const v of variants) {
  test(`${v.label}: 사후 검사 통과, 설치 시점 변수 0건, ns-invoke 펜스 0건 (V1.2, V1.4)`, () => {
    const r = render(v);
    assert.deepEqual(postcheckTree(r.tree, v.opts.host, r.installJson), []);
    for (const [p, f] of r.tree) {
      assert.doesNotMatch(f.content, /\{\{[A-Z_]+\}\}/, p);
      // 프로토콜 문서(invocation.md)의 예시 블록은 설명이므로 대상 밖이다
      if (!p.startsWith('.novel-studio/protocol/')) assert.doesNotMatch(f.content, /^[ \t]*`{3,}ns-invoke/m, p);
    }
  });

  test(`${v.label}: 표지 주석 18쌍, 스킬별 개수 (V1.4)`, () => {
    const r = render(v);
    let total = 0;
    for (const s of SKILLS) {
      const c = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
      const opens = c.match(/<!-- ns-invoke group=/g)?.length ?? 0;
      const closes = c.match(/<!-- \/ns-invoke -->/g)?.length ?? 0;
      assert.equal(opens, GROUP_COUNT[s] ?? 0, s);
      assert.equal(closes, opens, s);
      assert.equal(markedSections(c).length, opens, s);
      for (const sec of markedSections(c)) assert.ok(sec.text.includes(`능력 수준 ${v.opts.level})`), `${s} ${sec.group}`);
      total += opens;
    }
    assert.equal(total, 18);
  });

  test(`${v.label}: 프롬프트 보존과 역할 정의 문단 (V1.3, V1.3a, D6, D12)`, () => {
    const r = render(v);
    let roles = 0;
    for (const s of SKILLS) {
      const rendered = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
      const blocks = blocksOf(substituted(v, s));
      const sections = markedSections(rendered);
      assert.equal(sections.length, blocks.length, s);
      blocks.forEach((b, i) => {
        const sec = sections[i]!;
        assert.equal(sec.group, b.group);
        const fences = textFences(sec.text);
        let k = 0;
        for (const role of b.roles) {
          roles++;
          if (role.prompt !== undefined) {
            const content = fences[k++]!;
            const head = `${roleDef(role.role)}\n\n`;
            assert.ok(content.startsWith(head), `${b.group}/${role.role}: 역할 정의 문단으로 시작하지 않는다`);
            const tailAt = content.lastIndexOf('\n\n[출력] ');
            assert.ok(tailAt > head.length, `${b.group}/${role.role}: 출력 지시 문단이 없다`);
            assert.equal(content.slice(head.length, tailAt), role.prompt, `${b.group}/${role.role}: 프롬프트가 바뀌었다`);
          } else {
            assert.equal(fences[k++], roleDef(role.role), `${b.group}/${role.role}: 역할 정의 문단`);
            assert.equal(fences[k++], role.brief, `${b.group}/${role.role}: 명세가 바뀌었다`);
            assert.ok(fences[k++]!.startsWith('[출력] '), `${b.group}/${role.role}: 출력 지시 문단`);
          }
        }
        assert.equal(k, fences.length, `${b.group}: 펜스 수`);
      });
    }
    assert.equal(roles, 23);
  });

  test(`${v.label}: 상태 파일 경로 18개 (V1.7, D8)`, () => {
    const r = render(v);
    const seen: string[] = [];
    for (const s of SKILLS) {
      for (const sec of markedSections(r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content)) {
        const want = STATUS[sec.group];
        assert.ok(want, sec.group);
        assert.ok(sec.text.includes(`상태 파일 \`${want}\``), `${sec.group}: ${want}`);
        seen.push(sec.group);
      }
    }
    assert.deepEqual(seen.sort(), Object.keys(STATUS).sort());
  });

  test(`${v.label}: 스킬 헤더와 저하 알림 (V1.8, D9)`, () => {
    const r = render(v);
    const level = v.opts.level;
    for (const s of SKILLS) {
      const c = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
      const hasGroups = (GROUP_COUNT[s] ?? 0) > 0;
      const expectNotice = level === 'L0' ? (hasGroups ? 'L0' : undefined) : level === 'L1' && PARALLEL_SKILLS.includes(s) ? 'L1' : undefined;
      assert.equal(r.notices[s], expectNotice, s);
      assert.equal(c.split('[알림] 이 설치는 능력 수준').length - 1, expectNotice ? 1 : 0, s);
      assert.equal(c.includes('> **실행 전 안내**'), hasGroups, s);
      if (!hasGroups) assert.equal(c, substituted(v, s), `${s}: 그룹 없는 스킬은 변수 치환 외에 같아야 한다`);
      const noModel = v.opts.host.childModelOptions && level !== 'L0' && !v.opts.model;
      assert.equal(c.includes('기본 모델로 실행된다'), noModel && hasGroups, s);
      if (hasGroups) {
        // 스킬 헤더는 첫 H1 바로 다음
        assert.match(c, /^# [^\n]+\n\n> \*\*실행 전 안내\*\*/m);
      }
    }
  });

  test(`${v.label}: 리서치 사전 점검은 needs 블록 3개 앞에만 (V1.9, D10)`, () => {
    const r = render(v);
    const found: string[] = [];
    let total = 0;
    for (const s of SKILLS) {
      const c = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
      for (const m of c.matchAll(/\*\*리서치 사전 점검\*\*[^\n]*\n\n(?:- [^\n]*\n)+\n<!-- ns-invoke group=(\S+) /g)) found.push(m[1]!);
      total += c.split('**리서치 사전 점검**').length - 1;
    }
    assert.equal(total, 3);
    assert.deepEqual(found.sort(), RESEARCH_GROUPS);
  });

  test(`${v.label}: 블록 밖 텍스트는 변수 치환 외에 바뀌지 않는다 (V4.6)`, () => {
    const r = render(v);
    for (const s of SKILLS) {
      let rendered = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
      rendered = rendered.replace(/\n> \*\*실행 전 안내\*\*[^\n]*\n(?:>[^\n]*\n)*/, '');
      rendered = rendered.replace(/(?:\*\*리서치 사전 점검\*\*[^\n]*\n\n(?:- [^\n]*\n)+\n)?<!-- ns-invoke [\s\S]*?<!-- \/ns-invoke -->\n/g, '@@BLOCK@@\n');
      let original = substituted(v, s);
      const found = findInvokeBlocks(original);
      for (let i = found.length - 1; i >= 0; i--) {
        original = original.slice(0, found[i]!.start) + '@@BLOCK@@\n' + original.slice(found[i]!.end);
      }
      assert.equal(rendered, original, s);
    }
  });
}

test('트리 구조: testhost (스텁, 별칭 명령 2개, 에이전트 등록 없음) (V1, V4.1 모양)', () => {
  const r = render(variants.find((v) => v.label === 'testhost L2')!);
  const paths = [...r.tree.keys()];
  assert.equal(paths.filter((p) => /^\.novel-studio\/agents\/[a-z-]+\.md$/.test(p)).length, N_AGENTS);
  assert.equal(paths.filter((p) => /^\.novel-studio\/skills\/[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
  assert.equal(paths.filter((p) => /^\.novel-studio\/skills\/[a-z-]+\/references\//.test(p)).length, N_REFS);
  assert.deepEqual(
    paths.filter((p) => p.startsWith('.novel-studio/protocol/')),
    ['blackboard.md', 'capabilities.md', 'capability-levels.md', 'invocation.md', 'research-fallback.md'].map((f) => `.novel-studio/protocol/${f}`),
  );
  assert.equal(paths.filter((p) => /^\.testhost\/skills\/ns-[a-z-]+\/SKILL\.md$/.test(p)).length, N_SKILLS);
  assert.deepEqual(paths.filter((p) => p.startsWith('.testhost/commands/')), ['.testhost/commands/ns-lint.md', '.testhost/commands/ns-revise.md']);
  assert.deepEqual(paths.filter((p) => !p.startsWith('.')), ['AGENTS.md', 'WRITING_RULES.md']);
  assert.equal(r.tree.get('AGENTS.md')!.kind, 'block');
  assert.equal(r.tree.get('WRITING_RULES.md')!.kind, 'seed');
  assert.ok(!paths.includes('.novel-studio/install.json'));
  assert.equal(paths.length, N_AGENTS + N_SKILLS + N_REFS + 5 + N_SKILLS + 2 + 2);
});

test('트리 구조: testproc (명령 파일 12개, 스킬 이름은 명령이 아님)', () => {
  const r = render(variants.find((v) => v.label === 'testproc L0')!);
  const cmds = [...r.tree.keys()].filter((p) => p.startsWith('.testproc/prompts/'));
  assert.equal(cmds.length, N_EXPOSED);
  for (const n of [...COMMANDS, ...ALIASES]) {
    assert.ok(r.tree.has(`.testproc/prompts/ns-${n}.md`), n);
  }
  const lint = r.tree.get('.testproc/prompts/ns-lint.md')!.content;
  assert.match(lint, /^---\ndescription: "`\/ns-polish`의 별칭"\n---\n/);
  assert.ok(lint.includes('`.novel-studio/skills/polish/SKILL.md`를 읽고 그 절차를 따른다.'));
  assert.ok(lint.includes('이 명령은 `/ns-polish`의 별칭이다.'));
  assert.ok(lint.includes('사용자가 명령 뒤에 준 인자: $ARGUMENTS'));
  const create = r.tree.get('.testproc/prompts/ns-create.md')!.content;
  assert.match(create, /^---\ndescription: "설정문서에 따라 에피소드를 순서대로 집필한다"\n---\n/);
  assert.ok(!create.includes('별칭'));
});

test('스텁: name은 ns-<name>, description은 원본 원문, 본문 경로와 인자 (D13)', () => {
  const r = render(variants.find((v) => v.label === 'testhost L2')!);
  for (const s of SKILLS) {
    const stub = r.tree.get(`.testhost/skills/ns-${s}/SKILL.md`)!.content;
    const core = fs.readFileSync(path.join(REPO_ROOT, 'core', 'skills', s, 'SKILL.md'), 'utf8');
    const descLine = core.split('\n').find((l) => l.startsWith('description: '))!;
    assert.ok(stub.startsWith(`---\nname: ns-${s}\n${descLine}\n---\n`), s);
    assert.ok(stub.includes(`\`.novel-studio/skills/${s}/SKILL.md\`를 읽고 그 절차를 따른다.`), s);
    assert.ok(stub.includes('사용자가 명령 뒤에 준 인자: $ARGUMENTS'), s);
    assert.ok(stub.includes('`ns-design-big`'), s);
    assert.ok(stub.endsWith('\n') && !stub.endsWith('\n\n'), s);
  }
});

test('복사 모드: 호스트 스킬은 렌더링 본문과 같고 name만 다르다 (D13)', () => {
  const r = render(variants.find((v) => v.label === 'testhost L2 copy')!);
  for (const s of SKILLS) {
    const body = r.tree.get(`.novel-studio/skills/${s}/SKILL.md`)!.content;
    const copy = r.tree.get(`.testhost/skills/ns-${s}/SKILL.md`)!.content;
    assert.equal(copy, body.replace(`\nname: ${s}\n`, `\nname: ns-${s}\n`), s);
  }
});

test('프로토콜 렌더링: LEVEL과 MCP 안내가 채워지고 유지보수자 주석이 없다 (V1.10)', () => {
  for (const label of ['testhost L0', 'testhost L2']) {
    const v = variants.find((x) => x.label === label)!;
    const r = render(v);
    const cl = r.tree.get('.novel-studio/protocol/capability-levels.md')!.content;
    assert.ok(cl.includes(`이 설치의 수준은 ${v.opts.level}이다.`), label);
    const rf = r.tree.get('.novel-studio/protocol/research-fallback.md')!.content;
    assert.ok(rf.includes('**웹 검색 MCP 서버 등록**'), label);
    assert.ok(!rf.includes('<!--'), label);
    const inv = r.tree.get('.novel-studio/protocol/invocation.md')!.content;
    assert.ok(inv.includes('| 이중 중괄호로 감싼 대문자 이름 | 설치 시점 | 렌더러 |'), label);
    assert.ok(inv.includes('[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/<role>.md를 읽고'), label);
  }
});

test('AGENTS.md 블록: 호스트 이름, 수준, 수준 안내, 호스트 안내(주석 제거, 변수 치환)', () => {
  const r = render(variants.find((v) => v.label === 'testhost L2')!);
  const a = r.tree.get('AGENTS.md')!.content;
  assert.ok(a.startsWith('<!-- novel-studio:begin -->\n') && a.endsWith('<!-- novel-studio:end -->\n'));
  assert.ok(a.includes('- 호스트: Test Host'));
  assert.ok(a.includes('- 능력 수준: L2 — 역할을 서브에이전트로 실행하고'));
  assert.ok(a.includes('- 테스트 호스트의 안내다. 하네스 루트는 `.novel-studio`다.'));
  assert.ok(!a.includes('이 주석은 렌더링 때 지워진다'));
});

test('install.json: 필드, lock·package와 일치, 파일 해시, 시각 없음 (D16)', () => {
  const lock = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'port', 'upstream.lock.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  const r = render(variants.find((v) => v.label === 'testproc L2 모델 지정')!);
  const ij = JSON.parse(r.installJson);
  assert.deepEqual(Object.keys(ij), ['files', 'fork', 'host', 'level', 'mode', 'model', 'schema', 'thinking', 'upstream']);
  assert.equal(ij.schema, 1);
  assert.equal(ij.host, 'testproc');
  assert.equal(ij.level, 'L2');
  assert.equal(ij.mode, 'stub');
  assert.equal(ij.model, 'm1');
  assert.equal(ij.thinking, 'high');
  assert.deepEqual(ij.upstream, { commit: lock.upstream.commit, version: lock.upstream.version });
  assert.deepEqual(ij.fork, { version: pkg.version });
  assert.deepEqual(Object.keys(ij.files), [...r.tree.keys()]);
  assert.equal(ij.files['AGENTS.md'].kind, 'block');
  assert.equal(ij.files['WRITING_RULES.md'].kind, 'seed');
  assert.match(ij.files['.novel-studio/agents/rule-checker.md'].sha256, /^[0-9a-f]{64}$/);
  assert.doesNotMatch(r.installJson, /20\d\d-\d\d-\d\d|T\d\d:\d\d/);
  const plain = JSON.parse(render(variants.find((v) => v.label === 'testhost L2')!).installJson);
  assert.ok(!('model' in plain) && !('thinking' in plain));
});

test('결정성: 같은 입력으로 두 번 렌더링하면 같다 (V1.12)', () => {
  const v = variants.find((x) => x.label === 'testproc L2 모델 지정')!;
  const a = renderTree(src, v.opts);
  const b = renderTree(src, v.opts);
  assert.equal(a.installJson, b.installJson);
  assert.deepEqual([...a.tree], [...b.tree]);
});
