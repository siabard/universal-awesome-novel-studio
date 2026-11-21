// 호스트 어댑터 인터페이스 (Phase 3 plan 1.6)
//
// 호스트 디렉토리의 스텁·명령·컨텍스트 파일은 host.json 값으로 렌더러가 만든다(D3).
// host.json으로 표현할 수 없는 파일이 필요한 호스트만 여기에 extraFiles를 둔다.
// 역할 정의를 호스트에 등록하는 자리는 두지 않는다 (D12, ADR-0014).

import type { HostConfig, Level } from './hosts.ts';
import type { InstallValues } from './placeholders.ts';

export interface AdapterContext {
  host: HostConfig;
  level: Level;
  mode: 'stub' | 'copy';
  install: InstallValues;
}

export interface HostAdapter {
  /** 공통 트리에 더할 파일 (경로 -> 내용·종류) */
  extraFiles?(ctx: AdapterContext): Record<string, { content: string; kind: 'managed' | 'block' | 'seed' }>;
}

const ADAPTERS: Record<string, HostAdapter> = {};

export function adapterFor(hostId: string): HostAdapter {
  return ADAPTERS[hostId] ?? {};
}
