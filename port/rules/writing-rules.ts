// 규칙 writing-rules (D15, ADR-0007)
//
// 집필 규칙 파일의 기본값을 `CLAUDE.md`에서 `WRITING_RULES.md`로 바꾼다.
//   - 기본값을 정의하는 줄(아래 표)은 줄 전체를 대체문으로 바꾸고 `CLAUDE.md` 읽기 전용 폴백 문구를 붙인다.
//     줄은 줄 번호가 아니라 원문 전체 일치로 찾는다. 기대 횟수와 다르면 port를 실패시킨다.
//   - 그 밖의 출현은 `WRITING_RULES.md`로 바꾼다 ("CLAUDE.md의 보이스표가 정본" -> "WRITING_RULES.md의 보이스표가 정본").
//   - 파일명의 일부(`MYCLAUDE.md`, `CLAUDE.md.bak`)는 건드리지 않는다.
// 같은 폴백 규칙을 templates/AGENTS.block.md에도 적는다 (기본값을 거치지 않고 집필 규칙을 읽는 에이전트용).

import type { Issue, Rule, SourcePath } from '../../tools/lib/port/types.ts';

const FILE = /(?<![A-Za-z0-9_-])CLAUDE\.md(?!\.?[A-Za-z0-9_-])/g;
const NEW = 'WRITING_RULES.md';
const FALLBACK = '없고 `CLAUDE.md`만 있으면 `CLAUDE.md`를 읽기 전용 폴백으로 사용';

export interface DefaultLine {
  file: SourcePath;
  /** 원문 줄 전체 */
  from: string;
  to: string;
}

export const defaultLines: readonly DefaultLine[] = [
  {
    // design-big이 만드는 novel-config.md 설정문서 매핑 (D-159)
    file: 'skills/design-big/SKILL.md',
    from: '| writing_rules | CLAUDE.md | 집필 규칙 |',
    to: `| writing_rules | WRITING_RULES.md | 집필 규칙 (${FALLBACK}) |`,
  },
  {
    // novel-config.md 템플릿 (D-250)
    file: 'skills/polish/references/project-config-template.md',
    from: '| writing_rules | CLAUDE.md | 집필 규칙 바이블 (rewrite 전용, 기본값: 프로젝트 루트의 CLAUDE.md) |',
    to: `| writing_rules | WRITING_RULES.md | 집필 규칙 바이블 (rewrite 전용, 기본값: 프로젝트 루트의 WRITING_RULES.md. ${FALLBACK}) |`,
  },
  {
    // rewrite의 {WRITING_RULES} 정의 (D-273)
    file: 'skills/rewrite/SKILL.md',
    from: '{WRITING_RULES} = novel-config.md의 writing_rules 경로 (기본값: CLAUDE.md)',
    to: `{WRITING_RULES} = novel-config.md의 writing_rules 경로 (기본값: WRITING_RULES.md. ${FALLBACK})`,
  },
  {
    // rewrite 전용 키 표 (D-284)
    file: 'skills/rewrite/references/design-document-map.md',
    from: '| writing_rules | CLAUDE.md | 집필 규칙 바이블 — 문체, 시점, 에피소드 구성 원칙 | revision-analyst, episode-rewriter, quality-verifier |',
    to: `| writing_rules | WRITING_RULES.md (${FALLBACK}) | 집필 규칙 바이블 — 문체, 시점, 에피소드 구성 원칙 | revision-analyst, episode-rewriter, quality-verifier |`,
  },
  {
    // 키가 없을 때의 기본값 (D-285)
    file: 'skills/rewrite/references/design-document-map.md',
    from: 'novel-config.md에 이 키가 없으면 프로젝트 루트의 `CLAUDE.md`를 기본값으로 사용한다.',
    to: 'novel-config.md에 이 키가 없으면 프로젝트 루트의 `WRITING_RULES.md`를 기본값으로 사용한다. `WRITING_RULES.md`가 없고 `CLAUDE.md`만 있으면 `CLAUDE.md`를 읽기 전용 폴백으로 사용한다(수정하지 않는다).',
  },
];

function countMatches(text: string): number {
  return [...text.matchAll(FILE)].length;
}

export function createWritingRulesRule(table: readonly DefaultLine[]): Rule {
  let seen = new Map<number, number>();
  return {
    id: 'writing-rules',
    description: '집필 규칙 파일 기본값을 `WRITING_RULES.md`로 바꾸고 기본값 정의 줄에 폴백 문구를 넣는다 (ADR-0007)',
    apply(file) {
      let count = 0;
      const lines = file.content.split('\n').map((line) => {
        const i = table.findIndex((d) => d.file === file.path && d.from === line);
        if (i !== -1) {
          seen.set(i, (seen.get(i) ?? 0) + 1);
          count += countMatches(line);
          return table[i]!.to;
        }
        return line.replace(FILE, () => {
          count++;
          return NEW;
        });
      });
      return { content: lines.join('\n'), count };
    },
    finish() {
      const issues: Issue[] = [];
      table.forEach((d, i) => {
        const n = seen.get(i) ?? 0;
        if (n !== 1) {
          issues.push({
            file: d.file,
            id: 'writing-rules',
            message: `기본값 정의 줄이 ${n}번 나왔다 (기대 1): ${d.from.slice(0, 50)}. 원본이 바뀌었는지 확인하고 표를 고친다`,
          });
        }
      });
      seen = new Map();
      return issues;
    },
  };
}

export const writingRules: Rule = createWritingRulesRule(defaultLines);
