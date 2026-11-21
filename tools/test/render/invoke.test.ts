// 블록 렌더링 레벨별 스냅샷과 단위 검사 (Phase 3 D5 ~ D8, D10, D12, D22, D23, roadmap P3-T01 DoD)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  outputParagraph,
  renderInvokeBlock,
  RenderError,
  roleDefinition,
  statusFile,
  taskDir,
  workspaceBase,
} from '../../lib/render/invoke.ts';
import { Fragments } from '../../lib/render/fragments.ts';
import type { Level } from '../../lib/render/hosts.ts';
import { fixtureBlock, matchSnapshot, testContext } from './helpers.ts';

const BLOCKS = ['a-parallel', 'b1-brief', 'b2-needs', 'reads', 'replies'] as const;
const LEVELS: Level[] = ['L0', 'L1', 'L2'];

function snapshotDoc(name: string, hostId: string, extra = {}): string {
  const block = fixtureBlock(name);
  const parts = [`# 스냅샷: ${name} (호스트 ${hostId})`, ''];
  for (const level of LEVELS) {
    parts.push(`## ${level}`, '', renderInvokeBlock(block, testContext(hostId, level, extra)));
  }
  return parts.join('\n');
}

for (const name of BLOCKS) {
  test(`스냅샷: ${name} L0/L1/L2 (testhost)`, () => {
    matchSnapshot(`${name}.testhost.md`, snapshotDoc(name, 'testhost'));
  });
}

test('스냅샷: a-parallel, replies L0/L1/L2 (testproc, 모델 지정)', () => {
  for (const name of ['a-parallel', 'replies']) {
    matchSnapshot(`${name}.testproc.md`, snapshotDoc(name, 'testproc', { model: 'test/model-1', thinking: 'high' }));
  }
});

test('자식 프로세스 명령: 모델이 있을 때만 --model/--thinking (D23)', () => {
  const block = fixtureBlock('a-parallel');
  const without = renderInvokeBlock(block, testContext('testproc', 'L2'));
  const withModel = renderInvokeBlock(block, testContext('testproc', 'L2', { model: 'm1', thinking: 'low' }));
  assert.doesNotMatch(without, /--model|--thinking/);
  assert.equal(withModel.match(/testcli -p --model m1 --thinking low @/g)?.length, 4);
  assert.equal(withModel.match(/\) &$/gm)?.length, 4);
  assert.match(withModel, /^ {3}wait$/m);
  for (const r of ['rule-checker', 'story-analyst', 'platform-optimizer', 'alive-enhancer']) {
    const dir = '{WORK_DIR}/_workspace/_tasks/fx-p1-ep{NNN}/';
    assert.ok(withModel.includes(`@${dir}${r}.md > ${dir}${r}.log 2>&1; echo $? > ${dir}${r}.exit`), r);
  }
});

test('상태 파일·작업 지시 디렉토리: 처음 나오는 _workspace/ 기준 (D8)', () => {
  assert.equal(statusFile(fixtureBlock('a-parallel')), '{WORK_DIR}/_workspace/_status/fx-p1-ep{NNN}.md');
  assert.equal(statusFile(fixtureBlock('b2-needs')), '_workspace/_status/fx-research.md');
  assert.equal(statusFile(fixtureBlock('replies')), '{REWRITE_WORK_DIR}/_workspace/_status/fx-p3-ep{NNN}.md');
  assert.equal(taskDir(fixtureBlock('reads')), '_workspace/_tasks/fx-plot/');
  // _workspace가 이름 일부일 뿐이면 기준이 아니다
  const b = fixtureBlock('reads');
  b.roles[0]!.outputs = ['my_workspace/x.md', 'a/_workspace/y.md'];
  assert.equal(workspaceBase(b), 'a/_workspace/');
  assert.throws(() => workspaceBase(fixtureBlock('bad-no-workspace')), RenderError);
  assert.throws(() => renderInvokeBlock(fixtureBlock('bad-no-workspace'), testContext('testhost', 'L0')), /상태 파일 위치/);
});

test('모르는 needs 능력 ID는 렌더링 실패 (D10)', () => {
  assert.throws(() => renderInvokeBlock(fixtureBlock('bad-needs'), testContext('testhost', 'L0')), /모르는 능력 ID: web\.fetch/);
});

test('리서치 사전 점검은 needs 블록 표지 주석 바로 앞에만 (D10)', () => {
  for (const name of BLOCKS) {
    const out = renderInvokeBlock(fixtureBlock(name), testContext('testhost', 'L2'));
    const has = out.startsWith('**리서치 사전 점검**');
    assert.equal(has, name === 'b2-needs', name);
    if (has) assert.match(out, /^\*\*리서치 사전 점검\*\*[^\n]*\n\n(?:- [^\n]*\n)+\n<!-- ns-invoke group=fx-research /);
    else assert.ok(out.startsWith('<!-- ns-invoke group='), name);
    assert.ok(out.endsWith('<!-- /ns-invoke -->\n'), name);
  }
});

test('출력 지시 문단: [읽을 파일]은 reads, [응답 파일]은 _replies/ 출력이 있을 때만 (D6)', () => {
  const ctx = testContext('testhost', 'L2');
  for (const name of BLOCKS) {
    const b = fixtureBlock(name);
    for (const r of b.roles) {
      const p = outputParagraph(b, r, ctx);
      assert.ok(p.startsWith('[출력] 이 작업의 결과는 아래 파일에 있어야 한다. 작업을 마치기 전에 모두 저장한다.\n'));
      assert.equal(p.includes('[읽을 파일]'), r.reads !== undefined, `${name}/${r.role}`);
      assert.equal(p.includes('[응답 파일]'), r.outputs.some((o) => o.includes('/_replies/')), `${name}/${r.role}`);
    }
  }
  const needs = fixtureBlock('b2-needs');
  assert.ok(outputParagraph(needs, needs.roles[0]!, ctx).endsWith('[리서치 모드] 작업을 시작하기 전에 _workspace/00_research/_status.md의 mode를 확인하고 .novel-studio/protocol/research-fallback.md 2장의 표와 5장의 규칙대로 진행한다. search-only이면 웹 조회 없이 검색 결과의 스니펫으로 진행한다(같은 문서 3.4).'));
  for (const name of BLOCKS.filter((n) => n !== 'b2-needs')) {
    const b = fixtureBlock(name);
    for (const r of b.roles) assert.ok(!outputParagraph(b, r, ctx).includes('[리서치 모드]'), name);
  }
  const rep = fixtureBlock('replies');
  assert.match(outputParagraph(rep, rep.roles[0]!, ctx), /"# quality-verifier 응답 \(fx-p3-ep\{NNN\}, attempt <N>\)"/);
});

test('역할 정의 문단은 모든 수준·호스트에서 같다 (D12)', () => {
  const expected = '[역할 정의] 작업을 시작하기 전에 .novel-studio/agents/rule-checker.md를 읽고, 이 작업이 끝날 때까지 그 지침을 따른다.';
  for (const host of ['testhost', 'testproc']) {
    for (const level of LEVELS) assert.equal(roleDefinition('rule-checker', testContext(host, level)), expected);
  }
});

test('펜스 길이: 본문 안 백틱보다 길다 (D5)', () => {
  const out = renderInvokeBlock(fixtureBlock('b1-brief'), testContext('testhost', 'L2'));
  assert.match(out, /^````text$/m);
  const a = renderInvokeBlock(fixtureBlock('a-parallel'), testContext('testhost', 'L2'));
  assert.doesNotMatch(a, /^````/m);
});

test('호스트 조각이 없는 수준은 렌더링 실패', () => {
  // generic 호스트처럼 L1/L2 조각이 없는 호스트: testhost 조각 대신 공통 조각만 쓰는 컨텍스트
  const ctx = testContext('testhost', 'L2');
  const commonOnly = { ...ctx, frags: new Fragments([ctx.frags.dirs[1]!]) };
  assert.throws(() => renderInvokeBlock(fixtureBlock('a-parallel'), commonOnly), /능력 수준 L2의 렌더 조각이 없다/);
});
