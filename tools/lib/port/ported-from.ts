// core/PORTED_FROM.md 생성 (D9, Q3-A). 생성 시각·호스트명·절대경로를 넣지 않는다 (D6).

import { createHash } from 'node:crypto';
import { UPSTREAM_URL } from '../upstream.ts';
import type { Lock } from './lock.ts';
import type { OverlayRecord } from './overlay.ts';
import type { PortFile } from './types.ts';

export const PORTED_FROM = 'PORTED_FROM.md';

export function sha256(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

export interface PortedFromInput {
  lock: Lock;
  ruleCounts: { id: string; description: string; count: number }[];
  /** 구조 변환 적용 횟수. 모두 0이면 절을 쓰지 않는다 */
  transformCounts?: { id: string; description: string; count: number }[];
  /** ns-invoke 사후 검사 요약 (블록 수, 역할 수) */
  invoke?: { blocks: number; roles: number } | undefined;
  /** 적용한 오버레이 (사유 포함). 생략하면 없음 */
  overlays?: Record<string, OverlayRecord>;
  files: readonly PortFile[];
}

/** 표 셀 안의 `|`를 이스케이프한다 */
function cell(text: string): string {
  return text.replaceAll('|', '\\|');
}

export function renderPortedFrom({
  lock,
  ruleCounts,
  transformCounts = [],
  invoke,
  overlays: records = {},
  files,
}: PortedFromInput): string {
  const u = lock.upstream;
  const lines: string[] = [
    '<!-- 생성 파일이다. 직접 편집하지 않는다. 저장소 루트에서 `node tools/ns.ts port`로 다시 만든다. -->',
    '',
    '# PORTED_FROM',
    '',
    '`core/`는 원본 서브모듈에서 `node tools/ns.ts port`로 생성한 호스트 중립 정본이다.',
    '이 디렉토리의 파일을 직접 고치면 아래 해시와 달라져 검사(`port --dry-run`, `ns check`)에서 실패한다.',
    '',
    '## 원본',
    '',
    '| 항목 | 값 |',
    '|---|---|',
    `| 저장소 | ${UPSTREAM_URL} |`,
    `| 경로 | \`${u.path}\` |`,
    `| 커밋 | \`${u.commit}\` |`,
    `| 커밋 시각 | ${u.committedAt} |`,
    `| 원본 버전 | ${u.version} |`,
    `| 포크 버전 | ${lock.fork.version} |`,
    '',
    '## 적용 규칙',
    '',
  ];
  if (ruleCounts.length === 0) {
    lines.push('없음');
  } else {
    lines.push('| 순서 | 규칙 | 설명 | 적용 횟수 |', '|---|---|---|---|');
    ruleCounts.forEach((r, i) => {
      lines.push(`| ${i + 1} | \`${r.id}\` | ${cell(r.description)} | ${r.count} |`);
    });
  }
  if (transformCounts.some((t) => t.count > 0)) {
    lines.push('', '## 구조 변환', '');
    if (invoke) lines.push(`\`ns-invoke\` 블록 ${invoke.blocks}개, 역할 호출 ${invoke.roles}개.`, '');
    lines.push('| 순서 | 변환 | 설명 | 적용 횟수 |', '|---|---|---|---|');
    transformCounts.forEach((t, i) => {
      lines.push(`| ${i + 1} | \`${t.id}\` | ${cell(t.description)} | ${t.count} |`);
    });
  }
  lines.push('', '## 오버레이', '');
  const overlays = Object.keys(records).sort();
  if (overlays.length === 0) {
    lines.push('없음');
  } else {
    lines.push(
      '원본 구간을 손으로 쓴 본문으로 바꾼 곳이다. 앵커와 본문은 `port/overlays/<대상>/<ID>.md`, 해시는 원본(서브모듈) 구간의 sha256이다.',
      '구간은 원본 파일의 줄 범위다 (앵커 원문은 이 파일에 옮기지 않는다. 원본 표현이 금지 토큰을 포함할 수 있기 때문이다).',
      '',
      '| 오버레이 | 대상 | 구간 | 작업 | 원본 구간 sha256 | 사유 |',
      '|---|---|---|---|---|---|',
    );
    for (const id of overlays) {
      const r = records[id]!;
      const where = `${r.blockStart === undefined ? '제목 구간' : '블록'} 원본 ${r.lines.replace('-', ' ~ ')}행`;
      lines.push(`| \`${id}\` | \`${r.target}\` | ${cell(where)} | ${r.task} | \`${r.sha256}\` | ${cell(r.reason)} |`);
    }
  }
  lines.push(
    '',
    '## 금지 토큰 유예 현황',
    '',
    '아직 변환하지 않은 금지 토큰의 담당 작업별 개수다 (`port/deferred-tokens.json`).',
    '',
  );
  const tasks = Object.keys(lock.deferred.byTask).sort();
  if (tasks.length === 0) {
    lines.push('유예 없음. 남은 금지 토큰이 없으면 유예 목록 파일을 두지 않는다 (P2 Exit에서 삭제).');
  } else {
    lines.push('| 담당 작업 | 개수 |', '|---|---|');
    for (const t of tasks) lines.push(`| ${t} | ${lock.deferred.byTask[t]} |`);
    lines.push(`| 합계 | ${lock.deferred.total} |`);
  }
  lines.push('', '## 파일 해시 (sha256)', '', `파일 ${files.length}개.`, '', '| 파일 | sha256 |', '|---|---|');
  for (const f of files) lines.push(`| \`${f.path}\` | \`${sha256(f.content)}\` |`);
  return lines.join('\n') + '\n';
}

/** core/PORTED_FROM.md "파일 해시" 표: core/ 기준 경로 -> sha256 */
export function parsePortedFromHashes(content: string): Map<string, string> | undefined {
  const start = content.indexOf('\n## 파일 해시 (sha256)\n');
  if (start === -1) return undefined;
  const out = new Map<string, string>();
  for (const m of content.slice(start).matchAll(/^\| `([^`]+)` \| `([0-9a-f]{64})` \|$/gm)) out.set(m[1]!, m[2]!);
  return out;
}
