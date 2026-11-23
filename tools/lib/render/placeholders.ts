// 설치 시점 변수 치환 (Phase 3 D2, D4)
//
// - 정본(core/, protocol/, templates/)의 변수는 정해진 집합(INSTALL_VARS)만 쓴다.
// - 렌더 조각(templates/render/, hosts/<h>/)은 그 집합에 조각 전용 변수를 더해 쓴다.
// - 치환은 한 번만 훑는다. 끼워 넣은 값은 다시 치환하지 않는다(값 안의 문자열이 변수로 해석되지 않게).
// - 집합 밖의 변수는 파일:줄과 함께 오류다. 치환 결과에는 이중 중괄호 변수가 하나도 없어야 한다.
// - 이스케이프 문법은 없다. 설명하려고 적은 이중 중괄호 문구는 문서에서 고친다.

export const INSTALL_VARS = ['NS_ROOT', 'LEVEL', 'LEVEL_NOTE', 'HOST', 'HOST_NOTES', 'MCP_INSTALL_GUIDE', 'HOST_CAPABILITIES'] as const;
export type InstallVar = (typeof INSTALL_VARS)[number];

/** 하네스 루트 (invocation.md 5장, ADR-0005) */
export const NS_ROOT = '.novel-studio';

export const PLACEHOLDER_RE = /\{\{([A-Za-z0-9_]+)\}\}/g;

export class PlaceholderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PlaceholderError';
  }
}

function lineOf(text: string, index: number): number {
  let n = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

/** 남아 있는 변수의 위치 목록 (`파일:줄: {{X}}`) */
export function findPlaceholders(text: string, file: string): string[] {
  return [...text.matchAll(PLACEHOLDER_RE)].map((m) => `${file}:${lineOf(text, m.index)}: ${m[0]}`);
}

/**
 * 변수를 채운다. vars에 없는 변수가 있으면 모두 모아 오류를 낸다.
 * @param file 오류 메시지에 쓸 파일 경로
 */
export function fill(text: string, vars: Readonly<Record<string, string>>, file: string): string {
  const missing: string[] = [];
  const out = text.replace(PLACEHOLDER_RE, (whole, name: string, offset: number) => {
    if (Object.hasOwn(vars, name)) return vars[name]!;
    missing.push(`${file}:${lineOf(text, offset)}: ${whole}`);
    return whole;
  });
  if (missing.length > 0) {
    throw new PlaceholderError(`허용되지 않은 설치 시점 변수:\n  ${missing.join('\n  ')}`);
  }
  return out;
}

/** 설치 시점 변수 값. 정본 파일에 쓴다 */
export type InstallValues = Record<InstallVar, string>;

/**
 * 조각 파일 맨 앞의 유지보수자용 HTML 주석을 지운다 (D2).
 * 파일이 `<!--`로 시작하면 첫 `-->`까지와 그 뒤의 빈 줄들을 지운다. 그 밖의 주석은 남긴다.
 */
export function stripLeadingComment(text: string, file: string): string {
  if (!text.startsWith('<!--')) return text;
  const end = text.indexOf('-->');
  if (end === -1) throw new PlaceholderError(`${file}:1: 맨 앞 HTML 주석이 닫히지 않았다`);
  return text.slice(end + 3).replace(/^[ \t]*\n(?:[ \t]*\n)*/, '');
}
