// 포팅 단계 파이프라인 (tech_stack 4장, D2):
//   로드 -> 규칙 -> 구조 변환(P2) -> 오버레이(P2) -> 사후 검사
// 이 모듈은 메모리 안에서만 동작한다. 파일 쓰기는 output.ts가 맡는다.

import { compareStrings, type SourceFile } from '../upstream.ts';
import {
  compareIssues,
  type Issue,
  type PortFile,
  type Postcheck,
  type Rule,
  type RuleContext,
} from './types.ts';

export interface StageReport {
  stage: string;
  /** 사람이 읽는 한 줄 요약 */
  summary: string;
  errors: Issue[];
  warnings: Issue[];
}

export interface PipelineInput {
  files: readonly SourceFile[];
  rules: readonly Rule[];
  postchecks: readonly Postcheck[];
}

export interface PipelineResult {
  /** 변환된 파일 (경로 사전순). PORTED_FROM.md는 포함하지 않는다 */
  files: PortFile[];
  /** 규칙 ID -> 전체 적용 횟수 (적용 순서대로) */
  ruleCounts: { id: string; description: string; count: number }[];
  /** 사후 검사 ID -> 요약 */
  summaries: Record<string, Record<string, unknown>>;
  stages: StageReport[];
  errors: Issue[];
  warnings: Issue[];
}

export function runPipeline(input: PipelineInput): PipelineResult {
  const stages: StageReport[] = [];

  // [1] 로드: 입력은 이미 읽혀 있다. 경로 사전순을 보장한다
  let files: PortFile[] = [...input.files]
    .map((f) => ({ path: f.path, content: f.content }))
    .sort((a, b) => compareStrings(a.path, b.path));
  stages.push({
    stage: '로드',
    summary: `${files.length}개 파일`,
    errors: [],
    warnings: [],
  });

  // [2] 규칙: 선언 순서대로 모든 파일에 적용한다
  const ctx: RuleContext = { paths: files.map((f) => f.path) };
  const ruleCounts: PipelineResult['ruleCounts'] = [];
  const seen = new Set<string>();
  for (const rule of input.rules) {
    const errors: Issue[] = [];
    const warnings: Issue[] = [];
    if (seen.has(rule.id)) {
      errors.push({ id: rule.id, message: '규칙 ID가 중복되었다' });
    }
    seen.add(rule.id);
    const perFile = new Map<string, number>();
    let total = 0;
    files = files.map((file) => {
      const r = rule.apply(file, ctx);
      perFile.set(file.path, r.count);
      total += r.count;
      for (const e of r.errors ?? []) errors.push({ file: file.path, ...e });
      for (const w of r.warnings ?? []) warnings.push({ file: file.path, ...w });
      return { path: file.path, content: r.content };
    });
    errors.push(...(rule.finish?.(perFile) ?? []));
    ruleCounts.push({ id: rule.id, description: rule.description, count: total });
    stages.push({
      stage: `규칙 ${rule.id}`,
      summary: `${total}회 적용`,
      errors: errors.sort(compareIssues),
      warnings: warnings.sort(compareIssues),
    });
  }
  if (input.rules.length === 0) {
    stages.push({ stage: '규칙', summary: '등록된 규칙 없음', errors: [], warnings: [] });
  }

  // [3] 구조 변환, [4] 오버레이: P2에서 채운다
  stages.push({ stage: '구조 변환', summary: '없음 (P2 예정)', errors: [], warnings: [] });
  stages.push({ stage: '오버레이', summary: '없음 (P2 예정)', errors: [], warnings: [] });

  // [5] 사후 검사
  const summaries: PipelineResult['summaries'] = {};
  for (const check of input.postchecks) {
    const r = check.run(files);
    if (r.summary) summaries[check.id] = r.summary;
    stages.push({
      stage: `사후 검사 ${check.id}`,
      summary: r.errors.length === 0 ? '통과' : `위반 ${r.errors.length}건`,
      errors: [...r.errors].sort(compareIssues),
      warnings: [...(r.warnings ?? [])].sort(compareIssues),
    });
  }

  return {
    files,
    ruleCounts,
    summaries,
    stages,
    errors: stages.flatMap((s) => s.errors),
    warnings: stages.flatMap((s) => s.warnings),
  };
}
