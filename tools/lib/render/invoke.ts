// ns-invoke 블록 하나를 수준별 실행 지시로 바꾼다 (Phase 3 D5 ~ D8, D10, D12, D23)
//
// 결과 모양:
//   [리서치 사전 점검 문단 + 빈 줄]                       (needs: [web.search]일 때만, D10)
//   <!-- ns-invoke group=<group> mode=<mode> level=<L> -->
//   그룹 머리와 1 ~ 2단계 (group-head.md)
//   3 ~ 4단계 (run-<L>.md: L0는 공통 조각, L1/L2는 호스트 조각)
//   5단계 (group-tail.md)
//   역할 항목들 (role.md 또는 호스트 role-<L>.md), 선언 순서
//   <!-- /ns-invoke -->
//
// 역할의 작업 지시 = 역할 정의 문단 + 빈 줄 + 프롬프트 본문(바이트 그대로) + 빈 줄 + 출력 지시 문단.

import type { InvokeBlock, InvokeRole } from '../invoke.ts';
import { fence, fillFragment, type Fragments } from './fragments.ts';
import type { HostConfig, Level } from './hosts.ts';
import type { InstallValues } from './placeholders.ts';

export class RenderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RenderError';
  }
}

/** 렌더러가 아는 needs 능력 ID (D10). 다른 ID는 렌더링 실패 */
export const SUPPORTED_NEEDS = ['web.search'] as const;

export interface InvokeContext {
  host: HostConfig;
  level: Level;
  frags: Fragments;
  install: InstallValues;
  /** 자식 프로세스 옵션 (childModelOptions 호스트, D23) */
  model?: string;
  thinking?: string;
}

/**
 * 상태 파일 기준 디렉토리 (D8): outputs를 선언 순서로 보아 처음 나오는 `_workspace/`
 * (경로 맨 앞이거나 앞에 `/`가 있는 것)까지. 예: `{WORK_DIR}/_workspace/`
 */
export function workspaceBase(block: InvokeBlock): string {
  for (const r of block.roles) {
    for (const o of r.outputs) {
      const m = /(^|\/)_workspace\//.exec(o);
      if (m) return o.slice(0, m.index + m[0].length);
    }
  }
  throw new RenderError(`${block.group}: outputs에 _workspace/ 경로가 없어 상태 파일 위치를 정할 수 없다 (D8)`);
}

export function statusFile(block: InvokeBlock): string {
  return `${workspaceBase(block)}_status/${block.group}.md`;
}

export function taskDir(block: InvokeBlock): string {
  return `${workspaceBase(block)}_tasks/${block.group}/`;
}

const code = (s: string) => `\`${s}\``;

/** 역할 정의 문단 (D12) */
export function roleDefinition(role: string, ctx: InvokeContext): string {
  return fillFragment(ctx.frags.get('role-definition.md'), { ...ctx.install, ROLE: role });
}

/** 출력 지시 문단 (D6, invocation.md 6장) */
export function outputParagraph(block: InvokeBlock, role: InvokeRole, ctx: InvokeContext): string {
  const list = (xs: readonly string[]) => xs.map((x) => `- ${x}`).join('\n');
  const parts = [fillFragment(ctx.frags.get('output.md'), { ...ctx.install, OUTPUT_LIST: list(role.outputs) })];
  if (role.reads && role.reads.length > 0) {
    parts.push(fillFragment(ctx.frags.get('reads.md'), { ...ctx.install, READS_LIST: list(role.reads) }));
  }
  if (role.outputs.some((o) => o.includes('/_replies/') || o.startsWith('_replies/'))) {
    parts.push(fillFragment(ctx.frags.get('replies.md'), { ...ctx.install, ROLE: role.role, GROUP: block.group }));
  }
  if (block.needs?.includes('web.search')) {
    const status = `${workspaceBase(block)}00_research/_status.md`;
    parts.push(fillFragment(ctx.frags.get('research-mode.md'), { ...ctx.install, RESEARCH_STATUS: status }));
  }
  return parts.join('\n');
}

/** prompt 역할이 받는 작업 지시 전체 (펜스 안 내용) */
export function taskText(block: InvokeBlock, role: InvokeRole, ctx: InvokeContext): string {
  if (role.prompt === undefined) throw new RenderError(`${block.group}/${role.role}: prompt가 없다`);
  return `${roleDefinition(role.role, ctx)}\n\n${role.prompt}\n\n${outputParagraph(block, role, ctx)}`;
}

function childArgs(ctx: InvokeContext): string {
  let s = '';
  if (ctx.model) s += ` --model ${ctx.model}`;
  if (ctx.thinking) s += ` --thinking ${ctx.thinking}`;
  return s;
}

function renderTask(block: InvokeBlock, role: InvokeRole, ctx: InvokeContext): string {
  if (role.brief !== undefined) {
    return fillFragment(ctx.frags.get('task-brief.md'), {
      ...ctx.install,
      ROLE_DEFINITION: fence(roleDefinition(role.role, ctx)),
      BRIEF: fence(role.brief),
      OUTPUT: fence(outputParagraph(block, role, ctx)),
    });
  }
  return fillFragment(ctx.frags.get('task-prompt.md'), { ...ctx.install, FENCE: fence(taskText(block, role, ctx)) });
}

function roleVars(block: InvokeBlock, role: InvokeRole, index: number, ctx: InvokeContext): Record<string, string> {
  const dir = taskDir(block);
  return {
    ...ctx.install,
    GROUP: block.group,
    ROLE: role.role,
    INDEX: String(index + 1),
    NOTE: role.note !== undefined ? ` (${role.note})` : '',
    OUTPUTS: role.outputs.map(code).join(', '),
    TASK_DIR: dir,
    TASK_FILE: `${dir}${role.role}.md`,
    LOG_FILE: `${dir}${role.role}.log`,
    EXIT_FILE: `${dir}${role.role}.exit`,
    CHILD_ARGS: childArgs(ctx),
  };
}

/** 블록 하나를 렌더링한다. 끝에 줄바꿈이 하나 있다 */
export function renderInvokeBlock(block: InvokeBlock, ctx: InvokeContext): string {
  const { level, frags } = ctx;
  for (const n of block.needs ?? []) {
    if (!(SUPPORTED_NEEDS as readonly string[]).includes(n)) {
      throw new RenderError(`${block.group}: 렌더러가 모르는 능력 ID: ${n} (D10)`);
    }
  }
  const lvMode = `${level}-${block.mode}`;
  const vars: Record<string, string> = {
    ...ctx.install,
    GROUP: block.group,
    MODE: block.mode,
    ROLE_COUNT: String(block.roles.length),
    ROLE_NAMES: block.roles.map((r) => code(r.role)).join(', '),
    STATUS_FILE: statusFile(block),
    TASK_DIR: taskDir(block),
    CHILD_ARGS: childArgs(ctx),
    MODE_NOTE: '',
    EXEC_LINES: '',
  };
  if (block.mode === 'parallel') {
    const note = frags.find(`mode-note-${lvMode}.md`);
    if (note) vars['MODE_NOTE'] = fillFragment(note, vars);
  }
  const exec = frags.find(`exec-${lvMode}.md`, `exec-${level}.md`);
  if (exec) {
    vars['EXEC_LINES'] = block.roles.map((r, i) => fillFragment(exec, roleVars(block, r, i, ctx))).join('\n');
  }

  const run = frags.find(`run-${lvMode}.md`, `run-${level}.md`);
  if (!run) {
    const hostDir = frags.dirs[0]?.display ?? `hosts/${ctx.host.id}/render`;
    throw new RenderError(`${ctx.host.id}: 능력 수준 ${level}의 렌더 조각이 없다: ${hostDir}/run-${level}.md`);
  }
  const roleFrag = frags.get(`role-${level}.md`, 'role.md');
  const roles = block.roles.map((r, i) =>
    fillFragment(roleFrag, { ...roleVars(block, r, i, ctx), TASK: renderTask(block, r, ctx) }),
  );

  const body = [
    `<!-- ns-invoke group=${block.group} mode=${block.mode} level=${level} -->`,
    fillFragment(frags.get('group-head.md'), vars),
    fillFragment(run, vars),
    fillFragment(frags.get('group-tail.md'), vars),
    '',
    roles.join('\n\n'),
    '<!-- /ns-invoke -->',
  ].join('\n');

  const pre = block.needs?.includes('web.search')
    ? `${fillFragment(frags.get('research-precheck.md'), ctx.install)}\n\n`
    : '';
  return `${pre}${body}\n`;
}
