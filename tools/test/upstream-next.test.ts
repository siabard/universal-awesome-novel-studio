// 원본 업데이트 리허설 (P4-T08, Phase 4 D31, D32, validation V6.2)
// 서브모듈을 임시 디렉토리로 로컬 복제하고(네트워크 없음) 시나리오의 바뀐 파일을 커밋한 뒤, 저장소의 변환 정의로
// runPort를 임시 core/에 돌린다. 각 변경이 원인 유형과 파일:줄로 보고되며 실패해야 한다.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { forbiddenTokens } from '../../port/forbidden-tokens.ts';
import { loadRepoConfig } from '../lib/port/config.ts';
import { LOCK_PATH, readLock } from '../lib/port/lock.ts';
import { runPort, type PortOutcome } from '../lib/port/run.ts';
import { UPSTREAM_PATH } from '../lib/upstream.ts';
import { FIXTURES, git, REPO_ROOT, tmpDir } from './helpers.ts';

const SCENARIOS = path.join(FIXTURES, 'upstream-next');
const ALL = ['overlay-drift', 'new-agent-call', 'new-plugin-root', 'new-skill'];

/**
 * 픽스처는 이 원본 커밋의 파일을 고쳐 만들었다. 서브모듈을 새 원본으로 옮기면(lock 커밋이 바뀌면) 픽스처가 낡으므로
 * 이 테스트들은 건너뛴다. 새 원본으로 픽스처를 다시 만든다 (docs/upstream-sync.md 3장, P4-T08 리허설)
 */
const FIXTURE_BASE = 'bb720652a3ef0aadebe731309a4bc8d21a686aa4';
const lockCommit = readLock(path.join(REPO_ROOT, LOCK_PATH))?.upstream.commit;
const skip = lockCommit === FIXTURE_BASE ? false : `픽스처 기준 원본 ${FIXTURE_BASE.slice(0, 7)}과 lock 커밋 ${lockCommit?.slice(0, 7)}이 다르다. tools/test/fixtures/upstream-next/를 새 원본으로 다시 만든다`;

function scenario(names: readonly string[], acceptFileChanges = false): { outcome: PortOutcome; root: string } {
  const root = tmpDir('ns-upstream-next-');
  const up = path.join(root, UPSTREAM_PATH);
  fs.mkdirSync(path.dirname(up), { recursive: true });
  git(root, 'clone', '-q', path.join(REPO_ROOT, UPSTREAM_PATH), up);
  for (const n of names) {
    const dir = path.join(SCENARIOS, n);
    for (const rel of fs.readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      const src = path.join(dir, rel);
      if (!fs.statSync(src).isFile() || rel === 'README.md') continue;
      if (rel === '_deleted.txt') {
        for (const d of fs.readFileSync(src, 'utf8').split('\n').filter(Boolean)) fs.rmSync(path.join(up, d));
        continue;
      }
      fs.mkdirSync(path.dirname(path.join(up, rel)), { recursive: true });
      fs.copyFileSync(src, path.join(up, rel));
    }
  }
  git(up, 'add', '-A');
  git(up, 'commit', '-q', '-m', `next: ${names.join(', ')}`);
  // 직전 포팅 결과(core/, lock)는 저장소의 것을 복사해 쓴다
  fs.cpSync(path.join(REPO_ROOT, 'core'), path.join(root, 'core'), { recursive: true });
  fs.mkdirSync(path.join(root, 'port'));
  fs.copyFileSync(path.join(REPO_ROOT, 'port', 'upstream.lock.json'), path.join(root, 'port', 'upstream.lock.json'));
  const c = loadRepoConfig(REPO_ROOT);
  const outcome = runPort({
    upstreamDir: up,
    upstreamPath: UPSTREAM_PATH,
    target: { outDir: path.join(root, 'core'), outLabel: 'core', lockFile: path.join(root, 'port', 'upstream.lock.json'), lockLabel: 'port/upstream.lock.json' },
    forkVersion: c.forkVersion,
    rules: c.rules,
    transforms: c.transforms,
    postchecks: c.postchecks,
    overlays: c.overlays,
    overlayErrors: c.overlayErrors,
    portedFromTokens: forbiddenTokens,
    registeredSkills: c.registeredSkills,
    acceptFileChanges,
    dryRun: false,
  });
  return { outcome, root };
}

/** 실패해도 core/와 lock은 그대로여야 한다 */
function unchanged(root: string): void {
  assert.equal(
    fs.readFileSync(path.join(root, 'port', 'upstream.lock.json'), 'utf8'),
    fs.readFileSync(path.join(REPO_ROOT, 'port', 'upstream.lock.json'), 'utf8'),
  );
  assert.equal(fs.readFileSync(path.join(root, 'core', 'PORTED_FROM.md'), 'utf8'), fs.readFileSync(path.join(REPO_ROOT, 'core', 'PORTED_FROM.md'), 'utf8'));
}

const OVERLAY_DRIFT = /^skills\/design-big\/SKILL\.md \[OV-03\] 원본 구간이 바뀌었다\. 앵커 "### Phase 2: 팀 구성"/;
const NEW_CALL = 'skills/polish/SKILL.md:426 [agent-call] 호출 지점 표에 없는 호출: story-analyst #2 (port/transforms/call-sites.ts)';
const NEW_ROOT = 'agents/rule-checker.md:8:13 [ns-root-links] 가리키는 파일이 없다: {{NS_ROOT}}/skills/polish/references/voice-rules.md';
const NEW_FILE = 'upstream/awesome-novel-studio/skills/inspect/SKILL.md: 원본에 새 파일이 있다 (직전 core/에 없음)';
const UNREGISTERED = /^upstream\/awesome-novel-studio\/skills\/inspect\/SKILL\.md: 스킬 inspect가 노출 명령으로 등록되어 있지 않다\./;

test('overlay-drift: 낡은 오버레이를 ID·해시·구간 diff와 함께 보고하고, 그 파일의 사후 검사 위반은 개수만 남긴다', { skip }, () => {
  const { outcome, root } = scenario(['overlay-drift']);
  assert.equal(outcome.ok, false);
  assert.equal(outcome.errors.length, 1, outcome.errors.join('\n---\n'));
  const e = outcome.errors[0]!;
  assert.match(e, OVERLAY_DRIFT);
  assert.match(e, /기대 sha256: 5039d9ecd5626b719bb9c91e6439a239663c05df3897165e1e2200d19e7aebd3/);
  assert.match(e, /실제 sha256: [0-9a-f]{64}/);
  assert.match(e, /구간 diff \(- 이전 원본 lock 커밋 bb72065, \+ 현재 원본\):/);
  assert.match(e, /\+ *리서치 결과 파일이 하나도 없으면 팀을 만들기 전에 사용자에게 알린다\./);
  assert.match(e, /port --accept OV-03/);
  assert.ok(outcome.warnings.some((w) => /^skills\/design-big\/SKILL\.md \[forbidden-tokens\] 앞 단계 실패로 이 파일의 사후 검사 위반 \d+건을 보고하지 않았다/.test(w)));
  unchanged(root);
});

test('new-agent-call: 호출 지점 표에 없는 새 호출을 파일:줄로 보고한다', { skip }, () => {
  const { outcome, root } = scenario(['new-agent-call']);
  assert.equal(outcome.ok, false);
  assert.deepEqual(outcome.errors, [NEW_CALL]);
  unchanged(root);
});

test('new-plugin-root: 새 경로 변수 참조는 {{NS_ROOT}}로 바뀌고, 가리키는 파일이 없으면 파일:줄로 보고한다', { skip }, () => {
  const { outcome, root } = scenario(['new-plugin-root']);
  assert.equal(outcome.ok, false);
  assert.deepEqual(outcome.errors, [NEW_ROOT]);
  unchanged(root);
});

test('new-skill: 원본 파일 목록 변화와 스킬 등록 누락을 보고한다. --accept-files로도 등록 누락은 넘어가지 않는다', { skip }, () => {
  const a = scenario(['new-skill']);
  assert.equal(a.outcome.ok, false);
  assert.equal(a.outcome.errors[0], NEW_FILE);
  assert.match(a.outcome.errors[1]!, /port --accept-files'로 받아들인다/);
  assert.match(a.outcome.errors[2]!, UNREGISTERED);
  assert.equal(a.outcome.errors.length, 3);
  unchanged(a.root);
  const b = scenario(['new-skill'], true);
  assert.equal(b.outcome.ok, false);
  assert.equal(b.outcome.errors.length, 1);
  assert.match(b.outcome.errors[0]!, UNREGISTERED);
});

test('combined: 네 원인을 한 번에 모두 보고한다', { skip }, () => {
  const { outcome, root } = scenario(ALL);
  assert.equal(outcome.ok, false);
  const e = outcome.errors;
  assert.ok(e.includes(NEW_FILE), e.join('\n'));
  assert.ok(e.some((x) => UNREGISTERED.test(x)));
  assert.ok(e.includes(NEW_CALL));
  assert.ok(e.some((x) => OVERLAY_DRIFT.test(x)));
  assert.ok(e.includes(NEW_ROOT));
  assert.equal(e.length, 6);
  unchanged(root);
});
