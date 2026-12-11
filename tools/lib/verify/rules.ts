// ns verify-project 검사 규칙 (P4-T03, Phase 4 D10 ~ D17)
//
// 규칙의 정본은 이 파일이다. examples/mini-novel/expected.md 3장 표(ID, 대상 경로 패턴, U/P 열)와
// 6장 그룹 목록이 이 파일과 같은지 테스트가 대조한다. 규칙을 고치면 문서도 고친다.

import fs from 'node:fs';
import path from 'node:path';
import { parseNovelConfig, type NovelConfig } from './novel-config.ts';
import {
  openItems,
  parsePlan,
  parseReplyHeader,
  parseResearchStatus,
  parseSmellChanges,
  parseSmellDiagnosis,
  parseSmellPlan,
  parseStatusFile,
  parseVerdict,
  verdictInText,
  type ResearchStatus,
  type SmellEntry,
  type StatusFile,
} from './records.ts';

export type Profile = 'upstream' | 'ported';
export type VerifyStatus = 'PASS' | 'FAIL' | 'WARN' | 'N/A';

export interface RuleDef {
  id: string;
  title: string;
  /** expected.md 3장 "대상" 열의 경로 패턴 */
  targets: readonly string[];
  upstream: boolean;
  ported: boolean;
}

/** expected.md 3장 표와 같다 */
export const RULES: readonly RuleDef[] = [
  { id: 'V-S1', title: '제안서', targets: ['{T}_제안서.md'], upstream: true, ported: true },
  { id: 'V-S2', title: '큰 설계 3종', targets: ['{D}{T}_부트스트랩.md', '{D}{T}_캐릭터시트.md', '{D}{T}_플롯훅가이드.md'], upstream: true, ported: true },
  { id: 'V-S3', title: '작은 설계 (EP001 ~ EP025)', targets: ['{D}{T}_세부캐릭터시트_1~25화.md', '{D}{T}_세부플롯훅가이드_1~25화.md'], upstream: true, ported: true },
  {
    id: 'V-S4',
    title: '리서치 R1 ~ R8',
    targets: [
      '_workspace/00_research/R1_장르DNA.md',
      '_workspace/00_research/R2_플랫폼전략.md',
      '_workspace/00_research/R3_업계구조.md',
      '_workspace/00_research/R4_사건연표.md',
      '_workspace/00_research/R5_기존작분석.md',
      '_workspace/00_research/R6_갈등사례.md',
      '_workspace/00_research/R7_전문지식_1~25화.md',
      '_workspace/00_research/R8_사건상세_1~25화.md',
    ],
    upstream: true,
    ported: true,
  },
  { id: 'V-S5', title: '에피소드 원고', targets: ['{E}ep{NNN}.md'], upstream: true, ported: true },
  {
    id: 'V-S6',
    title: 'create 작업 파일',
    targets: [
      '{W}_workspace/01_episode-architect_blueprint_EP{NNN}.md',
      '{W}_workspace/02_continuity-bridge_report_EP{NNN}.md',
      '{W}_workspace/04_quality-verifier_verdict_EP{NNN}.md',
    ],
    upstream: true,
    ported: true,
  },
  {
    id: 'V-S7',
    title: 'polish 진단 보고서',
    targets: [
      '{W}_workspace/07_rule-checker_report_ep{NNN}.md',
      '{W}_workspace/07_story-analyst_report_ep{NNN}.md',
      '{W}_workspace/07_platform-optimizer_report_ep{NNN}.md',
      '{W}_workspace/07_alive-enhancer_report_ep{NNN}.md',
    ],
    upstream: true,
    ported: true,
  },
  { id: 'V-S8', title: '작업 기록 파일', targets: ['{W}create-plan.md', '{W}fix_plan.md', '{W}learnings.md', '{W}alive-tracker.md', '{W}.design-hashes'], upstream: true, ported: true },
  { id: 'V-C1', title: 'novel-config.md 형식', targets: ['novel-config.md'], upstream: true, ported: true },
  { id: 'V-C2', title: '필수 필드', targets: ['novel-config.md'], upstream: true, ported: true },
  { id: 'V-C3', title: '플랫폼', targets: ['novel-config.md'], upstream: true, ported: true },
  { id: 'V-C4', title: 'EP 범위', targets: ['novel-config.md'], upstream: true, ported: true },
  { id: 'V-C5', title: '집필 규칙 파일', targets: ['WRITING_RULES.md'], upstream: false, ported: true },
  { id: 'V-E1', title: '화수', targets: ['{E}ep{NNN}.md'], upstream: true, ported: true },
  { id: 'V-J1', title: 'create 진행 기록', targets: ['{W}create-plan.md'], upstream: true, ported: true },
  { id: 'V-J2', title: 'create 판정', targets: ['{W}_workspace/04_quality-verifier_verdict_EP{NNN}.md'], upstream: true, ported: true },
  { id: 'V-J3', title: 'polish 진행 기록', targets: ['{W}fix_plan.md'], upstream: true, ported: true },
  { id: 'V-J4', title: 'polish 판정', targets: ['{W}_workspace/_replies/polish-p3-ep{NNN}/revision-reviewer.md', '{W}fix_plan.md'], upstream: true, ported: true },
  { id: 'V-B1', title: '상태 파일 형식', targets: ['_workspace/_status/*.md', '{W}_workspace/_status/*.md'], upstream: false, ported: true },
  { id: 'V-B2', title: '그룹 완료', targets: ['_workspace/_status/*.md', '{W}_workspace/_status/*.md'], upstream: false, ported: true },
  {
    id: 'V-B3',
    title: '응답 파일',
    targets: [
      '{W}_workspace/_replies/create-p2-ep{NNN}/episode-creator.md',
      '{W}_workspace/_replies/polish-p2-ep{NNN}/revision-executor.md',
      '{W}_workspace/_replies/polish-p3-ep{NNN}/revision-reviewer.md',
    ],
    upstream: false,
    ported: true,
  },
  { id: 'V-B4', title: '리서치 모드 기록', targets: ['_workspace/00_research/_status.md'], upstream: false, ported: true },
  { id: 'V-X1', title: 'smell 진행 기록', targets: ['{W}_workspace/smell/smell_plan.md'], upstream: false, ported: true },
  { id: 'V-X2', title: 'smell 진단 보고서', targets: ['{W}_workspace/smell/ep{NNN}/diagnosis-{A}.md'], upstream: false, ported: true },
  {
    id: 'V-X3',
    title: 'smell 교정 산출물',
    targets: [
      '{W}_workspace/smell/backup/ep{NNN}.r{K}.md',
      '{W}_workspace/smell/ep{NNN}/changes-{A}.md',
      '{W}_workspace/_replies/smell-rewrite-ep{NNN}/smell-rewriter.md',
      '{W}_workspace/_status/smell-detect-ep{NNN}.md',
      '{W}_workspace/_status/smell-rewrite-ep{NNN}.md',
    ],
    upstream: false,
    ported: true,
  },
];

/** 원본 허용 플랫폼 (core/skills/create/SKILL.md Step 0.5) */
export const PLATFORMS = ['문피아', '네이버시리즈', '카카오페이지', '리디', '조아라', '노벨피아'] as const;
export const GOLDEN_PLATFORM = '문피아';

/** create Step 0 필수 필드 게이트 */
const REQUIRED_PROJECT = ['target_platform', 'episode_dir', 'work_dir', 'design_dir'] as const;
const REQUIRED_COMMON = ['bootstrap', 'character_core', 'character_detail'] as const;

export interface GoldenGroup {
  skill: string;
  /** 상태 파일 이름 (실행 시점 변수 {NNN} 외에는 채운 값) */
  group: string;
  base: 'root' | 'work';
  roles: readonly string[];
  /** 응답 파일을 두는 역할 */
  replies: readonly string[];
  /** needs: [web.search] 그룹 (리서치 모드가 web·search-only·mcp일 때만 실행) */
  research: boolean;
}

/** expected.md 6장. 정본 ns-invoke 블록과 같은지 테스트가 대조한다 */
export const GOLDEN_GROUPS: readonly GoldenGroup[] = [
  { skill: 'propose', group: 'propose-research', base: 'root', roles: ['domain-researcher'], replies: [], research: true },
  { skill: 'propose', group: 'propose-proposals', base: 'root', roles: ['proposal-generator'], replies: [], research: false },
  { skill: 'design-big', group: 'design-big-research', base: 'root', roles: ['domain-researcher'], replies: [], research: true },
  { skill: 'design-big', group: 'design-big-concept', base: 'root', roles: ['concept-builder'], replies: [], research: false },
  { skill: 'design-big', group: 'design-big-character', base: 'root', roles: ['character-architect'], replies: [], research: false },
  { skill: 'design-big', group: 'design-big-plot', base: 'root', roles: ['plot-hook-engineer'], replies: [], research: false },
  { skill: 'design-small', group: 'design-small-research-1-25', base: 'root', roles: ['domain-researcher'], replies: [], research: true },
  { skill: 'design-small', group: 'design-small-character-1-25', base: 'root', roles: ['character-architect'], replies: [], research: false },
  { skill: 'design-small', group: 'design-small-plot-1-25', base: 'root', roles: ['plot-hook-engineer'], replies: [], research: false },
  { skill: 'create', group: 'create-p1-ep{NNN}', base: 'work', roles: ['episode-architect', 'continuity-bridge'], replies: [], research: false },
  { skill: 'create', group: 'create-p2-ep{NNN}', base: 'work', roles: ['episode-creator'], replies: ['episode-creator'], research: false },
  { skill: 'create', group: 'create-p3-ep{NNN}', base: 'work', roles: ['quality-verifier'], replies: [], research: false },
  { skill: 'polish', group: 'polish-p1-ep{NNN}', base: 'work', roles: ['rule-checker', 'story-analyst', 'platform-optimizer', 'alive-enhancer'], replies: [], research: false },
  { skill: 'polish', group: 'polish-p2-ep{NNN}', base: 'work', roles: ['revision-executor'], replies: ['revision-executor'], research: false },
  { skill: 'polish', group: 'polish-p3-ep{NNN}', base: 'work', roles: ['revision-reviewer'], replies: ['revision-reviewer'], research: false },
];

export interface VerifyOptions {
  dir: string;
  episodes: number;
  /** 생략하면 자동 판별 (D12) */
  profile?: Profile;
}

export interface VerifyItem {
  id: string;
  title: string;
  status: VerifyStatus;
  details: string[];
}

export interface VerifyReport {
  profile: Profile;
  profileAuto: boolean;
  episodes: number;
  items: VerifyItem[];
}

export const PORTED_MARKER = '.novel-studio/install.json';

export function detectProfile(dir: string): Profile {
  return fs.existsSync(path.join(dir, ...PORTED_MARKER.split('/'))) ? 'ported' : 'upstream';
}

const nnn = (n: number) => String(n).padStart(3, '0');

/** 경로 패턴을 채운다. 끝에 /가 있는 값 뒤의 /는 하나로 합친다 */
export function expand(pattern: string, vars: Readonly<Record<string, string>>): string {
  return pattern
    .replace(/\{([A-Z]+)\}/g, (w, k: string) => (Object.hasOwn(vars, k) ? vars[k]! : w))
    .replace(/\/{2,}/g, '/')
    .replace(/^\.\//, '');
}

function readIf(file: string): string | undefined {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'EISDIR' || code === 'ENOTDIR') return undefined;
    throw e;
  }
}

/** 검사 하나의 결과 모으기 */
class Item {
  readonly errors: string[] = [];
  readonly warnings: string[] = [];
  na?: string;
  readonly def: RuleDef;
  constructor(def: RuleDef) {
    this.def = def;
  }
  fail(msg: string): void {
    this.errors.push(msg);
  }
  warn(msg: string): void {
    this.warnings.push(msg);
  }
  result(): VerifyItem {
    const { id, title } = this.def;
    if (this.na !== undefined) return { id, title, status: 'N/A', details: [this.na] };
    if (this.errors.length > 0) return { id, title, status: 'FAIL', details: [...this.errors, ...this.warnings] };
    if (this.warnings.length > 0) return { id, title, status: 'WARN', details: [...this.warnings] };
    return { id, title, status: 'PASS', details: [] };
  }
}

export function verifyProject(opts: VerifyOptions): VerifyReport {
  const { dir, episodes } = opts;
  const profile = opts.profile ?? detectProfile(dir);
  const ported = profile === 'ported';
  const eps = Array.from({ length: episodes }, (_, i) => i + 1);
  const at = (rel: string) => path.join(dir, ...rel.split('/'));
  const read = (rel: string) => readIf(at(rel));
  const nonEmpty = (rel: string) => (read(rel) ?? '').trim() !== '';

  const items = new Map<string, Item>(RULES.map((r) => [r.id, new Item(r)]));
  const item = (id: string) => items.get(id)!;
  for (const r of RULES) if (!(ported ? r.ported : r.upstream)) item(r.id).na = `${profile} 프로필에서는 검사하지 않는다 (원본 하네스에 없는 기록)`;

  // novel-config.md -----------------------------------------------------------
  const configText = read('novel-config.md');
  let config: NovelConfig | undefined;
  if (configText === undefined) item('V-C1').fail('novel-config.md가 없다');
  else {
    config = parseNovelConfig(configText);
    for (const e of config.errors) item('V-C1').fail(`novel-config.md: ${e}`);
  }
  const p = config?.project ?? {};
  const vars: Record<string, string> = {
    T: p['name'] ?? '',
    D: p['design_dir'] ?? '',
    E: p['episode_dir'] ?? '',
    W: p['work_dir'] ?? '',
  };
  const varsMissing = ['name', 'design_dir', 'episode_dir', 'work_dir'].filter((k) => !p[k]);
  const needVars = (id: string, keys: readonly string[]): boolean => {
    const missing = keys.filter((k) => varsMissing.includes(k));
    if (missing.length === 0) return true;
    item(id).fail(`novel-config.md에서 project.${missing.join(', project.')}을(를) 읽지 못해 경로를 정할 수 없다`);
    return false;
  };
  const keyOf: Record<string, string> = { T: 'name', D: 'design_dir', E: 'episode_dir', W: 'work_dir' };
  const keysIn = (pattern: string) => [...pattern.matchAll(/\{([TDEW])\}/g)].map((m) => keyOf[m[1]!]!);

  // 리서치 상태 (ported)
  let research: ResearchStatus | undefined;
  const researchText = read('_workspace/00_research/_status.md');
  if (ported) {
    if (researchText === undefined) item('V-B4').fail('_workspace/00_research/_status.md가 없다 (research-fallback.md 4장)');
    else {
      const r = parseResearchStatus(researchText);
      if (typeof r === 'string') item('V-B4').fail(`_workspace/00_research/_status.md: ${r}`);
      else research = r;
    }
  }

  // V-S1 ~ V-S8: 파일 존재 ------------------------------------------------------
  for (const id of ['V-S1', 'V-S2', 'V-S3', 'V-S5', 'V-S6', 'V-S7', 'V-S8']) {
    const def = item(id).def;
    if (!needVars(id, [...new Set(def.targets.flatMap(keysIn))])) continue;
    for (const t of def.targets) {
      for (const n of t.includes('{NNN}') ? eps : [0]) {
        const rel = expand(t, { ...vars, NNN: nnn(n) });
        if (!nonEmpty(rel)) item(id).fail(`${rel}: 없거나 비어 있다`);
      }
    }
  }
  for (const t of item('V-S4').def.targets) {
    if (nonEmpty(t)) continue;
    const cat = /R\d+/.exec(path.basename(t))![0];
    const st = research?.categories.get(cat);
    if (ported && (research?.mode === 'skipped' || st === 'skipped')) item('V-S4').warn(`${t}: 없다 (리서치 ${cat} 생략: _status.md ${research?.mode === 'skipped' ? 'mode: skipped' : `${cat}: skipped`})`);
    else item('V-S4').fail(`${t}: 없거나 비어 있다`);
  }

  // V-C2 ~ V-C5 ---------------------------------------------------------------
  if (config) {
    const fileOf = (v: string) => v.replace(/#.*$/, '').trim();
    for (const k of REQUIRED_PROJECT) if (!p[k]) item('V-C2').fail(`project.${k}가 없거나 비어 있다`);
    for (const k of REQUIRED_COMMON) {
      const v = config.common.get(k);
      if (!v) item('V-C2').fail(`공통 문서 ${k}가 없다`);
      else if (!nonEmpty(fileOf(v))) item('V-C2').fail(`공통 문서 ${k}의 파일이 없다: ${fileOf(v)}`);
    }
    if (config.ranges.length === 0) item('V-C2').fail('EP 범위별 설정문서 표에 행이 없다');
    for (const r of config.ranges) {
      if (r.plot && !nonEmpty(fileOf(r.plot))) item('V-C2').fail(`novel-config.md:${r.line}: 플롯 가이드 파일이 없다: ${r.plot}`);
      if (!r.plot) item('V-C2').fail(`novel-config.md:${r.line}: 플롯 가이드 경로가 비어 있다`);
    }

    const platform = p['target_platform'];
    if (!platform) item('V-C3').fail('project.target_platform이 없다');
    else if (!(PLATFORMS as readonly string[]).includes(platform)) item('V-C3').fail(`허용되지 않는 플랫폼: ${platform} (허용: ${PLATFORMS.join(', ')})`);
    else if (platform !== GOLDEN_PLATFORM) item('V-C3').fail(`골든 시나리오의 플랫폼은 ${GOLDEN_PLATFORM}이다: ${platform}`);

    const sorted = [...config.ranges].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      const a = sorted[i - 1]!;
      const b = sorted[i]!;
      if (b.start <= a.end) item('V-C4').fail(`EP 범위가 겹친다: ${a.line}행 EP${nnn(a.start)}~EP${nnn(a.end)}, ${b.line}행 EP${nnn(b.start)}~EP${nnn(b.end)}`);
    }
    for (const n of eps) if (!sorted.some((r) => r.start <= n && n <= r.end)) item('V-C4').fail(`EP${nnn(n)}을 포함하는 EP 범위 행이 없다`);
    const first = sorted.find((r) => r.start <= 1 && 1 <= r.end);
    if (first) {
      for (const [label, v] of [['세부 플롯 가이드', first.detailPlot], ['세부 캐릭터 시트', first.detailChar]] as const) {
        if (!v) item('V-C4').fail(`novel-config.md:${first.line}: EP001을 포함하는 행에 ${label} 경로가 없다 (작은 설계 결과)`);
        else if (!nonEmpty(fileOf(v))) item('V-C4').fail(`novel-config.md:${first.line}: ${label} 파일이 없다: ${v}`);
      }
    }

    if (ported) {
      const wr = config.common.get('writing_rules');
      if (!wr) item('V-C5').fail('공통 문서 writing_rules가 없다');
      else if (fileOf(wr) !== 'WRITING_RULES.md') item('V-C5').fail(`writing_rules가 WRITING_RULES.md가 아니다: ${wr} (ADR-0007)`);
      if (!fs.existsSync(at('WRITING_RULES.md'))) item('V-C5').fail('WRITING_RULES.md가 없다');
    }
  } else {
    for (const id of ['V-C2', 'V-C3', 'V-C4', 'V-C5']) if (item(id).na === undefined) item(id).fail('novel-config.md를 읽을 수 없다 (V-C1)');
  }

  // V-E1 ----------------------------------------------------------------------
  if (needVars('V-E1', ['episode_dir'])) {
    const epDir = at(vars['E']!);
    const present = new Set(
      (fs.existsSync(epDir) ? fs.readdirSync(epDir) : []).flatMap((f) => {
        const m = /^ep(\d{3,4})\.md$/.exec(f);
        return m ? [Number(m[1])] : [];
      }),
    );
    for (const n of eps) if (!present.has(n)) item('V-E1').fail(`EP${nnn(n)}가 없다: ${expand('{E}ep{NNN}.md', { ...vars, NNN: nnn(n) })}`);
    const extra = [...present].filter((n) => n > episodes).sort((a, b) => a - b);
    if (extra.length > 0) item('V-E1').warn(`지정한 화수(${episodes})보다 많은 원고가 있다: ${extra.map((n) => `EP${nnn(n)}`).join(', ')}`);
  }

  // V-J1 ~ V-J4 ---------------------------------------------------------------
  const work = (rel: string) => expand(`{W}${rel}`, vars);
  if (needVars('V-J1', ['work_dir'])) {
    const text = read(work('create-plan.md'));
    if (text === undefined) item('V-J1').fail(`${work('create-plan.md')}가 없다`);
    else {
      const plan = parsePlan(text);
      for (const n of eps) {
        const e = plan.get(n);
        if (!e) item('V-J1').fail(`EP${nnn(n)} 항목이 없다`);
        else if (e.mark === '△') item('V-J1').warn(`EP${nnn(n)}: 부분통과 [△] (${work('create-plan.md')}:${e.line})`);
        else if (e.mark !== 'x') item('V-J1').fail(`EP${nnn(n)}: 미완료 [ ] (${work('create-plan.md')}:${e.line})`);
      }
    }
  }
  if (needVars('V-J2', ['work_dir'])) {
    for (const n of eps) {
      const rel = work(`_workspace/04_quality-verifier_verdict_EP${nnn(n)}.md`);
      const text = read(rel);
      const v = text === undefined ? undefined : parseVerdict(text);
      if (text === undefined) item('V-J2').fail(`${rel}가 없다`);
      else if (v === undefined) item('V-J2').fail(`${rel}: 판정(PASS/REWRITE)을 찾지 못했다`);
      else if (v !== 'PASS') item('V-J2').warn(`EP${nnn(n)}: 최종 판정 ${v} (${rel})`);
    }
  }
  const fixPlanText = needVars('V-J3', ['work_dir']) ? read(work('fix_plan.md')) : undefined;
  const fixPlan = fixPlanText === undefined ? undefined : parsePlan(fixPlanText);
  if (!varsMissing.includes('work_dir')) {
    if (fixPlanText === undefined) item('V-J3').fail(`${work('fix_plan.md')}가 없다`);
    else {
      for (const n of eps) {
        const e = fixPlan!.get(n);
        if (!e) item('V-J3').fail(`EP${nnn(n)} 항목이 없다`);
        else if (e.mark !== 'x') item('V-J3').fail(`EP${nnn(n)}: 완료 [x]가 아니다 ([${e.mark}], ${work('fix_plan.md')}:${e.line})`);
      }
      for (const l of openItems(fixPlanText)) item('V-J3').fail(`미완료 항목 [ ]: ${work('fix_plan.md')}:${l}`);
    }
  }
  if (needVars('V-J4', ['work_dir'])) {
    for (const n of eps) {
      let v: ReturnType<typeof parseVerdict>;
      let where: string;
      if (ported) {
        where = work(`_workspace/_replies/polish-p3-ep${nnn(n)}/revision-reviewer.md`);
        const text = read(where);
        if (text === undefined) {
          item('V-J4').fail(`${where}가 없다`);
          continue;
        }
        v = parseVerdict(text);
      } else {
        where = work('fix_plan.md');
        const e = fixPlan?.get(n);
        if (!e) {
          item('V-J4').fail(`EP${nnn(n)}: ${where}에 항목이 없다`);
          continue;
        }
        v = verdictInText(e.text);
        where = `${where}:${e.line}`;
      }
      if (v === undefined) item('V-J4').fail(`EP${nnn(n)}: 판정(PASS/REVISE)을 찾지 못했다 (${where})`);
      else if (v !== 'PASS') item('V-J4').warn(`EP${nnn(n)}: 최종 판정 ${v} (${where})`);
    }
  }

  // V-B1 ~ V-B3 (ported) ------------------------------------------------------
  if (ported) verifyBlackboard({ read, at, vars, eps, research, item, varsMissing });

  // V-X1 ~ V-X3 (ported, smell 확장) ------------------------------------------
  if (ported) verifySmell({ read, at, vars, item, varsMissing });

  return {
    profile,
    profileAuto: opts.profile === undefined,
    episodes,
    items: RULES.map((r) => item(r.id).result()),
  };
}

interface BlackboardInput {
  read: (rel: string) => string | undefined;
  at: (rel: string) => string;
  vars: Record<string, string>;
  eps: readonly number[];
  research: ResearchStatus | undefined;
  item: (id: string) => Item;
  varsMissing: readonly string[];
}

function verifyBlackboard({ read, at, vars, eps, research, item, varsMissing }: BlackboardInput): void {
  const bases: Record<GoldenGroup['base'], string | undefined> = {
    root: '_workspace/',
    work: varsMissing.includes('work_dir') ? undefined : expand('{W}_workspace/', vars),
  };
  if (bases.work === undefined) {
    for (const id of ['V-B1', 'V-B2', 'V-B3']) item(id).fail('novel-config.md에서 project.work_dir을 읽지 못했다');
  }

  // V-B1: 모든 상태 파일 형식
  const parsed = new Map<string, StatusFile>();
  for (const base of new Set(Object.values(bases).filter((b): b is string => b !== undefined))) {
    const dir = at(`${base}_status`);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      const rel = `${base}_status/${f}`;
      const r = parseStatusFile(read(rel) ?? '');
      if (typeof r === 'string') item('V-B1').fail(`${rel}: ${r}`);
      else {
        if (`${r.group}.md` !== f) item('V-B1').fail(`${rel}: 첫 줄의 그룹(${r.group})이 파일 이름과 다르다`);
        parsed.set(rel, r);
      }
    }
  }

  // V-B2, V-B3: 골든 경로 그룹
  const autoResearch = research !== undefined && ['web', 'search-only', 'mcp'].includes(research.mode);
  for (const g of GOLDEN_GROUPS) {
    const base = bases[g.base];
    if (base === undefined) continue;
    if (g.research && !autoResearch) continue;
    for (const n of g.group.includes('{NNN}') ? eps : [0]) {
      const group = g.group.replace('{NNN}', nnn(n));
      const rel = `${base}_status/${group}.md`;
      const st = parsed.get(rel);
      // 형식 오류는 V-B1이 보고한다
      if (!st && read(rel) === undefined) item('V-B2').fail(`${rel}가 없다`);
      if (st) {
        const roles = st.roles.map((r) => r.role);
        if (roles.join(',') !== g.roles.join(',')) item('V-B2').fail(`${rel}: 역할 목록 [${roles.join(', ')}]이 정본 [${g.roles.join(', ')}]과 다르다`);
        for (const r of st.roles) if (r.status !== 'done') item('V-B2').fail(`${rel}: ${r.role}가 ${r.status} (attempt ${r.attempt})`);
      }
      for (const role of g.replies) {
        const replyRel = `${base}_replies/${group}/${role}.md`;
        const text = read(replyRel);
        if (text === undefined) {
          item('V-B3').fail(`${replyRel}가 없다`);
          continue;
        }
        const h = parseReplyHeader(text);
        const attempt = st?.roles.find((r) => r.role === role)?.attempt;
        if (!h) item('V-B3').fail(`${replyRel}: 첫 줄이 "# ${role} 응답 (${group}, attempt N)" 형식이 아니다`);
        else if (h.role !== role || h.group !== group) item('V-B3').fail(`${replyRel}: 첫 줄의 역할·그룹(${h.role}, ${h.group})이 다르다`);
        else if (attempt !== undefined && h.attempt !== attempt) item('V-B3').fail(`${replyRel}: attempt ${h.attempt}가 상태 파일의 attempt ${attempt}와 다르다`);
      }
    }
  }
}

interface SmellInput {
  read: (rel: string) => string | undefined;
  at: (rel: string) => string;
  vars: Record<string, string>;
  item: (id: string) => Item;
  varsMissing: readonly string[];
}

const SMELL_IDS = ['V-X1', 'V-X2', 'V-X3'] as const;

/**
 * smell 산출물 구조 (S4-T01, S4 Q1 ~ Q4). smell은 선택 단계이므로 `{W}_workspace/smell/`이 없으면 N/A다.
 * 대상은 smell_plan.md의 모든 줄이다(--episodes와 무관). 구조 위반은 FAIL, RESIDUAL·미완료는 WARN.
 */
function verifySmell({ read, at, vars, item, varsMissing }: SmellInput): void {
  if (varsMissing.includes('work_dir')) {
    for (const id of SMELL_IDS) item(id).na = 'novel-config.md에서 project.work_dir을 읽지 못해 smell 디렉토리를 정할 수 없다';
    return;
  }
  const base = expand('{W}_workspace/', vars);
  const smell = `${base}smell/`;
  if (!fs.existsSync(at(smell))) {
    for (const id of SMELL_IDS) item(id).na = `${smell}이 없다 (smell을 실행하지 않음)`;
    return;
  }
  const planRel = `${smell}smell_plan.md`;
  const text = read(planRel);
  if (text === undefined) {
    item('V-X1').fail(`${planRel}가 없다`);
    for (const id of ['V-X2', 'V-X3']) item(id).fail(`${planRel}를 읽을 수 없어 대상을 정할 수 없다 (V-X1)`);
    return;
  }
  const plan = parseSmellPlan(text);
  for (const e of plan.errors) item('V-X1').fail(`${planRel}:${e}`);
  if (plan.entries.length === 0) item('V-X1').fail(`${planRel}: "## 대상" 아래 대상 줄이 없다`);

  const statusOf = (group: string): StatusFile | undefined => {
    const r = parseStatusFile(read(`${base}_status/${group}.md`) ?? '');
    return typeof r === 'string' ? undefined : r;
  };

  for (const e of plan.entries) {
    const where = `${planRel}:${e.line}`;
    const label = `EP${e.id}`;
    if (e.id.startsWith('f') && !plan.files.has(e.id)) item('V-X1').fail(`${where}: 파일 대상 ${e.id}가 "## 파일 대상" 표에 없다`);
    if (e.outcome === 'RESIDUAL') item('V-X1').warn(`${label}: 잔여 검출 ${e.residual}건으로 끝났다 (${where})`);
    if (!e.done && e.report === undefined) item('V-X1').warn(`${label}: 미완료 [ ] (${where})`);

    const dir = `${smell}ep${e.id}/`;
    // 판정할 수 있는 대상만 시도 수를 정한다. 미완료는 있는 파일의 형식만 본다
    const diagnoses = e.done ? (e.attempt ?? 0) : e.report !== undefined ? 1 : 0;
    const corrections = e.done ? Math.max(0, (e.attempt ?? 1) - 1) : 0;

    // V-X2: 진단 보고서
    const verdicts = new Map<number, string | undefined>();
    for (let k = 1; k <= 3; k++) {
      const rel = `${dir}diagnosis-${k}.md`;
      const body = read(rel);
      if (body === undefined) {
        if (k <= diagnoses) item('V-X2').fail(`${rel}가 없다 (${label} 진단 시도 ${k})`);
        continue;
      }
      const d = parseSmellDiagnosis(body);
      if (!d) item('V-X2').fail(`${rel}: 첫 줄이 "# smell-detector 진단 ${label} (attempt ${k})" 형식이 아니다`);
      else if (d.id !== e.id || d.attempt !== k) item('V-X2').fail(`${rel}: 첫 줄의 대상·attempt(EP${d.id}, ${d.attempt})가 ${label}, ${k}와 다르다`);
      else if (d.verdict === undefined) item('V-X2').fail(`${rel}: "판정: CLEAN|SMELLY" 줄이 없다`);
      else verdicts.set(k, d.verdict);
    }
    checkSmellVerdicts(e, verdicts, diagnoses, where, item('V-X2'));

    // V-X3: 교정 산출물
    for (let k = 1; k <= 2; k++) {
      const rel = `${dir}changes-${k}.md`;
      const body = read(rel);
      if (body === undefined) {
        if (k <= corrections) item('V-X3').fail(`${rel}가 없다 (${label} 교정 시도 ${k})`);
        continue;
      }
      const c = parseSmellChanges(body);
      if (!c) item('V-X3').fail(`${rel}: 첫 줄이 "# smell-rewriter 변경 ${label} (attempt ${k})" 형식이 아니다`);
      else if (c.id !== e.id || c.attempt !== k) item('V-X3').fail(`${rel}: 첫 줄의 대상·attempt(EP${c.id}, ${c.attempt})가 ${label}, ${k}와 다르다`);
    }
    const hasChanges = corrections > 0 || fs.existsSync(at(`${dir}changes-1.md`));
    if (e.backup !== undefined) {
      if (!new RegExp(`^ep${e.id}\\.r[1-9][0-9]*\\.md$`).test(e.backup)) item('V-X3').fail(`${where}: 백업 이름이 ep${e.id}.r{K}.md 형식이 아니다: ${e.backup}`);
      else if (read(`${smell}backup/${e.backup}`) === undefined) item('V-X3').fail(`${smell}backup/${e.backup}가 없다 (${where})`);
    } else if (hasChanges) item('V-X3').fail(`${label}: 교정 기록이 있는데 진행 기록에 백업이 없다 (${where})`);

    const group = `smell-rewrite-ep${e.id}`;
    const rewriteStatus = statusOf(group);
    if (corrections > 0) {
      const replyRel = `${base}_replies/${group}/smell-rewriter.md`;
      const reply = read(replyRel);
      const h = reply === undefined ? undefined : parseReplyHeader(reply);
      const attempt = rewriteStatus?.roles.find((r) => r.role === 'smell-rewriter')?.attempt;
      if (reply === undefined) item('V-X3').fail(`${replyRel}가 없다`);
      else if (!h) item('V-X3').fail(`${replyRel}: 첫 줄이 "# smell-rewriter 응답 (${group}, attempt N)" 형식이 아니다`);
      else if (h.role !== 'smell-rewriter' || h.group !== group) item('V-X3').fail(`${replyRel}: 첫 줄의 역할·그룹(${h.role}, ${h.group})이 다르다`);
      else if (attempt !== undefined && h.attempt !== attempt) item('V-X3').fail(`${replyRel}: attempt ${h.attempt}가 상태 파일의 attempt ${attempt}와 다르다`);
    }
    if (e.done || e.report !== undefined) {
      for (const [g, st] of [[`smell-detect-ep${e.id}`, statusOf(`smell-detect-ep${e.id}`)], [group, rewriteStatus]] as const) {
        for (const r of st?.roles ?? []) if (r.status !== 'done') item('V-X3').fail(`${base}_status/${g}.md: ${r.role}가 ${r.status} (attempt ${r.attempt})`);
      }
    }
  }
}

/** 진행 기록의 결과와 진단 보고서 판정이 맞는지 (V-X2) */
function checkSmellVerdicts(e: SmellEntry, verdicts: ReadonlyMap<number, string | undefined>, diagnoses: number, where: string, x2: Item): void {
  if (diagnoses === 0) return;
  const last = verdicts.get(diagnoses);
  if (e.report !== undefined && last !== undefined && last !== e.report) x2.fail(`${where}: report ${e.report}인데 진단 1의 판정은 ${last}다`);
  if (e.outcome === 'CLEAN' && last !== undefined && last !== 'CLEAN') x2.fail(`${where}: CLEAN인데 진단 ${diagnoses}의 판정은 ${last}다`);
  if (e.outcome === 'RESIDUAL') {
    if (diagnoses !== 3) x2.fail(`${where}: RESIDUAL은 진단 시도 3까지 한 뒤의 결과다 (attempt ${diagnoses})`);
    else if (last !== undefined && last !== 'SMELLY') x2.fail(`${where}: RESIDUAL인데 진단 3의 판정은 ${last}다`);
  }
  if (e.done) {
    for (let k = 1; k < diagnoses; k++) {
      const v = verdicts.get(k);
      if (v !== undefined && v !== 'SMELLY') x2.fail(`${where}: 진단 ${k}의 판정이 ${v}인데 교정을 이어 갔다 (교정은 SMELLY일 때만)`);
    }
  }
}
