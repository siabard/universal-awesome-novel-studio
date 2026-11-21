// 금지 토큰 목록 (tech_stack 4.7, D11, Q7). 목록은 이 파일 한 곳에서 관리한다.
// 대상은 core/ 전체(frontmatter 포함)다. 예외는 hosts/*/ 렌더 템플릿뿐이며 core/에는 예외가 없다.
// 아직 변환하지 않은 출현은 port/deferred-tokens.json(유예 목록)에 담당 작업과 개수로 등록한다.
//
// 패턴은 감사 문서(specs/audit/claude-dependencies.md 2.1)의 재현 정규식을 따른다.
// 차이는 specs/audit/forbidden-token-reconciliation.md에 적는다.

export interface ForbiddenToken {
  id: string;
  /** g 플래그 필수 */
  pattern: RegExp;
  description: string;
}

const TOOL_NAMES = 'Read|Write|Edit|Glob|Grep|Bash|WebSearch|WebFetch';
const COMMANDS = 'design-big|design-small|plot-hook|propose|design|bootstrap|character|create|polish|lint|rewrite|revise';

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
    // 감사 정규식의 앞 글자 조건에 모든 문자(\p{L})·숫자(\p{N})를 더해 "윤문/rewrite" 같은 일반 표기를 제외한다
    id: 'command-unprefixed',
    pattern: new RegExp(`(?<![\\p{L}\\p{N}_./{}$-])/(?:${COMMANDS})(?![A-Za-z0-9_/-])`, 'gu'),
    description: '접두사 없는 명령 표기. /ns-<name>을 쓴다 (ADR-0011)',
  },
  { id: 'agent-team', pattern: /에이전트 팀/g, description: 'Claude Code 에이전트 팀 실행 모드 선언 (audit F-06)' },
];
