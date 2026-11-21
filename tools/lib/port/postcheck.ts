// 사후 검사 단계 (tech_stack 4장 [5]):
//   forbidden-tokens  금지 토큰 + 유예 목록 (P1-T04, D11, Q2)
//   frontmatter       Agent Skills 규격 (P1-T09, ADR-0002)
//   ns-root-links     {{NS_ROOT}} 링크 실존 (D13)

import { findInvokeBlocks, InvokeError, parseInvoke, validateInvoke } from '../invoke.ts';
import { compareStrings } from '../upstream.ts';
import { parseFrontmatter, FrontmatterError } from '../frontmatter.ts';
import { compareIssues, lineCol, type Issue, type PortFile, type Postcheck, type PostcheckResult } from './types.ts';

// ---------------------------------------------------------------------------
// 금지 토큰
// ---------------------------------------------------------------------------

export interface ForbiddenTokenDef {
  id: string;
  pattern: RegExp;
  description: string;
}

export interface DeferredEntry {
  file: string;
  token: string;
  task: string;
  count: number;
}

export interface TokenOccurrence {
  file: string;
  line: number;
  col: number;
  token: string;
  excerpt: string;
}

const TASK_RE = /^P\d-T\d\d$/;
const EXCERPT_MAX = 60;

/** 출현 지점이 보이는 한 줄 발췌 (최대 60자, 앞 20자 포함) */
function excerptAt(content: string, offset: number): string {
  const start = content.lastIndexOf('\n', offset - 1) + 1;
  const endNl = content.indexOf('\n', offset);
  const chars = [...content.slice(start, endNl === -1 ? content.length : endNl)];
  if (chars.length <= EXCERPT_MAX) return chars.join('').trim();
  const at = [...content.slice(start, offset)].length;
  const from = Math.max(0, Math.min(at - 20, chars.length - EXCERPT_MAX));
  const to = from + EXCERPT_MAX;
  return `${from > 0 ? '...' : ''}${chars.slice(from, to).join('').trim()}${to < chars.length ? '...' : ''}`;
}

/** 모든 파일에서 금지 토큰 출현을 찾는다 (파일·줄·열·토큰 순 정렬) */
export function scanTokens(files: readonly PortFile[], tokens: readonly ForbiddenTokenDef[]): TokenOccurrence[] {
  const out: TokenOccurrence[] = [];
  for (const file of files) {
    for (const t of tokens) {
      if (!t.pattern.global) throw new Error(`금지 토큰 ${t.id}의 패턴에 g 플래그가 없다`);
      for (const m of file.content.matchAll(t.pattern)) {
        const { line, col } = lineCol(file.content, m.index);
        out.push({ file: file.path, line, col, token: t.id, excerpt: excerptAt(file.content, m.index) });
      }
    }
  }
  return out.sort(
    (a, b) => compareStrings(a.file, b.file) || a.line - b.line || a.col - b.col || compareStrings(a.token, b.token),
  );
}

/** 유예 목록 자체의 형식 검사 */
export function validateDeferred(entries: readonly DeferredEntry[], tokenIds: ReadonlySet<string>, label: string): Issue[] {
  const issues: Issue[] = [];
  const seen = new Set<string>();
  let prev: DeferredEntry | undefined;
  entries.forEach((e, i) => {
    const where = `${label} 항목 ${i + 1}`;
    if (typeof e.file !== 'string' || typeof e.token !== 'string' || typeof e.task !== 'string') {
      issues.push({ id: 'deferred-format', message: `${where}: file, token, task는 문자열이어야 한다` });
      return;
    }
    if (!tokenIds.has(e.token)) issues.push({ id: 'deferred-format', message: `${where}: 알 수 없는 토큰 ID ${e.token}` });
    if (!TASK_RE.test(e.task)) issues.push({ id: 'deferred-format', message: `${where}: 작업 ID 형식이 아니다 (P<n>-T<nn>): ${e.task}` });
    if (!Number.isInteger(e.count) || e.count <= 0) issues.push({ id: 'deferred-format', message: `${where}: count는 양의 정수여야 한다: ${String(e.count)}` });
    const key = `${e.file}\t${e.token}\t${e.task}`;
    if (seen.has(key)) issues.push({ id: 'deferred-format', message: `${where}: 중복 항목 ${e.file} ${e.token} ${e.task}` });
    seen.add(key);
    if (prev) {
      const order = compareStrings(prev.file, e.file) || compareStrings(prev.token, e.token) || compareStrings(prev.task, e.task);
      if (order > 0) issues.push({ id: 'deferred-format', message: `${where}: 파일·토큰·작업 사전순이 아니다` });
    }
    prev = e;
  });
  return issues;
}

export function forbiddenTokenCheck(
  tokens: readonly ForbiddenTokenDef[],
  deferred: readonly DeferredEntry[],
  deferredLabel = 'port/deferred-tokens.json',
): Postcheck {
  return {
    id: 'forbidden-tokens',
    description: '금지 토큰 출현 수가 유예 목록과 정확히 같은지 검사한다',
    run(files): PostcheckResult {
      const tokenIds = new Set(tokens.map((t) => t.id));
      const errors = validateDeferred(deferred, tokenIds, deferredLabel);

      const expected = new Map<string, number>();
      for (const e of deferred) {
        const k = `${e.file}\t${e.token}`;
        expected.set(k, (expected.get(k) ?? 0) + e.count);
      }
      const occurrences = scanTokens(files, tokens);
      const actual = new Map<string, TokenOccurrence[]>();
      for (const o of occurrences) {
        const k = `${o.file}\t${o.token}`;
        const list = actual.get(k) ?? [];
        list.push(o);
        actual.set(k, list);
      }

      const keys = [...new Set([...expected.keys(), ...actual.keys()])].sort(compareStrings);
      for (const k of keys) {
        const [file = '', token = ''] = k.split('\t');
        const exp = expected.get(k) ?? 0;
        const occ = actual.get(k) ?? [];
        if (occ.length === exp) continue;
        if (exp === 0) {
          for (const o of occ) errors.push({ file: o.file, line: o.line, col: o.col, id: o.token, message: o.excerpt });
        } else if (occ.length > exp) {
          errors.push({ file, id: token, message: `유예 목록 합계 ${exp}보다 많다 (실제 ${occ.length}). 출현 위치:` });
          for (const o of occ) errors.push({ file: o.file, line: o.line, col: o.col, id: o.token, message: o.excerpt });
        } else {
          errors.push({
            file,
            id: token,
            message: `유예 목록 합계 ${exp}보다 적다 (실제 ${occ.length}). ${deferredLabel}의 개수를 실제 값으로 고친다`,
          });
        }
      }

      const byTask: Record<string, number> = {};
      let total = 0;
      for (const e of deferred) {
        byTask[e.task] = (byTask[e.task] ?? 0) + e.count;
        total += e.count;
      }
      return { errors: errors.sort(compareIssues), summary: { deferred: { byTask, total } } };
    },
  };
}

// ---------------------------------------------------------------------------
// frontmatter 규격 (P1-T09)
// ---------------------------------------------------------------------------

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NAME_MAX = 64;
const DESCRIPTION_MAX = 1024;
const SKILL_RE = /^skills\/([^/]+)\/SKILL\.md$/;
const AGENT_RE = /^agents\/([^/]+)\.md$/;

export function frontmatterCheck(): Postcheck {
  return {
    id: 'frontmatter',
    description: 'SKILL.md는 Agent Skills 규격, 에이전트 정의는 name·description과 파일명 일치를 검사한다',
    run(files): PostcheckResult {
      const errors: Issue[] = [];
      for (const f of files) {
        const skill = SKILL_RE.exec(f.path);
        const agent = AGENT_RE.exec(f.path);
        if (!skill && !agent) continue;
        const expectedName = (skill ?? agent)![1]!;
        const err = (line: number | undefined, message: string) =>
          errors.push({ file: f.path, ...(line !== undefined ? { line } : {}), id: 'frontmatter', message });
        let fm;
        try {
          fm = parseFrontmatter(f.content, f.path);
        } catch (e) {
          if (e instanceof FrontmatterError) {
            err(e.line, e.message.slice(e.message.indexOf(': ') + 2));
            continue;
          }
          throw e;
        }
        if (!fm) {
          err(1, 'frontmatter가 없다');
          continue;
        }
        const name = fm.data['name'];
        const description = fm.data['description'];
        if (typeof name !== 'string' || name === '') {
          err(fm.lines['name'] ?? 1, 'name이 없다');
        } else {
          const line = fm.lines['name'];
          if (skill) {
            if (name.length > NAME_MAX) err(line, `name이 ${NAME_MAX}자를 넘는다 (${name.length}자)`);
            if (!NAME_RE.test(name)) {
              err(line, `name은 소문자·숫자·하이픈만 쓰고, 하이픈으로 시작·끝나거나 연속될 수 없다: ${name}`);
            }
          }
          if (name !== expectedName) {
            err(line, `name(${name})이 ${skill ? '디렉토리명' : '파일명'}(${expectedName})과 다르다`);
          }
        }
        if (typeof description !== 'string' || description.trim() === '') {
          err(fm.lines['description'] ?? 1, 'description이 없다');
        } else if (skill && [...description].length > DESCRIPTION_MAX) {
          err(fm.lines['description'], `description이 ${DESCRIPTION_MAX}자를 넘는다 (${[...description].length}자)`);
        }
      }
      return { errors };
    },
  };
}

// ---------------------------------------------------------------------------
// {{NS_ROOT}} 링크 실존 (D13)
// ---------------------------------------------------------------------------

/** `{{NS_ROOT}}/` 뒤의 경로. 공백·따옴표·백틱·괄호·한글 조사 등 경로 문자가 아닌 곳에서 끝난다 */
const NS_LINK_RE = /\{\{NS_ROOT\}\}\/([A-Za-z0-9._/-]*)/g;

/**
 * @param extraPaths core/ 밖에서 설치 시 {{NS_ROOT}} 아래에 놓이는 파일 (예: protocol/*.md)
 */
export function nsRootLinkCheck(extraPaths: readonly string[] = []): Postcheck {
  return {
    id: 'ns-root-links',
    description: '{{NS_ROOT}}/ 경로가 실존하는 파일이나 디렉토리를 가리키는지 검사한다',
    run(files): PostcheckResult {
      const known = new Set([...files.map((f) => f.path), ...extraPaths]);
      const dirs = new Set<string>();
      for (const p of known) {
        const parts = p.split('/');
        for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
      }
      const errors: Issue[] = [];
      let links = 0;
      for (const f of files) {
        for (const m of f.content.matchAll(NS_LINK_RE)) {
          links++;
          const target = (m[1] ?? '').replace(/[.]+$/, '').replace(/\/+$/, '');
          if (target === '' || known.has(target) || dirs.has(target)) continue;
          const { line, col } = lineCol(f.content, m.index);
          errors.push({ file: f.path, line, col, id: 'ns-root-links', message: `가리키는 파일이 없다: {{NS_ROOT}}/${m[1]}` });
        }
      }
      return { errors, summary: { links } };
    },
  };
}

// ---------------------------------------------------------------------------
// ns-invoke 스키마 (Phase 2 D16-1)
// ---------------------------------------------------------------------------

/**
 * core/의 모든 ns-invoke 블록을 파싱하고 필수 필드, 역할 실존(agents/<role>.md), outputs, needs 능력 ID,
 * 한 파일 안 group 중복을 검사한다.
 * @param capabilityIds protocol/capabilities.md 2장의 능력 ID
 */
export function invokeCheck(capabilityIds: ReadonlySet<string>): Postcheck {
  return {
    id: 'ns-invoke',
    description: 'ns-invoke 블록의 문법과 스키마(필수 필드, 역할 실존, outputs, needs)를 검사한다',
    run(files): PostcheckResult {
      const paths = new Set(files.map((f) => f.path));
      const errors: Issue[] = [];
      let blocks = 0;
      let roles = 0;
      for (const f of files) {
        let found;
        try {
          found = findInvokeBlocks(f.content);
        } catch (e) {
          if (!(e instanceof InvokeError)) throw e;
          errors.push({ file: f.path, line: e.line, id: 'ns-invoke', message: e.message.slice(e.message.indexOf(': ') + 2) });
          continue;
        }
        const groups = new Map<string, number>();
        for (const b of found) {
          let block;
          try {
            block = parseInvoke(b.body, b.line + 1);
          } catch (e) {
            if (!(e instanceof InvokeError)) throw e;
            errors.push({ file: f.path, line: e.line, id: 'ns-invoke', message: e.message.slice(e.message.indexOf(': ') + 2) });
            continue;
          }
          blocks++;
          roles += block.roles.length;
          for (const m of validateInvoke(block, { roleExists: (r) => paths.has(`agents/${r}.md`), capabilityIds })) {
            errors.push({ file: f.path, line: b.line, id: 'ns-invoke', message: m });
          }
          const prev = groups.get(block.group);
          if (prev !== undefined) {
            errors.push({ file: f.path, line: b.line, id: 'ns-invoke', message: `group이 중복되었다: ${block.group} (줄 ${prev})` });
          } else groups.set(block.group, b.line);
        }
      }
      return { errors, summary: { blocks, roles } };
    },
  };
}
