// 금지 토큰 목록 (tech_stack 4.7, D11, Q7). 목록은 이 파일 한 곳에서 관리한다.
// 대상은 core/ 전체(frontmatter 포함)다. 예외는 hosts/*/ 렌더 템플릿뿐이며 core/에는 예외가 없다.
// 아직 변환하지 않은 출현은 port/deferred-tokens.json(유예 목록)에 담당 작업과 개수로 등록한다.
//
// 패턴은 감사 문서(specs/audit/claude-dependencies.md 2.1)의 재현 정규식을 따른다.
// 차이는 specs/audit/forbidden-token-reconciliation.md에 적는다.

import { unprefixedCommandPattern } from './commands.ts';

export interface ForbiddenToken {
  id: string;
  /** g 플래그 필수 */
  pattern: RegExp;
  description: string;
}

const TOOL_NAMES = 'Read|Write|Edit|Glob|Grep|Bash|WebSearch|WebFetch';

export const forbiddenTokens: readonly ForbiddenToken[] = [
  { id: 'claude-plugin-root', pattern: /CLAUDE_PLUGIN_ROOT/g, description: 'Claude 플러그인 경로 변수. {{NS_ROOT}}를 쓴다' },
  { id: 'team-create', pattern: /TeamCreate/g, description: 'Claude Code 팀 생성 도구' },
  { id: 'team-delete', pattern: /TeamDelete/g, description: 'Claude Code 팀 해산 도구' },
  { id: 'send-message', pattern: /SendMessage/g, description: 'Claude Code 팀 메시지 도구. 블랙보드 핸드오프 파일로 대체' },
  { id: 'task-create', pattern: /TaskCreate/g, description: 'Claude Code 팀 작업 생성 도구' },
  { id: 'task-get', pattern: /TaskGet/g, description: 'Claude Code 팀 작업 조회 도구' },
  { id: 'task-output', pattern: /TaskOutput/g, description: 'Claude Code 배경 작업 출력 도구' },
  { id: 'subagent-type', pattern: /subagent_type/g, description: 'Claude Code Agent 도구 인자' },
  // subagent_type 안의 agent_type은 subagent-type으로만 센다
  { id: 'agent-type', pattern: /(?<![A-Za-z0-9_])agent_type/g, description: 'Claude Code 팀원 생성 인자' },
  { id: 'general-purpose', pattern: /general-purpose/g, description: 'Claude Code 서브에이전트 타입' },
  { id: 'run-in-background', pattern: /run_in_background/g, description: 'Claude Code 배경 실행 인자' },
  { id: 'agent-call', pattern: /Agent\(/g, description: 'Claude Code Agent 도구 호출 표기. ns-invoke 블록으로 대체' },
  { id: 'agent-tool', pattern: /Agent 도구/g, description: 'Claude Code Agent 도구 언급' },
  { id: 'read-permission', pattern: /Read\(\/\/\*\*\)/g, description: 'Claude Code 권한 규칙 문법' },
  { id: 'dot-claude', pattern: /\.claude\//g, description: 'Claude Code 설정 디렉토리' },
  { id: 'claude-code', pattern: /Claude Code/g, description: '특정 호스트 이름. 능력 용어를 쓴다' },
  {
    id: 'tool-name',
    pattern: new RegExp(`(?<![A-Za-z])(?:${TOOL_NAMES})(?![A-Za-z])`, 'g'),
    description: '호스트 도구 이름 지시어. protocol/capabilities.md의 능력 용어를 쓴다',
  },
  {
    // 경계 조건은 port/commands.ts 참조
    id: 'command-unprefixed',
    pattern: unprefixedCommandPattern(),
    description: '접두사 없는 명령 표기. /ns-<name>을 쓴다 (ADR-0011)',
  },
  { id: 'agent-team', pattern: /에이전트 팀/g, description: 'Claude Code 에이전트 팀 실행 모드 선언 (audit F-06)' },
  // Phase 2 D16-2: 금지 토큰이 아니던 호출 표기. core/ 출현이 0건이 된 작업에서 넣는다 (P2-T06)
  { id: 'agent-heading', pattern: /\*\*Agent [0-9]+:/g, description: '원본 형식 B 호출 제목. ns-invoke 블록으로 대체' },
  { id: 'background-agent', pattern: /배경 (?:실행|에이전트)/g, description: '배경 실행 호출 방식. ns-invoke mode: parallel과 능력 수준으로 대체' },
  { id: 'agent-n-call', pattern: /Agent [0-9]+(?:회|개)/g, description: '호출 횟수 표기(Agent N회 호출, Agent N개). 역할 수로 쓴다' },
  // D16-2 2차 (P2-T08): design-big·small Phase 1.5의 형식 B 제목이 모두 변환된 뒤
  { id: 'subagent-heading', pattern: /\*\*서브에이전트:/g, description: '원본 형식 B2 호출 제목. ns-invoke 블록으로 대체' },
];
