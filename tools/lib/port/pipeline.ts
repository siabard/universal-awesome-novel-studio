// 포팅 단계 파이프라인 (tech_stack 4장, D2):
//   로드 -> 규칙 -> 구조 변환(P2) -> 오버레이(P2) -> 사후 검사
// 이 모듈은 메모리 안에서만 동작한다. 파일 쓰기는 output.ts가 맡는다.

import { compareStrings, type SourceFile } from '../upstream.ts';
import { applyOverlays, type Overlay, type OverlayRecord } from './overlay.ts';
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
  /** 2계층 구조 변환 (P2-T05). 규칙과 같은 인터페이스. 생략하면 없음 */
  transforms?: readonly Rule[];
  /** 3계층 오버레이 (P2-T04). 생략하면 없음 */
  overlays?: readonly Overlay[];
  /** 오버레이 파일을 읽다가 난 오류. 오버레이 단계의 오류로 보고한다 */
  overlayErrors?: readonly Issue[];
  /** lock에 기록된 이전 원본 커밋의 파일 (해시 불일치 diff용) */
  previous?: (rel: string) => string | undefined;
  previousLabel?: string;
}

export interface PipelineResult {
  /** 변환된 파일 (경로 사전순). PORTED_FROM.md는 포함하지 않는다 */
  files: PortFile[];
  /** 규칙 ID -> 전체 적용 횟수 (적용 순서대로) */
  ruleCounts: { id: string; description: string; count: number }[];
  /** 구조 변환 ID -> 전체 적용 횟수 (적용 순서대로) */
  transformCounts: { id: string; description: string; count: number }[];
  /** 적용한 오버레이 ID -> 기록 */
  overlays: Record<string, OverlayRecord>;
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

  // [2] 규칙, [3] 구조 변환: 선언 순서대로 모든 파일에 적용한다
  const ctx: RuleContext = { paths: files.map((f) => f.path) };
  const seen = new Set<string>();
  const runStage = (list: readonly Rule[], label: string) => {
    const counts: PipelineResult['ruleCounts'] = [];
    for (const rule of list) {
      const errors: Issue[] = [];
      const warnings: Issue[] = [];
      if (seen.has(rule.id)) {
        errors.push({ id: rule.id, message: '규칙·변환 ID가 중복되었다' });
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
      counts.push({ id: rule.id, description: rule.description, count: total });
      stages.push({
        stage: `${label} ${rule.id}`,
        summary: `${total}회 적용`,
        errors: errors.sort(compareIssues),
        warnings: warnings.sort(compareIssues),
      });
    }
    return counts;
  };
  const ruleCounts = runStage(input.rules, '규칙');
  if (input.rules.length === 0) {
    stages.push({ stage: '규칙', summary: '등록된 규칙 없음', errors: [], warnings: [] });
  }
  const transformCounts = runStage(input.transforms ?? [], '구조 변환');
  if ((input.transforms ?? []).length === 0) {
    stages.push({ stage: '구조 변환', summary: '없음', errors: [], warnings: [] });
  }

  // [4] 오버레이: 원본 구간 해시를 확인하고 변환된 내용의 같은 구간을 바꾼다
  const overlayList = input.overlays ?? [];
  const loadErrors = [...(input.overlayErrors ?? [])];
  let overlays: Record<string, OverlayRecord> = {};
  if (overlayList.length === 0 && loadErrors.length === 0) {
    stages.push({ stage: '오버레이', summary: '없음', errors: [], warnings: [] });
  } else {
    const applied = applyOverlays({
      files,
      originals: new Map(input.files.map((f) => [f.path, f.content])),
      overlays: overlayList,
      ...(input.previous ? { previous: input.previous } : {}),
      ...(input.previousLabel ? { previousLabel: input.previousLabel } : {}),
    });
    const errors = [...loadErrors, ...applied.errors].sort(compareIssues);
    // 실패한 오버레이만 빼고 적용한다 (Phase 4 P4-T08). 실패가 있으면 port 전체는 실패다
    files = applied.files;
    overlays = applied.records;
    stages.push({
      stage: '오버레이',
      summary: errors.length === 0 ? `${Object.keys(applied.records).length}개 적용` : `${Object.keys(applied.records).length}개 적용, 실패 ${errors.length}건`,
      errors,
      warnings: [],
    });
  }

  // [5] 사후 검사
  // 앞 단계(규칙·구조 변환·오버레이)에서 실패한 파일은 변환이 덜 된 상태라 사후 검사 위반이 원인과 무관하게 쏟아진다.
  // 그 파일의 위반은 개수만 경고로 남기고, 원인(앞 단계 오류)을 먼저 보이게 한다 (Phase 4 P4-T08)
  const failedFiles = new Set(stages.flatMap((s) => s.errors.flatMap((e) => (e.file ? [e.file] : []))));
  const summaries: PipelineResult['summaries'] = {};
  for (const check of input.postchecks) {
    const r = check.run(files);
    if (r.summary) summaries[check.id] = r.summary;
    const kept = r.errors.filter((e) => !e.file || !failedFiles.has(e.file));
    const held = new Map<string, number>();
    for (const e of r.errors) if (e.file && failedFiles.has(e.file)) held.set(e.file, (held.get(e.file) ?? 0) + 1);
    const heldWarnings: Issue[] = [...held].map(([file, n]) => ({
      file,
      id: check.id,
      message: `앞 단계 실패로 이 파일의 사후 검사 위반 ${n}건을 보고하지 않았다. 앞 단계 오류를 고친 뒤 다시 실행한다`,
    }));
    stages.push({
      stage: `사후 검사 ${check.id}`,
      summary: kept.length === 0 ? (held.size === 0 ? '통과' : `통과 (앞 단계 실패 파일 ${held.size}개 생략)`) : `위반 ${kept.length}건`,
      errors: [...kept].sort(compareIssues),
      warnings: [...(r.warnings ?? []), ...heldWarnings].sort(compareIssues),
    });
  }

  return {
    files,
    ruleCounts,
    transformCounts,
    overlays,
    summaries,
    stages,
    errors: stages.flatMap((s) => s.errors),
    warnings: stages.flatMap((s) => s.warnings),
  };
}
