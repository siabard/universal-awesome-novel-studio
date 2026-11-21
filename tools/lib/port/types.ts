// 포팅 엔진 공용 타입 (D2). 변환 정의(port/)는 이 타입만 가져다 쓴다.

/** 원본 루트 기준 상대 경로 (`agents/x.md`, `skills/<s>/SKILL.md`, `skills/<s>/references/<f>.md`) */
export type SourcePath = string;

export interface PortFile {
  path: SourcePath;
  content: string;
}

/** 규칙에 넘기는 전체 컨텍스트 */
export interface RuleContext {
  /** 이번 포팅의 모든 대상 파일 경로 (사전순) */
  readonly paths: readonly SourcePath[];
}

export interface RuleResult {
  content: string;
  /** 이 파일에서 적용된 횟수 */
  count: number;
  /** 변환할 수 없어 port를 실패시켜야 하는 지점 */
  errors?: Issue[];
  warnings?: Issue[];
}

export interface Rule {
  id: string;
  description: string;
  apply(file: PortFile, ctx: RuleContext): RuleResult;
  /**
   * 모든 파일 적용 후 호출된다. 전체 적용 횟수 검증(기대 횟수 불일치 등)에 쓴다.
   * @param counts 파일 경로 -> 적용 횟수
   */
  finish?(counts: ReadonlyMap<SourcePath, number>): Issue[];
}

export interface Issue {
  /** core/ 기준 상대 경로. 파일과 무관하면 생략 */
  file?: string;
  /** 1부터 */
  line?: number;
  /** 1부터 (UTF-16 코드 단위가 아니라 문자 단위) */
  col?: number;
  /** 규칙·검사·토큰 ID */
  id: string;
  message: string;
}

/** 사후 검사 단계 하나 */
export interface Postcheck {
  id: string;
  description: string;
  run(files: readonly PortFile[]): PostcheckResult;
}

export interface PostcheckResult {
  errors: Issue[];
  warnings?: Issue[];
  /** PORTED_FROM.md·lock에 기록할 요약 (예: 유예 현황) */
  summary?: Record<string, unknown>;
}

export function formatIssue(issue: Issue): string {
  const loc = issue.file
    ? `${issue.file}${issue.line !== undefined ? `:${issue.line}` : ''}${issue.col !== undefined ? `:${issue.col}` : ''} `
    : '';
  return `${loc}[${issue.id}] ${issue.message}`;
}

/** 파일·줄·열 순 정렬 */
export function compareIssues(a: Issue, b: Issue): number {
  const fa = a.file ?? '';
  const fb = b.file ?? '';
  if (fa !== fb) return fa < fb ? -1 : 1;
  const la = a.line ?? 0;
  const lb = b.line ?? 0;
  if (la !== lb) return la - lb;
  const ca = a.col ?? 0;
  const cb = b.col ?? 0;
  if (ca !== cb) return ca - cb;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** 문자열 오프셋 -> 1부터 시작하는 줄·열 (열은 코드 포인트 단위) */
export function lineCol(content: string, offset: number): { line: number; col: number } {
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < offset; i++) {
    if (content.charCodeAt(i) === 10) {
      line++;
      lineStart = i + 1;
    }
  }
  return { line, col: [...content.slice(lineStart, offset)].length + 1 };
}
