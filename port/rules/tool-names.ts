// 규칙 tool-names (D14, Q4-B, audit F-03·F-04)
//
// 호스트 도구 이름 지시어를 protocol/capabilities.md의 능력 용어로 바꾼다.
// 한국어 조사·어미 결합 때문에 토큰 단위 치환이 아니라 구문 표(phrase table)로 바꾼다.
//   - 도구를 지정하는 곳(도구 강제·금지, 카운트 절차)은 "파일 읽기(read)"처럼 능력 용어 + 괄호 ID
//   - 단순 동사("Read한다")는 "읽는다"처럼 자연어
//   - F-03: "내장 Grep 도구만, Bash 금지" -> 검색 카운트(search.count). 스크립트는 금지, 단일 `grep -c`는 허용
//   - 카운트 대상 패턴과 상한 숫자는 바꾸지 않는다
// 대상은 감사 문서에서 담당이 P1-T06인 줄과, P2-T09의 리서치 지시 3줄(D25)이다. 오버레이 구간의 도구 이름은
// 오버레이 본문이 직접 바꾼다.
// 구문마다 기대 적용 횟수를 두고, 다르면 port를 실패시킨다 (원본 변경 감지).

import type { Issue, Rule, SourcePath } from '../../tools/lib/port/types.ts';

export interface Phrase {
  /** 적용 대상 파일 (원본 기준 경로) */
  file: SourcePath;
  /** 원문. 문자열은 그대로, 정규식은 g 플래그 필수 */
  from: string | RegExp;
  /** 대체 문구. 정규식이면 $1 등 사용 가능 */
  to: string;
  /** 이 파일에서의 기대 적용 횟수 */
  count: number;
}

const CAPS = '{{NS_ROOT}}/protocol/capabilities.md';
const RF = '{{NS_ROOT}}/protocol/research-fallback.md';

const EA = 'agents/episode-architect.md';
const EC = 'agents/episode-creator.md';
const QV = 'agents/quality-verifier.md';
const RE = 'agents/revision-executor.md';
const CR = 'skills/create/SKILL.md';
const DB = 'skills/design-big/SKILL.md';
const DS = 'skills/design-small/SKILL.md';
const PO = 'skills/polish/SKILL.md';

export const phrases: readonly Phrase[] = [
  // --- agents/episode-architect.md (D-014, D-015) ---
  { file: EA, from: '**명시된 파일 경로만** Read한다', to: '**명시된 파일 경로만** 읽는다', count: 1 },
  { file: EA, from: '디렉토리를 Glob으로 탐색하지 않는다', to: '디렉토리를 파일 탐색(find)으로 훑지 않는다', count: 1 },

  // --- agents/episode-creator.md 셀프체크 (D-016 ~ D-028, F-03) ---
  { file: EC, from: '파일을 Write/Edit으로 저장한 **직후**', to: '파일을 쓰거나 수정해 저장한 **직후**', count: 1 },
  {
    file: EC,
    from:
      '**사용 도구**: Claude Code 내장 **Grep 도구**만 사용한다 (Bash `grep` 명령이 아님).\n' +
      'Grep 도구는 Bash 금지 대상이 아니다. 아래 형식으로 호출한다:\n' +
      '```\n' +
      'Grep 도구 호출 형식:\n',
    to:
      `**사용 능력**: **검색 카운트(search.count)**만 사용한다 (호스트의 검색 카운트 도구 또는 단일 \`grep -c\` 명령. \`${CAPS}\` 참조).\n` +
      '단일 `grep -c` 명령은 스크립트 금지 대상이 아니다. 아래 형식으로 실행한다:\n' +
      '```\n' +
      '검색 카운트(search.count) 형식:\n',
    count: 1,
  },
  {
    file: EC,
    from: '  output_mode: "count"\n```\n',
    to: "  셸에서는: grep -c '검색할 표현' '저장한 파일 경로'\n```\n",
    count: 1,
  },
  {
    file: EC,
    from: /: Grep pattern="([^"]+)", output_mode="count"/g,
    to: ": 검색 카운트 pattern=\"$1\" (셸에서는 `grep -c '$1' <저장한 파일>`)",
    count: 3,
  },
  { file: EC, from: '대체 표현으로 Edit 수정 후 재카운트', to: '대체 표현으로 수정 후 재카운트', count: 3 },
  {
    file: EC,
    from: '- **Bash 또는 python3 스크립트를 생성·실행하지 않는다**',
    to: '- **셸 스크립트나 python3 스크립트를 생성·실행하지 않는다**',
    count: 1,
  },
  { file: EC, from: '디렉토리를 Glob으로 탐색하지 않는다', to: '디렉토리를 파일 탐색(find)으로 훑지 않는다', count: 1 },

  // --- agents/quality-verifier.md 직접 카운트 (D-035 ~ D-049, F-03). 같은 절차가 두 번 나온다 ---
  {
    file: QV,
    from: '- Bash/python3 스크립트를 실행하지 않는다 — 모든 검증은 Read + Grep 도구 + 분석으로 수행한다',
    to: '- 셸·python3 스크립트를 실행하지 않는다 — 모든 검증은 파일 읽기(read) + 검색 카운트(search.count) + 분석으로 수행한다',
    count: 1,
  },
  {
    file: QV,
    from: '에피소드 파일을 Read 도구로 직접 읽는다.',
    to: '에피소드 파일을 파일 읽기(read) 능력으로 직접 읽는다.',
    count: 2,
  },
  {
    file: QV,
    from:
      '**Grep 도구**(Bash의 grep 명령이 아닌 Claude Code 내장 Grep 도구)로\n' +
      '에피소드 파일을 직접 검색하여 출현 횟수를 센다.\n' +
      '반드시 `output_mode: "count"`로 실행하여 정확한 매치 수를 확인한다.',
    to:
      `**검색 카운트(search.count)**(호스트의 검색 카운트 도구 또는 단일 \`grep -c\` 명령. \`${CAPS}\` 참조)로\n` +
      '에피소드 파일을 직접 검색하여 출현 횟수를 센다.\n' +
      '반드시 카운트 모드로 실행하여 정확한 매치 수를 확인한다.',
    count: 2,
  },
  {
    file: QV,
    from: /- Grep pattern="([^"]+)", path=\{EPISODE_FILE\}, output_mode="count"/g,
    to: "- 검색 카운트 pattern=\"$1\", path={EPISODE_FILE} (셸에서는 `grep -c '$1' {EPISODE_FILE}`)",
    count: 6,
  },
  {
    file: QV,
    from: '- Bash `grep -c` 명령을 실행하지 않는다 — 반드시 Grep 도구를 사용한다',
    to: '- 스크립트로 세지 않는다 — 반드시 검색 카운트(search.count)를 사용한다 (단일 `grep -c` 명령은 허용)',
    count: 2,
  },

  // --- agents/revision-executor.md (D-053) ---
  {
    file: RE,
    from: '에피소드 파일을 Edit 도구로 직접 수정한다.',
    to: '에피소드 파일을 파일 수정(edit) 능력으로 직접 수정한다.',
    count: 1,
  },

  // --- skills/create/SKILL.md (D-075 ~ D-103, F-04) ---
  { file: CR, from: '**금지**: Bash sleep 폴링', to: '**금지**: 셸 실행(shell)으로 sleep 폴링', count: 1 },
  { file: CR, from: '디렉토리를 Glob으로 탐색하거나,', to: '디렉토리를 파일 탐색(find)으로 훑거나,', count: 1 },
  { file: CR, from: '이 작업에서 Read할 수 있는 파일은', to: '이 작업에서 읽을 수 있는 파일은', count: 1 },
  { file: CR, from: '어떤 이유로든 Read하지 마라:', to: '어떤 이유로든 읽지 마라:', count: 1 },
  { file: CR, from: '파일 외의 Read 시도는', to: '파일 외의 읽기 시도는', count: 1 },
  {
    file: CR,
    from: '**Bash 금지 지시**: "집필 완료 후 Bash/python3 스크립트를 실행하지 마라.',
    to: '**스크립트 금지 지시**: "집필 완료 후 셸·python3 스크립트를 실행하지 마라.',
    count: 1,
  },
  { file: CR, from: '(있었다/고 있었다/것이었다 Grep 카운트)', to: '(있었다/고 있었다/것이었다 검색 카운트)', count: 1 },
  { file: CR, from: '**측정**: Bash `wc -m', to: '**측정**: 셸 실행(shell) `wc -m', count: 1 },
  { file: CR, from: '직접 Grep 카운트를 수행하더라도,', to: '직접 검색 카운트를 수행하더라도,', count: 1 },
  { file: CR, from: /^(\d)\. Grep `/gm, to: '$1. 검색 카운트 `', count: 2 },
  { file: CR, from: '3. Bash: `wc -m', to: '3. 셸 실행(shell): `wc -m', count: 1 },
  { file: CR, from: '오케스트레이터 직접 Edit (MINOR 위반)', to: '오케스트레이터 직접 수정 (MINOR 위반)', count: 1 },
  { file: CR, from: '직접 Edit 절차:', to: '직접 수정 절차:', count: 1 },
  {
    file: CR,
    from: '1. Grep으로 위반 표현의 전체 출현 위치를 파악한다 (output_mode: "content", -n: true)',
    to: "1. 내용 검색(search)으로 위반 표현의 전체 출현 위치를 파악한다 (일치한 줄과 줄 번호를 출력한다. 예: `grep -n '<표현>' <파일>`)",
    count: 1,
  },
  { file: CR, from: '**전후 2문장을 Read로 확인**하여', to: '**전후 2문장을 읽어 확인**하여', count: 1 },
  { file: CR, from: '다시 Grep으로 카운트가 상한 이내인지', to: '다시 검색 카운트로 상한 이내인지', count: 1 },
  {
    file: CR,
    from: '기존 verdict 파일을 삭제한다**: Bash `rm -f',
    to: '기존 verdict 파일을 삭제한다**: 셸 실행(shell) `rm -f',
    count: 1,
  },

  // --- skills/design-big/SKILL.md (D-115 ~ D-117, D-161). 오버레이 구간(P2-T07) 밖의 줄만 ---
  { file: DB, from: '기존 큰 설계 산출물을 Glob으로 확인', to: '기존 큰 설계 산출물을 파일 탐색(find)으로 확인', count: 1 },
  { file: DB, from: '패턴을 Glob으로 탐색한다', to: '패턴을 파일 탐색(find)으로 찾는다', count: 1 },
  { file: DB, from: '- 발견되면 Read하여 제안서의', to: '- 발견되면 읽어서 제안서의', count: 1 },
  { file: DB, from: '리더가 중간에서 파일을 Read하여 수동으로 정보 전달', to: '리더가 중간에서 파일을 읽어 수동으로 정보 전달', count: 1 },

  // --- skills/design-small/SKILL.md (D-218, D-219). 오버레이 구간(P2-T08) 밖의 줄만 ---
  { file: DS, from: '리더가 중간에서 파일을 Read하여 수동으로 정보 전달', to: '리더가 중간에서 파일을 읽어 수동으로 정보 전달', count: 1 },
  { file: DS, from: '| 리서치 파일 Read 실패 |', to: '| 리서치 파일 읽기 실패 |', count: 1 },

  // --- skills/polish/SKILL.md (D-234, D-244) ---
  { file: PO, from: '보고서 파일을 직접 Read하여', to: '보고서 파일을 직접 읽어', count: 1 },
  { file: PO, from: '위 4개 파일을 Read한 후,', to: '위 4개 파일을 읽은 후,', count: 1 },

  // --- P2-T09 리서치 지시 (D25, audit D-006 ~ D-008). 리서치 모드는 protocol/research-fallback.md ---
  {
    file: 'agents/concept-builder.md',
    from: 'domain-researcher에게 리서치를 요청하거나 WebSearch로 보충 조사',
    to: `domain-researcher에게 리서치를 요청하거나 웹 검색(web.search)으로 보충 조사 (리서치 모드는 \`${RF}\`)`,
    count: 1,
  },
  {
    file: 'agents/domain-researcher.md',
    from: '8개 리서치 카테고리를 WebSearch/WebFetch로 자동 수행',
    to: '8개 리서치 카테고리를 웹 검색·웹 조회로 자동 수행',
    count: 1,
  },
  {
    file: 'agents/domain-researcher.md',
    from: 'WebSearch와 WebFetch를 활용하여 8개 리서치 카테고리의 정보를 수집하고, 구조화된 보고서로 정리한다. 사용자 체크포인트 없이 완전 자동으로 실행한다.',
    to: `웹 검색(web.search)과 웹 조회(web.fetch)를 활용하여 8개 리서치 카테고리의 정보를 수집하고, 구조화된 보고서로 정리한다. 웹 검색이 가능하면 사용자 체크포인트 없이 자동으로 실행한다(리서치 모드는 \`${RF}\`).`,
    count: 1,
  },
];

function phraseLabel(p: Phrase): string {
  const text = typeof p.from === 'string' ? p.from : p.from.source;
  const first = text.split('\n')[0] ?? '';
  return first.length > 40 ? `${first.slice(0, 40)}...` : first;
}

/** 구문 하나를 적용하고 적용 횟수를 돌려준다 */
function applyPhrase(content: string, p: Phrase): { content: string; count: number } {
  let count = 0;
  if (typeof p.from === 'string') {
    const parts = content.split(p.from);
    count = parts.length - 1;
    return { content: parts.join(p.to), count };
  }
  if (!p.from.global) throw new Error(`tool-names: 정규식 구문에 g 플래그가 없다: ${p.from.source}`);
  const next = content.replace(p.from, (...args: unknown[]) => {
    count++;
    const groups = args.slice(1, -2) as (string | undefined)[];
    return p.to.replace(/\$(\d)/g, (_, n: string) => groups[Number(n) - 1] ?? '');
  });
  return { content: next, count };
}

export function createToolNamesRule(table: readonly Phrase[]): Rule {
  // 구문별 실제 적용 횟수. 한 번의 파이프라인 실행 동안 모으고 finish에서 검증한 뒤 비운다
  let actual = new Map<number, number>();
  return {
    id: 'tool-names',
    description: '호스트 도구 이름 지시어를 능력 용어(protocol/capabilities.md)로 바꾼다 (구문 표)',
    apply(file) {
      let content = file.content;
      let count = 0;
      table.forEach((p, i) => {
        if (p.file !== file.path) return;
        const r = applyPhrase(content, p);
        content = r.content;
        count += r.count;
        actual.set(i, (actual.get(i) ?? 0) + r.count);
      });
      return { content, count };
    },
    finish() {
      const issues: Issue[] = [];
      table.forEach((p, i) => {
        const got = actual.get(i) ?? 0;
        if (got !== p.count) {
          issues.push({
            file: p.file,
            id: 'tool-names',
            message: `구문 "${phraseLabel(p)}"의 적용 횟수가 기대값과 다르다 (기대 ${p.count}, 실제 ${got}). 원본이 바뀌었는지 확인하고 구문 표를 고친다`,
          });
        }
      });
      actual = new Map();
      return issues;
    },
  };
}

export const toolNames: Rule = createToolNamesRule(phrases);
