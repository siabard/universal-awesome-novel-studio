// 오버레이 엔진 테스트 (P2-T04, plan 5.5, validation V5)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { main } from '../ns.ts';
import { bufferOutput } from '../lib/cli.ts';
import { diffLines, formatDiff } from '../lib/port/diff.ts';
import { readLock } from '../lib/port/lock.ts';
import { listAllFiles } from '../lib/port/output.ts';
import { applyOverlays, loadOverlays, parseOverlay, replaceHash } from '../lib/port/overlay.ts';
import { PORTED_FROM, sha256 } from '../lib/port/ported-from.ts';
import { runPort, type PortOptions } from '../lib/port/run.ts';
import { findBlock, findSection, scanHeadings, SectionError } from '../lib/port/sections.ts';
import type { Rule } from '../lib/port/types.ts';
import { UPSTREAM_PATH } from '../lib/upstream.ts';
import { git, makeRoot, REPO_ROOT, writeFiles } from './helpers.ts';

const DEMO = [
  '---',
  'name: demo',
  'description: "demo"',
  '---',
  '',
  '# Demo',
  '',
  '## A 절',
  '',
  'a 내용',
  '',
  '```',
  '# 가짜 제목',
  '## 가짜 둘째',
  '```',
  '',
  '### A-1',
  '',
  'a-1 내용',
  '',
  '## B 절',
  '',
  'b 내용',
  '시작 줄',
  '가운데',
  '끝 줄',
  'b 뒤',
  '',
  '# 끝 장',
  '',
  '마지막',
  '',
].join('\n');

const slice = (content: string, r: { start: number; end: number }) => content.slice(r.start, r.end);

// --- 섹션 추출 ---

test('findSection: 같은 수준의 다음 제목에서 끝나고 끝 빈 줄은 빠진다', () => {
  const r = findSection(DEMO, '## B 절');
  assert.equal(slice(DEMO, r), '## B 절\n\nb 내용\n시작 줄\n가운데\n끝 줄\nb 뒤\n');
  assert.equal(r.line, 21);
  assert.equal(r.level, 2);
});

test('findSection: 하위 제목은 구간에 포함하고, 펜스 안의 가짜 제목은 구간을 끊지 않는다', () => {
  const r = findSection(DEMO, '## A 절');
  const text = slice(DEMO, r);
  assert.ok(text.includes('# 가짜 제목'));
  assert.ok(text.includes('### A-1\n\na-1 내용\n'));
  assert.ok(text.endsWith('a-1 내용\n'));
});

test('findSection: 상위 수준 제목에서 끝나고, 파일 끝까지 가는 구간도 찾는다', () => {
  assert.ok(slice(DEMO, findSection(DEMO, '### A-1')).endsWith('a-1 내용\n'));
  assert.equal(slice(DEMO, findSection(DEMO, '# 끝 장')), '# 끝 장\n\n마지막\n');
  // 파일 끝에 줄바꿈이 없을 때
  const noNl = '# T\n\n## X\n\nx';
  assert.equal(slice(noNl, findSection(noNl, '## X')), '## X\n\nx');
});

test('findSection: 앵커가 0번 또는 2번 이상이면 실패, 펜스 안 제목은 앵커가 아니다', () => {
  assert.throws(() => findSection(DEMO, '## 없는 절'), SectionError);
  assert.throws(() => findSection(DEMO, '# 가짜 제목'), /없다/);
  assert.throws(() => findSection('## X\n\n## X\n', '## X'), /2번/);
});

test('scanHeadings: 물결표 펜스, 긴 펜스, 들여쓴 펜스를 안다', () => {
  const src = ['~~~', '# a', '~~~', '````', '```', '# b', '```', '````', '- 목록', '  ```', '  # c', '  ```', '## 진짜', '#없음', ''].join('\n');
  assert.deepEqual(scanHeadings(src).map((h) => h.line), ['## 진짜']);
});

test('findBlock: 정상, 시작·끝 줄 없음, 중복, 순서 뒤바뀜', () => {
  const sec = findSection(DEMO, '## B 절');
  assert.equal(slice(DEMO, findBlock(DEMO, sec, '시작 줄', '끝 줄')), '시작 줄\n가운데\n끝 줄\n');
  assert.equal(findBlock(DEMO, sec, '시작 줄', '끝 줄').line, 24);
  assert.throws(() => findBlock(DEMO, sec, '없는 줄', '끝 줄'), /block_start/);
  assert.throws(() => findBlock(DEMO, sec, '시작 줄', '없는 줄'), /block_end/);
  assert.throws(() => findBlock(DEMO, sec, '끝 줄', '시작 줄'), /앞에/);
  // 구간 밖의 줄은 찾지 않는다
  assert.throws(() => findBlock(DEMO, sec, 'a 내용', '끝 줄'), /block_start/);
  const dup = '## X\n\n시작\n시작\n끝\n';
  assert.throws(() => findBlock(dup, findSection(dup, '## X'), '시작', '끝'), /2번/);
});

test('V5.2: 실제 design-big에서 펜스 안의 가짜 제목은 구간을 끊지 않는다', () => {
  const src = fs.readFileSync(path.join(REPO_ROOT, 'core/skills/design-big/SKILL.md'), 'utf8');
  // Phase 5의 novel-config.md 초안 펜스 안에 `# novel-config.md`, `## 설정문서 매핑` 같은 줄이 있다
  const phase5 = slice(src, findSection(src, '### Phase 5: novel-config.md 초안 자동 생성'));
  assert.ok(phase5.includes('\n# novel-config.md (자동 생성 초안'), '펜스 안 가짜 제목이 구간 안에 남아야 한다');
  assert.ok(phase5.includes('## 수치 교차검증 정본 우선순위'));
  assert.ok(!phase5.includes('### 큰 설계 완료 시 작은 설계 안내'));
  // 완료 안내 펜스 안의 `## 큰 설계가 완료되었습니다.`도 마찬가지다
  const guide = slice(src, findSection(src, '### 큰 설계 완료 시 작은 설계 안내'));
  assert.ok(guide.includes('## 큰 설계가 완료되었습니다.'));
  assert.ok(!guide.includes('## 에러 핸들링'));
  // 데이터 흐름 구간은 다음 ## 제목 직전에서 끝난다
  const flow = slice(src, findSection(src, '## 데이터 흐름'));
  assert.ok(flow.trimEnd().endsWith('```') && !flow.includes('## 테스트 시나리오'));
  assert.throws(() => findSection(src, '# novel-config.md (자동 생성 초안 — 검토 후 수정 가능)'), /없다/);
});

// --- diff ---

test('diffLines/formatDiff: 바뀐 줄과 앞뒤 문맥', () => {
  const d = diffLines('a\nb\nc\nd\ne\nf\ng\n', 'a\nb\nc\nX\ne\nf\ng\n');
  assert.deepEqual(formatDiff(d, 1), ['  ...', '  c', '- d', '+ X', '  e', '  ...']);
  assert.deepEqual(formatDiff(diffLines('a\n', 'a\n')), []);
  assert.deepEqual(diffLines('', 'a\n'), [{ kind: '+', text: 'a' }]);
});

// --- 오버레이 파일 ---

const H = (s: string) => sha256(s);
const B_SECTION = '## B 절\n\nb 내용\n시작 줄\n가운데\n끝 줄\nb 뒤\n';
const BLOCK = '시작 줄\n가운데\n끝 줄\n';

function ovFile(fields: Record<string, string>, body: string): string {
  const fm = Object.entries(fields).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return ['---', ...fm, '---', '', body].join('\n');
}

const headingOv = (sha = H(B_SECTION), body = '## B 절\n\n새 b 내용\n') =>
  ovFile(
    { id: 'OV-01', target: 'skills/demo/SKILL.md', anchor: '## B 절', upstream_sha256: sha, reason: '시험', task: 'P2-T04' },
    body,
  );
const blockOv = (sha = H(BLOCK)) =>
  ovFile(
    {
      id: 'OV-02',
      target: 'skills/demo/SKILL.md',
      anchor: '## B 절',
      block_start: '시작 줄',
      block_end: '끝 줄',
      upstream_sha256: sha,
      reason: '블록 시험',
      task: 'P2-T04',
    },
    '바뀐 블록\n\n\n',
  );

test('parseOverlay: 형식 오류를 모두 보고한다', () => {
  const bad = ovFile({ id: 'X-1', target: 't', anchor: '앵커 아님', upstream_sha256: 'abc', reason: '', task: 'T1', extra: 'x' }, '');
  const msgs = parseOverlay(bad, 'port/overlays/t/X-1.md').errors.map((e) => e.message).join('\n');
  for (const want of ['모르는 키: extra', 'id 형식', 'task 형식', 'upstream_sha256', 'reason이 비어', 'anchor는 ATX', '본문이 비어']) {
    assert.ok(msgs.includes(want), want);
  }
  const noBlockEnd = parseOverlay(
    ovFile({ id: 'OV-09', target: 't', anchor: '## A', block_start: 'x', upstream_sha256: '0'.repeat(64), reason: 'r', task: 'P2-T04' }, 'b'),
    'p/OV-09.md',
  );
  assert.match(noBlockEnd.errors.map((e) => e.message).join('\n'), /함께/);
  const wrongName = parseOverlay(headingOv(), 'port/overlays/x/OV-99.md');
  assert.match(wrongName.errors[0]!.message, /파일 이름/);
  const wrongLevel = parseOverlay(headingOv(H(B_SECTION), '### B 절\n'), 'p/OV-01.md');
  assert.match(wrongLevel.errors[0]!.message, /같은 수준/);
});

test('parseOverlay: 본문은 앞쪽 빈 줄을 버리고 끝 줄바꿈을 1개로 맞춘다', () => {
  const r = parseOverlay(blockOv(), 'port/overlays/skills-demo/OV-02.md');
  assert.deepEqual(r.errors, []);
  assert.equal(r.overlay!.body, '바뀐 블록\n');
});

test('replaceHash: upstream_sha256 값만 바꾼다', () => {
  const src = headingOv('0'.repeat(64));
  const out = replaceHash(src, 'f'.repeat(64));
  assert.equal(out, src.replace('0'.repeat(64), 'f'.repeat(64)));
  const bare = '---\nid: OV-01\nupstream_sha256: ' + '0'.repeat(64) + '\n---\nx\n';
  assert.equal(replaceHash(bare, 'a'.repeat(64)), bare.replace('0'.repeat(64), 'a'.repeat(64)));
});

test('applyOverlays: 제목·블록 오버레이를 뒤에서부터 적용하고, 겹치면 실패한다', () => {
  const ov1 = parseOverlay(headingOv(), 'p/OV-01.md').overlay!;
  const ov2 = parseOverlay(blockOv(), 'p/OV-02.md').overlay!;
  const files = [{ path: 'skills/demo/SKILL.md', content: DEMO }];
  const originals = new Map([['skills/demo/SKILL.md', DEMO]]);

  const one = applyOverlays({ files, originals, overlays: [ov2] });
  assert.deepEqual(one.errors, []);
  assert.ok(one.files[0]!.content.includes('b 내용\n바뀐 블록\nb 뒤\n\n# 끝 장'));
  assert.deepEqual(Object.keys(one.records), ['OV-02']);
  assert.equal(one.records['OV-02']!.sha256, H(BLOCK));

  const head = applyOverlays({ files, originals, overlays: [ov1] });
  assert.ok(head.files[0]!.content.includes('a-1 내용\n\n## B 절\n\n새 b 내용\n\n# 끝 장'));

  const both = applyOverlays({ files, originals, overlays: [ov1, ov2] });
  assert.match(both.errors.map((e) => e.message).join('\n'), /겹친다/);
  assert.equal(both.files[0]!.content, DEMO);
});

test('applyOverlays: 해시는 원본 구간으로 확인하고 교체는 변환된 내용에 한다', () => {
  const ov = parseOverlay(blockOv(), 'p/OV-02.md').overlay!;
  const transformed = DEMO.replace('b 내용', 'B 내용(규칙 적용)');
  const r = applyOverlays({
    files: [{ path: 'skills/demo/SKILL.md', content: transformed }],
    originals: new Map([['skills/demo/SKILL.md', DEMO]]),
    overlays: [ov],
  });
  assert.deepEqual(r.errors, []);
  assert.ok(r.files[0]!.content.includes('B 내용(규칙 적용)\n바뀐 블록\n'));
  // 규칙이 앵커를 바꾸면 실패
  const renamed = applyOverlays({
    files: [{ path: 'skills/demo/SKILL.md', content: DEMO.replace('## B 절', '## B 절(바뀜)') }],
    originals: new Map([['skills/demo/SKILL.md', DEMO]]),
    overlays: [ov],
  });
  assert.match(renamed.errors[0]!.message, /변환된 내용에서 구간을 찾을 수 없다/);
});

test('loadOverlays: 경로 사전순, id 중복은 실패', () => {
  const { root } = makeRoot({ '.claude-plugin/plugin.json': '{"version":"1.0.0"}\n', 'skills/demo/SKILL.md': DEMO });
  writeFiles(root, {
    'port/overlays/b/OV-02.md': blockOv(),
    'port/overlays/a/OV-01.md': headingOv(),
    'port/overlays/c/OV-01.md': headingOv(),
  });
  const r = loadOverlays(root);
  assert.deepEqual(r.overlays.map((o) => o.file), ['port/overlays/a/OV-01.md', 'port/overlays/b/OV-02.md']);
  assert.match(r.errors[0]!.message, /중복/);
});

// --- port 통합 ---

function setup(overlay = blockOv()) {
  const { root, upstream, commit } = makeRoot({
    '.claude-plugin/plugin.json': '{"version":"1.0.0"}\n',
    'skills/demo/SKILL.md': DEMO,
    'agents/x.md': '---\nname: x\ndescription: "x"\n---\n\n# X\n',
  });
  writeFiles(root, { 'port/overlays/skills-demo/OV-02.md': overlay });
  const opts = (extra: Partial<PortOptions> = {}): PortOptions => {
    const { overlays, errors } = loadOverlays(root);
    return {
      upstreamDir: upstream,
      upstreamPath: UPSTREAM_PATH,
      target: {
        outDir: path.join(root, 'core'),
        outLabel: 'core',
        lockFile: path.join(root, 'port', 'upstream.lock.json'),
        lockLabel: 'port/upstream.lock.json',
      },
      forkVersion: '0.0.0',
      rules: [],
      postchecks: [],
      overlays,
      overlayErrors: errors,
      dryRun: false,
      ...extra,
    };
  };
  return { root, upstream, commit, opts };
}

function snapshot(root: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rel of listAllFiles(path.join(root, 'core'))) out[rel] = fs.readFileSync(path.join(root, 'core', rel), 'utf8');
  out['lock'] = fs.readFileSync(path.join(root, 'port', 'upstream.lock.json'), 'utf8');
  return out;
}

/** 원본 파일을 고치고 커밋한다 (서브모듈 작업 트리를 깨끗하게 유지) */
function editUpstream(upstream: string, rel: string, from: string, to: string): void {
  const p = path.join(upstream, rel);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(from, to));
  git(upstream, 'commit', '-q', '-am', 'edit');
}

test('port: 오버레이를 적용하고 lock과 PORTED_FROM.md에 기록한다 (결정적)', () => {
  const { root, opts } = setup();
  const r = runPort(opts());
  assert.equal(r.ok, true, r.errors.join('\n'));
  const out = fs.readFileSync(path.join(root, 'core/skills/demo/SKILL.md'), 'utf8');
  assert.ok(out.includes('b 내용\n바뀐 블록\nb 뒤\n'));
  const lock = readLock(path.join(root, 'port/upstream.lock.json'))!;
  assert.deepEqual(lock.overlays, {
    'OV-02': { anchor: '## B 절', blockEnd: '끝 줄', blockStart: '시작 줄', sha256: H(BLOCK), target: 'skills/demo/SKILL.md', task: 'P2-T04' },
  });
  const pf = fs.readFileSync(path.join(root, 'core', PORTED_FROM), 'utf8');
  assert.ok(pf.includes(`| \`OV-02\` | \`skills/demo/SKILL.md\` | 블록 원본 24 ~ 26행 | P2-T04 | \`${H(BLOCK)}\` | 블록 시험 |`), pf);
  assert.ok(!pf.includes('시작 줄'), 'PORTED_FROM.md에 구간 원문을 옮기지 않는다');
  assert.ok(r.result!.stages.some((s) => s.stage === '오버레이' && s.summary === '1개 적용'));

  const first = snapshot(root);
  const again = runPort(opts());
  assert.equal(again.ok, true);
  assert.deepEqual(snapshot(root), first);
  assert.equal(runPort(opts({ dryRun: true })).ok, true);
});

test('V5.3: 원본 구간이 바뀌면 port가 실패하고 ID·대상·앵커·해시·diff를 보이며 core/와 lock을 바꾸지 않는다', () => {
  const { root, upstream, opts } = setup();
  assert.equal(runPort(opts()).ok, true);
  const before = snapshot(root);
  editUpstream(upstream, 'skills/demo/SKILL.md', '가운데', '가운데 (원본 수정)');
  const r = runPort(opts());
  assert.equal(r.ok, false);
  const msg = r.errors.join('\n');
  for (const want of ['[OV-02]', 'skills/demo/SKILL.md', '## B 절', `기대 sha256: ${H(BLOCK)}`, '실제 sha256:', '- 가운데', '+ 가운데 (원본 수정)', '--accept OV-02']) {
    assert.ok(msg.includes(want), `${want}\n---\n${msg}`);
  }
  assert.deepEqual(snapshot(root), before);
});

test('V5.4: port --accept는 해시 줄만 바꾸고 이후 port가 성공한다', async () => {
  const { root, upstream, opts } = setup();
  writeFiles(root, { 'package.json': '{"version":"0.0.0"}\n' });
  assert.equal(runPort(opts()).ok, true);
  editUpstream(upstream, 'skills/demo/SKILL.md', '가운데', '가운데 (원본 수정)');
  const file = path.join(root, 'port/overlays/skills-demo/OV-02.md');
  const before = fs.readFileSync(file, 'utf8');

  const io = bufferOutput();
  assert.equal(await main(['port', '--accept', 'OV-02'], io, root), 0, io.stderr.join('\n'));
  const after = fs.readFileSync(file, 'utf8');
  const newHash = H('시작 줄\n가운데 (원본 수정)\n끝 줄\n');
  assert.equal(after, before.replace(H(BLOCK), newHash));
  assert.ok(io.stdout.some((l) => l.includes('+ 가운데 (원본 수정)')), io.stdout.join('\n'));
  assert.ok(io.stdout.some((l) => l.includes('lock 커밋')));

  const r = runPort(opts());
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.ok(r.warnings.some((w) => w.includes('오버레이 OV-02: 기록 변경')));

  // 이미 같으면 바꾸지 않는다
  const io2 = bufferOutput();
  assert.equal(await main(['port', '--accept', 'OV-02'], io2, root), 0);
  assert.equal(fs.readFileSync(file, 'utf8'), after);
  assert.match(io2.stdout.join('\n'), /이미/);
});

test('V5.4: --accept 사용법 오류는 종료 코드 2', async () => {
  const { root } = setup();
  const io = bufferOutput();
  assert.equal(await main(['port', '--accept', 'OV-77'], io, root), 2);
  assert.match(io.stderr.join('\n'), /오버레이가 없다/);
  assert.equal(await main(['port', '--accept', 'OV-02', '--dry-run'], bufferOutput(), root), 2);
  assert.equal(await main(['port', '--accept'], bufferOutput(), root), 2);
  assert.equal(await main(['port', '--accept-files', '--dry-run'], bufferOutput(), root), 2);
  assert.equal(await main(['port', '--accept-files', '--accept', 'OV-02'], bufferOutput(), root), 2);
});

test('오버레이 파일 오류와 없는 대상은 port 실패로 보고한다', () => {
  const { root, opts } = setup();
  writeFiles(root, {
    'port/overlays/x/OV-05.md': ovFile(
      { id: 'OV-05', target: 'skills/none/SKILL.md', anchor: '## X', upstream_sha256: '0'.repeat(64), reason: 'r', task: 'P2-T04' },
      '## X\n',
    ),
    'port/overlays/x/OV-06.md': '본문만\n',
  });
  const r = runPort(opts());
  assert.equal(r.ok, false);
  const msg = r.errors.join('\n');
  assert.match(msg, /대상 파일이 원본에 없다/);
  assert.match(msg, /frontmatter가 없다/);
});

test('규칙 적용 뒤 내용에 오버레이를 적용한다 (D10)', () => {
  const upper: Rule = {
    id: 'upper-b',
    description: 'b 내용 -> B 내용',
    apply: (f) => ({ content: f.content.replaceAll('b 내용', 'B 내용'), count: f.content.split('b 내용').length - 1 }),
  };
  const { root, opts } = setup();
  const r = runPort(opts({ rules: [upper] }));
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.ok(fs.readFileSync(path.join(root, 'core/skills/demo/SKILL.md'), 'utf8').includes('B 내용\n바뀐 블록\n'));
});

test('PORTED_FROM.md에 금지 토큰이 생기면 port가 실패한다', () => {
  const { opts } = setup(
    ovFile(
      { id: 'OV-02', target: 'skills/demo/SKILL.md', anchor: '## B 절', block_start: '시작 줄', block_end: '끝 줄', upstream_sha256: H(BLOCK), reason: 'TeamCreate 대체', task: 'P2-T04' },
      '바뀐 블록\n',
    ),
  );
  const r = runPort(opts({ portedFromTokens: [{ id: 'team-create', pattern: /TeamCreate/g, description: '' }] }));
  assert.equal(r.ok, false);
  assert.match(r.errors.join('\n'), /PORTED_FROM\.md:\d+:\d+ \[team-create\]/);
});
