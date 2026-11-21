// 렌더 조각 로더 (Phase 3 D4)
//
// 조각은 `{{VAR}}` 치환만 하는 마크다운이다. 반복과 조건은 TS 코드가 조각을 이어 붙여 처리한다.
// 찾는 순서: 호스트 조각(hosts/<h>/render/) -> 공통 조각(templates/render/).
// 읽을 때 맨 앞의 유지보수자용 HTML 주석과 끝 줄바꿈 하나를 지운다.

import fs from 'node:fs';
import path from 'node:path';
import { fill, stripLeadingComment } from './placeholders.ts';

export class FragmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FragmentError';
  }
}

export interface FragmentDir {
  /** 실제 디렉토리 */
  dir: string;
  /** 메시지에 쓸 표시 경로 (예: hosts/pi/render) */
  display: string;
}

export interface Fragment {
  text: string;
  /** 표시 경로 (예: templates/render/output.md) */
  file: string;
}

export class Fragments {
  readonly dirs: readonly FragmentDir[];
  private readonly cache = new Map<string, Fragment | null>();

  /** @param dirs 찾는 순서대로 (호스트 조각, 공통 조각) */
  constructor(dirs: readonly FragmentDir[]) {
    this.dirs = dirs;
  }

  /** 이름들을 차례로 찾아 처음 찾은 조각. 없으면 undefined */
  find(...names: string[]): Fragment | undefined {
    for (const name of names) {
      for (const d of this.dirs) {
        const f = this.load(d, name);
        if (f) return f;
      }
    }
    return undefined;
  }

  /** find와 같지만 없으면 찾은 위치를 적어 오류 */
  get(...names: string[]): Fragment {
    const f = this.find(...names);
    if (f) return f;
    const tried = names.flatMap((n) => this.dirs.map((d) => `${d.display}/${n}`));
    throw new FragmentError(`렌더 조각이 없다: ${tried.join(', ')}`);
  }

  private load(d: FragmentDir, name: string): Fragment | null {
    const key = `${d.dir}\0${name}`;
    const hit = this.cache.get(key);
    if (hit !== undefined) return hit;
    const p = path.join(d.dir, name);
    let f: Fragment | null = null;
    if (fs.existsSync(p)) {
      const file = `${d.display}/${name}`;
      const text = stripLeadingComment(fs.readFileSync(p, 'utf8'), file).replace(/\n$/, '');
      f = { text, file };
    }
    this.cache.set(key, f);
    return f;
  }
}

/**
 * 조각을 채운다. 변수 하나만 있는 줄의 값이 빈 문자열이면 그 줄을 통째로 지운다
 * (선택 항목이 빠질 때 빈 줄이 남지 않게).
 */
export function fillFragment(f: Fragment, vars: Readonly<Record<string, string>>): string {
  fill(f.text, vars, f.file); // 모르는 변수를 원래 줄 번호로 보고한다
  const lines = f.text.split('\n').filter((l) => {
    const m = /^\{\{([A-Za-z0-9_]+)\}\}$/.exec(l);
    return !(m && Object.hasOwn(vars, m[1]!) && vars[m[1]!] === '');
  });
  return fill(lines.join('\n'), vars, f.file);
}

/** 펜스 하나. 본문 안 가장 긴 백틱 연속보다 한 개 더 길게(최소 3개) 고른다 (D5) */
export function fence(content: string, info = 'text'): string {
  let longest = 0;
  for (const m of content.matchAll(/`+/g)) longest = Math.max(longest, m[0].length);
  const marker = '`'.repeat(Math.max(3, longest + 1));
  return `${marker}${info}\n${content}\n${marker}`;
}
